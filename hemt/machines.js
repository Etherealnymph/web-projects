// One timeline drives the load port, view glass, process hardware, microscope and probe data.
function processPhases(n,tab=0,p=state.p){
  const phases={
    stock:['拉出样片托盘','核对晶圆标签','取出密封片盒','收回托盘'],
    growth:['反应腔吹扫','旋转载盘 · GaN 缓冲层',p.spacer?'间隔层与 AlGaN 势垒':'生长 AlGaN 势垒','停止供气 · 吹扫冷却'],
    expose:['锁定基准标记','对准掩模','紫外曝光 · 形成潜像','关闭光闸 · 分离掩模'],
    fine:['抽气与对焦','标记对准','电子束扫描写入','消隐电子束 · 回填'],
    etch:['抽气与稳流','点燃 ICP 等离子体','定向刻蚀','熄灭等离子体 · 去胶'],
    deposit:['抽真空 · 挡板闭合','电子束加热坩埚','打开挡板 · 向上蒸镀','合上挡板 · 冷却回填'],
    anneal:['氮气置换','灯阵快速升温','保温处理','熄灯冷却'],
    implant:['束流选择与校准','晶圆倾斜定位','离子束逐行扫描','关束与回填'],
    oxide:['升温与稳流','氧化气氛建立','界面氧化生长','吹扫冷却'],
    epi:['反应腔预处理','引入硅源','选择性外延生长','吹扫与降温'],
    poly:['预热与抽气','反应气体分布','沉积多晶硅','清空反应气体'],
    wcvd:['抽气并稳定温度','建立反应气氛','化学气相沉积钨','排气吹扫 · 冷却'],
    film:['抽气与配气','点燃等离子体','介质薄膜沉积','关断等离子体 · 吹扫'],
    release:['预处理与稳压','选择性反应','横向移除目标材料','吹扫 · 干燥'],
    ald:['前驱体 A 吸附','惰性气体吹扫','反应物 B · 表面反应','副产物吹扫'],
    metal:['抽真空 · 引入氩气','点燃靶前等离子体','溅射粒子沉积','关断电源 · 回填'],
    cmp:['抛光垫供液','载片头下降','相对旋转抛光','抬起载片头 · 漂洗'],
    probe:['真空吸附 · 对准测试区','探针接触焊盘',tab?'扫描漏源电压':'扫描栅源电压','偏压归零 · 抬起探针']
  }
  const special={
    stack:['表面预处理','外延 SiGe 牺牲层','交替外延 Si / SiGe','吹扫与降温'],
    salicide:['浸入选择性刻蚀液','移除未反应金属','保留硅化物','漂洗与干燥'],
    side:['抽气与稳流','点燃等离子体','各向异性回刻','检查栅侧墙'],
    inner:['建立反应环境','稳定刻蚀条件','回刻外部介质','检查硅片端面'],
    sti:['腔体抽气','引入刻蚀气体','降低隔离介质高度','检查鳍侧壁'],
    via:['定位接触孔','点燃等离子体','刻蚀至接触区','去胶与预清洁']
  }
  return special[n.mode]||routineNames[n.key]||phases[n.key]||[]
}
function machineCycle(n,p,tab){
  const kind=n.key,air=kind==='air',stock=kind==='stock',data=kind==='probe'?series(p,tab):null
  const phases=processPhases(n,tab,p)
  const seconds=stock?5.6:air?6.4:kind==='probe'?(tab?10:6):kind==='ald'?9.6:phases.length*(kind==='wash'?1.4:1.65)
  const guard=air||stock?0:3.15,length=seconds+guard*2
  const unit=v=>Math.min(1,Math.max(0,v))
  const ease=v=>{const t=unit(v);return t*t*(3-2*t)}
  // Separate short, meaningful actions, including those within a named process phase.
  // These are the boundaries used by playback only. Seeking and video export keep
  // using the original, continuous process time.
  const count=phases.length*(kind==='ald'?3:1)
  const cues=Array.from({length:count+1},(_,i)=>guard+seconds*i/count)
  if(guard)for(const t of [0,.62,1.18,2.34])cues.push(t,length-t)
  if(n.mode==='stack'){
    for(let j=1;j<2*p.sheets;j++)if(j!==p.sheets)cues.push(guard+seconds*(.25+j/(4*p.sheets)))
  }
  if(kind==='probe'&&tab)for(let j=1;j<4;j++)cues.push(guard+seconds*(.5+j/16))
  if(kind==='growth'&&p.spacer)cues.push(guard+seconds*.55)
  if(kind==='strip')cues.push(guard+seconds*.9)
  cues.sort((a,b)=>a-b)
  const samplesPerAction=5
  const maxStep=j=>(cues[j]-cues[j-1])/samplesPerAction
  function nextTime(t,dt,speed){
    const j=cues.findIndex(end=>end>t)
    if(j<1)return length
    const end=cues[j]
    // In a slow frame never skip past an entire door stroke, pulse or sweep.
    // Preserve the selected rate when the renderer can keep up.
    const step=Math.min(dt*speed,maxStep(j))
    const next=t+step
    if(next<=end||j===cues.length-1)return Math.min(next,length)
    return end+Math.min(next-end,maxStep(j+1))
  }
  function timeLeft(t,frameSeconds,speed){
    let remaining=0
    for(let j=1;j<cues.length;j++){
      const left=cues[j]-Math.max(t,cues[j-1])
      if(left>0)remaining+=left*Math.max(1/speed,frameSeconds/maxStep(j))
    }
    return remaining
  }
  function frame(t){
    const time=Math.max(0,Math.min(length,t)),ratio=time/length
    const u=unit((time-guard)/seconds),ald=kind==='ald'
    const cycleNo=ald?Math.min(2,Math.floor(3*u)):0
    const progress=ald?u*3-cycleNo:u,k=Math.min(phases.length-1,Math.floor(progress*phases.length)),local=progress*phases.length-k
    if(stock){
      // The closed case remains on a support while the fork slides under it, lifts
      // clear of the tray and moves towards the operator. No process chamber here.
      const drawer=ease(u*4)-ease((u-.75)*4),reach=ease((u-.25)*4)
      const raise=ease((u-.5)*12),take=ease((u-7/12)*6)
      const sample=state.family==='hemt'&&!p.spacer?'AlGaN / GaN':families[state.family].sample
      return {time,ratio,u,k,local,work:0,power:0,door:0,load:1,lift:raise,head:0,processing:true,
        drawer,reach,take,phase:phases[k],status:sample+' · '+(k===3?'已取片':two(k+1)+' / 04')}
    }
    // In the ALD cutaway each pair of pulses adds one layer. Purges do not add thickness.
    const work=kind==='probe'?unit((u-.5)*4):ald?(cycleNo+(Math.floor((k+1)/2)+(k%2?0:local))/2)/3:u
    const after=length-time
    // Door must be fully open during transfer, then fully closed before the process can start.
    const door=air?0:Math.min(ease(time/.62),ease(after/.62),1-ease((time-2.41)/.64)+ease((time-length+3.05)/.64))
    const lift=air?0:Math.min(ease((time-.63)/.52),ease((after-.63)/.52))
    const load=air?0:Math.min(ease((time-1.18)/1.16),ease((after-1.18)/1.16))
    const head=ease((u-.25)/.19)-ease((u-.75)/.16)
    const power=air?k===1||k===2?1:0:ease((u-.26)/.1)-ease((u-.745)/.115)
    const sweep=Math.min(tab?3:0,Math.floor(work*(tab?4:1)))
    const point=Math.max(0,Math.min(120,Math.round((work*(tab?4:1)-sweep)*120)))
    const processing=time>=guard&&after>=guard
    let phase=phases[k],status=n.tool,reading=''
    if(!processing){
      phase=time<.62?'打开传送口':time<1.18?'升起载片台':time<2.34?'送入晶圆':time<guard?'关闭玻璃舱门':
        after>2.34?'解除联锁 · 开门':after>1.18?'晶圆退出':after>.62?'载片台下降':'关闭传送口'
      status=after<guard?'工艺结束 · 收片':'传送联锁 · 工艺待机'
    }else{
      status=two(k+1)+' / '+two(phases.length)+'　'+(n.part||n.tool)
      if(ald)status=`第 ${cycleNo+1} / 3 个示范周期 · ${k%2?'吹扫':k===0?'A 脉冲':'B 脉冲'}`
      if(air)status=['外门关闭，确认内门已锁','两侧喷口 → 衣物表面','底部格栅回风过滤','内门开启，从前方走出'][k]
      if(data&&k===2){
        const s=scanSpec(state.family,p),sign=s.pmos?-1:1
        const vg=tab?s.gates[sweep]:data[point][0],vd=tab?data[point][0]:s.drain
        status=`${tab?'漏压':'栅压'} ${(sign*data[point][0]).toFixed(3)} V · ${(sign*data[point][sweep+1]).toPrecision(4)} mA`
        reading=`VGS ${concise(sign*vg)} V · VDS ${concise(sign*vd)} V · ${point+1} / 121${tab?'（第 '+(sweep+1)+' 条）':''}`
      }
      if(data&&k===3)status=`已采集 ${tab?484:121} 点`
      if(kind==='deposit'&&k===2)status=valueText(n.part==='栅极'?'gateMetal':'metal',p)+' · 真空蒸镀'
      if(kind==='etch'&&n.mode==='etch'&&k===2)status=`刻蚀深度 ${Math.round(p.depth*local)} / ${p.depth} nm`
      if(kind==='growth'&&k===2){
        const spacer=p.spacer?.2:0
        status=local<spacer?`AlN 间隔层 ${(p.spacer*local/spacer).toFixed(2)} nm`:
          `Al ${p.al}% · 势垒 ${(p.barrier*(local-spacer)/(1-spacer)).toFixed(1)} / ${p.barrier} nm`
      }
      if(n.mode==='stack'&&(k===1||k===2)){
        const j=Math.floor((u-.25)*4*p.sheets)
        phase=j%2?'外延 Si 沟道':'外延 SiGe 牺牲层'
        status=`第 ${Math.floor(j/2)+1} / ${p.sheets} 组 · ${phase}`
      }
      if(kind==='anneal'&&state.family==='hemt'&&k===2)status=`热处理示意 · ${p.temp} °C`
      if(kind==='expose'&&k===2)status=n.part+' · 曝光 '+Math.round(local*100)+'%'
    }
    let wet=''
    if(processing&&!air&&routineNames[kind]){
      wet=/热板|软烘/.test(phase)?'bake':/吹干/.test(phase)?'dry':
        kind==='strip'&&k<3?'dip':/静置/.test(phase)?'dwell':
        /旋转|旋干/.test(phase)||kind==='strip'&&u>=.9?'spin':'dispense'
    }
    const flow=wet==='dispense'?Math.min(ease(local/.13),ease((1-local)/.13),kind==='strip'?ease((.9-u)/.025):1):0
    return {phase,status,reading,lift,load,door,head,work,power,time,sweep,point,u,ratio,wet,flow,
      k,local,processing,outer:ease(u*4),inner:ease((u-.75)*4)}
  }
  return {kind,n,p,tab,length,guard,seconds,phases,station:n.station,data,frame,nextTime,timeLeft}
}
function machineDisplay(g,cycle,f){
  const {data,tab}=cycle
  g.fillStyle='#051a30';g.fillRect(0,0,512,400)
  g.fillStyle='#58e9ca';g.fillRect(0,0,512,61)
  g.font='bold 31px sans-serif';g.fillStyle='#092c40';g.fillText(ui.text(f.phase),17,43,481)
  g.strokeStyle='#25506a';g.lineWidth=2
  for(let x=24;x<488;x+=58)g.strokeRect(x,110,58,146)
  for(let y=110;y<255;y+=29)g.strokeRect(24,y,464,29)
  if(data){
    const max=Math.max(.00001,data[120][1])
    for(let j=0;j<=f.sweep;j++){
      g.strokeStyle=['#50ffd5','#ffc469','#978bff','#ff92c6'][j];g.lineWidth=5;g.beginPath()
      for(let i=0;i<=(j===f.sweep?f.point:120);i++)g.lineTo(24+464*i/120,252-133*data[i][j+1]/max)
      g.stroke()
    }
    g.fillStyle='#d6efff';g.font='24px sans-serif'
    g.fillText(ui.text(tab?'输出特性 · 栅压 '+concise(scanSpec().gates[f.sweep])+' V':'转移特性 · 漏压 '+scanSpec().drain+' V'),27,96)
  }else{
    cycle.phases.forEach((_,j)=>{
      const dx=462/cycle.phases.length
      g.fillStyle=j<f.k?'#40c9b4':'#275979'
      g.fillRect(26+j*dx,150,dx-5,64)
      if(j===f.k){g.fillStyle='#85f2d7';g.fillRect(26+j*dx,150,(dx-5)*f.local,64)}
      g.fillStyle='#061a2c';g.font='bold 24px sans-serif';g.fillText(two(j+1),30+j*dx,191,dx-10)
    })
    g.fillStyle='#a9ebff';g.font='24px sans-serif'
    g.fillText(ui.text(f.processing?'舱门锁定 · 加工中':'联锁保护 · 传送中'),28,94)
  }
  g.font='25px sans-serif';g.fillStyle='#f2fbff';g.fillText(ui.text(f.status),24,313,466)
  g.fillStyle='#235172';g.fillRect(24,344,372,17)
  g.fillStyle='#48ffcc';g.fillRect(24,344,372*f.ratio,17);g.fillText(Math.floor(f.ratio*100)+'%',410,365)
}
function airJets(tool){
  const T=THREE,count=520,pts=new Float32Array(6*count),geo=new T.BufferGeometry()
  const target=shower.stand-shower.inner
  const rims=new T.InstancedMesh(new T.TorusGeometry(.062,.006,6,28),
    new T.MeshBasicMaterial({color:0x6bffeb}),shower.rows.length*shower.banks.length*2)
  const rim=new T.Object3D()
  let index=0
  for(const s of [-1,1])for(const z of shower.banks)for(const y of shower.rows){
    rim.position.set(s*shower.outlet,y,z)
    rim.lookAt(0,y,target);rim.translateZ(.004);rim.updateMatrix()
    rims.setMatrixAt(index++,rim.matrix)
  }
  rims.frustumCulled=false;tool.add(rims)
  geo.setAttribute('position',new T.BufferAttribute(pts,3).setUsage(T.DynamicDrawUsage))
  const material=new T.LineBasicMaterial({color:0xc8faff,transparent:true,opacity:.72,depthWrite:false})
  const spray=new T.LineSegments(geo,material)
  spray.frustumCulled=false;tool.add(spray)
  return {update(f){
    rims.visible=spray.visible=state.power.main&&f.power>0
    if(!spray.visible)return
    rims.material.color.setHex(f.k===1?0x70fff2:0x63adc7)
    const drop=T.MathUtils.smoothstep(f.u,.465,.54),mix=T.MathUtils.lerp
    for(let j=0;j<count;j++){
      const u=(j*.617+f.time*1.37)%1,side=j%2?1:-1
      const bank=shower.banks[(j>>1)%shower.banks.length],height=shower.rows[j%shower.rows.length]
      for(let k=0;k<2;k++){
        const t=Math.max(0,u-k*.074),i=6*j+3*k
        pts[i]=side*mix(shower.outlet*(1-t)+t*(.055+.088*Math.cos(j)),.13+(j%13)*.054+.07*t,drop)
        pts[i+1]=mix(height+.163*t*Math.sin(j)-.24*t*t,.106+(1-t)*height,drop)
        pts[i+2]=mix(bank+t*(target-bank-.26+.131*Math.sin(37*j)),.24+(j%17)*.13,drop)
      }
    }
    geo.attributes.position.needsUpdate=true
  },dispose(){
    tool.remove(spray,rims);geo.dispose();material.dispose()
    rims.dispose();rims.geometry.dispose();rims.material.dispose()
  }}
}
// The operator approaches an assembled, parked machine. Starting the cycle
// binds the current recipe to that exact mechanism, including both glass doors.
function buildMachine(cycle,tool,monitor,wafer,parked){
  const rig=parked||assembleMachine(cycle,tool,monitor,wafer)
  rig.start?.(cycle)
  return rig
}
function assembleMachine(cycle,tool,monitor,wafer){
  const {kind,n}=cycle,T=THREE
  let p=cycle.p
  if(kind==='air')return airJets(tool)
  const materials=new Map(),geometries=new Set(),cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(1,1,1,44)
  function sub(parent,x=0,y=0,z=0){
    const group=new T.Group();group.position.set(x,y,z);parent.add(group);return group
  }
  function mesh(parent,geo,color,x,y,z,w=1,h=1,d=1,basic=false){
    const key=color+'_'+basic
    if(!materials.has(key))materials.set(key,basic?new T.MeshBasicMaterial({color}):new T.MeshPhongMaterial({color,specular:0x617684,shininess:38}))
    const obj=new T.Mesh(geo,materials.get(key))
    obj.position.set(x,y,z);obj.scale.set(w,h,d)
    parent.add(obj);geometries.add(geo)
    return obj
  }
  const box=(parent,c,...a)=>mesh(parent,cube,c,...a)
  const cyl=(parent,c,x,y,z,r,h,basic)=>mesh(parent,drum,c,x,y,z,r,h,r,basic)
  const batches=[]
  function repeat(parent,geometry,color,count,place){
    const key=color+'_false'
    if(!materials.has(key))materials.set(key,new T.MeshPhongMaterial({color,shininess:38}))
    const m=new T.InstancedMesh(geometry,materials.get(key),count)
    const mat=new T.Matrix4()
    for(let i=0;i<count;i++){
      const [x,y,z,w,h,d]=place(i)
      m.setMatrixAt(i,mat.makeScale(w,h,d).setPosition(x,y,z))
    }
    m.frustumCulled=false;parent.add(m);batches.push(m)
  }
  function tube(parent,c,start,end,r){
    const a=new T.Vector3(...start),b=new T.Vector3(...end),center=a.clone().lerp(b,.5)
    const bar=cyl(parent,c,center.x,center.y,center.z,r,a.distanceTo(b))
    bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
    return bar
  }
  function release(root){
    for(const m of batches)m.dispose()
    tool.remove(root);geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())
  }
  if(kind==='stock'){
    const rack=sub(tool,0,1.37,.742),slide=sub(rack),cassette=sub(rack),fork=sub(rack)
    const rails=[]
    for(const s of [-1,1]){
      rails.push(box(rack,0x486684,s*.258,0,0,.036,.044,.51))
      box(slide,0x94b2c9,s*.236,.036,0,.057,.049,.53)
      box(fork,0xb8d3e2,s*.137,0,.023,.052,.026,.55)
    }
    box(slide,0x15304b,0,.007,0,.553,.035,.525)
    box(slide,0x092139,0,-.006,.272,.553,.053,.025)
    const indicator=box(slide,0x4fedda,0,-.006,.288,.454,.016,.009,true)
    box(fork,0x324e6a,0,-.012,.325,.428,.062,.064)
    const arm=box(fork,0x9db8cf,0,-.036,.583,.194,.065,.588)
    const post=cyl(rack,0x859fb7,0,-.108,1.99,.074,.215)
    box(rack,0x39536b,0,-.771,1.99,.282,1.19,.335)
    box(rack,0x142b40,0,-.203,1.99,.316,.081,.378)
    cyl(cassette,0x17639a,0,.024,0,.253,.048)
    cyl(cassette,0x172b42,0,.05,0,.232,.008)
    const face=mesh(cassette,new T.CircleGeometry(.22,72),0xffffff,0,.055,0,1,1,1,true)
    face.rotation.x=-Math.PI/2;face.material.map=wafer
    const cover=cyl(cassette,0x9cdff2,0,.083,0,.249,.068)
    Object.assign(cover.material,{transparent:true,opacity:.23,depthWrite:false})
    mesh(cassette,new T.TorusGeometry(.244,.007,6,64),0xb6dfed,0,.115,0).rotation.x=-Math.PI/2
    box(cassette,0xf1f6fa,0,.028,.25,.171,.034,.012)
    repeat(cassette,cube,0x0f3448,15,j=>[(j-7)*.009,.028,.257,j%3?.003:.007,.023,.003])
    return {root:rack,park(){this.update(cycle.frame(0))},update(f){
      const travel=.62*f.drawer
      slide.position.z=travel
      for(const rail of rails){rail.position.z=travel/2;rail.scale.z=.51+travel}
      face.material.color.setHex(state.power.main?0xffffff:0x51677e)
      indicator.visible=state.power.main
      indicator.scale.x=.454*(.12+.88*f.reach)
      indicator.material.color.setHex(f.reach===1?0x4fedda:0xffbf52)
      cassette.position.set(0,.061+.088*f.lift,(f.u<.5?travel:.62)+.47*f.take)
      fork.position.set(0,.048+.088*f.lift,.62+.76*(1-f.reach)+.47*f.take)
      arm.scale.z=2.085-fork.position.z-.295
      arm.position.z=.295+arm.scale.z/2
      post.scale.y=.142+.088*f.lift;post.position.y=-.162+post.scale.y/2
    },dispose(){release(rack)}}
  }
  const root=sub(tool,-.34,1.76,.745),machine=sub(root,0,0,.542)
  const bright=0xd6e8f8,mid=0x4b6c84,alloy=0x8ca6bc,black=0x0d2336
  const faceDown=kind==='deposit'||kind==='cmp'
  const updates=[]
  box(root,black,0,0,.004,1.94,1.51,.09)
  for(const s of [-1,1]){
    box(root,mid,s*.896,0,.572,.149,1.48,1.092)
    box(root,alloy,s*.896,0,1.131,.139,1.432,.037)
    box(root,black,s*.896,0,1.152,.055,1.325,.012)
    cyl(root,alloy,s*.736,.017,.208,.047,1.33)
    repeat(root,cube,mid,9,j=>[s*.586,-.411+j*.097,.063,.195,.036,.04])
    for(const y of [-.618,.618])cyl(root,bright,s*.896,y,1.167,.02,.026).rotation.x=Math.PI/2
  }
  box(root,mid,0,.686,.574,1.842,.109,1.144)
  box(root,black,0,-.668,.568,1.84,.116,1.098)
  box(root,alloy,0,-.615,1.501,1.39,.105,.841)
  box(root,mid,0,-.628,1.934,1.37,.081,.036)
  for(const s of [-1,1])box(root,black,.41*s,-.549,1.512,.044,.036,.788)
  // The carrier clears the gate plane by its full radius on either side.
  const carrier=sub(root),disk=sub(carrier)
  cyl(carrier,mid,0,-.064,0,.38,.086)
  cyl(carrier,black,0,-.019,0,.303,.018)
  cyl(disk,0xa8bdc9,0,-.005,0,.292,.009)
  const face=mesh(disk,new T.CircleGeometry(.291,80),0xfffefe,0,.001,0,1,1,1,true)
  face.rotation.x=-Math.PI/2;face.material.map=wafer
  box(disk,0x244264,0,.003,.289,.016,.003,.008)
  if(faceDown)carrier.rotation.x=Math.PI
  const stageY=faceDown?(kind==='cmp'?-.127:.313):-.268
  const base=cyl(machine,alloy,0,faceDown?.492:-.5,0,.116,.16)
  const gates=[]
  for(const s of [-1,1]){
    const gate=sub(root)
    for(const y of [-.59,.59])box(gate,alloy,0,y,0,.824,.084,.037)
    box(gate,mid,s*.379,0,0,.058,1.12,.036)
    // Thin seal at the meeting edges. Keep the opaque frame and reflections outboard.
    box(gate,mid,-s*.404,0,.009,.008,1.12,.011)
    box(gate,bright,s*.322,-.041,.061,.026,.286,.076)
    const pane=box(gate,0x7bcce5,-s*.026,0,0,.753,1.11,.015)
    Object.assign(pane.material,{transparent:true,opacity:.085,depthWrite:false,shininess:96})
    for(const x of [.226,.165]){
      const streak=box(gate,0xd0f5ff,s*x,.039,.015,x>.21?.041:.012,.966,.002,true)
      streak.rotation.z=-.146
      Object.assign(streak.material,{transparent:true,opacity:.12,depthWrite:false})
    }
    const seal=box(gate,0x24ffd6,0,.585,.024,.49,.018,.009,true)
    gates.push({s,gate,seal})
  }
  const lamp=new T.PointLight(0x62eaff,0,1.96,2)
  lamp.position.set(0,.09,.623);root.add(lamp)
  // Short, directional traces keep the direction of a stream legible at low resolutions.
  function particles(color,fn,{size=.014,count=116,tail=.095,rate=1.28}={}){
    const points=new Float32Array(count*3),g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage))
    const mat=new T.PointsMaterial({color,size,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
    const cloud=new T.Points(g,mat)
    cloud.frustumCulled=false;machine.add(cloud);geometries.add(g);materials.set('cloud'+updates.length,mat)
    const lines=new T.BufferGeometry(),segments=new Float32Array(count*6)
    lines.setAttribute('position',new T.BufferAttribute(segments,3).setUsage(T.DynamicDrawUsage))
    const stroke=new T.LineBasicMaterial({color,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
    const traces=new T.LineSegments(lines,stroke)
    traces.frustumCulled=false;machine.add(traces);geometries.add(lines);materials.set('trace'+updates.length,stroke)
    updates.push(f=>{
      const power=fn(f,-1,null,0,0,0,mat.color)
      traces.visible=cloud.visible=f.processing&&power>.005
      if(!cloud.visible)return
      mat.opacity=power;stroke.color.copy(mat.color);stroke.opacity=power*.51
      for(let j=0;j<count;j++){
        const v=((j*j*.17321+j*.432)+f.time*rate)%1,a=j*2.39996,r=.284*Math.sqrt((j+.5)/count)
        fn(f,j,points,Math.max(0,v-tail),a,r)
        for(let k=0;k<3;k++)segments[6*j+k]=points[3*j+k]
        fn(f,j,points,v,a,r)
        for(let k=0;k<3;k++)segments[6*j+k+3]=points[3*j+k]
      }
      g.attributes.position.needsUpdate=lines.attributes.position.needsUpdate=true
    })
  }
  if(['fine','deposit','implant','metal'].includes(kind)){
    // Evacuate through the side ports, then backfill only after the beam is off.
    particles(0x7bd6ff,(f,j,q,v,a,r)=>{
      if(j===-1)return f.k===0?.66*(1-f.local):f.k===3&&f.power===0?.55*f.local:0
      const t=f.k===0?v:1-v
      q[j*3]=(j%2?1:-1)*(.24+r*.43+t*.38)
      q[j*3+1]=.28*Math.sin(a);q[j*3+2]=.26*(1-t)*Math.cos(a)-.397*t
    },{count:86,tail:.13,rate:.89})
  }
  if(kind==='deposit'){
    // Upward thermal flux. The deflected electron beam strikes the source, never the wafer.
    cyl(machine,mid,0,-.511,0,.172,.187)
    const pool=cyl(machine,0xffab50,0,-.413,0,.118,.016,true)
    const shutter=box(machine,alloy,0,-.225,0,.667,.029,.674)
    cyl(machine,alloy,.442,-.468,0,.081,.191)
    const arc=new T.CatmullRomCurve3([[.442,-.377,0],[.367,-.288,0],[.145,-.283,0],[0,-.401,0]].map(a=>new T.Vector3(...a)))
    const electron=mesh(machine,new T.TubeGeometry(arc,24,.008,6),0x7ff9ff,0,0,0,1,1,1,true)
    particles(0xffca5f,(f,j,q,v,a,r)=>{
      if(j===-1)return f.k===2?1:0
      q[3*j]=r*Math.sin(a)*v;q[3*j+1]=-.406+v*.712;q[3*j+2]=r*Math.cos(a)*v
    },{size:.016,tail:.07})
    updates.push(f=>{
      const open=Math.min(1,Math.max(0,(f.u-.45)*20),Math.max(0,(.8-f.u)*20))
      shutter.position.x=-.72*open
      electron.visible=f.power>.02
      pool.material.color.setHex(0xffb751).multiplyScalar(.13+f.power*1.72)
      disk.rotation.y=f.work*8;lamp.color.setHex(0xff9240)
    })
  }else if(kind==='cmp'){
    const pad=cyl(machine,0x839eb6,0,-.232,0,.479,.172)
    const track=box(machine,0x486388,0,-.141,0,.873,.005,.028)
    const jet=cyl(machine,0x97f3ea,.388,.012,0,.008,.312,true)
    tube(machine,alloy,[.642,.289,0],[.388,.289,0],.034)
    tube(machine,mid,[.388,.289,0],[.388,.17,0],.022)
    particles(0xbdfdff,(f,j,q,v,a,r)=>{
      if(j===-1)return .84
      const angle=-v*1.93
      const dist=.388+r*v*.19
      q[3*j]=dist*Math.cos(angle);q[3*j+1]=-.137+.003*Math.sin(a);q[3*j+2]=dist*Math.sin(angle)
    },{count:46,tail:.047,rate:1.76})
    updates.push(f=>{
      jet.visible=f.processing
      pad.rotation.y=track.rotation.y=f.work*27
      carrier.position.x=.065*Math.sin(f.work*14)*f.head
      carrier.position.y+=(.216*(1-f.head)-.016*f.head)*f.load
      disk.rotation.y=-f.work*22
    })
  }else if(kind==='probe'){
    const head=sub(machine)
    const levels=[]
    cyl(machine,alloy,0,.429,0,.157,.36)
    cyl(machine,mid,0,.193,0,.106,.15)
    cyl(machine,black,0,.104,0,.081,.043)
    cyl(machine,0x72eaff,0,.079,0,.064,.012,true)
    for(const s of [-1,0,1]){
      const x=s*.48,z=s?.056:-.392,tx=s*.012,tz=s?0:-.011
      box(head,mid,x,.008,z,.142,.143,.158)
      if(s){
        box(head,black,x,.009,z+.081,.124,.101,.012)
        for(const y of [-.013,.031]){
          levels.push(box(head,y<0?0x42efcd:0xffce67,x,y,z+.089,.104,.029,.004,true))
        }
      }
      cyl(head,bright,x,.131,z,.043,.129)
      tube(head,alloy,[x,-.052,z],[s*.136,-.20,s?.034:-.101],.017)
      tube(head,0xffbf4b,[s*.136,-.20,s?.034:-.101],[tx,stageY+.004,tz],.0048)
    }
    updates.push(f=>{
      // Align the chuck before contact. During a voltage sweep the tips stay on the
      // pads and the two indicators follow the bias sweep and sample number.
      carrier.position.x=f.processing&&f.k===0?.06*Math.sin(f.local*2*Math.PI)*(1-f.local):0
      head.position.y=.144*(1-f.head)
      const active=f.processing&&f.k===2
      for(let j=0;j<levels.length;j++){
        const bar=levels[j],value=j%2?f.point/120:cycle.tab?(f.sweep+1)/4:1
        bar.visible=active
        bar.scale.x=.104*Math.max(.015,value)
        bar.position.x=(j<2?-.48:.48)-.052+bar.scale.x/2
      }
      lamp.intensity=f.head*(active?.40+.56*f.point/120:.32)
    })
  }else if(kind==='anneal'){
    const bars=[]
    for(const s of [-1,1])for(let j=-3;j<=3;j++){
      const y=s===1?.291:-.456
      const b=cyl(machine,0xff893a,0,y,j*.102,.029,.897,true)
      b.rotation.z=Math.PI/2;bars.push(b)
      for(const side of [-1,1])box(machine,mid,side*.48,y,j*.102,.075,.091,.071)
    }
    box(machine,alloy,0,.404,0,1.098,.082,.827)
    // Side-to-side nitrogen flow continues while the lamp bank holds steady.
    for(const s of [-1,1]){
      box(machine,alloy,s*.59,-.045,0,.094,.158,.732)
      repeat(machine,cube,black,8,j=>[s*.541,-.045,(j-3.5)*.084,.009,.078,.054])
    }
    particles(0x8bdcff,(f,j,q,v,a,r,color)=>{
      if(j===-1){
        color.setRGB(.27+.67*f.power,.83,1-.53*f.power)
        return .46
      }
      q[j*3]=1.074*(v-.5)
      q[j*3+1]=-.045+.036*Math.sin(a)+Math.sin(Math.PI*v)*(.092*Math.cos(a)+.033*f.power)
      q[j*3+2]=(j%8-3.5)*.084+r*Math.sin(v*Math.PI)*.09
    },{count:70,rate:.78,tail:.075})
    updates.push(f=>{
      lamp.position.y=.104;lamp.intensity=f.power*1.64;lamp.color.setHex(0xff6721)
      bars[0].material.color.setHex(0xff8a39).multiplyScalar(.13+f.power*2.32)
      face.material.color.setRGB(1,1-.66*f.power,1-.94*f.power)
    })
  }else if(routineNames[kind]){
    // Immersion strip, spinning wet module, N2 knife and separate hotplate are distinct operations.
    const basin=sub(machine),tubeHead=sub(machine),bake=sub(machine),airKnife=sub(machine)
    const bowl=mesh(basin,new T.CylinderGeometry(.454,.396,.201,56,1,true),mid,0,-.301,0)
    bowl.material.side=T.DoubleSide
    cyl(basin,black,0,-.41,0,.41,.038)
    const liquid=cyl(basin,0x53cced,0,-.29,0,.427,.14)
    Object.assign(liquid.material,{transparent:true,opacity:.45,depthWrite:false})
    box(tubeHead,mid,.268,.326,0,.66,.092,.087)
    cyl(tubeHead,bright,0,.233,0,.047,.156)
    cyl(tubeHead,alloy,0,.126,0,.019,.054)
    const jet=cyl(tubeHead,0x7ad6ff,0,-.084,0,.009,.366,true)
    const heater=cyl(bake,0xff8855,0,stageY-.143,0,.43,.067,true)
    cyl(bake,alloy,0,stageY-.231,0,.456,.11)
    tube(airKnife,alloy,[-.542,.277,.014],[-.278,-.002,.014],.043)
    tube(airKnife,mid,[-.278,-.002,.014],[-.234,-.046,.014],.024)
    const film=cyl(disk,0x9e76fc,0,.003,0,.289,.004,true)
    Object.assign(film.material,{transparent:true,opacity:.45,depthWrite:false})
    const ripple=mesh(basin,new T.TorusGeometry(1,.012,6,60),0xa4eeff,0,-.216,0,1,1,1,true)
    ripple.rotation.x=-Math.PI/2
    Object.assign(ripple.material,{transparent:true,depthWrite:false})
    particles(0xc8fbff,(f,j,q,v,a,r)=>{
      if(j===-1)return f.wet==='dry'?.75:f.wet==='bake'?.43:f.wet==='dip'?.57:0
      if(f.wet==='bake'){
        q[3*j]=r*Math.sin(a)+.017*Math.sin(v*6+a)
        q[3*j+1]=stageY+.014+.21*v;q[3*j+2]=r*Math.cos(a)
      }else if(f.wet==='dip'){
        const radius=.31+.088*v
        q[3*j]=radius*Math.sin(a+v);q[3*j+1]=-.31+.087*v;q[3*j+2]=radius*Math.cos(a+v)
      }else{
        q[3*j]=-.216+v*(.235+r);q[3*j+1]=-.055-.202*v;q[3*j+2]=v*Math.sin(a)*.101
      }
    },{count:68,tail:.155,rate:1.17})
    updates.push(f=>{
      const hot=f.wet==='bake',dip=f.wet==='dip',dwell=f.wet==='dwell'
      const raised=kind==='strip'&&f.u<.8?Math.max(0,1-f.u*8,1-Math.abs(f.u-.75)*20):f.door
      carrier.position.y+=.196*f.lift*raised
      basin.visible=!hot;bake.visible=hot;liquid.visible=dip
      const heat=Math.sin(Math.PI*f.local)
      heater.material.color.setRGB(.52+.48*heat,.098+.23*heat,.053)
      ripple.visible=dip||dwell||f.flow>.05&&!f.phase.includes('滴胶')
      const wave=(f.time*1.43)%1
      ripple.scale.setScalar((dip?.397:.277)*(.08+wave*.92))
      ripple.position.y=dip?-.216:stageY+.012
      ripple.material.opacity=.84*(1-wave)
      tubeHead.visible=f.wet==='dispense'
      airKnife.visible=f.wet==='dry'
      jet.visible=f.flow>0
      jet.scale.y=(.366-.196*raised)*f.flow;jet.position.y=.099-jet.scale.y*.5
      jet.material.color.setHex(f.phase.includes('滴胶')?0xbf8dff:0x6feaff)
      tubeHead.position.x=/滴胶|显影/.test(f.phase)?0:.14*Math.sin(f.local*5)
      disk.rotation.y=f.wet==='spin'?f.time*11.3:!hot&&!dip&&!dwell&&!/滴胶/.test(f.phase)&&f.processing?f.time*2:0
      film.visible=kind==='wash'&&f.k>=5||kind==='develop'||kind==='strip'&&n.mode!=='salicide'
      const r=kind==='wash'&&f.k===5?.15* Math.max(.005,f.local):kind==='wash'&&f.k===6?.15+.85*f.local:1
      film.scale.set(.289*r,.004,.289*r)
      film.material.opacity=kind==='wash'?.44:Math.max(0,.48*(1-f.work))
      lamp.color.setHex(hot?0xff8844:0x74ddff);lamp.intensity=hot?.28+.79*heat:.14
    })
  }else if(['expose','fine','implant'].includes(kind)){
    const optical=kind==='expose',mask=sub(machine)
    const column=cyl(machine,mid,0,.413,0,optical?.279:.141,.385)
    const lens=cyl(machine,alloy,0,.201,0,optical?.317:.173,.076)
    const beam=cyl(machine,0x9287ff,0,-.054,0,optical?.283:.012,.422,true)
    Object.assign(beam.material,{transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending})
    if(optical){
      const quartz=box(mask,0x8ceaff,0,0,0,.689,.012,.693)
      Object.assign(quartz.material,{transparent:true,opacity:.35,depthWrite:false})
      for(const s of [-1,1]){
        box(mask,bright,s*.372,0,0,.037,.048,.765);box(mask,mid,0,0,s*.364,.755,.035,.037)
      }
      repeat(mask,cube,black,81,i=>[(i%9-4)*.063,-.009,(Math.floor(i/9)-4)*.063,.03,.005,.042])
      // Parallel UV paths illustrate illumination through the mask, never a scanning spot.
      particles(0xdabaff,(f,j,q,v,a,r)=>{
        if(j===-1)return f.k===2?.95:0
        q[3*j]=r*.98*Math.sin(a);q[3*j+1]=.161-.405*v;q[3*j+2]=r*.98*Math.cos(a)
      },{count:66,tail:.23,rate:1.12,size:.016})
    }
    const origin=new T.Vector3(0,.161,0),end=new T.Vector3(),axis=new T.Vector3(0,1,0)
    updates.push(f=>{
      mask.position.y=-.049-.199*f.head
      mask.position.x=(1-f.head)*.27+(n.part==='源漏'?p.offset:n.part==='栅极'?p.gateOffset:0)*.012
      const implant=kind==='implant',active=f.processing&&f.k===2
      beam.visible=active
      if(optical){
        mask.position.z=f.processing&&f.k===0?.082*(1-f.local)*Math.sin(f.local*Math.PI*2):0
      }else if(!implant){
        const focus=f.processing&&f.k<2?.088*Math.sin(Math.PI*f.u*2):0
        column.position.y=.413-focus;lens.position.y=.201-focus
        carrier.position.x=f.processing&&f.k===1?.048*Math.sin(f.local*2*Math.PI):0
      }
      if(implant)carrier.rotation.z=.13*f.head
      if(!optical){
        // Keep the beam anchored at the final lens and the hit point on the tilted disk.
        const z=.279*(2*f.local-1)
        const x=Math.sqrt(Math.max(0,.28**2-z*z))*Math.sin(47*f.time)
        end.set(x,stageY+.004+x*Math.tan(carrier.rotation.z),z)
        beam.position.lerpVectors(origin,end,.5)
        beam.scale.y=origin.distanceTo(end)
        beam.quaternion.setFromUnitVectors(axis,end.sub(origin).normalize())
        beam.material.color.setHex(implant?0x6ef6e5:0xe6acff)
      }
      lamp.intensity=beam.visible?.68:0;lamp.color.setHex(implant?0x6ef6e5:0x7069ff)
    })
  }else{
    const plasma=['etch','metal','film'].includes(kind)
    const grow=['growth','epi','poly','wcvd','oxide'].includes(kind)
    cyl(machine,mid,0,.423,0,.343,.336)
    cyl(machine,alloy,0,.238,0,.39,.067)
    if(kind==='metal')cyl(machine,0x7b94ae,0,.181,0,.317,.058)
    else repeat(machine,drum,black,31,j=>{
      const a=j*2.4,r=.31*Math.sqrt(j/31)
      return [r*Math.cos(a),.199,r*Math.sin(a),.015,.014,.015]
    })
    if(kind==='etch')for(let i=0;i<4;i++){
      const coil=mesh(machine,new T.TorusGeometry(.403,.014,7,40),0xb6814b,0,.31+i*.072,0)
      coil.rotation.x=-Math.PI/2
    }
    const glow=cyl(machine,0x9772ff,0,kind==='metal'?.113:-.015,0,.342,kind==='metal'?.079:.338,true)
    Object.assign(glow.material,{transparent:true,opacity:.23,depthWrite:false,blending:T.AdditiveBlending})
    const gas=cyl(machine,0x61bffe,0,-.042,0,.361,.412,true)
    Object.assign(gas.material,{transparent:true,opacity:.11,depthWrite:false})
    particles(0x68f2ff,(f,j,q,v,a,r,color)=>{
      const ald=kind==='ald',sputter=kind==='metal'
      const purge=ald?f.k%2:f.k===0||f.k===3
      if(j===-1){
        if(sputter&&f.k!==2)return 0
        const alternate=ald&&f.k===2||n.mode==='stack'&&Math.floor((f.u-.25)*4*p.sheets)%2===1
        color.setHex(purge?0xa5eaff:sputter||alternate?0xffbc54:plasma?0xd2bbff:0x68f2ff)
        return purge?.60:ald?.92:.60+f.power*.36
      }
      const outgoing=kind==='release'&&j%2||purge
      const radius=outgoing?r+(.61-r)*v:r
      q[j*3]=radius*Math.sin(a)
      q[j*3+1]=outgoing?-.235+.15*v:(sputter?.148:.19)*(1-v)-.262*v
      q[j*3+2]=radius*Math.cos(a)*(outgoing?.83:1)
    },{size:.016,tail:.135,rate:1.13})
    updates.push(f=>{
      glow.visible=plasma&&f.power>.01
      glow.material.opacity=(.23+.034*Math.sin(f.time*6))*f.power
      gas.visible=!plasma&&f.processing;gas.material.opacity=kind==='ald'?(f.k%2?.1*(1-f.local):.16*f.local):.09*f.power
      gas.material.color.setHex(kind==='ald'&&(f.k===2||f.k===3)?0xf99234:0x61bffe)
      if(grow)disk.rotation.y=f.work*12
      lamp.color.setHex(plasma?0x9865ff:0x55ddff)
      face.material.color.setRGB(.59+f.work*.4,.75+.17*f.work,1)
    })
  }
  const display=document.createElement('canvas');display.width=512;display.height=400
  const map=new T.CanvasTexture(display),original=monitor.material.map
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
  let last=-1,powerCut=false
  return {root,carrier,gates,
  start(next){
    cycle=next;p=next.p;last=-1
    monitor.material.map=map
    lamp.visible=true;disk.visible=true
  },
  park(loaded=false){
    monitor.material.map=original
    this.update(cycle.frame(0))
    lamp.visible=false
    disk.visible=loaded
  },
  update(f){
    if(state.power.main&&powerCut)root.traverse(o=>{
      if(o.userData.restoreSupply){o.visible=true;delete o.userData.restoreSupply}
    })
    powerCut=!state.power.main
    for(const {s,gate,seal} of gates){
      gate.position.set(s*(.408+f.door*.827),0,1.104)
      seal.material.color.setHex(f.processing?0x21e9ca:0xffb045)
    }
    carrier.position.set(0,-.406+(stageY+.406)*f.lift,1.563-1.021*f.load)
    lamp.intensity=f.power*.72
    face.material.color.setHex(0xfffefe)
    for(const update of updates)update(f)
    if(!state.power.main){
      lamp.intensity=0
      face.material.color.setHex(0x51677e)
      root.traverse(o=>{
        if(o.material?.isMeshBasicMaterial&&!o.material.map||o.isLine||o.isPoints||o.material?.blending===T.AdditiveBlending){
          if(o.visible){o.userData.restoreSupply=true;o.visible=false}
        }
      })
    }
    const support=faceDown?.612:-.582,end=carrier.position.y+(faceDown?.104:-.104)
    base.visible=f.load>.97
    base.position.set(carrier.position.x,(support+end)*.5,0);base.scale.y=Math.max(.001,Math.abs(support-end))
    if(monitor.material.map===map&&(Math.abs(f.time-last)>.085||f.ratio===1)){
      machineDisplay(display.getContext('2d'),cycle,f);map.needsUpdate=true;last=f.time
    }
  },dispose(){
    release(root);monitor.material.map=original;map.dispose()
  }}
}
function schematic(cycle,f){
  const g=$('#schematic').getContext('2d'),x=360
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  rect('#081e34',0,0,720,460)
  if(cycle.kind==='stock'){
    const tray=184+210*f.drawer
    const box=(f.u<.5?tray:394)+154*f.take,base=263-47*f.lift
    const fork=394+216*(1-f.reach)+154*f.take
    rect('#52748f',32,47,35,333)
    for(const y of [70,334])rect('#a4c2d4',67,y,253,17)
    rect('#506d8b',75,299,tray+33,24)
    rect('#83a9c3',tray-111,278,222,29)
    rect('#344e67',tray-111,288,222,13)
    rect(f.reach===1?'#56e9c6':'#ffbf52',tray-108,291,24+192*f.reach,7)
    rect('#bbd3e4',fork-89,base+2,780-fork,10)
    rect('#2375a6',box-99,base-24,198,24)
    rect('#b2e1ff',box-89,base-29,178,5)
    rect('#9defff45',box-99,base-74,198,50)
    rect('#83c6e6',box-99,base-74,198,6)
    rect('#ffffff',box-36,base-21,72,17)
    for(let j=0;j<13;j++)rect('#1a3d60',box-31+j*5,base-20,j%3?2:4,15)
    g.fillStyle='#defaff';g.textAlign='center';g.font='bold 24px sans-serif'
    g.fillText(ui.text(f.phase),x,421)
    return
  }
  for(const s of [-1,1]){
    rect('#709ab3',x+s*292-12,23,24,405)
    if(cycle.kind==='air'){
      for(let i=0;i<shower.rows.length;i++){
        for(const [j] of shower.banks.entries()){
          const cx=x+s*(276-j*37),cy=72+i*72
          for(const [r,color] of [[15,'#9cbdca'],[11,'#41617a'],[8,'#56e5d0'],[6,'#072638']]){
            g.fillStyle=color;g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.fill()
          }
        }
        if(f.k===1)for(let j=0;j<6;j++)rect('#bbf7ff',x+s*196*(1-(f.time*1.3+j/6)%1),70+i*72,s*22,4)
        if(f.k===2)for(let j=0;j<5;j++)rect('#bbf7ff',x+s*(26+i*38),48+((f.time*1.1+j/5+i*.131)%1)*336,5,22)
      }
      for(let i=0;i<13;i++)rect('#729bb9',x+s*21*i,408,s*14,15)
      rect('#91c9e623',x+s*189*f.inner,45,189*s,343)
      rect('#6990a6',x+s*189*f.inner,45,4*s,343)
      rect(f.inner>.96?'#4edee2':'#ffbc5a',x+s*(18+189*f.inner),45,s*125,8)
    }
  }
  if(cycle.kind==='air'){g.fillStyle='#dbf3ff';g.font='bold 29px sans-serif';g.textAlign='center';g.fillText(ui.text(f.phase),x,230);return}
  const line=(color,width,x1,y1,x2,y2)=>{
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()
  }
  const k=cycle.kind,open=f.door>.97,up=k==='deposit'||k==='cmp'
  const waferX=x-177*(1-f.load),target=k==='deposit'?127:k==='cmp'?209+f.head*57:284
  const dip=k==='strip'&&f.u<.8?Math.max(0,1-f.u*8,1-Math.abs(f.u-.75)*20):0
  const surface=target+(1-f.lift)*(362-target)-74*dip*f.lift
  // Carrier and load gate are actuated independently of the process head.
  g.save()
  g.translate(waferX,surface)
  if(k==='implant')g.rotate(-.109*f.head)
  rect('#68849d',-144,up?-29:0,288,29)
  rect('#244862',-133,up?-13:0,266,12)
  rect('#94e0ff',-129,up?0:-7,258,7)
  rect('#d2eeff',-121,up?4:-7,242,2)
  g.restore()
  if(!open&&f.load===1){
    if(up)rect('#6789a4',x-32,48,64,surface-77)
    else rect('#6789a4',x-32,surface+29,64,365-surface)
  }
  if(k==='deposit'){
    rect('#53768e',x-66,330,132,48)
    rect('#ff9948',x-44,329,88,7)
    const shutter=Math.min(1,Math.max(0,(f.u-.45)*20),Math.max(0,(.8-f.u)*20))
    rect('#9db3c8',x-120-211*shutter,216,240,13)
    if(f.power>.04){
      g.strokeStyle='#8aedfc';g.lineWidth=4
      g.beginPath();g.moveTo(548,349);g.quadraticCurveTo(495,204,x,328);g.stroke()
    }
    if(f.processing&&f.k===2)for(let j=0;j<80;j++){
      const v=(f.time*1.4+j*.413)%1
      rect('#ffe18b',x+(j*81%260-130)*v,324-v*187,4,5)
    }
  }else if(k==='probe'){
    rect('#82a5c4',x-62,61,124,74)
    rect('#4b6684',x-41,135,82,42)
    for(const s of [-1,0,1]){
      const from=x+212*s,y=151-53*(1-f.head),to=x+s*24,tip=surface-7-53*(1-f.head)
      rect('#62819d',from-22,y-16,44,33)
      line('#bed4e4',9,from,y,(to+from)/2,(tip+y)/2)
      line('#ffcf64',4,(to+from)/2,(tip+y)/2,to,tip)
      if(s&&f.processing&&f.k===2){
        rect('#0e314d',from-28,y-49,56,28)
        rect('#ffd061',from-24,y-45,48*f.point/120,7)
        rect('#4ffede',from-24,y-33,48*(cycle.tab?(f.sweep+1)/4:1),7)
      }
    }
  }else if(k==='anneal'){
    for(const row of [121,352])for(let j=-4;j<=4;j++){
      rect('#648196',x+j*47-18,row-8,36,26)
      rect(f.power>.08?'#ffa55a':'#ad795e',x+j*47-13,row-2,26,15)
    }
    g.globalAlpha=f.power*.3
    rect('#ff913a',x-184,141,368,203)
    g.globalAlpha=1
    if(f.processing)for(let j=0;j<41;j++){
      const v=(j*.347+.79*f.time)%1
      rect(f.power>.4?'#ffdda0':'#99dbef',x-202+v*386,156+j%9*12,17,3)
    }
  }else if(k==='cmp'){
    rect('#49819e',x-218,273,436,55)
    for(let j=-4;j<4;j++)rect('#92bcce',x+49*j+(f.time*58%49),273,19,9)
    rect('#80a2b9',528,91,62,18)
    rect('#6f9ab3',528,93,18,63)
    if(f.processing)line('#94e2ee',6,537,155,537,271)
  }else if(routineNames[k]){
    if(f.wet==='bake'){
      rect(`rgb(255 ${86+88*Math.sin(f.local*Math.PI)} 78)`,x-155,311,310,22)
      rect('#617e99',x-168,333,336,33)
      for(let j=0;j<31;j++){
        const v=(f.time*.82+j*.317)%1
        rect('#ffca8db5',x-122+j*8+6*Math.sin(v*6+j),268-v*93,3,10)
      }
    }else if(f.wet==='dip'){
      rect('#4ebac858',x-204,228,408,122)
      for(const s of [-1,1])rect('#85abc1',x+s*210-6,197,12,162)
      rect('#85abc1',x-216,350,432,10)
      for(const s of [-1,1])for(let j=0;j<16;j++){
        const v=(f.time*1.27+j*.237)%1
        rect('#83f3ff',x+s*(152+j%5*10),333-102*v,5,5)
      }
    }else if(f.wet==='dry'){
      line('#80abc7',24,145,106,218,178)
      for(let i=0;i<24;i++){
        const u=(i*.38+f.time*2.23)%1
        rect('#cff3ff',226+u*(113+i*4),186+u*84,9,3)
      }
    }else if(f.wet==='dispense'){
      const centered=/滴胶|显影/.test(f.phase),nozzle=x+(centered?0:73*Math.sin(f.local*5))
      rect('#6494b8',nozzle-18,66,212,25)
      rect('#9bbdd2',nozzle-12,88,24,57)
      rect('#698ba6',nozzle-6,145,12,24)
      rect(f.phase.includes('滴胶')?'#bb88fe':'#6cddef',nozzle-3,169,6,(surface-176)*f.flow)
    }else if(f.wet==='spin'){
      for(let j=0;j<7;j++)rect('#aecfff',x-134+(j*39+f.time*161)%256,299,16,7)
    }else if(f.wet==='dwell'){
      const spread=74+53*f.local
      rect('#91cfec',x-spread,268,spread*2,8)
    }
    if(k==='wash'&&f.processing&&f.k>=5){
      const r=f.k===5?f.local*24:f.k===6?24+f.local*100:124
      rect('#bd91ff',x-r,271,r*2,6)
    }
  }else if(['implant','fine','expose'].includes(k)){
    rect('#698aa5',x-84,54,168,66)
    rect('#98b9cc',x-54,120,108,42)
    if(k==='expose'){
      const mask=186+83*f.head
      rect('#75bccc',x-150,mask,300,6)
      for(let j=-4;j<=4;j++)rect('#132e4a',x+28*j-8,mask-4,16,8)
      if(f.processing&&f.k===2){
        rect('#a979ff77',x-132,163,264,111)
        for(let j=-4;j<=4;j++)for(let i=0;i<3;i++){
          const v=(f.time*1.12+i/3+j*j*.411)%1
          rect('#e6caff',x+28*j-2,163+v*90,4,12)
        }
      }
    }else if(f.processing&&f.k===2){
      const dx=121*Math.sin(f.time*17)
      line(k==='implant'?'#6dedd8':'#ddb3ff',4,x,162,x+dx,surface-7-(k==='implant'?dx*.109:0))
    }
  }else{
    rect('#7599b0',x-158,67,316,51)
    rect('#92b2c5',x-189,118,378,17)
    const plasma=['etch','metal','film'].includes(k)
    if(k==='metal')rect('#a2bed0',x-150,135,300,12)
    if(k==='etch')for(let j=0;j<3;j++)rect('#d99557',x-173,65+j*19,346,7)
    if(plasma&&f.power>.01)rect('#9065ed63',x-161,147,322,k==='metal'?29:98)
    if(f.processing){
      const purge=k==='ald'?f.k%2:f.k===0||f.k===3
      const alt=k==='ald'&&f.k===2||cycle.n.mode==='stack'&&Math.floor((f.u-.25)*4*cycle.p.sheets)%2===1
      for(let j=0;j<58;j++){
        const v=(j*.397+f.time*1.18)%1
        const color=k==='metal'||alt?'#ffcc72':plasma?'#cbafff':'#8ddbe8'
        if(purge||k==='release'&&j%2)rect('#a9e6ff',x+(j%2?1:-1)*(10+194*v),245+j%5*6-41*v,9,3)
        else if(k!=='metal'||f.k===2)rect(color,x+(j*91%247-124),150+v*114,3,11)
      }
    }
  }
  g.globalAlpha=1
  for(const s of [-1,1]){
    const edge=x+s*247*f.door
    rect('#8dcae629',edge,42,246*s,355)
    rect('#8aaac6',edge,42,3*s,355)
    rect(f.processing?'#46efd6':'#ffc15e',edge+52*s,42,149*s,7)
  }
  g.fillStyle='#d4ebfa';g.font='600 22px "Microsoft YaHei",sans-serif';g.textAlign='center'
  g.fillText(ui.text(f.processing?'舱门闭锁 · '+f.phase:f.phase),360,434,584)
}
