const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../campaign.js');
require('../wilds.js');
const dt=1/30;

test('One explicit order per city. Quick reports match the simulation, including support.',()=>{
  assert.equal(E.cities.length,20);
  assert.equal(new Set(E.cities.map(c=>c.landmark)).size,20);
  E.cities.forEach((c,i)=>{
    const a=new E.Battle(i),b=new E.Battle(i);
    a.step(dt);assert.equal(a.time,0);
    assert.equal(a.resolve(),false);
    for(const g of [a,b]){
      assert.ok(g.order());assert.equal(g.order(),false);
    }
    while(a.phase==='active'){a.step(dt);a.events.length=0;}
    b.resolve();
    assert.equal(b.won,true,c.name);
    assert.deepEqual(a.stats,b.stats);
    assert.equal(a.time,b.time);
    const finished=JSON.stringify(b.stats);
    b.step(5);
    assert.equal(b.phase,'done');assert.equal(b.id,i);assert.equal(JSON.stringify(b.stats),finished);
  });
});

test('Hiring, movement, armour, energy, gate collision and flight',()=>{
  const g=new E.Battle(0);
  assert.equal(g.recruit(0),true);assert.equal(g.friends,8);assert.equal(g.budget,90);
  assert.equal(g.recruit(3),true);assert.equal(g.recruit(3),false);
  const a={x:0,y:2,z:6},b={x:0,y:2,z:-6};
  assert.equal(g.map.ray(a,b),1);
  assert.ok(g.map.ray({...a,x:17},{...b,x:17})<1);
  for(let i=0;i<5;i++)assert.ok(g.changeMode(i));
  g.changeMode(3);g.step(dt,{rise:1});assert.ok(g.p.lift>12);
  g.changeMode(0);g.order();g.step(dt,{fire:true,special:true});
  assert.ok(g.p.energy<100);assert.equal(g.shots.length,1);
  g.hurt(g.p,110);assert.ok(g.p.respawn>0);
  for(let i=0;i<100;i++)g.step(dt);
  assert.ok(g.p.hp>0);
});

test('Posture, sprint, energy scope and cockpit transitions',()=>{
  const g=new E.Battle(2),p=g.p;
  const move=input=>{for(let i=0;i<22;i++)g.step(dt,input);};
  const height=()=>p.y-g.map.height(p.x,p.z);
  g.stance(1);move({});assert.ok(height()>1&&height()<1.1);
  g.stance(2);move({forward:1});assert.ok(height()<.51&&-p.vz<2);
  move({forward:1,run:true});assert.ok(p.sprinting&&-p.vz>9&&height()>1.7);
  for(let i=1;i<=5;i++){
    assert.ok(g.changeMode(i));g.stance(1);assert.equal(p.pose,0);
  }
  g.changeMode(0);g.order();g.step(dt,{fire:true,scope:true});
  assert.equal(p.energy,75);assert.ok(g.events.some(e=>e.scope));
});

test('All roads are passable, with two dry river crossings and 23 reachable destinations',()=>{
  const g=new E.Wilds(),{map}=g;
  const sites=[...map.gates,...map.bases];
  assert.equal(sites.length,23);assert.equal(map.crossings.length,2);
  const connected=new Set([map.gates[0]]);
  for(let i=0;i<sites.length;i++)for(const [a,b] of map.roads){
    if(connected.has(a)||connected.has(b)){connected.add(a);connected.add(b);}
  }
  for(const q of sites)assert.ok(connected.has(q));
  for(const [a,b] of map.roads) {
    const n=Math.ceil(E.distance(a,b)*2);
    for(let i=0;i<=n;i++){
      const f=i/n,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f,y=map.height(x,z);
      assert.ok(map.clear(x,z,y,y+2.4,1.1),'blocked road '+x+' '+z);
      assert.ok(y>0,'submerged road');
    }
  }
  for(const q of map.crossings){
    assert.ok(Math.abs(map.river(q.x)-q.z)<.01);
    assert.equal(map.height(q.x,q.z),4.5);
  }
  for(const q of map.bases){
    Object.assign(g.p,{x:q.x,z:q.z,hp:12});g.supply();
    assert.equal(g.p.mode,q.mode);assert.equal(g.p.hp,100);
  }
});

test('Outdoor encounters, time and weather run without starting a city mission',()=>{
  for(const mode of [0,1]){
    const g=new E.Wilds();g.changeMode(mode);
    g.p.yaw=Math.atan2(-260,182+17);
    let weather=false;
    for(let i=0;i<1900&&g.near<0;i++){
      g.step(dt,{forward:1});
      if(g.weather)weather=true;
    }
    assert.equal(g.near,0);assert.ok(g.stats.taken>0);
    assert.ok(weather);assert.notEqual(g.hour,14.5);
    assert.equal(g.resolve(),false);assert.equal(g.phase,'roam');
  }
});
