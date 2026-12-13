global.window=global;
global.THREE=require('../vendor/three.min.js');
THREE.ColorManagement.enabled=true;
for(const f of ['data','util','mesh-kit','sculpt','landmarks','elevation','geography','terrain','atlas-streets','atlas-relief','cartography','layouts','circulation','fine-build','furnishings','interiors','district','world','places','worldgen','flight','coast','islands','floatplane','models','travelers','transport','vehicle-models','audio','entities','player'])require('../js/'+f);
const {test}=require('node:test');const assert=require('node:assert/strict');
function fixture(id){
  const world=MW.WorldGen.generate(MW.WORLDS.find(d=>d.id===id));
  const g={world,scene:new THREE.Scene(),camera:new THREE.PerspectiveCamera(),settings:MW.DEFAULT_SETTINGS,
    ui:{toast(){}},collidesDoor(...args){
      return this.doors.some(d=>d.blocksAt(...args))||this.elevators.some(l=>l.collidesBox(...args));
    }};
  g.player=Object.assign(Object.create(MW.Player.prototype),{game:g,pos:new THREE.Vector3(),vel:new THREE.Vector3(),
    radius:.34,height:1.78,eyeHeight:1.62,onGround:true,inWater:false,alive:true});
  g.doors=world.meta.doors.map(spec=>new MW.Entities.Door(g,spec));
  g.elevators=world.meta.elevators.map(spec=>new MW.CabinLift(g,spec));
  return g;
}
function walk(g,x,z){
  const p=g.player;
  for(let i=0;i<680;i++){
    const dx=x-p.pos.x,dz=z-p.pos.z,d=Math.hypot(dx,dz);
    if(d<.05)return;
    p.vel.set(dx/d*4.6,-1,dz/d*4.6);
    p.moveWithCollision(1/60);
    g.doors.forEach(door=>door.update(1/60));
  }
  assert.fail('Blocked at '+p.pos.toArray()+' heading to '+[x,z]);
}
for(const id of ['uestc','zh1z'])test(id+' walk in through both doors, visit lectern, ride to top, descend on foot',()=>{
  const g=fixture(id),w=g.world,p=g.player,d=w.meta.destinations[0];
  const room=w.district.classrooms[1],s=w.meta.stairways[0],lift=g.elevators[0],hall=g.doors[0].spec.z-1.56;
  p.pos.set(d.x,3.01,d.z);p.onGround=true;
  assert.ok(g.doors[0].blocksAt(d.x,4.1,g.doors[0].pos.z,.34,1.78));
  walk(g,d.x,hall);
  walk(g,room.x,hall);
  walk(g,room.x,room.z+1.04);
  assert.ok(Math.abs(p.pos.y-4)<.05);
  walk(g,room.x,hall);walk(g,lift.spec.x,hall);walk(g,lift.spec.x,lift.spec.spawnZ);
  const start=p.pos.clone(),top=lift.floors-1;
  assert.ok(lift.requestRide(top,p));
  assert.ok(p.pos.equals(start));
  lift.update(.2);
  assert.ok(p.pos.z<start.z && p.pos.z>lift.pos.z+.25);
  for(let i=0;i<1500&&lift.moving;i++)lift.update(1/60);
  assert.equal(lift.floor,top);
  assert.equal(p.elevatorRide,null);
  walk(g,lift.spec.x,hall);walk(g,s.x-1.1,hall);walk(g,s.x-1.1,s.z-.9);
  for(let f=top-1;f>=0;f--){
    walk(g,s.x+4.3,s.z-.9);
    walk(g,s.x+4.3,s.z+4.88);walk(g,s.x+1.3,s.z+4.88);walk(g,s.x+1.3,s.z-.9);
    assert.ok(Math.abs(p.pos.y-(s.y+4*f))<.07,'bad landing '+p.pos.toArray());
  }
  walk(g,s.x-1.1,s.z-.9);walk(g,s.x-1.1,hall);walk(g,d.x,hall);walk(g,d.x,d.z);
  assert.ok(Math.abs(p.pos.y-3)<.08);
  const data=w.serialize(),copy=new MW.VoxelWorld(data.meta);
  copy.loadSerialized(data);
  assert.equal(copy.meta.doors.length,g.doors.length);
  assert.equal(copy.district.classrooms.length,w.district.classrooms.length);
  copy.dispose();w.dispose();
});

