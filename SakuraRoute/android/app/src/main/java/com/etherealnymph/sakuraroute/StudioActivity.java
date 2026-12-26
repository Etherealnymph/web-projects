package com.etherealnymph.sakuraroute;

import android.app.Activity;
import android.app.Dialog;
import android.content.*;
import android.content.res.*;
import android.graphics.*;
import android.graphics.drawable.*;
import android.net.Uri;
import android.os.*;
import android.text.*;
import android.util.TypedValue;
import android.view.*;
import android.view.inputmethod.EditorInfo;
import android.widget.*;

/** Native, synchronous theme selection. All dimensions in dp except text in sp. */
abstract class StudioActivity extends Activity {
    SharedPreferences prefs;
    boolean night;
    int bg,paper,ink,faint,accent,tint,rule,teal,red;
    float scale=1;
    FrameLayout host;
    LinearLayout body;
    Dialog modal;
    String modalKind="";
    abstract void render();
    void extraSettings(LinearLayout area){}
    void afterSettings(){}
    static final String AUTHOR="https://etherealnymph.github.io/web-projects/index.html";
    final int M=-1,W=-2;
    @Override protected void onCreate(Bundle b){
        prefs=getSharedPreferences("studio",0);
        palette();
        setTheme(night?android.R.style.Theme_Material_NoActionBar:android.R.style.Theme_Material_Light_NoActionBar);
        super.onCreate(b);
        host=new FrameLayout(this);
        paintWindow();
        setContentView(host);
    }
    void palette(){
        int mode=prefs.getInt("mode",0);
        night=mode==0?(getResources().getConfiguration().uiMode&Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES:mode==2;
        scale=prefs.getInt("font",100)*.01f;
        bg=night?0xff101522:0xfff3f6fc;paper=night?0xff1b2334:0xffffffff;
        ink=night?0xffeef3ff:0xff172036;faint=night?0xffa6b5cc:0xff56677e;
        accent=night?0xff9abaff:0xff295fc7;tint=night?0xff273955:0xffe5efff;
        rule=night?0xff303b4e:0xffe2e8f2;teal=night?0xff4be2ba:0xff09785f;
        red=night?0xffff9e9a:0xffba3342;
    }
    void bars(Window w){
        w.setStatusBarColor(bg);w.setNavigationBarColor(bg);
        w.getDecorView().setSystemUiVisibility(night?0:View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    }
    void paintWindow(){
        getWindow().setBackgroundDrawable(new ColorDrawable(bg));bars(getWindow());
        host.setBackgroundColor(bg);
    }
    int dp(float n){return Math.round(getResources().getDisplayMetrics().density*n);}
    int width(){int n=prefs.getInt("width",0);return Math.min(dp(n==0?780:n),getResources().getDisplayMetrics().widthPixels);}
    void page(){
        host.removeAllViews();body=col();
        host.addView(body,new FrameLayout.LayoutParams(width(),M,Gravity.CENTER_HORIZONTAL));
    }
    void paint(){
        int y=0;
        if(body!=null&&body.getTag() instanceof ScrollView)y=((ScrollView)body.getTag()).getScrollY();
        palette();paintWindow();render();
        if(body.getTag() instanceof ScrollView){
            final int keep=y;ScrollView sc=(ScrollView)body.getTag();
            sc.post(()->sc.scrollTo(0,keep));
        }
    }
    @Override public void onConfigurationChanged(Configuration c){
        super.onConfigurationChanged(c);
        String shown=modalKind;
        closeSheet();
        paint();
        reopen(shown);
    }
    void reopen(String kind){
        if(kind.equals("settings"))settings();
    }
    LinearLayout col(){LinearLayout v=new LinearLayout(this);v.setOrientation(LinearLayout.VERTICAL);return v;}
    LinearLayout row(){LinearLayout v=new LinearLayout(this);v.setGravity(Gravity.CENTER_VERTICAL);return v;}
    LinearLayout.LayoutParams box(int w,int h,float weight){return new LinearLayout.LayoutParams(w,h,weight);}
    void pad(View v,int x,int y){v.setPadding(dp(x),dp(y),dp(x),dp(y));}
    void gap(LinearLayout parent,int size){parent.addView(new Space(this),parent.getOrientation()==LinearLayout.HORIZONTAL?dp(size):1,parent.getOrientation()==LinearLayout.HORIZONTAL?1:dp(size));}
    GradientDrawable round(int color,int radius){
        GradientDrawable d=new GradientDrawable();d.setCornerRadius(dp(radius));d.setColor(color);return d;
    }
    void touch(View v,int color,int r,View.OnClickListener fn){
        v.setBackground(new RippleDrawable(ColorStateList.valueOf(night?0x33ffffff:0x201257af),round(color,r),round(Color.WHITE,r)));
        v.setClickable(true);v.setFocusable(true);v.setOnClickListener(fn);
    }
    LinearLayout card(LinearLayout container){
        LinearLayout v=col();pad(v,16,14);v.setBackground(round(paper,20));container.addView(v,M,W);return v;
    }
    void divide(LinearLayout p){gap(p,12);View line=new View(this);line.setBackgroundColor(rule);p.addView(line,M,dp(1));gap(p,12);}
    TextView tx(String s,float size,int color,boolean bold){
        TextView t=new TextView(this);t.setText(s);t.setTextSize(TypedValue.COMPLEX_UNIT_SP,size*scale);t.setTextColor(color);
        t.setTypeface(Typeface.create(bold?"sans-serif-medium":"sans-serif",Typeface.NORMAL));t.setIncludeFontPadding(false);t.setLineSpacing(dp(2),1);return t;
    }
    TextView one(String s,float size,int color,boolean bold){
        TextView t=tx(s,size,color,bold);t.setSingleLine(true);t.setEllipsize(TextUtils.TruncateAt.END);return t;
    }
    TextView button(String label,boolean primary,View.OnClickListener fn){
        TextView t=tx(label,14,primary?Color.WHITE:accent,true);
        t.setGravity(Gravity.CENTER);t.setMinHeight(dp(44));pad(t,13,9);
        touch(t,primary?0xff3067d5:tint,13,fn);return t;
    }
    TextView ghost(String label,View.OnClickListener fn){
        TextView t=button(label,false,fn);touch(t,Color.TRANSPARENT,14,fn);pad(t,9,8);return t;
    }
    EditText field(String value,String hint,boolean multi){
        EditText t=new EditText(this);
        t.setTextSize(15*scale);t.setTextColor(ink);t.setHintTextColor(faint);
        t.setHint(hint);t.setText(value);t.setGravity(Gravity.START|Gravity.CENTER_VERTICAL);
        t.setSingleLine(!multi);t.setMinHeight(dp(48));
        if(multi){t.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_FLAG_MULTI_LINE|InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);t.setGravity(Gravity.START|Gravity.TOP);t.setMaxLines(12);}
        else t.setImeOptions(EditorInfo.IME_ACTION_DONE);
        GradientDrawable d=round(bg,12);d.setStroke(dp(1),rule);t.setBackground(d);pad(t,13,11);return t;
    }
    void observe(EditText t,java.util.function.Consumer<String> action){
        t.addTextChangedListener(new TextWatcher(){
            public void beforeTextChanged(CharSequence s,int st,int n,int a){}
            public void onTextChanged(CharSequence s,int st,int n,int a){}
            public void afterTextChanged(Editable s){action.accept(s.toString());}
        });
    }
    void textBlock(LinearLayout p,String name,String msg){
        p.addView(tx(name,18,ink,true));gap(p,7);
        TextView desc=tx(msg,13,faint,false);desc.setLineSpacing(dp(4),1);p.addView(desc);
    }
    LinearLayout header(String name){
        LinearLayout bar=row();bar.setPadding(dp(18),dp(10),dp(9),dp(7));body.addView(bar,M,W);
        ImageView logo=new ImageView(this);logo.setImageResource(R.drawable.brand);bar.addView(logo,dp(32),dp(32));gap(bar,10);
        bar.addView(one(name,22,ink,true),box(0,W,1));bar.addView(ghost("设置",v->settings()));return bar;
    }
    LinearLayout content(){
        ScrollView s=new ScrollView(this);s.setFillViewport(true);s.setVerticalScrollBarEnabled(false);
        LinearLayout main=col();main.setPadding(dp(14),dp(5),dp(14),dp(30));s.addView(main,M,W);
        body.addView(s,box(M,0,1));body.setTag(s);return main;
    }
    void closeSheet(){
        if(modal!=null){Dialog old=modal;modal=null;old.dismiss();}
        modalKind="";
    }
    LinearLayout sheet(String kind,String title){
        closeSheet();modalKind=kind;
        Dialog d=new Dialog(this,night?android.R.style.Theme_Material_Dialog_NoActionBar:android.R.style.Theme_Material_Light_Dialog_NoActionBar);
        modal=d;
        Window w=d.getWindow();w.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        int sw=getResources().getDisplayMetrics().widthPixels;
        int sh=getResources().getDisplayMetrics().heightPixels;
        boolean wide=sw>=dp(600)||sw>sh;
        w.setGravity(wide?Gravity.CENTER:Gravity.BOTTOM);
        if(!wide){WindowManager.LayoutParams params=w.getAttributes();params.y=dp(10);w.setAttributes(params);}
        w.setDimAmount(.5f);w.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        LinearLayout panel=new LinearLayout(this){
            @Override protected void onMeasure(int widthSpec,int heightSpec){
                int cap=Math.min(MeasureSpec.getSize(heightSpec),Math.max(dp(140),Math.round(sh*.89f)));
                super.onMeasure(widthSpec,MeasureSpec.makeMeasureSpec(cap,MeasureSpec.AT_MOST));
            }
        };
        panel.setOrientation(LinearLayout.VERTICAL);panel.setBackground(round(paper,23));
        LinearLayout t=row();t.setPadding(dp(20),dp(9),dp(9),0);t.addView(one(title,19,ink,true),box(0,W,1));t.addView(ghost("关闭",v->closeSheet()));panel.addView(t,M,W);
        ScrollView sc=new ScrollView(this);sc.setVerticalScrollBarEnabled(false);LinearLayout items=col();
        items.setPadding(dp(20),dp(10),dp(20),dp(26));sc.addView(items,M,W);panel.addView(sc,box(M,W,1));
        d.setContentView(panel);d.setCanceledOnTouchOutside(true);
        d.setOnDismissListener(x->{if(modal==d){modal=null;modalKind="";}});
        int fit=Math.min(dp(540),sw-dp(wide?44:20));
        w.setLayout(fit,W);
        d.show();w.setLayout(fit,W);
        return items;
    }
    void choices(LinearLayout p,String title,String[] captions,int which,java.util.function.IntConsumer action){
        if(!title.isEmpty()){p.addView(tx(title,13,faint,true));gap(p,8);}
        LinearLayout controls=row();p.addView(controls,M,W);
        for(int k=0;k<captions.length;k++){
            int index=k;
            TextView t=button(captions[k],k==which,v->action.accept(index));
            pad(t,4,8);t.setTextSize(13*scale);
            if(k!=0)gap(controls,6);
            controls.addView(t,box(0,W,1));
        }
    }
    void setting(LinearLayout p,String key,String label,String[] labels,int... values){
        int selected=0;
        for(int i=0;i<values.length;i++)if(prefs.getInt(key,key.equals("font")?100:values[0])==values[i])selected=i;
        choices(p,label,labels,selected,i->{
            prefs.edit().putInt(key,values[i]).apply();
            closeSheet();paint();afterSettings();settings();
        });
        gap(p,18);
    }
    void settings(){
        LinearLayout p=sheet("settings","设置");
        setting(p,"mode","外观",new String[]{"跟随系统","日间","夜间"},0,1,2);
        setting(p,"font","界面字号",new String[]{"小","标准","大"},88,100,114);
        setting(p,"width","默认窗口宽度",new String[]{"自适应","紧凑","宽屏"},0,360,680);
        extraSettings(p);
        p.addView(button("检查更新",false,v->io.github.etherealnymph.updates.AppUpdateActivity.open(this)),M,W);
        gap(p,6);
        p.addView(button("作者  Etherealnymph  ↗",false,v->browse(AUTHOR)),M,W);
        gap(p,10);
        String name="待确认", date="待确认";
        try{
            android.content.pm.PackageInfo info=getPackageManager().getPackageInfo(
                    getPackageName(),android.content.pm.PackageManager.GET_META_DATA);
            if(info.versionName!=null) name=info.versionName;
            android.os.Bundle data=info.applicationInfo.metaData;
            if(data!=null) date=data.getString("release."+name,date);
        }catch(android.content.pm.PackageManager.NameNotFoundException ignored){}
        TextView version=tx("版本号  "+name+"      更新日期  "+date,13,faint,false);
        version.setGravity(Gravity.CENTER);p.addView(version,M,W);
    }
    void open(Intent in){
        try{startActivity(in);}catch(Exception e){message("当前设备没有可用的打开方式");}
    }
    void browse(String url){open(new Intent(Intent.ACTION_VIEW,Uri.parse(url)));}
    void message(String s){Toast.makeText(this,s,Toast.LENGTH_SHORT).show();}
    void copy(String s){((android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("",s));if(Build.VERSION.SDK_INT<33)message("已复制");}
    @Override protected void onDestroy(){closeSheet();super.onDestroy();}
}
