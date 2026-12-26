/* Hand-drawn action games, in the same 400-unit coordinate space as ArcadeKit. */
(() => {
'use strict';
const {TAU,clamp,rnd,pick,ink,white,aqua,yellow,coral,box,oval,dot,line,poly,label,tag,star,gem,sky,cloud,night,landscape,game}=window.ArcadeKit;
const {abs,min,max,sin,cos,hypot,floor,ceil,round,atan2,sqrt,PI}=Math;
const lastOf=list=>list[list.length-1];
const blue='#5297ff', violet='#9584fb', mint='#42dcad',pink='#ff91c2';
const colors=[coral,yellow,aqua,violet,blue];
function ring(c,x,y,r,color,width=2,start=0,end=TAU){
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.arc(x,y,r,start,end);c.stroke();
}
function transform(c,x,y,a,draw){
  c.save();c.translate(x,y);c.rotate(a);draw();c.restore();
}
function bead(c,x,y,r,col){
  dot(c,x,y,r,col);ring(c,x,y,r*.88,'#18264144',r*.23,.35,2.86);
  oval(c,x-r*.29,y-r*.41,r*.28,r*.16,'#fff9');
}
function bar(c,x,y,len,value,color=aqua){
  box(c,x,y,len,10,'#17264caa',5);box(c,x+2,y+2,(len-4)*clamp(value,0,1),6,color,4);
}
function guide(c,text,y=358){
  tag(c,text,200,y,Math.max(115,text.length*16+34));
}
function hint(c,x,y,a,col){
  transform(c,x,y,a,()=>poly(c,col,-5,-7,6,0,-5,7,-2,0));
}
function toast(c,text,x,y,color=white){
  label(c,text,x,y+2,18,ink);label(c,text,x,y,18,color);
}
function add(h,x,y,points,color=yellow){
  h.burst(x,y,color);h.sound(points>0?'pop':'bad');
}
function pathDist(x,y,a,b,u,v){
  const dx=u-a,dy=v-b,t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1),0,1);
  return hypot(x-a-t*dx,y-b-t*dy);
}
function desert(c,t=0){
  sky(c,'#ec7c76','#ffe8a1');dot(c,265,90,49,'#ffe38c');
  for(let i=0;i<5;i++)box(c,(i*113+37+t*4)%500-80,50+i*20,89,4,'#ffedaf80',2);
  for(let k=0;k<2;k++){
    for(let i=0;i<5;i++){
      const x=i*128-(t*(k+1)*12)%128,y=141+47*k+sin(i*14)*32,w=k?92:71;
      poly(c,k?'#c26c59':'#e39366',x-w,y+118,x-w*.48,y+56,x-w*.42,y,x+w*.39,y,x+w*.42,y+47,x+w,y+118);
    }
    box(c,0,226+66*k,400,174,'#e49857');
  }
  for(let i=0;i<6;i++)oval(c,i*105-t*51%105,343+sin(i)*23,109,90,'#ffbf64');
}
function fir(c,x,y,s=1){
  oval(c,x+6*s,y,18*s,6*s,'#5374a743');box(c,x-3*s,y-15*s,6*s,15*s,'#825e58');
  for(let i=0;i<3;i++){
    const r=(17-i*3)*s,v=y-(9+10*i)*s;
    poly(c,'#24756e',x-r,v,x+r,v,x,v-24*s);
    poly(c,'#b9efed',x-r*.7,v-7*s,x+r*.7,v-7*s,x,v-25*s);
  }
}

game('lunar','按住画面或空格向上喷气，左右键微调。落脚点对准绿色平台，着陆时横向速度低于 42，竖向速度低于 58。燃料有限。',h=>{
  const {c}=h,pad=rnd(230,310),hills=[0,22,17,40,39,7,26,13,31,36,13,21,8,18,13,0];
  let x=74,y=78,vx=48,vy=0,lit=false,fuel=100,live=false,drag=null,grounded=false;
  h.pad('L',['A','喷气'],'R');h.status('控制下降速度，瞄准绿台');
  const thrust=()=>lit&&fuel>0&&!grounded;
  function press(u){live=lit=true;drag=u??null;}
  function drop(){lit=false;drag=null;}
  return {
    physics:90,down:press,move(u){drag=u;},up:drop,cancel:drop,
    key(k){live=true;if(k==='A')press();else vx+=k==='L'?-6:6;},release(k){if(k==='A')drop();},
    tick(dt){
      if(!live)return;
      const turn=h.axis()||(drag===null?0:clamp((drag-x-vx*.65)/62,-1,1));
      vx=clamp(vx+(turn*125-vx*.51)*dt,-140,140);vy=clamp(vy+dt*(thrust()?-102:56),-102,230);
      if(thrust())fuel=max(0,fuel-dt*18);
      x+=vx*dt;y+=vy*dt;
      if(x<17||x>383){x=clamp(x,17,383);vx*=-.4;}
      if(y<63){y=63;vy=abs(vy)*.3;}
      h.status('燃料 '+ceil(fuel)+'%  ·  横速 '+round(abs(vx))+'  ·  竖速 '+round(abs(vy)));
      if(y>=327){
        const safe=abs(x-pad)<42&&abs(vx)<42&&vy<58;
        grounded=true;y=327;
        h.burst(x,346,safe?aqua:coral,24);
        h.score(safe?700+fuel*4-abs(x-pad)*2-vy:clamp(200-abs(x-pad)-vy,0,175));
        h.end(safe,safe?'安全着陆，剩余 '+round(fuel)+'% 燃料':abs(x-pad)>=42?'偏离了着陆台':'着陆速度过快');
      }
    },
    draw(t){
      night(c);dot(c,308,105,44,'#4173ce');ring(c,308,105,46,'#9ebcff66',4);
      for(let i=0;i<4;i++)oval(c,302+sin(i*4)*20,84+14*i,14,5,'#71c6cd');
      for(let i=0;i<15;i++)poly(c,'#494675',i*28,376,i*28,352-hills[i],i*28+28,352-hills[i+1],i*28+28,376);
      box(c,0,346,400,54,'#827da8');
      for(let i=0;i<15;i++)oval(c,i*32,353+(i*i*7)%44,12,4,'#575584');
      box(c,pad-54,345,108,13,ink,4);box(c,pad-54,344,108,6,aqua,3);
      for(let i=-1;i<=1;i++)hint(c,pad+i*23,367,-PI/2,aqua);
      bar(c,16,18,120,fuel/100,fuel>25?aqua:coral);
      tag(c,'横 '+round(abs(vx)),210,24,90);tag(c,'竖 '+round(abs(vy)),320,24,90);
      dot(c,246,24,4,abs(vx)<42?aqua:coral);dot(c,356,24,4,abs(vy)<58?aqua:coral);
      for(const k of [-1,1]){
        line(c,x,y,x+k*15,y+17,white,4);line(c,x+k*15-4,y+18,x+k*15+4,y+18,yellow,3);
      }
      if(thrust()){
        poly(c,yellow,x-7,y+10,x+7,y+10,x,y+31+sin(t*62)*5);
        poly(c,coral,x-5,y+10,x+5,y+10,x,y+21);
      }
      box(c,x-10,y+4,20,8,'#ef9143',3);box(c,x-16,y-12,32,18,white,5);dot(c,x,y-8,13,white);dot(c,x,y-8,10,ink);dot(c,x-3,y-11,4,aqua);
      if(!live)guide(c,'按住喷气，拖向绿台',222);
    }
  };
});

game('basket','按住拖动来调整投篮轨迹，松手出球。也可用左右键改变力度，空格出手。7 次投篮命中 4 球获胜，篮筐会逐渐移动。',h=>{
  const {c}=h,X=67,Y=292;
  let vx=208,vy=-384,rim=317,ry=181,phase=0,ball=null,n=0,hits=0,points=0,drag=false,wait=0;
  h.pad('L',['A','投篮'],'R');h.status('拖动调整虚线，松手投篮');
  function aim(u,v){if(!ball&&wait<=0){vx=clamp((u-X)*1.4,128,302);vy=clamp((v-Y)*2.06,-492,-314);}}
  function shoot(){
    if(ball||wait>0)return;
    ball={x:X,y:Y,vx,vy,scored:false};n++;h.sound(395);h.action('飞行中',true);
  }
  return {
    physics:120,
    down(u,v){if(!ball&&wait<=0){drag=true;aim(u,v);}},move(u,v){if(drag)aim(u,v);},
    up(){if(drag)shoot();drag=false;},cancel(){drag=false;},
    key(k){if(k==='A')shoot();else vx=clamp(vx+(k==='L'?-3:3),128,302);},
    tick(dt){
      if(wait>0){
        wait-=dt;
        if(wait<=0){if(n===7)return h.end(hits>=4,'7 次投篮命中 '+hits+' 球');h.action('投篮');}
        return;
      }
      phase+=dt*1.38;rim=300+sin(phase)*min(39,(n-(ball?1:0))*9);
      if(!ball){vx=clamp(vx+h.axis()*67*dt,128,302);return;}
      const p=ball,oldY=p.y;p.vy+=432*dt;p.y+=p.vy*dt;p.x+=p.vx*dt;
      if(p.x>=rim+24&&p.x<rim+39&&p.vx>0&&abs(p.y-(ry-35))<51){
        p.vx*=-.55;p.x=rim+23;h.sound('tap');
      }
      if(oldY<=ry&&p.y>ry&&abs(rim-p.x)<22){
        p.scored=true;hits++;points+=abs(p.x-rim)<9?150:100;h.score(points);add(h,rim,ry,1,pink);p.vx*=.15;
      }
      if(p.y>=384||p.x>429||p.x<-22){
        if(!p.scored)h.sound('bad');wait=.42;ball=null;h.action(p.scored?'进球！':'未命中',true);
        h.status('命中 '+hits+' / 4  ·  还剩 '+(7-n)+' 球');
      }
    },
    draw(t){
      sky(c,'#8b76dd','#ffc4c2');dot(c,91,89,42,'#ffd6a7');
      for(let i=0;i<14;i++){
        const y=183+46*sin(i*17);
        box(c,i*31,y,30,330-y,i%2?'#8062aa':'#73549c');
        for(let j=0;j<3;j++)box(c,i*31+4+j*8,y+8,5,9,'#f6bbbc');
      }
      box(c,0,320,400,80,'#dc8966');oval(c,304,342,103,27,'#ffa986');line(c,0,367,400,367,'#ffd8b6',3);
      line(c,rim+46,157,rim+46,331,'#5f425b',9);box(c,rim+36,96,10,96,white,3);
      for(let i=-3;i<=3;i++)line(c,rim+i*10,ry,rim+i*5,ry+45,'#fffc',2);
      for(let i=0;i<4;i++)line(c,rim-29+4*i,ry+3+13*i,rim+29-4*i,ry+3+13*i,white,1.4);
      if(!ball&&wait<=0){
        for(let i=1;i<=29;i++){const s=i*.048,y=Y+vy*s+216*s*s;if(y>359)break;dot(c,X+vx*s,y,2.65,'#fffc');}
        if(!n&&!drag)guide(c,'拖动调整虚线，再松手',357);
      }
      const p=ball||{x:X,y:Y};
      if(wait<=0)transform(c,p.x,p.y,ball?t*5:0,()=>{
        bead(c,0,0,14,'#ff8c37');ring(c,0,0,14,'#66333d',1.7);line(c,-13,0,13,0,'#7c383b');line(c,0,-13,0,13,'#7c383b');
        ring(c,16,0,11,'#7c383b',1.4,2.2,4.1);
      });
      box(c,rim-35,ry-3,74,7,'#ec4b65',3);box(c,rim-33,ry-3,68,2,'#ffb2b6');
      tag(c,'还剩 '+(7-n)+' 球',72,23,117);for(let i=0;i<4;i++)star(c,284+i*29,24,11,i<hits?yellow:'#654f95');
    }
  };
});

