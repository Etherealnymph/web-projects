// Both the wardrobe and the building use indexed static meshes. Write each
// transformed vertex directly into its final buffer, without cloning a geometry
// (including its unused UVs) for every tile, bolt, sleeve or pipe.
function mergeStatic(T,list){
  let vertices=0,indices=0
  for(const {geo} of list){
    vertices+=geo.attributes.position.count
    indices+=geo.index.count
  }
  const pos=new Float32Array(3*vertices),normal=new Float32Array(pos.length),colors=new Float32Array(pos.length)
  const index=vertices>=65535?new Uint32Array(indices):new Uint16Array(indices)
  const matrix=new T.Matrix3(),v=new T.Vector3()
  let offset=0,k=0
  for(const {geo,transform,color} of list){
    const p=geo.attributes.position.array,n=geo.attributes.normal.array
    matrix.getNormalMatrix(transform)
    const start=offset/3
    for(let i=0;i<p.length;i+=3,offset+=3){
      v.fromArray(p,i).applyMatrix4(transform).toArray(pos,offset)
      v.fromArray(n,i).applyNormalMatrix(matrix).toArray(normal,offset)
      color.toArray(colors,offset)
    }
    const ids=geo.index.array
    for(let j=0;j<ids.length;j++)index[k++]=start+ids[j]
  }
  const geometry=new T.BufferGeometry()
  for(const [name,data] of Object.entries({position:pos,normal,color:colors}))
    geometry.setAttribute(name,new T.BufferAttribute(data,3))
  geometry.setIndex(new T.BufferAttribute(index,1))
  return geometry
}
// Local +Z is the front of the character. Shared, immutable meshes for the wardrobe and avatar.
function tailor(T){
  const sphere=new T.SphereGeometry(1,24,16),cylinder=new T.CylinderGeometry(1,1,1,20)
  const colors=new Map()
  const blue=0x137ea1,snow=0xe9f8ff,fabric=0xb4def0,seal=0x244563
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
    const local=root.matrixWorld.clone().invert()
    const merged=mergeStatic(T,objects.map(o=>({
      geo:o.geometry,transform:new T.Matrix4().multiplyMatrices(local,o.matrixWorld),color:o.material.color
    })))
    for(const o of objects)o.removeFromParent()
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
  function mascot(root,shadow,tint){
    return makeDragon(T,root,shadow,{group,add,ball,pipe,ring,sew,cylinder,boot,tint})
  }
  return {mascot,lockerOutfit}
}

