import * as T from './vendor/three.module.js';
import { extendQuarters } from './qingming-blocks.js';
import { streetLife } from './qingming-street.js';
import { flowZ,grainWharves } from './qingming-layout.js';

const block=new T.BoxGeometry();
const post=new T.CylinderGeometry(1,1,1,10);
const jar=new T.LatheGeometry([[0,.02],[.32,.02],[.44,.17],[.42,.45],[.22,.54],[.22,.63]].map(([r,y])=>new T.Vector2(r,y)),16);
const canopy=new T.ConeGeometry(1,1,24);
const leaf=new T.BufferGeometry();
leaf.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,-.55,-.26,0,-.43,.37,0,0,1,0,.43,.37,0,.55,-.26,0,0,0,.11],3));
leaf.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);leaf.computeVertexNormals();

export function buildQingmingArchitecture({scene,bank,part,branch,mat,roof,solids,vendors,center,width,deck}) {
  const timber=mat('#634838'), board=mat('#8e684a'), plaster=mat('#c1a47b'), masonry=mat('#9c8665');
  const dark=mat('#47362c'), plank=mat('#9a7850'), fabric=mat('#baa580',{side:T.DoubleSide});
  const tileCanvas=document.createElement('canvas');
  tileCanvas.width=512;tileCanvas.height=512;
  const ctx=tileCanvas.getContext('2d');
  ctx.fillStyle='#6d6459';ctx.fillRect(0,0,512,512);
  for(let row=0;row<25;row++){
    const y=row*20.5;
    ctx.lineWidth=1.3;ctx.strokeStyle='#4b4339';
    ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(512,y);ctx.stroke();
    for(let col=0;col<32;col++){
      const x=col*16;
      const gray=95+(row*17+col*23)%22;
      ctx.fillStyle='rgb('+gray+','+(gray-7)+','+(gray-17)+')';
      ctx.fillRect(x+1,y+2,13,18);
      ctx.fillStyle='#33291e5d';ctx.fillRect(x+12,y+2,2,18);
    }
  }
  const tileMap=new T.CanvasTexture(tileCanvas);
  tileMap.colorSpace=T.SRGBColorSpace;tileMap.anisotropy=6;
  const clay=mat('#f0daca',{map:tileMap,side:T.DoubleSide});
  const straw=mat('#b09666',{side:T.DoubleSide});
  let buildingCount=0;
  const groupLots=[], trees=[];
  const lattice=mat('#9b7652'), yellow=mat('#ba9760'), red=mat('#984d3c'), clothBolt=mat('#867d63');
    const surface=document.createElement('canvas');
  surface.width=surface.height=192;
  const plasterBrush=surface.getContext('2d');
  plasterBrush.fillStyle='#d9c6ae';plasterBrush.fillRect(0,0,192,192);
  for(let i=0;i<3000;i++){
    const gray=163+(i*53)%83;
    plasterBrush.fillStyle='rgba('+gray+','+(gray-13)+','+(gray-25)+',0.20)';
    plasterBrush.fillRect((i*71+i*i*7)%192,(i*43+i*i*3)%192,1+(i%4),1+(i%3));
  }
  const plasterMap=new T.CanvasTexture(surface);
  plasterMap.colorSpace=T.SRGBColorSpace;
  plasterMap.anisotropy=4;
  plaster.map=plasterMap;
  const signMaps=[tileMap,plasterMap];
  function plaque(label,width,height,vertical,light) {
    const panel=document.createElement('canvas');
    panel.width=vertical?144:640;panel.height=vertical?560:180;
    const c=panel.getContext('2d');
    c.fillStyle=light?'#d8bc86':'#554234';
    c.fillRect(0,0,panel.width,panel.height);
    c.strokeStyle=light?'#715031':'#b2925e';c.lineWidth=8;
    c.strokeRect(10,10,panel.width-20,panel.height-20);
    c.fillStyle=light?'#3a2b21':'#ead2a0';
    c.font='bold '+(vertical?79:98)+'px "SimSun", "Songti SC", serif';
    c.textAlign='center';c.textBaseline='middle';
    const glyphs=[...label];
    if(vertical) glyphs.forEach((char,i)=>c.fillText(char,panel.width*.5,panel.height*(i+1)/(glyphs.length+1)));
    else [...glyphs].reverse().forEach((char,i)=>c.fillText(char,panel.width*(i+1)/(glyphs.length+1),panel.height*.53));
    const texture=new T.CanvasTexture(panel);
    texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
    signMaps.push(texture);
    return new T.Mesh(new T.PlaneGeometry(width,height),mat('#fff2d6',{map:texture,side:T.DoubleSide}));
  }
  const towerRoof=new T.BufferGeometry();
  const vertices=[], texcoords=[], triangles=[];
  const rim=[[-.58,-.56],[.58,-.56],[.58,.56],[-.58,.56]];
  const ridge=[[-.30,-.027],[.30,-.027],[.30,.027],[-.30,.027]];
  for(let side=0;side<4;side++){
    const next=(side+1)%4;
    const segments=18, rafters=18;
    const begin=vertices.length/3;
    for(let row=0;row<=rafters;row++) for(let col=0;col<=segments;col++){
      const t=row/rafters,u=col/segments;
      const v=(from,to)=>from+(to-from)*u;
      const x=T.MathUtils.lerp(v(ridge[side][0],ridge[next][0]),v(rim[side][0],rim[next][0]),t);
      const z=T.MathUtils.lerp(v(ridge[side][1],ridge[next][1]),v(rim[side][1],rim[next][1]),t);
      const up=.092*t*t*Math.abs(u*2-1)**6;
      vertices.push(x,.354*(1-t)**1.45+up+.009*Math.cos(col*Math.PI),z);
      texcoords.push(u,t);
      if(col<segments&&row<rafters){
        const a=begin+row*(segments+1)+col,b=a+segments+1;
        triangles.push(a,b,a+1,a+1,b,b+1);
      }
    }
  }
  towerRoof.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  towerRoof.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2));
  towerRoof.setIndex(triangles);towerRoof.computeVertexNormals();

  function building(x,z,w,d,h,yaw,mode,sign='',floor=0) {
    buildingCount++;
    groupLots.push({x,z,w,d,yaw,h:h+floor,mode});
    const at=(dx,dz)=>[x+Math.cos(yaw)*dx+Math.sin(yaw)*dz,z-Math.sin(yaw)*dx+Math.cos(yaw)*dz];
    function piece(m,shape,xx,y,zz,ww,hh,dd,angle=0,tilt=0){
      const [px,pz]=at(xx,zz);part(m,shape,px,floor+y,pz,ww,hh,dd,yaw+angle,tilt);
    }
    const front=-d*.46, windowed=mode==='warehouse'||mode==='pharmacy'||mode==='tower', open=mode==='shed'||mode==='inn'||mode==='open';
    const columns=w>9?4:3;
    const bays=w*.87/(columns-1);
    piece(masonry,block,0,.13,0,w+.56,.26,d+.42);
    if(mode!=='tower') piece(plaster,block,0,h*.45,d*.36,w*.86,h*.9,d*.20);
    if(!open&&mode!=='tower') for(const sign of [-1,1]) piece(plaster,block,sign*w*.43,h*.47,.12,.19,h*.94,d*.78);
    for(let i=0;i<columns;i++){
      const bx=(i-(columns-1)*.5)*bays;
      for(const zz of [front,d*.39]) {
        piece(timber,post,bx,h*.50,zz,.135,h,.135);
        piece(masonry,block,bx,.22,zz,.39,.25,.38);
        piece(board,block,bx,h-.23,zz,.41,.31,.36);
        piece(timber,block,bx,h-.10,zz,.58,.14,.50);
      }
    }
    piece(timber,block,0,h-.32,front-.09,w,.19,.24);
    piece(lattice,block,0,h-.57,front-.07,w*.94,.13,.16);
    // Paired braces under the outer purlin, rafter tails and stone footings.
    for(const side of [-1,1]) {
      for(let i=0;i<columns;i++){
        const px=(i-(columns-1)*.5)*bays;
        piece(board,block,px,h-.18,side*d*.463,.18,.19,.75);
        piece(timber,block,px,h-.08,side*d*.49,.79,.105,.17);
      }
      for(let j=-Math.floor(w);j<=Math.floor(w);j++){
        const px=j*.485;
        piece(dark,block,px,h+.015,side*d*.49,.076,.078,d*.128);
      }
    }
    const roofing=mode==='farm'?straw:clay;
    piece(roofing,mode==='tower'?towerRoof:roof,0,h+.02,0,w*1.12,h*.99,d*1.10);
    piece(timber,block,0,h*(1+.36*.99)+.025,0,w*.90,.11,.11);
    for(const edge of [-1,1]) piece(dark,jar,w*.437*edge,h*(1+.36*.99)+.08,0,.32,.38,.32);
    if(windowed) {
      const lower=mode==='warehouse'?.77:1.02;
      piece(timber,block,0,lower*.53,front,w*.87,lower,.19);
      for(let i=0;i<Math.round(w*2.4);i++){
        const xx=(i/(Math.round(w*2.4)-1)-.5)*w*.84;
        if(Math.abs(xx)<w*.12) continue;
        piece(lattice,block,xx,(h+lower)*.49,front+.025,.06,h-lower-.43,.10);
      }
      for(const f of [.49,.70,.86]) piece(board,block,0,h*f,front,w*.88,.077,.1);
    }
    if(mode==='tower'){
      // Seal the entire top opening between the four slopes, including the tile corrugations.
      piece(timber,block,0,h*1.343,0,w*.702,.19,d*.094);
      piece(dark,block,0,h*1.38,0,w*.712,.16,d*.083);
      piece(board,block,0,h*.986,0,w*.913,.15,d*.91);
      for(let r=-9;r<=9;r++)piece(timber,block,r*w*.047,h*.976,0,.112,.20,d*1.07);
      piece(dark,block,0,h*.52,0,w*.71,h*.58,d*.55);
      for(const side of [-1,1]) {
        piece(plaster,block,0,.75,side*d*.35,w*.86,1.40,.14);
        piece(plaster,block,side*w*.40,.75,0,.14,1.40,d*.74);
        piece(timber,block,0,1.48,side*d*.395,w*.89,.18,.23);
        piece(timber,block,side*w*.44,1.48,0,.22,.18,d*.79);
        piece(board,block,0,h*.84,side*d*.365,w*.84,.23,.20);
        for(let i=0;i<=13;i++){
          const px=(i/13-.5)*w*.80,pz=side*d*.39;
          piece(lattice,block,px,h*.53,pz,.065,h*.51,.105);
        }
        for(const height of [.34,.64,.78]){
          piece(board,block,0,h*height,side*d*.40,w*.82,.10,.11);
          piece(board,block,side*w*.44,h*height,0,.10,.10,d*.78);
        }
        for(let i=0;i<9;i++){
          const pz=(i/8-.5)*d*.70;
          piece(lattice,block,side*w*.43,h*.50,pz,.06,h*.51,.085);
        }
        for(const corner of [-1,1]){
          piece(timber,block,corner*w*.401,h*.92,side*d*.41,.61,.25,.51);
          piece(board,block,corner*w*.414,h*.98,side*d*.44,.77,.16,.65);
        }
      }
    }
    if(mode==='farm') {
      piece(board,block,0,1.06,front,.95,1.99,.17);
      for(let i=0;i<4;i++) piece(plank,block,.85+i*.22,1.81,front,.08,.82,.13);
    }
    if(mode==='open'||mode==='inn') {
      piece(fabric,block,0,h*.77,front-1.0,w*.94,.069,2.7);
      piece(timber,block,0,h*.758,front-2.18,w*.96,.12,.15);
      for(let i=0;i<12;i++) piece(i%4?fabric:clothBolt,block,(i-5.5)*w*.078,h*.77-.12,front-2.32,w*.076,.26,.04);
      for(const a of [-1,1]) piece(timber,post,a*w*.43,h*.38,front-2.17,.081,h*.76,.081);
      piece(board,block,0,.76,front+.58,w*.80,.14,.82);
      for(let i=0;i<6;i++) piece(i%3===0?red:dark,jar,(i-2.5)*w/7,.83,front+.60,.48,.58,.46);
    }
    if(mode==='open'||mode==='inn'){
      const shelfWidth=w*.72;
      const shelfDepth=d*.31;
      for(const side of [-1,1]){
        piece(timber,post,side*shelfWidth*.5,1.54,shelfDepth,.073,2.78,.073);
        piece(timber,post,side*shelfWidth*.5,1.54,shelfDepth-.61,.073,2.78,.073);
      }
      for(let tier=0;tier<3;tier++){
        const y=.43+tier*.76;
        piece(lattice,block,0,y,shelfDepth-.24,shelfWidth,.10,.74);
        for(let i=0;i<8;i++){
          const xx=(i-3.5)*shelfWidth*.10;
          const size=.31+((tier*5+i*3)%5)*.043;
          piece((tier+i)%3===0?red:board,jar,xx,y+.06,shelfDepth-.39,size,.72,size);
        }
      }
    }
    if(mode==='pharmacy'){
      for(let row=0;row<4;row++) for(let col=0;col<7;col++){
        const xx=(col-3)*w*.095,yy=.98+row*.40;
        piece(lattice,block,xx,yy,d*.08,w*.084,.32,.29);
        piece(dark,post,xx,yy-.028,d*.08-.18,.039,.075,.039);
      }
    }
    if(mode==='inn') {
      piece(board,block,0,h*.79,front-2.55,w*.72,.13,.24);
      for(const a of [-1,1]) {
        piece(timber,post,a*w*.36,h*.4,front-2.55,.126,h*.8,.126);
        piece(red,jar,a*w*.31,h*.62,front-2.56,.51,.69,.47);
        piece(board,block,a*w*.365,h*.80,front-2.55,.57,.30,.36);
        piece(timber,block,a*w*.244,h*.70,front-2.55,w*.22,.095,.11,0,a*.39);
      }
      piece(clay,roof,0,h*.84,front-2.55,w*.82,h*.64,2.15);
      // The inn's flower arch stands in front of the hall, with twin side signs.
      for(const side of [-1,1]){
        const panel=plaque(side<0?'正店':'香醪',.67,1.85,true,true);
        const [px,pz]=at(side*w*.34,front-2.75);
        panel.position.set(px,1.68,pz);panel.rotation.y=yaw+Math.PI;scene.add(panel);
        for(let i=0;i<3;i++){
          const x=side*(w*.27+i*.46);
          piece(red,block,x,4.89+i*.13,front-2.86,1.1,.19,.18,0,side*.26);
          piece(yellow,block,x,5.02+i*.13,front-2.89,1.07,.064,.20,0,side*.26);
          piece(timber,post,x,4.62,front-2.82,.045,.81+i*.28,.045);
        }
      }
      for(let i=0;i<43;i++){
        const xx=(i-21)*.202, yy=5.55+Math.cos(xx*2.1)*.34;
        piece(i%4===0?yellow:i%3===0?red:clothBolt,jar,xx,yy,front-2.62,.52,.83,.48);
        piece(board,post,xx,5.05,front-2.62,.033,(yy-5.05)*2,.033);
      }
      for(let i=0;i<8;i++) piece(i%2?yellow:red,block,(i-3.5)*w*.082,h*.75,front-2.51,w*.072,.45,.10);
    }
    if(sign) {
      const vertical=mode==='pharmacy'||mode==='open';
      const mesh=plaque(sign,vertical?.56:w*.63,vertical?2.25:.53,vertical,vertical);
      const [xx,zz]=at(vertical?w*.34:0,front-(vertical?.19:mode==='inn'?2.72:.21));
      mesh.position.set(xx,floor+h*(vertical?.65:.83),zz);
      mesh.rotation.y=yaw+Math.PI;scene.add(mesh);
    }
    if(!floor){
      // Include thin pillars and extended shopfronts in the same collision grid as walkers.
      for(const sign of [-1,1]){
        for(const dz of [front,d*.39,...(open&&mode!=='shed'?[front-2.17]:[])]){
          const [px,pz]=at(sign*w*.43,dz);
          solids.push({x:px,z:pz,w:.26,d:.26,h});
        }
      }
      if(mode==='inn') for(const sign of [-1,1]){
        const [px,pz]=at(sign*w*.36,front-2.55);
        solids.push({x:px,z:pz,w:.32,d:.32,h});
      }
    }
    if(mode!=='shed') {
      const rx=(Math.abs(Math.cos(yaw))*w+Math.abs(Math.sin(yaw))*d)*.43;
      const rz=(Math.abs(Math.sin(yaw))*w+Math.abs(Math.cos(yaw))*d)*.43;
      if(!floor) solids.push({x,z,w:rx*2,d:rz*2,h});
    }
  }
  function stall(x,z,side,variant,call) {
    const y=.16;
    const w=variant===1?3.7:2.8;
    part(board,block,x,y+.53,z,1.25,.14,w);
    for(const a of [-1,1]) for(const b of [-1,1]) {
      part(timber,post,x+a*.58,y+.31,z+b*(w*.43),.073,.62,.073);
      if(variant===0) part(timber,post,x+a*.83,y+1.22,z+b*(w*.47),.057,2.44,.057);
    }
    if(variant===0){
        part(straw,block,x,y+2.46,z,2.14,.11,w+1.00,0,.12*side);
        for(let j=-3;j<=3;j++){
          part(j%3?fabric:clothBolt,block,x-side*1.04,y+2.21,z+j*.52,.04,.28,.505);
        }
        for(const rear of [-1,1])part(timber,block,x+rear*.83,y+2.34,z,.093,.11,w+.58);
      }
    if(variant===1) {
      part(timber,post,x,y+1.29,z,.08,2.58,.08);
      part(call%2?fabric:straw,canopy,x,y+2.61,z,1.76,.48,1.76);
      for(let k=0;k<16;k++){
        const a=Math.PI*k/8;
        branch(board,[x,y+2.85,z],[x+1.75*Math.sin(a),y+2.37,z+1.75*Math.cos(a)],.019);
      }
      part(timber,post,x,y+2.9,z,.066,.27,.066);
    }
    for(let i=0;i<5;i++){
      const at=z+(i-2)*w*.184;
      if(call===3){
        for(let j=0;j<1+i%3;j++)part(j%2?clothBolt:fabric,block,x,y+.68+j*.145,at,.89,.144,w*.158);
      }else{
        part(i%2?yellow:board,jar,x-side*.32,y+.61,at,.54,.58+.21*(i%3),.52);
        part(i%2?board:yellow,jar,x+side*.29,y+.61,at,.42,.45,.42);
      }
    }
    solids.push({x,z,w:1.38,d:w,h:2.51});
    vendors.push({x:x+side*1.16,z:z-.37,side,call});
  }
  const gateZ=flowZ(-88),eastGateX=bank(1,gateZ,24);
  const placements=[
    [-1,142,23,9,6,2.7,'farm'],[-1,127,34,7,5,2.35,'farm'],[1,133,27,8,6,2.5,'farm'],
    [1,90,17,12,6,3.3,'warehouse'],[1,78,16,16,7,3.8,'warehouse'],[1,62,15,15,7,3.5,'open'],
    [1,56,28,13,6,3.8,'warehouse'],[1,41,15,11,6,3.4,'shed'],[-1,57,18,8,6,3.0,'farm'],
    [-1,24,16,11,7,3.6,'open'],[-1,11,19,13,9,4.5,'open'],[-1,-10,16,9,7,3.4,'shed'],
    [-1,-22,18,14,8,4.7,'open'],[1,19,15,12,7,3.8,'open'],[1,4,16,9,6,3.5,'shed'],
    [1,-10,17,12,8,4.2,'open'],[1,-25,20,13,8,4.0,'open'],[1,-42,18,10,6,3.6,'open','王家紙馬'],
    [-1,-34,15,12,8,3.7,'warehouse'],[1,-54,24,12,7,4.0,'farm'],[1,-68,18,10,7,3.9,'shed'],
    [1,-73,43,10,6,4.4,'open'],[1,-100,19,10,7,4.6,'open'],[1,-102,45,12,7,4.9,'open'],
    [1,-116,15,11,8,4.9,'warehouse'],[1,-117,39,14,9,6.0,'inn','孫羊正店'],
    [1,-127,17,11,8,4.7,'open'],[1,-130,43,12,7,5.0,'open'],
    [1,-139,17,10,7,4.6,'open'],[1,-145,44,12,8,5.2,'pharmacy','趙太丞家'],
    [1,-154,23,10,7,4.2,'open'],[1,-159,39,11,8,4.8,'open'],
  ];
  for(const [side,oldZ,offset,w,d,h,mode,sign] of placements){
    const z=flowZ(oldZ);
    const facing=oldZ<-89&&offset>=37?Math.PI/2: mode==='farm'?.11*side:side*Math.PI/2;
    building(bank(side,z,offset),z,w,d,h,facing,mode,sign);
  }
  // Rebuild blocks behind and between the named frontages. Courtyards keep clear central space.
  const precincts=[
    {side:-1,min:106,max:155,interval:8.5,rows:[25,38],pattern:['farm','farm','shed']},
    {side:1,min:114,max:150,interval:9.2,rows:[29,45],pattern:['farm','shed','farm']},
    {side:1,min:37,max:101,interval:7.2,rows:[18,29,42],pattern:['warehouse','open','warehouse','farm']},
    {side:-1,min:12,max:66,interval:8.6,rows:[17,32],pattern:['open','shed','farm']},
    {side:-1,min:-26,max:10,interval:6.7,rows:[14,28],pattern:['open','open','shed','farm']},
    {side:1,min:-48,max:24,interval:5.3,rows:[16,30],pattern:['open','shed','open','farm']},
    {side:1,min:-79,max:-52,interval:6.7,rows:[17,40,55],pattern:['shed','open','farm']},
    {side:1,min:-163,max:-96,interval:4.7,rows:[15,28,43,60,76],pattern:['open','warehouse','shed','open','farm']},
    {side:-1,min:-76,max:-30,interval:8.6,rows:[17,29],pattern:['warehouse','open','farm']},
  ];
  for(const [quarter,precinct] of precincts.entries()){
    const {side,min,max,interval,rows,pattern}=precinct;
    for(const [row,offset] of rows.entries()) for(let slot=0;min+slot*interval<max;slot++){
      const z=flowZ(min+slot*interval)+Math.sin((slot+row)*1.31+quarter)*4+row*4.4;
      // Leave the streets transverse to the river and the gate approach unobstructed.
      if((slot+quarter+row*2)%7===0||Math.abs(z-gateZ)<15||Math.abs(z)<10) continue;
      const x=bank(side,z,offset+Math.sin(slot*.89+quarter)*2.1);
      const w=5.6+((quarter*7+slot*11+row*3)%9)*.72;
      const d=4.2+((quarter+slot*7+row*4)%7)*.61;
      const mode=pattern[(slot+row)%pattern.length];
      const height=mode==='farm'?2.35+(slot%5)*.19:3+(slot%6)*.37+(row===2?.33:0);
      const yaw=side*Math.PI/2+(slot%3-1)*.16+(row>2?Math.PI/2:0);
      const rx=(Math.abs(Math.cos(yaw))*w+Math.abs(Math.sin(yaw))*d)*.5+1.15;
      const rz=(Math.abs(Math.sin(yaw))*w+Math.abs(Math.cos(yaw))*d)*.5+1.1;
      const overlaps=groupLots.some(lot=>{
        const dx=(Math.abs(Math.cos(lot.yaw))*lot.w+Math.abs(Math.sin(lot.yaw))*lot.d)*.50;
        const dz=(Math.abs(Math.sin(lot.yaw))*lot.w+Math.abs(Math.cos(lot.yaw))*lot.d)*.50;
        return Math.abs(x-lot.x)<rx+dx&&Math.abs(z-lot.z)<rz+dz;
      });
      if(!overlaps) building(x,z,w,d,height,yaw,mode);
    }
  }

  // Short rows of attached workshops around the bridgeheads and deeper alleys.
  // Reserve a broad lane on each bank, the area outside the gate, and shop entrances.
  for(const [side,start,end,offsets] of [
    [-1,-104,107,[13,23,36,47]],[1,-108,124,[14,26,38,50]],
    [1,149,275,[12,51]],[-1,142,244,[19,39]],
    [1,-518,-316,[11,39,52,67,86]], [1,-246,-138,[32,46]],
    [-1,385,450,[47]],[1,366,445,[53]],
  ]){
    for(const offset of offsets) for(let slot=0;start+slot*10.3<end;slot++){
      const z=start+slot*10.3+Math.sin(offset*4+slot)*1.3;
      if(Math.abs(z)<8||slot%9===6||Math.abs(z+380)<9&&offset<49||Math.abs(z+471)<9&&offset<50) continue;
      const x=bank(side,z,offset+Math.cos(slot*7)*.7);
      const w=6+((offset+slot)%5)*.46,d=4.1+(slot%4)*.38;
      const crowded=groupLots.some(lot=>{
        const c=Math.abs(Math.cos(lot.yaw)),s=Math.abs(Math.sin(lot.yaw));
        return Math.abs(lot.x-x)<(lot.w*c+lot.d*s)*.56+d*.56+1.7&&
          Math.abs(lot.z-z)<(lot.w*s+lot.d*c)*.59+w*.61+.55;
      });
      if(crowded)continue;
      const rural=z>320;
      const mode=rural?'farm':offset>=46?['warehouse','farm','shed'][slot%3]:['open','shed','warehouse','open'][slot%4];
      const face=offset>40&&slot%3===2?-side:side;
      building(x,z,w,d,(rural?2.4:3.1)+(slot%5)*.32,face*Math.PI/2,mode);
    }
  }

  for(const [side,z,offset,style,call] of [
    [-1,-10,10,1,0],[-1,9,8,0,1],[-1,16,9,2,2],[-1,29,10,1,1],[-1,-25,9,0,3],[1,10,10,1,2],
    [1,-10,9,0,0],[1,-17,9,2,1],[1,-31,11,1,3],[1,44,9,2,0],[1,56,9,0,2],[1,78,9,2,1],
    [1,-97,27,2,1],[1,-115,28,1,0],[1,-123,29,2,2],[1,-133,28,1,3],[1,-145,31,2,3],
  ]) {
    const walkZ=flowZ(z);
    stall(bank(side,walkZ,offset),walkZ,side,style,call);
  }

  // A continuous brick platform with a clear gateway and a gallery around all four elevations.
  const wallHeight=6.45, opening=7.2, halfGate=opening/2, wallFront=5.8, crown=3.78;
  const wallSurface=mat('#a99573'), stoneCourse=mat('#705c45'), lining=mat('#756248');
  const portal=new T.Shape();
  portal.moveTo(-10.6,.10);portal.lineTo(-halfGate,.10);portal.lineTo(-halfGate,crown);
  portal.lineTo(-halfGate,4.57);portal.lineTo(halfGate,4.57);
  portal.lineTo(halfGate,.10);portal.lineTo(10.6,.10);
  portal.lineTo(8.73,wallHeight);portal.lineTo(-8.73,wallHeight);portal.closePath();
  const vaultGeometry=new T.ExtrudeGeometry(portal,{depth:2*wallFront,bevelEnabled:false,curveSegments:12});
  const vault=new T.Mesh(vaultGeometry,wallSurface);
  vault.name='东角子门 · 砖台与通道';
  vault.position.set(eastGateX,0,gateZ-wallFront);scene.add(vault);
  for(const direction of [-1,1]){
    for(let course=0;course<16;course++){
      const y=.27+course*.38;
      const outer=10.50-1.85*(y/wallHeight);
      const inner=y<4.57?halfGate:0;
      for(const side of [-1,1]){
        part(stoneCourse,block,eastGateX+side*(inner+outer)/2,y,gateZ+direction*(wallFront+.018),outer-inner,.017,.04);
        for(let offset=inner+.55+(course%2)*.46;offset<outer-.21;offset+=.91) {
          part(stoneCourse,block,eastGateX+side*offset,y+.185,gateZ+direction*(wallFront+.021),.016,.34,.043);
        }
      }
    }
    for(const side of [-1,1]){
      part(timber,block,eastGateX+side*3.67,2.32,gateZ+direction*5.85,.21,4.61,.31);
      part(lining,block,eastGateX+side*3.77,4.63,gateZ+direction*5.94,.44,.52,.43);
      part(dark,block,eastGateX+side*3.56,2.30,gateZ+direction*2.47,.13,4.41,4.87);
      for(let i=0;i<14;i++) part(board,block,eastGateX+side*3.48,2.31,gateZ+direction*(.18+.34*i),.05,4.36,.31);
      for(let y=.61;y<4.31;y+=1.31)part(dark,block,eastGateX+side*3.42,y,gateZ+direction*2.47,.12,.13,4.86);
    }
    for(let i=0;i<3;i++) part(i===1?plank:timber,block,eastGateX,4.65+.16*i,gateZ+direction*5.89,8.28+i*.24,.17,.37);
    part(board,block,eastGateX,5.36,gateZ+direction*5.87,3.39,.69,.25);
    for(let i=0;i<17;i++) part(lining,block,eastGateX+(i-8)*1.02,6.17,gateZ+direction*5.94,.52,.28,.46);
    for(let i=0;i<13;i++)part(timber,block,eastGateX,4.50,gateZ+(i-6)*.90,7.18,.16,.23);
  }
  for(const side of [-1,1]){
    const x=eastGateX+side*(halfGate+3.34);
    solids.push({x,z:gateZ,w:6.68,d:wallFront*2,h:wallHeight});
    const wing=side<0?17:178-eastGateX-9.55, axis=eastGateX+side*(9.55+wing*.5);
    part(masonry,block,axis,2.19,gateZ,wing,4.38,5.15);
    part(wallSurface,block,axis,4.47,gateZ,wing+.16,.26,5.66);
    for(let i=0;i<Math.floor(wing/2.05);i++){
      const p=axis-wing*.5+.81+i*2.05;
      for(const edge of [-1,1]) part(masonry,block,p,4.92,gateZ+edge*2.44,.91,.82,.65);
    }
    for(let level=.53;level<4.4;level+=.46) for(const dir of [-1,1]) {
      part(stoneCourse,block,axis,level,gateZ+dir*2.59,wing,.019,.036);
    }
    solids.push({x:axis,z:gateZ,w:wing,d:5.15,h:4.61});
    const tail=eastGateX+side*(9.6+wing-1.2);
    part(masonry,block,tail,2.04,gateZ-5.66,4.7,4.08,9.2);
    part(wallSurface,block,tail,4.19,gateZ-5.66,4.95,.26,9.37);
    for(let i=0;i<4;i++) part(masonry,block,tail+side*1.91,4.66,gateZ-2-i*2.03,.65,.74,.87);
    solids.push({x:tail,z:gateZ-5.66,w:4.7,d:9.2,h:4.32});
  }
  part(masonry,block,eastGateX,6.52,gateZ,18.27,.29,12.45);
  part(plank,block,eastGateX,6.73,gateZ,17.73,.27,11.78);
  building(eastGateX,gateZ,15.08,7.76,4.45,0,'tower','',6.81);
  for(const side of [-1,1]){
    for(let i=0;i<11;i++){
      const x=eastGateX-8.49+i*1.70;
      part(timber,post,x,7.30,gateZ+side*5.62,.11,1.04,.11);
      part(board,block,x,7.85,gateZ+side*5.62,.27,.12,.28);
    }
    for(let i=0;i<7;i++) part(timber,post,eastGateX+side*8.44,7.30,gateZ-5.28+i*1.76,.107,1.04,.107);
    for(const y of [7.12,7.68]){
      part(plank,block,eastGateX,y,gateZ+side*5.62,17.15,.097,.138);
      part(plank,block,eastGateX+side*8.44,y,gateZ,.126,.097,11.25);
    }
  }
  for(let i=0;i<24;i++){
    const stairZ=gateZ-17.50+i*.53, y=.14+(i+1)*.272;
    part(masonry,block,eastGateX-6.34,y/2,stairZ,3.25,y,.56);
    if(i%2===0) for(const side of [-1,1]){
      part(timber,post,eastGateX-6.34+side*1.48,y+.52,stairZ,.096,1.04,.096);
    }
  }
  for(const side of [-1,1]) branch(board,[eastGateX-6.34+side*1.48,1.30,gateZ-17.50],
    [eastGateX-6.34+side*1.48,7.74,gateZ-5.31],.074);
  solids.push({x:eastGateX-6.34,z:gateZ-11.36,w:3.25,d:12.74,h:6.8});

  extendQuarters({bank,part,mat,roof,block,post,jar,clay,straw,solids,lots:groupLots,gateX:eastGateX,gateZ,stall});
  // Tiles 11–13: covered loading bays, piled cargo, timber aprons, mooring
  // posts and plank runs. Leave the cart track landward of the posts open.
  for(const [i,z] of grainWharves.entries()){
    const x=bank(1,z,0);
    const length=[13.6,16.4,14.4,12.6,9.7][i];
    const ht=i%2?3.81:3.18;
    const hx=x+.94;
    const angle=Math.PI/2;
    part(plank,block,hx,.08,z,4.87,.33,length);
    part(i===3?straw:clay,roof,hx,ht,z,length*.965,3.08,5.77,angle);
    part(timber,block,hx,ht+1.13,z,.141,.154,length*.93);
    for(const sign of [-1,1]){
      const px=hx+sign*2.07;
      part(timber,block,px,ht-.11,z,.2,.24,length);
      for(let k=-2;k<=2;k++){
        const pz=z+k*length*.231;
        part(timber,post,px,(ht-.64)*.5,pz,.095,ht+.64,.095);
        part(board,block,px,ht-.22,pz,.39,.24,.39);
      }
      for(const h of [.63,1.18])part(board,block,hx,h,z+sign*length*.461,4.18,.107,.11);
      part(board,post,x-1.87,.14,z+sign*2.34,.123,1.32,.123);
      branch(timber,[x-1.87,.49,z+sign*2.34],[bank(1,z+sign*5.5,-3.76),.25,z+sign*5.5],.031);
    }
    for(let k=-5;k<=5;k++){
      if(Math.abs(k)<2)continue;
      const pz=z+k*length*.074;
      for(let j=0;j<4;j++){
        const px=hx-1.21+j*.76;
        if(i%2===0)part((k+j)%2?board:yellow,block,px,.58,pz,.70,.65,.75,.06*j);
        else part((k+j)%3?dark:plank,jar,px,.25,pz,.74,1.13,.73,k*.42);
        if(j===2)part(plank,block,px,.99,pz,.60,.39,.62);
      }
    }
    for(let k=-2;k<=2;k++)part(plank,block,x-2.65,.201,z+k*.286,3.45,.124,.26,0,.03);
    solids.push({x:hx,z,w:4.52,d:length,h:ht});
    groupLots.push({x:hx,z,w:length,d:4.87,yaw:angle,h:ht,mode:'quay'});
  }
  buildingCount=groupLots.length;
  // Open countryside and the harbour banks contain the conspicuous leaning and drooping willows from the source.
  const bark=mat('#635345'), fresh=mat('#8a9167',{side:T.DoubleSide}), deep=mat('#727e56',{side:T.DoubleSide});
  function willow(x,z,size,seed) {
    if(solids.some(s=>Math.abs(x-s.x)<s.w/2+.38&&Math.abs(z-s.z)<s.d/2+.38))return;
    trees.push({x,z,size,willow:true});
    solids.push({x,z,w:.48*size,d:.48*size,h:size*4});
    const lean=(seed%3-1)*.83;
    const trunk=(u,offset=0)=>[x+(lean*u*u+offset)*size,(.16+4.8*u)*size,z+(.36*u+Math.sin(u*2.6)*.28)*size];
    for(let i=0;i<8;i++) branch(bark,trunk(i/8),trunk((i+1)/8),(.232-i*.021)*size);
    const crown=trunk(.81);
    for(let index=0;index<9;index++){
      const a=index*2.399+seed, reach=1.58+(index*13%8)*.24;
      const stemStart=trunk(.43+index*.046);
      const bow=(u,angle=a,radius=reach)=>[crown[0]+Math.cos(angle)*radius*u*size,
        stemStart[1]+(1.71*Math.sin(u*2.11)+u*.05)*size,crown[2]+Math.sin(angle)*radius*u*size];
      for(let k=0;k<5;k++) branch(bark,k===0?stemStart:bow(k/5),bow((k+1)/5),(.063-k*.010)*size);
      const tip=bow(1);
      for(let fan=0;fan<5;fan++) {
        const angle=a+(fan-2)*.15;
        const hanger=1.02+fan*.15+(index%3)*.17;
        let from=tip;
        for(let segment=1;segment<=5;segment++){
          const q=segment*.2, drift=(.28+fan*.143)*q;
          const to=[tip[0]+Math.cos(angle)*drift*size,tip[1]-hanger*q*q*size,tip[2]+Math.sin(angle)*drift*size];
          branch(segment===1?bark:deep,from,to,(.016-segment*.0018)*size);
          for(const side of [-1,1]) {
            const d=.068*side*size;
            part(index%2?fresh:deep,leaf,to[0]+Math.cos(angle)*d,to[1]-.035*size,to[2]+Math.sin(angle)*d,
              .075*size,(.126+(segment%3)*.026)*size,.06*size,angle+side*.81,side*.30);
          }
          from=to;
        }
      }
    }
  }
  for(const [i,[side,z,offset,size]] of [
    [-1,153,9,1.22],[-1,143,6,1.44],[-1,129,10,1.18],[-1,113,6,1.14],[1,131,9,1.12],[1,111,11,1.23],
    [1,56,4.0,.93],[-1,36,5.2,.88],[-1,22,4.3,1.13],[1,22,4.2,1.03],
    [-1,-16,4.1,1.21],[1,-29,7.7,1.17],[1,-49,9,1.04],[1,-66,10,1.16],
    [1,-80,14,1.05],[1,-90,38,1.15],[1,-129,34,.83],
  ].entries()) willow(bank(side,flowZ(z),offset),flowZ(z),size,i+2);

  for(let i=0;i<32;i++){
    const side=i%2?1:-1,z=-228+i*19.4;
    if(Math.abs(z)<12||Math.abs(z+117)<8)continue;
    willow(bank(side,z,1.2+(i*7%5)*.45),z,.88+(i*11%7)*.086,i+6);
  }

  // A crooked cart track and strips of cultivated ground open out from the rural farmhouses.
  const path=mat('#b19b74'), stubble=mat('#9c9069');
  for(let i=0;i<=95;i++){
    const z=flowZ(111)+i*1.70,dir=-1;
    const x=bank(dir,z,13+8*Math.sin((z-flowZ(108))/flowZ(21)));
    const next=bank(dir,z+1,13+8*Math.sin((z-flowZ(108)+1)/flowZ(21)));
    part(path,block,x,.16,z,3.08,.061,2.15,Math.atan2(next-x,1));
  }
  for(let row=0;row<9;row++){
    const z=flowZ(132)+row*2.35;
    part(stubble,block,bank(-1,z,32),.166,z,12.2,.045,.24,Math.sin(row*.42)*.065);
  }

  streetLife({part,branch,mat,solids,vendors,trees,bank,center,width,deck});
  return {signMaps,buildingCount,lots:groupLots,trees};
}
