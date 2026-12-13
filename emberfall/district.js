// All distances in this module are local to a fictional city's southern gate.
(function(E){
  'use strict';
  const {min,max,abs,sin,cos,floor,round,hypot}=Math;
  const half=2560,span=half*2;
  const gates=[{x:0,z:0,name:'南门'},{x:half,z:-half,name:'东门'},
    {x:0,z:-span,name:'北门'},{x:-half,z:-half,name:'西门'}];
  const edge=(x,z)=>max(abs(x),abs(z+half))-half;
  const coast=id=>['coast','strait'].includes(E.campaigns[id].style);
  function dunes(c,x,z){
    const fade=E.clamp((z-13)/53,0,1)*E.clamp((abs(x)-14)/40,0,1);
    return fade*(7.8+5.2*sin(.078*x+.04*z+c.variant)+2.4*cos(.125*z-.036*x));
  }
  function riverBed(h,x,z,c){
    const bank=abs(x-40-1.6*sin(z*.04+c.variant));
    const k=E.clamp((20-bank)/8,0,1)*E.clamp((21-abs(x-40))/6,0,1);
    const channel=k*E.clamp((z+span-12)/26,0,1)*E.clamp((75-z)/15,0,1);
    const ramp=E.clamp((28-abs(x-40))/4,0,1)*E.clamp((10-Math.min(abs(z-36),abs(z-crossing(z))))/5,0,1);
    return h*(1-ramp)*(1-channel)-5*channel;
  }
  // Bridges intersect cross streets. The tile mesh and walking surface share
  // the same deck elevation, while the channel itself stays below water.
  const crossing=z=>Math.round((z+32)/160)*160-32;
  const deck=(x,z)=>abs(x-40)<=24&&(abs(z-crossing(z))<=4.6||abs(z-36)<=4.6)&&z>-span+22;
  const scenic={
    desert:[-43,73,.02,'沙丘观景',-.45],
    river:[18,54,.83,'沿江观景',-.11],
    coast:[53,155,Math.PI+.4,'海岸码头',.01],
    strait:[53,155,Math.PI+.36,'海峡观景',.02]
  };
  const extent=(q,p)=>{
    const x=p.x-q.x,z=p.z-q.z;
    return coast(q.id)&&abs(x)<1180&&z>0?max(abs(x)-1080,z-850):edge(x,z);
  };
  const gateAt=(x,z,r=7)=>gates.findIndex(q=>abs(x-q.x)<r&&abs(z-q.z)<r);
  function lane(t){return abs(t-round(t/80)*80);}
  function lot(id,x,z){
    const a=floor(x/20),b=floor(z/20),cx=a*20+10,cz=b*20+10;
    if(E.campaigns[id].style==='river'&&abs(cx-40)<20)return;
    if(edge(cx,cz)>-16||max(abs(cx),abs(cz))<80||hypot(cx,cz+half)<57)return;
    const seed=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(id+79,83492791))>>>0;
    if((seed%17)===0||(abs(a%16)===7&&abs(b%16)<4))return;
    const type=(seed>>>8)%4;
    return {x:cx,z:cz,w:10,d:10,type,top:6+type*3.2,seed};
  }
  // The centre is a civic square. Adjacent blocks share an uninterrupted street grid.
  function slope(id,x,z){
    const e=edge(x,z),t=E.clamp((-e-30)/120,0,1);
    const hills=sin(.003*x+id)*sin(z*.004)*8+cos(x*.008+z*.005)*3;
    const river=E.campaigns[id].style==='river'?E.clamp((abs(x-40)-25)/42,0,1):1;
    return river*t*hills*E.clamp((hypot(x,z+half)-64)/86,0,1);
  }
  function districtHeight(id,x,z){
    const c=E.campaigns[id],o=lot(id,x,z);
    let h=slope(id,x,z);
    if(c.style==='river'&&abs(x-40)<21)h=riverBed(h,x,z,c);
    if(c.style==='desert')h+=dunes(c,x,z);
    if(!o)return h;
    const k=E.clamp((9-max(abs(x-o.x),abs(z-o.z)))/3,0,1);
    return h+(slope(id,o.x,o.z)-h)*k;
  }
  // The same dimensions are used for the rendered walls and the collision shell.
  const door=1.14,lintel=2.53;
  function homeParts(w,d,part){
    const piece=w/4-door/2;
    for(const s of [-1,1]){
      part(s*w/2,0,.25,d+.2);
      for(const dir of [-1,1])part(dir*(door+piece),s*d/2,piece*2,.25);
      part(s*(w/2-.65),-d*.26,.8,1.58,1.85);
      part(s*(w/2-1.08),d*.16,1.28,1.1,.88);
    }
  }
  function clearHome(o,x,z,low,high,r,base,top){
    const ax=abs(x-o.x),az=abs(z-o.z),rx=o.w/2,rz=o.d/2;
    if(ax>rx+r+.16||az>rz+r+.16||low>=top)return true;
    if(high>base+lintel&&ax<rx+r&&az<rz+r)return false;
    if(abs(ax-rx)<r+.125||abs(az-rz)<r+.125&&ax>door-r)return false;
    if(low<base+1.85&&abs(ax-rx+.65)<.4+r&&abs(z-o.z+o.d*.26)<.79+r)return false;
    if(low<base+.88&&abs(ax-rx+1.08)<.64+r&&abs(z-o.z-o.d*.16)<.55+r)return false;
    return true;
  }
  function openGround(state,x,z,lo,hi,r){
    const d=edge(x,z);
    if(abs(d)<2.55+r&&lo<9.3){
      const i=gateAt(x,z);
      if(i<0||!state.open[i]||abs((i%2?z+half:x))>5.3-r)return false;
    }
    if(d>0||max(abs(x),abs(z))<=80)return true;
    const o=lot(state.id,x,z);
    if(!o)return true;
    const y=slope(state.id,o.x,o.z);
    return clearHome(o,x,z,lo,hi,r,y,y+o.top);
  }
  function roomAt(g,margin=0){
    const p=g.p;
    if(p.mode||p.wall||p.lift>2)return null;
    const q=g.field?g.rest:null,x=p.x-(q?.x||0),z=p.z-(q?.z||0);
    const inside=o=>abs(x-o.x)<o.w/2+margin&&abs(z-o.z)<o.d/2+margin;
    let o;
    if(g.field&&!q)o=E.around(x,z).houses.find(inside);
    else{
      const id=q?q.id:g.id;
      o=lot(id,x,z);
      if(!o)o=(q?g.map.cityMap(q):g.map).houses.find(inside);
    }
    if(!o||!inside(o))return null;
    const type=o.type??(abs(round(o.x+o.z))%4);
    return {house:o,x:o.x+(q?.x||0),z:o.z+(q?.z||0),type,label:['茶室','客栈','书屋','民居'][type]};
  }
  // Populate the blocks surrounding the camera, keeping routes in the street gaps.
  function districtLife(g,dt){
    const q=g.field?g.rest:{x:0,z:0,id:g.id};
    const p=g.p;
    if(!q||p.lift>65||edge(p.x-q.x,p.z-q.z)>-16||max(abs(p.x-q.x),abs(p.z-q.z))<95){
      g.locals=[];g.neighborhood=null;return;
    }
    const a=round((p.x-q.x)/80),b=round((p.z-q.z)/80),key=a+','+b;
    if(g.neighborhood!==key){
      g.neighborhood=key;g.locals=[];
      const rng=E.random((a*1543+b*51913+q.id*71)>>>0);
      for(let i=0;i<18;i++){
        const x=a*80+(i%3-1)*40,z=b*80+(floor(i/3)%3-1)*40;
        if(edge(x,z)>-48||hypot(x,z+half)<65)continue;
        const lane=rng()>.5?2.6:-2.6;
        const route=[[0,0],[40,0],[40,40],[0,40]].map(([u,v])=>({x:q.x+x+u+lane,z:q.z+z+v+lane}));
        if(i%2)route.reverse();
        const person=E.pedestrian(g.map,i,route);
        E.follow(person,g.map,rng()*156,1);g.locals.push(person);
      }
    }
    for(const person of g.locals)E.follow(person,g.map,dt,person.pace);
  }
  function interaction(g){
    const p=g.p;
    if(g.room)return '';
    if(p.wall)return '下城墙';
    if(p.mode||p.respawn||p.lift>0)return '';
    const q=g.field?g.rest:g.origin;
    if(!g.field||q){
      const x=p.x-(g.field?q.x:0),z=p.z-(g.field?q.z:0);
      const state=g.field?g.map.cityMap(q).state:g.map.state;
      if(state?.open.some(Boolean)&&abs(edge(x,z))<11)return '登上城墙';
    }
    return '';
  }
  function use(g){
    const text=interaction(g),p=g.p;
    if(!text)return false;
    {
      const q=g.field?g.rest:{x:0,y:0,z:0};
      let x=p.x-q.x,z=p.z-q.z;
      if(p.wall){
        const k=half-12;
        x=E.clamp(x,-k,k);z=E.clamp(z+half,-k,k)-half;
        const horizontal=abs(z+half)>=abs(x);
        const baseX=x,baseZ=z;
        for(let i=0;i<40;i++){
          const slide=Math.ceil(i/2)*(i%2?1:-1);
          x=(horizontal?baseX+slide:baseX);
          z=(horizontal?baseZ:baseZ+slide);
          const y=g.map.height(x+q.x,z+q.z);
          if(g.map.clear(x+q.x,z+q.z,y,y+2,.38))break;
        }
        p.wall=null;p.pitch=-.05;
      }else{
        const k=half-5.9;
        if(abs(x)>abs(z+half))x=Math.sign(x)*k;
        else z=Math.sign(z+half)*k-half;
        x=E.clamp(x,-k,k);z=E.clamp(z+half,-k,k)-half;
        p.wall={...q};p.pitch=-.2;
        p.yaw=abs(x)>=abs(z+half)?(x>0?0:Math.PI):(z>-half?Math.PI/2:-Math.PI/2);
      }
      Object.assign(p,{x:x+q.x,z:z+q.z,vx:0,vz:0,vy:0,lift:0});
    }
    g.updateHeight();return true;
  }
  function walkWall(g,dt,input){
    const p=g.p,v=input.run?8:4.2;
    const f=input.forward||0,r=input.right||0;
    p.vx=(sin(p.yaw)*f+cos(p.yaw)*r)*v;p.vz=(-cos(p.yaw)*f+sin(p.yaw)*r)*v;
    const x=p.x+p.vx*dt,z=p.z+p.vz*dt;
    {
      const q=p.wall,a=half-5.9,dx=x-q.x,dz=z-q.z+half;
      p.x=q.x+E.clamp(dx,-a,a);p.z=q.z-half+E.clamp(dz,-a,a);
      if(max(abs(dx),abs(dz))<a){
        if(abs(dx)>abs(dz))p.x=q.x+Math.sign(dx)*a;
        else p.z=q.z-half+Math.sign(dz)*a;
      }
    }
    g.updateHeight();
  }
  const cityState=id=>({id,open:[false,false,false,false]});
  const isAir=m=>[3,6,7,8].includes(m);
  Object.assign(E,{half,span,gates,edge,extent,coast,dunes,riverBed,deck,scenic,gateAt,lot,lane,districtHeight,openGround,
    cityState,isAir,interaction,use,walkWall,districtLife,roomAt,homeParts,clearHome,door,lintel});
})(typeof module==='object'?require('./campaign.js'):Ember);
