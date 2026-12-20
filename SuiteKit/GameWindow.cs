using System;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Win32;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

// Compiled with the same self-contained WebView2 bootstrap as PocketArcade.
internal sealed class ArcadeWindow : Form {
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr hwnd,int attribute,ref int value,int size);
    const string Origin="https://sky.local/";
    const string Author="https://etherealnymph.github.io/web-projects/index.html";
    readonly string sizePath=Path.Combine(Entry.Home,"view-size.txt");
    WebView2 view;
    public ArcadeWindow(){
        Text=Assembly.GetExecutingAssembly().GetName().Name;
        BackColor=Color.FromArgb(8,16,36);
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;
        string preset=File.Exists(sizePath)?File.ReadAllText(sizePath):"regular";
        Rectangle work=Screen.FromPoint(Cursor.Position).WorkingArea;
        int width=preset=="wide"?1632:preset=="small"?960:1280;
        MinimumSize=new Size(480,390);
        Size=new Size(Math.Min(width,work.Width),Math.Min(width*10/16,work.Height));
        if(Entry.Test){ ShowInTaskbar=false;Opacity=0;}
        Shown+=Launch;
    }
    async void Launch(object sender,EventArgs args){
        try{
            int dark=1;DwmSetWindowAttribute(Handle,20,ref dark,4);
            CoreWebView2Environment.SetLoaderDllFolderPath(Entry.Bundle);
            view=new WebView2{Dock=DockStyle.Fill,DefaultBackgroundColor=BackColor};
            Controls.Add(view);
            var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Entry.Home,"profile"));
            await view.EnsureCoreWebView2Async(env);
            var core=view.CoreWebView2;
            core.Settings.AreDefaultContextMenusEnabled=false;
            core.Settings.AreDevToolsEnabled=false;
            core.Settings.IsZoomControlEnabled=false;
            core.Settings.IsStatusBarEnabled=false;
            core.SetVirtualHostNameToFolderMapping("sky.local",Path.Combine(Entry.Bundle,"web"),CoreWebView2HostResourceAccessKind.Deny);
            core.NavigationStarting+=(s,a)=>{if(!a.Uri.StartsWith(Origin,StringComparison.Ordinal))a.Cancel=true;};
            core.NewWindowRequested+=(s,a)=>{
                a.Handled=true;
                if(a.IsUserInitiated&&(a.Uri==Author||a.Uri=="https://www.particleincell.com/2011/vxb-rotation/")){
                    try{System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(a.Uri){UseShellExecute=true});}
                    catch{MessageBox.Show("请在浏览器打开 "+a.Uri);}
                }
            };
            core.WebMessageReceived+=(s,a)=>{
                if(a.Source!=Origin+"index.html")return;
                string mode=a.TryGetWebMessageAsString();
                if(new[]{"small","regular","wide"}.Contains(mode)&&!Entry.Test)try{File.WriteAllText(sizePath,mode);}catch(IOException){}
            };
            core.ContainsFullScreenElementChanged+=(s,a)=>{
                bool full=core.ContainsFullScreenElement;
                if(full){FormBorderStyle=FormBorderStyle.None;WindowState=FormWindowState.Maximized;}
                else{WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.Sizable;}
            };
            core.DocumentTitleChanged+=(s,a)=>Text=core.DocumentTitle;
            core.NavigationCompleted+=async (s,a)=>{
                if(!a.IsSuccess){Entry.Fail(new IOException(a.WebErrorStatus.ToString()));Close();return;}
                await core.ExecuteScriptAsync(@"(()=>{const r=document.documentElement;
                  const send=()=>{const k=r.dataset.width||r.dataset.size;if(k)chrome.webview.postMessage(k);};
                  new MutationObserver(send).observe(r,{attributes:true,attributeFilter:['data-width','data-size']});send()})()");
                if(!Entry.Test)return;
                try{
                    await Task.Delay(1750);
                    string output=await core.ExecuteScriptAsync("document.title+' '+document.querySelector('canvas').width+' '+(document.querySelector('#loading')?.hidden??true)");
                    if(output=="null"||!output.Contains("true"))throw new Exception("Scene did not load: "+output);
                    File.WriteAllText(Path.Combine(Entry.Home,"smoke.txt"),output);
                    using(var stream=File.Create(Path.Combine(Entry.Home,"preview.png")))
                        await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,stream);
                }catch(Exception error){Entry.Fail(error);}
                Close();
            };
            core.Navigate(Origin+"index.html");
        }catch(Exception error){Entry.Fail(error);Close();}
    }
}
