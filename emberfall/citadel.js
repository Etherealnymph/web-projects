(function(E,T,I){
  'use strict';
  const {abs,max,min,sin,cos,PI}=Math;
  // Shared geometry for streamed blocks. Door positions match the entry checks.
  function house(kind){
    const b=new I.Batch(),wall=[0xded4be,0xccb697,0x96583c,0xefe7cc][kind];
    const roof=[0x414955,0x394d4f,0x6c3932,0x2c4145][kind],wood=0x66392b;
    b.box(0,-.45,0,10.3,1.4,10.3,0x655d51);
    for(let f=0;f<=kind;f++){
      const y=f*3.2;
      b.box(0,y+1.58,0,10,3.2,10,wall);
      b.box(0,y+3.1,0,11,.28,11,roof);
      for(const s of [-1,1]){
        for(const t of [-1,1]){
          b.box(t*4.9,y+1.5,s*4.9,.36,3.2,.36,wood);
          b.box(t*3.2,y+1.76,s*5,2,1.45,.12,0x593c2b);
          b.box(t*3.2,y+1.8,s*5.08,1.72,1.14,.08,0xf4ba6b);
          b.box(t*3.2,y+1.8,s*5.14,.12,1.25,.06,wood);
          b.box(t*5,y+1.7,s*2.7,.16,1.4,2.1,0x47403c);
        }
        if(f===0){
          b.box(0,1.23,s*5.06,2.38,2.5,.19,0x623021);
          b.box(0,1.23,s*5.17,.075,2.5,.06,0xb0783a);
          b.box(0,2.62,s*5.21,3.65,.22,1,roof);
          b.box(0,2.81,s*5.36,1.5,.22,.1,0xfac665);
        }
      }
    }
    const y=(kind+1)*3.2;
    for(const s of [-1,1])b.box(0,y+.76,s*2.79,11.9,.31,6.23,roof,s*.28);
    b.box(0,y+1.67,0,12,.3,.35,wood);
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
      const a=along===-R?0:-80,bound=along===R?0:80;
      const box=(u,y,v,w,h,d,color)=>vertical?b.box(v*sign,y,u,d,h,w,color):b.box(u,y,v*sign,w,h,d,color);
      for(const [lo,hi] of gate?[[a,-5.5],[5.5,bound]]:[[a,bound]]){
        if(!(i===0&&gate)){
          box((lo+hi)/2,3.6,0,hi-lo,12,5,0x8a8175);
          box((lo+hi)/2,9.52,0,hi-lo,.45,5.5,0x504d48);
          for(let k=lo+1;k<hi;k+=3)box(k,10.16,2.11,1.65,1.42,.95,0xa09480);
        }else{
          box(Math.sign(lo)*74.7,3,0,10.7,11,5,0x8a8175);
        }
        for(let k=lo+9;k<hi;k+=20){
          box(k,3.7,2.65,2,10.8,.82,0x74695d);
          box(k,7,3.1,1.11,3.5,.16,0xa83221);
          box(k,7.3,3.2,.56,.65,.06,0xffc770);
        }
      }
      // The continuous promenade runs along the inner side of the towers.
      box((a+bound)/2,10.07,-4.72,bound-a,.46,5.1,0x61594b);
      box((a+bound)/2,10.63,-7.12,bound-a,.65,.24,0xa58a65);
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
        group.add(door);gates.push([door,i]);
        for(const s of [-1,1]){
          box(s*16,9.76,.12,3.8,1.75,3,0x553932);
          box(s*16,10.9,.15,2.11,1.45,2.3,0x453e39);
          box(s*16,11.13,1.52,1.03,.54,.32,0xff8539);
        }
      }
    }
    if(b.p.length)group.add(b.mesh(I.surface));
    return ()=>{for(const [door,i] of gates)door.visible=!local.state.open[i];};
  }
  function cities(shared){
    const models=Array.from({length:4},(_,i)=>house(i));
    models.forEach(m=>shared.add(m));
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
      const updates=rampart(sub,q,dx,dz,map.cityMap(q));
      if(dx!==0||dz!==0){
        const homes=[[],[],[],[]],parks=[],lanterns=[],mat=new T.Matrix4(),color=new T.Color();
        for(let x=-70;x<80;x+=20)for(let z=-70;z<80;z+=20){
          const o=E.lot(q.id,x+dx,z+dz);
          if(o)homes[o.type].push(o);
          else if(E.edge(x+dx,z+dz)<-16&&Math.hypot(x+dx,z+dz+E.half)>56)parks.push([x,z]);
          if((x+70)%40===0&&(z+70)%40===0&&E.edge(x+dx,z+dz)<-16)lanterns.push([x-6,z-6]);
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
            const style=E.cities[q.id].style;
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
  function interior(){
    const room=new T.Scene(),b=new I.Batch();
    const wood=0x693d2c,oak=0xa76b3d,paper=0xe7cda0;
    for(let k=-8;k<=8;k++)b.box(0,-.1,k*.55,10,.2,.536,k%2?0x986544:0x865637);
    for(const s of [-1,1]){
      b.box(0,2.18,s*4.56,10,4.5,.2,paper);
      b.box(s*4.65,2,0,.21,5,9.4,paper);
      b.box(0,.39,s*4.4,10,.78,.2,wood);
      b.box(s*4.52,.39,0,.2,.78,9,wood);
      for(let k=-4;k<=4;k+=2){
        b.box(k,2.2,s*4.38,.16,4.43,.18,wood);
        b.box(s*4.4,2.2,k,.18,4.43,.18,wood);
        b.box(k,4.12,0,.22,.4,9,wood);
      }
      b.box(s*4.37,2.32,0,.1,2.4,3.4,0xffe7ab);
      for(let k=-5;k<=5;k++)b.box(s*4.27,2.3,k*.35,.13,2.6,.064,wood);
      for(let k=0;k<4;k++)b.box(s*4.29,1.2+k*.74,0,.14,.063,3.6,wood);
      b.box(s*3,1.43,-3.76,1.72,2.85,.9,wood);
      for(let k=0;k<4;k++){
        b.box(s*3,.49+k*.6,-3.25,1.8,.09,1,oak);
        for(let j=0;j<7;j++)b.box(s*3-.62+j*.2,.76+k*.6,-3.39,.16,.42,.44,[0x406162,0x803825,0xaf894c][j%3]);
      }
    }
    b.box(0,4.46,0,10,.21,10,wood);
    b.box(0,1.61,4.33,2.42,3.2,.2,0x8d3422);
    b.box(0,1.61,4.2,.11,3.2,.12,0xe5a142);
    b.box(0,.014,-.85,4.5,.02,4.5,0xa34a34);
    b.box(0,.83,-1.39,2.45,.16,1.42,oak);
    for(const x of [-1,1])for(const z of [-1,1])b.box(x,.41,-1.39+z*.5,.14,.82,.14,wood);
    b.ell(0,1.06,-1.4,.24,.23,.24,0x375551,12);
    b.box(0,2.42,-4.31,1.39,2.45,.18,0xf8dda9);
    for(const h of [1.17,3.67])b.box(0,h,-4.27,1.6,.12,.23,wood);
    b.cyl(0,3.27,0,.42,.42,.68,0xe54a1f,16);
    room.add(b.mesh(I.surface),new T.HemisphereLight(0xffefcc,0xb78873,1.49));
    const light=new T.PointLight(0xffce82,2.6,9);light.position.set(0,3.1,0);room.add(light);
    const scroll=E.texture(256,ctx=>{
      ctx.fillStyle='#fae3b9';ctx.fillRect(0,0,256,256);ctx.font='bold 88px KaiTi';ctx.fillStyle='#3b2d20';
      ctx.fillText('山',82,105);ctx.fillText('河',82,199);
    });
    const sheet=new T.Mesh(new T.PlaneGeometry(1.3,2.32),new T.MeshBasicMaterial({map:scroll}));
    sheet.position.set(0,2.42,-4.195);room.add(sheet);
    return room;
  }
  Object.assign(E,{citiesRenderer:cities,interior});
})(Ember,THREE,Isles);
