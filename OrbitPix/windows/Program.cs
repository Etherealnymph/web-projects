using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyCompany("Etherealnymph")]
[assembly: AssemblyTitle("OrbitPix")]
[assembly: AssemblyProduct("OrbitPix")]
[assembly: AssemblyDescription("OrbitPix 影像工作室")]
[assembly: AssemblyVersion("2.1.1.0")]

internal static class Program
{
    internal static readonly string DataFolder = Path.Combine(
#if WINDOWS_TEST
        AppDomain.CurrentDomain.BaseDirectory, "test-profile"
#else
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "OrbitPix"
#endif
    );

    internal static byte[] ReadResource(string name)
    {
        using (var source = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        using (var data = new MemoryStream())
        {
            if (source == null) throw new FileNotFoundException(name);
            source.CopyTo(data);
            return data.ToArray();
        }
    }

    // Only the native loader requires a disk file. Managed assemblies and the
    // HTML application remain embedded, including when run from read-only media.
    private static string PrepareLoader()
    {
        string arch = !Environment.Is64BitProcess ? "x86" :
            (Environment.GetEnvironmentVariable("PROCESSOR_ARCHITECTURE") == "ARM64" ? "arm64" : "x64");
        byte[] expected = ReadResource("loader-" + arch);
        string dir = Path.Combine(DataFolder, "WebView2-1.0.3405.78", arch);
        Directory.CreateDirectory(dir);
        string path = Path.Combine(dir, "WebView2Loader.dll");
        if (!File.Exists(path) || !File.ReadAllBytes(path).SequenceEqual(expected))
        {
            string temp = Path.Combine(dir, Path.GetRandomFileName());
            try
            {
                File.WriteAllBytes(temp, expected);
                if (File.Exists(path)) File.Replace(temp, path, null);
                else File.Move(temp, path);
            }
            catch (IOException)
            {
                // A concurrent launch may have created an identical DLL.
                if (!File.Exists(path) || !File.ReadAllBytes(path).SequenceEqual(expected)) throw;
            }
            finally { File.Delete(temp); }
        }
        return dir;
    }

    [STAThread]
    private static int Main()
    {
        try
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            AppDomain.CurrentDomain.AssemblyResolve += (sender, args) =>
            {
                string name = new AssemblyName(args.Name).Name;
                if (name != "Microsoft.Web.WebView2.Core" && name != "Microsoft.Web.WebView2.WinForms") return null;
                return Assembly.Load(ReadResource(name + ".dll"));
            };
            Run(PrepareLoader());
        }
        catch (Exception ex) { Error(ex); }
        return Environment.ExitCode;
    }

    // Resolve the WebView2 assemblies only after the handler above is installed.
    [MethodImpl(MethodImplOptions.NoInlining)]
    private static void Run(string loader)
    {
        CoreWebView2Environment.SetLoaderDllFolderPath(loader);
        Application.Run(new Studio());
    }

    internal static void Error(Exception ex)
    {
        Environment.ExitCode = 1;
#if WINDOWS_TEST
        File.WriteAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "error.log"), ex.ToString());
#else
        MessageBox.Show("无法启动 OrbitPix。请确认已安装 Microsoft Edge WebView2 运行时。\n\n" +
            ex.GetBaseException().Message, "OrbitPix", MessageBoxButtons.OK, MessageBoxIcon.Error);
#endif
    }
}

internal sealed partial class Studio : Form
{
    private const string Origin = "https://orbitpix.invalid/";
    private const string Home = Origin + "index.html";
    private readonly string sizePath = Path.Combine(Program.DataFolder, "window-size.txt");
    private readonly WebView2 view = new WebView2();
    private readonly HashSet<CoreWebView2DownloadOperation> downloads = new HashSet<CoreWebView2DownloadOperation>();

