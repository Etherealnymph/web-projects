package app.pocketarcade.offline;

import android.annotation.SuppressLint;
import android.app.Activity;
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

/** Only APK assets are served. The virtual origin gives local storage a stable scope. */
@SuppressWarnings("deprecation")
public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private static final String ENTRY = ORIGIN + "/index.html";
    private FrameLayout container;
    private WebView page;
    private boolean backPending;
    private final java.util.Set<String> links = new java.util.HashSet<>();
    private String appearance="auto";
    public final class Style {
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
        backPending = true;
        page.evaluateJavascript("typeof window.arcadeBack==='function' && window.arcadeBack()===true", value -> {
            backPending = false;
            if ("false".equals(value) && !isFinishing()) finish();
        });
    }

    @Override public void onBackPressed() { back(); }

    @Override protected void onPause() {
        if (page != null) {
            page.evaluateJavascript("if(typeof window.arcadePause==='function')window.arcadePause()", null);
            page.onPause();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (page != null) page.onResume();
    }

    @Override protected void onDestroy() {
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
            if (request.hasGesture() &&
                    links.contains(url)) {
                try {
                    startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW, request.getUrl()));
                } catch (android.content.ActivityNotFoundException | SecurityException ex) {
                    android.widget.Toast.makeText(MainActivity.this, "无法打开浏览器，请访问 " + url,
                            android.widget.Toast.LENGTH_SHORT).show();
                }
                return true;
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
                    return new WebResourceResponse(mime(path), path.endsWith(".png") ? null : "UTF-8",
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
            if (path.endsWith(".svg")) return "image/svg+xml";
            if (path.endsWith(".json")) return "application/json";
            return "application/octet-stream";
        }
    }
}
