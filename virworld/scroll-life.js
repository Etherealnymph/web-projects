import * as T from './vendor/three.module.js';
import { bridgeTraffic } from './bridge-traffic.js';
import { garments,joinFittings } from './qingming-figures.js';
import { createPedestrianSpace } from './crowd-space.js';
import { flowZ, grainWharves, qingmingPeople, qingmingBoats } from './qingming-layout.js';

const wardrobe = ['#a2855c','#6c7569','#905b4d','#b5a579','#605950','#82765e','#773f43','#9c9a80','#516568'];
const cloth = new T.Color('#b9ac8d');
const dark = new T.Color('#413930');
const hair = new T.Color('#332e29');
const straw = new T.Color('#a88d58');
const skinTones = ['#b58d68','#c5a183','#ad8566','#c8ab86'].map(value=>new T.Color(value));
const groundShadow = new T.Color('#504839');

export function createMarketLife({scene,waterway,width,ground,crossing,vendors,solids,lots,limits}) {
  let lastTime=null;
  const riverbank=(side,z,lane)=>waterway(z)+side*(width(z)+lane);
  const bridgeSpan=width(crossing)+5;
  const bridgeCenter=waterway(crossing);
  const walkers=[];
  const vessels=[];
  const space=createPedestrianSpace({ground,solids,limits});
  const gateZ=flowZ(-88), gateX=riverbank(1,gateZ,24);
  function addWalkers(path,count,oldStart,oldLength) {
    const start=flowZ(oldStart),length=flowZ(oldLength);
    for(let i=0;i<count;i++) {
      const side=path==='town'?1:i%3===0?-1:1;
      walkers.push({path,side,start,length,lane:3.9+(i%11)*.60,
        offset:(i*23.87+(i%13)*4.4)%(length*2),direction:i%4<2?1:-1,
        speed:.61+(i%7)*.105,heading:null});
    }
  }
  addWalkers('bank',38,110,45);
  addWalkers('bank',130,32,76);
  for(let i=0;i<74;i++)walkers.push({path:'bridge',heading:null});
  function approachWalkers(count){
    for(const shop of lots.filter(lot=>lot.corner)){
      const side=Math.sign(shop.x-bridgeCenter);
      const start=bridgeSpan+12;
      const length=Math.abs(shop.x-bridgeCenter)-start-shop.d*.5-2;
      if(length<5)continue;
      for(let i=0;i<count;i++){
        walkers.push({path:'approach',side,start,length,direction:i%2?1:-1,
          lane:(i*7%11-5)*.26,offset:length*((i*.618+count*.09)%1),
          speed:.68+(i%7)*.092,heading:null});
      }
    }
  }
  addWalkers('bank',102,-27,59);
  approachWalkers(10);
  addWalkers('town',115,-104,41);
  addWalkers('town',qingmingPeople-walkers.length-vendors.length-(qingmingBoats-1)*3,-160,64);
  vendors.forEach(vendor=>walkers.push({path:'vendor',...vendor,speed:.8,heading:null}));
  for(let vessel=0;vessel<qingmingBoats-1;vessel++) for(let crew=0;crew<3;crew++) {
    walkers.push({path:'crew',vessel,crew,speed:.8,heading:null});
  }

  // The supplementary population is kept separate so the catalogue count can
  // be restored without moving any of the original walkers or their boats.
  const primaryCount=walkers.length;
  addWalkers('bank',52,-9,18);
  approachWalkers(30);
  addWalkers('bank',38,48,33);
  addWalkers('town',35,-94,18);
  addWalkers('town',48,-154,45);
  addWalkers('bank',19,117,19);
  for(const lot of lots.filter(b=>['open','inn','pharmacy','warehouse'].includes(b.mode))){
    const gap=lot.d*.5+1.29;
    const x=lot.x-Math.sin(lot.yaw)*gap,z=lot.z-Math.cos(lot.yaw)*gap;
    walkers.push({path:'vendor',x,z,side:Math.sign(-Math.sin(lot.yaw)),facing:lot.yaw+Math.PI,speed:0,heading:null});
  }
  const extra=walkers.slice(primaryCount);
  const counts={people:walkers.length,boats:qingmingBoats};
  let expanded=true;
  const {robe:robeGeometry,face,features}=garments();
  const sphere=new T.SphereGeometry(1,10,7);
  const cap=new T.LatheGeometry([[0,0],[.13,0],[.125,.055],[.106,.108],[.077,.14],[0,.145]].map(([r,y])=>new T.Vector2(r,y)),16);
  const hat=new T.CylinderGeometry(.12,.30,.105,20);
  const clasp=new T.BoxGeometry(1,1,1);
  const sole=new T.SphereGeometry(1,10,6);
  const trouser=new T.CylinderGeometry(.067,.047,1,9);
  const sleeve=new T.CylinderGeometry(.082,.106,1,10);
  const shadowGeometry=new T.CircleGeometry(1,18);
  shadowGeometry.rotateX(-Math.PI/2);
  const textile=new T.MeshLambertMaterial({side:T.DoubleSide});
  const shade=new T.MeshBasicMaterial({transparent:true,opacity:.20,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const closeCapacity=150;
  const makeBatch=(geometry,perPerson=1,material=textile,capacity=closeCapacity)=>{
    const mesh=new T.InstancedMesh(geometry,material,capacity*perPerson);
    mesh.count=0;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;
    scene.add(mesh);
    return mesh;
  };
  const robes=makeBatch(robeGeometry), heads=makeBatch(face,1,features), sleeves=makeBatch(sleeve,2), hands=makeBatch(sphere,2);
  const caps=makeBatch(cap), hats=makeBatch(hat), belts=makeBatch(clasp), scarves=makeBatch(clasp,2);
  const ears=makeBatch(sphere,2), noses=makeBatch(sphere), necks=makeBatch(trouser);
  const legs=makeBatch(trouser,2),hairKnots=makeBatch(sphere),cords=makeBatch(poleGeoForCord(),2);
  function poleGeoForCord(){return new T.CylinderGeometry(.008,.008,1,5);}
  const feet=makeBatch(sole,2), shadows=makeBatch(shadowGeometry,1,shade);
  robes.name='汴河行人衣袍';
  const poleGeo=new T.CylinderGeometry(.025,.027,1,8);
  const basketGeo=new T.CylinderGeometry(.29,.20,.32,12,1,true);
  const props=makeBatch(poleGeo), baskets=makeBatch(basketGeo,2);
  const batches=[[robes,1],[heads,1],[sleeves,2],[hands,2],[caps,1],[hats,1],[belts,1],[scarves,2],[ears,2],[noses,1],[legs,2],[necks,1],[hairKnots,1],[cords,2],
    [feet,2],[shadows,1],[props,1],[baskets,2]];
  const silhouettes=makeBatch(new T.LatheGeometry([new T.Vector2(.13,0),new T.Vector2(.22,.14),new T.Vector2(.16,.97),new T.Vector2(.239,1.26),new T.Vector2(.10,1.40)],7),1,textile,walkers.length);
  const distantHeads=makeBatch(new T.SphereGeometry(1,8,5),1,textile,walkers.length);
  const distantCaps=makeBatch(new T.CylinderGeometry(.074,.134,.132,7),1,textile,walkers.length);
  const root=new T.Object3D(), local=new T.Object3D(), matrix=new T.Matrix4();
  const groundWalkers=walkers.filter(walker=>walker.path!=='crew');
  const paints=wardrobe.map(value=>new T.Color(value));
  for(const [i,walker] of walkers.entries()) {
    walker.phase=(i*2.23)%7;
    walker.scale=walker.path==='crew'?.90+(i%6)*.028:i%23===0?.70:.87+(i%9)*.027;
    walker.fabric=paints[i%paints.length];
    walker.skin=skinTones[i%skinTones.length];
    walker.style=walker.path==='crew'?'boat':walker.path==='vendor'?'resident':i%9===0&&walker.path!=='bridge'?'porter':i%4===0?'straw':i%5===0?'traveller':'resident';
    walker.radius=(walker.style==='porter'?.91:.35)*walker.scale;
    walker.turnSide=i%2?1:-1;
    walker.walked=0;
    walker.progress=walker.offset??0;
  }
  const bridge=bridgeTraffic(groundWalkers.filter(w=>w.path==='bridge'),space,bridgeCenter,crossing,bridgeSpan);
  const streets=groundWalkers.filter(w=>w.path!=='bridge');
  function limb(batch,index,x,y,z,sx,sy,sz,pitch=0,roll=0) {
    local.position.set(x,y,z);local.scale.set(sx,sy,sz);
    local.rotation.set(pitch,0,roll);
    local.updateMatrix();
    matrix.multiplyMatrices(root.matrix,local.matrix);
    batch.setMatrixAt(index,matrix);
  }
  function roadPosition(walker,step) {
    if(walker.path==='vendor') return {x:walker.x,z:walker.z,heading:walker.facing??walker.side*Math.PI/2};
    if(walker.path==='crew'){
      const vessel=vessels[walker.vessel];
      const x=(walker.crew===0?.36:walker.crew===1?-.34:vessel.walkway);
      const z=(walker.crew===0?-.32:walker.crew===1?.325:-.08)*vessel.length;
      const yaw=vessel.heading;
      return {x:vessel.group.position.x+x*Math.cos(yaw)+z*Math.sin(yaw),
        z:vessel.z-x*Math.sin(yaw)+z*Math.cos(yaw),y:vessel.group.position.y+.55,heading:yaw};
    }
    const distance=walker.progress+step;
    const lap=((distance%(2*walker.length))+2*walker.length)%(2*walker.length);
    const direction=lap<walker.length?walker.direction:-walker.direction;
    const progress=(lap<walker.length?lap:2*walker.length-lap)/walker.length;
    const along=walker.direction>0?progress:1-progress;
    if(walker.path==='approach')return {
      x:bridgeCenter+walker.side*(walker.start+along*walker.length),
      z:walker.lane+direction*.98,heading:-walker.side*direction*Math.PI*.5
    };
    const lane=walker.lane+(direction===walker.direction?0:.50);
    const z=walker.start+along*walker.length;
    if(walker.path==='town'){
      const crowdWidth=Math.min(1,Math.abs(z-gateZ)/12);
      let x=gateX+(lane-6.7)*(.42+1.45*crowdWidth);
      if(space.floorFor(x,z,walker.radius)===null) x=gateX;
      return {x,z,heading:direction>0?Math.PI:0};
    }
    const bend=1-T.MathUtils.smoothstep(Math.abs(z-crossing),4,13);
    const detour=lane+(10.6+lane*.50-lane)*bend;
    return {x:riverbank(walker.side,z,detour),z,heading:direction>0?Math.PI:0};
  }
  function placeWalker(walker) {
    walker.active=true;
    const start=walker.progress;
    for(let i=0;i<216;i++){
      const point=roadPosition(walker,0);
      const ring=walker.path==='vendor'?Math.ceil(i/8)*.46:0;
      const a=i*Math.PI*.25;
      const x=point.x+Math.cos(a)*ring,z=point.z+Math.sin(a)*ring;
      const y=walker.path!=='vendor'&&bridge.reserved(x,z,walker.radius)?null:space.locate(x,z,walker.radius);
      if(y!==null){
        walker.travel=walker.probeZ=walker.wait=undefined;
        walker.position={x,y,z,radius:walker.radius,heading:point.heading};
        space.add(walker.position);
        return;
      }
      walker.progress=start+i*21.67;
    }
    // A crowded entrance can fill every position on its route before the scene starts.
    // Put that pedestrian on the open towpath instead, preserving a separate place on the ground.
    walker.path='bank';
    walker.side=-1;walker.start=-limits.z+14;walker.length=limits.z*2-30;
    walker.direction=walker.turnSide;walker.lane=8.2;walker.progress=start;
    for(let i=0;i<480;i++){
      const point=roadPosition(walker,0);
      const y=bridge.reserved(point.x,point.z,walker.radius)?null:space.locate(point.x,point.z,walker.radius);
      if(y!==null){
        walker.position={...point,y,radius:walker.radius};
        space.add(walker.position);
        return;
      }
      walker.progress+=27.53;
    }
    throw new Error('汴河长卷没有足够的可用步行空间');
  }
  // Aim a short distance ahead of the current world position. A blocked
  // walker never has to fight back to a waypoint already behind them.
  function streetGoal(w,z,dir){
    const shift=(w.lane-6.9)*.48;
    if(w.path==='town'){
      const spread=.44+1.34*T.MathUtils.smoothstep(Math.abs(z-gateZ),5,19);
      return gateX+(shift+dir*1.65)*spread;
    }
    const lane=6.23+shift+dir*w.side*1.52;
    const around=1-T.MathUtils.smoothstep(Math.abs(z-crossing),5.5,17);
    return riverbank(w.side,z,lane+(12.64+dir*w.side*1.19+shift*.54-lane)*around);
  }
  const deviations=[0,.40,-.40,.82,-.82,1.24,-1.24,1.61,-1.61,2.09,-2.09,2.62,-2.62,Math.PI];
  function avoidCrowd(delta,playerFoot){
    const visitor=playerFoot&&{x:playerFoot.x,y:playerFoot.y,z:playerFoot.z,radius:.32};
    if(visitor) space.add(visitor);
    bridge.advance(delta,visitor);
    for(const walker of streets) {
      walker.advancing=false;
      if(!walker.active||walker.path==='vendor'||delta===0) continue;
      const point=walker.position;
      const stride=walker.speed*delta;
      const approach=walker.path==='approach';
      const distance=approach?walker.side*(point.x-bridgeCenter):point.z;
      walker.travel??=approach?walker.direction:Math.cos(point.heading)<0?1:-1;
      walker.probeZ??=distance;
      walker.wait=(walker.wait??0)+delta;
      if((distance-walker.probeZ)*walker.travel>.46){
        walker.probeZ=distance;walker.wait=0;
      }
      if(walker.wait>1.65+walker.phase*.14){
        // Back out of a blind alley or a knot of oncoming traffic.
        walker.travel*=-1;
        walker.turnSide*=-1;
        walker.probeZ=distance;
        walker.wait=0;
      }
      if(distance<walker.start)walker.travel=1;
      if(distance>walker.start+walker.length)walker.travel=-1;
      const advance=walker.travel*1.41;
      const sideGoal=approach?walker.lane+walker.travel*.98-point.z:streetGoal(walker,point.z+advance,walker.travel)-point.x;
      const steer=T.MathUtils.clamp(sideGoal,-1.85,1.85);
      const bearing=approach?Math.atan2(walker.side*advance,steer):Math.atan2(steer,advance);
      for(const angle of deviations){
        const route=bearing+angle*walker.turnSide;
        const x=point.x+Math.sin(route)*stride,z=point.z+Math.cos(route)*stride;
        if(bridge.reserved(x,z,point.radius))continue;
        const y=space.locate(x,z,point.radius,point);
        if(y===null||Math.abs(y-point.y)>.59)continue;
        space.move(point,x,y,z);
        // A small sidestep should not reverse the whole torso between frames.
        point.heading=(Math.abs(angle)>1.6?bearing:route)+Math.PI;
        walker.walked+=stride;
        walker.advancing=true;
        break;
      }
    }
    if(visitor) space.remove(visitor);
  }
  const personBounds=new T.Sphere(new T.Vector3(),1.55);
  const visible=[],nearby=[];
  function movePeople(time,delta,viewer,playerFoot,frustum) {
    const substeps=Math.max(1,Math.ceil(delta/.08));
    for(let i=0;i<substeps;i++)avoidCrowd(delta/substeps,playerFoot);
    let detail=0, silhouette=0;
    visible.length=nearby.length=0;
    for(const walker of walkers){
      if(!walker.active&&walker.path!=='crew') continue;
      const point=walker.path==='crew'?roadPosition(walker,0):walker.position;
      personBounds.center.set(point.x,point.y+.84,point.z);
      if(frustum&&!frustum.intersectsSphere(personBounds))continue;
      const dist2=viewer?viewer.distanceToSquared(personBounds.center):1e4;
      if(dist2>340**2&&viewer.y<110) continue;
      walker.dist2=dist2;walker.renderPosition=point;walker.near=false;
      visible.push(walker);
      if(dist2<27**2)nearby.push(walker);
    }
    if(nearby.length>closeCapacity)nearby.sort((a,b)=>a.dist2-b.dist2);
    for(let i=0;i<Math.min(closeCapacity,nearby.length);i++)nearby[i].near=true;
    for(const walker of visible){
      const point=walker.renderPosition,moving=walker.advancing,close=walker.near;
      const heading=point.heading;
      const turn=walker.heading===null?0:Math.atan2(Math.sin(heading-walker.heading),Math.cos(heading-walker.heading));
      walker.heading=walker.heading===null?heading:walker.heading+turn*Math.min(delta*7,1);
      const walkPhase=walker.walked*5.25+walker.phase;
      const swing=moving?Math.sin(walkPhase):Math.sin(time*2.3+walker.phase)*.38;
      const bob=moving?Math.abs(Math.cos(walkPhase))*.019:Math.sin(time*1.35+walker.phase)*.008;
      const y=point.y??ground(point.x,point.z)??.16;
      root.position.set(point.x,y+bob,point.z);
      root.rotation.set(0,walker.heading,0);
      root.scale.setScalar(walker.scale);
      root.updateMatrix();
      const porter=walker.style==='porter', crew=walker.style==='boat';
      const hem=crew||porter?.20:walker.style==='straw'?.095:0;
      if(!close){
        limb(silhouettes,silhouette,0,0,0,1,1,.81);
        limb(distantHeads,silhouette,0,1.51,0,.111,.17,.106);
        limb(distantCaps,silhouette,0,1.643,0,walker.style==='straw'?2:1,1,walker.style==='straw'?2:1);
        distantCaps.setColorAt(silhouette,walker.style==='straw'?straw:hair);
        silhouettes.setColorAt(silhouette,walker.fabric);
        distantHeads.setColorAt(silhouette,walker.skin);
        silhouette++;
        continue;
      }
      const index=detail++;
      const lift=hem/1.40;
      limb(robes,index,0,hem,0,1,1-lift,1);
      limb(heads,index,0,1.535,-.008,1,1,1);
      limb(necks,index,0,1.40,0,1,.19,1);
      limb(belts,index,0,.992,.003,.331,.063,.233);
      limb(scarves,index*2,-.043,1.274,-.116,.026,.244,.018,0,.55);
      limb(scarves,index*2+1,.034,1.224,-.126,.029,.352,.018,0,-.48);
      limb(noses,index,0,1.513,-.099,.012,.022,.016);
      const strawHat=walker.style==='straw';
      const knot=walker.style==='resident'||porter;
      const capHeight=walker.style==='traveller'?1.16:.68;
      limb(caps,index,0,1.594,.006,.82,capHeight,.88);
      limb(hairKnots,index,0,1.69,.048,knot?.059:0,knot?.055:0,knot?.06:0);
      limb(hats,index,.018,1.70,.005,strawHat?1:0,strawHat?1:0,strawHat?1:0,.11,-.12);
      necks.setColorAt(index,walker.skin);hairKnots.setColorAt(index,hair);
      limb(props,index,crew?.35:0,porter?1.28:crew?.61:0,porter?.13:.17,porter||crew?1:0,
        porter?1.28:crew?2.6:0,porter||crew?1:0,crew?.55+swing*.61:0,porter?Math.PI/2:crew?.94:0);
      robes.setColorAt(index,walker.fabric);heads.setColorAt(index,walker.skin);
      caps.setColorAt(index,hair);hats.setColorAt(index,straw);belts.setColorAt(index,dark);
      props.setColorAt(index,straw);shadows.setColorAt(index,groundShadow);noses.setColorAt(index,walker.skin);
      for(const [side,sign] of [-1,1].entries()) {
        const counter=swing*sign, partIndex=index*2+side;
        const motion=moving?counter:0, rise=Math.max(0,motion)*.075;
        const arm=porter?.02:crew?-.09:-counter*.095;
        limb(sleeves,partIndex,sign*.202,1.11,arm,.89,.435,.92,-arm*4,sign*.15);
        limb(hands,partIndex,sign*.232,.893,arm*1.88,.037,.066,.042);
        limb(legs,partIndex,sign*.093,.256+rise*.46,motion*.074,1,.41,1,-motion*.36);
        limb(feet,partIndex,sign*.093,.049-bob+rise,motion*.148-.048,.058,.054,.132,motion*.15);
        limb(ears,partIndex,sign*.086,1.524,.004,.015,.032,.019);
        limb(cords,partIndex,sign*.61,1.04,.13+swing*.035,porter?1:0,porter?.49:0,porter?1:0,-swing*.15);
        cords.setColorAt(partIndex,straw);ears.setColorAt(partIndex,walker.skin);scarves.setColorAt(partIndex,cloth);
        legs.setColorAt(partIndex,dark);
        limb(baskets,partIndex,sign*.61,.68,.13+swing*.07,porter?.76:0,porter?.76:0,porter?.75:0,swing*.13);
        sleeves.setColorAt(partIndex,walker.fabric);hands.setColorAt(partIndex,walker.skin);
        feet.setColorAt(partIndex,dark);baskets.setColorAt(partIndex,straw);
      }
      limb(shadows,index,.075,.024-bob,-.034,.326,1,.223);
    }
    for(const [batch,multiplier] of [...batches,[silhouettes,1],[distantHeads,1],[distantCaps,1]]) {
      batch.count=(batch===silhouettes||batch===distantHeads||batch===distantCaps?silhouette:detail)*multiplier;
      batch.instanceMatrix.needsUpdate=true;
      if(batch.instanceColor) batch.instanceColor.needsUpdate=true;
    }
  }
  const board=new T.BoxGeometry();
  const timber=new T.MeshStandardMaterial({color:'#79563c',roughness:.92});
  const keel=new T.MeshStandardMaterial({color:'#514137',roughness:.96,side:T.DoubleSide});
  const canopyColors=['#a39774','#847d67','#a27852','#8d8065'];
  const fittings=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const foam=new T.MeshBasicMaterial({color:'#d7d1b3',transparent:true,opacity:.25,depthWrite:false});
  const wakeShape=new T.PlaneGeometry(.08,4.1);
  wakeShape.rotateX(-Math.PI/2);

  function makeHull(beam,length) {
    const vertices=[],indices=[];
    const profile=[[-1,.055,.46],[-.78,.69,.19],[-.48,.94,.11],[0,1,.08],[.52,.95,.11],[.80,.60,.20],[1,.055,.43]];
    for(const [z,span,raise] of profile) {
      vertices.push(-beam*span/2,.36+raise,z*length/2,-beam*span*.34,.09+raise,z*length/2,0,-.13+raise,z*length/2,
        beam*span*.34,.09+raise,z*length/2,beam*span/2,.36+raise,z*length/2);
    }
    for(let step=0;step<profile.length-1;step++) for(let i=0;i<4;i++){
      const p=step*5+i;
      indices.push(p,p+1,p+5,p+1,p+6,p+5);
    }
    const hull=new T.BufferGeometry();
    hull.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    hull.setIndex(indices);hull.computeVertexNormals();
    return hull;
  }
  function cargoBoat(index,lane,dir,z,moored=false) {
    const group=new T.Group();
    group.name='汴河货船 '+(index+1);
    const grain=moored&&lane>0&&grainWharves.includes(z);
    // Tile 9 shows a long, loaded boat lowering its spar at the arch.
    const lead=index===0;
    const length=lead?19.6:grain?16.4+(index%3)*1.65:[8.8,7.3,10.8,6.6,9.4,13,10.2,5.3][index%8];
    const breadth=2.28+length*.071;
    const skin=new T.MeshStandardMaterial({color:canopyColors[index%canopyColors.length],roughness:.88});
    const hull=new T.Mesh(makeHull(breadth,length),keel);
    group.add(hull);
    function wood(material,x,y,z,w,h,d,geometry=board) {
      const mesh=new T.Mesh(geometry,material);
      mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);
      return mesh;
    }
    wood(timber,0,.46,0,breadth*.79,.142,length*.73);
    for(const side of [-1,1]){
      wood(timber,side*breadth*.39,.59,0,.12,.21,length*.69);
      for(const walk of [-1,1]) wood(keel,side*breadth*.24,.86,(.053+walk*.145)*length,.095,.79,.095);
    }
    const roofGeo=new T.CylinderGeometry(1,1,1,18,1,false,Math.PI/2,Math.PI);
    const awning=wood(skin,0,1.22,length*.053,breadth*.254,length*.305,.82,roofGeo);
    awning.rotation.x=Math.PI/2;
    const rig=new T.Group();
    rig.position.set(0,.50,-length*.215);group.add(rig);
    const height=lead?6.36:grain?4.86:2.90;
    const spread=lead?2.72:1.73;
    const mast=wood(keel,0,height*.5,0,.12,height,.12);
    const crossbar=wood(timber,0,height-.42,.015,spread,.095,.095);
    const rolled=wood(skin,0,height-.56,.045,spread-.07,.23,.15);
    rig.add(mast,crossbar,rolled);
    for(let c=0;c<4;c++){
      const x=(c%2-.5)*breadth*.238,z=(Math.floor(c/2)-.31)*length*.147;
      wood(timber,x,.63,z,.63,.37,.72);
    }
    if(!moored) for(const [i,side] of [-1,1,-1,1].entries()) {
      const ripple=wood(foam,side*(.85+Math.floor(i/2)*.38),.018,length*.55+Math.floor(i/2)*1.7,1,1,1,wakeShape);
      ripple.rotation.y=side*(.19+Math.floor(i/2)*.11);
    }
    for(let i=-3;i<=3;i++){
      const rib=wood(keel,0,1.219,length*(.053+i*.048),breadth*.259,.035,.83,roofGeo);
      rib.rotation.x=Math.PI/2;
    }
    if(grain||lead){
      // Plank-sided hold, deck walkways and lashed bundles along the aft deck.
      for(const s of [-1,1]){
        for(let j=0;j<4;j++)wood(j%2?timber:skin,s*breadth*.24,.67+j*.152,length*.053,.07,.14,length*.30);
        for(let j=-3;j<=3;j++)wood(keel,s*breadth*.258,.95,length*(.053+j*.048),.082,.78,.062);
        for(let j=0;j<3;j++)wood(j===1?keel:timber,s*breadth*.408,.32+j*.106,0,.066,.103,length*.69);
        for(let j=-2;j<=2;j++){
          if(s>0&&(j===0||j===-1))continue;
          const bundle=wood(skin,s*breadth*.325,.63,j*.141*length,.37,.23,length*.108);
          bundle.rotation.z=s*.06;
        }
      }
      for(const side of [-1,1]){
        wood(timber,side*breadth*.43,.71,0,.108,.19,length*.63);
        for(let k=-3;k<=3;k++)wood(keel,side*breadth*.43,.66,k*length*.086,.096,.38,.087);
      }
      for(let i=0;i<7;i++)wood(skin,(i%3-1)*.61,.76+(i>4?.39:0),length*.224+.51*Math.floor(i/3),.54,.42,.60);
    }
    joinFittings(group,fittings);
    scene.add(group);
    return {group,rig,lane,dir,z,length,moored,walkway:breadth*.315,speed:1.72+(index%3)*.16,phase:index*1.9,heading:dir>0?Math.PI:0};
  }
  const traffic=[
    [-8.5,-1,5.2],[7.5,1,-23],[-8.5,-1,65],[7.5,1,42],[-8.5,-1,106],
    [7.5,1,97],[-8.5,-1,-38],[7.5,1,-72],[-8.5,-1,-93],
  ];
  const berths=[
    [1,20],[1,-15],[1,-27],[1,6],[1,-6],
    [-1,101],[-1,88],[-1,72],[-1,50],[-1,8],[-1,25],[-1,-17],[-1,-29],[-1,-43],
  ];
  for(const [i,[lane,dir,z]] of traffic.entries()) vessels.push(cargoBoat(i,lane,dir,flowZ(z)));
  for(const z of grainWharves)vessels.push(cargoBoat(vessels.length,width(z)-5.1,1,z,true));
  for(const [side,oldZ] of berths) {
    const z=flowZ(oldZ);
    vessels.push(cargoBoat(vessels.length,side*(width(z)-3.0),side,z,true));
  }
  function occupied(x,z,ignored) {
    return vessels.some(vessel=>{
      if(vessel===ignored) return false;
      const dx=x-vessel.group.position.x,dz=z-vessel.group.position.z;
      const c=Math.cos(vessel.heading),s=Math.sin(vessel.heading);
      return Math.abs(dx*c-dz*s)<(ignored?3.16:2.61)&&Math.abs(dx*s+dz*c)<vessel.length*.5+(ignored?ignored.length*.5+.66:1.1);
    });
  }
  function moveBoats(time,delta,playerBoat,reduced) {
    for(const vessel of vessels) {
      const {group,lane,dir,length}=vessel;
      const current=.34+.13*(1-T.MathUtils.smoothstep(Math.abs(vessel.z-crossing),7,41));
      const targetSpeed=vessel.moored?0:vessel.speed+dir*current;
      vessel.velocity=T.MathUtils.damp(vessel.velocity??targetSpeed,targetSpeed,1.85,delta);
      const nextZ=vessel.z+dir*vessel.velocity*delta;
      const targetX=waterway(nextZ)+lane;
      // Yield before the oarboat enters a traffic lane.
      const playerNearby=playerBoat&&Math.abs(playerBoat.x-targetX)<4.74&&
        (playerBoat.z-nextZ)*dir>-.7&&Math.abs(playerBoat.z-nextZ)<length*.52+3.8;
      const otherTraffic=occupied(targetX,nextZ,vessel);
      vessel.waiting=playerNearby||otherTraffic;
      if(vessel.waiting) vessel.velocity=0;
      else if(!vessel.moored)vessel.z=nextZ;
      if(Math.abs(vessel.z)>limits.z+24) vessel.z=-dir*(limits.z+24);
      const x=waterway(vessel.z)+lane;
      vessel.rig.rotation.x=vessel.moored?0:-Math.PI*.415*(1-T.MathUtils.smoothstep(Math.abs(vessel.z-crossing),vessel.length*.56+4,vessel.length*.56+16));
      vessel.heading=Math.atan2(x-waterway(vessel.z+dir*.8)-lane,-dir*.8);
      group.position.set(x,-.40+(reduced?0:.027*Math.sin(time*1.85+vessel.phase)),vessel.z);
      group.rotation.set(0,vessel.heading,reduced?0:.011*Math.sin(time*1.31+vessel.phase));
    }
  }
  function update(time,playerBoat=null,reduced=false,viewer=null,playerFoot=null,frustum=null) {
    const delta=lastTime===null?0:T.MathUtils.clamp(time-lastTime,0,.32);
    lastTime=time;
    const steps=Math.max(1,Math.ceil(delta/.08));
    for(let i=1;i<=steps;i++)moveBoats(time-delta+i*delta/steps,delta/steps,playerBoat,reduced);
    for(const v of vessels){
      const dist2=viewer?viewer.distanceToSquared(v.group.position):0;
      personBounds.center.copy(v.group.position);
      personBounds.radius=v.length*.6+2;
      v.group.visible=(!frustum||frustum.intersectsSphere(personBounds))&&(dist2<340**2||viewer.y>110);
      v.rig.visible=dist2<180**2;
      for(const child of v.group.children)if(child.material===foam)child.visible=dist2<110**2&&!v.waiting;
    }
    personBounds.radius=1.55;
    movePeople(time,delta,viewer,playerFoot,frustum);
  }
  // Initialize draw positions before the renderer or collision checks read them.
  for(const vessel of vessels) vessel.group.position.set(waterway(vessel.z)+vessel.lane,-.40,vessel.z);
  for(const walker of streets.filter(walker=>walker.path==='vendor')) placeWalker(walker);
  for(const walker of streets.filter(walker=>walker.path!=='vendor')) placeWalker(walker);
  update(0);
  function toggleCrowd(player){
    expanded=!expanded;
    const visitor=player&&{x:player.x,y:player.y,z:player.z,radius:.32};
    if(visitor)space.add(visitor);
    for(const walker of extra){
      if(expanded) placeWalker(walker);
      else {space.remove(walker.position);walker.active=false;}
    }
    if(visitor)space.remove(visitor);
    counts.people=expanded?walkers.length:primaryCount;
    return expanded;
  }
  counts.boats=vessels.length+1;
  const locations=()=>walkers.filter(w=>w.active||w.path==='crew').map(w=>w.path==='crew'?roadPosition(w,0):w.position);
  return {update,occupied,pedestrianBlocked:(x,y,z,radius)=>space.blocked(x,y,z,radius),counts,toggleCrowd,locations};
}
