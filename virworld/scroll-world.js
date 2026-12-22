import * as T from './vendor/three.module.js';
import { createMarketLife } from './scroll-life.js';
import { buildQingmingArchitecture } from './qingming-architecture.js';
import { flowZ, qingmingBounds, qingmingChannel, qingmingScale, qingmingSections } from './qingming-layout.js';

import { bankSurface,streetRenderer } from './qingming-render.js';
import { waterMaps } from './vendor/wander-water.js';

export const scrolls = [
  { id:'jiangshan',name:'千里江山图', medium:'青绿长卷', text:'过临江小亭，沿青绿峰峦走到云水栈桥。', ground:'#879063', paper:'#dcc497', water:'#6f9389', rock:['#28608c','#458783','#a79c62'], leaves:'#426649', roof:'#43565a', wall:'#bc8855', accent:'#d2a76a',
    mountain:1.60, bend:12, crossing:12, docks:[-25,110], points:[['pavilion','临江亭',-1,66],['bridge','云水栈桥',0,12],['gate','青岚山门',1,-68]] },
  { id:'fuchun', name:'富春江水图', medium:'水墨山水 · 取意《富春山居图》', text:'从浅滩泛舟，看疏林、远山和几间江畔人家。', ground:'#b1a486', paper:'#e4d6b7', water:'#b3b1a1', rock:['#46514a','#768075','#a29c84'], leaves:'#555f50', roof:'#535751', wall:'#ac9b79', accent:'#a37c5e',
    mountain:.74, bend:24, crossing:-25, docks:[36,-105], points:[['hamlet','富春山居',-1,85],['bridge','疏林小桥',0,-25],['hills','远岫草亭',1,-91]] },
  { id:'luoshen', name:'洛神图', medium:'洛水叙事 · 取意《洛神赋图》', text:'沿洛水寻访初逢、凌波与送别三处水岸。', ground:'#b09269', paper:'#e4c5a0', water:'#949e79', rock:['#686c57','#96916c','#b99b71'], leaves:'#737747', roof:'#8e4d49', wall:'#bc7762', accent:'#dd9a6e',
    mountain:.51, bend:17, crossing:31, docks:[87,-66], points:[['meeting','洛水初逢',-1,102],['bridge','洛水凌波',0,31],['farewell','洛川送别',1,-57]] },
  { id:'qingming', name:'清明上河图', medium:'汴京市井', text:'经过商铺和船埠，从虹桥走进汴河两岸的街市。', ground:'#b6a281', paper:'#ebd5b4', water:'#899d87', rock:['#858169','#a39a76','#b1a57f'], leaves:'#737b4d', roof:'#605c59', wall:'#ae875f', accent:'#b25941',
    mountain:.15, bend:11, crossing:0, docks:[-36,106], points:[['market','城内街市',1,-120],['bridge','虹桥',0,0],['gate','城门楼',1,-88]] },
];

const scrollBounds={x:178,z:165};
export const boundsFor=config=>config.id==='qingming'?qingmingBounds:scrollBounds;
export const riverCenter=(config,z)=>config.id==='qingming'?qingmingChannel(z).center:Math.sin((z+18)/63)*config.bend+Math.sin(z/34)*2.8;
export const riverWidth=(config,z)=>config.id==='qingming'?qingmingChannel(z).width:23+2.5*Math.cos(z/31)+(config.id==='fuchun'?6:0);
export const bridgeY=(config,x,z)=>{
  if(Math.abs(z-config.crossing)>3.8) return null;
  const dx=Math.abs(x-riverCenter(config,config.crossing));
  const span=riverWidth(config,config.crossing)+5;
  if(dx>span) return null;
  return .18+Math.max(0,1-(dx/span)**2)*(config.id==='qingming'?6.3:2.1);
};
export function groundAt(config,x,z) {
  const deck=bridgeY(config,x,z);
  if(deck!==null) return deck;
  return Math.abs(x-riverCenter(config,z))>=riverWidth(config,z) ? .16 : null;
}
const box=new T.BoxGeometry();
const disk=new T.CylinderGeometry(1,1,1,12);
const twig=new T.CylinderGeometry(.45,1,1,7);
const foliage=new T.SphereGeometry(1,18,12);
const leaf=new T.SphereGeometry(1,10,7);
const bar=new T.CylinderGeometry(.72,1,1,9);
const face=new T.SphereGeometry(1,18,14);
const gown=new T.LatheGeometry([
  new T.Vector2(.31,0),new T.Vector2(.27,.18),new T.Vector2(.20,.65),new T.Vector2(.13,1.02),
  new T.Vector2(.19,1.37),new T.Vector2(.11,1.47),
],24);
const granite=new T.IcosahedronGeometry(1,0);

