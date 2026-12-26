// Run on the release workstation only. Do not ship private signing material.
using System;
using System.IO;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;

internal static class ReleaseSigner
{
    static void WriteOnce(string path, byte[] bytes)
    {
        using (FileStream f = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None))
        {
            f.Write(bytes, 0, bytes.Length);
            f.Flush(true);
        }
    }

    public static int Main(string[] args)
    {
        try
        {
            string root = Environment.GetEnvironmentVariable("SUITE_RELEASE_IDENTITY");
            if (String.IsNullOrWhiteSpace(root)) root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
                "1101", "_tools", "ReleaseSigning");
            if (!Path.IsPathRooted(root)) throw new ArgumentException("Release signing folder must be absolute.");
            string key = Path.Combine(root, "updates-v1.dpapi");
            string publicKey = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "update-public.xml");
            using (var rsa = new RSACryptoServiceProvider(3072, new CspParameters(24)))
            {
                rsa.PersistKeyInCsp = false;
                if (args.Length == 1 && args[0] == "init")
                {
                    if (File.Exists(publicKey) || File.Exists(key))
                        throw new InvalidOperationException("Release identity already exists.");
                    Directory.CreateDirectory(root);
                    byte[] raw = rsa.ExportCspBlob(true);
                    try { WriteOnce(key, ProtectedData.Protect(raw, null, DataProtectionScope.CurrentUser)); }
                    finally { Array.Clear(raw, 0, raw.Length); }
                    WriteOnce(publicKey, Encoding.ASCII.GetBytes(rsa.ToXmlString(false)));
                    Console.WriteLine("Created a user-protected signing identity and exported its public verification key.");
                    return 0;
                }
                if (args.Length != 2 || args[0] != "sign")
                    throw new ArgumentException("Use init once, or sign <release record file>.");
                byte[] blob = ProtectedData.Unprotect(File.ReadAllBytes(key), null, DataProtectionScope.CurrentUser);
                try { rsa.ImportCspBlob(blob); }
                finally { Array.Clear(blob, 0, blob.Length); }
                if (rsa.ToXmlString(false) != File.ReadAllText(publicKey).Trim())
                    throw new InvalidOperationException("Incorrect release identity.");
                byte[] message = File.ReadAllBytes(args[1]);
                if (message.Length > 1024 || !Regex.IsMatch(Encoding.UTF8.GetString(message),
                    @"\AEtherealnymph/Windows/v1\n[A-Za-z][A-Za-z0-9]+\n[0-9]+\.[0-9]+\.[0-9]+\n[0-9]{4}-[0-9]{2}-[0-9]{2}\n[A-Za-z0-9._-]+\.(zip|msi)\n[1-9][0-9]*\n[a-f0-9]{64}\n\z"))
                    throw new ArgumentException("Unexpected release record.");
                Console.WriteLine(Convert.ToBase64String(rsa.SignData(message, "SHA256")));
                return 0;
            }
        }
        catch (Exception ex) { Console.Error.WriteLine(ex.Message); return 1; }
    }
}
