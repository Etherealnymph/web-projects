package harbor;

import android.app.*;
import android.content.*;
import android.content.ClipboardManager;
import android.content.res.*;
import android.graphics.*;
import android.graphics.drawable.*;
import android.net.Uri;
import android.os.*;
import android.provider.DocumentsContract;
import android.text.*;
import android.view.*;
import android.widget.*;
import app.streamharbor.client.R;
import java.util.*;
import static harbor.Transfer.*;

public final class MainActivity extends Activity {
    private static final int CHOOSE_DIR=41;
    private final String[] themes={"跟随系统","日间","夜间"};
    private final String[] sizes={"标准","小号","大号","特大"};
    private final String[] widths={"自适应","紧凑  440 dp","宽屏  720 dp"};
    private boolean dark,configuring,writing;
    private int base,card,ink,muted,line,primary,tint,accent,scale;
    private SharedPreferences prefs;
    private LinearLayout panel;
    private EditText url,file;
    private Button analyze,download,cancel,paste,open;
    private Spinner choice;
    private ProgressBar bar;
    private TextView notice,folder,record;
    private Harbor.Video bound;
    private final Runnable update=this::refresh;
    private int dp(int n) {return Math.round(n*getResources().getDisplayMetrics().density);}
    private int color(int light,int night) {return 0xff000000|(dark?night:light);}
    private void palette() {
        int theme=prefs.getInt("theme",0);
        dark=theme==2 || (theme==0 && (getResources().getConfiguration().uiMode&Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES);
        setTheme(dark?android.R.style.Theme_Material_NoActionBar:android.R.style.Theme_Material_Light_NoActionBar);
        scale=new int[]{0,-2,2,4}[prefs.getInt("font",0)];
        base=color(0xf2f5fb,0x101522);card=color(0xffffff,0x1c2234);ink=color(0x182443,0xecf0ff);
        muted=color(0x60708a,0xb2bdd6);line=color(0xdce4f4,0x354056);tint=color(0xeef2ff,0x293456);
        primary=0xff4e64d9;accent=color(0x405aca,0xadbbff);
        Window win=getWindow();
        win.setBackgroundDrawable(new ColorDrawable(base));
        win.setStatusBarColor(base); win.setNavigationBarColor(base);
        if (Build.VERSION.SDK_INT>=30) {
            win.setDecorFitsSystemWindows(false);
            WindowInsetsController controller=win.getDecorView().getWindowInsetsController();
            int icons=WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            if (controller!=null) controller.setSystemBarsAppearance(dark?0:icons,icons);
        } else win.getDecorView().setSystemUiVisibility(dark?0:View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    }
    @Override protected void onCreate(Bundle state) {
        prefs=Transfer.prefs(this);
        int selected=prefs.getInt("theme",0);
        boolean earlyNight=selected==2||(selected==0&&(getResources().getConfiguration().uiMode&Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES);
        setTheme(earlyNight?android.R.style.Theme_Material_NoActionBar:android.R.style.Theme_Material_Light_NoActionBar);
        super.onCreate(state);
        configuring=state!=null && state.getBoolean("config",false);
        if (state==null) readShare(getIntent());
        draw();
    }
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);setIntent(intent);
        if (Intent.ACTION_SEND.equals(intent.getAction())) {
            readShare(intent);configuring=false;draw();
        }
    }
    private void readShare(Intent intent) {
        if (!Intent.ACTION_SEND.equals(intent.getAction())) return;
        String text=intent.getStringExtra(Intent.EXTRA_TEXT);
        if (busy) tip("已有任务进行中，请完成或取消后再分享。");
        else if (text!=null) Transfer.reset(text.trim());
    }
    @Override public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        if (prefs.getInt("theme",0)==0) draw();
    }
    @Override protected void onSaveInstanceState(Bundle out) {out.putBoolean("config",configuring);super.onSaveInstanceState(out);}
    @Override protected void onStart(){super.onStart();listener=update;refresh();}
    @Override protected void onStop(){if (listener==update) listener=null;super.onStop();}
    @Override public void onBackPressed() {
        if (configuring) {configuring=false;draw();}
        else super.onBackPressed();
    }
    private void tip(String text) {Toast.makeText(this,text,Toast.LENGTH_SHORT).show();}
    private GradientDrawable box(int bg,int radius,int border) {
        GradientDrawable d=new GradientDrawable();d.setColor(bg);d.setCornerRadius(dp(radius));
        if (border!=0) d.setStroke(dp(1),border);return d;
    }
    private LinearLayout stack(boolean horizontal) {
        LinearLayout l=new LinearLayout(this);l.setOrientation(horizontal?LinearLayout.HORIZONTAL:LinearLayout.VERTICAL);
        if (horizontal) l.setGravity(Gravity.CENTER_VERTICAL);
        return l;
    }
    private <T extends View> T put(LinearLayout parent,T view,int top) {
        LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);
        p.topMargin=dp(top);parent.addView(view,p);return view;
    }
    private void row(LinearLayout parent,View view,float weight,int gap) {
        LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(weight>0?0:-2,-2,weight);
        p.leftMargin=dp(gap); parent.addView(view,p);
    }
    private TextView text(String title,int sp,boolean bold,int fg) {
        TextView t=new TextView(this);t.setText(title);t.setTextColor(fg);t.setTextSize(sp+scale);
        t.setLineSpacing(dp(1),1);if (bold)t.setTypeface(Typeface.DEFAULT,Typeface.BOLD);return t;
    }
    private Button button(String title,boolean main,Runnable action) {
        Button b=new Button(this);b.setAllCaps(false);b.setText(title);b.setTextSize(14+scale);
        b.setMinWidth(0);b.setMinimumWidth(0);b.setMinimumHeight(dp(44));b.setMinHeight(dp(44));
        b.setPadding(dp(13),dp(7),dp(13),dp(7));b.setTextColor(main?Color.WHITE:accent);
        b.setBackground(new RippleDrawable(ColorStateList.valueOf(0x224c68eb),box(main?primary:tint,11,0),null));
        b.setTypeface(Typeface.DEFAULT,Typeface.BOLD);b.setOnClickListener(v->action.run());return b;
    }
    private EditText field(String value,String hint) {
        EditText f=new EditText(this);f.setTextColor(ink); f.setHintTextColor(muted);f.setTextSize(15+scale);
        f.setText(value); f.setHint(hint);f.setPadding(dp(12),dp(10),dp(12),dp(10));f.setMinHeight(dp(48));
        f.setBackground(box(card,11,line));f.setSingleLine(true);
        f.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
        return f;
    }
    private LinearLayout section() {
        LinearLayout l=put(panel,stack(false),14);
        l.setBackground(box(card,17,line));l.setPadding(dp(17),dp(18),dp(17),dp(18));return l;
    }
    private ArrayAdapter<String> adapter(String[] labels) {
        return new ArrayAdapter<String>(this,android.R.layout.simple_spinner_item,labels) {
            private View cell(int index,boolean menu) {
                TextView t=text(getItem(index),14,false,ink); t.setMinHeight(dp(46));
                t.setPadding(dp(13),dp(8),dp(12),dp(8));t.setGravity(Gravity.CENTER_VERTICAL);
                t.setBackgroundColor(menu?card:Color.TRANSPARENT);
                if (!menu) {t.setSingleLine(true); t.setEllipsize(TextUtils.TruncateAt.END);}
                return t;
            }
            public View getView(int i,View v,ViewGroup parent){return cell(i,false);}
            public View getDropDownView(int i,View v,ViewGroup parent){return cell(i,true);}
        };
    }
    private Spinner picker(LinearLayout parent,String[] labels,int value) {
        Spinner s=put(parent,new Spinner(this,Spinner.MODE_DROPDOWN),7);
        s.setBackground(box(base,11,line));s.setPadding(0,0,dp(24),0);
        s.setAdapter(adapter(labels));s.setSelection(value);s.setMinimumHeight(dp(46));
        return s;
    }
    private void draw() {
        palette();
        FrameLayout root=new FrameLayout(this); root.setBackgroundColor(base);
        if (Build.VERSION.SDK_INT>=30) root.setOnApplyWindowInsetsListener((v,i)->{
            Insets p=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
            v.setPadding(p.left,p.top,p.right,p.bottom);return i;
        });
        ScrollView scroll=new ScrollView(this);
        scroll.setFillViewport(true);
        int max=new int[]{0,440,720}[prefs.getInt("width",0)];
        int screen=getResources().getConfiguration().screenWidthDp;
        root.addView(scroll,new FrameLayout.LayoutParams(max==0||screen<max?-1:dp(max),-1,Gravity.CENTER_HORIZONTAL));
        panel=stack(false);panel.setPadding(dp(15),dp(14),dp(15),dp(26));
        scroll.addView(panel,new ScrollView.LayoutParams(-1,-2));
        LinearLayout top=put(panel,stack(true),0);
        ImageView image=new ImageView(this);image.setImageResource(R.mipmap.harbor);
        top.addView(image,new LinearLayout.LayoutParams(dp(35),dp(35)));
        row(top,text(configuring?"设置":"StreamHarbor",21,true,ink),1,8);
        row(top,button(configuring?"完成":"设置",false,()->{configuring=!configuring; draw();}),0,5);
        if (configuring) settingsPage(); else mainPage();
        setContentView(root);
        root.requestApplyInsets();
        refresh();
    }
    private static abstract class Edits implements TextWatcher {
        public void beforeTextChanged(CharSequence t,int a,int b,int c){}
        public void onTextChanged(CharSequence t,int a,int b,int c){}
    }
    private void mainPage() {
        LinearLayout hero=section();
        GradientDrawable grad=new GradientDrawable(GradientDrawable.Orientation.TL_BR,new int[]{0xff145fb3,0xff4c5fd4,0xff7855bc});
        grad.setCornerRadius(dp(18));hero.setBackground(grad);
        put(hero,text("新建下载",19,true,Color.WHITE),0);
        put(hero,text("哔哩哔哩   /   网页视频   /   直链   /   HLS 点播",12,false,0xffe8edff),5);
        url=put(hero,field(input,"粘贴分享链接或 BV 号"),14);
        url.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_URI|InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
        url.setImeOptions(android.view.inputmethod.EditorInfo.IME_ACTION_GO);
        url.setOnEditorActionListener((v,action,event)->{analyze();return true;});
        url.addTextChangedListener(new Edits(){public void afterTextChanged(Editable e){if (!writing && !busy) Transfer.reset(e.toString());}});
        LinearLayout links=put(hero,stack(true),12);
        paste=button("粘贴",false,this::paste);
        analyze=button("解析链接",false,this::analyze);
        analyze.setBackground(box(Color.WHITE,11,0));analyze.setTextColor(0xff4058c5);
        row(links,paste,1,0);row(links,analyze,1.45f,9);
        LinearLayout result=section();
        put(result,text("视频信息",17,true,ink),0);
        notice=put(result,text("",13,false,muted),6);
        file=put(result,field(name,"解析成功后可更改文件名"),13);
        file.addTextChangedListener(new Edits(){public void afterTextChanged(Editable e){if (!writing) Transfer.name=e.toString();}});
        put(result,text("画质和格式  ▾",13,false,muted),13);
        choice=picker(result,new String[]{"等待解析"},0);bound=null;
        choice.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener(){
            public void onItemSelected(AdapterView<?> a,View child,int n,long id){
                if (video!=null && !writing && n<video.options.size()) selected=n;
            }
            public void onNothingSelected(AdapterView<?> ignored) {}
        });
        LinearLayout location=put(result,stack(true),13);
        LinearLayout desc=stack(false);
        put(desc,text("保存位置",12,false,muted),0);
        folder=put(desc,text(folderTitle(),14,true,ink),3);
        row(location,desc,1,0); row(location,button("更改",false,()->{configuring=true;draw();}),0,10);
        bar=put(result,new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal),10);
        bar.setProgressTintList(ColorStateList.valueOf(primary));
        LinearLayout actions=put(result,stack(true),9);
        cancel=button("取消",false,Transfer::cancel);
        download=button("开始下载",true,this::startDownload);
        row(actions,download,2,0);row(actions,cancel,1,8);
        LinearLayout recent=section();
        put(recent,text("最近下载",16,true,ink),0);
        record=put(recent,text("",13,false,muted),5);
        open=put(recent,button("打开最近的文件",false,this::openLast),10);
        put(panel,text("请仅下载你拥有或获准保存的内容。",12,false,muted),16);
    }
    private void refresh() {
        if (configuring || url==null) return;
        writing=true;
        try {
            if (!url.getText().toString().equals(input)) url.setText(input);
            if (bound!=video) {
                bound=video;
                String[] labels=new String[]{"等待解析"};
                if (video!=null) {
                    labels=new String[video.options.size()];
                    for(int i=0;i<labels.length;i++) labels[i]=video.options.get(i).toString();
                }
                choice.setAdapter(adapter(labels));choice.setSelection(selected);
            }
            if (!file.getText().toString().equals(name)) file.setText(name);
            notice.setText(message);
            notice.setTextColor(style==2?color(0xb92a4e,0xff93b2):style==1?color(0x057962,0x64e0bd):muted);
            paste.setEnabled(!busy);url.setEnabled(!busy);analyze.setEnabled(!busy);analyze.setText(parsing?"解析中…":"解析链接");
            file.setEnabled(!busy&&video!=null);
            choice.setEnabled(!busy&&video!=null);
            cancel.setVisibility(busy?View.VISIBLE:View.GONE);
            cancel.setEnabled(busy && job!=null && !job.cancelled());
            bar.setIndeterminate(busy && percent<0); bar.setProgress(Math.max(0,percent));
            download.setEnabled(!busy&&video!=null);download.setAlpha(download.isEnabled()?1f:.52f);
            download.setText(busy&&!parsing?"下载中…":"开始下载");
            folder.setText(folderTitle());
            record.setText(prefs.getString("file","还没有完成的下载。"));
            open.setVisibility(prefs.contains("last")?View.VISIBLE:View.GONE);
        } finally {writing=false;}
    }
    private void startDownload() {
        if (Build.VERSION.SDK_INT>=33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=android.content.pm.PackageManager.PERMISSION_GRANTED && !prefs.getBoolean("asked",false)) {
            prefs.edit().putBoolean("asked",true).apply();
            requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},76);
        }
        Transfer.begin(this);
    }
    private void analyze() {
        android.view.inputmethod.InputMethodManager im=getSystemService(android.view.inputmethod.InputMethodManager.class);
        im.hideSoftInputFromWindow(url.getWindowToken(),0);url.clearFocus();
        Transfer.parse(url.getText().toString().trim());
    }
    private void paste() {
        ClipboardManager clipboard=getSystemService(ClipboardManager.class);
        ClipData data=clipboard.getPrimaryClip();
        if (data==null || data.getItemCount()==0 || data.getItemAt(0).getText()==null) {tip("剪贴板中没有文字。");return;}
        url.setText(data.getItemAt(0).getText().toString().trim());
    }
    private void openLast() {
        Uri last=Uri.parse(prefs.getString("last",""));
        try {
            startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(last,"video/*").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
        } catch(Exception e) {tip("请检查文件是否存在，或用文件管理器打开。");}
    }
    private String folderTitle() {
        String tree=prefs.getString("tree","");
        if (tree.isEmpty()) return "下载 / StreamHarbor";
        return DocumentsContract.getTreeDocumentId(Uri.parse(tree)).replaceFirst("^primary:","内部存储 / ");
    }
    private void settingsPage() {
        LinearLayout dest=section();
        put(dest,text("视频保存位置",17,true,ink),0);
        put(dest,text(folderTitle(),14,false,accent),10);
        put(dest,button("选择文件夹",true,()->{
            Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION|Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
            try { startActivityForResult(intent,CHOOSE_DIR); }
            catch(ActivityNotFoundException e){tip("系统没有提供可用的文件选择器。");}
        }),15);
        if (prefs.contains("tree")) put(dest,button("恢复默认下载目录",false,()->{changeTree("");draw();}),10);
        put(dest,text("选择可写的子文件夹。新位置对后续下载生效。",13,false,muted),10);
        LinearLayout ui=section();
        put(ui,text("显示设置",17,true,ink),0);
        setting(ui,"外观主题","theme",themes);
        setting(ui,"字体大小","font",sizes);
        setting(ui,"默认窗口宽度","width",widths);
        put(ui,text("实际窗口由系统管理，内容宽度会适应手机或平板。",12,false,muted),10);
        put(panel,button("检查更新",false,()->io.github.etherealnymph.updates.AppUpdateActivity.open(this)),16);
        put(panel,button("作者 Etherealnymph ↗",false,()->{
            try { startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(Harbor.AUTHOR_URL))); }
            catch (ActivityNotFoundException | SecurityException e) {
                Toast.makeText(this,"没有可用的浏览器",Toast.LENGTH_SHORT).show();
            }
        }),16);
        put(panel,text("版本号  "+Harbor.VERSION+"      更新日期  "+Harbor.RELEASE_DATE,13,false,ink),16);
        put(panel,text("仅在设备本地处理",12,false,muted),6);
    }
    private void setting(LinearLayout parent,String title,String key,String[] labels) {
        put(parent,text(title+"  ▾",13,false,muted),14);
        int index=prefs.getInt(key,0);
        Spinner spinner=picker(parent,labels,index);
        spinner.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener(){
            public void onItemSelected(AdapterView<?> p,View v,int pos,long id) {
                if (pos==index || !configuring || !spinner.isAttachedToWindow()) return;
                prefs.edit().putInt(key,pos).apply();draw();
            }
            public void onNothingSelected(AdapterView<?> ignored) {}
        });
    }
    private void changeTree(String selected) {
        String old=prefs.getString("tree","");
        if (selected.isEmpty()) prefs.edit().remove("tree").apply();
        else prefs.edit().putString("tree",selected).apply();
        if (!old.isEmpty() && !old.equals(selected) && !busy) {
            try {getContentResolver().releasePersistableUriPermission(Uri.parse(old),Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);}
            catch(SecurityException ignored){}
        }
    }
    protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        if (request==CHOOSE_DIR && result==RESULT_OK && data!=null && data.getData()!=null) {
            Uri uri=data.getData();
            try {
                int flags=data.getFlags()&(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                if ((flags&Intent.FLAG_GRANT_WRITE_URI_PERMISSION)==0) throw new SecurityException();
                getContentResolver().takePersistableUriPermission(uri,flags);
                changeTree(uri.toString());draw();tip("下载目录已更新。");
            } catch(SecurityException err) {tip("无法获得写入权限，请选择可写的子文件夹。");}
        }
    }
}
