// Local coordinates: the face of each tool points along +Z. Distances in scene metres.
function makeLab(canvas, onUse, onMove) {
  const T = THREE, scene = new T.Scene(), camera = new T.PerspectiveCamera(63,1,.04,55)
  const renderer = new T.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance', alpha:false})
  const sky = 0xcbebff
  scene.fog = new T.FogExp2(sky,.033)
  scene.background = new T.Color(sky)
  const fill=new T.HemisphereLight(0xeaf7ff,0xa7acbd,1.10)
  scene.add(fill)
  const sun = new T.DirectionalLight(0xfff6e6,.94)
  sun.position.set(5,9,4)
  scene.add(sun)
  const white=0xd3e1ec, pale=0xb7cbd9, rim=0x7893a9, metal=0x48607a,
    dark=0x18334a, ink=0x0a1b32, blue=0x0972ae, gold=0xffae21
  const cube=new T.BoxGeometry(), drum=new T.CylinderGeometry(1,1,1,24)
  const lit=new T.MeshPhongMaterial({vertexColors:true,shininess:34,specular:0x27374a})
  const flat=new T.MeshBasicMaterial({vertexColors:true})
  const ceiling=new T.MeshBasicMaterial({vertexColors:true})
  const panels=[],electronics=[]
  const steel=new T.MeshPhongMaterial({vertexColors:true,shininess:23,specular:0xb6d4ea})
  let parent=scene
  // Batch the static primitives of each machine, keeping separate surface finishes.
  const batches=new Map(),finishes=[]
  function shape(geo,x,y,z,w,h,d,color,mat=lit,ax=0,ay=0,az=0){
    const transform=new T.Matrix4().makeRotationFromEuler(new T.Euler(ax,ay,az))
    transform.scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
    if(!batches.has(mat))batches.set(mat,[])
    batches.get(mat).push({geo,transform,color:new T.Color(color)})
  }
  function flush(){
    for(const [mat,list] of batches){
      const pos=[],norm=[],colors=[],indices=[]
      for(const {geo,transform,color} of list){
        const g=geo.clone().applyMatrix4(transform), start=pos.length/3
        pos.push(...g.attributes.position.array)
        norm.push(...g.attributes.normal.array)
        for(let i=0;i<g.attributes.position.count;i++)colors.push(color.r,color.g,color.b)
        for(const i of g.index.array)indices.push(i+start)
      }
      const geometry=new T.BufferGeometry()
      for(const [name,a] of Object.entries({position:pos,normal:norm,color:colors}))
        geometry.setAttribute(name,new T.Float32BufferAttribute(a,3))
      geometry.setIndex(indices)
      const mesh=new T.Mesh(geometry,mat)
      if(mat===lit||mat===steel)finishes.push({mesh,mat})
      parent.add(mesh)
    }
    batches.clear()
  }
  function box(...a){shape(cube,...a)}
  function cyl(x,y,z,r,h,c,m=steel,axis='y',yaw=0){
    shape(drum,x,y,z,r,h,r,c,m,axis==='z'?Math.PI/2:0,yaw,axis==='x'?Math.PI/2:0)
  }
  function texture(w,h,draw){
    const el=document.createElement('canvas')
    el.width=w;el.height=h
    draw(el.getContext('2d'),w,h)
    const t=new T.CanvasTexture(el)
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=2
    return t
  }
  // Repaint existing sign textures on a language change. Preserve GPU objects
  // and the walker, including any process being inspected in the other view.
  const repaint=[]
  function signTexture(w,h,draw){
    const map=texture(w,h,draw),g=map.image.getContext('2d')
    repaint.push(()=>{g.clearRect(0,0,w,h);draw(g,w,h);map.needsUpdate=true})
    return map
  }
  function panel(x,y,z,w,h,map,ax=0,ay=0){
    const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}))
    p.position.set(x,y,z);p.rotation.set(ax,ay,0);parent.add(p)
    if(map===screen||map===port)electronics.push(p.material)
    else if(map!==shadow)panels.push(p.material)
    return p
  }
  function label(x,y,z,w,h,str,bg='#0c395c',fg='#ffffff',size=.61){
    const tex=signTexture(Math.round(128*w/h),128,(g,W)=>{
      g.fillStyle=bg;g.fillRect(0,0,W,128)
      g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center'
      g.font='bold '+128*size+'px "Microsoft YaHei",sans-serif'
      g.fillText(ui.text(str),W/2,68,W*.94)
    })
    return panel(x,y,z,w,h,tex)
  }
  // Co-planar legends share a texture and a draw. Leave two texels of bleed
  // above and below each line to keep text sharp when mipmapped.
  function placards(rows,line=128){
    const widths=rows.map(([,,,w,h])=>Math.round(line*w/h))
    const stride=line+4,vertices=[],uv=[],indices=[]
    const W=Math.max(...widths),H=rows.length*stride
    const map=signTexture(W,H,g=>{
      g.textBaseline='middle';g.textAlign='center'
      rows.forEach(([,,,,,str,bg='#0c395c',fg='#fff',size=.61],i)=>{
        const y0=i*stride,sw=widths[i]
        g.fillStyle=bg;g.fillRect(0,y0,sw,stride)
        g.fillStyle=fg;g.font='bold '+Math.round(line*size)+'px "Microsoft YaHei",sans-serif'
        g.fillText(ui.text(str),sw/2,y0+2+line*.53,sw*.94)
      })
    })
    rows.forEach(([x,y,z,w,h],i)=>{
      const y0=i*stride,sw=widths[i]
      const k=4*i,u=sw/W,top=1-(y0+2)/H,bottom=1-(y0+line+2)/H
      vertices.push(x-w/2,y-h/2,z,x+w/2,y-h/2,z,x+w/2,y+h/2,z,x-w/2,y+h/2,z)
      uv.push(0,bottom,u,bottom,u,top,0,top);indices.push(k,k+1,k+2,k,k+2,k+3)
    })
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices)
    const mat=new T.MeshBasicMaterial({map,transparent:rows.some(r=>r[6]==='transparent')})
    panels.push(mat)
    parent.add(new T.Mesh(geo,mat))
  }
  const shadow=texture(128,128,g=>{
    const grad=g.createRadialGradient(64,64,4,64,64,64)
    grad.addColorStop(0,'#091526dc');grad.addColorStop(1,'#0d1d3000')
    g.fillStyle=grad;g.fillRect(0,0,128,128)
  })
  const caution=texture(384,48,g=>{
    g.fillStyle='#ffbd25';g.fillRect(0,0,384,48);g.fillStyle='#14283b'
    for(let i=-48;i<384;i+=48){g.beginPath();g.moveTo(i,0);g.lineTo(i+24,0);g.lineTo(i+48,48);g.lineTo(i+24,48);g.fill()}
  })
  const screen=signTexture(384,300,(g,w,h)=>{
    g.fillStyle='#071f36';g.fillRect(0,0,w,h)
    g.fillStyle='#34cedc';g.fillRect(0,0,w,45)
    g.font='bold 24px sans-serif';g.fillStyle='#082f42';g.fillText(ui.text('晶圆工艺监控'),20,31)
    g.strokeStyle='#1e4d66'
    for(let i=14;i<375;i+=28)g.strokeRect(i,64,28,124)
    for(let i=64;i<190;i+=30)g.strokeRect(14,i,356,30)
    for(let j=0;j<2;j++){
      g.beginPath();g.lineWidth=4;g.strokeStyle=j?'#fbb048':'#57ffe5'
      for(let i=0;i<355;i++)g.lineTo(i+14,172-Math.min(1,i/90)*(65-j*23)-16*Math.sin(i/32+j))
      g.stroke()
    }
    g.font='20px sans-serif';g.fillStyle='#c9f8ff';g.fillText(ui.text('腔体稳定          真空正常          就绪'),17,230,352)
    for(let i=0;i<3;i++){g.fillStyle=i===0?'#13cfa4':'#15618a';g.fillRect(18+i*120,249,106,30)}
  })
  const port=texture(512,512,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,120,h)
    ;['#041633','#0c498b','#321581','#fe7059','#ffcd68','#220f3e','#011329'].forEach((c,i)=>grad.addColorStop([0,.24,.45,.61,.65,.76,1][i],c))
    g.beginPath();g.arc(256,256,255,0,7);g.clip();g.fillStyle=grad;g.fillRect(0,0,w,h)
    for(let i=0;i<16;i++){
      g.fillStyle='#f4baff20';g.fillRect(62+i*26,128,5,191)
    }
    for(let i=0;i<6;i++){
      g.fillStyle=i===5?'#fff5a0':'#391134';g.strokeStyle='#ff8940';g.lineWidth=5
      g.beginPath();g.ellipse(256,395-i*13,210,39,0,0,7);g.fill();g.stroke()
    }
    g.fillStyle='#d4edff35';g.rotate(.45);g.fillRect(140,-130,70,510);g.fillRect(222,-130,14,510)
    let edge=g.createRadialGradient(256,256,175,256,256,257)
    edge.addColorStop(0,'#08081800');edge.addColorStop(1,'#040921ed');g.fillStyle=edge;g.resetTransform();g.fillRect(0,0,w,h)
  })
  const wafer=texture(512,512,g=>{
    const grad=g.createLinearGradient(0,0,380,510)
    ;['#51e0fe','#1752bd','#b873ff','#fdbd59','#62edee','#2452ae'].forEach((c,i)=>grad.addColorStop(i/5,c))
    g.fillStyle=grad;g.beginPath();g.arc(256,256,255,0,7);g.clip();g.fillRect(0,0,512,512)
    g.strokeStyle='#eefaff64'
    for(let i=0;i<512;i+=11){g.strokeRect(i,0,11,512);g.strokeRect(0,i,512,11)}
  })
  // Cleanroom envelope and modular fan-filter ceiling
  box(3,4.6,-4,16,.15,23,rim)
  for(let i=0;i<10;i++)for(let j=0;j<14;j++){
    let x=-4.2+i*1.6,z=6.2-j*1.6
    box(x,4.5,z,1.57,.065,1.57,white)
    if(i%3===1||i===5){
      box(x,4.44,z,.51,.08,1.55,rim)
      box(x,4.39,z,.43,.04,1.49,0xfaffff,ceiling)
    }else if(j%3===1){
      box(x,4.454,z,1.17,.05,1.14,metal)
      for(let k=0;k<12;k++)box(x,4.42,z-.51+k*.093,1.13,.03,.055,pale)
    }
  }
  for(const x of [-5,11]){
    box(x,2.25,-4,.15,4.5,23,white)
    box(x,1.9,-4,.17,1.86,22,metal)
    box(x,1.9,-4,.19,1.68,22,0x77bada)
    for(let i=-15;i<8;i+=2)box(x,2.25,i,.25,4.48,.093,rim)
    for(let i=-14;i<8;i+=4)box(x,1.88,i,.27,1.52,.08,0xcffaff,flat)
    for(const y of [.14,.84,3.24])box(x,y,-4,.24,.12,23,blue)
  }
  for(const z of [-15]){
    box(3,2.25,z,16,4.5,.18,pale)
    for(let x=-4;x<11;x+=1.5)box(x,2.25,z,1.478,4.46,.2,white)
    box(3,.2,z,16,.32,.24,metal)
    box(3,3.38,z,16,.15,.24,blue)
  }
  label(6,3.4,-14.8,2.8,.54,'B   /   洁净加工区')
  // A wafer carrier on a wheeled transfer cart beside the first bay.
  for(const x of [2.36,3.02])for(const z of [-.88,-.16]){
    cyl(x,.11,z,.102,.075,dark,lit,'x')
    cyl(x,.63,z,.039,1.04,rim)
  }
  for(const y of [.26,.97])box(2.69,y,-.52,.8,.067,.9,metal)
  box(2.69,.48,-.52,.64,.34,.72,blue)
  box(2.69,1.07,-.52,.65,.12,.67,ink)
  box(2.69,1.351,-.52,.62,.46,.62,0xbd7526)
  for(let y=1.17;y<1.55;y+=.052)box(2.69,y,-.52,.64,.017,.64,0xffb236)
  box(2.69,1.6,-.52,.67,.07,.67,dark)
  label(2.69,1.38,-.18,.41,.18,'晶圆','#f8fbff','#124464')
  panel(2.69,.016,-.52,1.77,1.84,shadow,-Math.PI/2)
  for(let z=-11;z<=1;z+=4){
    for(let side of [-1,1])box(6+side*.226,.012,z,.098,.01,.66,white,flat,0,-side*.75)
  }
  box(-1.25,2.25,-1.6,6.9,4.5,.23,pale)
  for(let i=-4;i<2;i++)box(i,2.24,-1.47,.98,4.46,.04,white)
  for(const x of [3.37,8.55]){
    box(x,.006,-4,.072,.009,21,gold,flat)
    box(x+.1,.006,-4,.023,.009,21,white,flat)
    for(let z=-14;z<6;z+=2)box(x+.32,.008,z,.29,.01,.08,gold,flat)
  }
  box(-.78,.006,2.04,8.36,.009,.07,gold,flat)
  for(const x of [2.84,9.31]){
    for(const y of [3.58,3.81,4.04])cyl(x,y,-6,.078,17,y===3.81?blue:rim,steel,'z')
    for(let z=-14;z<3;z+=2)box(x,3.81,z,.26,.74,.061,metal)
  }
  flush()
  const bays=[],monitors=[],tools=[],signs=[],poses=stations
  function chamber(x,y,z,r){
    for(const [radius,depth,color] of [[1,.12,dark],[.96,.19,rim],[.89,.22,white],[.75,.26,metal],[.69,.28,ink]]){
      cyl(x,y,z,r*radius,depth,color,steel,'z')
    }
    panel(x,y,z+.145,r*1.26,r*1.26,port)
    for(let k=0;k<16;k++){
      const a=k*Math.PI/8
      cyl(x+.83*r*Math.sin(a),y+.83*r*Math.cos(a),z+.12,.022,.04,metal,steel,'z')
    }
  }
  poses.slice(0,8).forEach(([x,z,dir],i)=>{
    parent=new T.Group()
    parent.rotation.y=dir*Math.PI/2;parent.position.set(x,0,z)
    scene.add(parent);tools.push(parent)
    panel(0,.016,.15,6.6,4.6,shadow,-Math.PI/2)
    box(0,.19,0,3.52,.32,1.68,dark)
    box(0,1.48,-.26,3.77,2.5,1.78,metal)
    for(let j=0;j<5;j++){
      const cx=(j-2)*.754
      box(cx,1.48,-.23,.741,2.45,1.79,white)
      box(cx,.59,.685,.736,.7,.065,pale)
      for(let v=0;v<6;v++)box(cx,.39+v*.038,.722,.48,.016,.02,metal)
      box(cx+.29,.76,.735,.044,.16,.04,metal)
    }
    box(0,2.65,-.2,3.85,.22,1.86,blue)
    box(0,2.79,-.2,3.85,.065,1.89,rim)
    for(const side of [-1,1]){
      box(side*1.9,1.46,-.21,.055,2.36,1.69,rim)
      box(side*1.935,1.46,-.21,.025,2.32,1.65,pale)
      box(side*1.954,1.96,-.21,.017,.67,1.11,metal)
      for(let k=0;k<11;k++)box(side*1.972,1.67+k*.058,-.21,.038,.037,1.06,rim)
      box(side*1.958,.93,-.21,.02,1.2,1.34,white)
      box(side*1.98,1.07,.35,.06,.33,.06,dark)
    }
    box(0,.96,.72,3.77,.067,.18,blue)
    box(0,.27,.68,3.76,.079,.12,rim)
    // One continuous header sits above the door hinges, including at oblique angles.
    const header=texture(1900,120,()=>{})
    signs.push(panel(0,2.657,.746,3.8,.24,header))
    for(let j=0;j<4;j++){
      const dx=-1.51+j*.33
      cyl(dx,3.56,-.58,.074,1.55,j===1?blue:pale)
      for(const y of [2.95,3.69,4.27])cyl(dx,y,-.58,.093,.093,metal)
    }
    box(.73,3.55,-.68,.8,1.57,.8,rim)
    for(let y=2.9;y<4.42;y+=.23)box(.73,y,-.68,.82,.035,.82,metal)
    cyl(1.62,2.96,.18,.037,.35,metal)
    for(let j=0;j<3;j++)cyl(1.62,3.14+j*.13,.18,.075,.12,[0x24ffc1,0xba833d,0xab4331][j],j?lit:flat)
    // Instrument console, stop switch, inspection panels
    box(1.26,1.84,.76,.99,.86,.24,dark)
    monitors.push(panel(1.26,1.84,.89,.88,.72,screen))
    box(1.26,1.29,.922,1.04,.075,.59,rim)
    box(1.26,1.34,.969,.78,.06,.29,dark)
    for(let k=0;k<6;k++)box(1.26,1.375,.86+k*.043,.73,.01,.024,metal)
    cyl(1.63,1.104,.746,.10,.08,gold,lit,'z');cyl(1.63,1.104,.813,.069,.11,0xcc352c,lit,'z')
    for(let k=0;k<4;k++){
      cyl(-1.51,1.96-.18*k,.726,.054,.06,k?metal:0x17fdd3,k?steel:flat,'z')
      box(-1.3,1.96-.18*k,.7,.19,.042,.08,rim)
    }
    flush()
    const bay=new T.Group()
    parent.add(bay);bays.push(bay);parent=bay
    box(-.34,1.77,.699,1.96,1.48,.105,dark)
    if([0,3,4,6].includes(i)){
      box(-.34,1.79,.77,1.87,1.35,.094,metal)
      chamber(-.34,1.79,.85,.657)
      for(let k of [-1,1]){
        cyl(-.34+k*.799,1.79,.94,.037,.98,pale)
        for(let y of [1.36,2.22])box(-.34+k*.799,y,.861,.13,.094,.23,rim)
      }
    }else{
      box(-.34,1.8,.797,1.83,1.29,.126,i===7?0x215b79:0x96501a)
      for(const dx of [-1.06,.38])cyl(dx,1.8,.93,.053,1.27,pale)
      box(-.34,2.31,.953,1.5,.07,.36,rim)
      for(let j=0;j<(i===7?3:1);j++){
        const xx=-.34+(i===7?j-1:0)*.38
        cyl(xx,2.12,.953,.14,.32,dark)
        cyl(xx,1.89,.953,.081,.17,pale)
        cyl(xx,1.75,.953,.022,.126,gold)
      }
      box(-.34,1.29,.922,1.58,.16,.66,rim)
      cyl(-.34,1.432,.94,.51,.121,ink)
      panel(-.34,1.499,.94,.92,.92,wafer,-Math.PI/2)
      box(-.34,2.428,.893,1.68,.047,.12,i===7?0x5fffff:0xffc447,flat)
    }
    box(-.34,1,.94,1.93,.13,.68,rim)
    box(-.34,1.079,1.01,1.45,.043,.51,dark)
    panel(-.34,1.103,1,.56,.56,wafer,-Math.PI/2)
    panel(-.34,1,1.284,1.09,.065,caution)
    flush()
  })
  parent=scene
  const tailorKit=tailor(T)
  const updateDoors=makeRooms({T,scene,box,cyl,panel,label,placards,flush,setParent:g=>parent=g,tools,wafer,screen,flat,ceiling,tailorKit,shadow})
  const tint=new T.Color(0xffffff)
  const grid=installSupply({T,scene,box,cyl,placards,paint:lit,flush,setParent:g=>parent=g,ceiling,flat,fill,sun,panels,electronics,tint})
  let mascot
  // A fresh first-person visit doesn't need a second copy of the fitting mesh.
  function showCharacter(visible){
    if(visible&&!mascot)mascot=tailorKit.mascot(scene,shadow,tint)
    if(mascot)mascot.hero.visible=visible
  }
  function makeWalker(){
    const w=newWalker(node(),state.pose)
    if(!state.pose&&node().key==='suit'&&canvas.clientWidth<canvas.clientHeight)
      w.actor.yaw=state.power.main?.24:.042
    return w
  }
  let walker=makeWalker()
  // Render a lower-resolution reflected view only when the camera moves.
  const mirror=new T.PerspectiveCamera(), target=new T.WebGLRenderTarget(512,320)
  const floor=new T.Mesh(new T.PlaneGeometry(18,33),new T.ShaderMaterial({
    uniforms:{tint:{value:tint},reflection:{value:target.texture},size:{value:new T.Vector2()},reflective:{value:true}},
    vertexShader:`varying vec2 coord;
      void main(){coord=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`uniform vec3 tint; uniform sampler2D reflection; uniform vec2 size; uniform bool reflective; varying vec2 coord;
      void main(){
        vec2 uv=gl_FragCoord.xy/size;uv.y=1.-uv.y;
        vec2 f=abs(fract(coord+.5)-.5);
        float seam=smoothstep(.493,.499,max(f.x,f.y));
        vec3 base=tint*vec3(.39,.54,.66)*(1.-seam*.43);
        if(reflective){
          vec3 rgb=texture2D(reflection,uv).rgb;
          for(int i=0;i<4;i++){
            float a=float(i)*1.5708;
            rgb+=texture2D(reflection,uv+vec2(cos(a)*.002,sin(a)*.008)).rgb;
          }
          base=mix(base,rgb/5.,.245);
        }else base*=.89;
        gl_FragColor=vec4(base,1.);
        #include <encodings_fragment>
      }`
  }))
  floor.rotation.x=-Math.PI/2;floor.position.set(3,0,.5);scene.add(floor)
  let last=0,dirty=true,drag=null,walkX=0,walkY=0,inspection=null,hasReflected=false
  let lastStage=-1,lastActorHeading=.21,lastDistance=0,armLength=null,armTime=0
  const keys=new Set(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
  const breadcrumbs=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0x50ffdb}),88)
  breadcrumbs.frustumCulled=false
  const ring=new T.Mesh(new T.RingGeometry(.68,.74,64),new T.MeshBasicMaterial({color:0x55fce2,transparent:true,opacity:.9,side:T.DoubleSide}))
  ring.rotation.x=-Math.PI/2
  scene.add(ring,breadcrumbs)
  const temp=new T.Object3D()
  function paintTrail(guide,i,atStation){
    const a=navigationStop(i)
    ring.position.set(a.x,i===9?.116:.031,a.z)
    let start=walker.actor,count=0,left=.83
    for(const end of guide.path){
      const len=dist(start,end),ang=bearing(start,end)
      for(;left<len&&count<88&&!atStation;left+=1.08){
        const x=start.x-left*Math.sin(ang),z=start.z-left*Math.cos(ang)
        const y=z<9.66&&(z>shower.inner-.09&&Math.abs(x-shower.x)<1||z>6.86&&Math.abs(x-8.05)<1)?.122:.032
        for(const side of [-1,1]){
          temp.position.set(x+side*.104*Math.cos(ang),y,z-side*.104*Math.sin(ang))
          temp.rotation.y=ang+side*.88;temp.scale.set(.071,.017,.344);temp.updateMatrix()
          breadcrumbs.setMatrixAt(count++,temp.matrix)
        }
      }
      left-=len;start=end
    }
    breadcrumbs.count=count;breadcrumbs.instanceMatrix.needsUpdate=true
  }
  function refreshSigns(selected=null){
    for(let i=0;i<8;i++){
      const todo=selected?.station===i?selected:journey.find(n=>n.station===i&&n.index>=state.stage)||journey.find(n=>n.station===i)
      const obj=signs[i],active=i===(selected?.station??locationId())
      const name=ui.text(todo?.tool||toolNames[i])
      const number=todo?two(todo.index+1):'—'
      if(obj.userData.name===name&&obj.userData.number===number&&obj.userData.active===active)continue
      Object.assign(obj.userData,{name,number,active})
      const map=obj.material.map,c=map.image,g=c.getContext('2d')
      g.clearRect(0,0,c.width,c.height)
      g.fillStyle=active?'#44e8d1':'#0b395b'
      g.fillRect(0,0,238,120)
      g.textBaseline='middle';g.textAlign='center'
      g.font='bold 108px Arial,sans-serif'
      g.fillStyle=active?'#063041':'#f7ffff'
      g.fillText(number,119,66,212)
      g.fillStyle='#f7ffff'
      g.font='bold 82px "Microsoft YaHei",sans-serif'
      g.fillText(name,1022,64,1460)
      map.needsUpdate=true
    }
  }
  function placeCamera(now){
    const a=walker.actor
    let extending=false
    const third=state.camera==='third'
    let fov=camera.aspect<1?74:62
    const bob=motionReduced.matches?0:walker.motion
    showCharacter(third)
    if(third){
      const threshold=a.z<9.63&&(a.z>shower.inner-.09&&Math.abs(a.x-shower.x)<1||a.z>6.8&&Math.abs(a.x-8.05)<1)
      mascot.hero.position.set(a.x,threshold?.086:0,a.z)
      if(a.heading!==undefined){
        lastActorHeading+=wrapAngle(a.heading+Math.PI-lastActorHeading)*Math.min(1,.23+Math.abs(walker.distance-lastDistance)*2)
        lastDistance=walker.distance
      }
      mascot.hero.rotation.y=lastActorHeading
      mascot.update(kitLevel(),walker.distance*5.3,bob,0,bob>.001?walker.distance*.55:0)
      // A short camera boom avoids crossing walls, glass and machines. It retracts inside the airlock.
      const boxes=obstacles.concat(doorBoxes.filter((_,i)=>walker.openness[i]<.93))
      let boom=0
      const dirX=Math.sin(a.yaw),dirZ=Math.cos(a.yaw)
      const range=camera.aspect<1?3.13:2.83
      for(let r=.08;r<=range;r+=.08){
        if(!inside(a.x+dirX*r,a.z+dirZ*r,boxes))break
        boom=r
      }
      // The interlock will close behind us after the threshold. Move up
      // before that point so the door cannot suddenly push the camera forward.
      if(walker.moving&&!motionReduced.matches){
        for(let i=1;i<doors.length;i++){
          if(!(walker.mask&(1<<i)))continue
          const direction=i===1?-1:1,travel=(a.z-doors[i].z)*direction
          if(travel<.78&&direction*dirZ<-.55)
            boom=Math.min(boom,.42+2.71*(1-T.MathUtils.smoothstep(travel,-1.79,.52)))
        }
      }
      // Retract immediately at a wall, but ease back out as the door clears.
      if(armLength!==null&&boom>armLength&&!motionReduced.matches){
        const travel=5.2*Math.max(.004,Math.min(.075,(now-armTime)/1000))
        if(boom-armLength>travel){boom=armLength+travel;extending=true}
      }
      armLength=boom;armTime=now
      const lift=Math.min(1,(range-boom)/1.7)
      const eyeX=a.x+dirX*boom,eyeZ=a.z+dirZ*boom
      const enclosed=eyeZ<9.9&&((eyeZ>shower.inner-.33&&Math.abs(eyeX-shower.x)<1.36)||
        (eyeZ>6.67&&Math.abs(eyeX-doors[2].x)<1.36))
      const pitch=a.pitch*(1-.85*lift)
      const height=clamp(1.57+boom*.089+lift*.98-Math.sin(pitch)*Math.min(boom,1.45),1.1,enclosed?2.64:3.62)
      camera.position.set(eyeX,height,eyeZ)
      camera.lookAt(a.x-dirX*(1.3-.63*lift),.84+pitch*.79,a.z-dirZ*(1.3-.63*lift))
      // Fit the hood and a strip of the floor on both sides in a portrait viewport.
      const distance=Math.hypot(boom,height-(threshold?1.185:1.099))
      fov=Math.max(fov,Math.min(112,T.MathUtils.radToDeg(2*Math.atan2(.866,camera.aspect*distance))))
    }else{
      armLength=null
      camera.position.set(a.x,1.62+.014*bob*Math.sin(walker.distance*8),a.z)
      camera.rotation.set(a.pitch,a.yaw,0,'YXZ')
    }
    if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
    camera.updateMatrixWorld()
    return extending
  }
  let lastReflection=0,baseRatio=1,previousDraw=0,pressure=0,fastFrames=0,matte=false
  // Adapt the expensive full-window pass while moving. The HUD and microscope keep
  // their own resolutions and a parked or paused scene always returns to full quality.
  function tune(moving,now){
    const ms=now-previousDraw
    if(moving&&previousDraw&&ms<900&&state.quality==='auto'){
      if(ms>48){
        pressure=Math.min(8,pressure+(ms>115?2:1));fastFrames=0
      }else if(ms<27&&++fastFrames>=28){
        pressure=Math.max(0,pressure-2);fastFrames=0
      }
    }
    previousDraw=moving?now:0
    const simplify=moving&&(state.quality==='low'||(state.quality==='auto'&&pressure>=3))
    if(matte!==simplify){
      matte=simplify
      for(const {mesh,mat} of finishes)mesh.material=matte?grid.diffuse:mat
    }
    const ratio=!moving||state.quality==='high'?baseRatio:
      state.quality==='low'?baseRatio*.78:pressure>=6?baseRatio*.59:pressure>=3?baseRatio*.8:baseRatio
    if(Math.abs(renderer.getPixelRatio()-ratio)>.004){
      renderer.setPixelRatio(ratio)
      renderer.getDrawingBufferSize(floor.material.uniforms.size.value)
      hasReflected=false
    }
  }
  function draw(now=performance.now()){
    const a=walker.actor,i=locationId()
    const moving=walker.moving||walker.motion>0||!!drag||keys.size>0
    tune(moving&&!modal.open&&!watch.paused,now)
    if(lastStage!==state.stage){walker.setStage(node());lastStage=state.stage;refreshSigns()}
    const stop=navigationStop(i),guide=walker.guideTo(i,stop),atStation=walker.nearby(i,stop)
    const extending=placeCamera(now)
    updateDoors(walker.openness,walker.mask,a.z,camera.position)
    paintTrail(guide,i,atStation)
    // Skip the second pass on low power devices. Do not redraw a static lab while a dialog is open.
    const reflective=state.quality!=='low'&&!(state.quality==='auto'&&moving&&pressure>=3)
    floor.material.uniforms.reflective.value=reflective
    if(reflective&&(!hasReflected||now-lastReflection>55)){
      mirror.copy(camera);mirror.position.y*=-1;mirror.rotation.x*=-1
      floor.visible=false;renderer.setRenderTarget(target);renderer.render(scene,mirror)
      floor.visible=true;renderer.setRenderTarget(null);lastReflection=now;hasReflected=true
    }
    renderer.render(scene,camera)
    const [x,z,d]=stations[i],turn=d*Math.PI/2
    const pt=new T.Vector3(x+Math.sin(turn)*1.25,i===8?2.55:i===9?2.45:i===11?2.1:2.42,z+Math.cos(turn)*(i===9?shower.outer-shower.inner+.09:1.25))
    if(needsPanel())pt.set(panelStop.x,2.28,8.44)
    else if(i===8)pt.set(x,2.44,z+.59)
    const visible=pt.clone().applyMatrix4(camera.matrixWorldInverse).z<0
    pt.project(camera)
    onMove({...a,nearby:atStation,dx:(pt.x+1)/2,dy:(1-pt.y)/2,visible,guide,moving:walker.moving,mask:walker.mask})
    dirty=extending
  }
  function stop(){
    keys.clear();drag=null;walkX=walkY=0;dirty=true
    stick.firstChild.style.transform=''
  }
  function inspect(cycle,f){
    tune(state.power.main&&!activeRun.paused&&!modal.open,performance.now())
    floor.material.uniforms.reflective.value=false
    if(!inspection){
      const i=cycle.station
      if(i!==9){
        updateDoors(walker.openness,walker.mask,0)
        refreshSigns(cycle.n)
      }
      const rig=buildMachine(cycle,tools[i],monitors[i],wafer)
      inspection={i,rig}
      if(bays[i])bays[i].visible=false
      breadcrumbs.visible=ring.visible=false
      showCharacter(false)
      stop()
    }
    const tool=tools[inspection.i]
    const air=cycle.kind==='air'
    const w=canvas.clientWidth,h=canvas.clientHeight
    const {width:viewW,height:viewH,top}=activeRun.layout
    const centerY=top+viewH/2
    const showerView=air&&state.camera==='third'
    camera.near=.04
    const center=new T.Vector3(),eye=new T.Vector3()
    if(air){
      const a=walker.actor
      updateDoors([1-f.outer,f.inner,0,0],2,a.z)
      showCharacter(showerView)
      const depth=shower.outer-shower.inner,stand=shower.stand-shower.inner
      if(showerView){
        // Look through the entrance wall for the external view, keeping the person on the grate.
        eye.set(0,1.19,depth+2.64)
        camera.near=eye.z-depth+.125
        const spin=T.MathUtils.smoothstep(f.ratio,.225,.775),turn=motionReduced.matches?0:Math.PI*(1+2*spin)
        const action=motionReduced.matches?0:Math.sin(spin*Math.PI)
        mascot.hero.position.set(a.x,.086,a.z)
        mascot.hero.rotation.y=turn
        mascot.update(5,spin*4*Math.PI,action*.33,action,motionReduced.matches?0:f.time+.38)
      }else{
        eye.set(0,1.42,stand)
      }
      center.set(0,eye.y,0)
      const nearest=eye.z-shower.banks.at(-1)
      const focal=nearest*Math.min(viewW/2.02,viewH/(showerView?3.08:2.40))
      camera.fov=T.MathUtils.radToDeg(2*Math.atan2(h,2*focal))
    }else if(cycle.kind==='stock'){
      center.set(0,1.418,1.384)
      eye.set(1.06,2.53,3.47)
      const scale=Math.min(viewW/1.79,viewH/1.33)
      camera.fov=T.MathUtils.radToDeg(2*Math.atan2(h,2*scale*eye.distanceTo(center)))
    }else{
      // Keep the eye inside the aisle at every aspect ratio. Backing away on
      // tall screens used to put it behind a partition or the opposite tool.
      const mix=T.MathUtils.lerp,wide=T.MathUtils.smoothstep(viewW/viewH,1.03,1.75)
      const focus=motionReduced.matches?0:f.load===1?1-f.door:0
      const wet=!!routineNames[cycle.kind]||cycle.kind==='cmp'
      const pitch=cycle.kind==='deposit'?.105:wet?.38:.26
      const panel=cycle.kind==='probe'?wide:0
      center.set(-.34+mix(.42*wide,.48*panel,focus),mix(1.595,wet?1.665:1.752,focus),mix(1.61,1.287,focus))
      eye.set(center.x+mix(.72,.60,focus),center.y+pitch*2.78,4.13)
      const full=Math.min(viewW/(2.29+1.22*wide),viewH/2.01)
      const close=Math.min(viewW/(1.91+1.51*panel),viewH/(wet?1.24:1.39))
      // Fit the action in the free rectangle without moving through any nearby geometry.
      const scale=mix(full,close,focus)
      camera.fov=T.MathUtils.radToDeg(2*Math.atan2(h,2*scale*eye.distanceTo(center)))
    }
    camera.clearViewOffset()
    camera.setViewOffset(w,h,(w-viewW)/2,h/2-centerY,w,h)
    camera.position.copy(tool.localToWorld(eye))
    camera.lookAt(tool.localToWorld(center))
    inspection.rig.update(f)
    renderer.render(scene,camera)
  }
  function leaveMachine(){
    if(!inspection)return
    const {rig,i}=inspection
    rig.dispose()
    if(bays[i])bays[i].visible=true
    if(i===9&&activeRun?.elapsed>=activeRun?.cycle.length){walker.openness[0]=0;walker.openness[1]=1}
    breadcrumbs.visible=ring.visible=true
    inspection=null;lastStage=-1;camera.near=.04;camera.clearViewOffset()
    if(!suspendedLab)resize()
  }
  function frame(time){
    const dt=Math.min(.125,(time-last)/1000);last=time
    if(!suspendedLab&&!document.hidden&&!renderer.getContext().isContextLost()){
      if(grid.update(time)){
        dirty=true;hasReflected=false
        if(inspection&&activeRun)activeRun.render()
      }
      if(inspection){requestAnimationFrame(frame);return}
      if(lastStage!==state.stage){walker.setStage(node());refreshSigns();lastStage=state.stage;dirty=true}
      if(!modal.open&&!watch.paused&&(!watch.on||state.power.main||watch.startup)){
        const stepX=Number(keys.has('KeyD')||keys.has('ArrowRight')&&state.arrows==='move')-Number(keys.has('KeyA')||keys.has('ArrowLeft')&&state.arrows==='move')+walkX
        const stepZ=Number(keys.has('KeyW')||keys.has('ArrowUp')&&state.arrows==='move')-Number(keys.has('KeyS')||keys.has('ArrowDown')&&state.arrows==='move')+walkY
        const turn=state.arrows==='move'?0:Number(keys.has('ArrowLeft'))-keys.has('ArrowRight')
        const tilt=state.arrows==='move'?0:Number(keys.has('ArrowUp'))-keys.has('ArrowDown')
        if(turn||tilt){
          walker.actor.yaw+=turn*dt*1.94
          walker.actor.pitch=clamp(walker.actor.pitch+tilt*dt*1.4,-1.07,.93);dirty=true
        }
        if(walker.moveFrame(dt,stepX,stepZ,watch.on?watch.speed:0))dirty=true
      }
      if(dirty)draw(time)
    }
    requestAnimationFrame(frame)
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const low=state.quality==='low',high=state.quality==='high'
    const ratio=Math.min(high?2:low?1:1.5,devicePixelRatio,Math.sqrt((high?3200000:low?740000:1850000)/(w*h)))
    baseRatio=ratio;previousDraw=0
    renderer.setPixelRatio(ratio)
    renderer.setSize(w,h,false)
    renderer.getDrawingBufferSize(floor.material.uniforms.size.value)
    target.setSize(Math.max(1,Math.ceil(w*(low?.12:.34))),Math.max(1,Math.ceil(h*(low?.12:.34))))
    camera.aspect=w/h;camera.fov=w/h<1?74:62;camera.updateProjectionMatrix()
    hasReflected=false;dirty=true
    if(inspection&&activeRun&&!renderer.getContext().isContextLost())activeRun.render()
  }
  new ResizeObserver(resize).observe(canvas)
  addEventListener('keydown',e=>{
    if(suspendedLab||activeRun||e.altKey||e.metaKey||e.ctrlKey||modal.open)return
    if(/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)){
      takeControl();keys.add(e.code);e.preventDefault()
    }
  })
  addEventListener('keyup',e=>{if(keys.delete(e.code))dirty=true})
  addEventListener('blur',stop)
  canvas.onpointerdown=e=>{
    if(drag||e.button!==0||activeRun||modal.open)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,yaw:walker.actor.yaw,pitch:walker.actor.pitch,id:e.pointerId}
  }
  canvas.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    walker.actor.yaw=drag.yaw-(e.clientX-drag.x)*.005
    walker.actor.pitch=clamp(drag.pitch-(e.clientY-drag.y)*.005,-1.07,.93);dirty=true
  }
  canvas.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6&&!watch.on){
      const r=canvas.getBoundingClientRect()
      ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},camera)
      const wall=grid.hit(ray)
      if(wall&&wall.distance<7.4&&walker.actor.z>8.46&&walker.actor.x<2.9&&walker.actor.x> -1.82){
        drag=null
        if(wall.switch==='main')setSupply('main',!state.power.main)
        else if(wall.switch==='lights')toggleCeiling()
        else powerPanel()
        return
      }
      const hit=ray.intersectObjects(tools.filter((_,i)=>canVisit(i)),true).find(h=>h.point.y>.16)
      const point=ray.ray.intersectPlane(plane,new T.Vector3())
      if(hit&&(!point||hit.distance<camera.position.distanceTo(point))){
        let obj=hit.object
        while(!tools.includes(obj)&&obj.parent)obj=obj.parent
        const i=tools.indexOf(obj)
        if(i===locationId())onUse(i)
        else if(i>=0)go(i)
      }else if(point&&!walker.walk({x:point.x,z:point.z}))toast('此处无法通行，请沿地面箭头行走。')
    }
    drag=null
  }
  canvas.onlostpointercapture=()=>{drag=null;dirty=true}
  const stick=$('#stick')
  function steer(e){
    if(!stick.hasPointerCapture(e.pointerId)||modal.open||activeRun)return
    const r=stick.getBoundingClientRect()
    const x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2
    const len=Math.max(30,Math.hypot(x,y))
    walkX=x/len;walkY=-y/len
    stick.firstChild.style.transform=`translate(${walkX*30}px,${-walkY*30}px)`
  }
  stick.onpointerdown=e=>{takeControl();e.preventDefault();stick.setPointerCapture(e.pointerId);steer(e)}
  stick.onpointermove=steer
  stick.onlostpointercapture=()=>{walkX=walkY=0;stick.firstChild.style.transform=''}
  function go(i){
    stop();walker.setStage(node())
    if(!canVisit(i)||!walker.go(i,navigationStop(i))){toast('请先完成当前区域的门禁步骤。');return false}
    dirty=true;return true
  }
  canvas.addEventListener('webglcontextrestored',()=>{hasReflected=false;dirty=true})
  resize();requestAnimationFrame(frame)
  return {go,inspect,leaveMachine,resize,stop,get walker(){return walker},cancel(){walker.cancel();dirty=true},
    powerChanged(){dirty=true;hasReflected=false},
    languageChanged(){
      for(const drawSign of repaint)drawSign()
      refreshSigns(activeRun?.cycle.n)
      hasReflected=false;dirty=true
    },
    refresh(){lastStage=-1;dirty=true},
    reset(){stop();walker=makeWalker();lastStage=-1;lastActorHeading=.21;lastDistance=0;armLength=null;dirty=true},
    stats(){return {...renderer.info.render,...renderer.info.memory,pixelRatio:renderer.getPixelRatio(),baseRatio}}}
}
