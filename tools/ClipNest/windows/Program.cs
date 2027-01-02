using System;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using System.Threading;
using System.Runtime.InteropServices;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using System.Text;
using System.Net;
using System.Drawing;
using System.IO.Compression;
using System.Linq;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Win32;
using Map = System.Collections.Generic.Dictionary<string,object>;

namespace ClipNest {
  static class Program {
    public static readonly string Home =
#if TEST
      Path.Combine(Environment.CurrentDirectory, "ClipNest-Test-"+Guid.NewGuid().ToString("N"));
#else
      Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"ClipNest");
#endif
    public static byte[] Resource(string key) {
      using(var input=Assembly.GetExecutingAssembly().GetManifestResourceStream(key))
      using(var ms=new MemoryStream()) {input.CopyTo(ms);return ms.ToArray();}
    }
    public static string Text(string name) {return Encoding.UTF8.GetString(Resource(name));}
    [STAThread] static void Main() {
      AppDomain.CurrentDomain.AssemblyResolve+=(s,e)=>{
        string name=new AssemblyName(e.Name).Name;
        if(name=="Microsoft.Web.WebView2.Core"||name=="Microsoft.Web.WebView2.WinForms")
          return Assembly.Load(Resource(name+".dll"));
        return null;
      };
      using(var gate=new Mutex(true,@"Local\ClipNest-"+Path.GetFileName(Home),out created)) {
        if(!created){PostMessage((IntPtr)0xffff,ShowMessage,IntPtr.Zero,IntPtr.Zero);return;}
        try {
          Directory.CreateDirectory(Home);
          string dll=Path.Combine(Home,"WebView2Loader.dll");
          byte[] payload=Resource("WebView2Loader.dll");
          if(!File.Exists(dll)||!File.ReadAllBytes(dll).SequenceEqual(payload)) File.WriteAllBytes(dll,payload);
          Application.EnableVisualStyles();
          Application.SetCompatibleTextRenderingDefault(false);
          Application.Run(new Host());
        } catch(Exception e){Error(e);}
      }
    }
    public static void Error(Exception e) {
#if TEST
      File.WriteAllText("smoke-error.txt",e.ToString()); Environment.Exit(1);
#else
      MessageBox.Show("无法启动，请确认已安装 Microsoft Edge WebView2 运行时。\n"+e.Message,"ClipNest",MessageBoxButtons.OK,MessageBoxIcon.Error);
#endif
    }
    static bool created;
    public static readonly int ShowMessage=RegisterWindowMessage("ClipNest.Etherealnymph.Show");
    [DllImport("user32.dll")] static extern int RegisterWindowMessage(string title);
    [DllImport("user32.dll")] static extern bool PostMessage(IntPtr handle,int msg,IntPtr a,IntPtr b);
  }

  sealed class Host: Form {
    [DllImport("user32.dll")] static extern bool AddClipboardFormatListener(IntPtr h);
    [DllImport("user32.dll")] static extern bool RemoveClipboardFormatListener(IntPtr h);
    [DllImport("user32.dll")] static extern uint GetClipboardSequenceNumber();
    [DllImport("user32.dll", SetLastError=true)] static extern bool RegisterHotKey(IntPtr h,int id,uint mods,uint key);
    [DllImport("user32.dll")] static extern bool UnregisterHotKey(IntPtr h,int id);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h,int attr,ref int val,int size);
    const string Origin="https://clipnest.local/";
    const string Author="https://etherealnymph.github.io/web-projects/index.html";
    const string Empty="{\"schema\":1,\"items\":[],\"folders\":[]}";
    readonly JavaScriptSerializer json=new JavaScriptSerializer{MaxJsonLength=Int32.MaxValue};
    readonly string configFile=Path.Combine(Program.Home,"settings.json");
    readonly WebView2 web=new WebView2 {Dock=DockStyle.Fill,AllowExternalDrop=false};
    readonly NotifyIcon tray=new NotifyIcon();
    readonly ContextMenuStrip menu=new ContextMenuStrip();
    readonly ToolStripMenuItem pause=new ToolStripMenuItem();
    readonly Map release;
    Map prefs=new Map();
    string root;
    bool active,exiting,watching=false;
    uint skip;
    int captureId,shortcutId;
    string boundShortcut="",shortcutError="";