function randomSource(seed){
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}
function roofShape(columns=24,rows=30){
  const vertices=[], indices=[], uv=[];

  for(let row=0;row<=rows;row++){
    const t=row/rows*2-1;
    for(let column=0;column<=columns;column++){
      const u=column/columns*2-1;
      const edge=Math.abs(u)**6;
      const pitch=.36*(1-Math.abs(t))**1.45;
      const upturned=.098*edge*Math.abs(t)**4;
      const tile=.009*Math.cos(u*Math.PI*13)*(Math.abs(t)>.07?1:0);
      vertices.push(u*(.49+.072*Math.abs(t)**1.5),pitch+upturned+tile,t*(.49+.048*edge));
      uv.push(column/columns,row/rows);
      if(row<rows&&column<columns){
        const i=row*(columns+1)+column;
        indices.push(i,i+columns+1,i+1,i+1,i+columns+1,i+columns+2);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}
const roof=roofShape();

export function buildScroll(config,notes){
  const bian=config.id==='qingming', limits=boundsFor(config);
  const scene=new T.Scene();
  scene.background=new T.Color(config.paper);
  scene.fog=new T.FogExp2(config.paper,bian?.00105:.00245);
  const rng=randomSource(scrolls.indexOf(config)*907+1956);
  const mats=[];
  const mat=(color,extra={})=>{
    const material=new T.MeshStandardMaterial({color,roughness:.94,...extra});
    mats.push(material);return material;
  };
  const batch=new Map(), hills=[], solids=[], vendors=[];
  let architecture=null;
  const dust=new T.Object3D();
  function part(material,geometry,x,y,z,w,h,d,yaw=0,tip=0,range=0) {
    if(!batch.has(material)) batch.set(material,new Map());
    const group=batch.get(material);
    if(!group.has(geometry)) group.set(geometry,[]);
    group.get(geometry).push([x,y,z,w,h,d,yaw,tip,0,range]);
  }
  const earth=mat(config.ground),path=mat('#caaf7b'),roofMat=mat(config.roof,{side:T.DoubleSide}),wood=mat(config.wall);
  const beam=mat('#513f31'), plank=mat('#90704a'), gold=mat(config.accent,{emissive:'#e9a250',emissiveIntensity:.04});
  const cloth=mat('#c5b58d',{side:T.DoubleSide}), leaves=mat(config.leaves), leafLight=mat(new T.Color(config.leaves).lerp(new T.Color(config.ground),.34));
  const stone=mat(config.rock[1]), paleStone=mat(config.rock[2]), basket=mat('#8a6345'), plum=mat('#ca8c83');
  const paper=new T.Color(config.paper);
  const mountainMat=mat('#ffffff',{vertexColors:true,side:T.DoubleSide});
  mountainMat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 brushPoint;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nbrushPoint=position;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 brushPoint;')
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 q=brushPoint;
        float vein=sin(q.x*1.52+q.z*.38+sin(q.y*.23+q.x*.29)*1.2);
        float grain=sin(q.z*2.33+q.x*.97+cos(q.y*.53))*sin(q.x*1.77-q.z*1.17);
        float distant=1.-smoothstep(50.,225.,length(vViewPosition));
        diffuseColor.rgb*=1.-(.046*vein+.022*grain)*distant;
      `);
  };
  function branch(material,from,to,radius) {
    const a=new T.Vector3(...from),b=new T.Vector3(...to);
    const direction=b.clone().sub(a);
    const rotation=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction.clone().normalize()));
    if(!batch.has(material)) batch.set(material,new Map());
    const group=batch.get(material);
    if(!group.has(bar)) group.set(bar,[]);
    const midpoint=a.lerp(b,.5);
    group.get(bar).push([midpoint.x,midpoint.y,midpoint.z,radius,direction.length(),radius,rotation.y,rotation.z,rotation.x]);
  }
  const hemi=new T.HemisphereLight('#fff4d9','#706f61',2.25);
  const sun=new T.DirectionalLight('#ffedc6',2.8);
  sun.position.set(-135,145,54);
  scene.add(hemi,sun);
  const sunDisc=new T.Mesh(new T.CircleGeometry(15,48),new T.MeshBasicMaterial({color:config.id==='luoshen'?'#f1a386':'#fff0b4',fog:false}));
  sunDisc.position.set(-206,101,-345);
  sunDisc.lookAt(100,10,30);scene.add(sunDisc);

  const banks=[];
  let riverDirt=null;
  if(bian){
    const dirt=document.createElement('canvas');
    dirt.width=dirt.height=512;
    const context=dirt.getContext('2d');
    context.fillStyle='#b5ae98';context.fillRect(0,0,512,512);
    const noise=randomSource(624);
    for(let i=0;i<49000;i++){
      context.fillStyle=noise()<.5?'#57473530':'#fcf5dc35';
      context.fillRect(noise()*512,noise()*512,1+noise()*4,1+noise()*2);
    }
    riverDirt=new T.CanvasTexture(dirt);
    riverDirt.wrapS=riverDirt.wrapT=T.RepeatWrapping;
    riverDirt.colorSpace=T.SRGBColorSpace;riverDirt.anisotropy=2;
  }
  function bank(side) {
    const points=[],indices=[],uv=[],aerial=[];
    const divisions=bian?560:220, span=bian?1380:1100, interval=span/divisions;
    for(let i=0;i<=divisions;i++){
      const z=-span/2+i*interval;
      const margin=riverCenter(config,z)+side*riverWidth(config,z);
      points.push(margin,.11,z,side*550,-.03,z);
      if(bian){
        uv.push(margin/6,z/6,side*550/6,z/6);
        aerial.push(.5+margin/360,.5-z/1120,.5+side*550/360,.5-z/1120);
      }
      if(i<divisions){
        const j=i*2;
        indices.push(j,j+1,j+2,j+1,j+3,j+2);
      }
      if(!bian&&i%2===0&&Math.abs(z)<178){
        part(paleStone,granite,margin+side*1.1,.14,z,2.1+rng()*4,.3+rng()*.38,2.2+rng()*3,rng()*6);
      }
    }
    const ground=new T.BufferGeometry();
    ground.setAttribute('position',new T.Float32BufferAttribute(points,3));ground.setIndex(indices);ground.computeVertexNormals();
    const groundMat=bian?new T.MeshLambertMaterial():earth.clone();groundMat.side=T.DoubleSide;mats.push(groundMat);
    if(bian){
      ground.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      ground.setAttribute('uv1',new T.Float32BufferAttribute(aerial,2));
      groundMat.color.set('#ffffff');groundMat.map=riverDirt;
      banks.push(groundMat);
    }
    const land=new T.Mesh(ground,groundMat);
    land.renderOrder=bian?1:0;
    scene.add(land);
    if(bian){
      const edge=[];
      for(let i=0;i<=divisions;i++){
        const x=points[i*6],z=points[i*6+2];
        edge.push(x,.11,z,x-side*.33,-.60,z);
      }
      const edgeGeo=new T.BufferGeometry();
      edgeGeo.setAttribute('position',new T.Float32BufferAttribute(edge,3));
      edgeGeo.setIndex(indices);edgeGeo.computeVertexNormals();
      scene.add(new T.Mesh(edgeGeo,mat('#76613e',{side:T.DoubleSide})));
    }
  }
  bank(-1);bank(1);
  const maps=waterMaps();
  const waterUniforms={density:{value:.00105},waves:{value:maps.normTex},time:{value:0},bian:{value:bian?1:0},viewStretch:{value:qingmingScale},ink:{value:new T.Color(config.water)},silk:{value:new T.Color(config.paper)}};
  const waterMat=new T.ShaderMaterial({
    uniforms:waterUniforms,
    vertexShader:`varying vec3 world;
    void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader:`varying vec3 world;
    uniform vec3 ink,silk;
    uniform float time,bian,viewStretch,density;
    uniform sampler2D waves;
    void main(){
      vec2 p=world.xz;
      float wave=texture2D(waves,p*.026+vec2(time*.009,-time*.014)).g*2.-1.;
      float longStroke=.2+.8*pow(max(0.,sin(p.x*.23+p.y*.13)),3.);
      float ripple=pow(max(0.,wave-.25),2.0)*longStroke;
      float laidOut=p.y/viewStretch;
      float docking=(laidOut-63.)/29.;
      float bend=7.5*sin((laidOut+29.)/47.)+2.1*sin(laidOut/18.)+6.5*exp(-docking*docking);
      float across=p.x-bend;
      float d=distance(cameraPosition,world);
      vec3 c=ink*(.92+.04*wave)+silk*ripple*.11;
      if(bian>.5){
        float margin=21.8+2.6*cos(laidOut/34.)+6.5*exp(-docking*docking)-abs(across);
        float flow=p.y-time*.72;
        vec2 uv=vec2(across*.028,flow*.086);
        vec2 drift=texture2D(waves,uv*.28+vec2(.013*time,0.)).rg-.5;
        vec2 normals=texture2D(waves,uv+.18*drift).rg-.5;
        float phase=flow*3.6+1.85*sin(across*.7+flow*.35)+drift.x*18.+normals.y*8.;
        float chop=sin(phase+sin(flow*.92+across*.16)*.95);
        float gust=smoothstep(-.12,.58,sin(across*1.62+flow*.24+drift.y*9.));
        float crest=smoothstep(.75,.99,chop)*gust*(1.-smoothstep(85.,225.,d));
        float sky=1.-abs(normalize(cameraPosition-world).y);
        float light=clamp(.06+.24*sky+.09*normals.x,0.,.46);
        float shade=smoothstep(.0,4.8,margin+normals.x*1.21);
        float shadow=1.-smoothstep(3.4,5.3,abs(p.y+1.6+drift.y*.44));
        c=mix(ink*(.79+normals.x*.52+chop*.039),silk,light);
        c*=mix(.47,1.,shade)*(1.-.39*shadow);
        c+=silk*crest*.093*(1.-.84*shadow);
      }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      gl_FragColor.rgb=mix(gl_FragColor.rgb,silk,1.-exp(-d*d*mix(.000008,density*density,bian)));
      #include <colorspace_fragment>
    }`
  });
  mats.push(waterMat);
  const waterGeo=bian?new T.PlaneGeometry(1,1380,1,560):new T.PlaneGeometry(1420,1420);
  if(bian){
    const coords=waterGeo.attributes.position;
    for(let i=0;i<coords.count;i++){
      const z=-coords.getY(i);
      coords.setX(i,riverCenter(config,z)+Math.sign(coords.getX(i))*(riverWidth(config,z)+.05));
    }
  }
  const water=new T.Mesh(waterGeo,waterMat);
  water.renderOrder=bian?2:0;
  water.rotation.x=-Math.PI/2;water.position.y=-.43;scene.add(water);

  function peak(x,z,rx,rz,h,layer,phase) {
    const verts=[],colors=[],indices=[];
    const slices=64,rings=23;
    const upper=new T.Color(config.rock[0]),mid=new T.Color(config.rock[1]),lower=new T.Color(config.rock[2]);
    if(layer) {upper.lerp(paper,.38);mid.lerp(paper,.42);lower.lerp(paper,.48);}
    for(let j=0;j<=rings;j++) for(let i=0;i<slices;i++){
      const a=i/slices*Math.PI*2,r=Math.max(.003,j/rings);
      const ridge=1+.16*Math.sin(a*7+phase)+.11*Math.sin(a*11-phase)+.08*Math.sin(a*3);
      const height=h*Math.pow(1-r,.92)*(1+(ridge-1)*Math.sin(r*Math.PI)*1.5);
      const lean=(1-r)**2;
      verts.push(x+Math.cos(a)*rx*r*ridge+rx*.23*lean*Math.sin(phase),height-.8,z+Math.sin(a)*rz*r*ridge+rz*.16*lean*Math.cos(phase));
      const tone=r<.56?upper.clone().lerp(mid,r/.56):mid.clone().lerp(lower,(r-.56)/.44);
      tone.multiplyScalar(.81+.20*ridge+.035*Math.sin(j*6.7+i*.69));
      colors.push(tone.r,tone.g,tone.b);
      if(j<rings){
        const n=j*slices+i, next=j*slices+(i+1)%slices;
        indices.push(n,n+slices,next,next,n+slices,next+slices);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    const mountain=new T.Mesh(geo,mountainMat);
    scene.add(mountain);
    if(!layer) hills.push({x,z,rx:rx*.81,rz:rz*.81,h});
  }
  if(!bian) for(let i=0;i<14;i++) {
    const x=-340+i*52+(rng()-.5)*26,z=-207-rng()*130;
    const base=config.id==='qingming'?3:16;
    peak(x,z,29+rng()*44,32+rng()*39,base+config.mountain*(24+rng()*75),true,rng()*7);
  }
  if(!bian) for(const side of [-1,1]) for(let i=0;i<6;i++){
    const x=side*(118+48*rng()),z=-145+i*54+(rng()-.5)*20;
    const height=(15+rng()*62)*config.mountain;
    if(config.id==='fuchun'&&(side===1&&i===3||side===-1&&i===1)) {
      peak(x+side*15,z,66,49,height*.59,false,rng()*7);
    } else {
      peak(x,z,22+rng()*39,19+rng()*31,height,false,rng()*7);
    }
  }

  function tree(x,z,scale,style=config.id) {
    solids.push({x,z,w:.44*scale,d:.44*scale,h:3*scale});
    const bearing=rng()*Math.PI*2, willow=style==='luoshen'||style==='qingming'&&rng()<.48;
    const endpoint=(angle,reach,h)=>[x+Math.cos(angle)*reach*scale,h*scale,z+Math.sin(angle)*reach*scale];
    const crown=endpoint(bearing,.39,3.28);
    branch(beam,[x,.08,z],endpoint(bearing,.17,1.8),.13*scale);
    branch(beam,endpoint(bearing,.17,1.8),crown,.084*scale);
    for(let i=0;i<(willow?7:5);i++){
      const yaw=bearing+i*2.40, spread=(willow?1.25:1.48)-i*.08;
      const joint=endpoint(yaw,spread*.47,2.24+i*.16);
      const top=endpoint(yaw,spread,2.82+i*.17);
      branch(beam,endpoint(bearing,.17,1.68+i*.18),joint,.052*scale);
      branch(beam,joint,top,.035*scale);
      if(willow){
        for(let j=0;j<3;j++){
          const end=endpoint(yaw+(j-1)*.30,spread+.16+j*.16,2.34+i*.14-j*.20);
          branch(leafLight,top,end,.016*scale);
          for(let k=0;k<3;k++){
            const q=.22+k*.31;
            part(j%2?leafLight:leaves,leaf,top[0]+(end[0]-top[0])*q,top[1]+(end[1]-top[1])*q,top[2]+(end[2]-top[2])*q,.16*scale,.24*scale,.11*scale,yaw);
          }
        }
        part(i%4===0&&style==='luoshen'?plum:leaves,foliage,top[0],top[1],top[2],.71*scale,.30*scale,.57*scale,yaw);
      } else {
        for(let j=0;j<3;j++){
          part(j%2?leafLight:leaves,foliage,top[0]+Math.cos(yaw+j*2)*.47*scale,top[1]+j*.073*scale,top[2]+Math.sin(yaw+j*2)*.38*scale,(.83-i*.042)*scale,(.20+j*.04)*scale,(.70-i*.036)*scale,yaw);
        }
      }
    }
  }
  function house(x,z,w,d,h,yaw=0,open=false) {
    const at=(px,pz)=>[x+Math.cos(yaw)*px+Math.sin(yaw)*pz,z-Math.sin(yaw)*px+Math.cos(yaw)*pz];
    part(path,box,x,.16,z,w+1,.27,d+1,yaw);
    for(const a of [-1,1]) for(const b of [-1,1]) {
      const [xx,zz]=at(a*w*.43,b*d*.43);
      solids.push({x:xx,z:zz,w:.23,d:.23,h});
      part(beam,box,xx,h*.5+.30,zz,.23,h,.23,yaw);
    }
    if(!open) {
      part(wood,box,x,h*.50+.3,z,w*.87,h,d*.86,yaw);
      for(const a of [-1,1]){
        const [xx,zz]=at(a*w*.23,-d*.445);
        part(beam,box,xx,h*.62+.3,zz,w*.21,h*.45,.10,yaw);
        part(cloth,box,xx,h*.62+.3,zz,w*.17,h*.37,.115,yaw);
      }
      const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
      solids.push({x,z,w:c*w*.87+s*d*.9,d:s*w*.87+c*d*.9,h:h+.3});
    }
    part(roofMat,roof,x,h+.24,z,w*1.07,h*1.06,d*1.18,yaw);
    part(beam,box,x,h*1.39+.25,z,w*.90,.13,.19,yaw);
    for(const a of [-1,1]) {
      const [xx,zz]=at(a*w*.38,-d*.48);
      part(gold,disk,xx,h*.80,zz,.24,.42,.24,yaw);
    }
  }

  const point=(side,z,offset=11)=>riverCenter(config,z)+side*(riverWidth(config,z)+offset);
  const spots=config.points.map(([id,name,side,originalZ])=>{
    const z=bian?flowZ(originalZ):originalZ;
    const offset=bian?(id==='gate'?24:id==='market'?29:9):9;
    const x=side===0?riverCenter(config,z):point(side,z,offset);
    return {id,name,x,z,y:groundAt(config,x,z)??.16};
  });
  const guide=bian?qingmingSections.map(section=>{
    const x=section.side?point(section.side,section.z,section.offset):riverCenter(config,section.z);
    return {...section,x,y:groundAt(config,x,section.z)??.16};
  }):[];
  if(!bian) for(let i=0;i<180;i++){
    const z=(rng()-.5)*2*(limits.z-5), side=i%2?1:-1;
    const x=point(side,z,10+rng()*57);
    if(spots.some(spot=>Math.hypot(x-spot.x,z-spot.z)<8)||Math.abs(config.crossing-z)<4) continue;

    tree(x,z,.58+rng()*1.25);
  }
  if(!bian) for(const side of [-1,1]) for(let z=-limits.z;z<=limits.z;z+=2.8) {
    const px=point(side,z,5.1);
    const pz=z+1;
    const theta=Math.atan2(point(side,pz,5.1)-px,1);
    part(path,box,px,.15,z,3.6,.13,3.25,theta);
  }
  const center=riverCenter(config,config.crossing), width=riverWidth(config,config.crossing)+5;
  let decking=plank;
  if(bian){
    const grain=document.createElement('canvas');
    grain.width=128;grain.height=512;
    const g=grain.getContext('2d'),random=randomSource(714);
    g.fillStyle='#987551';g.fillRect(0,0,128,512);
    for(let i=0;i<1190;i++){
      const x=random()*128,y=random()*512;
      g.strokeStyle=i%2?'#eed6a526':'#301e152a';
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+random()*4-2,y+24,x,y+55*random());g.stroke();
    }
    g.fillStyle='#493621';g.fillRect(0,0,2,512);g.fillRect(126,0,2,512);
    for(const x of [14,112]) for(const y of [17,495]) {g.beginPath();g.ellipse(x,y,3,1.4,0,0,2*Math.PI);g.fill();}
    const map=new T.CanvasTexture(grain);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
    decking=mat('#f1e6d6',{map});
  }
  for(let x=center-width;x<=center+width;x+=.69){
    const y=bridgeY(config,x,config.crossing);
    const slope=bian?Math.atan(-2*(x-center)*6.3/width**2):0;
    if(config.id==='luoshen') {
      part(paleStone,foliage,x,y-.16,config.crossing,1.22,.24,3.6,Math.sin(x)*.28);
      continue;
    }
    part(decking,box,x,y-.11,config.crossing,bian?.696:.71,.21,7.5,0,slope);
    if((Math.round((x-center+width)/.69))%3===0) for(const z of [-3.5,3.5]){
      part(beam,box,x,y+.52,config.crossing+z,.14,1.28,.14);
      part(plank,box,x,y+.97,config.crossing+z,2.18,.16,.18,0,Math.atan(-2*(x-center)/width**2*(config.id==='qingming'?6.3:2.1)));
    }
  }
  const piers=bian||config.id==='luoshen'?[]:[-.63,0,.63];
  for(const offset of piers) for(const z of [-2.8,2.8]){
    const x=center+width*offset;
    const top=bridgeY(config,x,config.crossing)-.16;
    part(beam,box,x,(top-1)/2,config.crossing+z,.62,top+1,.60);
  }

  if(config.id==='qingming'){
    for(const z of [-3.45,-2.65,-1.6,1.6,2.65,3.45]){
      for(let i=0;i<34;i++){
        const x1=center-width+i*width*2/34,x2=Math.min(center+width, x1+width*2/34);
        const arch=x=>.08+Math.max(0,1-((x-center)/width)**2)*6.3;
        branch(beam,[x1,arch(x1)-.68,config.crossing+z],[x2,arch(x2)-.68,config.crossing+z],.23);
        if(i%2===0&&Math.abs(z)>2) branch(plank,[x1,arch(x1)-.82,config.crossing+z],[x2,arch(x2),config.crossing+z],.104);
      }
    }
  }

  for(const spot of spots) if(!bian&&spot.id!=='bridge'){
    const side=Math.sign(spot.x-riverCenter(config,spot.z));
    house(spot.x+side*7,spot.z-4,config.id==='luoshen'?9:7,6,4.2,side*Math.PI/2,true);
    part(paleStone,box,spot.x,.16,spot.z,4.2,.25,4.2);
    for(let i=0;i<3;i++) tree(spot.x+side*(5+i*2.7),spot.z+5+i*1.75,.9+i*.15);
  }

  if(bian) {
    architecture=buildQingmingArchitecture({scene,bank:point,part,branch,mat,roof,solids,vendors,center,width,deck:x=>bridgeY(config,x,0)});
    const aerial=bankSurface(point,architecture.lots,architecture.trees,solids,randomSource(89));
    aerial.channel=1;
    architecture.signMaps.push(aerial);
    for(const material of banks){
      material.map=aerial;
      material.onBeforeCompile=shader=>{
        shader.uniforms.grit={value:riverDirt};
        shader.vertexShader='varying vec2 vGround;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vGround=uv;');
        shader.fragmentShader='uniform sampler2D grit; varying vec2 vGround;\n'+shader.fragmentShader.replace('#include <map_fragment>',
          '#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.28,.15),smoothstep(168.,225.,abs(vGround.x*6.)));diffuseColor.rgb *= .44+texture2D(grit,vGround).rgb*1.15;');
      };
    }
  } else if(config.id==='fuchun'){
    for(let i=0;i<8;i++){
      const z=i<5?75+i*5:-106+(i-5)*11;
      const side=i<5?-1:1;
      house(point(side,z,25+i%3*11),z,4.4+rng()*3,4+rng()*3,2.8+rng()*1.1,side*Math.PI/2);
    }
  } else if(config.id==='luoshen') {
    for(const [i,spot] of spots.entries()){
      for(let j=0;j<15;j++){
        const a=rng()*6.28,d=3+rng()*14;
        const x=spot.x+Math.cos(a)*d,z=spot.z+Math.sin(a)*d;
        if(groundAt(config,x,z)===null) part(plum,foliage,x,-.27,z,.32,.10,.36,i);
      }
    }
    const canopyX=point(1,-62,19);
    house(canopyX,-62,8.3,6.3,4.6,Math.PI/2,true);
    const group=spots[0];
    const silk=[mat('#9d5045'),mat('#9d936b'),mat('#b4a180'),mat('#7b6e56')];
    const portrait=mat('#c4ae90');
    for(let i=0;i<7;i++){
      const x=group.x-2.4-(i%3)*.71,z=group.z-2.1+i*.64,h=1+(i%4)*.045;
      solids.push({x,z,w:.45,d:.45,h:2});
      part(silk[i%4],gown,x,.15,z,h,h,h,0);
      part(portrait,face,x,1.59*h+.15,z,.114*h,.16*h,.102*h,0);
      part(beam,face,x,1.74*h+.15,z,.12*h,.145*h,.11*h);
      part(silk[(i+1)%4],face,x+.16,1.08*h+.15,z,.13,.29,.22,.22,-.3);
      part(silk[i%4],face,x-.16,1.09*h+.15,z,.13,.29,.22,-.18,.2);
    }
    const canopyX0=group.x-3.43, canopyZ=group.z-1.35;
    branch(beam,[canopyX0,.3,canopyZ],[canopyX0,2.95,canopyZ],.024);
    part(mat('#b47a54',{side:T.DoubleSide}),roof,canopyX0,2.92,canopyZ,2.1,1.12,1.5);
    for(let i=0;i<9;i++){
      part(paleStone,foliage,group.x+i*.37+5,.22,group.z-1.5+i*.72,1.8+i*.055,.30+i*.044,1.48,i*.63);
    }
  } else {
    for(let i=0;i<4;i++){
      const z=-99+i*7;
      house(point(1,z,21+i*2),z,5.4,4,3.2,Math.PI/2);
    }
    for(let i=0;i<10;i++) {
      const x=89+rng()*29,z=-118+rng()*45;
      part(stone,granite,x,1.3,z,2+rng()*3,1.8+rng()*3,2+rng()*3,rng()*6);
    }
  }

  const docks=config.docks.map((originalZ,i)=>{
    const z=bian?flowZ(originalZ):originalZ;
    const side=i===0?-1:1,bankX=point(side,z,0);
    const x=bankX+side*2;
    part(plank,box,bankX-side*1.6,.11,z,6.9,.28,4.5);
    for(const a of [-1,1]) for(const b of [-1,1]) part(beam,box,bankX-side*1.6+a*3.1,.18,z+b*2.07,.17,1.55,.17);
    return { x,z,side,bankX,boatX:bankX-side*8.6 };
  });
  if(!bian) for(const spot of spots) {
    if(spot.id==='bridge')continue;
    const pedestalY=spot.y;
    solids.push({x:spot.x,z:spot.z,w:.18,d:.18,h:2.1});
    part(beam,box,spot.x,pedestalY+.69,spot.z,.18,1.36,.18);
    part(gold,foliage,spot.x,pedestalY+1.55,spot.z,.40,.55,.40);
  }

  const cinnabar=mat('#a84738');
  for(const note of notes) {
    part(paleStone,foliage,note.x,.31,note.z,.64,.30,.55,.6);
    part(cloth,disk,note.x,.64,note.z,.30,.045,.21,.6);
    part(cinnabar,box,note.x+.08,.672,note.z+.045,.073,.018,.071,.6);
  }

  const refresh=bian?streetRenderer(scene,batch,roof,roofShape,architecture.trees):null;
  if(!bian) for(const [material,group] of batch) for(const [geometry,items] of group){
    const mesh=new T.InstancedMesh(geometry,material,items.length);
    for(const [i,[x,y,z,w,h,d,a,b,lean=0]] of items.entries()){
      dust.position.set(x,y,z);dust.rotation.set(lean,a,b);dust.scale.set(w,h,d);dust.updateMatrix();
      mesh.setMatrixAt(i,dust.matrix);
    }
    mesh.computeBoundingSphere();
    scene.add(mesh);
  }

  const boat=new T.Group();
  function local(material,geometry,x,y,z,w,h,d) {
    const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);boat.add(mesh);return mesh;
  }
  local(beam,foliage,0,-.02,0,1.0,.53,3.0);
  local(plank,box,0,.35,0,1.43,.17,4.40);
  for(const side of [-1,1]) local(beam,box,side*.73,.5,0,.11,.20,4.45);
  let rig=null;
  if(config.id==='qingming'||config.id==='luoshen'){
    rig=new T.Group();rig.position.y=.42;boat.add(rig);
    rig.add(local(beam,box,0,1.30,.14,.09,2.6,.09),local(cloth,box,.45,1.58,.15,1.06,1.34,.035));
  }
  scene.add(boat);
  const life=vendors.length?createMarketLife({
    scene,vendors,solids,lots:architecture.lots,crossing:config.crossing,limits,
    waterway:z=>riverCenter(config,z),width:z=>riverWidth(config,z),
    ground:(x,z)=>groundAt(config,x,z),
  }):null;
  const marker=new T.Mesh(new T.RingGeometry(.82,1.09,36),new T.MeshBasicMaterial({color:'#ffdfa1',side:T.DoubleSide}));
  marker.rotation.x=-Math.PI/2;marker.visible=false;scene.add(marker);
  function light(period) {
    const ambient=[2.25,1.98,1.03];
    const sunset=['#fff4d9','#ffd2a2','#a0b6f2'];
    const tint=[paper.clone(),paper.clone().lerp(new T.Color('#ecae86'),.32),new T.Color('#333f56')];
    hemi.intensity=ambient[period]*(bian?.80:1);hemi.color.set(sunset[period]);
    sun.intensity=[2.8,1.8,.38][period]*(bian?.91:1);sun.color.set(sunset[period]);
    scene.background.copy(tint[period]);scene.fog.color.copy(tint[period]);waterUniforms.silk.value.copy(tint[period]);
    waterUniforms.ink.value.set(config.water).multiplyScalar([1,.82,.33][period]);
    gold.emissiveIntensity=[.06,.35,1.4][period];
    sunDisc.material.color.set(period===2?'#dee7eb':period===1?'#ffdf9e':config.id==='luoshen'?'#f1a386':'#fff0b4');
  }
  function dispose() {
    const shared=new Set([box,disk,twig,foliage,granite,roof,leaf,bar,face,gown]);
    const geometry=new Set(),materials=new Set(mats);
    scene.traverse(node=>{
      if(node.geometry&&!shared.has(node.geometry)) geometry.add(node.geometry);
      if(node.material){materials.add(node.material);if(node.material.map) node.material.map.dispose();}
      if(node.isInstancedMesh) node.dispose();
    });
    for(const value of geometry) value.dispose();
    for(const value of materials) value.dispose();
    for(const texture of architecture?.signMaps??[]) texture.dispose();
    riverDirt?.dispose();
    scene.clear();
  }
  function animate(time,reduced=false,playerBoat=null,viewer=null,playerFoot=null,camera=null) {
    const frustum=refresh&&camera?refresh(camera):null;
    if(bian&&camera) scene.fog.density=.00105+.0039*(1-T.MathUtils.smoothstep(camera.position.y,14,265));
    waterUniforms.time.value=reduced?0:time;
    waterUniforms.density.value=scene.fog.density;
    life?.update(time,playerBoat,reduced,viewer,playerFoot,frustum);
  }
  return {scene,spots,guide,docks,boat,rig,marker,hills,solids,vendors,light,dispose,animate,census:life?.counts??null,
    buildingCount:architecture?.buildingCount??null,
    treeCount:architecture?.trees.length,shops:architecture?.lots.filter(b=>['open','inn','pharmacy','shopfront'].includes(b.mode)).length,
    toggleCrowd:life?.toggleCrowd,
    districtCounts:()=>guide.map((g,i)=>{
      const within=p=> (i===0||p.z<(guide[i-1].z+g.z)/2)&&(i===guide.length-1||p.z>=(g.z+guide[i+1].z)/2);
      return {people:life.locations().filter(within).length,buildings:architecture.lots.filter(within).length,trees:architecture.trees.filter(within).length};
    }),
    boatBlocked:(x,z)=>{
      if(docks.some(d=>Math.abs(z-d.z)<3.3&&Math.abs(x-d.bankX+d.side*1.6)<4.48))return true;
      if(Math.abs(Math.abs(z-config.crossing)-2.8)<1.35&&piers.some(k=>Math.abs(x-center-width*k)<1.34))return true;
      return life?.occupied(x,z)??false;
    },
    pedestrianBlocked:(x,y,z,radius)=>life?.pedestrianBlocked(x,y,z,radius)??false};
}
