'use strict';
Object.assign(SB,(()=>{
  const {T,V}=SB;
  // A short optional encounter. Only the floating crystals are targets.
  function patrol(world,cam){
    const root=SB.group(world.scene),targets=[],boat=world.area?.track!=null;
    const gem=new T.OctahedronGeometry(.44),ring=new T.TorusGeometry(.56,.044,6,28);
    const cyan=new T.MeshBasicMaterial({color:0x76fff3}),red=new T.MeshBasicMaterial({color:0xff4660});
    const metal=new T.MeshStandardMaterial({color:0x36165b,emissive:0x521566,flatShading:true});
    let hp=5,score=0,elapsed=0,cooldown=0,invulnerable=0,next=0;
    const center=new V(),axis=new V(0,1,0),dir=new V(),screen=new V();
    const feet=world.feet;
    function visible(p){
      const n=Math.ceil(Math.hypot(p.x-feet.x,p.z-feet.z)*4);
      for(let i=1;i<=n;i++){
        const k=i/n;
        if(!world.clear(feet.x+(p.x-feet.x)*k,feet.z+(p.z-feet.z)*k,.14))return false;
      }
      return true;
    }
    function spawn(){
      cam.getWorldDirection(dir);dir.y=0;dir.normalize();
      for(let i=0;i<44;i++){
        const a=i<15?Math.sin(i*4+score+targets.length*3)*.49:i*2.4;
        center.copy(dir).applyAxisAngle(axis,a).multiplyScalar(boat?16:Math.max(3,9-i*.17)).add(feet);
        if(!visible(center)||targets.some(o=>o.g.position.distanceTo(center)<1.8))continue;
        const g=SB.group(root),orb=new T.Mesh(gem,metal),halo=new T.Mesh(ring,red);
        const core=new T.Mesh(gem,cyan);core.scale.set(.33,1.46,.33);core.rotation.z=Math.PI*.5;
        g.add(orb,halo,core);g.position.copy(center);
        g.position.y=(world.above(center.x,center.z)??feet.y)+1.6;
        targets.push({g,halo,phase:elapsed});return;
      }
    }
    function remove(o){
      root.remove(o.g);targets.splice(targets.indexOf(o),1);
    }
    function fire(x=0,y=0){
      if(cooldown>0)return false;
      cooldown=.18;cam.updateMatrixWorld();
      let target=null,best=Infinity;
      for(const o of targets){
        const pos=o.g.position;
        screen.copy(pos).project(cam);
        const err=Math.hypot((screen.x-x)*cam.aspect,screen.y-y);
        if(Math.abs(screen.z)<=1&&err<best&&err<.115+1.2/cam.position.distanceTo(pos)&&visible(pos)){
          target=o;best=err;
        }
      }
      if(target){score++;remove(target);return true;}
      return false;
    }
    function tick(dt){
      elapsed+=dt;invulnerable-=dt;cooldown-=dt;next-=dt;
      if(score>=6)return 'win';
      if(targets.length<2&&next<=0){spawn();next=1.1;}
      for(const o of targets.slice()){
        const p=o.g.position;
        dir.subVectors(feet,p);dir.y=0;
        const d=dir.length();
        if(d>31||!visible(p)){remove(o);continue;}
        if(d<1.29){
          remove(o);if(invulnerable<=0){hp--;invulnerable=1;}
          continue;
        }
        const phase=elapsed-o.phase;
        o.g.scale.setScalar(Math.min(1,.16+phase*2.6));
        o.g.rotation.y=phase*1.5;o.halo.rotation.x=phase*2;
        o.halo.material=d<4?red:cyan;
        p.addScaledVector(dir.normalize(),dt*(boat?1.35:.74+score*.07));
        p.y=(world.above(p.x,p.z)??feet.y)+1.57+Math.sin(phase*3)*.32;
      }
      return hp<=0?'lost':'';
    }
    return {tick,fire,get status(){return '护盾 '+hp+'　击退 '+score+'/6';},
      dispose(){world.scene.remove(root);[gem,ring,red,cyan,metal].forEach(m=>m.dispose());}};
  }
  return {patrol};
})());
