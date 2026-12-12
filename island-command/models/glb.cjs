// Minimal glTF 2.0 binary writer for this collection. No network or external packages.
const G = require('./vendor/three.min.js');
const {Buffer} = require('node:buffer');
const align=n=>(4-n%4)%4;
function encode(root,asset,pose){
  const json={
    asset:{version:'2.0',generator:'Island Command · models/glb.cjs'},
    scene:0,scenes:[{name:asset.name,nodes:[0]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[],
    extras:{category:asset.category,key:asset.id,side:asset.side}
  };
  const cache=new Map(),mats=new Map(),chunks=[],channels=[],samplers=[];
  let bytes=0;
  function data(array,width,opts={}){
    const view={buffer:0,byteOffset:bytes,byteLength:array.byteLength};
    if(opts.target)view.target=opts.target;
    const viewId=json.bufferViews.push(view)-1;
    const body=Buffer.from(array.buffer,array.byteOffset,array.byteLength);
    const pad=align(body.length);chunks.push(body,Buffer.alloc(pad));bytes+=body.length+pad;
    let componentType=5126;
    if(array instanceof Uint32Array)componentType=5125;
    if(array instanceof Uint16Array)componentType=5123;
    if(array instanceof Uint8Array)componentType=5121;
    const a={bufferView:viewId,componentType,type:['','SCALAR','VEC2','VEC3','VEC4'][width],count:array.length/width};
    if(opts.normalized)a.normalized=true;
    if(opts.min){a.min=opts.min;a.max=opts.max;}
    return json.accessors.push(a)-1;
  }
  function material(m){
    const color=m.color||new G.Color(0x267793);
    const id=[color.getHex(),m.side,m.roughness,m.metalness].join('-');
    if(!mats.has(id)){
      mats.set(id,json.materials.push({name:'Surface_'+mats.size,
        pbrMetallicRoughness:{baseColorFactor:[...color.toArray(),1],roughnessFactor:m.roughness??.75,metallicFactor:m.metalness??.08},
        doubleSided:m.side===G.DoubleSide})-1);
    }
    return mats.get(id);
  }
  function geometry(o){
    const g=o.geometry,m=material(o.material),key=g.uuid+'-'+m;
    if(cache.has(key))return cache.get(key);
    g.computeBoundingBox();
    const {position:p,normal:n,color:c}=g.attributes;
    const attributes={POSITION:data(p.array,3,{target:34962,min:g.boundingBox.min.toArray(),max:g.boundingBox.max.toArray()})};
    if(n){
      const f=new Float32Array(n.array);
      for(let i=0;i<f.length;i+=3){
        const length=Math.hypot(f[i],f[i+1],f[i+2]);
        if(length<1e-8){f[i]=0;f[i+1]=1;f[i+2]=0;}
        else{f[i]/=length;f[i+1]/=length;f[i+2]/=length;}
      }
      attributes.NORMAL=data(f,3,{target:34962});
    }
    // glTF vertex attribute elements must start on four-byte boundaries.
    if(c){
      const rgba=new Uint8Array(4*c.count);
      for(let j=0;j<c.count;j++){
        for(let k=0;k<3;k++)rgba[4*j+k]=Math.round(255*Math.min(1,Math.max(0,c.array[j*3+k])));
        rgba[4*j+3]=255;
      }
      attributes.COLOR_0=data(rgba,4,{normalized:true,target:34962});
    }
    const prim={attributes,material:m};
    if(g.index)prim.indices=data(g.index.array,1,{target:34963});
    const id=json.meshes.push({name:o.name||'Mesh_'+cache.size,primitives:[prim]})-1;
    cache.set(key,id);return id;
  }
  let timeline=-1;
  function motion(meta,node){
    if(!(meta.rotor||meta.joint))return;
    const samples=33,duration=.8;
    if(timeline===-1)timeline=data(Float32Array.from({length:samples},(_,i)=>Math.fround(i/(samples-1)*duration)),1,
        {min:[0],max:[Math.fround(duration)]});
    const output=new Float32Array(samples*4),axis=meta.rotor?new G.Vector3(0,1,0):new G.Vector3(1,0,0);
    for(let i=0;i<samples;i++){
      const phase=i/(samples-1)*Math.PI*2;
      const angle=meta.rotor?phase*3:pose(meta.joint,phase,1);
      new G.Quaternion().setFromAxisAngle(axis,angle).toArray(output,i*4);
    }
    const sampler=samplers.push({input:timeline,output:data(output,4),interpolation:'LINEAR'})-1;
    channels.push({sampler,target:{node,path:'rotation'}});
  }
  function node(o){
    const item={name:o.name||('Part_'+json.nodes.length),translation:o.position.toArray(),
      rotation:o.quaternion.clone().normalize().toArray(),scale:o.scale.toArray()};
    const id=json.nodes.push(item)-1;
    const children=[];
    if(o.isInstancedMesh){
      const mat=new G.Matrix4(),pos=new G.Vector3(),rot=new G.Quaternion(),scale=new G.Vector3();
      const mesh=geometry(o);
      for(let j=0;j<o.count;j++){
        o.getMatrixAt(j,mat);mat.decompose(pos,rot,scale);
        children.push(json.nodes.push({mesh,name:item.name+'_'+j,translation:pos.toArray(),rotation:rot.normalize().toArray(),scale:scale.toArray()})-1);
      }
    }else if(o.isMesh)item.mesh=geometry(o);
    motion(o.userData,id);
    for(const c of o.children)if(c.visible)children.push(node(c));
    if(children.length)item.children=children;
    return id;
  }
  node(root);
  if(channels.length)json.animations=[{name:channels.some(c=>json.nodes[c.target.node].name.startsWith('Hip'))?'March':'Rotors',channels,samplers}];
  json.buffers.push({byteLength:bytes});
  const txt=Buffer.from(JSON.stringify(json),'utf8'),tail=Buffer.alloc(align(txt.length),32);
  const meta=Buffer.alloc(20),bin=Buffer.alloc(8),length=28+txt.length+tail.length+bytes;
  meta.write('glTF');meta.writeUInt32LE(2,4);meta.writeUInt32LE(length,8);meta.writeUInt32LE(txt.length+tail.length,12);meta.write('JSON',16);
  bin.writeUInt32LE(bytes,0);bin.write('BIN\0',4);
  return {buffer:Buffer.concat([meta,txt,tail,bin,...chunks]),animated:!!channels.length,nodes:json.nodes.length};
}
module.exports=encode;