game('hook','钩子摆到目标方向时点击或按空格下钩。大金块值钱但回收慢，蓝钻最轻巧，石头没有分。40 秒带回 700 分宝藏。',h=>{
  const {c}=h,loot=[];
  for(let i=0;i<15;i++){
    const type=i%5===2?2:i%4===0?1:0;
    loot.push({x:45+(i%5)*77+rnd(-13,13),y:162+floor(i/5)*90+rnd(-17,17),r:[15,23,13][type],type});
  }
  let t=0,angle=0,len=24,mode=0,payload=null,points=0,started=false,left=40;
  const head=()=>[200+len*sin(angle),51+len*cos(angle)];
  h.pad(['A','下钩']);h.status('瞄准金块，点击下钩');
  function cast(){if(!mode){started=true;mode=1;h.action('下探中',true);h.sound('tap');}}
  function drawLoot(x,y,p){
    if(p.type===2){
      poly(c,'#52cef5',x-14,y-4,x-8,y-12,x+8,y-12,x+14,y-4,x,y+14);
      poly(c,'#cdfbff',x-8,y-12,x+8,y-12,x,y+3);
    }else if(p.type===1){bead(c,x,y,p.r,'#a29291');dot(c,x+6,y-5,5,'#786a76');}
    else {gem(c,x,y,p.r);star(c,x+10,y-9,6,white);}
  }
  return {
    physics:90,key:cast,down:cast,
    tick(dt){
      if(started&&(left-=dt)<=0)return h.end(points>=700,'带回了价值 '+points+' 分的宝藏');
      if(!mode){t+=dt;angle=sin(t*1.79)*1.08;}
      else if(mode===1){
        len+=dt*356;const [x,y]=head();
        const i=loot.findIndex(p=>hypot(x-p.x,y-p.y)<=p.r+7);
        if(i!==-1||x<11||x>389||y>389){
          if(i!==-1){payload=loot.splice(i,1)[0];h.sound(360);}
          mode=2;h.action('回收中',true);
        }
      }else {
        len-=dt*(payload?[139,88,217][payload.type]:321);
        if(len<24){
          len=24;mode=0;h.action('下钩');
          if(payload){
            const pts=[100,0,160][payload.type];points+=pts;h.score(points);add(h,200,62,pts);payload=null;
            if(points>=700)return h.end(true,'提前 '+ceil(left)+' 秒完成采矿');
          }
        }
      }
      h.status('剩余 '+ceil(left)+' 秒  ·  宝藏 '+points+' / 700');
    },
    draw(){
      sky(c,'#593646','#221f37');
      for(let i=0;i<32;i++){const u=i*147%400,v=i*i*13%325+75;box(c,u,v,23,7,'#ffffff0a',3);}
      for(let i=0;i<20;i++)poly(c,'#794a43',i*21,38,i*21+26,38,i*21+13,62+sin(i*17)*31);
      box(c,0,0,400,39,'#a95e3c');box(c,0,33,400,8,'#d39151');box(c,173,17,54,33,'#eb9c46',6);
      for(const p of loot)drawLoot(p.x,p.y,p);
      const [x,y]=head();
      line(c,200,47,x,y,'#f3e5bf',3);bead(c,200,44,14,'#98736a');
      if(payload)drawLoot(x,y,payload);
      transform(c,x,y,-angle,()=>{for(const s of [-1,1]){line(c,0,-6,s*12,4,'#d4e1fc',4);line(c,s*12,4,s*7,14,'#d4e1fc',4);}});
      tag(c,ceil(left)+' 秒',68,21,103);tag(c,points+' / 700',323,21,125);
      if(!started)guide(c,'点击下钩，避开石头',375);
    }
  };
});

game('ski','左右拖动或按方向键滑雪，通过蓝红旗门收分，避开雪松。滑完 20 道旗门，至少穿过 13 道，碰到三棵树就会退赛。',h=>{
  const {c}=h,rows=[],trail=[];
  let x=200,target=200,vx=0,live=false,passed=0,n=0,hit=0,prev=200,scroll=0,inv=0;
  h.pad('L',['A','出发'],'R');h.status('从红蓝旗门中间穿过');
  function gate(y){
    const u=clamp(prev+rnd(-145,145),85,315),side=u>200?-1:1;
    prev=u;rows.push({x:u,y,trees:[u+side*117,u+side*160]});
  }
  // Queue rows in travel order. Spawn behind the last visible gate.
  gate(228);gate(424);
  function drag(u){live=true;target=clamp(u,18,382);}
  return {
    physics:80,down:drag,move:drag,
    key(k){live=true;if(k!=='A')target=clamp(target+(k==='L'?-18:18),18,382);},
    tick(dt){
      if(!live)return;
      inv-=dt;
      target=clamp(target+h.axis()*289*dt,18,382);
      vx+=clamp((target-x)*13-vx,-1800*dt,1800*dt);vx=clamp(vx,-320,320);x=clamp(x+vx*dt,18,382);
      const speed=158+n*5,dy=dt*speed;scroll+=dy;
      for(const p of trail)p.y-=dy;
      if(!trail.length||lastOf(trail).y<100)trail.push({x,y:104});
      if(trail[0].y<0)trail.shift();
      for(const row of rows){
        row.y-=dy;
        if(!row.done&&row.y<=104){
          row.done=true;n++;
          if(abs(x-row.x)<50){passed++;h.score(passed*100);add(h,x,108,1,blue);}
          else h.sound('tap');
          if(n>=20)return h.end(passed>=13,'穿过 '+passed+' 道旗门');
        }
        if(inv<=0&&abs(row.y-104)<14&&row.trees.some(u=>abs(u-x)<19)){
          hit++;inv=1;add(h,x,103,0,coral);
          if(hit>=3)return h.end(false,'碰到了雪松，已穿过 '+passed+' 道旗门');
        }
      }
      if(rows[0].y<-36)rows.shift();
      if(lastOf(rows).y<232)gate(lastOf(rows).y+196);
      h.action(passed+' / 13',true);
      h.status('旗门 '+n+' / 20  ·  剩余机会 '+(3-hit));
    },
    draw(t){
      sky(c,'#c5e5fb','#f7fbff');
      for(let i=0;i<14;i++){
        const y=i*54-66-scroll%54,seq=floor(scroll/54)+i;
        fir(c,8+sin(seq)*6,y,.95);fir(c,392-sin(seq)*6,y+31,1.15);
        box(c,56+seq*134%306,y,9,2,'#8ac8e972',1);
      }
      for(const p of trail){dot(c,p.x-5,p.y,1.9,'#88c3eb');dot(c,p.x+5,p.y,1.9,'#88c3eb');}
      for(const p of rows){
        for(const u of p.trees)fir(c,u,p.y,1.12);
        line(c,p.x-49,p.y,p.x+49,p.y,'#388bba50',3);
        for(const k of [-1,1]){
          const u=p.x+k*50;
          line(c,u,p.y,u-2,p.y-39,ink,3);poly(c,k<0?'#ee4a63':'#336de2',u-2,p.y-39,u+k*23,p.y-30,u-1,p.y-22);
        }
      }
      if(inv<=0||sin(t*21)>-.32)transform(c,x,95,-vx/550,()=>{
        oval(c,4,8,14,7,'#407ec244');
        for(const k of [-1,1]){
          line(c,6*k,-13,k*6,18,'#27547d',4);line(c,11*k,-1,18*k,-15,ink,1.8);dot(c,11*k,-1,4,coral);
        }
        box(c,-9,-8,18,19,'#fd6e50',6);dot(c,0,-7,10,yellow);box(c,-9,-6,18,7,ink,4);box(c,-5,-5,6,3,aqua,1);
      });
      if(!live)guide(c,'拖动滑雪，穿过旗门',344);
    }
  };
});

game('runner','点击上跳或按空格，可在空中再跳一次。按住下蹲钻过飞鸟。收集金币并跑完 500 米，碰撞会损失体力。',h=>{
  const {c}=h,items=[];let y=309,vy=0,jumps=0,dist=0,live=false,duck=false,life=3,shield=0,coins=0,next=260;
  h.pad(['D','下蹲'],['A','跳跃']);h.status('双跳越过仙人掌，下蹲躲飞鸟');
  function jump(){
    live=true;
    if(jumps>=2)return;
    vy=-391;jumps++;h.burst(80,y,'#ffedbc',5);h.sound(375+jumps*71);
  }
  function spawn(){
    const kind=dist>51?pick(['bird','cactus','cactus','rock']):'cactus';
    items.push({x:431,kind,y:kind==='bird'?273:kind==='rock'?292:286});
    for(let i=0;i<4;i++)items.push({x:374+38*i,y:kind==='bird'?297:201+abs(i-1.5)*22,kind:'coin'});
    next=rnd(288,359);
  }
  return {
    physics:90,down:jump,key(k){if(k==='A')jump();else live=duck=true;},release(k){if(k==='D')duck=false;},
    tick(dt){
      if(!live)return;
      const dx=(209+dist*.211)*dt;
      dist+=dx*.087;next-=dx;shield-=dt;
      if(next<=0)spawn();
      vy+=dt*(duck?2100:746);y+=vy*dt;
      if(y>=309){y=309;vy=0;jumps=0;}
      const top=y-(duck?21:44);
      for(let i=items.length-1;i>=0;i--){
        const p=items[i];p.x-=dx;
        if(p.x<-28){items.splice(i,1);continue;}
        if(abs(p.x-79)>23)continue;
        if(p.kind==='coin'){
          if(p.y>top-10&&p.y<y+10){coins++;items.splice(i,1);add(h,p.x,p.y,1);}
        }else if(shield<=0&&p.y+(p.kind==='bird'?10:23)>top&&p.y-18<y){
          shield=1.26;life--;add(h,80,y-22,0,coral);
          if(!life)return h.end(false,'跑了 '+floor(dist)+' 米，收集 '+coins+' 枚金币');
        }
      }
      h.score(min(500,dist)+coins*12);
      h.status('体力 '+life+'  ·  '+floor(min(500,dist))+' / 500 米  ·  金币 '+coins);
      if(dist>=500)return h.end(true,'抵达绿洲！收集 '+coins+' 枚金币');
    },
    draw(t){
      desert(c,dist/14);
      box(c,0,310,400,90,'#b96b4c');box(c,0,310,400,13,'#e89c52');
      for(let i=0;i<13;i++)box(c,i*39-dist/.087%39,329+i*17%50,12,5,'#e99a63',3);
      for(const p of items){
        const {x,y:v,kind}=p;
        if(kind==='coin')gem(c,x,v,9);
        else if(kind==='bird'){
          oval(c,x,v,14,8,ink);dot(c,x-9,v-3,2,white);
          poly(c,'#493d62',x-5,v,x+17,v-21*sin(t*17),x+8,v);
          poly(c,yellow,x-13,v-4,x-21,v,x-13,v+2);
        }else if(kind==='rock')poly(c,'#795552',x-19,310,x-14,280,x+4,274,x+18,286,x+21,310);
        else {
          box(c,x-7,264,14,46,'#217664',7);
          for(const k of [-1,1]){line(c,x,288,x+k*15,288,'#217664',7);line(c,x+k*15,288,x+k*15,276+4*k,'#217664',7);}
          star(c,x,266,6,pink);
        }
      }
      oval(c,81,310,21,4,'#6b35294f');
      if(shield<=0||sin(t*31)>0)transform(c,79,y,0,()=>{
        if(duck)c.scale(1.36,.47);
        for(const k of [-1,1])line(c,0,-13,k*(jumps?9:sin(t*22)*10),-2,ink,6);
        box(c,-9,-32,18,21,blue,7);box(c,-11,-46,25,22,'#ffe0ae',8);dot(c,8,-36,2.5,ink);
        box(c,-13,-48,28,11,ink,4);box(c,-14,-30,26,6,coral,2);line(c,-8,-27,-30,-25+3*sin(t*18),coral,5);
      });
      bar(c,19,18,249,dist/500,yellow);for(let i=0;i<3;i++)star(c,312+26*i,23,10,i<life?white:'#763649');
      if(!live)guide(c,'点击跳跃，可空中再跳');
    }
  };
});

