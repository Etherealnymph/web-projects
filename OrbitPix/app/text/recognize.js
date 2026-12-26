import {gunzipSync} from 'fflate'
function extract(id){
  const data=document.getElementById('text-'+id)
  if(!data)throw Error('安装包缺少本地识别模型，请检查版本')
  const raw=atob(data.textContent)
  const compressed=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)compressed[i]=raw.charCodeAt(i)
  return gunzipSync(compressed)
}
const cancel=()=>new DOMException('已停止识别','AbortError')
export function recognition(signal,progress){
  const script=document.getElementById('text-worker').textContent
  const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
  const worker=new Worker(url)
  URL.revokeObjectURL(url)
  let pending,closed=false
  worker.onmessage=event=>{
    const m=event.data
    if(!pending)return
    if('step' in m){progress(m.step);return}
    clearTimeout(pending.timer)
    if(m.error)pending.reject(Error(m.error))
    else pending.resolve(m)
    pending=null
  }
  function close(e=cancel()){
    if(closed)return
    closed=true
    signal.removeEventListener('abort',abort)
    worker.terminate()
    if(pending){clearTimeout(pending.timer);pending.reject(e);pending=null}
  }
  function abort(){close()}
  worker.onerror=e=>{e.preventDefault();close(Error('无法启动本地文字识别，请检查 WebView 版本或可用内存'))}
  signal.addEventListener('abort',abort,{once:true})
  function request(obj,move){
    if(signal.aborted||closed)throw cancel()
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>close(Error('本次文字识别耗时过长，请裁剪小一些再试')),105000)
      pending={resolve,reject,timer};worker.postMessage(obj,move)
    })
  }
  return {
    async prepare(language){
      const lang=language.split('+')
      const wasm=extract('wasm'),models=Object.fromEntries(lang.map(k=>[k,extract(k)]))
      await request({op:'prepare',wasm,models,language},[wasm.buffer,...Object.values(models).map(a=>a.buffer)])
    },
    async read(page,layout){
      return request({op:'read',...page,layout},[page.gray.buffer])
    },close
  }
}
export const clean=text=>(text||'').normalize('NFC')
  .replace(/[\u0000-\u0009\u000b-\u001f]/g,' ')
  .split('\n').map(s=>s.trim().replace(/(\p{Script=Han}|[，。！？；、（《「『]) +(?=\p{Script=Han}|[，。！？；、）》」』])/gu,'$1')
  .replace(/(\p{Script=Han}) +(?=\p{Script=Han})/gu,'$1').replace(/ {3,}/g,' '))
  .join('\n').replace(/\n{3,}/g,'\n\n').trim()
