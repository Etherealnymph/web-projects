// Invoked by a local Settings button. The app, version and process are supplied by the host, never a web page.
using System;
using System.IO;
using System.Reflection;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Diagnostics;
using System.Runtime.InteropServices;

internal static class UpdateLauncher
{
    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    static extern int MessageBoxW(IntPtr owner, string body, string title, uint style);

    static string Hex(byte[] src) { return BitConverter.ToString(src).Replace("-", "").ToLowerInvariant(); }

    internal static void Open(string product)
    {
        Open(product, Assembly.GetExecutingAssembly().GetName().Version.ToString(3));
    }

    internal static void Open(string product, string version)
    {
        Open(product, version, Process.GetCurrentProcess().Id);
    }

    internal static void Open(string product, string version, int pid)
    {
        try
        {
            using (var me = WindowsIdentity.GetCurrent())
            {
                if (new WindowsPrincipal(me).IsInRole(WindowsBuiltInRole.Administrator))
                {
                    MessageBoxW(IntPtr.Zero, "请使用普通权限打开软件后再检查更新。", product, 0x40);
                    return;
                }
            }
            byte[] data;
            using (Stream input = Assembly.GetExecutingAssembly().GetManifestResourceStream("Suite.Updates"))
            using (var buffer = new MemoryStream())
            {
                if (input == null) throw new IOException();
                input.CopyTo(buffer);
                data = buffer.ToArray();
            }
            using (var sha = SHA256.Create())
            {
                string hash = Hex(sha.ComputeHash(data));
                string root = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
                string dir = Path.Combine(root, "Etherealnymph", "Updates", hash);
                try { Directory.CreateDirectory(dir); }
                catch (UnauthorizedAccessException)
                {
                    dir = Path.Combine(Path.GetTempPath(), "Etherealnymph", "Updates", hash);
                    Directory.CreateDirectory(dir);
                }
                if ((File.GetAttributes(dir) & FileAttributes.ReparsePoint) != 0) throw new IOException();
                string path = Path.Combine(dir, "UpdateAgent.exe");
                if (!File.Exists(path))
                {
                    string tmp = Path.Combine(dir, Guid.NewGuid().ToString("N") + ".tmp");
                    try
                    {
                        using (var output = new FileStream(tmp, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                        {
                            output.Write(data, 0, data.Length);
                            output.Flush(true);
                        }
                        try { File.Move(tmp, path); }
                        catch (IOException) { if (!File.Exists(path)) throw; }
                    }
                    finally { if (File.Exists(tmp)) File.Delete(tmp); }
                }
                if ((File.GetAttributes(path) & FileAttributes.ReparsePoint) != 0) throw new IOException();
                using (var opened = File.OpenRead(path))
                {
                    if (opened.Length != data.Length || Hex(sha.ComputeHash(opened)) != hash) throw new IOException();
                    var info = new ProcessStartInfo(path, product + " " + version + " " + pid.ToString(System.Globalization.CultureInfo.InvariantCulture));
                    info.UseShellExecute = false;
                    info.WorkingDirectory = dir;
                    using (var child = Process.Start(info)) { }
                }
            }
        }
        catch
        {
            MessageBoxW(IntPtr.Zero, "无法打开更新窗口。请检查临时目录的写入权限，或从下载中心获取新版。", product, 0x30);
        }
    }
}