game('jump','小兔落到云朵会自动起跳。拖动或按左右键调整落点，左右两侧相通。金色弹簧让你跳得更高，升到 120 米获胜。',h=>{
  const {c}=h,steps=[{x:200,y:345,w:95}],wrap=x=>(x+400)%400;
  let x=200,y=345,vx=0,vy=0,aim=null,live=false,dist=0;
  function populate(){
    while(lastOf(steps).y>0){
      const p=lastOf(steps);
      steps.push({x:wrap(p.x+pick([-1,1])*rnd(53,112)),y:p.y-rnd(54,78),w:rnd(70,93),spring:Math.random()<.16});
    }
  }
  populate();h.pad('L',['A','起跳'],'R');h.status('左右移动，落在云朵上');
  function go(){if(!live){live=true;vy=-392;h.sound('pop');h.action('自动跳',true);}}
  function drag(u){go();aim=clamp(u,0,400);}
  return {
    physics:90,key(k){go();aim=null;if(k!=='A')vx=k==='L'?-170:170;},down:drag,move:drag,
    tick(dt){
      if(!live)return;
      const dest=aim===null?h.axis()*288:clamp((wrap(aim-x+200)-200)*13,-324,324);
      vx+=(dest-vx)*min(1,dt*15);x=wrap(x+vx*dt);
      const old=y;
      vy+=dt*652;y+=dt*vy;
      if(vy>0){
        for(const p of steps){
          if(old<=p.y&&y>=p.y&&abs(wrap(p.x-x+200)-200)<p.w/2+9){
            y=p.y;vy=p.spring?-513:-392;h.sound(p.spring?832:519);h.burst(x,y,p.spring?yellow:white,6);break;
          }
        }
      }
      if(y<153){
        const d=153-y;y=153;dist+=d/15;
        for(const p of steps)p.y+=d;
        while(steps[0].y>419)steps.shift();
        populate();h.score(dist*10);h.status('高度 '+floor(dist)+' / 120 米');
        if(dist>=120)return h.end(true,'登上云顶！');
      }
      if(y>445)return h.end(false,'最高到达 '+floor(dist)+' 米');
    },
    draw(t){
      sky(c,'#438ad8','#b4eeef');dot(c,309,58,32,'#ffe69a');
      for(let i=0;i<4;i++)cloud(c,73+i*92,(i*91+dist*3)%440-10,68);
      for(const p of steps)for(const shift of [-400,0,400]){
        const u=p.x+shift;
        if(u<-56||u>456)continue;
        box(c,u-p.w/2,p.y+2,p.w,14,'#689edc',9);box(c,u-p.w/2,p.y,p.w,12,white,7);
        if(p.spring){box(c,u-13,p.y-4,26,8,yellow,4);hint(c,u,p.y-12,-PI/2,'#e6a01f');}
      }
      transform(c,x,y,clamp(vx/1100,-.2,.2),()=>{
        oval(c,0,-11,12,12,'#fdf3ff');
        for(const k of [-1,1]){
          oval(c,k*7,-37,5,13,white);oval(c,k*7,-38,2.5,8,pink);
        }
        oval(c,0,-22,16,13,white);
        for(const k of [-1,1]){dot(c,k*6,-21,2.3,ink);oval(c,k*7,-3,5,4,'#ffe2ed');}
        dot(c,0,-18,2,pink);box(c,-10,-13,21,5,coral,2);
      });
      tag(c,floor(dist)+' 米',56,24,84);
      if(!live)guide(c,'拖动小兔，踩云向上',233);
    }
  };
});

function fruit(c,x,y,k,r=20){
  if(k===4){
    line(c,x,y-r*.7,x+8,y-r*1.36,ink,5);star(c,x+10,y-r*1.36,8,yellow);
    bead(c,x,y,r,'#42415f');label(c,'!',x,y,22,coral);return;
  }
  bead(c,x,y,r,[coral,'#ff9b38',mint,violet][k]);
  if(k===2)for(let i=-1;i<=1;i++)line(c,x+i*r*.44,y-r*.7,x+i*r*.44,y+r*.7,'#188d7277',3);
  poly(c,'#96ea66',x,y-r*.82,x+3,y-r*1.43,x+13,y-r*1.33,x+9,y-r*.91);
}
game('slice','用鼠标或手指划过飞起的水果。连切有额外得分，碰到炸弹扣 60 分。35 秒拿到 500 分过关。',h=>{
  const {c}=h,items=[],trail=[];
  let time=35,live=false,spawn=0,score=0,combo=0,span=0;
  h.pad(['A','开始切水果']);h.status('拖动划过水果，躲开炸弹');
  function swipe(x,y){
    live=true;h.action('划动切水果',true);
    const a=lastOf(trail)||{x,y};
    for(const p of items){
      if(p.cut||pathDist(p.x,p.y,a.x,a.y,x,y)>p.r+3)continue;
      p.cut=true;span=.38;
      if(p.k===4){score=max(0,score-60);combo=0;h.burst(p.x,p.y,coral,28);h.sound('bad');}
      else {combo++;score+=10+min(combo-1,6)*5;h.sound(412+combo*45);h.burst(p.x,p.y,colors[p.k],17);}
      h.score(score);
    }
    trail.push({x,y,life:.16});
  }
  return {
    key(){live=true;h.action('划动切水果',true);},down(x,y){trail.length=0;swipe(x,y);},move:swipe,
    tick(dt){
      if(!live)return;
      time-=dt;span-=dt;spawn-=dt;
      if(span<0)combo=0;
      if(spawn<=0){
        const count=pick([2,3,3,4]);
        for(let i=0;i<count;i++){
          const x=rnd(32,368);
          items.push({x,y:435+i*19,vx:(200-x)*.62+rnd(-57,57),vy:rnd(-627,-470),k:i!==0&&Math.random()<.2?4:floor(rnd(0,4)),r:rnd(19,26)});
        }
        spawn=rnd(.82,1.3);
      }
      for(let i=items.length-1;i>=0;i--){
        const p=items[i];p.vy+=540*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
        if(p.cut||p.y>530)items.splice(i,1);
      }
      for(const p of trail)p.life-=dt;
      while(trail.length&&trail[0].life<0)trail.shift();
      h.status('剩余 '+max(0,ceil(time))+' 秒  ·  '+score+' / 500 分');
      if(time<=0)return h.end(score>=500,'果园挑战，获得 '+score+' 分');
    },
    draw(){
      sky(c,'#352342','#633044');
      for(let i=0;i<9;i++){box(c,50*i,0,3,400,'#1b1d3455');box(c,50*i+4,0,1,400,'#fff1');dot(c,50*i+12,25,3,'#19173466');}
      for(const p of items)if(!p.cut)fruit(c,p.x,p.y,p.k,p.r);
      if(!live){
        for(let k=0;k<5;k++)fruit(c,58+k*71,174+sin(k*2)*36,k,24);
        guide(c,'挥指划过水果，避开炸弹',301);
      }
      for(let i=1;i<trail.length;i++){
        const a=trail[i-1],b=trail[i];line(c,a.x,a.y,b.x,b.y,'#b4f8ff77',b.life*85);line(c,a.x,a.y,b.x,b.y,white,b.life*40);
      }
      if(combo>1)toast(c,'连切 × '+combo,200,50,yellow);
      bar(c,20,374,360,time/35,time<6?coral:aqua);
    }
  };
});

game('pin','点击发射。按住画面左、右半边或方向键操纵挡板。击中发亮的彩色弹簧得分，挥动挡板救球可重新点亮全部弹簧。3 颗弹珠拿到 800 分过关。',h=>{
  const {c}=h,bumpers=[[118,113,30,pink],[282,113,30,blue],[200,194,34,yellow],[81,218,20,aqua],[319,218,20,aqua]],pads=[0,0];
  const walls=[[17,43,54,14],[346,14,383,43],[17,255,110,320],[383,255,290,320]];
  let x=365,y=221,vx=0,vy=0,live=false,balls=3,score=0,finger=-1,cool=0,lit=0;
  h.pad(['L','左挡板'],['A','发射'],['R','右挡板']);h.status('把握时机，弹起钢珠');
  function launch(){
    if(live)return;
    x=365;y=219;vx=-48;vy=-562;live=true;h.action('双弹',false);h.sound(340);
  }
  const flipper=i=>[i?290:110,320,i?227:173,355-pads[i]*84];
  function collide([a,b,u,v],boost=0){
    const dx=u-a,dy=v-b,m=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy),0,1);
    const px=x-a-dx*m,py=y-b-dy*m,d=hypot(px,py);
    if(d>=17||d===0)return;
    const nx=px/d,ny=py/d,speed=vx*nx+vy*ny;
    x+=nx*(17-d);y+=ny*(17-d);
    if(speed<0){vx-=1.82*nx*speed;vy-=1.82*ny*speed;}
    if(boost&&ny<-.15){
      vy=-480-m*74;vx+=nx*155;
      if(lit<=0){
        lit=.25;score+=100;h.score(score);h.sound(770);h.burst(x,y,yellow);
        for(const p of bumpers)p[5]=false;
      }
    }
  }
  return {
    physics:190,down(u){launch();finger=u<200?0:1;},move(u){finger=u<200?0:1;},up(){finger=-1;},cancel(){finger=-1;},
    key:launch,
    tick(dt){
      if(!live)return;
      cool-=dt;lit-=dt;
      vy+=dt*622;x+=vx*dt;y+=vy*dt;
      if(x<25||x>375){x=clamp(x,25,375);vx*=-.91;}
      if(y<24){y=24;vy=abs(vy)*.92;}
      for(const w of walls)collide(w);
      for(let i=0;i<2;i++){
        const active=finger===i||h.held.has(i?'R':'L')||h.held.has('A');
        const old=pads[i];pads[i]=clamp(old+dt*(active?13:-8),0,1);
        collide(flipper(i),pads[i]>old);
      }
      for(const p of bumpers){
        const [u,v,r,col]=p,dx=x-u,dy=y-v,d=hypot(dx,dy);
        if(d>=r+10||d<.001)continue;
        x=u+dx*(r+10)/d;y=v+dy*(r+10)/d;
        vx=dx/d*397+rnd(-30,30);vy=dy/d*397;
        if(!p[5]){
          p[4]=.14;p[5]=true;score+=r===34?120:70;h.score(score);h.sound(511+r*8);h.burst(x,y,col,7);
        }else if(cool<=0){h.sound('tap');cool=.15;}
      }
      for(const p of bumpers)p[4]=max(0,(p[4]||0)-dt);
      vx=clamp(vx,-472,472);vy=clamp(vy,-602,620);
      h.status('钢珠 '+balls+'  ·  '+score+' / 800 分'+(lit>0?'  ·  挡板救球！':''));
      if(score>=800)return h.end(true,'弹珠连击，获得 '+score+' 分');
      if(y>410){
        if(--balls<=0)return h.end(false,'弹珠用完，获得 '+score+' 分');
        h.sound('bad');live=false;x=365;y=221;pads.fill(0);h.action('再发射');
      }
    },
    draw(t){
      night(c,t*.11);
      line(c,17,43,17,255,violet,11);line(c,383,43,383,255,violet,11);line(c,54,14,346,14,violet,11);
      for(const w of walls)line(c,...w,violet,12);
      ring(c,200,176,126,'#7378ee55',3);
      for(let i=0;i<24;i++){const a=TAU*i/24;dot(c,200+125*cos(a),176+125*sin(a),3,i%3===floor(t*6)%3?yellow:'#b3a5f955');}
      for(const [u,v,r,col,flash,dim] of bumpers){
        dot(c,u,v,r+4,'#151639');dot(c,u,v,r,flash?white:dim?'#504c76':col);
        dot(c,u,v,r-6,'#35325c');star(c,u,v,r*.55,dim?'#656080':col);
      }
      for(let i=0;i<2;i++){line(c,...flipper(i),i?aqua:coral,16);dot(c,i?290:110,320,5,white);}
      bead(c,x,y,10,'#e8f6ff');
      if(!live)guide(c,'点击发射，左右弹球',266);
    }
  };
});

