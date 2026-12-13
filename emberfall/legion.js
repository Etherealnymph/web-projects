// A formation stores the strength of a company. Locally simulated characters
// are deducted from their parent companies, so the roster never counts them twice.
(function(E){
  'use strict';
  const {min,max,abs,round,ceil,floor,sin,cos,PI}=Math;
  const point=(gate,across,inward)=>{
    const p=E.gates[gate];
    return {x:p.x+[across,-inward,-across,inward][gate],
      z:p.z+[-inward,-across,inward,across][gate]};
  };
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
      this.companies=[];this.fronts=E.gates.map(q=>({...q,progress:0,depth:0}));
      this.brigades=Array.from({length:6},(_,i)=>({name:'第'+(i+1)+'合成旅',gate:[0,1,2,3,0,2][i],order:'待命'}));
      this.loss=0;this.taken=0;this.elapsed=0;this.clock=0;this.nextEffect=0;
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
        active:false,rounds:0,wait:0,base:point(i,8,-43)
      }));
      this.layout();
    }
    deploy(g,i,active=true){
      const a=this.artillery[i];
      if(!a||g.phase==='done'||g.map.state.open[i]||!a.unit.n||a.active===active)return false;
      a.active=a.unit.detached=active;
      a.wait=.36;
      if(active)Object.assign(a.unit,{x:a.base.x,z:a.base.z});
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
      g.emit('burst',{x:f.x,z:f.z,y:3});
      g.emit('notice',{text:f.name+'已突破 · 靠近城墙按 E 攀登'});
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
      for(const c of this.companies){
        const f=this.fronts[c.gate],n=c.offset,sign=n%2?1:-1;
        let offset=sign*(14+floor(n/2)%5*21),dist;
        if(c.side>0){
          const order=this.brigades[c.brigade].order;
          const home=-(28+floor(n/4)*25+(c.brigade>3?86:0));
          if(order==='待命')dist=home;
          else if(f.progress<100)dist=home+min(1,this.elapsed/10)*(-13-floor(n/4)*21-home);
          else dist=max(-11,f.depth-floor(n/2)*44-(c.brigade>3?132:0));
        }else{
          dist=n<2?18:floor(n/2)*158+26;
          if(n<2)offset=sign*35;
          if(f.depth>dist)dist=min(E.half-10,f.depth+28);
          if(n===2||n===3){dist=0;offset=sign*82;}
        }
        c.onWall=c.side<0&&(n===2||n===3)&&f.progress<100;
        if(dist>78&&!c.onWall){
          const spread=c.side<0?min(16,floor(dist/115)):1;
          offset=sign*80*min(spread,(n%13)+1);
        }
        const target=c.detached?this.artillery[c.gate].base:point(c.gate,offset,dist);
        if(c.x===undefined){c.x=target.x;c.z=target.z;}
        c.fromX=c.x;c.fromZ=c.z;c.toX=target.x;c.toZ=target.z;
      }
    }
    // Deterministic local slots for the nearby members of each formation.
    members(p,range,fn){
      const biome=E.campaigns[this.city].style;
      for(const c of this.companies){
        if(!c.n||abs(c.x-p.x)>range+108||abs(c.z-p.z)>range+108)continue;
        for(let j=0;j<c.slots.length;j++){
          if(!c.slots[j])continue;
          const across=c.onWall?(j%50-24.5)*1.55:((j%10)-4.5)*1.62;
          const along=c.onWall?floor(j/50)*1.45-.8:(floor(j/10)-4.5)*1.7;
          let x=c.x+[across,-along,-across,along][c.gate],z=c.z+[-along,-across,along,across][c.gate];
          if(biome==='river'&&x>13&&x<66&&!c.onWall)x+=58;
          if(biome==='desert'&&z>26&&x<-16&&x>-74)x-=68;
          if(this.fleet&&z>68){x+=(x<0?-1:1)*82;z=21+z%46;}
          if(abs(x-p.x)>range||abs(z-p.z)>range)continue;
          if(!c.onWall&&E.edge(x,z)<-70&&E.lot(this.city,x,z)&&E.lane(x)>4&&E.lane(z)>4){
            if(c.gate%2)z=round(z/20)*20+sin(j)*2;
            else x=round(x/20)*20+sin(j)*2;
          }
          fn(c,j,x,z);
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
      for(const c of this.companies)if(c.side===side&&c.gate===gate&&c.n){
        n-=this.remove(c,n);if(!n)break;
      }
    }
    tick(g,dt){
      this.clock+=dt;
      const t=min(1,this.clock*4);
      for(const c of this.companies){
        c.x=c.fromX+(c.toX-c.fromX)*t;
        c.z=c.fromZ+(c.toZ-c.fromZ)*t;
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
        const power=E.clamp(attack/1050,.12,1.65)*support;
        if(f.progress<100){
          this.pushGate(g,i,step*(4.1+power*5.3)/(1+guard/9500));
        }else{
          f.depth=min(E.half,f.depth+step*(29+power*19));
          if(f.depth>=E.half)occupied++;
        }
        if(guard){
          this.drain(-1,i,ceil(step*power*(f.progress<100?16:40)));
          this.drain(1,i,ceil(step*(1.2+guard*.0011)*(mode===9?.55:1)));
        }
      }
      if(occupied)g.capture=min(100,g.capture+step*occupied*2.2);
      this.layout();
      if(g.time>=this.nextEffect){
        this.nextEffect=g.time+1.55;
        const i=this.fronts.findIndex((f,k)=>!g.map.state.open[k]&&E.distance(f,g.p)<190);
        if(i>=0){
          const a=point(i,Math.sin(g.time)>0?16:-16,0);
          const b=point(i,Math.sin(g.time*2)*25,-34);
          g.launch({...a,y:10},{...b,y:g.map.height(b.x,b.z)+.6},-1);
          g.emit('burst',{...a,y:10});
        }
      }
    }
  }
  Object.assign(E,{Legion,Fleet});
})(typeof module==='object'?require('./campaign.js'):Ember);
