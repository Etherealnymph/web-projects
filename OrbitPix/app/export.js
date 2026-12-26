'use strict'
window.onOrbitSaved=status=>{window.OrbitText?.saved(status);toast(({saved:'文件已保存',cancelled:'已取消保存',failed:'保存失败，请检查空间和权限'})[status]||'保存失败')}
window.chrome?.webview?.addEventListener('message',e=>{
  const status={'download:complete':'saved','download:cancel':'cancelled','download:error':'failed'}[e.data]
  if(status)window.onOrbitSaved(status)
})
async function saveFile(blob,filename,signal){
  check(signal)
  if(window.OrbitAndroid){
    const bridge=window.OrbitAndroid
    if(!bridge.beginSave(filename,blob.type))throw Error('暂时无法保存，请稍后重试')
    try{
      for(let start=0;start<blob.size;start+=131072){
        check(signal)
        const bytes=new Uint8Array(await blob.slice(start,start+131072).arrayBuffer())
        let s=''
        for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
        if(!bridge.appendBase64(btoa(s)))throw Error('文件写入失败，请确认剩余空间')
      }
      check(signal)
      if(!bridge.finishSave())throw Error('保存失败，请检查手机存储空间')
    }catch(e){bridge.abortSave();throw e}
  }else{
    const a=document.createElement('a')
    const url=URL.createObjectURL(blob)
    a.href=url;a.download=filename
    document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),60000)
    if(!window.chrome?.webview)toast('已生成 '+filename)
  }
}
function sceneColor(){
  return background==='studio'?(document.documentElement.dataset.theme==='dark'?'#292e42':'#edf0fa'):background
}
function paint(ctx,source,bg,theta,showShadow){
  const w=ctx.canvas.width,h=ctx.canvas.height
  ctx.clearRect(0,0,w,h)
  if(bg!=='transparent'){
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  }
  if(showShadow){
    ctx.save()
    ctx.translate(w/2,h/2+Math.min(w,h)*stage.floor*Math.cos(theta*Math.PI/180)*zoom)
    ctx.scale(Math.min(w,h)*zoom,Math.min(w,h)*zoom*.17)
    const gradient=ctx.createRadialGradient(0,0,0,0,0,.4)
    gradient.addColorStop(0,'#32274052');gradient.addColorStop(1,'#32274000')
    ctx.fillStyle=gradient;ctx.fillRect(-.4,-.4,.8,.8);ctx.restore()
  }
  ctx.drawImage(source,0,0,w,h)
}
function imageFrame(ctx,source,a,t,bg){
  source.draw(ctx.canvas.width,ctx.canvas.height,a,t,zoom,style)
  paint(ctx,source.canvas,bg,t,$('shadows').checked&&bg!=='transparent')
}
for(const btn of $('exports').children)btn.onclick=()=>exportDialog(btn.dataset.export)
function exportDialog(type){
  play(false)
  const gif=type==='gif',html=type==='html'
  const title=gif?'导出 GIF 表情包':html?'导出交互式 HTML':'导出指定方向照片'
  const size=gif?320:1200,max=gif?1024:4096
  let body=''
  if(html)body='<p>将当前案例、渲染程序和所需的图片或模型打包成一个网页。可离线打开、拖动旋转和缩放。</p><p class="note">文件内含重建所需素材，请确认后再分享。不会包含 API 地址和密钥。</p><div class="row"><label for="autoplay">打开时自动旋转</label><input class="switch" type="checkbox" id="autoplay" checked></div>'
  else{
    if(!gif)body='<img id="snapshot" alt="照片导出预览"><div class="fields">'+input('yaw','水平方向（°）',norm(Math.round(angle)),0,360)+input('pitch','俯仰方向（°）',Math.round(tilt),-80,80)+'</div><div class="row" id="presets">'+['正面','右侧','背面','左侧'].map((name,i)=>'<button type="button" class="link" data-yaw="'+(i*90)+'">'+name+'</button>').join('')+'</div>'
    body+='<div class="fields">'+input('width','宽度（像素）',size,32,max)+input('height','高度（像素）',size,32,max)+'</div>'
    if(gif){
      body+='<div class="fields">'+input('frames','总帧数',36,8,120)+input('fps','每秒帧数',12,4,30)+'</div>'
        +select('direction','旋转方向',{forward:'正向旋转',reverse:'反向旋转'},'forward')
    }
    body+=select('outBg','导出背景',{scene:'跟随场景',transparent:'透明背景',white:'纯白背景'},gif?'transparent':'scene')
      +'<p class="note">每边 32–'+max+' 像素。'+(gif?'从当前角度旋转一周，无限循环。':'保存为 PNG 图片。')+'</p>'
  }
  modal(title,body,'导出',()=>doExport(type,title))
  if(type==='png'){
    function previewPhoto(){
      const c=canvas(1),w=+$('width').value||1,h=+$('height').value||1
      c.width=Math.max(1,Math.round(400*w/Math.max(w,h)))
      c.height=Math.max(1,Math.round(400*h/Math.max(w,h)))
      imageFrame(c.getContext('2d'),stage,+$('yaw').value,+$('pitch').value,exportColor())
      $('snapshot').src=c.toDataURL()
      draw()
    }
    for(const id of ['yaw','pitch','width','height','outBg'])$(id).oninput=previewPhoto
    for(const btn of $('presets').children)btn.onclick=()=>{$('yaw').value=btn.dataset.yaw;$('pitch').value='0';previewPhoto()}
    previewPhoto()
  }
}
function exportColor(){
  return {scene:sceneColor(),transparent:'transparent',white:'#ffffff'}[$('outBg').value]
}
function doExport(type,title){
  const name=$('name').textContent.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').trim()||'OrbitPix'
  const filename=name+'-方案'+(current+1)+(type==='png'?'-'+$('yaw').value+'度':'')+'.'+type
  const auto=$('autoplay')?.checked
  const bg=type==='html'?sceneColor():exportColor()
  const w=+$('width')?.value,h=+$('height')?.value,yaw=+$('yaw')?.value,pitch=+$('pitch')?.value
  const frames=+$('frames')?.value,fps=+$('fps')?.value,dir=$('direction')?.value==='reverse'?-1:1
  return run(title,async(progress,signal)=>{
    let blob
    if(type==='html'){
      progress('正在打包交互式网页…')
      blob=standalone(name,bg,auto)
    }else{
      let encoder
      try{
        const c=canvas(1);c.width=w;c.height=h
        const ctx=c.getContext('2d',{willReadFrequently:type==='gif'})
        progress('正在准备渲染…')
        await work.set(results[current].data);check(signal)
        if(type==='png'){
          imageFrame(ctx,work,yaw,pitch,bg)
          blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'))
          if(!blob)throw Error('图片过大，请减小像素后再试')
        }else{
          encoder=OrbitGif.create(w,h,1000/fps)
          const stop=()=>encoder.abort()
          signal.addEventListener('abort',stop,{once:true})
          for(let i=0;i<frames;i++){
            check(signal)
            progress('正在渲染第 '+(i+1)+' / '+frames+' 帧',i/frames)
            imageFrame(ctx,work,angle+i*dir*360/frames,tilt,bg)
            await encoder.add(ctx.getImageData(0,0,w,h).data)
          }
          blob=await encoder.finish()
          signal.removeEventListener('abort',stop)
        }
      }catch(e){encoder?.abort();throw e}
      finally{work.clear()}
    }
    progress('正在保存…',1)
    await saveFile(blob,filename,signal)
  })
}
// This function is serialized into the offline viewer. Keep all dependencies local.
async function openViewer(options){
  const $=s=>document.getElementById(s)
  let {angle:a,tilt:t,zoom:z,auto:spin}=options
  const c=$('view')
  try{
    const stage=new Orbit.Stage(c)
    await stage.set(options.data)
    $('loading').remove()
    const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
    function draw(){
      const k=Math.min(devicePixelRatio,2)
      const s=Math.max(1,Math.min(innerWidth,innerHeight-100))
      stage.draw(Math.round(innerWidth*k),Math.round(innerHeight*k),a,t,z*s/Math.min(innerWidth,innerHeight),options.style)
      $('angle').textContent=((Math.round(a)%360+360)%360)+'°'
      $('shade').style.cssText='display:'+(options.shadow?'block':'none')+';top:'+(innerHeight/2+s*z*stage.floor*Math.cos(t*Math.PI/180))+'px;width:'+s*z*.83+'px;height:'+s*z*.14+'px'
      $('spin').textContent=spin?'暂停':'旋转'
    }
    window.onresize=draw
    $('spin').onclick=()=>{spin=!spin;draw()}
    $('home').onclick=()=>{a=options.angle;t=options.tilt;z=1;spin=false;draw()}
    function scale(x){z=clamp(x,.45,2.5);draw()}
    $('minus').onclick=()=>scale(z-.1)
    $('plus').onclick=()=>scale(z+.1)
    c.onwheel=e=>{e.preventDefault();scale(z*Math.exp(-e.deltaY*.001))}
    const pointers=new Map()
    c.onpointerdown=e=>{pointers.set(e.pointerId,e);c.setPointerCapture(e.pointerId);spin=false;draw()}
    c.onlostpointercapture=e=>pointers.delete(e.pointerId)
    const dist=()=>{const [p,q]=pointers.values();return Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY)}
    c.onpointermove=e=>{
      const p=pointers.get(e.pointerId)
      if(!p)return
      if(pointers.size===1){
        a-=(e.clientX-p.clientX)*.6;t=clamp(t+(e.clientY-p.clientY)*.4,-80,80)
        pointers.set(e.pointerId,e);draw()
      }else{
        const d=dist();pointers.set(e.pointerId,e);if(d>1)scale(z*dist()/d)
      }
    }
    let last=0
    function loop(time){
      if(spin){a+=Math.min(time-last,60)*.031;draw()}
      last=time;requestAnimationFrame(loop)
    }
    draw();requestAnimationFrame(loop)
  }catch(e){$('loading').textContent='无法显示作品，请使用支持 WebGL 的浏览器'}
}
function standalone(name,bg,auto){
  const json=JSON.stringify({angle,tilt,zoom,style,auto,shadow:$('shadows').checked,data:results[current].data}).replaceAll('<','\\u003c')
  const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(name)} · OrbitPix</title>
    <style>body{margin:0;overflow:hidden;display:grid;place-items:center;height:100vh;color:#343744;background:${bg};font:15px system-ui,sans-serif}
    canvas{position:fixed;inset:0;width:100%;height:100%;cursor:grab;touch-action:none}canvas:active{cursor:grabbing}
    #shade{position:fixed;left:50%;transform:translate(-50%,-50%);background:radial-gradient(ellipse,#382a3b55,transparent 70%);filter:blur(5px)}
    nav,header{position:fixed;padding:7px 12px;display:flex;gap:7px;align-items:center;border-radius:14px;background:#ffffffed;box-shadow:0 4px 24px #34376618}
    nav{bottom:18px}header{top:14px;left:14px;font-weight:600;max-width:82vw;overflow:hidden;white-space:nowrap}
    button{font:inherit;cursor:pointer;background:none;border:none;padding:7px;color:#5449dc}span{min-width:40px;text-align:center}
    </style></head><body><div id="shade"></div><canvas id="view"></canvas><div id="loading">正在载入…</div><header>${esc(name)}</header>
    <nav><button id="spin">旋转</button><span id="angle"></span><button id="minus">−</button><button id="plus">＋</button><button id="home">复位</button></nav>
    <script>${$('engine').textContent}<\/script><script>(${openViewer.toString()})(${json})<\/script></body></html>`
  return new Blob([html],{type:'text/html'})
}
