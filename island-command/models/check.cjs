// Check each self-contained GLB, without executing model generation code.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {items,count}=require('./manifest.json');
const files=new Set(),ids=new Set();
const types={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
const widths={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
let animated=0,primitives=0;
for(const a of items){
  const file=path.resolve(__dirname,a.file);
  assert(file.startsWith(__dirname+path.sep)&&file.endsWith('.glb'));
  assert(!files.has(file)&&!ids.has(a.id),a.id);
  ids.add(a.id);files.add(file);
  const b=fs.readFileSync(file);
  assert.equal(crypto.createHash('sha256').update(b).digest('hex'),a.sha256,a.file);
  assert.equal(b.length,a.bytes);
  assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);
  assert.equal(b.readUInt32LE(8),b.length);
  const end=20+b.readUInt32LE(12),offset=end+8;
  assert.equal(b.toString('ascii',16,20),'JSON');
  const j=JSON.parse(b.toString('utf8',20,end));
  assert.equal(b.toString('ascii',end+4,offset),'BIN\0');assert.equal(b.readUInt32LE(end),b.length-offset);
  assert.equal(j.asset.version,'2.0');assert.equal(j.buffers.length,1);assert(!j.buffers[0].uri);
  assert.equal(j.buffers[0].byteLength,b.length-offset);
  assert(!j.images&&!j.textures);assert.equal(j.nodes.length,a.nodes);assert(j.meshes.length>0);
  const data=j.accessors.map(acc=>{
    const view=j.bufferViews[acc.bufferView],Type=types[acc.componentType];
    assert(view&&Type&&widths[acc.type]&&acc.count>0);
    assert.equal(view.buffer,0);assert.equal(view.byteOffset%4,0);
    assert(view.byteOffset+view.byteLength<=j.buffers[0].byteLength);
    assert.equal(view.byteLength,Type.BYTES_PER_ELEMENT*widths[acc.type]*acc.count);
    const values=new Type(b.buffer,b.byteOffset+offset+view.byteOffset,widths[acc.type]*acc.count);
    if(Type===Float32Array)assert(values.every(Number.isFinite),a.file);
    return values;
  });
  for(const m of j.meshes)for(const p of m.primitives){
    primitives++;
    const {POSITION:v,NORMAL:n,COLOR_0:c}=p.attributes;
    const vc=j.accessors[v].count;
    assert(j.materials[p.material]);assert.equal(j.accessors[n].count,vc);
    assert(j.accessors[v].min.every(Number.isFinite)&&j.accessors[v].max.every(Number.isFinite));
    if(c!=null){assert.equal(j.accessors[c].count,vc);assert.equal(j.accessors[c].type,'VEC4');}
    if(p.indices!=null){
      assert.equal(data[p.indices].length%3,0);assert(data[p.indices].every(i=>i<vc));
    }else assert.equal(vc%3,0);
    const norm=data[n];for(let k=0;k<norm.length;k+=3)assert(Math.abs(Math.hypot(norm[k],norm[k+1],norm[k+2])-1)<.0001);
  }
  const visited=new Set();
  function visit(id){
    assert(!visited.has(id));visited.add(id);
    const n=j.nodes[id];assert(n&&n.scale.every(Number.isFinite)&&n.translation.every(Number.isFinite));
    assert(Math.abs(Math.hypot(...n.rotation)-1)<.0001);
    if(n.mesh!=null)assert(j.meshes[n.mesh]);
    for(const c of n.children||[])visit(c);
  }
  j.scenes[j.scene].nodes.forEach(visit);assert.equal(visited.size,j.nodes.length);
  assert.equal(!!j.animations?.length,a.animated);
  if(a.animated)animated++;
  for(const anim of j.animations||[])for(const c of anim.channels){
    assert(j.nodes[c.target.node]);const s=anim.samplers[c.sampler];
    const t=data[s.input],rot=data[s.output];assert(t.every((x,i)=>i===0||x>t[i-1]));
    assert.equal(rot.length,t.length*4);
    for(let i=0;i<t.length;i++)assert(Math.abs(Math.hypot(...rot.slice(4*i,4*i+4))-1)<.0001);
  }
}
assert.equal(count,files.size);
console.log('Verified '+files.size+' GLBs, '+primitives+' mesh primitives, '+animated+' animated files.');

