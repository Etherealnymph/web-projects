const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../campaign.js');
require('../wilds.js');
const dt=1/30;
function step(g,n,input={}){
  for(let i=0;i<n;i++){g.step(dt,input);g.events.length=0;}
}
function clear(g,x,z){
  const y=g.map.height(x,z);
  return g.map.clear(x,z,y,y+1.72,.28);
}

test('All 493 cities have 1024 times the footprint, at least 59000 lots and 1000 times both rosters',()=>{
  const w=new E.Wilds();
  assert.equal((E.span/160)**2,1024);
  assert.equal(E.forts.length,40);
  assert.equal(E.strongholds.length,493);
  assert.equal(new Set(E.strongholds.map(q=>q.name)).size,493);
  assert.equal(new Set(E.places.map(p=>p.cityId)).size,473);
  for(const q of E.strongholds){
    const g=w.battle(q.id),a=g.army;
    let lots=0;
    for(let x=10-E.half;x<E.half;x+=20)for(let z=10-E.span;z<0;z+=20)
      if(E.lot(g.id,x,z))lots++;
    assert.ok(lots>=59000,q.name);
    for(const side of [1,-1]){
      const initial=side>0?6:9+2*g.city.level;
      assert.equal(a.total(g,side),initial*1000);
      let n=0;
      for(const c of a.companies)if(c.side===side)n+=c.slots.reduce((s,k)=>s+k,0);
      assert.equal(n,initial*999);
    }
    assert.equal(a.brigades.length,6);
    assert.equal(g.phase,'ready');
    if(q.source!=null)assert.equal(E.places[q.source].cityId,q.id);
    assert.equal(!!a.fleet,E.coast(g.id));
    if(a.fleet)assert.deepEqual(a.fleet.carriers.map(c=>c.planes.length),[100,100]);
    for(const [i,p] of E.gates.entries()){
      assert.ok(E.around(q.x+p.x,q.z+p.z).forts.includes(q));
      assert.equal(clear(g,p.x,p.z),false);
      assert.ok(a.deploy(g,i));
      for(let j=0;j<14;j++)a.support(g,1.2);
      assert.equal(g.phase,'ready');
      assert.equal(clear(g,p.x,p.z),true,q.name+' '+p.name);
      Object.assign(g.p,{x:p.x,z:p.z});g.updateHeight();
      assert.ok(E.use(g)&&g.p.wall);
      assert.ok(E.use(g)&&!g.p.wall);
      assert.ok(clear(g,g.p.x,g.p.z));
      assert.equal(clear(g,p.x+(i%2?0:40),p.z+(i%2?40:0)),false);
    }
  }
});

function verifyDoor(g,o){
  for(const dz of [-o.d/2-1,-o.d/2,0,o.d/2,o.d/2+1])
    assert.ok(clear(g,o.x,o.z+dz),'door blocked at '+o.x+' '+o.z);
  for(const s of [-1,1]){
    assert.ok(!clear(g,o.x+s*o.w/2,o.z),'solid side wall');
    assert.ok(!clear(g,o.x+2,o.z+s*o.d/2),'solid beside doorway');
  }
}
function walk(g,o){
  Object.assign(g.p,{x:o.x,z:o.z+o.d/2+1,yaw:0,vx:0,vz:0});
  g.updateHeight();
  assert.ok(!g.room);
  let entered=false;
  for(let j=0;j<86;j++){
    const last=g.p.z;
    g.move(dt,{forward:1});
    assert.ok(last-g.p.z>0&&last-g.p.z<.21,'continuous walk, no jump in position');
    if(g.room){
      if(!entered){
        assert.equal(E.interaction(g),'');
        assert.equal(E.use(g),false);
        assert.equal(g.changeMode(5),false);
      }
      entered=true;
    }
  }
  assert.ok(entered&&!g.room&&g.p.z<o.z-o.d/2);
  for(let j=0;j<90;j++)g.move(dt,{forward:-1});
  assert.ok(g.p.z>o.z+o.d/2&&!g.room);
}
test('No interact key needed. Doors and walls match terrain in the old town, new streets and villages',()=>{
  const w=new E.Wilds();
  for(const q of E.strongholds){
    const g=w.battle(q.id);
    let count=0;
    for(const o of g.map.houses)verifyDoor(g,o);
    for(let x=-290;x<=290;x+=20)for(let z=-290;z<0;z+=20){
      const o=E.lot(g.id,x,z);if(!o)continue;
      count++;
      verifyDoor(g,o);
      for(const dz of [-5,0,5])
        assert.ok(Math.abs(g.map.height(x,z+dz)-E.districtHeight(g.id,x,z))<.001);
    }
    assert.ok(count>=300,q.name+' has insufficient test coverage in the southern district');
    let x=170;
    while(!E.lot(q.id,x,-310)&&x<420)x+=20;
    walk(g,E.lot(q.id,x,-310));
  }
  const g=w.battle(0);
  walk(g,g.map.houses.find(h=>h.z===32));
  for(const place of E.places)for(const o of place.houses)verifyDoor(w,o);
  walk(w,E.places.find(p=>p.houses.length).houses[0]);
});

