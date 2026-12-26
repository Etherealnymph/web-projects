// The executable carries its exact SDK bindings. User browsing data never lives by the EXE.
using System;
using System.IO;
using System.Reflection;
using System.Security.Cryptography;
using System.Collections.Generic;
using System.Runtime.CompilerServices;

internal static class WebViewRuntime {
    static string folder;
    static readonly Dictionary<string,Assembly> loaded=new Dictionary<string,Assembly>();
    static byte[] Resource(string name) {
        using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        using(var b=new MemoryStream()) {
            if(s==null) throw new FileNotFoundException(name);
            s.CopyTo(b);return b.ToArray();
        }
    }
    static string Hash(byte[] data) {
        using(var sha=SHA256.Create())return BitConverter.ToString(sha.ComputeHash(data)).Replace("-","");
    }
    internal static void Register(){
        AppDomain.CurrentDomain.AssemblyResolve+=(s,args)=>{
            string name=new AssemblyName(args.Name).Name;
            if(name!="Microsoft.Web.WebView2.Core" && name!="Microsoft.Web.WebView2.Wpf" &&
               name!="Microsoft.Web.WebView2.WinForms")return null;
            lock(loaded){
                Assembly lib;
                if(!loaded.TryGetValue(name,out lib))loaded[name]=lib=Assembly.Load(Resource(name+".dll"));
                return lib;
            }
        };
    }
    internal static void Prepare(string appRoot){
        if(folder!=null)return;
        const string file="WebView2Loader.dll";
        byte[] content=Resource(file);
        string digest=Hash(content);
        string dir=Path.Combine(appRoot,"Runtime",digest.Substring(0,16));
        Directory.CreateDirectory(dir);
        var path=Path.Combine(dir,file);
        if(!File.Exists(path)){
            string part=path+"."+Guid.NewGuid().ToString("N")+".part";
            try{
                File.WriteAllBytes(part,content);
                try{File.Move(part,path);}catch(IOException){if(!File.Exists(path))throw;}
            }finally{if(File.Exists(part))File.Delete(part);}
        }
        if(Hash(File.ReadAllBytes(path))!=digest)throw new InvalidDataException(file);
        UseLoader(dir);
        folder=dir;
    }
    [MethodImpl(MethodImplOptions.NoInlining)]
    static void UseLoader(string dir){
        Microsoft.Web.WebView2.Core.CoreWebView2Environment.SetLoaderDllFolderPath(dir);
    }
}
