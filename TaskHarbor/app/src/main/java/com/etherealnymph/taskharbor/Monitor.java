package com.etherealnymph.taskharbor;

import android.app.*;
import android.app.usage.*;
import android.content.*;
import android.content.pm.*;
import android.net.ConnectivityManager;
import android.os.*;
import android.provider.Settings;
import java.util.*;

final class Monitor {
    static final class Item {
        String name,pkg,state="",pids="";
        int uid,pid,count,rank;
        boolean system,protectedApp;
        long ram=-1,age=-1,total=-1,background=-1,sent=-1,wifi=-1,cell=-1,last,use;
        ApplicationInfo info;
        boolean running(){return pid>0;}
        boolean canStop(){return running()&&!protectedApp&&!system&&!"前台".equals(state);}
        void include(int id,long bytes,long seconds,String status){
            if(!running()||seconds>age){pid=id;age=seconds;}
            ram=Math.max(0,ram)+bytes;count++;
            pids+=(count==1?"":"、")+id;
            int key=status.equals("top")?6:status.equals("service")?5:status.equals("background")?4:
                status.equals("previous")?3:status.equals("resident")?2:1;
            if(key>rank){rank=key;state=new String[]{"","缓存","驻留","后台","后台服务","前台服务","前台"}[key];}
        }
    }
    static final class Frame{
        final Map<String,Item> entries=new HashMap<>();
        long total,free,time;
        boolean permission,traffic,live,partial;
        String issue="";
    }
    private final Context app;
    private final PackageManager pm;
    Monitor(Context app){this.app=app;pm=app.getPackageManager();}
    boolean allowed(){
        AppOpsManager ops=app.getSystemService(AppOpsManager.class);
        int result=ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,android.os.Process.myUid(),app.getPackageName());
        return result==AppOpsManager.MODE_ALLOWED;
    }
    static long elapsed(String value){
        try{
            String[] d=value.split("-");
            String[] t=d[d.length-1].split(":");
            long n=0;
            for(String seg:t)n=n*60+Long.parseLong(seg);
            return n+(d.length==2?Long.parseLong(d[0])*86400:0);
        }catch(Exception e){return -1;}
    }
    private void readUsage(Frame out,long start){
        UsageStatsManager svc=app.getSystemService(UsageStatsManager.class);
        UsageEvents all=svc.queryEvents(start,out.time);
        if(all==null)return;
        UsageEvents.Event event=new UsageEvents.Event();
        Map<String,Long> open=new HashMap<>();
        while(all.hasNextEvent()){
            all.getNextEvent(event);
            String p=event.getPackageName();
            Item it=out.entries.get(p);if(it==null)continue;
            long when=Math.min(out.time,event.getTimeStamp());
            switch(event.getEventType()){
                case UsageEvents.Event.MOVE_TO_FOREGROUND:
                    if(!open.containsKey(p))open.put(p,when);
                    it.last=Math.max(it.last,when);break;
                case UsageEvents.Event.MOVE_TO_BACKGROUND:
                    Long since=open.remove(p);
                    if(since!=null)it.use+=Math.max(0,when-since);
                    it.last=Math.max(it.last,when);break;
            }
        }
        for(Map.Entry<String,Long> pair:open.entrySet()){
            out.entries.get(pair.getKey()).use+=Math.max(0,out.time-pair.getValue());
        }
    }
    private boolean collectNetwork(int type,long start,long end,Map<Integer,long[]> data){
        android.app.usage.NetworkStats stats=null;
        try{
            stats=app.getSystemService(NetworkStatsManager.class).querySummary(type,null,start,end);
            if(stats==null)return false;
            android.app.usage.NetworkStats.Bucket b=new android.app.usage.NetworkStats.Bucket();
            while(stats.hasNextBucket()&&stats.getNextBucket(b)){
                long[] row=data.get(b.getUid());
                if(row==null){row=new long[5];data.put(b.getUid(),row);}
                long n=b.getRxBytes()+b.getTxBytes();
                row[0]+=n;row[2]+=b.getTxBytes();
                if(b.getState()==android.app.usage.NetworkStats.Bucket.STATE_DEFAULT)row[1]+=n;
                row[type==ConnectivityManager.TYPE_WIFI?3:4]+=n;
            }
            return true;
        }catch(Exception e){return false;}
        finally{if(stats!=null)stats.close();}
    }
    private void traffic(Frame out,long start){
        Map<Integer,long[]> data=new HashMap<>();
        boolean wifi=collectNetwork(ConnectivityManager.TYPE_WIFI,start,out.time,data);
        boolean cell=collectNetwork(ConnectivityManager.TYPE_MOBILE,start,out.time,data);
        out.traffic=wifi||cell;out.partial=!wifi||!cell;
        if(!out.traffic)return;
        long[] none=new long[5];
        for(Item i:out.entries.values()){
            long[] row=data.getOrDefault(i.uid,none);
            i.total=row[0];i.background=row[1];i.sent=row[2];i.wifi=wifi?row[3]:-1;i.cell=cell?row[4]:-1;
        }
    }
    private void live(Frame out,IInspector bridge){
        try{
            String snap=bridge.snapshot();
            if(snap==null||snap.isEmpty()||snap.startsWith("!")){
                out.issue=snap!=null&&snap.startsWith("!")?snap.substring(1):"当前系统没有返回进程数据";return;
            }
            for(String line:snap.split("\n")){
                String[] v=line.split(" ");
                if(v.length!=6)continue;
                Item t=out.entries.get(v[4]);
                if(t==null||t.uid!=Integer.parseInt(v[1]))continue;
                t.include(Integer.parseInt(v[0]),Long.parseLong(v[2])*1024L,elapsed(v[3]),v[5]);
            }
            out.live=true;
        }catch(Exception ex){out.issue="进程连接已断开，请重新授权";}
    }
    private static long midnight(long t){
        Calendar c=Calendar.getInstance();c.setTimeInMillis(t);c.set(Calendar.HOUR_OF_DAY,0);c.set(Calendar.MINUTE,0);
        c.set(Calendar.SECOND,0);c.set(Calendar.MILLISECOND,0);return c.getTimeInMillis();
    }
    Frame read(IInspector bridge){
        Frame out=new Frame();out.time=System.currentTimeMillis();out.permission=allowed();
        ActivityManager.MemoryInfo mem=new ActivityManager.MemoryInfo();app.getSystemService(ActivityManager.class).getMemoryInfo(mem);
        out.total=mem.totalMem;out.free=mem.availMem;
        Set<String> protect=new HashSet<>(Arrays.asList(app.getPackageName(),"moe.shizuku.privileged.api"));
        try{
            ResolveInfo home=pm.resolveActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME),PackageManager.MATCH_DEFAULT_ONLY);
            if(home!=null)protect.add(home.activityInfo.packageName);
            String im=Settings.Secure.getString(app.getContentResolver(),Settings.Secure.DEFAULT_INPUT_METHOD);
            if(im!=null)protect.add(im.split("/")[0]);
        }catch(Exception ignored){}
        Set<Integer> seen=new HashSet<>(),shared=new HashSet<>();
        for(ApplicationInfo info:pm.getInstalledApplications(0)){
            if(!info.enabled||info.uid%100000<10000)continue;
            Item i=new Item();i.info=info;i.pkg=info.packageName;i.uid=info.uid;i.name=i.pkg;
            i.system=(info.flags&ApplicationInfo.FLAG_SYSTEM)!=0;i.protectedApp=protect.contains(i.pkg);
            if(!seen.add(i.uid))shared.add(i.uid);
            out.entries.put(i.pkg,i);
        }
        if(bridge!=null)live(out,bridge);
        if(out.permission){
            long start=midnight(out.time);
            try{readUsage(out,start);}catch(Exception e){out.issue="未能读取使用记录";}
            traffic(out,start);
        }
        for(Item i:out.entries.values()){
            if(shared.contains(i.uid))i.protectedApp=true;
            if(i.running()||i.last!=0||i.total>0){
                try{i.name=i.info.loadLabel(pm).toString();}catch(Exception ignored){}
            }
        }
        return out;
    }
}
