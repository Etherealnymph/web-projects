package com.etherealnymph.inkrun;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONException;
import org.json.JSONObject;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends Activity {
    private static final String HOME="https://inkrun.invalid/index.html";
    private static final int OPEN=41, CREATE=42;
    // Serialize reads, writes, and session restores, including across activity recreation.
    private static final ExecutorService IO=Executors.newSingleThreadExecutor();
    private WebView web;
    private Documents documents;
    private Drafts drafts;
    private JSONObject pending;
    private Intent initialFile;
    private boolean ready;
    private final Terminal terminal=new Terminal();
    private final java.util.concurrent.atomic.AtomicReference<ChatService> chat = new java.util.concurrent.atomic.AtomicReference<>();

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        documents=new Documents(this);
        drafts=new Drafts(this);
        if(saved==null && Intent.ACTION_VIEW.equals(getIntent().getAction()))initialFile=getIntent();
        Appearance.bars(this);
        web=new WebView(this);
        Appearance.webDefaults(web);
        web.setBackgroundColor(Appearance.paper(Appearance.dark(this)));
        web.setWebViewClient(new LocalClient());
        web.addJavascriptInterface(new Bridge(),"Ink");
        setContentView(web);
        IO.execute(()->PageProvider.clean(getApplicationContext()));
        web.loadUrl(HOME);
    }

    private final class LocalClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){
            if (r.isForMainFrame() && r.hasGesture() && ("https".equals(r.getUrl().getScheme()) || "http".equals(r.getUrl().getScheme())) && !"inkrun.invalid".equals(r.getUrl().getHost())) {
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); }
                catch (android.content.ActivityNotFoundException | SecurityException e) { Toast.makeText(MainActivity.this,"没有可用的浏览器",Toast.LENGTH_SHORT).show(); }
            }
            return true;
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
            Uri url=r.getUrl();
            if ("https".equals(url.getScheme()) && "inkrun.invalid".equals(url.getAuthority()) && "GET".equals(r.getMethod())) {
                String path=url.getPath();
                if(!r.isForMainFrame() && path!=null && path.startsWith("/terminal/"))
                    return terminal.read(path.substring(10));
                if(path!=null && path.matches("/[a-zA-Z0-9._/-]+") && !path.contains("..") &&
                        (!r.isForMainFrame()||HOME.equals(url.toString()))) {
                    path=path.substring(1);
                    try {
                        InputStream bytes=getAssets().open(path);
                        String mime=path.endsWith(".html")?"text/html":path.endsWith(".js")?"application/javascript":
                            path.endsWith(".css")?"text/css":path.endsWith(".svg")?"image/svg+xml":
                            path.endsWith(".json")?"application/json":path.endsWith(".wasm")?"application/wasm":
                            path.endsWith(".txt")?"text/plain":"application/octet-stream";
                        String charset=(mime.startsWith("text/")||mime.endsWith("javascript")||mime.endsWith("json"))?"UTF-8":null;
                        Map<String,String> headers=new HashMap<>();
                        headers.put("X-Content-Type-Options","nosniff");
                        headers.put("Cache-Control","no-store");
                        if("worker.js".equals(path))headers.put("Content-Security-Policy",
                            "default-src 'none'; connect-src 'self'; script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'; worker-src 'none'");
                        return new WebResourceResponse(mime,charset,200,"OK",headers,bytes);
                    } catch(IOException ignored){}
                }
            }
            return new WebResourceResponse("text/plain","UTF-8",404,"Not found",
                Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
        }
        @Override public boolean onRenderProcessGone(WebView view,RenderProcessGoneDetail detail) {
            ready=false;
            if(view==web){web=null;view.destroy();}
            Toast.makeText(MainActivity.this,"运行所需内存不足或页面已停止，将恢复上次草稿。",Toast.LENGTH_LONG).show();
            recreate();
            return true;
        }
    }

    private void send(JSONObject data){
        final String json=data.toString();
        runOnUiThread(()->{
            if(web==null||isFinishing()||isDestroyed())return;
            if(json.length()<80000){
                web.evaluateJavascript("window.inkReceive&&window.inkReceive("+json+")",null);
                return;
            }
            int pos=0;
            while(pos<json.length()){
                int next=Math.min(pos+80000,json.length());
                if(next<json.length()&&Character.isHighSurrogate(json.charAt(next-1)))next--;
                String chunk=JSONObject.quote(json.substring(pos,next));
                web.evaluateJavascript("window.inkChunk&&window.inkChunk("+chunk+","+(next==json.length())+")",null);
                pos=next;
            }
        });
    }
    private void reply(int id,JSONObject result){
        if(id==0)return;
        try{send(result.put("id",id));}catch(JSONException ignored){}
    }
    private void event(String name,JSONObject details){
        try{send(details.put("event",name));}catch(JSONException ignored){}
    }
    private void error(int id,String message){
        try{
            if(id!=0)reply(id,new JSONObject().put("error",message));
            else event("error",new JSONObject().put("message",message));
        }catch(JSONException ignored){}
    }

    private final class Bridge {
        @android.webkit.JavascriptInterface public void checkForUpdates() {
            io.github.etherealnymph.updates.AppUpdateActivity.open(MainActivity.this);
        }
        @JavascriptInterface public boolean dark(){return Appearance.dark(MainActivity.this);}
        @JavascriptInterface public void post(String raw) {
            IO.execute(()->{
                int id=0;
                String op="";
                try{
                    JSONObject r=new JSONObject(raw);
                    id=r.optInt("id");
                    op=r.getString("op");
                    handle(id,op,r);
                }catch(Exception failure){
                    String msg="无法完成操作，请重试。";
                    if("init".equals(op))msg="无法读取上次的工作区。";
                    if("session".equals(op))msg="请检查手机存储空间。";
                    if("save".equals(op))msg="写入失败，草稿仍然保留，请尝试另存为。";
                    if(failure instanceof IOException && failure.getMessage()!=null && failure.getMessage().matches("^[\\u4e00-\\u9fff].{0,75}$"))msg=failure.getMessage();
                    error(id,msg);
                }
            });
        }
    }

    private void handle(int id,String op,JSONObject r)throws Exception {
        switch(op){
            case "gbSize":reply(id,new JSONObject().put("size",r.getString("text").getBytes("GB18030").length));break;
            case "startInput": terminal.begin(r.getString("run"));reply(id,new JSONObject());break;
            case "input": terminal.line(r.getString("run"),r.optString("line"),r.optBoolean("eof"));break;
            case "endInput": terminal.close();break;
            case "cancelChat": {
                ChatService c=chat.get();
                if(c!=null&&c.id==r.optInt("request")&&chat.compareAndSet(c,null))c.cancel();
                break;
            }
            case "chat": {
                ChatService task=new ChatService(id);
                if(!chat.compareAndSet(null,task)){error(id,"正在等待上次请求完成。");break;}
                new Thread(()->{
                    try{
                        String result=task.ask(r);
                        if(chat.compareAndSet(task,null))reply(id,new JSONObject().put("content",result));
                    }catch(Exception e){
                        String msg=e.getMessage();
                        if(msg==null||!msg.matches("^(请|服务|密钥|答复|对话|已取消).{0,55}$"))
                            msg="无法读取答复，请检查网络、HTTPS 接口和模型名称。";
                        if(chat.compareAndSet(task,null))error(id,msg);
                    }finally{chat.compareAndSet(task,null);}
                },"InkRun-AI").start();
                break;
            }
            case "init":
                reply(id,drafts.load().put("night",Appearance.night(this)));
                break;
            case "session":
                drafts.update(r);reply(id,new JSONObject());break;
            case "ready":
                runOnUiThread(()->{
                    ready=true;
                    if(initialFile!=null){external(initialFile);initialFile=null;}
                });break;
            case "theme":{
                String mode=r.optString("mode","system");
                getSharedPreferences("appearance",0).edit().putString("mode",mode).apply();
                runOnUiThread(()->{
                    if(web==null)return;
                    Appearance.bars(this);web.setBackgroundColor(Appearance.paper(Appearance.dark(this)));
                });break;
            }
            case "open":pick(r,Documents.open(),OPEN);break;
            case "recent":{
                Uri uri=Documents.requireDocument(Uri.parse(r.getString("uri")));
                reply(id,documents.read(new Intent().setData(uri)));break;
            }
            case "save":{
                if(r.optString("uri").isEmpty())pick(r,Documents.create(r.getString("name")),CREATE);
                else reply(id,documents.write(r,null));
                break;
            }
            case "preview":case "browser":{
                String text=r.getString("html");
                if(text.length()>24*1024*1024)throw new IOException("网页超过可预览的长度。");
                Uri page=PageProvider.store(this,text);
                runOnUiThread(()->{
                    try {
                        if("preview".equals(op))startActivity(new Intent(this,PreviewActivity.class)
                            .setData(page).putExtra("name",r.optString("name","网页预览")));
                        else PageProvider.browse(this,page);
                        reply(id,new JSONObject());
                    }catch(Exception e){error(id,"无法打开网页预览。");}
                });break;
            }
            case "copy":{
                String text=r.getString("text");
                runOnUiThread(()->{
                    try{
                        getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("InkRun",text));
                        reply(id,new JSONObject());
                    }catch(Exception e){error(id,"无法写入剪贴板。");}
                });break;
            }
            case "exit":runOnUiThread(()->moveTaskToBack(true));break;
            default:error(id,"无法识别这项操作。");
        }
    }

    private void pick(JSONObject request, Intent picker, int code) {
        runOnUiThread(()->{
            if(pending!=null){error(request.optInt("id"),"已有文件选择器正在使用。");return;}
            pending=request;
            try{startActivityForResult(picker,code);}
            catch(RuntimeException e){pending=null;error(request.optInt("id"),"手机未提供可用的系统文件选择器。");}
        });
    }

    @Override protected void onActivityResult(int code,int result,Intent data) {
        super.onActivityResult(code,result,data);
        if(code!=OPEN&&code!=CREATE)return;
        JSONObject request=pending;pending=null;
        if(request==null){
            if(result==RESULT_OK && data!=null&&code==OPEN)external(data);
            else if(code==CREATE)Toast.makeText(this,"已恢复工作区，请再次保存。",Toast.LENGTH_LONG).show();
            return;
        }
        int id=request.optInt("id");
        IO.execute(()->{
            try{
                if(result!=RESULT_OK||data==null){reply(id,new JSONObject().put("cancelled",true));return;}
                reply(id,code==CREATE?documents.write(request,data):documents.read(data));
            }catch(Exception e){
                String message=code==CREATE?"无法写入该位置，草稿仍然保留。":"无法读取所选文件。";
                if(e instanceof IOException && e.getMessage()!=null&&e.getMessage().matches("^[\\u4e00-\\u9fff].{0,75}$"))message=e.getMessage();
                error(id,message);
            }
        });
    }
    private void external(Intent intent){
        if(!ready){initialFile=intent;return;}
        IO.execute(()->{
            try{event("files",documents.read(intent));}catch(Exception e){error(0,"无法读取文件，请在应用中选择文件。");}
        });
    }
    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);
        if(Intent.ACTION_VIEW.equals(intent.getAction()))external(intent);
    }
    @Override public void onConfigurationChanged(Configuration config){
        super.onConfigurationChanged(config);
        Appearance.bars(this);
        try{if(ready)event("night",new JSONObject().put("night",Appearance.night(this)));}catch(JSONException ignored){}
    }
    @Override public void onBackPressed(){if(ready)event("back",new JSONObject());else super.onBackPressed();}
    @Override protected void onPause(){
        if(ready)event("flush",new JSONObject());
        super.onPause();
    }
    @Override protected void onDestroy(){
        if(web!=null){
            web.removeJavascriptInterface("Ink");web.stopLoading();web.destroy();web=null;
        }
        terminal.close();
        ChatService task=chat.getAndSet(null);
        if(task!=null)new Thread(task::cancel).start();
        super.onDestroy();
    }
}