for(const def of MW.WORLDS)test(def.id+' geographic layout, surface and accessible arrivals',()=>{
  const w=MW.WorldGen.generate(def),m=w.meta,map=w.terrain.map;
  try{
    assert.equal(m.layoutId,def.id);
    assert.ok(w.district.count>=10000);
    const [x,y,z]=m.spawn;
    assert.ok(!w.collidesBox(x,y,z,.34,1.78),'spawn');
    assert.ok(m.destinations.length>=6);
    for(const d of m.destinations){
      const floor=w.surfaceAt(d.x,d.z);
      assert.ok(Number.isFinite(floor)&&floor>.6,d.name);
      assert.ok(Math.abs(d.x)<=m.travelBounds&&Math.abs(d.z)<=m.travelBoundsZ,d.name);
      assert.equal(!!w.collidesBox(d.x,floor+.08,d.z,.34,1.78),false,d.name);
    }
    const at=name=>m.destinations.find(d=>d.name.startsWith(name)).anchor;
    if(m.id==='uestc')assert.ok(at('东区田径场')[0]>at('图书馆')[0]+680);
    if(m.id==='zh1z')assert.ok(at('田径场').every((n,i)=>n>at('主教学楼')[i]));
    if(['beijing','forbidden'].includes(m.id)){
      const axis=['午门','太和殿','中和殿','保和殿','乾清宫','坤宁宫','神武门'];
      const points=axis.map(name=>at(name));
      assert.ok(points.every((p,i)=>!i||p[1]<points[i-1][1]));
    }
    if(m.id==='tokyo'){
      const tower=MW.Geography.toLatLon(...at('东京塔'),m.geography.origin);
      assert.ok(Math.abs(tower.lat-35.65858)<.0001&&Math.abs(tower.lon-139.74543)<.0001);
      assert.ok(at('东京站')[0]>at('皇居外苑')[0]);
    }
    if(m.id==='washington'){
      assert.ok(at('林肯纪念堂')[0]<at('华盛顿纪念碑')[0]&&at('国会大厦')[0]>at('华盛顿纪念碑')[0]);
      assert.ok(map.water(-665,16),'Reflecting Pool');
    }
    if(m.id==='changan'){
      assert.ok(at('东市')[0]>0&&at('西市')[0]<0&&at('明德门')[1]>at('朱雀门')[1]);
      assert.ok(map.onRoad(0,401)&&map.water(813,741));
      assert.equal(at('丹凤门')[1]-at('大明宫')[1],120);
      assert.equal(at('大明宫')[1]-at('宣政殿')[1],60);
      assert.ok(at('太液池')[1]<at('紫宸殿')[1]&&map.water(380,-1235));
    }
    if(map?.city||map?.data.schools){
      const f=map.houses.find(f=>!f.hidden&&map.inside(f,f.x,f.z));
      assert.ok(w.terrain.structureAt(f.x,f.z));
      assert.ok(w.collidesBox(f.x,f.y+.15,f.z,.32,1.78));
    }
    if(map?.country){
      const water=(lat,lon)=>{
        const {x,z}=MW.Geography.toWorld(lat,lon,m.geography.origin);
        return map.water(x/m.geography.scale,z/m.geography.scale);
      };
      if(m.id==='japan'){
        assert.equal(water(35.36,138.73),false);
        assert.equal(water(35,144),true);
      }else{
        assert.equal(water(23.47,120.96),false);
        assert.equal(water(23,122.2),true);
      }
    }
    if(m.id==='earth'){
      const sample=(lat,lon)=>{const {x,z}=MW.Geography.toWorld(lat,lon);return w.terrain.sample(x,z);};
      assert.ok(sample(0,-150).water);
      assert.ok(sample(32,89).height>3200);
    }
  }finally{w.dispose();}
});
test('the palace axis is aligned in both projections to within two metres',()=>{
  function axis(id){
    const w=MW.WorldGen.generate(MW.WORLDS.find(d=>d.id===id)),m=w.meta;
    const a=['午门','太和殿','中和殿','保和殿','乾清宫','坤宁宫','神武门'].map(name=>
      MW.Geography.toLatLon(...m.destinations.find(q=>q.name===name).anchor,m.geography.origin));
    w.dispose();
    return a;
  }
  const points=axis('beijing'),palace=axis('forbidden');
  for(const [i,p]of points.entries()){
    const q=MW.Geography.toWorld(p.lat,p.lon,palace[i]);
    assert.ok(Math.hypot(q.x,q.z)<2);
  }
});
test('legacy sandbox remains available and uses its own coordinate system',()=>{
  const w=MW.WorldGen.generate(MW.WORLDS.find(d=>d.id==='uestc'),{classic:true});
  assert.equal(w.meta.layoutId,undefined);
  assert.ok(w.meta.bounds<300);
  w.dispose();
});
test('display animation follows upward, neutral and downward poses after a turn',()=>{
  const type='artillery',model=MW.Models.vehicle(type);
  const v=Object.assign(Object.create(MW.Entities.Vehicle.prototype),{type,model});
  for(const angle of [0,.8,Math.PI]){
    model.group.rotation.y=angle;
    for(const pitch of [.35,0,-.09]){
      model.turret.rotation.y=angle;
      v.turretPitch=pitch;
      v.syncDisplayPose();
      model.group.updateMatrixWorld(true);
      const forward=new THREE.Vector3(0,0,-1).transformDirection(model.barrel.matrixWorld);
      const expected=new THREE.Vector3(0,Math.sin(pitch),-Math.cos(pitch));
      expected.applyAxisAngle(new THREE.Vector3(0,1,0),angle);
      assert.ok(forward.distanceTo(expected)<1e-6);
    }
  }
});
