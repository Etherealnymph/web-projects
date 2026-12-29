'use strict';
(() => {
const R=Frontiers,L=R.limit,poly=R.poly.bind(R),oval=R.oval.bind(R),TAU=R.tau;
function line(c,col,w,...pts){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()
}
function forest(c,x,y,k,tint,rand){
 c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=tint;
 poly(c,[-4,0,-1,-38,-8,-64,-5,-68,0,-57,3,-105,6,-80,4,-37,5,0],tint);
 for(let j=0;j<9;j++){
  let bx=j%2===0?1:-1,h=-38-j*7,len=24*(1-j/14);
  c.save();c.translate(2,h);c.scale(bx,1);line(c,tint,2,0,0,len,-7);
  for(let q=0;q<12;q++){
    const xx=rand()*len*1.25;
    oval(c,xx,-6-xx*.23+rand()*8,4+rand()*9,1+rand()*3.7,tint);
  }
  c.restore();
 }
 c.restore();
}
function pagoda(c,x,y,sc,n,tint){
 c.save();c.translate(x,y);c.scale(sc,sc);
 for(let i=0;i<n;i++){
   let w=49-i*5;
   c.fillStyle=tint;c.fillRect(-w*.76,-22,w*1.52,24);
   c.fillStyle='#ffd596';for(let j=-2;j<=2;j++){c.fillRect(j*10-2,-15,5,7);R.glow(c,j*10,-13,12,'#ff944f44')}
   poly(c,[-w*1.24,-26,-w,-22,-w*.46,-31,0,-43,w*.46,-31,w,-22,w*1.24,-26,w*.89,-16,0,-20,-w*.89,-16],tint);
   line(c,'#b8dfee',1.6,-w*1.24,-26,-w,-22,-w*.46,-31,0,-43,w*.46,-31,w,-22,w*1.24,-26);
   line(c,tint,3,-w,-4,w,-4);
   c.translate(0,-31);
 }
 line(c,tint,2,0,0,0,-42);c.restore();
}
function scenery(g){
 const ratio=Math.min(1.5,g.dpr),w=g.w+168,h=g.h;
 const bg=document.createElement('canvas');bg.width=Math.floor(w*ratio);bg.height=Math.floor(h*ratio);
 const c=bg.getContext('2d'),s=g.s,rand=R.seeded(989+s.stage),sky=palettes[s.stage],floor=g.floor;
 c.scale(ratio,ratio);c.fillStyle=R.grad(c,0,floor*1.25,...sky);c.fillRect(0,0,w,h);
 const mx=w*[.67,.37,.52,.62,.45][s.stage],my=floor*.38,mr=Math.min(floor*.245,w*.13);
 for(let i=0;i<186;i++)oval(c,rand()*w,rand()*my*1.7,.8,.8,'#e6f9ff8f');
 R.glow(c,mx,my,mr*2.8,'#efffff5c');
 oval(c,mx,my,mr,mr,'#fff6de');
 c.save();c.clip();
 for(let i=0;i<81;i++)oval(c,mx+(rand()-.5)*mr*2,my+(rand()-.5)*mr*2,rand()*mr*.26,rand()*mr*.2,'#c7e0de2e');
 c.restore();
 for(let j=0;j<3;j++){
   const tint=['#849db5','#516d87','#2a4967'][j];
   const base=floor*(.79+.098*j);
   for(let i=-1;i<13;i++){
     const x=i*w/9+rand()*w/10,height=(.12+.27*rand())*floor*(1-j*.22),f=height*.98;
     poly(c,[x-f,base,x-.4*f,base-height*.67,x-.27*f,base-height*.64,x,base-height,x+.51*f,base-height*.47,x+f,base],tint);
     poly(c,[x,base-height,x+.51*f,base-height*.47,x+f,base,x+f*.11,base,x-.08*f,base-height*.7],'#06153336');
     poly(c,[x-.27*f,base-height*.64,x,base-height,x+.27*f,base-height*.73,x+.05*f,base-height*.86,x-.03*f,base-height*.76,x-.05*f,base-height*.84],'#e6fbffd0');
   }
   c.fillStyle=R.grad(c,base-floor*.28,floor*.29,'#adcde200','#bedaedab');c.fillRect(0,base-floor*.28,w,floor*.28);
   if(j===1)pagoda(c,w*.31,base,.49+floor/3500,4,'#34435d');
   if(j===2){
     for(let k=0;k<51;k++)forest(c,w*rand(),base,.3+rand()*.39,'#293d57',rand);
   }
 }
 c.fillStyle=R.grad(c,floor*.73,floor*.3,'#c6e7ff00','#c6e7ff76');c.fillRect(0,floor*.73,w,floor*.3);
 for(let i=0;i<40;i++)oval(c,w*rand(),floor*(.34+rand()*.64),rand()*w*.16,rand()*5,'#eaf8ff1f');
 for(let i of [-1,1]){
   c.save();c.translate(i<0?w-26:28,0);c.scale(i,1);
   const tint='#132539';
   line(c,tint,19,0,floor,50,floor*.55,39,33,-40,-80);
   line(c,tint,11,44,103,99,50,221,19,286,-12);
   for(let j=0;j<7;j++){
     const x=60+j*31,y=77-j*10;
     line(c,tint,3,x-18,y,x+4,y+15,x+45,y-1);
     for(let a=0;a<20;a++){
       const lx=x+rand()*65,ly=y+rand()*52-28;
       poly(c,[lx,ly,lx+9,ly-4,lx+5,ly+2,lx+6,ly+6,lx-3,ly+3],['#771f33','#c43831','#eb6539','#953334'][rand()*4|0]);
     }
   }
   c.restore();
 }
 return bg;
}
const palettes=[
 ['#101630','#416189','#bce7ed','#253e60'],
 ['#1b142c','#8c4157','#ffbc88','#374965'],
 ['#0b2138','#326477','#afddd5','#2f4558'],
 ['#2d1736','#913748','#fac583','#713d4c'],
 ['#130920','#3b2f5e','#f0d9bf','#32253e']
];
function stage(g){
 const {s,c,w,h,z,pan,floor}=g;
 if(!g.cache)g.cache=scenery(g);
 c.drawImage(g.cache,-12-pan*.095,0,w+168,h);
 c.save();c.translate(w*.5-pan*z,floor);c.scale(z,z);
 for(let x=-200;x<1600;x+=96){
  c.fillStyle='#162638';c.fillRect(x-3,-41,7,48);c.fillRect(x,-28,97,5);c.fillRect(x,-16,97,4);
  c.fillStyle='#c6eaff';c.fillRect(x,-29,96,2);
  R.rect(c,x-5,-44,11,4,2,'#dceaff');
 }
 for(const x of [0,1360]){
   c.fillStyle='#332132';c.fillRect(x-9,-318,18,322);
   c.fillStyle='#a6382e';c.fillRect(x-8,-318,6,322);
   for(let j=0;j<11;j++)c.fillRect(x-10,-274+j*24,20,4);
 }
 for(const x of [28,330,680,1030,1330]){
   let swing=Math.sin(s.t*1.42+x)*.08;
   c.save();c.translate(x,-41);c.rotate(swing);
   line(c,'#162638',4,0,0,0,-76,27,-76);line(c,'#422536',1,20,-76,20,-62);
   R.glow(c,20,-49,50,'#ff8f41b5');
   oval(c,20,-49,10,14,'#e53b2b');oval(c,20,-49,7,12,'#ffae4c');oval(c,20,-49,4,10,'#fff4b1');
   line(c,'#511f26',3,13,-62,27,-62);line(c,'#511f26',3,13,-36,27,-36);
   line(c,'#c4412b',1.8,20,-36,19,-20);c.restore()
 }
 c.restore();
 c.fillStyle=R.grad(c,floor,h-floor,'#334663','#142a42','#0b1424');c.fillRect(0,floor,w,h-floor);
 c.save();c.translate(w/2-pan*z,floor);c.scale(z,z);
 for(let i=-600;i<2000;i+=36){
   poly(c,[i,1,i+35,1,i+42,12,i+4,12],i%72?'#b5d3e8':'#a1c5db');
   c.fillStyle=i%72?'#485e73':'#526577';c.fillRect(i+4,13,35,7);
 }
 c.fillStyle='#f5fdff';c.fillRect(-600,-2,2600,4);
 for(let i=-660;i<2060;i+=60){
   c.strokeStyle='#61718766';c.lineWidth=.8;c.strokeRect(i,21,59,22);
   line(c,'#0c182939',3,i,59,i+49,59);line(c,'#8ba4b02a',1,i,76,i+30,76);
 }
 c.restore()
}
function warrior(c,e,s,f,ms,ghost=false){
 const hero=e===s.p,type=hero?-1:e.type,big=type===5||type===3;
 const main=e.hit>0?'#ffdddd':hero?'#254975':f[type].color,dark=hero?'#101f41':'#212038',trim=hero?'#dffaff':big?'#ffbc55':'#c8b9a0';
 const scarf=hero?'#ff4235':type===5?'#fb842d':'#301a30';
 const running=hero?e.walk:e.step,k=hero?1:ms(type),swing=hero?e.swing:e.attack,roll=hero&&e.dash>0;
 const swingAngle=hero?e.combo===2?1:-1:1;
 const step=running*Math.sin(e.step+(hero?0:e.anim*12)),t=s.t;
 c.save();c.translate(e.x,-e.y);
 if(!ghost)oval(c,0,e.y+4,30*k,4.4,'#10233b66');
 c.scale(k*e.face,k);
 if(roll)c.transform(1,0,-.31,.65,0,0);
 if(big){
   const col=type===5?'#fe4d30':'#ac5720';
   R.glow(c,0,-48,61,col+'7a');
   for(let j=0;j<7;j++){
     let h=t*1.75+j*TAU/7;
     const x=Math.cos(h)*34,y=Math.sin(h)*30;
     poly(c,[x-3,y-54,x,y-64,x+3,y-54,x,y-48],col);
   }
 }
 const lean=hero&&e.guard?-.1:running*.12;
 const bob=Math.sin(t*4)*1.3-Math.abs(step)*3;
 c.translate(0,-bob);c.transform(1,0,-lean,1,0,0);
 c.lineCap='round';
 for(let j of [-1,1]){
  const knee=j*(8+step*8),foot=j*(11+step*10),height=e.y>4?j===1?-15:-7:Math.min(0,-step*j*8);
  line(c,dark,9,j*3,-30,knee,-17+height*.4,foot,height-2,foot+5,height-2);
  line(c,trim,2,knee,-13+height*.4,foot,height-4);
 }
 const tail=Math.sin(t*5)*5,fly=running*18+(roll?24:0);
 poly(c,[-8,-54,-23-fly,-43+tail,-46-fly,-20-tail,-30,-24,-26,-7,1,-22],dark);
 poly(c,[-4,-43,-12,-16,-32-fly,-12+tail,-20,-31,-10,-50],main);
 line(c,trim,1.5,-7,-43,-19,-30,-32-fly,-12+tail);
 poly(c,[-11,-54,10,-54,11,-35,19,-17,1,-19,-11,-13,-14,-23,-9,-36],main);
 poly(c,[-11,-54,9,-42,2,-39],trim);
 line(c,scarf,5,-11,-33,11,-35);line(c,'#ffcf6a',2,3,-35,7,-35);
 poly(c,[-10,-53,-33-fly,-60+tail,-59-fly,-51,-46-fly,-49,-24,-53+tail,-9,-48],scarf);
 oval(c,0,-64,11,12,dark);oval(c,3,-63,8.7,9,hero?'#ffe0c4':'#c9946c');
 if(hero){
   poly(c,[-10,-68,-23,-71,-43-fly,-60+tail,-32,-59,-7,-65],dark);
   oval(c,-6,-75,5,7,dark);line(c,scarf,2,-9,-71,-4,-72);
   poly(c,[-12,-62,-13,-70,1,-77,13,-69,6,-69,3,-61,1,-66,-5,-56,-7,-49],dark);
   line(c,'#627faa',1.6,-10,-70,-2,-74,4,-72);
 }else{
   poly(c,[-18,-64,-8,-75,0,-80,14,-71,18,-64],trim);
   line(c,main,3,-18,-65,18,-65,14,-64);
   if(big)for(const n of [-1,1])poly(c,[n*7,-71,n*14,-89,n*14,-71],trim);
 }
 line(c,hero?'#171d32':'#fb5235',1.9,6,-65,10,-66);
 poly(c,[-8,-60,12,-61,10,-54,0,-51,-10,-55],hero?'#b6e0ed':'#27263e');
 c.save();c.translate(8,-44);
 const theta=hero&&e.guard?-1.05:swing>0?(.5-swing/.22)*2.4*swingAngle:e.cast>0?-1.65:hero?-.28:-.12;
 c.rotate(theta);
 line(c,dark,9,0,-4,9,4,19,0);line(c,main,6,0,-4,9,4,18,0);
 line(c,trim,4,16,-3,16,3);
 if(type===2){
    c.strokeStyle='#ffcc83';c.lineWidth=3;c.beginPath();c.arc(0,0,36,-1.28,1.28);c.stroke();
    line(c,trim,1,10,-34,e.cast>0?-15:5,0,10,34);
    line(c,'#2d3341',2,-9,0,46,0);
 }else{
    line(c,'#302132',4,10,0,29,0);line(c,'#f8ca7a',3,23,-6,23,6);
    poly(c,[25,-2,67,-4,89,-10,79,-2,60,1,25,2],e.cast>0?'#ff9f72':trim);
    line(c,'#fff',1.3,25,-2,67,-4,89,-10);
 }
 if(swing>0&&type!==2){
   const col=hero?'#c7faff':'#ffa357';
   c.lineCap='round';for(const [radius,width,opacity] of [[78,22,'30'],[91,8,'75'],[99,2,'ff']]){
     c.beginPath();c.arc(0,0,radius,-1.27,1.04);c.lineWidth=width;c.strokeStyle=col+opacity;c.stroke();
   }
 }
 c.restore();
 if(hero&&e.guard){c.strokeStyle=e.ward?'#ffffff':'#7de2ff';c.lineWidth=3;c.beginPath();c.arc(0,-40,50,-1.26,1.26);c.stroke();R.glow(c,25,-45,43,'#70ddff91')}
 if(hero&&e.skill>0){
  for(let i=0;i<7;i++){const a=i*TAU/7+t*9;
    line(c,'#d1faff',3,Math.cos(a)*75,-40+Math.sin(a)*58,Math.cos(a+.14)*126,-38+Math.sin(a+.14)*92)}
 }
 c.restore();
}
function draw(g,stages,foes,ms,big){
 const {c,w,h,s,z,point}=g,p=s.p;
 let offset=0;
 if(s.enemies.length){
   const nearest=s.enemies.reduce((a,b)=>Math.abs(p.x-a.x)<Math.abs(p.x-b.x)?a:b);
   offset=L((nearest.x-p.x)*.25,-w*.16/z,w*.16/z);
 }
 g.pan+=.1*(L(p.x+offset,w*.36/z,1360-w*.36/z)-g.pan);
 const ground=g.floor,edge=point(0,0);
 c.save();stage(g);
 c.translate(edge.x,edge.y);c.scale(z,z);
 for(const e of s.enemies){
   if(e.cast>0){
    const danger=e.cast<.28;
    const col=danger?'#ff4427':'#ffb145';
    const r=e.action==='dash'?204:foes[e.type].reach;
    R.glow(c,e.x,-e.y-80,40,col+'af');
    if(e.action!=='quake'){
      c.fillStyle=col+'40';c.fillRect(e.x,-12,e.face*r,10);
      line(c,col,2,e.x,-3,e.x+e.face*r,-3);
    }else{c.fillStyle='#ff704800';c.fillStyle=col+'55';c.fillRect(e.x-265,-9,530,8)}
    if(danger)line(c,'#ffe8ba',1.7,e.x-33,-e.y-84,e.x+35,-e.y-84);
   }
   warrior(c,e,s,foes,ms);
 }
 for(const b of s.bolts){
   if(b.kind==='arrow')line(c,'#ff763f',4,b.x,-b.y,b.x-Math.sign(b.vx)*34,-b.y);
   if(b.kind==='wave'){
     const d=Math.sign(b.vx);
     poly(c,[b.x,-94,b.x+d*24,-42,b.x,-4,b.x+d*10,-42],'#9efcff');
   }
   R.glow(c,b.x,-b.y,24,b.kind==='wave'?'#7fdfffdd':'#ff5f29ee');
   if(b.kind==='ground')poly(c,[b.x-23,0,b.x,-24,b.x+18,0],'#ffba6e');
 }
 if(p.trail){
   const {from,to,time}=p.trail;
   const fade=time/.34;
   c.save();c.globalAlpha=fade;
   poly(c,[from,-59,to,-34,to,-51,from,-36],'#73efff88');
   line(c,'#eaffff',3,from,-51,to,-44);
   if(!g.reduce)for(let i=1;i<5;i++){
     c.globalAlpha=.29*fade;
     warrior(c,{...p,type:-1,x:from+(to-from)*i*.2},s,foes,ms,true)
   }
   c.restore();
 }
 if(p.dash>0)for(let i=3;i>0;i--){c.globalAlpha=.4-i*.08;warrior(c,{...p,type:-1,x:p.x-i*19*p.travel},s,foes,ms,true)}
 c.globalAlpha=1;warrior(c,p,s,foes,ms);c.restore();
 for(const e of s.enemies){
   const pos=point(e.x,e.y+88*ms(e.type)),x=L(pos.x,29,w-29),y=Math.max(71,pos.y);
   const v=big(e)?43:25;
   if(pos.x!==x){R.rect(c,x-27,y-26,54,19,4,'#341c28cf');R.txt(c,(pos.x<x?'‹ ':'')+foes[e.type].name+(pos.x>x?' ›':''),x,y-17,11,'#ffcc96')}
   R.rect(c,x-v,y-6,v*2,5,2,'#240b1b');R.rect(c,x-v,y-6,v*2*e.hp/e.max,5,2,'#fe6848');
   R.rect(c,x-v,y,v*2*Math.min(1,e.armor/e.guard),3,1,'#fff1bf');
   if(e.cast>0){
     const a=e.cast<.28;R.rect(c,x-25,y-34,50,22,5,a?'#dd4328':'#583e29d9');
     R.txt(c,e.action==='quake'?'跳跃':a?'弹反':e.action==='arrow'?'弓箭':e.action==='dash'?'突刺':'蓄力',x,y-23,12,'#fff')
   }else if(e.stun>0)R.txt(c,'破势',x,y-21,13,'#fff7a9')
 }
 if(!g.reduce)for(let i=0;i<74;i++){
   const v=(i*23+s.t*(17+i%9*3))%(h+8),u=(i*163+Math.sin(i+s.t*.67)*21+s.t*18+w)%w;
   if(i%6===0){c.save();c.translate(u,v);c.rotate(i+s.t);poly(c,[-7,0,1,-3,7,1,0,2],i%4?'#fb6b40':'#a3312e');c.restore()}
   else oval(c,u,v,1,1.2,'#ffffffa1');
 }
 const bx=10,bw=Math.min(260,w*.55);
 R.rect(c,bx,10,bw,66,9,'#08142ee3');
 R.txt(c,'生命 '+p.hp+' / '+p.max,21,25,12,'#fff','left');
 R.txt(c,'剑意 '+Math.floor(p.qi),bw,25,12,'#90eaff','right');
 for(const [i,n,col] of [[0,p.hp/p.max,'#f98272'],[1,p.qi/100,'#75dffe'],[2,p.stamina/100,'#ffcf83']]){
   R.rect(c,21,36+i*11,bw-22,6,3,'#ffffff24');R.rect(c,21,36+i*11,(bw-22)*n,6,3,col);
 }
 R.rect(c,w-128,10,118,51,9,'#08142edd');
 R.txt(c,stages[s.stage][0]+'  '+(s.stage+1)+'/5',w-69,25,13);
 R.txt(c,'击破 '+s.roundKills+' / '+stages[s.stage][3].length,w-69,44,12,'#c1e8ff');
 if(s.hits>1){R.txt(c,s.hits+' 连击',w-70,92,20,'#ffe4a9','center',900)}
 if(p.hit>0){c.strokeStyle=R.color('#ff694e',p.hit*3);c.lineWidth=16;c.strokeRect(0,0,w,h)}
 if(s.incoming){
   const left=s.incoming.side<0,quake=s.trial===3;
   const xx=quake?w*.5:left?59:w-59,yy=h*.39;
   R.rect(c,xx-53,yy-14,106,28,6,'#621c16dd');
   R.txt(c,quake?'震波夹击':left?'››　左侧来箭':'右侧来箭　‹‹',xx,yy-2,13,'#ffdd9f');
   R.rect(c,xx-45,yy+8,90*L(s.volley/1.15,0,1),3,1,'#ff976a')
 }
 if(p.riposte>0){
   R.rect(c,10,82,142,29,7,'#09182be5');R.txt(c,g.touch?'再按斩击 · 回风斩':'再按 J · 回风斩',81,95,13,'#a0f8ff');
   R.rect(c,19,105,124*p.riposte/.96,3,1,'#8cf3fc');
 }
 g.buttons.attack.classList.toggle('ready',p.riposte>0);
 g.cooldown('attack',0,p.riposte>0?'追击':'斩击');
 const cost=Math.max(30,60-s.buffs[7]*10);
 g.cooldown('dash',p.cool);g.cooldown('special',0,p.qi>=cost?'绝技':Math.ceil(p.qi)+'/'+cost);
 g.buttons.special.classList.toggle('ready',p.qi>=cost);
}
R.snow=draw;
})();