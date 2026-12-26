package com.etherealnymph.inkrun;

import android.app.Activity;
import android.content.ClipData;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.widget.Toast;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/** Serves only the specific read-only HTML snapshot the user chose to open. */
public final class PageProvider extends ContentProvider {
    static final String AUTHORITY="com.etherealnymph.inkrun.pages";

    static File folder(Context c) { return new File(c.getCacheDir(),"pages"); }
    static void clean(Context c) {
        File[] files=folder(c).listFiles();
        if (files==null) return;
        long cutoff=System.currentTimeMillis()-86400000L;
        for(File f:files) if(f.isFile()&&f.lastModified()<cutoff&&f.getName().matches("[a-f0-9]{32}\\.html")) f.delete();
    }

    static Uri store(Context c,String text) throws IOException {
        File dir=folder(c);
        if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException("无法创建预览。");
        String id=UUID.randomUUID().toString().replace("-","")+".html";
        try(FileOutputStream out=new FileOutputStream(new File(dir,id))) {
            if(!text.startsWith("\uFEFF"))out.write(new byte[]{(byte)0xef,(byte)0xbb,(byte)0xbf});
            out.write(text.getBytes(StandardCharsets.UTF_8));
        }
        return new Uri.Builder().scheme("content").authority(AUTHORITY).appendPath(id).build();
    }

    static File resolve(Context c,Uri uri) throws FileNotFoundException {
        if(uri==null||!AUTHORITY.equals(uri.getAuthority())||uri.getPathSegments().size()!=1||
            !uri.getLastPathSegment().matches("[a-f0-9]{32}\\.html"))throw new FileNotFoundException();
        File file=new File(folder(c),uri.getLastPathSegment());
        if(!file.isFile())throw new FileNotFoundException();
        return file;
    }

    static boolean browse(Activity activity, Uri uri) {
        if(PageRelay.open(activity,uri))return true;
        Intent target=new Intent(Intent.ACTION_VIEW).setDataAndType(uri,"text/html")
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        target.setClipData(ClipData.newRawUri("网页预览",uri));
        PackageManager pm=activity.getPackageManager();
        List<Intent> choices=new ArrayList<>();
        for(ResolveInfo item:pm.queryIntentActivities(target,PackageManager.MATCH_DEFAULT_ONLY)){
            if(!activity.getPackageName().equals(item.activityInfo.packageName)&&item.activityInfo.exported) {
                choices.add(new Intent(target).setClassName(item.activityInfo.packageName,item.activityInfo.name));
            }
        }
        if(choices.isEmpty()){
            Toast.makeText(activity,"未找到能打开本地 HTML 的浏览器。可使用应用内预览。",Toast.LENGTH_LONG).show();
            return false;
        }
        Intent first=choices.remove(0);
        Intent chooser=Intent.createChooser(first,"打开网页");
        if(!choices.isEmpty())chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS,choices.toArray(new Intent[0]));
        try {activity.startActivity(chooser);return true;}
        catch(RuntimeException e){
            Toast.makeText(activity,"无法打开浏览器，请检查手机上的应用。",Toast.LENGTH_LONG).show();
            return false;
        }
    }

    @Override public boolean onCreate(){return true;}
    @Override public String getType(Uri uri){return "text/html";}
    @Override public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException {
        if(!"r".equals(mode))throw new FileNotFoundException("read only");
        return ParcelFileDescriptor.open(resolve(getContext(),uri),ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Cursor query(Uri uri,String[] projection,String where,String[] args,String sort){
        File f;
        try{f=resolve(getContext(),uri);}catch(FileNotFoundException e){return null;}
        String[] cols=projection!=null?projection:new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor c=new MatrixCursor(cols);
        MatrixCursor.RowBuilder row=c.newRow();
        for(String col:cols)row.add(OpenableColumns.DISPLAY_NAME.equals(col)?"preview.html":OpenableColumns.SIZE.equals(col)?f.length():null);
        return c;
    }
    @Override public Uri insert(Uri uri,ContentValues values){throw new UnsupportedOperationException();}
    @Override public int update(Uri uri,ContentValues values,String where,String[] args){throw new UnsupportedOperationException();}
    @Override public int delete(Uri uri,String where,String[] args){throw new UnsupportedOperationException();}
}

