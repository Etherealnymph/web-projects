import {useEffect,useLayoutEffect,useRef,useState} from 'preact/hooks';
import {PageContent} from './surface.jsx';
import {readPage} from './db.js';
import {InkLayer} from './ink.jsx';
import {baseLayers} from './stationery.js';
import {beginTurn,dragOrigin,pullTurn,finishPull} from './turn.js';

// The active sheet and at most one neighbor per direction have stable keys.
// A completed swipe promotes the cached canvas without copying it. Neighbors
// are aria-hidden, non-interactive and never affect the document's scroll size.
function Sheet({b,n,active,data,problem,w,page,rendered,ink,layers,shade,hideTape}){
  const cached=useRef(),started=useRef(false);
  const [prepared,setPrepared]=useState(null),[serial,painted]=useState(0);
  if(active){started.current=true;if(data)cached.current=data}
  const content=data||cached.current||prepared;
  useEffect(()=>{
    if(active||content)return;
    let alive=true;
    const id=setTimeout(()=>{
      readPage(b.id,n).then(result=>{if(alive)setPrepared(result)}).catch(()=>{});
    },65);
    return ()=>{alive=false;clearTimeout(id)};
  },[active,n,content]);
  useEffect(()=>{
    if(active&&serial)rendered(a=>a+1);
  },[active,serial]);
  const done=()=>painted(a=>a+1);
  // Bound each speculative preview on high-DPI screens. A promoted preview
  // remains visible until its full-resolution replacement is ready.
  const draft=!started.current&&w*Math.min(2.5,devicePixelRatio||1)>1250;
  return <article className={'paperContent fixed '+(active?'activeSheet':'waitingSheet')}
    data-leaf={n} aria-hidden={!active||undefined} style={{width:w+'px'}}>
    <div className={active?'words':'leafCopy'} ref={active?page:null}>
      {problem?<p className="warn">{problem}</p>:<PageContent {...{b,p:n,data:content,width:w,done,draft}}/>}
    </div>
    {content&&ink?.length>0&&<InkLayer list={ink} pen={null} dark={shade} p={n} layers={layers||baseLayers} hideTape={hideTape}/>}
  </article>;
}

export function FixedPages({b,p,index,w,data,error,page,rendered,m,shade,hideTape,scroll,kind,turn}){
  const holder=useRef(),drag=useRef(),anim=useRef();
  function cancel(){
    drag.current=null;
    anim.current?.clear();anim.current=null;
    holder.current?.classList.remove('pulling');
  }
  useLayoutEffect(()=>{
    const panel=scroll.current;
    panel.classList.add('fixedTurn');
    window.addEventListener('blur',cancel);
    return ()=>{
      cancel();panel.classList.remove('fixedTurn');window.removeEventListener('blur',cancel);
    };
  },[p,b.id,w,kind]);
  function start(e){
    cancel();
    if(e.isPrimary===false||e.pointerType==='mouse'||e.button!==0||
       e.target.closest('a,button,input,textarea,.tableBox')||getSelection()?.toString())return;
    drag.current=dragOrigin(e,scroll.current);
  }
  function move(e){
    pullTurn(drag.current,e,holder.current,(dir,anchor)=>{
      const live=holder.current.querySelector('.activeSheet');
      const dest=holder.current.querySelector('[data-leaf="'+(p+dir)+'"]');
      if(!dest||!live||live.offsetHeight<=1)return;
      const fx=beginTurn(live,dest,null,dir,kind,anchor);
      anim.current=fx;
      return {update:fx.update,follow:fx.follow,settle(commit){
        fx.settle(commit,()=>{anim.current=null;turn(index,p+dir)});
      }};
    });
  }
  function end(e){
    const a=drag.current;
    if(!a||a.id!==e.pointerId)return;
    drag.current=null;holder.current.classList.remove('pulling');
    if(a.dir)finishPull(a,e);
    else if(!a.vertical&&!getSelection()?.toString()){
      const dx=e.clientX-a.x;
      if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(e.clientY-a.y)*1.4)
        turn(index,p+(dx<0?1:-1));
    }
  }
  return <div className="pageCenter fixedDeck" style={{minWidth:w+'px'}} ref={holder}
    onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel}
    onLostPointerCapture={e=>{if(e.target===e.currentTarget&&drag.current?.dir)cancel()}}>
    {[p-1,p,p+1].filter(n=>n>=0&&n<b.count).map(n=>
      <Sheet key={b.id+':'+n} {...{b,n,w,page,rendered,shade,hideTape}} active={n===p}
        data={n===p?data:null} problem={n===p?error:''} ink={m.ink[n]} layers={m.layers?.[n]}/>
    )}
  </div>;
}

