import {Input,BlobSource,ALL_FORMATS,CanvasSink,AudioBufferSink} from 'mediabunny'
import {layout,at,sourceTime,uid,clamp,clip} from './timeline.js'
import {paint} from './paint.js'

export const SR=48000
export function check(signal){
  if(signal?.aborted)throw new DOMException('操作已取消','AbortError')
}
export const delay=t=>new Promise(resolve=>setTimeout(resolve,t))
export function canvas(w,h){
  const el=document.createElement('canvas')
  el.width=w;el.height=h;return el
}
let ctx
export function context(){
  if(!ctx)ctx=new AudioContext({sampleRate:SR})
  return ctx
}
function waitEvent(el,name){
  return new Promise((ok,bad)=>{
    const cancel=()=>{clearTimeout(timer);el.removeEventListener(name,done);el.removeEventListener('error',fail)}
    const done=()=>{cancel();ok()}
    const fail=()=>{cancel();bad(Error('媒体解码失败，请尝试 MP4 (H.264) 或 WebM'))}
    const timer=setTimeout(fail,15000)
    el.addEventListener(name,done);el.addEventListener('error',fail)
  })
}
async function seek(el,t){
  t=clamp(t,0,Math.max(0,el.duration-.002))
  if(Math.abs(el.currentTime-t)>.0001||el.readyState<2||el.seeking){
    const ready=waitEvent(el,'seeked')
    el.currentTime=t
    await ready
  }
  return el
}
export function release(a){
  if(a?.el){a.el.pause();a.el.removeAttribute('src');a.el.load()}
  if(a?.url)URL.revokeObjectURL(a.url)
  a?.bitmap?.close?.()
  a?.input?.dispose()
}
export async function audioAsset(file,name=file.name){
  let buffer
  try{buffer=await context().decodeAudioData(await file.arrayBuffer())}
  catch{throw Error('配音解码失败，请使用 WAV、MP3 或设备支持的音频格式')}
  return {id:uid(),file,name,buffer,duration:buffer.duration,kind:'audio'}
}
async function openVideo(a) {
  let sound,video
  try{
    a.input=new Input({source:new BlobSource(a.file),formats:ALL_FORMATS})
    video=await a.input.getPrimaryVideoTrack()
    sound=await a.input.getPrimaryAudioTrack()
    if(video){
      a.zero=Math.max(0,await video.getFirstTimestamp())
      a.duration=await video.computeDuration()-a.zero
      a.width=await video.getDisplayWidth()
      a.height=await video.getDisplayHeight()
      if(await video.canDecode()){
        a.sink=new CanvasSink(video,{poolSize:3})
        const first=await a.sink.getCanvas(a.zero+.00001)
        if(!first)a.sink=null
      }
    }
  }catch{a.sink=null}
  if(!a.sink||!Number.isFinite(a.duration)||a.duration<=0){
    a.sink=null
    const v=a.el=document.createElement('video')
    v.preload='auto';v.muted=true;v.playsInline=true
    const ready=waitEvent(v,'loadeddata')
    v.src=a.url=URL.createObjectURL(a.file)
    await ready
    a.width=v.videoWidth;a.height=v.videoHeight;a.duration=v.duration
    if(!Number.isFinite(a.duration)||a.duration<=0||!a.width)throw Error('无法读取视频时长或画面')
  }
  a.zero=a.zero||0
  if(sound&&await sound.canDecode().catch(()=>false)){
    a.audio=new AudioBufferSink(sound)
    try{await a.audio.getBuffer(Math.max(0,await sound.getFirstTimestamp())+.001)}
    catch{a.audio=null}
  }
  if(!a.audio&&(sound||!video)){
    try{
      if(a.file.size>300*1024*1024)throw Error()
      a.buffer=await context().decodeAudioData(await a.file.arrayBuffer())
    }catch{a.silentWarning=true}
  }
}
export async function importAsset(file,signal){
  check(signal)
  const a={id:uid(),file,name:file.name}
  try{
    if(/^image\//.test(file.type)||/\.(png|jpeg|jpg|webp|avif|bmp)$/i.test(a.name)){
      a.kind='image';a.bitmap=await createImageBitmap(file)
      a.width=a.bitmap.width;a.height=a.bitmap.height;a.duration=3
    }else{
      a.kind='video';await openVideo(a)
    }
    check(signal)
    if(!a.width||!a.height||!Number.isFinite(a.duration)||a.duration<.01)throw Error('素材没有可用画面')
    const c=clip(a.kind,a.id,a.duration)
    if(a.kind==='image')c.design='photo'
    a.thumb=await thumbnail(a,c)
    return a
  }catch(e){release(a);throw e}
}
export async function frame(a,t){
  if(!a)return null
  if(a.kind==='image')return a.bitmap
  if(a.el)return await seek(a.el,t)
  const item=await a.sink.getCanvas(Math.max(0,a.zero+Math.min(t,a.duration-.0001))+1e-7)
  if(!item)throw Error('无法读取这一帧，请检查视频编码或剪辑时间')
  return item.canvas
}
export async function thumbnail(a,c){
  const thumb=canvas(256,144)
  paint(thumb,{fit:'cover'},c,0,await frame(a,c.in),true)
  return thumb.toDataURL('image/jpeg',.84)
}

