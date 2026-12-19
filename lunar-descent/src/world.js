// Scene management, camera rig and dust. Physics stays in flight.js.
(function(root){
  'use strict';
  const F=Flight, T=THREE, {clamp}=F, {smooth}=LunaTerrain;
  const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const up=vec(0,1,0);
  function environment() {
    const w=256,h=128, pixels=new Float32Array(w*h*4);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/w,v=y/h;
      const strip=(a,b,s,t)=>Math.exp(-(((u-a)/s)**6+((v-b)/t)**6));
      const studio=2.2*strip(0.38,0.74,0.13,0.044)+2.2*strip(0.81,0.515,0.043,0.27)+
        1.8*strip(0.64,0.32,0.17,0.04)+1.7*strip(0.22,0.65,0.04,0.229)+3*strip(0.05,0.67,0.027,0.26);
      const fill=v<0.5?0.21-0.24*v:0.024;
      const k=(x+y*w)*4;
      pixels[k]=studio+fill;pixels[k+1]=studio+fill*1.025;pixels[k+2]=studio+fill*1.15;pixels[k+3]=1;
    }
    const tex=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType);
    tex.mapping=T.EquirectangularReflectionMapping;
    tex.needsUpdate=true;
    return tex;
  }
  function particles(count) {
    const g=new T.BufferGeometry(), a=new Float32Array(count*4), rnd=LunaTerrain.random(741);
    for(let i=0;i<a.length;i++)a[i]=rnd();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));
    g.setAttribute('seed',new T.BufferAttribute(a,4));
    const mat=new T.ShaderMaterial({
      uniforms:{
        time:{value:0},strength:{value:0},pixel:{value:1},hit:{value:-1}
      },
      transparent:true, depthWrite:false,
      vertexShader:`
        attribute vec4 seed;
        uniform float time,strength,pixel,hit;
        varying vec3 tint;
        varying float alpha;
        void main() {
          float ang=seed.x*6.283185;
          float t=fract(time*(.76+seed.w)+seed.z);
          float r=1.1+t*(6.+seed.y*14.);
          float y=.036+4.*t*(1.-t)*(.06+seed.w*seed.w*.65);
          alpha=(1.-t)*strength*.73;
          tint=mix(vec3(.34,.35,.4),vec3(.93,.875,.76),seed.y);
          if(hit>=0.){
            t=hit;
            r=.65+t*(.6+seed.y*9.);
            y=.51+(seed.z*4.4)*t-.81*t*t;
            alpha=smoothstep(0.,.22,y)*max(0.,1.-t*.46);
            tint=mix(vec3(.71,.71,.7),vec3(1.,.55,.14),step(.74,seed.w));
          }
          vec3 p=vec3(r*cos(ang),y,r*sin(ang));
          vec4 mv=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*mv;
          gl_PointSize=clamp(pixel*(.18+seed.w*.82)*(hit>=0.?82.:38.)/max(.1,-mv.z),1.,8.);
        }`,
      fragmentShader:`
        varying vec3 tint;
        varying float alpha;
        void main(){
          float v=length(gl_PointCoord-.5);
          gl_FragColor=vec4(tint,alpha*(1.-smoothstep(.11,.5,v)));
        }`
    });
    const points=new T.Points(g,mat);
    points.frustumCulled=false;
    return points;
  }
  function buildEcho(){
    // A sparse line model, drawn in the original pose for a visual before / after.
    const points=[];
    const seg=(a,b)=>points.push(...a,...b);
    let prev;
    for(const [y,r] of [[-1.83,.71],[-1.23,.41],[-.92,1.65],[.16,1.72],[.36,1.3],[1.21,1.31],[1.83,1.02],[2,.7]]){
      const loop=[];
      for(let i=0;i<8;i++){
        const angle=F.YAW+(i+.5)*Math.PI/4;
        loop.push([Math.sin(angle)*r,y,Math.cos(angle)*r]);
      }
      for(let i=0;i<8;i++){
        seg(loop[i],loop[(i+1)%8]);
        if(prev)seg(prev[i],loop[i]);
      }
      prev=loop;
    }
    for(let i=0;i<4;i++){
      const a=F.YAW+i*Math.PI/2;
      const p=[Math.sin(a)*F.LEG,-F.BASE+.12,Math.cos(a)*F.LEG];
      seg([Math.sin(a)*1.68,0,Math.cos(a)*1.68],p);
      for(const j of [-1,1])seg([Math.sin(a+j*.65)*1.6,-.85,Math.cos(a+j*.65)*1.6],p);
      for(let j=0;j<10;j++){
        const joint=k=>[p[0]+.37*Math.sin(k*Math.PI/5),p[1],p[2]+.37*Math.cos(k*Math.PI/5)];
        seg(joint(j),joint(j+1));
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    return new T.LineSegments(geo,new T.LineBasicMaterial({
      color:0xff8d4b,transparent:true,depthWrite:false,toneMapped:false
    }));
  }
  class World {
    constructor(canvas,quality) {
      this.low=quality==='low';
      this.canvas=canvas;
      const renderer=this.renderer=new T.WebGLRenderer({canvas,antialias:!this.low,alpha:false,powerPreference:'high-performance'});
      renderer.toneMapping=T.ACESFilmicToneMapping;
      renderer.toneMappingExposure=0.94;
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=T.PCFShadowMap;
      this.scene=new T.Scene();
      this.scene.environment=environment();
      this.camera=new T.PerspectiveCamera(43,1,0.13,29000);
      this.sky=Surface.sky();
      this.scene.add(this.sky);
      this.grain=Surface.regolith();
      this.halo=Lander.haloTexture();
      this.sun=new T.DirectionalLight(0xfff3de,5.1);
      this.sun.castShadow=true;
      this.sun.shadow.mapSize.set(1024,1024);
      const cam=this.sun.shadow.camera;
      Object.assign(cam,{left:-9,right:9,bottom:-9,top:9,near:1,far:156});
      cam.updateProjectionMatrix();
      this.sun.shadow.normalBias=0.018;this.sun.shadow.bias=-0.00012;
      const rim=new T.DirectionalLight(0x8dbafc,1.92);
      rim.position.set(4,4,-6);
      const fill=new T.DirectionalLight(0xcae1ff,0.35);
      fill.position.set(0.6,1.6,5);
      this.scene.add(this.sun,this.sun.target,rim,fill,new T.HemisphereLight(0xd1e2ff,0x77736a,0.23));
      this.ship=new T.Group();
      this.hull=Lander.build();
      this.hull.rotation.y=F.YAW;
      this.ship.add(this.hull);
      this.plume=Lander.exhaust();
      this.plume.object.position.y=-1.85;
      this.ship.add(this.plume.object);
      this.puff=Lander.exhaust();
      this.ship.add(this.puff.object);
      this.dust=particles(this.low?1100:3300);
      this.echo=buildEcho();
      this.scene.add(this.ship,this.dust,this.echo);
      this.target=vec(0,0.04,0);
      this.view=0;
      this.samplePoint=vec();
      this.resetCamera();
      this.resize();
    }
    setTerrain(terrain,site){
      if(this.land) {
        const mats=new Set();
        this.land.traverse(obj=>{
          if(obj.geometry)obj.geometry.dispose();
          if(obj.material)mats.add(obj.material);
          if(obj.isInstancedMesh)obj.dispose();
        });
        for(const m of mats)m.dispose();
        this.scene.remove(this.land);
      }
      this.terrain=terrain;this.site=site;
      this.land=new T.Group();
      this.ground=Surface.terrainMesh(terrain,site,this.grain,this.sun);
      this.beacons=Surface.beacons(site,this.halo);
      this.land.add(this.ground,...Surface.stones(terrain,site,this.low),this.beacons);
      this.scene.add(this.land);
      this.resetCamera();
    }
    resize(){
      const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
      this.w=w;this.h=h;
      const dpr=Math.min(devicePixelRatio||1,this.low?1:1.8,Math.sqrt((this.low?1300000:4100000)/(w*h)));
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(w,h,false);
      this.camera.aspect=w/h;
      this.camera.updateProjectionMatrix();
      const aspect=w/h;
      const u=this.sky.material.uniforms;
      u.planetDir.value.set(Math.min(0.255,0.152*aspect),aspect<0.91?0.149:0.146,-1).normalize();
      u.radius.value=aspect<0.86?0.042:0.059;
      this.dust.material.uniforms.pixel.value=dpr;
    }
    resetCamera(view=0) {
      this.view=view;this.yaw=0;this.pitch=0;this.zoom=1;this.orbit=false;
    }
    rotate(dx,dy){
      if(this.view!==0)return;
      this.orbit=true;
      this.yaw-=dx*4.2/this.h;
      this.pitch=clamp(this.pitch+dy*2.45/this.h,-0.48,1.26);
    }
    scale(factor){this.zoom=clamp(this.zoom*factor,0.57,2.8);}
    positionCamera(s,echoAmount=0){
      const cam=this.camera, pos=this.ship.position;
      const aspect=cam.aspect;
      const portrait=aspect<0.91;
      const r=F.distance(s);
      const baseAngle=Math.atan2(-this.site.x,this.site.z);
      const approach=1-smooth(2,46,s.y-F.BASE);
      const target=pos.clone();
      cam.fov=43;
      cam.up.set(0,1,0);
      if(this.view===0){
        const yaw=this.yaw+0.32*approach + (this.site.id==='02'?0.08:0);
        const elevation=clamp(this.pitch+0.045+0.234*approach,-0.4,1.48);
        const range=(19.8+3*approach+echoAmount*5.6)*(portrait?Math.max(1.49,0.77/aspect):1)*this.zoom;
        target.y-=portrait ? range*.073 : 0.86*(1-approach);
        if(echoAmount>0){
          const mid=this.echo.position.clone().sub(pos).multiplyScalar(Math.min(.5,.48*echoAmount));
          target.add(mid);
        }
        cam.position.set(Math.sin(yaw)*Math.cos(elevation),Math.sin(elevation),Math.cos(yaw)*Math.cos(elevation))
          .multiplyScalar(range).add(target);
        const min=this.terrain.height(cam.position.x,cam.position.z)+1.35;
        cam.position.y=Math.max(min,cam.position.y);
      } else if(this.view===1) {
        const lift=clamp(30+r*0.175,30,125)*this.zoom*(portrait?1.45:1);
        target.x*=0.965;target.z*=0.965;
        cam.position.set(target.x,pos.y+lift,target.z+0.01);
        cam.up.set(0,0,-1);
      } else {
        const a=baseAngle+1.76;
        const px=Math.sin(a)*18,pz=Math.cos(a)*18;
        cam.position.set(px,this.terrain.height(px,pz)+2.55,pz);
        target.y-=0.42;
        cam.fov=clamp(2*Math.atan(10.3*this.zoom/Math.max(1,cam.position.distanceTo(target)))*180/Math.PI,3,85);
      }
      cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld();
      this.sky.position.copy(cam.position);
    }
    project(x,y,z) {
      const p=this.samplePoint.set(x,y,z).project(this.camera);
      return {x:(p.x+1)*this.w*.5,y:(1-p.y)*this.h*.5,visible:p.z>-1&&p.z<1&&Math.abs(p.x)<1&&Math.abs(p.y)<1};
    }
    draw(s,wall,after,comparison) {
      const pos=this.ship.position;
      pos.set(s.x,s.y,s.z);
      this.ship.quaternion.setFromUnitVectors(up,vec(s.tx,1,s.tz).normalize());
      this.echo.visible=false;
      if(comparison && s.tick>comparison.decision && !s.end){
        const old=comparison.frames[Math.min(s.tick,comparison.end)];
        this.echo.position.set(old.x,old.y,old.z);
        this.echo.quaternion.setFromUnitVectors(up,vec(old.tx,1,old.tz).normalize());
        const gap=pos.distanceTo(this.echo.position);
        this.echo.material.opacity=.87*smooth(.45,2.45,gap)*(1-smooth(280,560,s.tick-comparison.end));
        this.echo.visible=this.echo.material.opacity>.001;
      }
      const crash=s.end?.status==='crash';
      // The telemetry keeps the first-contact values. Show the gear settling on the flat pad.
      if(s.end?.status==='success'){
        const settle=smooth(0,.74,after);
        this.ship.quaternion.slerp(new T.Quaternion(),settle);
        pos.y+=(F.BASE-s.y)*settle;
      }
      const power=s.end?0:s.power;
      this.plume.set(power,wall);
      this.puff.object.rotation.z=-s.faultSide*Math.PI/2;
      this.puff.object.position.set(-s.faultSide*1.83,-0.22,0.05);
      this.puff.set(s.fault&&!s.end?0.13:0,wall);
      this.puff.object.scale.setScalar(0.69);
      this.sun.position.copy(pos).addScaledVector(vec(-1,this.site.sun,0).normalize(),78);
      this.sun.target.position.copy(pos);
      const u=this.ground.material.uniforms;
      u.engine.value.set(0,-1.85,0).applyQuaternion(this.ship.quaternion).add(pos);
      u.power.value=power;
      const y=this.terrain.height(s.x,s.z);
      const dust=this.dust.material.uniforms;
      dust.strength.value=smooth(14,2.8,s.y-y)*(s.end?s.power*Math.exp(-after*3):power)*1.65;
      dust.hit.value=crash?after:-1;
      dust.time.value=wall;
      this.dust.visible=dust.strength.value>0.005||!!(crash&&after<2.2);
      this.dust.position.set(s.x,y,s.z);
      this.positionCamera(s,this.orbit||!this.echo.visible?0:this.echo.material.opacity/0.87);
      const dist=this.camera.position.length();
      for (const point of this.beacons.userData.lights) point.scale.setScalar((1.04+dist*0.044)*(1+Math.sin(wall*4)*.1));
      this.renderer.render(this.scene,this.camera);
    }
  }
  root.World=World;
})(globalThis);