const wrapAngle=a=>atan2(sin(a),cos(a));
game('gates','拖动光点绕中心旋转，或按左右键转向。瞄准收缩光环的缺口。穿过 15 道光环获胜，有三次机会。',h=>{
  const {c}=h,rings=[],orbit=78;
  let angle=-PI/2,aim=angle,live=false,count=0,life=3,next=angle,points=0;
  h.pad('L',['A','开始穿越'],'R');h.status('将白色光点对准缺口');
  function spawn(r){
    next+=rnd(-1.7,1.7);
    rings.push({r,a:next,speed:rnd(-.35,.35),size:max(.44,.72-.017*count),col:pick(colors)});
  }
  spawn(175);spawn(289);
  function steer(u,v){live=true;aim=atan2(v-200,u-200);}
  return {
    physics:90,down:steer,move:steer,key(k){live=true;if(k!=='A')aim=angle+(k==='L'?-.16:.16);},
    tick(dt){
      if(!live)return;
      if(h.axis())aim+=dt*h.axis()*4.75;
      angle+=clamp(wrapAngle(aim-angle),-dt*7,dt*7);
      for(const p of rings){
        p.r-=dt*(72+count*3.6);p.a+=dt*p.speed;
        if(!p.done&&p.r<=orbit){
          p.done=true;
          const d=abs(wrapAngle(angle-p.a)),ok=d<=p.size;
          add(h,200+orbit*cos(angle),200+orbit*sin(angle),ok?1:0,ok?aqua:coral);
          if(ok){count++;points+=d<p.size*.35?150:100;h.score(points);}
          else life--;
          if(!life||count>=15)return h.end(count>=15,'成功穿过 '+count+' 道光环');
        }
      }
      if(rings[0].r<8)rings.shift();
      if(lastOf(rings).r<190)spawn(lastOf(rings).r+114);
      h.action('机会 '+life,true);h.status('已穿过 '+count+' / 15 道光环');
    },
    draw(t){
      night(c,t*.19);
      for(const p of rings){
        c.globalAlpha=p.done?.22:1;
        const a=p.a+p.size,b=p.a+TAU-p.size;
        ring(c,200,200,p.r,p.col+'30',15,a,b);ring(c,200,200,p.r,p.col,5,a,b);
        for(const k of [a,b])dot(c,200+p.r*cos(k),200+p.r*sin(k),5,white);
      }
      c.globalAlpha=1;ring(c,200,200,orbit,'#c2caff66',1);
      for(let i=7;i>0;i--)dot(c,200+orbit*cos(angle-i*.075),200+orbit*sin(angle-i*.075),8-i,'#e5e9ff80');
      dot(c,200+orbit*cos(angle),200+orbit*sin(angle),10,white);label(c,count+'/15',200,200,24);
      if(!live)guide(c,'拖动光点，穿过缺口',325);
    }
  };
});

game('drift','小车自动绕场行驶。按住画面或空格向外漂，松手向内切，利用惯性跟随弯道。保持在路面上跑完 4 圈。',h=>{
  const {c}=h,trail=[];
  let a=0,r=140,speed=0,pressed=false,live=false,grip=100,score=0,dust=0;
  const road=u=>126+14*cos(u*2)+18*sin(u*3);
  const xy=(u,v)=>[200+cos(u)*v,200+sin(u)*v];
  h.pad(['A','按住外漂']);h.status('按住外漂，松手内切');
  function go(){pressed=live=true;}
  function release(){pressed=false;}
  function loop(color,width){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();
    for(let i=0;i<=160;i++){const u=i*TAU/160;c.lineTo(...xy(u,road(u)));}
    c.closePath();c.stroke();
  }
  return {
    physics:100,down:go,key:go,up:release,release,cancel:release,
    tick(dt){
      if(!live)return;
      const v=.79+a*.014;a+=dt*v;
      speed=clamp(speed+dt*((pressed?394:-394)-speed*2.9),-135,135);
      r=clamp(r+speed*dt,62,182);
      if((r===62&&speed<0)||(r===182&&speed>0))speed=0;
      const delta=abs(r-road(a));
      dust-=dt;
      if(delta>31){
        grip-=dt*14;
        if(dust<=0){h.burst(...xy(a,r),'#fed890',3);h.sound(147);dust=.24;}
      }else {grip=min(100,grip+dt*1.5);score+=dt*(delta<12?52:26);h.score(score);}
      if(!trail.length||a-lastOf(trail).a>.025)trail.push({a,r});
      if(trail.length>31)trail.shift();
      h.status('第 '+min(4,1+floor(a/TAU))+' / 4 圈  ·  耐久 '+max(0,ceil(grip))+'%');
      if(grip<=0||a>=4*TAU)return h.end(grip>0,'完成 '+min(4,floor(a/TAU))+' 圈，获得 '+floor(score)+' 分');
    },
    draw(){
      sky(c,'#53b597','#2f856b');
      for(let i=0;i<12;i++)fir(c,i%2?20:380,49+i*31,.73);
      loop('#235f56',81);loop(white,75);c.setLineDash([11,12]);loop(coral,75);c.setLineDash([]);
      loop('#444761',65);c.setLineDash([10,13]);loop('#e2e0ff88',2);c.setLineDash([]);
      for(let i=0;i<9;i++)for(let j=0;j<2;j++)box(c,308+i*7,194+j*7,7,7,(i+j)%2?white:ink);
      label(c,min(4,1+floor(a/TAU))+'/4',200,185,27);bar(c,154,207,92,grip/100,grip>30?aqua:coral);
      for(const p of trail)for(const k of [-5,5])dot(c,...xy(p.a,p.r+k),1.7,'#27274299');
      transform(c,...xy(a,r),a+PI/2-atan2(speed,r),()=>{
        for(const k of [-1,1]){box(c,-11,k*8-2,22,4,ink,2);box(c,10,k*4-2,6,4,white,1);}
        box(c,-15,-8,30,16,yellow,4);box(c,-6,-7,15,14,ink,2);box(c,-3,-7,7,14,coral,1);
        box(c,-17,-10,4,20,coral,1);
      });
      if(!live)guide(c,'按住向外漂，松手内切',315);
    }
  };
});

function soccer(c,x,y,r){
  bead(c,x,y,r,white);
  for(let i=0;i<5;i++){const a=TAU*i/5;dot(c,x+.75*r*cos(a),y+.75*r*sin(a),r*.19,ink);}
  dot(c,x,y,r*.34,ink);
}
game('keeper','看准射门方向，拖动手套扑球，或用方向键移动。球飞抵球门时手套要挡住落点。10 球扑出 6 个获胜。',h=>{
  const {c}=h;
  let x=200,y=165,u=x,v=y,tx=0,ty=0,n=0,stops=0,phase='ready',timer=0,message='',curve=0,duration=1.3;
  h.pad('L','U','D','R');h.status('点击球场开始守门');
  function kick(){
    tx=rnd(52,348);ty=rnd(83,245);curve=rnd(-58,58);phase='flight';timer=0;duration=1.42-n*.055;h.sound(262);
  }
  function move(a,b){u=clamp(a,40,360);v=clamp(b,72,251);if(phase==='ready')kick();}
  function ball(){
    const t=clamp(timer/duration,0,1);
    return [200+(tx-200)*t+sin(t*PI)*curve,344+(ty-344)*t-91*sin(t*PI),9+19*t];
  }
  return {
    down:move,move,key(k){if(phase==='ready')kick();move(u+(k==='L'?-16:k==='R'?16:0),v+(k==='U'?-16:k==='D'?16:0));},
    tick(dt){
      u=clamp(u+h.axis()*314*dt,40,360);v=clamp(v+(h.held.has('D')-h.held.has('U'))*314*dt,72,251);
      x+=clamp(u-x,-dt*565,dt*565);y+=clamp(v-y,-dt*565,dt*565);
      timer+=dt;
      if(phase==='flight'&&timer>=duration){
        const ok=hypot((x-tx)*.8,y-ty)<45;n++;
        if(ok){stops++;h.score(stops*100);}
        add(h,tx,ty,ok?1:0,ok?yellow:coral);message=ok?'扑救成功！':'进球了';phase='result';timer=0;
        h.status('扑出 '+stops+' / 6  ·  还剩 '+(10-n)+' 球');
      }else if(phase==='result'&&timer>.76){
        if(n>=10)return h.end(stops>=6,'10 次射门扑出 '+stops+' 球');
        kick();
      }
    },
    draw(){
      sky(c,'#486092','#76c29a');
      for(let i=0;i<180;i++)box(c,(i*173)%400,8+i*i%99,5,6,colors[i%5],2);
      for(let i=0;i<9;i++)box(c,0,109+i*34,400,34,i%2?'#3fa875':'#49b57b');
      box(c,24,52,352,212,'#1827514d');
      for(let i=0;i<17;i++)line(c,24+22*i,52,24+22*i,264,'#fffa',1);
      for(let i=0;i<11;i++)line(c,24,52+i*21,376,52+i*21,'#fffa',1);
      line(c,24,52,24,264,white,8);line(c,376,52,376,264,white,8);line(c,24,52,376,52,white,8);
      if(phase==='flight'){
        if(timer>.15)ring(c,tx,ty,18+12*(1-timer/duration),yellow,4);
        soccer(c,...ball());
      }else if(phase==='result'){soccer(c,tx,ty,26);guide(c,message,322);}
      else {soccer(c,200,311,20);guide(c,'拖动手套，挡住黄圈',365);}
      for(const k of [-1,1])transform(c,x+k*21,y,k*.32,()=>{
        box(c,-12,10,24,15,ink,4);box(c,-14,-14,28,28,yellow,8);
        for(let i=-1;i<=1;i++)box(c,i*9-4,-26+abs(i)*3,8,22,white,4);
        box(c,-k*14-4,-9,9,19,white,4);
      });
    }
  };
});

game('fishing','点击抛竿，浮标下沉时按住收线。绿色进度走满就能钓上鱼，张力过高会断线，适时松手。5 次机会钓到 3 条鱼。',h=>{
  const {c}=h;
  let mode='rest',wait=0,reel=false,tension=0,gain=0,fish=0,n=0,x=247,phase=0,reason='';
  h.pad(['A','抛竿']);h.status('等浮标下沉，再按住收线');
  function decide(ok,msg){
    reason=msg;n++;mode='result';wait=1.1;reel=false;
    if(ok){fish++;h.score(fish*150+floor(50*(1-tension)));}
    add(h,x,222,ok?1:0,ok?yellow:coral);h.action(msg,true);h.status('钓到 '+fish+' / 3  ·  还剩 '+(5-n)+' 次');
  }
  function press(){
    if(mode==='rest'){
      x=rnd(184,334);mode='wait';wait=rnd(1.2,3.32);gain=tension=phase=0;
      h.sound(390);h.action('等待咬钩');
    }else if(mode==='wait'&&wait>.08)decide(false,'收线太早');
    else if(mode==='bite'||mode==='reel'){mode='reel';reel=true;h.action('松开减压');}
  }
  function loose(){reel=false;if(mode==='reel')h.action('按住收线');}
  return {
    key:press,release:loose,down:press,up:loose,cancel:loose,
    tick(dt){
      wait-=dt;
      if(mode==='wait'&&wait<=0){mode='bite';wait=1.4;h.action('快收线！');h.sound(895);h.burst(x,199,white);}
      else if(mode==='bite'&&wait<=0)decide(false,'鱼游走了');
      else if(mode==='reel'){
        phase+=dt;
        tension=max(0,tension+dt*(reel?.59+.28*sin(phase*3.1):-.87));
        gain=clamp(gain+dt*(reel?.35:-.075),0,1);
        if(tension>=1||phase>15)decide(false,tension>=1?'鱼线断了':'鱼挣脱了');
        else if(gain>=1)decide(true,'钓到了！');
      }else if(mode==='result'&&wait<=0){
        if(fish>=3||n>=5)return h.end(fish>=3,'钓到了 '+fish+' 条鱼');
        mode='rest';h.action('再抛一竿');
      }
    },
    draw(t){
      landscape(c);box(c,0,165,400,235,'#3185a1');
      for(let i=0;i<36;i++)box(c,(i*157+sin(t+i)*11+400)%400,172+i*i*11%220,24,3,'#9ed8d868',2);
      for(let i=0;i<6;i++)box(c,0,275+i*21,118+i*8,19,'#a76449',3);
      const j=mode==='reel'?x*(1-gain)+125*gain:x;
      const y=mode==='bite'?229:199+sin(t*4)*3;
      line(c,43,303,144,104,'#5c3840',8);line(c,49,290,144,102,'#fbcb91',3);
      if(mode!=='rest'){
        line(c,144,104,j,y,white,1.8);oval(c,j,y+5,22+sin(t*6)*5,5,'#a0e6fb9e');
        box(c,j-5,y-20,10,28,white,5);box(c,j-5,y-20,10,15,coral,5);
        if(mode==='bite')toast(c,'！',j,174,yellow);
        if(mode==='reel'||mode==='result'&&reason==='钓到了！'){
          const v=mode==='reel'?242+sin(t*16)*7:165;
          poly(c,yellow,j+16,v,j+36,v-13,j+36,v+12);
          oval(c,j,v,24,13,'#ff994d');dot(c,j-12,v-3,4,ink);
        }
      }
      if(mode==='reel'){
        tag(c,'收线',61,26,78);bar(c,113,20,264,gain,aqua);tag(c,'张力',61,62,78);bar(c,113,56,264,tension,tension>.72?coral:yellow);
      }else guide(c,mode==='rest'?'点击抛竿':mode==='wait'?'耐心等待…':mode==='bite'?'上钩了，按住收线！':reason,341);
    }
  };
});

