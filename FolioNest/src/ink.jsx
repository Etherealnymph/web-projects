import {useRef,useLayoutEffect,useState,useEffect} from 'preact/hooks';
import {paint,touches} from './draw.js';
import {I,Icon,useApp} from './view.jsx';
const palette=['auto','#2361bc','#16836b','#cc543c','#ac5691','#e3af36'];
const tools=[['hand','Hand','拖动页面'],['pen','PenTool','钢笔'],['marker','Highlighter','荧光笔'],['erase','Eraser','整笔擦除'],['line','Minus','直线'],['arrow','ArrowUpRight','箭头'],['rect','Square','矩形'],['circle','Circle','椭圆'],['text','Type','文字']];
export const firstPen={tool:'pen',size:3,color:'auto',stylus:false};
export function InkTools({pen,onChange,undo,redo,canUndo,canRedo,clear,close,board,p,style,onPaper}){
  const [options,set]=useState(false);
  return <div className="sketch"><div className="penLine">
    {tools.map(([k,i,label])=><Icon i={i} label={label} n={17} active={pen.tool===k} onClick={()=>onChange({...pen,tool:k})}/>)}
    <button aria-label="笔色和粗细" title="笔色和粗细" className="icon color" onClick={()=>set(!options)}><span style={{background:pen.color==='auto'?'currentColor':pen.color}}/></button>
    <div className="cutline"/>
    <Icon i="Undo2" label="撤销笔迹" disabled={!canUndo} onClick={undo}/>
    <Icon i="Redo2" label="重做笔迹" disabled={!canRedo} onClick={redo}/>
    {board&&<Icon i="Notebook" label="切换当前纸张" onClick={onPaper}/>}
    <Icon i="Trash2" label="清空本页笔迹" onClick={clear}/>
    {!board&&<Icon i="Check" label="结束手写" onClick={close}/>}
  </div>
  {options&&<div className="penLine options">
    <div className="swatches">{palette.map((color,i)=><button title={['跟随纸色','蓝色','绿色','红色','紫色','金色'][i]} style={{background:color==='auto'?'currentColor':color}} aria-pressed={color===pen.color} onClick={()=>onChange({...pen,color})}/>)}</div>
    <input aria-label="笔画粗细" type="range" min="1" max="11" value={pen.size} onInput={e=>onChange({...pen,size:+e.target.value})}/>
    <small>{pen.size}</small>
    <label><input type="checkbox" checked={pen.stylus} onChange={e=>onChange({...pen,stylus:e.target.checked})}/>只用笔写</label>
  </div>}
  </div>
}
export function InkLayer({list,pen,onCommit,dark,p}){
  const stable=useRef(),live=useRef(),drag=useRef(null),raf=useRef(0);
  const {dialogFor}=useApp(),theme=dark?'dark':'light';
  const draw=(el,actions)=>{
    if(!el)return;
    const g=el.getContext('2d');g.clearRect(0,0,el.width,el.height);
    for(const a of actions)paint(g,a,el.width,el.height,theme);
  };
  useLayoutEffect(()=>{
    const resize=()=>{
      const rect=stable.current?.parentElement?.getBoundingClientRect();if(!rect?.width||!rect.height)return;
      const ratio=Math.min(2.6,window.devicePixelRatio||1,Math.sqrt(6200000/(rect.height*rect.width)),14500/rect.height);
      for(const c of [stable.current,live.current]){c.width=rect.width*ratio;c.height=rect.height*ratio}
      draw(stable.current,list);
    };
    const ro=new ResizeObserver(resize);ro.observe(stable.current.parentElement);resize();
    return ()=>{ro.disconnect();cancelAnimationFrame(raf.current)};
  },[p,list,dark]);
  const point=(e,box)=>[Math.min(1,Math.max(0,(e.clientX-box.left)/box.width)),Math.min(1,Math.max(0,(e.clientY-box.top)/box.height)),e.pressure||.5];
  function start(e){
    if(!pen||pen.tool==='hand'||drag.current||pen.stylus&&e.pointerType==='touch')return;
    if(e.button!==0&&e.button!==5)return;
    e.preventDefault();
    const rect=e.currentTarget.getBoundingClientRect(),xy=point(e,rect);
    const stroke={...pen,tool:e.button===5?'erase':pen.tool,points:[xy],pressure:e.pointerType==='pen'};
    if(stroke.tool==='text'){
      dialogFor('label',{apply:text=>onCommit([...list,{...stroke,text}])});return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current={id:e.pointerId,stroke,rect,filtered:list};
    move(e);
  }
  function move(e){
    const d=drag.current;if(!d||e.pointerId!==d.id)return;
    const {rect,stroke}=d;
    const co=e.getCoalescedEvents?.(),points=co?.length?co:[e];
    for(const raw of points){
      const [x,y,f]=point(raw,rect),prev=stroke.points.at(-1);
      if(stroke.tool==='erase'){
        d.filtered=d.filtered.filter(a=>!touches(a,x*rect.width,y*rect.height,rect.width,rect.height));continue;
      }
      if(Math.hypot((prev[0]-x)*rect.width,(prev[1]-y)*rect.height)<.65)continue;
      const coords=[+x.toFixed(5),+y.toFixed(5),+f.toFixed(3)];
      if(['pen','marker'].includes(stroke.tool))stroke.points.push(coords);
      else stroke.points[1]=coords;
    }
    if(!raf.current)raf.current=requestAnimationFrame(()=>{
      raf.current=0;
      if(d!==drag.current)return;
      if(stroke.tool==='erase')draw(stable.current,d.filtered);
      else draw(live.current,[stroke]);
    });
  }
  function finish(e,cancelled=false){
    const d=drag.current;if(!d||d.id!==e.pointerId)return;
    if(!cancelled)move(e);
    cancelAnimationFrame(raf.current);raf.current=0;drag.current=null;
    draw(live.current,[]);
    if(cancelled){draw(stable.current,list);return}
    onCommit(d.stroke.tool==='erase'?d.filtered:[...list,d.stroke]);
  }
  return <>
    <canvas aria-hidden="true" className="inkLayer" ref={stable}/>
    <canvas ref={live} aria-label="手写区域" className={'inkLayer liveInk '+(pen&&pen.tool!=='hand'?'writing':'')}
      style={{touchAction:pen?.stylus?'pan-x pan-y':'none'}}
      onPointerDown={start} onPointerMove={move} onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)} onContextMenu={e=>e.preventDefault()}/>
  </>
}
