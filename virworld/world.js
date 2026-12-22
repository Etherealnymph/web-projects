import * as T from './vendor/three.module.js';

import { waterMaps } from './vendor/wander-water.js';

export const river = 54;
export const bridge = 58;
export const edge = { x: 417, z: 338, north: -358 };
export const roadsX = [-410,-342,-274,-206,-138,-70,70,138,206,274,342,410];
export const roadsZ = [-350,-282,-214,-146,-78,-10,58,126,194,262,330];
export const spawn = { x: -89, z: 59.4, yaw: -Math.PI / 2 };
export const landmarks = [
  { id:'post', name:'海湾驿站', area:'海湾 · 西岸', x:-71, z:73, y:0, about:'领取潮汐记录的江岸邮亭' },
  { id:'garden', name:'白鹭公园', area:'海湾 · 西岸', x:-169, z:-166, y:0, about:'街区之间的城市绿地' },
  { id:'bridge', name:'澄江跨海桥', area:'澄江 · 连通两岸', x:0, z:58, y:0, about:'连接海湾与云台的主干道' },
  { id:'spire', name:'云台观景厅', area:'云台 · 东岸', x:151, z:-45, y:0, deck:148, about:'乘电梯登上 148 米观景台' },
];
export const tower = { x:172, z:-44, deck:148.16 };

const cube = new T.BoxGeometry();
const cone = new T.ConeGeometry(1, 1, 7);
const cylinder = new T.CylinderGeometry(1, 1, 1, 12);
const dummy = new T.Object3D();
const standard = (color, extras) => new T.MeshStandardMaterial({ color, roughness: 0.79, ...extras });
const flat = color => new T.MeshBasicMaterial({ color });
const color = value => new T.Color(value);

