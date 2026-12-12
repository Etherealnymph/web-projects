import * as T from './vendor/three.module.js';

// From the far bank the threadlike willow shoots are less than one pixel
// wide. Preserve the characteristic drooping silhouette at that distance.
function treeProfile(willow){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const c=canvas.getContext('2d');
  let seed=willow?192:434;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const colors=['#686438','#85824c','#777c41','#989457','#aea168'];
  const stroke=(x,y,u,v,a,b,w,color)=>{
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(u,v,a,b);c.stroke();
  };
  stroke(128,254,117,191,131,125,7.1,'#4a382b');
  for(let j=0;j<21;j++){
    const dir=j%2?1:-1;
    const x=128+dir*(6+random()*85),y=44+Math.abs(128-x)*.47+random()*48;
    stroke(126,181-j*2,131,131,x,y,2.8,'#54412f');
    for(let k=0;k<9;k++){
      const a=x+random()*27-13,b=y-10-random()*34;
      stroke(x,y,x+1,b+3,a,b,1.7,'#584632');
      const u=a+dir*(random()*11-2),v=b+(willow?42+random()*70:0);
      if(willow)stroke(a,b,u,b+14,u,v,1.8,'#736e3c');
      for(let i=0;i<15;i++){
        const t=random();
        c.fillStyle=colors[Math.floor(random()*colors.length)];
        c.beginPath();
        c.ellipse((willow?a+(u-a)*t:u)+(random()-.5)*(willow?7:29),b+(v-b)*t+(random()-.5)*22,
          1.6+random()*2.2,willow?6:3+random()*3,(random()-.5)*(willow?.66:3),0,Math.PI*2);
        c.fill();
      }
    }
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map,alphaTest:.28,side:T.DoubleSide});
}

