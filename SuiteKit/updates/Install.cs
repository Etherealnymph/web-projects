// Restrict the signed release to this product's runtime. Never mirror a whole ZIP over a user's folder.
using System;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Diagnostics;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Threading;

namespace Etherealnymph.Updates
{
    internal sealed class Host
    {
        internal static readonly Dictionary<string, string> Entries = new Dictionary<string, string> {
            { "CodexSwitcher", "CodexSwitcher_WinEXE_Builder/CodexSwitcher.exe" },
            { "DeepSeekDSH", "Windows/DeepSeekDSH.exe" },
            { "PermElevationTool", "Windows/PermElevationTool.exe" },
            { "GitHubDeploy", "deploy-to-github/deploy-to-github.exe" },
            { "Inkdeck", "Inkdeck/Inkdeck.exe" },
            { "DshPetHud", "Portable/PetHud.exe" },
            { "LayerPin", "LayerPin/LayerPin.exe" },
            { "FolioNest", "FolioNest/FolioNest.exe" },
            { "PocketArcade", "PocketArcade/PocketArcade.exe" },
            { "OrbitPix", "OrbitPix-Windows.exe" },
            { "Riftwing", "Riftwing/Riftwing.exe" },
            { "StreamHarbor", "Windows/StreamHarbor.exe" },
            { "FieldDrift", "FieldDrift/FieldDrift.exe" },
            { "SimQuest", "SimQuest/SimQuest.exe" },
            { "Starbloom", "Starbloom/Starbloom.exe" },
            { "SakuraRoute", "SakuraRoute/SakuraRoute.exe" }
        };
        internal string Id, Version, Root, Entry, Previous;
        internal bool Installed, Script, DownloadOnly;
        internal Process App;

        internal string Exe { get { return Path.Combine(Root, Entry); } }
        internal bool Exited { get { return App != null && App.HasExited; } }
        internal string Title { get { return Id == "GitHubDeploy" ? "GitHub Deploy" : Id == "FieldDrift" ? "Field Drift" : Id; } }

        internal static Host Read(string[] args)
        {
            int pid;
            if ((args.Length != 3 && !(args.Length == 4 && args[0] == "SakuraRoute" && args[3] == "local-script")) || !Entries.ContainsKey(args[0]) || !Release.ValidVersion(args[1]) ||
                !Int32.TryParse(args[2], out pid) || pid <= 0)
                throw new ArgumentException("请在软件的设置中检查更新。");
            var host = new Host { Id = args[0], Version = args[1], App = Process.GetProcessById(pid) };
            string path = Path.GetFullPath(host.App.MainModule.FileName);
            string exe = Path.GetFileName(path);
            host.Entry = Path.GetFileName(Entries[host.Id]);
            host.Root = Path.GetDirectoryName(path);
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            if (host.Id == "StreamHarbor" && String.Equals(exe, "javaw.exe", StringComparison.OrdinalIgnoreCase))
            {
                host.Root = Path.GetFullPath(Path.Combine(host.Root, "..", ".."));
                path = Path.Combine(host.Root, host.Entry);
                if (!String.Equals(Path.Combine(host.Root, "runtime", "bin", "javaw.exe"), host.App.MainModule.FileName,
                                    StringComparison.OrdinalIgnoreCase)) host.DownloadOnly = true;
            }
            else if (host.Id == "SakuraRoute" && args.Length == 4 && (exe == "pythonw.exe" || exe == "python.exe"))
            {
                host.Script = true;
                host.Root = Path.Combine(local, "SakuraCat-Rules");
                host.Entry = "SakuraRoute.pyw";
                if (!File.Exists(host.Exe) || !File.Exists(Path.Combine(host.Root, "apply_rules.py")))
                    host.DownloadOnly = true;
            }
            else if (!String.Equals(exe, host.Entry, StringComparison.OrdinalIgnoreCase))
                host.DownloadOnly = true;
            if (host.Id == "DshPetHud")
                host.Installed = String.Equals(host.Root, Path.Combine(local, "Programs", "DshPetHud"), StringComparison.OrdinalIgnoreCase);
            if (!host.DownloadOnly)
            {
                try
                {
                    if (host.Root.StartsWith(@"\\") || host.Root.Length <= 3) throw new IOException();
                    Installer.Regular(host.Root);
                    Installer.Regular(host.Exe);
                    host.Previous = Installer.SHA(host.Exe);
                }
                catch { host.DownloadOnly = true; }
            }
            return host;
        }

