package com.etherealnymph.folionest;

import android.content.*;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import android.provider.OpenableColumns;
import android.util.Base64;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.*;
import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;
import java.util.*;

final class Library {
    static final String DIR=Document.MIME_TYPE_DIR;
    static final String JSON=".folio.json", NOTES=".notes.md";
    private final ContentResolver resolver;
    private final SharedPreferences prefs;
    private Uri tree,home;
    private final Map<String,Uri> selected=new HashMap<>(),readable=new HashMap<>(),outputs=new HashMap<>();
    private final Map<String,Ticket> transfers=new HashMap<>();
    private final Map<String,Long> sizes=new HashMap<>();
    static final class Ticket {
        Uri original,copy,parent,oldDir;
        String name,oldName,hash,owner,oldNotes,oldRecord;
        boolean written,inside;
    }
    static JSONObject obj(Object... items)throws Exception {
        JSONObject o=new JSONObject();
        for(int i=0;i<items.length;i+=2)o.put((String)items[i],items[i+1]);
        return o;
    }
    static String key(){return UUID.randomUUID().toString().replace("-","");}
    static String leaf(String name)throws IOException {
        if(name==null||name.isEmpty()||name.length()>202||name.startsWith(".")||name.endsWith(".")||
          name.matches(".*[/\\\\:\\x00-\\x1f<>\"?*|].*")||!name.equals(name.trim()))
            throw new IOException("文件名包含保留符号，请修改后导入。");
        return name;
    }
    Library(Context app){
        resolver=app.getContentResolver();prefs=app.getSharedPreferences("library",Context.MODE_PRIVATE);
        String saved=prefs.getString("tree",null);
        if(saved!=null)tree=Uri.parse(saved);
    }
    synchronized boolean ready(){
        if(tree==null)return false;
        for(UriPermission perm:resolver.getPersistedUriPermissions())
            if(perm.isReadPermission()&&perm.isWritePermission()&&tree.equals(perm.getUri()))return true;
        return false;
    }
    String rootLabel(){
        if(!ready())return "首次写入时选择图书馆所在的设备文件夹";
        String raw=DocumentsContract.getTreeDocumentId(tree);
        return raw.replace("primary:","内部存储 / ")+" / FolioNest";
    }
    synchronized JSONObject grant(Uri uri,int flags)throws Exception{
        if(tree!=null&&!uri.equals(tree))throw new IOException("请重新授权原图书馆目录，以保持书籍路径一致。");
        final int rw=Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
        if((flags&rw)!=rw)throw new IOException("需要此文件夹的读写权限。");
        resolver.takePersistableUriPermission(uri,rw);
        tree=uri;home=null;
        try{base();}catch(Exception ex){
            tree=null;home=null;resolver.releasePersistableUriPermission(uri,rw);throw ex;
        }
        prefs.edit().putString("tree",uri.toString()).apply();
        return info();
    }
    JSONObject info()throws Exception{return obj("root",rootLabel(),"ready",ready());}
    private static final class Entry {
        final String name;
        final Uri uri;
        final boolean dir;
        Entry(String n,Uri u,boolean d){name=n;uri=u;dir=d;}
    }
    private List<Entry> children(Uri dir)throws Exception{
        Uri query=DocumentsContract.buildChildDocumentsUriUsingTree(tree,DocumentsContract.getDocumentId(dir));
        ArrayList<Entry> list=new ArrayList<>();
        try(Cursor c=resolver.query(query,new String[]{Document.COLUMN_DOCUMENT_ID,Document.COLUMN_DISPLAY_NAME,Document.COLUMN_MIME_TYPE},null,null,null)){
            if(c==null)throw new IOException("无法读取目录，请检查文件夹授权。");
            while(c.moveToNext())list.add(new Entry(c.getString(1),DocumentsContract.buildDocumentUriUsingTree(tree,c.getString(0)),DIR.equals(c.getString(2))));
        }
        return list;
    }
    private Uri child(Uri dir,String name)throws Exception{
        for(Entry item:children(dir))if(name.equals(item.name))return item.uri;
        return null;
    }
    private JSONObject stat(Uri uri)throws Exception{
        try(Cursor c=resolver.query(uri,new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE},null,null,null)){
            if(c==null||!c.moveToFirst())throw new IOException("所选文件无法读取。");
            return obj("name",leaf(c.getString(0)),"size",c.isNull(1)?-1L:c.getLong(1));
        }
    }
    private Uri create(Uri parent,String type,String name)throws Exception{
        Uri child=DocumentsContract.createDocument(resolver,parent,type,leaf(name));
        if(child==null)throw new IOException("目录不可写，请检查剩余空间或授权。");
        return child;
    }
    private Uri base()throws Exception{
        if(!ready())throw new IOException("请先在设置里授权图书馆目录。");
        if(home==null){
            Uri top=DocumentsContract.buildDocumentUriUsingTree(tree,DocumentsContract.getTreeDocumentId(tree));
            home=child(top,"FolioNest");
            if(home==null)home=create(top,DIR,"FolioNest");
        }
        return home;
    }
    private Uri folder(String path,boolean make)throws Exception{
        Uri at=base();String[] parts=path.split("/",-1);
        if(parts.length>10)throw new IOException("目录层级太深。");
        for(String s:parts){
            Uri next=child(at,leaf(s));
            if(next==null&&make)next=create(at,DIR,s);
            if(next==null)throw new IOException("书籍目录不存在。");
            at=next;
        }
        return at;
    }
    private String available(Uri parent,String name)throws Exception{
        leaf(name);
        int dot=name.lastIndexOf(".");
        if(dot<=0)throw new IOException("缺少扩展名。");
        HashSet<String> names=new HashSet<>();
        for(Entry e:children(parent))names.add(e.name.toLowerCase(Locale.ROOT));
        for(int n=1;n<10000;n++){
            String candidate=n==1?name:name.substring(0,dot)+" ("+n+")"+name.substring(dot);
            String low=candidate.toLowerCase(Locale.ROOT);
            if(!names.contains(low)&&!names.contains(low+JSON)&&!names.contains(low+NOTES))return candidate;
        }
        throw new IOException("文件重复过多。");
    }
    private static String hex(byte[] bytes){
        final char[] alphabet="0123456789abcdef".toCharArray();
        StringBuilder b=new StringBuilder();
        for(byte v:bytes)b.append(alphabet[(v&255)>>>4]).append(alphabet[v&15]);
        return b.toString();
    }
    private String transfer(InputStream input,OutputStream output)throws Exception{
        MessageDigest hash=MessageDigest.getInstance("SHA-256");
        int n;long length=0;byte[] block=new byte[65536];
        if(input==null)throw new IOException("读取设备文件失败。");
        while((n=input.read(block))!=-1){
            length+=n;
            if(length>320L*1024*1024)throw new IOException("文件超过支持的大小。");
            hash.update(block,0,n);if(output!=null)output.write(block,0,n);
        }
        if(! (length>0))throw new IOException("不能导入空文件。");
        if(output!=null)output.flush();
        return hex(hash.digest());
    }
    private String hash(Uri file)throws Exception{
        if(file==null)return "";
        try(InputStream in=resolver.openInputStream(file)){return transfer(in,null);}
    }
    String text(Uri u)throws Exception{
        try(InputStream in=resolver.openInputStream(u);ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] bytes=new byte[32768];int n;
            if(in==null)throw new IOException("找不到笔记。");
            while((n=in.read(bytes))!=-1){
                if(n+out.size()>48000000)throw new IOException("笔记副本超过 48 MB。");
                out.write(bytes,0,n);
            }
            return new String(out.toByteArray(),StandardCharsets.UTF_8);
        }
    }
    private void write(Uri uri,String data)throws Exception{
        byte[] bytes=data.getBytes(StandardCharsets.UTF_8);
        try(OutputStream out=resolver.openOutputStream(uri,"wt")){
            if(out==null)throw new IOException("此目录暂时无法写入。");
            out.write(bytes);out.flush();
        }
        if(!hex(MessageDigest.getInstance("SHA-256").digest(bytes)).equals(hash(uri)))
            throw new IOException("写入校验失败，原件保留。");
    }
    private boolean owns(Uri folder,String name,String id)throws Exception{
        Uri u=child(folder,name+JSON);
        return u!=null&&id.equals(new JSONObject(text(u)).getJSONObject("book").optString("id"));
    }
    private void replace(Uri parent,String name,String source)throws Exception{
        Uri old=child(parent,name);
        if(old==null){
            Uri made=create(parent,"application/octet-stream",name);
            if(!name.equals(stat(made).getString("name")))throw new IOException("所选文件服务不能保留笔记的文件名。");
            write(made,source);return;
        }
        String existing=text(old);
        if(existing.equals(source))return;
        // Keep a verified previous copy until the provider confirms the new bytes.
        Uri backup=create(parent,"application/octet-stream","FolioNest-"+key()+".backup");
        write(backup,existing);
        try{
            write(old,source);
        }catch(Exception failed){
            try{write(old,existing);}catch(Exception ignore){}
            throw failed;
        }
        try{DocumentsContract.deleteDocument(resolver,backup);}catch(Exception ignore){}
    }
    synchronized JSONObject choose(Uri file)throws Exception{
        if(!"content".equals(file.getScheme()))throw new IOException("请选择文档提供方的文件。");
        String token=key();JSONObject meta=stat(file);selected.put(token,file);
        return meta.put("token",token);
    }
    synchronized InputStream read(String key)throws Exception{
        Uri file=readable.remove(key);return file==null?null:resolver.openInputStream(file);
    }
    private JSONObject stage(JSONObject m,boolean moving)throws Exception{
        Ticket t=new Ticket();
        if(moving){
            t.oldDir=folder(m.getString("folder"),false);t.oldName=leaf(m.getString("name"));
            t.owner=m.getString("idBook");
            if(!owns(t.oldDir,t.oldName,t.owner))throw new IOException("原书记录不一致，已停止移动。");
            t.original=child(t.oldDir,t.oldName);
            t.oldRecord=hash(child(t.oldDir,t.oldName+JSON));
            t.oldNotes=hash(child(t.oldDir,t.oldName+NOTES));
        }else t.original=selected.remove(m.getString("token"));
        if(t.original==null)throw new IOException("文件选择已过期，请重新选择。");
        String source=stat(t.original).getString("name");
        t.parent=folder(m.getString(moving?"to":"folder"),true);
        if(!moving&&Objects.equals(t.original.getAuthority(),home.getAuthority())){
            try{
                String path=DocumentsContract.getDocumentId(t.original),root=DocumentsContract.getDocumentId(home);
                t.inside=path.startsWith(root+"/");
            }catch(Exception ignore){t.inside=true;}
        }
        String desired=available(t.parent,source);
        t.copy=create(t.parent,"application/octet-stream",desired);
        try{
            try(InputStream from=resolver.openInputStream(t.original);OutputStream to=resolver.openOutputStream(t.copy,"wt")){
                if(to==null)throw new IOException("无法创建副本。");
                t.hash=transfer(from,to);
            }
            if(!hash(t.copy).equals(t.hash))throw new IOException("副本校验不通过。");
            JSONObject meta=stat(t.copy);
            t.name=meta.getString("name");
            if(!desired.equals(t.name))throw new IOException("此文件服务不允许保留扩展名，请选择本机文档目录。");
            String token=key();transfers.put(token,t);readable.put(token,t.copy);
            return meta.put("token",token).put("hash",t.hash);
        }catch(Exception e){
            try{DocumentsContract.deleteDocument(resolver,t.copy);}catch(Exception ignored){}
            throw e;
        }
    }
    private void record(JSONObject m)throws Exception{
        String folder=m.getString("folder"),name=leaf(m.getString("name")),id=m.getString("idBook");
        Uri parent=folder(folder,false),file=child(parent,name);
        JSONObject item=new JSONObject(m.getString("record")).getJSONObject("book");
        if(file==null||!id.equals(item.getString("id"))||!folder.equals(item.getString("folder"))||!name.equals(item.getString("name")))
            throw new IOException("目录已变化，笔记副本没有覆盖其他文件。");
        if((child(parent,name+JSON)!=null||child(parent,name+NOTES)!=null)&&!owns(parent,name,id))
            throw new IOException("笔记副本与原书不匹配。");
        replace(parent,name+JSON,m.getString("record"));replace(parent,name+NOTES,m.getString("memo"));
        for(Ticket t:transfers.values())if(t.copy.equals(file)){
            if(t.owner!=null&&!t.owner.equals(id))throw new IOException("书籍身份不一致。");
            t.written=true;t.owner=id;
        }
    }
    private JSONObject finish(JSONObject m,boolean discard)throws Exception{
        String token=m.getString("token");Ticket t=transfers.remove(token);readable.remove(token);
        if(t==null)throw new IOException("已处理此导入。");
        if(discard){
            if(!t.written&&child(t.parent,t.name+JSON)==null&&hash(t.copy).equals(t.hash))
                DocumentsContract.deleteDocument(resolver,t.copy);
            return obj("moved",false);
        }
        if(!m.optBoolean("remove"))return obj("moved",false);
        if(!t.written||!m.optString("hash").equals(t.hash)||!owns(t.parent,t.name,t.owner))
            throw new IOException("书库记录未完成，原件保留。");
        if(t.inside)return obj("moved",false,"reason","文件已在书库中，原件保留。");
        final String warning="目标已校验。原文件有变化或没有移除权限，已保留原件。";
        try{
            if(!hash(t.copy).equals(t.hash)||!hash(t.original).equals(t.hash))return obj("moved",false,"reason",warning);
            if(!DocumentsContract.deleteDocument(resolver,t.original))return obj("moved",false,"reason",warning);
        }catch(Exception denied){return obj("moved",false,"reason",warning);}
        if(t.oldDir!=null)try{
            Uri oldMemo=child(t.oldDir,t.oldName+NOTES),oldRecord=child(t.oldDir,t.oldName+JSON);
            if(oldMemo!=null&&hash(oldMemo).equals(t.oldNotes))DocumentsContract.deleteDocument(resolver,oldMemo);
            if(oldRecord!=null&&hash(oldRecord).equals(t.oldRecord))DocumentsContract.deleteDocument(resolver,oldRecord);
        }catch(Exception ignored){}
        return obj("moved",true);
    }
    private void collect(JSONArray records,Uri dir,String relative,int depth)throws Exception{
        if(depth>10)return;
        for(Entry entry:children(dir)){
            if(entry.name.startsWith("."))continue;
            if(entry.dir)collect(records,entry.uri,relative.isEmpty()?entry.name:relative+"/"+entry.name,depth+1);
            else if(entry.name.endsWith(JSON)&&!relative.isEmpty())
                records.put(obj("folder",relative,"name",entry.name.substring(0,entry.name.length()-JSON.length())));
        }
    }
    synchronized JSONObject output(Uri uri)throws Exception{
        String id=key();outputs.put(id,uri);sizes.put(id,0L);return obj("token",id);
    }
    private void append(JSONObject m)throws Exception{
        String id=m.getString("token");Uri dest=outputs.get(id);if(dest==null)throw new IOException("无法找到导出目标。");
        byte[] bytes=Base64.decode(m.getString("data"),Base64.DEFAULT);
        try(OutputStream out=resolver.openOutputStream(dest,sizes.get(id)==0L?"wt":"wa")){
            if(out==null)throw new IOException("无法导出。");
            out.write(bytes);out.flush();sizes.put(id,sizes.get(id)+bytes.length);
        }
    }
    synchronized JSONObject handle(JSONObject m)throws Exception{
        String op=m.getString("op"),folder=m.optString("folder"),name=m.optString("name");
        switch(op){
          case "info":return info();
          case "folder":folder(folder,true);break;
          case "stage":case "relocate":return stage(m,op.equals("relocate"));
          case "board":{
              if(!name.endsWith(".board"))throw new IOException("白板名称不正确。");
              Uri parent=folder(folder,true),target=create(parent,"application/octet-stream",available(parent,name));
              write(target,"FolioNest / Board / 1\n"+m.getString("idBook"));
              return obj("name",stat(target).getString("name"),"hash",hash(target));
          }
          case "write":record(m);break;
          case "finish":case "discard":return finish(m,op.equals("discard"));
          case "locate":{
              String token=key();Uri file=child(folder(folder,false),leaf(name));
              if(file==null)throw new IOException("书籍文件已移动。");
              readable.put(token,file);return obj("token",token);
          }
          case "list":{
              JSONArray result=new JSONArray();collect(result,base(),"",0);return obj("records",result);
          }
          case "readRecord":return obj("record",text(child(folder(folder,false),leaf(name)+JSON)));
          case "appendExport":append(m);break;
          case "finishExport":case "abortExport":{
              String id=m.getString("token");Uri dest=outputs.remove(id);Long size=sizes.remove(id);
              if(op.equals("finishExport")){
                  if(dest==null||size==null||size!=m.getLong("size"))throw new IOException("导出内容不完整。");
                  long finalSize=stat(dest).optLong("size",-1);
                  if(finalSize>=0&&finalSize!=size)throw new IOException("此存储提供方不支持分段写入，请改存到本机。");
              }
              break;
          }
          default:throw new IOException("不支持的本地操作。");
        }
        return obj();
    }
}
