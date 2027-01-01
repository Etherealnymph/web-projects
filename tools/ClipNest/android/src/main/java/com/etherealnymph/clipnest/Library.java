package com.etherealnymph.clipnest;

import android.content.Context;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import android.util.AtomicFile;
import android.graphics.Bitmap;
import android.graphics.ImageDecoder;
import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.zip.*;

final class Library {
    static final String EMPTY="{\"schema\":1,\"folders\":[],\"items\":[]}";
    private final Context ctx;
    private final SharedPreferences settings;
    private final File internal;
    private final Map<String,Uri> documents=new ConcurrentHashMap<>();
    private Uri parent;
    private String label;
    private String index;
    private long rev;

    Library(Context ctx,SharedPreferences settings) {
        this.ctx=ctx;
        this.settings=settings;
        this.internal=new File(ctx.getFilesDir(),"Library");
        this.label="应用专属目录 / Library";
    }
    String path(){return label;}
    private static IOException error(){return new IOException("无法访问保存目录，请检查授权和可用空间");}
    private void scan() throws IOException {
        documents.clear();
        Uri children=DocumentsContract.buildChildDocumentsUriUsingTree(parent,DocumentsContract.getDocumentId(parent));
        String[] columns={Document.COLUMN_DOCUMENT_ID,Document.COLUMN_DISPLAY_NAME};
        try(Cursor c=ctx.getContentResolver().query(children,columns,null,null,null)){
            if(c==null)throw error();
            while(c.moveToNext()){
                String name=c.getString(1);
                if(name!=null)documents.put(name,DocumentsContract.buildDocumentUriUsingTree(parent,c.getString(0)));
            }
        }
    }
    String open() throws Exception {
        String loc=settings.getString("document","");
        if(loc.isEmpty()){
            if(!internal.isDirectory() && !internal.mkdirs())throw error();
            AtomicFile file=new AtomicFile(new File(internal,"records.json"));
            if(!file.getBaseFile().exists() && !settings.contains("document")){
                save(EMPTY);
                if(!settings.edit().putString("document","").commit()) throw error();
            }
            return new String(file.readFully(),StandardCharsets.UTF_8);
        }
        parent=Uri.parse(loc);label=settings.getString("path",loc);
        scan();
        // The active index is committed in preferences only after read-back verification.
        index=settings.getString("index","");
        rev=settings.getLong("generation",0);
        try(InputStream stream=read(index)){return text(stream);}
    }
    private InputStream read(String name) throws IOException {
        if(parent==null)return new FileInputStream(new File(internal,name));
        Uri uri=documents.get(name);
        if(uri==null)throw error();
        InputStream input=ctx.getContentResolver().openInputStream(uri);
        if(input==null)throw error();
        return input;
    }
    private OutputStream create(String name) throws IOException {
        if(parent==null)return new FileOutputStream(new File(internal,name));
        String mime=name.endsWith(".png")?"image/png":"application/json";
        Uri u=DocumentsContract.createDocument(ctx.getContentResolver(),parent,mime,name);
        if(u==null)throw error();
        documents.put(name,u);
        OutputStream out=ctx.getContentResolver().openOutputStream(u,"wt");
        if(out==null)throw error();
        return out;
    }
    private boolean delete(String name) {
        try {
            if(parent==null){
                File f=new File(internal,name);return !f.exists()||f.delete();
            }
            Uri u=documents.get(name);
            if(u==null)return true;
            if(!DocumentsContract.deleteDocument(ctx.getContentResolver(),u))return false;
            documents.remove(name);return true;
        } catch(Exception e){return false;}
    }
    // Return false only when a previous index could not be removed after a successful commit.
    boolean save(String data) throws Exception {
        if(parent==null){
            AtomicFile file=new AtomicFile(new File(internal,"records.json"));
            FileOutputStream out=file.startWrite();
            try {out.write(data.getBytes(StandardCharsets.UTF_8));file.finishWrite(out);}
            catch(Exception e){file.failWrite(out);throw e;}
            return true;
        }
        long next=rev+1;
        String name="records-"+next+"-"+uid().substring(0,8)+".json";
        try {
            try(OutputStream out=create(name)){out.write(data.getBytes(StandardCharsets.UTF_8));}
            try(InputStream input=read(name)){if(!text(input).equals(data))throw error();}
            // A provider may silently rename a new file. Check that it remains discoverable after restarting.
            try(Cursor c=ctx.getContentResolver().query(documents.get(name),new String[]{Document.COLUMN_DISPLAY_NAME},null,null,null)){
                if(c==null || !c.moveToFirst() || !name.equals(c.getString(0)))throw error();
            }
            if(!settings.edit().putString("document",parent.toString()).putString("index",name)
                .putLong("generation",next).putString("path",label).commit())throw error();
        } catch(Exception e){delete(name);throw e;}
        String old=index;index=name;rev=next;
        return old==null || delete(old);
    }
    Library migrate(Uri tree) throws Exception {
        String data=open();
        Uri base=DocumentsContract.buildDocumentUriUsingTree(tree,DocumentsContract.getTreeDocumentId(tree));
        String name="ClipNest-"+System.currentTimeMillis();
        Library dest=new Library(ctx,settings);
        dest.parent=DocumentsContract.createDocument(ctx.getContentResolver(),base,Document.MIME_TYPE_DIR,name);
        if(dest.parent==null)throw error();
        dest.label=DocumentsContract.getTreeDocumentId(tree)+"/"+name;
        JSONArray records=new JSONObject(data).getJSONArray("items");
        for(int i=0;i<records.length();i++){
            String img=records.getJSONObject(i).optString("image");
            if(img.isEmpty())continue;
            for(boolean thumb:new boolean[]{false,true}){
                String filename=imageName(img,thumb);
                long length;
                try(InputStream in=read(filename);OutputStream out=dest.create(filename)){length=copy(in,out);}
                try(InputStream in=dest.read(filename)){if(length!=copy(in,null))throw error();}
            }
        }
        dest.save(data);
        return dest;
    }
    private static String uid(){return UUID.randomUUID().toString().replace("-","");}
    private static String imageName(String file,boolean thumb) throws IOException {
        if(!file.matches("[a-f0-9]{32}\\.png"))throw new IOException("图片名称无效");
        return (thumb?"thumb-":"")+file;
    }
    InputStream photo(String file,boolean thumb) throws IOException {return read(imageName(file,thumb));}
    boolean removePhoto(String file) throws IOException {
        return delete(imageName(file,false)) & delete(imageName(file,true));
    }
    JSONObject importPhoto(Uri uri,long at) throws Exception {
        if(uri==null || !"content".equals(uri.getScheme()) || uri.getAuthority()==null)
            throw new IOException("请选择可读取的照片");
        ImageDecoder.Source src=ImageDecoder.createSource(ctx.getContentResolver(),uri);
        Bitmap image=ImageDecoder.decodeBitmap(src,(d,info,s)->{
            int w=info.getSize().getWidth(),h=info.getSize().getHeight();
            double scale=Math.min(1,Math.sqrt(12000000.0/((long)w*h)));
            if(scale<1)d.setTargetSize(Math.max(1,(int)(w*scale)),Math.max(1,(int)(h*scale)));
            d.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
            d.setMemorySizePolicy(ImageDecoder.MEMORY_POLICY_LOW_RAM);
        });
        String file=uid()+".png";
        int w=image.getWidth(),h=image.getHeight();
        double scale=Math.min(1,300.0/Math.max(w,h));
        try {
            try(OutputStream out=create(file)){if(!image.compress(Bitmap.CompressFormat.PNG,100,out))throw error();}
            Bitmap thumb=Bitmap.createScaledBitmap(image,Math.max(1,(int)(w*scale)),Math.max(1,(int)(h*scale)),true);
            try(OutputStream out=create("thumb-"+file)){if(!thumb.compress(Bitmap.CompressFormat.PNG,100,out))throw error();}
            finally{if(thumb!=image)thumb.recycle();}
        } catch(Exception e){removePhoto(file);throw e;}
        finally {image.recycle();}
        return new JSONObject().put("image",file).put("at",at).put("w",w).put("h",h);
    }
    void exportTo(OutputStream target,JSONObject data) throws Exception {
        try(ZipOutputStream out=new ZipOutputStream(new BufferedOutputStream(target))){
            for(String field:new String[]{"plain","manifest"}){
                boolean plain="plain".equals(field);
                out.putNextEntry(new ZipEntry(plain?"records.txt":"records.json"));
                if(plain)out.write(new byte[]{(byte)239,(byte)187,(byte)191});
                out.write(data.getString(field).getBytes(StandardCharsets.UTF_8));out.closeEntry();
            }
            JSONArray images=data.getJSONArray("images");
            for(int i=0;i<images.length();i++){
                String file=images.getString(i);
                try(InputStream in=photo(file,false)){
                    out.putNextEntry(new ZipEntry("photos/"+file));copy(in,out);out.closeEntry();
                }
            }
        }
    }
    static long copy(InputStream input,OutputStream out) throws IOException {
        byte[] buffer=new byte[32768];long size=0;int n;
        while((n=input.read(buffer))!=-1){if(out!=null)out.write(buffer,0,n);size+=n;}
        return size;
    }
    static String text(InputStream input) throws IOException {
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        copy(input,out);return out.toString("UTF-8");
    }
}
