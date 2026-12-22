// Equipment locations and ordered tasks share IDs. Several processes revisit the same tool.
const toolNames=['外延生长炉','隔离刻蚀机','掩模对准曝光机','电子束蒸镀台','快速退火炉','清洗涂胶台','显影与剥离台','探针测试台','更衣柜','风淋室','样品柜','洁净室出口','分析电脑']
const stations=[[0,0,0],[1.14,-4.1,1],[1.14,-8.2,1],[1.14,-12.3,1],
  [10.67,-11.4,-1],[10.67,-7.3,-1],[10.67,-3.2,-1],[10.67,1,-1],
  [-1,-3,0],[2.55,-3,0],[-3.37,-.94,0],[6,6.85,2],[-5.5,-3,0]]
const routines={
  wash:['丙酮清洗','异丙醇清洗','去离子水漂洗','氮气吹干','热板脱水','旋涂光刻胶','软烘定膜'],
  develop:['显影形成窗口','去离子水冲洗','氮气吹干'],
  strip:['浸润胶层','剥离光刻胶与多余金属','冲洗残留物','吹干检查'],
  air:['关闭外侧门','侧向喷流除尘','循环过滤','打开内侧门']
}
const journey=[]
function task(key,step,station,title,hint,options={}){
  journey.push({key,step,station,tool:toolNames[station],title,hint,...options})
}
function lithography(part,step,machine){
  task('wash',step,5,part+' · 清洗涂胶','依次清洗、漂洗、吹干、脱水、旋涂和软烘。',{part})
  task('expose',step,2,part+' · 对准曝光','将掩模对准样片，曝光转移'+part+'图形。',{part,machine})
  task('develop',step,6,part+' · 显影冲洗','显影后用去离子水冲洗并吹干，检查开口。',{part,hour:true})
}
task('suit',0,8,'换上洁净服','在更衣柜完成清洁和穿戴，再去右侧的风淋室。')
task('air',0,9,'风淋除尘','进入风淋室，等喷流除尘结束、内侧门开启。')
task('stock',0,10,'领取外延样片','在样品柜选取一片氮化镓样片，核对材料层。',{hour:true})
task('growth',0,0,'回看外延生长','观察所选样片的生长过程，确认异质结结构。',{machine:0})
lithography('台面',1,2)
task('etch',1,1,'刻蚀隔离台面','沿光刻开口刻蚀，隔离相邻器件。',{machine:1,hour:true})
lithography('源漏',2,2)
task('deposit',3,3,'蒸镀源漏金属','金属落在开口和胶层表面，随后需返回湿台剥离。',{machine:3})
task('strip',3,6,'源漏金属剥离','去除胶层和上方金属，只留下源极与漏极。',{hour:true})
task('anneal',4,4,'快速热退火','观察升温、保温和冷却，让源漏形成欧姆接触。',{machine:4,hour:true})
lithography('栅极',5,5)
task('deposit',6,3,'蒸镀栅极金属','返回蒸镀台，在源漏之间形成栅金属层。',{machine:6})
task('strip',6,6,'栅极金属剥离','去除栅极周围的多余金属，检查双指栅图形。',{hour:true})
task('probe',7,7,'测量器件特性','分别扫描栅压和漏压。完成两组扫描后收片离场。',{hour:true})
task('exit',7,11,'退出洁净室','收好样片和测试数据，通过出口回到更衣区。')
task('change',7,8,'换回日常服装','依次归还洁净装备，再到左侧的分析区。')
task('pc',7,12,'在电脑上分析数据','调出两组曲线，检查电流、开关比并完成判读。')
task('done',8,12,'实验已完成','查看分析报告、导出数据，或沿用参数开始下一次实验。')
const node=()=>journey[state.stage]
const foyer=id=>[8,9,12].includes(id)
const locationId=()=>node().station
function shift(){
  const hours=journey.slice(0,state.stage).filter(n=>n.hour).length
  return two(8+hours)+':00　·　模拟余额 '+(hours?9-hours:50)+' 万日元'
}
function actionLabel(){
  const names={suit:'打开更衣柜',air:'进入风淋室',stock:'选择样片',probe:'打开探针台',exit:'收片并离场',change:'归还洁净服',pc:'打开分析电脑',done:'查看实验报告'}
  const n=node()
  const text=lab&&!near?'前往'+n.tool:names[n.key]||'操作'+n.tool
  $('#action').innerHTML=text+' <kbd>E</kbd>'
  $('#target').setAttribute('aria-label',text)
}
function hud(){
  const n=node(),end=journey.length-1
  $('#phase').textContent=(state.stage===end?'已完成':foyer(n.station)?n.station===12?'分析区':'更衣区':'洁净室')+'  '+two(Math.min(end,state.stage+1))+' / '+end
  $('#track').innerHTML=journey.slice(0,end).map((_,i)=>`<i class="${i<state.stage?'done':i===state.stage?'active':''}"></i>`).join('')
  $('#shift').textContent=shift()
  $('#task').textContent=n.title
  $('#objective').textContent=n.hint
  $('#status').textContent=state.stage<3?'尚未取样':state.scans===3?'已测器件':state.step===0?'外延样片':current().sample
  actionLabel();lab?.refresh()
}
function advance(){
  const old=locationId()
  state.stage++
  state.step=node().step
  state.kit=0
  near=false;$('#target').hidden=true
  if(node().key==='done')state.history=[{p:{...state.p},on:model(state.p).on},...state.history].slice(0,20)
  if(foyer(old)!==foyer(locationId()))lab?.go(locationId())
  save();hud();tone()
}
function jump(id=locationId()){
  if(foyer(id)!==foyer(locationId()))return
  near=false;$('#target').hidden=true
  modal.close();lab?.go(id);actionLabel()
  if(id!==locationId())toast(toolNames[id]+' · 当前任务为'+node().title)
}
function complete(title,diagramVisible=false){
  const n=node()
  show(title+'完成',`${diagramVisible?diagram:''}<div class="kicker">下一步 · ${n.title}</div><p>${n.hint}</p>${mainButton('前往'+n.tool)}<button id="walk" class="secondary">自己走过去</button>`)
  if(diagramVisible)crossSection(state.step,state.p)
  $('#confirm').onclick=()=>jump()
  $('#walk').onclick=()=>modal.close()
}
function use(id=locationId()){
  if(activeRun||modal.open)return
  const n=node()
  if(id!==locationId()){toast('请先完成「'+n.title+'」');return}
  if(lab&&!near){jump();return}
  if(n.key==='suit'||n.key==='change')return locker()
  if(n.key==='done')return report()
  if(n.key==='pc')return quiz()
  if(n.key==='probe')return testing()
  if(n.key==='stock')return stock()
  if(n.key==='exit'){
    if(state.scans!==3)return
    show(n.title,`<h3>探针已抬起，样片已装盒</h3><p>转移和输出特性已保存。请带上测量记录，经出口回到更衣柜。</p>${mainButton('离开洁净室')}`)
    $('#confirm').onclick=()=>{advance();jump()}
    return
  }
  if(routines[n.key])return routineDialog(n)
  processStep(n.machine)
}
function route(){
  const list=journey.slice(0,-1).map((n,i)=>{
    const active=i===state.stage
    const locked=foyer(n.station)!==foyer(locationId())
    return `<button data-step="${i}" class="${active?'now':''}" ${locked?'disabled':''}><b>${two(i+1)}</b><span>${n.title}</span><small>${i<state.stage?'已完成':active?'前往 →':n.tool}</small></button>`
  }).join('')
  show('实验路线',`<p>当前区域可自由参观。完成风淋才能入场，测量后由出口返回更衣区。</p><button class="primary" id="return">前往${node().tool}</button><div id="path">${list}</div>`)
  document.querySelectorAll('[data-step]').forEach(el=>el.onclick=()=>jump(journey[+el.dataset.step].station))
  $('#return').onclick=()=>jump()
}
function drawPlan(x,z,yaw){
  const g=$('#map canvas').getContext('2d'),outside=foyer(locationId())
  const point=outside?(x,z)=>[32+(x+7)*19,40+(z+3)*21]:(x,z)=>[18+(7-z)*11,23+(x+5)*11]
  g.clearRect(0,0,284,228);g.fillStyle='#16334b';g.fillRect(8,12,268,204)
  stations.forEach(([sx,sz],id)=>{
    if(foyer(id)!==outside)return
    let [a,b]=point(sx,sz)
    a=Math.max(30,Math.min(250,a));b=Math.max(32,Math.min(186,b))
    g.fillStyle=id===locationId()?'#65f3d4':'#49657d'
    g.fillRect(a-(outside?28:19),b-15,outside?56:38,30)
    g.fillStyle=id===locationId()?'#05243b':'#e5f2ff';g.font='bold 18px sans-serif';g.textAlign='center'
    g.fillText(outside?toolNames[id].slice(0,2):id===10?'样':id===11?'出':two(id+1),a,b+6)
  })
  g.save();g.translate(...point(x,z));g.rotate(-yaw-(outside?Math.PI/2:0))
  g.beginPath();g.moveTo(17,0);g.lineTo(-11,-11);g.lineTo(-6,0);g.lineTo(-11,11);g.closePath()
  g.fillStyle='#fcd065';g.fill();g.strokeStyle='#062437';g.lineWidth=2;g.stroke();g.restore()
}
function locker(){
  const back=node().key==='change'
  const items=back?['收好手套','归还洁净靴','归还连体洁净服','收好头罩与口罩','换回常服，清洁双手']:['清洁双手','戴好口罩和头罩','穿上连体洁净服','穿好洁净靴','戴好无尘手套']
  const k=state.kit,suit=back?4-k:k-1
  show(node().title,`<div class="kit">
    <svg viewBox="0 0 120 190" aria-label="洁净装备示意" fill="#92daec" stroke="#c6f9ff" stroke-width="2" stroke-linejoin="round">
    <g opacity="${suit>=1?1:.14}"><path d="M40 47V26Q40 4 60 4T80 26V47Z"/><rect x="45" y="18" width="30" height="15" rx="6" fill="#244966"/><path d="M46 35H74L66 43H54Z" fill="white"/></g>
    <g opacity="${suit>=2?1:.14}"><path d="M39 50H81L96 59 112 97 96 104 83 78 86 153 65 154 60 104 55 154 34 153 37 78 24 104 8 97 24 59Z"/><path d="M60 52V100M39 91H81M68 65H78V75H68Z" fill="none" stroke="#4986a6"/></g>
    <path opacity="${suit>=3?1:.14}" d="M33 159H55V182H22V173L33 168ZM65 159H87V168L98 173V182H65Z"/>
    <path opacity="${suit>=4?1:.14}" fill="#60f8dc" d="M8 102L21 108 17 121Q10 133 3 119ZM112 102L99 108 103 121Q110 133 117 119Z"/></svg>
    <div>${items.map((v,i)=>`<p class="${i<=k?'good':''}">${i<k?'✓':i===k?'›':'·'}　${v}</p>`).join('')}</div></div>
    <p>${back?'设备区工作已结束。换回常服后到左侧分析电脑查看数据。':'逐项穿戴并检查袖口、裤脚，完成后再进入风淋室。'}</p>${mainButton(items[k])}`)
  $('#confirm').onclick=()=>{
    if(++state.kit===items.length){advance();complete(back?'换装':'更衣')}
    else {save();locker()}
  }
}
function stock(){
  const p={...state.p}
  show('领取样片',`<div class="row field"><i class="wafer"></i><b>AlGaN / AlN / GaN</b></div><p>选择样片材料结构。下一站将回放其外延生长过程。</p>
    ${steps[0].fields.map(([k,name,unit,min,max,step])=>`<div class="field"><label class="row" for="${k}">${name}<output id="v-${k}"></output></label><input type="range" id="${k}" min="${min}" max="${max}" step="${step}" value="${p[k]}"></div>`).join('')}
    <small>模拟样品费 42 万日元 · 每轮领取一片</small>${mainButton('领取并登记样片')}`)
  for(const [k,,unit] of steps[0].fields){
    const el=$('#'+k)
    el.oninput=()=>{p[k]=Number(el.value);$('#v-'+k).textContent=el.value+' '+unit}
    el.oninput()
  }
  $('#confirm').onclick=()=>{state.p=p;advance();complete('取样')}
}
function recipe(i){
  const s=steps[i],n=node()
  if(n.key==='growth')return {...s,task:n.title,fields:[],detail:`样片已登记。铝组分 ${state.p.al}%，势垒 ${state.p.barrier} nm，AlN 间隔层 ${state.p.spacer} nm。${s.detail}`}
  if(n.part==='台面')return {...s,task:'定义台面图形',detail:'对准台面掩模，曝光确定有源区的边界。显影、漂洗和吹干后才可刻蚀。',fields:[steps[1].fields[0]]}
  if(i===1)return {...s,fields:s.fields.slice(1)}
  return s
}
function sample(){
  const n=node()
  const log=journey.slice(0,state.stage).map((s,i)=>`<li>${two(i+1)} · ${s.title}${routines[s.key]?`<small>${routines[s.key].join(' → ')}</small>`:''}</li>`).join('')
  const params=steps.slice(0,Math.max(state.step,state.stage>=3?1:0)).flatMap(s=>s.fields)
  show('实验记录',`<h3>${shift()}</h3><p>${state.stage===journey.length-1?'实验完成':'当前任务 · '+n.title}</p>
    ${mainButton(n.key==='done'?'查看报告':'前往当前工位')}
    ${state.stage>=3?diagram:''}<div class="note">${params.map(([k,name,unit,,,,,,labels])=>`<div class="row">${name}<b>${labels?labels[state.p[k]]:state.p[k]+' '+unit}</b></div>`).join('')||'样片待领取'}</div>
    <h3>已完成的操作</h3><ul class="journal">${log||'从更衣柜开始本次实验。'}</ul>
    ${state.history.length?'<h3>近期样片 · 导通电流</h3>'+state.history.map((h,i)=>`<p>样片 ${state.history.length-i}　${Number(h.on).toFixed(2)} mA</p>`).join(''):''}`)
  if(state.stage>=3)crossSection(Math.max(1,state.step),state.p)
  $('#confirm').onclick=()=>n.key==='done'?report():jump()
}

