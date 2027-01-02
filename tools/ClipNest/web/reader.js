'use strict';

// Rendering is local. Clipboard HTML stays text, images are labels and links need confirmation.
let markdownEngine;
function formatMarkdown(source) {
  try {
    if(!markdownEngine) {
      const md=window.markdownit({html:false,linkify:false,breaks:true,typographer:false,maxNesting:32});
      const attr=md.utils.escapeHtml;
      md.renderer.rules.image=(tokens,i)=>`<span class="externalImage">[图片 · ${attr(tokens[i].content || '未加载')}]</span>`;
      md.renderer.rules.link_open=(tokens,i)=>{
        const href=tokens[i].attrGet('href') || '';
        try {
          const u=new URL(href);
          if(u.protocol==='https:' && !u.username && !u.password) {
            return `<span role="link" tabindex="0" class="mdLink" data-act="readLink" title="${attr(u.href)}" data-value="${attr(u.href)}">`;
          }
        }catch{}
        return `<span class="inactiveLink" title="${attr(href)}">`;
      };
      md.renderer.rules.link_close=()=>'</span>';
      markdownEngine=md;
    }
    return markdownEngine.render(source);
  } catch {
    return `<div class="original">${esc(source)}</div>`;
  }
}
let reading=false, readId='', firstSheet=0, afterSheet=0, indexed=0, pendingFrame=0;
const batch=12;
function readStart(id) {
  const start=id || $('#list .pointed')?.dataset.id || results[0]?.id;
  if(!$('#shade').hidden)closeDialog();
  if(!start || !results.some(r=>r.id===start)){toast('记录已不在当前筛选结果中');return;}
  endQuick();
  reading=true;
  $('#app').hidden=true;
  $('#reader').hidden=false;
  $('#readFormat').value=prefs.readFormat||'auto';
  $('#readSearch').value=query.q;
  drawReader(true,start);
  $('#readStream').focus({preventScroll:true});
}
function readEnd() {
  reading=false;
  closeIndex();
  $('#app').hidden=false;
  $('#reader').hidden=true;
  $('#readIndex').replaceChildren();
  $('#readStream').replaceChildren();
  const pos=results.findIndex(r=>r.id===readId);
  if(pos>=limit) {limit=pos+1;renderList();}
  const current=$('#list [data-id="'+readId+'"]');
  if(current)current.scrollIntoView({block:'nearest'});
  readId='';
}
function closeIndex() {
  $('#reader').classList.remove('indexOpen');
  $('#book').inert=false;
}
function openIndex(focus=false) {
  const narrow=matchMedia('(max-width:800px)').matches;
  $('#reader').classList.toggle('indexOpen',narrow);
  $('#book').inert=narrow;
  if(focus) $('#readSearch').focus();
  else $('#readIndex .current')?.scrollIntoView({block:'nearest'});
}
function readIndexRow(r) {
  const name=r.image?(r.note||'照片'):(r.text.trimStart().slice(0,120).split(/\r?\n/)[0].replace(/^#{1,6}\s+/,'') || r.note);
  const subtitle=r.image?'照片':r.tags.includes('md')?'Markdown':Clip.sections[r.tags[0]];
  return `<button data-act="jump" data-value="${r.id}">
   ${r.image?`<img alt="" loading="lazy" src="/thumb/${r.image}">`:icon(r.tags[0])}
   <span><b class="trim">${esc(name)}</b><small>${Clip.day(r.at).slice(5)}　${Clip.clock(r.at)} · ${subtitle}</small></span>
   ${r.favs.length?icon('bookmark',true):''}</button>`;
}
function appendIndex(end) {
  const last=Math.min(results.length,end);
  if(last<=indexed)return;
  $('#readIndex').insertAdjacentHTML('beforeend',results.slice(indexed,last).map(readIndexRow).join(''));
  indexed=last;
}
function sheet(r) {
  const mode=$('#readFormat').value;
  const formatted=!r.image && (mode==='markdown' || mode==='auto' && r.tags.includes('md'));
  let body;
  if(r.image) {
    const ratio=Number(r.w)/Number(r.h);
    const sizing=Number.isFinite(ratio)&&ratio>0?`style="aspect-ratio:${ratio};width:min(100%,${Number(r.w)}px,${ratio*76}vh)"`:'';
    body=`<img class="readingPhoto" src="/photo/${r.image}" alt="${esc(r.note||'照片')}" ${sizing} loading="lazy">`;
  } else {
    body=formatted?`<div class="markdown">${formatMarkdown(r.text)}</div>`:`<div class="original">${esc(r.text)}</div>`;
  }
  return `<section class="sheet" data-record="${r.id}">
   <header>
    <time>${Clip.day(r.at)}　${Clip.clock(r.at,true)}</time>
    <small>${formatted?'Markdown':r.image?'照片':'原文'}</small>
    <span class="spacer"></span>
    ${square('star','收藏','bookmark',r.id,!!r.favs.length)}${square('copy','复制原始内容','copy',r.id)}${square('readDetail',r.image?'详情和备注':'详情、编辑和备注','dots',r.id)}
   </header>
   ${r.note?`<div class="readNote">${esc(r.note)}</div>`:''}
   ${body}
  </section>`;
}
function insertSheets(from,to,where) {
  $('#readStream').insertAdjacentHTML(where,results.slice(from,to).map(sheet).join(''));
}
function sheetFor(id) {return $('#readStream [data-record="'+id+'"]');}
function positionRead(i,force=false) {
  if(!force && results[i]?.id===readId)return;
  readId=results[i]?.id||'';
  $('#readPosition').textContent=`${readId?i+1:0} / ${results.length}`;
  $('#readBar [data-act=readPrev]').disabled=i<1;
  $('#readBar [data-act=readNext]').disabled=i<0 || i+1>=results.length;
  appendIndex(i+40);
  const prev=$('#readIndex .current');
  if(prev){prev.classList.remove('current');prev.removeAttribute('aria-current');}
  const target=$('#readIndex [data-value="'+readId+'"]');
  if(target){
    target.classList.add('current');
    target.setAttribute('aria-current','true');
    target.scrollIntoView({block:'nearest'});
  }
}
function jumpRead(id,offset=0) {
  const i=results.findIndex(r=>r.id===id);
  if(i<0)return;
  const stream=$('#readStream');
  if(!sheetFor(id)){
    firstSheet=Math.max(0,i-3);
    afterSheet=Math.min(results.length,i+batch);
    stream.replaceChildren();
    insertSheets(firstSheet,afterSheet,'beforeend');
  }
  stream.scrollTop=sheetFor(id).offsetTop+Math.max(0,Math.min(offset,sheetFor(id).offsetHeight-1));
  positionRead(i,true);
}
function drawReader(reset=false,id='') {
  if(!reading)return;
  const stream=$('#readStream');
  const old=sheetFor(readId);
  const keep=!reset && old && results.some(r=>r.id===readId);
  const offset=keep?stream.scrollTop-old.offsetTop:0;
  const start=id || (keep?readId:results[0]?.id);
  const scope=caption()+(query.zone!=='all' && query.folder?' · '+Clip.sections[query.zone]:'');
  $('#readScope').textContent=scope+' · '+results.length;
  $('#readSide [data-act=filter]').classList.toggle('active',$('#filter').classList.contains('active'));
  $('#readSide [data-act=sort]').classList.toggle('asc',query.asc);
  if($('#readSearch').value!==query.q)$('#readSearch').value=query.q;
  const index=$('#readIndex');
  index.replaceChildren();indexed=0;
  stream.replaceChildren();
  if(!results.length){
    index.innerHTML=`<p>没有匹配的记录</p>${action('readClear','重置搜索',null,'link')}`;
    stream.innerHTML=`<div class="empty"><h2>没有匹配的记录</h2><p>调整关键词或清除筛选后重新阅读。</p>${action('readClear','重置搜索','search','link')}</div>`;
    positionRead(-1,true);
    return;
  }
  appendIndex(80);
  jumpRead(start,offset);
}
function trackReading() {
  pendingFrame=0;
  if(!reading || !results.length)return;
  const stream=$('#readStream');
  const top=stream.scrollTop;
  const list=stream.children;
  if(!list.length)return;
  let lo=0,hi=list.length;
  while(lo+1<hi){
    const mid=(lo+hi)>>1;
    if(list[mid].offsetTop<=top+2)lo=mid;
    else hi=mid;
  }
  positionRead(firstSheet+lo);
  if(firstSheet && top<stream.clientHeight){
    const old=list[0],from=Math.max(0,firstSheet-batch);
    insertSheets(from,firstSheet,'afterbegin');
    firstSheet=from;
    stream.scrollTop=top+old.offsetTop;
  }
  if(afterSheet<results.length && stream.scrollHeight-stream.scrollTop<stream.clientHeight*2.5){
    const to=Math.min(results.length,afterSheet+batch);
    insertSheets(afterSheet,to,'beforeend');
    afterSheet=to;
  }
}
function readMove(by) {
  const i=results.findIndex(r=>r.id===readId);
  if(results[i+by])jumpRead(results[i+by].id);
}
function readKey(e) {
  if(!reading)return false;
  if(e.ctrlKey && ['k','f'].includes(e.key)) {e.preventDefault();openIndex(true);return true;}
  if(e.target.id==='readSearch' && e.key==='Enter' && results.length && !e.isComposing) {
    e.preventDefault();jumpRead(results[0].id);closeIndex();$('#readStream').focus({preventScroll:true});
  }else if(e.target.matches('.mdLink') && (e.key==='Enter'||e.key===' ')){
    e.preventDefault();e.target.click();
  }else if(!e.target.matches('input,select,textarea,button') && ['ArrowLeft','ArrowRight'].includes(e.key)) {
    e.preventDefault();readMove(e.key==='ArrowLeft'?-1:1);
  }
  return true;
}
function setupReader() {
  $('#readSearch').addEventListener('input',e=>{
    query.q=e.target.value;$('#search').value=query.q;render(true);
  });
  $('#readFormat').addEventListener('change',e=>{
    const mode=e.target.value;
    changePrefs({readFormat:mode}).catch(err=>{$('#readFormat').value=prefs.readFormat||'auto';fail(err);});
  });
  $('#readIndex').addEventListener('scroll',e=>{
    const s=e.target;
    if(s.scrollHeight-s.scrollTop<s.clientHeight*2)appendIndex(indexed+80);
  });
  $('#readStream').addEventListener('scroll',()=>{
    if(!pendingFrame)pendingFrame=requestAnimationFrame(trackReading);
  });
  window.addEventListener('resize',()=>{if(reading && innerWidth>800)closeIndex();});
}

// Windows global shortcut preferences and keyboard selection in the history search field.
const defaultShortcut='Ctrl+Alt+V';
let hotkeyError='',recording=false,quick=false,returnOnCopy=false,pointed='';
function displayShortcut(value) {
  if(value && typeof value==='object' && 'hotkey' in value){
    prefs.hotkey=value.hotkey;
    hotkeyError=value.error||'';
  }
  if($('#shortcutText')) {
    $('#shortcutText').textContent=recording?'请按组合键…':(prefs.hotkey||'已停用');
    $('#shortcutText').classList.toggle('active',recording);
    $('#shortcutError').textContent=hotkeyError;
  }
}
function shortcutSettings(){
  if(android)return '';
  return `<h3>快捷键</h3>
   <div class="setting"><span>全局调出记录</span><button id="shortcutText" class="outline" data-act="recordShortcut"></button></div>
   <p>点击上方按钮，再按 Ctrl 或 Alt 搭配字母、数字、空格或 F1 至 F11，可加 Shift。按 Esc 取消。</p>
   <div id="shortcutError" role="status"></div>
   <div class="row">${action('resetShortcut','恢复默认',null,'link') }${action('disableShortcut','停用',null,'link')}</div>`;
}
async function saveShortcut(key) {
  recording=false;
  displayShortcut();
  try {
    await changePrefs({hotkey:key});
    hotkeyError='';displayShortcut();
    toast(key?'快捷键已设为 '+key:'已停用全局快捷键');
  } catch(err) {
    hotkeyError=err.message;
    displayShortcut();fail(err);
  }
}
function shortcutKey(e) {
  if(!recording || currentDialog!=='settings')return false;
  e.preventDefault();
  if(e.key==='Escape' || e.key==='Tab'){recording=false;displayShortcut();return true;}
  if(e.repeat || ['Shift','Control','Alt','Meta'].includes(e.key))return true;
  const code=e.code.replace(/^(Key|Digit)/,'');
  if(e.metaKey || !(e.ctrlKey || e.altKey) || !/^([A-Z0-9]|Space|F([1-9]|1[01]))$/.test(code)){
    $('#shortcutError').textContent='请按受支持的组合键，或按 Esc 取消。';return true;
  }
  const key=[e.ctrlKey&&'Ctrl',e.altKey&&'Alt',e.shiftKey&&'Shift',code].filter(Boolean).join('+');
  saveShortcut(key);
  return true;
}
function endQuick(){
  quick=false;returnOnCopy=false;pointed='';
  $('#quickTip').hidden=true;
  $('#list .pointed')?.classList.remove('pointed');
}
function focusHistory(background) {
  if(recording){recording=false;displayShortcut();return;}
  if(!$('#shade').hidden)return; // Keep unsaved edits and confirmations intact.
  hidePop();
  if(reading)readEnd();
  resetFilters();query.asc=false;
  navigate('all');
  quick=true;returnOnCopy=!!background;$('#quickTip').hidden=false;
  pointResult(0);
  $('#search').focus();
}
function pointResult(index) {
  $('#list .pointed')?.classList.remove('pointed');
  const i=Math.min(results.length-1,Math.max(0,index));
  pointed=results[i]?.id||'';
  if(!pointed)return;
  if(i>=limit){limit=i+60;renderList();}
  const target=$('#list [data-id="'+pointed+'"]');
  if(target) {target.classList.add('pointed');target.scrollIntoView({block:'nearest'});}
}
function searchKey(e){
  if(e.target!==$('#search') || picking || e.isComposing || e.keyCode===229)return false;
  const idx=results.findIndex(r=>r.id===pointed);
  if(e.key==='ArrowDown'||e.key==='ArrowUp') {
    e.preventDefault();
    pointResult(idx<0?0:idx+(e.key==='ArrowDown'?1:-1));
    return true;
  }
  if(e.key==='Enter' && results.length) {
    e.preventDefault();
    if(e.repeat)return true;
    const r=results[Math.max(0,idx)];
    if(e.shiftKey)readStart(r.id);
    else copyRecord(r.id,true).catch(fail);
    return true;
  }
  return false;
}
async function copyRecord(id,fromSearch=false) {
  const r=rows.find(r=>r.id===id);
  const dismiss=quick && returnOnCopy && (fromSearch || document.activeElement?.closest('#list'));
  await request('copy',{text:r.text,image:r.image});
  if(quick)endQuick();
  if(dismiss)await request('dismiss');
  else toast('已复制到剪贴板');
}
