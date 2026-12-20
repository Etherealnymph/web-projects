import {Zip,ZipPassThrough,Unzip} from 'fflate'
import {project,uid,languages} from './timeline.js'
import {importAsset,audioAsset,check,release} from './media.js'

export function references(p){
  const ids=new Set()
  for(const c of p.clips){
    if(c.source)ids.add(c.source)
    for(const q of c.events)if(q.voice)ids.add(q.voice)
  }
  return ids
}
export async function pack(p,assets,signal,report){
  const parts=[],ids=Array.from(references(p))
  const catalog=ids.map(id=>{
    const a=assets.get(id)
    return {id,name:a.name,kind:a.kind,mime:a.file.type,size:a.file.size}
  })
  const total=catalog.reduce((s,a)=>s+a.size,0)
  if(total>3500e6)throw Error('单个工程包不能超过 3.5 GB，请分开保存')
  if(window.OrbitAndroid&&total>255*1024*1024)throw Error('此工程大于 Android 的 256 MiB 单次保存上限')
  const zip=new Zip((err,bytes)=>{if(err)throw err;parts.push(bytes)})
  let done=0
  try{
    const meta=new ZipPassThrough('orbitpix.json')
    zip.add(meta)
    meta.push(new TextEncoder().encode(JSON.stringify({orbitpix:2,p,catalog})),true)
    for(const id of ids){
      check(signal)
      const a=assets.get(id),entry=new ZipPassThrough('assets/'+id)
      zip.add(entry)
      for(let pos=0;pos<a.file.size;pos+=1024*1024){
        check(signal)
        const bytes=new Uint8Array(await a.file.slice(pos,pos+1024*1024).arrayBuffer())
        entry.push(bytes,pos+bytes.length>=a.file.size)
        done+=bytes.length;report('正在保存工程',done/total)
      }
    }
    zip.end()
    return new Blob(parts,{type:'application/zip'})
  }finally{zip.terminate()}
}
function assert(v){if(!v)throw Error('无法打开此工程，请使用 OrbitPix 保存的原始工程 ZIP')}
function num(value,lo,hi){assert(Number.isFinite(value)&&value>=lo&&value<=hi);return value}
function oneOf(value,choices){assert(choices.includes(value));return value}
function color(s){assert(/^#[0-9a-f]{6}$/i.test(s));return s}
function str(s,n){assert(typeof s==='string'&&s.length<=n);return s}
function clean(data,files){
  const p=project(),groups=new Map()
  p.name=str(data.name,80)
  for(const key of ['width','height']){
    p[key]=num(data[key],64,4096);assert(p[key]%2===0)
  }
  p.fit=oneOf(data.fit,['contain','cover'])
  p.mode=oneOf(data.mode,['both','zh','en','target','pair'])
  p.subSize=num(data.subSize,2,11);p.subY=num(data.subY,9,92)
  p.subColor=color(data.subColor)
  p.subStyle=oneOf(data.subStyle,['shade','outline','shadow'])
  p.target=oneOf(data.target,Object.keys(languages))
  p.volume=num(data.volume,0,2);p.voices=num(data.voices,0,2)
  p.muted=!!data.muted;p.showSubs=!!data.showSubs
  assert(Array.isArray(data.clips)&&data.clips.length<=10000)
  p.clips=data.clips.map(c=>{
    const kind=oneOf(c.kind,['card','video','image']),a=files.get(c.source)
    if(kind!=='card')assert(a&&a.kind===kind)
    const duration=kind==='video'?a.duration+.002:3600.001
    const x={id:uid(),kind,source:kind==='card'?'':a.id,in:num(c.in,0,duration),out:num(c.out,0,duration),
      speed:num(c.speed,.25,8),volume:num(c.volume,0,2),fit:oneOf(c.fit,['auto','cover','contain']),
      design:oneOf(c.design,['sky','sun','bloom','solid','photo']),title:str(c.title,100),caption:str(c.caption,180),
      ink:color(c.ink),background:color(c.background)}
    assert(x.out>x.in&&Array.isArray(c.events)&&c.events.length<=50000)
    x.events=c.events.map(q=>{
      const e={id:uid(),a:num(q.a,0,1e8),b:num(q.b,0,1e8)}
      assert(e.b>e.a)
      if(q.group){
        const name=str(q.group,50)
        if(!groups.has(name))groups.set(name,uid())
        e.group=groups.get(name)
      }
      for(const k of Object.keys(languages))if(q[k])e[k]=str(q[k],4000)
      if(q.original)e.original=oneOf(q.original,Object.keys(languages))
      if(q.stream===true)e.stream=true
      if(q.voice){
        const voice=files.get(q.voice)
        assert(voice?.kind==='audio')
        e.voice=voice.id;e.va=num(q.va,-1e8,1e8);e.vb=num(q.vb,-1e8,1e8)
        assert(e.vb>e.va);e.gain=num(q.gain??1,0,2)
      }
      return e
    })
    return x
  })
  return p
}
export async function unpack(file,signal,report){
  const blobs=new Map(),files=new Map()
  // Only accept uncompressed, bounded entries produced by pack(). Nothing
  // is extracted to the filesystem or evaluated as HTML or JavaScript.
  const unzip=new Unzip(entry=>{
    assert(entry.compression===0&&blobs.size<10001&&!blobs.has(entry.name))
    assert(entry.name==='orbitpix.json'||/^assets\/i\d+$/.test(entry.name))
    let parts=[],size=0
    blobs.set(entry.name,null)
    entry.ondata=(e,bytes,last)=>{
      if(e)throw e
      size+=bytes.length
      assert(size<=(entry.name==='orbitpix.json'?16000000:file.size))
      parts.push(bytes)
      if(last){blobs.set(entry.name,new Blob(parts));parts=[]}
    }
    entry.start()
  })
  try{
    for(let offset=0;offset<file.size;offset+=1048576){
      check(signal)
      const bytes=new Uint8Array(await file.slice(offset,offset+1048576).arrayBuffer())
      unzip.push(bytes,offset+bytes.length===file.size)
      report('正在读取工程',offset/file.size*.45)
    }
    assert(blobs.get('orbitpix.json'))
    const data=JSON.parse(await blobs.get('orbitpix.json').text())
    assert(data.orbitpix===2&&Array.isArray(data.catalog)&&data.catalog.length+1===blobs.size)
    for(const item of data.catalog){
      check(signal)
      const blob=blobs.get('assets/'+item.id)
      assert(blob&&blob.size===item.size&&!files.has(item.id))
      const media=new File([blob],str(item.name,1024),{type:str(item.mime,200)})
      const a=item.kind==='audio'?await audioAsset(media):await importAsset(media,signal)
      files.set(item.id,a)
      report('正在恢复素材',.45+.55*files.size/data.catalog.length)
    }
    const p=clean(data.p,files)
    check(signal)
    return {p,assets:Array.from(files.values())}
  }catch(e){for(const a of files.values())release(a);throw e}
}
