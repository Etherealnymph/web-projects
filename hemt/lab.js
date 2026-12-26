// Local coordinates: the face of each tool points along +Z. Distances in scene metres.
function makeLab(canvas, onUse, onMove, walker=entryWalker()) {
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
      const geometry=mergeStatic(T,list)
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
    if(map===screen)electronics.push(p.material)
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
  const wafer=texture(512,512,g=>{
    const grad=g.createLinearGradient(0,0,380,510)
    ;['#51e0fe','#1752bd','#b873ff','#fdbd59','#62edee','#2452ae'].forEach((c,i)=>grad.addColorStop(i/5,c))
    g.fillStyle=grad;g.beginPath();g.arc(256,256,255,0,7);g.clip();g.fillRect(0,0,512,512)
    g.strokeStyle='#eefaff64'
    for(let i=0;i<512;i+=11){g.strokeRect(i,0,11,512);g.strokeRect(0,i,512,11)}
  })
  const labGroup=new T.Group(),monitors=[],tools=[],signs=[],segments=[]
  let cabinet,section,turnWall,configured,readyRig,stockRig
  const idleModels=new Map()
  // One shared section per opposite pair of machines. The far wall follows
  // the selected lesson. The clean bay stays unloaded on first entry.
  function makeSection(){
    parent=section=new T.Group()
    box(3,4.6,0,16,.15,linePitch,rim)
    for(let i=0;i<10;i++)for(let j=-1;j<=1;j++){
      const x=-4.2+i*1.6,z=j*1.4
      box(x,4.5,z,1.57,.065,1.37,white)
      if(i===4||i===6){
        box(x,4.44,z,.51,.08,1.36,rim)
        box(x,4.39,z,.43,.04,1.32,0xfaffff,ceiling)
      }else if(!j){
        box(x,4.454,z,1.17,.05,1.14,metal)
        for(let k=0;k<12;k++)box(x,4.42,z-.51+k*.093,1.13,.03,.055,pale)
      }
    }
    for(const x of [-5,11]){
      box(x,2.25,0,.15,4.5,linePitch,white)
      box(x,1.9,0,.19,1.68,linePitch,0x77bada)
      box(x,2.25,0,.25,4.12,.093,rim)
      for(const y of [.14,.84,3.24])box(x,y,0,.24,.12,linePitch,blue)
    }
    for(const x of [.62,6.23]){
      box(x,.006,0,.072,.009,linePitch,gold,flat)
      box(x+.092,.006,0,.022,.009,linePitch,white,flat)
      for(const y of [3.56,3.79,4.02])cyl(x,y,0,.067,linePitch,y===3.79?blue:rim,steel,'z')
      box(x,3.81,0,.26,.74,.061,metal)
    }
    flush()
    parent=turnWall=new T.Group()
    box(3,2.25,0,16,4.5,.18,pale)
    for(let x=-4;x<11;x+=1.5)box(x,2.24,.105,1.478,4.46,.045,white)
    box(3,.2,.148,16,.32,.045,metal)
    box(3,3.38,.148,16,.15,.045,blue)
    label(3.42,3.4,.2,3.25,.55,'B   /   洁净加工区')
    for(let i=0;i<4;i++)for(const s of [-1,1])
      box(2.06+i*.8,1.65+s*.155,.17,.094,.52,.034,0x008e88,flat,0,0,s*.83)
    flush()
    labGroup.add(turnWall)
    parent=cabinet=new T.Group()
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
    box(1.26,1.29,.922,1.04,.075,.59,rim)
    box(1.26,1.34,.969,.78,.06,.29,dark)
    for(let k=0;k<6;k++)box(1.26,1.375,.86+k*.043,.73,.01,.024,metal)
    cyl(1.63,1.104,.746,.10,.08,gold,lit,'z');cyl(1.63,1.104,.813,.069,.11,0xcc352c,lit,'z')
    for(let k=0;k<4;k++){
      cyl(-1.51,1.96-.18*k,.726,.054,.06,k?metal:0x17fdd3,k?steel:flat,'z')
      box(-1.3,1.96-.18*k,.7,.19,.042,.08,rim)
    }
    flush()
    parent=scene
  }
  function ensureBay(){
    if(configured===line)return
    if(!cabinet)makeSection()
    if(readyRig){readyRig.rig.dispose();readyRig=null}
    configured=line
    turnWall.position.z=line.back
    const end=line.rows+3
    for(let j=0;j<Math.max(segments.length,end);j++){
      if(!segments[j]){
        const sectionCopy=section.clone()
        sectionCopy.position.z=2-(j-1)*linePitch
        labGroup.add(sectionCopy);segments.push(sectionCopy)
      }
      segments[j].visible=j<end
    }
    for(const n of line.steps){
      const i=n.station
      if(!tools[i]){
        // Share the chassis geometry and create only the station-specific
        // screen and identifier. No replacement cabinet when operation starts.
        parent=tools[i]=new T.Group()
        const shell=cabinet.clone()
        // Face incoming pedestrians on both legs of the U.
        panel(-1.58,2.72,1.21,.93,.55,texture(186,110,g=>{
          g.fillStyle='#10344e';g.fillRect(0,0,186,110)
          g.fillStyle='#59ebcc';g.fillRect(0,102,186,8)
          g.fillStyle='#efffff';g.font='bold 79px sans-serif';g.textAlign='center'
          g.fillText(two(n.index+1),93,80)
        }),0,-Math.PI/2)
        parent.add(shell);labGroup.add(parent)
        signs[i]=panel(0,2.657,.746,3.8,.24,texture(1024,66,()=>{}))
        monitors[i]=panel(1.26,1.84,.89,.88,.72,screen)
        parent=scene
      }
      const [x,z,d]=stations[i],unit=tools[i]
      unit.position.set(x,0,z);unit.rotation.y=d*Math.PI/2
      if(unit.idle){unit.remove(unit.idle);unit.idle=null}
      unit.visible=true
    }
    for(let i=stations.length;i<tools.length;i++)if(tools[i])tools[i].visible=false
    refreshSigns()
    grid.update(performance.now(),true)
  }
  // Distant stations are compacted from the same mechanism, with closed
  // glass and no sample. Repeated passes share geometry, not their positions.
  function parkedModel(n){
    if(!idleModels.has(n.key)){
      const holder=new T.Group(),screenStub={material:{map:null}}
      const rig=assembleMachine(machineCycle(n,state.p,0),holder,screenStub,wafer)
      rig.park()
      const opaque=[],glass=[]
      holder.updateMatrixWorld(true)
      rig.root.traverseVisible(o=>{
        if(!o.isMesh||!o.geometry.index||o.material.opacity<.05)return
        const group=o.material.transparent?glass:opaque
        for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
          const transform=o.matrixWorld.clone()
          if(o.isInstancedMesh){
            const local=new T.Matrix4()
            o.getMatrixAt(j,local);transform.multiply(local)
          }
          group.push({geo:o.geometry,transform,color:o.material.color})
        }
      })
      const model=new T.Group()
      model.add(new T.Mesh(mergeStatic(T,opaque),lit))
      if(glass.length)model.add(new T.Mesh(mergeStatic(T,glass),new T.MeshPhongMaterial({
        vertexColors:true,transparent:true,opacity:.12,depthWrite:false,shininess:96
      })))
      idleModels.set(n.key,model)
      rig.dispose()
    }
    return idleModels.get(n.key).clone()
  }
  function syncMachines(selected,eyeZ){
    if(!labGroup.visible)return
    ensureBay()
    if(!stockRig){
      const sample=journey.find(n=>n.key==='stock')
      stockRig=assembleMachine(machineCycle(sample,state.p,0),tools[10],null,wafer)
    }
    stockRig.park()
    const focused=isMachine(selected.station)?selected:null
    if(readyRig&&readyRig.n!==focused){
      readyRig.rig.dispose()
      readyRig=null
    }
    for(const n of line.steps){
      const i=n.station,unit=tools[i],distance=Math.abs(eyeZ-unit.position.z)
      unit.visible=distance<37||n===focused
      if(!unit.visible)continue
      if(n===focused){
        if(unit.idle)unit.idle.visible=false
        if(!readyRig){
          const rig=assembleMachine(machineCycle(n,state.p,0),unit,monitors[i],wafer)
          readyRig={n,rig}
        }
        if(readyRig.power!==state.power.main){
          readyRig.rig.park(true)
          readyRig.power=state.power.main
        }
      }else{
        if(!unit.idle&&distance<22){
          unit.idle=parkedModel(n)
          unit.add(unit.idle)
        }
        if(unit.idle)unit.idle.visible=distance<22
      }
    }
  }
  const tailorKit=tailor(T)
  const updateDoors=makeRooms({T,scene,labGroup,ensureBay,box,cyl,panel,label,placards,flush,setParent:g=>parent=g,tools,wafer,screen,flat,ceiling,tailorKit,shadow})
  const tint=new T.Color(0xffffff)
  const grid=installSupply({T,scene,box,cyl,placards,paint:lit,flush,setParent:g=>parent=g,ceiling,flat,fill,sun,panels,electronics,tint})
  let mascot
  // A fresh first-person visit doesn't need a second copy of the fitting mesh.
  function showCharacter(visible){
    if(visible&&!mascot)mascot=tailorKit.mascot(scene,shadow,tint)
    if(mascot)mascot.hero.visible=visible
  }
  // Render a lower-resolution reflected view only when the camera moves.
  const mirror=new T.PerspectiveCamera(), target=new T.WebGLRenderTarget(512,320)
  const floor=new T.Mesh(new T.PlaneGeometry(18,120),new T.ShaderMaterial({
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
  floor.rotation.x=-Math.PI/2;floor.position.set(3,0,-43);scene.add(floor)
  let last=0,dirty=true,drag=null,walkX=0,walkY=0,inspection=null,hasReflected=false
  let lastStage=-1,lastActorHeading=.21,lastDistance=0,armLength=null,armTime=0
  const keys=new Set(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
  const breadcrumbs=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0x50ffdb}),256)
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
      for(;left<len&&count+2<=breadcrumbs.instanceMatrix.count&&!atStation;left+=1.08){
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
    if(configured!==line)return
    for(const todo of line.steps){
      const i=todo.station
      const obj=signs[i],active=i===(selected?.station??locationId())
      const name=ui.text(todo?.tool||toolNames[i])
      const number=todo?two(todo.index+1):'—'
      if(obj.userData.name===name&&obj.userData.number===number&&obj.userData.active===active)continue
      Object.assign(obj.userData,{name,number,active})
      const map=obj.material.map,c=map.image,g=c.getContext('2d')
      g.save();g.scale(c.width/1900,c.height/120)
      g.clearRect(0,0,1900,120)
      g.fillStyle=active?'#44e8d1':'#0b395b'
      g.fillRect(0,0,238,120)
      g.textBaseline='middle';g.textAlign='center'
      g.font='bold 108px Arial,sans-serif'
      g.fillStyle=active?'#063041':'#f7ffff'
      g.fillText(number,119,66,212)
      g.fillStyle='#f7ffff'
      g.font='bold 82px "Microsoft YaHei",sans-serif'
      g.fillText(name,1022,64,1460)
      g.restore()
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
  let warmupQueued=false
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
    syncMachines(node(),a.z)
    scene.fog.density=.033+.031*T.MathUtils.smoothstep(a.z,1,6)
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
    if(!warmupQueued&&!configured&&state.power.main){
      warmupQueued=true
      if(window.requestIdleCallback)requestIdleCallback(ensureBay)
      else setTimeout(ensureBay,100)
    }
  }
  function stop(){
    keys.clear();drag=null;walkX=walkY=0;dirty=true
    stick.firstChild.style.transform=''
  }
  const standing=new T.Object3D()
  function inspect(cycle,f){
    tune(state.power.main&&!activeRun.paused&&!modal.open,performance.now())
    floor.material.uniforms.reflective.value=false
    if(!inspection){
      const i=cycle.station
      if(i===9)updateDoors(walker.openness,walker.mask,walker.actor.z)
      else{
        updateDoors(walker.openness,walker.mask,0)
        refreshSigns(cycle.n)
      }
      syncMachines(cycle.n,stations[i][1])
      const rig=buildMachine(cycle,tools[i],monitors[i],wafer,i===10?stockRig:readyRig?.rig)
      inspection={i,rig}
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
    const actor=walker.actor,stopPoint=approach[inspection.i]
    const blend=isMachine(inspection.i)&&!motionReduced.matches&&state.camera!=='third'&&
      dist(actor,stopPoint)<.35&&Math.cos(actor.yaw-stopPoint.yaw)>.96&&Math.abs(actor.pitch)<.35
      ?T.MathUtils.smoothstep(Math.min(f.time,cycle.length-f.time),0,.48):1
    if(blend<1)camera.fov=T.MathUtils.lerp(w<h?74:62,camera.fov,blend)
    camera.setViewOffset(w,h,(w-viewW)/2*blend,(h/2-centerY)*blend,w,h)
    camera.position.copy(tool.localToWorld(eye))
    camera.lookAt(tool.localToWorld(center))
    if(blend<1){
      standing.position.set(actor.x,1.62,actor.z)
      standing.rotation.set(actor.pitch,actor.yaw,0,'YXZ')
      camera.position.lerp(standing.position,1-blend)
      camera.quaternion.slerp(standing.quaternion,1-blend)
    }
    inspection.rig.update(f)
    renderer.render(scene,camera)
  }
  function leaveMachine(){
    if(!inspection)return
    const {rig,i}=inspection
    if(rig.park)rig.park(true)
    else rig.dispose()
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
  let viewportWidth=0,viewportHeight=0
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const low=state.quality==='low',high=state.quality==='high'
    const ratio=Math.min(high?2:low?1:1.5,devicePixelRatio,Math.sqrt((high?3200000:low?740000:1850000)/(w*h)))
    viewportWidth=w;viewportHeight=h
    baseRatio=ratio;previousDraw=0
    renderer.setDrawingBufferSize(w,h,ratio)
    renderer.getDrawingBufferSize(floor.material.uniforms.size.value)
    target.setSize(Math.max(1,Math.ceil(w*(low?.12:.34))),Math.max(1,Math.ceil(h*(low?.12:.34))))
    camera.aspect=w/h;camera.fov=w/h<1?74:62;camera.updateProjectionMatrix()
    hasReflected=false;dirty=true
    if(inspection&&activeRun&&!renderer.getContext().isContextLost())activeRun.render()
  }
  // ResizeObserver also fires once at registration. Avoid clearing the new
  // drawing buffer and drawing both passes again on the first frame.
  new ResizeObserver(()=>{
    if(canvas.clientWidth!==viewportWidth||canvas.clientHeight!==viewportHeight)resize()
  }).observe(canvas)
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
      const hit=ray.intersectObjects(tools.filter((t,i)=>t?.visible&&i<stations.length&&canVisit(i)),true).find(h=>h.point.y>.16)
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
    reset(){stop();walker=entryWalker();lastStage=-1;lastActorHeading=.21;lastDistance=0;armLength=null;dirty=true},
    get chamber(){return inspection?.rig||readyRig?.rig},
    stats(){return {...renderer.info.render,...renderer.info.memory,pixelRatio:renderer.getPixelRatio(),baseRatio}}}
}