// Shared gesture for physical shots. Swipe direction sets the bearing, drag
// length sets the energy. A tap points at a specific spot with medium force.
function cue(h,origin,ready,shoot,title,initial=-PI/2){
  let angle=initial,power=.56,drag=null,charging=false;
  h.pad('L',['A',title],'R');
  function set(dx,dy){
    const d=hypot(dx,dy);
    if(d<6)return;
    angle=atan2(dy,dx);power=clamp(d/191,.06,1);
  }
  function fire(){
    if(ready()){shoot(angle,power);h.sound(321);}
    drag=null;charging=false;
  }
  function cancel(){drag=null;charging=false;}
  return {
    down(x,y){
      if(!ready())return;
      drag={x,y};
      const p=origin();
      if(hypot(x-p.x,y-p.y)>8)angle=atan2(y-p.y,x-p.x);
    },
    move(x,y){if(drag)set(x-drag.x,y-drag.y);},
    up(x,y){if(drag){set(x-drag.x,y-drag.y);fire();}},cancel,
    key(k){
      if(!ready())return;
      if(k==='A'){charging=true;power=.07;}else angle+=k==='L'?-.027:.027;
    },
    release(k){if(k==='A'&&charging)fire();},
    update(dt){
      if(!ready())return;
      angle+=dt*h.axis()*1.35;
      if(charging)power=min(1,power+dt*.76);
    },
    aim(){return {angle,power,active:!!drag||charging};},
    preview(len=125,col=white){
      const p=origin(),c=h.c;
      if(!ready())return;
      for(let i=18;i<len;i+=10)dot(c,p.x+i*cos(angle),p.y+i*sin(angle),2.1,col+'bb');
      hint(c,p.x+len*cos(angle),p.y+len*sin(angle),angle,col);
      if(drag){ring(c,drag.x,drag.y,11,'#ffffff8c',2);line(c,drag.x,drag.y,drag.x+cos(angle)*power*191,drag.y+sin(angle)*power*191,'#fff6',2);}
    },
    meter(y=379){
      tag(h.c,'力度 '+round(power*100)+'%',80,y,114);
      bar(h.c,150,y-5,220,power,power>.92?coral:yellow);
    }
  };
}
function glide(p,dt,drag){
  const v=hypot(p.vx,p.vy);
  if(v<.01)return;
  const s=max(0,v-drag*dt)/v;
  p.x+=p.vx*dt*(1+s)/2;p.y+=p.vy*dt*(1+s)/2;p.vx*=s;p.vy*=s;
}
function collideBalls(a,b,diameter){
  const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy);
  if(d>=diameter||!d)return false;
  const u=dx/d,v=dy/d,push=(diameter-d)/2;
  a.x-=u*push;a.y-=v*push;b.x+=u*push;b.y+=v*push;
  const impulse=((a.vx-b.vx)*u+(a.vy-b.vy)*v)*.963;
  if(impulse<0)return false;
  a.vx-=impulse*u;a.vy-=impulse*v;b.vx+=impulse*u;b.vy+=impulse*v;
  return impulse>32;
}

game('curl','向目标方向划动，划得越长力度越大。也可按左右键瞄准，按住空格蓄力再松开。5 枚冰壶可相互碰撞，停在红、白、蓝圈内各得 100、60、30 分，总分达到 220 获胜。',h=>{
  const {c}=h,stones=[],start={x:200,y:339};
  let moving=false,n=0,score=0;
  const control=cue(h,()=>start,()=>!moving,(a,p)=>{
    const v=sqrt(2*164*375*p);
    stones.push({...start,vx:v*cos(a),vy:v*sin(a)});moving=true;n++;h.action('滑行中',true);
  },'蓄力');
  h.status('向上划动，瞄准圆心');
  function fields(p){
    const d=hypot(p.x-200,p.y-107);
    return d<27?100:d<55?60:d<84?30:0;
  }
  function stone(x,y,idx){
    oval(c,x,y+3,13,12,'#3e648e5c');bead(c,x,y,12,'#4d6081');dot(c,x,y,9,'#fb615d');
    line(c,x-5,y-2,x+5,y-2,'#ffdad2',3);label(c,idx,x,y+4,10);
  }
  return {
    ...control,physics:130,
    tick(dt){
      control.update(dt);if(!moving)return;
      for(let i=stones.length-1;i>=0;i--){
        const p=stones[i];glide(p,dt,164);
        if(p.x<51||p.x>349||p.y<12||p.y>356){
          stones.splice(i,1);h.sound('tap');continue;
        }
        for(let j=0;j<i;j++)if(collideBalls(p,stones[j],24))h.sound(462);
      }
      if(stones.some(p=>hypot(p.vx,p.vy)>.01))return;
      moving=false;score=stones.reduce((v,p)=>v+fields(p),0);h.score(score);
      h.status('还剩 '+(5-n)+' 壶  ·  '+score+' / 220 分');h.action('蓄力');
      const last=lastOf(stones);
      if(last&&fields(last))add(h,last.x,last.y,1,coral);
      if(n===5)return h.end(score>=220,'5 壶合计 '+score+' 分');
    },
    draw(){
      sky(c,'#82a8d2','#6098c5');box(c,42,0,316,362,'#e8f7ff',5);
      for(let i=0;i<18;i++)line(c,56+i*17,10,45+i*17,351,'#b8daf659',2);
      for(const [r,color] of [[84,'#518ce8'],[55,white],[27,'#ed565f'],[6,white]])dot(c,200,107,r,color);
      line(c,42,107,358,107,'#1f417846');line(c,200,0,200,340,'#1f417846');
      for(const y of [202,306])line(c,42,y,358,y,'#cd5968',4);
      for(let i=0;i<5;i++)dot(c,22,32+30*i,7,i<n?coral:white);
      if(!moving){
        const {power,active}=control.aim();
        control.preview(375*power,'#2c4783');stone(start.x,start.y,n+1);
        if(!n&&!active)guide(c,'往上划动，控制力度',254);
      }
      for(let i=0;i<stones.length;i++)stone(stones[i].x,stones[i].y,i+1);
      control.meter();
    }
  };
});

game('jetpack','按住画面或空格启动喷气背包，松开下落。穿越浮动电网的缺口，收集电池恢复燃料。飞出 800 米获胜。',h=>{
  const {c}=h,walls=[];
  let y=200,v=0,thrust=false,live=false,dist=0,fuel=100,next=52,last=200,shield=0,life=3,cell=0,exhaust=0;
  h.pad(['A','按住升空']);h.status('按住升空，松开下降');
  function press(){live=thrust=true;v=min(v,-32);}
  function drop(){thrust=false;}
  function barrier(x){
    last=clamp(last+rnd(-114,114),104,296);
    walls.push({x,mid:last,phase:rnd(0,TAU),gap:77-dist*.027,cell:Math.random()<.65});
  }
  barrier(332);next=159;
  return {
    physics:100,key:press,down:press,release:drop,up:drop,cancel:drop,
    tick(dt,t){
      if(!live)return;
      const push=thrust&&fuel>0;
      v=clamp(v+dt*(push?-530:427),-264,241);y+=v*dt;
      if(y<32||y>368){y=clamp(y,32,368);v*=-.21;}
      shield-=dt;exhaust-=dt;fuel=clamp(fuel+(push?-11:1.4)*dt,0,100);
      if(push&&exhaust<=0){h.burst(56,y+16,'#ffb54e',2);exhaust=.08;}
      const dx=dt*(144+dist*.068);
      dist+=dx*.143;next-=dx;if(next<=0){next=rnd(202,273);barrier(432);}
      for(const p of walls){
        p.x-=dx;const offset=abs(y-p.mid-15*sin(t*2+p.phase));
        if(p.cell&&hypot(p.x-80,offset)<31){p.cell=false;fuel=min(100,fuel+27);cell++;add(h,80,y,1,aqua);}
        if(abs(p.x-80)<24&&offset>p.gap-13&&shield<=0){
          life--;shield=1;add(h,80,y,0,coral);
          if(!life)return h.end(false,'飞行 '+floor(dist)+' 米');
        }
      }
      if(walls[0]?.x<-22)walls.shift();
      h.score(min(800,dist)+cell*30);h.status('飞行 '+floor(min(800,dist))+' / 800 米  ·  护甲 '+life);
      if(dist>=800)return h.end(true,'逃出电网！拾取 '+cell+' 节电池');
      if(fuel<=0)return h.end(false,'燃料耗尽，飞行 '+floor(dist)+' 米');
    },
    draw(t){
      sky(c,'#151d3b','#43356b');
      for(let i=0;i<8;i++){
        const x=i*70-dist*2%70;
        box(c,x,0,9,400,'#191d4066');box(c,x+13,117,38,135,'#87bcff13',7);
        box(c,x+17,127,30,5,'#8dc6ff44',2);
      }
      for(const p of walls){
        const middle=p.mid+15*sin(t*2+p.phase);
        for(const k of [-1,1]){
          const start=middle+k*p.gap;
          box(c,p.x-6,k<0?0:start,12,k<0?start:400-start,'#ff67812d');
          line(c,p.x,start,p.x,k<0?0:400,'#f95d86',5);line(c,p.x,start,p.x,k<0?0:400,'#fff4f4',2);
          box(c,p.x-14,start-7,28,14,'#ad6ad8',4);box(c,p.x-7,start-4,14,8,white,2);
        }
        if(p.cell){box(c,p.x-10,middle-14,20,28,aqua,4);box(c,p.x-5,middle-17,10,4,white,2);label(c,'+',p.x,middle+1,18,ink);}
      }
      if(shield>0)dot(c,80,y,27,'#a3ffff55');
      transform(c,80,y,v*.0012,()=>{
        if(thrust)poly(c,yellow,-17,11,-7,11,-15,28+sin(t*46)*6);
        box(c,-20,-4,14,18,'#eb705f',3);box(c,-9,-6,19,23,blue,6);
        dot(c,4,-8,14,white);box(c,-1,-15,19,14,ink,6);box(c,5,-12,9,4,aqua,2);
      });
      tag(c,'燃料',52,23,82);bar(c,107,18,194,fuel/100,fuel<25?coral:aqua);
      for(let i=0;i<3;i++)dot(c,328+i*20,23,6,i<life?coral:'#666e95');
      if(!live)guide(c,'按住升空，穿过电网',326);
    }
  };
});

game('pool','向击球方向划动，距离决定力度。也可用左右键瞄准，按住空格蓄力再松开。将彩球打入六个袋口，白球落袋会额外消耗一次机会。20 杆内清台获胜。',h=>{
  const {c}=h,pockets=[],balls=[];
  for(const x of [22,200,378])for(const y of [80,320])pockets.push({x,y});
  const cueBall={x:104,y:200,vx:0,vy:0};
  let shots=20,moving=false,total=0,cool=0;
  balls.push(cueBall);
  for(const [x,y] of [[253,200],[276,188],[276,212],[299,176],[299,224]])balls.push({x,y,vx:0,vy:0,n:balls.length});
  const control=cue(h,()=>cueBall,()=>!moving,(a,p)=>{
    const v=142+p*653;cueBall.vx=cos(a)*v;cueBall.vy=sin(a)*v;shots--;moving=true;h.action('滚动中',true);
  },'蓄力',0);
  h.status('向击球方向划动，20 杆内清台');
  function rail(p){
    if(p.x<32||p.x>368){p.vx*=-.85;p.x=clamp(p.x,32,368);}
    if(p.y<90||p.y>310){p.vy*=-.85;p.y=clamp(p.y,90,310);}
  }
  return {
    ...control,physics:204,
    tick(dt){
      control.update(dt);if(!moving)return;
      cool-=dt;
      for(let i=0;i<balls.length;i++){
        const p=balls[i];if(p.pocket)continue;
        glide(p,dt,146);
        if(pockets.some(k=>hypot(p.x-k.x,p.y-k.y)<19)){
          p.pocket=true;p.vx=p.vy=0;
          if(p.n){total++;add(h,p.x,p.y,1,colors[p.n-1]);h.score(150*total);}
          else {shots=max(0,shots-1);h.sound('bad');}
          continue;
        }
        rail(p);
        for(let j=0;j<i;j++)if(!balls[j].pocket&&collideBalls(p,balls[j],20)&&cool<=0){h.sound(315);cool=.055;}
      }
      if(balls.some(p=>hypot(p.vx,p.vy)>.01))return;
      if(cueBall.pocket){
        for(let i=0;i<9;i++){
          const y=106+i*23;
          if(!balls.some(p=>!p.pocket&&hypot(p.x-104,p.y-y)<22)){Object.assign(cueBall,{pocket:false,x:104,y});break;}
        }
      }
      moving=false;h.action('蓄力');h.status('剩余 '+shots+' 杆  ·  进袋 '+total+' / 5');
      if(total===5){h.score(750+shots*30);return h.end(true,'清台成功！剩余 '+shots+' 杆');}
      if(!shots)return h.end(false,'共打进 '+total+' 颗彩球');
    },
    draw(){
      sky(c,'#1c2438','#242947');box(c,4,59,392,282,'#985238',19);box(c,14,71,372,258,'#1a584f',9);
      box(c,22,80,356,240,'#1b9277',5);line(c,103,80,103,320,'#ecfff363',1);
      ring(c,104,200,44,'#ecfff363',1,PI/2,PI*1.5);
      for(let i=0;i<8;i++)for(const y of [66,334])dot(c,57+40*i,y,2.3,'#f6d698');
      for(const p of pockets){dot(c,p.x,p.y,16,'#d8a94b');dot(c,p.x,p.y,14,'#0c1525');}
      const {angle,power,active}=control.aim();
      if(!moving){
        transform(c,cueBall.x,cueBall.y,angle,()=>{
          const d=-15-18*power;
          line(c,d,0,d-140,0,'#edbb81',5);line(c,d,0,d-9,0,white,5);
        });
        control.preview(129);
      }
      for(const p of balls)if(!p.pocket){
        bead(c,p.x,p.y,10,p.n?colors[p.n-1]:white);
        if(p.n){dot(c,p.x,p.y,6,white);label(c,p.n,p.x,p.y,10,ink);}
      }
      if(shots===20&&!active)guide(c,'顺着击球方向划动',29);
      else tag(c,'剩余 '+shots+' 杆',200,29,124);
      control.meter(370);
    }
  };
});

