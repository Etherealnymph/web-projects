(function(E,T,I){
  'use strict';
  const {min,max,sin,cos,PI,hypot,abs}=Math;
  const V=T.Vector3,orange=0xff6232,blue=0x59eafa;
  function makeCab(mode){
    const b=new I.Batch(),lit=new I.Batch(),group=new T.Group(),metal=0x30393c,edge=0x677171,rubber=0x151d21;
    if(!mode){
      // An armoured forearm, luminous rings and floating fins on the pulse gauntlet.
      b.round=true;
      b.line(.035,-.09,.33,0,0,-.17,.096,rubber,12);
      for(let i=0;i<6;i++) {
        const z=i*.045-.085;
        b.cyl(0,0,z,.094,.1,.042,i%2?0x50565a:metal,10,PI/2);
      }
      for(const s of [-1,1]){
        b.box(s*.09,.021,-.14,.035,.108,.395,metal);
        b.box(s*.092,.059,-.14,.038,.035,.305,edge);
        lit.box(s*.093,.078,-.15,.019,.003,.219,blue);
        b.box(s*.063,.071,-.125,.042,.057,.26,0x222b31);
        b.box(s*.063,.096,-.065,.045,.015,.055,0xdd8837);
      }
      b.box(0,.086,.056,.122,.04,.19,0x151c23);
      for(let i=0;i<5;i++)lit.box(0,.11,.105-i*.026,.078,.004,.011,blue);
      for(let i=0;i<6;i++){
        const r=.085-i*.002,z=-.17-i*.038;
        (i%2?lit:b).add(new T.TorusGeometry(r,i%2?.005:.014,7,24),i%2?blue:metal,0,0,z);
      }
      b.box(.067,-.083,.133,.144,.108,.28,0x664338);
    }else{
      const tint=[0,0xffb951,0x79efff,0x9cffbf,0x52b3ff,0xf5ce8b,0x64edff,0x59f4cd,0xffc159,0x73efff,0x7adfff][mode];
      if(mode===1||mode===4||mode===9||mode===10) {
        const wheel=new T.Group(),ring=new I.Batch();
        ring.add(new T.TorusGeometry(.143,.018,12,48),rubber,0,0,0);
        ring.cyl(0,0,0,.056,.052,.045,metal,12,PI/2);
        for(const a of [.31,PI-.31,-PI/2]){
          ring.line(0,0,0,.14*cos(a),.14*sin(a),0,.014,edge);
          ring.box(.127*cos(a),.127*sin(a),0,.042,.023,.039,metal,0,0,a);
        }
        wheel.add(ring.mesh(I.surface));wheel.position.set(0,-.295,-.36);wheel.rotation.x=-.33;
        group.add(wheel);group.userData.wheel=wheel;
        if(mode===1||mode===9||mode===10){
          b.box(0,.4,-.55,1.5,.13,.09,rubber);
          b.box(.205,.29,-.5,.2,.072,.033,metal);
          b.box(.205,.29,-.479,.18,.056,.013,0x50707c);
          b.box(.205,.36,-.52,.02,.11,.02,rubber);
          for(const s of [-1,1])b.line(s*.02,-.29,-.59,s*.4,-.21,-.59,.006,rubber);
        }
      }else if(mode===5){
        for(const s of [-1,1]){
          b.box(0,s*.32,-.56,2,.245,.18,0x192122);
          b.box(0,s*.21,-.515,1.22,.054,.18,0x43504a);
          b.box(s*.325,0,-.5,.032,.42,.086,0x28332f);
          for(let j=-5;j<=5;j++){
            b.cyl(.083*j,s*.227,-.415,.009,.009,.012,edge,6,PI/2);
          }
          b.line(s*.26,-.315,-.44,s*.236,-.171,-.386,.017,metal);
          b.cyl(s*.236,-.18,-.39,.026,.027,.094,rubber,9);
          lit.box(s*.236,-.143,-.369,.029,.012,.014,tint);
        }
        if(mode===10){
          for(const s of [-1,1])b.line(s*.25,-.3,-.53,s*.32,.38,-.56,.029,metal);
          b.box(0,-.255,-.5,.67,.1,.22,metal);
        }
        if(mode===9)lit.add(new T.TorusGeometry(.091,.004,6,36),tint,-.24,-.15,-.5);
      }else if(mode===6){
        for(const s of [-1,1])lit.box(s*.39,0,-.6,.006,.38,.004,tint);
      }else if(E.isAir(mode)){
        if(mode===8)for(const s of [-1,1])b.line(s*.16,-.3,-.5,s*.24,.4,-.52,.026,edge);
        b.add(new T.TorusGeometry(.536,.019,10,60,PI),rubber,0,-.146,-.68);
        b.add(new T.TorusGeometry(.519,.006,8,60,PI),edge,0,-.146,-.68);
        for(const s of [-1,1])b.line(s*.28,-.31,-.59,s*.14,-.218,-.56,.018,rubber);
        b.box(0,-.29,-.525,.27,.098,.117,metal);
        lit.box(0,-.274,-.459,.2,.004,.014,tint);
      }
      for(const s of [-1,1]){
        const x=s*(E.isAir(mode)?.59:.52);
        b.line(x,-.39,-.56,s*.65,.48,-.63,.051,rubber);
        b.line(x,-.38,-.55,s*.65,.48,-.62,.038,edge);
        b.line(x,-.39,-.56,s*.27,-.315,-.61,.08,metal);
        if(mode===2)b.line(x,.39,-.66,0,.43,-.66,.045,metal);
        lit.line(x,-.33,-.55,s*.535,-.18,-.55,.005,tint);
        b.box(s*.34,-.336,-.54,.234,.124,.108,rubber,0,0,s*.12);
        for(let j=0;j<8;j++)lit.box(s*(.269+j*.021),-.293,-.477,.014,.005+(j%4)*.006,.01,tint);
      }
      b.box(0,-.41,-.58,.55,.175,.17,metal);
      b.box(0,-.35,-.52,.335,.096,.18,rubber);
      for(let j=-7;j<=7;j++)lit.box(j*.017,-.335,-.425,.009,.009,.005,tint);
    }
    group.add(b.mesh(I.surface),lit.mesh(new T.MeshBasicMaterial({vertexColors:true})));
    return group;
  }
  function mistMap(){
    const rng=E.random(202);
    return E.texture(128,ctx=>{
      for(let i=0;i<270;i++){
        const a=rng()*PI*2,r=rng()*46,u=64+cos(a)*r,v=64+sin(a)*r,s=rng()*12+5;
        const g=ctx.createRadialGradient(u,v,0,u,v,s);
        g.addColorStop(0,'rgba(255,255,255,'+(.36-r*.006)+')');g.addColorStop(1,'#ffffff00');
        ctx.fillStyle=g;ctx.fillRect(u-s,v-s,s*2,s*2);
      }
    });
  }
  function civilian(style){
    const root=new T.Group(),body=new I.Batch(),skin=style%2?0xe2aa78:0xb98057;
    const cloth=[0xe7ab41,0x4e98a0,0xcc715f,0x847bbd,0xf0dec3,0x82ae64][style];
    const pants=style%2?0x403c46:0x364762,hair=style===4?0x898279:0x2c2320;
    const joint=(parent,b,x,y,z,part,side)=>{
      const limb=b.mesh(I.surface);limb.userData.joint={part,side};
      limb.position.set(x,y,z);parent.add(limb);return limb;
    };
    body.round=true;body.box(0,1.18,0,.444,.61,.3,cloth);
    body.ell(0,1.4,0,.242,.124,.151,cloth,12);
    body.cyl(0,1.52,0,.084,.092,.14,skin,10);
    body.ell(0,1.679,0,.134,.185,.149,skin,14);
    body.ell(0,1.775,.009,.147,.119,.153,hair,14);
    body.ell(0,1.699,.082,.137,.152,.084,hair,12);
    if(style%2)body.ell(0,1.758,.177,.087,.094,.087,hair,12);
    else if(style===0)body.cyl(0,1.79,0,.116,.241,.105,0xd6a15c,16);
    body.box(0,1.234,.186,.31,.37,.163,0x634632);
    body.box(0,1.276,.282,.27,.105,.038,0x9e704b);
    for(const side of [-1,1]){
      body.ell(.056*side,1.688,-.132,.015,.012,.008,0x322521,6);
      body.box(side*.135,1.289,-.15,.033,.428,.035,0x694733);
      const arm=new I.Batch(),thigh=new I.Batch(),leg=new I.Batch();
      arm.ell(0,-.131,0,.086,.218,.092,cloth,10);
      arm.line(0,-.284,0,0,-.54,-.076,.061,cloth,9);
      arm.ell(0,-.58,-.086,.052,.089,.064,skin,9);
      joint(root,arm,.278*side,1.384,0,'arm',side);
      thigh.cyl(0,-.194,0,.115,.082,.5,pants,10);
      const hip=joint(root,thigh,.115*side,.91,0,'hip',side);
      leg.cyl(0,-.17,0,.083,.069,.436,pants,9);
      leg.ell(0,-.382,-.046,.093,.075,.164,0x322d29,10);
      joint(hip,leg,0,-.448,0,'knee',side);
    }
    root.add(body.mesh(I.surface));root.scale.setScalar(.94+style*.012);return root;
  }
  class View{
    constructor(canvas) {
      this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
      this.renderer.autoClear=false;this.renderer.shadowMap.enabled=true;
      this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.shadowMap.autoUpdate=false;
      this.camera=new T.PerspectiveCamera(67,1,.055,360);
      this.fg=new T.Scene();this.cams=new T.PerspectiveCamera(67,1,.01,4);
      const fill=new T.DirectionalLight(0xffd3a1,2.2);fill.position.set(-2,4,-3);
      this.cabs=E.modes.map((_,i)=>makeCab(i));
      this.fg.add(...this.cabs,new T.HemisphereLight(0xddefff,0x768495,1.3),fill);
      this.hud=document.getElementById('markers');this.ctx=this.hud.getContext('2d');
      this.mini=document.getElementById('map').getContext('2d');
      this.mist=mistMap();
      this.flashmap=E.texture(128,ctx=>{
        const g=ctx.createRadialGradient(64,64,0,64,64,64);
        for(const [k,color] of [[0,'#fff'],[.09,'#fffd'],[.33,'#ffffff55'],[1,'#fff0']])g.addColorStop(k,color);
        ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
      });
      this.interior=E.interior();this.models=new Map();this.quality=1;this.resize();
    }
    resize(){
      const w=innerWidth,h=innerHeight;
      const ratio=min(devicePixelRatio,1.5,this.quality*1500/max(w,h),this.quality);
      this.renderer.setPixelRatio(ratio);this.renderer.setSize(w,h,false);
      this.hud.width=w;this.hud.height=h;
      for(const cam of [this.camera,this.cams]){cam.aspect=w/h;cam.updateProjectionMatrix();}
      this.renderer.shadowMap.enabled=this.quality>=.9;
      this.renderer.shadowMap.needsUpdate=true;
    }
    clear(){
      if(!this.scene)return;
      const disposal=new Set();
      this.scene.traverse(o=>{
        if(o.geometry)disposal.add(o.geometry);
        if(o.isInstancedMesh)disposal.add(o);
        if(o.material&&o.material!==I.surface){
          disposal.add(o.material);if(o.material.map&&o.material.map!==this.mist&&o.material.map!==this.flashmap)disposal.add(o.material.map);
        }
        if(o.shadow)o.shadow.dispose();
      });
      for(const d of disposal)d.dispose();
      for(const obj of this.models.values())obj.traverse(o=>{
        if(o.geometry&&!disposal.has(o.geometry))o.geometry.dispose();
        if(o.material&&o.material!==I.surface&&!disposal.has(o.material))o.material.dispose();
      });
      this.scene=null;this.models.clear();
    }
    focus(game){
      this.game=game;this.effects=[];this.lastShade=-50;
      this.parked.forEach(o=>o.position.y=game.map.height(o.position.x,o.position.z)+(o===this.parked[2]?1.6:0));
    }
    reset(game){
      this.clear();
      const scene=this.scene=new T.Scene();this.game=game;
      this.t=0;this.kick=0;this.hit=0;this.shake=0;this.lastShade=-50;this.step=0;this.wet=0;
      this.armies=E.formations(scene);this.env=E.stream(scene,game.world||game);this.actors=new Map();
      this.camera.far=640;this.mapCache=null;
      this.jet=I.model(I.units[8],1);this.jet.scale.setScalar(.9);scene.add(this.jet);
      this.parked=[1,4,22].map((i,n)=>{
        const o=I.model(I.units[i],1),x=[-7.8,7,15][n],z=[44,41,48][n];
        o.position.set(x,game.map.height(x,z)+(n===2?1.6:0),z);o.rotation.y=n===0?-.34:.4;scene.add(o);return o;
      });
      this.effects=[];
      this.sprites=Array.from({length:120},()=>{
        const s=new T.Sprite(new T.SpriteMaterial({map:this.mist,transparent:true,depthWrite:false}));
        s.visible=false;scene.add(s);return s;
      });
      const geo=new T.BoxGeometry(1,1,1);
      this.lines=Array.from({length:72},()=>{
        const o=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,depthWrite:false}));
        o.visible=false;scene.add(o);return o;
      });
      this.points=[];
      this.feet=new T.InstancedMesh(new T.PlaneGeometry(1.9,1.35).rotateX(-PI/2),
        new T.MeshBasicMaterial({map:this.flashmap,transparent:true,opacity:.95,depthWrite:false,color:0x17121b}),72);
      this.feet.frustumCulled=false;scene.add(this.feet);
      const particles=new T.BufferGeometry();
      particles.setAttribute('position',new T.BufferAttribute(new Float32Array(1200*6),3));
      for(let j=0;j<1200;j++)this.points.push([Math.random()*40-20,Math.random()*25,Math.random()*40-20]);
      this.rain=new T.LineSegments(particles,new T.LineBasicMaterial({color:0xe6f4ff,transparent:true,opacity:.4,depthWrite:false}));
      this.rain.frustumCulled=false;scene.add(this.rain);
      this.renderer.shadowMap.needsUpdate=true;
    }
    sprite(x,y,z,size,color,opacity,light=false){
      const s=this.sprites[this.si++];if(!s)return;
      s.visible=true;s.position.set(x,y,z);s.scale.setScalar(size);
      const m=s.material;m.map=light?this.flashmap:this.mist;
      m.blending=light?T.AdditiveBlending:T.NormalBlending;m.opacity=opacity;m.color.set(color);
      m.rotation=x*.4+this.t*.13;
    }
    line(a,b,color,w,opacity=1){
      const l=this.lines[this.li++];if(!l)return;
      l.visible=true;l.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
      l.lookAt(b.x,b.y,b.z);l.scale.set(w,w,hypot(b.x-a.x,b.y-a.y,b.z-a.z));
      l.material.color.set(color);l.material.opacity=opacity;
    }
    event(e) {
      if(e.type==='hit')this.hit=.17;
      if(e.type==='damage')this.shake=.12;
      if(e.type==='beam'||e.type==='burst'||e.type==='spark'){
        if(e.own)this.kick=.12;
        if(e.type==='burst'&&E.distance(e,this.game.p)<16)this.shake=.18;
        this.effects.push({...e,start:null,duration:e.type==='burst'?2:e.type==='beam'?.15:.24});
      }
    }
    actorsStep() {
      const g=this.game,t=this.t;
      const shadow=new T.Matrix4();this.feet.count=0;
      const present=new Set([...g.units,...g.walkers,...(g.locals||[])]);
      for(const [unit,m] of this.actors)if(!present.has(unit)){this.scene.remove(m);this.actors.delete(unit);}
      for(const u of present) {
        if(E.distance(u,g.p)>93){const old=this.actors.get(u);if(old)old.visible=false;continue;}
        const fly=u.k===3;
        let m=this.actors.get(u);
        if(!m) {
          const key=u.side?u.k+':'+u.side:'local'+u.style;
          if(!u.side&&!this.models.has(key))this.models.set(key,civilian(u.style));
          if(!this.models.has(key)){
            const obj=fly?I.model(I.units[8],1):I.soldier(E.classes[u.k].model,u.side,0);
            obj.scale.setScalar(fly?.46:.82);
            if(!fly){
              const armor=new I.Batch();
              const color=u.side>0?0x39bcea:0xff432b;
              const harness=new I.Batch(),cloth=u.side>0?0x2c4144:0x4f3634;
              harness.round=true;
              harness.box(0,1.589,.506,.52,.59,.19,cloth);
              harness.box(0,1.625,-.335,.53,.42,.126,cloth);
              harness.box(0,1.273,.149,.56,.11,.29,0x252b31);
              for(const s of [-1,1]){
                harness.box(s*.227,1.61,.60,.061,.57,.056,0x191f22);
                harness.box(s*.337,1.37,.106,.18,.28,.23,cloth);
                harness.ell(s*.364,1.89,0,.178,.17,.21,cloth,12);
                harness.ell(s*.238,2.207,0,.068,.116,.135,0x22262a,12);
              }
              harness.ell(0,2.34,0,.273,.226,.279,u.k===2?0xe3e2d8:cloth,18);
              harness.box(0,2.314,-.213,.458,.094,.23,cloth);
              harness.box(0,2.226,-.227,.434,.138,.13,0x13191d);
              harness.box(0,2.105,-.165,.295,.213,.2,cloth);
              obj.add(harness.mesh(I.surface));
              armor.box(0,1.76,.604,.38,.065,.05,color);
              armor.box(0,1.755,-.395,.38,.067,.08,color);
              armor.box(0,2.239,-.294,.37,.036,.05,color);
              if(u.k===2){
                armor.box(0,1.52,.625,.246,.064,.03,0xff4130);
                armor.box(0,1.52,.625,.064,.245,.03,0xff4130);
              }
              for(const s of [-1,1])armor.box(s*.38,1.826,0,.21,.17,.38,u.side<0?0x95251d:0x394858);
              obj.add(armor.mesh(new T.MeshBasicMaterial({vertexColors:true})));
            }
            this.models.set(key,obj);
          }
          m=this.models.get(key).clone();
          m.traverse(o=>o.castShadow=false);
          this.scene.add(m);this.actors.set(u,m);
        }
        const phase=(u.stride===undefined?t*10:u.stride*(u.side?3.7:4.5))+u.id;
        m.visible=true;
        m.position.set(u.x,u.y-(fly?0:1.06)+(u.walk?.042*abs(sin(phase)):0),u.z);
        m.rotation.y=u.angle;
        m.traverse(o=>{
          const j=o.userData.joint;
          if(j)o.rotation.x=j.part==='arm'&&u.side&&g.phase==='active'?1.18:I.pose(j,phase,u.walk?1:0);
          if(o.userData.rotor)o.rotation.y=t*27;
        });
        if(!fly)this.feet.setMatrixAt(this.feet.count++,shadow.makeTranslation(u.x,u.y-.997,u.z));
      }
      this.feet.instanceMatrix.needsUpdate=true;
      const f=t*.17+.4;
      this.jet.position.set(g.p.x+sin(f)*57,g.p.y+22+cos(f*2)*3,g.p.z-cos(f)*42-8);
      this.jet.rotation.set(.03,-PI*.5-f,-.18);
      this.jet.traverse(o=>{if(o.userData.rotor)o.rotation.y=t*31;});
      this.parked.forEach((o,i)=>o.visible=g.p.mode!==i+1&&E.distance(g.p,o)>2.8);
    }
    particles(dt){
      const t=this.t,g=this.game,p=g.p;
      for(const [x,z] of g.field?[]:[[-14,12],[29,6],[-19,-27],[14,30],[39,-15]]){
        const y=g.map.height(x,z);
        for(let j=0;j<10;j++){
          const f=(j*.1+t*.17+x+100)%1;
          this.sprite(x+f*f*6+sin(j+f*7)*.76,y+f*20,z+cos(j+f)*1.21,3+f*10,0x292327,.93*(1-f));
        }
        this.sprite(x,y+1,z,7+sin(t*13+x),0xff7221,.94,true);
        for(let j=0;j<4;j++)this.sprite(x+sin(j*20),y+1+sin(t*7+j)*.76,z+.5,2+sin(t*8+j),0xffb22e,1,true);
      }
      for(const a of g.shots) {
        function at(f) {
          return {x:a.a.x+(a.b.x-a.a.x)*f,y:a.a.y+(a.b.y-a.a.y)*f+sin(f*PI)*(a.own?1.4:6),z:a.a.z+(a.b.z-a.a.z)*f};
        }
        const f=1-a.left/a.life,h=at(f),c=a.side<0?orange:blue;
        this.sprite(h.x,h.y,h.z,2.8,c,1,true);this.line(h,at(max(0,f-.12)),c,.09);
      }
      // Show new effects for at least one frame, even during accelerated play.
      this.effects=this.effects.filter(e=>e.start===null||t-e.start<e.duration);
      for(const e of this.effects){
        e.start??=t;
        const f=(t-e.start)/e.duration;
        if(e.type==='beam'){
          const color=e.side===1?blue:orange,a=e.own?new V(.27,-.18,-.9).applyQuaternion(this.camera.quaternion).add(this.camera.position):e.a;
          this.line(a,e.b,color,.032,(1-f)*.94);
          this.sprite(a.x,a.y,a.z,e.own?.3:1.78,color,1-f,true);
          this.sprite(e.b.x,e.b.y,e.b.z,1.24,color,1-f,true);
        }else{
          const r=e.type==='burst'?1:.16;
          if(f<.42)this.sprite(e.x,e.y,e.z,r*(6+f*24),0xff9230,1-f*2,true);
          if(f<.45)for(let j=0;j<6;j++){
            const at=k=>({x:e.x+sin(j*2.39)*k*r*14,y:e.y+((j%4+1)*k*5-26*k*k)*r,z:e.z+cos(j*2.39)*k*r*11});
            this.line(at(f),at(f+.037),0xffad38,.055,1-f*2);
          }
          if(r===1)this.sprite(e.x+f,e.y+f*5,e.z,2+f*9,0x483e3c,1-f);
        }
      }
      for(let i=this.si;i<this.sprites.length;i++)this.sprites[i].visible=false;
      for(let i=this.li;i<this.lines.length;i++)this.lines[i].visible=false;
      const snow=g.weather===2;
      this.rain.visible=snow||g.weather===1;
      if(this.rain.visible){
        const pos=this.rain.geometry.attributes.position;
        this.rain.material.opacity=snow?.85:.34;
        this.points.forEach((v,i)=>{
          v[1]=(v[1]+25-dt*(snow?2.4:24))%25;
          const x=p.x+v[0]+(snow?sin(t+i):0),y=p.y+v[1]-7,z=p.z+v[2];
          pos.setXYZ(2*i,x,y,z);pos.setXYZ(2*i+1,x+(snow?.03:.09),y+(snow?.046:.78),z);
        });
        pos.needsUpdate=true;
      }
    }
    instruments(ctx,w,h,p){
      const speed=Math.round(hypot(p.vx,p.vz)*3.6),green=E.isAir(p.mode);
      ctx.save();ctx.translate(w*.5,h*.5);
      ctx.font='bold 13px Consolas, monospace';ctx.textAlign='center';
      ctx.strokeStyle=ctx.fillStyle=green?'#a9ffd0':p.mode===4?'#79e0ff':'#ffc477';
      ctx.lineWidth=1.5;ctx.shadowColor='#080e09';ctx.shadowBlur=4;
      if(green){
        const d=min(w*.32,h*.31);
        for(const s of [-1,1]){
          for(let k=-4;k<=4;k++)ctx.fillRect(d*s,k*13,s*(k%2?7:13),1.5);
          ctx.fillText(s===1?'ALT '+Math.round(p.lift)+' M':speed+' KM/H',d*s,-67);
        }
        ctx.rotate(this.camera.rotation.z);
        for(let k=-2;k<=2;k++){
          const y=k*31+((p.pitch*120)%31);
          ctx.fillRect(-63,y,37,1.15);ctx.fillRect(26,y,37,1.15);
        }
      }else{
        const d=min(w*.29,h*.238),y=h*(p.mode===5?.325:.382);
        for(const s of [-1,1]){
          ctx.beginPath();ctx.arc(d*s,y,28,PI*.8,PI*2.2);ctx.stroke();
          const angle=PI*(.8+1.4*min(1,s<0?speed/85:p.hp/100));
          ctx.beginPath();ctx.moveTo(d*s,y);ctx.lineTo(d*s+cos(angle)*24,y+sin(angle)*24);ctx.stroke();
          ctx.fillText(s<0?speed+' KM/H':Math.round(p.hp)+' %',d*s,y+18);
        }
      }
      ctx.restore();
    }
    hudStep(zoom){
      const ctx=this.ctx,w=this.hud.width,h=this.hud.height,g=this.game,p=g.p,t=this.t;
      ctx.clearRect(0,0,w,h);
      if(p.mode&&!zoom)this.instruments(ctx,w,h,p);
      ctx.save();ctx.translate(w/2,h/2);
      ctx.shadowColor='#111';ctx.shadowBlur=3;
      ctx.strokeStyle=this.hit>0?'#ff8944':this.kick>0?'#8cffff':'#fff';ctx.lineWidth=1.55;
      if(this.kick>0){
        ctx.beginPath();ctx.arc(0,0,27-this.kick*74,0,2*PI);ctx.stroke();
      }
      for(let j=0;j<4;j++){ctx.rotate(PI/2);ctx.beginPath();ctx.moveTo(0,6);ctx.lineTo(0,14);ctx.stroke();}
      ctx.fillStyle='#fff';ctx.fillRect(-1,-1,2,2);ctx.restore();
      ctx.font='600 13px Segoe UI, Microsoft YaHei';ctx.textAlign='center';
      const v=new V(),eye=this.camera.position;
      const marker=(u,target=false)=>{
        v.set(u.x,target?g.map.height(u.x,u.z)+4:u.y+1.7,u.z).project(this.camera);
        if(abs(v.z)>1||abs(v.x)>1||abs(v.y)>1||(!target&&E.distance(u,p)>60))return;
        if(!target&&g.map.ray(eye,u)<.995)return;
        const x=(1+v.x)*w/2,y=(1-v.y)*h/2;
        const nearCenter=abs(x-w/2)<72&&abs(y-h/2)<56;
        ctx.save();ctx.translate(x,target&&nearCenter?h/2-43:y);
        const col=target?'#ffca68':u.side===1?'#77e1ff':'#ff5e46';
        ctx.fillStyle=col;ctx.shadowColor='#111';ctx.shadowBlur=4;
        if(target) {
          const text=(u.name||(g.field?g.city.name:g.city.boss))+'  '+Math.round(E.distance(u,p))+' m';
          const width=ctx.measureText(text).width+20;
          ctx.fillStyle='#121a20ce';ctx.fillRect(-width/2,-32,width,22);ctx.fillStyle=col;
          ctx.fillText(text,0,-16);
        }
        ctx.rotate(PI/4);
        const r=target?6:3.4;
        ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
        if(!target&&u.hp<u.max) {
          ctx.fillStyle='#131b23';ctx.fillRect(x-12,y-11,24,3);ctx.fillStyle=col;ctx.fillRect(x-12,y-11,24*u.hp/u.max,3);
        }
      };
      const dest=g.navigation||(g.map.state?.open.includes(true)&&g.army?g.army.center:g.goal);
      marker(dest,true);
      if(g.field||g.navigation) {
        const angle=Math.atan2(dest.x-p.x,p.z-dest.z)-p.yaw;
        const offset=Math.atan2(sin(angle),cos(angle));
        const mid=E.clamp(w*.5+offset*160,30,w-30);
        ctx.save();ctx.translate(mid,h*.115);ctx.rotate(offset);
        ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7,7);ctx.lineTo(0,4);ctx.lineTo(-7,7);ctx.closePath();
        ctx.fillStyle='#ffcd65';ctx.shadowBlur=5;ctx.shadowColor='#634214';ctx.fill();ctx.restore();
      }
      for(const u of g.units)marker(u);
      if(w>750){
        const bearing=p.yaw*180/PI;
        ctx.save();ctx.translate(w/2,h*.052);ctx.shadowBlur=4;ctx.shadowColor='black';
        for(let q=Math.floor(bearing/5)-10;q<=Math.floor(bearing/5)+10;q++){
          const dx=(q*5-bearing)*4;
          ctx.fillStyle='#fff';ctx.globalAlpha=E.clamp((206-abs(dx))/80,0,1);
          ctx.fillRect(dx,0,1,q%3?4:8);
          if(q%3===0)ctx.fillText(q%9?(q*5%360+360)%360:['北','东北','东','东南','南','西南','西','西北'][(q/9%8+8)%8],dx,-6);
        }
        ctx.globalAlpha=1;ctx.fillStyle='#ffb04c';ctx.beginPath();ctx.moveTo(-5,20);ctx.lineTo(0,11);ctx.lineTo(5,20);ctx.fill();ctx.restore();
      }
      if(zoom){
        const radius=min(w,h)*.403;
        ctx.save();ctx.translate(w/2,h/2);
        ctx.fillStyle='rgba(3,8,12,.946)';
        ctx.beginPath();ctx.rect(-w/2,-h/2,w,h);ctx.arc(0,0,radius,0,PI*2);ctx.fill('evenodd');
        for(const [inset,width,color] of [[0,12,'#27353b'],[8,2,'#698083'],[15,1,'#131b1b']]){
          ctx.beginPath();ctx.arc(0,0,radius-inset,0,PI*2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
        }
        ctx.fillStyle='rgba(12,21,27,.85)';
        for(let i=0;i<4;i++){
          ctx.rotate(PI/2);ctx.fillRect(18,-.85,radius-29,1.7);ctx.fillRect(radius*.58,-2,radius*.4,4);
        }
        ctx.font='bold 14px Consolas';ctx.fillStyle='#82f1ff';ctx.shadowBlur=5;ctx.shadowColor='#002028';
        ctx.fillText('星瞳  /  '+zoom+'×',0,radius*.82);ctx.restore();
      }
      const m=this.mini,scale=g.field?.87:p.mode===6?.32:1.5;
      m.fillStyle='#182b2d';m.fillRect(0,0,300,300);
      m.save();m.translate(150,150);m.scale(scale,scale);m.translate(-p.x,-p.z);
      if(g.field){
        if(!this.mapCache||E.distance(this.mapCache,p)>42){
          const canvas=document.createElement('canvas');canvas.width=canvas.height=112;
          const ctx=canvas.getContext('2d'),img=ctx.createImageData(112,112);
          const x=Math.round(p.x),z=Math.round(p.z);
          for(let i=0;i<112*112;i++){
            const a=x+(i%112-56)*4,b=z+(Math.floor(i/112)-56)*4;
            const h=g.map.relief(a,b),path=g.map.path(a,b);
            img.data.set(path<5?[160,137,95,235]:h<0?[37,103,137,226]:[42+h*.82,74+h*.55,56+h*.56,228],i*4);
          }
          ctx.putImageData(img,0,0);this.mapCache={canvas,x,z};
        }
        const cache=this.mapCache;
        m.drawImage(cache.canvas,cache.x-226,cache.z-226,448,448);
        m.fillStyle='#e8e1c5aa';
        for(const q of E.places)if(abs(q.x-p.x)<220&&abs(q.z-p.z)<220)
          for(const b of q.houses)m.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d);
        for(const q of E.forts)m.fillRect(q.x-9,q.z-9,18,18);
        for(const q of g.map.gates){m.fillStyle='#f7ecdb';m.fillRect(q.x-5,q.z-5,10,10);}
        for(const q of g.map.bases){m.fillStyle='#62dafa';m.fillRect(q.x-6,q.z-6,12,12);}
      }else{
        m.fillStyle='#29463c';m.fillRect(-E.half,-E.span,E.span,E.span+80);
        m.lineWidth=5;m.strokeStyle='#e9be82';m.strokeRect(-E.half,-E.span,E.span,E.span);
        m.fillStyle='#ab9880';
        for(let x=Math.floor(p.x/20)*20-120;x<p.x+120;x+=20)for(let z=Math.floor(p.z/20)*20-120;z<p.z+120;z+=20){
          const o=E.lot(g.id,x,z);if(o)m.fillRect(o.x-5,o.z-5,10,10);
        }
        for(const c of g.army.companies)if(c.n){
          m.fillStyle=c.side===1?'#62caff':'#ff6241';m.fillRect(c.x-3,c.z-3,6,6);
        }
        m.fillStyle='#416344';
        for(const tree of g.map.trees)m.fillRect(tree.x-1.5,tree.z-1.5,3,3);
        m.strokeStyle='#aa926a';m.lineWidth=10;m.beginPath();
        for(let z=-45;z<=115;z+=3)m.lineTo(g.map.road(z),z);
        m.stroke();
        m.fillStyle='#bdb29b';
        for(const b of g.map.blocks)if(b.w>1&&b.y<0)m.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d);
        m.fillStyle='#0d2121';
        for(const q of g.map.trenches)m.fillRect(q.x-q.w,q.z-1.4,2*q.w,2.8);
      }
      m.strokeStyle='#0b141c';m.lineWidth=1.3/scale;
      m.fillStyle='#84edab';
      for(const u of [...g.walkers,...(g.locals||[])]){m.beginPath();m.arc(u.x,u.z,3.3/scale,0,PI*2);m.fill();m.stroke();}
      for(const u of g.units) {
        m.fillStyle=u.side>0?'#79dfff':'#ff685a';
        m.beginPath();m.arc(u.x,u.z,4.4/scale,0,PI*2);m.fill();m.stroke();
      }
      m.restore();m.save();m.translate(150,150);
      m.font='bold 19px sans-serif';m.textAlign='center';m.fillStyle='#fff';
      m.shadowColor='#000';m.shadowBlur=4;m.fillText('北',0,-126);
      const factor=min(scale,114/max(.01,E.distance(p,dest)));
      m.save();m.translate((dest.x-p.x)*factor,(dest.z-p.z)*factor);m.rotate(PI/4);
      m.fillStyle='#ffbf41';m.fillRect(-6,-6,12,12);m.restore();
      m.rotate(p.yaw);m.lineWidth=2;m.strokeStyle='#0d232c';
      m.fillStyle='#cefcff42';m.beginPath();m.moveTo(0,0);m.arc(0,0,62,-2.28,-.86);m.fill();
      m.fillStyle='#fff';m.beginPath();m.moveTo(0,-14);m.lineTo(10,11);m.lineTo(0,6);m.lineTo(-10,11);m.closePath();m.fill();m.stroke();m.restore();
    }
    draw(dt,zoom){
      const g=this.game,p=g.p,c=this.camera,r=this.renderer;
      this.t+=dt;
      this.si=this.li=0;
      const rate=hypot(p.vx,p.vz);
      this.step+=dt*rate*1.67;
      const bob=sin(this.step)*min(1,rate*.24)*(p.mode||zoom||p.pose?.009:p.sprinting?.066:.04);
      c.position.set(p.x,p.y+bob,p.z);
      c.rotation.set(p.pitch+sin(this.t*94)*this.shake*.056,-p.yaw,E.isAir(p.mode)?E.clamp((p.vx*cos(p.yaw)+p.vz*sin(p.yaw))*.009,-.17,.17):0,'YXZ');
      const fov=zoom?360/PI*Math.atan(Math.tan(67*PI/360)/zoom):p.sprinting?76:67;
      c.fov+=(fov-c.fov)*min(1,dt*18);c.updateProjectionMatrix();c.updateMatrixWorld();
      if(g.room){
        c.position.set(g.room.x,p.eye+bob,g.room.z);
        r.clear();r.render(this.interior,c);
        this.ctx.clearRect(0,0,this.hud.width,this.hud.height);
        return;
      }
      const damp=g.weather===0?0:g.weather===1?.91:.73;
      this.wet+= (damp-this.wet)*(this.t<.18?1:min(1,dt*2.7));
      this.env(g,this.wet,this.t);
      if(g.weather===3)this.scene.fog.density=.021;
      if(g.field||E.isAir(p.mode)||p.mode===10)this.scene.fog.density*=.62;
      this.actorsStep();this.armies(g,this.t);this.particles(dt);
      if(abs(this.lastShade-g.hour)>.23||!this.lastPos||E.distance(this.lastPos,p)>7){
        r.shadowMap.needsUpdate=true;this.lastShade=g.hour;this.lastPos={x:p.x,z:p.z};
      }
      r.clear();r.render(this.scene,c);r.clearDepth();
      this.cabs.forEach((o,i)=>o.visible=i===p.mode);
      const cab=this.cabs[p.mode];
      if(p.mode===0){
        cab.position.set(min(.305,.245*c.aspect)+bob*.26,-.295+bob*.34-(zoom?.074:0),-.54+this.kick*.42);
        cab.rotation.set(.112+this.kick*.78,.22,-.08);
      }
      if(cab.userData.wheel)cab.userData.wheel.rotation.z=-.57*(p.vx*cos(p.yaw)+p.vz*sin(p.yaw))/E.modes[p.mode].speed;
      if(!zoom)r.render(this.fg,this.cams);this.hudStep(zoom);
      this.kick=max(0,this.kick-dt);this.hit=max(0,this.hit-dt);this.shake=max(0,this.shake-dt);
    }
  }
  E.View=View;
})(Ember,THREE,Isles);