        internal string Relative(string file)
        {
            string entry = Script ? "SakuraRoute/src/SakuraRoute.pyw" : Entries[Id];
            if (Id == "DshPetHud" && file.StartsWith("DshPetHud/", StringComparison.Ordinal)) entry = "DshPetHud/PetHud.exe";
            string prefix = entry.Substring(0, entry.LastIndexOf('/') + 1);
            if (!file.StartsWith(prefix, StringComparison.Ordinal)) return null;
            string rel = file.Substring(prefix.Length);
            if (rel == Entry) return rel;
            switch (Id)
            {
                case "DshPetHud":
                    // A direct Desktop copy may have no bridge. Never create an unrelated Desktop\bridge.
                    if (rel=="bridge/bridge.js" && File.Exists(Path.Combine(Root,"bridge","bridge.js"))) return rel;
                    if (rel=="icon.ico" && File.Exists(Path.Combine(Root,"bridge","bridge.js"))) return rel;
                    break;
                case "SakuraRoute":
                    if (Script && new[] { "apply_rules.py","appearance.py","geo.py","artwork.py","retry_watch.py",
                        "sites.py","suite_update.py","UpdateClient/UpdateAgent.exe" }.Contains(rel)) return rel;
                    break;
                case "GitHubDeploy":
                    if (rel.StartsWith("deploy-to-github-runtime/", StringComparison.Ordinal)) return rel;
                    break;
                case "Inkdeck":
                    if (rel.StartsWith("_internal/", StringComparison.Ordinal)) return rel;
                    break;
                case "Riftwing":
                    if (new[] { "Microsoft.Web.WebView2.Core.dll", "Microsoft.Web.WebView2.WinForms.dll",
                        "WebView2Loader.dll", "Riftwing.html" }.Contains(rel)) return rel;
                    break;
                case "StreamHarbor":
                    if ((rel.StartsWith("app/", StringComparison.Ordinal) && rel.EndsWith(".jar", StringComparison.Ordinal))
                        || rel.StartsWith("runtime/", StringComparison.Ordinal)) return rel;
                    break;
                case "Starbloom":
                case "FieldDrift":
                case "SimQuest":
                    if (rel.StartsWith("web/", StringComparison.Ordinal) && File.Exists(Path.Combine(Root, "web", "index.html"))) return rel;
                    break;
                case "OrbitPix":
                    if (rel == "OrbitPix.html" && File.Exists(Path.Combine(Root, rel))) return rel;
                    break;
            }
            return null;
        }
    }

    internal sealed class Installer
    {
        internal static void Regular(string file)
        {
            if ((File.GetAttributes(file) & FileAttributes.ReparsePoint) != 0)
                throw new IOException("检测到链接目录或文件。请另存安装包后手动更新。");
        }

        internal static string SHA(Stream source)
        {
            using (SHA256 hasher = SHA256.Create())
                return BitConverter.ToString(hasher.ComputeHash(source)).Replace("-", "").ToLowerInvariant();
        }
        internal static string SHA(string file)
        {
            using (FileStream f = File.OpenRead(file)) return SHA(f);
        }