function fortress(c,x,y,col){
  box(c,x-33,y-37,66,37,col,2);box(c,x-9,y-19,18,19,ink,7);
  for(const k of [-1,1]){
    box(c,x+k*26-10,y-54,20,54,col,2);
    for(let i=-1;i<=1;i++)box(c,x+k*26-9+6*i+6,y-60,6,9,col,1);
    box(c,x+k*26-3,y-46,6,12,ink,3);box(c,x+k*26-10,y-34,20,4,'#fff4');
  }
  line(c,x,y-68,x,y-38,ink,2);poly(c,col,x,y-69,x+24,y-62,x,y-53);
}
game('bombard','与对岸城堡轮流开炮。拖动调整炮口仰角，松手发射，也可用上下键与空格。注意风向和敌人升降的城墙，避开中央岩壁。先命中对方三次获胜。',h=>{
  const {c}=h;
  let angle=.94,wind=0,targetY=254,wall=218,shot=null,hp=3,enemy=3,delay=0,opponent=false,drag=false,turn=0,note='';
  h.pad('U',['A','开炮'],'D');h.status('拖动瞄准，越过岩壁');
  function fire(cpu=false){
    if(shot||delay>0)return;
    const a=cpu?rnd(.57,1.22):angle;
    shot={x:cpu?341:59,y:cpu?targetY-62:216,vx:(cpu?-1:1)*297*cos(a),vy:-297*sin(a)};
    h.action(cpu?'敌方回合':'飞行中',true);h.sound(159);
  }
  function aim(x,y){angle=clamp(atan2(216-y,max(5,x-59)),.3,1.39);}
  function stop(hit){
    if(hit){if(opponent)hp--;else enemy--;}
    note=hit?(opponent?'我方中弹':'击中城堡！'):'未命中';
    h.burst(shot.x,shot.y,hit?coral:yellow,hit?24:9);h.sound(hit&&!opponent?'good':'bad');
    delay=.85;shot=null;
    if(!hp||!enemy){h.score((3-enemy)*250+hp*42);return h.end(!enemy,'我方剩余 '+hp+' 格，敌方剩余 '+enemy+' 格');}
    h.score((3-enemy)*250);opponent=!opponent;
  }
  return {
    physics:130,
    down(x,y){if(!opponent&&!shot&&delay<=0){drag=true;aim(x,y);}},move(x,y){if(drag)aim(x,y);},up(){if(drag)fire();drag=false;},cancel(){drag=false;},
    key(k){if(opponent||shot||delay>0)return;if(k==='A')fire();else angle=clamp(angle+(k==='U'?.02:-.02),.3,1.39);},
    tick(dt){
      if(delay>0){
        delay-=dt;
        if(delay<=0){
          if(opponent)fire(true);
          else {wind=rnd(-29,29);wall=rnd(184,247);targetY=rnd(235,302);turn++;h.action('开炮');}
        }
        return;
      }
      if(!shot){
        angle=clamp(angle+dt*(h.held.has('U')-h.held.has('D'))*.56,.3,1.39);
        h.status('炮口 '+round(angle*180/PI)+'°  ·  '+(abs(wind)<1?'无风':(wind<0?'逆风 ':'顺风 ')+ceil(abs(wind)/6)+' 级'));return;
      }
      const p=shot;
      p.x+=dt*p.vx;p.y+=dt*p.vy;p.vx+=dt*wind;p.vy+=dt*279;
      const over=opponent?p.x<95&&p.x>22:p.x>305&&p.x<378;
      const ground=opponent?278:targetY;
      if(over&&p.y>=ground-60&&p.y<ground+4)return stop(true);
      if(p.x>410||p.x<-10||p.y>352||p.y>=wall-5&&abs(p.x-200)<27||p.x>=298&&p.y>=targetY||p.x<=103&&p.y>=278)return stop(false);
    },
    draw(){
      landscape(c);
      box(c,0,278,103,122,'#886140');box(c,298,targetY,102,400-targetY,'#86563d');
      box(c,174,wall,52,380-wall,'#74585c',9);box(c,169,wall,62,11,'#a68671',5);
      for(let i=0;i<8;i++)box(c,180+(i%2)*11,wall+20+18*i,27,6,'#9a7f71',3);
      fortress(c,59,278,blue);fortress(c,341,targetY,coral);
      line(c,59,218,59+cos(angle)*31,218-sin(angle)*31,ink,11);bead(c,59,218,11,'#52618c');
      for(let i=0;i<3;i++){
        dot(c,29+i*25,24,8,i<hp?blue:'#25366b55');dot(c,321+i*25,24,8,i<enemy?coral:'#532d4355');
      }
      if(shot)bead(c,shot.x,shot.y,7,ink);
      else if(delay>0)guide(c,note,121);
      else {
        for(let i=2;i<19;i++){const t=i*.085;dot(c,59+297*cos(angle)*t+wind*t*t/2,216-297*sin(angle)*t+139.5*t*t,2.1,ink);}
        if(!turn&&!drag)guide(c,'调整仰角，越过岩壁',331);
      }
      box(c,0,363,400,37,'#358cbd');for(let i=0;i<10;i++)oval(c,i*44,365,26,5,'#7bdaef');
    }
  };
});

function cowboy(c,x,y,col,face,shoot){
  transform(c,x,y,0,()=>{
    c.scale(face,1);
    for(const k of [-1,1]){line(c,0,-25,13*k,-5,ink,8);line(c,13*k,-5,13*k+6,-5,'#704136',8);}
    box(c,-13,-55,26,35,col,6);box(c,-14,-31,28,7,'#543332');box(c,-4,-32,8,9,yellow,2);
    box(c,-14,-77,32,26,'#ffcc98',7);dot(c,11,-66,3,ink);
    poly(c,coral,-10,-57,22,-58,13,-44);
    box(c,-16,-92,31,20,'#78422e',4);box(c,-27,-80,56,9,'#59303a',4);
    const v=shoot?-52:-29;
    line(c,-6,-48,18,v,col,8);box(c,16,v-6,24,7,ink,2);box(c,17,v,7,9,ink);
    if(shoot)star(c,48,v-2,9,yellow);
  });
}
game('duel','点击或按空格准备。等“出手”亮起立刻再点，抢跑或慢过对手都会失分。五局三胜，越快得分越高。',h=>{
  const {c}=h;let phase='rest',timer=0,wins=0,loss=0,points=0,time=0,limit=.67,won=false,reason='';
  h.pad(['A','准备']);h.status('五局三胜，等信号再出手');
  function decide(ok,why){
    won=ok;reason=why;phase='result';timer=1.14;
    if(ok){wins++;points+=max(30,round(240-time*300));h.score(points);}
    else loss++;
    add(h,ok?316:84,220,ok?1:0,ok?yellow:coral);h.action(reason,true);
    h.status('你 '+wins+' 比 '+loss+' 对手');
  }
  function tap(){
    if(phase==='rest'){phase='wait';timer=rnd(1.54,3.86);h.action('等待信号');h.sound(250);}
    else if(phase==='wait')decide(false,'抢跑了');
    else if(phase==='draw')decide(true,round(time*1000)+' 毫秒');
  }
  return {
    key:tap,down:tap,
    tick(dt){
      timer-=dt;
      if(phase==='wait'&&timer<=0){phase='draw';time=0;limit=.68-.069*(wins+loss);h.action('出手！');h.sound(919);}
      else if(phase==='draw'&&(time+=dt)>limit)decide(false,'慢了一步');
      else if(phase==='result'&&timer<=0){
        if(wins===3||loss===3)return h.end(wins===3,'最终比分 '+wins+' 比 '+loss);
        phase='rest';h.action('下一轮');
      }
    },
    draw(t){
      desert(c);
      oval(c,211,286,178,17,'#ae654281');
      cowboy(c,84,280,blue,1,phase==='result'&&won);
      cowboy(c,316,280,'#993f4a',-1,phase==='result'&&!won);
      for(let i=0;i<3;i++){star(c,53+i*31,34,12,i<wins?yellow:'#81393880');star(c,287+i*31,34,12,i<loss?yellow:'#81393880');}
      box(c,122,93,156,58,phase==='draw'?aqua:'#4b3039',12);
      const txt=phase==='rest'?'点击准备':phase==='wait'?'等信号…':phase==='draw'?'出手！':reason;
      label(c,txt,200,122,phase==='draw'?29:22,phase==='draw'?ink:white);
      if(phase==='wait')dot(c,200,177,5+sin(t*5)*2,coral);
      guide(c,phase==='rest'?'五局三胜':phase==='result'?(won?'你赢了这轮':'对方得分'):'等到绿灯亮起再点',346);
    }
  };
});

game('balance','拖动或按左右键改变平衡木倾角，引导小球吃掉星星。提前反向倾斜可减速。40 秒收集 10 颗星，别让小球滚出两端。',h=>{
  const {c}=h;
  let s=0,v=0,lean=0,input=0,time=40,goal=85,live=false,n=0;
  h.pad('L',['A','放平'],'R');h.status('倾斜平衡木，收集星星');
  function move(x){live=true;input=clamp((x-200)/135,-1,1);}
  function flat(){input=0;}
  const xy=(d,z)=>[200+d*cos(lean)-z*sin(lean),231+d*sin(lean)+z*cos(lean)];
  return {
    physics:100,down:move,move,up:flat,cancel:flat,
    key(k){live=true;input=0;if(k==='A'){lean=0;v*=.56;h.sound(279);}},
    tick(dt){
      if(!live)return;
      time-=dt;
      lean+=(((h.axis()||input)*.42)-lean)*dt*8;
      v=clamp(v+(sin(lean)*869-v*.92)*dt,-227,227);s+=v*dt;
      if(abs(s-goal)<18){
        n++;add(h,...xy(goal,-15),1);h.score(n*100);
        goal=-Math.sign(goal)*rnd(52,122);
        if(n>=10){h.score(1000+floor(time*10));return h.end(true,'提前 '+ceil(time)+' 秒完成平衡挑战');}
      }
      h.status('星星 '+n+' / 10  ·  剩余 '+max(0,ceil(time))+' 秒');
      if(abs(s)>173||time<=0)return h.end(false,'收集到 '+n+' 颗星星');
    },
    draw(t){
      sky(c,'#636bc8','#f7b8b3');cloud(c,68,92,124);cloud(c,332,149,99);dot(c,284,76,38,'#ffe998');
      for(let i=0;i<6;i++)oval(c,i*87,389+cos(i*6)*12,94,81,'#776ba7');
      oval(c,200,343,107,13,'#57377540');poly(c,'#40467b',141,341,200,227,259,341);
      poly(c,'#625ba1',158,333,200,242,200,333);
      transform(c,200,231,lean,()=>{
        box(c,-172,0,344,18,'#954a47',7);box(c,-172,0,344,11,'#f6bc68',5);
        for(const k of [-1,1])box(c,k*154-16,0,32,11,coral,4);
        for(let i=-6;i<=6;i++)line(c,i*21,3,i*21,8,'#995f44');
        star(c,goal,-18+sin(t*5)*2,16,yellow);star(c,goal,-18+sin(t*5)*2,8,'#fff5bc');
        bead(c,s,-14,14,aqua);
        line(c,s,-14,s+sin(s/14)*10,-14-cos(s/14)*10,'#178886',3);
      });
      bead(c,200,243,10,'#53436f');bar(c,19,20,362,time/40,time>8?aqua:coral);
      if(!live)guide(c,'控制倾角，收集星星',151);
    }
  };
});

