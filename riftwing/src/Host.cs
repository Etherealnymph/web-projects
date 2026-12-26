using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyCompany("Etherealnymph")]
[assembly: AssemblyTitle("Riftwing")]
[assembly: AssemblyProduct("Riftwing")]
[assembly: AssemblyVersion("1.0.2.0")]
[assembly: AssemblyFileVersion("1.0.2.0")]

internal sealed class FlightWindow : Form
{
    // This address is served solely by the embedded resource handler.
    private const string Entry = "https://riftwing.invalid/";
    private readonly WebView2 surface = new WebView2();
    private readonly string profile;
    private readonly string sizeFile;
    private readonly bool check, restoring;
    private readonly string initialSize;
    private bool full;
    private Rectangle beforeFull;
    private FormWindowState beforeState;
    private CoreWebView2Environment engine;
    private string tone = "night";
    private string log;

    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int length);

    [STAThread]
    private static int Main(string[] args)
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        try
        {
            using (FlightWindow window = new FlightWindow(args)) Application.Run(window);
        }
        catch (Exception e)
        {
            if (args.Length == 0)
                MessageBox.Show("游戏无法启动。请将完整文件夹放在可写位置，或直接打开网页版。"
                    + Environment.NewLine + e.Message, "Riftwing", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
        return Environment.ExitCode;
    }

    private static bool ValidSize(string s)
    {
        return s == "1280x720" || s == "1440x900" || s == "1600x900" || s == "1920x1080" || s == "max";
    }
    private FlightWindow(string[] args)
    {
        restoring = args.Length == 1 && args[0] == "--test-restore";
        check = restoring || (args.Length == 1 && args[0] == "--self-test");
        string dir = AppDomain.CurrentDomain.BaseDirectory;
        profile = check ? Path.GetFullPath(Path.Combine(dir, "../.work/smoke")) : Path.Combine(dir, ".riftwing");
        Directory.CreateDirectory(profile);
        sizeFile = Path.Combine(profile, "window.txt");
        log = Path.Combine(profile, restoring ? "restore.txt" : "start.txt");
        string saved = File.Exists(sizeFile) ? File.ReadAllText(sizeFile).Trim() : "";
        initialSize = ValidSize(saved) ? saved : "1440x900";
        string[] dims = (initialSize == "max" ? "1440x900" : initialSize).Split('x');
        Rectangle frame = Screen.PrimaryScreen.WorkingArea;
        Text = "Riftwing";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition = FormStartPosition.CenterScreen;
        AutoScaleMode = AutoScaleMode.None;
        MinimumSize = new Size(720, 450);
        ClientSize = new Size(Math.Min(Int32.Parse(dims[0]), frame.Width - 24),
                              Math.Min(Int32.Parse(dims[1]), frame.Height - 54));
        if (initialSize == "max") WindowState = FormWindowState.Maximized;
        BackColor = Color.FromArgb(3, 10, 23);
        surface.DefaultBackgroundColor = BackColor;
        surface.Dock = DockStyle.Fill;
        Controls.Add(surface);
        if (check)
        {
            Opacity = 0;
            ShowInTaskbar = false;
            StartPosition = FormStartPosition.Manual;
            Location = new Point(-20000, -20000);
            File.WriteAllText(log, "Starting " + initialSize + Environment.NewLine);
        }
        Shown += Open;
    }

    private async void Open(object sender, EventArgs e)
    {
        try
        {
            SetTone(tone);
            var options = new CoreWebView2EnvironmentOptions();
            options.AdditionalBrowserArguments = "--disable-background-networking --disable-sync";
            engine = await CoreWebView2Environment.CreateAsync(null, Path.Combine(profile, "view"), options);
            await surface.EnsureCoreWebView2Async(engine);
            var browser = surface.CoreWebView2;
            var opts = browser.Settings;
            opts.AreDefaultContextMenusEnabled = false;
            opts.IsStatusBarEnabled = false;
            opts.IsZoomControlEnabled = false;
            opts.AreBrowserAcceleratorKeysEnabled = false;
            opts.IsPinchZoomEnabled = false;
            opts.IsSwipeNavigationEnabled = false;
            browser.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
            browser.WebResourceRequested += Serve;
            browser.NavigationStarting += (s, nav) => { nav.Cancel = nav.Uri != Entry; };
            browser.NewWindowRequested += (s, args) =>
            {
                args.Handled = true;
                const string authorPage = "https://etherealnymph.github.io/web-projects/index.html";
                if (!args.IsUserInitiated || args.Uri != authorPage) return;
                try { System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(authorPage) { UseShellExecute = true }); }
                catch (System.ComponentModel.Win32Exception) { MessageBox.Show("无法打开浏览器，请访问 " + authorPage); }
            };
            browser.WebMessageReceived += Message;
            browser.ContainsFullScreenElementChanged += (s, ev) => Fullscreen(browser.ContainsFullScreenElement);
            browser.NavigationCompleted += async (s, nav) =>
            {
                if (!nav.IsSuccess) { Failed("无法加载内置游戏。"); return; }
                surface.Focus();
                if (check)
                {
                    try { await Test(browser); }
                    catch (Exception error) { Failed(error.ToString()); }
                }
            };
            browser.Navigate(Entry);
        }
        catch (Exception error)
        {
            Failed("桌面版需要 Microsoft Edge WebView2 运行时。可以直接打开网页版。"
                + Environment.NewLine + error.Message);
        }
    }

    private void Serve(object sender, CoreWebView2WebResourceRequestedEventArgs e)
    {
        if (e.Request.Uri == Entry && e.Request.Method == "GET")
        {
            Stream file = Assembly.GetExecutingAssembly().GetManifestResourceStream("Riftwing.html");
            const string headers = "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\n"
                + "Content-Security-Policy: default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'";
            e.Response = engine.CreateWebResourceResponse(file, 200, "OK", headers);
        }
        else
        {
            e.Response = engine.CreateWebResourceResponse(null, 404, "Not Found", "");
        }
    }
    private void Message(object sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (e.Source != Entry) return;
        string value;
        try { value = e.TryGetWebMessageAsString(); }
        catch (ArgumentException) { return; }
        if (value == null) return;
        if (value == "ethereal:updates") { UpdateLauncher.Open("Riftwing"); return; }
        if (value == "theme:night" || value == "theme:day") SetTone(value.Substring(6));
        if (value.StartsWith("window:", StringComparison.Ordinal) && ValidSize(value.Substring(7)))
        {
            string newSize = value.Substring(7);
            try
            {
                if (!File.Exists(sizeFile) || File.ReadAllText(sizeFile) != newSize)
                    File.WriteAllText(sizeFile, newSize);
            }
            catch (IOException) { WarnStorage(); }
            catch (UnauthorizedAccessException) { WarnStorage(); }
        }
    }
    private async void WarnStorage()
    {
        if (!IsDisposed && surface.CoreWebView2 != null)
            await surface.ExecuteScriptAsync("document.getElementById('storageNote').hidden=false");
    }
    private void SetTone(string name)
    {
        tone = name;
        int dark = name == "night" ? 1 : 0;
        try
        {
            if (DwmSetWindowAttribute(Handle, 20, ref dark, sizeof(int)) != 0)
                DwmSetWindowAttribute(Handle, 19, ref dark, sizeof(int));
        }
        catch (DllNotFoundException) { }
        catch (EntryPointNotFoundException) { }
    }
    private void Fullscreen(bool next)
    {
        if (full == next) return;
        full = next;
        if (next)
        {
            Rectangle bounds = Screen.FromControl(this).Bounds;
            beforeState = WindowState;
            beforeFull = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
            WindowState = FormWindowState.Normal;
            FormBorderStyle = FormBorderStyle.None;
            Bounds = bounds;
        }
        else
        {
            FormBorderStyle = FormBorderStyle.Sizable;
            Bounds = beforeFull;
            WindowState = beforeState;
            SetTone(tone);
        }
    }
    private void Failed(string message)
    {
        Environment.ExitCode = 1;
        if (check) File.AppendAllText(log, "FAIL " + message + Environment.NewLine);
        else MessageBox.Show(this, message, "Riftwing", MessageBoxButtons.OK, MessageBoxIcon.Error);
        Close();
    }

    // Optional smoke tests use a separate, project-local WebView profile.
    private async Task Test(CoreWebView2 browser)
    {
        string result = "";
        for (int i = 0; i < 120; i++)
        {
            await Task.Delay(150);
            result = await browser.ExecuteScriptAsync("document.body.dataset.state");
            if (result == "\"home\"") break;
        }
        if (result != "\"home\"")
        {
            string loading = await browser.ExecuteScriptAsync("document.getElementById('loading').innerText");
            Failed(result + " " + loading);
            return;
        }
        if (restoring)
        {
            string current = await browser.ExecuteScriptAsync("[document.getElementById('theme').value,document.getElementById('font').value,document.getElementById('windowSize').value].join(',')");
            if (current != "\"day,1.15,1280x720\"" || initialSize != "1280x720" || tone != "day")
            {
                Failed("Restore " + current + " " + tone);
                return;
            }
        }
        else
        {
            await browser.ExecuteScriptAsync(@"document.querySelector('#hangar [data-action=settings]').click();
                for (const [k,v] of [['theme','day'],['windowSize','1280x720'],['font','1.15']]) {
                    let field=document.getElementById(k);field.value=v;field.dispatchEvent(new Event('input',{bubbles:true}));
                }
                document.querySelector('#settings [data-action=back]').click();");
        }
        await browser.ExecuteScriptAsync(@"
            window.__probe={frames:0,shots:0,error:''};
            addEventListener('error', e=>window.__probe.error=e.message);
            const draw=Display.prototype.draw;
            Display.prototype.draw=function(b,...args){
                draw.call(this,b,...args);window.__probe.frames++;window.__probe.shots=b.stats.shots;
            };
            document.getElementById('start').click();
            document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyJ'}));");
        string valid = "";
        for (int i = 0; i < 80; i++)
        {
            await Task.Delay(125);
            valid = await browser.ExecuteScriptAsync(@"document.body.dataset.state==='play' &&
                window.__probe.frames>=2 && window.__probe.shots>0 && !window.__probe.error &&
                document.querySelector('#sky').width>0 &&
                document.querySelector('#hud').getContext('2d').getImageData(45,35,1,1).data[3]>0");
            if (valid == "true" && tone == "day" && File.Exists(sizeFile) && File.ReadAllText(sizeFile) == "1280x720") break;
        }
        string info = await browser.ExecuteScriptAsync(@"[document.body.dataset.state,document.visibilityState,
            document.querySelector('#sky').width,document.querySelector('#hud').width,window.__probe]");
        File.AppendAllText(log, info + Environment.NewLine);
        if (valid != "true" || tone != "day" || !File.Exists(sizeFile) || File.ReadAllText(sizeFile) != "1280x720")
        {
            Failed("Game test " + valid + " " + tone);
            return;
        }
        await browser.ExecuteScriptAsync("document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP'}))");
        if ((await browser.ExecuteScriptAsync("document.body.dataset.state")) != "\"pause\"")
        {
            Failed("Pause failed");
            return;
        }
        File.AppendAllText(log, "PASS startup, game, HUD, pause, settings " + initialSize + " " + tone + Environment.NewLine);
        Close();
    }
}
