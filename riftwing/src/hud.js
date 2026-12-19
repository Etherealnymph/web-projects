(function(root){
  'use strict';
  const tau=2*Math.PI,{clamp}=THREE.MathUtils;
  const ff='Space,"Microsoft YaHei UI","Microsoft YaHei",sans-serif';
  const aqua='#57edff',ice='#d9f6ff',gold='#ffbe62',red='#ff684e',pink='#ff6cad',mint='#71ffce';
  class Display{
    constructor(canvas,view,opts){
      this.canvas=canvas;this.g=canvas.getContext('2d');this.view=view;this.opts=opts;
      this.resize();this.reset();
    }
    reset(){
      this.labels=[];this.hit=0;this.killFlash=0;this.msg='';this.duration=0;this.hits=[];
      this.stageClock=0;this.action=0;this.danger=[];this.hint=0;this.guard=0;
    }
    resize(){
      const c=this.canvas;
      this.dpr=Math.min(devicePixelRatio||1,1.7);
      this.w=c.clientWidth;this.h=c.clientHeight;
      c.width=this.w*this.dpr;c.height=this.h*this.dpr;
      this.unit=Math.max(.55,Math.min(this.w/1220,this.h/730,1.5));
      this.size=this.unit*this.opts.font;
      this.g.setTransform(this.dpr,0,0,this.dpr,0,0);
      this.g.lineJoin='round';this.g.lineCap='round';
    }
    say(text,color=aqua,length=1.15){
      this.msg=text;this.msgColor=color;this.duration=length;
    }
    events(items){
      for(const e of items){
        switch(e.type){
          case 'stage':this.reset();this.stageClock=2.6;break;
          case 'hit':this.hit=.129;this.killFlash=e.killed?.23:0;break;
          case 'kill':
            if(e.gain>0)this.labels.push({pos:e.pos,s:'+'+e.gain,t:.95});
            if(e.combo>=2)this.say(e.combo+' 连破',gold,.84);
            break;
          case 'missile':this.say(e.guided?'导弹追踪中':'快速发射',aqua,.52);break;
          case 'parry':this.guard=.28;this.say('完美闪避   +90',mint);break;
          case 'hot':this.say('炮管过热',gold,1.32);break;
          case 'hurt':this.danger.push({pos:e.pos,t:.64});if(e.broken)this.say('护盾击穿',red);break;
          case 'breach':this.say('护盾瓦解 · 攻击反应堆',gold,2.24);break;
          case 'barrier':this.say('核心受保护 · 先打橙色目标','#cec3ff',1.35);break;
          case 'dash':this.action=.26;break;
          case 'pulse':this.say('电磁脉冲',aqua,.88);break;
          case 'clear':this.say(e.final?'旗舰摧毁':'区域肃清',gold,1.32);break;
        }
      }
    }
    tint(col){
      if(!this.dayPanel)return col;
      if(col===aqua)return '#006593';
      if(col===gold)return '#a85802';
      if(col===red)return '#bc310d';
      return '#112c49';
    }
    text(s,x,y,px,color=ice,align='left',weight=600){
      const c=this.g;
      c.font=weight+' '+Math.max(9,px*this.size)+'px '+ff;
      c.textAlign=align;c.textBaseline='middle';c.fillStyle=this.tint(color);
      c.shadowColor='#030d20';c.shadowBlur=this.dayPanel?0:3;c.fillText(s,x,y);c.shadowBlur=0;
    }
    path(points,color,width=1,fill=false){
      const c=this.g;c.beginPath();
      for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      if(fill){c.fillStyle=color;c.closePath();c.fill();}
      else{c.lineWidth=width;c.strokeStyle=color;c.stroke();}
    }
    arc(x,y,r,a,b,color,width=1,fill=false){
      const c=this.g;c.beginPath();c.arc(x,y,Math.max(.01,r),a,b);
      if(fill){c.fillStyle=color;c.fill();}else{c.strokeStyle=color;c.lineWidth=width;c.stroke();}
    }
    bar(x,y,width,h,fraction,col,n=1){
      const c=this.g,b=width/n;
      for(let i=0;i<n;i++){
        c.fillStyle=this.dayPanel?'#102d4b37':'#a0d8ff32';c.fillRect(x+b*i,y,b-1.65,h);
        c.fillStyle=this.tint(col);c.fillRect(x+b*i,y,Math.max(0,b-1.65)*clamp(n*fraction-i,0,1),h);
      }
    }
    panel(x,y,w,h,reverse=false){
      const a=reverse?1:-1,u=this.unit;
      const pts=reverse?[x+12*u,y,x+w,y,x+w,y+h,x,y+h,x,y+12*u]:[x,y,x+w-12*u,y,x+w,y+12*u,x+w,y+h,x,y+h];
      this.path(pts,this.dayPanel?'rgba(227,244,255,.88)':'rgba(3,14,28,.76)',1,true);
      this.path(pts.slice(0,reverse?4:6),'#5ec1e288',1.35);
      this.path([x+w*.5+a*w*.4,y,x+w*.5+a*w*.15,y],this.tint(aqua),2.2);
    }
    edges(game,dt){
      const p=game.player,c=this.g,w=this.w,h=this.h;
      if(p.impact>0||p.dash>0||this.guard>0||game.pulseFlash>0){
        const col=p.impact>0?(p.shield>0?'55,150,255':'252,43,24'):this.guard>0?'40,255,178':'64,224,255';
        const a=Math.min(.95,Math.max(p.impact*1.98,p.dash*1.68,this.guard*1.8,game.pulseFlash));
        const fade=c.createRadialGradient(w/2,h/2,h*.17,w/2,h/2,Math.hypot(w,h)*.51);
        fade.addColorStop(0,'rgba('+col+',0)');fade.addColorStop(.61,'rgba('+col+','+a*.27+')');fade.addColorStop(1,'rgba('+col+','+a+')');
        c.fillStyle=fade;c.fillRect(0,0,w,h);
      }
      this.danger=this.danger.filter(e=>(e.t-=dt)>0);
      for(const e of this.danger){
        const v=e.pos.clone().sub(p.pos);
        let x=v.dot(p.right),y=-v.dot(p.up);
        if(v.dot(p.dir)<0)y=Math.max(8,Math.abs(y));
        const a=Math.atan2(y,x);
        c.globalAlpha=clamp(e.t*2,0,1);
        this.arc(w/2,h/2,h*.165,a-.27,a+.27,red,3.2*this.unit);c.globalAlpha=1;
      }
    }
    contact(e,game){
      const {w,h,g:c,unit:u}=this,p=game.player;
      const selected=e===game.locked,focus=e===game.aim;
      const v=this.view.project(e.pos),d=p.pos.distanceTo(e.pos);
      const blocked=e.kind==='core'&&game.shielded;
      const color=blocked?'#bc9bff':selected?(game.lock>=1?gold:ice):e.big?gold:red;
      if(v.z<0||v.x<w*.086||v.x>w*.914||v.y<h*.124||v.y>h*.787){
        if(blocked)return;
        const delta=e.pos.clone().sub(p.pos);
        let x=delta.dot(p.right),y=-delta.dot(p.up);
        if(Math.hypot(x,y)<.1)y=1;
        const a=Math.atan2(y,x);
        c.save();c.translate(w*.5+Math.cos(a)*w*.387,h*.47+Math.sin(a)*h*.292);c.rotate(a);
        this.path([8*u,0,-5*u,6*u,-2*u,0,-5*u,-6*u],color,1,true);
        c.restore();return;
      }
      const r=clamp(e.r*v.scale*1.29,16*u,92*u);
      const x=v.x,y=v.y;
      c.save();c.translate(x,y);
      if(selected||e.big){
        const len=clamp(r*.42,7*u,14*u);
        for(const k of [-1,1])for(const j of [-1,1]){
          const a=k*r,b=j*r*.84;
          this.path([a-k*len,b,a,b,a,b-j*len],color,1.55*u);
        }
      }
      if(!selected&&!e.big){
        this.path([-5*u,-r-3*u,0,-r+1.5*u,5*u,-r-3*u],red,2*u);
      }
      const bw=clamp(r*1.23,39*u,97*u);
      if(!blocked){
        c.fillStyle='#170e19aa';c.fillRect(-bw/2-1,-r-10*u,bw+2,5*u);
        c.fillStyle=color;c.fillRect(-bw/2,-r-9*u,bw*e.hp/e.max,3*u);
      }
      if(selected||e.big){
        const label=blocked?'护盾保护':e.name+(selected?'   '+Math.round(d)+' m':'');
        const yLabel=blocked?r+13*u:-r-22*u;
        const px=Math.max(9.5,11.8*this.size);
        c.font='600 '+px+'px '+ff;
        const bw=c.measureText(label).width+11*u;
        c.fillStyle='#071124ce';c.fillRect(-bw/2,yLabel-px*.74,bw,px*1.46);
        this.text(label,0,yLabel,px/this.size,color,'center',600);
      }
      if(selected&&game.lock>0&&!blocked){
        for(let k=0;k<4;k++){
          const t=k*Math.PI*.5;
          this.arc(0,0,r*1.11,t-.17*game.lock,t+.17*game.lock,game.lock>=1?gold:ice,1.4*u);
        }
      }
      if(focus&&e.flash>0)this.arc(0,0,4*u,0,tau,'#ffeeb3',1,true);
      c.restore();
    }
    reticle(x,y,p){
      const c=this.g,u=this.unit;
      const hot=p.overheat>0?red:p.heat>.78?gold:aqua;
      c.save();c.translate(x,y);
      const r=(18+(p.firing?2:0)+p.heat*6)*u;
      this.arc(0,0,r,0,tau,'rgba(4,16,23,.6)',2.4*u);
      this.arc(0,0,r,0,tau,'rgba(208,250,255,.61)',1.1*u);
      c.shadowColor='#03070f';c.shadowBlur=3;
      for(let i=0;i<4;i++){
        c.rotate(Math.PI*.5);this.path([0,r-5*u,0,r+6*u],ice,1.7*u);
      }
      this.arc(0,0,2.25*u,0,tau,'#ecffff',1,true);
      this.arc(0,0,r+9*u,.22*Math.PI,.78*Math.PI,'#b1f0ff48',2.5*u);
      this.arc(0,0,r+9*u,.22*Math.PI,(.22+.56*p.heat)*Math.PI,hot,2.75*u);
      if(this.hit>0||this.killFlash>0)for(let i=0;i<4;i++){
        c.rotate(tau*.25);const a=this.killFlash>0?14:8;
        this.path([5*u,5*u,a*u,a*u],this.killFlash>0?'#ff7049':'#fff',2.65*u);
      }
      c.restore();
    }
    radar(game){
      const {w,h,g:c,unit:u}=this,p=game.player;
      const radius=51*u;
      c.save();c.translate(w*.5,h-66*u);
      this.arc(0,0,radius+5*u,0,tau,'#031425ee',1,true);
      this.arc(0,0,radius,0,tau,'#518eab',1.3*u);
      this.arc(0,0,radius*.53,0,tau,'#2e566e',.9*u);
      this.path([-radius,0,radius,0],'#28516a');
      this.path([-radius*.71,-radius*.71,0,0,radius*.71,-radius*.71],'#45718b');
      this.path([-4*u,4*u,0,-6*u,4*u,4*u,0,2*u],aqua,1,true);
      for(const e of game.enemies){
        if(e.dead)continue;
        const d=e.pos.clone().sub(p.pos),f=Math.min(1/360,.912/Math.max(1,d.length()))*radius;
        const x=d.dot(p.right)*f,y=-d.dot(p.dir)*f;
        this.arc(x,y,(e.big?3.7:2.54)*u,0,tau,e.big?gold:red,1,true);
      }
      for(let i=0;i<24;i++){
        c.rotate(tau/24);this.path([0,radius-2*u,0,radius],aqua,1);
      }
      c.restore();
    }
    meters(game){
      const {w,h,unit:u}=this,p=game.player;
      const pad=26*u,m=196*u,y=h-89*u;
      const right=w-pad-m;
      this.dayPanel=this.day;
      this.panel(pad-12*u,y-23*u,m+24*u,99*u);
      this.panel(right-12*u,y-23*u,m+24*u,99*u,true);
      this.text('护盾',pad,y,14,aqua);
      this.text(Math.ceil(p.shield),pad+m,y,17,ice,'right',700);
      this.bar(pad,y+13*u,m,6*u,p.shield/75,aqua,15);
      this.text('机体',pad,y+41*u,14,ice);
      this.text(Math.ceil(p.hull),pad+m,y+41*u,17,p.hull<=30?red:ice,'right',700);
      this.bar(pad,y+54*u,m,8*u,p.hull*.01,p.hull<=30?red:ice,10);
      this.text(p.overheat>0?'冷却中':'机炮热量',right,y,14,p.overheat>0?red:ice);
      this.text(Math.round(p.heat*100)+'%',right+m,y,16,p.heat>.76?gold:ice,'right');
      this.bar(right,y+13*u,m,6*u,p.heat,p.heat>.83?red:gold,20);
      this.text('追踪导弹',right,y+43*u,14,ice);
      for(let i=0;i<4;i++){
        const x=right+m-(3-i)*18*u-7*u;
        const f=i<p.missiles?1:i===p.missiles?p.reload/game.reloadTime:0;
        this.path([x-4*u,y+52*u,x-4*u,y+38*u,x,y+32*u,x+4*u,y+38*u,x+4*u,y+52*u,x,y+50*u],
          f===1?this.tint(gold):this.dayPanel?'#91a1b2':'#5b6674',1,true);
        if(f<1&&f>0)this.g.fillStyle=this.tint(gold),this.g.fillRect(x-4*u,y+(52-13*f)*u,8*u,f*13*u);
      }
      this.dayPanel=false;
      if(w>690) {
        this.radar(game);
        const x=w/2-77*u,mx=w/2+77*u;
        const low=p.dashCD>0;
        this.text('闪避',x,h-70*u,12.5,low?'#aac6d5':aqua,'right');
        this.text(low?p.dashCD.toFixed(1)+' s':'就绪',x,h-46*u,17,ice,'right',700);
        this.text('脉冲',mx,h-70*u,12.5,p.charge>=100?gold:aqua);
        this.text(p.charge>=100?'就绪':Math.floor(p.charge)+'%',mx,h-46*u,17,p.charge>=100?gold:ice);
      }
    }
    draw(game,dt,aim,compact=false){
      const {g:c,w,h,unit:u}=this,p=game.player;
      c.clearRect(0,0,w,h);
      this.stageClock=Math.max(0,this.stageClock-dt);
      this.duration-=dt;this.hit-=dt;this.killFlash-=dt;this.guard-=dt;this.action-=dt;
      this.edges(game,dt);
      for(const e of game.enemies)if(!e.dead)this.contact(e,game);
      for(const b of game.rounds)if(b.kind==='torpedo'&&!b.dead){
        const v=this.view.project(b.pos);if(v.z<=0)continue;
        this.arc(v.x,v.y,clamp(v.scale*2.7,7*u,28*u),0,tau,pink,1.6);
      }
      this.reticle(aim.x,aim.y,p);
      this.labels=this.labels.filter(e=>(e.t-=dt)>0);
      for(const el of this.labels){
        const v=this.view.project(el.pos);
        c.globalAlpha=clamp(el.t*2,0,1);
        this.text(el.s,v.x+27*u,v.y-43*u*(1-el.t)-22*u,19,gold,'center',700);
      }
      c.globalAlpha=1;
      const pad=25*u;
      this.day=document.documentElement.dataset.tone==='day';this.dayPanel=this.day;
      const wide=this.opts.font>1.15?242:215;
      this.panel(13*u,14*u,wide*u,61*u);
      this.text(String(game.stage).padStart(2,'0'),pad,45*u,29,aqua,'left',700);
      this.text(game.mission,pad+49*u,33*u,15,ice);
      let progress=game.level===2?(game.shielded?3-game.remaining+' / 3':'核心已暴露'):
        game.destroyed+' / '+game.total;
      this.text(progress,pad+49*u,57*u,13.5,'#b5cddd');
      this.dayPanel=false;
      const sx=w-29*u-(compact?40:0);
      this.text(String(game.score).padStart(6,'0'),sx,37*u,25,ice,'right',700);
      this.text('击毁  '+game.stats.kills,sx,64*u,13,'#bdd2e4','right');
      if(game.combo>1){
        this.text('× '+game.multiplier.toFixed(1),sx,95*u,19,gold,'right',700);
        this.bar(sx-63*u,111*u,64*u,3*u,game.streak/5,gold);
      }
      if(!compact)this.meters(game);
      if(compact){
        this.bar(pad,80*u,196*u,5*u,p.shield/75,aqua,15);
        this.bar(pad,89*u,196*u,7*u,p.hull*.01,p.hull<30?red:ice,10);
        this.text(Math.ceil(p.hull),pad+202*u,92*u,15,ice);
      }
      const beam=game.beams[0];
      const threat=game.rounds.some(b=>b.kind==='torpedo'&&b.pos.distanceTo(p.pos)<125);
      let warning='',color=red;
      if(beam)warning=beam.warning>.66?'主炮锁定':'立即闪避';
      else if(threat)warning='鱼雷接近';
      else if(p.pos.length()>570)warning='接近边界 · 转向战区';
      else if(this.duration>0){warning=this.msg;color=this.msgColor;}
      else if(this.stageClock>0){
        warning=game.level===2?'先摧毁三座橙色护盾发生器':game.level===1?'射击粉色鱼雷或闪避':compact?'右手拖动瞄准，左手移动':'左键开火  ·  右键导弹  ·  空格闪避';
        color=ice;
      }else if(!game.desired&&game.phase==='combat'){
        const closest=game.nearest();
        if(closest&&this.view.project(closest.pos).z<0){warning=compact?'点击寻敌转向':'按 Q 转向敌机';color=ice;}
      }
      if(warning){
        const x=w*.5,y=compact?Math.max(77*u,h*.159):h*.144;
        c.font='600 '+15*this.size+'px '+ff;
        const width=c.measureText(warning).width+38*u;
        c.fillStyle='#051325c9';c.fillRect(x-width/2,y-16*u,width,32*u);
        this.text(warning,x,y,15,color,'center',600);
      }
      if(!compact&&game.level===2&&game.boss){
        const e=game.enemies.find(e=>e.kind==='core');
        if(e){
          const bw=270*u;
          this.text('敌方旗舰',w/2,29*u,14,ice,'center');
          this.bar(w/2-bw*.5,46*u,bw,5*u,e.hp/e.max,game.shielded?'#b1a1f6':red,14);
        }
      }
    }
  }
  root.Display=Display;
})(globalThis);
