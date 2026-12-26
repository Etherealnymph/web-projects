'use strict'
const $=id=>document.getElementById(id)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const norm=a=>((a%360)+360)%360
const tick=()=>new Promise(resolve=>setTimeout(resolve,0))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const input=(id,label,value,min,max,step=1)=>`<div><label class="label" for="${id}">${label}</label><input type="number" required id="${id}" value="${value}" min="${min}" max="${max}" step="${step}"></div>`
const select=(id,label,items,value)=>`<div><label class="label" for="${id}">${label}</label><select id="${id}">${Object.entries(items).map(([key,name])=>`<option value="${key}" ${value==key?'selected':''}>${name}</option>`).join('')}</select></div>`
const apiFormat='<p>填写支持 OrbitPix 协议的 HTTPS 接口。按 JSON 发送 POST 请求，可选 Bearer 密钥。</p><p>输入为 images 数组，每项包含 angle（度）和 src（图片 Data URL），另有 count 和 strength。需要说明时另附 prompt 字段。返回 results 数组，每项包含 glb（内嵌贴图的 GLB Base64）或 images（与输入同格式）。</p><p>服务须允许跨域请求。应用会等候最多 3 分钟。</p>'
let prefs={theme:'system',size:14,window:'1320x860',panel:'auto',count:3,remove:true}
try{Object.assign(prefs,JSON.parse(localStorage.getItem('orbitpix')||'{}'))}catch{}
const dark=matchMedia('(prefers-color-scheme: dark)')
function applyPrefs(save=false){
  const isDark=prefs.theme==='dark'||(prefs.theme==='system'&&(window.OrbitAndroid?OrbitAndroid.isDark():dark.matches))
  document.documentElement.dataset.theme=isDark?'dark':'light'
  if(window.OrbitAndroid){
    document.documentElement.dataset.panel=prefs.panel||'auto'
    window.OrbitAndroid.setDarkBars(isDark)
  }
  document.documentElement.style.fontSize=prefs.size+'px'
  $('amount').textContent=prefs.count
  $('less').disabled=prefs.count<=1
  $('more').disabled=prefs.count>=6
  if(save===true)try{localStorage.setItem('orbitpix',JSON.stringify(prefs))}catch{toast('当前环境无法保存偏好设置')}
}
applyPrefs()
dark.addEventListener('change',applyPrefs)
window.addEventListener('orbit-themechange',applyPrefs)
let timer
function toast(message){
  if(window.OrbitVideo?.isOpen()){window.OrbitVideo.notify(message);return}
  if($('photoLab')?.open){$('labStatus').textContent=message;return}
  $('toast').textContent=message
  $('toast').hidden=false
  clearTimeout(timer)
  timer=setTimeout(()=>$('toast').hidden=true,3200)
}
const dialog=$('modal')
let closeTask=null
function modal(title,body,action,fn){
  $('modalTitle').textContent=title
  $('body').innerHTML=body
  dialog.classList.toggle('options',!!$('body').querySelector('#theme'))
  $('actions').hidden=false
  $('submit').hidden=!action
  $('submit').textContent=action||''
  $('cancel').textContent=action?'取消':'知道了'
  $('error').hidden=true
  closeTask=null
  $('form').onsubmit=e=>{
    e.preventDefault()
    const done=fn
    dialog.close()
    done?.()
  }
  if(!dialog.open)dialog.showModal()
  $('body').scrollTop=0
}
function dismiss(){if(closeTask)closeTask();else dialog.close()}
dialog.oncancel=e=>{e.preventDefault();dismiss()}
$('close').onclick=$('cancel').onclick=dismiss
let busy=false
async function run(title,fn){
  if(busy)return
  busy=true
  const abort=new AbortController()
  modal(title,'<p id="progressText">正在准备…</p><progress id="progress"></progress>')
  $('cancel').textContent='取消'
  closeTask=()=>abort.abort()
  const progress=(s,x)=>{
    $('progressText').textContent=s
    if(x!=null)$('progress').value=x
  }
  try{
    await tick()
    await fn(progress,abort.signal,abort)
    dialog.close()
  }catch(e){
    if(abort.signal.aborted||e.name==='AbortError')dialog.close()
    else modal('操作未完成','<p>'+esc(e.message||'请检查输入后重试')+'</p>')
  }finally{closeTask=null;busy=false}
}
function check(signal){if(signal.aborted)throw new DOMException('已取消','AbortError')}
$('help').onclick=()=>modal('使用帮助',`<p><b>1　添加照片</b><br>围绕同一物体，保持高度与距离一致。从正面沿物体右侧依次拍摄。建议 4 至 12 张，最多 16 张。点照片可调整角度和顺序。</p>
 <p><b>2　生成视图</b><br>单图会推测背面。人像按发色、衣物和外轮廓生成背影，物品按边缘颜色补全。结果只是假设。要保留真实细节，建议再拍背面。多角度重建通过轮廓相交估算形状，适合纯色背景或透明图。未拍到的纹理和凹面可能失真。示例是内置三维模型。</p>
 <p><b>3　旋转和导出</b><br>拖动旋转，双指或滚轮缩放。点击角度可精确定位。导出采用当前案例，辅助线不会写入作品。关闭应用会清除照片和结果。</p>
 <button type="button" class="link" id="demoBtn">重新载入小狐狸示例</button>`,'关闭')
