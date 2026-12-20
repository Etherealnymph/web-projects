'use strict';
(()=>{
const {T,V,clamp}=SB,$=id=>document.getElementById(id);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.052,400);
const surface=$('sky'),loading=$('loading'),ui=$('ui'),sheet=$('sheet'),content=$('content');
const compact=matchMedia('(pointer:coarse)').matches||innerWidth<700;
let renderer;
try{
  renderer=new T.WebGLRenderer({canvas:surface,antialias:!compact,preserveDrawingBuffer:false,powerPreference:'high-performance',alpha:false});
}catch{
  loading.querySelector('span').textContent='需要支持 WebGL 的浏览器。请打开硬件加速后再试。';return;
}
renderer.outputColorSpace=T.SRGBColorSpace;
scene.fog=new T.Fog(0x9e86c6,12,63);
const {places}=SB;
const pos=new V(),base=new V(),vel=new V(),wish=new V(),origin=new V();
const space=SB.universe(scene),flora=SB.field(scene,config.quality==='low'||(config.quality==='auto'&&compact)),animals=SB.creatures(scene,compact);
const layers=SB.layers(scene,compact);
const label=SB.wordmark();label.renderOrder=8;scene.add(label);
let targetYaw=0,targetPitch=0,yaw=0,pitch=0,auto=false,autotime=0,joystick=[0,0],pressed=new Set(),speedBoost=0;
let t=0,prev=0,place=0,stamp=0,reset=true,shot=false,first=true,noticeTimer,qualityMult=1,portrait=false;
let soundContext=null,mix=null,ambient=[];
const call=name=>document.querySelector('[data-act="'+name+'"]');
function size(){
  cam.aspect=innerWidth/innerHeight;portrait=cam.aspect<.96;
  cam.fov=portrait?72:64;cam.updateProjectionMatrix();
  const cap=config.quality==='high'?2:config.quality==='low'?.8:compact?1.33:1.5;
  renderer.setPixelRatio(Math.min(cap,devicePixelRatio||1,2450/Math.max(innerWidth,innerHeight))*qualityMult);
  renderer.setSize(innerWidth,innerHeight,false);
}
function popup(text,duration=2500){
  clearTimeout(noticeTimer);$('notice').textContent=text;$('notice').hidden=false;
  noticeTimer=setTimeout(()=>$('notice').hidden=true,duration);
}
function release(){
  clearStick();orbit=null;meet.helm.stopInput();pressed.clear();speedBoost=0;
}
const atlas=SB.atlas(scene,compact),systems=SB.systems(scene,compact);
let zone='home',seaZone='home',animalTime=0,peopleTime=0;
const meet=SB.companions(scene,cam,pos,vel,{
  guard:systems.guard,
  turn(y,p,snap){
    if(!snap)yaw=y+Math.atan2(Math.sin(yaw-y),Math.cos(yaw-y));
    targetYaw=y;targetPitch=p;
    if(snap){yaw=y;pitch=p;}
  },
  angles:()=>[yaw,pitch],
  halt(){release();vel.set(0,0,0);setAuto(false);},
  chime,notice:popup,visit,choose,guide:()=>choose('wild')
});
function travel(i,id,readNow=false){
  place=(i+places.length)%places.length;
  const [name,x,y,z,,mode]=places[place];
  release();vel.set(0,0,0);origin.set(x,y,z);zone=seaZone=mode;
  const {focus,view,angles}=atlas.enter(zone,place,origin,id,portrait,animalTime,peopleTime);
  systems.enter(zone,origin,portrait,t);
  meet.enter(zone,focus,systems.items);
  pos.copy(origin).add(view);
  targetYaw=yaw=angles.yaw;targetPitch=pitch=angles.pitch;
  $('title').textContent=id==='orbit'?'环月远望':name;
  $('number').textContent=String(place+1).padStart(2,'0')+'　/　'+String(places.length).padStart(2,'0');
  reset=true;autotime=0;
  if(readNow&&focus?.story)meet.read(focus);
  move(0);
}
function visit(id,readNow=false){
  const mode=SB.wild[id]?'wild':['kuafu','houyi','nuwa'].includes(id)?'myth':'moon';
  warp(places.findIndex(p=>p[5]===mode),id,readNow);
}
function move(dt){
  const has=k=>+pressed.has(k);
  t+=dt;animalTime+=dt*Number(config.animal);peopleTime+=dt*Number(config.people);
  systems.update(t);
  const turn=has('KeyD')+has('ArrowRight')-has('KeyA')-has('ArrowLeft')+joystick[0];
  const drive=clamp(has('KeyW')+has('ArrowUp')-has('KeyS')-has('ArrowDown'),-1,1);
  const fly=drive-joystick[1]+(auto?.37:0)+speedBoost;
  const rise=has('KeyE')-has('KeyQ');
  const boost=has('ShiftLeft')||has('ShiftRight');
  meet.helm.drive(dt,turn,rise-joystick[1],drive,boost);
  // Keep new encounters within sight in deep space, without retiring a ridden visitor.
  const locked=meet.locked&&!meet.helm.manual;
  const cast=atlas.update(animalTime,peopleTime,pos,cam,locked,meet.mount);
  if(!locked&&!animals.targets.includes(meet.mount))seaZone=(zone==='moon'||zone==='solar')&&pos.distanceTo(origin)>96?'wild':zone;
  const shoals=animals.update(pos,animalTime,portrait,reset,seaZone,locked);
  if(auto){
    autotime+=dt;targetYaw+=dt*.065*Math.sin(autotime*.16);
    targetPitch=.044+.052*Math.sin(autotime*.28);
  }else if(meet.steering&&!meet.helm.manual){
    targetYaw-=turn*dt*1.94;targetPitch=clamp(targetPitch+(rise+fly)*dt*1.59,-1.46,1.46);
  }
  const d=1-Math.exp(-dt*9);
  yaw+=(targetYaw-yaw)*d;pitch+=(targetPitch-pitch)*d;
  if(!meet.follow(dt,animalTime,yaw,pitch,portrait)){
    cam.rotation.set(pitch,yaw,0,'YXZ');
    speedBoost*=Math.exp(-dt*4);
    wish.set(turn,0,-fly).applyQuaternion(cam.quaternion);wish.y+=rise;
    if(wish.length()>1)wish.normalize();
    wish.multiplyScalar((boost?32:5.2)*Number(config.speed));
    vel.lerp(wish,1-Math.exp(-dt*3.7));pos.addScaledVector(vel,dt);
  }
  systems.guard(pos,vel);
  base.set(Math.floor(pos.x/25)*25,Math.floor(pos.y/25)*25,Math.floor(pos.z/25)*25);
  cam.position.copy(pos).sub(base);
  if(config.motion&&!meet.occupied())cam.position.y+=Math.sin(t*.62)*.039;
  const biome=place%5;
  space(cam,t,renderer.getPixelRatio(),biome);
  flora.tick(pos,base,t,biome,origin,zone);
  systems.render(pos,base,t);
  atlas.render(base);animals.render(base);meet.render(base);meet.update(cast,shoals,dt);
  layers(pos,base,t,renderer.getPixelRatio());
  label.position.copy(origin).sub(base);label.position.y+=portrait?4.1:3.98;label.position.z-=36;
  label.scale.setScalar(portrait?36*cam.aspect*1.37:Math.min(43,cam.aspect*26.2));
  label.material.depthTest=pos.distanceTo(origin)>12;
  label.visible=zone==='home'&&config.sign&&pos.distanceTo(origin)<64&&!meet.mount;
  label.material.opacity=clamp((64-pos.distanceTo(origin))/27,0,1);
  reset=false;
  if(stamp%9===0||!dt)$('coords').textContent='X '+Math.round(pos.x)+'　Y '+Math.round(pos.y)+'　Z '+Math.round(pos.z);
}
function animate(now){
  const real=prev?(now-prev)/1000:0,dt=Math.min(.1,real);prev=now;
  if(!document.hidden){
    if(!sheet.open)move(dt);
    renderer.render(scene,cam);
    if(shot){shot=false;saveImage();}
    if(config.quality==='auto'&&stamp>4&&stamp<65&&!sheet.open){
      costs.push(real);
      if(costs.length===26){
        const avg=costs.sort((a,b)=>a-b)[17];
        const factor=avg>.086?.59:avg>.052?.78:1;
        if(factor!==1){qualityMult=factor;size();}
      }
    }
    if(first){
      first=false;loading.style.opacity=0;loading.style.pointerEvents='none';
      setTimeout(()=>loading.hidden=true,740);
    }
    stamp++;
  }
  requestAnimationFrame(animate);
}
const costs=[];

function sound(){
  if(config.sound&&window.AudioContext){
    if(!soundContext){
      const ac=soundContext=new AudioContext();
      mix=ac.createGain();mix.gain.value=0;mix.connect(ac.destination);
      for(const freq of [110,164.81,220.4,277.18,329.63]){
        const g=ac.createGain(),o=ac.createOscillator(),lfo=ac.createOscillator(),a=ac.createGain();
        g.gain.value=.036;lfo.frequency.value=.012+freq*.00016;a.gain.value=.025;
        lfo.connect(a);a.connect(g.gain);o.frequency.value=freq;
        o.connect(g);g.connect(mix);o.start();lfo.start();ambient.push(o,lfo);
      }
    }
    if(soundContext.state==='suspended')soundContext.resume().catch(()=>{});
  }
  if(mix)mix.gain.setTargetAtTime(config.sound&&!document.hidden?.4:0,soundContext.currentTime,.28);
  call('sound').setAttribute('aria-pressed',String(config.sound));
}
function chime(){
  if(!config.sound||!mix)return;
  const ac=soundContext,t=ac.currentTime;
  [523.25,659.25,783.99].forEach((freq,i)=>{
    const o=ac.createOscillator(),g=ac.createGain(),start=t+i*.16;
    o.frequency.value=freq;g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(.14,start+.045);
    g.gain.exponentialRampToValueAtTime(.00001,start+2.7);
    o.connect(g);g.connect(mix);o.start(start);o.stop(start+2.8);
  });
}
function setAuto(on){
  if(on&&meet.mount)return;
  if(on&&meet.occupied())meet.stop(true);
  auto=on;call('auto').setAttribute('aria-pressed',String(on));call('auto').querySelector('span').textContent=on?'停止漫游':'自动漫游';
  if(on){autotime=0;release();}
}
function saveImage(){
  surface.toBlob(blob=>{
    if(!blob)return popup('无法生成照片，请尝试降低画质。');
    const img=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=img;a.download='Starbloom-'+Date.now()+'.png';
    a.click();setTimeout(()=>URL.revokeObjectURL(img),30000);
    popup('已生成无界面照片');
  },'image/png');
}
function modal(title,body){
  sheet.classList.remove('guide');
  release();
  content.innerHTML='<h2 id="sheet-title">'+title+'</h2><div class="sheet-body">'+body+'</div>';
  const done=content.querySelector('[data-act="close"]');
  sheet.classList.toggle('options',!!done);
  if(done){
    const bar=document.createElement('div');
    bar.className='sheet-actions';
    const full=content.querySelector('[data-act="full"]');
    if(full)bar.append(full);
    bar.append(done);
    content.append(bar);
  }
  if(!sheet.open)sheet.showModal();
}
function choose(tab='places'){
  const tabs={places:'星域',wild:'坐骑',myth:'神话'};
  const info={places:'选择地标跃迁。星环群岛可近看天体，广寒月宫可登月。',wild:'选择灵兽，靠近后点骑乘或按 F。骑上后可跟随动物，也可自己掌舵。',myth:'走近人物读故事，或点选月宫中的嫦娥、吴刚和玉兔。'};
  let body='<div class="guide-tabs">'+Object.entries(tabs).map(([key,name])=>
    '<button data-act="tab-'+key+'" aria-pressed="'+(tab===key)+'">'+name+'</button>').join('')+'</div>';
  const card=(act,i,name,sub,selected=false)=>{
    const style='background-position:'+(i%6)*20+'% '+Math.floor(i/6)*25+'%';
    return '<button class="postcard" data-act="'+act+'"'+(selected?' aria-current="location"':'')+'>'+
      '<i aria-hidden="true" style="'+style+'"></i><b>'+name+'</b><small>'+sub+'</small></button>';
  };
  body+='<p class="guide-note">'+info[tab]+'</p><div class="cards">';
  if(tab==='places'){
    body+=places.map(([name,,,,,,sub],i)=>card('go'+i,i,name,place===i?'当前位置':sub,place===i)).join('');
  }else{
    const wild=tab==='wild';
    body+=Object.entries(wild?SB.wild:SB.stories).map(([id,[name,sub]],i)=>
      card('visit-'+id,i+(wild?9:21),name,sub)).join('');
  }
  modal('星图',body+'</div>');
  sheet.classList.add('guide');
}
const decimal=n=>Number(n)===0?'暂停':Number(n).toFixed(2).replace(/\.?0+$/,'')+' ×';
function speedControl(key,label,min,max,step){
  return '<label class="pace">'+label+'<output for="'+key+'">'+decimal(config[key])+'</output>'+
    '<input type="range" id="'+key+'" data-key="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+config[key]+'"></label>';
}
function resetSpeed(){
  for(const key of ['speed','animal','people']){
    config[key]='1';$(key).value=1;$(key).parentNode.querySelector('output').textContent=decimal(1);
  }
  remember();
}
function settings(){
  function select(k,name,values){
    return '<label>'+name+'<select data-key="'+k+'">'+values.map(([v,n])=>'<option value="'+v+'" '+(config[k]===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
  }
  const check=(k,n)=>'<label>'+n+'<input type="checkbox" data-key="'+k+'" '+(config[k]?'checked':'')+'></label>';
  modal('设置',select('mode','界面外观',[['auto','跟随系统'],['light','日间'],['dark','夜间']])+
    select('font','字号',[['14','小'],['16','标准'],['18','大']])+select('width','窗口内容宽度',[['small','紧凑'],['regular','标准'],['wide','铺满']])+
    select('quality','渲染画质',[['auto','自动'],['low','流畅'],['high','精细']])+
    speedControl('speed','第一人称前进速度',.25,8,.25)+speedControl('animal','动物与跟随速度',0,4,.1)+
    speedControl('people','人物动作速度',0,4,.1)+'<button data-act="resetSpeed">还原三项速度</button>'+
    check('sign','花园署名')+check('motion','风动与镜头起伏')+check('sound','环境音')+
    '<p>拖动环视，轻点悬浮花簇唤起涟漪。双击或按 H 隐藏界面，再次双击恢复。WASD 移动，Q 降低，E 升高，Shift 加速。按 M 打开星图，按 F 骑乘、下骑或读故事，按 V 切换骑乘视角。点击左上角回到初始花园。</p>'+
    '<p><b>骑乘</b>　按 R 切换跟随动物和自由操控，自动记住选择。拖动环视，滚轮调节距离，按 C 将镜头回正。</p>'+
    '<p><b>自由操控</b>　左滑杆控制转向和升降，松开后沿当前航向平飞。右滑杆调速，点悬停或继续。键盘用 A / D 转向，Q / E 下降或爬升，W / S 调速，按住 Shift 加速，空格悬停或继续。自由操控速度独立于动物速度。</p>'+
    '<a target="_blank" rel="noopener noreferrer" href="https://etherealnymph.github.io/web-projects/index.html">作者 Etherealnymph ↗</a>'+
    (document.fullscreenEnabled?'<button data-act="full">切换全屏</button>':'')+'<button data-act="close">完成</button>');
}
function clean(){
  release();
  const hidden=ui.classList.toggle('clean');
  ui.inert=hidden;
  if(hidden)popup('双击画面或按 H 恢复界面',1900);
}
function warp(i,id,readNow=false){
  if(sheet.open)sheet.close();
  setAuto(false);travel(i,id,readNow);chime();
  surface.animate?.([{opacity:.24},{opacity:1}],{duration:620,easing:'ease-out'});
}
const actions={
  close:()=>sheet.close(),places:choose,settings,clean,home:()=>warp(0),
  next:()=>warp(place+1),prev:()=>warp(place-1),auto:()=>setAuto(!auto),
  sound:()=>{config.sound=!config.sound;sound();remember();chime();},
  photo:()=>{shot=true;},resetSpeed,
  follow:()=>meet.helm.mode(false,meet.seat),pilot:()=>meet.helm.mode(true,meet.seat),
  center:()=>meet.helm.center(meet.seat),brake:meet.helm.brake,
  meet:()=>meet.interact(),view:()=>meet.another(),stop:()=>meet.stop(),
  rewind:()=>meet.stepPage(-1),continue:()=>meet.stepPage(1),
  full:async()=>{try{sheet.close();if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{popup('当前窗口不支持全屏');}}
};
document.addEventListener('click',e=>{
  const what=e.target.closest('[data-act]')?.dataset.act;
  if(!what)return;
  if(e.detail&&e.target.closest('button')===document.activeElement)document.activeElement.blur();
  if(/^go\d+$/.test(what))warp(+what.slice(2));
  else if(what.startsWith('tab-'))choose(what.slice(4));
  else if(what.startsWith('visit-'))visit(what.slice(6));
  else actions[what]?.();
});
content.addEventListener('input',e=>{
  const k=e.target.dataset.key;if(!k||e.target.type!=='range')return;
  config[k]=e.target.value;remember();
  e.target.parentNode.querySelector('output').textContent=decimal(config[k]);
});
content.addEventListener('change',e=>{
  const k=e.target.dataset.key;if(!k)return;
  config[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;remember();appearance();
  if(k==='quality'){qualityMult=1;costs.length=0;size();}
  if(k==='sound')sound();
});
let orbit=null,lastTap=0;
surface.addEventListener('pointerdown',e=>{
  if(e.button!==0||orbit)return;
  orbit={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};surface.setPointerCapture(e.pointerId);
  if(config.sound&&soundContext?.state!=='running')sound();
});
surface.addEventListener('pointermove',e=>{
  if(!orbit||orbit.id!==e.pointerId)return;
  const dx=e.clientX-orbit.x,dy=e.clientY-orbit.y;
  orbit.x=e.clientX;orbit.y=e.clientY;orbit.d+=Math.abs(dx)+Math.abs(dy);
  if(orbit.d>4){
    if(auto)setAuto(false);
    if(!meet.steering)meet.manual();
    const gain=Math.min(.008,2.2/Math.min(innerWidth,innerHeight));
    targetYaw-=dx*gain;targetPitch=clamp(targetPitch-dy*gain,-1.52,1.52);
  }
});
const pointAt=(x,y)=>{
  const ray=new V(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(cam).sub(cam.position).normalize();
  if(!ui.classList.contains('clean')&&meet.pick(ray))return;
  const p=flora.select(cam.position,ray,base);
  flora.burst(p,t);chime();
};
surface.addEventListener('pointerup',e=>{
  if(!orbit||e.pointerId!==orbit.id)return;
  if(orbit.d<6){
    const now=performance.now();
    if(lastTap&&now-lastTap<335){clean();lastTap=0;}else{lastTap=now;pointAt(e.clientX,e.clientY);}
  }
  orbit=null;
});
surface.addEventListener('lostpointercapture',()=>orbit=null);
surface.addEventListener('wheel',e=>{
  e.preventDefault();setAuto(false);if(meet.wheel(e.deltaY))return;meet.manual();speedBoost=clamp(speedBoost-e.deltaY*.012,-3,3);
},{passive:false});
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||sheet.open)return;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','KeyA','KeyD','KeyE','KeyQ','ShiftLeft','ShiftRight'].includes(e.code)){
    e.preventDefault();if(!meet.steering)meet.manual();pressed.add(e.code);if(auto)setAuto(false);return;
  }
  if(e.repeat)return;
  if(e.code==='KeyH'||e.code==='Escape'&&ui.classList.contains('clean'))clean();
  else if(e.code==='Escape')meet.stop();
  if(e.code==='KeyF')meet.interact();
  if(e.code==='KeyV')meet.another();
  if(e.code==='KeyR'&&meet.mount)meet.helm.mode(!meet.helm.manual,meet.seat);
  if(e.code==='KeyC'&&meet.mount)meet.helm.center(meet.seat);
  if(e.code==='KeyM')choose();
  if(e.code==='Home')warp(0);
  if(e.code==='KeyP')shot=true;
  if(e.code==='Space'&&!e.target.closest('button')){
    e.preventDefault();
    if(meet.mount)meet.helm.brake();else setAuto(!auto);
  }
});
addEventListener('keyup',e=>{
  pressed.delete(e.code);
  if(meet.helm.manual&&['KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code))meet.helm.save();
});
addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{release();sound();prev=0;});
document.querySelectorAll('[data-hold]').forEach(btn=>{
  btn.onpointerdown=e=>{e.preventDefault();setAuto(false);if(!meet.steering)meet.manual();btn.setPointerCapture(e.pointerId);pressed.add(btn.dataset.hold);};
  btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=()=>pressed.delete(btn.dataset.hold);
});
const joy=$('joy');
let stickId=null;
function clearStick(){
  if(stickId!==null&&joy.hasPointerCapture(stickId))joy.releasePointerCapture(stickId);
  stickId=null;joystick=[0,0];joy.firstElementChild.style.transform='';
}
function stick(e){
  if(stickId!==e.pointerId)return;
  const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const d=Math.max(r.width*.36,Math.hypot(x,y));
  const axis=v=>Math.sign(v)*Math.max(0,(Math.abs(v)-.085)/.915);
  joystick=meet.helm.manual?[axis(x/d),axis(y/d)]:[x/d,y/d];
  joy.firstElementChild.style.transform='translate('+x/d*r.width*.29+'px,'+y/d*r.width*.29+'px)';
}
joy.onpointerdown=e=>{
  if(stickId!==null||e.button!==0)return;
  e.preventDefault();setAuto(false);if(!meet.steering)meet.manual();
  stickId=e.pointerId;joy.setPointerCapture(stickId);stick(e);
};
joy.onpointermove=stick;
joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=e=>{if(stickId===e.pointerId)clearStick();};
surface.addEventListener('webglcontextlost',e=>{e.preventDefault();popup('图形设备暂停，正在恢复…',6000);});
surface.addEventListener('webglcontextrestored',()=>{size();popup('渲染已恢复');});
if(window.self!==window.top)call('photo').hidden=true;
size();travel(0);sound();addEventListener('resize',()=>{release();size();});
requestAnimationFrame(animate);
})();
