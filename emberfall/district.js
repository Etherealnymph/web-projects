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
  // Gate-local axes are right and forward when looking in from the countryside.
  const gatePoint=(i,u,v)=>{
    const q=gates[i];
    return {x:q.x+[u,-v,-u,v][i],z:q.z+[-v,-u,v,u][i]};
  };
  const fort={cap:9.75,walk:10.3,ladder:12.8,raiseAt:3,readyAt:4.8,foot:9,run:19,steps:56,landing:3.5};
  function ladderTime(army,i){
    const f=army.fronts[i];
    return f.assault+(f.moving?army.clock:0);
  }
  function ladderPath(i,u,t){
    const height=E.clamp(t/4,0,1);
    const v=-5.7+height*2.68+E.clamp((t-4)/2.1,0,1)*6.07;
    const y=height*fort.cap+E.clamp((v-1.7)/.55,0,1)*(fort.walk-fort.cap);
    return {...gatePoint(i,u,v),y};
  }
  function ladderAt(g){
    const p=g.p,i=gateAt(p.x,p.z,16);
    if(g.field||!g.army||i<0||ladderTime(g.army,i)<fort.readyAt)return;
    for(const side of [-1,1]){
      const u=side*(fort.ladder+.39),base=gatePoint(i,u,-5.7);
      if(hypot(p.x-base.x,p.z-base.z)<1.65)return {i,u,t:0,x:p.x,z:p.z,y:p.y-p.eye};
    }
  }
  function climbWall(g,dt){
    const p=g.p,c=p.wall.climb;
    c.t+=dt;
    // Ease onto the free half of the ladder, then step onto the inner walk.
    const k=min(1,c.t/.45),t=c.t-.45;
    const a=ladderPath(c.i,c.u,t);
    // Keep the first-person camera clear of the rungs. Let manual
    // look input take over from the initial tilt at any point.
    const back=E.clamp((4.65-t)/.65,0,1),q=gatePoint(c.i,0,-.48*back);
    a.x+=q.x-gates[c.i].x;a.z+=q.z-gates[c.i].z;
    if(c.pitch===p.pitch){
      const tilt=E.clamp((4.6-t)/1.6,0,1);
      p.pitch=c.pitch=c.startPitch+(tilt*1.02-.15-c.startPitch)*k;
    }
    if(t>6.1)Object.assign(a,gatePoint(c.i,c.u,3.05+min(2.85,(t-6.1)*3)));
    p.x=c.x+(a.x-c.x)*k;p.z=c.z+(a.z-c.z)*k;
    c.height=c.y+(a.y-c.y)*k;
    if(t>=7.05)p.wall={x:0,y:0,z:0};
    g.updateHeight();
  }
  function stair(x,z,approach=false){
    const i=gateAt(x,z,33);
    if(i<0)return null;
    const a=x-gates[i].x,b=z-gates[i].z;
    const u=-[a,-b,-a,b][i],v=[-b,-a,b,a][i];
    if(u<fort.foot||u>fort.foot+fort.run+fort.landing||v>11.2||v<(approach?5.89:7))return null;
    const top=u>=fort.foot+fort.run;
    if(!top&&v<7.45)return null;
    const n=top?fort.steps:floor((u-fort.foot)*fort.steps/fort.run)+1;
    return {i,u,v,top,y:n*fort.walk/fort.steps};
  }
  const stairAt=(g,x,z)=>g.field?(g.rest?stair(x-g.rest.x,z-g.rest.z):null):stair(x,z);
  function footHeight(g,x,z){
    const s=stairAt(g,x,z);
    return s?s.y+(g.field?g.rest.y:0):g.map.height(x,z);
  }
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
  // Use the same lot centres in streamed meshes and in the movement checks.
  function streetFixtures(id,x,z,home){
    if(max(abs(x),abs(z))<80||edge(x,z)>=-16||
      E.campaigns[id].style==='river'&&abs(x-40)<20)return 0;
    const park=!home&&hypot(x,z+half)>56;
    const lantern=(x-10)%40===0&&(z-10)%40===0;
    return (park?1:0)|(lantern?2:0);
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
  const pillars=[-1,-.46,.46,1];
  const colonnade=style=>style==='arcade'||style==='terrace';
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
    const d=edge(x,z),city=E.campaigns[state.id];
    if(city.style==='river'&&abs(x-40)<23.5+r&&z>-span+80&&z<80){
      const dz=min(abs(z-36),abs(z-crossing(z)));
      const pier=abs(abs(x-40)-15)<.53+r;
      if(abs(dz-4.3)<r+(pier?.39:.11)&&lo<(pier?12:1.2)&&hi>.12)return false;
      if(pier&&dz<4.5+r&&hi>9.7&&lo<10.3&&['terrace','glass'].includes(city.architecture))return false;
    }
    if(d<=-7&&d>=-11.2){
      const s=stair(x,z);
      if(s&&lo<s.y-.001)return false;
    }
    if(abs(d)<3+r&&lo<16.6&&hi>6.4&&gateAt(x,z,6+r)>=0)return false;
    if(abs(d)<2.55+r&&lo<fort.cap){
      const i=gateAt(x,z);
      if(i<0||!state.open[i]||abs((i%2?z+half:x))>5.3-r)return false;
    }
    if(d>0||max(abs(x),abs(z))<=80)return true;
    const o=lot(state.id,x,z);
    const cx=floor(x/20)*20+10,cz=floor(z/20)*20+10;
    const fixtures=streetFixtures(state.id,cx,cz,o);
    if(fixtures&1&&abs(x-cx)<3.5+r&&abs(z-cz)<3.5+r){
      const base=districtHeight(state.id,cx,cz);
      if(lo<base+.46||lo<base+4.5&&hypot(x-cx,z-cz)<.34+r)return false;
    }
    if(fixtures&2&&hypot(x-cx+6,z-cz+6)<.15+r&&lo<districtHeight(state.id,cx-6,cz-6)+4.18)return false;
    if(!o)return true;
    const y=slope(state.id,o.x,o.z);
    if(colonnade(city.architecture)&&lo<y+3.1&&abs(abs(z-o.z)-o.d*.5-1.57)<r+.2&&
       pillars.some(k=>abs(x-o.x-k*o.w*.45)<r+.2))return false;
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
    if(p.wall?.climb&&g.phase!=='done')return '';
    if(p.wall)return '下城墙';
    if(p.mode||p.respawn||p.lift>0||stairAt(g,p.x,p.z))return '';
    if(ladderAt(g))return '攀登云梯';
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
    if(text==='攀登云梯'){
      const climb=ladderAt(g);
      climb.startPitch=climb.pitch=p.pitch;
      Object.assign(p,{wall:{x:0,y:0,z:0,climb},vx:0,vz:0,vy:0,sprinting:false,
        pose:0,eye:1.72,yaw:-climb.i*Math.PI/2});
      climbWall(g,0);
      return true;
    }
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
    if(g.p.wall.climb)return climbWall(g,dt);
    const p=g.p,f=input.forward||0,r=input.right||0;
    const v=E.walkLimit?E.walkLimit/max(1,hypot(f,r)):input.run?8:4.2;
    p.vx=(sin(p.yaw)*f+cos(p.yaw)*r)*v;p.vz=(-cos(p.yaw)*f+sin(p.yaw)*r)*v;
    const x=p.x+p.vx*dt,z=p.z+p.vz*dt;
    {
      const q=p.wall,a=half-5.9,dx=x-q.x,dz=z-q.z+half;
      const landing=stair(dx,dz-half,true);
      if(landing?.top){
        if(landing.v>=7.35)p.wall=null;
        p.x=x;p.z=z;g.updateHeight();return;
      }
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
  Object.assign(E,{fort,gatePoint,ladderTime,ladderPath,stair,stairAt,footHeight,streetFixtures,pillars,colonnade,half,span,gates,edge,extent,coast,dunes,riverBed,deck,scenic,gateAt,lot,lane,districtHeight,openGround,
    cityState,isAir,interaction,use,walkWall,districtLife,roomAt,homeParts,clearHome,door,lintel});
})(typeof module==='object'?require('./campaign.js'):Ember);
