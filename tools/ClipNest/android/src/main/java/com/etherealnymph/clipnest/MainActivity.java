package com.etherealnymph.clipnest;

import android.app.Activity;
import android.content.*;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import androidx.core.content.FileProvider;
import androidx.core.view.*;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;

public final class MainActivity extends Activity {
    static final String HOME="https://clipnest.local/";
    static final String AUTHOR="https://etherealnymph.github.io/web-projects/index.html";
    static final String AUTHORITY="com.etherealnymph.clipnest.photos";
    static final int IMPORT=11, EXPORT=12, PATH=13;
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private final ExecutorService network=Executors.newSingleThreadExecutor();
    private WebView web;
    private FrameLayout container;
    private ClipboardManager clipboard;
    private SharedPreferences prefs;
    private volatile Library library;
    private volatile JSONObject options;
    private JSONObject pending,release;
    private boolean ready,focused;
    private long lastStamp;
    private Intent shared;
    private final ClipboardManager.OnPrimaryClipChangedListener changed=()->checkClipboard(0);
    interface Job { Object run() throws Exception; }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        prefs=getSharedPreferences("ClipNest",MODE_PRIVATE);
        clipboard=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
        lastStamp=prefs.getLong("lastStamp",-1);
        try(InputStream in=getAssets().open("release.json")){
            options=new JSONObject(prefs.getString("prefs","{}"));
            release=new JSONObject(Library.text(in));
        }catch(Exception e){throw new IllegalStateException(e);}
        library=new Library(this,prefs);
        if(state==null && isShare(getIntent()))shared=getIntent();
        WindowCompat.setDecorFitsSystemWindows(getWindow(),false);
        container=new FrameLayout(this);
        ViewCompat.setOnApplyWindowInsetsListener(container,(v,ins)->{
            androidx.core.graphics.Insets b=ins.getInsets(WindowInsetsCompat.Type.systemBars()
                |WindowInsetsCompat.Type.ime()|WindowInsetsCompat.Type.displayCutout());
            v.setPadding(b.left,b.top,b.right,b.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        web=new WebView(this);
        web.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setTextZoom(100);
        web.setWebViewClient(new LocalClient());
        web.addJavascriptInterface(new Bridge(),"ClipNestAndroid");
        container.addView(web);
        applyTheme();
        setContentView(container);
        web.loadUrl(HOME+"index.html");
        clipboard.addPrimaryClipChangedListener(changed);
        cleanCache();
    }
    private final class LocalClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
        @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
            try {
                String url=req.getUrl().toString();
                if(!url.startsWith(HOME))throw new IOException();
                String name=url.substring(HOME.length());
                InputStream in;String mime;
                if(name.startsWith("photo/") || name.startsWith("thumb/")){
                    in=library.photo(name.substring(6),name.startsWith("thumb/"));mime="image/png";
                }else {
                    switch(name) {
                        case "index.html":mime="text/html";break;
                        case "style.css":case "reader.css":mime="text/css";break;
                        case "app.js":case "icons.js":case "core.js":case "reader.js":case "markdown-it.min.js":mime="text/javascript";break;
                        case "logo.png":mime="image/png";break;
                        case "empty.svg":mime="image/svg+xml";break;
                        default:throw new IOException();
                    }
                    in=getAssets().open(name);
                }
                return new WebResourceResponse(mime,mime.equals("image/png")?null:"utf-8",200,"OK",
                    Collections.singletonMap("Cache-Control","no-store"),in);
            }catch(Exception e){
                return new WebResourceResponse("text/plain","utf-8",404,"Missing",null,new ByteArrayInputStream(new byte[0]));
            }
        }
    }
    private void send(int id,String event,Object data,String problem){
        try{
            JSONObject m=new JSONObject().put("id",id).put("event",event).put("value",data).put("error",problem);
            String script="window.receive && window.receive(JSON.parse("+JSONObject.quote(m.toString())+"))";
            runOnUiThread(()->{if(!isDestroyed())web.evaluateJavascript(script,null);});
        }catch(JSONException ignored){}
    }
    private void reply(int id,Object value){send(id,null,value,null);}
    private void event(String event,Object value){send(0,event,value,null);}
    private void error(int id,Throwable e){
        String msg=e.getMessage();
        if(e instanceof SecurityException)msg="读取失败，请检查文件或剪贴板访问权限";
        if(e instanceof OutOfMemoryError)msg="照片过大，设备内存不足";
        if(msg==null || msg.isEmpty())msg="操作失败，请检查文件和可用空间";
        if(id==0)event("notice",msg);else send(id,null,null,msg);
    }
    private void work(int id,Job job){
        io.execute(()->{
            try{Object data=job.run();if(id==0)event("capture",data);else reply(id,data);}
            catch(Exception|OutOfMemoryError e){error(id,e);}
        });
    }
    public final class Bridge {
        @JavascriptInterface public void post(String input) {
            try{
                JSONObject m=new JSONObject(input);
                runOnUiThread(()->dispatch(m));
            }catch(JSONException ignored){}
        }
    }
    private void dispatch(JSONObject m){
        int id=m.optInt("id");
        try{
            switch(m.getString("op")){
                case "init":
                    work(id,()->{
                        String data=library.open();
                        return new JSONObject().put("prefs",options).put("data",data).put("path",library.path())
                            .put("release",release).put("dark",darkSystem());
                    });break;
                case "ready":ready=true;reply(id,true);onFocused();break;
                case "prefs":
                    JSONObject next=m.getJSONObject("prefs");
                    if(!prefs.edit().putString("prefs",next.toString()).commit())throw new IOException("设置保存失败");
                    options=next;applyTheme();reply(id,true);break;
                case "save":
                    work(id,()->{
                        boolean cleaned=library.save(m.getString("data"));
                        JSONArray remove=m.getJSONArray("remove");
                        for(int i=0;i<remove.length();i++){
                            String name=remove.getString(i);
                            cleaned=library.removePhoto(name)&&cleaned;
                            File cache=new File(new File(getCacheDir(),"clipboard"),name);
                            if(cache.exists()&&!cache.delete())cleaned=false;
                        }
                        if(!cleaned)return new JSONObject().put("warning","部分旧文件未能清理，请检查保存位置。");
                        return true;
                    });break;
                case "discard":
                    work(id,()->{
                        JSONArray failed=m.getJSONArray("images");
                        for(int i=0;i<failed.length();i++)library.removePhoto(failed.getString(i));
                        return true;
                    });break;
                case "collect":checkClipboard(id);break;
                case "copy":
                    if(m.getString("image").isEmpty()){
                        publish(id,ClipData.newPlainText("ClipNest",m.getString("text")));
                    }else copyImage(id,m.getString("image"));
                    break;
                case "import":
                    pick(m,new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                         .setType("image/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true),IMPORT);break;
                case "path":
                    pick(m,new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION
                        |Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION
                        |Intent.FLAG_GRANT_PREFIX_URI_PERMISSION),PATH);break;
                case "export":
                    pick(m,new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                         .setType("application/zip").putExtra(Intent.EXTRA_TITLE,"ClipNest-"+System.currentTimeMillis()+".zip"),EXPORT);break;
                case "minimize":moveTaskToBack(true);reply(id,true);break;
                case "author":open(AUTHOR);reply(id,true);break;
                case "open":open(m.getString("url"));reply(id,true);break;
                case "update":
                    network.execute(()->{
                        try{
                            String source=options.optString("feedUrl","");
                            if(source.isEmpty())source=release.getJSONObject("feeds").getString("android");
                            reply(id,fetch(source));
                        }
                        catch(Exception e){error(id,e);}
                    });break;
                default:throw new IOException("不支持的操作");
            }
        } catch(Exception e){error(id,e);}
    }
    private void pick(JSONObject request,Intent intent,int code) throws Exception {
        if(pending!=null)throw new IOException("请先关闭文件选择器");
        pending=request;
        try {startActivityForResult(intent,code);}catch(Exception e){pending=null;throw e;}
    }
    @Override protected void onActivityResult(int code,int result,Intent intent){
        super.onActivityResult(code,result,intent);
        if(pending==null)return;
        JSONObject request=pending;pending=null;
        int id=request.optInt("id");
        if(result!=RESULT_OK || intent==null){reply(id,null);return;}
        Uri file=intent.getData();
        if(code==IMPORT){
            ArrayList<Uri> list=new ArrayList<>();
            ClipData data=intent.getClipData();
            if(data!=null)for(int i=0;i<data.getItemCount();i++)list.add(data.getItemAt(i).getUri());
            else if(file!=null)list.add(file);
            work(id,()->importAll(list,System.currentTimeMillis()));
        }else if(code==PATH){
            work(id,()->{
                if(file==null)throw new IOException("未选择文件夹");
                getContentResolver().takePersistableUriPermission(file,Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                library=library.migrate(file);
                return library.path();
            });
        }else if(code==EXPORT){
            work(id,()->{
                if(file==null)throw new IOException("未指定导出位置");
                try(OutputStream out=getContentResolver().openOutputStream(file,"wt")){
                    if(out==null)throw new IOException("无法创建 ZIP 文件");
                    library.exportTo(out,request);
                }
                return true;
            });
        }
    }
    private boolean darkSystem(){
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;
    }
    private void applyTheme(){
        String theme=options.optString("theme","dark");
        boolean dark="auto".equals(theme)?darkSystem():"dark".equals(theme);
        int c=dark?Color.rgb(25,30,42):Color.WHITE;
        container.setBackgroundColor(c);web.setBackgroundColor(c);
        WindowInsetsControllerCompat controller=WindowCompat.getInsetsController(getWindow(),container);
        controller.setAppearanceLightStatusBars(!dark);
        controller.setAppearanceLightNavigationBars(!dark);
        getWindow().setStatusBarColor(c);
        getWindow().setNavigationBarColor(c);
        if(ready)event("appearance",darkSystem());
    }
    @Override public void onConfigurationChanged(Configuration next){
        super.onConfigurationChanged(next);applyTheme();
    }
    private void checkClipboard(int id){
        boolean manual=id!=0;
        if(!ready||!focused||pending!=null||!hasWindowFocus()||!manual&&!options.optBoolean("monitor",true)){
            if(manual)error(id,new IOException("应用需要在前台才能访问剪贴板"));
            return;
        }
        try {
            ClipDescription desc=clipboard.getPrimaryClipDescription();
            if(desc==null)throw new IOException("剪贴板为空");
            long stamp=desc.getTimestamp();
            if(!manual && stamp>0 && stamp==lastStamp)return;
            PersistableBundle extras=desc.getExtras();
            if(extras!=null && extras.getBoolean("android.content.extra.IS_SENSITIVE",false))
                throw new IOException("该内容已标记为私密，不予保存");
            if(!manual && extras!=null && extras.getBoolean("clipnest.self",false))return;
            ClipData data=clipboard.getPrimaryClip();
            if(data==null||data.getItemCount()==0)throw new IOException("没有可收录的文字或照片");
            long at=!manual && stamp>0?stamp:System.currentTimeMillis();
            ArrayList<Uri> photos=new ArrayList<>();
            JSONArray texts=new JSONArray();
            for(int i=0;i<data.getItemCount();i++){
                ClipData.Item item=data.getItemAt(i);
                Uri uri=item.getUri();
                if(uri!=null && "content".equals(uri.getScheme()) && (desc.hasMimeType("image/*") ||
                    String.valueOf(getContentResolver().getType(uri)).startsWith("image/")))photos.add(uri);
                else if(item.getText()!=null && item.getText().length()>0)texts.put(text(item.getText(),at));
                else if(uri!=null && ("https".equals(uri.getScheme())||"http".equals(uri.getScheme())))texts.put(text(uri.toString(),at));
            }
            if(photos.isEmpty() && texts.length()==0)throw new IOException("不支持的剪贴板格式");
            lastStamp=stamp;
            work(id,()->{
                JSONArray result;
                try{result=importAll(photos,at);}
                catch(Exception e){runOnUiThread(()->lastStamp=-1);throw e;}
                for(int i=0;i<texts.length();i++)result.put(texts.get(i));
                prefs.edit().putLong("lastStamp",stamp).apply();
                return result;
            });
        }catch(Exception e){if(manual)error(id,e);}
    }
    private JSONObject text(CharSequence value,long at) throws JSONException {
        return new JSONObject().put("text",value.toString()).put("at",at);
    }
    private JSONArray importAll(List<Uri> photos,long at) throws Exception {
        JSONArray a=new JSONArray();
        int failures=0;
        for(Uri uri:photos){
            try {a.put(library.importPhoto(uri,at));}
            catch(Exception|OutOfMemoryError e){failures++;}
        }
        if(failures>0){
            String msg=failures+" 张照片无法读取，请检查格式、访问权限及可用空间";
            if(a.length()==0)throw new IOException(msg);
            event("notice",msg);
        }
        return a;
    }
    private void cleanCache(){
        File[] files=new File(getCacheDir(),"clipboard").listFiles();
        if(files!=null)for(File f:files)if(System.currentTimeMillis()-f.lastModified()>86400000L)f.delete();
    }
    private void copyImage(int id,String name){
        io.execute(()->{
            try{
                File dir=new File(getCacheDir(),"clipboard");
                if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException("无法创建缓存");
                File temp=new File(dir,name);
                try(InputStream input=library.photo(name,false);OutputStream out=new FileOutputStream(temp)){Library.copy(input,out);}
                Uri uri=FileProvider.getUriForFile(this,AUTHORITY,temp);
                ClipData clip=ClipData.newUri(getContentResolver(),"ClipNest",uri);
                runOnUiThread(()->publish(id,clip));
            }catch(Exception e){error(id,e);}
        });
    }
    private void publish(int id,ClipData data){
        try{
            PersistableBundle b=new PersistableBundle();
            b.putBoolean("clipnest.self",true);
            data.getDescription().setExtras(b);
            clipboard.setPrimaryClip(data);
            reply(id,true);
        } catch(Exception e){error(id,e);}
    }
    private boolean isShare(Intent i){
        return i!=null && (Intent.ACTION_SEND.equals(i.getAction()) || Intent.ACTION_SEND_MULTIPLE.equals(i.getAction()));
    }
    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        focused=hasFocus;
        if(focused)onFocused();
    }
    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);
        if(isShare(intent)){shared=intent;onFocused();}
    }
    private void onFocused(){
        if(!ready || !focused || pending!=null)return;
        if(shared==null){checkClipboard(0);return;}
        Intent incoming=shared;shared=null;
        try{
            long at=System.currentTimeMillis();
            if(String.valueOf(incoming.getType()).startsWith("image/")){
                List<Uri> images=Intent.ACTION_SEND_MULTIPLE.equals(incoming.getAction())?
                    incoming.getParcelableArrayListExtra(Intent.EXTRA_STREAM):Collections.singletonList(incoming.getParcelableExtra(Intent.EXTRA_STREAM));
                if(images==null)throw new IOException("分享内容缺少照片");
                work(0,()->importAll(images,at));
            }else{
                CharSequence value=incoming.getCharSequenceExtra(Intent.EXTRA_TEXT);
                if(value!=null)event("capture",new JSONArray().put(text(value,at)));
            }
        }catch(Exception e){error(0,e);}
    }
    private void open(String url) throws IOException {
        Uri uri=Uri.parse(url);
        if(!"https".equals(uri.getScheme())||uri.getHost()==null||uri.getUserInfo()!=null)throw new IOException("链接无效");
        startActivity(new Intent(Intent.ACTION_VIEW,uri).addCategory(Intent.CATEGORY_BROWSABLE));
    }
    private static String fetch(String url) throws Exception {
        URI source=new URI(url);
        if(!"https".equals(source.getScheme()) || source.getHost()==null || source.getUserInfo()!=null
                || source.getFragment()!=null || url.length()>2048)throw new IOException("无效的更新地址");
        HttpURLConnection conn=(HttpURLConnection)source.toURL().openConnection();
        conn.setUseCaches(false);
        conn.setRequestProperty("Cache-Control","no-cache");
        conn.setConnectTimeout(8000);conn.setReadTimeout(8000);conn.setInstanceFollowRedirects(false);
        try {
            if(conn.getResponseCode()!=200)throw new IOException("更新服务不可用");
            try(InputStream in=conn.getInputStream()){
                byte[] buffer=new byte[4096];int n;
                ByteArrayOutputStream result=new ByteArrayOutputStream();
                while((n=in.read(buffer))!=-1){
                    if(result.size()+n>65536)throw new IOException("版本信息过长");
                    result.write(buffer,0,n);
                }
                return result.toString(StandardCharsets.UTF_8.name());
            }
        }finally{conn.disconnect();}
    }
    @Override public void onBackPressed(){if(ready)event("back",true);else super.onBackPressed();}
    @Override protected void onDestroy(){
        ready=false;
        clipboard.removePrimaryClipChangedListener(changed);
        io.shutdown();network.shutdownNow();
        container.removeView(web);web.removeJavascriptInterface("ClipNestAndroid");web.destroy();
        super.onDestroy();
    }
}
