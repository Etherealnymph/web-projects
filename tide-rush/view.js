(function(T,G){
  'use strict';
  const {sin,cos,max,min}=Math;
  class View {
    constructor(canvas) {
      const renderer=this.renderer=new G.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
      renderer.setClearColor(0xadcfea);
      this.u=T.uniforms();
      this.camera=new G.PerspectiveCamera(46,1,.16,4600);
      this.mirror=new G.PerspectiveCamera();
      this.reflection=new G.WebGLRenderTarget(2,2,{depthBuffer:true});
      this.u.reflection.value=this.reflection.texture;
      this.flip=new G.Matrix4().makeScale(1,-1,1);
      this.scene=new G.Scene();
      this.dynamic=new G.Group();
      this.scene.add(this.dynamic);
      const geometry=new G.PlaneGeometry(1,1,90,138);
      const p=geometry.attributes.position;
      for(let i=0;i<p.count;i++) {
        const f=.5-p.getY(i);
        p.setXYZ(i,p.getX(i)*(144+1500*f**3),0,21-f*54-1600*f**4);
      }
      this.sea=new G.Mesh(geometry,new G.ShaderMaterial({uniforms:this.u,vertexShader:T.shaders.seaVertex,fragmentShader:T.shaders.seaFragment,side:G.DoubleSide}));
      this.dynamic.add(this.sea);
      this.fleet=[0xff4911,0x1284ed,0xffc02c,0x28e4aa,0xd93168,0x933bde].map((c,i)=>{
        const boat=T.boat(this.u,c,['07','38','19','65','34','11'][i],!i);
        const wake=T.wake(this.u,!i);
        this.dynamic.add(boat.root,wake.root);
        return {boat,wake};
      });
      this.time=0;
      this.burst=0;this.frame=0;this.offset=new G.Vector3();
      this.quality='auto';this.scale=1;
      this.resize();
    }
    resize(quality=this.quality) {
      this.quality=quality;
      const w=window.innerWidth,h=window.innerHeight;
      this.camera.aspect=w/h;
      const limit=Math.sqrt((quality==='high'?6400000:quality==='eco'?1600000:3600000)/(w*h));
      const dpr=min(limit,quality==='high'?max(1.3,min(devicePixelRatio,2)):quality==='eco'?1:min(devicePixelRatio,1.65)*this.scale);
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(w,h,false);
      const factor=quality==='high'?.7:quality==='eco'?.32:.48;
      this.reflection.setSize(Math.ceil(w*dpr*factor),Math.ceil(h*dpr*factor));
      this.refresh=true;
    }
    setCourse(path) {
      if(this.world) this.world.dispose();
      this.path=path;
      T.lighting(this.u,path);
      this.world=T.build(this.scene,this.u,path);
      this.objects=T.courseProps(path,this.world);
      this.refresh=true;
    }
    setBoat(index,b,menu,ramp) {
      const {boat,wake}=this.fleet[index],t=this.time;
      const active=!!b && (!index || !b.finish);
      boat.root.visible=wake.root.visible=active;
      if(!active) return;
      const s=b.s;
      const speed=menu?29:b.speed;
      const x=menu?0:this.path.center(s)+b.x;
      const a=menu?-.79+sin(t*.22)*.045:-Math.atan(this.path.slope(s)+b.side/max(speed,17));
      const pitch=menu?.045:.024+.001*speed+(b.h>.1?b.up*.018:0);
      let lift=0;
      if(ramp && ramp.s-s>=0 && ramp.s-s<12 && Math.abs(b.x-ramp.x)<ramp.r) lift=(12+s-ramp.s)*.16;
      boat.root.position.set(x,b.h+lift+.047*sin(t*3.7+index)+.031*sin(t*6.7)+.05,-s);
      boat.root.rotation.order='YXZ';
      boat.root.rotation.set(pitch+sin(t*3.2+index)*.012+lift*.062,a,b.roll+(b.spin||0)+.025*cos(t*2.3+index));
      for(const jet of boat.jets) {
        jet.visible=!!b.boost;
        jet.scale.y=1.2+sin(t*34)*.33;
      }
      wake.root.position.set(x,0,-s);
      wake.root.rotation.y=a;
      wake.root.visible=speed>1 && b.h<1.83 && lift<1.1;
      wake.uniforms.speed.value=min(1,speed/24);
      wake.uniforms.bend.value=menu?0:b.side*.041;
      wake.uniforms.burst.value=index?0:this.burst;
      wake.uniforms.power.value=b.boost?1:0;
      if(!index) this.u.hull.value.copy(boat.root.position);
    }
    draw(r,menu,dt) {
      const cam=this.camera,p=r.player;
      const path=this.path,s=menu?0:p.s,t=this.time+=dt;
      this.u.time.value=t;
      this.u.moving.value=menu?-8:0;
      this.burst=max(0,this.burst-dt*2);
      this.world.update(s,t);
      this.objects.update(s,!menu,r.gate);
      this.sea.position.set(menu?0:path.center(s),0,-s);
      const narrow=min(1,cam.aspect/1.32);
      if(menu) {
        const portrait=cam.aspect<=.9;
        const dist=portrait?10.3/max(.6,narrow):10.25/narrow;
        cam.position.set(0,(portrait?4.6:2.54)+.054*sin(.91*t),dist+.14*cos(t*.45));
        cam.fov=portrait?54:46;
        cam.rotation.order='YXZ';
        cam.rotation.set(portrait?-.105:-.085,portrait?.031:.226*narrow+.008*sin(t*.37),0);
        this.camX=0;this.camSlope=0;this.boost=0;this.bank=0;this.altitude=0;
      } else {
        const dir=(path.center(s+31)-path.center(s-3))/34;
        this.camSlope=T.damp(this.camSlope,dir,7,dt);
        this.camX=T.damp(this.camX,p.side,6,dt);
        this.boost=T.damp(this.boost,p.boost?1:0,4.6,dt);
        this.altitude=T.damp(this.altitude,p.h,7,dt);
        this.bank=T.damp(this.bank,p.roll,5,dt);
        const x=path.center(s)+p.x;
        const jolt=max(0,p.hit-.74);
        const dist=12.6+this.boost*.62+max(0,1-narrow)*5;
        const yaw=this.camSlope+this.camX*.006;
        const z=dist/Math.sqrt(1+yaw*yaw);
        const y=5.85+this.altitude*.68+.05*sin(4*t);
        const center=path.center(s-z),limit=path.width(s-z)-2.5;
        const eyeX=T.clamp(x-yaw*z,center-limit,center+limit);
        cam.position.set(eyeX+sin(58*t)*jolt,y+cos(62*t)*jolt,-s+z);
        cam.rotation.order='YXZ';
        cam.rotation.set(-.208+this.altitude*.009,-Math.atan((x-eyeX)/z),this.bank*.153);
        cam.fov=58+this.boost*9+(1-narrow)*21;
      }
      cam.updateProjectionMatrix();cam.updateMatrixWorld();
      this.setBoat(0,menu?{s:0,h:0,x:0,roll:-.042}:p,menu,path.ramps[r.nextRamp]);
      for(let i=1;i<6;i++){
        const b=r.rivals[i-1];
        this.setBoat(i,!menu && b && b.s>s-24 && b.s<s+350?b:null,false);
      }
      const renderer=this.renderer;
      if(this.refresh || this.quality==='high' || (this.quality==='auto' && !menu && this.scale>=.94) || this.frame%((this.quality==='eco'||menu)?3:2)===0) {
        const mirror=this.mirror;
        mirror.projectionMatrix.copy(cam.projectionMatrix);
        mirror.matrixWorld.multiplyMatrices(this.flip,cam.matrixWorld).multiply(this.flip);
        mirror.matrixWorld.decompose(mirror.position,mirror.quaternion,mirror.scale);
        // Reflect the hull but leave out spray and the sea itself.
        this.sea.visible=false;
        for(const o of this.fleet){
          o.showWake=o.wake.root.visible;
          o.wake.root.visible=false;
        }
        renderer.setRenderTarget(this.reflection);
        renderer.render(this.scene,mirror);
        renderer.setRenderTarget(null);
        this.sea.visible=true;
        for(const o of this.fleet)o.wake.root.visible=o.showWake;
        this.refresh=false;
      }
      renderer.render(this.scene,cam);
      this.frame++;
    }
    project(gate) {
      return this.offset.set(this.path.center(gate.s)+gate.x,gate.r+2.2,-gate.s).project(this.camera);
    }
  }
  T.View=View;
})(Tide,THREE);