// Walk monotone source timestamps as one decode operation per cut, even for
// repeated frames and slow motion. Do not round each edit to a whole frame.
export async function *frames(assets,p,start,end,fps,signal) {
  const l=layout(p)
  const count=Math.max(1,Math.ceil((end-start)*fps-1e-6))
  let i=0
  while(i<count){
    check(signal)
    const row=at(l,start+i/fps),c=row.c,a=assets.get(c.source)
    const until=Math.min(count,Math.max(i+1,Math.ceil((row.end-start)*fps-1e-6)))
    const time=j=>Math.min(c.out-.000001,sourceTime(c,Math.max(0,start+j/fps-row.start)))
    let it
    if(a?.sink){
      function *timestamps(first){for(let j=first;j<until;j++)yield a.zero+time(j)+1e-7}
      it=a.sink.canvasesAtTimestamps(timestamps(i))
    }
    try{
      for(;i<until;i++){
        check(signal)
        const img=it?(await it.next()).value?.canvas:await frame(a,time(i))
        if(!img&&c.kind==='video')throw Error('片段画面解码失败，请换用设备支持的视频')
        yield {img,c,dt:start+i/fps-row.start,ts:i/fps,duration:Math.min(1/fps,end-start-i/fps),i,count}
      }
    }finally{if(it)await it.return()}
  }
}

// Render only the requested section. Video audio is decoded in short windows
// so importing a long movie does not allocate an hour-long PCM array.
function addBuffer(target,source,start,stop,speed,gain,from,to){
  if(!source.length||start>=target.duration||stop<=0||!gain)return
  const first=Math.max(0,Math.ceil(start*target.sampleRate-1e-6),Math.ceil(from*target.sampleRate-1e-6))
  const last=Math.min(target.length,Math.ceil(stop*target.sampleRate-1e-6),Math.ceil(to*target.sampleRate-1e-6))
  const step=source.sampleRate*speed/target.sampleRate
  for(let k=0;k<target.numberOfChannels;k++){
    const dst=target.getChannelData(k)
    const src=source.getChannelData(Math.min(k,source.numberOfChannels-1))
    let pos=Math.max(0,(first-start*target.sampleRate)*step)
    for(let j=first;j<last;j++,pos+=step){
      const i=Math.min(pos|0,src.length-1),s=src[i]
      dst[j]+=(s+((src[i+1]??s)-s)*(pos-i))*gain
    }
  }
}
async function original(target,a,from,to,offset,speed,gain,signal) {
  const stop=offset+(to-from)/speed
  if(a.buffer){
    const base=offset-from/speed
    addBuffer(target,a.buffer,base,base+a.buffer.duration/speed,speed,gain,offset,stop)
  }else if(a.audio){
    const first=from+a.zero
    for await(const part of a.audio.buffers(Math.max(0,first-.1),to+a.zero)){
      check(signal)
      const base=offset+(part.timestamp-first)/speed
      addBuffer(target,part.buffer,base,base+part.buffer.duration/speed,speed,gain,offset,stop)
    }
  }
}
export function hasSound(assets,p,start=0,end=Infinity) {
  return layout(p).rows.some(({c,start:s,end:e})=>{
    if(e<=start||s>=end)return false
    const a=assets.get(c.source)
    return !!((!p.muted&&p.volume&&c.volume&&(a?.audio||a?.buffer))||
      p.voices&&c.events.some(q=>q.voice&&q.b>c.in&&q.a<c.out))
  })
}
export async function mix(assets,p,t0,t1,signal,raw=false,rate=SR){
  const samples=Math.max(1,Math.round(t1*rate)-Math.round(t0*rate))
  const out=new AudioBuffer({numberOfChannels:raw?1:2,length:samples,sampleRate:rate})
  for(const {c,start,end} of layout(p).rows){
    check(signal)
    const a=assets.get(c.source)
    const s=Math.max(start,t0),e=Math.min(end,t1)
    if(e<=s)continue
    if(a&&(raw||(!p.muted&&c.volume&&p.volume))&&c.kind==='video'){
      await original(out,a,sourceTime(c,s-start),sourceTime(c,e-start),s-t0,c.speed,raw?1:c.volume*p.volume,signal)
    }
    if(raw)continue
    for(const q of c.events){
      const voice=assets.get(q.voice)?.buffer
      if(!voice||q.b<c.in||q.a>=c.out)continue
      const base=start+(q.va-c.in)/c.speed-t0
      const speed=voice.duration/(q.vb-q.va)*c.speed
      const left=Math.max(s,start+(q.a-c.in)/c.speed)
      const right=Math.min(e,start+(q.b-c.in)/c.speed)
      addBuffer(out,voice,base,base+voice.duration/speed,speed,p.voices*(q.gain??1),left-t0,right-t0)
    }
  }
  for(let k=0;k<out.numberOfChannels;k++){
    const data=out.getChannelData(k)
    for(let j=0;j<data.length;j++)data[j]=clamp(data[j],-1,1)
  }
  return out
}
export function wave(buffer){
  const ch=buffer.numberOfChannels,n=buffer.length*ch*2,r=buffer.sampleRate
  const binary=new ArrayBuffer(44+n),v=new DataView(binary)
  const text=(i,s)=>{for(const z of s)v.setUint8(i++,z.charCodeAt(0))}
  const u32=(i,m)=>v.setUint32(i,m,true),u16=(i,m)=>v.setUint16(i,m,true)
  text(0,'RIFF');u32(4,n+36);text(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,ch)
  u32(24,r);u32(28,r*ch*2);u16(32,2*ch);u16(34,16);text(36,'data');u32(40,n)
  for(let k=0;k<ch;k++){
    const a=buffer.getChannelData(k)
    for(let i=0;i<buffer.length;i++)v.setInt16(44+(i*ch+k)*2,Math.round(clamp(a[i],-1,1)*32767),true)
  }
  return new Blob([binary],{type:'audio/wav'})
}