#if TEST
    const string DefaultShortcut="Ctrl+Alt+Shift+F9";
#else
    const string DefaultShortcut="Ctrl+Alt+V";
#endif
    CoreWebView2 core {get{return web.CoreWebView2;}}
    static string Get(Map m,string name,string fallback=""){return m.ContainsKey(name)?Convert.ToString(m[name]):fallback;}
    bool Option(string key){return !prefs.ContainsKey(key)||Convert.ToBoolean(prefs[key]);}
    static long Now(){return DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();}
    public Host() {
      Text="ClipNest";
      Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
      release=json.Deserialize<Map>(Program.Text("release.json"));
      root=Path.Combine(Program.Home,"Library");
      if(File.Exists(configFile)){
        var c=json.Deserialize<Map>(File.ReadAllText(configFile));
        prefs=(Map)c["prefs"];root=(string)c["root"];
      } else {
        Directory.CreateDirectory(root);
        if(!File.Exists(Index)) Atomic(Index,Empty);
        SaveConfig(prefs,root);
      }
      var s=Get(prefs,"size");
      var area=Screen.PrimaryScreen.WorkingArea;
      double scale;
      using(var g=Graphics.FromHwnd(IntPtr.Zero))scale=g.DpiX/96.0;
      MinimumSize=new Size(Math.Min(720,area.Width),Math.Min(500,area.Height));
      Size=new Size(Math.Min(area.Width,(int)((s=="wide"?1360:s=="compact"?940:1120)*scale)),
                    Math.Min(area.Height,(int)((s=="wide"?860:s=="compact"?660:760)*scale)));
      StartPosition=FormStartPosition.CenterScreen;
      Controls.Add(web);
      menu.Items.Add("打开 ClipNest",null,(o,e)=>Restore());
      pause.Click+=(o,e)=>Event("monitor",true);
      menu.Items.Add(pause);menu.Items.Add(new ToolStripSeparator());
      menu.Items.Add("退出",null,(o,e)=>{exiting=true;Close();});
      tray.Icon=Icon;tray.ContextMenuStrip=menu;tray.DoubleClick+=(o,e)=>Restore();
#if TEST
      Opacity=0;ShowInTaskbar=false;
#endif
      Shown+=Start;
    }
    string Index{get{return Path.Combine(root,"records.json");}}
    static void Atomic(string destination,string data) {
      string tmp=destination+"."+Guid.NewGuid().ToString("N")+".tmp";
      try {
        File.WriteAllText(tmp,data,new UTF8Encoding(false));
        if(File.Exists(destination)) File.Replace(tmp,destination,null);
        else File.Move(tmp,destination);
      } finally {if(File.Exists(tmp))File.Delete(tmp);}
    }
    void SaveConfig(Map p,string dir){ Atomic(configFile,json.Serialize(new {prefs=p,root=dir})); }
    object ShortcutStatus() {
      return new {hotkey=Get(prefs,"hotkey",DefaultShortcut),bound=boundShortcut,error=shortcutError};
    }
    // Keep the existing registration until the new one and the settings write both succeed.
    void ChangeShortcut(string combo,Action commit) {
      if(combo==boundShortcut) {
        commit();shortcutError="";return;
      }
      int next=0;
      if(combo!=""){
        var parts=combo.Split('+');
        uint mods=0;
        for(int i=0;i<parts.Length-1;i++){
          switch(parts[i]){
            case "Alt":mods|=1;break;
            case "Ctrl":mods|=2;break;
            case "Shift":mods|=4;break;
            default:throw new InvalidOperationException("不支持的组合键");
          }
        }
        string key=parts.Last();
        if((mods&3)==0 || !Regex.IsMatch(key,@"\A([A-Z0-9]|F([1-9]|1[01])|Space)\z"))
          throw new InvalidOperationException("请搭配 Ctrl 或 Alt 使用字母、数字、空格或 F1 至 F11。");
        uint vk=key.Length==1?(uint)key[0]:key=="Space"?32u:111u+UInt32.Parse(key.Substring(1));
        next=shortcutId==0x5650?0x5651:0x5650;
        if(!RegisterHotKey(Handle,next,mods|0x4000,vk))
          throw new InvalidOperationException("快捷键已占用或系统不支持，请换一组。");
      }
      try {commit();}
      catch {if(next!=0)UnregisterHotKey(Handle,next);throw;}
      if(shortcutId!=0)UnregisterHotKey(Handle,shortcutId);
      shortcutId=next;boundShortcut=combo;shortcutError="";
    }
    void Summon() {
      if(!active || !Enabled)return;
      bool background=!Visible || WindowState==FormWindowState.Minimized || !ContainsFocus;
#if !TEST
      Restore();SetForegroundWindow(Handle);web.Focus();
#endif
      Event("summon",background);
    }
    bool Dark() {
      string t=Get(prefs,"theme","auto");
      return t=="dark" || t=="auto" && Convert.ToInt32(Registry.GetValue(
        @"HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize","AppsUseLightTheme",1))==0;
    }
    void Appearance() {
      bool dark=Dark();int value=dark?1:0;
      DwmSetWindowAttribute(Handle,20,ref value,4);
      BackColor=dark?Color.FromArgb(25,30,42):Color.White;
      menu.BackColor=BackColor;
      menu.ForeColor=dark?Color.White:Color.FromArgb(32,41,65);
      menu.Renderer=new ToolStripProfessionalRenderer(new MenuColors(dark)){RoundedEdges=false};
      if(core!=null) {
        core.Profile.PreferredColorScheme=dark?CoreWebView2PreferredColorScheme.Dark:CoreWebView2PreferredColorScheme.Light;
        if(active)Event("appearance",dark);
      }
    }
    sealed class MenuColors:ProfessionalColorTable {
      readonly bool dark;
      public MenuColors(bool d){dark=d;}
      public override Color MenuItemSelected {get{return dark?Color.FromArgb(48,60,104):Color.FromArgb(230,234,255);}}
      public override Color ToolStripDropDownBackground {get{return dark?Color.FromArgb(25,30,42):Color.White;}}
      public override Color ImageMarginGradientBegin{get{return ToolStripDropDownBackground;}}
      public override Color ImageMarginGradientMiddle{get{return ToolStripDropDownBackground;}}
      public override Color ImageMarginGradientEnd{get{return ToolStripDropDownBackground;}}
    }
    async void Start(object sender,EventArgs args) {
      try {
        CoreWebView2Environment.SetLoaderDllFolderPath(Program.Home);
        var environment=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Program.Home,"View"));
        await web.EnsureCoreWebView2Async(environment);
        Appearance();
        core.Settings.AreDefaultContextMenusEnabled=false;
        core.Settings.AreDevToolsEnabled=false;
        core.Settings.AreBrowserAcceleratorKeysEnabled=false;
        core.Settings.IsZoomControlEnabled=false;
        core.Settings.IsStatusBarEnabled=false;
        core.Settings.IsPasswordAutosaveEnabled=false;
        core.Settings.IsGeneralAutofillEnabled=false;
        core.NewWindowRequested+=(o,e)=>e.Handled=true;
        core.NavigationStarting+=(o,e)=>{if(e.Uri!=Origin+"index.html")e.Cancel=true;};
        core.PermissionRequested+=(o,e)=>e.State=CoreWebView2PermissionState.Deny;
        core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
        core.WebResourceRequested+=ResourceRequested;
        core.WebMessageReceived+=(o,e)=>{
          if(e.Source==Origin+"index.html"){
            string msg=e.TryGetWebMessageAsString();
            BeginInvoke((Action)(()=>Dispatch(msg)));
          }
        };
        core.Navigate(Origin+"index.html");
      } catch(Exception e){Program.Error(e);exiting=true;Close();}
    }
    static bool ValidImage(string file){return Regex.IsMatch(file,@"\A[a-f0-9]{32}\.png\z");}
    string Photo(string file,bool thumb=false){
      if(!ValidImage(file))throw new InvalidDataException("图片名称无效");
      return Path.Combine(root,(thumb?"thumb-":"")+file);
    }
    void ResourceRequested(object sender,CoreWebView2WebResourceRequestedEventArgs e) {
      Stream content=null;string mime="application/octet-stream";
      try {
        if(!e.Request.Uri.StartsWith(Origin,StringComparison.Ordinal))throw new InvalidDataException();
        string key=e.Request.Uri.Substring(Origin.Length);
        if(key.StartsWith("photo/")||key.StartsWith("thumb/")) {
          string file=Photo(key.Substring(6),key.StartsWith("thumb/"));
          content=new FileStream(file,FileMode.Open,FileAccess.Read,FileShare.Read|FileShare.Delete);mime="image/png";
        } else {
          if(key=="index.html")mime="text/html; charset=utf-8";
          else if(key=="app.js"||key=="icons.js"||key=="core.js"||key=="reader.js"||key=="markdown-it.min.js")mime="text/javascript; charset=utf-8";
          else if(key=="style.css"||key=="reader.css")mime="text/css";
          else if(key=="logo.png")mime="image/png";
          else if(key=="empty.svg")mime="image/svg+xml";
          else throw new InvalidDataException();
          content=new MemoryStream(Program.Resource(key),false);
        }
      } catch{content=null;}
      e.Response=core.Environment.CreateWebResourceResponse(content,content==null?404:200,content==null?"Missing":"OK",
        "Content-Type: "+mime+"\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff");
    }
    void Send(object message){if(!IsDisposed && core!=null)core.PostWebMessageAsJson(json.Serialize(message));}
    void Event(string name,object value){Send(new {@event=name,value=value});}
    async void Dispatch(string message) {
      int id=0;
      try {
        var m=json.Deserialize<Map>(message);id=(int)m["id"];
        object result=true;
        switch((string)m["op"]) {
          case "init":
            result=new {prefs=prefs,release=release,data=File.ReadAllText(Index),path=root,dark=Dark()};break;
          case "ready":
            try { ChangeShortcut(Get(prefs,"hotkey",DefaultShortcut),()=>{}); }
            catch(Exception err){shortcutError=err.Message;}
            result=ShortcutStatus();
            active=true;Configure();
#if TEST
            RunTest();
#endif
            break;
          case "save":
            Atomic(Index,(string)m["data"]);
            foreach(string img in (System.Collections.IList)m["remove"]){
              try{File.Delete(Photo(img));File.Delete(Photo(img,true));}
              catch{result=new {warning="记录已删除，有照片文件未能清理，请检查目录权限。"};}
            }
            break;
          case "discard":
            foreach(string img in (System.Collections.IList)m["images"]){
              File.Delete(Photo(img));File.Delete(Photo(img,true));
            }
            break;
          case "prefs":
            var p=(Map)m["prefs"];
            string desired=Get(p,"hotkey",DefaultShortcut);
            if(desired!=Get(prefs,"hotkey",DefaultShortcut) || Get(m,"retryHotkey")=="True")
              ChangeShortcut(desired,()=>SaveConfig(p,root));
            else SaveConfig(p,root);
            prefs=p;Configure();result=ShortcutStatus();break;
          case "dismiss":
            if(Option("tray"))Hide();else WindowState=FormWindowState.Minimized;
            break;
          case "collect":result=ReadClipboard(true);break;
          case "import":result=ImportFiles();break;
          case "copy":
            string image=Get(m,"image");
            if(image=="")Clipboard.SetText(Get(m,"text"));
            else using(var bmp=new Bitmap(Photo(image))) {
              using(var data=new MemoryStream(File.ReadAllBytes(Photo(image)))) {
                var clip=new DataObject();
                clip.SetData("PNG",false,data);clip.SetImage(bmp);
                Clipboard.SetDataObject(clip,true,5,60);
              }
            }
            skip=GetClipboardSequenceNumber();break;
          case "path":
            using(var picker=new FolderBrowserDialog {Description="选择 ClipNest 资料库的保存位置",ShowNewFolderButton=true}){
              result=picker.ShowDialog(this)==DialogResult.OK?Migrate(picker.SelectedPath):null;
            }break;
          case "export":
            using(var picker=new SaveFileDialog {Filter="ZIP 压缩包|*.zip",FileName="ClipNest-"+DateTime.Now.ToString("yyyyMMdd-HHmmss")+".zip"}){
              result=picker.ShowDialog(this)==DialogResult.OK;
              if((bool)result)WriteZip(picker.FileName,m);
            }break;
          case "update":
            string source=Get(prefs,"feedUrl");
            result=await Fetch(source.Length==0?Get((Map)release["feeds"],"windows"):source);break;
          case "author":Open(Author);break;
          case "open":Open(Get(m,"url"));break;
          default:throw new InvalidOperationException("不支持的操作");
        }
        Send(new {id=id,value=result});
      } catch(Exception e){ Send(new {id=id,error=e.Message}); }
    }
    string Migrate(string folder) {
      string dest=Path.Combine(folder,"ClipNest-"+DateTime.Now.ToString("yyyyMMdd-HHmmss")+"-"+Guid.NewGuid().ToString("N").Substring(0,4));
      Directory.CreateDirectory(dest);
      var data=File.ReadAllText(Index);
      var db=json.Deserialize<Map>(data);
      foreach(Map item in (System.Collections.IList)db["items"]){
        string image=Get(item,"image");if(image=="")continue;
        foreach(bool thumb in new[]{false,true}){
          var src=Photo(image,thumb);
          File.Copy(src,Path.Combine(dest,Path.GetFileName(src)));
        }
      }
      Atomic(Path.Combine(dest,"records.json"),data);
      SaveConfig(prefs,dest);root=dest;return root;
    }
    void WriteZip(string file,Map m) {
      var temp=file+"."+Guid.NewGuid().ToString("N")+".tmp";
      try {
        using(var archive=ZipFile.Open(temp,ZipArchiveMode.Create)) {
          foreach(var name in new[]{"plain","manifest"})
            using(var w=new StreamWriter(archive.CreateEntry(name=="plain"?"records.txt":"records.json").Open(),new UTF8Encoding(name=="plain")))
              w.Write((string)m[name]);
          foreach(string img in (System.Collections.IList)m["images"])
            archive.CreateEntryFromFile(Photo(img),"photos/"+img,CompressionLevel.NoCompression);
        }
        if(File.Exists(file))File.Replace(temp,file,null);else File.Move(temp,file);
      } finally{if(File.Exists(temp))File.Delete(temp);}
    }
    static void Open(string url) {
      var uri=new Uri(url,UriKind.Absolute);
      if(uri.Scheme!="https" || !String.IsNullOrEmpty(uri.UserInfo))throw new InvalidOperationException("链接无效");
      System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(uri.AbsoluteUri){UseShellExecute=true});
    }
    static async Task<string> Fetch(string source) {
      var uri=new Uri(source,UriKind.Absolute);
        if(source.Length>2048 || uri.Scheme!="https" || uri.UserInfo!="" || uri.Fragment!="" || uri.Host=="")throw new InvalidDataException();
      using(var client=new System.Net.Http.HttpClient(new System.Net.Http.HttpClientHandler{AllowAutoRedirect=false,UseCookies=false})){
        client.Timeout=TimeSpan.FromSeconds(10);client.MaxResponseContentBufferSize=65536;
        client.DefaultRequestHeaders.CacheControl=new System.Net.Http.Headers.CacheControlHeaderValue{NoCache=true};
          return await client.GetStringAsync(uri);
      }
    }
    object ImportFiles() {
      using(var picker=new OpenFileDialog{Filter="照片|*.png;*.jpeg;*.jpg;*.bmp;*.gif;*.tiff;*.tif",Multiselect=true}){
        return picker.ShowDialog(this)==DialogResult.OK?LoadImages(picker.FileNames):null;
      }
    }
    List<object> LoadImages(string[] files) {
      var batch=new List<object>();
      foreach(var file in files){
        if(!Regex.IsMatch(file,@"\.(png|jpe?g|bmp|gif|tiff?)$",RegexOptions.IgnoreCase))continue;
        try {using(var input=File.OpenRead(file))using(var img=Image.FromStream(input))batch.Add(Store(img));}
        catch(Exception){Event("notice","部分照片无法读取，请检查格式或保存空间。");}
      }
      return batch;
    }
    object Store(Image img) {
      if(img.PropertyIdList.Contains(0x112)) {
        int orientation=BitConverter.ToUInt16(img.GetPropertyItem(0x112).Value,0);
        if(orientation<=8)img.RotateFlip((RotateFlipType)new int[]{0,0,4,2,6,5,1,7,3}[orientation]);
      }
      string file=Guid.NewGuid().ToString("N")+".png";
      int w=img.Width,h=img.Height;
      if((long)w*h>50000000)throw new InvalidDataException("照片超过 5000 万像素");
      try {
        using(var bitmap=new Bitmap(img)) {
          bitmap.Save(Photo(file),System.Drawing.Imaging.ImageFormat.Png);
          double scale=Math.Min(1,300.0/Math.Max(w,h));
          using(var small=new Bitmap(bitmap,Math.Max(1,(int)(w*scale)),Math.Max(1,(int)(h*scale))))
            small.Save(Photo(file,true),System.Drawing.Imaging.ImageFormat.Png);
        }
      } catch {File.Delete(Photo(file));File.Delete(Photo(file,true));throw;}
      return new {image=file,w=w,h=h,at=Now()};
    }
    object ReadClipboard(bool manual) {
      return ReadData(Clipboard.GetDataObject(),manual);
    }
    static bool Private(IDataObject clip) {
      if(clip.GetDataPresent("ExcludeClipboardContentFromMonitorProcessing",false))return true;
      if(!clip.GetDataPresent("CanIncludeInClipboardHistory",false))return false;
      using(var flag=clip.GetData("CanIncludeInClipboardHistory",false) as Stream)
        return flag==null || flag.ReadByte()!=1;
    }
    object ReadData(IDataObject clip,bool manual) {
      if(clip!=null) {
        if(Private(clip)) {
          if(manual)throw new InvalidOperationException("该内容已标记为私密，不予保存");
          return null;
        }
        if(clip.GetDataPresent(DataFormats.FileDrop)) {
          var files=(string[])clip.GetData(DataFormats.FileDrop);
          var images=LoadImages(files.Where(x=>!x.StartsWith(@"\\")).ToArray());
          if(images.Count>0)return images;
        }
        if(clip.GetDataPresent("PNG",false)) {
          using(var stream=clip.GetData("PNG",false) as Stream)
            if(stream!=null)using(var img=Image.FromStream(stream))return new[]{Store(img)};
        }
        if(clip.GetDataPresent(DataFormats.Bitmap))
          using(var img=clip.GetData(DataFormats.Bitmap) as Image)if(img!=null)return new[]{Store(img)};
        if(clip.GetDataPresent(DataFormats.UnicodeText)) {
          string text=clip.GetData(DataFormats.UnicodeText) as string;
          if(!String.IsNullOrWhiteSpace(text))return new[]{new {text=text,at=Now()}};
        }
      }
      if(manual)throw new InvalidOperationException("剪贴板中没有可保存的文字或照片");
      return null;
    }
    async void CaptureChange(int ticket) {
      for(int i=0;i<5;i++) {
        if(!active||!watching||ticket!=captureId || skip==GetClipboardSequenceNumber())return;
        try {
          object content=ReadClipboard(false);
          if(content!=null)Event("capture",content);
          return;
        } catch(ExternalException){}
        catch(Exception e){Event("notice","收录失败  "+e.Message);return;}
        await Task.Delay(65);
      }
      Event("notice","剪贴板被占用，请手动收录");
    }
    void Configure() {
      Appearance();
      menu.Items[0].Text="打开 ClipNest"+(boundShortcut.Length>0?"    "+boundShortcut:"");
      pause.Text=Option("monitor")?"暂停收录":"恢复收录";
      tray.Text="ClipNest · "+(Option("monitor")?"正在收录":"已暂停");
#if !TEST
      tray.Visible=true;
      if(Option("monitor")&&!watching) {
        watching=AddClipboardFormatListener(Handle);
        if(!watching)Event("notice","未能开启监听，请重新启动 ClipNest");
      } else if(!Option("monitor")&&watching){RemoveClipboardFormatListener(Handle);watching=false;}
#endif
    }
    protected override void WndProc(ref Message m) {
      if(m.Msg==0x0312 && shortcutId!=0 && m.WParam.ToInt32()==shortcutId){
        BeginInvoke((Action)Summon);
        return;
      }
      if(m.Msg==0x031D && watching) {
        int ticket=++captureId;
        BeginInvoke((Action)(()=>CaptureChange(ticket)));
      }
      if(m.Msg==Program.ShowMessage)Restore();
      if(m.Msg==0x001A && active)BeginInvoke((Action)Appearance);
      base.WndProc(ref m);
    }
    void Restore(){ Show();if(WindowState==FormWindowState.Minimized)WindowState=FormWindowState.Normal;Activate(); }
    protected override void OnFormClosing(FormClosingEventArgs e) {
      if(!exiting && active && e.CloseReason==CloseReason.UserClosing && Option("tray")) {
        e.Cancel=true;Hide();return;
      }
      active=false;if(watching)RemoveClipboardFormatListener(Handle);
      if(shortcutId!=0){UnregisterHotKey(Handle,shortcutId);shortcutId=0;}
      tray.Visible=false;tray.Dispose();menu.Dispose();base.OnFormClosing(e);
    }