game('beats','音符落到判定线时，点对应轨道或按 1 到 4。命中越准，连击奖励越高。48 个音符至少命中 33 个过关。',h=>{
  const {c}=h,notes=[],tones=[294,370,440,587],lane=[aqua,pink,yellow,violet],flash=[0,0,0,0];
  const melody='012321021203210301023232103201230123021330210123';
  let now=0,cursor=0,live=false,combo=0,best=0,score=0,count=0,feedback='',ttl=0,beat=0;
  let interval=1.55;
  for(let i=0;i<melody.length;i++){
    notes.push({lane:+melody[i],time:interval});
    interval+=i<16?.5:i<32?([.5,.25,.25,.5][i%4]):([.25,.25,.25,.5][i%4]);
  }
  h.pad(['1','1'],['2','2'],['3','3'],['4','4']);h.status('点任意轨道开始，跟着音符演奏');
  function press(i){
    if(!live){live=true;h.sound(330);return;}
    const p=notes[cursor];flash[i]=.15;
    if(!p||p.lane!==i||abs(now-p.time)>.175){combo=0;feedback=p?.lane===i?'稍早':'错轨';ttl=.22;h.sound(181);return;}
    const perfect=abs(now-p.time)<.084;
    combo++;count++;best=max(best,combo);cursor++;
    score+=(perfect?100:55)+min(combo,18);h.score(score);h.sound(tones[i]);
    h.burst(80+i*80,316,lane[i],8);feedback=perfect?'完美':'命中';ttl=.3;
  }
  return {
    key(k){press(+k-1);},down(x){press(clamp(floor((x-40)/80),0,3));},
    tick(dt){
      if(!live)return;
      now+=dt;ttl-=dt;
      if(now>=.05+beat*.5){
        const bass=[147,110,123,98][floor(beat/4)%4];
        h.sound(beat%2?bass*1.5:bass);beat++;
      }
      for(let i=0;i<4;i++)flash[i]-=dt;
      if(notes[cursor]&&now-notes[cursor].time>.175){
        cursor++;combo=0;feedback='错过';ttl=.24;h.sound('bad');
      }
      h.status('命中 '+count+' / 48  ·  连击 '+combo);
      if(cursor===notes.length&&now>lastOf(notes).time+.34)return h.end(count>=33,'命中 '+count+' 个，最高连击 '+best);
    },
    draw(t){
      night(c,t*.15);
      for(let i=0;i<4;i++){
        const x=80+i*80;
        box(c,x-38,0,76,400,lane[i]+(flash[i]>0?'77':'18'));
        box(c,x-36,300,72,32,lane[i]+'44',8);ring(c,x,316,15,lane[i],2);
        label(c,i+1,x,364,21,lane[i]);
      }
      const pulse=1-((now+.45)% .5)*2;
      line(c,36,316,364,316,white,live?2+pulse*3:3);
      for(let i=cursor;i<notes.length;i++){
        const p=notes[i],y=316-(p.time-now)*232+(live?0:287);
        if(y<-13)break;
        const x=80+p.lane*80;
        box(c,x-33,y-10,66,20,lane[p.lane],7);box(c,x-25,y-7,50,4,'#fff9',2);
      }
      if(!live)guide(c,'点任意轨道开始演奏',175);
      if(ttl>0)toast(c,feedback+(combo>1?' × '+combo:''),200,63,combo?yellow:white);
    }
  };
});

function rebound(p,x,y,w,d,r){
  const dx=p.x-clamp(p.x,x,x+w),dy=p.y-clamp(p.y,y,y+d);
  const sep=hypot(dx,dy);if(sep>=r||!sep)return false;
  const nx=dx/sep,ny=dy/sep,into=p.vx*nx+p.vy*ny;
  p.x+=nx*(r-sep);p.y+=ny*(r-sep);
  if(into>=0)return false;
  p.vx-=into*1.82*nx;p.vy-=into*1.82*ny;return true;
}
game('golfshot','向要击出的方向划动，距离决定力度。或用左右键瞄准，按住空格蓄力。利用木墙反弹，12 杆内通过三洞。高速掠过洞口可能错过。',h=>{
  const {c}=h,holes=[
    {p:[73,313],hole:[322,92],walls:[[28,179,141,23]]},
    {p:[78,297],hole:[318,295],walls:[[173,153,49,202],[26,120,67,20],[306,120,67,20]]},
    {p:[69,310],hole:[322,75],walls:[[21,228,219,23],[166,142,212,24]]}
  ];
  let level=0,shots=12,moving=false,wait=0,course,p;
  function reset(){
    course=holes[level];const [x,y]=course.p;p={x,y,vx:0,vy:0};
    moving=false;h.action('蓄力');h.status('第 '+(level+1)+' / 3 洞  ·  剩余 '+shots+' 杆');
  }
  const control=cue(h,()=>p,()=>!moving&&wait<=0,(a,power)=>{
    const v=112+power*454;
    p.vx=cos(a)*v;p.vy=sin(a)*v;shots--;moving=true;h.action('滚动中',true);
  },'蓄力',-.72);
  reset();
  return {
    ...control,physics:154,
    tick(dt){
      if(wait>0){
        wait-=dt;
        if(wait<=0){
          if(level===2)return h.end(true,'三洞完成，剩余 '+shots+' 杆');
          if(!shots)return h.end(false,'通过了 '+(level+1)+' 洞');
          level++;reset();
        }
        return;
      }
      control.update(dt);if(!moving)return;
      glide(p,dt,233);
      if(p.x<30||p.x>370){p.vx*=-.79;p.x=clamp(p.x,30,370);h.sound('tap');}
      if(p.y<44||p.y>347){p.vy*=-.79;p.y=clamp(p.y,44,347);h.sound('tap');}
      for(const w of course.walls)if(rebound(p,...w,8))h.sound('tap');
      const [u,v]=course.hole;
      if(hypot(p.x-u,p.y-v)<=13&&hypot(p.vx,p.vy)<371){
        p.x=u;p.y=v;wait=.86;add(h,u,v,1);h.score((level+1)*300+shots*13);h.action('进洞！',true);return;
      }
      if(hypot(p.vx,p.vy)<1){
        moving=false;h.action('蓄力');h.status('第 '+(level+1)+' / 3 洞  ·  剩余 '+shots+' 杆');
        if(!shots)return h.end(false,'通过了 '+level+' 洞');
      }
    },
    draw(t){
      sky(c,'#296c58','#1c4648');box(c,12,26,376,339,'#d69b63',16);
      box(c,22,36,356,319,'#54bf81',9);
      for(let i=0;i<7;i++)box(c,26+i*50,38,25,315,'#4bb277');
      for(const [x,y,w,d] of course.walls){
        box(c,x,y+4,w,d,'#2c865c',4);box(c,x,y,w,d,'#bb7244',4);box(c,x+2,y+2,w-4,d-7,'#dfab67',3);
      }
      const [u,v]=course.hole;
      dot(c,u,v,14,'#163839');ring(c,u,v,14,white,2);line(c,u,v,u,v-39,white,2.5);
      poly(c,coral,u,v-39,u+25,v-31+sin(t*4)*3,u,v-21);
      if(wait<=0){
        control.preview(115);bead(c,p.x,p.y,8,white);
      }
      tag(c,'第 '+(level+1)+' 洞  ·  剩余 '+shots+' 杆',200,17,199);control.meter(381);
    }
  };
});

function plush(c,x,y,k,s=1){
  transform(c,x,y,0,()=>{
    c.scale(s,s);const col=[pink,yellow,aqua,violet][k];
    for(const i of [-1,1]){
      oval(c,12*i,-12,6,k===0?14:7,col);
      oval(c,12*i,-12,3,k===0?8:4,'#fff8');
      oval(c,10*i,16,6,5,col);
    }
    dot(c,0,9,12,col);dot(c,0,10,8,'#fffb');
    oval(c,0,-4,19,15,col);
    for(const i of [-1,1]){dot(c,7*i,-5,2.6,ink);dot(c,7*i-1,-6,1,white);oval(c,11*i,1,3,2,'#f58292');}
    oval(c,0,1,5,4,white);dot(c,0,0,2,ink);
  });
}
game('claw','拖动滑轨或用左右键移动爪子，松手后点击抓取或按空格。对准传送带上预告的娃娃，留意下爪延迟。8 次机会抓到 3 个指定娃娃。',h=>{
  const {c}=h,dolls=Array.from({length:8},(_,i)=>({x:23+i*56,k:i%4}));
  let x=200,aim=x,y=101,phase='aim',held=null,target=0,n=0,correct=0,note='',timer=0;
  h.pad('L',['A','抓取'],'R');h.status('找出左上角的目标娃娃');
  function take(){if(phase!=='aim')return;phase='down';n++;h.sound(243);h.action('下爪中',true);}
  function move(u){if(phase==='aim')aim=clamp(u,43,357);}
  return {
    physics:80,down:move,move,key(k){if(k==='A')take();else move(aim+(k==='L'?-10:10));},
    tick(dt){
      for(const p of dolls){
        p.x-=dt*(31+correct*8);if(p.x<-28){p.x+=448;p.empty=false;}
      }
      if(phase==='aim'){
        move(aim+h.axis()*253*dt);x+=clamp(aim-x,-dt*385,dt*385);
      }else if(phase==='down'){
        y+=dt*443;
        if(y>=254){
          y=254;held=dolls.find(p=>!p.empty&&abs(p.x-x)<=21);phase='up';h.action('回收中',true);
          if(held){held.empty=true;held={k:held.k};h.sound(539);}
        }
      }else if(phase==='up'){
        y-=dt*289;
        if(y<=101){
          y=101;phase='reset';timer=.84;
          const ok=held?.k===target;
          note=ok?'正是它！':held?'抓错了':'差一点';
          if(ok){correct++;h.score(correct*200+15*(8-n));}
          add(h,x,y+51,ok?1:0,ok?yellow:coral);
          h.status('抓对 '+correct+' / 3  ·  还剩 '+(8-n)+' 次');
        }
      }else if((timer-=dt)<=0){
        if(correct>=3||n===8)return h.end(correct>=3,'抓对了 '+correct+' 个娃娃');
        if(held?.k===target)target=(target+pick([1,2,3]))%4;
        held=null;phase='aim';h.action('抓取');
      }
    },
    draw(t){
      sky(c,'#7050b2','#ffc0db');
      for(let i=0;i<12;i++)star(c,36+i*31,153+sin(i*17)*86,5,'#fff5');
      box(c,10,64,380,266,'#ffc6e765',15);
      box(c,20,75,360,14,ink,7);line(c,25,82,375,82,'#7c80b3',4);
      if(phase==='aim')for(let i=0;i<12;i++)dot(c,x,145+i*11,2,'#fff9');
      line(c,x,85,x,y,ink,5);box(c,x-21,72,42,21,yellow,7);
      box(c,0,322,400,31,ink);for(let i=0;i<12;i++)hint(c,i*40-(t*33)%40,338,PI,'#a4a6de');
      for(const p of dolls)if(!p.empty)plush(c,p.x,302,p.k);
      if(held)plush(c,x,y+44,held.k);
      bead(c,x,y+11,14,white);
      for(const k of [-1,1]){
        const dx=phase==='up'||phase==='reset'?11:28;
        line(c,x,y+11,x+k*22,y+27,ink,5);line(c,x+k*22,y+27,x+k*dx,y+55,ink,5);
      }
      box(c,17,7,116,51,'#281c4faa',14);label(c,'目标',51,33,16);plush(c,99,34,target,.91);
      tag(c,'剩余 '+(8-n)+' 次',315,32,123);
      label(c,phase==='reset'?note:'拖动定位，按下方抓取',200,377,17,ink);
    }
  };
});

