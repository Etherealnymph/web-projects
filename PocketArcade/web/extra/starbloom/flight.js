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
const places=[
  ['星云花潮',0,0,0,.025],
  ['湛蓝星旋',-61,2.4,-87,.014],
  ['琥珀流萤',224,2.2,-225,.01],
  ['鲸歌星带',416,24,-384,-.044],
  ['极光之眼',-1412,107,830,-.067]
];
const pos=new V(),base=new V(),vel=new V(),wish=new V(),origin=new V();
const space=SB.universe(scene),flora=SB.field(scene,config.quality==='low'||(config.quality==='auto'&&compact)),animals=SB.creatures(scene);
const layers=SB.layers(scene,compact);
const label=SB.wordmark();label.renderOrder=8;scene.add(label);
let targetYaw=0,targetPitch=0,yaw=0,pitch=0,auto=false,autotime=0,joystick=[0,0],pressed=new Set(),speedBoost=0;
let t=0,prev=0,place=0,stamp=0,reset=true,shot=false,first=true,fade=0,noticeTimer,qualityMult=1,portrait=false;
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
function release(){joystick=[0,0];$('joy').firstElementChild.style.transform='';pressed.clear();speedBoost=0;}
function travel(i){
  place=(i+places.length)%places.length;
  const [name,x,y,z,angle]=places[place];
  release();vel.set(0,0,0);pos.set(x,y,z);origin.copy(pos);

  targetYaw=yaw=0;targetPitch=pitch=angle;
  $('title').textContent=name;$('number').textContent='0'+(place+1)+'　/　05';
  reset=true;autotime=0;fade=first?0:1;
}
function move(dt){
  const has=k=>+pressed.has(k);
  if(auto){
    autotime+=dt;
    targetYaw+=dt*.065*Math.sin(autotime*.16);
    targetPitch=.044+.052*Math.sin(autotime*.28);
  }
  let d=1-Math.exp(-dt*9);
  yaw+=(targetYaw-yaw)*d;pitch+=(targetPitch-pitch)*d;
  cam.rotation.set(pitch,yaw,0,'YXZ');
  const turn=has('KeyD')+has('ArrowRight')-has('KeyA')-has('ArrowLeft')+joystick[0];
  const fly=has('KeyW')+has('ArrowUp')-has('KeyS')-has('ArrowDown')-joystick[1]+(auto?.37:0)+speedBoost;
  const rise=has('KeyE')-has('KeyQ');
  speedBoost*=Math.exp(-dt*4);
  wish.set(turn,0,-fly).applyQuaternion(cam.quaternion);wish.y+=rise;
  if(wish.length()>1)wish.normalize();
  wish.multiplyScalar((has('ShiftLeft')||has('ShiftRight')?32:5.2)*Number(config.speed));
  vel.lerp(wish,1-Math.exp(-dt*3.7));pos.addScaledVector(vel,dt);
  base.set(Math.floor(pos.x/25)*25,Math.floor(pos.y/25)*25,Math.floor(pos.z/25)*25);
  cam.position.copy(pos).sub(base);
  if(config.motion)cam.position.y+=Math.sin(t*.62)*.039;
  const biome=place;
  space(cam,t,renderer.getPixelRatio(),biome);
  flora.tick(pos,base,t,biome,origin);
  animals(pos,base,t,portrait,reset);
  layers(pos,base,t,renderer.getPixelRatio());
  label.position.copy(origin).sub(base);label.position.y+=portrait?4.1:3.98;label.position.z-=36;
  label.scale.setScalar(portrait?36*cam.aspect*1.37:Math.min(43,cam.aspect*26.2));
  label.material.depthTest=pos.distanceTo(origin)>12;
  label.visible=config.sign&&pos.distanceTo(origin)<64;
  label.material.opacity=clamp((64-pos.distanceTo(origin))/27,0,1);
  reset=false;
  if(stamp%9===0)$('coords').textContent='X '+Math.round(pos.x)+'　Y '+Math.round(pos.y)+'　Z '+Math.round(pos.z);
}
function animate(now){
  const real=prev?(now-prev)/1000:0,dt=Math.min(.1,real);prev=now;
  if(!document.hidden){
    if(!sheet.open){t+=dt;move(dt);}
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
function choose(){
  modal('星图地标',places.map(([name],i)=>'<button data-act="go'+i+'"><span>0'+(i+1)+'</span>'+name+(i===place?'　·　当前位置':'')+'</button>').join(''));
}
function settings(){
  function select(k,name,values){
    return '<label>'+name+'<select data-key="'+k+'">'+values.map(([v,n])=>'<option value="'+v+'" '+(config[k]===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
  }
  const check=(k,n)=>'<label>'+n+'<input type="checkbox" data-key="'+k+'" '+(config[k]?'checked':'')+'></label>';
  modal('设置',select('mode','界面外观',[['auto','跟随系统'],['light','日间'],['dark','夜间']])+
    select('font','字号',[['14','小'],['16','标准'],['18','大']])+select('width','窗口内容宽度',[['small','紧凑'],['regular','标准'],['wide','铺满']])+
    select('quality','渲染画质',[['auto','自动'],['low','流畅'],['high','精细']])+
    select('speed','飞行速度',[['0.5','缓慢'],['1','适中'],['3','快速'],['8','远航']])+
    check('sign','花园署名')+check('motion','风动与镜头起伏')+check('sound','环境音')+
    '<p>拖动环视，轻点悬浮花簇唤起涟漪。双击或按 H 隐藏界面，再次双击恢复。WASD 移动，Q 降低，E 升高，Shift 加速。点击左上角回到初始花园。</p>'+
    '<a target="_blank" rel="noopener noreferrer" href="https://etherealnymph.github.io/web-projects/index.html">作者 Etherealnymph ↗</a>'+
    (document.fullscreenEnabled?'<button data-act="full">切换全屏</button>':'')+'<button data-act="close">完成</button>');
}
function clean(){
  const hidden=ui.classList.toggle('clean');
  ui.inert=hidden;
  if(hidden)popup('双击画面或按 H 恢复界面',1900);
}
function warp(i){
  if(sheet.open)sheet.close();
  setAuto(false);travel(i);chime();
  surface.animate?.([{opacity:.24},{opacity:1}],{duration:620,easing:'ease-out'});
}
const actions={
  close:()=>sheet.close(),places:choose,settings,clean,home:()=>warp(0),
  next:()=>warp(place+1),prev:()=>warp(place-1),auto:()=>setAuto(!auto),
  sound:()=>{config.sound=!config.sound;sound();remember();chime();},
  photo:()=>{shot=true;},
  full:async()=>{try{sheet.close();if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{popup('当前窗口不支持全屏');}}
};
document.addEventListener('click',e=>{
  const what=e.target.closest('[data-act]')?.dataset.act;
  if(!what)return;
  if(/^go\d$/.test(what))warp(+what.slice(2));else actions[what]?.();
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
    const gain=Math.min(.008,2.2/Math.min(innerWidth,innerHeight));
    targetYaw-=dx*gain;targetPitch=clamp(targetPitch-dy*gain,-1.52,1.52);
  }
});
const pointAt=(x,y)=>{
  const ray=new V(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(cam).sub(cam.position).normalize();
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
  e.preventDefault();setAuto(false);speedBoost=clamp(speedBoost-e.deltaY*.012,-3,3);
},{passive:false});
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||sheet.open)return;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','KeyA','KeyD','KeyE','KeyQ','ShiftLeft','ShiftRight'].includes(e.code)){
    e.preventDefault();pressed.add(e.code);if(auto)setAuto(false);return;
  }
  if(e.repeat)return;
  if(e.code==='KeyH'||e.code==='Escape'&&ui.classList.contains('clean'))clean();
  if(e.code==='Home')warp(0);
  if(e.code==='KeyP')shot=true;
  if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();setAuto(!auto);}
});
addEventListener('keyup',e=>pressed.delete(e.code));addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{release();sound();prev=0;});
document.querySelectorAll('[data-hold]').forEach(btn=>{
  btn.onpointerdown=e=>{e.preventDefault();setAuto(false);btn.setPointerCapture(e.pointerId);pressed.add(btn.dataset.hold);};
  btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=()=>pressed.delete(btn.dataset.hold);
});
const joy=$('joy');
function stick(e){
  if(!joy.hasPointerCapture(e.pointerId))return;
  const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const d=Math.max(r.width*.36,Math.hypot(x,y));
  joystick=[x/d,y/d];
  joy.firstElementChild.style.transform='translate('+x/d*r.width*.29+'px,'+y/d*r.width*.29+'px)';
}
joy.onpointerdown=e=>{e.preventDefault();setAuto(false);joy.setPointerCapture(e.pointerId);stick(e);};
joy.onpointermove=stick;joy.onlostpointercapture=()=>{joystick=[0,0];joy.firstElementChild.style.transform='';};
surface.addEventListener('webglcontextlost',e=>{e.preventDefault();popup('图形设备暂停，正在恢复…',6000);});
surface.addEventListener('webglcontextrestored',()=>{size();popup('渲染已恢复');});
if(window.self!==window.top)call('photo').hidden=true;
size();travel(0);sound();addEventListener('resize',size);
requestAnimationFrame(animate);
})();
