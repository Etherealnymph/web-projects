import {addEvent,eventsOf,layout,languages,lines,clock,round,guess,parseSubs,subtitleFile,safeName} from './timeline.js'
import {check,context,delay,audioAsset} from './media.js'
import {hasLocalVoice,localRequest,baseUrl,transcribe,translate,speak} from './speech.js'
import {icon} from './icons.js'
import {builtins,fitSpeech} from './offline.js'

const languageOptions=Object.entries(languages).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')
const voices=['alloy','echo','fable','onyx','nova','shimmer']
const copy=x=>JSON.parse(JSON.stringify(x))
function originalOf(q){
  return q.original&&q[q.original]?q.original:Object.keys(languages).find(k=>q[k])
}
const captions=p=>eventsOf(p).filter(r=>!!originalOf(r.cue))
export function language(w){
  const {$,assets,player,notify}=w
  let selected='',deviceVoices,loading=false,playingVoice,liveJob,connectionKey=''
  const total=()=>layout(w.p).total
  const target=()=>w.p.target
  function setDialog(){
    player.stop();stopLive()
    $('connection').showModal()
  }
  $('api').onclick=$('voiceApi').onclick=setDialog
  $('forget').onclick=()=>{
    $('endpoint').value=$('secret').value=connectionKey=''
    $('asrModel').value='whisper-1';$('chatModel').value='gpt-4o-mini';$('ttsModel').value='tts-1'
    $('engine').value='api';$('verbose').checked=true;$('connection').close()
    notify('已清除接口地址、密钥和自定义模型')
  }
  $('endpoint').addEventListener('change',()=>{
    if(connectionKey&&connectionKey!==$('endpoint').value.trim())$('secret').value=''
    connectionKey=$('endpoint').value.trim()
  })
  const config=()=>({engine:$('engine').value,url:$('endpoint').value.trim(),key:$('secret').value.trim(),
    asr:$('asrModel').value.trim(),verbose:$('verbose').checked,chat:$('chatModel').value.trim(),tts:$('ttsModel').value.trim()})
  async function permission(cfg,needs){
    const items=[]
    if(needs.asr)items.push('原声音频片段')
    if(needs.text&&cfg.engine==='api')items.push('待翻译的字幕')
    if(needs.tts)items.push('待合成的文字')
    if(!items.length)return true
    let url
    try{url=baseUrl(cfg.url)}
    catch{setDialog();$('endpoint').focus();return false}
    return w.ask('使用语音和翻译服务？','本次将把'+items.join('、')+'发送到 '+url+'。不会上传视频画面。服务商可能按量计费。','同意并继续')
  }
  $('sourceLang').innerHTML='<option value="auto">自动判断</option>'+languageOptions
  for(const id of ['language','targetLang']){
    $(id).innerHTML=languageOptions
    $(id).onchange=e=>{
      const to=e.target.value
      w.change(()=>{w.p.target=to})
      chooseVoice()
    }
  }
  $('mode').onchange=e=>w.change(()=>{w.p.mode=e.target.value;w.p.showSubs=true})
  $('showSubs').onchange=e=>w.change(()=>w.p.showSubs=e.target.checked)
  $('removeOriginal').onchange=e=>w.change(()=>w.p.muted=e.target.checked)
  for(const id of ['subColor','subStyle'])$(id).onchange=e=>w.change(()=>w.p[id]=e.target.value)
  for(const [id,key,mult] of [['original','volume',100],['voices','voices',100],['subSize','subSize',1],['subY','subY',1]]){
    $(id).oninput=e=>$(id+'Value').value=round(+e.target.value*mult)+'%'
    $(id).onchange=e=>w.change(()=>w.p[key]=+e.target.value)
  }
  function clearSelection(){selected=''}
  function cursor(){
    if(selected)return
    const s=player.pos>=total()?Math.max(0,total()-2):player.pos
    $('subIn').value=round(s)
    $('subOut').value=round(Math.min(s+2.5,total())||2.5)
  }
  function form(){
    const row=eventsOf(w.p).find(r=>r.cue.id===selected)
    if(!row)selected=''
    $('cueTitle').textContent=row?'编辑字幕':'新建字幕'
    $('applySub').textContent=row?'保存字幕':'添加字幕'
    $('delSub').hidden=!row
    $('zh').value=row?.cue.zh||'';$('en').value=row?.cue.en||''
    $('extra').hidden=['zh','en'].includes(target())
    $('extra').placeholder=languages[target()]+'字幕'
    $('extra').value=row?.cue[target()]||''
    if(row){$('subIn').value=round(row.a);$('subOut').value=round(row.b)}
    else cursor()
  }
  function choose(id){
    selected=id
    form();lists()
    $('cueTitle').scrollIntoView({block:'start'})
  }
  $('newCue').onclick=()=>{clearSelection();form();lists();$('zh').focus()}
  $('applySub').onclick=()=>{
    if(!total())return notify('请先导入视频或插入页面')
    const a=+$('subIn').value,b=+$('subOut').value
    if(!Number.isFinite(a+b)||a<0||b-a<.01||b>total()+.001)return notify('请填写影片时长内的起止时间，结束时间应晚于开始')
    const zh=$('zh').value.trim(),en=$('en').value.trim(),extra=$('extra').hidden?'':$('extra').value.trim()
    if(!(zh||en||extra))return notify('请至少填写一种语言的字幕')
    const old=eventsOf(w.p).find(r=>r.cue.id===selected)
    const data={zh,en}
    if(extra)data[target()]=extra
    if(old){
      for(const k of Object.keys(languages))if(k!==target()&&k!=='zh'&&k!=='en'&&old.cue[k])data[k]=old.cue[k]
    }
    data.original=old&&data[old.cue.original]?old.cue.original:originalOf(data)
    const ok=w.change(()=>{
      if(old){
        old.c.events=old.c.events.filter(q=>q.id!==selected)
        // Carry the recorded audio across caption edits. Re-dub explicitly to replace it.
        if(old.cue.voice){
          const voice=assets.get(old.cue.voice)
          const length=voice.duration
          for(const {start,end,c} of layout(w.p).rows){
            if(start>=b||end<=a)continue
            const cue={...data,voice:voice.id,va:c.in+(a-start)*c.speed,vb:c.in+(Math.min(b,a+length)-start)*c.speed}
            addEvent(w.p,Math.max(start,a),Math.min(end,b),cue)
          }
        }else addEvent(w.p,a,b,data)
      }else addEvent(w.p,a,b,data)
      if(!lines(data,w.p.mode,target()))w.p.mode=zh&&en?'both':zh?'zh':en?'en':'target'
      w.p.showSubs=true;clearSelection()
    },a)
    if(ok){notify(old?'字幕已更新':'已添加字幕');$('subIn').value=round(b);$('subOut').value=round(Math.min(total(),b+2.5))}
  }
  $('delSub').onclick=()=>{
    const old=eventsOf(w.p).find(r=>r.cue.id===selected)
    if(old)w.change(()=>{
      old.c.events=old.c.events.filter(q=>q.id!==selected)
      clearSelection()
    })
  }
  for(const ext of ['srt','vtt'])$(ext).onclick=()=>w.task('正在生成字幕',async signal=>{
    const text=subtitleFile(w.p,ext==='vtt')
    const file=new Blob([text],{type:ext==='vtt'?'text/vtt':'application/x-subrip'})
    await w.save(file,safeName(w.p.name)+'.'+ext,signal)
  })
  $('importSub').onclick=()=>total()?$('subPick').click():notify('请先添加视频或插入页面')
  $('subPick').onchange=e=>{
    const f=e.target.files[0];e.target.value=''
    if(!f)return
    w.task('正在导入字幕',async signal=>{
      if(f.size>8e6)throw Error('字幕文件超过 8 MB')
      const bytes=await f.arrayBuffer()
      let text
      try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
      catch{text=new TextDecoder(bytes.byteLength>=2&&new Uint8Array(bytes)[0]===255?'utf-16le':'gb18030').decode(bytes)}
      const cues=parseSubs(text,$('sourceLang').value).filter(r=>r.a<total()-.01)
      if(!cues.length)throw Error('没有找到时长范围内的 SRT 或 VTT 字幕')
      check(signal)
      w.change(()=>{
        for(const q of cues)addEvent(w.p,q.a,q.b,q.data)
        w.p.showSubs=true
        w.p.mode=cues.some(q=>q.data.zh||q.data.en)?'both':'target'
        if(w.p.mode==='target')w.p.target=cues[0].data.original
        clearSelection()
      },cues[0].a)
      return '已导入 '+cues.length+' 条字幕'
    })
  }
  function listEntry(parent,row,text){
    const b=document.createElement('button'),span=document.createElement('span')
    const time=document.createElement('b'),name=document.createElement('small')
    time.textContent=clock(row.a)+' – '+clock(row.b)
    name.textContent=text
    b.className='cue'+(row.cue.id===selected?' on':'')
    span.append(time,name);b.append(span)
    b.onclick=()=>{
      w.seek(row.a)
      if(parent==='cueList')choose(row.cue.id)
      else player.play(row.b)
    }
    $(parent).appendChild(b)
    return b
  }
  function lists(){
    const cues=eventsOf(w.p)
    $('cueList').replaceChildren();$('soundList').replaceChildren()
    let texts=0,sounds=0
    for(const row of cues){
      const {cue,c}=row
      const label=lines(cue,w.p.mode,target())||cue[originalOf(cue)]
      if(label){texts++;listEntry('cueList',row,label)}
      if(cue.voice){
        sounds++
        const b=listEntry('soundList',row,assets.get(cue.voice)?.name||'配音')
        const del=document.createElement('button')
        del.className='ghost';del.innerHTML=icon('trash');del.title='删除这一段配音';del.setAttribute('aria-label',del.title)
        del.onclick=e=>{
          e.stopPropagation()
          w.change(()=>{
            delete cue.voice;delete cue.va;delete cue.vb
            if(!originalOf(cue))c.events=c.events.filter(q=>q!==cue)
          })
        }
        b.append(del)
      }
    }
    $('cueCount').textContent=texts+' 条';$('soundCount').textContent=sounds+' 段'
    if(!texts)$('cueList').textContent='暂无字幕'
    if(!sounds)$('soundList').textContent='暂无配音'
  }
  function render(){
    $('language').value=$('targetLang').value=target()
    for(const k of ['mode','subColor','subStyle'])$(k).value=w.p[k]
    for(const [id,k] of [['original','volume'],['voices','voices'],['subY','subY'],['subSize','subSize']]){
      $(id).value=w.p[k];$(id).oninput({target:$(id)})
    }
    $('showSubs').checked=w.p.showSubs
    $('removeOriginal').checked=w.p.muted
    $('original').disabled=w.p.muted
    form();lists()
  }
  function chooseVoice(){
    if($('provider').value==='builtin'){
      const voice=$('voiceName')
      const lang=target()==='en'?'en':'zh'
      if(!voice.value.startsWith(lang))voice.value=lang==='en'?'en-slt':'zh-clear'
      hintVoice()
      return
    }
    if($('provider').value!=='local')return
    const match=deviceVoices?.find(v=>v.lang.toLowerCase().split('-')[0]===target())
    if(match)$('voiceName').value=match.name
    hintVoice()
  }
  function hintVoice(){
    const native=$('provider').value==='local'
    $('customVoice').hidden=native||$('voiceName').value!=='custom'
    const lang=deviceVoices?.find(v=>v.name===$('voiceName').value)?.lang
    if($('provider').value==='builtin'){
      $('voiceHint').textContent=['zh','en'].includes(target())?
        '全程离线。普通话由单字发音拼接，英语由本机合成。':'内置音色仅支持中文和英语，其他语言请选择系统或接口音色。'
      return
    }
    $('voiceHint').textContent=native?(loading?'正在读取设备音色…':lang?
      (lang.toLowerCase().split('-')[0]===target()?'设备离线合成，声音将写入影片':'此音色的语言为 '+lang+'，请检查目标语言或安装对应的语音包'):
      '暂未找到设备离线音色，请安装语音包、导入音频或选择语音接口'):
      '生成声音需要语音接口，也可以直接导入本地录音。'
  }
  async function loadVoices(){
    const native=$('provider').value==='local'
    if(native&&!deviceVoices&&!loading){
      loading=true;hintVoice()
      try{deviceVoices=(await localRequest({action:'list'})).voices||[]}
      catch(e){notify(e.message)}
      finally{loading=false}
      if($('provider').value!=='local')return
    }
    const select=$('voiceName'),previous=select.value
    select.replaceChildren()
    const choices=$('provider').value==='builtin'?builtins:native?(deviceVoices||[]).map(v=>[v.name,v.name+' · '+v.lang]):[...voices.map(v=>[v,v[0].toUpperCase()+v.slice(1)]),['custom','自定义音色 ID']]
    for(const [value,text] of choices)select.add(new Option(text,value))
    if(!choices.length&&native){
      $('provider').value='builtin'
      await loadVoices()
      $('voiceHint').textContent='当前设备没有可用的离线系统语音，已选用内置音色。'
      return
    }
    if(!choices.length)select.add(new Option('没有可用音色',''))
    if(choices.some(c=>c[0]===previous))select.value=previous
    else chooseVoice()
    hintVoice()
  }
  $('provider').value='builtin'
  $('provider').options[1].disabled=!hasLocalVoice
  $('provider').onchange=loadVoices
  $('voiceName').onchange=hintVoice
  $('speechRate').oninput=e=>$('speechRateValue').value=e.target.value+'×'
  function voice(){
    const name=$('voiceName').value==='custom'?$('customVoice').value.trim():$('voiceName').value
    if(!name){notify('请先选择音色，或切换到语音接口');return}
    const builtin=$('provider').value==='builtin'
    if(builtin&&!['zh','en'].includes(target())){notify('请选择与目标语言相符的系统或接口音色');return}
    return {name,builtin,native:$('provider').value==='local',speed:+$('speechRate').value}
  }
  function insertAudio(a,pos){
    if(!total()||pos>=total()-.01)throw Error('请先将播放头移到影片内部')
    const end=Math.min(pos+a.duration,total())
    const ok=w.change(()=>{
      assets.set(a.id,a)
      for(const {c,start,end:stop} of layout(w.p).rows){
        if(stop<=pos||start>=end)continue
        const va=c.in+(pos-start)*c.speed
        const vb=va+a.duration*c.speed
        addEvent(w.p,Math.max(pos,start),Math.min(end,stop),{voice:a.id,va,vb})
      }
    },pos)
    if(ok)return end<pos+a.duration-.001?'配音已添加，超出影片的部分已截短':'已加入配音'
  }
  $('voiceFile').onclick=()=>total()&&player.pos<total()-.01?$('soundPick').click():notify('请先将播放头移到影片内部')
  $('soundPick').onchange=e=>{
    const file=e.target.files[0],pos=player.pos;e.target.value=''
    if(file)w.task('正在导入音频',async signal=>{
      const a=await audioAsset(file)
      check(signal)
      return insertAudio(a,pos)
    })
  }
  function stopVoice(){
    if(playingVoice){playingVoice.stop();playingVoice.disconnect();playingVoice=null}
  }
  async function single(preview){
    stopVoice()
    const v=voice()
    if(!v)return
    const text=$('narration').value.trim()||(preview?(target()==='zh'?'你好，欢迎来到这段旅程。':'Welcome to our journey.'):'')
    const pos=player.pos
    if(!text)return notify('请输入旁白文字')
    if(!preview&&(!total()||pos>=total()-.01))return notify('请先将播放头移到影片内部')
    if(preview)context().resume()
    const cfg=config()
    if(!await permission(cfg,{tts:!v.native&&!v.builtin}))return
    await w.task('正在合成配音',async signal=>{
      const a=await speak(text,v,cfg,signal)
      check(signal)
      if(!preview)return insertAudio(a,pos)
      const ctx=context(),src=ctx.createBufferSource()
      src.buffer=a.buffer;src.connect(ctx.destination)
      playingVoice=src
      src.onended=()=>{if(playingVoice===src)playingVoice=null;src.disconnect()}
      src.start()
    })
  }
  $('listen').onclick=()=>single(true)
  $('narrate').onclick=()=>single(false)
  async function batch(kind){
    if(!total())return notify('请先添加视频')
    stopLive()
    const dst=target(),cfg=config(),p=copy(w.p),rows=captions(p)
    const useAsr=kind==='asr'||(kind==='redub'&&!rows.length)
    const dubbing=kind==='dub'||kind==='redub'
    const v=dubbing?voice():null
    if(dubbing&&!v)return
    if(!useAsr&&!rows.length)return notify('请先添加字幕，或选择识别原声')
    const translating=kind==='translate'||kind==='redub'
    if(kind==='dub'&&rows.some(r=>!r.cue[dst]))return notify('部分字幕缺少'+languages[dst]+'文字，请先翻译或切换目标语言')
    if(useAsr&&rows.length&&!await w.ask('重新识别原声？','将替换原有字幕及其关联配音。单独添加的音频会保留，操作可撤销。','重新识别'))return
    if(!await permission(cfg,{asr:useAsr,text:translating&&(useAsr||rows.some(r=>!r.cue[dst])),tts:dubbing&&!v.native&&!v.builtin}))return
    await w.task('正在处理声音和字幕',async(signal,progress)=>{
      const generated=[]
      const stages=[useAsr,translating,dubbing].filter(Boolean).length
      let stage=0
      if(useAsr){
        for(const c of p.clips)c.events=c.events.filter(q=>!originalOf(q))
        const duration=layout(p).total
        for(let t=0;t<duration-.001;t+=15){
          progress('正在识别原声 · '+clock(t),t/duration/stages)
          const items=await transcribe(assets,p,t,Math.min(t+15,duration),$('sourceLang').value,cfg,signal)
          for(const q of items)addEvent(p,q.a,q.b,q.data)
        }
        stage++
      }
      const all=captions(p)
      if(!all.length)throw Error('未识别到语音，请检查原声音轨或导入字幕')
      if(translating){
        const cache=new Map()
        for(const [i,{cue:q}] of all.entries()){
          check(signal)
          progress('正在翻译 '+(i+1)+' / '+all.length,(stage+i/all.length)/stages)
          const from=originalOf(q),key=from+'|'+q[from]
          if(!q[dst]){
            if(!cache.has(key))cache.set(key,await translate(q[from],from,dst,cfg,signal))
            q[dst]=cache.get(key)
          }
        }
        stage++
      }
      if(dubbing){
        const cache=new Map(),cuts=[]
        for(const row of all){
          const prev=cuts[cuts.length-1]
          if(prev&&prev.group&&prev.group===row.cue.group&&Math.abs(prev.end-row.a)<.002&&prev.text===row.cue[dst]){
            prev.rows.push(row);prev.end=row.b
          }else cuts.push({group:row.cue.group,text:row.cue[dst],start:row.a,end:row.b,rows:[row]})
        }
        for(const [i,cut] of cuts.entries()){
          check(signal)
          progress('正在配音 '+(i+1)+' / '+cuts.length,(stage+i/cuts.length)/stages)
          const {text,start,end}=cut
          if(!cache.has(text))cache.set(text,await speak(text,v,cfg,signal))
          const a=fitSpeech(cache.get(text),end-start)
          generated.push(a)
          for(const row of cut.rows){
            const {cue:q,c}=row
            q.voice=a.id;q.va=c.in+(start-row.start)*c.speed
            q.vb=q.va+Math.min(end-start,a.duration)*c.speed
          }
        }
      }
      check(signal)
      w.change(()=>{
        for(const a of generated)assets.set(a.id,a)
        w.p.clips=p.clips;w.p.showSubs=true
        if(kind==='redub'){w.p.muted=true;w.p.mode='target'}
        else if(translating)w.p.mode=all.every(r=>r.cue.zh&&r.cue.en)?'both':'pair'
        else if(kind==='asr'){
          w.p.mode=all.every(r=>r.cue.zh||r.cue.en)?'both':'pair'
        }
        clearSelection()
      },all[0].a)
      return '已处理 '+all.length+' 条字幕'+(kind==='redub'?'，已切换到译制配音':'')
    })
  }
  $('autoSub').onclick=()=>batch('asr')
  $('translate').onclick=()=>batch('translate')
  $('redub').onclick=()=>batch('redub')
  $('dubSubs').onclick=()=>batch('dub')
  function stopLive(){
    stopVoice()
    if(!liveJob)return
    liveJob.abort();liveJob=null
    $('liveSource').disabled=false
    $('stopLive').hidden=$('liveBadge').hidden=true
    $('live').lastElementChild.textContent='开启实时字幕翻译'
    $('liveStatus').textContent='已停止，生成的字幕保留在时间线中。'
    w.rail.build();lists();player.show()
  }
  async function startLive(){
    if(liveJob){stopLive();return}
    if(!total())return notify('请先添加视频')
    const cfg=config(),dst=target(),p=w.p,duration=total()
    const start=player.pos>=duration-.01?0:player.pos
    const rows=captions(p).filter(r=>r.b>start)
    const source=$('liveSource').value,lang=$('sourceLang').value
    if(source==='captions'&&!rows.length)return notify('播放头之后没有字幕，请先添加字幕或改用原声识别')
    // Build non-overlapping intervals from the original cue boundaries. Never
    // send covered speech again, even when resuming a partly translated film.
    const fill=source==='fill'||(source==='auto'&&rows.every(r=>r.cue.stream))
    const tasks=[]
    let cursor=start
    for(const row of rows){
      if(fill&&row.a-cursor>=.2)tasks.push({a:cursor,b:row.a})
      tasks.push(row)
      cursor=Math.max(cursor,row.b)
    }
    if(fill&&duration-cursor>=(rows.length?.2:.01))tasks.push({a:cursor,b:duration})
    const raw=tasks.some(t=>!t.cue)
    if(!await permission(cfg,{asr:raw,text:raw||rows.some(r=>!r.cue[dst])}))return
    const run=liveJob=new AbortController(),signal=run.signal
    $('liveSource').disabled=true
    let changed=false
    function commit(){
      check(signal)
      if(changed)return
      changed=true
      w.remember()
      p.mode='pair';p.showSubs=true
      $('mode').value=p.mode;$('showSubs').checked=true
      w.prune()
    }
    $('stopLive').hidden=$('liveBadge').hidden=false
    $('live').lastElementChild.textContent='停止实时字幕翻译'
    w.prune()
    player.seek(start)
    let started=false,done=0
    async function waitUntil(t){
      while(started&&t-player.pos>4){
        check(signal)
        if(!player.playing&&player.pos>=duration-.01)return
        await delay(130)
      }
      check(signal)
    }
    const cache=new Map()
    async function translateOne(q){
      const from=originalOf(q),key=from+'|'+q[from]
      if(!q[dst]&&!cache.has(key))cache.set(key,await translate(q[from],from,dst,cfg,signal))
      commit()
      if(!q[dst])q[dst]=cache.get(key)
      done++
    }
    function updated(){
      check(signal)
      w.rail.build();lists()
      $('liveStatus').textContent='播放中 · 已翻译 '+done+' 条。可暂停播放或停止翻译。'
      if(!started){started=true;player.play()}
    }
    try{
      $('liveStatus').textContent='正在准备第一段译文…'
      for(const row of tasks){
        if(row.cue){
          await waitUntil(row.a)
          await translateOne(row.cue)
          updated()
        }else for(let pos=row.a;pos<row.b-.009;pos+=3){
          await waitUntil(pos)
          const items=await transcribe(assets,p,pos,Math.min(pos+3,row.b),lang,cfg,signal)
          for(const item of items){
            await translateOne(item.data)
            check(signal)
            addEvent(p,item.a,item.b,{...item.data,stream:true})
          }
          updated()
        }
      }
      check(signal)
      stopLive()
      $('liveStatus').textContent=done?'实时翻译完成，已保留 '+done+' 条字幕。':'未识别到可翻译的语音。'
    }catch(e){
      if(!signal.aborted){stopLive();notify(e.message)}
    }finally{if(liveJob===run)stopLive()}
  }
  $('live').onclick=startLive
  $('stopLive').onclick=stopLive
  function tab(id){
    if(id==='voice')loadVoices()
    if(id==='subs')cursor()
  }
  return {render,choose,cursor,tab,clearSelection,stopLive,config,permission,setDialog}
}
