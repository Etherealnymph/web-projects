// A short, seekable, single-track VP8 clip. Off-screen rendering decouples the file's
// 24 fps from the GPU and display refresh rate. No desktop, mic or camera permissions.
function makeWebM(frames,width,height,fps){
  const bytes=(number,size=Math.max(1,Math.ceil(Math.log2(number+1)/8)))=>{
    const array=new Uint8Array(size)
    for(let i=size-1;i>=0;i--){array[i]=number&255;number=Math.floor(number/256)}
    return array
  }
  // EBML IDs already include their width marker. Lengths are variable-width unsigned integers.
  function element(id,...values){
    const payload=new Blob(values.map(v=>typeof v==='number'?bytes(v):v))
    let n=1
    while(payload.size>=2**(7*n)-1)n++
    return new Blob([bytes(id),bytes(2**(7*n)+payload.size,n),payload])
  }
  const header=element(0x1a45dfa3,
    element(0x4286,1),element(0x42f7,1),element(0x42f2,4),element(0x42f3,8),
    element(0x4282,'webm'),element(0x4287,2),element(0x4285,2))
  const duration=new ArrayBuffer(8)
  new DataView(duration).setFloat64(0,frames.length*1000/fps)
  const info=element(0x1549a966,element(0x2ad7b1,1000000),element(0x4489,duration),
    element(0x4d80,'WaferLab'),element(0x5741,'WaferLab'))
  const tracks=element(0x1654ae6b,element(0xae,element(0xd7,1),element(0x73c5,1),
    element(0x83,1),element(0x86,'V_VP8'),element(0x23e383,Math.round(1e9/fps)),
    element(0xe0,element(0xb0,width),element(0xba,height))))
  const groups=[]
  for(const [i,frame] of frames.entries()){
    const t=Math.round(1000*i/fps)
    if(frame.key)groups.push({time:t,blocks:[]})
    const group=groups.at(-1)
    group.blocks.push(element(0xa3,bytes(0x81),bytes(t-group.time,2),bytes(frame.key?0x80:0),frame.data))
  }
  const clusters=groups.map(g=>element(0x1f43b675,element(0xe7,g.time),...g.blocks))
  function index(offset){
    return element(0x1c53bb6b,...groups.map((g,i)=>{
      const pos=offset
      offset+=clusters[i].size
      return element(0xbb,element(0xb3,g.time),element(0xb7,element(0xf7,1),element(0xf1,bytes(pos,4))))
    }))
  }
  const cues=index(info.size+tracks.size+index(0).size)
  return new Blob([header,element(0x18538067,info,tracks,cues,...clusters)],{type:'video/webm'})
}

// A lossy WebP image contains a self-contained VP8 key frame. Use it if WebCodecs is absent.
async function vp8Image(canvas){
  const image=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.88))
  if(!image||image.type!=='image/webp')throw Error('WebP unavailable')
  const b=new DataView(await image.arrayBuffer())
  for(let pos=12;pos+8<b.byteLength;){
    const size=b.getUint32(pos+4,true)
    if(b.getUint32(pos)===0x56503820)return new Uint8Array(b.buffer,pos+8,size)
    pos+=8+size+(size&1)
  }
  throw Error('VP8 image unavailable')
}

