/* Editable buildings retain their grid for saves and contact tests. While intact,
 * these structural groups use continuous surfaces in place of stair-step faces.
 * Editing one group exposes its original individual building elements again. */
(function () {
  'use strict';
  const MW=window.MW,T=THREE;
  const ring=(b,x,y,z,r,tube,c,scale=1)=>{
    const g=new T.TorusGeometry(r,tube,6,48).rotateX(-Math.PI/2);
    b.add(g,c,x,y,z,scale,1,1);
  };
  function roof(b,x,y,z,w,d,rise,c) {
    const swap=w<d, a=Math.max(w,d)*.5+.4, e=Math.min(w,d)*.5+.4;
    const peak=Math.max(.36,a-e*.86);
    const at=(i,u,t)=>{
      const v=1-t;
      const corners=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]];
      const dx=MW.lerp(corners[i][0],corners[i+1][0],u),dz=MW.lerp(corners[i][1],corners[i+1][1],u);
      const X=dx*(a*v+peak*t),Z=dz*v*e;
      const Y=y+.4+rise*(.63*t+.37*t*t)+Math.pow(Math.abs(dx*dz),5)*1.28*v*v;
      return [x+(swap?Z:X),Y,z+(swap?X:Z)];
    };
    for(let face=0;face<4;face++){
      const p=[],idx=[], N=face%2?12:20;
      for(let k=0;k<=6;k++) for(let j=0;j<=N;j++){
        p.push(...at(face,j/N,k/6));
        const h=k*(N+1)+j;
        if(j&&k)idx.push(h-N-2,h-1,h,h-N-2,h,h-N-1);
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geo.setIndex(swap?idx.reverse():idx);geo.computeVertexNormals();
      b.add(geo,c,0,0,0);
      for(let k=0;k<6;k++)b.line(0xf7bf53,at(face,0,k/6),at(face,0,(k+1)/6),.145,6);
      for(let k=0;k<10;k++)b.line(0x874120,at(face,k/10,0),at(face,(k+1)/10,0),.24,6);
      b.oval(0xffcb5c,...at(face,0,0),.22,.43,.22,8);
    }
    b.line(0xd48b21,at(0,0,1),at(0,1,1),.31);
    b.box(0x17515a,x,y+.08,z,w,.48,d);
    b.box(0x9e3419,x,y-.27,z,w-.35,.22,d-.35);
    for(let s of [-1,1]){
      const p=at(0,s>0?1:0,1);
      b.pillar(0xf8c256,...p,.25,.78,.55);
    }
  }

  function tower(b,x,y,z) {
    const white=0xfbf6ed,red=0xf25523,glass=0x2a4a62;
    const levels=MW.towerLevels;
    for(let j=1;j<levels.length;j++){
      const [y0,r0]=levels[j-1],[y1,r1]=levels[j];
      const col=y1<150 || Math.floor((y1-136)/22)%2===0?red:white;
      const r=y1>250?.4:y1<90?1.08:.72;
      for(let side=0;side<4;side++){
        const corner=(k,h,a)=>[x+(k%4===0||k%4===3?-a:a),y+h,z+(k%4<2?-a:a)];
        const a=corner(side,y0,r0),v=corner(side+1,y0,r0);
        const c=corner(side,y1,r1),d=corner(side+1,y1,r1);
        b.line(col,a,c,r);
        b.line(col,c,d,r*.71);
        if(y0>27){
          b.line(col,a,d,r*.52,6);
          b.line(col,v,c,r*.52,6);
        }else{
          const mid=corner(side,y0,r0-5);
          b.line(col,mid,c,r*.72);
        }
      }
    }
    for(const [h,r] of [[150,17],[250,7.6]]){
      b.box(red,x,y+h-4,z,r*2+1,2,r*2+1);
      b.box(glass,x,y+h,z,r*2,6,r*2);
      b.box(white,x,y+h+3,z,r*2+.6,1.3,r*2+.6);
      for(let k=-r;k<=r;k+=2)for(const sign of [-1,1]){
        b.box(white,x+k,y+h,z+sign*r,.19,6,.29);
        b.box(white,x+sign*r,y+h,z+k,.29,6,.19);
      }
    }
    for(let i=0;i<5;i++)b.pillar(i%2?white:red,x,y+293+8*i,z,.95-i*.17,8,.9);
  }
  MW.towerLevels=[[0,39],[14,32],[28,26],[44,21],[60,17],[76,14],[94,12],[112,10],[132,9],[150,8],[169,7],[190,6],[212,5],[231,4],[250,3.5],[266,2.6],[281,2],[293,1]];

  function monument(b,x,y,z){
    for(const [h,r,H,R,c] of [[0,8.382,46,7.68,0xd1c6af],[46,7.68,107.4,6.45,0xf6edd9],[153.4,6.45,15.894,0,0xece1cf]]){
      const g=new T.CylinderGeometry(R*Math.SQRT2,r*Math.SQRT2,H,4).rotateY(Math.PI/4);
      b.add(g,c,x,y+h+H/2,z);
    }
    for(const s of [-1,1])for(const k of [-1,1]){
      b.box(0x28323b,x+6.54*s,y+151,z+2*k,.2,1.5,.9);
      b.box(0x28323b,x+2*k,y+151,z+6.54*s,.9,1.5,.2);
    }
    ring(b,x,y+.06,z,24,.14,0xf6edd9);
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,px=x+Math.cos(a)*24,pz=z+Math.sin(a)*24;
      b.pillar(0xdfdfdb,px,y,pz,.09,7.5,.58,6);
      b.box(0xdd4934,px+1,y+6.9,pz,2,1,.06);
      b.box(0xecebea,px+1,y+6.9,pz,2,.32,.09);
      b.box(0x24427b,px+.36,y+7.15,pz,.72,.5,.12);
    }
  }

  function tree(b,x,y,z,h,r,c) {
    b.pillar(0x674730,x,y,z,.39,h-.3,.46,9);
    const random=MW.rng(x*313+z*937);
    for(let i=0;i<7;i++){
      const a=i*2.4, k=(i?1:0)*r*.66,dx=Math.cos(a)*k,dz=Math.sin(a)*k;
      const top=y+h-1+(i?random()*1.75:1.1);
      if(i%2)b.line(0x785437,[x,y+h*.48,z],[x+dx,top,z+dz],.13,6);
      const s=r*(.52+random()*.24);
      b.oval(MW.shade(c,(random()-.5)*.24),x+dx,top,z+dz,s,s*1.08,s*.92,9);
    }
  }
  function field(b,x,y,z,rx,rz) {
    // Elliptic athletics lanes laid on a level grass field.
    const g=new T.RingGeometry(.65,1,96).rotateX(-Math.PI/2);
    b.add(g,0xb94732,x,y+.024,z,rx,1,rz);
    for(let i=0;i<6;i++)ring(b,x,y+.04,z,rz*(.65+.07*i),.038,0xfff2dc,rx/rz);
    b.box(0xfffadc,x,y+.03,z,.08,.025,rz);
    ring(b,x,y+.055,z,2.5,.04,0xfffadc);
  }
  function skylight(b,x,y,z) {
    b.pillar(0xdddbb9,x,y,z,8.55,1.4,1,8);
    b.pillar(0x477491,x,y+1.4,z,8.15,2.4,.92,8);
    b.oval(0x8dbbcb,x,y+3.7,z,7.75,2.2,7.75,32);
    for(let k=0;k<8;k++){
      const angle=k*Math.PI/4;
      b.pillar(0xffecd0,x+Math.cos(angle)*8,y+.5,z+Math.sin(angle)*8,.3,3.4);
    }
    ring(b,x,y+3.65,z,7.82,.25,0xf1e5ca);
  }

  function gateTrim(b,x,y,z,w,d,h){
    const jade=0x275557,gold=0xf0b54d,stone=0xdbc5a5,red=0xa33322;
    const openings=w>30?[[-10,2.5,3],[0,3.5,3.5],[10,2.5,3]]:[[0,3.5,3.5]];
    for(const side of [-1,1]){
      const wall=z+side*d*.5;
      for(const [cx,r,head] of openings){
        const centre=x+cx;
        for(const s of [-1,1]){
          b.box(stone,centre+s*(r+.24),y+head*.5,wall,.48,head,.3);
          b.box(0x9f8261,centre+s*(r+.24),y+.32,wall,.69,.64,.57);
        }
        const g=new T.TorusGeometry(r+.23,.27,7,20,Math.PI);
        b.add(g,stone,centre,y+head,wall);
      }
      b.box(jade,x,y+h+.72,wall,w+.66,.67,.88);
      b.box(gold,x,y+h+.25,wall,w+.4,.2,.42);
      b.box(stone,x,y+7.57,wall,w+.4,.38,.54);
      if(h<10)continue;
      b.box(0x4d2420,x,y+(h+8)/2,wall,w-.4,h-8,.14);
      const n=2*Math.ceil(w/6);
      for(let k=0;k<=n;k++){
        const xx=x+(k/n-.5)*(w-.9);
        b.pillar(red,xx,y+7.75,wall+side*.24,.26,h-7.5);
        b.pillar(gold,xx,y+h-.38,wall+side*.24,.33,.21);
        if(k===n)continue;
        const mid=xx+.5*(w-.9)/n;
        b.box(jade,mid,y+h-1.24,wall+side*.12,1.94,1.63,.14);
        for(const j of [-1,0,1])b.box(0xc37c43,mid+j*.48,y+h-1.24,wall+side*.2,.075,1.72,.07);
        if(k%2===0||k===n-1){
          b.oval(0xf24621,mid,y+h-1,wall+side*.78,.47,.63,.47);
          b.pillar(gold,mid,y+h-1.88,wall+side*.78,.105,.37);
        }
      }
    }
  }

  function miniature(b,x,y,z){
    const m=new MW.Batch();
    tower(m,0,0,0);
    const base=b.p.length/3;
    for(let i=0;i<m.p.length;i+=3){
      b.p.push(x+m.p[i]*.12,y+m.p[i+1]*.12,z+m.p[i+2]*.12);
      b.n.push(m.n[i],m.n[i+1],m.n[i+2]);
      b.c.push(m.c[i],m.c[i+1],m.c[i+2]);
    }
    for(const j of m.idx)b.idx.push(base+j);

  }
  function palm(b,x,y,z,h){
    b.pillar(0x815737,x,y,z,.3,h,.54);
    for(let i=0;i<10;i++){
      const a=2.4*i, dx=Math.sin(a),dz=Math.cos(a),tip=y+h+(i%2?.55:-.49);
      const p=[x+1.13*dx,y+h+.74,z+1.13*dz];
      b.line(0x437533,[x,y+h,z],p,.16);
      b.line(i%2?0x84a938:0x478442,p,[x+2.34*dx,tip,z+2.34*dz],.23);
    }
  }

  // Average heights at shared corners. Leave flat cells under the streets and
  // descend below sea level along exposed edges to close the shoreline.
  function shore(b){
    const world=b.world,columns=new Map(),vertices=new Map();
    for(const cell of world.blocks.values()){
      if(world.details[cell.detail-1]?.[0]!=='shore')continue;
      const key=cell.x+','+cell.z;
      if(!columns.has(key)||columns.get(key).y<cell.y)columns.set(key,cell);
    }
    const col=new T.Color(),total=new T.Color();
    function corner(x,z){
      const key=x+','+z;
      if(vertices.has(key))return vertices.get(key);
      let y=0,n=0;
      total.setRGB(0,0,0);
      for(let i=-1;i<=0;i++)for(let j=-1;j<=0;j++){
        const p=columns.get((x+i)+','+(z+j));
        if(!p)continue;
        const above=world.getBlock(p.x,p.y+1,p.z);
        y+=p.y+(above && !above.detail?1.96:1);
        total.add(col.setHex(p.c));n++;
      }
      const k=b.p.length/3;
      b.p.push(x,n<4?world.meta.waterLevel-.7:y/n,z);
      b.c.push(total.r/n,total.g/n,total.b/n);
      b.n.push(0,1,0);vertices.set(key,k);
      return k;
    }
    for(const {x,z} of columns.values()){
      const a=corner(x,z),c=corner(x,z+1),d=corner(x+1,z),e=corner(x+1,z+1);
      b.idx.push(a,c,d,d,c,e);
    }
  }

  const renderers={roof,tree,field,tower,monument,skylight,palm,shore,gateTrim,miniature};
  MW.Landmarks={
    valid(s) {
      return Array.isArray(s)&&Object.hasOwn(renderers,s[0])&&s.length===renderers[s[0]].length&&
        s.slice(1).every(Number.isFinite)&&s.slice(4,s[0]==='tree'?6:7).every(n=>n>0&&n<=180);
    },
    rebuild(world) {
      if(world.detailMesh){
        world.group.remove(world.detailMesh);
        world.detailMesh.geometry.dispose();world.detailMesh.material.dispose();
        world.detailMesh=null;
      }
      if(!world.details.length)return;
      const batch=new MW.Batch();
      let land=false;
      for(const s of world.details)if(s){
        if(s[0]==='shore'){land=true;continue;}
        renderers[s[0]](batch,...s.slice(1));
      }
      if(land){batch.world=world;shore(batch);}
      const mesh=batch.build(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
      if(land)mesh.geometry.computeVertexNormals();
      mesh.castShadow=mesh.receiveShadow=true;
      world.detailMesh=mesh;world.group.add(mesh);
    }
  };
})();
