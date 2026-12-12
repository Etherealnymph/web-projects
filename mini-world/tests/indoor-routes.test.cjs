const {test}=require('node:test');
const assert=require('node:assert/strict');
global.window=global;
global.THREE=require('../vendor/three.min.js');
THREE.ColorManagement.enabled=true;
for(const f of ['data','util','mesh-kit','sculpt','landmarks','elevation','geography','terrain','circulation','fine-build','furnishings','interiors','district','world','places','worldgen','flight','coast','islands','floatplane','models','travelers','transport','vehicle-models','audio','entities','player'])require('../js/'+f);

global.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
})})};
function fixture(id){
  const world=MW.WorldGen.generate(MW.WORLDS.find(d=>d.id===id));
  const g={world,scene:new THREE.Scene(),camera:new THREE.PerspectiveCamera(),settings:MW.DEFAULT_SETTINGS,
    ui:{toast(){}},collidesDoor(...args){
      return this.doors.some(d=>d.blocksAt(...args))||this.elevators.some(l=>l.collidesBox(...args));
    }};
  g.player=new MW.Player(g);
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
function arrive(lift,p,f){
  assert.ok(lift.requestRide(f,p));
  for(let i=0;i<3900&&lift.moving;i++)lift.update(1/60);
  assert.equal(lift.floor,f);
  assert.equal(lift.passenger,null);
  assert.ok(Math.abs(p.pos.y-lift.floorY(f))<.05);
}
for(const id of ['uestc','zh1z'])test(id+' walk in through both doors, visit lectern, ride to top, descend on foot',()=>{
  const g=fixture(id),w=g.world,p=g.player,d=w.meta.destinations.find(q=>q.building);
  const room=w.district.classrooms[1],s=w.meta.stairways[0],lift=g.elevators[0],hall=g.doors[0].spec.z-1.56;
  p.pos.set(d.x,1.01,d.z);p.onGround=true;
  assert.ok(g.doors[0].blocksAt(d.x,2.1,g.doors[0].pos.z,.34,1.78));
  walk(g,d.x,hall);
  walk(g,room.x,hall);
  walk(g,room.x,room.z+1.04);
  assert.ok(Math.abs(p.pos.y-2)<.05);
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
  assert.ok(Math.abs(p.pos.y-1)<.08);
  const data=w.serialize(),copy=new MW.VoxelWorld(data.meta);
  copy.loadSerialized(data);
  assert.equal(copy.meta.doors.length,g.doors.length);
  assert.equal(copy.district.classrooms.length,w.district.classrooms.length);
  copy.dispose();w.dispose();
});

test('six regions keep generated entrances, stairwells and lift landings free of props and scenery',()=>{
  for(const id of ['uestc','zh1z','beijing','washington','tokyo','japan']){
    const g=fixture(id),w=g.world,p=g.player;
    for(const door of g.doors.filter(d=>d.spec.modern&&!d.spec.interior)){
      const {x,y,z}=door.spec;
      p.pos.set(x+.5,y+.014,z+4);p.onGround=true;
      walk(g,x+.5,z-1.5);
      assert.ok(Math.abs(p.pos.y-y-1)<.08,id+' '+door.id+' threshold');
    }
    for(const lift of g.elevators){
      for(let i=0;i<lift.floors;i++){
        const q=lift.landing(i);
        p.pos.set(q.x,q.y+.02,q.z);
        assert.ok(lift.pathClear(p,new THREE.Vector3(lift.spec.x,q.y,lift.spec.z+.25)),
          id+' '+lift.spec.name+' '+i);
      }
    }
    for(const stair of w.meta.stairways){
      const {x,y,z,levels}=stair;
      p.pos.set(x-1.14,y+.02,z-.85);p.onGround=true;
      for(let i=0;i<levels;i++){
        walk(g,x+1.3,z-.85);walk(g,x+1.3,z+4.94);walk(g,x+4.3,z+4.94);
        walk(g,x+4.3,z-.85);
        assert.ok(Math.abs(p.pos.y-(y+4*(i+1)))<.05,id+' '+stair.name+' '+i);
      }
    }
    w.dispose();
  }
});
test('wooden leaves cover the door when shut and clear the threshold after swinging open on either axis',()=>{
  const game={scene:new THREE.Scene()};
  for(const axis of ['x','z']){
    const d=new MW.Entities.Door(game,{x:0,z:0,y:0,w:3,h:3,axis});
    assert.ok(d.blocksAt(.5,1.01,.5,.34,1.78));
    d.open=true;d.update(.8);
    assert.ok(!d.blocksAt(.5,1.01,.5,.34,1.78));
    const inLeaf=axis==='x'?[1.1,1.01,1.925]:[1.925,1.01,1.1];
    assert.ok(d.blocksAt(...inLeaf,.15,1.78));
  }
});
test('city roof is connected to an actual stop, walking out of the waiting area cancels a remote call',()=>{
  const g=fixture('beijing'),p=g.player,e=g.elevators.find(l=>l.spec.rooftop);
  const q=e.landing(0);p.pos.set(q.x,q.y+.02,q.z);
  arrive(e,p,e.floors-1);
  assert.ok(Math.abs(g.world.surfaceAt(p.pos.x,p.pos.z)-p.pos.y)<.1);
  p.pos.set(q.x,q.y+.02,q.z);
  assert.ok(e.requestRide(3,p));
  p.pos.x+=4;e.update(.2);p.pos.x=q.x;
  for(let i=0;i<1700;i++)e.update(1/60);
  assert.equal(e.pending,null);
  assert.equal(p.elevatorRide,null);
  assert.equal(e.floor,0);
  g.world.dispose();
});
test('character joints and vehicle parts animate independently, distant meshes cost fewer triangles',()=>{
  const a=MW.Models.character(),b=MW.Models.character();
  a.pose(.65,.7,.3);assert.notEqual(a.knees[0].rotation.x,b.knees[0].rotation.x);
  assert.ok(Math.abs(b.head.rotation.x)<1e-8);
  const triangles=m=>{let n=0;m.traverse(o=>{if(!o.geometry)return;
    const g=o.geometry;g.computeBoundingSphere();assert.ok(Number.isFinite(g.boundingSphere.radius));
    n+=(g.index||g.attributes.position).count/3;
  });return n;};
  for(const type of ['car','apc','boat','train','jet','drone','mech','warship','carrier','aa','tank']){
    const m=MW.Models.vehicle(type);
    const [near,far]=m.group.levels.map(l=>triangles(l.object));
    assert.ok(far>0&&far<near,type+' '+near+' vs '+far);
    MW.Models.disposeOwned(m.group);
  }
  for(const id of ['backpack3','medkit','armor'])assert.ok(triangles(MW.Models.pickup(id))>400);
});
