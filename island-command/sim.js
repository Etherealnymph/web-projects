// Island Command: deterministic, fixed-step simulation of a fictional field exercise.
(function(I) {
  'use strict';
  const {sin,cos,hypot,PI,min,max,abs}=Math;
  const {closest,clamp,lerp,rand,dist,missions,units,factions,mapFor,links}=I;
  const sideIndex=side=>side===1?0:1;
  const home=side=>side===1?0:4;
  function unitPosition(state,site,kind,uid,side){
    // Distribute arrivals around a flag, keeping boats offshore and aircraft aloft.
    const n=state.map.nodes[site];
    const a=uid*2.39996+(side<0?PI:0);
    const radius=kind==='sea'?n.r+5:kind==='air'?n.r*.73:kind==='fixed'?n.r*.61:n.r*(.37+.17*((uid%4)/3));
    return {x:n.x+sin(a)*radius,z:n.z+cos(a)*radius};
  }
  function pathBetween(m,a,b){
    if(a===b)return [a];
    if(links.some(([x,y])=>(a===x&&b===y)||(a===y&&b===x)))return [a,b];
    return [a,2,b];
  }
  // A small visibility graph routes vessels around island silhouettes.
  function shippingGraph(map){
    const vertices=[];
    const clear=(a,b)=>{
      const dx=b.x-a.x,dz=b.z-a.z,d=dx*dx+dz*dz||1;
      return map.nodes.every(n=>{
        const t=clamp(((n.x-a.x)*dx+(n.z-a.z)*dz)/d,0,1);
        return hypot(a.x+t*dx-n.x,a.z+t*dz-n.z)>n.r+1.2;
      });
    };
    for(const n of map.nodes)for(let j=0;j<16;j++){
      const a=j*PI/8;
      vertices.push({x:n.x+(n.r+4.7)*sin(a),z:n.z+(n.r+4.7)*cos(a)});
    }
    const base=vertices.map(p=>vertices.map(q=>clear(p,q)?dist(p,q):Infinity));
    return (start,end)=>{
      if(clear(start,end))return [end];
      const all=[...vertices,start,end],k=all.length-2,dd=all.map(()=>Infinity),seen=new Set(),prev=[];
      dd[k]=0;
      for(let step=0;step<all.length;step++){
        let best=-1;
        for(let j=0;j<all.length;j++) if(!seen.has(j)&&(best<0||dd[best]>dd[j]))best=j;
        if(best===k+1||!Number.isFinite(dd[best]))break;
        seen.add(best);
        for(let j=0;j<all.length;j++){
          const len=best<k&&j<k?base[best][j]:clear(all[best],all[j])?dist(all[best],all[j]):Infinity;
          if(dd[best]+len<dd[j]){dd[j]=dd[best]+len;prev[j]=best;}
        }
      }
      const out=[];
      for(let i=k+1;i!=null&&i!==k;i=prev[i])out.unshift(all[i]);
      return out;
    };
  }
  function spawn(s,id,side,site,pos){
    const def=units[id],uid=s.uid++;
    const p=pos||unitPosition(s,site,def.kind,uid,side);
    const u={uid,def,side,x:p.x,z:p.z,yaw:side===1?-.34:PI-.34,site,dest:site,route:[],hp:def.life,start:-10,
      until:0,flash:0,pace:0,from:site};
    s.army.push(u);
    return u;
  }
  function create(id=0,level=1){
    const map=mapFor(id);
    const s={map,level,ships:shippingGraph(map),rng:rand(491+map.seed),uid:1,
      time:0,army:[],supply:[450,360],score:[0,0],income:[6,6],cooldown:[0,0],aiTime:.85,aiTurn:0,
      crateTime:22,events:[],ended:0,stats:{recruits:0,captures:0,crates:0}};
    for(const d of [1,-1]){
      const site=home(d),n=map.nodes[site];
      [[0,-10,-10],[2,5,-12],[1,13,-5],[6,-19,4],[18,17,9],[14,36,13]].forEach(([id,x,z])=>{
        spawn(s,id,d,site,{x:n.x+x*d,z:n.z+z*d});
      });
    }
    return s;
  }
  function canOrder(s,id,side,site){
    const def=units[id],n=s.map.nodes[site],team=sideIndex(side);
    if(!n||s.ended)return '任务已结束';
    if(n.home&&n.owner!==side)return '对方基地不参加夺旗';
    if(def.kind==='fixed'){
      if(n.owner!==side)return '设施只能建在己方基地或已占领的据点';
      if(s.army.some(u=>u.def.id===id&&u.site===site&&u.side===side))return '这里已有同类设施';
    }
    if(s.supply[team]<def.cost)return '补给不足，等待补给恢复';
    if(s.army.filter(u=>u.side===side).length>=30)return '已达 30 个编队上限，可先撤编';
    return '';
  }
  function move(s,u,site,point){
    if(s.ended || u.def.kind==='fixed'||site===home(-u.side))return false;
    const n=s.map.nodes[site],kind=u.def.kind;
    let end=unitPosition(s,site,kind,u.uid,u.side);
    if(point){
      const a=Math.atan2(point.x-n.x,point.z-n.z);
      const r=kind==='sea'?n.r+5:clamp(dist(point,n),5,n.r*.71);
      end={x:n.x+sin(a)*r,z:n.z+cos(a)*r};
    }
    if(kind==='air') u.route=[end];
    else if(kind==='sea')u.route=s.ships(u,end);
    else {
      // While crossing a bridge return to its nearer end or finish the crossing first.
      let via=u.site;
      const edge=u.route[0];
      if(edge&&edge.i!=null && dist(u,edge)<dist(u,s.map.nodes[u.site]))via=edge.i;
      const ids=pathBetween(s.map,via,site);
      u.route=ids.map(i=>s.map.nodes[i]);
      if(ids.length===1&&dist(u,n)<n.r*.8)u.route=[];
      u.route.push(end);
    }
    u.from=u.site;u.dest=site;u.start=s.time;
    return true;
  }
  function order(s,id,side,site,point){
    const err=canOrder(s,id,side,site);
    if(err)return {err};
    const team=sideIndex(side),def=units[id],n=s.map.nodes[site];
    const source=closest(s.map,n.x,n.z,p=>p.owner===side);
    const u=spawn(s,id,side,source.i);
    if(def.kind==='fixed'){
      const angle=(id-26)*PI*.5+.79;
      u.x=n.x+sin(angle)*n.r*.56;u.z=n.z+cos(angle)*n.r*.56;
    } else if(source.i!==site || point)move(s,u,site,point);
    s.supply[team]-=def.cost;
    if(side===1)s.stats.recruits++;
    s.events.push({type:'deploy',u});
    return {u};
  }
  function recycle(s,ids){
    let refund=0;
    s.army=s.army.filter(u=>{
      if(u.side!==1||!ids.has(u.uid))return true;
      refund+=Math.floor(u.def.cost*.6*u.hp/u.def.life);return false;
    });
    s.supply[0]=min(999,s.supply[0]+refund);
    return refund;
  }
  function ability(s,index,site){
    const n=s.map.nodes[site];
    if(s.cooldown[index]>0||n.home||s.ended)return false;
    s.cooldown[index]=index?42:32;
    if(index===0){
      n.boost[0]=s.time+14;
    }else {
      for(const u of s.army)if(u.side===1&&u.dest===site)u.hp=min(u.def.life,u.hp+65);
      for(let i=0;i<2;i++){
        if(s.army.filter(u=>u.side===1).length>=30)break;
        const bot=spawn(s,18,1,site);bot.until=s.time+23;
      }
    }
    s.events.push({type:'ability',site,index});return true;
  }
  function ai(s){
    const cols=s.map.nodes.slice(1,4),rank=s.level;
    const costs=s.army.filter(u=>u.side<0).length;
    const weights=cols.map(n=>{
      let mine=0,theirs=0;
      for(const u of s.army)if(u.dest===n.i){if(u.side===-1)mine+=u.def.power;else theirs+=u.def.power;}
      return {n,mine,score:(n.owner===-1?-8:n.owner===0?8:3)+min(17,theirs*.48)-mine*.72+(n.crate?22:0)+s.rng()*18};
    }).sort((a,b)=>b.score-a.score);
    const site=weights[0].n.i;
    const idle=s.army.filter(u=>u.side===-1&&u.def.kind!=='fixed'&&!u.route.length&&u.site!==site&&
      (u.site===4 || (s.map.nodes[u.site].owner===-1&&s.map.nodes[u.site].pressure[1]>s.map.nodes[u.site].pressure[0]+19)));
    if(idle.length)move(s,idle[0],site);
    if(s.aiTurn<4){
      const u=s.army.find(u=>u.side===-1&&u.site===4&&!u.route.length);
      if(u)move(s,u,site);
    }
    const options=[0,1,2,4,6,7,8,12,14,15,18,19,20,21,22,24,25,3,5,9,10,13,30,31,32,33,34,35];
    const id=options[Math.floor(s.rng()*options.length)];
    if(costs>=27 && !idle.length){
      const u=s.army.find(u=>u.side===-1&&!u.route.length&&u.def.kind!=='fixed'&&u.site!==site);
      if(u)move(s,u,site);
    }
    if(s.aiTurn%5===4 && weights[2].n.owner===-1 && rank>0)order(s,26+s.aiTurn%4,-1,weights[2].n.i);
    else if(s.supply[1]>=units[id].cost)order(s,id,-1,site);
    else if(s.aiTurn%3===0)order(s,18,-1,site);
    s.aiTurn++;
    s.aiTime=s.time+[6.7,4.9,3.4][rank]+s.rng()*1.25;
  }
  function step(s,dt){
    if(s.ended)return;
    s.time+=dt;
    if(s.time>=s.aiTime)ai(s);
    if(s.time>=s.crateTime){
      const site=1+Math.floor(s.rng()*3);
      s.map.nodes[site].crate=s.time+16;
      s.events.push({type:'crate',site});
      s.crateTime=s.time+33;
    }
    for(const u of s.army){
      u.oldX=u.x;u.oldZ=u.z;u.oldYaw=u.yaw;
      u.flash=max(0,u.flash-dt);
      const waypoint=u.route[0];
      if(!waypoint){u.pace=0;continue;}
      const d=dist(u,waypoint),speed=u.def.speed*(u.def.trait==='dash'&&s.time-u.start<4?1.35:1);
      const step=min(speed*dt,d);
      const yaw=Math.atan2(u.x-waypoint.x,u.z-waypoint.z);
      u.yaw+=Math.atan2(sin(yaw-u.yaw),cos(yaw-u.yaw))*min(1,dt*9);
      u.pace=speed;
      if(d>.0001){u.x+=(waypoint.x-u.x)*step/d;u.z+=(waypoint.z-u.z)*step/d;}
      if(d<=step+.001){
        if(waypoint.i!=null)u.site=waypoint.i;
        u.route.shift();
        if(u.route.length===0){u.site=u.dest;u.pace=0;}
      }
    }
    s.income=[6,[4.4,6.3,8.5][s.level]];
    for(const n of s.map.nodes){
      const garrison=s.army.filter(u=>u.site===n.i&&!u.route.length);
      const heal=[0,0],lead=[false,false],force=[0,0];
      for(const u of garrison){
        const k=sideIndex(u.side),t=u.def.trait;
        if(t==='pay')s.income[k]+=2;
        if(t==='lead')lead[k]=true;
        if(t==='heal'||t==='supply')heal[k]+=t==='heal'?3:2;
        force[k]+=u.def.power*(t==='flag'&&!n.owner?1.5:1);
      }
      for(let k=0;k<2;k++)force[k]*=(lead[k]?1.25:1)*(n.boost[k]>s.time?1.6:1);
      n.pressure=force;n.contest=!!(force[0]&&force[1]);
      for(const u of garrison){
        const k=sideIndex(u.side),enemy=force[1-k];
        let delta=n.contest?-min(16,enemy*.23+1.3):2.3;
        if(delta<0 && u.def.trait==='guard'&&n.owner===u.side)delta*=.5;
        if(delta<0 && u.def.trait==='steady')delta*=.75;
        u.hp=min(u.def.life,u.hp+(delta+min(n.contest?max(0,-delta*.68):8,heal[k]))*dt);
      }
      if(n.home)continue;
      const diff=force[0]-force[1];
      const prev=n.owner;
      if(abs(diff)>.01) n.control=clamp(n.control+Math.sign(diff)*clamp(abs(diff)*.99,3,29)*dt,-100,100);
      else if(!force[0]&&!force[1]&&n.owner)n.control=clamp(n.control+dt*n.owner*5,-100,100);
      if(n.control*n.owner<=0)n.owner=0;
      if(abs(n.control)>=99.99)n.owner=Math.sign(n.control);
      if(prev!==n.owner){
        if(n.owner===1)s.stats.captures++;
        s.events.push({type:'flag',site:n.i,side:n.owner});
      }
      if(n.crate>0&&s.time>=n.crate){
        n.crate=0;
        if(n.owner){
          s.supply[sideIndex(n.owner)]+=115;
          if(n.owner===1)s.stats.crates++;
          s.events.push({type:'bonus',site:n.i,side:n.owner});
        }
      }
      if(n.owner){
        const k=sideIndex(n.owner);
        s.score[k]=min(s.map.goal,s.score[k]+dt);
        s.income[k]+=.8;
      }
    }
    s.army=s.army.filter(u=>{
      if(u.hp>0&&(!u.until||u.until>s.time))return true;
      if(!u.until)s.supply[sideIndex(u.side)]+=u.def.cost*.18;
      s.events.push({type:'out',u});return false;
    });
    for(let k=0;k<2;k++){
      s.supply[k]=min(999,s.supply[k]+s.income[k]*dt);
      s.cooldown[k]=max(0,s.cooldown[k]-dt);
    }
    if(max(...s.score)>=s.map.goal)s.ended=s.score[0]>=s.score[1]?1:-1;
  }
  Object.assign(I,{clamp,lerp,rand,dist,missions,units,factions,mapFor,closest,create,move,step,order,recycle,canOrder,ability,home});
})(typeof module!=='undefined'?module.exports=require('./models/src/catalog.js'):window.Isles);
