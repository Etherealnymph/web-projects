'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Battle,V,angleDiff,sphereHit,random,upgrades}=require('../src/combat.js');
const step=1/120;
function advance(g,time,controls={}){
  const events=[];
  for(let i=0;i<Math.round(time/step);i++){g.tick(step,controls);events.push(...g.drain());}
  return events;
}
function stage(n,options){
  const g=new Battle(options);g.level=n;g.beginStage();g.drain();return g;
}
test('sphere intersections reject distant, behind and off-axis contacts',()=>{
  const d=V(0,0,-1);
  assert.equal(sphereHit(V(),d,V(0,0,-12),2,40),10);
  assert.equal(sphereHit(V(),d,V(0,0,18),2,40),Infinity);
  assert.equal(sphereHit(V(),d,V(0,0,-70),2,40),Infinity);
  assert.equal(sphereHit(V(),d,V(3,0,-12),2,40),Infinity);
});
test('fixed-step replay yields the same targeting and score',()=>{
  const run=()=>{
    const g=new Battle();const r=random(12);
    for(let i=0;i<1840;i++){
      if(i%146===0)g.track();
      if(i%502===0)g.dash(1,0);
      g.tick(step,{dx:r()*.001,dy:r()*.001,fire:true,missile:true});
      g.drain();
    }
    return [g.stats,g.player.pos.toArray(),g.player.hull,g.phase];
  };
  assert.deepEqual(run(),run());
});
test('first cannon burst kills a center target and ramps heat',()=>{
  const g=stage(0);
  const events=advance(g,.44,{fire:true});
  assert.equal(g.stats.kills,1);assert.ok(g.stats.hits>=6);assert.ok(g.player.heat>0);
  assert.equal(events.filter(e=>e.type==='kill').length,1);
});
test('overheat stops fire, cooling restores it, idle shots do not accumulate',()=>{
  const g=stage(0);
  assert.ok(advance(g,2.45,{fire:true}).some(e=>e.type==='hot'));
  const n=g.stats.shots;advance(g,.3,{fire:true});assert.equal(g.stats.shots,n);
  advance(g,2);assert.equal(g.player.heat,0);
  advance(g,.1,{fire:true});assert.equal(g.stats.shots,n+2);
});
test('solid asteroid blocks shots and enemy rounds',()=>{
  const g=stage(0);
  g.rocks=[{pos:V(0,0,-52),r:17}];advance(g,.4,{fire:true});
  assert.equal(g.stats.hits,0);assert.equal(g.stats.kills,0);
  g.rounds.push({kind:'bolt',pos:V(0,0,-54),vel:V(0,0,50),life:2,age:0,damage:10});
  advance(g,step);assert.equal(g.rounds.length,0);
});
test('guided missile, magazine, quick shot and interception',()=>{
  const g=stage(0);advance(g,.36);
  assert.equal(g.lock,1);assert.ok(g.missile());
  assert.equal(g.player.missiles,3);assert.ok(!g.missile());
  assert.equal(g.rounds[0].damage,91);advance(g,1.5);assert.ok(g.stats.kills>0);
  advance(g,2.65);assert.equal(g.player.missiles,4);
  const s=stage(0);advance(s,step,{tap:true,missile:true});
  assert.equal(s.rounds[0].damage,55);
  const v=stage(0);
  v.rounds.push({kind:'torpedo',pos:V(0,0,-65),vel:V(0,0,70),life:8,age:1,damage:24});
  advance(v,step,{fire:true});
  assert.equal(v.rounds.length,0);assert.equal(v.score,45);
});
test('perfect dash reflects nearby bolts, awards charge and respects cooldown',()=>{
  const g=stage(0),target=g.enemies[0],hp=target.hp;
  g.player.invuln=0;
  g.rounds.push({kind:'bolt',pos:V(0,1,-19),vel:V(0,0,15),life:5,age:0,damage:7,origin:target.pos.clone()});
  assert.ok(g.dash(-1,0));assert.ok(!g.dash(1,0));advance(g,step);
  assert.equal(g.stats.parries,1);assert.equal(g.player.shield,75);assert.equal(target.hp,hp-14);
  assert.ok(g.player.charge>38);advance(g,2.3);assert.ok(g.dash(1,0));
});
test('pulse clears hostile fire, keeps friendly missiles and cannot self-charge',()=>{
  const g=stage(0);assert.ok(!g.pulse());
  g.player.charge=100;g.player.heat=.9;g.rounds=[{kind:'bolt'},{kind:'missile'}];
  assert.ok(g.pulse());assert.ok(g.rounds[0].dead);assert.ok(!g.rounds[1].dead);
  assert.equal(g.player.charge,0);assert.equal(g.player.heat,0);assert.ok(g.stats.kills>0);
});
test('hull takes overflow, shield regenerates and defeat freezes simulation',()=>{
  const g=stage(0);g.player.invuln=0;
  g.hurt(100,V());assert.equal(g.player.shield,0);assert.equal(g.player.hull,86);
  g.enemies.forEach(e=>e.cool=80);advance(g,5);
  assert.ok(g.player.shield>0);g.hurt(400,V());
  assert.equal(g.phase,'defeat');assert.equal(g.player.hull,0);
  const time=g.time;advance(g,4,{fire:true});assert.equal(g.time,time);
});
test('boss core is immune until the three generators are destroyed',()=>{
  const g=stage(2);const core=g.enemies.find(e=>e.kind==='core');
  assert.ok(g.shielded);assert.equal(g.remaining,3);
  g.hit(core,2000);assert.equal(core.hp,core.max);
  for(const node of g.enemies.filter(e=>e.kind==='node'))g.hit(node,400);
  assert.equal(g.remaining,0);assert.ok(!g.shielded);
  assert.ok(g.drain().some(e=>e.type==='breach'));
  g.hit(core,2000);assert.equal(g.phase,'cleared');
  advance(g,2.8);assert.equal(g.phase,'victory');
});
test('main beam warns, tracks, commits and fires once',()=>{
  const g=stage(2);
  g.enemies.forEach(e=>e.cool=90);
  g.boss.salvo=g.boss.reinforce=90;
  const events=advance(g,8.64);
  assert.equal(events.filter(e=>e.type==='laser').length,1);
  assert.equal(events.filter(e=>e.type==='beam').length,1);
  assert.equal(events.filter(e=>e.type==='hurt').length,1);
  assert.ok(g.player.shield<75);
});
test('upgrades are unique and repair is offered after exhausting the pool',()=>{
  const g=stage(2,{endless:true});
  for(let i=0;i<upgrades.length;i++){
    g.afterClear();const pick=g.choices[0];assert.ok(!g.perks.has(pick.id));
    g.selectUpgrade('missing');assert.equal(g.phase,'upgrade');
    g.player.shot=-10;g.selectUpgrade(pick.id);assert.equal(g.player.shot,0);assert.ok(g.perks.has(pick.id));
  }
  g.afterClear();assert.equal(g.choices[0].id,'repair');
  assert.equal(g.cycle,2);g.player.hull=10;g.selectUpgrade('repair');assert.equal(g.player.hull,100);
  assert.equal(g.stage,10);
});

