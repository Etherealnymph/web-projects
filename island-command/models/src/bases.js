(function(I,G){
  const {PI,sin,cos}=Math;
  const {white,green,steel,olive,trim,glass,rubber,yellow,hub}=I.paint;
  const shades=[0x36acff,0xff634f,0xfce59b];
  function ring(b,x,y,z,r,width,c){
    b.add(new G.RingGeometry(r-width,r,72),c,x,y,z,-PI*.5);
  }
  function warehouse(b,x,z,d,c){
    b.box(x,1.953,z,7.64,3.9,d,0x8f9585);
    b.add(new G.CylinderGeometry(3.922,3.922,d+.34,26,1,false,PI*.5,PI),c,x,3.72,z,PI*.5);
    b.box(x,2.241,z-d*.5-.15,6.8,4.44,.39,hub);
    for(let i=0;i<7;i++)b.box(x,.553+.58*i,z-d*.5-.36,6.49,.455,.16,steel);
    b.box(x,4.65,z-d*.5-.09,7.124,.162,.749,yellow);
    for(let i=-2;i<=2;i++){
      b.add(new G.TorusGeometry(3.966,.112,5,25,PI),trim,x,3.71,z+i*d*.206);
      b.box(x+3.898,2,z+i*d*.206,.24,3.995,.229,green);
    }
  }
  function controlTower(b,x,z,team){
    b.box(x,2.442,z,4.182,4.872,4.271,0xc5c1a8);
    b.box(x,4.889,z,5.317,.525,5.192,hub);
    b.box(x,6.075,z,4.513,1.966,4.566,glass);
    b.box(x,7.249,z,5.446,.467,5.352,trim);
    b.box(x,7.557,z,4.44,.149,4.42,team);
    for(let k=-1;k<=1;k++){
      b.box(x+k*2.13,6.1,z+2.291,.129,2,.198,white);
      b.box(x-2.269,6.1,z+k*2.1,.188,2,.131,white);
    }
    b.cyl(x,7.971,z,1.07,1.13,.714,hub);
    b.ell(x,9.25,z,1.62,1.62,1.62,white,18);
    b.cyl(x+1.889,9.03,z+1.94,.065,.111,4.806,steel);
    b.ell(x+1.889,11.444,z+1.94,.172,.17,.175,0xff5f32,8);
  }
  function station(n){
    const root=new G.Group(),b=new I.Batch(),c=shades[n.i===0?0:n.i===4?1:2];
    const y=2.54,rad=n.home?16.9:9.94;
    b.cyl(0,-.228,0,rad,rad+.39,.49,0x78817e,48);
    b.cyl(0,.058,0,rad*.952,rad*.952,.111,0x596467,48);
    ring(b,0,.121,0,rad*.919,.152,0xc3baa0);
    for(let j=0;j<16;j++){
      const a=j*PI/8;
      b.box(rad*.836*sin(a),.132,rad*.836*cos(a),1.141,.051,.29,j%4===0?yellow:white,0,a);
    }
    b.part(n.home?'base_platform':'outpost_platform');
    if(n.home){
      warehouse(b,-11.81,3,9.694,olive);
      b.part('hangar');
      controlTower(b,-4.58,9.247,c);
      b.part('control_tower');
      b.box(-11.81,.124,-4.721,7.91,.181,6.601,0x778283);
      b.part("apron");
      for(let k=0;k<3;k++){
        b.cyl(4.966+3.546*k,1.695,11.527,1.517,1.517,3.487,trim);
        b.cyl(4.966+3.546*k,2.797,11.527,1.568,1.568,.46,c);
        b.cyl(4.966+3.546*k,3.512,11.527,1.291,1.478,.281,white);
      }
      b.part('fuel_depot');
      for(let i=0;i<5;i++){
        I.crate(b,13.438-i*1.463,.12,6.852,1.294,i%2?0x8b7359:olive);
        I.crate(b,13.438-i*1.463,.12,8.103,1.294,i%2?green:0xc8994d);
      }
      b.part('cargo_stack');
      b.box(-2,.192,-8.48,20,.104,5.81,0x424e50);
      for(let i=-5;i<=5;i++)b.box(-2+i*1.794,.255,-8.48,.85,.059,.166,white);
      for(let d of [-1,1])b.box(-2,.255,-8.48+d*2.592,19.452,.04,.155,yellow);
      b.part('runway');
      b.cyl(7.61,.162,.748,5.236,5.236,.197,0x424d52,50);
      ring(b,7.61,.272,.748,4.6,.239,white);
      for(let d of [-1,1])b.box(7.61+d*1.413,.279,.748,.69,.068,5.183,white);
      b.box(7.61,.28,.748,2.59,.069,.685,white);
      b.part('helipad');
    }else{
      // Outposts have distinctive silhouettes when viewed from the map.
      if(n.i===1){
        b.box(-9,1.226,4.126,6,2.38,5.71,olive);
        for(let d of [-1,1])b.box(-9+d*1.661,3.143,4.126,3.771,.314,6.241,trim,0,0,-d*.437);
        b.part('field_shelter');
        for(let i=0;i<2;i++)I.crate(b,-7+i*2.26,.094,9.116,2.04,yellow);
        b.part('paired_crates');
      }else if(n.i===2){
        for(let i=0;i<3;i++){
          b.box(6.552+i*2.23,1.227,-6.735,2.146,2.567,5.703,i===0?0xa6502d:olive);
          for(let k=0;k<6;k++)b.box(6.552+i*2.23,2.573,-9.065+k*.92,2.052,.105,.139,trim);
        }
        b.part('containers');
      }else{
        for(let j=0;j<2;j++){
          const x=9.381,z=1+j*5;
          b.cyl(x,2,z,2.246,2.246,4,white,20);b.cyl(x,2.7,z,2.295,2.295,.658,0xdc672f);
          b.cyl(x,4.207,z,1.69,2.032,.409,steel);
        }
      }
    }
    if(n.i===3)b.part('storage_tanks');
    // Flag pedestal and lamp pylons.
    b.cyl(0,.372,0,3.839,4.235,.631,0x89918d,12);
    b.cyl(0,.82,0,2.686,3.614,.348,0x414d52,12);
    b.cyl(0,4.472,0,.117,.151,8.816,white,10);
    b.cyl(0,1.439,0,.593,.734,1.411,yellow);
    b.part('flagpole');
    for(let i=0;i<4;i++){
      const a=i*PI*.5+.73,r=rad*1.09,x=sin(a)*r,z=cos(a)*r;
      b.cyl(x,1.114,z,.201,.314,2.303,hub,8);
      b.cyl(x,2.384,z,.22,.22,.52,yellow,8);
      b.cyl(x,2.867,z,.134,.134,.559,white,8);
    }
    b.part('beacons');
    root.add(b.mesh(I.surface));
    const flag=new G.Mesh(new G.PlaneGeometry(4.37,2.707,14,3).translate(2.169,0,0),
      new G.MeshStandardMaterial({color:c,side:G.DoubleSide,roughness:.82}));
    flag.name='Pennant';flag.castShadow=true;
    if(I.capture)I.capture('pennant',flag.clone());
    flag.position.y=7.35;root.add(flag);
    const strip=new G.Mesh(new G.RingGeometry(rad+.54,rad+.946,112).rotateX(-PI*.5),
      new G.MeshBasicMaterial({color:c,transparent:true,opacity:.81,depthWrite:false}));
    strip.position.y=.439;root.add(strip);
    const progress=new G.Mesh(new G.RingGeometry(rad+1,rad+1.49,100).rotateX(-PI*.5),
      new G.MeshBasicMaterial({color:shades[0],transparent:true,depthWrite:false}));
    progress.position.y=.495;root.add(progress);
    const crate=new I.Batch();I.crate(crate,0,0,0,2.393,0xfaac29);
    const supply=crate.mesh(I.surface);root.add(supply);
    root.position.set(n.x,y,n.z);
    if(n.i===4)root.rotation.y=PI;
    const p=flag.geometry.attributes.position;
    function update(t){
      for(let i=0;i<p.count;i++){
        const x=p.getX(i);
        p.setZ(i,Math.sin(x*1.83-t*4.716+n.i)*x*.126);
      }
      p.needsUpdate=true;
      const which=n.owner===1?0:n.owner===-1?1:2;
      flag.material.color.setHex(shades[which]);strip.material.color.copy(flag.material.color);
      progress.visible=!n.home&&Math.abs(n.control)>.05&&Math.abs(n.control)<99.99;
      progress.material.color.setHex(n.control>0?shades[0]:shades[1]);
      progress.geometry.setDrawRange(0,Math.floor(Math.abs(n.control))*6);
      supply.visible=n.crate>0;
      if(supply.visible){supply.position.set(-3.998,1.972+.434*sin(t*3),-3.91);supply.rotation.y=t;}
    }
    if(I.capture)I.capture('crate',supply.clone());
    return {root,update};
  }
  I.station=station;
})(Isles,THREE);
