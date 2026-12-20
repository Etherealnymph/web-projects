package io.orbitpix.studio;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.util.Base64;
import android.webkit.WebView;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;

/** Only offline voices. The page cannot choose a file path, TTS service or intent. */
final class OfflineVoice {
    private final WebView web;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final Map<String,Voice> voices = new LinkedHashMap<>();
    private TextToSpeech engine;
    private boolean ready, closed;
    private JSONObject pending;
    private String active;
    private File temp;

    OfflineVoice(WebView view) { web = view; }

    void request(String body) {
        if (body == null || body.length() > 14000) return;
        ui.post(() -> {
            if (closed) return;
            JSONObject req;
            try { req = new JSONObject(body); }
            catch (JSONException ignored) { return; }
            String id = req.optString("id");
            if (!id.matches("i[0-9]{1,18}")) return;
            if ("cancel".equals(req.optString("action"))) {
                if (pending != null && id.equals(pending.optString("id"))) pending = null;
                if (id.equals(active)) {
                    if (engine != null) engine.stop();
                    discard();
                }
                return;
            }
            if (pending != null || active != null) {
                respond(id,"error","设备语音仍在工作，请稍后重试"); return;
            }
            if (ready) { perform(req); return; }
            pending = req;
            try {
                if (engine == null) {
                    engine = new TextToSpeech(web.getContext().getApplicationContext(),
                            status -> ui.post(() -> initialized(status)));
                }
            } catch (RuntimeException e) { initialized(TextToSpeech.ERROR); }
        });
    }

    private void initialized(int status) {
        if (closed) return;
        ready = status == TextToSpeech.SUCCESS;
        if (ready) {
            engine.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { ui.post(() -> read(id)); }
                @Override public void onError(String id) { ui.post(() -> failed(id)); }
                @Override public void onError(String id, int code) { onError(id); }
            });
        } else if (engine != null) { engine.shutdown(); engine = null; }
        JSONObject req = pending;
        pending = null;
        if (req != null) perform(req);
    }

    private void perform(JSONObject req) {
        String id = req.optString("id");
        try {
            if ("list".equals(req.optString("action"))) {
                voices.clear();
                JSONArray out = new JSONArray();
                Set<Voice> installed = ready ? engine.getVoices() : null;
                if (installed != null) {
                    for (Voice v : installed) {
                        if (v.isNetworkConnectionRequired() || v.getFeatures().contains(
                                TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                        voices.put(v.getName(),v);
                        out.put(new JSONObject().put("name",v.getName()).put("lang",v.getLocale().toLanguageTag()));
                    }
                }
                respond(id,"voices",out);
                return;
            }
            String text = req.optString("text");
            double speed = req.optDouble("speed",1);
            Voice voice = voices.get(req.optString("voice"));
            if (!"speak".equals(req.optString("action")) || !ready || voice == null ||
                    text.isEmpty() || text.length() > 1500 || !(speed >= .6 && speed <= 1.8) ||
                    engine.setVoice(voice) != TextToSpeech.SUCCESS ||
                    engine.setSpeechRate((float)speed) != TextToSpeech.SUCCESS) {
                respond(id,"error","请选择已安装的设备语音或使用语音接口"); return;
            }
            active = id;
            temp = File.createTempFile("orbitpix-voice-", ".wav", web.getContext().getCacheDir());
            if (engine.synthesizeToFile(text,new Bundle(),temp,id) != TextToSpeech.SUCCESS) failed(id);
            else ui.postDelayed(() -> {
                if (id.equals(active)) { engine.stop(); failed(id); }
            },42000);
        } catch (IOException | RuntimeException | JSONException e) {
            discard();
            respond(id,"error","无法生成配音，请检查设备离线语音包");
        }
    }

    private void read(String id) {
        if (!id.equals(active) || closed) return;
        File file = temp;
        new Thread(() -> {
            try (FileInputStream in = new FileInputStream(file)) {
                long bytes = file.length();
                if (bytes <= 44 || bytes > 16L*1024*1024) throw new IOException();
                byte[] data = new byte[(int)bytes];
                int off = 0, n;
                while (off < bytes && (n = in.read(data,off,data.length-off)) > 0) off += n;
                if (off != bytes) throw new IOException();
                String wav = Base64.encodeToString(data, Base64.NO_WRAP);
                ui.post(() -> {
                    if (!id.equals(active) || closed) return;
                    discard();
                    respond(id,"wav",wav);
                });
            } catch (IOException e) { ui.post(() -> failed(id)); }
        },"OrbitPixVoice").start();
    }
    private void failed(String id) {
        if (!id.equals(active) || closed) return;
        discard();
        respond(id,"error","语音合成失败，请切换音色或缩短文字");
    }
    private void respond(String id, String key, Object value) {
        if (closed) return;
        try {
            JSONObject msg = new JSONObject().put("orbit","speech").put("id",id).put(key,value);
            web.evaluateJavascript("window.OrbitVideo && window.OrbitVideo.receiveVoice("+msg.toString()+")",null);
        } catch (JSONException ignored) { }
    }
    private void discard() {
        if (temp != null) temp.delete();
        temp = null; active = null;
    }
    void close() {
        closed = true; pending = null;
        if (engine != null) { engine.stop(); engine.shutdown(); }
        discard();
    }
}
