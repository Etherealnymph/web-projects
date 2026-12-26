using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
[assembly:AssemblyTitle("StreamHarbor")]
[assembly:AssemblyDescription("网页视频下载工具")]
[assembly:AssemblyProduct("StreamHarbor")]
[assembly:AssemblyVersion("1.0.3.0")]
[assembly:AssemblyFileVersion("1.0.3.0")]
[assembly:AssemblyCompany("Etherealnymph")]

internal static class Launcher {
    [STAThread]
    static void Main(string[] args) {
        Application.EnableVisualStyles();
        int pid;
        if (args.Length == 2 && args[0] == "--check-updates" && int.TryParse(args[1], out pid) && pid > 0) {
            UpdateLauncher.Open("StreamHarbor", Assembly.GetExecutingAssembly().GetName().Version.ToString(3), pid);
            return;
        }
        string root = AppDomain.CurrentDomain.BaseDirectory;
        string exe = Path.Combine(root, "runtime", "bin", "javaw.exe");
        if (!File.Exists(exe) || !File.Exists(Path.Combine(root, "app", "StreamHarbor.jar"))) {
            MessageBox.Show("请先解压整个 Windows 文件夹，保留 app 与 runtime，再打开 StreamHarbor.exe。", "StreamHarbor");
            return;
        }
        try {
            var job = new ProcessStartInfo {
                FileName = exe,
                WorkingDirectory = root,
                UseShellExecute = false,
                Arguments = "-Dfile.encoding=UTF-8 -Djava.net.useSystemProxies=true -cp \"app\\*\" harbor.DesktopApp"
            };
            using (var child = Process.Start(job)) {
                if (child.WaitForExit(2600) && child.ExitCode != 0)
                    MessageBox.Show("软件启动失败，请确认已完整解压且系统为 Windows x64。", "StreamHarbor");
            }
        } catch (Exception) {
            MessageBox.Show("无法启动自带的运行环境，请检查安装包是否完整。", "StreamHarbor");
        }
    }
}
