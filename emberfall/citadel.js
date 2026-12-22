(function(E,T,I){
  'use strict';
  const {abs,max,min,sin,cos,PI}=Math;
  // Shared geometry for streamed blocks. Door positions match the entry checks.
  function houseShell(b,x,y,z,w,d,wall){
    const timber=0x683829,brass=0xe1a257;
    b.box(x,y-.42,z,w+.26,1.04,d+.26,0x77604d);
    b.box(x,y+.11,z,w-.12,.042,d-.13,0xb28158);
    b.box(x,y+.14,z,1.83,.035,d-.45,0x963d29);
    b.box(x,y+3.04,z,w,.24,d,0x976642);
    E.homeParts(w,d,(u,v,a,c,h)=>{
      const cx=x+u,cz=z+v;
      if(!h){b.box(cx,y+1.47,cz,a,3.08,c,wall);return;}
      const s=Math.sign(u);
      b.box(cx,y+h/2,cz,a,h,c,timber);
      if(h>1){
        for(const k of [.6,1.19,1.78])b.box(cx,y+k,cz,a+.1,.065,c+.06,brass);
        b.box(cx-s*.4,y+1.46,cz,.05,.42,c*.72,0x6f9186);
        b.box(cx-s*.4,y+.88,cz,.05,.4,c*.82,0xc38857);
      }else{
        b.box(cx,y+h,cz,a+.1,.09,c+.1,0xc68c58);
        b.box(cx,y+h+.12,cz,.39,.16,.31,0x70959b);
      }
    });
    for(const s of [-1,1]){
      const side=z+s*d/2;
      b.box(x,y+2.8,side,2*E.door,.54,.25,wall);
      for(const dir of [-1,1])b.box(x+dir*(E.door+.055),y+1.25,side,.13,2.54,.38,timber);
      b.box(x,y+E.lintel+.06,side,2.6,.15,.43,timber);
      b.box(x+s*.85,y+.164,z,.038,.014,d-.66,brass);
      b.box(x+s*1.75,y+2.8,z,.15,.31,d,timber);
      b.box(x+s*1.75,y+2.43,z,.32,.49,.32,0xff982f);
      b.box(x+s*1.75,y+2.13,z,.42,.08,.42,timber);
    }
  }
  // Decorative details are shared across all residences and only drawn up close.
  function interiors(scene){
    const panels=[0x307778,0x9a3929,0x355675,0x54724a].map((tint,kind)=>{
      const b=new I.Batch(),trim=0x612e22,gold=0xe1b065;
      for(let n=-4;n<=4;n++){
        b.box(0,2.89,n,10,.105,.12,trim);
        for(const s of [-1,1])
          b.box(s*2.94,.134,n,3.82,.005,.025,0x785339);
      }
      for(const s of [-1,1]){
        const z=4.85*s;
        b.box(0,2.71,z,2.1,.32,.08,trim);
        for(let i=-3;i<=3;i++)b.box(i*.275,2.71,z-s*.05,.1,.105,.02,gold,0,0,PI/4);
        for(const side of [-1,1]){
          const x=side*2.32;
          b.box(x,1.72,z,1.31,2.27,.105,trim);
          b.box(x,1.72,z-s*.068,1.15,2.13,.04,tint);
          b.box(x,1.72,z-s*.098,.92,1.73,.025,0xf5dba6);
          const ink=z-s*.124;
          b.cyl(x+.18,2.19,ink,.18,.18,.025,0xcc4d31,18,PI/2);
          for(let i=0;i<7;i++){
            const high=.21+.29*(.5+sin(kind*1.7+i));
            b.box(x+(i-3)*.109,1.08+high/2,ink,.115,high,.031,tint);
          }
          for(const y of [.62,2.83])b.box(x,y,z-s*.1,1.48,.09,.1,trim);
        }
        for(let j=0;j<7;j++){
          const h=.23+abs(sin(j*5+kind))*.22;
          b.box(s*3.866,1.22+h/2,-3.2+.2*j,.22,h,.16,[0xac5434,0xe9c587,tint,0x365452][(kind+j)%4]);
        }
        b.cyl(s*3.74,1.13,1.99,.065,.13,.41,tint,9);
        const lx=s*1.75;
        b.cyl(lx,2.41,0,.295,.28,.46,0xffbb59,12);
        for(const dir of [-1,1])b.cyl(lx,2.41+.23*dir,0,.259,.26,.06,trim,12);
        b.cyl(lx,2.04,0,.027,.042,.2,0xf63723,6);
        b.box(s*4.8,1.54,0,.12,2.76,.18,trim);
        b.box(s*4.8,2.8,0,.21,.23,9.8,trim);
      }
      for(let j=-6;j<=6;j++)
        b.box(0,.165,j*.67,.22,.006,.22,gold,0,PI/4);
      const m=b.mesh(I.surface);m.visible=false;scene.add(m);return m;
    });
    return g=>{
      const room=g.room||E.roomAt(g,5);
      for(const m of panels)m.visible=false;
      if(!room)return;
      const m=panels[room.type],{house:o,x,z}=room;
      m.visible=true;m.scale.set(o.w/10,1,o.d/10);
      m.position.set(x,g.map.height(x,z),z);
    };
  }
  function house(kind,style){
    const b=new I.Batch(),{wall,roof,wood,flat}=E.paintCity(style);
    houseShell(b,0,0,0,10,10,wall);
    for(let f=0;f<=kind;f++){
      const y=f*3.2;
      if(f)b.box(0,y+1.58,0,10,3.2,10,wall);
      b.box(0,y+3.1,0,11,.28,11,roof);
      for(const s of [-1,1]){
        const face=s*(f?5:5.13);
        for(const t of [-1,1]){
          b.box(t*4.9,y+1.5,s*4.9,.36,3.2,.36,wood);
          b.box(t*3.2,y+1.76,face,2,1.45,.12,0x593c2b);
          b.box(t*3.2,y+1.8,face+s*.08,1.72,1.14,.08,0xf4ba6b);
          b.box(t*3.2,y+1.8,face+s*.14,.12,1.25,.06,wood);
          b.box(t*(f?5:5.13),y+1.7,s*2.7,.16,1.4,2.1,0x47403c);
          if(!f){
            b.box(t*3.2,1.7,face+s*.14,1.81,.1,.06,wood);
            b.box(t*3.2,1.02,face+s*.19,2.23,.12,.45,wood);
            b.box(t*1.59,2.26,face+s*.36,.28,.38,.28,0xff8434);
            b.box(t*1.59,2.48,face+s*.36,.32,.11,.32,wood);
          }
        }
        if(f===0){
          b.box(0,2.62,s*5.21,3.65,.22,1,roof);
          b.box(0,2.81,s*5.36,1.5,.22,.1,0xfac665);
        }
      }
    }
    const y=(kind+1)*3.2;
    if(!flat){
      for(const s of [-1,1])b.box(0,y+.76,s*2.79,11.9,.31,6.23,roof,s*.28);
      b.box(0,y+1.67,0,12,.3,.35,wood);
    }
    E.facade(b,style,0,0,0,10,10,y);
    return b.geo();
  }
  function rampart(group,q,dx,dz,local){
    const b=new I.Batch(),full=E.span,R=E.half;
    const gates=[];
    const sides=[];
    if(dz===0)sides.push(0);
    if(dx===R)sides.push(1);
    if(dz===-full)sides.push(2);
    if(dx===-R)sides.push(3);
    for(const i of sides){
      const vertical=i%2,along=vertical?dz+R:dx;
      const sign=i<2?1:-1,gate=along===0;
      if(abs(along)>R)continue;
      const orient=i===1||i===2?-1:1;
      const a=along===-R?0:-80,bound=along===R?0:80;
      const box=(u,y,v,w,h,d,color)=>vertical?b.box(v*sign,y,u,d,h,w,color):b.box(u,y,v*sign,w,h,d,color);
      for(const [lo,hi] of gate?[[a,-5.5],[5.5,bound]]:[[a,bound]]){
        if(!(i===0&&gate)){
          box((lo+hi)/2,3.6,0,hi-lo,12,5,0x8a8175);
          box((lo+hi)/2,9.52,0,hi-lo,.46,5.5,0x504d48);

        }else{
          box(Math.sign(lo)*74.7,3.6,0,10.7,12,5,0x8a8175);
          box(Math.sign(lo)*74.7,9.52,0,10.7,.46,5.5,0x504d48);
        }
        for(let k=lo+1;k<hi;k+=3){
          if(gate&&abs(abs(k)-E.fort.ladder)<1.65)continue;
          box(k,E.fort.cap+.43,2.18,1.47,.86,.88,0xa09480);
        }
        for(let k=lo+9;k<hi;k+=20){
          box(k,3.7,2.65,2,10.8,.82,0x74695d);
          box(k,7,3.1,1.11,3.5,.16,0xa83221);
          box(k,7.3,3.2,.56,.65,.06,0xffc770);
        }
      }
      // The continuous promenade runs along the inner side of the towers.
      box((a+bound)/2,10.07,-4.72,bound-a,.46,5.1,0x61594b);
      if(!gate)box((a+bound)/2,10.63,-7.12,bound-a,.65,.24,0xa58a65);
      else{
        const {walk,foot,run,steps,landing}=E.fort,top=foot+run;
        const stepBox=(u,y,v,w,h,d,c)=>box(-orient*u,y,-v,w,h,d,c);
        for(const [l,r] of [[-80,top],[top+landing,80]])
          stepBox((l+r)/2,10.63,7.12,r-l,.65,.24,0xa58a65);
        const rise=walk/steps,tread=run/steps;
        for(let n=0;n<steps;n++){
          const u=foot+(n+.5)*tread,h=rise*(n+1);
          stepBox(u,h/2-.1,9.325,tread,h+.2,3.75,n%2?0x91887a:0x9f9582);
          stepBox(u-tread*.39,h-.03,9.325,.065,.06,3.75,0xd1b88c);
          if(n%4===0)for(const v of [7.55,11.1])stepBox(u,h+.39,v,.19,.85,.19,0x544131);
        }
        for(const v of [7.55,11.1]){
          const rail=(u,y)=>vertical?[-v*sign,y,-orient*u]:[-orient*u,y,-v*sign];
          b.line(...rail(foot,.89),...rail(top,walk+.89),.085,0xa8673d,8);
        }
        stepBox(top+landing/2,walk/2-.1,9.1,landing,walk+.2,4.2,0x827664);
        stepBox(top+landing/2,walk+.4,11.1,landing,.8,.2,0xa58a65);
        stepBox(top+landing-.1,walk+.4,9.1,.2,.8,4.2,0xa58a65);
      }
      if(!gate){
        box(0,5.6,0,10,14,8,0x796e63);
        box(0,13.2,0,11,.66,9.1,0x354746);
        box(0,14.2,0,8.7,1.65,6.8,0x8d3927);
        box(0,15.24,0,12,.58,10,0x314245);
      }else{
        if(i!==0){
          box(0,9.8,0,12,5.6,6,0x887c6f);
          box(0,14,0,16,3.8,7,0x9c482e);
          box(0,16.2,0,19,.9,10,0x354546);
        }
        const doors=new I.Batch();
        for(const s of [-1,1]){
          doors.box(s*2.75,3.15,0,5.45,6.5,.96,0x882d22);
          for(const h of [1,3.2,5.5]){
            doors.box(s*2.75,h,0,5.46,.24,1.15,0x4b2924);
            for(let k=1;k<=5;k++)doors.box(s*k,h,0,.15,.15,1.27,0xffb14c);
          }
        }
        const door=doors.mesh(I.surface);door.rotation.y=vertical?PI/2:0;
        const debris=new I.Batch();
        for(const side of [-1,1])for(let j=0;j<8;j++)
          debris.box(side*(4.76+.3*cos(j)),.15+(j%3)*.14,(j-4)*.69,.68,.41,1.27,
            j%2?0x762e1b:0x664330,j*.17,side*.23,j*.19);
        const wreck=debris.mesh(I.surface);wreck.rotation.y=door.rotation.y;
        group.add(door,wreck);gates.push([door,wreck,i]);
        for(const s of [-1,1]){
          box(s*16,10.6,.12,3.8,1.75,3,0x553932);
          box(s*16,11.8,.15,2.11,1.45,2.3,0x453e39);
          box(s*16,12.03,1.52,1.03,.54,.32,0xff8539);
        }
      }
    }
    if(b.p.length)group.add(b.mesh(I.surface));
    return ()=>{for(const [door,wreck,i] of gates){door.visible=!local.state.open[i];wreck.visible=!door.visible;}};
  }
  function cities(shared){
    const catalog=new Map();
    const garden=new I.Batch(),lamp=new I.Batch();
    garden.box(0,.18,0,7,.36,7,0x99836a);
    garden.box(0,.4,0,6.6,.12,6.6,0x6e8341);
    garden.cyl(0,2.4,0,.18,.34,4.2,0x59392a,7);
    for(let i=0;i<9;i++){
      const x=sin(i*2.4)*1.83,z=cos(i*2.4)*1.83;
      garden.line(0,2.4,0,x,4.8,z,.128,0x5b4128,6);
      garden.ell(x,4.8+sin(i),z,1.82,1.51,1.8,[0x607c30,0x528244,0x95a94a][i%3],8);
    }
    garden.ell(0,6,0,2,1.66,2,0x7a9846,8);
    const tree=garden.geo();shared.add(tree);
    lamp.cyl(0,1.96,0,.1,.15,4.08,0x603922,7);
    lamp.box(0,4.1,0,1.7,.16,.24,0x4c3224);
    lamp.ell(.56,3.4,0,.37,.51,.37,0xf45925,9);
    lamp.box(.56,2.87,0,.3,.14,.3,0xffbc52);
    const post=lamp.geo();shared.add(post);
    return (group,q,cx,cz,map)=>{
      const dx=cx-q.x,dz=cz-q.z,sub=new T.Group();
      sub.position.y=q.y-group.position.y;group.add(sub);
      const city=E.campaigns[q.id],arch=city.architecture;
      if(!catalog.has(arch)){
        const models=Array.from({length:4},(_,i)=>house(i,arch));
        models.forEach(m=>shared.add(m));catalog.set(arch,models);
      }
      const models=catalog.get(arch);
      if(!dx&&city.style==='river'&&dz>-E.span)E.riverside(sub,dz,city);
      const updates=rampart(sub,q,dx,dz,map.cityMap(q));
      if(dx!==0||dz!==0){
        const homes=[[],[],[],[]],parks=[],lanterns=[],mat=new T.Matrix4(),color=new T.Color();
        for(let x=-70;x<80;x+=20)for(let z=-70;z<80;z+=20){
          const o=E.lot(q.id,x+dx,z+dz);
          const fixtures=E.streetFixtures(q.id,x+dx,z+dz,o);
          if(o)homes[o.type].push(o);
          if(fixtures&1)parks.push([x,z]);
          if(fixtures&2)lanterns.push([x-6,z-6]);
        }
        for(const [items,geo] of [[parks,tree],[lanterns,post]]){
          if(!items.length)continue;
          const m=new T.InstancedMesh(geo,I.surface,items.length);
          items.forEach(([x,z],i)=>m.setMatrixAt(i,mat.makeTranslation(x,E.districtHeight(q.id,dx+x,dz+z),z)));
          m.castShadow=true;sub.add(m);
        }
        homes.forEach((list,k)=>{
          if(!list.length)return;
          const m=new T.InstancedMesh(models[k],I.surface,list.length);
          list.forEach((o,j)=>{
            m.setMatrixAt(j,mat.makeTranslation(o.x-dx,E.districtHeight(q.id,o.x,o.z),o.z-dz));
            const style=E.campaigns[q.id].style;
            m.setColorAt(j,color.set(style==='red'?0xffcab5:style==='snow'?0xdceaff:style==='coast'?0xd6fff4:0xfff3dc).multiplyScalar(.73+(o.seed%54)*.009));
          });
          m.castShadow=m.receiveShadow=true;sub.add(m);
        });
        if(!dx&&dz===-E.half){
          const b=new I.Batch();
          for(let k=0;k<7;k++){
            const w=31-k*3;
            b.box(0,k*5+2,0,w,4.5,w,0x873825);
            b.box(0,k*5+4.5,0,w+5,1,w+5,0x394649);
            for(const s of [-1,1])b.box(0,k*5+2,s*w/2,w*.75,1.8,.18,0xffc066);
          }
          b.cyl(0,39,0,.03,1,11,0xffc563);
          sub.add(b.mesh(I.surface));
        }
      }
      const prior=group.animate;
      group.animate=(...args)=>{prior?.(...args);updates();};
    };
  }
  Object.assign(E,{citiesRenderer:cities,houseShell,interiors});
})(Ember,THREE,Isles);
