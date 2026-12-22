const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../campaign.js');
require('../wilds.js');

test('Forty real city profiles share one campaign per place in the regional index',()=>{
  assert.equal(E.cities.length,40);
  for(const c of E.cities)assert.ok(c.name.endsWith('市')&&c.architecture&&c.landmark);
  for(const [i,style] of ['desert','river','coast','strait'].entries())
    assert.ok(E.cities.slice(20+i*5,25+i*5).every(c=>c.style===style));
  assert.equal(E.places.filter(p=>p.cityId<40).length,20);
  for(const p of E.places){
    const c=E.campaigns[p.cityId];
    assert.ok(c.name.endsWith(p.name)&&c.source===p.id&&c.architecture,p.name);
    assert.equal(E.strongholds[p.cityId].name,c.name);
  }
  const old=Object.fromEntries(E.places.map(p=>[20+p.id,{time:p.id+1}]));
  const save=E.migrateProgress({records:old,selected:492});
  for(const p of E.places)assert.equal(save.records[p.cityId].time,p.id+1);
  assert.equal(save.selected,E.places[472].cityId);
  assert.ok(E.migrateProgress(save)===save);
  const dupe=20+E.cities[0].source;
  const best=E.migrateProgress({records:{0:{time:82},[dupe]:{time:55}},selected:0});
  assert.equal(best.records[0].time,55);
  assert.equal(Object.keys(best.records).length,1);
});

test('Hub and city service branches offer separate stock, walking staff and resupply',()=>{
  const w=new E.Wilds();
  for(const mode of [1,3,4])assert.equal(w.bases.filter(q=>q.mode===mode).length,3);
  const g=w.battle(35);
  assert.equal(g.bases.length,3);
  assert.equal(w.battle(20).bases.length,2);
  for(const q of g.bases){
    assert.equal(E.provision(g,q,'supply'),false);
    assert.ok(E.visitBase(g,q)&&E.atBase(g)===q);
    const {x,z}=g.staff[0];
    E.crew(g,.5);
    assert.ok(E.distance({x,z},g.staff[0])>0);
    assert.equal(g.staff.length,8);
    assert.ok(E.provision(g,q,'staff'));
    assert.equal(g.staff.length,6);
    g.star.charges=0;
    assert.ok(E.provision(g,q,'supply'));
    assert.equal(q.supplies,120);
    assert.equal(g.star.charges,3);
    const slot=q.stock[0],before=slot.left;
    assert.equal(E.provision(g,q,'vehicle',-1),false);
    assert.ok(E.provision(g,q,'vehicle',slot.mode));
    assert.equal(slot.left,before-1);
    assert.equal(g.p.mode,slot.mode);
  }
  assert.equal(w.bases[0].supplies,180);
});

test('Star effect uses the chosen game meter with a delay and never orders a brigade',()=>{
  const w=new E.Wilds(),g=w.battle(20);
  assert.equal(E.starCast(w),false);
  assert.equal(E.starCast(g,4),false);
  for(let i=0;i<3;i++){
    assert.ok(E.starCast(g,2));
    assert.equal(E.starCast(g,1),false);
    assert.equal(g.star.charges,2-i);
    const tick=n=>{for(let j=0;j<n;j++)g.step(1/30,{})};
    tick(35);
    assert.equal(g.army.fronts[2].progress,35*i);
    tick(150);
    assert.equal(g.army.fronts[2].progress,Math.min(100,35*(i+1)));
    assert.equal(g.army.fronts[0].progress,0);
    assert.equal(g.phase,'ready');
  }
  assert.ok(g.map.state.open[2]);
  assert.equal(E.starCast(g,0),false);
});

test('Lookouts and town geometry align with bridge decks, dunes and piers',()=>{
  const w=new E.Wilds();
  const canals=w.battle(1);
  assert.ok(canals.map.height(13,11)>2.5&&canals.map.height(13,16)<-1.97);
  const river=w.battle(25);
  for(const z of [36,-32,-192,-352])assert.equal(river.map.height(40,z),.25);
  assert.ok(river.map.height(40,-52)<-1.95);
  for(const o of river.map.towers)assert.ok(!river.map.clear(o.x,o.z,1,2,.28));
  const sand=w.battle(20);
  assert.ok(sand.map.height(-43,60)<-1.8&&sand.map.height(-43,73)>6);
  for(const i of [30,35]){
    const g=w.battle(i);
    assert.equal(g.map.height(53,155)+g.origin.y,2.5);
    assert.equal(g.map.height(320,80)+g.origin.y,2);
    assert.ok(w.map.relief(g.origin.x+309,g.origin.z+88)<0);
  }
});

test('Riverside railings, quay beacons, tree trunks and colonnades stop walkers',()=>{
  const w=new E.Wilds();
  const free=(g,x,z)=>{const y=g.map.height(x,z);return g.map.clear(x,z,y,y+1.72,.28);};
  const g=w.battle(25);
  for(const z of [36,-32,-192,-352]){
    assert.ok(free(g,40,z));
    for(const s of [-1,1])assert.ok(!free(g,40,z+4.3*s));
  }
  const port=w.battle(35);
  assert.ok(!free(port,64,238));
  assert.ok(!free(port,-57,222));
  const house=port.map.houses[0];
  assert.ok(!free(port,house.x+.45*house.w,house.z+house.d/2+1.57));
  for(const t of port.map.trees)assert.ok(!free(port,t.x,t.z));
  assert.ok(!free(port,164,-316),'street lantern');
  const canal=w.battle(1);
  assert.ok(free(canal,13,11)&&!free(canal,13,12.78));
});

test('Residential eaves and front arcades stay inside separate plots in all cities',()=>{
  for(let id=0;id<E.campaigns.length;id++){
    const homes=E.terrain(id).houses;
    for(let i=0;i<homes.length;i++)for(let j=0;j<i;j++){
      const a=homes[i],b=homes[j];
      const gapX=Math.abs(a.x-b.x)-(a.w+b.w)*.5,gapZ=Math.abs(a.z-b.z)-(a.d+b.d)*.5;
      assert.ok(gapX>=2.5||gapZ>=3.8,'city '+id+' roofs '+i+' / '+j);
    }
  }
});
