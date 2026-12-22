(function(E,T,I){
  'use strict';
  const {abs,min,max,sin,cos,PI}=Math;
  function carrier(){
    const b=new I.Batch();
    b.box(0,2,0,32,9,131,0x506371);
    b.box(0,6,0,42,2,149,0x657683);
    b.box(0,7,0,47,.8,157,0x343f4c);
    for(const x of [-21,-16,-5,6,17,21])b.box(x,7.43,0,.23,.06,154,0xebe3bf);
    for(let j=-72;j<=72;j+=7)b.box(-10,7.46,j,.33,.05,3.6,0xe6ba60);
    for(let j=0;j<4;j++)b.box(18,9.3+j*3.3,17,9-j,3.4,29-j*4,0x83929c);
    b.box(18,20,17,7,.92,19,0x1c394e);
    b.cyl(18,25,17,.29,.67,13,0x777f85,9);
    b.box(18,30,17,11,1,2,0xa4b3b7);
    for(const side of [-1,1])for(let j=0;j<6;j++)b.box(side*22,6.7,-65+j*23,5,1.8,6,0x91a0a6);
    return b.geo();
  }
  function plane(){
    const b=new I.Batch();
    b.cyl(0,0,0,.57,.28,5.5,0xc8d5d8,7,PI/2);
    b.box(0,0,.4,5.6,.14,1.7,0x96a7ae);
    b.box(0,.32,-.88,.56,.39,1.63,0x244859);
    b.box(0,.6,2,.16,1.1,1.2,0x36b4e5);
    return b.geo();
  }
  function supportPlatform(){
    const b=new I.Batch();
    b.box(0,.42,0,3.6,.83,3.5,0x36404c);
    b.cyl(0,1,0,1.38,1.66,.56,0x527171,10);
    b.cyl(0,1.38,0,1.24,1.24,.18,0x82efff,10);
    for(const side of [-1,1]){
      b.box(1.15*side,1.85,0,.6,1.5,1.98,0x293943);
      b.box(1.15*side,2.38,0,.63,.18,2.02,0x87edfa);
    }
    b.ell(0,2.25,0,.87,.88,.87,0x49d3f2,10);
    b.cyl(0,2.94,0,.89,.89,.2,0xc9faff,12);
    return b.geo();
  }
  function ladder(){
    const b=new I.Batch(),h=E.fort.cap;
    for(const s of [-1,1]){
      b.line(s*.84,0,0,s*.84,h+.85,-2.95,.095,0x8c4925,8);
      for(const y of [.35,h-.3,h+.62])b.box(s*.84,y,-2.95*y/(h+.85),.21,.2,.21,0x554c3e);
    }
    for(let j=1;j<=25;j++){
      const y=j*h/25;
      b.line(-.86,y,-2.95*y/(h+.85),.86,y,-2.95*y/(h+.85),.067,0xe6b96f,8);
    }
    return b.geo();
  }
  function rifle(){
    const b=new I.Batch();
    b.box(0,0,-.39,.134,.14,.56,0x303c46);
    b.box(0,-.115,-.35,.094,.16,.105,0x222733);
    b.box(0,.092,-.4,.075,.072,.17,0xb4b79b);
    b.box(0,0,-.77,.066,.064,.26,0x181b20);
    return b.geo();
  }
  function formations(scene){
    const root=new T.Group(),o=new T.Object3D();scene.add(root);
    function mesh(geo,n){
      const m=new T.InstancedMesh(geo,I.surface,n);
      m.count=0;m.frustumCulled=false;m.receiveShadow=true;root.add(m);return m;
    }
    const troops=[240,1200,4000].map((capacity,lod)=>
      [1,-1].map(s=>[-1,0,1].map(leg=>mesh(E.marcher(s,leg,lod),capacity))));
    const craft=mesh(plane(),200),decks=mesh(carrier(),2),escorts=[];
    const support=mesh(supportPlatform(),4),batches=[...troops.flat(2),craft,decks,support];
    const ladders=mesh(ladder(),8),arms=mesh(rifle(),220);
    const poses=[1,-1].map(side=>['aim','left','right'].map(p=>mesh(E.marcher(side,0,1,p),140)));
    batches.push(ladders,arms,...poses.flat());
    const vehicles=new Map();
    const put=(m,x,y,z,angle=0,scale=1)=>{
      if(m.count>=m.instanceMatrix.count)return;
      o.position.set(x,y,z);o.rotation.set(0,angle,0);o.scale.setScalar(scale);o.updateMatrix();
      m.setMatrixAt(m.count++,o.matrix);
    };
    return (g,t)=>{
      root.visible=!!g.army;if(!root.visible)return;
      const army=g.army,p=g.p,navy=army.fleet;
      for(const m of batches)m.count=0;
      army.artillery.forEach((a,i)=>{
        if(!a.active)return;
        const {x,z}=a.base;
        if(Math.hypot(p.x-x,p.z-z)<300)put(support,x,g.map.height(x,z),z,i*PI/2);
      });
      army.fronts.forEach((f,i)=>{
        const {raiseAt,readyAt}=E.fort,clock=E.ladderTime(army,i);
        if(clock<raiseAt||E.distance(f,p)>272)return;
        const k=E.clamp((clock-raiseAt)/(readyAt-raiseAt),0,1);
        const angle=(1-k*k*(3-2*k))*PI/2;
        for(const side of [-1,1]){
          const {x,z}=E.gatePoint(i,side*E.fort.ladder,-5.7);
          o.position.set(x,.96*sin(angle),z);
          o.rotation.set(0,i*PI/2,side*angle,'YXZ');o.scale.setScalar(1);o.updateMatrix();
          ladders.setMatrixAt(ladders.count++,o.matrix);
        }
      });
      for(const v of vehicles.values())v.visible=false;
      for(const c of army.companies){
        if(E.distance(p,c)>280)continue;
        const a=army.vehicle(c,g.map);
        if(!a)continue;
        const key=c.side+':'+c.id;
        let v=vehicles.get(key);
        if(!v){
          v=I.model(I.units[[3,2,1,4,3,5][c.kind]],c.side);root.add(v);
          vehicles.set(key,v);v.scale.setScalar(.8);
        }
        v.visible=true;v.position.set(a.x,a.y,a.z);v.rotation.y=a.yaw;
      }
      army.members(p,272,(c,j,x,z,a)=>{
        const d=(p.x-x)**2+(p.z-z)**2;
        if(d<.46||d>270**2)return;
        const y=a.y??g.map.height(x,z),side=c.side>0?0:1;
        const climb=a.action==='climb',aim=c.aim?.get(j),shoot=aim?.until>g.time;
        const walk=a.action==='approach'||a.action==='cross'||!a.action&&abs(c.to-c.from)>.03;
        const stride=walk?sin(t*8+j):0;
        const dir=shoot?aim.angle:(a.yaw??c.gate*PI/2)+(c.side>0?0:PI);
        const lod=d<13*13?0:d<43*43?1:2;
        const pose=stride<-.38?0:stride>.38?2:1;
        const model=shoot?poses[side][0]:climb?poses[side][sin(t*8+j)>0?1:2]:troops[lod][side][pose];
        const turn=walk||shoot||climb?0:.08*sin(t*.84+j*3.82)+.096*cos(j*2.03);
        put(model,x,y,z,dir+turn,shoot||climb?1:.975+.035*sin(j));
        if(shoot){
          o.position.set(x,y+1.36,z);o.rotation.set(aim.pitch,dir,0,'YXZ');o.scale.setScalar(1);o.updateMatrix();
          arms.setMatrixAt(arms.count++,o.matrix);
        }
      });
      for(const v of escorts)if(v)v.visible=false;
      if(navy&&abs(p.x)<1400&&p.z>-465){
        const sea=-g.origin.y;
        navy.carriers.forEach((ship,i)=>{
          put(decks,ship.x,sea,ship.z);
          for(const jet of ship.planes){
            if(jet.phase==='refit')continue;
            const k=jet.id;
            if(jet.phase==='deck'){
              if(k<25)put(craft,ship.x-16+k%5*6,sea+8.04,ship.z+Math.floor(k/5)*9+19,0,.84);
            }else{
              const f=jet.time,a=f*.42+k*2.399+i*PI,r=78+(k%13)*10;
              const blend=min(1,f/3,(22+k%9-f)/3);
              const launch=(k%10-4.5)*5.2;
              put(craft,ship.x+sin(a)*r*blend+launch*(1-blend),sea+9+blend*(38+(k%18)*3),
                ship.z-cos(a)*r*blend-(1-blend)*(22+Math.floor(k/10)*7),-a-PI/2,1.13);
            }
          }
        });
        navy.ships.forEach((s,i)=>{
          if(!s.hp)return;
          const v=escorts[i]||(escorts[i]=I.model(I.units[15],s.side));
          if(!v.parent)root.add(v);
          v.visible=true;v.position.set(s.x,sea+.2+sin(t+i)*.4,s.z);
          v.rotation.y=s.side===1?PI:0;v.scale.setScalar(5);
        });
      }
      for(const m of batches)m.instanceMatrix.needsUpdate=true;
    };
  }
  E.formations=formations;
})(Ember,THREE,Isles);
