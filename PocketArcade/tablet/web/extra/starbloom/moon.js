'use strict';
Object.assign(SB,(()=>{
  const {T,V,TAU,group,Sculpt,R,glow,human,moonRabbit}=SB;
  const {sin,cos,PI,sqrt}=Math;
  const gold=0xe79937,lit=0xffdf8d,ivory=0xfbfff4,blue=0x28336d,lacquer=0xa12c44,rock=0x959dc9;
  const radius=27,ground=(x,z)=>sqrt(Math.max(0,radius**2-x*x-z*z))-radius;
  const pair=[-1,1];

  function palace(g){
    const b=new Sculpt();
    // The roof combines a swept hip surface and a row of arched tile ribs.
    function roof(y,width,depth,lift){
      const point=(t,u,v)=>{
        const r=1-t;
        return new V(u*width*(.355+.645*r),y+lift*t*t+.611*(u*v*r)**4,v*depth*(.025+.975*r));
      };
      b.patch(0x50a29d,blue,10,80,(t,a,i,j)=>{
        const k=j%20*.1-1;
        return j<20?point(t,k,-1):j<40?point(t,1,k):j<60?point(t,-k,1):point(t,-1,-k);
      });
      for(const s of pair){
        for(let side=0;side<2;side++){
          const edge=(t,k)=>side?point(t,s,k):point(t,k,s);
          const run=(f,n,r)=>Array.from({length:n+1},(_,i)=>[...f(i/n).toArray(),r]);
          const ribs=side?10:24;
          for(let i=0;i<=ribs;i++){
            const x=i*2/ribs-1,corn=i===0||i===ribs;
            b.line(corn?lit:0x2d667a,run(p=>edge(p,x),5,corn?.064:.024),8,5,corn?gold:0x284878);
          }
          b.line(gold,run(p=>edge(0,p*2-1),18,.071),26,6,lit);
        }
        for(const v of pair){
          const [x,h,z]=point(0,s,v).toArray();
          b.line(gold,[[x-s*.221,h-.166,z-v*.107,.061],[x,h,z,.091],[x+s*.171,h+.215,z+v*.092,.065],[x+s*.18,h+.435,z+v*.127,0]],9,6,lit);
          if(v>0){
            b.line(gold,[[x,h,z,.011],[x,h-.899,z,.012]],4,5)
             .oval(lacquer,[x,h-.472,z],[.151,.255,.151],null,9,0xffb345)
             .dot(lit,[x,h-.731,z],.046,6);
            g.add(glow(0xff823e,x,h-.47,z,1.66,.83));
          }
        }
        const x=width*.355;
        b.line(gold,[[0,y+lift,0,.089],[x*s,y+lift,0,.103],[(x+.201)*s,y+lift+.277,0,.062],[(x+.128)*s,y+lift+.442,0,0]],12,7,lit);
      }
      b.dot(lit,[0,y+lift+.145,0],.211);
    }
    function beam(x1,y1,z1,x2,y2,z2,size,color,finish){
      b.line(color,[[x1,y1,z1,size],[x2,y2,z2,size]],2,8,finish);
    }
    for(const s of pair){
      for(const x of [-3.36,-1.53,1.53,3.36]){
        beam(x,-.734,1.356*s,x,2.784,1.356*s,.145,lacquer,0xf39064);
        for(const y of [0,2.33,2.48])b.oval(gold,[x,y,s*1.356],[.205,.135,.205],null,8,lit);
      }
      for(const z of [-1.395,1.395]){
        beam(1.5*s,2.48,z,3.69*s,2.48,z,.191,lacquer);
        beam(1.5*s,.421,z,3.36*s,.421,z,.131,lacquer);
        for(let i=0;i<8;i++){
          const x=s*(1.73+.204*i);
          beam(x,.544,z,x,2.341,z,.043,gold,lit);
        }
        for(let i=0;i<3;i++)beam(1.5*s,.79+i*.648,z,3.36*s,.79+i*.648,z,.043,gold);
      }
      for(const x of [-1.82,0,1.82])beam(x,2.74,.74*s,x,4.185,.74*s,.131,lacquer,lit);
      beam(-3.62,2.656,1.36*s,3.62,2.656,1.36*s,.117,gold,lit);
      beam(-2.2,4.111,.74*s,2.2,4.111,.74*s,.127,gold,lit);
    }
    b.hoop(0x417988,[0,1.325,1.352],1.293,1.293,.143)
     .hoop(lit,[0,1.325,1.481],1.211,1.211,.036)
     .oval(rock,[0,-.41,0],[4.813,.553,2.566],null,32,ivory)
     .oval(blue,[0,-.65,0],[4.98,.412,2.768],null,32,0x839aca)
     .oval(0xcc512e,[0,3.471,-.866],[1.916,.903,.539],null,12,lit);
    for(let i=0;i<5;i++)b.oval(rock,[0,-i*.092,1.984+i*.237],[1.866,.146,.842],null,14,ivory);
    roof(2.718,4.466,2.178,1.103);
    roof(4.182,2.8,1.495,1.027);
    b.mesh(g);
    g.add(glow(0xffb74b,0,1.381,.575,5.15,.54));
  }
  function cassia(g,compact){
    const b=new Sculpt(),rng=R(1117),wood=0x613459;
    b.line(wood,[[0,-.562,0,.714],[0,.441,0,.413],[-.084,1.801,0,.361],[.256,2.868,-.241,.252],
      [.164,3.84,0,.141],[1.331,5.044,-.008,.062],[1.619,5.363,-.13,0]],19,10,0xa76a52);
    for(let i=0;i<6;i++){
      const x=cos(i*1.038),z=sin(i*1.038);
      b.line(wood,[[0,.842,0,.241],[.387*x,.229,.406*z,.177],[1.128*x,-.153,1.128*z,.011]],10,7);
    }
    for(let i=0;i<10;i++){
      const a=i*2.399,u=cos(a),v=sin(a),r=1.935+(i%4)*.276;
      const x=u*r,y=3.477+i*.214,z=v*r*.696;
      b.line(wood,[[0,1.576+i*.205,0,.154],[.482*x,2.31+i*.184,z*.5,.117],
        [x*.509,y-.514,z*.72,.071],[x,y,z,.028],[x*1.136,y+.404,z*1.115,0]],16,6,gold);
      for(let k=0;k<(compact?8:14);k++){
        const xx=x+(rng()-.5)*1.99,yy=y+(rng()-.4)*1.089,zz=z+(rng()-.5)*1.32;
        const p=[xx,yy,zz],s=rng()>.5?-1:1;
        b.line(0x91434d,[[x*.91,y-.177,z,.028],[xx,yy,zz,.011]],3,4,gold)
         .plume(0x147981,0xb1d84e,[[xx,yy,zz,.017],[xx+s*.177,yy+.135,zz+.121,.114],[xx+s*.41,yy+.39,zz+.16,0]],[0,1,0],.25,5);
        const color=[0xffb030,0xff8540,0xffdb5c,0xf99b2b][k%4];
        for(let j=0;j<4;j++){
          const a=PI*.5*j+.59*k;
          b.oval(color,[xx+.113*sin(a),yy+.113*cos(a),zz-.021],[.114,.148,.076],[0,0,-a],6,lit);
        }
        b.dot(ivory,p,.061,6);
        if(k===5)g.add(glow(lit,xx,yy,zz+.132,2,.47));
      }
    }
    b.mesh(g);
    const scar=group(g,[.276,1.506,.068]),c=new Sculpt();
    c.line(0xff9831,[[.012,-.117,-.311,0],[.016,.011,-.146,.049],[.018,0,.098,.051],[-.141,.062,.271,0]],11,5,lit);
    c.mesh(scar);
    const flash=glow(0xffb735,.096,.031,.196,1.86);scar.add(flash);
    const n=compact?30:64,petals=new T.InstancedMesh(new T.OctahedronGeometry(.052),
      new T.MeshBasicMaterial({color:0xffcf60,fog:false}),n);
    g.add(petals);petals.frustumCulled=false;
    const dummy=new T.Object3D();
    return t=>{
      const phase=t*.416%1;
      scar.scale.setScalar(phase<.385?.001:Math.max(.001,1-(phase-.385)*1.81));
      flash.material.opacity=.173+Math.max(0,1-Math.abs(phase-.406)*14);
      for(let i=0;i<n;i++){
        const f=(i*.619+t*.186)%1;
        dummy.position.set(1.94*cos(i*7.41)+.414*sin(t+i)+f,4.46-4.826*f+.167*cos(i),1.574*sin(i*5.5)+.513*cos(t*1.238+i));
        dummy.rotation.set(t*1.74+i,t*2.58-i,i);
        dummy.scale.set(.706,1.572,.345).multiplyScalar(sin(f*PI));dummy.updateMatrix();
        petals.setMatrixAt(i,dummy.matrix);
      }
      petals.instanceMatrix.needsUpdate=true;
    };
  }
  function moonCourt(compact){
    const g=group(),b=new Sculpt();
    const cast=[
      ['change',human('change'),.219,.128,1.72],
      ['wugang',human('wugang'),-3.14,-.01,1.54],
      ['rabbit',moonRabbit(),3.12,1.221,.937]
    ].map(([id,body,x,z,eye])=>{
      g.add(body.g);
      const y=ground(x,z);
      body.g.position.set(x,y,z);body.g.rotation.y=id==='rabbit'?-.43:id==='wugang'?-.142:0;
      return {id,body,eye,y};
    });
    const tree=group(g,[-5.026,ground(-5.026,.043),.043]),bloom=cassia(tree,compact);
    const hall=group(g,[1.29,ground(1.29,-5.855)+.35,-5.855]);
    hall.rotation.y=-.139;palace(hall);
    const rng=R(713);
    // A ring of small stones and impact ridges wraps the curved horizon.
    for(let i=0;i<(compact?57:116);i++){
      const r=6.423+rng()*17.126,a=rng()*TAU,x=cos(a)*r,z=sin(a)*r,y=ground(x,z);
      const k=.074+rng()**3*.774;
      if(z>2&&Math.abs(x)<6)continue;
      b.oval(0x606c9e,[x,y-.017,z],[k*1.394,.677*k,k],[.46*rng(),a,.49*rng()],7,0xc6c5e1);
    }
    b.mesh(g);
    // Small pools of light beneath each character give contact with the moon.
    for(const {body,y} of cast){
      const {x,z}=body.g.position;
      const glowPad=new T.Mesh(new T.CircleGeometry(1.15,32),new T.MeshBasicMaterial({
        map:SB.glint,color:0x24164a,transparent:true,opacity:.67,depthWrite:false,side:T.DoubleSide
      }));
      glowPad.position.set(x,y+.027,z);glowPad.quaternion.setFromUnitVectors(new V(0,0,1),new V(x,y+radius,z).normalize());
      g.add(glowPad);
    }
    const orbit=group(g,[.219,.139,.128]),a=new Sculpt();
    for(let i=0;i<12;i++){
      const t=i*TAU/12;
      a.plume(0x58bfe0,0xfad5ff,[[.624,0,0,.016],[.894,.044,.125,.091],[1.076,.181,.225,0]]
        .map(([x,y,z,r])=>[x*cos(t)-z*sin(t),y,x*sin(t)+z*cos(t),r]),[-sin(t),0,cos(t)],.16,6);
    }
    a.mesh(orbit);
    return {g,cast,tick(time,animal=time){
      bloom(time);
      for(const {id,body,y} of cast){
        body.tick(id==='rabbit'?animal:time);
        if(id==='change'){
          body.g.position.y=y+.238+.145*sin(time*1.34);
          body.g.rotation.y=.362*sin(time*.942);orbit.rotation.y=time*.369;
        }
      }
    }};
  }
  return {palace,moonCourt,moonRadius:radius};
})());
