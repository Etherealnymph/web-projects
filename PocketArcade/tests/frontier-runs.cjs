'use strict';
// Real fixed-timestep inputs, no changes to units, hit points, time or rewards.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const base=path.join(__dirname,'../web/extra');
global.window=global;
for(const script of ['frontiers/core','mistport/game','frostblade/game','cloudbanner/game']){
 vm.runInThisContext(fs.readFileSync(path.join(base,script+'.js'),'utf8'),{filename:script});
}
function ctx(kind,pick,mode,seed,trial=0){
 let mod=Frontiers.modules[kind];
 const g={w:1040,h:720,s:mod.newGame(pick,mode,seed,undefined,undefined,{trial}),game:mod,padX:0,padY:0,fx:[],hud:{},held:{},pressed:{},
  point:()=>({x:0,y:0}),controls(){},mix:{track(){}},sfx(){},effect(){},label(){},pop(){},text(){},impact(){},notify(){},
  finish(win,detail){this.result={win,detail}},axis(){return this.angle||[0,0]}};
 assert.equal(g.s.trial,trial);
 mod.mount(g);mod.size(g);
 return g;
}
function walk(g,dest){
 const s=g.s,p=s.p;
 const start=(p.x|0)+(p.y|0)*80,end=(dest.x|0)+(dest.y|0)*80;
 if(g.walkEnd!==end||g.sector!==s.sector){
   g.sector=s.sector;
   const q=[end],field=Array(5280).fill(50000);field[end]=0;
   for(let i=0;i<q.length;i++){
    let v=q[i];for(let n of [v+80,v-80,v%80?v-1:-1,v%80<79?v+1:-1])if(field[n]===50000&&!g.solid[n]){q.push(n);field[n]=field[v]+1}
   }
   g.field=field;g.walkEnd=end;
 }
 const f=g.field;
 let n=start;
 for(const j of [start+1,start-1,start+80,start-80])if(f[n]>f[j])n=j;
 if(n===start)return [0,0];
 const a=Math.atan2((n/80|0)+.5-p.y,n%80+.5-p.x);
 return [Math.cos(a),Math.sin(a)];
}
function saferFlank(s){
 const danger=lane=>s.units.filter(u=>u.team&&u.lane===lane).reduce((v,x)=>v+x.hp,0);
 return danger(0)>danger(2)?2:0;
}
function play(g){
 const s=g.s;
 for(let i=0;i<60*620&&!g.result;i++){
   if(s.choice){
      const v=s.choice;
      if(v.travel){
        assert.equal(v.items.length,s.trial?2:3);
        assert.ok(s.escape>=10);
        assert.equal(s.lockIn,1);
      }
      s.choice=null;
      g.game.take(s,0,v,g);
   }
   g.pressed={};g.held={};
   if(g.game===Frontiers.modules.mistport){
     const p=s.p,d=e=>Math.hypot(e.x-p.x,e.y-p.y);
     const chief=s.enemies.find(e=>e.boss);
     const next=s.sector===2&&s.keys>=2&&chief&&d(chief)>7?chief:s.keys<2?s.stores.filter(e=>!e.open).sort((a,b)=>d(a)-d(b))[0]:s.exit;
     if(d(next)<1.9){g.pressed.use=true;g.angle=[0,0]}else g.angle=walk(g,next);
     g.held.fire=s.enemies.some(e=>d(e)<13);
     if(s.air.some(q=>q.t<.18&&d(q)<q.r)&&!p.cd){
       g.angle=[s.p.x>s.exit.x?-1:1,0];g.pressed.dash=true;
     }
     if(!p.scan&&s.enemies.some(e=>d(e)<8))g.pressed.scan=true;
     if(p.hp<p.max*.65&&p.med>0&&!p.heal)g.pressed.heal=true;
     if(p.heal)g.held.fire=false;
   }else if(g.game===Frontiers.modules.frostblade){
     const p=s.p,d=e=>Math.abs(e.x-p.x);
     const enemy=s.enemies.slice().sort((a,b)=>d(a)-d(b))[0];
     g.angle=[enemy&&d(enemy)>74?Math.sign(enemy.x-p.x):0,0];
     if(enemy&&d(enemy)<=91)g.held.attack=true;
     if(p.riposte>0&&s.trial)g.pressed.attack=true;
     if(p.qi>=60&&enemy&&d(enemy)<200)g.pressed.special=true;
     if(s.enemies.some(o=>o.cast>.11&&o.cast<.15&&d(o)<172)&&!p.guard)g.pressed.guard=true;
     if(s.bolts.some(o=>o.kind==='ground'&&d(o)<75)&&p.y===0)g.pressed.jump=true;
   }else{
     const a=s.sides[0],cards=g.game.cards;
     if(i%24===0){
       let lane=1;
       if(s.trial===3&&s.meteor&&s.meteorTime<1.3&&s.shiftCD<=0){
         const danger=s.units.filter(v=>!v.team&&v.speed>0&&v.lane===s.meteor.lane&&Math.abs(v.x-s.meteor.x)<17);
         const leader=danger.sort((a,b)=>b.hp-a.hp)[0];
         if(leader)g.game.regroup(s,g,leader,leader.lane!==1?1:saferFlank(s));
       }
       const reserve=s.trial===3&&s.meteorTime<2.8&&!s.shiftCD?2:0;
       let choices=[0,1,2,3].filter(j=>cards[a.deck[j]][1]+reserve<=a.mana);
       for(let j of choices){
         const id=a.deck[j],t=s.units.find(q=>q.team===+([3,8].includes(id))&&q.lane===lane);
         if(id===10&&s.units.some(u=>!u.team&&u.id===10))continue;
         if(g.game.play(s,g,0,j,lane,t?.x||36))break
       }
       if(a.cheer>=100)g.pressed.rally=true;
     }
   }
   s.t+=1/60;g.game.step(s,g,1/60);
   if(i%523===0){const snapshot=JSON.parse(JSON.stringify(s));if(!g.result)assert(g.game.valid(snapshot))}
 }
 if(!g.result)throw Error('Match did not terminate');
 assert.ok(Number.isFinite(s.score));
 if(g.result.win){
   if('sector' in s){assert.equal(s.sector,2);assert.equal(s.chief,true);assert.ok(s.helicopter>0&&s.lockIn)}
   if(g.game===Frontiers.modules.frostblade)assert.ok(s.stage===4&&s.kills===30);
   if(g.game===Frontiers.modules.cloudbanner)assert.ok(s.stage===2&&s.used>5);
 }
 return [g.result?.win?'W':'L',Math.round(s.t),s.score,s.kills,s.stage??s.keys,s.p&&Math.round(s.p.hp),s.parries||0].join('/');
}
const args=process.argv.slice(2),names=args.filter(a=>!a.startsWith('--'));
for(const name of names.length?names:Object.keys(Frontiers.schemas)){
 if(args.includes('--trials')){
   for(let t=1;t<=3;t++){
     const runs=[];
     for(let i=0;i<3;i++)for(let k=0;k<3;k++)runs.push(play(ctx(name,i,1,231499*k+43+i,t)));
     assert(runs.some(r=>r.startsWith('W')),name+' trial '+t);
     console.log(name,'trial',t,runs.filter(r=>r.startsWith('W')).length,'wins',runs.map(a=>a.split('/').slice(0,2).join('/')).join(' '));
   }
   continue;
 }
 for(let d=0;d<3;d++){
   let runs=[];
   for(let i=0;i<3;i++)for(let k=0;k<3;k++)runs.push(play(ctx(name,i,d,231499*k+43+i)));
   assert(runs.some(v=>v.startsWith('W')),name+' cannot clear difficulty '+d);
   console.log(name,d,runs.join(' '));
 }
}
