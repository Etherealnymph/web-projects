import './compat-app.js';
import {stopVoice} from './voice/voice.js';
import {render} from 'preact';
import {useState,useEffect,useLayoutEffect,useRef,useCallback} from 'preact/hooks';
import {Context,Icon,Empty,I} from './view.jsx';
import {all,db,get,put,librarySnapshot} from './db.js';
import {blankNotes,norm} from './core.js';
import {native,windows,android,host,uuid} from './host.js';
import {INITIAL,SAMPLE,folders,ingest,makeFolder,makeBoard,persist,restoreDevice,relocate,removeFromShelf,pendingWrites} from './library.js';
import {welcome} from './start.js';
import {Shelf,Nav} from './shelf.jsx';
import {Dialogs} from './dialogs.jsx';
import {Reader} from './reader.jsx';
import {Panel,FoundNotice} from './panels.jsx';
import {modifyChat} from './assistant.js';
import './ui.css';
import './reader.css';
import './study.css';

const base={theme:'system',size:15,width:0,font:innerWidth<=660?21:19,line:1.92,face:innerWidth<=660?'sans':'serif',paper:'auto',measure:730,sort:'recent',layout:'grid',move:true,clock:false,flip:'scroll',brightness:100,systemLight:true,speed:25};
function appearance(){try{return {...base,...JSON.parse(localStorage.folioLook||'{}')}}catch{return base}}
const night=matchMedia('(prefers-color-scheme:dark)');
const inRange=(v,n)=>Math.min(n-1,Math.max(0,Number(v)||0));
const knownMode=()=>native?(windows?'Windows':'Android'):'Web';
const session=uuid();
const messenger='BroadcastChannel' in window?new BroadcastChannel('folionest-library'):null;
function App(){
  const [prefs,display]=useState(appearance),[state,setState]=useState({books:[],notes:{},folders:[]});
  const ref=useRef(state);
  const [panes,setPanes]=useState([]),[active,setActive]=useState(0),[drawer,setDrawer]=useState(false);
  const [busy,setBusy]=useState('正在打开书库'),[hint,toast]=useState(''),[failure,setFailure]=useState('');
  const [where,setWhere]=useState({kind:'home',folder:''}),[dialog,setDialog]=useState(null);
  const [panel,setPanel]=useState(''),[rootPath,setRootPath]=useState('当前浏览器 · 本地书库');
  const [split,splitSet]=useState(false),[selection,select]=useState(null),[quiet,setQuiet]=useState(false);
  const [ratio,markRatio]=useState(50),[focused,setFocused]=useState(false);
  const [saveState,saved]=useState(''),[pinQuote,setPinQuote]=useState('');
  const messageTimer=useRef(),savedTimer=useRef(),pending=useRef(new Map());
  function say(message,long=false){
    clearTimeout(messageTimer.current);toast(message);messageTimer.current=setTimeout(()=>toast(''),long?6800:3200);
  }
  function update(delta){ref.current={...ref.current,...delta};setState(ref.current)}
  function applySnapshot({books,notes,folders}){
    for(const b of books)if(!notes[b.id])notes[b.id]=blankNotes();
    update({books,notes,folders:folders||[INITIAL]});
  }
  async function reload(){applySnapshot(await librarySnapshot())}
  useEffect(()=>{
    (async()=>{
      const [snapshot,info]=await Promise.all([librarySnapshot(),native?host('info'):null]);
      if(info)setRootPath(info.root);
      const restore=info?.ready&&!snapshot.books.some(b=>b.origin==='device');
      const seed=!snapshot.seeded&&!snapshot.books.length;
      if(restore)await restoreDevice(setBusy);
      if(seed)await welcome();
      if(restore||seed)await reload();else applySnapshot(snapshot);
      setBusy('');
    })().catch(e=>{setBusy('');setFailure(e.message||'无法读取本地书库。')});
    const pathChanged=e=>setRootPath(e.detail);
    window.addEventListener('folioPath',pathChanged);
    const onPage=()=>{if(document.hidden)flush()};
    const notify=async({data:m})=>{
      if(m.by===session)return;
      if(m.type==='refresh')await reload();
      if(m.type==='mark'&&!pending.current.has(m.id)){
        const book=await get('books',m.id);
        const n=await get('marks',m.id);
        if(book&&n)update({books:ref.current.books.map(b=>b.id===book.id?book:b),notes:{...ref.current.notes,[m.id]:n}});
      }
    };
    messenger?.addEventListener('message',notify);
    document.addEventListener('visibilitychange',onPage);
    window.folioBack=()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
    window.folioExit=async()=>{
      await flush();
      if(native)await host('quit');
    };
    return ()=>{window.removeEventListener('folioPath',pathChanged);document.removeEventListener('visibilitychange',onPage);messenger?.removeEventListener('message',notify)}
  },[]);
  useLayoutEffect(()=>{
    const sync=e=>{
      const dark=prefs.theme==='night'||prefs.theme==='system'&&(typeof e?.detail==='boolean'?e.detail:(window.FolioBridge?.night?.()??night.matches));
      const html=document.documentElement;
      html.className=dark?'night':'day';html.style.background='';
      html.style.fontSize=prefs.size+'px';
      html.style.setProperty('--max-width',prefs.width?prefs.width+'px':'100%');
      if(native)host('appearance',{dark,theme:prefs.theme,width:prefs.width,size:prefs.size}).catch(()=>{});
    };
    sync();night.addEventListener('change',sync);window.addEventListener('folioTheme',sync);
    return ()=>{night.removeEventListener('change',sync);window.removeEventListener('folioTheme',sync)};
  },[prefs.theme,prefs.size,prefs.width]);
  function preference(change){
    const next={...prefs,...change};display(next);
    try{localStorage.folioLook=JSON.stringify(next)}catch{say('当前浏览器无法持久保存设置。')}
  }
  const pane=panes[active],book=state.books.find(b=>b.id===pane?.id),reading=!!book;
  const save=async(id,mirror)=>{
    pending.current.delete(id);
    const b=ref.current.books.find(b=>b.id===id);if(!b)return;
    try{
      await persist(b,ref.current.notes[id]||blankNotes(),mirror,!mirror);
      messenger?.postMessage({by:session,type:'mark',id});
      if(mirror){
        saved('已保存');clearTimeout(savedTimer.current);savedTimer.current=setTimeout(()=>saved(''),2100);
      }
    }catch(e){saved('保存失败');say('请先导出笔记副本。'+e.message,true);throw e}
  };
  function queue(id,mirror){
    const old=pending.current.get(id);if(old)clearTimeout(old.timer);
    mirror=mirror||!!old?.mirror;
    if(mirror)saved('保存中…');
    pending.current.set(id,{mirror,timer:setTimeout(()=>save(id,mirror).catch(()=>{}),mirror?320:510)});
  }
  async function flush(){
    const writes=[];
    for(const [id,job]of pending.current){clearTimeout(job.timer);writes.push(save(id,job.mirror))}
    await Promise.all(writes);
    await pendingWrites();
  }
  function edit(id,delta,mirror=true){
    update({books:ref.current.books.map(b=>b.id===id?{...b,...delta}:b)});
    queue(id,mirror);
  }
  function annotate(id,mutate,delta={}){
    const old=ref.current.notes[id]||blankNotes();
    const next=typeof mutate==='function'?mutate(old):{...old,...mutate};
    update({notes:{...ref.current.notes,[id]:next},books:ref.current.books.map(b=>b.id===id?{...b,...delta,updated:Date.now()}:b)});
    queue(id,true);
  }
  function noteFor(b,p,quote,body='',hue='gold'){
    const e={id:uuid(),p,at:Date.now(),quote:String(quote||'').slice(0,16000),body:body.slice(0,90000),hue};
    annotate(b.id,old=>({...old,entries:[e,...old.entries]}));
    select(null);window.getSelection()?.removeAllRanges();
    return e;
  }
  function open(b,p=b?.page||0,hit='',side=false){
    if(!b)return say('这本书已不在当前书库中。');
    p=inRange(p,b.count);
    const data={id:b.id,p,key:uuid(),hit,resume:!hit&&p===b.page};
    setDialog(null);setDrawer(false);setQuiet(false);setPinQuote('');select(null);
    if(side||split){
      setPanes([panes[0]||data,data]);setActive(1);splitSet(false);markRatio(50);
    }else if(panes.length>1)setPanes(panes.map((v,i)=>i===active?data:v));
    else{setPanes([data]);setActive(0)}
    setPanel('');
    edit(b.id,{last:Date.now(),page:p},false);
  }
  function readPair(hits){
    const first=hits.find(h=>state.books.some(b=>b.id===h.id)),second=hits.find(h=>h.id!==first?.id&&state.books.some(b=>b.id===h.id));
    if(!first||!second)return say('需要两本仍在书架的书，试试再查找一次。');
    const items=[first,second].map(h=>{
      const b=state.books.find(b=>b.id===h.id),p=inRange(h.p,b.count);
      edit(b.id,{last:Date.now(),page:p},false);
      return {id:b.id,p,hit:h.hit,key:uuid()};
    });
    setPanes(items);setActive(0);markRatio(50);splitSet(false);
    setDialog(null);setDrawer(false);setQuiet(false);setPinQuote('');select(null);setPanel('');
  }
  function track(i,id,p){
    setPanes(old=>old.map((v,j)=>j===i&&v.id===id?{...v,p,hit:''}:v));
    edit(id,{page:p,last:Date.now()},false);
  }
  function turn(i,p,hit='',nextCount){
    const item=panes[i],b=state.books.find(b=>b.id===item?.id);if(!b)return;
    const n=inRange(p,nextCount||b.count);
    select(null);setPinQuote('');
    setPanes(old=>old.map((v,j)=>j===i?{...v,p:n,hit,resume:false,jump:(v.jump||0)+1}:v));
    setActive(i);edit(b.id,{page:n,last:Date.now()},false);
  }
  function closePane(i){
    if(panes.length<2){home();return;}
    setPanes(panes.filter((_,j)=>i!==j));setActive(0);select(null);setPinQuote('');
  }
  function home(section){
    setPanes([]);setActive(0);select(null);setPinQuote('');setPanel('');setDrawer(false);setDialog(null);setQuiet(false);splitSet(false);
    if(section)setWhere(section);
    stopVoice();
    flush().catch(()=>{});
  }
  function sidebar(type,quote=''){
    if(type==='ai')toast('');
    setPinQuote(quote);select(null);setDrawer(false);setPanel(type);setQuiet(false);
    if(type==='ai')modifyChat({mode:quote?'explain':'lookup'});
  }
  function dialogFor(type,props={}){setDrawer(false);setDialog({type,...props})}
  function findPair(){
    if(panes.length>1){closePane(active?0:1);return;}
    splitSet(true);dialogFor('pair');
  }
  async function refresh(){
    await reload();messenger?.postMessage({by:session,type:'refresh'});
  }
  async function run(action){
    try{return await action()}catch(e){say(e.message||'操作没有完成。',true)}
  }
  const go=async work=>{
    if(busy)return;
    setBusy('正在准备…');
    try{await flush();await work()}
    catch(e){say(e.message||'操作没有完成。',true)}
    finally{setBusy('')}
  };
  function addFiles(files,folder,move){
    if(!files?.length)return;
    setDialog(null);
    return go(async()=>{
      const report=[],batch=ref.current.books.slice();
      let last;
      for(let i=0;i<files.length;i++){
        const item=files[i];
        const info=t=>setBusy((i+1)+' / '+files.length+'　'+item.name+'\n'+t);
        try{
          const result=await ingest(item,folder,move,info,batch);
          report.push({name:item.name,ok:true,...result});last=result.book;
        }catch(e){report.push({name:item.name,error:e.message.replace('invalid zip data','文档结构不完整，已保留原件。')})}
      }
      await refresh();
      if(!panes.length&&last)setWhere({kind:'folder',folder});
      if(report.length===1&&last&&report[0].ok)say(last.title+' · '+report[0].message,true);
      else dialogFor('report',{report});
    });
  }
  async function board(title,folder,style,recipe){
    if(busy)return;
    await flush();
    const {book,notes}=await makeBoard(title,folder,style,recipe);
    update({books:[book,...ref.current.books],notes:{...ref.current.notes,[book.id]:notes}});
    messenger?.postMessage({by:session,type:'refresh'});open(book);
  }
  async function directory(name,parent){
    const next=await makeFolder(name,parent);
    update({folders:next});messenger?.postMessage({by:session,type:'refresh'});
    home({kind:'folder',folder:next.at(-1)});
  }
  async function organize(b,change){
    await flush();
    const next=await relocate(b,ref.current.notes[b.id],change.folder);
    await persist({...next,...change},ref.current.notes[b.id]);
    await refresh();setDialog(null);say(next.warning||'书籍信息已保存');
  }
  async function batch(items,action,value){
    await flush();
    const report=[];
    for(const {id} of items){
      const b=ref.current.books.find(book=>book.id===id);
      if(!b)continue;
      const n=ref.current.notes[id];
      try{
        if(['remove','move'].includes(action)&&b.origin==='sample')throw Error('随书示例保留在原位置。');
        if(action==='remove')await removeFromShelf(b);
        else if(action==='move'){
          const dest=await relocate(b,n,value);
          if(dest.warning)report.push({name:b.title,message:dest.warning,ok:false});
        }else{
          const delta=action==='tag'?{tags:[...new Set([...(b.tags||[]),value])]}:{fav:action==='star'};
          await persist({...b,...delta,updated:Date.now()},n);
        }
      }catch(e){report.push({name:b.title,message:e.message,ok:false})}
    }
    await refresh();
    if(report.length)dialogFor('report',{report});
    else{setDialog(null);say('已处理 '+items.length+' 项')}
  }
  async function forget(b){
    await flush();await removeFromShelf(b);await refresh();setDialog(null);
    if(panes.some(p=>p.id===b.id))home();
    say('已从书架移除');
  }
  function escape(){
    if(busy)return;
    if(dialog){
      const open=document.querySelector('dialog[open]');
      if(open){open.dispatchEvent(new Event('cancel',{cancelable:true}));return}
      setDialog(null);splitSet(false)
    }
    else if(selection)select(null);
    else if(drawer)setDrawer(false);
    else if(panel)setPanel('');
    else if(quiet)setQuiet(false);
    else if(reading)home();
    else if(where.kind!=='home')home({kind:'home'});
    else if(android)host('minimize').catch(()=>{});
  }
  useEffect(()=>{
    const key=e=>{
      if(e.key==='Escape'){
        if(dialog&&e.isTrusted&&document.querySelector('dialog[open]'))return;
        e.preventDefault();escape();return;
      }
      if(busy||dialog||e.defaultPrevented)return;
      const ctrl=e.ctrlKey||e.metaKey;
      if(ctrl&&e.key.toLowerCase()==='k'){e.preventDefault();dialogFor('find');return;}
      if(ctrl&&e.key.toLowerCase()==='s'){e.preventDefault();flush().then(()=>say('已保存')).catch(()=>{});return;}
      if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)return;
      if(!reading)return;
      if(ctrl&&e.key.toLowerCase()==='f'){e.preventDefault();sidebar('find');return;}
      if(['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();turn(active,pane.p+(e.key==='ArrowRight'?1:-1));
      }
    };
    window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key);
  });
  if(failure)return <Empty icon="Info" title="书库暂时无法打开"><p>{failure}</p><button className="btn main" onClick={()=>location.reload()}>重试</button></Empty>;
  const value={prefs,preference,...state,where,home,open,readPair,turn,track,closePane,active,setActive,panes,pane,book,reading,split,findPair,
    ratio,markRatio,drawer,setDrawer,selection,select,quiet,setQuiet,panel,setPanel,sidebar,pinQuote,setPinQuote,dialog,dialogFor,
    setDialog:d=>{setDialog(d);if(!d)splitSet(false)},edit,annotate,noteFor,rootPath,setRootPath,say,run,go,flush,refresh,board,directory,
    addFiles,organize,forget,batch,busy,setBusy,saveState,knownMode};
  return <Context.Provider value={value}>
    <div className={'layout '+(reading?'isReader ':'')+(prefs.side==='left'?'leftPanel ':'')+(panel?'withPanel ':'')+(quiet?'quiet ':'')+(drawer?'navOpen ':'')+(prefs.width?'constrained ':'')} onDragOver={e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault()}}
      onDrop={e=>{e.preventDefault();if(!dialog&&!native&&!busy&&e.dataTransfer?.files.length)dialogFor('import',{files:[...e.dataTransfer.files]})}}>
      {!reading&&<Nav/>}
      {drawer&&<button className="scrim navScrim" onClick={()=>setDrawer(false)} aria-label="关闭导航"/>}
      {reading?<Reader/>:<Shelf/>}
      {panel&&<><button className="scrim panelScrim" onClick={()=>setPanel('')} aria-label="收起侧栏"/><Panel key={panel}/></>}
    </div>
    <FoundNotice/>
    {dialog&&<Dialogs key={dialog.type}/>}
    {busy&&<div className="busy" role="status"><div><img src="./public/icon.svg" width="37" height="37" alt=""/><div>{busy}</div><span/></div></div>}
    {hint&&<div role="status" className="toast">{hint}</div>}
  </Context.Provider>
}
render(<App/>,document.querySelector('#app'));
