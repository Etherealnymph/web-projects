// Local +Z is the front of the character. Shared, immutable meshes for the wardrobe and avatar.
function tailor(T){
  const sphere=new T.SphereGeometry(1,24,16),cylinder=new T.CylinderGeometry(1,1,1,20)
  const colors=new Map()
  const yellow=0xffb523,cream=0xffdfa2,blue=0x137ea1,snow=0xe9f8ff,fabric=0xb4def0,seal=0x244563
  function group(root,x=0,y=0,z=0){
    const o=new T.Group();root.add(o);o.position.set(x,y,z);return o
  }
  function add(root,g,c,x,y,z,w=1,h=1,d=1,shine=20){
    const key=c+'-'+shine
    if(!colors.has(key))colors.set(key,new T.MeshPhongMaterial({color:c,shininess:shine,specular:shine>60?0x687a8b:0x17161b,side:T.DoubleSide}))
    const m=new T.Mesh(g,colors.get(key))
    m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);return m
  }
  const ball=(root,c,...args)=>add(root,sphere,c,...args)
  const ring=(root,c,x,y,z,r,t,stretch=1)=>{
    const b=add(root,new T.TorusGeometry(r,t,8,40),c,x,y,z,1,stretch,1)
    return b
  }
  function pipe(root,c,points,r=.006){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    return add(root,new T.TubeGeometry(curve,Math.max(points.length*3,8),r,7,false),c,0,0,0)
  }
  function shape(root,c,profile,zScale=1){
    const p=new T.SplineCurve(profile.map(([y,r])=>new T.Vector2(r,y))).getPoints(42)
    return add(root,new T.LatheGeometry(p,40),c,0,0,0,1,1,zScale)
  }
  // Batch static clothing details in limb-local coordinates, retaining independent joints.
  function sew(root,recursive=false){
    const objects=[]
    if(recursive)root.traverse(o=>{if(o.isMesh)objects.push(o)})
    else for(const o of root.children)if(o.isMesh)objects.push(o)
    if(objects.length<2)return
    root.updateWorldMatrix(true,true)
    const local=root.matrixWorld.clone().invert(),pos=[],normal=[],colors=[],index=[]
    for(const o of objects){
      const g=o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(local,o.matrixWorld))
      const start=pos.length/3,c=o.material.color
      pos.push(...g.attributes.position.array);normal.push(...g.attributes.normal.array)
      for(let j=0;j<g.attributes.position.count;j++)colors.push(c.r,c.g,c.b)
      for(const j of g.index.array)index.push(start+j)
      o.removeFromParent()
    }
    const merged=new T.BufferGeometry()
    for(const [k,v] of Object.entries({position:pos,normal,color:colors}))merged.setAttribute(k,new T.Float32BufferAttribute(v,3))
    merged.setIndex(index)
    const mat=new T.MeshPhongMaterial({vertexColors:true,specular:0x131d2a,shininess:28,side:T.DoubleSide})
    root.add(new T.Mesh(merged,mat))
  }
  function boot(root,s=1){
    ball(root,snow,0,.081,.041,.114,.091,.165)
    ball(root,seal,0,.029,.04,.115,.026,.17)
    add(root,cylinder,snow,0,.139,0,.102,.127,.104)
    add(root,cylinder,blue,0,.194,0,.105,.027,.107)
    pipe(root,blue,[[-.092,.117,.078],[0,.137,.137],[.092,.117,.078]],.008)
  }
  function lockerOutfit(root){
    const o=group(root,0,.586,.711)
    // Curved hanger, stitched coverall, fabric folds, cuffs, patch, zipper and boot covers.
    pipe(o,seal,[[-.225,1.138,0],[-.02,1.245,0],[.225,1.138,0]],.014)
    pipe(o,0x91aeba,[[0,1.23,0],[0,1.37,0],[.042,1.425,0],[-.018,1.467,0],[-.044,1.431,0]],.011)
    shape(o,fabric,[[.55,0],[.554,.135],[.645,.154],[.7,.137],[.85,.158],[1.032,.18],[1.124,.196],[1.175,.126],[1.185,0]],.63)
    const hood=group(o,0,1.19,0)
    ball(hood,snow,0,.071,0,.137,.169,.122)
    ball(hood,seal,0,.078,.061,.115,.104,.074)
    ball(hood,0x4b8eaf,0,.091,.089,.101,.065,.056,80)
    pipe(hood,snow,[[-.079,.121,.122],[-.037,.14,.131],[.059,.142,.116]],.006)
    ball(hood,fabric,0,.012,.099,.105,.064,.054)
    for(let i=0;i<3;i++)pipe(hood,snow,[[-.075,.034-i*.017,.128],[0,.029-i*.017,.154],[.075,.034-i*.017,.128]],.003)
    for(const side of [-1,1]){
      const arm=group(o,side*.17,1.095,0)
      arm.rotation.z=side*.119
      shape(arm,snow,[[-.506,0],[-.504,.038],[-.471,.045],[-.445,.063],[-.408,.055],[-.38,.061],[-.297,.057],[-.235,.066],[-.2,.061],[-.015,.078],[.045,.052],[.056,0]],1.04)
      add(arm,cylinder,blue,0,-.489,0,.049,.046,.05)
      pipe(arm,blue,[[side*.012,.033,.047],[side*.042,-.01,.067],[side*.047,-.15,.052]],.008)
      const leg=group(o,side*.082,.63,0)
      leg.rotation.z=side*.037
      shape(leg,fabric,[[-.61,0],[-.605,.05],[-.56,.053],[-.53,.071],[-.494,.068],[-.46,.073],[-.3,.066],[-.26,.082],[-.23,.074],[-.021,.082],[.034,.044],[.04,0]],1.18)
      pipe(leg,snow,[[0,-.04,.093],[0,-.3,.082],[0,-.54,.078]],.003)
      add(leg,cylinder,blue,0,-.584,0,.056,.034,.067)
      pipe(o,blue,[[side*.151,1.112,.079],[side*.117,1.036,.094],[side*.009,1.012,.109]],.008)
      const shoe=group(o,side*.145,-.421,.081);shoe.rotation.y=side*.21;shoe.scale.setScalar(1.08);boot(shoe)
    }
    pipe(o,blue,[[0,1.146,.093],[0,1.055,.117],[0,.84,.101],[0,.655,.099],[.032,.608,.085]],.009)
    pipe(o,snow,[[.009,1.14,.102],[.009,1.042,.12],[.009,.81,.103],[.009,.664,.095]],.004)
    ball(o,seal,0,1.092,.12,.012,.024,.005)
    ball(o,snow,.082,.939,.092,.05,.049,.011)
    pipe(o,blue,[[.046,.94,.104],[.117,.94,.104]],.008)
    ring(o,blue,0,.711,0,.139,.01,.64).rotation.x=Math.PI/2
    sew(o,true)
    return o
  }
  function mascot(root,shadow){
    const hero=group(root),body=group(hero),head=group(body,0,1.101,.017)
    const profile=[[.124,0],[.138,.157],[.191,.254],[.303,.326],[.46,.361],[.615,.344],[.754,.294],[.884,.196],[.989,0]]
    const torso=shape(body,yellow,profile,.905)
    const belly=[],pts=torso.geometry.attributes.position
    const gold=new T.Color(yellow),warm=new T.Color(cream),shade=new T.Color()
    for(let i=0;i<pts.count;i++){
      const x=pts.getX(i),y=pts.getY(i),z=pts.getZ(i)
      const d=(x/.248)**2+((y-.468)/.29)**2
      shade.copy(gold).lerp(warm,z>0?T.MathUtils.smoothstep(1-d,-.22,.27):0)
      belly.push(shade.r,shade.g,shade.b)
    }
    torso.geometry.setAttribute('color',new T.Float32BufferAttribute(belly,3))
    torso.material=new T.MeshPhongMaterial({vertexColors:true,shininess:15,specular:0x111111})
    // Displace the same continuous cheek surface so the muzzle has no intersecting sphere seam.
    const face=shape(head,yellow,[[-.314,0],[-.303,.163],[-.256,.265],[-.196,.316],[-.099,.345],[.036,.328],[.164,.278],[.269,.181],[.31,.073],[.315,0]],.971)
    const fp=face.geometry.attributes.position
    for(let i=0;i<fp.count;i++){
      const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i)
      if(z>0)fp.setZ(i,z+.034*Math.exp(-((x/.18)**2+((y+.14)/.089)**2)))
    }
    face.geometry.computeVertexNormals()
    for(const side of [-1,1]){
      const eye=group(head,side*.157,-.004,.276)
      eye.rotation.y=side*.433
      ball(eye,0xd58d23,0,0,0,.069,.071,.025)
      ball(eye,0x372813,0,0,.009,.06,.064,.031)
      ball(eye,0x377f35,0,0,.013,.055,.059,.032,70)
      ball(eye,0x100f0b,0,.004,.023,.044,.048,.028,90)
      ball(eye,0xffffff,-.014,.024,.05,.009,.01,.004)
      ball(eye,0xd0fff1,.013,-.005,.052,.004,.004,.002)
      sew(eye,true)
    }
    pipe(head,0xd48a1d,[[-.031,-.125,.363],[0,-.134,.363],[.033,-.125,.363]],.0028)
    const hood=group(head),suit=group(body)
    const shell=add(hood,new T.SphereGeometry(1,48,28,0,Math.PI*2,.929,Math.PI-.929),snow,0,-.022,.01,.381,.408,.369)
    shell.rotation.x=Math.PI/2
    ring(hood,blue,0,-.022,.253,.305,.017,.972)
    ball(hood,fabric,0,-.205,.273,.245,.121,.117)
    for(let i=0;i<3;i++)pipe(hood,snow,[[-.17,-.164-.033*i,.35],[0,-.17-.033*i,.392],[.17,-.164-.033*i,.35]],.005)
    shape(suit,fabric,profile.map(([y,r])=>[y,r*1.057]),.953)
    ring(suit,blue,0,.353,0,.365,.018,.949).rotation.x=Math.PI/2
    pipe(suit,blue,[[0,.24,.29],[0,.466,.374],[0,.61,.351],[0,.798,.268]],.01)
    for(const side of [-1,1]){
      pipe(suit,blue,[[side*.088,.821,-.184],[side*.221,.75,-.21],[side*.31,.605,-.182]],.014)
      pipe(suit,snow,[[side*.038,.707,-.306],[side*.181,.65,-.299],[side*.238,.632,-.245]],.008)
    }
    ball(suit,blue,.144,.611,.326,.055,.042,.015).rotation.y=.45
    sew(hood,true);sew(suit,true)
    const limbs=[]
    for(const side of [-1,1]){
      const arm=group(body,side*.299,.758,-.002)
      arm.rotation.z=side*.275
      ball(arm,yellow,0,-.14,0,.101,.216,.113)
      const sleeve=group(arm),glove=group(arm)
      ball(sleeve,snow,0,-.12,0,.116,.212,.124)
      add(sleeve,cylinder,blue,0,-.272,0,.099,.05,.104)
      ball(glove,0x6dd8d5,0,-.316,.008,.092,.103,.093)
      ball(glove,0x6dd8d5,-side*.048,-.297,.074,.046,.057,.041)
      const leg=group(body,side*.198,.27,.011)
      ball(leg,yellow,0,-.138,0,.117,.161,.119)
      ball(leg,yellow,0,-.204,.024,.119,.079,.139)
      for(let k=-1;k<=1;k++)ball(leg,0x9f602e,k*.056,-.238,.152-Math.abs(k)*.017,.022,.022,.025)
      const shoe=group(leg,0,-.283,0);shoe.scale.setScalar(1.17);boot(shoe)
      sew(leg);sew(shoe,true);sew(sleeve);sew(glove)
      limbs.push({arm,sleeve,glove,leg,shoe,side})
    }
    if(shadow){
      const shade=new T.Mesh(new T.PlaneGeometry(1.42,1.06),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
      shade.rotation.x=-Math.PI/2;shade.position.y=.021;hero.add(shade)
    }
    function update(kit,phase,amount,spread=0){
      hood.visible=kit>=2;suit.visible=kit>=3
      body.position.y=.026+amount*.041*Math.abs(Math.sin(phase))
      body.rotation.z=amount*.05*Math.sin(phase)
      head.rotation.z=-body.rotation.z*.69
      head.rotation.x=-.126+amount*.04*Math.sin(phase*2)
      for(const {arm,leg,side,sleeve,glove,shoe} of limbs){
        sleeve.visible=suit.visible;glove.visible=kit>=5;shoe.visible=kit>=4
        arm.rotation.z=side*(.275+.72*spread)
        arm.rotation.x=-side*amount*.53*Math.sin(phase)
        leg.rotation.x=side*amount*.59*Math.sin(phase)
        leg.position.y=.27+amount*.053*Math.max(0,side*Math.cos(phase))
      }
    }
    return {hero,update}
  }
  return {mascot,lockerOutfit}
}