// Cull complete street sections on the CPU, then pack their visible instances into
// one draw per material and geometry. A small margin prevents edge popping.
export function streetRenderer(scene,source,roof,makeRoof,trees) {
  const plain=new T.MeshLambertMaterial({side:T.DoubleSide});
  const models=new Map(), cells=new Map(), groups=[], simple=new Map();
  const instanceBounds=new T.Sphere();
  const temp=new T.Object3D(), white=new T.Color(0xffffff);
  function proxy(geo) {
    if(simple.has(geo)) return simple.get(geo);
    let low=geo;
    if(geo===roof) low=makeRoof(8,6);
    if(geo.isBufferGeometry && geo.type==='CylinderGeometry'){
      const p=geo.parameters;
      low=new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,5,1,true);
    }
    if(geo.type==='SphereGeometry') low=new T.SphereGeometry(1,7,5);
    if(geo.type==='LatheGeometry'&&geo.parameters.points.length===6) low=new T.CylinderGeometry(.26,.38,.59,6).translate(0,.31,0);
    if(geo.type==='ConeGeometry') low=new T.ConeGeometry(1,1,10);
    simple.set(geo,low);
    return low;
  }
  function bucket(geo,mat){
    if(!models.has(mat)) models.set(mat,new Map());
    const set=models.get(mat);
    if(!set.has(geo)){
      const group={geo,mat,capacity:0,count:0};
      set.set(geo,group);groups.push(group);
    }
    return set.get(geo);
  }
  for(const [material,shapes] of source) for(const [geo,items] of shapes){
    const mat=material.map||material.emissiveIntensity&&material.emissive.getHex()!==0?material:plain;
    const near=bucket(geo,mat), far=bucket(proxy(geo),mat);
    near.capacity+=items.length;
    if(far!==near) far.capacity+=items.length;
    for(const [x,y,z,w,h,d,yaw,tip,lean=0,detailRange=0] of items){
      const ix=Math.floor(x/12),iz=Math.floor(z/12),key=ix*4096+iz;
      if(!cells.has(key)) cells.set(key,{sphere:new T.Sphere(new T.Vector3(ix*12+6,4,iz*12+6),14),items:[]});
      const cell=cells.get(key);
      temp.position.set(x,y,z);temp.rotation.set(lean,yaw,tip);temp.scale.set(w,h,d);temp.updateMatrix();
      const size=Math.max(w,h,d);
      cell.sphere.radius=Math.max(cell.sphere.radius,cell.sphere.center.distanceTo(temp.position)+size*1.25+1);
      // Keep roof silhouettes and load-bearing posts much longer than tiles and railings.
      const thickness=w+h+d-size-Math.min(w,h,d);
      let range=size>4?1450:Math.min(1200,24+size*32+thickness*190);
      if(geo.type==='CylinderGeometry'&&size>1.3&&thickness>.06)range=Math.max(range,210);
      if(geo.type==='SphereGeometry'&&size>.36)range=Math.max(range,174);
      if(geo.type==='PlaneGeometry'&&material.alphaTest)range=155;
      if(geo.type==='ConeGeometry'||geo.type==='LatheGeometry'&&geo.parameters.points.length===5)range=Math.max(range,205);
      // At the opposite bridgehead the stall legs must not disappear
      // before the counter or the umbrella they support.
      if(geo.type==='CylinderGeometry'&&y<1.1&&thickness>=.045&&size>=.56)range=Math.max(range,158);
      if(detailRange)range=Math.min(range,detailRange);
      const color=mat===plain?material.color.clone().multiplyScalar(.95+.065*Math.sin(x*53+z*31+y)):white;
      cell.items.push({near,far,min:0,range:range**2,radius:size*1.26,matrix:temp.matrix.clone(),color});
    }
  }
  // Crossed foliage profiles keep distant tree groups legible in one batch
  // per species. The detailed twig and leaf geometry remains near the viewer.
  const plane=new T.PlaneGeometry(1,1);
  const crowns=[bucket(plane,treeProfile(false)),bucket(plane,treeProfile(true))];
  for(const {x,z,size,willow} of trees){
    const cell=cells.get(Math.floor(x/12)*4096+Math.floor(z/12));
    if(!cell)continue;
    const group=crowns[willow?1:0];
    group.capacity+=2;
    for(const yaw of [x,x+Math.PI/2]){
      temp.position.set(x,3.55*size,z);
      temp.rotation.set(0,yaw,0);
      temp.scale.set((willow?8.15:6.92)*size,7.1*size,1);temp.updateMatrix();
      cell.items.push({near:group,far:group,range:1450**2,min:(willow?41:148)**2,
        radius:size*5.5,matrix:temp.matrix.clone(),color:white});
    }
  }
  for(const group of groups){
    const mesh=group.mesh=new T.InstancedMesh(group.geo,group.mat,group.capacity);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;
    if(group.mat===plain){mesh.setColorAt(0,white);mesh.instanceColor.setUsage(T.DynamicDrawUsage);}
    mesh.visible=false;scene.add(mesh);
  }
  const frustum=new T.Frustum(), projection=new T.Matrix4();
  const previous=new T.Matrix4();
  function refresh(camera){
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    if(projection.equals(previous)) return frustum;
    previous.copy(projection);
    frustum.setFromProjectionMatrix(projection);
    for(const group of groups) group.count=0;
    for(const {sphere,items} of cells.values()){
      if(!frustum.intersectsSphere(sphere)) continue;
      const dist2=camera.position.distanceToSquared(sphere.center);
      const far=dist2>48*48;
      for(const item of items){
        if(dist2>item.range||dist2<item.min) continue;
        if(dist2<140**2){
          instanceBounds.center.setFromMatrixPosition(item.matrix);
          instanceBounds.radius=item.radius;
          if(!frustum.intersectsSphere(instanceBounds))continue;
        }
        const group=far?item.far:item.near;
        const mesh=group.mesh;
        mesh.setMatrixAt(group.count,item.matrix);
        if(mesh.instanceColor) mesh.setColorAt(group.count,item.color);
        group.count++;
      }
    }
    for(const {mesh,count} of groups){
      mesh.visible=count>0;mesh.count=count;
      if(!count) continue;
      for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
        if(!attr) continue;
        attr.clearUpdateRanges();attr.addUpdateRange(0,count*attr.itemSize);attr.needsUpdate=true;
      }
    }
    return frustum;
  }
  return refresh;
}

