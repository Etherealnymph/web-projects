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
[assembly: AssemblyDescription("离线与在线游戏合集")]
[assembly: AssemblyVersion("2.2.0.0")]
[assembly: AssemblyFileVersion("2.2.0.0")]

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
            var links=File.ReadAllLines(Path.Combine(Entry.Bundle,"web","links.txt"));
            core.NewWindowRequested+=(s,a)=>{
                a.Handled=true;
                if(a.IsUserInitiated && links.Contains(a.Uri,StringComparer.Ordinal)){
                    try { System.Diagnostics.Process.Start(a.Uri); }
                    catch { MessageBox.Show("无法打开浏览器，请访问 "+a.Uri); }
                }
            };
            core.DocumentTitleChanged+=(s,a)=>{Text=core.DocumentTitle;};
            core.WebMessageReceived+=Preferences;
            await core.AddScriptToExecuteOnDocumentCreatedAsync(AppearanceScript());
            core.NavigationCompleted+=Loaded;
            SystemEvents.UserPreferenceChanged+=AppearanceChanged;
            core.Navigate(Origin+"index.html");
        }catch(Exception ex){Entry.Fail(ex);Close();}
    }
    void Preferences(object sender, CoreWebView2WebMessageReceivedEventArgs e){
        if(!e.Source.StartsWith(Origin,StringComparison.Ordinal))return;
        string[] parts=e.TryGetWebMessageAsString().Split('|');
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

