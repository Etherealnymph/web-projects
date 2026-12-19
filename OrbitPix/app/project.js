'use strict'
function canvas(size){
  const c=document.createElement('canvas')
  c.width=c.height=size
  return c
}
function photoList(){
  $('photoCount').textContent=photos.length
  $('gallery').replaceChildren()
  $('restore').hidden=!!photos.length
  $('angleHint').hidden=!photos.length
  $('clear').disabled=$('generate').disabled=!photos.length
  $('even').disabled=photos.length<2
  $('example').hidden=!demo
  for(const [i,p] of photos.entries()){
    const el=document.createElement('div')
    el.className='photo';el.draggable=true
    el.innerHTML=`<img draggable="false" alt="照片 ${i+1}" tabindex="0" role="button"><button title="编辑拍摄角度">${p.angle}°</button><button class="remove" title="移除照片">${icon('x')}</button>`
    el.firstChild.src=p.src
    el.firstChild.onclick=el.children[1].onclick=()=>editPhoto(i)
    el.firstChild.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')editPhoto(i)}
    el.lastChild.onclick=()=>deletePhoto(i)
    el.ondragstart=e=>e.dataTransfer.setData('text/orbit-index',String(i))
    el.ondragover=e=>e.preventDefault()
    el.ondrop=e=>{
      const from=e.dataTransfer.getData('text/orbit-index')
      if(from!==''&&photos[+from]){
        e.preventDefault();e.stopPropagation();movePhoto(+from,i)
        $('photos').classList.remove('dropping')
      }
    }
    $('gallery').append(el)
  }
}
function editPhoto(i){
  const p=photos[i]
  modal('照片 '+(i+1),'<img alt="素材预览" id="photoPreview">'+input('photoAngle','拍摄角度（0–359°）',p.angle,0,359)
    +'<div class="row"><button type="button" class="link" id="photoLeft">前移</button><button type="button" class="link" id="photoRight">后移</button><button type="button" class="link" id="deletePhoto">移除照片</button></div>','保存',()=>{
      if(p.angle!==+$('photoAngle').value){
        p.angle=+$('photoAngle').value;manual=true;changed()
      }
    })
  $('photoPreview').src=p.src
  $('photoLeft').disabled=i===0
  $('photoRight').disabled=i===photos.length-1
  $('photoLeft').onclick=()=>{dialog.close();movePhoto(i,i-1)}
  $('photoRight').onclick=()=>{dialog.close();movePhoto(i,i+1)}
  $('deletePhoto').onclick=()=>{dialog.close();deletePhoto(i)}
}
function movePhoto(from,to){
  const order=photos.map(p=>p.angle)
  photos.splice(to,0,...photos.splice(from,1))
  photos.forEach((p,i)=>p.angle=order[i])
  changed()
}
function even(){photos.forEach((p,i)=>p.angle=Math.round(i*360/photos.length));manual=false}
$('even').onclick=()=>{even();changed();toast('已按照片顺序均分 360°')}
function deletePhoto(i){
  photos.splice(i,1)
  if(!manual)even()
  changed()
}
function changed(){
  demo=false
  if(!photos.length){$('name').textContent='未命名作品';manual=false}
  photoList();play(false)
  stage?.clear();showModel(false);results=[];current=-1;resultList()
}
$('clear').onclick=()=>modal('清空照片','<p>将移除所有素材和当前结果。已导出的文件会保留。</p>','清空',()=>{photos=[];changed()})
$('restore').onclick=()=>run('载入示例',loadDemo)
function confirmDemo(){
  modal('载入示例','<p>这会替换当前照片和结果，是否继续？</p>','载入',()=>run('载入示例',loadDemo))
}
$('upload').onclick=()=>$('files').click()
$('files').onchange=e=>{const files=[...e.target.files];e.target.value='';importFiles(files)}
document.body.addEventListener('dragover',e=>{
  e.preventDefault()
  if(e.dataTransfer.types.includes('Files'))$('photos').classList.add('dropping')
})
document.body.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('photos').classList.remove('dropping')})
document.body.addEventListener('drop',e=>{
  e.preventDefault()
  $('photos').classList.remove('dropping')
  if(!dialog.open&&e.dataTransfer.files.length)importFiles([...e.dataTransfer.files])
})
async function importFiles(files){
  if(!files.length)return
  await run('添加照片',async(progress,signal)=>{
    const start=demo?[]:photos.slice()
    if(start.length+files.length>16)throw Error('每次建模最多使用 16 张照片，请减少数量')
    for(const [i,file] of files.entries()){
      check(signal)
      if(!/^image\/(jpe?g|png|bmp|webp|avif)$/i.test(file.type))throw Error('不支持该格式，请选用 JPG、PNG、WebP、AVIF 或 BMP 图片')
      progress('正在读取 '+(i+1)+' / '+files.length,i/files.length)
      const url=URL.createObjectURL(file)
      try{
        const img=await Orbit.decode(url)
        const k=Math.min(1,1280/Math.max(img.width,img.height))
        const c=canvas(1)
        c.width=Math.max(1,Math.round(k*img.width));c.height=Math.max(1,Math.round(k*img.height))
        c.getContext('2d').drawImage(img,0,0,c.width,c.height)
        start.push({src:c.toDataURL('image/webp',.94),angle:Math.round((start.length)*360/(demo?files.length:photos.length+files.length))})
      }finally{URL.revokeObjectURL(url)}
    }
    check(signal)
    if(demo||!photos.length){$('name').textContent=files[0].name.replace(/\.[^.]+$/,'').slice(0,50)||'未命名作品';manual=false}
    photos=start
    if(!manual)even()
    changed()
    if(matchMedia('(max-width:880px)').matches)tab('config')
    toast('已添加 '+files.length+' 张照片，请核对角度后生成')
  })
}
function resultList(){
  $('resultCount').textContent=results.length
  $('prev').disabled=$('next').disabled=results.length<2
  $('list').replaceChildren()
  if(!results.length)$('list').innerHTML='<span class="note">生成的案例会显示在这里</span>'
  for(const [i,result] of results.entries()){
    const btn=document.createElement('button')
    btn.className='choice'+(i===current?' active':'')
    btn.innerHTML='<img alt="">方案 '+String(i+1).padStart(2,'0')+(i===current?icon('check'):'')
    btn.firstChild.src=result.thumb
    btn.title=result.label
    btn.onclick=()=>selectResult(i)
    $('list').append(btn)
  }
  const sel=$('list').children[current]
  if(sel)$('list').scrollLeft=sel.offsetLeft-$('list').firstChild.offsetLeft-12
}
async function selectResult(i){
  if(i===current||busy||i<0)return
  busy=true
  play(false)
  try{
    await stage.set(results[i].data)
    current=i;showModel(true);draw();resultList()
  }catch(e){showModel(false);toast(e.message)}
  finally{busy=false}
}
$('prev').onclick=()=>selectResult((current+results.length-1)%results.length)
$('next').onclick=()=>selectResult((current+1)%results.length)
function snap(view,size,a,t) {
  view.draw(size,size,a,t,1)
  return view.canvas.toDataURL('image/webp',.94)
}
const demoImages=[]
let work
async function loadDemo(progress,signal){
  progress('正在准备多角度照片…')
  const data={kind:'demo',variant:0}
  await stage.set(data)
  const items=[]
  if(!demoImages.length){
    for(let a=0;a<360;a+=60)demoImages.push({src:snap(stage,576,a,3),angle:a})
  }
  for(let i=0;i<3;i++){
    check(signal)
    const d={kind:'demo',variant:i}
    if(i)await work.set(d)
    items.push({data:d,thumb:snap(i?work:stage,192,[25,327,12][i],9),label:'内置模型 · 配色 '+(i+1)})
  }
  photos=demoImages.map(x=>({...x}));manual=false;demo=true
  results=items;current=0
  $('name').textContent='小狐狸'
  showModel(true);photoList();resultList();reset();layout()
  work.clear()
}
async function callAPI(payload,signal){
  let address
  try{address=new URL($('url').value.trim())}catch{throw Error('请填写完整的 HTTPS 接口地址')}
  if(address.protocol!=='https:'||address.username||address.password)throw Error('请使用 HTTPS 接口，密钥请单独填写')
  const headers={'Content-Type':'application/json'}
  const key=$('key').value.trim()
  if(key)headers.Authorization='Bearer '+key
  const stop=new AbortController()
  signal.addEventListener('abort',()=>stop.abort(),{once:true})
  const timeout=setTimeout(()=>stop.abort(),180000)
  let json
  try{
    const r=await fetch(address,{method:'POST',headers,body:JSON.stringify(payload),signal:stop.signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})
    if(!r.ok)throw Error('接口返回 HTTP '+r.status+'，请检查地址和鉴权')
    json=await r.json()
  }catch(e){
    if(!signal.aborted&&stop.signal.aborted)throw Error('请求超时，请稍后重试')
    if(e instanceof TypeError)throw Error('无法连接 API，请检查网络、地址与服务端跨域设置')
    if(e instanceof SyntaxError)throw Error('API 需要返回 JSON 数据')
    throw e
  }finally{clearTimeout(timeout)}
  if(!Array.isArray(json?.results)||!json.results.length)throw Error('接口没有返回可用的 results 数组')
  return json.results.slice(0,payload.count).map(item=>{
    if(item.glb)return {kind:'glb',glb:item.glb}
    if(!Array.isArray(item.images)||item.images.length<1||item.images.length>16)throw Error('每个 API 案例需包含 glb 或 1–16 张图片')
    const images=item.images.map(({src,angle})=>{
      if(!/^data:image\/(jpeg|png|webp);base64,[a-z\d+/]+=*$/i.test(src)||!Number.isFinite(angle))throw Error('返回照片必须带角度和 Base64 图片数据')
      return {src,angle:norm(angle)}
    })
    return {kind:'photos',images,strength:payload.strength,remove:prefs.remove,variant:0}
  })
}
$('generate').onclick=()=>{
  if(mode==='local')return generate()
  let address
  try{address=new URL($('url').value.trim());if(address.protocol!=='https:')throw Error()}catch{toast('请填写 HTTPS 接口地址');return}
  modal('确认发送照片','<p>将向 <b>'+esc(address.origin)+'</b> 发送 '+photos.length+' 张照片及拍摄角度。请确认你信任此服务。</p>','发送并生成',generate)
}
function generate(){
  play(false)
  return run('生成 3D 视图',async(progress,signal)=>{
    const n=prefs.count,strength=+$('depth').value
    let items
    if(mode==='local'){
      const one=$('method').value==='relief'
      const images=one?photos.slice(0,1):photos.slice()
      if($('method').value==='hull'&&images.length<2)throw Error('轮廓重建需要至少两张照片')
      if(new Set(images.map(p=>p.angle)).size<images.length)throw Error('有重复拍摄角度，请手动修改或使用均分角度')
      items=Array.from({length:n},(_,variant)=>({kind:'photos',images,remove:prefs.remove,variant,strength}))
    }else{
      progress('等待云端 API 返回结果…')
      items=await callAPI({images:photos,count:n,strength},signal)
    }
    const next=[]
    for(const [i,data] of items.entries()){
      progress('正在生成方案 '+(i+1)+' / '+items.length,i/items.length)
      await tick();check(signal)
      try{
        await work.set(data)
        const a=data.images?.[0].angle||0
        const thumb=snap(work,192,a+[12,335,30,348,35,330][i],6)
        next.push({data,thumb,label:data.kind==='glb'?'云端模型':(data.images.length===1?'单图浮雕':'轮廓重建')+' · '+['标准','平滑','深度增强','柔和','浅景深','高起伏'][data.variant]})
      }finally{work.clear()}
    }
    check(signal)
    await stage.set(next[0].data)
    results=next;current=0
    resultList();showModel(true);reset()
    tab('results');document.querySelector('main').scrollTop=0
    toast('已生成 '+next.length+' 个案例 · '+next[0].label)
  })
}
async function init(){
  try{
    stage=new Orbit.Stage(model);work=new Orbit.Stage(canvas(1))
    await loadDemo(()=>{},new AbortController().signal)
  }catch(e){
    console.error(e)
    showModel(false)
    modal('无法启动 3D 预览','<p>请确认设备支持 WebGL，更新系统 WebView 或浏览器并开启硬件加速。</p><p>'+esc(e.message)+'</p>')
  }
}
init()