const same=(line)=>line.normalize('NFKC').toLowerCase().replace(/\s/g,'')
export function fold(rows,row){
  const prev=rows.at(-1)
  if(prev&&Math.abs(prev.b-row.a)<.03&&same(prev.text)===same(row.text)){
    prev.b=row.b
    if(prev.confidence<row.confidence){prev.confidence=row.confidence;prev.text=row.text}
  }else rows.push(row)
}
// Pixels are reduced to a luminance buffer in the main thread. Each buffer
// is transferred, not copied, to a single recognition worker for the batch.
// Estimate line height from horizontal contrast changes. Upscaling already
// legible glyphs often makes Chinese character recognition worse.
function lineScale(source,x,y,sw,sh,fallback){
  const c=document.createElement('canvas')
  c.width=Math.min(780,Math.ceil(sw));c.height=Math.min(940,Math.ceil(sh))
  const g=c.getContext('2d',{willReadFrequently:true})
  g.drawImage(source,x*source.width,y*source.height,sw,sh,0,0,c.width,c.height)
  const rgba=g.getImageData(0,0,c.width,c.height).data
  const bands=[]
  let start=-1,dry=0
  for(let y=0;y<c.height+3;y++){
    let jumps=0
    if(y<c.height)for(let j=y*c.width+1,n=j+c.width-1;j<n;j++){
      if(Math.abs(rgba[j*4+1]-rgba[j*4-3])>37)jumps++
    }
    if(jumps>=Math.max(3,c.width*.005)){
      if(start<0)start=y
      dry=0
    }else if(start>=0&&++dry===3){
      const h=(y-start-2)*sh/c.height
      if(h>5&&h<260)bands.push(h)
      start=-1;dry=0
    }
  }
  if(!bands.length)return fallback
  const h=bands.sort((a,b)=>a-b)[bands.length>>1]
  if(h>=29&&h<=80)return 1
  return Math.min(3,Math.max(.5,44/h))
}
export function prepare(source,region,contrast,film=false){
  const [x,y,r,b]=region
  const sw=(r-x)*source.width,sh=(b-y)*source.height
  if(sw<4||sh<4)throw Error('选区过小，请重新框选文字')
  const max=window.OrbitAndroid?2900000:5400000
  const hint=contrast==='raw'?1:lineScale(source,x,y,sw,sh,Math.max(1,Math.min(2,(film?1450:1300)/sw)))
  const scale=Math.min(Math.sqrt(max/(sw*sh)),4600/Math.max(sw,sh),hint)
  const border=20,width=Math.round(sw*scale)+border*2,height=Math.round(sh*scale)+border*2
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height
  const g=canvas.getContext('2d',{willReadFrequently:true})
  g.fillStyle='#fff';g.fillRect(0,0,width,height)
  g.imageSmoothingQuality='high'
  g.drawImage(source,x*source.width,y*source.height,sw,sh,border,border,width-2*border,height-2*border)
  const pixels=g.getImageData(0,0,width,height).data
  const gray=new Uint8Array(width*height);gray.fill(255)
  const hist=new Uint32Array(256)
  let total=0,mean=0
  for(let j=border;j<height-border;j++){
    for(let i=j*width+border,n=(j+1)*width-border;i<n;i++){
      const k=i*4,c=(54*pixels[k]+183*pixels[k+1]+19*pixels[k+2])>>8
      gray[i]=c;hist[c]++;total++;mean+=c
    }
  }
  canvas.width=1;canvas.height=1
  function quantile(k){
    let n=0
    for(let i=0;i<256;i++)if((n+=hist[i])>=k*total)return i
    return 255
  }
  const low=quantile(.008),high=quantile(.992)
  const inverse=contrast==='light'||contrast==='auto'&&mean/total<122
  if(contrast!=='raw'){
    const lut=new Uint8ClampedArray(256)
    for(let i=0;i<256;i++){
      const value=high-low>=30?(i-low)*255/(high-low):i
      lut[i]=contrast==='white'?(i>181?0:255):inverse?255-value:value
    }
    for(let j=border;j<height-border;j++)
      for(let i=j*width+border,n=(j+1)*width-border;i<n;i++)gray[i]=lut[gray[i]]
  }
  // Identical consecutive frames can be recognized once. Compare all
  // selected pixels so an isolated change of digit is not discarded.
  return {gray,width,height}
}
export function identical(a,b){
  if(!a||a.length!==b.length)return false
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false
  return true
}
export const stamp=(value,comma=false)=>{
  const ms=Math.round(Math.max(0,value)*1000)
  return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60]
    .map(n=>String(n).padStart(2,'0')).join(':')+(comma?',':'.')+String(ms%1000).padStart(3,'0')
}
export function formatRows(rows,ext,timed=false){
  const data=rows.filter(r=>r.text.trim())
  if(!data.length)throw Error('还没有可以导出的文本')
  if(ext==='vtt'||ext==='srt'){
    const vtt=ext==='vtt'
    return (vtt?'WEBVTT\n\n':'')+data.map((r,i)=>(vtt?'':(i+1)+'\n')+
      stamp(r.a,!vtt)+' --> '+stamp(r.b,!vtt)+'\n'+r.text.trim().replace(/\n\n+/g,'\n')).join('\n\n')+'\n'
  }
  return data.map((r,i)=>{
    const mark=Number.isFinite(r.a)?stamp(r.a):r.name||('第 '+(i+1)+' 张')
    const heading=ext==='md'?'## '+mark+'\n\n':timed?'['+mark+']\n':''
    return heading+r.text.trim()
  }).join('\n\n')
}
