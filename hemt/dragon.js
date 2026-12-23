// The figure faces +Z. Curves use metres and the same foot plane as the walker.
// One connected surface joins the belly and both hips. Sampling only happens once.
let dragonBodyTemplate
function roundedHips(T){
  if(dragonBodyTemplate)return dragonBodyTemplate.clone()
  const size=.014,nx=64,ny=73,nz=60,nxy=nx*ny
  const field=new Float32Array(nxy*nz),cells=new Int32Array(field.length).fill(-1)
  const directions=[1,nx,nxy],offset=[0,1,nx,1+nx,nxy,1+nxy,nx+nxy,1+nx+nxy]
  const points=[],index=[]
  const X=x=>(x-31.5)*size,Y=y=>(y-2)*size,Z=z=>(z-28.5)*size
  for(let j=0;j<ny;j++){
    const y=Y(j),height=(y-.523)/.409
    const rx=.357*(1-.175*height),rz=.348*(1-.13*height),dz=.014-.026*height
    const footY=((y-.16)/.154)**6,footWidth=.112+.013*Math.min(1,y/.31)
    for(let k=0;k<nz;k++){
      const z=Z(k),offsetZ=((z-dz)/rz)**2+Math.abs(height)**2.17
      const lean=Math.max(0,.065-y*.28)
      const footZ=((z-lean)/(.132+lean*.48))**2
      for(let i=0;i<nx;i++){
        const x=Math.abs(X(i))
        const body=(Math.sqrt((x/rx)**2+offsetZ)-1)*.351
        const foot=((((x-.204)/footWidth)**2+footZ)**2+footY)**.25
        const leg=(foot-1)*.126
        const join=Math.max(0,.084-Math.abs(body-leg))
        field[i+nx*j+nxy*k]=Math.min(body,leg)-join*join/.336
      }
    }
  }
  // Put one vertex at the mean of each cut cell's edge intersections.
  for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
    const c=x+y*nx+z*nxy,inside=field[c]<0
    let mask=0
    for(let q=0;q<8;q++)if(field[c+offset[q]]<0)mask|=1<<q
    if(!mask||mask===255)continue
    let vx=0,vy=0,vz=0,count=0
    for(let q=0;q<8;q++)for(let ax=0;ax<3;ax++){
      if(q&(1<<ax))continue
      const i=c+offset[q],a=field[i],b=field[i+directions[ax]]
      if((a<0)===(b<0))continue
      const t=a/(a-b)
      vx+=(q&1)+(ax===0?t:0)
      vy+=((q>>1)&1)+(ax===1?t:0)
      vz+=(q>>2)+(ax===2?t:0)
      count++
    }
    const v=cells[c]=points.length/3
    points.push(X(x+vx/count),Y(y+vy/count),Z(z+vz/count))
    for(let ax=0;ax<3;ax++){
      if((field[c+directions[ax]]<0)===inside)continue
      const a=directions[(ax+1)%3],b=directions[(ax+2)%3]
      const i=cells[c-a],j=cells[c-a-b],k=cells[c-b]
      if(i<0||j<0||k<0)continue
      if(inside)index.push(v,i,j,v,j,k)
      else index.push(v,k,j,v,j,i)
    }
  }
  // Relax the diagonal bias at flat soles and around the crotch.
  const sum=new Float32Array(points.length),n=new Uint8Array(points.length/3)
  for(let pass=0;pass<3;pass++){
    sum.fill(0);n.fill(0)
    for(let t=0;t<index.length;t+=3)for(let j=0;j<3;j++){
      const from=index[t+j],to=index[t+(j+1)%3]
      n[to]++
      for(let k=0;k<3;k++)sum[3*to+k]+=points[3*from+k]
    }
    for(let i=0;i<points.length;i++)if(n[i/3|0])points[i]=.44*points[i]+.56*sum[i]/n[i/3|0]
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(index)
  g.computeVertexNormals()
  dragonBodyTemplate=g
  return g.clone()
}

