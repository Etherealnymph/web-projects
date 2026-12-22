// Characters face local -Z. Rings are [height, half width, half depth, depth offset].
// Sharing vertices around each ring keeps highlights continuous on faces and fabric.
(function(E,T,I){
  'use strict';
  const {sin,cos,PI}=Math;
  function form(batch,color,rings,n=16,cx=0,cz=0){
    const vertices=[],triangles=[];
    for(let j=0;j<rings.length;j++){
      const [y,w,d,dz=0]=rings[j];
      for(let k=0;k<n;k++){
        const a=k*2*PI/n;
        vertices.push(cx+w*cos(a),y,cz+dz+d*sin(a));
        if(!j)continue;
        const u=(j-1)*n+k,v=(j-1)*n+(k+1)%n;
        triangles.push(u,u+n,v,v,u+n,v+n);
      }
    }
    const last=vertices.length/3-n;
    for(let k=1;k<n-1;k++)triangles.push(0,k,k+1,last,last+k+1,last+k);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setIndex(triangles);geo.computeVertexNormals();
    batch.add(geo,color,0,0,0);
  }
  const uniform=side=>side>0?
    {suit:0x3e5852,trim:0x658174,plate:0x34494b,mark:0x50d6f9}:
    {suit:0x67423c,trim:0x986650,plate:0x573839,mark:0xff6a44};
  const charcoal=0x212a32,black=0x151d22;
  function face(b,k,skin){
    const hair=k===4?0x6a6056:k===2?0x462b24:0x251e20;
    form(b,skin,[[1.49,.035,.053,-.045],[1.51,.063,.079,-.036],[1.55,.086,.102,-.022],
      [1.605,.105,.115,-.009],[1.654,.105,.12],[1.71,.1,.112],[1.75,.074,.09],[1.764,.028,.04]],28);
    b.ell(0,1.71,.02,.115,.093,.131,hair,22);
    for(let i=-3;i<=3;i++){
      const a=i*.34;
      b.ell(.097*sin(a),1.72+.017*sin(i+k),-.107*cos(a),.03,.036,.019,hair,12);
    }
    b.ell(0,1.646,.084,.108,.125,.073,hair,20);
    if(k%2){
      b.ell(0,1.723,.149,.069,.077,.073,hair,18);
      b.ell(0,1.701,.141,.073,.022,.059,0xbe9254,14);
    }
    if(!k){
      form(b,0xcd9653,[[1.705,.19,.202],[1.718,.198,.206],[1.737,.161,.172],
        [1.778,.106,.105],[1.828,.07,.071],[1.833,.04,.04]],32);
      b.ell(0,1.752,0,.142,.014,.15,0x6b4628,24);
    }
    for(const s of [-1,1]){
      b.ell(.099*s,1.59,.002,.019,.036,.019,skin,14);
      b.ell(.096*s,1.659,-.018,.018,.054,.038,hair,14);
      b.ell(.044*s,1.61,-.116,.022,.009,.006,0xe9d0b7,12);
      b.ell(.043*s,1.61,-.122,.008,.009,.004,0x322322,12);
      b.line(.023*s,1.632,-.124,.064*s,1.633,-.103,.005,hair,10);
      b.line(.027*s,1.615,-.123,.064*s,1.614,-.103,.0026,hair,8);
      b.ell(.096*s,1.697,-.032,.022,.055,.038,hair,14);
    }
    b.ell(0,1.593,-.122,.013,.029,.016,skin,14);
    b.ell(0,1.573,-.133,.016,.011,.013,skin,14);
    b.ell(0,1.549,-.125,.022,.004,.004,0x9f564e,14);
  }
  function helmet(b,c,medic){
    const paint=medic?0xd4d5c6:c.trim;
    form(b,charcoal,[[1.476,.052,.066,-.017],[1.52,.102,.108],[1.608,.134,.13],
      [1.69,.12,.141],[1.743,.09,.129]],22);
    b.ell(0,1.709,.014,.153,.136,.172,paint,26);
    form(b,c.plate,[[1.659,.148,.175],[1.666,.16,.184],[1.69,.157,.181],[1.698,.152,.168]],24);
    b.ell(0,1.639,-.071,.145,.072,.111,black,22);
    b.ell(0,1.642,-.102,.132,.047,.086,0x1d3a47,24);
    b.ell(0,1.65,-.132,.112,.011,.06,c.mark,20);
    form(b,c.plate,[[1.48,.049,.052],[1.508,.075,.093],[1.556,.089,.106],[1.591,.06,.073]],18,0,-.063);
    for(const s of [-1,1]){
      b.ell(.137*s,1.621,.026,.032,.063,.067,c.plate,18);
      b.ell(.157*s,1.627,.021,.018,.042,.042,charcoal,14);
      b.line(.128*s,1.614,-.006,.078*s,1.513,-.085,.014,paint,10);
      b.line(.102*s,1.723,.125,.098*s,1.787,.065,.009,c.plate,10);
    }
    for(let j=0;j<3;j++)b.ell(0,1.531+.014*j,-.166,.035,.004,.005,black,10);
  }
  function figure(side,k){
    const group=new T.Group(),b=new I.Batch(),citizen=side===0,medic=side!==0&&k===2;
    const palette=uniform(side),skin=[0xc98560,0xe4af87,0xda976a,0xf2b48a,0xba7956,0xdfab80][k];
    const cloth=citizen?[0xd79532,0x347f84,0xb65746,0x796aa7,0xe2cda6,0x659359][k]:palette.suit;
    const trim=citizen?[0x874a2e,0x244555,0x652f30,0x44345f,0x826f53,0x324944][k]:palette.trim;
    const pants=citizen?(k%2?0x403947:0x35415a):palette.plate;
    const coat=citizen&&k%2,bag=citizen?0x714430:palette.plate;
    function attach(parent,batch,x,y,part,s){
      const limb=batch.mesh(I.surface);
      limb.position.set(x,y,0);limb.userData.joint={part,side:s};parent.add(limb);
      return limb;
    }
    form(b,cloth,[[coat?.745:.855,.175,.13],[.91,.186,.136],[1,.161,.117],
      [1.065,.159,.118],[1.17,.185,.13],[1.296,.21,.144],[1.37,.219,.129],[1.421,.156,.105],[1.445,.079,.081]],22);
    b.cyl(0,1.468,0,.067,.083,.147,citizen?skin:charcoal,16);
    form(b,trim,[[1.392,.136,.116],[1.426,.124,.112],[1.464,.099,.091],[1.48,.083,.081]],20);
    form(b,citizen?trim:charcoal,[[.983,.179,.132],[.997,.18,.139],[1.04,.17,.135],[1.054,.157,.125]],20);
    if(citizen){
      face(b,k,skin);
      b.line(-.078,1.426,-.086,.079,1.252,-.141,.012,trim,10);
      b.line(.08,1.427,-.09,-.081,1.252,-.141,.012,trim,10);
      for(let j=0;j<4;j++)b.ell(-.057,1.245-j*.052,-.127,.011,.01,.008,0xdab068,10);
    }else{
      helmet(b,palette,medic);
      form(b,palette.plate,[[1.07,.157,.115],[1.11,.183,.149],[1.32,.212,.165],
        [1.38,.186,.148],[1.402,.143,.12]],18);
      b.ell(0,1.31,-.153,.12,.037,.021,charcoal,16);
      b.ell(0,1.31,-.17,.081,.012,.008,palette.mark,14);
    }
    form(b,bag,[[1.043,.101,.042],[1.068,.152,.084],[1.135,.17,.104],[1.344,.16,.101],
      [1.39,.135,.078],[1.409,.079,.036]],16,0,.154);
    b.ell(0,1.325,.223,.148,.072,.05,citizen?0xa26c47:trim,16);
    b.ell(0,1.151,.217,.126,.071,.061,citizen?0x805335:cloth,14);
    b.ell(0,1.314,.273,.093,.012,.008,citizen?0xe2bb73:palette.mark,16);
    if(medic){
      b.box(0,1.158,.277,.127,.037,.01,0xff4735);
      b.box(0,1.158,.277,.037,.127,.01,0xff4735);
    }
    for(const s of [-1,1]){
      b.line(s*.122,1.38,.204,s*.141,1.386,-.096,.021,bag,12);
      b.line(s*.141,1.386,-.096,s*.137,1.095,-.093,.02,bag,12);
      b.line(s*.106,1.364,.258,s*.107,1.106,.256,.011,charcoal,9);
      b.ell(s*.107,1.231,.264,.017,.021,.009,trim,12);
      b.ell(s*.077,1.385,.23,.012,.011,.008,trim,10);
      if(!citizen){
        b.ell(s*.175,1.019,.004,.061,.092,.091,trim,14);
        b.ell(s*.134,1.216,-.123,.034,.059,.03,trim,16);
      }
      const arm=new I.Batch(),upper=new I.Batch(),lower=new I.Batch();
      form(arm,cloth,[[-.497,.049,.056,-.103],[-.468,.064,.071,-.098],
        [-.366,.068,.073,-.049],[-.299,.063,.063],[-.264,.071,.075,.006],[-.17,.083,.089,.008],
        [-.075,.088,.102],[.016,.084,.091],[.066,.061,.064],[.079,.027,.03]],16);
      arm.ell(0,-.471,-.1,.064,.036,.073,trim,14);
      arm.ell(0,-.542,-.124,.048,.082,.052,citizen?skin:charcoal,14);
      arm.ell(-s*.036,-.531,-.158,.019,.039,.027,citizen?skin:charcoal,12);
      if(!citizen){
        arm.ell(0,-.055,0,.102,.121,.117,palette.plate,16);
        arm.ell(s*.038,-.116,0,.076,.022,.102,palette.mark,16);
        arm.ell(0,-.31,.036,.082,.079,.068,trim,14);
      }
      attach(group,arm,s*(citizen?.224:.24),1.348,'arm',s);
      form(upper,pants,[[-.422,.072,.079],[-.393,.079,.089],[-.311,.082,.091],
        [-.202,.091,.107],[-.105,.099,.117],[.035,.097,.106],[.068,.059,.069]],16);
      if(!citizen)upper.ell(s*.075,-.176,.013,.044,.094,.083,cloth,14);
      const hip=attach(group,upper,s*.101,.919,'hip',s);
      form(lower,pants,[[-.419,.051,.059],[-.332,.069,.078],[-.213,.075,.086,.017],
        [-.147,.08,.093,.021],[-.06,.071,.075],[.01,.078,.084],[.051,.06,.064]],16);
      if(!citizen){
        lower.ell(0,-.015,-.062,.08,.086,.046,trim,16);
        lower.ell(0,-.07,0,.081,.019,.084,charcoal,12);
        lower.ell(0,-.21,.022,.084,.018,.094,charcoal,12);
      }
      const boot=citizen?0x42332f:0x253035;
      form(lower,boot,[[-.483,.07,.138,-.046],[-.46,.081,.146,-.048],[-.422,.081,.143,-.047],
        [-.398,.077,.108,-.017],[-.356,.072,.086],[citizen?-.338:-.277,.079,.089]],16);
      lower.ell(0,-.477,-.052,.085,.027,.156,black,16);
      attach(hip,lower,0,-.412,'knee',s);
    }
    group.add(b.mesh(I.surface));
    group.scale.setScalar(citizen?.946+k*.009:k===1?1.043:1);
    return group;
  }

  // Bake the closest formation poses once. Medium and distant silhouettes have
  // fewer rings, but preserve the helmet, curved shoulders and team markings.
  function marcher(side,step,level,action){
    const b=new I.Batch(),c=uniform(side);
    if(level===0){
      const actor=figure(side,0);
      actor.traverse(o=>{
        const j=o.userData.joint;
        if(j){
          o.rotation.x=I.pose(j,step*.84,step?.7:0);
          if(j.part==='arm')o.rotation.z=j.side*.057;
        }
      });
      actor.updateMatrixWorld(true);
      actor.traverse(o=>{
        if(!o.geometry)return;
        const g=o.geometry.clone().applyMatrix4(o.matrixWorld);
        const attr=g.attributes.color,start=b.c.length;
        b.add(g,0xffffff,0,0,0);
        for(let i=0;i<attr.array.length;i++)b.c[start+i]=attr.array[i];
        o.geometry.dispose();
      });
      return b.geo();
    }
    const near=level===1,n=near?9:5;
    form(b,c.suit,[[.84,.19,.132],[1.04,.169,.144],[1.344,.248,.169],[1.46,.129,.091]],n);
    form(b,c.plate,[[1.03,.118,.048],[1.1,.17,.092],[1.347,.162,.095],[1.4,.107,.061]],n,0,.15);
    b.box(0,1.3,.242,.21,.036,.016,c.mark);
    form(b,charcoal,[[1.427,.071,.085],[1.544,.117,.142],[1.678,.139,.157]],n);
    form(b,c.trim,[[1.65,.156,.167],[1.724,.154,.161],[1.797,.107,.118],[1.826,.055,.056]],n);
    b.box(0,1.626,-.141,.19,.042,.021,c.mark);
    for(const s of [-1,1]){
      const stride=step*s;
      if(action){
        const aim=action==='aim',high=(action==='left'?-1:1)===s;
        const lift=!aim&&high?.32:0,reach=aim?1.33:high?1.99:1.53;
        b.line(s*.11,.9,0,s*.11,.48+lift*.55,-lift,.093,c.suit);
        b.line(s*.11,.48+lift*.55,-lift,s*.11,.11+lift,-.06,.078,c.plate);
        b.ell(s*.11,.092+lift,-.09,.094,.092,.15,charcoal,8);
        b.line(s*.23,1.33,0,s*.25,aim?1.1:1.46,-.21,.096,c.suit);
        b.line(s*.25,aim?1.1:1.46,-.21,aim?s*.05:s*.25,reach,-.42,.076,c.plate);
        b.ell(aim?s*.05:s*.25,reach,-.42,.071,.074,.084,charcoal,8);
        continue;
      }
      form(b,c.plate,[[0,.077,.143,-stride*.152-.035],[.157,.076,.081,-stride*.151],
        [.483,.087,.092,-stride*.07],[.89,.107,.116],[.949,.087,.094]],n,s*.11);
      form(b,c.suit,[[.775,.048,.062,stride*.105-.061],[1.082,.067,.091,stride*.067],
        [1.324,.102,.116],[1.415,.068,.068]],n,s*.235);
      if(near){
        b.ell(s*.242,1.284,0,.108,.121,.122,c.plate,8);
        b.ell(s*.248,1.226,0,.106,.021,.113,c.mark,8);
        b.ell(s*.235,.804,stride*.105-.066,.054,.082,.064,charcoal,7);
        b.ell(s*.11,.099,-stride*.152-.037,.09,.087,.174,charcoal,8);
      }
    }
    return b.geo();
  }
  Object.assign(E,{figure,marcher});
})(Ember,THREE,Isles);
