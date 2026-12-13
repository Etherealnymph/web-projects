// Local architecture and scenery. Coordinates are relative to a game tile.
(function(E,T,I){
  'use strict';
  const {sin,cos,PI}=Math;
  const palettes={
    gray:[0xb0a290,0x38434a,0x8d3e2a],palace:[0xbb422e,0xd89424,0x8e2819],
    water:[0xf2efdc,0x343e44,0x593929],north:[0xe9c79f,0x486464,0x724637],
    wood:[0xad7951,0x4c4642,0x543324],tibet:[0xeee6cf,0x8a2820,0x612824,1],
    sand:[0xe1b578,0xad663b,0x72492d,1],terrace:[0x975038,0x3c403d,0x70301e],
    palm:[0xffedc9,0xc77549,0x6d4a37],glass:[0x94afbd,0x384c5a,0x44586b,1],
    redroof:[0xf0dbba,0xbc4427,0x6a392e],stone:[0xc4b899,0x9b7b49,0x554138],
    minnan:[0xb8583b,0x9b3620,0x642c21],arcade:[0xf0dec0,0x929986,0xdfcfaa,1]
  };
  function paintCity(style){
    const [wall,roof,wood,flat]=palettes[style]||palettes.gray;
    return {wall,roof,wood,flat};
  }
  function facade(b,style,x,y,z,w,d,h){
    const {roof,wood,wall,flat}=paintCity(style);
    if(flat){
      for(const s of [-1,1])b.box(x,y+h+.22,z+s*d*.49,w,.5,.23,roof);
      b.box(x,y+h+.1,z,w,.2,d,wall);
    }
    for(const s of [-1,1]){
      const edge=z+s*(d/2+.58);
      if(style==='arcade'||style==='terrace'){
        b.box(x,y+3.14,edge,w+.8,.28,2.38,wall);
        for(const k of [-1,-.46,.46,1])b.cyl(x+k*w*.45,y+1.46,edge+s*.99,.14,.2,3.1,wall,10);
        b.box(x,y+3.87,edge+s*1.09,w,.14,.12,wood);
        for(let j=-4;j<=4;j++)b.box(x+j*w*.117,y+3.53,edge+s*1.09,.08,.81,.1,wood);
      }else if(style==='sand'){
        for(let n=-2;n<=2;n++)b.box(x+n*w*.213,y+h+.51,edge-s*.65,.59,.62,.41,wall);
        b.box(x,y+2.83,edge,w*.83,.15,1.7,0xc55d31);
      }else if(style==='minnan'){
        for(const a of [-1,1])b.line(x+a*w*.38,y+h+1.55,z,x+a*w*.58,y+h+2.6,z,.19,roof);
      }else if(style==='tibet'){
        b.box(x,y+h-.42,edge-s*.4,w+.26,.22,.36,0xb5241d);
      }else if(style==='water'){
        for(let k=0;k<3;k++)b.box(x+s*w/2,y+h+.24+k*.38,z,.32,.48,d-k*1.6,wall);
        b.box(x+s*w/2,y+h+1.3,z,.44,.17,d-2.7,roof);
      }else if(style==='glass'&&h>5){
        for(let l=4.1;l<h;l+=3.25)b.box(x,y+l,edge-s*.32,w*.95,1.6,.14,0x385565);
      }
    }
  }
  function wheel(b,x,y,z,r,color){
    b.add(new T.TorusGeometry(r,.085*r,7,36),color,x,y,z);
    for(let k=0;k<8;k++){
      const a=k*PI/8;
      b.line(x+r*cos(a),y+r*sin(a),z,x-r*cos(a),y-r*sin(a),z,.043*r,color);
    }
  }
  function palm(b,x,y,z,h){
    b.cyl(x,y+h*.5,z,h*.026,h*.046,h,0x936342,8);
    for(let j=0;j<14;j++){
      const a=j*2.4,w=cos(a),d=sin(a),col=j%2?0x48743a:0x658d38;
      const frond=new T.PlaneGeometry(1,1,2,9),p=frond.attributes.position;
      for(let i=0;i<p.count;i++){
        const t=p.getY(i)+.5,s=p.getX(i),u=h*t*(.30+.16*(j%3)/2);
        const v=s*h*.19*sin(t*PI);
        p.setXYZ(i,w*u-d*v,h*((.75-j%4*.14)*t-.65*t*t)-Math.abs(v)*.47,d*u+w*v);
      }
      frond.computeVertexNormals();b.add(frond,col,x,y+h,z);
    }
  }
  function townTree(arch){
    const b=new I.Batch();
    if(arch==='palm'||arch==='arcade')palm(b,0,0,0,.88);
    else{
      b.cyl(0,.3,0,.014,.026,.6,0x594634,7);
      for(let i=0;i<6;i++){
        const t=2.4*i,a=.167*cos(t),d=.167*sin(t),y=.52+i*.05;
        b.line(0,.32,0,a,y,d,.012,0x665037,5);
        b.ell(a,y,d,.165,.22,.17,[0x587432,0x416737,0x759644][i%3],7);
        if(arch==='water')for(let j=-2;j<=2;j++){
          const q=t+j*.43;
          b.cyl(a+cos(q)*.14,y-.16,d+sin(q)*.14,.03,.006,.36+.12*sin(q*5),0x80a948,4);
        }
      }
      b.ell(0,.818,0,.21,.19,.22,0x839d47,9);
    }
    return b.geo();
  }
  // Pitched gables with straight eaves, a chimney and a dormer.
  function gable(b,x,y,z,w,d,h,style){
    const {wall,roof}=paintCity(style),slope=Math.atan2(h,d*.5);
    for(const s of [-1,1]){
      b.box(x,y+h*.5,z+s*d*.25,w,.28,Math.hypot(h,d*.5),roof,s*slope);
      const face=new T.BufferGeometry();
      face.setAttribute('position',new T.Float32BufferAttribute([0,0,-d*.5,0,h,0,0,0,d*.5],3));
      face.computeVertexNormals();b.add(face,wall,x+s*(w*.5-.54),y,z);
    }
    if(style==='redroof'||style==='north'){
      b.box(x+w*.29,y+h*.87,z,1,h*1.04,.94,wall);
      b.box(x+w*.29,y+h*1.39,z,1.19,.27,1.16,roof);
      b.box(x,y+h*.52,z+d*.32,1.86,h*.81,1.47,wall);
      b.box(x,y+h*.51,z+d*.32+.76,1.18,h*.55,.1,0x33556b);
      b.box(x,y+h*.94,z+d*.32,2.15,.25,1.88,roof);
    }
  }
  function landmark(b,light,x,y,z,c,id,roof){
    const {wall,roof:tile,wood}=paintCity(c.architecture),gold=0xeab15b;
    if(id!==1&&id!==10)b.box(x,y+.18,z,6,.38,5,0x786f61);
    if(id===1||id===10){
      // White stone balustrades, curved parapets and an opening under the arch.
      for(let i=-8;i<=8;i++){
        const height=2.35-i*i*.033;
        b.box(x+i*.71,y+height,z,.74,.45,3.9,0xbbb8a7);
        for(const s of [-1,1]){
          b.box(x+i*.71,y+height+.46,z+s*1.78,.2,1.26,.2,0xeee8d5);
          b.box(x+i*.71,y+height+.89,z+s*1.78,.79,.15,.21,0xe0dcca,0,0,-i*.09);
        }
      }
      if(id===10){
        for(const s of [-1,1])for(const t of [-1,1])b.box(x+s*2,y+3.7,z+t*1.78,.21,3.4,.21,wood);
        roof(x,y+5.3,z,6.3,5,1.63,true);
      }
    }else if(id===13){
      b.box(x,y+2,z,6,4,.7,wall);
      for(const s of [-1,1])b.box(x+2.85*s,y+2,z,.32,4.2,1,0x484d53);
      b.box(x,y+2,z+.37,3.3,2.55,.06,0x354551);
      b.box(x,y+2,z+.42,3.11,2.38,.05,0xf8eedf);
      roof(x,y+4,z,7,2.2,1.28,false);
    }else if(id===18||id===21||id===29){
      const r=id===18?7:3;
      for(const s of [-1,1])b.line(x+2*s,y,z,x,y+r+1,z,.29,wood);
      wheel(b,x,y+r+1,z+.4,r,id===18?0xbee0e9:wood);
      for(let i=0;i<16;i++)b.box(x+cos(i*.3927)*r,y+r+1+sin(i*.3927)*r,z+.48,.62,.62,.91,i%2?gold:tile);
    }else if(id===5||id===34){
      b.cyl(x,y+9,z,.22,.53,18,0xf5f0e1);
      for(let j=0;j<3;j++)b.line(x,y+18,z,x+7*cos(j*2.094),y+18+7*sin(j*2.094),z,.22,0xf6f0dc);
    }else if(id===19||id===32){
      b.cyl(x,y+16,z,.44,2.81,32,0x4c7688,12);
      if(id===19)for(const v of [8,23])b.ell(x,y+v,z,3.26,3.54,3.26,0xc45a6d,24);
      b.cyl(x,y+36,z,.04,.28,10,0xe4ebeb);
    }else if(id===39||id===28){
      for(const s of [-1,1])b.box(x+s*2,y+6,z,.63,12,.69,0xc54928);
      b.box(x,y+12,z,10,.84,1.04,0xeb7333);b.line(x-3,y+12,z,x+1,y+15,z,.1,wood);
      b.line(x+1,y+15,z,x+5,y+12,z,.1,wood);
      b.box(x+3,y+9,z,2,1,1,0x365868);
    }else if(id===30||id===31||id===2||id===36||id===8){
      b.cyl(x,y+5,z,1.66,2.4,10,id===2?0x9bdbed:wall,id===31?16:8);
      b.cyl(x,y+10.3,z,2.1,2.1,.65,tile,8);
      light.cyl(x,y+11.2,z,1.24,1.24,1.2,0xffd672,12);
      b.cyl(x,y+13,z,.04,2.31,3.3,id===2?0xb0efff:tile,8);
      if(id===30){b.cyl(x,y+7,z+1.84,1.1,1.1,.18,0xfff0ce,24,PI/2);b.line(x,y+7,z+2,x+.38,y+7.74,z+2,.05,wood);}
    }else if(id===14||id===9){
      for(let j=-1;j<2;j++){
        const h=id===14?15+j*3:6+j*2;
        b.cyl(x+j*1.8,y+h*.5,z,.54,1.43,h,id===14?0x819275:0x915536,10);
      }
    }else if((id!==20&&['sand','palm','tibet','minnan','arcade','stone'].includes(c.architecture))||id===13||id===22){
      b.box(x,y+2.44,z,5,4.8,3.2,wall);
      b.box(x,y+2.41,z+1.65,2.2,4,.19,wood);
      b.cyl(x,y+2.88,z+1.65,1.1,1.1,.22,wood,18,PI/2);
      b.box(x,y+4.96,z,5.7,.29,4,tile);
      facade(b,c.architecture,x,y,z,5,3.2,4.9);
      if(id===22||id===23)for(let i=-2;i<=2;i++)b.ell(x+i,y+5.15,z,.86,.84,1.97,0x57793a,10);
      if(!paintCity(c.architecture).flat)roof(x,y+5,z,6.2,5,2.3,true);
    }else{
      const n=id===25?5:id===7?4:id===0||id===3||id===20?3:2;
      for(let i=0;i<n;i++){
        const w=6.1-i*.69;
        b.box(x,y+1.53+i*3,z,w,3,w*.76,wood);
        light.box(x,y+1.81+i*3,z+w*.39,w*.74,.81,.15,0xffbe63);
        roof(x,y+2.8+i*3,z,w+2.45,w+1,1.8,true);
      }
      b.cyl(x,y+n*3+2,z,.03,.21,2.6,gold);
    }
  }
  function skyline(b,light,c,id,height,towers,roof){
    const {architecture:arch,style}=c,p=paintCity(arch);
    if(towers?.length){
      const rnd=E.random(c.seed+306);
      for(const {x,z,h,j} of towers){
        const tint=[0x758899,0x586c79,0x506876,0x89959d][(j+5)%4];
        b.box(x,h/2-1,z,9,h+4,7,tint);
        b.box(x,h+1,z,6,2.6,5,tint);
        for(let k=2;k<h;k+=2.7){
          const lit=rnd()>.73;
          (lit?light:b).box(x,k,z+3.54,8.8,.93,.14,lit?0xf6c776:0xabc2ca);
        }
        for(let n=-3;n<=3;n+=2)b.box(x+n,h/2,z+3.62,.18,h,.23,tint);
      }
    }
    if(style==='desert'||arch==='palm'||arch==='arcade'){
      for(const side of [-1,1])for(let j=0;j<4;j++){
        const x=side*(23+10*j),z=51+cos(j*6.17+side)*12;
        if(height(x,z)<=-1)continue;
        if(style==='desert'){
          const h=3+(j*3)%5,y=height(x,z);
          b.cyl(x,y+h*.34,z,.09,.22,h*.8,0x71512c);
          for(let k=-1;k<=1;k++){
            const r=1-.19*Math.abs(k);
            b.ell(x+.87*k,y+h*r,z,1.11*r,2.4*r,1.21*r,j%2?0x94983f:0x686f2f,10);
          }
        }else palm(b,x,height(x,z),z,5+(j*3)%5);
      }
    }
    if(id===20){
      const x=-42,z=37,y=height(x,z);
      for(let i=0;i<3;i++){
        const w=5-i;
        b.box(x,y+1.5+i*2.7,z,w,3,w,0x9e4b27);
        light.box(x,y+1.48+i*2.7,z+w/2,w-.38,1.02,.09,0xffbc63);
        roof(x,y+2.5+i*2.7,z,w+2.6,w+2.6,2,true);
      }
    }
    if(arch==='tibet'||arch==='terrace'||id===14){
      for(const s of [-1,1])for(let j=0;j<5;j++){
        const h=25+j*3,x=s*(38+j*8);
        if(id===14)b.cyl(x,h*.5,-68,4.7,10,h,0x668372,9);
        else{
          b.box(x,7+j*2,-70,13,18+j*5,8,p.wall);
          b.box(x,16+j*4.5,-70,14,1.83,9,p.roof);
          for(let a=8;a<15+j*4.5;a+=3)light.box(x,a,-65.94,10,.96,.23,0xffcc84);
        }
      }
    }
  }
  function riverside(group,dz,c){
    const b=new I.Batch(),bridge=c.architecture==='glass'||c.architecture==='terrace';
    const mat=new T.MeshPhongMaterial({color:c.name==='兰州市'?0x97805a:0x357f87,shininess:62});
    const sheet=new T.Mesh(new T.PlaneGeometry(38,160).rotateX(-PI/2),mat);
    sheet.position.set(40,-1.95,0);group.add(sheet);
    for(const z of dz===0?[-32,36]:[-32]){
      b.box(40,-.02,z,48,.54,9.2,0x887966);
      for(let s of [-1,1]){
        const a=z+s*4.3;
        b.box(40,1.12,a,47,.14,.21,0x55483a);
        for(let x=17;x<=63;x+=2)b.box(x,.67,a,.16,.94,.16,0xcbbda4);
        for(const x of [25,55]){
          b.box(x,-2.3,a,1,5,1.1,0x827565);
          if(bridge){
            const col=c.architecture==='terrace'?0xbd412c:0xbcc6be;
            b.box(x,6,a,.66,12,.69,col);
            b.box(x,10,a-s*4.3,.63,.52,9,col);
            for(let k=-2;k<=5;k++)b.line(x,11.8,a,x+(x<40?1:-1)*k*3,.7,a,.057,col);
          }else{
            b.box(x,2,a,.24,4,.24,0x5a4034);
            b.ell(x,3.87,a,.59,.74,.59,0xe66528,10);
          }
        }
      }
    }
    for(let j=0;j<31;j++)b.box(40+12*sin(j*8),-1.924,j*5-75,1.5+cos(j),.02,.12,0x83bbc0);
    group.add(b.mesh(I.surface));
  }
  function coastScene(group,q){
    const b=new I.Batch(),c=E.campaigns[q.id],strait=c.style==='strait';
    for(const s of [-1,1]){
      const x=64*s;
      b.box(x,1,36,36,3,125,0x838280);
      for(let i=-2;i<3;i++)b.box(x+i*7,3,62,2,2,2,0xc7b69a);
      b.cyl(x,12,78,2,4,20,0xebe5d7);
      for(const y of [12,17])b.cyl(x,y,78,2.84,3.12,2.3,0xcd4523,12);
      b.cyl(x,23,78,3.1,3.2,2.6,0xffbf55);
      b.cyl(x,26,78,.31,4,4,0x974538);
      if(strait){
        for(let j=0;j<4;j++){
          const x=s*(140+j*65);
          b.cyl(x,4,150+j*25,22,66,33+j*7,0x5a7567,14);
        }
      }
    }
    if(strait){
      // A passenger ferry in the channel between the headlands.
      b.box(0,2.5,117,62,6,14,0xf8f5e0);
      b.box(0,6.7,117,51,4,13,0xd7e4e9);
      b.box(0,1.3,117,63,2,14.6,0x286687);
      for(let j=-11;j<=11;j++)b.box(j*2,7,110.4,1.35,1,.2,0x27495c);
      b.box(0,10,117,27,3,11,0xf8f5e0);
      b.box(-6,14,117,5,6,4,0xee793d);
    }
    group.add(b.mesh(I.surface));
  }
  Object.assign(E,{paintCity,facade,townTree,gable,landmark,skyline,riverside,coastScene});
})(Ember,THREE,Isles);
