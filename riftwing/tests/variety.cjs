'use strict';
// Exercise random formations with both a guided pilot and arbitrary human-like input.
const {Battle,random}=require('../src/combat.js');
const Pilot=require('./pilot.js'), assert=require('node:assert/strict');
const dt=1/120;
for(const difficulty of [0,1,2]){
  const stats={difficulty,completed:0,defeats:0,elapsed:0};
  for(let s=0;s<20;s++){
    const g=new Battle({difficulty,sequence:4900+s*193}),pilot=new Pilot();
    for(let i=0;i<120*120&&g.phase!=='victory'&&g.phase!=='defeat';i++){
      pilot.step(g,dt);
      if(i%60===0){
        const p=g.player;
        assert.ok(p.pos.length()<=615.001&&Math.abs(1-p.q.length())<.0001);
        assert.ok(p.heat>=0&&p.heat<=1&&p.charge>=0&&p.charge<=100);
        assert.ok(p.hull>=0&&p.hull<=100&&p.shield>=0&&p.shield<=75);
        assert.ok(g.rounds.every(r=>Number.isFinite(r.pos.lengthSq())));
      }
    }
    if(g.phase==='victory')stats.completed++;
    else if(g.phase==='defeat')stats.defeats++;
    else throw new Error('No conclusion at sequence '+s+' level '+g.level);
    stats.elapsed+=g.totalTime;
  }
  stats.elapsed=+(stats.elapsed/20).toFixed(2);
  console.log(stats);
}
for(let i=0;i<10;i++){
  const g=new Battle({sequence:i+181,difficulty:i%3,endless:true}),r=random(i+90);
  let ctrl;
  for(let t=0;t<120*56&&g.phase!=='defeat';t++){
    if(g.phase==='upgrade')g.selectUpgrade(g.choices[0].id);
    if(t%24===0)ctrl={dx:(r()-.5)*.052,dy:(r()-.5)*.032,x:r()*2-1,y:r()*2-1,z:r()*2-1,fire:r()<.7,boost:r()<.35,missile:r()<.82};
    if(t%123===0)g.track();
    if(t%289===0)g.dash(r()*2-1,r()*2-1);
    if(t%271===0)g.pulse();
    g.tick(dt,ctrl);g.drain();
    assert.ok(Number.isFinite(g.player.pos.lengthSq()));
    assert.ok(g.rounds.length<200&&g.enemies.length<=8);
    assert.ok(g.stats.hits<=g.stats.shots);
  }
}
console.log('PASS 60 campaigns and 10 randomized maneuver trials');
