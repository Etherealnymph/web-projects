const {test}=require('node:test');
const assert=require('node:assert/strict');
const I=require('../sim.js');
const dt=1/60;
function run(s,seconds){
  for(let f=0;f<seconds*60&&!s.ended;f++)I.step(s,dt);
}
test('every deployment type and the field limit',()=>{
  assert.equal(I.units.length,36);
  for(const def of I.units){
    const s=I.create();
    const n=def.kind==='fixed'?0:1;
    const purchase=I.order(s,def.id,1,n);assert(!purchase.err);
    assert.equal(s.supply[0],450-def.cost);
    assert.equal(purchase.u.dest,n);
    assert.equal(I.recycle(s,new Set([purchase.u.uid])),Math.floor(def.cost*.6));
  }
  const s=I.create();s.supply[0]=10000;
  for(let i=0;i<24;i++)assert(I.order(s,0,1,2).u);
  assert(I.order(s,0,1,2).err);
});
test('no enemy base order, fixed structure limits, no double spending',()=>{
  const s=I.create();
  assert(I.order(s,0,1,4).err);
  assert(I.order(s,29,1,3).err);
  const first=I.order(s,26,1,0);
  assert(first.u);assert(I.order(s,26,1,0).err);
  assert.equal(I.move(s,first.u,1),false);
  assert.equal(s.supply[0],325);
  s.supply[0]=20;assert(I.order(s,1,1,1).err);assert.equal(s.supply[0],20);
});
test('two temporary drone teams, cooldown and departure',()=>{
  const s=I.create();s.aiTime=Infinity;
  assert(I.ability(s,1,2));assert(!I.ability(s,1,2));
  assert(I.ability(s,0,1));assert.equal(s.army.length,14);
  run(s,24);assert.equal(s.army.length,12);assert(s.cooldown[1]>0);
  run(s,20);assert(I.ability(s,1,1));
});
for(const [id,m] of I.missions.entries()){
  test(m.name+' supports a complete round and a stable victory screen',()=>{
    const s=I.create(id);
    for(const [i,u] of s.army.slice(0,6).entries())I.move(s,u,i%2+1);
    for(let i=0;i<225&&!s.ended;i++){
      const n=s.map.nodes.slice(1,3).sort((a,b)=>a.control-b.control+a.pressure[0]-b.pressure[0])[0];
      I.order(s,3,1,n.i);I.ability(s,0,n.i);I.ability(s,1,n.i);
      run(s,2);
      for(const u of s.army){
        assert(Number.isFinite(u.x+u.z+u.hp));assert(u.hp>0&&u.hp<=u.def.life);
      }
      assert(s.supply.every(x=>x>=0&&x<=999));
    }
    assert.equal(s.ended,1);assert.equal(s.score[0],m.goal);assert(s.stats.captures>=2);
    const t=s.time;I.step(s,dt);assert.equal(s.time,t);
  });
  test(m.name+' AI can finish without player orders',()=>{
    const s=I.create(id);run(s,420);assert.equal(s.ended,-1);
  });
  test(m.name+' vessels use open sea and land teams use connected bridges',()=>{
    const s=I.create(id);s.aiTime=Infinity;
    const squad=I.order(s,0,1,1).u;
    const boat=I.order(s,12,1,3).u;
    for(let i=0;i<60*35;i++){
      I.step(s,dt);
      for(const n of s.map.nodes)assert(I.dist(boat,n)>n.r+.65);
    }
    assert.equal(boat.site,3);assert.equal(squad.site,1);
    I.move(s,squad,3);assert(squad.route.some(p=>p.i===2));run(s,34);assert.equal(squad.site,3);
  });
}
