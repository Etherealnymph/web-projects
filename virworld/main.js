import * as T from './vendor/three.module.js';
import { readJournal, saveJournal } from './journal.js';
import { bridge, createWorld, edge, landmarks, makeAvatar, makeCar, river, roadsX, roadsZ, spawn, tower } from './world.js';

const $ = selector => document.querySelector(selector);
const renderer = new T.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.22;
$('#viewport').append(renderer.domElement);
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(47,1,.2,2000);
const world=createWorld(scene);
const avatar=makeAvatar();
scene.add(avatar.body);
const player=new T.Vector3(spawn.x,world.floorAt(spawn.x,spawn.z),spawn.z);
const routes=[
  {x:-91,z:61.9,yaw:-Math.PI/2,color:'#e3a74b'},
  {x:141.8,z:-37,yaw:0,color:'#429d95'},
  {x:-209.8,z:-166,yaw:Math.PI,color:'#b65f4d'},
];
const cars=routes.map(route=>{
  const model=makeCar(route.color);
  model.position.set(route.x,world.floorAt(route.x,route.z),route.z);
  model.rotation.y=route.yaw;
  scene.add(model);
  return model;
});
const traffic=[
  {axis:'x',lane:55.4,start:-404,end:404,speed:12,phase:30,color:'#b87355'},
  {axis:'x',lane:59.1,start:-404,end:404,speed:-8,phase:250,color:'#688d9c'},
  {axis:'z',lane:68.4,start:-350,end:330,speed:9,phase:340,color:'#afac92'},
  {axis:'z',lane:-68.4,start:-350,end:330,speed:-10,phase:520,color:'#629a8c'},
].map(route=>({...route,model:makeCar(route.color)}));
for(const car of traffic){
  scene.add(car.model);
  car.cursor=car.start+car.phase;
  car.model.rotation.y=car.axis==='x'?-Math.sign(car.speed)*Math.PI/2:car.speed>0?Math.PI:0;
  car.model.visible=false;
}
const vehicles=cars.concat(traffic.map(t=>t.model));
const ring = new T.Mesh(new T.RingGeometry(1.3,1.55,36),new T.MeshBasicMaterial({color:'#ffdc9e',side:T.DoubleSide}));
ring.rotation.x=-Math.PI/2;
ring.visible=false;
scene.add(ring);

const storeKey='virworld-langgang-journal';
const ids=new Set(landmarks.map(spot=>spot.id));
let journal={stamps:[],task:0};
try {
  const data=readJournal();
  if(data) journal={stamps:Array.isArray(data.stamps)?[...new Set(data.stamps.filter(id=>ids.has(id)))]:[],task:[0,1,2].includes(data.task)?data.task:0};
} catch {}
const save=()=>saveJournal(journal);
const clamp=T.MathUtils.clamp;
const keys=new Set();
let mode='orbit',period=1,show=false,cinematic=false,entered=false,first=false;
let yaw=spawn.yaw,pitch=-.11,bodyYaw=yaw,vertical=0,speed=0,currentCar=null,onDeck=false,flyOnDeck=false;
let walkPhase=0,elapsed=0,last=0,target=null,toastTimer, cameraSnap=true, action=null;
const orbitFocus=new T.Vector3(0,40,-24);
const orbitAt=new T.Vector3().copy(orbitFocus);
let orbitAngle=.84,orbitTilt=.32,orbitDistance=725;
const viewOffset=new T.Vector3(),lookAt=new T.Vector3(),desired=new T.Vector3(),forward=new T.Vector3(),side=new T.Vector3();
const coords=new T.Vector3();
const animatedFlag=matchMedia('(prefers-reduced-motion: reduce)');
const touchDevice=matchMedia('(pointer: coarse)');

