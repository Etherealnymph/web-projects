const fs=require("node:fs");
const source=fs.readFileSync("web/games/arcade.js","utf8");
let seed=488884;
Math.random=()=>{seed=(seed*48271)%2147483647;return seed/2147483647};
const entries={},inspections={
 snake:"dir,body,fruit,turns,eaten",bricks:"x,y,vx,vy,active,lives,level,blocks,px",orbit:"items,a,r,to,n",race:"traffic,aim,lane,metres",stars:"enemies,aim,shots,kills,hearts,shield,pulse,x",stack:"pos,current,layers",mole:"holes,time",archer:"remaining,elevation,phase,target,shot,flash,wind",pong:"player,ai,playing,x,y,vx,vy,us,them",echo:"phase,idx,notes",fish:"rows,y,target,oxygen,chests"
};
const code=source
  .replace(/game[(]'([a-z]+)',.+?h=>[{]/g,(_,id)=>_+' window.inspect=()=>({'+inspections[id]+'});')
  .replace('scene=create(env);','scene=window.active=create(env);')
  .replace('scene.draw(t);','if(window.render)scene.draw(t);');
const noop=()=>{},ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get(o,k){return o[k]||noop;}});
global.window={register:(i,h,f)=>entries[i]=f};
global.document={createElement(){return {setAttribute:noop,appendChild:noop,classList:{add:noop,remove:noop},getContext:()=>ctx}}};
eval(code);
function run(id,step=1/60) {
 let ended=null,score=0,status,frame;
 entries[id]({
   root:{appendChild:noop},score(n){if(!Number.isFinite(n)||n<0)throw Error(id+' score '+n);score=n;},
   status(t){status=t},frame(fn){frame=fn},after(fn){fn()},sound:noop,on:noop,end(a,b){if(ended)throw Error(id+' double end');ended=[a,b]}
 });
 const act=window.active;let f=0;
 for(;!ended&&f*step<1600;f++) {
   const st=window.inspect();
   window.render=f%48===0;
   if(id==='snake'){
     const n=st.body[0],x=n%20,y=Math.floor(n/20);
     act.key(x===0?(y===0?'R':'U'):y%2===0?(x<19?'R':'D'):(x===1&&y<19?'D':'L'));
   }else if(id==='bricks'){
     if(!st.active)act.key('A');
     act.move(st.x+Math.sin(f*step*2)*23);
   }else if(id==='orbit'){
     if(!f)act.down();
     const item=st.items.find(p=>p.a>st.a&&!p.got);
     if(item&&item.a-st.a<.75&&st.to!==item.lane)act.down();
   }else if(id==='race'){
     if(!f)act.key('A');
     const coin=st.traffic.find(a=>a.coin&&a.z<=1.04);
     if(coin&&st.aim!==coin.pos)act.key(st.aim<coin.pos?'R':'L');
   }else if(id==='stars'){
     if(!f)act.key('A');
     let e=st.enemies[0];
     const danger=st.shots.some(b=>b.v>0&&Math.abs(b.x-st.x)<27&&b.y>287);
     if(danger&&st.shield<=0&&st.pulse<=0)act.key('A');
     if(e)act.move(e.x);
   }else if(id==='stack'){
     if(Math.abs(st.pos)<4.9)act.down();
   }else if(id==='mole'){
     if(!f)act.key('A');
     for(let i=0;i<9;i++)if(st.holes[i].time>.1&&st.holes[i].type!=='bomb')act.key(''+(i+1));
   }else if(id==='archer'){
     if(!st.shot&&st.flash<=0){
       let best=1e4,a=.32;
       for(let i=-.32;i<.95;i+=.004){
         const vx=425*Math.cos(i);
         const t=560/(vx+Math.sqrt(vx*vx+560*st.wind));
         const y=248-425*t*Math.sin(i)+139*t*t;
         const target=207+Math.sin(st.phase+t*(1.03+(11-st.remaining)*.09))*Math.min(91,(10-st.remaining)*14);
         const d=Math.abs(y-target);
         if(d<best){best=d;a=i;}
       }
       act.down(214,248-158*Math.tan(a));act.up();
     }
   }else if(id==='pong'){
     if(!st.playing)act.key('A');
     if(st.vy>0)act.move(Math.max(40,Math.min(360,st.x+(st.ai>200?34:-34))));
   }else if(id==='echo'){
     if(!f)act.key('A');else if(st.phase==='repeat')act.key(''+(st.notes[st.idx]+1));
   }else if(id==='fish'){
     if(!f)act.key('A');
     const p=st.rows.find(r=>!r.taken&&r.x>50);
     if(p)act.move(0,p.y);
   }
   frame(step);
 }
 console.log(id,Math.round(f*step)+'s',score,ended||status);
 return ended&&ended[0];
}
for(const dt of [1/60,1/24])for(const i of Object.keys(entries))if(!run(i,dt))throw Error('arcade simulation: '+i);

