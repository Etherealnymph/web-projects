// Run with node --test tests/race.test.js
const {test}=require('node:test');
const assert=require('node:assert/strict');
const T=require('../race.js');
const dt=1/120;
function drive(r,input,seconds){
  for(let i=0;i<seconds/dt;i++)T.step(r,input,dt);
}
for(const [id,track] of T.tracks.entries()){
  test(track.name+' can be completed, all gates and ramps reachable',()=>{
    const path=T.course(id);
    const r=T.start(path);
    let fastest=0;
    for(let i=0;i<180/dt&&!r.done;i++) {
      const ramp=path.ramps[r.nextRamp];
      const goal=ramp && ramp.s-r.player.s<43?ramp:path.gates[r.gate];
      const steer=goal?T.clamp((goal.x-r.player.x-.17*r.player.side)/5,-1,1):0;
      T.step(r,{steer,gas:true,boost:true},dt);
      assert.ok(r.energy>=0&&r.energy<=100);
      assert.ok(r.rank>=1 && r.rank<=6);
      assert.ok(Number.isFinite(r.player.x)&&r.player.h>=0);
      fastest=Math.max(fastest,r.player.speed);
    }
    assert.ok(r.done);
    assert.ok(fastest>55);
    assert.equal(r.rank,1);
    assert.equal(r.passed,path.gates.length);
    assert.equal(r.jumps,path.ramps.length);
    assert.equal(r.jumps,r.tricks);
    assert.equal(r.splits.length,path.gates.length);
    assert.ok(r.splits.every((t,i,a)=>!i||a[i-1]<t));
    assert.equal(r.player.s,path.length);
    assert.ok(r.player.finish<=r.time);
    assert.equal(r.events.filter(e=>e.type==='finish').length,1);
    const finish=r.time;
    drive(r,{gas:true},2);
    assert.equal(r.time,finish);
  });
}
test('free ride can slow to a stop, then accelerate and hit the bank',()=>{
  const r=T.start(T.course(0),true);
  assert.equal(r.rivals.length,0);
  drive(r,{gas:true},2);
  drive(r,{brake:true},4);
  assert.ok(r.player.speed<.001);
  drive(r,{steer:1,gas:true},4);
  assert.ok(r.hitCount>0);
  assert.ok(Math.abs(r.player.x)<r.path.width(r.player.s));
});
test('passing near the middle pays more than grazing the rim',()=>{
  const energy=x=>{
    const r=T.start(T.course(0),true);
    r.player.x=x;r.player.s=124.9;r.player.speed=33;
    T.step(r,{},dt);
    return r.energy;
  };
  assert.ok(energy(0)>energy(8));
  assert.ok(energy(8)>energy(12));
});
test('slipstream rewards following an opponent',()=>{
  const r=T.start(T.course(0)),alone=T.start(T.course(0));
  r.rivals=alone.rivals.slice(-1);alone.rivals=[];
  drive(r,{gas:true},1.5);drive(alone,{gas:true},1.5);
  assert.ok(r.energy>alone.energy);
});
test('risks change the result when staying in one lane',()=>{
  const r=T.start(T.course(2));
  drive(r,{steer:0,gas:true},180);
  assert.ok(r.done && r.rank>1 && r.hitCount>0);
  assert.ok(r.passed<r.path.gates.length);
});

test('a rock at the river margin cannot push a boat through the bank',()=>{
  const path=T.course(1),r=T.start(path),s=90;
  const edge=path.width(s)-2.3;
  path.rocks=[{x:edge-.7,s,r:5}];
  Object.assign(r.player,{x:edge-.2,s});
  Object.assign(r.rivals[0],{x:edge-.3,s});
  T.step(r,{},dt);
  for(const hull of [r.player,r.rivals[0]]){
    assert.ok(Math.abs(hull.x)<=path.width(hull.s)-2.3);
    assert.ok(hull.x<edge-7);
  }
});