function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function createWorld(scene) {
  const random = rng(47387);
  const batches = new Map();
  const solids = [];
  const facades = [];
  const lights = [];
  function part(material, x, y, z, w, h, d, angle = 0, geometry = cube, tilt = 0) {
    let batch = batches.get(material);
    if (!batch) batches.set(material, batch = new Map());
    if (!batch.has(geometry)) batch.set(geometry, []);
    batch.get(geometry).push([x,y,z,w,h,d,angle,tilt]);
  }
  function solid(x,z,w,d,h,base=0) {
    solids.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,h,base});
  }
  function blocked(x,z,r,y,top=y+1.75) {
    if(Math.abs(x)>edge.x-1-r||z<edge.north+1+r||z>edge.z-1-r)return true;
    if(y<1.4&&Math.abs(x)<55.1+r&&Math.abs(z-bridge)>8.9-r)return true;
    if(top>146&&y<tower.deck&&Math.hypot(x-tower.x,z-tower.z)<22+r)return true;
    return solids.some(b=>y<b.h&&top>b.base&&x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ);
  }
  function floorAt(x,z){
    if(Math.abs(x)<54.6)return Math.abs(z-bridge)>6.5?.27:.14;
    if(Math.abs(x+172)<27&&Math.abs(z+180)<27)return .32;
    if(Math.abs(x-151)<1.9&&Math.abs(z+45)<2.5)return .38;
    if(Math.abs(x-tower.x)<26.5&&Math.abs(z-tower.z)<26.5)return .355;
    if(roadsX.some(a=>Math.abs(a-x)<5.5)||roadsZ.some(a=>Math.abs(a-z)<5.5))return .09;
    return Math.abs(x)<64?.15:.19;
  }
  function beam(material, a, b, size) {
    const from = new T.Vector3(...a), to = new T.Vector3(...b);
    const axis = to.clone().sub(from);
    const mesh = new T.Mesh(cube,material);
    mesh.position.copy(from).lerp(to,.5);
    mesh.scale.set(size,axis.length(),size);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
    scene.add(mesh);
  }

  const skyMat = new T.ShaderMaterial({
    side: T.BackSide, depthWrite:false, fog:false,
    uniforms:{ zenith:{value:color('#5e7f90')}, horizon:{value:color('#ffc096')}, base:{value:color('#8f9e91')}, sun:{value:color('#fff2cc')}, ray:{value:new T.Vector3(-.68,.16,-.7).normalize()}, glow:{value:1} },
    vertexShader:`
      varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      uniform vec3 zenith,horizon,base,sun,ray;
      uniform float glow;
      varying vec3 dir;
      void main(){
        vec3 d=normalize(dir);
        vec3 c=mix(horizon,zenith,smoothstep(.0,.72,d.y));
        c=mix(c,base,(1.-smoothstep(-.28,.02,d.y)));
        float r=max(dot(d,ray),0.);
        c+=sun*pow(r,13.)*.25*glow;
        c=mix(c,sun,smoothstep(.99945,.9998,r)*glow);
        float streak=sin(d.x*14.+d.z*18.)+sin(d.x*8.-d.z*7.);
        float cloud=pow(max(0.,sin(d.y*94.+streak*2.)),7.)*smoothstep(.12,.22,d.y)*(1.-smoothstep(.23,.52,d.y))*.20;
        c=mix(c,horizon,cloud*glow);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  const sky = new T.Mesh(new T.SphereGeometry(1700,36,20),skyMat);
  sky.frustumCulled=false;
  scene.add(sky);
  const ambient = new T.HemisphereLight('#d8ecec','#635050',2.1);
  const sun = new T.DirectionalLight('#ffd5a1', 2.1);
  sun.position.set(-230,160,-190);
  scene.add(ambient, sun);
  const fog = new T.FogExp2('#b7a395', .00103);
  scene.fog = fog;
  const maps = waterMaps();
  const waterMat = new T.ShaderMaterial({
    uniforms:{surface:{value:color('#386e70')},shine:{value:color('#fcc48e')},time:{value:0},light:{value:.6},mist:{value:fog.color},waves:{value:maps.normTex},roughness:{value:maps.roughTex}},
    vertexShader:`
      varying vec3 pt;
      void main(){pt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}
    `,
    fragmentShader:`
      uniform vec3 surface,shine,mist;
      uniform float time,light;
      uniform sampler2D waves,roughness;
      varying vec3 pt;
      void main(){
        float t=time*.55;
        vec2 p=pt.xz;
        vec2 uv=p*.016+vec2(t*.016,-t*.009);
        vec3 normal=texture2D(waves,uv).rgb*2.-1.;
        float rough=texture2D(roughness,uv).r;
        float wave=normal.x*.40+normal.y*.4+sin(p.y*.37+p.x*.11+t)*.12;
        float ripple=pow(max(0.,wave+.14),2.);
        float streak=exp(-abs(p.x-14.*sin(p.y*.024))*0.045);
        vec3 c=surface*(.93+wave*.10)+shine*(ripple*.09+streak*ripple*.65)*(1.5-rough)*light;
        float dist=distance(cameraPosition,pt);
        c=mix(c,mist,1.-exp(-dist*dist*.00000095));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  const water = new T.Mesh(new T.PlaneGeometry(3200,3600),waterMat);
  water.rotation.x=-Math.PI/2;
  const waterLevel=-4.85;
  water.position.y=waterLevel;
  scene.add(water);

  const soil = standard('#59716b'), quay = standard('#a0a191'), asphalt = standard('#384648');
  const stripe = standard('#d2c5a0'), cross = standard('#c5cdc1'), steel = standard('#526c73');
  const ivory = standard('#bdc9bf'), red = standard('#8b5449'), trim = standard('#334c50');
  const turf = standard('#536e4a'), bark = standard('#554138');
  const greens = ['#375744','#597452','#6d8053','#466b57'].map(c=>standard(c));
  const teal = standard('#548187',{metalness:.26,roughness:.28});
  const beacon = standard('#bd773f',{emissive:'#ffd385',emissiveIntensity:.55});
  const cyan = standard('#c0fdf1',{emissive:'#65ffe9',emissiveIntensity:.8});
  lights.push(beacon,cyan);
  // Contiguous ridges frame the mouth of the inlet beyond the playable city.
  for (const [layer,radius] of [780,1060].entries()) {
    const vertices=[], indices=[];
    for(let i=0;i<=126;i++){
      const angle=i/126*Math.PI*2;
      const distance=radius+38*Math.sin(angle*5+layer)+29*Math.cos(angle*8);
      const height=45+20*Math.sin(angle*13+layer)+18*Math.sin(angle*19)+43*Math.sin(angle*3+1)**2+layer*41;
      const x=Math.cos(angle),z=Math.sin(angle);
      vertices.push(x*(distance-88),-6,z*(distance-88),x*distance,height,z*distance,x*(distance+85),-6,z*(distance+85));
      if(i<126) {
        const a=i*3;
        indices.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5);
      }
    }
    const terrain=new T.BufferGeometry();
    terrain.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    terrain.setIndex(indices);terrain.computeVertexNormals();
    scene.add(new T.Mesh(terrain,standard(layer?'#778b8d':'#577177',{side:T.DoubleSide})));
  }
  for (const side of [-1,1]) {
    part(soil,side*235,-2.65,-10,362,5.2,696);
    part(quay,side*59,.035,-10,10,.23,694);
    part(steel,side*54,-1,-10,.34,2.15,694);
    for (let z=-345;z<340;z+=5) if(Math.abs(z-bridge)>10)part(steel,side*55,.55,z,.13,1.05,.13);
    for(const [lo,hi] of [[-355,bridge-10],[bridge+10,335]]){
      part(steel,side*55,1.05,(lo+hi)/2,.10,.10,hi-lo);
      solid(side*55,(lo+hi)/2,.18,hi-lo,1.15);
    }
  }
  for (const x of roadsX) part(asphalt,x,.015,-10,11,.12,690);
  for (const z of roadsZ) for (const side of [-1,1]) part(asphalt,side*236,.021,z,361,.12,11);
  for (const x of roadsX) for (let z=-352;z<335;z+=8) {
    if (!roadsZ.some(r=>Math.abs(z-r)<9)) part(stripe,x,.091,z,.14,.021,3.1);
  }
  for (const z of roadsZ) for (const side of [-1,1]) for (let x=57;x<416;x+=8) {
    if (!roadsX.some(r=>Math.abs(side*x-r)<9)) part(stripe,side*x,.092,z,3.1,.02,.15);
  }
  for (const x of roadsX) for (const z of roadsZ) for (let i=-3;i<=3;i++) {
    part(cross,x+i*1.33,.097,z+6.4,.64,.021,2.7);
    part(cross,x+6.4,.096,z+i*1.33,2.7,.021,.64);
  }
  part(asphalt,0,-.01,bridge,110,.30,13);
  part(steel,0,-.52,bridge,109,.75,16);
  part(quay,0,.15,bridge-8,109,.24,2.9);
  part(quay,0,.15,bridge+8,109,.24,2.9);
  for (const side of [-1,1]) {
    part(steel,0,1.28,bridge+side*9,110.1,.10,.12);
    for (let x=-52;x<=52;x+=4) part(steel,x,.73,bridge+side*9,.12,1.1,.12);
    for (const x of [-31,31]) {
      part(ivory,x,14.25,bridge+side*8.2,2.6,42.5,2.6);
      solid(x,bridge+side*8.2,2.7,2.7,36);
      solid(x,bridge,1.5,17,28.85,27.15);
      part(cyan,x,35.7,bridge+side*8.2,2.7,.45,2.7);
      for (const direction of [-1,1]) for (let i=1;i<=6;i++) {
        const end=x+direction*i*4.7;
        if(Math.abs(end)<55) beam(steel,[x,13+i*3.2,bridge+side*8.2],[end,.38,bridge+side*8.2],.08);
      }
      part(ivory,x,28,bridge,1.5,1.7,17);
    }
  }

  const wallPalettes=['#637c80','#8da3a0','#7d8c89','#506a73','#9a8d79','#839393','#ab9e86','#6e8a88'];
  const glassPalettes=['#233e4e','#405867','#3e5e5e','#233e4b','#5e635e','#3b5761','#705f54','#3c5960'];
  // Each facade texture repeats by building dimensions, with a separate night-light mask.
  function facade(index) {
    const base=document.createElement('canvas'), mask=document.createElement('canvas');
    base.width=mask.width=128;base.height=mask.height=192;
    const ctx=base.getContext('2d'), m=mask.getContext('2d');
    ctx.fillStyle=wallPalettes[index];ctx.fillRect(0,0,128,192);
    m.fillStyle='#000';m.fillRect(0,0,128,192);
    for(let row=0;row<8;row++) for(let col=0;col<6;col++){
      const x=col*21+3,y=row*24+4;
      ctx.fillStyle=glassPalettes[index];ctx.fillRect(x,y,15,16);
      ctx.fillStyle='#b2bfc339';ctx.fillRect(x,y,15,3);
      if(random()<.43) {
        m.fillStyle=random()<.65 ? '#ffc97d' : '#bbf9ec';m.fillRect(x+1,y+1,13,14);
      }
    }
    const map=new T.CanvasTexture(base), emission=new T.CanvasTexture(mask);
    for(const texture of [map,emission]) {texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;texture.wrapS=texture.wrapT=T.RepeatWrapping;}
    const material=standard('#fff',{map,emissive:'#ffffff',emissiveMap:emission,emissiveIntensity:.52,roughness:.57});
    facades.push(material);
    return material;
  }
  const facadeMats=wallPalettes.map((_,index)=>facade(index));
  const roofMats=wallPalettes.map(c=>standard(c));
  const geometries=new Map();
  function building(x,z,w,d,h,index) {
    const wu=Math.max(1,Math.round(w/18)), du=Math.max(1,Math.round(d/18)), hu=Math.max(1,Math.round(h/24));
    const key=[wu,du,hu].join(',');
    if (!geometries.has(key)) {
      const geo=cube.clone(), uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++) {
        const side=Math.floor(i/4);
        if(side===2||side===3) continue;
        uv.setXY(i,uv.getX(i)*(side<2?du:wu),uv.getY(i)*hu);
      }
      geometries.set(key,geo);
    }
    part(facadeMats[index],x,h/2+.12,z,w,h,d,0,geometries.get(key));
    part(roofMats[index],x,h+.14,z,w+.34,.45,d+.34);
    if(h>22) {
      part(ivory,x+w*.18,h+1.2,z-d*.18,w*.25,2.2,d*.23);
      if(h>67) part(steel,x+w*.18,h+5,z-d*.18,.36,8,.36);
    }
    solid(x,z,w,d,h+.3);
  }
  function tree(x,z,scale=1,index=Math.floor(random()*greens.length)) {
    const crown=2.25*scale;
    if(solids.some(o=>x>o.minX-crown&&x<o.maxX+crown&&z>o.minZ-crown&&z<o.maxZ+crown))return;
    solid(x,z,.86*scale,.86*scale,3*scale);
    part(bark,x,1.48*scale,z,.43*scale,3*scale,.43*scale,0,cylinder);
    part(greens[index],x,3.56*scale,z,2.2*scale,4.5*scale,2.1*scale,random()*4,cone);
    part(greens[(index+1)%4],x+.36*scale,4.55*scale,z-.15*scale,1.52*scale,3.2*scale,1.45*scale,random()*4,cone);
  }
  function lamp(x,z) {
    solid(x,z,.12,.12,5.7);
    part(steel,x,2.85,z,.10,5.7,.10);
    part(steel,x+.35,5.62,z,.8,.12,.11);
    part(beacon,x+.69,5.53,z,.44,.12,.22);
  }
  for (const side of [-1,1]) {
    for(let col=0;col<5;col++) for(let row=0;row<10;row++) {
      const x=side*(104+68*col),z=-316+68*row;
      part(quay,x,.08,z,56,.22,56);
      if((side<0&&col===1&&row===2)||(side>0&&col===1&&row===4)) continue;
      if(side<0&&col===0&&row===6) {
        for(let i=0;i<3;i++) building(x-13,z-17+i*17,19,13,8+random()*9,4+i);
        continue;
      }
      const urban = Math.exp(-((z+98)**2)/44000)*Math.exp(-((x-125)**2)/37000);
      for(const ox of [-14,14]) for(const oz of [-14,14]) {
        if(random()<.11) { tree(x+ox,z+oz,1.2);continue; }
        const size=11+random()*12;
        const rise=(random()**1.75)*(15+urban*(side>0?95:30));
        building(x+ox+random()*3,z+oz+random()*3,size,11+random()*13,9+random()*13+rise,Math.floor(random()*8));
      }
      for(const end of [-1,1]) tree(x+end*24,z+24,.58);
    }
    for(let z=-333;z<335;z+=16) {
      if(Math.abs(z-bridge)<15) continue;
      tree(side*63,z,.73+random()*.46);
      lamp(side*58,z+4);
    }
  }

  // Park, postal booth and the observation pavilion.
  part(turf,-172,.24,-180,54,.15,54);
  part(quay,-169,.34,-179,3.6,.15,53);
  part(quay,-169,.34,-166,48,.15,3.6);
  part(teal,-184,.40,-177,7.5,.10,6.5,0,cylinder);
  solid(-184,-177,15,13,.69);
  part(ivory,-184,.53,-177,2.6,.28,2.6,0,cylinder);
  part(cyan,-184,2,-177,.2,3.2,.2,0,cylinder);
  for(let i=0;i<25;i++){
    const x=-196+random()*47,z=-204+random()*48;
    if(Math.abs(x+169)>4&&Math.abs(z+166)>4) tree(x,z,.8+random()*.7);
  }
  part(red,-77,2.15,80,8,4.3,6);
  part(ivory,-77,4.5,80,9.5,.52,7.5);
  part(cyan,-77,2.3,76.95,4.2,1.8,.14);
  part(beacon,-77,3.85,76.87,4.8,.2,.10);
  solid(-77,80,8,6,4.8);
  for(let i=0;i<4;i++) {
    solid(-96+i*6,103,5.1,4.8,2.93);
    part(red,-96+i*6,.55,103,5,1.1,4);
    part(ivory,-96+i*6,2.8,103,5.1,.25,4.8);
    for(const x of [-2.1,2.1]) part(steel,-96+i*6+x,1.75,101,.12,2.1,.12);
  }

  part(quay,tower.x,.24,tower.z,53,.23,53);
  const shaftH=146;
  building(tower.x,tower.z,28,24,shaftH,3);
  for(const offset of [-12,12]) {
    part(ivory,tower.x+offset,73,tower.z,1.1,146,24.7);
    part(cyan,tower.x+offset,73,tower.z+12.5,.28,146,.18);
  }
  part(ivory,tower.x,147,tower.z,22,2,22,0,cylinder);
  part(trim,tower.x,148,tower.z,20,.3,20,0,cylinder);
  part(ivory,tower.x,153,tower.z,11,1.3,11,0,cylinder);
  for(let i=0;i<12;i++){
    const angle=i/12*Math.PI*2;
    const x=tower.x+Math.cos(angle)*19.6,z=tower.z+Math.sin(angle)*19.6;
    part(ivory,x,149,z,.35,2.5,.35);
    const next=angle+Math.PI/6;
    beam(cyan,[x,150.1,z],[tower.x+Math.cos(next)*19.6,150.1,tower.z+Math.sin(next)*19.6],.14);
  }
  solid(tower.x,tower.z,2.4,2.4,164,tower.deck);
  solid(tower.x,tower.z,22,22,153.65,152.35);
  part(ivory,tower.x,158,tower.z,1.2,10,1.2,0,cylinder);
  part(cyan,tower.x,163.4,tower.z,.55,.6,.55,0,cylinder);
  part(steel,151,.16,-45,3.8,.3,5);
  part(cyan,151,.34,-45,3.4,.07,4.6);
  for(const point of landmarks){
    if(point.id==='bridge') continue;
    solid(point.x,point.z-.9,.24,.24,2.25);
    part(beacon,point.x,1.2,point.z-.9,.24,2.1,.24);
    const cap=new T.Mesh(new T.OctahedronGeometry(.48),cyan);
    cap.position.set(point.x,2.6,point.z-.9);
    scene.add(cap);
  }

  const boats=[];
  for(let i=0;i<4;i++){
    const boat=new T.Group();
    for(const [mat,y,w,h,d] of [[trim,-.04,3.7,1.25,13],[ivory,1.15,3.15,1.5,8],[teal,2.19,2.5,.68,4.6],[beacon,2.6,1.6,.16,.9]]){
      const mesh=new T.Mesh(cube,mat);
      mesh.position.y=y;mesh.scale.set(w,h,d);boat.add(mesh);
    }
    scene.add(boat);
    boats.push(boat);
  }
  for(const [material,group] of batches) for(const [geo,values] of group){
    const mesh=new T.InstancedMesh(geo,material,values.length);
    for(const [i,[x,y,z,w,h,d,angle,tilt]] of values.entries()) {
      dummy.position.set(x,y,z);dummy.rotation.set(0,angle,tilt);dummy.scale.set(w,h,d);
      dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
    }
    mesh.computeBoundingSphere();
    scene.add(mesh);
  }

  const periods = [
    { name:'白昼', zenith:'#619dc1', horizon:'#d7e7d6', base:'#a2c0ba', sun:'#fffde4', fog:'#bed4cd', water:'#4b8c8c', shine:'#e9f5da', daylight:2.12, ambient:2.7, lamps:.05, glow:1 },
    { name:'黄昏', zenith:'#69869f', horizon:'#ffbd8e', base:'#bca898', sun:'#fff4cc', fog:'#c2ab9e', water:'#427879', shine:'#ffc991', daylight:1.83, ambient:2.05, lamps:.67, glow:1 },
    { name:'夜景', zenith:'#161f3e', horizon:'#425776', base:'#303e52', sun:'#c9e9ff', fog:'#415372', water:'#19394a', shine:'#55a8bf', daylight:.29, ambient:1.09, lamps:1.55, glow:.58 },
  ];
  let lighting=1;
  function setPeriod(index){
    lighting=index;
    const p=periods[index], u=skyMat.uniforms;
    u.zenith.value.set(p.zenith);u.horizon.value.set(p.horizon);u.base.value.set(p.base);
    u.sun.value.set(p.sun);u.glow.value=p.glow;
    u.ray.value.set(-.68,index===0?.60:.045,-.7).normalize();
    fog.color.set(p.fog);
    waterMat.uniforms.surface.value.set(p.water);waterMat.uniforms.shine.value.set(p.shine);
    waterMat.uniforms.light.value=p.glow;
    sun.intensity=p.daylight;ambient.intensity=p.ambient;
    sun.color.set(index===2?'#8aafff':index===1?'#ffcc95':'#fff3d2');
    for(const material of facades) material.emissiveIntensity=p.lamps;
    cyan.emissive.set('#65ffe9');
    for(const light of lights) light.emissiveIntensity=.23+p.lamps*.75;
  }
  function update(t,camera,show) {
    sky.position.copy(camera.position);
    waterMat.uniforms.time.value=t;
    for(const [i,boat] of boats.entries()) {
      boat.position.set(i%2?21:-22,waterLevel+.49+Math.sin(t*1.7+i)*.12,((i*216+t*(3+i)*Math.sign(i%2-.5)+2000)%900)-450);
      boat.rotation.y=i%2?0:Math.PI;
    }
    if(show) {
      cyan.emissive.setHSL((t*.16)%1,.89,.66);
      cyan.emissiveIntensity=2.1+Math.sin(t*6)*1.3;
    } else {
      cyan.emissive.set('#65ffe9');
      cyan.emissiveIntensity=.23+periods[lighting].lamps*.75;
    }
  }
  setPeriod(1);
  return { solids, blocked, floorAt, periods, setPeriod, update };
}

