/* Smooth, independently animated expedition vehicles. Local forward is -Z. */
(function(){
  'use strict';
  const MW=window.MW,T=THREE,S=MW.Sculpt;
  const paint=0xe89925,cream=0xfff1d2,ink=0x162633,tire=0x162026,chrome=0xb8cad2,
    glass=0x204352,edge=0x42819a,light=0xffecae,teal=0x148a90,red=0xff4830;
  function wheel(body,wheels,x,y,z,r,car){
    const node=new T.Group(),b=new S(),s=Math.sign(x);
    node.position.set(x,y,z);body.add(node);
    b.hoop(tire,0,0,0,r*.73,r*.27,'x',Math.PI*2,30);
    b.line(ink,[-.07,0,0],[.07,0,0],r*.61,20);
    b.hoop(chrome,s*.087,0,0,r*.57,.018,'x',Math.PI*2,22);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      b.round(car?chrome:0x687584,s*.093,Math.cos(a)*r*.30,Math.sin(a)*r*.30,.037,r*.46,.048,.012,S.rot(a,0,0),1);
    }
    b.line(car?paint:chrome,[0,0,0],[s*.124,0,0],r*.165,14);
    b.mesh(node,S.steel,'wheel');
    node.userData.radius=r;wheels.push(node);
  }
  function road(body,wheels,large){
    const b=new S(),windows=new S(),lamps=new S(),h=large?1.22:1,L=large?2.41:2.13;
    const color=large?0x597873:paint;
    b.round(ink,0,.49,0,h*1.84,.33,L*1.92,.134);
    b.loft(color,[[-L,0,.827,h*.762,.204],[-L+.094,0,.813,h*.925,.273],[-L+.33,0,.8,h,.34],[-1,0,.82,h,.381],[1.34,0,.837,h,.36],[L-.18,0,.822,h*.976,.35],[L,0,.845,h*.853,.298]],'z',28,.32);
    b.round(color,0,1.122,-1.42,1.67,.114,1.072,.054,S.rot(-.065));
    // Glazing and roof share a continuously tapering cabin.
    windows.loft(glass,[[-1.096,0,1.136,.851*h,.034],[-.94,0,1.219,.877*h,.117],[-.49,0,1.434,.843*h,.322],[-.33,0,1.453,.859*h,.354],[1.39,0,1.451,.849*h,.351],[1.827,0,1.329,.84*h,.246],[1.94,0,1.18,.82*h,.056]],'z',28,.27);
    b.round(cream,0,1.794,.524,1.757*h,.132,2.276,.065);
    b.round(ink,0,.634,-L,1.907*h,.176,.226,.075);
    b.round(ink,0,.633,L,1.883*h,.172,.2,.067);
    b.round(ink,0,.882,-L-.01,1.05,.309,.064,.031);
    for(let i=-3;i<=3;i++)b.round(chrome,i*.12,.882,-L-.049,.036,.226,.023,.01,null,1);
    b.round(cream,0,.653,-L-.125,.508,.115,.022,.01);
    b.round(ink,0,.916,L,.619,.243,.093,.038);
    b.round(cream,0,.91,L+.059,.468,.129,.016,.007);
    for(const s of [-1,1]){
      b.round(ink,s*h,.443,0,.16,.121,1.73,.039);
      b.round(ink,s*.831*h,1.439,.279,.089,.632,.143,.036);
      b.round(cream,s*.818*h,1.453,1.487,.103,.601,.129,.034,S.rot(.32));
      b.line(cream,[s*.817*h,1.155,-1.044],[s*.793*h,1.775,-.48],.054,10);
      b.line(ink,[s*.822*h,1.252,-.793],[s*1.056*h,1.303,-.743],.038);
      b.round(ink,s*1.07*h,1.329,-.719,.22,.143,.144,.058);
      b.round(edge,s*1.07*h,1.336,-.641,.161,.086,.034,.016);
      b.round(cream,s*h*.992,.99,.022,.026,.063,L*1.516,.012);
      b.round(ink,s*h*1.002,.868,.263,.016,.535,.023,.007);
      for(const z of [.022,1.134])b.round(ink,s*h*.997,1.082,z,.045,.052,.18,.016);
      b.line(ink,[s*.671*h,1.923,-.445],[s*.671*h,1.923,1.45],.043);
      for(const z of [-.368,1.32])b.box(ink,s*.67*h,1.884,z,.086,.118,.105);
      for(const z of (large?[-1.595,0,1.595]:[-1.378,1.365])){
        b.hoop(ink,s*h,.429,z,.488,.065,'x',Math.PI,24);
        wheel(body,wheels,s*(h+.013),.439,z,.439,true);
      }
      b.line(ink,[s*.72*h,.929,-L+.091],[s*.72*h,.929,-L-.078],.154,24);
      lamps.line(light,[s*.72*h,.929,-L-.08],[s*.72*h,.929,-L-.087],.112,20);
      lamps.hoop(cream,s*.72*h,.929,-L-.088,.133,.014);
      b.round(ink,s*.711*h,.924,L,.213,.369,.092,.045);
      lamps.round(red,s*.711*h,.946,L+.051,.151,.247,.03,.014);
    }
    for(const z of [-.23,1.176])b.round(ink,0,1.954,z,1.547*h,.037,.098,.016);
    b.mesh(body,S.steel,'trail-shell');windows.mesh(body,S.enamel,'panoramic-glass');
    lamps.mesh(body,S.neon,'lamps');
  }
  function rail(body,wheels){
    const b=new S(),windows=new S(),lamps=new S();
    b.loft(0xe7eff1,[[-5.16,0,1.05,.56,.226],[-4.953,0,1.162,1.091,.602],[-4.27,0,1.598,1.326,1.014],[-3.64,0,1.74,1.395,1.19],[3.92,0,1.74,1.395,1.19],[4.61,0,1.634,1.389,1.023],[4.89,0,1.621,1.264,.94]],'z',28,.43);
    b.round(ink,0,.57,0,2.37,.325,9.12,.131);
    windows.round(glass,0,2.103,-4.565,2.043,.86,.176,.087,S.rot(.647));
    for(const s of [-1,1]){
      b.round(teal,1.383*s,1.371,.123,.096,.208,8.42,.047);
      b.round(0xffb347,1.392*s,1.19,.123,.062,.057,8.365,.024);
      for(let i=-2;i<=2;i++)windows.round(glass,s*1.365,2.028,i*1.038,.143,.741,.939,.07);
      for(const z of [-3.122,3.182]){
        b.round(0x207078,s*1.338,1.777,z,.157,1.732,.96,.074);
        windows.round(ink,s*1.425,2.132,z,.058,.545,.665,.028);
        b.box(chrome,s*1.46,1.78,z,.023,1.66,.035);
      }
      for(const z of [-3.3,-2.5,2.5,3.3])wheel(body,wheels,s*1.118,.369,z,.369,false);
      lamps.round(light,s*.79,1.366,-5.013,.49,.102,.124,.045,S.rot(.4,-s*.24));
    }
    b.round(0x8a9da7,0,2.94,.2,1.43,.226,5.416,.106);
    b.mesh(body,S.steel);windows.mesh(body,S.enamel);lamps.mesh(body,S.neon);
  }
  function wings(body,type,wheels,rotors){
    const b=new S(),w=new S();
    if(type==='drone'){
      b.oval(cream,0,.059,0,.486,.231,.608,24);
      b.oval(ink,0,-.046,0,.471,.183,.596,20);
      b.oval(ink,0,-.189,-.477,.194,.185,.17,18);
      w.oval(edge,0,-.193,-.631,.103,.1,.06,14);
      for(const s of [-1,1])for(const f of [-1,1]){
        b.line(ink,[.27*s,.073,.26*f],[.944*s,.052,.932*f],.072,10);
        b.pillar(paint,s*.943,-.068,f*.932,.133,.228,.96,14);
        b.line(ink,[.371*s,-.036,.31*f],[.47*s,-.401,.42*f],.032);
        const r=new T.Group(),blade=new S();
        blade.oval(ink,0,0,0,.55,.021,.069,14);
        blade.pillar(chrome,0,-.025,0,.062,.073,1,12);
        blade.mesh(r,S.steel);r.position.set(s*.943,.209,f*.932);body.add(r);rotors.push(r);wheels.push(r);
      }
    }else{
      b.loft(cream,[[-4.17,0,.846,.028,.031],[-3.26,0,.851,.371,.339],[-1.83,0,.884,.605,.468],[-.6,0,.862,.696,.595],[1.33,0,.886,.671,.504],[2.85,0,.946,.41,.298]],'z',28);
      w.oval(glass,0,1.196,-1.34,.493,.484,1.175,28);
      for(const s of [-1,1]){
        if(s<0)b.loft(0x427e9e,[[-1.052,0,.78,.66,.053],[.63,0,.795,3.371,.117],[1.267,0,.801,3.309,.079],[1.361,0,.819,.551,.053]],'z',16,.55);
        b.round(ink,s*.487,1.397,2.106,.093,1.272,1.148,.046,S.rot(.48,0,-s*.24));
        b.round(paint,s*.622,1.889,2.365,.105,.221,1.148,.047,S.rot(.48,0,-s*.24));
        b.oval(paint,s*3.203,.818,.977,.158,.079,.455);
        b.line(ink,[s*.344,.809,2.24],[s*.344,.815,2.92],.267,18);
        w.hoop(0x63c8ff,s*.344,.815,2.923,.175,.041);
        if(s<0)b.oval(cream,0,.946,2.322,1.732,.071,.625,18);
        if(s<0)continue;
        for(const [x,z] of [[0,-1.68],[-.736,1.26],[.736,1.26]]){
          b.line(chrome,[x*.65,.741,z+.12],[x,.186,z],.044);
          wheel(body,wheels,x,.18,z,.18,false);
        }
      }
    }
    b.mesh(body,S.steel);w.mesh(body,S.enamel);
  }
  function ferry(body){
    const b=new S(),w=new S();
    b.loft(0x174451,[[-3.27,0,.795,.082,.122],[-2.627,0,.508,.764,.417],[-1.372,0,.4,1.241,.497],[.74,0,.38,1.356,.53],[2.586,0,.397,1.291,.475],[3,0,.471,1.147,.386]],'z',24,.59);
    b.loft(cream,[[-3.31,0,.881,.103,.06],[-2.698,0,.867,.819,.076],[-1.382,0,.863,1.317,.099],[.72,0,.86,1.412,.114],[2.974,0,.856,1.231,.096]],'z',22,.52);
    b.round(cream,0,1.206,.272,1.821,.613,2.835,.136);
    w.loft(glass,[[-1.062,0,1.52,.811,.081],[-.436,0,1.846,.829,.386],[1.317,0,1.815,.817,.34]],'z',20,.297);
    b.round(0xe6ece5,0,2.224,.496,1.889,.143,2.413,.062);
    b.pillar(ink,0,2.27,.934,.051,1.017);
    b.oval(paint,0,3.289,.933,.092,.089,.097);
    for(const s of [-1,1]){
      b.line(cream,[s*.79,1.475,-1.043],[s*.794,2.191,-.434],.054);
      let last=[0,1.343,-3.029];
      for(const [x,z] of [[.687,-2.581],[1.179,-1.408],[1.261,.39],[1.168,2.719]]){
        const pt=[s*x,1.343,z];
        b.line(chrome,[x*s,.926,z],pt,.027);b.line(chrome,last,pt,.031);last=pt;
      }
      b.hoop(0xf25b33,s*.938,1.476,.646,.284,.063,'x');
      for(const z of [-.121,1.62])b.oval(ink,s*1.33,.735,z,.123,.306,.12);
    }
    b.mesh(body,S.steel);w.mesh(body,S.enamel);
  }
  function distant(type,dimensions,color){
    const b=new S(),[width,h,length]=dimensions;
    const x=width/2,z=length/2;
    if(type==='jet'||type==='drone'){
      b.oval(color,0,h*.476,0,x*.198,h*.27,z,10);
      b.oval(0x397694,0,h*.41,z*.15,x,h*.061,z*.235,9);
      b.oval(glass,0,h*.612,-z*.36,x*.15,h*.208,z*.258,8);
    }else if(type==='mech'){
      b.oval(color,0,h*.652,0,x,h*.291,z*.67,10);
      for(const s of [-1,1])b.box(ink,x*s*.47,h*.26,0,x*.42,h*.52,z*.52);
    }else{
      b.loft(color,[[-z,0,h*.37,x*.65,h*.13],[-z*.71,0,h*.38,x,h*.235],[z*.89,0,h*.38,x,h*.235],[z,0,h*.38,x*.831,h*.173]],'z',8,.5);
      b.oval(glass,0,h*.659,z*.125,x*.862,h*.25,z*.628,9);
      b.box(cream,0,h*.88,z*.124,x*1.4,h*.076,z*.873);
      if(['car','apc','train','tank','aa'].includes(type))
        for(const s of [-1,1])for(const k of [-1,1])b.oval(tire,x*.819*s,h*.18,z*.661*k,x*.21,h*.18,h*.18,8);
    }
    return b.mesh(null,S.cloth,'silhouette');
  }
  MW.Transport={distant,build(type){
    const sizes={car:[2.22,1.98,4.42],apc:[2.68,1.98,4.96],train:[3,3.1,10],jet:[6.7,2.05,7.3],boat:[2.8,3.3,6.32],drone:[2.8,.73,2.84]};
    if(!Object.hasOwn(sizes,type))return null;
    const body=new T.Group(),group=new T.LOD(),turret=new T.Group(),wheels=[],rotors=[];
    if(type==='car'||type==='apc')road(body,wheels,type==='apc');
    else if(type==='train')rail(body,wheels);
    else if(type==='boat')ferry(body);
    else wings(body,type,wheels,rotors);
    group.addLevel(body,0);
    group.addLevel(distant(type,sizes[type],type==='car'?paint:type==='boat'?teal:cream),type==='drone'?72:125);
    return {body,group,turret,type,wheels,rotors,legs:[],barrel:null,radar:null,exhaust:null};
  }};
})();
