// A formation stores the strength of a company. Locally simulated characters
// are deducted from their parent companies, so the roster never counts them twice.
(function(E){
  'use strict';
  const {min,max,abs,ceil,floor,sin,cos,PI}=Math;
  const point=E.gatePoint;
  const blend=(a,b,t)=>a+(b-a)*E.clamp(t,0,1);
  // Two sentry ranks on the coping, two on the higher inner walk.
  // Leave the gatehouse, turrets, ladder openings and side buildings clear.
  const sentries=[11.45,14,18.8,20,28.6,30,31.4,32.8,34.2,35.6,37,38.4,39.8,41.2,
    51.6,53,54.4,55.8,57.2,58.6,69,70.5,72,73.5,75];
  // Keep column centres on the uninterrupted avenue. Coastal queues bend
  // along the shore instead of marching out onto the water.
  function avenue(i,u,v,coast){
    if(coast&&i===0&&v<-60){
      const arc=min(PI/2,(-60-v)/10),r=10+u;
      return {x:r*cos(arc)-10+min(0,v+60+5*PI),z:60+r*sin(arc),yaw:-arc};
    }
    return {...point(i,u,v),yaw:i*PI/2};
  }
  function climb(i,j,time){
    const side=j%2?1:-1,k=floor(j/2),t=time-E.fort.readyAt-k*.89;
    const u=(E.fort.ladder-.39)*side;
    if(t<0){
      const start=side*(.43+k*.44);
      const v=blend(-25-floor(j/8),-5.7,min(1,time/3.15));
      return {...point(i,blend(start,u-side*min(k*1.18,max(0,-t*1.5)),(time-E.fort.raiseAt)/(E.fort.readyAt-E.fort.raiseAt)),v),action:'approach'};
    }
    const across=u+side*blend(0,(5-k)*1.42,(t-6.1)/2);
    return {...E.ladderPath(i,across,t),action:t<4?'climb':t<8.1?'cross':'hold'};
  }
  class Fleet{
    constructor(){
      this.carriers=[-1,1].map((s,i)=>({name:i?'沧溟号':'扶摇号',x:156*s,z:245+i*75,
        planes:Array.from({length:100},(_,j)=>({id:j,phase:'deck',time:0}))}));
      this.ships=[];
      for(const side of [-1,1])for(let j=0;j<8;j++)this.ships.push({side,x:(j-3.5)*91,z:side>0?378+(j%2)*41:720-34*(j%2),hp:100});
      this.engaged=false;this.sorties=0;this.elapsed=0;
    }
    ready(c){return c.planes.filter(p=>p.phase==='deck').length;}
    get airborne(){return this.carriers.reduce((sum,c)=>sum+c.planes.filter(p=>p.phase==='flight').length,0);}
    send(i,n=100){
      const c=this.carriers[i];let launched=0;
      for(const p of c.planes)if(p.phase==='deck'&&launched<n){
        p.phase='flight';p.time=0;launched++;
      }
      this.sorties+=launched;
      if(launched)this.engaged=true;
      return launched;
    }
    tick(dt,g){
      if(!this.engaged)return;
      const flash=floor(this.elapsed/1.4)!==floor((this.elapsed+dt)/1.4);
      this.elapsed+=dt;
      for(const c of this.carriers)for(const p of c.planes){
        if(p.phase==='deck')continue;
        p.time+=dt;
        if(p.phase==='flight'&&p.time>=22+p.id%9){p.phase='refit';p.time=0;}
        if(p.phase==='refit'&&p.time>=6){p.phase='deck';p.time=0;}
      }
      const alive=this.ships.filter(s=>s.hp>0);
      if(flash&&g&&g.p.z>10){
        const side=floor(this.elapsed/1.4)%2?1:-1;
        const sources=alive.filter(s=>s.side===side),opposite=alive.filter(s=>s.side!==side);
        const a=sources[floor(this.elapsed)%sources.length],b=opposite[0];
        if(a&&b){
          const y=6-(g.origin?.y||0);
          g.emit('beam',{a:{...a,y},b:{...b,y},side});
          g.emit('burst',{x:b.x,z:b.z,y});
        }
      }
      for(const s of alive){
        const target=alive.find(o=>o.side!==s.side);
        if(!target)break;
        s.z+=s.side*min(2.2*dt,max(0,abs(s.z-540)-77));
        target.hp=max(0,target.hp-dt*(s.side>0?1.3+this.airborne*.03:.85));
      }
    }
    get won(){return this.ships.every(s=>s.side>0||!s.hp);}
  }
  class Legion{
    constructor(g){
      this.city=g.id;this.center={x:0,z:-E.half,name:'中心广场'};
      this.companies=[];this.fronts=E.gates.map(q=>({...q,progress:0,depth:0,assault:0,moving:false}));
      this.brigades=Array.from({length:6},(_,i)=>({name:'第'+(i+1)+'合成旅',gate:[0,1,2,3,0,2][i],order:'待命'}));
      this.loss=0;this.taken=0;this.elapsed=0;this.clock=0;
      this.fleet=E.coast(g.id)?new Fleet():null;
      this.initial=[g.friends*1000,(g.units.length-g.friends)*1000];
      for(const side of [1,-1]){
        const base=this.initial[side>0?0:1]/1000;
        for(let i=0;i<base*10;i++){
          const brigade=floor(i/10),gate=side>0?this.brigades[brigade].gate:i%4;
          const c={id:i,side,gate,brigade,n:i<base?99:100,kind:i%6,offset:side>0?i%10:floor(i/4)};
          c.slots=new Uint8Array(c.n).fill(1);
          this.companies.push(c);
        }
      }
      // Four existing companies can be detached. They remain part of the roster.
      this.artillery=this.fronts.map((f,i)=>({
        unit:this.companies.find(c=>c.side>0&&c.gate===i&&c.offset===9),
        active:false,rounds:0,wait:0,base:point(i,-8,-47)
      }));
      this.layout();
    }
    deploy(g,i,active=true){
      const a=this.artillery[i];
      if(!a||g.phase==='done'||g.map.state.open[i]||!a.unit.n||a.active===active)return false;
      a.active=a.unit.detached=active;
      a.wait=.36;
      this.layout();
      return true;
    }
    pushGate(g,i,amount){
      const f=this.fronts[i];
      if(f.progress===100)return;
      f.progress=min(100,f.progress+amount);
      if(f.progress<100)return;
      g.map.state.open[i]=true;
      const a=this.artillery[i];
      a.active=a.unit.detached=false;
      for(const u of [-3,0,3])g.emit('burst',{...point(i,u,-.55),y:3});
      g.emit('notice',{text:f.name+'已破门 · 入城左转可走石阶上城墙'});
    }
    support(g,dt){
      for(let i=0;i<4;i++){
        const a=this.artillery[i];
        if(!a.active)continue;
        if(!a.unit.n){a.active=a.unit.detached=false;continue;}
        a.wait-=dt;
        if(a.wait>0)continue;
        a.wait+=1.2;a.rounds++;
        const src={...a.base,y:g.map.height(a.base.x,a.base.z)+2.9};
        const b={...point(i,[0,7,-7,2,-2][a.rounds%5],-2.8),y:4+sin(a.rounds)*2};
        g.emit('beam',{a:src,b,side:1});
        g.emit('spark',src);g.emit('burst',b);
        this.pushGate(g,i,9*a.unit.n/100);
        if(!a.active)this.layout();
      }
    }
    strength(side){
      let n=0;for(const c of this.companies)if(c.side===side)n+=c.n;
      return n;
    }
    total(g,side){return this.strength(side)+g.units.filter(u=>u.side===side&&u.hp>0).length;}
    command(g,order='突破',i=-1){
      if(g.phase==='done'||!['前进','突破','待命'].includes(order))return false;
      if(g.phase==='ready'&&order!=='待命')g.order(false);
      this.brigades.forEach((b,j)=>{if(i<0||i===j)b.order=order;});
      this.layout();return true;
    }
    layout(){
      for(const [i,f] of this.fronts.entries()){
        const leader=this.brigades.findIndex(b=>b.gate===i&&b.order!=='待命');
        f.moving=leader>=0;
        if(f.moving)f.leader??=leader;
      }
      for(const c of this.companies){
        const f=this.fronts[c.gate],n=c.offset,sign=n%2?1:-1;
        c.onWall=c.side<0&&(n===2||n===3);
        let v,u=0;
        if(c.side>0){
          // Assign the front ranks to the brigade ordered out first. All
          // equivalent ranks start on the same road, including the reserves.
          const index=n+(c.brigade===(f.leader??c.gate)?0:10);
          if(c.index!==index){c.v=undefined;c.index=index;}
          const moving=this.brigades[c.brigade].order!=='待命';
          if(moving)c.advance=f.depth+min(16,f.assault*3);
          v=-25-index*24+(c.advance||0);
          c.climbers=c.brigade===f.leader&&n===0;
        }else if(c.onWall){v=0;u=sign*40;}
        else{
          // Street defenders fall back along the same clear axis, keeping
          // their ranks ahead of the incoming column.
          v=n<2?max(24,min(E.half-54,f.depth+10))+n*24:min(E.half-18,(floor(n/2)-1)*158+26);
          if(n>=4)u=sign*80*min(12,1+floor(n/6));
        }
        c.from=c.v??v;c.to=v;c.v=c.from;c.u=u;
        const a=avenue(c.gate,u,c.from,this.fleet);
        c.x=a.x;c.z=a.z;
      }
    }
    position(c,j){
      const f=this.fronts[c.gate];
      if(c.onWall){
        const row=floor(j/25),side=c.offset===2?-1:1;
        return {...point(c.gate,side*sentries[j%25],[-1.13,.43,4.28,5.8][row]),
          y:row<2?E.fort.cap:E.fort.walk,action:'guard'};
      }
      if(c.climbers&&j<12&&f.assault>0)
        return climb(c.gate,j,E.ladderTime(this,c.gate));
      const u=(j%8-3.5)*.79,v=floor(j/8)*1.19;
      return avenue(c.gate,c.u+u,c.v-c.side*v,this.fleet);
    }
    // Vehicles have a dedicated gap behind the file. Check the whole hull,
    // including the leading and trailing ends, before placing a model.
    vehicle(c,map){
      if(!c.n||c.onWall||c.detached||!c.kind)return;
      const a=avenue(c.gate,c.u,c.v-c.side*19.35,this.fleet);
      const {x,z,yaw}=a;
      const y=map.height(x,z);
      for(const d of [-1.28,1.28]){
        const X=x+d*sin(yaw),Z=z+d*cos(yaw);
        if(!map.clear(X,Z,y,y+4.3,2.03))return;
      }
      return {...a,y,yaw:yaw+(c.side<0?PI:0)};
    }
    members(p,range,fn){
      for(const c of this.companies){
        if(!c.n)continue;
        const far=abs(c.x-p.x)>range+80||abs(c.z-p.z)>range+80;
        if(far&&(!c.climbers||E.distance(p,this.fronts[c.gate])>range+35))continue;
        for(let j=0;j<(far?12:c.slots.length);j++){
          if(!c.slots[j])continue;
          const a=this.position(c,j);
          if(abs(a.x-p.x)>range||abs(a.z-p.z)>range)continue;
          fn(c,j,a.x,a.z,a);
        }
      }
    }
    // Use the same living slots and elevations as the renderer. A volley
    // visualizes the existing company attrition without doubling damage.
    exchange(g,i){
      const f=this.fronts[i],near=E.distance(g.p,f)<220||E.distance(g.p,point(i,0,f.depth))<170;
      if(!near||g.time<(f.nextVolley||0))return;
      f.nextVolley=g.time+.25;
      const allies=[],guards=[];
      for(const c of this.companies){
        if(!c.n||c.gate!==i||c.detached||E.distance(c,g.p)>210||!c.onWall&&c.side<0&&c.offset>=4)continue;
        if(c.side>0&&this.brigades[c.brigade].order==='待命')continue;
        (c.side>0?allies:guards).push(c);
      }
      const at=(c,j)=>{
        const a=this.position(c,j);
        a.y=(a.y??g.map.height(a.x,a.z))+1.36;
        return a;
      };
      const fire=(c,j,a,b)=>{
        const angle=Math.atan2(a.x-b.x,a.z-b.z),pitch=Math.atan2(b.y-a.y,E.distance(a,b));
        (c.aim??=new Map()).set(j,{angle,pitch,until:g.time+.43});
        g.emit('beam',{a,b,side:c.side,volley:true});
      };
      const turn=floor(g.time*4);
      // Each side selects its own visible opponent. Returning along the
      // very same segment would hide one of the two tracers.
      for(const enemy of guards)for(const defending of [true,false]){
        if(!allies.length||!enemy.onWall&&f.progress<100)continue;
        for(let k=0;k<8;k++){
          const shift=defending?0:1;
          const friend=allies[k<4?0:(turn+k+shift)%allies.length];
          const j=(turn*7+11*k+enemy.id+shift*37)%friend.slots.length;
          const m=(turn+3*k+shift)%(enemy.onWall?(k<4?4:14):80);
          if(!friend.slots[j]||!enemy.slots[m]||friend.climbers&&j<12)continue;
          const a=at(enemy,m),b=at(friend,j);
          if(b.action==='climb'||E.distance(a,b)>80||g.map.ray(a,b)<.999)continue;
          // Most shots miss. Reserve occasional direct hits for the next
          // loss update so the entire visible front rank is not erased.
          if(defending){fire(enemy,m,a,b);if((turn+friend.id)%7===0)friend.hitSlot??=j;}
          else{fire(friend,j,b,a);if((turn+enemy.id)%11===0)enemy.hitSlot??=m;}
          break;
        }
      }
    }
    remove(c,n,slot=-1){
      let lost=0;
      if(slot>=0&&c.slots[slot]){c.slots[slot]=0;lost++;}
      for(let i=c.slots.length-1;i>=0&&lost<n;i--)if(c.slots[i]){c.slots[i]=0;lost++;}
      c.n-=lost;
      if(c.side>0)this.loss+=lost;else this.taken+=lost;
      return lost;
    }
    drain(side,gate,n){
      // Spread the losses over engaged units so that the entire garrison
      // does not disappear as soon as the first gate opens.
      const units=this.companies.filter(c=>c.side===side&&c.gate===gate&&c.n&&
        (side<0||this.brigades[c.brigade].order!=='待命'));
      if(!units.length)return;
      const start=floor(this.elapsed*4)%units.length;
      for(let k=0;k<units.length&&n;k++){
        const c=units[(k+start)%units.length];
        n-=this.remove(c,min(n,ceil(n/(units.length-k))),c.hitSlot??-1);
        c.hitSlot=undefined;
      }
    }
    tick(g,dt){
      this.clock+=dt;
      const t=min(1,this.clock*4);
      for(const c of this.companies){
        c.v=blend(c.from,c.to,t);
        const a=avenue(c.gate,c.u,c.v,this.fleet);
        c.x=a.x;c.z=a.z;
      }
      if(this.clock<.25)return;
      const step=this.clock;this.clock=0;this.elapsed+=step;
      if(this.fleet)this.fleet.tick(step,g);
      let occupied=0;
      const air=this.fleet?.airborne||0,mode=g.p.mode;
      const support=([1,2,5,6,7,9].includes(mode)?1.13:mode===8?1.28:1)+(air/480)+(this.fleet?.won?.24:0);
      for(let i=0;i<4;i++){
        const f=this.fronts[i];
        let attack=0,guard=0;
        for(const c of this.companies)if(c.gate===i){
          if(c.side<0)guard+=c.n;
          else{
            const order=this.brigades[c.brigade].order;
            if(!c.detached)attack+=c.n*(order==='突破'?1:order==='前进'?.77:0);
          }
        }
        if(!attack)continue;
        f.assault+=step;
        const power=E.clamp(attack/1050,.12,1.65)*support;
        if(f.progress<100){
          this.pushGate(g,i,step*(4.1+power*5.3)/(1+guard/9500));
        }else{
          f.depth=min(E.half,f.depth+step*(f.depth<95?6.7:29+power*19));
          if(f.depth>=E.half)occupied++;
        }
        if(guard){
          this.drain(-1,i,ceil(step*power*(f.progress<100?16:40)));
          this.drain(1,i,ceil(step*(1.2+guard*.0011)*(mode===9?.55:1)));
          this.exchange(g,i);
        }
      }
      if(occupied)g.capture=min(100,g.capture+step*occupied*2.2);
      this.layout();
    }
  }
  Object.assign(E,{Legion,Fleet});
})(typeof module==='object'?require('./campaign.js'):Ember);
