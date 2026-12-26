const images=new WeakMap();
export function decodePhoto(stroke){
  if(images.has(stroke))return images.get(stroke).ready;
  const image=new Image();
  image.src=stroke.photo;
  const ready=image.decode().catch(()=>{throw Error('无法读取白板图片。')});
  images.set(stroke,{image,ready});return ready;
}
export function paint(g,a,w,h,theme='light'){
  const points=a.points;
  if(!points?.length)return;
  const sx=points[0][0]*w,sy=points[0][1]*h,tx=points.at(-1)[0]*w,ty=points.at(-1)[1]*h;
  const width=a.size*w/760;
  const color=a.color==='auto'?(theme==='dark'?'#f5efdf':'#24403b'):a.color;
  g.save();
  g.strokeStyle=color;g.fillStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';
  g.globalAlpha=(a.opacity??100)/100;
  if(a.tool==='pen'&&a.nib==='pencil'){g.globalAlpha*=.56;g.lineWidth*=.72}
  switch(a.tool){
    case 'lasso':
      g.strokeStyle='#3279ce';g.fillStyle='#3279ce20';g.lineWidth=w/500;g.setLineDash([w/95,w/150]);g.beginPath();
      for(const [x,y] of points)g.lineTo(x*w,y*h);
      g.closePath();g.fill();g.stroke();break;
    case 'photo':{
      const img=images.get(a)?.image;
      if(img?.naturalWidth)g.drawImage(img,sx,sy,tx-sx,ty-sy);
      break;
    }
    case 'text':
      g.font='500 '+Math.max(10,width*5.5)+'px "Microsoft YaHei",sans-serif';g.textBaseline='top';
      a.text.split('\n').forEach((s,i)=>g.fillText(s,sx,sy+i*width*7.2));break;
    case 'rect':g.strokeRect(sx,sy,tx-sx,ty-sy);break;
    case 'circle':
      g.beginPath();g.ellipse((sx+tx)/2,(sy+ty)/2,Math.abs(tx-sx)/2,Math.abs(ty-sy)/2,0,0,Math.PI*2);g.stroke();break;
    case 'line':case 'arrow':
      if(a.pattern==='dash')g.setLineDash([width*4,width*3]);
      g.beginPath();g.moveTo(sx,sy);
      if(a.pattern==='wave'||a.pattern==='double'){
        const dx=tx-sx,dy=ty-sy,L=Math.hypot(dx,dy)||1;
        const segment=(t,d)=>g.lineTo(sx+t*dx-dy*d/L,sy+t*dy+dx*d/L);
        if(a.pattern==='wave'){
          const n=Math.min(8192,Math.max(1,Math.round(L/(width*8))))*12;
          for(let i=1;i<=n;i++)segment(i/n,Math.sin(i*Math.PI/6)*width*1.3);
        }else{segment(1,0);g.moveTo(sx-dy*width*2/L,sy+dx*width*2/L);segment(1,width*2)}
      }else g.lineTo(tx,ty);
      if(a.tool==='arrow'){
        const angle=Math.atan2(ty-sy,tx-sx),len=Math.max(width*4,w*.014);
        for(const add of [-.51,.51]){g.moveTo(tx,ty);g.lineTo(tx-len*Math.cos(angle+add),ty-len*Math.sin(angle+add))}
      }
      g.stroke();break;
    default:
      if(a.tool==='marker'){g.lineWidth=width*5;g.globalAlpha*=.34;g.lineCap='square'}
      if(points.length===1){
        g.beginPath();g.arc(sx,sy,g.lineWidth/2,0,Math.PI*2);g.fill();break;
      }
      if(!['pencil','ball'].includes(a.nib)&&(a.pressure||a.tip)&&a.tool==='pen'){
        let last=[sx,sy];
        for(let i=1;i<points.length;i++){
          const [x,y,p]=points[i];
          const nx=i===points.length-1?x*w:(points[i-1][0]+x)*.5*w,ny=i===points.length-1?y*h:(points[i-1][1]+y)*.5*h;
          g.beginPath();g.moveTo(...last);const taper=1-(a.tip||0)/100*Math.max(0,1-Math.min(i-1,points.length-1-i)/6);
          const force=a.pressure?1.08+(p-.5)*(a.sensitivity??70)/50:1;
          g.lineWidth=width*Math.max(.05,taper*force);g.lineTo(nx,ny);g.stroke();last=[nx,ny];
        }
      }else{
        g.beginPath();g.moveTo(sx,sy);
        for(let i=1;i<points.length-1;i++){
          const [x,y]=points[i],next=points[i+1];
          g.quadraticCurveTo(x*w,y*h,(x+next[0])*.5*w,(y+next[1])*.5*h);
        }
        g.lineTo(tx,ty);g.stroke();
      }
  }
  g.restore();
}
export function paper(g,key,w,h){
  g.fillStyle='#fffefa';g.fillRect(0,0,w,h);
  if(!key||key==='blank')return;
  const step=w/31;
  g.save();g.lineWidth=w/1430;g.strokeStyle='#cbd8e3';g.fillStyle='#b1c5d1';g.beginPath();
  for(let i=0;i<80;i++){
    const pos=step*(i+.5);
    if(key==='dots'){
      if(pos>h)break;
      for(let u=step/2;u<w;u+=step){g.moveTo(u,pos);g.arc(u,pos,w/600,0,Math.PI*2)}
    }else{
      if(pos<=h){g.moveTo(0,pos);g.lineTo(w,pos)}
      if(key==='grid'&&pos<w){g.moveTo(pos,0);g.lineTo(pos,h)}
    }
  }
  if(key==='dots')g.fill();else g.stroke();
  if(key==='cornell'){
    g.lineWidth=w/850;g.strokeStyle='#da8c85';g.beginPath();g.moveTo(.27*w,0);g.lineTo(.27*w,h);g.moveTo(0,.77*h);g.lineTo(w,.77*h);g.stroke();
  }
  g.restore();
}
function distance(x,y,ax,ay,bx,by){
  const dx=bx-ax,dy=by-ay;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(x-ax-t*dx,y-ay-t*dy);
}
export function touches(a,x,y,w,h,radius=9){
  const pts=a.points;if(!pts?.length)return false;
  const r=Math.max(radius,a.size*w/760*1.8);
  const [fromX,fromY]=pts[0],ax=fromX*w,ay=fromY*h,bx=pts.at(-1)[0]*w,by=pts.at(-1)[1]*h;
  if(a.tool==='photo')return x>=ax&&x<=bx&&y>=ay&&y<=by;
  if(a.tool==='rect')return (x>=Math.min(ax,bx)-r&&x<=Math.max(ax,bx)+r&&y>=Math.min(ay,by)-r&&y<=Math.max(ay,by)+r&&Math.min(Math.abs(ax-x),Math.abs(bx-x),Math.abs(ay-y),Math.abs(by-y))<r);
  if(a.tool==='circle'){
    const rx=Math.abs(bx-ax)/2||1,ry=Math.abs(by-ay)/2||1;
    return Math.abs(Math.hypot((x-ax-bx+x)/(2*rx),(y-ay-by+y)/(2*ry))-1)*Math.min(rx,ry)<r;
  }
  if(a.tool==='text')return x>=ax-r&&x<ax+Math.max(10,a.size*w/128)*a.text.length&&y>=ay-r&&y<ay+a.text.split('\n').length*a.size*w/90+r;
  if(Math.hypot(x-ax,y-ay)<r)return true;
  for(let j=1;j<pts.length;j++)
    if(distance(x,y,pts[j-1][0]*w,pts[j-1][1]*h,pts[j][0]*w,pts[j][1]*h)<r)return true;
  return false;
}
// Existing strokes are fractions of the original sheet. Only the viewport is bounded.
export const W=760,H=W*1.28;
const bounds=new WeakMap();
export function boxFor(a){
  if(bounds.has(a))return bounds.get(a);
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  for(const [x,y] of a.points){
    l=Math.min(l,x*W);t=Math.min(t,y*H);r=Math.max(r,x*W);b=Math.max(b,y*H);
  }
  if(a.tool==='text'){
    const lines=a.text.split('\n');
    r+=Math.max(...lines.map(s=>s.length))*a.size*6.2;b+=lines.length*a.size*7.2;
  }
  const pad=Math.max(12,a.size*5),box=[l-pad,t-pad,r+pad,b+pad];
  bounds.set(a,box);return box;
}
export function boardFrame(list,w,h,original=false){
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  for(const a of list){
    const [x,y,u,v]=boxFor(a);
    l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,u);b=Math.max(b,v);
  }
  if(!list.length||original&&l>=0&&t>=0&&r<=W&&b<=H)return {x:0,y:0,s:Math.min(w/W,h/H)};
  const s=Math.min(w/(r-l+48),h/(b-t+48),original?4:2);
  return {x:(w-(l+r)*s)/2,y:(h-(t+b)*s)/2,s};
}
export function grid(g,key,w,h,{x,y,s},dark){
  if(!key||key==='blank')return;
  let step=W/31*s;
  while(step<13)step*=4;
  const start=v=>((v%step)+step)%step;
  g.save();g.beginPath();g.lineWidth=1;
  g.strokeStyle=g.fillStyle=dark?'#aec4e138':'#6c94b242';
  for(let j=start(y);j<h;j+=step){
    if(key==='dots'){
      for(let i=start(x);i<w;i+=step){g.moveTo(i+1.25,j);g.arc(i,j,1.25,0,Math.PI*2)}
    }else{g.moveTo(0,j);g.lineTo(w,j)}
  }
  if(key==='grid')for(let i=start(x);i<w;i+=step){g.moveTo(i,0);g.lineTo(i,h)}
  if(key==='dots')g.fill();else g.stroke();
  if(key==='cornell'){
    g.beginPath();g.strokeStyle='#ce7574';
    g.moveTo(x+W*s*.27,0);g.lineTo(x+W*s*.27,h);
    g.moveTo(0,y+H*s*.77);g.lineTo(w,y+H*s*.77);g.stroke();
  }
  g.restore();
}
