// One clock drives the transfer mechanism, the process, the plots and the HUD.
// Durations are for the teaching animation, not equipment recipes.
function machineCycle(i,p,tab){
  const seconds=[4+p.barrier*.16,5+p.width/100,4+Math.abs(p.offset),3+p.coverage*.04,
    4+p.anneal*1.7,4+p.length,4+p.gate,tab?8:5][i]
  const length=seconds+6
  const names=[
    ['气路预吹扫','旋转外延生长','停止供气，吹扫冷却'],
    ['抽气，建立等离子体','刻蚀有源区外围','熄灭等离子体，排气'],
    ['源漏掩模对准','紫外曝光','关闭光源，抬起掩模'],
    ['打开蒸发源挡板','沉积源漏金属','关闭挡板，停止沉积'],
    ['开启加热灯，升温','恒温退火','关闭加热灯，冷却'],
    ['定位栅极掩模','栅极图形曝光','关闭光源，移开掩模'],
    ['打开栅金属源挡板','沉积栅金属','关闭挡板，停止蒸镀'],
    ['探针下降，接触焊盘',tab?'扫描漏源电压':'扫描栅源电压','电压归零，抬起探针']
  ][i]
  const data=i===7?series(p,tab):null
  const limit=x=>Math.min(1,Math.max(0,x))
  const ease=x=>{const t=limit(x);return t*t*(3-2*t)}
  return {length,i,tab,p,data,frame(time){
    const u=limit((time-3)/seconds)
    const lift=ease((time-.4)/1.1)-ease((time-length+1.5)/1.1)
    const load=ease((time-1.5)/1.2)-ease((time-length+2.7)/1.2)
    const door=ease((time-.12)/1.25)-ease((time-length+1.37)/1.25)
    const head=ease(u/.15)-ease((u-.83)/.17)
    const work=limit((u-.15)/.68)
    const power=i===4?head:ease((u-.15)/.045)-ease((u-.785)/.045)
    const phase=time<.45?'打开传送口':time<1.5?'升起晶圆托盘':time<2.7?'送入晶圆':time<3?'晶圆定位':
      u<.15?names[0]:u<.83?names[1]:u<1?names[2]:time<length-2.7?'解除定位':
      time<length-1.5?'晶圆退出':time<length-.4?'托盘下降':'关闭传送口'
    const sweep=Math.min(tab?3:0,Math.floor(work*(tab?4:1)))
    const point=Math.round((work*(tab?4:1)-sweep)*100)
    const status=[
      ()=>`铝 ${p.al}% · 势垒 ${(work*p.barrier).toFixed(1)} / ${p.barrier} nm`,
      ()=>`有源区 ${p.width} µm · 刻蚀 ${Math.floor(work*100)}%`,
      ()=>`目标偏移 ${p.offset} µm · 曝光 ${Math.floor(work*100)}%`,
      ()=>`金属覆盖率 ${(work*p.coverage).toFixed(1)}%`,
      ()=>`退火${['不足','适中','过度'][p.anneal]} · 灯功率 ${Math.round(head*(60+p.anneal*20))}%`,
      ()=>`栅长 ${p.length} µm · 曝光 ${Math.floor(work*100)}%`,
      ()=>`${['较低','标准','较高'][p.gate]}势垒 · 沉积 ${Math.floor(work*100)}%`,
      ()=>u<.15?'等待探针接触':u>=.83?`已采集 ${tab?404:101} 点`:
        `${tab?'漏压':'栅压'} ${data[point][0].toFixed(2)} V · ${data[point][sweep+1].toFixed(2)} mA`
    ][i]()
    return {phase,status,lift,load,door,head,work,power,time,sweep,point,u,ratio:time/length}
  }}
}

