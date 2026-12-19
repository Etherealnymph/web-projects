// Riftwing combat simulation.  +Y is up, the pilot looks along local -Z.
(function(root){
  'use strict';
  const T=typeof module==='undefined'?THREE:require('../assets/three.min.js');
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const clamp=T.MathUtils.clamp, TAU=2*Math.PI, axisY=V(0,1,0), front=V(0,0,-1);
  const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  const approach=(a,b,rate,dt)=>a+(b-a)*(1-Math.exp(-rate*dt));
  function random(seed){
    const next=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
    next.copy=()=>random(seed);
    return next;
  }
  const upgrades=[
    {id:'arc',title:'电弧弹链',detail:'机炮命中时，将 60% 伤害传给附近另一架敌机。',icon:'chain'},
    {id:'swarm',title:'蜂群导弹',detail:'每次发射追加两枚追踪弹，导弹补充时间缩短 40%。',icon:'missile'},
    {id:'vamp',title:'回收装甲',detail:'每次击毁目标修复 9 点机体，立即修复 32 点。',icon:'shield'},
    {id:'rapid',title:'超频炮管',detail:'射速提高 35%，单发热量降低 35%。',icon:'gun'},
    {id:'pulse',title:'脉冲反应堆',detail:'立即充满脉冲。后续充能加倍，释放时恢复全部护盾。',icon:'pulse'},
    {id:'blink',title:'相位引擎',detail:'闪避冷却减半，穿过来袭火力时反射范围增加一倍。',icon:'dash'}
  ];
  const difficulties=[
    {name:'新兵',attack:.57,health:.84,assist:.053,fire:.83},
    {name:'飞行员',attack:.89,health:1,assist:.035,fire:1},
    {name:'王牌',attack:1.42,health:1.23,assist:.019,fire:1.23}
  ];
  const names={scout:'截击机',heavy:'轰炸机',ace:'猎手',node:'护盾发生器',core:'反应堆'};
  const multi=(v,s)=>v.clone().multiplyScalar(s);
  const add=(a,b,s=1)=>a.clone().addScaledVector(b,s);
  function sphereHit(start,dir,center,radius,maxDist){
    const dx=center.x-start.x,dy=center.y-start.y,dz=center.z-start.z;
    const dist=dx*dir.x+dy*dir.y+dz*dir.z;
    if(dist<0||dist>maxDist+radius)return Infinity;
    const miss=dx*dx+dy*dy+dz*dz-dist*dist;
    if(miss>=radius*radius)return Infinity;
    return Math.max(0,dist-Math.sqrt(radius*radius-miss));
  }
  function asteroids(seed){
    const rand=random(seed+101),rocks=[];
    // A broad, clear first firing lane with solid cover on the flanks.
    for(let i=0;i<175;i++){
      const r=3+rand()**2*30;
      const p=V((rand()-.5)*1400,(rand()-.5)*750,(rand()-.5)*1350);
      if(p.length()<135||p.z<0&&Math.abs(p.x)<190&&Math.abs(p.y)<105)continue;
      rocks.push({pos:p,r,spin:rand()*.25+.03,shape:i%6});
    }
    rocks.push({pos:V(-87,-21,-127),r:13,spin:.046,shape:3},{pos:V(132,44,-159),r:19,spin:.03,shape:4});
    return rocks;
  }
  class Battle {
    constructor(options={}){
      this.seed=options.seed??904;
      this.rand=random(options.sequence??this.seed);this.difficulty=options.difficulty??1;this.cfg=difficulties[this.difficulty];
      this.endless=!!options.endless;this.serial=0;this.level=0;this.cycle=0;
      this.phase='combat';this.time=0;this.totalTime=0;this.stageTime=0;this.slow=0;
      this.player={pos:V(),vel:V(),pitch:0,yaw:0,roll:0,q:new T.Quaternion(),
        right:V(1,0,0),up:V(0,1,0),dir:V(0,0,-1),hull:100,shield:75,regen:0,heat:0,
        shot:0,overheat:0,missiles:4,reload:0,missileDelay:0,dash:0,dashCD:0,dashVector:V(),
        charge:38,invuln:1.2,boost:0,side:1,firing:false,impact:0,bump:0};
      this.stats={kills:0,score:0,shots:0,hits:0,best:0,parries:0,rockets:0,damage:0};
      this.perks=new Set();this.combo=0;this.streak=0;this.multiplier=1;
      this.enemies=[];this.rounds=[];this.events=[];this.beams=[];this.rocks=asteroids(this.seed);
      this.boss=null;this.aim=null;this.tracked=null;this.targetId=null;this.snap=0;
      this.lock=0;this.locked=null;this.desired=null;this.pulseFlash=0;
      this.beginStage();
    }
    emit(type,data={}){this.events.push({type,...data});}
    drain(){const result=this.events;this.events=[];return result;}
    get score(){return this.stats.score;}
    get shielded(){return this.enemies.some(e=>e.kind==='node'&&e.hp>0);}
    get mission(){
      if(this.level===0)return '突破封锁';
      if(this.level===1)return '清剿轰炸机群';
      return this.shielded?'摧毁护盾发生器':'击穿反应堆';
    }
    get stage(){return this.cycle*3+this.level+1;}
    get remaining(){return this.level===2?this.enemies.filter(e=>e.hp>0&&e.kind==='node').length:this.total-this.destroyed;}
    get dashTime(){return this.perks.has('blink')?1.1:2.2;}
    get reloadTime(){return this.perks.has('swarm')?2.4:4;}
    get modeName(){return this.endless?'无尽战区':'突袭战役';}
    nextId(){return ++this.serial;}
    resetLook(){
      const p=this.player;
      p.q.setFromEuler(new T.Euler(p.pitch,p.yaw,p.roll,'YXZ'));
      p.dir.copy(front).applyQuaternion(p.q);
      p.right.set(1,0,0).applyQuaternion(p.q);
      p.up.copy(axisY).applyQuaternion(p.q);
    }
    beginStage(){
      this.phase='combat';this.stageTime=0;this.destroyed=0;this.spawned=0;this.wait=0;
      this.lock=0;this.locked=this.aim=this.desired=this.tracked=null;this.snap=0;
      this.enemies.length=0;this.rounds.length=0;this.beams.length=0;this.boss=null;
      const p=this.player;
      p.invuln=this.level===0?3:1.4;p.impact=0;p.overheat=0;p.heat=0;p.dashCD=0;p.missileDelay=0;
      p.shield=75;p.hull=Math.min(100,p.hull+(this.level===0?0:15));
      p.missiles=4;p.reload=0;p.pos.set(0,0,0);p.vel.set(0,0,0);p.yaw=p.pitch=p.roll=0;
      p.shot=0;p.firing=false;p.boost=p.dash=0;p.dashVector.set(0,0,0);p.regen=0;p.bump=0;
      this.resetLook();this.streak=0;this.combo=0;this.multiplier=1;this.pulseFlash=0;this.slow=0;
      const bonus=Math.min(this.cycle,4);
      this.total=this.level===0?9+bonus:this.level===1?14+bonus:4;
      if(this.level===2){
        const b=this.boss={pos:V(0,0,-272),q:new T.Quaternion(),shieldHit:0,salvo:2.5,laser:3.65,reinforce:5.2};
        for(const [x,y,z,kind] of [[-72,0,18,'node'],[72,0,18,'node'],[0,34,-2,'node'],[0,-1,31,'core']]){
          const e=this.spawn(kind,b.pos.clone().add(V(x,y,z)));
          e.local=V(x,y,z);
        }
        this.spawn('ace',V(-112,20,-154));
        this.spawn('scout',V(128,-25,-162));
      }else{
        const formation=this.level===0?
          [[-1,0,-126,'scout'],[58,17,-164,'scout'],[-82,-19,-186,'scout'],[-49,34,-256,'ace']]:
          [[-31,-1,-193,'heavy'],[77,15,-220,'heavy'],[-90,22,-148,'ace'],[36,-25,-149,'scout'],[12,47,-236,'scout']];
        for(const [x,y,z,kind] of formation)this.spawn(kind,V(x,y,z));
      }
      this.emit('stage',{stage:this.stage});
    }
    spawn(kind,pos){
      const big=kind==='node'||kind==='core',heavy=kind==='heavy',ace=kind==='ace';
      const hp=Math.round(({scout:62,ace:92,heavy:188,node:325,core:1450})[kind]*this.cfg.health*
        (1+Math.min(this.cycle,6)*.12));
      const e={kind,name:names[kind],id:this.nextId(),pos,vel:V(),hp,max:hp,
        r:({scout:6.7,ace:7.2,heavy:12,node:10.8,core:17})[kind],
        t:0,flash:0,big,dead:false,side:this.rand()<.5?-1:1,
        phase:this.rand()*TAU,cool:(.85+this.rand()*2.6)/(this.cfg.fire),burst:0,burstWait:0,
        speed:heavy?20:ace?46:32,roll:0,dodge:0,run:0};
      if(this.spawned===0&&this.level===0){e.cool=2.1;e.phase=1;e.side=1;}
      this.enemies.push(e);this.spawned++;
      return e;
    }
    spawnMore(kind){
      const p=this.player;
      const sign=this.rand()<.5?1:-1;
      let pos=p.pos.clone().addScaledVector(p.dir,195+this.rand()*95)
        .addScaledVector(p.right,sign*(50+this.rand()*108)).addScaledVector(p.up,(this.rand()-.5)*120);
      if(this.level===2)pos=add(this.boss.pos,p.right,sign*120).addScaledVector(p.dir,-100);
      this.spawn(kind,pos);this.emit('warp',{pos:pos.clone()});
    }
    selectUpgrade(id){
      if(this.phase!=='upgrade'||!this.choices.some(u=>u.id===id))return;
      this.perks.add(id);
      if(id==='vamp')this.player.hull=Math.min(100,this.player.hull+32);
      if(id==='pulse')this.player.charge=100;
      if(id==='repair')this.player.hull=100;
      this.level++;
      if(this.level>=3){this.level=0;this.cycle++;}
      this.beginStage();
    }
    clearStage(){
      this.phase='cleared';this.slow=this.level===2?.54:.24;
      this.wait=this.level===2?1.15:.76;
      this.rounds.length=0;this.beams.length=0;
      this.stats.score+=Math.round(750*(1+this.cycle)+this.player.hull*3);
      this.emit('clear',{final:this.level===2});
    }
    afterClear(){
      if(this.level===2&&!this.endless){
        this.phase='victory';this.emit('win');return;
      }
      this.phase='upgrade';
      const pool=upgrades.filter(u=>!this.perks.has(u.id));
      this.choices=[];
      while(pool.length&&this.choices.length<3)this.choices.push(...pool.splice(Math.floor(this.rand()*pool.length),1));
      if(this.choices.length<3)this.choices.push({id:'repair',title:'全面维修',detail:'恢复全部机体和护盾，继续进入下一片战区。',icon:'shield'});
      this.emit('upgrade');
    }
    canHit(e){return e&&e.hp>0&&(e.kind!=='core'||!this.shielded);}
    nearest(preferFront=true){
      const p=this.player;let best=null,score=Infinity;
      for(const e of this.enemies){
        if(!this.canHit(e))continue;
        const r=e.pos.clone().sub(p.pos),d=r.length(),dot=p.dir.dot(r)/Math.max(.01,d);
        const s=d+(preferFront?230:55)*(1-dot)-(e.big?32:0);
        if(s<score){score=s;best=e;}
      }
      return best;
    }
    track(){
      if(this.phase!=='combat')return;
      const best=this.nearest();
      if(best){this.tracked=best;this.snap=.69;}
    }
    steer(dt,input){
      const p=this.player,dx=input.dx||0,dy=input.dy||0;
      if(Math.abs(dx)+Math.abs(dy)>.025)this.snap=0;
      p.yaw-=dx;p.pitch-=dy;
      if(this.snap>0){
        if(!this.canHit(this.tracked))this.tracked=null;
        if(this.tracked){
          const v=this.tracked.pos.clone().sub(p.pos).normalize();
          const yaw=angleDiff(Math.atan2(-v.x,-v.z),p.yaw);
          const pitch=Math.asin(v.y)-p.pitch;
          const rate=Math.min(1,dt*10,dt*6/Math.max(.001,Math.hypot(yaw,pitch)));
          p.yaw+=rate*yaw;p.pitch+=rate*pitch;
          if(Math.abs(yaw)+Math.abs(pitch)<.015)this.snap=0;
        }
      }else this.tracked=null;
      this.snap=Math.max(0,this.snap-dt);
      p.pitch=clamp(p.pitch,-1.515,1.515);
      p.yaw=angleDiff(p.yaw,0);
      p.roll=approach(p.roll,clamp(-dx*.11/Math.max(dt,.005)-(input.x||0)*.136,-.33,.33),7,dt);
      this.resetLook();
    }
    move(dt,input){
      const p=this.player;
      const throttle=input.z||0,x=input.x||0,y=input.y||0;
      p.boost=approach(p.boost,input.boost?1:0,6.4,dt);
      const cruise=4+throttle*(throttle<0?40:61);
      const delta=multi(p.dir,cruise+p.boost*83).addScaledVector(p.right,x*52).addScaledVector(p.up,y*48);
      if(p.dash>0)delta.addScaledVector(p.dashVector,208*Math.min(1,p.dash*8));
      p.vel.lerp(delta,1-Math.exp(-dt*(p.dash>0?22:6.4)));
      p.pos.addScaledVector(p.vel,dt);
      if(p.pos.length()>615){
        const outward=p.pos.clone().normalize();p.pos.setLength(615);
        p.vel.addScaledVector(outward,-Math.max(0,p.vel.dot(outward)));
      }
      const collision=(center,r)=>{
        const diff=p.pos.clone().sub(center);
        if(diff.lengthSq()>=r*r)return;
        if(diff.lengthSq()<.01)diff.set(0,0,1);
        diff.normalize();
        p.pos.copy(center).addScaledVector(diff,r);
        const impact=-diff.dot(p.vel);
        if(impact>0)p.vel.addScaledVector(diff,impact*1.38);
        if(impact>28&&p.bump<=0){this.hurt(9,center);p.bump=.9;}
      };
      for(const rock of this.rocks)if(p.pos.distanceToSquared(rock.pos)<(rock.r+6)**2)collision(rock.pos,rock.r*1.02+4);
      if(this.boss)collision(this.boss.pos,144);
    }
    dash(x,y){
      const p=this.player;if(p.dashCD>0||this.phase!=='combat')return false;
      if(!x&&!y)x=p.pos.x>0?-1:1;
      p.dashVector.copy(p.right).multiplyScalar(x).addScaledVector(p.up,y).normalize();
      p.dash=.29;p.invuln=Math.max(.45,p.invuln);p.dashCD=this.dashTime;
      this.emit('dash',{x,y});
      return true;
    }
    aimAt(dt,input){
      const p=this.player;
      const direct=p.dir.clone().addScaledVector(p.right,input.aimX||0).addScaledVector(p.up,input.aimY||0).normalize();
      this.fireDir=direct;
      let best=Infinity,candidate=null,lockBest=Infinity,lockTarget=null;
      for(const e of this.enemies){
        if(!this.canHit(e))continue;
        const v=e.pos.clone().sub(p.pos),d=Math.max(v.length(),.001);
        const cos=direct.dot(v)/d;if(cos<.58)continue;
        const edge=Math.max(0,Math.sqrt(Math.max(0,2*(1-cos)))-e.r/d);
        const rank=edge+d*.000038+(1-cos)*.25;
        if(edge<this.cfg.assist&&rank<best){best=rank;candidate=e;}
        if(edge<.29&&rank<lockBest){lockBest=rank;lockTarget=e;}
      }
      this.aim=candidate;
      this.desired=lockTarget;
      if(this.locked!==lockTarget){this.locked=lockTarget;this.lock=0;}
      if(this.locked){
        const old=this.lock;
        this.lock=Math.min(1,this.lock+dt*3.3);
        if(old<1&&this.lock>=1&&p.missiles)this.emit('locked');
      }
    }
    hit(e,n,source='cannon'){
      if(!this.canHit(e)||this.phase!=='combat')return;
      const p=this.player,amount=Math.min(e.hp,n);e.hp-=amount;e.flash=.094;
      this.stats.damage+=amount;
      if(source!=='pulse')p.charge=Math.min(100,p.charge+amount*(this.perks.has('pulse')?.51:.255));
      this.emit('hit',{id:e.id,pos:e.pos.clone(),amount,source,killed:e.hp<=0});
      if(e.hp>0)return;
      e.dead=true;
      this.stats.kills++;this.destroyed++;
      this.combo=this.streak>0?this.combo+1:1;this.streak=5;
      this.stats.best=Math.max(this.combo,this.stats.best);
      this.multiplier=Math.min(5,1+.5*(this.combo-1));
      const gain=Math.round(({scout:125,heavy:300,ace:220,node:420,core:1500})[e.kind]*this.multiplier);
      this.stats.score+=gain;
      if(this.perks.has('vamp'))p.hull=Math.min(100,p.hull+9);
      p.shield=Math.min(75,p.shield+5);
      this.emit('kill',{kind:e.kind,id:e.id,pos:e.pos.clone(),vel:e.vel.clone(),r:e.r,gain,combo:this.combo});
      if(e.kind==='node'&&!this.shielded){
        this.boss.laser=Math.min(1.68,this.boss.laser);
        this.boss.salvo=Math.min(.94,this.boss.salvo);this.emit('breach');
      }
      if(e.kind==='core'){
        for(const other of this.enemies.filter(e=>!e.big&&!e.dead)){
          this.emit('kill',{kind:other.kind,id:other.id,pos:other.pos.clone(),r:other.r,vel:other.vel.clone(),gain:0,combo:0});
        }
        this.boss=null;this.enemies.length=0;this.clearStage();
      }
    }
    fire(){
      const p=this.player;
      p.shot+=this.perks.has('rapid')?.055:.076;
      p.heat+=this.perks.has('rapid')?.022:.034;
      p.side*=-1;
      this.stats.shots++;
      let dir=this.fireDir.clone();
      if(this.aim)dir=this.aim.pos.clone().sub(p.pos).normalize();
      let dist=950,victim=null,rockHit=false,torpedo=null;
      for(const e of this.enemies){
        if(e.hp<=0)continue;
        const radius=e.kind==='core'&&this.shielded?24:e.r;
        const d=sphereHit(p.pos,dir,e.pos,radius,dist);
        if(d<dist){dist=d;victim=e;}
      }
      for(const a of this.rocks){
        const d=sphereHit(p.pos,dir,a.pos,a.r*.92,dist);
        if(d<dist){dist=d;victim=null;rockHit=true;}
      }
      for(const b of this.rounds){
        if(b.kind!=='torpedo'||b.dead)continue;
        const d=sphereHit(p.pos,dir,b.pos,3.8,dist);
        if(d<dist){dist=d;victim=null;torpedo=b;rockHit=false;}
      }
      const end=add(p.pos,dir,dist);
      this.emit('fire',{pos:p.pos.clone(),end,side:p.side,contact:!!(victim||torpedo||rockHit)});
      if(torpedo){
        torpedo.dead=true;this.stats.score+=45;this.stats.hits++;
        this.emit('blast',{pos:end,r:4});
      }
      if(victim&&!this.canHit(victim)){
        if(this.boss.shieldHit<=0)this.emit('barrier',{pos:end});
        this.boss.shieldHit=.21;
      }else if(victim){
        this.stats.hits++;
        this.hit(victim,11);
        if(this.perks.has('arc')){
          let chain=null,max=152;
          for(const other of this.enemies)if(other!==victim&&this.canHit(other)){
            const d=victim.pos.distanceTo(other.pos);
            if(d<max){max=d;chain=other;}
          }
          if(chain){this.emit('arc',{pos:victim.pos.clone(),end:chain.pos.clone()});this.hit(chain,6.6,'chain');}
        }
      }
      if(p.heat>=1){p.heat=1;p.overheat=1.36;this.emit('hot');}
    }
    missile(){
      const p=this.player;
      if(this.phase!=='combat'||p.missiles<=0||p.missileDelay>0)return false;
      const target=this.locked;
      if(!this.canHit(target))return false;
      const swarm=this.perks.has('swarm'),guided=this.lock>=1;
      p.missiles--;p.missileDelay=.59;this.stats.rockets++;
      for(let i=0;i<(swarm?3:1);i++){
        const x=i===0?(p.side*3):i===1?-7:7;
        const pos=p.pos.clone().addScaledVector(p.right,x).addScaledVector(p.up,-2).addScaledVector(p.dir,5);
        const vel=multi(p.dir,83).addScaledVector(p.right,x*16).addScaledVector(p.up,-12);
        this.rounds.push({id:this.nextId(),kind:'missile',pos,vel,target,life:5,age:0,
          damage:(guided?91:55)*(i===0?1:.52),dead:false});
      }
      this.emit('missile',{guided});return true;
    }
    pulse(){
      const p=this.player;if(this.phase!=='combat'||p.charge<100)return false;
      p.charge=0;p.invuln=Math.max(p.invuln,.83);p.heat=0;p.overheat=0;
      if(this.perks.has('pulse'))p.shield=75;
      this.pulseFlash=.58;this.slow=.22;
      this.emit('pulse',{pos:p.pos.clone()});
      for(const b of this.rounds)if(b.kind!=='missile')b.dead=true;
      for(const e of [...this.enemies])if(this.canHit(e)&&e.pos.distanceTo(p.pos)<365){
        this.emit('arc',{pos:p.pos.clone(),end:e.pos.clone()});this.hit(e,e.big?64:84,'pulse');
      }
      return true;
    }
    hurt(amount,from){
      const p=this.player;if(p.invuln>0||this.phase!=='combat')return;
      const n=amount*this.cfg.attack*(1+.1*Math.min(this.cycle,4));
      const prev=p.shield;
      p.shield=Math.max(0,p.shield-n);p.hull=Math.max(0,p.hull-Math.max(0,n-prev));
      p.regen=4.1;p.impact=.43;
      this.emit('hurt',{pos:from.clone(),shield:p.shield>0,broken:prev>0&&p.shield===0});
      if(!p.hull){this.phase='defeat';this.emit('defeat');}
    }
    bolt(e,torpedo=false){
      const p=this.player,dir=p.pos.clone().sub(e.pos),d=dir.length();
      const speed=torpedo?57:96+12*this.cfg.fire;
      dir.addScaledVector(p.vel,Math.min(.38,d/speed*.48));
      const spread=torpedo?0:e.kind==='ace'?3:5;
      dir.x+=(this.rand()-.5)*spread;dir.y+=(this.rand()-.5)*spread;
      const pos=e.pos.clone().addScaledVector(dir.normalize(),e.r);
      this.rounds.push({id:this.nextId(),kind:torpedo?'torpedo':'bolt',pos,
        vel:dir.multiplyScalar(speed),life:torpedo?8:5.5,age:0,origin:e.pos.clone(),
        damage:torpedo?24:e.big?11:e.kind==='ace'?9:7,dead:false});
      this.emit('enemyShot',{pos:pos.clone(),torpedo});
    }
    moveEnemy(e,dt){
      e.t+=dt;e.flash=Math.max(0,e.flash-dt);e.cool-=dt;e.burstWait-=dt;
      const p=this.player;
      if(e.big)return;
      const to=p.pos.clone().sub(e.pos),d=Math.max(.001,to.length());to.divideScalar(d);
      const lateral=V().crossVectors(axisY,to).normalize().multiplyScalar(e.side);
      const heavy=e.kind==='heavy',ace=e.kind==='ace';
      const moving=this.stageTime<.8&&this.level===0?.23:1;
      const desired=heavy?176:ace?118:126;
      if(!heavy&&e.run<=0&&e.t>5+e.phase*1.27&&d<190){
        // Commit to a strafe rather than orbiting the pilot at point-blank range.
        e.run=2.06;e.t=0;e.flyby=false;
        e.dive=multi(to,d).addScaledVector(p.vel,.58).addScaledVector(lateral,21);
        e.dive.y+=Math.sin(e.phase)*9;e.dive.setLength(ace?151:128);
      }
      e.run=Math.max(0,e.run-dt);
      const pass=e.run>0;
      const radial=clamp((d-desired)*.69,-65,53);
      const v=pass?e.dive.clone():multi(to,radial).addScaledVector(lateral,e.speed*(.45+.55*Math.sin(e.phase+e.t*.65)));
      if(!pass)v.y+=11*Math.cos(e.t*.93+e.phase)-.19*(e.pos.y-p.pos.y);
      if(pass&&d<53&&!e.flyby){this.emit('flyby',{pos:e.pos.clone()});e.flyby=true;}
      if(d<(pass?17:41))v.addScaledVector(to,pass?-59:-96);
      for(const other of this.enemies)if(other!==e&&!other.big){
        const delta=e.pos.clone().sub(other.pos),len=delta.length();
        if(len<36&&len>.001)v.addScaledVector(delta,(36-len)/len*1.15);
      }
      for(const rock of this.rocks){
        const close=rock.r+e.r+15;
        if(e.pos.distanceToSquared(rock.pos)<close*close){
          const delta=e.pos.clone().sub(rock.pos);v.addScaledVector(delta.normalize(),56);
        }
      }
      e.vel.lerp(v.multiplyScalar(moving),1-Math.exp(-(pass?4.55:2.55)*dt));
      e.pos.addScaledVector(e.vel,dt);e.roll=.23*Math.sin(e.t*1.63+e.phase);
      if(e.cool<=0&&d<416&&d>24&&!pass){
        if(heavy)this.bolt(e,true);
        e.burst=heavy?3:ace?3:this.level===0?1:2;e.burstWait=heavy?.39:0;
        e.cool=(heavy?5.1:ace?3.95:4.45)/this.cfg.fire+this.rand()*.9;
      }
      if(e.burst>0&&e.burstWait<=0){
        this.bolt(e);e.burst--;e.burstWait=.21;
      }
    }
    capital(dt){
      const b=this.boss,p=this.player;
      if(!b)return;
      b.shieldHit=Math.max(0,b.shieldHit-dt);
      const t=this.stageTime;
      b.pos.set(42*Math.sin(t*.34),12*Math.sin(t*.66),-272-26*Math.sin(t*.49));
      const outward=p.pos.clone().sub(b.pos).normalize();
      const target=new T.Quaternion().setFromUnitVectors(V(0,0,1),outward);
      target.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),.154*Math.sin(t*.57)));
      b.q.slerp(target,1-Math.exp(-1.1*dt));
      for(const e of this.enemies)if(e.big){
        e.pos.copy(e.local).applyQuaternion(b.q).add(b.pos);
      }
      b.salvo-=dt;b.laser-=dt;b.reinforce-=dt;
      if(b.salvo<=0){
        for(const e of this.enemies.filter(e=>e.big&&e.hp>0))this.bolt(e,e.kind==='core'&&!this.shielded);
        b.salvo=this.shielded?3.25:2.05;
      }
      if(b.laser<=0&&!this.beams.length){
        const origin=V(0,0,30).applyQuaternion(b.q).add(b.pos);
        this.beams.push({id:this.nextId(),origin,end:p.pos.clone(),warning:1.72,live:.52,hit:false});
        this.emit('laser');b.laser=this.shielded?6.7:4.65;
      }
      if(b.reinforce<=0&&this.enemies.filter(e=>!e.big).length<2){
        this.spawnMore('scout');b.reinforce=7.1;
      }
      for(const beam of this.beams){
        beam.warning-=dt;
        if(beam.warning>.66)beam.end.lerp(p.pos,1-Math.exp(-12*dt));
        if(beam.warning<=0){
          beam.live-=dt;
          if(beam.warning>=-dt)this.emit('beam');
          const d=beam.end.clone().sub(beam.origin).normalize();
          if(!beam.hit&&sphereHit(beam.origin,d,p.pos,9.5,1600)<Infinity){
            beam.hit=true;
            if(p.invuln>0)this.parry(beam.end);else this.hurt(49,beam.origin);
          }
        }
      }
      this.beams=this.beams.filter(b=>b.live>0);
    }
    parry(pos){
      this.stats.parries++;this.stats.score+=90;
      this.player.charge=Math.min(100,this.player.charge+12);this.player.heat*=.65;
      this.emit('parry',{pos:pos.clone()});
    }
    flyRounds(dt){
      const p=this.player;
      for(const b of this.rounds){
        if(b.dead)continue;
        b.life-=dt;b.age+=dt;
        if(b.life<=0){b.dead=true;continue;}
        const friendly=b.kind==='missile',guided=b.kind==='torpedo'||friendly;
        if(friendly&&!this.canHit(b.target))b.target=this.nearest();
        if(guided){
          const target=friendly?b.target?.pos:p.pos;
          if(!target){b.dead=true;continue;}
          const dir=target.clone().sub(b.pos).normalize();
          const rate=friendly?9+Math.min(b.age*6,8):b.age<3.1?2.7:.18;
          const speed=friendly?Math.min(318,128+280*b.age):Math.min(82,51+b.age*15);
          b.vel.normalize().lerp(dir,1-Math.exp(-rate*dt)).normalize().multiplyScalar(speed);
        }
        b.pos.addScaledVector(b.vel,dt);
        if(friendly&&b.target&&b.pos.distanceTo(b.target.pos)<b.target.r+4){
          this.emit('blast',{pos:b.pos.clone(),r:6});this.hit(b.target,b.damage,'missile');b.dead=true;
        }else if(!friendly){
          const d=b.pos.distanceTo(p.pos);
          if(d<=(this.perks.has('blink')?58:29)&&p.dash>0){
            b.dead=true;this.parry(b.pos);
            const enemy=this.nearest();
            if(enemy){this.emit('arc',{pos:b.pos.clone(),end:enemy.pos.clone()});this.hit(enemy,b.damage*2,'reflect');}
          }else if(d<(guided?6:4.2)){
            b.dead=true;this.hurt(b.damage,b.origin);
            if(guided)this.emit('blast',{pos:b.pos.clone(),r:4});
          }
        }
        if(!b.dead)for(const rock of this.rocks)if(rock.pos.distanceToSquared(b.pos)<(rock.r*.92)**2){
          b.dead=true;this.emit('blast',{pos:b.pos.clone(),r:guided?4:1});break;
        }
      }
      this.rounds=this.rounds.filter(b=>!b.dead);
    }
    tick(real,input={}){
      if(!['combat','cleared'].includes(this.phase))return;
      this.totalTime+=real;
      this.slow=Math.max(0,this.slow-real);
      const dt=real*(this.slow>0?.37:1);
      this.time+=dt;this.stageTime+=dt;
      const p=this.player;
      for(const key of ['regen','dash','dashCD','overheat','missileDelay','bump','impact','invuln'])p[key]=Math.max(0,p[key]-dt);
      p.shot-=dt;this.streak=Math.max(0,this.streak-dt);this.pulseFlash=Math.max(0,this.pulseFlash-real);
      if(!this.streak){this.combo=0;this.multiplier=1;}
      if(this.phase==='cleared'){
        this.wait-=dt;if(this.wait<=0)this.afterClear();return;
      }
      if(p.regen<=0)p.shield=Math.min(75,p.shield+14*dt);
      if(p.missiles<4){
        p.reload+=dt;
        if(p.reload>=this.reloadTime){p.missiles++;p.reload=0;}
      }
      this.steer(dt,input);this.move(dt,input);
      if(this.phase!=='combat')return;
      this.capital(dt);
      for(const e of this.enemies)if(e.hp>0)this.moveEnemy(e,dt);
      this.aimAt(dt,input);
      p.firing=!!input.fire&&p.overheat<=0;
      if(p.firing&&p.shot<=0)this.fire();
      if(!p.firing){
        p.shot=Math.max(0,p.shot);
        p.heat=Math.max(0,p.heat-dt*(p.overheat>0?.83:.53));
      }
      if(input.missile&&(this.lock===1||input.tap))this.missile();
      this.flyRounds(dt);
      this.enemies=this.enemies.filter(e=>!e.dead);
      if(this.phase!=='combat')return;
      if(this.level!==2){
        this.wait-=dt;
        if(this.spawned<this.total&&this.wait<=0&&this.enemies.length<(this.level===0?4:5)){
          this.spawnMore(this.level===1&&[6,11].includes(this.spawned)?'heavy':this.spawned%3===2?'ace':'scout');
          this.wait=1;
        }
        if(this.destroyed>=this.total)this.clearStage();
      }
    }
  }
  const api={Battle,random,asteroids,upgrades,difficulties,sphereHit,angleDiff,names,V};
  if(typeof module!=='undefined')module.exports=api;else root.RW=api;
})(globalThis);
