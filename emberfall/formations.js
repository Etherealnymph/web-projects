(function(E,T,I){
  'use strict';
  const {abs,min,max,sin,cos,PI}=Math;
  function marcher(side,step){
    const b=new I.Batch(),suit=side>0?0x354e50:0x67453d,mark=side>0?0x32cefd:0xf03526;
    b.box(0,1.19,0,.52,.69,.32,suit);
    b.box(0,1.25,.22,.44,.51,.18,0x2b3531);
    b.box(0,1.38,.32,.37,.086,.044,mark);
    b.box(0,1.71,-.02,.32,.34,.31,0x3a3230);
    b.cyl(0,1.85,0,.16,.24,.18,suit,7);
    b.box(0,1.73,-.189,.32,.073,.05,mark);
    for(const s of [-1,1]){
      b.box(s*.148,.49,step*.121*s,.191,.92,.22,0x383e36,-s*step*.32);
      b.box(s*.153,.09,-.031+step*.25*s,.2,.16,.33,0x262b2a);
      b.box(s*.324,1.21,-.07,.148,.58,.19,suit,s*step*.2+.28);
      b.box(s*.324,1.4,0,.17,.09,.21,mark);
    }
    return b.geo();
  }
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
  function formations(scene){
    const root=new T.Group(),o=new T.Object3D();scene.add(root);
    function mesh(geo,n){
      const m=new T.InstancedMesh(geo,I.surface,n);
      m.count=0;m.frustumCulled=false;m.receiveShadow=true;root.add(m);return m;
    }
    const troops=[1,-1].flatMap(s=>[-1,1].map(leg=>mesh(marcher(s,leg),2304)));
    const craft=mesh(plane(),200),decks=mesh(carrier(),2),escorts=[];
    const vehicles=[];
    const put=(m,x,y,z,angle=0,scale=1)=>{
      if(m.count>=m.instanceMatrix.count)return;
      o.position.set(x,y,z);o.rotation.set(0,angle,0);o.scale.setScalar(scale);o.updateMatrix();
      m.setMatrixAt(m.count++,o.matrix);
    };
    return (g,t)=>{
      root.visible=!!g.army;if(!root.visible)return;
      const army=g.army,p=g.p,navy=army.fleet;
      for(const m of [...troops,craft,decks])m.count=0;
      let vehicleCount=0;
      army.members(p,272,(c,j,x,z)=>{
        const d=(p.x-x)**2+(p.z-z)**2;
        if(d<2||d>270**2)return;
        if(E.edge(x,z)<-16&&abs(x)<80&&abs(z)<80&&g.map.houses.some(h=>abs(x-h.x)<h.w/2&&abs(z-h.z)<h.d/2))return;
        const dir=c.gate*PI/2+(c.side>0?0:PI),walk=g.phase==='active'&&!c.onWall;
        const stride=walk?sin(t*8+j):sin(j),y=c.onWall?9.75:g.map.height(x,z);
        put(troops[(c.side>0?0:2)+(stride>0?1:0)],x,y+(walk?abs(stride)*.075:0),z,dir,.91);
        if(j===0&&!c.onWall&&vehicleCount<16&&c.kind!==0){
          let v=vehicles[vehicleCount];
          if(!v){v=I.model(I.units[[3,2,1,4,3,5][c.kind]],c.side);root.add(v);vehicles.push(v);}
          v.visible=true;v.position.set(x+3,y,z-4);v.rotation.y=dir;v.scale.setScalar(.8);vehicleCount++;
        }
      });
      for(let i=vehicleCount;i<vehicles.length;i++)vehicles[i].visible=false;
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
      for(const m of [...troops,craft,decks])m.instanceMatrix.needsUpdate=true;
    };
  }
  E.formations=formations;
})(Ember,THREE,Isles);
