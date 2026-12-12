(function(I,G){
  'use strict';
  const {PI,sin,cos}=Math, V=G.Vector3,half=PI*.5;
  const paint={olive:0x636d56,green:0x455443,sand:0xc4b490,trim:0xa5b39e,white:0xededdb,
    rubber:0x222a30,glass:0x183f50,steel:0x636f76,hub:0x46525a,yellow:0xffb838,red:0xcc4634,blue:0x259bf2};
  const {olive,green,sand,trim,white,rubber,glass,steel,hub,yellow,red,blue}=paint;
  class Batch {
    constructor(){this.p=[];this.n=[];this.c=[];this.idx=[];}
    add(geo,color,x,y,z,rx=0,ry=0,rz=0){
      const start=this.p.length/3;
      if(rx)geo.rotateX(rx);if(ry)geo.rotateY(ry);if(rz)geo.rotateZ(rz);
      const {position:p,normal:n}=geo.attributes,c=new G.Color(color);
      for(let i=0;i<p.count;i++){
        this.p.push(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);
        this.n.push(n.getX(i),n.getY(i),n.getZ(i));this.c.push(c.r,c.g,c.b);
      }
      const indices=geo.index;
      if(indices)for(let i=0;i<indices.count;i++)this.idx.push(indices.getX(i)+start);
      else for(let i=0;i<p.count;i++)this.idx.push(i+start);
      geo.dispose();
    }
    box(x,y,z,w,h,d,c,rx,ry,rz){
      const radius=Math.min(w,h,d)*.18;
      const round=this.round&&radius>.07;
      const geo=round?new G.BoxGeometry(w,h,d,3,3,3):new G.BoxGeometry(w,h,d);
      if(round){
        const p=geo.attributes.position,n=geo.attributes.normal;
        const r=Math.min(radius,.195);
        for(let i=0;i<p.count;i++){
          const a=p.getX(i),b=p.getY(i),l=p.getZ(i);
          const x=Math.sign(a)*(w*.5-r),y=Math.sign(b)*(h*.5-r),z=Math.sign(l)*(d*.5-r);
          const dir=new V(Math.abs(a)>w*.4?Math.sign(x):0,Math.abs(b)>h*.4?Math.sign(y):0,Math.abs(l)>d*.4?Math.sign(z):0).normalize();
          p.setXYZ(i,x+dir.x*r,y+dir.y*r,z+dir.z*r);
          n.setXYZ(i,dir.x,dir.y,dir.z);
        }
      }
      this.add(geo,c,x,y,z,rx,ry,rz);
    }
    cyl(x,y,z,a,b,h,c,n=16,rx,ry,rz){this.add(new G.CylinderGeometry(a,b,h,n),c,x,y,z,rx,ry,rz);}
    ell(x,y,z,w,h,l,c,n=16){this.add(new G.SphereGeometry(1,n,Math.ceil(n*.66)).scale(w,h,l),c,x,y,z);}
    line(x,y,z,X,Y,Z,r,c,s=7){
      const dir=new V(X-x,Y-y,Z-z);
      const geo=new G.CylinderGeometry(r,r,dir.length(),s);
      geo.applyQuaternion(new G.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()));
      this.add(geo,c,(x+X)*.5,(y+Y)*.5,(z+Z)*.5);
    }
    // Expose named subassemblies to the offline asset exporter without splitting runtime draws.
    part(key){
      if(!I.capture)return;
      const o=this.cursor||[0,0],chunk=new Batch();
      chunk.p=this.p.slice(o[0]);chunk.n=this.n.slice(o[0]);chunk.c=this.c.slice(o[0]);
      chunk.idx=this.idx.slice(o[1]).map(i=>i-o[0]/3);
      this.cursor=[this.p.length,this.idx.length];
      if(key)I.capture(key,chunk.mesh(surface));
    }
    geo(){
      const g=new G.BufferGeometry();
      for(const [k,a] of [['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(k,new G.Float32BufferAttribute(a,3));
      g.setIndex(this.idx);g.computeBoundingSphere();return g;
    }
    mesh(material){const o=new G.Mesh(this.geo(),material);o.castShadow=o.receiveShadow=true;return o;}
  }
  const surface=new G.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.14});
  function rotor(root,x,y,z,r,blades,c){
    const b=new Batch();
    b.cyl(0,.06,0,r*.118,r*.15,.25,c,12);
    for(let j=0;j<blades;j++){
      const a=2*PI*j/blades;
      b.box(sin(a)*r*.53,0,cos(a)*r*.53,r*.097,.046,r*.9,rubber,0,a);
      b.box(sin(a)*r*.94,.01,cos(a)*r*.94,r*.102,.062,r*.086,yellow,0,a);
    }
    const o=b.mesh(surface);o.position.set(x,y,z);o.userData.rotor=true;root.add(o);
  }
  function mark(b,x,y,z,w,c){
    b.box(x,y,z,w*.8,.055,w*.26,c);b.box(x,y+.01,z,w*.26,.055,w*.8,c);
  }
  function crate(b,x,y,z,w,c=green){
    b.box(x,y+w*.38,z,w,w*.76,w*.84,c);
    for(let d of [-1,1])b.box(x+d*w*.28,y+w*.39,z,w*.083,w*.79,w*.87,sand);
    b.box(x,y+w*.38,z,w*1.02,w*.062,w*.87,hub);
  }
  function land(b,key,t,single=false){
    if(key==='walker'||key==='dogs'){
      const dog=key==='dogs';
      for(let k=0;k<(dog&&!single?3:1);k++){
        const x=dog&&!single?(k-1)*2:0,z=dog&&!single?(k===1?-1.14:.89):0,h=dog?1.33:2.51;
        for(let d of [-1,1])for(const side of dog?[-1,1]:[1]){
          const a=x+d*(dog?.49:1),l=z+(dog?side*.71:0);
          b.line(a,h,l,a,.53*h,l-.38,dog?.14:.33,green);
          b.cyl(a,.53*h,l-.38,dog?.2:.427,dog?.2:.427,dog?.34:.77,steel,12,0,0,half);
          b.line(a,.53*h,l-.38,a,.14,l+.13,dog?.13:.29,olive);
          b.box(a,.167,l,dog?.37:1.05,.32,dog?.55:1.54,rubber);
          b.box(a,h,l,dog?.22:.55,.34,.67,t);
        }
        b.box(x,h,z,dog?.99:2.65,dog?.68:1.8,dog?2.13:2.77,olive);
        b.box(x,h+.075,z-(dog?1.13:1.44),dog?.87:1.9,dog?.41:.82,.27,glass);
        b.box(x,h+.13,z-(dog?1.28:1.6),dog?.48:1.3,.12,.073,0x81ecff);
        b.box(x,h+(dog?.36:.96),z,dog?.43:1.26,.13,dog?1.62:2.45,t);
        if(!dog)b.cyl(x,h+1.25,z,.77,.96,.47,green);
      }
      return;
    }
    const track=['crawler','rover'].includes(key), heavy=['carrier','crawler'].includes(key);
    const ww=heavy?3.93:key==='rover'?2.7:3.17;
    const l=heavy?7.23:key==='jeep'?5.68:key==='rover'?4.51:6.53;
    const wheels=track?6:heavy?4:key==='jeep'?2:3;
    b.box(0,.88,0,ww*.91,.93,l*.95,hub);
    b.box(0,1.46,.01,ww,.98,l,green);
    b.box(0,1.922,-l*.35,ww*.994,.52,l*.31,olive,-.23);
    for(let d of [-1,1]){
      const x=d*ww*.48;
      if(track)b.box(x,.718,0,1,1.31,l,rubber);
      for(let i=0;i<wheels;i++){
        const z=(i/(wheels-1)-.5)*(l-1.49);
        b.cyl(x,.74,z,.765,.765,track?1.05:.78,rubber,16,0,0,half);
        b.cyl(x+d*(track?.55:.407),.74,z,.466,.466,.117,olive,12,0,0,half);
        b.cyl(x+d*(track?.625:.49),.74,z,.196,.196,.093,steel,12,0,0,half);
      }
      b.box(x,1.618,0,.849,.212,l*1.014,olive);
      b.box(x,1.696,.1,.89,.213,.91,t);
      b.box(d*.368*ww,1.494,-l*.51,.52,.232,.145,0xffdf94);
      b.box(d*.369*ww,1.352,l*.5,.46,.23,.12,red);
    }
    b.box(0,1.34,-l*.53,ww*.84,.34,.34,steel);
    if(key==='rover'){
      b.cyl(0,2.19,.15,.83,.95,.61,olive);
      b.box(0,2.56,.05,1.41,.45,1.34,t);b.box(0,2.67,-.669,1.26,.28,.13,glass);
      return;
    }
    const roof=heavy?2.58:3.04;
    b.box(0,2.17,-l*.19,ww*.902,roof-2+.51,l*.409,olive);
    b.box(0,roof-.423,-l*.396,ww*.768,heavy?.31:.735,.19,glass,-.14);
    b.box(0,roof-.46,-l*.401,.101,.811,.259,green);
    b.box(0,roof,-l*.19,ww*.983,.19,l*.44,trim);
    b.box(0,roof+.12,-l*.17,ww*.95,.068,.61,t);
    for(let d of [-1,1])b.box(ww*.453*d,roof-.435,-l*.231,.16,.61,1.38,glass);
    if(heavy){
      if(track){
        for(let i=0;i<5;i++)for(const d of [-1,1])b.box(ww*.533*d,1.464,(i-2)*1.322,.407,1.168,1.23,i===1?t:green);
        b.box(0,2.653,-1.586,ww*.76,.326,1.603,green);
        b.box(0,2.865,-1.561,ww*.557,.211,.497,glass);
      }
      b.box(0,2.01,l*.232,ww*.93,.92,l*.449,olive);
      b.cyl(0,2.61,.88,.842,.98,.41,green,12);
      b.cyl(0,2.84,.88,.692,.692,.094,t,14);
      for(let i=0;i<5;i++)b.box(0,2.53,2.05+.21*i,2.48,.082,.11,hub);
    }else if(key==='medic'){
      b.box(0,2.31,l*.227,ww*.97,1.866,l*.459,white);mark(b,0,3.271,l*.228,2.14,red);
      for(let d of [-1,1]){
        b.box(ww*.489*d,2.51,1.45,.06,1.17,.387,red);b.box(ww*.489*d,2.51,1.45,.062,.391,1.17,red);
      }
    }else if(key==='command'){
      b.box(0,2.43,l*.22,ww*.96,1.524,l*.426,olive);
      b.cyl(0,3.695,1.2,.12,.17,2,hub);
      b.ell(0,4.416,1.2,1.082,.64,1.082,white);
      for(let d of [-1,1])b.line(d,2.8,2.35,d,5.29,2.615,.045,rubber);
    }else if(key==='crane'){
      b.cyl(0,2.113,1.886,.946,1,.601,yellow);
      b.box(0,3.41,.55,.619,.613,4.399,yellow,.49);
      b.line(0,4.416,-1.31,0,3.257,-1.31,.048,rubber);
    }else crate(b,0,1.934,1.32,1.65,green);
  }
  function air(b,key,t,root,single=false){
    if(['swarm','hex'].includes(key)){
      const many=key==='swarm';
      for(let i=0;i<(many&&!single?3:1);i++){
        const x=many&&!single?(i-1)*3.03:0,z=many&&!single?(i===1?-1.86:1.1):0,n=many?4:6,r=many?1.19:2.64;
        b.ell(x,0,z,r*.53,r*.36,r*.712,green);
        b.box(x,.25,z,r*.55,.213,r*.89,t);
        if(!many)crate(b,0,-2.11,0,1.737,yellow);
        for(let j=0;j<n;j++){
          const a=2*PI*j/n+PI/n,X=x+r*sin(a),Z=z+r*cos(a);
          b.line(x,0,z,X,.175,Z,.106,steel);
          rotor(root,X,.367,Z,many?.762:1.196,3,t);
        }
      }return;
    }
    if(key==='blimp'){
      b.ell(0,1,0,2.06,2.13,5.44,trim,24);b.ell(0,1,0,2.126,2.189,1.67,t,20);
      b.box(0,-1.38,.16,1.55,.981,3.51,green);
      b.box(0,1.17,4.467,5.103,.187,1.61,olive);
      b.box(0,1.17,4.467,.187,5.23,1.52,t);return;
    }
    if(['wing','uav'].includes(key)){
      const drone=key==='uav';
      b.ell(0,.15,-.24,drone?.71:1.246,drone?.531:1.21,4.403,trim,20);
      b.ell(0,.61,-2.417,.718,.581,1.286,glass);
      for(const d of [-1,1]){
        b.box(3.34*d,.158,.159,7.85,.334,drone?2.26:2.75,olive,0,-d*(drone?.513:.249));
        b.box(d*6.54,.242,drone?1.96:.95,.812,.384,2.006,t,0,-d*.32);
        b.cyl(d*2.387,-.289,.132,.528,.491,2.69,hub,14,half);
        b.box(d*.811,1.025,3.245,.225,2.44,1.73,t,-.42,0,-d*.307);
      }
      b.box(0,.11,3.42,4.999,.164,1.41,trim);return;
    }
    const tandem=key==='chinook',tilt=key==='tilt',med=key==='medheli',body=med?white:olive;
    b.ell(0,.016,-.44,1.42,1.394,tandem?4.364:3.271,body,22);
    b.ell(0,.239,tandem?-3.1:-2.179,1.268,1.073,1.57,glass,20);
    b.box(0,1.141,-2.18,.112,.24,2.46,olive,.295);
    b.box(0,.094,-.34,2.879,2.021,3.979,body);
    for(let d of [-1,1]){
      b.box(1.45*d,.421,-.91,.11,.816,1.761,glass);
      b.box(1.46*d,.085,.689,.099,1.835,.662,t);
      b.cyl(d*.895,1.277,.096,.512,.553,2.612,hub,12,half);
      b.line(d*.822,-.63,1.16,d*1.575,-1.597,.874,.118,steel);
      b.line(d*.773,-.63,-1.657,d*1.575,-1.597,-1.448,.118,steel);
      b.line(d*1.575,-1.597,-2.12,d*1.575,-1.597,1.794,.116,rubber);
    }
    if(!tandem){
      b.cyl(0,.61,4.111,.316,.981,6.28,body,14,half-.133);
      b.box(0,1.44,6.652,.269,2.894,1.057,t,-.368);
      b.box(0,1.222,5.623,3.737,.157,.952,body);
    }
    if(med){mark(b,0,1.46,-.24,2,red);b.box(0,.979,4.078,1.15,.69,1.16,red);}
    if(tilt){
      b.box(0,.914,.274,9.313,.391,1.545,body);
      for(let d of [-1,1]){
        b.cyl(d*4.637,1.454,.265,.584,.722,2.099,t);
        rotor(root,d*4.635,2.57,.265,3.272,4,green);
      }
    }else if(tandem){
      for(let d of [-1,1]){
        b.cyl(0,1.561,3.265*d,.532,.779,1.537,green);
        rotor(root,0,2.428,3.265*d,3.23,4,t);
      }
    }else{
      b.cyl(0,1.706,-.121,.131,.239,1.32,hub);
      rotor(root,0,2.352,-.119,5.686,4,t);
      b.cyl(.17,1.779,6.741,.241,.243,.554,steel,10,0,0,half);
      for(let j=0;j<2;j++)b.box(.44,1.773,6.757,.106,2.097,.18,rubber,j*half+.34);
    }
  }
  function navy(b,key,t){
    const small=['boat','hover','foil'].includes(key),cat=key==='cat',med=key==='hospital';
    const w=small?3.64:5.067,l=small?7.87:12.112,c=med?white:0x849294;
    for(const d of cat?[-1,1]:[0]){
      const width=cat?w*.346:w;
      const x=d*w*.396;
      b.ell(x,.108,-.391,width*.519,1.072,l*.581,hub,22);
      b.box(x,.301,.633,width,1.256,l*.789,key==='hover'?rubber:steel);
      b.ell(x,.925,-.422,width*.513,.262,l*.575,trim);
    }
    if(key==='foil'){
      b.ell(0,1.27,-.751,1.721,.751,4.398,green);
      b.ell(0,1.915,-.491,1.146,.638,2.347,glass);
      for(const d of [-1,1]){
        b.box(1.62*d,1.35,1,.439,.522,5.6,t);
        b.box(1.364*d,2.054,2.892,.248,2.41,1.252,olive,-.331);
      }
      return;
    }
    if(key==='hover'){
      for(const d of [-1,1]){
        b.ell(d*1.61,.802,0,.771,.749,4.524,rubber);
        b.add(new G.TorusGeometry(.899,.197,8,24),olive,d*1.045,2.32,3.28,0,0,0);
        for(let j=0;j<3;j++)b.box(d*1.045,2.33,3.28,.197,1.64,.157,hub,0,0,j*PI/3);
      }
    }
    b.box(0,1,.474,w,.34,l*.741,c);
    b.box(0,1.19,-l*.274,w*.971,.121,.809,t);
    b.box(0,1.661,.311,w*.6,1.37,l*.344,c);
    b.box(0,2.445,.162,w*.642,.633,l*.231,glass);
    b.box(0,2.859,.129,w*.72,.251,l*.273,c);
    b.box(0,3.016,.162,w*.366,.092,1.331,t);
    for(const d of [-1,1]){
      b.box(d*w*.495,1.304,l*.051,.129,.44,l*.689,c);
      b.box(d*w*.503,.61,l*.097,.101,.737,1.844,t);
      b.cyl(d*w*.223,.431,l*.469,.436,.49,.81,hub,14,half);
      if(!small)for(let k=0;k<5;k++)b.box(d*w*.308,1.928,-1.199+k*.667,.091,.389,.379,glass);
    }
    if(key==='cargo'){
      for(const d of [-1,1])crate(b,d*1.149,1.201,3.647,1.965,d>0?yellow:green);
    }else if(med){mark(b,0,3.078,0,2.71,red);mark(b,0,1.289,3.629,3.041,red);}
    else if(!small){
      b.cyl(0,3.869,.791,.155,.429,2.247,steel);
      b.ell(0,5.049,.791,.699,.691,.699,white);
      b.box(0,4.347,.799,2.456,.115,.15,hub);
      b.cyl(0,1.339,3.937,1.65,1.654,.267,hub,24);
      mark(b,0,1.495,3.954,1.866,t);
    }
  }
  function building(b,key,t){
    b.box(0,.149,0,6.123,.328,5.752,steel);
    if(key==='tower'){
      for(let d of [-1,1])for(let f of [-1,1])b.line(d*2,.224,f*2,d*1.29,5.65,f*1.29,.224,hub);
      b.box(0,4.743,0,5.15,.319,5.15,t);b.box(0,5.731,0,3.7,1.79,3.7,glass);
      b.box(0,6.791,0,4.48,.382,4.48,olive);b.cyl(0,8.121,0,.073,.112,2.421,hub);
      b.box(.667,8.798,0,1.34,1,.073,t);return;
    }
    if(key==='tent'||key==='camp'){
      b.box(0,1.492,0,5.785,2.377,4.9,key==='tent'?white:green);
      for(let d of [-1,1])b.box(1.548*d,3.239,0,3.421,.283,5.7,key==='tent'?white:olive,0,0,d*-.389);
      b.box(0,1.445,-2.45,1.777,2.285,.099,hub);b.box(0,3.855,0,.54,.243,5.854,t);
      if(key==='tent')mark(b,0,3.921,0,2.983,red);
    }else{
      for(let i=0;i<4;i++)crate(b,(i%2-.5)*2.7,.3,i<2?-1.31:1.312,2.562,i%2?sand:green);
      crate(b,-.4,2.26,.51,2.35,t);
    }
  }
  function model(def,side,single=false){
    const root=new G.Group(),b=new Batch(),t=side===1?blue:0xef4d41;
    if(def.id===0||def.branch===5)return I.platoon(def.model,side);
    b.round=true;
    if(def.kind==='land')land(b,def.model,t,single);
    if(def.kind==='air')air(b,def.model,t,root,single);
    if(def.kind==='sea')navy(b,def.model,t);
    if(def.kind==='fixed')building(b,def.model,t);
    root.add(b.mesh(surface));return root;
  }
  Object.assign(I,{Batch,paint,surface,model,crate,mark});
})(Isles,THREE);
