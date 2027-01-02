import {beginTurn,primePage,dragOrigin,pullTurn,finishPull} from './turn.js';
import {memo} from 'preact/compat';
import {useEffect,useLayoutEffect,useRef,useState} from 'preact/hooks';
import {useApp,I,Icon,Choice} from './view.jsx';
import {PageContent,rangesFor} from './surface.jsx';
import {android,host} from './host.js';
import {readPage} from './db.js';
import {InkLayer} from './ink.jsx';
import {speakPage} from './listen.jsx';
import {titleAt} from './core.js';

const TextPage=memo(PageContent,(old,next)=>old.data===next.data&&old.width===next.width&&old.p===next.p);
export const canFlow=b=>!['board','pdf','pptx'].includes(b.kind);
const modes=[['curl','仿真'],['scroll','上下'],['cover','覆盖'],['plain','简约']];
const tones=[['white','白色','#fff'],['leaf','青绿','#d7e6d1'],['warm','暖白','#faeac9'],['slate','雾蓝','#354450'],['sand','浅棕','#e9e1d0'],['night','夜读','#191919']];
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
function savedPosition(b,item){
  try{
    const pos=JSON.parse(localStorage.getItem('folioPos:'+b.id));
    if(item.resume&&pos?.p===item.p&&Number.isFinite(pos.part))return clamp(pos.part,0,.99999);
  }catch{}
  return 0;
}
export function FlipChoice(){
  const {prefs,preference}=useApp();
  return <Choice label="翻页方式" value={prefs.flip} onChange={flip=>preference({flip})} options={modes}/>;
}
function Clock(){
  const [now,tick]=useState(new Date()),[charge,setCharge]=useState(null);
  useEffect(()=>{
    const t=setInterval(()=>tick(new Date()),15000);
    let battery,alive=true;
    const update=()=>setCharge(Math.round(battery.level*100));
    navigator.getBattery?.().then(b=>{if(alive){battery=b;update();b.addEventListener('levelchange',update)}}).catch(()=>{});
    return ()=>{alive=false;clearInterval(t);battery?.removeEventListener('levelchange',update)};
  },[]);
  return <span className="leafClock">{charge!==null&&<i title={charge+'%'}><i style={{width:charge+'%'}}/></i>}{now.toTimeString().slice(0,5)}</span>;
}
function Menu({menu,setMenu,controls,progress,seek,auto,setAuto,dark}){
  const {prefs,preference,book:b,pane,turn,active,home,sidebar,dialogFor,quiet,setQuiet,run,say}=useApp();
  const {p}=pane;
  let prev=p>0?p-1:null,next=p<b.count-1?p+1:null;
  if(b.outline?.length){
    let current=0;prev=next=null;
    for(const chapter of b.outline){
      if(chapter.p>p){next=chapter.p;break}
      if(chapter.p>current){prev=current;current=chapter.p}
    }
  }
  const [drag,preview]=useState(null);
  const flip=k=>setMenu(k===menu?'main':k);
  const go=n=>{turn(active,n);setMenu('')};
  const toggleNight=()=>preference(dark?{paper:prefs.dayTone||'white'}:{dayTone:prefs.paper==='auto'?'white':prefs.paper,paper:'night'});
  return <>
    <header className="leafTop">
      <Icon i="ArrowLeft" label="返回书架" n={25} onClick={()=>home()}/>
      <span className="cut">{b.title}</span><div className="flow"/>
      {quiet&&<Icon i="Minimize" label="退出专注" onClick={()=>setQuiet(false)}/>}
      <Icon i="NotebookPen" label="读书笔记" onClick={()=>sidebar('notes')}/>
      <Icon i="Minimize" label="最小化为悬浮岛" onClick={controls.minimize}/>
      <Icon i="MoreHorizontal" label="阅读工具" onClick={()=>flip('more')}/>
    </header>
    {menu==='more'&&<div className="leafPopup">
      <button onClick={()=>{controls.flag();setMenu('')}}><I i="Bookmark"/>{controls.marked?'取消书签':'添加书签'}</button>
      <button onClick={()=>sidebar('find')}><I i="Search"/>全文搜索</button>
      <button onClick={()=>{setMenu('');setQuiet(false);dialogFor('more',controls)}}><I i="Grid2X2"/>更多工具</button>
    </div>}
    <section className="leafMenu">
      {menu==='settings'?<div className="leafOptions">
        <div><span>字号</span><button disabled={prefs.font<=14} onClick={()=>preference({font:prefs.font-1})}>A−</button>{prefs.font}
          <button disabled={prefs.font>=38} onClick={()=>preference({font:prefs.font+1})}>A+</button>
          <select aria-label="正文字体" value={prefs.face} onChange={e=>preference({face:e.target.value})}><option value="sans">系统字体</option><option value="serif">宋体</option><option value="kai">楷体</option></select></div>
        <div><span>间距</span><Choice label="间距" value={prefs.line} options={[[2.2,'宽松'],[1.92,'适中'],[1.55,'紧凑']]} onChange={line=>preference({line})}/></div>
        <div><span>翻页</span><FlipChoice/></div>
        <div><span>背景</span>{tones.map(([paper,name,color])=><button className="toneDot" aria-label={name} aria-pressed={prefs.paper===paper} style={{background:color}} onClick={()=>preference({paper})}/>)}</div>
        <div className="leafLinks"><button onClick={()=>{setAuto(!auto);setMenu('')}}>{auto?'停止':'开启'}自动阅读</button><button onClick={()=>sidebar('look')}>更多设置</button></div>
      </div>:menu==='light'?<div className="leafOptions">
        <div><I i="Lightbulb" n={17}/><input aria-label="阅读亮度" type="range" min="30" max="100" value={prefs.systemLight?100:prefs.brightness} onInput={e=>preference({brightness:+e.target.value,systemLight:false})}/><I i="Lightbulb" n={24}/></div>
        <label>跟随系统<input type="checkbox" role="switch" checked={prefs.systemLight} onChange={e=>preference({systemLight:e.target.checked})}/></label>
      </div>:<>
        <button className="listen" aria-label="朗读或停止" onClick={()=>{setMenu("");speakPage(b,pane,turn,active,say)}}>听</button>
        <div className="chapterSeek">
          <button disabled={prev==null} onClick={()=>go(prev)}>上一章</button>
          <input aria-label="全书进度" type="range" min="0" max="10000" value={drag??Math.round(progress*10000)}
            onInput={e=>preview(+e.target.value)} onChange={e=>{seek(+e.target.value/10000);preview(null)}}/>
          <button disabled={next==null} onClick={()=>go(next)}>下一章</button>
          {drag!=null&&<small>{(drag/100).toFixed(1)}%</small>}
        </div>
      </>}
      <nav>{[['List','目录',()=>sidebar('toc')],dark?['Sun','日间',toggleNight]:['Moon','夜间',toggleNight],['Lightbulb','亮度',()=>flip('light'),'light'],['Settings','设置',()=>flip('settings'),'settings']].map(([i,title,fn,k])=>
        <button aria-pressed={k===menu} onClick={fn}><I i={i} n={24}/>{title}</button>)}</nav>
    </section>
  </>;
}

