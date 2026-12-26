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
const {places,waypoint}=SB;
const pos=new V(),base=new V(),vel=new V(),wish=new V(),origin=new V();
const systems=SB.systems(scene,compact);
const space=SB.universe(scene),flora=SB.field(scene,config.quality==='low'||(config.quality==='auto'&&compact)),animals=SB.creatures(scene,compact,systems);
const layers=SB.layers(scene,compact);
const label=SB.wordmark();scene.add(label);
let targetYaw=0,targetPitch=0,yaw=0,pitch=0,auto=false,autotime=0,joystick=[0,0],pressed=new Set(),speedBoost=0;
let t=0,prev=0,place=0,stamp=0,reset=true,shot=false,first=true,noticeTimer,qualityMult=1,portrait=false;
let soundContext=null,mix=null,ambient=[];
const call=name=>document.querySelector('[data-act="'+name+'"]');
function size(){
  cam.aspect=innerWidth/innerHeight;portrait=cam.aspect<.96;
  cam.fov=portrait?72:64;cam.updateProjectionMatrix();label.fit(cam);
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
const atlas=SB.atlas(scene,compact,systems);
const weather=SB.weather(scene,compact),bridge=SB.bridge(scene,systems);
const passage=SB.passage(scene,systems,compact),palaces=SB.palaces(scene,systems),verse=SB.poetry($('verse'));
const prior=new V(),normal=new V(),forward=new V();
let animalTime=0,peopleTime=0,landed=null;
const meet=SB.companions(scene,cam,pos,vel,{
  guard:systems.guard,
  turn(y,p,snap){
    if(!snap)yaw=y+Math.atan2(Math.sin(yaw-y),Math.cos(yaw-y));
    targetYaw=y;targetPitch=p;
    if(snap){yaw=y;pitch=p;}
  },
  angles:()=>[yaw,pitch],
  halt(){release();vel.set(0,0,0);setAuto(false);},
  chime,notice:popup,visit,jump,choose,guide:()=>choose('wild')
});
let groundWorld=null,anchor=null,buildings={},anchorVector=new V();
let combat=null,cleared=new Set(),liberated=new Set();
const battlefield=$('battlefield');
let siegeFrame=null;
function enterSiege(){
  const area=groundWorld?.area;
  if(!area?.city||combat||siegeFrame)return;
  release();setAuto(false);$('notice').hidden=true;
  $('battlePlace').textContent=area.name+' · 烽火山河';
  $('battleLoading').hidden=false;
  const frame=siegeFrame=document.createElement('iframe');
  frame.title=area.name+'攻城战';
  frame.src='siege.html#starbloom='+area.id+'&sound='+Number(config.sound);
  battlefield.append(frame);battlefield.showModal();sound();
}
function leaveSiege(failed=false){
  if(!siegeFrame)return;
  siegeFrame.remove();siegeFrame=null;battlefield.close();
  release();prev=0;sound();stepGround(0,0,0);
  const area=groundWorld.area;
  popup(failed?'战场加载失败，请检查本地 siege.html 文件':area.name+' · 已返回街区'+(liberated.has(area.id)?' · 已攻克':''));
}
battlefield.addEventListener('cancel',e=>{e.preventDefault();leaveSiege();});
addEventListener('message',e=>{
  if(!siegeFrame||e.source!==siegeFrame.contentWindow||e.data?.source!=='emberfall')return;
  if(location.protocol!=='file:'&&e.origin!==location.origin)return;
  const {event,id}=e.data;
  if(event==='ready'){
    $('battleLoading').hidden=true;siegeFrame.focus();
  }else if(event==='won'&&Number.isInteger(id)&&SB.earthIndex.get('city'+id)?.city){
    liberated.add('city'+id);
  }else if(event==='exit'||event==='error')leaveSiege(event==='error');
});
function endFight(){
  combat?.dispose();combat=null;$('aim').hidden=true;
}
function toggleFight(){
  if(groundWorld?.body.id!=='ocean'||groundWorld.selected)return;
  if(combat)endFight();
  else{
    combat=SB.patrol(groundWorld,cam);$('aim').hidden=false;
    popup('点击星晶或瞄准后按空格，在护盾耗尽前击退 6 枚',3400);
  }
  localControls(groundWorld.body,true);
}
function fire(x,y){
  if(combat?.fire(x,y))chime();
}
function itinerary(){
  if(groundWorld?.body.id!=='ocean'||groundWorld.selected)return;
  const id=groundWorld.area?.id||'home';
  modal('地球旅行 · '+SB.earthPlaces.length+' 站',
    '<div class="tripSearch"><input id="earthSearch" type="search" placeholder="搜索城市、地标、画卷…" aria-label="搜索地球地点">'+
    '<select id="routeGroup" aria-label="旅行分类">'+['全部','漫游','入画','水路','小世界','山河','已守护','已攻克'].map(c=>'<option>'+c+'</option>').join('')+'</select></div>'+
    '<p class="tourNote">当前在 '+SB.earthIndex.get(id).name+' · 已守护 '+cleared.size+' 站 · 已攻克 '+liberated.size+' 城。选「山河」地点可进入攻城战。</p>'+
    (groundWorld.stops?'<div class="localTour">'+groundWorld.stops.map((spot,i)=>'<button data-act="spot-'+i+'">'+spot.name+'</button>').join('')+'</div>':'')+
    '<div id="ports"></div>');
  sheet.classList.add('guide');
  function filter(){
    const text=$('earthSearch').value.trim(),group=$('routeGroup').value;
    $('ports').innerHTML=SB.earthPlaces.filter(p=>(group==='全部'||p.category===group||group==='已守护'&&cleared.has(p.id)||group==='已攻克'&&liberated.has(p.id))
      &&(p.name+p.note+p.category).includes(text)).map(p=>'<button data-act="port-'+p.id+'" aria-current="'+(id===p.id)+'"><small>'+
      p.category+(p.city?(liberated.has(p.id)?' · 已攻克':' · 可攻城'):'')+(cleared.has(p.id)?' · 已守护':'')+'</small><b>'+p.name+'</b><span>'+p.note+'</span></button>').join('')||'<p>没有匹配的目的地</p>';
  }
  $('earthSearch').oninput=$('routeGroup').onchange=filter;filter();
}
function relocate(i){
  const stop=groundWorld?.stops?.[i];
  if(!stop)return;
  sheet.close();
  if(!groundWorld.relocate(stop))return popup('附近暂时没有可用落脚点');
  release();setAuto(false);endFight();
  targetYaw=yaw=stop.yaw??groundWorld.yaw;targetPitch=pitch=stop.pitch??-.05;
  localControls(groundWorld.body,true);stepGround(0,0,0);popup(stop.name);
}
function port(id,restore=false){
  const area=SB.earthIndex.get(id),o=groundWorld?.body;
  if(o?.id!=='ocean'||!area)return;
  const next=id==='home'?SB.settlement(o,buildings.ocean,compact):SB.excursion(o,area);
  release();setAuto(false);endFight();groundWorld.dispose();groundWorld=next;
  if(!restore){
    if(sheet.open)sheet.close();
    targetYaw=yaw=next.yaw||0;targetPitch=pitch=area.track!=null?-.08:['tokyo','washington'].includes(id)?.36:.035;
    popup(area.name+' · '+(area.track!=null?'W / S 进退，A / D 转向':area.city?'K 攻城 · J 星晶挑战':'步行游览，按 J 作战'),2900);
  }
  cam.far=area.track!=null?4600:id==='bay'?2300:900;cam.updateProjectionMatrix();
  verse.reset();localControls(o,true);stepGround(0,0,0);
}
const upAxis=new V(0,1,0),localActions=$('localActions');
function localControls(o,available){
  const walking=!!groundWorld,building=!!groundWorld?.selected;
  localActions.hidden=!walking&&!available;
  call('anchor').hidden=walking||!available||!!o.arc;
  call('anchor').textContent=anchor?'解除停驻':'停驻';
  call('anchor').setAttribute('aria-pressed',String(!!anchor));
  call('land').hidden=walking||!SB.canLand(o);
  call('land').textContent=o.id==='ocean'?'游览地球':'登陆建设';
  call('earth').hidden=call('fight').hidden=!walking||building||o.id!=='ocean';
  call('siege').hidden=!groundWorld?.area?.city||!!combat;
  call('fight').textContent=combat?'结束作战':groundWorld?.area?.city?'星晶':'作战';
  call('build').hidden=!walking||building||!!groundWorld?.area||!!combat;
  call('place').hidden=call('cancelBuild').hidden=!building;
  call('launch').hidden=!walking||building;
}
function forgetSurface(){
  if(groundWorld){endFight();cam.far=400;cam.updateProjectionMatrix();groundWorld.dispose();groundWorld=null;delete ui.dataset.ground;}
  anchor=null;localActions.hidden=true;
}
function hold(o){
  anchor=o;vel.setScalar(0);
  if(o)anchorVector.copy(pos).sub(o.world);
}
function toggleAnchor(){
  if(groundWorld||meet.occupied())return;
  const {body,gap}=systems.closest(pos);
  if(body.arc||gap>body.radius*4.5)return;
  setAuto(false);release();hold(anchor?null:body);
  localControls(body,true);
}
function stay(dt){
  const angle=anchor.spin*dt;
  anchorVector.applyAxisAngle(upAxis,angle);
  pos.copy(anchor.world).add(anchorVector);
  if(!groundWorld){yaw+=angle;targetYaw+=angle;}
}
function land(o=systems.closest(pos).body,restore=false){
  if(!SB.canLand(o)||groundWorld)return;
  release();setAuto(false);meet.enter(null,systems.items);
  if(!restore){
    normal.copy(pos).sub(o.world).normalize();
    pos.copy(o.world).addScaledVector(normal,o.radius+.55);
    targetYaw=yaw=0;targetPitch=pitch=-.06;
  }
  hold(o);landed=o;
  groundWorld=SB.settlement(o,buildings[o.id]??=[],compact);
  ui.dataset.ground=o.id;
  localControls(o,true);
  $('notice').hidden=true;
  stepGround(0,0,0);
  if(!restore)popup(o.name+' · 步行游览　按 B 建设，L 升空',3100);
}
function stepGround(dt,turn,fly){
  stay(dt);
  if(groundWorld.area?.track!=null){
    targetYaw=clamp(targetYaw,-1.06,1.06);targetPitch=clamp(targetPitch,-.67,.2);
  }
  groundWorld.walk(cam,turn,fly,yaw,pitch,dt);
  const {body,feet,speed,selected,area}=groundWorld;
  if(combat){
    const result=combat.tick(dt);
    if(result){
      if(result==='win')cleared.add(area?.id||'home');
      endFight();localControls(body,true);popup(result==='win'?'守护成功 · 已收集本站印记':'护盾耗尽 · 可重新挑战');
    }
  }
  $('conditions').textContent=(area?.name||body.name)+' · '+(combat?combat.status:selected?SB.plans[selected][0]:area?.track!=null?'航行':'步行');
  $('speedNow').textContent=speed.toFixed(2)+' m/s';
  $('coords').textContent=selected?'绿色可放置 · 红色需换位置':'东 '+Math.round(feet.x)+' m　北 '+Math.round(-feet.z)+' m';
  const poem=area?(area.scroll?'入画':area.track!=null?'水路':'山河'):body.id==='ocean'?'地球':body.id==='moon'?'月球':'星球';
  verse.update(poem,t,!selected&&!combat);
}
function launch(){
  if(!groundWorld)return;
  const o=groundWorld.body;
  release();setAuto(false);forgetSurface();
  arrive(o);hold(o);landed=null;reset=true;
  move(0);popup('已在 '+o.name+' 上空停驻，移动即可继续飞行');
}
function buildMenu(){
  if(!groundWorld?.select||combat)return;
  const list=buildings[groundWorld.body.id];
  modal('建设 · '+groundWorld.body.name,
    '<p>在空地上放置建筑。拖动视角调整方向，绿色表示可以放置。已建 '+list.length+' / 100</p>'+
    (groundWorld.body.id==='ocean'?'':'<p>河道和石路每格 6 米，走到旁边可继续拼接。面向河道架桥，从桥面通行。</p>')+
    Object.entries(SB.plans).filter(([k])=>groundWorld.body.id!=='ocean'||!SB.infrastructure[k]).map(([kind,[name]])=>'<button data-act="plan-'+kind+'">'+name+'</button>').join('')+
    (list.length?'<button data-act="undoBuild">撤销上次建设</button>':''));
}
function selectPlan(kind){
  if(!groundWorld?.select||combat)return;
  if(sheet.open)sheet.close();
  groundWorld.select(kind);
  if(kind){
    targetPitch=-.19;targetYaw=groundWorld.findSite(yaw);
    $('notice').hidden=true;
  }
  localControls(groundWorld.body,true);
}
function placeBuilding(){
  if(!groundWorld?.selected)return;
  const msg=groundWorld.place(yaw);
  if(msg)return popup(msg);
  targetPitch=.025;chime();popup('已建成'+SB.plans[groundWorld.selected][0]);selectPlan('');
}
function snapshot(){
  return {format:'starbloom-journey',version:1,clocks:[t,animalTime,peopleTime],
    pos:pos.toArray(),angles:groundWorld?[yaw,pitch]:[cam.rotation.y,cam.rotation.x],anchor:anchor?.id||null,
    cleared:[...cleared],liberated:[...liberated],ground:groundWorld?{area:groundWorld.area?.id,id:groundWorld.body.id,feet:groundWorld.feet.toArray()}:null,
    avatar:config.avatar,bridge:bridge.save(),palace:palaces.save(),weather:weather.seed,buildings};
}
function loadSnapshot(text){
  const data=SB.readJourney(text,systems);
  release();setAuto(false);meet.enter(null,systems.items);forgetSurface();
  [t,animalTime,peopleTime]=data.clocks;systems.update(t);
  cleared=new Set(data.cleared);liberated=new Set(data.liberated);buildings=data.buildings;config.avatar=data.avatar;remember();meet.changeAvatar();
  weather.restore(data.weather);bridge.restore(data.bridge);palaces.restore(data.palace);
  atlas.enter('',0,origin,null,portrait,animalTime,peopleTime);
  pos.fromArray(data.pos);systems.guard(pos,vel);
  targetYaw=yaw=data.angles[0];targetPitch=pitch=data.angles[1];
  const o=systems.items.find(b=>b.id===data.anchor);
  hold(o||null);landed=null;reset=true;place=0;
  if(data.ground){
    land(o,true);
    if(data.ground.area)port(data.ground.area,true);
    groundWorld.restore(data.ground.feet);
  }
  if(sheet.open)sheet.close();
  move(0);popup('已恢复旅行进度');
}
const deviceJourney=window.parent!==window&&window.ArcadeStyle?.exportJourney&&window.ArcadeStyle?.importJourney?window.ArcadeStyle:null;
function importFailed(){
  const hint=$('saveHint');
  if(hint)hint.textContent='无法读取该存档，请选择由 Starbloom 导出的 JSON 文件。';
  else popup('存档无效');
}
if(deviceJourney)addEventListener('message',e=>{
  if(e.source!==window.parent||e.origin!==location.origin||e.data?.type!=='starbloom-load')return;
  try{
    if(typeof e.data.bytes!=='string'||e.data.bytes.length>1333336)throw Error();
    const bytes=Uint8Array.from(atob(e.data.bytes),c=>c.charCodeAt(0));
    loadSnapshot(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  }catch{importFailed();}
});
$('loadJourney').addEventListener('change',async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file)return;
  try{
    if(file.size>1000000)throw Error();
    loadSnapshot(await file.text());
  }catch{importFailed();}
});

