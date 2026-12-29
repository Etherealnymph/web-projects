'use strict';
(() => {
const R=Frontiers,{limit:L,rng}=R;
const cards=[
 ['剑士队',3,'两名先锋，近战压线。',2,90,17,6,.91,7.9],
 ['长弓手',3,'远程齐射，隔着前排输出。',2,52,13,24,1.22,6.2],
 ['铁壁卫',4,'重甲减伤，保护后排。',1,392,21,6,1.36,4.9],
 ['星火雨',4,'轰击落点附近敌军。'],
 ['风斥候',2,'三名轻骑，快速抢占风井。',3,48,9,5,.88,12],
 ['云炮艇',5,'远程炮击，对建筑伤害翻倍。',1,153,36,22,1.85,5.2],
 ['春潮',3,'回复范围内友军生命并加速。'],
 ['隼骑士',5,'先手冲锋造成三倍伤害。',1,192,32,6,1.15,10],
 ['霜环',3,'冻结范围内敌军 3.6 秒。'],
 ['雷法师',4,'闪电攻击同时命中三个目标。',1,112,23,18,1.19,6.8],
 ['荆棘塔',4,'在己方半场建造远程防御塔。',1,233,24,27,1.02,0],
 ['风暴龙',7,'火焰横扫一整片阵地。',1,398,40,15,1.43,6.6],
 ['升旗',2,'清空减速，6 秒内大幅加速。'],
 ['修士',4,'跟随队伍，治疗受伤的友军。',1,127,13,17,1.46,6.1]
];
const decks=[
 [2,1,4,3,0,5,6,7],
 [4,7,0,12,1,9,8,11],
 [10,1,9,8,13,2,3,11]
];
const kit=[['铁翼军','盾兵开路，弓手跟进，云炮艇专攻城墙。'],['逐风团','斥候抢点，升旗提速，骑士冲锋斩首。'],['秘术院','荆棘塔稳住阵地，冰雷控制，召唤风暴龙。']];
const stages=['朝阳谷','暮云隘口','风暴王庭'];
const perks=[['风井共鸣','每座己方风井额外提供 0.2 水晶 / 秒。'],['精锐部队','所有新部署的友军提高 22% 生命与伤害。'],['空港扩建','城堡生命提高 250，且每局额外获得 2 水晶。'],['战术周转','每打出 3 张牌返还 2 水晶。'],['白昼号角','号令消耗降低 25，突进延长 3 秒。'],['强效法术','所有法术的威力或持续时间提升 50%。']];
function side(cards,hp,mana){return {deck:cards.slice(),hp,max:hp,mana,cheer:0,units:0,cards:0}}
function battle(s){
 const last=s.custom||decks[s.pick];
 const a=s.sides=[side(last,950+250*s.buffs[2],8+2*s.buffs[2]),side(decks[(s.stage+1)%3],[700,840,960][s.stage]+s.mode*120,5+s.stage)];
 s.lanes=[0,1,2].map(()=>({control:0,owner:0,pulse:0}));
 s.pulseTime=13;s.meteorTime=9;s.meteor=null;
 s.spring=s.trial===1?(rng(s)*3|0):-1;
 s.units=[];s.effects=[];s.shiftCD=0;s.timer=105;s.next=2.75;s.focus=1;s.cursor=52;s.pending=null;s.used=s.used||0;s.dealt=0;s.rush=false;
}
function newGame(pick,mode,seed,_sector,_zone,meta){
 const s={seed,mode,pick,trial:meta?.trial||0,score:0,t:0,stage:0,uid:0,promotions:0,kills:0,buffs:perks.map(()=>0)};
 const custom=meta?.squads?.[pick];
 if(validDeck(custom))s.custom=custom.slice();
 battle(s);return s;
}
const owns=(s,team)=>s.lanes.reduce((n,v)=>n+(v.owner===(team?-1:1)?1:0),0);
const cost=(s,i,team)=>cards[s.sides[team].deck[i]][1];
const pos=(u,t)=>t===0?u.x:100-u.x;
const inRange=(u,v,d)=>u.lane===v.lane&&Math.abs(u.x-v.x)<=d;
function nearest(s,u,team,max=200,filter=null){
 let found,d=max+.001;
 for(const b of s.units){
  if(b.team!==team||u===b||b.hp<=0||b.lane!==u.lane||filter&&!filter(b))continue;
  const gap=Math.abs(b.x-u.x);
  if(gap<d){found=b;d=gap}
 }
 return found;
}
function effect(s,lane,x,kind,team,end=x,len=.4){
 s.effects.push({lane,x,kind,team,end,len,life:len})
}
function play(s,g,team,i,lane,x){
 const a=s.sides[team],id=a.deck[i],card=cards[id],dir=team?-1:1;
 if(!card||card[1]>a.mana||s.choice||i<0||i>=4)return false;
 const t={lane,x};
 const back=team?91:9;
 const allies=s.units.filter(v=>v.team===team&&inRange(v,t,18));
 const foes=s.units.filter(v=>v.team!==team&&inRange(v,t,15));
 if(!card[3]){
   const spell=(id===6||id===12?allies:foes);
   if(!spell.length){if(!team)g.notify(id===6||id===12?'瞄准己方部队施放':'选择有敌军的位置',1.3);return false}
   const strength=team?1:1+s.buffs[5]*.5;
   for(const u of spell){
    if(id===3)damage(s,g,u,88*strength);
    if(id===6)u.hp=Math.min(u.max,u.hp+89*strength);
    if(id===6||id===12){u.haste=(id===6?3:6)*strength;u.frozen=0}
    if(id===8){u.frozen=3.6*strength;damage(s,g,u,16*strength)}
   }
   effect(s,lane,x,id===3?'burn':id===8?'freeze':'life',team,x,.8);
   g.sfx(id===3?'blast':'magic',x/50-1);
 }else{
   const start=id===10?(team?L(x,58,86):L(x,14,42)):back;
   const ratio=team?1+.06*s.stage+.075*s.mode:1+s.buffs[1]*.22;
   for(let k=0;k<card[3];k++){
     const hp=Math.round(card[4]*ratio);
     s.units.push({uid:++s.uid,id,team,lane,x:start-dir*k*2.9,dir,hp,max:hp,
       attack:card[5]*ratio,range:card[6],reload:.32+k*.16,period:card[7],speed:card[8],
       anim:0,swing:0,hit:0,frozen:0,haste:0,charge:id===7?1:0,healing:0});
   }
   effect(s,lane,start,'spawn',team,start,.73);g.sfx('spawn',team?.47:-.47);
 }
 a.mana-=card[1];a.cards++;a.deck.push(a.deck.splice(i,1)[0]);
 if(!team){
   s.used++;s.focus=lane;
   if(s.buffs[3]&&a.cards%3===0)a.mana=Math.min(12,a.mana+2*s.buffs[3]);
   g.slot=-1;g.drag=null;s.score+=4;
 }
 return true;
}
function damage(s,g,u,n){
 if(u.hp<=0)return;
 const hit=u.id===2?n*.72:n;
 u.hp-=hit;u.hit=.13;
 const a=s.sides[1-u.team];a.cheer=Math.min(100,a.cheer+hit*.07);
 if(u.hp<=0){
   effect(s,u.lane,u.x,'fall',u.team);
   if(u.team){s.score+=17;s.kills++}
   g.sfx('strike',u.x/50-1);
 }
}
function rally(s,g,team){
 const a=s.sides[team],price=team?100:100-25*s.buffs[4];
 if(a.cheer<price){if(!team)g.notify('作战累积号令，满 '+price+' 可全军突进');return}
 if(!s.units.some(u=>u.team===team)){if(!team)g.notify('先派出部队再发动突进');return}
 a.cheer=0;g.sfx('banner');
 for(const u of s.units)if(u.team===team){u.haste=6+(team?0:3*s.buffs[4]);u.frozen=0;u.hp=Math.min(u.max,u.hp+32)}
 g.notify(team?'敌方发动冲锋！':'全军突进！回复生命并提高攻速',1.45)
}
function ai(s,g){
 const a=s.sides[1],list=[];
 for(let lane=0;lane<3;lane++){
   const us=s.units.filter(u=>u.lane===lane&&u.team),their=s.units.filter(u=>u.lane===lane&&!u.team);
   const front=their.sort((a,b)=>b.x-a.x)[0],ours=us.sort((a,b)=>a.x-b.x)[0];
   const pressure=(front?front.x*.045:0)+their.length*.36-us.length*.34;
   for(let i=0;i<4;i++){
     const id=a.deck[i],card=cards[id];if(a.mana<card[1])continue;
     let rank=pressure+(s.lanes[lane].owner===1?1.1:0)+rng(s)*1.7,x=72;
     if(!card[3]){
       if(id===3||id===8){
         if(!front)continue;
         x=Math.max(3,front.x-4);
         rank+=their.filter(v=>Math.abs(x-v.x)<15).length*.94;
       }else{
         if(!ours||us.length<2)continue;
         x=ours.x+4;rank+=1;
       }
     }else{
       if(id===10&&!front)continue;
       if(ours&&ours.x<37)rank+=1.4;
       if(id===5&&ours||id===9&&their.length>2||id===2&&front)rank+=1;
       if(front&&front.x>68&&[2,8,10].includes(id))rank+=2;
       if(!front&&id===4)rank+=.45;
     }
     list.push({rank,i,lane,x});
   }
 }
 const v=list.sort((a,b)=>b.rank-a.rank)[0];
 if(v){
   // The enemy telegraphs the lane and gives time to counter before deploying.
   s.pending={...v,time:1.2-.25*s.mode};
 }
 s.next=2.5-.32*s.mode-.24*s.stage+rng(s)*1.26;
 if(a.cheer>=100)rally(s,g,1);
}
function regroup(s,g,unit,lane){
 const a=s.sides[0],from=unit?.lane;
 if(!unit||unit.hp<=0||unit.team||!unit.speed||unit.frozen>0||!s.units.includes(unit)){
   g.notify('选择可移动的蓝方部队',1.5);return false
 }
 if(from===lane){g.notify('拖到相邻航线支援',1.5);return false}
 if(Math.abs(lane-from)!==1){g.notify('调兵只能跨越一条航线',1.5);return false}
 if(s.shiftCD>0){g.notify('调兵冷却　'+Math.ceil(s.shiftCD)+' 秒',1.4);return false}
 if(s.trial!==2&&a.mana<2){g.notify('调兵需要 2 水晶',1.4);return false}
 const rescue=s.meteor&&inRange(unit,s.meteor,17);
 const wing=s.units.filter(v=>!v.team&&v.speed&&v.hp>0&&v.frozen<=0&&v.lane===from&&Math.abs(v.x-unit.x)<8);
 for(const v of wing){
   v.transfer=from;v.ferry=.48;v.lane=lane;v.reload=Math.max(v.reload,.5);
 }
 if(rescue){
   for(const v of wing){v.haste=6;v.hp=v.max}
   s.rescues=(s.rescues||0)+1;
   a.mana=Math.min(12,a.mana+2);g.sfx('loot')
 }else if(s.trial!==2)a.mana-=2;
 s.shiftCD=s.trial===2?3:8;s.focus=lane;s.shifts=(s.shifts||0)+1;
 g.sfx('banner');g.notify(rescue?'救援成功　恢复生命、加速、水晶 +2':'空运支援　'+wing.length+' 名友军转场',1.6);
 effect(s,lane,unit.x,'spawn',0,unit.x,.6);return true;
}
function updateUnits(s,g,dt){
 for(const u of s.units){
   u.hit-=dt;u.frozen-=dt;u.haste-=dt;u.swing-=dt;
   if(u.ferry>0){u.ferry-=dt;continue}
   if(u.hp<=0||u.frozen>0)continue;
   const elapsed=dt*(u.haste>0?1.72:1);
   u.reload-=elapsed;
   const foe=1-u.team,enemy=nearest(s,u,foe,u.range);
   const friend=u.id===13&&nearest(s,u,u.team,19,v=>v.hp<v.max-12);
   const hitFort=pos(u,u.team)>=96-u.range;
   if(friend||enemy||hitFort){
     if(u.reload>0)continue;
     u.reload=u.period;u.swing=.27;
     if(friend){
       friend.hp=Math.min(friend.max,friend.hp+31);
       effect(s,u.lane,friend.x,'life',u.team,friend.x);continue;
     }
     const dmg=u.attack*(u.charge?3:1);u.charge=0;
     if(enemy){
       damage(s,g,enemy,dmg);
       if([9,11].includes(u.id)){
         const near=s.units.filter(o=>o!==enemy&&o.team===foe&&inRange(o,enemy,11)&&o.hp>0);
         for(const v of near.slice(0,u.id===9?2:7))damage(s,g,v,dmg*.59);
       }
     }else{
       const a=s.sides[foe],hit=dmg*(u.id===5?2:1);
       a.hp=Math.max(0,a.hp-hit);
       if(!u.team){s.dealt+=hit;s.score+=Math.ceil(hit*.29)}
       else if(hit>20)g.impact(3);
     }
     const end=enemy?enemy.x:(u.team?4:96);
     effect(s,u.lane,u.x,u.id===9?'spark':u.id===11?'flame':u.range>9?'bolt':'claw',u.team,end,.24);
     if(!enemy||u.range>15)g.sfx('strike',u.x/55-1)
   }else{
     let speed=u.speed*elapsed*(s.trial===2&&u.team?1.35:1);
     const next=nearest(s,u,u.team,3.5,b=>(b.x-u.x)*u.dir>0&&b.speed>0);
     if(next)speed*=.4;
     u.x+=u.dir*speed;u.anim+=elapsed*11;
   }
 }
 s.units=s.units.filter(u=>u.hp>0);
 for(let t=0;t<2;t++){
   const a=s.sides[t];
   a.cheer=L(a.cheer+dt*.82,0,100);
   a.mana=L(a.mana+dt*((t?.65+s.mode*.15+s.stage*.044:.96)+(s.rush?.52:0)+owns(s,t)*(.13+(t?0:s.buffs[0]*.2))),0,12);
   for(let i=0;i<3;i++){
     const v=s.lanes[i],foe=nearest(s,{x:t?98:2,lane:i},1-t,21);
     if(foe&&(!v['tower'+t]||(v['tower'+t]-=dt)<=0)){
       damage(s,g,foe,17);effect(s,i,t?96:4,'bolt',t,foe.x);v['tower'+t]=1.05;
     }
   }
 }
 for(let i=0;i<3;i++){
   const v=s.lanes[i];
   let weight=0;
   for(const u of s.units)if(u.lane===i&&Math.abs(u.x-50)<14)weight+=u.team?-1:1;
   v.control=L(v.control+dt*L(weight,-2,2)*.59,-1,1);
   let owner=Math.abs(v.control)>=1?Math.sign(v.control):v.owner*v.control<=0?0:v.owner;
   if(owner!==v.owner){
     v.owner=owner;if(owner>0){g.sfx('loot');s.score+=38}
     effect(s,i,50,'spawn',owner>0?0:1,50,.67);
   }
 }
}
function step(s,g,dt){
 const k=g.pressed;
 if(g.drag&&(g.drag.age=(g.drag.age||0)+dt)<2.25)dt*=.27;
 s.shiftCD=Math.max(0,(s.shiftCD||0)-dt);
 if(k.deselect)g.slot=-1;
 if(k.prevLane||k.nextLane){
   const dest=s.focus+(k.prevLane?-1:1);
   if(dest>=0&&dest<3){
     const v=nearest(s,{x:50,lane:s.focus},0,60,q=>q.speed&&q.frozen<=0);
     regroup(s,g,v,dest);
   }else g.notify('当前已在最外侧航线',1.3);
 }
 for(let n=0;n<4;n++)if(k['slot'+n])g.slot=n;
 if(k.up||k.left)s.focus=(s.focus+2)%3;
 if(k.down||k.right)s.focus=(s.focus+1)%3;
 if(k.rally)rally(s,g,0);
 if(k.play&&g.slot>=0){
   const id=s.sides[0].deck[g.slot],across=[3,8].includes(id)?1:0;
   const target=nearest(s,{lane:s.focus,x:50},across);
   tryCard(g,s.focus,cards[id][3]?34:target?.x||50);
 }
 s.timer-=dt;
 if(s.trial===1){
   const owner=s.lanes[s.spring].owner;
   if(owner){const side=s.sides[owner===1?0:1];side.mana=Math.min(12,side.mana+dt*.72)}
   if((s.pulseTime-=dt)<=0){
     s.pulseTime=13;s.spring=(s.spring+1)%3;
     g.sfx('select');g.notify('金色风井转移　额外产出水晶',1.7);
   }
 }
 if(s.trial===3){
   s.meteorTime-=dt;
   if(s.meteorTime<2.6&&!s.meteor){
     const count=i=>s.units.filter(v=>v.lane===i).length;
     const lane=[0,1,2].sort((a,b)=>count(b)-count(a))[0];
     const rescue=s.meteor&&inRange(unit,s.meteor,17);
 const wing=s.units.filter(v=>v.lane===lane);
     const x=wing.length?wing.reduce((n,v)=>n+v.x,0)/wing.length:50;
     s.meteor={lane,x:L(x,17,83)};g.sfx('alarm');g.notify('陨星将至　转移红圈内的部队',1.6);
   }
   if(s.meteorTime<=0){
     for(const u of s.units)if(inRange(u,s.meteor,17))damage(s,g,u,82);
     const {x,lane}=s.meteor;effect(s,lane,x,'burn',1,x,.85);
     g.sfx('blast');g.impact(5);s.meteor=null;s.meteorTime=14;
   }
 }
 if(s.timer<30&&!s.rush){s.rush=true;g.mix.track('surge');g.notify('决胜时刻　水晶加速恢复',2.3)}
 if(s.pending&&(s.pending.time-=dt)<=0){
   const a=s.pending;s.pending=null;play(s,g,1,a.i,a.lane,a.x);
 }
 if((s.next-=dt)<=0&&!s.pending)ai(s,g);
 updateUnits(s,g,dt);
 s.effects=s.effects.filter(v=>(v.life-=dt)>0);
 const [a,b]=s.sides;
 if(a.hp<=0||b.hp<=0||s.timer<=0){
   const win=a.hp>0&&(b.hp<=0||a.hp/a.max>b.hp/b.max+1e-6||Math.abs(a.hp/a.max-b.hp/b.max)<1e-6&&owns(s,0)>owns(s,1));
   if(win)s.score+=500+Math.round(a.hp*.36)+s.mode*140;
   if(!win||s.stage===2){
     g.finish(win,(win?'三座浮岛已收复。':a.hp<=0?'主堡陷落。尝试用铁壁卫掩护远程部队。':'时间到，按主堡剩余生命比例、风井数量判定。守方未能取胜。')+' 出牌 '+s.used+' 次，总击破 '+s.kills+'。');
   }else{
     const pool=perks.map((_,i)=>i),ids=Array.from({length:3},()=>pool.splice(Math.floor(rng(s)*pool.length),1)[0]);
     s.choice={title:'整备空港',tag:'已攻克　'+stages[s.stage],text:'选择一项永久保留到本轮结束的军备。下一站，'+stages[s.stage+1]+'。',ids,items:ids.map(i=>perks[i])};
     g.sfx('banner')
   }
 }
}
function validDeck(d){return Array.isArray(d)&&d.length===8&&new Set(d).size===8&&d.every(i=>Number.isInteger(i)&&cards[i])&&d.filter(i=>cards[i][3]&&cards[i][8]).length>=5}
function prepare(g){
 g.sheet.querySelector('.ft-desc').insertAdjacentHTML('afterend','<button class="cb-deck" data-edit>编辑卡组</button>');
 pick(g);
}
function pick(g){
 const a=g.meta.squads?.[g.meta.pick];
 const btn=g.sheet.querySelector('[data-edit]');if(!btn)return;
 btn.textContent='编辑卡组　·　'+(validDeck(a)?'自定八张':'预设八张')+'　›';
}
function displayDeck(g){
 const d=g.editor,ready=validDeck(d);
 g.sheet.innerHTML='<section class="cb-editor"><div class="ft-kicker">云海战旗　/　'+kit[g.meta.pick][0]+'</div>'+
   '<h2>编组出战　'+d.length+' / 8</h2><p>点选八张牌，至少五张可移动兵种。前四张为起手，依次取消后可重排。</p>'+
   '<div class="cb-pool">'+cards.map(([name,n,help],id)=>'<button data-idcard="'+id+'" aria-pressed="'+d.includes(id)+'"><b>'+
     '<small>◆ '+n+'</small> '+name+(d.includes(id)?'　'+(d.indexOf(id)+1):'')+'</b><span>'+help+'</span></button>').join('')+'</div>'+
   '<div class="ft-go"><button data-undo>取消</button><button data-defaults>预设</button><button data-applydeck class="ft-main" '+(ready?'':'disabled')+'>保存</button></div></section>';
 g.sheet.scrollTop=g.editorY||0;
}
function menuClick(g,a){
 let m=g.meta;
 if(a.edit!=null){
  const prior=m.squads?.[m.pick];g.editor=(validDeck(prior)?prior:decks[m.pick]).slice();g.editorY=0;displayDeck(g);return true
 }
 if(!g.editor)return false;
 const d=g.editor;g.editorY=g.sheet.scrollTop;
 if(a.idcard!=null){
   const j=+a.idcard,i=d.indexOf(j);
   if(i>=0)d.splice(i,1);
   else if(d.length<8)d.push(j);
   else {g.sheet.querySelector('.cb-editor p').textContent='卡组已满，先取消一张已选的牌。';return true}
   displayDeck(g)
 }
 if(a.defaults!=null){g.editor=decks[m.pick].slice();displayDeck(g)}
 if(a.applydeck!=null||a.undo!=null){
   if(a.applydeck!=null&&validDeck(d)){
      if(!m.squads)m.squads={};m.squads[m.pick]=d.slice();
      R.write(g.key,m);
   }
   g.editor=null;g.menu();
 }
 return true;
}
function take(s,i,v,g){
 s.buffs[v.ids[i]]++;s.stage++;battle(s);g.slot=-1;g.cache=null;g.mix.track('pennant');g.notify(stages[s.stage]+'　敌方换上了新卡组');
}
function size(g){
 const {w,h}=g,portrait=w<h*1.04;
 const top=h<400?44:64,ch=+L(h*.14,54,101),bottom=h-ch-34;
 const gap=5,avail=Math.min(w-14,690),cw=(avail-4*gap)/5,ox=(w-avail)*.5;
 const mid=(top+bottom)/2;
 const len=portrait?(bottom-top)*.91:w*.94,span=portrait?w*.29:(bottom-top)*.31;
 g.lay={portrait,top,ch,bottom,gap,cw,ox,mid,len,span,bar:bottom+27,unit:L(Math.min(span/83,len/560),.48,1.4)};
 g.point=(x,lane)=>portrait?{x:w/2+(lane-1)*span,y:mid-(x-50)*len*.0092}:{x:w/2+(x-50)*len*.0094,y:mid+(lane-1)*span};
 g.cache=null;
}
function mount(g){
 g.slot=-1;g.drag=null;g.mark=null;size(g);
 if(!g.s.t)g.notify('选手牌，再点航线。也可以直接拖牌上阵',3.4);
}
function target(g,xy){
 const {portrait,mid,len,span,top,bottom}=g.lay;
 const lane=L(Math.round(1+(portrait?xy.x-g.w/2:xy.y-mid)/span),0,2);
 const x=L(50+(portrait?mid-xy.y:xy.x-g.w/2)/(len*(portrait?.0092:.0094)),2,98);
 return {lane,x,ok:xy.y<bottom+4&&xy.y>top-10&&xy.x>=0&&xy.x<g.w};
}
function tryCard(g,lane,x){
 const s=g.s;
 if(g.slot<0){s.focus=lane;g.notify('先在下方选择一张手牌');return}
 if(cost(s,g.slot,0)>s.sides[0].mana){g.notify('水晶不足，等待恢复');g.sfx('alarm');return}
 play(s,g,0,g.slot,lane,x);
}
function pointer(g,xy,phase){
 const s=g.s,{bar,cw,gap,ox}=g.lay;
 const slot=Math.floor((xy.x-ox)/(cw+gap));
 const q=target(g,xy);
 if(phase==='down'){
   if(xy.y>bar-3){
     if(slot===4){rally(s,g,0);return}
     if(slot>=0&&slot<4){const off=g.slot===slot;g.slot=slot;g.sfx('select');g.drag={slot,off};g.mark=null}
   }else if(q.ok){
     const unit=g.slot<0&&nearest(s,q,0,Math.max(7,42/g.lay.len*100),v=>v.speed&&v.frozen<=0);
     g.drag={board:true,unit};g.mark=q;s.focus=q.lane;
   }
 }else if(phase==='move'&&g.drag){
   if(q.ok){s.focus=q.lane;g.mark=q}else g.mark=null;
 }else if(phase==='up'||phase==='cancel'){
   if(g.drag&&phase==='up'){
     if(q.ok&&g.drag.unit)regroup(s,g,g.drag.unit,q.lane);
     else if(q.ok)tryCard(g,q.lane,q.x);
     else if(g.drag.off)g.slot=-1;
   }
   g.drag=null;g.mark=null;
 }
}
R.modules.cloudbanner={
 trials:[
   ['金泉轮转','金色风井每 13 秒转移一次。占领后，每秒多获得 0.72 水晶。'],
   ['风驰电掣','敌军移速提高 35%。调兵不花水晶，冷却降至 3 秒。'],
   ['陨星过境','陨星追踪最拥挤的航线。预留 2 水晶调出红圈内的友军，能回满生命、加速并净赚 2 水晶。']
 ],
 unit:'卡组',kits:kit,prepare,pick,menuClick,keys:{KeyZ:'prevLane',KeyX:'nextLane',Backspace:'deselect',Digit1:'slot0',Digit2:'slot1',Digit3:'slot2',Digit4:'slot3',Space:'play',Enter:'play',KeyQ:'rally'},
 valid:s=>s.stage>=0&&s.stage<3&&s.sides?.length===2&&s.sides[0].deck.length===8&&Array.isArray(s.units),
 cue:s=>s.rush?'surge':'pennant',newGame,step,take,size,pointer,mount,clear:g=>{g.mark=null},draw:g=>R.isles(g,cards,stages,owns),cards,decks,play,regroup};
})();