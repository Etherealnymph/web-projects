'use strict';
(() => {
const R=Frontiers,rect=R.rect.bind(R),oval=R.oval.bind(R),poly=R.poly.bind(R),txt=R.txt.bind(R),{limit:L}=R;
const colors=['#298af6','#ec6247'],glow=['#79efff','#ffb065'];
const TAU=R.tau;
function path(c,col,width,...xy){
 c.beginPath();c.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
function cloud(c,x,y,z,col){
 c.save();c.translate(x,y);c.scale(z,z);
 for(const [dx,dy,px] of [[-40,6,29],[-16,-4,33],[5,-18,31],[31,0,25],[53,9,18],[0,8,57]])oval(c,dx,dy,px,px*.72,col);
 c.restore()
}
function island(c,x,y,z,col,turf=true){
 c.save();c.translate(x,y);c.scale(z,z);
 poly(c,[-39,-1,-32,20,-13,26,-8,43,3,49,20,28,32,24,41,-1],'#4e5275');
 poly(c,[-39,-1,-30,19,-14,23,-9,36,2,44,-2,13],'#9b7161');
 poly(c,[10,0,4,41,23,17,36,10,40,0],'#6e5260');
 poly(c,[-25,4,-14,23,-7,12,-4,3],'#bb8a67');
 oval(c,0,4,41,21,'#986e55');oval(c,0,0,42,20,turf?'#86a75d':'#dcb988');oval(c,-1,-3,40,17,col);
 for(let i=-1;i<=1;i++)poly(c,[i*15-6,14,i*15,24+4*i,i*15+4,14],turf?'#648c57':'#ac804f');
 c.restore()
}
function tree(c,x,y,z){
 rect(c,x-1,y-6*z,2,6*z,0,'#70564e');
 poly(c,[x-9*z,y-4*z,x,y-34*z,x+10*z,y-4*z],'#337b68');
 poly(c,[x-10*z,y-4*z,x,y-34*z,x+2*z,y-6*z],'#5ca263')
}
function flag(c,x,y,team,z=1,time=0){
 c.save();c.translate(x,y);c.scale(z,z);
 path(c,'#533432',2,0,0,0,-30);
 const d=team?-1:1;let a=Math.sin(time*4+x)*2;
 poly(c,[0,-30,19*d,-28+a,14*d,-22+a,19*d,-17+a,0,-19],colors[team]);
 path(c,'#fff2b4',1,0,-30,19*d,-28+a);oval(c,0,-31,2.3,2.3,'#fff4b8');c.restore()
}
function tower(c,x,y,z,team){
 c.save();c.translate(x,y);c.scale(z,z);
 const col=colors[team],shade=team?'#a9312f':'#2452af';
 for(const [i,k] of [[-1,.72],[1,.8],[0,1.1]]){
   c.save();c.translate(i*18,0);c.scale(k,k);
   rect(c,-11,-32,22,34,2,'#edcfa2');rect(c,-11,-32,11,34,2,'#fff2ca');
   rect(c,-13,-36,26,8,1,'#d79553');rect(c,-12,-35,24,3,1,'#ffe8aa');
   poly(c,[-15,-36,0,-60,15,-36],shade);poly(c,[-15,-36,0,-60,4,-36],col);
   rect(c,-4,-28,8,13,3,'#443746');rect(c,-3,-27,4,10,2,'#ffb85a');
   rect(c,-6,-11,12,13,5,'#785049');
   c.restore();
 }
 flag(c,0,-66,team,.9);
 c.restore()
}
function cache(g){
 const {w,h,dpr,s,lay:l,point}=g,el=document.createElement('canvas');
 el.width=w*dpr;el.height=h*dpr;
 const c=el.getContext('2d');c.scale(dpr,dpr);
 const rand=R.seeded(385+s.stage);
 const sky=[['#317fbe','#91daef','#ffeabd'],['#6b5386','#e78b81','#ffc37a'],['#16274b','#38749b','#93c5cc']][s.stage];
 c.fillStyle=R.grad(c,0,h,...sky);c.fillRect(0,0,w,h);
 R.glow(c,w*.8,h*.16,Math.min(h,w)*.47,'#fff3bdbf');
 for(let i=0;i<28;i++){
  const x=rand()*w,y=rand()*h,z=.25+rand();
  cloud(c,x,y,z,'#f9fcff54');
 }
 for(let i=0;i<16;i++){
   const x=rand()*w,y=rand()*h,z=.16+rand()*.43;
   c.globalAlpha=.16+z*.29;island(c,x,y,z,'#84b690');tree(c,x-5,y-4,z);tree(c,x+8,y-4,z*.8);c.globalAlpha=1;
 }
 c.lineCap='round';
 for(let lane=0;lane<3;lane++){
   const a=point(4,lane),b=point(96,lane),len=Math.hypot(a.x-b.x,a.y-b.y),u=l.unit;
   c.save();c.translate(a.x,a.y);if(l.portrait)c.rotate(-Math.PI/2);
   c.fillStyle='#1834513d';c.fillRect(4,-10*u,len,36*u);
   rect(c,0,-17*u,len,34*u,4,'#754936');
   for(let i=0;i<len;i+=12*u){
     rect(c,i,-15*u,11.5*u,30*u,2,i%(24*u)>10*u?'#ecbb7c':'#f3cf91');
     oval(c,i+4,-11*u,1,1,'#97684b');oval(c,i+4,11*u,1,1,'#97684b')
   }
   for(let y of [-18,18]){
     path(c,'#a27347',2*u,0,y*u,len,y*u);
     for(let i=0;i<len;i+=42*u)rect(c,i,y*u-3*u,5*u,6*u,1,'#775149');
   }
   c.restore();
   for(let x of [4,23,50,77,96]){
    const p=point(x,lane),main=x===4||x===96,neutral=x===50;
    const k=Math.min(l.span/88,u*(main?1.14:neutral?.83:.72));
    island(c,p.x,p.y,k,main?'#b7cc67':neutral?'#ffcf84':'#abcb65',!neutral);
    for(let j=0;j<5;j++){
      let dx=(rand()-.5)*64,dy=-8-rand()*10;
      if(!neutral&&Math.abs(dx)>12)tree(c,p.x+dx*k,p.y+dy*k,k*(.32+rand()*.42));
      else oval(c,p.x+dx*k,p.y-6*k,2*k,1.7*k,'#fff09a');
    }
    if(main){
      const team=+(x>50);
      tower(c,p.x,p.y+6*k,k*(lane===1?.96:.68),team);
    }
   }
 }
 return el
}
function soldier(c,id,team,x,y,z,time=0,sw=0){
 const d=team?-1:1,clr=colors[team];
 c.save();c.translate(x,y);c.scale(z*d,z);
 oval(c,2,0,13,4,'#23183e4d');
 c.translate(0,-Math.abs(Math.sin(time)*2));
 const iron=id===2||id===10,gold='#ffd68a',dark='#362f47';
 if(id===11||id===5){
    const u=id===11?'#517866':'#854d38';
    c.translate(0,-7-Math.cos(time)*2);
    poly(c,[-21,-19,20,-19,14,-5,-9,-4],u);
    if(id===11){
      poly(c,[-3,-18,-25,-32,-21,-12,1,-6],clr);
      poly(c,[-3,-18,-19,-26,-15,-15,1,-11],gold);
      rect(c,6,-25,17,14,4,u);oval(c,17,-20,2,2,gold);
      poly(c,[10,-22,5,-36,16,-23],gold);
    }else{
      oval(c,-2,-28,19,11,clr);oval(c,-2,-29,6,10,gold);
      rect(c,2,-13,24,6,1,dark);path(c,gold,2,-13,-16,13,-16);
    }
 }else if(id===10)tower(c,0,0,.44,team);
 else{
   const walk=Math.sin(time)*3,wand=id===9||id===13;
   if(id===7){oval(c,1,-8,15,7,'#ae6643');rect(c,9,-22,9,17,3,'#7f4538');c.translate(0,-10)}
   for(let n of [-1,1])path(c,dark,5,4*n,-9,(4+walk)*n,-2);
   poly(c,[0,-25,-16,-20,-21,-3,-3,-9,10,-6,5,-24],clr);
   rect(c,-8,-23,17,17,4,iron?'#b8cee4':clr);rect(c,-9,-14,18,3,1,gold);
   oval(c,0,-26,9,9,dark);rect(c,0,-27,9,5,2,'#ffe3b8');
   if(wand){
      poly(c,[-11,-30,-6,-42,12,-30],clr);oval(c,-5,-39,2.5,2.5,gold);
   }else{
      rect(c,-10,-35,19,8,3,iron?'#526982':gold);
      rect(c,-11,-30,22,3,1,iron?'#e1ecfa':'#be8051');
      path(c,clr,4,-1,-34,-4,-39,-12,-39)
   }
   c.translate(7,-15);c.rotate(sw>0?.8:0);
   if(id===1){c.strokeStyle=dark;c.lineWidth=2.4;c.beginPath();c.arc(0,0,12,-1.5,1.5);c.stroke();path(c,gold,1,1,-12,1,12)}
   else if(iron){rect(c,-5,-10,14,22,4,dark);rect(c,-3,-9,10,19,3,clr);path(c,gold,2,2,-6,2,6)}
   else{path(c,wand?dark:'#fff8cf',3,0,5,9,-18);if(wand)oval(c,9,-18,4.2,4.2,id===9?'#b490ff':'#73ffdb');else path(c,gold,3,-2,-1,8,2)}
 }
 c.restore()
}
function emblem(c,id,x,y,z){
 c.save();c.translate(x,y);c.scale(z,z);
 if(id===3){
    for(let j=0;j<3;j++){
     let a=j*11-11,b=-j%2*9-2;
     poly(c,[a-6,b,a+9,b-18,a+5,b+4],'#ffc241');oval(c,a,b,5,6,'#ff7640')
    }
 }else if(id===8){
    for(let j=0;j<6;j++){
      c.rotate(Math.PI/3);path(c,'#bcf9ff',2.3,0,0,0,-16);
      path(c,'#bcf9ff',2,-5,-12,0,-7,5,-12)
    }
 }else if(id===6){
   oval(c,0,0,14,14,'#71dab0');rect(c,-3,-9,6,18,1,'#fefffc');rect(c,-9,-3,18,6,1,'#fefffc')
 }else flag(c,-6,15,0,1.16);
 c.restore()
}
function draw(g,cards,stages,owns){
 const {s,c,w,h,lay:l,point}=g,[a,b]=s.sides;
 const {unit:u,portrait,bar,top,bottom,cw,ch,ox,gap,span}=l;
 const small=w<615||h<420;
 if(!g.cache)g.cache=cache(g);
 c.drawImage(g.cache,0,0,w,h);c.lineCap='round';
 for(let i=0;i<3;i++){
   const v=s.lanes[i],p=point(50,i),color=v.owner>0?colors[0]:v.owner<0?colors[1]:'#fcea94';
   const A=point(4,i),B=point(96,i);
   if(s.focus===i||g.mark?.lane===i){
     const k=span*.41;
     if(portrait)rect(c,A.x-k,B.y,2*k,A.y-B.y,16,'#fffa9c37');
     else rect(c,A.x,A.y-k,B.x-A.x,2*k,16,'#fffa9c37');
     path(c,'#ffffecc0',1.4,A.x,A.y,B.x,B.y)
   }
   if(s.pending?.lane===i){
     const q=point(83,i);R.glow(c,q.x,q.y,25,'#ff4a16cf');
     rect(c,q.x-27,q.y-24,54,17,5,'#92261ae6');
     txt(c,cards[b.deck[s.pending.i]][0],q.x,q.y-16,11,'white')
   }
   if(s.spring===i){
     R.glow(c,p.x,p.y-8*u,50*u,'#ffce33cd');
     c.beginPath();c.arc(p.x,p.y-8*u,29*u,0,TAU);c.lineWidth=3;c.strokeStyle='#ffe052';c.stroke();
     txt(c,'+◆ '+Math.ceil(s.pulseTime),p.x,p.y+33*u,12,'#634319');
   }
   const radius=21*u;
   oval(c,p.x,p.y-8*u,radius,radius*.74,'#12203fb0');
   c.strokeStyle=color;c.lineWidth=3;c.beginPath();
   c.arc(p.x,p.y-8*u,radius,-Math.PI/2,-Math.PI/2+TAU*Math.abs(v.control));c.stroke();
   if(v.owner)flag(c,p.x-2,p.y+2,v.owner>0?0:1,u,s.t);
   else poly(c,[p.x,p.y-21*u,p.x+9*u,p.y-9*u,p.x,p.y+3*u,p.x-9*u,p.y-9*u],'#ffe68d');
 }
 if(s.meteor){
   const t=s.meteor,a=point(t.x,t.lane),r=l.len*.158;
   const rx=portrait?span*.39:r,ry=portrait?r:span*.41;
   c.fillStyle='#ec3e3680';c.strokeStyle='#ffdbc0';c.lineWidth=2;
   c.beginPath();c.ellipse(a.x,a.y,rx,ry,0,0,TAU);c.fill();c.stroke();
   c.beginPath();c.ellipse(a.x,a.y,rx,ry,0,-Math.PI/2,-Math.PI/2+TAU*(1-s.meteorTime/2.6));c.lineWidth=4;c.strokeStyle='#fc4136';c.stroke();
   rect(c,a.x-25,a.y-12,50,24,8,'#741a19');txt(c,s.meteorTime.toFixed(1)+' s',a.x,a.y,12,'#ffe7c0');
 }
 const objs=s.units.map(o=>{
   const ferry=o.ferry>0?o.ferry/.48:0;
   const v=point(o.x,ferry?o.lane+(o.transfer-o.lane)*ferry:o.lane);
   if(ferry)v.y-=Math.sin(ferry*Math.PI)*26*u;
   const drift=((o.uid%3)-1)*u*7;
   return {o,x:v.x+(portrait?drift:0),y:v.y+(portrait?0:drift)}
 }).sort((a,b)=>a.y-b.y);
 for(const {o,x,y} of objs){
    let z=L(u,.65,1.14);
    if(o.haste>0)R.glow(c,x,y-12,24,'#fecc59cc');
    soldier(c,o.id,o.team,x,y,z,o.anim,o.swing);
    if(o.frozen>0||o.hit>0)oval(c,x,y-16*z,16*z,19*z,o.frozen>0?'#5af3ff92':'#ffdf8fa0');
    const len=24*z;
    rect(c,x-len/2,y-48*z,len,4,2,'#142443');rect(c,x-len/2,y-48*z,len*o.hp/o.max,4,2,colors[o.team]);
 }
 for(const v of s.effects){
   const p=1-v.life/v.len,t=point(v.x,v.lane),to=point(v.end,v.lane);
   let x=t.x*(1-p)+to.x*p,y=t.y*(1-p)+to.y*p-u*18;
   c.globalAlpha=Math.min(1,v.life*8);
   if(v.kind==='bolt'||v.kind==='spark'||v.kind==='flame'){
     const tint=v.kind==='flame'?'#ffd966':glow[v.team];
     R.glow(c,x,y,13,tint);oval(c,x,y,3,3,'#fff');
     if(v.kind!=='bolt')path(c,tint,2,t.x,t.y-u*20,x+7,y-5,to.x,to.y-16*u);
   }else{
     const col=({life:'#74ffc7',burn:'#ff7427',freeze:'#9affff',fall:'#f9ba69'})[v.kind]||glow[v.team];
     const size=(v.len>.7?.135*l.len:31)*p;
     R.glow(c,x,y,Math.max(1,size),col+'aa');
     c.strokeStyle=col;c.lineWidth=2.1;c.beginPath();c.arc(x,y,size,0,TAU);c.stroke();
   }
 }
 c.globalAlpha=1;
 if(g.mark&&g.drag?.unit){
   const v=g.drag.unit,start=point(v.x,v.lane),end=point(v.x,g.mark.lane);
   const ok=Math.abs(v.lane-g.mark.lane)===1&&!s.shiftCD&&(s.trial===2||a.mana>=2);
   const rescue=s.meteor&&s.meteor.lane===v.lane&&Math.abs(v.x-s.meteor.x)<=17;
   const color=ok?'#92ffe4':'#ffe3a4';
   c.strokeStyle=color;c.lineWidth=3;c.setLineDash([6,4]);c.beginPath();
   c.moveTo(start.x,start.y-11);c.lineTo(end.x,end.y-11);c.stroke();c.setLineDash([]);
   c.beginPath();c.arc(end.x,end.y-11,22,0,TAU);c.stroke();
   const tx=L(end.x,82,w-82),ty=L(end.y-54,top+14,bottom-19);
   rect(c,tx-72,ty-13,144,26,7,'#08162ee8');
   txt(c,s.shiftCD?'冷却 '+Math.ceil(s.shiftCD)+' 秒':a.mana<2&&s.trial!==2?'水晶不足':ok?rescue?'救援　◆ +2':s.trial===2?'免费调兵':'调兵支援　◆ 2':'拖往相邻航线',tx,ty,13,color);
 }
 if(g.mark&&g.slot>=0){
   const m=g.mark,card=cards[a.deck[g.slot]],q=point(card[3]?(a.deck[g.slot]===10?L(m.x,14,42):11):m.x,m.lane);
   c.strokeStyle='#fff';c.setLineDash([6,4]);c.lineWidth=2.4;c.beginPath();c.arc(q.x,q.y,card[3]?26:l.len*.14,0,TAU);c.stroke();c.setLineDash([]);
   txt(c,card[0],q.x,q.y-39,14,'#102b44')
 }
 const barWidth=Math.min(254,w*.34);
 rect(c,0,0,w,top-2,0,'#102443f5');
 for(let t=0;t<2;t++){
   const o=s.sides[t],x=t?w-barWidth-10:10;
   const hgt=small?12:15;
   txt(c,(t?'敌堡 ':'我方 ')+Math.ceil(o.hp),x,top*.31,hgt,glow[t],'left');
   txt(c,'井 '+owns(s,t),x+barWidth,top*.31,hgt,'#fff4bf','right');
   rect(c,x,top*.55,barWidth,7,4,'#cce5f533');rect(c,x,top*.55,barWidth*o.hp/o.max,7,4,colors[t]);
 }
 txt(c,R.clock(s.timer),w*.5,top*.31,small?16:19,s.rush?'#ff935f':'#fff');txt(c,stages[s.stage],w*.5,top*.68,small?11:13,'#ffe4aa');
 rect(c,0,bottom,w,h-bottom,0,'#102443fa');
 const controls=small?'拖牌出兵，拖友军换路':'1–4 选牌　方向键换路　空格部署　Z / X 调兵';
 const hint=s.shiftCD>0?'调兵冷却 '+Math.ceil(s.shiftCD)+' 秒':s.used>0&&s.t%12>6?s.trial===2?'拖友军到相邻航线　免费':'拖友军到相邻航线　◆ 2':controls;
 const info=g.slot>=0?cards[a.deck[g.slot]][2]:hint;
 txt(c,'◆ '+a.mana.toFixed(1),ox+3,bottom+14,13,'#67f0ff','left');
 txt(c,info,w*.5+(small?17:0),bottom+14,small?11:13);
 if(!small)txt(c,'下一张 '+cards[a.deck[4]][0],ox+5*cw+4*gap,bottom+14,12,'#b3cfde','right');
 for(let i=0;i<5;i++){
   const id=a.deck[i],item=cards[id],sel=g.slot===i,x=ox+i*(cw+gap),y=bar+(sel?-5:0),cx=x+cw*.5;
   const ok=i===4?a.cheer>=100-s.buffs[4]*25:a.mana>=item[1];
   rect(c,x,y,cw,ch,9,sel?'#ffe29a':ok?i===4?'#f4b549':'#6fb8e0':'#486485');
   rect(c,x+2,y+2,cw-4,ch-4,7,R.grad(c,y,ch,sel?'#307895':i===4?'#594946':'#254b71','#12223a'));
   c.globalAlpha=ok?1:.66;
   if(i<4){
    if(item[3])soldier(c,id,0,cx+4,y+ch*.65,L(ch/77,.56,1.14),0);
    else emblem(c,id,cx+4,y+ch*.38,ch/78);
    oval(c,x+13,y+13,10,10,'#3875b6');txt(c,item[1],x+13,y+13,12,'#b6fbff');
    txt(c,item[0],cx,y+ch-12,cw<69?11:13,'white');
   }else{
    const pct=Math.min(100,Math.floor(a.cheer*100/(100-s.buffs[4]*25)));
    txt(c,pct+'%',cx,y+ch*.33,small?14:19,'#ffda77');
    rect(c,x+7,y+ch*.51,(cw-14)*pct*.01,4,2,'#ffd470');
    txt(c,small?'突进':'突进 Q',cx,y+ch-12,small?11:13,'#fff3db');
   }
   c.globalAlpha=1;
 }
}
R.isles=draw;
})();