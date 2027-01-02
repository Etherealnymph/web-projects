'use strict';
const $=s=>document.querySelector(s);
const esc=x=>String(x ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const action=(act,title,key,cls='',value='')=>`<button class="${cls}" data-act="${act}" data-value="${esc(value)}">${key?icon(key):''}${esc(title)}</button>`;
const square=(act,title,key,value='',solid=false)=>`<button class="icon ${solid?'marked':''}" data-act="${act}" data-value="${esc(value)}" title="${esc(title)}" aria-label="${esc(title)}">${icon(key,solid)}</button>`;
const android=!!window.ClipNestAndroid;
const platform=android?'android':'windows';
const pending=new Map();
let sequence=0, queue=Promise.resolve(), toastTimer, release, db, path, ready=false, prefs={}, rows=[], results=[], picking=false, limit=60;
const query={zone:'all',folder:'',q:'',from:'',to:'',start:'',end:'',asc:false};
const chosen=new Set();
let dialogHandler=null, lastFocus, currentDialog='', updateBusy=false;
const downloadPage='https://etherealnymph.github.io/web-projects/portal/downloads.html#clipnest';
function request(op,payload={}) {
  return new Promise((resolve,reject)=>{
    const id=++sequence;
    pending.set(id,{resolve,reject});
    const msg=JSON.stringify({id,op,...payload});
    if (android) window.ClipNestAndroid.post(msg);
    else window.chrome.webview.postMessage(msg);
  });
}
function enqueue(job) {
  const promise=queue.then(job);
  queue=promise.catch(()=>{});
  return promise;
}
window.receive=function(msg) {
  if (msg.event) {
    if (msg.event==='summon' && ready) focusHistory(msg.value);
    if (msg.event==='capture' && ready) ingest(msg.value,false).catch(fail);
    if (msg.event==='notice') toast(msg.value);
    if (msg.event==='back') { if(!back()) request('minimize'); }
    if (msg.event==='monitor' && ready) changePrefs({monitor:!prefs.monitor}).catch(fail);
    if (msg.event==='appearance') { systemDark=msg.value; applyTheme(); }
    return;
  }
  const call=pending.get(msg.id);
  if (!call) return;
  pending.delete(msg.id);
  if (msg.error) call.reject(new Error(msg.error));
  else call.resolve(msg.value);
};
if(!android) window.chrome.webview.addEventListener('message',e=>window.receive(e.data));
function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent=message;
  $('#toast').hidden=false;
  toastTimer=setTimeout(()=>$('#toast').hidden=true,3400);
}
function fail(e) { toast(e.message || '操作失败，请重试'); }
function mutate(fn) {
  return enqueue(async()=>{
    if(!ready) throw Error('资料库尚未打开');
    const draft=JSON.parse(JSON.stringify(db));
    const outcome=fn(draft);
    if(outcome===false) return false;
    Clip.validate(draft);
    const live=new Set(draft.items.map(r=>r.image));
    const remove=db.items.map(r=>r.image).filter(x=>x && !live.has(x));
    const result=await request('save',{data:JSON.stringify(draft),remove});
    db=draft;
    rebuild();
    if(result?.warning) setTimeout(()=>toast(result.warning),250);
    return outcome;
  });
}
function rebuild() {
  rows=db.items.map(r=>({...r,tags:Clip.tags(r)}));
  render();
}
async function ingest(list,manual) {
  if(!list?.length) return;
  const folder=manual && query.folder;
  let count;
  try {
    count=await mutate(d=>Clip.add(d,list.map(x=>({...x,manual,favs:folder?[folder]:[]})))||false);
  } catch(e) {
    const images=list.map(x=>x.image).filter(name=>name && !db.items.some(r=>r.image===name));
    if(images.length) await request('discard',{images}).catch(()=>{});
    throw e;
  }
  if(manual && count) toast('已收录 '+count+' 条'+(folder?'并加入当前收藏档':''));
  else if (count && !results.some(r=>r.id===db.items[0].id)) toast('新记录已保存至全部记录');
}
function folderName(id=query.folder) { return db.folders.find(f=>f.id===id)?.name; }
function caption() {return folderName() || Clip.sections[query.zone];}
function resetRange() {Object.assign(query,{from:'',to:'',start:'',end:''});}
function resetFilters() {
  resetRange(); query.q=''; $('#search').value='';
  if(query.folder) query.zone='all';
}
function navigate(zone,folder='') {
  endQuick();
  query.zone=zone;query.folder=folder;
  picking=false;chosen.clear();$('#app').classList.remove('open');
  render(true);
}
function bar() {
  const active=prefs.monitor;
  $('#monitor').className=active?'live':'';
  $('#monitor').innerHTML=`<i></i>${active?(android?'前台收录中':'正在收录'):'已暂停'}${icon(active?'pause':'play')}`;
  $('#monitor').title=active?'暂停自动收录':'恢复自动收录';
}
function render(reset=false) {
  if(!db) return;
  if(reset) {limit=60;$('#list').scrollTop=0;}
  const counts={all:rows.length};
  rows.forEach(r=>[...r.tags,...r.favs].forEach(k=>counts[k]=(counts[k]||0)+1));
  const nav=(key,name,folder=false,i=0)=>`<button class="${(folder?query.folder===key:!query.folder && query.zone===key)?'active':''}" data-act="${folder?'folder':'zone'}" data-value="${key}" title="${esc(name)}"><span class="color${i%5}">${icon(folder?'folder':key)}</span><span class="trim">${esc(name)}</span><small>${counts[key]||0}</small></button>`;
  $('#zones').innerHTML=Object.entries(Clip.sections).map(([k,v])=>nav(k,v)).join('');
  $('#folders').innerHTML=db.folders.map((f,i)=>nav(f.id,f.name,true,i)).join('') || action('newFolder','新建收藏档','folder','newfolder');
  bar();
  results=Clip.select(rows,query);
  const visible=new Set(results.map(r=>r.id));
  for(const id of chosen) if(!visible.has(id)) chosen.delete(id);
  $('#heading').textContent=caption();$('#heading').title=caption();
  $('#folderMenu').hidden=!query.folder;
  $('#count').textContent=results.length;
  $('#read').disabled=!results.length || picking;
  $('#select').disabled=!results.length && !picking;
  $('#select').innerHTML=picking?'完成':icon('check')+'选择';
  $('#select').classList.toggle('active',picking);
  $('#sort').innerHTML=icon('sort');
  $('#sort').classList.toggle('asc',query.asc);
  $('#sort').title=query.asc?'从早到晚，点击切换':'从新到旧，点击切换';
  const chips=[];
  if(query.folder && query.zone!=='all') chips.push(Clip.sections[query.zone]);
  if(query.from || query.to) chips.push(query.from===query.to?query.from:(query.from||'最早')+' 至 '+(query.to||'今天'));
  if(query.start || query.end) chips.push((query.start||'00:00')+' – '+(query.end||'23:59'));
  $('#filter').classList.toggle('active',!!chips.length);
  $('#chips').innerHTML=chips.map(c=>`<span>${esc(c)}</span>`).join('')+(chips.length?action('clearRange','清除筛选','x','link'):'');
  renderBulk();
  renderList();
  if(reading)drawReader(reset);
  if(quick)pointResult(reset?0:results.findIndex(r=>r.id===pointed));
  else pointed='';
}
function renderBulk() {
  $('#bulk').innerHTML=picking?
    `<button data-act="toggleAll"><span class="box ${chosen.size && chosen.size===results.length?'on':''}">${icon('check')}</span>全选</button><b>已选 ${chosen.size} 条</b><span class="spacer"></span>`+
    action('star','收藏','bookmark')+action('export','导出','export')+(query.folder?action('unfile','移出','remove'):'')+action('delete','删除','trash','danger'):'';
  $('#bulk').querySelectorAll('button:not([data-act="toggleAll"])').forEach(b=>b.disabled=!chosen.size);
}
function card(r) {
  const checked=chosen.has(r.id);
  return `<article data-id="${r.id}" class="${checked?'selected':''}">
    ${picking?`<span class="box ${checked?'on':''}">${icon('check')}</span>`:''}
    ${r.image?`<img class="thumb" alt="照片" loading="lazy" src="/thumb/${r.image}">`:`<div class="type ${r.tags[0]}">${icon(r.tags[0])}</div>`}
    <div class="entry" role="button" tabindex="0" aria-label="${picking?'选择':'查看详情'}">
      <div class="content">${r.image?esc(r.note||'照片'):esc(r.text.slice(0,450))}</div>
      ${!r.image && r.note?`<div class="note trim">${esc(r.note)}</div>`:''}
      <div class="meta"><time>${Clip.clock(r.at,true)}</time>${r.tags.map(t=>`<span>${Clip.sections[t]}</span>`).join('')}${r.image?`<span>${r.w} × ${r.h}</span>`:''}</div>
    </div>
    ${picking?'':`<div class="end">${square('star','收藏','bookmark',r.id,!!r.favs.length)}${square('copy','复制','copy',r.id)}</div>`}
  </article>`;
}
function renderList() {
  const list=$('#list');
  if(!results.length) {
    const searching=query.q || query.from || query.to || query.start || query.end || query.folder && query.zone!=='all';
    const title=searching?'没有匹配的记录':query.folder?'收藏档还是空的':query.zone!=='all'?'这个分区还没有记录':'还没有剪贴记录';
    const hint=searching?'试试其他关键词或放宽筛选条件。':query.folder?'点击记录上的书签，就能把文字和照片收藏在这里。':!prefs.monitor?'自动收录已暂停，你仍然可以手动添加。':android?'复制后回到这里，即可保存最新的文字或照片。':'复制或剪切文字、图片后，记录会自动出现在这里。';
    list.innerHTML=`<div class="empty"><img src="empty.svg" alt=""><h2>${title}</h2><p>${hint}</p><div class="row">${searching?action('clear','重置搜索','x','outline'):action('write','新建文本','edit','outline')+action('import','导入照片','photo','outline')}</div></div>`;
    return;
  }
  let last='',html='';
  const today=Clip.day(Date.now()), now=new Date();
  now.setDate(now.getDate()-1);
  for(const r of results.slice(0,limit)) {
    const d=Clip.day(r.at);
    if(last!==d) {
      html+=`<div class="group">${d===today?'今天':d===Clip.day(now)?'昨天':d}<span>${d===today||d===Clip.day(now)?d:''}</span></div>`;
      last=d;
    }
    html+=card(r);
  }
  list.innerHTML=html+(results.length>limit?action('more','加载更多记录','down','load'):'');
}
function dialog(title,body,ok='',handler=null,type='') {
  hidePop();
  recording=false;
  if($('#shade').hidden) lastFocus=document.activeElement;
  currentDialog=type;
  $('#dialog').className=type;
  $('#dialog').innerHTML=`<header><h2 id="dialogTitle">${esc(title)}</h2>${square('close','关闭','x')}</header><div class="body">${body}</div>`+
    (ok?`<footer>${action('close','取消',null,'soft')}${action('ok',ok,null,type==='destructive'?'red':'primary')}</footer>`:'');
  $('#shade').hidden=false;$('#app').inert=true;$('#reader').inert=true;
  dialogHandler=handler;
  ($('#dialog [autofocus]') || $('#dialog header button')).focus();
}
function closeDialog() {
  if(currentDialog==='feed'){return showUpdateSettings();}
  recording=false;
  $('#shade').hidden=true;$('#dialog').replaceChildren();$('#app').inert=false;$('#reader').inert=false;
  currentDialog='';dialogHandler=null;
  if(lastFocus?.isConnected) lastFocus.focus();
}
function hidePop() {$('#pop').hidden=true;}
function pop(anchor,html) {
  const el=$('#pop'), b=anchor.getBoundingClientRect();
  el.innerHTML=html; el.hidden=false;
  el.style.left=Math.max(8,Math.min(innerWidth-el.offsetWidth-10,b.right-el.offsetWidth))+'px';
  el.style.top=(b.bottom+el.offsetHeight+8<innerHeight?b.bottom+6:b.top-el.offsetHeight-6)+'px';
}
function back() {
  if(!$('#pop').hidden) hidePop();
  else if(!$('#shade').hidden) closeDialog();
  else if(reading && $('#reader').classList.contains('indexOpen'))closeIndex();
  else if(reading)readEnd();
  else if(quick){const dismiss=returnOnCopy;endQuick();if(dismiss)request('dismiss').catch(fail);}
  else if($('#app').classList.contains('open')) $('#app').classList.remove('open');
  else if(picking) {picking=false;chosen.clear();render();}
  else if(query.q) {query.q='';$('#search').value='';render(true);}
  else return false;
  return true;
}
function filterDialog() {
  const input=(key,title,t)=>`<label>${title}<input type="${t}" id="f-${key}" value="${query[key]}"></label>`;
  dialog('筛选记录',`<label>分区<select id="f-zone">${Object.entries(Clip.sections).map(([k,v])=>`<option value="${k}" ${query.zone===k?'selected':''}>${v}</option>`).join('')}</select></label>
    <div class="presets">${['今天','昨天','近 7 天','近 30 天'].map((v,i)=>action('preset',v,null,'soft',i)).join('')}</div>
    <div class="pair">${input('from','起始日期','date')}${input('to','结束日期','date')}${input('start','每天开始时间','time')}${input('end','每天结束时间','time')}</div>
    <p>按收录时间筛选，包含起止分钟。只查一天时，两栏选择相同日期。开始时间晚于结束时间时按跨午夜处理。</p>${action('resetDraft','重置条件',null,'link')}`,'应用筛选',()=>{
    const draft={};
    for(const k of ['zone','from','to','start','end']) draft[k]=$('#f-'+k).value;
    if(draft.from && draft.to && draft.from>draft.to) throw Error('结束日期不能早于起始日期');
    Object.assign(query,draft);render(true);
  });
}
function writeDialog(r) {
  dialog(r?'记录详情':'新建文本',r?
    `<div class="row recordHead"><p>${Clip.day(r.at)}　${Clip.clock(r.at,true)}　${r.tags.map(k=>Clip.sections[k]).join(' · ')}</p>
      ${r.image?'':action('editText','编辑正文','edit','active',r.id)}</div>
    ${r.image?`<img class="large" alt="照片预览" src="/photo/${r.image}">`:`<pre>${esc(r.text)}</pre>`}
    <div class="row actions">${reading?'':action('read','阅读','book','soft',r.id)}${action('copy','复制','copy','soft',r.id)}${action('star','收藏','bookmark','soft',r.id)}${action('export','导出','export','soft',r.id)}${action('delete','删除','trash','danger',r.id)}</div>
    ${r.favs.length?`<p>已收藏至　${r.favs.map(id=>esc(folderName(id))).join('、')}</p>`:''}`+
    `<label>备注<input id="note" maxlength="500" value="${esc(r.note)}" placeholder="添加便于搜索的关键词"></label>`:
    `<textarea id="content" maxlength="1000000" autofocus placeholder="输入或粘贴文字"></textarea><label>备注<input id="note" maxlength="500" placeholder="可选"></label>`,
    r?'保存备注':'保存',async()=>{
      const note=$('#note').value.trim();
      if(r) await mutate(d=>{d.items.find(x=>x.id===r.id).note=note;});
      else {
        const text=$('#content').value;
        if(!text.trim()) throw Error('请先输入内容');
        await ingest([{text,note,at:Date.now()}],true);
      }
    },'detail');
}
function editText(r) {
  if(!r || r.image)return;
  const note=$('#note').value;
  dialog('编辑正文',`<label>正文<textarea id="content" maxlength="1000000" spellcheck="false"></textarea></label>
    <label>备注<input id="note" maxlength="500" value="${esc(note)}" placeholder="添加便于搜索的关键词"></label>`,
    '保存',async copy=>{
      const content=$('#content'),note=$('#note').value.trim();
      let text=content.value;
      if(!text.trim())throw Error('请先输入内容');
      // Textareas normalize line endings. Preserve unmodified text and Windows CRLF.
      if(text===r.text.replace(/\r\n?/g,'\n'))text=r.text;
      else if(r.text.includes('\r\n') && !/(^|[^\r])\n/.test(r.text))text=text.replace(/\n/g,'\r\n');
      if(text.length>1000000)throw Error('单条文字不能超过 100 万字');
      if(text!==r.text || note!==r.note) {
        await mutate(d=>{
          const item=d.items.find(x=>x.id===r.id);
          if(!item)throw Error('记录已不存在');
          item.text=text;
          item.note=note;
        });
      }
      if(copy) {
        try {await copyRecord(r.id);}
        catch {toast('修改已保存，复制失败，请稍后重新复制');}
      } else toast('修改已保存');
    },'editing');
  const save=$('#dialog [data-act=ok]');
  save.className='outline';
  save.insertAdjacentHTML('afterend',action('saveCopy','保存并复制',null,'primary'));
  const content=$('#content');
  content.value=r.text;
  content.focus();
  content.setSelectionRange(0,0);
}
function nameCheck(s,ignore) {
  s=s.trim();
  if(!s) throw Error('请输入收藏档名称');
  if(db.folders.some(f=>f.name===s && f.id!==ignore)) throw Error('已存在同名收藏档');
  return s;
}
function folderDialog(id) {
  dialog(id?'重命名收藏档':'新建收藏档',`<label>名称<input id="name" maxlength="40" value="${esc(id?folderName(id):'')}" placeholder="例如，项目资料" autofocus></label>`,id?'保存':'新建',async()=>{
    const name=nameCheck($('#name').value,id);
    await mutate(d=>{ if(id) d.folders.find(f=>f.id===id).name=name; else d.folders.push({id:Clip.uid(),name}); });
    toast(id?'已重命名':'已新建收藏档');
  });
}
function favorite(ids) {
  const one=ids.length===1?rows.find(r=>r.id===ids[0]):null;
  const list=db.folders.map(f=>`<label class="option"><input type="checkbox" value="${f.id}" ${one?.favs.includes(f.id)?'checked':''}>${icon('folder')}<span>${esc(f.name)}</span></label>`).join('');
  dialog(one?'收藏到':'收藏所选 '+ids.length+' 条',list+(one?'':'<p>批量添加时保留原有收藏。</p>')+
    `<label>新建收藏档<input id="name" maxlength="40" placeholder="输入名称即可新建并收藏" ${list?'':'autofocus'}></label>`,'保存',async()=>{
    const selected=[...document.querySelectorAll('.option input:checked')].map(el=>el.value);
    const name=$('#name').value.trim();
    if(name) nameCheck(name);
    if(!name && !selected.length && !one?.favs.length) throw Error('请选择或新建收藏档');
    await mutate(d=>{
      if(name) {const id=Clip.uid();d.folders.push({id,name});selected.push(id);}
      for(const r of d.items) if(ids.includes(r.id)) r.favs=one?selected:[...new Set([...r.favs,...selected])];
    });
    finishPick();toast(selected.length?'已保存收藏':'已取消收藏');
  });
}
function finishPick(){picking=false;chosen.clear();render();}
function confirmDelete(ids,mode) {
  const f=query.folder;
  const folder=mode==='dropFolder', move=mode==='unfile';
  dialog(folder?'删除收藏档？':move?'移出收藏档？':'删除 '+ids.length+' 条记录？',
    `<p>${folder?'将解散「'+esc(folderName())+'」，保留全部原始记录。':move?'仅从当前收藏档移出，原始记录仍会保留。':'将从所有分区和收藏档永久删除所选记录及对应照片。该操作无法撤销。'}</p>`,
    move?'移出':'确认删除',async()=>{
      await mutate(d=>{
        if(folder) d.folders=d.folders.filter(x=>x.id!==f);
        if(folder || move) {
          for(const item of d.items) if(folder||ids.includes(item.id)) item.favs=item.favs.filter(x=>x!==f);
        } else d.items=d.items.filter(r=>!ids.includes(r.id));
      });
      if(folder) navigate('all'); else finishPick();
      toast(move?'已移出':'已删除');
    },'destructive');
}
async function exportRows(ids) {
  const selected=rows.filter(r=>ids.includes(r.id));
  if(!selected.length) throw Error('请先选择记录');
  const ok=await request('export',Clip.exportData(selected,caption()));
  if(ok) toast('已导出 '+selected.length+' 条记录到 ZIP');
}
let systemDark=matchMedia('(prefers-color-scheme: dark)').matches;
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',e=>{systemDark=e.matches;applyTheme();});
function applyTheme() {
  const root=document.documentElement;
  root.classList.toggle('dark',android && !prefs.theme || prefs.theme==='dark' || prefs.theme==='auto' && systemDark);
  root.style.fontSize=({small:13,normal:15,large:17,xl:19}[prefs.font]||15)+'px';
  root.dataset.size=prefs.size || 'normal';
  root.classList.toggle('android',android);
}
function changePrefs(patch) {
  return enqueue(async()=>{
    const next={...prefs,...patch};
    const status=await request('prefs',{prefs:next,retryHotkey:'hotkey' in patch});
    prefs=next; applyTheme(); render();
    if(!android)displayShortcut(status);
    if(currentDialog==='settings') $('#pref-monitor').checked=prefs.monitor;
  });
}
function showUpdateSettings() {
  settings();
  $('#dialog [data-act=feed]').focus();
  $('#dialog .body').scrollTop=$('#dialog .body').scrollHeight;
}
function editFeed() {
  if(updateBusy)return;
  const standard=release.feeds[platform];
  dialog('配置更新源',`<label>版本清单地址<textarea id="feedUrl" inputmode="url" rows="3" maxlength="2048" spellcheck="false" autocomplete="off" autocapitalize="off">${esc(prefs.feedUrl||standard)}</textarea></label>
    <div class="row">${action('defaultFeed','恢复默认',null,'outline')}${action('mirrorFeed','GitHub 备用',null,'outline')}</div>
    <p>默认使用官网。也可填写可信的 ClipNest HTTPS 清单地址。仅在点「检查更新」时访问，下载始终前往官方下载中心。</p>`,'保存',async()=>{
    const url=Clip.feedUrl($('#feedUrl').value);
    await changePrefs({feedUrl:url===standard?'':url});
    if(currentDialog==='feed')showUpdateSettings();
    toast('更新源已保存');
  },'feed');
}
function settings() {
  const source=!prefs.feedUrl?'官网（默认）':prefs.feedUrl===release.feeds.mirror?'GitHub 备用':'自定义';
  const select=(key,label,options)=>`<label class="setting">${label}<select data-pref="${key}">${Object.entries(options).map(([k,v])=>`<option value="${k}" ${prefs[key]===k?'selected':''}>${v}</option>`).join('')}</select></label>`;
  const toggle=(key,label)=>`<label class="setting">${label}<input type="checkbox" class="toggle" id="pref-${key}" data-pref="${key}" ${prefs[key]?'checked':''}></label>`;
  dialog('设置',`<h3>外观</h3>
    ${select('theme','主题',{auto:'跟随系统',light:'日间',dark:'夜间'})}
    ${select('font','字体大小',{small:'小',normal:'标准',large:'大',xl:'特大'})}
    ${select('size','默认窗口大小',android?{compact:'紧凑',normal:'标准',wide:'全宽'}:{compact:'紧凑 · 940 × 660',normal:'标准 · 1120 × 760',wide:'宽屏 · 1360 × 860'})}
    <p>${android?'大屏设备按可用宽度调整，手机自动适应屏幕。':'下次启动时应用窗口大小。'}</p>
    ${shortcutSettings()}
    <h3>收录与存储</h3>
    ${toggle('monitor',android?'切回应用时自动收录':'自动收录剪贴板')}
    ${android?'':toggle('tray','关闭窗口时最小化到托盘')}
    <p>${android?'仅在应用获得焦点时读取最新内容，也可以从其他应用分享至 ClipNest。':'运行期间保存新复制或剪切的内容。'}文字与照片以未加密文件保存在本机。复制密码等私密信息前，建议先暂停。</p>
    <label>保存位置</label><div class="path">${esc(path)}</div>
    ${action('path','更改保存位置','folder','outline')}
    <h3>关于 ClipNest</h3>
    <div class="setting">版本号 <b>${esc(release.version||'待确认')}</b></div>
    <div class="setting">更新日期 <b>${esc(release.date||'待确认')}</b></div>
    <div class="setting"><span>更新源 · ${source}</span>${action('feed','配置更新源',null,'link')}</div>
    <div class="row about">${action('update',updateBusy?'检查中…':'检查更新',null,'outline') }${action('author','作者 Etherealnymph','external','link')}</div>
    <div id="updatestatus" role="status"></div>`,'',null,'settings');
  if(updateBusy) $('#dialog [data-act=update]').disabled=$('#dialog [data-act=feed]').disabled=true;
  displayShortcut();
}
async function checkUpdate() {
  if(updateBusy) return;
  const status=$('#updatestatus'),btn=$('#dialog [data-act=update]');
  updateBusy=true;btn.disabled=$('#dialog [data-act=feed]').disabled=true;btn.textContent='检查中…';status.textContent='';
  try {
    const value=Clip.checkRelease(release,platform,JSON.parse(await request('update')));
    if(value) {
      status.innerHTML=`<p>发现新版 ${esc(value.version)}　${esc(value.date)}</p><p>${esc(value.notes||'')}</p>${action('upgrade','前往更新','external','primary')}`;
    } else status.textContent='已是最新版本';
  } catch(e) {status.innerHTML='检查失败，请检查网络或更换更新源。'+action('update','重试',null,'link')+action('upgrade','下载中心','external','link');}
  finally {
    updateBusy=false;
    if(currentDialog==='settings') {
      const b=$('#dialog [data-act=update]');
      b.disabled=$('#dialog [data-act=feed]').disabled=false;b.textContent='检查更新';
      if(!btn.isConnected)$('#updatestatus').innerHTML=status.innerHTML;
      const body=$('#dialog .body');
      if($('#updatestatus').offsetHeight<body.clientHeight)body.scrollTop=body.scrollHeight;
      else $('#updatestatus').scrollIntoView({block:'start'});
    }
  }
}
async function handle(button) {
  const {act,value:v}=button.dataset;
  hidePop();
  const ids=v?[v]:[...chosen];
  switch(act) {
    case 'recordShortcut':recording=!recording;displayShortcut();break;
    case 'resetShortcut':await saveShortcut(defaultShortcut);break;
    case 'disableShortcut':await saveShortcut('');break;
    case 'read':
      if(v && $('#note') && $('#note').value.trim()!==rows.find(r=>r.id===v)?.note)await dialogHandler();
      readStart(v);break;
    case 'endRead':readEnd();break;
    case 'readFind':openIndex(true);break;
    case 'readShow':openIndex();break;
    case 'readHide':closeIndex();break;
    case 'readClear':resetFilters();query.zone='all';render(true);break;
    case 'readNext':readMove(1);break;
    case 'readPrev':readMove(-1);break;
    case 'readDetail':writeDialog(rows.find(r=>r.id===v));break;
    case 'readLink':dialog('在浏览器打开链接？',`<p>${esc(v)}</p>`,'打开',()=>request('open',{url:v}));break;
    case 'jump':jumpRead(v);closeIndex();$('#readStream').focus({preventScroll:true});break;
    case 'zone': navigate(v);break;
    case 'folder': navigate('all',v);break;
    case 'navOpen': $('#app').classList.add('open');break;
    case 'navClose': $('#app').classList.remove('open');break;
    case 'select': endQuick();picking=!picking;chosen.clear();render();break;
    case 'toggleAll':
      if(chosen.size===results.length) chosen.clear();
      else results.forEach(r=>chosen.add(r.id));
      render();break;
    case 'more':limit+=60;renderList();break;
    case 'sort':query.asc=!query.asc;render(true);break;
    case 'filter': filterDialog();break;
    case 'clear': resetFilters();render(true);break;
    case 'clearRange':resetRange();if(query.folder)query.zone='all';render(true);break;
    case 'resetDraft':
      for(const k of ['from','to','start','end']) $('#f-'+k).value='';
      $('#f-zone').value='all';break;
    case 'preset':{
      const a=new Date(),b=new Date();
      a.setDate(a.getDate()-[0,1,6,29][v]);
      if(v==='1') b.setDate(b.getDate()-1);
      $('#f-from').value=Clip.day(a);$('#f-to').value=Clip.day(b);break;
    }
    case 'add':pop(button,action('write','新建文本','edit')+action('import','导入照片','photo'));break;
    case 'write':writeDialog(null);break;
    case 'editText':editText(rows.find(r=>r.id===v));break;
    case 'collect':case 'import': {
      button.disabled=true;
      try {await ingest(await request(act),true);} finally {button.disabled=false;}
      break;
    }
    case 'copy':await copyRecord(v);break;
    case 'star':favorite(ids);break;
    case 'export':await exportRows(ids);break;
    case 'exportAll':await exportRows(results.map(r=>r.id));break;
    case 'delete':case 'unfile':case 'dropFolder':confirmDelete(ids,act);break;
    case 'newFolder':folderDialog();break;
    case 'rename':folderDialog(query.folder);break;
    case 'folderMenu':pop(button,action('rename','重命名','edit')+action('exportAll','导出筛选结果','export')+action('dropFolder','删除收藏档','trash','danger'));break;
    case 'monitor':await changePrefs({monitor:!prefs.monitor});toast(prefs.monitor?'已恢复自动收录':'已暂停自动收录');break;
    case 'settings':settings();break;
    case 'path':dialog('更改保存位置',`<p>将在所选目录内新建 ClipNest 子目录，复制全部记录和照片，成功后切换。原目录会保留一份副本，可在确认后自行清理。请仅选择你信任的本地目录。</p>`,'选择文件夹',async()=>{
      const result=await enqueue(()=>request('path'));
      if(result) {path=result;toast('保存位置已更改');}
      settings();
    });break;
    case 'author':await request('author');break;
    case 'update':await checkUpdate();break;
    case 'feed':editFeed();break;
    case 'defaultFeed':$('#feedUrl').value=release.feeds[platform];break;
    case 'mirrorFeed':$('#feedUrl').value=release.feeds.mirror;break;
    case 'upgrade':await request('open',{url:downloadPage});break;
    case 'close':closeDialog();break;
    case 'saveCopy':case 'ok':{
      const fn=dialogHandler;
      const controls=currentDialog==='editing' ? $('#dialog').querySelectorAll('button,input,textarea') : [button];
      for(const control of controls)control.disabled=true;
      try {
        if(currentDialog==='editing')await fn(act==='saveCopy');
        else await fn();
        if(fn===dialogHandler)closeDialog();
      } finally {for(const control of controls)control.disabled=false;}
      break;
    }
    case 'retry': await boot();break;
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');
  if(b){handle(b).catch(fail);return;}
  hidePop();
  if(e.target===$('#shade') && ready) closeDialog();
  const article=e.target.closest('article');
  if(!article) return;
  const id=article.dataset.id;
  if(picking) {
    if(chosen.has(id)) chosen.delete(id);else chosen.add(id);
    article.classList.toggle('selected',chosen.has(id));article.querySelector('.box').classList.toggle('on',chosen.has(id));renderBulk();
  } else writeDialog(rows.find(r=>r.id===id));
});
document.addEventListener('change',e=>{
  const key=e.target.dataset.pref;
  if(key) changePrefs({[key]:e.target.type==='checkbox'?e.target.checked:e.target.value}).catch(err=>{settings();fail(err);});
});
document.addEventListener('keydown',e=>{
  if(shortcutKey(e))return;
  if(e.key==='Escape' && ready && !e.isComposing) {e.preventDefault();back();return;}
  if(!$('#shade').hidden) {
    if(e.key==='Enter' && e.target.tagName==='INPUT' && !e.isComposing) $('#dialog [data-act=ok]')?.click();
    if(e.key==='Tab') {
      const all=$('#dialog').querySelectorAll('button:enabled,input,select,textarea'),first=all[0],last=all[all.length-1];
      if(e.shiftKey && e.target===first || !e.shiftKey && e.target===last) {e.preventDefault();(e.shiftKey?last:first).focus();}
    }
    return;
  }
  if(readKey(e) || searchKey(e))return;
  if(e.ctrlKey && ['k','f'].includes(e.key)) {e.preventDefault();$('#app').classList.remove('open');$('#search').focus();}
  if(e.target.matches('.entry') && ['Enter',' '].includes(e.key)) {e.preventDefault();e.target.click();}
  if(e.key==='Delete' && chosen.size && !e.target.matches('input,textarea')) confirmDelete([...chosen],'delete');
});
$('#search').addEventListener('input',e=>{query.q=e.target.value;render(true);});
for(const node of document.querySelectorAll('[data-icon]')) node.insertAdjacentHTML('afterbegin',icon(node.dataset.icon));
setupReader();
window.addEventListener('resize',hidePop);
async function boot() {
  try {
    const info=await request('init');
    release=info.release;path=info.path;
    prefs={theme:android?'dark':'auto',font:'normal',size:'normal',monitor:true,tray:true,...info.prefs};
    if(typeof info.dark==='boolean')systemDark=info.dark;
    applyTheme();
    db=Clip.validate(JSON.parse(info.data));
    closeDialog();rebuild();ready=true;
    const status=await request('ready');
    if(!android){
      if(prefs.hotkey===undefined)prefs.hotkey=defaultShortcut;
      displayShortcut(status);
      if(hotkeyError)toast('全局快捷键未启用，请到设置中更换组合键。');
    }
  } catch(err) {
    ready=false;
    dialog('无法打开资料库',`<p>${esc(err.message)}</p><p>请检查存储位置和访问权限。为保护已有记录，当前已停止写入。</p>${action('retry','重新打开',null,'primary')}`);
    $('#dialog header button').hidden=true;
  }
}
boot();
