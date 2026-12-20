import {pinyin} from 'pinyin-pro'
import {check,context,delay,wave} from './media.js'
import {uid,clamp} from './timeline.js'

export const builtins=[
  ['zh-clear','普通话 · 清朗'],['zh-deep','普通话 · 低沉'],['zh-light','普通话 · 轻快'],
  ['en-slt','英语 · 柔和'],['en-rms','英语 · 浑厚']
]
let mandarin,english
const cache=new Map()
async function asset(id){
  const data=document.getElementById(id).textContent
  const parts=[]
  for(let i=0;i<data.length;i+=65536){
    const chunk=atob(data.slice(i,i+65536)),bytes=new Uint8Array(chunk.length)
    for(let j=0;j<bytes.length;j++)bytes[j]=chunk.charCodeAt(j)
    parts.push(bytes)
  }
  return new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
async function syllable(name){
  if(!mandarin){
    const bytes=await asset('orbit-zh')
    const size=new DataView(bytes).getUint32(0,true)
    mandarin={index:JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,size))),data:bytes.slice(size+4)}
  }
  const base=name.replace(/\d$/,'')
  const key=[name,base+'5',base+'1',base+'4',base+'2',base+'3'].find(k=>mandarin.index[k])
  if(!key)return null
  if(cache.has(key))return cache.get(key)
  const [start,len]=mandarin.index[key]
  const sound=await context().decodeAudioData(mandarin.data.slice(start,start+len))
  const samples=trim(sound.getChannelData(0),sound.sampleRate,.012)
  if(cache.size>=160)cache.delete(cache.keys().next().value)
  cache.set(key,samples)
  return samples
}
const RATE=24000
function resample(x,sampleRate,pitch=1){
  const step=sampleRate*pitch/RATE
  const out=new Float32Array(Math.max(1,Math.floor(x.length/step)))
  for(let i=0;i<out.length;i++){
    const at=i*step,k=at|0
    out[i]=x[k]+((x[k+1]??x[k])-x[k])*(at-k)
  }
  return out
}
function trim(a,rate,margin){
  let start=0,end=a.length
  while(start<end&&Math.abs(a[start])<.015)start++
  while(end>start&&Math.abs(a[end-1])<.015)end--
  const pad=Math.floor(rate*margin)
  return resample(a.subarray(Math.max(0,start-pad),Math.min(a.length,end+pad)),rate)
}
// Time-scale by overlapping short, phase-aligned segments. The playback
// speed can be adjusted independently of a voice's formant/pitch preset.
export function stretch(x,n,sampleRate=RATE){
  const hop=Math.max(16,Math.round(sampleRate*.013))
  if(n<hop*2||x.length<hop*2||n===x.length)return x.slice()
  const out=new Float32Array(n)
  out.set(x.subarray(0,2*hop))
  const search=Math.round(hop*.8)
  for(let pos=hop;pos<n-hop;pos+=hop){
    const target=Math.round((x.length-2*hop)*pos/Math.max(1,n-2*hop))
    let best=clamp(target,0,x.length-hop*2),score=-Infinity
    const low=Math.max(0,target-search),high=Math.min(x.length-2*hop,target+search)
    for(let j=low;j<=high;j+=3){
      let cross=0,power=.00001
      for(let t=0;t<hop;t+=5){
        const v=x[j+t];cross+=out[pos+t]*v;power+=v*v
      }
      const fit=cross/Math.sqrt(power)-Math.abs(target-j)*1e-5
      if(fit>score){score=fit;best=j}
    }
    for(let t=0;t<hop;t++){
      const amount=t/hop
      out[pos+t]+=amount*(x[best+t]-out[pos+t])
    }
    out.set(x.subarray(best+hop,best+Math.min(2*hop,n-pos)),pos+hop)
  }
  return out
}
export function fitSpeech(a,seconds){
  // Do not raise the pitch just to fit a long line into its subtitle slot.
  if(a.duration<=seconds+.01||seconds<.055)return a
  const {sampleRate,numberOfChannels}=a.buffer
  const n=Math.max(1,Math.round(seconds*sampleRate))
  const buffer=new AudioBuffer({sampleRate,numberOfChannels,length:n})
  for(let k=0;k<numberOfChannels;k++){
    const pcm=stretch(a.buffer.getChannelData(k),n,sampleRate)
    buffer.copyToChannel(pcm,0)
  }
  return {id:uid(),kind:'audio',name:a.name,buffer,duration:buffer.duration,file:wave(buffer)}
}
function pause(s){return new Float32Array(Math.round(s*RATE))}
function chineseNumbers(s){
  const digits='零一二三四五六七八九'
  return s.replace(/\d+/g,raw=>{
    if(raw.length>4||raw[0]==='0')return Array.from(raw,t=>digits[+t]).join('')
    return Array.from(raw,(t,i)=>{
      const n=raw.length-1-i
      if(t==='0')return raw[i-1]!=='0'&&+raw.slice(i+1)?'零':''
      return (n===1&&!i&&t==='1'?'':digits[+t])+' 十百千'[n].trim()
    }).join('')
  })
}
async function loadEnglish(){
  if(english)return english
  const wasm=await asset('orbit-en')
  const api={proc_exit:()=>{throw Error('离线英语音色无法处理这段文字')},fd_write:()=>8,
    fd_close:()=>8,fd_seek:()=>8,fd_read:()=>8,fd_fdstat_get:()=>8,fd_prestat_get:()=>8,
    fd_prestat_dir_name:()=>8,path_open:()=>8,clock_time_get:()=>0,random_get:()=>8}
  const {instance}=await WebAssembly.instantiate(wasm,{wasi_snapshot_preview1:api})
  english=instance.exports
  english._initialize?.()
  return english
}
async function englishSpeech(text,id,speed){
  const e=await loadEnglish()
  const b=new TextEncoder().encode(text+'\0')
  if(b.length>8192)throw Error('请缩短英文段落')
  new Uint8Array(e.memory.buffer,e.orbit_input(),b.length).set(b)
  try{
    const n=e.orbit_say(id,speed)
    if(!n)throw Error()
    const shorts=new Int16Array(e.memory.buffer,e.orbit_samples(),n)
    const pcm=Float32Array.from(shorts,x=>x/32768)
    const out=trim(pcm,e.orbit_rate(),.06)
    let peak=.001
    for(const x of out)peak=Math.max(peak,Math.abs(x))
    for(let i=0;i<out.length;i++)out[i]*=Math.min(2,.92/peak)
    return out
  }catch{
    english=null
    throw Error('英语合成失败，请缩短文字或检查输入内容')
  }
}
export async function localSpeech(text,v,signal){
  const zh=v.name.startsWith('zh-'),male=v.name==='zh-deep'||v.name==='en-rms'
  const pitch=male?.852:v.name==='zh-light'?1.12:1
  const input=zh?chineseNumbers(text):text
  const phrases=pinyin(input,{toneType:'num',type:'array',nonZh:'consecutive',v:true,neutralToneWith5:true})
  const chunks=[]
  let spoken=0,index=0
  for(const phrase of phrases){
    check(signal)
    if(++index%10===0)await delay(0)
    const s=phrase.trim()
    if(!s)continue
    if(/^[a-z]+[0-5]$/.test(s)){
      const samples=await syllable(s.replace(/0$/,'5'))
      if(samples){
        const tuned=pitch===1?samples:resample(samples,RATE,pitch)
        // Ease word endings and lightly shorten unstressed particles.
        const soft=/[05]$/.test(s)
        const boundary=/[，。？！,.;?!\n]/.test(phrases[index]||'')
        const duration=clamp(samples.length*.493,RATE*.16,RATE*.311)
        const n=Math.round(duration*(soft?.73:boundary?1.06:1)/v.speed)
        const part=stretch(tuned,n)
        for(let i=0;i<84;i++){
          part[i]*=i/84;part[part.length-1-i]*=i/84
        }
        const previous=chunks[chunks.length-1]
        if(previous?.length>600&&previous[previous.length-2]!==0){
          // Blend the quiet edges of consecutive syllables, keeping consonants.
          const fade=Math.min(330,Math.floor(n*.09))
          for(let i=0;i<fade;i++){
            const at=previous.length-fade+i
            previous[at]=previous[at]*(1-i/fade)+part[i]*(i/fade)
          }
          chunks.push(part.subarray(fade))
        }else chunks.push(part)
        spoken++;continue
      }
    }
    if(/[a-zA-Z0-9]/.test(s)){
      const plain=s.replace(/[^\x20-\x7e]/g,' ').trim()
      for(const sentence of plain.match(/.{1,180}(?:\s|$)|.{1,180}/g)||[]){
        check(signal)
        chunks.push(await englishSpeech(sentence,male?1:0,v.speed))
        spoken++;await delay(0)
      }
    }
    if(/[.!?。！？…\n]/.test(phrase))chunks.push(pause(.24/v.speed))
    else if(/[,;，、：；]/.test(phrase))chunks.push(pause(.12/v.speed))
  }
  check(signal)
  if(!spoken)throw Error('内置音色支持中文和英文，请检查文字或选择其他语音服务')
  const pcm=new AudioBuffer({sampleRate:RATE,numberOfChannels:1,length:chunks.reduce((n,x)=>n+x.length,0)})
  let off=0
  for(const part of chunks){pcm.copyToChannel(part,0,off);off+=part.length}
  const label=builtins.find(row=>row[0]===v.name)?.[1]||'内置配音'
  return {id:uid(),file:wave(pcm),name:label+' · '+text.slice(0,14),duration:pcm.duration,buffer:pcm,kind:'audio'}
}