// Keep only nearby logical pages mounted. Position is measured within the source
// page, independent of screen height, so adding a predecessor never resets reading.
export function Flow({b,index,item,width,height,scale,zoom,mobile,menu,setMenu,controls,Footer}){
  const {prefs,selection,select,notes,track,active,panel,dialog,setQuiet,panes}=useApp();
  const {p,hit,jump=0}=item,scrolling=prefs.flip==='scroll',m=notes[b.id];
  const [rows,load]=useState([]),[ready,refresh]=useState(0),[auto,setAuto]=useState(false);
  const [status,report]=useState({progress:0,start:p===0,end:false,col:0,count:1});
  const stage=useRef(),body=useRef(),touch=useRef(),lock=useRef(0),lastHit=useRef('');
  const reposition=useRef(false),position=useRef(null),latest=useRef(),fx=useRef(),buffers=useRef(),scrollFrame=useRef(0);
  if(!position.current)position.current={p,part:savedPosition(b,item)};
  const dark=prefs.paper==='night'||prefs.paper==='slate'||prefs.paper==='auto'&&document.documentElement.classList.contains('night');
  useEffect(()=>{
    if(!android||active!==index)return;
    host('light',{value:prefs.systemLight?-1:prefs.brightness/100}).catch(()=>{});
    return ()=>{host('light',{value:-1}).catch(()=>{})};
  },[active,index,prefs.brightness,prefs.systemLight]);
  const spread=prefs.flip==='curl'&&width>=850&&width>height*1.1&&prefs.spread!==false;
  const bend=useRef(.85),cancelTurn=useRef();
  function resetTurn(){
    cancelTurn.current?.();cancelTurn.current=null;
    touch.current=null;
    stage.current?.classList.remove('pulling');
  }
  useLayoutEffect(()=>()=>{resetTurn();cancelAnimationFrame(scrollFrame.current);scrollFrame.current=0},
    [width,height,prefs.flip,prefs.font,prefs.face,prefs.line,prefs.measure,scale,p,jump,spread]);
  const w=Math.min((prefs.measure+108)*(spread?2:1),Math.max(1,width)),readyHere=rows.some(r=>r.p===p);
  const getNode=n=>body.current?.querySelector('[data-page="'+n+'"]');
  const stride=()=>body.current.clientWidth+(spread?64:0);
  const pages=()=>Math.max(1,Math.ceil((body.current.scrollWidth+(spread?64:0)-2)/(stride()||1)));
  const visible=scrolling?rows:rows.filter(r=>r.p===p);
  useLayoutEffect(()=>{
    if(!jump)return;
    reposition.current=true;
    position.current={p,part:0};lastHit.current='';
  },[jump]);

  useEffect(()=>{
    const radius=scrolling?7:1,lo=Math.max(0,p-radius),hi=Math.min(b.count-1,p+radius);
    if(readyHere&&rows[0].p<=Math.max(0,p-radius+2)&&rows.at(-1).p>=Math.min(b.count-1,p+radius-2)&&scrolling)return;
    let live=true;
    const cache=new Map(rows.map(r=>[r.p,r]));
    Promise.all(Array.from({length:hi-lo+1},async(_,i)=>{
      const n=lo+i;
      if(cache.has(n))return cache.get(n);
      try{return {p:n,data:await readPage(b.id,n)}}catch(e){return {p:n,error:e.message}}
    })).then(result=>{if(live)load(result)});
    return ()=>{live=false};
  },[p,scrolling,b.count]);

  function record(n,part,col=0,count=1,end=false){
    const pos={p:n,part:clamp(part,0,.999999)};
    if(n!==position.current.p)track(index,b.id,n);
    position.current=pos;
    const progress=end?1:(n+pos.part)/b.count;
    const start=n===0&&pos.part<.00001;
    if(Math.abs(status.progress-progress)>.000015||status.col!==col||status.count!==count||status.start!==start||status.end!==end)
      report({progress,start,end,col,count});
  }
  function save(){
    try{localStorage.setItem('folioPos:'+b.id,JSON.stringify(position.current))}catch{}
  }
  useEffect(()=>{
    const timer=setTimeout(save,160);
    return ()=>clearTimeout(timer);
  },[status]);
  useLayoutEffect(()=>{
    window.addEventListener('pagehide',save);
    document.addEventListener('visibilitychange',save);
    return ()=>{save();window.removeEventListener('pagehide',save);document.removeEventListener('visibilitychange',save)};
  },[]);

  function measure(){
    const el=stage.current;
    if(!el||!scrolling||!readyHere||!el.clientHeight||reposition.current)return;
    const top=el.getBoundingClientRect().top;
    const nodes=body.current.children;
    let row=nodes[0];
    if(!row)return;
    for(const a of nodes){if(a.getBoundingClientRect().top<=top+1)row=a;else break}
    const n=+row.dataset.page;
    const end=rows.at(-1).p===b.count-1&&el.scrollTop+el.clientHeight>=el.scrollHeight-1;
    record(n,(top-row.getBoundingClientRect().top)/Math.max(1,row.offsetHeight),0,1,end);
  }
  function column(k){
    const el=body.current,count=pages(),i=clamp(k,0,count-1);
    el.scrollLeft=i*stride();
    record(p,i/count,i,count,p===b.count-1&&i===count-1);
  }
  function restore(){
    const row=getNode(p),el=stage.current;
    if(!row||!width||!height||!el.clientHeight||p!==position.current.p||row.querySelector('.md:empty'))return;
    reposition.current=false;
    const node=body.current;
    node.classList.remove('oddLeaf');
    if(spread){
      const cols=Math.round(2*(node.scrollWidth+64)/stride());
      node.classList.toggle('oddLeaf',cols%2===1&&cols>1);
    }
    const part=position.current.part;
    if(scrolling){
      el.scrollTop+=row.getBoundingClientRect().top-el.getBoundingClientRect().top+part*row.offsetHeight;
      measure();
    }else column(Math.floor(part*pages()+.000001));

  }
  useLayoutEffect(()=>{if(reposition.current)restore()},[p]);
  useLayoutEffect(restore,[rows,width,height,prefs.font,prefs.line,prefs.face,prefs.measure,prefs.flip,spread,scale,ready,jump,mobile,readyHere]);
  useLayoutEffect(()=>{
    if(!scrolling||!readyHere)return;
    const ro=new ResizeObserver(()=>latest.current.restore());
    ro.observe(body.current);
    return ()=>ro.disconnect();
  },[scrolling,readyHere]);
  useLayoutEffect(()=>{
    if(!readyHere)return;
    const keys=[],groups={gold:[],sky:[],rose:[],sage:[]};
    const mounted=new Map(Array.from(body.current?.children||[],el=>[+el.dataset.page,el]));
    for(const e of m.entries)if(e.quote&&groups[e.hue]&&mounted.has(e.p))
      groups[e.hue].push(...rangesFor(mounted.get(e.p),e.quote));
    groups.query=rangesFor(getNode(p),hit,true);
    if(window.Highlight&&CSS.highlights)for(const [hue,ranges] of Object.entries(groups)){
      if(!ranges.length)continue;
      const key='book'+index+'-'+hue;
      CSS.highlights.set(key,new Highlight(...ranges));keys.push(key);
    }
    if(groups.query.length&&lastHit.current!==p+'-'+hit&&width&&height){
      const r=groups.query[0].getBoundingClientRect(),el=stage.current,box=body.current.getBoundingClientRect();
      if(scrolling){el.scrollTop+=Math.max(getNode(p).getBoundingClientRect().top,r.top-48)-el.getBoundingClientRect().top;measure()}
      else column(Math.floor((r.left-box.left+body.current.scrollLeft)/stride()));
      lastHit.current=p+'-'+hit;
    }
    return ()=>keys.forEach(k=>CSS.highlights.delete(k));
  },[rows,p,hit,ready,m.entries,index,scrolling,width,height,jump]);

  useLayoutEffect(()=>{
    const frame=fx.current;
    if(scrolling||!readyHere||!width||!height||prefs.flip==='plain'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    // Prime at most one clone outside the touch handler. Multi-column chapters
    // reuse this layout for both directions. A single-column page warms its successor.
    const warm=()=>{
      const live=body.current;
      if(!live||!frame||touch.current||frame.style.visibility==='visible')return;
      const next=pages()>1?live:buffers.current?.querySelector('[data-buffer="'+(p+1)+'"]');
      if(next?.firstElementChild&&!next.querySelector('.md:empty'))primePage(live,frame,next.firstElementChild);
    };
    const idle=typeof requestIdleCallback==='function';
    const id=idle?requestIdleCallback(warm,{timeout:600}):setTimeout(warm,95);
    return ()=>{
      if(idle)cancelIdleCallback(id);else clearTimeout(id);
      if(frame?.style.visibility!=='visible')frame?.replaceChildren();
    };
  },[p,b.id,rows,width,height,ready,spread,prefs.flip,prefs.font,prefs.face,prefs.line,prefs.measure,scale]);
  function prepare(dir){
    if(!readyHere||scrolling)return;
    const live=body.current,gap=spread?64:0,stepWidth=live.clientWidth+gap;
    const current=Math.round(live.scrollLeft/stepWidth);
    const count=pages(),dest=current+dir,cross=dest<0||dest>=count;
    if(cross&&(p+dir<0||p+dir>=b.count)){setAuto(false);return}
    const finish=()=>{
      cancelTurn.current=null;
      if(cross)goto(p+dir,dir<0?.99999:0);
      else column(dest);
    };
    const fallback={update(){},settle(commit){if(commit)finish()}};
    if(prefs.flip==='plain'||matchMedia('(prefers-reduced-motion:reduce)').matches)return fallback;
    const next=cross?buffers.current?.querySelector('[data-buffer="'+(p+dir)+'"]'):live;
    if(!next||next.querySelector('.md:empty'))return fallback;
    const copy=primePage(live,fx.current,next.firstElementChild);
    if(!copy)return fallback;
    if(spread){
      const cols=Math.round(2*(copy.scrollWidth+gap)/stepWidth);
      copy.classList.toggle('oddLeaf',cols%2===1&&cols>1);
    }
    copy.scrollLeft=cross?(dir<0?copy.scrollWidth:0):dest*stepWidth;
    const effect=beginTurn(live,fx.current,copy,dir,prefs.flip,bend.current);
    cancelTurn.current=effect.clear;
    return {update:effect.update,follow:effect.follow,settle(commit,tap){effect.settle(commit,finish,tap)}};
  }
  function goto(n,part){
    reposition.current=true;position.current={p:n,part};
    track(index,b.id,n);
    if(n===p)restore();
  }
  function step(dir){
    if(!readyHere)return;
    if(scrolling){
      const el=stage.current;
      el.scrollBy({top:dir*Math.max(50,el.clientHeight-prefs.font*prefs.line*scale),behavior:'smooth'});
      return;
    }
    resetTurn();
    prepare(dir)?.settle(true,true);
  }
  function seek(v){
    const n=clamp(v*b.count,0,b.count-.00001);
    goto(Math.floor(n),n%1);
  }
  latest.current={restore,step,measure,scrolling,status,column};
  useLayoutEffect(()=>{
    const node=body.current;
    const follow=e=>{
      setAuto(false);
      const {left}=e.detail;
      latest.current.column(Math.floor((left-node.getBoundingClientRect().left+node.scrollLeft)/stride()));
    };
    node.addEventListener('narrationColumn',follow);
    return ()=>node.removeEventListener('narrationColumn',follow);
  },[spread]);
  useEffect(()=>{
    const key=e=>{
      if(active!==index||dialog||e.defaultPrevented)return;
      if(e.key==='Escape'&&(menu||auto)){e.preventDefault();e.stopImmediatePropagation();setMenu('');setAuto(false);return}
      if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||panel||e.ctrlKey||e.metaKey)return;
      if(['ArrowRight','ArrowLeft','PageDown','PageUp'].includes(e.key)){
        e.preventDefault();step(['ArrowRight','PageDown'].includes(e.key)?1:-1);
      }else if(e.key==='Enter'&&mobile&&e.target.tagName!=='BUTTON'){e.preventDefault();setMenu(menu?'':'main')}
    };
    window.addEventListener('keydown',key,true);
    return ()=>window.removeEventListener('keydown',key,true);
  });
  useEffect(()=>{
    if(!auto||menu||panel||dialog||selection||active!==index)return;
    let last=performance.now(),acc=0,frame;
    const run=now=>{
      const el=stage.current,s=latest.current;
      if(!el||s.status.end){setAuto(false);return}
      if(!document.hidden)acc+=Math.min(80,now-last)*prefs.speed/1000;
      last=now;
      if(scrolling){const dy=Math.floor(acc);el.scrollTop+=dy;acc-=dy}
      else if(acc>=el.clientHeight){acc=0;s.step(1)}
      frame=requestAnimationFrame(run);
    };
    frame=requestAnimationFrame(run);return ()=>cancelAnimationFrame(frame);
  },[auto,scrolling,prefs.speed,menu,panel,dialog,selection,active,index]);

  useEffect(()=>{
    let timer;
    const changed=()=>{
      clearTimeout(timer);
      timer=setTimeout(()=>{
        const s=getSelection(),text=s?.toString().trim();
        if(!text||!s.rangeCount||!body.current?.contains(s.anchorNode)||!body.current.contains(s.focusNode))return;
        const range=s.getRangeAt(0),r=range.getBoundingClientRect();
        const row=range.startContainer.parentElement.closest('[data-page]');
        select({id:b.id,p:row?+row.dataset.page:p,text:text.slice(0,16000),index,x:clamp(r.left+r.width/2,142,innerWidth-142),y:r.top>67?r.top-52:Math.min(innerHeight-60,r.bottom+5)});
      },230);
    };
    document.addEventListener('selectionchange',changed);
    return ()=>{clearTimeout(timer);document.removeEventListener('selectionchange',changed)};
  },[p,index]);
  function start(e){
    if(e.isPrimary===false){resetTurn();return}
    if(e.button!==0||e.target.closest('a,button,input,.tableBox'))return;
    resetTurn();
    touch.current=dragOrigin(e,stage.current);
    bend.current=touch.current.anchor;
  }
  function drag(e){
    if(scrolling||menu)return;
    pullTurn(touch.current,e,stage.current,dir=>{
      const fx=prepare(dir);
      if(fx)setAuto(false);
      return fx;
    });
  }
  function end(e){
    const a=touch.current;
    if(!a||e.pointerId!==a.id)return;
    touch.current=null;stage.current.classList.remove('pulling');
    const dx=e.clientX-a.x,dy=e.clientY-a.y,now=performance.now();
    if(a.dir){finishPull(a,e);return}
    if(a.vertical||getSelection()?.toString()||now-a.t>650)return;
    if(!scrolling&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.25){step(dx<0?1:-1);return}
    if(Math.hypot(dx,dy)>9)return;
    if(menu){setMenu('');return}
    const x=(e.clientX-a.rect.left)/a.rect.width;
    if(!scrolling&&(x<.3||x>.7)){step(x<.3?-1:1);return}
    if(mobile)setMenu('main');else if(panes.length===1)setQuiet(true);
  }
  function scrollPosition(){
    if(selection)select(null);
    if(scrollFrame.current||!scrolling)return;
    scrollFrame.current=requestAnimationFrame(()=>{scrollFrame.current=0;latest.current.measure()});
  }
  const percentage=(status.progress*100).toFixed(2)+'%';
  const paperStyle={'--readfont':scale*prefs.font+'px','--leading':prefs.line,'--face':'var(--'+prefs.face+')','--leafWidth':w+'px'};
  return <>
    <div className={'leaf '+(scrolling?'continuous':'paged')+(spread?' spread':'')} style={{...paperStyle,filter:android||prefs.systemLight?'none':'brightness('+prefs.brightness+'%)'}}>
      <div className="leafInfo"><span className="cut">{titleAt(b,p)||b.title}</span>{!scrolling&&active===index&&m.ink[p]?.length>0&&<button onClick={controls.draw}><I i="PenTool" n={14}/>查看手写</button>}{m.flags.includes(p)&&<I i="Bookmark" fill="currentColor" n={15}/>}</div>
      <div ref={stage} className="leafStage" tabIndex="0" onScroll={scrollPosition} onPointerDown={start} onPointerMove={drag} onPointerUp={end} onPointerCancel={resetTurn} onLostPointerCapture={e=>{if(e.target===e.currentTarget&&touch.current?.dir)resetTurn()}}
        onWheel={e=>{if(!scrolling&&Math.abs(e.deltaY)>4&&performance.now()>lock.current){lock.current=performance.now()+380;step(Math.sign(e.deltaY))}}}>
        <div className="leafWidth">
          <div ref={body} className="words prose flowBody" onLoadCapture={()=>refresh(i=>i+1)}>
            {visible.map(({p:n,data,error})=><article data-page={n} key={n} className={n===b.count-1?"flowPage finalPage":"flowPage"}>
              {error?<p className="warn">{error}</p>:<TextPage b={b} p={n} data={data} width={w} done={()=>refresh(i=>i+1)}/>}
              {scrolling&&m.ink[n]?.length>0&&<InkLayer p={n} list={m.ink[n]} dark={dark}/>}
            </article>)}
          </div>
          <div className="turnFx" ref={fx} aria-hidden="true"/>
          {!scrolling&&<div hidden ref={buffers} aria-hidden="true">{rows.filter(r=>r.p!==p).map(r=>
            <div key={r.p} data-buffer={r.p}><article>{r.error?<p>{r.error}</p>:<TextPage b={b} p={r.p} width={w} data={r.data} done={()=>{}}/>}</article></div>
          )}</div>}
        </div>
      </div>
      <div className="leafInfo leafBottom"><Clock/>{!scrolling&&<span>{status.col+1} / {status.count}</span>}<span>{percentage}</span></div>
    </div>
    {auto&&<button className="stopAuto" onClick={()=>setAuto(false)}>停止自动阅读</button>}
    {mobile?menu&&<div className={'leafTools '+(dark?'low':'')}><Menu {...{menu,setMenu,controls,seek,auto,setAuto,dark}} progress={status.progress}/></div>:
      <Footer {...{b,item,index,scale,zoom,step}} atStart={status.start} atEnd={status.end}/>}
  </>;
}
