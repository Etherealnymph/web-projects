const $=s=>document.querySelector(s)
const icons={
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

const steps=[
  {tool:'外延生长炉',task:'生长异质结',hint:'在 GaN 上生长 AlGaN 势垒层，让电子聚集在两层材料的交界处。',sample:'初始衬底',
   detail:'氮化镓（GaN）和铝镓氮（AlGaN）的极化差异有助于在界面附近形成二维电子气。它是高电子迁移率晶体管（HEMT）的导电通道。',
   fields:[['al','铝组分','%',18,32,1,25,'提高铝含量会增加模型中的沟道电荷，也需要更负的栅压才能关断。'],['barrier','势垒厚度','nm',12,28,1,20,'厚势垒有助于积累电子，但会减弱栅极控制。']]},
  {tool:'隔离刻蚀机',task:'定义有源区',hint:'隔离相邻器件，保留源极与漏极之间的导电通道。',sample:'外延片',
   detail:'台面刻蚀移除有源区外围的沟道，限制电流路径。这里用有源区宽度代表有效栅宽，越宽的器件可并行传输越多电流。',
   fields:[['width','有源区宽度','µm',50,200,10,100,'后续曲线显示总电流，比较两次实验时请留意器件宽度。']]},
  {tool:'源漏光刻机',task:'对准源漏图形',hint:'调整掩模，让接触窗口对准晶圆上的标记。',sample:'隔离台面',
   detail:'光刻决定金属落在哪里。移动掩模，使两组十字重合。偏移会减少有效接触面积，增加串联电阻。',
   fields:[['offset','横向偏移','µm',-1,1,.1,.5,'把偏移调到 0 µm，可获得完整的接触面积。']]},
  {tool:'金属沉积台',task:'沉积源漏金属',hint:'在开口处形成源极和漏极，建立外部电流通路。',sample:'源漏开窗',
   detail:'金属沉积与剥离后，金属只保留在开口处。这里用金属覆盖率表示接触完整度，覆盖不足会限制导通电流。',
   fields:[['coverage','金属覆盖率','%',70,100,5,95,'比较不同覆盖率，观察探针台输出曲线的变化。']]},
  {tool:'快速退火炉',task:'形成欧姆接触',hint:'调整退火程度，减小金属与半导体之间的接触电阻。',sample:'源漏金属',
   detail:'低电阻的欧姆接触有助于电子进出沟道。教学模型将退火效果简化为三个等级，退火不足或过度都会增加接触损耗。',
   fields:[['anneal','退火程度','',0,2,1,1,'选择适中可让本模型的接触电阻最低。',['不足','适中','过度']]]},
  {tool:'栅极光刻机',task:'设定栅长',hint:'在源极和漏极之间定义栅极，调节栅极控制的沟道长度。',sample:'欧姆接触',
   detail:'栅极通过电场改变沟道中的电子浓度。简化模型中，缩短栅长会减小沟道电阻，短沟道效应未计入。',
   fields:[['length','栅长','µm',.5,2,.1,1,'比较不同栅长下的导通电流。']]},
  {tool:'栅极蒸镀台',task:'制作肖特基栅',hint:'选择栅金属势垒，完成耗尽型晶体管结构。',sample:'栅极开窗',
   detail:'栅极与势垒层形成肖特基接触。这个器件在零栅压下导通，施加负栅压会逐渐耗尽沟道电子。',
   fields:[['gate','栅势垒','',0,2,1,1,'在模型中，提高栅势垒会使阈值电压向正方向移动。',['较低','标准','较高']]]},
  {tool:'探针测试台',task:'测量器件特性',hint:'扫描栅压与漏压，看看栅极如何改变漏极电流。',sample:'待测器件',fields:[]}
]
steps[0].fields.push(['spacer','AlN 间隔层','nm',0,2,.5,.5,'选择样片的间隔层厚度。0 表示无间隔层。'])
steps[1].fields.push(['depth','台面刻蚀深度','nm',10,90,5,50,'深度不足时，有源区外围可能仍有电流通过。'])
steps[2].fields.push(['gap','源漏间距','µm',3,8,.5,5,'为双指栅极留出对准空间。'])
steps[3].fields.push(['metal','源漏金属','',0,2,1,0,'在本模型中，接触金属会改变串联损耗。',['钛铝镍金','钛铝金','镍金']])
steps[4].fields.push(['temp','模拟退火温度','°C',600,950,25,800,'仅用于比较虚拟样片的接触损耗。'])
steps[5].fields.push(['gateWidth','栅宽','µm',20,220,10,110,'栅宽不足时不能覆盖整个台面。'],['gateOffset','栅极偏移','µm',-1,1,.1,0,'观察错位对关断电流的影响。'])
steps[6].fields.push(['gateMetal','栅极金属','',0,2,1,0,'材料改变本模型中的开启位置。',['镍金','铂金层叠','钛金层叠']])
const fields=steps.flatMap(s=>s.fields)
const defaults=()=>Object.fromEntries(fields.map(f=>[f[0],f[6]]))
const valid=p=>p&&fields.every(([key,,,lo,hi])=>Number.isFinite(p[key])&&p[key]>=lo&&p[key]<=hi)
const initial={stage:0,step:0,kit:0,history:[],p:defaults(),scans:0,previous:null,theme:'dark',font:16,size:'fit',audio:false}
let state={...initial},storage=true
try{
  const s=JSON.parse(localStorage.getItem('waferlab.v2'))
  if(s&&valid(s.p)&&Number.isInteger(s.stage)&&journey[s.stage]&&[0,1,2,3].includes(s.scans)){
    state={...initial,...s,previous:valid(s.previous)?s.previous:null}
    state.step=node().step
  }else if(!s){
    const old=JSON.parse(localStorage.getItem('waferlab.v1'))
    if(old){
      const p={...defaults(),...old.p}
      if(valid(p))state.p=p
      for(const key of ['theme','font','size','audio'])state[key]=old[key]??initial[key]
      state.previous=old.step===8?{...state.p}:null
    }
  }
}catch{storage=false}
function save(){
  try{localStorage.setItem('waferlab.v2',JSON.stringify(state))}catch{storage=false}
}
const systemTheme=matchMedia('(prefers-color-scheme:dark)')
function apply(){
  document.documentElement.dataset.theme=state.theme==='auto'?(systemTheme.matches?'dark':'light'):state.theme
  document.documentElement.style.fontSize=Number(state.font)+'px'
  $('#room').dataset.size=state.size
  $('#audio').innerHTML=icon(state.audio?'sound':'muted')
  $('#audio').title=state.audio?'关闭音效':'开启音效'
  $('#audio').setAttribute('aria-label',$('#audio').title)
  lab?.refresh()
}
let lab,ctx,notifier,near=false
function tone(){
  if(!state.audio||!window.AudioContext)return
  ctx??=new AudioContext()
  const s=ctx.createOscillator(),g=ctx.createGain()
  s.frequency.value=740;g.gain.value=.046;g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.19)
  s.connect(g).connect(ctx.destination);s.start();s.stop(ctx.currentTime+.2)
}
function toast(msg){
  clearTimeout(notifier)
  $('#toast').textContent=msg;$('#toast').hidden=false
  notifier=setTimeout(()=>$('#toast').hidden=true,2600)
}
const two=n=>String(n).padStart(2,'0')
const current=()=>steps[Math.min(state.step,7)]
const modal=$('#modal')
function show(title,html){
  lab?.stop()
  modal.classList.toggle('report',title.startsWith('实验报告'))
  $('#title').textContent=title
  $('#body').innerHTML=html
  if(!modal.open)modal.showModal()
  modal.scrollTop=0;$('#close').focus({preventScroll:true})
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
}}
function position({x,z,yaw,inFront,dx,dy,dist,visible}){
  const marker=$('#target')
  const wasNear=near
  near=inFront&&dist<=5.2
  if(near!==wasNear)actionLabel()
  marker.hidden=!(inFront&&visible&&dx>.09&&dx<.91&&dy>.21&&dy<.79&&dist<6.3)
  marker.style.left=dx*100+'%';marker.style.top=dy*100+'%'
  $('#distance').textContent=node().tool+' · '+dist.toFixed(1)+' m'
  drawPlan(x,z,yaw)
}
const mainButton=text=>`<button class="primary" id="confirm">${text} ${icon('arrow')}</button>`
const diagram='<canvas id="section" width="820" height="296" aria-label="晶体管截面示意图"></canvas>'
function crossSection(n,p){
  const mesa=node().part==='台面'
  if(mesa)n=1
  const g=$('#section').getContext('2d')
  function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function txt(t,x,y,c='#f6fdff'){g.fillStyle=c;g.font='23px sans-serif';g.textAlign='center';g.fillText(t,x,y)}
  g.clearRect(0,0,820,296)
  rect('#47607c',46,224,728,52);txt('衬底',410,258)
  if(!n){txt('等待外延生长',410,143);return}
  const left=n>=2?116:46,w=820-left*2,y=151-p.barrier*1.65
  rect('#2669a6',46,170,728,54);rect('#2669a6',left,151,w,20)
  txt('GaN  沟道层',410,207)
  rect('#148592',left,y,w,151-y);txt('AlGaN',278,y+(151-y)/2+8)
  for(let x=left+5;x<820-left;x+=400/p.al)rect('#8cfff0',x,153,7,6)
  txt('二维电子气',592,188,'#98ffea')
  if(p.spacer)rect('#ffe49e',left,148,w,3)
  if(mesa){
    const span=100+p.width*2
    rect('#936fd6',410-span/2,y-25,span,25);txt('台面掩模 · '+p.width+' µm',410,y-40)
  }
  const shift=p.offset*42
  if(n===3){
    for(const x of [190,630]){
      for(const [dx,c] of [[0,'#ffd15f'],[shift,'#4affed']]){
        rect(c,x+dx-16,40,32,4);rect(c,x+dx-2,26,4,32)
      }
    }
    rect('#936fd6',110+shift,y-28,24,28);rect('#936fd6',246+shift,y-28,328,28);rect('#936fd6',686+shift,y-28,24,28)
  }
  if(n>=4){
    const width=p.coverage*1.12
    for(const [x,t] of [[190,'源极'],[630,'漏极']]){
      rect('#efb448',x+shift-width/2,y-37,width,37);txt(t,x+shift,y-50)
      if(n>=5)rect('#fff08e',x+shift-width/2,y-6,width,8)
    }
  }
  if(n>=6){
    const w=p.length*80
    if(n===6){
      rect('#936fd6',320,y-32,90-w/2,32);rect('#936fd6',410+w/2,y-32,90-w/2,32)
    }else rect('#ff9769',410-w/2,y-55,w,55)
    txt(n===6?'栅极窗口':'栅极',410,y-66)
  }
}
function processStep(i,p={...state.p}){
  const s=recipe(i)
  const controls=s.fields.map(([k,name,unit,min,max,step])=>`<div class="field"><label class="row" for="${k}">${name}<output id="value-${k}"></output></label><input type="range" id="${k}" min="${min}" max="${max}" step="${step}" value="${p[k]}"><small>${s.fields.find(f=>f[0]===k)[7]}</small></div>`).join('')
  show(two(state.stage+1)+' · '+node().tool,`<h3>${s.task}</h3><p>${s.detail}</p>${diagram}${controls}${mainButton('启动加工')}`)
  crossSection(i+1,p)
  for(const [k,,unit,,,,,,labels] of s.fields){
    const input=$('#'+k)
    input.oninput=()=>{
      p[k]=Number(input.value)
      $('#value-'+k).textContent=labels?labels[p[k]]:p[k]+' '+unit
      crossSection(i+1,p)
    }
    input.oninput()
  }
  $('#confirm').onclick=()=>operate(i,p,0,()=>{
    state.p=p;advance()
    complete(s.task,true)
  },()=>processStep(i,p))
}
// Normalized teaching model. No fitted material constants or process recipes.
function model(p){
  const charge=(p.al/25)**.85*(p.barrier/20)**.55
  const vth=-2.8*charge+.32*(p.gate-1)+.09*p.gateMetal-.08*(p.spacer-.5)
  const leak=Math.max(0,1-p.gateWidth/p.width,1-p.depth/(p.barrier+p.spacer+5),Math.abs(p.gateOffset)*.08)
  const losses=[1,.87,.26][p.metal]*Math.exp(-(((p.temp-800)/160)**2))/(1+.04*(p.gap-5))
  const contact=(p.coverage/100)*(1-.27*Math.abs(p.offset))*[.61,1,.78][p.anneal]
  const scale=losses*charge*contact*(p.width/100)*88/(.45+.55*p.length)
  function id(vgs,vds){
    const over=Math.max(0,vgs-vth)
    return scale*((over/(-vth))**1.65*Math.tanh(vds/(.55*over+.32))+(.00015+leak)*vds/5)
  }
  const on=id(0,5),off=id(-6,5)
  return {id,vth,on,off,density:on/p.gateWidth,ratio:on/off}
}
function series(p,tab){
  const {id}=model(p)
  return Array.from({length:101},(_,i)=>{
    const x=tab?i*.06:-6+i*.06
    return [x,...(tab?[0,-1,-2,-3].map(v=>id(v,x)):[id(x,5)])]
  })
}
function plot(tab,ready){
  const g=$('#plot').getContext('2d'),data=series(state.p,tab)
  const colors=['#5af8d4','#ffc365','#98aeff','#f397dc'],top=Math.max(10,Math.ceil(model(state.p).on/20)*20)
  g.clearRect(0,0,820,430)
  function text(s,x,y,color='#c9dfed',align='center'){
    g.fillStyle=color;g.textAlign=align;g.font='22px sans-serif';g.fillText(s,x,y)
  }
  text('漏极电流 Iᴅ (mA)',30,40,'#d9f0ff','left')
  if(tab)[0,-1,-2,-3].forEach((v,i)=>text('栅压 '+v+' V',293+i*143,40,colors[i]))
  else text('漏压 5 V',708,40)
  g.strokeStyle='#315168';g.lineWidth=1
  for(let i=0;i<=4;i++){
    const y=344-68*i;g.strokeRect(94,y,680,1);text(top*i/4,78,y+7,undefined,'right')
  }
  for(let i=0;i<=6;i++){
    const x=94+680*i/6;g.strokeRect(x,72,1,272);text(tab?i:i-6,x,376)
  }
  text(tab?'漏源电压 (V)':'栅源电压 (V)',435,412)
  if(!ready){text('等待扫描',430,212);return}
  for(let j=data[0].length-1;j>=1;j--){
    g.beginPath();g.strokeStyle=colors[j-1];g.lineWidth=4
    data.forEach((row,i)=>g.lineTo(94+i*6.8,344-row[j]*272/top))
    g.stroke()
  }
}
const tabs=tab=>`<div class="tabs">${['转移特性','输出特性'].map((label,i)=>`<button data-tab="${i}" aria-pressed="${i===tab}">${label} ${state.scans&(1<<i)?'✓':''}</button>`).join('')}</div><canvas id="plot" class="slide" width="820" height="430" aria-label="${tab?'输出特性曲线':'转移特性曲线'}"></canvas>`
function bindTabs(tab,fn){
  document.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>{
    const next=+el.dataset.tab
    if(next===tab)return
    fn(next)
    $('#plot').style.setProperty('--from',next>tab?'18px':'-18px')
    $('[data-tab="'+next+'"]').focus()
  })
}
function testing(tab=state.scans===1?1:0){
  const ready=state.scans&(1<<tab)
  const text=tab?'固定四组栅源电压，分别把漏源电压从 0 V 扫到 6 V，观察电流如何趋于饱和。':'固定漏源电压为 5 V，将栅源电压从 −6 V 扫到 0 V，找出沟道开始导通的位置。'
  show('探针测试台',`${tabs(tab)}<p>${text}</p>${deviceViews()}<small>教学模型 · 每条曲线 101 个采样点</small>${mainButton(!ready?'开始扫描':state.scans===3?'结束测量，准备离场':'切换到另一组测试')}`)
  plot(tab,ready);bindTabs(tab,testing);bindDevice()
  $('#confirm').onclick=()=>{
    if(!ready)operate(7,state.p,tab,()=>{
      state.scans|=1<<tab;save();tone();testing(tab)
    },()=>testing(tab))
    else if(state.scans!==3)testing(1-tab)
    else {advance();complete('两组电学测试')}
  }
}
function quiz(){
  const m=model(state.p)
  show('分析电脑 · 判读曲线',`${tabs(0)}${deviceViews()}<div class="note">漏压 5 V · 导通 ${m.density.toFixed(3)} A/mm · 开关比 ${m.ratio.toFixed(1)}<br>实验目标为 1 A/mm 和开关比 100。</div><h3>当栅源电压从 0 V 变到 −6 V，为什么漏极电流会减小？</h3><button class="secondary" id="wrong">源极与漏极之间的距离变大</button><button class="secondary" id="right">栅下的二维电子气逐渐耗尽</button><p id="reason" role="status"></p>`)
  plot(0,true);bindDevice()
  function switchPlot(tab){
    plot(tab,true)
    $('#plot').setAttribute('aria-label',tab?'输出特性曲线':'转移特性曲线')
    document.querySelectorAll('[data-tab]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.tab)===tab))
    bindTabs(tab,switchPlot)
  }
  bindTabs(0,switchPlot)
  $('#wrong').onclick=()=>$('#reason').textContent='源漏间距在光刻时已经确定。再想想，负栅压会怎样影响沟道中的电子？'
  $('#right').onclick=()=>{advance();report()}
}
function report(tab=0){
  const m=model(state.p),last=state.previous&&model(state.previous),delta=last?m.on-last.on:0
  show('实验报告 · GaN HEMT',`<strong class="good">已完成全程 · 17:00</strong><div class="metrics"><div class="metric">导通电流<b>${m.on.toFixed(2)} mA</b></div><div class="metric">模型阈值电压<b>${m.vth.toFixed(2)} V</b></div></div>${tabs(tab)}
    <p>${tab?'相同漏压下，栅压越负，沟道中的电子越少，漏极电流越小。漏压升高时，电流逐渐趋于饱和。':'负栅压使栅下的二维电子气逐渐耗尽。这片器件在零栅压下导通，在低于阈值的栅压下仍可能有旁路电流。'}</p>
    <div class="note">归一化电流 ${m.density.toFixed(3)} A/mm · 开关比 ${m.ratio.toFixed(1)}<br>
    ${m.ratio<100?'检查台面深度、栅宽和栅极对准。':m.density<1?'尝试缩短栅长或降低接触损耗。':'两项实验目标均已达到。'}</div>
    <div class="note">导通电流取栅压 0 V、漏压 5 V。${last?`上一片为 ${last.on.toFixed(2)} mA，本次变化 ${delta>0?'+':''}${delta.toFixed(2)} mA。`:'再做一片并改变一个参数，即可比较两次导通电流。'}数据来自简化教学模型，仅供定性比较。</div>
    ${deviceViews()}<button class="primary" id="csv">导出曲线与参数 CSV</button><button class="secondary" id="again">再做一片</button>`)
  plot(tab,true);bindTabs(tab,report);bindDevice()
  $('#csv').onclick=()=>{
    const lines=[['参数','值','单位'],...fields.map(([k,name,unit,,,,,,labels])=>[name,labels?labels[state.p[k]]:state.p[k],unit]),
      ['模型阈值电压',m.vth.toFixed(4),'V'],[],['栅源电压(V)','漏极电流(mA)@漏压5V'],...series(state.p,0),
      [],['漏源电压(V)',...[0,-1,-2,-3].map(v=>'漏极电流(mA)@栅压'+v+'V')],...series(state.p,1)]
    const url=URL.createObjectURL(new Blob(['\ufeff'+lines.map(row=>row.map(v=>typeof v==='number'?+v.toFixed(6):v).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
    const link=document.createElement('a')
    link.href=url;link.download='WaferLab-GaN-HEMT.csv';link.click()
    setTimeout(()=>URL.revokeObjectURL(url),2000)
  }
  $('#again').onclick=()=>restart(true)
}
function restart(compare){
  show(compare?'开始下一片':'重置实验',`<p>${compare?'保留本次参数作为下一片的初值。完成后会比较两片器件的导通电流。':'清除当前晶圆进度和对照数据，保留界面设置。'}</p>${mainButton('确认并返回更衣区')}`)
  $('#confirm').onclick=()=>{
    state.previous=compare?{...state.p}:null
    if(!compare)state.p=defaults()
    state.step=state.scans=state.stage=state.kit=0;save();hud();jump()
  }
}
function settings(){
  const select=(key,name,values)=>`<label class="row">${name}<select id="${key}">${Object.entries(values).map(([k,v])=>`<option value="${k}" ${state[key]==k?'selected':''}>${v}</option>`).join('')}</select></label>`
  show('实验室设置',`${select('theme','界面主题',{dark:'夜间',light:'日间',auto:'跟随系统'})}${select('font','字体大小',{14:'小',16:'标准',18:'大'})}${select('size','默认窗口大小',{fit:'填满窗口',wide:'宽屏 · 1440 × 900',compact:'紧凑 · 1120 × 720'})}<small>窗口大小限制实验区的最大尺寸，全屏时自动铺满。${storage?'设置和加工进度自动保存在这台设备上。':'本次会话无法保存进度。'}</small>
    <a class="link" target="_blank" rel="noopener noreferrer" href="https://etherealnymph.github.io/web-projects/index.html">作者 Etherealnymph ${icon('arrow')}</a><button class="danger" id="reset">重置实验进度</button>`)
  for(const key of ['theme','font','size'])$('#'+key).onchange=e=>{
    state[key]=key==='font'?Number(e.target.value):e.target.value;apply();save()
  }
  $('#reset').onclick=()=>restart(false)
}
$('#help').onclick=()=>show('操作指南',`<h3>制作一片氮化镓晶体管</h3>
  <p>先在更衣柜穿戴洁净服，完成风淋后取样。台面、源漏和栅极均需单独清洗、光刻与显影。双扫描后退出洁净室、换回常服，到分析电脑完成判读。青色菱形指向当前设备。</p>
  <div class="note">用 WASD 行走，方向键或拖动画面环视。手机用左下摇杆移动。点击设备或按 E 交互，距离较远时会先带你到设备前。</div>
  <p>按 M 或点「实验路线」可直接到达任一工位。右下角「实验记录」显示流程、截面和参数。按 Esc 关闭面板。</p>
  <p>启动加工或扫描后，观察机台内部的动作。按 Esc 可暂停或继续。停止后可修改参数，完成出片后才会保存进度。</p>
  <small>WaferLab 1.2 · 仅用于教学，工序有简化，模拟数据不可用于设备操作或工程设计。</small>
  <a class="link" href="https://okumura-lab.github.io/hemt/" target="_blank" rel="noopener noreferrer">灵感来源 · 奥村研究室 GaN HEMT Lab</a>`)
$('#audio').onclick=()=>{state.audio=!state.audio;apply();save();tone();toast(state.audio?'操作音效已开启':'操作音效已关闭')}
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await $('#room').requestFullscreen()}
  catch{toast('当前浏览器无法切换全屏')}
}
// Touch browsers can suppress the next synthetic click after a joystick drag.
$('#settings').onpointerup=e=>{
  if(e.pointerType==='touch'&&!modal.open&&document.elementFromPoint(e.clientX,e.clientY)?.closest('#settings')){
    e.preventDefault()
    settings()
  }
}
$('#settings').onclick=()=>{if(!modal.open)settings()}
$('#map').onclick=$('#route').onclick=route
$('#sample').onclick=sample
$('#action').onclick=$('#target').onclick=()=>use()
addEventListener('keydown',e=>{
  if(activeRun){
    if(e.code==='Escape'&&!e.repeat)$('#pause').click()
    return
  }
  if(modal.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='KeyE')use()
  if(e.code==='KeyM')route()
})
systemTheme.addEventListener('change',apply)
apply()
let suspendedLab
function sceneAvailable(ok){
  $('#room').classList.toggle('offline',!ok)
  $('#fallback').hidden=ok
  if(!ok)$('#target').hidden=true
  hud()
}
$('#view').addEventListener('webglcontextlost',()=>{
  suspendedLab=lab;lab=null;sceneAvailable(false)
})
$('#view').addEventListener('webglcontextrestored',()=>{
  lab=suspendedLab;sceneAvailable(!!lab)
})
try{lab=makeLab($('#view'),use,position)}
catch(err){
  console.warn('三维场景不可用',err)
  sceneAvailable(false)
}
hud()
if(!storage)toast('当前浏览器未开放本地存储，进度仅在本次会话中有效。')
