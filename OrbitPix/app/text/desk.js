import markup from './panel.html'
import {frame,frames,canvas,check,delay} from '../video/media.js'
import {paint} from '../video/paint.js'
import {addEvent,eventsOf,at,layout,sourceTime,round,clock,guess,lines,safeName,clamp} from '../video/timeline.js'
import {transcribe} from '../video/speech.js'
import {recognition,prepare,identical,clean,fold,formatRows} from './recognize.js'

const presets={all:[0,0,1,1],bottom:[.02,.65,.98,.995],middle:[.06,.21,.94,.81]}
export function textStudio(chooseVideo,getLibrary,save){
  document.body.insertAdjacentHTML('beforeend',markup)
  const el=id=>document.getElementById('ot'+id)
  const modal=document.getElementById('textDesk')
  const modes=[...modal.querySelectorAll('[data-method]')]
  const preview=el('Canvas'),picture=el('Picture'),area=el('Area')
  const draft=el('Draft'),list=el('List')
  const tools=modal.querySelector('.ot-left')
  let active=null,sources=[],rotation=0,rc=presets.all,drag=null
  let project=null,method='',duration=0,renderId=0,waiting=false,timer=0
  let records=[],current=0,dirty=false,fileName='',lastMode=''
  const any=()=>records.some(r=>r.text.trim())
  const buttons=()=>[...modal.querySelectorAll('.ot-body button,.ot-body input,.ot-body select,.ot-body textarea')]
  function say(message,error=false){
    el('Msg').textContent=message
    el('Msg').dataset.error=String(error)
  }
  function ask(title,description,ok){
    const pop=el('Confirm')
    el('ConfirmTitle').textContent=title;el('Explain').textContent=description;el('Yes').textContent=ok
    pop.returnValue='';pop.showModal()
    return new Promise(resolve=>{pop.onclose=()=>resolve(pop.returnValue==='yes')})
  }
  el('No').onclick=()=>el('Confirm').close('no')
  el('Yes').onclick=()=>el('Confirm').close('yes')
  async function clearOK(){
    if(!any())return true
    return ask('替换本次识别结果？','当前文字和校对内容将被清除。需要保留时请先复制或导出。','替换结果')
  }
  function clearResults(){
    records=[];current=0;dirty=false;lastMode=''
    draft.value='';list.replaceChildren()
    updateCount()
  }
  function updateCount(){
    const n=records.reduce((n,r)=>n+r.text.replace(/\s/g,'').length,0)
    const ready=n>0
    el('Count').textContent=(records.length?records.length+' 段 · ':'')+n.toLocaleString('zh-CN')+' 字'
    el('Review').hidden=!records.length
    el('Blank').hidden=!!records.length
    el('Clear').disabled=!!active||!records.length
    el('Save').disabled=el('Copy').disabled=!!active||!ready
    el('Sub').hidden=!project||lastMode==='track'
    el('Sub').disabled=!!active||!ready
    el('Marked').hidden=!project
    el('Rotate').disabled=!!active||!sources.length
    el('Once').disabled=!!active||(!project&&!sources.length)
    el('Read').disabled=!!active||(!project&&!sources.length)
  }
  function status(ratio){
    el('Bar').hidden=!active
    el('Stop').hidden=!active
    el('Bar').value=clamp(ratio||0,0,1)
  }
  function showResults(index=0,focus=false){
    list.replaceChildren()
    const frag=document.createDocumentFragment()
    records.forEach((r,i)=>{
      const line=document.createElement('button'),time=document.createElement('time'),summary=document.createElement('span')
      line.type='button'
      time.textContent=project?clock(r.a,1):String(i+1).padStart(2,'0')
      summary.textContent=r.text.replace(/\s+/g,' ').slice(0,95)
      line.append(time,summary)
      line.onclick=()=>select(i,true)
      frag.append(line)
    })
    list.append(frag)
    updateCount()
    if(!records.length)return
    select(clamp(index,0,records.length-1),true)
    if(focus)modal.querySelector('.ot-result').scrollIntoView({block:'nearest'})
  }
  function select(index,locate){
    if(!records.length)return
    list.children[current]?.setAttribute('aria-pressed','false')
    current=index;const r=records[index]
    list.children[current]?.setAttribute('aria-pressed','true')
    draft.value=r.text
    el('Focus').textContent=(project?clock(r.a,2)+' – '+clock(r.b,2):r.name)+
      (Number.isFinite(r.confidence)?' · '+(r.confidence<65?'建议复核':'置信度 '+r.confidence+'%'):'')
    if(locate){
      if(project){el('Playhead').value=r.a;previewAt(r.a)}
      else{el('Choose').value=String(r.page);previewAt(0)}
    }
  }
  draft.oninput=()=>{
    if(!records[current])return
    dirty=true
    records[current].text=draft.value
    list.children[current].lastChild.textContent=draft.value.replace(/\s+/g,' ').slice(0,95)
    updateCount()
  }
  el('Remove').onclick=()=>{
    if(!records.length)return
    records.splice(current,1);dirty=true
    showResults(current)
  }
  el('Clear').onclick=async()=>{
    if(!await ask('清空文字？','清除本次识别和编辑的全部文字。原素材与字幕轨会保留。','清空文字'))return
    clearResults();say('文字已清空')
  }
  function hideBox(){
    el('Box').hidden=method!=='frame'||area.value==='all'&&!drag
  }
  function box(){
    const [l,t,r,b]=rc
    Object.assign(el('Box').style,{left:l*100+'%',top:t*100+'%',width:(r-l)*100+'%',height:(b-t)*100+'%'})
    hideBox()
  }
  function fit(){
    const parent=el('Preview')
    if(!parent.clientWidth||!preview.width)return
    const ratio=Math.min(parent.clientWidth/preview.width,parent.clientHeight/preview.height)
    picture.style.width=preview.width*ratio+'px'
    picture.style.height=preview.height*ratio+'px'
    box()
  }
  new ResizeObserver(fit).observe(el('Preview'))
  const point=e=>{
    const rect=preview.getBoundingClientRect()
    return [clamp((e.clientX-rect.x)/rect.width,0,1),clamp((e.clientY-rect.y)/rect.height,0,1)]
  }
  picture.onpointerdown=e=>{
    if(!e.isPrimary||active||method!=='frame'||e.button!==0)return
    picture.setPointerCapture(e.pointerId);drag={id:e.pointerId,start:point(e),old:rc}
  }
  picture.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return
    const [x,y]=point(e),[a,b]=drag.start
    rc=[Math.min(x,a),Math.min(y,b),Math.max(x,a),Math.max(y,b)]
    box()
  }
  function endDrag(e){
    if(e.pointerId!==drag?.id)return
    if(e.type==='pointercancel'||rc[2]-rc[0]<.017||rc[3]-rc[1]<.017)rc=drag.old
    else if(drag.old!==rc)area.value='crop'
    drag=null;box()
  }
  picture.onpointerup=picture.onpointercancel=endDrag
  area.onchange=()=>{rc=presets[area.value]||rc;box()}
  function put(source){
    const k=Math.min(1,1320/Math.max(source.width,source.height))
    preview.width=Math.max(1,Math.round(source.width*k))
    preview.height=Math.max(1,Math.round(source.height*k))
    preview.getContext('2d').drawImage(source,0,0,preview.width,preview.height)
    picture.hidden=false;el('Add').hidden=true
    fit()
  }
  function videoImage(p,c,t,img){
    const width=p.width||1280,height=p.height||720
    const s=Math.min(1.75,2030/Math.max(width,height))
    const buffer=canvas(Math.max(1,Math.round(width*s)),Math.max(1,Math.round(height*s)))
    paint(buffer,p,c,t,img,true)
    return buffer
  }
  async function photoImage(item){
    if(!item)throw Error('请选择一张图片')
    const input=item.data
    const src=input instanceof Blob?URL.createObjectURL(input):input
    try{
      let img
      if(typeof src==='string'){
        img=new Image();img.src=src;await img.decode()
      }else img=src
      const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height
      if(!w||!h)throw Error('图片内容为空')
      const scale=Math.min(1,5400/Math.max(w,h),Math.sqrt((window.OrbitAndroid?8e6:15e6)/(w*h)))
      const out=canvas(Math.max(1,Math.round((rotation%2?h:w)*scale)),Math.max(1,Math.round((rotation%2?w:h)*scale)))
      const g=out.getContext('2d')
      g.fillStyle='#fff';g.fillRect(0,0,out.width,out.height)
      g.translate(out.width/2,out.height/2);g.rotate(rotation*Math.PI/2)
      g.drawImage(img,-w*scale/2,-h*scale/2,w*scale,h*scale)
      return out
    }finally{if(input instanceof Blob)URL.revokeObjectURL(src)}
  }
  function previewAt(target){
    const request=++renderId
    clearTimeout(timer)
    if(project)el('Clock').textContent=clock(target,1)+' / '+clock(duration,1)
    if(active)return
    timer=setTimeout(async()=>{
      if(!modal.open||active||request!==renderId)return
      if(waiting){previewAt(target);return}
      waiting=true
      try{
        let img
        if(project){
          const p=project.p
          const t=clamp(target,0,Math.max(duration-.001,0)),row=at(layout(p),t)
          const dt=t-row.start
          const src=await frame(project.assets.get(row.c.source),sourceTime(row.c,dt))
          img=videoImage(p,row.c,dt,src)
        }else if(sources.length)img=await photoImage(sources[+el('Choose').value||0])
        if(request===renderId&&img&&modal.open&&!active)put(img)
        if(img)img.width=1
      }catch(e){if(request===renderId)say('无法读取画面，请检查文件格式或改选其他素材。',true)}
      finally{waiting=false}
    },65)
  }
  el('Playhead').oninput=e=>previewAt(+e.target.value)
  el('Choose').onchange=()=>previewAt(0)
  el('Rotate').onclick=()=>{
    rotation=(rotation+1)%4
    area.value='all';area.onchange();previewAt(0);say('整批图片顺时针旋转 '+rotation*90+'°，原图会保留。')
  }
  function setPhotos(items){
    sources=items;rotation=0
    el('Choose').replaceChildren(...sources.map((item,i)=>new Option((i+1)+' · '+item.name,i)))
    el('Choose').hidden=items.length<2
    picture.hidden=true;el('Add').hidden=!!items.length
    area.value='all';area.onchange()
    fileName=items.length===1?items[0].name.replace(/\.[^.]+$/,''):'OrbitPix'
    el('File').textContent=items.length===1?items[0].name:items.length?items.length+' 张照片':'支持批量导入 · 仅本机识别'
    choose('frame')
    previewAt(0)
  }
  async function loadPhotos(items){
    if(!items.length)return say('未找到可用照片',true)
    if(items.length>80)return say('一批最多选择 80 张照片，请分批识别。',true)
    if(!await clearOK())return
    clearResults();setPhotos(items);say('已加载 '+items.length+' 张照片，可直接识别或框选范围')
  }
  el('Import').onclick=el('Add').onclick=()=>el('Pick').click()
  el('Library').onclick=()=>loadPhotos(getLibrary())
  el('Pick').onchange=e=>{
    const files=Array.from(e.target.files)
    e.target.value=''
    if(files.length)loadPhotos(files.map(f=>({data:f,name:f.name})))
  }
  modal.ondragover=e=>{e.stopPropagation();e.preventDefault()}
  modal.ondrop=e=>{
    e.stopPropagation();e.preventDefault()
    if(project||active)return
    const files=[...e.dataTransfer.files].filter(f=>f.type.startsWith('image/'))
    loadPhotos(files.map(f=>({data:f,name:f.name})))
  }
  function options(){
    const a=+el('Start').value,b=+el('End').value,step=+el('Step').value
    if(!el('Start').value||!el('End').value||a<0||b>duration+.002||b-a<.01)
      throw Error('起止时间应位于影片内，终点要晚于起点。')
    if(method==='frame'&&(step<.25||step>60))throw Error('识别间隔应为 0.25 到 60 秒')
    const count=Math.max(1,Math.ceil((b-a)/step-1e-6))
    if(method==='frame'&&count>1800)throw Error('最多采样 1800 帧，请增加间隔或缩短范围。')
    return {a,b:Math.min(duration,b),step,count}
  }
  function estimate(){
    try{
      const {count}=options()
      el('Total').textContent='约 '+count+' 个画面'
    }catch(e){el('Total').textContent=e.message}
  }
  for(const k of ['Start','End','Step'])el(k).oninput=estimate
  function choose(to){
    method=to
    if(project)say(to==='voice'?'连接接口前请核对服务地址。':to==='track'?'读取字幕轨道，不需要连接网络。':'按指定间隔提取画面文字，相同片段自动合并。')
    const media=!!project,visual=to==='frame'
    for(const b of modes)b.setAttribute('aria-pressed',String(b.dataset.method===to))
    el('Photo').hidden=media
    el('Modes').hidden=el('Play').hidden=!media
    el('Visual').hidden=!visual
    el('Range').hidden=!media||to==='track'
    el('Asr').hidden=to!=='voice'
    el('StepLabel').hidden=el('Total').hidden=!visual
    el('Captions').hidden=to!=='track'
    el('Once').hidden=!visual||(!media&&sources.length<2)
    el('Once').textContent=media?'仅此帧':'仅此张'
    el('Read').textContent=to==='track'?'整理现有字幕':to==='voice'?'开始转写':media?'识别画面文字':sources.length>1?'识别全部照片':'开始识别'
    picture.style.touchAction=visual?'none':'auto'
    picture.style.cursor=visual?'crosshair':'default'
    el('Format').querySelectorAll('option').forEach(opt=>opt.hidden=!media&&['srt','vtt'].includes(opt.value))
    hideBox();updateCount()
    if(media)estimate()
  }
  for(const button of modes)button.onclick=()=>choose(button.dataset.method)
  el('Connect').onclick=()=>project.lang.setDialog()
  function report(message,s=0){say(message);status(s)}
  async function scanPhotos(rows,one,run,signal){
    const indexes=one?[+el('Choose').value||0]:sources.map((v,i)=>i)
    const bad=[]
    for(const [i,page] of indexes.entries()){
      check(signal)
      const item=sources[page]
      const sheet=await photoImage(item).catch(()=>null)
      if(!sheet){bad.push(item.name);continue}
      check(signal)
      put(sheet);el('Choose').value=page
      const pixels=prepare(sheet,rc,el('Contrast').value)
      sheet.width=1
      const result=await run(pixels,i,indexes.length,'识别照片 '+(i+1)+' / '+indexes.length)
      if(result.text)rows.push({...result,name:item.name,page})
    }
    return bad.length?'有 '+bad.length+' 张无法读取，例如 '+bad[0]:''
  }
  async function scanVideo(rows,one,range,run,signal){
    const p=project.p
    const {a,b,step}=range
    let prior=null,result=null
    for await(const f of frames(project.assets,p,a,b,1/step,signal)){
      check(signal)
      const source=videoImage(p,f.c,f.dt,f.img)
      put(source)
      const pixels=prepare(source,rc,el('Contrast').value,true)
      source.width=1
      const t=round(a+f.ts)
      el('Clock').textContent=clock(t,1)+' / '+clock(duration,1)
      el('Playhead').value=t
      const note='识别画面 '+(f.i+1)+' / '+f.count+' · '+clock(t)
      if(!prior||pixels.width!==prior.width||!identical(prior.gray,pixels.gray)){
        prior={gray:pixels.gray.slice(),width:pixels.width}
        result=await run(pixels,f.i,f.count,note)
      }else report(note,(f.i+1)/f.count)
      if(result?.text)fold(rows,{...result,a:t,b:round(Math.min(b,a+f.ts+f.duration))})
      if(one)break
    }
    return ''
  }
  async function read(one){
    if(active)return
    let range,cfg
    try{
      if(project&&method!=='track'){
        if(one){
          const a=clamp(+el('Playhead').value,0,Math.max(duration-.04,0))
          range={a,b:Math.min(duration,a+1),step:1}
        }else range=options()
      }
      if(method==='voice'){
        cfg=project.lang.config()
        if(!await project.lang.permission(cfg,{asr:true}))return
        if(!cfg.asr)return say('请在接口设置中填写识别模型。',true)
      }
      if(!await clearOK())return
    }catch(e){say(e.message,true);return}
    if(active||!modal.open)return
    const job=active=new AbortController(),{signal}=job
    const rows=[]
    let engine,extra='',label='',overall=0,total=1
    clearTimeout(timer);renderId++
    const disabled=buttons().filter(el=>!el.disabled)
    disabled.forEach(el=>el.disabled=true)
    report('正在准备…')
    try{
      while(waiting){await delay(25);check(signal)}
      if(method==='track'){
        for(const r of eventsOf(project.p)){
          const text=lines(r.cue,'both',project.p.target)||lines(r.cue,'pair',project.p.target)
          if(text.trim())fold(rows,{text,a:r.a,b:r.b})
        }
      }else if(method==='voice'){
        const source=el('Spoken').value
        for(let t=range.a;t<range.b-.001;t+=15){
          check(signal)
          report('语音转写 · '+clock(t),(t-range.a)/(range.b-range.a))
          const pieces=await transcribe(project.assets,project.p,t,Math.min(range.b,t+15),source,cfg,signal)
          for(const q of pieces){
            const text=q.data[q.data.original]
            if(text)rows.push({text,a:q.a,b:q.b,lang:q.data.original})
          }
        }
      }else{
        report('正在加载离线语言模型…');await delay(25);check(signal)
        engine=recognition(signal,n=>report(label,(overall+n/100)/total))
        await engine.prepare(el('Language').value)
        const run=async(pixels,i,count,desc)=>{
          overall=i;total=count;label=desc
          report(desc,i/count);check(signal)
          const item=await engine.read(pixels,+el('Layout').value)
          check(signal)
          return {text:clean(item.text),confidence:Math.round(item.confidence)}
        }
        extra=project?await scanVideo(rows,one,range,run,signal):await scanPhotos(rows,one,run,signal)
      }
      check(signal)
      if(!rows.length)throw Error(extra||(method==='track'?'字幕轨为空，可切换到画面识字或语音转写。':method==='voice'?'没有识别到语音，请检查原声音轨。':'没有识别到文字。尝试调整字色或框选更清晰的区域。'))
      records=rows;dirty=true;lastMode=method
      say('已提取 '+records.length+' 段文字，请校对后导出。'+(extra?' '+extra:''))
    }catch(e){
      const partial=rows.length&&!any()
      if(partial){records=rows;dirty=true;lastMode=method}
      say((signal.aborted?'已停止。':e.message||'提取失败。')+(partial?' 已保留完成的 '+rows.length+' 段。':''),!signal.aborted)
    }finally{
      engine?.close()
      active=null
      disabled.forEach(el=>el.disabled=false)
      status(0);updateCount()
      if(records===rows)showResults(0,true)
      if(project&&records!==rows)previewAt(+el('Playhead').value)
    }
  }
  el('Read').onclick=()=>read(false)
  el('Once').onclick=()=>read(true)
  el('Stop').onclick=()=>active?.abort()
  el('Sub').onclick=async()=>{
    const w=project,rows=records.filter(r=>r.text.trim()&&r.b>r.a+.009)
    if(!w||!rows.length)return say('没有带时间的文字。',true)
    if(rows.some(r=>r.text.trim().length>1200))return say('单条字幕超过 1200 字，请先缩短或导出文本。',true)
    const overlap=eventsOf(w.p).some(m=>rows.some(r=>m.a<r.b&&m.b>r.a))
    if(overlap&&!await ask('与现有字幕时间重叠','将保留原来的字幕并追加新文字，画面可能会同时出现多行。可以在剪辑页撤销。','继续追加'))return
    if(!w.change(()=>{
      for(const r of rows){
        const lang=r.lang||guess(r.text)
        addEvent(w.p,r.a,r.b,{[lang]:r.text.trim(),original:lang})
      }
      w.p.showSubs=true
      w.p.mode=rows.every(r=>['zh','en'].includes(r.lang||guess(r.text)))?'both':'pair'
      w.lang.clearSelection()
    },rows[0].a))return
    dirty=false
    modal.close()
    w.tab('subs')
    w.notify('已添加 '+rows.length+' 段文字，可在字幕轨继续编辑')
  }
  el('Save').onclick=async()=>{
    const ext=el('Format').value
    const type={srt:'application/x-subrip',vtt:'text/vtt',txt:'text/plain',md:'text/markdown'}[ext]
    try{
      const text=formatRows(records,ext,el('Timed').checked)
      const name=safeName(fileName)+'-文字.'+ext
      await save(new Blob([ext==='txt'?'\uFEFF':'',text],{type}),name,new AbortController().signal)
      if(!window.OrbitAndroid&&!window.chrome?.webview)dirty=false
      say('已生成 '+name+'，请确认保存位置。')
    }catch(e){say(e.message,true)}
  }
  el('Copy').onclick=async()=>{
    const text=formatRows(records,'txt',el('Timed').checked)
    let copied=false
    try{await navigator.clipboard.writeText(text);copied=true}catch{}
    if(!copied){
      const field=document.createElement('textarea')
      field.value=text;field.style.cssText='position:absolute;top:0;left:0;opacity:0;width:1px;height:1px'
      modal.append(field);field.select()
      try{copied=document.execCommand('copy')}catch{}
      field.remove()
    }
    if(copied)dirty=false
    say(copied?'已复制全部文字':'无法写入剪贴板，请使用导出。',!copied)
  }
  async function dismiss(){
    if(!modal.open)return
    if(el('Confirm').open){el('Confirm').close('no');return}
    if(project?.root.querySelector('dialog[open]')){project.back();return}
    if(active){active.abort();return}
    if(dirty&&any()&&!await ask('离开文字提取？','尚未复制或保存的校对文字会丢失。可以返回继续导出。','离开'))return
    modal.close()
  }
  function open(w=null,files=[],initial='frame'){
    if(modal.open||active)return
    project=w;clearResults()
    el('Format').value='txt'
    el('Timed').checked=false
    document.getElementById('textTitle').textContent=w?'视频转文字':'照片转文字'
    if(project){
      w.lang.stopLive();w.player.stop()
      fileName=w.p.name
      duration=layout(w.p).total
      el('File').textContent=fileName+' · '+clock(duration)
      el('Start').value=0;el('End').value=duration.toFixed(3)
      el('Step').value=Math.max(1,Math.ceil(duration/480))
      el('Playhead').max=duration;el('Playhead').value=w.player.pos
      area.value='all';area.onchange()
      choose(initial);picture.hidden=true;el('Add').hidden=true
      previewAt(w.player.pos)
    }else setPhotos(files)
    el('Layout').value='6';el('Contrast').value='auto'
    say(w?'可框选字幕区域，也可提取语音或整理现有字幕。':'选择照片或拖入文件，支持中文和英文。')
    modal.showModal()
    tools.scrollTop=modal.querySelector('.ot-body').scrollTop=0
  }
  modal.oncancel=e=>{e.preventDefault();dismiss()}
  modal.onkeydown=e=>e.stopPropagation()
  el('Close').onclick=dismiss
  modal.onclose=e=>{
    if(e.target!==modal)return
    clearTimeout(timer);renderId++;preview.width=preview.height=1
    picture.hidden=true;el('Choose').replaceChildren()
    active?.abort();sources=[];drag=null;clearResults()
    project?.player.show();project=null
    el('File').textContent=el('Focus').textContent=el('Msg').textContent=''
  }
  document.getElementById('readPhotos').onclick=()=>open()
  document.getElementById('readVideo').onclick=chooseVideo
  return {
    photo:(data,name)=>open(null,[{data,name}]),
    film:(w,initial)=>open(w,[],initial),
    back:()=>{if(!modal.open)return false;dismiss();return true},
    saved:status=>{if(modal.open&&status==='saved'){dirty=false;say('文件已保存')}}
  }
}
