export function paint(g,a,w,h,theme='light'){
  const points=a.points;
  if(!points?.length)return;
  const sx=points[0][0]*w,sy=points[0][1]*h,tx=points.at(-1)[0]*w,ty=points.at(-1)[1]*h;
  const width=a.size*w/760;
  const color=a.color==='auto'?(theme==='dark'?'#f5efdf':'#24403b'):a.color;
  g.save();
  g.strokeStyle=color;g.fillStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';
  switch(a.tool){
    case 'text':
      g.font='500 '+Math.max(10,width*5.5)+'px "Microsoft YaHei",sans-serif';g.textBaseline='top';
      a.text.split('\n').forEach((s,i)=>g.fillText(s,sx,sy+i*width*7.2));break;
    case 'rect':g.strokeRect(sx,sy,tx-sx,ty-sy);break;
    case 'circle':
      g.beginPath();g.ellipse((sx+tx)/2,(sy+ty)/2,Math.abs(tx-sx)/2,Math.abs(ty-sy)/2,0,0,Math.PI*2);g.stroke();break;
    case 'line':case 'arrow':
      g.beginPath();g.moveTo(sx,sy);g.lineTo(tx,ty);
      if(a.tool==='arrow'){
        const angle=Math.atan2(ty-sy,tx-sx),len=Math.max(width*4,w*.014);
        for(const add of [-.51,.51]){g.moveTo(tx,ty);g.lineTo(tx-len*Math.cos(angle+add),ty-len*Math.sin(angle+add))}
      }
      g.stroke();break;
    default:
      if(a.tool==='marker'){g.lineWidth=width*5;g.globalAlpha=.34;g.lineCap='square'}
      if(points.length===1){
        g.beginPath();g.arc(sx,sy,g.lineWidth/2,0,Math.PI*2);g.fill();break;
      }
      if(a.pressure&&a.tool==='pen'){
        let last=[sx,sy];
        for(let i=1;i<points.length;i++){
          const [x,y,p]=points[i];
          const nx=i===points.length-1?x*w:(points[i-1][0]+x)*.5*w,ny=i===points.length-1?y*h:(points[i-1][1]+y)*.5*h;
          g.beginPath();g.moveTo(...last);g.lineWidth=width*(.38+p*1.4);g.lineTo(nx,ny);g.stroke();last=[nx,ny];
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
export function touches(a,x,y,w,h){
  const pts=a.points;if(!pts?.length)return false;
  const r=Math.max(9,a.size*w/760*1.8);
  const [fromX,fromY]=pts[0],ax=fromX*w,ay=fromY*h,bx=pts.at(-1)[0]*w,by=pts.at(-1)[1]*h;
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
