(function(T){
  'use strict';
  const $=id=>document.getElementById(id);
  const all=selector=>document.querySelectorAll(selector);
  const hide=(id,value=true)=>{$(id).hidden=value;};
  const write=(id,s)=>{if($(id).textContent!==String(s))$(id).textContent=s;};
  const pad=n=>String(n).padStart(2,'0');
  function stamp(time) {
    const n=Math.round(time*1000);
    return pad(Math.floor(n/60000))+':'+pad(Math.floor(n/1000)%60)+'.'+String(n%1000).padStart(3,'0');
  }
  const prefs={quality:'auto',fps:false,sound:true,music:true,track:0,times:[],splits:[]};
  const store='tide-rush-v1';
  try {Object.assign(prefs,JSON.parse(localStorage.getItem(store))||{});}catch{}
  function save(){try{localStorage.setItem(store,JSON.stringify(prefs));}catch{}}
  const audio=new T.AudioEngine();
  const held=new Set(),touch=new Map(),coarse=matchMedia('(pointer:coarse)');
  const panel=$('panel');
  let view,path,race,mode='menu',previous='race',lost=false;
  let countdown=0,hintUntil=0,last=0,pool=0,frames=0,frameStart=0,lowFrames=0,fastFrames=0;
  const tick=1/120;
  // Interpolate the two most recent simulation states, including above 120 Hz.
  const poses=Array.from({length:6},()=>({}));
  const lastPose=Array.from({length:6},()=>({}));
  const interpolated=['s','x','h','speed','side','roll'];
  function snapshot(){
    Object.assign(lastPose[0],race.player);
    race.rivals.forEach((b,i)=>Object.assign(lastPose[i+1],b));
  }
  function sample(){
    const f=pool/tick;
    function pose(b,i){
      const a=lastPose[i],v=poses[i];
      Object.assign(v,b);
      for(const key of interpolated)v[key]=T.mix(a[key],b[key],f);
      if(b.trick)v.spin=T.mix(a.spin||0,b.spin,f);
      return v;
    }
    return {...race,player:pose(race.player,0),rivals:race.rivals.map((b,i)=>pose(b,i+1))};
  }
  function release(){
    held.clear();touch.clear();
    all('.pressed').forEach(e=>e.classList.remove('pressed'));
  }
  function readInput(){
    const heldKey=(...codes)=>codes.some(c=>held.has(c)||[...touch.values()].includes(c));
    return {steer:+heldKey('KeyD','ArrowRight')-heldKey('KeyA','ArrowLeft'),gas:coarse.matches||heldKey('KeyW','ArrowUp'),
      brake:heldKey('KeyS','ArrowDown'),boost:heldKey('Space','ShiftLeft','ShiftRight')};
  }
  function syncPrefs(){
    $('soundOn').checked=prefs.sound;$('music').checked=prefs.music;$('showFps').checked=prefs.fps;
    hide('fps',!prefs.fps);
    $('audio').querySelector('use').setAttribute('href',prefs.sound?'#sound':'#mute');
    $('audio').setAttribute('aria-label',prefs.sound?'关闭声音':'开启声音');
    all('[data-mode]').forEach(b=>{
      const active=b.dataset.mode===prefs.quality;
      b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));
    });
    write('qualityInfo',{
      auto:'根据帧率调节渲染分辨率，让驾驶更流畅。',
      eco:'限制渲染分辨率，降低倒影更新频率，适合低功耗设备。',
      high:'提高渲染分辨率，每帧更新水面倒影。适合高性能显卡。'
    }[prefs.quality]);
    audio.set(prefs.sound,prefs.music,prefs);
    for(const slider of all('#mix input'))slider.disabled=!prefs.sound||(!prefs.music&&slider.id==='musicLevel');
    $('music').disabled=!prefs.sound;
    save();
  }
  function choose(i) {
    prefs.track=(i+T.tracks.length)%T.tracks.length;
    path=T.course(prefs.track);
    view.setCourse(path);
    write('name',path.name);write('index',pad(path.id+1));
    write('level',path.level);write('length',(path.length/1000).toFixed(1)+' KM');
    write('best',prefs.times[path.id]?stamp(prefs.times[path.id]):'--:--.---');
    all('.steps i').forEach((b,k)=>b.classList.toggle('on',k===path.id));
    race=T.start(path);
    save();
  }
  function close(){if(panel.open)panel.close();}
  function show(page){
    for(const id of ['help','settings','paused','result'])hide(id,page!==id);
    hide('back',page==='result');
    if(!panel.open)panel.showModal();
    const first=page==='paused'?'resume':page==='result'?'again':'back';
    $(first).focus({preventScroll:true});
  }
  function dismiss(){
    if(mode==='finish')home();
    else if(mode==='pause'){
      if($('paused').hidden)show('paused');else resume();
    }else close();
  }
  function layout(isMenu){
    hide('menu',!isMenu);hide('options',!isMenu);hide('hud',isMenu);
    document.body.className=isMenu?'':'driving';
    release();close();view.refresh=true;view.burst=0;pool=0;last=0;
    frameStart=performance.now();frames=0;
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  }
  function home(){
    mode='menu';race=T.start(path);
    write('best',prefs.times[path.id]?stamp(prefs.times[path.id]):'--:--.---');
    layout(true);
  }
  function run(free){
    race=T.start(path,free);mode='countdown';layout(false);
    hide('position',free);
    write('mode',free?'自由航行':path.name);
    countdown=free?1.25:3.24;
    write('count',free?'启航':'3');audio.sound('count');
    hide('hint');hide('target');hide('tips',false);
    hintUntil=0;write('split','');snapshot();
    view.camX=view.boost=view.altitude=view.bank=0;
    view.camSlope=path.slope(0);
    hud();
  }
  function pause(){
    if(mode!=='race'&&mode!=='countdown')return;
    previous=mode;mode='pause';release();audio.update(mode,race);show('paused');
  }
  function resume(){
    if(lost)return;
    mode=previous;last=0;frameStart=performance.now();frames=0;release();close();
  }
  function finish(){
    mode='finish';release();audio.update(mode,race);
    const t=race.player.finish;
    const pb=!race.free && (!prefs.times[path.id] || t<prefs.times[path.id]);
    if(pb){prefs.times[path.id]=t;prefs.splits[path.id]=race.splits;save();}
    write('resultTitle',race.free?'航行完成':race.rank===1?'冠军！':'第 '+race.rank+' 名');
    write('resultTrack',path.name+'　 /　'+(path.length/1000).toFixed(1)+' KM');
    write('finalTime',stamp(t));
    write('record',race.free?'自由航行':pb?'刷新个人最佳':'个人最佳　'+stamp(prefs.times[path.id]));
    $('stats').replaceChildren();
    for(const [title,val] of [['穿门',race.passed+' / '+path.gates.length],['最高连击',race.streak],['腾空落水',race.jumps]]) {
      const a=document.createElement('div'),b=document.createElement('b');
      a.textContent=title;b.textContent=val;a.append(b);$('stats').append(a);
    }
    show('result');
  }
  function message(s,seconds=1.25){
    write('hint',s);hide('hint',false);
    hintUntil=race.time+seconds;
  }
  function events(){
    for(const e of race.events){
      audio.sound(e.type);
      switch(e.type) {
        case 'hit':message('撞击减速',.75);break;
        case 'gate':case 'perfect':message((e.type==='perfect'?'正中门心':'成功穿门')+'　+'+e.value+' 能量');break;
        case 'miss':message('错过拱门',.72);break;
        case 'jump':message('按住冲刺，空翻！',.5);break;
        case 'roll':message('空中翻滚！',1.28);break;
        case 'land':view.burst=1;message('落水加速　+'+e.value+' 能量');break;
        case 'finish':finish();break;
      }
    }
    if(!race.free && race.events.length && !race.done){
      const i=race.gate-1,best=prefs.splits[path.id]?.[i];
      if(best){
        const diff=race.splits[i]-best;
        write('split','对比最佳  '+(diff>=0?'+':'')+diff.toFixed(2)+' s');
        $('split').style.color=diff>0?'#ffbca6':'#86fff3';
      }
    }
    race.events.length=0;
  }
  function hud(){
    const p=race.player,progress=p.s/path.length;
    write('rank',race.rank);write('time',stamp(p.finish||race.time));
    write('done',Math.floor(progress*100)+'%');
    write('rest','剩余 '+Math.ceil(path.length-p.s)+' m');
    $('progress').style.transform='scaleX('+progress+')';
    write('speed',Math.round(p.speed*3.6));
    write('power',Math.floor(race.energy));
    $('charge').style.transform='scaleX('+race.energy*.01+')';
    write('gateCount',race.passed+' / '+path.gates.length);
    write('combo',race.combo>1?'×'+race.combo:'');
    document.body.classList.toggle('boost',!!p.boost);
    document.body.classList.toggle('crash',p.hit>.74);
    hide('draft',race.draft<.68);
    hide('tips',race.time>4.2);
    hide('hint',race.time>=hintUntil);
    const gate=path.gates[race.gate];
    const dist=gate?gate.s-p.s:path.length-p.s;
    hide('target',dist<17||mode!=='race'||race.time<.73);
    if(!$('target').hidden){
      const v=view.project(gate||{s:path.length,x:0,r:18});
      const x=(v.x+1)*50;
      $('target').style.left=T.clamp(x,6,94)+'%';
      $('target').style.top=T.clamp((1-v.y)*50-1,23,58)+'%';
      $('target').className=x<6?'l':x>94?'r':'';
      write('distance',(gate?'':'终点 ')+Math.ceil(dist)+' m');
    }
  }
  function advance(dt){
    if(mode==='countdown'){
      const prev=countdown;
      countdown-=dt;
      if(countdown<=0){
        mode='race';write('count','GO!');audio.sound('go');return;
      }
      const n=Math.min(3,Math.ceil(countdown));
      if(!race.free && n!==Math.min(3,Math.ceil(prev))){
        write('count',n);audio.sound('count');
      }
    }else if(mode==='race'){
      const input=readInput();
      pool+=dt;
      while(pool>=tick&&!race.done){snapshot();T.step(race,input,tick);pool-=tick;}
      if(race.time>.68)write('count','');
      events();
    }
  }
  function monitor(t){
    frames++;
    const elapsed=t-frameStart;
    if(elapsed<1150)return;
    const fps=frames*1000/elapsed;
    if(prefs.fps)write('fps',Math.round(fps)+' FPS  ·  '+$('lake').width+' × '+$('lake').height);
    if(prefs.quality==='auto' && !panel.open){
      lowFrames=fps<47?lowFrames+1:0;
      fastFrames=fps>57?fastFrames+1:0;
      const prev=view.scale;
      if(lowFrames>=2){view.scale=Math.max(.72,prev-.1);lowFrames=0;}
      if(fastFrames>=5){view.scale=Math.min(1,prev+.07);fastFrames=0;}
      if(prev!==view.scale)view.resize();
    }
    frameStart=t;frames=0;
  }
  function frame(t){
    requestAnimationFrame(frame);
    if(lost||document.hidden||mode==='pause'||mode==='finish')return;
    const dt=last?T.clamp((t-last)*.001,0,.15):0;last=t;
    advance(dt);
    view.draw(mode==='race'?sample():race,mode==='menu',dt);
    if(mode!=='menu')hud();
    audio.update(mode,race);
    monitor(t);
  }
  function resize(){
    if(!view||lost)return;
    view.resize(prefs.quality);view.draw(race,mode==='menu',0);
    if(mode!=='menu')hud();
  }
  function start(){
    try{
      view=new T.View($('lake'));
      audio.set(prefs.sound,prefs.music,prefs);
      audio.controls(prefs,save,'引擎');syncPrefs();choose(prefs.track);resize();
      $('lake').addEventListener('webglcontextlost',e=>{
        e.preventDefault();lost=true;pause();writeError('正在恢复图形设备…');
      });
      $('lake').addEventListener('webglcontextrestored',()=>{
        lost=false;resize();hide('loading');
      });
      requestAnimationFrame(()=>{
        if(!lost)hide('loading');
        frameStart=performance.now();requestAnimationFrame(frame);
      });
    }catch(e){
      console.error(e);
      writeError('画面加载失败，请用开启硬件加速的新版 Chrome 或 Edge 打开。');
    }
  }
  function writeError(text){
    hide('loading',false);$('loading').querySelector('b').textContent=text;
  }
  document.addEventListener('pointerdown',()=>audio.unlock(),{passive:true});
  document.addEventListener('click',e=>{if(e.target.closest('button'))audio.sound('click');});
  const actions={
    play:()=>run(false),free:()=>run(true),guide:()=>show('help'),prev:()=>choose(path.id-1),next:()=>choose(path.id+1),
    config:()=>show('settings'),pauseSettings:()=>show('settings'),back:dismiss,
    pauseGame:pause,resume,restart:()=>run(race.free),exit:home,home,again:()=>run(race.free),
    nextRace:()=>{const free=race.free;choose(path.id+1);run(free);},
    audio:()=>{prefs.sound=!prefs.sound;syncPrefs();audio.unlock();},
    fullscreen:async()=>{
      try{
        if(document.fullscreenElement)await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      }catch{hide('fullscreen');}
    }
  };
  for(const [id,fn] of Object.entries(actions))$(id).addEventListener('click',fn);
  if(!document.fullscreenEnabled)hide('fullscreen');
  document.addEventListener('fullscreenchange',()=>{
    const full=!!document.fullscreenElement;
    $('fullscreen').querySelector('use').setAttribute('href',full?'#exitfull':'#full');
    $('fullscreen').setAttribute('aria-label',full?'退出全屏':'进入全屏');
  });
  panel.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  for(const [id,key] of [['showFps','fps'],['soundOn','sound'],['music','music']]){
    $(id).addEventListener('change',()=>{
      prefs[key]=$(id).checked;syncPrefs();audio.unlock();
      if(key==='music'&&prefs.music)audio.preview('musicLevel');
    });
  }
  all('[data-mode]').forEach(b=>b.onclick=()=>{
    prefs.quality=b.dataset.mode;view.scale=1;syncPrefs();resize();
  });
  all('[data-key]').forEach(b=>{
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);b.classList.add('pressed');touch.set(e.pointerId,b.dataset.key);};
    b.onlostpointercapture=e=>{touch.delete(e.pointerId);b.classList.remove('pressed');};
    b.oncontextmenu=e=>e.preventDefault();
  });
  window.addEventListener('keydown',e=>{
    if(!view||e.altKey||e.ctrlKey||e.metaKey)return;
    const code=e.code;
    if(!e.repeat)audio.unlock();
    if(panel.open)return;
    if(mode==='menu'){
      if(e.repeat)return;
      if(code==='ArrowLeft'||code==='ArrowRight')choose(path.id+(code==='ArrowLeft'?-1:1));
      else if(code==='Enter'&&e.target===document.body)run(false);
      return;
    }
    if(code==='Escape'||code==='KeyP'){e.preventDefault();if(!e.repeat)pause();return;}
    if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyS','KeyW','ShiftLeft','ShiftRight'].includes(code)){
      e.preventDefault();held.add(code);
    }
  });
  window.addEventListener('keyup',e=>held.delete(e.code));
  window.addEventListener('blur',()=>{pause();release();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pause();audio.update('pause',race);release();}
    last=0;
  });
  window.addEventListener('resize',resize);
  start();
})(window.Tide);