const FlightLog=require('../src/replay.js');
const Pilot=require('./pilot.js');
test('replay seeks to the original state without mutating live objects or their PRNG',()=>{
  const game=new Battle({sequence:2855,difficulty:0});
  const log=new FlightLog(game),history=[];
  const fingerprint=g=>JSON.stringify([g.phase,g.stats,g.player.pos,g.player.q,g.player.hull,g.player.shield,g.player.charge,
    g.player.heat,g.player.missiles,g.enemies.map(e=>[e.id,e.kind,e.pos,e.hp]),g.rounds.map(r=>[r.id,r.pos]),g.rand.copy()()]);
  history.push(fingerprint(game));
  for(let i=0;i<2031;i++){
    if(i%234===0)log.command('track');
    if(i%337===0)log.command('dash',i%2?-1:1,0);
    if(i%618===0)log.command('pulse');
    log.step({x:.2*Math.sin(i/297),dx:.00015,fire:i%472<124,missile:i%666<45});
    game.drain();history.push(fingerprint(game));
    if(!['combat','cleared'].includes(game.phase))break;
  }
  const end=fingerprint(game),r=log.open();
  assert.equal(r.length,1440);assert.ok(log.blocks.length<=13);
  for(const i of [0,1,7,119,360,367,919,1021,1439,1440,200]){
    r.jump(i);assert.equal(fingerprint(r.game),history.at(i-1441));
  }
  r.jump(0);r.advance(3000);
  assert.equal(fingerprint(r.game),end);
  assert.equal(fingerprint(game),end);
  assert.ok(r.finished);
});
test('replay at a checkpoint includes just the preceding seconds',()=>{
  const g=stage(0),log=new FlightLog(g);
  for(let i=0;i<120;i++)log.step({fire:true});
  const tape=log.open();tape.jump(tape.length);
  assert.ok(tape.finished);assert.deepEqual(tape.game.stats,g.stats);
  tape.jump(0);assert.equal(tape.game.stats.shots,0);
});
test('the field around the core stops cannon fire before the generators go down',()=>{
  const g=stage(2),hp=g.enemies.find(e=>e.kind==='core').hp;
  const events=advance(g,.12,{fire:true});
  assert.ok(events.some(e=>e.type==='barrier'));
  assert.equal(g.enemies.find(e=>e.kind==='core').hp,hp);
});
test('campaign can be cleared by aiming, firing and evasive input on all three difficulties',()=>{
  for(const difficulty of [0,1,2]){
    const g=new Battle({difficulty}),pilot=new Pilot();
    const stages=new Set();let gun=false;
    for(let i=0;i<120*110&&g.phase!=='defeat'&&g.phase!=='victory';i++){
      const events=pilot.step(g);stages.add(g.stage);
      if(events.some(e=>e.type==='beam'))gun=true;
      assert.ok(Number.isFinite(g.player.pos.lengthSq()));
    }
    assert.equal(stages.size,3);assert.equal(g.phase,'victory');
    assert.ok(g.stats.kills>=27&&g.score>1000);
    assert.ok(g.stats.shots>=g.stats.hits&&g.stats.rockets>0);
    if(difficulty===1)assert.ok(gun&&pilot.activations.includes('dash'));
  }
});
test('two full endless cycles lead to a more difficult seventh battle',()=>{
  const g=new Battle({difficulty:1,endless:true}),pilot=new Pilot();
  for(let i=0;i<120*180&&g.stage<7;i++)pilot.step(g);
  assert.equal(g.stage,7);assert.equal(g.cycle,2);assert.equal(g.perks.size,6);
  assert.equal(g.total,11);assert.equal(g.phase,'combat');
});

