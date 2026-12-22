// Local coordinates: the face of each tool points along +Z. Distances in scene metres.
function makeLab(canvas, onUse, onMove) {
  const T = THREE, scene = new T.Scene(), camera = new T.PerspectiveCamera(63,1,.04,55)
  const renderer = new T.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'})
  const sky = 0xcbebff
  scene.fog = new T.FogExp2(sky,.033)
  scene.background = new T.Color(sky)
  scene.add(new T.HemisphereLight(0xeaf7ff,0x93abc5,1.13))
  const sun = new T.DirectionalLight(0xfff8ec,1.04)
  sun.position.set(5,9,4)
  scene.add(sun)
  const white=0xd3e1ec, pale=0xb7cbd9, rim=0x7893a9, metal=0x48607a,
    dark=0x18334a, ink=0x0a1b32, blue=0x0972ae, gold=0xffae21
  const cube=new T.BoxGeometry(), drum=new T.CylinderGeometry(1,1,1,48)
  const lit=new T.MeshPhongMaterial({vertexColors:true,shininess:34,specular:0x27374a})
  const flat=new T.MeshBasicMaterial({vertexColors:true})
  const steel=new T.MeshPhongMaterial({vertexColors:true,shininess:23,specular:0xb6d4ea})
  let parent=scene
  // Batch the static primitives of each machine, keeping separate surface finishes.
  const batches=new Map()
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
      parent.add(new T.Mesh(geometry,mat))
    }
    batches.clear()
  }
  function box(...a){shape(cube,...a)}
  function cyl(x,y,z,r,h,c,m=steel,axis='y'){
    shape(drum,x,y,z,r,h,r,c,m,axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0)
  }
  function texture(w,h,draw){
    const el=document.createElement('canvas')
    el.width=w;el.height=h
    draw(el.getContext('2d'),w,h)
    const t=new T.CanvasTexture(el)
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
    return t
  }
  function panel(x,y,z,w,h,map,ax=0,ay=0){
    const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}))
    p.position.set(x,y,z);p.rotation.set(ax,ay,0);parent.add(p)
    return p
  }
  function label(x,y,z,w,h,str,bg='#0c395c',fg='#ffffff',size=.61){
    const tex=texture(Math.round(128*w/h),128,(g,W)=>{
      g.fillStyle=bg;g.fillRect(0,0,W,128)
      g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center'
      g.font='bold '+128*size+'px "Microsoft YaHei",sans-serif'
      g.fillText(str,W/2,68,W*.94)
    })
    return panel(x,y,z,w,h,tex)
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
  const screen=texture(384,300,(g,w,h)=>{
    g.fillStyle='#071f36';g.fillRect(0,0,w,h)
    g.fillStyle='#34cedc';g.fillRect(0,0,w,45)
    g.font='bold 24px sans-serif';g.fillStyle='#082f42';g.fillText('晶圆工艺监控',20,31)
    g.strokeStyle='#1e4d66'
    for(let i=14;i<375;i+=28)g.strokeRect(i,64,28,124)
    for(let i=64;i<190;i+=30)g.strokeRect(14,i,356,30)
    for(let j=0;j<2;j++){
      g.beginPath();g.lineWidth=4;g.strokeStyle=j?'#fbb048':'#57ffe5'
      for(let i=0;i<355;i++)g.lineTo(i+14,172-Math.min(1,i/90)*(65-j*23)-16*Math.sin(i/32+j))
      g.stroke()
    }
    g.font='20px sans-serif';g.fillStyle='#c9f8ff';g.fillText('腔体稳定          真空正常          就绪',17,230)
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
  const wafer=texture(256,256,g=>{
    const grad=g.createLinearGradient(0,0,180,250)
    ;['#51e0fe','#1752bd','#b873ff','#fdbd59','#62edee','#2452ae'].forEach((c,i)=>grad.addColorStop(i/5,c))
    g.fillStyle=grad;g.beginPath();g.arc(128,128,127,0,7);g.clip();g.fillRect(0,0,256,256)
    g.strokeStyle='#eefaffb0'
    for(let i=0;i<256;i+=16){g.strokeRect(i,0,16,256);g.strokeRect(0,i,256,16)}
  })
  // Cleanroom envelope and modular fan-filter ceiling
  box(3,4.6,-4,16,.15,23,rim)
  for(let i=0;i<10;i++)for(let j=0;j<14;j++){
    let x=-4.2+i*1.6,z=6.2-j*1.6
    box(x,4.5,z,1.57,.065,1.57,white)
    if(i%3===1||i===5){
      box(x,4.44,z,.51,.08,1.55,rim)
      box(x,4.39,z,.43,.04,1.49,0xfaffff,flat)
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
  for(const z of [-15,7]){
    box(3,2.25,z,16,4.5,.18,pale)
    for(let x=-4;x<11;x+=1.5)box(x,2.25,z,1.478,4.46,.2,white)
    box(3,.2,z,16,.32,.24,metal)
    box(3,3.38,z,16,.15,.24,blue)
    box(6,1.53,z,3.5,3.06,.34,metal)
    for(let x of [5.22,6.78]){
      box(x,1.46,z,1.53,2.92,.4,pale)
      box(x,1.84,z,1.18,1.08,.43,dark)
      box(x,1.84,z,1.1,1,.46,0x4086a3)
      box(x,1.08,z,1.13,.065,.51,metal)
    }
  }
  label(6,3.4,-14.8,2.8,.54,'B   /   洁净走廊')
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
  label(2.69,1.38,-.18,.41,.18,'GaN','#f8fbff','#124464')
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
  const bays=[],monitors=[],tools=[], poses=stations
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
  const walls=[[-5,2.42,-1.79,-1.14],[2.05,3.33,-1.28,.15]]
  poses.slice(0,8).forEach(([x,z,dir],i)=>{
    parent=new T.Group()
    parent.rotation.y=dir*Math.PI/2;parent.position.set(x,0,z)
    scene.add(parent);tools.push(parent)
    const X=dir?x+dir*.08:x,Z=dir?z:z+.08
    walls.push([X-(dir?1.3:2.15),X+(dir?1.3:2.15),Z-(dir?2.05:1.35),Z+(dir?2.05:1.35)])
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
    label(-1.60,2.36,.684,.48,.30,'0'+(i+1),'transparent','#0d5680',.97)
    label(-.25,2.65,.74,1.9,.212,toolNames[i],'transparent')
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
  const setZone=makeRooms({T,scene,box,cyl,panel,label,flush,setParent:g=>parent=g,tools,wafer,screen})
  walls.push([-4.69,-2.07,-1.45,.35])
  // Render a lower-resolution reflected view only when the camera moves.
  const mirror=new T.PerspectiveCamera(), target=new T.WebGLRenderTarget(512,320)
  const floor=new T.Mesh(new T.PlaneGeometry(24,25),new T.ShaderMaterial({
    uniforms:{reflection:{value:target.texture},size:{value:new T.Vector2()}},
    vertexShader:`varying vec2 coord;
      void main(){coord=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`uniform sampler2D reflection; uniform vec2 size; varying vec2 coord;
      void main(){
        vec2 uv=gl_FragCoord.xy/size;uv.y=1.-uv.y;
        vec2 f=abs(fract(coord+.5)-.5);
        float seam=smoothstep(.493,.499,max(f.x,f.y));
        vec3 rgb=texture2D(reflection,uv).rgb;
        for(int i=0;i<8;i++){
          float a=float(i)*.7854;
          rgb+=texture2D(reflection,uv+vec2(cos(a)*.002,sin(a)*.008)).rgb;
        }
        vec3 base=vec3(.39,.54,.66)*(1.-seam*.43);
        gl_FragColor=vec4(mix(base,rgb/9.,.31),1.);
        #include <encodings_fragment>
      }`
  }))
  floor.rotation.x=-Math.PI/2;floor.position.set(3,0,-4);scene.add(floor)
  let yaw=.48,pitch=-.092,dirty=true,last=0,drag=null,walkX=0,walkY=0
  const keys=new Set(),ray=new T.Raycaster()
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
  const player=camera.position
  function go(i){
    const [x,z,d]=poses[i]
    setZone(i)
    const offset=canvas.clientWidth<650||i>=8?0:.46
    yaw=d*Math.PI/2+(i===3||i===4?-offset:offset);pitch=-.085
    const distance=i>=8?(canvas.clientWidth<650?3.46:4.23):canvas.clientWidth<650?3.85:4.54
    player.set(x+distance*Math.sin(yaw),1.62,z+distance*Math.cos(yaw))
    if(i===8&&canvas.clientWidth>800){player.x+=1.15;yaw=.193;pitch=-.025}
    if(!i&&canvas.clientWidth>=920){player.set(3.81,1.64,4.34);pitch=-.058;yaw=.555}
    dirty=true
  }
  const free=(x,z)=>foyer(locationId())?
    x>-7.54&&x<4.6&&z<4.08&&z>(x>1?-1.04:-1.33)&&!(z<.05&&Math.abs(x+3.37)<.35):
    x>-4.55&&x<10.59&&z>-14.42&&z<6.45&&
    !walls.some(([l,r,t,b])=>x>l&&x<r&&z>t&&z<b)
  function draw(){
    camera.rotation.set(pitch,yaw,0,'YXZ')
    camera.updateMatrixWorld()
    mirror.copy(camera);mirror.position.y*=-1;mirror.rotation.x*=-1
    floor.visible=false
    renderer.setRenderTarget(target);renderer.render(scene,mirror)
    floor.visible=true
    renderer.setRenderTarget(null);renderer.render(scene,camera)
    const i=locationId(),[x,z,d]=poses[i]
    const pt=new T.Vector3(x+(d===2?0:d*1.29),i>=8?1.48:1.10,z+(d===2?-.4:d?0:1.29))
    const dist=player.distanceTo(pt)
    const visible=pt.clone().applyMatrix4(camera.matrixWorldInverse).z<0
    pt.project(camera)
    const inFront=d===2?player.z<z-.2:d?(player.x-x)*d>1.12:player.z>z+.95
    onMove({x:player.x,z:player.z,yaw,inFront,dx:(pt.x+1)/2,dy:(1-pt.y)/2,dist,visible})
    dirty=false
  }
  // In inspection mode hold the camera at the selected machine and render its moving parts.
  // The floor isn't visible in the close-up, so the reflection pass can stay idle.
  let inspection=null
  function inspect(cycle,f){
    if(!inspection){
      const i=cycle.station??cycle.i
      const rig=cycle.kind?buildRoutine(cycle,tools[i],monitors[i],wafer):buildMachine(cycle,tools[i],monitors[i],wafer)
      inspection={i,rig,
        origin:player.clone(),rotation:camera.rotation.clone()}
      if(bays[i])bays[i].visible=false
      drag=null;keys.clear();walkX=walkY=0
    }
    const tool=tools[inspection.i],aspect=camera.aspect
    const portrait=aspect<1,short=canvas.clientHeight<=540
    const range=portrait?Math.max(2.75,1.61/aspect):2.52
    const center=portrait?-.34:aspect<1.45?-.15:.085
    const y=short?1.27:portrait?1.52:1.425
    const eye=tool.localToWorld(new T.Vector3(center+(portrait?.18:.61),2.48,1.19+range))
    const focus=tool.localToWorld(new T.Vector3(center,y,1.19))
    if(cycle.kind==='air'){
      eye.copy(tool.localToWorld(new T.Vector3(0,1.5,1.48)))
      focus.copy(tool.localToWorld(new T.Vector3(0,1.49,0)))
    }
    player.copy(eye)
    camera.fov=cycle.kind==='air'?94:portrait?51:short?53:49
    camera.updateProjectionMatrix();camera.lookAt(focus)
    inspection.rig.update(f)
    renderer.render(scene,camera)
  }
  function leaveMachine(){
    if(!inspection)return
    const {rig,i,origin,rotation}=inspection
    rig.dispose();if(bays[i])bays[i].visible=true
    player.copy(origin);camera.rotation.copy(rotation)
    inspection=null;resize()
  }
  function frame(time){
    const dt=Math.min(.05,(time-last)/1000);last=time
    if(!inspection&&!renderer.getContext().isContextLost()&&!document.hidden){
      if(document.querySelector('dialog[open]')){
        if(dirty)draw()
        requestAnimationFrame(frame)
        return
      }
      const a=Number(keys.has('KeyD'))-keys.has('KeyA')+walkX
      const b=Number(keys.has('KeyW'))-keys.has('KeyS')+walkY
      const turn=Number(keys.has('ArrowLeft'))-keys.has('ArrowRight')
      const tilt=Number(keys.has('ArrowUp'))-keys.has('ArrowDown')
      if(a||b||turn||tilt){
        yaw+=turn*dt*1.9;pitch=clamp(pitch+tilt*dt*1.4,-1.12,1.12)
        const speed=dt*3.8/Math.max(1,Math.hypot(a,b))
        const x=player.x+(a*Math.cos(yaw)-b*Math.sin(yaw))*speed
        const z=player.z-(b*Math.cos(yaw)+a*Math.sin(yaw))*speed
        if(free(x,player.z))player.x=x
        if(free(player.x,z))player.z=z
        dirty=true
      }
      if(dirty)draw()
    }
    requestAnimationFrame(frame)
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(Math.min(1.6,devicePixelRatio,Math.sqrt(2600000/(w*h))))
    renderer.setSize(w,h,false)
    renderer.getDrawingBufferSize(floor.material.uniforms.size.value)
    target.setSize(Math.ceil(w*.44),Math.ceil(h*.44))
    camera.aspect=w/h; camera.fov=w/h<1?77:62;camera.updateProjectionMatrix()
    if(inspection&&activeRun?.paused&&!renderer.getContext().isContextLost()){
      inspect(activeRun.cycle,activeRun.cycle.frame(activeRun.elapsed))
    }
    dirty=true
  }
  new ResizeObserver(resize).observe(canvas)
  addEventListener('keydown',e=>{
    if(inspection||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return
    if(/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)){keys.add(e.code);e.preventDefault()}
  })
  addEventListener('keyup',e=>keys.delete(e.code))
  addEventListener('blur',()=>{keys.clear();walkX=walkY=0;drag=null})
  canvas.onpointerdown=e=>{
    if(drag||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId}
  }
  canvas.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    yaw=drag.yaw-(e.clientX-drag.x)*.005
    pitch=clamp(drag.pitch-(e.clientY-drag.y)*.005,-1.12,1.12);dirty=true
  }
  canvas.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
      const r=canvas.getBoundingClientRect()
      ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},camera)
      const hit=ray.intersectObjects(tools.filter((_,i)=>foyer(i)===foyer(locationId())),true)[0]
      if(hit){
        let obj=hit.object
        while(!tools.includes(obj)&&obj.parent)obj=obj.parent
        onUse(tools.indexOf(obj))
      }
    }
    drag=null
  }
  canvas.onlostpointercapture=()=>drag=null
  const stick=document.querySelector('#stick')
  function steer(e){
    if(!stick.hasPointerCapture(e.pointerId))return
    const r=stick.getBoundingClientRect()
    let x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2
    const len=Math.max(30,Math.hypot(x,y))
    walkX=x/len;walkY=-y/len
    stick.firstChild.style.transform=`translate(${walkX*30}px,${-walkY*30}px)`
  }
  stick.onpointerdown=e=>{e.preventDefault();stick.setPointerCapture(e.pointerId);steer(e)}
  stick.onpointermove=steer
  stick.onlostpointercapture=()=>{walkX=walkY=0;stick.firstChild.style.transform=''}
  canvas.addEventListener('webglcontextrestored',()=>{dirty=true})
  go(locationId());resize();requestAnimationFrame(frame)
  return {go,inspect,leaveMachine,refresh(){dirty=true},stop(){keys.clear();walkX=walkY=0}}
}
