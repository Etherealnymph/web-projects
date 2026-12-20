import {layout,at,clamp,sourceTime} from './timeline.js'
import {check,context,frame,frames,mix,delay} from './media.js'
import {paint} from './paint.js'

// AudioContext is the transport clock. Decode bounded sections ahead and
// drop only late preview pictures, never audio samples or export frames.
export function player(canvas,assets,get,display,notify){
  let position=0,run=null,version=0,waiting=false,nodes=[],hidden=false
  function size(p){
    const scale=Math.min(1,1440/Math.max(p.width,p.height))
    const w=Math.round(scale*p.width),h=Math.round(scale*p.height)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  }
  async function show(){
    version++
    if(run||hidden||waiting)return
    waiting=true
    try{
      while(!run&&!hidden){
        const id=version,p=get(),r=at(layout(p),position)
        size(p)
        if(!r){paint(canvas,p,null);break}
        try{
          const t=clamp(position-r.start,0,r.end-r.start-.00001)
          const img=await frame(assets.get(r.c.source),sourceTime(r.c,t))
          if(!run&&id===version)paint(canvas,p,r.c,t,img)
        }catch(e){if(id===version&&!run)notify(e.message)}
        if(id===version)break
      }
    }finally{waiting=false}
  }
  function stop(){
    if(!run)return
    run.abort();run=null
    for(const node of nodes){node.onended=null;node.stop();node.disconnect()}
    nodes=[]
    display(position,false)
  }
  function seek(t){
    stop()
    position=clamp(t,0,layout(get()).total)
    display(position,false)
    return show()
  }
  async function play(limit=Infinity){
    if(run){stop();return}
    const p=get(),end=Math.min(layout(p).total,limit)
    if(!end||hidden)return
    if(position>=end-.0001)position=0
    const start=position,control=run=new AbortController(),signal=run.signal
    version++
    display(position,true)
    let soundError=null
    try{
      const ctx=context()
      await ctx.resume()
      check(signal)
      size(p)
      let anchor
      async function pump(){
        for(let t=start;t<end-1e-6;){
          check(signal)
          const stop=Math.min(t+(t===start?.65:1.25),end)
          while(anchor&&anchor+t-start-ctx.currentTime>1.65){await delay(50);check(signal)}
          const buffer=await mix(assets,p,t,stop,signal)
          check(signal)
          if(!anchor)anchor=ctx.currentTime+.06
          const src=ctx.createBufferSource()
          src.buffer=buffer;src.connect(ctx.destination)
          const when=anchor+t-start
          const offset=Math.max(0,ctx.currentTime-when)
          if(offset<buffer.duration){
            src.onended=()=>{src.disconnect();nodes=nodes.filter(s=>s!==src)}
            nodes.push(src);src.start(Math.max(when,ctx.currentTime),offset)
          }
          t=stop
        }
      }
      const audio=pump().catch(e=>{soundError=e})
      for await(const f of frames(assets,p,start,end,25,signal)){
        while(!anchor&&!soundError){await delay(7);check(signal)}
        if(soundError)throw soundError
        while(anchor+f.ts>ctx.currentTime+.006){
          await delay(Math.min(33,Math.max(4,(anchor+f.ts-ctx.currentTime)*900)))
          check(signal)
        }
        check(signal)
        const late=ctx.currentTime-anchor-f.ts
        position=clamp(start+ctx.currentTime-anchor,start,end)
        if(late<.074||f.i===f.count-1){
          paint(canvas,p,f.c,f.dt,f.img);display(Math.max(0,position),true)
        }
      }
      await audio
      if(soundError)throw soundError
      while(ctx.currentTime<anchor+end-start){check(signal);await delay(10)}
      check(signal)
      position=end
    }catch(e){
      if(e.name!=='AbortError'&&!signal.aborted)notify(e.message||'预览中断')
    }finally{if(run===control){stop();show()}}
  }
  return {get pos(){return Math.max(0,position)},get playing(){return !!run},seek,show,play,stop,
    suspend(){stop();hidden=true;version++},resume(){hidden=false;show()}}
}
