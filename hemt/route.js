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
  const text=watch.on?'正在旁观':walking?'停止行走':!state.power.main?
    needsPanel()&&!near?'前往配电箱':'打开配电箱':lab&&!near?'前往'+n.tool:names[n.key]||'操作'+n.tool
  ui.html($('#action'),text+' <kbd>E</kbd>')
  ui.attr($('#target'),'aria-label',text)
}
function hud(){
  const n=node(),end=journey.length-1
  ui.write($('#family b'),families[state.family].name)
  ui.write($('#phase'),(n.key==='done'?'已完成':area(n))+'  '+two(Math.min(end,state.stage+1))+' / '+end)
  ui.html($('#track'),journey.slice(0,end).map((s,i)=>`<i title="${two(i+1)} ${s.title}" class="${i<state.stage?'done':i===state.stage?'active':''}"></i>`).join(''))
  $('#shift').textContent=clockLabel(n.start)
  ui.write($('#task'),n.title)
  ui.write($('#objective'),n.hint)
  ui.html($('#price'),`<span>本步约 <b>${dollars(quote(n))}</b></span><span>累计 ${dollars(paid())}</span>`)
  if(!state.power.main){
    ui.write($('#phase'),needsPanel()?'准备 00  ·  更衣区':'供电中断  ·  '+area(n))
    ui.write($('#task'),needsPanel()?'合上总电闸':'恢复实验室供电')
    ui.write($('#objective'),needsPanel()?'点击右侧配电箱合闸，打开顶灯后领取洁净服。':'合闸后继续「'+n.title+'」，本步进度保留。')
    ui.html($('#price'),`<span>送电 <b>$0.00</b></span><span>累计 ${dollars(paid())}</span>`)
  }
  ui.write($('#status'),state.stage<3?'尚未取样':state.scans===3?'已测器件':state.stage===3?'已取样':two(state.stage)+' 步已完成')
  $('#watchOptions').hidden=watch.on||n.key==='done'
  $('#preset').hidden=!journey.slice(state.stage).some(step=>step.fields.length)
  $('#action').hidden=watch.on
  $('#room').classList.toggle('watching',watch.on)
  $('#watchBar').hidden=!watch.on
  $('#watchSpeed').textContent=watch.speed+'×'
  const outage=!state.power.main&&!watch.startup
  $('#watchSpeed').disabled=outage
  ui.write($('#watchLabel'),outage?'断电暂停':watch.startup?'自动送电':'自动旁观')
  ui.write($('#watchPause'),outage?'合闸':watch.paused?'继续':'暂停')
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
    // In the plan the marker sits on the floor ring, not next to a wall sign.
    marker.style.left=(lab?.plan?dx:Math.max(.18,Math.min(.82,dx+(mobile?.21:.066))))*100+'%'
    marker.style.top=(lab?.plan?dy:Math.max(mobile?.264:.13,dy-.04))*100+'%'
    ui.write($('#distance'),needsPanel()?'00 · 配电箱':two(Math.min(journey.length-1,state.stage+1))+' · '+n.tool)
  }
  pointer.hidden=nearby&&!moving
  pointer.querySelector('i').style.transform=`rotate(${guide.angle}rad)`
  ui.write(pointer.querySelector('span'),guide.distance<.4?'定位中':(needsPanel()?'配电箱':n.tool)+' · '+guide.distance.toFixed(1)+' m')
  if(performance.now()-lastPlan>60||!moving){
    drawPlan(x,z,yaw,mask,guide.path)
    lastPlan=performance.now()
  }
}
function drawPlan(x,z,yaw,mask,path){
  const g=$('#map canvas').getContext('2d'),outside=z>=7||z>shower.inner&&Math.abs(x-shower.x)<1
  const origin=Math.max(line.back,Math.min(-16,z-12))
  const point=outside?(x,z)=>[17+(x+5)*18.5,21+(z-shower.inner)*24.6]:(x,z)=>[19+(x+5)*18,17+(z-origin)*10.7]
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
    if(!outside&&(b<13||b>278))return
    a=Math.max(33,Math.min(298,a));b=Math.max(25,Math.min(260,b))
    g.fillStyle=id===locationId()?'#65f3d4':'#45647e'
    g.fillRect(a-(outside?25:18),b-14,outside?50:36,28)
    g.fillStyle=id===locationId()?'#05243b':'#eff7ff';g.font='bold 18px sans-serif';g.textAlign='center'
    g.fillText(ui.text(outside?toolNames[id].slice(0,2):two(Math.min(journey.length-1,n.index+1))),a,b+6,outside?46:33)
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
  if(!state.power.main)return needsPanel()&&!near?navigate():powerPanel()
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
      ui.write($('#loadNote'),'读取本地 RF018 仿真曲线…')
      try{await ensureRF()}catch(e){if($('#loadNote'))ui.write($('#loadNote'),e.message);return}
    }
    if(modal.open&&el.isConnected)selectFamily(id)
  })
}
function route(){
  const prep=needsPanel(),target=prep?'配电箱':node().tool
  const supply=`<button id="routePower" class="${prep?'now':''}"><b>00</b><span>实验室配电
    <small>准备 · ${supplyLabel()}</small></span><small>$0.00<br>${prep?'前往 →':'查看'}</small></button>`
  const list=journey.slice(0,-1).map((n,i)=>{
    const active=!prep&&i===state.stage
    return `<button data-step="${i}" class="${active?'now':''}" ${!prep&&canVisit(n.station)?'':'disabled'}><b>${two(i+1)}</b>
      <span>${n.title}<small>${clockLabel(n.start)} · ${n.tool}</small></span><small>${dollars(quote(n))}<br>${i<state.stage?'已完成':active?'前往 →':!prep&&canVisit(n.station)?'参观':'待解锁'}</small></button>`
  }).join('')
  show('实验路线 · '+families[state.family].name,`<p>点击已开放的工位可步行参观。门禁按穿戴、风淋和测量进度解锁。</p>
    ${courseClock()}<button class="primary" id="return">前往${target}</button><div id="path">${supply}${list}</div>`)
  $('#routePower').onclick=()=>{
    if(prep)return navigate()
    dismiss();powerPanel()
  }
  document.querySelectorAll('[data-step]').forEach(el=>el.onclick=()=>navigate(journey[+el.dataset.step].station))
  $('#return').onclick=()=>navigate()
  const now=$('#path .now')
  if(now&&now.offsetTop>modal.clientHeight*.72)modal.scrollTop=now.offsetTop-modal.clientHeight*.39
}
function courseClock(p=state.p,completed=state.stage,archive=false){
  if(!archive&&state.family!=='hemt')return ''
  const list=routes.hemt,ends=list.filter(n=>n.hour||n.key==='pc')
  const names=['挑选样片','台面光刻','隔离刻蚀','源漏光刻','源漏金属与剥离','欧姆接触退火','栅极光刻','栅极金属与剥离','探针测量','分析电脑判读']
  const completedHours=ends.slice(0,9).filter(n=>n.index<completed).length
  const remaining=completedHours?9-completedHours:50
  const schedule=ends.map((end,i)=>{
    const first=i?ends[i-1].index+1:0
    const group=list.slice(first,end.index+1)
    const done=end.index<completed,current=completed>=first&&!done
    const fee=i===9?0:i?1:42
    const amount=group.reduce((sum,s)=>sum+quote(s),0)
    const recipe=group.map(n=>{
      const fields=n.fields.map(k=>params[k].name+' '+valueText(k,p)).join(' · ')
      const note=equipmentNote('hemt',n,p)
      return `<p><b>${two(n.index+1)} · ${n.title}</b>　${dollars(quote(n))}${fields?`<small>${n.index<completed?'已用':'预设'}　${fields}</small>`:''}${note?`<small>${note}</small>`:''}</p>`
    }).join('')
    return `<li><details><summary class="${current?'good':''}">${clockLabel(end.start)}　${names[i]}　${done?'✓':current?'进行中':''}</summary>
      <small>课程费用 ¥${(fee*10000).toLocaleString('en-US')} · 本地估价 ${dollars(amount)}</small>${recipe}</details></li>`
  }).join('')
  return `<details ${archive?'class="course"':'id="course" class="course"'}><summary>原版课程日程 · 余额 ${remaining} / 50</summary>
    <p>08:00 至 17:00　剩余 ¥${(remaining*10000).toLocaleString('en-US')}。每份额度为 1 万日元。展开环节查看对应工位、样片参数与设备说明。美元估价独立计算。</p>
    <ol>${schedule}</ol></details>`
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
  show(node().title,`<div class="kit"><div id="fitting"><button id="mirrorZoom" title="打开奶龙试衣镜" aria-label="打开奶龙试衣镜">${icon('full')}</button></div>
    <div>${items.map((v,i)=>`<p class="${i<=k?'good':''}">${i<k?'✓':two(i+1)}　${v}</p>`).join('')}</div></div>
    <p>${back?'设备区工作已结束，换回常服后到左侧分析电脑查看数据。':'检查袖口和裤脚。穿戴完成后，走进右侧的风淋室。'}</p>${billLine(node())}${mainButton(items[k])}`)
  showFitting(kitLevel())
  $('#mirrorZoom').onclick=()=>dragonStudio(locker)
  $('#confirm').onclick=()=>wearItem()
}
function wearItem(){
  if(++state.kit===5){
    const back=node().key==='change'
    advance();complete(back?'归还装备':'穿戴检查')
  }else{
    save();lab?.refresh();tone(580)
    if(!watch.on)locker()
    else ui.write($('#objective'),'✓ '+kitNames[+(node().key==='change')][state.kit-1])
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
    ${state.family==='hemt'?'<button id="coursePreset" class="secondary">载入原站课程参数</button>':''}
    ${mainButton('应用并开始旁观')}<button id="savePreset" class="secondary">保存并手动操作</button>
    </div><div class="processFields">${steps.map(n=>`<h3>${two(n.index+1)} · ${n.title}</h3>${inputFields(n.fields,p)}`).join('')}</div>`,'process preset')
  showPreview(preview,p)
  for(const k of fields)$('#'+k).oninput=e=>{
    p[k]=+e.target.value
    const output=$('#v-'+k)
    if(output)ui.write(output,valueText(k,p))
    ui.write($('#advice'),describe())
    updatePreview(preview,p)
  }
  if($('#coursePreset'))$('#coursePreset').onclick=()=>{
    // Never replace a field that was already committed on this wafer.
    const reference={...defaults(),temp:775,length:2,gateWidth:100}
    for(const key of fields){
      const el=$('#'+key)
      p[key]=reference[key];el.value=p[key]
      const out=$('#v-'+key)
      if(out)ui.write(out,valueText(key,p))
    }
    ui.write($('#advice'),'已载入课程参数，已加工部分保持不变。'+describe())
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
    return `${id==='hemt'?'Keysight · NPF051。':''}转移扫描固定 VDS 为 ${s.drain} V，输出扫描选取 VGS 为 ${s.gates.map(concise).join('、')} V。每条 121 点。${id==='hemt'?'转移范围 −6 至 0 V，输出范围 0 至 6 V，步长均为 0.05 V。':''}${s.pmos?'电压按绝对值列出。':''}`
  }
  if(id!=='hemt')return ''
  return {
    stock:`模板上已有 AlGaN${p.spacer?' / AlN':''} / GaN。下一站回看生长过程。`,
    wash:'课程示例 · 清洗后脱水烘烤 95 °C、1 分钟。AZ 5214 在中心滴胶，5000 rpm 旋涂 30 秒，110 °C 软烘 2 分钟。',
    expose:'课程曝光机 uMG501。掩模接近晶圆表面后曝光，曝光完成先关光闸，再分离掩模。',
    develop:'课程示例 · NMD-3 显影 60 秒，曝光形成的潜像变成开口，再漂洗、干燥。',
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
    if(output)ui.write(output,valueText(k,p))
    ui.write($('#advice'),advice(n,p));updatePreview(n,p)
    if(details)ui.write($('#equipmentDetail'),equipmentNote(state.family,n,p))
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
function reuseSample(h){
  if(watch.on||activeRun)return
  const old=h.family===state.family?state:state.runs[h.family]
  const progress=old&&(old.kit||old.stage||old.observed)&&routes[h.family][old.stage].key!=='done'
  const name=families[h.family].name
  show('复用样片 #'+two(h.serial),`<p>将使用 ${name} 的原参数，从更衣区开始一片新样品。测量时可对照这片的曲线。历史样片和其他路线保留。</p>
    ${progress?`<div class="note">此操作将替换 ${name} 上次未完成的实验。当前在第 ${two(old.stage+1)} 步。</div>`:''}
    <p id="reuseState" role="status"></p>${mainButton(progress?'替换进度，开始实验':'开始新实验')}<button class="secondary" id="backArchive">返回历史样片</button>`)
  $('#backArchive').onclick=()=>sample()
  $('#confirm').onclick=async e=>{
    const button=e.currentTarget
    if(h.family==='mos'){
      button.disabled=true
      try{await ensureRF()}catch(error){
        if(button.isConnected){ui.write($('#reuseState'),error.message);button.disabled=false}
        return
      }
    }
    if(!modal.open||!button.isConnected)return
    selectFamily(h.family)
    Object.assign(state,fresh(),{p:{...h.p},previous:{...h.p}})
    lab.reset();near=false;save();hud()
  }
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
    const density=h.on/modelWidth(h.family,h.p)
    const item=document.createElement('details')
    ui.html(item,`<summary>#${two(h.serial)} · ${families[h.family].name}　${h.on.toFixed(3)} mA　${density.toFixed(3)} A/mm　${h.score} 分${h.observed?' · 旁观':''}</summary><ul class="journal"></ul>`)
    item.ontoggle=()=>{
      if(!item.open||item.querySelector('li'))return
      const count=routes[h.family].length-1
      const journal=item.querySelector('ul')
      ui.html(journal,logHTML(h.family,h.p,count))
      if(h.family==='hemt')journal.insertAdjacentHTML('beforebegin',courseClock(h.p,count,true))
      if(!watch.on){
        const reuse=document.createElement('button')
        reuse.className='secondary';ui.write(reuse,'沿用这片的参数开始新实验')
        reuse.onclick=()=>reuseSample(h)
        item.insertBefore(reuse,journal)
      }
    }
    archive.append(item)
  }
  $('#confirm').onclick=()=>done?report():navigate()
}
