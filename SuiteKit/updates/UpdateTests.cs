// Test-only entry point compiled by test-windows.ps1 with a throwaway verification key.
using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Net;
using System.Reflection;
using System.Collections.Generic;
using System.Text;
using System.Threading;
using System.Drawing;
using System.Windows.Forms;
using Etherealnymph.Updates;

internal static class UpdateTests
{
    static void Require(bool condition, string what)
    {
        if (!condition) throw new Exception("FAIL " + what);
    }
    static void Reject(Action f, string what)
    {
        try { f(); } catch { return; }
        throw new Exception("Did not reject " + what);
    }
    static Release Fake(string path)
    {
        return new Release { Id = "Inkdeck", Version = "1.0.2", Digest = Installer.SHA(path), Size = new FileInfo(path).Length };
    }
    static string Zip(string folder, string extra)
    {
        string path = Path.Combine(folder, Guid.NewGuid().ToString("N") + ".zip");
        using (var zip = ZipFile.Open(path, ZipArchiveMode.Create))
        {
            var names = new List<string> { "Inkdeck/_internal/app.dll", "Inkdeck/data/personal.note",
                "Inkdeck/_internal/new/app.dll", "Inkdeck/settings.json", "Inkdeck/Inkdeck.exe", "Inkdeck/_internal/blocked.dll" };
            if (extra != null) names.Add(extra);
            foreach (string name in names)
                using (var w = new StreamWriter(zip.CreateEntry(name).Open())) w.Write("new");
        }
        return path;
    }
    static void Spin(Func<bool> done)
    {
        var watch = Stopwatch.StartNew();
        while (!done())
        {
            if (watch.ElapsedMilliseconds > 8000) throw new Exception("UI timeout");
            Application.DoEvents();
            Thread.Sleep(10);
        }
    }
    static void Shot(Form f, string dest)
    {
        Application.DoEvents();
        using (var image = new Bitmap(f.Width,f.Height))
        {
            f.DrawToBitmap(image,new Rectangle(0,0,image.Width,image.Height));
            image.Save(dest);
        }
    }
    static object Field(Form f, string name)
    {
        return f.GetType().GetField(name, BindingFlags.Instance | BindingFlags.NonPublic).GetValue(f);
    }
    static void TestUI(Host host, string folder, string feed)
    {
        WebRequest.DefaultWebProxy = new WebProxy("http://127.0.0.1:1", false);
        using (var form = new UpdateForm(host))
        {
            Control.CheckForIllegalCrossThreadCalls = true;
            Exception problem = null;
            form.ShowInTaskbar = false;
            form.Opacity = 0;
            form.Shown += (s,e) => form.BeginInvoke(new Action(()=> {
            try {
            Console.WriteLine("Context " + SynchronizationContext.Current);
            Spin(() => Field(form, "busy") == null && !((Label)Field(form,"heading")).Text.StartsWith("正在"));
            Console.WriteLine("First result: "+((Label)Field(form,"heading")).Text);
            form.GetType().GetMethod("Check", BindingFlags.Instance | BindingFlags.NonPublic).Invoke(form, new object[] {feed});
            Spin(() => Field(form, "busy") == null && !((Label)Field(form,"heading")).Text.StartsWith("正在"));
            Application.DoEvents();
            var label = (Label)Field(form, "heading");
            Require(label.Text.Contains("发现新版本"),label.Text);
            var b = (Button)Field(form,"action");
            Require(b.Visible && b.Text.Contains("验证"), b.Text);
            Shot(form,Path.Combine(folder,"ready.png"));
            b.PerformClick();
            Spin(() => Field(form, "busy") == null && !((Label)Field(form,"heading")).Text.StartsWith("正在"));
            Application.DoEvents();
            Require(label.Text.Contains("可以更新到"),label.Text);
            Shot(form,Path.Combine(folder,"install.png"));
            b.PerformClick();
            Spin(() => !(bool)Field(form, "applying") && Field(form, "busy") == null);
            Require(label.Text.Contains("已更新至"),label.Text);
            Shot(form,Path.Combine(folder,"updated.png"));
            } catch (Exception ex){ problem = ex; }
            finally { form.Close(); }
            }));
            Application.Run(form);
            if(problem!=null)throw problem;
        }
    }
    [STAThread]
    static int Main(string[] args)
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        try
        {
            string folder = args[0];
            string feed = Path.Combine(folder,"Inkdeck.json");
            string json = File.ReadAllText(feed);
            Release release = Release.Parse(json, "Inkdeck", false);
            Reject(()=>Release.Parse(json.Replace("1.0.2","1.9.2"),"Inkdeck",false),"changed version");
            Reject(()=>Release.Parse(json.Replace(release.Digest,new string('a',64)),"Inkdeck",false),"changed download");
            Reject(()=>Release.Parse(json.Replace("Inkdeck","LayerPin"),"LayerPin",false),"wrong identity");
            Reject(()=>Release.Parse(json,"LayerPin",false),"wrong app");
            Reject(()=>Release.Parse(json,"Inkdeck",true),"wrong type");
            Reject(()=>release.Verify(new MemoryStream(new byte[release.Size])),"tampered archive");
            Reject(()=>Installer.Transfer(new MemoryStream(new byte[2]),new MemoryStream(),1,CancellationToken.None,null),"oversize");
            Reject(()=>Installer.Transfer(new MemoryStream(new byte[2]),new MemoryStream(),3,CancellationToken.None,null),"truncated");
            foreach (var bad in new string[] { "../bin", "x/../../file", "C:/abs", "/unc", @"x\y", "x/NUL",
                "test/CON.txt", "space /file", "file.", "x/..", "y:file", "zero//file" })
                Reject(()=>Installer.ValidateName(bad),bad);
            Console.WriteLine("PASS release identity, RSA signature, size, digest and path limits");
            string dir = Path.Combine(folder,"Install test 中文");
            Directory.CreateDirectory(Path.Combine(dir,"_internal"));
            Directory.CreateDirectory(Path.Combine(dir,"data"));
            string exe = Path.Combine(dir,"Inkdeck.exe");
            string prefs = Path.Combine(dir,"settings.json");
            string note = Path.Combine(dir,"data","personal.note");
            string a = Path.Combine(dir,"_internal","app.dll");
            string b = Path.Combine(dir,"_internal","blocked.dll");
            string c = Path.Combine(dir,"_internal","new","app.dll");
            var original = new[] {exe, prefs, note, a, b};
            foreach (string file in original) File.WriteAllText(file, "old");
            Host h = new Host { Root=dir, Entry="Inkdeck.exe", Id="Inkdeck", Version="1.0.1", Previous=Installer.SHA(exe) };
            h.App = Process.GetCurrentProcess();
            string package = Path.Combine(folder, release.FileName);
            Reject(()=>Installer.Apply(h, release, package),"running editor");
            using (var done = Process.Start(new ProcessStartInfo(Path.Combine(Environment.SystemDirectory,"where.exe"),
                      "where.exe"){UseShellExecute=false,CreateNoWindow=true,RedirectStandardOutput=true}))
            {
                done.WaitForExit();
                h.App = done;
                foreach (string name in new [] {"Inkdeck/_internal/../data/personal.note", "Inkdeck/_internal/App.dll"})
                {
                    string bad = Zip(folder,name);
                    Reject(()=>Installer.Apply(h, Fake(bad), bad),"unsafe or duplicate archive path");
                }
                string good = Zip(folder,null);
                using (var lockFile = new FileStream(b,FileMode.Open,FileAccess.Read,FileShare.Read))
                    Reject(()=>Installer.Apply(h, Fake(good), good),"locked file");
                Require(original.All(f=>File.ReadAllText(f)=="old") && !File.Exists(c),"rollback over a lock");
                Require(!Directory.EnumerateDirectories(dir, ".update-*").Any(),"remove staging");
                Console.WriteLine("PASS process guard, collision, locked file rollback and removal of only new files");
                h.Version = release.Version;
                Reject(()=>Installer.Apply(h, release, package),"duplicate version");
                h.Version = "2.0.0";
                Reject(()=>Installer.Apply(h, release, package),"downgrade");
                h.Version = "1.0.1";
                TestUI(h, folder, feed);
                Require(File.ReadAllText(exe)=="new" && File.ReadAllText(a)=="new" && File.ReadAllText(c)=="new", "runtime");
                Require(File.ReadAllText(prefs)=="old" && File.ReadAllText(note)=="old","personal data");
                Console.WriteLine("PASS Settings to signed local upgrade, version checks, config and notes preserved");
            }
            foreach (var kv in Host.Entries)
            {
                var host = new Host { Id = kv.Key, Root = dir, Entry = Path.GetFileName(kv.Value) };
                Require(host.Relative(kv.Value) == host.Entry, kv.Key);
                string root = kv.Value.Substring(0, kv.Value.LastIndexOf('/') + 1);
                foreach (string name in new[] {"config.json","data/books/a.txt","settings.ini","author.txt","user.db","profile/history"})
                    Require(host.Relative(root+name) == null,kv.Key+" "+name);
            }
            Console.WriteLine("PASS all 15 install allowlists");
            return 0;
        }
        catch (Exception ex) { Console.WriteLine(ex); return 1; }
    }
}