#if TEST
    bool started;
    async void RunTest(){
      if(started)return;
      started=true;
      try {
        await Task.Delay(500);
        if(shortcutId==0 || boundShortcut!=DefaultShortcut)throw new Exception("shortcut registration: "+shortcutError);
        if(!RegisterHotKey(Handle,0x5652,0x4007,0x79))throw new Exception("Test combination Ctrl+Alt+Shift+F10 unavailable");
        try {
          bool refused=false;
          try {ChangeShortcut("Ctrl+Alt+Shift+F10",()=>{throw new Exception("unexpected commit");});}
          catch(InvalidOperationException){refused=true;}
          if(!refused || boundShortcut!=DefaultShortcut)throw new Exception("shortcut conflict");
        } finally {UnregisterHotKey(Handle,0x5652);}
        await core.ExecuteScriptAsync("saveShortcut('Ctrl+Alt+Shift+F10')");
        await Task.Delay(250);
        if(boundShortcut!="Ctrl+Alt+Shift+F10" || !File.ReadAllText(configFile).Contains(boundShortcut))
          throw new Exception("shortcut persistence");
        var hotkeyMsg=Message.Create(Handle,0x0312,(IntPtr)shortcutId,IntPtr.Zero);
        WndProc(ref hotkeyMsg);
        await Task.Delay(300);
        if(await core.ExecuteScriptAsync("quick && document.activeElement.id==='search'")!="true")
          throw new Exception("shortcut did not focus search");
        await core.ExecuteScriptAsync("endQuick();saveShortcut('')");
        await Task.Delay(200);
        if(shortcutId!=0)throw new Exception("shortcut disable");
        using(var stream=File.Create("windows.png"))await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,stream);
        var dataObject=new DataObject();
        using(var img=new Bitmap(70,90)) {
          dataObject.SetImage(img);
          Event("capture",ReadData(dataObject,false));
        }
        dataObject=new DataObject();
        dataObject.SetText("# ClipNest\n\n**2026-12-31** https://example.test\n\n- 第一条\n- 第二条");
        Event("capture",ReadData(dataObject,false));
        dataObject.SetData("ExcludeClipboardContentFromMonitorProcessing",false,new MemoryStream(new byte[4]));
        if(ReadData(dataObject,false)!=null)throw new Exception("Private flag");
        await Task.Delay(850);
        var report=await core.ExecuteScriptAsync("JSON.stringify({n:results.length,photos:document.querySelector('.thumb')?.naturalWidth,tags:results[0].tags})");
        File.WriteAllText("windows.json",report);
        if(!report.Contains("70")||((System.Collections.IList)json.Deserialize<Map>(File.ReadAllText(Index))["items"]).Count!=2)throw new Exception(report);
        await core.ExecuteScriptAsync("readStart()");
        await Task.Delay(200);
        if(await core.ExecuteScriptAsync("document.querySelector('.markdown h1')?.textContent==='ClipNest' && document.querySelectorAll('.markdown li').length===2")!="true")
          throw new Exception("native markdown preview");
        using(var stream=File.Create("windows-reader.png"))await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,stream);
        await core.ExecuteScriptAsync("document.querySelector('.sheet [data-act=readDetail]').click();document.querySelector('[data-act=editText]').click();document.querySelector('#content').value='# Updated clip';document.querySelector('[data-act=ok]').click()");
        await Task.Delay(400);
        if(await core.ExecuteScriptAsync("document.querySelector('.markdown h1')?.textContent==='Updated clip' && document.querySelector('#shade').hidden")!="true" ||
           !File.ReadAllText(Index).Contains("Updated clip"))throw new Exception("edited text not persisted or rendered");
        await core.ExecuteScriptAsync("readEnd()");
        string dest=Migrate(Program.Home);
        var items=(System.Collections.IList)json.Deserialize<Map>(File.ReadAllText(Index))["items"];
        string image=Get((Map)items[1],"image");
        WriteZip(Path.Combine(Program.Home,"trial.zip"),new Map{{"plain","试验"},{"manifest","[]"},{"images",new object[]{image}}});
        using(var z=ZipFile.OpenRead(Path.Combine(Program.Home,"trial.zip")))if(z.Entries.Count!=3)throw new Exception("export");
        await core.ExecuteScriptAsync("settings();document.querySelector('.body').scrollTop=999999");
        await Task.Delay(300);
        using(var stream=File.Create("windows-settings.png"))await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,stream);
        await core.ExecuteScriptAsync("closeDialog();confirmDelete(rows.map(r=>r.id),'delete');document.querySelector('[data-act=ok]').click()");
        await Task.Delay(500);
        if(File.Exists(Photo(image))||File.Exists(Photo(image,true)) ||
            ((System.Collections.IList)json.Deserialize<Map>(File.ReadAllText(Index))["items"]).Count!=0)throw new Exception("delete");
        File.WriteAllText("windows-ok.txt",dest);
      } catch(Exception e){Program.Error(e);}
      exiting=true;Close();
    }
#endif
  }
}

