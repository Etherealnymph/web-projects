// Compile only in check-install.ps1. No product executable or MSI is launched.
// Exercise the actual client with public signed releases, never a private key.
using System;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Diagnostics;
using System.Threading;
using System.Collections.Generic;
using Etherealnymph.Updates;

internal static class CheckPackages
{
    static void Must(bool ok, string message) {
        if (!ok) throw new InvalidDataException(message);
    }

    static void Seed(string root, string file) {
        string path = Path.Combine(root,file);
        Directory.CreateDirectory(Path.GetDirectoryName(path));
        File.WriteAllText(path, "dummy previous version");
    }

    static void Check(string root, string feed, string id, Process stopped, bool script, bool msi) {
        string entry = script ? "SakuraRoute.pyw" : Path.GetFileName(Host.Entries[id]);
        string sandbox = Path.Combine(root, id + (script ? "-script" : "") + (msi ? "-msi" : ""));
        var h = new Host { Id=id, Root=sandbox, Version="0.0.1", Entry=entry, App=stopped, Script=script, Installed=msi };
        var r = Channel.Local(h, feed);
        string package = Channel.Prepare(r, CancellationToken.None, null);
        Must(!String.IsNullOrEmpty(r.LocalPath) && package == r.LocalPath, id + " local ZIP/MSI lookup");
        if (msi) {
            Console.WriteLine("PASS " + id + " " + r.Version + " MSI verified only");
            return;
        }
        Must(!Directory.Exists(sandbox), "Refusing to reuse an installation");
        Seed(sandbox, entry);
        h.Previous = Installer.SHA(h.Exe);
        if (id == "DshPetHud") Seed(sandbox, "bridge/bridge.js");
        if (id == "Starbloom" || id == "FieldDrift" || id == "SimQuest") Seed(sandbox, "web/index.html");
        if (id == "OrbitPix") Seed(sandbox, "OrbitPix.html");
        var personal = new[] { "settings.ini", "library/书架/随笔.md", "data/progress.json", "app/profile/user.db" };
        foreach (string file in personal) Seed(sandbox, file);
        Installer.Apply(h, r, package);
        Must(Installer.SHA(h.Exe) != h.Previous, "Executable not replaced");
        var expected = new HashSet<string>(personal,StringComparer.OrdinalIgnoreCase);
        using (var zip = ZipFile.OpenRead(package)) {
            foreach (var item in zip.Entries.Where(e => !e.FullName.EndsWith("/"))) {
                string name = h.Relative(item.FullName);
                if (name == null) continue;
                Must(expected.Add(name), id + " path collision");
                using (var f = item.Open())
                    Must(Installer.SHA(Path.Combine(sandbox,name)) == Installer.SHA(f), name);
            }
        }
        foreach (string file in personal) Must(File.ReadAllText(Path.Combine(sandbox,file)) == "dummy previous version", file);
        string[] required = id=="DshPetHud" ? new[] {"bridge/bridge.js"} :
            script ? new[] {"apply_rules.py", "UpdateClient/UpdateAgent.exe"} :
            id=="Inkdeck" ? new[] {"_internal/UpdateClient/UpdateAgent.exe"} :
            id=="GitHubDeploy" ? new[] {"deploy-to-github-runtime/UpdateClient/UpdateAgent.exe"} :
            id=="Riftwing" ? new[] {"Riftwing.html","WebView2Loader.dll"} :
            id=="OrbitPix" ? new[] {"OrbitPix.html"} :
            id=="StreamHarbor" ? new[] {"app/StreamHarbor.jar","runtime/bin/javaw.exe"} :
            (id=="Starbloom" || id=="FieldDrift" || id=="SimQuest") ? new[] {"web/index.html"} : new string[0];
        foreach (string name in required) Must(expected.Contains(name), id + " missing " + name);
        Must(!Directory.EnumerateDirectories(sandbox,".update-*").Any(),"Temp not removed");
        var files = Directory.GetFiles(sandbox,"*", SearchOption.AllDirectories).Select(
            f => f.Substring(sandbox.Length+1).Replace('\\','/'));
        Must(expected.SetEquals(files), id + " unexpected files");
        Console.WriteLine("PASS " + id + (script ? " (script)" : "") + " " + r.Version +
            " runtime files=" + (expected.Count-personal.Length) + " preferences, notes and progress intact");
    }

    static int Main(string[] args) {
        try {
            string root = AppDomain.CurrentDomain.BaseDirectory;
            using (var stopped = Process.Start(new ProcessStartInfo(Path.Combine(Environment.SystemDirectory,"where.exe"),"where.exe")
                { UseShellExecute=false,CreateNoWindow=true,RedirectStandardOutput=true })) {
                stopped.WaitForExit();
                foreach (var item in Host.Entries) {
                    string id = item.Key;
                    string file = Path.Combine(args[0],id+".json");
                    Check(root,file,id,stopped,false,false);
                    if (id=="SakuraRoute") Check(root,file,id,stopped,true,false);
                    if (id=="DshPetHud") Check(root,file,id,stopped,false,true);
                }
                if (args.Length>1) {
                    string more = Path.Combine(root,"independent");
                    Check(more,args[1],"DshPetHud",stopped,false,false);
                    Check(more,args[1],"DshPetHud",stopped,false,true);
                }
            }
            Console.WriteLine("PASS " + Host.Entries.Count + " Windows packages");
            return 0;
        }
        catch (Exception ex) { Console.WriteLine(ex); return 1; }
    }
}
