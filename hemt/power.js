// One supply for all four courses. The wall controls, HUD and observer share it.
const panelStop={x:1.64,z:10.27,yaw:0}
function needsPanel(){
  return !state.power.main&&node().key==='suit'
}
function navigationStop(i){
  return i===8&&node().key==='suit'&&(!state.power.main||watch.startup)?panelStop:approach[i]
}
function supplyLabel(){
  return !state.power.main?'总闸断开':state.power.lights?'照明已开':'照明已关'
}
function syncPower(){
  const {main,lights}=state.power,live=main&&lights
  const text=supplyLabel()
  $('#room').dataset.power=main?live?'lit':'dim':'off'
  for(const b of [$('#power'),$('#runPower')]){
    ui.attr(b,'title','配电箱 · '+text+' (P)')
    ui.attr(b,'aria-label',ui.sourceTitle(b))
  }
  ui.write($('#power span'),main?'配电箱':'总闸')
  ui.attr($('#quickLight'),'title',main?(live?'关灯':'开灯')+' (L)':'请先合上总电闸')
  ui.attr($('#quickLight'),'aria-label',ui.sourceTitle($('#quickLight')))
  $('#quickLight').setAttribute('aria-pressed',live)
  if(activeRun){
    for(const id of ['progress','speed','replay'])$('#'+id).disabled=!main||!!activeRun.recording
    ui.attr($('#pause'),'title',main?'':'供电中断，打开配电箱')
  }
  if(!$('#breaker'))return
  $('#breaker').setAttribute('aria-checked',main)
  ui.attr($('#breaker'),'aria-label',main?'断开总电闸':'合上总电闸')
  $('#lightSwitch').setAttribute('aria-checked',live)
  $('#lightSwitch').disabled=!main
  ui.attr($('#lightSwitch'),'aria-label',live?'关闭室内照明':'打开室内照明')
  ui.write($('#mainsText'),main?'已合闸':'已断开')
  ui.write($('#lightText'),live?'已开启':main?'已关闭':lights?'等待供电':'未通电')
  ui.write($('#powerStatus'),main?'已送电':'应急照明')
  ui.write($('#supplyNote'),!main?
    (activeRun?'工艺已停在当前帧。合闸后可从这里继续，费用和进度不变。':
      watch.on&&!watch.startup?'旁观已停下。合闸后关闭面板继续。':'先向上合闸，再打开顶灯。断电时保留应急照明与地面引导。'):
    live?'照明和设备已通电。关灯后工艺可以继续。':'设备已通电。打开室内照明可点亮顶灯、风淋灯和更衣柜灯。')
  const button=$('#powerClose')
  ui.write(button,main?(activeRun?(activeRun.paused?'返回暂停画面':'返回工艺现场'):watch.on?'返回旁观':node().key==='suit'?'返回更衣区':'返回现场'):'保留断电状态')
}
function setSupply(which,value,automatic=false){
  const supply=state.power
  if(which==='lights'&&!supply.main)return
  if(supply[which]===value)return
  clearTimeout(notifier);$('#toast').hidden=true
  supply[which]=value
  if(!automatic&&which==='main')watch.startup=null
  if(!supply.main){
    if(activeRun?.recording)activeRun.recording.cancel()
    if(!watch.on)lab?.cancel()
  }
  if(!automatic&&!modal.open&&which==='main')toast(value?'已合闸 · '+(supply.lights?'照明已恢复':'可按 L 开灯'):'已断电 · 应急照明开启')
  watch.stamp=0
  activeRun?.resetClock()
  hud();syncPower();save();updateSound()
  lab?.powerChanged?.()
  activeRun?.render()
  if(state.audio){
    tone(which==='main'?value?212:106:value?690:475,.09,.075)
    if(which==='main')setTimeout(()=>tone(value?372:180,.04,.043),65)
  }
}
function toggleCeiling(){
  if(!state.power.main){powerPanel();return}
  setSupply('lights',!state.power.lights)
  if(!modal.open)toast(supplyLabel())
}
function powerPanel(){
  if(modal.open)return
  show('实验室配电箱',`<div class="feed-strip"><span><i></i> <b id="powerStatus"></b></span><span>DB–01　/　教学模拟</span></div>
    <div class="switchplate">
      <button type="button" id="breaker" role="switch" aria-checked="false">
        <span class="breaker-track" aria-hidden="true"><b>I</b><i></i><b>O</b></span>
        <span><strong>总电闸</strong><small id="mainsText"></small></span>
      </button>
      <div class="branches">
        <button type="button" id="lightSwitch" role="switch" aria-checked="false">
          <span>室内照明<small id="lightText"></small></span><i class="rocker"></i>
        </button>
        <div class="line-state"><i></i>设备供电</div>
        <div class="line-state emergency"><i></i>应急照明</div>
      </div>
    </div>
    <p id="supplyNote" role="status"></p>
    <button class="secondary" id="powerClose"></button>`,'distribution')
  $('#breaker').onclick=()=>setSupply('main',!state.power.main)
  $('#lightSwitch').onclick=toggleCeiling
  $('#powerClose').onclick=dismiss
  syncPower()
  ;(state.power.main?$('#lightSwitch'):$('#breaker')).focus({preventScroll:true})
}
// This is a visible preflight, independent of the wafer step counter and prices.
function startSupply(){
  if(node().key==='suit'){
    lab.stop()
    if(!lab.walker.walk(panelStop))return false
  }
  watch.startup={part:0}
  watch.delay=.72
  return true
}
function observeSupply(){
  const prep=watch.startup
  if(!prep||lab.walker.moving)return
  if(prep.part===0){
    prep.part++
    setSupply('main',true,true)
    ui.write($('#phase'),'准备 00　·　设备通电')
    ui.write($('#task'),'打开室内照明')
    ui.write($('#objective'),'总闸已合上，正在接通室内照明。')
  }else if(prep.part===1){
    prep.part++
    setSupply('lights',true,true)
    ui.write($('#task'),'供电准备完成')
    ui.write($('#objective'),'实验室照明和设备均已通电。')
  }else{
    watch.startup=null;watch.phase='';hud();return
  }
  watch.delay=1.54
}
