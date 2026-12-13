(function(E){
  'use strict';
  const $=id=>document.getElementById(id),modal=$('modal'),panel=$('panel');
  const {cities,classes,modes,weather,clamp}=E;
  const sound=new E.Sound(),storage='emberfall-v1';
  let game=null,field=null,view=null,selected=0,quality=1,sensitivity=1,speed=1;
  let records={},nextFrame=0,acc=0,previous=0,tick=0,notice=0,loading=false;
  let back=null,drag=null,pad=null,zoom=false,magnify=4,stick={x:0,y:0},keys=new Set();
  const pad2=n=>String(n).padStart(2,'0');
  const time=h=>pad2(Math.floor(h))+':'+pad2(Math.floor(h*60+.001)%60);
  const icon=name=>'<svg><use href="#'+name+'"/></svg>';
  const label=(el,text)=>{if($(el).textContent!==text)$(el).textContent=text;};
  const paused=()=>modal.open||loading||document.hidden;
  function save(){
    try{localStorage.setItem(storage,JSON.stringify({records,quality,sensitivity,selected,volume:sound.volume,music:sound.music,muted:sound.muted}));}
    catch{}
  }
  try{
    const data=JSON.parse(localStorage.getItem(storage));
    if(data){
      records=data.records||{};quality=data.quality||1;sensitivity=data.sensitivity||1;
      if(cities[data.selected])selected=data.selected;
      for(const k of ['volume','music','muted'])if(data[k]!=null)sound[k]=data[k];
    }
  }catch{}
  function choose(i){
    selected=(i+cities.length)%cities.length;
    const c=cities[selected];
    label('chapter','战役 '+pad2(selected+1)+' / '+cities.length);
    label('city',c.name);
    $('selected').style.setProperty('--chapter',(selected+1)/cities.length*100+'%');
    $('climate').innerHTML='<span>'+icon(['sun','rain','snow','rain'][c.weather])+weather[c.weather]+'</span><span>'+icon('clock')+time(c.hour)+'</span>';
    const n=Object.keys(records).length;
    label('score',pad2(n)+' / '+cities.length);
    $('marks').innerHTML=cities.map((_,j)=>'<i class="'+(records[j]?'on':'')+'"></i>').join('');
    $('sound').innerHTML=icon(sound.muted?'mute':'audio');
    save();
  }
  choose(selected);
  for(let i=0;i<49;i++){
    const el=document.createElement('i');
    el.style.cssText='left:'+Math.random()*98+'%;animation-delay:-'+Math.random()*20+'s;animation-duration:'+(6+Math.random()*12)+'s';
    $('motes').append(el);
  }
  function release(){
    keys.clear();drag=pad=null;zoom=false;stick={x:0,y:0};
    $('pad').firstElementChild.style.transform='';
    if(document.pointerLockElement)document.exitPointerLock();
  }
  function close(){
    modal.close();previous=performance.now();back=null;
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  }
  function popup(en,title,html,onBack=close){
    release();back=onBack;
    label('en',en);label('heading',title);panel.innerHTML=html;
    modal.className='';$('close').hidden=!onBack;
    if(!modal.open)modal.showModal();modal.scrollTop=0;
  }
  $('close').onclick=()=>back?.();
  modal.oncancel=e=>{e.preventDefault();back?.();};
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const b=modal.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)back?.();
  });
  document.addEventListener('pointerdown',()=>sound.start(),{capture:true});
  document.addEventListener('click',e=>{
    if(e.target.closest('button'))sound.note(687,528,.107,.07,'triangle');
  },true);
  setInterval(()=>sound.update(game,paused()),110);
  $('sound').onclick=()=>{sound.muted=!sound.muted;choose(selected);sound.update(game);};
  $('prev').onclick=()=>choose(selected-1);$('next').onclick=()=>choose(selected+1);
  async function fullscreen(){
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
    catch{show('当前窗口不支持全屏');}
  }
  $('expand').onclick=fullscreen;
  function settings(){
    popup('Settings','游戏设置',
      [['volume','主音量',sound.volume,0,1],['music','配乐',sound.music,0,1],['sense','视角灵敏度',sensitivity,.2,2]].map(([id,title,v,min,max])=>
        '<label class="row">'+title+'<input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step=".05" value="'+v+'"><output>'+Math.round(v*100)+'%</output></label>').join('')+
      '<label class="row">画面质量<select id="quality"><option value=".72">流畅</option><option value="1">标准</option><option value="1.45">精细</option></select></label>'+
      '<button id="muteButton">'+(sound.muted?'开启声音':'静音')+'</button><button id="fs">切换全屏</button>',game?pause:close);
    for(const id of ['volume','music','sense'])$(id).oninput=e=>{
      const v=+e.target.value;
      if(id==='sense')sensitivity=v;else {sound[id]=v;sound.muted=false;$('muteButton').textContent='静音';}
      e.target.nextElementSibling.textContent=Math.round(v*100)+'%';
      sound.update(game);choose(selected);
    };
    $('quality').value=quality;
    $('quality').onchange=e=>{quality=+e.target.value;if(view){view.quality=quality;view.resize();}save();};
    $('muteButton').onclick=()=>{$('sound').click();settings();};
    $('fs').onclick=fullscreen;
  }
  $('config').onclick=settings;
  function guide(){
    popup('Controls','操作指南',
      '<p>进入城池后，按 Q 下令。队伍会自行推进、增援和占领。再次按 Q 可直接结算本城。按 M 或 N 打开全国地图，选择地名或任意位置。在远征营地按 L 看局部路网，靠近驿站或基地按 E 互动。绿色圆点是行人，红色是巡逻队。</p>'+
      [['W A S D / Shift','移动 / 快跑'],['C / Z','蹲伏 / 卧倒，再按恢复站立'],['鼠标 / 方向键','转动视角'],['右键 / X / 滚轮','按住开镜 / 切换镜头 / 调倍率'],['左键 / F','脉冲或星瞳狙击 / 星火弹'],['V / 1–6','选择载具 / 快速切换'],['空格 / C','跳跃或上升 / 飞机下降'],['B / T','招募 / 切换速度'],['Esc / P','释放鼠标或暂停']].map(([key,name])=>'<div class="row"><b>'+key+'</b>'+name+'</div>').join('')+
      '<p>点击场景锁定鼠标。触屏向外推满摇杆可快跑，拖动右侧转向。蓝色为友军，红色为对手，金色为目的地。</p>',game?pause:close);
  }
  $('guide').onclick=guide;
  function outdoors(){
    if(!field){
      field=new E.Wilds();field.choose(selected);
      field.p.yaw=Math.atan2(field.goal.x-field.p.x,field.p.z-field.goal.z);
    }
    return field;
  }
  function atlas(){
    const pos=game&&{x:game.p.x+(game.origin?.x||0),z:game.p.z+(game.origin?.z||0)};
    popup('Free roam','全国漫游','');modal.className='wide';
    E.openAtlas(panel,pos,(q,visit)=>{
      const w=outdoors();
      if(visit&&E.forts.includes(q)){choose(q.id);load(w.battle(q.id));return;}
      if(visit){
        if(game&&!game.field){
          Object.assign(w.p,game.p);w.hour=game.hour;w.weather=game.weather;
        }
        w.visit(q);load(w);return;
      }
      w.goal=q;
      if(!game){w.p.yaw=Math.atan2(q.x-w.p.x,w.p.z-q.z);load(w);return;}
      if(!game.field)game.navigation={name:q.name,x:q.x-game.origin.x,z:q.z-game.origin.z};
      close();show('目的地 · '+q.name+'　跟随金色箭头');
    },game?.phase==='active'||!!field?.pending);
    if(game?.field&&Math.abs(game.p.x)<=400&&Math.abs(game.p.z)<=320){
      const local=document.createElement('button');
      local.id='campMap';local.textContent='营地路网 [L]';local.onclick=worldMap;
      $('forts').after(local);
    }
  }
  $('atlas').onclick=$('nation').onclick=atlas;
  function cityList(){
    popup('Campaigns','选择城池','<div class="options citylist">'+cities.map((c,i)=>
      '<button data-city="'+i+'" class="'+(i===selected?'active':'')+'"><small>'+pad2(i+1)+(records[i]?' 已解放':'')+'</small>'+c.name+'<em>'+c.land+' · '+weather[c.weather]+'</em></button>').join('')+'</div>');
    modal.className='wide';
    panel.querySelectorAll('[data-city]').forEach(b=>b.onclick=()=>{choose(+b.dataset.city);deploy();});
  }
  function deploy(){
    const c=cities[selected];
    popup('Campaign '+pad2(selected+1),c.name+' · '+c.land,
      '<p>城外地标为'+c.landmark+'。夺取'+c.boss+'，解放'+c.name+'。'+(records[selected]?'上次用时 '+records[selected].time+' 秒。':'')+'</p>'+
      '<div class="row"><b>'+time(c.hour)+'　'+weather[c.weather]+'</b>守军 '+(9+c.level*2)+' 人 · '+(1+c.level)+' 批增援</div>'+
      '<button class="primary" id="send">下令进攻</button><button id="direct">先进入战场</button><button id="roster">查看全部 20 座城</button>',cityList);
    $('send').onclick=()=>load(outdoors().battle(selected),true);
    $('direct').onclick=()=>load(outdoors().battle(selected));
    $('roster').onclick=cityList;
  }
  $('deploy').onclick=cityList;$('selected').onclick=deploy;
  $('enter').onclick=()=>load(outdoors().battle(selected));
  $('roam').onclick=()=>roam();
  function roam(){
    load(outdoors());
  }
  function show(text,seconds=2.45){label('feedback',text);notice=performance.now()+seconds*1000;}
  function home(){
    release();close();cancelAnimationFrame(nextFrame);game=null;view?.clear();choose(selected);
    if(field)field.pending=null;
    $('play').hidden=true;$('home').hidden=false;
  }
  function load(current,issued=false) {
    if(loading)return;
    release();close();cancelAnimationFrame(nextFrame);
    loading=true;$('loading').hidden=false;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      try{
        if(!view)view=new E.View($('scene'));
        game=current;speed=1;
        if(!game.field){field.goal=game.origin;field.rest=null;}
        if(game.time===0){game.climate=E.random(Math.random()*4294967296);game.nextWeather=13+game.climate()*7;}
        view.quality=quality;view.resize();view.reset(game);
        $('home').hidden=true;$('play').hidden=false;
        $('speed').textContent='1×';
        $('orderBtn').classList.add('primary');
        if(issued)game.order();
        const touch=matchMedia('(pointer:coarse)').matches;
        show(game.field?(touch?'点击地球图标选择目的地':'M 全国漫游 · 绿色为行人 · 红色为巡逻队'):
          issued?'指令已接收 · 部队出发':touch?'拖动转向 · 点击下令进攻':'N 全国漫游 · Q 下令进攻 · V 选择载具',3.4);
        previous=performance.now();acc=0;tick=0;loading=false;frame(previous);
      }catch(e){
        console.error(e);home();
        popup('Graphics','场景未能载入','<p>请使用启用硬件加速的 Chrome 或 Edge 打开此页面。</p><p id="errorText"></p>');
        label('errorText',String(e.message));
      }finally{loading=false;$('loading').hidden=true;}
    }));
  }
  function pause(){
    if(!game||game.phase==='done')return;
    popup('Paused','已暂停','<button class="primary" id="resume">继续</button>'+
      (game.field?'<button id="mapBtn">全国漫游</button>':'<button id="toField">返回郊野</button>')+
      '<button id="opts">游戏设置</button><button id="help">操作指南</button><button id="leave">回到主菜单</button>'+
      (game.field?'':'<p>离开将结束当前城池的战斗。已完成的战报保留在本机。</p>'));
    $('resume').onclick=close;
    if(game.field)$('mapBtn').onclick=atlas;else $('toField').onclick=roam;
    $('opts').onclick=settings;$('help').onclick=guide;$('leave').onclick=home;
  }
  $('pauseBtn').onclick=pause;
  function worldMap(){
    if(!game.field||Math.abs(game.p.x)>400||Math.abs(game.p.z)>320){atlas();return;}
    const g=game;
    popup('Frontier','远征营地','<button id="toNation" class="primary">全国漫游 · 自选目的地</button><div class="frontier"><canvas id="chart" width="800" height="640"></canvas><div id="places"></div></div>'+
      '<p>这里是远征营地的局部路网，可从任一方向离开。蓝色为基地，城池同名驿站可快速前往该城。到达后按 E。</p>');
    modal.className='wide';
    const m=$('chart').getContext('2d');
    $('toNation').onclick=atlas;
    view.chart??=E.chart(g.map,420);
    m.drawImage(view.chart,0,0,800,640);
    m.translate(400,320);m.font='bold 16px Microsoft YaHei';m.textAlign='center';
    const sites=[...g.map.gates,...g.map.bases];
    for(const q of g.map.camps)if(!g.completed.has(g.map.camps.indexOf(q))){
      m.beginPath();m.arc(q.x,q.z,5,0,Math.PI*2);m.fillStyle='#ff5e43';m.fill();
    }
    function target(i){
      if(cities[i]){g.choose(i);choose(i);}else g.goal=sites[i];
      close();show('目的地 · '+(sites[i].name||cities[i].name));
    }
    sites.forEach((q,i)=>{
      const name=q.name||cities[i].name;
      const col=g.goal===q?'#ffbe59':q.name?'#65e8ff':records[i]?'#82efcc':'#fff1de';
      m.fillStyle='#0d1923e0';m.fillRect(q.x-39,q.z-15,78,30);
      m.fillStyle=col;m.fillText(name,q.x,q.z+6);
      const btn=document.createElement('button');
      btn.textContent=name;btn.style.color=col;btn.onclick=()=>target(i);
      if(q.name)$('places').prepend(btn);else $('places').append(btn);
    });
    m.strokeStyle='#fff';m.lineWidth=3;m.beginPath();m.arc(g.p.x,g.p.z,9,0,7);m.stroke();
    $('chart').onclick=e=>{
      const p={x:e.offsetX*800/e.target.clientWidth-400,z:e.offsetY*640/e.target.clientHeight-320};
      const site=sites.slice().sort((a,b)=>E.distance(a,p)-E.distance(b,p))[0];
      if(E.distance(site,p)<46)target(sites.indexOf(site));
    };
  }
  function interact(){
    if(field.pending){field.pending.resolve();return;}
    if(game.base){game.supply();return;}
    if(game.near<0){atlas();return;}
    choose(game.near);game.choose(selected);deploy();
  }
  function order(){
    if(!game)return;
    if(game.field){interact();return;}
    if(game.order()){show('指令已接收 · 部队出发');return;}
    if(game.phase==='active')game.resolve();
  }
  $('orderBtn').onclick=order;
  function report(g=game){
    const s=g.stats,seconds=Math.round(g.time*10)/10;
    release();
    if(g.won){records[g.id]={time:seconds,...s};save();}
    popup('Mission report',g.city.name+(g.won?' · 已解放':' · 未完成'),
      '<p>本城任务已结束。部队原地待命。</p>'+
      [['作战用时',seconds+' 秒'],['击退守军',s.taken+' 人 · 个人 '+s.personal+' 人'],['招募与增援',s.hired+' / '+s.saved+' 人'],['己方损失',s.loss+' 人'],['解放进度',Object.keys(records).length+' / '+cities.length]].map(([k,v])=>'<div class="row">'+k+'<b>'+v+'</b></div>').join('')+
      '<button id="return" class="primary">原地继续漫游</button><button id="pick">选择城池</button><button id="quit">回到主菜单</button>',null);
    $('return').onclick=()=>{
      field.continueFrom(game);
      roam();
    };
    $('pick').onclick=()=>{home();cityList();};$('quit').onclick=home;
  }
  function squad(){
    popup('Reinforcements','招募部队','<p>补给 '+Math.floor(game.budget)+'　·　队伍 '+game.friends+' / 18</p>'+
      classes.map((s,i)=>'<div class="row"><div class="unit">'+s.name+'<em>'+s.info+'</em></div><button data-hire="'+i+'" '+
        (s.cost>game.budget||game.friends+(i===0?2:1)>18?'disabled':'')+'>招募 · '+s.cost+'</button></div>').join('')+
      '<button id="backGame" class="primary">返回战场</button>');
    panel.querySelectorAll('[data-hire]').forEach(b=>b.onclick=()=>{game.recruit(+b.dataset.hire);squad();});
    $('backGame').onclick=close;
  }
  $('squad').onclick=squad;
  function ride(i){
    if(game.changeMode(i)){zoom=false;close();show(modes[i].name+(i===3?' · 空格上升 / C 下降':''));}
    else {close();show('空间不足或正在恢复，请移至空地后重试');}
  }
  function vehicle(){
    popup('Transport','选择载具',modes.map((m,i)=>'<button data-ride="'+i+'" class="'+(game.p.mode===i?'active':'')+'"><kbd>'+(i+1)+'</kbd>'+m.name+'</button>').join('')+
      '<p>飞翼可升降。机甲能跳跃。水陆艇可快速穿越河道。切换载具不会恢复护甲。</p>');
    panel.querySelectorAll('[data-ride]').forEach(b=>b.onclick=()=>ride(+b.dataset.ride));
  }
  $('vehicle').onclick=vehicle;
  $('crouch').onclick=()=>game.stance(1);
  $('prone').onclick=()=>game.stance(2);
  $('optic').onclick=()=>{zoom=!zoom;};
  function changeSpeed(){speed=speed===4?1:speed*2;label('speed',speed+'×');}
  $('speed').onclick=changeSpeed;
  function widgets(){
    const g=game,p=g.p,f=g.field,active=g.phase==='active';
    const destination=g.goal.name||g.city.name;
    const local=g.local?.name;
    const exploring=f&&g.goal.name&&E.distance(g.goal,p)<42;
    label('phase',f?'郊野远征':active?'解放行动':'等待指令');
    label('location',f?local&&local!==destination?local+' → '+destination:destination:g.city.name+' · '+Math.floor(g.capture)+'%');
    label('mission',field.pending?field.pending.city.name+' · 行动中 '+Math.floor(field.pending.capture)+'%':f?exploring?(g.goal.region||'已抵达')+' · N 选择下一站':Math.round(E.distance(g.goal,p))+' m · N 全国漫游':
      '占领'+g.city.boss+' · 守军 '+(g.units.length-g.friends));
    label('skyInfo',time(g.hour)+'　'+weather[g.weather]);
    label('team',g.friends+' 名友军 · '+Math.floor(g.budget)+' 补给');
    label('status','护甲 '+Math.ceil(p.hp)+'　'+Math.round(Math.hypot(p.vx,p.vz)*3.6)+' km/h');
    label('ride',p.mode?modes[p.mode].name:'单兵 · '+(p.sprinting?'快跑':E.poses[p.pose].name));
    label('pulse',zoom?'星瞳狙击 · '+magnify+'×':'脉冲机枪');
    $('prone').hidden=$('crouch').hidden=!!p.mode;
    $('crouch').classList.toggle('active',p.pose===1);
    $('prone').classList.toggle('active',p.pose===2);
    $('optic').classList.toggle('active',zoom);
    label('charge',(matchMedia('(pointer:coarse)').matches?'星火弹　':'星火弹 [F]　')+(p.special?p.special.toFixed(1)+'s':'就绪'));
    $('progress').style.width=(f?g.completed.size/g.map.camps.length*100:g.capture)+'%';
    $('life').style.width=p.hp+'%';$('energy').style.width=p.energy+'%';
    $('hurt').style.opacity=clamp(p.hit-2,0,.65);
    const action=field.pending?'直达战报':f?g.base?'补给':g.near>=0?'驿站 · '+cities[g.near].name:'全国漫游':active?'直达战报':'下令进攻';
    if($('orderBtn').dataset.action!==action){
      $('orderBtn').innerHTML='<kbd>'+(field.pending?'Q':f?g.near>=0||g.base?'E':'M':'Q')+'</kbd>'+action;
      $('orderBtn').dataset.action=action;
    }
    if(p.respawn)show('护甲重构 · '+Math.ceil(p.respawn),.25);
    else if(performance.now()>notice)label('feedback','');
  }
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
  function frame(now){
    if(!game)return;
    let elapsed=clamp((now-previous)*.001,0,.18);previous=now;
    if(!paused()){
      const p=game.p;
      const turn=elapsed/(zoom?magnify:1);
      p.yaw+=axis('ArrowRight','ArrowLeft')*turn*1.72;
      p.pitch=clamp(p.pitch+axis('ArrowUp','ArrowDown')*turn*1.25,-1.37,1.37);
      const input={forward:axis('KeyW','KeyS')-stick.y,right:axis('KeyD','KeyA')+stick.x,
        scope:zoom,run:keys.has('ShiftLeft')||keys.has('ShiftRight')||(!p.pose&&Math.hypot(stick.x,stick.y)>.97),
        rise:axis('Space','KeyC'),fire:keys.has('fire'),special:keys.has('KeyF')};
      acc+=elapsed*speed;
      while(acc>=1/30){game.step(1/30,input);acc-=1/30;}
      for(const e of game.events){
        view.event(e);sound.event(e,p);
        if(e.type==='notice')show(e.text);
        if(e.type==='end')report();
      }
      game.events.length=0;
      if(field.pending?.phase==='done')report(field.pending);
      const current=field.pending?.phase==='done'?game:field.cross(game);
      if(current!==game){
        game=current;view.focus(game);tick=0;
        if(game.field)show(field.pending?'部队继续行动 · Q 查看战报':'进入郊野 · N 全国漫游');
        else {choose(game.id);show('进入'+game.city.name+(game.phase==='active'?' · 行动中':' · 等待你的指令'));}
      }
      if(game.phase!=='done')view.draw(elapsed*speed,zoom?magnify:0);
      if(now>tick||!elapsed){widgets();tick=now+70;}
    }
    nextFrame=requestAnimationFrame(frame);
  }
  function look(dx,dy){
    const f=sensitivity*.00275/(zoom?magnify:1);
    game.p.yaw+=dx*f;game.p.pitch=clamp(game.p.pitch-dy*f,-1.39,1.39);
  }
  const scene=$('scene');
  scene.oncontextmenu=e=>e.preventDefault();
  scene.onwheel=e=>{if(zoom)magnify=clamp(magnify-2*Math.sign(e.deltaY),2,6);};
  scene.onpointerdown=e=>{
    if(!game||paused())return;
    if(e.pointerType==='touch'){
      scene.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};return;
    }
    if(!document.pointerLockElement){
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};
      try{scene.requestPointerLock?.()?.catch(()=>{});}catch{}
    }
    if(e.button===0)keys.add('fire');if(e.button===2)zoom=true;
  };
  document.addEventListener('mousemove',e=>{
    if(document.pointerLockElement===scene&&game&&!paused())look(e.movementX,e.movementY);
  });
  window.addEventListener('pointermove',e=>{
    if(!game||paused())return;
    if(pad===e.pointerId){
      const r=$('pad').getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2;
      const len=Math.max(34,Math.hypot(x,y));stick={x:x/len,y:y/len};
      $('pad').firstElementChild.style.transform='translate('+stick.x*34+'px,'+stick.y*34+'px)';
    }else if(!document.pointerLockElement&&drag?.id===e.pointerId){
      look((e.clientX-drag.x)*1.7,(e.clientY-drag.y)*1.7);drag.x=e.clientX;drag.y=e.clientY;
    }
  });
  $('pad').onpointerdown=e=>{pad=e.pointerId;$('pad').setPointerCapture(pad);};
  document.querySelectorAll('[data-key]').forEach(b=>b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);});
  function up(e){
    if(e.pointerType!=='touch'){if(!e.button)keys.delete('fire');else zoom=false;}
    if(e.target.dataset?.key)keys.delete(e.target.dataset.key);
    if(e.pointerId===drag?.id)drag=null;
    if(e.pointerId===pad){pad=null;stick={x:0,y:0};$('pad').firstElementChild.style.transform='';}
  }
  window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
  document.addEventListener('pointerlockchange',()=>{drag=null;if(!document.pointerLockElement){keys.delete('fire');zoom=false;}});
  document.addEventListener('keydown',e=>{
    if(modal.open||loading||e.ctrlKey||e.altKey||e.metaKey)return;
    sound.start();
    if(!game){
      if(e.code==='ArrowRight')choose(selected+1);
      if(e.code==='ArrowLeft')choose(selected-1);
      if(e.code==='Enter'&&document.activeElement===document.body)$('enter').click();
      return;
    }
    if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
    if(e.repeat)return;
    keys.add(e.code);
    const fn={KeyQ:order,KeyB:squad,KeyV:vehicle,KeyT:changeSpeed,KeyP:pause,Escape:pause,KeyM:atlas,KeyN:atlas,KeyL:worldMap,
      KeyC:()=>game.stance(1),KeyZ:()=>game.stance(2),KeyX:()=>{zoom=!zoom;},KeyE:()=>game.field&&interact()}[e.code];
    if(fn)fn();
    if(/^Digit[1-6]$/.test(e.code))ride(Number(e.code.at(-1))-1);
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){release();if(game&&!modal.open&&!loading)pause();sound.ctx?.suspend();}
    else if(sound.ctx)sound.start();
  });
  window.addEventListener('resize',()=>view?.resize());
})(Ember);
