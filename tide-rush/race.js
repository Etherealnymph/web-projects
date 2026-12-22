// Fixed-step race simulation. Distances in metres, speeds in m/s. The river runs toward -Z.
(function (T) {
  'use strict';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const damp = (x, to, rate, dt) => x + (to - x) * (1 - Math.exp(-rate * dt));
  const mix = (a, b, f) => a + (b - a) * f;
  const random = seed => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const {sin, cos, abs} = Math;
  const tracks = [
    {name:'落日峡湾', en:'SOLFJORD', length:3200, level:'入门', seed:23, width:44, waves:0.82, gates:16,
      sun:[0.158,0.138,-1], sky:['24609a','519bcc','ffd6a1','ff9651'], water:['00516a','19a5ad'], fog:'ffd2a6'},
    {name:'冰川海峡', en:'GLACIER STRAIT', length:4100, level:'进阶', seed:67, width:38, waves:1.16, gates:22,
      sun:[-0.38,0.48,-1], sky:['104280','4799d3','e3f6ff','fff6e2'], water:['043863','08a9b0'], fog:'c5e3f9'},
    {name:'紫暮群岛', en:'VIOLET SOUND', length:5000, level:'挑战', seed:104, width:34, waves:1.35, gates:29,
      sun:[0.25,0.065,-1], sky:['231652','836ca6','ff9e95','ff684c'], water:['102557','40568c'], fog:'ffa7a2'}
  ];
  function course(id) {
    const info = tracks[id], rng = random(info.seed);
    const k = info.waves;
    function center(s) {
      return (30*sin(s*0.0083*k) - 13*sin(s*0.016*k) + 6*sin(s*0.025*k+0.65) - 3.63);
    }
    const slope = s => (center(s+1)-center(s-1))*0.5;
    const width = s => info.width + 4.5*sin(s*.021+id)+3*cos(s*.035);
    const gates = [], rocks = [], ramps = [];
    const pattern = [0,-.43,.23,.54,-.28,-.6,.19,.52,-.34,.09,-.59,.39,.61,-.32,.32,-.14];
    for (let i=0; i<info.gates; i++) {
      const s = 125+i*(info.length-255)/(info.gates-1);
      const x = i===0 ? 0 : pattern[(i+id*4)%pattern.length]*width(s);
      const r = 10.8-id*1.3;
      gates.push({s,x,r});
      if (i%4===2 || (id>0 && i%5===0 && i>0)) {
        ramps.push({s:s+32,x,r:6.4});
        rocks.push({s:s+54,x,r:5});
      }
      if (i===0) continue;
      const side = x<0 ? 1 : -1;
      rocks.push({s:s-14,x:side*(10+10*rng()),r:4.5+2*rng()});
      if (id===2 || i%3===1) rocks.push({s:s-63,x:(rng()-.5)*10,r:4.3});
      if (id>0) rocks.push({s:s+5,x:side*(width(s+5)-3),r:5});
    }
    return {...info, id, center, slope, width, gates, rocks, ramps};
  }
  const racer = (x,s) => ({s,x,side:0,speed:0,h:0,up:0,roll:0,air:0,boost:false,finish:0,hit:0});
  function start(path,free=false) {
    const player = racer(0,0);
    const rivals = free ? [] : [-1,1,-1,1,1].map((d,i)=>Object.assign(racer(d*(i<2?7: i<4?16:2),i<2?8:i<4?16:24),
      {lane:d*(i<2?8:i<4?18:3), pace: [35.3,36.6,39,38,41.7][i]+path.id*1.38, index:i}));
    return {path, player,rivals,free,time:0,energy:54,combo:0,streak:0,passed:0,gate:0,rank:rivals.length+1,
      nextRamp:0,jumps:0,tricks:0,draft:0,bonus:0,hitCount:0,done:false,boostLock:false,events:[],splits:[]};
  }
  const emit = (r,type,value)=>r.events.push({type,value});
  function jump(b,dt) {
    if (b.h<=0 && b.up<=0) return false;
    b.air+=dt;
    b.up-=17*dt;
    b.h+=b.up*dt;
    if (b.h<=0) {
      b.up=b.h=b.air=0;
      return true;
    }
    return false;
  }
  // Project hulls into a navigable gap. Near a bank only one side of a rock may fit.
  function constrainHull(path,b,hit) {
    const bank=path.width(b.s)-2.3;
    b.x=clamp(b.x,-bank,bank);
    if(b.h>2.3)return;
    for(const rock of path.rocks){
      const dz=b.s-rock.s,r=rock.r+2.2;
      if(abs(dz)>=r)continue;
      const dx=Math.sqrt(r*r-dz*dz),left=rock.x-dx,right=rock.x+dx;
      if(b.x<=left||b.x>=right)continue;
      const toLeft=right>bank||(left>=-bank&&b.x<rock.x);
      b.x=toLeft?left:right;
      if(hit)hit(toLeft?-1:1,.45);
      if(toLeft?b.side>0:b.side<0)b.side=0;
    }
  }
  function step(r,input,dt) {
    if (r.done) return;
    r.time+=dt;
    const {path,player:p}=r;
    const prev=p.s;
    const steer=clamp(input.steer || 0,-1,1);
    if (!input.boost || r.energy>=12) r.boostLock=false;
    p.boost=input.boost && r.energy>0 && !input.brake && !r.boostLock;
    if (p.boost) {
      r.energy=Math.max(0,r.energy-19*dt);
      if (r.energy===0) r.boostLock=true;
    } else r.energy=Math.min(100,r.energy+(r.free?6:1.15)*dt);
    const following=r.rivals.some(b=>b.s-p.s>7 && b.s-p.s<33 && abs(b.x-p.x)<3.9 && b.h<.5);
    r.draft=following && p.speed>21 && p.h===0 && !input.brake ? Math.min(1,r.draft+dt*2) : Math.max(0,r.draft-dt*3);
    r.energy=Math.min(100,r.energy+r.draft*6*dt);
    p.hit=Math.max(0,p.hit-dt);
    r.bonus=Math.max(0,r.bonus-dt);
    // The bow follows the bend. Lateral momentum carries through the turn and the jump.
    const target=input.brake ? (r.free?0:14) : (p.boost?57:input.gas?40:36) + (r.bonus?4:0)+r.draft*3;
    p.speed=damp(p.speed,target,input.brake?3.1:p.boost?2.4:1.16,dt);
    p.side=damp(p.side,steer*Math.min(p.speed*.71,input.brake?22:p.boost?26:22),p.h>0?2.1:input.brake?7:5.6,dt);
    p.roll=damp(p.roll,-steer*.22*Math.min(1,p.speed/20),5,dt);
    p.s+=Math.max(0,p.speed-.0019*p.side*p.side)*dt;
    p.x+=p.side*dt;
    function hit(dir,force) {
      if (p.hit>0) return;
      p.speed*=force;
      p.side=dir*12;
      p.hit=1.1;
      r.hitCount++;
      r.combo=0;
      r.bonus=0;
      emit(r,'hit');
    }
    const bank=path.width(p.s)-2.3;
    if(abs(p.x)>bank) {
      const sign=Math.sign(p.x);
      hit(-sign,.62);
      p.x=sign*(bank-.5);
    }
    // A boost at takeoff starts one roll. Ease the spin to finish just before re-entry.
    if(p.h>0 && p.air<.48 && p.boost && !p.trick) {
      p.trick={start:p.air,duration:(p.up+Math.sqrt(p.up*p.up+34*p.h))/17-.08,dir:steer<0?1:-1};
      emit(r,'roll');
    }
    if (jump(p,dt)) {
      const extra=p.trick?32:18;
      r.energy=Math.min(100,r.energy+extra);
      r.bonus=p.trick?2.5:1.7;
      if(p.trick) r.tricks++;
      r.jumps++;
      p.trick=null;p.spin=0;
      emit(r,'land',extra);
    }else if(p.trick) {
      const f=clamp((p.air-p.trick.start)/p.trick.duration,0,1);
      p.spin=p.trick.dir*Math.PI*2*f*f*(3-2*f);
    }
    const ramp=path.ramps[r.nextRamp];
    if (ramp && ramp.s<=p.s) {
      r.nextRamp++;
      if (abs(p.x-ramp.x)<ramp.r && p.speed>10) {
        p.up=12.5+p.speed*.055;
        p.h=1.85;
        emit(r,'jump');
      }
    }
    constrainHull(path,p,hit);
    const gate=path.gates[r.gate];
    if (gate && p.s>=gate.s) {
      r.gate++;
      r.splits.push(r.time-(p.s-gate.s)/(p.s-prev)*dt);
      const accuracy=abs(p.x-gate.x);
      if (accuracy<gate.r) {
        r.passed++;
        r.streak=Math.max(r.streak,++r.combo);
        const perfect=accuracy<gate.r*.38;
        const add=(perfect?26:17)+Math.min(6,r.combo-1);
        r.energy=Math.min(100,r.energy+add);
        r.bonus=perfect?1.65:1;
        emit(r,perfect?'perfect':'gate',add);
      } else {
        r.combo=0;
        emit(r,'miss');
      }
    }
    for (const b of r.rivals) {
      if (b.finish) continue;
      const n=b.index;
      const old=b.s;
      b.boost=sin(r.time*0.72+n*1.9)>.78;
      const aimSpeed=b.pace+2*sin(.41*r.time+n*2)+(b.boost?6:0)+clamp((p.s-b.s)*.039,-4,4.2+path.id*.75);
      b.speed=damp(b.speed,aimSpeed,1.04,dt);
      let lane=b.lane+sin(.52*r.time+n*3)*4;
      for(const obstacle of path.rocks) {
        const dist=obstacle.s-b.s;
        if(dist>62 || dist<-12) continue;
        if (abs(lane-obstacle.x)<obstacle.r+4) lane+= (b.lane>obstacle.x?1:-1)*(obstacle.r+5)*clamp((62-dist)/36,0,1);
      }
      if (abs(b.s-p.s)<13 && abs(b.x-p.x)<5) lane+=b.x>=p.x?5:-5;
      const limit=path.width(b.s)-4;
      b.side=damp(b.side,clamp((clamp(lane,-limit,limit)-b.x)*1.9,-15,15),4,dt);
      b.roll=-b.side*.012;
      b.x+=b.side*dt;
      b.s+=b.speed*dt;
      jump(b,dt);
      for (const ramp of path.ramps) {
        if (old<ramp.s && b.s>=ramp.s && abs(b.x-ramp.x)<ramp.r) { b.up=14.5; b.h=1.85; }
      }
      if(abs(b.s-p.s)<5.8 && abs(b.x-p.x)<3.4 && abs(b.h-p.h)<1.8) {
        const dir=b.x>p.x?1:-1;
        const amount=(3.4-abs(b.x-p.x))*.5;
        p.x-=dir*amount; b.x+=dir*amount;
        b.side+=dir*1.1; p.side-=dir*1.1;
      }
      constrainHull(path,b);
      if (b.s>=path.length) b.finish=r.time-(b.s-path.length)/(b.s-old)*dt;
    }
    if(r.rivals.length)constrainHull(path,p,hit);
    if(p.s>=path.length) {
      p.finish=r.time-(p.s-path.length)/(p.s-prev)*dt;
      p.s=path.length;
      r.done=true;
      emit(r,'finish');
    }
    r.rank=1+r.rivals.filter(b=>p.finish ? b.finish && b.finish<p.finish : b.s>p.s).length;
  }
  Object.assign(T,{clamp,damp,mix,random,tracks,course,start,step});
})(typeof module!=='undefined'?module.exports:window.Tide={});
