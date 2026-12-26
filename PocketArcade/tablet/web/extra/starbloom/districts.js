'use strict';
Object.assign(SB,(()=>{
  const {T,V,R,models:M}=SB,{MW}=M;
  const mini=[
    ['forbidden','紫禁城','重檐宫阙',3],['changan','唐长安','灯火长街',0],
    ['uestc','电子科大 · 清水河','玻璃穹顶',19],['zh1z','珠海一中','环形跑道',30],
    ['taiwan','台湾海峡','红砖港湾',37],['japan','富士山','雪峰与木塔',8],
    ['beijing','北京 · 中轴新境','宫门中轴',3],['washington','华盛顿','纪念碑公园',30],
    ['tokyo','东京','湾岸铁塔',19],['earth','世界大陆','环洲公园',12]
  ];
  const earthPlaces=[
    {id:'home',name:'星落村',note:'归家 · 地球建设',category:'漫游'},
    {id:'bay',name:'澄江双城',note:'跨海桥 · 云台',category:'漫游'},
    ...M.ink.scrolls.map(scroll=>({id:scroll.id,name:scroll.name,note:scroll.medium,category:'入画',scroll})),
    ...M.Tide.tracks.map((track,i)=>({id:'tide'+i,name:track.name,note:'驾驶快艇 · '+track.length+' m',category:'水路',track:i})),
    ...mini.map(([id,name,note,profile])=>({id,name,note,profile,category:'小世界'})),
    ...M.cities.map((city,i)=>({id:'city'+i,name:city.name,note:city.land+' · '+city.landmark,city,profile:city.template??i,category:'山河'}))
  ];
  const earthIndex=new Map(earthPlaces.map(p=>[p.id,p]));
  function disposeScene(scene){
    const items=new Set();
    scene.traverse(m=>{
      if(m.isInstancedMesh)items.add(m);
      if(m.geometry)items.add(m.geometry);
      for(const mat of [].concat(m.material||[])){
        items.add(mat);
        for(const map of [mat.map,mat.emissiveMap,mat.alphaMap])if(map)items.add(map);
      }
    });
    items.forEach(o=>o.dispose());scene.clear();
  }
  // Roads, water, bridge approaches and lots share one metre-based layout.
  function district(place){
    const {id,profile}=place,c=place.city||M.cities[profile],style=c.architecture;
    const night=id==='changan',snow=c.style==='snow',dry=c.style==='desert';
    const coast=['coast','strait','river','water'].includes(c.style)&&id!=='zh1z';
    const arch=[1,10].includes(profile),modern=style==='glass',rng=R(c.seed+id.length);
    const {wall,roof,wood,flat}=M.paintCity(style);
    const scene=new T.Scene(),b=new M.Batch(),detail=new MW.Batch(),lit=new M.Batch();
    scene.background=new T.Color(night?0x172448:snow?0xc4daf1:dry?0xffce9d:0x86ceed);
    scene.fog=new T.FogExp2(night?0x403655:snow?0xf8f5f1:0xffe2cb,.0042);
    const sun=new T.DirectionalLight(night?0xff995c:0xffedd1,night?.46:1.24);
    sun.position.set(-45,65,40);scene.add(sun,new T.HemisphereLight(night?0x8396dd:0xfff8f2,0x9c7f84,night?.49:.83));
    const solids=[];
    function block(x,z,w,d){solids.push({x,z,w:w*.5,d:d*.5});}
    const ground=snow?0xe6eef8:dry?0xd4ac73:0x86b46a,stone=modern?0x9dacae:0xd9be9b;
    const waterZ=arch?-8:-54,edge=coast?waterZ+5:-198;
    const bridgeX=arch?0:33;
    b.box(0,-.53,(198+edge)/2,396,1.06,198-edge,ground);
    if(coast){
      b.box(0,-.53,(edge-208)/2,396,1.06,edge+188,ground);
      b.box(0,-.34,waterZ,396,.12,10,0x329aaa);
      for(const k of [-1,1])b.box(0,-.42,waterZ+5*k,396,.91,.23,0x837c70);
      for(let i=0;i<530;i++)b.box(300*rng()-150,-.269,waterZ+9.5*rng()-4.75,rng()*2.7,.012,.06,0x8ad7d2);
      if(!arch){
        b.box(bridgeX,.052,waterZ,5,.16,10.4,wood);
        for(const q of [-2.4,2.4]){
          b.box(bridgeX+q,1.07,waterZ,.15,.17,10.2,wood);
          for(let j=-5;j<=5;j+=2)b.box(bridgeX+q,.6,waterZ+j,.16,1.07,.16,wood);
        }
      }
    }
    const streets=[-120,-88,-24,12,52,92,132];
    for(const z of streets)b.box(0,.012,z,300,.024,6,stone);
    for(const x of [-99,-66,-33,0,33,66,99]){
      for(const [a,e] of (coast?[[-150,waterZ-5],[edge,150]]:[[-150,150]])){
        b.box(x,.019,(a+e)*.5,6,.038,e-a,stone);
        for(const side of [-3.18,3.18])b.box(x+side,.043,(a+e)*.5,.32,.086,e-a,0xb6a895);
      }
    }
    function pitched(x,y,z,w,d,h){
      if(['palace','gray','wood','minnan'].includes(style))MW.roof(detail,x,y,z,w,d,h,roof);
      else M.gable(b,x,y,z,w,d,h,style);
    }
    function building(x,z,w,d,levels,grand=false){
      const h=levels*3.35;
      block(x,z,w+.5,d+.52);
      b.box(x,h/2,z,w,h,d,wall);
      b.box(x,.18,z,w+.34,.36,d+.34,0x87766e);
      M.facade(b,style,x,0,z,w,d,h);
      if(!flat){
        if(grand||style==='palace'&&Math.abs(x)<22&&Math.abs(z)<40)pitched(x,h,z,w+1.8,d+1.5,2.56);
        else M.gable(b,x,h,z,w+.95,d+1,1.65,style);
      }
      if(grand&&['palace','gray'].includes(style)){
        const eave=h*.64;
        MW.roof(detail,x,eave,z,w+3.4,d+3.4,1.65,roof);
        for(const face of [-1,1]){
          const front=z+face*(d/2+.12);
          for(let i=-4;i<=4;i++){
            const px=x+i*w*.112;
            b.cyl(px,eave/2,front+face*.95,.19,.23,eave,0xa23127);
            b.cyl(px,.21,front+face*.95,.34,.39,.44,0xb5a48b);
            b.cyl(px,eave-.47,front+face*.95,.27,.21,.43,0xe7ae47);
            block(px,front+face*.95,.62,.62);
            b.box(px,1.81,front,w*.108,3.42,.18,0x752625);
            (night?lit:b).box(px,2.29,front+face*.105,w*.093,1.98,.046,night?0xffca74:0x553d32);
            for(let j=-3;j<=3;j++)b.box(px+j*w*.012,2.29,front+face*.17,.06,2,.055,0xe1ae60);
            for(let j=-2;j<=2;j++)b.box(px,2.29+j*.35,front+face*.17,w*.095,.052,.052,0xe1ae60);
          }
          b.box(x,eave-.42,front+face,w+1.2,.32,.27,0x266263);
          b.box(x,eave+.72,front,w*.3,1.12,.27,0x132f51);
          for(let k=-1;k<=1;k++)b.box(x+k*1.55,eave+.72,front+face*.17,.44,.44,.1,0xf4ca65,0,0,.785);
        }
        return;
      }
      for(const face of [-1,1]){
        const front=z+face*(d/2+.05);
        b.box(x,1.21,front,1.68,2.42,.12,wood);
        b.box(x+.38,1.11,front+face*.09,.073,.36,.07,0xfdd672);
        for(let f=0;f<levels;f++){
          if(f&&modern)continue;
          const y=f*3.35+1.78;
          for(let j=-2;j<=2;j++){
            if(!j&&!f)continue;
            const px=x+j*w*.186;
            b.box(px,y,front,w*.134,1.53,.12,wood);
            (night?lit:b).box(px,y,front+face*.072,w*.115,1.29,.043,night?0xffad42:0x497582);
            b.box(px,y,front+face*.11,.063,1.31,.05,wood);
          }
        }
        if(style==='terrace'||style==='arcade')for(const k of [-1,-.46,.46,1])block(x+k*w*.45,front+face*1.52,.4,.4);
        if(face===1)for(const k of [-1,1]){
          const side=x+k*(w*.5+.045);
          for(let f=0;f<levels;f++)for(let j=-1;j<=1;j++)
            b.box(side,1.76+f*3.35,z+j*d*.29,.11,1.36,d*.18,night?0xe79542:0x466578);
        }
      }
    }
    const campus=id==='zh1z',tower=id==='tokyo',park=id==='washington'||id==='earth';
    for(let col=-4;col<4;col++)for(const z of [-104,-72,-39,-6,32,72,112]){
      const x=col*33+16.5;
      if(coast&&Math.abs(z-waterZ)<15)continue;
      if(Math.abs(x)<(campus||tower||park?55:24)&&z>=-72&&z<=32)continue;
      if(rng()<.13)continue;
      const n=modern?3+Math.floor(rng()*11):1+Math.floor(rng()*3);
      building(x,z,14+rng()*7,10+rng()*7,n);
    }
    // Keep the main sightline and the centre of the plaza open.
    const focus=-9;
    let start=14;
    if(arch){
      const a=new M.Batch();
      M.landmark(a,lit,0,-.26,0,c,profile,(x,y,z,w,d,h)=>M.gable(a,x,y,z,w,d,h,style));
      const span=new T.Mesh(a.geo(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
      span.rotation.y=Math.PI/2;span.position.z=waterZ;scene.add(span);
      building(0,-36,17,10,2,true);
    }else if(campus){
      MW.field(detail,0,.055,-23,44,26);
      building(0,-66,47,12,5);start=9;
    }else if(id==='uestc'){
      MW.skylight(detail,0,0,-9);block(0,-9,17.3,17.3);building(0,-36,26,14,5);
    }else if(tower){
      MW.tower(detail,0,0,-4);
      for(const a of [-1,1])for(const k of [-1,1]){
        block(38.6*a,38.6*k-4,3.5,3.5);block(34*a,34*k-4,2.3,2.3);
      }
      start=83;
    }else if(id==='washington'){
      MW.monument(detail,0,0,-8);block(0,-8,17,17);start=49;
    }else if(id==='earth'){
      const globe=new T.Mesh(new T.SphereGeometry(4,40,28),new T.MeshLambertMaterial({color:0x438cc7}));
      globe.position.set(0,5,-7);scene.add(globe);
      const grid=new T.Mesh(new T.SphereGeometry(4.03,24,14),new T.MeshBasicMaterial({wireframe:true,color:0xafe6c9}));
      globe.add(grid);b.cyl(0,.6,-7,2.4,3,1.2,wood);
      block(0,-7,6,6);
    }else if(['forbidden','beijing','changan'].includes(id)){
      building(0,-11,25,13,2,true);
      building(0,-39,19,12,3,true);
      for(const side of [-1,1])for(let j=0;j<7;j++){
        const x=side*6,z=16-j*2.5;
        b.cyl(x,1.9,z,.085,.12,3.8,wood);block(x,z,.27,.27);
        lit.ell(x,3.8,z,.53,.72,.53,0xff6321);b.cyl(x,4.52,z,.13,.35,.18,wood);
      }
    }else{
      M.landmark(b,lit,0,0,focus,c,profile,pitched);
      block(0,focus,[18,21,29].includes(profile)?16:9,6);
      if(id==='japan'){
        b.cyl(0,50,-191,10,123,102,0x557bb1,42);
        b.cyl(0,91,-191,10.3,33.2,20.5,0xf8fbff,42);
      }
    }
    for(let i=0;i<85;i++){
      const a=i*2.4,h=24+rng()*60;
      b.cyl(218*Math.sin(a),h*.44,218*Math.cos(a),2,38,h,dry?0xc28b59:snow?0xc9d2e8:0x598e86,8);
    }
    for(let i=0;i<285;i++){
      const x=300*rng()-150,z=300*rng()-150;
      if(tower&&Math.abs(x)<42&&Math.abs(z+4)<42||Math.abs(x)<11||Math.abs(x-Math.round(x/33)*33)<4.7||streets.some(s=>Math.abs(z-s)<4.6)
        ||coast&&Math.abs(z-waterZ)<7||(campus&&Math.abs(x)<46&&Math.abs(z+23)<30)
        ||solids.some(o=>Math.abs(x-o.x)<o.w+2.2&&Math.abs(z-o.z)<o.d+2.2))continue;
      if(style==='palm'||dry)M.palm(b,x,0,z,4+rng()*2);
      else MW.tree(detail,x,0,z,4+rng()*2,1.85,snow?0xecfdff:i%5?0x498458:0xff9fb6);
      block(x,z,.6,.6);
    }
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    scene.add(new T.Mesh(b.geo(),mat));
    if(detail.p.length)scene.add(detail.build(mat));
    if(lit.p.length)scene.add(new T.Mesh(lit.geo(),new T.MeshBasicMaterial({vertexColors:true})));
    function floor(x,z,r){
      if(Math.max(Math.abs(x),Math.abs(z))>148-r||solids.some(o=>Math.abs(x-o.x)<o.w+r&&Math.abs(z-o.z)<o.d+r))return null;
      if(coast&&Math.abs(z-waterZ)<(arch?6.1:5.1)+r){
        if(Math.abs(x-bridgeX)>(arch?1.6:2.24)-r)return Math.abs(z-waterZ)>(arch?6:5)+r?.04:null;
        return arch?Math.max(.04,2.315-.033*((z-waterZ)/.71)**2):.135;
      }
      return .04;
    }
    return {scene,floor,spawn:[0,start],dispose:()=>disposeScene(scene)};
  }
  return {district,earthPlaces,earthIndex,disposeScene};
})());
