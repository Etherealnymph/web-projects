// Session inventory for fictional outposts. No real-world station data is used.
(function(E){
  'use strict';
  const services={
    1:{label:'陆军',color:0x779f68,modes:[1,5,2,9],models:[2,3,4,5],unit:1},
    3:{label:'空军',color:0x40b4dd,modes:[3,6,7,8],models:[22,18,9,7],unit:3},
    4:{label:'海军',color:0x4882db,modes:[4],models:[13,15,16],unit:2}
  };
  function equip(q){
    const service=services[q.mode];
    return {...q,service,stock:service.modes.map(mode=>({mode,left:mode===4?3:1})),
      supplies:180,reserve:8,crew:[]};
  }
  function cityBases(id){
    const list=[{name:'陆军基地',mode:1,x:-160,z:44},{name:'空军基地',mode:3,x:160,z:44}];
    if(E.coast(id))list.push({name:'海军基地',mode:4,x:320,z:60});
    return list.map(equip);
  }
  function location(g){return g.bases.find(q=>E.distance(q,g.p)<27&&g.p.lift<3&&!g.p.wall);}
  function visitBase(g,q){
    if(!g.bases.includes(q)||g.p.respawn)return false;
    if(g.field)g.visit(q);
    const port=q.mode===4;
    Object.assign(g.p,{x:q.x,z:q.z+(port?-12:13),yaw:port?Math.PI:0,pitch:.02,
      wall:null,mode:0,pose:0,eye:1.72,lift:0,vx:0,vz:0,vy:0});
    g.updateHeight();g.followSquad(0);crew(g,0);return true;
  }
  function provision(g,q,action,mode){
    if(!q||q!==location(g)||g.p.respawn)return false;
    if(action==='supply'){
      if(q.supplies<60)return false;
      q.supplies-=60;g.p.hp=g.p.energy=100;g.budget=Math.min(250,g.budget+60);
      if(g.star)g.star.charges=3;
    }else if(action==='staff'){
      if(q.reserve<2||g.friends>16)return false;
      q.reserve-=2;
      g.ally(0);g.ally(q.service.unit);
      g.stats.hired+=2;crew(g,0);
    }else if(action==='vehicle'){
      const slot=q.stock.find(v=>v.mode===mode);
      if(!slot?.left||!g.changeMode(mode))return false;
      slot.left--;
    }else return false;
    return true;
  }
  function crew(g,dt){
    g.staff=[];
    for(const q of g.bases)if(E.distance(g.p,q)<98){
      while(q.crew.length<q.reserve){
        const j=q.crew.length,lane=j%2?1:-1;
        const route=[[-12,-5],[12,-5],[12,5],[-12,5]].map(([x,z])=>({x:q.x+x,z:q.z+z+lane*.74}));
        const u={...route[0],id:700+j,side:1,k:j%4===1?2:j%2,route,next:1};
        E.follow(u,g.map,j*8.5,1);q.crew.push(u);
      }
      q.crew.length=q.reserve;
      for(const u of q.crew){E.follow(u,g.map,dt,1.37);g.staff.push(u);}
    }
  }
  // The star power is a timed animation and a fixed change to a game progress bar.
  function starCast(g,i){
    const s=g.star;
    if(!s||g.p.respawn||g.phase==='done')return false;
    const say=text=>{g.emit('notice',{text});return false;};
    if(s.cool>0)return say('星陨充能中');
    if(!s.charges)return say('能量已用尽 · H 前往基地补给');
    const a=g.army;
    if(i==null)i=a.fronts.map((f,k)=>({k,d:E.distance(g.p,f)})).filter(v=>!g.map.state.open[v.k]).sort((u,v)=>u.d-v.d)[0]?.k;
    if(i==null||!a.fronts[i]||g.map.state.open[i])return say('该处城防已突破');
    const f=a.fronts[i];
    s.charges--;s.cool=6;s.casts++;s.effect={i,x:f.x,z:f.z,left:1.65};
    g.emit('launch',{star:true});g.emit('notice',{text:'星陨导弹 · '+f.name+'支援中'});
    return true;
  }
  function starTick(g,dt){
    const s=g.star;
    s.cool=Math.max(0,s.cool-dt);
    const e=s.effect;
    if(!e)return;
    e.left-=dt;
    if(e.left>0)return;
    s.effect=null;
    const f=g.army.fronts[e.i];
    for(let j=0;j<3;j++)g.emit('burst',{x:e.x+Math.cos(j*2)*2,z:e.z+Math.sin(j*2)*2,y:3+j});
    if(f.progress<100){
      g.army.pushGate(g,e.i,35);
      if(f.progress<100)g.emit('notice',{text:'星陨命中 · '+f.name+'突破 '+Math.floor(f.progress)+'%'});
    }
  }
  Object.assign(E,{equip,cityBases,atBase:location,visitBase,provision,crew,starCast,starTick});
})(typeof module==='object'?require('./campaign.js'):Ember);