$('body').addEventListener('click',e=>{if(e.target.id==='demoBtn')confirmDemo()})
$('rename').onclick=()=>{
  modal('修改作品名称','<input aria-label="作品名称" required id="newName" maxlength="50" value="'+esc($('name').textContent)+'">','保存',()=>{
    $('name').textContent=$('newName').value.trim()||'未命名作品'
  })
  $('newName').select()
}
$('settings').onclick=()=>{
  const original={...prefs}
  let saved=false
  modal('设置',select('theme','主题',{system:'跟随系统',light:'日间',dark:'夜间'},prefs.theme)
    +select('font','字体大小',{13:'小 · 13 px',14:'标准 · 14 px',16:'大 · 16 px',18:'特大 · 18 px'},prefs.size)
    +(window.OrbitAndroid
      ? select('panel','默认窗口大小（工具面板宽度）',{compact:'紧凑',auto:'标准',wide:'宽大'},prefs.panel)
      : select('win','默认窗口大小（Windows 下次启动生效）',{'1024x680':'1024 × 680','1180x760':'1180 × 760','1320x860':'1320 × 860','1440x900':'1440 × 900','1600x1000':'1600 × 1000',maximized:'最大化'},prefs.window))
    +input('cases','输出案例数（1–6）',prefs.count,1,6)
    +'<div class="orbitVersion"><span>版本号 2.1.1</span><span>更新日期 2026-12-26</span></div>'
    +'<button type="button" data-eth-update="OrbitPix" data-installed="2.1.1" style="display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;line-height:1.4;width:100%;box-sizing:border-box;background:rgba(102,128,224,.15);color:inherit;padding:9px 14px;margin:10px auto;border:1px solid rgba(106,140,215,.5);border-radius:12px;font:inherit;cursor:pointer">检查更新</button><a class="author" href="https://etherealnymph.github.io/web-projects/index.html" target="_blank" rel="noopener noreferrer">作者 Etherealnymph ↗</a>'
    +'<div class="row"><label for="removeBg">离线时自动去除纯色背景</label><input type="checkbox" class="switch" id="removeBg" '+(prefs.remove?'checked':'')+'></div>','保存',()=>{
    saved=true
    prefs={size:+$('font').value,theme:$('theme').value,window:$('win')?.value||prefs.window,panel:$('panel')?.value||prefs.panel,count:+$('cases').value,remove:$('removeBg').checked}
    applyPrefs(true)
    window.chrome?.webview?.postMessage('window-size:'+prefs.window)
    toast('设置已保存')
  })
  const preview=()=>{
    prefs={...prefs,size:+$('font').value,theme:$('theme').value,panel:$('panel')?.value||prefs.panel}
    applyPrefs()
  }
  for(const id of ['theme','font','panel'])$(id)?.addEventListener('change',preview)
  dialog.addEventListener('close',()=>{if(!saved){prefs=original;applyPrefs()}},{once:true})
}
$('less').onclick=()=>{prefs.count=Math.max(1,prefs.count-1);applyPrefs(true)}
$('more').onclick=()=>{prefs.count=Math.min(6,prefs.count+1);applyPrefs(true)}
let mode='local'
for(const btn of document.querySelectorAll('[data-mode]'))btn.onclick=()=>{
  mode=btn.dataset.mode
  for(const b of btn.parentNode.children)b.classList.toggle('active',b===btn)
  $('localConfig').hidden=mode!=='local'
  $('apiConfig').hidden=mode==='local'
}
$('depth').oninput=()=>{
  $('depthValue').textContent=$('depth').value+'%'
  $('depth').style.setProperty('--pct',$('depth').value+'%')
}
$('apiHelp').onclick=()=>modal('API 接口格式',apiFormat)
function tab(name){
  document.querySelector('main').dataset.tab=name
  for(const btn of $('tabs').children)btn.classList.toggle('active',btn.dataset.tab===name)
}
for(const btn of $('tabs').children)btn.onclick=()=>tab(btn.dataset.tab)
const menus=[$('styleMenu'),$('exports')]
function hideMenus(){menus.forEach(m=>m.hidden=true)}
for(const [i,id] of ['viewStyle','export'].entries())$(id).onclick=e=>{
  e.stopPropagation()
  const show=menus[i].hidden
  hideMenus()
  menus[i].hidden=!show
}
document.addEventListener('click',hideMenus)
let angle=25,tilt=9,zoom=1,style='solid',background='studio',animate=false
let stage,photos=[],results=[],current=-1,demo=true,manual=false
let bounds={w:0,h:0},dirtyPreview=false
const covered=()=>dialog.open||$('photoLab')?.open
// Resizing a high-resolution 3D buffer can block an Android WebView during
// rotation. Reuse the last frame while a sheet is open, then render once.
for(const sheet of [dialog,$('photoLab')]){
  sheet?.addEventListener('close',()=>{
    if(dirtyPreview&&!covered())requestAnimationFrame(layout)
  })
}
function draw(){
  if(!stage?.model||!bounds.w||!bounds.h)return
  if(covered()){dirtyPreview=true;return}
  dirtyPreview=false
  stage.draw(bounds.w,bounds.h,angle,tilt,zoom*bounds.factor,style)
  $('angle').textContent=norm(Math.round(angle))+'°'
  const start=results[current]?.data?.images?.[0]?.angle||0
  $('reverse').textContent=Math.cos((angle-start)*Math.PI/180)<0?'看正面':'看背面'
  $('zoom').textContent=Math.round(zoom*100)+'%'
  const projected=stage.floor*Math.cos(tilt*Math.PI/180)*zoom
  $('surface').style.setProperty('--floor',bounds.center+bounds.s*projected+'px')
  $('surface').style.setProperty('--s',bounds.s*zoom+'px')
}
function layout(){
  if(covered()){dirtyPreview=true;return}
  const w=$('preview').clientWidth,h=$('preview').clientHeight
  if(w<=0||h<=0)return
  const dpr=Math.min(2,devicePixelRatio)
  const s=Math.min(w*.84,(h-(h<440?80:112))*.98)
  const center=h/2-(h<440?19:30)
  const canvas=$('model'),ch=h
  Object.assign(canvas.style,{width:w+'px',height:ch+'px',left:'0',top:center-ch/2+'px'})
  bounds={w:Math.round(w*dpr),h:Math.round(ch*dpr),center,s}
  // Match the model's apparent size to the orbit while leaving room for controls.
  bounds.factor=s/Math.min(w,ch)
  draw()
}
new ResizeObserver(layout).observe($('preview'))
function showModel(on){
  $('placeholder').hidden=on
  $('model').hidden=!on
  $('orbit').hidden=!on||!$('guides').checked
  $('shadow').hidden=!on||!$('shadows').checked
  $('export').disabled=!on
  $('reverse').hidden=!on
  const estimate=on&&results[current]?.data?.estimate
  $('inference').hidden=!estimate
  $('inference').textContent=estimate?estimate+' · 背面为推测，仅供参考。':''
  $('viewStyle').disabled=!on
  for(const btn of $('toolbar').querySelectorAll('button'))btn.disabled=!on
}
$('guides').onchange=$('shadows').onchange=()=>showModel(!!stage?.model)
const colors=[['studio','摄影棚'],['#ffffff','白色'],['#242738','深灰'],['#ffe4cf','杏色'],['#c8eee1','薄荷色'],['transparent','透明'],['custom','自定义']]
function setColor(c,i){
  background=c
  $('surface').classList.toggle('checker',c==='transparent')
  $('surface').style.background=c==='studio'?'':c
  $('dots').hidden=c!=='studio'
  Array.from($('colors').children).forEach((b,j)=>b.classList.toggle('active',i===j))
}
for(const [i,[c,title]] of colors.entries()){
  const btn=document.createElement(c==='custom'?'label':'button')
  btn.className='swatch'+(c==='transparent'?' checker':'')
  btn.title=title;btn.setAttribute('aria-label',title)
  if(c==='custom'){
    btn.innerHTML='<input type="color" aria-label="自定义颜色" value="#b4ceff">'
    btn.oninput=e=>setColor(e.target.value,i)
    btn.onchange=btn.oninput
  }else{
    btn.style.background=c==='studio'?'linear-gradient(125deg,#fafbff,#c1cee6)':c
    btn.onclick=()=>setColor(c,i)
  }
  $('colors').append(btn)
}
setColor('studio',0)
function play(go){
  animate=go
  $('play').innerHTML=icon(go?'pause':'play')
  $('play').title=go?'暂停旋转':'自动旋转'
  $('play').setAttribute('aria-label',$('play').title)
}
let last=0
function loop(t){
  if(animate&&stage?.model&&!document.hidden&&!covered()){angle=norm(angle+Math.min(t-last,60)*.032);draw()}
  last=t;requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
$('play').onclick=()=>play(!animate)
function reset(){
  const data=results[current]?.data
  angle=data?.kind==='demo'?25:data?.images?.[0]?.angle||0
  tilt=data?.kind==='demo'?9:0
  zoom=1;play(false);draw()
}
$('reset').onclick=reset
$('zoom').onclick=()=>{zoom=1;draw()}
function turn(step){play(false);angle=norm(angle+step);draw()}
function scale(v){zoom=clamp(v,.45,2.5);draw()}
$('zoomIn').onclick=()=>scale(zoom+.1)
$('zoomOut').onclick=()=>scale(zoom-.1)
$('left').onclick=()=>turn(-45)
$('right').onclick=()=>turn(45)
$('angle').onclick=()=>{
  play(false)
  modal('设置方向','<div class="fields">'+input('a','水平角度（°）',norm(Math.round(angle)),0,360)+input('t','俯仰角度（°）',Math.round(tilt),-80,80)+'</div>','应用',()=>{
    angle=norm(+$('a').value);tilt=+$('t').value;draw()
  })
}
$('expand').onclick=()=>{
  const full=$('preview').classList.toggle('full')
  $('expand').innerHTML=icon(full?'shrink':'expand')
  $('expand').title=full?'退出展开':'展开预览'
  $('expand').setAttribute('aria-label',$('expand').title)
}
window.onOrbitBack=()=>{
  if(window.OrbitText?.back())return true
  if(ConversationList.cancelConfirmation())return true
  if(dialog.open){dismiss();return true}
  if(window.OrbitVideo?.isOpen())return window.OrbitVideo.back()
  if($('photoLab')?.open){$('labClose').click();return true}
  if(menus.some(m=>!m.hidden)){hideMenus();return true}
  if($('preview').classList.contains('full')){$('expand').click();return true}
  return false
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&!$('photoLab')?.open)window.onOrbitBack()})
for(const btn of $('styleMenu').children)btn.onclick=()=>{
  style=btn.dataset.view
  $('viewStyle').querySelector('span').textContent=btn.textContent;draw()
}
const pointers=new Map(),model=$('model')
model.onpointerdown=e=>{play(false);pointers.set(e.pointerId,e);model.setPointerCapture(e.pointerId)}
function distance(){const [p,q]=pointers.values();return Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY)}
model.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  if(!p)return
  if(pointers.size===1){
    angle=norm(angle-(e.clientX-p.clientX)*.55)
    tilt=clamp(tilt+(e.clientY-p.clientY)*.4,-80,80)
    pointers.set(e.pointerId,e);draw()
  }else{
    const d=distance();pointers.set(e.pointerId,e)
    if(d>1)scale(zoom*distance()/d)
  }
}
model.onlostpointercapture=e=>pointers.delete(e.pointerId)
model.onwheel=e=>{e.preventDefault();scale(zoom*Math.exp(-e.deltaY*.0012))}
model.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))turn(e.key==='ArrowLeft'?-5:5)}
