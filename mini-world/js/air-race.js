/* Menu, chase camera, navigation, controls and results. One renderer, one RAF. */
(function () {
  'use strict';
  const MW=window.MW,T=THREE;
  const $=id=>document.getElementById(id);
  const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+(Math.floor(t*100)%6000/100).toFixed(2).padStart(5,'0');
  const medal=(c,t)=>t<=c.gold?'金牌':t<=c.silver?'银牌':'铜牌';
  const getBest=i=>MW.store.get('windward_'+i,null);
  const visited=()=>MW.store.get('coastSites',[]);
  const bind=(id,f)=>$(id).addEventListener('click',f);
  const show=(id,value)=>$(id).classList.toggle('hidden',!value);

  class AirRace {
    constructor(game){
      this.g=game;
      this.index=0;
      this.pointer=new T.Vector3();
      this.keys=new Set();
      this.stick={x:0,y:0};
      this.select(0);
      bind('route-prev',()=>this.select(-1));
      bind('route-next',()=>this.select(1));
      bind('btn-play',()=>this.start(false));
      bind('btn-roam',()=>this.start(true));
      bind('btn-worlds',()=>game.openPanel('worlds'));
      bind('btn-log',()=>this.guide(true));
      bind('btn-manual',()=>this.guide(false));
      bind('full-switch',async()=>{
        try {
          if(document.fullscreenElement)await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch { game.ui.toast('当前窗口不支持全屏','info'); }
      });
      bind('sound-switch',()=>{
        game.settings.audio=!game.settings.audio;
        MW.SFX.configure(game.settings); MW.SFX.click();
        MW.store.set('settings',game.settings);
        this.soundIcon();
      });
      this.soundIcon();
      bind('fly-pause',()=>this.pause());
      bind('fly-continue',()=>{
        if(this.sim.finished){this.select(1);this.start(false);}
        else this.resume();
      });
      bind('fly-reset',()=>{this.sim.reset();this.resume();});
      bind('fly-retry',()=>this.start(this.sim.free));
      bind('fly-home',()=>this.home());
      this.controls();
    }
    soundIcon(){
      $('sound-switch').querySelector('use').setAttribute('href',this.g.settings.audio?'#i-music':'#i-mute');
      $('sound-switch').setAttribute('aria-pressed',String(this.g.settings.audio));
    }
    select(by) {
      this.index=(this.index+by+MW.courses.length)%MW.courses.length;
      const c=MW.courses[this.index];
      $('route-no').textContent='航线 0'+(this.index+1);
      $('route-name').textContent=c.name;
      $('route-level').textContent=c.level;
      $('route-level').dataset.level=this.index;
      if(by) MW.SFX.click();
    }
    guide(records) {
      $('guide-name').textContent=records?'飞行记录':'操作指南';
      const sites=visited();
      $('logbook').innerHTML=records?MW.courses.map((c,i)=>{
        const best=getBest(i);
        return '<section><div><b>'+c.name+' · '+c.gates.length+' 环</b><br>金牌 '+fmt(c.gold)+'　银牌 '+fmt(c.silver)+'</div><strong>'+
          (best?medal(c,best)+' '+fmt(best):'尚未完赛')+'</strong></section>';
      }).join('')+'<p><b>自由飞行 · '+sites.length+' / '+MW.sights.length+' 处风景</b></p>'+
        MW.sights.map(s=>sites.includes(s.name)?'<strong>✓ '+s.name+'</strong>':s.name).join('　'):
        '<p><strong>计时挑战</strong>　依次穿过金色光环。穿过中心区域可连击并补充更多能量。贴近海面能加快回充。错过光环时可以掉头补穿，或复位并加时 3 秒。</p>'+
        '<p><strong>自由飞行</strong>　寻找青色信标，点亮八处风景。雷达上方为北，金色箭头指示机头方向。靠近边界时请转向。</p>'+
        '<section><b>转向</b>A / D 或 ← / →</section><section><b>爬升 / 俯冲</b>W / S 或 ↑ / ↓</section>'+
        '<section><b>加速 / 减速</b>空格 / Shift</section><section><b>复位 / 暂停</b>R / Esc</section>'+
        '<p>触屏用左侧摇杆操控，右侧加减速。沙盒中按 P 打开地图，选店铺后走进去打卡。按 H 查看建造等操作。</p>';
      this.g.openPanel('guide');
    }
    controls(){
      const active=()=>this.g.state==='flight';
      window.addEventListener('keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return;
        if(!active()){
          if(this.g.state==='menu' && !this.g.panelOpen && ['ArrowLeft','ArrowRight'].includes(e.code))this.select(e.code==='ArrowLeft'?-1:1);
          return;
        }
        if(e.code==='Escape' || e.code==='KeyP'){
          if(!e.repeat&&!this.sim.finished)this.paused?this.resume():this.pause();
          return;
        }
        if(this.paused)return;
        if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
        this.keys.add(e.code);
        if(e.code==='KeyR'&&!e.repeat && !this.countdown)this.sim.reset();
      });
      window.addEventListener('keyup',e=>this.keys.delete(e.code));
      window.addEventListener('blur',()=>{if(active())this.pause();});
      document.addEventListener('visibilitychange',()=>{if(document.hidden&&active())this.pause();});
      for(const [id,key] of [['fly-boost','Space'],['fly-brake','ShiftLeft']]){
        const el=$(id);
        el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);this.keys.add(key);};
        el.onlostpointercapture=()=>this.keys.delete(key);
      }
      const el=$('fly-stick');
      const move=e=>{
        const r=el.getBoundingClientRect();
        const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
        const len=Math.max(38,Math.hypot(x,y));
        this.stick.x=x/len;this.stick.y=-y/len;
        el.firstChild.style.transform='translate('+this.stick.x*34+'px,'+-this.stick.y*34+'px)';
      };
      el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);move(e);};
      el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))move(e);};
      el.onlostpointercapture=()=>this.center();
    }
    center() {
      this.stick.x=this.stick.y=0;
      $('fly-stick').firstChild.style.transform='';
    }
    createScene() {
      this.scene=new T.Scene();
      this.camera=new T.PerspectiveCamera(59,innerWidth/innerHeight,.3,5200);
      this.coast=new MW.Coast();
      this.world=MW.buildIslands(this.scene,this.coast);
      this.model=MW.floatplane();
      this.scene.add(this.model);
      this.trails=[-1,1].map(s=>MW.trail(this.scene,s));
      this.rings=[];
      for(let i=0;i<MW.sights.length;i++){
        const group=new T.Group();
        const outer=new T.Mesh(new T.TorusGeometry(1,.053,10,112),new T.MeshBasicMaterial({color:0xffac0d,toneMapped:false}));
        const inner=new T.Mesh(new T.TorusGeometry(.974,.018,8,112),new T.MeshBasicMaterial({color:0xfff9c3,toneMapped:false}));
        inner.position.z=.044;
        group.add(outer,inner);
        this.rings.push(group);
        this.scene.add(group);
      }
      this.map=document.createElement('canvas');
      this.map.width=this.map.height=320;
      const ctx=this.map.getContext('2d'), img=ctx.createImageData(320,320);
      for(let i=0;i<320*320;i++){
        const h=this.coast.height((i%320-160)*7,(Math.floor(i/320)-160)*7);
        img.data.set(h>0?[52+h*.55,137+h*.35,121,230]:[8,48,78,195],4*i);
      }
      ctx.putImageData(img,0,0);
    }
    start(free) {
      MW.SFX.init();
      this.g.closeAllPanels();
      if(!this.scene)this.createScene();
      this.sim=new MW.Flight(this.index,free,(x,z)=>this.coast.obstacle(x,z),visited());
      this.g.ui.hideMenu(); show('flight',true);show('fly-dialog',false);
      this.g.state='flight';
      this.g.applyGraphics();
      this.paused=false;
      this.countdown=2.5;
      this.frameAge=this.mapAge=this.tipEnd=0;
      this.keys.clear();this.center();
      this.snap=true;
      $('fly-mission').textContent=free?'自由飞行  /  风景收集':'0'+(this.index+1)+'  /  '+this.sim.course.name;
      const dusk=this.index===2;
      this.world.uniforms.evening.value=dusk?1:0;
      this.world.sun.color.setHex(dusk?0xffb675:0xffebc7);
      this.world.uniforms.sun.value.set(1,dusk?.26:.88,-.5).normalize();
      this.world.sun.position.copy(this.world.uniforms.sun.value);
      this.g.clock.getDelta();
    }
    pause(){
      if(this.paused)return;
      this.paused=true;
      this.keys.clear();this.center();
      MW.SFX.stopLoops();
      show('fly-dialog',true);
      show('fly-reset',true);
      $('fly-title').textContent='飞行暂停';
      $('fly-caption').textContent='PAUSED';
      $('fly-details').textContent=this.sim.free?'探索八处青色信标，记录沿途风景':'按顺序穿越金环，瞄准中心获得连击\n回到检查点将加时 3 秒';
      $('fly-continue').textContent='继续飞行';
    }
    resume(){
      show('fly-dialog',false);this.paused=false;
      document.activeElement?.blur();this.g.clock.getDelta(); MW.SFX.init();
    }
    finish(){
      const f=this.sim, best=getBest(this.index);
      this.pause();show('fly-reset',false);
      $('fly-title').textContent=medal(f.course,f.time)+' · '+fmt(f.time);
      $('fly-caption').textContent='FINISH';
      const improved=!best || best>f.time;
      if(improved)MW.store.set('windward_'+this.index,f.time);
      $('fly-details').textContent=(improved?'刷新个人纪录':'个人纪录 '+fmt(best))+'\n完美穿环 '+f.perfect+'　最长连击 '+f.longest+'\n复位 '+f.resets+' 次  ·  已计入 '+f.resets*3+' 秒罚时';
      $('fly-continue').textContent=this.index===2?'返回首条航线':'下一条航线';
      MW.SFX.chime('finish');
    }
    home(){
      this.g.state='menu';this.paused=false;
      MW.SFX.stopLoops();
      show('flight',false);this.g.ui.showMenu();
      const dispose=new Set([this.world.uniforms.atlas.value]);
      this.scene.traverse(o=>{if(o.geometry)dispose.add(o.geometry);if(o.material)dispose.add(o.material);});
      for(const resource of dispose)resource.dispose();
      this.g.renderer.renderLists.dispose();
      this.scene=this.sim=this.world=this.coast=this.trails=this.model=this.rings=this.map=null;
    }
    tip(msg,span=1.6){
      $('fly-tip').textContent=msg;this.tipEnd=this.sim.time+span;
    }
    update(dt){
      const f=this.sim;
      if(this.countdown>0){
        const old=Math.ceil(this.countdown);
        this.countdown=Math.max(0,this.countdown-dt);
        if(Math.ceil(this.countdown)!==old)MW.SFX.tone(this.countdown?440:880,.19,'sine',.22);
        this.tip(f.free?'飞向青色信标':'穿过金环  ·  '+Math.ceil(this.countdown),.8);
        if(!this.countdown)this.tip(f.free?'自由探索':'出发！',.8);
      }else{
        const down=(a,b)=>Number(this.keys.has(a)||this.keys.has(b));
        f.advance(dt,{
          turn:this.stick.x || down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),
          climb:this.stick.y || down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),
          boost:this.keys.has('Space'),brake:down('ShiftLeft','ShiftRight')
        });
      }
      for(const e of f.events){
        if(e.type==='reset'){
          this.snap=true;
          this.tip(f.free?'已返回出发点':'回到检查点  +3 秒');
          MW.SFX.noise(.34,'lowpass',530,.25);
        }
        if(e.type==='gate'){
          this.tip(e.perfect?'完美穿环  × '+f.combo:'穿环加速',1.05);
          MW.SFX.chime(e.perfect?'perfect':'gate',f.combo);
        }
        if(e.type==='sight'){
          MW.store.set('coastSites',[...f.found]);
          this.tip(f.target?'发现 · '+e.name:'八处风景已集齐！',2.6);MW.SFX.chime('sight');
        }
        if(e.type==='miss')this.tip('错过光环 · 掉头或复位',2.4);
      }
      f.events.length=0;
      if(f.finished)this.finish();
      if(f.time>=this.tipEnd)$('fly-tip').textContent=Math.max(Math.abs(f.x),Math.abs(f.z))>950?'即将离开群岛，请掉头':f.y<13?'贴海回充':'';
      this.draw(dt);
    }
    draw(dt) {
      const f=this.sim,c=this.camera,w=this.world,still=this.g.settings.reducedMotion;
      this.frameAge+=dt;
      w.uniforms.seconds.value=this.frameAge;
      w.uniforms.plane.value.set(f.x,f.y,f.z);
      this.model.position.set(f.x,f.y,f.z);
      this.model.rotation.set(f.pitch,-f.yaw,-f.bank,'YXZ');
      for(const trail of this.trails)trail(this.model,f,this.snap);
      const aspect=innerWidth/innerHeight;
      const fov=59+(!still&&f.boosting?7:0);
      const yaw=f.yaw-(still?0:f.bank*.105), pitch=f.pitch*.82;
      const range=22/Math.min(1,aspect*1.42);
      c.position.set(f.x-Math.sin(yaw)*range*Math.cos(pitch),
        Math.max(3,f.y+5.8-range*Math.sin(pitch)),f.z+Math.cos(yaw)*range*Math.cos(pitch));
      c.position.y=Math.max(c.position.y,this.coast.height(c.position.x,c.position.z)+2);
      c.rotation.set(pitch-.138,-yaw,still?0:-f.bank*.105,'YXZ');
      c.fov=MW.lerp(c.fov,fov,1-Math.exp(-dt*5));
      c.aspect=aspect;c.updateProjectionMatrix();c.updateMatrixWorld();
      this.snap=false; w.sky.position.copy(c.position);
      const limit=this.g.slowGPU?485:this.g.settings.graphics==='high'?1180:790;
      for(const m of w.forest){
        const distance=m.geometry.boundingSphere.center.distanceTo(c.position);
        m.visible=distance<limit;
        if(m.visible){
          const n=Math.ceil(m.userData.trees*MW.clamp((limit-distance)*2.6/limit,0,1));
          m.geometry.setDrawRange(0,m.userData.ends[n]);
        }
      }
      for(const {g,detailed,far} of w.tiles) {
        const near=g.boundingSphere.center.distanceTo(c.position)<limit*.68;
        g.setDrawRange(near?0:detailed,near?detailed:far);
      }
      this.rings.forEach((ring,i)=>{
        const p=f.free?MW.sights[i]:f.course.gates[f.next+i];
        ring.visible=!!p && (f.free?!f.found.has(p.name):i<3);
        if(!ring.visible)return;
        ring.position.set(p.x,p.y,p.z);
        ring.rotation.y=f.free?Math.atan2(c.position.x-p.x,c.position.z-p.z):-p.yaw;
        ring.scale.setScalar(f.free?31:f.course.radius);
        const main=i===0 || f.free;
        ring.children[0].material.color.setHex(f.free?0x26ffd5:i===0?0xffae00:0x75ebff);
        for(const part of ring.children){
          part.material.transparent=!main;
          part.material.opacity=main?1:.42;
        }
      });
      this.hud(f,dt);
      this.g.renderer.render(this.scene,c);
    }
    hud(f,dt) {
      const total=f.free?MW.sights.length:f.course.gates.length,n=f.free?f.found.size:f.next;
      const t=f.target;
      $('fly-rings').textContent=(f.free?'风景 ':'光环 ')+n+' / '+total;
      $('fly-progress').style.width=n/total*100+'%';
      $('fly-speed').textContent=Math.round(f.speed*3.6);
      $('fly-alt').textContent=Math.round(f.y);
      $('fly-charge').style.width=f.charge+'%';
      $('fly-time').textContent=f.free?'':fmt(f.time);
      const mark=$('fly-mark');
      show('fly-mark',!!t);
      if(t){
        const p=this.pointer.set(t.x,t.y,t.z).project(this.camera);
        const behind=p.z>1||p.z< -1;
        const x=MW.clamp(behind?(p.x>0?-1:1):p.x,-.82,.82),y=MW.clamp(behind?0:p.y,-.66,.64);
        const edge=f.free?78:45;
        mark.style.left='clamp('+edge+'px,'+(50+x*50)+'%,calc(100% - '+edge+'px))';
        const top=50-y*50-(behind?0:Math.min(18,2150/f.distance(t)));
        mark.style.top=MW.clamp(top,Math.abs(x)<.45?27:18,78)+'%';
        mark.firstChild.style.transform='rotate('+(behind||Math.abs(p.x)>.82?Math.sign(x)*90:180)+'deg)';
        mark.lastChild.textContent=(f.free?t.name+'  ':'')+Math.round(f.distance(t))+' m';
      }
      this.mapAge-=dt;
      if(this.mapAge>0)return;
      this.mapAge=.09;
      const ctx=$('fly-map').getContext('2d');
      ctx.clearRect(0,0,320,320);ctx.drawImage(this.map,0,0);
      ctx.save();ctx.translate(160,160);
      const points=f.free?MW.sights:f.course.gates;
      if(!f.free){
        ctx.beginPath();ctx.lineWidth=3;ctx.strokeStyle='#ffffff95';
        for(const p of points)ctx.lineTo(p.x/7,p.z/7);
        ctx.stroke();
      }
      for(const [i,p] of points.entries()){
        if(f.free?f.found.has(p.name):i<f.next)continue;
        ctx.beginPath();ctx.arc(p.x/7,p.z/7,p===t?9:5,0,Math.PI*2);
        ctx.fillStyle=p===t?'#fff':'#6fffea';ctx.fill();
      }
      ctx.translate(f.x/7,f.z/7);ctx.rotate(f.yaw);
      ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(11,12);ctx.lineTo(0,6);ctx.lineTo(-11,12);ctx.closePath();
      ctx.fillStyle='#ffcd32';ctx.strokeStyle='#112f50';ctx.lineWidth=3;ctx.stroke();ctx.fill();ctx.restore();
    }
  }
  MW.AirRace=AirRace;
})();
