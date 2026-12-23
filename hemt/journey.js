// Both manual and observer runs commit through these transitions. No DOM clicks or location changes.
function beginCurrent(n,p){
  if(n.key==='stock'){
    state.p={...p};advance();complete('取样');return
  }
  operate(n,p,0,()=>{
    state.p={...p};advance();complete(n.title)
  },()=>processStep(n,p))
}
function startWatch(){
  if(!lab||watch.on||activeRun||node().key==='done')return
  dismiss();lab?.cancel();lab?.stop()
  Object.assign(watch,{on:true,paused:false,delay:.45,phase:'',stamp:0})
  state.observed=true
  save();hud()
}
function takeControl(){
  lab?.cancel()
  if(!watch.on)return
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
  if(!lab||!watch.on||watch.paused||document.hidden||modal.open||activeRun)return
  const dt=watch.stamp?Math.min(.25,(now-watch.stamp)/1000):0
  watch.stamp=now
  if(watch.delay>0){watch.delay-=dt*watch.speed;return}
  if(lab?.walker.moving)return
  const n=node()
  if(watch.phase!==n.index){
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
    wearItem();watch.delay=1.3;return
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
  const run={cycle,review,elapsed:0,paused:false,speed:watch.on?watch.speed:1,render,resetClock}
  activeRun=run
  lab?.cancel();dismiss();detachPreview()
  $('#room').classList.add('running')
  $('#run').hidden=false
  $('#machine').textContent=(review?'回放 · ':'')+two(n.index+1)+' · '+n.title
  $('#machineRate').innerHTML=`<span>${n.tool}　·　</span>${review?'已计入':'本步约'} ${dollars(quote(n))}<span>${n.key==='probe'?'（含双扫描）':''}</span>`
  $('#microPanel').hidden=cycle.kind==='air'
  $('#abort').textContent=review?'返回记录':watch.on?'接管并调整':'停止并调整'
  if(cycle.kind!=='air'){mountMicro(n,p);setupClip(run)}
  $('#pause').focus({preventScroll:true})
  tone();updateSound()
  let last=0,frameID,lastPhase='',lastLab
  const room=$('#run'),panel=$('#microPanel'),controls=$('.controls'),banner=$('.run-name')
  // These bounds only change on reflow. Do not force layout reads in every camera frame.
  function measure(){
    if(activeRun!==run)return
    const head=controls.offsetHeight,height=banner.offsetHeight
    room.style.setProperty('--control-h',head+'px')
    room.style.setProperty('--banner-h',height+'px')
    if(!panel.classList.contains('expanded')){
      run.layout={width:panel.offsetWidth,height:panel.offsetHeight,head,banner:height}
    }
    if(run.paused||modal.open)render()
  }
  const layoutObserver=new ResizeObserver(measure)
  for(const el of [controls,panel,banner])layoutObserver.observe(el)
  function render(){
    if(activeRun!==run)return
    const f=cycle.frame(run.elapsed)
    if(lab)lab.inspect(cycle,f)
    else schematic(cycle,f)
    if(cycle.kind!=='air')renderMicro(cycle,f)
    lastLab=lab
    if(lastPhase!==f.phase){
      $('#motion').textContent=f.phase
      lastPhase=f.phase
    }
    $('#progress').value=f.ratio
    $('#percent').textContent=Math.floor(f.ratio*100)+'%'
    $('#readout').textContent=f.status
    $('#left').textContent=run.paused?'已暂停':'剩余 '+Math.ceil((cycle.length-run.elapsed)/run.speed)+' 秒'
    $('#pause').textContent=run.paused?'继续':'暂停'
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
    if(!document.hidden&&!run.paused&&!modal.open){
      const dt=last?Math.max(0,Math.min(.25,(now-last)/1000)):0
      run.elapsed=Math.min(cycle.length,run.elapsed+dt*run.speed)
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
    run.paused=!run.paused
    if(watch.on){watch.paused=run.paused;$('#watchPause').textContent=watch.paused?'继续':'暂停'}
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
  measure();render();frameID=requestAnimationFrame(tick)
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
