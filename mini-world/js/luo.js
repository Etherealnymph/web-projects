/* The handscroll is the original image element throughout. The 3D river
   has its own geometry, sharing only the horizontal coordinates and stops. */
(function(){
  'use strict';
  const MW=window.MW, W=5003,H=250, KEY='luoshen-scroll-v1';
  const frames=[
    [4810,'税驾蘅皋','容与乎阳林，流眄乎洛川。','从卷首向左看，马匹停在岸边，树下有人照看车马。'],
    [4325,'洛水初逢','翩若惊鸿，婉若游龙。','树丛中的曹植与随从一齐向左看。水岸那头，洛神的衣带正随风扬起。'],
    [3844,'罗衣华琚','披罗衣之璀粲兮，珥瑶碧之华琚。','顺着山石看向水面，留意红裙、长袖和环绕身侧的披帛。'],
    [3479,'众灵嬉游','或戏清流，或翔神渚。','一群神女分布在水面高低不同的地方，或俯身，或回首。'],
    [3143,'解佩相邀','无良媒以接欢兮，托微波而通辞。','岸上衣冠整齐，水中人两两相伴。细密的波纹把两边连在一起。'],
    [2887,'凌波微步','凌波微步，罗袜生尘。','水上飘带向后翻卷，足下波纹层层散开。'],
    [2610,'川上清歌','冯夷鸣鼓，女娲清歌。','山间树梢之上，众神伴着鼓乐腾空而行。'],
    [2141,'顾盼流光','转眄流精，光润玉颜。','岸边华盖下的人们又一次出现。隔水望去，洛神已渐行渐远。'],
    [1644,'六龙云车','六龙俨其齐首，载云车之容裔。','水禽在车前飞翔，龙首聚在一起，仙车向远处驶去。'],
    [1063,'泛舟追望','浮长川而忘反，思绵绵而增慕。','楼船上张着高帆，曹植与随从倚栏远望。'],
    [772,'长夜待曙','夜耿耿而不寐，沾繁霜而至曙。','水边设了坐榻与伞盖。望向对岸，曾经相遇的地方已不见人影。'],
    [207,'东路徘徊','揽騑辔以抗策，怅盘桓而不能去。','卷尾又见车马，回程在即。画上的题字和朱印也保留在这里。']
  ].map(([x,title,line,detail])=>({x,title,line,detail}));
  const digits=['一','二','三','四','五','六','七','八','九','十','十一','十二'];
  const {min,max,abs}=Math,clamp=(n,a,b)=>max(a,min(b,n));
  function closest(x){
    let best=0;
    for(let i=1;i<frames.length;i++)if(abs(x-frames[i].x)<abs(x-frames[best].x))best=i;
    return best;
  }
  const paths={
    back:'M19 12H5m7-7-7 7 7 7',
    scroll:'M4 5h16v14H4zm-1-2v18m18-18v18M8 9h8m-8 4h5',
    mountain:'M2 18 10 5l8 13H2m12-7 3-4 6 11h-5M8 9l3 2 1-2',
    book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
    stamp:'M8 14c0-5-2-5-2-8a6 4 0 0 1 12 0c0 3-2 3-2 8M3 14h18v5H3zm1 8h16',
    left:'M15 4 7 12l8 8',right:'m9 4 8 8-8 8',
    play:'m6 4 13 8-13 8z',pause:'M8 5v14M16 5v14',
    minus:'M4 12h16',plus:'M4 12h16M12 4v16',close:'m5 5 14 14M5 19 19 5',
    music:'M9 17V6l11-3v12M9 17a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0m11-2a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0',
    mute:'M3 3l18 18m-5-6v3M9 17v-6m0-5 10-3v10m-10 4a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0',
    full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',reset:'M4 11a8 8 0 1 1 2 7M4 4v7h7'
  };
  const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
  const button=(id,label,shape,caption='')=>'<button id="lu-'+id+'" title="'+label+'" aria-label="'+label+'">'+icon(shape)+caption+'</button>';
  const markup=`
    <div id="lu-catch" tabindex="0" aria-label="拖动画面或按左右键观卷，V 切换游境">
      <div id="lu-paper"><img id="lu-scroll" alt="洛神赋图，画面从右至左展开" draggable="false"></div>
    </div>
    <header>
      <div class="lu-title">${button('exit','返回主菜单','back')}<b>洛神世界</b><i class="lu-seal">陳思</i></div>
      <nav aria-label="观赏模式">
        ${button('view','观赏原卷 V','scroll','原卷')}${button('river','进入三维游境 V','mountain','入画漫游')}
      </nav>
      <div class="lu-end">${button('index','打开集句册 P','book','<span id="lu-total"></span>')}${button('audio','音乐与水声','music')}${button('clean','收起界面 H','full')}</div>
    </header>
    <div id="lu-stick" aria-label="拖动漫游摇杆"><i></i></div>
    <div id="lu-tools">
      ${button('less','缩小','minus')}<button id="lu-fit" title="切换原始尺寸与适窗">适窗</button>${button('more','放大','plus')}
      <button id="lu-whole">全卷</button>
    </div>
    <div id="lu-msg" role="status"></div>
    <div id="lu-bottom">
      <div id="lu-verse">
        <div class="lu-chapter"><small id="lu-no"></small><strong id="lu-title"></strong></div>
        <div class="lu-text"><p id="lu-quote"></p><span id="lu-detail"></span></div>
        ${button('seal','收藏此句 E','stamp','<span>钤印集句</span>')}
      </div>
      <div id="lu-transport">
        ${button('next','下一景，向左翻阅','left')}${button('auto','自动展卷，空格切换','play')}${button('prev','上一景，向右翻阅','right')}
        <div id="lu-track"><img alt="" draggable="false"><i id="lu-lens"></i><div id="lu-marks"></div></div>
      </div>
      <div id="lu-legend"><span id="lu-tip"></span><span>曹植《洛神赋》 · 右起左行</span></div>
    </div>
    <button id="lu-restore" aria-label="显示界面">${icon('full')}</button>
    <div id="lu-book" hidden>
      <section role="dialog" aria-label="洛神赋集句册" aria-modal="true">
        <div class="lu-book-head"><h2>洛神赋 · 集句册</h2>${button('close','合上集句册','close')}</div>
        <p id="lu-book-text"></p>
        <div id="lu-leaves"></div>
        <small>选段随画面编排 · 点击任一景回到画中</small>
      </section>
    </div>`;

  class RiverMusic{
    start(){
      const s=MW.SFX;
      if(this.bus||!s.enabled)return;
      s.init();
      const a=s.ctx;if(!a)return;
      this.ctx=a;
      this.bus=a.createGain();this.bus.connect(s.master);this.bus.gain.value=0;
      this.bus.gain.setTargetAtTime(1,a.currentTime,.25);
      const l=a.createBiquadFilter();l.type='lowpass';l.frequency.value=890;
      const h=a.createBiquadFilter();h.type='highpass';h.frequency.value=260;
      const g=a.createGain();g.gain.value=.095*s.volumes.ambience;
      this.source=a.createBufferSource();this.source.buffer=s.noiseBuffer;this.source.loop=true;
      this.source.connect(l).connect(h).connect(g).connect(this.bus);
      this.source.start();this.next=0;this.i=0;
    }
    pluck(f,d=0,gain=.36){
      if(!this.bus)return;
      const a=this.ctx,t=a.currentTime+d;
      for(const [ratio,amp,tail]of [[1,1,2.8],[2.003,.35,1.6],[3.01,.14,.85]]){
        const o=a.createOscillator(),v=a.createGain();o.frequency.value=f*ratio;
        v.gain.setValueAtTime(0,t);
        v.gain.linearRampToValueAtTime(max(.00002,gain*MW.SFX.musicVolume*amp),t+.014);
        v.gain.exponentialRampToValueAtTime(.00001,t+tail);
        o.connect(v).connect(this.bus);
        o.onended=()=>{o.disconnect();v.disconnect();};
        o.start(t);o.stop(t+tail+.02);
      }
    }
    tick(){
      if(!this.bus||this.ctx.currentTime<this.next)return;
      const n=this.i++%16;
      this.pluck([196,294,330,392,440,392,330,294,165,220,294,330,247,220,196,147][n],0,.22);
      this.next=this.ctx.currentTime+[1.6,.85,.6,2.65][n%4];
    }
    stop(){
      if(!this.bus)return;
      const t=this.ctx.currentTime,b=this.bus;
      b.gain.setTargetAtTime(0,t,.05);
      this.source.stop(t+.25);this.source.onended=()=>b.disconnect();
      this.source=null;this.bus=null;
    }
  }
  class LuoWorld{
    constructor(game){
      this.g=game;
      this.root=document.createElement('section');
      this.root.id='luo';this.root.hidden=true;this.root.ariaLabel='洛神世界';
      this.root.innerHTML=markup;document.getElementById('app').append(this.root);
      this.music=new RiverMusic();
      this.keys=new Set();this.touches=new Map();
      this.img=this.el('scroll');this.paper=this.el('paper');
      this.el('marks').innerHTML=frames.map((f,i)=>'<button title="'+f.title+'" aria-label="'+f.title+'" style="left:'+100*f.x/W+'%" data-index="'+i+'"></button>').join('');
      this.el('leaves').innerHTML=frames.map((f,i)=>'<button data-index="'+i+'"><i class="lu-seal">'+digits[i]+'</i><span><b>'+f.title+'</b>'+f.line+'</span></button>').join('');
      this.bind();
    }
    el(id){return this.root.querySelector('#lu-'+id);}
    open(){
      if(this.g.state!=='menu')return;
      this.g.ui.closeAll();this.g.panelOpen=null;this.g.ui.hideMenu();
      for(const section of this.root.children)section.inert=false;
      this.g.state='luoshen';this.root.hidden=false;
      this.img.src='assets/luoshen.png';
      this.el('track').querySelector('img').src=this.img.src;
      const data=MW.store.get(KEY,null);
      this.collected=new Set(Array.isArray(data?.stamps)?data.stamps.filter(i=>Number.isInteger(i)&&frames[i]):[]);
      this.x=Number.isFinite(data?.x)?clamp(data.x,0,W):frames[0].x;
      this.z=4;this.river=null;this.auto=false;this.zoom=1;this.pan=0;this.view='fit';
      this.aim=0;this.lift=0;this.distance=1;this.i=-1;
      this.joy=[0,0];this.drag=null;this.touchId=null;
      this.root.classList.remove('in-river','bare');
      this.el('book').hidden=true;
      this.sound=!!this.g.settings.audio&&data?.sound!==false;
      this.soundIcon();
      if(this.sound&&navigator.userActivation?.hasBeenActive)this.music.start();
      this.resize();this.paint();this.el('catch').focus({preventScroll:true});
    }
    save(){
      return MW.store.set(KEY,{x:this.x,stamps:[...this.collected],sound:this.sound});
    }
    close(){
      if(!this.active)return;
      this.save();this.stopAuto();this.clearInput();this.music.stop();
      this.river?.dispose();this.river=null;
      this.g.state='menu';this.root.hidden=true;this.g.ui.showMenu();
      this.el('msg').textContent='';clearTimeout(this.hideMsg);
      document.getElementById('btn-luo').focus({preventScroll:true});
    }
    get active(){return this.g.state==='luoshen';}
    notify(t){
      this.el('msg').textContent=t;clearTimeout(this.hideMsg);
      this.hideMsg=setTimeout(()=>this.el('msg').textContent='',2600);
    }
    soundIcon(){
      this.el('audio').innerHTML=icon(this.sound?'music':'mute');
      this.el('audio').setAttribute('aria-pressed',String(this.sound));
    }
    mode(river){
      if(!!this.river===river)return;
      this.stopAuto();this.clearInput();
      if(river){
        this.river=new MW.LuoRiver(this.g,frames);
        this.aim=0;this.lift=0;this.distance=1;this.z=4;
      }else{this.river.dispose();this.river=null;}
      this.root.classList.toggle('in-river',river);
      this.resize();this.paint();
    }
    resize(){
      if(!this.active)return;
      const bare=this.root.classList.contains('bare');
      const head=this.root.querySelector('header').offsetHeight;
      const foot=this.el('bottom').offsetHeight;
      this.width=this.root.clientWidth;
      this.height=max(72,this.root.clientHeight-(bare?0:head+foot));
      this.paper.style.top=(bare?0:head)+'px';
      this.paper.style.height=this.height+'px';
      this.fit=min(this.height/H,3.6);
      this.el('view').setAttribute('aria-pressed',String(!this.river));
      this.el('river').setAttribute('aria-pressed',String(!!this.river));
      this.el('tip').textContent=this.river?'WASD 漫游 · 拖动环视 · 滚轮调距离 · V 观卷':'拖动移卷 · 滚轮缩放 · 空格自动 · E 钤印 · V 入画';
      this.river?.resize();this.layout();
    }
    get scale(){
      if(this.view==='whole')return min(this.width/W,this.height/H);
      return this.view==='actual'?1:this.zoom*this.fit;
    }
    layout(){
      const s=this.scale,w=W*s,h=H*s,vw=this.width,vh=this.height;
      this.pan=clamp(this.pan,-max(0,(h-vh)/2),max(0,(h-vh)/2));
      const left=w<vw?(vw-w)/2:clamp(vw/2-this.x*s,vw-w,0);
      if(!this.river){
        this.img.style.width=w+'px';this.img.style.height=h+'px';
        this.img.style.transform='translate3d('+Math.round(left)+'px,'+Math.round((vh-h)*.5+this.pan)+'px,0)';
      }
      const lens=this.el('lens');
      const span=this.river?min(1,470*this.distance/W):min(1,vw/w);
      const start=this.river?this.x/W-span*.5:-left/w;
      lens.style.left=(100*clamp(start,0,1-span))+'%';lens.style.width=(100*span)+'%';
      const fit=this.el('fit');
      const label=this.river?'复位':this.view==='actual'?'1∶1':this.view==='fit'?'适窗':Math.round(s*100)+'%';
      if(fit.textContent!==label)fit.textContent=label;
      this.el('whole').setAttribute('aria-pressed',String(this.view==='whole'));
    }
    zoomBy(f,px,py){
      this.stopAuto();
      if(this.river){this.distance=clamp(this.distance/f,.54,1.65);this.layout();return;}
      const prev=this.scale,newScale=clamp(prev*f,this.width/W,max(6,this.fit*3));
      if(px!=null){
        const before=clamp(this.x*prev-this.width*.5,0,max(0,W*prev-this.width));
        this.x=clamp((before+px)/prev-(px-this.width*.5)/newScale,0,W);
        const y=py-this.paper.getBoundingClientRect().top-this.height*.5;
        this.pan=y-(y-this.pan)*newScale/prev;
      }else this.pan*=newScale/prev;
      this.zoom=newScale/this.fit;this.view='zoom';this.paint();
    }
    paint(force=false){
      const i=closest(this.x);
      if(i!==this.i||force){
        const f=frames[i];this.i=i;
        this.el('no').textContent='第'+digits[i]+'景';
        this.el('title').textContent=f.title;
        this.el('quote').textContent=f.line;
        this.el('detail').textContent=f.detail;
        this.el('total').textContent=this.collected.size+' / 12';
        this.el('prev').disabled=i===0;this.el('next').disabled=i===frames.length-1;
        const marked=this.collected.has(i);
        this.el('seal').classList.toggle('marked',marked);
        this.el('seal').querySelector('span').textContent=marked?'已钤印':'钤印集句';
        this.el('seal').setAttribute('aria-label',marked?'查看已收集诗句':'钤印集句 E');
        this.el('seal').title=marked?'打开集句册':'钤印集句 E';
        for(const b of this.root.querySelectorAll('[data-index]')){
          b.classList.toggle('got',this.collected.has(+b.dataset.index));
          b.classList.toggle('current',+b.dataset.index===i);
        }
        this.resize();
      }else this.layout();
    }
    locate(x){
      this.x=clamp(x,0,W);
      if(this.river){this.z=4;this.aim=0;this.lift=0;}
      this.paint();
    }
    go(i){
      if(!frames[i])return;
      this.stopAuto();this.book(false);this.pan=0;
      if(this.view==='whole'){this.view='fit';this.zoom=1;}
      this.locate(frames[i].x);this.save();
    }
    stamp(){
      if(this.collected.has(this.i)){this.book(true);return;}
      this.collected.add(this.i);this.music.pluck(440);
      this.music.pluck(660,.16);const saved=this.save();this.paint(true);
      if(this.collected.size===frames.length){this.stopAuto();this.book(true);}
      else this.notify(saved?'「'+frames[this.i].title+'」已收入集句册':'本机存储不可用，本次钤印仅在游玩中有效');
    }
    book(open){
      this.el('book').hidden=!open;
      for(const section of this.root.children)if(section!==this.el('book'))section.inert=open;
      if(open){
        this.stopAuto();this.clearInput();
        this.el('book-text').textContent=this.collected.size===frames.length?
          '十二景已集齐。再展此卷，可随时重访洛水。':'已钤印 '+this.collected.size+' 景。游至画中，按 E 留下这一句。';
        this.el('close').focus();
      }else this.el('catch').focus({preventScroll:true});
    }
    stopAuto(){
      this.auto=false;this.el('auto').innerHTML=icon('play');
      this.el('auto').setAttribute('aria-pressed','false');
    }
    toggleAuto(){
      if(this.auto){this.stopAuto();return;}
      if(this.x<=1)this.locate(W);
      if(this.view==='whole'){this.view='fit';this.zoom=1;this.layout();}
      if(this.river){this.z=4;this.aim=0;this.lift=0;}
      this.auto=true;this.el('auto').innerHTML=icon('pause');
      this.el('auto').setAttribute('aria-pressed','true');
    }
    clearInput(){
      this.keys.clear();this.drag=null;this.touches.clear();this.touchId=null;
      this.joy=[0,0];this.el('stick').firstElementChild.style.transform='';
    }
    tick(raw){
      if(!this.el('book').hidden)return;
      const dt=min(raw,.08);this.music.tick();
      const held=(a,b)=>Number(this.keys.has(a)||this.keys.has(b));
      let dx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+this.joy[0];
      let dz=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')+this.joy[1];
      const speed=this.keys.has('ShiftLeft')?2.1:1;
      if(dx||dz){
        if(this.auto)this.stopAuto();
        if(this.river){
          const c=Math.cos(this.aim),s=Math.sin(this.aim);
          const multiple=dt*speed*5.1/max(1,Math.hypot(dx,dz));
          [this.x,this.z]=this.river.travel(this.x,this.z,(dx*c+dz*s)*multiple,(dz*c-dx*s)*multiple);
        }else{
          this.x=clamp(this.x+dx*dt*400*speed/this.scale,0,W);
          this.pan-=dz*dt*350;
        }
        this.paint();
      }else if(this.auto){
        this.x=max(0,this.x-dt*(this.river?46:84/min(3,this.scale)));
        if(this.x<=0)this.stopAuto();
        this.paint();
      }
      if(this.river)this.river.draw(this,dt);
    }
    bind(){
      const click=(id,fn)=>this.el(id).addEventListener('click',fn);
      document.querySelectorAll('[data-luo-entry]').forEach(b=>b.addEventListener('click',()=>this.open()));
      click('exit',()=>this.close());click('river',()=>this.mode(true));click('view',()=>this.mode(false));
      click('next',()=>this.go(this.i+1));click('prev',()=>this.go(this.i-1));
      click('index',()=>this.book(true));click('close',()=>this.book(false));
      click('seal',()=>this.stamp());click('auto',()=>this.toggleAuto());
      click('less',()=>this.zoomBy(.8));click('more',()=>this.zoomBy(1.25));
      click('fit',()=>{
        this.stopAuto();this.zoom=1;this.pan=0;
        if(this.river){this.aim=0;this.distance=1;this.lift=0;}
        else this.view=this.view==='actual'?'fit':'actual';
        this.layout();
      });
      click('whole',()=>{this.stopAuto();this.view=this.view==='whole'?'fit':'whole';this.zoom=1;this.pan=0;this.layout();});
      const clean=()=>{this.root.classList.toggle('bare');this.resize();};
      click('clean',clean);click('restore',clean);
      click('book',e=>{if(e.target===this.el('book'))this.book(false);});
      click('audio',()=>{
        this.sound=!this.sound;
        if(this.sound){
          if(!this.g.settings.audio)document.getElementById('sound-switch').click();
          this.music.start();
        }else this.music.stop();
        this.soundIcon();this.save();
      });
      this.root.addEventListener('click',e=>{
        const item=e.target.closest('[data-index]');if(item)this.go(+item.dataset.index);
      });
      this.root.addEventListener('pointerdown',e=>{
        if(this.sound&&!this.music.bus&&e.target.closest('button')!==this.el('audio'))this.music.start();
      });
      window.addEventListener('resize',()=>this.resize());
      window.addEventListener('blur',()=>{if(this.active){this.clearInput();this.save();}});
      document.addEventListener('visibilitychange',()=>{
        if(!this.active)return;
        if(document.hidden){this.clearInput();this.save();this.music.stop();}
        else if(this.sound)this.music.start();
      });
      window.addEventListener('pagehide',()=>{if(this.active)this.save();});
      window.addEventListener('keydown',e=>{
        if(!this.active||e.ctrlKey||e.altKey||e.metaKey)return;
        if(this.sound&&!this.music.bus)this.music.start();
        if(e.code==='Escape'){
          if(!this.el('book').hidden)this.book(false);
          else if(this.root.classList.contains('bare'))clean();
          else this.close();
        }else if(!this.el('book').hidden){
          if(e.code==='KeyP')this.book(false);
          else if(e.code==='Tab'){
            const all=this.el('book').querySelectorAll('button');
            if(!e.shiftKey&&e.target===all[all.length-1]){e.preventDefault();all[0].focus();}
            if(e.shiftKey&&e.target===all[0]){e.preventDefault();all[all.length-1].focus();}
          }
          return;
        }else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyA','KeyD','KeyW','KeyS','ShiftLeft'].includes(e.code)){
          this.keys.add(e.code);
        }else if(['Space','KeyP','KeyV','KeyE','KeyH','Home','End'].includes(e.code)){
          if(!e.repeat)({
            Space:()=>this.toggleAuto(),KeyP:()=>this.book(true),KeyV:()=>this.mode(!this.river),
            KeyE:()=>this.stamp(),KeyH:clean,Home:()=>this.go(0),End:()=>this.go(frames.length-1)
          })[e.code]();
        }else return;
        e.stopPropagation();e.preventDefault();
      },true);
      window.addEventListener('keyup',e=>this.keys.delete(e.code));
      const track=this.el('track'),catcher=this.el('catch'),stick=this.el('stick');
      function at(el,e){const r=el.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];}
      const scrub=e=>{this.stopAuto();this.locate(at(track,e)[0]*W);};
      track.onpointerdown=e=>{
        if(e.target.closest('button'))return;
        track.setPointerCapture(e.pointerId);scrub(e);
      };
      track.onpointermove=e=>{if(track.hasPointerCapture(e.pointerId))scrub(e);};
      stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);this.touchId=e.pointerId;stick.onpointermove(e);};
      stick.onpointermove=e=>{
        if(this.touchId!==e.pointerId)return;
        let [x,y]=at(stick,e);x=x*2-1;y=y*2-1;const d=max(1,Math.hypot(x,y));
        this.joy=[x/d,y/d];
        stick.firstElementChild.style.transform='translate('+x/d*29+'px,'+y/d*29+'px)';
      };
      stick.onlostpointercapture=()=>{this.touchId=null;this.joy=[0,0];stick.firstElementChild.style.transform='';};
      catcher.onwheel=e=>{
        e.preventDefault();this.zoomBy(Math.exp(-clamp(e.deltaY,-220,220)*.0016),e.clientX,e.clientY);
      };
      const gap=()=>{const [a,b]=this.touches.values();return max(1,Math.hypot(a[0]-b[0],a[1]-b[1]));};
      catcher.onpointerdown=e=>{
        this.stopAuto();catcher.setPointerCapture(e.pointerId);
        this.touches.set(e.pointerId,[e.clientX,e.clientY]);
        this.drag=[e.clientX,e.clientY];
      };
      catcher.onpointermove=e=>{
        const prev=this.touches.get(e.pointerId);if(!prev)return;
        const oldGap=this.touches.size===2?gap():0;
        this.touches.set(e.pointerId,[e.clientX,e.clientY]);
        if(oldGap){
          this.zoomBy(gap()/oldGap);this.drag=null;return;
        }
        const dx=e.clientX-prev[0],dy=e.clientY-prev[1];
        if(this.drag&&Math.hypot(e.clientX-this.drag[0],e.clientY-this.drag[1])>5)this.drag=null;
        if(this.river){
          this.aim-=dx*.005;this.lift=clamp(this.lift+dy*.012,-2.7,8);
        }else if(this.view!=='whole'){
          const margin=min(W*.5,this.width/(2*this.scale));
          const old=margin===W*.5?this.x:clamp(this.x,margin,W-margin);
          if(abs(dx)>0)this.x=clamp(old-dx/this.scale,0,W);
          this.pan+=dy;
        }
        this.paint();
      };
      catcher.onpointerup=e=>{
        if(!this.river&&this.drag&&this.view==='whole'){
          this.x=clamp((e.clientX-(this.width-W*this.scale)/2)/this.scale,0,W);
          this.view='fit';this.zoom=1;this.paint();
        }
        this.touches.delete(e.pointerId);this.save();
      };
      catcher.onpointercancel=e=>this.touches.delete(e.pointerId);
    }
  }
  MW.LuoWorld=LuoWorld;
  MW.luoScroll={frames,closest,width:W,height:H};
})();
