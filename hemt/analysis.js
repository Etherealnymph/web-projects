// I in mA, dimensions in µm for the A/mm normalization. PMOS plots use magnitudes.
const rfCache=new Map()
function rfInfo(p){
  const {corner:c,polarity:d,rfLength:l,rfWidth:w,fingers:f}=p
  const index=(((c*2+d)*4+l)*3+w)*3+f
  if(!rfCache.has(index)){
    const s=atob(RF018.traces[index]),v=new DataView(Uint8Array.from(s,c=>c.charCodeAt(0)).buffer)
    const curves=Array.from({length:5},(_,j)=>Array.from({length:121},(_,i)=>v.getFloat32(4*(121*j+i),true)))
    const length=RF018.lengths[l],width=RF018.widths[w]*RF018.fingers[f]
    const label=`${RF018.devices[d]} · ${RF018.corners[c].toUpperCase()} · L ${length*1000} nm · ${RF018.fingers[f]} × ${RF018.widths[w]} µm`
    rfCache.set(index,{curves,width,length,label})
  }
  return rfCache.get(index)
}
function scanSpec(family=state.family,p=state.p){
  if(family==='hemt')return {low:-6,high:0,drain:5,max:6,gates:[0,-1,-2,-3]}
  const supply=family==='mos'?1.8:.75
  return {low:0,high:supply,drain:supply,max:supply,gates:[supply,supply*.75,supply*.5,supply*.25],pmos:family==='mos'&&p.polarity===1}
}
// History can be browsed before the RF samples have been loaded.
function modelWidth(family,p){
  switch(family){
    case 'hemt':return p.gateWidth
    case 'mos':return [1.5,4,8][p.rfWidth]*[1,8,64][p.fingers]
    case 'fin':return p.fins*2*(p.finH+p.finW/2)/1000
    case 'gaa':return 2*p.sheets*(p.sheetW+p.sheetH)/1000
  }
}
function model(p,family=state.family){
  const {low,high,drain}=scanSpec(family,p)
  let vth,id,width,err='',bypass=false,curves
  if(family==='mos'){
    const rf=rfInfo(p)
    width=rf.width;curves=rf.curves
    // Constant current extraction at 100 nA × W/L. Vth here is not a BSIM card parameter.
    const criterion=.0001*width/rf.length
    const j=curves[0].findIndex(v=>v>=criterion)
    const t=curves[0]
    vth=j<=0?0:.015*(j-1+(criterion-t[j-1])/(t[j]-t[j-1]))
    id=(vg,vd)=>{
      const k=vd===1.8?0:1+RF018.gates.findIndex(g=>Math.abs(g-vg)<1e-6)
      if(!k&&vd!==1.8)throw Error('未采样的 RF 偏置')
      return curves[k][Math.max(0,Math.min(120,Math.round((k?vd:vg)/.015)))]
    }
  }else if(family==='hemt'){
    width=p.gateWidth
    const strain=p.spacer+p.barrier*(p.al/100)**2
    if(!p.al||!p.barrier)err='样片缺少 AlGaN 势垒，沟道无法形成。'
    else if(strain>4+1e-9)err='应变指标超出了本课程的 4 nm 上限。'
    else if(p.metal===2)err='Ni / Au 作为源漏金属时，模型无法形成良好欧姆接触。'
    else if(p.temp<720||p.temp>=840)err='退火温度超出了教学模型的有效范围。'
    const charge=Math.min(1.35,(p.al/25)**.78*(p.barrier/25)**.38)
    vth=-1.25-1.48*charge+.23*(p.gate-1)+.08*p.gateMetal-.12*p.spacer
    bypass=p.depth<p.barrier+p.spacer||p.gateWidth<p.width
    const contact=[1,.87,.04,.66][p.metal]*(p.coverage/100)*(1-.22*Math.abs(p.offset))
    const thermal=[.63,1,.76][p.anneal]*(.31+.69*Math.min(1,Math.max(0,(p.temp-720)/100)))
    const strength=11.4*charge*thermal*contact*(1+.49*p.spacer)*Math.min(p.width,width)*
      Math.exp(-.34*(p.length-.5)-.41*(p.access-.5)-.036*(p.gap-3)-.004*Math.max(p.depth-90,0))
    const leakage=(bypass?.19:0)+.00011+.078*Math.max(0,Math.abs(p.gateOffset)-p.access*.46)+(p.gateMetal===2?.014:0)
    id=(vg,vd)=>err?0:strength*(1/(1+Math.exp(-(vg-vth)/.326))*Math.tanh(vd/(1+.27*p.access))+leakage*vd/5)
  }else{
    const fin=family==='fin'
    width=modelWidth(family,p)
    const thickness=fin?p.finW:p.sheetH
    const control=thickness*p.eot/p.nanoL
    vth=(fin?.302:.273)+.052*(p.eot-.9)-.062*(control-.26)
    const scale=width*(fin?1.47:1.65)*(.9/p.eot)**.61*(20/p.nanoL)**.48
    id=(vg,vd)=>{
      const slope=.033+.018*control
      const over=slope*Math.log1p(Math.exp((vg-vth+.067*control*vd)/slope))
      return scale*(over/.48)**1.39*Math.tanh(vd/(.085+.55*over))*(1+.054*vd)+width*1e-7*vd
    }
  }
  const on=id(high,drain),off=id(low,drain)
  const ratio=off>0?on/off:0,density=on/width
  const points=ratio>=100?Math.min(200,Math.round(density*10)):0
  return {id,width,vth,on,off,density,ratio,points,err,bypass,curves}
}
function series(p,tab,family=state.family){
  const {id,curves}=model(p,family),s=scanSpec(family,p)
  return Array.from({length:121},(_,i)=>{
    const x=tab?i*s.max/120:s.low+i*(s.high-s.low)/120
    if(curves)return [x,...(tab?curves.slice(1).map(c=>c[i]):[curves[0][i]])]
    return [x,...(tab?s.gates.map(v=>id(v,x)):[id(x,s.drain)])]
  })
}
function diagnosis(m){
  if(state.family==='hemt'){
    const correct=m.err?3:m.bypass?0:m.ratio<100?1:2
    const reasons=['刻蚀过浅或栅宽小于台面宽度，栅外仍可能有导电通路。','栅极偏移或栅金属造成了较大的关断漏电。','负栅压耗尽栅下二维电子气，漏极电流随之降低。',m.err]
    return {correct,reason:reasons[correct],choices:['浅刻蚀或窄栅留下导电旁路','栅极偏移或栅金属引起高漏电','栅压控制二维电子气，沟道正常关断','样片或接触失效，无法形成导通电流']}
  }
  const answers={
    mos:['栅介质直接向漏极供给电流','绝对栅压增大形成反型层，漏电流上升','金属栅和硅衬底始终短接','器件靠 AlGaN 异质结形成二维电子气'],
    fin:['只有硅鳍的顶部导电','增加鳍数会缩短栅长','源漏被隔离介质完全断开','栅覆盖鳍的顶部和两侧，并联硅鳍增加有效宽度'],
    gaa:['栅环绕每层硅沟道，纳米片并联导电','SiGe 牺牲层是最终的栅金属','只在最上层纳米片上形成沟道','释放沟道时同时移去源极和漏极']
  }
  const choices=answers[state.family],correct={mos:1,fin:3,gaa:0}[state.family]
  return {choices,correct,reason:choices[correct]+'。'}
}
const score=m=>m.points+(state.answer===diagnosis(m).correct?20:0)
const concise=v=>String(Number(v.toFixed(4)))
const ratioLabel=m=>m.ratio===0?'未定义':m.ratio>1e5?m.ratio.toExponential(2):m.ratio.toFixed(1)
const goal=()=>state.family==='mos'?.3:1
function measurement(m){
  return `<div class="readings">
    <div>导通电流密度<b>${m.density.toFixed(3)} A/mm</b></div>
    <div>关断电流密度<b>${(m.off/m.width).toExponential(2)} A/mm</b></div>
    <div>开关比<b>${ratioLabel(m)}</b></div>
    <div>器件得分<b>${m.points} / 200</b></div></div>`
}
function plot(tab,ready){
  const c=$('#plot'),g=c.getContext('2d')
  const p=state.p,s=scanSpec(),density=state.unit==='density'
  const norm=inputs=>density?model(inputs).width:1
  const data=series(p,tab),prev=state.previous,old=prev?series(prev,tab):null
  const w=norm(p),oldW=prev?norm(prev):1
  const ceiling=Math.max(1e-3,...data.flatMap(r=>r.slice(1).map(v=>v/w)),...(old?old.map(r=>r[1]/oldW):[]))
  const mag=10**Math.floor(Math.log10(ceiling)),top=Math.ceil(ceiling/mag*2)*mag/2
  const colors=['#6ef5cf','#ffc568','#9cadff','#fc99db']
  const fmt=v=>String(+v.toPrecision(3))
  // Give a narrow screen more height for readable axis labels and a two-row legend.
  const compact=c.clientWidth<406,left=compact?166:115,right=compact?879:897
  const y0=compact?(tab?190:109):75,y1=compact?602:379,span=right-left
  const X=i=>left+i*span/120,Y=q=>y1-q*(y1-y0)
  c.height=compact?754:484
  g.fillStyle='#0b2136';g.fillRect(0,0,c.width,c.height)
  function text(t,x,y,color='#c6deec',align='center',size=23,max=940){
    g.fillStyle=color;g.textAlign=align;g.font=`${compact?size*1.72:size}px "Segoe UI","Microsoft YaHei",sans-serif`
    g.fillText(ui.text(t),x,y,max)
  }
  const bars=s.pmos?'|':''
  text(`${bars}ID${bars} (${density?'A/mm':'mA'})`,26,compact?58:42,'#e4f1ff','left',24)
  if(tab)s.gates.forEach((v,i)=>text(`${bars}VGS${bars} ${concise(v)} V`,compact?230+(i%2)*463:302+i*171,
    compact?106+49*Math.floor(i/2):42,colors[i],'center',21,compact?410:167))
  else text(`${bars}VDS${bars} ${s.drain} V`,875,compact?58:42,'#e4f1ff','right')
  g.strokeStyle='#34516a';g.lineWidth=compact?2.6:1.3
  for(let i=0;i<=4;i++){
    const y=Y(i/4)
    g.strokeRect(left,y,span,1);text(fmt(top*i/4),left-15,y+(compact?11:6),undefined,'right',23,left-23)
  }
  for(let i=0;i<=6;i++){
    const x=X(i*20);g.strokeRect(x,y0,1,y1-y0)
    text(concise(data[i*20][0]),x,compact?658:416,undefined,'center',23,span/6-7)
  }
  text((tab?'漏源电压 '+bars+'VDS':'栅源电压 '+bars+'VGS')+bars+' (V)',(left+right)/2,compact?722:462)
  function draw(rows,j,width,color,dash=false){
    g.beginPath();g.setLineDash(dash?[12,10]:[]);g.strokeStyle=color;g.lineWidth=(dash?3:4)*(compact?1.5:1)
    rows.forEach((row,i)=>g.lineTo(X(i),Y(row[j]/width/top)))
    g.stroke();g.setLineDash([])
  }
  if(old)draw(old,1,oldW,'#9dafbf',true)
  if(ready)for(let j=data[0].length-1;j>=1;j--)draw(data,j,w,colors[j-1])
  else text('等待扫描',X(60),Y(.5))
  ui.attr(c,'aria-label',(tab?'输出':'转移')+'特性曲线，用左右键查看测量点')
  const note=$('#compareNote')
  if(note)ui.write(note,'灰色虚线为对照片的首条曲线。'+(density?'两片分别按各自的有效宽度归一化。':'电流以 mA 显示。'))
  if(!ready)return
  const values=$('#pointValue'),unit=density?' A/mm':' mA',snapshot=document.createElement('canvas')
  snapshot.width=c.width;snapshot.height=c.height
  snapshot.getContext('2d').drawImage(c,0,0)
  let index=Number(c.dataset.index??120)
  function indicate(i){
    index=Math.max(0,Math.min(120,i));c.dataset.index=index
    const row=data[index],x=X(index)
    g.drawImage(snapshot,0,0)
    g.beginPath();g.moveTo(x,y0);g.lineTo(x,y1);g.lineWidth=compact?3:1.5;g.strokeStyle='#d9f8ff99';g.stroke()
    for(let j=1;j<row.length;j++){
      g.beginPath();g.arc(x,Y(row[j]/w/top),compact?10:6,0,Math.PI*2)
      g.fillStyle=colors[j-1];g.fill()
    }
    const items=row.slice(1).map((i,j)=>
      `<span><i style="background:${colors[j]}"></i>${tab?concise(s.gates[j])+' V → ':''}${(i/w).toPrecision(4)+unit}</span>`)
    ui.html(values,`<b>${bars}${tab?'VDS':'VGS'}${bars} ${concise(row[0])} V</b>${items.join('')}`)
  }
  c.onpointerdown=c.onpointermove=e=>{
    if(e.type==='pointermove'&&e.pointerType==='touch'&&!e.buttons)return
    const bounds=c.getBoundingClientRect()
    indicate(Math.round((((e.clientX-bounds.left)/bounds.width)*c.width-left)*120/span))
  }
  c.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault()
    indicate(e.key==='Home'?0:e.key==='End'?120:index+(e.key==='ArrowRight'?1:-1))
  }
  indicate(index)
}
function compareOptions(){
  const candidates=state.history.filter(h=>h.family===state.family&&h.serial!==state.sampleId)
  if(!candidates.length)return ''
  const matches=h=>state.previous&&Object.keys(params).every(k=>h.p[k]===state.previous[k])
  const chosen=candidates.find(matches)
  return `<label class="row compare">叠加对照<select id="compareSample">
    <option value="">仅本片</option>${state.previous&&!chosen?'<option selected value="prior">上一片</option>':''}
    ${candidates.map(h=>`<option value="${h.serial}" ${h===chosen?'selected':''}>#${two(h.serial)} · ${h.on.toPrecision(4)} mA</option>`).join('')}
  </select></label>`
}
function tabs(tab){
  return `<div class="tabs chartTabs">${['转移特性','输出特性'].map((label,i)=>`<button data-tab="${i}" aria-pressed="${i===tab}">${label} ${state.scans&(1<<i)?'✓':''}</button>`).join('')}<button id="unit" title="切换电流单位">${state.unit==='density'?'A/mm':'mA'}</button></div>
    <canvas id="plot" class="slide" width="940" height="484" tabindex="0" title="点击、移动指针或用左右键查看测量点"></canvas>
    ${state.scans&(1<<tab)?'<output id="pointValue" class="materialKey"></output>':''}
    ${compareOptions()}${state.previous?'<small id="compareNote"></small>':''}`
}
let plotResize
function bindTabs(tab,fn){
  const chart=$('#plot'),refresh=()=>plot(tab,!!(state.scans&(1<<tab)))
  refresh()
  plotResize?.disconnect()
  plotResize=new ResizeObserver(()=>{
    if(chart.isConnected&&(chart.clientWidth<406)!==(chart.height===754))refresh()
  })
  plotResize.observe(chart)
  const compare=$('#compareSample')
  if(compare)compare.onchange=()=>{
    const h=state.history.find(h=>h.serial===+compare.value&&h.family===state.family)
    state.previous=h?{...h.p}:null
    save();fn(tab)
  }
  document.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>{
    const next=+el.dataset.tab
    if(next===tab)return
    fn(next)
    $('#plot').style.setProperty('--from',next>tab?'18px':'-18px')
    $('[data-tab="'+next+'"]').focus({preventScroll:true})
  })
  $('#unit').onclick=()=>{
    state.unit=state.unit==='density'?'mA':'density'
    $('#unit').textContent=state.unit==='density'?'A/mm':'mA'
    plot(tab,!!(state.scans&(1<<tab)));save()
  }
}
function deviceViews(){
  const s=scanSpec()
  return `<details class="inspect-device"><summary>${state.family==='hemt'?'双指栅版图与能带':'器件结构与栅下能带'}</summary>
    ${previewHTML()}<canvas id="layout" width="820" height="319" aria-label="栅下导带与偏置示意"></canvas>
    <label for="bias">${s.pmos?'栅压绝对值':'栅源电压'}　<output id="biasText"></output></label>
    <input id="bias" type="range" value="${s.high}" min="${s.low}" max="${s.high}" step="${(s.high-s.low)/60}">
    <small>沿栅下垂直方向的定性能带图。拖动栅压观察 ${state.family==='hemt'?'二维电子气':'反型电荷'}的变化。</small></details>`
}
function bindDevice(){
  const p=state.p,g=$('#layout').getContext('2d'),m=model(p),s=scanSpec(),hemt=state.family==='hemt'
  const bias=$('#bias')
  $('.inspect-device').ontoggle=e=>{
    if(e.currentTarget.open)showPreview(journey.find(n=>n.key==='probe'),p)
    else detachPreview()
  }
  bias.oninput=()=>{
    const v=+bias.value
    $('#biasText').textContent=concise(v)+' V'
    function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
    function text(t,x,y,c='#d1ecff'){g.fillStyle=c;g.font='21px "Microsoft YaHei",sans-serif';g.textAlign='center';g.fillText(ui.text(t),x,y)}
    rect('#0a2135',0,0,820,319)
    const primary=hemt?'AlGaN':'栅介质',semi=hemt?'GaN':'Si',spacer=hemt&&p.spacer
    const edge=hemt?(p.barrier?195+p.barrier*1.8:55):242
    const end=edge+(spacer?80+p.spacer*16:0)
    const fraction=hemt&&(!p.al||!p.barrier)?0:1/(1+Math.exp(-(v-m.vth)/(hemt?.33:.046)))
    rect('#173e62',55,37,edge-55,231)
    if(spacer)rect('#5e5030',edge,37,end-edge,231)
    rect('#114654',end,37,719-end,231)
    if(edge>60)text(primary,(55+edge)/2,65)
    if(spacer)text('AlN',(end+edge)/2,65)
    text(semi,(end+770)/2,65);text('深度 →',711,300)
    text('能量 ↑',73,24);text('EF',731,s.pmos?129:170);text(s.pmos?'EV':'EC',735,s.pmos?235:92,'#ffd17b')
    const map=y=>s.pmos?314-y:y
    rect('#9ac0da',54,map(178),720,2)
    const valley=135+fraction*99
    g.beginPath();g.moveTo(55,map(84+fraction*41));g.lineTo(edge,map(valley-66))
    if(spacer){g.lineTo(edge,map(valley-115));g.lineTo(end,map(valley-85))}
    g.lineTo(end,map(valley));g.bezierCurveTo(end+34,map(valley),end+65,map(103),771,map(103))
    g.lineWidth=4;g.strokeStyle='#ffc360';g.stroke()
    for(let i=0;i<Math.floor(fraction*15);i++){
      g.beginPath();g.arc(end+11+i%5*8,map(189+Math.floor(i/5)*8),3.2,0,2*Math.PI)
      g.fillStyle='#64f3da';g.fill()
    }
    text(fraction>.35?hemt?'二维电子气':s.pmos?'空穴反型层':'电子反型层':'沟道耗尽',end+139,map(222),'#83ffdc')
  }
  bias.oninput()
}
function testing(tab=state.scans===1?1:0){
  const ready=state.scans&(1<<tab),s=scanSpec()
  const note=tab?`固定四组栅压，分别把漏压从 0 扫到 ${s.max} V。`:`固定漏压为 ${s.drain} V，栅压从 ${s.low} 扫到 ${s.high} V。`
  show('探针测试台',`${billLine(node())}${tabs(tab)}<p>${note}${s.pmos?'PMOS 显示绝对值。':''}每条曲线 121 点，步长 ${+((tab?s.max:s.high-s.low)/120).toPrecision(5)} V。</p>
    ${state.scans&1?measurement(model(state.p)):''}${deviceViews()}
    ${mainButton(!ready?'开始扫描':state.scans===3?'结束测量，准备离场':'切换到另一组测试')}`)
  bindTabs(tab,testing);bindDevice()
  $('#confirm').onclick=()=>!ready?runProbe(tab):state.scans!==3?testing(1-tab):finishProbe()
}
function quiz(tab=0){
  const m=model(state.p),q=diagnosis(m)
  show('分析电脑 · 判读曲线',`${billLine(node())}${tabs(tab)}${deviceViews()}${measurement(m)}
    <p>目标 ≥ ${goal()} A/mm，开关比 ≥ 100。根据数据选出最符合测量结果的解释。正确加 20 分，答错保留器件分。</p>
    <div class="answers">${q.choices.map((text,i)=>`<button data-answer="${i}" class="secondary">${'ABCD'[i]}　${text}</button>`).join('')}</div>`)
  bindTabs(tab,quiz);bindDevice()
  document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>finishAnalysis(+b.dataset.answer))
}
function finishAnalysis(answer){
  if(node().key!=='pc'||state.scans!==3)return
  state.answer=answer
  advance()
  if(watch.on){watch.on=watch.paused=false;hud()}
  report()
}
function report(tab=0){
  const m=model(state.p),s=scanSpec(),prev=state.previous&&model(state.previous),q=diagnosis(m)
  const correct=q.correct===state.answer
  const source=state.family==='mos'?`TSMC 180 RF · ${rfInfo(state.p).label}。rf018.scs，ngspice 46，25 °C。阈值采用 100 nA × W/L 恒流法提取，曲线为转换后子电路的离线直流仿真。`:
    '电学结果来自简化教学模型，不可用于工艺设定或定量预测。'
  show('实验报告 · '+families[state.family].name,`<div class="row"><strong class="good">${state.observed?'旁观演示':'实验完成'} · 17:00</strong><b>${score(m)} / 220 分</b></div>
    <div class="metrics"><div class="metric">导通电流<b>${m.on.toPrecision(4)} mA</b></div><div class="metric">${s.pmos?'阈值幅度':'阈值电压'}<b>${m.err?'—':m.vth.toFixed(3)+' V'}</b></div></div>
    ${tabs(tab)}${measurement(m)}
    <div class="note"><strong>${correct?'判读正确 +20 分':'判读未得分'}</strong>　${q.reason}<br>
      ${m.ratio>=100&&m.density>=goal()?'两项目标均已达到。':m.ratio<100?'开关比未达标或未定义，器件得分为零。':'导通电流密度未达标，尝试更改参数后再比较。'}
      ${prev?`对照片为 ${prev.on.toPrecision(4)} mA，本次变化 ${m.on-prev.on>0?'+':''}${(m.on-prev.on).toPrecision(3)} mA。`:''}</div>
    <small>导通取 ${s.high} V 栅压、关断取 ${s.low} V 栅压，漏压 ${s.drain} V。${s.pmos?'PMOS 为绝对值。':''}${source}</small>
    ${state.family==='mos'?`<details><summary>RF018 模型范围与转换说明</summary>
      <p>选用 1.8 V 射频子电路。五个工艺角、两种极性、四种沟道长度、三种单指宽度及三种指数量，共 360 组确定性扫描。各组按实际选择直接读取，未做尺寸插值。</p>
      <p>制程动画采用通用平面器件流程。工序演示时间不改变电学数据。模型转换未包含随机失配和部分 Spectre 参数。</p>
      <small>${RF018.notices.join(' ')}</small></details>`:''}
    ${deviceViews()}<div class="bill">累计参考费用 ${dollars(paid())}<button class="good" id="stepsLog">记录与回放 ${icon('next')}</button></div>
    <button class="primary" id="csv">导出曲线与参数 CSV</button><button class="secondary" id="rawCSV">导出归一化 I–V</button>
    <button class="secondary" id="shareScore">分享成绩</button><button class="secondary" id="again">再做一片</button>`,'report')
  bindTabs(tab,report);bindDevice()
  $('#stepsLog').onclick=()=>sample()
  $('#csv').onclick=()=>exportCSV(false)
  $('#rawCSV').onclick=()=>exportCSV(true)
  $('#shareScore').onclick=shareScore
  $('#again').onclick=()=>restart(true)
}
function shareScore(){
  const text=ui.text(`我在晶圆工坊${state.observed?'旁观完成了':'完成了'} ${families[state.family].name} 实验，获得 ${score(model(state.p))} / 220 分。 #WaferLab`)+(location.protocol==='https:'?'\n'+location.origin+location.pathname:'')
  show('分享成绩',`<p>先预览内容，再选择分享方式。</p><textarea id="postText" aria-label="分享预览" rows="4" readonly></textarea>
    <div class="choices"><a class="secondary" id="shareX" target="_blank" rel="noopener noreferrer">X ↗</a><a class="secondary" id="shareLine" target="_blank" rel="noopener noreferrer">LINE ↗</a></div>
    <button id="copyScore" class="primary">复制文字</button><button id="native" class="secondary">更多应用</button><p id="notice" role="status"></p><button class="secondary" id="backReport">返回报告</button>`)
  $('#postText').value=text
  $('#shareX').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(text)
  $('#shareLine').href='https://line.me/R/share?text='+encodeURIComponent(text)
  $('#copyScore').onclick=async()=>{
    try{await navigator.clipboard.writeText(text);if($('#notice'))ui.write($('#notice'),'已复制')}
    catch{if($('#postText')){$('#postText').select();ui.write($('#notice'),'请复制已选中的分享文字。')}}
  }
  $('#native').hidden=!navigator.share
  $('#native').onclick=async()=>{try{await navigator.share({text})}catch(e){if(e.name!=='AbortError'&&$('#notice'))ui.write($('#notice'),'系统分享不可用，请复制文字。')}}
  $('#backReport').onclick=()=>report()
}
function exportCSV(raw){
  const p=state.p,m=model(p),s=scanSpec(),sign=s.pmos?-1:1
  const transfer=series(p,0),output=series(p,1)
  const values=v=>Math.abs(v)<1e-15?0:+v.toPrecision(9)
  let rows=[]
  if(raw){
    rows.push(['VGS_V','VDS_V','ID_A_per_mm','type'])
    transfer.forEach(([vg,id],i)=>{
      rows.push([sign*vg,sign*s.drain,values(sign*id/m.width),'transfer'])
      s.gates.forEach((v,j)=>rows.push([sign*v,sign*output[i][0],values(sign*output[i][j+1]/m.width),'output']))
    })
  }else{
    const keys=[...new Set(journey.flatMap(n=>n.fields))]
    rows=[['器件',families[state.family].name],['实验类型',state.observed?'旁观':'手动'],['得分',score(m)],['费用 USD',paid()],['有效宽度 µm',m.width],
      ['阈值电压 V',m.err?'':sign*m.vth],['样片编号',state.sampleId],
      ...(state.family==='mos'?[['模型','rf018.scs',rfInfo(p).label],['仿真器',RF018.engine],['温度 °C',RF018.temperature],['模型文件 SHA-256',RF018.sourceSHA256]]:[['电学模型','教学近似']]),
      ['参数','数值','单位'],...keys.map(k=>[params[k].name,params[k].labels?.[p[k]]??p[k],params[k].unit]),
      [],['编号','工序','工位','实验时间','估价 USD'],...journey.slice(0,-1).map(n=>[n.index+1,n.title,n.tool,clockLabel(n.start),quote(n)]),
      [],['栅源电压(V)',`漏极电流(mA)@漏压${sign*s.drain}V`],...transfer.map(r=>r.map(v=>sign*v)),
      [],['漏源电压(V)',...s.gates.map(v=>`漏极电流(mA)@栅压${sign*concise(v)}V`)],...output.map(r=>r.map(v=>sign*v))]
  }
  const csv=rows.map(r=>r.map(v=>typeof v==='number'?values(v):`"${String(ui.text(v)).replaceAll('"','""')}"`).join(',')).join('\r\n')
  const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a');a.href=url
  a.download='WaferLab-'+state.family+(raw?'-IV':'-report')+'.csv';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),4000)
}
// Whole-device terminal map. The separate projection shows bus connections without
// changing the scale of the single channel used during processing.
function terminalMap(view){
  const {mount,p}=view,rf=state.family==='mos'
  const count=rf?RF018.fingers[p.fingers]:2
  const span=rf?count===1?344:596:360+p.gap*10
  const pitch=span/count,start=(840-span)/2
  const shift=rf?0:p.offset*12,offset=rf?0:p.gateOffset*15
  const contactWidth=Math.min(rf?62:77,pitch*.34)
  const gateWidth=Math.min(rf?18+6*p.rfLength:9+4*p.length,pitch*(rf?.22+.035*p.rfLength:.36))
  const body=rf?94+RF018.widths[p.rfWidth]*8:90+p.width*.38
  const y1=202-body/2,y2=202+body/2
  const coverage=rf?1:Math.min(1,p.gateWidth/p.width)
  const net={S:'',G:'',D:''},paint={S:'#52dfc7',G:'#ffac52',D:'#78baff'}
  const rect=(x,y,w,h,r=2,attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${attr}/>`
  const pad=(name,x,y)=>rect(x-30,y-24,60,48,11)+`<text x="${x}" y="${y+11}" font-size="33" fill="#052237" font-weight="700" text-anchor="middle">${name}</text>`
  const bar=(x1,x2,y)=>rect(Math.min(x1,x2),y-6,Math.abs(x2-x1),12,4)
  const edges=[start+shift,start+span+shift]
  const gateX=i=>start+pitch*(i+.5)+offset
  const sourceEnd=edges[1]-(count%2?pitch:0)
  const drainStart=edges[0]+pitch
  for(let i=0;i<=count;i++){
    const x=edges[0]+i*pitch,d=i%2,name=d?'D':'S'
    const stem=contactWidth*.51
    net[name]+=rect(x-stem/2,d?y2-12:91,stem,d?346-y2:y1-79,1)
    net[name]+=rect(x-contactWidth/2,y1+5,contactWidth,body-10,Math.min(7,contactWidth*.2),'data-contact=""')
    if(count<=8){
      const w=Math.min(13,contactWidth*.46)
      for(let j=-1;j<=1;j++)net[name]+=rect(x-w/2,202+j*29-w/2,w,w,2,'fill="#11384b"')
    }
    if(i===count)break
    const cx=gateX(i)
    net.G+=rect(cx-gateWidth/2,40,gateWidth,y1+body*coverage-40+(coverage===1?12:0),Math.min(4,gateWidth*.25),'data-finger=""')
  }
  net.G+=bar(gateX(0),769,40)+pad('G',770,40)
  net.S+=bar(70,sourceEnd,91)+pad('S',70,91)
  net.D+=bar(drainStart,770,334)+pad('D',770,334)
  let drawing=mount.querySelector('.terminalMap')
  if(!drawing){
    drawing=document.createElementNS('http://www.w3.org/2000/svg','svg')
    drawing.classList.add('terminalMap')
    drawing.setAttribute('viewBox','0 0 840 374')
    drawing.setAttribute('role','img')
    mount.append(drawing)
  }
  const summary=rf?`${count} 指 · 每指 ${RF018.widths[p.rfWidth]} µm · 总宽 ${rfInfo(p).width} µm`:
    `双指栅 · 中央共漏 · ${coverage<1?'栅未完整覆盖台面':'台面宽 '+p.width+' µm'}`
  ui.attr(drawing,'aria-label','整管接线示意。'+summary)
  ui.html(drawing,`<g fill="#417ca8" stroke="#79b7dc" stroke-width="1.3">${rect(start-55,y1,span+110,body,10)}</g>
    <g fill="${paint.G}" data-net="G">${net.G}</g>
    <g fill="${paint.S}" data-net="S"><path d="M70 91H${sourceEnd}" stroke="#0d273a" stroke-width="21"/>${net.S}</g>
    <g fill="${paint.D}" data-net="D">${net.D}</g>`)
  const key=mount.parentElement.querySelector('.materialKey')
  if(key.dataset.codes!=='nets'){
    key.dataset.codes='nets'
    ui.html(key,['全部','S 源极','G 栅极','D 漏极'].map((label,i)=>{
      const k=i?label[0]:''
      return `<button type="button" data-select="${k}" aria-pressed="${!k}">${k?`<i style="background:${paint[k]}"></i>`:''}${label}</button>`
    }).join(''))
    key.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      view.selectedNet=b.dataset.select
      for(const other of key.querySelectorAll('button'))other.setAttribute('aria-pressed',other===b)
      terminalMap(view)
    })
  }
  drawing.querySelectorAll('[data-net]').forEach(g=>{
    g.style.opacity=!view.selectedNet||view.selectedNet===g.dataset.net?'1':'.16'
  })
  ui.write($('#previewCaption'),summary+'。交叉连线分层绝缘，图示不按比例。')
}
