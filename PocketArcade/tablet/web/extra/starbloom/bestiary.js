'use strict';
Object.assign(SB,(()=>{
  const {T,V,TAU,Sculpt,group,eye,glow,clamp}=SB,{sin,cos,PI,sqrt}=Math;
  const ink=0x182039,gold=0xf3ac47,light=0xffeb9e,white=0xfff7e6,teal=0x0ba389,red=0xdc473d;
  const pair=[-1,1];
  function horns(b,x,y,w,k,s,branched=true){
    const p=(u,v,z,r)=>[x+u*k,y+v*k,s*(w+z*k),r*k];
    b.line(gold,[p(0,0,0,.12),p(-.24,.29,.04,.087),p(-.51,.42,.1,.06),p(-.75,.53,.13,.035),p(-.91,.74,.2,0)],15,9,light);
    if(branched){
      b.line(gold,[p(-.27,.32,.04,.062),p(-.31,.5,.05,.045),p(-.28,.75,.07,0)],8,7,light);
      b.line(gold,[p(-.59,.46,.12,.048),p(-.65,.61,.13,.035),p(-.64,.84,.15,0)],8,7,light);
    }
  }
  function pinions(parent,base,tip,trim,span,kind='bird'){
    const result=[];
    const bat=kind==='dragon',little=kind==='small',fish=kind==='kun';
    for(const s of pair){
      const arm=group(parent),wrist=group(arm,[-.06,.19,s*.93]),b=new Sculpt(),hand=new Sculpt();
      arm.scale.setScalar(span);
      b.oval(base,[0,.08,.51*s],[.44,.144,.74],[-.19*s,0,0],16,tip);
      b.line(trim,[[.22,.04,.04*s,.07],[.28,.12,.43*s,.07],[.2,.235,.9*s,.04],[-.08,.25,s*1.19,0]],10,7,light);
      const count=bat?5:little?6:9;
      for(let i=0;i<count;i++){
        const t=i/(count-1),x=.29-t*.99,z=s*(1.25-.65*t);
        const fill=bat?(i%2===0?tip:trim):fish?(i%2?base:trim):(i%3?tip:trim);
        b.plume(base,fill,[[.1-t*.14,.054,.09*s,.045],[x*.51-.12,.04,.38*z,.172],
          [x-.16-.65*t,.095-.19*t,.79*z,.177],[x-.26-.67*t,-.16*t,z,.002]],[1,.12,0],.29,9);
        const outer=1.69-1.42*t,d=-.35-1.37*t+.17*sin(t*PI);
        hand.plume(fill,i%3===0?light:tip,[[.098,.015,s*.025,.045],[.28-t*.58,.04,s*(.35-.23*t),.16],
          [d*.5+.23,.08-.18*t,s*outer*.74,.15-t*.022],[d,.27-.45*t,s*outer,.001]],[1,.08,.08*s],.17,13);
        if(!little)hand.line(trim,[[.12,0,.05*s,.02],[.09-.25*t,.06,s*.25,.017],[d*.58+.2,.135-.19*t,s*outer*.78,.009],[d,.26-.44*t,s*outer,0]],9,5);
        if(!little&&!bat){
          b.plume(tip,i%2?base:trim,[[.12,.19,.12*s,.04],[.1-t*.44,.17,(.36+.26*t)*s,.14],[-.36-t*.52,.09,(.92-.46*t)*s,.02]],[1,0,0],.31,8);
        }
      }
      hand.line(base,[[.15,.02,-.18*s,.14],[.25,.08,.32*s,.08],[.18,.145,.83*s,.036],[-.33,.25,s*1.68,.001]],13,7,trim);
      if(bat)hand.line(trim,[[.18,0,.1*s,.098],[.42,.17,.32*s,.07],[.55,.47,.5*s,.001]],10,7,light);
      b.mesh(arm);hand.mesh(wrist);
      result.push({arm,wrist,s});
    }
    return (t,amplitude=.55)=>{
      for(const {arm,wrist,s} of result){
        arm.rotation.x=-s*(.16+amplitude*sin(t));
        arm.rotation.y=-s*(.025+.086*cos(t));
        wrist.rotation.x=-s*(amplitude*.72*sin(t-.93)-.12);
        wrist.rotation.y=-s*(.12+.2*sin(t-.77));
      }
    };
  }
  function dragon(azure){
    const g=group(),spine=[],mane=[],claws=[];
    const base=azure?0x117e8e:0xcb6628,belly=azure?0xc1ffe4:0xffe199,
      trim=azure?0x3ffcd4:0xffc85c,dark=azure?0x25386f:0xae3a2d,crest=azure?0x278fbd:0xf77728;
    const neck=group(g,[2.06,.56,0]),face=group(neck),d=new Sculpt();
    d.oval(dark,[-.2,0,0],[.65,.61,.57],null,20,base)
      .oval(base,[.12,-.03,0],[.68,.51,.55],null,18,trim)
      .oval(belly,[.63,-.21,0],[.67,.21,.34],[0,0,.02],16)
      .oval(0x5b2444,[.7,-.19,0],[.6,.105,.35],[0,0,.114],15)
      .oval(base,[.74,.006,0],[.64,.19,.36],[0,0,.08],19,belly)
      .oval(dark,[1.17,.094,0],[.25,.19,.36],null,14,base);
    d.line(gold,[[.13,.016,0,.22],[.55,.13,0,.15],[1,.2,0,.064],[1.34,.16,0,.01]],12,9,belly);
    d.dot(light,[.48,.36,0],.157);
    d.dot(azure?teal:red,[.54,.435,0],.095);
    for(const s of pair){
      horns(d,-.17,.41,.268,1.14,s);
      d.oval(ink,[1.27,.217,.193*s],[.097,.027,.053],[0,.13*s,-.32],10);
      d.oval(dark,[.374,.117,.439*s],[.264,.173,.1],[0,.22*s,-.19],14);
      eye(d,.439,.087,.505*s,.122,s,0xff8c11);
      d.line(light,[[.61,.13,.44*s,.024],[.33,.287,.506*s,.11],[.05,.43,.49*s,.067],[-.4,.55,.62*s,0]],13,7,trim);
      d.line(gold,[[.74,-.13,.328*s,.05],[.5,-.1,.423*s,.078],[.15,.015,.58*s,.047],[-.36,.11,.72*s,0]],14,7,belly);
      d.line(white,[[.99,-.093,.28*s,.071],[1,-.22,.288*s,.041],[.96,-.285,.29*s,0]],7,7);
      d.plume(base,belly,[[-.04,.2,.4*s,.066],[-.48,.33,.6*s,.169],[-.89,.52,.858*s,0]],[0,1,0],.38);
      for(let i=0;i<8;i++){
        const v=i/7,y=.46-v*.8,w=s*(.34+sin(PI*v)*.22),dx=sin(PI*v)*.43;
        d.plume(i%2?dark:crest,i%3?trim:belly,[[.17,y*.55,w*.79,.071],[-.32,y,w,.225],
          [-.88-dx*.5,y*1.2+.12,w*1.38,.135],[-1.11-dx,y*1.8+.36*cos(i*.7),w*1.59,0]],[0,1,0],.45,11);
      }
      const f=group(face,[1.09,.01,.256*s]),w=new Sculpt();
      w.line(light,[[0,0,0,.034],[.25,-.053,.237*s,.03],[.47,-.285,.526*s,.025],[.25,-.5,.91*s,.022],
        [-.34,-.53,1.09*s,.018],[-1.07,-.15,1.23*s,.012],[-1.43,-.3,1.52*s,.002]],38,6,trim);
      w.mesh(f);mane.push(f);
    }
    for(let i=-2;i<=2;i++){
      const z=i*.098;
      d.plume(belly,trim,[[.83,-.28,z,.045],[.73,-.52,z*1.12,.078],[.43,-.67,z*1.18,.051],[.07,-.73-.11*cos(i),z*1.15,0]]);
    }
    d.mesh(face);
    const pearl=glow(azure?0x6cfef5:0xffb947,1.82,-.21,0,.95,.95);face.add(pearl);
    new Sculpt().dot(light,[1.82,-.21,0],.106,13).mesh(face);
    for(let i=0;i<20;i++){
      const u=i/20,r=.425*(1-u**1.4)+.025,seg=group(g),b=new Sculpt();
      b.oval(base,[0,0,0],[.38,r,r*.98],null,14,crest);
      b.oval(belly,[0,-.65*r,0],[.34,r*.399,r*.73],null,12,light);
      b.plume(crest,i%3?trim:light,[[.108,r*.64,0,.035],[.012,r*1.1,0,r*.29],[-.29,r*(i<3?2.19:1.62),0,.001]],[1,0,0],.38,8);
      for(const s of pair){
        b.line(trim,[[.19,-r*.42,r*.84*s,.032],[0,-r*.06,r*s,.029],[-.16,r*.29,.906*r*s,.005]],7,5,light);
        if(i%2===0)b.dot(gold,[.12,.235*r,.946*s*r],Math.max(.012,r*.126),6);
      }
      if(i===19){
        for(let j=-2;j<=2;j++)b.plume(dark,j%2?light:trim,[[0,0,0,.09],[-.51,j*.11,0,.159],[-.91,j*.19,.06,.11],[-1.31-.15*cos(j),j*.28+.14,.07,0]]);
      }
      b.mesh(seg);spine.push(seg);
      if(i===2||i===11)for(const s of pair){
        const leg=group(seg,[0,-.05,s*r*.5]),p=new Sculpt();
        p.line(base,[[0,0,0,.19],[-.14,-.32,s*.38,.171],[-.4,-.53,s*.4,.12],[-.12,-.78,s*.58,.086],[.1,-.84,s*.64,.13]],15,9,trim);
        p.oval(belly,[.12,-.878,s*.64],[.21,.088,.13],null,9);
        for(let j=-1;j<=1;j++)p.line(gold,[[.18,-.87,s*.64+j*.08,.049],[.34,-.93,s*.64+j*.13,.038],[.38,-1.04,s*.64+j*.17,0]],7,6,light);
        p.mesh(leg);claws.push({leg,s,i});
      }
    }
    const wings=azure?null:pinions(group(g,[1.12,.28,0]),dark,crest,light,1.48,'dragon');
    const calc=(i,t)=>[1.75-.345*i,.495-i*.058+.42*sin(.46*i-t)*Math.min(1,i*.21),
      (.39+i*.035)*sin(.393*i-t*.93)*Math.min(1,i*.29)];
    const seat=[.715,.75,0];
    return {g,seat,tick(t){
      const a=t*1.46;
      neck.rotation.z=.056*sin(t*1.32);neck.rotation.y=.129*sin(a);
      spine.forEach((node,i)=>{
        const cur=calc(i,a),next=calc(i+1,a);
        node.position.set(...cur);
        if(i===3){seat[1]=cur[1]+.454;seat[2]=cur[2];}
        node.rotation.set(0,Math.atan2(next[2]-cur[2],.345),Math.atan2(cur[1]-next[1],.345),'YXZ');
      });
      mane.forEach((x,i)=>x.rotation.z=.14*sin(2.43*t+.35*i));
      claws.forEach(({leg,s,i})=>{leg.rotation.x=s*.17*sin(a+i);leg.rotation.z=.32*sin(a+s+i);});
      wings?.(t*2.28+.35,.63);
      pearl.position.y=-.21+.047*sin(t*3);
    }};
  }
  function steed(qilin){
    const g=group(),body=new Sculpt(),head=group(g,[1.26,1.12,0]),b=new Sculpt();
    const fur=qilin?0x168b80:0xb7c1fc,chest=qilin?0x92efca:0xfffefa,
      hair=qilin?0xe54c32:0x6842c9,flame=qilin?0xffc736:0xff9ed8,ridge=qilin?gold:0x72edff;
    body.oval(fur,[0,.07,0],[1.36,.659,.523],null,20,chest)
      .oval(fur,[-.82,.087,0],[.676,.665,.572],null,17,chest)
      .oval(fur,[.845,.182,0],[.567,.695,.562],null,16,chest)
      .line(fur,[[.72,.239,0,.505],[.99,.654,0,.457],[1.071,1.088,0,.32],[1.21,1.291,0,.258]],16,15,chest);
    for(let i=0;i<9;i++){
      const k=i/8,u=i*.138;
      body.plume(hair,i%2?flame:ridge,[[1.05-k*.46,1.49-u,0,.081],[.79-k*.44,1.52-u,0,.18],[.53-k*.46,1.42-u,.13,.113],[.24-k*.58,1.47-u+.13*cos(i),.16,0]],[0,1,0],.95,11);
    }
    b.oval(fur,[.046,.1,0],[.443,.446,.352],[0,0,-.34],18,chest)
      .oval(fur,[.362,-.061,0],[.566,.284,.286],[0,0,-.42],16,chest)
      .oval(qilin?0xfad297:0xf7c0df,[.766,-.234,0],[.22,.212,.253],[0,0,-.4],16,chest);
    if(!qilin){
      b.line(gold,[[.36,.368,0,.111],[.54,.71,0,.085],[.716,1.109,0,.042],[.87,1.41,0,0]],14,12,light);
      for(let i=0;i<8;i++)b.oval(0xffefcb,[.39+i*.054,.43+i*.11,0],[.11-.009*i,.034,.116-i*.01],[0,0,-.52],9);
      head.add(glow(0xffdef7,.867,1.402,0,.68,.86));
    }
    for(const s of pair){
      b.oval(fur,[-.103,.492,.185*s],[.118,.28,.125],[s*.31,0,.36],12,chest)
        .oval(0xfbb0b0,[-.075,.514,.255*s],[.075,.188,.067],[s*.31,0,.36],11);
      b.dot(ink,[.89,-.217,.187*s],.04);
      eye(b,.298,.131,.288*s,.105,s,qilin?gold:0x5620ac);
      b.line(hair,[[.438,.22,.242*s,.018],[.24,.278,.279*s,.04],[.074,.25,.349*s,0]],8,7);
      b.line(0x994751,[[.956,-.27,.053*s,.018],[.87,-.342,.171*s,.011],[.724,-.348,.211*s,0]],7,6);
      if(qilin){
        horns(b,-.014,.4,.145,1.14,s);
        for(let i=0;i<4;i++)b.plume(hair,flame,[[.22,.07-i*.064,s*.224,.04],[-.21,.128-i*.147,s*.381,.122],[-.68,.25-i*.163,s*.547,0]]);
        b.line(gold,[[.65,-.207,.236*s,.033],[.692,-.406,.36*s,.022],[.419,-.61,.538*s,.018],[.28,-.54,.6*s,0]],14,6,light);
        for(let i=0;i<6;i++)for(let j=0;j<3;j++){
          const x=-.66+i*.28+(j%2)*.12,y=.36-j*.23,z=s*(.529-.039*Math.abs(x)-.025*(j%2));
          body.line(i%3===0?light:gold,[[x+.142,y+.051,z,.014],[x,y-.076,z+s*.01,.022],[x-.173,y+.04,z-.012*s,.005]],6,5);
        }
      }
      body.line(ridge,[[.74,.77,0,.059],[1.05,.59,s*.389,.049],[1.31,.314,s*.293,.049],[1.407,.204,0,.04]],13,7,light);
      body.line(gold,[[-.49,.69,0,.071],[-.43,.29,s*.52,.055],[-.347,-.09,s*.526,.04],[.11,-.232,s*.482,.024],[.4,.165,s*.51,.045],[.5,.69,0,.038]],20,7,light);
    }
    body.dot(gold,[1.421,.172,0],.135).dot(red,[1.491,.183,0],.083);
    body.oval(0x46355b,[-.053,.694,0],[.57,.095,.4],null,18,hair);
    body.mesh(g);b.mesh(head);
    const legs=[],locks=[];
    for(const s of pair)for(const front of [false,true]){
      const leg=group(g,[front?.85:-.94,.031,.317*s]),shin=group(leg,[front?.13:-.203,-.766,0]);
      const p=new Sculpt(),q=new Sculpt();
      p.dot(fur,[shin.position.x,-.766,0],.143,11);
      p.oval(fur,[0,-.1,0],[front?.332:.413,.521,.26],[0,0,front?-.07:.11],14,chest);
      p.line(fur,[[0,-.18,0,.226],[front?.064:-.034,-.493,0,.151],[shin.position.x,-.761,0,.122]],12,10,chest);
      q.line(fur,[[0,0,0,.138],[-.065,-.36,0,.079],[.012,-.766,0,.113]],10,9,chest);
      q.oval(0x4d395b,[.049,-.814,0],[.178,.122,.144],[0,0,-.21],12,gold);
      q.oval(gold,[0,-.625,0],[.124,.061,.123],null,10,light);
      if(qilin)q.plume(hair,flame,[[0,-.47,0,.105],[-.205,-.416,s*.031,.11],[-.462,-.264,s*.16,0]]);
      p.mesh(leg);q.mesh(shin);legs.push({leg,shin,front,s});
    }
    for(let i=-3;i<=3;i++){
      const loc=group(g,[-1.22,.37,i*.065]),p=new Sculpt(),k=i/3;
      p.plume(i%2?hair:flame,i%3?flame:ridge,[[0,0,0,.105],[-.437,.144,k*.17,.19],
        [-.932,-.156+.24*k,k*.22,.141],[-1.27,-.399+.27*k,k*.363,.113],[-1.91+.42*k,-.046+k*.29,k*.42,0]],[0,1,0],.69,19);
      p.mesh(loc);locks.push(loc);
    }
    return {g,seat:[-.06,.739,0],tick(t){
      const a=t*(qilin?3.3:3.75);
      for(const {leg,shin,front,s} of legs){
        const phase=a+(front?0:PI)+s*.73;
        leg.rotation.z=.63*sin(phase)+(front?.35:-.28);
        shin.rotation.z=(front?-1:1)*(.53+.47*sin(phase+.83));
      }
      head.rotation.z=.066*sin(a*.99);head.rotation.y=.17*sin(.91*t);
      locks.forEach((l,i)=>{l.rotation.y=.335*sin(t*2+.283*i);l.rotation.z=.22*sin(t*2.39+.18*i);});
    }};
  }
  function panda(){
    const g=group(),head=group(g,[.884,.61,0]),b=new Sculpt(),h=new Sculpt(),legs=[];
    b.oval(0xcccbed,[-.27,.015,0],[1.16,.85,.836],null,22,white);
    b.oval(ink,[.456,.202,0],[.479,.789,.875],[0,0,.36],19,0x37425e);
    b.dot(white,[-1.33,.27,0],.23);
    h.oval(0xc8cfe6,[.083,0,0],[.801,.79,.919],[0,0,.069],22,white)
      .oval(white,[.687,-.184,0],[.326,.28,.463],null,15)
      .oval(ink,[.98,-.113,0],[.097,.088,.16],null,13);
    for(const s of pair){
      h.oval(ink,[-.102,.628,.632*s],[.219,.319,.328],null,15,0x303952);
      h.oval(0x4e455b,[.021,.68,.686*s],[.164,.21,.241],null,12);
      h.oval(ink,[.676,.065,.437*s],[.139,.274,.227],[s*.59,-s*.515,.14],16);
      eye(h,.773,.113,.465*s,.119,s,0x774932);
      h.oval(0xffadaa,[.668,-.177,.587*s],[.042,.059,.129],[0,-s*.65,0],11);
      h.line(ink,[[1.001,-.166,0,.015],[1.003,-.244,s*.081,.014],[.97,-.224,s*.17,.008]],9,6);
      for(const f of [-1,1]){
        const limb=group(g,[f*.757,-.165,s*.492]),p=new Sculpt();
        p.oval(ink,[f*.124,-.29,0],[.323,.531,.327],[0,0,.341*f],15,0x303851);
        p.oval(ink,[.18*f,-.63,0],[.375,.251,.298],null,15);
        p.oval(0xdb98ac,[.274*f,-.853,0],[.187,.045,.159],[0,0,.2*f],11);
        for(let a=-1;a<=1;a++)p.dot(0xffbec3,[.478*f,-.723,a*.123],.053,8);
        p.mesh(limb);legs.push([limb,s,f]);
      }
    }
    // A sprig of bamboo held in the mouth.
    h.line(0x679756,[[.989,-.235,.107,.031],[1.18,-.184,.472,.041],[1.51,.144,.921,.015]],9,8,0xc7f268);
    for(let i=0;i<4;i++){
      const s=i%2?1:-1,t=i*.118;
      h.plume(teal,0xc5ff72,[[1.2+t,-.17+t,.559+t,.016],[1.311+t,.215*s+t,.74+t,.111],[1.41+t,.4*s+t,1+t,0]],[1,0,0],.16,9);
    }
    b.mesh(g);h.mesh(head);
    return {g,seat:[-.41,.818,0],tick(t){
      head.rotation.set(.114*sin(t*2),.24*cos(t*1.62),.08*sin(t*3)-.13);
      legs.forEach(([leg,s,f])=>leg.rotation.z=.64*sin(t*3.12+s*1.54+f*1.52)+.26*f);
    }};
  }
  function tortoise(){
    const g=group(),shell=new Sculpt(),legs=[],head=group(g,[1.33,-.047,0]);
    shell.oval(0x487580,[0,-.084,0],[1.879,.458,1.426],null,26,0x16434c)
      .oval(0x082835,[0,.05,0],[1.779,1.046,1.334],null,32,0x128587);
    shell.hoop(gold,[0,.031,0],1.857,1.416,.055,PI/2,64);
    const surface=(x,z)=>[x,1.048*sqrt(Math.max(.025,1-(x/1.779)**2-(z/1.334)**2))+.078,z];
    const hex=(x,z,r)=>{
      const outline=[];
      for(let i=0;i<=6;i++){
        const a=(i+.5)*TAU/6,u=x+r*cos(a),w=z+r*sin(a);
        outline.push([...surface(u,w),.031]);
      }
      shell.line(0xe4c175,outline,18,6,0x28e7c3);
      const p=surface(x,z);
      shell.dot(0x6af2cd,p,.044,7);
    };
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
      const x=(i+.5*(j&1))*.714,z=j*.618;
      if((x/1.54)**2+(z/1.2)**2<=1)hex(x,z,.403);
    }
    shell.line(0x376c6b,[[-1.39,-.05,0,.28],[-1.981,-.287,0,.159],[-2.31,.018,0,.002]],13,9);
    for(const s of pair){
      for(let j=0;j<7;j++){
        const x=(j-3)*.467,z=1.427*sqrt(1-(x/1.85)**2)*s;
        shell.plume(0x155671,0x0accac,[[x,.084,z*.94,.075],[x-.107,.09,z,.207],[x-.275,-.18,z*1.07,0]],[1,0,0],.57,9);
      }
      for(const f of [-1,1]){
        const leg=group(g,[f*.997,-.135,s*.803]),b=new Sculpt();
        b.oval(0x133e5e,[-.13,-.195,s*.515],[.47,.288,.863],[s*.36,-s*.27,0],17,0x2ea69a);
        for(let i=-1;i<=1;i++){
          b.oval(0x2b7e8e,[-.21+i*.26,-.292,s*1.026],[.113,.048,.276],[.35*s,-.17*s,0],9,light);
          b.line(0xe0c689,[[-.24+i*.26,-.43,s*1.21,.089],[-.32+i*.267,-.521,s*1.427,.06],[-.36+i*.277,-.63,s*1.61,0]],9);
        }
        b.mesh(leg);legs.push([leg,s,f]);
      }
    }
    const b=new Sculpt();
    b.line(0x0f5363,[[0,-.14,0,.325],[.465,-.034,0,.304],[.759,.308,0,.35]],10,13,teal)
      .oval(0x308e89,[.866,.292,0],[.539,.422,.46],null,18,0x52b39c)
      .oval(0xf2c774,[1.136,.162,0],[.346,.191,.35],null,13,light);
    for(const s of pair){
      eye(b,1.052,.391,.367*s,.112,s,gold);
      b.line(gold,[[1.194,.421,.243*s,.025],[.955,.617,.322*s,.061],[.574,.806,.506*s,0]],9);
      b.dot(ink,[1.38,.272,s*.141],.023);
      b.line(ink,[[1.475,.162,0,.013],[1.389,.147,s*.228,.013],[1.21,.181,s*.341,.003]],7,5);
    }
    shell.mesh(g);b.mesh(head);
    // The guardian serpent rises through a loop behind the shell.
    const snake=group(g,[-1.25,.39,0]),v=new Sculpt();
    v.line(0x244465,[[.3,-.15,-.6,.22],[-.36,.35,-.66,.235],[-.66,.68,-.14,.207],
      [-.33,1.14,.153,.184],[-.019,1.592,-.153,.166],[-.331,2,-.59,.147],[-.227,2.285,-.68,.142],[.157,2.376,-.65,.161]],35,12,0x41be9f);
    v.line(0x5fffd4,[[.3,-.122,-.385,.026],[-.36,.35,-.43,.027],[-.66,.68,.074,.026],[-.33,1.14,.336,.025],
      [-.019,1.592,.015,.02],[-.331,2,-.438,.02],[-.227,2.285,-.536,.017],[.157,2.376,-.491,.01]],36,6,light);
    v.oval(teal,[.285,2.377,-.623],[.344,.216,.274],null,14,0x65dfc8);
    for(const s of pair){
      eye(v,.424,2.419,-.632+.195*s,.063,s,0xf69936);
      v.line(gold,[[.194,2.503,-.629+.135*s,.068],[.104,2.66,-.645+.179*s,.047],[-.126,2.787,-.664+.254*s,0]],9,7,light);
      v.line(red,[[.574,2.331,-.623,.025],[.809,2.301,-.623,.02],[.877,2.277,-.623+s*.065,0]],6,6);
    }
    v.mesh(snake);
    return {g,seat:[.43,1.094,0],tick(t){
      legs.forEach(([l,s,f])=>{l.rotation.x=s*.521*sin(t*1.64+f*.784);l.rotation.y=s*.356*cos(t*1.64+f*.784);});
      snake.rotation.z=.13*sin(t*1.23);snake.rotation.x=.15*cos(t*1.72);
      head.rotation.y=.21*sin(t*.955);head.rotation.z=.095*cos(t*1.41);
    }};
  }
  function phoenix(kind){
    const crane=kind==='bird',fire=kind==='vermillion',g=group(),head=group(g,[.856,.552,0]);
    const base=crane?0xbddef4:fire?0x67143f:0xa6486b,
      end=crane?0xfaf8ff:fire?0xff562e:0xffb22e,accent=crane?0x34598a:fire?0xffb836:0xffedde;
    const feather=crane?0x304076:fire?0x9a103d:0xe14d32;
    const h=new Sculpt(),b=new Sculpt(),tail=[];
    b.oval(base,[-.18,.01,0],[1.267,.492,.416],[0,0,.169],21,end)
      .line(base,[[.29,.047,0,.387],[.643,.333,0,.31],[.818,.63,0,.194],[1.035,.867,0,.2]],18,11,end);
    h.oval(base,[.239,.298,0],[.32,.311,.25],null,16,end);
    h.line(gold,[[.453,.323,0,.123],[.668,.318,0,.104],[crane?1.259:.873,crane?.299:.196,0,0]],10,10,light,.85);
    h.oval(0xb7313b,[.586,.26,0],[.2,.019,.115],[0,0,-.124],10);
    for(const s of pair){
      eye(h,.338,.349,.202*s,.075,s,crane?gold:0xd78517);
      h.line(accent,[[.43,.407,s*.138,.008],[.237,.466,s*.19,.038],[-.119,.492,s*.243,0]],10,6);
      if(!crane)for(let i=0;i<4;i++){
        const v=i/3;
        h.plume(end,accent,[[.196,.512-v*.134,.098*s,.057],[-.176,.577-v*.162,.157*s,.082],[-.541,.62-v*.296,.21*s,.041],
          [-.725,.867-v*.346,.246*s,.001]],[0,1,0],.34);
        b.plume(feather,accent,[[.936,.658-v*.236,.151*s,.028],[.592,.517-v*.248,.289*s,.116],
          [.237,.435-v*.27,.392*s,.081],[-.005,.446-v*.368,.429*s,0]]);
      }
      b.line(gold,[[-.157,-.222,s*.124,.069],[-.373,-.463,.131*s,.053],[-.821,-.404,.152*s,.038],[-1.068,-.38,s*.164,.028]],11,7);
      for(let j=-1;j<=1;j++)b.line(gold,[[-1,-.383,s*.158,.032],[-1.27,-.381,.164*s+j*.064,.022],[-1.339,-.46,.164*s+j*.086,0]],7,5);
    }
    if(crane)h.oval(red,[.18,.562,0],[.164,.086,.14],null,12);
    else h.plume(feather,light,[[.25,.558,0,.025],[-.033,.819,0,.145],[-.392,.782,0,.078],[-.69,1.013,0,0]]);
    if(fire){
      for(let j=-2;j<=2;j++){
        const z=j*.115;
        h.plume(0xac1026,light,[[.077,.469,z*.41,.03],[-.089,.766,z*.89,.125],[.044,1.114-.1*Math.abs(j),z,.063],[-.157,1.51-.2*Math.abs(j),z,.001]],[1,0,0],.45);
      }
      h.dot(0xfff69a,[.437,.472,0],.055);
    }else if(!crane){
      for(const s of pair){
        h.line(gold,[[.01,.58,s*.06,.027],[-.32,.74,s*.159,.027],[-.923,.51,s*.33,.016],[-1.083,.56,s*.356,.007]],15,6,light);
        h.dot(teal,[-1.073,.58,s*.357],.064);
      }
    }
    const wings=pinions(group(g,[.141,.159,0]),base,end,crane?accent:gold,crane?1.13:fire?1.32:1.59,crane?'small':'bird');
    for(let i=-4;i<=4;i++){
      const s=i/4,k=1-Math.abs(s),x=-(crane?.6+.4*k:fire?1.34+1.58*k:2.18+2*k);
      const plume=group(g,[-.929,-.123,0]),q=new Sculpt(),z=s*(crane?.466:fire?2.024:1.992);
      const high=crane?.103:fire?(i%2?1.69:.67)+.61*k-.36:.36*cos(i*1.6)-.18;
      q.plume(i%2?base:end,crane?accent:i%2?accent:gold,[[0,0,0,.101],[x*.246,-.052,z*.25,.175],
        [x*.63,-.33*k,z*.752,.134],[x*.886,high*.691,z,.163],[x,high,z*.93,0]],[.097,.359,1],.37,17);
      if(!crane){
        q.line(light,[[0,.036,0,.014],[x*.25,.017,z*.25,.015],[x*.63,-.33*k+.064,z*.752,.013],[x*.887,high*.69+.038,z,0]],19,5);
        if(!fire)q.oval(teal,[x*.888,high*.69+.047,z],[.187,.057,.105],[0,0,-high*.48],11,0x33d9c5);
        else q.plume(red,gold,[[x*.49,0,z*.51,.03],[x*.676,.07,z*.703,.086],[x*.86,high+.26,z,0]],[0,1,0],.3,10);
      }
      q.mesh(plume);tail.push(plume);
    }
    b.mesh(g);h.mesh(head);
    if(!crane){
      g.add(glow(fire?0xff453d:0xffbb2e,0,.1,-.083,3.7,.36));
      head.add(glow(0xffb434,.32,.1,0,1.53,.27));
    }
    return {g,seat:[-.17,.489,0],tick(t){
      wings((crane?3.6:fire?2.95:2.24)*t+.267,crane?.64:.68);
      tail.forEach((l,i)=>{l.rotation.z=.196*sin(t*1.86+.57*i);l.rotation.y=.105*sin(t*1.24+.43*i);});
      head.rotation.y=.228*sin(t*1.58);head.rotation.z=.09*cos(t*2.13);
    }};
  }
  function swimmer(large){
    const g=group(),b=new Sculpt(),tail=group(g,[-1.014,.012,0]),f=new Sculpt();
    const shade=large?0x172765:0xc2314a,fin=large?0x348fe0:0xf48119,lightFin=large?0x7cf5f7:0xffdc68;
    const w=large?.83:.311;
    b.line(shade,[[1.977,.083,0,.028],[1.724,.102,0,.408],[1.295,.087,0,.609],[.442,0,0,.735],[-.467,0,0,.602],[-1.235,0,0,.396]],33,22,fin,w/.76);
    b.oval(large?0xaecefb:0xf77918,[.45,-.246,0],[1.36,.528,.794*w],[0,0,.064],21,large?white:lightFin);
    b.plume(fin,lightFin,[[.302,.473,0,.039],[.037,.777,0,.23],[-.373,.992,0,.121],[-.726,1.071,0,.008]],[1,0,0],.227);
    for(const s of pair){
      eye(b,1.326,.108,s*w*.752,large?.096:.162,s,gold);
      b.line(shade,[[1.898,-.128,0,.024],[1.709,-.175,s*.405*w,.02],[1.388,-.164,s*.635*w,.014]],12,6);
      for(let k=0;k<9;k++){
        const x=.933-k*.19,z=w*(.913+.066*sin(k*.4)-.0052*k*k);
        b.dot(k%3?lightFin:gold,[x,.159+.122*sin(k*.87),s*z],.03+.014*cos(k),7);
      }
      if(large){
        b.line(gold,[[1.594,.263,s*.57],[1.216,.351,s*.742],[.831,.184,s*.84],[.613,.011,s*.93],[.865,-.09,s*.83]].map(([x,y,z],i)=>[x,y,z,.015+i*.005]),21,6,light);
        b.line(light,[[1.64,.05,s*.474,.034],[1.958,-.042,s*.557,.018],[2.15,-.24,s*.761,.012],[1.72,-.434,s*1.252,.008],[.97,-.31,s*1.563,.002]],22,6,lightFin);
      }else{
        b.plume(red,lightFin,[[.616,.09,s*.21,.07],[.233,-.17,s*.54,.148],[-.15,-.32,s*.757,0]]);
        for(let j=0;j<3;j++)b.oval(0xffde84,[.572-j*.491,.123,.282*s-j*.01*s],[.084,.345,.039],[0,0,-.22],10);
      }
    }
    f.line(shade,[[.232,0,0,.493],[-.307,.024,0,.359],[-.804,0,0,.21],[-1.26,.006,0,.135]],17,13,fin,large?.91:.46);
    for(const s of pair){
      f.plume(fin,lightFin,[[-1,0,0,.12],[-1.296,.036,s*.061,.329],[-1.58,.105,.596*s,.292],[-2,.29,s*1.347,0]],[1,.12,.14],.324);
      for(let j=0;j<3;j++)f.line(gold,[[-1.089-j*.16,0,0,.025],[-1.46-j*.133,.193,s*.608,.016],[-1.966,.299,s*1.33,0]],10,5);
    }
    const flap=large?pinions(group(g,[.238,.126,0]),shade,fin,gold,1.73,'kun'):null;
    if(!large){tail.rotation.x=PI/2;b.oval(fin,[-1.14,0,0],[.424,.411,.19],null,14,shade);}
    b.mesh(g);f.mesh(tail);
    return {g,seat:[.62,.681,0],tick(t){
      if(large){tail.rotation.z=.316*sin(t*2.04);flap(t*1.38,.457);}
      else tail.rotation.y=.416*sin(5.27*t);
    }};
  }
  function woodland(id){
    const fox=id==='fox',deer=id==='deer',fur=fox?0xff9745:deer?0xc18652:0xfbf1de;
    const g=group(),b=new Sculpt(),legs=[],tails=[];
    const h=deer?1.28:.8;
    b.oval(fur,[0,.18,0],[.875,.45,.39],null,18,white)
     .line(fur,[[.47,.15,0,.37],[.68,h*.67,0,.26],[.79,h,0,.22]],12,10,white)
     .oval(fur,[.84,h,0],[.37,.365,.34],null,16,white)
     .oval(white,[1.115,h-.103,0],[fox?.303:.198,.163,.211])
     .dot(ink,[fox?1.38:1.285,h-.083,0],.066);
    for(const s of pair){
      const len=deer?.395:fox?.56:1.03;
      b.line(fur,[[.73,h+.167,s*.196,.145],[.69,h+.2+len*.52,s*.324,.122],[.565,h+.17+len,s*.42,.015]],10,8,fox?ink:0xffacba);
      eye(b,1.061,h+.034,.238*s,.073,s);
      if(deer)horns(b,.78,h+.27,.12,.83,s,true);
      for(let j=0;j<6;j++)b.dot(white,[-.65+j*.18,.39+.081*sin(j*4),s*.319],.046);
      for(const front of [-1,1]){
        const leg=group(g,[front*.49,.055,s*.206]);
        new Sculpt().line(fur,[[0,0,0,.148],[.12*front,-.382,0,.094],[.024,-.741,0,.069]],9,7,white)
          .oval(deer?ink:white,[.074,-.726,0],[.157,.102,.108]).mesh(leg);
        legs.push([leg,s*front]);
      }
    }
    b.mesh(g);
    for(let i=0;i<(fox?9:1);i++){
      const q=group(g,[-.65,.25,0]),a=(i-4)*.35;
      const tail=new Sculpt();
      if(fox)tail.line(0xf67426,[[0,0,0,.084],[-.57,.37*cos(a),.64*sin(a),.161],[-1.06,1.1*cos(a),1.25*sin(a),.25],[-1.56,1.44*cos(a),1.33*sin(a),.005]],18,9,white);
      else tail.dot(white,[-.23,.07,0],.191);
      tail.mesh(q);tails.push(q);
    }
    return {g,seat:[-.09,.63,0],tick(t){
      for(const [leg,sign] of legs)leg.rotation.z=sign*.46*sin(t*3.5);
      tails.forEach((tail,i)=>tail.rotation.z=.122*sin(t*1.48+i*.64));
    }};
  }
  function makeBeast(id){
    if(['fox','deer','hare'].includes(id))return woodland(id);
    switch(id){
      case 'gold':return dragon(false);
      case 'azure':return dragon(true);
      case 'qilin':return steed(true);
      case 'unicorn':return steed(false);
      case 'panda':return panda();
      case 'turtle':return tortoise();
      case 'peng':return swimmer(true);
      case 'fish':return swimmer(false);
      default:return phoenix(id);
    }
  }
  return {makeBeast,dragon,steed,panda,tortoise,phoenix,swimmer};
})());
