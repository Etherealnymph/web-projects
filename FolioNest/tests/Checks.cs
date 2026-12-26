using System;
using System.IO;
using System.Text;
using System.Collections.Generic;
using Map=System.Collections.Generic.Dictionary<string,object>;

internal static class Checks {
    static Library lib;
    static void OK(bool result,string check){
        if(!result)throw new Exception("FAILED "+check);
        Console.WriteLine("PASS "+check);
    }
    static string Tmp;
    static string Source(string name,string text){
        var path=Path.Combine(Tmp,name);
        File.WriteAllText(path,text,new UTF8Encoding(false));return path;
    }
    static Map Act(string op,params object[] args){
        var m=new Map{{"op",op}};
        for(int i=0;i<args.Length;i+=2)m[(string)args[i]]=args[i+1];
        return lib.Handle(m);
    }
    const string Folder="定理/物理";
    static Map Import(string p){
        var meta=lib.Choose(p);
        return Act("stage","folder",Folder,"token",meta["token"]);
    }
    static Map Save(Map ticket,string folder=Folder){
        var book=new Map{{"id","d71e0563540f4a8fa27c4f9c8c5d9249"},{"folder",folder},{"name",ticket["name"]},{"hash",ticket["hash"]}};
        var data=new Map{{"schema",1},{"book",book},{"notes",new Map()}};
        return Act("write","idBook",book["id"],"folder",folder,"name",book["name"],"record",Library.Json().Serialize(data),"memo","笔记修改");
    }
    static bool End(Map t,bool remove=true){
        return (bool)Act("finish","token",t["token"],"remove",remove,"hash",t["hash"])["moved"];
    }
    [STAThread] public static int Main(string[] args){
        try{
            WebViewRuntime.Register();
            Tmp=Path.GetFullPath(Path.Combine("build","tests",Library.NewId()));
            Directory.CreateDirectory(Tmp);
            lib=new Library(Path.Combine(Tmp,"书库"));
            if(args.Length==1&&args[0]=="ui")return Program.Verify(Tmp);
            var f=Source("原书.txt","交流电的变化");
            var tmp=Import(f);
            string path=Path.Combine(lib.Root,"定理","物理","原书.txt");
            OK(Library.Digest(path)==Library.Digest(f)&&File.Exists(f),"copy and source both present before commit");
            using(var reader=lib.Read((string)tmp["token"]))OK(reader.Length==new FileInfo(f).Length,"stream by ticket");
            Save(tmp);OK(End(tmp)&&!File.Exists(f)&&File.ReadAllText(path)=="交流电的变化","verified move");
            OK(File.ReadAllText(path+".notes.md")=="笔记修改","sidecar");
            bool failed=false;
            try{End(tmp);}catch(IOException){failed=true;}
            OK(failed,"single-use ticket");
            var original=Source("原书.txt","第二本");var next=Import(original);
            OK((string)next["name"]=="原书 (2).txt","collision-safe naming");
            Save(next);OK(!End(next,false)&&File.Exists(original),"copy only");
            var before=Source("changed.txt","first");
            var stage=Import(before);Save(stage);Source("changed.txt","changed");
            OK(!End(stage)&&File.ReadAllText(before)=="changed","modified source retained");
            var safety=Source("modify.txt","check");stage=Import(safety);Save(stage);
            File.WriteAllText(Path.Combine(lib.Root,"定理","物理","modify.txt"),"modified");
            OK(!End(stage)&&File.ReadAllText(safety)=="check","modified destination retains source");
            var unsaved=Source("failed.txt","draft");stage=Import(unsaved);
            failed=false;try{End(stage);}catch(IOException){failed=true;}
            OK(failed&&File.Exists(unsaved),"no book record protects source");
            var cancel=Source("bad.pdf","no valid pdf");stage=Import(cancel);
            Act("discard","token",stage["token"]);
            OK(File.Exists(cancel)&&!File.Exists(Path.Combine(lib.Root,"定理","物理","bad.pdf")),"decode failure rolls back only our copy");
            failed=false;try{Act("folder","folder","../escape");}catch(IOException){failed=true;}
            OK(failed,"folder validation");
            var relocate=Act("relocate","folder",Folder,"to","另一个图书馆","name","原书.txt","idBook","d71e0563540f4a8fa27c4f9c8c5d9249");
            Save(relocate,"另一个图书馆");OK(End(relocate)&&!File.Exists(path)&&File.Exists(Path.Combine(lib.Root,"另一个图书馆","原书.txt.folio.json")),"move including notes");
            var temp=lib.BeginExport(Path.Combine(Tmp,"输出.md"));
            Act("appendExport","token",temp["token"],"data","MTIz");Act("finishExport","token",temp["token"],"size",3);
            OK(File.ReadAllText(Path.Combine(Tmp,"输出.md"))=="123","export");
            return 0;
        }catch(Exception e){Console.WriteLine(e);return 1;}
    }
}
