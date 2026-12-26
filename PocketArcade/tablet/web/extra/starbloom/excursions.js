'use strict';
Object.assign(SB,(()=>{
  const {T,V,models:{town,ink,notesByRiver,Tide},clamp}=SB;
  function bay(){
    const scene=new T.Scene(),world=town.createWorld(scene);
    scene.traverse(m=>{if(m.isLight)m.intensity/=Math.PI;});
    function floor(x,z,r){
      const y=world.floorAt(x,z);
      return world.blocked(x,z,r,y)?null:y;
    }
    return {scene,stops:town.landmarks.map(p=>({...p,
      name:p.id==='spire'?'云台塔下':p.name,
      yaw:({post:2.04,garden:1.05,bridge:-Math.PI/2,spire:-Math.PI/2})[p.id],
      pitch:p.id==='spire'?.62:0})),spawn:[town.spawn.x,town.spawn.z],yaw:town.spawn.yaw,floor,
      update:(t,cam)=>world.update(t,cam,false),dispose:()=>SB.disposeScene(scene)};
  }
  function painting(config){
    const world=ink.buildScroll(config,notesByRiver(config,ink.riverCenter,ink.riverWidth));
    world.boat.visible=false;world.light(0);
    world.scene.traverse(m=>{if(m.isLight)m.intensity/=Math.PI;});
    const bound=ink.boundsFor(config),z0=config.crossing,x0=ink.riverCenter(config,z0);
    function floor(x,z,r){
      if(Math.abs(x)>bound.x-r||Math.abs(z)>bound.z-r)return null;
      const y=ink.groundAt(config,x,z);
      if(y===null)return null;
      const onBridge=ink.bridgeY(config,x,z)!==null;
      if(onBridge&&Math.abs(z-z0)>3.35-r)return null;
      if(!onBridge&&Math.abs(x-ink.riverCenter(config,z))<ink.riverWidth(config,z)+r)return null;
      if(world.hills.some(h=>((x-h.x)/(h.rx*1.37+r))**2+((z-h.z)/(h.rz*1.37+r))**2<1))return null;
      if(world.solids.some(o=>y<o.h&&Math.abs(o.x-x)<o.w/2+r&&Math.abs(o.z-z)<o.d/2+r))return null;
      return world.pedestrianBlocked(x,y,z,r)?null:y;
    }
    const stops=(world.guide.length?world.guide:world.spots).map(p=>{
      const side=Math.sign(p.x-ink.riverCenter(config,p.z));
      const yaw=p.id==='bridge'?-Math.PI/2:world.guide.length?side*.82:Math.atan2(-side*7,4);
      return {...p,yaw};
    });
    return {scene:world.scene,stops,spawn:[x0-ink.riverWidth(config,z0)*.78,z0],yaw:-Math.PI/2,floor,
      update(t,cam,feet){cam.updateMatrixWorld();world.animate(t,false,null,cam.position,feet,cam);},dispose:world.dispose};
  }

  // The shore, bridge, shader inputs and boat all use Tide Rush's metre coordinates.
  function cruise(id){
    const scene=new T.Scene(),path=Tide.course(id),u=Tide.uniforms();
    Tide.lighting(u,path);
    const world=Tide.build(scene,u,path),boat=Tide.boat(u),wake=Tide.wake(u,true);
    const geo=new T.PlaneGeometry(1,1,90,138),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const f=.5-p.getY(i);p.setXYZ(i,p.getX(i)*(144+1500*f**3),0,21-f*54-1600*f**4);
    }
    const sea=new T.Mesh(geo,new T.ShaderMaterial({uniforms:u,vertexShader:Tide.shaders.seaVertex,
      fragmentShader:Tide.shaders.seaFragment,side:T.DoubleSide}));
    sea.frustumCulled=false;
    scene.add(sea,boat.root,wake.root);
    const mirror=new T.PerspectiveCamera(),flip=new T.Matrix4().makeScale(1,-1,1);
    const reflection=new T.WebGLRenderTarget(480,270);
    u.reflection.value=reflection.texture;
    const floor=(x,z,r)=>z>0||z< -path.length||Math.abs(x-path.center(-z))>path.width(-z)-11-r?null:0;
    let throttle=0;
    const direction=new V();
    function steer(feet,turn,fly,dt){
      throttle=Tide.damp(throttle,clamp(fly,-.45,1)*6,2.6,dt);
      direction.set(-path.slope(-feet.z)*throttle+3*turn,0,throttle).clampLength(0,6);
      const z=clamp(feet.z+direction.z*dt,-path.length,0);
      const width=path.width(-z)-11.5,center=path.center(-z);
      const x=clamp(feet.x+direction.x*dt,center-width,center+width);
      const delta=direction.set(x-feet.x,0,z-feet.z).clampLength(0,6*dt);
      if(floor(feet.x+delta.x,feet.z+delta.z,.3)!==null)feet.add(delta);
    }
    function update(t,cam,feet,yaw,pitch,speed){
      const {x,z}=feet,s=-z,a=-Math.atan(path.slope(s));
      u.time.value=t;world.update(s,t);sea.position.set(path.center(s),0,z);
      boat.root.position.set(x,.05+Math.sin(t*2.1)*.059,z);
      boat.root.rotation.set(Math.sin(t*2)*.011,a,Math.cos(t*1.8)*.018,'YXZ');
      u.hull.value.copy(boat.root.position);
      for(const jet of boat.jets){
        jet.visible=throttle>.4;jet.material.opacity=Math.min(.62,speed*.11);
      }
      wake.root.position.set(x,0,z);wake.root.rotation.y=a;
      wake.root.visible=throttle>.6;wake.uniforms.speed.value=speed/9;
      cam.rotation.set(clamp(pitch-.11,-.78,.09),a+clamp(yaw,-1.06,1.06),0,'YXZ');
      cam.position.set(0,2.3,9.8).applyQuaternion(cam.quaternion).add(feet);
      cam.position.y=Math.max(2.3,cam.position.y);
    }
    function reflect(renderer,cam){
      cam.updateMatrixWorld();mirror.projectionMatrix.copy(cam.projectionMatrix);
      mirror.matrixWorld.multiplyMatrices(flip,cam.matrixWorld).multiply(flip);
      mirror.matrixWorld.decompose(mirror.position,mirror.quaternion,mirror.scale);
      sea.visible=false;renderer.setRenderTarget(reflection);renderer.render(scene,mirror);
      renderer.setRenderTarget(null);sea.visible=true;
    }
    const stops=[['启航点',0],['悬索桥',585],['峡湾中段',path.length*.5],['终点海湾',path.length-75]]
      .map(([name,s])=>({name,x:path.center(s),z:-s}));
    return {scene,stops,floor,steer,brake(){throttle=0;},spawn:[path.center(585),-585],update,reflect,
      dispose(){
        world.dispose();reflection.dispose();u.shore.value.dispose();u.grain.value.dispose();
        SB.disposeScene(scene);
      }};
  }
  function excursion(body,area){
    const map=area.scroll?painting(area.scroll):area.id==='bay'?bay():
      area.track!=null?cruise(area.track):SB.district(area);
    const feet=new V(map.spawn[0],0,map.spawn[1]),step=new V(),before=new V();
    const clear=(x,z,r=.28)=>map.floor(x,z,r)!==null;
    let speed=0,time=0;
    const above=(x,z)=>map.floor(x,z,.22);
    function restore([x,,z]){
      if(!clear(x,z))return false;
      feet.set(x,above(x,z)??0,z);return true;
    }
    function relocate(stop){
      if(!stop)return false;
      map.brake?.();
      for(let i=0;i<128;i++){
        const r=map.steer?0:Math.sqrt(i)*1.12;
        if(restore([stop.x+Math.sin(i*2.4)*r,0,stop.z+Math.cos(i*2.4)*r]))return true;
      }
      return false;
    }
    // Search outward for an open starting point if a pedestrian occupies the entrance.
    for(let i=0;i<180;i++){
      const r=i*.08;
      if(restore([map.spawn[0]+Math.sin(i*2.4)*r,0,map.spawn[1]+Math.cos(i*2.4)*r]))break;
    }
    function walk(cam,turn,fly,yaw,pitch,dt){
      time+=dt;before.copy(feet);
      if(map.steer)map.steer(feet,turn,fly,dt);
      else{
        step.set(turn,0,-fly).clampLength(0,1).multiplyScalar(1.45*dt).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw);
        for(const axis of ['x','z']){
          const old=feet[axis];feet[axis]+=step[axis];
          const y=map.floor(feet.x,feet.z,.28);
          if(y===null||Math.abs(y-feet.y)>.32)feet[axis]=old;
          else feet.y=y;
        }
        cam.position.copy(feet);cam.position.y+=1.66;cam.rotation.set(pitch,yaw,0,'YXZ');
      }
      speed=dt?Math.hypot(feet.x-before.x,feet.z-before.z)/dt:0;
      map.update?.(time,cam,feet,yaw,pitch,speed);
    }
    return {body,scene:map.scene,area,feet,walk,restore,above,clear,stops:map.stops,relocate,dispose:map.dispose,
      yaw:map.yaw||0,reflect:map.reflect,get speed(){return speed;}};
  }
  return {excursion};
})());
