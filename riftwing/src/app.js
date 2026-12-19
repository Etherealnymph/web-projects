(function(){
  'use strict';
  const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
  const doc=document.documentElement,body=document.body;
  const prefsKey='riftwing.profile.v1',webview=window.chrome?.webview;
  const sys=matchMedia('(prefers-color-scheme: light)'),coarse=matchMedia('(pointer: coarse)');
  const defaults={theme:'night',font:1,windowSize:'1440x900',quality:'auto',sensitivity:100,volume:70,music:40,
    shake:!matchMedia('(prefers-reduced-motion: reduce)').matches,cockpit:true,muted:false,mode:'campaign',difficulty:1};
  let records={},stored={};
  try{
    const profile=JSON.parse(localStorage.getItem(prefsKey)||'{}');
    records=profile.records||{};stored=profile.options||{};
  }catch{}
  const opts={...defaults};
  for(const key of Object.keys(defaults)){
    const value=stored[key],field=$(key);
    if(typeof value!==typeof defaults[key])continue;
    if(field?.tagName==='SELECT'&&![...field.options].some(o=>o.value===String(value)))continue;
    if(field?.type==='range'&&(value<Number(field.min)||value>Number(field.max)))continue;
    if(key==='mode'&&!['endless','campaign'].includes(value))continue;
    if(key==='difficulty'&&![0,1,2].includes(value))continue;
    opts[key]=value;
  }
  const sound=new FlightSound(opts);
  let view,hud,game,log,replay,playing=false,speed=1,state='boot',previous='home',touch=coarse.matches;
  let oldTime=0,remainder=0,redraw=true,lock=false,free=false,live=false;
  let xMove=0,yMove=0,shoot=false,click=false,missile=false,tap=false,rocketBase=0;
  const delta={x:0,y:0},mouse={x:innerWidth/2,y:innerHeight/2},keys=new Set();
  const step=1/120,clamp=THREE.MathUtils.clamp;
  const send=s=>{if(webview)webview.postMessage(s);};
  function save(){
    try{localStorage.setItem(prefsKey,JSON.stringify({options:opts,records}));}
    catch{$('storageNote').hidden=false;}
  }
  function applyTheme(){
    const light=opts.theme==='day'||(opts.theme==='auto'&&sys.matches);
    doc.dataset.tone=light?'day':'night';
    send('theme:'+doc.dataset.tone);redraw=true;
  }
  sys.addEventListener('change',applyTheme);
  function resized(){
    view?.resize();hud?.resize();redraw=true;
    mouse.x=innerWidth*.5;mouse.y=innerHeight*.5;
  }
  function toggleIcon(action,label,icon){
    for(const b of all('[data-action="'+action+'"]')){
      b.title=label;b.setAttribute('aria-label',label);
      b.querySelector('use').setAttribute('href','#i-'+icon);
    }
  }
  function showRecord(){
    const key=opts.mode+opts.difficulty;
    $('record').textContent=String(records[key]||0).padStart(6,'0');
  }
  function mark(group,value){
    for(const b of all('#'+group+' [data-value]'))b.setAttribute('aria-pressed',String(b.dataset.value===String(value)));
  }
  function sync(){
    applyTheme();doc.style.setProperty('--font',opts.font);
    for(const item of all('.config select,.config input')){
      if(item.type==='checkbox')item.checked=opts[item.id];
      else item.value=opts[item.id];
      if(item.type==='range')item.previousElementSibling.value=item.value+'%';
    }
    mark('mode',opts.mode);mark('difficulty',opts.difficulty);
    $('objective').textContent=opts.mode==='campaign'?'突破拦截机群，摧毁敌方旗舰。':'迎击不断增援的舰队，挑战最高分。';
    showRecord();
    toggleIcon('sound',opts.muted?'开启声音':'静音',opts.muted?'mute':'sound');
    send('window:'+opts.windowSize);sound.mix();resized();
  }
  function changeSetting(e){
    const input=e.target,key=input.id;
    if(!Object.hasOwn(opts,key))return;
    const val=input.type==='checkbox'?input.checked:typeof opts[key]==='number'?Number(input.value):input.value;
    opts[key]=val;
    if(key==='volume'||key==='music')opts.muted=false;
    if(input.type==='range'){
      input.previousElementSibling.value=val+'%';sound.mix();
      toggleIcon('sound',opts.muted?'开启声音':'静音',opts.muted?'mute':'sound');
    }else sync();
    save();
  }
  $('settings').querySelector('.config').addEventListener('input',changeSetting);
  if(!webview){
    $('sizeNote').textContent='默认大小用于下次打开独立窗口。';
    const launch=document.createElement('button');launch.className='textbtn';launch.textContent='在新窗口打开';
    launch.style.color='var(--accent)';$('sizeNote').append(launch);
    launch.onclick=()=>{
      const [w,h]=opts.windowSize==='max'?[screen.availWidth,screen.availHeight]:opts.windowSize.split('x').map(Number);
      const child=window.open(location.href,'_blank','popup,width='+Math.min(w,screen.availWidth)+',height='+Math.min(h,screen.availHeight));
      if(child)child.opener=null;
      else launch.textContent='请允许此页面打开新窗口';
    };
  }
  if(!doc.requestFullscreen)all('[data-action=fullscreen]').forEach(b=>b.hidden=true);
  document.addEventListener('fullscreenchange',()=>{
    const on=!!document.fullscreenElement;
    toggleIcon('fullscreen',on?'退出全屏':'全屏',on?'exit':'full');resized();
  });
  const pointers=new Map();
  function clearInput(){
    keys.clear();pointers.clear();
    xMove=yMove=delta.x=delta.y=0;shoot=click=missile=tap=false;
    mouse.x=innerWidth*.5;mouse.y=innerHeight*.5;
    $('pad').firstElementChild.style.transform='';
    for(const b of all('#touch .held'))b.classList.remove('held');
  }
  function screenState(to){
    state=to;body.dataset.state=to;body.dataset.touch=String(touch);redraw=true;
    $('boot').hidden=to!=='boot';
    $('hangar').hidden=to!=='home';$('touch').hidden=!(touch&&to==='play');
    $('replay').hidden=to!=='replay';
    $('overlay').hidden=['home','play','boot','replay'].includes(to);
    for(const section of $('overlay').children){
      section.hidden=section.id!==to;
      if(!section.hidden)section.scrollTop=0;
    }
    if(to!=='play'){
      if(document.pointerLockElement)document.exitPointerLock();
      sound.play(false);
    }
    document.activeElement?.blur?.();clearInput();
  }
  function pointerFallback(){
    if(state!=='play'||touch||lock)return;
    if(!free)hud.say('移动鼠标瞄准 · 靠近边缘转向','#daefff',2.1);
    free=true;
  }
  function engage(){
    screenState('play');remainder=0;oldTime=performance.now();free=false;
    sound.unlock();sound.play(true);
    if(touch)return;
    if(!body.requestPointerLock){pointerFallback();return;}
    try{body.requestPointerLock()?.catch(pointerFallback);}catch{pointerFallback();}
  }
  document.addEventListener('pointerlockchange',()=>{
    const was=lock;lock=document.pointerLockElement===body;
    if(lock){
      free=false;delta.x=delta.y=0;
      if(state!=='play')document.exitPointerLock();
    }else if(was&&state==='play')pause();
  });
  document.addEventListener('pointerlockerror',pointerFallback);
  function home(){
    game=new RW.Battle({difficulty:opts.difficulty,endless:opts.mode==='endless'});
    log=null;replay=null;view.place(game,true);hud.reset();showRecord();screenState('home');
  }
  function begin(){
    game=new RW.Battle({difficulty:opts.difficulty,endless:opts.mode==='endless',sequence:Math.floor(Math.random()*4294967296)});
    log=new FlightLog(game);view.place(game,false);hud.reset();engage();
  }
  function pause(){
    if(state!=='play')return;
    $('pausedStage').textContent='第 '+game.stage+' 战　/　'+game.mission;
    screenState('pause');
  }
  function upgrade(){
    screenState('upgrade');
    requestAnimationFrame(()=>{if(state==='upgrade')view.prepare((game.level+1)%3);});
    $('cleared').textContent='第 '+game.stage+' 战完成　/　'+game.score+' 分';
    const cards=$('cards');cards.replaceChildren();
    game.choices.forEach((u,index)=>{
      const card=document.createElement('button');
      card.className='card';card.dataset.choice=index;
      card.innerHTML='<svg class="ico"><use href="#i-'+u.icon+'"/></svg><kbd>'+(index+1)+'</kbd><strong>'+u.title+'</strong><small>'+u.detail+'</small>';
      cards.append(card);
    });
    $('next').textContent='下一战　/　'+['清剿轰炸机群','摧毁敌方旗舰','突破新一轮封锁'][game.level];
  }
  function choose(index){
    if(state!=='upgrade'||!game.choices[index])return;
    game.selectUpgrade(game.choices[index].id);log=new FlightLog(game);view.place(game,false);engage();
  }
  function end(){
    const won=game.phase==='victory',s=game.stats;
    const key=opts.mode+opts.difficulty,best=records[key]||0;
    const elapsed=Math.round(game.totalTime);
    if(s.score>best){records[key]=s.score;save();}
    $('outcome').textContent=game.modeName+'　/　'+RW.difficulties[opts.difficulty].name+'　/　第 '+game.stage+' 战';
    $('resultTitle').textContent=won?'旗舰摧毁，任务完成':'战机被击毁';
    $('points').innerHTML=String(s.score).padStart(6,'0')+(s.score>best?'<em>新纪录</em>':'');
    $('summary').replaceChildren();
    for(const [label,value] of [['击毁',s.kills],['机炮命中率',Math.round(100*s.hits/Math.max(1,s.shots))+'%'],['最高连破',s.best],
      ['完美闪避',s.parries],['发射导弹',s.rockets],['飞行时间',Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0')]]){
      const div=document.createElement('div');div.innerHTML=label+'<b>'+value+'</b>';$('summary').append(div);
    }
    $('advice').textContent=won?'战区已肃清。选择无尽战区，迎击更强的舰队。':
      game.level===2?'主炮即将发射时向侧面闪避。摧毁三座护盾发生器，再攻击反应堆。':
      game.level===1?'粉色鱼雷会追踪你。用机炮将它击毁，或在它靠近时闪避。':
      (touch?'点击寻敌':'按 Q')+'快速转向敌机。左右移动能躲开迎面飞来的炮火。';
    const duration=log.open().length;
    $('watch').hidden=duration<60;
    $('watch').textContent=duration>=1440?'回看最后 12 秒':'回看本关战斗';
    screenState('result');
  }
  function watch(){
    replay=log.open();screenState('replay');speed=1;
    $('rate').textContent='1×';$('progress').max=replay.length;
    jump(0);playback(true);
  }
  function playback(run){
    if(run&&replay.finished)jump(0);
    playing=run;sound.play(run);
    $('replayToggle').textContent=playing?'暂停':replay.finished?'重播':'播放';
  }
  function jump(frame){
    replay.jump(frame);hud.reset();view.place(replay.game,false);redraw=true;
    remainder=0;oldTime=performance.now();
  }
  function review(dt){
    const r=replay,b=r.game;
    if(!playing&&!redraw)return;
    const seconds=playing?dt*speed:0;
    remainder+=seconds;const n=Math.floor(remainder/step);
    r.advance(n);remainder-=n*step;
    const events=b.drain();view.handle(events,b);hud.events(events);
    if(playing){sound.events(events,b.player);sound.tick(b);}
    view.render(b,seconds,!playing);
    const scale=innerHeight*.5/Math.tan(view.camera.fov*Math.PI/360);
    const point={x:innerWidth*.5+(r.control.aimX||0)*scale,y:innerHeight*.5-(r.control.aimY||0)*scale};
    hud.draw(b,seconds,point,touch);
    $('progress').value=r.elapsed;
    $('elapsed').textContent=(r.elapsed/120).toFixed(1)+' / '+(r.length/120).toFixed(1)+' s';
    if(playing&&r.finished)playback(false);
  }
  $('progress').addEventListener('input',e=>{if(replay){jump(Number(e.target.value));playback(false);}});
  function control(action){
    sound.unlock();
    if(action!=='sound')sound.click();
    switch(action){
      case 'watch':watch();break;
      case 'toggleReplay':playback(!playing);break;
      case 'speed':speed=speed===1?.5:speed===.5?2:1;$('rate').textContent=speed+'×';break;
      case 'stopReplay':
        playback(false);replay=null;view.place(game,false);hud.reset();screenState('result');break;
      case 'home':home();break;
      case 'start':case 'retry':begin();break;
      case 'resume':engage();break;
      case 'pause':pause();break;
      case 'settings':case 'manual':previous=state;screenState(action);break;
      case 'back':screenState(previous);break;
      case 'sound':opts.muted=!opts.muted;sync();save();sound.click();break;
      case 'reset':Object.assign(opts,defaults,{mode:opts.mode,difficulty:opts.difficulty});sync();save();break;
      case 'fullscreen':
        (document.fullscreenElement?document.exitFullscreen():doc.requestFullscreen()).catch(()=>{
          const b=document.querySelector('[data-action=fullscreen]');b.title='当前窗口不支持全屏';
        });break;
    }
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.closest('[hidden]'))return;
    if(b.dataset.action)control(b.dataset.action);
    else if(b.dataset.choice!==undefined){sound.unlock();sound.click();choose(+b.dataset.choice);}
    else if(b.dataset.value!==undefined){
      sound.unlock();sound.click();
      if(b.closest('#mode'))opts.mode=b.dataset.value;
      else opts.difficulty=Number(b.dataset.value);
      sync();save();
    }
  });

  const down=k=>Number(keys.has(k));
  function dash(){
    log.command('dash',xMove+down('KeyD')-down('KeyA'),down('KeyR')-down('KeyF'));
  }
  function pulse(){
    if(!log.command('pulse')&&game.phase==='combat')hud.say('脉冲充能　'+Math.floor(game.player.charge)+'%');
  }
  function seek(){
    log.command('track');mouse.x=innerWidth*.5;mouse.y=innerHeight*.5;
  }
  function pressRocket(){missile=true;rocketBase=game.stats.rockets;}
  function releaseRocket(){
    missile=false;
    if(game.stats.rockets===rocketBase){
      tap=true;
      if(game.player.missiles===0)hud.say('正在补充导弹','#ffbe62',.7);
      else if(!game.locked)hud.say('将准星移近目标','#ffbe62',.73);
    }
  }
  document.addEventListener('keydown',e=>{
    const k=e.code;
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(state==='play'){
      if(['Tab','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))e.preventDefault();
      if(e.repeat)return;
      if(k==='KeyP'||k==='Escape'){pause();return;}
      if(k==='KeyM')control('sound');
      keys.add(k);
      if(k==='Space')dash();
      if(k==='KeyE')pulse();
      if(k==='KeyQ')seek();
      if(k==='KeyJ')click=true;
      if(k==='KeyK')pressRocket();
    }else if(state==='replay'&&!e.repeat){
      if(k==='Escape'){e.preventDefault();control('stopReplay');}
      if(k==='Space'||k==='KeyP'){e.preventDefault();control('toggleReplay');}
    }else if(!e.repeat){
      if(k==='Escape'&&['settings','manual'].includes(state)){control('back');return;}
      if((k==='KeyP'||k==='Escape')&&state==='pause'){e.preventDefault();control('resume');return;}
      if(state==='upgrade'&&/^Digit[123]$/.test(k))choose(Number(k.at(-1))-1);
      if(k==='Enter'&&document.activeElement===body){
        const act={home:'start',pause:'resume',result:'retry'}[state];
        if(act){e.preventDefault();control(act);}
      }
    }
  });
  document.addEventListener('keyup',e=>{
    keys.delete(e.code);
    if(state==='play'&&e.code==='KeyK'&&missile)releaseRocket();
  });
  document.addEventListener('contextmenu',e=>{if(state==='play')e.preventDefault();});
  document.addEventListener('mousemove',e=>{
    if(state!=='play'||touch)return;
    if(lock){
      const max=Math.max(310,innerWidth*.39);
      if(Math.abs(e.movementX)>max||Math.abs(e.movementY)>max)return;
      const rad=.00239*opts.sensitivity/100;
      delta.x+=e.movementX*rad;delta.y+=e.movementY*rad;
    }else if(free){mouse.x=e.clientX;mouse.y=e.clientY;}
  });
  function joystick(e){
    const b=$('pad').getBoundingClientRect();
    const x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1;
    const mag=Math.max(.82,Math.hypot(x,y));
    xMove=x/mag;yMove=-y/mag;
    $('pad').firstElementChild.style.transform='translate('+(xMove*70)+'%,'+(-yMove*70)+'%)';
  }
  document.addEventListener('pointerdown',e=>{
    if(state!=='play'){
      if(e.pointerType==='touch'||e.pointerType==='mouse'){
        touch=e.pointerType==='touch';body.dataset.touch=String(touch);
      }
      return;
    }
    if(e.pointerType!=='touch')return;
    if(!touch){touch=true;$('touch').hidden=false;body.dataset.touch='true';}
    const btn=e.target.closest('button,#pad'),action=btn?.id||'look';
    if(action==='pauseTouch')return;
    e.preventDefault();btn?.classList.add('held');
    pointers.set(e.pointerId,{action,x:e.clientX,y:e.clientY});
    if(action==='pad')joystick(e);
    if(action==='fire')shoot=click=true;
    if(action==='rocket')pressRocket();
    if(action==='dash')dash();
    if(action==='track')seek();
    if(action==='pulse')pulse();
  },{passive:false});
  document.addEventListener('pointermove',e=>{
    if(state!=='play'||e.pointerType!=='touch')return;
    const info=pointers.get(e.pointerId);
    if(!info)return;
    if(info.action==='pad')joystick(e);
    if(info.action==='look'||info.action==='fire'||info.action==='rocket'){
      const rad=1.9/Math.max(360,Math.min(innerWidth,innerHeight))*opts.sensitivity/100;
      delta.x+=(e.clientX-info.x)*rad;delta.y+=(e.clientY-info.y)*rad;
      info.x=e.clientX;info.y=e.clientY;
    }
  });
  // Pointer events report only the first down and last up of a mouse chord.
  // Use individual button events so the pilot can fire both weapons together.
  document.addEventListener('mousedown',e=>{
    if(state!=='play'||touch)return;
    if(e.button===0)shoot=click=true;
    if(e.button===2)pressRocket();
  });
  document.addEventListener('mouseup',e=>{
    if(state!=='play'||touch)return;
    if(e.button===0)shoot=false;
    if(e.button===2&&missile)releaseRocket();
  });
  function up(e){
    if(state!=='play'||e.pointerType!=='touch')return;
    const info=pointers.get(e.pointerId);if(!info)return;
    const action=info.action;
    $(action)?.classList.remove('held');pointers.delete(e.pointerId);
    if(action==='pad'){xMove=yMove=0;$('pad').firstElementChild.style.transform='';}
    if(action==='fire')shoot=false;
    if(action==='rocket'&&missile)releaseRocket();
  }
  document.addEventListener('pointerup',up);
  document.addEventListener('pointercancel',up);
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pause();if(state==='replay')playback(false);}
    oldTime=performance.now();redraw=true;
  });
  window.addEventListener('resize',resized);
  function touchStatus(){
    const p=game.player;
    const status=(id,label,ready,waiting)=>{
      const el=$(id),text=el.lastElementChild;
      if(text.textContent!==label)text.textContent=label;
      el.classList.toggle('ready',!!ready);el.classList.toggle('waiting',!!waiting);
    };
    status('rocket','导弹 '+p.missiles,game.lock===1&&p.missiles,!p.missiles);
    status('pulse',p.charge>=100?'脉冲':Math.floor(p.charge)+'%',p.charge>=100,p.charge<100);
    status('dash',p.dashCD>0?p.dashCD.toFixed(1):'闪避',false,p.dashCD>0);
  }
  function fly(dt){
    const w=innerWidth,h=innerHeight,fallback=!touch&&!lock&&free;
    const aim=fallback?mouse:{x:w*.5,y:h*.5};
    const ex=aim.x/w*2-1,ey=aim.y/h*2-1;
    const edge=a=>Math.sign(a)*Math.max(0,Math.abs(a)-.52)**1.5*5.26;
    const scale=Math.tan(view.camera.fov*Math.PI/360);
    const x=clamp(xMove+down('KeyD')-down('KeyA'),-1,1);
    const z=clamp(yMove+down('KeyW')-down('KeyS'),-1,1);
    const turn=1.71*opts.sensitivity/100;
    remainder+=dt;
    const steps=Math.floor(remainder/step);
    if(steps){
      const input={
        dx:delta.x/steps+step*(turn*(down('ArrowRight')-down('ArrowLeft'))+edge(ex)),
        dy:delta.y/steps+step*(turn*(down('ArrowDown')-down('ArrowUp'))+edge(ey)),
        x,z,y:down('KeyR')-down('KeyF'),boost:keys.has('ShiftLeft')||keys.has('ShiftRight')||(touch&&yMove>.87),
        aimX:ex*w/h*scale,aimY:-ey*scale,fire:shoot||keys.has('KeyJ')||click,missile:missile||tap,tap
      };
      for(let i=0;i<steps;i++){log.step(input);input.tap=false;}
      click=tap=false;delta.x=delta.y=0;remainder-=step*steps;
    }
    const events=game.drain();
    view.handle(events,game);hud.events(events);sound.events(events,game.player);sound.tick(game);
    view.render(game,dt);hud.draw(game,dt,aim,touch);
    if(touch)touchStatus();
    if(game.phase==='upgrade')upgrade();
    else if(['defeat','victory'].includes(game.phase))end();
  }
  function frame(now){
    if(!live)return;
    requestAnimationFrame(frame);
    if(document.hidden)return;
    if(state==='home'&&now-oldTime<30&&!redraw)return;
    const dt=clamp((now-oldTime)*.001,0,.096);oldTime=now;
    if(state==='play')fly(dt);
    else if(state==='replay')review(dt);
    else if(state==='home'||redraw){
      view.render(game,dt,state!=='home');
      if(!view.menu)hud.draw(game,0,{x:innerWidth*.5,y:innerHeight*.5},touch);
    }
    redraw=false;
  }
  function fail(msg){
    live=false;screenState('boot');$('loading').textContent=msg;$('reload').hidden=false;
  }
  $('reload').onclick=()=>location.reload();
  $('sky').addEventListener('webglcontextlost',e=>{e.preventDefault();fail('图形设备连接中断，请重新加载。');});
  sync();
  requestAnimationFrame(()=>{
    try{
      game=new RW.Battle();view=new SpaceView($('sky'),opts,game.rocks);hud=new Display($('hud'),view,opts);
      home();view.render(game,.016);oldTime=performance.now();live=true;requestAnimationFrame(frame);
      document.fonts.ready.then(resized);
    }catch(error){
      console.error(error);fail('无法启动三维战区。请开启硬件加速，使用支持 WebGL 的浏览器或桌面版重试。');
    }
  });
})();

