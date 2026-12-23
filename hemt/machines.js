// One timeline drives the load port, view glass, process hardware, microscope and probe data.
function processPhases(n,tab=0,p=state.p){
  const phases={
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
  const kind=n.key,air=kind==='air',data=kind==='probe'?series(p,tab):null
  const phases=processPhases(n,tab,p)
  const seconds=air?6.4:kind==='probe'?(tab?10:6):kind==='ald'?9.6:phases.length*(kind==='wash'?1.4:1.65)
  const guard=air?0:3.15,length=seconds+guard*2
  const unit=v=>Math.min(1,Math.max(0,v))
  const ease=v=>{const t=unit(v);return t*t*(3-2*t)}
  function frame(t){
    const time=Math.max(0,Math.min(length,t)),ratio=time/length
    const u=unit((time-guard)/seconds),ald=kind==='ald'
    const cycleNo=ald?Math.min(2,Math.floor(3*u)):0
    const progress=ald?u*3-cycleNo:u,k=Math.min(phases.length-1,Math.floor(progress*phases.length)),local=progress*phases.length-k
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
    return {phase,status,reading,lift,load,door,head,work,power,time,sweep,point,u,ratio,
      k,local,processing,outer:ease(u*4),inner:ease((u-.75)*4)}
  }
  return {kind,n,p,tab,length,phases,station:n.station,data,frame}
}
function machineDisplay(g,cycle,f){
  const {data,tab}=cycle
  g.fillStyle='#051a30';g.fillRect(0,0,512,400)
  g.fillStyle='#58e9ca';g.fillRect(0,0,512,61)
  g.font='bold 31px sans-serif';g.fillStyle='#092c40';g.fillText(f.phase,17,43,481)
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
    g.fillText(tab?'输出特性 · 栅压 '+concise(scanSpec().gates[f.sweep])+' V':'转移特性 · 漏压 '+scanSpec().drain+' V',27,96)
  }else{
    cycle.phases.forEach((_,j)=>{
      const dx=462/cycle.phases.length
      g.fillStyle=j<f.k?'#40c9b4':'#275979'
      g.fillRect(26+j*dx,150,dx-5,64)
      if(j===f.k){g.fillStyle='#85f2d7';g.fillRect(26+j*dx,150,(dx-5)*f.local,64)}
      g.fillStyle='#061a2c';g.font='bold 24px sans-serif';g.fillText(two(j+1),30+j*dx,191,dx-10)
    })
    g.fillStyle='#a9ebff';g.font='24px sans-serif'
    g.fillText(f.processing?'舱门锁定 · 加工中':'联锁保护 · 传送中',28,94)
  }
  g.font='25px sans-serif';g.fillStyle='#f2fbff';g.fillText(f.status,24,313,466)
  g.fillStyle='#235172';g.fillRect(24,344,372,17)
  g.fillStyle='#48ffcc';g.fillRect(24,344,372*f.ratio,17);g.fillText(Math.floor(f.ratio*100)+'%',410,365)
}
function airJets(tool){
  const T=THREE,pts=new Float32Array(3*560),geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pts,3))
  const material=new T.PointsMaterial({color:0xd0fbff,size:.017,transparent:true,depthWrite:false})
  const spray=new T.Points(geo,material)
  spray.frustumCulled=false;tool.add(spray)
  return {update(f){
    spray.visible=f.power>0
    if(!spray.visible)return
    for(let j=0;j<560;j++){
      const t=(j*.617+f.time*1.74)%1,side=j%2?1:-1
      pts[3*j]=side*(.877-.88*t)
      pts[3*j+1]=.43+(j%5)*.471+.095*t*Math.sin(j)-.59*t*t*t
      pts[3*j+2]=(j%4<2?.651:1.858)+.33*t*Math.sin(37*j)
    }
    geo.attributes.position.needsUpdate=true
  },dispose(){tool.remove(spray);geo.dispose();material.dispose()}}
}
function buildMachine(cycle,tool,monitor,wafer){
  const {kind,n,p}=cycle,T=THREE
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
    for(const x of [-.379,.379])box(gate,mid,x,0,0,.058,1.12,.036)
    box(gate,black,-s*.397,0,.019,.017,1.154,.019)
    box(gate,bright,s*.322,-.041,.061,.026,.286,.076)
    const pane=box(gate,0x7bcce5,0,0,0,.703,1.11,.015)
    Object.assign(pane.material,{transparent:true,opacity:.125,depthWrite:false,shininess:96})
    for(const x of [-.245,-.183]){
      const streak=box(gate,0xd0f5ff,x,.039,.015,x<-.21?.051:.014,.966,.002,true)
      streak.rotation.z=-.146
      Object.assign(streak.material,{transparent:true,opacity:.12,depthWrite:false})
    }
    const seal=box(gate,0x24ffd6,0,.585,.024,.49,.018,.009,true)
    gates.push({s,gate,seal})
  }
  const lamp=new T.PointLight(0x62eaff,0,1.96,2)
  lamp.position.set(0,.09,.623);root.add(lamp)
  function particles(color,fn,size=.009){
    const N=182,points=new Float32Array(N*3),g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(points,3))
    const mat=new T.PointsMaterial({color,size,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
    const cloud=new T.Points(g,mat)
    cloud.frustumCulled=false;machine.add(cloud);geometries.add(g);materials.set('cloud'+updates.length,mat)
    updates.push(f=>{
      const power=fn(f,-1)
      cloud.visible=f.processing&&power>.005
      if(!cloud.visible)return
      mat.opacity=power
      for(let j=0;j<N;j++)fn(f,j,points,((j*j*.17321+j*.432)+f.time*1.49)%1,j*2.39996,.284*Math.sqrt((j+.5)/N))
      g.attributes.position.needsUpdate=true
    })
  }
  if(kind==='deposit'){
    // Upward thermal flux. The deflected electron beam strikes the source, never the wafer.
    cyl(machine,mid,0,-.511,0,.172,.187)
    const pool=cyl(machine,0xffab50,0,-.413,0,.118,.016,true)
    const shutter=box(machine,alloy,0,-.225,0,.667,.029,.674)
    cyl(machine,alloy,.442,-.468,0,.081,.191)
    const arc=new T.CatmullRomCurve3([[.442,-.377,0],[.367,-.288,0],[.145,-.283,0],[0,-.401,0]].map(a=>new T.Vector3(...a)))
    const electron=mesh(machine,new T.TubeGeometry(arc,24,.006,6),0x7ff9ff,0,0,0,1,1,1,true)
    particles(0xffca5f,(f,j,q,v,a,r)=>{
      if(j===-1)return f.k===2?1:0
      q[3*j]=r*Math.sin(a)*v;q[3*j+1]=-.406+v*.712;q[3*j+2]=r*Math.cos(a)*v
    },.012)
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
    updates.push(f=>{
      jet.visible=f.processing
      pad.rotation.y=track.rotation.y=f.work*27
      carrier.position.x=.065*Math.sin(f.work*14)*f.head
      carrier.position.y+=(.216*(1-f.head)-.016*f.head)*f.load
      disk.rotation.y=-f.work*22
    })
  }else if(kind==='probe'){
    const head=sub(machine)
    cyl(machine,alloy,0,.429,0,.157,.36)
    cyl(machine,mid,0,.193,0,.106,.15)
    cyl(machine,black,0,.104,0,.081,.043)
    cyl(machine,0x72eaff,0,.079,0,.064,.012,true)
    for(const s of [-1,0,1]){
      const x=s*.48,z=s?.056:-.392,tx=s*.012,tz=s?0:-.011
      box(head,mid,x,.008,z,.142,.143,.158)
      cyl(head,bright,x,.131,z,.043,.129)
      tube(head,alloy,[x,-.052,z],[s*.136,-.20,s?.034:-.101],.017)
      tube(head,0xffbf4b,[s*.136,-.20,s?.034:-.101],[tx,stageY+.004,tz],.0048)
    }
    updates.push(f=>{head.position.y=.144*(1-f.head);lamp.intensity=f.head*.46})
  }else if(kind==='anneal'){
    const bars=[]
    for(const s of [-1,1])for(let j=-3;j<=3;j++){
      const y=s===1?.291:-.456
      const b=cyl(machine,0xff893a,0,y,j*.102,.029,.897,true)
      b.rotation.z=Math.PI/2;bars.push(b)
      for(const side of [-1,1])box(machine,mid,side*.48,y,j*.102,.075,.091,.071)
    }
    box(machine,alloy,0,.404,0,1.098,.082,.827)
    updates.push(f=>{
      lamp.position.y=.104;lamp.intensity=f.power*1.64;lamp.color.setHex(0xff6721)
      bars[0].material.color.setHex(0xff8a39).multiplyScalar(.13+f.power*2.32)
      face.material.color.setRGB(1,1-.66*f.power,1-.94*f.power)
    })
  }else if(routineNames[kind]){
    // Immersion strip, spinning wet module, N2 knife and separate hotplate are distinct operations.
    const basin=sub(machine),tubeHead=sub(machine),shower=sub(machine),bake=sub(machine),airKnife=sub(machine)
    const bowl=mesh(basin,new T.CylinderGeometry(.454,.396,.201,56,1,true),mid,0,-.301,0)
    bowl.material.side=T.DoubleSide
    cyl(basin,black,0,-.41,0,.41,.038)
    const liquid=cyl(basin,0x53cced,0,-.29,0,.427,.14)
    Object.assign(liquid.material,{transparent:true,opacity:.45,depthWrite:false})
    box(tubeHead,mid,.268,.326,0,.66,.092,.087)
    cyl(tubeHead,bright,0,.233,0,.047,.156)
    cyl(tubeHead,alloy,0,.126,0,.019,.054)
    const jet=cyl(tubeHead,0x7ad6ff,0,-.084,0,.009,.366,true)
    cyl(bake,0xff8855,0,stageY-.143,0,.43,.067,true)
    cyl(bake,alloy,0,stageY-.231,0,.456,.11)
    tube(airKnife,alloy,[-.542,.277,.014],[-.278,-.002,.014],.043)
    tube(airKnife,mid,[-.278,-.002,.014],[-.234,-.046,.014],.024)
    const film=cyl(disk,0x9e76fc,0,.003,0,.289,.004,true)
    Object.assign(film.material,{transparent:true,opacity:.45,depthWrite:false})
    particles(0xc8fbff,(f,j,q,v,a,r)=>{
      if(j===-1)return airKnife.visible?.75:0
      q[3*j]=-.216+v*(.235+r);q[3*j+1]=-.055-.202*v;q[3*j+2]=v*Math.sin(a)*.101
    })
    updates.push(f=>{
      const hot=/热板|软烘/.test(f.phase),dry=/吹干/.test(f.phase),spin=/旋转|旋干/.test(f.phase)
      const dip=kind==='strip'&&f.k<3
      const liquidFlow=!hot&&!dry&&!spin&&!dip&&!/静置/.test(f.phase)
      basin.visible=!hot;bake.visible=hot;liquid.visible=dip&&f.processing
      tubeHead.visible=liquidFlow&&f.processing
      airKnife.visible=dry
      jet.visible=tubeHead.visible&&f.local>.04&&f.local<.93
      jet.material.color.setHex(f.phase.includes('滴胶')?0xbf8dff:0x6feaff)
      tubeHead.position.x=/滴胶|显影/.test(f.phase)?0:.14*Math.sin(f.local*5)
      disk.rotation.y=spin?f.time*11.3:!hot&&!dip&&!/静置|滴胶/.test(f.phase)&&f.processing?f.time*2:0
      film.visible=kind==='wash'&&f.k>=5||kind==='develop'||kind==='strip'&&n.mode!=='salicide'
      const r=kind==='wash'&&f.k===5?.15* Math.max(.005,f.local):kind==='wash'&&f.k===6?.15+.85*f.local:1
      film.scale.set(.289*r,.004,.289*r)
      film.material.opacity=kind==='wash'?.44:Math.max(0,.48*(1-f.work))
      lamp.color.setHex(hot?0xff8844:0x74ddff);lamp.intensity=hot?.72:.14
    })
  }else if(['expose','fine','implant'].includes(kind)){
    const optical=kind==='expose',mask=sub(machine)
    cyl(machine,mid,0,.413,0,optical?.279:.141,.385)
    cyl(machine,alloy,0,.201,0,optical?.317:.173,.076)
    const beam=cyl(machine,0x9287ff,0,-.054,0,optical?.283:.009,.422,true)
    Object.assign(beam.material,{transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending})
    if(optical){
      const quartz=box(mask,0x8ceaff,0,0,0,.689,.012,.693)
      Object.assign(quartz.material,{transparent:true,opacity:.35,depthWrite:false})
      for(const s of [-1,1]){
        box(mask,bright,s*.372,0,0,.037,.048,.765);box(mask,mid,0,0,s*.364,.755,.035,.037)
      }
      repeat(mask,cube,black,81,i=>[(i%9-4)*.063,-.009,(Math.floor(i/9)-4)*.063,.03,.005,.042])
    }
    const origin=new T.Vector3(0,.161,0),end=new T.Vector3(),axis=new T.Vector3(0,1,0)
    updates.push(f=>{
      mask.position.y=-.049-.199*f.head
      mask.position.x=(1-f.head)*.27+(n.part==='源漏'?p.offset:n.part==='栅极'?p.gateOffset:0)*.012
      const implant=kind==='implant',active=f.processing&&f.k===2
      beam.visible=active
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
      lamp.intensity=beam.visible?.54:0;lamp.color.setHex(0x7069ff)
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
    particles(plasma?0xc8b8ff:0x68f2ff,(f,j,q,v,a,r)=>{
      if(j===-1)return kind==='ald'?f.k%2===0?.81:.41:kind==='metal'&&f.k!==2?0:f.power*.89
      const purge=kind==='ald'&&f.k%2
      const outgoing=kind==='release'&&j%2||purge
      const radius=outgoing?r+(.6-r)*v:r
      q[j*3]=radius*Math.sin(a);q[j*3+1]=outgoing?-.255+.09*v:.154-v*.412;q[j*3+2]=radius*Math.cos(a)
    })
    updates.push(f=>{
      glow.visible=plasma&&f.power>.01
      glow.material.opacity=.19*f.power
      gas.visible=!plasma&&f.processing;gas.material.opacity=kind==='ald'?(f.k%2?.1*(1-f.local):.16*f.local):.09*f.power
      gas.material.color.setHex(kind==='ald'&&(f.k===2||f.k===3)?0xf99234:0x61bffe)
      if(grow)disk.rotation.y=f.work*12
      lamp.color.setHex(plasma?0x9865ff:0x55ddff)
      face.material.color.setRGB(.59+f.work*.4,.75+.17*f.work,1)
    })
  }
  const display=document.createElement('canvas');display.width=512;display.height=400
  const map=new T.CanvasTexture(display),original=monitor.material.map
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter;monitor.material.map=map
  let last=-1
  return {update(f){
    for(const {s,gate,seal} of gates){
      gate.position.set(s*(.408+f.door*.827),0,1.104)
      seal.material.color.setHex(f.processing?0x21e9ca:0xffb045)
    }
    carrier.position.set(0,-.406+(stageY+.406)*f.lift,1.563-1.021*f.load)
    lamp.intensity=f.power*.72
    for(const update of updates)update(f)
    const support=faceDown?.612:-.582,end=carrier.position.y+(faceDown?.104:-.104)
    base.visible=f.load>.97
    base.position.y=(support+end)*.5;base.scale.y=Math.max(.001,Math.abs(support-end))
    if(Math.abs(f.time-last)>.085||f.ratio===1){
      machineDisplay(display.getContext('2d'),cycle,f);map.needsUpdate=true;last=f.time
    }
  },dispose(){
    for(const m of batches)m.dispose()
    tool.remove(root);monitor.material.map=original;map.dispose()
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())
  }}
}
function schematic(cycle,f){
  const g=$('#schematic').getContext('2d'),x=360
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  rect('#081e34',0,0,720,460)
  for(const s of [-1,1]){
    rect('#709ab3',x+s*292-12,23,24,405)
    if(cycle.kind==='air'){
      for(let i=0;i<6;i++){
        rect('#4edee2',x+s*274-9,57+i*63,18,26)
        if(f.power)for(let j=0;j<6;j++)rect('#bbf7ff',x+s*248*(1-(f.time*1.3+j/6)%1),65+i*63,s*26,5)
      }
    }
  }
  if(cycle.kind==='air'){g.fillStyle='#dbf3ff';g.font='bold 29px sans-serif';g.textAlign='center';g.fillText(f.phase,x,230);return}
  const line=(color,width,x1,y1,x2,y2)=>{
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()
  }
  const k=cycle.kind,open=f.door>.97,up=k==='deposit'||k==='cmp'
  const hot=/热板|软烘/.test(f.phase),dry=/吹干/.test(f.phase),wet=!!routineNames[k]
  const waferX=x-177*(1-f.load),target=k==='deposit'?127:k==='cmp'?209+f.head*57:284
  const surface=target+(1-f.lift)*(362-target)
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
    }
  }else if(k==='anneal'){
    for(const row of [121,352])for(let j=-4;j<=4;j++){
      rect('#648196',x+j*47-18,row-8,36,26)
      rect(f.power>.08?'#ffa55a':'#ad795e',x+j*47-13,row-2,26,15)
    }
    g.globalAlpha=f.power*.3
    rect('#ff913a',x-184,141,368,203)
  }else if(k==='cmp'){
    rect('#49819e',x-218,273,436,55)
    for(let j=-4;j<4;j++)rect('#92bcce',x+49*j+(f.time*58%49),273,19,9)
    rect('#80a2b9',528,91,62,18)
    rect('#6f9ab3',528,93,18,63)
    if(f.processing)line('#94e2ee',6,537,155,537,271)
  }else if(wet){
    if(hot){
      rect('#ff985b',x-155,311,310,22)
      rect('#617e99',x-168,333,336,33)
    }else if(k==='strip'&&f.k<3&&f.processing){
      rect('#4ebac858',x-204,228,408,122)
      for(const s of [-1,1])rect('#85abc1',x+s*210-6,197,12,162)
      rect('#85abc1',x-216,350,432,10)
    }else if(dry){
      line('#80abc7',24,145,106,218,178)
      for(let i=0;i<24;i++){
        const u=(i*.38+f.time*2.23)%1
        rect('#cff3ff',226+u*(113+i*4),186+u*84,9,3)
      }
    }else if(f.processing&&!/旋转|静置|旋干/.test(f.phase)){
      const centered=/滴胶|显影/.test(f.phase),nozzle=x+(centered?0:73*Math.sin(f.local*5))
      rect('#6494b8',nozzle-18,66,212,25)
      rect('#9bbdd2',nozzle-12,88,24,57)
      rect('#698ba6',nozzle-6,145,12,24)
      if(f.local>.04&&f.local<.93)rect(f.phase.includes('滴胶')?'#bb88fe':'#6cddef',nozzle-3,169,6,108)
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
      if(f.processing&&f.k===2)rect('#a979ff77',x-132,163,264,111)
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
    if(f.processing&&f.k%2===0&&k==='ald'||f.processing&&k!=='ald'&&f.power>0){
      for(let j=0;j<58;j++){
        const v=(j*.397+f.time*1.18)%1
        const color=k==='metal'||k==='ald'&&f.k===2?'#ffcc72':plasma?'#cbafff':'#8ddbe8'
        rect(color,x+(j*91%247-124),150+v*121,3,6)
      }
    }
  }
  g.globalAlpha=1
  for(const s of [-1,1]){
    const edge=x+s*247*f.door
    rect('#8dcae629',edge,42,246*s,355)
    rect('#8aaac6',edge,42,12*s,355)
    rect(f.processing?'#46efd6':'#ffc15e',edge+52*s,42,149*s,7)
  }
  g.fillStyle='#d4ebfa';g.font='600 22px "Microsoft YaHei",sans-serif';g.textAlign='center'
  g.fillText(f.processing?'舱门闭锁 · '+f.phase:f.phase,360,434,584)
}
