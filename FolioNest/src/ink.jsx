import {useRef,useLayoutEffect,useState,useEffect} from 'preact/hooks';
import {paint,touches,grid,boxFor,boardFrame,W,H,decodePhoto} from './draw.js';
import {android,host,download} from './host.js';
import {I,Icon,useApp} from './view.jsx';
import {regularize} from './geometry.js';
const palette=['auto','#2361bc','#16836b','#cc543c','#ac5691','#e3af36'];
const tools=[['hand','Hand','拖动页面'],['pen','PenTool','钢笔'],['marker','Highlighter','荧光笔'],['erase','Eraser','整笔擦除'],['lasso','Lasso','套索移动'],['line','Minus','直线'],['arrow','ArrowUpRight','箭头'],['rect','Square','矩形'],['circle','Circle','椭圆'],['text','Type','文字']];
export const firstPen={tool:'pen',size:3,color:'auto',stylus:false,stability:1,tip:5,sensitivity:67,layer:1,hold:true,opacity:100,pattern:"solid",nib:"steel"};
export function InkTools({pen,onChange,undo,redo,canUndo,canRedo,clear,close,board,p,style,onPaper,onImage}){
  const [options,set]=useState(false);
  return <div className="sketch"><div className="penLine">
    {tools.map(([k,i,label])=><Icon i={i} label={label} n={17} active={pen.tool===k} onClick={()=>{set(k==='pen'&&k===pen.tool&&!options);onChange({...pen,tool:k})}}/>)}
    <button aria-label="笔色和粗细" title="笔色和粗细" className="icon color" onClick={()=>set(!options)}><span style={{background:pen.color==='auto'?'currentColor':pen.color}}/></button>
    {board&&<Icon i="ImagePlus" label="插入图片" onClick={()=>onImage('picture')}/>}
    <div className="cutline"/>
    <Icon i="Undo2" label="撤销笔迹" disabled={!canUndo} onClick={undo}/>
    <Icon i="Redo2" label="重做笔迹" disabled={!canRedo} onClick={redo}/>
    {board&&<Icon i="Notebook" label="切换当前纸张" onClick={onPaper}/>}
    <Icon i="Trash2" label="清空本页笔迹" onClick={clear}/>
    {!board&&<Icon i="Check" label="结束手写" onClick={close}/>}
  </div>
  {options&&<div className="penSettings">
    <header><button onClick={()=>onChange({...firstPen,stylus:pen.stylus})}>重置</button><b>书写设置</b><Icon label="关闭书写设置" i="X" onClick={()=>set(false)}/></header>
    <Preview pen={pen}/>
    <div className="presets">{[['速记',2,1,5,35],['流畅',3,5,20,60],['书法',6,3,80,95]].map(([name,size,stability,tip,sensitivity])=>
      <button onClick={()=>onChange({...pen,tool:'pen',size,stability,tip,sensitivity})}>{name}</button>)}</div>
    <div className="swatches">{palette.map((color,i)=><button title={['跟随纸色','蓝色','绿色','红色','紫色','金色'][i]} style={{background:color==='auto'?'currentColor':color}} aria-pressed={color===pen.color} onClick={()=>onChange({...pen,color})}/>)}</div>
    <label>当前图层<select value={pen.layer} onChange={e=>onChange({...pen,layer:+e.target.value})}>{[1,2,3].map(i=><option value={i}>图层 {i}</option>)}</select></label>
    <label>仅编辑当前层<input type="checkbox" checked={!!pen.isolate} onChange={e=>onChange({...pen,isolate:e.target.checked})}/></label>
    <label>矩形套索<input type="checkbox" checked={!!pen.box} onChange={e=>onChange({...pen,box:e.target.checked})}/></label>
    <label>停笔规整<input type="checkbox" checked={pen.hold} onChange={e=>onChange({...pen,hold:e.target.checked})}/></label>
    <label>仅擦荧光笔<input type="checkbox" checked={!!pen.markerOnly} onChange={e=>onChange({...pen,markerOnly:e.target.checked})}/></label>
    <label>自定义笔色<input type="color" value={pen.color==='auto'?'#24403b':pen.color} onInput={e=>onChange({...pen,color:e.target.value})}/></label>
    {[['nib','笔尖',{steel:'钢笔',ball:'圆珠笔',pencil:'铅笔'}],['pattern','直线样式',{solid:'实线',dash:'虚线',wave:'波浪线',double:'双线'}]].map(([k,title,opts])=><label>{title}<select value={pen[k]} onChange={e=>onChange({...pen,[k]:e.target.value})}>{Object.entries(opts).map(([v,n])=><option value={v}>{n}</option>)}</select></label>)}
    {[['opacity','不透明度',5,100],['size','笔画粗细',1,11],['stability','稳定性',0,10],['tip','笔头尖度',0,100],['sensitivity','压力灵敏度',0,100]].map(([k,title,min,max])=>
      <label>{title}<span>{pen[k]}{max===100?'%':''}</span><input aria-label={title} type="range" min={min} max={max} value={pen[k]} onInput={e=>onChange({...pen,[k]:+e.target.value})}/></label>)}
    <label>只用笔写<input type="checkbox" checked={pen.stylus} onChange={e=>onChange({...pen,stylus:e.target.checked})}/></label>
  </div>}
  </div>
}
function Preview({pen}){
  const ref=useRef();
  useLayoutEffect(()=>{
    const g=ref.current.getContext('2d');g.clearRect(0,0,760,180);
    const points=Array.from({length:80},(_,i)=>[.06+i/90,.5-.29*Math.sin(i/12.55),.5+.45*Math.sin(i/21-.6)]);
    paint(g,{...pen,points,pressure:true,tool:'pen',size:pen.size*2.5},760,180,document.documentElement.classList.contains('night')?'dark':'light');
  },[pen]);
  return <canvas ref={ref} width="760" height="180"/>;
}

