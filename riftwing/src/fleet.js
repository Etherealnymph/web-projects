// Mesh kit shared by the orbital docks, enemy ships and the cockpit.
(function(root){
  'use strict';
  const T=THREE,{random,V}=RW,PI=Math.PI;
  const armor=0x536782,metal=0x28374c,dark=0x101926,silver=0x9caabc,white=0xe1e5e8;
  const crimson=0xa61e31,ember=0xf43a18,hot=0xff3a19,fire=0xffad6f,ice=0x45e7ff;
  const cube=new T.BoxGeometry(1,1,1).toNonIndexed();
  class Kit {
    constructor(){
      this.data=[{pos:[],color:[]},{pos:[],color:[]}];
      this.obj=new T.Object3D();this.vector=V();
    }
    emit(x,y,z,c,lit){
      const bucket=this.data[lit?1:0];
      bucket.pos.push(x,y,z);bucket.color.push(c.r,c.g,c.b);
    }
    geo(geo,col,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,lit=false){
      const c=new T.Color(col),o=this.obj,v=this.vector;
      o.position.set(x,y,z);o.scale.set(sx,sy,sz);
      if(rx?.isQuaternion)o.quaternion.copy(rx);else o.rotation.set(rx,ry,rz,'YXZ');
      o.updateMatrix();
      const pos=geo.attributes.position,idx=geo.index;
      for(let i=0;i<(idx?idx.count:pos.count);i++){
        v.fromBufferAttribute(pos,idx?idx.getX(i):i).applyMatrix4(o.matrix);this.emit(v.x,v.y,v.z,c,lit);
      }
    }
    box(col,x,y,z,w,h,d,rx=0,ry=0,rz=0,lit=false){
      this.geo(cube,col,x,y,z,w,h,d,rx,ry,rz,lit);
    }
    lamp(col,x,y,z,w,h,d,rx=0,ry=0,rz=0){this.box(col,x,y,z,w,h,d,rx,ry,rz,true);}
    tube(col,a,b,r,rb=r,seg=10,lit=false){
      const va=V(...a),vb=V(...b),mid=va.clone().lerp(vb,.5),dir=vb.sub(va);
      const g=new T.CylinderGeometry(rb,r,dir.length(),seg);
      const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize());
      this.geo(g,col,mid.x,mid.y,mid.z,1,1,1,q,0,0,lit);
      g.dispose();
    }
    plate(col,points,thickness,lit=false){
      const c=new T.Color(col);
      const top=points.map(([x,y,z])=>[x,y+thickness*.5,z]);
      const base=points.map(([x,y,z])=>[x,y-thickness*.5,z]);
      const tri=(a,b,d)=>{for(const p of [a,b,d])this.emit(...p,c,lit);};
      for(let i=1;i<top.length-1;i++){
        tri(top[0],top[i],top[i+1]);tri(base[0],base[i+1],base[i]);
      }
      for(let i=0;i<top.length;i++){
        const j=(i+1)%top.length;
        tri(top[i],base[i],base[j]);tri(top[i],base[j],top[j]);
      }
    }
    build(){
      const group=new T.Group();
      this.data.forEach(({pos,color},i)=>{
        if(!pos.length)return;
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
        g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.computeVertexNormals();
        const props={vertexColors:true,side:T.DoubleSide};
        const mat=i?new T.MeshBasicMaterial({...props,fog:false,toneMapped:false}):
          new T.MeshStandardMaterial({...props,metalness:.48,roughness:.44,flatShading:true});
        group.add(new T.Mesh(g,mat));
      });
      group.userData.kit=true;
      return group;
    }
  }
  function fighter(kind){
    const k=new Kit(),ace=kind==='ace',heavy=kind==='heavy';
    const alloy=ace?0x796995:armor,trim=ace?0x914cc8:crimson;
    const span=heavy?12:ace?9.6:8.3;
    k.tube(metal,[0,0,-5.4],[0,0,3.2],1.15,1.34,8);
    k.tube(dark,[0,0,-4.25],[0,0,-5.9],1.47,1.18,10);
    k.tube(ember,[0,0,-5.91],[0,0,-6],.92,.92,10,true);
    k.tube(fire,[0,0,-6],[0,0,-6.4],.64,.41,10,true);
    k.tube(alloy,[0,0,1],[0,-.25,5.3],1.67,.32,6);
    k.tube(dark,[0,.65,0],[0,.42,4.35],1.24,.47,7);
    k.lamp(hot,0,.57,4.35,.99,.34,.16);
    k.lamp(0xffedab,0,.58,4.45,.62,.13,.04);
    for(const s of [-1,1]){
      const f=(x,y,z)=>[s*x,y,z];
      k.plate(alloy,[f(1,0,2.5),f(3,.3,1.8),f(span,ace?-2:.72,-4),f(span*.73,.3,-5.35),f(.75,.18,-2.4)],.56);
      k.plate(trim,[f(2,.49,1.38),f(3,.64,1.9),f(span,ace?-1.71:1.01,-3.88),f(4,.57,-2.1)],.13);
      k.plate(metal,[f(.8,-.54,1.6),f(3,-.9,.15),f(span*.78,-2.65,-3.4),f(4,-1.5,-3)],.34);
      k.plate(0xc3ccd1,[f(.69,.48,2.46),f(1.91,.48,1.3),f(3.1,.53,-3.66),f(.86,1.16,-3.82)],.25);
      k.plate(crimson,[f(1.52,.7,1.46),f(1.96,.67,1.3),f(2.73,.88,-2.37),f(2.13,.97,-2)],.076);
      k.box(0x1b2537,s*2.91,-.22,0,1.49,1.42,6.56,.08,0,s*.16);
      k.box(alloy,s*3.01,.22,-1.04,1.49,.64,4.83,.11,0,s*.14);
      k.tube(0x11121b,f(2.94,-.38,1.8),f(2.94,-.38,4.03),.53,.42);
      k.tube(hot,f(2.94,-.38,4),f(2.94,-.38,4.28),.37,.29,8,true);
      k.tube(0x56667a,f(2.95,-.24,-3),f(2.95,-.24,-4.5),.79,.59);
      k.tube(0xff6243,f(2.95,-.24,-4.5),f(2.95,-.24,-4.78),.5,.45,8,true);
      k.box(trim,s*3.73,1.35,-3.13,.31,ace?4.09:2.9,1.87,-.48,0,-s*.48);
      k.lamp(ace?0xeb74ff:hot,s*4.18,2.27,-3.03,.165,1.48,.14,-.48,0,-s*.48);
      k.lamp(hot,s*4.93,-.06,-.03,3.55,.17,.13,0,s*.704,s*(ace?-.31:.05));
      k.lamp(hot,s*4.1,-1.24,-.64,3.44,.19,.15,0,s*.65,-s*.33);
      if(heavy){
        for(const y of [-.9,.82]){
          k.tube(metal,f(6.7,y,-6.2),f(6.7,y,2.1),1.52,1.32,8);
          k.tube(0xce612b,f(6.7,y,1.8),f(6.7,y,3.23),1.36,.99,8);
          k.tube(dark,f(6.7,y,3.24),f(6.7,y,3.52),.95,.96,8);
          k.tube(fire,f(6.7,y,3.54),f(6.7,y,3.62),.57,.59,8,true);
        }
        k.box(armor,s*6.53,2.05,-2,4,.68,6.34);
        k.lamp(hot,s*6.5,2.21,1.21,3.71,.19,.16);
        k.box(0xbb4427,s*8.63,-1.43,-1.37,.76,6,3,-.32,0,s*.38);
      }
    }
    return k.build();
  }

  function capital(){
    const k=new Kit(),rng=random(8897);
    const colors=[0x30394d,0x252d42,0x47546a,0x181f35,0x242739];
    const pick=()=>colors[Math.floor(rng()*colors.length)];
    k.box(metal,0,0,-18,198,17,44);
    k.box(dark,0,0,4,188,8,14);
    k.box(armor,0,10,-20,126,6,38);
    for(const s of [-1,1]){
      const f=(x,y,z)=>[s*x,y,z];
      for(const y of [-1,1]){
        k.plate(armor,[f(6,11*y,31),f(40,8*y,26),f(133,5*y,-1),f(93,10*y,-52),f(3,14*y,-49)],4);
        k.plate(metal,[f(68,9*y,11),f(148,15*y,19),f(122,8*y,-47),f(62,7*y,-52)],4.3);
        k.plate(0xa2a6b4,[f(112,13*y,16),f(148,16*y,19),f(137,15*y,2),f(113,13*y,-3)],2.27);
        k.plate(crimson,[f(108,14*y,16),f(118,14.5*y,17),f(100,12*y,-25),f(92,12*y,-25)],1.4);
        k.plate(metal,[f(13,13*y,27),f(17,13*y,66),f(43,9*y,32),f(57,9*y,3)],4);
        k.plate(armor,[f(20,15*y,54),f(28,14*y,48),f(43,12*y,21),f(25,15*y,12)],3);
        k.plate(crimson,[f(14,15*y,40),f(18,15*y,62),f(25,15*y,49),f(21,15*y,38)],1.1);
        k.box(silver,s*31,y*12.8,34,2.3,2,15,0,-s*.46);
        k.lamp(hot,s*18.1,y*11.8,47,1.2,1,29,0,-s*.08);
        k.box(0x798497,s*102,9*y,9,18,5,11,.1,0,0);
        k.box(crimson,s*134,11*y,-9,3.1,17,18,.4,0,-s*.45);
        for(let i=0;i<48;i++){
          const x=11+rng()*106,z=rng()*35-35,w=2+rng()*11;
          k.box(pick(),s*x,(13.7-x*.035)*y,z,w,1+rng()*4,2+rng()*13);
        }
      }
      for(let i=0;i<95;i++){
        const x=10+rng()*111;
        k.box(pick(),s*x,(rng()-.5)*12,13+rng()*4,2+rng()*5,rng()*3+1,rng()*5+2);
      }
      for(let i=0;i<28;i++)k.lamp(i%4===0?fire:hot,s*(22+i*3.41),-.4,21,2.8,.65,.45);
      for(let i=0;i<7;i++)k.box(armor,s*(36+i*4.33),2,20,2,9,2,0,0,s*.19);
      k.tube(0x25314a,f(73,0,-54),f(73,0,12),14,14,12);
      k.tube(0x6d6776,f(73,0,12),f(73,0,14),13,12.6,12);
      for(let i=0;i<4;i++){
        const x=18+i*22;
        k.tube(metal,f(x,.05,-44),f(x,.05,-66),10,8,10);
        k.tube(ember,f(x,.05,-66),f(x,.05,-67),7,7.5,10,true);
      }
      k.box(metal,s*12,23,-13,9,32,26,.22,0,s*.28);
      k.box(0x667589,s*20,24,-25,3.1,27,16,-.13,0,s*.18);
      k.box(metal,s*17,45,-15,1,29,1);
      k.lamp(hot,s*17,59.7,-15,1.25,1.4,1.25);
    }
    k.box(dark,0,33,-14,31,12,22);
    k.box(armor,0,40,-13,23,4,19);
    k.box(0x546073,0,44,-12,32,4.42,13);
    k.lamp(hot,0,43.7,-5,28,1,1);
    k.tube(metal,[0,-1,-20],[0,-1,23],24,23,18);
    k.tube(dark,[0,-1,23],[0,-1,29],25,21,18);
    return k.build();
  }
  function weakPoint(core){
    const k=new Kit(),r=core?18:9.5;
    k.tube(armor,[0,0,-r*.4],[0,0,0],r*1.39,r*1.28,12);
    k.tube(dark,[0,0,0],[0,0,.17*r],r*1.23,r*1.18,12);
    k.tube(hot,[0,0,.17*r],[0,0,.22*r],r*.96,r*.92,12,true);
    k.tube(crimson,[0,0,.22*r],[0,0,.39*r],r*.81,r*.72,12);
    k.tube(fire,[0,0,.39*r],[0,0,.53*r],r*.53,r*.32,8,true);
    for(let i=0;i<8;i++){
      const a=TAU*i/8;
      k.box(metal,Math.cos(a)*r,Math.sin(a)*r,.23*r,.63*r,.19*r,.36*r,0,0,a);
    }
    return k.build();
  }
  const TAU=2*PI;
  function ringDock(){
    const g=new T.Group(),r=245;
    const k=new Kit(),rng=random(917);
    for(let i=0;i<60;i++){
      const a=i*TAU/60,x=Math.sin(a),y=Math.cos(a);
      k.box(i%5===0?silver:armor,x*r,y*r,0,26.1,13,24,0,0,-a);
      k.box(metal,x*(r+11),y*(r+11),0,26.68,9,14,0,0,-a);
      k.lamp(ice,x*(r-5),y*(r-5),12.6,24,1.47,2.3,0,0,-a);
      k.box(dark,x*(r+2),y*(r+2),13.3,18,4.1,2,0,0,-a);
      k.lamp(0xb3f5ff,x*(r+2),y*(r+2),14.6,16,1.2,.7,0,0,-a);
      if(i%5===0){
        k.box(white,x*(r+11),y*(r+11),2,22,47,20,0,0,-a);
        k.box(0x2b5265,x*(r+9),y*(r+9),14,14,36,8,0,0,-a);
        k.lamp(ice,x*(r+19),y*(r+19),19,8,5,3,0,0,-a);
      }
      if(i%15===0){
        k.box(metal,x*148,y*148,-6,12,161,11,0,0,-a);
        k.lamp(0x78ceee,x*148,y*148,1,1.5,156,1,0,0,-a);
        k.box(armor,x*120,y*120,1,20,60,17,0,0,-a);
      }
    }
    k.tube(dark,[0,0,-167],[0,0,123],53,59,12);
    for(const z of [-126,-91,38,77,102]){
      k.tube(silver,[0,0,z],[0,0,z+11],72,72,14);
      k.tube(ice,[0,0,z+12],[0,0,z+13],66,66,14,true);
    }
    for(let i=0;i<64;i++){
      const a=i*TAU/64,x=Math.sin(a),y=Math.cos(a);
      k.box(armor,x*58,y*58,26,7,rng()*13+4,rng()*122+14,0,0,-a);
    }
    k.tube(metal,[0,0,123],[0,0,148],64,46,12);
    k.tube(ice,[0,0,148],[0,0,149],38,38,12,true);
    k.tube(dark,[0,0,150],[0,0,188],33,23,12);
    g.add(k.build());return g;
  }
  root.Fleet={Kit,fighter,capital,weakPoint,ringDock,colors:{armor,metal,dark,silver,white,ice}};
})(globalThis);
