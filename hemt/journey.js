
function routineDialog(n){
  const labels=routines[n.key]
  show(n.title,`<p>${n.hint}</p><div class="note">${labels.map((label,j)=>`<div>${two(j+1)}　${label}</div>`).join('')}</div>
    <small>设备将按顺序演示每一项。中途停止不会完成本环节。</small>${mainButton(n.key==='air'?'启动风淋':'启动设备')}`)
  $('#confirm').onclick=()=>{
    const cycle=routineCycle(n)
    operate(cycle.i,state.p,0,()=>{
      advance();complete(n.title)
    },()=>routineDialog(n),cycle)
  }
}
function routineCycle(n){
  const kind=n.key,labels=routines[kind]
  const length=labels.length*1.9
  return {kind,i:kind==='strip'?3:2,p:state.p,station:n.station,length,frame(time){
    const ratio=Math.min(1,time/length),num=Math.min(labels.length-1,Math.floor(time/1.9))
    const local=ratio*labels.length-num,phase=labels[num]
    const power=Math.min(1,local*6,(1-local)*6)
    const status=two(num+1)+' / '+two(labels.length)+'　'+(n.part||n.tool)
    return {phase,status,power,ratio,work:ratio,time,num,local,door:1,head:power,lift:1,load:1}
  }}
}
function airDiagram(f){
  const g=$('#schematic').getContext('2d')
  g.fillStyle='#0a1e32';g.fillRect(0,0,720,460)
  for(let side of [-1,1]){
    g.fillStyle='#779aa8';g.fillRect(360+side*285,15,side*34,425)
    for(let j=0;j<6;j++){
      g.fillStyle='#60eee0';g.fillRect(360+side*285,54+62*j,side*20,24)
      if(f.num===1||f.num===2)for(let k=0;k<4;k++){
        g.fillRect(360+side*256*(1-(f.time*1.75+k/4)%1),56+62*j+k*6,side*27,2)
      }
    }
  }
  g.fillStyle='#cfefff';g.font='bold 29px sans-serif';g.textAlign='center';g.fillText(f.phase,360,230)
}
function buildRoutine(cycle,tool,monitor,wafer){
  const T=THREE,root=new T.Group(),kind=cycle.kind
  tool.add(root)
  const geo=new Set(),mats=new Set()
  function part(shape,c,x,y,z,glow=false){
    const material=glow?new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c,shininess:62})
    geo.add(shape);mats.add(material)
    const mesh=new T.Mesh(shape,material);mesh.position.set(x,y,z);root.add(mesh);return mesh
  }
  const box=(x,y,z,w,h,d,c,g)=>part(new T.BoxGeometry(w,h,d),c,x,y,z,g)
  const drum=(x,y,z,r,h,c,g)=>part(new T.CylinderGeometry(r,r,h,64),c,x,y,z,g)
  const updateList=[]
  let tex,old
  if(kind==='air'){
    const points=new Float32Array(960)
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.BufferAttribute(points,3))
    const mat=new T.PointsMaterial({color:0xe2ffff,size:.012,transparent:true})
    geo.add(geometry);mats.add(mat)
    const spray=new T.Points(geometry,mat)
    spray.frustumCulled=false;root.add(spray)
    for(const side of [-1,1]){
      const strip=box(side*.64,1.4,.07,.042,2.6,.04,0x51fbea,true)
      updateList.push(f=>strip.material.color.setHex(f.num===3?0x43ffd5:0xffba4e))
    }
    updateList.push(f=>{
      const open=f.num===3?f.local:0
      tool.userData.doors.forEach((m,i)=>m.position.x=(i?1:-1)*open)
      spray.visible=f.num===1||f.num===2
      for(let i=0;i<320;i++){
        const v=(i*.317+f.time*1.4)%1
        points[3*i]=(i%2?1:-1)*(.97-v)
        points[3*i+1]=.48+(i%5)*.48+.14*Math.sin(i+7*f.time)-v*.18
        points[3*i+2]=.34+.82*((i*.438)%1)
      }
      geometry.attributes.position.needsUpdate=true
    })
  }else{
    root.position.set(-.34,1.74,.78)
    box(0,0,0,1.96,1.5,.08,0x102939)
    box(0,-.492,.53,1.93,.41,1.06,0x728ea1)
    drum(0,-.243,.61,.514,.15,0x0b2b43)
    const hot=drum(0,-.161,.61,.46,.05,0x216687,true)
    const disk=part(new T.CircleGeometry(.421,72),0xffffff,0,-.126,.61,true)
    disk.rotation.x=-Math.PI/2;disk.material.map=wafer
    for(const side of [-1,1]){
      box(side*.88,.07,.51,.11,1.33,1,0x869eb6)
      box(side*.795,.15,.33,.04,.82,.04,0x7dffff,true)
    }
    box(0,.625,.54,1.84,.19,1.04,0x607a93)
    const rail=box(0,.526,.585,1.48,.05,.075,0x192d49)
    const nozzle=drum(0,.404,.61,.086,.238,0xe2ecf3)
    const tip=drum(0,.251,.61,.042,.103,0x284464)
    const jet=drum(0,.04,.61,.017,.36,0x67eafa,true)
    const mist=Array.from({length:38},()=>box(0,0,0,.009,.034,.009,0x92ffff,true))
    const film=drum(0,-.115,.61,.417,.006,0x9c80ff,true)
    film.material.transparent=true
    const pads=[]
    if(kind==='strip'){
      for(const dx of (node().step===3?[-.2,.2]:[-.2,-.06,.06,.2]))
        pads.push(box(dx,-.1,.61,Math.abs(dx)>.1?.111:.033,.012,.43,0xf7c15a))
    }
    const display=document.createElement('canvas')
    display.width=512;display.height=400
    tex=new T.CanvasTexture(display);tex.colorSpace=T.SRGBColorSpace
    old=monitor.material.map;monitor.material.map=tex
    updateList.push(f=>{
      const dry=f.phase.includes('吹干'),bake=/热板|软烘/.test(f.phase),spin=f.phase.includes('旋涂')
      const offset=spin?0:bake?.61:.31*Math.sin(f.time*3)
      nozzle.position.x=tip.position.x=jet.position.x=offset
      jet.visible=!bake&&!dry&&f.power>.1
      jet.material.color.setHex(spin?0xb484ff:0x78dfff)
      hot.material.color.setHex(bake?0xff7832:0x236483)
      disk.rotation.z=kind==='strip'?0:f.time*(spin?6:1.5)
      film.visible=kind!=='wash'||spin||bake&&f.num===6
      film.material.opacity=kind==='wash'?.51:Math.max(.05,.9-f.ratio)
      film.material.color.setHex(kind==='strip'?0xffb551:0x8362ed)
      film.scale.setScalar(spin?Math.max(.01,f.local):1)
      mist.forEach((m,j)=>{
        m.visible=!bake&&f.power>.1
        const t=(f.time*2.4+j*.29)%1
        m.position.set(offset+t*.21*Math.sin(j),.19-.305*t,.61+t*.18*Math.cos(j))
        m.material.color.setHex(dry?0xffffff:0x77edff)
      })
      machineDisplay(display.getContext('2d'),cycle,f);tex.needsUpdate=true
    })
  }
  return {update(f){updateList.forEach(fn=>fn(f))},dispose(){
    if(tex){monitor.material.map=old;tex.dispose()}
    if(kind==='air')tool.userData.doors.forEach(m=>m.position.x=0)
    tool.remove(root);geo.forEach(g=>g.dispose());mats.forEach(m=>m.dispose())
  }}
}
