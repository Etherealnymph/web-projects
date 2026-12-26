package com.etherealnymph.inkrun;

import android.content.ClipData;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.CharBuffer;
import java.nio.charset.Charset;
import java.security.MessageDigest;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;

final class Documents {
    static final int MAX_FILE = 8 * 1024 * 1024;
    private static final int MAX_BATCH = 16 * 1024 * 1024;
    private static final int ACCESS = Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
    private final ContentResolver resolver;

    Documents(Context context) {
        resolver = context.getContentResolver();
    }

    static Intent open() {
        return new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
            .addFlags(ACCESS | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
    }

    static Intent create(String name) throws IOException {
        if (name.trim().isEmpty() || name.contains("/") || name.contains("\\") || name.contains("\0"))
            throw new IOException("请选择不含路径符号的文件名。");
        return new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType(mime(name)).putExtra(Intent.EXTRA_TITLE, name)
            .addFlags(ACCESS | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
    }

    static String mime(String name) {
        String ext = name.substring(name.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        switch (ext) {
            case "doc": return "application/msword";
            case "docx": return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            case "txt": return "text/plain";
            case "md": case "markdown": return "text/markdown";
            case "html": case "htm": return "text/html";
            case "json": return "application/json";
            case "css": return "text/css";
            case "xml": return "application/xml";
            default: return "application/octet-stream";
        }
    }

    static Uri requireDocument(Uri uri) throws IOException {
        if (uri == null || !"content".equals(uri.getScheme()) || uri.getAuthority()==null ||
                PageProvider.AUTHORITY.equals(uri.getAuthority())) throw new IOException("请用系统文件选择器选择文件。");
        return uri;
    }

    private void retain(Uri uri, int flags) {
        if ((flags & Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION) == 0) return;
        try { resolver.takePersistableUriPermission(uri, flags & ACCESS); }
        catch (SecurityException ignored) { /* Some remote providers only issue temporary grants. */ }
    }

    String displayName(Uri uri, String fallback) {
        try (Cursor c = resolver.query(uri, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c!=null && c.moveToFirst() && !c.isNull(0) && !c.getString(0).isEmpty()) return c.getString(0);
        } catch (RuntimeException ignored) {}
        return fallback;
    }

    private byte[] bytes(Uri uri) throws IOException {
        try (InputStream in = resolver.openInputStream(requireDocument(uri));
             ByteArrayOutputStream buffer = new ByteArrayOutputStream()) {
            if(in==null) throw new IOException("文件不可读。");
            byte[] block = new byte[32768];
            int n;
            while ((n=in.read(block))!=-1) {
                if (buffer.size()+n>MAX_FILE) throw new IOException("文件超过 8 MiB。");
                buffer.write(block,0,n);
            }
            return buffer.toByteArray();
        }
    }

    static String digest(byte[] bytes) throws Exception {
        return Base64.encodeToString(MessageDigest.getInstance("SHA-256").digest(bytes), Base64.NO_WRAP);
    }

    JSONObject read(Intent data) throws Exception {
        Set<Uri> uris = new LinkedHashSet<>();
        ClipData clip = data.getClipData();
        if (data.getData()!=null) uris.add(data.getData());
        if (clip!=null) for (int i=0;i<clip.getItemCount();i++) {
            Uri uri=clip.getItemAt(i).getUri();
            if (uri!=null) uris.add(uri);
        }
        JSONArray files = new JSONArray(), errors = new JSONArray();
        int total=0;
        for (Uri uri : uris) {
            if (files.length()>=24) { errors.put("一次只能打开 24 个文件。"); break; }
            String name = "未命名.txt";
            try {
                requireDocument(uri);
                name=displayName(uri,name);
                byte[] raw=bytes(uri);
                total+=raw.length;
                if (total>MAX_BATCH) { errors.put("本次打开的文件合计超过 16 MiB，请分批打开。");break; }
                retain(uri,data.getFlags());
                files.put(new JSONObject().put("name",name).put("uri",uri.toString()).put("hash",digest(raw))
                    .put("data",Base64.encodeToString(raw,Base64.NO_WRAP)));
            } catch (Exception e) {
                String detail=e instanceof IOException && "文件超过 8 MiB。".equals(e.getMessage())
                    ?e.getMessage():"无法读取，请从系统文件选择器重新打开。";
                errors.put(name+" · "+detail);
            }
        }
        if (uris.isEmpty()) errors.put("未选择文件。");
        return new JSONObject().put("files",files).put("errors",errors);
    }

    private byte[] encoded(JSONObject request) throws Exception {
        byte[] raw;
        if(request.has("gbText")){
            try {
                ByteBuffer encoded=Charset.forName("GB18030").newEncoder().encode(CharBuffer.wrap(request.getString("gbText")));
                raw=new byte[encoded.remaining()];encoded.get(raw);
            } catch(Exception error){ throw new IOException("内容无法以 GB18030 编码，请转为 UTF-8 保存。"); }
        } else raw=Base64.decode(request.getString("data"),Base64.DEFAULT);
        if (raw.length>MAX_FILE) throw new IOException("保存内容超过 8 MiB，请分成多个文件。");
        return raw;
    }

    JSONObject write(JSONObject request, Intent chosen) throws Exception {
        boolean fresh=chosen!=null;
        Uri uri=requireDocument(fresh?chosen.getData():Uri.parse(request.getString("uri")));
        String name=displayName(uri,request.getString("name"));
        if(uri.toString().equals(request.optString("protectUri"))) throw new IOException("请选择新的文件名，保留原件。");
        if (fresh) {
            retain(uri,chosen.getFlags());
            if(!mime(name).equals(mime(request.getString("name"))) &&
                    (mime(name).contains("word")||mime(request.getString("name")).contains("word")))
                throw new IOException("Word 扩展名与内容不符，请返回编辑器使用“另存为”转换格式。");
        } else {
            try {
                if(!digest(bytes(uri)).equals(request.optString("hash"))) return new JSONObject().put("conflict",true);
            } catch (IOException | SecurityException e) { return new JSONObject().put("conflict",true); }
        }
        byte[] raw=encoded(request);
        try (OutputStream out=resolver.openOutputStream(uri,"wt")) {
            if(out==null) throw new IOException("文件无法写入，请尝试另存为。");
            out.write(raw);
            out.flush();
        } catch (SecurityException e) { return new JSONObject().put("conflict",true); }
        return new JSONObject().put("name",name).put("uri",uri.toString()).put("hash",digest(raw));
    }
}

