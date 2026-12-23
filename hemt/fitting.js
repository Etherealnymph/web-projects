// A viewer and a fitting mirror share one small renderer. Trying on an outfit
// here never advances the five garment checks in the lab.
function dragonStudio(back=null){
  if(activeRun)return
  const api=scope(),names=['常服','头罩与口罩','洁净服','洁净靴','全套']
  const levels=[0,2,3,4,5],kit=kitLevel()===1?0:kitLevel()
  show(lab.plan?'奶龙 · 二维试衣镜':'奶龙 · 三维试衣镜',`
    <div class="studio" id="modelStage">
      <div class="studio-floor"></div>
      <div class="studio-tools">
        <button id="turntable" aria-pressed="false" title="绕人物观察">环绕</button>
        <button id="gait" aria-pressed="false" title="查看行走动作">走路</button>
      </div>
    </div>
    <div class="pose-select" aria-label="查看角度">
      <button data-pose="0">正面</button><button data-pose=".76">斜侧</button>
      <button data-pose="1.571">侧面</button><button data-pose="3.142">背面</button>
    </div>
    <label class="row" for="lookKit">预览穿戴<select id="lookKit">
      ${names.map((s,i)=>`<option value="${levels[i]}" ${levels[i]===kit?'selected':''}>${s}</option>`).join('')}
    </select></label>
    <small>左右拖动可旋转。预览不会改变实验中的穿戴进度。</small>
    <div class="studio-actions">${back?'<button class="secondary" id="mirrorBack">返回</button>':''}
      ${lab.plan?'':'<button class="primary" id="useCamera">切换到'+(state.camera==='third'?'第一人称':'奶龙第三人称')+'</button>'}
    </div>`,'lookbook')
  const mount=$('#modelStage')
  api.attach(mount,'fit',null,null,null,kit)
  const view=api.view
  let last=0,spinning=false
  const orbit=$('#turntable'),walk=$('#gait')
  function spin(v){
    spinning=v;orbit.setAttribute('aria-pressed',v)
  }
  function redraw(){
    for(const el of document.querySelectorAll('[data-pose]')){
      el.setAttribute('aria-pressed',!spinning&&Math.abs(wrapAngle(view.yaw-Number(el.dataset.pose)))<.035)
    }
    api.render()
  }
  function animate(t){
    if(!modal.open||!mount.isConnected||api.view.mount!==mount)return
    if(!document.hidden&&(view.walking||spinning||!motionReduced.matches)){
      const dt=last?Math.max(0,(t-last)/1000):1
      if(dt>=1/(view.walking||spinning?30:15)){
        last=t
        if(view.walking||!motionReduced.matches)view.time+=Math.min(.08,dt)
        if(spinning)view.yaw=wrapAngle(view.yaw+Math.min(.08,dt)*.84)
        api.render()
      }
    }else last=0
    requestAnimationFrame(animate)
  }
  orbit.onclick=()=>{spin(!spinning);redraw()}
  walk.onclick=()=>{
    view.walking=!view.walking;view.time=0
    walk.setAttribute('aria-pressed',view.walking)
    redraw()
  }
  mount.addEventListener('pointerdown',e=>{if(e.target.tagName==='CANVAS')spin(false)})
  mount.addEventListener('pointermove',e=>{if(e.buttons&&e.target.tagName==='CANVAS')for(const el of document.querySelectorAll('[data-pose]'))el.setAttribute('aria-pressed','false')})
  for(const el of document.querySelectorAll('[data-pose]'))el.onclick=()=>{
    spin(false);view.yaw=+el.dataset.pose;redraw()
  }
  $('#lookKit').onchange=e=>{view.kit=+e.target.value;redraw()}
  if(back)$('#mirrorBack').onclick=back
  if($('#useCamera'))$('#useCamera').onclick=()=>{$('#camera').click();dismiss()}
  view.yaw=-.105
  redraw();requestAnimationFrame(animate)
}

// In first person the observer sees a fitting mirror instead of an empty locker.
function wardrobeMirror(visible){
  watch.fitting=visible
  const pane=$('#watchFit'),mount=$('#liveKit')
  const show=visible&&watch.on&&state.camera==='first'&&!modal.open&&!activeRun
  if(!show){
    if(microscope?.view.mount===mount)microscope.detach()
    pane.hidden=true
    return
  }
  pane.hidden=false
  ui.write($('#clothing'),kitLevel()===5?'洁净服穿戴完成':kitLevel()<2?'常服':'穿戴检查')
  if(microscope?.view.mount!==mount||microscope.view.kit!==kitLevel())showFitting(kitLevel(),mount)
  else microscope.render()
}