// The banks share one aerial colour field. Its UVs stay fixed to the ground.
// Paint ruts, gardens and projected static shadows once, outside the render loop.
export function bankSurface(bank,lots,trees,solids,seed) {
  const surface=document.createElement('canvas');
  surface.width=1280;surface.height=4096;
  const ctx=surface.getContext('2d');
  const sx=surface.width/360,sz=surface.height/1120;
  ctx.setTransform(sx,0,0,sz,180*sx,560*sz);
  ctx.fillStyle='#af996d';ctx.fillRect(-180,-560,360,1120);
  function ellipse(x,z,rx,rz,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,z,rx,rz,0,0,2*Math.PI);ctx.fill();
  }
  for(let i=0;i<11500;i++){
    const x=seed()*360-180,z=seed()*1120-560;
    ellipse(x,z,.35+seed()*6,.3+seed()*10,seed()<.5?'#64513212':'#cbd19316');
  }
  for(const side of [-1,1]){
    for(let row=0;row<7;row++){
      for(let z=-550;z<550;){
        const dz=18+seed()*47;
        const x=side*(66+row*17)+Math.sin(z*.02)*3;
        if(z>338||Math.abs(x)>149||(z>236&&side<0&&Math.abs(x)>102)){
          ctx.fillStyle=['#807e4f','#8d8854','#999159','#bb9f69','#9d9a62'][Math.floor(seed()*5)];
          ctx.fillRect(x,z,16,dz-.8);
          ctx.fillStyle='#50492f38';
          for(let i=0;i<20;i++)ctx.fillRect(x+.8*i,z,.19,dz-.8);
        }
        z+=dz;
      }
    }
    function trail(offset,width,color,start=-560,end=560){
      ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;
      for(let z=start;z<=end;z+=1){
        const x=bank(side,z,offset)+Math.sin(z*.27)*.14+Math.cos(z*.07)*.20;
        ctx.lineTo(x,z);
      }
      ctx.stroke();
    }
    trail(.55,1.75,'#756646');trail(2.5,2.6,'#87815085');
    for(const offset of side===1?[5.9,24]:[5.9]){
      const end=offset===24?-160:560;
      trail(offset,offset===24?11:7,'#c3ab7d',-560,end);
      for(const i of [-1,1]){
        trail(offset+i*1.02,.24,'#8d734e96',-560,end);
        trail(offset+i*1.19,.15,'#f5d69b80',-560,end);
      }
    }
    for(let i=0;i<5200;i++){
      const z=seed()*1120-560;
      ellipse(bank(side,z,seed()*45),z,.09+seed()*.34,.18+seed()*.41,'#49392330');
    }
  }
  ctx.fillStyle='#c6ad81';ctx.fillRect(-62,-5,129,10);
  for(const lot of lots){
    const {x,z,w,d,yaw,h}=lot;
    ctx.save();ctx.translate(x+h*.68,z-h*.29);ctx.rotate(-yaw);
    ctx.fillStyle='#37291967';ctx.fillRect(-w*.62,-d*.57,w*1.24,d*1.14);
    ctx.restore();
    ctx.save();ctx.translate(x,z);ctx.rotate(-yaw);
    ctx.fillStyle='#362a1c5c';ctx.fillRect(-w*.51,-d*.53,w*1.02,d*1.06);
    ctx.restore();
  }
  for(const s of solids) if(s.w>1&&s.d>1&&s.h>4&&Math.abs(s.z+286)<10){
    ctx.fillStyle='#35282060';ctx.fillRect(s.x-s.w/2+2,s.z-s.d/2-1,s.w,s.d);
  }
  for(const {x,z,size} of trees) {
    ctx.strokeStyle='#32271766';ctx.lineWidth=.34*size;
    ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x+3.5*size,z-1.4*size);ctx.stroke();
    for(let i=0;i<24;i++) ellipse(x+(seed()*5+1.1)*size,z+(seed()*4-3.5)*size,seed()*size,seed()*size,'#2c271d36');
  }
  const map=new T.CanvasTexture(surface);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;map.wrapS=map.wrapT=T.MirroredRepeatWrapping;
  return map;
}
