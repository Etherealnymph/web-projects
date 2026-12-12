import * as T from './vendor/three.module.js';

// Painted joinery on the two side elevations and back of a hall. Retain
// smaller openings in the distance when the separate lattice is culled.
function plasterAndWood(){
  const panel=document.createElement('canvas');
  panel.width=512;panel.height=256;
  const g=panel.getContext('2d');
  g.fillStyle='#f5eddd';g.fillRect(0,0,512,256);
  for(let i=0;i<5000;i++){
    g.fillStyle=i%3?'#51351a0b':'#ffefd920';
    g.fillRect(i*163%512,(i*i*3+i*37)%257,1+i%5,1+i%3);
  }
  g.fillStyle='#79644b';g.fillRect(0,231,512,25);
  for(const x of [0,128,253,381,505]){
    g.fillStyle='#784d34';g.fillRect(x,0,7,232);
    g.fillStyle='#46301f';g.fillRect(x,0,2,232);
  }
  for(const y of [4,27,183,226]){
    g.fillStyle='#754b34';g.fillRect(0,y,512,7);
    g.fillStyle='#301d12';g.fillRect(0,y+6,512,2);
  }
  for(const x of [28,410]){
    g.fillStyle='#4a3629';g.fillRect(x,70,78,79);
    g.fillStyle='#bb9970';
    for(let k=0;k<7;k++)g.fillRect(x+9+k*10,73,3,74);
    for(const y of [80,112,137])g.fillRect(x+3,y,72,3);
    g.fillStyle='#734c2c';g.fillRect(x-4,149,86,6);
  }
  const eaves=g.createLinearGradient(0,0,0,86);
  eaves.addColorStop(0,'#312012b8');eaves.addColorStop(1,'#4d362000');
  g.fillStyle=eaves;g.fillRect(0,0,512,86);
  const texture=new T.CanvasTexture(panel);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=2;
  return texture;
}