export function makeCar(paint) {
  const car=new T.Group();
  const body=standard(paint,{metalness:.24,roughness:.38});
  const glass=standard('#33505c',{metalness:.35,roughness:.27});
  const dark=standard('#262c2f');
  function section(x,y,z,w,h,d,material,geometry=cube) {
    const m=new T.Mesh(geometry,material);
    m.position.set(x,y,z);m.scale.set(w,h,d);car.add(m);return m;
  }
  section(0,.79,0,2.19,.75,4.55,body);
  section(0,1.35,.26,1.87,.68,2.25,glass);
  section(0,1.72,.33,1.62,.10,1.78,body);
  section(0,.45,-2.28,2.22,.21,.15,dark);
  section(0,.45,2.28,2.22,.21,.15,dark);
  for(const x of [-.77,.77]){
    section(x,.92,-2.28,.42,.15,.06,flat('#fff2be'));
    section(x,.90,2.28,.42,.15,.06,flat('#fc3b30'));
  }
  for(const x of [-1.05,1.05]) for(const z of [-1.36,1.36]){
    section(x,.46,z,.45,.34,.45,dark,cylinder).rotation.z=Math.PI/2;
  }
  return car;
}

export function makeAvatar() {
  const body=new T.Group();
  const coat=standard('#de954e'), fabric=standard('#253e46'), skin=standard('#bb8466');
  function limb(material,x,y,z,w,h,d,geometry=cube) {
    const item=new T.Mesh(geometry,material);
    item.position.set(x,y,z);item.scale.set(w,h,d);body.add(item);return item;
  }
  limb(coat,0,1.15,0,.49,.65,.32);
  limb(skin,0,1.65,-.015,.23,.33,.23,cylinder);
  limb(fabric,0,1.83,-.02,.25,.14,.25,cylinder);
  limb(fabric,0,1.18,.2,.36,.46,.19);
  const arms=[limb(coat,-.32,1.13,0,.16,.57,.18),limb(coat,.32,1.13,0,.16,.57,.18)];
  const legs=[limb(fabric,-.135,.49,0,.19,.83,.22),limb(fabric,.135,.49,0,.19,.83,.22)];
  return { body, arms, legs };
}





