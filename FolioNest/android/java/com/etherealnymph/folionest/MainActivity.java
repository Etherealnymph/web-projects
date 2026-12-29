package com.etherealnymph.folionest;

import android.app.*;
import android.os.*;
import android.graphics.Color;
import android.content.*;
import android.content.res.Configuration;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import static com.etherealnymph.folionest.Library.obj;

public final class MainActivity extends Activity {
    static final int DIRECTORY=40,IMPORT=41,EXPORT=42,RESTORE=43,CAMERA=44,PICTURE=45,ATTACHMENT=46,MIC_ACCESS=47;
    static final String HOME="https://folio.local/index.html";
    final ExecutorService files=Executors.newSingleThreadExecutor();
    final ExecutorService network=Executors.newFixedThreadPool(2);
    final Map<Integer,HttpsURLConnection> requests=new ConcurrentHashMap<>();
    final Set<Integer> cancelled=Collections.synchronizedSet(new HashSet<>());
    final Handler ui=new Handler(Looper.getMainLooper());
    WebView browser;Library library;
    JSONObject pending;
    ValueCallback<Uri[]> attachment;
    PermissionRequest microphone;
    boolean trustedAudio(PermissionRequest request){
        return !dead&&browser!=null&&HOME.equals(browser.getUrl())
            &&"https://folio.local".equals(request.getOrigin().toString().replaceFirst("/$",""))
            &&request.getResources().length==1
            &&PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(request.getResources()[0]);
    }
    @Override public void onRequestPermissionsResult(int requestCode,String[] permissions,int[] results){
        super.onRequestPermissionsResult(requestCode,permissions,results);
        if(requestCode!=MIC_ACCESS||microphone==null)return;
        PermissionRequest request=microphone;microphone=null;
        if(trustedAudio(request)&&results.length==1&&results[0]==android.content.pm.PackageManager.PERMISSION_GRANTED)
            request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else request.deny();
    }
    volatile boolean dead;
    TextToSpeech voice;JSONObject waiting;
    boolean voiceReady;
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        library=new Library(this);
        browser=new WebView(this);applyTheme();
        setContentView(browser);
        WebSettings s=browser.getSettings();
        s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowContentAccess(false);s.setAllowFileAccess(false);
        s.setAllowFileAccessFromFileURLs(false);s.setAllowUniversalAccessFromFileURLs(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportZoom(false);s.setTextZoom(100);s.setDefaultTextEncodingName("UTF-8");
        s.setJavaScriptCanOpenWindowsAutomatically(false);s.setSupportMultipleWindows(false);
        browser.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        browser.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback,FileChooserParams options){
                if(!HOME.equals(view.getUrl())||pending!=null||attachment!=null)return false;
                String types=String.join(",",options.getAcceptTypes());
                boolean media=types.contains("audio/")||types.contains("video/");
                String[] accept=media?new String[]{"audio/*","video/*"}:
                    types.contains("zip")?new String[]{"application/zip","application/x-zip-compressed","application/octet-stream"}:
                    new String[]{"image/*","application/pdf"};
                Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,accept);
                attachment=callback;
                try{startActivityForResult(intent,ATTACHMENT);}
                catch(Exception e){attachment=null;callback.onReceiveValue(null);}
                return true;
            }
            @Override public void onPermissionRequest(PermissionRequest request){
                if(!trustedAudio(request)||microphone!=null){request.deny();return;}
                String permission=android.Manifest.permission.RECORD_AUDIO;
                if(checkSelfPermission(permission)==android.content.pm.PackageManager.PERMISSION_GRANTED)
                    request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                else{
                    microphone=request;
                    requestPermissions(new String[]{permission},MIC_ACCESS);
                }
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest request){
                if(microphone==request)microphone=null;
            }
        });
        browser.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
                Uri u=request.getUrl();
                if("https".equals(u.getScheme())&&"folio.local".equals(u.getHost())&&"GET".equals(request.getMethod())){
                    String path=u.getPath();
                    try{
                        if(path!=null&&path.matches("/__books/[a-z0-9]{32}")){
                            InputStream in=library.read(u.getLastPathSegment());
                            if(in!=null)return new WebResourceResponse("application/octet-stream",null,200,"OK",Collections.singletonMap("Cache-Control","no-store"),in);
                        }
                        if(path!=null&&(path.equals("/index.html")||path.startsWith("/public/"))&&!path.contains("..")&&!path.contains("\\")){
                            String mime=mime(path);
                            return new WebResourceResponse(mime,(mime.startsWith("text/")||mime.equals("application/javascript"))?"UTF-8":null,getAssets().open(path.substring(1)));
                        }
                    }catch(Exception ignored){}
                }
                return new WebResourceResponse("text/plain","utf-8",404,"Missing",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
                if(r.getUrl().toString().equals(HOME))return false;
                if(r.hasGesture()&&r.getUrl().toString().equals("https://folio.local/public/licenses.txt"))licenses();
                return true;
            }
            @Override public void onPageFinished(WebView v,String url){
                if(HOME.equals(url))v.evaluateJavascript("if(!window.folioBack&&!document.querySelector('.layout'))setTimeout(function(){if(!window.folioBack)document.getElementById('boot').textContent='请更新系统 WebView 后重新打开 FolioNest。'},4200);",null);
            }
        });
        browser.addJavascriptInterface(new Bridge(),"FolioBridge");
        browser.loadUrl(HOME);
    }
    String mime(String n){
        if(n.endsWith(".html"))return "text/html";
        if(n.endsWith(".js")||n.endsWith(".mjs"))return "application/javascript";
        if(n.endsWith(".css"))return "text/css";
        if(n.endsWith(".wasm"))return "application/wasm";
        if(n.endsWith(".jpg"))return "image/jpeg";
        if(n.endsWith(".png"))return "image/png";
        if(n.endsWith(".svg"))return "image/svg+xml";
        if(n.endsWith(".txt"))return "text/plain";
        return "application/octet-stream";
    }
    AlertDialog.Builder alert(){
        String mode=getSharedPreferences("ui",MODE_PRIVATE).getString("theme","system");
        boolean night=mode.equals("night")||mode.equals("system")&&new Bridge().night();
        return new AlertDialog.Builder(this,night?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert);
    }
    void licenses(){
        try(InputStream in=getAssets().open("public/licenses.txt")){
            String text=readText(in,2000000);
            android.widget.TextView content=new android.widget.TextView(this);
            content.setTextIsSelectable(true);content.setText(text);content.setPadding(34,18,34,18);
            android.widget.ScrollView box=new android.widget.ScrollView(this);box.addView(content);
            alert().setTitle("开源许可").setView(box).setPositiveButton("关闭",null).show();
        }catch(IOException e){Toast.makeText(this,"许可文件不可用。",Toast.LENGTH_SHORT).show();}
    }
    void applyTheme(){
        String mode=getSharedPreferences("ui",MODE_PRIVATE).getString("theme","system");
        boolean dark=mode.equals("night")||mode.equals("system")&&(getResources().getConfiguration().uiMode&48)==32;
        int color=Color.parseColor(dark?"#171B20":"#FBFBF9");
        if(browser!=null)browser.setBackgroundColor(color);
        getWindow().setStatusBarColor(color);getWindow().setNavigationBarColor(color);
        getWindow().getDecorView().setSystemUiVisibility(dark?0:View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    }
    @Override public void onConfigurationChanged(Configuration cfg){
        super.onConfigurationChanged(cfg);applyTheme();
        if(browser!=null)browser.evaluateJavascript("window.dispatchEvent(new CustomEvent('folioTheme',{detail:"+((cfg.uiMode&48)==32)+"}))",null);
    }
    void reply(JSONObject m,JSONObject value,String error){
        if(dead)return;
        final int id=m.optInt("id");
        if(id==0||cancelled.remove(id))return;
        try{
            JSONObject envelope=obj("id",id);
            if(error!=null)envelope.put("error",error);else envelope.put("data",value==null?obj():value);
            String encoded=Base64.encodeToString(envelope.toString().getBytes(StandardCharsets.UTF_8),Base64.NO_WRAP);
            ui.post(()->{
                if(dead||browser==null||!HOME.equals(browser.getUrl()))return;
                for(int i=0;i<encoded.length();i+=120000){
                    int stop=Math.min(i+120000,encoded.length());
                    browser.evaluateJavascript("window.folioReturn('"+encoded.substring(i,stop)+"',"+(stop==encoded.length())+")",null);
                }
            });
        }catch(Exception ignored){}
    }
    void fail(JSONObject m,Exception error){
        String text=error instanceof SecurityException?"目录读写权限不可用，请重新授权。":error instanceof IOException?error.getMessage():"此操作未能完成，请检查所选目录和文件。";
        reply(m,null,text==null?"文件操作失败。":text);
    }
    public final class Bridge {
        @android.webkit.JavascriptInterface public void checkForUpdates() {
            io.github.etherealnymph.updates.AppUpdateActivity.open(MainActivity.this);
        }
        @JavascriptInterface public boolean night(){return (getResources().getConfiguration().uiMode&Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;}
        @JavascriptInterface public void send(String raw){
            if(dead)return;
            try{
                JSONObject m=new JSONObject(raw);
                String op=m.getString("op");
                if("cancel".equals(op)){
                    int job=m.getInt("request");cancelled.add(job);
                    HttpsURLConnection h=requests.remove(job);if(h!=null)h.disconnect();return;
                }
                if("chat".equals(op)){network.execute(()->chat(m));return;}
                ui.post(()->dispatch(m));
            }catch(Exception ignored){}
        }
    }
    void dispatch(JSONObject m){
        if(dead||browser==null||!HOME.equals(browser.getUrl()))return;
        final String op=m.optString("op");
        try{
            if((op.equals("pick")||op.equals("folder")||op.equals("board")||op.equals("list")||op.equals("authorize"))&&!library.ready()){
                if(pending!=null)throw new IOException("请先完成当前选择。");
                pending=m;
                alert().setTitle("选择书库位置")
                  .setMessage("请选择设备的文档目录或新建的文件夹。FolioNest 会在其中建立专属书库，保存原书和笔记副本。")
                  .setPositiveButton("选择文件夹",(dlg,n)->{
                      Intent picker=new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
                      picker.addFlags(Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION|Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
                      picker.putExtra(DocumentsContract.EXTRA_INITIAL_URI,Uri.parse("content://com.android.externalstorage.documents/document/primary%3ADocuments"));
                      try{startActivityForResult(picker,DIRECTORY);}catch(Exception e){pending=null;fail(m,e);}
                  }).setNegativeButton("取消",(dlg,n)->{pending=null;reply(m,null,"未授权，设备文件没有变动。");})
                  .setOnCancelListener(dlg->{pending=null;reply(m,null,"已取消授权。");}).show();return;
            }
            switch(op){
              case "authorize":reply(m,library.info(),null);return;
              case "pick":case "pickNotes":{
                  Intent choose=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                  choose.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                  choose.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,op.equals("pick"));
                  launch(choose,m,op.equals("pick")?IMPORT:RESTORE);return;
              }
              case "beginExport":{
                  Intent out=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(m.optString("mime","application/octet-stream")).putExtra(Intent.EXTRA_TITLE,Library.leaf(m.getString("name")));
                  launch(out,m,EXPORT);return;
              }
              case "external":{
                  Uri url=Uri.parse(m.getString("url"));
                  if(url.getHost()==null||url.getUserInfo()!=null||!("https".equals(url.getScheme())||"http".equals(url.getScheme())))throw new IOException("网址格式不支持。");
                  startActivity(new Intent(Intent.ACTION_VIEW,url).addCategory(Intent.CATEGORY_BROWSABLE));
                  reply(m,obj(),null);return;
              }
              case "copy":
                  ((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("FolioNest",m.getString("text")));
                  reply(m,obj(),null);return;
              case "appearance":
                  getSharedPreferences("ui",MODE_PRIVATE).edit().putString("theme",m.optString("theme","system")).apply();
                  applyTheme();reply(m,obj(),null);return;
              case "camera":launch(new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE),m,CAMERA);return;
              case "picture":launch(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"),m,PICTURE);return;
              case "light":{
                  WindowManager.LayoutParams attrs=getWindow().getAttributes();
                  attrs.screenBrightness=(float)m.optDouble("value",-1);
                  getWindow().setAttributes(attrs);reply(m,obj(),null);return;
              }
              case "stopSpeech":stopVoice();reply(m,obj(),null);return;
              case "speech":speech(m);return;
              case "minimize":moveTaskToBack(true);reply(m,obj(),null);return;
              case "quit":finish();return;
              default:files.execute(()->{try{reply(m,library.handle(m),null);}catch(Exception e){fail(m,e);}});
            }
        }catch(Exception e){fail(m,e);}
    }
    void launch(Intent picker,JSONObject m,int code)throws Exception{
        if(pending!=null)throw new IOException("请先完成当前选择。");
        pending=m;
        try{startActivityForResult(picker,code);}catch(Exception e){pending=null;throw e;}
    }
    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        if(code==ATTACHMENT){
            ValueCallback<Uri[]> callback=attachment;attachment=null;
            Uri file=result==RESULT_OK&&data!=null?data.getData():null;
            boolean ok=!dead&&browser!=null&&HOME.equals(browser.getUrl())&&file!=null&&"content".equals(file.getScheme());
            if(callback!=null)callback.onReceiveValue(ok?new Uri[]{file}:null);
            return;
        }
        JSONObject m=pending;pending=null;
        if(m==null||dead)return;
        if(result!=RESULT_OK||data==null){
            reply(m,null,code==DIRECTORY?"已取消授权。":null);return;
        }
        files.execute(()->{
            try{
                Uri uri=data.getData();
                if(code==CAMERA||code==PICTURE){
                    android.graphics.Bitmap bm;
                    if(code==CAMERA)bm=(android.graphics.Bitmap)data.getParcelableExtra("data");
                    else{
                        if(uri==null||!"content".equals(uri.getScheme()))throw new IOException("未选择图片。");
                        android.graphics.BitmapFactory.Options options=new android.graphics.BitmapFactory.Options();
                        options.inJustDecodeBounds=true;
                        try(InputStream in=getContentResolver().openInputStream(uri)){android.graphics.BitmapFactory.decodeStream(in,null,options);}
                        options.inSampleSize=1;
                        while(Math.max(options.outWidth,options.outHeight)/options.inSampleSize>1600)options.inSampleSize*=2;
                        options.inJustDecodeBounds=false;
                        try(InputStream in=getContentResolver().openInputStream(uri)){bm=android.graphics.BitmapFactory.decodeStream(in,null,options);}
                    }
                    if(bm==null)throw new IOException("设备没有返回可用的图片。");
                    ByteArrayOutputStream out=new ByteArrayOutputStream();
                    bm.compress(android.graphics.Bitmap.CompressFormat.JPEG,85,out);bm.recycle();
                    reply(m,obj("photo","data:image/jpeg;base64,"+Base64.encodeToString(out.toByteArray(),Base64.NO_WRAP)),null);
                }else if(code==DIRECTORY){
                    JSONObject status=library.grant(uri,data.getFlags());
                    ui.post(()->{
                        if(dead)return;
                        browser.evaluateJavascript("window.dispatchEvent(new CustomEvent('folioPath',{detail:"+JSONObject.quote(status.optString("root"))+"}))",null);
                        dispatch(m);
                    });
                }else if(code==IMPORT){
                    JSONArray files=new JSONArray();ClipData clip=data.getClipData();
                    if(clip!=null)for(int i=0;i<clip.getItemCount();i++)files.put(library.choose(clip.getItemAt(i).getUri()));
                    else if(uri!=null)files.put(library.choose(uri));
                    reply(m,obj("files",files),null);
                }else if(code==RESTORE)reply(m,obj("record",library.text(uri)),null);
                else if(code==EXPORT)reply(m,library.output(uri),null);
            }catch(Exception e){fail(m,e);}
        });
    }
    static String readText(InputStream in,int limit)throws IOException{
        try(ByteArrayOutputStream out=new ByteArrayOutputStream()){
            int n;byte[] b=new byte[8192];
            while((n=in.read(b))!=-1){
                if(out.size()+n>limit)throw new IOException("内容太长。");
                out.write(b,0,n);
            }
            return new String(out.toByteArray(),StandardCharsets.UTF_8);
        }
    }
    void chat(JSONObject m){
        HttpsURLConnection link=null;int id=m.optInt("id");
        try{
            if(cancelled.remove(id))return;
            URL url=new URL(m.getString("endpoint"));
            if(!"https".equals(url.getProtocol())||url.getUserInfo()!=null||url.getHost().isEmpty())throw new IOException();
            link=(HttpsURLConnection)url.openConnection();
            requests.put(id,link);if(cancelled.contains(id))return;
            link.setConnectTimeout(13000);link.setReadTimeout(62000);link.setUseCaches(false);
            link.setInstanceFollowRedirects(false);link.setRequestMethod("POST");link.setDoOutput(true);
            link.setRequestProperty("Content-Type","application/json");link.setRequestProperty("Authorization","Bearer "+m.getString("key"));
            byte[] body=m.getString("body").getBytes(StandardCharsets.UTF_8);
            link.setFixedLengthStreamingMode(body.length);
            try(OutputStream out=link.getOutputStream()){out.write(body);}
            int code=link.getResponseCode();
            if(code<200||code>=300){reply(m,null,"AI 接口返回 HTTP "+code+"。");return;}
            try(InputStream in=link.getInputStream()){
                String answer=new JSONObject(readText(in,3000000)).getJSONArray("choices").getJSONObject(0).getJSONObject("message").getString("content");
                reply(m,obj("content",answer),null);
            }
        }catch(Exception e){reply(m,null,"接口未响应或返回格式不兼容。");}
        finally{if(link!=null)link.disconnect();requests.remove(id);cancelled.remove(id);}
    }
    // Optional system voice. A request completes on the engine callback, never
    // on queue acceptance. The WebView falls back to its embedded voice.
    int generation;
    void stopVoice(){
        if(voice!=null)voice.stop();
        if(waiting!=null)reply(waiting,null,"朗读已停止");
        waiting=null;
    }
    void progress(String key,int state){
        ui.post(()->{
            if(dead||waiting==null||!key.equals(String.valueOf(waiting.optInt("id"))))return;
            if(state==0){
                browser.evaluateJavascript("window.folioSpeaking?.("+waiting.optInt("id")+")",null);
                return;
            }
            try{reply(waiting,obj("done",state==1),null);}catch(Exception e){fail(waiting,e);}
            waiting=null;
        });
    }
    void speak(){
        if(waiting==null||voice==null)return;
        final String key=String.valueOf(waiting.optInt("id"));
        try{
            String text=waiting.optString("text");
            String lang=waiting.optString("lang");
            Locale locale=("zh".equals(lang)||(lang.isEmpty()&&text.matches("(?s).*[一-鿿].*")))?Locale.SIMPLIFIED_CHINESE:Locale.US;
            if(!voiceReady||voice.setLanguage(locale)<0||voice.getVoice()==null
                ||!locale.getLanguage().equals(voice.getVoice().getLocale().getLanguage())
                ||voice.getVoice().isNetworkConnectionRequired()){
                progress(key,-1);return;
            }
            voice.setSpeechRate((float)waiting.optDouble("rate",1));
            voice.setPitch((float)waiting.optDouble("pitch",1));
            if(voice.speak(text,TextToSpeech.QUEUE_FLUSH,null,key)==TextToSpeech.ERROR)progress(key,-1);
        }catch(Exception e){progress(key,-1);}
    }
    void speech(JSONObject m)throws Exception{
        if(m.optString("text").length()>400)throw new IOException("朗读片段过长");
        stopVoice();
        waiting=m;
        if(voiceReady&&voice!=null){speak();return;}
        if(voice!=null)voice.shutdown();
        final int token=++generation;
        voice=new TextToSpeech(this,status->ui.post(()->{
            if(dead||token!=generation)return;
            voiceReady=status==TextToSpeech.SUCCESS;
            if(voiceReady)voice.setOnUtteranceProgressListener(new UtteranceProgressListener(){
                public void onStart(String id){progress(id,0);}
                public void onDone(String id){progress(id,1);}
                public void onError(String id){progress(id,-1);}
            });
            speak();
        }));
    }
    @Override public void onBackPressed(){
        if(browser!=null)browser.evaluateJavascript("if(window.folioBack)window.folioBack();",null);
        else super.onBackPressed();
    }
    @Override protected void onPause(){super.onPause();stopVoice();}
    @Override protected void onDestroy(){
        dead=true;
        if(attachment!=null){attachment.onReceiveValue(null);attachment=null;}
        if(microphone!=null){microphone.deny();microphone=null;}
        for(HttpsURLConnection link:requests.values())link.disconnect();
        requests.clear();files.shutdown();network.shutdownNow();
        if(voice!=null)voice.shutdown();
        if(browser!=null){
            browser.removeJavascriptInterface("FolioBridge");browser.stopLoading();
            browser.destroy();browser=null;
        }
        super.onDestroy();
    }
}