// Layout is read from the right end of the local Zhang Zeduan scan. A band
// specifies a district, not an assertion about an unseen historical street.
export function extendQuarters({bank,part,mat,roof,block,post,jar,clay,straw,solids,lots,gateX,gateZ,stall}){
  const timber=mat('#493729'), cedar=mat('#785239'), reed=mat('#a18457'), rail=mat('#694632');
  const siding=plasterAndWood();
  const walls=['#c7ad87','#af9671','#ddc69a'].map(color=>new T.MeshLambertMaterial({color,map:siding}));
  const cloth=['#c2a169','#8a6241','#98714d','#838064','#c7b78c'].map(hex=>mat(hex));
  const scarlet=mat('#884936'),shade=mat('#382b22'),pot=mat('#533931');
  let seed=3722;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const grid=new Map();
  function cells(x,z,rx,rz,visit){
    for(let i=Math.floor((x-rx)/16);i<=Math.floor((x+rx)/16);i++)
      for(let j=Math.floor((z-rz)/16);j<=Math.floor((z+rz)/16);j++)
        if(visit(i*4096+j))return true;
    return false;
  }
  function reserve(x,z,rx,rz){
    const rect={x,z,rx,rz};
    cells(x,z,rx,rz,key=>{
      if(!grid.has(key))grid.set(key,[]);
      grid.get(key).push(rect);
    });
  }
  const full=(x,z,rx,rz)=>cells(x,z,rx,rz,key=>grid.get(key)?.some(b=>
    Math.abs(b.x-x)<rx+b.rx&&Math.abs(b.z-z)<rz+b.rz));
  for(const s of solids)reserve(s.x,s.z,s.w*.5+.23,s.d*.5+.23);
  for(const b of lots){
    const c=Math.abs(Math.cos(b.yaw)),s=Math.abs(Math.sin(b.yaw));
    reserve(b.x,b.z,b.w*.628*c+b.d*.59*s,b.w*.628*s+b.d*.59*c);
  }
  // The gateway, shop forecourts and the two colophons must remain accessible.
  reserve(gateX,-357,5.7,186);
  reserve(gateX,gateZ,14,18);
  for(const [z,outer] of [[-380.25,39],[-471.25,44]]){
    reserve(bank(1,z,outer-8),z,8.5,8.8);
  }
  for(const [z,setback] of [[52,9],[-386.75,15]])reserve(bank(1,z,setback),z,2.5,2.5);
  // Tile 9. Low awnings and parasols turn the corner onto each bridge approach.
  for(const side of [-1,1])for(const direction of [-1,1]){
    for(const off of [8.4,13.7,18.6,23.5,28.4,33.3,38.2]){
      const z=direction*(off<11?6.55:5.48),x=bank(side,z,off);
      if(full(x,z,1.52,1.94))continue;
      stall(x,z,side,off<11||off===23.5||off===33.3?1:off===18.6||off===28.4?0:2,Math.floor(off)%4);
      reserve(x,z,1.68,2.12);
    }
  }
  // A continuous timber hall or a row of connected bays. The outer envelope
  // includes eaves and cloth shades. Side streets fit in the gaps between rows.
  function row(side,z,off,length,depth,type,reverse=false){
    const x=bank(side,z,off),facing=(reverse?-side:side);
    // Rotate selected cross houses so that street ends have a varied roofline.
    const across=type==='wallHouse'||(type!=='corner'&&off>38&&length<17&&type!=='shop'&&Math.sin(z*7+x*3)>.22);
    const rx=depth*.5,rz=length*.5;
    if(Math.abs(x)+rx>176||Math.abs(z)+rz>543||full(x,z,rx,rz))return false;
    if((type!=='corner'&&Math.abs(z)<rz+4.7)||off-rx<9.65)return false;
    reserve(x,z,rx,rz);
    const shop=type==='shop'||type==='corner', upper=type==='gallery'||type==='corner'||(shop&&length>10&&rand()<.44);
    const rural=type==='croft',store=type==='depot';
    const tall=upper?5.7+rand()*1.34:rural?2.45+rand()*.85:store?3.7+rand()*1.06:3.05+rand()*1.03;
    const w=(across?depth:length)*.84,d=(across?length:depth)*.82;
    const wall=walls[Math.floor(rand()*walls.length)];
    const yaw=across?(reverse?Math.PI:0):facing*Math.PI/2,front=-d*.45;
    const sn=Math.sin(yaw),cs=Math.cos(yaw);
    const panel=cloth[Math.floor(rand()*cloth.length)];
    const bays=Math.max(2,Math.round(w/(store?4.3:3.3)));
    const pitch=w*.94/bays;
    const trim=rand()>.5?cedar:rail;
    function place(m,g,u,y,v,a,b,c,range=0,tilt=0){
      part(m,g,x+v*sn+u*cs,y,z-u*sn+v*cs,a,b,c,yaw,tilt,range);
    }
    function beam(m,u,y,v,a,b,c,range=100){place(m,block,u,y,v,a,b,c,range);}
    const tile=rural?straw:clay;
    const rise=Math.min(d*.89,3.2+w*.159)*(1+.12*Math.sin(z*439));
    place(tile,roof,0,tall,0,w*1.045,rise,d*1.09);
    beam(timber,0,tall+.36*rise,0,w,.155,.192,230);
    beam(wall,0,tall*.49,.055*d,w*.95,tall*.98,d*.795,0);
    beam(timber,0,tall-.12,front,w,.24,.29,215);
    beam(cedar,0,tall-.09,d*.455,w,.21,.23,176);
    for(const sign of [-1,1]){
      for(let i=0;i<5;i++){
        const reach=1-(i+.4)*.20;
        const lift=.36*rise*.20;
        beam(trim,sign*w*.469,tall+(i+.38)*lift,.0,.126,lift*1.08,d*.88*reach**.70,129);
      }
    }
    beam(rail,0,.21,0,w*1.02,.22,d*.98,105);
    for(const sign of [-1,1]){
      beam(cedar,sign*w*.465,tall*.51,.10,.15,tall*.98,d*.89,138);
      beam(trim,0,tall*.76,sign*d*.459,w*.94,.105,.12,138);
    }
    const lintel=upper?2.91:tall-.38;
    const goods=Math.floor(rand()*4);
    for(let j=0;j<=bays;j++){
      const u=(j-bays*.5)*pitch;
      place(trim,post,u,tall*.5,front,.105,tall,.105,137);
      beam(cedar,u,tall-.23,front,.42,.21,.58,97);
      if(j===bays)continue;
      const mid=u+pitch*.5;
      if(upper){
        beam(shade,mid,tall-.98,front+.045,pitch*.9,1.45,.13,157);
        for(let k=-3;k<=3;k++)beam(cedar,mid+pitch*.112*k,tall-.98,front-.073,.057,1.46,.065,73);
      }
      if(shop){
        beam(shade,mid,1.56,front+.1,pitch*.96,2.63,.14,128);
        beam(cedar,mid,.64,front-.05,pitch*.86,.83,.66,74);
        beam(panel,mid,lintel-.3,front-.42,pitch*.96,.386,.064,90);
        for(let k=-2;k<=2;k++){
          const pos=mid+pitch*.146*k;
          if(goods===0)place(k%2?reed:pot,jar,pos,1.06,front-.19,.51,.78,.52,48);
          if(goods===1)beam(cloth[k+2],pos,1.8,front-.18,.26,1.34,.14,58);
          if(goods===2)place(k%2?reed:cedar,post,pos,1.21,front-.16,.171,.34,.17,48);
          if(goods===3)beam(k%2?scarlet:reed,pos,1.24,front-.18,.26,.33,.31,52);
        }
      }else{
        const door=j===Math.floor(bays/2);
        beam(door?trim:timber,mid,door?1.26:1.66,front+.09,pitch*.76,door?2.39:1.07,.185,138);
        if(!door)for(let k=-2;k<=2;k++)beam(reed,mid+k*pitch*.128,1.68,front-.024,.06,1.04,.074,65);
        else beam(timber,mid,1.26,front-.066,.06,2.36,.115,67);
      }
    }
    if(upper){
      beam(trim,0,3.23,front,w*1.04,.16,1.32,148);
      beam(cedar,0,4.03,front-.57,w*1.015,.094,.10,138);
      for(let k=0;k<=bays*4;k++)beam(rail,(k/(bays*4)-.5)*w,3.64,front-.57,.071,.85,.071,88);
      place(clay,roof,0,3.02,front+.23,w,1.33,1.98,180);
    }else if(shop){
      beam(panel,0,lintel,front-.14,w,.091,1.29,138);
    }
    if(type==='corner'){
      const head=tall+1.3;
      for(const sign of [-1,1]){
        const col=sign*w*.334;
        for(const u of [col-.27,col+.27])place(cedar,post,u,head*.5,front-.63,.112,head,.112,199);
        for(let i=0;i<4;i++)beam(scarlet,col,head-.4*i,front-.65,1.28,.12,.11,168);
        for(let i=-2;i<=2;i++)place(timber,post,col+i*.31,head+.25,front-.61,.045,2.3-.42*Math.abs(i),.045,148);
      }
      for(const h of [4.89,5.23])beam(rail,0,h,front-.71,w*.82,.15,.14,195);
      for(let k=-5;k<=5;k++)beam(k%2?reed:scarlet,k*.65,4.64,front-.72,.54,.48,.08,141);
    }
    if(shop||store){
      const end=w*.434;
      beam(cedar,end,2.2,front-.61,.073,4.18,.073,102);
      beam(trim,end-.42,4.2,front-.61,1.13,.067,.075,100);
      beam(shop?scarlet:panel,end-.62,3.41,front-.62,.53,1.53,.044,122);
      for(const h of [2.72,4.08])beam(reed,end-.62,h,front-.65,.49,.082,.023,78);
    }
    lots.push({x,z,w,d,h:tall,yaw,mode:shop?'shopfront':type,corner:type==='corner'});
    solids.push({x,z,w:(across?w:d)*.98,d:(across?d:w)*.978,h:tall});
    return true;
  }

  // At a T junction, shops directly in the line of sight from the bridge.
  // A pair of lanes passes on either side, keeping the bridge exits free.
  for(const side of [-1,1]){
    for(const off of [39,56,71,90,115]){
      if(row(side,0,off,13.5,10,'corner'))break;
    }
  }

  // The near bank around tiles 6–10 has overlapping tiled gables and
  // two-storey balconies. Across the channel the long warehouse roofs of
  // tiles 11–13 run parallel to a separate lane of small open frontages.
  for(const side of [-1,1]){
    for(const [low,high,off,type] of [
      [-139,134,14,'shop'],[-143,79,24,'gallery'],[-139,127,36,'shop'],
      [-204,-141,15,'shop'],[134,314,15,side>0?'depot':'house'],
      [129,301,27,side>0?'shop':'house'],[-536,-306,14,'shop'],
      [-530,-305,36,'shop'],[-273,-146,36,'gallery'],
    ]){
      let z=low;
      while(z<high-5){
        const size=Math.min(high-z,6+rand()*10);
        let built=false;
        for(const span of [size,8,5.9]){
          if(span>high-z)continue;
          if(row(side,z+span*.5,off,span,off===14?8:8.85,type,off===24)){
            z+=span+.43;built=true;break;
          }
        }
        if(!built)z+=1.14;
      }
    }
  }

  // Parallel alleys form short groups facing each other. Each group leaves
  // a cross street, and the width of the built strip follows the scene.
  const districts=[
    // first three image tiles, then the street at the city wall
    [-542,-307,1,40,148,'town'],[-539,-255,-1,22,119,'town'],
    [-269,-147,1,39,124,'town'],[-246,-141,-1,26,102,'town'],
    // market around the bridge, distant workshops and waterfront
    [-144,111,-1,40,128,'town'],[-147,130,1,40,132,'town'],
    [131,329,1,37,107,'depot'],[113,259,-1,34,86,'depot'],
    // Hamlet roofs sit in groups with orchards and brown fields between them.
    [278,351,-1,23,70,'croft'],[342,417,1,44,85,'croft'],
    [400,476,-1,47,82,'croft'],[467,529,1,22,58,'croft'],
    [486,532,-1,20,48,'croft'],
  ];
  for(const [low,high,side,start,end,genre] of districts){
    let off=start,index=0;
    while(off<end-7){
      const depth=Math.min(end-off,10+rand()*5.2);
      const offset=off+depth/2;
      const reverse=index%2===1;
      let z=low+rand()*3;
      while(z<high-6){
        const length=Math.min(high-z,10+rand()*15);
        const type=genre==='town'?(index<3&&rand()<.36?'shop':rand()<.28?'gallery':'house'):
          genre==='depot'&&rand()<.25?'house':genre;
        let built=false;
        for(const span of [length,11,7.4]){
          if(span>high-z)continue;
          if(row(side,z+span/2,offset,span,depth,type,reverse)){
            z+=span+(rand()<.27?3.8+rand()*3:.71);built=true;break;
          }
        }
        if(!built)z+=1.9;
      }
      off+=depth+(index%2?5.3:2.25);index++;
    }
  }

  // Fill short gaps with narrow shop bays instead of blocking thoroughfares.
  for(const side of [-1,1])for(const off of [13,19,25,31,37,43,49,55,61,68,75,82]){
    const end=off>55?139:side===1?313:231;
    for(let z=-536+rand()*4;z<end;z+=2.2){
      if(side===1&&off>=19&&off<=31&&z<-165)continue;
      const length=6+rand()*4;
      if(row(side,z,off,length,6.4,off<39?'shop':'house',off%4===1&&off>16))z+=length;
    }
  }
  // Beyond the gate, a lane follows each face of the city wall. Leave
  // the stair landing, gate square and the breaks between compounds clear.
  for(const dir of [-1,1]){
    let off=65;
    for(let i=0;off<151;i++){
      const wide=9+rand()*6;
      const z=gateZ+dir*(12.1+rand()*1.6);
      if(row(1,z,off+wide*.5,10.3,wide,'wallHouse',dir>0)){
        off+=wide+(i%4===2?4.7:.81);
      }else off+=1.45;
    }
  }
}
