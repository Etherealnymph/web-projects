(function () {
  'use strict';
  const MW=window.MW, T=THREE;
  const {size,step,half}=MW.coastGrid;
  const {clamp}=MW;

  function terrain(scene,coast,mat) {
    const d=coast.data, tiles=[];
    // Discard submerged faces and retain a single row of triangles below the surf.
    for(let j=0;j<size;j+=72) for(let i=0;i<size;i+=72) {
      const positions=[], normals=[], indices=[], map=new Map();
      function vertex(k) {
        if (map.has(k)) return map.get(k);
        const idx=positions.length/3;
        map.set(k,idx);
        positions.push((k%size)*step-half,d[k],Math.floor(k/size)*step-half);
        const x=d[k-1]-d[k+1],z=d[k-size]-d[k+size],len=Math.hypot(x,2*step,z);
        normals.push(x/len,2*step/len,z/len);
        return idx;
      }
      for(let y=Math.max(j,1);y<Math.min(j+72,size-2);y++)
        for(let x=Math.max(i,1);x<Math.min(i+72,size-2);x++) {
          const k=y*size+x;
          if(Math.max(d[k],d[k+1],d[k+size],d[k+size+1]) < -1)continue;
          const a=vertex(k),b=vertex(k+1),c=vertex(k+size),e=vertex(k+size+1);
          indices.push(a,c,b,b,c,e);
        }
      if(!indices.length)continue;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
      const detailed=indices.length;
      // Coarse triangles share the full boundary strip, so adjacent LODs meet.
      for(let y=Math.max(j,1);y<Math.min(j+72,size-2);y+=2)
        for(let x=Math.max(i,1);x<Math.min(i+72,size-2);x+=2) {
          const k=y*size+x;
          if(!map.has(k+size+1))continue;
          if(x<=i || y<=j || x>=i+70 || y>=j+70 || x>=size-4 || y>=size-4) {
            for(const t of [k,k+1,k+size,k+size+1]){
              if(map.has(t)&&map.has(t+1)&&map.has(t+size)&&map.has(t+size+1))
                indices.push(map.get(t),map.get(t+size),map.get(t+1),map.get(t+1),map.get(t+size),map.get(t+size+1));
            }
          }else if([k,k+2,k+size*2,k+size*2+2].every(v=>map.has(v))){
            const a=map.get(k),b=map.get(k+2),c=map.get(k+size*2),e=map.get(k+size*2+2);
            indices.push(a,c,b,b,c,e);
          }else {
            for(const t of [k,k+1,k+size,k+size+1])if(map.has(t)&&map.has(t+1)&&map.has(t+size)&&map.has(t+size+1))
              indices.push(map.get(t),map.get(t+size),map.get(t+1),map.get(t+1),map.get(t+size),map.get(t+size+1));
          }
        }
      g.setIndex(indices);g.computeBoundingSphere();
      const mesh=new T.Mesh(g,mat);
      scene.add(mesh);tiles.push({g,detailed,far:indices.length-detailed});
    }
    return tiles;
  }

  function mountainRange(scene,coast) {
    const n=480,m=24,p=[],c=[],idx=[];
    const color=new T.Color(),light=new T.Color(0xe9f9ff),base=new T.Color(0x4a6997);
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++) {
      const theta=i/n*2*Math.PI, t=j/m, r=1440+t*1540, x=Math.cos(theta)*r,z=Math.sin(theta)*r;
      const ridge=MW.fbm(coast.noise,x/450,z/450,5,.58);
      const snow=coast.noise(x/90,z/90);
      const y=-32+(185+ridge*680)*Math.sin(Math.PI*t)**1.35*(.8+.27*snow);
      p.push(x,y,z);
      color.copy(base).lerp(light,clamp((y+snow*110-493)/100,0,1));
      c.push(color.r,color.g,color.b);
      const k=j*(n+1)+i;
      if(j&&i)idx.push(k,k-1,k-n-1,k-n-1,k-1,k-n-2);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.setIndex(idx);g.computeVertexNormals();
    scene.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  }

  function village(b,x,y,z,scale) {
    const h=scale,w=scale*1.6;
    b.box(0xffeccb,x,y,z,w,2*h,h*1.2);
    for(const s of [-1,1]){
      const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),s*.52);
      b.box(0xc65328,x,y+h*1.15,z+s*.33*h,w*1.16,h*.09,h*.82,rot);
      for(let i=-1;i<=1;i++)b.box(0x194158,x+i*h*.49,y+h*.58,z+s*.604*h,h*.23,h*.32,.1);
    }
  }

  function harbor(scene,coast){
    const b=new MW.Batch(), red=0xdb3922, white=0xfff4db, iron=0x263a4f;
    for(const [x,z,h] of coast.towers){
      const r=h*.15;
      for(let j=0;j<5;j++) b.pillar(j%2?white:red,x,29+j*h*.148,z,r*(1-j*.07),h*.148,1-.07/(1-j*.07),28);
      b.pillar(iron,x,29+.74*h,z,r,.045*h,1,32);
      b.pillar(0xffca38,x,29+.785*h,z,r*.55,.13*h,1,20);
      for(let j=0;j<12;j++){
        const u=Math.sin(j*Math.PI/6),v=Math.cos(j*Math.PI/6);
        b.pillar(iron,x+u*r*.58,29+.785*h,z+v*r*.58,.085,.13*h);
        b.pillar(white,x+u*r*.92,29+.785*h,z+v*r*.92,.055,.04*h);
      }
      b.pillar(red,x,29+.915*h,z,r*.81,h*.085,0,24);
      village(b,x+7,29,z-2,4.2);
      for(let j=0;j<22;j++){
        const dx=x+Math.sin(j*1.71)*(19+j*2),dz=z+Math.cos(j*1.71)*(19+j*2);
        const y=coast.height(dx,dz);
        if(y>1 && y<23) {
          village(b,dx,y,dz,3+j%4);
          coast.addObstacle(dx,dz,y+(3+j%4)*1.5,3+j%4);
        }
      }
    }
    const rng=MW.rng(613);
    for(let i=0;i<72;i++){
      const x=(rng()-.5)*1720,z=(rng()-.5)*1580;
      if(coast.height(x,z)>-10)continue;
      const h=5+6*rng();
      b.oval(white,x,.35,z,1.5,.93,4.4,10);
      b.pillar(iron,x,0,z,.09,h,1,6);
      for(const s of [-1,1]){
        const g=new T.BufferGeometry();
        const p=[0,1,s*.22, 0,1,s*3.45, 0,h*(s>0?.7:1),s*.22];
        g.setAttribute('position',new T.Float32BufferAttribute(p.concat([...p.slice(6),...p.slice(3,6),...p.slice(0,3)]),3));
        g.computeVertexNormals();
        b.add(g,s>0 && i%3===1 ? red:white,x,0,z);
      }
    }
    scene.add(b.build());
  }

  function forests(scene,coast) {
    const rng=MW.rng(77), groups=new Map();
    for(let i=0;i<75500;i++){
      const x=(rng()-.5)*2100,z=(rng()-.5)*2100,y=coast.height(x,z);
      if(y<3 || y>136 || Math.abs(y-coast.height(x+3,z+1))>2.5 ||
        coast.towers.some(([tx,tz])=>(x-tx)**2+(z-tz)**2<190))continue;
      const k=Math.floor(x/360)+','+Math.floor(z/360);
      if(!groups.has(k))groups.set(k,[]);
      const h=3.4+rng()*9;
      groups.get(k).push([x,y,z,h,rng()]);
      coast.addObstacle(x,z,y+h,Math.max(1,h*.16));
    }
    const forest=[];
    const mat=new T.MeshLambertMaterial({vertexColors:true});
    for(const group of groups.values()){
      const b=new MW.Batch();
      const ends=[0];
      for(const [x,y,z,h,f] of group) {
        b.pillar(f<.5?0x155139:0x205132,x,y-.85,z,h*.258,h*.94,.015,6);
        if(f>.23)b.pillar(f<.5?0x26704c:0x4b7736,x,y+.34*h,z,h*.188,h*.66,.01,6);
        ends.push(b.idx.length);
      }
      const mesh=b.build(mat);
      mesh.userData.ends=ends;
      mesh.userData.trees=group.length;
      scene.add(mesh); forest.push(mesh);
    }
    return forest;
  }

  function buildIslands(scene,coast) {
    const mat=MW.Air.materials(coast);
    const sky=new T.Mesh(new T.SphereGeometry(4620,32,18),mat.sky);
    sky.renderOrder=-10;sky.frustumCulled=false;
    scene.add(sky);
    const ocean=new T.Mesh(new T.PlaneGeometry(6400,6400).rotateX(-Math.PI/2),mat.ocean);
    ocean.renderOrder=2;
    scene.add(ocean);
    const tiles=terrain(scene,coast,mat.land);
    mountainRange(scene,coast);
    harbor(scene,coast);
    const forest=forests(scene,coast);
    const light=new T.HemisphereLight(0xfffaff,0x93bcdc,.74);
    const sun=new T.DirectionalLight(0xffebc7,1.14);
    sun.position.copy(mat.uniforms.sun.value);
    scene.add(light,sun);
    scene.fog=new T.FogExp2(0xc8e8ff,.00056);
    return {sky,tiles,forest,uniforms:mat.uniforms,sun,light};
  }
  MW.buildIslands=buildIslands;
})();
