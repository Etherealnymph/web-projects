package com.etherealnymph.inkrun;

import android.app.Activity;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.FileInputStream;
import java.util.Collections;

public final class PreviewActivity extends Activity {
    private WebView web;
    private Uri snapshot;
    private String address;
    private LinearLayout bar;
    private TextView title;
    private Button back,browser,refresh;

    private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private Button button(String text,View.OnClickListener action) {
        Button b=new Button(this,null,android.R.attr.borderlessButtonStyle);
        b.setText(text);b.setTextSize(15);b.setAllCaps(false);
        b.setMinWidth(0);b.setMinimumWidth(0);b.setPadding(dp(10),0,dp(10),0);
        b.setOnClickListener(action);
        bar.addView(b, new LinearLayout.LayoutParams(-2,-1));
        return b;
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        snapshot=getIntent().getData();
        try { PageProvider.resolve(this,snapshot); }
        catch(Exception e){finish();return;}
        address="https://preview.invalid/"+snapshot.getLastPathSegment();
        LinearLayout frame=new LinearLayout(this);
        frame.setOrientation(LinearLayout.VERTICAL);
        bar=new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(dp(4),0,dp(4),0);
        frame.addView(bar,new LinearLayout.LayoutParams(-1,dp(54)));
        back=button("返回",v->finish());
        title=new TextView(this);title.setText(getIntent().getStringExtra("name"));
        title.setTextSize(16);title.setSingleLine();title.setEllipsize(TextUtils.TruncateAt.MIDDLE);
        title.setGravity(Gravity.CENTER);
        bar.addView(title,new LinearLayout.LayoutParams(0,-2,1));
        refresh=button("刷新",v->web.reload());
        browser=button("浏览器",v->PageProvider.browse(this,snapshot));
        web=new WebView(this);
        frame.addView(web,new LinearLayout.LayoutParams(-1,0,1));
        setContentView(frame);theme();
        Appearance.webDefaults(web);
        web.getSettings().setBlockNetworkLoads(true);
        web.getSettings().setSupportZoom(true);
        web.getSettings().setTextZoom(100);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setBuiltInZoomControls(true);
        web.getSettings().setDisplayZoomControls(false);
        web.getSettings().setUseWideViewPort(true);
        web.getSettings().setLoadWithOverviewMode(true);
        // Deliberately no JavaScript interface, file access, or access to editor assets.
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                if (r.isForMainFrame() && address.equals(r.getUrl().toString())) {
                    try {
                        return new WebResourceResponse("text/html","UTF-8",200,"OK",
                            Collections.singletonMap("Cache-Control","no-store"),
                            new FileInputStream(PageProvider.resolve(PreviewActivity.this,snapshot)));
                    }catch(Exception ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",403,"Offline",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest r){
                Uri target=r.getUrl();
                if ("preview.invalid".equals(target.getHost())&&!address.equals(target.buildUpon().fragment(null).build().toString())){
                    Toast.makeText(PreviewActivity.this,"这是相对链接，打开对应的 HTML 文件即可继续。",Toast.LENGTH_SHORT).show();
                    return true;
                }
                if(address.equals(target.buildUpon().fragment(null).build().toString()))return false;
                if(r.isForMainFrame() && r.hasGesture() && ("https".equals(target.getScheme())||"http".equals(target.getScheme()))) {
                    try{startActivity(new Intent(Intent.ACTION_VIEW,target).addCategory(Intent.CATEGORY_BROWSABLE));}
                    catch(Exception e){Toast.makeText(PreviewActivity.this,"没有可用的浏览器。",Toast.LENGTH_SHORT).show();}
                }
                return true;
            }
        });
        web.loadUrl(address);
    }
    private void theme(){
        Appearance.bars(this);
        boolean dark=Appearance.dark(this);
        bar.setBackgroundColor(Appearance.paper(dark));
        title.setTextColor(Color.parseColor(dark?"#E3EAF5":"#152339"));
        int accent=Color.parseColor(dark?"#82BAFF":"#165DD4");
        back.setTextColor(accent);browser.setTextColor(accent);refresh.setTextColor(accent);
    }
    @Override public void onConfigurationChanged(Configuration c){super.onConfigurationChanged(c);theme();}
    @Override public void onDestroy(){if(web!=null){web.stopLoading();web.destroy();}super.onDestroy();}
}

