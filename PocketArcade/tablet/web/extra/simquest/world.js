/* Fabricated scene: one continuous board, a die under U1, independently
 * addressable vias, harnesses and the live net overlay. No external textures. */
'use strict';
window.Fabric=(()=>{
  const S=Space,{T,V,tau,scene,renderer,camera,player,ctl,rnd,clamp,settings,clock,color}=S;
  if(!T)return {};
  const A=Art,{group,box,sphere,add,cylinder,ring,rounded,mat,unlit,glow,canvasTex,instance,batch,cleanup}=A;
  const K=Silk,{L,D}=K,C=Circuit;
  const tin=mat('#bed4df',.82,.24),solder=mat('#9ba9b7',.77,.22),gold=mat('#edaf50',.78,.265),bright=mat('#f7c66f',.63,.22),
    innerGold=mat('#af7136',.68,.27),copper=mat('#b76632',.72,.3),black=mat('#161d26',.28,.58),plastic=mat('#232c3d',.23,.51),
    deep=mat('#0b1422',.21,.63),ceramic=mat('#ac7c46',.36,.45),alum=mat('#b2c7d1',.68,.26),
    teal=mat('#3dd0c4',.52,.28),mask=mat('#0c4850',.35,.57),lightblue=unlit('#82eaff'),ice=unlit('#c8ffef');
  let board,die,cover,view,model,sample,current,targets=[],labels=[],activePaths,silicon,probe,shadow,spot,contact,glints;
  let io=[],banks=[],cables,flash,explosion=0,layers=[],tm=0,previous='',portrait=false;
  const rand=rnd(167925);
  const worldScale={};
  const freeVector=V(),unit=V(0,1,0);
  function surface(p,w,d,tex,x=0,y=0,z=0,shiny=false){
    const m=new T.MeshStandardMaterial({map:tex,color:0xffffff,roughness:shiny?.68:.72,metalness:shiny?.23:.08,envMapIntensity:shiny?.33:.61});
    const plane=add(p,new T.PlaneGeometry(w,d),m,x,y,z);plane.rotation.x=-Math.PI/2;return plane;
  }
  function stamp(p,text,w,d,x,y,z,fill='#c4d6dc',rotate=0,bg='#0c1926'){
    const tex=canvasTex(384,112,(c,W,H)=>{
      c.fillStyle=bg;c.fillRect(0,0,W,H);c.font='bold '+Math.min(85,590/text.length)+'px Consolas,monospace';
      c.fillStyle=fill;c.textAlign='center';c.textBaseline='middle';c.fillText(text,W*.5,H*.51);
    });
    const a=surface(p,w,d,tex,x,y,z);a.rotation.z=rotate;return a;
  }
  function studio(){
    scene.background=color('#081822');
    scene.fog=new T.FogExp2('#092333',.0165);
    scene.add(new T.HemisphereLight('#cde8ff','#688fa4',1.06));
    for(const [x,y,z,c,f] of [[-6,13,10,0xffecd3,1.8],[4,7,-8,0x82ddff,1.55],[10,2,2,0xffdec3,1.09]]){
      const lamp=new T.DirectionalLight(c,f);lamp.position.set(x,y,z);scene.add(lamp);
    }
    // A small studio environment gives the metal cans and pin bevels real highlights.
    const env=canvasTex(512,256,(c,w,h)=>{
      const grad=c.createLinearGradient(0,0,0,h);
      for(const [s,col]of [[0,'#73899e'],[.23,'#bdd3d9'],[.465,'#23405b'],[.475,'#adcadd'],[.51,'#1e4962'],[.7,'#143544'],[1,'#070f21']])grad.addColorStop(s,col);
      c.fillStyle=grad;c.fillRect(0,0,w,h);
      for(const [x,y,a,b,col]of [[5,29,120,44,'#eef5ff'],[306,49,57,66,'#fffbea'],[157,13,28,91,'#fff4da'],[390,52,13,71,'#d3f8ff'],[193,116,105,9,'#fff7ef']]){
        c.fillStyle=col;c.fillRect(x,y,a,b);
      }
    });
    env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;
    const t=canvasTex(1024,1024,(g,w,h)=>{
      const b=g.createRadialGradient(w*.44,h*.35,0,w*.5,h*.5,w*.62);
      b.addColorStop(0,'#234154');b.addColorStop(.5,'#0b2834');b.addColorStop(1,'#071821');
      g.fillStyle=b;g.fillRect(0,0,w,h);
      for(let i=0;i<w;i+=16){
        g.strokeStyle=i%64===0?'#477d8e66':'#38637736';g.lineWidth=i%64===0?1.3:.7;
        g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);g.stroke();
      }
      for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){
        g.fillStyle='#6494ac88';g.fillRect(x-2,y-.5,4,1);g.fillRect(x-.5,y-2,1,4);
      }
      g.shadowColor='#010914';g.fillStyle='#020f18';g.shadowBlur=43;g.fillRect(301,368,418,287);
      g.shadowBlur=0;
    });
    const floor=add(scene,new T.PlaneGeometry(43,43),new T.MeshBasicMaterial({map:t}),0,-.61,0);floor.rotation.x=-Math.PI/2;
    const outer=add(scene,new T.PlaneGeometry(155,155),new T.MeshBasicMaterial({color:'#081720'}),0,-.64,0);outer.rotation.x=-Math.PI/2;
    const geo=new T.BufferGeometry(),arr=[];
    for(let i=0;i<570;i++){
      const a=rand()*tau,r=11+rand()*28;arr.push(Math.cos(a)*r,rand()*6-1,Math.sin(a)*r);
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));
    glints=new T.Points(geo,new T.PointsMaterial({color:'#6de9ff',size:.075,transparent:true,opacity:.72,map:A.glowTex,depthWrite:false,blending:T.AdditiveBlending}));
    scene.add(glints);
  }
  function laminate(p,dieMode){
    const body=group(p);
    rounded(body,L,.231,D,.082,dieMode?mat('#35336d',.67,.28):mask,0,-.125,0);
    rounded(body,L-.008,.038,D-.008,.016,dieMode?bright:innerGold,0,-.23,0);
    rounded(body,L-.012,.127,D-.012,.047,dieMode?mat('#141939',.43,.36):deep,0,-.306,0);
    box(body,L-.048,.012,D-.048,tin,0,-.29,0);
    const tex=canvasTex(3072,2048,dieMode?K.wafer:K.mask);
    tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    surface(body,L-.13,D-.13,tex,0,.003,0,true);
    if(dieMode)return;
    for(const [x,z]of K.sockets){
      cylinder(body,.386,.06,innerGold,x,.015,z,44);
      cylinder(body,.375,.037,bright,x,.047,z,44);
      ring(body,.305,.021,gold,x,.064,z).rotation.x=Math.PI*.5;
      cylinder(body,.258,.028,solder,x,.06,z,48);
      cylinder(body,.213,.036,deep,x,.066,z,48);
      cylinder(body,.15,.02,mat('#06111a',0,.7),x,.077,z,8);
      cylinder(body,.352,.27,innerGold,x,-.47,z,8);
    }
  }
  function leg(p,x,z,length,angle=0,w=.091){
    const g=group(p,x,0,z);
    g.rotation.y=angle;
    box(g,w*1.41,.033,length*.88,solder,0,.032,length*.29);
    box(g,w,.058,length*.52,tin,0,.071,length*.47);
    box(g,w,.219,length*.135,tin,0,.168,length*.22).rotation.x=-.28;
    box(g,w,.055,length*.39,tin,0,.261,length*.022);
  }
  function chipFace(){
    return canvasTex(848,848,(g,w,h)=>{
      const shade=g.createLinearGradient(60,0,w*1.1,h);
      shade.addColorStop(0,'#333e53');shade.addColorStop(.33,'#151e2f');shade.addColorStop(.74,'#141c29');shade.addColorStop(1,'#040d1b');
      g.fillStyle=shade;g.fillRect(0,0,w,h);
      for(let i=0;i<32600;i++){
        g.fillStyle=rand()<.45?'#69798a21':'#091b2454';g.fillRect(rand()*w,rand()*h,1.7,1.7);
      }
      g.strokeStyle='#576078';g.lineWidth=3;g.strokeRect(37,37,w-74,h-74);
      g.fillStyle='#aab8c6';g.beginPath();g.arc(86,88,15,0,tau);g.fill();
      g.save();g.translate(426,266);
      g.strokeStyle='#cfe4e7';g.lineWidth=19;g.lineCap='square';
      for(let i=0;i<3;i++){
        g.beginPath();g.moveTo(-74+i*54,44);g.lineTo(-26+i*54,-43);g.stroke();
      }
      g.restore();
      g.fillStyle='#d3e5ea';g.font='bold 94px "Segoe UI", sans-serif';g.textAlign='center';g.fillText('SimQuest',w*.5,449);
      g.fillStyle='#a9bcce';g.font='40px Consolas';g.fillText('SQ–32    /    VX-04',w*.5,545);
      g.font='34px Consolas';g.fillText('A2    0861   26.12',w*.5,608);
      g.fillStyle='#657891';
      for(let j=0;j<9;j++)for(let i=0;i<9;i++)if(rand()>.45)g.fillRect(693+i*10,682+j*10,8,8);
    });
  }
  function processor(p){
    const g=group(p,.32,0,-.15);
    const body=group(g);
    for(let side=0;side<4;side++){
      const pins=group(body);pins.rotation.y=side*Math.PI*.5;
      for(let i=0;i<22;i++)leg(pins,(i-10.5)*.141,1.69,.467,0,.078);
    }
    rounded(body,3.61,.24,3.61,.064,deep,0,.214,0);
    rounded(body,3.57,.092,3.57,.031,innerGold,0,.349,0);
    rounded(body,3.46,.077,3.46,.028,black,0,.4,0);
    for(let i=0;i<8;i++)for(let j=0;j<8;j++)box(body,.285,.05,.272,(i+j)%4===0?copper:teal,(i-3.5)*.324,.455,(j-3.5)*.32);
    cover=group(g);
    rounded(cover,3.63,.38,3.63,.108,plastic,0,.62,0);
    rounded(cover,3.45,.18,3.45,.059,black,0,.77,0);
    surface(cover,3.34,3.34,chipFace(),0,.867,0);
    for(const i of [-1,1])for(const j of [-1,1]){
      const node=box(cover,.26,.016,.045,tin,i*1.622,.812,j*1.715);
      node.rotation.y=.0;
    }
    batch(body);batch(cover);
  }
  function ic(p,x,z,w,d,n,id,m=black){
    const g=group(p,x,0,z);
    rounded(g,w,.39,d,.075,m,0,.29,0);
    box(g,w-.024,.048,d-.024,deep,0,.18,0);
    cylinder(g,.054,.026,solder,-w*.36,.491,-d*.36,13);
    for(const side of [-1,1])for(let i=0;i<n;i++)leg(g,w*.49*side,(i-(n-1)/2)*(d-.21)/n,.411,side*Math.PI*.5,.109);
    stamp(g,id,w*.83,.29,0,.493,-.089,'#b3c0cf');
    stamp(g,id==='SQ25Q'?'8M • 0421':'G7',w*.66,.17,0,.495,.176,'#929fb3');return g;
  }
  function cap(p,x,z,r,h,accent='#25586e'){
    const g=group(p,x,0,z);
    rounded(g,r*2.18,.129,r*2.18,.056,black,0,.085,0);
    cylinder(g,r,h-.145,mat(accent,.52,.27),0,h*.5+.045,0,36);
    for(const y of [.2,.25,h-.135,h-.082])ring(g,r,.019,tin,0,y,0).rotation.x=Math.PI*.5;
    cylinder(g,r*.986,.068,tin,0,h-.009,0,36);
    cylinder(g,r*.855,.046,alum,0,h+.014,0,36);
    for(let i=0;i<3;i++){
      const a=tau*i/3;
      box(g,.026,.015,r*.802,black,r*.37*Math.sin(a),h+.04,r*.37*Math.cos(a)).rotation.y=a;
    }
    for(let i=0;i<4;i++){
      const a=(i-1.5)*.117;
      box(g,.06,h-.435,.021,alum,Math.sin(a)*r,h*.5+.02,Math.cos(a)*r).rotation.y=a;
    }
  }
  function smd(p,x,z,a=0,k=1,kind=0){
    const g=group(p,x,0,z);g.rotation.y=a;g.scale.setScalar(k);
    box(g,.438,.064,.21,solder,0,.046,0);
    box(g,.26,.132,.205,kind===0?ceramic:kind===1?black:teal,0,.116,0);
    for(const s of [-1,1])box(g,.076,.125,.217,tin,s*.165,.109,0);
    if(kind===1)box(g,.04,.012,.15,alum,0,.184,0);
  }
  function usb(p){
    const a=group(p,-7.92,0,0);
    rounded(a,1.54,.628,1.864,.146,alum,0,.404,0);
    rounded(a,.162,.706,1.956,.071,tin,-.72,.399,0);
    rounded(a,.08,.51,1.726,.034,black,-.785,.398,0);
    rounded(a,.096,.13,1.334,.029,plastic,-.808,.393,0);
    for(let i=0;i<12;i++){
      const z=(i-5.5)*.101;
      box(a,.076,.043,.054,gold,-.846,.436,z);
      box(a,.31,.045,.059,tin,.836,.057,z);
    }
    for(let i of [-1,1]){
      box(a,.31,.022,.26,black,-.3,.716,i*.43);
      box(a,.061,.021,.253,tin,-.37,.728,i*.43);
      box(a,.626,.133,.221,solder,.13,.103,i*.958);
    }
    box(a,1.31,.012,.028,black,.03,.721,.006);
    for(const x of [-.46,.24])box(a,.042,.017,.289,black,x,.725,0);
  }
  function headers(p,x,z,n,rows,d=.35,a=0){
    const h=group(p,x,0,z);h.rotation.y=a;
    box(h,n*d,.282,d*rows,deep,0,.176,0);
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      const px=(i-(n-1)/2)*d,pz=(j-(rows-1)/2)*d;
      cylinder(h,.154,.3,plastic,px,.209,pz,8);
      box(h,.108,.77,.108,gold,px,.444,pz);
      cylinder(h,.079,.106,bright,px,.876,pz,4,.32).rotation.y=Math.PI/4;
    }
  }
  function connector(p){
    for(let i=0;i<28;i++){
      const x=(i-13.5)*.248;
      if(i===7)continue;
      box(p,.174,.026,1.036,bright,x,.029,5.121);
      box(p,.161,.032,.189,gold,x,.045,4.685);
      box(p,.17,.121,.039,gold,x,-.045,5.659);
    }
    const g=group(p,-5.92,0,4.1);
    rounded(g,2.48,.494,.8,.074,plastic,0,.277,0);
    for(let i=0;i<7;i++){
      const x=(i-3)*.33;
      box(g,.222,.031,.38,deep,x,.532,0);
      box(g,.148,.034,.27,innerGold,x,.534,0);
      box(g,.139,.084,.45,tin,x,.061,.39);
    }
    for(const i of [-1,1])for(let j=0;j<3;j++){
      const x=4.56+i*.592,z=1.53+(j-1)*.515;
      cylinder(p,.20,.166,black,x,.09,z,8);
      cylinder(p,.132,.22,gold,x,.267,z,12);
      cylinder(p,.085,.084,bright,x,.41,z,12);
    }
    stamp(p,'A  B  C',1.75,.22,4.56,.032,2.82,'#dae8ce',0,'#153619');
  }
  function coil(p){
    const g=group(p,-5.95,0,-2.98);
    rounded(g,1.45,.28,1.46,.076,black,0,.177,0);
    cylinder(g,.695,.72,mat('#334051',.64,.4),0,.545,0,32);
    for(let i=0;i<7;i++)ring(g,.693,.05,copper,0,.38+.073*i,0).rotation.x=Math.PI*.5;
    cylinder(g,.72,.146,plastic,0,.94,0,32);
    stamp(g,'4R7',.93,.347,0,1.016,0,'#e2e5d9',0,'#1c242e');
  }
  function crystal(p){
    const g=group(p,-3.62,0,-3.48);
    rounded(g,1.96,.133,.92,.06,black,0,.092,0);
    rounded(g,1.83,.357,.812,.174,alum,0,.324,0);
    stamp(g,'24.000',1.18,.32,0,.505,0,'#364155',0,'#9daeba');
    for(const i of [-1,1])box(g,.239,.077,.52,tin,i*.97,.071,0);
  }
  function fuse(p){
    const g=group(p,-5.93,0,-.13);
    rounded(g,1.23,.199,.52,.055,black,0,.126,0);
    for(let i of [-1,1]){
      rounded(g,.261,.276,.499,.041,tin,i*.456,.283,0);
      box(g,.092,.124,.31,gold,i*.39,.399,0);
    }
    const core=group(board,-5.93,.332,-.13);
    rounded(core,.844,.265,.323,.065,mat('#2ebfa7',.37,.24));
    box(core,.596,.015,.048,ice,0,.14,0);
    core.name='fuse-link';
  }
  function leds(p){
    for(let i=0;i<4;i++){
      const x=-1.87+i*.676,z=3.67;
      for(const s of [-1,1])box(p,.368,.124,.155,solder,x,.11,z-.19*s);
      box(p,.401,.117,.43,black,x,.056,z);
      const shell=rounded(board,.29,.16,.311,.037,unlit('#2d4f53'),x,.184,z);
      const halo=glow(board,'#55ffbb',1.65,x,.321,z,.85);
      io.push({shell,halo});
    }
  }
  function makePCB(){
    board=group(scene);board.name='PCB';const p=group(board);
    laminate(p,false);usb(p);coil(p);connector(p);crystal(p);fuse(p);leds(p);
    processor(board);ic(p,-4.3,-.86,.97,1.36,5,'VR33');ic(p,4.85,-2.5,1.6,2.57,10,'SQ25Q');
    cap(p,-6.55,2.03,.555,1.42);cap(p,-4.71,2.47,.547,1.39,'#263648');cap(p,-3.03,2.55,.43,1.17);
    headers(p,7.36,.22,16,2,.34,Math.PI*.5);headers(p,-.05,-4.07,10,2,.35);
    for(let i=0;i<11;i++){
      smd(p,2.96,(i-5)*.32-.6,0,.8,i%3===0?0:1);
      smd(p,-2.486,(i-5)*.32-.13,0,.77,i%3?0:1);
    }
    for(let i=0;i<9;i++){
      smd(p,-1.135+i*.361,-2.66,Math.PI/2,.97,i%2);
      smd(p,-1.116+i*.36,2.65,Math.PI/2,.9,i%3?1:0);
    }
    for(let i=0;i<4;i++){
      smd(p,2.5+i*.41,-4.41,Math.PI/2,1.06,1);
      smd(p,-5.14+i*.516,.593,Math.PI/2,1,i%2);
      smd(p,6.07+i*.45,3.94,Math.PI/2,.93,1);
    }
    for(let i=0;i<7;i++){
      smd(p,-7.43,-4.102+i*.31,0,.95,1);
      smd(p,6.52,-4.01+i*.301,0,.9,0);
    }
    for(let i=0;i<11;i++){
      const x=i%2?-2.96:3.34,z=-4.57+(i/2|0)*1.694;
      cylinder(p,.094,.055,gold,x,.038,z,15);
      cylinder(p,.051,.058,innerGold,x,.046,z,15);
    }
    for(let i=0;i<4;i++)smd(p,-6.95+i*.488,-1.45,Math.PI/2,.88,1);
    batch(p);
  }
  function wire(p,a,b,c,d,y,radius,m){
    const points=[];
    for(let i=0;i<=12;i++){
      const f=i/12;
      points.push(V(a+(c-a)*f,y+.44*Math.sin(Math.PI*f)+.1*f,b+(d-b)*f));
    }
    return A.tube(p,points,radius,m,5);
  }
  function dieCore(){
    die=group(scene);die.name='DIE';
    const p=group(die);
    laminate(p,true);
    const wires=group(die);layers.push(wires);
    for(let i=0;i<4;i++){
      const edge=group(p);edge.rotation.y=i*Math.PI/2;
      const flex=group(wires);flex.rotation.y=i*Math.PI/2;
      const n=i%2?19:30,span=i%2?8.015:5.1;
      for(let j=0;j<n;j++){
        const x=(j-(n-1)*.5)*.49;
        rounded(edge,.303,.092,.417,.024,gold,x,.065,span);
        rounded(edge,.237,.068,.224,.021,bright,x,.126,span);
        box(edge,.397,.120,.735,copper,x*1.045,.12,span+.965);
        wire(flex,x,span,x*1.045,span+.875,.142,.018,bright);
        cylinder(edge,.056,.065,tin,x,.165,span,8);
      }
    }
    const stack=group(die);layers.push(stack);
    for(const {x,z,id} of C.blocks){
      const [w,d]=({PLL:[3.54,2.87],ALU:[3.38,4.15],SRAM:[4.16,4.81],BUS:[5.18,1.44],'I/O':[3.13,3.34]})[id];
      rounded(p,w,.148,d,.061,mat('#111d35',.45,.26),x,.105,z);
      rounded(p,w-.083,.073,d-.091,.02,copper,x,.186,z);
      rounded(stack,w-.24,.093,d-.26,.02,mat('#172544',.36,.34),x,.269,z);
      for(let j=0;j<10;j++)for(const side of [-1,1]){
        const u=x+(j-4.5)*(w-.4)/10;
        box(stack,.10,.076,.174,gold,u,.321,z+side*(d*.5-.15));
      }
    }
    const g=group(die);layers.push(g);
    const chipGold=mat('#ffbb77',.66,.29);
    // A square spiral inductor on top metal next to the oscillator delay cells.
    const coilTrace=[];
    for(let j=0;j<6;j++){
      const r=1.035-j*.136;
      for(const [x,z]of [[-r,-r],[r,-r],[r,r],[-r+.135,r]])coilTrace.push([-5.146+x,.435,-2.43+z]);
    }
    for(let j=1;j<coilTrace.length;j++){
      const [x,y,z]=coilTrace[j-1],[a,b,c]=coilTrace[j];
      box(g,Math.abs(x-a)+.074,.055,Math.abs(z-c)+.074,chipGold,(x+a)/2,y,(z+c)/2);
    }
    for(let i=0;i<7;i++)box(g,.416,.085,.19,teal,-3.576,.394,-3.235+i*.265);
    const bank=group(g,4.05,0,-1.22);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const cell=group(bank,(i-1.5)*.93,.336,(j-1.5)*1.063);
      rounded(cell,.84,.114,.968,.022,mat('#23365c',.67,.35));
      for(let k=0;k<11;k++)box(cell,.038,.069,.825,k%3?tin:gold,(k-5)*.067,.089,0);
      const led=box(cell,.78,.039,.047,lightblue,0,.137,.385);
      banks.push(led);led.userData.i=j*4+i;
    }
    for(let j=0;j<8;j++)for(let i=0;i<6;i++){
      const x=-.9+(i-2.5)*.492,z=-.32+(j-3.5)*.438;
      box(g,.418,.136,.338,mat('#3f507a',.61,.28),x,.398,z);
      for(let k=0;k<3;k++)box(g,.087,.04,.262,k===1?copper:tin,x+(k-1)*.119,.48,z);
      if((j+i)%3===0)box(g,.042,.034,.274,lightblue,x+.116,.512,z);
    }
    for(let j=0;j<7;j++)for(let i=0;i<6;i++){
      const x=-4.81+(i-2.5)*.416,z=2.46+(j-3)*.39;
      cylinder(g,.154,.083,gold,x,.392,z,8);
      sphere(g,.108,tin,x,.472,z,10);
    }
    for(let i=0;i<11;i++)box(g,4.66,.041,.058,i%4?chipGold:teal,1.9,.385,3.01+(i-5)*.083);
    for(let j=0;j<2;j++)for(let i=0;i<29;i++){
      const z=-4.246+i*.291,x=j?.24+.88:-3.01;
      cylinder(p,.044,.269,gold,x,.18,z,8);
    }
    batch(p);batch(stack);
    // Keep the individual SRAM indicator rails dynamic across parity writes.
    banks.forEach(el=>{el.visible=false});
    batch(g);banks.forEach(el=>{el.visible=true});
    die.visible=false;
  }

  // Bond wires all share the same finish. Store a single indexed strip set.
  function combineWires(node){
    const positions=[],normals=[],indices=[],old=[];
    node.updateWorldMatrix(true,true);
    const inv=node.matrixWorld.clone().invert();
    node.traverse(o=>{
      if(!o.isMesh)return;
      const geo=o.geometry,offset=positions.length/3;
      geo.applyMatrix4(o.matrixWorld.clone().premultiply(inv));
      positions.push(...geo.attributes.position.array);normals.push(...geo.attributes.normal.array);
      for(const i of geo.index.array)indices.push(offset+i);
      old.push(o);
    });
    for(const o of old){o.geometry.dispose();o.removeFromParent()}
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geom.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geom.setIndex(indices);
    add(node,geom,bright);
  }
  const size={
    J1:[1.48,2.02],F1:[1.32,.62],U2:[1.35,1.64],C1:[1.17,1.17],C2:[1.17,1.17],C3:[.94,.94],
    X1:[1.79,1.04],U1:[3.72,3.72],U3:[1.88,2.55],J2:[1.61,1.59],D1:[2.56,.58],J3:[.83,5.65],
    PLL:[3.54,2.87],ALU:[3.38,4.15],SRAM:[4.16,4.81],BUS:[5.18,1.44],'I/O':[3.13,3.34]
  };
  function floorAt(x,z){
    let y=.03;
    for(const a of targets){
      const [w,d]=size[a.id];
      if(Math.abs(x-a.x)<w*.5+.09&&Math.abs(z-a.z)<d*.5+.09)y=Math.max(y,top(a));
    }
    if(!silicon){
      if(Math.abs(x)<1.96&&Math.abs(z+4.07)<.51)y=.89;
      if(Math.abs(x+5.92)<1.34&&Math.abs(z-4.1)<.54)y=.62;
      if(Math.abs(x+5.99)<1.08&&Math.abs(z+2.79)<1.18)y=1.23;
    }
    return y;
  }
  function top(a){
    return a.h+(silicon?explosion*1.53:a.id==='U1'?explosion*2.12:a.id==='J2'?.31:0);
  }
  function harness(){
    const key=model.pins.join('-');
    if(cables&&previous===key)return;
    if(cables)cleanup(cables);
    previous=key;cables=group(board);
    model.pins.forEach((end,i)=>{
      if(end<0)return;
      const path=[],c=['#71ddff','#ffb655','#75e5a5'][i];
      for(let j=0;j<=14;j++){
        const r=j/14;
        path.push(V(4.56+1.184*(r-.5),.41+(.295+i*.19)*Math.sin(r*Math.PI),1.53+((i-1)*(1-r)+(end-1)*r)*.515));
      }
      A.tube(cables,path,.066,mat(c,.28,.34,.14));
      for(let k of [0,14]){
        const {x,y,z}=path[k];cylinder(cables,.115,.14,plastic,x,y+.036,z,12);
        cylinder(cables,.098,.06,unlit(c),x,y+.117,z,12);
      }
    });
  }
  function buildNet(p,defs,wafer){
    const nets=group(p);nets.position.y=wafer?.377:.04;
    const hot=[];
    for(const node of wafer?C.blocks:C.components){
      const sprite=glow(p,'#4affff',3.3,node.x,node.h+.1,node.z,.9);
      sprite.material.depthTest=false;sprite.renderOrder=6;sprite.visible=false;
      hot.push({node,sprite});
    }
    const paths=defs.map(({name,path,color:c})=>{
      const unit=group(nets),rail=group(unit),ramps=[];
      const fill=unlit(c),n=path.length;
      let length=0;
      for(let i=1;i<n;i++){
        const [x,z]=path[i-1],[u,v]=path[i],l=Math.hypot(u-x,v-z);
        ramps.push({start:length,x,z,dx:(u-x)/l,dz:(v-z)/l});length+=l;
        box(rail,l+.029,.019,.055,fill,(x+u)*.5,0,(z+v)*.5).rotation.y=-Math.atan2(v-z,u-x);
      }
      batch(rail);
      const m=new T.MeshBasicMaterial({color:c,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending});
      
      const width=.155;
      for(let i=0;i<ramps.length;i++){
        const {start,x,z,dx,dz}=ramps[i],l=(ramps[i+1]?.start||length)-start;
        box(rail,l,.019,width,m,x+dx*l/2,.006,z+dz*l/2).rotation.y=-Math.atan2(dz,dx);
      }
      const nParticles=Math.ceil(length/1.39);
      return {name,unit,rail,ramps,length,nParticles};
    });
    const count=paths.reduce((sum,a)=>sum+a.nParticles,0);
    const dots=instance(nets,A.geometry('bit',()=>new T.SphereGeometry(1,8,6)),unlit('#ffffff'),count,(o,i)=>'#eaffee');
    dots.frustumCulled=false;dots.instanceMatrix.setUsage(T.DynamicDrawUsage);
    return {paths,dots,hot,nets};
  }
  const dummy=new T.Object3D();
  function paintNet(){
    const {dots,paths,nets}=activePaths;
    let total=0;
    nets.position.y=(silicon?.38:0)+(view==='signal'?.102:.04)+(silicon?explosion*.8:explosion*.14);
    for(const {name,unit,ramps,length,nParticles}of paths){
      if(!unit.visible)continue;
      const speed=name==='CLK'?clamp(sample.freq/36,.8,5.2):name==='5V'||name==='F1'?1.55:2.3;
      for(let k=0;k<nParticles;k++){
        const x=((k/nParticles)*length+tm*speed)%length;
        let a=ramps.length-1;while(a>0&&ramps[a].start>x)a--;
        const {start,x:u,z:v,dx,dz}=ramps[a];
        dummy.position.set(u+(x-start)*dx,.056,v+(x-start)*dz);
        const r=view==='signal'?.064:.046;
        dummy.scale.set(r*1.83,r,r);dummy.rotation.y=-Math.atan2(dz,dx);
        dummy.updateMatrix();dots.setMatrixAt(total++,dummy.matrix);
      }
    }
    dots.count=total;dots.instanceMatrix.needsUpdate=true;
  }
  function updateNets(){
    const live={ '5V':true,F1:sample.vin,'3V3':sample.rail,REG:sample.rail,C1:sample.rail,C3:sample.rail,
      CLK:silicon?sample.freq:sample.output,DATA:sample.output,OUT:sample.output&&sample.link,BUS:sample.link&&sample.stable,LED:sample.valid};
    for(const path of activePaths.paths){
      const {name,unit,rail}=path;
      const cut=model.cuts?.some(id=>C.broken.some(b=>b.id===id&&b.name===name));
      path.powered=!!live[name]&&!cut;
      unit.visible=path.powered&&view!=='heat';rail.visible=view==='signal'||view==='layers';
    }
    for(const {node,sprite}of activePaths.hot){
      const t=sample.temperature(node.id),q=clamp((t-25)/48,0,1);
      sprite.visible=view==='heat';
      sprite.material.color.setHSL(.58*(1-q),.98,.51);
      sprite.material.opacity=.64+q*.83;
      sprite.scale.setScalar(2.9+2*q);
    }
    board.getObjectByName('fuse-link').visible=model.fuse;
    const signal=[sample.output,sample.stable,sample.link&&sample.output,sample.valid];
    io.forEach(({shell,halo},i)=>{
      const ok=signal[i];
      shell.material=unlit(ok?'#87ffd4':sample.vin?'#fa794e':'#374857');halo.visible=ok;
    });
    banks.forEach((led,i)=>{led.material=model.cells[i]?lightblue:unlit('#29466b')});
    harness();
  }

  // Use the very same polyline segments for copper, picking and motion.
  // Do not interpolate through the centre of a right-angle bend.
  let inspected=null,cursor=null,cable=null;
  function pathNamed(name){return activePaths.paths.find(p=>p.name===name)}
  function wirePosition(name,t,out){
    const {length,ramps}=pathNamed(name),s=clamp(t,0,1)*length;
    let i=ramps.length-1;while(i>0&&ramps[i].start>s)i--;
    const {x,z,start,dx,dz}=ramps[i];
    return out.set(x+(s-start)*dx,0,z+(s-start)*dz);
  }
  function hitWire(point){
    let result=null,best=.10;
    for(const {name,length,ramps} of activePaths.paths){
      for(let i=0;i<ramps.length;i++){
        const {start,x,z,dx,dz}=ramps[i],end=ramps[i+1]?.start??length;
        const d=clamp((point.x-x)*dx+(point.z-z)*dz,0,end-start);
        const off=Math.hypot(point.x-x-dx*d,point.z-z-dz*d);
        if(off<best){best=off;result={name,t:(start+d)/length}}
      }
    }
    return result;
  }
  function inspectPath(name){
    if(inspected){cleanup(inspected);inspected=null;cursor=null;cable=null}
    if(!name)return;
    const path=pathNamed(name);
    inspected=group(activePaths.nets);inspected.name='inspected-wire';cable=path;
    const tint=path.powered?'#ffdc72':'#ff6479';
    for(const width of [.26,.043]){
      const m=new T.MeshBasicMaterial({color:tint,opacity:width>.1?.29:.99,
        depthWrite:false,depthTest:false,transparent:true});
      for(let i=0;i<path.ramps.length;i++){
        const {x,z,dx,dz,start}=path.ramps[i],l=(path.ramps[i+1]?.start??path.length)-start;
        const strip=box(inspected,l+.022,.018,width,m,x+dx*l*.5,.068,z+dz*l*.5);
        strip.rotation.y=-Math.atan2(dz,dx);strip.renderOrder=width>.1?6:7;
      }
    }
    cursor=group(inspected);
    const m=new T.MeshBasicMaterial({color:tint,depthTest:false,depthWrite:false,transparent:true});
    const loop=ring(cursor,.244,.029,m);loop.rotation.x=Math.PI/2;loop.renderOrder=9;
    const dot=sphere(cursor,.089,m,0,.051,0,12);dot.renderOrder=9;
    const halo=glow(cursor,tint,1.17,0,.1,0,.9);halo.material.depthTest=false;halo.renderOrder=8;
  }
  function setCursor(t){
    if(cursor){wirePosition(cable.name,t,cursor.position);cursor.position.y=.11}
  }
  const plane=new T.Plane(unit,0),bounds=new T.Box3(),hitTest=V(),pickPoint=V();
  function pick(ray){
    let id,dist=Infinity;
    for(const a of targets){
      const [w,d]=size[a.id];
      bounds.min.set(a.x-w*.5-.09,.01,a.z-d*.5-.09);bounds.max.set(a.x+w*.5+.09,top(a)+.09,a.z+d*.5+.09);
      if(!ray.intersectBox(bounds,hitTest))continue;
      const range=hitTest.distanceToSquared(ray.origin);
      if(range<dist){id=a.id;dist=range}
    }
    if(id)return {id};
    if(!ray.intersectPlane(plane,pickPoint)||Math.abs(pickPoint.x)>L/2||Math.abs(pickPoint.z)>D/2)return {};
    pickPoint.y=floorAt(pickPoint.x,pickPoint.z)+.84;
    return {point:pickPoint,wire:view==='signal'?hitWire(pickPoint):null};
  }
  let scanner,ping,echo,probeLight,lastPing=-9;
  function scannerKit(){
    scanner=group(scene);
    const marker=group(scanner);
    marker.rotation.x=-Math.PI/2;
    for(let k=0;k<3;k++)ring(marker,.36,.024,unlit('#ffb149'),0,0,0,k*tau/3,1.53,22);
    echo=glow(scanner,'#ff7318',1.75,0,.07,0,.73);
    for(const side of [-1,1]){
      const tooth=box(scanner,.173,.042,.082,unlit('#ffe5a5'),side*.105,0,side*.028);
      tooth.rotation.y=side*.34;
    }
    scanner.visible=false;
    ping=ring(scene,1,.004,new T.MeshBasicMaterial({color:'#8ef7ff',transparent:true,opacity:.6,depthWrite:false,depthTest:false}),0,0,0,0,tau,64);
    ping.rotation.x=-Math.PI/2;ping.visible=false;
    probeLight=glow(scene,'#69efff',1,0,0,0,.65);
    probeLight.visible=false;
  }
  function pingProbe(fixed=false){
    lastPing=clock.t;ping.position.copy(player);ping.position.y-=.22;
    ping.material.color.set(fixed?'#8dffae':'#60f3ff');
  }
  function locate(point,range,altitude){
    const active=point&&range<2.5;
    scanner.visible=!!active;probeLight.visible=!!point&&ctl.mode!==2;
    if(point){
      probeLight.position.copy(player);probeLight.material.opacity=clamp(1.05-range*.11,.09,.84);
      if(active){
        scanner.position.copy(point);scanner.position.y=altitude+.078;
        scanner.rotation.y=tm*1.16;echo.material.opacity=.5+.18*Math.sin(5.5*tm);
        scanner.scale.setScalar(1+Math.sin(tm*3.85)*.11);
      }
    }
    const t=clock.t-lastPing;
    ping.visible=t>=0&&t<.9;
    if(ping.visible){ping.scale.setScalar(.4+t*7);ping.material.opacity=.82*(1-t/.9)}
  }
  function init(){
    studio();makePCB();scannerKit();
    worldScale.board=buildNet(board,K.routes,false);
    probe=A.probe(scene,true);probe.body.scale.setScalar(.72);
    shadow=group(scene);shadow.rotation.x=Math.PI/2;
    ring(shadow,.154,.012,lightblue);
    contact=group(scene);spot=group(contact);spot.rotation.x=-Math.PI/2;
    for(let i=0;i<4;i++)ring(spot,.75,.014,unlit('#ffca65'),0,0,0,i*tau/4,.88,18);
    flash=glow(contact,'#ff941d',1.74,0,.05,0,.48);
    Object.assign(ctl,{home:[.27,.86,20],follow:5.3,limit:[-8.57,8.57,.32,8.6,-5.68,5.68],move:4.19,min:3,max:38});
  }
  function resize(w,h){
    const old=portrait;
    portrait=w/h<.83;
    ctl.home=portrait?[1.48,1.245,silicon?25.7:24.5]:silicon?[.225,.953,22.39]:[.29,.89,21.25];
    if(old!==portrait&&ctl.mode===0&&board)S.cameraMode(0,true);
  }
  function framing(aspect){return portrait?Math.max(1,.695/aspect):Math.max(1,1.337/aspect)}
  function show(isDie){
    silicon=isDie;
    if(silicon&&!die){
      dieCore();combineWires(layers[0]);
      worldScale.die=buildNet(die,K.dieRoutes,true);
    }
    board.visible=!silicon;if(die)die.visible=silicon;
    activePaths=silicon?worldScale.die:worldScale.board;
    targets=silicon?C.blocks:C.components;
    resize(S.width,S.height);
    player.set(...(silicon?[-1,1.96,3.51]:[-6.98,1.41,1.17]));
    explosion=0;paintLayers(0);probe.craft.rotation.y=silicon?.19:-.45;
  }
  function sync(state,reading,mode,chosen,goal){
    model=state;sample=reading;view=mode;
    current=targets.find(a=>a.id===chosen);
    const hot=view==='heat';
    labels=[];S.clearMarks();
    const order=targets.slice().sort((a,b)=>Number(b.id===goal)-Number(a.id===goal)||(hot?(sample.temperature(b.id)-sample.temperature(a.id)):0)||Number(b.id===chosen)-Number(a.id===chosen)||Number(b.id==='U1')-Number(a.id==='U1'));
    for(const a of order){
      const lead=goal===a.id,sel=a===current,t=sample.temperature(a.id),high=t>=54;
      const text=hot?t.toFixed(1)+'°':lead||sel||a.id==='U1'?a.name:'';
      const m=S.mark(a.id,V(a.x,top(a),a.z),'<b>'+a.id+'</b>'+(text?'<span>'+text+'</span>':''),a.id+' '+a.name,'part'+(lead?' lead':'')+(sel?' target':'')+(hot?' heat':'')+(high&&hot?' hot':''));
      m.goal=lead;m.declutter=true;m.dock=true;m.gapY=hot?28:35;m.gapX=hot?76:86;
      labels.push({a,m,lead,sel});
    }
    contact.visible=!!current;
    updateNets();
  }
  function paintLayers(t){
    cover.position.y=2.12*t;
    if(!die)return;
    layers[0].position.y=t*1.28;layers[1].position.y=t*.72;layers[2].position.y=t*1.53;
  }
  function step(dt){
    const low=settings.motion==='low';
    if(!low)tm+=dt;
    const goal=view==='layers'?1:0;
    if(explosion!==goal){
      explosion+=(goal-explosion)*(low?1:1-Math.exp(-dt*6));
      if(Math.abs(goal-explosion)<.003)explosion=goal;
      paintLayers(explosion);
    }
    player.y=Math.max(player.y,floorAt(player.x,player.z)+.21);
    if(ctl.tracking){
      const d=freeVector.subVectors(ctl.tracking.goal,player);
      if(d.x*d.x+d.z*d.z>.02)probe.craft.rotation.y=Math.atan2(-d.x,-d.z);
    }else if(ctl.mode===1)probe.craft.rotation.y=ctl.yaw;
  }
  function paint(){
    probe.body.visible=shadow.visible=ctl.mode!==2;
    if(probe.body.visible){
      probe.body.position.copy(player);probe.body.position.y+=.025*Math.sin(tm*3.6);
      probe.halo.rotation.z=tm*.9;
      shadow.position.set(player.x,floorAt(player.x,player.z)+.054,player.z);
    }
    if(current){
      contact.position.set(current.x,top(current)+.105,current.z);
      spot.rotation.z=tm*.65;
      spot.scale.setScalar(clamp(Math.max(...size[current.id])*.53,.64,1.8));
      flash.material.opacity=.23+.071*Math.sin(tm*3.6);
    }
    for(const {a,m,lead,sel} of labels){
      const close=ctl.mode!==0||ctl.r<13,dist=camera.position.distanceToSquared(m.pos);
      m.visible=lead||sel||view==='heat'||close&&dist<148||silicon||['U1','J2','U3','X1','D1'].includes(a.id);
      m.pos.y=top(a);
      m.lift=ctl.mode===0?.72:ctl.mode===1?.41:.16;
      if(ctl.mode===2&&dist<.34)m.visible=false;
    }
    paintNet();
  }
  return {init,show,step,sync,paint,pick,top,floorAt,resize,framing,locate,pingProbe,wirePosition,pathNamed,inspectPath,setCursor,get targets(){return targets}};
})();

