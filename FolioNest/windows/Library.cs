using System;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using System.Text.RegularExpressions;

using Map = System.Collections.Generic.Dictionary<string,object>;

internal sealed class Library {
    internal static JavaScriptSerializer Json(){return new JavaScriptSerializer{MaxJsonLength=64000000,RecursionLimit=70};}
    internal static string Key(Map m,string key) {
        object v;return m.TryGetValue(key,out v)&&v!=null?Convert.ToString(v):"";
    }
    internal static string NewId(){return Guid.NewGuid().ToString("N");}
    static readonly Encoding Utf8=new UTF8Encoding(false);
    internal readonly string Root;
    sealed class Transfer{
        internal string From,Path,Hash,Owner,PreviousRecord,PreviousMemo;
        internal bool Relocation;
        internal bool Written;
    }
    internal sealed class Export {internal string Path,Temp;internal long Expected=-1;}
    static readonly string[] exts={".txt",".md",".markdown",".pdf",".epub",".docx",".doc",".ppt",".pptx"};
    readonly Dictionary<string,string> sources=new Dictionary<string,string>();
    readonly Dictionary<string,Transfer> pending=new Dictionary<string,Transfer>();
    readonly Dictionary<string,string> reads=new Dictionary<string,string>();
    readonly Dictionary<string,Export> exports=new Dictionary<string,Export>();
    readonly object gate=new object();
    internal Library(string path){
        if(String.IsNullOrWhiteSpace(path))throw new IOException("用户文档目录不可用。");
        Root=Path.GetFullPath(path);
        Directory.CreateDirectory(Root);CheckReal(Root);
    }
    static void CheckReal(string p){
        if((File.GetAttributes(p)&FileAttributes.ReparsePoint)!=0)throw new IOException("目录中包含链接，已停止以保护文件。");
    }
    internal static string Component(string input){
        if(input.Length<1||input.Length>188||input.IndexOfAny(Path.GetInvalidFileNameChars())>=0||
            input.StartsWith(".")||input.EndsWith(".")||input.EndsWith(" ")||Regex.IsMatch(input,@"^(CON|AUX|NUL|PRN|LPT\d|COM\d)(\.|$)",RegexOptions.IgnoreCase))
          throw new IOException("文件名无效或路径太长。");
        return input;
    }
    string Folder(string dir,bool make){
        var parts=dir.Split('/');
        if(parts.Length>10)throw new IOException("文件夹层数超过限制。");
        var path=Root;CheckReal(path);
        foreach(string part in parts){
            path=Path.Combine(path,Component(part));
            if(make&&!Directory.Exists(path))Directory.CreateDirectory(path);
            CheckReal(path);
        }
        return path;
    }
    string Target(string dir,string name){
        string path=Path.Combine(Folder(dir,false),Component(name));
        if(File.Exists(path))CheckReal(path);
        return path;
    }
    static string Digest(Stream s) {
        using(var sha=SHA256.Create())return BitConverter.ToString(sha.ComputeHash(s)).Replace("-","").ToLowerInvariant();
    }
    internal static string Digest(string file){
        CheckReal(file);using(var stream=new FileStream(file,FileMode.Open,FileAccess.Read,FileShare.Read))return Digest(stream);
    }
    internal static void WriteFile(string file,byte[] bytes){
        string tmp=file+"."+NewId()+".part";
        try{
            using(var output=new FileStream(tmp,FileMode.CreateNew,FileAccess.Write,FileShare.None)){output.Write(bytes,0,bytes.Length);output.Flush(true);}
            if(File.Exists(file)){
                CheckReal(file);File.Replace(tmp,file,null,true);
            }else File.Move(tmp,file);
        }finally{if(File.Exists(tmp))File.Delete(tmp);}
    }
    static string Available(string dir,string name){
        var ext=Path.GetExtension(name);
        if(ext.Length==0)throw new IOException("请使用带后缀的文件名。");
        for(int i=0;i<10000;i++){
            string n=i==0?name:Path.GetFileNameWithoutExtension(name)+" ("+(i+1)+")"+ext;
            var path=Path.Combine(dir,Component(n));
            if(path.Length>209)throw new IOException("库内的完整路径过长。请缩短文件名或移动到较浅的目录。");
            if(!File.Exists(path)&&!Directory.Exists(path)&&!File.Exists(path+".folio.json")&&!File.Exists(path+".notes.md"))return path;
        }
        throw new IOException("重名文件过多。");
    }
    internal Map Choose(string file){
        string ext=Path.GetExtension(file).ToLowerInvariant();
        if(!exts.Contains(ext))throw new IOException("不支持的书籍格式。");
        var item=new FileInfo(file);
        if(!item.Exists)throw new IOException("文件已无法访问。");
        CheckReal(item.FullName);
        var key=NewId();
        lock(gate){sources[key]=item.FullName;}
        return new Map{{"name",item.Name},{"token",key},{"size",item.Length}};
    }
    static bool Owned(string path,string id){
        if(String.IsNullOrEmpty(id)||!File.Exists(path+".folio.json"))return false;
        try{
            CheckReal(path+".folio.json");
            var obj=Json().Deserialize<Map>(File.ReadAllText(path+".folio.json",Utf8));
            return Key((Map)obj["book"],"id")==id;
        }catch{return false;}
    }
    Map Stage(Map m,bool relocate){
        var to=Key(m,relocate?"to":"folder");string src,owner=Key(m,"idBook");
        if(relocate){
            src=Target(Key(m,"folder"),Key(m,"name"));
            if(!Owned(src,owner))throw new IOException("这本书的记录与目录不匹配。");
        }else{
            var token=Key(m,"token");
            if(!sources.TryGetValue(token,out src))throw new IOException("文件选择已过期，请重新选择。");
            sources.Remove(token);
        }
        CheckReal(src);
        var destination=Available(Folder(to,true),Path.GetFileName(src));
        var tmp=destination+"."+NewId()+".part";
        string digest;
        long length;
        try{
            using(var input=new FileStream(src,FileMode.Open,FileAccess.Read,FileShare.Read)){
                length=input.Length;
                if(length==0||length>320L*1024*1024)throw new IOException("空文件或文件过大。");
                using(var output=new FileStream(tmp,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
                    input.CopyTo(output,131072);output.Flush(true);
                }
                input.Position=0;digest=Digest(input);
            }
            if(length!=new FileInfo(tmp).Length||Digest(tmp)!=digest)throw new IOException("目标校验失败，原件保留。");
            File.Move(tmp,destination);
        }finally{if(File.Exists(tmp))File.Delete(tmp);}
        var ticket=NewId();
        pending[ticket]=new Transfer{From=src,Path=destination,Hash=digest,Owner=relocate?owner:"",Relocation=relocate,
            PreviousRecord=relocate?Digest(src+".folio.json"):"",
            PreviousMemo=relocate&&File.Exists(src+".notes.md")?Digest(src+".notes.md"):""};
        reads[ticket]=destination;
        return new Map{{"token",ticket},{"size",length},{"hash",digest},{"name",Path.GetFileName(destination)}};
    }
    internal Stream Read(string token){
        lock(gate){
            string path;
            if(!reads.TryGetValue(token,out path))return null;
            reads.Remove(token);CheckReal(path);
            return new FileStream(path,FileMode.Open,FileAccess.Read,FileShare.Read);
        }
    }
    // The browser never chooses the source path. Only a verified, recorded import can
    // consume an opaque, single-use ticket issued by the native file picker.
    Map Finish(Map m,bool discard){
        var token=Key(m,"token");Transfer t;
        if(!pending.TryGetValue(token,out t))throw new IOException("导入任务已结束。");
        pending.Remove(token);reads.Remove(token);
        var result=new Map{{"moved",false}};
        if(discard){
            if(!t.Written&&File.Exists(t.Path)&&!File.Exists(t.Path+".folio.json")&&Digest(t.Path)==t.Hash)
                File.Delete(t.Path);
            return result;
        }
        if(Key(m,"remove")!="True")return result;
        if(!t.Written||Key(m,"hash")!=t.Hash||!Owned(t.Path,t.Owner))throw new IOException("尚未验证目标记录，原件保留。");
        if(t.From.StartsWith(Root+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase)&&!t.Relocation){
            result["reason"]="文件已在图书馆中，未移除原件。";return result;
        }
        try{
            CheckReal(t.Path);CheckReal(t.From);
            using(var copy=new FileStream(t.Path,FileMode.Open,FileAccess.Read,FileShare.Read))
            using(var original=new FileStream(t.From,FileMode.Open,FileAccess.Read,FileShare.Read|FileShare.Delete)){
                if(copy.Length!=original.Length||Digest(copy)!=t.Hash||Digest(original)!=t.Hash)
                    throw new IOException("书籍内容发生变化。");
                File.Delete(t.From);
            }
            result["moved"]=!File.Exists(t.From);
            if((bool)result["moved"]&&t.Relocation&&Owned(t.From,t.Owner)){
                // Only remove our unchanged sidecars when this was a managed transfer.
                var old=t.From+".notes.md";
                if(File.Exists(old)&&Digest(old)==t.PreviousMemo)File.Delete(old);
                if(Digest(t.From+".folio.json")==t.PreviousRecord)File.Delete(t.From+".folio.json");
            }
        }catch(Exception){result["reason"]="文件已变化或没有移除权限。副本已收录，请核对来源目录。";}
        return result;
    }
    static void CheckIntegrity(string path,string owner,string json,string name,string folder){
        if(!File.Exists(path))throw new IOException("书籍文件不可用，请检查当前目录。");
        var data=Json().Deserialize<Map>(json);
        var item=(Map)data["book"];
        if(Key(item,"id")!=owner||Key(item,"name")!=name||Key(item,"folder")!=folder)
            throw new IOException("书目与笔记的来源不一致。");
        if(File.Exists(path+".folio.json")&&!Owned(path,owner))throw new IOException("同名笔记已存在，为保护文件已停止写入。");
        if(File.Exists(path+".notes.md")&&!Owned(path,owner))throw new IOException("目录中已有其他笔记文件。");
    }
    void Record(Map m){
        var folder=Key(m,"folder");var name=Key(m,"name");var owner=Key(m,"idBook");
        var path=Target(folder,name);
        var record=Key(m,"record");var memo=Key(m,"memo");
        CheckIntegrity(path,owner,record,name,folder);
        var bytes=Utf8.GetBytes(record);
        WriteFile(path+".folio.json",bytes);
        WriteFile(path+".notes.md",Utf8.GetBytes(memo));
        if(!File.ReadAllBytes(path+".folio.json").SequenceEqual(bytes))throw new IOException("笔记副本写入验证失败。");
        foreach(var t in pending.Values.Where(v=>v.Path==path)){
            if(!String.IsNullOrEmpty(t.Owner)&&t.Owner!=owner)throw new IOException("禁止更改书目身份。");
            t.Written=true;t.Owner=owner;
        }
    }
    static void Scan(string dir,string name,List<Map> items,int depth){
        if(depth>=10)return;
        try{
            foreach(string f in Directory.EnumerateDirectories(dir)){
                if((File.GetAttributes(f)&FileAttributes.ReparsePoint)!=0)continue;
                var part=Path.GetFileName(f);if(part.StartsWith("."))continue;
                var here=name==""?part:name+"/"+part;
                foreach(var record in Directory.EnumerateFiles(f,"*.folio.json")){
                    if((File.GetAttributes(record)&FileAttributes.ReparsePoint)!=0)continue;
                    var file=Path.GetFileName(record);
                    file=file.Substring(0,file.Length-".folio.json".Length);
                    if(File.Exists(Path.Combine(f,file)))items.Add(new Map{{"folder",here},{"name",file}});
                }
                Scan(f,here,items,depth+1);
            }
        }catch(IOException){}catch(UnauthorizedAccessException){}
    }
    internal Map BeginExport(string path){
        var token=NewId();var tmp=Path.Combine(Path.GetDirectoryName(path),".folio-"+token+".part");
        using(File.Open(tmp,FileMode.CreateNew,FileAccess.Write,FileShare.None)){}
        lock(gate){exports[token]=new Export{Temp=tmp,Path=path};}
        return new Map{{"token",token}};
    }
    void Output(string op,Map m){
        string token=Key(m,"token");
        Export job;
        if(!exports.TryGetValue(token,out job))throw new IOException("导出会话已结束。");
        CheckReal(job.Temp);
        if(op=="appendExport"){
            var bytes=Convert.FromBase64String(Key(m,"data"));
            using(var f=File.Open(job.Temp,FileMode.Append,FileAccess.Write,FileShare.None)){f.Write(bytes,0,bytes.Length);}
            return;
        }
        exports.Remove(token);
        try{
            if(op=="abortExport")return;
            if(new FileInfo(job.Temp).Length!=Convert.ToInt64(m["size"]))throw new IOException("导出长度不一致。");
            if(File.Exists(job.Path)){CheckReal(job.Path);File.Replace(job.Temp,job.Path,null,true);}
            else File.Move(job.Temp,job.Path);
        }finally{if(File.Exists(job.Temp))File.Delete(job.Temp);}
    }
    internal Map Handle(Map m){
        lock(gate){
            var op=Key(m,"op");var dir=Key(m,"folder");var name=Key(m,"name");
            switch(op){
              case "info":return new Map{{"root",Root},{"ready",true}};
              case "folder":Folder(dir,true);break;
              case "stage":case "relocate":return Stage(m,op=="relocate");
              case "board":
                if(!name.EndsWith(".board"))throw new IOException("白板类型无效。");
                var board=Available(Folder(dir,true),name);
                using(var b=new StreamWriter(new FileStream(board,FileMode.CreateNew,FileAccess.Write),Utf8))b.Write("FolioNest / Board / 1\n"+Key(m,"idBook"));
                return new Map{{"name",Path.GetFileName(board)},{"hash",Digest(board)}};
              case "locate":
                var key=NewId();reads[key]=Target(dir,name);return new Map{{"token",key}};
              case "write":Record(m);break;
              case "finish":case "discard":return Finish(m,op=="discard");
              case "list":
                var list=new List<Map>();Scan(Root,"",list,0);return new Map{{"records",list}};
              case "readRecord":
                var path=Target(dir,name)+".folio.json";CheckReal(path);
                if(new FileInfo(path).Length>48000000)throw new IOException("笔记副本过大。");
                return new Map{{"record",File.ReadAllText(path,Utf8)}};
              case "appendExport":case "finishExport":case "abortExport":Output(op,m);break;
              default:throw new IOException("无法识别的文件请求。");
            }
            return new Map();
        }
    }
}