function resize(){
  renderer.setSize(innerWidth,innerHeight);
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize',resize);
resize();

function notify(message){
  clearTimeout(toastTimer);
  const toast=$('#toast');
  toast.textContent=message;toast.hidden=false;
  toastTimer=setTimeout(()=>toast.hidden=true,3300);
}
function updateJournal(){
  $('#stamps').textContent=journal.stamps.length+' / '+landmarks.length;
  $('#questText').textContent=[
    '前往海湾驿站领取潮汐观测记录。',
    '记录已取件。请送往云台观景厅入口。',
    '投递完成。沿江灯光秀已等你点亮。',
  ][journal.task];
  $('#quest').textContent=['标记驿站','标记观景厅','开关灯光秀'][journal.task];
}
function stamp(id,announce=true){
  if(journal.stamps.includes(id)) return;
  journal.stamps.push(id);save();updateJournal();
  if(announce) notify('旅簿已记录 · '+landmarks.find(place=>place.id===id).name);
}
function locate(point){
  target=point;ring.visible=true;ring.position.set(point.x,.45,point.z);
  notify('已标记 · '+point.name);
}
function changeMode(next){
  if(mode===next) return;
  if(mode==='drive'&&next!=='drive'&&!leaveCar()) return;
  mode=next;
  if(next==='orbit'){
    orbitFocus.set(player.x,Math.max(22,player.y),player.z);
    orbitDistance=370;
  } else {
    entered=true;
    if(next==='fly'){
      flyOnDeck=onDeck;onDeck=false;
      player.y=Math.max(player.y+10,25);
      while(player.y<350&&blocked(player.x,player.z,.7,player.y))player.y+=.5;
      first=false;
    }
    if(next==='walk'&&player.y>4&&!onDeck){
      const roofDistance=Math.hypot(player.x-tower.x,player.z-tower.z);
      if(flyOnDeck&&roofDistance<18&&roofDistance>2&&player.y<175) {
        onDeck=true;player.y=tower.deck;
      } else if(blocked(player.x,player.z,.5,0)) {
        const landing=nearestGround();
        player.set(landing.x,world.floorAt(landing.x,landing.z),landing.z);
      } else {
        player.y=world.floorAt(player.x,player.z);
      }
      flyOnDeck=false;
    }
    vertical=0;
  }
  cameraSnap=true;
  updateInterface();
}
function updateInterface(){
  $('#intro').hidden=entered;
  $('#touch').hidden=mode==='orbit'||!touchDevice.matches;
  $('#reticle').hidden=mode==='orbit';
  for(const button of document.querySelectorAll('[data-mode]')) {
    const active=button.dataset.mode===mode;
    button.classList.toggle('active',active);
    button.setAttribute('aria-pressed',active);
  }
  $('#hint').textContent={
    orbit:'拖动旋转 · 滚轮缩放',
    walk:'WASD 移动 · 拖动视角 · V 起飞',
    drive:'WASD 驾驶 · Space 制动 · E 下车',
    fly:'WASD 飞行 · Space 上升 · Q 下降',
  }[mode];
}
function nearestGround(){
  for(let radius=3;radius<=125;radius+=3){
    for(let i=0;i<16;i++){
      const angle=i/16*2*Math.PI;
      const x=player.x+radius*Math.cos(angle),z=player.z+radius*Math.sin(angle);
      if(!blocked(x,z,.65,0)) return {x,z};
    }
  }
  return spawn;
}
// Vehicle dimensions include the wheels and bumpers of makeCar().
function nearCar(x,z,r,except){
  return vehicles.some(car=>{
    if(car===except||!car.visible)return false;
    const dx=x-car.position.x,dz=z-car.position.z;
    const a=car.rotation.y,c=Math.cos(a),s=Math.sin(a);
    return Math.abs(dx*c-dz*s)<1.23+r&&Math.abs(dx*s+dz*c)<2.36+r;
  });
}
function blocked(x,z,r,y,except=null){
  return world.blocked(x,z,r,y)||y<1.9&&nearCar(x,z,r,except);
}
function driveClear(car,x,z,a){
  const s=Math.sin(a),c=Math.cos(a);
  for(const offset of [-1.15,0,1.15]){
    if(blocked(x+offset*s,z+offset*c,1.24,0,car))return false;
  }
  return true;
}
function advanceTraffic(dt){
  for(const lane of traffic){
    const {model,axis,start,end,speed}=lane;
    let next=lane.cursor+speed*dt;
    if(next<start)next+=end-start;
    if(next>end)next-=end-start;
    const x=axis==='x'?next:lane.lane,z=axis==='z'?next:lane.lane;
    if(!driveClear(model,x,z,model.rotation.y))continue;
    const dx=axis==='x'?2.9:1.65,dz=axis==='z'?2.9:1.65;
    if(mode!=='drive'&&player.y<2&&Math.abs(player.x-x)<dx&&Math.abs(player.z-z)<dz)continue;
    lane.cursor=next;model.visible=true;
    model.position.set(x,world.floorAt(x,z),z);
  }
}
function walkable(x,z,y){
  if(onDeck) return Math.hypot(x-tower.x,z-tower.z)<18.4&&!world.blocked(x,z,.4,y);
  return !blocked(x,z,.40,y);
}
function enterCar(car){
  if(!car){notify('步行靠近路边的车，按 E 上车。');return;}
  currentCar=car;player.copy(car.position);yaw=car.rotation.y;speed=0;
  changeMode('drive');
}
function leaveCar(){
  if(!currentCar) return true;
  if(Math.abs(speed)>1.35){notify('停稳后可以下车');return false;}
  const start=currentCar.position;
  const angle=currentCar.rotation.y;
  for(const turn of [Math.PI/2,-Math.PI/2,0,Math.PI]){
    const x=start.x-Math.sin(angle+turn)*3.15,z=start.z-Math.cos(angle+turn)*3.15;
    if(blocked(x,z,.5,0)) continue;
    player.set(x,world.floorAt(x,z),z);
    currentCar=null;speed=0;
    return true;
  }
  notify('这里没有下车空间，请移动车辆');
  return false;
}
function lift(up){
  onDeck=up;
  if(up) {
    player.set(tower.x+14,tower.deck,tower.z);
    yaw=Math.PI*.53;
    stamp('spire',false);
  } else {
    player.set(151,world.floorAt(151,-44),-44);
    yaw=-Math.PI/2;
  }
  vertical=0;cameraSnap=true;
  notify(up?'云台观景厅 · 148 米':'已回到云台街区');
}
function takeOrDeliver(){
  if(journal.task===0) {
    journal.task=1;target=landmarks[3];ring.visible=true;ring.position.set(target.x,.45,target.z);
    notify('已领取潮汐记录 · 目的地为云台观景厅');
  } else if(journal.task===1) {
    journal.task=2;target=null;ring.visible=false;
    notify('投递完成 · 澜港旅簿已记录这趟旅程');
  }
  save();updateJournal();
}
function nearbyAction(){
  if(mode==='drive') return ['下车',()=>changeMode('walk')];
  if(mode!=='walk') return null;
  if(onDeck) return ['乘电梯回街区',()=>lift(false)];
  if(distance(landmarks[0])<7.2&&journal.task===0) return ['领取潮汐记录',takeOrDeliver];
  if(distance(landmarks[3])<8.5) {
    if(journal.task===1) return ['投递潮汐记录',takeOrDeliver];
    return ['乘电梯到观景台',()=>lift(true)];
  }
  const car=cars.find(candidate=>candidate.position.distanceTo(player)<4);
  return car?['上车',()=>enterCar(car)]:null;
}
function distance(point){return Math.hypot(player.x-point.x,player.z-point.z);}
function updateAction(){
  action=nearbyAction();
  const button=$('#action');
  button.hidden=!action;
  if(action) button.textContent='E  ·  '+action[0];
}
function toggleShow(){
  show=!show;
  if(show&&period!==2) changeTime(2);
  notify(show?'澄江灯光秀已开启':'澄江灯光秀已关闭');
}
function changeTime(next=(period+1)%3){
  period=next;world.setPeriod(period);
  $('#time span').textContent=world.periods[period].name;
}
function postcard(){
  renderer.render(scene,camera);
  renderer.domElement.toBlob(blob=>{
    if(!blob){notify('明信片保存失败');return;}
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;link.download='澜港明信片-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
    notify('已保存明信片');
  },'image/png');
}
function focus(point){
  if(mode!=='orbit') changeMode('orbit');
  if(mode!=='orbit') return;
  orbitFocus.set(point.x,point.deck?85:14,point.z);
  orbitDistance=point.deck?280:145;
  orbitTilt=.49;
}
function buildSearch(){
  const search=$('#search').value.trim().toLowerCase();
  const list=$('#landmarkList');
  list.replaceChildren();
  for(const point of landmarks.filter(p=>[p.name,p.area,p.about,p.id].some(s=>s.toLowerCase().includes(search)))){
    const row=document.createElement('div');
    row.className='landmark';
    const desc=document.createElement('div'),title=document.createElement('strong'),sub=document.createElement('small');
    title.textContent=point.name;sub.textContent=point.area+' · '+point.about;
    desc.append(title,sub);row.append(desc);
    for(const [label,callback] of [['标记',locate],['俯瞰',focus]]){
      const button=document.createElement('button');
      button.textContent=label;
      button.addEventListener('click',()=>{$('#landmarkDialog').close();callback(point);});
      row.append(button);
    }
    list.append(row);
  }
  if(!list.children.length) list.textContent='未找到匹配的地标。';
}
function openDialog(dialog){
  if(document.querySelector('dialog[open]')) return;
  keys.clear();dialog.showModal();
}
$('#search').addEventListener('input',buildSearch);
$('#search').addEventListener('keydown',event=>{
  if(event.code==='Enter') {event.preventDefault();$('#landmarkList button')?.click();}
});
for(const button of document.querySelectorAll('[data-close]')) button.onclick=()=>button.closest('dialog').close();
const openAtlas=()=>{$('#search').value='';buildSearch();openDialog($('#landmarkDialog'));$('#search').focus();};
$('#atlasOpen').onclick=openAtlas;
$('#start').onclick=()=>changeMode('walk');
$('#time').onclick=()=>changeTime();
$('#photo').onclick=postcard;
$('#help').onclick=()=>openDialog($('#helpDialog'));
$('#quest').onclick=()=>journal.task===2?toggleShow():locate(landmarks[journal.task===0?0:3]);
$('#mapToggle').onclick=()=>{
  const body=$('#mapBody');body.hidden=!body.hidden;
  $('#mapToggle').textContent=body.hidden?'+':'−';
  $('#mapToggle').setAttribute('aria-expanded',String(!body.hidden));
};
$('#action').onclick=()=>action?.[1]();
for(const button of document.querySelectorAll('[data-mode]')) button.onclick=()=>{
  if(button.dataset.mode==='drive'){
    if(mode!=='drive') enterCar(mode==='walk'&&!onDeck?cars.find(c=>c.position.distanceTo(player)<4):null);
  }else changeMode(button.dataset.mode);
};

const movement=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','Space','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
addEventListener('keydown', event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||document.querySelector('dialog[open]')) return;
  if(event.target instanceof HTMLInputElement) return;
  const key=event.code;
  if(movement.has(key)) {event.preventDefault();keys.add(key);return;}
  if(event.repeat) return;
  switch(key){
    case 'Enter': if(!entered&&event.target.tagName!=='BUTTON') changeMode('walk');break;
    case 'KeyV': changeMode(mode==='fly'?'walk':'fly');break;
    case 'KeyE': nearbyAction()?.[1]();break;
    case 'KeyF': openAtlas();break;
    case 'KeyT': changeTime();break;
    case 'KeyP': postcard();break;
    case 'KeyL': toggleShow();break;
    case 'KeyC': if(mode==='walk'){first=!first;cameraSnap=true;}break;
    case 'KeyH': cinematic=!cinematic;$('#frame').hidden=cinematic;break;
    case 'Slash': openDialog($('#helpDialog'));break;
  }
});
addEventListener('keyup',event=>keys.delete(event.code));
addEventListener('blur',()=>keys.clear());
for(const button of document.querySelectorAll('[data-key]')){
  const key=button.dataset.key;
  button.addEventListener('pointerdown',event=>{event.preventDefault();button.setPointerCapture(event.pointerId);keys.add(key);});
  for(const type of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(type,()=>keys.delete(key));
}
const pointers=new Map();
const canvas=renderer.domElement;
canvas.addEventListener('contextmenu',event=>event.preventDefault());
canvas.addEventListener('pointerdown',event=>{
  canvas.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
});
for(const type of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(type,event=>pointers.delete(event.pointerId));
canvas.addEventListener('pointermove',event=>{
  const point=pointers.get(event.pointerId);
  if(!point) return;
  const x=event.clientX,y=event.clientY;
  if(pointers.size===2&&mode==='orbit'){
    const other=[...pointers.values()].find(p=>p!==point);
    const old=Math.hypot(other.x-point.x,other.y-point.y);
    const next=Math.hypot(other.x-x,other.y-y);
    orbitDistance=clamp(orbitDistance*Math.exp((old-next)*.008),46,1250);
  } else if(pointers.size===1) {
    const dx=x-point.x,dy=y-point.y;
    if(mode==='orbit'){
      orbitAngle-=dx*.006;
      orbitTilt=clamp(orbitTilt+dy*.004,.12,1.34);
    } else if(mode!=='drive') {
      yaw-=dx*.0043;
      pitch=clamp(pitch-dy*.004,-1.03,1.02);
    }
  }
  point.x=x;point.y=y;
});
canvas.addEventListener('wheel',event=>{
  if(mode!=='orbit') return;
  event.preventDefault();
  orbitDistance=clamp(orbitDistance*Math.exp(event.deltaY*.0013),46,1250);
},{passive:false});

const map=$('#map');
const ctx=map.getContext('2d');
const mapBg=document.createElement('canvas');mapBg.width=map.width;mapBg.height=map.height;
const bg=mapBg.getContext('2d');
const toX=x=>map.width*.5+x*map.width/900,toY=z=>map.height*.5+(z+10)*map.height/750;
function makeMap(){
  bg.fillStyle='#1d4248';bg.fillRect(0,0,map.width,map.height);
  for(const side of [-1,1]){
    const x=side<0?-edge.x:river;
    const w=toX(edge.x)-toX(river);
    bg.fillStyle=side<0?'#394f47':'#354c52';
    bg.fillRect(toX(x),toY(edge.north),w,toY(edge.z)-toY(edge.north));
    bg.strokeStyle='#8ea79b';bg.lineWidth=1;
    bg.beginPath();bg.moveTo(toX(side*river),toY(edge.north));bg.lineTo(toX(side*river),toY(edge.z));bg.stroke();
    for(const z of roadsZ){
      bg.fillStyle='#182c2d';bg.fillRect(toX(x),toY(z)-2.7,w,5.4);
    }
  }
  for(const x of roadsX){
    bg.fillStyle='#182c2d';bg.fillRect(toX(x)-2.8,toY(edge.north),5.6,toY(edge.z)-toY(edge.north));
  }
  bg.fillStyle='#667465';bg.fillRect(toX(-river),toY(bridge)-4.5,toX(river)-toX(-river),9);
  for(const solid of world.solids){
    bg.fillStyle=solid.h>60?'#637f7b':'#526b61';
    bg.fillRect(toX(solid.minX),toY(solid.minZ),toX(solid.maxX)-toX(solid.minX),toY(solid.maxZ)-toY(solid.minZ));
  }
  bg.fillStyle='#dce5d2';bg.textAlign='center';bg.font='24px Microsoft YaHei, sans-serif';
  bg.fillText('海湾',toX(-255),toY(242));bg.fillText('云台',toX(253),toY(242));
  bg.textAlign='left';bg.font='20px system-ui';bg.fillText('N',12,26);
  bg.fillStyle='#ffe1a2';bg.beginPath();bg.moveTo(43,9);bg.lineTo(50,25);bg.lineTo(43,21);bg.lineTo(36,25);bg.fill();
}
function renderMap(){
  if($('#mapBody').hidden) return;
  ctx.drawImage(mapBg,0,0);
  if(target&&mode!=='orbit'){
    ctx.setLineDash([8,6]);ctx.strokeStyle='#ffe4a3a0';ctx.lineWidth=2.5;
    ctx.beginPath();ctx.moveTo(toX(player.x),toY(player.z));
    if(mode!=='fly'&&Math.abs(player.x)>river&&Math.sign(player.x)!==Math.sign(target.x)){
      const access=player.x<0?-70:70;
      ctx.lineTo(toX(access),toY(bridge));ctx.lineTo(toX(target.x===0?0:-access),toY(bridge));
    }
    ctx.lineTo(toX(target.x),toY(target.z));ctx.stroke();ctx.setLineDash([]);
  }
  for(const point of landmarks){
    ctx.beginPath();ctx.arc(toX(point.x),toY(point.z),point===target?8:5.5,0,Math.PI*2);
    ctx.fillStyle=point===target?'#ffcc72':journal.stamps.includes(point.id)?'#a1e4c4':'#f4efe1';
    ctx.fill();
  }
  if(mode!=='orbit'){
    ctx.save();ctx.translate(toX(player.x),toY(player.z));ctx.rotate(-yaw);
    ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(8,8);ctx.lineTo(0,5);ctx.lineTo(-8,8);ctx.closePath();
    ctx.fillStyle='#ffc46d';ctx.fill();ctx.strokeStyle='#172a29';ctx.lineWidth=2;ctx.stroke();ctx.restore();
  }
  $('#district').textContent=mode==='orbit'?'全城俯瞰':player.x<-river?'海湾 · 西岸':player.x>river?'云台 · 东岸':'澄江 · 两岸之间';
  $('#alt').textContent=mode==='drive'?Math.round(Math.abs(speed)*3.6)+' km/h':'海拔 '+Math.round(mode==='orbit'?camera.position.y:player.y)+' m';
}
map.addEventListener('click',event=>{
  const bounds=map.getBoundingClientRect();
  const x=(event.clientX-bounds.left)*map.width/bounds.width,y=(event.clientY-bounds.top)*map.height/bounds.height;
  const point=landmarks.find(p=>Math.hypot(toX(p.x)-x,toY(p.z)-y)<26);
  if(point) locate(point);else openAtlas();
});

function move(dt){
  const zInput=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
  const xInput=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
  const boosted=keys.has('ShiftLeft')||keys.has('ShiftRight');
  if(mode==='orbit') return;
  if(mode==='drive'){
    speed+=zInput*(zInput*speed<0?17:10)*dt;
    speed*=Math.exp(-(keys.has('Space')?6:zInput===0?1.54:.35)*dt);
    speed=clamp(speed,-7,boosted?32:22);
    if(Math.abs(speed)<.045) speed=0;
    const car=currentCar;
    const angle=yaw-xInput*clamp(speed*.18,-1.7,1.7)*dt;
    const x=player.x-Math.sin(angle)*speed*dt,z=player.z-Math.cos(angle)*speed*dt;
    if(driveClear(car,x,z,angle)){
      car.rotation.y=yaw=angle;player.set(x,world.floorAt(x,z),z);
    }else speed=0;
    car.position.copy(player);
  } else {
    const pace=mode==='fly'?(boosted?61:35):boosted?9:5;
    forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
    side.set(Math.cos(yaw),0,-Math.sin(yaw));
    viewOffset.copy(forward).multiplyScalar(zInput).addScaledVector(side,xInput);
    if(viewOffset.lengthSq()>0){
      viewOffset.normalize().multiplyScalar(pace*dt);
      bodyYaw=Math.atan2(-viewOffset.x,-viewOffset.z);
      walkPhase+=dt*pace*2.4;
    }
    if(mode==='fly'){
      const rise=Number(keys.has('Space'))-Number(keys.has('KeyQ'));
      const steps=Math.max(1,Math.ceil(pace*dt/.6));
      for(let i=0;i<steps;i++){
        const y=clamp(player.y+rise*pace*.66*dt/steps,6,350);
        if(!blocked(player.x,player.z,.7,y))player.y=y;
        const x=player.x+viewOffset.x/steps,z=player.z+viewOffset.z/steps;
        if(!blocked(x,player.z,.7,player.y))player.x=x;
        if(!blocked(player.x,z,.7,player.y))player.z=z;
      }
    } else {
      const ground=onDeck?tower.deck:world.floorAt(player.x,player.z);
      if(keys.has('Space')&&player.y<=ground+.01&&vertical===0) vertical=5.1;
      if(vertical!==0||player.y>ground) {
        vertical-=16*dt;player.y+=vertical*dt;
        if(player.y<ground){player.y=ground;vertical=0;}
      }
      const x=player.x+viewOffset.x,z=player.z+viewOffset.z;
      if(walkable(x,player.z,player.y)) player.x=x;
      if(walkable(player.x,z,player.y)) player.z=z;
      if(!vertical&&!onDeck)player.y=world.floorAt(player.x,player.z);
      const swing=(Math.abs(xInput)+Math.abs(zInput)>0?Math.sin(walkPhase):0)*.60;
      avatar.legs[0].rotation.x=swing;avatar.legs[1].rotation.x=-swing;
      avatar.arms[0].rotation.x=-swing;avatar.arms[1].rotation.x=swing;
    }
  }
  if(mode!=='fly'&&player.y<5) {
    for(const place of landmarks) if(distance(place)<8.5) stamp(place.id);
  }
}
function updateCamera(dt){
  avatar.body.visible=mode==='walk'&&!first;
  avatar.body.position.copy(player);
  avatar.body.rotation.y=bodyYaw;
  if(mode==='orbit'){
    orbitAt.lerp(orbitFocus,cameraSnap?1:1-Math.exp(-7*dt));
    const planar=Math.cos(orbitTilt)*orbitDistance;
    desired.set(Math.sin(orbitAngle)*planar,Math.sin(orbitTilt)*orbitDistance,Math.cos(orbitAngle)*planar).add(orbitAt);
    lookAt.copy(orbitAt);
  } else {
    forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
    const height=mode==='drive'?2.6:1.67;
    const follow=mode==='drive'?8.8:5.1;
    lookAt.copy(player).add(new T.Vector3(0,height,0));
    if(first&&mode==='walk'||mode==='fly'){
      desired.copy(lookAt);lookAt.addScaledVector(forward,Math.cos(pitch)*18);lookAt.y+=Math.sin(pitch)*18;
    } else {
      const aim=mode==='drive'?-.16:pitch;
      desired.copy(lookAt).addScaledVector(forward,-Math.cos(aim)*follow);
      desired.y+=1.25-Math.sin(aim)*follow;
      lookAt.addScaledVector(forward,mode==='drive'?3.7:1.15);
    }
  }
  const direct=mode==='fly'||mode==='walk'&&first;
  if(!direct&&mode!=='orbit'){
    // Check the interpolated camera path as well, so rounding a corner cannot cut through a wall.
    if(!cameraSnap)desired.lerp(camera.position,Math.exp(-14*dt));
    const from=player.clone();from.y+=mode==='drive'?2.6:1.67;
    const n=Math.max(1,Math.ceil(from.distanceTo(desired)/.2));
    for(let i=1;i<=n;i++){
      coords.copy(from).lerp(desired,i/n);
      if(world.blocked(coords.x,coords.z,.22,coords.y-.2,coords.y+.2)){
        desired.lerp(from,1-(i-1)/n);
        break;
      }
    }
  }
  camera.position.lerp(desired,cameraSnap||mode!=='orbit'?1:1-Math.exp(-14*dt));
  camera.lookAt(lookAt);
  camera.updateMatrixWorld();
  cameraSnap=false;
}
function updateMarker(){
  const label=$('#target');
  if(!target){label.hidden=true;return;}
  const point=new T.Vector3(target.x,target.y+4.4,target.z);
  coords.copy(point).sub(camera.position);
  if(camera.getWorldDirection(viewOffset).dot(coords)<=0){label.hidden=true;return;}
  coords.copy(point).project(camera);
  if(Math.abs(coords.x)>.9||Math.abs(coords.y)>.87||coords.z>1){label.hidden=true;return;}
  label.hidden=false;
  label.style.left=(coords.x*.5+.5)*innerWidth+'px';
  label.style.top=(-coords.y*.5+.5)*innerHeight+'px';
  label.textContent=target.name+(mode==='orbit'?'':' · '+Math.round(distance(target))+' 米');
}
let hudTimer=0;
function frame(timestamp){
  const dt=last?Math.min((timestamp-last)/1000,.045):0;
  last=timestamp;
  elapsed+=dt;
  move(dt);
  updateCamera(dt);
  world.update(animatedFlag.matches?0:elapsed,camera,show);
  advanceTraffic(dt);
  if(timestamp>=hudTimer){
    renderMap();updateAction();updateMarker();
    hudTimer=timestamp+75;
  }
  renderer.render(scene,camera);
  requestAnimationFrame(frame);
}
updateJournal();updateInterface();makeMap();
requestAnimationFrame(frame);



