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
    async Task WaitForScript(CoreWebView2 core,string condition,string description) {
        for(int i=0;i<120;i++){
            if(await core.ExecuteScriptAsync("Boolean("+condition+")")=="true")return;
            await Task.Delay(100);
        }
        throw new TimeoutException(description);
    }
    async Task TestStarbloom(CoreWebView2 core){
        await core.ExecuteScriptAsync("document.querySelector('[data-act=places]').click();document.querySelector('[data-act=tab-wild]').click()");
        await WaitForScript(core,"document.querySelectorAll('.postcard').length===15","Mount atlas");
        await core.ExecuteScriptAsync("document.querySelector('[data-act=visit-azure]').click();document.querySelector('[data-act=meet]').click()");
        await WaitForScript(core,"document.querySelector('#ui').dataset.travel==='riding'&&document.querySelector('#who').textContent==='青龙'","Mount");
        await core.ExecuteScriptAsync("document.querySelector('[data-act=pilot]').click();const power=document.getElementById('throttle');power.value=14;power.dispatchEvent(new Event('input'))");
        await WaitForScript(core,"document.querySelector('#ui').dataset.ride==='free'&&+document.getElementById('velocity').textContent>9","Pilot speed");
        await core.ExecuteScriptAsync("document.querySelector('[data-act=brake]').click()");
        await WaitForScript(core,"+document.getElementById('velocity').textContent===0","Hover");
        await core.ExecuteScriptAsync("document.querySelector('[data-act=brake]').click();document.querySelector('[data-act=follow]').click()");
        await WaitForScript(core,"document.querySelector('#ui').dataset.ride==='follow'&&document.getElementById('power').hidden","Return to follow");
        await core.ExecuteScriptAsync("document.querySelector('[data-act=view]').click()");
        await WaitForScript(core,"document.querySelector('#range').textContent==='第一人称'","Riding camera");
        await core.ExecuteScriptAsync("document.querySelector('[data-act=meet]').click();document.querySelector('[data-act=places]').click();document.querySelector('[data-act=tab-myth]').click();document.querySelector('[data-act=visit-rabbit]').click();document.querySelector('[data-act=meet]').click()");
        await WaitForScript(core,"document.querySelector('#ui').dataset.travel==='reading'&&document.querySelector('#chapter').textContent==='玉兔捣药'","Moon story");
        File.WriteAllText(Path.Combine(Entry.Home,"journey.txt"),"PASS atlas, Azure Dragon, free steering, throttle, hover, follow, first person, dismount and Moon story");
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
                if(a.Source!=Origin+"index.html"&&a.Source!=Origin+"lab.html")return;
                string mode=a.TryGetWebMessageAsString();
                if(mode=="ethereal:updates"){if(!Entry.Test)UpdateLauncher.Open(Assembly.GetExecutingAssembly().GetName().Name);return;}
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
                    await WaitForScript(core,"document.querySelector('canvas')?.width>0&&(document.querySelector('#loading')?.hidden??true)","Canvas");
                    await Task.Delay(220);
                    string output=await core.ExecuteScriptAsync("document.title+' '+document.querySelector('canvas').width+' '+(document.querySelector('#loading')?.hidden??true)");
                    if(output=="null"||!output.Contains("true"))throw new Exception("Scene did not load: "+output);
                    File.WriteAllText(Path.Combine(Entry.Home,"smoke.txt"),output);
                    using(var stream=File.Create(Path.Combine(Entry.Home,"preview.png")))
                        await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,stream);
                    if(output.Contains("Starbloom"))await TestStarbloom(core);
                    else {
                        await WaitForScript(core,"document.documentElement.dataset.ready==='true'&&Space.current.levels.length>=7","Spatial view");
                        await core.ExecuteScriptAsync("Space.act('view-1'); Space.act('view-2')");
                        await WaitForScript(core,"Space.ctl.mode===2&&Space.renderer.info.render.triangles>0","First person");
                        if(output.Contains("SimQuest")){
                            await core.ExecuteScriptAsync("Space.act('change-scale')");
                            await WaitForScript(core,"Space.current.die===true","Die view");
                        }
                        await core.ExecuteScriptAsync("Space.act('view-0'); Space.act('map')");
                        await WaitForScript(core,"document.getElementById('dialog').open","Task map");
                        await core.ExecuteScriptAsync("Space.act('close'); Space.act('level-0')");
                        File.WriteAllText(Path.Combine(Entry.Home,"spatial.txt"),"PASS WebGL camera, task map and reset");
                    }
                }catch(Exception error){Entry.Fail(error);}
                Close();
            };
            core.Navigate(Origin+"index.html");
        }catch(Exception error){Entry.Fail(error);Close();}
    }
}
