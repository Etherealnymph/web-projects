import {EncodedPacket,EncodedVideoPacketSource,Output,BufferTarget,CanvasSource,AudioBufferSource,Mp4OutputFormat,MovOutputFormat,
  WebMOutputFormat,MkvOutputFormat,Mp3OutputFormat,WavOutputFormat,canEncodeVideo,canEncodeAudio} from 'mediabunny'
import {registerAacEncoder} from '@mediabunny/aac-encoder'
import {registerMp3Encoder} from '@mediabunny/mp3-encoder'
import {Zip,ZipPassThrough} from 'fflate'
import {check,delay,canvas,frames,SR,mix,hasSound} from './media.js'
import {paint} from './paint.js'
import {ranges,clamp,safeName} from './timeline.js'

const formats={
  mp4:[Mp4OutputFormat,'video/mp4','aac',['avc']],
  mov:[MovOutputFormat,'video/quicktime','aac',['avc']],
  webm:[WebMOutputFormat,'video/webm','opus',['vp9','vp8']],
  mkv:[MkvOutputFormat,'video/x-matroska','opus',['avc','vp9','vp8']],
  mp3:[Mp3OutputFormat,'audio/mpeg','mp3'],
  wav:[WavOutputFormat,'audio/wav','pcm-s16']
}
const opts={numberOfChannels:2,sampleRate:SR,bitrate:128000}
let addedAac=false,addedMp3=false
export function plan(p,assets,config,pos){
  const {fmt,fps,scope,interval,mode,quality,size,kbps}=config
  const [type,mime,audioCode,videoList]=formats[fmt]
  const groups=ranges(p,scope,pos,interval)
  const secs=groups.reduce((n,r)=>n+r.end-r.start,0)
  const audio=hasSound(assets,p,groups[0].start,groups.at(-1).end)
  const abps=audio?(fmt==='wav'?SR*32:opts.bitrate):0
  let bps=Math.round(p.width*p.height*fps*[.044,.097,.193][quality])
  if(mode==='rate')bps=kbps*1000
  if(mode==='size')bps=Math.floor(size*8000000*.965/secs-abps)
  const bitrate=videoList?clamp(bps,64000,80000000):0
  return {type,mime,audioCode,videoList,groups,secs,audio,abps,bitrate,
    small:videoList&&mode==='size'&&bps<64000,
    estimated:(bitrate+abps)*secs*1.023/8000000,fmt,fps}
}
async function codecs(p,plan){
  const {audio,audioCode,videoList,bitrate,fps,fmt}=plan
  let ac=audio?audioCode:null,vc
  if(!audio&&!videoList)throw Error('没有音轨。请恢复原声或先添加配音')
  if(ac==='aac'&&!addedAac&&!(await canEncodeAudio(ac,opts))){registerAacEncoder();addedAac=true}
  if(ac==='mp3'&&!addedMp3){registerMp3Encoder();addedMp3=true}
  if(ac&&!(await canEncodeAudio(ac,opts))){
    if(fmt==='mkv')ac='pcm-s16'
    else throw Error('当前设备不支持此音频编码，请选择其他格式或关闭音轨')
  }
  if(videoList){
    for(const candidate of videoList)if(await canEncodeVideo(candidate,{width:p.width,height:p.height,bitrate,frameRate:fps})){
      vc=candidate;break
    }
    if(!vc&&window.OrbitAndroid?.avcStart&&videoList.includes('avc'))vc='android'
    if(!vc)throw Error('设备不支持当前格式或尺寸。请尝试 WebM、较低分辨率，或使用新版 Chrome / Edge')
  }
  return {ac,vc}
}
// Some WebViews expose VP9 but no AVC encoder. Feed Android's MediaCodec
// packets back to the same muxer, preserving the shared audio/edit clock.
function nativeH264(canvas,bitrate,fps,end){
  const bridge=window.OrbitAndroid
  const source=new EncodedVideoPacketSource('avc')
  let count=0,queued=0
  const metadata={decoderConfig:{codec:'avc1.42001f',codedWidth:canvas.width,codedHeight:canvas.height}}
  async function push(data,ts){
    const result=bridge.avcFrame(data,Math.round(ts*1e6))
    if(!result)throw Error('系统视频编码失败，请降低尺寸或选择 WebM')
    for(const frame of JSON.parse(result)){
      const bytes=Uint8Array.from(atob(frame.data),c=>c.charCodeAt(0))
      const t=frame.ts/1e6
      const packet=new EncodedPacket(bytes,frame.key?'key':'delta',t,Math.max(.000001,Math.min(1/fps,end-t)))
      await source.add(packet,count++?undefined:metadata)
    }
  }
  return {source,
    start(){
      if(!bridge.avcStart(canvas.width,canvas.height,fps,bitrate))throw Error('系统无法启动 H.264 编码，请降低尺寸或选择 WebM')
    },
    async add(ts){
      const frame=canvas.toDataURL('image/jpeg',.96)
      if(!frame.startsWith('data:image/jpeg;base64,'))throw Error('画面尺寸过大，请降低分辨率')
      await push(frame.slice(frame.indexOf(',')+1),ts)
      queued++
    },
    async finish(){
      await push('',end)
      if(!count||count!==queued)throw Error('设备未返回全部视频帧，请降低分辨率或选择 WebM')
    },
    close(){bridge.avcEnd()}
  }
}
async function one(assets,p,plan,codecs,range,signal,progress){
  const {start,end}=range,{fps,type,mime,bitrate}=plan
  const {ac,vc}=codecs
  const duration=end-start
  const target=new BufferTarget()
  const output=new Output({format:new type(),target})
  const c=vc?canvas(p.width,p.height):null
  const native=vc==='android'?nativeH264(c,bitrate,fps,duration):null
  const video=native||(vc?new CanvasSource(c,{codec:vc,bitrate,keyFrameInterval:2}):null)
  const audio=ac?new AudioBufferSource({codec:ac,bitrate:opts.bitrate}):null
  if(video)output.addVideoTrack(native?native.source:video,{frameRate:fps})
  if(audio)output.addAudioTrack(audio)
  let next=start,last=0
  const report=async value=>{
    if(performance.now()-last>100){progress(value);last=performance.now();await delay(0)}
    check(signal)
  }
  async function sound(until){
    while(audio&&next<end-1e-7&&next<until-1e-7){
      check(signal)
      const stop=Math.min(end,next+1.5)
      const buf=await mix(assets,p,next,stop,signal)
      await audio.add(buf)
      next=stop
      if(!video)await report(next-start)
    }
  }
  try{
    native?.start()
    await output.start()
    if(video)for await(const f of frames(assets,p,start,end,fps,signal)){
      paint(c,p,f.c,f.dt,f.img)
      await video.add(f.ts,f.duration)
      await sound(start+f.ts+f.duration)
      await report(f.ts+f.duration)
    }
    if(native)await native.finish()
    await sound(end)
    check(signal)
    await output.finalize()
    check(signal)
    progress(duration)
    return new Blob([target.buffer],{type:mime})
  }catch(e){
    if(output.state==='started')await output.cancel().catch(()=>{})
    throw e
  }finally{native?.close();if(c)c.width=c.height=1}
}
export async function exportFilm(p,assets,config,pos,signal,progress) {
  const spec=plan(p,assets,config,pos)
  if(spec.small)throw Error('目标容量不足，请调大目标 MB、缩短时长或关闭音轨')
  if(spec.estimated>255&&window.OrbitAndroid)throw Error('本次预计超过 Android 256 MiB 保存上限，请降低码率或分次导出')
  const {groups,fmt}=spec
  const chosen=await codecs(p,spec)
  const stem=safeName(p.name),batch=['interval','clips'].includes(config.scope)
  let written=0,total=0
  const chunks=[]
  const zip=batch?new Zip((e,data)=>{if(e)throw e;chunks.push(data);total+=data.byteLength}):null
  try{
    for(let i=0;i<groups.length;i++){
      const range=groups[i]
      const msg=batch?'正在导出 '+(i+1)+' / '+groups.length:'正在导出 '+fmt.toUpperCase()
      const file=await one(assets,p,spec,chosen,range,signal,s=>progress(msg,(written+s)/spec.secs))
      check(signal)
      if(!batch)return {file,name:stem+'.'+fmt}
      const entry=new ZipPassThrough(stem+'-'+String(i+1).padStart(3,'0')+'.'+fmt)
      zip.add(entry)
      for(let off=0;off<file.size;off+=1048576){
        check(signal)
        entry.push(new Uint8Array(await file.slice(off,off+1048576).arrayBuffer()),off+1048576>=file.size)
      }
      if(window.OrbitAndroid&&total>256*1024**2)throw Error('分段文件合计超过 256 MiB，请降低码率或分次导出')
      written+=range.end-range.start
    }
    zip.end()
    return {name:stem+'-分段.zip',file:new Blob(chunks,{type:'application/zip'})}
  }finally{zip?.terminate()}
}
