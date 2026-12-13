const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../campaign.js');
require('../wilds.js');
const dt=1/30;

test('The first solo pulse works with the squad on standby. Only an order starts the mission',()=>{
  const g=new E.Battle(0);
  const squad=g.units.filter(u=>u.side>0);
  const positions=squad.map(u=>[u.x,u.z]);
  g.step(dt,{fire:true,fireTap:true});
  assert.equal(g.events.filter(e=>e.type==='beam'&&e.own).length,1);
  assert.equal(g.p.energy,93);assert.ok(g.solo);
  g.step(dt,{fire:true,fireTap:true});
  assert.ok(g.events.some(e=>e.type==='blocked'));
  g.step(dt,{special:true,specialTap:true});
  assert.equal(g.shots.length,1);
  for(let i=0;i<35;i++)g.step(dt);
  assert.equal(g.shots.length,0);
  assert.equal(g.phase,'ready');assert.equal(g.time,0);assert.equal(g.capture,0);
  assert.deepEqual(squad.map(u=>[u.x,u.z]),positions);
  assert.equal(g.events.some(e=>e.type==='order'),false);
  assert.equal(g.resolve(),false);assert.equal(g.order(),true);
  assert.equal(g.solo,false);assert.equal(g.phase,'active');
  g.step(dt);assert.ok(g.time>0);
});

test('Low energy gives feedback without starting combat or issuing an order',()=>{
  const g=new E.Battle(1);
  g.p.energy=0;
  g.step(dt,{fire:true,fireTap:true});
  assert.ok(g.events.some(e=>e.type==='blocked'&&e.text.includes('能量')));
  assert.equal(g.solo,false);assert.equal(g.phase,'ready');
  assert.equal(g.events.some(e=>e.type==='beam'),false);
});

