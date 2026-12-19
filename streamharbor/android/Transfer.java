package harbor;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.provider.*;
import app.streamharbor.client.R;
import java.io.*;
import java.util.concurrent.*;
import static harbor.Harbor.*;

public final class Transfer extends Service {
    private static final String CHANNEL="video_downloads";
    private static final int NOTICE=37;
    private static final Handler ui=new Handler(Looper.getMainLooper());
    private static final ExecutorService worker=Executors.newSingleThreadExecutor();
    // State belongs to this process, not to an Activity. Reattaching after a
    // rotation or returning from Files does not restart the network request.
    static Video video;
    static String input="",name="",message="粘贴链接，解析后可选择画质和文件名。";
    static int selected=0,percent=0,style=0;
    static boolean busy=false,parsing=false;
    static Control job;
    static Runnable listener;
    private Control running;
    private long lastNotice=0;
    static SharedPreferences prefs(Context c) {return c.getSharedPreferences("harbor",MODE_PRIVATE);}
    static void notifyUI() {if(listener!=null) listener.run();}
    static void state(String text,int color,int pct) {
        message=text;style=color;percent=pct;notifyUI();
    }
    static void reset(String url) {
        if (busy) return;
        input=url;video=null;name="";selected=0;
        state("粘贴链接，解析后可选择画质和文件名。",0,0);
    }
    static void cancel() {
        if (!busy || job==null) return;
        job.cancel();state("正在取消…",0,0);
    }
    static void parse(String url) {
        if (busy) return;
        reset(url);busy=true;parsing=true;job=new Control();
        final Control token=job;
        state("正在获取公开播放信息…",0,-1);
        worker.execute(()->{
            try {
                Video v=Harbor.resolve(url,token);
                ui.post(()->{
                    if (token!=job) return;
                    busy=parsing=false;
                    if (token.cancelled()) {state("已取消解析。",0,0);return;}
                    video=v;name=v.title;selected=0;
                    state("找到 "+v.options.size()+" 个选项  ·  "+v.site,1,0);
                });
            } catch(Exception err) {
                ui.post(()->fail(token,err));
            }
        });
    }
    private static void fail(Control token,Throwable e) {
        if (job!=token) return;
        busy=parsing=false;
        state(token.cancelled()?"任务已取消。":Harbor.error(e),token.cancelled()?0:2,0);
    }
    static void begin(Context c) {
        if (busy || video==null) return;
        job=new Control();busy=true;parsing=false;
        state("准备下载…",0,-1);
        try {c.startForegroundService(new Intent(c,Transfer.class));}
        catch(RuntimeException e){busy=false;state("后台下载服务无法启动，请在前台重试。",2,0);}
    }
    public IBinder onBind(Intent i){return null;}
    private Notification notification(String text,int pct) {
        PendingIntent tap=PendingIntent.getActivity(this,0,new Intent(this,MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP),PendingIntent.FLAG_IMMUTABLE);
        Intent cancel=new Intent(this,Transfer.class).setAction("harbor.cancel");
        Notification.Action action=new Notification.Action.Builder(
            android.graphics.drawable.Icon.createWithResource(this,R.drawable.status),"取消下载",
            PendingIntent.getService(this,1,cancel,PendingIntent.FLAG_IMMUTABLE)).build();
        return new Notification.Builder(this,CHANNEL).setSmallIcon(R.drawable.status)
            .setContentTitle("StreamHarbor").setContentText(text).setContentIntent(tap)
            .setOngoing(true).setOnlyAlertOnce(true).setProgress(100,Math.max(pct,0),pct<0)
            .addAction(action).build();
    }
    public int onStartCommand(Intent intent,int flags,int startId) {
        if (intent!=null && "harbor.cancel".equals(intent.getAction())) {
            cancel(); if (running==null) stopSelf();
            return START_NOT_STICKY;
        }
        if (running!=null) return START_NOT_STICKY;
        NotificationManager nm=getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(CHANNEL,"视频下载",NotificationManager.IMPORTANCE_LOW));
        try { startForeground(NOTICE,notification("准备下载",0)); }
        catch(RuntimeException err) {busy=false;state("无法启动下载通知，请检查后台权限。",2,0);stopSelf();return START_NOT_STICKY;}
        if (!busy || video==null || job==null) {stopSelf();return START_NOT_STICKY;}
        final Video item=video;
        final Format f=item.options.get(selected);
        final String filename=clean(name.trim().isEmpty()?item.title:name)+"."+f.extension;
        final String tree=prefs(this).getString("tree","");
        final Control token=job;running=token;
        worker.execute(()->{
            File tmp=null;
            try {
                tmp=File.createTempFile("harbor-",".part",getCacheDir());
                Harbor.download(item,f,tmp,new AndroidMux(),token,(phase,pct,bytes)->{
                    String text=phase+"  ·  "+units(bytes)+(pct>=0?"  ·  "+pct+"%":"");
                    ui.post(()->{
                        if (job!=token || token.cancelled() || running!=token) return;
                        state(text,0,pct);
                        if (SystemClock.elapsedRealtime()-lastNotice>=900) {
                            lastNotice=SystemClock.elapsedRealtime();
                            try {nm.notify(NOTICE,notification(text,pct));} catch (RuntimeException ignored) {}
                        }
                    });
                });
                token.check();
                Uri saved=publish(tmp,tree,filename,f.extension,token);
                final String actual=displayName(saved,filename);
                ui.post(()->{
                    if (running!=token) return;
                    prefs(this).edit().putString("last",saved.toString()).putString("file",actual).apply();
                    busy=false;finishTask();state("已保存  ·  "+actual,1,100);
                });
            } catch(Exception e) {
                ui.post(()->{ if (running==token){finishTask();fail(token,e);} });
            } finally {if (tmp!=null) tmp.delete();}
        });
        return START_NOT_STICKY;
    }
    private void finishTask() {
        running=null;stopForeground(STOP_FOREGROUND_REMOVE);stopSelf();
    }
    @Override public void onTimeout(int id,int type) {
        if (running!=null) running.cancel();
        busy=false; finishTask();state("系统已结束长时间后台任务，请返回应用重新下载。",2,0);
    }
    public void onDestroy() {
        if (running!=null) {running.cancel();running=null;busy=false;state("下载已中断。",2,0);}
        super.onDestroy();
    }
    private String displayName(Uri saved,String fallback) {
        try (android.database.Cursor cursor=getContentResolver().query(saved,
                new String[]{OpenableColumns.DISPLAY_NAME},null,null,null)) {
            if (cursor!=null && cursor.moveToFirst() && !cursor.isNull(0)) return cursor.getString(0);
        } catch(RuntimeException ignored) {}
        return fallback;
    }
    private Uri publish(File tmp,String tree,String file,String ext,Control token) throws IOException {
        ContentResolver cr=getContentResolver();
        String mime=ext.equals("webm")?"video/webm":ext.equals("ts")?"video/mp2t":ext.equals("mov")?"video/quicktime":"video/mp4";
        Uri uri;
        if (tree.isEmpty()) {
            ContentValues row=new ContentValues();
            row.put(MediaStore.Downloads.DISPLAY_NAME,file);row.put(MediaStore.Downloads.MIME_TYPE,mime);
            row.put(MediaStore.Downloads.RELATIVE_PATH,Environment.DIRECTORY_DOWNLOADS+"/StreamHarbor");
            row.put(MediaStore.Downloads.IS_PENDING,1);
            uri=cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI,row);
        } else {
            Uri dir=Uri.parse(tree);
            Uri root=DocumentsContract.buildDocumentUriUsingTree(dir,DocumentsContract.getTreeDocumentId(dir));
            uri=DocumentsContract.createDocument(cr,root,mime,file);
        }
        if (uri==null) throw new Problem("创建文件失败，请重新选择下载目录。");
        boolean success=false;
        try {
            try (InputStream in=new FileInputStream(tmp);OutputStream out=cr.openOutputStream(uri,"w")) {
                if (out==null) throw new IOException();
                byte[] buffer=new byte[131072];
                for(int n;(n=in.read(buffer))!=-1;) {token.check();out.write(buffer,0,n);}
                out.flush();
            }
            token.check();
            if (tree.isEmpty()) {
                ContentValues ready=new ContentValues();
                ready.put(MediaStore.Downloads.IS_PENDING,0);
                if (cr.update(uri,ready,null,null)<1) throw new IOException();
            }
            success=true;return uri;
        } finally {
            if (!success) try {
                if (tree.isEmpty()) cr.delete(uri,null,null);else DocumentsContract.deleteDocument(cr,uri);
            } catch(Exception ignored) {}
        }
    }
}
