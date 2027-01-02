import release from '../../release.json' with {type:'json'};
import {parseReadings} from '../../../FolioNest/src/voice/overrides.js';
import {narrate,pauseVoice,speaking,stopVoice} from './voice/voice.js';
import './check-updates.js';
import {reader,canRead,byName,mdToolbar} from './reader.js';
import {linkResources} from './links.js';
import {typeShortcut} from './pairs.js';
import {assistant} from './assistant.js';
import {call,signal} from './bridge.js';
import {icon,decorate} from './icons.js';
import {templates,samples} from './samples.js';
import {encodings,legacy,legacyBytes,decodeFile,encodeFile,ext,lang,runner,scriptType,isWord,isHTML,fromBase64,limit} from './files.js';
import {readingStart,markSpeech,nextSnippetField,hasNextSnippetField,editorState,createView,updatePrefs,commands,changed,closeAux,closeCompletion,format,getMarks,hasUndo,hasRedo} from './editor.js';

const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement;
const tabs=[],dirtySessions=new Set();
const defaults={speed:100,chineseVoice:'natural',englishVoice:'F2',encoding:'UTF-8',theme:'system',font:15,ui:15,width:0,tab:4,wrap:true,numbers:true,suggest:true,autoPair:true,keys:true,
  symbols:"{}:+-*&/\\()[];\"'=<>_#!|$%@\x60~^,?.",combos:''};
let prefs={...defaults},night=false,view=null,active=null,ready=false,saving=false;
let recent=[],snippets=[],running=null,warm=null,toastTimer,flushTimer,deadlineTimer,scrollTimer,dialogAction=null;
const current=()=>tabs.find(t=>t.id===active);
const identity=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),i=>i.toString(16).padStart(8,'0')).join('');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const fileIcon=name=>isWord(name)?'doc':isHTML(name)?'globe':runner(name)||['json','java','css','kt','rs','xml','ts','sql','sh','bash','bat','cmd'].includes(ext(name))?'code':'text';
function toast(message,long=false){
  clearTimeout(toastTimer);
  const out=$('#toast');out.textContent=message;out.hidden=false;
  toastTimer=setTimeout(()=>out.hidden=true,long?4400:2300);
}
function failure(e){toast(e.message||String(e),true);}
function safely(fn){
  try{const r=fn();if(r?.catch)r.catch(failure);}catch(e){failure(e);}
}
function applyTheme(){
  const dark=prefs.theme==='dark'||(prefs.theme==='system'&&night);
  root.dataset.theme=dark?'dark':'light';
  root.style.setProperty('--editor-size',prefs.font+'px');
  root.style.setProperty('--ui-size',prefs.ui+'px');
  root.style.setProperty('--max',prefs.width?prefs.width+'px':'100%');
  $('#workspace').classList.toggle('compact',prefs.width===360);
  signal('theme',{mode:prefs.theme,dark,width:prefs.width});
  view?.requestMeasure();
}
function syncCurrent(){
  const tab=current();
  if(!tab||!view)return;
  tab.state=view.state;
  tab.scroll=Math.round(view.scrollDOM.scrollTop);
  tab.left=Math.round(view.scrollDOM.scrollLeft);
}
function snapshot(tab){
  const {id,name,uri,hash,dirty,encoding,newline,protect,sample,scroll,left,stdin}=tab;
  const {head,anchor}=tab.state.selection.main;
  return {id,name,uri,hash,dirty,encoding,newline,protect,sample,read:tab.read||0,hint:!!tab.hint,scroll,left,stdin,
    text:tab.state.doc.toString(),marks:getMarks(tab.state),head,anchor};
}
function schedule(tab,immediate=false){
  if(tab)dirtySessions.add(tab.id);
  clearTimeout(flushTimer);
  if(immediate)flush();
  else {
    flushTimer=setTimeout(flush,350);
    // A long uninterrupted typing session still needs periodic checkpoints.
    if(!deadlineTimer)deadlineTimer=setTimeout(flush,1800);
  }
}
function flush(){
  if(!ready)return;
  clearTimeout(flushTimer);clearTimeout(deadlineTimer);deadlineTimer=null;syncCurrent();
  const meta={prefs,active,recent,snippets,order:tabs.map(t=>t.id)};
  const docs=tabs.filter(t=>dirtySessions.has(t.id)).map(snapshot);
  dirtySessions.clear();
  call('session',{meta,docs}).catch(e=>{
    for(const doc of docs)dirtySessions.add(doc.id);
    toast('草稿未能写入手机，请手动保存。'+e.message,true);
  });
}
function update(u){
  const tab=current();
  if(!tab||u.view!==view)return;
  tab.state=u.state;
  if(hasNextSnippetField(u.startState)!==hasNextSnippetField(u.state))syncFieldButton();
  if(changed(u)){
    if(speaking())stopVoice();
    tab.dirty=true;
    tab.sample=false;tab.hint=false;
    if(tab.output)tab.output.stale=true;
    $('#tabs .active')?.classList.add('dirty');
    updateStatus();
    schedule(tab);
  } else if(u.selectionSet){
    updateStatus();
    clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>schedule(tab),500);
  }
}
function watchScroll(){
  clearTimeout(scrollTimer);
  scrollTimer=setTimeout(()=>{if(current())schedule(current());},640);
}
function create(data){
  const t={id:identity(),uri:'',hash:'',dirty:false,encoding:'UTF-8',newline:'LF',scroll:0,left:0,stdin:'',...data};
  if(isWord(t.name))t.encoding=ext(t.name).toUpperCase();
  t.state=editorState(t,prefs,update,act);
  delete t.text;delete t.marks;
  tabs.push(t);
  return t;
}
function newFile(name,text='',sample=false,hint=false,encoding=prefs.encoding){
  if(tabs.length>=24)return toast('最多可同时打开 24 个文件，请先关闭部分标签。');
  const t=create({name,text,sample,hint,encoding,dirty:!sample,newline:scriptType(name)==='bat'?'CRLF':'LF'});
  dirtySessions.add(t.id);select(t.id,!sample && !text && !hint);
}
function chooseName(name){
  const sep=name.lastIndexOf('.'),base=sep>0?name.slice(0,sep):name,tail=sep>0?name.slice(sep):'';
  let result=name,count=1;
  while(tabs.some(t=>t.name===result))result=base+' ('+(++count)+')'+tail;
  return result;
}
function revealTab(){
  // Scroll only the file bar. Scrolling its ancestors can move an open
  // dialog or an editor with an active on-screen keyboard.
  const strip=$('#tabs'),selected=strip.querySelector('.active');
  if(!selected||!strip.clientWidth)return;
  const box=strip.getBoundingClientRect(),item=selected.getBoundingClientRect();
  if(item.left<box.left||item.width>box.width)strip.scrollLeft+=item.left-box.left;
  else if(item.right>box.right)strip.scrollLeft+=item.right-box.right;
}
function renderTabs(){
  tabs.sort(byName);
  $('#tabs').innerHTML=[...tabs].sort(byName).map(t=>'<div class="tab'+(t.id===active?' active':'')+(t.dirty?' dirty':'')+'">'+
    '<button role="tab" aria-selected="'+(t.id===active)+'" data-do="select" data-id="'+t.id+'">'+
    icon(fileIcon(t.name))+'<span class="label">'+esc(t.name)+'</span></button>'+
    '<button class="closeTab" data-do="close" data-id="'+t.id+'" aria-label="关闭 '+esc(t.name)+'">'+icon('close')+'</button></div>').join('');
  $('#count').textContent=tabs.length;
  revealTab();
}
function select(id,newly=false){
  // Cancel delayed completion while the old tab still owns the view.
  // Plain text and Markdown states don't have a completion field.
  if(view&&id!==active)closeCompletion(view);
  if(id!==active)stopVoice();
  if(warm&&warm.id!==id)releaseCompiler();
  if(id!==active&&running)stopRun('已切换文件，停止运行');
  if(active&&current()){
    syncCurrent();dirtySessions.add(active);
  }
  active=id;
  const t=current();
  const empty=!t;
  $('#editor').hidden=empty;
  $('footer').hidden=empty;
  $('.tabline').hidden=empty;
  $('.top [data-do=find]').disabled=empty;
  $('.top [data-do=copyAll]').disabled=empty;
  $('#empty').hidden=!empty;
  $('#mdbar').hidden=!['md','markdown'].includes(ext(t?.name||''));
  $('#format').hidden=ext(t?.name||'')!=='docx';
  renderTabs();
  if(!t){
    $('#seedBar').hidden=$('#hintCode').hidden=true;
    view?.destroy();view=null;
    hideOutput();schedule(null,true);return;
  }
  const {scroll=0,left=0}=t;
  if(!view){
    view=createView($('#editor'),t.state);
    view.scrollDOM.addEventListener('scroll',watchScroll,{passive:true});
  }else if(view.state!==t.state)view.setState(t.state);
  $('#editor').classList.toggle('document',isWord(t.name)||['txt',''].includes(ext(t.name)));
  $('#stdin').value=t.stdin||'';
  if(t.output?.visible)displayOutput(t.output.mode||'output');else hideOutput();
  updateStatus();updateActions();
  if(newly)view.focus();
  requestAnimationFrame(()=>{
    if(active!==id||!view)return;
    view.scrollDOM.scrollTop=scroll;view.scrollDOM.scrollLeft=left;
  });
  schedule(t,true);
}
function close(id=active,force=false){
  const index=tabs.findIndex(t=>t.id===id),t=tabs[index];
  if(!t)return;
  if(t.dirty&&!force) {
    sheet('保存更改？','<p>「'+esc(t.name)+'」有尚未保存的更改。关闭并丢弃后，对应的本地草稿也会移除。</p>'+
      '<div class="buttons"><button data-a="drop" class="warn">丢弃</button><button data-a="keep" class="primary">保存并关闭</button></div>',async a=>{
        dismiss();
        if(a==='drop')close(id,true);
        if(a==='keep'&&await save(t,false)&&!t.dirty)close(id,true);
      });return;
  }
  if(id===active&&running)stopRun();
  tabs.splice(index,1);dirtySessions.delete(id);
  if(active===id){active=null;select(tabs[Math.min(index,tabs.length-1)]?.id||null);}
  else {renderTabs();schedule(null,true);}
}
function sampleKey(name){
  return isHTML(name)?'html':runner(name)||scriptType(name)||ext(name);
}
function hintFor(t){
  const key=sampleKey(t.name);
  return t.hint&&!t.uri&&!t.state.doc.length&&Object.hasOwn(samples,key)?samples[key]:'';
}
function sourceFor(t){return hintFor(t)||t.state.doc.toString();}
function startWriting(keep,anchor=0){
  const t=current(),example=t&&hintFor(t);
  if(!example)return;
  t.hint=false;
  if(keep)view.dispatch({changes:{from:0,to:0,insert:example},selection:{anchor},scrollIntoView:true});
  else t.sample=false;
  updateStatus();schedule(t);view.focus();
}
const sizes=new WeakMap();
function measure(t){
  const doc=t.state.doc;
  const style=t.encoding+'-'+t.newline;
  let stat=sizes.get(doc);
  if(!stat||stat.style!==style){
    const text=doc.toString(),extra=t.newline==='CRLF'?doc.lines-1:0;
    let units=0;
    for(const ignored of text)units++;
    const length=t.encoding.startsWith('UTF-16')?2+2*(text.length+extra):
      new TextEncoder().encode(text).length+extra+(t.encoding==='UTF-8 BOM'?3:0);
    stat={style,units,length,approx:isWord(t.name)};
    if(legacy.includes(t.encoding)){
      try{stat.length=legacyBytes(text,t.encoding).length+extra}
      catch{stat.approx=true}
    }
    sizes.set(doc,stat);
  }
  return stat;
}
function updateStatus(){
  const t=current();if(!t)return;
  const state=t.state;
  const {head,from,to}=state.selection.main,line=state.doc.lineAt(head);
  const hint=hintFor(t);
  $('#seedBar').hidden=$('#hintCode').hidden=!hint;
  if(hint)$('#seedTitle').textContent=runner(t.name)||isHTML(t.name)?'示例 · 可直接运行':'示例 · 点击可编辑';
  if(hint&&$('#hintCode').textContent!==hint){
    $('#hintCode').textContent=hint;
    $('#hintCode').scrollTop=0;
  }
  const {units,length,approx}=measure(t);
  $('#measure').textContent=units+' 字符 · '+(approx?'≈':'')+(length<1024?length+' B':(length/1024).toFixed(1)+' KiB');
  $('#measure').title=(isWord(t.name)?'正文 UTF-8 估算':'编码后大小')+' · '+length+' 字节';
  $('#type').textContent=lang(t.name);
  $('#cursor').textContent=from!==to?'已选 '+(to-from)+' 字符':'行 '+line.number+'　列 '+(head-line.from+1);
  $('#state').textContent=t.dirty?'草稿 · '+t.encoding:t.sample?'示例 · '+t.encoding:t.encoding;
  $('[data-do=undo]').disabled=!hasUndo(state);
  $('[data-do=redo]').disabled=!hasRedo(state);
}
function updateActions(){
  const t=current();if(!t)return;
  $('#save').disabled=saving;
  $('#browse').hidden=!isHTML(t.name);
  const run=$('#run');
  run.className=running?'warn':'primary';
  run.innerHTML=running?icon('stop')+'停止':isHTML(t.name)||runner(t.name)?icon('play')+'运行':icon('saveAs')+'另存';
  $('#keys').hidden=!prefs.keys;
  syncFieldButton();
  $('#keyReveal').hidden=prefs.keys;
}

