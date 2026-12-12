(function(T,G) {
  'use strict';
  const {sin,cos,PI,max,min,abs}=Math;
  const {shared,landVertex,landFragment}=T.shaders;
  const V=G.Vector3, noise=T.gridNoise(815);
  const vert=`
    attribute vec3 color;
    varying vec3 albedo,world,n;
    void main() {
      vec4 p=vec4(position,1.);
      vec3 N=normal;
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
        N=mat3(instanceMatrix)*N;
      #endif
      albedo=color;
      n=normalize(mat3(modelMatrix)*N);
      world=(modelMatrix*p).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`;
  const frag=shared+`
    varying vec3 albedo,world,n;
    void main() {
      if(world.y<-.15) discard;
      vec3 normal=normalize(n);
      float light=max(dot(normal,sun),0.);
      vec3 v=world-cameraPosition;
      vec3 col=albedo*(vec3(.57,.65,.75)*(.84+.21*normal.y)+glow*(.92*light+.14));
      col+=vec3(.02,.035,.04);
      col*=.63+.37*smoothstep(-.4,2.,world.y);
      gl_FragColor=vec4(fogged(col,normalize(v),length(v)),1.);
    }`;
  // Merge the small, static elements of each landmark into a single draw.
  class Batch {
    constructor(){this.positions=[];this.normals=[];this.colors=[];}
    add(geometry,color,x,y,z,rx=0,ry=0,rz=0) {
      geometry.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
      const {position:p,normal:n}=geometry.attributes,idx=geometry.index;
      const co=new G.Color(color).convertLinearToSRGB();
      for(let i=0;i<(idx?idx.count:p.count);i++) {
        const j=idx?idx.getX(i):i;
        this.positions.push(p.getX(j),p.getY(j),p.getZ(j));
        this.normals.push(n.getX(j),n.getY(j),n.getZ(j));
        this.colors.push(co.r,co.g,co.b);
      }
      geometry.dispose();
    }
    box(x,y,z,w,h,l,c,rx,ry,rz){ this.add(new G.BoxGeometry(w,h,l),c,x,y,z,rx,ry,rz); }
    cyl(x,y,z,a,b,h,c,s=16,rx,ry,rz){this.add(new G.CylinderGeometry(a,b,h,s),c,x,y,z,rx,ry,rz);}
    line(a,b,r,c) {
      const start=new V(...a),end=new V(...b),dir=end.clone().sub(start);
      const geo=new G.CylinderGeometry(r,r,dir.length(),6);
      geo.applyQuaternion(new G.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()));
      this.add(geo,c,...start.lerp(end,.5).toArray());
    }
    mesh(material) {
      const g=new G.BufferGeometry();
      for(const [name,a] of [['position',this.positions],['normal',this.normals],['color',this.colors]]) g.setAttribute(name,new G.Float32BufferAttribute(a,3));
      return new G.Mesh(g,material);
    }
  }
  function surface(s,offset,side,path) {
    const x=path.center(s)+side*(path.width(s)+offset);
    const z=s+path.seed*5;
    const broad=noise(z*.007,side*3.6);
    const jag=abs(noise(x*.025,z*.027)-.5);
    let rough=0;
    for(let f=.012;f<.85;f*=2.15) rough+=abs(noise(x*f,z*f)-.5)*(.41/f);
    const flat=1-.77*Math.exp(-((s-146)**2)/1320)*(side>0?1:0);
    const rise=min(1,max(0,offset/23));
    const face=(.13+broad*.82+.23*sin(z*.033+side))*(path.id===2?.68:1);
    const y=offset<0?offset:offset*.64*face*flat+rise*(rough-6+jag*16)+offset*.48*noise(x*.015,z*.012)*flat;
    const envelope=(.25+.88*noise(z*.009,side*3.8))*T.mix(.49,1,T.clamp((s-200)/350,0,1));
    return [x,y*envelope,-s];
  }
  function terrainGeometry(nx,ny,fn) {
    const g=new G.PlaneGeometry(1,1,nx,ny),p=g.attributes.position;
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++) p.setXYZ(j*(nx+1)+i,...fn(i/nx,j/ny));
    g.computeVertexNormals();
    return g;
  }
  function pineMap() {
    const canvas=document.createElement('canvas');canvas.width=160;canvas.height=384;
    const c=canvas.getContext('2d'),rnd=T.random(12345);
    c.fillStyle='#222b26'; c.fillRect(78,35,4,347);
    for(let i=0;i<560;i++) {
      const h=368-i*.64, w=(h/384)**.72*(.36+.64*rnd())*73;
      const gray=50+Math.floor(79*rnd()+34*(1-h/384));
      c.strokeStyle='rgb('+[gray,gray,gray]+')';
      const dir=i%2?1:-1;
      c.beginPath();
      c.lineWidth=1+rnd()*3;
      const y=h+w*(rnd()*.45-.16);
      c.moveTo(80,h-12);c.lineTo(80+w*dir,y);
      for(let j=0;j<15;j++) {
        const t=rnd(),x=80+t*w*dir,cy=T.mix(h-12,y,t);
        c.moveTo(x,cy); c.lineTo(x+dir*(rnd()*9+1),cy+rnd()*15-9);
      }
      c.stroke();
    }
    const tex=new G.CanvasTexture(canvas);tex.anisotropy=4;return tex;
  }
  const pineVertex=`
    varying vec2 coord;
    varying vec3 world;
    varying float tint;
    void main() {
      coord=uv;
      tint=fract(instanceMatrix[3].x*2.45);
      world=(instanceMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`;
  const pineFragment=shared+`
    uniform sampler2D pine;
    varying vec3 world;
    varying float tint;
    varying vec2 coord;
    void main() {
      vec4 tree=texture2D(pine,coord);
      if(tree.a<.34) discard;
      vec3 v=world-cameraPosition;
      vec3 col=mix(vec3(.021,.064,.083),vec3(.21,.305,.219),tree.r*(.58+.7*tint));
      col*=.55+.59*coord.y;
      if(biome==1.) col+=.45*smoothstep(.37,.75,tree.r)*coord.y;
      gl_FragColor=vec4(fogged(col,normalize(v),length(v)),1.);
    }`;
  function lighthouse(mat) {
    const b=new Batch(), red=0xe94620, white=0xfbf6e2, dark=0x1c2b39;
    b.cyl(0,1,0,5.2,7,9,0x635d55,11);
    b.cyl(0,6,0,4.9,5.1,1.4,0xb8b0a2);
    for(let i=0;i<5;i++) b.cyl(0,8.5+i*4,0,3.72-i*.32,4.04-i*.32,4.02,i%2?red:white,24);
    b.cyl(0,26.7,0,3.3,2.45,1.2,dark);
    b.cyl(0,27.4,0,3.35,3.35,.34,white);
    b.cyl(0,29,0,2.05,2.05,3.1,0x344050);
    b.cyl(0,29.25,0,2.07,2.07,1.85,0xffcd75);
    b.cyl(0,30.7,0,2.49,2.49,.57,dark);
    b.cyl(0,31.85,0,.29,2.52,1.91,red);
    b.cyl(0,33.7,0,.08,.1,2.3,dark);
    for(let i=0;i<14;i++) {
      const a=i*PI/7;
      b.cyl(sin(a)*3.23,28,cos(a)*3.23,.064,.064,1.4,dark,5);
      b.cyl(sin(a)*2.06,29,cos(a)*2.06,.1,.1,3.1,dark,6);
    }
    b.add(new G.TorusGeometry(3.23,.083,5,28),dark,0,28.68,0,PI/2);
    for(let j=0;j<5;j++) for(let i=0;i<7;i++) {
      const a=i*2*PI/7, r=3.9-j*.32;
      b.box(sin(a)*r,8.7+j*4,cos(a)*r,.67,1.22,.16,dark,0,a);
    }
    b.box(6,7,1,7,5,5,white);
    for(const sign of [-1,1]) b.box(6,10.05,1+sign*1.5,8,.46,3.7,red,sign*.58);
    b.box(6,6.85,3.55,1.6,2.9,.1,dark);
    return b.mesh(mat);
  }
  function bridge(path,s,mat) {
    const b=new Batch(), road=0x394756,red=path.id===1?0xc4c9cf:0xc64c38;
    b.box(0,25,0,338,2,9,road);
    for(const z of [-4,4]) {
      b.box(0,26.3,z,338,.52,.36,red);
      for(const side of [-1,1]) {
        const x=side*53;
        b.box(x,35,z,3.8,80,3.4,red);
        b.box(x,7,z,6,30,6,0x7e8888);
        for(let y=38;y<=74;y+=12) b.box(x,y,0,3.3,1.5,10,red);
        b.box(x,75.2,z,.75,.75,.75,0xff491b);
      }
      const cable=x=>Math.abs(x)<53?31+41*(x/53)**2:27+45*((155-Math.abs(x))/102)**2;
      for(let x=-155;x<155;x+=5) {
        b.line([x,cable(x),z],[x+5,cable(x+5),z],.29,red);
        b.line([x,cable(x),z],[x,26,z],.11,road);
      }
    }
    const obj=b.mesh(mat);
    obj.position.set(path.center(s),0,-s);
    obj.rotation.y=-Math.atan(path.slope(s))*.6;
    return obj;
  }
  function harbour(path,s,side,mat) {
    const b=new Batch(),rng=T.random(s+67);
    const wood=0x653832, roof=0x282438, trim=0xffdebe;
    const canvas=[0xb53425,0xefdaae,0x238397,0xd28a32,0xb04332];
    for(let i=0;i<9;i++){
      const z=s+i*11;
      const [x,,pz]=surface(z,6,side,path);
      const height=4+rng()*6,w=3.5+rng();
      b.box(x,height*.5,pz,8.6,height,8.8,canvas[i%canvas.length]);
      for(let d of [-1,1]) {
        b.box(x,height+1.35,pz+2.4*d,9.4,.47,5.94,roof,d*.55);
        b.box(x-4.35*side,height+1.3,pz+2.4*d,.31,.45,5.89,trim,d*.55);
        for(let y=height-1.6;y>1.8;y-=2.8){
          b.box(x-4.33*side,y,pz+2*d,.26,1.67,1.52,trim);
          b.box(x-4.5*side,y,pz+2*d,.16,1.35,1.18,0xffb451);
          b.box(x-4.61*side,y,pz+2*d,.11,1.33,.092,wood);
        }
      }
      b.box(x-5.4*side,.68,pz,w,.55,10,wood);
      b.box(x,height-1,pz,8.78,.3,8.95,trim);
      b.box(x+1,height+2,pz+1.5,1.04,4,1.05,wood);
      b.cyl(x-6.8*side,.8,pz+3,.25,.25,4,wood,8);
    }
    return b.mesh(mat);
  }
  function glacier(path,s,side,mat) {
    const b=new Batch(),rand=T.random(s+51);
    for(let i=0;i<21;i++) {
      const d=s+rand()*85,offset=5+rand()*15;
      const [x,,z]=surface(d,offset,side,path);
      const h=5+offset*(.5+rand()*1.25);
      const geo=new G.IcosahedronGeometry(1,1);
      const p=geo.attributes.position;
      for(let v=0;v<p.count;v++) {
        const xx=p.getX(v),y=p.getY(v),zz=p.getZ(v);
        const rough=1+.17*Math.sin(xx*6+zz*10+y*2);
        p.setXYZ(v,xx*(6+offset*.47)*rough,h*y*rough,zz*11);
      }
      geo.computeVertexNormals();
      b.add(geo,i%3?0xbceeff:0x9ddce9,x,-.41,z,.04,rand()*.42,-.16*side);
    }
    return b.mesh(mat);
  }
  function turbines(scene,path,s,mat,list) {
    for(let i=0;i<4;i++) {
      const d=s+52*i;
      const p=surface(d,22+i*6,-1,path);
      const pole=new Batch(), blades=new Batch();
      pole.cyl(0,20,0,.83,1.76,50,0xf5f4ed);
      pole.cyl(0,45,0,1.38,1.4,5,0xeeeeed,12,PI/2);
      for(let j=0;j<3;j++) {
        const a=j*PI*2/3;
        blades.cyl(sin(a)*12,cos(a)*12,0,.18,1.07,24,0xffffff,7,0,0,-a);
      }
      const base=pole.mesh(mat), rotor=blades.mesh(mat);
      base.position.set(...p);base.rotation.y=.53;
      rotor.position.set(0,45,2.8);rotor.rotation.z=i;
      base.add(rotor);scene.add(base);list.push(rotor);
    }
  }
  function distant(path,material) {
    const ridge=new G.Group();
    for(let row=0;row<2;row++) {
      const geo=terrainGeometry(240,52,(i,j)=>{
        const x=(i-.5)*4150;
        const z=1200+row*680+j*700;
        const r=noise(x*.0019+path.id*6,z*.0013);
        let h=0;
        for(let f=.002;f<.31;f*=2.08) h+= (.45-abs(noise(x*f+path.seed,z*f)-.5))*.94/f;
        const peak=max(0,1-abs(x+515)/(row?660:450));
        const right=max(0,1-abs(x-930)/(row?720:570));
        const valley=1-.61*max(0,1-abs(x-300)/800);
        let y=((.27+.7*r)*h+(row?72:29)+peak*(row?336:216)+right*(row?293:215))*valley;
        y*=Math.pow(sin(j*PI),.76);
        return [x,y-10,-z];
      });
      ridge.add(new G.Mesh(geo,material));
    }
    return ridge;
  }
  function shoreChunk(path,start,side,materials,treeGeo,stoneGeo) {
    const group=new G.Group(),rand=T.random((start+2401)*13+side*15);
    const geo=terrainGeometry(30,62,(i,j)=>{
      const u=side<0?1-i:i;
      return surface(start+240*j,u*42+u**3*245-2,side,path);
    });
    const land=new G.Mesh(geo,materials.land);
    group.add(land);
    const dummy=new G.Object3D(), trees=new G.InstancedMesh(treeGeo,materials.tree,510);
    let count=0;
    for(let i=0;i<510;i++) {
      const s=start+rand()*240,o=3+rand()**1.28*86;
      const [x,y,z]=surface(s,o,side,path);
      if(y>85 || (side>0 && abs(s-146)<12 && o<12)) continue;
      dummy.position.set(x,y-2.2,z);
      const h=(2+rand()*8)*(path.id===1?.76:1);
      dummy.scale.set(h*(.32+rand()*.27),h+2,1);
      dummy.rotation.y=side*-.45+.5*(rand()-.5);
      dummy.updateMatrix();
      trees.setMatrixAt(count++,dummy.matrix);
    }
    trees.count=count;
    group.add(trees);
    const rocks=new G.InstancedMesh(stoneGeo,materials.land, 90);
    for(let j=0;j<rocks.count;j++) {
      const s=start+rand()*240;
      const r=.5+rand()**3*6;
      const [x,y,z]=surface(s,r*.64-1,side,path);
      dummy.position.set(x,y-.6,z);
      dummy.scale.set(r,r*(.39+rand()*.52),1.37*r);
      dummy.rotation.set(rand(),rand(),rand());
      dummy.updateMatrix(); rocks.setMatrixAt(j,dummy.matrix);
    }
    group.add(rocks);
    return group;
  }
  function build(scene,u,path) {
    const root=new G.Group();
    scene.add(root);
    const shader=(v,f,uniforms=u)=>new G.ShaderMaterial({uniforms,vertexShader:v,fragmentShader:f,side:G.DoubleSide});
    const materials={
      land:shader(landVertex,landFragment,{...u,farHill:{value:0}}),
      mountain:shader(landVertex,landFragment,{...u,farHill:{value:1}}),
      tree:shader(pineVertex,pineFragment,{...u,pine:{value:pineMap()}}),
      prop:shader(vert,frag)
    };
    const sky=new G.Mesh(new G.SphereGeometry(5,32,18),shader(T.shaders.skyVertex,T.shaders.skyFragment));
    sky.material.depthWrite=false;sky.material.side=G.BackSide;
    sky.frustumCulled=false;sky.renderOrder=4;
    root.add(sky);
    const ridge=distant(path,materials.mountain);
    root.add(ridge);
    const treeGeo=new G.PlaneGeometry(1,1).translate(0,.5,0);
    const stoneGeo=new G.DodecahedronGeometry(1,0);
    stoneGeo.computeVertexNormals();
    const chunks=new Map(),rotors=[];
    let pending=null;
    for(let s=146;s<path.length+640;s+=1370) {
      const side=s===1516?-1:1;
      if(path.id===1) {
        root.add(glacier(path,s-38,side,materials.prop),glacier(path,s+265,-side,materials.prop));
      }else{
        const l=lighthouse(materials.prop);
        l.position.set(...surface(s,2.6,side,path));
        root.add(l);
      }
      if(path.id===2)root.add(harbour(path,s-42,-side,materials.prop),harbour(path,s+186,side,materials.prop));
      if(s!==1516)root.add(bridge(path,s+540,materials.prop));
      else root.add(harbour(path,s+453,-1,materials.prop));
      turbines(root,path,s+776,materials.prop,rotors);
    }
    const flock=[];
    for(let i=0;i<11;i++) {
      const bird=new Batch();
      for(let d of [-1,1]) {
        bird.line([0,0,0],[d*.44,.21,-.03],.067,0x242432);
        bird.line([d*.44,.21,-.03],[d*.93,.035,.06],.038,0x242432);
      }
      const mesh=bird.mesh(materials.prop);root.add(mesh);flock.push(mesh);
    }
    function update(s,time) {
      ridge.position.z=-s;
      const near=Math.floor((s-45)/240),far=near+4;
      for(let i=near;i<=far;i++) if(!chunks.has(i)) {
        const group=pending?.i===i?pending.group:new G.Group();
        if(pending?.i===i)pending=null;
        while(group.children.length<2) group.add(shoreChunk(path,i*240,group.children.length?1:-1,materials,treeGeo,stoneGeo));
        root.add(group);chunks.set(i,group);
      }
      // Prepare one bank at a time, a few seconds before the next segment enters view.
      if(!pending || pending.i!==far+1)pending={i:far+1,group:new G.Group()};
      const bank=pending.group.children.length;
      if(bank<2 && s-45-near*240>65+bank*88) {
        pending.group.add(shoreChunk(path,pending.i*240,bank?1:-1,materials,treeGeo,stoneGeo));
      }
      chunks.forEach((chunk,i)=>{
        if(i>=near && i<=far) return;
        root.remove(chunk);
        chunk.traverse(o=>{
          if(o.isInstancedMesh) o.dispose();
          else if(o.geometry) o.geometry.dispose();
        });
        chunks.delete(i);
      });
      rotors.forEach((o,i)=>o.rotation.z=i+time*.86);
      flock.forEach((o,i)=>{
        const flockS=350*Math.floor((s+time*4.8+250)/350)+53-time*4.8;
        const z=flockS+(i*17%41);
        o.position.set(path.center(z)-17+i*1.92+sin(time*.17+i*.44)*13,11+sin(i*32.4)*2.7+cos(i+time)*.6,-z);
        o.rotation.z=sin(i+time*.76)*.36;
        o.scale.y=.8+sin(time*2.9+i)*.44;
      });
    }
    function dispose(){
      scene.remove(root);
      const mats=new Set(Object.values(materials)),meshes=new Set();
      root.traverse(o=>{
        if(o.geometry)meshes.add(o.geometry);
        if(o.material)mats.add(o.material);
        if(o.isInstancedMesh)o.dispose();
      });
      materials.tree.uniforms.pine.value.dispose();
      meshes.forEach(g=>g.dispose());
      mats.forEach(m=>m.dispose());
    }
    return {update,dispose,root,materials};
  }
  Object.assign(T,{build,Batch});
})(Tide,THREE);