test('A support order can stop, resume and open one gate without starting the city mission',()=>{
  const w=new E.Wilds(),g=w.battle(0),a=g.army;
  assert.equal(a.deploy(g,0),true);
  assert.equal(a.deploy(g,0),false);
  step(g,60);
  const partial=a.fronts[0].progress;
  assert.ok(partial>0&&partial<100);
  assert.equal(a.deploy(g,0,false),true);
  step(g,100);
  assert.equal(a.fronts[0].progress,partial);
  a.deploy(g,0);
  g.p.z=117;g.updateHeight();
  assert.ok(w.cross(g)===w);
  step(w,460);
  w.p.z=g.origin.z+54;
  assert.ok(w.cross(w)===g);
  assert.deepEqual(g.map.state.open,[true,false,false,false]);
  assert.equal(a.artillery[0].active,false);
  assert.equal(a.deploy(g,0),false);
  assert.equal(g.phase,'ready');
  assert.ok(a.brigades.every(b=>b.order==='待命'));
  assert.equal(g.capture,0);
  assert.equal(a.total(g,1),6000);
  assert.equal(clear(g,0,0),true);
  g.p.z=8;g.updateHeight();
  assert.ok(E.use(g)&&g.p.wall);
  step(g,30,{forward:1});
  assert.ok(g.p.x>3);
  assert.ok(E.use(g)&&!g.p.wall);
  assert.ok(clear(g,g.p.x,g.p.z));
  a.command(g,'前进',1);
  assert.equal(g.phase,'active');
  assert.equal(a.brigades.filter(b=>b.order!=='待命').length,1);
  step(g,75);
  assert.ok(a.fronts[1].progress>0&&a.fronts[0].depth===0);
  assert.ok(a.total(g,-1)<9000);
  assert.ok(a.total(g,1)<6000);
  a.command(g,'突破');
  g.resolve();
  assert.ok(g.won);
  assert.ok(!w.battle(0).map.state.open.some(Boolean));
});

test('All port cities support sorties, refits and ship attrition on two independent 100-plane rosters',()=>{
  const ports=E.campaigns.map((_,i)=>i).filter(E.coast);
  assert.equal(ports.length,92);
  assert.equal(new E.Battle(0).army.fleet,null);
  for(const id of ports){
    const g=new E.Battle(id),f=g.army.fleet;
    assert.equal(f.carriers.length,2);
    for(const [i,c] of f.carriers.entries()){
      assert.equal(f.ready(c),100);
      assert.equal(f.send(i),100);
      assert.equal(f.send(i),0);
    }
    assert.equal(f.airborne,200);
    step(g,30*27);
    assert.ok(f.airborne<200&&f.carriers[0].planes.some(j=>j.phase==='refit'));
    step(g,30*11);
    assert.equal(f.airborne,0);
    assert.equal(f.ready(f.carriers[0]),100);
    assert.equal(f.sorties,200);
    assert.ok(f.won);
    assert.equal(g.phase,'ready');
  }
});
