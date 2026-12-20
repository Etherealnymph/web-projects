package app.pocketarcade.offline;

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
    public final class Style {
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
                    return new WebResourceResponse(mime(path), (path.endsWith(".png") || path.endsWith(".webp")) ? null : "UTF-8",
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
            if (path.endsWith(".svg")) return "image/svg+xml";
            if (path.endsWith(".json")) return "application/json";
            return "application/octet-stream";
        }
    }
}
