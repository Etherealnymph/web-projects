const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../campaign.js');
require('../wilds.js');
const squad=g=>g.units.filter(u=>u.side>0&&u.hp>0);
const position=g=>squad(g).map(({x,z})=>[x,z]);

function rear(g,dir){
  const p=g.p;
  for(const u of squad(g)){
    const behind=(p.x-u.x)*dir.x+(p.z-u.z)*dir.z;
    assert.ok(behind>.99,'Follower '+u.id+' should be behind the player, got '+behind);
    assert.ok(E.distance(u,p)<26);
    if(u.k!==3)assert.ok(g.map.clear(u.x,u.z,u.y-1.06,u.y+.78,.25));
  }
}
function walk(g,n,input){
  for(let i=0;i<n;i++){
    g.step(1/30,input);
    const {vx,vz}=g.p,v=Math.hypot(vx,vz);
    if(v>.12)rear(g,{x:vx/v,z:vz/v});
  }
}
test('Personal squad follows movement through sprint, strafing, turns, reversing, and stops when looking back',()=>{
  const world=new E.Wilds();
  for(const g of [world,world.battle(0),world.battle(20)]){
    assert.ok(g.recruit(0));
    rear(g,{x:Math.sin(g.p.yaw),z:-Math.cos(g.p.yaw)});
    walk(g,25,{forward:1,run:true});
    walk(g,19,{right:1});
    walk(g,26,{forward:-1});
    g.p.yaw+=2.2;
    walk(g,20,{forward:1,run:true});
    walk(g,46,{});
    const before=position(g);
    g.p.yaw+=Math.PI;
    walk(g,12,{});
    assert.deepEqual(position(g),before);
    assert.ok(squad(g).some(u=>u.stride>2));
    assert.equal(g.phase,g.field?'roam':'ready');
  }
});

test('New staff, recruits, and city re-entry keep rear slots even during a brigade order',()=>{
  const w=new E.Wilds();
  const g=w.battle(35);
  for(const q of g.bases){
    E.visitBase(g,q);
    assert.ok(E.provision(g,q,'staff'));
    rear(g,{x:Math.sin(g.p.yaw),z:-Math.cos(g.p.yaw)});
  }
  w.visit(E.places.find(p=>p.name==='成都市'));
  rear(w,{x:0,z:-1});
  const city=w.battle(25);
  assert.ok(city.recruit(1));
  city.order();
  walk(city,30,{forward:1});
  walk(city,24,{forward:-1});
  assert.ok(city.army.brigades.every(b=>b.order==='突破'));
  assert.ok(city.army.fronts.some(f=>f.progress>0));
});
