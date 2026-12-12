(function(I){
  'use strict';
  const $=id=>document.getElementById(id),all=q=>document.querySelectorAll(q);
  const svg=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const text=(id,s)=>{if($(id).textContent!==String(s))$(id).textContent=s;};
  const hide=(id,h=true)=>$(id).hidden=h;
  const {clamp}=I,fmt=n=>String(Math.floor(n)).padStart(2,'0');
  const clock=t=>fmt(t/60)+':'+fmt(t%60);
  const settings={quality:'auto',audio:true,music:true,labels:true,stats:false,map:0,difficulty:1,wins:[0,0,0]};
  const storage='island-command.1';
  try{Object.assign(settings,JSON.parse(localStorage.getItem(storage))||{});}catch{}
  function save(){try{localStorage.setItem(storage,JSON.stringify(settings));}catch{}}
  const selected=new Set(),keys=new Set(),contacts=new Map(),canvas=$('scene'),panel=$('panel');
  const overlay=$('overlay').getContext('2d'),radar=$('map').getContext('2d');
  let state,world,pictures,branch=0,card=-1,skill=-1,follow=0,mode='plan',speed=1;
  let stageMap=0,level=1,drag=null,pinch=0,lastTime=0,elapsed=0,frames=0,slow=0,fast=0,acc=0,notice=0;
  const sound=new I.CommandSound();
  let miniBase=null,glLost=false;
  const approach=['步行或沿桥机动','跨海直接抵达','沿岸机动','固定部署'];
  const skills=[
    ['集结号','目标岛上的蓝方编队争夺力提高 60%，持续 14 秒。冷却 32 秒。'],
    ['空投支援','目标岛的蓝方编队恢复 65 点耐力，并获得两个临时无人机编队，持续 23 秒。受编队上限限制，冷却 42 秒。']
  ];
  const sections=['maps','helpPage','config','end'];
  const unlock=()=>sound.unlock();
  const cue=(name,where)=>sound.sound(name,sound.pan(where,world.current));
  function message(str){
    text('note',str);hide('note',false);clearTimeout(notice);notice=setTimeout(()=>hide('note'),1950);
  }
  function log(str){
    const row=document.createElement('div');row.textContent=str;$('news').append(row);
    if($('news').childElementCount>3)$('news').firstChild.remove();
    setTimeout(()=>row.remove(),4800);
  }
  function modal(page){
    hide('details');keys.clear();drag=null;contacts.clear();hide('selectionBox');
    for(const id of sections)hide(id,id!==page);
    hide('close',page==='end');
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
  }
  function close(){
    if(state.ended&&$('end').hidden){modal('end');return;}
    if(!state.ended)panel.close();
    lastTime=0;
  }
  function mapMenu(){
    stageMap=settings.map;level=settings.difficulty;
    const list=$('mapList');list.replaceChildren();
    for(const info of I.missions){
      const id=I.missions.indexOf(info),btn=document.createElement('button'),map=I.mapFor(id);
      btn.innerHTML='<canvas width="160" height="106"></canvas><span>'+info.name+'<small>'+info.tag+' · '+info.goal+' 分</small></span><b>'+settings.wins[id]+' 胜</b>';
      drawMap(btn.querySelector('canvas').getContext('2d'),map,true);
      btn.classList.toggle('on',id===stageMap);
      btn.onclick=()=>{stageMap=id;syncMap();};list.append(btn);
    }
    syncMap();modal('maps');
  }
  function syncMap(){
    all('#mapList button').forEach((b,i)=>b.classList.toggle('on',i===stageMap));
    all('#levels button').forEach((b,i)=>b.classList.toggle('on',level===i));
  }
  function preferences(){
    for(const id of ['stats','labels','audio','music'])$(id).checked=settings[id];
    sound.set(settings.audio,settings.music,settings);
    $('music').disabled=!settings.audio;
    for(const slider of all('#mix input'))slider.disabled=!settings.audio||(!settings.music&&slider.id==='musicLevel');
    hide('fps',!settings.stats);hide('markers',!settings.labels);
    all('[data-q]').forEach(el=>el.classList.toggle('on',settings.quality===el.dataset.q));save();
  }
  function finish(){
    mode='end';clear();const win=state.ended===1;
    if(win){settings.wins[settings.map]++;save();}
    text('outcome',win?'蓝方获胜':'红方获胜');
    text('endTitle',state.map.name+'  /  '+clock(state.time));
    text('finalScore',Math.floor(state.score[0])+'  —  '+Math.floor(state.score[1]));
    const a=state.stats;
    text('summary','占领 '+a.captures+' 次　增派 '+a.recruits+' 队　获得 '+a.crates+' 箱补给');
    modal('end');cue(win?'win':'loss');
  }
  function setGame(id,difficulty){
    settings.map=id;settings.difficulty=difficulty;save();
    state=I.create(id,difficulty);
    mode='plan';speed=1;acc=0;lastTime=0;frames=0;elapsed=0;slow=fast=0;
    world.set(state);
    $('news').replaceChildren();
    hide('note');hide('details');text('missionName',state.map.name);text('goal','目标 '+state.map.goal);
    makePins();clear();selectBranch(0);updateMode();
    miniBase=document.createElement('canvas');miniBase.width=492;miniBase.height=348;
    drawMap(miniBase.getContext('2d'),state.map,false);
    panel.close();
  }
  function updateMode(){
    const running=mode==='run';
    $('start').innerHTML=svg(running?'pause':'play')+'<span>'+(running?'暂停':mode==='plan'?'开始演习':'继续演习')+'</span>';
    $('start').classList.toggle('running',running);
    hide('speed',mode==='plan');text('speed',speed+'×');
    hide('practice',running);text('phase',mode==='plan'?'部署阶段':'演习暂停');
    updateAction();
  }
  function toggle(){
    if(state.ended||glLost)return;
    mode=mode==='run'?'pause':'run';lastTime=0;updateMode();cue(mode==='run'?'begin':'pause');
  }
  function clear(){
    card=skill=-1;selected.clear();follow=0;world.hideGhost();
    updateAction();
  }
  function selectBranch(id){
    branch=id;card=skill=-1;world.hideGhost();hide('details');
    all('#tabs button').forEach((e,i)=>{e.classList.toggle('on',id===i);e.setAttribute('aria-pressed',id===i);});
    $('cards').replaceChildren();$('cards').scrollLeft=0;
    for(const def of I.units.slice(id*6,id*6+6)){
      const b=document.createElement('button');b.className='card';b.dataset.unit=def.id;
      b.innerHTML='<img alt="" draggable="false" src="'+pictures[def.id]+'"><b>'+def.name+'</b><span class="cardCost">'+svg('cube')+def.cost+'</span><kbd>'+(def.id%6+1)+'</kbd>';
      b.onclick=()=>chooseUnit(def.id);
      b.onpointerenter=e=>{if(e.pointerType==='mouse')showDetails(b,def);};
      b.onpointerleave=()=>hide('details');
      $('cards').append(b);
    }
    updateAction();
  }
  function showDetails(button,def,action){
    const el=$('details'),pos=button.getBoundingClientRect();
    el.style.left=clamp(pos.x+pos.width*.5-126,12,innerWidth-269)+'px';
    if(def){
      const kind=approach[['land','air','sea','fixed'].indexOf(def.kind)];
      el.innerHTML='<span class="cost">'+svg('cube')+def.cost+'</span><strong>'+def.name+'</strong><p>'+kind+' · '+def.info+'</p><div class="numbers"><span>争夺 '+def.power+'</span><span>耐力 '+def.life+'</span><span>机动 '+def.speed+'</span></div>';
    }else el.innerHTML='<strong>'+skills[action][0]+'</strong><p>'+skills[action][1]+'</p>';
    hide('details',false);
  }
  function chooseUnit(id){
    if(card===id){clear();return;}
    clear();hide('details');
    if(state.supply[0]<I.units[id].cost){message('补给不足，等待补给恢复');cue('denied');return;}
    card=id;updateAction();sound.sound('unit',0,I.units[id].branch);
  }
  function chooseSkill(i){
    if(skill===i){clear();return;}
    clear();hide('details');
    if(state.cooldown[i]>0){message('支援冷却中');return;}
    skill=i;updateAction();
  }
  function mine(){return state.army.filter(u=>u.side===1&&selected.has(u.uid));}
  function updateAction(){
    all('.card').forEach(b=>b.classList.toggle('on',Number(b.dataset.unit)===card));
    all('.power').forEach((b,i)=>b.classList.toggle('on',skill===i));
    const troops=mine(),u=troops[0],choosing=card>=0||skill>=0,bulk=troops.length>1;
    canvas.classList.toggle('aim',choosing||selected.size>0);
    hide('selection',!u);hide('clear',!choosing);
    $('actionLine').classList.toggle('planning',!choosing&&!u);
    hide('tip',!!u||(!choosing&&mode==='run'));
    if(u){
      text('unitTitle',bulk?'已选 '+troops.length+' 队':u.def.name+'  '+Math.ceil(u.hp)+' / '+u.def.life);
      hide('return',troops.every(a=>a.def.kind==='fixed'));
      $('focus').classList.toggle('tracking',!!follow);
    }else if(card>=0){
      const def=I.units[card];
      text('tipText',def.name+' · '+(def.kind==='fixed'?'点击己方控制的岛屿建造':'点击目标岛部署，编队将自动前往'));
    }else if(skill>=0)text('tipText',skills[skill][0]+' · 点击 A、B 或 C 据点生效');
    else if(mode==='plan')text('tipText','选择下方编队，再点击岛屿部署。占领据点，率先获得 '+state.map.goal+' 分');
    else text('tipText','暂停中仍可部署和下令，按空格继续演习');
  }
  function selectGroup(u){
    clear();
    for(const a of state.army)if(a.side===1&&a.def.kind!=='fixed'&&a.dest===u.dest)selected.add(a.uid);
    updateAction();
  }
  function pickUnit(x,y){
    let u=null,best=clamp(3600/world.current.dist,13,38);
    for(const a of world.actors.values()){
      if(a.u.side!==1||!a.screen.visible)continue;
      const d=Math.min(Math.hypot(x-a.screen.x,y-a.screen.y),Math.hypot(x-a.tag.x,y-a.tag.y));
      if(d<best){u=a.u;best=d;}
    }
    return u;
  }
  function pointAt(x,y){
    const p=world.unproject(x,y);if(!p)return {};
    const site=I.closest(state.map,p.x,p.z);
    if(I.dist(site,p)>site.r+13)return {};
    return {site,p};
  }
  function issue(site,p,keep=false){
    if(!site){clear();return;}
    const n=site.i;
    if(card>=0){
      // For an island order use a safe distributed position, for a click on the base respect the cursor.
      const res=I.order(state,card,1,n,p&&I.dist(site,p)<site.r*.81?p:undefined);
      if(res.err){message(res.err);cue('denied');return;}
      world.pulse(res.u.x,res.u.z,1,1.4);cue('deploy',res.u);
      if(res.u.route.length)log(res.u.def.name+' → '+site.name);
      else log(res.u.def.name+' 已部署');
      if(!keep)clear();return;
    }
    if(skill>=0){
      if(!I.ability(state,skill,n)){message('请选择 A、B 或 C 据点');return;}
      world.pulse(site.x,site.z,1);cue(skill?'supply':'rally',site);message(skills[skill][0]+' 已就绪 · '+site.name+' 点');clear();return;
    }
    if(selected.size){
      if(n===4){message('对方基地不参加夺旗');return;}
      const troops=mine();let count=0;
      for(const u of troops)if(I.move(state,u,n,troops.length===1?p:null))count++;
      if(count){cue('order',site);world.pulse(site.x,site.z,1);log(count+' 个编队 → '+site.name);}
      else message('固定设施不能移动');
      clear();return;
    }
    const unit=state.army.find(u=>u.side===1&&u.dest===n&&u.def.kind!=='fixed');
    if(unit)selectGroup(unit);
    else world.center(site.x,site.z+8,96);
  }
  function clickMap(x,y,add=false,right=false,double=false){
    const u=pickUnit(x,y);
    if(u&&card<0&&skill<0&&!right){
      if(double){selectGroup(u);return;}
      if(!add)selected.clear();follow=0;
      if(add&&selected.has(u.uid))selected.delete(u.uid);else selected.add(u.uid);
      updateAction();cue('select');return;
    }
    const {site,p}=pointAt(x,y);
    if(right&&!selected.size){clear();return;}
    if(selected.size||card>=0||skill>=0)issue(site,p,add);
    else if(double&&site)world.center(site.x,site.z+7,88);
    else clear();
  }
  function makePins(){
    $('markers').replaceChildren();
    for(const n of state.map.nodes){
      const b=document.createElement('button');
      b.className='post';b.id='post'+n.i;
      b.innerHTML='<small hidden></small><span class="battle" hidden></span><span class="badge">'+(n.home?svg('base'):'')+'<b>'+n.name+'</b></span>';
      b.onclick=e=>issue(n,null,e.shiftKey);
      b.onpointerenter=()=>{if(card>=0)world.preview(I.units[card],n,!I.canOrder(state,card,1,n.i));};
      b.onpointerleave=()=>world.hideGhost();
      $('markers').append(b);
    }
  }
  function drawMap(ctx,map,tiny){
    const {width:w,height:h}=ctx.canvas;
    const px=x=>(x/266+.5)*w,py=z=>(z/212+.5)*h;
    ctx.fillStyle=['#123d4b','#37414b','#1a3d5b'][map.id];ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#b1ecff19';ctx.lineWidth=1;
    for(let i=0;i<=12;i++){
      ctx.beginPath();ctx.moveTo(i*w/12,0);ctx.lineTo(i*w/12,h);ctx.moveTo(0,i*h/12);ctx.lineTo(w,i*h/12);ctx.stroke();
    }
    ctx.strokeStyle='#b3d0d9a4';ctx.lineWidth=tiny?1:4;
    for(const l of map.bridges){ctx.beginPath();ctx.moveTo(px(l.p.x),py(l.p.z));ctx.lineTo(px(l.q.x),py(l.q.z));ctx.stroke();}
    for(const n of map.nodes){
      ctx.fillStyle=['#687c61','#be9458','#a7c9d7'][map.id];ctx.strokeStyle=['#a1b58c','#eedda4','#d5edfc'][map.id];
      ctx.beginPath();
      for(let i=0;i<=52;i++){
        const a=i*Math.PI/26,r=n.r*(1+.035*Math.sin(11*a)+.044*Math.sin(6*a+1));
        ctx.lineTo(px(n.x+r*Math.sin(a)),py(n.z+r*Math.cos(a)));
      }
      ctx.closePath();ctx.fill();ctx.stroke();
      if(tiny){ctx.fillStyle=n.home?(n.owner>0?'#48bdff':'#ff735b'):'#ffde8d';ctx.fillRect(px(n.x)-3,py(n.z)-3,6,6);}
    }
  }
  function minimap(){
    if(!$('map').offsetWidth)return;
    const c=radar,{width:w,height:h}=c.canvas,px=x=>(x/266+.5)*w,py=z=>(z/212+.5)*h;
    c.drawImage(miniBase,0,0);
    for(const u of state.army){c.fillStyle=u.side===1?'#46dcff':'#ff614c';c.fillRect(px(u.x)-4,py(u.z)-4,9,9);}
    for(const n of state.map.nodes){
      const x=px(n.x),y=py(n.z);c.fillStyle=n.owner===1?'#3ac2ff':n.owner===-1?'#ff735b':'#ffde8d';
      c.beginPath();c.arc(x,y,n.home?12:17,0,2*Math.PI);c.fill();
      if(!n.home){c.fillStyle='#0b1d2a';c.font='bold 24px Arial';c.textAlign='center';c.fillText(n.name,x,y+8);}
    }
    c.beginPath();c.strokeStyle='#f0ffffbd';c.lineWidth=2.5;
    const y1=$('deck').offsetTop;
    for(const [x,y] of [[0,64],[innerWidth,64],[innerWidth,y1],[0,y1]]){
      const p=world.unproject(x,y);if(p)c.lineTo(px(p.x),py(p.z));
    }
    c.closePath();c.stroke();
  }
  function pins(){
    const c=overlay;
    c.clearRect(0,0,innerWidth,innerHeight);
    if(!settings.labels)return;
    for(const n of state.map.nodes){
      const y=n.i===0?Math.min(21,world.current.dist*.115):11.12;
      const p=world.project(n.x,y,n.z),b=$('post'+n.i);
      b.hidden=!p.visible||p.y<74||p.y>innerHeight||p.x<0||p.x>innerWidth||world.current.dist<41;
      if(b.hidden)continue;
      b.style.left=p.x+'px';b.style.top=p.y+'px';
      const cls='post'+(n.home?' hq':'')+(n.owner===1?' blue':n.owner===-1?' red':'');
      if(b.className!==cls)b.className=cls;
      const detail=b.firstChild,sec=n.crate?Math.ceil(n.crate-state.time):0;
      const extra=sec?'补给 '+sec+'s':n.boost[0]>state.time?'集结 '+Math.ceil(n.boost[0]-state.time)+'s':'';
      detail.hidden=!extra;if(detail.textContent!==extra)detail.textContent=extra;
      const score=b.children[1];
      score.hidden=n.home||(!n.contest&&Math.abs(n.control)%100<.01);
      if(!score.hidden){
        const content=n.contest?'<b>'+Math.round(n.pressure[0])+'</b> / <i>'+Math.round(n.pressure[1])+'</i>':Math.floor(Math.abs(n.control))+'%';
        if(score.innerHTML!==content)score.innerHTML=content;
      }
    }
    for(const a of world.actors.values()){
      const p=a.tag,u=a.u;if(!p.visible||p.y<0||p.y>innerHeight)continue;
      const sel=selected.has(u.uid),x=Math.round(p.x),y=Math.round(p.y),w=sel?32:21;
      const col=sel?'#ffda70':u.side===1?'#40c6ff':'#ff6b55';
      c.fillStyle='#02111ed9';c.fillRect(x-w*.5-1,y-2,w+2,6);c.fillStyle=col;c.fillRect(x-w*.5,y-1,w*u.hp/u.def.life,3.5);
      if(sel||world.current.dist<68){
        c.font='bold 12px Arial, Microsoft YaHei';c.textAlign='center';
        c.fillStyle='#041524d6';const width=c.measureText(u.def.name).width+12;
        c.fillRect(x-width*.5,y-23,width,19);c.fillStyle='white';c.fillText(u.def.name,x,y-9);
      }
    }
  }
  function status(){
    text('credits',Math.floor(state.supply[0]));text('population',state.army.filter(u=>u.side===1).length);
    text('income','+'+Number(state.income[0].toFixed(1))+'/s');text('time',clock(state.time));
    for(const [k,name] of ['blue','red'].entries()){
      text(name+'Score',Math.floor(state.score[k]));$(name+'Line').style.transform='scaleX('+state.score[k]/state.map.goal+')';
    }
    all('.card').forEach(b=>b.classList.toggle('poor',state.supply[0]<I.units[b.dataset.unit].cost));
    all('.power').forEach((b,i)=>{
      const rest=Math.ceil(state.cooldown[i]);b.classList.toggle('waiting',!!rest);
      const k=b.querySelector('kbd'),label=rest?rest+'s':i?'E':'Q';
      if(k.textContent!==label)k.textContent=label;
    });
    if(selected.size)updateAction();
    minimap();
  }
  function processEvents(){
    for(const e of state.events){
      const n=state.map.nodes[e.site];
      if(e.type==='flag'&&e.side){
        log((e.side===1?'蓝方':'红方')+'占领 '+n.name+' 点');
        world.pulse(n.x,n.z,e.side);cue(e.side===1?'claim':'lost',n);
      }
      if(e.type==='out'){
        if(e.u.side===1)cue('out',e.u);
        world.pulse(e.u.x,e.u.z,e.u.side,1.36);
        if(selected.delete(e.u.uid))updateAction();
        if(follow===e.u.uid)follow=0;
      }
      if(e.type==='crate'||(e.type==='bonus'&&e.side===1))cue(e.type,n);
      if(e.type==='crate')log('补给箱抵达 '+n.name+' 点，16 秒后结算');
      if(e.type==='bonus')log((e.side===1?'蓝方':'红方')+'获得 115 补给');
    }
    state.events.length=0;
  }
  function resize(){
    const ratio=Math.min(2,devicePixelRatio);
    overlay.canvas.width=innerWidth*ratio;overlay.canvas.height=innerHeight*ratio;overlay.setTransform(ratio,0,0,ratio,0,0);
    if((innerWidth/innerHeight<.92)!==(world.cam.aspect<.92))world.home(true);
    world.resize();
  }
  function tick(now){
    requestAnimationFrame(tick);
    if(glLost||document.hidden)return;
    const dt=lastTime?clamp((now-lastTime)/1000,.001,.15):.016;lastTime=now;
    if(mode==='run'&&!panel.open){
      acc+=dt*speed;
      while(acc>=1/60&&!state.ended){I.step(state,1/60);acc-=1/60;}
      if(state.ended)finish();
    }
    processEvents();
    if(follow){
      const u=state.army.find(u=>u.uid===follow);
      if(u)world.center(u.x,u.z);
    }
    if(keys.size){
      const down=k=>Number(keys.has(k));
      world.pan((down('KeyD')-down('KeyA'))*dt*world.current.dist*.58,(down('KeyS')-down('KeyW'))*dt*world.current.dist*.58);
    }
    world.follow=follow;
    world.draw(dt,selected,mode!=='run',mode==='run'?clamp(acc*60,0,1):1);pins();
    sound.update(panel.open?'pause':mode,state,world.current,follow);
    if(frames%5===0)status();
    elapsed+=dt;frames++;
    if(elapsed>=1.2){
      const rate=frames/elapsed;
      text('fps',Math.round(rate)+' FPS · '+canvas.width+' × '+canvas.height);
      if(world.quality==='auto'&&!panel.open){
        slow=rate<44?slow+1:0;fast=rate>57?fast+1:0;
        const prev=world.scale;
        if(slow>=2){world.scale=Math.max(.73,prev-.092);slow=0;}
        if(fast>=5){world.scale=Math.min(1,prev+.069);fast=0;}
        if(world.scale!==prev)world.resize();
      }
      frames=elapsed=0;
    }
  }
  function bind(){
    for(const [i,name] of I.factions.entries()){
      const tab=document.createElement('button');tab.innerHTML=svg('branch'+i)+name;
      tab.onclick=()=>{selectBranch(i);cue('select');};$('tabs').append(tab);
    }
    const actions={start:toggle,speed:()=>{speed=speed===1?2:speed===2?.5:1;updateMode();},
      guide:()=>modal('helpPage'),
      instructions:()=>modal('helpPage'),options:()=>modal('config'),close,mission:mapMenu,restart:mapMenu,change:mapMenu,
      newGame:()=>setGame(stageMap,level),again:()=>setGame(state.map.id,state.level),
      full:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{message('当前浏览器不支持全屏');}},
      zoomIn:()=>world.zoom(.77),zoomOut:()=>world.zoom(1.27),north:()=>{follow=0;world.home();},clear,cancel:clear,
      focus:()=>{const u=mine()[0];if(!u)return;follow=follow?0:u.uid;
        if(follow){
          const soldier=u.def.id===0||u.def.branch===5;
          world.center(u.x,u.z,u.def.kind==='air'?33:soldier?15:27);
          world.goal.angle=u.def.kind==='air'?.598:.886;
        }
        else world.home();updateAction();},
      more:()=>{const u=mine()[0];if(u)selectGroup(u);},return:()=>issue(state.map.nodes[0]),
      retire:()=>{const refund=I.recycle(state,selected);message('编队已撤回，返还 '+refund+' 补给');clear();}
    };
    for(const [id,fn] of Object.entries(actions))$(id).onclick=fn;
    if(!document.fullscreenEnabled)hide('full');
    for(const key of ['audio','music','stats','labels'])$(key).onchange=()=>{
      settings[key]=$(key).checked;preferences();unlock();
      if(key==='music'&&settings.music)sound.preview('musicLevel');
      else cue('select');
    };
    all('[data-q]').forEach(b=>b.onclick=()=>{settings.quality=b.dataset.q;world.quality=settings.quality;world.scale=1;resize();preferences();});
    all('#levels button').forEach((b,i)=>b.onclick=()=>{level=i;syncMap();});
    all('.power').forEach((b,i)=>{
      b.onclick=()=>chooseSkill(i);b.onpointerenter=e=>{if(e.pointerType==='mouse')showDetails(b,null,i);};
      b.onpointerleave=()=>hide('details');
    });
    panel.oncancel=e=>{e.preventDefault();close();};
    $('map').onpointerdown=e=>{
      const b=$('map').getBoundingClientRect();follow=0;
      world.center(((e.clientX-b.left)/b.width-.5)*266,((e.clientY-b.top)/b.height-.5)*212,98);
    };
    canvas.oncontextmenu=e=>e.preventDefault();
    canvas.onwheel=e=>{e.preventDefault();world.zoom(Math.exp(clamp(e.deltaY,-175,175)*.00137));};
    canvas.onpointerdown=e=>{
      canvas.setPointerCapture(e.pointerId);hide('details');contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      drag={x:e.clientX,y:e.clientY,a:e.clientX,b:e.clientY,mode:e.button===2?'orbit':e.button===1||e.pointerType==='touch'?'pan':'box',moved:false};
      if(contacts.size>1){pinch=I.dist(...[...contacts.values()].map(p=>({x:p.x,z:p.y})));drag=null;}
    };
    canvas.onpointermove=e=>{
      const x=e.clientX,y=e.clientY;
      if(contacts.has(e.pointerId))contacts.set(e.pointerId,{x,y});
      if(contacts.size===2){
        const [a,b]=contacts.values(),d=Math.hypot(a.x-b.x,a.y-b.y);
        if(pinch&&d>1)world.zoom(pinch/d);pinch=d;return;
      }
      if(!drag){
        if(card>=0){const {site,p}=pointAt(x,y);world.preview(I.units[card],site,site&&!I.canOrder(state,card,1,site.i),p);}
        return;
      }
      const dx=x-drag.a,dy=y-drag.b;
      if(Math.hypot(x-drag.x,y-drag.y)>5)drag.moved=true;
      if(!drag.moved)return;
      drag.a=x;drag.b=y;
      if(drag.mode==='orbit'){
        world.goal.yaw-=dx*.006;world.goal.angle=clamp(world.goal.angle+dy*.005,.285,1.44);
      }else if(drag.mode==='pan'){
        follow=0;world.pan(-dx*.77*world.current.dist/innerHeight,-dy*.99*world.current.dist/innerHeight);
      }else{
        hide('selectionBox',false);
        Object.assign($('selectionBox').style,{left:Math.min(x,drag.x)+'px',top:Math.min(y,drag.y)+'px',
          width:Math.abs(x-drag.x)+'px',height:Math.abs(y-drag.y)+'px'});
      }
    };
    canvas.onpointerup=e=>{
      contacts.delete(e.pointerId);
      const d=drag;drag=null;hide('selectionBox');if(!d)return;
      if(!d.moved){clickMap(e.clientX,e.clientY,e.shiftKey,e.button===2);return;}
      if(d.mode==='box'){
        if(!e.shiftKey)clear();
        for(const a of world.actors.values()){
          const p=a.screen;
          if(a.u.side===1&&p.visible&&(p.x-d.x)*(p.x-e.clientX)<=0&&(p.y-d.y)*(p.y-e.clientY)<=0)selected.add(a.u.uid);
        }
        updateAction();
      }
    };
    canvas.ondblclick=e=>clickMap(e.clientX,e.clientY,false,false,true);
    canvas.onpointercancel=e=>{contacts.delete(e.pointerId);drag=null;hide('selectionBox');};
    canvas.onpointerleave=()=>world.hideGhost();
    window.addEventListener('keydown',e=>{
      if(panel.open||e.metaKey||e.ctrlKey||e.altKey||!world)return;
      unlock();const key=e.code;
      if(['KeyW','KeyA','KeyS','KeyD'].includes(key)){follow=0;keys.add(key);return;}
      if(key==='Space'||key==='Tab')e.preventDefault();
      if(e.repeat)return;
      if(key==='Space')toggle();
      if(key==='Escape')clear();
      if(key==='KeyR')actions.north();
      if(key==='Tab')selectBranch((branch+(e.shiftKey?5:1))%6);
      if(key==='KeyQ'||key==='KeyE')chooseSkill(key==='KeyQ'?0:1);
      if(/^Digit[1-6]$/.test(key))chooseUnit(branch*6+Number(key.slice(-1))-1);
    });
    window.addEventListener('keyup',e=>keys.delete(e.code));
    window.addEventListener('blur',()=>{keys.clear();drag=null;contacts.clear();hide('selectionBox');if(mode==='run')toggle();});
    window.addEventListener('resize',resize);
    document.addEventListener('pointerdown',unlock,{passive:true});
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();glLost=true;if(mode==='run'){mode='pause';updateMode();}message('图形设备已暂停，正在恢复');});
    canvas.addEventListener('webglcontextrestored',()=>{glLost=false;resize();});
  }
  try{
    world=new I.World(canvas);world.quality=settings.quality;pictures=world.thumbnails();
    sound.set(settings.audio,settings.music,settings);
    sound.controls(settings,save,'编队移动');
    bind();preferences();resize();setGame(settings.map,settings.difficulty);
    status();tick(performance.now());hide('loading');
  }catch(error){
    console.error(error);$('loading').querySelector('span').textContent='场景加载失败，请使用启用硬件加速的 Chrome 或 Edge 打开完整项目。';
  }
})(window.Isles);
