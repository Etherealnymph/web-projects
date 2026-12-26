export function regularize(a,w,h){
  const pts=a.points,first=pts[0],last=pts.at(-1);
  const dx=(last[0]-first[0])*w,dy=(last[1]-first[1])*h,len=Math.hypot(dx,dy);
  const q=pts.map(([x,y])=>[(x-first[0])*w,(y-first[1])*h]);
  if(len>18&&q.every(([x,y])=>Math.abs(x*dy-y*dx)<len*Math.max(7,len*.12))){
    const end=last.slice();
    if(Math.abs(dx)<len*.1)end[0]=first[0];
    if(Math.abs(dy)<len*.1)end[1]=first[1];
    if(a.tool==='pen')a.tool='line';
    a.points=[first,end];return true;
  }
  if(pts.length<8||a.tool==='marker')return false;
  let l=0,t=0,r=0,b=0;
  for(const [x,y] of q){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
  if(Math.min(r-l,b-t)<20||len>Math.min(r-l,b-t)*.35)return false;
  let rect=0,oval=0;
  for(const [x,y] of q){
    const u=Math.abs(2*(x-l)/(r-l)-1),v=Math.abs(2*(y-t)/(b-t)-1);
    rect+=1-Math.max(u,v);oval+=Math.abs(Math.hypot(u,v)-1);
  }
  if(Math.min(rect,oval)>pts.length*.115)return false;
  a.tool=rect<oval?'rect':'circle';
  a.points=[[first[0]+l/w,first[1]+t/h,.5],[first[0]+r/w,first[1]+b/h,.5]];return true;
}

