// Each figure has independently movable shoulders, hips and knees. Feet rest on Y=0.
(function(I,G){
  const {PI,cos,sin}=Math;
  const {olive,green,steel,glass,white,sand,trim,rubber,yellow,red,blue}=I.paint;
  const colors={squad:0x546b48,alpine:0xb2b9ad,para:0x5c7850,corpsman:0x99a589,sapper:0xc6a45e,guard:0x3f565e,signals:0x687148};
  function soldier(key,side=1,index=0){
    const team=side===1?blue:0xff5946,cloth=colors[key],helmet=key==='corpsman'?white:key==='sapper'?yellow:cloth;
    const vest=key==='alpine'?0x677064:0x3e4d3d;
    const root=new G.Group();root.name='Soldier_'+key;
    const b=new I.Batch();
    const body=(batch,name,parent,x,y,z,joint)=>{
      const o=batch.mesh(I.surface);o.name=name;o.position.set(x,y,z);
      if(joint)o.userData.joint=joint;
      parent.add(o);return o;
    };
    // Body, belt, webbing and field pack.
    b.ell(0,1.269,0,.297,.241,.232,cloth,12);
    b.ell(0,1.661,0,.361,.486,.241,cloth,14);
    b.cyl(0,1.571,0,.326,.279,.592,vest,12);
    b.cyl(0,1.264,0,.324,.318,.113,rubber,12);
    b.box(0,1.253,-.319,.165,.099,.049,steel);
    b.box(0,1.627,-.283,.429,.53,.112,olive);
    b.box(0,1.814,-.351,.277,.082,.031,team);
    for(let j=-1;j<=1;j++){
      b.box(.173*j,1.472,-.334,.158,.242,.117,j===0?green:cloth);
      b.box(.173*j,1.523,-.398,.159,.061,.029,trim);
    }
    for(let d of [-1,1]){
      b.line(d*.219,1.959,.151,d*.219,1.801,-.23,.071,vest);
      b.box(d*.311,1.277,.045,.143,.211,.224,green);
    }
    b.box(0,1.643,.315,.494,.639,.304,vest);
    b.box(0,1.685,.482,.407,.284,.074,cloth);
    if(key==='signals'){
      b.line(.163,1.786,.4,.21,2.935,.517,.021,rubber);
      b.line(-.14,1.735,.41,-.191,2.637,.521,.018,steel);
      b.box(0,1.666,.541,.29,.26,.045,glass);
    }else if(key==='alpine'||key==='para'){
      b.cyl(0,1.914,.406,.131,.131,.71,sand,12,0,0,PI*.5);
      for(let d of [-1,1])b.cyl(d*.199,1.914,.406,.137,.137,.063,rubber,12,0,0,PI*.5);
    }else if(key==='corpsman'){
      b.box(0,1.659,.54,.4,.36,.049,white);
      b.box(0,1.659,.577,.239,.076,.031,red);b.box(0,1.659,.578,.076,.241,.031,red);
    }else if(key==='sapper'){
      for(let i=0;i<3;i++)b.box(0,1.54+i*.132,.572,.421,.058,.077,yellow);
    }
    b.cyl(0,2.002,0,.133,.148,.217,rubber);
    body(b,'Torso',root,0,0,0);
    const head=new I.Batch();
    const skin=[0xba805d,0x92583c,0xcd946d,0x744230][index%4];
    head.ell(0,.214,-.018,.213,.264,.209,skin,14);
    head.ell(0,.105,-.078,.21,.155,.188,vest,12);
    head.ell(0,.342,0,.257,.213,.267,helmet,16);
    head.cyl(0,.324,-.023,.265,.279,.046,vest,18);
    head.ell(0,.253,-.175,.228,.092,.093,rubber,14);
    head.ell(0,.262,-.195,.216,.066,.089,0x34687d,14);
    head.box(0,.255,-.278,.028,.073,.012,0x24343f);
    head.box(0,.414,-.226,.15,.072,.038,team);
    for(let d of [-1,1])head.ell(d*.221,.192,.03,.064,.115,.11,green,10);
    if(key==='corpsman'){
      head.box(0,.439,-.252,.122,.041,.02,red);head.box(0,.439,-.252,.042,.124,.02,red);
    }
    const h=body(head,'Head',root,0,1.983,0);h.rotation.y=(index%3-1)*.119;
    for(let d of [-1,1]){
      const suffix=d>0?'Left':'Right',thigh=new I.Batch(),shin=new I.Batch(),arm=new I.Batch();
      thigh.cyl(0,-.231,0,.165,.139,.543,cloth,10);
      thigh.ell(d*.121,-.267,.015,.073,.179,.142,vest,8);
      thigh.ell(0,-.506,-.045,.15,.17,.161,cloth,10);
      const hip=body(thigh,'Hip_'+suffix,root,d*.174,1.189,0,{part:'hip',side:d});
      shin.cyl(0,-.25,.034,.139,.096,.487,cloth,11);
      shin.ell(0,-.037,-.116,.131,.139,.078,vest,10);
      shin.cyl(0,-.474,.023,.126,.14,.225,rubber,12);
      shin.ell(0,-.579,-.071,.145,.108,.231,rubber,12);
      shin.box(0,-.648,-.067,.268,.059,.438,0x24251f);
      const knee=body(shin,'Knee_'+suffix,hip,0,-.51,0,{part:'knee',side:d});
      knee.rotation.x=.067;
      arm.ell(0,-.051,0,.143,.179,.162,cloth,10);
      arm.cyl(.027*d,-.209,0,.129,.11,.363,cloth,10,0,0,d*.13);
      arm.cyl(.024*d,-.156,0,.141,.134,.108,team,12,0,0,d*.13);
      arm.ell(.049*d,-.38,0,.126,.112,.127,vest,10);
      arm.line(d*.045,-.391,0,-d*.045,-.65,-.203,.101,cloth,10);
      arm.ell(-d*.066,-.697,-.224,.108,.139,.108,rubber,10);
      body(arm,'Shoulder_'+suffix,root,d*.399,1.842,0,{part:'arm',side:d});
    }
    if(key==='guard'&&index===0){
      const staff=new I.Batch();
      staff.line(-.494,.23,-.32,-.494,3.91,-.32,.036,steel);
      staff.box(.112,3.49,-.319,1.221,.802,.047,team);
      staff.box(-.28,3.49,-.35,.096,.69,.036,white);
      body(staff,'Standard',root,0,0,0);
    }
    return root;
  }

  function parachute(side){
    const b=new I.Batch(),c=side===1?blue:red;
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      b.add(new G.SphereGeometry(1,6,6,a,PI/4,0,1.242).scale(2.61,1.51,2.61),j%2?olive:c,0,4.92,0);
      b.line(-2.471*cos(a),5.394,2.471*sin(a),-.259*cos(a),1.871,.26*sin(a),.024,sand);
    }
    const o=b.mesh(I.surface);o.name='Canopy';o.userData.canopy=true;return o;
  }
  function platoon(key,side){
    const root=new G.Group();root.name='Team_'+key;
    const count=key==='squad'||key==='guard'?4:key==='para'?2:3;
    for(let i=0;i<count;i++){
      const member=soldier(key,side,i);
      if(count===4)member.position.set((i%2-.5)*1.765,0,i<2?-1.021:1.021);
      if(count===3)member.position.set((i-1)*1.543,0,i===1?-.862:.683);
      if(count===2){member.position.set((i-.5)*5.485,0,i*.76);member.add(parachute(side));}
      member.userData.figure=i+1;
      root.add(member);
    }
    return root;
  }
  function pose(joint,phase,stride){
    const d=joint.side,s=sin(phase)*d;
    if(joint.part==='arm')return -.147-.43*s*stride;
    if(joint.part==='hip')return (.54*s+.113)*stride;
    return -.064-.717*Math.max(0,cos(phase)*d)*stride;
  }
  function animate(group,t,walk,airborne=true){
    for(const member of group.children){
      if(!member.userData.figure)continue;
      const phase=t*8.28+member.userData.figure*1.23;
      member.position.y=(walk?.057*Math.abs(cos(phase)):.012*sin(phase*.22));
      member.traverse(o=>{
        if(o.userData.joint)o.rotation.x=pose(o.userData.joint,phase,walk?1:0);
        if(o.userData.canopy)o.visible=airborne;
      });
    }
  }
  Object.assign(I,{soldier,platoon,animate,pose,parachute});
})(Isles,THREE);
