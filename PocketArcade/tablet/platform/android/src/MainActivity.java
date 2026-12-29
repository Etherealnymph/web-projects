package app.pocketarcade.tablet;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.content.res.AssetManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** The lobby only serves assets. Explicit online launches use a separate WebView. */
@SuppressWarnings("deprecation")
public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private static final String ENTRY = ORIGIN + "/index.html";
    private FrameLayout container;
    private WebView page;
    private boolean backPending;
    private final java.util.List<String> links = new java.util.ArrayList<>();
    private String appearance="auto";
    private WebView game;
    private int gameTicket, gameIndex, toolbar;
    private boolean gameFailed;

    private void launchBrowser(String target) {
        if (!links.contains(target)) return;
        try {
            Intent view = new Intent(Intent.ACTION_VIEW, Uri.parse(target)).addCategory(Intent.CATEGORY_BROWSABLE);
            // Resolve a generic HTTPS URL locally so that a game's verified app
            // link does not supersede the user's chosen browser. No network I/O.
            Intent generic = new Intent(Intent.ACTION_VIEW, Uri.parse("https://example.invalid/"))
                .addCategory(Intent.CATEGORY_BROWSABLE);
            PackageManager packages = getPackageManager();
            ResolveInfo handler = packages.resolveActivity(generic, PackageManager.MATCH_DEFAULT_ONLY);
            if (handler != null && handler.activityInfo != null && !"android".equals(handler.activityInfo.packageName)) {
                Intent browser = new Intent(view).setPackage(handler.activityInfo.packageName);
                if (browser.resolveActivity(packages) != null) {
                    try { startActivity(browser); return; }
                    catch (android.content.ActivityNotFoundException | SecurityException ignored) {}
                }
            }
            startActivity(view);
        } catch (android.content.ActivityNotFoundException | SecurityException ex) {
            android.widget.Toast.makeText(this, "未找到可用的浏览器",android.widget.Toast.LENGTH_SHORT).show();
        }
    }
    private void command(String action, int ticket, int index, int top) {
        if(page==null||isFinishing()||index<0||index>=links.size()-1)return;
        String url=links.get(index+1);
        if("outside".equals(action)){ launchBrowser(url);return; }
        if(ticket<1)return;
        if("inside".equals(action)){
            if(top>=100&&top<=8500)openGame(ticket,index,url,top);
            return;
        }
        if(game==null||ticket!=gameTicket||gameIndex!=index)return;
        if("close".equals(action))disposeGame();
        else if("back".equals(action)&&game.canGoBack())game.goBack();
        else if("reload".equals(action))game.reload();
        else if("bounds".equals(action)&&top>=100&&top<=8500){toolbar=top;positionGame();}
    }
    private void positionGame() {
        if(game==null)return;
        FrameLayout.LayoutParams p=(FrameLayout.LayoutParams)game.getLayoutParams();
        int y=Math.round(page.getHeight()*toolbar/10000f);
        if(y>0&&p.topMargin!=y){p.topMargin=y;game.setLayoutParams(p);}
    }
    private void disposeGame() {
        if(game==null)return;
        WebView old=game;game=null;gameTicket=0;
        container.removeView(old);
        old.setWebViewClient(new WebViewClient());
        old.destroy();
        if(page!=null)page.requestFocus();
    }
    private void status(WebView source,String state,String url) {
        if(game!=source||page==null)return;
        String host=url!=null?Uri.parse(url).getHost():null;
        if("failed".equals(state)||"blocked".equals(state)||"lost".equals(state)){
            gameFailed=true;
            source.setVisibility(View.INVISIBLE);
        } else if("ready".equals(state)){
            if(gameFailed)return;
            positionGame();source.setVisibility(View.VISIBLE);source.requestFocus();
        }
        page.evaluateJavascript("window.arcadeOnlineState("+gameTicket+",'"+state+"',"+
            org.json.JSONObject.quote(host==null?"":host)+","+(!"lost".equals(state)&&source.canGoBack())+")",null);
    }
    @SuppressLint("SetJavaScriptEnabled")
    private void openGame(int ticket,int index,String url,int top) {
        disposeGame();
        gameTicket=ticket;gameIndex=index;toolbar=top;gameFailed=false;
        final WebView online=game=new WebView(this);
        online.setVisibility(View.INVISIBLE);
        online.setBackgroundColor(container.getSolidColor());
        // The remote document never gets a JavascriptInterface or asset client.
        WebSettings settings=online.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setSupportZoom(false);
        settings.setTextZoom(100);
        settings.setUseWideViewPort(true);
        page.setLayerType(View.LAYER_TYPE_HARDWARE,null);
        page.addOnLayoutChangeListener((v,l,t,r,b,ol,ot,or,ob)->{
            if (r-l!=or-ol || b-t!=ob-ot) v.postOnAnimation(()->{
                if(page!=null && !isFinishing()) page.evaluateJavascript("window.dispatchEvent(new Event('resize'))",null);
            });
        });
        online.setWebChromeClient(new android.webkit.WebChromeClient(){
            @Override public void onPermissionRequest(android.webkit.PermissionRequest request){request.deny();}
        });
        online.setDownloadListener((target,agent,disposition,type,size)->status(online,"blocked",url));
        online.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req){
                Uri u=req.getUrl();
                if(!req.isForMainFrame())return !("https".equals(u.getScheme())||"about".equals(u.getScheme())||"blob".equals(u.getScheme()));
                if("https".equals(u.getScheme())&&u.getHost()!=null&&u.getUserInfo()==null&&!ORIGIN.equals("https://"+u.getHost()))return false;
                status(v,"blocked",url);return true;
            }
            @Override public void onPageStarted(WebView v,String location,android.graphics.Bitmap icon){
                if(game==v){gameFailed=false;status(v,"loading",location);}
            }
            @Override public void onPageFinished(WebView v,String location){
                if(v==game&&!gameFailed)status(v,"ready",location);
            }
            @Override public void onReceivedError(WebView v,WebResourceRequest req,android.webkit.WebResourceError error){
                if(req.isForMainFrame())status(v,"failed",req.getUrl().toString());
            }
            @Override public void onReceivedHttpError(WebView v,WebResourceRequest req,WebResourceResponse response){
                if(req.isForMainFrame()&&response.getStatusCode()>=400)status(v,"failed",req.getUrl().toString());
            }
            @Override public boolean onRenderProcessGone(WebView v,android.webkit.RenderProcessGoneDetail detail) {
                if(v==game){status(v,"lost",url);disposeGame();}
                return true;
            }
        });
        container.addView(online,new FrameLayout.LayoutParams(-1,-1));
        positionGame();
        online.loadUrl(url);
    }
    // Only the bundled, network-blocked WebView receives this bridge. The online
    // WebView has no interfaces and cannot request a file or choose its target.
    private static final int WRITE_JOURNEY = 7201, READ_JOURNEY = 7202, MAX_JOURNEY = 1000000;
    private int pendingJourney;
    private byte[] outgoing;
    private void journeyNotice(String message) {
        android.widget.Toast.makeText(this, message, android.widget.Toast.LENGTH_SHORT).show();
    }
    private static boolean isJourney(String raw) {
        if (raw == null || raw.isEmpty() || raw.length() > MAX_JOURNEY) return false;
        try {
            org.json.JSONObject data = new org.json.JSONObject(raw);
            return "starbloom-journey".equals(data.optString("format")) && data.optInt("version") == 1
                    && data.optJSONArray("pos") != null && data.optJSONArray("angles") != null
                    && data.optJSONObject("buildings") != null;
        } catch (org.json.JSONException | StackOverflowError invalid) { return false; }
    }
    private void chooseJourney(int code, byte[] data) {
        if (pendingJourney != 0 || page == null || game != null || isFinishing() || !ENTRY.equals(page.getUrl())) return;
        boolean save = code == WRITE_JOURNEY;
        Intent picker = new Intent(save ? Intent.ACTION_CREATE_DOCUMENT : Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType(save ? "application/json" : "*/*");
        if (save) picker.putExtra(Intent.EXTRA_TITLE, "Starbloom-" + System.currentTimeMillis() + ".json");
        else picker.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/json","text/plain","application/octet-stream"});
        pendingJourney = code;
        outgoing = data;
        try { startActivityForResult(picker, code); }
        catch (android.content.ActivityNotFoundException | SecurityException unavailable) {
            pendingJourney = 0; outgoing = null;
            journeyNotice("没有可用的系统文件选择器");
        }
    }
    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code,result,data);
        if (code != WRITE_JOURNEY && code != READ_JOURNEY) return;
        if (code != pendingJourney) {
            if (result == RESULT_OK) journeyNotice("游戏已重新载入，请重试存档操作");
            return;
        }
        byte[] bytes = outgoing;
        pendingJourney = 0;
        outgoing = null;
        if (result != RESULT_OK || data == null || data.getData() == null) return;
        Uri target = data.getData();
        if (!"content".equals(target.getScheme())) { journeyNotice("请选择文档目录中的文件"); return; }
        new Thread(() -> {
            try {
                if (code == WRITE_JOURNEY) {
                    try (java.io.OutputStream out = getContentResolver().openOutputStream(target, "wt")) {
                        if (out == null || bytes == null) throw new IOException();
                        out.write(bytes);
                    }
                    runOnUiThread(() -> journeyNotice("已导出 Starbloom 进度"));
                    return;
                }
                java.io.ByteArrayOutputStream content = new java.io.ByteArrayOutputStream();
                try (java.io.InputStream in = getContentResolver().openInputStream(target)) {
                    if (in == null) throw new IOException();
                    byte[] buffer = new byte[8192]; int n;
                    while ((n = in.read(buffer)) > 0) {
                        if (content.size() + n > MAX_JOURNEY) throw new IOException();
                        content.write(buffer,0,n);
                    }
                }
                String raw = content.toString("UTF-8");
                if (!isJourney(raw)) throw new IOException();
                // Deliver data only to the current local Starbloom frame. All world
                // fields are validated in readJourney before modifying the scene.
                String base64 = android.util.Base64.encodeToString(content.toByteArray(), android.util.Base64.NO_WRAP);
                runOnUiThread(() -> {
                    if (page == null || game != null || !ENTRY.equals(page.getUrl())) return;
                    page.evaluateJavascript("(()=>{const f=document.querySelector('#extra:not([hidden]) iframe');"
                            +"if(f?.getAttribute('src')!=='extra/starbloom/index.html')return false;"
                            +"f.contentWindow.postMessage({type:'starbloom-load',bytes:'"+base64+"'},location.origin);return true})()",
                            done -> { if (!"true".equals(done)) journeyNotice("请重新打开 Starbloom 后再导入"); });
                });
            } catch (IOException | SecurityException | IllegalArgumentException error) {
                runOnUiThread(() -> journeyNotice(code == READ_JOURNEY ?
                    "无法读取，请选择 1 MB 以内的 Starbloom JSON 存档" : "未写入存档，请更换位置重试"));
            }
        }, "Starbloom-file").start();
    }

    public final class Style {
        @android.webkit.JavascriptInterface public void checkForUpdates() {
            io.github.etherealnymph.updates.AppUpdateActivity.open(MainActivity.this);
        }
        @android.webkit.JavascriptInterface public void exportJourney(String json) {
            if (!isJourney(json)) { runOnUiThread(() -> journeyNotice("存档内容无效或过大")); return; }
            byte[] bytes=json.getBytes(java.nio.charset.StandardCharsets.UTF_8);
            if (bytes.length > MAX_JOURNEY) { runOnUiThread(() -> journeyNotice("存档超过 1 MB")); return; }
            runOnUiThread(() -> chooseJourney(WRITE_JOURNEY,bytes));
        }
        @android.webkit.JavascriptInterface public void importJourney() {
            runOnUiThread(() -> chooseJourney(READ_JOURNEY,null));
        }
        @android.webkit.JavascriptInterface public void online(String action,int ticket,int index,int top){
            runOnUiThread(()->command(action,ticket,index,top));
        }
        @android.webkit.JavascriptInterface public boolean dark(){return isNight();}
        @android.webkit.JavascriptInterface public void applyMode(String mode) {
            if(!"light".equals(mode)&&!"dark".equals(mode)&&!"auto".equals(mode))return;
            runOnUiThread(()->{
                if(page==null||mode.equals(appearance))return;
                appearance=mode; getPreferences(0).edit().putString("appearance",mode).apply();
                updateSystemBars(); 
            });
        }
    }

    @Override
    @SuppressLint("SetJavaScriptEnabled")
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        appearance=getPreferences(0).getString("appearance","auto");
        try(java.io.BufferedReader br=new java.io.BufferedReader(new java.io.InputStreamReader(getAssets().open("links.txt")))){
            String link;while((link=br.readLine())!=null)if(link.startsWith("https://"))links.add(link);
        }catch(java.io.IOException ignored){}
        container = new FrameLayout(this);
        page = new WebView(this);
        container.addView(page, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            container.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets safe = insets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(container);
        updateSystemBars();
        WebSettings settings = page.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportZoom(false);
        settings.setTextZoom(100);
        settings.setUseWideViewPort(true);
        page.setLayerType(View.LAYER_TYPE_HARDWARE,null);
        page.addOnLayoutChangeListener((v,l,t,r,b,ol,ot,or,ob)->{
            if (r-l!=or-ol || b-t!=ob-ot) v.postOnAnimation(()->{
                if(page!=null && !isFinishing()) page.evaluateJavascript("window.dispatchEvent(new Event('resize'))",null);
            });
        });
        page.setOverScrollMode(View.OVER_SCROLL_NEVER);
        page.setWebViewClient(new LocalContent(getAssets()));
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        page.addJavascriptInterface(new Style(),"ArcadeStyle");
        page.addOnLayoutChangeListener((v,l,t,r,b,ol,ot,or,ob)->positionGame());
        page.loadUrl(ENTRY);
    }

    private boolean isNight() {
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                == Configuration.UI_MODE_NIGHT_YES;
    }

    private void updateSystemBars() {
        final boolean night = "auto".equals(appearance)?isNight():"dark".equals(appearance);
        final int color = night ? 0xff121422 : 0xfff5f6fb;
        container.setBackgroundColor(color);
        page.setBackgroundColor(color);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setStatusBarColor(Color.TRANSPARENT);
            getWindow().setNavigationBarColor(Color.TRANSPARENT);
            WindowInsetsController ctl = getWindow().getInsetsController();
            int light = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS |
                        WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            if (ctl != null) ctl.setSystemBarsAppearance(night ? 0 : light, light);
        } else {
            getWindow().setStatusBarColor(color);
            getWindow().setNavigationBarColor(color);
            getWindow().getDecorView().setSystemUiVisibility(night ? 0 :
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }
    }

    private void notifyAppearance() {
        page.evaluateJavascript("window.androidIsDark=" + isNight() +
            ";window.dispatchEvent(new Event('arcadeAppearance'))", null);
    }

    @Override public void onConfigurationChanged(Configuration config) {
        super.onConfigurationChanged(config);
        updateSystemBars();
        container.requestApplyInsets();
        notifyAppearance();
    }

    private void back() {
        if (backPending || page == null) return;
        if(game!=null&&game.canGoBack()&&!gameFailed){game.goBack();return;}
        backPending = true;
        page.evaluateJavascript("typeof window.arcadeBack==='function' && window.arcadeBack()===true", value -> {
            backPending = false;
            if ("false".equals(value) && !isFinishing()) finish();
        });
    }

    @Override public void onBackPressed() { back(); }

    @Override protected void onPause() {
        if(game!=null)game.onPause();
        if (page != null) {
            page.evaluateJavascript("if(typeof window.arcadePause==='function')window.arcadePause()", null);
            page.onPause();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (page != null) page.onResume();
        if(game!=null)game.onResume();
    }

    @Override protected void onDestroy() {
        disposeGame();
        if (page != null) {
            container.removeView(page);
            page.destroy();
            page = null;
        }
        super.onDestroy();
    }

    private final class LocalContent extends WebViewClient {
        private final AssetManager assets;
        LocalContent(AssetManager assets) { this.assets = assets; }

        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            String url = request.getUrl().toString();
            if (!request.isForMainFrame() && url.startsWith(ORIGIN + "/extra/")) return false;
            if (request.hasGesture() && links.contains(url)) {
                launchBrowser(url);return true;
            }
            return !ENTRY.equals(url);
        }

        @Override public void onPageFinished(WebView view, String url) {
            if (page == view && ENTRY.equals(url)) notifyAppearance();
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            String path = uri.getPath();
            if (uri.toString().startsWith(ORIGIN + "/") && path != null &&
                    !path.contains("..") && !path.contains("\\") && "GET".equals(request.getMethod())) {
                try {
                    return new WebResourceResponse(mime(path), (path.endsWith(".png") || path.endsWith(".webp") || path.endsWith(".mp3")) ? null : "UTF-8",
                        assets.open(path.substring(1), AssetManager.ACCESS_STREAMING));
                } catch (IOException ignored) {
                    // Return a local 404, never delegate missing resources to the network.
                }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null,
                new ByteArrayInputStream(new byte[0]));
        }

        private String mime(String path) {
            if (path.endsWith(".html")) return "text/html";
            if (path.endsWith(".css")) return "text/css";
            if (path.endsWith(".js")) return "application/javascript";
            if (path.endsWith(".png")) return "image/png";
            if (path.endsWith(".webp")) return "image/webp";
            if (path.endsWith(".mp3")) return "audio/mpeg";
            if (path.endsWith(".svg")) return "image/svg+xml";
            if (path.endsWith(".json")) return "application/json";
            return "application/octet-stream";
        }
    }
}
