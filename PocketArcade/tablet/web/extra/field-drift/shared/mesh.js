/* Small geometry helpers. Repeated details share buffers and materials. */
'use strict';
window.Art=(()=>{
  const {T,V,tau,rnd,color,scene}=Space;
  if(!T)return {};
  const materials=new Map(),geometries=new Map();
  function geometry(k,fn){
    let geo=geometries.get(k);
    if(!geo){geo=fn();geometries.set(k,geo)}
    return geo;
  }
  function mat(c='#fff',metal=.2,rough=.45,glow=0){
    const key=c+':'+metal+':'+rough+':'+glow;
    if(!materials.has(key))materials.set(key,metal<0?new T.MeshBasicMaterial({color:c}):
      new T.MeshStandardMaterial({color:c,metalness:metal,roughness:rough,emissive:c,emissiveIntensity:glow}));
    return materials.get(key);
  }
  const unlit=c=>mat(c,-1);
  const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g};
  const add=(p,geo,m,x=0,y=0,z=0)=>{
    const node=new T.Mesh(geo,m?.isMaterial?m:mat(m));
    node.position.set(x,y,z);p.add(node);return node;
  };
  const box=(p,w,h,d,m,x,y,z)=>{
    const node=add(p,geometry('cube',()=>new T.BoxGeometry()),m,x,y,z);node.scale.set(w,h,d);return node;
  };
  const sphere=(p,r,m,x,y,z,n=24)=>{
    const node=add(p,geometry('sphere'+n,()=>new T.SphereGeometry(1,n,n*.66)),m,x,y,z);node.scale.setScalar(r);return node;
  };
  const cylinder=(p,r,h,m,x,y,z,n=32,top=1)=>{
    const node=add(p,geometry('cyl'+n+'-'+top,()=>new T.CylinderGeometry(top,1,1,n)),m,x,y,z);
    node.scale.set(r,h,r);return node;
  };
  const ring=(p,r,t,m,x=0,y=0,z=0,start=0,length=tau,n=80)=>{
    const geo=geometry('ring'+[r,t,n,length].join(':'),()=>new T.TorusGeometry(r,t,7,n,length));
    const a=add(p,geo,m,x,y,z);a.rotation.z=start;return a;
  };
  function rounded(p,w,h,d,r,m,x=0,y=0,z=0){
    r=Math.min(w*.475,h*.475,d*.475,r);
    const geo=geometry('bevel'+[w,h,d,r].join(':'),()=>{
      const shape=new T.Shape(),a=w*.5-r,b=d*.5-r;
      shape.moveTo(-a,-b);shape.lineTo(a,-b);shape.lineTo(a,b);shape.lineTo(-a,b);shape.closePath();
      const g=new T.ExtrudeGeometry(shape,{depth:h-r*2,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:r,bevelThickness:r,curveSegments:3});
      return g.center().rotateX(-Math.PI*.5);
    });
    return add(p,geo,m,x,y,z);
  }
  function tube(p,points,r,m,n=7){
    const curve=new T.CatmullRomCurve3(points.map(v=>v.isVector3?v:V(...v)));
    return add(p,new T.TubeGeometry(curve,Math.min(190,Math.max(12,points.length*3)),r,n,false),m);
  }
  function line(p,points,c,opacity=1,loop=false){
    const geometry=new T.BufferGeometry().setFromPoints(points.map(a=>a.isVector3?a:V(...a)));
    const s=new (loop?T.LineLoop:T.Line)(geometry,new T.LineBasicMaterial({color:c,transparent:opacity<1,opacity,depthWrite:opacity===1}));
    p.add(s);return s;
  }
  function canvasTex(w,h,draw){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d');draw(g,w,h);
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
  }
  const glowTex=canvasTex(128,128,(g,w,h)=>{
    const f=g.createRadialGradient(64,64,0,64,64,64);
    for(const [s,a] of [[0,.98],[.08,.76],[.18,.46],[.34,.24],[.56,.105],[.8,.025],[1,0]])f.addColorStop(s,'rgba(255,255,255,'+a+')');
    g.fillStyle=f;g.fillRect(0,0,w,h);
  });
  function sprite(p,tex,c,w,h,x=0,y=0,z=0,alpha=1,add=false){
    const m=new T.SpriteMaterial({map:tex,color:c,opacity:alpha,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending});
    const s=new T.Sprite(m);s.position.set(x,y,z);s.scale.set(w,h,1);p.add(s);return s;
  }
  const glow=(p,c,size,x=0,y=0,z=0,a=1)=>sprite(p,glowTex,c,size,size,x,y,z,a,true);
  function instance(p,geo,m,count,setup){
    const a=new T.InstancedMesh(geo,m,count),dummy=new T.Object3D();
    for(let i=0;i<count;i++){
      dummy.position.set(0,0,0);dummy.quaternion.identity();dummy.scale.set(1,1,1);
      const colorHex=setup(dummy,i);
      dummy.updateMatrix();a.setMatrixAt(i,dummy.matrix);
      if(typeof colorHex==='number'||typeof colorHex==='string'||colorHex?.isColor)a.setColorAt(i,color(colorHex));
    }
    p.add(a);return a;
  }
  // Flatten batches of immutable geometry, keeping scripts' animated meshes separate.
  function batch(parent){
    const batches=new Map(),remove=[];
    parent.updateWorldMatrix(true,true);
    const inv=parent.matrixWorld.clone().invert();
    parent.traverse(o=>{
      if(!o.isMesh||o.isInstancedMesh||o.material?.transparent||o.material?.isShaderMaterial||!o.visible||o.children.length)return;
      const k=o.geometry.uuid+':'+o.material.uuid;
      if(!batches.has(k))batches.set(k,[]);
      batches.get(k).push(o);
    });
    for(const a of batches.values()){
      if(a.length<2)continue;
      const inst=new T.InstancedMesh(a[0].geometry,a[0].material,a.length);
      for(let j=0;j<a.length;j++){inst.setMatrixAt(j,a[j].matrixWorld.clone().premultiply(inv));remove.push(a[j])}
      parent.add(inst);
    }
    remove.forEach(o=>o.removeFromParent());
  }
  function cleanup(root){
    root.traverse(o=>{
      if(o.isInstancedMesh)o.dispose?.();
      if(o.geometry&&!o.isSprite&&![...geometries.values()].includes(o.geometry))o.geometry.dispose();
      if(o.material&&![...materials.values()].includes(o.material)){
        if(o.material.map&&o.material.map!==glowTex)o.material.map.dispose();
        o.material.dispose();
      }
    });
    root.removeFromParent();
  }
  function lights(warm=false){
    scene.add(new T.HemisphereLight(warm?0xfff8ee:0xc9e5ff,0x394364,1.28));
    for(const [c,x,y,z,power] of [[0xfff4dd,6,11,7,2.15],[0x68d7ff,-9,4,-7,1.7],[warm?0xffb26a:0xa2a6ff,1,3,-8,1.05]]){
      const k=new T.DirectionalLight(c,power);k.position.set(x,y,z);scene.add(k);
    }
  }
  function probe(parent,isBoard){
    const body=group(parent),craft=group(body);
    const hull=mat('#d9e5f1',.61,.25),carbon=mat('#193355',.74,.28),trim=mat('#ff974f',.46,.27),pulse=unlit(isBoard?'#5afae0':'#79f1ff');
    const ship=group(craft);ship.rotation.x=-Math.PI/2;
    cylinder(ship,.215,.79,carbon,0,0,0,8,.36);
    cylinder(ship,.187,.68,hull,0,.12,0,8,.28);
    cylinder(ship,.063,.23,trim,0,.56,0,8,.12);
    const canopy=sphere(ship,.12,mat('#197da1',.68,.18,.16),0,.13,.091,16);
    canopy.scale.set(.106,.208,.095);
    for(const i of [-1,1]){
      const wing=group(craft,i*.28,0,.13);wing.rotation.y=-i*.48;wing.rotation.z=i*.22;
      box(wing,.43,.07,.325,hull);box(wing,.34,.075,.063,trim,0,0,-.13);
      const exhaust=group(craft,i*.36,-.014,.23);exhaust.rotation.x=Math.PI/2;
      cylinder(exhaust,.088,.445,carbon,0,0,0,12);cylinder(exhaust,.091,.146,hull,0,-.07,0,12);
      cylinder(exhaust,.079,.048,pulse,0,.239,0,12);glow(craft,'#31dfff',.56,i*.36,-.015,.48,.85);
      box(craft,.047,.245,.215,trim,i*.17,.10,.31).rotation.z=-i*.29;
    }
    cylinder(ship,.14,.045,pulse,0,-.396,0,12);
    glow(craft,'#2fb9ff',.88,0,0,.51,.8);
    const halo=group(body);halo.rotation.x=Math.PI/2;halo.position.y=-.185;
    for(let i=0;i<3;i++)ring(halo,.59,.009,pulse,0,0,0,i*tau/3,1.42,32);
    batch(ship);return {body,craft,halo};
  }
  return {geometry,mat,unlit,group,add,box,sphere,cylinder,ring,rounded,tube,line,canvasTex,sprite,glow,glowTex,instance,batch,cleanup,lights,probe};
})();
