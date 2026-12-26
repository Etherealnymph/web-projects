import markup from './panel.html'
import css from './video.css'
import {icon} from './icons.js'
import {project,clip,layout,at,clamp,safeName} from './timeline.js'
import {check,delay,importAsset,release,context} from './media.js'
import {pack,unpack,references} from './archive.js'
import {receiveVoice} from './speech.js'
import {player} from './player.js'
import {timeline} from './rail.js'
import {editing} from './edits.js'
import {textStudio} from '../text/desk.js'
import {language} from './language.js'

const host=document.getElementById('videoRoot')
const top=document.getElementById('openVideo')
let editor
function open(){
  if(!editor)editor=init()
  editor.open()
}
top.onclick=document.getElementById('filmLab').onclick=open
window.OrbitText=textStudio(()=>{open();editor.extract()},()=>photos.map((p,i)=>({
  data:p.original||p.src,name:p.original?.name||('照片 '+(i+1)+' · '+p.angle+'°')
})),(blob,name,signal)=>saveFile(blob,name,signal))
window.OrbitVideo={isOpen:()=>!host.hidden,back:()=>editor?.back(),notify:s=>editor?.notify(s),receiveVoice,open}
function route(){if(location.hash==='#video')open()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',route,{once:true})
else route()
window.addEventListener('hashchange',route)
function init(){
  const root=host.attachShadow({mode:'open'})
  const $=id=>root.getElementById(id),all=selector=>[...root.querySelectorAll(selector)]
  root.innerHTML='<style>'+css+'</style>'+markup
  for(const i of all('[data-i]'))i.outerHTML=icon(i.dataset.i)
  $('credits').parentElement.ontoggle=()=>{
    if($('credits').parentElement.open)$('credits').textContent=document.getElementById('orbit-credits')?.textContent||''
  }
  $('brand').src=document.querySelector('.brand img').src
  const theme=()=>host.toggleAttribute('data-night',document.documentElement.dataset.theme==='dark')
  new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
  theme()
  const assets=new Map(),history=[],future=[]
  let p=project(),active='edit',toastTimer,task,answer,previousFocus
  function notify(s){
    if(!s)return
    clearTimeout(toastTimer)
    $('toast').textContent=s;$('toast').hidden=false
    toastTimer=setTimeout(()=>$('toast').hidden=true,Math.min(11000,2900+String(s).length*70))
  }
  const transport=player($('screen'),assets,()=>p,(t,running)=>{if(running)w.edits?.closePreview();w.rail.display(t,running)},notify)
  const w={root,$,all,assets,player:transport,notify,task:run,ask,save,get p(){return p},get active(){return active},
    get busy(){return !!task},get row(){return at(layout(p),transport.pos)},
    get c(){return w.row?.c},tab,change,refresh,remember,prune,seek,open,back}
  function error(e){if(e?.name!=='AbortError')notify(e?.message||'未完成，请检查设置或素材')}
  function ask(title,info,yes='继续'){
    transport.stop()
    $('confirmTitle').textContent=title;$('confirmText').textContent=info;$('yes').textContent=yes
    $('confirm').showModal()
    return new Promise(resolve=>{answer=resolve})
  }
  $('yes').onclick=()=>$('confirm').close('yes')
  $('no').onclick=()=>$('confirm').close('no')
  $('confirm').onclose=()=>{answer?.($('confirm').returnValue==='yes');answer=null;$('confirm').returnValue=''}
  for(const b of all('[data-close]'))b.onclick=()=>b.closest('dialog').close()
  function report(message,ratio){
    $('taskText').textContent=message+(Number.isFinite(ratio)?' · '+Math.min(100,Math.round(ratio*100))+'%':'')
    if(Number.isFinite(ratio))$('bar').value=ratio
    else $('bar').removeAttribute('value')
  }
  async function run(title,action){
    if(task)return
    transport.stop();w.lang.stopLive()
    const controller=task=new AbortController()
    report(title);$('task').showModal()
    try{
      await delay(10)
      check(controller.signal)
      const msg=await action(controller.signal,report)
      if(msg&&typeof msg==='string')notify(msg)
    }catch(e){error(e)}
    finally{task=null;$('task').close()}
  }
  $('task').oncancel=e=>{e.preventDefault();task?.abort()}
  $('cancel').onclick=()=>task?.abort()
  async function save(blob,filename,signal){
    check(signal)
    if(window.OrbitAndroid&&blob.size>256*1024**2)throw Error('文件超过 Android 256 MiB 单次保存上限，请降低码率或分次导出')
    report('正在准备保存')
    await saveFile(blob,filename,signal)
  }
  function snapshot(){
    return {data:JSON.stringify(p),pos:transport.pos,refs:references(p)}
  }
  function prune(){
    const ids=references(p)
    for(const state of history.concat(future))for(const id of state.refs)ids.add(id)
    if(w.edits?.cardAsset)ids.add(w.edits.cardAsset)
    for(const [id,a] of assets)if(!ids.has(id)){assets.delete(id);release(a)}
    $('undo').disabled=!history.length;$('redo').disabled=!future.length
  }
  function remember(prev=snapshot()){
    history.push(prev)
    if(history.length>35)history.shift()
    future.length=0
  }
  function restore(from,to){
    if(!from.length)return
    w.lang.stopLive();transport.stop()
    to.push(snapshot())
    const s=from.pop()
    p=JSON.parse(s.data)
    w.lang.clearSelection();w.edits.clearCard()
    refresh(s.pos)
  }
  function change(action,position,options={}){
    transport.stop();w.lang.stopLive()
    const prev=snapshot()
    try{
      action()
      const t=typeof position==='function'?position():position
      if(JSON.stringify(p)!==prev.data)remember(prev)
      if(!options.light)refresh(t??transport.pos,options)
      else {prune();transport.show();w.edits.estimate()}
      return true
    }catch(e){
      p=JSON.parse(prev.data);refresh(prev.pos);error(e)
      return false
    }
  }
  function refresh(t=transport.pos,options={}){
    const empty=!p.clips.length
    $('filmName').value=p.name
    $('viewport').classList.toggle('blank',empty);$('welcome').hidden=!empty;$('badges').hidden=empty
    for(const id of ['play','scrub','mute','wide','saveProject','save','still'])$(id).disabled=empty
    $('resolution').textContent=p.width+' × '+p.height
    $('mute').innerHTML=icon(p.muted?'muted':'sound')
    $('mute').title=p.muted?'恢复全部原声':'关闭全部原声，保留配音'
    $('mute').setAttribute('aria-pressed',String(p.muted))
    w.rail.build()
    transport.seek(t)
    w.edits.render(options)
    w.lang.render(options)
    prune()
  }
  function seek(t,update=true){
    w.edits.closePreview()
    transport.seek(t)
    w.edits.selection()
    if(update){w.lang.cursor();w.edits.estimate()}
  }
  function tab(id){
    active=id
    for(const btn of all('nav button')){
      const selected=btn.dataset.tab===id
      btn.classList.toggle('on',selected)
      btn.setAttribute('aria-pressed',String(selected))
    }
    for(const section of all('section'))section.hidden=section.id!==id
    $('inspector').scrollTop=0
    w.edits.tab(id);w.lang.tab(id)
  }
  for(const btn of all('nav button'))btn.onclick=()=>tab(btn.dataset.tab)
  $('undo').onclick=()=>restore(history,future)
  $('redo').onclick=()=>restore(future,history)
  $('filmName').onchange=()=>change(()=>p.name=$('filmName').value.trim()||'我的影片')
  $('filmName').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
  $('settings').onclick=()=>{transport.stop();document.getElementById('settings').click()}
  $('filesMenu').onclick=()=>{transport.stop();$('projectDialog').showModal()}
  $('export').onclick=()=>{transport.stop();tab('output')}
  $('back').onclick=back
  $('firstImport').onclick=$('import').onclick=$('empty').onclick=()=>$('mediaPick').click()
  $('mediaPick').onchange=e=>{append([...e.target.files]);e.target.value=''}
  w.extract=(initial='frame')=>{
    if(task)return
    if(!p.clips.length){$('textPick').click();return}
    window.OrbitText.film(w,initial)
  }
  $('textPick').onchange=async e=>{
    const files=[...e.target.files];e.target.value=''
    if(!files.length)return
    await append(files)
    if(p.clips.length)w.extract()
  }
  $('extractText').onclick=$('extractTop').onclick=()=>w.extract()
  $('subText').onclick=()=>w.extract('track')
  $('introLink').onclick=()=>tab('title')
  $('openLink').onclick=$('loadProject').onclick=()=>{$('projectDialog').close();$('projectPick').click()}
  $('saveProject').onclick=()=>{
    $('projectDialog').close()
    run('正在打包工程',async(signal,progress)=>{
      const blob=await pack(p,assets,signal,progress)
      await save(blob,safeName(p.name)+'.orbitpix.zip',signal)
    })
  }
  async function replace(confirm){
    if(p.clips.length&&!(await ask('替换当前工程？','未保存的剪辑会丢失。要保留当前内容，请先保存工程。','替换工程')))return
    if(confirm)confirm()
    else reset(project(),[])
  }
  function reset(next,files){
    w.lang.stopLive();transport.stop();w.lang.clearSelection();w.edits.clearCard()
    history.length=future.length=0
    p=next
    for(const a of files)assets.set(a.id,a)
    w.edits.useSourceSize=false
    tab('edit');refresh(0)
  }
  $('resetProject').onclick=()=>{$('projectDialog').close();replace()}
  $('projectPick').onchange=e=>{
    const file=e.target.files[0];e.target.value=''
    if(file)replace(()=>run('正在恢复工程',async(signal,progress)=>{
      const data=await unpack(file,signal,progress)
      reset(data.p,data.assets)
      return '已恢复 '+p.clips.length+' 个片段'
    }))
  }
  $('demo').onclick=()=>{
    change(()=>{
      const a=clip('card','',4),b=clip('card','',4),c=clip('card','',3)
      a.title='远山来信';a.caption='第一幕  ·  星河初上'
      b.design='sun';b.title='潮汐之间';b.caption='第二幕  ·  落霞满帆'
      c.design='bloom';c.title='下次再见';c.caption='Etherealnymph'
      p.name='远山来信';p.clips=[a,b,c]
    },0)
    tab('edit')
  }
  async function append(files){
    if(!files.length)return
    await run('正在打开素材',async(signal,progress)=>{
      const list=[],bad=[],warnings=[]
      try{
        for(let i=0;i<files.length;i++){
          const file=files[i]
          progress('正在导入 '+(i+1)+' / '+files.length,i/files.length)
          try{
            const a=await importAsset(file,signal)
            list.push(a)
            if(a.silentWarning)warnings.push(a.name)
          }catch(e){check(signal);bad.push(file.name+'（'+e.message+'）')}
        }
        check(signal)
      }catch(e){for(const a of list)release(a);throw e}
      if(!list.length)throw Error(bad[0]||'没有可用素材')
      const t=layout(p).total
      change(()=>{
        if(!p.clips.length){
          if(!w.edits.useSourceSize)w.edits.resizeSource(list[0])
          if(p.name==='我的影片')p.name=list[0].name.replace(/\.[^.]+$/,'').slice(0,60)
        }
        for(const a of list){
          assets.set(a.id,a)
          const c=clip(a.kind,a.id,a.duration)
          if(a.kind==='image')c.design='photo'
          p.clips.push(c)
        }
      },t)
      tab('edit')
      return '已按顺序追加 '+list.length+' 个片段'+(bad.length?'，跳过 '+bad[0]:'')+
        (warnings.length?'。'+warnings.join('、')+' 的原声不受支持，当前仅导入画面':'')
    })
  }
  root.addEventListener('dragover',e=>{
    e.preventDefault();e.stopPropagation()
    if(e.dataTransfer.types.includes('Files'))$('drop').hidden=false
  })
  root.addEventListener('dragleave',e=>{if(!e.relatedTarget||!root.contains(e.relatedTarget))$('drop').hidden=true})
  root.addEventListener('drop',e=>{
    e.preventDefault();e.stopPropagation();$('drop').hidden=true
    if(!task&&e.dataTransfer.files.length)append([...e.dataTransfer.files])
  })
  function back(){
    const dialog=root.querySelector('dialog[open]')
    if(dialog){
      if(dialog===$('task'))task?.abort()
      else dialog.close()
      return true
    }
    if(!$('cardPreview').hidden){w.edits.closePreview();return true}
    if($('movie').classList.contains('wide')){$('wide').click();return true}
    w.lang.stopLive();transport.suspend()
    $("toast").hidden=true
    host.hidden=true
    for(const n of document.querySelectorAll('body>header,body>main'))n.inert=false
    ;(previousFocus||top).focus?.()
    return true
  }
  function open(){
    if(!host.hidden)return
    previousFocus=document.activeElement
    host.hidden=false
    for(const n of document.querySelectorAll('body>header,body>main'))n.inert=true
    transport.resume();tab(active);refresh()
    $('back').focus({preventScroll:true})
  }
  root.addEventListener('keydown',e=>{
    if(root.querySelector('dialog[open]')){e.stopPropagation();return}
    if(e.key==='Escape'){e.stopPropagation();e.preventDefault();back();return}
    if(e.target.closest('input,textarea,select,summary'))return
    if(e.altKey)return
    if(e.ctrlKey||e.metaKey){
      if(e.code==='KeyZ'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
      if(e.code==='KeyY'){e.preventDefault();$('redo').click()}
      if(e.code==='KeyS'){e.preventDefault();$('saveProject').click()}
    }else if(e.key===' '){e.preventDefault();$('play').click()}
    else if(e.code==='KeyS')$('split').click()
    else if(e.key==='Delete')$('del').click()
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();seek(transport.pos+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?1:1/30))
    }
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden){transport.stop();w.lang.stopLive()}})
  w.rail=timeline(w)
  w.edits=editing(w)
  w.lang=language(w)
  return w
}
