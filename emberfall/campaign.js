// Standalone, fixed-step game rules. All locations and distances belong to the fictional arena.
(function (E) {
  'use strict';
  const {sin,cos,hypot,min,max,abs,PI}=Math;
  const clamp=(v,a,b)=>max(a,min(v,b));
  const random=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
  const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
  const cities=[
    {name:'云阙关',land:'暮色山岭',hour:16.8,weather:0,seed:71,goal:0,gate:0,boss:'镇关楼'},
    {name:'烟水城',land:'江南水乡',hour:8.4,weather:1,seed:225,goal:-14,gate:6,boss:'望潮台'},
    {name:'寒玉堡',land:'雪峰高地',hour:12.2,weather:2,seed:496,goal:17,gate:-5,boss:'凌霜阁'}
  ];
  // City styles define the roof palette, the skyline and the street plan.
  const additions=[
    ['苍松隘','西麓松林',6.6,3,'松风台','forest'],
    ['望星城','高原星夜',21,0,'观星楼','high'],
    ['赤岩关','丹霞石岭',16,0,'赤霞殿','red'],
    ['玉川城','雪岭溪谷',9,2,'飞雪台','snow'],
    ['雁回镇','金秋林海',15,0,'雁回塔','gold'],
    ['霜林寨','林间雪寨',7,2,'雪松楼','snow'],
    ['青瓷渡','河湾水镇',9,1,'临江楼','water'],
    ['白鹭洲','雾中河滩',5.8,3,'白鹭台','water'],
    ['铁壁关','峡谷石城',13,0,'铁壁楼','high'],
    ['栖霞城','秋山红叶',17.2,0,'晚照台','red'],
    ['飞云堡','双塔山城',12,3,'双云楼','high'],
    ['碧竹镇','翠谷雨林',11,1,'听雨楼','forest'],
    ['金台城','古道沙丘',14,0,'鎏金台','gold'],
    ['落梅坞','西岭梅雪',16,2,'落梅阁','snow'],
    ['潮汐港','南湾海港',6.8,0,'望海塔','coast'],
    ['明月湾','海滨灯市',20,0,'明月台','coast'],
    ['千帆城','东岸港城',10,1,'归帆楼','coast']
  ];
  ['gold','water','snow'].forEach((style,i)=>cities[i].style=style);
  additions.forEach(([name,land,hour,weather,boss,style],k)=>cities.push({
    name,land,hour,weather,boss,style,seed:1073+k*377,goal:(k%2?1:-1)*(7+k%6*2),gate:k%10-5
  }));
  const landmarks=['铜鼓台','水车坊','寒晶柱','云松亭','浑天仪','赤岩石林','冰瀑塔','金叶坊','风雪钟楼','青瓷窑',
    '白帆渡','方形石垒','红枫台','双子塔','翠竹林','金顶佛塔','梅花林','引航灯塔','月轮灯阵','三桅帆船'];
  cities.forEach((c,i)=>{
    c.landmark=landmarks[i];c.level=i<3?i:(i*7+1)%3;
    c.tiers=2+(i%5===2||c.style==='high'?1:0);
  });
  // The original campaign remains a compact list in the menu. The atlas adds
  // its regional scenarios to the same indexed rules and save format.
  const campaigns=cities.slice();
  const weather=['晴','雨','雪','雾'];
  const classes=[
    {name:'突击兵',model:'squad',cost:30,hp:100,pace:5.5,hit:13,info:'两名步兵，快速进城'},
    {name:'重装兵',model:'alpine',cost:40,hp:185,pace:4.6,hit:23,info:'一名重装兵，护甲厚实'},
    {name:'医疗兵',model:'corpsman',cost:35,hp:92,pace:5,hit:7,info:'持续修复周围友军护甲'},
    {name:'空勤兵',model:'tilt',cost:55,hp:165,pace:10,hit:22,info:'驾驶旋翼机提供空中支援'}
  ];
  const modes=[
    {name:'单兵',speed:6,height:1.72,armor:1},
    {name:'荒隼 · 装甲战车',speed:16,height:2.4,armor:.48},
    {name:'玄甲 · 机甲',speed:9,height:3.7,armor:.32},
    {name:'流光 · 飞翼飞机',speed:28,height:12,armor:.65},
    {name:'逐浪 · 水陆艇',speed:19,height:2.2,armor:.55},
    {name:'磐石 · 坦克',speed:11,height:1.92,armor:.24},
    {name:'浮萤 · 无人机',speed:49,height:18,armor:.85},
    {name:'霜隼 · 战斗机',speed:138,height:44,armor:.63},
    {name:'云鲸 · 轰炸机',speed:92,height:62,armor:.42},
    {name:'天幕 · 防空车',speed:15,height:2.8,armor:.34},
    {name:'航母 · 舰桥',speed:15,height:16,armor:.16}
  ];
  const poses=[{name:'站立',eye:1.72,pace:1},{name:'蹲伏',eye:1.07,pace:.54},{name:'卧倒',eye:.49,pace:.24}];
  function terrain(id) {
    const state=E.cityState(id),c=campaigns[id], blocks=[], houses=[],trees=[], trenches=[], walls=[];
    const road=z=>z>=0?0:c.goal*clamp((-z-6)/21,0,1);
    for(const side of [-1,1]) {
      trenches.push({x:side*18,z:23+c.gate,w:11});
      walls.push({x:side*37.5,z:0,w:64,d:5,y:-3,top:8.6});
      if(id===1)trenches.push({x:side*35,z:39,w:8});
    }
    function height(x,z) {
      const d=abs(x-road(z)), edge=clamp((d-5)/24,0,1);
      const outside=clamp((z-6)/22,0,1);
      let h=outside*(.042*(z-25)+.55*sin(z*.165)+.3*cos(x*.22+z*.13));
      h+=edge*(.85*sin(x*.16+c.seed)*cos(z*.22)+.52*cos(z*.23+x*.13));
      h+=clamp((d-14)/20,0,1)*outside*(2.5+2.1*sin(x*.12+z*.1)+(c.style==='high'?4:c.level*.45));
      for(const t of trenches)if(abs(t.x-x)<t.w+2)
        h-=1.68*clamp((t.w+1-abs(x-t.x))*.7,0,1)*clamp((2.4-abs(z-t.z-.42*sin(x*.48)))*1.2,0,1);
      if(c.style==='water'||c.style==='coast')h-=clamp((abs(x)-22)/4,0,1)*clamp((39-abs(z+18))/5,0,1)*4.1;
      for(const o of houses){
        const d=max(abs(x-o.x)-o.w/2,abs(z-o.z)-o.d/2);
        if(d<1.6){h+=(o.y-h)*clamp(1-d/1.6,0,1);break;}
      }
      return h;
    }
    const block=(x,z,w,d,top,y=-4)=>blocks.push({x,z,w,d,y,top});
    blocks.push(...walls);
    block(0,0,11,5,23,6.4);
    const gate={x:0,z:0,w:11,d:5,y:-4,top:6.4};
    blocks.push(gate);
    const rng=random(c.seed);
    function house(x,z,w,d,floors,special=false) {
      const y=height(x,z);
      houses.push({x,z,w,d,floors,y,special});
      E.homeParts(w,d,(a,b,width,depth,h)=>block(x+a,z+b,width,depth,y+(h||E.lintel),y-1.2));
      block(x,z,w,d,y+floors*3.65+1.3,y+E.lintel);
    }
    for(let row=0;row<5;row++){
      const z=-10-row*12;
      for(let i=-4;i<=4;i++){
        const x=12*i+Math.round(rng()*2);
        if(abs(x-road(z))<11||hypot(x-c.goal,z+27)<13||
           (abs(x)>22&&['water','coast'].includes(c.style)))continue;
        house(x,z,7+rng()*2,7,1+Math.floor(rng()*2));
      }
    }
    house(c.goal,-49,12,11,3+c.level,true);
    const landmark={x:(id%2?1:-1)*13,z:11};
    block(landmark.x,landmark.z,6,5,7);
    for(const s of [-1,1]) {
      if(s*landmark.x<0)house(s*(19+c.level*2),10,8,6,1);
      house(s*31,13,8,7,2);
      house(s*44,32,10,7,1+c.level);
    }
    for(let i=0;i<600;i++){
      const x=(rng()-.5)*185,z=(rng()-.5)*164;
      if(abs(x-road(z))<9||abs(z)<5||height(x,z)<-1.2||
        (abs(x-landmark.x)<6&&z>landmark.z&&z<35)||
        trenches.some(t=>abs(x-t.x)<t.w+1&&abs(z-t.z)<3)||
        blocks.some(b=>abs(x-b.x)<b.w*.5+2&&abs(z-b.z)<b.d*.5+2))continue;
      const h=2.5+rng()*7;
      trees.push({x,z,h});
      if(abs(x)<60&&abs(z)<65&&h>5)block(x,z,.45,.45,height(x,z)+h*.6);
    }
    const clear=(x,z,low,high,r)=>!blocks.some(b=>(b!==gate||!state.open[0])&&b.top>low&&b.y<high&&abs(b.x-x)<b.w/2+r&&abs(b.z-z)<b.d/2+r);
    // Segment vs finite boxes, including the upper storey over the open gate.
    function ray(a,b) {
      let end=1;
      const dx=b.x-a.x||1e-7,dy=b.y-a.y||1e-7,dz=b.z-a.z||1e-7;
      for(const o of blocks) {
        if(o===gate&&state.open[0])continue;
        const x=(o.x-a.x)/dx,z=(o.z-a.z)/dz,w=abs(o.w*.5/dx),d=abs(o.d*.5/dz);
        const lo=max(x-w,z-d,0), hi=min(x+w,z+d,end);
        if(hi<=lo)continue;
        const y=(o.y-a.y)/dy,Y=(o.top-a.y)/dy;
        const start=max(lo,min(y,Y));
        if(start<min(hi,max(y,Y)))end=start;
      }
      const steps=Math.ceil(hypot(dx,dz)*.55);
      for(let i=1;i<steps*end;i++) {
        const t=i/steps;
        if(a.y+t*dy<height(a.x+t*dx,a.z+t*dz)){end=t;break;}
      }
      return end;
    }
    return {blocks,houses,walls,trees,trenches,landmark,road,height,clear,ray,state};
  }
  // Routes are closed polylines. Animation uses distance travelled, including at 4×.
  function follow(u,map,dt,speed) {
    let left=speed*dt;
    for(let n=0;left>0&&n<u.route.length;n++){
      const q=u.route[u.next],dx=q.x-u.x,dz=q.z-u.z,d=hypot(dx,dz);
      if(d>.001){
        const step=min(left,d);
        u.x+=dx*step/d;u.z+=dz*step/d;
        u.angle=Math.atan2(-dx,-dz);
        u.stride=(u.stride||0)+step;left-=step;
      }
      if(d>.001&&left<=0)break;
      u.next=(u.next+1)%u.route.length;
    }
    u.walk=true;u.y=map.height(u.x,u.z)+1.06;
  }
  function pedestrian(map,id,route){
    const u={id,side:0,style:id%6,route,next:1,...route[0],pace:1.12+(id*7%11)*.055};
    follow(u,map,.001,u.pace);return u;
  }
  function streetLife(map) {
    const people=[];
    for(const [i,z] of [48,42,35,51,27,11,19,-8,-19,-26,-32,-38].entries()){
      const side=i%2?1:-1;
      const point=(lane,z)=>({x:map.road(z)+lane,z});
      const width=z<0?3.45:4.25;
      const a=side*(i===0?2.6:width),b=-side*width;
      const low=z>0?max(4,z-14):max(-39,z-9),high=z>0?min(58,z+11):min(-4,z+8);
      const route=[point(a,z),point(b,z),point(b,i%3?low:high),point(side*width,i%3?low:high)];
      if(i%3===1)route.reverse();
      people.push(pedestrian(map,i,route));
    }
    return people;
  }
  function patrol(map,u) {
    const side=u.x<map.road(u.z)?-1:1;
    const z=u.z,near=min(z<0?-4:37,z+5+u.id%4),far=max(z<0?-39:4,z-5-u.id%3);
    const way=(s,v)=>({x:map.road(v)+s*(1.7+u.id%4*.48),z:v});
    u.route=[way(-side,z),way(-side,near),way(side,near),way(side,far),way(-side,far)];
    u.next=0;
  }
  class Battle {
    constructor(id,seed=0) {
      this.id=id; this.city=campaigns[id]; this.rng=random(seed||this.city.seed);
      this.map=terrain(id);
      this.walkers=streetLife(this.map);
      this.phase='ready';this.solo=false;this.time=0;this.hour=this.city.hour;this.weather=this.city.weather;
      this.climate=random(seed||this.city.seed+41);
      this.nextWeather=13+this.climate()*7;
      this.goal={x:this.city.goal,z:-27};
      this.budget=120;this.units=[];this.events=[];this.shots=[];this.count=0;
      this.p={id:0,side:1,x:0,z:54,hp:100,mode:0,yaw:0,pitch:.048,vx:0,vz:0,vy:0,lift:0,
        cool:0,special:0,hit:0,respawn:0,energy:100,pose:0,eye:1.72,sprinting:false};
      this.stats={hired:0,loss:0,taken:0,personal:0,saved:0,respawns:0};
      this.capture=0; this.reserve=0;this.barrage=4;this.wave=0;
      for(const k of [0,1,0,2,0,0])this.ally(k);
      for(let i=0;i<9+this.city.level*2;i++) {
        const z=[31,28,19,17,6,4,-9,-17,-25,-28,-30,-36,-34][i];
        const x=this.map.road(z)+(i%2?1:-1)*(1.1+this.rng()*3.2);
        this.spawn(i%4===3?1:0,-1,x,z);
      }
      this.army=new E.Legion(this);
      this.updateHeight();
    }
    emit(type,detail={}){this.events.push({type,...detail});}
    spawn(k,side,x,z) {
      const spec=classes[k],hp=spec.hp*(side<0?.76+this.city.level*.05:1);
      const u={id:++this.count,k,side,x,z,hp,max:hp,lane:clamp(x,-3.6,3.6),
        cool:this.rng(),angle:side===1?0:PI,walk:false,flash:0};
      u.y=this.map.height(x,z)+(k===3?13:1.06);
      if(side<0&&!this.field)patrol(this.map,u);
      this.units.push(u);return u;
    }
    ally(k) {
      const n=this.count;
      const lane=(n%2?-1:1)*(1.7+(n%3)*1.1);
      this.spawn(k,1,k===3?9:lane,45+(n%3)*1.7);
    }
    recruit(k) {
      const spec=classes[k],n=k===0?2:1;
      if(!spec||this.phase==='done'||this.budget<spec.cost||this.friends+n>18)return false;
      this.budget-=spec.cost;
      for(let i=0;i<n;i++)this.ally(k);
      this.stats.hired+=n;
      this.emit('notice',{text:spec.name+'已报到 × '+n});return true;
    }
    get friends(){return this.units.reduce((n,u)=>n+Number(u.side===1&&u.hp>0),0);}
    order(all=true) {
      if(this.phase!=='ready')return false;
      this.phase='active';this.solo=false;
      if(all)this.army.command(this,'突破');
      this.emit('order');return true;
    }
    changeMode(m) {
      if(this.p.respawn||this.room||this.p.wall||m<0||m>=modes.length)return false;
      if(m===10&&!this.army?.fleet)return false;
      const p=this.p,base=this.map.height(p.x,p.z);
      const h=E.isAir(m)?max(modes[m].height,p.lift):0;
      if(!this.map.clear(p.x,p.z,base+h,base+h+modes[m].height,m?1.1:.28))return false;
      p.mode=m;p.lift=h;p.vx=p.vz=p.vy=0;p.pose=0;p.eye=1.72;p.sprinting=false;
      if(E.isAir(m))p.pitch=-.28;
      else p.pitch=0;
      this.updateHeight();this.emit('ride');return true;
    }
    stance(k) {
      const p=this.p;
      if(p.mode||p.respawn||p.lift>0||!poses[k])return;
      p.pose=p.pose===k?0:k;p.sprinting=false;
    }
    updateHeight() {
      const p=this.p;
      this.room=E.roomAt(this);
      if(p.wall){p.y=(p.wall.y||0)+10.3+p.eye;return;}
      if(p.mode===10){p.y=21-(this.origin?.y||0);return;}
      p.y=this.map.height(p.x,p.z)+p.lift+(E.isAir(p.mode)?0:p.mode?modes[p.mode].height:p.eye);
    }
    move(dt,input) {
      const p=this.p;
      p.cool=max(0,p.cool-dt);p.special=max(0,p.special-dt);p.hit=max(0,p.hit-dt);
      p.energy=min(100,p.energy+dt*15);
      if(p.respawn>0) {
        p.respawn=max(0,p.respawn-dt);
        if(!p.respawn) {
          Object.assign(p,{x:0,z:54,wall:null,hp:100,yaw:0,mode:0,vx:0,vz:0,lift:0,vy:0,pitch:0,pose:0,eye:1.72,sprinting:false});
          this.updateHeight();
        }
        return;
      }
      if(!p.hit)p.hp=min(100,p.hp+dt*5);
      if(p.wall)E.walkWall(this,dt,input);
      else{
      let f=input.forward||0,r=input.right||0;
      p.sprinting=Boolean(input.run&&!input.scope&&!p.mode&&(f||r));
      if(p.sprinting)p.pose=0;
      const pose=poses[p.pose];
      p.eye+=(pose.eye-p.eye)*(1-Math.exp(-dt*13));
      const m=modes[p.mode],pace=p.sprinting?1.72:p.mode&&input.run?1.35:pose.pace;
      const v=m.speed*pace*(input.scope?.6:1)/max(1,hypot(f,r));
      const ease=1-Math.exp(-dt*(p.mode===5?2.25:p.mode?4:14));
      p.vx+=((sin(p.yaw)*f+cos(p.yaw)*r)*v-p.vx)*ease;
      p.vz+=((-cos(p.yaw)*f+sin(p.yaw)*r)*v-p.vz)*ease;
      if(E.isAir(p.mode)){
        const next=clamp(p.lift+(input.rise||0)*dt*29,5,180);
        const y=this.map.height(p.x,p.z)+next;
        if(this.map.clear(p.x,p.z,y-1,y+1,1.1))p.lift=next;
      } else {
        if(input.rise>0&&p.lift===0&&(!p.mode||p.mode===2)){
          if(p.pose)p.pose=0;else p.vy=p.mode===2?10:6;
        }
        p.vy-=dt*17;p.lift=max(0,p.lift+p.vy*dt);
        if(this.room&&p.lift>E.lintel-p.eye-.04){p.lift=E.lintel-p.eye-.04;p.vy=0;}
        if(!p.lift)p.vy=0;
      }
      for(const [key,speed] of [['x','vx'],['z','vz']]){
        const old=p[key]; p[key]=old+p[speed]*dt;
        const floor=this.map.height(p.x,p.z)+p.lift;
        if(!this.map.clear(p.x,p.z,floor-(E.isAir(p.mode)?1:0),floor+(E.isAir(p.mode)?1:m.height),p.mode?1.18:.28)){
          p[key]=old;p[speed]=0;
        }
      }
      if(p.mode===10&&this.army?.fleet){
        p.x=clamp(p.x,-740,740);p.z=clamp(p.z,205,743);
        const ship=this.army.fleet.carriers[this.ship||0];
        ship.x=p.x;ship.z=p.z;
      }
      this.updateHeight();
      }
      if(input.special){
        if(!p.special)this.fire(true);
        else if(input.specialTap)this.emit('blocked',{text:'星火冷却中'});
      }
      if(input.fire){
        if(p.energy<(input.scope?25:7)){
          if(input.fireTap)this.emit('blocked',{text:'能量恢复中'});
        }else if(p.cool===0)this.fire(false,input.scope);
        else if(input.fireTap)this.emit('blocked',{text:'冷却中'});
      }
    }
    fire(special,scope=false) {
      // Solo input never gives a squad order or starts the city objective.
      if(this.phase==='ready')this.solo=true;
      const p=this.p, dx=sin(p.yaw)*cos(p.pitch),dy=sin(p.pitch),dz=-cos(p.yaw)*cos(p.pitch);
      if(special)p.special=4;else {p.cool=scope?.82:.11;p.energy-=scope?25:7;}
      const reach=scope?255:145;
      const end={x:p.x+dx*reach,y:p.y+dy*reach,z:p.z+dz*reach};
      let length=this.map.ray(p,end)*reach, victim=null;
      for(const u of this.units)if(u.side<0&&u.hp>0) {
        const x=u.x-p.x,y=u.y-p.y,z=u.z-p.z,d=x*dx+y*dy+z*dz;
        if(d<0||d>length)continue;
        const radius=(special?2:.53)+d*(scope?.002:.009);
        if((x-d*dx)**2+((y-d*dy)*.64)**2+(z-d*dz)**2<radius*radius){victim=u;length=d;}
      }
      let company=null,slot=-1;
      if(this.army&&!special)this.army.members(p,125,(c,j,x,z)=>{
        if(c.side>0)return;
        const y=c.onWall?10.8:this.map.height(x,z)+1.04;
        const d=(x-p.x)*dx+(z-p.z)*dz+(y-p.y)*dy;
        if(d>0&&d<length&&(x-p.x-d*dx)**2+((y-p.y-d*dy)*.6)**2+(z-p.z-d*dz)**2<.5){
          company=c;slot=j;victim=null;length=d;
        }
      });
      const b={x:p.x+dx*length,y:p.y+dy*length,z:p.z+dz*length};
      if(special) {
        this.launch(p,b,1,true);
      }else {
        this.emit('beam',{a:{...p},b,side:1,own:true,scope});
        if(company){this.army.remove(company,1,slot);this.stats.personal++;this.emit('hit');}
        else if(victim)this.hurt(victim,scope?125:p.mode?49:36,true);
        else if(length<reach-1)this.emit('spark',b);
      }
    }
    launch(a,b,side,own=false) {
      const life=own?.56:1.45;
      this.shots.push({a:{x:a.x,y:a.y,z:a.z},b:{x:b.x,y:b.y,z:b.z},side,own,life,left:life});
      this.emit('launch',{own});
    }
    hurt(u,n,own=false) {
      if(u.hp<=0)return;
      if(u===this.p){
        u.hit=2.5;n*=modes[u.mode].armor;
        this.emit('damage');
      }else u.flash=.14;
      u.hp=max(0,u.hp-n);
      if(own)this.emit('hit');
      if(u.hp)return;
      this.emit('burst',{x:u.x,y:u.y,z:u.z});
      if(u===this.p){u.respawn=3;this.stats.respawns++;return;}
      if(u.side===1)this.stats.loss++;
      else {this.stats.taken++;this.budget+=5;if(own)this.stats.personal++;}
    }
    advanceUnit(u,dt) {
      const spec=classes[u.k],friend=u.side>0,fly=u.k===3;
      u.cool-=dt;u.flash=max(0,u.flash-dt);
      let target=null,best=fly?42:friend?26:23;
      const all=friend?this.units:this.solo?[this.p]:[this.p,...this.units];
      for(const v of all) {
        if(v.side===u.side||v.hp<=0)continue;
        const d=distance(u,v);
        if(d<best&&this.map.ray(u,v)>.999){target=v;best=d;}
      }
      if(u.k===2)for(const v of [this.p,...this.units]) {
        if(v.side>0&&v.hp>0&&distance(u,v)<10)v.hp=min(v.max||100,v.hp+dt*3);
      }
      if(target&&u.cool<=0) {
        u.cool=(.55+this.rng()*.56)*(friend?1:1.35);
        this.emit('beam',{a:{...u},b:{...target},side:u.side});
        if(this.rng()<(friend?.91:.74))this.hurt(target,spec.hit*(friend?1:.88));
      }
      // Each formation travels through the open gate to this city's plaza only.
      if(!friend){
        follow(u,this.map,dt,2.55+(u.id%3)*.32);
        if(target)u.angle=Math.atan2(u.x-target.x,u.z-target.z);
        return;
      }
      const tx=this.map.road(u.z)+u.lane,tz=this.goal.z+((u.id%3)-1)*2;
      u.walk=(!target||best>(fly?19:12))&&u.z>tz;
      if(u.walk) {
        u.z=max(!fly&&!this.map.state.open[0]?4:tz,u.z-dt*spec.pace);
        u.x+=clamp(tx-u.x,-dt*spec.pace,dt*spec.pace);
      }
      const look=target||{x:tx,z:tz};
      u.angle=Math.atan2(u.x-look.x,u.z-look.z);
      u.y=this.map.height(u.x,u.z)+(fly?14+sin(this.time):1.06);
    }
    elapse(dt) {
      this.time+=dt;this.hour=(this.hour+dt*.11)%24;
      if(this.time>=this.nextWeather){
        this.nextWeather=this.time+23+this.climate()*28;
        this.weather=(this.weather+1+Math.floor(this.climate()*3))%4;
        this.emit('notice',{text:'天气变化 · '+weather[this.weather]});
      }
      this.budget=min(250,this.budget+dt*1.5);
    }
    impacts(dt) {
      for(const a of this.shots) {
        a.left-=dt;
        if(a.left<=0) {
          this.emit('burst',a.b);
          for(const v of [this.p,...this.units])if(v.side!==a.side&&hypot(v.x-a.b.x,v.y-a.b.y,v.z-a.b.z)<6)
            this.hurt(v,a.own?125:28,a.own);
        }
      }
      this.shots=this.shots.filter(a=>a.left>0);
    }
    step(dt,input={}) {
      if(this.phase==='done')return;
      this.army.support(this,dt);
      if(this.phase==='ready'&&this.army.fleet)this.army.fleet.tick(dt,this);
      this.move(dt,input);
      if(this.world)E.districtLife(this,dt);
      for(const u of this.walkers){
        if((this.phase==='active'||this.solo)&&!u.fleeing){
          u.fleeing=true;
          const out=u.z>0?1:-1;
          u.route=[];
          for(let z=u.z;abs(z)<72;z+=out*2)u.route.push({x:this.map.road(z)+(u.id%2?4:-4),z});
          u.route.push({x:u.route.at(-1).x,z:out*76});u.next=0;
        }
        follow(u,this.map,dt,u.fleeing?3.7:u.pace);
      }
      if(!this.solo&&this.phase==='ready'){
        for(const u of this.units)if(u.side<0)follow(u,this.map,dt,1.75+u.id%4*.22);
        return;
      }
      this.walkers=this.walkers.filter(u=>abs(u.z)<71);
      if(this.solo){
        for(const u of this.units)if(u.side<0&&u.hp>0)this.advanceUnit(u,dt);
        this.impacts(dt);
        this.units=this.units.filter(u=>u.hp>0);
        return;
      }
      this.elapse(dt);this.army.tick(this,dt);
      for(const u of this.units)if(u.hp>0)this.advanceUnit(u,dt);
      this.units=this.units.filter(u=>u.hp>0);
      this.barrage-=dt;
      if(this.barrage<0){
        this.barrage=3+this.rng()*3;
        const foe=this.units.find(u=>u.side<0);
        const v=this.units.find(u=>u.side>0);
        if(foe&&v) {
          const target=this.p.z<38&&this.p.hp?this.p:v;
          const x=target.x+this.rng()*8-4,z=target.z+this.rng()*8-4;
          this.launch({x:foe.x+14,y:32,z:foe.z-16},{x,z,y:this.map.height(x,z)+.5},-1);
        }
      }
      this.impacts(dt);
      if(this.wave<1+this.city.level&&this.time>10+this.wave*9) {
        this.wave++;
        for(const dir of [-1,1])this.spawn(0,-1,this.goal.x+dir*3,-31);
        this.emit('notice',{text:'城内守军抵达'});
      }
      this.reserve-=dt;
      if((this.friends<4||!this.units.some(u=>u.side>0&&u.k!==3))&&this.reserve<=0){
        this.reserve=6;
        for(const k of [1,0,0,2])this.ally(k);
        this.stats.saved+=4;this.emit('notice',{text:'后备队抵达 · 4 人'});
      }
      if(this.capture>=100||this.time>=180) {
        this.phase='done';this.won=this.capture>=100;this.emit('end');
      }
    }
    resolve() {
      if(this.phase!=='active')return false;
      while(this.phase==='active'){this.events.length=0;this.step(1/30);}
      return true;
    }
  }
  Object.assign(E,{Battle,cities,campaigns,classes,modes,poses,weather,clamp,random,distance,terrain,follow,pedestrian,streetLife});
})(typeof module==='object'?module.exports:window.Ember={});
if(typeof module==='object'){require('./district.js');require('./legion.js');}
