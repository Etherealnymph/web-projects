// The atlas, collision surface, roads, river crossings and 3D mesh share the same world coordinates.
(function(E){
  'use strict';
  if(typeof module==='object'){
    require('./regions.js');require('./elevation.js');require('./travel.js');
  }
  const {min,max,sin,cos,abs,exp,hypot}=Math;
  const gates=[[-260,-182],[260,-182],[0,238],[-338,-246],[-142,-244],[4,-232],[144,-246],[330,-240],
    [-337,-143],[-147,-150],[23,-138],[159,-142],[-318,12],[-177,37],[48,44],[326,45],
    [-287,183],[-155,221],[125,215],[305,207]].map(([x,z])=>({x,z}));
  const bases=[{name:'陆军营地',x:-90,z:70,mode:1},{name:'海军港口',x:224,z:245,mode:4},
    {name:'空军机场',x:209,z:10,mode:3},
    {name:'陆军营地 · 西',x:-249,z:43,mode:1},{name:'陆军营地 · 东',x:109,z:144,mode:1},
    {name:'海军港口 · 西',x:-134,z:239,mode:4},{name:'海军港口 · 中',x:90,z:238,mode:4},
    {name:'空军机场 · 西',x:-276,z:120,mode:3},{name:'空军机场 · 南',x:228,z:133,mode:3}];
  const center={x:0,z:0};
  const roads=[...[0,1,2,14].map(i=>[center,gates[i]]),[center,bases[0]],
    ...[[0,1],[3,0],[0,8],[0,4],[4,5],[5,6],[6,7],[7,1],[1,11],[5,10],[4,9],[8,9],[10,11],
       [12,13],[12,16],[16,17],[17,2],[2,18],[18,19],[15,19],[14,18]].map(([a,b])=>[gates[a],gates[b]]),
    ...[[13,0],[17,0],[18,1],[19,1],[15,2],[14,2],[12,3],[18,4],[17,5],[18,6],[16,7],[19,8]].map(([i,b])=>[gates[i],bases[b]])];
  const river=x=>-83+21*sin(x*.022)+9*sin(x*.049);
  const mountains=[[-346,-75,79,69],[-114,-243,108,82],[99,-245,93,57],[340,-165,74,46],
    [-210,74,86,66],[160,61,78,67],[295,165,100,82],[-110,197,41,38],[-269,232,104,76],[80,307,79,65]];
  const camps=[{x:-68,z:-48},{x:117,z:-147},{x:0,z:130},{x:-122,z:-183},{x:198,z:-138},
    {x:252,z:212},{x:-300,z:106},{x:-210,z:28},{x:115,z:18}];
  function path(x,z) {
    let d=1000;
    for(const [a,b] of roads) {
      const dx=b.x-a.x,dz=b.z-a.z;
      const t=E.clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);
      d=min(d,(x-a.x-dx*t)**2+(z-a.z-dz*t)**2);
    }
    return Math.sqrt(d);
  }
  function relief(x,z){
    const channel=abs(z-river(x)),d=path(x,z);
    let h=9+3.1*sin(x*.048+z*.031)+2.4*cos(z*.086)+1.4*sin(z*.06-x*.078);
    let peak=0;
    for(const [cx,cz,high,r] of mountains) {
      const u=((x-cx)**2+(z-cz)**2)/(r*r);
      if(u<8)peak+=high*exp(-u);
    }
    const rock=abs(sin(x*.1+sin(z*.14))*cos(z*.081+x*.025))+.42*sin(z*.19+x*.17);
    h+=peak*(.84+.17*rock)*E.clamp((d-5)*.032,0,1)+min(d*.12,1)*(.5*sin(x*.33+z*.24)+.35*cos(z*.48));
    const k=E.clamp((channel-9)/24,0,1);
    h=(-3+.24*channel)*(1-k)+h*k;
    for(const q of gates){
      const r=(x-q.x)**2+(z-q.z)**2;
      if(r<1156)h+=(10-h)*E.clamp((1156-r)/740,0,1);
    }
    for(const q of bases){
      const r=max(abs(x-q.x)-(q.mode===3?48:18),abs(z-q.z)-14);
      h+=((q.mode===4?2:9)-h)*E.clamp(1-r/18,0,1);
    }
    if(z>235&&x<-22)h+=(-4-h)*E.clamp((z-236)/26,0,1)*E.clamp((-x-22)/36,0,1);
    if(z>244&&x>35)h+=(-4-h)*E.clamp((z-244)/16,0,1)*E.clamp((x-35)/55,0,1);
    return h;
  }
  const crossings=gates.slice(0,2).map(q=>{
    let lo=0,hi=1;
    for(let i=0;i<25;i++){
      const mid=(lo+hi)/2;
      if(mid*q.z<river(mid*q.x))hi=mid;else lo=mid;
    }
    return {x:q.x*lo,z:q.z*lo,angle:Math.atan2(q.x,q.z)};
  });
  function wildMap() {
    // Fit a gatehouse on the side with the most room for the incoming roads.
    const blocks=gates.map(q=>{
      let best=null;
      for(const dir of [-1,1])for(const offset of [-4,0,4]){
        const x=q.x+offset,z=q.z+dir*19;
        let space=Infinity;
        for(let j=-13;j<=13;j++)space=min(space,path(x+j,z));
        if(!best||space>best.space)best={x,z,w:26,d:5,y:0,top:26,dir,space};
      }
      return best;
    });
    const height=(x,z)=>{
      let h=relief(x,z);
      for(const port of bases)if(port.mode===4&&abs(x-port.x)<3.5&&z>=port.z+3.5&&z<port.z+42.5)h=max(h,2);
      for(const q of crossings) {
        const dx=x-q.x,dz=z-q.z;
        const cross=abs(dx*cos(q.angle)-dz*sin(q.angle)),along=abs(dx*sin(q.angle)+dz*cos(q.angle));
        if(cross<5.65&&along<49)h=max(h,4.5*min(1,(49-along)/9));
      }
      return max(-.45,h);
    };
    const clear=(x,z,lo,hi,r)=>!blocks.some(o=>lo<o.top&&abs(x-o.x)<o.w/2+r&&abs(z-o.z)<o.d/2+r);
    return E.country({gates,bases,camps,blocks,roads,crossings,river,path,height,clear,relief});
  }
  class Wilds extends E.Battle {
    constructor(){
      super(0);this.army=null;this.field=true;this.phase='roam';this.map=wildMap();
      this.star=null;this.bases=bases.map(E.equip);
      this.units=[];this.count=0;this.hour=14.5;
      this.walkers=[];this.crowds=new Map();this.outposts=new Map();this.scan=0;
      Object.assign(this.p,{x:0,z:17,pitch:-.04,yaw:-.74});this.updateHeight();
      this.choose(0);
      for(const i of [0,1,2])this.ally(i);
      camps.forEach((q,index)=>{
        for(let j=0;j<4;j++) {
          const u=this.spawn(j===3?1:0,-1,q.x+sin(j*4)*6,q.z+cos(j*4)*6);
          u.camp=index;
        }
      });
      this.stationed=new Map();
      this.completed=new Set();this.cool=0;
      this.populate();
    }
    // The city simulation uses local coordinates. Crossing a tile changes the
    // active simulation, preserving the camera, speed, vehicle and world clock.
    battle(id){
      const b=new E.Battle(id),q=E.strongholds[id],map=this.map;
      b.world=this;b.origin=q;
      const local=map.cityMap(q);
      // Keep the same state object captured by the gate collider and streamed tiles.
      this.stationed.delete(q);
      local.state.open.fill(false);
      const global=p=>({x:p.x+q.x,z:p.z+q.z,y:p.y+q.y});
      b.map={...local,
        ray:(a,b)=>max(abs(a.x),abs(a.z),abs(b.x),abs(b.z))<76?local.ray(a,b):map.ray(global(a),global(b)),
        height:(x,z)=>map.height(x+q.x,z+q.z)-q.y,
        clear:(x,z,lo,hi,r)=>map.clear(x+q.x,z+q.z,lo+q.y,hi+q.y,r)};
      b.updateHeight();return b;
    }
    continueFrom(g){
      if(g!==this){
        this.rest=g.origin;
        Object.assign(this.p,g.p,{x:g.origin.x+g.p.x,z:g.origin.z+g.p.z,hp:100,respawn:0});
        this.hour=g.hour;this.weather=g.weather;this.budget=g.budget;this.updateHeight();this.regroup();
      }
      this.pending=null;
    }
    cross(g){
      if(g.p.wall||g.p.respawn||g.phase==='done')return g;
      let dest;
      if(g===this){
        if(this.rest&&E.extent(this.rest,this.p)>=108)this.rest=null;
        const q=E.around(g.p.x,g.p.z).forts.find(q=>E.extent(q,g.p)<96);
        if(!q||q===this.rest||this.pending&&this.pending.origin!==q)return g;
        dest=this.pending||this.stationed.get(q)||this.battle(q.id);
        this.stationed.delete(q);this.pending=null;
        if(this.goal!==q&&this.goal.name)dest.navigation={name:this.goal.name,x:this.goal.x-q.x,z:this.goal.z-q.z};
      }else{
        if(E.extent(g.origin,{x:g.p.x+g.origin.x,z:g.p.z+g.origin.z})<108)return g;
        if(g.phase==='active')this.pending=g;
        else if(g.star.casts||g.army.artillery.some(b=>b.active||b.rounds)||g.army.fleet?.engaged)this.stationed.set(g.origin,g);
        dest=this;
      }
      const a=g.origin||E.hub,b=dest.origin||E.hub;
      Object.assign(dest.p,g.p,{x:g.p.x+a.x-b.x,z:g.p.z+a.z-b.z});
      dest.weather=g.weather;dest.hour=g.hour;dest.budget=g.budget;dest.updateHeight();
      if(dest===this)this.regroup();else dest.followSquad(0);
      return dest;
    }
    regroup(){
      this.followSquad(0);
      this.populate();
    }
    visit(q){
      const p=this.p;
      this.rest=null;this.room=null;
      Object.assign(p,{wall:null});
      if(p.mode===10)p.mode=4;
      Object.assign(p,{x:q.x,z:q.z+(q.region?12:0),vx:0,vz:0,vy:0,yaw:0,pitch:E.isAir(p.mode)?-.25:0,respawn:0,hp:100});
      if(!this.map.clear(p.x,p.z,this.map.height(p.x,p.z),Infinity,1.2)){
        for(let i=1;i<100;i++){
          p.x=q.x+Math.sin(i*2.4)*i;p.z=q.z+Math.cos(i*2.4)*i;
          if(this.map.clear(p.x,p.z,this.map.height(p.x,p.z),Infinity,1.2))break;
        }
      }
      this.goal=q;this.updateHeight();this.regroup();
    }
    populate(){
      const p=this.p,bin=E.around(p.x,p.z);
      const villages=[...bin.towns,...gates,E.hub].filter(q=>E.distance(q,p)<112)
        .sort((a,b)=>E.distance(a,p)-E.distance(b,p)).slice(0,4);
      this.local=villages.find(q=>E.distance(q,p)<42);
      for(const q of this.crowds.keys())if(!villages.includes(q))this.crowds.delete(q);
      for(const q of villages)if(!this.crowds.has(q)){
        const people=[],n=q.region?10:6;
        for(let i=0;i<n;i++){
          const lane=(i%2?1:-1)*(q.region?2.85+(i%4)*.54:3.8),span=q.region?17:10;
          const offsets=[[lane,-span],[lane,span],[-lane,span],[-lane,-span]];
          if(q===E.hub)offsets.splice(0,4,[-4,10],[-12,-3],[5,-3],[7,10]);
          if(q.region&&i%3===0)for(const point of offsets)point.reverse();
          const route=offsets.map(([a,b])=>({x:q.x+a,z:q.z+b}));
          const u=E.pedestrian(this.map,i,route);
          E.follow(u,this.map,4*(span+abs(lane))*(i+.17)/n,1);people.push(u);
        }
        this.crowds.set(q,people);
      }
      this.walkers=[...this.crowds.values()].flat();
      if(this.rest){
        const q=this.rest;
        if(this.returning!==q){
          this.returning=q;
          this.residents=E.streetLife(this.map.cityMap(q)).map(u=>E.pedestrian(this.map,u.id,
            u.route.map(p=>({x:p.x+q.x,z:p.z+q.z}))));
        }
        this.walkers.push(...this.residents);
      }
      // Sparse mobile groups along remote roads, never stationed in named villages.
      for(const [site,group] of this.outposts)if(E.distance(p,site)>200){
        this.units=this.units.filter(u=>!group.includes(u));this.outposts.delete(site);
      }
      for(const road of bin.roads){
        if(this.outposts.size>=2)break;
        const {a,dx,dz}=road,len=hypot(dx,dz);
        if(len<245)continue;
        const t=E.clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(len*len),0,1);
        const step=Math.round(len*t/180);
        if(!step||len-step*180<78)continue;
        const x=a.x+dx*step*180/len,z=a.z+dz*step*180/len;
        if((abs(x)<500&&abs(z)<420)||hypot(p.x-x,p.z-z)>120||this.map.relief(x,z)<1||
          E.around(x,z).towns.some(q=>hypot(q.x-x,q.z-z)<91)||
          [...this.outposts.keys()].some(q=>hypot(q.x-x,q.z-z)<140))continue;
        const site={x,z},group=[];
        for(let j=-1;j<2;j++){
          const u=this.spawn(0,-1,x+j*3,z);u.home=site;group.push(u);
        }
        this.outposts.set(site,group);
      }
    }
    choose(i){this.id=i;this.city=E.campaigns[i];this.goal=gates[i]||E.strongholds[i];}
    get near(){return gates.findIndex(q=>E.distance(q,this.p)<29);}
    get base(){return E.atBase(this);}
    supply(){
      const base=this.base;
      if(!base||this.p.respawn)return;
      E.provision(this,base,'supply');
      if(!E.provision(this,base,'vehicle',base.mode))return;
      this.emit('notice',{text:base.name+' · 补给完成'});
    }
    engage(u,dt){
      const friendly=u.side>0,home=friendly?this.p:u.home||camps[u.camp],spec=E.classes[u.k];
      u.cool-=dt;let enemy=null,range=u.k===3?49:34;
      if(!friendly&&E.distance(u,this.p)>100)return;
      for(const v of friendly?this.units:[this.p,...this.units]){
        if(!v.hp||v.side===u.side)continue;
        const d=hypot(u.x-v.x,u.z-v.z,u.y-v.y);
        if(d<range&&this.map.ray(u,v)===1){range=d;enemy=v;}
      }
      if(enemy&&u.cool<=0){
        u.cool=(friendly?.86:1.28)+this.rng()*.69;
        this.emit('beam',{a:{...u},b:{...enemy},side:u.side});
        if(this.rng()<.8)this.hurt(enemy,spec.hit*(friendly?1:.6));
      }
      if(u.k===2&&E.distance(u,this.p)<14&&this.p.hp)this.p.hp=min(100,this.p.hp+3*dt);
      if(friendly){
        if(enemy)u.angle=Math.atan2(u.x-enemy.x,u.z-enemy.z);
        return;
      }
      const turn=u.id*2.4+this.time*.235,radius=14;
      const goal=enemy&&range>14?enemy:{x:home.x+sin(turn)*radius,z:home.z+cos(turn)*radius*.69};
      const d=E.distance(u,goal),face=enemy||goal;
      u.angle=Math.atan2(u.x-face.x,u.z-face.z);
      u.walk=d>.3;
      if(u.walk) {
        const f=min(1,3*dt/d);
        const x=u.x+(goal.x-u.x)*f,z=u.z+(goal.z-u.z)*f,y=this.map.height(x,z);
        if(u.k===3||this.map.clear(x,z,y,y+1.9,.25)){
          u.stride=(u.stride||0)+d*f;u.x=x;u.z=z;
        }else u.walk=false;
      }
      u.y=this.map.height(u.x,u.z)+(u.k===3?11:1.06);
    }
    step(dt,input={}){
      for(const g of this.stationed.values()){
        E.starTick(g,dt);g.army.support(g,dt);g.army.fleet?.tick(dt);
        g.events.length=0;
      }
      if(this.pending&&this.pending.phase==='active'){
        this.pending.events.length=0;this.pending.step(dt);
      }
      const down=this.p.respawn>0;
      const recovery=down?{x:this.p.x,z:this.p.z,yaw:this.p.yaw}:null;
      if(this.p.y-this.p.lift<2&&!E.isAir(this.p.mode)&&this.p.mode!==4)
        input={...input,forward:(input.forward||0)*.48,right:(input.right||0)*.48};
      this.move(dt,input);this.elapse(dt);
      E.districtLife(this,dt);
      if(down&&!this.p.respawn){
        if(abs(recovery.x)>400||abs(recovery.z)>320)Object.assign(this.p,recovery);
        else this.p.z=17;
        this.updateHeight();this.regroup();
      }
      if((this.scan-=dt)<=0){this.scan=.38;this.populate();}
      for(const u of this.walkers)E.follow(u,this.map,dt,u.pace);
      this.followSquad(dt);
      for(const u of this.units)if(u.hp)this.engage(u,dt);
      this.impacts(dt);this.units=this.units.filter(u=>u.hp>0);
      this.cool-=dt;
      if(this.friends===0&&this.cool<0){this.ally(1);this.ally(2);this.cool=15;}
      camps.forEach((q,i)=>{
        if(!this.completed.has(i)&&!this.units.some(u=>u.camp===i)){
          this.completed.add(i);this.budget+=25;
          this.emit('notice',{text:'巡逻队已击退 · 补给 +25'});
        }
      });
    }
  }
  function chart(map,size=630){
    const c=document.createElement('canvas');c.width=size;c.height=size*.8;
    const m=c.getContext('2d'),img=m.createImageData(c.width,c.height),a=img.data;
    const s=size/800;
    for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){
      const x=i/s-400,z=j/s-320,y=map.relief(x,z),k=4*(j*size+i);
      const slope=map.relief(x-1,z-1)-y;
      const l=E.clamp(1+slope*.18,.48,1.5)*(y>14&&y%9<1.35?.74:1);
      const rgb=y<0?[56,140,167]:y>60?[157+y*.58,154+y*.58,142+y*.58]:[54+y*1.5,85+y,67+y*.69];
      rgb.forEach((v,k2)=>a[k+k2]=v*l);a[k+3]=255;
    }
    m.putImageData(img,0,0);m.translate(c.width/2,c.height/2);m.scale(s,s);
    m.lineWidth=5;m.strokeStyle='#ead5a2';
    for(const [q,r] of roads){m.beginPath();m.moveTo(q.x,q.z);m.lineTo(r.x,r.z);m.stroke();}
    for(const q of crossings){
      m.save();m.translate(q.x,q.z);m.rotate(-q.angle);m.fillStyle='#6a4a33';m.fillRect(-7,-32,14,64);m.restore();
    }
    return c;
  }
  Object.assign(E,{Wilds,chart});
})(typeof module==='object'?require('./campaign.js'):Ember);
