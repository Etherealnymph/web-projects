package com.etherealnymph.inkrun;

import android.content.Context;
import android.util.AtomicFile;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.Set;

/** One atomic private file per tab. Only changed tabs cross the WebView bridge. */
final class Drafts {
    private final File directory;
    private final AtomicFile index;

    Drafts(Context context) {
        directory = new File(context.getFilesDir(), "workspace");
        index = new AtomicFile(new File(directory, "session.json"));
    }

    private AtomicFile file(String id) throws IOException {
        if (!id.matches("[0-9a-f]{24}")) throw new IOException("标签标识无效");
        return new AtomicFile(new File(directory, id + ".json"));
    }

    private static void put(AtomicFile target, JSONObject data) throws IOException {
        byte[] bytes = data.toString().getBytes(StandardCharsets.UTF_8);
        FileOutputStream stream = target.startWrite();
        try {
            stream.write(bytes);
            target.finishWrite(stream);
        } catch (Exception error) {
            target.failWrite(stream);
            throw new IOException("草稿保存失败，请检查剩余存储。", error);
        }
    }

    private static JSONObject get(AtomicFile source) throws Exception {
        return new JSONObject(new String(source.readFully(), StandardCharsets.UTF_8));
    }

    JSONObject load() throws Exception {
        JSONObject result = new JSONObject();
        if (!index.getBaseFile().exists() && !new File(directory, "session.json.bak").exists()) return result;
        JSONObject meta = get(index);
        JSONArray ids = meta.getJSONArray("order"), docs = new JSONArray();
        for (int i = 0; i < ids.length(); ++i) docs.put(get(file(ids.getString(i))));
        return result.put("meta", meta).put("docs", docs);
    }

    void update(JSONObject request) throws Exception {
        if (!directory.isDirectory() && !directory.mkdirs()) throw new IOException("无法创建草稿目录。");
        JSONObject meta = request.getJSONObject("meta");
        JSONArray order = meta.getJSONArray("order"), docs = request.getJSONArray("docs");
        if (order.length() > 24) throw new IOException("打开的标签过多。");
        Set<String> keep = new HashSet<>();
        for (int i=0; i<order.length(); ++i) keep.add(file(order.getString(i)).getBaseFile().getName());
        for (int i=0; i<docs.length(); ++i) {
            JSONObject data = docs.getJSONObject(i);
            put(file(data.getString("id")), data);
        }
        put(index, meta);
        File[] files = directory.listFiles();
        if (files != null) for (File f : files) {
            if (f.getName().matches("[0-9a-f]{24}\\.json") && !keep.contains(f.getName())) new AtomicFile(f).delete();
        }
    }
}

