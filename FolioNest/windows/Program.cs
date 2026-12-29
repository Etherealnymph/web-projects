using System;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Reflection;
using System.Collections.Generic;
using System.Text;
using System.IO.Compression;
using System.Drawing;
using System.Diagnostics;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Win32;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using Map=System.Collections.Generic.Dictionary<string,object>;

internal static class Program {
    internal const string AppName="FolioNest";
    static void Init(){
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        ServicePointManager.SecurityProtocol|=SecurityProtocolType.Tls12;
    }
    [STAThread] public static void Main(){
        try{
            WebViewRuntime.Register();Init();
            var data=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Etherealnymph",AppName);
            var docs=Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
            if(String.IsNullOrWhiteSpace(docs))throw new IOException("找不到用户文档目录。");
            using(var window=new Reader(data,Path.Combine(docs,AppName),false))Application.Run(window);
        }catch(Exception ex){MessageBox.Show("无法打开书库。\n"+ex.Message,AppName,MessageBoxButtons.OK,MessageBoxIcon.Warning);}
    }
#if TESTS
    internal static int Verify(string folder){
        Init();
        using(var window=new Reader(Path.Combine(folder,"WebUser"),Path.Combine(folder,"书库"),true)){
            Application.Run(window);
            return window.Code;
        }
    }
#endif
    internal static string Bundle(string data){
        var dest=Path.Combine(data,"Site",BuildInfo.Bundle);
        Directory.CreateDirectory(dest);
        using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream("site.zip"))
        using(var zip=new ZipArchive(s,ZipArchiveMode.Read)){
            foreach(var item in zip.Entries){
                var target=Path.GetFullPath(Path.Combine(dest,item.FullName));
                if(!target.StartsWith(dest+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase))
                    throw new IOException("资源路径无效。");
                Directory.CreateDirectory(Path.GetDirectoryName(target));
                using(var file=item.Open())
                using(var content=new MemoryStream()){
                    file.CopyTo(content);var bytes=content.ToArray();
                    if(File.Exists(target)&&File.ReadAllBytes(target).SequenceEqual(bytes))continue;
                    Library.WriteFile(target,bytes);
                }
            }
        }
        return dest;
    }
}