function machineDisplay(g,cycle,f){
  const {i,data,tab}=cycle
  g.fillStyle='#071c30';g.fillRect(0,0,512,400)
  g.fillStyle='#46efd5';g.fillRect(0,0,512,64)
  g.font='bold 31px sans-serif';g.fillStyle='#062b40';g.fillText(f.phase,17,44,479)
  g.strokeStyle='#1e4961';g.lineWidth=2
  for(let x=24;x<488;x+=58)g.strokeRect(x,93,58,174)
  for(let y=93;y<267;y+=29)g.strokeRect(24,y,464,29)
  if(data){
    const scale=Math.max(1,data[100][1])
    for(let j=0;j<=f.sweep;j++){
      g.strokeStyle=['#50ffd5','#ffc469','#978bff','#ff92c6'][j];g.lineWidth=5;g.beginPath()
      for(let k=0;k<=(j===f.sweep?f.point:100);k++)
        g.lineTo(24+4.64*k,265-162*data[k][j+1]/scale)
      g.stroke()
    }
    g.fillStyle='#d6efff';g.font='22px sans-serif'
    g.fillText(tab?'输出特性 · 栅压 '+(-f.sweep)+' V':'转移特性 · 漏压 5 V',27,89)
  }else{
    for(let j=0;j<2;j++){
      g.strokeStyle=j?'#ffc363':'#4bffdd';g.lineWidth=5;g.beginPath()
      for(let k=0;k<=f.ratio*140;k++){
        const sample=cycle.frame(k*cycle.length/140)
        g.lineTo(24+464*k/140,265-(j?sample.power*115:sample.work*160))
      }
      g.stroke()
    }
    g.fillStyle='#4bffdd';g.font='21px sans-serif';g.fillText('工艺进度',28,88)
    g.fillStyle='#ffc363';g.fillText(i===4?'加热强度':'工艺启停',184,88)
  }
  g.font='26px sans-serif';g.fillStyle='#f2fbff';g.fillText(f.status,24,318,466)
  g.fillStyle='#235172';g.fillRect(24,349,372,17)
  g.fillStyle='#48ffcc';g.fillRect(24,349,372*f.ratio,17);g.fillText(Math.floor(f.ratio*100)+'%',410,369)
}