// Lightweight fitting mirror for a browser with Canvas 2D only.
function drawKitPortrait(g,w,h,level,yaw){
  const scale=Math.min(w/168,h/213)
  g.translate(w/2,h/2);g.scale(scale,scale)
  const hood=level>=2,suit=level>=3,boots=level>=4,gloves=level>=5
  const t=Math.sin(yaw),front=Math.cos(yaw),dx=t*25
  const ivory=['#fffeff','#e6f6ff','#88acca'],gold=['#ffea7b','#ffc02a','#ea8523']
  const fabric=suit?ivory:gold,blue=['#78ffff','#15c4d5','#1089b4']
  function oval(x,y,rx,ry,paint,tilt=0){
    g.beginPath();g.ellipse(x,y,rx,ry,tilt,0,Math.PI*2)
    if(typeof paint==='string')g.fillStyle=paint
    else{
      const gradient=g.createRadialGradient(x-rx*.22,y-ry*.52,0,x,y,Math.max(rx,ry)*1.12)
      gradient.addColorStop(0,paint[0]);gradient.addColorStop(.67,paint[1]);gradient.addColorStop(1,paint[2])
      g.fillStyle=gradient
    }
    g.fill()
  }
  function line(a,b,c,d,color,width){
    g.strokeStyle=color;g.lineWidth=width;g.lineCap='round'
    g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()
  }
  oval(0,87,62,10,'#03193363')
  const sides=[-1,1]
  const arm=s=>{
    const x=s*(34+Math.abs(front)*14),y=18+s*t*7
    oval(x,y,12,31,fabric,-s*.26)
    if(suit)line(x+s*11,y+21,x-s*4,y+24,'#3286ae',3.3)
    oval(x+4*s,y+29,9,10,gloves?blue:gold)
  }
  for(const s of sides){
    if(s*t<0)arm(s)
    const x=s*(16+6*Math.abs(front)),y=66+s*t*3
    oval(x,y,16,23,fabric)
    oval(x+t*5,y+13,19,11,boots?ivory:gold)
    if(boots)line(x-15,y+4,x+15,y+4,'#307eab',3)
    else if(front>0)for(let i=-1;i<=1;i++)oval(x+7*i+t*7,y+20,2.7,2.6,'#af6629')
  }
  oval(0,25,47,52,fabric)
  if(front>-.08){
    if(!suit)oval(dx,30,31*Math.max(.36,front),35,['#fff9ce','#ffe5a9','#f8c57a'])
    else{
      line(dx,0,dx,70,'#3f8aa8',2);line(dx+2,0,dx+2,70,'#fff',1.4)
      line(dx-4,9,dx+4,9,'#247ea8',4)
      if(front>.55){
        line(dx+9,20,dx+24,20,'#14a79f',5)
        line(dx+10,24,dx+23,24,'#72afbd',1.2)
        line(dx+11,26,dx+22,26,'#72afbd',1)
      }
    }
  }
  for(const s of sides)if(s*t>=0)arm(s)
  if(suit)oval(0,-2,38,7,'#3f85a9')
  oval(0,-44,50,48,hood?ivory:gold)
  if(front<-.32)return
  const face=36*Math.max(.45,front),cx=t*28
  if(hood){
    oval(cx,-40,face+7,33,'#235477')
    oval(cx,-42,face+4,29,'#9ed3e0')
    oval(cx,-42,face+2,27,'#ffc12e')
  }
  for(const s of sides){
    if(s*t>0&&front<.23)continue
    const x=cx+s*.584*face,y=-49
    oval(x,y,9,10.5,'#806322');oval(x,y,8,9.5,'#71a32c')
    oval(x,y-1,6.7,8,'#0c201d');oval(x-2.7,y-4,2.45,2.3,'#fff')
    oval(x+2,y+1,1,1,'#b2ffe2')
  }
  if(hood){
    oval(cx,-25,face*.87,14,['#ffffff','#f7fdff','#a2cfe4'])
    for(let i=0;i<2;i++)line(cx-face*.56,-26+i*5,cx+face*.56,-26+i*5,'#a9d1e4',1.2)
  }else{
    g.beginPath();g.moveTo(cx-6,-27);g.quadraticCurveTo(cx,-23,cx+6,-27)
    g.strokeStyle='#cf8525';g.lineWidth=1.2;g.stroke()
  }
}