test('One explicit order per city. Quick reports match the simulation, including support.',()=>{
  assert.equal(E.cities.length,40);
  assert.equal(new Set(E.cities.map(c=>c.landmark)).size,40);
  E.cities.forEach((c,i)=>{
    const a=new E.Battle(i),b=new E.Battle(i);
    // Both runs start after the same amount of pre-order patrol time.
    for(let j=0;j<30;j++){a.step(dt);b.step(dt);}
    assert.equal(a.time,0);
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
  assert.ok(g.map.ray(a,b)<1);
  g.map.state.open[0]=true;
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

test('All roads are passable, with two dry river crossings and 29 reachable destinations',()=>{
  const g=new E.Wilds(),{map}=g;
  const sites=[...map.gates,...map.bases];
  assert.equal(sites.length,29);assert.equal(map.crossings.length,2);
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
    Object.assign(g.p,{x:q.x,z:q.z,hp:12,lift:0});g.supply();
    assert.equal(g.p.mode,q.mode);assert.equal(g.p.hp,100);
  }
});

test('Outdoor encounters, time and weather run without starting a city mission',()=>{
  for(const mode of [0,1]){
    const g=new E.Wilds();g.changeMode(mode);
    g.p.yaw=Math.atan2(-260,182+17);
    let weather=false;
    const participants=new Set();
    for(let i=0;i<1900&&g.near<0;i++){
      g.step(dt,{forward:1});
      if(g.weather)weather=true;
      for(const e of g.events)if(e.type==='beam')participants.add(e.side);
      g.events.length=0;
    }
    assert.equal(g.near,0);
    // A vehicle can leave an encounter before it ends. The escort stays
    // with the player instead of running after the patrol.
    assert.deepEqual(participants,new Set([-1,1]));
    if(mode===0)assert.ok(g.stats.taken>0);
    assert.ok(weather);assert.notEqual(g.hour,14.5);
    assert.equal(g.resolve(),false);assert.equal(g.phase,'roam');
  }
});

test('All regional destinations have terrain, streets, pedestrians and a clear arrival',()=>{
  const w=new E.Wilds();
  assert.equal(Object.keys(E.regions).length,34);
  assert.equal(E.places.length,473);
  for(const q of E.places){
    w.visit(q);
    assert.equal(w.local,q,q.name);
    assert.ok(q.houses.length>0,q.name);
    assert.ok(w.walkers.length>=10,q.name);
    assert.ok(w.map.clear(w.p.x,w.p.z,w.p.y-1.72,w.p.y,1.1),q.name);
    assert.ok(Number.isFinite(w.p.y));
    assert.ok(E.around(q.x,q.z).roads.length>0,q.name);
  }
});

test('On foot across the old four edge limits, over sea and between provinces',()=>{
  const w=new E.Wilds();
  for(const [x,z,yaw] of [[370,0,Math.PI/2],[-370,0,-Math.PI/2],[0,282,Math.PI],[0,-282,0]]){
    w.visit({x,z});w.p.yaw=yaw;
    for(let i=0;i<360;i++)w.step(dt,{forward:1,run:true});
    assert.ok(E.distance(w.p,{x,z})>50);
    assert.ok(Number.isFinite(w.p.y));
  }
  w.visit(E.project(130,23));
  const z=w.p.z;
  for(let i=0;i<120;i++)w.step(dt,{forward:1});
  assert.ok(w.p.z<z-8);
  const from=E.places.find(q=>q.name==='徐州市'),to=E.places.find(q=>q.name==='枣庄市');
  w.visit(from);assert.notEqual(from.region,to.region);
  const walkLimit=Math.ceil(E.distance(from,to)/(8*dt));
  for(let i=0;i<walkLimit&&E.distance(w.p,to)>6;i++)w.step(dt,{forward:1,run:true});
  assert.equal(w.local,to);
  assert.ok(E.distance(w.p,to)<6);
});

test('City transitions keep vehicle and velocity, preserve global position and never auto-order',()=>{
  const w=new E.Wilds();
  for(const q of E.forts){
    const b=w.battle(q.id);
    assert.ok(b.changeMode(3));
    b.p.lift=36;
    const coastal=E.coast(q.id);
    for(let i=0;i<(coastal?995:80);i++)b.step(dt,{forward:-1});
    assert.ok(b.p.z>108);
    assert.equal(w.cross(b),w);
    assert.equal(w.p.mode,3);assert.equal(w.p.vz,b.p.vz);
    assert.ok(w.units.filter(u=>u.side>0).every(u=>u.z<w.p.z));
    assert.equal(w.p.z,q.z+b.p.z);assert.ok(Math.abs(w.p.y-q.y-b.p.y)<1e-6);
    for(let i=0;i<(coastal?110:62);i++)w.step(dt,{forward:1});
    const back=w.cross(w);
    assert.equal(back.id,q.id);assert.equal(back.phase,'ready');assert.equal(back.p.mode,3);
    assert.equal(back.p.vz,w.p.vz);
    assert.ok(back.units.filter(u=>u.side>0).every(u=>u.z>back.p.z));
    assert.ok(Math.abs(back.p.z+q.z-w.p.z)<1e-6);
    assert.ok(Math.abs(back.p.y+q.y-w.p.y)<1e-6);
  }
});

test('Pedestrians and defenders walk before orders and keep to open streets',()=>{
  for(let i=0;i<E.cities.length;i++){
    const g=new E.Battle(i),guards=g.units.filter(u=>u.side<0);
    const people=[...g.walkers,...guards],starts=people.map(({x,z})=>({x,z}));
    const friendCount=g.friends;
    assert.ok(g.walkers.length>=10);
    for(let t=0;t<300;t++){
      g.step(.1);
      for(const [j,u] of people.entries()){
        if(t===17)assert.ok(E.distance(u,starts[j])>.45,g.city.name+' '+j);
        assert.equal(u.walk,true);
        assert.ok(g.map.clear(u.x,u.z,u.y-1,u.y+.7,.2),g.city.name+' '+j);
      }
    }
    assert.equal(g.friends,friendCount);
    assert.equal(g.time,0);assert.equal(g.phase,'ready');assert.equal(g.events.length,0);
    assert.ok(g.walkers.every(u=>!g.units.includes(u)&&u.side===0));
    g.order();g.step(dt);
    assert.ok(g.walkers.every(u=>u.fleeing));
    assert.ok(guards.every(u=>u.walk));
  }
});

test('Leaving after an order continues the same action. Returning from its report keeps the location',()=>{
  const w=new E.Wilds(),b=w.battle(0);
  b.changeMode(3);b.order();
  for(let i=0;i<85;i++)b.step(dt,{forward:-1});
  assert.equal(w.cross(b),w);assert.equal(w.pending,b);
  const t=b.time;
  for(let i=0;i<30;i++)w.step(dt);
  assert.ok(w.pending.time>t);w.pending.resolve();
  const old={...w.p};
  w.continueFrom(w);assert.equal(w.pending,null);
  assert.equal(E.distance(w.p,old),0);
  const next=w.battle(1);next.order();next.resolve();w.continueFrom(next);
  assert.equal(w.cross(w),w);assert.equal(w.p.x,next.p.x+next.origin.x);
  assert.equal(w.p.z,next.p.z+next.origin.z);
  assert.ok(w.walkers.length>0);
});
