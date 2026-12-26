const $=s=>document.querySelector(s)
const icons={
  power:'M12 2v10M6.3 5.4a9 9 0 1 0 11.4 0',
  bulb:'M9 17h6m-6 0c0-3-4-3.6-4-8a7 7 0 1 1 14 0c0 4.4-4 5-4 8m-6 2.5h6M11 22h2',
  tune:'M4 6h6m4 0h6M4 12h2m4 0h10M4 18h10m4 0h2M10 4v4m-4 2v4m8 2v4',
  video:'M3 5h12v14H3zM15 10l6-4v12l-6-4M9 8v8m-3-3 3 3 3-3',
  down:'M6 9l6 6 6-6',camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',direction:'M12 2 21 21 12 16 3 21 12 2Z',
  layers:'m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',play:'M6 4l14 8-14 8z',replay:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',close:'M6 6l12 12M6 18L18 6',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.2c-1 .8-2 1-2 2.7M12 17h.01',
  settings:'M10 2h4l.6 2.5 1.8.8 2.4-1.2 2.3 3.6-1.9 1.9.3 2.4 2 1.5-1.6 4-2.6-.2-1.6 1.4-.3 2.5-4.3.5-1.2-2.4-2-.8-2.4 1.1-2.6-3.4 1.5-2.1-.3-2.4L2 10.3l1.4-4 2.8.1 1.6-1.3L8 3zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
  full:'M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5',
  mouse:'M5 9a7 7 0 1 1 14 0v6a7 7 0 0 1-14 0zM12 6v4',
  muted:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5M16 15l5-5',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  arrow:'M4 12h16M14 6l6 6-6 6'
}
const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const two=n=>String(n).padStart(2,'0')
const mainButton=label=>`<button class="primary" id="confirm">${label} ${icon('arrow')}</button>`
const systemTheme=matchMedia('(prefers-color-scheme:dark)'),motionReduced=matchMedia('(prefers-reduced-motion:reduce)')
const modal=$('#modal')
const watch={on:false,paused:false,speed:2,delay:0,phase:'',stamp:0,startup:null,fitting:false}
const prefs={language:'zh-CN',theme:'dark',font:16,size:'fit',audio:false,volume:24,music:true,camera:'first',cameraChosen:false,quality:'auto',arrows:'look'}
const fresh=()=>({stage:0,step:0,kit:0,p:defaults(),pose:null,scans:0,previous:null,answer:null,observed:false,sampleId:null,unit:'density'})
let lab,suspendedLab,activeRun=null,near=false,storage=true,notifier,journey=routes.hemt
let state={...fresh(),...prefs,power:{main:false,lights:false},family:'hemt',runs:{},history:[],serial:1}
const node=()=>journey[state.stage]
const locationId=()=>node().station
const kitLevel=()=>node().key==='suit'?state.kit:node().key==='change'?5-state.kit:state.stage<journey.length-2?5:0
const validFamily=id=>Object.hasOwn(families,id)
function normalize(p){
  const result=defaults()
  for(const [key,f] of Object.entries(params)){
    const v=p?.[key]
    if(Number.isFinite(v)&&v>=f.lo&&v<=f.hi&&(!f.labels||Number.isInteger(v)))result[key]=v
  }
  return result
}
function restoreRun(s,id){
  if(!s||!Number.isInteger(s.stage)||!routes[id][s.stage])return fresh()
  const n=routes[id][s.stage]
  return {...fresh(),stage:s.stage,step:n.step,p:normalize(s.p),pose:s.pose||null,
    kit:Number.isInteger(s.kit)&&s.kit>=0&&s.kit<5?s.kit:0,
    scans:[0,1,2,3].includes(s.scans)?s.scans:0,previous:s.previous?normalize(s.previous):null,
    sampleId:Number.isSafeInteger(s.sampleId)&&s.sampleId>0?s.sampleId:null,
    answer:Number.isInteger(s.answer)?s.answer:null,observed:s.observed===true,unit:s.unit==='mA'?'mA':'density'}
}
function restore(){
  let s
  try{
    for(const key of ['waferlab.v3','waferlab.v2','waferlab.v1']){
      try{s=JSON.parse(localStorage.getItem(key))}catch(e){if(e.name!=='SyntaxError')throw e}
      if(!s)continue
      if(key.endsWith('v1'))s={...s,stage:0,kit:0,scans:0,previous:s.step===8?s.p:null}
      break
    }
  }catch{storage=false}
  if(!s)return
  // Existing coursework started before a separate distribution panel existed.
  state.power={main:s.power?.main!==false,lights:s.power?.lights!==false}
  const id=validFamily(s.family)?s.family:'hemt'
  journey=routes[id]
  Object.assign(state,restoreRun(s,id),{family:id})
  for(const k of Object.keys(families))if(s.runs?.[k])state.runs[k]=restoreRun(s.runs[k],k)
  if(Array.isArray(s.history))state.history=s.history.filter(h=>h&&h.p).map((h,i)=>({
    serial:Number.isSafeInteger(h.serial)?h.serial:s.history.length-i,
    family:validFamily(h.family)?h.family:'hemt',p:normalize(h.p),on:Number(h.on)||0,
    score:Number(h.score)||0,answer:Number.isInteger(h.answer)?h.answer:null,
    observed:h.observed===true,paid:Number(h.paid)||0
  }))
  for(const [k,run] of [[id,state],...Object.entries(state.runs)]){
    if(routes[k][run.stage].key==='done'&&!run.sampleId)run.sampleId=state.history.find(h=>h.family===k)?.serial||null
  }
  state.serial=state.history.reduce((next,h)=>Math.max(next,h.serial+1),Math.max(1,Number(s.serial)||1))
  for(const [key,values] of Object.entries({language:['zh-CN','en','ja'],theme:['light','dark','auto'],size:['fit','compact','wide'],font:[14,16,18],
    arrows:['move','look'],quality:['low','auto','high'],audio:[true,false],music:[true,false]}))
    if(values.includes(s[key]))state[key]=s[key]
  // Old saves wrote the third-person default on every page hide, even without user input.
  if(s.cameraChosen===true&&['first','third'].includes(s.camera)){
    state.camera=s.camera;state.cameraChosen=true
  }
  if(Number.isFinite(s.volume))state.volume=Math.max(0,Math.min(100,s.volume))
}
restore()
let rfPromise
function ensureRF(){
  if(typeof RF018!=='undefined')return Promise.resolve()
  if(!rfPromise)rfPromise=new Promise((resolve,reject)=>{
    const s=document.createElement('script')
    s.src='data/rf018-dc.js'
    s.onload=()=>typeof RF018!=='undefined'?resolve():reject(new Error('数据格式不正确'))
    s.onerror=()=>{rfPromise=null;reject(new Error('缺少 data/rf018-dc.js，请保留 data 目录。'))}
    document.head.append(s)
  })
  return rfPromise
}
function save(){
  const walker=lab?.walker
  if(walker)state.pose={...walker.actor}
  try{localStorage.setItem('waferlab.v3',JSON.stringify(state))}
  catch{if(storage)toast('本地存储不可用，进度仅在本次会话中有效。');storage=false}
}
function toast(msg){
  clearTimeout(notifier)
  ui.write($('#toast'),msg);$('#toast').hidden=false
  notifier=setTimeout(()=>$('#toast').hidden=true,2600)
}
let audioCtx,mixer,ambience,melody
function updateSound(){
  if(state.audio&&!audioCtx&&window.AudioContext){
    audioCtx=new AudioContext()
    mixer=audioCtx.createGain();mixer.connect(audioCtx.destination)
    ambience=audioCtx.createGain();ambience.gain.value=.035;ambience.connect(mixer)
    for(const hz of [52,104.25,157]){
      const hum=audioCtx.createOscillator();hum.frequency.value=hz;hum.connect(ambience);hum.start()
    }
    const seq=[330,493.88,659.25,440,369.99,554.37,440,293.66]
    let k=0
    melody=setInterval(()=>{
      if(state.audio&&state.music&&!document.hidden&&audioCtx.state==='running')tone(seq[(k++)%seq.length],.023,1.3)
    },820)
  }
  if(!audioCtx)return
  if(state.audio&&audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})
  mixer.gain.setTargetAtTime(state.audio&&!document.hidden?state.volume/100:0,audioCtx.currentTime,.03)
  const level=!state.power.main?0:activeRun&&!activeRun.paused&&!modal.open?(activeRun.cycle.kind==='air'?.21:.08):.025
  ambience.gain.setTargetAtTime(level,audioCtx.currentTime,.06)
}
function tone(freq=780,gain=.17,time=.19){
  if(!state.audio||!audioCtx)return
  const s=audioCtx.createOscillator(),g=audioCtx.createGain()
  s.frequency.value=freq;g.gain.value=gain;g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+time)
  s.connect(g).connect(mixer);s.start();s.stop(audioCtx.currentTime+time+.01)
}
function cameraLabel(){
  const third=state.camera==='third'
  ui.write($('#camera span'),third?'第三人称':'第一人称')
  ui.attr($('#camera'),'aria-label',third?'切换到第一人称':'切换到奶龙第三人称')
  $('#camera').setAttribute('aria-pressed',third)
  $('#room').dataset.camera=state.camera
}
function apply(){
  document.documentElement.dataset.theme=state.theme==='auto'?(systemTheme.matches?'dark':'light'):state.theme
  document.documentElement.style.fontSize=state.font+'px'
  $('#room').dataset.size=state.size
  $('#audio').innerHTML=icon(state.audio?'sound':'muted')
  ui.attr($('#audio'),'title',state.audio?'关闭音效':'开启音效')
  ui.attr($('#audio'),'aria-label',ui.sourceTitle($('#audio')))
  cameraLabel()
  if(watch.fitting)wardrobeMirror(true)
  syncPower()
  // Apply control heights before the first paint at the new type size.
  activeRun?.measure()
  lab?.refresh()
}
function show(title,html,layout=''){
  lab?.stop()
  detachPreview();plotResize?.disconnect()
  modal.className=layout
  ui.write($('#title'),title)
  ui.html($('#body'),html)
  if(!modal.open)modal.showModal()
  if(activeRun)updateSound()
  modal.scrollTop=0;$('#close').focus({preventScroll:true})
}
function dismiss(){if(modal.open)modal.close()}
$('#close').onclick=dismiss
// The click following a touch release must not dismiss a dialog just opened by that touch.
let onBackdrop=false
function outsideDialog(e){
  const r=modal.getBoundingClientRect()
  return e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
}
modal.addEventListener('pointerdown',e=>onBackdrop=outsideDialog(e))
modal.addEventListener('click',e=>{
  if(onBackdrop&&outsideDialog(e))dismiss()
  onBackdrop=false
})
modal.addEventListener('close',()=>{
  if(modal.open)return
  detachPreview();plotResize?.disconnect()
  if(watch.fitting)wardrobeMirror(true)
  $('#body').replaceChildren()
  if(activeRun){
    activeRun.resetClock()
    // A paused run has no animation frame to apply camera or quality changes.
    if(activeRun.paused)activeRun.render()
    updateSound()
  }
  watch.stamp=0
})
function settings(){
  const select=(key,name,values)=>`<label class="row">${name}<select id="${key}">${Object.entries(values).map(([k,v])=>`<option value="${k}" ${state[key]==k?'selected':''}>${v}</option>`).join('')}</select></label>`
  show('实验室设置',`${activeRun||watch.on?'<div class="note">设置打开期间实验暂停，关闭后保持原来的播放状态。</div>':''}
    ${select('language','语言 / Language',{'zh-CN':'简体中文',en:'English',ja:'日本語'})}
    ${select('theme','界面主题',{dark:'夜间',light:'日间',auto:'跟随系统'})}
    ${select('font','字体大小',{14:'小',16:'标准',18:'大'})}
    ${select('size','默认窗口大小',{fit:'填满窗口',wide:'宽屏 · 1440 × 900',compact:'紧凑 · 1120 × 720'})}
    ${select('cameraMode','观察视角',{first:'第一人称',third:'第三人称 · 奶龙'}).replace(/(value="(first|third)")/g,(s,a,v)=>a+(state.camera===v?' selected':''))}
    ${select('quality','渲染质量',{low:'流畅',auto:'自动',high:'精细'})}
    ${select('arrows','方向键',{look:'环视',move:'行走'})}
    <label class="row">环境音效<input id="soundToggle" type="checkbox" ${state.audio?'checked':''}></label>
    <label class="row">背景音乐<input id="musicToggle" type="checkbox" ${state.music?'checked':''}></label>
    <label class="row" for="volume">音量 <output id="level">${state.volume}%</output></label>
    <input type="range" id="volume" min="0" max="100" value="${state.volume}">
    <small>窗口大小限制实验区最大尺寸，全屏时自动铺满。${storage?'设置和已完成步骤自动保存。':'进度仅在本次会话中有效。'}</small>
    ${activeRun?'':'<button class="secondary" id="viewDragon">奶龙试衣镜 · 查看模型与步态</button>'}
    <a class="link" target="_blank" rel="noopener noreferrer" href="https://etherealnymph.github.io/web-projects/index.html">作者 Etherealnymph ${icon('arrow')}</a>
    <button class="danger" id="reset" ${activeRun?'disabled':''}>重置当前实验</button>`)
  $('#language').onchange=async e=>{
    const control=e.currentTarget
    control.disabled=true
    try{
      await ui.change(control.value)
      state.language=ui.code
      save()
      lab?.languageChanged?.();suspendedLab?.languageChanged?.()
      hud();lab?.refresh()
      if(activeRun){activeRun.measure();activeRun.render()}
    }catch(err){
      control.value=state.language
      toast(err.message)
    }finally{control.disabled=false}
  }
  for(const key of ['theme','font','size','cameraMode','quality','arrows'])$('#'+key).onchange=e=>{
    if(key==='cameraMode')state.cameraChosen=true
    state[key==='cameraMode'?'camera':key]=key==='font'?Number(e.target.value):e.target.value
    apply();save()
    if(key==='quality')lab?.resize()
  }
  $('#soundToggle').onchange=e=>{state.audio=e.target.checked;apply();updateSound();save();tone()}
  $('#musicToggle').onchange=e=>{state.music=e.target.checked;save()}
  $('#volume').oninput=e=>{state.volume=+e.target.value;$('#level').textContent=state.volume+'%';updateSound();save()}
  if($('#viewDragon'))$('#viewDragon').onclick=()=>dragonStudio(settings)
  $('#reset').onclick=()=>restart(false)
}
function help(){
  show('操作指南',`<h3>从 08:00 到 17:00，完成一片器件</h3>
    <p>点击器件名切换工艺。更衣后走进风淋室，在格栅中央启动风淋。内门开启后领取晶圆，按编号加工。双扫描后到出口刷卡，换回常服并前往分析电脑。</p>
    <div class="note">WASD、摇杆或点地面行走，拖动或方向键环视，V 切换视角，C 打开奶龙试衣镜，E 或空格交互，M 打开路线。点击方向标可沿地面箭头自动前往，按移动键随时接管。设置里可将方向键切为行走。</div>
    <p>实验前先点击更衣柜右侧的配电箱，或按 P 打开控制面板。合闸后可按 L 开关顶灯。断电会停住设备，合闸并关闭面板后回到原进度。全程旁观会自动完成第一次送电。</p>
    <p>全程旁观会自动穿戴、过门、加工、测量与判读。旁观按钮右侧可预设尚未执行的工艺参数。舱门关闭后镜头自动靠近。帧率较低时会放慢短动作。按 Esc 暂停设备，拖动进度条回看。停止调整会放弃本次未完成的加工。</p>
    <p>放大图与舱内共用时间轴，可拖动三维模型或切换截面与俯视。点击图内放大键看大图。实验记录支持免费回放，浏览器支持录制时还可保存本步器件视频。</p>
    <p>预设参数或分析时，在 HEMT 与平面 MOS 的「整管」页点 S、G、D 可高亮对应电极。平面 MOS 的局部图放大一个栅指，整管图显示全部栅指的并联方式。</p>
    <h3>实验目标与评分</h3>
    <p>HEMT 目标为 1 A/mm 和开关比 100。VDS = 5 V 时分别取 VGS = 0 V、−6 V 的电流。开关比合格后，导通电流密度乘 10 并四舍五入，最高 200 分。判读正确另加 20 分，错误保留器件分。旁观记录单独标识。</p>
    <details><summary>课程模型与失效条件</summary><p>HEMT 应变指标为间隔层厚度加上势垒厚度乘铝组分的平方，上限 4 nm。缺少势垒、首层接触金属不合适，或退火温度不在 [720, 840) °C 内时，课程判作失效。台面过浅和栅宽不足会留下旁路电流。</p>
    <p>平面 MOS 的扫描来自 rf018.scs 经转换后的 ngspice 直流仿真。FinFET 与 GAA 使用独立教学近似。三维结构、加工机时、预算与故障边界仅用于教学，不可用作实际设备配方。</p></details>
    <button class="secondary" id="costInfo">美元报价与来源</button>
    <a class="link" href="https://okumura-lab.github.io/hemt/" target="_blank" rel="noopener noreferrer">奥村研究室原站 · 日语 / 英语 ${icon('arrow')}</a>
    <small>WaferLab 2.0 · 图标和界面由 Etherealnymph 制作</small>`)
  $('#costInfo').onclick=priceInfo
}
// Steering uses pointer capture. Do not let the same touch start a browser
// fling that suppresses the tap immediately following joystick release.
$('#stick').addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
$('#camera').onclick=()=>{
  state.camera=state.camera==='first'?'third':'first'
  state.cameraChosen=true
  apply();save()
}
$('#help').onclick=help
$('#power').onclick=$('#runPower').onclick=powerPanel
$('#quickLight').onclick=toggleCeiling
$('#audio').onclick=()=>{state.audio=!state.audio;apply();updateSound();save();tone();toast(state.audio?'环境音效已开启':'音效已关闭')}
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await $('#room').requestFullscreen()}
  catch{toast('当前浏览器无法切换全屏')}
}
$('#settings').onclick=$('#runSettings').onclick=()=>{if(!modal.open)settings()}
$('#map').onclick=$('#route').onclick=route
$('#sample').onclick=sample
$('#family').onclick=chooseFamily
$('#price').onclick=priceInfo
$('#action').onclick=$('#target').onclick=()=>use()
$('#director').onclick=()=>navigate()
$('#observe').onclick=startWatch
$('#preset').onclick=preset
$('#watchPause').onclick=()=>!state.power.main&&!watch.startup?powerPanel():pauseWatch()
$('#watchSpeed').onclick=changeSpeed
$('#takeover').onclick=takeControl
addEventListener('keydown',e=>{
  if(!lab||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  if(modal.open){
    if($('#breaker')&&e.code==='KeyP'){e.preventDefault();dismiss()}
    else if($('#breaker')&&e.code==='KeyL'&&state.power.main){e.preventDefault();toggleCeiling()}
    return
  }
  if(e.code==='KeyP'){e.preventDefault();powerPanel();return}
  if(e.code==='KeyL'){e.preventDefault();toggleCeiling();return}
  if(activeRun){
    if(e.code==='Escape'||e.code==='Space'&&e.target===document.body){
      e.preventDefault();$('#pause').click()
    }
    return
  }
  if(e.code==='KeyC')dragonStudio()
  if(e.code==='KeyV'&&!lab.plan)$('#camera').click()
  if(e.code==='KeyM')route()
  if(e.code==='Escape'){
    if(watch.on)pauseWatch()
    else lab?.cancel()
  }
  if(e.code==='KeyE'||(e.code==='Space'&&!e.target.closest('button,a,input,select'))){
    e.preventDefault();use()
  }
})
systemTheme.addEventListener('change',apply)
addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();if(audioCtx)updateSound();watch.stamp=0})
document.addEventListener('pointerdown',()=>{if(state.audio)updateSound()},{once:true})
function sceneAvailable(ok){
  $('#room').classList.toggle('offline',!ok)
  $('#fallback').hidden=ok
  if(!ok){$('#target').hidden=true;$('#director').hidden=true}
  hud()
}
function showFloorPlan(source,walker){
  lab=makeFloorPlan(use,position,source,walker)
  ui.write($('#fallback'),'二维俯视 · 三维渲染不可用')
  sceneAvailable(false)
}
$('#view').addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  if(!lab||lab.plan)return
  lab.stop();save()
  suspendedLab=lab
  // Both renderers use one walker, including in-flight paths and partially opened doors.
  showFloorPlan(suspendedLab)
  if(watch.on&&!watch.paused)pauseWatch()
  else if(activeRun&&!activeRun.paused&&state.power.main)$('#pause').click()
  activeRun?.render()
  toast('已切到二维俯视，可继续行走和实验。')
})
$('#view').addEventListener('webglcontextrestored',()=>{
  // Three.js also handles this event. Wait for it to rebuild the renderer.
  requestAnimationFrame(()=>{
    if(!suspendedLab)return
    lab.dispose()
    lab=suspendedLab;suspendedLab=null
    lab.stop();lab.resize();sceneAvailable(true)
    activeRun?.render()
    toast('三维渲染已恢复')
  })
})
function entryWalker(){
  const w=newWalker(node(),state.pose),canvas=$('#view')
  if(!state.pose&&node().key==='suit'&&canvas.clientWidth<canvas.clientHeight)
    w.actor.yaw=state.power.main?.24:.042
  return w
}
// The last deferred script supplies Three.js. The controls and the shared
// walking simulation can already run on a slow connection or without WebGL.
function enterScene(){
  if(!window.THREE){
    ui.write($('#fallback'),'二维俯视 · 三维渲染不可用')
    return
  }
  if(lab.steering()){
    requestAnimationFrame(enterScene)
    return
  }
  const plan=lab
  plan.dispose()
  try{lab=makeLab($('#view'),use,position,plan.walker)}
  catch(err){
    console.warn('三维场景不可用',err)
    showFloorPlan(null,plan.walker)
    return
  }
  sceneAvailable(true)
  upgradeMicroscope()
  if(activeRun){activeRun.resetClock();activeRun.render()}
  watch.stamp=0
}
async function boot(){
  const engine=new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}))
  // A resumed RF lesson may need both independent local data files.
  const rfLoad=state.family==='mos'?ensureRF().catch(err=>err):null
  if(state.language!=='zh-CN'){
    try{await ui.change(state.language)}
    catch(err){state.language='zh-CN';toast(err.message)}
  }
  apply()
  if(rfLoad){
    const error=await rfLoad
    if(error){toast(error.message);selectFamily('hemt')}
  }
  lab=makeFloorPlan(use,position)
  near=lab.walker.nearby(locationId(),navigationStop(locationId()))
  ui.write($('#fallback'),'三维场景加载中 · 可先操作')
  sceneAvailable(false)
  $('#room').inert=false
  engine.then(enterScene)
  requestAnimationFrame(watchTick)
  if(!storage)toast('当前浏览器未开放本地存储，进度仅在本次会话中有效。')
}
boot()
