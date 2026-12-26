'use strict'
;(()=>{
const {plate,ctx}=ReverseView
const lab=$('photoLab'),desk=lab.querySelector('.lab-desk'),shown=$('labPicture'),mask=$('labPaint')
const workerCode=new Blob([$('pixel-worker').textContent],{type:'text/javascript'})
const workerUrl=URL.createObjectURL(workerCode)
const memoryLimit=window.OrbitAndroid?12e6:28e6
let currentImage,original,selection=null,originalName='OrbitPix',originalBytes=0
let action='format',stroke=false,sample=null,erasing=false,busyLab,compare=false,paired,revision=0,estimateTimer,request
const history=[]
function localChoice(){
  const list=$('labSource')
  if(!list.querySelector('option[value="-1"]')){
    const item=new Option('本地图片','-1');item.disabled=true;list.append(item)
  }
  list.value='-1'
}
for(const slider of lab.querySelectorAll('input[type=range]')){
  const sync=()=>slider.style.setProperty('--pct',100*(slider.value-slider.min)/(slider.max-slider.min)+'%')
  slider.addEventListener('input',sync);sync()
}
const suffix=type=>type==='jpeg'?'jpg':type
const bytes=n=>n>=1048576?(n/1048576).toFixed(2)+' MB':Math.ceil(n/1024)+' KB'
function say(text,bad=false){
  $('labStatus').textContent=text
  $('labStatus').classList.toggle('bad',bad)
}
function fit(){
  if(!currentImage)return
  const c=compare?original:currentImage
  const w=Math.max(1,desk.clientWidth-24),h=Math.max(1,desk.clientHeight-48)
  const scale=Math.min(w/c.width,h/c.height)
  const width=Math.max(1,Math.round(c.width*scale)),height=Math.max(1,Math.round(c.height*scale))
  Object.assign($('labStage').style,{width:width+'px',height:height+'px',marginTop:'-14px'})
  shown.width=Math.min(c.width,Math.round(width*Math.min(devicePixelRatio,2)))
  shown.height=Math.min(c.height,Math.round(height*Math.min(devicePixelRatio,2)))
  const g=shown.getContext('2d')
  g.imageSmoothingQuality='high';g.drawImage(c,0,0,shown.width,shown.height)
  $('labInfo').textContent=(compare?'原图 · ':'')+c.width+' × '+c.height+' px'+(originalBytes?'　原文件 '+bytes(originalBytes):'')
}
new ResizeObserver(fit).observe(desk)
function ensure(w,h){
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>12000||h>12000||w*h>memoryLimit)
    throw Error('请设置有效尺寸，当前设备单边上限 12000 px、总像素上限 '+memoryLimit/1e6+' MP。')
}
function scaled(c,w,h,white=false){
  ensure(w,h)
  if(w===c.width&&h===c.height&&!white)return c
  const out=plate(w,h),g=ctx(out)
  if(white){g.fillStyle='#fff';g.fillRect(0,0,w,h)}
  g.imageSmoothingQuality='high';g.drawImage(c,0,0,w,h)
  return out
}
function clearMask(){
  ctx(mask).clearRect(0,0,mask.width,mask.height)
  stroke=false;erasing=false
  $('labRub').setAttribute('aria-pressed','false')
}
function resetPicture(c){
  currentImage=c;sample=null;compare=false;revision++
  $('labW').value=c.width;$('labH').value=c.height
  $('labStage').hidden=false
  $('labStart').hidden=true
  $('labUse').disabled=$('labSave').disabled=false
  $('labUndo').disabled=!history.length
  $('labPair').hidden=!paired
  $('labSample').textContent='默认从边缘取色，也可以点选预览中的背景色。'
  const k=Math.min(1,1800/Math.max(c.width,c.height))
  mask.width=Math.max(1,Math.round(c.width*k));mask.height=Math.max(1,Math.round(c.height*k))
  clearMask();fit();outputHint()
}
function commit(c){
  history.push(currentImage)
  let cost=0
  for(let i=history.length-1;i>=0;i--){
    cost+=history[i].width*history[i].height
    if(i<history.length-8||cost>memoryLimit*1.4&&i<history.length-1){history.splice(0,i+1);break}
  }
  paired=null;resetPicture(c)
}
async function readSource(src){
  const url=src instanceof Blob?URL.createObjectURL(src):src
  try{
    const img=await Orbit.decode(url)
    ensure(img.width,img.height)
    const c=plate(img.width,img.height)
    ctx(c).drawImage(img,0,0)
    return c
  }finally{if(src instanceof Blob)URL.revokeObjectURL(url)}
}
function clearConsent(){request=null;$('labNotice').textContent='';$('labConsent').hidden=true}
async function act(label,fn,empty=false){
  if(busyLab)return
  if(!currentImage&&!empty){say('先打开一张图片',true);return}
  busyLab=new AbortController()
  const signal=busyLab.signal
  clearTimeout(estimateTimer);revision++
  lab.classList.add('working');$('labStop').hidden=false
  for(const v of lab.querySelectorAll('.lab-head,.lab-controls,.lab-desk,#labSave,#labUse'))v.inert=true
  say(label)
  try{
    await tick();check(signal)
    const result=await fn(signal)
    check(signal)
    if(result)say(result)
  }catch(e){say(signal.aborted?'已停止':e.message||'操作失败，请重试',!signal.aborted)}
  finally{
    busyLab=null;$('labStop').hidden=true;lab.classList.remove('working')
    for(const v of lab.querySelectorAll('[inert]'))v.inert=false
  }
}
function openImage(item,name){
  act('正在读取原图…',async signal=>{
    const src=item.original||item.src||item
    const c=await readSource(src)
    check(signal)
    forgetSnapshots()
    selection=item;original=c;originalName=(src.name||name||'OrbitPix').replace(/\.[^.]+$/,'')
    originalBytes=src.size||0;history.length=0;paired=null;clearConsent()
    $('labType').value=src.type==='image/jpeg'?'jpeg':src.type==='image/webp'?'webp':'png'
    $('labBudget').value=''
    resetPicture(c)
    return '已载入 '+c.width+' × '+c.height+' px'
  },true)
}
$('openLab').onclick=()=>{
  play(false)
  const picker=$('labSource')
  picker.replaceChildren(...photos.map((p,i)=>new Option('素材 '+(i+1)+' · '+p.angle+'°',String(i))))
  picker.hidden=!photos.length
  lab.showModal()
  if(!currentImage||selection!==photos[0]&&selection&&!(selection instanceof File)&&!photos.includes(selection)){
    if(photos.length)openImage(photos[0],$('name').textContent)
    else{$('labStart').hidden=false;$('labStage').hidden=true;$('labUse').disabled=$('labSave').disabled=true}
  }else{if(photos.includes(selection))picker.value=photos.indexOf(selection)+'';else localChoice();fit()}
}
$('labSource').onchange=e=>{if(photos[+e.target.value])openImage(photos[+e.target.value],$('name').textContent)}
$('labLoad').onclick=$('labStart').onclick=()=>$('labFile').click()
$('labFile').onchange=e=>{
  const item=e.target.files[0];e.target.value=''
  if(item){localChoice();openImage(item)}
}
lab.ondragover=e=>{e.preventDefault();e.stopPropagation()}
lab.ondrop=e=>{
  e.preventDefault();e.stopPropagation();$('photos').classList.remove('dropping')
  const file=e.dataTransfer.files[0]
  if(file?.type.startsWith('image/')){openImage(file);localChoice()}
}
$('labUndo').onclick=()=>{
  if(!history.length)return
  paired=null;resetPicture(history.pop());clearConsent();say('已撤销')
}
$('labCompare').onpointerdown=e=>{
  if(!currentImage)return
  e.currentTarget.setPointerCapture(e.pointerId)
  compare=true;desk.classList.add('compare');fit()
}
$('labCompare').onlostpointercapture=()=>{compare=false;desk.classList.remove('compare');fit()}
$('labStop').onclick=()=>busyLab?.abort()
function closeLab(){if(busyLab)return busyLab.abort();clearConsent();lab.close()}
$('labClose').onclick=closeLab
  $('labRead').onclick=()=>{
    if(busyLab)return
    if(!currentImage){say('请先打开要识别的照片。',true);return}
    window.OrbitText.photo(currentImage,originalName)
  }
lab.oncancel=e=>{e.preventDefault();closeLab()}
function pane(key){
  action=key
  for(const el of lab.querySelectorAll('[data-lab]'))el.classList.toggle('active',el.dataset.lab===key)
  for(const el of lab.querySelectorAll('[data-pane]'))el.hidden=el.dataset.pane!==key
  const brush=key==='clean'||(key==='cut'&&!$('labErase').hidden)
  $('labBrushBox').hidden=!brush
  mask.hidden=!brush&&key!=='cut'&&!(key==='ai'&&$('labTask').value==='repair')
  mask.style.pointerEvents=key==='ai'?'none':'auto'
  $('labAdjust').scrollTop=0;clearConsent()
}
for(const el of lab.querySelectorAll('[data-lab]'))el.onclick=()=>pane(el.dataset.lab)
lab.querySelector('[data-ai-task]').onclick=()=>{$('labTask').value='repair';imageChats.current.task='repair';pane('ai')}
$('labTask').onchange=()=>pane('ai')
lab.oninput=clearConsent
pane('format')

function encode(c,type='png',q=.9){
  return new Promise((ok,no)=>c.toBlob(blob=>blob&&blob.type==='image/'+type?ok(blob):no(Error('保存失败，请尝试其他格式或减小图片尺寸')),'image/'+type,q))
}
function size(){
  const w=+$('labW').value,h=+$('labH').value
  ensure(w,h)
  return {w,h}
}
async function output(signal){
  const {w,h}=size(),type=$('labType').value,limit=+$('labBudget').value*1024
  if(!Number.isFinite(limit)||limit<0)throw Error('文件上限需要填写正数或留空')
  const c=scaled(currentImage,w,h,type==='jpeg')
  let q=+$('labQuality').value/100
  let blob=await encode(c,type,q)
  if(limit&&blob.size>limit){
    if(type==='png')throw Error('PNG 超过目标大小，请改为 WebP、JPEG 或降低尺寸。')
    let lo=0,hi=q
    blob=null
    for(let i=0;i<8;i++){
      check(signal)
      const k=(hi+lo)/2
      const attempt=await encode(c,type,k)
      if(attempt.size<=limit){lo=k;blob=attempt;q=k}
      else hi=k
    }
    if(!blob)throw Error('当前像素尺寸无法达到目标大小，请减小尺寸或提高上限')
  }
  return {blob,type,q,w,h}
}
function outputHint(){
  const t=$('labType').value,lossy=t!=='png'
  $('labQ').textContent=lossy?$('labQuality').value+'%':'无损'
  $('labQuality').disabled=$('labBudget').disabled=!lossy
  if(!lossy)$('labBudget').value=''
  const message=({png:'PNG 无损保存，保留透明背景。',jpeg:'JPEG 使用白底，不保留透明度。',webp:'WebP 支持透明和有损压缩。'})[t]
  $('labNote').textContent=message
  const id=++revision
  clearTimeout(estimateTimer)
  if(!currentImage)return
  estimateTimer=setTimeout(async()=>{
    const probe={get aborted(){return id!==revision||!lab.open}}
    if(probe.aborted)return
    try{
      const o=await output(probe)
      if(!probe.aborted)$('labNote').textContent='预计 '+bytes(o.blob.size)+(lossy?' · '+Math.round(o.q*100)+'% ':' ')+message
    }catch(e){if(!probe.aborted)$('labNote').textContent=e.message}
  },550)
}
for(const id of ['labQuality','labType','labBudget'])$(id).oninput=outputHint
for(const id of ['labW','labH'])$(id).oninput=()=>{
  if(!currentImage)return
  if($('labLock').checked&&$(id).value>0){
    const factor=currentImage.width/currentImage.height
    if(id==='labW')$('labH').value=Math.max(1,Math.round($(id).value/factor))
    else $('labW').value=Math.max(1,Math.round($(id).value*factor))
  }
  outputHint()
}
$('labResize').onclick=()=>act('正在调整尺寸…',()=>{
  const {w,h}=size()
  if(w!==currentImage.width||h!==currentImage.height)commit(scaled(currentImage,w,h))
  return '当前 '+w+' × '+h+' px'
})
$('labSave').onclick=()=>act('正在编码图片…',async signal=>{
  const {blob,type,w,h}=await output(signal)
  check(signal)
  await saveFile(blob,originalName.replace(/[\\/:*?"<>|]/g,'_').slice(0,64)+'-'+w+'x'+h+'.'+suffix(type),signal)
  return '导出 '+w+' × '+h+' · '+bytes(blob.size)
})
function makeEntry(c,angle){
  const k=Math.min(1,1280/Math.max(c.width,c.height))
  const small=scaled(c,Math.max(1,Math.round(c.width*k)),Math.max(1,Math.round(c.height*k)))
  const result={src:small.toDataURL('image/webp',.97),angle}
  return encode(c).then(blob=>{Object.defineProperty(result,'original',{value:blob});return result})
}
$('labUse').onclick=()=>act('正在准备素材…',async signal=>{
  const {w,h}=size()
  const index=demo?-1:photos.indexOf(selection)
  if(!demo&&index<0&&photos.length>=16)throw Error('请先移除一张素材')
  const entry=await makeEntry(scaled(currentImage,w,h),index<0?0:photos[index].angle)
  check(signal)
  if(demo||!photos.length){photos=[entry];manual=false;$('name').textContent=originalName}
  else if(index>=0)photos[index]=entry
  else{photos.push(entry);even()}
  selection=entry
  lab.close();changed();tab('config');toast('已更新素材，请重新生成视图')
})

function useBrush(on){
  $('labErase').hidden=!on
  $('labDrop').setAttribute('aria-pressed',String(!on))
  $('labBrushCut').setAttribute('aria-pressed',String(on))
  pane('cut')
}
$('labDrop').onclick=()=>useBrush(false)
$('labBrushCut').onclick=()=>useBrush(true)
$('labRub').onclick=()=>{erasing=!erasing;$('labRub').setAttribute('aria-pressed',String(erasing))}
$('labResetPaint').onclick=clearMask
$('labBrush').oninput=()=>$('labBrushN').textContent=$('labBrush').value+' px'
$('labTolerance').oninput=()=>$('labTolN').textContent=$('labTolerance').value
let pointer
function coords(event){
  const b=mask.getBoundingClientRect()
  const x=clamp((event.clientX-b.left)/b.width,0,.999999),y=clamp((event.clientY-b.top)/b.height,0,.999999)
  return {x:x*mask.width,y:y*mask.height,p:Math.floor(y*currentImage.height)*currentImage.width+Math.floor(x*currentImage.width),scale:mask.width/b.width}
}
function strokeTo(event){
  if(pointer?.id!==event.pointerId)return
  const c=coords(event)
  const g=ctx(mask)
  g.lineCap=g.lineJoin='round';g.lineWidth=c.scale*+$('labBrush').value
  g.globalCompositeOperation=erasing?'destination-out':'source-over'
  g.strokeStyle='#fb447b';g.beginPath()
  g.moveTo(pointer.x,pointer.y);g.lineTo(c.x+.01,c.y+.01);g.stroke()
  pointer={...c,id:event.pointerId};stroke=true
}
mask.onpointerdown=e=>{
  if(!currentImage||busyLab)return
  const c=coords(e)
  if(action==='cut'&&$('labErase').hidden){
    sample=c.p
    const color=ctx(currentImage).getImageData(c.p%currentImage.width,Math.floor(c.p/currentImage.width),1,1).data
    $('labSample').textContent='背景色 RGB '+color[0]+', '+color[1]+', '+color[2]+' · 只移除相连区域'
    return
  }
  pointer={...c,id:e.pointerId};mask.setPointerCapture(e.pointerId);strokeTo(e)
}
mask.onpointermove=strokeTo
mask.onlostpointercapture=()=>pointer=null
function brushData(){
  if(!stroke)throw Error('请先在预览上涂抹要处理的范围')
  const {width:w,height:h}=currentImage
  const c=scaled(mask,w,h),data=ctx(c).getImageData(0,0,w,h).data
  const result=new Uint8Array(w*h)
  let total=0
  for(let i=0;i<result.length;i++){result[i]=data[4*i+3];total+=result[i]}
  if(!total)throw Error('选区为空，请重新涂抹')
  return result
}
function processPixels(op,signal){
  const {width:w,height:h}=currentImage
  const k=op==='sr'?2:1
  ensure(w*k,h*k)
  const painted=(op==='repair'||op==='erase')?brushData():null
  const data=ctx(currentImage).getImageData(0,0,w,h).data
  return new Promise((resolve,reject)=>{
    const worker=new Worker(workerUrl)
    const done=(error,answer)=>{
      worker.terminate();signal.removeEventListener('abort',stop)
      if(error)reject(error);else resolve(answer)
    }
    const stop=()=>done(new DOMException('已取消','AbortError'))
    signal.addEventListener('abort',stop,{once:true})
    worker.onerror=e=>done(Error(e.message||'图片处理失败，请缩小像素尺寸后重试'))
    worker.onmessage=({data})=>{
      if(data.progress!=null)return say('2× 超分辨率 · '+Math.round(data.progress*100)+'%')
      if(data.error)return done(Error(data.error))
      try{
        const c=plate(w*k,h*k)
        ctx(c).putImageData(new ImageData(data.pixels,w*k,h*k),0,0)
        done(null,c)
      }catch(e){done(e)}
    }
    worker.postMessage({action:op,w,h,pixels:data,mask:painted,tolerance:+$('labTolerance').value,point:sample},[data.buffer,...(painted?[painted.buffer]:[])])
  })
}
for(const [id,op] of [['labScale','sr'],['labFlood','cut'],['labRepair','repair'],['labErase','erase']]){
  $(id).onclick=()=>act('正在本机处理…',async signal=>{
    const c=await processPixels(op,signal)
    check(signal)
    if(op==='cut'||op==='erase')$('labType').value='png'
    commit(c)
    return (op==='sr'?'已完成 2× 超分辨率':op==='repair'?'已修复选区':'已移除背景')+' · '+c.width+' × '+c.height+' px'
  })
}
$('labPerson').onclick=()=>act('正在本机区分人物和背景…',async signal=>{
  const seg=await ReverseView.segment(currentImage);check(signal)
  if(!seg.person&&seg.counts[1]+seg.counts[2]+seg.counts[4]<.1*seg.cat.length)throw Error('未识别出人物，可试试移除背景色')
  $('labType').value='png'
  commit(ReverseView.keepPerson(currentImage,seg))
  return '已提取人物 · PNG 保留透明背景'
})

const requests={
 back:'从背后正对同一主体重建图像。方向相反，主体大小、衣服、发型、背景色、构图和光照与输入相符。人像只展示后脑勺和背影，不能出现正脸、胸前图案或镜像文字。保留原有透明背景。',
 repair:'只修复蒙版透明区域，参考邻近纹理自然补全。保留其余内容。',
 cut:'移除整个背景，保留前景和细节，输出透明 PNG。',
 sr:'以两倍分辨率恢复纹理和轮廓，减少压缩伪影，不改变主体或添加文字。',
 resize:'保持内容及比例，优化图像以匹配指定的输出尺寸。',
 convert:'去除压缩噪点并保持原始颜色和内容，为指定格式的压缩优化。',
 custom:'保持自然细节，按以下要求编辑图像。'
}
// An editing thread owns its generated working copy. A new thread starts at
// the pre-AI image. Explicit exports and "Use as source" create separate files.
let imageBase=null,owner=null
function forgetSnapshots(){
  for(const t of imageChats.items){t.frame=null;t.pair=null}
  imageBase=null;owner=null
}
const imageChats=new ConversationList({
  initial:()=>({task:'back',frame:null,pair:null}),
  description:'将清除编辑要求、草稿、选区、对话中的生成图和撤销记录。原图、已用作素材的照片、导出文件及通用连接不受影响。',
  notice:message=>say(message),
  leaving:(t,why)=>{
    clearConsent()
    clearTimeout(estimateTimer)
    revision++
    if(owner===t){
      if(why==='select'||why==='create'){
        t.frame=currentImage;t.pair=paired
        let pixels=0
        const seen=new Set()
        for(const item of [t,...imageChats.items.slice().reverse()]){
          if(seen.has(item)||!item.frame)continue
          seen.add(item)
          pixels+=item.frame.width*item.frame.height+(item.pair?item.pair.width*item.pair.height:0)
          if(pixels>memoryLimit*1.5&&item!==t){item.frame=null;item.pair=null}
        }
      }
      history.length=0
      currentImage=imageBase||original;paired=null;owner=null
    }
    clearMask()
    $('labPrompt').value=''
    $('labThreadsLog').replaceChildren()
  },
  changed:t=>{
    $('labPrompt').value=t.draft
    $('labTask').value=t.task
    if(t.frame){
      owner=t;currentImage=t.frame;paired=t.pair
      t.frame=null;t.pair=null
      if(imageBase)history.push(imageBase)
    }
    if(currentImage)resetPicture(currentImage)
    $('labDetails').open=!$('labUrl').value
    showConversation($('labThreadsLog'),t)
    pane('ai')
    say(t.messages.length?'已切换对话 · '+(owner?'已恢复上次结果':'沿用当前素材'):'空白对话 · 发送前会再次确认')
  }
})
imageChats.bind($('labThreads'))
$('labTask').addEventListener('change',()=>{imageChats.current.task=$('labTask').value})
$('labPrompt').addEventListener('input',()=>{imageChats.current.draft=$('labPrompt').value})
$('labDeleteJob').onclick=()=>imageChats.requestDelete()
$('labForget').onclick=()=>ConversationList.confirm('清空图像连接与所有编辑对话？','将移除图像接口、模型、密钥、对话、草稿及生成图。已导出的图片及素材会保留。外部服务数据需另行管理。',()=>{
  for(const id of ['labUrl','labModel','labKey'])$(id).value=''
  imageChats.reset()
  forgetSnapshots()
  say('图像连接与编辑对话已清空')
})

function confirmJob(){
  if(!currentImage)throw Error('请先选择图片')
  let url
  try{url=new URL($('labUrl').value.trim())}catch{throw Error('需填写完整的 HTTPS 图像编辑地址')}
  if(url.protocol!=='https:'||url.username||url.password||url.hash)throw Error('需要无内嵌凭据的 HTTPS 地址')
  const model=$('labModel').value.trim(),task=$('labTask').value,protocol=$('labProtocol').value
  if(protocol==='form'&&!model)throw Error('请填写图像编辑模型名')
  const {w,h}=size()
  if(task==='sr')ensure(currentImage.width*2,currentImage.height*2)
  if(task==='repair'&&!stroke)throw Error('请先到“修复”涂抹需要处理的区域')
  const extra=$('labPrompt').value.trim()
  if(task==='custom'&&!extra)throw Error('请填写编辑说明')
  const format=$('labType').value
  const params={width:w,height:h,format,quality:+$('labQuality').value,limitKB:+$('labBudget').value||null}
  const prompt=requests[task]+(task==='convert'||task==='resize'?' 目标 '+w+' × '+h+'，格式 '+format+'。':'')+' '+extra
  request={url,model,task,protocol,params,prompt}
  $('labNotice').textContent='将向 '+url.origin+' 发送当前图片（'+currentImage.width+' × '+currentImage.height+'）'+(task==='repair'?'、修复选区':'')+'和编辑要求。仅在信任此服务时继续。'
  $('labConsent').hidden=false
  $('labConsent').scrollIntoView({block:'nearest'})
}
$('labAsk').onclick=()=>{try{confirmJob()}catch(e){say(e.message,true);$('labDetails').open=true}}
$('labDecline').onclick=clearConsent
async function callEditor(job,signal){
  const {url,model,task,protocol,params,prompt}=job
  let masked
  if(task==='repair'){
    const alpha=brushData()
    masked=plate(currentImage.width,currentImage.height)
    const g=ctx(masked),im=g.createImageData(masked.width,masked.height)
    for(let i=0;i<alpha.length;i++)im.data[4*i+3]=alpha[i]>16?0:255
    g.putImageData(im,0,0)
  }
  const headers={},key=$('labKey').value.trim()
  if(key)headers.Authorization='Bearer '+key
  let body
  if(protocol==='form'){
    body=new FormData()
    body.set('model',model);body.set('prompt',prompt)
    body.set('image',await encode(currentImage),'image.png')
    if(masked)body.set('mask',await encode(masked),'mask.png')
    if(task==='cut')body.set('background','transparent')
  }else{
    headers['Content-Type']='application/json'
    body=JSON.stringify({task,model,prompt,params,image:currentImage.toDataURL(),mask:masked?.toDataURL()})
  }
  check(signal)
  const controller=new AbortController()
  const stop=()=>controller.abort()
  signal.addEventListener('abort',stop,{once:true})
  const timer=setTimeout(stop,180000)
  let result
  try{
    const r=await fetch(url,{method:'POST',cache:'no-store',credentials:'omit',headers,body,signal:controller.signal,referrerPolicy:'no-referrer',redirect:'error'})
    if(!r.ok)throw Error('图像接口返回 HTTP '+r.status+'，请检查模型和鉴权')
    if(Number(r.headers.get('Content-Length'))>48000000)throw Error('接口响应过大')
    if(/^image\/(png|jpeg|webp)\b/i.test(r.headers.get('Content-Type')||'')){
      result=await r.blob()
      if(result.size>36000000)throw Error('图片超过 36 MB')
    }else{
      const data=await r.json()
      result=data.image||data.data?.[0]?.b64_json||data.results?.[0]?.src
      if(typeof result!=='string'||result.length>48000000)throw Error('需要返回 Base64 图片或图片二进制数据')
      if(!result.startsWith('data:'))result='data:image/png;base64,'+result
      if(!/^data:image\/(png|jpeg|webp);base64,[a-z\d+/]+=*$/i.test(result))throw Error('图像格式无效')
    }
  }catch(e){
    if(!signal.aborted&&controller.signal.aborted)throw Error('图像请求超时，请稍后重试')
    if(e instanceof TypeError)throw Error('连接失败。请检查网络、HTTPS 地址及服务端跨域设置。')
    throw e
  }finally{clearTimeout(timer);signal.removeEventListener('abort',stop)}
  check(signal)
  let c=await readSource(result)
  if(task==='resize'||task==='convert')c=scaled(c,params.width,params.height)
  if(task==='sr')c=scaled(c,currentImage.width*2,currentImage.height*2)
  return c
}
$('labSend').onclick=()=>{
  const job=request
  if(!job||busyLab)return
  clearConsent()
  const t=imageChats.current,ticket=imageChats.begin()
  const title=$('labTask').selectedOptions[0].textContent
  const extra=$('labPrompt').value.trim()
  $('labDeleteJob').hidden=false
  lab.classList.add('awaiting-image')
  act('正在等待图像服务…',async signal=>{
    const c=await callEditor(job,signal)
    check(signal)
    if(!ticket.valid())return
    if(job.task==='cut')$('labType').value='png'
    const front=currentImage
    if(!owner)imageBase=front
    owner=t
    commit(c)
    $('labDetails').open=false
    if(job.task==='back'){paired=front;$('labPair').hidden=false}
    const summary=title+' · '+c.width+' × '+c.height+' px'
    if(!t.title)t.title=extra||title
    t.messages.push({question:extra||title,result:summary})
    t.draft='';$('labPrompt').value=''
    imageChats.refresh();showConversation($('labThreadsLog'),t)
    return job.task==='back'?'已获得估算背面。可与原图配对，或单独保存。':'图像已更新 · '+c.width+' × '+c.height+' px'
  }).finally(()=>{
    ticket.finish()
    lab.classList.remove('awaiting-image')
    $('labDeleteJob').hidden=true
  })
  const active=busyLab
  ticket.signal.addEventListener('abort',()=>active?.abort(),{once:true})
}
$('labPair').onclick=()=>act('正在配对正面和背面…',async signal=>{
  if(!paired)return
  const next=await Promise.all([makeEntry(paired,0),makeEntry(currentImage,180)])
  check(signal)
  next[1].inferred=true
  photos=next;manual=true;selection=next[1];$('name').textContent=originalName
  $('method').value='auto';$('method').onchange()
  document.querySelector('[data-mode="local"]').click()
  changed();lab.close();tab('config')
  setTimeout(()=>generate(),0)
})
})()