// Lightweight fitting mirror for devices without a WebGL context. Project each
// joint from its local side and depth, then paint far to near around the torso.
function drawKitPortrait(g,w,h,level,yaw,time=0){
  const scale=Math.min(w/163,h/218),hood=level>=2,suit=level>=3,boots=level>=4,gloves=level>=5
  const t=Math.sin(yaw),front=Math.cos(yaw),turn=Math.abs(t),stride=Math.sin(time*7.8),lift=Math.cos(time*7.8)
  const ivory=['#fffeff','#e6f6ff','#88acca'],gold=['#ffe66b','#ffbf31','#e68823']
  const fabric=suit?ivory:gold,blue=['#dafff9','#62e0d4','#249eae'],seam='#277694'
  const sides=t>0?[1,-1]:[-1,1]
  const shade=(x,y,r,colors)=>{
    if(typeof colors==='string')return colors
    const fill=g.createRadialGradient(x-r*.28,y-r*.43,0,x,y,r*1.09)
    fill.addColorStop(0,colors[0]);fill.addColorStop(.62,colors[1]);fill.addColorStop(1,colors[2])
    return fill
  }
  function oval(x,y,rx,ry,paint,tilt=0){
    g.beginPath();g.ellipse(x,y,rx,ry,tilt,0,Math.PI*2)
    g.fillStyle=shade(x,y,Math.max(rx,ry),paint);g.fill()
  }
  function line(x,y,x1,y1,color,width,cx=(x+x1)/2,cy=(y+y1)/2){
    g.strokeStyle=color;g.lineWidth=width;g.lineCap='round'
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,x1,y1);g.stroke()
  }
  function tail(){
    g.save()
    g.translate(-t*28,45);g.scale((t>0?1:-1)*(.47+.53*turn),1)
    g.rotate(-.08*stride)
    if(!suit)for(let i=0;i<4;i++)oval(-6-10*i,-13+i*3,5-i*.67,6-i*.63,'#ec9125')
    g.beginPath();g.moveTo(2,-24);g.bezierCurveTo(-14,-18,-21,4,-53,-6)
    g.bezierCurveTo(-44,18,-25,20,-9,16);g.quadraticCurveTo(19,9,2,-24)
    g.fillStyle=shade(-25,0,28,fabric);g.fill();g.restore()
  }
  function arm(side){
    const x=side*45*front,y=11+side*t*4
    g.save();g.translate(x,y);g.rotate(-side*(.17*front+.38*stride*t))
    oval(0,0,11.8,31.2,fabric)
    if(suit){
      line(-9,19,9,19,seam,3)
      line(side*5,-18,side*5,13,'#8cbed1',1.4,side*11,-4)
    }
    oval(0,25,gloves?10:8,9,gloves?blue:gold)
    for(const j of [-1,0,1])oval(4.3*j,32-1.2*Math.abs(j),2.4,gloves?3.7:2.2,gloves?'#55beba':'#95522b')
    g.restore()
  }
  function foot(side){
    const x=side*(27*front-14*stride*t),y=71+side*t*3-(time?Math.max(0,side*lift*7):0)
    g.save();g.translate(x,y);g.rotate(-side*stride*t*.22)
    oval(0,-2,16,25,fabric)
    if(boots){
      oval(t*5,14,18+turn*6,9,'#173852')
      oval(t*5,9,18+turn*6,12,ivory)
      line(-15,-1,15,-1,seam,3,0,3)
      line(-14,11,16,11,'#76b2cd',1.3,1,15)
    }else{
      oval(t*4,11,15+turn*6,11,gold)
      if(front>-.1)for(const j of [-1,0,1])oval(j*9*front+t*(21-3*Math.abs(j)),19-j*t,3.4,3.05,'#95522b')
    }
    g.restore()
  }
  g.save();g.translate(w/2,h/2);g.scale(scale,scale)
  oval(0,92,62,10,'#03193363')
  g.translate(10*t,-Math.abs(stride)*1.7)
  if(front>=0)tail()
  arm(sides[0])
  for(const s of sides)foot(s)
  oval(0,24,48,55,fabric)
  if(front>=0){
    if(!suit)oval(t*34,33,32*(.34+.66*front),37,['#fff5d1','#ffdda5','#f3b66b'])
    else{
      line(t*37,-3,t*23,67,seam,2.4,t*54,44)
      line(t*37+1,-3,t*23+1,67,'#effaff',1.1,t*54+1,44)
      if(front>.45){
        const x=t*38+front*16
        g.fillStyle='#fff';g.fillRect(x-7,10,14,11)
        g.fillStyle=seam;g.fillRect(x-7,10,14,3)
        for(let j=-4;j<=4;j+=2)g.fillRect(x+j,15,1,4)
      }
    }
  }else{
    if(suit)line(-39,7,39,7,seam,2,0,-4)
    tail()
  }
  if(suit)line(-42,51,42,51,seam,2.8,0,58)
  arm(sides[1])
  const shadow=g.createRadialGradient(4*t,-6,1,4*t,-6,30)
  shadow.addColorStop(0,'#4b22004b');shadow.addColorStop(1,'#4b220000')
  g.fillStyle=shadow;g.fillRect(4*t-30,-36,60,60)
  g.translate(t*9,0)
  const face=t*38
  g.beginPath();g.moveTo(0,-97)
  g.bezierCurveTo(33,-97,48,-69,48,-38)
  g.bezierCurveTo(48,-10,28,-4,0,-4)
  g.bezierCurveTo(-28,-4,-48,-10,-48,-38)
  g.bezierCurveTo(-48,-69,-33,-97,0,-97)
  g.fillStyle=shade(0,-47,52,hood?ivory:gold);g.fill()
  if(hood&&front<.25)line(-t*11,-95,-t*11,-6,'#8db6c8',1.5,-t*63,-55)
  if(front>-.38){
    const width=37*(.36+.64*Math.max(0,front))
    if(hood){
      oval(face,-44,width+4,37,seam)
      oval(face,-44,width+1,35,'#93cbdb')
      oval(face,-44,width-1,33,gold)
    }else if(turn>.6)oval(face,-31,14+5*turn,19,['#ffc539','#fcb22b','#f6a42a'])
    for(const s of sides){
      if(s*t>0&&front<.52)continue
      const x=face+s*22*front,r=8.8*(.54+.46*Math.max(0,front))
      oval(x,-53,r+2,11.7,'#ce8c33')
      oval(x,-53,r,9.1,'#172921')
      oval(x,-53,r*.88,8.1,['#23522b','#60a22e','#183b29'])
      oval(x,-54,r*.65,6.3,'#091617')
      oval(x-r*.28,-54,1.39,1.39,'#fff')
      oval(x+r*.32,-52,.81,.81,'#98b5bf')
    }
    if(hood){
      const x=t*48
      oval(x,-30,width*.96,17,ivory)
      for(let i=0;i<3;i++)line(x-width*.72,-35+i*5,x+width*.72,-35+i*5,'#afcddd',1.35,x,-29+i*5)
    }else if(front>0)line(t*51-6*front,-31,t*51+6*front,-31,'#ca7e20',1.16,t*51,-28)
  }
  g.restore()
}
