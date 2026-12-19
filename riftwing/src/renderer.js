(function(root){
  'use strict';
  const T=THREE,{V,random}=RW,clamp=T.MathUtils.clamp;
  const station=new T.Vector3(-579,33,-871);
  function hullDetail(group,scale){
    group.traverse(mesh=>{
      if(!mesh.material?.isMeshStandardMaterial)return;
      const mat=mesh.material;
      mat.customProgramCacheKey=()=>String(scale);
      mat.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 modelXYZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nmodelXYZ=position;');
        shader.fragmentShader='varying vec3 modelXYZ;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 q=modelXYZ*${scale.toFixed(4)};
          vec3 norm=abs(normalize(cross(dFdx(q),dFdy(q))));
          vec2 uv=norm.y>norm.z&&norm.y>norm.x?q.xz:norm.x>norm.z?q.zy:q.xy;
          uv.x=abs(uv.x);
          uv.y+=step(.5,fract(floor(uv.x*.5)*.5))*.36;
          vec2 grid=uv*vec2(1.,.63);
          vec2 fw=fwidth(grid);
          vec2 dist=abs(fract(grid)-.5);
          float seam=max(smoothstep(.489-fw.x*.48,.50,dist.x),smoothstep(.49-fw.y*.5,.50,dist.y));
          float wear=fract(sin(dot(floor(grid),vec2(86.39,14.31)))*851.37);
          float screw=1.-smoothstep(.009,.023,length((dist-vec2(.445,.468))*vec2(1.,1.6)));
          float shade=1.-smoothstep(.065,.43,max(fw.x,fw.y));
          vec3 surface=diffuseColor.rgb;
          surface*=.83+.29*wear;
          surface*=1.-seam*.78;
          surface+=vec3(.066,.086,.122)*screw;
          surface*=.95+.06*sin(uv.y*436.+sin(uv.x*618.));
          diffuseColor.rgb=mix(diffuseColor.rgb,surface,shade);
        `);
      };
    });
  }
  function bakeSky(renderer,low,zone=0){
    const original=Cosmos.backdrop(low,zone);
    const skyScene=new T.Scene();skyScene.add(original);
    const map=new T.WebGLCubeRenderTarget(low?512:zone===1?768:1024,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
    const cam=new T.CubeCamera(.1,4000,map);
    const clear=renderer.autoClear;renderer.autoClear=true;
    cam.update(renderer,skyScene);renderer.autoClear=clear;
    original.geometry.dispose();original.material.uniforms.stars.value.dispose();
    original.material.uniforms.seeds.value.dispose();original.material.dispose();
    const sphere=new T.Mesh(new T.SphereGeometry(3200,36,18),new T.ShaderMaterial({
      uniforms:{cube:{value:map.texture}},side:T.BackSide,depthWrite:false,depthTest:false,
      vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec3 ray;uniform samplerCube cube;void main(){gl_FragColor=textureCube(cube,ray);}'
    }));
    sphere.renderOrder=-1000;sphere.frustumCulled=false;
    return sphere;
  }
  function reactorShield(){
    const material=new T.ShaderMaterial({
      uniforms:{phase:{value:0},impact:{value:0}},
      vertexShader:`
        varying vec3 n,v,localPoint;
        void main(){
          vec4 p=modelViewMatrix*vec4(position,1.);
          n=normalize(normalMatrix*normal);v=-p.xyz;localPoint=position;
          gl_Position=projectionMatrix*p;
        }
      `,
      fragmentShader:`
        varying vec3 n,v,localPoint;
        uniform float phase,impact;
        void main(){
          float fresnel=pow(1.-abs(dot(normalize(n),normalize(v))),2.1);
          vec2 uv=localPoint.xy*.169;
          vec2 s=vec2(1.,1.73205);
          vec2 a=mod(uv,s)-s*.5,b=mod(uv+s*.5,s)-s*.5;
          vec2 q=abs(dot(a,a)<dot(b,b)?a:b);
          float d=max(dot(q,vec2(.5,.866025)),q.x);
          float grid=smoothstep(.431,.51,d);
          float pulse=pow(.5+.5*sin(uv.y*2.43-phase*4.73),6.);
          float amount=.128+fresnel*.91+grid*(.34+.48*pulse)+impact*(.4+grid*.42);
          gl_FragColor=vec4(mix(vec3(.23,.31,1.),vec3(.55,.79,1.),impact),amount);
        }
      `,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending
    });
    const mesh=new T.Mesh(new T.SphereGeometry(24,36,22),material);
    mesh.position.set(0,-1,31);mesh.visible=false;
    return mesh;
  }
  class SpaceView{
    constructor(canvas,opts,rocks){
      this.canvas=canvas;this.opts=opts;
      const low=opts.quality==='low';
      this.low=low;
      const r=this.renderer=new T.WebGLRenderer({canvas,antialias:!low,powerPreference:'high-performance',alpha:false});
      r.autoClear=false;r.setClearColor(0x010513,1);
      this.camera=new T.PerspectiveCamera(70,1,.15,5200);
      this.scene=new T.Scene();
      this.scene.fog=new T.FogExp2(0x142341,.00068);
      const sun=this.sun=new T.DirectionalLight(0xfff3df,3.46);sun.position.set(-.85,1,.47);
      const rim=this.rim=new T.DirectionalLight(0x7cc3ff,4.2);rim.position.set(1,.54,-.94);
      const red=new T.DirectionalLight(0xef716e,.68);red.position.set(-.05,-1,.63);
      this.sky=bakeSky(r,low);this.skies=[this.sky];
      this.scene.add(this.sky,sun,rim,red,new T.HemisphereLight(0xa2caff,0x6e637f,1.11));
      const tex=this.halo=Cosmos.halo();
      this.kit=new Cockpit(tex);hullDetail(this.kit.scene,3.8);
      this.rocks=Cosmos.rockMeshes(rocks,low);this.scene.add(this.rocks);
      this.fx=new Effects.FX(this.scene,tex,low);
      this.dock=Fleet.ringDock();
      this.dock.position.copy(station);this.dock.rotation.set(.26,.99,-.3);
      this.scene.add(this.dock);
      this.carrier=Fleet.capital();this.scene.add(this.carrier);
      hullDetail(this.carrier,.33);
      this.dummyNodes=new T.Group();
      for(const [x,y,z,isCore] of [[72,0,18,false],[-72,0,18,false],[0,34,-2,false],[0,-1,31,true]]){
        const node=Fleet.weakPoint(isCore);node.position.set(x,y,z);
        this.attachLight(node,isCore?35:23,V(0,0,isCore?11:6),0xff3015,1);
        this.dummyNodes.add(node);
      }
      this.carrier.add(this.dummyNodes);
      this.shield=reactorShield();this.carrier.add(this.shield);
      for(const x of [-108,-72,72,108]){
        this.attachLight(this.carrier,18,V(x,0,19),0xff372b,.73);
        this.attachLight(this.carrier,40,V(x,-2,-63),0xff4012,.81);
      }
      this.attachLight(this.carrier,15,V(0,44,-3),0xfc1710,.8);
      this.attachLight(this.dock,160,V(0,0,152),0x56ddff,.96);
      this.models={};
      for(const kind of ['scout','ace','heavy','node','core']){
        const g=kind==='node'||kind==='core'?Fleet.weakPoint(kind==='core'):Fleet.fighter(kind);
        hullDetail(g,kind==='node'||kind==='core'?.42:1.36);this.models[kind]=g;
      }
      this.pool={};this.active=new Map();this.flyby=[];
      for(let i=0;i<5;i++){
        const o=this.ship(i===0||i===4?'ace':'scout');this.scene.add(o);this.flyby.push(o);
      }
      this.time=0;this.shake=0;this.rand=random(7401);this.menu=true;this.stage=0;
      this.resize();
    }
    attachLight(obj,size,pos,color,opacity){
      const glow=Effects.sprite(this.halo,color,size,opacity);
      glow.position.copy(pos);obj.add(glow);return glow;
    }
    ship(kind){
      const group=this.models[kind].clone();
      const m=group.children[0];
      m.material=m.material.clone();
      m.material.onBeforeCompile=this.models[kind].children[0].material.onBeforeCompile;
      m.material.customProgramCacheKey=this.models[kind].children[0].material.customProgramCacheKey;
      group.userData={kind};
      if(kind==='node'||kind==='core'){
        const core=kind==='core';
        group.userData.glow=this.attachLight(group,core?46:29,V(0,0,core?11:6),0xff3417,.91);
      }else{
        const heavy=kind==='heavy';
        const color=kind==='ace'?0xff3181:0xff4015;
        for(const side of [-1,1]){
          this.attachLight(group,heavy?8:4.8,V(heavy?6.7*side:side*2.94,-.21,4.36),color,.92);
          this.attachLight(group,7,V(side*2.95,-.24,-5),color,.77);
        }
        this.attachLight(group,4.7,V(0,.55,4.51),color,.89);
        this.attachLight(group,8,V(0,0,-6.5),color,.92);
      }
      return group;
    }
    resize(){
      const w=this.w=this.canvas.clientWidth,h=this.h=this.canvas.clientHeight;
      if(!w||!h)return;
      const quality=this.opts.quality;
      const max=quality==='low'?995000:quality==='high'?4350000:2370000;
      const dpr=Math.min(devicePixelRatio||1,Math.sqrt(max/(w*h)),quality==='low'?1:1.8);
      this.renderer.setPixelRatio(dpr);this.renderer.setSize(w,h,false);
      this.camera.aspect=w/h;this.camera.updateProjectionMatrix();
      this.kit.resize(w/h);
    }
    prepare(zone){
      this.skies[zone]??=bakeSky(this.renderer,this.low,zone);
    }
    place(game,menu){
      const zone=menu?0:game.level;
      this.prepare(zone);
      this.scene.remove(this.sky);this.sky=this.skies[zone];this.scene.add(this.sky);
      this.sun.color.set([0xfff3df,0xffd098,0xe4d9ff][zone]);
      this.rim.color.set([0x7cc3ff,0x77bbff,0xff9961][zone]);
      this.sun.position.set(zone===1?.85:-.85,1,.47);
      this.dock.visible=zone!==2;
      if(zone===1){this.dock.position.set(523,-19,-791);this.dock.rotation.set(-.39,-1.18,-.5);}
      else {this.dock.position.copy(station);this.dock.rotation.set(.26,.99,-.3);}
      this.stage=zone;
      this.fx.reset();this.menu=menu;this.shield.visible=false;this.active.clear();
      for(const list of Object.values(this.pool))for(const o of list)o.visible=false;
      for(const o of this.flyby)o.visible=menu;
      this.shake=0;
    }
    handle(events,game){
      this.fx.handle(events,game.player,this.camera.aspect);
      for(const ev of events){
        if(ev.type==='fire'){this.kit.fire(ev.side);this.shake=Math.max(.011,this.shake);}
        if(ev.type==='kill')this.shake=Math.max(this.shake,ev.kind==='core'?.29:.042);
        if(ev.type==='hurt')this.shake=.106;
        if(ev.type==='dash'||ev.type==='pulse')this.shake=.066;
      }
    }
    project(v){
      const c=this.camera,p=v.clone().sub(c.position).applyQuaternion(c.quaternion.clone().invert());
      const z=-p.z,scale=this.h*.5/(Math.max(1,Math.abs(z))*Math.tan(c.fov*Math.PI/360));
      return {x:this.w*.5+p.x*scale,y:this.h*.5-p.y*scale,z,scale};
    }
    syncFighters(game){
      for(const [id,obj] of this.active)if(!game.enemies.some(e=>e.id===id)){
        obj.visible=false;this.active.delete(id);
      }
      for(const e of game.enemies){
        if(e.dead)continue;
        let obj=this.active.get(e.id);
        if(!obj){
          const list=this.pool[e.kind]||(this.pool[e.kind]=[]);
          obj=list.find(o=>!o.visible);
          if(!obj){obj=this.ship(e.kind);this.scene.add(obj);list.push(obj);}
          obj.visible=true;this.active.set(e.id,obj);
        }
        obj.position.copy(e.pos);
        if(e.big){
          obj.quaternion.copy(game.boss.q);
          obj.rotateZ(this.time*(e.kind==='core'?.95:.36));
          const shield=e.kind==='core'&&game.shielded;
          obj.userData.glow.material.color.set(shield?0x625cff:0xff3015);
          obj.children[1].material.color.set(shield?0x532891:0xffffff);
        }else{
          const toward=game.player.pos.clone().sub(e.pos).normalize();
          toward.addScaledVector(e.vel,e.run>0?.075:.013).normalize();
          obj.lookAt(e.pos.clone().add(toward));obj.rotateZ(e.roll);
        }
        obj.children[0].material.emissive.setRGB(e.flash*12,e.flash*4,e.flash*1.1);
      }
    }
    presentation(t){
      this.carrier.visible=true;this.dummyNodes.visible=true;
      this.carrier.position.set(107+5*Math.sin(.16*t),18+5*Math.sin(.25*t),-287);
      this.carrier.rotation.set(.21+.02*Math.sin(t*.17),-.685+.07*Math.cos(.18*t),-.24);
      const setup=[[36,-6,-69,.7],[6,14,-119,.5],[83,22,-118,.5],[82,-29,-124,.48],[-35,36,-245,.7]];
      this.flyby.forEach((obj,i)=>{
        const [x,y,z,r]=setup[i];
        obj.position.set(x+Math.sin(t*.54+i*1.44)*4,y+Math.sin(t*.68+i*1.78)*3,z+Math.cos(t*.68+i)*5);
        obj.rotation.set(.14,-r+Math.sin(t*.51+i)*.117,-.28+Math.sin(t*.71+i)*.28);
      });
      this.camera.position.set(Math.sin(t*.31)*1.51,Math.sin(t*.27)*1.51,Math.sin(t*.13)*3);
      this.camera.rotation.set(.006*Math.cos(t*.351),.012*Math.sin(t*.27),.012*Math.sin(t*.44),'YXZ');
    }
    render(game,dt,paused=false){
      const p=game.player,c=this.camera,r=this.renderer;
      const step=paused?0:dt;this.time+=step;
      const t=this.time;
      this.rocks.update(t);this.dock.rotation.z=-.26+.022*t;
      if(this.menu)this.presentation(t);
      else{
        const f=this.shake*(this.opts.shake?1:0);
        this.shake*=Math.exp(-step*12);
        c.position.copy(p.pos);c.quaternion.copy(p.q);
        if(f>.0008&&!paused){
          c.rotateX((this.rand()-.5)*f*.37);c.rotateY((this.rand()-.5)*f*.32);c.rotateZ((this.rand()-.5)*f*.29);
        }
        this.carrier.visible=game.level<2||!!game.boss;
        this.dummyNodes.visible=!game.boss;
        if(game.boss){
          this.carrier.position.copy(game.boss.pos);this.carrier.quaternion.copy(game.boss.q);
          this.shield.visible=game.shielded;
          this.shield.material.uniforms.phase.value=t;
          this.shield.material.uniforms.impact.value=Math.min(1,game.boss.shieldHit*4.8);
        }else if(game.level<2){
          this.carrier.position.set((this.stage===1?-1:1)*(515+28*Math.sin(t*.06)),219,-1180);
          this.carrier.rotation.set(.21,-.73,-.31);
        }
        this.syncFighters(game);
      }
      const wide=this.w/this.h;
      const targetFOV=this.menu?66:70+p.boost*11+(p.dash>0?10:0);
      c.fov+=(targetFOV-c.fov)*(1-Math.exp(-dt*11));
      if(wide<1)c.fov=clamp(80+8*(1-wide),78,88);
      c.updateProjectionMatrix();c.updateMatrixWorld();
      this.sky.position.copy(c.position);
      this.fx.update(game,step*(game.slow>0?.37:1),c);
      this.speedLines(p,c,t);
      if(this.menu)this.demoLasers(t);
      else this.contrails(game,step);
      r.clear();r.render(this.scene,c);
      if(this.opts.cockpit)this.kit.draw(r,step,p,t);
    }
    contrails(game,dt){
      if(dt<=0)return;
      for(const e of game.enemies){
        if(e.big||e.dead||e.vel.lengthSq()<270)continue;
        const model=this.active.get(e.id);
        if(!model)continue;
        for(const side of [-1,1]){
          const tail=V(side*(e.kind==='heavy'?6.5:2.9),-.24,-5.3).applyQuaternion(model.quaternion).add(e.pos);
          const trail=tail.clone().addScaledVector(e.vel,e.run>0?-.23:-.135);
          const color=e.kind==='ace'?0xfd327b:0xff5127;
          this.fx.streak(tail,trail,e.run>0?.153:.103,color,.84);
        }
      }
      this.fx.lights.instanceMatrix.needsUpdate=true;
      if(this.fx.lights.instanceColor)this.fx.lights.instanceColor.needsUpdate=true;
    }
    speedLines(p,c,t){
      let count=p.dash>0?108:p.boost>.2?72:24;
      const v=p.vel.clone();if(v.length()<18)v.copy(p.dir).multiplyScalar(18);
      for(let i=0;i<count;i++){
        const a=i*2.398963,r=4+(i*13.341)%21;
        const z=62-((t*(15+p.boost*54+(p.dash>0?71:0))+i*33.43)%68);
        const pos=V(r*Math.cos(a),r*Math.sin(a),-z).applyQuaternion(c.quaternion).add(c.position);
        const end=pos.clone().addScaledVector(v,.004+.063*p.boost+(p.dash>0?.045:0));
        this.fx.ray(pos,end,.012,0x84dfff,.42);
      }
      this.fx.lights.instanceMatrix.needsUpdate=true;if(this.fx.lights.instanceColor)this.fx.lights.instanceColor.needsUpdate=true;
    }
    demoLasers(t){
      for(let i=0;i<9;i++){
        const d=(t*.251+i*.17)%1;
        const point=V(85+Math.sin(i*43)*99,Math.cos(i*31)*48,-190).lerp(V(-107,Math.sin(i*2)*84,38),d);
        this.fx.streak(point,point.clone().add(V(13,3,-15)),.098,i%3?0xff4425:0x55eeff);
      }
      this.fx.lights.instanceMatrix.needsUpdate=true;this.fx.lights.instanceColor.needsUpdate=true;
    }
  }
  root.SpaceView=SpaceView;
})(globalThis);
