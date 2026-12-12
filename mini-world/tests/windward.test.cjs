const {test}=require('node:test');
const assert=require('node:assert/strict');
global.window=global;
global.THREE=require('../vendor/three.min.js');
THREE.ColorManagement.enabled=true;
for(const f of ['data','util','mesh-kit','sculpt','landmarks','elevation','geography','terrain','circulation','fine-build','furnishings','interiors','district','world','places','worldgen','flight','coast','islands','floatplane'])require('../js/'+f);

for(const f of ['atmosphere','soundscape','audio'])require('../js/'+f);

test('ten seeded worlds each contain over ten thousand props with reachable entrances',()=>{
  let total=0;
  for(const def of MW.WORLDS){
    const w=MW.WorldGen.generate(def),d=w.district,[x,y,z]=w.meta.spawn;
    const cam=new THREE.PerspectiveCamera(72,16/9);
    cam.position.set(x,y+1.6,z);
    assert.ok(d.count>10000,def.id);
    total+=d.count;
    assert.equal([...d.parts.values()].reduce((n,list)=>n+list.length,0),d.count);
    assert.equal(d.contact(x,y,z,.38,1.8),false,def.id);
    const desk=d.parts.get('desk')[0];
    const ray=d.raycast({x:desk.x,y:desk.y+1.5,z:desk.z},{x:0,y:-1,z:0},2);
    assert.ok(ray?.fixture && ray.ny===1 && Math.abs(ray.dist-.7)<.001);
    assert.ok(d.markets.size>=2,def.id);
    for(const a of d.markets.values()){
      const h=w.surfaceAt(a.x,a.z);
      assert.ok(Math.abs(h-a.y)<.6,def.id+' '+a.name+' entrance elevation '+h+' / '+a.y);
      assert.ok(!w.collidesBox(a.x,h+.08,a.z,.35,1.8),def.id+' '+a.name);
      const event=w.meta.discoveries.find(p=>p.name===a.name && p.market);
      assert.ok(event);
      assert.ok(!w.collidesBox(event.x,w.surfaceAt(event.x,event.z)+.08,event.z,.35,1.8));
    }
    d.update(cam.position,false);
    const full=d.visible;
    d.update(cam.position,false,cam);
    assert.ok(d.visible>0 && d.visible<=full && full<d.count*.3,def.id);
    if(def.id==='uestc'){
      for(const s of w.details.filter(s=>s?.[0]==='tree')){
        assert.equal(s[2],1);
        assert.ok(Math.hypot((s[1]+37.5)/24,(s[3]-34.5)/16)>1);
      }
      const copy=new MW.VoxelWorld(structuredClone(w.meta));
      copy.loadSerialized(w.serialize());
      assert.equal(copy.district.count,d.count);
      assert.equal(copy.meta.destinations.filter(s=>s.market).length,d.markets.size);
      assert.equal(copy.details.length,w.details.length);
      copy.dispose();
    }
    if(['tokyo','beijing','washington'].includes(def.id)){
      assert.equal(w.meta.terrain.elevation,'mapzen-128');
      assert.equal(atob(MW.elevation[def.id]).length,257*257*2);
      const legacy=MW.Geography.makeSampler({...w.meta,terrain:{...w.meta.terrain,elevation:'procedural'}});
      assert.ok([4000,7500,13300].some(x=>Math.abs(w.terrain.sample(x,-8100).height-legacy(x,-8100).height)>1));
    }
    if(['taiwan','japan'].includes(def.id)){
      assert.ok(w.details.some(s=>s[0]==='shore'));
      assert.ok([...w.detailMesh.geometry.attributes.position.array].every(Number.isFinite));
    }
    console.log(def.id,d.count,'props,',d.visible,'submitted at spawn');
    w.dispose();
    assert.equal(d.grid.size,0);
  }
  console.log('Total props',total);
  assert.equal(MW.WORLDS.length,10);
});

test('all 49 gates clear the islands and forest on three autopilot runs',()=>{
  const coast=new MW.Coast(), scene=new THREE.Scene(),world=MW.buildIslands(scene,coast);
  const trees=world.forest.reduce((n,v)=>n+v.userData.trees,0);
  assert.ok(trees>10000);
  console.log(trees,'trees');
  assert.equal(MW.courses.reduce((s,c)=>s+c.gates.length,0),49);
  for(const i of [0,1,2]){
  const f=new MW.Flight(i,false,(x,z)=>coast.obstacle(x,z))
  let closest=Infinity
  for(let n=0;!f.finished&&n<60*130;n++){
    const target=f.target
    const dx=target.x-f.x,dz=target.z-f.z
    const d=Math.hypot(dx,dz),da=Math.atan2(dx,-dz)-f.yaw
    const err=Math.atan2(Math.sin(da),Math.cos(da))
    const up=Math.atan2(target.y-f.y,d)
    const turn=MW.clamp(err*2.9-f.bank*.48,-1,1)
    const climb=MW.clamp(up*1.6,-1,1)
    f.advance(1/60,{turn,climb,boost:n%180<90})
    closest=Math.min(closest,f.y-coast.obstacle(f.x,f.z))
  }
  assert.ok(f.finished,f.course.name)
  assert.ok(closest>1.85)
  assert.equal(f.resets,0)
  assert.equal(f.next, f.course.gates.length)
  }
});

test('flight energy, fixed step, checkpoint penalty and sightseeing events',()=>{
  function simulate(hz){
    const f=new MW.Flight(0,false,()=>0);
    for(let i=0;i<hz*2;i++)f.advance(1/hz,{turn:.12,climb:.1,boost:true});
    return f;
  }
  const f=simulate(30),other=simulate(144);
  assert.equal(f.z,other.z);
  assert.ok(f.charge<30 && f.speed>40);
  const time=f.time;
  f.reset();
  assert.equal(f.time,time+3);
  assert.equal(f.resets,1);
  const free=new MW.Flight(1,true,()=>0);
  for(const place of MW.sights){
    Object.assign(free,place);
    free.advance(1/30,{turn:0,climb:0});
  }
  assert.equal(free.target,undefined);
  assert.equal(free.events.length,8);
  assert.equal(free.charge,100);
});

test('footsteps use the material immediately below the listener',()=>{
  const player={pos:{x:1,y:2,z:3}};
  for(const [c,name] of [[0x4ea640,'grass'],[0xbcbcbd,'stone'],[0x94603b,'wood'],[0xe8d197,'sand']]){
    const w={getBlock:(x,y,z)=>y<2?{c}:null,mapSampleAt:()=>({c:0})};
    assert.equal(MW.floorType(w,player),name);
  }
  assert.equal(MW.floorType({}, {...player,inWater:true}),'water');
});
