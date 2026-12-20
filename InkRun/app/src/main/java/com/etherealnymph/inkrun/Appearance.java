package com.etherealnymph.inkrun;

import android.app.Activity;
import android.content.Context;
import android.content.res.Configuration;
import android.graphics.Color;
import android.view.View;
import android.view.Window;
import android.webkit.WebSettings;
import android.webkit.WebView;

final class Appearance {
    static boolean night(Context c){
        return (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;
    }
    static boolean dark(Context c){
        String mode=c.getSharedPreferences("appearance",0).getString("mode","system");
        return "dark".equals(mode)||("system".equals(mode)&&night(c));
    }
    static int paper(boolean dark){ return Color.parseColor(dark?"#121821":"#FFFFFF"); }
    static void bars(Activity a){
        boolean dark=dark(a);
        Window w=a.getWindow();
        w.setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(paper(dark)));
        w.setStatusBarColor(paper(dark));
        w.setNavigationBarColor(paper(dark));
        int flags=View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        View decor=w.getDecorView();
        int state=decor.getSystemUiVisibility();
        decor.setSystemUiVisibility(dark?(state&~flags):(state|flags));
    }
    static void webDefaults(WebView web) {
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportMultipleWindows(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setGeolocationEnabled(false);
        s.setDomStorageEnabled(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setTextZoom(100);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    }
}

