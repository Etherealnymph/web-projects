// Both manual and observer runs commit through these transitions. No DOM clicks or location changes.
function beginCurrent(n,p){
  if(n.key==='air'&&!watch.on&&dist(lab.walker.actor,approach[9])>.012){
    // Manual entry can end against the inner door. Walk back to the floor
    // marker before the interlock engages. Manual movement cancels the approach.
    const walker=lab.walker
    dismiss()
    if(!lab.go(9))return
    const align=()=>{
      if(lab.walker!==walker||node()!==n||activeRun||watch.on||modal.open)return
      if(walker.moving){
        if(walker.destination===9)requestAnimationFrame(align)
        return
      }
      if(dist(walker.actor,approach[9])<=.012)beginCurrent(n,p)
    }
    requestAnimationFrame(align)
    return
  }
  operate(n,p,0,()=>{
    state.p={...p};advance();complete(n.title)
  },()=>processStep(n,p))
}
function startWatch(){
  if(!lab||watch.on||activeRun||node().key==='done')return
  dismiss();lab?.cancel();lab?.stop()
  Object.assign(watch,{on:true,paused:false,delay:.45,phase:'',stamp:0})
  watch.startup=null
  if(!state.power.main&&!startSupply()){watch.on=false;powerPanel();return}
  state.observed=true
  save();hud()
}
function takeControl(){
  lab?.cancel()
  if(!watch.on)return
  watch.startup=null
  wardrobeMirror(false)
  watch.on=watch.paused=false
  hud();toast('已切回手动操作')
}
function pauseWatch(){
  if(!watch.on)return
  watch.paused=!watch.paused
  if(activeRun){activeRun.paused=watch.paused;activeRun.resetClock();activeRun.render()}
  hud()
}
function changeSpeed(){
  const next=v=>v>=4?1:v*2
  if(watch.on){
    watch.speed=next(watch.speed)
    $('#watchSpeed').textContent=watch.speed+'×'
  }
  if(activeRun){
    activeRun.speed=watch.on?watch.speed:next(activeRun.speed)
    activeRun.resetClock();activeRun.render()
  }
}
function finishProbe(){
  if(state.scans!==3)return
  advance();complete('两组电学测试')
}
function runProbe(tab){
  operate(node(),state.p,tab,()=>{
    state.scans|=1<<tab;save();tone()
    if(watch.on){watch.delay=.85;return}
    testing(tab)
  },()=>testing(tab))
}
function watchTick(now){
  requestAnimationFrame(watchTick)
  if(!lab||!watch.on||watch.paused||document.hidden||modal.open||activeRun||(!state.power.main&&!watch.startup))return
  const dt=watch.stamp?Math.min(.25,(now-watch.stamp)/1000):0
  watch.stamp=now
  if(watch.delay>0){watch.delay-=dt*watch.speed;return}
  if(watch.startup){observeSupply();return}
  if(lab.walker.moving)return
  const n=node()
  if(watch.phase!==n.index){
    wardrobeMirror(false)
    watch.phase=n.index
    if(!lab.go(n.station)){
      takeControl();toast('未找到可通行路线，已暂停引导。');return
    }
    watch.delay=1.05;return
  }
  if(!lab.walker.nearby(n.station)){
    watch.phase='';return
  }
  if(n.key==='suit'||n.key==='change'){
    wearItem();wardrobeMirror(true);watch.delay=1.45;return
  }
  if(n.key==='done'){
    watch.on=watch.paused=false;hud();report();return
  }
  if(n.key==='pc'){finishAnalysis(diagnosis(model(state.p)).correct);return}
  if(n.key==='exit'){advance();watch.delay=.75;return}
  if(n.key==='probe'){
    if(state.scans===3)finishProbe()
    else runProbe(state.scans&1?1:0)
    return
  }
  beginCurrent(n,{...state.p})
}
function operate(n,p,tab,finish,cancel,review=false){
  if(activeRun)return
  const cycle=machineCycle(n,p,tab)
  const run={cycle,review,elapsed:0,paused:false,speed:watch.on?watch.speed:1,render,resetClock,measure}
  activeRun=run
  lab?.cancel();dismiss();detachPreview()
  $('#room').classList.add('running')
  $('#run').hidden=false
  ui.write($('#machine'),(review?'回放 · ':'')+two(n.index+1)+' · '+n.title)
  ui.html($('#machineRate'),`<span>${n.tool}　·　</span>${review?'已计入':'本步约'} ${dollars(quote(n))}<span>${n.key==='probe'?'（含双扫描）':''}</span>`)
  $('#microPanel').hidden=cycle.kind==='air'
  ui.write($('#abort'),review?'返回记录':watch.on?'接管并调整':'停止并调整')
  if(cycle.kind!=='air'){
    mountMicro(n,p)
    if(cycle.kind==='stock')$('#clip').hidden=true
    else setupClip(run)
  }
  $('#pause').focus({preventScroll:true})
  tone();updateSound()
  let last=0,frameID,lastPhase='',lastLab,frameSeconds=0
  const room=$('#run'),panel=$('#microPanel'),controls=$('.controls'),banner=$('.run-name')
  // These bounds only change on reflow. Do not force layout reads in every camera frame.
  function measure(){
    if(activeRun!==run)return
    const head=controls.offsetHeight,height=banner.offsetHeight
    room.style.setProperty('--control-h',head+'px')
    room.style.setProperty('--banner-h',height+'px')
    if(!panel.classList.contains('expanded')){
      const box=room.getBoundingClientRect(),side=panel.getBoundingClientRect()
      const stacked=!panel.hidden&&side.width>box.width*.65
      const top=banner.getBoundingClientRect().bottom-box.top+5
      const bottom=(stacked?side:controls.getBoundingClientRect()).top-box.top-5
      const width=panel.hidden||stacked?box.width:side.left-box.left-6
      const heightAvailable=Math.max(1,bottom-top)
      run.layout={width,height:heightAvailable,top}
      room.style.setProperty('--tool-width',width+'px')
      room.style.setProperty('--tool-height',heightAvailable+'px')
      room.style.setProperty('--tool-top',top+'px')
    }
    if(run.paused||modal.open)render()
  }
  const layoutObserver=new ResizeObserver(measure)
  for(const el of [room,controls,panel,banner])layoutObserver.observe(el)
  function render(){
    if(activeRun!==run)return
    const f=cycle.frame(run.elapsed)
    if(lab)lab.inspect(cycle,f)
    else schematic(cycle,f)
    if(cycle.kind!=='air')renderMicro(cycle,f)
    lastLab=lab
    if(lastPhase!==f.phase){
      ui.write($('#motion'),f.phase)
      lastPhase=f.phase
    }
    $('#progress').value=f.ratio
    $('#percent').textContent=Math.floor(f.ratio*100)+'%'
    ui.write($('#readout'),f.status)
    ui.write($('#left'),!state.power.main?'断电暂停':run.paused?'已暂停':'约剩 '+Math.ceil(cycle.timeLeft(run.elapsed,frameSeconds,run.speed))+' 秒')
    ui.write($('#pause'),!state.power.main?'合闸':run.paused?'继续':'暂停')
    $('#speed').textContent=run.speed+'×'
  }
  function end(completed){
    if(run!==activeRun)return
    run.recording?.cancel(true)
    layoutObserver.disconnect()
    cancelAnimationFrame(frameID)
    document.removeEventListener('visibilitychange',resetClock)
    lab?.leaveMachine()
    unmountMicro()
    activeRun=null
    watch.stamp=0
    $('#room').classList.remove('running')
    $('#run').hidden=true
    $('#speed').onclick=$('#pause').onclick=$('#abort').onclick=$('#replay').onclick=$('#progress').oninput=null
    updateSound()
    if(completed)finish()
    else {takeControl();cancel()}
  }
  function resetClock(){last=0}
  function tick(now){
    if(run!==activeRun)return
    if(state.power.main&&!document.hidden&&!run.paused&&!modal.open){
      const dt=last?Math.max(0,(now-last)/1000):0
      if(dt>0&&dt<1)frameSeconds=frameSeconds?frameSeconds*.90+dt*.10:dt
      run.elapsed=cycle.nextTime(run.elapsed,Math.min(.25,dt),run.speed)
      render()
      if(run.elapsed>=cycle.length){end(true);return}
      last=now
    }else{
      if(lastLab!==lab)render()
      last=0
    }
    frameID=requestAnimationFrame(tick)
  }
  $('#abort').onclick=()=>end(false)
  $('#pause').onclick=()=>{
    if(!state.power.main)return powerPanel()
    run.paused=!run.paused
    if(watch.on){watch.paused=run.paused;ui.write($('#watchPause'),watch.paused?'继续':'暂停')}
    resetClock();render();updateSound()
  }
  $('#speed').onclick=changeSpeed
  $('#replay').onclick=()=>{run.elapsed=0;resetClock();render()}
  $('#progress').oninput=e=>{
    run.elapsed=+e.target.value*cycle.length
    if(!run.paused)$('#pause').click()
    else render()
  }
  document.addEventListener('visibilitychange',resetClock)
  syncPower();measure();render();frameID=requestAnimationFrame(tick)
}
function restart(compare){
  show(compare?'开始下一片':'重置当前实验',`<p>${compare?'保留本次器件参数。在下一次测量时，用虚线叠加之前的曲线。':'清除当前器件的进度与参数。保留历史样片、其他路线和界面偏好。'}</p>${mainButton('确认并返回更衣区')}`)
  $('#confirm').onclick=()=>{
    takeControl()
    const p=compare?{...state.p}:defaults()
    Object.assign(state,fresh(),{p,previous:compare?{...p}:null})
    lab?.reset();near=false;save();hud();dismiss()
  }
}
