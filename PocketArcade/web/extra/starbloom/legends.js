'use strict';
Object.assign(SB,(()=>{
  const {T,V,TAU,Sculpt,group,eye,glow,clamp}=SB,{sin,cos,PI,sqrt}=Math;
  const night=0x211832,gold=0xf9ac39,light=0xffeab0,jade=0x2ac3b3,scarlet=0xcb394d,silver=0xf6fcff;
  const pair=[-1,1],stars=[0xf7796e,0xffcb4d,0x5affcc,0x55b7ff,0xcb85fa];
  // A unit limb is built along +Y. Orient it between its animated endpoints.
  const yAxis=new V(0,1,0),delta=new V();
  function link(node,a,b){
    node.position.set(...a);delta.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    node.scale.y=Math.max(.001,delta.length());node.quaternion.setFromUnitVectors(yAxis,delta.normalize());
  }
  function limb(root,color,end,r,flared=false){
    const b=new Sculpt(),node=group(root);
    b.line(color,[[0,0,0,r],[0,.32,0,r*(flared?.94:1.13)],[0,.78,0,r*(flared?1.52:.81)],[0,1,0,r*(flared?1.63:.73)]],8,10,end);
    if(flared)b.oval(gold,[0,.921,0],[r*1.677,.065,r*1.677],null,12,light);
    else b.oval(color,[0,.026,0],[r,.216,r],null,12);
    b.mesh(node);return node;
  }
  function visage(woman,skin,old,goddess){
    const h=new Sculpt(),hair=old?0x475175:night;
    h.oval(skin,[0,0,0],[.344,.401,.327],null,20,0xffdfba)
     .oval(hair,[0,.119,-.103],[.405,.44,.39],null,20,0x312c4d);
    h.oval(hair,[.153,.287,.167],[.259,.122,.166],[0,-.32,-.41],16)
      .oval(hair,[-.169,.274,.147],[.25,.115,.179],[0,.329,.43],15);
    for(const s of pair){
      h.oval(skin,[s*.324,-.024,0],[.068,.108,.081],null,10);
      if(woman){
        h.line(hair,[[s*.251,.28,.135,.058],[s*.326,.141,.145,.064],[s*.33,-.111,.141,.036],[s*.272,-.345,.166,0]],15,7);
        h.oval(0xffb4a9,[s*.198,-.112,.25],[.057,.019,.014],[0,s*.65,0],9);
        h.dot(gold,[s*.35,-.111,.081],.032);
        h.oval(jade,[s*.371,-.208,.08],[.029,.079,.028],null,10,light);
      }
      h.line(night,[[s*.054,.114,.31,.012],[s*.147,woman?.153:.169,.276,.025],[s*.259,.154,.18,.001]],12,6);
      const tilt=woman?-.04:-.137;
      h.oval(night,[s*.148,.013,.296],[.053,.076,.027],[0,.383*s,tilt*s],14)
        .oval(0x67402d,[s*.148,-.015,.313],[.04,.036,.012],[0,.383*s,0],11);
      h.dot(silver,[s*.139,.044,.325],.018,8);
      h.line(night,[[s*.079,.036,.32,0],[s*.177,.062,.277,.018],[s*.25,.079,.215,.001]],10,6);
      h.line(woman?0xb94d61:0x8c4537,[[0,-.187,.289,.012],[s*.051,-.186,.282,.011],[s*.097,-.167,.274,0]],8,5);
      if(!woman&&old)h.plume(hair,0xc1c9d6,[[0,-.142,.317,.018],[s*.106,-.16,.305,.044],[s*.228,-.228,.255,.004]]);
    }
    h.oval(skin,[0,-.089,.318],[.029,.046,.033],null,10,0xffddbc);
    if(old)h.plume(hair,0xcadcf3,[[0,-.266,.206,.206],[0,-.441,.29,.14],[0,-.683,.335,.024]],[1,0,0],.56);
    h.oval(hair,[0,.593,-.139],[.211,.224,.24],null,15);
    h.oval(gold,[0,.461,-.108],[.192,.041,.227],null,15,light);
    if(woman){
      h.oval(scarlet,[0,.116,.314],[.022,.046,.014],null,9);
      h.line(gold,[[-.548,.396,-.05,.033],[.434,.554,.094,.024],[.668,.582,.119,0]],8,6,light);
      for(const s of pair){
        for(let i=0;i<5;i++)h.plume(gold,i%2?light:jade,[[s*.161,.354,.201,.044],[s*(.215+i*.036),.485-i*.017,.156,.058],[s*(.257+i*.082),.751-.087*i,.041,.002]],[1,0,0],.56);
        h.dot(goddess?jade:0xdf526f,[s*.361,.361,.159],.068);
      }
      h.dot(light,[0,.428,.217],.086);h.dot(goddess?jade:scarlet,[0,.445,.27],.051);
      h.line(hair,[[0,.255,-.24,.313],[.037,-.286,-.322,.269],[-.089,-.778,-.506,.229],
        [-.197,-1.254,-.687,.165],[.20,-1.722,-.753,0]],22,11,0x352852, .78,[1,0,0]);
    }else{
      const band=old?0x207469:0xad3437;
      h.oval(band,[0,.25,-.034],[.412,.074,.38],[0,0,.09],18);
      h.dot(gold,[0,.245,.342],.06);
      h.plume(band,scarlet,[[-.259,.254,-.223,.075],[-.472,.302,-.342,.072],[-.687,.17,-.481,.034],[-.837,.13,-.426,.001]]);
    }
    return h;
  }
  function human(id){
    const moon=id==='change',maker=id==='nuwa',runner=id==='kuafu',archer=id==='houyi',chop=id==='wugang';
    const weaver=id==='weaver',woman=weaver||moon||maker,skin=runner?0xac5638:woman?0xfebc98:0xd48255;
    const base=weaver?0xb34585:id==='cowherd'?0x28668d:moon?0x668ed2:maker?0x097d74:runner?0x8b3433:archer?0x273862:0x14657a;
    const second=weaver?0xffbddf:moon?0xb7edff:maker?0x8bfbcb:runner?0xf19a46:archer?0x4667a1:0x41b0a0;
    const rim=moon?0xff91ab:maker?0x48eebe:scarlet;
    const g=group(),torso=group(g),head=group(torso,[0,2.21,0]);
    const dress=new Sculpt(),arms=[],legs=[],silk=[],stones=[];
    visage(woman,skin,chop,maker).mesh(head);
    dress.oval(skin,[0,1.832,0],[.159,.265,.143],null,12);
    const jacket=runner?skin:base;
    dress.line(jacket,[[0,1.091,0,.282],[0,1.299,0,.304],[0,1.602,0,woman?.357:.46],[0,1.784,0,woman?.321:.427],[0,1.86,0,.128]],15,18,runner?0xe59c5e:second,.631,[1,0,0]);
    if(!runner){
      dress.line(base,[[0,1.288,0,.285],[0,1.049,0,.388],[0,.65,0,.487],[0,woman?.16:.58,0,woman?.614:.505]],15,22,second,.747,[1,0,0]);
      if(woman){
        for(let j=0;j<16;j++){
          const a=j/16*TAU;
          dress.plume(j%2?base:second,moon?silver:jade,[[.29*cos(a),1.294,.213*sin(a),.056],[.416*cos(a),.741,.35*sin(a),.123],[.61*cos(a),.243,.465*sin(a),.154],[.64*cos(a),.092+.064*cos(6*a),.49*sin(a),.038]],[-sin(a),0,cos(a)],.309,12);
        }
      }
    }
    for(const s of pair){
      if(!runner)dress.line(s>0?gold:silver,[[.17*s,1.864,.064,.059],[.201*s,1.747,.197,.055],[-.025*s,1.557,.257,.052],[-.262*s,1.264,.147,.026]],12,7,s>0?light:second);
      if(archer)dress.oval(gold,[s*.416,1.714,0],[.235,.135,.254],[0,0,s*.133],13,light);
      const arm=limb(torso,jacket,runner?skin:second,woman?.16:.179);
      const arm2=limb(torso,woman?second:runner?skin:base,woman?whiteSilk():runner?skin:second,woman?.139:.134,woman);
      const hand=group(torso),p=new Sculpt();
      p.oval(skin,[0,0,0],[.105,.116,.101],null,11);
      p.dot(skin,[.076*s,.043,.059],.051);
      p.mesh(hand);
      arms.push({s,arm,arm2,hand});
      if(!maker){
        const leg=limb(torso,base,runner?skin:base,.171),shin=limb(torso,runner?skin:second,base,.132);
        const foot=group(torso);
        new Sculpt().oval(night,[0,-.053,.087],[.136,.106,.252],null,12,base).mesh(foot);
        legs.push({leg,shin,s,foot});
      }
      if(woman){
        const node=group(torso,[.316*s,1.746,-.043]);
        const f=new Sculpt();
        f.plume(second,rim,[[0,0,0,.03],[s*.385,.007,-.18,.134],[s*.753,.314,-.281,.107],[s*1.304,.46,-.51,.079],
          [s*1.544,.227,-.785,.135],[s*1.121,-.29,-.832,.108],[s*1.445,-.591,-.707,.071],[s*1.984,-.483,-1.196,0]],[0,1,0],.179,35);
        f.plume(rim,second,[[0,-.503,.02,.051],[s*.284,-1.024,.068,.09],[s*.559,-1.33,-.261,.088],[s*.739,-1.258,-.848,0]],[1,0,0],.25,16);
        f.mesh(node);silk.push({node,s});
      }
    }
    function whiteSilk(){return maker?0x58e5c5:0xfff5ec;}
    dress.oval(base,[0,1.263,0],[.343,.112,.253],null,19);
    dress.oval(gold,[0,1.256,0],[.353,.057,.264],null,16,light);
    dress.dot(gold,[0,1.254,.272],.101).dot(rim,[0,1.258,.352],.058);
    if(!woman){
      dress.plume(base,rim,[[.12,1.782,-.18,.122],[-.335,1.576,-.285,.235],[-.856,1.62,-.6,.126],[-1.317,1.278,-.801,0]]);
      if(runner){
        dress.line(base,[[0,1.195,0,.343],[0,1.057,0,.389],[0,.87,0,.522]],8,18,gold,.78,[1,0,0]);
        for(const s of pair)dress.line(gold,[[s*.201,1.885,.066,.036],[s*.236,1.716,.263,.042],[0,1.524,.297,.026]],11,7,light);
      }
    }
    dress.mesh(torso);
    let tool,stringL,stringR,arrow,shaft,suns=[],patch,loop;
    if(maker||moon){
      const halo=new Sculpt();
      halo.hoop(gold,[0,2.283,-.55],.725,.725,.021,0,54).hoop(light,[0,2.283,-.55],.638,.638,.009,0,52);
      for(let i=0;i<24;i++){
        const a=i*TAU/24;
        halo.dot(light,[.727*cos(a),2.283+.727*sin(a),-.555],i%3===0?.038:.019,6);
      }
      halo.mesh(torso);
      torso.add(glow(maker?0x46ffdb:0xffdf8a,0,2.26,-.62,2.964,.59));
    }
    if(maker){
      const snake=new Sculpt();
      snake.line(0x075e61,[[0,1.141,0,.318],[0,.47,0,.471],[.128,-.037,.143,.413],[-.161,-.734,.172,.327],
        [-.87,-1.064,.223,.267],[-1.58,-1.309,-.132,.223],[-1.687,-1.721,-.603,.178],[-.838,-1.958,-.898,.157],
        [.417,-1.715,-1.114,.108],[1.035,-1.88,-1.337,.067],[1.463,-1.69,-1.445,0]],54,14,0x3addad);
      snake.line(light,[[0,.236,.434,.033],[.125,-.034,.553,.032],[-.157,-.739,.501,.028],[-.88,-1.069,.495,.024],
        [-1.58,-1.305,.091,.024],[-1.684,-1.72,-.426,.019],[-.835,-1.953,-.741,.019],[.417,-1.708,-1.004,.007]],42,6);
      for(let i=0;i<17;i++){
        const a=i*.218;
        snake.dot(0x96fce4,[-1.335+.494*cos(a),-1.303-.167*sin(a),.075],.026,6);
      }
      snake.mesh(torso);
      patch=group(g,[0,3.962,-.412]);
      const p=new Sculpt();
      p.line(light,[[-1.34,-.292,0,0],[-.652,.284,0,.043],[-.217,.141,0,.036],[.039,.463,0,.044],
        [.366,.132,0,.06],[.693,.215,0,.042],[1.537,-.293,0,0]],27,6,jade);
      p.mesh(patch);
      for(let i=0;i<5;i++){
        const v=group(g);v.add(new T.Mesh(new T.OctahedronGeometry(.169),new T.MeshBasicMaterial({color:stars[i],fog:false})));
        v.add(glow(stars[i],0,0,0,1.412,.94));stones.push(v);
      }
    }else if(runner||chop){
      tool=group(torso);
      const p=new Sculpt();
      if(runner){
        p.line(0x792e1d,[[0,-1.68,0,.061],[0,.571,0,.071],[.021,.87,.091,.097],[.177,1.256,.095,.039],[.368,1.339,.197,0]],14,8,gold);
        p.line(gold,[[.021,.873,.09,.061],[-.171,1.157,.062,.037],[-.064,1.436,0,0]],8,7);
        p.dot(light,[.023,1.204,.091],.115);
      }else{
        p.line(0x924f34,[[0,-.337,0,.065],[0,.934,0,.053],[0,1.347,0,.069]],8,9,gold);
        p.oval(gold,[0,1.072,0],[.122,.162,.119],null,12,light);
        p.line(0x3c5b96,[[.123,1.063,0,.102],[-.117,1.061,0,.136],[-.375,1.057,0,.251],[-.489,1.044,0,.282]],7,10,0xcbe6f6,.29);
        p.line(silver,[[-.514,.741,0,.015],[-.437,1.034,0,.035],[-.493,1.332,0,.019]],10,7);
      }
      p.mesh(tool);
    }else if(archer){
      tool=group(torso);
      const bow=new Sculpt();
      for(const s of pair){
        bow.line(0xd97729,[[0,0,0,.062],[.042,.25*s,0,.074],[-.019,.566*s,0,.055],[-.244,.855*s,0,.032],[-.211,.997*s,0,0]],14,8,light);
        bow.line(gold,[[.017,.369*s,0,.082],[.144,.616*s,0,.015],[.079,.767*s,0,0]],9,7);
      }
      bow.mesh(tool);arrow=group(torso);
      const p=new Sculpt();
      p.line(light,[[-1.762,0,0,.017],[0,0,0,.02]],5,6);
      p.line(gold,[[-.176,0,0,.094],[.034,0,0,.002]],5,7,light);
      p.mesh(arrow);arrow.add(glow(0xffc440,0,0,0,.682,.888));
      function string(){
        const node=group(torso);
        new Sculpt().line(light,[[0,0,0,.008],[0,1,0,.008]],4,5).mesh(node);return node;
      }
      stringL=string();stringR=string();
      for(let j=0;j<10;j++){
        const s=group(g);
        new Sculpt().dot(0xffd772,[0,0,0],.125,11).mesh(s);
        s.add(glow(0xff8833,0,0,0,1.119,.96));suns.push(s);
      }
    }
    function tick(t){
      const a=t*(runner?4.8:1.88),stroke=(t*.416)%1,release=(t*.34)%1;
      const chopMotion=1.139*clamp((stroke-.23)*6,0,1)*(1-clamp((stroke-.63)*3.5,0,1));
      const aim=clamp(release*2,0,1)*(1-clamp((release-.56)*20,0,1));
      const float=woman?.21*sin(t*1.43)+.34:runner?.137*Math.abs(cos(a)):0;
      torso.position.y=float;
      head.rotation.set(.06*cos(t),chop?-.47:archer?.764:runner?.31:.21*sin(t*.78),.062*sin(a));
      silk.forEach(({node,s})=>{node.rotation.x=.213*sin(t*1.44+s);node.rotation.z=s*.216*cos(t*1.9+s*.9);});
      for(const {leg,shin,s,foot} of legs){
        const phase=s*sin(a);
        const reach=runner?.59*phase:archer?.247:woman?.086:0;
        const hip=[s*.159,1.076,0],knee=[s*(archer?.38:.182),.581+(runner?.134*phase:0),.055+reach];
        const ankle=[s*(archer?.61:woman?.096:.261),.138+(runner?.613*Math.max(0,-phase):0),
          (woman?-.235:0)+reach+(runner?-.317+.224*phase:0)];
        link(leg,hip,knee);link(shin,knee,ankle);foot.position.set(...ankle);
        foot.rotation.y=s*.221;foot.rotation.x=runner?.3-.553*phase:woman?.621:0;
      }
      for(const {s,arm,arm2,hand} of arms){
        const shoulder=[s*(woman?.269:.391),1.691,.013];
        let elbow=[s*.547,1.339,.153],palm=[s*.586,1.071,.382];
        if(chop){
          elbow=[s*.432-.16,1.671-.244*chopMotion,.269];
          palm=[-.414-.19*chopMotion+s*.025,1.682-.163*chopMotion-s*.083,.426+s*.026];
          if(s===-1){tool.position.set(...palm);tool.rotation.z=.074+chopMotion;}
        }else if(archer){
          elbow=s>0?[.634,1.666,.116]:[-.596*aim,1.61,.53];
          palm=s>0?[.988,1.749,.278]:[.667-1.079*aim,1.749,.29];
        }else if(runner){
          elbow=[s*.47,1.326,-s*.458*sin(a)];
          palm=[s*.483,1.492+s*.236*cos(a),.443-s*.435*sin(a)];
          if(s>0){tool.position.set(...palm);tool.rotation.x=.18-.31*sin(a);}
        }else if(moon||weaver){
          elbow=[s*.639,1.471+.17*s,.178];
          palm=[s*.93,1.706+s*.636+.154*cos(a),.262];
        }else{
          elbow=[s*.722,1.741,.177];
          palm=[s*.899,2.121+.149*sin(a),.401];
        }
        hand.position.set(...palm);link(arm,shoulder,elbow);link(arm2,elbow,palm);
      }
      if(archer){
        tool.position.set(.988,1.749,.278);
        const grip=[.761-1.171*aim,1.749,.284],flight=clamp((release-.557)*3.81,0,1);
        link(stringL,grip,[.775,2.64,.278]);link(stringR,grip,[.775,.857,.278]);
        arrow.position.set(1.352+flight*3.57,1.748+flight*1.165,.283);
        arrow.rotation.z=flight*.29;arrow.visible=release<.827;
        arrow.scale.x=.293+.707*(flight>.017?1:aim);
        const k=Math.floor(t*.34)%10;
        for(const [j,sun] of suns.entries()){
          const z=(j-k+10)%10;
          sun.position.set(4.848-1.386*z*.456,2.921+.934*sin(z*.363),.283-.103*z);
          sun.scale.setScalar(j<k||(j===k&&flight>.97&&j!==9)?.001:1);
        }
      }
      if(maker){
        const repair=(t*.165)%1,m=sin(PI*repair)**4;
        patch.scale.setScalar(1-.92*m);
        stones.forEach((o,j)=>{
          const a=j*1.257+t*.738;
          o.position.set((1-m)*cos(a)*1.546+m*(j-2)*.378,2.694+.501*sin(a)+m*(1.392-.438*sin(a)),.161+cos(a)*.39);
          o.rotation.set(t*.741+j,t*j*.343,.7);
        });
      }
    }
    return {g,tick};
  }
  function moonRabbit(){
    const g=group(),h=group(g,[0,1.113,0]),b=new Sculpt(),face=new Sculpt(),ears=[];
    const ivory=0xd4deff,pink=0xff97ac;
    b.oval(ivory,[0,.533,0],[.416,.501,.403],null,18,silver)
     .oval(silver,[0,.414,-.382],[.21,.223,.188])
     .oval(jade,[0,.784,0],[.387,.124,.404],null,16,0xb1ffe2)
     .dot(gold,[-.235,.668,.345],.079)
     .plume(jade,0xa2fbe4,[[-.26,.7,.299,.036],[-.385,.572,.28,.096],[-.461,.311,.264,.061],[-.57,.224,.28,0]],[1,0,0]);
    for(const s of pair){
      b.oval(ivory,[s*.289,.133,.178],[.192,.149,.311],[0,s*.207,0],13,silver);
      b.oval(pink,[s*.31,.118,.442],[.1,.069,.027]);
      face.oval(0xffcabd,[s*.297,-.049,.29],[.093,.047,.049],[0,s*.398,0]);
      eye(face,s*.18,.028,.365,.063,1,0x66496c);
      face.line(0x754653,[[0,-.094,.448,.008],[s*.033,-.132,.445,.009],[s*.083,-.107,.446,.006]],9,6);
      const ear=group(h,[s*.162,.235,-.041]),e=new Sculpt();
      e.oval(ivory,[0,.376,0],[.129,.456,.094],null,15,silver)
       .oval(0xff769f,[0,.415,.046],[.089,.329,.062],null,14,0xffdbd7);
      e.mesh(ear);ears.push({s,ear});
    }
    face.oval(ivory,[0,0,0],[.481,.414,.423],null,20,silver)
      .oval(silver,[0,-.105,.37],[.19,.13,.083])
      .oval(0xd57889,[0,-.061,.451],[.048,.037,.025]);
    face.oval(jade,[.27,.256,.213],[.071,.191,.043],[.05,.24,-.86]);
    for(let i=0;i<5;i++)face.dot(gold,[.239+cos(i*1.257)*.078,.241+sin(i*1.257)*.078,.27],.043);
    face.dot(light,[.239,.241,.309],.036);
    const pestle=group(g),p=new Sculpt();
    p.line(0xae583c,[[0,0,0,.091],[0,.43,0,.049],[0,.89,0,.054],[0,1.014,0,.082],[0,1.091,0,.012]],14,10,gold);
    p.mesh(pestle);
    b.line(0x337c97,[[0,.01,.834,.237],[0,.11,.834,.266],[0,.39,.834,.406],[0,.433,.834,.391]],11,20,0x99f6dc)
     .hoop(gold,[0,.41,.834],.388,.388,.036,PI/2)
     .hoop(0x77bfae,[0,.204,.834],.314,.314,.019,PI/2)
     .oval(0xc6b868,[0,.413,.834],[.359,.047,.359],null,16,light);
    const arms=pair.map(s=>({s,arm:limb(g,silver,ivory,.097)}));
    b.mesh(g);face.mesh(h);
    const dust=glow(0xfbe980,0,.435,.866,1,.57);g.add(dust);
    return {g,tick(t){
      const a=t*4.228,k=.5+.5*sin(a);
      h.rotation.x=.051+.093*cos(a);h.rotation.z=.039*sin(.5*a);
      for(const {s,ear} of ears){ear.rotation.z=-s*.195+.089*sin(t*2.9+s);ear.rotation.x=-.26+.065*sin(a+s*.64);}
      const y=.252+.323*k;
      pestle.position.set(0,y,.811);pestle.rotation.set(-.377,0,-.137);
      for(const {s,arm} of arms)link(arm,[s*.324,.723,.228],[.06+s*.039,y+.377+s*.077,.63]);
      dust.material.opacity=.12+.68*(1-k)**6;
    }};
  }
  // Seat origin is at the hip, with the direction of travel along local +X.
  function traveler(style=config.avatar){
    const g=group(),b=new Sculpt(),cape=group(g,[-.097,.574,0]);
    const lady=style!=='jade',pink=style==='peach';
    const ink=pink?0x582b57:0x282054,teal=lady?(pink?0xff9dc3:0xa896ff):0x52e0d2;
    if(lady){
      b.line(ink,[[-.15,1.03,0,.192],[-.245,.79,0,.182],[-.334,.5,.043,.132],[-.38,.36,0,.019]],14,12);
      for(const s of pair){
        b.oval(ink,[-.08,1.04,s*.185],[.124,.132,.113]);
        for(let i=0;i<5;i++)b.dot(teal,[-.074+.059*cos(i*1.257),1.06+.059*sin(i*1.257),s*.292],.039);
        b.dot(gold,[-.074,1.06,s*.305],.033);
        b.plume(teal,light,[[.08,.27,.17*s,.116],[.125,.046,.342*s,.242],[-.1,-.184,.413*s,.33],[-.46,-.33,.49*s,.078]],[1,0,0]);
      }
    }
    b.oval(ink,[-.014,.099,0],[.19,.177,.22])
      .line(lady?ink:0x2d3572,[[0,.026,0,.237],[0,.207,0,.181],[.042,.519,0,.243],[.051,.633,0,.137]],14,12,lady?teal:jade)
      .oval(gold,[0,.228,0],[.212,.044,.205])
      .oval(teal,[.036,.596,0],[.231,.085,.215])
      .oval(0xfbba87,[.06,.846,0],[.233,.257,.217],null,16,light)
      .oval(ink,[-.02,.909,0],[.246,.265,.244],null,16,0x44346f)
      .oval(ink,[-.139,1.132,0],[.139,.138,.144])
      .oval(gold,[-.123,1.058,0],[.142,.041,.154])
      .line(gold,[[-.242,1.165,-.222,.009],[-.179,1.125,.229,.018]],5,6)
      .dot(teal,[-.164,1.119,.234],.039);
    for(const s of pair){
      b.line(ink,[[.001,.098,.115*s,.118],[.262,.021,.338*s,.123],[.193,-.366,.433*s,.083]],12,9,0x544570)
       .oval(ink,[.251,-.391,s*.426],[.152,.081,.085])
       .line(lady?teal:0x29b9bc,[[.043,.502,.173*s,.101],[.135,.288,.277*s,.1],[.341,.303,.229*s,.079]],12,9,0xaeecd5)
       .dot(0xffd9a9,[.368,.303,.229*s],.072).dot(ink,[.25,.877,.112*s],.019);
    }
    const c=new Sculpt();
    for(const s of pair)c.plume(teal,pink?0xcd416c:0x4a81d7,[[0,0,.09*s,.081],[-.428,-.19,.105*s,.163],[-.668,-.096,.198*s,.112],[-.989,-.262,.272*s,0]],[0,0,1],.16);
    b.mesh(g);c.mesh(cape);
    return {g,tick(t){cape.rotation.z=.22*sin(t*3);cape.rotation.x=.144*sin(t*4.08);}};
  }
  return {human,moonRabbit,traveler};
})());
