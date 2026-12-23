const clockLabel=minutes=>two(8+Math.floor(minutes/60))+':'+two(minutes%60)
const shift=()=>clockLabel(node().start)+' · '+dollars(paid())
const area=n=>n.key==='pc'||n.key==='done'?'分析区':n.station===8?'更衣区':n.station===9?'风淋室':'洁净室'
const canVisit=i=>{
  if(i===locationId())return true
  const k=node().key
  if(['suit','air','change','pc','done'].includes(k))return [8,12].includes(i)&&k!=='change'
  return ![8,9,12].includes(i)
}
function actionLabel(){
  const n=node()
  const names={suit:'打开更衣柜',air:'启动风淋',stock:'选择样片',probe:'打开探针台',exit:'刷卡开门',change:'归还洁净服',pc:'打开分析电脑',done:'查看实验报告'}
  const walking=lab?.walker.moving
  const text=watch.on?'正在旁观':walking?'停止行走':lab&&!near?'前往'+n.tool:names[n.key]||'操作'+n.tool
  $('#action').innerHTML=text+' <kbd>E</kbd>'
  $('#target').setAttribute('aria-label',text)
}
function hud(){
  const n=node(),end=journey.length-1
  $('#family b').textContent=families[state.family].name
  $('#phase').textContent=(n.key==='done'?'已完成':area(n))+'  '+two(Math.min(end,state.stage+1))+' / '+end
  $('#track').innerHTML=journey.slice(0,end).map((s,i)=>`<i title="${two(i+1)} ${s.title}" class="${i<state.stage?'done':i===state.stage?'active':''}"></i>`).join('')
  $('#shift').textContent=clockLabel(n.start)
  $('#task').textContent=n.title
  $('#objective').textContent=n.hint
  $('#price').innerHTML=`<span>本步约 <b>${dollars(quote(n))}</b></span><span>累计 ${dollars(paid())}</span>`
  $('#status').textContent=state.stage<3?'尚未取样':state.scans===3?'已测器件':state.stage===3?'已取样':two(state.stage)+' 步已完成'
  $('#watchOptions').hidden=watch.on||n.key==='done'
  $('#preset').hidden=!journey.slice(state.stage).some(step=>step.fields.length)
  $('#action').hidden=watch.on
  $('#room').classList.toggle('watching',watch.on)
  $('#watchBar').hidden=!watch.on
  $('#watchSpeed').textContent=watch.speed+'×'
  $('#watchPause').textContent=watch.paused?'继续':'暂停'
  $('#family').disabled=watch.on
  actionLabel()
  lab?.refresh()
}
let lastMove=false,lastPlan=0
function position({x,z,yaw,nearby,dx,dy,visible,guide,moving,mask}){
  const marker=$('#target'),pointer=$('#director'),n=node()
  if(near!==nearby||lastMove!==moving){near=nearby;lastMove=moving;actionLabel()}
  const mobile=$('#room').clientWidth<690
  marker.hidden=watch.on||!visible||dx<.09||dx>.91||dy<-.07||dy>.79||guide.distance>6||moving
  if(!marker.hidden){
    marker.style.left=Math.max(.18,Math.min(.82,dx+(mobile?.21:.066)))*100+'%'
    marker.style.top=Math.max(mobile?.264:.13,dy-.04)*100+'%'
    $('#distance').textContent=two(Math.min(journey.length-1,state.stage+1))+' · '+n.tool
  }
  pointer.hidden=nearby&&!moving
  pointer.querySelector('i').style.transform=`rotate(${guide.angle}rad)`
  pointer.querySelector('span').textContent=(guide.distance<.4?'定位中':n.tool+' · '+guide.distance.toFixed(1)+' m')
  if(performance.now()-lastPlan>60||!moving){
    drawPlan(x,z,yaw,mask,guide.path)
    lastPlan=performance.now()
  }
}
function drawPlan(x,z,yaw,mask,path){
  const g=$('#map canvas').getContext('2d'),outside=z>=7
  const point=outside?(x,z)=>[17+(x+5)*18.5,40+(z-7)*24.6]:(x,z)=>[19+(x+5)*18,17+(z+15)*11.45]
  g.clearRect(0,0,330,292);g.fillStyle='#16334b';g.fillRect(6,8,318,276)
  g.fillStyle='#223f53'
  for(const box of obstacles){
    const [a,b]=point(box[0],box[2]),[r,t]=point(box[1],box[3])
    g.fillRect(a,b,r-a,t-b)
  }
  doors.forEach((d,i)=>{
    const [a,b]=point(d.x,d.z)
    g.fillStyle=(mask&(1<<i))?'#57f9dc':'#cf9c67'
    g.fillRect(a-17,b-2,34,4)
  })
  g.lineWidth=3;g.strokeStyle='#63efcb';g.beginPath();g.moveTo(...point(x,z))
  for(const p of path)g.lineTo(...point(p.x,p.z))
  g.stroke()
  stations.forEach(([sx,sz],id)=>{
    if(([8,9,12].includes(id))!==outside)return
    const n=journey.find(n=>n.station===id&&n.index>=state.stage)||journey.find(n=>n.station===id)
    if(!n)return
    let [a,b]=point(sx,sz)
    a=Math.max(33,Math.min(298,a));b=Math.max(25,Math.min(260,b))
    g.fillStyle=id===locationId()?'#65f3d4':'#45647e'
    g.fillRect(a-(outside?25:18),b-14,outside?50:36,28)
    g.fillStyle=id===locationId()?'#05243b':'#eff7ff';g.font='bold 18px sans-serif';g.textAlign='center'
    g.fillText(outside?toolNames[id].slice(0,2):two(Math.min(journey.length-1,n.index+1)),a,b+6)
  })
  g.save();g.translate(...point(x,z));g.rotate(-yaw)
  g.beginPath();g.moveTo(0,-17);g.lineTo(-11,11);g.lineTo(0,6);g.lineTo(11,11);g.closePath()
  g.fillStyle='#fcd065';g.fill();g.strokeStyle='#062437';g.lineWidth=2;g.stroke();g.restore()
}
function advance(){
  if(node().key==='done')return
  state.stage++;state.step=node().step;state.kit=0
  near=false;$('#target').hidden=true
  if(node().key==='done'){
    const m=model(state.p)
    state.sampleId=state.serial
    state.history.unshift({serial:state.sampleId,family:state.family,p:{...state.p},on:m.on,score:score(m),
      observed:state.observed,answer:state.answer,paid:paid()})
    state.serial++
  }
  lab?.walker.setStage(node())
  save();hud();tone()
}
function navigate(i=locationId()){
  if(activeRun)return
  if(watch.on)takeControl()
  dismiss()
  lab?.go(i)
}
function complete(title){
  if(watch.on){watch.delay=.95;return}
  const n=node()
  show('已完成 · '+title,`<div class="kicker">下一步 ${two(state.stage+1)} / ${journey.length-1}</div><h3>${n.title}</h3>
    <p>${n.hint}</p>${billLine(n)}${mainButton('前往'+n.tool)}<button id="walk" class="secondary">自己走过去</button>`)
  $('#confirm').onclick=()=>navigate()
  $('#walk').onclick=dismiss
}
function use(id=locationId()){
  if(!lab||activeRun||modal.open||watch.on)return
  const n=node()
  if(lab.walker.moving){lab.cancel();return}
  if(id!==locationId()){toast('请先完成「'+n.title+'」');return}
  if(!near)return navigate()
  if(n.key==='suit'||n.key==='change')return locker()
  if(n.key==='done')return report()
  if(n.key==='pc')return quiz()
  if(n.key==='probe')return testing()
  if(n.key==='exit'){
    if(state.scans!==3){toast('请先完成两项扫描');return}
    show('收片并离场',`<p>探针已抬起，晶圆已装盒。刷卡后穿过出口的两道门，再去更衣柜换装。</p>${billLine(n)}${mainButton('刷卡解锁出口')}`)
    $('#confirm').onclick=()=>{advance();complete('出口授权')}
    return
  }
  return processStep(n)
}
function selectFamily(id){
  if(!validFamily(id))return
  if(id!==state.family){
    save()
    state.runs[state.family]=restoreRun(state,state.family)
    journey=routes[id]
    Object.assign(state,restoreRun(state.runs[id],id),{family:id})
    delete state.runs[id]
    near=false;lab?.reset();save();hud()
  }
  dismiss()
}
function chooseFamily(){
  if(watch.on||activeRun)return
  show('选择器件与模型',`<p>四条路线分别保存进度，可随时切回。下方为单片实验费用估算。</p>
    <div class="families">${Object.entries(families).map(([id,f])=>{
      const current=id===state.family,s=current?state:state.runs[id],list=routes[id]
      return `<button data-family="${id}" aria-pressed="${current}"><span class="row"><b>${f.name}</b><small>${s?.stage?'继续 '+two(Math.min(list.length-1,s.stage+1))+' / ':''}${list.length-1} 步 · ${dollars(paid(list.length,list))}</small></span><strong>${f.title}</strong><small>${f.note}</small></button>`
    }).join('')}</div><p id="loadNote" role="status">点击「全程旁观」从已保存的步骤开始，旁边的调节按钮可预设参数。</p>
    <a class="link" href="https://okumura-lab.github.io/hemt/" target="_blank" rel="noopener noreferrer">奥村研究室原站 · 日本語 / English ${icon('arrow')}</a>`)
  document.querySelectorAll('[data-family]').forEach(el=>el.onclick=async()=>{
    const id=el.dataset.family
    if(id==='mos'){
      $('#loadNote').textContent='读取本地 RF018 仿真曲线…'
      try{await ensureRF()}catch(e){if($('#loadNote'))$('#loadNote').textContent=e.message;return}
    }
    if(modal.open&&el.isConnected)selectFamily(id)
  })
}
function route(){
  const list=journey.slice(0,-1).map((n,i)=>{
    const active=i===state.stage
    return `<button data-step="${i}" class="${active?'now':''}" ${canVisit(n.station)?'':'disabled'}><b>${two(i+1)}</b>
      <span>${n.title}<small>${clockLabel(n.start)} · ${n.tool}</small></span><small>${dollars(quote(n))}<br>${i<state.stage?'已完成':active?'前往 →':canVisit(n.station)?'参观':'待解锁'}</small></button>`
  }).join('')
  show('实验路线 · '+families[state.family].name,`<p>点击已开放的工位可步行参观。门禁按穿戴、风淋和测量进度解锁。</p>
    ${courseClock()}<button class="primary" id="return">前往${node().tool}</button><div id="path">${list}</div>`)
  document.querySelectorAll('[data-step]').forEach(el=>el.onclick=()=>navigate(journey[+el.dataset.step].station))
  $('#return').onclick=()=>navigate()
  const now=$('#path .now')
  if(now&&now.offsetTop>modal.clientHeight*.72)modal.scrollTop=now.offsetTop-modal.clientHeight*.39
}
function courseClock(){
  if(state.family!=='hemt')return ''
  const milestones=journey.filter(s=>s.hour)
  const index=milestones.filter(s=>s.index<state.stage).length
  const remaining=index?9-index:50
  const schedule=milestones.map((s,i)=>{
    const name=['挑选样片','台面光刻','隔离刻蚀','源漏光刻','源漏金属与剥离','欧姆接触退火','栅极光刻','栅极金属与剥离','探针测量'][i]
    return `<li class="row ${i===index?'good':''}"><span>${clockLabel(s.start)}　${name}</span><b>${i<index?'✓ ':''}−${i?1:42}</b></li>`
  }).join('')
  return `<details id="course"><summary>原版课程日程 · 余额 ${remaining} / 50</summary>
    <p>课程从 08:00 开始。按原站规则，每份额度代表 1 万日元。领取外延片使用 42 份，其余八项各使用 1 份。各步美元参考价独立核算。</p>
    <ol>${schedule}<li class="row ${index===9?'good':''}"><span>17:00　分析电脑判读</span><b>0</b></li></ol></details>`
}
const billLine=n=>`<div class="bill"><b>${two(n.index+1)} / ${journey.length-1}　${clockLabel(n.start)}</b><span>本步约 ${dollars(quote(n))}</span></div>`
function costRows(n){
  return n.charge.map(([label,price,min,source])=>{
    const desc=min?`${dollars(price)}/h × ${min} 分钟`:`${dollars(price)}/片`
    const s=source?`<a class="source" href="${rates[source][1]}" target="_blank" rel="noopener noreferrer">${rates[source][0]} ↗</a>`:'教学估算，无同型机台公开价'
    return `<p>${label} · ${desc}<small>${s}</small></p>`
  }).join('')||'<small>入场、离场、回放或判读无额外机时费。</small>'
}
function priceInfo(){
  const n=node(),f=families[state.family]
  show('单片实验估价 · USD',`<div class="metrics"><div class="metric">已计入<b>${dollars(paid())}</b></div><div class="metric">预算剩余<b>${dollars(f.budget-paid())}</b></div></div>
  <div class="note">课程预算 ${dollars(f.budget)}，全程参考 ${dollars(paid(journey.length))}。按公开企业机时和样片目录价折算，时长为教学假设。未计人工、金属耗材、掩模、最低起租时长和税费。与代工厂量产报价有差异。</div>
  ${n.key!=='done'?`<h3>当前 · ${n.title}　${dollars(quote(n))}</h3>${costRows(n)}`:''}
  <p>${state.family==='hemt'?'取样按 GaN 模板加一小时外延机时估算，回放已生长的结构不再计费。':
    state.family==='mos'?'注入机按批次分摊，每片按 30 分钟估算。单独预约 Extrion 最低 $200。':
    '硅与 SiGe 外延按 MOCVD 机时类比，选择性移除按 ICP 类比，实际工艺与机型不同。'}</p>
  <h3>按步骤查看计价依据</h3>${journey.slice(0,-1).map(s=>`<details><summary>${two(s.index+1)}　${s.title} · ${dollars(quote(s))}</summary>${costRows(s)}</details>`).join('')}`)
}
function locker(){
  const back=node().key==='change',items=kitNames[+back],k=state.kit
  show(node().title,`<div class="kit"><div id="fitting"></div>
    <div>${items.map((v,i)=>`<p class="${i<=k?'good':''}">${i<k?'✓':two(i+1)}　${v}</p>`).join('')}</div></div>
    <p>${back?'设备区工作已结束，换回常服后到左侧分析电脑查看数据。':'检查袖口和裤脚。穿戴完成后，走进右侧的风淋室。'}</p>${billLine(node())}${mainButton(items[k])}`)
  showFitting(kitLevel())
  $('#confirm').onclick=()=>wearItem()
}
function wearItem(){
  if(++state.kit===5){
    const back=node().key==='change'
    advance();complete(back?'归还装备':'穿戴检查')
  }else{
    save();lab?.refresh();tone(580)
    if(!watch.on)locker()
    else $('#objective').textContent='✓ '+kitNames[+(node().key==='change')][state.kit-1]
  }
}
function advice(n,p){
  if(state.family==='mos')return `TSMC 180 RF · ${rfInfo(p).label}。采用 rf018.scs 转换后的 ngspice 直流扫描，流程动画为平面器件示意。`
  if(state.family==='gaa'||state.family==='fin')return `教学模型 · 有效栅宽约 ${(model(p).width*1000).toFixed(0)} nm。可在放大视图中拖动旋转。`
  if(n.key==='stock'||n.key==='growth'){
    const strain=p.spacer+p.barrier*(p.al/100)**2
    return `应变指标 ${strain.toFixed(2)} / 4.00 nm　${!p.al||!p.barrier?'缺少势垒':strain>4?'超出教学上限':'在教学范围内'}`
  }
  if(n.key==='etch')return `异质结界面深约 ${p.barrier+p.spacer} nm。${p.depth<p.barrier+p.spacer?'沟道仍可能连通。':'当前刻蚀深度可隔断台面外围沟道。'}`
  if(n.key==='anneal')return `课程退火窗口 720 至低于 840 °C。${p.temp<720||p.temp>=840?'此设置会导致接触失效。':'比较不同设置的接触损耗。'}`
  if(n.part==='栅极')return `台面宽度 ${p.width} µm。${p.gateWidth<p.width?'当前栅宽无法完全覆盖台面。':'对准栅极中心，减少旁路漏电。'}`
  if(n.key==='deposit')return p.metal===2?'Ni 作为源漏首层会使本课程的欧姆接触失效。':'先沉积，后剥离。首层紧贴半导体表面。'
  return n.part==='源漏'?'俯视图用虚线标出显影窗口，青色与金色十字表示对准关系。':'放大图展示局部器件，厚度与横向尺寸分别缩放。'
}
function inputFields(keys,p){
  return keys.map(k=>{
    const {name,lo,hi,step,hint,labels}=params[k]
    return `<div class="field"><label class="row" for="${k}">${name}${labels?'':`<output id="v-${k}">${valueText(k,p)}</output>`}</label>
      ${labels?`<select id="${k}">${labels.map((v,i)=>`<option value="${i}" ${p[k]===i?'selected':''}>${v}</option>`).join('')}</select>`:`<input type="range" id="${k}" min="${lo}" max="${hi}" step="${step}" value="${p[k]}">`}
      <small>${hint}</small></div>`
  }).join('')
}
function preset(){
  if(watch.on||activeRun)return
  const p={...state.p},steps=journey.slice(state.stage).filter(n=>n.fields.length)
  const preview=journey.find(n=>n.key==='probe')
  if(!steps.length)return
  const fields=steps.flatMap(n=>n.fields)
  const describe=()=>state.family==='mos'?'tsmc180rf · '+rfInfo(p).label:
    state.family==='hemt'?advice({key:'stock'},p):advice(preview,p)
  show('预设参数 · '+families[state.family].name,`<div class="processInfo">
    <p>可调整接下来的操作。已经加工的部分保持不变。下图预览最终器件结构，纵横比例分别放大。</p>
    ${previewHTML()}<div class="note" id="advice">${describe()}</div>
    ${mainButton('应用并开始旁观')}<button id="savePreset" class="secondary">保存并手动操作</button>
    </div><div class="processFields">${steps.map(n=>`<h3>${two(n.index+1)} · ${n.title}</h3>${inputFields(n.fields,p)}`).join('')}</div>`,'process preset')
  showPreview(preview,p)
  for(const k of fields)$('#'+k).oninput=e=>{
    p[k]=+e.target.value
    const output=$('#v-'+k)
    if(output)output.textContent=valueText(k,p)
    $('#advice').textContent=describe()
    updatePreview(preview,p)
  }
  function commit(auto){
    state.p={...p};save();dismiss()
    if(auto)startWatch()
    else toast('本片参数已保存')
  }
  $('#confirm').onclick=()=>commit(true)
  $('#savePreset').onclick=()=>commit(false)
}
// Classroom examples, kept separate from facility rate sheets and real equipment instructions.
function equipmentNote(id,n,p){
  if(n.key==='probe'){
    const s=scanSpec(id,p)
    return `${id==='hemt'?'Keysight · NPF051。':''}转移扫描固定 VDS 为 ${s.drain} V，输出扫描选取 VGS 为 ${s.gates.map(concise).join('、')} V。每条 121 点。${s.pmos?'电压按绝对值列出。':''}`
  }
  if(id!=='hemt')return ''
  return {
    stock:`模板上已有 AlGaN${p.spacer?' / AlN':''} / GaN。下一站回看生长过程。`,
    wash:'本轮涂胶采用 AZ 5214 示例。清洗后先脱水，滴胶时喷头对准中心，铺展后再软烘。',
    expose:'课程曝光机 uMG501。掩模接近晶圆表面后曝光，曝光完成先关光闸，再分离掩模。',
    develop:'显影示例 NMD-3。曝光形成的潜像在显影后成为开口，随后漂洗、干燥。',
    etch:`SAMCO RIE-400iPS · NPF082。按课程刻蚀速率 7.5 nm/min，${p.depth} nm 约需 ${(p.depth/7.5).toFixed(2)} 分钟。计费时段另含装片与抽气。`,
    deposit:'Eiko · NPF023。电子束加热坩埚中的金属，蒸气从下方到达朝下的晶圆表面。',
    strip:'剥离时溶去胶层。胶顶的金属随胶脱离，窗口内的金属保留。',
    anneal:'ULVAC · NPF089。氮气环境中用灯阵加热，冷却后再取出晶圆。'
  }[n.key]||''
}
function processStep(n,p={...state.p}){
  const air=n.key==='air',stock=n.key==='stock',routine=routineNames[n.key]
  const details=equipmentNote(state.family,n,p)
  const fields=stock&&state.family==='mos'?[...n.fields,'rfLength','rfWidth','fingers']:n.fields
  show(`${two(n.index+1)} · ${n.tool}`,`<div class="processInfo"><h3>${stock?families[state.family].sample:n.title}</h3><p>${n.hint}</p>
    ${!air?previewHTML():''}${routine?`<div class="sequence">${routine.map((v,i)=>`<span><b>${two(i+1)}</b>${v}</span>`).join('')}</div>`:''}</div>
    <div class="processFields">${billLine(n)}${inputFields(fields,p)}${!air?`<div class="note" id="advice">${advice(n,p)}</div>`:''}
    ${details?`<details><summary>课程设备与工艺说明</summary><p id="equipmentDetail">${details}</p></details>`:''}
    ${mainButton(stock?'领取并登记样片':air?'启动风淋':n.key==='growth'?'回放外延生长':'启动加工')}</div>`,air?'':'process')
  if(!air)showPreview(n,p)
  for(const k of fields)$('#'+k).oninput=e=>{
    p[k]=+e.target.value
    const output=$('#v-'+k)
    if(output)output.textContent=valueText(k,p)
    $('#advice').textContent=advice(n,p);updatePreview(n,p)
    if(details)$('#equipmentDetail').textContent=equipmentNote(state.family,n,p)
  }
  $('#confirm').onclick=()=>beginCurrent(n,p)
}
function logHTML(id,p,count,review=false){
  return routes[id].slice(0,count).filter(n=>n.key!=='done').map(n=>{
    const keys=n.fields.map(k=>params[k].name+' '+valueText(k,p)).join(' · ')
    const notes=processPhases(n,0,p)
    const extra=equipmentNote(id,n,p)
    const canReview=review&&notes.length&&n.key!=='air'
    const buttons=canReview?(n.key==='probe'?['回放转移扫描','回放输出扫描']:['回放设备与器件变化']).map((v,i)=>
      `<button class="secondary" data-review="${n.index}" data-scan="${i}">${icon('play')} ${v}</button>`).join(''):''
    return `<li><details><summary>${two(n.index+1)}　${n.title}　${dollars(quote(n))}</summary><small>${clockLabel(n.start)} → ${clockLabel(n.end)} · ${n.tool}</small>
      <p>${n.hint}</p>${keys?`<p>${keys}</p>`:''}${notes.length?`<small>${notes.map((s,i)=>two(i+1)+' '+s).join(' → ')}</small>`:''}
      ${extra?`<p>${extra}</p>`:''}${buttons}${costRows(n)}</details></li>`
  }).join('')
}
function sample(focusIndex){
  const n=node(),done=n.key==='done'
  const serial=done?state.sampleId:state.serial
  const best=Math.max(0,...state.history.filter(h=>!h.observed).map(h=>h.score))
  const keys=[...new Set(journey.slice(0,state.stage).flatMap(s=>s.fields))]
  show('实验记录',`<div class="row"><strong>${families[state.family].name} · #${two(serial||1)}</strong><small>手动最佳 ${best} 分</small></div>
    <p>${shift()}　余额 ${dollars(families[state.family].budget-paid())}</p>
    ${courseClock()}
    ${mainButton(done?'查看报告':'前往当前工位')}
    ${state.stage>=3?previewHTML():''}
    <div class="note">${keys.map(k=>`<div class="row">${params[k].name}<b>${valueText(k,state.p)}</b></div>`).join('')||'尚未设置器件参数'}</div>
    <h3>已完成的操作</h3><ul class="journal">${logHTML(state.family,state.p,state.stage,!watch.on)||'请先在更衣柜领取洁净服。'}</ul>
    <h3>历史样片 · ${state.history.length} 片</h3><div id="archive"></div>`)
  if(state.stage>=3)showPreview(journey[state.stage-1],state.p)
  for(const button of document.querySelectorAll('[data-review]')){
    const j=+button.dataset.review
    if(j===focusIndex){
      const detail=button.closest('details')
      detail.open=true
      detail.scrollIntoView({block:'center'})
    }
    button.onclick=()=>{
      const back=()=>sample(j)
      operate(journey[j],{...state.p},+button.dataset.scan,back,back,true)
    }
  }
  const archive=$('#archive')
  for(const h of state.history){
    const item=document.createElement('details')
    item.innerHTML=`<summary>#${two(h.serial)} · ${families[h.family].name}　${h.on.toFixed(3)} mA　${h.score} 分${h.observed?' · 旁观':''}</summary><ul class="journal"></ul>`
    item.ontoggle=()=>{if(item.open&&!item.querySelector('li'))item.querySelector('ul').innerHTML=logHTML(h.family,h.p,routes[h.family].length-1)}
    archive.append(item)
  }
  $('#confirm').onclick=()=>done?report():navigate()
}
