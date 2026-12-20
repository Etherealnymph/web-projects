import {layout,clip,insert,clamp,clock,sourceTime,safeName,round,length} from './timeline.js'
import {canvas,frame,importAsset} from './media.js'
import {plan,exportFilm} from './render.js'
import {paint} from './paint.js'
import {icon} from './icons.js'

const even=v=>clamp(Math.round(v/2)*2,64,4096)
export function editing(w){
  const {$,all,assets,player}=w
  let design='sky',cardAsset='',editingId='',locked=true
  const state={render,tab,selection,estimate,loadCard,clearCard,closePreview,resizeSource,useSourceSize:false,get cardAsset(){return cardAsset}}
  function selection(){
    const c=w.c,a=assets.get(c?.source)
    $('cut').hidden=!c;$('startPanel').hidden=!!c
    if(!c)return
    $('clipName').textContent=c.title||a?.name||'标题页'
    $('clipName').title=$('clipName').textContent
    $('clipInfo').textContent=round(length(c))+' 秒'
    $('cin').value=round(c.in);$('cout').value=round(c.out)
    $('cin').max=$('cout').max=a?.kind==='video'?a.duration:3600
    $('speed').value=c.speed;$('speedValue').value=c.speed+'×'
    for(const b of all('#speeds button'))b.classList.toggle('on',parseFloat(b.textContent)===c.speed)
    $('volume').value=c.volume;$('volumeValue').value=Math.round(c.volume*100)+'%'
    $('soundBox').hidden=c.kind!=='video'
    $('volume').disabled=!(a?.audio||a?.buffer)
    $('audioInfo').textContent=a?.silentWarning?'此音轨无法解码':$('volume').disabled?'视频不含音轨':w.p.muted?'全片原声已关闭':''
    $('audioInfo').hidden=!$('audioInfo').textContent
    $('editCard').hidden=c.kind==='video'
    $('fitBox').hidden=c.kind==='card';$('fit').value=c.fit
  }
  function trim(a,b){
    const r=w.row,c=r.c,t=sourceTime(c,player.pos-r.start)
    const limit=c.kind==='video'?assets.get(c.source).duration:3600
    if(!(a>=0&&b<=limit+.001&&b-a>=.01)){
      selection();w.notify('入点必须早于出点，出点不能超过 '+round(limit)+' 秒');return
    }
    w.change(()=>{c.in=a;c.out=Math.min(b,limit)},()=>r.start+clamp((t-c.in)/c.speed,0,length(c)-.001))
  }
  $('cin').onchange=()=>trim($('cin').valueAsNumber,w.c.out)
  $('cout').onchange=()=>trim(w.c.in,$('cout').valueAsNumber)
  $('markIn').onclick=()=>trim(sourceTime(w.c,player.pos-w.row.start),w.c.out)
  $('markOut').onclick=()=>trim(w.c.in,sourceTime(w.c,player.pos-w.row.start))
  $('resetTrim').onclick=()=>trim(0,w.c.kind==='video'?assets.get(w.c.source).duration:w.c.out)
  function speed(value){
    const r=w.row,src=sourceTime(r.c,player.pos-r.start)
    w.change(()=>r.c.speed=value,()=>r.start+(src-r.c.in)/value)
  }
  for(const b of all('#speeds button'))b.onclick=()=>speed(parseFloat(b.textContent))
  $('speed').oninput=e=>$('speedValue').value=e.target.value+'×'
  $('speed').onchange=e=>speed(+e.target.value)
  $('volume').oninput=e=>$('volumeValue').value=Math.round(e.target.value*100)+'%'
  $('volume').onchange=e=>w.change(()=>w.c.volume=+e.target.value)
  $('fit').onchange=e=>w.change(()=>w.c.fit=e.target.value)
  $('fitAll').onchange=e=>w.change(()=>w.p.fit=e.target.value)
  $('customSize').onclick=()=>{w.tab('output');$('width').focus()}
  for(const b of all('#ratios button')){
    b.onclick=()=>{
      const [a,b2]=b.dataset.size.split(':').map(Number)
      const min=Math.min(w.p.width,w.p.height)
      w.change(()=>resize(min*a/Math.min(a,b2),min*b2/Math.min(a,b2)))
    }
  }
  function resize(x,y){
    const scale=Math.min(1,4096/Math.max(x,y))
    w.p.width=even(x*scale);w.p.height=even(y*scale);state.useSourceSize=true
  }
  function resizeSource(a){
    if(a)resize(a.width,a.height)
    else w.notify('请先导入视频或图片')
  }
  function dimensions(){
    const {width,height}=w.p
    $('width').value=width;$('height').value=height
    $('preset').value=String(Math.min(width,height))
    if(!$('preset').value)$('preset').value='custom'
    for(const b of all('#ratios button')){
      const [a,b2]=b.dataset.size.split(':').map(Number)
      b.classList.toggle('on',Math.abs(width/height-a/b2)<.004)
    }
    $('fitAll').value=w.p.fit
    $('sizeNote').textContent=width+' × '+height+' 像素'
    $('lock').innerHTML=icon(locked?'lock':'unlock')
    $('lock').setAttribute('aria-pressed',String(locked))
    $('lock').title=locked?'已锁定宽高比，点击解锁':'已解锁，点击锁定宽高比'
  }
  $('lock').onclick=()=>{locked=!locked;dimensions()}
  for(const id of ['width','height'])$(id).onchange=e=>{
    const n=e.target.valueAsNumber
    if(!Number.isFinite(n)){dimensions();return}
    w.change(()=>{
      const {width,height}=w.p
      if(id==='width')resize(n,locked?n*height/width:height)
      else resize(locked?n*width/height:width,n)
    })
  }
  $('preset').onchange=e=>{
    const n=e.target.value
    if(n==='custom'){$('width').focus();return}
    if(n==='source')w.change(()=>resizeSource(assets.get(w.c?.source)||assets.get(w.p.clips.find(c=>c.source)?.source)))
    else w.change(()=>{
      const {width,height}=w.p,k=+n/Math.min(width,height)
      resize(width*k,height*k)
    })
  }
  const preview=$('cardPreview')
  function closePreview(){
    if(!preview.hidden){
      preview.hidden=$('endPreview').hidden=true
      preview.width=preview.height=1
    }
  }
  function draft(duration){
    const c=clip(design==='photo'?'image':'card',design==='photo'?cardAsset:'',duration)
    return Object.assign(c,{title:$('cardTitle').value.trim(),caption:$('cardCaption').value.trim(),design,
      ink:$('ink').value,background:$('background').value})
  }
  function previewCard(){
    if(w.active!=='title')return
    player.stop()
    const c=draft($('cardDuration').valueAsNumber||3)
    const old=w.p.clips.find(x=>x.id===editingId)
    if(old){c.fit=old.fit;c.in=old.in;c.speed=old.speed;c.out=c.in+Math.min(c.out*c.speed,3600-c.in)}
    const {width,height}=w.p,scale=Math.min(1,1280/Math.max(width,height))
    const x=Math.round(width*scale),y=Math.round(height*scale)
    if(preview.width!==x||preview.height!==y){preview.width=x;preview.height=y}
    paint(preview,w.p,c,0,assets.get(c.source)?.bitmap)
    preview.hidden=$('endPreview').hidden=false
  }
  $('previewCard').onclick=previewCard
  $('endPreview').onclick=closePreview
  for(const id of ['cardTitle','cardCaption','ink','cardDuration'])$(id).oninput=previewCard
  function clearCard(){
    closePreview()
    editingId='';cardAsset=''
    design='sky'
  }
  function loadCard(fresh=false){
    const c=!fresh&&w.c?.kind!=='video'?w.c:null
    clearCard()
    if(c){
      editingId=c.id;design=c.design;cardAsset=c.source
    }
    $('cardTitle').value=c?c.title:''
    $('cardCaption').value=c?.caption||''
    $('cardDuration').value=c?round(length(c)):3
    $('ink').value=c?.ink||'#ffffff'
    $('background').value=c?.background||'#152d59'
    $('where').value=w.p.clips.length?'after':'first'
    $('applyCard').hidden=!c
    cardOptions(fresh)
    w.prune()
  }
  for(const [key,label] of [['sky','星夜'],['sun','暮光'],['bloom','光轨'],['solid','纯色']]){
    const b=document.createElement('button'),thumb=canvas(240,124),name=document.createElement('b')
    b.dataset.design=key;name.textContent=label
    b.append(thumb,name);$('designs').append(b)
    b.onclick=()=>{design=key;cardOptions()}
  }
  function cardOptions(show=true){
    for(const b of all('[data-design]')){
      b.classList.toggle('on',design===b.dataset.design)
      const c=clip('card')
      c.design=b.dataset.design;c.background=$('background').value
      paint(b.firstElementChild,w.p,c,0,null,true)
    }
    if(show)previewCard()
    $('bgLabel').hidden=design!=='solid'
    $('imageCard').classList.toggle('on',design==='photo')
    $('imageCard').lastElementChild.textContent=design==='photo'?'更换照片':'使用自己的照片'
  }
  $('editCard').onclick=()=>w.tab('title')
  $('imageCard').onclick=()=>$('photoPick').click()
  $('photoPick').onchange=e=>{
    const file=e.target.files[0];e.target.value=''
    if(file)w.task('正在读取照片',async signal=>{
      const a=await importAsset(file,signal)
      if(a.kind!=='image')throw Error('请选择照片')
      assets.set(a.id,a);cardAsset=a.id;design='photo'
      cardOptions();w.prune()
      return '已选中 '+a.name
    })
  }
  $('background').oninput=cardOptions
  $('newCard').onclick=()=>loadCard(true)
  function applyCard(edit){
    const duration=$('cardDuration').valueAsNumber
    if(!(duration>=.1&&duration<=3600))return w.notify('页面时长为 0.1 至 3600 秒')
    const where=$('where').value
    const c=draft(duration)
    let id=c.id
    const done=w.change(()=>{
      if(edit){
        const old=w.p.clips.find(x=>x.id===editingId)
        if(!old)throw Error('原页面已移除，请插入新页')
        id=old.id
        const until=old.in+duration*old.speed
        if(until>3600)throw Error('此倍速下页面长度不能超过 3600 秒')
        Object.assign(old,{...c,id,in:old.in,out:until,speed:old.speed,events:old.events,fit:old.fit})
      }else insert(w.p,[c],where,player.pos,w.c?.id)
    },()=>layout(w.p).rows.find(r=>r.c.id===id).start)
    if(done){loadCard();w.notify(edit?'页面已更新':'已插入页面')}
  }
  $('applyCard').onclick=()=>applyCard(true)
  $('insertCard').onclick=()=>applyCard(false)
  function config(){
    return {fmt:$('fmt').value,fps:+$('fps').value,scope:$('scope').value,interval:+$('interval').value,
      mode:$('compression').value,quality:+$('quality').value,size:+$('targetMB').value,kbps:+$('rate').value}
  }
  function estimate(){
    const c=config(),audio=['mp3','wav'].includes(c.fmt)
    $('videoOptions').hidden=audio
    $('intervalBox').hidden=c.scope!=='interval'
    for(const key of ['quality','size','rate'])$(key+'Box').hidden=key!==c.mode
    $('duration').textContent=clock(layout(w.p).total)
    $('save').lastElementChild.textContent=['clips','interval'].includes(c.scope)?'分段导出 ZIP':'导出 '+c.fmt.toUpperCase()
    $('save').disabled=true
    try{
      if(!audio&&c.mode==='size'&&!(c.size>0))throw Error('请填写目标大小')
      if(!audio&&c.mode==='rate'&&!(c.kbps>=64&&c.kbps<=80000))throw Error('码率支持 64 至 80000 kbps')
      const s=plan(w.p,assets,c,player.pos)
      if(!s.videoList&&!s.audio)throw Error('请先添加声音或恢复原声')
      if(s.small)throw Error('目标容量不足，请调大目标 MB 或缩短时长')
      $('estimate').textContent='预计 '+s.estimated.toFixed(2)+' MB  ·  '+s.groups.length+' 个文件'
      $('estimateDetail').textContent=clock(s.secs)+'  ·  '+(audio?'':Math.round(s.bitrate/1000)+' kbps 视频  ·  ')+(!s.audio?'无音轨':s.audioCode==='pcm-s16'?'PCM':s.audioCode.toUpperCase())
      $('save').disabled=false
    }catch(e){$('estimate').textContent=e.message;$('estimateDetail').textContent=''}
  }
  for(const id of ['fmt','scope','interval','preset','quality','compression','rate','targetMB','fps'])$(id).addEventListener('input',estimate)
  $('save').onclick=()=>{
    const cfg=config()
    w.task('正在准备编码',async(signal,report)=>{
      const {file,name}=await exportFilm(w.p,assets,cfg,player.pos,signal,report)
      await w.save(file,name,signal)
      $('estimate').textContent='本次生成 '+(file.size/1e6).toFixed(2)+' MB'
    })
  }
  $('still').onclick=()=>w.task('正在生成图片',async signal=>{
    const {c,start}=w.row,dt=clamp(player.pos-start,0,length(c)-.001)
    const out=canvas(w.p.width,w.p.height)
    paint(out,w.p,c,dt,await frame(assets.get(c.source),sourceTime(c,dt)))
    const blob=await new Promise(ok=>out.toBlob(ok,'image/png'))
    await w.save(blob,safeName(w.p.name)+'.png',signal)
  })
  function render(){
    closePreview();selection();dimensions();estimate()
    if(w.active==='title'&&editingId&&editingId!==w.c?.id)loadCard()
  }
  function tab(id){
    closePreview()
    if(id==='title')loadCard()
    if(id==='edit')selection()
    if(id==='output'){dimensions();estimate()}
  }
  return state
}
