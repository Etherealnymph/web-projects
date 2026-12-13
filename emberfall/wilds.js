// The atlas, collision surface, roads, river crossings and 3D mesh share the same world coordinates.
(function(E){
  'use strict';
  const {min,max,sin,cos,abs,exp,hypot}=Math;
  const gates=[[-260,-182],[260,-182],[0,238],[-338,-246],[-142,-244],[4,-232],[144,-246],[330,-240],
    [-337,-143],[-147,-150],[23,-138],[159,-142],[-318,12],[-177,37],[48,44],[326,45],
    [-287,183],[-155,221],[125,215],[305,207]].map(([x,z])=>({x,z}));
  const bases=[{name:'陆军营地',x:-90,z:70,mode:1},{name:'海军港口',x:224,z:245,mode:4},
    {name:'空军机场',x:209,z:10,mode:3}];
  const center={x:0,z:0};
  const roads=[...[0,1,2,14].map(i=>[center,gates[i]]),[center,bases[0]],
    ...[[0,1],[3,0],[0,8],[0,4],[4,5],[5,6],[6,7],[7,1],[1,11],[5,10],[4,9],[8,9],[10,11],
       [12,13],[12,16],[16,17],[17,2],[2,18],[18,19],[15,19],[14,18]].map(([a,b])=>[gates[a],gates[b]]),
    ...[[13,0],[17,0],[18,1],[19,1],[15,2],[14,2]].map(([i,b])=>[gates[i],bases[b]])];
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
    const bounds={x:375,z:287};
    const height=(x,z)=>{
      let h=relief(x,z);
      const port=bases[1];
      if(abs(x-port.x)<3.5&&z>=port.z+3.5&&z<port.z+42.5)h=max(h,2);
      for(const q of crossings) {
        const dx=x-q.x,dz=z-q.z;
        const cross=abs(dx*cos(q.angle)-dz*sin(q.angle)),along=abs(dx*sin(q.angle)+dz*cos(q.angle));
        if(cross<5.65&&along<49)h=max(h,4.5*min(1,(49-along)/9));
      }
      return max(-.45,h);
    };
    const clear=(x,z,lo,hi,r)=>!blocks.some(o=>lo<o.top&&abs(x-o.x)<o.w/2+r&&abs(z-o.z)<o.d/2+r);
    function ray(a,b) {
      const d=E.distance(a,b),n=Math.ceil(d/1.6);
      for(let i=1;i<n;i++) {
        const f=i/n,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,z=a.z+(b.z-a.z)*f;
        if(y<height(x,z)||!clear(x,z,y,y,0))return f;
      }
      return 1;
    }
    return {gates,bases,camps,blocks,bounds,roads,crossings,river,path,height,relief,ray,clear};
  }
  class Wilds extends E.Battle {
    constructor(){
      super(0);this.field=true;this.phase='roam';this.map=wildMap();
      this.units=[];this.count=0;this.hour=14.5;
      Object.assign(this.p,{x:0,z:17,pitch:-.04,yaw:-.74});this.updateHeight();
      this.choose(0);
      for(const i of [0,1,2])this.ally(i);
      camps.forEach((q,index)=>{
        for(let j=0;j<4;j++) {
          const u=this.spawn(j===3?1:0,-1,q.x+sin(j*4)*6,q.z+cos(j*4)*6);
          u.camp=index;
        }
      });
      this.completed=new Set();this.cool=0;
    }
    choose(i){this.id=i;this.city=E.cities[i];this.goal=gates[i];}
    get near(){return gates.findIndex(q=>E.distance(q,this.p)<29);}
    get base(){return bases.find(q=>E.distance(q,this.p)<32);}
    supply(){
      const base=this.base;
      if(!base||this.p.respawn)return;
      if(!this.changeMode(base.mode))return;
      this.p.hp=100;this.p.energy=100;this.budget=max(150,this.budget);
      this.emit('notice',{text:base.name+' · 补给完成'});
    }
    ally(k) {
      if(!this.field)return super.ally(k);
      const x=this.p.x+sin(this.count*4)*3,z=this.p.z+4;
      return this.spawn(k,1,x,z);
    }
    engage(u,dt){
      const friendly=u.side>0,home=friendly?this.p:camps[u.camp],spec=E.classes[u.k];
      u.cool-=dt;let enemy=null,range=u.k===3?49:34;
      if(!friendly&&E.distance(u,this.p)>100)return;
      for(const v of friendly?this.units:[this.p,...this.units]){
        if(!v.hp||v.side===u.side)continue;
        const d=E.distance(u,v);
        if(d<range&&this.map.ray(u,v)===1){range=d;enemy=v;}
      }
      if(enemy&&u.cool<=0){
        u.cool=(friendly?.86:1.28)+this.rng()*.69;
        this.emit('beam',{a:{...u},b:{...enemy},side:u.side});
        if(this.rng()<.8)this.hurt(enemy,spec.hit*(friendly?1:.6));
      }
      if(u.k===2&&E.distance(u,this.p)<14&&this.p.hp)this.p.hp=min(100,this.p.hp+3*dt);
      const turn=u.id*2.4+(friendly?0:this.time*.24),radius=friendly?5:9;
      const goal=enemy&&range>14?enemy:{x:home.x+sin(turn)*radius,z:home.z+cos(turn)*radius};
      const d=E.distance(u,goal),face=enemy||goal;
      u.angle=Math.atan2(u.x-face.x,u.z-face.z);
      u.walk=d>.65&&(!enemy||range>14);
      if(u.walk) {
        const f=min(1,(friendly?max(7,hypot(this.p.vx,this.p.vz)+1):3)*dt/d);
        u.x+=(goal.x-u.x)*f;u.z+=(goal.z-u.z)*f;
      }
      u.y=this.map.height(u.x,u.z)+(u.k===3?11:1.06);
    }
    step(dt,input={}){
      const down=this.p.respawn>0;
      if(this.p.y-this.p.lift<2&&this.p.mode!==3&&this.p.mode!==4)
        input={...input,forward:(input.forward||0)*.48,right:(input.right||0)*.48};
      this.move(dt,input);this.elapse(dt);
      if(down&&!this.p.respawn){this.p.z=17;this.updateHeight();}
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
      const x=i/s-400,z=j/s-320,y=relief(x,z),k=4*(j*size+i);
      const slope=relief(x-1,z-1)-y;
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
