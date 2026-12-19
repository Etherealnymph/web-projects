(function(){
  'use strict';
  const F=Flight,I=Instruments,byId=id=>document.getElementById(id);
  const $={};
  for(const el of document.querySelectorAll('[id]'))$[el.id]=el;
  const text=(el,value)=>{value=String(value);if(el.textContent!==value)el.textContent=value;};
  const buttonText=(el,value)=>text(el.querySelector('span'),value);
  const sound=new I.Sound(),keys=new Set(),touches=new Map(),pointers=new Map();
  let world, site, ground, tape, speed=1, playing=false, low=false, loading=true;
  let prev=0, fraction=0, lastDraw=-1, lastHud=-1, lastPredict=-1, afterTime=0, noticeEnd=0, lastEvents='';
  let rescuePlan=null, searchTicket=0, pendingResult=null;
  let activeDialog=null, resumeAfter=false, lastSound=0, changed=true;
  const presets=[...document.querySelectorAll('[data-view]')];
  const modes=[1,2,4,0.5];
  const opts=new URLSearchParams(location.search);
  const fmt=(n,d=1)=>n.toFixed(d).replace(/^-0\.0+$/,v=>v.slice(1)).replace('-','−');
  function activeKeys(){
    const down=code=>Number(keys.has(code)||[...touches.values()].includes(code));
    return {x:down('KeyD')-down('KeyA'),z:down('KeyS')-down('KeyW'),
      thrust:down('ArrowUp')-down('ArrowDown'),hold:down('KeyZ')};
  }
  function clearKeys(){
    keys.clear();touches.clear();pointers.clear();
    for(const b of document.querySelectorAll('[data-key]'))b.classList.remove('down');
  }
  function notify(msg='',warn=false,duration=2600){
    if(!msg){$.notice.hidden=true;noticeEnd=0;return;}
    text($.notice,msg);$.notice.hidden=false;
    $.notice.classList.toggle('caution',warn);
    noticeEnd=performance.now()+duration;
  }
  function pause(){
    playing=false;fraction=0;clearKeys();sound.update(0);changed=true;
  }
  function run(){
    if(tape.now.end){tape.seek(0);$.result.hidden=true;pendingResult=null;}
    playing=true;prev=performance.now();fraction=0;changed=true;
  }
  function toggle(){
    if(playing)pause();else run();
    sound.beep(playing?710:450);
    updateHUD();
  }
  function setView(id,feedback=true){
    world.resetCamera(id);
    presets.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===id)));
    if(feedback)notify(id===0?'跟随视角 · 拖动环绕，滚轮缩放':id===1?'俯视视角 · 上方为北':'地面视角 · 自动追踪着陆器',false,1600);
    changed=true;
  }
  function reset(start=false){
    pause();notify();pendingResult=null;
    tape=new FlightTape(site,ground);
    $.result.hidden=true;afterTime=0;lastEvents='';
    lastPredict=performance.now();
    setView(0,false);
    if(start)run();
    updateHUD();
  }
  function fail(error){
    console.error(error);
    loading=true;
    $.loading.className='error';
    $.loading.hidden=false;
    text($.loading.querySelector('span'),'场景未能启动。请用支持 WebGL 的新版 Chrome 或 Edge 打开，并启用图形加速。');
    if(!$.loading.querySelector('button')){
      const b=document.createElement('button');b.className='primary';b.textContent='尝试低画质模式';
      b.onclick=()=>{const u=new URL(location.href);u.searchParams.set('quality','low');location.href=u.href;};
      $.loading.append(b);
    }
  }
  async function loadSite(index){
    loading=true;
    $.loading.hidden=false;$.loading.className='';
    pause();notify();
    await new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res)));
    try{
      if(!world){
        low=opts.get('quality')==='low'||(opts.get('quality')!=='high'&&window.matchMedia('(pointer:coarse)').matches);
        world=new World($.space,low?'low':'high');
      }
      site=F.sites[index];
      ground=LunaTerrain.create(site);
      world.setTerrain(ground,site);
      text($.siteId,site.id);text($.siteName,site.name);
      document.querySelectorAll('#siteList button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      reset();
      world.draw(tape.now,performance.now()*.001,0);
      updateMark();
      loading=false;
      $.loading.classList.add('ready');
      setTimeout(()=>{if(!loading)$.loading.hidden=true;},350);
    }catch(e){fail(e);}
  }
  function setAuto(auto){
    if(tape.now.end)return;
    clearKeys();tape.setAuto(auto);tape.predict();
    if(!auto&&speed>1)speed=1;
    const touch=matchMedia('(pointer:coarse)').matches;
    notify(auto?'自动驾驶已接管 · 重新计算着陆航迹':touch?'手动驾驶 · 按住方向键倾转':'手动驾驶 · 按 F 交回自动驾驶',false,2400);
    sound.beep(auto?850:510);changed=true;updateHUD();
  }
  function fault(){
    if(!tape.disturb())return;
    tape.predict();sound.beep(246,.18);sound.beep(246,.18,.23);
    if(!playing)run();updateHUD();
  }
  function undo(){
    if(!tape.position)return;
    pause();pendingResult=null;tape.undo();afterTime=0;$.result.hidden=true;
    notify('已回退至 T+ '+I.clock(tape.now.t)+' · 可重新操纵');
    updateHUD();
  }
  function seek(tick){
    pause();notify();pendingResult=null;tape.predict();tape.seek(tick);
    $.result.hidden=true;afterTime=0;
    if(tape.now.end)complete(false);
    updateHUD();
  }
  function updateEvents(){
    const key=tape.events.map(e=>e.type+e.tick).join(',')+'/'+tape.last.tick;
    if(lastEvents===key)return;
    lastEvents=key;
    $.events.replaceChildren();
    for(const event of tape.events){
      const b=document.createElement('b');
      b.className=event.type;b.style.left=(100*event.tick/tape.last.tick)+'%';
      $.events.append(b);
    }
  }
  function updateHUD(){
    const s=tape.now, last=tape.last;
    const h=Math.max(0,F.altitude(s,ground)),d=F.distance(s),v=F.horizontal(s),a=F.tilt(s);
    text($.height,fmt(h,h<10?2:1));
    text($.vy,fmt(s.vy,2));text($.vh,fmt(v,2));text($.tilt,fmt(a));
    text($.range,fmt(d,d<10?2:1));text($.fuel,fmt(s.fuel));
    text($.throttle,Math.round((s.end?0:s.power)*100));
    $.fuelBar.style.transform='scaleX('+(s.fuel/site.fuel)+')';
    $.powerBar.style.transform='scaleX('+(s.end?0:s.power)+')';
    $.hoverMark.style.left=100*F.hover(s)+'%';
    $.fuelGauge.classList.toggle('warn',s.fuel/site.fuel<.16);
    for(const [node,value,limit] of [[$.vy,Math.abs(s.vy),F.LIMITS.vertical],[$.vh,v,F.LIMITS.horizontal],[$.tilt,a,F.LIMITS.tilt]]){
      node.parentNode.classList.toggle('warn',h<5&&value>limit);
      node.parentNode.classList.toggle('safe',h<5&&value<=limit);
    }
    $.sim.classList.toggle('manual',!s.auto&&!s.end);
    $.pilot.setAttribute('aria-pressed',String(s.auto));
    buttonText($.pilot,s.auto?'自动驾驶':'手动驾驶');
    I.icon($.pilot,s.auto?'pilot':'hand');
    $.manualPanel.hidden=s.auto||!!s.end;
    $.pilot.disabled=!!s.end;$.fault.disabled=!!s.end||!!s.fault||s.fuel<=0;
    $.undo.disabled=!tape.position;
    $.fault.classList.toggle('firing',s.fault>0);
    buttonText($.fault,s.fault?(s.fault/120).toFixed(1)+' s':'模拟故障');
    text($.timer,I.clock(s.t));text($.speed,speed+'×');
    text($.stage,s.end?(s.end.status==='success'?'着陆完成':'任务结束'):playing?F.phase(s):s.tick?'已暂停':'准备就绪');
    $.stage.parentNode.classList.toggle('warning',!!s.fault||s.fuel<=0||!!(s.end&&s.end.status!=='success'));
    if(s.outage&&!s.end){
      notify('主机停推 · 侧推器异常',true,500);
    }else if(s.fault&&!s.end){
      notify('侧推器卡滞 · '+(s.fault/120).toFixed(1)+' s',true,500);
    }else if(performance.now()>noticeEnd)notify();
    if(!tape.dirty){
      const good=last.end.status==='success';
      const pred=good?'预计接地':last.end.status==='miss'?'预计偏离':last.end.status==='lost'?'预计越界':'预计撞击';
      text($.predTitle,s.end?'飞行用时':pred);
      text($.eta,fmt((s.end?s.t:last.t-s.t),1));
      $.prediction.classList.toggle('warn',!good&&!s.end);
    }
    buttonText($.play,s.end?'回放飞行':playing?'暂停':s.tick?'继续降落':'开始降落');
    I.icon($.play,playing?'pause':'play');
    if(!tape.dirty){
      $.time.max=String(Math.max(1,last.tick));$.time.value=String(s.tick);
      $.time.setAttribute('aria-valuetext',I.clock(s.t));
      $.recorded.style.width=(100*tape.recorded/last.tick)+'%';
      $.cursor.style.left=$.elapsed.style.width=(100*s.tick/last.tick)+'%';
      updateEvents();
    }
    if(!tape.dirty)I.radar($.radar,tape);
  }
  function updateMark(){
    const s=tape.now,p=world.project(0,.7,0);
    const px=world.w,py=world.h;
    $.mark.hidden=!!s.end||!p.visible||F.distance(s)<18||p.x<px*.207||p.x>px*.79||p.y<py*.165||
      p.y>py-.136*py||(!s.auto&&p.y>py*.61)||world.view===2||
      (Math.abs(p.x-px/2)<px*.126&&Math.abs(p.y-py*.455)<py*.225);
    if(!$.mark.hidden){
      $.mark.style.left=p.x+'px';$.mark.style.top=p.y+'px';
      text($.markValue,Math.round(F.distance(s))+' m');
    }
  }
  function searchRescue(){
    const job=++searchTicket;
    const pending=tape.rescuePlans(),from=tape.position,source=tape;
    let attempts=0;
    rescuePlan=null;$.rescueRow.hidden=false;$.rescue.disabled=true;$.rescue.hidden=false;
    text($.rescueTitle,'正在试算补救方案');
    text($.rescueInfo,'保留故障，倒查最后 12 秒的飞行记录。');
    function more(){
      if(job!==searchTicket||source!==tape||tape.position!==from||$.result.hidden)return;
      const start=performance.now();
      do{
        const item=pending.next();
        if(item.done){
          rescuePlan=item.value;
          if(rescuePlan){
            const {i,count,duration}=rescuePlan;
            text($.rescueTitle,'试算 '+count+' 次 · 可提前 '+((from-i)/120).toFixed(2)+' 秒接管');
            text($.rescueInfo,'T+ '+I.clock(i/120)+(duration?' 切入抬升制导 '+duration.toFixed(1)+' 秒':' 切换自动驾驶')+
              '，预计落点偏差 '+fmt(rescuePlan.replay.at(-1).end.error,2)+' m。');
            $.rescue.disabled=false;
          }else{
            $.rescue.hidden=true;
            text($.rescueTitle,'本次试算未找到可行方案');
            text($.rescueInfo,'尝试过 '+attempts+' 条航迹。可从时间轴选择更早时刻，调整操作。');
          }
          return;
        }
        attempts=item.value;
      }while(performance.now()-start<10);
      text($.rescueInfo,'已试算 '+attempts+' 条航迹，保留原有故障。');
      requestAnimationFrame(more);
    }
    requestAnimationFrame(more);
  }
  function rescue(){
    if(!rescuePlan||!tape.applyRescue(rescuePlan))return;
    $.result.hidden=true;rescuePlan=null;
    speed=1;afterTime=0;setView(0,false);
    notify('救援回放 · 橙色虚影是原航迹',false,2700);
    sound.beep(620);run();updateHUD();
  }
  function complete(audible=true){
    pause();notify();if(audible)afterTime=0;
    const s=tape.now,end=s.end,good=end.status==='success',lost=end.status==='lost';
    $.result.hidden=audible;
    if(audible)pendingResult=s;
    $.result.classList.toggle('failed',!good);
    I.icon($.result.querySelector('.resultHead'),good?'landed':'failed');
    text($.outcome,({success:'软着陆成功',miss:'着陆点偏离',crash:'硬着陆',lost:'飞出模拟范围'})[end.status]);
    const manual=s.manualTicks/120;
    text($.reason,good?site.name+' · 用时 '+fmt(s.t)+' 秒，'+(manual>0?'手动驾驶 '+fmt(manual)+' 秒。':'全程自动驾驶。'):
      end.issues.join('、')+'。'+(lost?'请重置任务，或从时间轴回到更早时刻。':'可回退 5 秒，提前调整推力和姿态。'));
    $.rescueRow.hidden=true;
    $.again.classList.toggle('primary',good);
    if(!good&&!lost&&!audible)searchRescue();
    if(tape.comparison&&good){
      const cmp=tape.comparison;
      text($.outcome,'救援成功');
      text($.reason,'提前 '+((cmp.end-cmp.decision)/120).toFixed(2)+' 秒接管。触地水平速度由 '+
        fmt(cmp.frames.at(-1).end.drift,2)+' 变为 '+fmt(end.drift,2)+' m/s。');
    }
    $.resultStats.replaceChildren();
    for(const [name,n,unit,goal] of [
      ['垂直速率',end.speed,'m/s',F.LIMITS.vertical],['水平速度',end.drift,'m/s',F.LIMITS.horizontal],
      ['倾角',end.lean,'°',F.LIMITS.tilt],['落点偏差',end.error,'m',site.radius]
    ]){
      const el=document.createElement('span');
      if(n>goal)el.className='warn';
      el.textContent=name;
      const val=document.createElement('strong'),suffix=document.createElement('small');
      val.textContent=fmt(n,n<10?2:1);suffix.textContent=' '+unit;val.append(suffix);el.append(val);
      $.resultStats.append(el);
    }
    if(audible){
      sound.beep(good?523:228,.25);sound.beep(good?659:145,.3,.18);if(good)sound.beep(784,.37,.35);
    }
  }
  function openDialog(dialog){
    resumeAfter=playing;pause();activeDialog=dialog;
    tape.predict();updateHUD();
    dialog.showModal();dialog.scrollTop=0;
  }
  function closeDialog(resume=true){
    activeDialog?.close();
    activeDialog=null;
    if(resume&&resumeAfter)run();
    resumeAfter=false;
  }
  function report(){
    openDialog($.analysis);
    const s=tape.now;
    text($.chartNote,tape.comparison?'橙色虚线保留原飞行的变化。白线标示救援接管，红线标示故障。点选图表跳转到对应时刻。':'实线为飞行记录，虚线为松开控制后的推演。点选图表可跳转至对应时刻。');
    text($.reportSummary,site.name+'　T+ '+I.clock(s.t)+'　已消耗 '+fmt(site.fuel-s.fuel)+' kg 推进剂');
    $.export.disabled=!tape.recorded;
    $.restartReplay.disabled=!tape.recorded;
    I.charts($.charts,tape,tick=>{closeDialog(false);seek(tick);});
  }
  function exportCSV(){
    const url=URL.createObjectURL(new Blob([tape.csv()],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;a.download='perilune-'+site.id+'-'+tape.recorded+'.csv';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  function frame(now){
    requestAnimationFrame(frame);
    if(loading||document.hidden)return;
    const delta=Math.min(.18,Math.max(0,(now-prev)*.001));prev=now;
    if(playing){
      fraction+=delta*120*speed;
      const steps=Math.floor(fraction);fraction-=steps;
      if(steps){
        const s=tape.now;
        tape.advance(steps,activeKeys());
        if(tape.now.events>s.events&&tape.now.fault)sound.beep(246,.22);
        if(s.fault&&!tape.now.fault&&!tape.now.end)notify('侧推器已恢复',false,1300);
        const cmp=tape.comparison;
        if(cmp&&s.tick<cmp.decision&&tape.position>=cmp.decision)notify('救援制导已接管',false,1400);
        if(cmp&&s.tick<cmp.end&&tape.position>=cmp.end)notify('已越过原触地时刻 · 继续对准着陆区',false,2000);
        if(tape.now.end)complete();
      }
    }else if(tape.now.end)afterTime+=delta;
    if(pendingResult && pendingResult===tape.now && afterTime>=1){
      pendingResult=null; $.result.hidden=false;
      if(tape.now.end.status!=='success'&&tape.now.end.status!=='lost')searchRescue();
    }
    if(tape.dirty&&(now-lastPredict>125||!playing)){
      tape.predict();lastPredict=now;changed=true;
    }
    if(changed||now-lastHud>=(playing?40:140)){
      updateHUD();lastHud=now;
    }
    if(sound.enabled&&now-lastSound>60){sound.update(playing?tape.now.power:0);lastSound=now;}
    if(changed||playing||now-lastDraw>=(tape.now.end&&afterTime<2?16:activeDialog?200:45)){
      world.draw(tape.now,now*.001,afterTime,tape.comparison);updateMark();
      lastDraw=now;changed=false;
    }
  }

  // Controls work with a keyboard, mouse or multiple simultaneous touch pointers.
  const manualCodes=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowDown','ArrowUp','KeyZ']);
  const press=code=>{
    if(tape.now.end)return;
    if(tape.now.auto)setAuto(false);
    if(!playing)run();
    document.querySelector('[data-key="'+code+'"]')?.classList.add('down');
  };
  for(const b of document.querySelectorAll('[data-key]')){
    b.onpointerdown=e=>{
      e.preventDefault();b.setPointerCapture(e.pointerId);
      press(b.dataset.key);touches.set(e.pointerId,b.dataset.key);
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
      touches.delete(e.pointerId);b.classList.remove('down');
    };
    b.oncontextmenu=e=>e.preventDefault();
  }
  addEventListener('keydown',e=>{
    if(loading||activeDialog||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.target===$.time&&['ArrowLeft','ArrowRight','Home','End'].includes(e.code))return;
    if(manualCodes.has(e.code)){
      e.preventDefault();if(!e.repeat){press(e.code);keys.add(e.code);}return;
    }
    const handlers={ArrowRight:()=>seek(tape.position+600),ArrowLeft:()=>seek(tape.position-600),Space:toggle,KeyR:undo,KeyF:()=>setAuto(!tape.now.auto),KeyX:fault,
      KeyC:()=>setView((world.view+1)%3),Slash:()=>openDialog($.guide),
      Escape:()=>{$.result.hidden=true;setView(0,false);}};
    if(handlers[e.code]){
      e.preventDefault();if(!e.repeat)handlers[e.code]();
    }
  });
  addEventListener('keyup',e=>{
    keys.delete(e.code);
    if(manualCodes.has(e.code))document.querySelector('[data-key="'+e.code+'"]')?.classList.remove('down');
  });
  $.space.onpointerdown=e=>{
    $.space.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
  };
  $.space.onpointermove=e=>{
    if(!pointers.has(e.pointerId)||!world)return;
    const [x,y]=pointers.get(e.pointerId);
    if(pointers.size===1)world.rotate(e.clientX-x,e.clientY-y);
    else if(pointers.size===2){
      const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)[1];
      world.scale(Math.hypot(x-other[0],y-other[1])/Math.max(1,Math.hypot(e.clientX-other[0],e.clientY-other[1])));
    }
    pointers.set(e.pointerId,[e.clientX,e.clientY]);changed=true;
  };
  $.space.onlostpointercapture=$.space.onpointerup=$.space.onpointercancel=e=>pointers.delete(e.pointerId);
  $.space.ondblclick=()=>setView(0,false);
  $.space.addEventListener('wheel',e=>{e.preventDefault();world.scale(Math.exp(e.deltaY*.001));changed=true;},{passive:false});
  $.time.oninput=()=>seek(Number($.time.value));
  $.time.onpointermove=e=>{
    const box=$.time.getBoundingClientRect(),p=F.clamp((e.clientX-box.left)/box.width,0,1);
    const tick=Math.round(p*Number($.time.max));
    text($.timeTip,(tick<=tape.recorded?'回看  ':'推演  ')+I.clock(tick/120));
    $.timeTip.hidden=false;$.timeTip.style.left=F.clamp(p*box.width,47,box.width-47)+'px';
  };
  $.time.onpointerleave=$.time.onpointerup=()=>$.timeTip.hidden=true;
  $.reset.onclick=()=>reset();$.play.onclick=toggle;$.undo.onclick=$.recover.onclick=undo;
  $.rescue.onclick=rescue;
  $.again.onclick=()=>reset(true);
  $.pilot.onclick=()=>setAuto(!tape.now.auto);$.fault.onclick=fault;
  $.speed.onclick=()=>{speed=modes[(modes.indexOf(speed)+1)%modes.length];updateHUD();};
  presets.forEach((b,i)=>b.onclick=()=>setView(i));
  $.report.onclick=$.analyse.onclick=report;
  $.export.onclick=exportCSV;
  $.restartReplay.onclick=()=>{closeDialog(false);seek(0);run();};
  $.help.onclick=()=>openDialog($.guide);
  $.mission.onclick=()=>openDialog($.missions);
  document.querySelector('.closeResult').onclick=()=>$.result.hidden=true;
  for (const [i,s] of F.sites.entries()){
    const button=document.createElement('button');
    button.innerHTML='<b>'+s.id+'</b><strong>'+s.name+'</strong><small>'+s.difficulty+'</small><span>'+s.info+'</span>';
    button.onclick=()=>{closeDialog(false);loadSite(i);};
    $.siteList.append(button);
  }
  for(const d of document.querySelectorAll('dialog')){
    d.querySelector('.close').onclick=()=>closeDialog();
    d.oncancel=e=>{e.preventDefault();closeDialog();};
    d.onclick=e=>{
      if(e.target!==d)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();
    };
  }
  $.audio.onclick=()=>{
    try{
      if(sound.enabled)sound.off();else sound.on();
      I.icon($.audio,sound.enabled?'sound':'mute');
      $.audio.title=sound.enabled?'关闭音效':'开启音效';$.audio.setAttribute('aria-label',$.audio.title);
    }catch(e){notify('此浏览器不支持音效');}
  };
  if(!document.fullscreenEnabled)$.fullscreen.hidden=true;
  $.fullscreen.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch(e){notify('当前环境无法进入全屏');}
  };
  document.onfullscreenchange=()=>{
    I.icon($.fullscreen,document.fullscreenElement?'collapse':'expand');
    $.fullscreen.title=document.fullscreenElement?'退出全屏':'全屏';
    $.fullscreen.setAttribute('aria-label',$.fullscreen.title);
  };
  addEventListener('resize',()=>{
    if(!world)return;
    world.resize();changed=true;
    if(activeDialog===$.analysis)I.charts($.charts,tape,tick=>{closeDialog(false);seek(tick);});
  });
  addEventListener('blur',()=>{clearKeys();});
  document.onvisibilitychange=()=>{if(document.hidden&&playing)pause();prev=performance.now();};
  $.space.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();notify('正在恢复渲染环境',true,6000);});
  $.space.addEventListener('webglcontextrestored',()=>{notify('渲染已恢复');changed=true;});
  requestAnimationFrame(frame);
  loadSite(0);
})();
