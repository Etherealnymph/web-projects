using System;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Win32;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("PocketArcade")]
[assembly: AssemblyProduct("PocketArcade")]
[assembly: AssemblyCompany("Etherealnymph")]
[assembly: AssemblyDescription("离线与在线游戏合集")]
[assembly: AssemblyVersion("2.4.1.0")]
[assembly: AssemblyFileVersion("2.4.1.0")]

internal static class Entry {
    internal static string Home, Bundle;
    internal static bool Test;
    static readonly System.Collections.Generic.Dictionary<string,Assembly> Libraries = new System.Collections.Generic.Dictionary<string,Assembly>();
    internal static void Fail(Exception e) {
        Environment.ExitCode = 1;
        if (Test) File.WriteAllText(Path.Combine(Home,"failure.txt"), e.ToString());
        else MessageBox.Show("无法打开游戏。请检查磁盘空间及 Microsoft Edge WebView2 运行时。\n\n" + e.Message,
                            "PocketArcade",MessageBoxButtons.OK,MessageBoxIcon.Warning);
    }
    [STAThread]
    private static void Main(string[] args) {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Test = args.Length == 1 && args[0] == "--self-test";
        Home = Test ? Path.GetFullPath(Path.Combine("build","windows-test")) :
              Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"PocketArcade");
        try {
            Directory.CreateDirectory(Home);
            Extract();
            AppDomain.CurrentDomain.AssemblyResolve += delegate(object sender,ResolveEventArgs a) {
                string name = new AssemblyName(a.Name).Name;
                Assembly dll;
                if(Libraries.TryGetValue(name,out dll)) return dll;
                return null;
            };
            Run();
        } catch(Exception ex){ Fail(ex); }
    }
    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    private static void Run(){ Application.Run(new ArcadeWindow()); }
    private static void Extract(){
        using (var input=Assembly.GetExecutingAssembly().GetManifestResourceStream("games.zip"))
        using (var sha=SHA256.Create()){
            var revision=BitConverter.ToString(sha.ComputeHash(input),0,10).Replace("-","");
            Bundle=Path.Combine(Home,"runtime",revision);
            input.Position=0;
            using(var archive=new ZipArchive(input,ZipArchiveMode.Read)){
                foreach(var entry in archive.Entries){
                    if(entry.Name.Length==0) continue;
                    string target=Path.GetFullPath(Path.Combine(Bundle,entry.FullName));
                    if(!target.StartsWith(Bundle+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase)) throw new InvalidDataException();
                    using(var ms=new MemoryStream()){
                        using(var file=entry.Open())file.CopyTo(ms);
                        byte[] data=ms.ToArray();
                        if(entry.Name=="Microsoft.Web.WebView2.Core.dll"||entry.Name=="Microsoft.Web.WebView2.WinForms.dll"){
                            Libraries.Add(Path.GetFileNameWithoutExtension(entry.Name),Assembly.Load(data));
                            continue;
                        }
                        if(File.Exists(target)&&File.ReadAllBytes(target).SequenceEqual(data)) continue;
                        Directory.CreateDirectory(Path.GetDirectoryName(target));
                        File.WriteAllBytes(target,data);
                    }
                }
            }
        }
    }
}