function travel(i,id,readNow=false){
  forgetSurface();
  place=(i+places.length)%places.length;
  const mode=places[place][5];
  release();vel.set(0,0,0);landed=null;$('notice').hidden=true;
  origin.copy(waypoint(place,systems));
  const {focus,view,angles}=atlas.enter(mode,place,origin,id,portrait,animalTime,peopleTime);
  meet.enter(focus,systems.items);
  pos.copy(origin).add(view);
  targetYaw=yaw=angles.yaw;targetPitch=pitch=angles.pitch;
  if(mode==='solar')arrive(systems.gas);
  if(id==='qixi'&&bridge.found){
    pos.copy(bridge.view());cam.quaternion.copy(bridge.g.quaternion);
    const angles=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ');
    targetYaw=yaw=angles.y;targetPitch=pitch=angles.x-.06;
    meet.enter(bridge.a,systems.items);
  }
  reset=true;autotime=0;
  if(readNow&&(focus?.story||id==='qixi'))meet.read(id==='qixi'?bridge.a:focus);
  move(0);
}
function arrive(o){
  const hole=o.kind==='BLACK'||o.kind==='WHITE';
  const d=o.radius*(hole?4.1:o.id==='gas'?3.65:1.95)*(portrait?1.42:1);
  const sunward=systems.sun.world.clone().sub(o.world);
  const facing=o.parent?Math.atan2(sunward.x,sunward.z)+.68:0;
  // Keep the arrival on the lit side and away from passing moons.
  for(let i=0;i<18;i++){
    const a=facing+(i%2?1:-1)*Math.ceil(i/2)*.3;
    const tilt=hole?.18:o.id==='gas'&&i<10?.31:.79;
    pos.set(Math.sin(a)*Math.cos(tilt),Math.sin(tilt),Math.cos(a)*Math.cos(tilt)).multiplyScalar(d).add(o.world);
    targetYaw=yaw=a;targetPitch=pitch=-tilt;
    if(systems.closest(pos).body===o)break;
  }
}
function jump(id,inspect=false){
  const o=systems.items.find(o=>o.id===id);
  if(!o)return;
  forgetSurface();
  if(sheet.open)sheet.close();
  setAuto(false);release();vel.set(0,0,0);landed=null;$('notice').hidden=true;
  atlas.enter('',0,origin,null,portrait,animalTime,peopleTime);
  meet.enter(null,systems.items);
  arrive(o);reset=true;
  if(inspect)meet.inspect(o);
  move(0);chime();
}
function visit(id,readNow=false){
  if(id==='qixi')return bridge.found&&warp(0,id,readNow);
  const mode=SB.wild[id]?'wild':['kuafu','houyi','nuwa'].includes(id)?'myth':'moon';
  warp(places.findIndex(p=>p[5]===mode),id,readNow);
}
function move(dt){
  const has=k=>+pressed.has(k);
  t+=dt;animalTime+=dt*Number(config.animal);peopleTime+=dt*Number(config.people);
  prior.copy(pos);systems.update(t);
  const turn=has('KeyD')+has('ArrowRight')-has('KeyA')-has('ArrowLeft')+joystick[0];
  const drive=clamp(has('KeyW')+has('ArrowUp')-has('KeyS')-has('ArrowDown'),-1,1);
  const fly=drive-joystick[1]+(auto?.37:0)+speedBoost;
  const rise=has('KeyE')-has('KeyQ');
  const boost=has('ShiftLeft')||has('ShiftRight');
  if(groundWorld){
    const k=1-Math.exp(-dt*9);
    yaw+=(targetYaw-yaw)*k;pitch+=(targetPitch-pitch)*k;
    speedBoost=0;
    stepGround(dt,turn,fly);return;
  }
  if(anchor&&(turn||fly||rise||boost||meet.occupied()))hold(null);
  meet.helm.drive(dt,turn,rise-joystick[1],drive,boost);
  // Keep new encounters within sight in deep space, without retiring a ridden visitor.
  const locked=meet.locked&&!meet.helm.manual;
  if(reset){cam.rotation.set(pitch,yaw,0,'YXZ');verse.reset();}
  const nearest=systems.closest(pos);
  const exclusion=nearest.body.radius;
  const visibility=nearest.body.arc?1:T.MathUtils.smoothstep(nearest.gap,.82*exclusion+18,1.48*exclusion+36);
  const cast=atlas.update(animalTime,peopleTime,pos,cam,locked,meet.mount,dt,visibility);
  bridge.update(pos,cam,peopleTime,dt,reset,locked);
  if(bridge.target)cast.push(bridge.target);
  const shoals=animals.update(pos,animalTime,portrait,reset,locked||animals.targets.includes(meet.mount),animals.targets.includes(meet.mount)?1:visibility);
  if(auto){
    autotime+=dt;targetYaw+=dt*.065*Math.sin(autotime*.16);
    targetPitch=.044+.052*Math.sin(autotime*.28);
  }else if(meet.steering&&!meet.helm.manual){
    targetYaw-=turn*dt*1.94;targetPitch=clamp(targetPitch+(rise+fly)*dt*1.59,-1.46,1.46);
  }
  const d=1-Math.exp(-dt*9);
  yaw+=(targetYaw-yaw)*d;pitch+=(targetPitch-pitch)*d;
  if(anchor){
    stay(dt);cam.rotation.set(pitch,yaw,0,'YXZ');
  }else if(!meet.follow(dt,animalTime,yaw,pitch,portrait)){
    cam.rotation.set(pitch,yaw,0,'YXZ');
    speedBoost*=Math.exp(-dt*4);
    wish.set(turn,0,-fly).applyQuaternion(cam.quaternion);wish.y+=rise;
    if(wish.length()>1)wish.normalize();
    wish.multiplyScalar(Math.min(SB.lightSpeed,(boost?32:5.2)*Number(config.speed)));
    systems.fly(pos,vel,wish,dt,boost);
  }
  systems.guard(pos,vel);
  const entry=systems.black;
  if(pos.distanceTo(entry.world)<entry.radius+.8||(meet.mount&&meet.mount.world.distanceTo(entry.world)<entry.radius+meet.mount.hit+1)){
    setAuto(false);release();meet.enter(null,systems.items);anchor=landed=null;
    normal.copy(pos).sub(entry.world).normalize();
    pos.copy(systems.white.world).addScaledVector(normal,systems.white.radius+3);
    vel.copy(normal).multiplyScalar(20);
    targetYaw=yaw=Math.atan2(-normal.x,-normal.z);targetPitch=pitch=Math.asin(clamp(normal.y,-.999,.999));
    reset=true;move(0);popup('穿过夜渊 · 从白洞晨曦涌出',3600);
    surface.animate?.([{opacity:.06},{opacity:1}],{duration:1300});return;
  }
  base.set(Math.floor(pos.x/25)*25,Math.floor(pos.y/25)*25,Math.floor(pos.z/25)*25);
  cam.position.copy(pos).sub(base);
  if(config.motion&&!meet.occupied()&&!anchor)cam.position.y+=Math.sin(t*.62)*.039;
  space(cam,t,renderer.getPixelRatio(),Math.sin(pos.x*.0017)+Math.cos(pos.z*.001));
  flora.tick(pos,base,t,systems);
  systems.render(pos,base,t);passage.update(pos,base,t);
  const palace=palaces.update(pos,cam,base,dt,reset,locked);
  bridge.render(base);atlas.render(base);animals.render(base);meet.render(base);meet.update(cast,shoals,dt);
  layers(pos,base,t,renderer.getPixelRatio());
  const sky=weather.update(pos,t,renderer.getPixelRatio(),dt);
  // The entire ring stays at infinity. Looking around never rotates it.
  label.position.copy(cam.position);
  label.visible=config.sign;
  const {body:o,gap}=systems.closest(pos);
  const close=gap<o.radius*(o.arc?5.8:3.5),ground=gap<.72;
  localControls(o,close&&!meet.occupied()&&!o.arc);
  const event=bridge.target?'鹊桥':palace?'宫阙':close&&o.arc?(o===systems.black?'黑洞':'白洞'):sky.endsWith('雨')?'雨':sky||
    (close?(o.id==='moon'?'月球':o.kind==='STELLAR'?'恒星':'星球'):'星野');
  verse.update(event,t,!meet.occupied());
  if(!ground)landed=null;
  else if(!landed&&!meet.occupied()){
    if(o.id==='ocean'&&!boost){land(o);return;}
    landed=o;
    if(!o.arc&&!boost)hold(o);
    normal.copy(pos).sub(o.world).normalize();
    cam.getWorldDirection(forward);
    if(forward.dot(normal)<-.68&&!boost){
      // Look along the meridian, keeping the local horizon horizontal.
      forward.set(0,-1,0).addScaledVector(normal,normal.y);
      if(forward.lengthSq()<.001)forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
      forward.normalize().addScaledVector(normal,-.12).normalize();
      const offset=Math.atan2(-forward.x,-forward.z)-yaw;
      targetYaw=yaw+Math.atan2(Math.sin(offset),Math.cos(offset));
      targetPitch=Math.asin(clamp(forward.y,-.997,.997));
    }
    popup(o.name+' · '+(o.kind==='GAS'||o.kind==='RINGED'?'云顶':o.kind==='STELLAR'?'光球层':o.kind==='BLACK'?'视界外缘':'近地飞行')+'　按住 Shift / ⇧ 脱离',3800);
  }
  if(stamp%5===0||!dt||ground){
    const speed=meet.helm.manual?meet.mount.course.speed:meet.occupied()&&dt?pos.distanceTo(prior)/dt:vel.length();
    $('speedNow').textContent=Math.round(speed*SB.km).toLocaleString('en-US')+' km/s';
    $('conditions').textContent=[close?o.name:palace,sky].filter(Boolean).join(' · ');
    $('coords').textContent=anchor?'相对停驻 · 移动解除':close?(ground?'按住 ⇧ 脱离':(o.kind==='WHITE'?'斥力':'引力')+' · '+SB.distance(gap)):'距太阳 '+SB.distance(pos.distanceTo(systems.sun.world));
  }
  reset=false;
}
function animate(now){
  const real=prev?(now-prev)/1000:0,dt=Math.min(.1,real);prev=now;
  if(!document.hidden&&!siegeFrame){
    if(!sheet.open)move(dt);
    groundWorld?.reflect?.(renderer,cam);
    renderer.render(groundWorld?.scene||scene,cam);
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
  if(mix)mix.gain.setTargetAtTime(config.sound&&!document.hidden&&!siegeFrame ? .4 : 0,soundContext.currentTime,.28);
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
  if(on&&anchor&&!groundWorld)hold(null);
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
  const tabs={places:'全局地图',wild:'坐骑',myth:'神话'};
  const info={places:'在星图上选择天体，或从下方地标直接瞬移。',wild:'选择灵兽，靠近后点骑乘或按 F。骑上后可跟随动物，也可自己掌舵。',myth:'走近人物读故事，或点选月宫中的嫦娥、吴刚和玉兔。'};
  let body='<div class="guide-tabs">'+Object.entries(tabs).map(([key,name])=>
    '<button data-act="tab-'+key+'" aria-pressed="'+(tab===key)+'">'+name+'</button>').join('')+'</div>';
  const card=(act,i,name,sub)=>{
    if(i>=21&&act.startsWith('visit-')&&SB.wild[act.slice(6)])return '<button class="postcard newAnimal" data-act="'+act+'"><b>'+name+'</b><small>'+sub+'</small></button>';
    const style='background-position:'+(i%6)*20+'% '+Math.floor(i/6)*25+'%';
    return '<button class="postcard" data-act="'+act+'">'+
      '<i aria-hidden="true" style="'+style+'"></i><b>'+name+'</b><small>'+sub+'</small></button>';
  };
  body+='<p class="guide-note">'+info[tab]+'</p>';
  if(tab==='places')body+=SB.chart(pos,systems,bridge);
  body+='<div class="cards">';
  if(tab==='places'){
    body+=places.map(([name],i)=>card('go'+i,i,name,SB.distance(pos.distanceTo(waypoint(i,systems))))).join('');
  }else{
    const wild=tab==='wild';
    body+=Object.entries(wild?SB.wild:SB.stories).filter(([id])=>id!=='qixi').map(([id,[name,sub]],i)=>
      card('visit-'+id,i+(wild?9:21),name,sub)).join('');
  }
  if(tab==='myth')body+='</div>'+(bridge.found?'<button data-act="visit-qixi">鹊桥 · 牛郎织女</button>':'<p>飞行途中有机会遇到鹊桥，发现后可以重访。</p>');
  else body+='</div>';
  modal('星图',body);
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
  modal('设置',select('avatar','骑乘主角',[['jade','青衣侠客 · 男'],['peach','桃花仙子 · 女'],['night','紫衣星使 · 女']])+
    '<p class="release-info"><span>版本号 2.2.1</span><span>更新日期 <time datetime="2026-12-26">2026-12-26</time></span></p>'+
    '<button type="button" data-eth-update="Starbloom" data-installed="2.2.1" style="display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;line-height:1.4;width:100%;box-sizing:border-box;background:rgba(102,128,224,.15);color:inherit;padding:9px 14px;margin:10px auto;border:1px solid rgba(106,140,215,.5);border-radius:12px;font:inherit;cursor:pointer">检查更新</button><div class="saveTools"><button data-act="export">导出进度</button><button data-act="import">导入进度</button></div>'+
    '<p id="saveHint">保存位置、角色、天气、时间、鹊桥、宫殿、地球旅行地点、守护印记与各星球建筑。骑乘、故事与未结束的战斗不会保存。</p>'+
    check('poetry','场景诗词')+select('mode','界面外观',[['auto','跟随系统'],['light','日间'],['dark','夜间']])+
    select('font','字号',[['14','小'],['16','标准'],['18','大']])+select('width','默认窗口大小',[['small','紧凑'],['regular','标准'],['wide','铺满']])+
    select('quality','渲染画质',[['auto','自动'],['low','流畅'],['high','精细']])+
    speedControl('speed','第一人称前进速度',.25,8,.25)+speedControl('animal','动物与跟随速度',0,4,.1)+
    speedControl('people','人物动作速度',0,4,.1)+'<button data-act="resetSpeed">还原三项速度</button>'+
    check('sign','远空星光署名')+check('motion','风动与镜头起伏')+check('sound','环境音')+
    '<p>游戏光速上限 29,979 km/s。靠近天体按 G 停驻，按 L 登陆或升空。地表步行限速 1.45 m/s，在星落村或其他可登陆星球按 B 建设，绿色时按 F 确认。地球上按 T 选择地点，按 J 挑战星晶。在山河城市按 K 进入攻城战，按 Q 下令，梯脚按 E 攀登。</p>'+
    '<p>拖动环视，轻点悬浮花簇唤起涟漪。双击或按 H 隐藏界面，再次双击恢复。WASD 移动，Q 降低，E 升高，Shift 加速。接近天体会受到引力影响，松开方向键可自然下落。按住 Shift 或 ⇧ 可向外加速脱离。按 M 打开星图，按 F 骑乘、下骑或读故事，按 V 切换骑乘视角。点击左上角回到初始花园。</p>'+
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
  earth:itinerary,siege:enterSiege,leaveSiege:()=>leaveSiege(),fight:toggleFight,anchor:toggleAnchor,land:()=>land(),launch,build:buildMenu,place:placeBuilding,cancelBuild:()=>selectPlan(''),
  undoBuild:()=>{const ok=groundWorld.undo();sheet.close();popup(ok?'已撤销上次建设':'请先走下木桥');},
  export:()=>deviceJourney?deviceJourney.exportJourney(JSON.stringify(snapshot())):SB.downloadJourney(snapshot()),
  import:()=>deviceJourney?deviceJourney.importJourney():$('loadJourney').click(),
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
content.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('g[data-act]')){
    e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));
  }
});
document.addEventListener('click',e=>{
  const what=e.target.closest('[data-act]')?.dataset.act;
  if(!what)return;
  if(e.detail&&e.target.closest('button')===document.activeElement)document.activeElement.blur();
  if(what.startsWith('spot-'))relocate(+what.slice(5));
  else if(what.startsWith('port-'))port(what.slice(5));
  else if(what.startsWith('plan-'))selectPlan(what.slice(5));
  else if(/^go\d+$/.test(what))warp(+what.slice(2));
  else if(what.startsWith('jump-'))jump(what.slice(5));
  else if(what.startsWith('tab-'))choose(what.slice(4));
  else if(what.startsWith('visit-'))visit(what.slice(6));
  else actions[what]?.();
});
content.addEventListener('input',e=>{
  if(e.target.id==='ephemeris')return SB.previewOrbits(e.target);
  if(e.target.id==='destinationSearch'){
    const query=e.target.value.trim().toLowerCase();
    let count=0;
    for(const button of content.querySelectorAll('.destinations button,.cards button')){
      button.hidden=!button.textContent.toLowerCase().includes(query);
      if(!button.hidden)count++;
    }
    $('emptySearch').hidden=count!==0;
    return;
  }
  const k=e.target.dataset.key;if(!k||e.target.type!=='range')return;
  config[k]=e.target.value;remember();
  e.target.parentNode.querySelector('output').textContent=decimal(config[k]);
});
content.addEventListener('change',e=>{
  const k=e.target.dataset.key;if(!k)return;
  config[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;remember();appearance();
  if(k==='quality'){qualityMult=1;costs.length=0;size();}
  if(k==='sound')sound();
  if(k==='avatar')meet.changeAvatar();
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
  if(groundWorld)return fire(x/innerWidth*2-1,1-y/innerHeight*2);
  const ray=new V(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(cam).sub(cam.position).normalize();
  if(!ui.classList.contains('clean')&&meet.pick(ray))return;
  const p=flora.select(cam.position,ray,base);
  flora.burst(p,t);chime();
};
surface.addEventListener('pointerup',e=>{
  if(!orbit||e.pointerId!==orbit.id)return;
  if(orbit.d<6){
    const now=performance.now();
    if(!combat&&lastTap&&now-lastTap<335){clean();lastTap=0;}else{lastTap=now;pointAt(e.clientX,e.clientY);}
  }
  orbit=null;
});
surface.addEventListener('lostpointercapture',()=>orbit=null);
surface.addEventListener('wheel',e=>{
  e.preventDefault();if(groundWorld)return;setAuto(false);if(meet.wheel(e.deltaY))return;meet.manual();speedBoost=clamp(speedBoost-e.deltaY*.012,-3,3);
},{passive:false});
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||sheet.open||siegeFrame)return;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','KeyA','KeyD','KeyE','KeyQ','ShiftLeft','ShiftRight'].includes(e.code)){
    e.preventDefault();if(!meet.steering||(!meet.mount&&e.code.startsWith('Shift')))meet.manual();pressed.add(e.code);if(auto)setAuto(false);return;
  }
  if(e.repeat)return;
  if(e.code==='KeyG')return toggleAnchor();
  if(e.code==='KeyL'){
    if(groundWorld)return launch();
    const {body,gap}=systems.closest(pos);
    if(gap<3.5*body.radius&&!meet.occupied())land(body);
    return;
  }
  if(groundWorld){
    if(e.code==='KeyT')return itinerary();
    if(e.code==='KeyJ')return toggleFight();
    if(e.code==='KeyK')return enterSiege();
    if(combat&&e.code==='Space'){e.preventDefault();return fire();}
    if(e.code==='KeyB')return buildMenu();
    if(e.code==='KeyF')return placeBuilding();
    if(e.code==='Escape'&&groundWorld.selected)return selectPlan('');
    if(e.code==='KeyV')return;
  }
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
