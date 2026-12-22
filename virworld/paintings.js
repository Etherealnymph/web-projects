import * as T from './vendor/three.module.js';
import { createScrollAudio } from './scroll-audio.js';
import { readJournal, saveJournal } from './journal.js';
import { openOriginal } from './original-scroll.js';
import { notesByRiver } from './scroll-notes.js';
import { qingmingSource } from './qingming-layout.js';
import { bridgeY,boundsFor, buildScroll, groundAt, riverCenter, riverWidth, scrolls } from './scroll-world.js';

const $=selector=>document.querySelector(selector);
const sound=createScrollAudio($('#sound'));
const clamp=T.MathUtils.clamp;
const canvasMap=$('#map'), atlas=canvasMap.getContext('2d');
const renderer=new T.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.06;
const canvas=renderer.domElement;
$('#viewport').append(canvas);
const camera=new T.PerspectiveCamera(45,1,.12,1150);
const player=new T.Vector3(), focus=new T.Vector3(), eye=new T.Vector3(), aim=new T.Vector3();
const cursor=new T.Vector3(), direction=new T.Vector3(), input=new T.Vector3();
const stride=new T.Vector3();
const keys=new Set(), touches=new Map();
const touchMode=matchMedia('(pointer: coarse)'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const lightNames=['日光','暮色','月夜'];
let config,world,foundNotes,mode='orbit',entered=false,selected=null,action=null;
let angle=.65,tilt=.32,zoom=290,yaw=0,pitch=-.15,boatYaw=0,boatVelocity=0,moored=0,lighting=0;
let cinematic=false,snap=true,last=0,clock=0,hudAt=0,timer;

function resize() {
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
}
addEventListener('resize',resize);
resize();

function progress(){
  const value=readJournal().scrolls;
  return value&&typeof value==='object'&&!Array.isArray(value)?value:{};
}
function stamps(){
  const value=progress()[config.id];
  return new Set(Array.isArray(value)?value:[]);
}
function journal(){
  const marked=stamps(), count=world.spots.filter(spot=>marked.has(spot.id)).length;
  const complete=count===world.spots.length;
  const total=scrolls.reduce((sum,scroll)=>{
    const list=progress()[scroll.id];
    return sum+(Array.isArray(list)?scroll.points.filter(([id])=>list.includes(id)).length:0);
  },0);
  $('#stamps').textContent=total+' / 12';
  $('#journalTitle').textContent=config.name+' · '+count+' / '+world.spots.length;
  $('#journalText').textContent=complete?'此卷已集齐。可从卷签去往其他画境。':'沿岸寻找地标，靠近后按 E 收录印记。';
  $('#nextSpot').hidden=complete;
}
function mark(spot){
  const collected=stamps();collected.add(spot.id);
  saveJournal({scrolls:{...progress(),[config.id]:[...collected]}});
  if(selected===spot){selected=null;world.marker.visible=false;}
  journal();notify('已收录 · '+spot.name);
}
function notify(message){
  clearTimeout(timer);
  const toast=$('#toast');toast.textContent=message;toast.hidden=false;
  timer=setTimeout(()=>toast.hidden=true,2800);
}
function selectScroll(id,updateUrl){
  const next=scrolls.find(scroll=>scroll.id===id)??scrolls[0];
  if(next===config) return;
  keys.clear();touches.clear();stride.setScalar(0);
  if(world) world.dispose();
  config=next; foundNotes=notesByRiver(config,riverCenter,riverWidth); world=buildScroll(config,foundNotes);
  selected=null;action=null;snap=true;entered=false;mode='orbit';moored=0;
  lighting=0;
  const viewpoints={
    jiangshan:[.34,.39,278,0,26,-23],
    fuchun:[-.49,.31,253,0,16,-7],
    luoshen:[.36,.26,245,7,21,1],
    qingming:[-.71,.415,75,4,3,1],
  };
  const [azimuth,elevation,radius,centerX,centerY,centerZ]=viewpoints[config.id];
  angle=azimuth;tilt=elevation;zoom=radius;
  yaw=0;pitch=-.15;boatYaw=0;boatVelocity=0;
  focus.set(centerX,centerY,centerZ);
  const dock=world.docks[0];
  startOnFoot();
  world.boat.position.set(dock.boatX,-.34,dock.z);
  world.boat.rotation.y=0;
  world.light(lighting);
  document.title=config.name+' · Virworld';
  $('#medium').textContent=config.medium;
  $('#scrollTitle').textContent=config.name;
  $('#scrollText').textContent=config.text;
  $('#time span').textContent=lightNames[lighting];
  $('#mapTitle').textContent=config.name;
  const census=$('#census');
  census.hidden=!world.census;
  $('#panorama').hidden=$('#densityPanel').hidden=!world.census;
  document.body.classList.toggle('bian',!!world.census);
  const lengthLabel=$('#mapScale');
  lengthLabel.hidden=!world.buildingCount;
  if(world.census) {
    showPopulation(true);
    census.href=qingmingSource;
    lengthLabel.textContent=world.buildingCount+' 处建筑 · '+world.treeCount+' 株树';
  }
  for(const button of $('#scrolls').children) button.setAttribute('aria-current',String(button.dataset.scroll===config.id));
  $('#toast').hidden=true;
  if(updateUrl){
    const url=new URL(location.href);url.searchParams.set('scroll',config.id);
    history.pushState(null,'',url);
  }
  journal();interfaceMode();
}
function showPopulation(expanded){
  const label=world.census.people+' 人 · '+world.census.boats+' 艘船';
  $('#census').textContent=label;
  $('#census').title='查看故宫出版社的统计口径，繁市模式含补绘人物';
  $('#population').textContent=(expanded?'繁市推演':'出版物统计口径')+' · '+label;
  $('#districtHelp').textContent='全长 1.09 公里，含 '+world.buildingCount+' 处建筑（其中 '+world.shops+' 处店面）和 '+world.treeCount+' 株树。各段按当前位置统计，含推演。';
  $('#densityToggle').textContent=expanded?'切至 814 人':'切回繁市';
  $('#densityToggle').setAttribute('aria-pressed',String(expanded));
}
$('#densityToggle').onclick=()=>{
  showPopulation(world.toggleCrowd(mode==='walk'?player:null));
  search();
};
$('#panorama').onclick=()=>{
  angle=-1.36;tilt=.81;zoom=780;focus.set(12,8,-24);snap=true;
};
function startOnFoot() {
  const field=world.guide[0];
  const dock=world.docks[0];
  if(field) {
    placeNear(field.x-2.8,field.z+6.8);
    yaw=-.32;
  } else placeNear(dock.x-1.4,dock.z+6.5);
}
function switchMode(next){
  if(next==='boat'){launch();return;}
  if(mode==='boat'){notify('请先驶回码头，再按 E 上岸。');return;}
  if(mode===next) return;
  if(next==='fly') {player.y=Math.max(player.y+12,14);entered=true;}
  if(next==='walk'){
    if(!entered){
      startOnFoot();
    } else {
      const floor=groundAt(config,player.x,player.z);
      if(!canWalk(player.x,player.z,floor)) {
        let landing=null;
        for(let distance=3;distance<=92&&!landing;distance+=3) {
          for(let i=0;i<16;i++){
            const a=i/16*Math.PI*2,x=player.x+Math.cos(a)*distance,z=player.z+Math.sin(a)*distance;
            const y=groundAt(config,x,z);
            if(canWalk(x,z,y)){landing={x,y,z};break;}
          }
        }
        if(landing) player.set(landing.x,landing.y,landing.z);
        else placeNear(world.docks[0].x,world.docks[0].z);
      } else player.y=floor;
    }
    entered=true;
  }
  if(next==='orbit'){
    focus.set(player.x,Math.max(12,player.y),player.z);
    zoom=142;
  }
  mode=next;snap=true;stride.setScalar(0);
  if(mode!=='orbit') void sound.arm();
  interfaceMode();
}
function interfaceMode(){
  $('#intro').hidden=entered;
  $('#touch').hidden=!touchMode.matches||mode==='orbit';
  $('#hint').textContent={
    orbit:'拖动旋转 · 滚轮缩放',
    walk:'WASD 移动 · V 起飞 · E 互动',
    fly:'WASD 飞行 · Space 上升 · Q 下降',
    boat:'W / S 划船 · A / D 转向 · 近码头按 E 上岸',
  }[mode];
  for(const button of document.querySelectorAll('[data-mode]')){
    const active=button.dataset.mode===mode;
    button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));
  }
}
function distance(x,z){return Math.hypot(player.x-x,player.z-z);}
function launch(){
  if(mode==='boat') return;
  const dock=world.docks[moored];
  if(mode!=='walk'||distance(dock.x,dock.z)>5.7){
    const spot={...dock,name:'渡口',y:.16};
    locate(spot);return;
  }
  player.set(dock.boatX,-.18,dock.z);mode='boat';
  boatYaw=dock.side===-1?-Math.PI/2:Math.PI/2;
  boatVelocity=0;snap=true;
  interfaceMode();
}
function land(index){
  const dock=world.docks[index];
  if(!placeNear(dock.x,dock.z)) { notify('岸边有人，请稍候靠岸。');return; }
  world.boat.position.set(dock.boatX,-.34,dock.z);
  world.boat.rotation.set(0,0,0);if(world.rig)world.rig.rotation.x=0;
  moored=index;yaw=dock.side===-1?Math.PI/2:-Math.PI/2;mode='walk';snap=true;
  interfaceMode();
}
function locate(spot){
  selected=spot;world.marker.visible=true;
  world.marker.position.set(spot.x,spot.y+.04,spot.z);
  notify('已标记 · '+spot.name);
}
function readNote(note){
  $('#noteTitle').textContent=note.label;
  const facsimile=note.facsimile??note.original;
  $('#noteAuthor').textContent=note.author+(facsimile?' · 手书及释文':' · 宋体释文');
  const art=$('#noteArt'),img=$('#noteImage');
  art.hidden=!facsimile;
  if(facsimile) {
    img.src='./art/notes/'+facsimile+'.webp';
    img.alt=note.author+'题跋手迹';
    $('#noteImageSource').href=note.imageSource??note.source;
  }
  $('#noteQuote').textContent=note.quote;
  $('#noteContext').textContent=note.context;
  $('#noteSource').href=note.source;
  const original=$('#noteOriginal');
  original.hidden=!note.original;
  original.onclick=()=>{$('#noteDialog').close();openOriginal(config.id,note.original);};
  openDialog($('#noteDialog'));
}
function interactions(){
  if(mode==='walk'){
    const spot=world.spots.find(point=>distance(point.x,point.z)<4.7);
    if(spot&&!stamps().has(spot.id)) return ['收录'+spot.name,()=>mark(spot)];
    const note=foundNotes.find(entry=>distance(entry.x,entry.z)<3.6);
    if(note) return ['拾起题跋',()=>readNote(note)];
    const dock=world.docks[moored];
    if(distance(dock.x,dock.z)<5.7) return ['泛舟入江',launch];
  }
  if(mode==='boat'){
    const index=world.docks.findIndex(dock=>distance(dock.boatX,dock.z)<7.5);
    if(index>=0) return ['登岸',()=>land(index)];
  }
  return null;
}
function inBounds(x,z){
  const bounds=boundsFor(config);
  return Math.abs(x)<bounds.x-1&&Math.abs(z)<bounds.z-1;
}
function placeNear(x,z){
  for(let i=0;i<68;i++){
    const radius=Math.ceil(i/8)*.46,angle=i*Math.PI*.25;
    const px=x+Math.cos(angle)*radius,pz=z+Math.sin(angle)*radius;
    const y=groundAt(config,px,pz);
    if(!canWalk(px,pz,y)) continue;
    player.set(px,y,pz);
    return true;
  }
  return false;
}
function hillHeight(x,z) {
  let top=0;
  for(const hill of world.hills) {
    const r=Math.hypot((x-hill.x)/hill.rx,(z-hill.z)/hill.rz);
    if(r<1) top=Math.max(top,(1-r)*hill.h);
  }
  return top;
}
function canWalk(x,z,y){
  if(y===null||!inBounds(x,z)||hillHeight(x,z)>=1.2)return false;
  if(bridgeY(config,x,z)!==null){
    if(Math.abs(z-config.crossing)>3.08)return false;
  }else if(Math.abs(x-riverCenter(config,z))<riverWidth(config,z)+.27)return false;
  return !world.solids.some(s=>Math.abs(s.x-x)<s.w/2+.25&&Math.abs(s.z-z)<s.d/2+.25&&y<s.h)&&
    !world.pedestrianBlocked(x,y,z,.32);
}
function move(dt){
  const up=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
  const right=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
  const fast=keys.has('ShiftLeft')||keys.has('ShiftRight');
  if(mode==='boat'){
    const bian=config.id==='qingming';
    const pace=bian?(fast?3.15:2.15):(fast?12:8);
    const turn=boatYaw-right*(.62+Math.abs(boatVelocity)*.12)*dt;
    if(bian){
      const drag=.36*boatVelocity+.21*boatVelocity*Math.abs(boatVelocity);
      boatVelocity=clamp(boatVelocity+(up*(fast?2.97:1.63)-drag)*dt,-pace*.61,pace);
    }else boatVelocity=clamp((boatVelocity+up*pace*1.6*dt)*Math.exp(-(up===0?2.4:1.25)*dt),-pace,pace);
    const drift=bian?.34*(1-T.MathUtils.smoothstep(Math.abs(player.x-riverCenter(config,player.z))/riverWidth(config,player.z),.51,.94)):0;
    const x=player.x-Math.sin(turn)*boatVelocity*dt,z=player.z+(drift-Math.cos(turn)*boatVelocity)*dt;
    function clearHull(x,z,a){
      for(const l of [-2.15,-1,0,1,2.15]){
        const xx=x+l*Math.sin(a),zz=z+l*Math.cos(a);
        if(!inBounds(xx,zz)||Math.abs(xx-riverCenter(config,zz))>=riverWidth(config,zz)-1.09||world.boatBlocked(xx,zz))return false;
        const deck=bridgeY(config,xx,zz);
        if(deck!==null&&deck<(bian?3.92:2.03))return false;
      }
      return true;
    }
    if(clearHull(x,z,turn)){player.set(x,-.18,z);boatYaw=turn;}
    else {
      if(clearHull(player.x,player.z,turn))boatYaw=turn;
      boatVelocity=0;
    }
    if(world.rig)world.rig.rotation.x=-1.42*(1-T.MathUtils.smoothstep(Math.abs(player.z-config.crossing),7,13));
    world.boat.position.set(player.x,-.34+Math.sin(clock*2.6)*.055,player.z);
    world.boat.rotation.set(0,boatYaw,Math.sin(clock*1.8)*.022);
  } else if(mode==='walk'||mode==='fly'){
    const speed=mode==='fly'?(fast?42:23):config.id==='qingming'?(fast?4.8:1.59):fast?9:4.7;
    input.set(Math.cos(yaw)*right-Math.sin(yaw)*up,0,-Math.sin(yaw)*right-Math.cos(yaw)*up).normalize().multiplyScalar(speed*dt);
    if(mode==='walk'&&config.id==='qingming'&&dt>0){
      stride.lerp(input.multiplyScalar(1/dt),1-Math.exp(-dt*(up||right?8:13)));
      if(stride.lengthSq()<1e-5)stride.setScalar(0);
      input.copy(stride).multiplyScalar(dt);
    }
    if(mode==='fly'){
      const rise=Number(keys.has('Space'))-Number(keys.has('KeyQ'));
      // Buildings and bridge decks also support the low-altitude flight floor.
      const count=Math.max(1,Math.ceil(input.length()/.55));
      for(let i=0;i<count;i++){
        const px=player.x+input.x/count,pz=player.z+input.z/count;
        if(!inBounds(px,pz))break;
        let floor=Math.max(4,hillHeight(px,pz)+5,(bridgeY(config,px,pz)??0)+2);
        for(const b of world.solids)if(Math.abs(px-b.x)<b.w/2+.45&&Math.abs(pz-b.z)<b.d/2+.45)
          floor=Math.max(floor,b.h+2);
        player.set(px,clamp(player.y+rise*speed*.65*dt/count,floor,240),pz);
      }
    } else {
      const n=Math.max(1,Math.ceil(input.length()/.2));
      for(let i=0;i<n;i++){
        const px=player.x+input.x/n,pz=player.z+input.z/n;
        const first=groundAt(config,px,player.z);
        if(Math.abs(first-player.y)<.49&&canWalk(px,player.z,first)){player.x=px;player.y=first;}
        const second=groundAt(config,player.x,pz);
        if(Math.abs(second-player.y)<.49&&canWalk(player.x,pz,second)){player.z=pz;player.y=second;}
      }
    }
  }
}
function view(dt){
  const near=mode==='orbit'?Math.max(1,zoom*.018):mode==='fly'?Math.max(.12,player.y*.021):.12;
  if(Math.abs(camera.near-near)>.1){
    camera.near=near;
    camera.updateProjectionMatrix();
  }
  if(mode==='orbit'){
    eye.set(Math.sin(angle)*Math.cos(tilt)*zoom,Math.sin(tilt)*zoom,Math.cos(angle)*Math.cos(tilt)*zoom).add(focus);
    aim.copy(focus);
  } else {
    const heading=mode==='boat'?boatYaw:yaw;
    direction.set(-Math.sin(heading),0,-Math.cos(heading));
    aim.copy(player);aim.y+=mode==='boat'?1.9:1.65;
    eye.copy(aim);
    if(mode==='boat') {
      eye.y+=Math.sin(clock*2.6)*.055;
      aim.y=eye.y;
    }
    aim.addScaledVector(direction,Math.cos(pitch)*12);
    aim.y+=Math.sin(pitch)*12;
  }
  camera.position.lerp(eye,snap||mode!=='orbit'?1:1-Math.exp(-12*dt));
  camera.lookAt(aim);camera.updateMatrixWorld();snap=false;
}

