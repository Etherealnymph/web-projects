// This file is only compiled into the isolated smoke test, never the release.
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;

internal sealed partial class Studio
{
    // Prevent the embedded app from fetching any external HTTP(S) resources.
    private static void SimulateOffline(CoreWebView2 core)
    {
        core.AddWebResourceRequestedFilter("http*", CoreWebView2WebResourceContext.All,
            CoreWebView2WebResourceRequestSourceKinds.All);
        core.WebResourceRequested += (s, e) =>
        {
            if (!e.Request.Uri.StartsWith(Origin, StringComparison.Ordinal))
                e.Response = core.Environment.CreateWebResourceResponse(null, 503, "Offline", "");
        };
    }

    private async Task SavePreferences(string mode, bool defaults)
    {
        string saved = await view.CoreWebView2.ExecuteScriptAsync(@"(() => {
            const byId = id => document.getElementById(id);
            byId('settings').click();
            byId('theme').value = '" + mode + @"';
            byId('font').value = '" + (defaults ? "14" : "16") + @"';
            byId('cases').value = '" + (defaults ? "3" : "2") + @"';
            byId('win').value = '1024x680';
            byId('submit').click();
            return !byId('modal').open;
        })()");
        if (saved != "true") throw new Exception("Unable to save the settings from the dialog");
    }

    private async Task CheckTheme(CoreWebView2PreferredColorScheme preference, string expected)
    {
        var core = view.CoreWebView2;
        core.Profile.PreferredColorScheme = preference;
        string value = preference.ToString().ToLowerInvariant();
        for (int n = 0; n < 30; ++n)
        {
            await Task.Delay(100);
            if (await core.ExecuteScriptAsync("matchMedia('(prefers-color-scheme: " + value +
                ")').matches && document.documentElement.dataset.theme === '" + expected + "'") == "true") return;
        }
        throw new Exception("Theme not applied. Preferred " + preference + ", expected " + expected);
    }

    private static void VerifyExports(string marker, bool app)
    {
        foreach (string ext in new[] { ".png", ".gif", ".html" })
        {
            string path = Directory.GetFiles(Program.DataFolder, "smoke-" + marker + "*" + ext).Single();
            if (!app)
            {
                if (File.ReadAllText(path) != marker) throw new Exception("Blob download failed for " + ext);
                continue;
            }
            if (ext == ".html")
            {
                var text = File.ReadAllText(path);
                if (!text.Contains("<canvas") || !text.Contains(marker) || !text.Contains("openViewer"))
                    throw new Exception("HTML viewer is incomplete");
                continue;
            }
            using (Image image = Image.FromFile(path))
            {
                if (image.Width != 224 || image.Height != 176) throw new Exception("Unexpected size for " + ext);
                if (ext == ".gif" && image.GetFrameCount(FrameDimension.Time) != 12)
                    throw new Exception("Incorrect GIF frame count");
            }
        }
    }

    private async Task CheckVideo(CoreWebView2 core, string marker)
    {
        // Isolated profile. The sample movie and its optional installed voice
        // never leave the smoke-test directory.
        await core.ExecuteScriptAsync(@"(() => {
          let result = window.videoCheck = { status:'running',downloads:[] };
          chrome.webview.addEventListener('message',e=>{
            if(typeof e.data === 'string' && e.data.startsWith('download:'))result.downloads.push(e.data)
          });
          (async()=>{
            const wait=async(fn,ttl=10000)=>{
              const deadline=Date.now()+ttl;
              while(!fn()){if(Date.now()>deadline)throw Error('time limit: '+fn);await new Promise(r=>setTimeout(r,60))}
            };
            window.OrbitVideo.open();
            const dom=document.querySelector('#videoRoot').shadowRoot;
            const id=k=>dom.getElementById(k);
            const set=(k,v)=>{id(k).value=v;id(k).dispatchEvent(new Event('change'))};
            const tab=k=>dom.querySelector('[data-tab='+k+']').click();
            id('demo').click();
            set('filmName','video-" + marker + @"');
            set('cout','1.5');
            tab('voice');
            await wait(()=>id('voiceName').options.length>0);
            result.voices=id('voiceName').options.length;
            if(id('voiceName').value){
              set('targetLang','zh');
              const local=[...id('voiceName').options].find(x=>x.value==='zh-clear');
              if(local)id('voiceName').value=local.value;
              id('narration').value=local?'你好世界':'Hello world';
              id('narrate').click();
              await new Promise(r=>setTimeout(r,180));
              await wait(()=>id('soundList').querySelector('.cue') || !id('task').open);
              if(!id('soundList').querySelector('.cue'))throw Error(id('toast').textContent);
              result.voice=id('voiceName').value;
            }
            tab('output');
            set('width','384');set('fps','15');set('scope','one');
            id('save').click();
            await wait(()=>result.downloads.length || !id('task').open);
            await wait(()=>result.downloads.length,5000);
            if(result.downloads[0]!=='download:complete')throw Error('save failure');
            result.status='done';
          })().catch(e=>{result.status='error';result.reason=String(e);
            result.message=document.querySelector('#videoRoot').shadowRoot?.getElementById('toast')?.textContent});
        })()");
        for (int i=0; i<200; ++i)
        {
            await Task.Delay(100);
            string status=await core.ExecuteScriptAsync("window.videoCheck.status");
            if (status != "\"running\"") break;
        }
        var payload = await core.ExecuteScriptAsync("window.videoCheck");
        File.WriteAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "video.log"), payload);
        if (await core.ExecuteScriptAsync("window.videoCheck.status==='done'") != "true")
            throw new Exception("Native video check failed: " + payload);
        string file = Directory.GetFiles(Program.DataFolder, "video-" + marker + "*.mp4").Single();
        if (new FileInfo(file).Length < 512) throw new Exception("Empty MP4");
    }

    private async void CheckPage(object sender, CoreWebView2NavigationCompletedEventArgs args)
    {
        try
        {
            if (!args.IsSuccess) throw new Exception("Navigation failed: " + args.WebErrorStatus);
            string marker = Guid.ParseExact(Environment.GetCommandLineArgs()[1], "N").ToString("N");
            string step = Environment.GetCommandLineArgs()[2];
            var core = view.CoreWebView2;
            string loaded = await core.ExecuteScriptAsync(@"!!(
                location.origin === 'https://orbitpix.invalid' && isSecureContext &&
                document.querySelector('input[type=file][multiple]') &&
                document.documentElement.dataset.theme &&
                document.querySelector('canvas')?.width !== 0
            )");
            if (loaded != "true") throw new Exception("Embedded page is incomplete: " + await core.ExecuteScriptAsync(
                "[location.origin, document.title, document.documentElement.dataset.theme, document.body.innerText.slice(0,200)]"));
            bool app = await core.ExecuteScriptAsync("!!document.getElementById('model')") == "true";
            if (step == "write")
            {
                await Task.Delay(700);
                if (app) await SavePreferences("dark", false);
                else await core.ExecuteScriptAsync("chrome.webview.postMessage('window-size:1024x680')");
                await core.ExecuteScriptAsync(@"
                    (() => {
                        const token = '" + marker + @"';
                        localStorage.setItem('orbitpix-windows-test', token);
                        const files = [['png','image/png'], ['gif','image/gif'], ['html','text/html']];
                        const byId = id => document.getElementById(id);
                        window.testResult = [];
                        function download() {
                            if (!files.length) return;
                            const [ext, type] = files.shift();
                            if (byId('model')) {
                                if (ext === 'png') {
                                    byId('rename').click();
                                    byId('newName').value = 'smoke-' + token;
                                    byId('submit').click();
                                    const before = byId('angle').textContent;
                                    byId('right').click();
                                    if (before === byId('angle').textContent) {
                                        testResult.push('Rotation did not work');
                                        return;
                                    }
                                }
                                byId('export').click();
                                document.querySelector('[data-export=' + ext + ']').click();
                                if (ext !== 'html') {
                                    byId('width').value = 224;
                                    byId('height').value = 176;
                                    if (ext === 'gif') byId('frames').value = 12;
                                    else byId('presets').children[1].click();
                                }
                                byId('submit').click();
                                return;
                            }
                            const a = document.createElement('a');
                            a.href = URL.createObjectURL(new Blob([token], {type}));
                            a.download = 'smoke-' + token + '.' + ext;
                            document.body.append(a);
                            a.click();
                            a.remove();
                        }
                        chrome.webview.addEventListener('message', e => {
                            window.testResult.push(e.data);
                            setTimeout(download, 100);
                        });
                        setTimeout(download, 6000);
                    })()");
                await Task.Delay(6000);
                for (int n = 0; n < 160 && await core.ExecuteScriptAsync("testResult.length") != "3"; ++n) await Task.Delay(100);
                if (await core.ExecuteScriptAsync("testResult.length===3 && testResult.every(x=>x==='download:complete')") != "true")
                    throw new Exception("Download callback failed: " + await core.ExecuteScriptAsync(
                        "[testResult, document.querySelector('dialog')?.innerText]"));
                VerifyExports(marker, app);
                if (!File.Exists(sizePath) || File.ReadAllText(sizePath) != "1024x680")
                    throw new Exception("Saving the launch size failed");
            }
            else
            {
                string previous = await core.ExecuteScriptAsync("localStorage.getItem('orbitpix-windows-test')");
                if (previous != "\"" + marker + "\"") throw new Exception("localStorage was not restored");
                var area = Screen.FromHandle(Handle).WorkingArea;
                double dpi = GetDpiForWindow(Handle) / 96.0;
                if ((Width < area.Width && Math.Abs(ClientSize.Width / dpi - 1024) > 1) ||
                    (Height < area.Height && Math.Abs(ClientSize.Height / dpi - 680) > 1))
                    throw new Exception("Window dimensions not restored: " + ClientSize);
                if (app)
                {
                    if (await core.ExecuteScriptAsync(@"document.documentElement.style.fontSize === '16px' &&
                        document.getElementById('amount').textContent === '2'") != "true")
                        throw new Exception("Font size or result count was not restored");
                    await CheckTheme(CoreWebView2PreferredColorScheme.Light, "dark");
                    await SavePreferences("light", false);
                    await CheckTheme(CoreWebView2PreferredColorScheme.Dark, "light");
                    await SavePreferences("system", true);
                    await CheckTheme(CoreWebView2PreferredColorScheme.Dark, "dark");
                    await CheckTheme(CoreWebView2PreferredColorScheme.Light, "light");
                    core.Profile.PreferredColorScheme = CoreWebView2PreferredColorScheme.Auto;
                    await Task.Delay(700);
                    if (await core.ExecuteScriptAsync(@"!!document.getElementById('model').getContext('webgl2') &&
                        !!document.querySelector('#gallery img') && !!document.querySelector('#list img')") != "true")
                        throw new Exception("Offline WebGL preview was not ready");
                }
                using (var output = File.Create(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "preview.png")))
                    await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, output);
                if (app) await CheckVideo(core, marker);
            }
            string details = await core.ExecuteScriptAsync(
                "[document.title, document.documentElement.dataset.theme, innerWidth, innerHeight, devicePixelRatio]");
            File.WriteAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, step + ".log"), "OK " + step + " " + details);
        }
        catch (Exception ex) { Program.Error(ex); }
        finally { Close(); }
    }
}