    [DllImport("user32.dll")]
    private static extern uint GetDpiForWindow(IntPtr handle);

    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr handle, int attribute, ref int value, int size);

    public Studio()
    {
        Text = "OrbitPix";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition = FormStartPosition.Manual;
#if WINDOWS_TEST
        Opacity = 0;
        ShowInTaskbar = false;
#endif
        // Keep the WebView and the native host the same colour before first paint.
        Color initial = Color.FromArgb(30, 32, 41);
        try {
            if (File.ReadAllText(Path.Combine(Program.DataFolder, "appearance.txt")) == "light")
                initial = Color.White;
        } catch (IOException) {} catch (UnauthorizedAccessException) {}
        view.DefaultBackgroundColor = BackColor = initial;
        view.Dock = DockStyle.Fill;
        Controls.Add(view);
    }

    private static bool ParseSize(string raw, out Size result)
    {
        result = new Size(1320, 860);
        string[] parts = raw.Split('x');
        int w, h;
        if (parts.Length != 2 || !int.TryParse(parts[0], out w) || !int.TryParse(parts[1], out h)
            || w < 900 || w > 3840 || h < 600 || h > 2160) return false;
        result = new Size(w, h);
        return true;
    }

    protected override void OnLoad(EventArgs e)
    {
        base.OnLoad(e);
        string size = File.Exists(sizePath) ? File.ReadAllText(sizePath).Trim() : "";
        Size client;
        ParseSize(size, out client);
        var area = Screen.FromHandle(Handle).WorkingArea;
        double dpi = GetDpiForWindow(Handle) / 96.0;
        MinimumSize = new Size(Math.Min(area.Width, (int)(640 * dpi)), Math.Min(area.Height, (int)(480 * dpi)));
        ClientSize = new Size((int)(client.Width * dpi), (int)(client.Height * dpi));
        int width = Math.Min(Width, area.Width), height = Math.Min(Height, area.Height);
        Bounds = new Rectangle(area.Left + (area.Width - width) / 2, area.Top + (area.Height - height) / 2, width, height);
        if (size == "maximized") WindowState = FormWindowState.Maximized;
    }

    protected override async void OnShown(EventArgs e)
    {
        base.OnShown(e);
        try
        {
            var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Program.DataFolder, "Profile"));
            if (IsDisposed) return;
            await view.EnsureCoreWebView2Async(env);
            if (IsDisposed) return;
            var core = view.CoreWebView2;
            core.Settings.AreHostObjectsAllowed = false;
            core.Settings.IsPasswordAutosaveEnabled = false;
            core.Settings.IsGeneralAutofillEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.NewWindowRequested += (s, args) =>
            {
                args.Handled = true;
                const string authorPage = "https://etherealnymph.github.io/web-projects/index.html";
                if (!args.IsUserInitiated || args.Uri != authorPage) return;
                try { System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(authorPage) { UseShellExecute = true }); }
                catch (System.ComponentModel.Win32Exception) { MessageBox.Show("无法打开浏览器，请访问 " + authorPage); }
            };
            core.NavigationStarting += (s, args) => args.Cancel = args.Uri != Home;
            core.WebMessageReceived += OnMessage;
            core.DownloadStarting += OnDownload;
            // Each file still requires a separate Save As confirmation below.
            core.PermissionRequested += (s, args) =>
            {
                if (args.PermissionKind == CoreWebView2PermissionKind.MultipleAutomaticDownloads
                    && args.Uri.StartsWith(Origin, StringComparison.Ordinal))
                {
                    args.SavesInProfile = false;
                    args.State = CoreWebView2PermissionState.Allow;
                }
            };
            // Respond from the assembly. A stable secure origin keeps localStorage
            // across launches and removes the size limit of NavigateToString.
            core.AddWebResourceRequestedFilter(Origin + "*", CoreWebView2WebResourceContext.All,
                CoreWebView2WebResourceRequestSourceKinds.All);
            core.WebResourceRequested += (s, args) =>
            {
                args.Response = args.Request.Uri == Home
                    ? env.CreateWebResourceResponse(new MemoryStream(Program.ReadResource("OrbitPix.html"), false),
                        200, "OK", "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer")
                    : env.CreateWebResourceResponse(null, 404, "Not Found", "");
            };
            await core.AddScriptToExecuteOnDocumentCreatedAsync(@"
                document.addEventListener('DOMContentLoaded', () => {
                    const html = document.documentElement;
                    const sync = () => chrome.webview.postMessage('window-theme:' + html.dataset.theme);
                    new MutationObserver(sync).observe(html, { attributeFilter: ['data-theme'] });
                    sync();
                }, { once: true });");
#if WINDOWS_TEST
            SimulateOffline(core);
            core.NavigationCompleted += CheckPage;
#endif
            core.Navigate(Home);
        }
        catch (Exception ex)
        {
            if (IsDisposed) return;
            Program.Error(ex);
            Close();
        }
    }

    private void OnMessage(object sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (e.Source != Home) return;
        string msg;
        try { msg = e.TryGetWebMessageAsString(); }
        catch (ArgumentException) { return; }
        if (msg == "ethereal:updates") { UpdateLauncher.Open("OrbitPix"); return; }
        if (msg != null && msg.StartsWith("orbit-speech:", StringComparison.Ordinal))
        {
            VoiceRequest(msg.Substring("orbit-speech:".Length));
            return;
        }
        if (msg == "window-theme:dark" || msg == "window-theme:light")
        {
            int mode = msg == "window-theme:dark" ? 1 : 0;
            view.DefaultBackgroundColor = BackColor = mode == 1 ? Color.FromArgb(30,32,41) : Color.White;
            try { File.WriteAllText(Path.Combine(Program.DataFolder,"appearance.txt"),mode == 1 ? "dark" : "light"); }
            catch (IOException) {} catch (UnauthorizedAccessException) {}
            if (DwmSetWindowAttribute(Handle, 20, ref mode, sizeof(int)) != 0)
                DwmSetWindowAttribute(Handle, 19, ref mode, sizeof(int));
        }
        else if (msg != null && msg.StartsWith("window-size:", StringComparison.Ordinal))
        {
            string size = msg.Substring("window-size:".Length);
            Size parsed;
            if (size == "maximized" || ParseSize(size, out parsed))
            {
                try { File.WriteAllText(sizePath, size); }
                catch (IOException) { MessageBox.Show(this, "无法保存下次启动的窗口大小。", Text); }
            }
        }
    }

    private void NotifyDownload(string result)
    {
        if (!IsDisposed && !view.IsDisposed && view.CoreWebView2 != null)
            view.CoreWebView2.PostWebMessageAsString("download:" + result);
    }

    private void DownloadStateChanged(object sender, object args)
    {
        var op = (CoreWebView2DownloadOperation)sender;
        if (op.State == CoreWebView2DownloadState.InProgress || !downloads.Remove(op)) return;
        op.StateChanged -= DownloadStateChanged;
        NotifyDownload(op.State == CoreWebView2DownloadState.Completed ? "complete" :
            op.InterruptReason == CoreWebView2DownloadInterruptReason.UserCanceled ? "cancel" : "error");
    }

    private void OnDownload(object sender, CoreWebView2DownloadStartingEventArgs e)
    {
        e.Handled = true;
        string filename = Path.GetFileName(e.ResultFilePath);
        string ext = Path.GetExtension(filename).ToLowerInvariant();
        var op = e.DownloadOperation;
        if (op.Uri == null || !op.Uri.StartsWith("blob:" + Origin, StringComparison.Ordinal)
            || (ext != ".gif" && ext != ".png" && ext != ".jpg" && ext != ".webp" && ext != ".html"
                && ext != ".mp4" && ext != ".webm" && ext != ".mov" && ext != ".mkv"
                && ext != ".mp3" && ext != ".wav" && ext != ".srt" && ext != ".vtt" && ext != ".zip"
                && ext != ".txt" && ext != ".md"))
        {
            e.Cancel = true;
            NotifyDownload("error");
            return;
        }
        // Defer modal UI until the WebView2 event callback has unwound.
        var deferral = e.GetDeferral();
        BeginInvoke(new Action(() =>
        {
            try
            {
#if WINDOWS_TEST
                e.ResultFilePath = Path.Combine(Program.DataFolder, filename);
#else
                using (var save = new SaveFileDialog())
                {
                    save.Title = "保存导出文件";
                    save.FileName = filename;
                    save.Filter = ext.TrimStart('.').ToUpperInvariant() + " 文件|*" + ext;
                    save.DefaultExt = ext.Substring(1);
                    save.RestoreDirectory = true;
                    save.OverwritePrompt = true;
                    if (save.ShowDialog(this) != DialogResult.OK)
                    {
                        e.Cancel = true;
                        NotifyDownload("cancel");
                        return;
                    }
                    e.ResultFilePath = save.FileName;
                }
#endif
                downloads.Add(op);
                op.StateChanged += DownloadStateChanged;
                DownloadStateChanged(op, null);
            }
            catch (Exception)
            {
                e.Cancel = true;
                NotifyDownload("error");
            }
            finally { deferral.Complete(); }
        }));
    }
}
