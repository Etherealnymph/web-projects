'use strict';
(() => {
const R=Frontiers,{limit:L,rng}=R,TAU=R.tau,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const gun=[
 {mag:27,dmg:22,gap:.105,vel:46,reload:1.32,count:1,scatter:.045,hp:125},
 {mag:7,dmg:16,gap:.54,vel:39,reload:1.65,count:6,scatter:.19,hp:158},
 {mag:10,dmg:69,gap:.44,vel:78,reload:1.56,count:1,scatter:.012,hp:108}
];
const perks=[
 ['钨芯弹','伤害提高 32%，对所有敌人有效。'],
 ['应急装甲','增加 38 点护甲上限并立刻修满。'],
 ['快拔弹匣','弹匣容量 +50%，装填时间缩短 30%。'],
 ['冷凝靴','移速提高 16%，翻滚冷却缩短 25%。'],
 ['伴飞蜂群','每 0.6 秒自动向附近敌人发射追踪弹。'],
 ['供能回路','击倒敌人恢复 22 点生命，可叠加。'],
 ['脉冲继电器','扫描范围翻倍，使敌人瘫痪更久。'],
 ['液冷机匣','射速提高 25%，立即补满弹匣。']
];
const nearest=(s,f)=>{let a,b=Infinity;for(const e of s){let d=f(e);if(d<b){b=d;a=e}}return a};
const inBox=(x,y,b,p=0)=>Math.abs(x-b.x)<b.w*.5+p&&Math.abs(y-b.y)<b.h*.5+p;
const blocked=(s,x,y,p=.42)=>x<p||y<p||x>80-p||y>66-p||s.walls.some(b=>inBox(x,y,b,p));
function move(s,e,x,y){
 const p=e.boss?.84:.49;
 if(!blocked(s,e.x+x,e.y,p))e.x+=x;
 if(!blocked(s,e.x,e.y+y,p))e.y+=y;
}
function clear(s,a,b,p=.06){
 const dx=b.x-a.x,dy=b.y-a.y;
 for(const v of s.walls){
   const tx=(v.x-a.x)/(dx||.00001),ty=(v.y-a.y)/(dy||.00001);
   const wx=(v.w*.5+p)/Math.abs(dx||.00001),wy=(v.h*.5+p)/Math.abs(dy||.00001);
   if(Math.max(0,tx-wx,ty-wy)<Math.min(1,tx+wx,ty+wy))return false;
 }
 return true;
}
// Shared reverse field; one breadth-first search per changed destination, not per guard.
function route(s,g,heavy=false){
 const bx=Math.floor(s.p.x),by=Math.floor(s.p.y),index=bx+by*80;
 const floor=heavy?'heavyFloor':'floor',grid=heavy?'heavyGrid':'grid';
 if(g[floor]===index)return g[grid];
 const field=g[grid]||(g[grid]=new Int16Array(5280)),q=g.queue||(g.queue=new Int16Array(5280));
 const walls=heavy?g.bigSolid:g.solid;
 g[floor]=index;field.fill(30000);field[index]=0;q[0]=index;let start=0,len=1;
 while(start<len){
   const pos=q[start++],x=pos%80,d=field[pos]+1;
   for(let k=0;k<4;k++){
     const n=k===0?pos-80:k===1?pos+80:k===2?(x?pos-1:-1):(x<79?pos+1:-1);
     if(n<0||n>=5280||field[n]!==30000||walls[n])continue;
     q[len++]=n;field[n]=d;
   }
 }
 return field;
}
const tile=p=>(p.x|0)+(p.y|0)*80;
function downhill(field,index){
 const x=index%80;
 let n=index;
 for(let j of [index-80,index+80,x?index-1:-1,x<79?index+1:-1])if(field[j]<field[n])n=j;
 return n;
}
function destination(s,g){
 const grid=route(s,g);
 const guard=s.sector===2&&!s.chief&&s.keys>=2&&s.enemies.find(e=>e.boss&&e.hp>0);
 const target=s.pin||guard||(s.keys>=2?s.exit:nearest(s.stores,b=>b.open?Infinity:grid[tile(b)]+.004*dist(b,s.p)))||s.exit;
 const dest=tile(target);
 if(g.from!==g.floor||g.to!==dest){
   const path=[];
   let i=dest;
   if(grid[i]<30000)while(grid[i]>0){
     path.push({x:i%80+.5,y:(i/80|0)+.5});
     const next=downhill(grid,i);
     if(i===next)break;
     i=next;
   }
   g.path=path.reverse();g.from=g.floor;g.to=dest;
 }
 return {target,guard,col:s.pin?'#81edff':guard?'#ff9590':s.keys>=2?'#8dffb4':'#ffd574'};
}
function mark(g,xy){
 const {s,bounds:b}=g;
 if(!b||xy.x<b.x||xy.y<b.y||xy.x>b.x+b.W||xy.y>b.y+b.H)return;
 const x=(xy.x-b.x)*80/b.W,y=(xy.y-b.y)*80/b.W;
 if(s.pin&&dist(s.pin,{x,y})<4||dist(s.p,{x,y})<2.5){
   s.pin=null;g.notify('恢复任务导航',1.6);return;
 }
 const grid=route(s,g);
 let best=10,v=null;
 for(let j=Math.max(0,(y|0)-3);j<=Math.min(65,(y|0)+3);j++){
   for(let i=Math.max(0,(x|0)-3);i<=Math.min(79,(x|0)+3);i++){
     const d=(i+.5-x)**2+(j+.5-y)**2;
     if(d<best&&grid[j*80+i]<30000){v={x:i+.5,y:j+.5};best=d}
   }
 }
 if(v){s.pin=v;g.sfx('select');g.notify('已标记路线，再点目标可取消',1.8)}
 else g.notify('这里无法通过，试试旁边的空地',1.8);
}
function spawn(s,x,y,type){
 const boss=type===3,hp=[59,95,140,530][type]*[.86,1.08,1.38][s.mode]*(1+.23*s.sector);
 s.enemies.push({id:++s.uid,x,y,type,homeX:x,homeY:y,hp,max:hp,theta:rng(s)*TAU,
    boss,shot:1+rng(s),alert:boss?20:0,stun:0,hit:0,warn:0,pace:0,anim:0});
}
function newGame(pick,mode,seed,sector=0,zone,meta){
 const w=gun[pick],s={seed,mode,pick,sector,pin:null,air:[],lockIn:0,helicopter:0,perks:[],bonus:0,t:0,uid:0,score:0,kills:0,keys:0,choice:null,loot:[],bombs:[],enemies:[],shots:[],walls:[],
  p:{x:39.5,y:57.5,hp:w.hp,max:w.hp,shield:35,cap:35,med:2,theta:-Math.PI/2,ammo:w.mag,mag:w.mag,roll:0,cd:0,scan:0,hit:0,heal:0,
    reload:0,gun:0,fire:0,buff:1,speed:1,rate:1,step:0,pulse:0,extra:0,drain:0,drone:0,droneCD:0,anim:0},
  remaining:[194,155,125][mode],endTime:[194,155,125][mode],call:0,escape:0,wave:0,opened:0};
 s.trial=meta?.trial||0;
 if(s.trial===1)s.sonar=10;
 if(s.trial===2)s.helicopter=4;
 if(s.trial===3)s.endTime=s.remaining=69;
 const rects=[
 [7,9,4,12],[17,18,12,4],[34,9,4,12],[47,9,10,4],[61,12,4,14],[73,19,10,4],
 [8,30,12,4],[23,29,4,10],[34,23,10,4],[46,25,4,12],[57,28,10,4],[70,32,4,12],
 [13,44,4,14],[23,42,10,4],[37,37,4,10],[48,39,10,4],[61,43,4,12],[72,48,10,4],
 [8,58,10,4],[23,56,4,12],[35,49,10,4],[48,54,4,10],[58,57,10,4],[72,59,4,8]
 ];
 s.zone=zone??Math.floor(rng(s)*3);
 for(const [x,y,w,h] of rects){
  const b={x,y,w,h,color:Math.floor(rng(s)*5)};
  if(rng(s)<.3){if(w>h)b.w-=2;else b.h-=2}
  s.walls.push(b);
 }
 const sets=[[[29,49],[17,24],[54,15],[63,36]],[[54,49],[10,20],[41,16],[66,26]],[[29,54],[18,34],[50,19],[69,44]]];
 s.stores=sets[s.zone].map(([x,y])=>({x,y,open:false}));
 s.exit={x:[40,56,23][s.zone],y:5};
 for(const [x,y] of [[14,54],[36,58],[18,37],[66,40],[46,14],[32,28],[52,46],[8,25],[66,11],[73,54],[53,34],[27,7]]){
  if(!blocked(s,x,y))s.bombs.push({x,y,hp:25});
 }
 for(const [x,y,i] of [[32,53,0],[50,47,0],[57,52,1],[19,52,1],[11,35,2],[20,26,0],[29,26,1],[30,42,0],[43,36,2],[56,32,0],[67,37,1],[65,25,0],[55,19,1],[22,10,1],[40,11,2],[75,10,1],[6,16,0],[66,54,0],[37,17,0]]){
   if(!blocked(s,x,y)&&!s.stores.some(a=>dist(a,{x,y})<1))spawn(s,x,y,i);
 }
 return s;
}
function valid(s){return Array.isArray(s.air)&&s.sector>=0&&s.sector<3&&s.p&&s.p.hp>0&&gun[s.pick]&&Array.isArray(s.walls)&&Array.isArray(s.stores)&&s.stores.length===4}
function mount(g){
 const s=g.s;
 g.controls([['fire','开火','shoot','J'],['dash','翻滚','dash','空格'],['use','搜索','box','E'],['scan','脉冲','power','Q'],['heal','治疗','aid','F'],['reload','换弹','reload','R']]);
 g.hud.innerHTML='<div class="ft-desk">WASD 移动　鼠标瞄准射击　J 自动瞄准　M 战术地图</div>';
 g.solid=new Uint8Array(5280);g.bigSolid=new Uint8Array(5280);
 g.floor=g.heavyFloor=g.from=g.to=null;g.path=[];g.bounds=null;
 for(let i=0;i<5280;i++)g.solid[i]=+blocked(s,i%80+.5,(i/80|0)+.5,.49);
 for(let i=0;i<5280;i++)g.bigSolid[i]=+blocked(s,i%80+.5,(i/80|0)+.5,.84);
 g.screen=(x,y)=>({x:g.w*.5+(x-s.p.x)*g.zoom,y:g.h*.51+(y-s.p.y)*g.zoom*.78});
 g.pop=(v,color,n=10,r=80)=>{const p=g.screen(v.x,v.y);g.effect(p.x,p.y,color,n,r)};
 g.label=(v,txt,color)=>{const p=g.screen(v.x,v.y);g.text(p.x,p.y-1.3*g.zoom,txt,color)};
 if(s.t===(s.start||0))g.notify(['靠近金色货箱，搜索两枚密钥','二号防区　侦察机将定期标记你的位置','三号防区　收集密钥并击倒重装督卫'][s.sector],3.2);
 g.scene=R.docks?.(g);
}
function size(g){g.zoom=Math.max(14,Math.min(g.w/22,g.h/13,42));g.scene?.resize()}
function pointer(g,xy,kind){
 if(kind==='down'){
  if(g.map){mark(g,xy);g.map=false;return}
  if(xy.y<g.mapSize+18&&xy.x>g.w-g.mapSize-18){g.map=!g.map;return}
  g.hold('manual',true);
 }else if(kind==='up'||kind==='cancel')g.hold('manual',false);
 g.cursor=xy;
}
function shoot(s,e,a,owner,vel,damage,life){
 s.shots.push({x:e.x,y:e.y,vx:Math.cos(a)*vel,vy:Math.sin(a)*vel,owner,damage,life});
}
function wound(s,g,damage){
 const p=s.p;
 if(p.roll>0||p.hit>.13)return;
 const take=Math.min(damage,p.shield);p.shield-=take;
 p.hp=Math.max(0,p.hp-(damage-take));p.hit=.23;p.heal=0;
 g.sfx('hit');g.impact(6);g.pop(p,'#ff7350',6);
}
function hurt(s,g,e,damage){
 if(e.hp<=0)return;
 e.hp-=damage;e.hit=.12;e.alert=6;
 g.pop(e,'#ffd26a',5);g.label(e,Math.round(damage),'#ffebb3');
 if(e.hp>0)return;
 if(e.boss){s.chief=true;g.notify('督卫已倒下　补给已投放')}
 s.kills++;s.score+=e.boss?650:90+e.type*40;
 g.sfx(e.boss?'blast':'thud');g.pop(e,'#ff8140',20,150);
 s.p.hp=Math.min(s.p.max,s.p.hp+s.p.drain*22);
 s.loot.push({x:e.x,y:e.y,type:e.boss?'armor':rng(s)<.4?'med':'cell'});
}
function blast(s,g,x,y,r,power){
 g.pop({x,y},'#ff9937',38,225);g.impact(9);g.sfx('blast');
 for(const e of s.enemies)if(dist(e,{x,y})<r)hurt(s,g,e,power);
 if(dist(s.p,{x,y})<r)wound(s,g,22);
 for(const b of s.bombs)if(dist(b,{x,y})<r)b.hp=0;
}
function take(s,i,choice,g){
 if(choice.travel){
  if(i===2&&!s.trial){g.finish(true,'安全返航。完成 '+(s.sector+1)+' 个防区，击倒 '+s.kills+' 人，带回 '+s.perks.length+' 件改装。');return}
  const next=newGame(s.pick,s.mode,s.seed,s.sector+1,(s.zone+1)%3,{trial:s.trial});
  const old=s.p,player=next.p;
  for(const k of ['max','cap','mag','speed','buff','rate','extra','step','pulse','drone','drain'])player[k]=old[k];
  player.hp=Math.min(old.max,old.hp+Math.ceil(old.max*.45));
  player.shield=player.cap;player.med=old.med+1;player.ammo=player.mag;
  next.score=s.score;next.kills=s.kills;next.perks=s.perks;next.t=s.t;
  next.bonus=s.bonus+(i===1?1:0);next.wave=s.t+11;next.start=s.t;
  if(i===1){
    next.risky=true;next.remaining-=s.trial===3?15:36;
    for(let j=0;j<3;j++)spawn(next,35+j*4,31,2);
  }else{player.med+=2;player.shield+=22}
  if(next.sector===2)spawn(next,next.exit.x,next.exit.y+7,1);
  g.scene?.dispose?.(true);Object.assign(s,{hunt:false,alert:false,byExit:false,near:false,chief:false,risky:false,radar:0},next);
  g.floor=null;g.fx=[];g.map=false;g.mix.track('quay');
  mount(g);size(g);return;
 }
 const k=choice.ids[i],p=s.p;
 s.perks.push(k);
 switch(k){
 case 0:p.buff+=.32;break;
 case 1:p.shield=p.cap+=38;break;
 case 2:p.mag+=Math.ceil(gun[s.pick].mag*.5);p.extra++;break;
 case 3:p.speed+=.16;p.step++;break;
 case 4:p.drone++;break;
 case 5:p.drain++;break;
 case 6:p.pulse++;break;
 case 7:p.rate+=.25;break;
 }
 p.ammo=p.mag;p.reload=0;
 g.notify(s.keys>=2?s.sector===2&&!s.chief?'跟随红色路线，先击倒重装督卫':'密钥齐全！向北进入绿色信标，呼叫撤离':'已取得密钥，继续搜索金色货箱',3);
}
function cache(s,g,target){
 s.keys++;s.score+=400;target.open=true;s.pin=null;
 if(s.trial===3)s.remaining+=9;g.sfx('loot');
 const opts=perks.map((_,i)=>i);
 const ids=Array.from({length:3},()=>opts.splice(Math.floor(rng(s)*opts.length),1)[0]);
 s.choice={tag:s.keys>2?'额外货箱　·　码头补给':'密钥 '+s.keys+' / 2　·　码头补给',title:'改装你的装备',text:s.keys>=2?s.sector===2&&!s.chief?'最后的信标被封锁了。击倒重装督卫，才能呼叫救援。':'可以撤离了。继续搜寻会有额外奖励，但暴风正在逼近。':'下一枚密钥位于另一个金色货箱。',ids,items:ids.map(i=>perks[i])};
 if(s.keys===2){spawn(s,s.exit.x+1,s.exit.y+3,3);s.hunt=true}
}
function tickEnemies(s,g,dt){
 const p=s.p;
 for(const e of s.enemies){
   const d=dist(e,p),a=Math.atan2(p.y-e.y,p.x-e.x),type=e.type;
   e.stun-=dt;e.hit-=dt;e.shot-=dt;
   if(e.stun>0){e.warn=0;continue}
   const sees=d<(e.boss?21:14)&&clear(s,e,p);
   e.alert=sees?5:e.alert-dt;
   let stride=0,dir=a;
   if(e.warn>0){
     e.warn-=dt;
     if(e.warn<=0){
       for(let j=0;j<(type===3?9:type===2?3:1);j++){
         const offset=type===3?(j-4)*.146:type===2?(j-1)*.16:0;
         shoot(s,e,e.theta+offset+(rng(s)-.5)*.074,1,[10,16,12,13][type],[10,12,10,13][type]*[.72,1,1.23][s.mode],2.1);
       }
       g.sfx('distant',(e.x-p.x)/13);e.shot=[1.12,1.56,1.49,.92][type]*(1.13-s.mode*.13);
     }
     continue;
   }
   if(sees){
     e.theta=a;
     if(e.shot<=0)e.warn=[.5,.62,.55,.72][type];
     if(d>8)stride=2.05;
     else if(d<3.5)stride=-1.8;
     else {stride=.95;dir+=Math.sin(e.id+s.t*1.9)>0?1.57:-1.57}
   }else if(e.alert>0||e.boss){
     const field=route(s,g,e.boss),i=tile(e),n=downhill(field,i);
     if(n!==i){
       const x=n%80+.5,y=(n/80|0)+.5;
       dir=clear(s,e,{x,y},e.boss?.84:.49)?Math.atan2(y-e.y,x-e.x):
         Math.atan2((i/80|0)+.5-e.y,i%80+.5-e.x);
     }
     stride=type===3?2.95:2.6;e.theta=dir;
   }else{
     dir=Math.atan2(e.homeY+Math.sin(e.id+s.t*.5)*2.5-e.y,e.homeX+Math.cos(e.id+s.t*.42)*2.5-e.x);
     e.theta=dir;stride=.82;
   }
   for(const o of s.enemies)if(e!==o&&Math.abs(e.x-o.x)<1.2&&Math.abs(e.y-o.y)<1.2){
     const r=dist(e,o);
     if(r>0&&r<1.25)move(s,e,(e.x-o.x)/r*dt,(e.y-o.y)/r*dt);
   }
   move(s,e,Math.cos(dir)*stride*dt,Math.sin(dir)*stride*dt);e.anim+=dt*stride*3;
 }
}
function step(s,g,dt){
 const p=s.p,w=gun[s.pick],keys=g.pressed,h=g.held;
 for(const k of ['cd','hit','gun','fire','scan','droneCD'])p[k]=Math.max(0,p[k]-dt);
 if(p.reload>0&&(p.reload-=dt)<=0)p.ammo=p.mag;
 if(p.heal>0&&(p.heal-=dt)<=0){p.hp=Math.min(p.max,p.hp+68);p.med--;g.label(p,'+ 生命','#8cfaad')}
 if(keys.map)g.map=!g.map;
 if(s.pin&&dist(s.pin,p)<1.6){s.pin=null;g.sfx('select');g.notify('抵达标记点',1.4)}
 let [dx,dy]=g.axis();
 if(keys.dash&&!p.cd){
   p.cd=(s.trial===2?1.7:2.8)*Math.pow(.75,p.step);p.roll=.245;p.heal=0;
   let a=dx||dy?Math.atan2(dy,dx):p.theta;
   p.ux=Math.cos(a);p.uy=Math.sin(a);g.sfx('slip');
 }
 if(p.roll>0){
   p.roll-=dt;move(s,p,p.ux*18*dt,p.uy*18*dt);g.pop(p,'#76f5df',2);
 }else{
   const speed=6*p.speed*(p.heal>0?.53:1)*dt;
   move(s,p,dx*speed,dy*speed);
   if(dx||dy){p.theta=Math.atan2(dy,dx);p.anim+=dt*12}
 }
 if(keys.scan&&p.scan<=0){
   p.scan=s.trial===1?5:Math.max(7,12-p.pulse*1.5);s.radar=4;g.sfx('magic');
   let n=0;
   for(const e of s.enemies)if(dist(p,e)<9*(1+p.pulse)){
     e.stun=3+p.pulse;hurt(s,g,e,18);n++;
   }
   g.notify('脉冲命中 '+n+' 个目标，地图已标记敌人');
 }
 s.radar=Math.max(0,(s.radar||0)-dt);
 const near=nearest(s.stores,t=>t.open?Infinity:dist(p,t));
 s.byExit=dist(s.exit,p)<4.3;
 s.near=near&&dist(near,p)<2.7;
 if(keys.use){
   if(s.near){cache(s,g,near);return}
   if(s.byExit&&s.keys>=2&&s.sector===2&&!s.chief){g.notify('先击倒重装督卫，解除信标封锁');return}
   if(s.keys>=2&&s.byExit&&!s.call){
     s.pin=null;s.call=1;g.mix.track('surge');g.notify('保持在信标内，守住 10 秒',2.8);
     for(let i=0;i<4;i++){
       const x=s.exit.x+(i-1.5)*6,y=s.exit.y+10;
       if(!blocked(s,x,y)){spawn(s,x,y,i%3);s.enemies[s.enemies.length-1].alert=15}
     }
   }else if(!s.call)g.notify(s.keys<2?'靠近标有菱形的货箱再搜索':'进入绿色信标范围呼叫救援');
 }
 if(keys.heal&&!p.heal){
   if(p.med>0&&p.hp<p.max){p.heal=1.1;g.sfx('shield')}
   else g.notify(p.med?'生命已满':'没有急救包，拾取绿色补给');
 }
 if((keys.reload||!p.ammo)&&p.ammo<p.mag&&p.reload<=0){p.reload=w.reload*Math.pow(.7,p.extra);g.sfx('click')}
 const target=nearest(s.enemies,e=>dist(e,p)<17&&clear(s,p,e)?dist(e,p):Infinity);
 if(p.drone&&p.droneCD<=0&&target){
  p.droneCD=.60/p.drone;hurt(s,g,target,20);g.sfx('shield');
 }
 if(h.manual||keys.manual)p.theta=Math.atan2((g.cursor.y-g.h*.51)/.78,g.cursor.x-g.w*.5);
 else if(g.aimX||g.aimY)p.theta=Math.atan2(g.aimY/.78,g.aimX);
 else if(target&&(h.fire||keys.fire))p.theta=Math.atan2(target.y-p.y,target.x-p.x);
 if((h.manual||h.fire||keys.manual||keys.fire)&&!p.gun&&p.ammo>0&&p.reload<=0&&p.roll<=0){
   p.heal=0;p.gun=w.gap/p.rate;p.ammo--;p.fire=.065;
   for(let i=0;i<w.count;i++)shoot(s,p,p.theta+(rng(s)*2-1)*w.scatter,0,w.vel,w.dmg*p.buff,w.count>1?.34:.72);
   g.sfx('burst');g.impact(w.count>1?5:1.4);
 }
 tickEnemies(s,g,dt);
 for(const b of s.shots){
   b.life-=dt;
   const sub=Math.ceil(Math.hypot(b.vx,b.vy)*dt/.38);
   for(let i=0;i<sub&&b.life>0;i++){
     b.x+=b.vx*dt/sub;b.y+=b.vy*dt/sub;
     if(blocked(s,b.x,b.y,.035)){g.pop(b,'#ffd463',3);b.life=0;break}
     if(b.owner){
       if(dist(b,p)<.59){wound(s,g,b.damage);b.life=0}
     }else{
       const e=s.enemies.find(e=>e.hp>0&&dist(b,e)<(e.boss?1:.67));
       if(e){hurt(s,g,e,b.damage);b.life=0;break}
       const drum=s.bombs.find(d=>dist(b,d)<.54);
       if(drum){drum.hp-=b.damage;b.life=0}
     }
   }
 }
 s.shots=s.shots.filter(b=>b.life>0);
 for(let i=s.bombs.length-1;i>=0;i--){
   const b=s.bombs[i];if(b.hp<=0){s.bombs.splice(i,1);blast(s,g,b.x,b.y,4.6,148)}
 }
 s.enemies=s.enemies.filter(v=>v.hp>0);
 s.loot=s.loot.filter(t=>{
   if(dist(p,t)>1.65)return true;
   if(t.type==='med')p.med++;else p.shield=Math.min(p.cap,p.shield+(t.type==='cell'?25:100));
   g.label(t,t.type==='med'?'+1 急救包':'护甲充能','#8fffe2');g.sfx('loot');s.score+=24;return false;
 });
 s.remaining-=dt;
 const local=s.t-(s.start||0);
 if(s.trial===1&&local>=s.sonar){
   s.sonar=local+14;
   for(const e of s.enemies)if(dist(e,p)<29)e.alert=8;
   g.sfx('alarm');g.notify('定位暴露　附近守卫正在靠拢',2);
 }
 if((s.trial===2||s.sector||s.call||local>40)&&local>s.helicopter){
   s.helicopter=local+(s.trial===2?5:Math.max(3.3,9-1.4*s.sector-.63*s.mode));
   s.air.push({x:p.x,y:p.y,r:3.15+.35*s.sector,t:2});
   if(s.trial===2)s.air.push({x:L(p.x+dx*5,1,79),y:L(p.y+(dy||(!dx?-1:0))*5,1,65),r:4,t:2.75,duration:2.75});
   g.sfx('alarm');
 }
 s.air=s.air.filter(a=>{
   a.t-=dt;if(a.t>0)return true;
   g.sfx('blast');g.pop(a,'#ff762a',34,220);
   if(dist(a,p)<a.r){wound(s,g,34+7*s.mode);g.impact(9)}
   for(const e of s.enemies)if(dist(a,e)<a.r)hurt(s,g,e,146);
   return false;
 });
 if(s.call&&s.escape>2&&s.lockIn===0){
   s.lockIn=1;
   for(let j of [-1,1]){
     const x=L(s.exit.x+j*10,3,77),y=s.exit.y+1;
     if(!blocked(s,x,y)){spawn(s,x,y,1);s.enemies[s.enemies.length-1].alert=12}
   }
 }
 if(s.remaining<=35&&!s.alert){s.alert=true;g.mix.track('surge');g.notify('风暴逼近！35 秒内撤离')}
 if(local>14&&s.t>s.wave){
   s.wave=s.t+13-s.mode*2;
   const a=rng(s)*TAU,x=L(p.x+Math.cos(a)*11,3,77),y=L(p.y+Math.sin(a)*11,3,63);
   if(!blocked(s,x,y)){spawn(s,x,y,(rng(s)*3)|0);s.enemies[s.enemies.length-1].alert=9}
 }
 if(s.call&&s.byExit)s.escape+=dt;
 if(p.hp<=0||s.remaining<=0||s.escape>=10){
   const win=p.hp>0&&s.remaining>0&&s.escape>=10;
   if(win){
     s.score+=1000+Math.ceil(s.remaining)*5+s.mode*300+(s.risky?1400:0);
     if(s.sector<2){
       s.choice={travel:true,tag:'第 '+(s.sector+1)+' 防区　·　接应成功',title:'下一程，如何行动？',
         text:'已得 '+s.score+' 分，携带 '+s.perks.length+' 件改装。继续深入可保留装备，阵亡会失去通关奖励。',
         items:[['稳妥转场','护甲回复，增加急救包。下一防区会有空袭。'],['高危合约','时间缩短 36 秒，增援重装队，成功额外奖励 1400 分。'],['撤离结算','结束本次行动，记录本局胜利和最高分。']]};
       if(s.trial){
       s.choice.text='试炼必须完成三个港区。保留全部改装，选择下一段航程。';
       s.choice.items.pop();
       if(s.trial===3)s.choice.items[1][1]='时间缩短 15 秒，增援重装队。成功额外奖励 1400 分。';
     }
     g.sfx('banner');return;
     }
     s.score+=1800;
   }
   g.finish(win,(win?'三处防区全部撤离，舰队已接应。':p.hp<=0?'护甲被击破。利用掩体换弹，脉冲能让守卫瘫痪。':'风暴封港。带齐密钥后尽快前往北侧信标。')+' 回收 '+s.keys+' 枚密钥，击倒 '+s.kills+' 名守卫。');
 }
}
function map(g,large,col){
 const {c,s,w,h}=g,p=s.p;
 const m=g.mapSize=L(Math.min(w,h)*.21,78,148);
 const W=large?Math.min(w*.88,h*.92):m,H=W*66/80,x=large?(w-W)*.5:w-W-10,y=large?(h-H)*.5:10;
 g.bounds={x,y,W,H};
 if(large)R.rect(c,0,0,w,h,0,'#00112268');
 R.rect(c,x-2,y-2,W+4,H+4,5,'#80dce863');
 R.rect(c,x,y,W,H,4,'#071924ea');
 c.save();c.translate(x,y);c.scale(W/80,W/80);
 c.fillStyle='#4b6369';for(const b of s.walls)c.fillRect(b.x-b.w/2,b.y-b.h/2,b.w,b.h);
 c.beginPath();c.moveTo(p.x,p.y);for(const a of g.path)c.lineTo(a.x,a.y);
 c.strokeStyle=col;c.lineWidth=large?.4:.86;c.setLineDash([1.3,1]);c.stroke();c.setLineDash([]);
 if(s.pin){R.oval(c,s.pin.x,s.pin.y,2.2,2.2,col);R.oval(c,s.pin.x,s.pin.y,.9,.9,'#082c39')}
 c.fillStyle='#ffcb65';
 for(const v of s.stores.filter(v=>!v.open))c.fillRect(v.x-1.6,v.y-1.6,3.2,3.2);
 const e=s.exit;
 R.oval(c,e.x,e.y,3,3,'#4fffa7');R.oval(c,e.x,e.y,1.6,1.6,'#0d5565');
 for(const e of s.enemies)if(s.radar>0||dist(e,p)<10||e.boss)R.oval(c,e.x,e.y,e.boss?2.2:1.08,e.boss?2.2:1.08,'#ff5b5e');
 c.translate(p.x,p.y);c.rotate(p.theta);
 R.poly(c,[3,0,-2,-2.3,-1,0,-2,2.3],'#a3fdff');c.restore();
 if(large){
   R.txt(c,'点选目的地规划路线，再点标记取消',w/2,y-16,13,'#deffff');
   R.txt(c,'金色货箱　　绿色撤离点　　红色守卫',w/2,y+H+13,12)
 }
}
function water(g){
 const {c,s,screen,w,h,zoom:z}=g;
 const a=screen(0,0),b=screen(80,66);
 const ty=b.y+z*.34,by=a.y-z*.33;
 if(ty>h&&by<0)return;
 c.save();c.beginPath();c.rect(0,ty,w,h);if(by>0)c.rect(0,0,w,by);c.clip();
 c.fillStyle='#092937';c.fillRect(0,0,w,h);
 const t=g.reduce?0:s.t,rand=R.seeded(7254);
 for(let i=0;i<52;i++){
   const x=((i+1)*2-s.p.x)*z+w*.5;
   if(x< -2*z||x>w+2*z)continue;
   for(const yy of [by,ty]){
    if(yy<0||yy>h)continue;
    const sgn=yy===ty?1:-1;
    if(i%3===0){
      const tone=i%2?'#18bebf':'#ff8824';
      R.glow(c,x,yy,z*3,tone+'77');
      for(let j=0;j<34;j++){
        c.fillStyle=R.color(tone,.54*(1-j/34));
        c.fillRect(x+Math.sin(t*2.4+j*26)*z*.53,yy+j*sgn*z*.23,z*(.18+rand()*.86),1.2+rand()*2);
      }
    }
    for(let j=0;j<22;j++){
      c.fillStyle=j%2?'#729da938':'#05111d85';
      c.fillRect(x+Math.sin(t*.89+13*j)*z+rand()*z,yy+j*sgn*z*.56,rand()*z*1.45,.5+rand()*1.9);
    }
    if(i%4===0){
      R.oval(c,x,yy+sgn*4,z*.4,z*.34,'#0b1b26');R.oval(c,x,yy+sgn*4,z*.32,z*.24,'#3b565f');R.oval(c,x,yy+sgn*4,z*.17,z*.14,'#081c28');
    }
   }
 }
 c.restore();
}
function draw(g){
 const {s,c,w,h,zoom:z,screen}=g,p=s.p;
 g.scene?.draw();
 water(g);
 for(const b of s.air){
   const a=screen(b.x,b.y);
   c.fillStyle='#ff512342';c.strokeStyle='#ff6039';c.lineWidth=2;
   c.beginPath();c.ellipse(a.x,a.y,b.r*z,b.r*z*.78,0,0,TAU);c.fill();c.stroke();
   const radius=b.r*z*L(1-b.t/(b.duration||(b.r===4?2.75:2)),0,1);
   c.fillStyle='#ff633263';c.beginPath();c.ellipse(a.x,a.y,radius,radius*.78,0,0,TAU);c.fill();
   R.txt(c,'空袭 '+b.t.toFixed(1),a.x,a.y+18,13,'#ffedd0');
 }
 for(const b of s.stores){
   const {x,y}=screen(b.x,b.y);
   if(b.open){if(g.world.hidden)R.rect(c,x-14,y-9,28,18,2,'#657783');continue}
   if(g.world.hidden)R.rect(c,x-18,y-12,36,24,4,'#c98328');
   const r=9+Math.sin(s.t*4)*1.6,t=y-z*.99;
   R.glow(c,x,t,36,'#ffba4ddb');R.poly(c,[x,t-r,x+r,t,x,t+r,x-r,t],'#ffdd80');
   R.poly(c,[x,t-4,x+4,t,x,t+4,x-4,t],'#48431b');
 }
 for(const v of s.loot){
   const {x,y}=screen(v.x,v.y),col=v.type==='med'?'#9affe0':'#75daff';
   R.glow(c,x,y,19,col);R.rect(c,x-8,y-8,16,16,4,'#164658');R.txt(c,v.type==='med'?'+':'◆',x,y,14,col);
 }
 const ex=screen(s.exit.x,s.exit.y);
 c.lineWidth=2;c.strokeStyle='#59ffbd';c.fillStyle='#52ffbc35';
 c.beginPath();c.ellipse(ex.x,ex.y,4.3*z,4.3*z*.78,0,0,TAU);c.fill();c.stroke();
 R.txt(c,s.call?'撤离 '+Math.floor(s.escape*10)+'%':'救援信标',ex.x,ex.y,15,'#8effc2');
 for(const b of s.shots){
   const pt=screen(b.x,b.y);c.strokeStyle=b.owner?'#ff724a':'#ffdf89';c.lineWidth=b.owner?4:2;
   c.beginPath();c.moveTo(pt.x,pt.y-10);c.lineTo(pt.x-b.vx*.52,pt.y-10-b.vy*.46);c.stroke();
   R.glow(c,pt.x,pt.y-10,8,c.strokeStyle);
 }
 for(const e of [p,...s.enemies]){
   let {x,y}=screen(e.x,e.y);const hero=e===p,rad=z*(e.boss?1.06:.7);
   if(x<-25||x>w+25||y<-25||y>h+45)continue;
   if(hero||e.stun>0){
     c.strokeStyle=hero?'#70f9ff':'#8abaff';c.lineWidth=1.8;c.beginPath();c.ellipse(x,y,rad*1.32,rad,0,0,TAU);c.stroke();
   }
   if(e.warn>0||hero){
     const v=hero?4:11,dx=Math.cos(e.theta),dy=Math.sin(e.theta)*.78;
     c.save();c.strokeStyle=hero?'#b9feefad':'#ff7964';c.lineWidth=hero?1.5:2.2;
     c.setLineDash([5,6]);c.beginPath();c.moveTo(x+dx*z,y+dy*z-10);c.lineTo(x+dx*z*v,y+dy*z*v-10);c.stroke();c.restore();
   }
   if(hero){R.poly(c,[x-6,y-rad-23,x+6,y-rad-23,x,y-rad-17],'#82ffff');continue}
   if(e.stun>0||e.warn>0||e.boss)R.txt(c,e.stun>0?'瘫痪':e.boss?'重装督卫':'!',x,y-rad-31,13,e.stun>0?'#72f9ff':'#ffae79');
   R.rect(c,x-rad,y-rad-18,rad*2,4,2,'#1b2538');R.rect(c,x-rad,y-rad-18,2*rad*e.hp/e.max,4,2,'#ff7464');
 }
 if(s.radar>2.9){
   c.strokeStyle='#53ecf4';c.lineWidth=2;c.beginPath();c.ellipse(w/2,h*.51,(4-s.radar)*z*10,(4-s.radar)*z*7.8,0,0,TAU);c.stroke();
 }
 const {target,col,guard}=destination(s,g),goal=screen(target.x,target.y);
 const path=g.path;
 if(!g.map){
  for(let j=2;j<Math.min(path.length,22);j+=2){
    const q=screen(path[j].x,path[j].y);
    c.globalAlpha=g.reduce?.46:.45+.27*Math.sin(j*.7-s.t*4.8);
    R.oval(c,q.x,q.y,Math.min(3,z*.13),Math.min(2.4,z*.11),col);
  }
  c.globalAlpha=1;
  if(s.pin){c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.ellipse(goal.x,goal.y,z*.65,z*.5,0,0,TAU);c.stroke()}
 }
 if(goal.x<42||goal.x>w-42||goal.y<70||goal.y>h-70){
   const next=path[Math.min(path.length-1,6)],way=next?screen(next.x,next.y):goal;
   const a=Math.atan2(way.y-h*.51,way.x-w*.5),r=Math.min(w*.34,h*.305);
   c.save();c.translate(w*.5+r*Math.cos(a),h*.51+r*Math.sin(a));
   R.rect(c,-25,12,50,20,6,'#081624d9');R.txt(c,(path.length||Math.ceil(dist(p,target)))+' m',0,22,12,col);
   c.rotate(a);R.poly(c,[13,0,-6,-8,-2,0,-6,8],col);c.restore();
 }
 for(let i=0;i<(g.reduce?0:65);i++){
   const u=(i*541+10000*w-s.t*53)%w,v=(s.t*585+133*i)%h;
   c.strokeStyle='#c9eeff54';c.lineWidth=.66;c.beginPath();c.moveTo(u,v);c.lineTo(u-1,v+10);c.stroke();
 }
 if(p.hit>0){c.strokeStyle=R.color('#ff6242',p.hit*2.8);c.lineWidth=18;c.strokeRect(0,0,w,h)}
 const W=Math.min(w-118,260),small=w<570;
 R.rect(c,10,10,W,66,9,'#091622e6');R.txt(c,'港区 '+(s.sector+1)+'　密钥 '+Math.min(2,s.keys)+'/2 · '+s.kills+' 击倒',21,26,12,'#ffdc9c','left');
 R.txt(c,R.clock(s.remaining),W-1,26,14,s.remaining<35?'#ff7468':'#f2fbff','right');
 R.rect(c,21,39,W-22,7,3,'#273f4e');R.rect(c,21,39,(W-22)*p.hp/p.max,7,3,'#65e3c0');
 R.rect(c,21,49,(W-22)*Math.min(1,p.shield/p.cap),3,1,'#5abcdc');
 R.txt(c,p.heal>0?'治疗中':p.reload>0?'装填中':p.ammo+' / '+p.mag+'　'+['突击','霰弹','精准'][s.pick],21,63,12,'#f3faf7','left');
 R.txt(c,'生命 '+Math.ceil(p.hp),W-1,63,12,'#a3eddd','right');
 const status=s.trial===1&&s.sonar-(s.t-(s.start||0))<3?'侦测倒计时　'+Math.ceil(s.sonar-(s.t-(s.start||0)))+' 秒':s.pin?'前往标记点':s.call?(s.byExit?'守住阵地　'+Math.ceil(10-s.escape)+' 秒':'返回绿色信标'):s.near?(g.touch?'搜索货箱':'搜索货箱  E'):s.keys>=2?s.sector===2&&!s.chief?'击倒督卫，解除封锁':s.byExit?(g.touch?'呼叫救援':'呼叫救援  E'):'前往绿色信标':'搜寻金色货箱';
 const mw=Math.min(200,w-116);
 R.rect(c,small?10:w/2-100,small?80:10,mw,28,7,'#0a1c2bd9');
 R.txt(c,status,small?10+mw/2:w/2,small?94:24,13,col);
 map(g,g.map,col);
 g.cooldown('dash',p.cd);g.cooldown('reload',p.reload);g.cooldown('scan',p.scan);
 g.cooldown('heal',p.heal,'治疗 '+p.med);
 g.cooldown('use',0,s.byExit?'撤离':'搜索');
 g.buttons.use.classList.toggle('ready',!!s.near||s.byExit&&s.keys>=2&&!s.call&&!guard);
}
R.modules.mistport={
 trials:[
   ['猎场回声','每 14 秒暴露位置，周围敌人会围猎你。脉冲冷却降至 5 秒。通过三港。'],
   ['双重空袭','每 5 秒轰炸脚下和移动前方。翻滚冷却缩短。利用空袭清敌，撤离三港。'],
   ['末班渡船','每港只剩 69 秒，每箱加时 9 秒。在三个港区完成撤离。']
 ],
 unit:'武器',kits:[['突击步枪','均衡连射，27 发弹匣。适合边移动边压制。'],['战术霰弹','近身齐射六枚弹丸，额外获得 33 点生命。'],['精确步枪','单发伤害 69，远距离点射。留意弹匣余量。']],
 keys:{KeyJ:'fire',KeyE:'use',Space:'dash',KeyR:'reload',KeyQ:'scan',KeyF:'heal',KeyM:'map'},
 cue:s=>s.call||s.alert?'surge':'quay',valid,newGame,take,mount,step,size,pointer,draw,unmount(g){g.scene?.dispose?.()}
};
})();