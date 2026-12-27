// All measurements are stored in the original infinite plane's logical coordinates.
// Old notebooks without a page recipe retain the original perspective and grid.
export const basePaper={format:'infinite',background:'auto',rule:'auto',pitch:25,cover:'auto'};
export const baseLayers=[1,2,3].map(id=>({id,name:'图层 '+id,visible:true}));
export function paperInfo(value){
  const color=s=>/^#[\da-f]{6}$/i.test(s)?s:'auto';
  return {format:['a4','landscape','square'].includes(value?.format)?value.format:'infinite',
    background:color(value?.background),rule:color(value?.rule),cover:color(value?.cover),
    pitch:Math.max(12,Math.min(60,Math.round(Number(value?.pitch)||25)))};
}
export function pageSize(paper){
  return paper?.format==='a4'?[760,1075]:paper?.format==='landscape'?[1075,760]:paper?.format==='square'?[760,760]:null;
}
export function sheetFrame(paper,w,h,top=0){
  const size=pageSize(paper);
  if(!size)return null;
  const s=Math.max(.02,Math.min((w-32)/size[0],(h-top-30)/size[1]));
  return {x:(w-size[0]*s)/2,y:top+(h-top-size[1]*s)/2,s};
}
export function safeLayers(value){
  if(!Array.isArray(value))return baseLayers;
  const ids=new Set(),layers=[];
  for(const l of value){
    if(!Number.isInteger(l?.id)||ids.has(l.id)||l.id<1||l.id>12)continue;
    ids.add(l.id);layers.push({id:l.id,name:String(l.name||'').trim().slice(0,36)||'图层 '+l.id,visible:l.visible!==false});
  }
  return layers.length?layers:baseLayers;
}
export const hidden=(layers,stroke)=>layers?.some(l=>l.id===(stroke.layer||1)&&l.visible===false);
export const visibleInk=(n,p)=>(n.ink[p]||[]).filter(a=>!hidden(n.layers?.[p],a));

// Cut a freehand stroke where each segment intersects the eraser disk. Interpolate
// pressure at cut points so undo and high zoom do not reveal artificial bridges.
export function cutStroke(a,x,y,w,h,r){
  if(!['pen','marker','line'].includes(a.tool)||a.points.length<2)return [];
  const out=[],pts=a.points,R=r+((a.tool==='marker'?5:1)*a.size*w/760)/2;
  let group=null,changed=false;
  for(let i=1;i<pts.length;i++){
    const u=pts[i-1],v=pts[i],dx=(v[0]-u[0])*w,dy=(v[1]-u[1])*h;
    const ox=u[0]*w-x,oy=u[1]*h-y;
    const A=dx*dx+dy*dy,B=ox*dx+oy*dy,C=ox*ox+oy*oy-R*R;
    const d=B*B-A*C;
    let start=1,end=0;
    if(A<1e-10){if(C<=0){changed=true;group=null}continue}
    if(d>0){const s=Math.sqrt(d);start=Math.max(0,(-B-s)/A);end=Math.min(1,(-B+s)/A)}
    if(start>=end){
      if(!group)out.push(group=[u]);
      group.push(v);continue;
    }
    changed=true;
    const at=t=>u.map((k,j)=>k+t*(v[j]-k));
    if(start>1e-6){
      if(!group)out.push(group=[u]);
      group.push(at(start));
    }
    group=null;
    if(end<1-1e-6)out.push(group=[at(end),v]);
  }
  return changed?out.map(points=>({...a,points})):[a];
}
export function filterInk(stroke,kind){
  return !kind||kind==='all'||(kind==='pen'?['pen','marker','line','rect','circle','arrow'].includes(stroke.tool):kind===stroke.tool);
}