internal sealed class ArcadeWindow: Form {
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr hwnd,int attr,ref int value,int size);
    const string Origin="https://pocketarcade.local/";
    readonly string settings=Path.Combine(Entry.Home,"window.txt");
    readonly string themeFile=Path.Combine(Entry.Home,"theme.txt");
    WebView2 view;
    string sizeMode;
    bool ready, dark;
    static bool SystemDark() {
        return Object.Equals(Registry.GetValue(@"HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize","AppsUseLightTheme",1),0);
    }
    public ArcadeWindow() {
        Text="PocketArcade";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;
        sizeMode=File.Exists(settings)?File.ReadAllText(settings):"standard";
        var size=sizeMode=="compact"?new Size(1000,704):sizeMode=="wide"?new Size(1480,945):new Size(1280,844);
        var area=Screen.FromPoint(Cursor.Position).WorkingArea;
        float scale;
        using(var g=CreateGraphics()){scale=g.DpiX/96f;}
        MinimumSize=new Size(Math.Min(760,area.Width),Math.Min(560,area.Height));
        Size=new Size(Math.Min((int)(size.Width*scale),area.Width),Math.Min((int)(size.Height*scale),area.Height));
        if(sizeMode=="max")WindowState=FormWindowState.Maximized;
        if(Entry.Test){ ShowInTaskbar=false; Opacity=0; }
        dark=SystemDark();
        string mode=File.Exists(themeFile)?File.ReadAllText(themeFile):"auto";
        SetColors(mode=="dark" || (mode!="light" && dark));
        Shown+=Start;
        Resize+=delegate{if(ready&&WindowState==FormWindowState.Minimized)PauseGame();};
        FormClosed+=delegate{SystemEvents.UserPreferenceChanged-=AppearanceChanged;};
    }
    void SetColors(bool night){
        BackColor=night?Color.FromArgb(18,20,34):Color.FromArgb(245,246,251);
        int state=night?1:0;
        DwmSetWindowAttribute(Handle,20,ref state,sizeof(int));
        if(view!=null)view.DefaultBackgroundColor=BackColor;
    }
    async void PauseGame(){
        try{ await view.CoreWebView2.ExecuteScriptAsync("window.arcadePause?.()"); } catch(InvalidOperationException) {}
    }
    void AppearanceChanged(object sender, UserPreferenceChangedEventArgs e){
        if(IsDisposed||!ready)return;
        BeginInvoke(new Action(async delegate{
            if(IsDisposed || !ready || dark==SystemDark())return;
            dark=SystemDark();
            await view.CoreWebView2.ExecuteScriptAsync(AppearanceScript());
        }));
    }
    string AppearanceScript(){
        return "window.windowsIsDark="+(dark?"true":"false")+";window.dispatchEvent(new Event('arcadeAppearance'));";
    }
    async void Start(object sender, EventArgs e) {
        try{
            CoreWebView2Environment.SetLoaderDllFolderPath(Entry.Bundle);
            view=new WebView2{Dock=DockStyle.Fill,DefaultBackgroundColor=BackColor};
            Controls.Add(view);
            var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Entry.Home,"profile"));
            await view.EnsureCoreWebView2Async(env);
            var core=view.CoreWebView2;
            core.Settings.AreDefaultContextMenusEnabled=false;
            core.Settings.AreDevToolsEnabled=false;
            core.Settings.AreBrowserAcceleratorKeysEnabled=false;
            core.Settings.IsStatusBarEnabled=false;
            core.Settings.IsZoomControlEnabled=false;
            core.Settings.IsSwipeNavigationEnabled=false;
            core.SetVirtualHostNameToFolderMapping("pocketarcade.local",Path.Combine(Entry.Bundle,"web"),CoreWebView2HostResourceAccessKind.Deny);
            core.NavigationStarting+=(s,a)=>{ if(!a.Uri.StartsWith(Origin,StringComparison.Ordinal))a.Cancel=true; };
            links=File.ReadAllLines(Path.Combine(Entry.Bundle,"web","links.txt"));
            core.FrameNavigationStarting+=(s,a)=>{if(a.Uri!="about:blank"&&!a.Uri.StartsWith(Origin,StringComparison.Ordinal))a.Cancel=true;};
            core.NewWindowRequested+=(s,a)=>{
                a.Handled=true;
                if(a.IsUserInitiated)Browser(a.Uri);
            };
            ClientSizeChanged+=(s,a)=>LayoutOnline();
            FormClosing+=(s,a)=>CloseOnline();
            core.DocumentTitleChanged+=(s,a)=>{Text=core.DocumentTitle;};
            core.WebMessageReceived+=Preferences;
            await core.AddScriptToExecuteOnDocumentCreatedAsync(AppearanceScript());
            core.NavigationCompleted+=Loaded;
            SystemEvents.UserPreferenceChanged+=AppearanceChanged;
            core.Navigate(Origin+"index.html");
        }catch(Exception ex){Entry.Fail(ex);Close();}
    }
    // Only the local top-level page has a bridge. Games use a different
    // WebView2 data folder with neither a resource mapping nor host messages.
    string[] links;
    WebView2 online;
    CoreWebView2Environment netEnvironment;
    int token, entry, fraction;
    string testExternal;
    bool Allowed(int index){return index>=0 && index+1<links.Length;}
    void Browser(string url){
        if(!links.Contains(url,StringComparer.Ordinal))return;
        if(Entry.Test){ testExternal=url;return; }
        try{System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(url){UseShellExecute=true});}
        catch{MessageBox.Show(this,"无法打开浏览器，请访问 "+url,"PocketArcade");}
    }
    void LayoutOnline(){
        if(online==null||online.IsDisposed)return;
        var height=Math.Max(1,ClientSize.Height);
        var y=(int)Math.Round(height*fraction/10000.0);
        online.Bounds=new Rectangle(0,y,Math.Max(1,ClientSize.Width),Math.Max(1,height-y));
    }
    void CloseOnline(){
        var game=online;online=null;token=0;
        if(game==null)return;
        Controls.Remove(game);game.Dispose();
        if(!IsDisposed&&view!=null&&!view.IsDisposed)view.Focus();
    }
    void OnlineMessage(string[] fields){
        int n,i,h;
        if(fields.Length!=5||!int.TryParse(fields[2],out n)||!int.TryParse(fields[3],out i)
           ||!int.TryParse(fields[4],out h)||!Allowed(i))return;
        string verb=fields[1];
        if(verb=="outside"){Browser(links[i+1]);return;}
        if(n<=0)return;
        if(verb=="inside"){
            if(h>=100&&h<=8500)BeginOnline(i,n,h);
            return;
        }
        if(n!=token||i!=entry||online==null)return;
        if(verb=="close"){CloseOnline();return;}
        if(verb=="bounds"){
            if(h>=100&&h<=8500){fraction=h;LayoutOnline();}
            return;
        }
        var core=online.CoreWebView2;
        if(core==null)return;
        if(verb=="back"&&core.CanGoBack)core.GoBack();
        else if(verb=="reload")core.Reload();
    }
    static bool WebAddress(string text){
        Uri u;
        return Uri.TryCreate(text,UriKind.Absolute,out u)&&u.Scheme==Uri.UriSchemeHttps
            &&u.UserInfo.Length==0&&u.Host.Length>0;
    }
    async void Status(WebView2 game,string code){
        if(online!=game||game.IsDisposed||view==null||view.IsDisposed)return;
        try{
            var net=game.CoreWebView2;
            string url=net!=null ? net.Source : "";
            var domain=new Uri(WebAddress(url)?url:links[entry+1]).IdnHost;
            domain=System.Text.RegularExpressions.Regex.Replace(domain,@"[^A-Za-z0-9.:-]","");
            string canBack=net!=null&&net.CanGoBack?"true":"false";
            if(code=="failed"||code=="blocked"||code=="lost")game.Visible=false;
            if(code=="ready"){
                LayoutOnline();game.Visible=true;game.BringToFront();
                if(!Entry.Test)game.Focus();
            }
            await view.CoreWebView2.ExecuteScriptAsync("window.arcadeOnlineState("+token+",'"+code+"','"+domain+"',"+canBack+")");
        }catch(InvalidOperationException){}catch(COMException){}
    }
    async void BeginOnline(int i,int ticket,int height){
        CloseOnline();
        token=ticket;entry=i;fraction=height;
        var game=online=new WebView2{DefaultBackgroundColor=BackColor,Visible=false};
        Controls.Add(game);LayoutOnline();game.BringToFront();
        try{
            if(netEnvironment==null)netEnvironment=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Entry.Home,"games-profile"));
            if(online!=game)return;
            await game.EnsureCoreWebView2Async(netEnvironment);
            if(online!=game)return;
            var net=game.CoreWebView2;
            net.Settings.AreHostObjectsAllowed=false;
            net.Settings.IsWebMessageEnabled=false;
            net.Settings.AreDevToolsEnabled=false;
            net.Settings.AreDefaultContextMenusEnabled=false;
            net.Settings.IsStatusBarEnabled=false;
            net.Settings.IsZoomControlEnabled=false;
            net.Settings.AreDefaultScriptDialogsEnabled=false;
            net.PermissionRequested+=(s,e)=>e.State=CoreWebView2PermissionState.Deny;
            net.DownloadStarting+=(s,e)=>{e.Cancel=true;Status(game,"blocked");};
            net.NewWindowRequested+=(s,e)=>{
                e.Handled=true;
                if(online==game&&e.IsUserInitiated&&WebAddress(e.Uri))net.Navigate(e.Uri);
            };
            ulong latest=0;
            net.NavigationStarting+=(s,e)=>{
                if(!WebAddress(e.Uri)){e.Cancel=true;Status(game,"blocked");return;}
                latest=e.NavigationId;Status(game,"loading");
            };
            net.NavigationCompleted+=(s,e)=>{
                if(e.NavigationId!=latest)return;
                if(e.WebErrorStatus==CoreWebView2WebErrorStatus.OperationCanceled)return;
                Status(game,e.IsSuccess&&e.HttpStatusCode<400?"ready":"failed");
            };
            net.ProcessFailed+=(s,e)=>{if(online==game)Status(game,"lost");};
            if(Entry.Test){
                net.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
                net.WebResourceRequested+=(s,e)=>{
                    byte[] bytes=System.Text.Encoding.UTF8.GetBytes("<!doctype html><title>Game fixture</title><h1>Online view</h1>");
                    e.Response=netEnvironment.CreateWebResourceResponse(new MemoryStream(bytes),200,"OK","Content-Type: text/html");
                };
            }
            net.Navigate(links[i+1]);
        }catch(Exception ex){
            if(online==game){
                if(Entry.Test)File.WriteAllText(Path.Combine(Entry.Home,"online-error.log"),ex.ToString());
                Status(game,"failed");
            }
        }
    }
    protected override bool ProcessCmdKey(ref Message msg, Keys keyData){
        if(online!=null&&keyData==(Keys.Control|Keys.W)){
            view.CoreWebView2.ExecuteScriptAsync("window.arcadeBack()");return true;
        }
        if(online!=null&&keyData==(Keys.Alt|Keys.Left)){
            if(online.CoreWebView2!=null&&online.CoreWebView2.CanGoBack)online.CoreWebView2.GoBack();
            else view.CoreWebView2.ExecuteScriptAsync("window.arcadeBack()");
            return true;
        }
        return base.ProcessCmdKey(ref msg,keyData);
    }
    async Task AwaitRide(CoreWebView2 core,string condition){
        for(int i=0;i<150;i++){
            string js="(()=>{const d=document.querySelector('#extra iframe').contentDocument;return !!(d&&("+condition+"))})()";
            if(await core.ExecuteScriptAsync(js)=="true")return;
            await Task.Delay(100);
        }
        throw new TimeoutException("Local Starbloom: "+condition);
    }
    async Task RideTest(CoreWebView2 core){
        await core.ExecuteScriptAsync("document.querySelector('[data-extra^=starbloom]').click()");
        await AwaitRide(core,"d.querySelector('#loading')?.hidden");
        const string head="(()=>{const click=act=>document.querySelector('#extra iframe').contentDocument.querySelector('[data-act='+act+']').click();";
        await core.ExecuteScriptAsync(head+"click('places');click('tab-wild');click('visit-phoenix');click('meet')})()");
        await AwaitRide(core,"d.querySelector('#ui').dataset.travel==='riding'");
        await core.ExecuteScriptAsync(head+"click('pilot');const el=document.querySelector('#extra iframe').contentDocument.getElementById('throttle');el.value=12;el.dispatchEvent(new Event('input'))})()");
        await AwaitRide(core,"d.querySelector('#ui').dataset.ride==='free'&&+d.querySelector('#velocity').textContent>8");
        await core.ExecuteScriptAsync(head+"click('brake')})()");
        await AwaitRide(core,"+d.querySelector('#velocity').textContent===0");
        await core.ExecuteScriptAsync(head+"click('brake');click('follow');click('view')})()");
        await AwaitRide(core,"d.querySelector('#ui').dataset.ride==='follow'&&d.querySelector('#range').textContent==='第一人称'");
        await core.ExecuteScriptAsync(head+"click('meet');document.querySelector('#extra button').click()})()");
        if(await core.ExecuteScriptAsync("document.getElementById('extra').hidden")!="true")
            throw new Exception("Could not leave local game");
        File.WriteAllText(Path.Combine(Entry.Home,"ride.txt"),"PASS local Starbloom, Phoenix, throttle, hover, follow, first person, exit");
    }
    async Task OnlineTest(CoreWebView2 core){
        await core.ExecuteScriptAsync("document.querySelector('[data-tab=online]').click();document.querySelector('[data-via=inside]').click()");
        for(int j=0;j<180;j++){
            await Task.Delay(100);
            if(online!=null&&online.Visible)break;
        }
        if(online==null||!online.Visible||online.Top<29||online.CoreWebView2.Settings.IsWebMessageEnabled
            ||online.CoreWebView2.Settings.AreHostObjectsAllowed||online.CoreWebView2.DocumentTitle!="Game fixture")
            throw new Exception("Online view did not open or was not isolated");
        await core.ExecuteScriptAsync("document.getElementById('netBrowser').click();document.getElementById('netExit').click()");
        await Task.Delay(180);
        if(online!=null||testExternal!=links[1])throw new Exception("Online toolbar");
        await RideTest(core);
        await core.ExecuteScriptAsync("document.querySelector('[data-tab=home]').click()");
        File.WriteAllText(Path.Combine(Entry.Home,"online.txt"),"PASS in-app, trusted controls, browser routing, lobby return");
    }
    void Preferences(object sender, CoreWebView2WebMessageReceivedEventArgs e){
        if(!e.Source.StartsWith(Origin,StringComparison.Ordinal))return;
        string[] parts=e.TryGetWebMessageAsString().Split('|');
        if(e.Source==Origin+"index.html"&&parts.Length==1&&parts[0]=="ethereal:updates"){
            if(!Entry.Test)UpdateLauncher.Open("PocketArcade");
            return;
        }
        if(parts[0]=="online"&&e.Source==Origin+"index.html"){OnlineMessage(parts);return;}
        if(parts.Length!=4 || parts[0]!="preferences")return;
        if(!Entry.Test&&new[]{"auto","light","dark"}.Contains(parts[3])){
            try{File.WriteAllText(themeFile,parts[3]);}catch(IOException){}
        }
        if(sizeMode!=parts[1]&&new[]{"compact","standard","wide","max"}.Contains(parts[1])){
            sizeMode=parts[1];
            try{File.WriteAllText(settings,sizeMode);}catch(IOException){}
        }
        SetColors(parts[2]=="dark");
    }
    async void Loaded(object sender,CoreWebView2NavigationCompletedEventArgs e){
        if(!e.IsSuccess){Entry.Fail(new InvalidOperationException(e.WebErrorStatus.ToString()));Close();return;}
        ready=true;view.Focus();
        if(!Entry.Test)return;
        try{
            await Task.Delay(350);
            var core=view.CoreWebView2;
            await OnlineTest(core);
            string start=sizeMode;
            string js=@"(()=>{
                const q=s=>document.querySelector(s), click=s=>q(s).click();
                let total=document.querySelectorAll('.card').length;
                if(total!==101||games.size!==101)throw Error('catalog');
                let font=document.documentElement.style.fontSize;
                click('[data-action=settings]');
                click('[data-value=large]');click('[data-value=compact]');click('[data-value=dark]');
                click('[data-action=close]');
                click('[data-game=phase]');
                click('.ph-cell');
                let phaseOpen=document.querySelectorAll('.ph-cell.opened').length;
                if(phaseOpen<4)throw Error('phase');
                window.arcadeBack();click('[data-action=leave]');
                click('[data-game=gomoku]');
                if(!q('#board').childElementCount)throw Error('gomoku');
                window.arcadeBack();click('[data-action=leave]');
                click('[data-game=mines]');click('[data-index]');
                return {total,phaseOpen,font,theme:document.documentElement.dataset.theme,game:q('#game-title').textContent,
                        opened:document.querySelectorAll('.cx-open').length};
            })()";
            string output=await core.ExecuteScriptAsync(js);
            await Task.Delay(200);
            if(output=="null"||!output.Contains("opened")||sizeMode!="compact")throw new Exception("WebView2 test: "+output);
            File.AppendAllText(Path.Combine(Entry.Home,"smoke.txt"),start+" "+ClientSize+" "+output+Environment.NewLine);
            using(var stream=File.Create(Path.Combine(Entry.Home,"win.png")))
                await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,stream);
        }catch(Exception ex){Entry.Fail(ex);}
        Close();
    }
}