function makeDragon(T,parent,shadow,tools){
  const {group,add,ball,pipe,ring,sew,cylinder}=tools
  const hero=group(parent),body=group(hero),head=group(body,0,1.099,.074)
  hero.name='奶龙'
  const snow=0xe5f4ff,blue=0x147393,seal=0x183f59,fabric=0xaed5e7,mint=0x63d4ca
  const light={value:tools.tint||new T.Color(0xffffff)},blink={value:0},cloth={value:0}
  const skin=new T.ShaderMaterial({
    uniforms:{light,cloth},
    vertexShader:`attribute vec3 pigment;
      attribute vec3 cover;
      uniform float cloth;
      varying vec3 paint,localN;
      void main(){
        localN=normalMatrix*normal;
        paint=mix(pigment,cover,cloth);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform vec3 light;
      varying vec3 paint,localN;
      void main(){
        vec3 n=normalize(localN);
        // Soft key, broad fill and a narrow grazing reflection on the curved surfaces.
        float diffuse=dot(n,normalize(vec3(-.56,.79,.56)));
        float wrap=smoothstep(-.81,.95,diffuse);
        float rim=pow(1.-max(0.,n.z),3.6);
        vec3 tone=mix(vec3(.76,.586,.47),vec3(1.065,1.09,1.21),wrap);
        vec3 rgb=paint*tone+vec3(.065,.052,.034)*rim;
        rgb+=vec3(.044,.044,.04)*pow(max(0.,dot(n,normalize(vec3(-.33,.6,.82)))),15.);
        rgb+=vec3(.042,.022,.009)*max(0.,-n.y);
        gl_FragColor=vec4(pow(max(rgb,vec3(.0)),vec3(2.2))*light,1.);
        #include <encodings_fragment>
      }`
  })
  const smooth=T.MathUtils.smoothstep
  const bump=(x,y,a,b)=>Math.exp(-((x/a)**2+(y/b)**2))
  const gold=(a=1)=>[a,a*.735,a*.186]
  const textile=(a=1)=>[.72*a,.887*a,.966*a]
  const blend=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k)
  function paint(root,geometry,dye){
    const pos=geometry.attributes.position,tone=[],covered=[]
    for(let j=0;j<pos.count;j++){
      const [rgb,alt]=dye(pos.getX(j),pos.getY(j),pos.getZ(j))
      tone.push(...rgb);covered.push(...(alt||rgb))
    }
    geometry.setAttribute('pigment',new T.Float32BufferAttribute(tone,3))
    geometry.setAttribute('cover',new T.Float32BufferAttribute(covered,3))
    const part=new T.Mesh(geometry,skin);root.add(part)
    return part
  }
  // Smooth closed rings. A profile is [height, X radius, Z radius, centre Z, centre X].
  function loft(profile,steps=5,sides=48,sculpt=(x,y,z)=>[x,y,z]){
    const rows=(profile.length-1)*steps,vertices=[],tris=[]
    for(let j=0;j<=rows;j++){
      const i=Math.min(profile.length-2,Math.floor(j/steps)),u=j/steps-i
      const pick=(n,k)=>profile[Math.max(0,Math.min(profile.length-1,n))][k]||0
      const curve=k=>{
        const a=pick(i-1,k),b=pick(i,k),c=pick(i+1,k),d=pick(i+2,k)
        const v=b+.5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*b-a-3*c+d)))
        return Math.min(Math.max(b,c),Math.max(Math.min(b,c),v))
      }
      const y=curve(0),rx=Math.max(.0001,curve(1)),rz=Math.max(.0001,curve(2)),cz=curve(3),cx=curve(4)
      for(let q=0;q<sides;q++){
        const a=q*Math.PI*2/sides
        vertices.push(...sculpt(cx+rx*Math.sin(a),y,cz+rz*Math.cos(a),a))
        if(j<rows){
          const v=j*sides+q,w=j*sides+(q+1)%sides
          tris.push(v,w,v+sides,w,w+sides,v+sides)
        }
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setIndex(tris);g.computeVertexNormals()
    return g
  }
  const torso=paint(body,roundedHips(T),(x,y,z)=>{
    const under=bump(x,y-.762,.213,.096)*smooth(z,.012,.19)
    const arm=bump(Math.abs(x)-.347,y-.57,.061,.204)
    const occlusion=1-.56*under-.27*arm-.16*bump(x,y-.109,.119,.112)-.074*(1-smooth(y,0,.13))
    const d=Math.hypot(x/.256,(y-.436)/.281)
    const cream=(1-smooth(d,.935,1.077))*smooth(z,.011,.092)
    return [blend(gold(),[1,.881,.686],cream).map(v=>v*occlusion),
            blend(gold(occlusion),textile(occlusion),smooth(y,.078,.101))]
  })
  const bodyGeo=torso.geometry,pos=bodyGeo.attributes.position,normals=bodyGeo.attributes.normal
  const base=pos.array.slice(),baseN=normals.array.slice(),legs=[[],[]]
  for(let j=0;j<pos.count;j++){
    const y=pos.getY(j)
    if(y>=.34)continue
    // Fade at the centreline as well as the waist. A hard left/right split
    // would pull the middle of the belly apart on alternate steps.
    const x=pos.getX(j),z=pos.getZ(j)
    const w=(1-smooth(y,.089,.34))*smooth(Math.abs(x),.014,.118)*(1-smooth(Math.abs(z-.022),.172,.267))
    if(w>0)legs[+(x>0)].push([3*j,w])
  }
  pos.setUsage(T.DynamicDrawUsage);normals.setUsage(T.DynamicDrawUsage)
  torso.frustumCulled=false

  // Broad forehead, flattened chin and a small muzzle formed in the cheek mesh.
  const skull=[
    [-.341,0,0,.096],[-.334,.085,.103,.093],[-.311,.183,.202,.078],
    [-.273,.259,.26,.058],[-.222,.308,.304,.038],[-.16,.333,.328,.021],
    [-.08,.342,.338,.008],[.004,.337,.329,0],[.092,.318,.31,-.009],
    [.185,.278,.275,-.014],[.257,.216,.217,-.019],[.312,.137,.143,-.022],
    [.343,.061,.063,-.019],[.349,0,0,-.017]
  ]
  const smileY=x=>-.137+.0095*(x/.047)**2-.0016*Math.cos(x*84)
  function sculpt(x,y,z){
    if(z<.08)return [x,y,z]
    const cheek=.014*bump(Math.abs(x)-.168,y+.108,.083,.078)
    const muzzle=.054*bump(x,y+.152,.168,.11)+.012*bump(x,y+.188,.123,.075)
    const lip=.007*bump(x,y-smileY(x),.048,.009)
    const socket=.012*bump(Math.abs(x)-.163,y-.029,.078,.073)
    return [x,y,z+(cheek+muzzle-socket-lip)*smooth(z,.12,.24)]
  }
  const face=paint(head,loft(skull,6,112,sculpt),(x,y,z)=>{
    const front=smooth(z,.09,.25),r=Math.hypot((Math.abs(x)-.163)/.066,(y-.029)/.069)
    const ao=1-front*(.23*Math.exp(-((r-.95)**2)/.062)+.08*bump(x,y-smileY(x),.049,.01))
    const cheek=front*bump(Math.abs(x)-.193,y+.091,.082,.066)
    const rgb=blend([1,.766,.198],[1,.58,.204],cheek*.49+Math.max(0,-y)*.6)
    return [rgb.map(v=>v*ao)]
  })
  face.name='脸颊和吻部'
  // Fit the smile to the sculpt rather than floating a flat line in front of it.
  const smile=[]
  for(let k=-7;k<=7;k++){
    const x=k*.0065,y=smileY(x),v=face.geometry.attributes.position
    let best=1e6,z=0
    for(let i=0;i<v.count;i++){
      if(v.getZ(i)<.31)continue
      const d=(v.getX(i)-x)**2+(v.getY(i)-y)**2
      if(d<best){best=d;z=v.getZ(i)}
    }
    smile.push([x,y,z+.0026])
  }
  const mouth=pipe(head,0xc37b23,smile,.00157)
  const bareFace=face.geometry,maskedFace=bareFace.clone()
  const skinPoints=maskedFace.attributes.position
  for(let i=0;i<skinPoints.count;i++){
    const y=skinPoints.getY(i),z=skinPoints.getZ(i)
    if(z>0)skinPoints.setZ(i,z*(1-.36*(1-smooth(y,-.24,-.054))))
  }
  maskedFace.computeVertexNormals()
  // The eye itself is a convex cap. Iris fibres, pupil depth, corneal reflections and
  // the moving lid use local directions so the eyes retain depth from the side.
  const eyeMat=new T.ShaderMaterial({
    uniforms:{light,blink},
    vertexShader:`varying vec3 sphere,eyeN;
      void main(){
        sphere=position;eyeN=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform vec3 light;
      uniform float blink;
      varying vec3 sphere,eyeN;
      float softDot(vec2 v, vec2 centre, vec2 radii){
        vec2 p=(v-centre)/radii;
        return exp(-dot(p,p));
      }
      void main(){
        vec2 q=sphere.xy;
        vec3 n=normalize(eyeN);
        float r=length(q),a=atan(q.y,q.x);
        float strands=sin(a*61.+r*3.)*.08+sin(a*129.-r*15.)*.05+cos(a*39.+r*7.)*.065;
        float glow=(1.-smoothstep(-.78,.72,q.y))+strands;
        vec3 iris=mix(vec3(.032,.116,.077),vec3(.314,.647,.176),glow);
        iris*=.52+.48*smoothstep(.47,.69,r);
        vec3 rgb=mix(vec3(.036,.055,.05),iris,smoothstep(.54,.59,length(q-vec2(0.,.05))));
        rgb=mix(rgb,vec3(.03,.088,.059),smoothstep(.73,.865,r));
        rgb=mix(rgb,vec3(.85,.88,.675),smoothstep(.86,.975,r));
        rgb+=vec3(.15,.18,.24)*softDot(q,vec2(.025,.55),vec2(.68,.38));
        rgb+=vec3(.062,.102,.132)*pow(1.-max(0.,n.z),2.);
        vec2 gleam=q-.085*n.xy;
        rgb+=vec3(.34,.4,.44)*softDot(gleam,vec2(-.18,.033),vec2(.17,.18));
        rgb+=vec3(.92)*(1.-smoothstep(.048,.104,length(gleam-vec2(-.18,.037))));
        rgb+=vec3(.55,.75,.83)*softDot(gleam,vec2(.145,-.119),vec2(.05,.056));
        float upper=1.06-1.08*blink-.29*q.x*q.x,lower=-1.+.93*blink+.11*q.x*q.x;
        float open=smoothstep(.0,.038,min(upper-q.y,q.y-lower));
        vec3 lid=mix(vec3(.79,.425,.094),vec3(1.,.756,.16),smoothstep(-.43,.34,q.y));
        rgb=mix(lid,rgb,open);
        gl_FragColor=vec4(pow(max(rgb,vec3(.0)),vec3(2.2))*light,1.);
        #include <encodings_fragment>
      }`
  })
  const eyeGeo=new T.SphereGeometry(1,52,32)
  for(const side of [-1,1]){
    const socket=group(head,side*.1625,.028,.272)
    socket.rotation.y=side*.431
    socket.rotation.x=-.126
    const frame=ring(socket,0xc89b45,0,0,.003,.065,.0055,1.045)
    frame.scale.z=.68
    const lens=new T.Mesh(eyeGeo,eyeMat)
    lens.scale.set(.065,.068,.028)
    lens.position.z=.002;socket.add(lens)
  }
  const tail=group(body,0,.354,-.259)
  // Local Y runs from the root to the tip. The upturn is offset in local Z.
  tail.rotation.x=-Math.PI/2
  const tailRows=[
    [-.126,0,0,0],[-.041,.164,.172,0],[.027,.162,.157,-.025],
    [.135,.136,.122,-.084],[.25,.084,.075,-.102],[.326,.052,.047,-.065],
    [.374,.024,.027,-.028],[.39,0,0,-.014]
  ]
  paint(tail,loft(tailRows,5,36),(x,y,z)=>{
    const fade=1-.18*(1-smooth(y,-.04,.16))
    return [blend(gold(fade),[1,.859,.589],smooth(-z,.137,.199)),textile(fade)]
  })
  const ridges=group(tail)
  for(const [y,z,r] of [[.048,.102,.057],[.145,.022,.046],[.233,-.035,.035],[.304,-.026,.024]]){
    const crest=loft([[-.38,.61,.93],[.09,.68,1.06],[.57,.523,.836],[1.04,.328,.405],[1.16,0,0]],3,20)
    const fin=add(ridges,crest,0xe58c21,0,y,z,r,r,r)
    fin.rotation.x=1.32
  }
  sew(ridges)

  // The hood, face pleats and cuff seals are separate from the deforming coverall.
  const hood=group(head),suit=group(body)
  const shell=add(hood,new T.SphereGeometry(1,60,38,0,Math.PI*2,.878,Math.PI-.878),snow,
    0,-.008,-.012,.388,.408,.398)
  shell.rotation.x=Math.PI/2
  ring(hood,blue,0,-.008,.25,.298,.017,1.011)
  ring(hood,0x94d8e1,0,-.008,.257,.28,.008,1.017)
  // The covered chin follows the contour of the hood instead of piercing the fabric.
  ball(hood,0xc7e1ed,0,-.229,.245,.236,.114,.108)
  // Narrow welded seam down the hood and over the crown.
  const centreSeam=[]
  for(let a=-1.53;a<2.21;a+=.12)centreSeam.push([0,.398*Math.sin(a)-.008,-.412*Math.cos(a)-.012])
  pipe(hood,0x9ec4d3,centreSeam,.006)
  const mask=ball(hood,0xd7f0f5,0,-.175,.314,.276,.136,.123)
  mask.rotation.x=.075
  for(let i=0;i<3;i++){
    const row=[]
    for(let j=-9;j<=9;j++){
      const x=.024*j,y=-.129-.037*i-.008*Math.cos(j*.32)
      const z=.315+.13*Math.sqrt(Math.max(0,1-(x/.276)**2-((y+.175)/.13)**2))
      row.push([x,y,z])
    }
    pipe(hood,snow,row,.006)
  }
  for(const s of [-1,1]){
    pipe(hood,0x649cb7,[[s*.213,-.191,.38],[s*.269,-.136,.276],[s*.296,-.05,.236]],.0075)
    pipe(hood,0x96c4d2,[[s*.267,.254,.095],[s*.327,.137,-.184],[s*.31,-.082,-.241],[s*.187,-.278,-.24]],.006)
    // Shoulder piping and contrast back yoke follow the rounded torso.
    pipe(suit,blue,[[s*.076,.861,-.131],[s*.184,.784,-.164],[s*.28,.674,-.156],[s*.314,.565,-.144]],.013)
    pipe(suit,snow,[[0,.659,-.31],[s*.12,.644,-.295],[s*.225,.605,-.246],[s*.293,.563,-.196]],.008)
    pipe(suit,snow,[[0,.683,.322],[s*.107,.667,.311],[s*.218,.634,.257],[s*.295,.577,.21]],.008)
  }
  ring(suit,blue,0,.339,.026,.357,.015,.945).rotation.x=Math.PI/2
  ring(suit,0xd8f5ff,0,.351,.026,.357,.006,.944).rotation.x=Math.PI/2
  const seam=[]
  for(let i=0;i<=28;i++){
    const y=.21+.022*i,h=(y-.523)/.409
    seam.push([0,y,1.045*(.014-.026*h+.348*(1-.13*h)*Math.sqrt(1-Math.abs(h)**2.17))])
  }
  pipe(suit,blue,seam,.0085)
  pipe(suit,snow,seam.map(([x,y,z])=>[x+.012,y,z]),.004)
  ball(suit,seal,.002,.696,.323,.012,.032,.009)
  const patch=group(suit,.132,.577,.335);patch.rotation.y=.347
  const badge=new T.BoxGeometry(1,1,1)
  add(patch,badge,snow,0,0,0,.121,.079,.016)
  add(patch,badge,blue,0,.025,.011,.115,.023,.009)
  for(let i=0;i<8;i++)add(patch,badge,seal,(i-3.5)*.011,-.014,.012,i%3?.004:.007,.025,.008)
  sew(hood,true);sew(suit,true)
  const limbs=[]
  for(const side of [-1,1]){
    const arm=group(body,side*.235,.812,-.021)
    const profile=[
      [-.426,0,0,.077,.145],[-.409,.033,.051,.067,.151],[-.37,.055,.072,.049,.16],
      [-.297,.066,.092,.024,.161],[-.218,.071,.099,.01,.147],[-.126,.081,.105,0,.119],
      [-.047,.091,.103,-.003,.077],[.012,.092,.093,0,.026],[.062,.05,.06,0,-.021],[.072,0,0,0,-.038]
    ]
    const armShape=profile.map(([y,x,d,z,offset])=>[y,x,d,z,side*offset])
    paint(arm,loft(armShape,4,32),(x,y,z)=>{
      const occlusion=1-.152*bump(side*x-.079,y+.22,.075,.216)-.11*(1-smooth(y,-.43,-.344))
      return [gold(occlusion)]
    })
    const nails=group(arm),sleeve=group(arm),glove=group(arm,side*.159,-.359,.049)
    const digits=group(body,side*.204,.264,0),shoe=group(digits,0,-.257,.019),claws=group(digits)
    for(let k=-1;k<=1;k++){
      const nail=ball(nails,0x885234,side*(.146+k*.024),-.403-.005*(1-Math.abs(k)),.107-.012*Math.abs(k),.014,.021,.019)
      nail.rotation.x=-.33
      const toe=ball(claws,0x925336,k*.067,-.232,.183-.025*Math.abs(k),.025,.023,.035)
      toe.rotation.x=.21;toe.rotation.y=k*.36
    }
    add(sleeve,loft(armShape.slice(2).map(([y,r,d,z,x])=>[y,r+.019,d+.014,z,x]),4,32),snow,0,0,0)
    for(const [y,x,z,r,c] of [[-.351,.162,.044,.084,blue],[-.325,.161,.032,.087,fabric]]){
      add(sleeve,cylinder,c,x*side,y,z,r,.029,r*1.13)
    }
    pipe(sleeve,blue,[[side*.045,.032,.091],[side*.133,-.081,.102],[side*.18,-.212,.118],[side*.178,-.319,.122]],.006)
    ball(glove,mint,0,-.022,.008,.082,.102,.093)
    ball(glove,mint,-side*.039,-.004,.07,.046,.067,.043)
    for(let k=-1;k<=1;k++)ball(glove,mint,side*.015,-.083,.016+k*.038,.049,.047,.027)
    // A high instep and a continuous waterproof cuff fit the dragon's wide feet.
    const toeBox=loft([[.012,.113,.147,.006],[.024,.142,.189,.01],[.061,.144,.192,.011],
      [.088,.136,.181,.008],[.115,.134,.164,-.004],[.153,.137,.162,-.014],
      [.177,.133,.164,-.015],[.189,.114,.153,-.017],[.19,0,0,0]],3,36)
    add(shoe,toeBox,snow,0,0,0)
    add(shoe,loft([[-.006,0,0,.016],[-.004,.116,.164,.016],[.006,.143,.193,.014],
      [.026,.144,.194,.014],[.034,.14,.187,.014],[.035,0,0,0]],3,36),seal,0,0,0)
    ring(shoe,blue,0,.152,-.014,.135,.012,1.194).rotation.x=Math.PI/2
    pipe(shoe,0x82b5c9,[[-.121,.063,.109],[-.094,.071,.153],[0,.079,.202],[.094,.071,.153],[.121,.063,.109]],.004)
    sew(nails);sew(claws);sew(shoe,true);sew(sleeve);sew(glove)
    limbs.push({arm,side,digits,nails,claws,sleeve,glove,shoe})
  }
  if(shadow){
    const shade=new T.Mesh(new T.PlaneGeometry(1.54,1.24),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
    shade.rotation.x=-Math.PI/2;shade.position.set(0,.022,-.071);hero.add(shade)
  }
  let resting=true
  function update(kit,phase=0,amount=0,spread=0,time=0){
    const moving=amount>.001
    hood.visible=kit>=2;suit.visible=kit>=3;ridges.visible=!suit.visible
    face.geometry=hood.visible?maskedFace:bareFace;mouth.visible=!hood.visible
    torso.scale.set(suit.visible?1.035:1,1,suit.visible?1.035:1)
    cloth.value=+suit.visible
    const wave=Math.sin(phase),lift=Math.cos(phase)
    const rhythm=(time%4.64)-3.14
    blink.value=time?1-smooth(Math.abs(rhythm),.017,.104):0
    const breath=time?Math.sin(time*2.62):0
    body.position.y=.004+.003*breath+amount*.016*Math.abs(lift)
    body.rotation.z=amount*.042*wave
    body.rotation.y=amount*.047*wave
    head.rotation.z=-body.rotation.z*.73-.012*breath
    head.rotation.y=.017*breath-.033*wave*amount
    head.rotation.x=-.046+.012*breath+amount*.035*Math.sin(phase*2)
    tail.rotation.z=.071*breath+.21*wave*amount
    tail.rotation.x=-Math.PI/2+.081*lift*amount-.017*breath
    for(const {side,arm,digits,nails,claws,sleeve,glove,shoe} of limbs){
      sleeve.visible=suit.visible;glove.visible=kit>=5;shoe.visible=kit>=4
      claws.visible=!shoe.visible;nails.visible=!glove.visible
      arm.rotation.z=side*(.82*spread+.009*breath+.018*amount)
      arm.rotation.x=-side*amount*.43*wave
      if(!moving&&resting)continue
      const angle=side*amount*.315*wave
      const rise=.046*amount*Math.max(0,side*lift)
      const s=Math.sin(angle),c=Math.cos(angle),stride=-side*amount*.041*wave
      // Compensate for the heel or the toes touching first when a foot rolls.
      const reach=shoe.visible?(s>0?.205:.15):(s>0?.184:.084)
      const floor=Math.max(0,reach*Math.abs(s)-.25*(1-c)-(shoe.visible?.003:.006))
      const liftFoot=rise+floor-.016*amount*Math.abs(lift)-side*.204*body.rotation.z
      digits.rotation.x=angle;digits.position.set(.204*side,.264+liftFoot,stride)
      for(const [i,w] of legs[+(side>0)]){
        const y=base[i+1]-.264,z=base[i+2]
        pos.array[i+1]=base[i+1]+w*(y*(c-1)-z*s+liftFoot)
        pos.array[i+2]=z+w*(y*s+z*(c-1)+stride)
        normals.array[i+1]=baseN[i+1]+w*(baseN[i+1]*(c-1)-baseN[i+2]*s)
        normals.array[i+2]=baseN[i+2]+w*(baseN[i+1]*s+baseN[i+2]*(c-1))
      }
    }
    if(moving||!resting)pos.needsUpdate=normals.needsUpdate=true
    resting=!moving
  }
  update(0)
  return {hero,update}
}
