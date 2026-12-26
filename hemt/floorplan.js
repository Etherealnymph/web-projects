// Canvas fallback for browsers without WebGL. Uses the same world, interlocks and walk paths.
function makeFloorPlan(onUse,onMove,source=null,walker=source?.walker||entryWalker()){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.id='floorPlan'
  ui.attr(c,'aria-label','洁净室俯视图。点击地面、使用摇杆或方向键行走。')
  $('#view').after(c)
  $('#room').classList.add('plan')
  let dirty=true,last=0,x0=0,z0=0,scale=1,lastWidth=0,lastHeight=0
  const stick=$('#stick'),keys=new Set()
  const events=new AbortController(),{signal}=events
  const thumb={onpointerdown:stick.onpointerdown,onpointermove:stick.onpointermove,onlostpointercapture:stick.onlostpointercapture}
  let lateral=0,forward=0,frame
  const X=v=>x0+v*scale,Z=v=>z0+v*scale
  function shape(x,z,w,d,color,r=.1){
    g.beginPath()
    if(g.roundRect)g.roundRect(X(x-w/2),Z(z-d/2),w*scale,d*scale,Math.min(w/2,d/2,r)*scale)
    else g.rect(X(x-w/2),Z(z-d/2),w*scale,d*scale)
    g.fillStyle=color;g.fill()
  }
  function caption(t,x,z,color='#d7f2ff',size=.29,available=3){
    g.font=`600 ${Math.max(11,scale*size)}px "Microsoft YaHei",sans-serif`
    g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(ui.text(t),X(x),Z(z),available*scale)
  }
  function draw(){
    const a=walker.actor,i=locationId(),target=navigationStop(i)
    const nearby=walker.nearby(i,target),guide=walker.guideTo(i,target)
    const w=c.clientWidth,h=c.clientHeight,ratio=Math.min(1.6,devicePixelRatio)
    if(w<1||h<1)return
    if(lastWidth!==w||lastHeight!==h){
      c.width=w*ratio;c.height=h*ratio;g.scale(ratio,ratio);lastWidth=w;lastHeight=h
    }
    const small=w<725
    scale=Math.max(33,Math.min(74,(w-(small?0:320))/14.3,h/9.1))
    x0=w*(small?.5:.63)-a.x*scale
    z0=h*(small?.569:.553)-a.z*scale
    g.fillStyle='#0d2034';g.fillRect(0,0,w,h)
    shape(3,(16+line.back)/2,16,16-line.back,'#23425b',0)
    shape(3,11.5,16,9,'#1d4052',0)
    for(let x=-5;x<=11;x++)shape(x,(16+line.back)/2,.021,16-line.back,'#aacce21e',0)
    for(let z=Math.max(Math.ceil(line.back),Math.floor(a.z-h/scale));z<=Math.min(16,a.z+h/scale);z++)shape(3,z,16,.021,'#aacce21e',0)
    for(const [l,r,b,t] of obstacles){
      shape((l+r)/2,(b+t)/2,r-l,t-b,'#48637e')
      shape((l+r)/2,(b+t)/2-.04,r-l-.11,t-b-.11,'#27445e')
    }
    for(const x of [shower.x,8.05]){
      const inner=x===shower.x?shower.inner:7
      for(let z=inner+.12;z<9.55;z+=.174)shape(x,z,1.32,.061,'#78b7c343')
      for(const s of [-1,1]){
        shape(x+s*.82,(inner+9.55)/2,.21,9.72-inner,'#96c2d5')
        if(x===shower.x)for(const bank of shower.banks)shape(x+s*.696,inner+bank,.17,.2,'#58f0ce')
      }
    }
    for(const [j,d] of doors.entries()){
      const open=walker.openness[j],unlocked=walker.mask&(1<<j)
      for(const s of [-1,1]){
        const x=d.x+s*(.354+.71*open)
        shape(x,d.z,.71,.174,'#a2d5e9')
        shape(x,d.z,.65,.071,unlocked?'#39edc1':'#c06d38')
      }
    }
    for(const [j,[x,z,turn]] of stations.entries()){
      if(j===9||j===11||Z(z)<-2*scale||Z(z)>h+2*scale)continue
      const next=journey.find(n=>n.index>=state.stage&&n.station===j)||journey.find(n=>n.station===j)
      const key=j===i,fw=turn?3.3:3.38,fd=j===10?2.4:turn?3.74:2.09
      const sx=x+turn*.82,sz=z+(turn?0:.34)
      shape(sx,sz,fw,fd,key?'#79f5d9':'#98bccd',.16)
      shape(sx,sz,fw-.15,fd-.15,key?'#106b69':'#1b334b')
      shape(sx,sz-.51,1.04,.54,key?'#70f2d1':'#3c6385')
      caption(next?two(Math.min(journey.length-1,next.index+1)):'—',sx,sz-.51,key?'#053d46':'#d0ecff')
      const name=next?.tool||toolNames[j]
      caption(name,sx,sz+.188,'#edfaff',.251,fw-.18)
      for(let k=-2;k<=2;k++)shape(sx+k*.29,sz+.64,.193,.059,key?'#63f3d6':'#54799a')
    }
    if(!state.power.main||!state.power.lights){
      g.fillStyle=state.power.main?'#01163042':'#02132489'
      g.fillRect(0,0,w,h)
    }
    shape(panelStop.x,8.38,.87,.65,state.power.main?'#148c79':'#f8ba64')
    caption('总闸',panelStop.x,8.38,state.power.main?'#efffff':'#071b29',.24)
    caption('风淋',shower.x,(shower.inner+shower.outer)/2,'#aef6eb')
    caption('出口',8.05,8.235,'#b0dae5')
    g.setLineDash([.116*scale,.129*scale]);g.beginPath();g.moveTo(X(a.x),Z(a.z))
    for(const v of guide.path)g.lineTo(X(v.x),Z(v.z))
    g.strokeStyle='#58efd4';g.lineWidth=3;g.stroke();g.setLineDash([])
    g.beginPath();g.arc(X(target.x),Z(target.z),.49*scale,0,2*Math.PI);g.stroke()
    const kit=kitLevel(),step=Math.sin(walker.distance*9)*walker.motion
    const disk=(x,z,r,color)=>{
      g.beginPath();g.arc(X(x),Z(z),r*scale,0,2*Math.PI);g.fillStyle=color;g.fill()
    }
    disk(a.x,a.z+.18,.39,'#03182c77')
    for(const s of [-1,1])disk(a.x+.16*s,a.z+.27+.08*s*step,.127,kit>=4?'#9bb8db':'#eca343')
    disk(a.x,a.z+.12,.337,kit>=3?'#c2eaf5':'#ffad2d')
    disk(a.x,a.z-.134,.323,kit>=2?'#eeffff':'#ffc74a')
    if(kit>=2)disk(a.x,a.z-.123,.25,'#3891a8')
    disk(a.x,a.z-.11,.216,'#ffce57')
    for(const s of [-1,1]){
      disk(a.x+.1*s,a.z-.14,.056,'#18442f')
      disk(a.x+.1*s+.011,a.z-.16,.014,'white')
    }
    if(kit>=2)shape(a.x,a.z+.02,.392,.147,'#e5ffff',.069)
    for(const s of [-1,1])disk(a.x+.307*s,a.z+.143-.101*s*step,.082,kit>=5?'#52eee0':'#ffa820')
    onMove({...a,nearby,dx:X(target.x)/w,dy:Z(target.z)/h,visible:true,
      guide:{...guide,angle:wrapAngle(guide.angle-a.yaw)},moving:walker.moving,mask:walker.mask})
    dirty=false
  }
  function stop(){
    keys.clear();lateral=forward=0;stick.firstChild.style.transform='';dirty=true
  }
  function tick(t){
    const dt=Math.min(.125,(t-last)/1000);last=t
    if(!activeRun&&!document.hidden&&!modal.open&&!watch.paused&&(!watch.on||state.power.main||watch.startup)){
      const x=lateral+(keys.has('KeyD')||keys.has('ArrowRight'))-(keys.has('KeyA')||keys.has('ArrowLeft'))
      const z=forward+(keys.has('KeyW')||keys.has('ArrowUp'))-(keys.has('KeyS')||keys.has('ArrowDown'))
      if(x||z)walker.actor.yaw=0
      if(walker.moveFrame(dt,x,z,watch.on?watch.speed:0))dirty=true
    }
    if(dirty&&!activeRun&&!document.hidden)draw()
    frame=requestAnimationFrame(tick)
  }
  function go(i){
    stop();walker.setStage(node())
    if(!canVisit(i)||!walker.go(i,navigationStop(i))){toast('请先完成当前区域的门禁步骤。');return false}
    return true
  }
  c.onclick=e=>{
    if(activeRun||watch.on||modal.open)return
    const r=c.getBoundingClientRect(),x=(e.clientX-r.left-x0)/scale,z=(e.clientY-r.top-z0)/scale
    if(Math.abs(x-panelStop.x)<.55&&Math.abs(z-8.38)<.55){powerPanel();return}
    const i=stations.findIndex(([sx,sz,d],j)=>Math.abs(x-sx-d*.82)<1.65&&Math.abs(z-sz-(d?0:.34))<(j===10?1.2:d?1.87:1.05)&&canVisit(j))
    if(i===locationId())onUse(i)
    else if(i>=0)go(i)
    else if(!walker.walk({x,z}))toast('此处无法通行，请沿地面引导线行走。')
  }
  addEventListener('keydown',e=>{
    if(modal.open||activeRun||e.altKey||e.ctrlKey||e.metaKey)return
    if(/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)){
      e.preventDefault();takeControl();keys.add(e.code)
    }
  },{signal})
  addEventListener('keyup',e=>keys.delete(e.code),{signal})
  addEventListener('blur',stop,{signal})
  stick.onpointerdown=e=>{takeControl();e.preventDefault();stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
  stick.onpointermove=e=>{
    if(!stick.hasPointerCapture(e.pointerId)||modal.open||activeRun)return
    const b=stick.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2
    const r=Math.max(30,Math.hypot(x,y))
    lateral=x/r;forward=-y/r
    stick.firstChild.style.transform=`translate(${30*lateral}px,${-30*forward}px)`
  }
  stick.onlostpointercapture=stop
  const refresh=()=>{dirty=true}
  const observer=new ResizeObserver(refresh)
  observer.observe(c)
  frame=requestAnimationFrame(tick)
  function dispose(){
    stop()
    cancelAnimationFrame(frame)
    events.abort();observer.disconnect()
    Object.assign(stick,thumb)
    c.remove();$('#room').classList.remove('plan')
  }
  return {plan:true,steering:()=>!!(lateral||forward||keys.size||stick.matches(':active')),get walker(){return walker},go,stop,refresh,resize:refresh,cancel(){walker.cancel();dirty=true},
    dispose,reset(){
      stop();source?.reset()
      walker=source?.walker||entryWalker()
    },inspect:schematic,leaveMachine(){
      source?.leaveMachine()
      if(activeRun?.cycle.kind==='air'&&activeRun.elapsed>=activeRun.cycle.length){
        walker.openness[0]=0;walker.openness[1]=1
      }
      dirty=true
    }}
}