function deviceViews(){
  return `<details class="inspect-device"><summary>查看双指栅版图与能带</summary>
    <canvas id="layout" width="760" height="325" aria-label="器件俯视图和能带示意"></canvas>
    <label for="bias">栅压　<output id="biasText">0 V</output></label>
    <input id="bias" type="range" value="0" min="-6" max="0" step=".1">
    <small>拖动栅压，观察栅下势垒和电子浓度变化。图形仅作定性示意。</small></details>`
}
function bindDevice(){
  const p=state.p,ctx=$('#layout').getContext('2d')
  const bias=$('#bias')
  bias.oninput=()=>{
    const v=+bias.value
    $('#biasText').textContent=v.toFixed(1)+' V'
    function rect(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    function text(s,x,y){ctx.fillStyle='#d9edff';ctx.font='21px sans-serif';ctx.fillText(s,x,y)}
    rect('#10283f',0,0,760,325)
    text('俯视图 · 双指栅',24,34)
    const top=158-p.width*.425
    rect('#245c83',25,top,324,2*(158-top))
    for(let j of [-1,1]){
      const x=163+j*(78+p.gap*6)+p.offset*8
      rect('#ffca61',x,88,43,148)
      text(j===-1?'源极':'漏极',x,276)
      rect('#63f4cd',186+j*27+p.gateOffset*18,55,8*p.length,28+p.gateWidth*.84)
    }
    rect('#63f4cd',159+p.gateOffset*18,55,54+p.length*8,14)
    text('栅极',164,306)
    text('栅下导带 · 示意',410,34)
    rect('#103958',412,62,123,200)
    rect('#1b506c',535,62,204,200)
    rect('#82cdff',416,184,317,2)
    text('费米能级',626,176)
    const valley=223+v*19
    ctx.strokeStyle='#ffca61';ctx.lineWidth=4;ctx.beginPath()
    ctx.moveTo(412,98-v*5);ctx.lineTo(534,valley-62);ctx.lineTo(535,valley)
    ctx.quadraticCurveTo(559,valley-102,731,95);ctx.stroke()
    for(let j=0;j<12*Math.max(0,1-v/model(p).vth);j++){
      rect('#58ffd9',540+j%4*7,185+Math.floor(j/4)*7,4,4)
    }
    text('AlGaN',425,295);text('GaN',578,295)
  }
  bias.oninput()
}
