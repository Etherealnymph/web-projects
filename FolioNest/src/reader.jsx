import {baseLayers,basePaper} from './stationery.js';
import {useState,useLayoutEffect,useEffect,useRef} from 'preact/hooks';
import {useApp,useMeasure,I,Icon} from './view.jsx';
import {PageContent,useMarks} from './surface.jsx';
import {readPage,storePages} from './db.js';
import {firstPen,InkTools,InkLayer,Plane} from './ink.jsx';
import {titleAt,pageLabel} from './core.js';
import {host,android} from './host.js';

import {Flow,canFlow} from './flow.jsx';
import {FixedPages} from './fixed-pages.jsx';
import './flow.css';
import './tablet.css';
import {ListenButton,SpeechBar,speakSelection} from './listen.jsx';
import {MediaDock} from './media.jsx';
import {Island,DocTabs} from './island.jsx';
const none=[];
function SelectionTools(){
  const {selection,select,noteFor,books,sidebar,say,dialogFor,setActive,prefs}=useApp();
  if(!selection)return null;
  const {id,p,text,x,y,index}=selection,b=books.find(b=>b.id===id);
  return <div className="selectionTools" style={{left:x+'px',top:y+'px'}} onPointerDown={e=>e.preventDefault()}>
    <button onClick={()=>{noteFor(b,p,text);say('选文已保存到读书笔记')}}>划线</button>
    <button onClick={()=>{select(null);dialogFor('note',{b,p,text})}}>摘录</button>
    <button onClick={()=>{setActive(index);sidebar('ai',text)}}><I i="Sparkles" n={14}/>解释</button>
    <button onClick={async()=>{try{if(android)await host('copy',{text});else await navigator.clipboard.writeText(text);say('已复制')}catch{say('请使用系统复制菜单。')}select(null)}}>复制</button>
    <Icon i="Volume2" label="朗读选文" n={16} onClick={()=>{
      speakSelection(text,say,prefs);
      select(null);window.getSelection()?.removeAllRanges();
    }}/>
    <Icon i="X" label="取消选字" n={14} onClick={()=>select(null)}/>
  </div>
}
function Footer({b,item,index,scale,zoom,board,newPage,step,plane,atStart,atEnd}){
  const {turn}=useApp();
  const [value,edit]=useState(String(item.p+1)),[drag,sliding]=useState(null);
  useEffect(()=>{edit(String(item.p+1));sliding(null)},[item.p]);
  const jump=()=>{const v=Number(value);if(Number.isInteger(v)&&v>0&&v<=b.count)turn(index,v-1);else edit(String(item.p+1))};
  return <div className="turnBar">
    <Icon i="ChevronLeft" label="上一页" disabled={atStart??item.p<1} onClick={()=>step?step(-1):turn(index,item.p-1)}/>
    <div className="jump">
      <input aria-label="跳转到页码" inputMode="numeric" value={value} onFocus={e=>e.target.select()} onInput={e=>edit(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}} onBlur={()=>{if(value!==String(item.p+1))jump()}}/>
      <span>/ {b.count}</span>
    </div>
    <label className="seek">
      <input aria-label="进度" type="range" min="0" max={Math.max(0,b.count-1)} disabled={b.count<2} value={drag??item.p}
        onInput={e=>sliding(+e.target.value)} onChange={e=>{turn(index,+e.target.value);sliding(null)}}
        onPointerUp={e=>{if(drag!=null){turn(index,+e.target.value);sliding(null)}}}/>
      {drag!=null&&<small>{drag+1}</small>}
    </label>
    <Icon i="ChevronRight" label="下一页" disabled={atEnd??item.p>=b.count-1} onClick={()=>step?step(1):turn(index,item.p+1)}/>
    {board&&<><Icon i="FilePlus2" label="新建白板页" onClick={()=>newPage()}/><Icon i="ChevronDown" label="添加页面选项" onClick={()=>newPage(true)}/></>}
    <div className="cutline"/>
    {board?<><Icon i="ZoomOut" label="缩小" onClick={()=>plane.current(.8)}/>
      <button className="zoomValue" title="回到原点" onClick={()=>plane.current('home')}>{Math.round(scale*100)}%</button>
      <Icon i="ZoomIn" label="放大" onClick={()=>plane.current(1.25)}/>
      <Icon i="Maximize" label="查看全部笔迹" onClick={()=>plane.current('fit')}/>
      <Icon i="Pin" label="回到白板原点" onClick={()=>plane.current('home')}/></>:<>
    <Icon i="ZoomOut" label="缩小" disabled={scale<=.61} onClick={()=>zoom(Math.max(.6,scale-.15))} n={17}/>
    <button className="zoomValue" title="恢复缩放" onClick={()=>zoom(1)}>{Math.round(scale*100)}%</button>
    <Icon i="ZoomIn" label="放大" disabled={scale>=2.79} onClick={()=>zoom(Math.min(2.8,scale+.15))} n={17}/></>}
  </div>
}
function isDarkPaper(color){
  const d=parseInt(color.slice(1),16);
  return ((d>>16)*299+(d>>8&255)*587+(d&255)*114)<128000;
}
function Pane({b,index,item,writing,setWriting,mobile,menu,setMenu,controls}){
  const {active,panes,notes,prefs,setActive,annotate,select,quiet,setQuiet,turn,closePane,dialogFor,run,say,panel}=useApp();
  const {p}=item,split=panes.length>1,board=b.kind==='board',pdf=b.kind==='pdf',slide=b.kind==='pptx';
  const fixed=board||pdf||slide,plane=useRef();
  const flowing=canFlow(b)&&!writing;
  const m=notes[b.id],ink=m.ink[p]||none;
  const [raw,load]=useState(null),[scale,zoom]=useState(1),[pen,setPen]=useState(()=>{try{return {...firstPen,...JSON.parse(localStorage.folioPen||'{}'),tool:'pen',stylus:prefs.stylus??JSON.parse(localStorage.folioPen||'{}').stylus??false}}catch{return firstPen}});
  useEffect(()=>{try{localStorage.folioPen=JSON.stringify(pen)}catch{}},[pen]);
  useLayoutEffect(()=>{controls.planes.current[item.key]=plane;return ()=>{delete controls.planes.current[item.key]}},[item.key]);
  const [undo,setUndo]=useState([]),[redo,setRedo]=useState([]);
  const [wrap,width]=useMeasure(),page=useRef(null),scroll=useRef(null),[ready,rendered]=useState(0);
  const [error,fail]=useState(''),[height,setHeight]=useState(0),touch=useRef(null);
  const mode=board||writing;
  const paged=!mode&&fixed&&scale<=1&&['curl','cover'].includes(prefs.flip)&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
  const sheet=m.styles[p]||m.styles[0]||'dots';
  const recipe=m.papers?.[p]||basePaper,layers=m.layers?.[p]||baseLayers;
  const [hideTape,reveal]=useState(false);
  const setLayers=layers=>annotate(b.id,n=>({...n,layers:{...n.layers,[p]:layers}}));
  useLayoutEffect(()=>{
    reveal(false);
    setPen(prev=>{
      const l=layers.find(a=>a.id===prev.layer&&a.visible)||layers.find(a=>a.visible)||layers[0];
      return prev.layer===l.id?prev:{...prev,layer:l.id};
    });
  },[p,b.id]);
  const data=raw?.p===p?raw.content:null;
  const max=pdf?1030:slide?1800:prefs.measure+108;
  const usable=Math.max(1,width-(width<600?fixed?16:0:42));
  const slideFit=slide&&height&&data?.slide?(height-58)*data.slide.w/data.slide.h:Infinity;
  const normal=Math.min(usable,max,Math.max(Math.min(usable,380),slideFit));
  const w=Math.round(normal*scale);
  useLayoutEffect(()=>{
    const cover=scroll.current;
    const ro=new ResizeObserver(([entry])=>setHeight(entry.contentRect.height));
    ro.observe(cover);return ()=>ro.disconnect();
  },[]);
  useLayoutEffect(()=>{
    let alive=true;setUndo([]);setRedo([]);fail('');rendered(0);
    if(!flowing)scroll.current.scrollTop=scroll.current.scrollLeft=0;
    if(!board&&!flowing)readPage(b.id,p).then(content=>{if(alive){load({p,content});if(!pdf)rendered(1)}}).catch(e=>alive&&fail(e.message));
    return ()=>{alive=false};
  },[b.id,p,flowing]);
  useMarks(page,scroll,index,m.entries,p,item.hit,ready,w);
  const knownInk=useRef(ink);
  useLayoutEffect(()=>{
    if(knownInk.current!==ink){knownInk.current=ink;setUndo([]);setRedo([])}
  },[ink]);
  function changeInk(list){knownInk.current=list;annotate(b.id,prev=>({...prev,ink:{...prev.ink,[p]:list}}))}
  function commit(next){
    if(next===ink||next.length===ink.length&&next.every((a,i)=>ink[i]===a))return;
    next=[...next].sort((a,b)=>(a.layer||1)-(b.layer||1));
    setUndo(old=>[...old.slice(-38),ink]);setRedo([]);changeInk(next);
  }
  const undoLast=()=>{if(!undo.length)return;setRedo(old=>[...old,ink]);changeInk(undo.at(-1));setUndo(old=>old.slice(0,-1))};
  useLayoutEffect(()=>{controls.undo.current[item.key]=undoLast;return ()=>{delete controls.undo.current[item.key]}});
  const redoLast=()=>{if(!redo.length)return;setUndo(old=>[...old,ink]);changeInk(redo.at(-1));setRedo(old=>old.slice(0,-1))};
  useEffect(()=>{
    function shortcut(e){
      if(active!==index||!mode||document.querySelector('dialog[open]')||/TEXTAREA|INPUT/.test(e.target.tagName)||!(e.ctrlKey||e.metaKey))return;
      if(e.key==='z'||e.key==='y'){e.preventDefault();e.key==='z'&&!e.shiftKey?undoLast():redoLast()}
    }
    document.addEventListener('keydown',shortcut);return ()=>document.removeEventListener('keydown',shortcut);
  });
  async function addPage(type='same',photo){
    const i=b.count;
    await storePages(b.id,i,[{text:b.title}]);
    const pageStyle=type==='blank'?'blank':sheet;
    annotate(b.id,old=>({...old,styles:{...old.styles,[i]:pageStyle},
      layers:{...old.layers,[i]:layers},papers:{...old.papers,[i]:recipe},
      ink:{...old.ink,[i]:photo?[photo]:type==='duplicate'?[...ink]:[]}}),{count:i+1});
    turn(index,i,'',i+1);
  }
  function selectText(){
    const range=window.getSelection(),str=range?.toString().trim();
    if(!str||!range?.rangeCount||!page.current?.contains(range.anchorNode)||!page.current?.contains(range.focusNode))return;
    const r=range.getRangeAt(0).getBoundingClientRect();
    select({id:b.id,p,text:str.slice(0,16000),index,x:Math.min(innerWidth-142,Math.max(142,r.left+r.width/2)),y:r.top>67?r.top-52:Math.min(innerHeight-60,r.bottom+5)});
  }
  useEffect(()=>{
    let timer;
    const change=()=>{clearTimeout(timer);if(!mode&&!flowing)timer=setTimeout(selectText,265)};
    document.addEventListener('selectionchange',change);
    return ()=>{clearTimeout(timer);document.removeEventListener('selectionchange',change)};
  });
  function start(e){
    if(index!==active)setActive(index);
    select(null);
    touch.current=null;
    if(!mode&&!flowing&&!paged&&e.pointerType==='touch'&&e.target.closest('.pageScroll'))
      touch.current={x:e.clientX,y:e.clientY,t:performance.now()};
  }
  function end(e){
    if(flowing)return;
    if(touch.current&&!mode&&scale<=1&&e.pointerType==='touch'){
      const {x,y,t}=touch.current;touch.current=null;
      if(performance.now()-t<430&&Math.abs(e.clientX-x)>74&&Math.abs(e.clientY-y)<38&&!window.getSelection()?.toString()){
        turn(index,p+(e.clientX<x?1:-1));return;
      }
    }
    if(!mode)requestAnimationFrame(selectText);
  }
  const paper=prefs.paper,shade=paper==='night'||paper==='slate'||paper==='auto'&&document.documentElement.classList.contains('night');
  const classes='paperContent '+(fixed?'fixed ':'prose ')+(mode?' drawing':'');
  return <section ref={wrap} className={'readerPane '+(active===index?'selected ':'')+'tone-'+paper+(flowing?' flowing':'')+(board?' planePane':'')}
    aria-label={'阅读窗格 '+(index+1)} onPointerDown={start} onPointerUp={end}>
    {split&&<header className="paneHead"><b className="cut">{b.title}</b><small className="cut">{pageLabel(b,p)}</small><div className="flow"/><Icon i="X" label="关闭这个窗格" n={16} onClick={()=>closePane(index)}/></header>}
    {mode&&<InkTools pen={pen} onChange={setPen} undo={undoLast} redo={redoLast} canUndo={!!undo.length} canRedo={!!redo.length}
      board={board} onImage={action=>plane.current(action)} style={sheet}
      {...{layers,setLayers,hideTape}} toggleTape={()=>reveal(!hideTape)}
      clearLayer={()=>dialogFor('clear',{layer:layers.find(l=>l.id===pen.layer)?.name,apply:()=>commit(ink.filter(a=>(a.layer||1)!==pen.layer))})} onPaper={()=>dialogFor('paper',{b,p,sheet})}
      close={()=>setWriting(false)} clear={()=>{if(ink.length)dialogFor('clear',{apply:()=>commit([])})}}/>}
    <div className={'pageScroll'+(flowing?' flowScroll':'')} ref={scroll} tabIndex="0" onScroll={()=>select(null)}>
      {flowing?<Flow {...{b,index,item,scroll,width,height,scale,zoom,mobile,menu,setMenu,controls,Footer}}/>:
      board?<Plane key={p} id={b.id} p={p} list={ink} pen={pen} onCommit={commit} dark={recipe.background!=='auto'?isDarkPaper(recipe.background):shade} sheet={sheet} {...{recipe,layers,hideTape}} controls={plane} onScale={zoom}/>:
      paged?<FixedPages {...{b,p,index,w,data,error,page,rendered,m,shade,hideTape,scroll,turn}} kind={prefs.flip}/>:
      <div className="pageCenter" style={{minWidth:w+'px'}}>
        <article key={p} data-leaf={p} className={classes} style={{width:w+'px',minHeight:fixed?0:Math.max(200,height-(width<600?0:42))+'px',
          '--pitch':w/31+'px','--readfont':scale*prefs.font+'px','--leading':prefs.line,'--face':'var(--'+prefs.face+')'}}>
          <div className="words" ref={page}>
            {error?<p className="warn">{error}</p>:<PageContent b={b} p={p} data={data} width={w} done={()=>rendered(a=>a+1)}/>}
          </div>
          {(mode||ink.length>0)&&<InkLayer list={ink} pen={mode?pen:null} onCommit={commit} dark={shade} p={p} {...{layers,hideTape}}/>}
        </article>
      </div>}
    </div>
    {pdf&&!mode&&!quiet&&data&&(!data.text||m.ocr?.[p])&&<button className="ocrEntry" onClick={()=>dialogFor('scan',{b,p})}>
      <I i="ScanSearch" n={16}/><span className="cut">{m.ocr?.[p]?'识别文字 · '+m.ocr[p].slice(0,64):'扫描页 · 识别本页文字'}</span></button>}
    {!flowing&&<Footer {...{b,item,index,scale,zoom,board,plane}} newPage={type=>type===true?dialogFor("newPage",{addPage}):run(()=>addPage())}/>}
  </section>
}
export function Reader(){
  const {home,books,book,pane,panes,panel,sidebar,setPanel,notes,annotate,active,setActive,findPair,dialogFor,quiet,setQuiet,saveState,ratio,markRatio,selection,select}=useApp();
  const [drawing,draw]=useState({}),ref=useRef(null),resize=useRef(false);
  const split=panes.length>1;
  const marked=notes[book.id]?.flags.includes(pane.p);
  const writing=!!drawing[pane.key];
  const [small,resizeSmall]=useState(innerWidth<=660),[menu,setMenu]=useState('');
  useEffect(()=>{const f=()=>resizeSmall(innerWidth<=660);window.addEventListener('resize',f);return ()=>window.removeEventListener('resize',f)},[]);
  const mobile=!split&&canFlow(book)&&!writing&&(small||quiet);
  useEffect(()=>{setMenu('')},[pane.key,mobile,panel]);
  const toggle=k=>panel===k?setPanel(''):sidebar(k);
  function flag(){
    annotate(book.id,n=>({...n,flags:marked?n.flags.filter(p=>p!==pane.p):[...n.flags,pane.p].sort((a,b)=>a-b)}));
  }
  function adjust(e){
    if(!resize.current)return;
    const el=ref.current,r=el.getBoundingClientRect(),vertical=getComputedStyle(el).flexDirection==='column';
    const pos=vertical?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width;
    markRatio(Math.max(26,Math.min(74,pos*100)));
  }
  const planes=useRef({}),[until,setUntil]=useState(0),[seconds,count]=useState(0);
  const {say}=useApp();
  useEffect(()=>{
    if(!until)return;
    const tick=()=>{
      const left=Math.ceil((until-Date.now())/1000);
      if(left<=0){setUntil(0);say('计时结束，休息一下吧。')}
      else count(left);
    };
    tick();const timer=setInterval(tick,500);return ()=>clearInterval(timer);
  },[until]);
  const [compact,fold]=useState(false),undo=useRef({}),[media,setMedia]=useState('');
  const controls={undo,listen:()=>setMedia(book.id),minimize:()=>{setPanel('');setMenu('');fold(true)},planes,plane:action=>planes.current[pane.key]?.current?.(action),timer:mins=>setUntil(Date.now()+mins*60000),flag,marked,writing,draw:()=>draw({...drawing,[pane.key]:!writing})};
  return <main className={'reader'+(mobile?' immersive':'')+(compact?' compact':'')+(menu?' menuOpen':'')}>
    {!mobile&&<DocTabs/>}
    {compact&&<Island controls={controls} restore={()=>fold(false)}/>} 
    {mobile?null:quiet?<Icon className="leaveQuiet" label="退出专注" i="Minimize" onClick={()=>setQuiet(false)}/>:<header className="readerTop">
      <Icon i="ArrowLeft" label="返回书架" onClick={()=>home()}/>
      <Icon i="List" label="章节目录" active={panel==='toc'} onClick={()=>toggle('toc')}/>
      <div className="readingName"><strong className="cut">{book.title}</strong><small className="cut">{saveState||titleAt(book,pane.p)||pageLabel(book,pane.p)}</small></div>
      <div className="flow"/>
      <Icon i="Search" label="书内搜索" className="medium" active={panel==='find'} onClick={()=>toggle('find')}/>
      <Icon i="Bookmark" label={marked?'取消书签':'添加书签'} className="medium" active={marked} onClick={flag}/>
      <ListenButton/>
      {book.kind==='board'&&<Icon i="Headphones" label="随页音视频" className="medium" active={media===book.id} onClick={()=>setMedia(book.id)}/>}
      <Icon i="Palette" label="阅读外观" className="medium" active={panel==='look'} onClick={()=>toggle('look')}/>
      {book.kind!=='board'&&<Icon i="PenTool" label="手写批注" className="medium" active={writing} onClick={()=>draw({...drawing,[pane.key]:!writing})}/>}
      <Icon i="NotebookPen" label="读书笔记" active={panel==='notes'} onClick={()=>toggle('notes')}/>
      <Icon i="Columns2" label={split?'结束双开':'双开'} className="duo" active={split} onClick={findPair}/>
      <button className={'assistantButton '+(panel==='ai'?'active':'')} aria-label="阅读助手" onClick={()=>toggle('ai')}><I i="Sparkles" n={18}/><span>AI 助手</span></button>
      <Icon i="Minimize" label="最小化为悬浮岛" onClick={controls.minimize}/>
      <Icon i="MoreHorizontal" label="阅读工具" onClick={()=>dialogFor('more',controls)}/>
    </header>}
    <div className={'sheets '+(split?'split':'')} ref={ref} style={{'--ratio':ratio+'%'}}>
      {panes.map((item,i)=>{
        const b=books.find(b=>b.id===item.id);
        return <>
          {i===1&&<div role="separator" tabIndex="0" className="splitter" aria-label="调整双开比例" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);resize.current=true}}
            onPointerMove={adjust} onPointerUp={()=>resize.current=false} onPointerCancel={()=>resize.current=false} onDblClick={()=>markRatio(50)}
            onKeyDown={e=>{if(e.key.startsWith('Arrow')){e.stopPropagation();e.preventDefault();markRatio(Math.max(26,Math.min(74,ratio+(['ArrowUp','ArrowLeft'].includes(e.key)?-4:4))))}}}/>}
          {b&&<Pane key={item.key} {...{mobile,menu,setMenu,controls}} b={b} index={i} item={item} writing={!!drawing[item.key]} setWriting={v=>draw({...drawing,[item.key]:v})}/>}
        </>
      })}
    </div>
    {!!until&&<button className="folioTimer" title="停止计时" onClick={()=>setUntil(0)}><I i="Timer" n={16}/>{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')} <I i="X" n={14}/></button>}
    <SpeechBar/>
    {media===book.id&&<MediaDock key={book.id} close={()=>setMedia('')}/>}
    <SelectionTools/>
  </main>
}