function orb(c,x,y,k,r=16){
  const col=colors[k];
  bead(c,x,y,r,col);const s=r/3.4;
  if(k===0)dot(c,x,y,s,'#822d48');
  else if(k===1)star(c,x,y,s*1.46,'#ac5f25');
  else if(k===2)poly(c,'#15836c',x,y-s*1.35,x+s,y+s,x-s,y+s);
  else if(k===3)box(c,x-s,y-s,s*2,s*2,'#53439c',2);
  else ring(c,x,y,s,'#194899',2);
}
game('bubbles','拖动瞄准，松开发射。可借两侧反弹，点换球或按下键交换备选球。连成 3 个同色泡泡会消除，悬空泡泡也会掉落。35 球内清掉 42 个，别碰到红线。',h=>{
  const {c}=h,grid=new Map(),fall=[];
  const valid=(r,j)=>r>=0&&j>=0&&j<11-r%2;
  const at=(r,j)=>({r,j,key:r*12+j,x:30+34*j+17*(r%2),y:23+30*r});
  const neighbors=p=>{
    const list=[];
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const r=p.r+i,k=p.j+j;
      if(!valid(r,k)||(!i&&!j))continue;
      const q=at(r,k);
      if(hypot(q.x-p.x,q.y-p.y)<35)list.push(q);
    }
    return list;
  };
  let current=0,next=1,ball=null,angle=0,removed=0,shots=35,drag=false,pts=0;
  for(let r=0;r<5;r++)for(let j=0;valid(r,j);j++){
    const p=at(r,j),prev=grid.get(p.key-1);
    p.k=prev&&Math.random()<.36?prev.k:floor(rnd(0,4));grid.set(p.key,p);
  }
  const choose=()=>pick([...grid.values()])?.k??0;
  current=choose();next=choose();
  h.pad('L',['A','发射'],['D','换球'],'R');h.status('连成三个同色，消除 42 个');
  function flood(queue,allow){
    const seen=new Set(queue.map(p=>p.key));
    for(let i=0;i<queue.length;i++)for(const q of neighbors(queue[i])){
      const cell=grid.get(q.key);
      if(!cell||seen.has(cell.key)||!allow(cell))continue;
      seen.add(cell.key);queue.push(cell);
    }
    return seen;
  }
  function drop(p,bonus){
    grid.delete(p.key);removed++;pts+=bonus?20:10;
    if(bonus)fall.push({...p,vy:rnd(-96,-48),vx:rnd(-36,36)});
    else h.burst(p.x,p.y,colors[p.k],6);
  }
  function attach(touch){
    let places=touch?neighbors(touch):Array.from({length:11},(_,j)=>at(0,j));
    places=places.filter(p=>!grid.has(p.key));
    if(!places.length){
      for(const cell of grid.values())for(const p of neighbors(cell))if(!grid.has(p.key))places.push(p);
    }
    const distance=p=>hypot(ball.x-p.x,ball.y-p.y);
    places.sort((a,b)=>distance(a)-distance(b));
    const cell=places[0];cell.k=current;grid.set(cell.key,cell);ball=null;
    const group=flood([cell],p=>p.k===current);
    if(group.size>=3){
      for(const id of group)drop(grid.get(id),false);
      const solid=flood([...grid.values()].filter(p=>!p.r),()=>true);
      for(const p of grid.values())if(!solid.has(p.key))drop(p,true);
      h.score(pts);h.sound(538+min(group.size,12)*30);
    }else h.sound('tap');
    h.status('消除 '+removed+' / 42  ·  剩余 '+shots+' 球');
    if(removed>=42||!grid.size)return h.end(true,'清除了 '+removed+' 个泡泡');
    if(!shots||[...grid.values()].some(p=>p.y+16>=307))return h.end(false,'共清除 '+removed+' 个泡泡');
    current=[...grid.values()].some(p=>p.k===next)?next:choose();next=choose();h.action('发射');
  }
  function shoot(){
    if(ball)return;
    ball={x:200,y:361,vx:sin(angle)*621,vy:-cos(angle)*621};shots--;h.sound(285);h.action('飞行中',true);
  }
  function aim(u,v){if(!ball)angle=clamp(atan2(u-200,max(1,361-v)),-1.19,1.19);}
  return {
    physics:130,down(u,v){if(!ball){drag=true;aim(u,v);}},move(u,v){if(drag)aim(u,v);},up(){if(drag)shoot();drag=false;},cancel(){drag=false;},
    key(k){
      if(ball)return;
      if(k==='A')shoot();
      else if(k==='D'){[current,next]=[next,current];h.sound(453);}
      else angle=clamp(angle+(k==='L'?-.024:.024),-1.19,1.19);
    },
    tick(dt){
      for(let i=fall.length-1;i>=0;i--){
        const p=fall[i];p.vy+=829*dt;p.y+=dt*p.vy;p.x+=dt*p.vx;
        if(p.y>420)fall.splice(i,1);
      }
      if(!ball){angle=clamp(angle+h.axis()*1.31*dt,-1.19,1.19);return;}
      ball.x+=dt*ball.vx;ball.y+=dt*ball.vy;
      if(ball.x<30||ball.x>370){ball.x=clamp(ball.x,30,370);ball.vx*=-1;}
      for(const p of grid.values())if(hypot(p.x-ball.x,p.y-ball.y)<33)return attach(p);
      if(ball.y<=23)attach(null);
    },
    draw(){
      night(c);
      for(const u of [11,389])box(c,u-2,0,4,307,'#b9c5ff77',2);
      c.setLineDash([8,7]);line(c,14,307,386,307,coral);c.setLineDash([]);
      for(const p of grid.values())orb(c,p.x,p.y,p.k);
      for(const p of fall)orb(c,p.x,p.y,p.k);
      dot(c,200,361,30,'#797bbf');ring(c,200,361,28,'#aaaeef',3);
      if(!ball){
        let x=200,y=361,dx=sin(angle)*12;
        for(let i=0;i<47;i++){
          x+=dx;y-=cos(angle)*12;
          if(x<30||x>370){x=clamp(x,30,370);dx=-dx;}
          if(y<23)break;
          let stop=false;
          for(const p of grid.values())if(hypot(p.x-x,p.y-y)<33){stop=true;break;}
          if(stop)break;
          dot(c,x,y,2.6,colors[current]);
        }
        orb(c,200,361,current,19);
      }else orb(c,ball.x,ball.y,current);
      label(c,'备选',60,362,16);orb(c,105,361,next);label(c,shots+' 球',327,361,18);
    }
  };
});

game('asteroid','点击起飞，飞船自动开火。按住拖动可转向加速。也可用左右键转向，空格推进。松手后仍有惯性，飞出边缘将从对面出现。50 秒内击碎全部陨石过关。',h=>{
  const {c}=h,rocks=[],shots=[],exhaust=[];
  let x=200,y=200,vx=0,vy=0,a=-PI/2,aim=null,live=false,shield=2,hp=3,fire=0,throttle=false,points=0,broken=0,smoke=0,time=50;
  const wrap=n=>(n+400)%400;
  const distance=(p,q)=>hypot(wrap(p.x-q.x+200)-200,wrap(p.y-q.y+200)-200);
  function spawn(u,v,r,angle,speed){
    rocks.push({x:u,y:v,r,vx:cos(angle)*speed,vy:sin(angle)*speed,spin:rnd(-1.2,1.2),a:rnd(0,TAU),rim:Array.from({length:10},()=>rnd(.79,1.12))});
  }
  for(let i=0;i<5;i++){
    const ang=i*TAU/5;
    spawn(200+161*cos(ang),200+161*sin(ang),31,ang+1.63,rnd(35,54));
  }
  h.pad('L',['A','推进'],'R');h.status('按住转向推进，飞船自动射击');
  function steer(u,v){live=throttle=true;aim={x:u,y:v};}
  function stop(){throttle=false;aim=null;}
  function sprites(p,r,draw){
    const xs=[p.x],ys=[p.y];
    if(p.x<r)xs.push(p.x+400);else if(p.x>400-r)xs.push(p.x-400);
    if(p.y<r)ys.push(p.y+400);else if(p.y>400-r)ys.push(p.y-400);
    for(const u of xs)for(const v of ys)transform(c,u,v,p.a||0,draw);
  }
  return {
    physics:100,down:steer,move:steer,up:stop,cancel:stop,
    key(k){live=true;if(k==='A')throttle=true;else a+=k==='L'?-.09:.09;},
    release(k){if(k==='A')stop();},
    tick(dt){
      if(!live)return;
      shield-=dt;fire-=dt;smoke-=dt;time-=dt;
      if(time<=0)return h.end(false,'时间到，击碎了 '+broken+' 块陨石');
      if(aim)a+=clamp(wrapAngle(atan2(aim.y-y,aim.x-x)-a),-6*dt,6*dt);
      else a+=h.axis()*dt*4;
      if(throttle){
        vx+=dt*cos(a)*159;vy+=dt*sin(a)*159;
        if(smoke<=0){smoke=.035;exhaust.push({x:x-14*cos(a),y:y-14*sin(a),life:.37});}
      }
      const scale=min(1-dt*.39,171/(hypot(vx,vy)||1));vx*=scale;vy*=scale;
      x=wrap(x+vx*dt);y=wrap(y+vy*dt);
      if(fire<=0){
        fire=.174;
        shots.push({x:x+15*cos(a),y:y+15*sin(a),vx:vx+cos(a)*348,vy:vy+sin(a)*348,life:.99});
      }
      for(const p of exhaust)p.life-=dt;
      while(exhaust[0]?.life<=0)exhaust.shift();
      for(let i=shots.length-1;i>=0;i--){
        const p=shots[i];p.life-=dt;p.x=wrap(p.x+p.vx*dt);p.y=wrap(p.y+p.vy*dt);
        if(p.life<=0)shots.splice(i,1);
      }
      for(let i=rocks.length-1;i>=0;i--){
        const p=rocks[i];p.x=wrap(p.x+p.vx*dt);p.y=wrap(p.y+p.vy*dt);p.a+=p.spin*dt;
        const j=shots.findIndex(b=>distance(p,b)<p.r+2);
        if(j>=0){
          rocks.splice(i,1);shots.splice(j,1);broken++;
          if(p.r>22)for(const k of [-1,1])spawn(p.x,p.y,16,p.a+k*PI/2,81);
          h.burst(p.x,p.y,'#e3c3a8');h.sound(p.r>22?268:440);points+=p.r>22?100:60;h.score(points);
        }else if(shield<=0&&distance(p,{x,y})<p.r+7){
          hp--;shield=2.7;add(h,x,y,0,coral);vx*=-.7;vy*=-.7;
          if(!hp)return h.end(false,'击碎了 '+broken+' 块陨石');
        }
      }
      h.status('击碎 '+broken+' / 15  ·  护甲 '+hp+'  ·  '+ceil(time)+' 秒');
      if(!rocks.length){h.score(points+hp*110);return h.end(true,'陨石带已清空，剩余 '+hp+' 格护甲');}
    },
    draw(t){
      night(c,t*.07);
      for(const p of rocks)sprites(p,p.r,()=>{
        const vertices=[];
        for(let j=0;j<10;j++){const angle=TAU*j/10;vertices.push(cos(angle)*p.rim[j]*p.r,sin(angle)*p.rim[j]*p.r);}
        poly(c,'#85738c',...vertices);c.strokeStyle='#c4adba';c.lineWidth=2;c.stroke();
        dot(c,-p.r*.19,-p.r*.19,p.r*.37,'#594e6f');dot(c,p.r*.46,p.r*.29,p.r*.19,'#655976');
      });
      for(const p of shots)dot(c,p.x,p.y,3,yellow);
      for(const p of exhaust)dot(c,p.x,p.y,p.life*10,'#ff996aab');
      sprites({x,y,a},24,()=>{
        if(shield>0)ring(c,0,0,23,'#9beefb90',2);
        if(throttle)poly(c,yellow,-9,-4,-25-sin(t*56)*4,0,-9,4);
        poly(c,white,19,0,-13,-12,-8,0,-13,12);poly(c,blue,7,0,-10,-4,-7,0,-10,4);dot(c,4,0,3,aqua);
      });
      if(!live)guide(c,'按住转向推进，松手滑行',279);
    }
  };
});
})();
