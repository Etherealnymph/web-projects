using System;
using System.Diagnostics;
using System.Reflection;
using System.Security.Principal;
using System.Windows.Forms;
using Etherealnymph.Updates;

// These three existing programs may already be elevated.
// In that case use the linked read-only view and do not start another process.
internal static class BuilderUpdates
{
    public static void Open(string id)
    {
        try
        {
            using (var identity = WindowsIdentity.GetCurrent())
            {
                if (!new WindowsPrincipal(identity).IsInRole(WindowsBuiltInRole.Administrator))
                {
                    UpdateLauncher.Open(id);
                    return;
                }
            }
            string version = Assembly.GetExecutingAssembly().GetName().Version.ToString(3);
            Host h = Host.Read(new string[] { id, version, Process.GetCurrentProcess().Id.ToString() });
            h.DownloadOnly = true;
            using (var form = new UpdateForm(h)) form.ShowDialog(Form.ActiveForm);
        }
        catch (Exception) { MessageBox.Show("暂时无法检查更新，请在普通权限下重试。", id); }
    }
}
