(function(I,G){
  'use strict';
  const {PI,min,max,hypot,sin,cos}=Math;
  const {clamp,lerp}=I,V=G.Vector3;
  const damp=(a,b,dt,rate=10)=>lerp(a,b,1-Math.exp(-dt*rate));
  const teamColor=[0x39c9ff,0xff6759];
  const ringGeo=new G.RingGeometry(3.343,3.571,55).rotateX(-PI/2);
  const pinGeo=new G.ConeGeometry(.877,1.32,3).rotateX(-PI/2);
  const ghostMats=[0x66f8cd,0xff6951].map(color=>new G.MeshBasicMaterial({color,transparent:true,opacity:.57,depthWrite:false}));
  function lights(scene){
    const sky=new G.HemisphereLight(0xdbe9fd,0x879bb3,.83);
    const sun=new G.DirectionalLight(0xffe4b4,1.17);
    sun.position.set(-143,155,61);
    scene.add(sky,sun);
    return {sky,sun};
  }
  function shadowMap(){
    const c=document.createElement('canvas');c.width=c.height=96;
    const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,4,48,48,46);
    g.addColorStop(0,'#000c');g.addColorStop(.63,'#0006');g.addColorStop(1,'#0000');ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
    return new G.CanvasTexture(c);
  }
  const shadowTex=shadowMap(),plane=new G.PlaneGeometry(1,1).rotateX(-PI/2);
  const shadowMat=new G.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity:.69});
  const wakeMat=new G.MeshBasicMaterial({color:0xdaf9ff,transparent:true,opacity:.49,depthWrite:false});
  const ringMats=[...teamColor,0xffde77].map(color=>new G.MeshBasicMaterial({color,transparent:true,depthWrite:false}));
  const lineMat=new G.LineDashedMaterial({color:0x87eaff,dashSize:1.66,gapSize:1.046,transparent:true,opacity:.87,depthTest:false});
  const markers=[0xfff7a6,0x7af3b0,0xff9577].map(color=>new G.MeshBasicMaterial({color,transparent:true,depthWrite:false}));
  class World{
    constructor(canvas){
      this.renderer=new G.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
      this.renderer.shadowMap.enabled=true;
      this.renderer.shadowMap.type=G.PCFSoftShadowMap;
      this.renderer.shadowMap.autoUpdate=false;
      this.renderer.setClearColor(0x000000,0);
      this.canvas=canvas;this.scene=new G.Scene();
      this.lighting=lights(this.scene);
      const sun=this.lighting.sun;sun.castShadow=true;
      Object.assign(sun.shadow.camera,{left:-138,right:138,top:138,bottom:-138,near:30,far:448});
      sun.shadow.camera.updateProjectionMatrix();
      sun.shadow.mapSize.set(2048,2048);
      sun.shadow.bias=-.00026;sun.shadow.normalBias=.14;
      this.cam=new G.PerspectiveCamera(42,1,.36,900);
      this.ray=new G.Raycaster();this.floor=new G.Plane(new V(0,1,0),-2.5);
      this.models=new Map();this.actors=new Map();this.pulses=[];
      this.time=0;this.quality='auto';this.scale=1;this.temp=new V();
      this.targetRing=new G.Mesh(ringGeo,markers[0]);this.scene.add(this.targetRing);
      this.targetRing.visible=false;
      this.current={};this.home(true);this.resize();
    }
    resize(){
      const w=innerWidth,h=innerHeight,quality=this.quality;
      this.cam.aspect=w/h;this.cam.updateProjectionMatrix();
      const limit=Math.sqrt((quality==='fine'?6800000:quality==='low'?1480000:3890000)/(w*h));
      const dpr=min(limit,quality==='fine'?max(1.34,min(devicePixelRatio,2)):quality==='low'?1:min(devicePixelRatio,1.8)*this.scale);
      this.renderer.setPixelRatio(dpr);this.renderer.setSize(w,h,false);
      this.renderer.shadowMap.needsUpdate=true;
    }
    home(immediate=false){
      const narrow=innerWidth/innerHeight<1.21;
      const portrait=innerWidth/innerHeight<.92;
      this.goal=portrait?{x:-17,z:11,dist:clamp(152*innerHeight/innerWidth,215,330),yaw:-1.19,angle:1.042}:
        {x:0,z:narrow?29:28,dist:narrow?226:192,yaw:0,angle:narrow?.936:.762};
      if(immediate)this.current={...this.goal};
    }
    center(x,z,dist){
      this.goal.x=clamp(x,-126,126);this.goal.z=clamp(z,-104,104);
      if(dist)this.goal.dist=clamp(dist,12,310);
    }
    pan(dx,dz){
      const a=this.goal.yaw;
      this.center(this.goal.x+cos(a)*dx+sin(a)*dz,this.goal.z-sin(a)*dx+cos(a)*dz);
    }
    zoom(f){this.goal.dist=clamp(this.goal.dist*f,12,310);}
    project(x,y,z){
      const v=this.temp.set(x,y,z).project(this.cam);
      return {x:(v.x+1)*innerWidth*.5,y:(1-v.y)*innerHeight*.5,visible:v.z>0&&v.z<1};
    }
    unproject(x,y){
      this.ray.setFromCamera({x:x/innerWidth*2-1,y:-y/innerHeight*2+1},this.cam);
      return this.ray.ray.intersectPlane(this.floor,new V());
    }
    model(def,side){
      const id=def.id+':'+side;
      if(!this.models.has(id))this.models.set(id,I.model(def,side));
      return this.models.get(id).clone();
    }
    thumbnails(){
      const r=this.renderer,scene=new G.Scene(),cam=new G.OrthographicCamera(-1,1,1,-1,.1,200);
      const {sun,sky}=lights(scene);
      sun.position.set(-6,10,-5);sun.intensity=1.68;sky.intensity=1.02;
      cam.position.set(12,8.69,-18);cam.lookAt(0,0,0);
      const aspect=1.81;
      const box=new G.Box3(),center=new V();
      const images=[];
      r.setPixelRatio(1);r.setSize(280,155,false);
      for(const def of I.units){
        const o=this.model(def,1);scene.add(o);
        box.setFromObject(o);box.getCenter(center);o.position.sub(center);
        o.updateMatrixWorld(true);cam.updateMatrixWorld(true);
        box.makeEmpty();
        o.traverse(m=>{
          if(!m.geometry)return;
          m.geometry.computeBoundingBox();
          const matrix=new G.Matrix4().multiplyMatrices(cam.matrixWorldInverse,m.matrixWorld);
          box.union(m.geometry.boundingBox.clone().applyMatrix4(matrix));
        });
        const L=max((box.max.x-box.min.x)/aspect,box.max.y-box.min.y)*.552;
        const x=(box.min.x+box.max.x)*.5,y=(box.min.y+box.max.y)*.5;
        Object.assign(cam,{left:x-L*aspect,right:x+L*aspect,top:y+L,bottom:y-L});
        cam.updateProjectionMatrix();r.render(scene,cam);
        images.push(this.canvas.toDataURL('image/png'));scene.remove(o);
      }
      this.resize();return images;
    }
    set(state){
      this.hideGhost();
      if(this.terrain){
        this.scene.remove(this.terrain.root);this.terrain.dispose();
        for(const b of this.bases){
          this.scene.remove(b.root);
          b.root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==I.surface)o.material.dispose();});
        }
        this.actors.forEach(a=>this.drop(a));
        this.actors.clear();
        for(const p of this.pulses){this.scene.remove(p.o);p.o.material.dispose();}
        this.pulses=[];
      }
      this.state=state;
      this.terrain=I.terrain(state.map);
      this.scene.background=new G.Color(this.terrain.pal.sky);
      this.scene.fog=new G.Fog(this.scene.background,155,434);
      this.lighting.sun.color.setHex([0xffefd0,0xffdab3,0xf0f6ff][state.map.id]);
      this.scene.add(this.terrain.root);
      this.bases=state.map.nodes.map(n=>I.station(n));
      for(const b of this.bases)this.scene.add(b.root);
      this.renderer.shadowMap.needsUpdate=true;
      this.home(true);
    }
    hideGhost(){
      if(this.ghost){this.scene.remove(this.ghost);this.ghost=null;}
      this.targetRing.visible=false;
    }
    preview(def,site,valid,point){
      if(!site){this.hideGhost();return;}
      if(!this.ghost||this.ghost.userData.key!==def.id){
        this.hideGhost();this.ghost=this.model(def,1);this.ghost.userData.key=def.id;
        this.scene.add(this.ghost);
      }
      this.ghost.traverse(o=>{if(o.isMesh){o.material=ghostMats[valid?0:1];o.castShadow=false;}});
      const a=point?Math.atan2(point.x-site.x,point.z-site.z):.67;
      const d=def.kind==='sea'?site.r+5:point?clamp(I.dist(point,site),5,.71*site.r):.49*site.r;
      this.ghost.position.set(site.x+sin(a)*d,def.kind==='air'?11:def.kind==='sea'?.19:2.74,site.z+cos(a)*d);
      this.targetRing.position.set(site.x,3.32,site.z);this.targetRing.scale.setScalar(site.r*.214);
      this.targetRing.visible=true;this.targetRing.material=markers[valid?1:2];
    }
    pulse(x,z,side,size=3.8){
      const o=new G.Mesh(ringGeo,ringMats[side===1?0:side===-1?1:2].clone());
      o.position.set(x,3.52,z);
      this.pulses.push({o,size,start:this.time});this.scene.add(o);
    }
    make(u){
      const body=this.model(u.def,u.side),root=new G.Group();
      body.traverse(m=>{m.castShadow=false;});
      const shadow=new G.Mesh(plane,shadowMat),ring=new G.Mesh(ringGeo,ringMats[u.side===1?0:1]);
      const air=u.def.kind==='air',water=u.def.kind==='sea';
      shadow.scale.set(air?9:water?7:6,1,air?12:water?13:9);
      root.add(body,shadow,ring);
      const wake=new G.Group();
      if(water)for(let d of [-1,1]){
        const side=new G.Mesh(plane,wakeMat);side.scale.set(.69,1,8.6);
        side.position.set(3.45*d,.241,5.692);side.rotation.y=d*.351;wake.add(side);
      }
      root.add(wake);this.scene.add(root);
      const path=new G.Line(new G.BufferGeometry(),lineMat);this.scene.add(path);path.renderOrder=6;
      const a={u,root,body,shadow,ring,path,wake,air,water,rotors:body.children.filter(o=>o.userData.rotor)};
      this.actors.set(u.uid,a);return a;
    }
    drop(a){this.scene.remove(a.root,a.path);a.path.geometry.dispose();}
    updateArmy(selected,planning,alpha){
      const s=this.state,t=this.time;
      this.actors.forEach((a,id)=>{if(!s.army.includes(a.u)){this.drop(a);this.actors.delete(id);}});
      for(const u of s.army){
        const a=this.actors.get(u.uid)||this.make(u);
        const {body,root,shadow,ring,air,water,wake}=a;
        const selectedNow=selected.has(u.uid);
        const x=lerp(u.oldX??u.x,u.x,alpha),z=lerp(u.oldZ??u.z,u.z,alpha),yaw=lerp(u.oldYaw??u.yaw,u.yaw,alpha);
        const para=u.def.model==='para';
        const flying=air&&(!para||u.route.length>0);
        if(u.def.id===0||u.def.branch===5)I.animate(body,t,!planning&&!!u.pace&&!para,flying);
        const y=water?.108:flying?0:this.terrain.spot(x,z).surface;
        let airY=flying?10.15+(u.uid%4)*.95+sin(t*1.651+u.uid)*.481:0;
        if(para&&flying)airY=lerp(2.73,airY,clamp(I.dist(u,u.route[0])/24,0,1));
        const py=y+airY+(water?.14*sin(t*2.221+u.uid):0);
        root.position.set(x,0,z);
        body.position.y=py;
        body.rotation.set(flying?-.034:0,yaw,water||flying?.031*sin(t*1.637+u.uid):0,'YXZ');
        for(const blade of a.rotors)blade.rotation.y=t*21+u.uid;
        shadow.position.set(flying?3:0,(flying?max(.106,this.terrain.height(x+3,z-2)):y)+.129,flying?-2:0);
        shadow.rotation.y=yaw;
        wake.visible=water&&!!u.pace;wake.rotation.y=yaw;
        ring.position.y=py+(flying?-1.07:.242);
        ring.visible=selectedNow||planning&&u.side===1;
        ring.scale.setScalar((air||water?1.48:1.14)*(selectedNow?1.12:1));
        ring.material=selectedNow?ringMats[2]:ringMats[0];
        a.screen=this.project(x,py+2.08,z);
        a.tag=this.project(x,py+(air?3.44:4.15),z);
        a.path.visible=(selectedNow||planning)&&u.side===1&&!!u.route.length;
        if(a.path.visible){
          const points=[new V(u.x,py+.59,u.z),...u.route.map(p=>new V(p.x,air?10:water?.38:5.78,p.z))];
          const hash=u.route.length+':'+u.start+':'+u.dest+':'+u.route.at(-1).x+':'+u.route.at(-1).z;
          if(a.pathHash!==hash){
            a.path.geometry.dispose();a.path.geometry=new G.BufferGeometry().setFromPoints(points);
            a.pathHash=hash;a.path.computeLineDistances();a.path.frustumCulled=false;
          }else{
            a.path.geometry.attributes.position.setXYZ(0,...points[0].toArray());
            a.path.geometry.attributes.position.needsUpdate=true;
          }
        }
      }
    }
    draw(dt,selected,planning,alpha=1){
      const c=this.current,g=this.goal,cam=this.cam;
      for(const key of ['x','z','dist','angle','yaw'])c[key]=damp(c[key],g[key],dt,12);
      const h=c.dist*cos(c.angle);
      const tracked=this.follow&&this.actors.get(this.follow);
      const aim=tracked?tracked.body.position.y+.45:clamp((46-c.dist)/22,0,1)*2.45;
      this.aimHeight=damp(this.aimHeight||0,aim,dt,12);
      cam.position.set(c.x+h*sin(c.yaw),this.aimHeight+c.dist*sin(c.angle),c.z+h*cos(c.yaw));
      cam.lookAt(c.x,this.aimHeight,c.z);cam.updateMatrixWorld();
      const extra=max(0,c.dist-225);
      this.scene.fog.near=155+extra;this.scene.fog.far=434+extra;
      this.terrain.distance.value=extra;
      this.time+=dt;
      this.terrain.update(this.time);this.bases.forEach(b=>b.update(this.time));
      this.updateArmy(selected,planning,alpha);
      this.pulses=this.pulses.filter(p=>{
        const f=(this.time-p.start)/.87;
        if(f>1){this.scene.remove(p.o);p.o.material.dispose();return false;}
        p.o.scale.setScalar(.52+f*p.size);p.o.material.opacity=1-f;return true;
      });
      this.renderer.render(this.scene,cam);
    }
  }
  I.World=World;
})(Isles,THREE);