internal sealed class Reader:Form {
    const string Origin="https://folionest.local/";
    const string TransferOrigin="https://books.folionest.local/";
    const string Home=Origin+"index.html";
    readonly WebView2 view=new WebView2();
    readonly Library library;
    readonly string data;
    readonly bool test;
    bool ready=false,allowClose=false,leaving=false;
    string saved;
    readonly Dictionary<int,CancellationTokenSource> jobs=new Dictionary<int,CancellationTokenSource>();
    internal int Code=1;
    internal Reader(string data,string root,bool test){
        this.test=test;this.data=data;
        Directory.CreateDirectory(data);
        WebViewRuntime.Prepare(data);
        library=new Library(root);
        Text="FolioNest";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        var rect=Screen.FromPoint(Cursor.Position).WorkingArea;
        StartPosition=FormStartPosition.Manual;
        double dpi;using(var g=Graphics.FromHwnd(IntPtr.Zero))dpi=g.DpiX/96d;
        MinimumSize=new Size(Math.Min(rect.Width,(int)(450*dpi)),Math.Min(rect.Height,(int)(420*dpi)));
        saved=Path.Combine(data,"window.json");
        string mode="system";int width=0;
        try{
            var settings=Library.Json().Deserialize<Map>(File.ReadAllText(saved,Encoding.UTF8));
            mode=Library.Key(settings,"theme");width=Convert.ToInt32(settings["width"]);
        }catch{}
        var dark=mode=="night"||mode=="system"&&Convert.ToInt32(Registry.GetValue(@"HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize","AppsUseLightTheme",1))==0;
        view.DefaultBackgroundColor=BackColor=dark?Color.FromArgb(23,27,32):Color.FromArgb(251,251,249);
        int h=width==900?680:width==1440?900:780;
        var rw=Math.Min(rect.Width,(int)Math.Min((width>0?width:1290)*dpi,rect.Width*(width>0?1:.92)));
        var rh=Math.Min(rect.Height,(int)Math.Min(h*dpi,rect.Height*(width>0?1:.91)));
        Bounds=new Rectangle(rect.Left+(rect.Width-rw)/2,rect.Top+(rect.Height-rh)/2,rw,rh);
        if(test){ShowInTaskbar=false;Location=new Point(-4600,-4600);}
        view.Dock=DockStyle.Fill;
        Controls.Add(view);
        Shown+=delegate{Boot();};
        FormClosing+=delegate(object s,FormClosingEventArgs e){
            if(test||allowClose||!ready||e.CloseReason==CloseReason.WindowsShutDown)return;
            e.Cancel=true;
            if(leaving)return;
            leaving=true;
            view.ExecuteScriptAsync("window.folioExit?window.folioExit().catch(()=>window.folioSaveError?.()):0");
            DelayClose();
        };
        FormClosed+=delegate{foreach(var c in jobs.Values.ToArray())c.Cancel();};
    }
    protected override bool ShowWithoutActivation{get{return test;}}
    async void DelayClose(){
        await Task.Delay(3400);
        if(!IsDisposed&&leaving&&!allowClose){
            if(MessageBox.Show(this,"最后一次保存尚未确认。仍然退出吗？","FolioNest",MessageBoxButtons.YesNo,MessageBoxIcon.Warning,MessageBoxDefaultButton.Button2)==DialogResult.Yes){allowClose=true;Close();}
            else leaving=false;
        }
    }
    static bool InApp(string uri){return uri==Home||uri.StartsWith(Home+"#",StringComparison.Ordinal);}
    async void Boot(){
        try{
            var site=await Task.Run(()=>Program.Bundle(data));
            var environment=await CoreWebView2Environment.CreateAsync(null,Path.Combine(data,"WebView"));
            if(IsDisposed)return;
            await view.EnsureCoreWebView2Async(environment);
            var browser=view.CoreWebView2;
            browser.SetVirtualHostNameToFolderMapping("folionest.local",site,CoreWebView2HostResourceAccessKind.DenyCors);
            browser.Settings.AreHostObjectsAllowed=false;
            browser.Settings.AreDevToolsEnabled=test;
            browser.Settings.IsStatusBarEnabled=false;
            browser.Settings.IsPasswordAutosaveEnabled=false;
            browser.Settings.IsGeneralAutofillEnabled=false;
            browser.Settings.AreDefaultContextMenusEnabled=false;
            browser.Settings.IsZoomControlEnabled=false;
            browser.NavigationStarting+=(s,e)=>{if(!InApp(e.Uri))e.Cancel=true;};
            browser.NewWindowRequested+=(s,e)=>{
                e.Handled=true;
                if(e.IsUserInitiated&&e.Uri==Origin+"public/licenses.txt"){
                    var path=Path.Combine(site,"public","licenses.txt");
                    Process.Start(new ProcessStartInfo(path){UseShellExecute=true});
                }
            };
            browser.LaunchingExternalUriScheme+=(s,e)=>e.Cancel=true;
            browser.PermissionRequested+=(s,e)=>{
                // A local tap may invoke the WebView2 permission prompt for microphone access.
                bool microphone=e.PermissionKind==CoreWebView2PermissionKind.Microphone&&InApp(browser.Source)
                    &&(e.Uri==Origin||InApp(e.Uri));
                e.State=microphone?CoreWebView2PermissionState.Default:CoreWebView2PermissionState.Deny;
            };
            browser.AddWebResourceRequestedFilter(TransferOrigin+"__books/*",CoreWebView2WebResourceContext.All);
            browser.WebResourceRequested+=(s,e)=>{
                const string prefix=TransferOrigin+"__books/";
                if(!e.Request.Uri.StartsWith(prefix,StringComparison.Ordinal)||e.Request.Method!="GET"||!InApp(browser.Source))return;
                if(test)Console.WriteLine("Reading selected book via "+browser.Source);
                Stream stream=null;
                try{stream=library.Read(e.Request.Uri.Substring(prefix.Length));}catch(IOException){}
                e.Response=environment.CreateWebResourceResponse(stream,stream==null?404:200,stream==null?"Missing":"OK",
                    "Access-Control-Allow-Origin: https://folionest.local\r\nContent-Type: application/octet-stream\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff");
            };
            browser.WebMessageReceived+=Dispatch;
            browser.NavigationCompleted+=delegate(object sender,CoreWebView2NavigationCompletedEventArgs e){
                if(e.IsSuccess)ready=true;
                else if(e.WebErrorStatus!=CoreWebView2WebErrorStatus.OperationCanceled)Fail(new IOException("本地阅读界面加载失败。"));
#if TESTS
                if(test&&ready)VerifyUI();
#endif
            };
            browser.Navigate(Home);
        }catch(Exception e){Fail(e);}
    }
    void Fail(Exception ex){
        if(IsDisposed)return;
        if(test)Console.WriteLine(ex);
        else MessageBox.Show(this,"无法加载本地阅读器，请确认已安装 Microsoft Edge WebView2 运行时。\n"+ex.Message,Text,MessageBoxButtons.OK,MessageBoxIcon.Warning);
        allowClose=true;Close();
    }
    static void CheckUrl(string s,bool api){
        Uri uri;
        if(!Uri.TryCreate(s,UriKind.Absolute,out uri)||uri.UserInfo.Length!=0||uri.Host.Length==0||
            (uri.Scheme!="https"&&(api||uri.Scheme!="http"))||s.Contains("\"")||s.Contains("\\")||s.Contains("\r")||s.Contains("\n"))
            throw new IOException("网址无效。");
    }
    static async Task<Map> Chat(Map m,CancellationToken signal){
        string url=Library.Key(m,"endpoint");CheckUrl(url,true);
        using(var client=new HttpClient(new HttpClientHandler{AllowAutoRedirect=false,UseCookies=false})){
            client.Timeout=TimeSpan.FromSeconds(72);client.MaxResponseContentBufferSize=4*1024*1024;
            client.DefaultRequestHeaders.Authorization=new AuthenticationHeaderValue("Bearer",Library.Key(m,"key"));
            using(var body=new StringContent(Library.Key(m,"body"),Encoding.UTF8,"application/json"))
            using(var resp=await client.PostAsync(url,body,signal)){
                if(!resp.IsSuccessStatusCode)throw new IOException("AI 接口返回 HTTP "+(int)resp.StatusCode+"。");
                var json=Library.Json().Deserialize<Map>(await resp.Content.ReadAsStringAsync());
                var choices=(System.Collections.ArrayList)json["choices"];
                var first=(Map)choices[0];var content=Library.Key((Map)first["message"],"content");
                return new Map{{"content",content}};
            }
        }
    }
    internal Map SelectFiles(bool notes){
        using(var dialog=new OpenFileDialog()){
            dialog.Multiselect=!notes;dialog.CheckFileExists=true;dialog.RestoreDirectory=true;
            dialog.Filter=notes?"FolioNest 笔记副本|*.json":"电子书与课件|*.txt;*.md;*.markdown;*.epub;*.pdf;*.doc;*.docx;*.ppt;*.pptx";
            if(dialog.ShowDialog(this)!=DialogResult.OK)return new Map();
            if(notes){
                if(new FileInfo(dialog.FileName).Length>48000000)throw new IOException("笔记副本超过限制。");
                return new Map{{"record",File.ReadAllText(dialog.FileName,Encoding.UTF8)}};
            }
            return new Map{{"files",dialog.FileNames.Select(library.Choose).ToArray()}};
        }
    }
    Map Export(Map m){
        var name=Library.Component(Library.Key(m,"name"));
        using(var dlg=new SaveFileDialog()){
            dlg.FileName=name;dlg.RestoreDirectory=true;dlg.AddExtension=true;
            dlg.DefaultExt=Path.GetExtension(name).TrimStart('.');
            dlg.OverwritePrompt=true;
            if(dlg.ShowDialog(this)!=DialogResult.OK)return new Map();
            var path=Path.GetFullPath(dlg.FileName);
            if(path.StartsWith(library.Root+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase)&&
               (File.Exists(path)||path.EndsWith(".folio.json",StringComparison.OrdinalIgnoreCase)))
                throw new IOException("请在书库以外另存导出文件，以免覆盖书库记录。");
            return library.BeginExport(path);
        }
    }
    async void Dispatch(object sender,CoreWebView2WebMessageReceivedEventArgs e){
        if(IsDisposed||!InApp(e.Source)||!InApp(view.CoreWebView2.Source))return;
        if(e.WebMessageAsJson=="\"ethereal:updates\""){
            if(!test)UpdateLauncher.Open("FolioNest");
            return;
        }
        int id=0;string op="";
        Map ret=new Map();
        try{
            var m=Library.Json().Deserialize<Map>(e.WebMessageAsJson);
            id=Convert.ToInt32(m["id"]);op=Library.Key(m,"op");
            Map value=new Map();
            switch(op){
            case "quit":
                allowClose=true;BeginInvoke(new Action(Close));return;
            case "external":
                var href=Library.Key(m,"url");CheckUrl(href,false);
                if(!test)Process.Start(new ProcessStartInfo(href){UseShellExecute=true});
                break;
            case "appearance":
                var record=Library.Json().Serialize(new Map{{"theme",m["theme"]},{"width",m["width"]}});
                Library.WriteFile(saved,Encoding.UTF8.GetBytes(record));
                view.DefaultBackgroundColor=BackColor=(bool)m["dark"]?Color.FromArgb(23,27,32):Color.FromArgb(251,251,249);
                break;
            case "pick":case "pickNotes":
#if TESTS
                if(test){value=QASelect();break;}
#endif
                value=SelectFiles(op=="pickNotes");break;
            case "beginExport":value=Export(m);break;
            case "chat":
                using(var cts=new CancellationTokenSource()){
                    jobs[id]=cts;
                    try{value=await Chat(m,cts.Token);}finally{jobs.Remove(id);}
                }
                break;
            case "cancel":
                CancellationTokenSource cancel;
                if(jobs.TryGetValue(Convert.ToInt32(m["request"]),out cancel))cancel.Cancel();
                return;
            default:value=await Task.Run(()=>library.Handle(m));break;
            }
            ret["data"]=value;
        }catch(Exception ex){
            if(test)Console.WriteLine(op+" "+ex);
            ret["error"]=op=="chat"&&!(ex is IOException)?"接口未响应或格式不兼容。":ex.Message;
        }
        ret["id"]=id;
        if(!IsDisposed&&view.CoreWebView2!=null&&InApp(view.CoreWebView2.Source)){
            try{view.CoreWebView2.PostWebMessageAsJson(Library.Json().Serialize(ret));}catch(InvalidOperationException){}
        }
    }
#if TESTS
    string qaScan;
    Map QASelect(){
        if(!String.IsNullOrEmpty(qaScan))return new Map{{"files",new[]{library.Choose(qaScan)}}};
        var p=Path.Combine(data,"qa-source.txt");
        File.WriteAllText(p,"第一章 星野\n纸船前进\n\n第二章 山海\n海上的松林。",Encoding.UTF8);
        return new Map{{"files",new[]{library.Choose(p)}}};
    }
    async Task<string> Eval(string expr){return await view.ExecuteScriptAsync(expr);}
    async Task Until(string cond,int max=140){
        for(int i=0;i<max;i++){
            if(await Eval("!!("+cond+")")=="true")return;
            await Task.Delay(90);
        }
        var info=await Eval("document.body.innerText.slice(-420)");
        throw new IOException("Timeout "+cond+" "+info);
    }
    async Task VerifyVoice(){
        // Use the packaged WebView resources, not a mock speech synthesizer.
        view.CoreWebView2.IsMuted=true;
        await Eval(@"(()=>{
          window.qaBuffers=[];
          const start=AudioBufferSourceNode.prototype.start;
          AudioBufferSourceNode.prototype.start=function(at,...rest){
            const b=this.buffer;
            if(b.sampleRate===24000 && b.getChannelData(0).some(s=>Math.abs(s)>.05))
              qaBuffers.push([at,b.duration]);
            return start.call(this,at,...rest);
          };
          Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim()==='设置').click();
        })()");
        await Until("document.querySelector('.voicePreview button')");
        await Eval("document.querySelector('.voicePreview button').click()");
        await Until("qaBuffers.length===3",350);
        await Until("document.querySelector('.voicePreview button')?.innerText.includes('试听语音')",300);
        if(await Eval("qaBuffers.every(([at,d],i)=>d>.4&&(!i||Math.abs(at-qaBuffers[i-1][0]-qaBuffers[i-1][1])<.005))")!="true")
            throw new IOException("Discontinuous local audio: "+await Eval("qaBuffers"));
        Console.WriteLine("PASS packaged Mandarin, English and Mandarin PCM: "+await Eval("qaBuffers"));
        await Eval("Array.from(document.querySelectorAll('.settingsPage button')).find(b=>b.innerText.trim()==='完成').click()");
        await Until("!document.querySelector('.settingsPage')");
    }
    async Task VerifyPdf(){
        var fixture=Path.GetFullPath("build/fixtures/scan-library.pdf");
        if(!File.Exists(fixture))throw new IOException("Run tests/fixtures.py before the UI test.");
        var checksum=Library.Digest(fixture);
        qaScan=Path.Combine(data,"scan-library.pdf");
        File.Copy(fixture,qaScan);
        await Eval("document.querySelector('.readerTop button').click()");
        await Until("document.querySelector('.shelfTop .main')");
        await Eval("document.querySelector('.shelfTop .main').click()");
        await Until("document.querySelector('dialog .actions button')");
        await Eval("document.querySelector('dialog .actions button').click()");
        await Until("document.querySelector('.cardCore[title*=scan-library]')");
        var target=Path.Combine(library.Root,"我的书房","scan-library.pdf");
        if(!File.Exists(target)||File.Exists(qaScan)||checksum!=Library.Digest(target))throw new Exception("PDF move failed");
        await Eval("document.querySelector('.cardCore[title*=scan-library]').click()");
        await Until("document.querySelector('.ocrEntry')");
        await Eval("document.querySelector('.ocrEntry').click()");
        await Until("document.querySelector('.scanFields')");
        await Eval("document.querySelector('.scanBar .btn').click()");
        await Until("document.querySelector('.scanFields textarea').value.includes('Night Garden')",340);
        await Eval("document.querySelector('dialog .actions .main').click()");
        await Until("!document.querySelector('dialog')");
        if(!File.ReadAllText(target+".folio.json").Contains("Night Garden"))throw new Exception("OCR sidecar missing");
        Console.WriteLine("PASS on-device PDF OCR, original digest and sidecar");
        await Eval("document.querySelector('.readerTop button').click()");
        await Until("document.querySelector('.cardCore[title*=scan-library]')");
        await Eval("document.querySelector('.cardCore[title*=scan-library]').closest('article').querySelector('.bookMeta .icon:last-child').click()");
        await Until("document.querySelector('dialog button.warn')");
        await Eval("document.querySelector('dialog button.warn').click()");
        await Until("document.querySelector('dialog .main')?.textContent==='确定移除'");
        await Eval("document.querySelector('dialog .main').click()");
        await Until("!document.querySelector('.cardCore[title*=scan-library]')");
        if(!File.Exists(target)||!File.Exists(target+".folio.json"))throw new Exception("Lost external file");
        var invalid=Path.Combine(library.Root,"我的书房","corrupt.txt");
        File.WriteAllText(invalid,"corrupt example");
        File.WriteAllText(invalid+".folio.json","{\"schema\":1,\"book\":null}");
        await Eval("document.querySelector('.railFoot button').click()");
        await Until("document.querySelector('.settingsPage button.btn.pale')");
        await Eval("Array.from(document.querySelectorAll('.settingsPage button')).find(x=>x.textContent.includes('从目录恢复')).click()");
        await Until("document.querySelector('dialog .warn')&&document.querySelector('.cardCore[title*=scan-library]')");
        await Eval("document.querySelector('dialog header button').click()");
        await Until("!document.querySelector('dialog')");
        await Eval("document.querySelector('.searchBox').click()");
        await Until("document.querySelector('dialog [type=search]')");
        await Eval("(function(){const node=document.querySelector('dialog [type=search]');node.value='Night Garden';node.dispatchEvent(new Event('input',{bubbles:true}));})()");
        await Until("document.querySelector('dialog .hit')?.innerText.includes('scan-library')");
        if(checksum!=Library.Digest(target))throw new Exception("PDF changed");
        Console.WriteLine("PASS restore after shelf removal, corrupt record isolated and OCR index restored");
    }
    async void VerifyUI(){
        try{
            await Until("document.querySelector('.heroActions')&&!document.querySelector('.busy')");
            await VerifyVoice();
            await Eval("document.querySelector('.askBox').click()");
            await Until("document.querySelector('.tip')");
            await Eval("document.querySelector('.tip').click()");
            await Until("document.querySelector('.hitAction button')");
            await Eval("document.querySelector('.hitAction button').click()");
            await Until("(()=>{const e=document.querySelector('.words [data-page=\\\"1\\\"] p'),v=document.querySelector('.leafStage');if(!e||!v)return false;const r=e.getBoundingClientRect(),s=v.getBoundingClientRect();return e.textContent.includes('白雾')&&r.top>=s.top-1&&r.top<s.bottom&&document.querySelector('.jump input')?.value==='2'})()");
            Console.WriteLine("PASS packaged local query opens second page");
            await Eval("document.querySelector('.readerTop button').click()");
            await Until("document.querySelector('.shelfTop .main')");
            await Eval("document.querySelector('.shelfTop .main').click()");
            await Until("document.querySelector('dialog .actions button')");
            await Eval("document.querySelector('dialog .actions button').click()");
            await Until("document.querySelector('.cardTitle strong')?.textContent==='qa-source'");
            var target=Path.Combine(library.Root,"我的书房","qa-source.txt");
            if(!File.Exists(target)||File.Exists(Path.Combine(data,"qa-source.txt")))throw new Exception("Move not complete");
            Console.WriteLine("PASS packaged move, local asset stream and sidecar");
            await Eval("document.querySelector('.cardCore').click()");
            await Until("document.querySelector('.words p')");
            await Eval("document.querySelector('[aria-label=读书笔记]').click()");
            await Until("document.querySelector('.panelScroll textarea')");
            await Eval("(function(){let t=document.querySelector('.panelScroll textarea');t.value='FolioNest QA';t.dispatchEvent(new Event('input',{bubbles:true}))})()");
            await Task.Delay(170);
            await Eval("document.querySelector('.panelScroll .btn.pale').click()");
            await Task.Delay(940);
            if(!File.ReadAllText(target+".notes.md").Contains("FolioNest QA"))throw new Exception("Sidecar missing");
            Console.WriteLine("PASS sidecar reflects note edit");
            await VerifyPdf();
            Code=0;
        }catch(Exception e){Console.WriteLine(e);}finally{Close();}
    }
#endif
}