// All moving parts are in the selected tool's local coordinates.
function buildMachine(cycle,tool,monitor,waferTexture){
  const {i,p}=cycle,T=THREE
  const group=new T.Group()
  tool.add(group);group.position.set(-.34,1.76,.78)
  const materials=new Map(),geometries=new Set()
  const solid=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,48)
  function mesh(root,geometry,c,x,y,z,w,h,d,lit=true){
    const key=c+'-'+lit
    if(!materials.has(key))materials.set(key,lit?
      new T.MeshPhongMaterial({color:c,specular:0x92b7cf,shininess:37}):new T.MeshBasicMaterial({color:c}))
    const m=new T.Mesh(geometry,materials.get(key))
    m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);geometries.add(geometry)
    return m
  }
  const box=(root,c,...a)=>mesh(root,solid,c,...a)
  const cyl=(root,c,x,y,z,r,h,lit)=>mesh(root,round,c,x,y,z,r,h,r,lit)
  function sub(root,x=0,y=0,z=0){
    const obj=new T.Group();root.add(obj);obj.position.set(x,y,z);return obj
  }
  const alloy=0x829ab1,mid=0x375671,black=0x091a2a,bright=0xd8ebfa
  const uv=i===1?0xb378ff:0x769fff
  const color=[0x60edff,uv,uv,0xffbd4c,0xff5711,uv,0xff9962,0x30f9cf][i]
  const lamp=new T.PointLight(color,0,1.65,2)
  lamp.position.set(0,.11,.64);group.add(lamp)
  // Cross-section with a pair of interlocked sliding guards and two linear stages.
  box(group,black,0,0,0,1.95,1.5,.075)
  for(const side of [-1,1]){
    box(group,mid,side*.89,0,.25,.16,1.47,.52)
    box(group,alloy,side*.89,0,.53,.13,1.44,.055)
    box(group,black,side*.89,0,.564,.054,1.31,.02)
    cyl(group,alloy,side*.7,.03,.3,.042,1.31)
    for(let j=0;j<9;j++)box(group,alloy,side*.60,-.43+.106*j,.06,.22,.036,.04)
    for(let y of [-.64,.64]){
      const pin=cyl(group,bright,side*.89,y,.581,.021,.023)
      pin.rotation.x=Math.PI/2
    }
  }
  box(group,mid,0,.687,.25,1.79,.084,.56)
  box(group,alloy,0,.641,.49,1.57,.025,.04)
  box(group,black,0,-.66,.25,1.7,.115,.51)
  const guards=[]
  for(const side of [-1,1]){
    const guard=sub(group)
    box(guard,mid,0,0,0,.80,1.25,.035)
    box(guard,alloy,0,0,.024,.76,1.18,.025)
    box(guard,black,-side*.33,0,.044,.05,.42,.06)
    for(let j=0;j<7;j++)box(guard,mid,0,.22+j*.042,.044,.51,.019,.02)
    guards.push(guard)
  }
  const stage=sub(group),carrier=sub(stage)
  for(const side of [-1,1]){
    box(stage,mid,side*.48,-.071,.44,.08,.088,.72)
    box(stage,bright,side*.48,-.019,.44,.042,.028,.72)
    cyl(stage,alloy,side*.7,-.058,.30,.073,.16)
  }
  box(stage,mid,0,-.10,.31,1.46,.089,.24)
  box(carrier,alloy,0,-.043,0,1.09,.056,.72)
  cyl(carrier,black,0,.016,0,.431,.094)
  const disk=sub(carrier,0,.07,0)
  cyl(disk,0xaccbd5,0,0,0,.369,.018)
  const face=mesh(disk,new T.CircleGeometry(.365,72),0xfdfaff,0,.011,0,1,1,1,false)
  face.rotation.x=-Math.PI/2;face.material.map=waferTexture
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    cyl(disk,bright,.399*Math.sin(a),-.01,.399*Math.cos(a),.012,.019)
  }
  box(disk,0xffe797,.32,.014,0,.065,.009,.017,false)
  // Source, drain and gate patterns are enlarged for visibility.
  const contacts=[]
  if(i>=3)for(const side of [-1,1]){
    const pad=box(disk,0xffbc4e,side*.18+.032*p.offset,.018,0,.13*p.coverage/100,.01,.40)
    contacts.push(pad)
  }
  const gate=box(disk,0xff9162,0,.021,0,p.length*.058,.012,.51)
  gate.visible=i>=6
  const secondGate=gate.clone()
  secondGate.position.x=.079+p.gateOffset*.04
  gate.position.x=-.079+p.gateOffset*.04
  disk.add(secondGate)
  const bridge=box(disk,0xff9162,p.gateOffset*.04,.021,.22,.2,.012,.062)
  bridge.visible=i>=6
  const head=sub(group,0,0,.434)
  const piston=cyl(group,alloy,0,.44,.434,i===7?.1:.145,.20)
  cyl(group,mid,0,.612,.434,.188,.072)
  // An adjustable support under each rail follows the lift table.
  const supports=[-.48,.48].map(x=>cyl(group,alloy,x,-.56,.32,.041,.14))
  const rotating=i===0||i===3||i===6
  const litho=i===2||i===5,mesa=cycle.part==="台面"
  const mask=sub(head)
  const lights=[]
  if(i===7){
    for(let j=-1;j<=1;j++){
      const needle=sub(head,.18*j+(j?.032*p.offset:p.gateOffset*.04),0,j?0:.22)
      cyl(needle,mid,0,.14,0,.071,.28)
      cyl(needle,alloy,0,-.055,0,.042,.13)
      mesh(needle,new T.CylinderGeometry(.026,.004,1,16),0xe9bd62,0,-.173,0,1,.106,1)
      lights.push(cyl(needle,0x28ffd5,0,.084,0,.073,.027,false))
    }
    box(head,mid,0,.32,0,1.44,.13,.31)
  }else if(i===4){
    for(let j=-3;j<=3;j++){
      const bar=cyl(head,0xff7535,0,.062,j*.087,.036,.99,false)
      bar.rotation.z=Math.PI/2;lights.push(bar)
      for(let side of [-1,1])box(head,alloy,side*.519,.057,j*.087,.096,.12,.07)
    }
    box(head,mid,0,.18,0,1.36,.13,.74)
  }else{
    const r=litho?.255:i===1?.495:.405
    cyl(head,alloy,0,.144,0,.165,.081)
    cyl(head,mid,0,.056,0,r,.156)
    cyl(head,alloy,0,-.018,0,r+.014,.043)
    lights.push(cyl(head,color,0,-.055,0,r-.025,.043,false))
    if(litho){
      for(let side of [-1,1]){
        box(mask,bright,side*.40,-.212,0,.036,.035,.79)
        box(mask,mid,0,-.212,side*.38,.836,.04,.05)
        box(mask,alloy,side*.4,-.119,0,.025,.192,.025)
        box(mask,black,side*(mesa?.066:i===2?.18:p.length*.029+.033),-.215,0,mesa?.136:.065,.02,.59)
      }
    }
  }
  const shutters=[]
  if(i===3||i===6)for(const side of [-1,1])
    shutters.push(box(group,alloy,.21*side,.262,.434,.421,.03,.8))
  const stream=rotating||i===1
  let particles,positions
  if(stream){
    positions=new Float32Array(3*240)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(positions,3))
    particles=new T.Points(geo,new T.PointsMaterial({color,size:.013,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
    particles.frustumCulled=false
    group.add(particles);geometries.add(geo);materials.set('stream',particles.material)
  }
  let beam
  if(litho||i===1){
    beam=mesh(head,new T.CylinderGeometry(litho?.205:.436,.356,1,48,1,true),0x94a3ff,0,-.18,0,1,.28,1,false)
    Object.assign(beam.material,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
  }
  const display=document.createElement('canvas')
  display.width=512;display.height=400
  const tex=new T.CanvasTexture(display),idle=monitor.material.map
  tex.colorSpace=T.SRGBColorSpace;monitor.material.map=tex
  let lastDisplay=-1
  function update(f){
    const {lift,load,door,head:h,work,power,time}=f
    guards.forEach((m,k)=>{
      m.position.set((k?1:-1)*(.402+.401*door),0,.58)
      m.scale.x=1-door
      m.visible=door<.999
    })
    stage.position.y=-.565+.315*lift
    carrier.position.z=1.045-.611*load
    disk.rotation.y=rotating?Math.PI*2*work*(i===0?3:1):0
    head.position.y=i===7?.332-.261*h:i===4?.36-.24*h:i===3||i===6?.40:.418-.306*h
    const top=head.position.y+(i===7?.375:i===4?.21:.17)
    piston.scale.y=Math.max(.001,.624-top)
    piston.position.y=top+piston.scale.y/2
    for(const support of supports){
      support.scale.y=.69+stage.position.y-.084
      support.position.y=-.69+support.scale.y/2
    }
    if(litho)mask.position.x=(1-h)*.22+(mesa?0:i===2?p.offset*.032:p.gateOffset*.04)*h
    if(i===3)contacts.forEach(m=>{
      m.visible=work>0
      m.scale.z=.4*work
    })
    if(i===6){
      gate.visible=work>0
      gate.scale.z=.51*work
      secondGate.visible=gate.visible
      secondGate.scale.z=gate.scale.z
      bridge.visible=work>.92
    }
    if(i===0)face.material.color.setRGB(.48+work*.5,.54+work*.37,1)
    if(i===1)face.material.color.setRGB(1-work*.52,1-work*.4,1)
    if(i===4)face.material.color.setRGB(1,1-.65*power,1-.92*power)
    shutters.forEach((m,k)=>m.position.x=(k?1:-1)*(.21+.41*h))
    lamp.intensity=power*(i===4?1+p.anneal*.55:i===7?.25:1.22)
    lights.forEach(m=>m.material.color.setHex(color).multiplyScalar(.1+power*1.9))
    if(beam){
      const height=head.position.y+.09
      beam.position.y=-.072-height/2;beam.scale.y=height
      beam.material.opacity=power*.32
    }
    if(stream){
      particles.visible=power>0
      particles.material.opacity=power
      for(let j=0;j<240;j++){
        const a=j*2.39996,r=.349*Math.sqrt((j+.5)/240)
        const v=(j*j*.17283+time*(i===0?1.25:1.9))%1
        positions[3*j]=r*Math.sin(a)
        positions[3*j+1]=-.16+v*(head.position.y+.08)
        if(i!==1)positions[3*j+1]=head.position.y-.08-v*(head.position.y+.08)
        positions[3*j+2]=.434+r*Math.cos(a)
      }
      particles.geometry.attributes.position.needsUpdate=true
    }
    if(time-lastDisplay>.07||f.ratio===1){
      machineDisplay(display.getContext('2d'),cycle,f);tex.needsUpdate=true;lastDisplay=time
    }
  }
  function dispose(){
    monitor.material.map=idle;tex.dispose();tool.remove(group)
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())
  }
  return {update,dispose}
}

// The same machine state also drives a section view in browsers without WebGL.
function schematic(cycle,f){
  const g=document.querySelector('#schematic').getContext('2d')
  const {i,p}=cycle,x=360,y=376-f.lift*65-f.load*28,top=93+f.head*63
  g.fillStyle='#081e34';g.fillRect(0,0,720,460)
  function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
  const color=['#5adfff','#a28aff','#7fb3ff','#ffc46c','#ff7041','#7f94ff','#ffb755','#51eedc'][i]
  for(const side of [-1,1]){
    rect('#49667d',x+side*298-12,38,24,385)
    rect('#b4ccdb',x+side*298-4,38,8,385)
    rect('#416884',x+side*195-12,28,24,top)
  }
  rect('#385c74',43,19,634,40);rect('#416884',43,404,634,30)
  rect('#55748a',x-233,top-22,466,41);rect('#a7c1d6',x-225,top-19,450,9)
  rect('#7494a9',x-292,y+13,584,22);rect('#0c3856',x-180,y,360,13)
  g.save();g.translate(x,y);g.scale(1,.21)
  g.beginPath();g.ellipse(0,0,161-21*f.load,134,0,0,Math.PI*2)
  g.fillStyle=i===4&&f.power>.4?'#f97d32':'#5798e6';g.fill();g.strokeStyle='#d4f7ff';g.lineWidth=7;g.stroke()
  g.clip()
  if([0,3,6].includes(i))g.rotate(f.work*4*Math.PI)
  for(let j=-150;j<170;j+=30){rect('#aad6ff',j,-180,2,350);rect('#aad6ff',-170,j,340,2)}
  g.restore()
  if(i===7){
    for(let k=-1;k<=1;k++){
      rect('#fdb34e',x+93*k-23,y-8,46,12)
      rect('#b9d5e4',x+93*k-10,top+20,20,72)
      rect(color,x+93*k-3,top+91,6,26)
    }
  }else{
    if(i===2||i===5)rect('#96afc4',x-172+80*(1-f.head)+(i===2?p.offset*14:0),top+46,344,13)
    rect(color,x-177,top+20,354,8)
    g.globalAlpha=.24*f.power;rect(color,x-155,top+28,310,y-top-28)
    g.globalAlpha=f.power
    for(let k=0;k<65;k++){
      const dx=(k*73%290)-145
      rect(color,x+dx,top+29+((k*.37+f.time*1.3)%1)*(y-top-32),3,7)
    }
    g.globalAlpha=1
  }
  for(const side of [-1,1])rect('#224461',x+280*side,64,-side*280*(1-f.door),265)
}

let activeRun=null
function operate(i,p,tab,finish,cancel,custom){
  if(activeRun)return
  const cycle=custom||machineCycle(i,p,tab)
  cycle.station=locationId()
  cycle.part=node().part
  const run={cycle,elapsed:0,paused:false,speed:1}
  activeRun=run
  modal.close()
  $('#room').classList.add('running')
  $('#machine').textContent=two(state.stage+1)+' · '+node().title
  $('#run').hidden=false
  $('#pause').textContent='暂停'
  $('#speed').textContent='1×'
  $('#pause').focus({preventScroll:true})
  tone()
  let last=0,frameID,lastPhase='',lastLab
  function render(){
    const f=cycle.frame(run.elapsed)
    if(cycle.part==='台面'&&!cycle.kind)f.status='台面 '+p.width+' µm · 曝光 '+Math.round(100*f.work)+'%'
    if(lab)lab.inspect(cycle,f)
    else if(cycle.kind==='air')airDiagram(f)
    else schematic(cycle,f)
    lastLab=lab
    if(lastPhase!==f.phase){
      $('#motion').textContent=f.phase
      lastPhase=f.phase
    }
    $('#progress').value=f.ratio
    $('#percent').textContent=Math.floor(f.ratio*100)+'%'
    $('#readout').textContent=f.status
    $('#left').textContent=run.paused?'已暂停':'剩余 '+Math.ceil((cycle.length-run.elapsed)/run.speed)+' 秒'
  }
  function end(completed){
    if(run!==activeRun)return
    cancelAnimationFrame(frameID)
    document.removeEventListener('visibilitychange',resetClock)
    activeRun=null
    ;(lab||suspendedLab)?.leaveMachine()
    $('#room').classList.remove('running')
    $('#run').hidden=true
    $('#speed').onclick=$('#pause').onclick=$('#abort').onclick=null
    if(completed)finish()
    else cancel()
  }
  function resetClock(){last=0}
  function tick(now){
    if(!document.hidden&&!run.paused){
      const dt=last?Math.max(0,Math.min(.3,(now-last)/1000)):0
      run.elapsed=Math.min(cycle.length,run.elapsed+dt*run.speed)
      render()
      if(run.elapsed>=cycle.length){end(true);return}
    }else if(lastLab!==lab)render()
    last=now
    frameID=requestAnimationFrame(tick)
  }
  $('#abort').onclick=()=>end(false)
  $('#pause').onclick=()=>{
    run.paused=!run.paused;resetClock()
    $('#pause').textContent=run.paused?'继续':'暂停'
    render()
  }
  $('#speed').onclick=()=>{
    run.speed=run.speed===4?1:run.speed*2
    $('#speed').textContent=run.speed+'×';resetClock();render()
  }
  document.addEventListener('visibilitychange',resetClock)
  frameID=requestAnimationFrame(tick)
}
