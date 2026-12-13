const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
global.window=global;
global.innerWidth=1440;global.innerHeight=900;
global.THREE=require('../vendor/three.min.js');
THREE.ColorManagement.enabled=true;
global.MW={};
for(const name of ['util','luo-river','luo'])require('../js/'+name);
const {frames,closest,width,height}=MW.luoScroll;
test('the packaged handscroll is the full, unmodified supplied PNG',()=>{
  const data=fs.readFileSync(path.join(__dirname,'../assets/luoshen.png'));
  assert.equal(data.readUInt32BE(16),width);
  assert.equal(data.readUInt32BE(20),height);
  assert.equal(crypto.createHash('sha256').update(data).digest('hex'),
    'fafe1b01c864ae388fd1226ddcd1505be8bd12fe13c992cc82144727a854aace');
});
test('twelve verse stops cover the whole handscroll from right to left',()=>{
  assert.equal(frames.length,12);
  assert.equal(new Set(frames.map(f=>f.line)).size,12);
  for(const [i,f]of frames.entries()){
    assert.ok(f.x>0&&f.x<width&&(!i||f.x<frames[i-1].x));
    assert.equal(closest(f.x),i);
    assert.equal(f.line.replace('。','').split('，').length,2);
  }
  const seen=new Set();
  for(let x=width;x>=0;x--)seen.add(closest(x));
  assert.deepEqual([...seen],frames.map((_,i)=>i));
  assert.match(frames[closest(1660)].line,/六龙/);
  assert.match(frames[closest(1060)].line,/浮长川/);
  assert.match(frames[closest(772)].line,/不寐/);
});
test('river route, independent 3D geometry, reflection pass and disposal',()=>{
  const draws=[],renderer={
    shadowMap:{enabled:true},target:null,
    getDrawingBufferSize:v=>v.set(1440,900),
    setRenderTarget(rt){this.target=rt;},getRenderTarget(){return this.target;},
    render(scene,cam){draws.push([this.target,cam.position.y]);}
  };
  const river=new MW.LuoRiver({renderer,settings:{graphics:'high'}},frames);
  assert.ok(river.counts.people>=50&&river.counts.trees>=100);
  assert.ok(river.scene.children.filter(o=>o.castShadow&&o.isMesh).length>10);
  assert.ok(MW.LuoRiver.bankHeight(4510*MW.LuoRiver.unit,-4)>.2);
  let u=width,z=4;
  const seen=new Set();
  for(let i=0;i<600;i++){
    [u,z]=river.travel(u,z,-.47,0);seen.add(closest(u));
    assert.equal(z,4);assert.equal(MW.LuoRiver.bankHeight(u*MW.LuoRiver.unit,z),0);
  }
  assert.equal(seen.size,12);assert.equal(u,0);
  const [shipX,shipZ]=river.travel(1063,3,0,-6);
  assert.ok(shipZ>-2&&Math.abs(shipX-1063)<1);
  const view={x:1644,z:4,distance:1,lift:0,aim:0,collected:new Set()};
  river.draw(view,.016);
  assert.equal(draws[0][0],river.rt);assert.ok(draws[0][1]<0);
  assert.equal(draws[1][0],null);assert.ok(draws[1][1]>0);
  assert.equal(river.water.visible,true);
  const scarf=river.scarves[0].geometry.attributes.position;
  const end=scarf.getY(64);
  view.x=1642;river.draw(view,.067);
  assert.notEqual(scarf.getY(64),end);
  let freed=false;river.rt.addEventListener('dispose',()=>freed=true);
  river.dispose();assert.ok(freed);assert.equal(river.scene.children.length,0);
});
test('preferences and collected stamps do not write into existing world saves',()=>{
  const files=new Map(),controller=Object.create(MW.LuoWorld.prototype);
  global.localStorage={setItem:(k,v)=>files.set(k,v),getItem:k=>files.get(k)??null};
  controller.collected=new Set([1,5,8]);controller.x=1644;controller.sound=false;
  controller.save();
  assert.deepEqual([...files.keys()],['mw_luoshen-scroll-v1']);
  assert.deepEqual(MW.store.get('luoshen-scroll-v1'),{x:1644,stamps:[1,5,8],sound:false});
  delete global.localStorage;
});
