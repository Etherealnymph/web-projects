package io.orbitpix.studio;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;

/** Only the bundled single-page editor receives access to the document picker. */
public final class MainActivity extends Activity {
    private static final int IMPORT = 1, EXPORT = 2;
    private static final String HOME = "https://orbitpix.invalid/index.html";
    private static final String CSP = "default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; "
            + "style-src 'unsafe-inline'; img-src data: blob:; media-src blob: data:; font-src data:; "
            + "worker-src blob:; connect-src https: blob: data:; frame-src 'none'; "
            + "object-src 'none'; base-uri 'none'; form-action 'none'";
    private FrameLayout root;
    private WebView editor;
    private OfflineVoice voice;
    private final FrameEncoder frames = new FrameEncoder();
    private int systemNight;
    private ValueCallback<Uri[]> chooser;
    private final SaveBridge bridge = new SaveBridge();

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        systemNight = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        root = new FrameLayout(this);
        editor = new WebView(this);
        voice = new OfflineVoice(editor);
        root.addView(editor, new FrameLayout.LayoutParams(-1, -1));
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets i = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        boolean night = getSharedPreferences("appearance", MODE_PRIVATE).getBoolean("night", bridge.isDark());
        editor.setBackgroundColor(night ? 0xff1e2029 : 0xfff8f9fc);
        applyBars(night);
        WebSettings settings = editor.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setSupportMultipleWindows(false);
        if (Build.VERSION.SDK_INT >= 33) settings.setAlgorithmicDarkeningAllowed(false);
        editor.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (r.isForMainFrame() && r.hasGesture() && "https://etherealnymph.github.io/web-projects/index.html".equals(r.getUrl().toString())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); }
                    catch (android.content.ActivityNotFoundException | SecurityException e) { notifyUser("没有可用的浏览器"); }
                }
                return true;
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (r.isForMainFrame() && HOME.equals(r.getUrl().toString())) {
                    try {
                        return new WebResourceResponse("text/html", "UTF-8", 200, "OK",
                                Collections.singletonMap("Content-Security-Policy", CSP),
                                getAssets().open("index.html"));
                    } catch (IOException e) {
                        runOnUiThread(() -> notifyUser("无法打开编辑器，请重新安装 OrbitPix"));
                    }
                }
                // fetch() uses the WebView's own origin, TLS and CORS handling.
                if (!r.isForMainFrame()) {
                    String scheme = r.getUrl().getScheme();
                    if ("blob".equals(scheme) || "data".equals(scheme)) return null;
                    if ("https".equals(scheme) && !"orbitpix.invalid".equals(r.getUrl().getHost())) {
                        return null;
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", null, null);
            }
        });
        editor.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                                       FileChooserParams params) {
                if (chooser != null) chooser.onReceiveValue(null);
                chooser = callback;
                Intent picker = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("*/*")
                        .putExtra(Intent.EXTRA_ALLOW_MULTIPLE,
                                params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                Set<String> accepted = new LinkedHashSet<>();
                for (String group : params.getAcceptTypes()) {
                    for (String type : group.split(",")) {
                        String mime = type.trim().toLowerCase(Locale.ROOT);
                        if (mime.startsWith("image/") || mime.startsWith("audio/") ||
                                mime.startsWith("video/") || mime.equals("text/vtt") ||
                                mime.equals("application/x-subrip") || mime.equals("text/plain") ||
                                mime.equals("application/zip")) accepted.add(mime);
                        if (mime.equals(".vtt") || mime.equals(".srt") || mime.equals(".zip")) {
                            accepted.add("application/octet-stream");
                        }
                        if (mime.equals(".srt")) accepted.add("text/srt");
                        if (mime.equals(".mkv")) accepted.add("video/x-matroska");
                        if (mime.equals(".mov")) accepted.add("video/quicktime");
                    }
                }
                if (!accepted.isEmpty()) {
                    picker.putExtra(Intent.EXTRA_MIME_TYPES, accepted.toArray(new String[0]));
                }
                try {
                    startActivityForResult(picker, IMPORT);
                } catch (ActivityNotFoundException e) {
                    chooser = null;
                    callback.onReceiveValue(null);
                    notifyUser("请启用系统文件选择器");
                }
                return true;
            }
        });
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }
        editor.addJavascriptInterface(bridge, "OrbitAndroid");
        editor.loadUrl(HOME);
    }

    @Override public void onBackPressed() { goBack(); }

    private void goBack() {
        editor.evaluateJavascript("!!(window.onOrbitBack && window.onOrbitBack())", result -> {
            if (!"true".equals(result)) moveTaskToBack(true);
        });
    }

    private void notifyUser(String message) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show();
    }

    private void applyBars(boolean dark) {
        int color = dark ? 0xff161820 : 0xfff6f7fb;
        root.setBackgroundColor(color);
        if (Build.VERSION.SDK_INT < 35) {
            getWindow().setStatusBarColor(color);
            getWindow().setNavigationBarColor(color);
        }
        if (Build.VERSION.SDK_INT >= 30) {
            int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                    | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            WindowInsetsController ic = root.getWindowInsetsController();
            if (ic != null) ic.setSystemBarsAppearance(dark ? 0 : mask, mask);
        } else {
            root.setSystemUiVisibility(dark ? 0 :
                    View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }
    }

    @Override public void onConfigurationChanged(Configuration config) {
        super.onConfigurationChanged(config);
        // Rotation and keyboard changes resize the WebView automatically.
        // Only theme changes require a round trip through the JS bridge.
        int next = config.uiMode & Configuration.UI_MODE_NIGHT_MASK;
        if (systemNight == next) return;
        systemNight = next;
        editor.evaluateJavascript("window.dispatchEvent(new Event('orbit-themechange'))", null);
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        boolean ok = result == RESULT_OK && data != null;
        if (code == IMPORT && chooser != null) {
            Set<Uri> images = new LinkedHashSet<>();
            if (ok) {
                ClipData clip = data.getClipData();
                if (clip == null) collect(images, data.getData());
                else for (int i = 0; i < clip.getItemCount(); i++) {
                    collect(images, clip.getItemAt(i).getUri());
                }
            }
            ValueCallback<Uri[]> cb = chooser;
            chooser = null;
            cb.onReceiveValue(images.isEmpty() ? null : images.toArray(new Uri[0]));
        }
        if (code == EXPORT) bridge.writeSelection(ok ? data.getData() : null);
    }

    private static void collect(Set<Uri> list, Uri item) {
        if (item != null && "content".equals(item.getScheme())) list.add(item);
    }

    @Override protected void onPause() {
        editor.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        editor.onResume();
    }

    @Override protected void onDestroy() {
        if (chooser != null) chooser.onReceiveValue(null);
        editor.removeJavascriptInterface("OrbitAndroid");
        frames.close();
        voice.close();
        bridge.dispose();
        root.removeView(editor);
        editor.destroy();
        super.onDestroy();
    }

    /** Receive bounded chunks into private cache. The page never gets a system path or URI. */
    public final class SaveBridge {
        @android.webkit.JavascriptInterface public void checkForUpdates() {
            io.github.etherealnymph.updates.AppUpdateActivity.open(MainActivity.this);
        }
        private static final long LIMIT = 256L * 1024 * 1024;
        private File temp;
        private FileOutputStream sink;
        private long bytes;
        private String name, type;
        private boolean choosing, disposed;

        @JavascriptInterface public boolean avcStart(int width, int height, int fps, int bitrate) {
            return frames.start(width,height,fps,bitrate);
        }
        @JavascriptInterface public String avcFrame(String data, double ts) { return frames.frame(data,ts); }
        @JavascriptInterface public void avcEnd() { frames.close(); }

        @JavascriptInterface public void speech(String body) { voice.request(body); }

        @JavascriptInterface public boolean isDark() {
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                    == Configuration.UI_MODE_NIGHT_YES;
        }

        @JavascriptInterface public void setDarkBars(boolean dark) {
            getSharedPreferences("appearance", MODE_PRIVATE).edit().putBoolean("night", dark).apply();
            runOnUiThread(() -> {
                if (isDestroyed()) return;
                editor.setBackgroundColor(dark ? 0xff1e2029 : 0xffffffff);
                applyBars(dark);
            });
        }

        @JavascriptInterface public synchronized boolean beginSave(String filename, String mime) {
            if (disposed || choosing || temp != null || filename == null || mime == null) return false;
            type = mime.split(";", 2)[0].toLowerCase(Locale.ROOT).trim();
            String ext;
            switch (type) {
                case "image/png": ext = ".png"; break;
                case "image/jpeg": ext = ".jpg"; break;
                case "image/webp": ext = ".webp"; break;
                case "image/gif": ext = ".gif"; break;
                case "text/html": ext = ".html"; break;
                case "video/mp4": ext = ".mp4"; break;
                case "video/quicktime": ext = ".mov"; break;
                case "video/x-matroska": ext = ".mkv"; break;
                case "video/webm": ext = ".webm"; break;
                case "audio/mpeg": ext = ".mp3"; break;
                case "audio/wav": ext = ".wav"; break;
                case "application/x-subrip": ext = ".srt"; break;
                case "text/vtt": ext = ".vtt"; break;
                case "text/plain": ext = ".txt"; break;
                case "text/markdown": ext = ".md"; break;
                case "application/zip": ext = ".zip"; break;
                default: return false;
            }
            name = filename.replaceAll("[\\p{Cntrl}\\\\/:*?\"<>|]", "_").trim();
            if (name.isEmpty() || name.length() > 128) name = "OrbitPix" + ext;
            if (!name.toLowerCase(Locale.ROOT).endsWith(ext)) name += ext;
            try {
                temp = File.createTempFile("orbitpix-", ".tmp", getCacheDir());
                sink = new FileOutputStream(temp);
                bytes = 0;
                return true;
            } catch (IOException e) {
                clear();
                return false;
            }
        }

        @JavascriptInterface public synchronized boolean appendBase64(String chunk) {
            if (sink == null) return false;
            try {
                if (chunk == null || chunk.length() > 524288) throw new IOException();
                byte[] raw = Base64.decode(chunk, Base64.NO_WRAP);
                bytes += raw.length;
                if (bytes > LIMIT) throw new IOException();
                sink.write(raw);
                return true;
            } catch (IOException | IllegalArgumentException e) {
                clear();
                return false;
            }
        }

        @JavascriptInterface public synchronized void abortSave() {
            if (!choosing) clear();
        }

        @JavascriptInterface public synchronized boolean finishSave() {
            if (sink == null) return false;
            try {
                if (bytes == 0) throw new IOException();
                sink.close();
                sink = null;
            } catch (IOException e) {
                clear();
                return false;
            }
            choosing = true;
            Intent save = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(type).putExtra(Intent.EXTRA_TITLE, name);
            runOnUiThread(() -> {
                if (isDestroyed()) return;
                try {
                    startActivityForResult(save, EXPORT);
                } catch (ActivityNotFoundException e) {
                    complete("failed");
                }
            });
            return true;
        }

        synchronized void writeSelection(Uri selected) {
            if (!choosing || temp == null) return;
            if (selected == null || !"content".equals(selected.getScheme())) {
                complete("cancelled");
                return;
            }
            final File source = temp;
            temp = null;
            new Thread(() -> {
                boolean ok = false;
                try (FileInputStream in = new FileInputStream(source);
                     OutputStream out = getContentResolver().openOutputStream(selected, "w")) {
                    if (out == null) throw new IOException();
                    byte[] buffer = new byte[65536];
                    int n;
                    while ((n = in.read(buffer)) != -1) out.write(buffer, 0, n);
                    out.flush();
                    ok = true;
                } catch (IOException | RuntimeException e) {
                    ok = false;
                } finally {
                    source.delete();
                }
                final String status = ok ? "saved" : "failed";
                runOnUiThread(() -> complete(status));
            }, "OrbitPix-export").start();
        }

        synchronized void complete(String status) {
            choosing = false;
            clear();
            if (!disposed) editor.evaluateJavascript(
                    "if(window.onOrbitSaved) window.onOrbitSaved('" + status + "')", null);
        }

        synchronized void dispose() {
            disposed = true;
            clear();
        }

        private void clear() {
            if (sink != null) try { sink.close(); } catch (IOException ignored) {}
            if (temp != null) temp.delete();
            temp = null;
            sink = null;
        }
    }
}
