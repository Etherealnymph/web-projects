package com.etherealnymph.taskharbor;

import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.graphics.*;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.text.format.DateFormat;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import rikka.shizuku.Shizuku;

public final class MainActivity extends StudioActivity {
    final Handler ui=new Handler(Looper.getMainLooper());
    final ExecutorService pool=Executors.newSingleThreadExecutor();
    Monitor monitor;
    Monitor.Frame current;
    IInspector remote;
    Shizuku.UserServiceArgs args;
    String filter="",detail="";
    LinearLayout list;
    TextView headCount;
    boolean resumed,binding,busy,queued,requesting;
    int mode,sort,limit=24;
    Runnable tick=()->refresh(false);
    private final Shizuku.OnBinderReceivedListener available=()->ui.post(()->{if(resumed)connect();});
    private final Shizuku.OnBinderDeadListener dead=()->ui.post(()->{remote=null;binding=false;if(resumed)refresh(false);});
    private final Shizuku.OnRequestPermissionResultListener result=(code,status)->{
        if(code!=74)return;
        requesting=false;
        if(status==PackageManager.PERMISSION_GRANTED){prefs.edit().putBoolean("inspector",true).apply();mode=0;connect();}
        else message("未授予权限，仍可查看系统概览");
    };
    private final ServiceConnection connection=new ServiceConnection(){
        public void onServiceConnected(ComponentName name,IBinder binder){
            binding=false;
            if(!prefs.getBoolean("inspector",false)||isDestroyed())return;
            remote=IInspector.Stub.asInterface(binder);mode=0;refresh(false);
        }
        public void onServiceDisconnected(ComponentName name){
            binding=false;remote=null;
            if(resumed)refresh(false);
        }
    };
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        monitor=new Monitor(getApplicationContext());
        args=new Shizuku.UserServiceArgs(new ComponentName(this,Inspector.class)).processNameSuffix("inspect").daemon(false).version(1);
        Shizuku.addBinderReceivedListenerSticky(available);
        Shizuku.addBinderDeadListener(dead);
        Shizuku.addRequestPermissionResultListener(result);
        render();
    }
    boolean hasService(){
        try{return Shizuku.pingBinder()&&Shizuku.checkSelfPermission()==PackageManager.PERMISSION_GRANTED;}
        catch(Throwable e){return false;}
    }
    void connect(){
        if(!resumed||binding||remote!=null||!prefs.getBoolean("inspector",false)||!hasService())return;
        try{
            binding=true;Shizuku.bindUserService(args,connection);
            ui.postDelayed(()->{if(binding&&resumed){binding=false;message("连接超时，请检查 Shizuku 状态");}},9000);
        }catch(Throwable e){binding=false;message("无法连接 Shizuku");}
    }
    void disconnect(){
        try{if(binding||remote!=null)Shizuku.unbindUserService(args,connection,true);}catch(Throwable ignored){}
        remote=null;binding=false;
    }
    void authorize(){
        closeSheet();
        try{
            if(!Shizuku.pingBinder()){guide();return;}
            if(hasService()){prefs.edit().putBoolean("inspector",true).apply();mode=0;connect();return;}
            if(Shizuku.shouldShowRequestPermissionRationale()){message("请在 Shizuku 内允许 TaskHarbor");guide();return;}
            requesting=true;Shizuku.requestPermission(74);
        }catch(Throwable ex){requesting=false;guide();}
    }
    void guide(){
        LinearLayout p=sheet("guide","启用进程视图");
        textBlock(p,"通过 Shizuku 授权","先在手机安装并启动 Shizuku。Android 11 及以上可以用无线调试启动服务。返回后点击连接并在授权弹窗中允许 TaskHarbor。");
        gap(p,14);p.addView(tx("连接后可读取当前用户的进程、驻留内存、存活时间。只会在你点击并确认后结束选中的应用。可随时在设置中断开。",14,faint,false));
        gap(p,18);p.addView(button("打开官方指南  ↗",false,v->browse("https://shizuku.rikka.app/zh-hans/guide/setup/")),M,W);
        Intent launch=getPackageManager().getLaunchIntentForPackage("moe.shizuku.privileged.api");
        if(launch!=null){gap(p,10);p.addView(button("打开 Shizuku",false,v->{closeSheet();open(launch);}),M,W);}
        gap(p,10);p.addView(button("连接 Shizuku",true,v->{
            if(Shizuku.pingBinder())authorize();else message("尚未检测到已启动的 Shizuku");
        }),M,W);
    }
    void usage(){
        if(!monitor.allowed()){
            LinearLayout p=sheet("usage","使用情况访问权");
            textBlock(p,"今日记录","允许读取使用情况后，可查看各应用今日的前台时长、Wi-Fi 和移动流量。这些数据在本机处理。返回后会自动刷新。");
            gap(p,18);p.addView(button("打开系统授权页",true,v->{closeSheet();openUsage();}),M,W);
        }else openUsage();
    }
    void openUsage(){
        Intent intent=new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS,Uri.parse("package:"+getPackageName()));
        if(intent.resolveActivity(getPackageManager())==null)intent=new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
        open(intent);
    }
    @Override protected void onResume(){super.onResume();resumed=true;connect();refresh(false);}
    @Override protected void onPause(){resumed=false;ui.removeCallbacks(tick);super.onPause();}
    @Override protected void onDestroy(){
        Shizuku.removeBinderReceivedListener(available);Shizuku.removeBinderDeadListener(dead);
        Shizuku.removeRequestPermissionResultListener(result);disconnect();ui.removeCallbacksAndMessages(null);pool.shutdownNow();super.onDestroy();
    }
    void timer(){
        ui.removeCallbacks(tick);
        int delay=prefs.getInt("tick",0);
        if(delay>0&&resumed)ui.postDelayed(tick,delay*1000L);
    }
    void refresh(boolean notify){
        if(isDestroyed())return;
        if(busy){queued=true;return;}
        busy=true;ui.removeCallbacks(tick);
        IInspector bridge=remote;
        if(bridge!=null&&!hasService()){disconnect();bridge=null;}
        final IInspector active=bridge;
        pool.execute(()->{
            Monitor.Frame frame;
            try{frame=monitor.read(active);}catch(Exception e){frame=null;}
            final Monitor.Frame f=frame;
            ui.post(()->{
                if(isDestroyed())return;
                busy=false;
                if(f!=null&&active==remote){
                    if(current==null||current.live!=f.live)mode=f.live?0:1;
                    current=f;
                    if(!f.live)mode=1;
                    if(list!=null&&f.live&&mode==0&&(modal!=null||body.findFocus() instanceof EditText)){
                        if(modal==null&&list!=null)rows();
                    }else paint();
                    if(notify)message("已刷新");
                }else if(f==null)message("系统未返回数据，请稍后刷新");
                if(queued){queued=false;refresh(false);}else timer();
            });
        });
    }
    static String bytes(long n){
        if(n<0)return "—";
        String[] units={"B","KiB","MiB","GiB","TiB"};
        int k=0;double a=n;
        while(a>=1024&&k<4){a/=1024;k++;}
        return String.format(Locale.ROOT,k==0||a>=100?"%.0f %s":"%.1f %s",a,units[k]);
    }
    static String age(long n){
        if(n<0)return "—";
        if(n<60)return n+" 秒";
        if(n<3600)return n/60+" 分 "+n%60+" 秒";
        if(n<86400)return n/3600+" 时 "+n%3600/60+" 分";
        return n/86400+" 天 "+n%86400/3600+" 时";
    }
    String clock(long t){return t<=0?"—":DateFormat.format("HH:mm:ss",t).toString();}
    final class Meter extends View {
        final float fraction;
        final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
        Meter(float f){super(MainActivity.this);fraction=f;setContentDescription("内存使用率 "+Math.round(f*100)+"%");}
        @Override public void onDraw(Canvas c){
            float m=dp(7),r=getWidth()/2f;
            p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(dp(7));p.setStrokeCap(Paint.Cap.ROUND);
            p.setColor(rule);c.drawCircle(r,r,r-m,p);
            p.setShader(new LinearGradient(0,0,getWidth(),getHeight(),new int[]{0xff129ee0,0xff6a81df,0xffbe74cb},null,Shader.TileMode.CLAMP));
            c.drawArc(m,m,getWidth()-m,getHeight()-m,-90,Math.min(360,360*fraction),false,p);
            p.setShader(null);p.setStyle(Paint.Style.FILL);p.setTextSize(dp(16));p.setFakeBoldText(true);p.setTextAlign(Paint.Align.CENTER);p.setColor(ink);
            c.drawText(Math.round(fraction*100)+"%",r,r-(p.ascent()+p.descent())/2,p);
        }
    }
    void overview(LinearLayout main){
        LinearLayout c=card(main),r=row(),stats=col();c.addView(r,M,W);
        long used=Math.max(0,current.total-current.free);
        r.addView(new Meter(used/(float)Math.max(1,current.total)),dp(76),dp(76));gap(r,16);
        r.addView(stats,box(0,W,1));stats.addView(tx("设备内存 · 已用",13,faint,true));gap(stats,4);
        stats.addView(tx(bytes(used),24,ink,true));gap(stats,3);
        stats.addView(tx("可用 "+bytes(current.free)+"  /  "+bytes(current.total),12,faint,false));
        gap(c,10);LinearLayout tools=row();c.addView(tools,M,W);
        TextView status=tx((current.live?"●  进程已连接":"●  基础模式")+"   "+clock(current.time),12,current.live?teal:faint,true);
        tools.addView(status,box(0,W,1));tools.addView(ghost("刷新",v->{connect();refresh(true);}));
        if(current.issue.length()>0)c.addView(tx(current.issue,13,red,false));
        if(!current.permission||!current.live){
            LinearLayout b=row();c.addView(b,M,W);
            if(!current.live)b.addView(button("连接 Shizuku",true,v->guide()),box(0,W,1));
            if(!current.live&&!current.permission)gap(b,9);
            if(!current.permission)b.addView(button("开启使用统计",false,v->usage()),box(0,W,1));
        }
    }
    @Override void render(){
        page();header("TaskHarbor");LinearLayout main=content();
        list=null;
        if(current==null){
            LinearLayout c=card(main);textBlock(c,"读取设备状态","正在获取系统内存和本机权限状态…");
            return;
        }
        overview(main);gap(main,14);
        if(current.live){
            if(current.permission)choices(main,"",new String[]{"驻留进程","今日活动"},mode,i->{mode=i;limit=24;render();});
            else main.addView(tx("驻留进程",18,ink,true));
            gap(main,10);
        }else{
            LinearLayout guide=card(main);
            textBlock(guide,"今日活动",current.permission?"这里是今日打开过或有流量的应用。连接 Shizuku 后可单独查看仍在运行的进程。":"授权使用情况后显示今日活动。连接 Shizuku 后查看运行中的进程、内存、存活时长并按需结束任务。");
            if(!current.permission){gap(guide,12);guide.addView(ghost("如何连接  ↗",v->guide()));return;}
            gap(main,10);
        }
        LinearLayout tools=row();main.addView(tools,M,W);
        EditText q=field(filter,"查找应用或包名",false);
        q.setBackground(round(paper,14));tools.addView(q,box(0,W,1));gap(tools,7);
        tools.addView(ghost(sortName()+"  ▾",v->sorting()),W,W);
        headCount=tx("",12,faint,false);headCount.setPadding(dp(4),dp(9),dp(4),dp(9));main.addView(headCount,M,W);
        list=col();main.addView(list,M,W);
        observe(q,s->{filter=s;limit=24;rows();});
        rows();
    }
    String sortName(){
        return new String[]{mode==0?"内存":"最近","流量",mode==0?"存活":"前台","名称"}[sort];
    }
    void sorting(){
        LinearLayout p=sheet("sort","按下列项目排序");
        int prev=sort;
        for(int k=0;k<4;k++){
            final int id=k;sort=k;
            p.addView(button(sortName()+(k==3?"  A → Z":k==0&&mode==1?"使用":"  从高到低"),k==prev,v->{sort=id;limit=24;closeSheet();render();}),M,W);gap(p,9);
        }sort=prev;
    }
    long key(Monitor.Item a){
        return sort==1?a.total:sort==2?(mode==0?a.age:a.use):sort==3?0:mode==0?a.ram:a.last;
    }
    void rows(){
        if(list==null||current==null)return;
        list.removeAllViews();
        ArrayList<Monitor.Item> all=new ArrayList<>();
        String s=filter.trim().toLowerCase(Locale.ROOT);
        for(Monitor.Item t:current.entries.values()){
            if(t.pkg.equals(getPackageName())&&mode==0)continue;
            if(mode==0?!t.running():t.last==0&&t.total<=0)continue;
            if(t.system&&!prefs.getBoolean("system",false))continue;
            if(!s.isEmpty()&&!(t.name+" "+t.pkg).toLowerCase(Locale.ROOT).contains(s))continue;
            all.add(t);
        }
        Collections.sort(all,(a,b)->{int n=Long.compare(key(b),key(a));return n==0?a.name.compareToIgnoreCase(b.name):n;});
        String info=mode==0?" 个驻留应用 · 含缓存":" 个活动应用 · 本地零点起";
        headCount.setText(all.size()+info+(current.partial?" · 流量不全":current.permission&&!current.traffic?" · 流量不可用":""));
        if(all.isEmpty()){
            LinearLayout empty=card(list);textBlock(empty,"暂无匹配应用",s.length()>0?"请检查关键词或清除筛选。":"可以在设置中开启系统应用显示。使用和流量统计可能延迟。");return;
        }
        for(int j=0;j<Math.min(limit,all.size());j++)entry(all.get(j));
        if(limit<all.size())list.addView(button("再显示 "+Math.min(all.size()-limit,24)+" 个",false,v->{limit+=24;rows();}),M,W);
        list.addView(tx(mode==0?"内存按进程 RSS 合计，可能包含共享页。存活时间取同一应用中最早启动的进程。缓存进程可能处于冻结状态。":"流量来自系统按 UID 汇总的 Wi-Fi 与移动数据，可能延迟。前台时长按今日记录估算。",12,faint,false));
    }
    void entry(Monitor.Item t){
        LinearLayout c=card(list);touch(c,paper,17,v->details(t));pad(c,13,12);
        LinearLayout top=row(),text=col();c.addView(top,M,W);
        ImageView icon=new ImageView(this);
        try{icon.setImageDrawable(t.info.loadIcon(getPackageManager()));}catch(Exception ignored){}
        top.addView(icon,dp(36),dp(36));gap(top,10);
        text.addView(one(t.name,16,ink,true));gap(text,3);
        text.addView(one(mode==0?t.state+" · "+t.count+" 个进程":t.last>0?"最近 "+clock(t.last):"今日有流量",12,faint,false));top.addView(text,box(0,W,1));
        gap(top,6);top.addView(tx(mode==0?bytes(t.ram):age(t.use/1000),14,mode==0?accent:teal,true));
        gap(c,10);
        LinearLayout line=row();c.addView(line,M,W);
        line.addView(tx(mode==0?"存活 "+age(t.age):"后台流量 "+bytes(t.background),12,faint,false),box(0,W,1));
        line.addView(tx("今日 "+bytes(t.total)+"  ›",12,faint,false));
        gap(list,9);
    }
    void pair(LinearLayout p,String label,String value){
        LinearLayout r=row();p.addView(r,M,W);pad(r,0,6);
        r.addView(tx(label,14,faint,false),box(0,W,1));
        TextView val=tx(value,14,ink,true);val.setGravity(Gravity.END);r.addView(val,box(0,W,1.4f));
    }
    void appDetails(Monitor.Item t){
        open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,Uri.parse("package:"+t.pkg)));
    }
    void details(Monitor.Item t){
        detail=t.pkg;
        LinearLayout p=sheet("detail",t.name);TextView id=tx(t.pkg,13,faint,false);id.setTextIsSelectable(true);p.addView(id);
        gap(p,10);
        if(t.running()){
            pair(p,"当前状态",t.state);
            pair(p,"驻留内存 RSS",bytes(t.ram));pair(p,"最长存活时间",age(t.age));pair(p,"进程号",t.pids);
        }else p.addView(tx(current.live?"上次刷新没有检测到该应用的进程。":"当前为使用记录。进程状态需要 Shizuku 授权。",13,faint,false));
        divide(p);
        if(!current.permission)p.addView(button("授权查看今日使用与流量",false,v->usage()),M,W);
        else{
            pair(p,"今日前台时长",age(t.use/1000));pair(p,"最后活动",clock(t.last));
            pair(p,"今日收发总计",bytes(t.total));pair(p,"其中后台",bytes(t.background));
            pair(p,"Wi-Fi",bytes(t.wifi));pair(p,"移动网络",bytes(t.cell));pair(p,"其中上传",bytes(t.sent));
            gap(p,8);p.addView(tx("统计按系统 UID "+t.uid+" 汇总。同 UID 应用会共享流量。未提供的数据标记为 —。",12,faint,false));
        }
        gap(p,18);
        if(t.canStop()&&current.live){
            TextView stop=button("结束任务",false,v->confirm(t));stop.setTextColor(red);p.addView(stop,M,W);gap(p,10);
        }else{
            p.addView(tx(t.system||t.protectedApp?"系统或受保护应用仅提供系统详情。":"如需结束任务，可在系统应用详情页手动强行停止。",13,faint,false));gap(p,10);
        }
        p.addView(button("系统应用详情",false,v->appDetails(t)),M,W);
    }
    void confirm(Monitor.Item t){
        LinearLayout p=sheet("confirm","确认结束任务");
        textBlock(p,t.name,"将强行停止 "+t.pkg+" 的全部进程。未保存的内容可能丢失，通知和后台工作可能暂停。");
        gap(p,18);
        TextView b=button("确认结束",true,v->{
            closeSheet();IInspector service=remote;
            if(service==null||!hasService()){message("权限已断开，请重新连接");return;}
            pool.execute(()->{
                String msg;
                try{String r=service.stopOne(t.pkg,t.pid,t.uid);msg=r.isEmpty()?"已结束 "+t.name:r;}
                catch(Exception e){msg="无法结束任务，请在系统设置中处理";}
                String text=msg;
                ui.post(()->{if(!isDestroyed()){message(text);refresh(false);}});
            });
        });
        b.setBackground(round(0xffb93746,13));p.addView(b,M,W);gap(p,10);
        p.addView(button("取消",false,v->details(t)),M,W);
    }
    @Override void extraSettings(LinearLayout p){
        setting(p,"tick","自动刷新",new String[]{"手动","10 秒","30 秒"},0,10,30);
        boolean sys=prefs.getBoolean("system",false);
        choices(p,"系统应用",new String[]{"隐藏","显示"},sys?1:0,i->{
            prefs.edit().putBoolean("system",i==1).apply();closeSheet();paint();settings();
        });
        gap(p,14);p.addView(button(monitor.allowed()?"管理使用情况权限":"允许使用情况访问",false,v->{closeSheet();usage();}),M,W);gap(p,8);
        boolean enabled=prefs.getBoolean("inspector",false);
        p.addView(button(enabled?"断开进程服务":"连接 Shizuku",false,v->{
            if(!enabled)guide();
            else{closeSheet();prefs.edit().putBoolean("inspector",false).apply();disconnect();refresh(false);message("已断开。可在 Shizuku 内撤销授权。");}
        }),M,W);gap(p,10);
        p.addView(ghost("数据说明与开源许可",v->license()),M,W);gap(p,12);
    }
    void license(){
        LinearLayout p=sheet("license","数据与许可");
        textBlock(p,"仅在本机处理","仅检查与下载更新时联网，不会上传应用列表或统计。应用列表、进程和统计按需从系统读取，不会保存历史快照。当前进程按包名与用户匹配，驻留内存包含共享页，缓存不代表持续消耗 CPU。");
        gap(p,16);
        try(BufferedReader r=new BufferedReader(new InputStreamReader(getAssets().open("Shizuku-API-LICENSE.txt")))){
            StringBuilder b=new StringBuilder("Shizuku API 13.1.5\n");
            for(String line;(line=r.readLine())!=null;)b.append(line).append('\n');
            p.addView(tx(b.toString(),12,faint,false));
        }catch(Exception ignored){}
    }
    @Override void afterSettings(){timer();}
    @Override void reopen(String k){
        if(k.equals("detail")||k.equals("confirm")){
            if(current!=null&&current.entries.containsKey(detail))details(current.entries.get(detail));
        }else if(k.equals("guide"))guide();else if(k.equals("license"))license();else if(k.equals("sort"))sorting();
        else super.reopen(k);
    }
}
