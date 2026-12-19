(function(root){
  'use strict';
  const T=THREE,{V,random}=RW;
  const yAxis=V(0,1,0),temp=new T.Object3D(),tint=new T.Color();
  function sprite(texture,color,size,opacity=1){
    const mat=new T.SpriteMaterial({map:texture,color,blending:T.AdditiveBlending,transparent:true,
      opacity,depthWrite:false,toneMapped:false,fog:false});
    const s=new T.Sprite(mat);s.scale.set(size,size,1);return s;
  }
  class FX {
    constructor(scene,halo,low){
      this.scene=scene;this.halo=halo;this.low=low;
      this.sparks=[];this.traces=[];this.bursts=[];this.rings=[];
      this.rng=random(6842);
      this.capacity=low?570:1350;
      const mat=new T.MeshBasicMaterial({toneMapped:false,fog:false});
      const additive=new T.MeshBasicMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false});
      this.shards=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,this.capacity);
      this.lights=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),additive,1600);
      this.parts=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5),additive,this.capacity);
      for(const o of [this.shards,this.lights,this.parts]){
        o.frustumCulled=false;o.count=0;scene.add(o);o.instanceMatrix.setUsage(T.DynamicDrawUsage);
      }
      this.pool=Array.from({length:low?42:94},()=>{
        const s=sprite(halo,0xffffff,5);scene.add(s);s.visible=false;return s;
      });
      this.ringPool=Array.from({length:14},()=>{
        const m=new T.Mesh(new T.RingGeometry(.93,1,72),new T.MeshBasicMaterial({
          color:0xffffff,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false
        }));
        scene.add(m);m.visible=false;return m;
      });
      this.cursor=0;
    }
    reset(){
      this.sparks.length=0;this.traces.length=0;this.bursts.length=0;this.rings.length=0;
    }
    vector(){
      const rand=this.rng;
      return V(rand()-.5,rand()-.5,rand()-.5).normalize();
    }
    glow(pos,size,color,opacity=1,w=1){
      if(this.cursor>=this.pool.length)return;
      const s=this.pool[this.cursor++];s.position.copy(pos);s.scale.set(size*w,size,1);
      s.material.color.set(color);s.material.opacity=opacity;s.visible=true;
    }
    ray(a,b,r,color,intensity=1){
      const o=this.lights;
      if(o.count>=1600)return;
      const delta=b.clone().sub(a),len=delta.length();
      if(len<.0001)return;
      temp.position.copy(a).lerp(b,.5);temp.scale.set(r,len,r);
      temp.quaternion.setFromUnitVectors(yAxis,delta.multiplyScalar(1/len));temp.updateMatrix();
      o.setMatrixAt(o.count,temp.matrix);o.setColorAt(o.count,tint.set(color).multiplyScalar(intensity));o.count++;
    }
    streak(a,b,r,col,amount=1){
      this.ray(a,b,r,col,amount);this.ray(a,b,r*2.65,col,amount*.22);
    }
    explosion(pos,r,big=false,cold=false){
      const duration=big?1.56:r>5?.84:.4;
      const color=cold?0x39dfff:0xff490d;
      this.bursts.push({pos:pos.clone(),age:0,duration,r,color});
      if(r>3)this.rings.push({pos:pos.clone(),age:0,duration:duration*.78,r:r*3.5,color:cold?0x44eeff:0xff8e49});
      let n=big?264:r>6?84:Math.ceil(r*5);
      if(this.low)n*=.55;
      for(let i=0;i<n;i++){
        const u=this.rng(),dir=this.vector(),hot=i%4!==0;
        this.sparks.push({pos:pos.clone().addScaledVector(dir,r*.06),vel:dir.multiplyScalar(r*(1.6+this.rng()*7.2)),
          life:duration*(.31+u*(hot?1:2.2)),age:0,size:r*(hot?.011+.022*u:.031+.057*u),
          color:hot?(cold?0x62efff:this.rng()<.38?0xff6628:0xffd578):[0x243953,0x57677e,0x382436][i%3],hot,
          rot:this.rng()*9});
      }
      if(this.sparks.length>this.capacity)this.sparks.splice(0,this.sparks.length-this.capacity);
    }
    handle(events,p,aspect){
      for(const ev of events){
        if(ev.type==='fire'){
          const a=p.pos.clone().addScaledVector(p.dir,3.65).addScaledVector(p.right,ev.side*1.71*aspect/1.77778)
            .addScaledVector(p.up,-.69);
          this.traces.push({a,b:ev.end.clone(),age:0,duration:.094,col:0x49ebff});
          if(ev.contact)this.explosion(ev.end,1.32,false,true);
        }else if(ev.type==='kill'){
          const boss=ev.kind==='core';
          this.explosion(ev.pos,boss?36:ev.r,boss);
          if(boss)for(let i=-3;i<=3;i++){
            const a=ev.pos.clone().addScaledVector(p.right,i*34).addScaledVector(p.up,10*this.rng()-5);
            this.explosion(a,12+this.rng()*13,true);
          }
        }else if(ev.type==='arc'){
          const pulse=ev.pos.distanceTo(p.pos)<1;
          const start=pulse?ev.pos.clone().addScaledVector(p.dir,7.2).addScaledVector(p.up,-3.15):ev.pos.clone();
          let a=start;
          for(let i=1;i<=9;i++){
            const b=start.clone().lerp(ev.end,i/9);
            if(i<9)b.addScaledVector(this.vector(),ev.end.distanceTo(start)*(pulse&&i<3?.013:.031));
            this.traces.push({a,b,age:0,duration:.156,col:0xbd89ff,arc:true,pulse});a=b;
          }
        }else if(ev.type==='blast'||ev.type==='parry')this.explosion(ev.pos,ev.r||3,false,ev.type==='parry');
        else if(ev.type==='warp')this.rings.push({pos:ev.pos.clone(),age:0,duration:.45,r:17,color:0xec4fff});
        else if(ev.type==='pulse'){
          this.rings.push({pos:p.pos.clone().addScaledVector(p.dir,68),age:0,duration:.54,r:132,color:0x7ef5ff});
        }
      }
    }
    update(game,dt,camera){
      const p=game.player;
      this.parts.count=this.shards.count=this.lights.count=this.cursor=0;
      for(const e of this.bursts){
        e.age+=dt;
        const x=Math.min(1,e.age/e.duration),a=(1-x)**1.35;
        this.glow(e.pos,e.r*(5.2+2.3*x),e.color,a*1.41);
        this.glow(e.pos,e.r*(2.81+1.26*x),0xfffbdd,a*1.82);
        if(e.r>4)this.glow(e.pos,e.r*.34,e.color,a*.87,29);
      }
      this.bursts=this.bursts.filter(e=>e.age<e.duration);
      for(const t of this.traces){
        t.age+=dt;const now=Math.min(1,t.age/t.duration);
        const first=t.arc?0:Math.max(0,(now-.24)/.76),last=t.arc?1:Math.min(1,.44+now*2.7);
        const a=t.a.clone().lerp(t.b,first),b=t.a.clone().lerp(t.b,last);
        const radius=t.pulse?Math.min(.099,.009+a.distanceTo(p.pos)*.0026):t.arc?.107:.05;
        this.streak(a,b,radius,t.col,(t.pulse?1.33:1.74)*(1-now));
      }
      this.traces=this.traces.filter(t=>t.age<t.duration);
      for(const particle of this.sparks){
        particle.age+=dt;
        const o=particle.hot?this.parts:this.shards;
        const t=Math.max(0,1-particle.age/particle.life);
        particle.pos.addScaledVector(particle.vel,dt);
        particle.vel.multiplyScalar(Math.exp(-dt*1.2));
        temp.position.copy(particle.pos);
        const size=particle.size*Math.sqrt(t);
        if(particle.hot){
          temp.scale.set(size,size+particle.vel.length()*.062*t,size);
          temp.quaternion.setFromUnitVectors(yAxis,particle.vel.clone().normalize());
        }else{
          temp.scale.set(size,1.8*size,.81*size);
          temp.rotation.set(particle.rot+particle.age*9,particle.rot*7,particle.age*7);
        }
        temp.updateMatrix();o.setMatrixAt(o.count,temp.matrix);
        o.setColorAt(o.count,tint.set(particle.color).multiplyScalar(particle.hot?t*2.38:1));
        o.count++;
      }
      this.sparks=this.sparks.filter(e=>e.age<e.life);
      for(const b of game.rounds){
        if(b.dead)continue;
        const missile=b.kind==='missile',bomb=b.kind==='torpedo';
        const tail=b.pos.clone().addScaledVector(b.vel,missile?-.104:bomb?-.18:-.086);
        this.streak(b.pos,tail,missile?.26:bomb?.48:.26,missile?0x7df9ff:bomb?0xff3691:0xff3b0e,1.64);
        this.glow(b.pos,missile?5:bomb?11:6,missile?0x48ecff:bomb?0xff1751:0xff3e11,1.1);
      }
      for(const e of game.beams){
        const d=e.end.clone().sub(e.origin);
        // Leave a clear near plane while the laser points directly into the camera.
        const forward=d.clone().normalize(),from=p.pos.clone().sub(e.origin);
        const distance=from.dot(forward);
        const close=from.addScaledVector(forward,-distance).length();
        d.setLength(close<12&&distance>0?Math.max(1,distance-18):1650);
        this.streak(e.origin,e.origin.clone().add(d),e.warning>0?.26:3.5,e.warning>0?0xff2d0c:0xff8350,e.warning>0?.9:1.8);
        this.glow(e.origin,e.warning>0?24:84,0xff4315,1);
      }
      for(let i=0;i<this.ringPool.length;i++){
        const mesh=this.ringPool[i],o=this.rings[i];
        if(!o){mesh.visible=false;continue;}
        mesh.visible=true;o.age+=dt;
        const t=Math.min(1,o.age/o.duration);
        mesh.position.copy(o.pos);mesh.quaternion.copy(camera.quaternion);
        mesh.material.color.set(o.color);mesh.material.opacity=(1-t)**2*.94;
        mesh.scale.setScalar((1-(1-t)**2)*o.r);
      }
      this.rings=this.rings.filter(r=>r.age<r.duration).slice(-14);
      for(const obj of [this.parts,this.shards,this.lights]){
        obj.instanceMatrix.needsUpdate=true;if(obj.instanceColor)obj.instanceColor.needsUpdate=true;
      }
      for(let i=this.cursor;i<this.pool.length;i++)this.pool[i].visible=false;
    }
  }
  root.Effects={FX,sprite};
})(globalThis);
