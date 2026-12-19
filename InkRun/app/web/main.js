import {call,signal} from './bridge.js';
import {icon,decorate} from './icons.js';
import {templates,samples} from './samples.js';
import {decodeFile,encodeFile,ext,lang,runner,isWord,isHTML,fromBase64,limit} from './files.js';
import {editorState,createView,updatePrefs,commands,changed,closeAux,format,getMarks,hasUndo,hasRedo} from './editor.js';

const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement;
const tabs=[],dirtySessions=new Set();
const defaults={theme:'system',font:15,ui:15,width:0,tab:4,wrap:true,numbers:true,suggest:true,keys:false};
let prefs={...defaults},night=false,view=null,active=null,ready=false,saving=false;
let recent=[],snippets=[],running=null,warm=null,toastTimer,flushTimer,deadlineTimer,scrollTimer,dialogAction=null;
const current=()=>tabs.find(t=>t.id===active);
const identity=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),i=>i.toString(16).padStart(8,'0')).join('');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const fileIcon=name=>isWord(name)?'doc':isHTML(name)?'globe':runner(name)||['json','java','css','kt','rs','xml','ts','sql','sh'].includes(ext(name))?'code':'text';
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
  return {id,name,uri,hash,dirty,encoding,newline,protect,sample,scroll,left,stdin,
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
  if(changed(u)){
    tab.dirty=true;
    tab.sample=false;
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
function newFile(name,text='',sample=false){
  if(tabs.length>=24)return toast('最多可同时打开 24 个文件，请先关闭部分标签。');
  const t=create({name,text,sample,dirty:!sample});
  dirtySessions.add(t.id);select(t.id,!sample && !text);
}
function chooseName(name){
  const sep=name.lastIndexOf('.'),base=sep>0?name.slice(0,sep):name,tail=sep>0?name.slice(sep):'';
  let result=name,count=1;
  while(tabs.some(t=>t.name===result))result=base+' ('+(++count)+')'+tail;
  return result;
}
function renderTabs(){
  $('#tabs').innerHTML=tabs.map(t=>'<div class="tab'+(t.id===active?' active':'')+(t.dirty?' dirty':'')+'">'+
    '<button role="tab" aria-selected="'+(t.id===active)+'" data-do="select" data-id="'+t.id+'">'+
    icon(fileIcon(t.name))+'<span class="label">'+esc(t.name)+'</span></button>'+
    '<button class="closeTab" data-do="close" data-id="'+t.id+'" aria-label="关闭 '+esc(t.name)+'">'+icon('close')+'</button></div>').join('');
  $('#count').textContent=tabs.length;
  $('#tabs .active')?.scrollIntoView({inline:'nearest',block:'nearest'});
}
function select(id,newly=false){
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
  $('#empty').hidden=!empty;
  $('#format').hidden=ext(t?.name||'')!=='docx';
  renderTabs();
  if(!t){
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
  requestAnimationFrame(()=>{
    if(active!==id||!view)return;
    view.scrollDOM.scrollTop=scroll;view.scrollDOM.scrollLeft=left;
    if(newly)view.focus();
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
function updateStatus(){
  const t=current();if(!t)return;
  const state=t.state;
  const {head,from,to}=state.selection.main,line=state.doc.lineAt(head);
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
  run.innerHTML=running?icon('stop')+'停止':isHTML(t.name)?icon('eye')+'预览':runner(t.name)?icon('play')+'运行':icon('saveAs')+'另存';
  $('#keys').hidden=!prefs.keys;
}

function remember(t){
  if(!t.uri)return;
  recent=[{name:t.name,uri:t.uri},...recent.filter(r=>r.uri!==t.uri)].slice(0,24);
}
function openFiles(response){
  if(response.cancelled)return;
  const issues=[...(response.errors||[])];
  let focus=null,protectedDoc=false;
  for(const file of response.files||[]){
    try {
      const open=tabs.find(t=>t.uri===file.uri);
      if(open){focus=open;continue;}
      if(tabs.length>=24){issues.push('同时打开的标签已达 24 个。');break;}
      const data=decodeFile(file.name,fromBase64(file.data));
      const t=create({name:file.name,uri:file.uri,hash:file.hash,...data});
      protectedDoc||=!!t.protect;
      dirtySessions.add(t.id);remember(t);focus=t;
    }catch(e){issues.push(file.name+' · '+(e.message||'无法读取此文件'));}
  }
  if(focus)select(focus.id);
  if(issues.length)sheet('部分文件未能打开','<p>'+issues.map(esc).join('<br>')+'</p>');
  else if(protectedDoc)wordNotice();
}
function wordNotice(){
  sheet('Word 文档编辑','<p>DOC 读取和保存正文。DOCX 还支持文字颜色、加粗、斜体和下划线。图片、表格布局、批注等复杂内容不会保留。</p><p>为保护原件，从手机打开的 Word 文档首次保存时会另存副本。</p><div class="buttons"><button class="primary" data-do="dismiss">知道了</button></div>');
}
function validate(name){
  if(!name.trim()||/[/\\:*?"<>|\x00-\x1f]/.test(name)||/\.$/.test(name)||new TextEncoder().encode(name).length>220)
    throw new Error('文件名无效，请缩短名称并去掉路径符号。');
  return name.trim();
}
async function save(t,as=false,chosen){
  if(!t||saving)return false;
  if((as || t.protect)&&!chosen)return saveAs(t);
  const name=validate(chosen||t.name);
  const snap=t.state,marks=getMarks(snap),text=snap.doc.toString();
  if(t.protect&&chosen===t.name&&!as)throw new Error('请选择副本名称。');
  const encoding=as&&ext(name)!==ext(t.name)?'UTF-8':t.encoding;
  const payload=encodeFile(name,text,marks,encoding,t.newline);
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
    const untouched=t.state.doc.eq(snap.doc)&&JSON.stringify(getMarks(t.state))===JSON.stringify(marks);
    const newName=result.name||name, switchType=ext(newName)!==ext(t.name);
    Object.assign(t,{name:newName,hash:result.hash,uri:result.uri,encoding:payload.encoding,dirty:!untouched,protect:false,sample:false});
    if(switchType){
      t.state=editorState({...snapshot(t),marks:ext(newName)==='docx'?getMarks(t.state):[]},prefs,update,act);
      t.output=null;
      if(t.id===active){view.setState(t.state);select(t.id);}
    }
    remember(t);renderTabs();updateStatus();updateActions();schedule(t,true);
    toast('已保存 '+t.name+(untouched?'':'，仍有新改动'));
    return true;
  }finally{saving=false;updateActions();}
}
function saveAs(t){
  const dot=t.name.lastIndexOf('.');
  const suggested=t.protect?t.name.slice(0,dot)+'_副本'+t.name.slice(dot):t.name;
  return new Promise(resolve=>{
    let submitted=false;
    sheet('另存为','<label>文件名和扩展名<input id="filename" class="name" autocomplete="off" value="'+esc(suggested)+'"></label>'+
      '<p class="note">下一步选择手机中的保存位置。修改扩展名可以转换格式。</p>'+
      '<p class="note" id="conversion"></p><div class="buttons"><button data-do="dismiss">取消</button><button class="primary" data-a="go">选择位置</button></div>',async a=>{
        if(a!=='go')return;
        const name=validate($('#filename').value);
        submitted=true;dismiss();
        try{resolve(await save(t,true,name));}catch(e){failure(e);resolve(false);}
      },()=>{if(!submitted)resolve(false);});
    const explain=()=>$('#conversion').textContent=ext($('#filename').value)!=='docx'&&getMarks(t.state).length?'转换为此格式时仅保留纯文本。':'';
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
  $('#sheetBody').scrollTop=0;$('#shade').hidden=false;
  dialogAction=action;sheetClosed=done;
  decorate($('#sheetBody'));
}
const row=(key,symbol,title,detail='',cls='')=>'<button class="item '+cls+'" data-a="'+esc(key)+'">'+icon(symbol)+
    '<span class="trim">'+esc(title)+(detail?'<small>'+esc(detail)+'</small>':'')+'</span>'+icon('right')+'</button>';
const divider='<div class="rule"></div>';
const tile=(key,symbol,title)=>'<button class="tile" data-a="'+key+'">'+icon(symbol)+esc(title)+'</button>';
const chips=(key,items,value)=>'<div class="chips" data-key="'+key+'">'+items.map(([id,label])=>'<button data-a="'+key+'-'+id+'" class="'+(id===value?'on':'')+'">'+esc(label)+'</button>').join('')+'</div>';
function newDialog(){
  const items=Object.keys(templates).map(s=>[s,s==='other'?'自定义':s.toUpperCase()]);
  sheet('新建文件','<label>文件名和扩展名<input class="name" id="filename" value="'+esc(chooseName('笔记.txt'))+'" autocomplete="off" spellcheck="false"></label><h3>文件类型</h3>'+
    chips('ext',items,'txt')+'<p id="desc" class="note"></p>'+
    '<label class="row" id="addSample" hidden><input id="seed" type="checkbox">填入可运行的示例</label>'+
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
        const body=$('#seed').checked?samples[ext(name)]||'':'';
        dismiss();newFile(name,body);
      }
    });
  function refresh(){
    const name=$('#filename').value,k=ext(name),type=Object.hasOwn(templates,k)?k:'other';
    all('[data-key=ext] button').forEach(b=>b.classList.toggle('on',b.dataset.a==='ext-'+type));
    $('#addSample').hidden=!Object.hasOwn(samples,k);
    $('#desc').textContent=k==='doc'?'Word 97–2003 文档，保存正文和段落。':k==='docx'?'Word 文档，支持基础文字格式与颜色。':
      type==='other'?'可以输入任意文本文件名和扩展名，也可以不加扩展名。':runner(name)?'可以直接在手机上离线运行。':isHTML(name)?'支持本地预览和浏览器打开。':'以 UTF-8 编码创建，保存时选择手机目录。';
  }
  $('#filename').oninput=refresh;refresh();
}
function menu(){
  const t=current();
  sheet('更多操作','<div class="tiles">'+tile('new','plus','新建')+tile('open','folder','打开')+tile('recent','clock','最近打开')+
    (t?tile('saveAs','saveAs','另存为')+tile('snippets','snippet','代码片段')+tile('info','info','文件信息'):'')+'</div>'+
    (t&&runner(t.name)?row('input','keyboard','运行输入','在运行前填写标准输入'):'')+
    (t&&isHTML(t.name)?row('browser','globe','在浏览器中打开'):'')+
    row('templates','code','示例文件')+row('settings','settings','编辑器设置')+row('help','info','使用说明与许可'),a=>{dismiss();act(a);});
}
function listTabs(){
  sheet('已打开 · '+tabs.length,tabs.map(t=>'<div class="row">'+row('t'+t.id,fileIcon(t.name),t.name,t.dirty?'有未保存的更改':lang(t.name),t.id===active?'active':'')+
    '<button data-a="c'+t.id+'" aria-label="关闭标签">'+icon('close')+'</button></div>').join(''),a=>{
      dismiss();
      if(a[0]==='t')select(a.slice(1));else close(a.slice(1));
    });
}
function listRecent(){
  sheet('最近打开',recent.length?recent.map((t,i)=>row(String(i),fileIcon(t.name),t.name,lang(t.name))).join('')+divider+
    row('clear','trash','清空最近记录','保留手机中的文件和打开的标签','red'):'<p>打开或保存文件后，会在这里留下记录。</p>'+row('open','folder','从手机选择文件'),async a=>{
      dismiss();
      if(a==='clear'){recent=[];schedule(null,true);return;}
      if(a==='open')return act('open');
      const item=recent[Number(a)],t=tabs.find(t=>t.uri===item.uri);
      if(t){select(t.id);return;}
      openFiles(await call('recent',{uri:item.uri}));
    });
}
function sampleDialog(){
  sheet('示例文件','<p>新建一个独立标签，修改后可以保存到手机。</p>'+
    Object.keys(samples).map(k=>row(k,fileIcon(templates[k]),lang(templates[k]),templates[k])).join(''),k=>{
      dismiss();newFile(chooseName(templates[k]),samples[k],true);
    });
}
function info(){
  const t=current();if(!t)return;
  const data=[['文件名',t.name],['类型',lang(t.name)],['字符与行数',t.state.doc.length+' 字符 · '+t.state.doc.lines+' 行'],
    ['编码与换行',isWord(t.name)?t.encoding:t.encoding+' · '+t.newline],['保存状态',t.dirty?'已编辑，请保存到手机':t.uri?'已保存':t.sample?'示例文件':'待保存'],
    ['文件位置',t.uri?uriDisplay(t.uri):'应用内草稿']];
  sheet('文件信息',data.map(([k,v])=>'<h3>'+k+'</h3><div class="detail">'+esc(v)+'</div>').join('')+divider+
    (isWord(t.name)?row('word','doc','Word 格式支持范围'):'')+
    row('saveAs','saveAs','另存为')+(t.uri?row('refresh','folder','重新从手机读取'):''),
    a=>{dismiss();if(a==='word')wordNotice();else if(a==='refresh')reload(t);else act(a);});
}
function uriDisplay(uri){
  try{return decodeURIComponent(uri).replace(/^content:\/\/com\.android\.externalstorage\.documents\/document\/primary:/,'内部存储 / ');}
  catch{return uri;}
}
async function reload(t,force=false){
  if(t.dirty&&!force)return sheet('重新读取？','<p>当前标签的草稿将被文件中的内容替换。</p><div class="buttons"><button data-do="dismiss">取消</button><button class="warn" data-a="go">放弃草稿并读取</button></div>',()=>{dismiss();return reload(t,true);});
  const old=t.state;
  const res=await call('recent',{uri:t.uri});
  if(!res.files?.length)throw new Error(res.errors?.[0]||'无法重新读取文件。');
  const f=res.files[0];
  const data=decodeFile(f.name,fromBase64(f.data));
  if(t.state.doc!==old.doc||active!==t.id)return toast('标签已变化，已取消重新读取。');
  const next=editorState({...data,name:f.name},prefs,update,act);
  Object.assign(t,{name:f.name,hash:f.hash,dirty:false,protect:data.protect,encoding:data.encoding,newline:data.newline,state:next,output:null});
  view.setState(next);select(t.id);toast('已重新读取');
}

function toolMenu(){
  sheet('编写工具','<div class="tiles">'+tile('find','search','查找替换')+tile('snippets','snippet','代码片段')+tile('keys','keyboard',prefs.keys?'隐藏符号栏':'显示符号栏')+'</div>'+
    row('store','snippet','收藏所选代码','未选中文字时，收藏当前文件内容')+
    row('startCompletion','code','补全建议')+row('toggleComment','text','切换行注释')+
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
function settings(){
  const check=(key,label)=>'<label class="setting">'+label+'<input type="checkbox" data-option="'+key+'" '+(prefs[key]?'checked':'')+'></label>';
  const range=(key,label,min,max)=>'<label class="setting">'+label+' <span id="size-'+key+'">'+prefs[key]+' px</span><input type="range" min="'+min+'" max="'+max+'" value="'+prefs[key]+'" data-option="'+key+'"></label>';
  sheet('编辑器设置','<h3>主题</h3>'+chips('theme',[['system','跟随系统'],['light','日间'],['dark','夜间']],prefs.theme)+
    '<h3>默认窗口宽度</h3>'+chips('width',[[0,'自适应'],[360,'360 dp'],[540,'540 dp'],[760,'760 dp']],prefs.width)+
    '<p class="note">工作区居中显示，宽度不会超过当前手机或分屏可用空间。</p>'+divider+
    range('font','编辑字号',11,28)+range('ui','界面字号',13,18)+
    '<h3>缩进空格数</h3>'+chips('tab',[[2,'2 格'],[4,'4 格'],[8,'8 格']],prefs.tab)+
    check('wrap','代码自动换行')+check('numbers','显示行号与折叠')+check('suggest','代码补全')+check('keys','常用符号栏'),a=>{
      if(a==='reset'){prefs={...defaults};applySettings();settings();return;}
      const [k,val]=a.split('-');
      prefs[k]=k==='theme'?val:Number(val);
      all('[data-key='+k+'] button').forEach(b=>b.classList.toggle('on',b.dataset.a===a));
      applySettings();
    });
  $('#sheetBody').classList.add('settings');
  $('#sheetFooter').innerHTML='<button data-a="reset">恢复默认</button><button class="primary" data-do="dismiss">完成</button>';
  $('#sheetFooter').hidden=false;
  all('[data-option]').forEach(e=>e.oninput=()=>{
    const key=e.dataset.option;
    prefs[key]=e.type==='checkbox'?e.checked:Number(e.value);
    if(e.type==='range')$('#size-'+key).textContent=e.value+' px';
    applySettings();
  });
}
function applySettings(){
  applyTheme();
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
  sheet('关于 InkRun','<p>版本 1.0.0 · 本地文档与代码编辑器</p><h3>文件与草稿</h3><p>打开文件时可以长按多选。保存和另存为通过系统文件选择器指定位置。草稿、光标、片段和最近记录存储在本应用内。卸载或清除数据会移除这些记录，请先保存重要内容。</p>'+
    '<h3>离线运行</h3><p>可运行单文件 Python 3.12、C、C++ 和 JavaScript。输入面板支持一次性提供标准输入。Python 只含内置标准库子集。C 与 C++ 使用 WebAssembly，无法调用手机本机接口。JavaScript 提供 console、readline() 和 stdin。只运行可信代码。</p>'+
    '<h3>网页预览</h3><p>本地预览允许脚本执行，禁止联网。浏览器按钮把当前 HTML 的副本交给手机上可打开 HTML 的应用。联网内容由该应用处理。</p>'+
    '<h3>文件限制</h3><p>单个文件最多 8 MiB、正文最多 2,097,152 个字符。支持 UTF-8、带标记的 UTF-16 和 GB18030 文本。每次最多保留 24 个标签。</p>'+
    row('word','doc','Word 格式说明')+row('licenses','info','开源许可与来源'),async a=>{
      if(a==='word')return wordNotice();
      const terms=await fetch('/notices.txt').then(res=>res.text());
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
  return new Worker('/worker.js');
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
  running=null;
  const o=outputFor(tab);o.kind=success?'ok':'fail';o.label=reason;
  updateActions();renderOutput();
}
function run(){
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
  running={worker,timer,tab:t,type};displayOutput('output');updateActions();
  worker.onmessage=({data})=>{
    if(running?.worker!==worker||!data)return;
    switch(data.kind){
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
  worker.postMessage({type,name:t.name,code:t.state.doc.toString(),stdin:t.stdin||''});
}
async function htmlAction(action){
  const t=current();if(!t||!isHTML(t.name))return;
  flush();
  const result=await call(action,{name:t.name,html:t.state.doc.toString()});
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
    case 'dismiss':dismiss();break;
    case 'menu':menu();break;
    case 'new':newDialog();break;
    case 'open':flush();openFiles(await call('open'));break;
    case 'recent':listRecent();break;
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
      if(!$('#shade').hidden){dismiss();return;}
      if(view&&closeAux(view))return;
      if(!$('#result').hidden){if(running)stopRun();hideOutput();return;}
      flush();signal('exit');break;
  }
}
function events(){
  decorate();
  const keys=['⇥','←','→','(',')','[',']','{','}','<','>',':',';','"',"'",'/','\\','=','_','-','+','*','#','!','&','|','$','%','@','\x60'];
  $('#keys').innerHTML=keys.map((v,i)=>'<button data-key-index="'+i+'">'+esc(v)+'</button>').join('');
  document.addEventListener('click',e=>{
    if(e.target===$('#shade'))return dismiss();
    const el=e.target.closest('button');if(!el||el.disabled)return;
    const d=el.dataset;
    if(d.a!=null)safely(()=>dialogAction?.(d.a));
    else if(d.do)safely(()=>act(d.do,d.id));
    else if(d.keyIndex!=null&&view){
      const k=Number(d.keyIndex);
      if(k===0)insert(' '.repeat(prefs.tab));
      else if(k<=2){
        const next=view.moveByChar(view.state.selection.main,k===2).head;
        view.dispatch({selection:{anchor:Math.max(0,Math.min(view.state.doc.length,next))},scrollIntoView:true});
        view.focus();
      }else insert(keys[k]);
    }
  });
  document.addEventListener('mousedown',e=>{
    if(e.target.closest('.keys button,#format button,.actions [data-do=undo],.actions [data-do=redo]'))e.preventDefault();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!$('#shade').hidden){e.preventDefault();dismiss();}
    if(e.key==='Enter'&&e.target.id==='filename'&&!e.isComposing){e.preventDefault();$('#sheetBody .primary')?.click();}
  });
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
  applyTheme();
  if(meta) {
    for(const data of seed.docs||[]){
      try{create(data);}catch(e){throw new Error('草稿读取失败，已保留原数据。'+e.message);}
    }
  } else create({name:'hello.py',sample:true,text:samples.py});
  ready=true;
  select(tabs.find(t=>t.id===meta?.active)?.id||tabs[0]?.id||null);
  $('#boot').hidden=true;
  signal('ready');
}
start().catch(e=>{
  $('#boot').hidden=true;
  sheet('无法加载工作区','<p>'+esc(e.message)+'</p><p>请关闭应用后重试。原有文件不会被改写。</p>');
});

