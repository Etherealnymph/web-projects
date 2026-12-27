import {useRef,useLayoutEffect,useState,useEffect} from 'preact/hooks';
import {paint,touches,grid,boxFor,boardFrame,W,H,decodePhoto} from './draw.js';
import {android,host,download} from './host.js';
import {useApp} from './view.jsx';
import {regularize} from './geometry.js';
import {cutStroke,hidden,filterInk,sheetFrame} from './stationery.js';
export {InkTools,firstPen} from './pen-tools.jsx';

export function Plane({id,p,list,pen,onCommit,dark,sheet,controls,onScale,recipe,layers,hideTape}){
  const {run,say}=useApp();
  const insert=useRef();
  const key='folioView:'+id+':'+p;
  const init=useRef(true);
  const [view,change]=useState(()=>{
    try{const a=JSON.parse(localStorage.getItem(key));if([a.x,a.y,a.s].every(Number.isFinite)&&a.s>0){init.current=false;return a}}catch{}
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
  const latest=useRef(view),paintFrame=useRef(0),dirty=useRef(false);
  function saveView(){
    if(!dirty.current)return;
    dirty.current=false;
    try{localStorage.setItem(key,JSON.stringify(latest.current))}catch{}
  }
  const apply=v=>{
    latest.current=v;dirty.current=true;
    if(!paintFrame.current)paintFrame.current=requestAnimationFrame(()=>{
      paintFrame.current=0;change(latest.current);onScale(latest.current.s);
    });
  };
  useLayoutEffect(()=>{
    const node=el.current;
    if(init.current){
      const start=sheetFrame(recipe,node.clientWidth,node.clientHeight,62);
      if(start)apply(start);
    }
    init.current=true;
    const save=()=>saveView();
    window.addEventListener('pagehide',save);
    return ()=>{window.removeEventListener('pagehide',save);cancelAnimationFrame(paintFrame.current);paintFrame.current=0;save()};
  },[key,recipe?.format]);
  useEffect(()=>{const timer=setTimeout(saveView,350);return ()=>clearTimeout(timer)},[view,key]);

  const zoom=(s,x,y,dx=0,dy=0)=>{
    const v=latest.current,k=Math.max(.02,Math.min(12,s))/v.s;
    apply({s:k*v.s,x:x+(v.x-x)*k+dx,y:y+(v.y-y)*k+dy});
  };
  useLayoutEffect(()=>{
    onScale(view.s);
    controls.current=(action)=>{
      const {clientWidth:w,clientHeight:h}=el.current;
      if(action==='picture'||action==='camera')return run(()=>image(action));
      if(action==='capture')return run(screenshot);
      if(action==='fit'){
        const frame=boardFrame(list.filter(a=>!hidden(layers,a)),w,Math.max(40,h-72));apply({...frame,y:frame.y+72});
      }
      else if(action==='home')apply(sheetFrame(recipe,w,h,62)||{x:0,y:0,s:1});
      else zoom(latest.current.s*action,w/2,h/2);
    };
    const wheel=e=>{
      e.preventDefault();
      if(e.ctrlKey||e.metaKey){
        const box=el.current.getBoundingClientRect();
        zoom(latest.current.s*Math.exp(-e.deltaY*.002),e.clientX-box.left,e.clientY-box.top);
      }else {const v=latest.current;apply({...v,x:v.x-(e.shiftKey?e.deltaY:e.deltaX),y:v.y-(e.shiftKey?0:e.deltaY)})}
    };
    const node=el.current;node.addEventListener('wheel',wheel,{passive:false});
    return ()=>node.removeEventListener('wheel',wheel);
  });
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
    zoom(latest.current.s*f/d,x,y,u-x,v-y);e.stopPropagation();
  }
  function up(e){
    points.current.delete(e.pointerId);
    if(!points.current.size)moving.current=false;
  }
  return <article className={'paperContent boardPaper '+sheet} ref={el}
    style={{backgroundColor:recipe?.background!=='auto'?recipe?.background:undefined,touchAction:'none',cursor:pen.tool==='hand'?'grab':'crosshair'}}
    onPointerDownCapture={down} onPointerMoveCapture={move} onPointerUpCapture={up} onPointerCancelCapture={up} onLostPointerCapture={up}>
    <InkLayer {...{list,pen,onCommit,dark,p,view,sheet,cancel,recipe,layers,hideTape}}/>
  </article>
}
export function InkLayer({list,pen,onCommit,dark,p,view,sheet,cancel,recipe,layers,hideTape}){
  const stable=useRef(),live=useRef(),drag=useRef(null),raf=useRef(0);
  const [loaded,redraw]=useState(0),laser=useRef(0);
  useEffect(()=>{
    let live=true;
    const photos=list.filter(a=>a.tool==='photo');
    if(photos.length)Promise.allSettled(photos.map(decodePhoto)).then(()=>{if(live)redraw(v=>v+1)});
    return ()=>{live=false};
  },[list]);
  const selection=useRef(),{dialogFor,say}=useApp(),theme=dark?'dark':'light';
  const shown=a=>!hidden(layers,a)&&!(hideTape&&a.tool==='tape');
  const draw=(el,actions,append=false)=>{
    if(!el)return;
    const g=el.getContext('2d');if(!append)g.clearRect(0,0,el.width,el.height);
    if(!view){for(const a of actions)if(shown(a))paint(g,a,el.width,el.height,theme);return}
    const w=el.clientWidth,h=el.clientHeight,{x,y,s}=view;
    if(!w||!h)return;
    g.save();g.scale(el.width/w,el.height/h);
    if(!append&&el===stable.current)grid(g,sheet,w,h,view,dark,recipe);
    g.translate(x,y);g.scale(s,s);
    for(const a of actions){
      if(!shown(a))continue;
      if(el===stable.current){
        const [l,t,r,b]=boxFor(a);
        if(l*s+x>w||t*s+y>h||r*s+x<0||b*s+y<0)continue;
      }
      paint(g,a,W,H,theme);
    }
    g.restore();
  };
  const redrawPage=useRef(),last=useRef({});
  redrawPage.current=()=>{
    const rect=stable.current?.parentElement?.getBoundingClientRect();if(!rect?.width||!rect.height)return;
    const ratio=Math.min(2.6,window.devicePixelRatio||1,Math.sqrt(6200000/(rect.height*rect.width)),14500/rect.height);
    let resized=false;
    for(const c of [stable.current,live.current]){
      if(c.width!==Math.floor(rect.width*ratio)){c.width=rect.width*ratio;resized=true}
      if(c.height!==Math.floor(rect.height*ratio)){c.height=rect.height*ratio;resized=true}
    }
    const old=last.current;
    const same=!resized&&old.p===p&&old.dark===dark&&old.view===view&&old.sheet===sheet&&
      old.recipe===recipe&&old.layers===layers&&old.loaded===loaded&&old.hideTape===hideTape;
    if(same&&old.list===list)return;
    const append=same&&old.list&&list.length===old.list.length+1&&old.list.every((a,i)=>list[i]===a);
    draw(stable.current,append?[list.at(-1)]:list,append);
    last.current={p,list,dark,view,sheet,recipe,layers,loaded,hideTape};
  };
  useLayoutEffect(()=>{
    const ro=new ResizeObserver(()=>redrawPage.current());
    ro.observe(stable.current.parentElement);
    return ()=>{ro.disconnect();cancelAnimationFrame(raf.current);clearTimeout(laser.current)};
  },[]);
  useLayoutEffect(()=>{redrawPage.current()},[p,list,dark,view,sheet,recipe,layers,loaded,hideTape]);
  useLayoutEffect(()=>()=>{clearTimeout(drag.current?.timer);drag.current=null},[p]);
  const point=(e,box)=>view?[(e.clientX-box.left-view.x)/(W*view.s),(e.clientY-box.top-view.y)/(H*view.s),e.pressure||.5]:[Math.min(1,Math.max(0,(e.clientX-box.left)/box.width)),Math.min(1,Math.max(0,(e.clientY-box.top)/box.height)),e.pressure||.5];
  useLayoutEffect(()=>{selection.current=null;draw(live.current,[])},[list,p,pen?.tool,pen?.layer,pen?.isolate,pen?.include,view,layers,hideTape]);
  function start(e){
    if(!pen||pen.tool==='hand'||drag.current||pen.stylus&&e.pointerType==='touch')return;
    if(e.button!==0&&e.button!==5)return;
    e.preventDefault();
    clearTimeout(laser.current);
    if(!['erase','lasso','laser'].includes(pen.tool)&&hidden(layers,pen)){say('当前图层已隐藏，请在图层菜单中显示后再写入。');return}
    if(pen.tool==='tape'&&hideTape){say('请先在胶带选项中选择「遮住答案」。');return}
    const rect=e.currentTarget.getBoundingClientRect(),xy=point(e,rect);
    const stroke={...pen,tool:e.button===5?'erase':pen.tool,points:[xy],pressure:e.pointerType==='pen'};
    if(stroke.tool==='stamp'){onCommit([...list,stroke]);return}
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
        const size=(stroke.eraseRadius||11)*(stroke.forceErase&&stroke.pressure?Math.max(.35,f*1.8):1)/(view?.s||1);
        const u=prev[0]*w,v=prev[1]*h,X=x*w-u,Y=y*h-v,steps=Math.min(256,Math.max(1,Math.ceil(Math.hypot(X,Y)/size)));
        for(let j=1;j<=steps;j++){
          const px=u+X*j/steps,py=v+Y*j/steps;
          d.filtered=d.filtered.flatMap(a=>{
            if(!shown(a)||(stroke.isolate&&(a.layer||1)!==stroke.layer)||(stroke.markerOnly&&a.tool!=='marker'))return [a];
            if(view){const [l,t,r,b]=boxFor(a);if(px+size<l||px-size>r||py+size<t||py-size>b)return [a]}
            if(!touches(a,px,py,w,h,size))return [a];
            return stroke.precise?cutStroke(a,px,py,w,h,size):[];
          });
        }
        stroke.points[0]=[x,y,f];d.radius=size;continue;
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
      }else if(stroke.tool==='laser'){
        stroke.points.push(coords);if(stroke.points.length>36)stroke.points.shift();
      }else if(['pen','marker'].includes(stroke.tool)){
        const k=raw.type==='pointerup'?1:1/(1+stroke.stability*.28);
        stroke.points.push(coords.map((v,i)=>i===2?v:+(prev[i]+k*(v-prev[i])).toFixed(6)));
      }
      else{
        if(stroke.horizontal&&['line','arrow'].includes(stroke.tool))coords[1]=stroke.points[0][1];
        stroke.points[1]=coords;
      }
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
      if(stroke.tool==='erase'||d.group){
        draw(stable.current,d.filtered);
        if(stroke.tool==='erase'){
          const el=live.current,g=el.getContext('2d'),[tx,ty]=stroke.points[0],k=el.width/rect.width;
          g.clearRect(0,0,el.width,el.height);g.save();g.scale(k,k);g.strokeStyle='#478579';g.fillStyle='#55988424';
          g.beginPath();g.arc(view?tx*W*view.s+view.x:tx*rect.width,view?ty*H*view.s+view.y:ty*rect.height,d.radius*(view?.s||1),0,Math.PI*2);g.fill();g.stroke();g.restore();
        }
      }
      else draw(live.current,[stroke]);
    });
  }
  function finish(e,cancelled=false){
    const d=drag.current;if(!d||d.id!==e.pointerId)return;
    if(!cancelled)move(e);clearTimeout(d.timer);
    cancelAnimationFrame(raf.current);raf.current=0;drag.current=null;
    if(!cancelled&&d.stroke.tool==='laser'){
      draw(live.current,[d.stroke]);laser.current=setTimeout(()=>draw(live.current,[]),380);return;
    }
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
      const group=new Set(list.filter(a=>shown(a)&&filterInk(a,pen.include)&&(!pen.isolate||(a.layer||1)===pen.layer)&&a.points.some(inside)));
      if(group.size){
        selection.current={group,inside};draw(live.current,[d.stroke]);say('已选 '+group.size+' 项，在选区内拖动');
      }else say('没有选中笔迹');
      return;
    }
    if(d.stroke.tool==='erase'&&list.length===d.filtered.length&&list.every((a,i)=>a===d.filtered[i]))return;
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