function toMap(x,z){
  return config.id==='qingming'
    ?[canvasMap.width*(.5+z/1140),canvasMap.height*(.5-x/390)]
    :[canvasMap.width*(.5+x/400),canvasMap.height*(.5+z/355)];
}
const baseMap=document.createElement('canvas');
baseMap.width=canvasMap.width;baseMap.height=canvasMap.height;
let mapKey;
function drawStreets(atlas){
  atlas.fillStyle=config.ground;atlas.fillRect(0,0,500,320);
  atlas.beginPath();
  const span=boundsFor(config).z+14;
  for(const side of [-1,1]) for(let i=0;i<=145;i++){
    const z=side*span*(1-i*2/145),x=riverCenter(config,z)+riverWidth(config,z)*side;
    atlas.lineTo(...toMap(x,z));
  }
  atlas.closePath();atlas.fillStyle=config.water;atlas.fill();
  for(const hill of world.hills){
    atlas.beginPath();atlas.ellipse(...toMap(hill.x,hill.z),hill.rx*.9,hill.rz*.69,0,0,Math.PI*2);
    atlas.fillStyle=config.rock[1]+'aa';atlas.fill();
  }
  if(config.id==='qingming'){
    atlas.fillStyle='#665741aa';
    for(const footprint of world.solids){
      const a=toMap(footprint.x-footprint.w/2,footprint.z-footprint.d/2);
      const b=toMap(footprint.x+footprint.w/2,footprint.z+footprint.d/2);
      atlas.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);
    }
  }
  const z=config.crossing,x=riverCenter(config,z),w=riverWidth(config,z)+4;
  atlas.beginPath();atlas.moveTo(...toMap(x-w,z));atlas.lineTo(...toMap(x+w,z));
  atlas.strokeStyle='#694d37';atlas.lineWidth=6;atlas.stroke();
}
function mapDraw(){
  if($('#mapBody').hidden)return;
  if(mapKey!==config.id){
    drawStreets(baseMap.getContext('2d'));
    mapKey=config.id;
  }
  atlas.drawImage(baseMap,0,0);
  const marked=stamps();
  for(const spot of [...world.guide,...world.spots,...world.docks]){
    atlas.beginPath();atlas.arc(...toMap(spot.x,spot.z),spot.id?6:4,0,Math.PI*2);
    atlas.fillStyle=spot===selected?'#ffc46d':spot.id?marked.has(spot.id)?'#bdf2bb':'#ffebad':'#eed8b3';
    atlas.fill();atlas.lineWidth=2;atlas.strokeStyle='#584333';atlas.stroke();
  }
  if(mode!=='orbit'){
    atlas.save();atlas.translate(...toMap(player.x,player.z));
    atlas.rotate(-(mode==='boat'?boatYaw:yaw)-(config.id==='qingming'?Math.PI/2:0));
    atlas.beginPath();atlas.moveTo(0,-11);atlas.lineTo(-7,7);atlas.lineTo(7,7);atlas.closePath();
    atlas.fillStyle='#faf8e5';atlas.fill();atlas.lineWidth=2;atlas.strokeStyle='#28312d';atlas.stroke();atlas.restore();
  }
  $('#district').textContent={orbit:'画境俯瞰',walk:'岸上漫游',fly:'空中漫游',boat:'江上行舟'}[mode];
  $('#alt').textContent='海拔 '+Math.max(0,Math.round(mode==='orbit'?camera.position.y:player.y))+' m';
}
function updateMarker(){
  const label=$('#target');label.hidden=true;
  if(!selected) return;
  cursor.set(selected.x,selected.y+2.3,selected.z);
  camera.getWorldDirection(direction);
  if(direction.dot(input.copy(cursor).sub(camera.position))<=0) return;
  cursor.project(camera);
  if(Math.abs(cursor.x)>.91||Math.abs(cursor.y)>.9||cursor.z>1) return;
  label.hidden=false;
  label.style.left=(cursor.x*.5+.5)*innerWidth+'px';
  label.style.top=(-cursor.y*.5+.5)*innerHeight+'px';
  label.textContent=selected.name+(mode==='orbit'?'':' · '+Math.round(distance(selected.x,selected.z))+' 米');
}
function fitSpot(spot){
  if(mode==='boat'){notify('请先驶回码头，再按 E 上岸。');return;}
  switchMode('orbit');
  focus.set(spot.x,11,spot.z);zoom=101;
}
function visitSpot(spot){
  stride.setScalar(0);
  if(mode==='boat'){notify('请先驶回码头，再按 E 上岸。');return;}
  switchMode('walk');
  const storefront=spot.id==='inn'||spot.id==='pharmacy';
  const views=spot.id==='gatehouse'?[[0,22],[2,21],[-1,19],[0,0]]:storefront?[[-13,4],[-12,3],[-10,3.8],[-8,3],[-7,0],[-4,0]]:[[0,0],[-4,0],[0,4],[4,0],[0,-4],[-6,3],[6,3]];
  for(const [dx,dz] of views){
    const x=spot.x+dx,z=spot.z+dz,y=groundAt(config,x,z);
    if(!canWalk(x,z,y)) continue;
    player.set(x,y,z);
    break;
  }
  yaw=storefront?-1.26:spot.id==='wharf'?Math.PI*.5:spot.id==='bridge'?-1.57:spot.id==='fields'?-.28:0;
  pitch=spot.id==='gatehouse'?.205:storefront?.16:-.08;snap=true;
}
function search(){
  const list=$('#landmarkList'), term=$('#search').value.trim();
  const counts=world.districtCounts();
  list.replaceChildren();
  for(const spot of [...world.guide,...world.spots.filter(spot=>!world.guide.some(guide=>guide.id===spot.id||guide.name===spot.name))].filter(spot=>spot.name.includes(term))){
    const row=document.createElement('div');row.className='landmark';
    const title=document.createElement('div');title.textContent=spot.name;row.append(title);
    const stats=counts[world.guide.indexOf(spot)];
    if(stats){
      const note=document.createElement('small');
      note.textContent=stats.people+' 人 · '+stats.buildings+' 处建筑 · '+stats.trees+' 株树';
      title.append(note);
    }
    const actions=world.guide.includes(spot)
      ? [['到访',visitSpot],['俯瞰',fitSpot],['对照原卷',point=>openOriginal(config.id,point.id)]]
      : [['标记',locate],['俯瞰',fitSpot],['对照原卷',point=>openOriginal(config.id,point.id)]];
    for(const [label,select] of actions){
      const button=document.createElement('button');button.textContent=label;
      button.onclick=()=>{$('#landmarkDialog').close();select(spot);};
      row.append(button);
    }
    list.append(row);
  }
  if(!list.children.length) list.textContent='未找到画境地标。';
}
function openDialog(dialog){
  if(document.querySelector('dialog[open]')) return;
  keys.clear();dialog.showModal();
}
function openSearch(){
  $('#search').value='';search();openDialog($('#landmarkDialog'));$('#search').focus();
}
function light(){
  lighting=(lighting+1)%lightNames.length;world.light(lighting);
  $('#time span').textContent=lightNames[lighting];
}
function photo(){
  renderer.render(world.scene,camera);
  renderer.domElement.toBlob(blob=>{
    if(!blob){notify('明信片保存失败');return;}
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=config.name+'-'+Date.now()+'.png';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
    notify('已保存画境明信片');
  },'image/png');
}
for(const scroll of scrolls){
  const button=document.createElement('button');button.textContent=scroll.name;button.dataset.scroll=scroll.id;
  button.addEventListener('click',()=>selectScroll(scroll.id,true));
  $('#scrolls').append(button);
}
function urlWorld(){return new URLSearchParams(location.search).get('scroll');}
addEventListener('popstate',()=>selectScroll(urlWorld(),false));
$('#start').onclick=()=>switchMode('walk');
$('#time').onclick=light;
$('#original').onclick=()=>{keys.clear();openOriginal(config.id,selected?.id);};
$('#photo').onclick=photo;
$('#search').oninput=search;
$('#help').onclick=()=>openDialog($('#helpDialog'));
$('#atlasOpen').onclick=openSearch;
$('#action').onclick=()=>action?.[1]();
$('#nextSpot').onclick=()=>{const spot=world.spots.find(p=>!stamps().has(p.id));if(spot) locate(spot);};
$('#mapToggle').onclick=()=>{
  const body=$('#mapBody');body.hidden=!body.hidden;
  $('#mapToggle').textContent=body.hidden?'+':'−';$('#mapToggle').setAttribute('aria-expanded',String(!body.hidden));
};
for(const button of document.querySelectorAll('[data-close]')) button.onclick=()=>button.closest('dialog').close();
for(const button of document.querySelectorAll('[data-mode]')) button.onclick=()=>switchMode(button.dataset.mode);
canvasMap.addEventListener('click',event=>{
  const rect=canvasMap.getBoundingClientRect(), x=(event.clientX-rect.left)*500/rect.width,z=(event.clientY-rect.top)*320/rect.height;
  const spot=[...world.guide,...world.spots].find(point=>{
    const [px,pz]=toMap(point.x,point.z);
    return Math.hypot(px-x,pz-z)<23;
  });
  if(spot) locate(spot);else openSearch();
});
const movement=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','Space','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
addEventListener('keydown',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||document.querySelector('dialog[open]')) return;
  if(movement.has(event.code)) {event.preventDefault();keys.add(event.code);return;}
  if(event.repeat) return;
  switch(event.code){
    case 'KeyE': interactions()?.[1]();break;
    case 'KeyV': switchMode(mode==='fly'?'walk':'fly');break;
    case 'KeyF': event.preventDefault();openSearch();break;
    case 'KeyP': photo();break;
    case 'KeyO': $('#original').click();break;
    case 'KeyT': light();break;
    case 'KeyM': sound.toggle();break;
    case 'KeyH': cinematic=!cinematic;$('#frame').hidden=cinematic;break;
    case 'Slash': openDialog($('#helpDialog'));break;
    case 'Enter': if(!entered&&event.target.tagName!=='BUTTON') switchMode('walk');break;
  }
});
addEventListener('keyup',event=>keys.delete(event.code));
addEventListener('blur',()=>keys.clear());
for(const button of document.querySelectorAll('[data-key]')){
  button.addEventListener('pointerdown',event=>{event.preventDefault();button.setPointerCapture(event.pointerId);keys.add(button.dataset.key);});
  for(const type of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(type,()=>keys.delete(button.dataset.key));
}
canvas.addEventListener('contextmenu',event=>event.preventDefault());
canvas.addEventListener('pointerdown',event=>{
  canvas.setPointerCapture(event.pointerId);touches.set(event.pointerId,{x:event.clientX,y:event.clientY});
});
for(const type of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(type,event=>touches.delete(event.pointerId));
canvas.addEventListener('pointermove',event=>{
  const point=touches.get(event.pointerId);
  if(!point) return;
  const x=event.clientX,y=event.clientY;
  if(touches.size===2&&mode==='orbit'){
    const other=[...touches.values()].find(p=>p!==point);
    const old=Math.hypot(other.x-point.x,other.y-point.y),next=Math.hypot(other.x-x,other.y-y);
    zoom=clamp(zoom*Math.exp((old-next)*.008),26,790);
  } else if(touches.size===1){
    const dx=x-point.x,dy=y-point.y;
    if(mode==='orbit'){angle-=dx*.0055;tilt=clamp(tilt+dy*.004,.08,1.38);}
    else if(mode!=='boat'){yaw-=dx*.004;pitch=clamp(pitch-dy*.004,-1.08,1.08);}
  }
  point.x=x;point.y=y;
});
canvas.addEventListener('wheel',event=>{
  if(mode!=='orbit') return;
  event.preventDefault();zoom=clamp(zoom*Math.exp(event.deltaY*.0012),26,790);
},{passive:false});

function draw(timestamp){
  if(document.hidden||document.querySelector('dialog[open]')){
    sound.quiet(true);
    last=0;
    requestAnimationFrame(draw);
    return;
  }
  const dt=last?Math.min((timestamp-last)/1000,config.id==='qingming'?.32:.050):0;
  last=timestamp;
  const steps=Math.max(1,Math.ceil(dt/.08));
  for(let step=0;step<steps;step++){clock+=dt/steps;move(dt/steps);}
  view(dt);world.animate(clock,reduced.matches,mode==='boat'?player:null,camera.position,mode==='walk'?player:null,camera);
  if(timestamp>=hudAt){
    hudAt=timestamp+85;
    action=interactions();
    const actionButton=$('#action');actionButton.hidden=!action;
    if(action) actionButton.textContent='E  ·  '+action[0];
    mapDraw();updateMarker();
    sound.quiet(false);
    const listener=mode==='orbit'?camera.position:player;
    sound.update({
      id:config.id,x:listener.x,y:listener.y,z:listener.z,
      heading:mode==='orbit'?angle:mode==='boat'?boatYaw:yaw,
      waterX:riverCenter(config,listener.z),riverWidth:riverWidth(config,listener.z),
      vendors:world.vendors,boat:mode==='boat',night:lighting===2,
    });
  }
  renderer.render(world.scene,camera);requestAnimationFrame(draw);
}
selectScroll(urlWorld(),false);
requestAnimationFrame(draw);
