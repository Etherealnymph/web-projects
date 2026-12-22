'use strict';
Object.assign(SB,(()=>{
  const {T,V,R}=SB,{sin,cos,hypot}=Math;
  const plans={house:['小屋',3.6],tree:['花树',.85],tower:['望星塔',2.8],lamp:['灯笼',.55],garden:['花圃',1.6],...SB.infrastructure};
  const canLand=o=>o&&['GAS','RINGED','ROCK','OCEAN'].includes(o.kind);

  // Each body has a local, metre-scale settlement. All meshes are batched by primitive.
  function settlement(body,buildings,compact){
    const earth=body.id==='ocean',red=body.id==='mars',scene=new T.Scene();
    const seed=body.id.split('').reduce((s,c)=>s*31+c.charCodeAt(0),7);
    const rng=R(seed),temp=new T.Object3D(),obstacles=[];
    scene.background=new T.Color(earth?0x92d6ed:red?0xa36359:0x172146);
    scene.fog=new T.FogExp2(earth?0xf9e4cb:red?0xe49771:0x564879,earth?.008:.007);
    const sun=new T.DirectionalLight(0xffefcc,1.05);sun.position.set(-42,60,33);
    scene.add(new T.HemisphereLight(0xfff8ec,0x937ca0,.79),sun);
    const shapes={
      block:new T.BoxGeometry(),ball:new T.IcosahedronGeometry(1,0),
      trunk:new T.CylinderGeometry(.78,1,1,8),pine:new T.ConeGeometry(1,1,8),
      roof:new T.ConeGeometry(1,1,4).rotateY(Math.PI/4),shade:new T.CircleGeometry(1,16).rotateX(-Math.PI/2)
    };
    const material=new T.MeshLambertMaterial({flatShading:true});
    const shadow=new T.MeshBasicMaterial({transparent:true,opacity:.19,depthWrite:false});
    const batches=new Map();
    const pivot=new V(),north=new V(0,1,0);
    let facing=0;
    function add(type,color,x,y,z,w,h,d,angle=0){
      temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(0,angle,0);
      if(facing){
        temp.position.sub(pivot).applyAxisAngle(north,facing).add(pivot);
        temp.rotation.y+=facing;
      }
      temp.updateMatrix();
      if(!batches.has(type))batches.set(type,[]);
      batches.get(type).push([temp.matrix.clone(),color]);
    }
    function flush(parent){
      for(const [type,entries] of batches){
        const mesh=new T.InstancedMesh(shapes[type],type==='shade'?shadow:material,entries.length);
        entries.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c));});
        parent.add(mesh);
      }
      batches.clear();
    }
    const turf=earth?0x6fb571:red?0xc9744e:0x736c91;
    add('block',turf,0,-.5,0,380,1,380);
    const water=(x,z)=>earth&&((x-17)/21)**2+((z+12)/12)**2<1&&Math.abs(x)>1.9;
    const path=(x,z)=>Math.abs(x)<2.6||Math.abs(z-5)<2.5||Math.abs(z+31)<2.5;
    const colors=[0xffbcbc,0xf2748e,0xffdb8f,0xffe8d2];
    function tree(x,z,k,blossom){
      add('trunk',0x674537,x,1.55*k,z,.24*k,3.1*k,.24*k);
      add('shade',0x202839,x+.32,.03,z,1.9*k,1,1.4*k);
      for(let i=0;i<6;i++){
        const r=i===5?0:1.12*k;
        add('ball',blossom?[0xff8ba8,0xffabc1,0xffd3d9][i%3]:[0x40956e,0x64b777,0x94c769][i%3],
          x+r*cos(i*1.257),(i===5?4.48:3.17+.45*sin(i*4))*k,z+r*sin(i*1.257),1.64*k,1.32*k,1.6*k,i);
      }
    }
    function structure({type,x,z,angle=0}){
      const radius=plans[type][1];
      obstacles.push({x,z,r:radius});
      add('shade',0x342843,x+.3,.037,z,radius*1.22,1,radius*1.18);
      if(type==='tree')tree(x,z,1,true);
      if(type==='lamp'){
        add('trunk',0x683949,x,1.4,z,.09,2.8,.09);
        add('ball',0xff8d47,x,2.81,z,.41,.53,.41);
        add('roof',0x374564,x,3.36,z,.82,.35,.82);
      }
      if(type==='garden'){
        add('trunk',0xb47257,x,.18,z,1.65,.36,1.65);
        for(let j=0;j<32;j++){
          const r=Math.sqrt(j/32)*1.23,dx=r*cos(j*2.4),dz=r*sin(j*2.4);
          add('trunk',0x2a8660,x+dx,.5,z+dz,.04,.44,.04);
          add('ball',colors[j%4],x+dx,.74+.09*sin(j),z+dz,.21,.22,.2);
        }
      }
      if(type==='house'||type==='tower'){
        pivot.set(x,0,z);facing=angle;
        const floors=type==='tower'?4:1;
        for(let j=0;j<floors;j++){
          const w=floors===1?5:3.84-j*.45,y=j*3;
          add('block',0xffe2b9,x,y+1.46,z,w,2.92,w*.81);
          add('block',0x904454,x,y+2.78,z,w+.18,.22,w*.81+.18);
          add('roof',floors===1?0x386583:0x504865,x,y+3.7,z,w*.91,1.81,w*.78);
          add('ball',0xffc758,x,y+4.66,z,.15,.29,.15);
          for(const sign of [-1,1]){
            add('block',0x5b3e4b,x+sign*w*.47,y+1.47,z+w*.397,.15,2.94,.18);
            add('block',0x84434b,x+sign*w*.31,y+1.63,z+w*.41,w*.2,1.15,.1);
            add('block',0xffb14b,x+sign*w*.31,y+1.63,z+w*.43,w*.16,.94,.08);
            add('block',0x833b34,x+sign*w*.31,y+1.63,z+w*.45,.055,1,.055);
          }
          for(const sign of [-1,1]){
            add('block',0x633b43,x+sign*w*.501,y+1.52,z,.09,1.18,w*.33);
            add('block',0xffbf69,x+sign*w*.52,y+1.52,z,.05,.99,w*.29);
            for(const q of [-1,0,1])add('block',0x834132,x+sign*w*.534,y+1.52,z+w*q*.082,.07,1.08,.055);
          }
          add('block',0x904854,x,y+1.12,z+w*.41,w*.22,2.24,.13);
        }
        facing=0;
      }
    }
    for(let i=0;i<85;i++){
      const a=i*2.39996,r=122+rng()*47,h=12+rng()*43;
      add('pine',earth?0x649994:red?0x99574e:0x504572,r*cos(a),h*.48,r*sin(a),31,h,28,a);
      if(earth&&h>45)add('pine',0xfff6e8,r*cos(a),h*.91,r*sin(a),6.3,h*.2,5.8,a);
    }
    if(earth){
      for(let i=0;i<27;i++){
        const x=rng()*210-105,y=24+rng()*24,z=rng()*196-98;
        for(let j=0;j<5;j++)add('ball',0xfff6ec,x+3*j,y+sin(j)*1.6,z,6,2.7+rng(),4);
      }
      add('trunk',0x36b5c2,17,-.017,-12,23.6,.086,13.5);
      for(let i=0;i<94;i++){
        const x=17+rng()*40-20,z=-12+rng()*22-11;
        if(water(x,z))add('block',0xafe7db,x,.036,z,.2+rng()*1.3,.01,.054);
      }
      for(let i=-110;i<=110;i++){
        const c=i%2?0xddbc91:0xead2ad;
        if(i>-25&&i<1){
          add('block',0xab6850,0,.075,i,4,.15,.97);
          for(const x of [-1.94,1.94]){
            if(i%3===0)add('trunk',0xbe4642,x,.63,i,.099,1.22,.099);
            add('block',0xcc5750,x,1.06,i,.105,.103,1.01);
          }
        }else add('block',c,0,.009,i,4.1,.018,.98);
        for(const z of [5,-31])add('block',c,i,.012,z,.97,.024,3.6);
      }
      for(const x of [-23,-13,-7,9,21,32]){
        structure({type:'house',x,z:-38});
        if(x<0)structure({type:'house',x,z:-5});
      }
      structure({type:'tower',x:7,z:-27});
      for(let i=0;i<1800;i++){
        const x=rng()*165-82,z=rng()*161-80;
        if(path(x,z)||water(x,z))continue;
        add('ball',i%3===0?colors[i%4]:0xa6c85f,x,.075,z,.11,.15,.12);
      }
    }else{
      const sky=new T.Mesh(new T.SphereGeometry(12,32,16),new T.MeshBasicMaterial({color:red?0xffdb93:0xb6d6ff,fog:false}));
      sky.position.set(44,41,-127);scene.add(sky);
      for(let i=0;i<750;i++)add('ball',0xe6e6ff,rng()*320-160,rng()*90+5,rng()*320-160,.12,.12,.12);
    }
    if(earth){
      for(let j=0;j<3400;j++){
        const x=60*rng()-30,z=57*rng()-32;
        if(path(x,z)||water(x,z))continue;
        add('pine',j%4?0x71a550:0xbcda6b,x,.062,z,.03,.08+rng()*.21,.046,j);
      }
      for(let i=0;i<10;i++){
        const x=21+(i*7.43)%13,z=-11+Math.sin(i*3.81)*5;
        add('ball',0x61ad70,x,.057,z,.35,.038,.45);
        add('ball',0xff8a98,x,.18,z,.18,.18,.22);
      }
    }
    for(let i=0;i<465;i++){
      const x=rng()*208-104,z=rng()*208-104;
      if(!earth&&Math.abs(x)<=17&&Math.abs(z)<=23)continue;
      if(path(x,z)||water(x,z)||hypot(x,z-12)<10||obstacles.some(o=>hypot(o.x-x,o.z-z)<o.r+1))continue;
      const k=.59+rng()*.85;
      if(earth)tree(x,z,k,i%3===0);
      else add('ball',red?0x934441:0x82769d,x,.56*k,z,k,k*.91,.92*k,i);
      obstacles.push({x,z,r:earth?.37*k:k});
    }
    flush(scene);
    const fixed=obstacles.length,built=SB.group(scene),works=SB.waterworks(buildings,add);
    function rebuild(){
      for(const o of built.children)o.dispose();
      built.clear();obstacles.length=fixed;
      for(const o of buildings)if(!SB.infrastructure[o.type])structure(o);
      works.rebuild();flush(built);
    }
    rebuild();
    const marker=new T.Mesh(new T.RingGeometry(.93,1,64),new T.MeshBasicMaterial({color:0xffed8a,side:T.DoubleSide}));
    marker.rotation.x=-Math.PI/2;marker.visible=false;scene.add(marker);
    const square=new T.Mesh(new T.PlaneGeometry(6,6).rotateX(-Math.PI/2),
      new T.MeshBasicMaterial({transparent:true,opacity:.36,depthWrite:false}));
    scene.add(square);square.visible=false;
    const feet=new V(0,0,12),ahead=new V(),step=new V();
    function clear(x,z,r=.26){
      if(Math.max(Math.abs(x),Math.abs(z))>100-r||water(x,z)||works.blocks(x,z,r))return false;
      if(earth&&r>.4&&((x-17)/(21+r))**2+((z+12)/(12+r))**2<1)return false;
      if(earth&&z>=-25&&z<1&&Math.abs(x)>1.6&&Math.abs(x)<2.3)return false;
      return !obstacles.some(o=>hypot(o.x-x,o.z-z)<o.r+r);
    }
    function restore([x,,z]){
      if(clear(x,z)){feet.set(x,0,z);return true;}
      // A later construction may cover the default landing spot. Leave enough
      // clearance to walk away in any direction, including at the edge of a plot.
      for(let radius=1;radius<=200;radius++){
        const samples=Math.ceil(2*Math.PI*radius);
        for(let j=0;j<samples;j++){
          const a=j*2*Math.PI/samples,px=x+radius*sin(a),pz=z+radius*cos(a);
          if(clear(px,pz,1)){feet.set(px,0,pz);return true;}
        }
      }
      return false;
    }
    restore(feet.toArray());
    let selected='',speed=0;
    function aim(yaw){
      if(SB.infrastructure[selected]){
        const ok=works.preview(selected,feet,yaw,ahead,obstacles);
        square.position.set(ahead.x,.22,ahead.z);
        square.material.color.set(ok?0x56ffb1:0xff473a);return ok;
      }
      const r=plans[selected][1],reach=r+5.8;
      ahead.set(Math.round(feet.x-reach*sin(yaw)),0,Math.round(feet.z-reach*cos(yaw)));
      marker.position.set(ahead.x,.18,ahead.z);marker.scale.setScalar(r);
      const ok=clear(ahead.x,ahead.z,r)&&!(earth&&(Math.abs(ahead.x)<2.1+r||Math.abs(ahead.z-5)<1.8+r||Math.abs(ahead.z+31)<1.8+r));
      marker.material.color.set(ok?0x65ffb2:0xff635f);return ok;
    }
    function walk(cam,turn,fly,yaw,pitch,dt){
      step.set(turn,0,-fly).clampLength(0,1).multiplyScalar(1.45*dt).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw);
      const oldX=feet.x,oldZ=feet.z;
      if(clear(feet.x+step.x,feet.z,.26))feet.x+=step.x;
      if(clear(feet.x,feet.z+step.z,.26))feet.z+=step.z;
      speed=dt?hypot(feet.x-oldX,feet.z-oldZ)/dt:0;
      cam.position.copy(feet);cam.position.y=earth&&feet.z>=-25&&feet.z<1&&Math.abs(feet.x)<2?1.81:1.66+works.height(feet.x,feet.z);
      cam.rotation.set(pitch,yaw,0,'YXZ');
      if(selected)aim(yaw);
    }
    function findSite(yaw){
      for(let j=0;j<36;j++){
        const a=yaw+(j%2?-1:1)*Math.ceil(j/2)*Math.PI/18;
        if(aim(a))return a;
      }
      return yaw;
    }
    return {body,scene,feet,walk,findSite,clear,restore,above:()=>0,
      get speed(){return speed;},get selected(){return selected;},
      select(type){selected=type;square.visible=!!SB.infrastructure[type];marker.visible=!!type&&!square.visible;},
      place(yaw){
        if(!selected||!aim(yaw))return selected==='bridge'?'请面向附近未架桥的河道':'红色范围无法建设，请对准空地';
        if(buildings.length>=100)return '本地已建满 100 件设施';
        const angle=selected==='bridge'?works.angle(ahead.x,ahead.z,yaw):yaw;
        buildings.push({type:selected,x:ahead.x,z:ahead.z,angle});rebuild();return '';
      },
      undo(){if(!buildings.length)return false;
        const last=buildings.at(-1);
        if(last.type==='bridge'&&Math.max(Math.abs(last.x-feet.x),Math.abs(last.z-feet.z))<3.35)return false;
        buildings.pop();rebuild();return true;},
      dispose(){
        scene.traverse(m=>{if(m.isInstancedMesh)m.dispose();if(m.isMesh&&!m.isInstancedMesh){m.geometry.dispose();m.material.dispose();}});
        Object.values(shapes).forEach(s=>s.dispose());material.dispose();shadow.dispose();
      }
    };
  }
  return {settlement,plans,canLand};
})());
