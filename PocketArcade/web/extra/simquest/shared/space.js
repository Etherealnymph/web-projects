/* Shared offline WebGL pilot, camera and instrument shell. */
'use strict';
window.Space=(()=>{
  const T=window.THREE,$=id=>document.getElementById(id),root=document.documentElement;
  const E=window.edition,board=E.id==='simquest',app=board?'SimQuest':'FieldDrift';
  const title=E.title,project='https://etherealnymph.github.io/web-projects/index.html';
  function unavailable(detail){
    $('loading').innerHTML='<strong>无法启动三维场景</strong><span>请使用支持 WebGL 的浏览器或开启硬件加速。</span><button onclick="location.reload()">重新载入</button><a href="lab.html">打开实验室</a>';
    if(detail)console.error(detail);
  }
  if(!T){unavailable();return {}}
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),lerp=(a,b,t)=>a+(b-a)*t,tau=Math.PI*2;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const rnd=seed=>()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
  const color=c=>new T.Color(c);
  const pad=n=>String(n).padStart(2,'0');
  const shapes={
    map:'M4 5l5-2 6 2 5-2v16l-5 2-6-2-5 2z M9 3v16M15 5v16',
    orbit:'M20 8c1 1 2 2.5 2 4 0 3-4 6-10 6S2 15 2 12c0-2 2-4 5-5 M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6 M17 3l4 5-6 1',
    zoom:'M20 20l-4.8-4.8M10.5 3a7.5 7.5 0 1 0 .01 0M7 10.5h7M10.5 7v7',
    aim:'M3 9V5a2 2 0 0 1 2-2h4M15 3h4a2 2 0 0 1 2 2v4M21 15v4a2 2 0 0 1-2 2h-4M9 21H5a2 2 0 0 1-2-2v-4 M9 12h6M12 9v6',
    play:'M7 4l13 8-13 8V4Z',pause:'M8 5v14M16 5v14',close:'M6 6l12 12 M18 6L6 18',
    help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3.2 3.2 0 1 1 5 2.6c-1.1.7-2 1-2 2.4M12 17.4v.1',
    volume:'M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
    mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6M16 15l6-6',
    full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
    settings:'M9 3l.6-1h4.8l.6 2.2 2.2 1.3 2.2-.6 2.2 4-1.6 1.7v2.8l1.6 1.7-2.2 4-2.2-.6-2.2 1.3-.6 2.2H9.6L9 19.8l-2.2-1.3-2.2.6-2.2-4L4 13.4v-2.8L2.4 9l2.2-4 2.2.6L9 4.2z M12 8.6a3.4 3.4 0 1 0 .01 0',
    target:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 1v5M12 18v5M1 12h5M18 12h5 M12 10a2 2 0 1 0 .01 0',
    lab:'M9 3h6M10 3v6l-6 9q-1 3 2 3h12q3 0 2-3l-6-9V3 M7 14h10',
    tune:'M3 7h3m5 0h10M3 17h10m5 0h3 M8.5 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5 M15.5 14.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5',
    scan:'M4 7V4h4M16 4h4v3M4 17v3h4M16 20h4v-3M2 12h20 M7 8h10M7 16h10',
    next:'M4 12h15M13 6l6 6-6 6',down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',
    go:'M3 11L21 3l-8 18-2-8Z', reset:'M3 11a9 9 0 1 1 1 5.5M3 5v6h6',
    layers:'M12 3L2 8l10 5 10-5-10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
    check:'M4 12l5 5L20 6', hide:'M4 4l16 16 M10 6c7-2 12 6 12 6s-2 3-4 4 M14 18C7 20 2 12 2 12s2-3 4-4',
    eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z M12 9a3 3 0 1 0 .01 0',
    chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3',
    wave:'M2 12h5l3-8 4 16 3-8h5',bolt:'M13 2L4 14h6l-1 8 11-13h-7l1-7Z',
    star:'M12 2l3 6 7 1-5 5 1 7-6-3.4L6 21l1-7-5-5 7-1Z',pin:'M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12 M12 6.5a2.5 2.5 0 1 0 .01 0',
    more:'M5 12v.1M12 12v.1M19 12v.1',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
    compass:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M15 9l-2 5-5 2 2-5z',
    book:'M12 6C8 4 6 4 2 5v14c4-1 6-1 10 1 4-2 6-2 10-1V5c-4-1-6-1-10 1v14',
    camera:'M8 6l2-3h4l2 3h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z M12 9a4 4 0 1 0 .01 0',
    time:'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2'
  };
  const icon=(n,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(n==='pause'?3:1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+shapes[n]+'"/></svg>';
  const button=(action,name,i,cls='')=>'<button class="circle '+cls+'" title="'+name+'" aria-label="'+name+'" data-do="'+action+'">'+icon(i)+'</button>';
  const names=['全局',board?'局部':'跟随','第一视角'],camI=['orbit','zoom','aim'];
  const key=app+'.atlas.2',settings={theme:'night',font:16,size:'regular',sfx:true,quality:'auto',motion:matchMedia('(prefers-reduced-motion:reduce)').matches?'low':'full',sensitivity:1,speed:1,marks:true,controls:'auto'};
  let progress={scores:{},last:0};
  try{
    let saved=JSON.parse(localStorage.getItem(key)||'{}');
    Object.assign(settings,saved.settings);Object.assign(progress,saved.progress);
  }catch{}
  function save(){try{localStorage.setItem(key,JSON.stringify({settings,progress}))}catch{}}
  const autoTheme=matchMedia('(prefers-color-scheme:dark)');
  const touchScreen=matchMedia('(any-pointer: coarse)');
  let touched=navigator.maxTouchPoints>0||/Android|iPhone|iPad/i.test(navigator.userAgent);
  function controls(){
    const active=settings.controls==='yes'||(settings.controls!=='no'&&(touched||touchScreen.matches||innerWidth<=740));
    root.dataset.touch=active?'yes':'no';
  }
  if(touchScreen.addEventListener)touchScreen.addEventListener('change',controls);
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touched){touched=true;controls()}},{passive:true,capture:true});
  function theme(){
    controls();
    root.dataset.theme=(settings.theme==='auto'?autoTheme.matches:settings.theme==='night')?'dark':'light';
    root.dataset.size=settings.size;root.dataset.motion=settings.motion;
    root.style.fontSize=clamp(+settings.font,13,20)+'px';
    if(state)state.theme?.();
  }
  if(autoTheme.addEventListener)autoTheme.addEventListener('change',theme);
  const canvas=$('world'),dialog=$('dialog'),stage=$('space');
  let renderer;
  try{
    renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance',stencil:false});
    renderer.outputColorSpace=T.SRGBColorSpace;
  }catch(error){unavailable(error);return {}}
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.035,260);
  const keys=new Set(),pointers=new Map(),marks=[],touchMove={x:0,y:0};
  const player=V(),center=V(),look=V(),destination=V(),axis=V(),projected=V(),goal=V();
  const ctl={mode:0,yaw:.38,pitch:.38,r:17,limit:[-10,10,-7,7,-10,10],moved:false,
    home:[.37,.37,17],follow:5.4,move:4.5,min:4,max:36,tracking:null,stationary:false};
  const clock={t:0,play:0,elapsed:0,attempts:0,level:0,paused:false,started:false,sandbox:false,won:false,dt:0,fps:60};
  let state,live=false,locked=false,flashTimer,autoScale=1,ratio=1,frozen=false,disposed=false;
  let width=0,height=0,instant=true,lastTime=0,frames=0,windowTime=0,statsTime=0;
  let ac=null;
  function sound(what='tap'){
    if(!settings.sfx)return;
    try{
      ac=ac||new (AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume();
      const now=ac.currentTime,out=ac.createGain(),osc=ac.createOscillator();
      const [start,end,dur,amp,type]=({
        tap:[860,420,.055,.024,'sine'],ok:[640,1400,.19,.045,'sine'],scan:[360,1470,.38,.032,'triangle'],
        fail:[168,56,.23,.045,'triangle'],fly:[118,275,.16,.022,'sine'],launch:[520,62,.26,.041,'sawtooth'],
        finish:[450,1740,.65,.043,'sine'],tick:[1800,1270,.04,.014,'sine']
      })[what]||[640,270,.1,.03,'sine'];
      osc.type=type;osc.frequency.setValueAtTime(start,now);osc.frequency.exponentialRampToValueAtTime(end,now+dur);
      out.gain.setValueAtTime(.0001,now);out.gain.exponentialRampToValueAtTime(amp,now+.009);out.gain.exponentialRampToValueAtTime(.0001,now+dur);
      osc.connect(out);out.connect(ac.destination);osc.start();osc.stop(now+dur+.02);
      osc.onended=()=>{osc.disconnect();out.disconnect()};
    }catch{}
  }
  function message(text,kind='',duration=2450){
    const node=$('toast');clearTimeout(flashTimer);
    node.textContent=text;node.className=kind;node.hidden=false;
    flashTimer=setTimeout(()=>node.hidden=true,duration);
  }
  function mark(id,pos,html,name,cls=''){
    const el=document.createElement('button');
    el.className='mark '+cls;el.dataset.node=id;el.setAttribute('aria-label',name);
    el.innerHTML=html;$('marks').append(el);
    const obj={id,pos,el,visible:true,lift:0,priority:0};marks.push(obj);return obj;
  }
  function placeMarks(){
    const occupied=[],mob=width<700,bot=mob?160:136;
    for(const m of marks){
      const {el,pos}=m;
      if(!m.visible||(!settings.marks&&!m.goal)||(!m.goal&&m.hideInFirst&&ctl.mode===2)){el.hidden=true;continue}
      projected.copy(pos);projected.y+=m.lift;projected.project(camera);
      let x=width*(.5+.5*projected.x),y=height*(.5-.5*projected.y);
      const behind=projected.z>1||projected.z<-1;
      if(behind){x=width-x;y=height-y}
      let outside=behind||x<20||x>width-20||y<57||y>height-44;
      if(!m.goal&&outside){el.hidden=true;continue}
      if(m.dock&&m.lift&&ctl.mode===2&&player.distanceTo(pos)<1.5){el.hidden=true;continue}
      const cx=x,cy=y;
      if(m.goal&&!m.fixed){
        const side=mob?56:66;
        x=clamp(x,side,width-side);y=clamp(y,mob?137:95,Math.max(115,height-bot));
        outside=outside||Math.abs(x-cx)+Math.abs(y-cy)>6;
        if(!mob&&x<Math.min(335,width*.29)&&y<211)y=211;
      }
      el.classList.toggle('edge',m.goal&&outside);
      if(m.goal&&outside)el.style.setProperty('--bearing',Math.atan2(cy-height/2,cx-width/2)+'rad');
      if(m.declutter&&!m.goal&&occupied.some(a=>Math.abs(a[0]-x)<(m.gapX||(mob?69:99))&&Math.abs(a[1]-y)<(m.gapY||36))){el.hidden=true;continue}
      if(m.declutter||m.goal)occupied.push([x,y]);
      const tr='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) translate(-50%,-50%)';
      if(el.style.transform!==tr)el.style.transform=tr;
      el.hidden=false;
    }
  }
  function clearMarks(){marks.length=0;$('marks').replaceChildren()}
  function followPoint(pos){
    if(ctl.tracking){goal.copy(pos);clampPlayer(goal)}
  }
  function trigger(){
    if(!clock.started)clock.started=true
  }
  function navigate(pos,reach=.15,callback){
    goal.copy(pos);clampPlayer(goal);trigger();
    ctl.tracking={goal,reach,callback};ctl.moved=true;
    sound('fly');$('hud').classList.add('enroute');
  }
  function stop(){
    ctl.tracking=null;$('hud').classList.remove('enroute');
  }
  function clampPlayer(v){
    const [x,X,y,Y,z,Z]=ctl.limit;
    v.set(clamp(v.x,x,X),clamp(v.y,y,Y),clamp(v.z,z,Z));return v;
  }
  function cameraMode(mode,reset=false){
    const old=ctl.mode;ctl.mode=mode;
    if(mode===0&&reset){
      [ctl.yaw,ctl.pitch,ctl.r]=ctl.home;center.set(0,0,0);
    }else if(mode===1){
      ctl.r=ctl.follow;ctl.pitch=clamp(ctl.pitch,.15,1.07);
    }else if(mode===2){
      ctl.pitch=board?.13:.015;
      if(old!==2){
        const focus=state.focus?.()||V();
        if(focus.distanceTo(player)>.38)ctl.yaw=Math.atan2(player.x-focus.x,player.z-focus.z);
      }
    }else if(mode===0){
      ctl.r=ctl.home[2];ctl.pitch=clamp(ctl.pitch,.22,1.32);center.set(0,0,0);
    }
    if(mode!==2&&document.pointerLockElement===canvas)document.exitPointerLock?.();
    if(mode===2&&old!==2&&!reset)message('拖动环视 · 双击锁定鼠标 · V 切换视角');
    root.dataset.camera=mode;
    document.querySelectorAll('[data-camera-btn]').forEach((el,i)=>el.setAttribute('aria-pressed',i===mode));
    if($('viewOnly'))$('viewOnly').innerHTML=icon(camI[mode],16)+names[mode];
    state.onCamera?.(mode);
    if(settings.motion==='low')instant=true;
  }
  function direction(){
    const c=Math.cos(ctl.pitch);return axis.set(Math.sin(ctl.yaw)*c,Math.sin(ctl.pitch),Math.cos(ctl.yaw)*c);
  }
  function updateCamera(dt){
    const smooth=instant||settings.motion==='low'?1:1-Math.exp(-dt*12.5);
    const view=direction();
    if(ctl.mode===2){
      destination.copy(player);destination.y+=board?.16:0;
      camera.position.lerp(destination,smooth);look.copy(camera.position).addScaledVector(view,-1);camera.lookAt(look);
    }else{
      const followed=ctl.mode===1;
      if(!followed)state.overview?.(center);
      const target=followed?player:center;
      const radius=ctl.r*(followed?1:state.framing?.(camera.aspect)??Math.max(1,Math.min(3.15,.86/camera.aspect)));
      destination.copy(target).addScaledVector(view,radius);
      if(board)destination.y=Math.max(.45,destination.y);
      camera.position.lerp(destination,smooth);look.lerp(target,smooth);camera.lookAt(look);
    }
    camera.updateMatrixWorld();instant=false;
  }
  function move(dt){
    const k=(...ids)=>ids.some(id=>keys.has(id))?1:0;
    const x=touchMove.x+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),z=touchMove.y+k('KeyS','ArrowDown')-k('KeyW','ArrowUp');
    const y=k('KeyE','PageUp')-k('KeyQ','PageDown');
    let changed=false;
    if(x||y||z){
      trigger();stop();ctl.moved=true;
      const a=ctl.yaw,c=Math.cos(a),s=Math.sin(a),pitch=ctl.mode===2?ctl.pitch:0;
      const speed=ctl.move*settings.speed*dt*(k('ShiftLeft','ShiftRight')?2.15:1);
      const vx=x*c+z*s*Math.cos(pitch),vz=-x*s+z*c*Math.cos(pitch);
      const step=V(vx,y+z*Math.sin(pitch),vz);if(step.lengthSq()>1)step.normalize();
      player.addScaledVector(step,speed);changed=true;
    }else if(ctl.tracking){
      const {goal,reach,callback}=ctl.tracking,dist=player.distanceTo(goal);
      const step=Math.min(dist,dt*ctl.move*settings.speed*1.75);
      if(dist<=Math.max(reach,step)){
        if(reach<.2)player.copy(goal);
        stop();callback?.();
      }else player.lerp(goal,step/dist);
      changed=true;
    }
    if(changed){clampPlayer(player);state.moving?.(player)}
  }
  function resize(){
    controls();width=Math.max(1,stage.clientWidth);height=Math.max(1,stage.clientHeight);
    const q=settings.quality;
    ratio=Math.min(q==='low'?.89:q==='high'?2:1.6,devicePixelRatio||1,Math.sqrt((q==='high'?4600000:q==='low'?950000:2600000)/(width*height)));
    if(q==='auto')ratio*=autoScale;
    renderer.setPixelRatio(ratio);renderer.setSize(width,height,false);
    camera.aspect=width/height;camera.fov=width<690&&width<height?49:44;
    camera.updateProjectionMatrix();state?.resize?.(width,height,ratio);instant=true;
  }
  function pan(x,y){
    const scale=ctl.r*.00135;
    center.x=clamp(center.x-scale*(x*Math.cos(ctl.yaw)+y*Math.sin(ctl.yaw)),-9,9);
    center.z=clamp(center.z-scale*(-x*Math.sin(ctl.yaw)+y*Math.cos(ctl.yaw)),-7,7);
  }
  function rotate(x,y){
    const factor=settings.sensitivity*.005;
    ctl.yaw-=x*factor;
    ctl.pitch=clamp(ctl.pitch+y*factor*(ctl.mode===2?1:-1),ctl.mode===2?-1.48:board?.08:-1.43,1.51);
  }
  function zoom(v){
    if(ctl.mode===2){player.addScaledVector(direction(),v*2.5);clampPlayer(player);stop();return}
    ctl.r=clamp(ctl.r*Math.exp(v),ctl.mode===1?.8:ctl.min,ctl.max);
  }
  function release(){
    keys.clear();pointers.clear();touchMove.x=touchMove.y=0;
    if($('stickHat'))$('stickHat').style.transform='';
  }
  function time(n){return Math.floor(n/60)+':'+pad(Math.floor(n%60))}
  function scoreKey(){return clock.level+''}
  function score(){
    const n=clock.attempts;return n>2?1:n>0?2:3;
  }
  function finish(summary){
    if(clock.won||clock.sandbox)return;
    const grade=score(),id=scoreKey(),best=progress.scores[id]||{};
    progress.scores[id]={grade:Math.max(grade,best.grade||0),time:Math.min(best.time??Infinity,clock.elapsed)};
    clock.won=true;save();sound('finish');stop();
    const last=clock.level+1===state.levels.length;
    modal('任务完成', '<div class="rating">'+[0,1,2].map(i=>'<span class="'+(i<grade?'lit':'')+'">'+icon('star',39)+'</span>').join('')+'</div>'+
      '<h3>'+state.levels[clock.level].name+'</h3><p>'+summary+'</p><div class="metrics"><span>用时 '+time(clock.elapsed)+'</span><span>失误 '+clock.attempts+'</span><span>最佳 '+time(progress.scores[id].time)+'</span></div>'+
      '<div class="dual"><button data-do="reset">重新挑战</button><button class="primary" data-do="'+(last?'map':'next')+'">'+(last?'任务图谱':'下一关')+icon('next')+'</button></div>','finish');
  }
  function mistake(hint,limit=0){
    if(clock.sandbox||clock.won)return;
    trigger();clock.attempts++;sound('fail');message(hint,'warn',3500);
    if(limit&&clock.attempts>=limit){
      clock.won=true;stop();
      modal('本次任务中止','<h3>'+state.levels[clock.level].name+'</h3><p>'+hint+'</p><p>'+state.levels[clock.level].tip+'</p>'+
        '<div class="dual"><button data-do="map">任务图谱</button><button class="primary" data-do="reset">'+icon('reset')+'重新挑战</button></div>','retry');
    }
  }
  function modal(title,html,kind=''){
    release();
    if(document.pointerLockElement===canvas)document.exitPointerLock?.();
    clock.paused=true;
    dialog.dataset.kind=kind;
    dialog.innerHTML='<header><h2>'+title+'</h2>'+button('close','关闭','close')+'</header><section>'+html+'</section>';
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  function close(){
    if(dialog.open)dialog.close();
    clock.paused=false;lastTime=performance.now();release();canvas.focus({preventScroll:true});
  }
  function setPanel(title,html,key=''){
    const node=$('panel');
    if(!title){
      node.hidden=true;node.replaceChildren();node.dataset.kind='';root.removeAttribute('data-dock');return;
    }
    node.dataset.kind=key;node.hidden=false;root.dataset.dock=key;
    node.innerHTML='<header><h2>'+title+'</h2>'+button('panel-close','关闭面板','close')+'</header><section>'+html+'</section>';
    node.scrollTop=0;
  }
  function levels(){
    const n=Object.keys(progress.scores).length;
    modal('任务图谱','<div class="mapHead"><span>已完成 '+n+' / '+state.levels.length+'</span><button class="soft" data-do="free">'+icon('compass',17)+'自由探索</button></div>'+
      '<div class="mapGrid">'+state.levels.map((l,i)=>{
        const r=progress.scores[i];
        return '<button class="level '+(clock.level===i&&!clock.sandbox?'current':'')+'" data-do="level-'+i+'"><span><em>'+pad(i+1)+'</em>'+
          (r?'<span class="award">'+'★'.repeat(r.grade)+' · '+time(r.time)+'</span>':l.mode)+'</span><b>'+l.name+'</b><small>'+l.text+'</small></button>';
      }).join('')+'</div><a class="labLink" href="lab.html">'+icon('lab',17)+(board?'电路与 IC 实验室':'物理实验室')+' ↗</a>','map');
  }
  function prefs(){
    const opts=(name,label,options)=>'<label>'+label+'<select data-setting="'+name+'">'+options.map(([v,n])=>'<option value="'+v+'" '+(settings[name]==v?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
    modal('设置','<div class="form">'+
      opts('theme','主题',[['day','日间'],['night','夜间'],['auto','跟随系统']])+
      opts('font','界面字号',[[14,'小 · 14 px'],[16,'标准 · 16 px'],[18,'大 · 18 px'],[20,'特大 · 20 px']])+
      opts('size','默认窗口大小',[['small','紧凑 · 960'],['regular','标准 · 1280'],['wide','宽屏 · 1632']])+
      opts('quality','画面精度',[['auto','动态调整'],['high','画质优先'],['low','性能优先']])+
      opts('controls','触屏摇杆',[['auto','自动识别'],['yes','始终显示'],['no','关闭']])+
      opts('speed','漫游速度',[[.55,'精细 · 0.55×'],[1,'标准 · 1×'],[1.7,'快速 · 1.7×']])+
      opts('sensitivity','转向灵敏度',[[.55,'低'],[1,'标准'],[1.65,'高']])+
      opts('motion','动态效果',[['full','完整'],['low','减少']])+
      '<label>显示场景标记<input type="checkbox" data-setting="marks" '+(settings.marks?'checked':'')+'></label>'+
      '<label>操作音效<input type="checkbox" data-setting="sfx" '+(settings.sfx?'checked':'')+'></label></div>'+
      '<small class="subtle">窗口大小在下次打开桌面版时生效。网页会适应可用空间。</small>'+
      '<div class="release"><b>'+E.title+'</b><span>版本号 '+E.version+'</span><span>更新日期 '+(E.releases[E.version]?.date||'待确认')+'</span></div>'+
      '<div class="dual"><a target="_blank" rel="noopener noreferrer" href="'+project+'">作者 Etherealnymph ↗</a><button data-eth-update="'+app+'" data-installed="'+E.version+'">检查更新</button></div>','settings');
  }
  function guide(){
    modal('漫游指南','<h3>'+state.levels[clock.level].name+'</h3><p>'+state.levels[clock.level].tip+'</p>'+state.guide()+
      '<div class="guideRows">'+[
        ['拖动 / 滚轮','环视与缩放，双指捏合也可缩放'],['W A S D','前后左右移动，也可用方向键'],['Q / E','下降 / 上升，按住 Shift 加速'],['V / C','切换视角 / 回到全局中心'],['右键拖动','平移全局视角'],['双击场景','第一视角锁定鼠标，Esc 退出'],['F / 空格','执行当前动作'],['H / M','显隐界面 / 任务图谱'],['R / P','重新挑战 / 暂停']
      ].map(([k,t])=>'<div><b>'+k+'</b><span>'+t+'</span></div>').join('')+'</div><p>触屏可用左下摇杆移动，右侧箭头控制升降。点场景中的标记就会自动靠近，手动移动可中断导航。</p><a class="labLink" href="lab.html">'+icon('lab')+'打开原实验室 ↗</a>','help');
  }
  function pause(){
    modal('已暂停','<h3>'+state.levels[clock.level].name+'</h3><p>用时 '+time(clock.elapsed)+'　失误 '+clock.attempts+'</p><button class="primary wide" data-do="close">'+icon('play')+'继续漫游</button><div class="dual"><button data-do="reset">重新挑战</button><button data-do="map">任务图谱</button></div><div class="dual"><button data-do="help">漫游指南</button><button data-do="settings">设置</button></div>','pause');
  }
  function load(i,sandbox=false){
    close();stop();setPanel();clearMarks();release();
    if(!Number.isInteger(i)||!state.levels[i])i=0;
    Object.assign(clock,{level:i,elapsed:0,started:false,won:false,play:0,attempts:0,sandbox});
    if(!sandbox){progress.last=i;save()}
    ctl.moved=false;ctl.stationary=false;center.set(0,0,0);
    const l=state.levels[i];
    root.dataset.sandbox=sandbox?'1':'0';
    root.dataset.level=String(i+1);
    $('sectionNo').textContent=sandbox?'':pad(i+1)+' / '+pad(state.levels.length);
    $('missionName').textContent=l.name;
    $('modeName').textContent=sandbox?'自由探索':l.mode;
    $('toast').hidden=true;
    state.load(i,sandbox);cameraMode(0,true);instant=true;updateCamera(.05);state.hud?.();
    stage.classList.remove('bare');
  }
  function screen(){
    try{
      const p=document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen?.();
      if(!p)message('当前窗口不支持全屏。');else p.catch(()=>message('当前窗口不支持全屏。'));
    }catch{message('当前窗口不支持全屏。')}
  }
  function sfx(){
    const b=$('speaker');b.innerHTML=icon(settings.sfx?'volume':'mute');
    b.setAttribute('aria-pressed',settings.sfx);b.setAttribute('aria-label',settings.sfx?'关闭音效':'开启音效');
  }
  function act(action,el){
    if(!action)return;
    if(action!=='sound'&&action!=='go')sound('tap');
    if(action.startsWith('level-'))return load(+action.slice(6));
    if(action.startsWith('view-'))return cameraMode(+action.slice(5),action==='view-0');
    switch(action){
      case 'map':return levels();
      case 'close':return close();
      case 'free':return load(clock.level,true);
      case 'next':return load((clock.level+1)%state.levels.length);
      case 'reset':return load(clock.level,clock.sandbox);
      case 'settings':return prefs();
      case 'help':return guide();
      case 'pause':return pause();
      case 'sound':settings.sfx=!settings.sfx;save();sfx();sound('ok');return;
      case 'full':return screen();
      case 'hud':stage.classList.toggle('bare');if(stage.classList.contains('bare'))setPanel();return;
      case 'home':return cameraMode(0,true);
      case 'cycle':return cameraMode((ctl.mode+1)%3);
      case 'panel-close':return setPanel();
      case 'stop':stop();return;
      default:return state.action?.(action,el);
    }
  }
  function objective(text,count){
    if($('objective').innerHTML!==text)$('objective').innerHTML=text;
    if(count!==undefined&&$('progress').innerHTML!==count)$('progress').innerHTML=count;
  }
  function actionButton(title,i='scan',desc=''){
    const el=$('go');
    if(el.dataset.title===title&&el.dataset.shape===i&&el.dataset.desc===desc)return;
    el.dataset.title=title;el.dataset.shape=i;el.dataset.desc=desc;
    el.innerHTML=icon(i,20)+'<span>'+title+(desc?'<small>'+desc+'</small>':'')+'</span><kbd>F</kbd>';
    el.setAttribute('aria-label',title);
  }
  function inputs(){
    document.addEventListener('click',e=>{
      const marker=e.target.closest('[data-node]');
      if(marker&&!clock.paused){state.node?.(marker.dataset.node);return}
      const el=e.target.closest('[data-do]');if(el&&!el.disabled)act(el.dataset.do,el);
    });
    dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
    });
    dialog.addEventListener('change',e=>{
      const n=e.target.dataset.setting;
      if(!n)return;
      settings[n]=e.target.type==='checkbox'?e.target.checked:['speed','sensitivity','font'].includes(n)?Number(e.target.value):e.target.value;
      theme();save();sfx();
      if(n==='quality'){autoScale=1;resize();state.quality?.()}
    });
    document.addEventListener('fullscreenchange',()=>{resize()});
    document.addEventListener('pointerlockchange',()=>locked=document.pointerLockElement===canvas);
    canvas.addEventListener('dblclick',()=>{
      if(ctl.mode===2&&!locked&&canvas.requestPointerLock)try{canvas.requestPointerLock()?.catch?.(()=>{})}catch{}
    });
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('wheel',e=>{e.preventDefault();if(!clock.paused)zoom(clamp(e.deltaY*.0013,-.45,.45))},{passive:false});
    canvas.addEventListener('pointerdown',e=>{
      if(clock.paused)return;
      e.preventDefault();canvas.focus({preventScroll:true});
      if(locked)return;
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:0,pan:e.button===2||e.button===1});
      if(pointers.size>1)for(const p of pointers.values())p.moved=50;
    });
    canvas.addEventListener('pointermove',e=>{
      if(clock.paused||locked)return;
      const p=pointers.get(e.pointerId);if(!p)return;
      const dx=e.clientX-p.x,dy=e.clientY-p.y;
      const second=Array.from(pointers.values()).find(b=>b!==p);
      if(second){
        const d=Math.hypot(second.x-p.x,second.y-p.y),l=Math.hypot(second.x-e.clientX,second.y-e.clientY);
        if(d>6&&l>6)zoom(Math.log(d/l));
        if(ctl.mode===0)pan(dx/2,dy/2);
      }else if(p.pan&&ctl.mode===0)pan(dx,dy);
      else rotate(dx,dy);
      p.x=e.clientX;p.y=e.clientY;p.moved+=Math.hypot(dx,dy);
    });
    document.addEventListener('mousemove',e=>{if(locked&&!clock.paused)rotate(e.movementX,e.movementY)});
    canvas.addEventListener('pointerup',e=>{
      const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);
      if(locked){act('go');return}
      if(!p||p.moved>7||p.pan||clock.paused)return;
      const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();
      ray.setFromCamera({x:(e.clientX-rect.left)/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2},camera);
      state.pick?.(ray,e);
    });
    for(const ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>pointers.delete(e.pointerId));
    const stick=$('stick');
    const slide=e=>{
      if(!stick.hasPointerCapture(e.pointerId))return;
      const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.5;
      const span=r.width*.37,k=1/Math.max(span,Math.hypot(x,y));
      touchMove.x=x*k;touchMove.y=y*k;
      $('stickHat').style.transform='translate('+x*k*span+'px,'+y*k*span+'px)';
    };
    stick.addEventListener('pointerdown',e=>{e.preventDefault();stick.setPointerCapture(e.pointerId);slide(e)});
    stick.addEventListener('pointermove',slide);
    const centerStick=()=>{touchMove.x=touchMove.y=0;$('stickHat').style.transform=''};
    for(const name of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(name,centerStick);
    stage.querySelectorAll('[data-hold]').forEach(b=>{
      b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.hold)});
      for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,()=>keys.delete(b.dataset.hold));
    });
    window.addEventListener('keydown',e=>{
      if(clock.paused||e.metaKey||e.altKey||e.ctrlKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
      if(e.code==='Space'&&e.target.closest?.('button')&&e.target.matches(':focus-visible'))return;
      const action=({Escape:$('panel').hidden?'pause':'panel-close',KeyP:'pause',KeyR:'reset',KeyH:'hud',KeyM:'map',KeyC:'home',KeyV:'cycle',KeyF:'go',Space:'go',F1:'help'})[e.code];
      if(action){e.preventDefault();if(!e.repeat)act(action);return}
      if(['KeyW','KeyS','KeyA','KeyD','KeyE','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','ShiftLeft','ShiftRight'].includes(e.code)){
        e.preventDefault();keys.add(e.code);
      }else if(!e.repeat)state.key?.(e.code);
    });
    window.addEventListener('keyup',e=>keys.delete(e.code));
    window.addEventListener('blur',release);
    document.addEventListener('visibilitychange',()=>{
      release();frozen=document.hidden;
      if(frozen){if(ac&&ac.state==='running')ac.suspend().catch(()=>{})}
      else{lastTime=performance.now();if(ac&&settings.sfx)ac.resume().catch(()=>{})}
    });
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();frozen=true;message('图形上下文正在恢复…','warn',15000)});
    canvas.addEventListener('webglcontextrestored',()=>{frozen=false;resize();message('场景已恢复')});
    new ResizeObserver(resize).observe(stage);
  }
  function hud(){
    $('hud').innerHTML=
      '<header id="top"><div class="logo"><img alt="" src="'+(board?'assets/icon.svg':'art/icon.svg')+'"><span>'+title+'</span></div>'+
      '<button id="mapLink" data-do="map" title="任务图谱 M">'+icon('map',17)+'<span>任务图谱</span>'+icon('down',14)+'</button>'+
      '<div class="views" aria-label="视角">'+names.map((n,i)=>'<button data-camera-btn data-do="view-'+i+'" title="'+n+'">'+icon(camI[i],16)+'<span>'+n+'</span></button>').join('')+'</div>'+
      '<button id="viewOnly" data-do="cycle" aria-label="切换视角"></button>'+
      '<div class="mainTools">'+button('help','漫游指南','help')+'<button class="circle secondary" id="speaker" title="音效" data-do="sound"></button>'+
      button('hud','隐藏界面','hide','secondary')+button('full','全屏','full','secondary')+button('settings','设置','settings')+button('pause','暂停','pause')+
      '</div></header>'+
      '<section id="mission"><div class="serial"><i></i><b id="modeName"></b><span id="sectionNo"></span><div id="progress"></div></div>'+
      '<button class="missionTitle" data-do="map"><h1 id="missionName"></h1>'+icon('down',16)+'</button><div id="objective"></div></section>'+
      '<div id="side"></div><div id="workspace"></div>'+
      '<div id="bottom"><div id="instruments"></div><div id="command"><div id="actions"></div><button id="go" class="primary" data-do="go"></button></div></div>'+
      '<div id="foot"><div id="status"></div><div class="hotkeys"><kbd>WASD</kbd>移动　<kbd>Q E</kbd>升降　拖动环视　滚轮缩放　<kbd>V</kbd>视角</div><div id="coord"></div></div>'+
      '<div id="stick" aria-label="移动摇杆"><i></i><span id="stickHat"></span></div>'+
      '<div id="rise"><button aria-label="上升" data-hold="KeyE">'+icon('up')+'</button><button aria-label="下降" data-hold="KeyQ">'+icon('down')+'</button></div>'+
      '<div id="reticle"></div><button id="abort" data-do="stop">'+icon('close',14)+'中止导航</button>'+
      '<div id="toast" role="status" aria-live="polite" hidden></div><aside id="panel" hidden></aside>';
    stage.insertAdjacentHTML('beforeend',button('hud','显示界面','eye','revealHUD'));
    sfx();
  }
  function tick(now){
    if(disposed)return;
    if(frozen){requestAnimationFrame(tick);return}
    const elapsed=(now-lastTime)/1000;
    if(elapsed<(clock.paused?.05:settings.quality==='low'?.029:.011)){requestAnimationFrame(tick);return}
    lastTime=now;const dt=clamp(elapsed,0,.075);clock.dt=dt;
    if(!clock.paused){
      clock.t+=dt;clock.play+=dt;
      if(clock.started&&!clock.won)clock.elapsed+=dt;
      move(dt);state.step?.(dt);
    }
    updateCamera(dt);state.paint?.(clock.paused?0:dt);
    renderer.render(scene,camera);placeMarks();
    if(now-statsTime>80){
      statsTime=now;state.hud?.();
      $('coord').textContent=['X','Y','Z'].map((a,i)=>a+' '+[player.x,player.y,player.z][i].toFixed(1)).join('   ')+' '+(board?'':'m');
    }
    if(!clock.paused&&elapsed<.45){
      frames++;windowTime+=elapsed;
      if(windowTime>1.6){
        clock.fps=frames/windowTime;
        if(settings.quality==='auto'&&clock.t>2){
          let next=autoScale;
          if(clock.fps<35)next=Math.max(.63,autoScale-.1);
          if(clock.fps>56)next=Math.min(1,autoScale+.05);
          if(Math.abs(next-autoScale)>.01){autoScale=next;resize()}
        }
        frames=0;windowTime=0;
      }
    }
    if(!live){live=true;$('loading').hidden=true;root.dataset.ready='true'}
    requestAnimationFrame(tick);
  }
  function start(game){
    state=game;
    try{
      hud();inputs();theme();resize();game.init();load(progress.last);
      tick(performance.now());
    }catch(error){unavailable(error);throw error}
  }
  return {T,$,V,clamp,tau,rnd,color,lerp,pad,icon,button,scene,renderer,camera,canvas,player,ctl,clock,settings,progress,theme,save,
    mark,clearMarks,message,sound,trigger,stop,navigate,followPoint,cameraMode,act,modal,close,setPanel,objective,actionButton,finish,mistake,start,load,
    get width(){return width},get height(){return height},get ratio(){return ratio},get current(){return state}};
})();