        internal static void ValidateName(string name)
        {
            if (name.Length == 0 || name.Contains("\\") || name.Length > 236)
                throw new InvalidDataException("安装包中的路径无效。");
            foreach (string x in name.Split('/'))
                if (x.Length == 0 || x.EndsWith(".") || x.EndsWith(" ") || x.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0 ||
                    Regex.IsMatch(x, @"^(CON|PRN|AUX|NUL|COM\d|LPT\d)(\.|$)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant))
                    throw new InvalidDataException("安装包中的文件名无效。");
        }

        internal static string Target(string root, string relative, bool create)
        {
            ValidateName(relative);
            Regular(root);
            string path = root;
            string[] dirs = relative.Split('/');
            for (int i = 0; i < dirs.Length; i++)
            {
                path = Path.Combine(path, dirs[i]);
                bool directory = i != dirs.Length - 1;
                try
                {
                    var attributes = File.GetAttributes(path);
                    if ((attributes & FileAttributes.ReparsePoint) != 0 || directory != ((attributes & FileAttributes.Directory) != 0))
                        throw new IOException("安装路径中存在链接或同名文件。");
                }
                catch (FileNotFoundException) { if (create && directory) { Directory.CreateDirectory(path); Regular(path); } }
                catch (DirectoryNotFoundException) { if (create && directory) { Directory.CreateDirectory(path); Regular(path); } }
            }
            return path;
        }

        internal static void Transfer(Stream from, Stream to, long limit, CancellationToken cancel, Action<long> progress)
        {
            byte[] buffer = new byte[81920];
            long total = 0;
            int n;
            while ((n = from.Read(buffer, 0, buffer.Length)) != 0)
            {
                cancel.ThrowIfCancellationRequested();
                total += n;
                if (total > limit) throw new InvalidDataException("文件超出发布清单声明的大小。");
                to.Write(buffer, 0, n);
                if (progress != null) progress(total);
            }
            if (total != limit) throw new InvalidDataException("文件不完整。请重试下载。");
        }

        sealed class Change
        {
            internal string Relative, Saved, Prepared, Original, Hash;
            internal bool Applied;
        }
        internal static void Apply(Host host, Release release, string package)
        {
            if (host.DownloadOnly || host.Installed || !host.Exited || release.Id != host.Id ||
                new Version(host.Version) >= new Version(release.Version)) throw new InvalidOperationException("请退出原程序后再更新。");
            Regular(host.Root);
            Regular(host.Exe);
            if (SHA(host.Exe) != host.Previous)
                throw new IOException("软件已被其他进程更新，请重新检查版本。");
            string temp = Path.Combine(host.Root, ".update-" + Guid.NewGuid().ToString("N"));
            var changes = new List<Change>();
            var names = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            bool preserve = false;
            try
            {
                Directory.CreateDirectory(temp);
                Regular(temp);
                using (var input = File.OpenRead(package))
                {
                    release.Verify(input);
                    input.Position = 0;
                    using (var archive = new ZipArchive(input, ZipArchiveMode.Read))
                    {
                        long bytes = 0;
                        if (archive.Entries.Count > 6500) throw new InvalidDataException("安装包条目过多。");
                        foreach (ZipArchiveEntry z in archive.Entries)
                        {
                            if (z.FullName.EndsWith("/")) continue;
                            ValidateName(z.FullName);
                            string relative = host.Relative(z.FullName);
                            if (relative == null) continue;
                            if (!names.Add(relative) || z.Length < 0 || z.Length > 512 * 1024 * 1024L ||
                                (bytes += z.Length) > 1024 * 1024 * 1024L)
                                throw new InvalidDataException("安装包含有重复或过大的文件。");
                            string target = Target(host.Root, relative, false);
                            var change = new Change {
                                Relative = relative, Original = File.Exists(target) ? SHA(target) : null,
                                Saved = Path.Combine(temp, changes.Count + ".old"),
                                Prepared = Path.Combine(temp, changes.Count + ".new") };
                            changes.Add(change);
                            using (Stream source = z.Open())
                            using (var output = new FileStream(change.Prepared, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                            {
                                Transfer(source, output, z.Length, CancellationToken.None, null);
                                output.Flush(true);
                            }
                            change.Hash = SHA(change.Prepared);
                        }
                    }
                }
                if (!names.Contains(host.Entry)) throw new InvalidDataException("安装包缺少对应的主程序。");
                // Replace the main program last. The staging directory is on the same volume.
                changes = changes.OrderBy(x => x.Relative == host.Entry ? 1 : 0).ToList();
                foreach (Change change in changes)
                {
                    string target = Target(host.Root, change.Relative, true);
                    if (change.Original == change.Hash) continue;
                    if (change.Original != null)
                    {
                        if (SHA(target) != change.Original) throw new IOException("更新期间有文件发生变化。");
                        File.Replace(change.Prepared, target, change.Saved, false);
                    }
                    else File.Move(change.Prepared, target);
                    change.Applied = true;
                    if (SHA(target) != change.Hash) throw new IOException("替换后文件校验未通过。");
                }
            }
            catch (Exception ex)
            {
                for (int i = changes.Count - 1; i >= 0; --i)
                {
                    Change change = changes[i];
                    if (!change.Applied && !File.Exists(change.Saved)) continue;
                    try
                    {
                        string target = Target(host.Root, change.Relative, false);
                        if (File.Exists(target))
                        {
                            if (SHA(target) != change.Hash) throw new IOException();
                            if (change.Original == null) File.Delete(target);
                            else File.Replace(change.Saved, target, null, false);
                        }
                        else if (change.Original != null) File.Move(change.Saved, target);
                        if (change.Original != null && SHA(target) != change.Original) throw new IOException();
                    }
                    catch { preserve = true; }
                }
                if (preserve) throw new IOException("还原时有文件被占用，请保留备份目录 " + temp, ex);
                throw;
            }
            finally
            {
                if (!preserve)
                {
                    try
                    {
                        foreach (Change change in changes)
                        {
                            if (File.Exists(change.Prepared)) File.Delete(change.Prepared);
                            if (File.Exists(change.Saved)) File.Delete(change.Saved);
                        }
                        if (Directory.Exists(temp)) Directory.Delete(temp, false);
                    }
                    catch (IOException) { }
                    catch (UnauthorizedAccessException) { }
                }
            }
        }
    }
}
