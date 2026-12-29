'use strict';
(() => {
const R=Frontiers,{limit:L,rng}=R;
const styles=[
 ['流萤','攻速快，第四次斩击引发穿透剑气。'],
 ['磐石','格挡容错更高。弹反震退身边所有敌人并回血。'],
 ['逐月','强化空中斩，闪身穿过敌人时留下伤害残影。']
];
const stages=[
 ['听雪渡','剑客试探','清理渡口的四名追兵。',[0,0,1,0]],
 ['照影林','冷箭伏击','留意弓手的准星，格挡可反射箭矢。',[0,2,0,1,2,4,1]],
 ['沉钟台','守桥人','守桥人跃起后会震地，跳跃可避开。',[1,3,0,2,1,4]],
 ['红枫渡','刀阵','提防隐士闪袭。击破守势可以打断蓄力。',[4,0,2,4,1,2,0,4]],
 ['长明殿','灯主','灯主半血后改变攻势，闪身与弹反都能化解突刺。',[5,2,4,1,2]]
];
const spirits=[
 ['折竹','斩击伤害提高 28%。可叠加。'],
 ['落雪','每次连击命中第 3 刀会恢复 5 点生命。'],
 ['回岚','闪身冷却缩短 30%，并多一次空中跳跃。'],
 ['飞鸿','每次收尾斩都会射出一枚穿透剑气。'],
 ['烛心','生命上限增加 35，立即额外恢复 45。'],
 ['青霜','完美弹反时冻结所有敌人 2 秒。'],
 ['疾风','斩击间隔缩短 16%，剑意获取提高。'],
 ['燎原','大招追加两次冲击，剑意消耗降低 10 点。'],
 ['斩浪','扩大斩击范围，并使敌方架势更易崩溃。']
];
const foes=[
 {name:'巡山客',life:84,spd:87,reach:72,cd:1.4,dmg:13,cast:.74,color:'#985342'},
 {name:'山卫',life:142,spd:58,reach:100,cd:2.1,dmg:22,cast:1.08,color:'#975b38'},
 {name:'弓手',life:64,spd:66,reach:480,cd:2.2,dmg:15,cast:.87,color:'#396362'},
 {name:'守桥人',life:565,spd:96,reach:130,cd:1.45,dmg:24,cast:.84,color:'#893d3c'},
 {name:'影刀',life:94,spd:139,reach:170,cd:1.35,dmg:16,cast:.57,color:'#674777'},
 {name:'灯主',life:855,spd:107,reach:144,cd:1.18,dmg:24,cast:.72,color:'#962837'}
];
const big=e=>e.type===3||e.type===5;
const ms=(type)=>type===5?1.58:type===3?1.42:type===1?1.15:.97;
function wave(s){
 s.enemies=[];s.bolts=[];s.timers=[];s.leaves=0;s.elapsed=0;s.hits=0;s.recover=0;s.streak=0;s.roundKills=0;
 s.queue=stages[s.stage][3].map((v,i)=>({type:v,wait:[.55,2.7,6.7,10,14,18,21,24][i]+(s.stage===4?i*3:0)}));
 Object.assign(s.p,{x:530,y:0,v:0,face:1,jumps:0,guard:false,lock:0,combo:0,i:1.5,dash:0,ward:0});
 s.note=4;s.volley=4.8;s.incoming=null;
}
function newGame(pick,mode,seed,_sector,_zone,meta){
 const max=(pick===1?180:145)+(mode===0?25:0);
 const s={seed,pick,mode,trial:meta?.trial||0,t:0,stage:0,kills:0,score:0,parries:0,best:0,buffs:Array(9).fill(0),uid:0,
   p:{hp:max,max,qi:25,slashed:0,step:0,stamina:100,skill:0,hit:0,cool:0,swing:0,chain:0,hold:0,grace:0,air:0,burn:0}};
 wave(s);return s;
}
function enter(s,type){
 const f=foes[type],boss=type===3||type===5;
 const side=s.p.x<340?1:s.p.x>1000?-1:rng(s)<.5?1:-1;
 const life=Math.round(f.life*[1.05,1.37,1.84][s.mode]*(1+s.stage*.055)*(boss?1.72:1));
 s.enemies.push({id:++s.uid,x:L(s.p.x+side*(290+rng(s)*130),60,1300),y:0,face:-side,hp:life,max:life,type,
   cd:.62,cast:0,stun:0,armor:0,hit:0,anim:0,attack:0,guard:boss?11:type===1?6:3,step:0,flash:0,phase:0,action:'',times:0});
}
function addQi(s,n){s.p.qi=Math.min(100,s.p.qi+n*(1+.18*s.buffs[6]))}
function burst(g,e,col,n=12,v=110,y=34){
 const p=g.point(e.x,e.y+y);g.effect(p.x,p.y,col,n,v);
}
function number(g,e,t,col,y=74){
 const p=g.point(e.x,e.y+y);g.text(p.x,p.y,t,col)
}
function strike(s,g,e,amount,force=12,breakPower=1){
 if(e.hp<=0)return;
 const p=s.p,dmg=Math.round(amount*(big(e)&&e.cast>0&&breakPower<=2?.58:1)*(1+.28*s.buffs[0])*(e.stun>0?1.25:1));
 e.hp-=dmg;e.hit=.13;e.x=L(e.x+Math.sign(e.x-p.x)*force*(big(e)?.28:1),35,1325);
 e.armor+=breakPower*(1+.35*s.buffs[8]);s.streak=1.6;s.hits++;s.best=Math.max(s.best,s.hits);
 if(e.armor>=e.guard&&(!big(e)||breakPower>5||e.cast<=0&&e.stun<=0)){

   e.armor=0;e.stun=big(e)?.66:1.02;e.cast=0;e.cd=.53;e.y=0;
   if(e.hp>0)number(g,e,'破势','#ffc987',110);
 }
 burst(g,e,'#ffeac3');number(g,e,dmg,'#fff',74*ms(e.type));
 g.impact(dmg>50?7:3);s.score+=4;
 if(e.hp<=0){
   s.score+=big(e)?550:85+s.stage*20;s.kills++;s.roundKills++;s.recover=s.elapsed+.68;addQi(s,9);
   burst(g,e,'#ff7c61',22,150);g.sfx('thud');
 }
}
function defend(s,g,e,amount,low=false){
 const p=s.p;if(p.i>0||p.dash>0||p.skill>0||low&&p.y>28)return;
 if(p.guard&&p.stamina>0&&!low){
   if(p.ward>0){
     p.i=.34;p.stamina=100;p.riposte=.96;p.counterTarget=e?.id;s.parries++;s.score+=65;addQi(s,28);
     if(s.pick===1||s.trial===2)p.hp=Math.min(p.max,p.hp+(s.trial===2?21:10));
     for(const o of s.enemies){
       if(o===e||s.pick===1&&Math.abs(o.x-p.x)<168)strike(s,g,o,50,29,9);
       if(s.buffs[5]){o.stun=2*s.buffs[5];o.cast=0;o.y=0}
     }
     burst(g,p,'#94faff',30,168);number(g,p,'弹反','#b6f6ff',94);
     g.sfx('parry');g.freeze=.105;g.impact(6);return;
   }
   p.stamina=Math.max(0,p.stamina-29);p.i=.23;amount=Math.ceil(amount*.16);
   burst(g,p,'#baffff');g.sfx('shield');
 }else{
   p.i=.64;p.lock=.23;p.combo=0;p.x=L(p.x+(e&&e.x<p.x?1:-1)*21,28,1332);
   s.hits=0;burst(g,p,'#ff6e69',14,120);g.impact(8);g.sfx('hit');
 }
 p.hp=Math.max(0,p.hp-Math.round(amount*[.7,1,1.31][s.mode]));p.hit=.19;
}
function bolt(s,x,y,vx,vy,kind,source,amount){
 s.bolts.push({x,y,vx,vy,kind,source:source?.id,amount,hit:[],ttl:2.9});
}
function sword(s,g){
 const p=s.p;
 if(p.chain<=0)p.combo=0;
 p.combo=p.combo%3+1;p.slashed++;p.chain=.83;
 p.air=+(p.y>0);p.lock=[0,.27,.25,.42][p.combo]*(s.pick===0?.88:1)*Math.pow(.84,s.buffs[6]);
 p.swing=.22;p.flash=.105;p.x=L(p.x+p.face*(p.combo===3?24:12),28,1332);
 const range=(p.combo===3?131:105)+18*s.buffs[8];let n=0;
 for(const e of s.enemies){
  if((e.x-p.x)*p.face<-(p.combo===3?62:24)||Math.abs(p.x-e.x)>range||Math.abs(p.y-e.y)>94)continue;
  strike(s,g,e,[0,24,30,51][p.combo]*(p.air&&s.pick===2?1.8:1),p.combo===3?22:9,p.combo===3?2:1);n++;
 }
 if(n){
   addQi(s,n*4);g.freeze=.032;
   if(p.combo===3)p.hp=Math.min(p.max,p.hp+5*s.buffs[1]);
 }
 if((s.pick===0&&p.slashed%4===0)||(p.combo===3&&s.buffs[3]))bolt(s,p.x,35,p.face*484,0,'wave',null,26+s.buffs[3]*11);
 g.sfx('slash');
}
// A second, deliberate press after a parry commits to a pursuit through the target.
function pursue(s,g){
 const p=s.p;
 const target=s.enemies.find(e=>e.id===p.counterTarget&&e.hp>0)||
  s.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.abs(p.x-a.x)-Math.abs(p.x-b.x))[0];
 if(!target)return;
 const from=p.x,direction=target.x>from?1:-1;
 p.riposte=0;p.ward=0;p.hold=0;p.guard=false;p.i=.44;p.lock=.37;p.swing=.22;
 p.x=L(from+direction*Math.min(328,Math.abs(target.x-from)+42),28,1332);
 p.face=target.x>p.x?1:-1;p.combo=3;p.chain=.5;
 p.trail={from,to:p.x,time:.34};
 s.counters=(s.counters||0)+1;
 for(const e of s.enemies)if(e.x>=Math.min(from,p.x)-39&&e.x<=Math.max(from,p.x)+39){
    strike(s,g,e,67,18,6);addQi(s,4)
 }
 number(g,p,'回风斩','#ffebac',111);g.sfx('slash');g.impact(6);g.freeze=.072;
}
function enemyTick(s,g,e,dt){
 const p=s.p,f=foes[e.type],boss=big(e),furious=e.type===5&&e.hp<e.max*.5;
 e.hit-=dt;e.attack-=dt;e.stun-=dt;e.anim+=dt;e.step*=.89;
 if(e.hp<=0||e.stun>0)return;
 const gap=p.x-e.x,d=Math.abs(gap);
 if(furious&&!e.phase){e.phase=1;g.notify('灯主 · 第二式　提防双重震波',2.7);g.sfx('alarm')}
 if(e.cast>0){
   e.cast-=dt;
   if(boss&&e.cast>.31)e.face=gap>=0?1:-1;
   if(e.action==='quake')e.y=Math.sin(Math.PI*e.cast/e.total)*119;
   if(e.cast<=0){
     e.attack=.26;e.cd=f.cd*(furious?.64:1)*(boss?.74:1);e.y=0;g.sfx(e.action==='quake'?'blast':'slash',(e.x-p.x)/620);
     if(e.action==='arrow'){
       const vx=e.face*309;
       bolt(s,e.x,46,vx,L((p.y-8)*309/Math.max(80,d),-125,110),'arrow',e,f.dmg);
     }else if(e.action==='quake'){
       g.impact(7);burst(g,e,'#ffbf70',25,180,2);
       for(let sign of [-1,1])bolt(s,e.x,8,sign*284,0,'ground',e,f.dmg);
       if(furious)s.timers.push({ttl:.39,x:e.x,repeat:true});
     }else{
       const reach=e.action==='dash'?205:f.reach+18;
       if(gap*e.face>=-10&&d<reach&&p.y<75)defend(s,g,e,f.dmg);
       if(e.action==='dash')e.x=L(e.x+e.face*152,40,1320);
       if(furious&&e.stun<=0){
         for(let dir of [-1,1])bolt(s,e.x,44,dir*305,0,'arrow',e,18)
       }
     }
   }
   return;
 }
 e.cd-=dt;
 if(e.attack>0)return;
 e.face=gap>=0?1:-1;
 const warn=boss&&e.times%3===0,lunging=e.type===4||(boss&&e.times%3===2);
 if(e.cd<=0&&(d<f.reach||(warn&&d<530)||lunging&&d<192)){
   e.action=warn?'quake':lunging?'dash':e.type===2?'arrow':'cut';
   e.times++;e.total=e.cast=(warn?.99:f.cast)*(furious?.80:1)*(s.mode===0?1.1:1);
   e.aim=p.y;
 }else{
   let speed=d>f.reach*.77?1:e.type===2&&d<202?-.55:0;
   if(speed!==0){e.step=1;e.x+=speed*e.face*f.spd*dt*(furious?1.45:1)*(s.trial===2?1.45:1)}
   for(const o of s.enemies)if(e!==o&&Math.abs(e.x-o.x)<40)e.x+=(e.x<o.x?-1:1)*38*dt;
   e.x=L(e.x,35,1325);
 }
}
function take(s,i,v,g){
 const k=v.ids[i],p=s.p;s.buffs[k]++;
 if(k===4){p.max+=35;p.hp+=45}
 if(s.trial!==2)p.hp=Math.min(p.max,p.hp+Math.floor(p.max*.26));p.qi=Math.min(100,p.qi+18);
 p.trail=null;p.riposte=0;s.stage++;wave(s);g.fx=[];g.cache=null;
 g.mix.track('surge');g.notify('第 '+(s.stage+1)+' 关　'+stages[s.stage][0],1.9);
}
function step(s,g,dt){
 if(g.freeze>0){g.freeze-=dt;return}
 const p=s.p,h=g.held,k=g.pressed;
 s.elapsed+=dt;s.note-=dt;s.streak-=dt;
 if(s.trial===1||s.trial===3){
   s.volley-=dt;
   if(s.volley<=1.15&&!s.incoming){
     const side=p.x<330?1:p.x>1030?-1:rng(s)<.5?1:-1;
     s.incoming={side};g.sfx('alarm',side*.8);
   }
   if(s.volley<=0){
     const side=s.incoming.side;
     if(s.trial===1){
       for(const y of [40,76])bolt(s,p.x+side*293,y,-side*306,0,'arrow',null,15);
     }else{
       for(const dir of [-1,1])bolt(s,p.x+dir*240,8,-dir*292,0,'ground',null,21);
       g.impact(4);
     }
     s.volley=6.2-s.stage*.38;s.incoming=null;
   }
 }
 if(s.streak<=0)s.hits=0;
 if(s.queue.length){
   const q=s.queue[0];
   if(s.elapsed>q.wait*(s.trial===2?.64:1)||!s.enemies.length&&s.elapsed>.65&&s.elapsed>=(s.recover||0)){enter(s,q.type);s.queue.shift()}
 }
 const dx=g.axis()[0];
 if(p.riposte>0)p.riposte=Math.max(0,p.riposte-dt);
 if(p.trail&&(p.trail.time-=dt)<=0)p.trail=null;
 if(k.attack&&p.riposte>0&&!p.skill&&p.dash<=0){pursue(s,g);k.attack=false}
 for(const a of ['i','swing','lock','ward','skill','chain','cool','hit','grace','hold'])p[a]=Math.max(0,p[a]-dt);
 if(k.jump||k.up||g.padY<-.65&&!g.high)p.grace=.16;
 g.high=g.padY<-.65;
 if(k.attack)p.hold=.18;
 const foe=s.enemies.slice().sort((a,b)=>Math.abs(p.x-a.x)-Math.abs(p.x-b.x))[0];
 if(p.dash<=0&&p.lock<=0){
   if(Math.abs(dx)>.12)p.face=Math.sign(dx);
   else if(foe)p.face=foe.x>p.x?1:-1;
 }
 if(k.dash&&!p.cool&&!p.skill){
   p.riposte=0;
   p.dash=.21;p.travel=Math.abs(dx)>.1?Math.sign(dx):p.face;p.i=.31;p.lock=0;p.cool=1.44*Math.pow(.7,s.buffs[2]);p.guard=false;
   p.displaced=[];g.sfx('slip')
 }
 if(p.dash>0){
   p.dash=Math.max(0,p.dash-dt);
   p.x=L(p.x+p.travel*790*dt,28,1332);burst(g,p,'#99dbfe',2,60);
   if(s.pick===2)for(const e of s.enemies)if(Math.abs(e.x-p.x)<41&&!p.displaced.includes(e.id)){strike(s,g,e,32);p.displaced.push(e.id)}
 }else{
   if(p.grace>0&&(p.y===0||p.jumps<1+(s.buffs[2]||s.trial===3?1:0))&&!p.skill){
     p.grace=0;p.jumps++;p.v=542;g.sfx('slip');
   }
   p.v-=1160*dt;p.y+=p.v*dt;
   if(p.y<=0){p.y=0;p.v=0;p.jumps=0}
   if(k.guard&&p.stamina>12&&!p.skill&&p.ward<=0){p.ward=s.pick===1?.37:.24;p.lock=0;p.stamina-=5}
   p.guard=(h.guard||p.ward>0)&&p.stamina>0&&!p.skill&&!p.trail;
   p.stamina=L(p.stamina+(p.guard?-22:h.guard?0:34)*dt,0,100);
   const mag=Math.abs(dx)>.1?dx:0;
   p.x=L(p.x+mag*247*dt*(p.guard?.38:p.lock>0?.47:1),28,1332);
   p.step+=Math.abs(mag)*dt*14;p.walk=Math.abs(mag);
   if(k.special&&!p.skill){
     const cost=Math.max(30,60-s.buffs[7]*10);
     if(p.qi>=cost){
       p.riposte=0;p.skill=.85;p.lock=.88;p.i=.84;p.qi-=cost;p.guard=false;
       for(let i=0;i<3+s.buffs[7]*2;i++)s.timers.push({ttl:.05+i*.13,x:p.x});
       g.sfx('magic');g.impact(8);
     }else g.notify('剑意不足，命中或弹反可蓄力',1.4);
   }
   if(!p.guard&&!p.lock&&(p.hold>0||h.attack)){
     if(foe&&Math.abs(foe.x-p.x)<118&&Math.abs(mag)<.2)p.face=foe.x<p.x?-1:1;
     p.hold=0;sword(s,g);
   }
 }
 for(const t of s.timers)if((t.ttl-=dt)<=0){
   if(t.repeat){for(let sign of [-1,1])bolt(s,t.x,8,sign*385,0,'ground',null,19)}
   else {for(const e of s.enemies)if(Math.abs(e.x-p.x)<425)strike(s,g,e,47,6,2);g.sfx('slash')}
 }
 s.timers=s.timers.filter(t=>t.ttl>0);
 for(const e of s.enemies)enemyTick(s,g,e,dt);
 for(const b of s.bolts){
   b.ttl-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(b.kind==='wave'){
    for(const e of s.enemies)if(Math.abs(e.x-b.x)<28&&!b.hit.includes(e.id)){b.hit.push(e.id);strike(s,g,e,b.amount)}
   }else if(Math.abs(p.x-b.x)<25&&(b.kind==='ground'?p.y<26:Math.abs(p.y+36-b.y)<40)){
     defend(s,g,s.enemies.find(e=>e.id===b.source),b.amount,b.kind==='ground');b.ttl=0;
   }
 }
 s.bolts=s.bolts.filter(b=>b.ttl>0&&b.x>0&&b.x<1360);
 s.enemies=s.enemies.filter(e=>e.hp>0);
 if(!p.hp||(!s.enemies.length&&!s.queue.length&&s.stage===4)){
    const win=!!p.hp;if(win)s.score+=900+Math.round(p.hp*3)+s.mode*500;
    g.finish(win,(win?'长明灯重燃，山路复明。':'止步于'+stages[s.stage][0]+'。红光亮起时格挡，可使对手破势。')+' 击败 '+s.kills+' 人，弹反 '+s.parries+' 次，最高 '+s.best+' 连击。');
 }else if(!s.enemies.length&&!s.queue.length){
    const left=spirits.map((_,i)=>i),ids=Array.from({length:3},()=>left.splice(Math.floor(rng(s)*left.length),1)[0]);
    s.score+=200;g.mix.track('pennant');g.sfx('banner');
    s.choice={title:'择一式心法',tag:stages[s.stage][0]+'　·　已过关',text:'下一站 '+stages[s.stage+1][0]+'。'+stages[s.stage+1][2]+(s.trial===2?' 弹反可回复生命。':' 休整恢复 26% 生命。'),ids,items:ids.map(i=>spirits[i])};
 }
}
function mount(g){
 g.controls([['attack','斩击','blade','J'],['dash','闪身','dash','K'],['guard','格挡','guard','L'],['jump','跃起','jump','空格'],['special','绝技','power','I']]);
 g.hud.innerHTML='<div class="ft-desk">A / D 移动　按住 J 连斩　闪红时按 L 弹反，再按 J 追击</div>';
 g.pan=g.s.p.x;g.ghosts=[];g.time=0;
 g.point=(x,y)=>({x:g.w*.5+(x-g.pan)*g.z,y:g.floor-y*g.z});
 if(!g.s.t)g.notify(stages[g.s.stage][2],3.4)
}
function size(g){
 g.z=L(Math.min(g.h/385,g.w/(g.h>g.w?438:630)),.6,1.95);g.floor=g.h*(g.h>g.w*1.25?.64:g.touch?.72:.77);
 g.cache=null;
}
function pointer(g,xy,kind){
 if(kind==='down')g.hold('attack',true);
 if(kind==='up'||kind==='cancel')g.hold('attack',false);
}
R.modules.frostblade={
  trials:[
    ['穿林箭雨','山门外的埋伏会从侧面射出双箭。观察来向，弹反或闪身穿过。'],
    ['背水一战','增援更快，过关无法直接补血。每次弹反恢复 21 点生命。'],
    ['地脉惊雷','震波从两侧夹击，开局就有二段跳。看准冲击的时间跳过。']
  ],
  unit:'剑派',kits:styles,keys:{KeyJ:'attack',KeyK:'dash',KeyL:'guard',KeyI:'special',Space:'jump',ShiftLeft:'dash'},
  valid:s=>s.stage>=0&&s.stage<5&&s.p?.hp>0&&Array.isArray(s.enemies)&&Array.isArray(s.buffs),
  cue:s=>s.choice?'pennant':'surge',newGame,mount,take,size,step,pointer,draw:g=>R.snow(g,stages,foes,ms,big)};
})();