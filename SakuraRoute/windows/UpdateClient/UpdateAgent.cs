// No services or background polling. The user invokes this process from Settings.
using System;
using System.IO;
using System.Linq;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.Collections.Generic;
using System.Net;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Software Updates")]
[assembly: AssemblyProduct("Etherealnymph Updates")]
[assembly: AssemblyCompany("Etherealnymph")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

namespace Etherealnymph.Updates
{
    internal sealed class Release
    {
        internal string Id, Version, Date, FileName, Digest;
        internal long Size;
        internal string LocalPath;
        internal bool Offline;
        internal readonly List<string> Addresses = new List<string>();

        internal static bool ValidVersion(string v)
        {
            Version parsed;
            return v != null && Regex.IsMatch(v, @"\A(?:0|[1-9][0-9]{0,4})(?:\.(?:0|[1-9][0-9]{0,4})){2}\z") &&
                System.Version.TryParse(v, out parsed);
        }

        internal static Release Parse(string json, string id, bool msi)
        {
            var serializer = new JavaScriptSerializer { MaxJsonLength = 65536, RecursionLimit = 8 };
            var doc = serializer.Deserialize<Dictionary<string, object>>(json);
            if (!Host.Entries.ContainsKey(id) || (int)doc["schema"] != 1 || (string)doc["app"] != id)
                throw new InvalidDataException("发布清单与软件不符。");
            var win = (Dictionary<string, object>)doc[msi ? "installer" : "windows"];
            var r = new Release {
                Id = id, Date = (string)doc["published"], FileName = (string)win["file"], Digest = (string)win["sha256"],
                Size = Convert.ToInt64(win["size"], CultureInfo.InvariantCulture), Version = (string)win["version"]
            };
            DateTime d;
            if (!ValidVersion(r.Version) || !DateTime.TryParseExact(r.Date, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out d) ||
                !Regex.IsMatch(r.FileName, @"\A[A-Za-z0-9][A-Za-z0-9._-]{0,109}\." + (msi ? "msi" : "zip") + @"\z") ||
                !Regex.IsMatch(r.Digest, @"\A[a-f0-9]{64}\z") || r.Size <= 0 || r.Size > 512 * 1024 * 1024)
                throw new InvalidDataException("发布信息无效。");
            using (Stream key = Assembly.GetExecutingAssembly().GetManifestResourceStream("updates.pub"))
            using (var reader = new StreamReader(key, Encoding.ASCII))
            using (var rsa = new RSACryptoServiceProvider(3072, new CspParameters(24)))
            {
                rsa.PersistKeyInCsp = false;
                rsa.FromXmlString(reader.ReadToEnd().Trim());
                string record = "Etherealnymph/Windows/v1\n" + id + "\n" + r.Version + "\n" + r.Date + "\n" + r.FileName +
                    "\n" + r.Size.ToString(CultureInfo.InvariantCulture) + "\n" + r.Digest + "\n";
                if (rsa.KeySize != 3072 ||
                    !rsa.VerifyData(Encoding.ASCII.GetBytes(record), "SHA256", Convert.FromBase64String((string)win["signature"])))
                    throw new CryptographicException("发布签名无效。已停止更新。");
            }
            return r;
        }

        internal void Verify(Stream input)
        {
            if (input.Length != Size || Installer.SHA(input) != Digest) throw new InvalidDataException("安装包校验失败。请重新下载。");
        }
    }

    internal static class Channel
    {
        internal const string Site = "https://etherealnymph.github.io/web-projects/";
        const string Raw = "https://raw.githubusercontent.com/Etherealnymph/web-projects/main/";
        const string Hud = "https://raw.githubusercontent.com/Etherealnymph/DshPetHud/main/release/";
        internal static string Packages { get { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
            "Etherealnymph", "Packages"); } }

        static void Receive(string url, CancellationToken cancel, bool download, Action<Stream> consume)
        {
            if (!new[] { Site, Raw, Hud }.Any(root => url.StartsWith(root, StringComparison.Ordinal)) || url.Contains(".."))
                throw new InvalidDataException("更新来源无效。");
            var req = (HttpWebRequest)WebRequest.Create(url);
            req.UserAgent = "Etherealnymph-Updates/1.0";
            req.AllowAutoRedirect = false;
            req.UseDefaultCredentials = false;
            req.Timeout = download ? 20000 : 5500;
            req.ReadWriteTimeout = download ? 25000 : 6000;
            req.Headers[HttpRequestHeader.CacheControl] = "no-cache";
            using (cancel.Register(req.Abort))
            using (var response = (HttpWebResponse)req.GetResponse())
            {
                if (response.StatusCode != HttpStatusCode.OK || (!download && response.ContentLength > 65536))
                    throw new InvalidDataException("更新服务器未返回有效文件。");
                using (Stream input = response.GetResponseStream()) consume(input);
            }
        }

        static string ReadSmall(Stream input)
        {
            using (var m = new MemoryStream())
            {
                var buffer = new byte[4096];
                int n;
                while ((n = input.Read(buffer, 0, buffer.Length)) != 0)
                {
                    if (m.Length + n > 65536) throw new InvalidDataException();
                    m.Write(buffer, 0, n);
                }
                return new UTF8Encoding(false, true).GetString(m.ToArray()).TrimStart('\uFEFF');
            }
        }

        internal static Release Local(Host h, string file)
        {
            string full = Path.GetFullPath(file);
            if (full.StartsWith(@"\\") || Path.GetExtension(full).ToLowerInvariant() != ".json") throw new InvalidDataException();
            Installer.Regular(full);
            Release r;
            using (var f = File.OpenRead(full)) r = Release.Parse(ReadSmall(f), h.Id, h.Installed);
            var folder = new DirectoryInfo(Path.GetDirectoryName(full));
            var dirs = new List<string> { folder.FullName };
            if (folder.Name == "updates" && folder.Parent != null)
            {
                dirs.Add(folder.Parent.FullName);
                if (folder.Parent.Name == "portal" && folder.Parent.Parent != null)
                {
                    dirs.Add(Path.Combine(folder.Parent.Parent.FullName, "tools"));
                    dirs.Add(Path.Combine(folder.Parent.FullName, "assets", "downloads"));
                }
            }
            r.LocalPath = dirs.Select(x => Path.Combine(x, r.FileName)).FirstOrDefault(x => File.Exists(x) && new FileInfo(x).Length == r.Size);
            r.Offline = true;
            return r;
        }

        internal static Release Check(Host h, CancellationToken cancel)
        {
            Release recent = null;
            try { recent = Local(h, Path.Combine(Packages, "updates", h.Id + ".json")); } catch { }
            var endpoints = new List<string> { Site, Raw };
            if (h.Id == "DshPetHud") endpoints.Insert(0, Hud);
            bool invalid = false;
            foreach (string root in endpoints)
            {
                cancel.ThrowIfCancellationRequested();
                try
                {
                    string text = null;
                    string url = root + (root == Hud ? "update.json" : "portal/updates/" + h.Id + ".json");
                    Receive(url, cancel, false, s => text = ReadSmall(s));
                    Release remote;
                    try { remote = Release.Parse(text, h.Id, h.Installed); }
                    catch { invalid = true; continue; }
                    if (recent != null && recent.LocalPath != null)
                    {
                        if (new Version(recent.Version) > new Version(remote.Version)) return recent;
                        if (recent.Digest == remote.Digest) remote.LocalPath = recent.LocalPath;
                    }
                    foreach (string baseUrl in endpoints.OrderBy(x => x == root ? 0 : 1))
                        remote.Addresses.Add(baseUrl + (baseUrl == Hud ? "" : h.Installed ? "portal/assets/downloads/" : "tools/") + remote.FileName);
                    return remote;
                }
                catch (WebException) { }
                catch (IOException) { }
                catch (InvalidDataException) { invalid = true; }
            }
            cancel.ThrowIfCancellationRequested();
            if (recent != null) return recent;
            if (invalid) throw new CryptographicException("无法验证发布信息。已停止更新。");
            throw new WebException("请检查网络，或选择随安装包一起提供的本地更新清单。");
        }

        internal static string Prepare(Release r, CancellationToken cancel, Action<long> progress)
        {
            if (!String.IsNullOrEmpty(r.LocalPath))
            {
                try
                {
                    Installer.Regular(r.LocalPath);
                    using (FileStream file = File.OpenRead(r.LocalPath)) r.Verify(file);
                    return r.LocalPath;
                }
                catch { if (r.Addresses.Count == 0) throw; }
            }
            if (r.Addresses.Count == 0) throw new IOException("请将对应安装包与更新清单放在一起，再试一次。");
            string cache = Cache();
            string path = Path.Combine(cache, r.Digest + Path.GetExtension(r.FileName));
            if (File.Exists(path))
            {
                Installer.Regular(path);
                try { using (FileStream file = File.OpenRead(path)) r.Verify(file); return path; }
                catch (InvalidDataException) { File.Delete(path); }
            }
            Exception last = null;
            foreach (string url in r.Addresses)
            {
                cancel.ThrowIfCancellationRequested();
                string part = Path.Combine(cache, Guid.NewGuid().ToString("N") + ".part");
                try
                {
                    using (FileStream f = new FileStream(part, FileMode.CreateNew, FileAccess.ReadWrite, FileShare.None))
                    {
                        Receive(url, cancel, true, s => Installer.Transfer(s, f, r.Size, cancel, progress));
                        f.Flush(true);
                        f.Position = 0;
                        r.Verify(f);
                    }
                    cancel.ThrowIfCancellationRequested();
                    File.Move(part, path);
                    return path;
                }
                catch (WebException) { last = new WebException("下载失败，请检查网络后重试。"); }
                catch (IOException ex) { last = ex; }
                catch (InvalidDataException ex) { last = ex; }
                finally { try { if (File.Exists(part)) File.Delete(part); } catch { } }
            }
            cancel.ThrowIfCancellationRequested();
            throw last ?? new IOException("安装包暂时不可用。");
        }

        internal static string Cache()
        {
            string path = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Etherealnymph", "Updates", "downloads");
            try { Directory.CreateDirectory(path); }
            catch (UnauthorizedAccessException)
            {
                path = Path.Combine(Path.GetTempPath(), "Etherealnymph", "Updates", "downloads");
                Directory.CreateDirectory(path);
            }
            Installer.Regular(path);
            return path;
        }

        internal static void Forget(Release r, string path)
        {
            try
            {
                if (path == Path.Combine(Cache(), r.Digest + Path.GetExtension(r.FileName)))
                {
                    Installer.Regular(path);
                    File.Delete(path);
                }
            }
            catch { }
        }
    }

    internal sealed class UpdateForm : Form
    {
        readonly Host host;
        readonly Label heading = new Label(), content = new Label(), foot = new Label();
        readonly Button action = new Button(), option = new Button(), close = new Button();
        readonly ProgressBar bar = new ProgressBar();
        readonly Color accent, surface, ink, muted;
        readonly float scale;
        readonly ToolTip tip = new ToolTip();
        Action main, extra;
        CancellationTokenSource busy;
        bool applying;
        Release found;
        string package;

        public UpdateForm(Host h)
        {
            host = h;
            Text = h.Title + "  ·  检查更新";
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            bool dark = !SystemInformation.HighContrast && 0.Equals(Registry.GetValue(
                @"HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize", "AppsUseLightTheme", 1));
            surface = dark ? Color.FromArgb(28, 34, 53) : Color.FromArgb(245, 247, 253);
            ink = dark ? Color.FromArgb(241, 245, 255) : Color.FromArgb(23, 35, 69);
            muted = dark ? Color.FromArgb(190, 202, 235) : Color.FromArgb(66, 84, 123);
            accent = dark ? Color.FromArgb(79, 92, 194) : Color.FromArgb(54, 72, 169);
            if (SystemInformation.HighContrast) {
                surface = SystemColors.Window; ink = muted = SystemColors.WindowText; accent = SystemColors.Highlight;
            }
            ForeColor = ink; BackColor = surface;
            using (var g = CreateGraphics()) scale = Math.Max(1f, g.DpiX / 96f);
            AutoScaleMode = AutoScaleMode.None;
            Font = new Font("Microsoft YaHei UI", 10f);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            IntPtr handle = IntPtr.Zero;
            try { handle = h.App.MainWindowHandle; } catch { }
            var work = (handle == IntPtr.Zero ? Screen.FromPoint(Cursor.Position) : Screen.FromHandle(handle)).WorkingArea;
            ClientSize = new Size(Math.Min(S(522), work.Width - S(28)), Math.Min(S(315), work.Height - S(60)));
            StartPosition = FormStartPosition.Manual;
            Left = work.Left + Math.Max(0,(work.Width-Width)/2);
            Top = work.Top + Math.Max(0,(work.Height-Height)/2);
            AutoScroll = true;
            int width = ClientSize.Width - S(48) - (ClientSize.Height < S(306) ? SystemInformation.VerticalScrollBarWidth : 0);
            var logo = new PictureBox { Image = Icon.ToBitmap(), SizeMode = PictureBoxSizeMode.Zoom, TabStop = false };
            logo.SetBounds(S(24), S(20), S(41), S(41)); Controls.Add(logo);
            Label name = new Label();
            AddText(name, 12, FontStyle.Bold, ink, S(77), S(14), width-S(53), S(28));
            name.Text = h.Title;
            var version = new Label();
            AddText(version, 9, FontStyle.Regular, muted, S(77), S(41), width-S(53), S(24));
            version.Text = "当前版本  " + h.Version + "     ·     Windows";
            AddText(heading, 15, FontStyle.Bold, ink, S(24), S(80), width, S(39));
            AddText(content, 10, FontStyle.Regular, muted, S(24), S(125), width, S(72));
            heading.AccessibleRole = AccessibleRole.StatusBar;
            bar.SetBounds(S(24), S(202), width, S(6));
            bar.Visible = false; Controls.Add(bar);
            AddText(foot, 9, FontStyle.Regular, muted, S(24), S(213), width, S(24));
            foot.AutoEllipsis = true;
            int w1 = Math.Min(S(174), (width-S(104))/2), w2 = w1, wc = Math.Min(S(92), width-w1-w2-S(20));
            AddButton(action, S(24)+width-w1, w1, true, 0);
            AddButton(option, S(24)+width-w1-w2-S(10), w2, false, 1);
            AddButton(close, S(24), wc, false, 2);
            close.Text = "关闭"; close.Click += (s,e) => Close();
            action.Click += (s,e) => { if (main != null) main(); };
            option.Click += (s,e) => { if (extra != null) extra(); };
            CancelButton = close;
            FormClosing += (s,e) => {
                if (applying) { e.Cancel = true; return; }
                if (busy != null) busy.Cancel();
            };
            FormClosed += (s,e) => { tip.Dispose(); if (package != null) Channel.Forget(found, package); };
            Shown += (s,e) => Check(null);
        }
        int S(float amount) { return (int)Math.Round(amount * scale); }
        void AddText(Label label, float size, FontStyle style, Color color, int x, int y, int w, int h)
        {
            label.SetBounds(x, y, w, h);
            label.Font = new Font(Font.FontFamily, size, style);
            label.ForeColor = color; label.UseMnemonic = false;
            label.AutoEllipsis = true; label.TextAlign = ContentAlignment.MiddleLeft;
            Controls.Add(label);
        }
        void AddButton(Button b, int x, int width, bool primary, int tab)
        {
            b.SetBounds(x, S(251), width, S(42));
            b.TabIndex = tab;
            b.FlatStyle = FlatStyle.Flat;
            b.FlatAppearance.BorderColor = primary ? accent : muted;
            b.BackColor = primary ? accent : surface;
            b.ForeColor = primary ? (SystemInformation.HighContrast ? SystemColors.HighlightText : Color.White) : ink;
            b.UseVisualStyleBackColor = false;
            b.Cursor = Cursors.Hand;
            Controls.Add(b);
        }

        void ShowStage(string title, string body, string status, string primary, Action go, string secondary, Action other)
        {
            heading.Text = title; content.Text = body; foot.Text = status;
            tip.SetToolTip(content, body);
            tip.SetToolTip(foot, status);
            action.Text = primary; action.Visible = go != null; main = go;
            option.Text = secondary; option.Visible = other != null; extra = other;
            close.Enabled = !applying;
            bar.Visible = busy != null || applying;
            if (bar.Visible) bar.Style = ProgressBarStyle.Marquee;
            AcceptButton = go != null ? action : close;
            if (go != null) action.Focus(); else if (other != null) option.Focus(); else close.Focus();
        }
        void Retry() { Check(null); }
        void CancelWork() { if (busy != null) busy.Cancel(); }
        void Choose()
        {
            using (var d = new OpenFileDialog { Title = "选择 " + host.Title + " 的更新清单",
                CheckFileExists = true, Filter = "发布清单 (*.json)|*.json", FileName = host.Id + ".json",
                InitialDirectory = Directory.Exists(Channel.Packages) ? Path.Combine(Channel.Packages, "updates") : "" })
            {
                if (d.ShowDialog(this) == DialogResult.OK) Check(d.FileName);
            }
        }
        void Failure(Exception ex)
        {
            if (IsDisposed) return;
            bool cancelled = busy != null && busy.IsCancellationRequested;
            End();
            string message = ex is InvalidDataException || ex is IOException || ex is WebException || ex is CryptographicException ?
                ex.Message : "请确认软件目录可写、安装包完整，并且没有其他程序占用文件。";
            if (message.Length > 135) message = message.Substring(0, 133) + "…";
            ShowStage(cancelled ? "已取消" : "未能完成更新", cancelled ? "下次可以重新检查更新。" : message,
                "保留个人设置和数据", "重新检查", Retry, "本地更新清单", Choose);
        }
        void End()
        {
            if (busy != null) { busy.Dispose(); busy = null; }
            applying = false;
        }
        async void Check(string file)
        {
            if (busy != null || applying) return;
            if (package != null) { Channel.Forget(found, package); package = null; }
            busy = new CancellationTokenSource();
            var token = busy.Token;
            ShowStage("正在检查版本…", "只读取发布清单。发现新版后，由你选择是否下载及安装。", "Etherealnymph  ·  发布签名验证",
                "取消检查", CancelWork, null, null);
            try
            {
                found = await Task.Run(() => file == null ? Channel.Check(host, token) : Channel.Local(host, file));
                if (IsDisposed) return;
                token.ThrowIfCancellationRequested();
                End();
                bool newer = new Version(found.Version) > new Version(host.Version);
                string source = file != null ? "本地清单" : found.Offline ? "网络清单不可用，已核对桌面安装包清单" : "在线清单";
                string label = source + "  ·  签名有效";
                string summary = "发布版本  " + found.Version + "     ·     " + found.Date + "\r\n";
                if (!newer)
                {
                    ShowStage(found.Offline ? "本地没有更新版本" : "暂无新版本", summary +
                        (found.Offline ? "连接网络后可再次检查线上版本。" : "你可以继续使用当前版本。"), label,
                        "重新检查", Retry, "本地更新清单", Choose);
                    return;
                }
                ShowStage("发现新版本  " + found.Version, found.Date + "     ·     " + FormatSize(found.Size) + "\r\n" +
                    (found.LocalPath == null ? "先下载并验证文件。安装前请保存工作。" : "可使用现有安装包，无需重新下载。安装前请保存工作。"),
                    label, found.LocalPath == null ? "下载并验证" : "验证安装包", Prepare, "本地更新清单", Choose);
            }
            catch (Exception ex) { Failure(ex); }
        }
        static string FormatSize(long n) { return n < 1048576 ? (n/1024d).ToString("0.#") + " KB" : (n/1048576d).ToString("0.#") + " MB"; }
        async void Prepare()
        {
            if (busy != null || applying || found == null) return;
            busy = new CancellationTokenSource();
            var token = busy.Token;
            ShowStage("正在准备安装包…", "将核对文件大小和 SHA-256。此步骤不会更改程序。", found.FileName, "取消", CancelWork, null, null);
            int last = -1;
            try
            {
                var path = await Task.Run(() => Channel.Prepare(found, token, n => {
                    int percent = (int)(n*100/found.Size);
                    if (percent == last || IsDisposed) return;
                    last = percent;
                    BeginInvoke(new Action(() => {
                        if (IsDisposed || busy == null) return;
                        bar.Style = ProgressBarStyle.Continuous; bar.Value = percent;
                        foot.Text = percent + "%     ·     " + FormatSize(n) + " / " + FormatSize(found.Size);
                    }));
                }));
                if (IsDisposed) { Channel.Forget(found, path); return; }
                package = path;
                token.ThrowIfCancellationRequested();
                End();
                Ready();
            }
            catch (Exception ex) { Failure(ex); }
        }
        void Ready()
        {
            if (host.DownloadOnly)
            {
                ShowStage("文件已通过验证", "当前程序名或路径不支持原位更新。请另存安装包，退出软件后手动更新。",
                    found.FileName, "另存安装包", Save, null, null);
                return;
            }
            ShowStage("可以更新到 " + found.Version, "请先保存工作并正常退出 " + host.Title +
                "（含托盘）。\r\n" + (host.Installed ? "退出后将打开安装向导。" : "退出后仅替换程序文件，保留个人设置和数据。"),
                "安装位置  " + host.Root, host.Exited ? "安装更新" : "退出后安装", Install, "另存安装包", Save);
        }
        void Save()
        {
            using (var d = new SaveFileDialog { FileName = found.FileName, Title = "另存已验证的安装包",
                Filter = host.Installed ? "安装程序 (*.msi)|*.msi" : "压缩包 (*.zip)|*.zip" })
            {
                if (d.ShowDialog(this) != DialogResult.OK) return;
                try
                {
                    using (var from = File.OpenRead(package))
                    {
                        found.Verify(from); from.Position = 0;
                        using (var to = new FileStream(d.FileName, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                            from.CopyTo(to);
                    }
                    foot.Text = "已保存至 " + d.FileName; tip.SetToolTip(foot, foot.Text);
                }
                catch { MessageBox.Show(this, "无法保存，请选择可写目录和未使用的文件名。", Text); }
            }
        }
        async void Install()
        {
            if (busy != null || applying || package == null || host.DownloadOnly) return;
            busy = new CancellationTokenSource();
            var token = busy.Token;
            try
            {
                if (!host.Exited)
                {
                    ShowStage("等待软件退出", "请回到 " + host.Title + "，保存工作并从菜单或托盘退出。软件退出后会自动安装更新。",
                        "不会强制结束进程", "取消等待", CancelWork, null, null);
                    while (!host.Exited) await Task.Delay(350, token);
                }
                token.ThrowIfCancellationRequested();
                End();
                applying = true;
                ShowStage("正在安装…", "请保持此窗口打开。完成后可以重新启动软件。", found.FileName, null, null, null, null);
                await Task.Run(() => {
                    if (!host.Installed) Installer.Apply(host, found, package);
                    else
                    {
                        using (var input = File.OpenRead(package))
                        {
                            found.Verify(input);
                            var info = new ProcessStartInfo(Path.Combine(Environment.SystemDirectory, "msiexec.exe"), "/i \"" + package + "\"");
                            info.UseShellExecute = false;
                            using (var proc = Process.Start(info))
                            {
                                proc.WaitForExit();
                                if (proc.ExitCode != 0 && proc.ExitCode != 3010)
                                    throw new IOException(proc.ExitCode == 1602 ? "安装已取消。" : "安装未完成，请检查 Windows Installer。");
                            }
                        }
                    }
                });
                End();
                Channel.Forget(found, package); package = null;
                ShowStage("已更新至 " + found.Version, "现在可以重新打开 " + host.Title + "。个人数据和设置已保留。", host.Root,
                    host.Script ? "完成" : "打开软件", host.Script ? (Action)Close : Launch, null, null);
            }
            catch (OperationCanceledException) { End(); if (!IsDisposed) Ready(); }
            catch (Exception ex)
            {
                End();
                if (IsDisposed) return;
                string msg = ex is IOException ? ex.Message : "请确认目录可写并关闭其他正在运行的副本，或另存安装包手动更新。";
                ShowStage("安装未完成", msg, found.FileName, "重试", Ready, "另存安装包", Save);
            }
        }
        void Launch()
        {
            try {
                Installer.Regular(host.Exe);
                Process.Start(new ProcessStartInfo(host.Exe) { WorkingDirectory = host.Root, UseShellExecute = false });
                Close();
            }
            catch { MessageBox.Show(this, "请从原快捷方式打开软件。", Text); }
        }
    }

    internal static class Program
    {
        [STAThread]
        static void Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            try
            {
                using (var current = System.Security.Principal.WindowsIdentity.GetCurrent())
                {
                    if (new System.Security.Principal.WindowsPrincipal(current).IsInRole(System.Security.Principal.WindowsBuiltInRole.Administrator))
                    {
                        MessageBox.Show("请使用普通权限打开软件后再检查更新。", "Etherealnymph"); return;
                    }
                }
                var h = Host.Read(args);
                bool first;
                using (var guard = new Mutex(true, @"Local\Etherealnymph.Updates." + h.Id, out first))
                {
                    if (!first) { MessageBox.Show("检查更新的窗口已打开。", h.Title); return; }
                    using (var window = new UpdateForm(h)) Application.Run(window);
                }
            }
            catch { MessageBox.Show("请保持软件开启，从设置中重新检查更新。", "Etherealnymph"); }
        }
    }
}