async function renderClip(run,recording,status){
  const fps=24,{cycle}=run,{n,p}=cycle,total=Math.ceil(cycle.length*fps)
  const output=document.createElement('canvas')
  output.width=960;output.height=640
  const g=output.getContext('2d',{alpha:false})
  const title=families[state.family].name+'    /    '+two(n.index+1)+'   '+n.title
  const bg=g.createRadialGradient(475,272,36,470,371,620)
  bg.addColorStop(0,'#244961');bg.addColorStop(1,'#06182d')
  const {angle,yaw,pitch}=scope().view
  const config={codec:'vp8',width:960,height:640,framerate:fps,bitrate:2300000,latencyMode:'quality'}
  const frames=[]
  let encoder,scopeForFile,failed
  try{
    if(window.VideoEncoder&&(await VideoEncoder.isConfigSupported(config)).supported){
      encoder=new VideoEncoder({
        output(chunk){
          const data=new Uint8Array(chunk.byteLength)
          chunk.copyTo(data)
          frames.push({key:chunk.type==='key',data})
        },
        error(err){failed=err}
      })
      encoder.configure(config)
    }
    scopeForFile=createMicroscope(true)
    Object.assign(scopeForFile.view,{angle,yaw,pitch})
    let yieldAt=0
    for(let i=0;i<total;i++){
      if(recording!==run.recording)return
      if(failed)throw failed
      const f=cycle.frame(cycle.length*i/(total-1))
      scopeForFile.update(n,p,f)
      g.fillStyle=bg;g.fillRect(0,0,960,640)
      g.drawImage(scopeForFile.canvas,118,67)
      g.fillStyle='#f4f9ff';g.font='bold 28px "Microsoft YaHei",sans-serif'
      g.fillText(ui.text(title),34,52,700)
      g.fillStyle='#90bbd4';g.font='21px "Microsoft YaHei",sans-serif'
      g.fillText(ui.text('局部放大示意'),778,50)
      g.fillStyle='#72f7d5';g.font='bold 26px "Microsoft YaHei",sans-serif'
      g.fillText(ui.text(f.phase),34,541,688)
      g.fillText(Math.round(f.ratio*100)+'%',828,541)
      g.fillStyle='#d6e6f6';g.font='23px "Microsoft YaHei",sans-serif'
      g.fillText(ui.text(microText(n,p,f)),34,585,880)
      g.fillStyle='#25485e';g.fillRect(34,610,892,6)
      g.fillStyle='#61f2ce';g.fillRect(34,610,892*f.ratio,6)
      if(encoder){
        const frame=new VideoFrame(output,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)})
        try{encoder.encode(frame,{keyFrame:i%fps===0})}finally{frame.close()}
        if(encoder.encodeQueueSize>7)await encoder.flush()
      }else frames.push({key:true,data:await vp8Image(output)})
      if(performance.now()>yieldAt){
        if(recording!==run.recording)return
        ui.write(status,'导出中 '+Math.floor(f.ratio*100)+'%')
        yieldAt=performance.now()+38
        await new Promise(r=>setTimeout(r,0))
      }
    }
    if(encoder)await encoder.flush()
    if(frames.length!==total)throw Error('Incomplete VP8 stream')
    return makeWebM(frames,960,640,fps)
  }finally{
    if(encoder&&encoder.state!=='closed')encoder.close()
    scopeForFile?.dispose()
  }
}

function setupClip(run){
  const button=$('#clip'),status=$('#clipState')
  button.hidden=!window.VideoEncoder&&!document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp')
  button.onclick=async()=>{
    if(run.recording){run.recording.cancel();return}
    const paused=run.paused
    function controls(recording){
      button.classList.toggle('recording',recording)
      ui.attr(button,'title',recording?'取消导出':'导出本步器件演示视频')
      ui.attr(button,'aria-label',ui.sourceTitle(button))
      button.innerHTML=icon(recording?'close':'video')
      status.hidden=!recording
      for(const k of ['speed','pause','replay','progress'])$('#'+k).disabled=recording
    }
    const job={cancel(leaving=false){
      if(run.recording!==job)return
      run.recording=null;controls(false)
      if(!leaving){
        run.paused=paused;run.resetClock();run.render();updateSound()
      }
    }}
    run.recording=job;run.paused=true;controls(true)
    ui.write(status,'导出中 0%');run.render();updateSound()
    try{
      const clip=await renderClip(run,job,status)
      if(!clip||run.recording!==job)return
      const {n,tab}=run.cycle
      const link=document.createElement('a')
      link.download=`WaferLab-${state.family}-${two(n.index+1)}-${n.mode}${n.key==='probe'?'-'+tab:''}.webm`
      link.href=URL.createObjectURL(clip)
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),60000)
      toast('已生成本步器件视频')
    }catch(e){
      if(run.recording===job){
        console.warn('视频编码失败',e)
        toast('当前浏览器无法编码视频，请继续使用实时演示。')
      }
    }finally{job.cancel()}
  }
}
