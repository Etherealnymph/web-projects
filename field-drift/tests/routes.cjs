const {run}=require('../flight/sim.js');
const assert=require('node:assert/strict');
for(const assist of [false,true])for(let i=0;i<8;i++){
  const sim=run(i,assist,6),s=sim.state,dt=1/120;
  let up=false,events=0;
  for(let j=0;j<120*220&&!s.finished;j++){
    const g=s.gates.find(g=>!g.done);
    if(g&&g.p!==s.pol&&g.x-s.x<210)sim.flip();
    if(j%12===0)up=s.y+s.v*.22>sim.altitude(s.x+s.speed*.22);
    if(s.energy===100&&s.rush<=0)sim.pulse();
    sim.tick(dt,up);
    for(const a of s.events)if(a.kind==='end')events++;
    s.events.length=0;
    assert(s.x>=0&&s.y>=0&&s.y<=1&&Number.isFinite(s.v));
    assert(s.gates.length<11&&s.dots.length<62&&s.mines.length<21);
  }
  console.log(i,assist?'assisted':'default',s.finished||'endless',Math.floor(s.x),s.cleared,s.perfect,s.hp);
  assert(i===7?s.x>22000&&s.finished==='':s.finished==='won');
  assert.equal(events,i===7?0:1);
}
for(let i=0;i<7;i++){
  const sim=run(i);
  for(let j=0;j<120*60&&!sim.state.finished;j++)sim.tick(1/120,false);
  assert(['short','lost'].includes(sim.state.finished));
}
