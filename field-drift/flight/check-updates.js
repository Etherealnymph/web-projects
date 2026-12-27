/* Release checks are opt-in. The native bridge accepts no filenames, versions or URLs. */
(() => {
  'use strict';
  const names = ['FolioNest','InkRun','OrbitPix','PocketArcade','Starbloom','FieldDrift','SimQuest','Riftwing'];
  const project = 'https://etherealnymph.github.io/web-projects/';
  const valid=v=>typeof v==='string'&&/^\d{1,8}\.\d{1,8}\.\d{1,8}$/.test(v);
  const dateOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
  function cmp(a,b) {
    const right = b.split('.').map(Number);
    for (const [i,v] of a.split('.').map(Number).entries()) if (v !== right[i]) return v-right[i];
    return 0;
  }
  function check(app,version) {
    if (!names.includes(app) || !valid(version)) return;
    if (window.parent !== window && /\/extra\/(starbloom|field-drift|simquest)\//.test(location.pathname)) {
      parent.postMessage('pocket:check-updates', location.origin==='null'?'*':location.origin);
      return;
    }
    // Chromium also defines window.Ink. Look up only the bridge for this app.
    const bridge = ({InkRun:window.Ink,FolioNest:window.FolioBridge,
      OrbitPix:window.OrbitAndroid,PocketArcade:window.ArcadeStyle})[app];
    if (typeof bridge?.checkForUpdates === 'function') {bridge.checkForUpdates();return;}
    if (window.chrome?.webview?.postMessage) {window.chrome.webview.postMessage('ethereal:updates');return;}
    if (document.querySelector('dialog[data-release-check]')) return;
    const dialog = document.createElement('dialog');
    dialog.dataset.releaseCheck = app;
    dialog.setAttribute('aria-label','软件更新');
    dialog.style.cssText='position:fixed;inset:0;margin:auto;width:min(380px,calc(100vw - 28px));height:fit-content;max-height:88vh;max-height:88dvh;max-width:92vw;box-sizing:border-box;padding:0;overflow:auto;border-radius:20px;border:1px solid #94a3bb66;background:#182138;color:#f5f8ff;box-shadow:0 18px 70px #080e2255;text-align:left;line-height:1.6;font:16px/1.6 system-ui,sans-serif;z-index:2147483647';
    dialog.innerHTML='<div style="display:grid;gap:14px;padding:22px"><span style="color:#c3cdf1;font:500 14px/1.6 system-ui"></span>'+
      '<strong role="status" aria-live="polite" style="color:inherit;font:650 22px/1.4 system-ui">正在检查版本…</strong>'+
      '<div style="color:#d6def6;font:400 15px/1.7 system-ui;white-space:pre-wrap;overflow-wrap:anywhere"></div>'+
      '<div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px"></div></div>';
    const [caption,title,body,buttons] = dialog.firstElementChild.children;
    const el=document.documentElement;
    const theme=el.dataset.theme||el.className;
    const light=/\b(light|day)\b/.test(theme)||(!/\b(dark|night)\b/.test(theme)&&matchMedia('(prefers-color-scheme: light)').matches);
    if (light) {
      dialog.style.background='#fff';
      dialog.style.color='#182138';
      caption.style.color=body.style.color='#46557b';
    }
    caption.textContent = app+'   ·   当前版本 '+version;
    const ctrl=new AbortController();
    let timer;
    const close=()=>{ctrl.abort();clearTimeout(timer);if(dialog.open)dialog.close();dialog.remove()};
    const add=(text,action,primary=false)=>{
      const b=document.createElement('button');
      b.type='button';b.textContent=text;
      b.style.cssText='display:inline-flex;align-items:center;justify-content:center;min-width:78px;width:auto;height:auto;max-width:100%;padding:9px 14px;min-height:44px;border:1px solid #8697cd77;cursor:pointer;border-radius:12px;font:600 15px/1.4 system-ui;position:static;'+(primary?'color:white;background:#4050b7':'background:transparent;color:inherit');
      b.addEventListener('click',()=>{close();action?.()});
      buttons.appendChild(b);
      return b;
    };
    add('关闭');
    dialog.addEventListener('close',close,{once:true});
    document.body.appendChild(dialog);
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
    const online=/^https?:$/.test(location.protocol);
    const path=app==='PocketArcade'||app==='OrbitPix'?'../../':'../';
    const base=online?new URL(path,location.href):new URL(project);
    const manifest=new URL('portal/updates/'+app+'.json',base);
    timer=setTimeout(()=>ctrl.abort(),12000);
    fetch(manifest.href,{credentials:'omit',cache:'no-store',redirect:'error',signal:ctrl.signal})
      .then(r=>{if(!r.ok)throw Error('unavailable');return r.json()})
      .then(doc=>{
        if(!dialog.isConnected)return;
        const v=doc.web?.version;
        if(doc.schema!==1||doc.app!==app||!valid(v)||!dateOK(doc.published))throw Error('invalid release');
        if(cmp(v,version)<=0){
          title.textContent='已是最新版本';
          body.textContent='当前版本 '+version+'。没有更高的已发布版本。';
        }else{
          title.textContent='发现新版本 '+v;
          body.textContent='发布日期 '+doc.published+(typeof doc.notes==='string'&&doc.notes?'\n'+doc.notes.slice(0,500):'');
          const section={FolioNest:'folionest',InkRun:'inkrun',FieldDrift:'field-drift',SimQuest:'simquest'}[app]||'';
          add('前往更新',()=>window.open(project+'portal/downloads.html#'+section,'_blank','noopener,noreferrer'),true);
        }
      })
      .catch(()=>{
        if(!dialog.isConnected)return;
        title.textContent='检查更新失败';
        body.textContent=online?'网络不可用或发布清单尚未上线。当前页面可以继续使用。':'本地文件无法读取发布清单时，可以在下载中心查看新版。';
        add('重试',()=>check(app,version),true);
      }).finally(()=>clearTimeout(timer));
  }
  window.addEventListener('click',e=>{
    const el=e.target.closest?.('[data-eth-update]');
    if(!el || !e.isTrusted) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    check(el.dataset.ethUpdate,el.dataset.installed);
  },true);
  window.addEventListener('message',e=>{
    if(e.data!=='pocket:check-updates'||e.source!==document.querySelector('#extra iframe')?.contentWindow || e.origin!==location.origin)return;
    const version=document.documentElement.dataset.arcadeVersion;
    if (version) check('PocketArcade',version);
  });
})();