export function Plane({id,p,list,pen,onCommit,dark,sheet,controls,onScale}){
  const {run,say}=useApp();
  const insert=useRef();
  const key='folioView:'+id+':'+p;
  const [view,change]=useState(()=>{
    try{const a=JSON.parse(localStorage.getItem(key));if([a.x,a.y,a.s].every(Number.isFinite)&&a.s>0)return a}catch{}
    return {x:0,y:0,s:1};
  });
  const el=useRef(),points=useRef(new Map()),cancel=useRef(),moving=useRef(false);
  insert.current=(photo,ratio)=>{
    if(!el.current)return;
    const {clientWidth:w,clientHeight:h}=el.current;
    const sw=Math.min(w*.6,h*.55*ratio,580),sh=sw/ratio;
    const pt=sign=>[((w+sign*sw)/2-view.x)/view.s/W,((h+sign*sh)/2-view.y)/view.s/H,.5];
    onCommit([...list,{tool:'photo',layer:pen.layer,points:[pt(-1),pt(1)],size:1,color:'auto',photo}]);
  };
  async function image(action){
    let src;
    if(android)src=(await host(action)).photo;
    else{
      const input=document.createElement('input');input.type='file';input.accept='image/*';
      if(action==='camera')input.setAttribute('capture','environment');
      const file=await new Promise(resolve=>{input.onchange=()=>resolve(input.files[0]);input.oncancel=()=>resolve();input.click()});
      if(!file)return;
      if(file.size>32*1024*1024)throw Error('请选择小于 32 MB 的图片。');
      src=URL.createObjectURL(file);
    }
    if(!src)return;
    try{
      const img=new Image();img.src=src;await img.decode();
      const canvas=document.createElement('canvas'),k=Math.min(1,1440/Math.max(img.width,img.height));
      canvas.width=Math.max(1,Math.round(img.width*k));canvas.height=Math.max(1,Math.round(img.height*k));
      const g=canvas.getContext('2d');g.fillStyle='white';g.fillRect(0,0,canvas.width,canvas.height);
      g.drawImage(img,0,0,canvas.width,canvas.height);
      const data=canvas.toDataURL('image/jpeg',.83);
      if(data.length>2500000)throw Error('图片过大，请选择较小的图片。');
      insert.current(data,img.width/img.height);
    }finally{if(!android)URL.revokeObjectURL(src)}
  }
  async function screenshot(){
    const source=el.current.querySelector('canvas'),out=document.createElement('canvas');
    out.width=source.width;out.height=source.height;
    const g=out.getContext('2d');g.fillStyle=getComputedStyle(el.current).backgroundColor;
    g.fillRect(0,0,out.width,out.height);g.drawImage(source,0,0);
    const blob=await new Promise(ok=>out.toBlob(ok));
    if(blob&&await download(blob,'白板截图-'+Date.now()+'.png'))say('已导出当前白板视图');
  }
  const apply=v=>{change(v);onScale(v.s)};
  const zoom=(s,x,y,dx=0,dy=0)=>{
    const k=Math.max(.02,Math.min(12,s))/view.s;
    apply({s:k*view.s,x:x+(view.x-x)*k+dx,y:y+(view.y-y)*k+dy});
  };
  useLayoutEffect(()=>{
    onScale(view.s);
    controls.current=(action)=>{
      const {clientWidth:w,clientHeight:h}=el.current;
      if(action==='picture'||action==='camera')return run(()=>image(action));
      if(action==='capture')return run(screenshot);
      if(action==='fit'){
        const frame=boardFrame(list,w,Math.max(40,h-72));apply({...frame,y:frame.y+72});
      }
      else if(action==='home')apply({x:0,y:0,s:1});
      else zoom(view.s*action,w/2,h/2);
    };
    const wheel=e=>{
      e.preventDefault();
      if(e.ctrlKey||e.metaKey){
        const box=el.current.getBoundingClientRect();
        zoom(view.s*Math.exp(-e.deltaY*.002),e.clientX-box.left,e.clientY-box.top);
      }else apply({...view,x:view.x-(e.shiftKey?e.deltaY:e.deltaX),y:view.y-(e.shiftKey?0:e.deltaY)});
    };
    const node=el.current;node.addEventListener('wheel',wheel,{passive:false});
    return ()=>node.removeEventListener('wheel',wheel);
  });
  useEffect(()=>{
    const save=()=>{try{localStorage.setItem(key,JSON.stringify(view))}catch{}};
    const timer=setTimeout(save,200);
    return ()=>{clearTimeout(timer);save()};
  },[view,key]);
  function down(e){
    const ptr=points.current;
    ptr.set(e.pointerId,[e.clientX,e.clientY]);
    e.target.setPointerCapture(e.pointerId);
    if(ptr.size>1||pen.tool==='hand'||e.button===1||pen.stylus&&e.pointerType==='touch'){
      moving.current=true;cancel.current?.();e.stopPropagation();
    }
  }
  function center(){
    const [a,b=a]=points.current.values(),r=el.current.getBoundingClientRect();
    return [(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top,Math.hypot(a[0]-b[0],a[1]-b[1])||1];
  }
  function move(e){
    if(!points.current.has(e.pointerId))return;
    const [x,y,d]=center();
    points.current.set(e.pointerId,[e.clientX,e.clientY]);
    if(!moving.current)return;
    const [u,v,f]=center();
    zoom(view.s*f/d,x,y,u-x,v-y);e.stopPropagation();
  }
  function up(e){
    points.current.delete(e.pointerId);
    if(!points.current.size)moving.current=false;
  }
  return <article className={'paperContent boardPaper '+sheet} ref={el}
    style={{touchAction:'none',cursor:pen.tool==='hand'?'grab':'crosshair'}}
    onPointerDownCapture={down} onPointerMoveCapture={move} onPointerUpCapture={up} onPointerCancelCapture={up} onLostPointerCapture={up}>
    <InkLayer {...{list,pen,onCommit,dark,p,view,sheet,cancel}}/>
  </article>
}
export function InkLayer({list,pen,onCommit,dark,p,view,sheet,cancel}){
  const stable=useRef(),live=useRef(),drag=useRef(null),raf=useRef(0);
  const [loaded,redraw]=useState(0);
  useEffect(()=>{
    let live=true;
    const photos=list.filter(a=>a.tool==='photo');
    if(photos.length)Promise.allSettled(photos.map(decodePhoto)).then(()=>{if(live)redraw(v=>v+1)});
    return ()=>{live=false};
  },[list]);
  const selection=useRef(),{dialogFor,say}=useApp(),theme=dark?'dark':'light';
  const draw=(el,actions)=>{
    if(!el)return;
    const g=el.getContext('2d');g.clearRect(0,0,el.width,el.height);
    if(!view){for(const a of actions)paint(g,a,el.width,el.height,theme);return}
    const w=el.clientWidth,h=el.clientHeight,{x,y,s}=view;
    if(!w||!h)return;
    g.save();g.scale(el.width/w,el.height/h);
    if(el===stable.current)grid(g,sheet,w,h,view,dark);
    g.translate(x,y);g.scale(s,s);
    for(const a of actions){
      if(el===stable.current){
        const [l,t,r,b]=boxFor(a);
        if(l*s+x>w||t*s+y>h||r*s+x<0||b*s+y<0)continue;
      }
      paint(g,a,W,H,theme);
    }
    g.restore();
  };
  useLayoutEffect(()=>{
    const resize=()=>{
      const rect=stable.current?.parentElement?.getBoundingClientRect();if(!rect?.width||!rect.height)return;
      const ratio=Math.min(2.6,window.devicePixelRatio||1,Math.sqrt(6200000/(rect.height*rect.width)),14500/rect.height);
      for(const c of [stable.current,live.current]){
        if(c.width!==Math.floor(rect.width*ratio))c.width=rect.width*ratio;
        if(c.height!==Math.floor(rect.height*ratio))c.height=rect.height*ratio;
      }
      draw(stable.current,list);
    };
    const ro=new ResizeObserver(resize);ro.observe(stable.current.parentElement);resize();
    return ()=>{ro.disconnect();cancelAnimationFrame(raf.current)};
  },[p,list,dark,view,sheet,loaded]);
  useLayoutEffect(()=>()=>{clearTimeout(drag.current?.timer);drag.current=null},[p]);
  const point=(e,box)=>view?[(e.clientX-box.left-view.x)/(W*view.s),(e.clientY-box.top-view.y)/(H*view.s),e.pressure||.5]:[Math.min(1,Math.max(0,(e.clientX-box.left)/box.width)),Math.min(1,Math.max(0,(e.clientY-box.top)/box.height)),e.pressure||.5];
  useLayoutEffect(()=>{selection.current=null;draw(live.current,[])},[list,p,pen?.tool,pen?.layer,pen?.isolate,view]);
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
    if(stroke.tool==='lasso'){
      if(selection.current?.inside(xy))drag.current.group=selection.current.group;
      selection.current=null;draw(live.current,[]);
    }
    move(e);
  }
  function move(e){
    const d=drag.current;if(!d||e.pointerId!==d.id)return;
    if(d.fixed)return;
    const {rect,stroke}=d;
    const co=e.getCoalescedEvents?.(),points=co?.length?co:[e];
    for(const raw of points){
      const [x,y,f]=point(raw,rect),prev=stroke.points.at(-1);
      if(stroke.tool==='erase'){
        const w=view?W:rect.width,h=view?H:rect.height;
        d.filtered=d.filtered.filter(a=>(stroke.isolate&&(a.layer||1)!==stroke.layer)||(stroke.markerOnly&&a.tool!=="marker")||!touches(a,x*w,y*h,w,h,9/(view?.s||1)));continue;
      }
      if(Math.hypot((prev[0]-x)*(view?W*view.s:rect.width),(prev[1]-y)*(view?H*view.s:rect.height))<.65)continue;
      const coords=[+x.toFixed(5),+y.toFixed(5),+f.toFixed(3)];
      if(stroke.tool==='lasso'){
        const [u,v]=stroke.points[0];
        if(d.group){
          const clamp=n=>view?n:Math.min(1,Math.max(0,n));
          d.filtered=list.map(a=>!d.group.has(a)?a:{...a,points:a.points.map(([i,j,f])=>[clamp(i+x-u),clamp(j+y-v),f])});
        }else if(stroke.box)stroke.points=[[u,v],[x,v],[x,y],[u,y],[u,v]];
        else stroke.points.push(coords);
      }else if(['pen','marker'].includes(stroke.tool)){
        const k=raw.type==='pointerup'?1:1/(1+stroke.stability*.28);
        stroke.points.push(coords.map((v,i)=>i===2?v:+(prev[i]+k*(v-prev[i])).toFixed(6)));
      }
      else stroke.points[1]=coords;
    }
    if(stroke.hold&&['pen','marker'].includes(stroke.tool)&&stroke.points.length>1&&
       (!d.anchor||Math.hypot(e.clientX-d.anchor[0],e.clientY-d.anchor[1])>3)){
      clearTimeout(d.timer);d.anchor=[e.clientX,e.clientY];
      d.timer=setTimeout(()=>{
        if(d===drag.current&&regularize(stroke,view?W*view.s:rect.width,view?H*view.s:rect.height)){
          d.fixed=true;draw(live.current,[stroke]);
        }
      },460);
    }
    if(!raf.current)raf.current=requestAnimationFrame(()=>{
      raf.current=0;
      if(d!==drag.current)return;
      if(stroke.tool==='erase'||d.group)draw(stable.current,d.filtered);
      else draw(live.current,[stroke]);
    });
  }
  function finish(e,cancelled=false){
    const d=drag.current;if(!d||d.id!==e.pointerId)return;
    if(!cancelled)move(e);clearTimeout(d.timer);
    cancelAnimationFrame(raf.current);raf.current=0;drag.current=null;
    draw(live.current,[]);
    if(cancelled){draw(stable.current,list);return}
    if(d.stroke.tool==='lasso'){
      if(d.group){onCommit(d.filtered);return}
      const pts=d.stroke.points;
      if(pts.length<3)return;
      function inside([x,y]){
        let odd=false;
        for(let i=0,j=pts.length-1;i<pts.length;j=i++){
          const [a,b]=pts[i],[c,f]=pts[j];
          if((b>y)!==(f>y)&&x<(c-a)*(y-b)/(f-b)+a)odd=!odd;
        }
        return odd;
      }
      const group=new Set(list.filter(a=>(!pen.isolate||(a.layer||1)===pen.layer)&&a.points.some(inside)));
      if(group.size){
        selection.current={group,inside};draw(live.current,[d.stroke]);say('已选 '+group.size+' 项，在选区内拖动');
      }else say('没有选中笔迹');
      return;
    }
    onCommit(d.stroke.tool==='erase'?d.filtered:[...list,d.stroke]);
  }
  if(cancel)cancel.current=()=>{if(drag.current)finish({pointerId:drag.current.id},true)};
  return <>
    <canvas aria-hidden="true" className="inkLayer" ref={stable}/>
    <canvas ref={live} aria-label="手写区域" className={'inkLayer liveInk '+(pen&&pen.tool!=='hand'?'writing':'')}
      style={{touchAction:!view&&pen?.stylus?'pan-x pan-y':'none'}}
      onPointerDown={start} onPointerMove={move} onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)} onContextMenu={e=>e.preventDefault()}/>
  </>
}