function remember(t){
  if(!t.uri)return;
  recent=[{name:t.name,uri:t.uri},...recent.filter(r=>r.uri!==t.uri)].slice(0,24);
}
function openFiles(response,encoding='auto'){
  if(response.cancelled)return;
  const issues=[...(response.errors||[])];
  let focus=null,protectedDoc=false;
  for(const file of [...(response.files||[])].sort(byName)){
    try {
      const open=tabs.find(t=>t.uri===file.uri);
      if(open){focus=open;continue;}
      if(tabs.length>=24){issues.push('同时打开的标签已达 24 个。');break;}
      const data=decodeFile(file.name,fromBase64(file.data),encoding);
      const t=create({name:file.name,uri:file.uri,hash:file.hash,...data});
      protectedDoc||=!!t.protect;
      dirtySessions.add(t.id);remember(t);focus=t;
    }catch(e){issues.push(file.name+' · '+(e.message||'无法读取此文件'));}
  }
  if(focus)select(focus.id);
  if(issues.length)sheet('部分文件未能打开','<p>'+issues.map(esc).join('<br>')+'</p>');
  else if(protectedDoc)wordNotice();
  return !!focus;
}
function wordNotice(){
  sheet('Word 文档编辑','<p>DOC 读取和保存正文。DOCX 还支持文字颜色、加粗、斜体和下划线。图片、表格布局、批注等复杂内容不会保留。</p><p>为保护原件，从手机打开的 Word 文档首次保存时会另存副本。</p><div class="buttons"><button class="primary" data-do="dismiss">知道了</button></div>');
}
function validate(name){
  if(!name.trim()||/[/\\:*?"<>|\x00-\x1f]/.test(name)||/\.$/.test(name)||new TextEncoder().encode(name).length>220)
    throw new Error('文件名无效，请缩短名称并去掉路径符号。');
  return name.trim();
}
async function save(t,as=false,chosen,requested){
  if(!t||saving)return false;
  if((as || t.protect)&&!chosen)return saveAs(t);
  const name=validate(chosen||t.name);
  const snap=t.state,marks=getMarks(snap);
  const example=t.sample&&hintFor(t);
  const text=example||snap.doc.toString();
  if(t.protect&&chosen===t.name&&!as)throw new Error('请选择副本名称。');
  const encoding=requested||(isWord(t.name)?prefs.encoding:t.encoding);
  const targetScript=scriptType(name);
  const newline=as&&targetScript&&targetScript!==scriptType(t.name)?(targetScript==='bat'?'CRLF':'LF'):t.newline;
  const payload=encodeFile(name,text,marks,encoding,newline);
  saving=true;updateActions();
  try{
    const dest=as||t.protect?'':t.uri;
    const result=await call('save',{name,uri:dest,hash:dest?t.hash:'',protectUri:t.protect?t.uri:'',...payload});
    if(result.cancelled)return false;
    if(result.conflict){
      sheet('原文件已变化','<p>文件已在其他应用中更改，或当前没有写入权限。可以另存一份保留本次编辑。</p><div class="buttons"><button data-do="dismiss">取消</button><button class="primary" data-a="copy">另存副本</button></div>',()=>{
        dismiss();saveAs(t);
      });return false;
    }
    if(!tabs.includes(t))return false;
    const untouched=t.state.doc.eq(snap.doc)&&JSON.stringify(getMarks(t.state))===JSON.stringify(marks)&&
      (!example||t.hint);
    const newName=result.name||name, switchType=ext(newName)!==ext(t.name);
    Object.assign(t,{name:newName,hash:result.hash,uri:result.uri,encoding:result.encoding||payload.encoding,newline,dirty:!untouched,protect:false,sample:false,hint:false});
    if(switchType||(example&&untouched)){
      if(t.id===active)closeCompletion(view);
      t.state=editorState({...snapshot(t),text:untouched?text:t.state.doc.toString(),marks:ext(newName)==='docx'?getMarks(t.state):[]},prefs,update,act);
      t.output=null;
      if(t.id===active){view.setState(t.state);select(t.id);}
    }
    remember(t);renderTabs();updateStatus();updateActions();schedule(t,true);
    toast('已保存 '+t.name+(untouched?'':'，仍有新改动'));
    return true;
  }finally{saving=false;updateActions();}
}
function encodingField(value,label='文件编码',automatic=false){
  const choices=automatic?['auto',...encodings]:encodings;
  return '<label class="setting encodingField">'+label+'<select id="encoding">'+choices.map(id=>
    '<option value="'+id+'"'+(id===value?' selected':'')+'>'+(id==='auto'?'自动识别':id)+'</option>').join('')+'</select></label>';
}
function saveAs(t,asMd=false){
  const dot=t.name.lastIndexOf('.');
  const suggested=asMd?chooseName((dot>0?t.name.slice(0,dot):t.name)+'.md'):t.protect?t.name.slice(0,dot)+'_副本'+t.name.slice(dot):t.name;
  return new Promise(resolve=>{
    let submitted=false;
    sheet('另存为','<label>文件名和扩展名<input id="filename" class="name" autocomplete="off" value="'+esc(suggested)+'"></label>'+
      encodingField(isWord(t.name)?prefs.encoding:t.encoding)+
      '<p class="note">下一步选择手机中的保存位置。修改扩展名可以转换格式。</p>'+
      '<p class="note" id="conversion"></p><div class="buttons"><button data-do="dismiss">取消</button><button class="primary" data-a="go">选择位置</button></div>',async a=>{
        if(a!=='go')return;
        const name=validate($('#filename').value);
        const requested=$('#encoding').value;
        submitted=true;dismiss();
        try{resolve(await save(t,true,name,requested));}catch(e){failure(e);resolve(false);}
      },()=>{if(!submitted)resolve(false);});
    const explain=()=>{
      $('.encodingField').hidden=isWord($('#filename').value);
      $('#conversion').textContent=ext($('#filename').value)!=='docx'&&getMarks(t.state).length?'转换为此格式时仅保留纯文本。':'';
    };
    $('#filename').oninput=explain;explain();
  });
}

let sheetClosed=null;
function dismiss(){
  if($('#shade').hidden)return;
  const done=sheetClosed;
  sheetClosed=null;dialogAction=null;
  $('#shade').hidden=true;$('#sheetBody').replaceChildren();
  $('#sheetBody').classList.remove('settings');$('#sheetFooter').replaceChildren();$('#sheetFooter').hidden=true;
  $('#workspace').removeAttribute('inert');
  done?.();
}
function sheet(title,html,action,done){
  dismiss();
  view?.contentDOM.blur();
  $('#workspace').setAttribute('inert','');
  $('#sheetTitle').textContent=title;$('#sheetBody').innerHTML=html;
  const body=$('#sheetBody'),footer=$('#sheetFooter');
  decorate(body);
  // Only the final action row belongs in the fixed footer. Rows next to
  // editable fields and previous chat replies stay in their own context.
  const actions=body.lastElementChild;
  if(actions?.classList.contains('buttons')){
    footer.replaceChildren(...actions.childNodes);
    actions.remove();
    footer.hidden=false;
    footer.scrollTop=0;
  }
  $('#shade').hidden=false;body.scrollTop=0;
  dialogAction=action;sheetClosed=done;
}
const row=(key,symbol,title,detail='',cls='')=>'<button class="item '+cls+'" data-a="'+esc(key)+'">'+icon(symbol)+
    '<span class="trim">'+esc(title)+(detail?'<small>'+esc(detail)+'</small>':'')+'</span>'+icon('right')+'</button>';
const divider='<div class="rule"></div>';
const tile=(key,symbol,title)=>'<button class="tile" data-a="'+key+'">'+icon(symbol)+esc(title)+'</button>';
const chips=(key,items,value)=>'<div class="chips" data-key="'+key+'">'+items.map(([id,label])=>'<button data-a="'+key+'-'+id+'" class="'+(id===value?'on':'')+'">'+esc(label)+'</button>').join('')+'</div>';
function newDialog(){
  const items=Object.keys(templates).sort((a,b)=>a==='other'?1:b==='other'?-1:a.localeCompare(b,'en')).map(s=>[s,s==='other'?'自定义':s.toUpperCase()]);
  sheet('新建文件','<label>文件名和扩展名<input class="name" id="filename" value="'+esc(chooseName('笔记.txt'))+'" autocomplete="off" spellcheck="false"></label><h3>文件类型</h3>'+
    chips('ext',items,'txt')+encodingField(prefs.encoding)+'<p id="desc" class="note"></p>'+
    '<label class="row" id="addSample" hidden><input id="seed" type="checkbox">直接把示例填入文件</label>'+
    '<div class="buttons"><button data-do="dismiss">取消</button><button class="primary" data-a="create">创建</button></div>',a=>{
      const input=$('#filename');
      if(a.startsWith('ext-')){
        const key=a.slice(4),auto=Object.values(templates).some(name=>name===input.value.replace(/ \(\d+\)(?=\.|$)/,''));
        const dot=input.value.lastIndexOf('.');
        const base=dot>0?input.value.slice(0,dot):input.value;
        input.value=auto||!base?chooseName(templates[key]):base+(key==='other'?'':'.'+key);
        refresh();
        if(key==='other'){input.focus();input.select();}
      }else if(a==='create'){
        const name=validate(input.value);
        const k=sampleKey(name),example=Object.hasOwn(samples,k)?samples[k]:'';
        const body=$('#seed').checked?example:'';
        const encoding=$('#encoding').value;
        dismiss();newFile(name,body,false,!!example&&!body,encoding);
      }
    });
  function refresh(){
    const name=$('#filename').value,k=sampleKey(name),type=Object.hasOwn(templates,k)?k:'other';
    all('[data-key=ext] button').forEach(b=>b.classList.toggle('on',b.dataset.a==='ext-'+type));
    $('.encodingField').hidden=isWord(name);
    $('#addSample').hidden=!Object.hasOwn(samples,k);
    $('#desc').textContent=k==='doc'?'Word 97–2003 文档，保存正文和段落。':k==='docx'?'Word 文档，支持基础文字格式与颜色。':
      k==='sh'?'Shell 脚本 · LF。可编辑、补全和保存，请在 Shell 环境运行。':
      k==='bat'?'Windows 批处理 · CRLF。可编辑、补全和保存，请在 Windows 运行。':
      type==='other'?'可以输入任意文本文件名和扩展名，也可以不加扩展名。':runner(name)||isHTML(name)?'灰色示例可直接运行，点代码即可修改。':'按所选编码创建，保存时选择手机目录。';
  }
  $('#filename').oninput=refresh;refresh();
}
async function copyWriting(text,part=false){
  if(!text?.trim())return toast(part?'当前段落为空，请点选有文字的段落。':'当前文件为空。');
  await call('copy',{text});
  toast(part?'已复制当前段落':'已复制全文');
}
function editorParagraph(t){
  const source=sourceFor(t),at=t.state.selection.main.head;
  const head=source.lastIndexOf('\n',at-1)+1,tail=source.indexOf('\n',at);
  if(!['md','markdown','rst'].includes(ext(t.name)))return source.slice(head,tail<0?undefined:tail);
  const line=source.slice(head,tail<0?undefined:tail);
  if(!line.trim()||/^\s*(?:#|[-*+] |\d+\. |>|\x60\x60\x60)/.test(line))return line;
  const lines=source.split('\n'),pos=t.state.doc.lineAt(at).number-1;
  const normal=i=>lines[i]?.trim()&&!/^\s*(?:#|[-*+] |\d+\. |>|\x60\x60\x60)/.test(lines[i]);
  let a=pos,b=pos;while(normal(a-1))a--;while(normal(b+1))b++;
  return lines.slice(a,b+1).join('\n');
}
function voiceOptions(){
  return {rate:prefs.speed/100,readings:prefs.readings,chineseVoice:prefs.chineseVoice,englishVoice:prefs.englishVoice};
}
function speakEditor(t){
  if(speaking()){stopVoice();return}
  const picked=selected(),hint=hintFor(t);
  const offset=picked?t.state.selection.main.from:hint?0:readingStart(view);
  const text=picked||sourceFor(t).slice(offset);
  const button=$('[data-do=speak]'),bar=$('#talkBar');
  narrate(text,{...voiceOptions(),notice:toast,onPhrase(at){
    if(!hint&&current()===t)markSpeech(view,offset+at);
  },change(state){
    if(state==='idle'&&current()===t&&!hint)markSpeech(view,null);
    bar.hidden=state==='idle';
    $('#talkPause').disabled=state==='loading';
    $('#talkPause').textContent=state==='paused'?'继续':'暂停';
    button.setAttribute('aria-label',bar.hidden?'朗读':'停止朗读');
    button.setAttribute('aria-pressed',String(!bar.hidden));
    button.innerHTML=icon(bar.hidden?'speaker':'stop');
    if(!bar.hidden)$('#talkBar span').textContent=({loading:'准备语音…',playing:'正在朗读',paused:'已暂停'})[state]+' · '+t.name;
  }});
}
$('#talkPause').onclick=pauseVoice;
$('#talkStop').onclick=stopVoice;
const reading=reader({copy:(text,part)=>safely(()=>copyWriting(text,part)),voiceOptions,tabs,current,select,sourceFor,schedule,icon,notice:toast,
  editAs:()=>safely(()=>saveAs(current(),true)),
  open:async()=>{flush();const opened=openFiles(await call('open'));return opened&&$('#shade').hidden;}
});
const ai=assistant({sheet,dismiss,esc,toast,current,newFile,chooseName,sourceFor});
function menu(){
  const t=current();
  sheet('更多操作','<div class="tiles">'+tile('new','plus','新建')+tile('open','folder','打开')+tile('recent','clock','最近打开')+
    (t?tile('saveAs','saveAs','另存为')+tile('snippets','snippet','代码片段')+tile('info','info','文件信息'):'')+'</div>'+
    row('openEncoding','folder','按指定编码打开','自动识别、GBK、Big5、UTF-16 等')+
    row('read','book','读书','文档、章节目录与阅读进度')+
    (t?row('copyAll','copy','一键复制全文')+row('copyParagraph','paragraph','复制当前段落')+row('speak','speaker',speaking()?'停止朗读':'朗读选区或从当前屏开始'):'')+
    (t&&canRead(t.name)?row('md','text','另存为 Markdown','将正文写入 .md 文件'):'')+
    row('chat','code','AI 编程','提问、写代码、配置 API')+
    (t?row('convert','snippet','代码转换','C 转 Python、TypeScript 转 JavaScript 与 AI 转换'):'')+
    (t&&runner(t.name)?row('input','keyboard','运行输入','预先填写，或在程序运行中按提示逐行发送'):'')+
    (t&&isHTML(t.name)?row('browser','globe','在浏览器中打开')+row('resources','folder','关联网页资源',t.assets?.length?'已关联 '+t.assets.length+' 个文件，点此替换或清除':'选择网页所用的 CSS、脚本、图片和字体'):'')+
    row('templates','code','示例文件')+row('settings','settings','编辑器设置')+row('help','info','使用说明与许可'),a=>{dismiss();act(a);});
}
function listTabs(){
  sheet('已打开 · '+tabs.length,[...tabs].sort(byName).map(t=>'<div class="row">'+row('t'+t.id,fileIcon(t.name),t.name,t.dirty?'有未保存的更改':lang(t.name),t.id===active?'active':'')+
    '<button data-a="c'+t.id+'" aria-label="关闭标签">'+icon('close')+'</button></div>').join(''),a=>{
      dismiss();
      if(a[0]==='t')select(a.slice(1));else close(a.slice(1));
    });
}
function listRecent(){
  const list=[...recent].sort(byName);
  sheet('最近打开 · A–Z',list.length?list.map((t,i)=>row(String(i),fileIcon(t.name),t.name,lang(t.name))).join('')+divider+
    row('clear','trash','清空最近记录','保留手机中的文件和打开的标签','red'):'<p>打开或保存文件后，会在这里留下记录。</p>'+row('open','folder','从手机选择文件'),async a=>{
      dismiss();
      if(a==='clear'){recent=[];schedule(null,true);return;}
      if(a==='open')return act('open');
      const item=list[Number(a)],t=tabs.find(t=>t.uri===item.uri);
      if(t){select(t.id);return;}
      openFiles(await call('recent',{uri:item.uri}));
    });
}
function sampleDialog(){
  sheet('示例文件','<p>新建一个独立标签，修改后可以保存到手机。</p>'+
    Object.keys(samples).map(k=>row(k,fileIcon(templates[k]),lang(templates[k]),templates[k])).join(''),k=>{
      dismiss();newFile(chooseName(templates[k]),'',true,true);
    });
}
function info(){
  const t=current();if(!t)return;
  const data=[['文件名',t.name],['类型',lang(t.name)],['字符与行数',measure(t).units+' 字符 · '+t.state.doc.lines+' 行'],['文本大小',(measure(t).approx?'约 ':'')+measure(t).length+' 字节'],
    ['编码与换行',isWord(t.name)?t.encoding:t.encoding+' · '+t.newline],['保存状态',t.dirty?'已编辑，请保存到手机':t.uri?'已保存':t.sample?'示例文件':'待保存'],
    ['文件位置',t.uri?uriDisplay(t.uri):'应用内草稿']];
  sheet('文件信息',data.map(([k,v])=>'<h3>'+k+'</h3><div class="detail">'+esc(v)+'</div>').join('')+divider+
    (isWord(t.name)?row('word','doc','Word 格式支持范围'):encodingField(t.encoding)+
      row('recode','code','转换保存编码','不改变正文，下次保存时写入所选编码'))+
    row('saveAs','saveAs','另存为')+(t.uri?row('refresh','folder',isWord(t.name)?'重新从手机读取':'按所选编码重新读取'):''),
    a=>{
      const encoding=$('#encoding')?.value;
      if(a==='recode'&&encoding!==t.encoding){
        if(legacy.includes(encoding))legacyBytes(t.state.doc.toString(),encoding);
        t.encoding=encoding;t.dirty=true;
        renderTabs();updateStatus();schedule(t,true);
      }
      dismiss();
      if(a==='word')wordNotice();
      else if(a==='refresh')return reload(t,false,encoding);
      else if(a!=='recode')return act(a);
    });
}
function uriDisplay(uri){
  try{return decodeURIComponent(uri).replace(/^content:\/\/com\.android\.externalstorage\.documents\/document\/primary:/,'内部存储 / ');}
  catch{return uri;}
}
async function reload(t,force=false,encoding='auto'){
  if(t.dirty&&!force)return sheet('重新读取？','<p>当前标签的草稿将被文件中的内容替换。</p><div class="buttons"><button data-do="dismiss">取消</button><button class="warn" data-a="go">放弃草稿并读取</button></div>',()=>{dismiss();return reload(t,true,encoding);});
  const old=t.state;
  const res=await call('recent',{uri:t.uri});
  if(!res.files?.length)throw new Error(res.errors?.[0]||'无法重新读取文件。');
  const f=res.files[0];
  const data=decodeFile(f.name,fromBase64(f.data),encoding);
  stopVoice();
  if(t.state.doc!==old.doc||active!==t.id)return toast('标签已变化，已取消重新读取。');
  const next=editorState({...data,name:f.name},prefs,update,act);
  closeCompletion(view);
  Object.assign(t,{name:f.name,hash:f.hash,dirty:false,protect:data.protect,encoding:data.encoding,newline:data.newline,state:next,output:null});
  view.setState(next);select(t.id);toast('已重新读取');
}

function toolMenu(){
  sheet('编写工具','<div class="tiles">'+tile('find','search','查找替换')+tile('snippets','snippet','代码片段')+tile('keys','keyboard',prefs.keys?'隐藏符号栏':'显示符号栏')+'</div>'+
    row('convert','code','代码转换')+row('chat','code','AI 编程')+
    row('store','snippet','收藏所选代码','未选中文字时，收藏当前文件内容')+
    row('customKeys','keyboard','自定义快捷栏')+row('startCompletion','code','补全建议')+row('toggleComment','text','切换行注释')+
    '<div class="buttons"><button data-a="indentLess" class="soft">减少缩进</button><button data-a="indentMore" class="soft">增加缩进</button></div>',
    a=>{dismiss();act(a);});
}
function selected(){
  const s=current().state,{from,to}=s.selection.main;
  return s.sliceDoc(from,to);
}
function insert(text,focus=true){
  if(!view)return;
  view.dispatch({...view.state.replaceSelection(text),scrollIntoView:true,userEvent:'input.type'});
  if(focus)view.focus();
}
function snippetsDialog(){
  sheet('代码片段',row('new','plus','新增片段','可修改后保存，在任意文件中复用')+divider+
    (snippets.length?snippets.map((s,i)=>'<div class="row">'+row('i'+i,'snippet',s.title,s.body.slice(0,55))+
      '<button data-a="e'+i+'" aria-label="编辑片段">'+icon('settings')+'</button></div>').join(''):
      '<p>还没有收藏。选中代码后点“新增片段”，下次点片段即可插入光标处。</p>'),a=>{
        dismiss();
        if(a==='new')editSnippet();
        else if(a[0]==='e')editSnippet(Number(a.slice(1)));
        else insert(snippets[Number(a.slice(1))].body);
      });
}
function editSnippet(index=-1,full=false){
  const old=snippets[index],body=old?old.body:selected()||(full?current().state.doc.toString():'');
  if(body.length>32768)throw new Error('片段最多 32,768 字符，请缩小选择范围。');
  if(!old&&snippets.length>=80)throw new Error('最多收藏 80 个片段。');
  sheet(old?'编辑片段':'收藏代码','<label>名称<input id="snippetName" maxlength="60" value="'+esc(old?.title||current().name)+'"></label><h3>内容</h3>'+
    '<textarea id="snippetBody" class="codes" rows="7" spellcheck="false" maxlength="32768"></textarea><div class="buttons">'+
    (old?'<button class="warn" data-a="delete">删除</button>':'<button data-do="dismiss">取消</button>')+
    '<button data-a="keep" class="primary">保存片段</button></div>',a=>{
      if(a==='delete'){
        sheet('删除片段？','<p>'+esc(old.title)+'</p><div class="buttons"><button data-do="dismiss">取消</button><button class="warn" data-a="yes">删除</button></div>',()=>{
          snippets.splice(index,1);schedule(null,true);snippetsDialog();
        });return;
      }
      const item={title:$('#snippetName').value.trim(),body:$('#snippetBody').value};
      if(!item.title||!item.body)throw new Error('请填写片段名称和内容。');
      if(old)snippets[index]=item;else snippets.unshift(item);
      schedule(null,true);dismiss();toast('已保存到代码片段');
    });
  $('#snippetBody').value=body;
}
const controlKeys=['⇥','←','→'];
let keys=[];
function parseKeys(chars,groups){
  const combos=groups.trim().split(/\s+/u).filter(Boolean);
  const single=[...chars.replace(/\s/gu,'')];
  const symbols=[...new Set([...combos,...single])];
  let error='';
  if(!symbols.length)error='请至少填写一个快捷字符。';
  else if(symbols.length>64)error='最多可设置 64 个快捷键。';
  else if(combos.some(x=>[...x].length>12))error='每个组合键最多 12 个字符。';
  else if(symbols.some(x=>/[\p{Cc}\p{Cf}]/u.test(x)))error='请移除不可见的控制字符。';
  return {symbols,error};
}
function renderKeys(){
  const bar=$('#keys');
  const inputs=parseKeys(prefs.symbols,prefs.combos);
  if(inputs.error){prefs.symbols=defaults.symbols;prefs.combos=defaults.combos;return renderKeys();}
  const list=inputs.symbols;
  keys=[...controlKeys,...list];
  const key=(v,i)=>'<button type="button" data-key-index="'+i+'">'+esc(v)+'</button>';
  const controls=controlKeys.map((v,i)=>'<button class="motion" data-key-index="'+i+'" aria-label="'+
    ['插入缩进','光标左移','光标右移'][i]+'">'+v+'</button>').join('');
  const symbols=list.map((v,i)=>key(v,i+3));
  bar.innerHTML='<button data-do="customKeys" aria-label="自定义快捷栏" title="自定义快捷栏">'+icon('settings')+'</button>'+
    '<button class="field-next" data-do="nextField" hidden>下一处 ⇥</button>'+
    '<div class="key-scroll">'+symbols.slice(0,9).join('')+controls+symbols.slice(9).join('')+'</div>';
}
function syncFieldButton(){
  const field=$('#keys .field-next');
  if(field)field.hidden=!current()||!hasNextSnippetField(current().state);
}
function customKeys(returnToSettings=false){
  const close=()=>{dismiss();if(returnToSettings)settings();};
  sheet('自定义快捷栏',
    '<label>单个字符<textarea id="keyChars" rows="2" maxlength="256" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea></label>'+
    '<p class="note">按使用顺序输入，每个字符一个键。横滑快捷栏可以看到更多。</p>'+
    '<label>组合键（选填）<input id="keyCombos" maxlength="832" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="例如  ==  !=  ++  ->  &amp;&amp;"></label>'+
    '<p class="note">用空格分隔，组合键排在前面。相同的键只显示一次。</p>'+
    '<h3 id="keyCount" aria-live="polite"></h3><div id="keyPreview"></div>'+
    '<p class="note">另保留缩进和左右移动键。保存后自动显示快捷栏。</p>'+
    '<div class="buttons"><button data-a="defaultKeys">恢复默认</button><button data-a="cancelKeys">取消</button>'+
    '<button data-a="saveKeys" class="primary">保存</button></div>',a=>{
      if(a==='cancelKeys')return close();
      if(a==='defaultKeys'){chars.value=defaults.symbols;groups.value=defaults.combos;preview();return;}
      if(a!=='saveKeys'||preview().error)return;
      prefs.symbols=chars.value;prefs.combos=groups.value.trim();prefs.keys=true;
      renderKeys();updateActions();schedule(null,true);close();
    });
  const chars=$('#keyChars'),groups=$('#keyCombos');
  const preview=()=>{
    const result=parseKeys(chars.value,groups.value);
    const count=$('#keyCount');
    count.textContent=result.error||('预览 · '+result.symbols.length+' / 64');
    count.classList.toggle('invalid',!!result.error);
    $('#keyPreview').innerHTML=result.symbols.slice(0,64).map(k=>'<span>'+esc(k)+'</span>').join('');
    $('[data-a=saveKeys]').disabled=!!result.error;
    return result;
  };
  chars.value=prefs.symbols;groups.value=prefs.combos;
  chars.oninput=groups.oninput=preview;preview();
}
function settings(){
  const check=(key,label)=>'<label class="setting">'+label+'<input type="checkbox" data-option="'+key+'" '+(prefs[key]?'checked':'')+'></label>';
  const range=(key,label,min,max)=>'<label class="setting">'+label+' <span id="size-'+key+'">'+prefs[key]+' px</span><input type="range" min="'+min+'" max="'+max+'" value="'+prefs[key]+'" data-option="'+key+'"></label>';
  sheet('编辑器设置','<div class="release-stamp"><span>版本号 '+release.version+'</span><span>更新日期 '+release.date+'</span></div><button type="button" data-eth-update="InkRun" data-installed="'+release.version+'" style="display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;line-height:1.4;width:100%;box-sizing:border-box;background:rgba(102,128,224,.15);color:inherit;padding:9px 14px;margin:10px auto;border:1px solid rgba(106,140,215,.5);border-radius:12px;font:inherit;cursor:pointer">检查更新</button><h3>主题</h3>'+chips('theme',[['system','跟随系统'],['light','日间'],['dark','夜间']],prefs.theme)+
    '<h3>默认窗口宽度</h3>'+chips('width',[[0,'自适应'],[360,'360 dp'],[540,'540 dp'],[760,'760 dp']],prefs.width)+
    '<p class="note">工作区居中显示，宽度不会超过当前手机或分屏可用空间。</p>'+divider+
    encodingField(prefs.encoding,'新建文件默认编码')+
    range('font','编辑字号',11,28)+range('ui','界面字号',13,18)+
    range('speed','朗读速度',65,155).replace(' px','%')+
    '<h3>中文音色</h3>'+chips('chineseVoice',[['natural','自然'],['warm','温厚'],['bright','清亮']],prefs.chineseVoice)+
    '<h3>英文音色</h3>'+chips('englishVoice',[['F2','英文女声'],['M2','英文男声']],prefs.englishVoice)+
    '<p class="note">从当前屏或选区开始朗读，中英文自动切换。更改音色和语速后，下次播放生效。</p>'+
    '<details><summary>自定义多音字读音</summary><p class="note">每行一个词，拼音用数字标声调，轻声用 5。如「单县 shan4 xian4」。</p>'+
    '<textarea id="readings" aria-label="多音字读音表" rows="3" maxlength="4000" placeholder="单县 shan4 xian4">'+esc(prefs.readings||'')+'</textarea></details>'+
    '<h3>缩进空格数</h3>'+chips('tab',[[2,'2 格'],[4,'4 格'],[8,'8 格']],prefs.tab)+
    check('wrap','代码自动换行')+check('numbers','显示行号与折叠')+check('suggest','代码补全')+
    check('autoPair','自动配对括号和引号')+check('keys','显示快捷字符栏')+
    row('customKeys','keyboard','自定义快捷栏','调整字符顺序，添加组合键'),a=>{
      if(a==='customKeys')return customKeys(true);
      if(a==='reset'){prefs={...defaults};renderKeys();applySettings();settings();return;}
      const [k,val]=a.split('-');
      prefs[k]=['theme','chineseVoice','englishVoice'].includes(k)?val:Number(val);
      all('[data-key='+k+'] button').forEach(b=>b.classList.toggle('on',b.dataset.a===a));
      applySettings();
    });
  $('#sheetBody').classList.add('settings');
  $('#readings').onchange=e=>{
    try{parseReadings(e.target.value);prefs.readings=e.target.value;schedule(null)}
    catch(err){failure(err);e.target.value=prefs.readings||''}
  };
  $('#encoding').onchange=e=>{prefs.encoding=e.target.value;schedule(null)};
  $('#sheetFooter').innerHTML='<button data-a="reset">恢复默认</button><button class="primary" data-do="dismiss">完成</button>';
  $('#sheetFooter').hidden=false;
  all('[data-option]').forEach(e=>e.oninput=()=>{
    const key=e.dataset.option;
    prefs[key]=e.type==='checkbox'?e.checked:Number(e.value);
    if(e.type==='range')$('#size-'+key).textContent=e.value+(key==='speed'?'%':' px');
    applySettings();
  });
}
function applySettings(){
  applyTheme();
  if(view)closeCompletion(view);
  syncCurrent();
  for(const t of tabs)t.state=updatePrefs(t.state,t.name,prefs);
  if(view&&current()) {
    const t=current();
    view.setState(t.state);view.scrollDOM.scrollTop=t.scroll;
  }
  updateActions();schedule(null);
}
function color(){
  sheet('文字颜色','<div class="chips">'+['#152339','#165dd4','#009ae4','#007e68','#a93d28','#9f50a3','#6c78d2','#db8500'].map(c=>'<button data-a="'+c+'" aria-label="'+c+'" style="background:'+c+';width:43px;height:43px"></button>').join('')+
    '</div><div class="row"><label>自定义颜色</label><input id="otherColor" type="color" value="#165dd4"><button data-a="apply">应用</button></div>',a=>{
      const c=a==='apply'?$('#otherColor').value:a;
      dismiss();if(!format(view,'color',c))toast('请先选中要设置颜色的文字');
    });
}
function help(){
  sheet('关于 InkRun','<p>版本 '+release.version+' · 本地文档与代码编辑器</p><h3>Markdown 阅读</h3><p>选中文字后点写作栏的「高亮」即可插入 ==重点==。读书时还可显示 ++下划线++、~~删除线~~、x^2^ 和 H~2~O。反引号内的符号保留原样。</p><h3>复制与朗读</h3><p>顶部双页图标复制全文。文件名旁的段落图标复制光标所在段，扬声器朗读选区或从当前屏开始。读书时点选段落可复制或从该处开始听。播放到哪段，哪段就会高亮。语速和中英文音色可在编辑器设置中调整。</p><h3>文件与草稿</h3><p>打开文件时可以长按多选。保存和另存为通过系统文件选择器指定位置。草稿、光标、片段和最近记录存储在本应用内。卸载或清除数据会移除这些记录，请先保存重要内容。</p>'+
    '<h3>快捷输入</h3><p>横滑底部快捷栏选字符。点左侧调节按钮，或在编写工具里点“自定义快捷栏”。输入 prin 后点候选项即可插入对应语言的输出语句，光标会停在引号内。也可输入 ret 补全 return，输入 fo 选择循环模板。模板内按 ⇥ 或 Tab 跳到下一个位置。外接键盘可按 Tab 或回车确认，Esc 收起。</p>'+
    '<h3>变量和函数</h3><p>写下变量 areaWidth 或函数 areaOf 后，再输入 area 即可看到带类别的候选项。选中函数会补上括号，光标放在中间。原来已有的参数会保留。补全只读取当前文件，可离线使用。</p>'+
    '<h3>括号和引号</h3><p>键盘和快捷栏都支持自动配对。选中文字后输入左括号或引号即可包住选区。输入已有的右半边会跳过它，空配对中按退格会同时删除两边。可在编辑器设置中分别开关代码补全与自动配对。</p>'+
    '<h3>脚本文件</h3><p>点＋，选择 SH 或 BAT。新建 Shell 脚本使用 LF，Windows 批处理使用 CRLF。原有文件保留原来的换行。脚本可编辑、补全和保存，请在对应的系统环境运行。</p><h3>离线运行</h3><p>可运行单文件 Python 3.12、C、C++、Java 基础子集、JavaScript、TypeScript 和 SQLite。输入可预先填写，也能按提示逐行发送，EOF 表示输入结束。Java 面向基础练习，并非完整 JDK。TypeScript 仅去除类型注解。SQLite 每次从空数据库开始。Python 只含内置标准库子集。C 与 C++ 使用 WebAssembly，无法调用手机本机接口。JavaScript 提供 console、readline() 和 stdin。只运行可信代码。</p>'+
    '<h3>网页预览</h3><p>在「更多操作」中关联样式、脚本、图片和字体后，预览会带上这些资源。应用内预览离线运行。浏览器预览可联网，Android 使用限时的本机只读地址，请只运行可信网页。</p>'+
    '<h3>文件限制</h3><p>单个文件最多 8 MiB、正文最多 2,097,152 个字符。支持 UTF-8、UTF-16、GB18030、GBK、Big5、Shift_JIS 和 Windows-1252。点底部编码可转换或重新读取。每次最多保留 24 个标签。</p>'+
    row('word','doc','Word 格式说明')+row('licenses','info','开源许可与来源'),async a=>{
      if(a==='word')return wordNotice();
      const terms=await fetch('./notices.txt').then(res=>res.text());
      sheet('开源许可与来源','<pre></pre>');$('#sheetBody pre').textContent=terms;
    });
}

function outputFor(tab){
  return tab.output ||= {text:'',label:'等待运行',mode:'output',visible:false,kind:'',stale:false};
}
function displayOutput(mode){
  const o=outputFor(current());
  o.visible=true;o.mode=mode;
  $('#result').hidden=false;
  const input=mode==='input';
  $('#stdin').hidden=!input;$('#output').hidden=input;
  for(const e of all('#result .pick'))e.classList.toggle('chosen',e.dataset.do===mode);
  renderOutput();
}
function renderOutput(){
  if(!current()?.output||$('#result').hidden)return;
  const t=current(),o=t.output,pre=$('#output');
  $('#progress').textContent=o.mode==='input'?'标准输入':o.stale?'代码已修改':o.label;
  $('#progress').className=o.mode==='input'||o.stale?'':o.kind;
  const scroll=pre.scrollHeight-pre.clientHeight-pre.scrollTop<45;
  pre.classList.toggle('blank',!o.text);
  pre.textContent=o.text||(running?'运行结果将显示在这里。':o.kind==='ok'?'程序执行完毕，没有输出。':'点击运行查看结果。');
  if(scroll)pre.scrollTop=pre.scrollHeight;
}
function hideOutput(){
  if(current()?.output)current().output.visible=false;
  $('#result').hidden=true;$('#workspace').classList.remove('expanded');$('#result').classList.remove('big');
}
function releaseCompiler(){
  if(!warm)return;
  clearTimeout(warm.timer);
  warm.worker.terminate();
  warm=null;
}
function acquireWorker(tab,type){
  if(warm&&warm.id===tab.id&&warm.type===type){
    const {worker,timer}=warm;
    clearTimeout(timer);warm=null;return worker;
  }
  releaseCompiler();
  return new Worker('./worker.js');
}
function stopRun(reason='已停止',success=false){
  if(!running)return;
  const {worker,timer,tab,type}=running;
  clearTimeout(timer);
  if(success&&!document.hidden&&(type==='c'||type==='cpp')){
    worker.onmessage=null;
    worker.onerror=releaseCompiler;
    warm={worker,type,id:tab.id,timer:setTimeout(releaseCompiler,45000)};
  } else worker.terminate();
  if(running.session)signal('endInput');
  running=null;
  $('#live').hidden=true;$('#liveText').value='';
  const o=outputFor(tab);o.kind=success?'ok':'fail';o.label=reason;
  updateActions();renderOutput();
}
function submitInput(eof){
  if(!running?.waiting)return;
  const line=$('#liveText').value,o=outputFor(running.tab);
  signal('input',{run:running.session,eof,line:eof?'':line});
  o.text+=eof?'[EOF]\n':line+'\n';o.label='运行中';
  running.waiting=false;
  $('#liveText').value='';$('#live').hidden=true;
  running.timer=setTimeout(()=>stopRun('超时停止'),running.remaining);
  running.lastStart=performance.now();renderOutput();
}
async function run(){
  const t=current();if(!t)return;
  if(running){stopRun();return;}
  if(isHTML(t.name))return htmlAction('preview');
  const type=runner(t.name);
  if(!type)return saveAs(t);
  if(t.state.doc.length>512*1024)throw new Error('一次运行的代码请限制在 512 Ki 字符以内。');
  flush();view.contentDOM.blur();
  const o=t.output={text:'',mode:'output',kind:'',visible:true,label:'启动中',stale:false};
  const start=performance.now();
  const worker=acquireWorker(t,type);
  const timer=setTimeout(()=>{
    o.text+='\n运行超过 90 秒，程序已停止。';
    stopRun('已超时');
  },90000);
  const session=window.Ink?.web?window.Ink.interactive()?identity():null:window.Ink?.dark?identity():null;
  running={worker,timer,tab:t,type,session,lastStart:start,remaining:90000};
  displayOutput('output');updateActions();
  worker.onmessage=({data})=>{
    if(running?.worker!==worker||!data)return;
    switch(data.kind){
      case 'need':
        if(!running.session||running.waiting)break;
        clearTimeout(running.timer);
        running.remaining=Math.max(50,running.remaining-(performance.now()-running.lastStart));
        running.waiting=true;o.label='等待输入';
        displayOutput('output');
        $('#live').hidden=false;
        $('#liveText').focus({preventScroll:true});
        $('#output').scrollTop=$('#output').scrollHeight;
        break;
      case 'phase':o.label=String(data.label).slice(0,24);break;
      case 'out':
        o.text+=String(data.text).slice(0,132000-o.text.length);
        if(o.text.length>=132000){stopRun('输出过长');return;}break;
      case 'end':{
        const seconds=((performance.now()-start)/1000).toFixed(2);
        stopRun((data.exit===0?'完成':'退出 '+Number(data.exit))+' · '+seconds+'s',data.exit===0);
        return;
      }
    }
    renderOutput();
  };
  worker.onerror=e=>{
    if(running?.worker!==worker)return;
    o.text=(e.message||'运行环境加载失败。')+'\n请检查 Android 系统 WebView 是否为较新版本。';stopRun('出错');
  };
  if(session){
    try{await call('startInput',{run:session})}
    catch(e){if(running?.worker===worker)stopRun('输入连接失败');throw e;}
  }
  if(running?.worker===worker)worker.postMessage({type,name:t.name,code:sourceFor(t),stdin:t.stdin||'',session});
}
async function htmlAction(action){
  const t=current();if(!t||!isHTML(t.name))return;
  flush();
  const {html,missing}=linkResources(sourceFor(t),t.assets||[]);
  if(missing.length)toast('未找到 '+missing.slice(0,3).join('、')+'，可用「更多操作 → 关联网页资源」补齐。',true);
  const result=await call(action,{name:t.name,html});
  if(result.message)toast(result.message,true);
}
async function act(a,id=active){
  const t=current();
  if(commands[a]){
    if(!view)return;
    if($('#result').classList.contains('big'))act('expand');
    if(a!=='find')view.focus();
    const did=commands[a](view);
    if(!did&&a==='toggleComment')toast('当前格式没有行注释。');
    return;
  }
  switch(a){
    case 'blank':startWriting(false);break;
    case 'keepExample':startWriting(true);break;
    case 'dismiss':dismiss();break;
    case 'menu':menu();break;
    case 'convert':ai.convert();break;
    case 'chat':ai.openChat();break;
    case 'new':newDialog();break;
    case 'openEncoding':
      sheet('按指定编码打开',encodingField('auto','读取编码',true)+
        '<p class="note">适用于文本和代码。已打开的文件请到文件信息中选择重新读取。</p><div class="buttons"><button data-do="dismiss">取消</button><button class="primary" data-a="pick">选择文件</button></div>',async()=>{
          const encoding=$('#encoding').value;
          dismiss();flush();openFiles(await call('open'),encoding);
        });
      break;
    case 'open':flush();openFiles(await call('open'));break;
    case 'recent':listRecent();break;
    case 'read':reading.show();break;
    case 'copyAll':if(t)await copyWriting(sourceFor(t));break;
    case 'copyParagraph':if(t)await copyWriting(editorParagraph(t),true);break;
    case 'speak':if(t)speakEditor(t);break;
    case 'md':if(t)await saveAs(t,true);break;
    case 'resources':{
      sheet('关联网页资源','<p>多选当前网页引用的样式、脚本、图片和字体。只在本次打开期间用于预览。请只为可信网页授权需要的文件。</p>'+
        (t.assets?.length?'<p>'+t.assets.map(a=>esc(a.name)).join('、')+'</p>':'')+
        '<div class="buttons"><button data-a="unlink">清除</button><button data-a="link" class="primary">选择资源</button></div>',async a=>{
        dismiss();
        if(a==='unlink'){t.assets=[];return;}
        const result=await call('open',{resources:true});
        if(result.cancelled)return;
        if(result.files?.length)t.assets=result.files;
        toast((result.errors||[]).join('；')||'已关联 '+(t.assets?.length||0)+' 个文件，请再次预览。',true);
      });break;
    }
    case 'select':select(id);break;
    case 'tabs':listTabs();break;
    case 'close':close(id);break;
    case 'save':await save(t);break;
    case 'saveAs':if(t)await saveAs(t);break;
    case 'run':await run();break;
    case 'browser':await htmlAction('browser');break;
    case 'tools':toolMenu();break;
    case 'info':info();break;
    case 'help':help();break;
    case 'settings':settings();break;
    case 'templates':sampleDialog();break;
    case 'snippets':snippetsDialog();break;
    case 'store':editSnippet(-1,true);break;
    case 'customKeys':customKeys();break;
    case 'nextField':if(view){nextSnippetField(view);view.focus();}break;
    case 'keys':prefs.keys=!prefs.keys;updateActions();schedule(null,true);break;
    case 'bold':case 'italic':case 'underline':case 'clearStyle':
      if(!format(view,{bold:'b',italic:'i',underline:'u',clearStyle:'clear'}[a]))toast('请先选中要设置格式的文字');break;
    case 'color':if(!selected())toast('请先选中要设置颜色的文字');else color();break;
    case 'output':case 'input':
      displayOutput(a);
      if(a==='input')$('#stdin').focus();
      else $('#stdin').blur();
      break;
    case 'copy':{
      const data=t.output?.mode==='input'?t.stdin:t.output?.text;
      if(!data)return toast('当前没有可复制的内容。');
      await call('copy',{text:data});toast('已复制');break;
    }
    case 'expand':{
      const big=$('#result').classList.toggle('big');
      $('#workspace').classList.toggle('expanded',big);
      if(big)view?.contentDOM.blur();else view?.requestMeasure();
      break;
    }
    case 'dismissOutput':if(running)stopRun();hideOutput();break;
    case 'back':
      if(reading.open)return reading.back();
      if(globalThis.ConversationList.cancelConfirmation())return;
      if(!$('#shade').hidden){dismiss();return;}
      if(view&&closeAux(view))return;
      if(!$('#result').hidden){if(running)stopRun();hideOutput();return;}
      flush();signal('exit');break;
  }
}
function events(){
  if(window.ResizeObserver){
    let width=0;
    new ResizeObserver(([entry])=>{
      const next=entry.contentRect.width;
      if(next!==width){width=next;revealTab();}
    }).observe($('#tabs'));
  }else window.addEventListener('resize',revealTab);
  decorate();mdToolbar($('#mdbar'),()=>view);
  $('#hintCode').onclick=e=>{
    // The hint is a single plain text node, so its offset maps directly to CodeMirror.
    const caret=document.caretRangeFromPoint?.(e.clientX,e.clientY);
    startWriting(true,caret?.startContainer===e.currentTarget.firstChild?caret.startOffset:0);
  };
  document.addEventListener('click',e=>{
    if(e.target===$('#shade'))return dismiss();
    const el=e.target.closest('button');if(!el||el.disabled)return;
    const d=el.dataset;
    if(d.a!=null)safely(()=>dialogAction?.(d.a));
    else if(d.do)safely(()=>act(d.do,d.id));
    else if(d.keyIndex!=null&&view){
      const k=Number(d.keyIndex);
      if(!current())return;
      startWriting(false);
      if(k===0){if(!nextSnippetField(view))insert(' '.repeat(prefs.tab));view.focus();}
      else if(k<=2){
        const next=view.moveByChar(view.state.selection.main,k===2).head;
        view.dispatch({selection:{anchor:Math.max(0,Math.min(view.state.doc.length,next))},scrollIntoView:true});
        view.focus();
      }else typeShortcut(view,keys[k],prefs.autoPair);
    }
  });
  document.addEventListener('mousedown',e=>{
    if(e.target.closest('.keys button,#format button,.actions [data-do=undo],.actions [data-do=redo]'))e.preventDefault();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!$('#shade').hidden){e.preventDefault();dismiss();}
    if(e.key==='Enter'&&e.target.id==='filename'&&!e.isComposing){e.preventDefault();$('#sheetFooter .primary')?.click();}
  });
  $('#liveSend').onclick=()=>submitInput(false);
  $('#liveEnd').onclick=()=>submitInput(true);
  $('#liveText').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submitInput(false)}};
  $('#stdin').oninput=e=>{if(current()){current().stdin=e.target.value;schedule(current());}};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){releaseCompiler();if(current())dirtySessions.add(active);flush();}});
  window.addEventListener('native',({detail:d})=>safely(()=>{
    if(d.event==='flush'){if(current())dirtySessions.add(active);flush();}
    if(d.event==='back')return act('back');
    if(d.event==='night'){night=d.night;applyTheme();}
    if(d.event==='files')openFiles(d);
    if(d.event==='error')toast(d.message,true);
  }));
}
async function start(){
  events();
  const seed=await call('init');
  night=seed.night;
  const meta=seed.meta;
  if(meta){
    prefs={...defaults,...meta.prefs};recent=meta.recent||[];snippets=meta.snippets||[];
  }
  if(typeof prefs.symbols!=='string'||typeof prefs.combos!=='string'){
    prefs.symbols=defaults.symbols;prefs.combos=defaults.combos;
  }
  if(!encodings.includes(prefs.encoding))prefs.encoding='UTF-8';
  renderKeys();applyTheme();
  if(meta) {
    for(const data of seed.docs||[]){
      // Only replace the previous untouched welcome tab, never a user's Python file.
      if(seed.docs.length===1&&data.name==='hello.py'&&data.sample&&!data.dirty&&
         !data.uri&&!data.stdin&&data.text===samples.py)continue;
      try{create(data);}catch(e){throw new Error('草稿读取失败，已保留原数据。'+e.message);}
    }
  }
  if(!tabs.length)create({name:templates.html,sample:true,hint:true});
  ready=true;
  select(tabs.find(t=>t.id===meta?.active)?.id||tabs[0]?.id||null);
  $('#boot').hidden=true;
  signal('ready');
}
start().catch(e=>{
  $('#boot').hidden=true;
  sheet('无法加载工作区','<p>'+esc(e.message)+'</p><p>请关闭应用后重试。原有文件不会被改写。</p>');
});

