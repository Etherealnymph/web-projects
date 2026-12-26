'use strict';
(()=>{
const $=id=>document.getElementById(id),world=$('world'),c=world.getContext('2d',{alpha:false});
const {path:dot,halo,paint}=Horizon,{clamp}=Drift,{sin,cos,PI,abs}=Math,TAU=PI*2;
const sheet=$('sheet'),content=$('content');
const tone=p=>p===1?'#75ffe1':'#ff93d8';
let w=0,h=0,dpr=1,bg,skyKey,craft,clock=0,offset=0,mode='home',dialog='',music=null,uiTimer=0;
let x0,y0,band,px,hero,shake=0,footprints=[],sparks=[],nums=[],keys=new Set(),last=0,acc=0;
function path(col,p,stroke=0){
  c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke();}
  else{c.closePath();c.fillStyle=col;c.fill();}
}
function line(col,width,p){path(col,p,width);}
function fillP(d,col){c.fillStyle=col;c.fill(new Path2D(d));}
function ring(x,y,r,color,width,f=0,g=TAU){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,f,g);c.stroke();
}
function resize(){
  w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,2,2560/w,1920/h);
  world.width=Math.round(w*dpr);world.height=Math.round(h*dpr);
  c.setTransform(dpr,0,0,dpr,0,0);c.lineCap=c.lineJoin='round';
  const tall=w<h*.88;
  band=h*(tall?.57:h<500?.59:.66);y0=(h-band)*.47;
  x0=w*(tall?.18:.223);px=clamp(w/510,.97,3.4);
  if(tall)px=Math.max(.75,w/397);
  hero=clamp(Math.min(w,h)/670,.72,1.6);
  footprints=[];
  frame.painted='';
  const key=[w,h,dpr,document.documentElement.dataset.theme,prefs.stage].join(':');
  if(skyKey!==key){
    skyKey=key;
    bg=Horizon.make(w,h,dpr,document.documentElement.dataset.theme==='light',prefs.stage);
  }
}
function ship(x,y,z,angle,pol,thrust,t,rush){
  const col=tone(pol);
  c.save();c.translate(x,y);c.scale(z,z);c.rotate(angle);
  halo(c,-23,0,52,col+'5c',col+'1f');
  if(rush){
    halo(c,0,0,52,'#fffab06c','#fff3902b');ring(0,0,36,'#fffac9cc',1.2,t,t+4.5);
    ring(0,0,33,'#ffdc79',1.5,-t,-t+3.5);
  }
  const end=-42-(thrust?23:8)-sin(t*36)*4;
  path(paint(c,[col+'00',col,'#ffffff'],end,0,-15,0),[[end,0],[-17,-4],[-13,0],[-17,4]]);
  line('#fffde9',1.7,[[-21,0],[-31,0]]);
  fillP('M-19 1L-34-22L-22-21L14-3L28-2L37 1L12 6L-6 7L-30 15L-16 3Z','#0a233b');
  fillP('M-22-5L-34-22L-22-20L11-4L-6-2Z',paint(c,['#d1faff','#6984ae'],-18,-21,-15,-5));
  fillP('M-34-22L-23-20L-12-15L-29-15Z',col);
  fillP('M-25-7L4-8Q12-7 17-4L37 1L7 5L-20 4L-13 0Z',paint(c,['#fffefa','#bed6eb','#55789f'],0,-7,0,6));
  fillP('M-5-3Q5-13 18-4L10-1L-5-1Z','#122344');
  fillP('M0-4Q5-9 14-5L8-3Z',col);
  fillP('M4 0L-26 17L-36 17L-20 3L-9 0Z',paint(c,['#fff9ec','#9aaed7'],0,0,-14,16));
  fillP('M-26 8L-19 12L-26 17L-36 17Z',pol>0?'#29dacf':'#ff68aa');
  line('#ffffff',.8,[[-20,3],[2,0],[35,1]]);
  fillP('M-22-4L-12-2L-16 3L-22 3Z','#37507a');line(col,2.5,[[-23,-4],[-23,3]]);
  dot(c,24,0,1.1,'white');c.restore();
}
function orb(x,y,r,p,t){
  const color=tone(p);halo(c,x,y,r*3.8,color+'cf',color+'19');
  c.save();c.translate(x,y);c.rotate(.63+sin(t)*.3);
  c.fillStyle=color;c.fillRect(-r*.72,-r*.72,r*1.44,r*1.44);
  c.fillStyle='#f9ffff';c.fillRect(-r*.4,-r*.4,r*.8,r*.8);c.restore();
}
function arcGate(x,y,rad,p,t,front,icon=true){
  const col=tone(p);
  c.save();c.translate(x,y);c.rotate(.115*sin(x/300+t*.47));c.scale(.38,1);
  const from=front?PI*.5:-PI*.5;
  ring(0,0,rad,col+'29',rad*.29,from,from+PI);
  ring(0,0,rad,'#263853',rad*.18,from,from+PI);
  ring(0,0,rad,col,rad*.09,from,from+PI);
  ring(0,0,rad,'#fffaf0',rad*.025,from,from+PI);
  for(let i=0;i<7;i++){
    const a=from+(i+.5)*PI/7;
    ring(0,0,rad*1.16,col+'c0',rad*.03,a-.15,a+.15);
  }
  c.restore();
  if(front){
    for(const d of [-1,1]){halo(c,x,y+rad*d,16,col+'bb');dot(c,x,y+rad*d,2.5,'#fafffe');}
    if(icon){
      const yy=y-rad-19;
      dot(c,x,yy,13,'#081c38e6');ring(x,yy,13,col,1.6);
      line(col,2.6,[[x-5,yy],[x+5,yy]]);if(p>0)line(col,2.6,[[x,yy-5],[x,yy+5]]);
    }
  }
}
function splash(t){
  const mobile=w<h*.88;
  const cx=w*(mobile?.54:.71),cy=h*(mobile?.387:.525)+Math.sin(t*1.2)*h*.018;
  const s=mobile?Math.min(1.35,w/400):Math.min(w/790,h/495);
  const rot=-.18+cos(t*1.2)*.06;
  const at=u=>[cx+u*s,cy-((u/4)+.00071*u*u+23*(sin(u*.013+t)-sin(t)))*s];
  c.save();c.globalCompositeOperation='lighter';
  for(let i=-1;i<=1;i++){
    const trail=[];
    for(let u=-480;u<-10;u+=3){const [x,y]=at(u);trail.push([x,y+i*(2-u*.036)*s]);}
    const grad=paint(c,['#23c8dc00','#7ae2ff44','#85ffeebb'],cx-s*390,0,cx,0);
    line(grad,s*(i===0?2.6:.7),trail);
  }
  const rnd=Drift.rng(1729);
  for(let i=0;i<92;i++){
    const u=-18-((rnd()*320+t*123)%320),[x,y]=at(u);
    c.globalAlpha=(1+u/340)*rnd();dot(c,x,y+(rnd()-.5)*(.24*-u+3)*s,1.35*s,'#c0fff5');
  }
  c.restore();
  const q=w*.9,hy=cy-(q-cx)*.24,gh=Math.max(s*32,h*.072);
  arcGate(q,hy,gh,1,t,false,false);
  for(let i=1;i<5;i++){
    const x=cx+(q-cx)*(.15+i*.165);
    orb(x,cy-(x-cx)*.24,2.8*s,1,t+i);
  }
  arcGate(q,hy,gh,1,t,true,false);
  ship(cx,cy,s*1.24,rot,1,true,t,false);
}
function mine(x,y,t,r){
  halo(c,x,y,r*2.8,'#ff505fb8','#ff505f2f');
  c.save();c.translate(x,y);c.rotate(t*.6);
  for(let i=0;i<6;i++){
    c.rotate(PI/3);path('#ff6273',[[0,-r*1.1],[r*.37,-r*.28],[-r*.33,-r*.28]]);
    path('#ffbc90',[[0,-r*1.1],[r*.37,-r*.28],[0,-r*.34]]);
  }
  dot(c,0,0,r*.54,'#791b44');dot(c,0,0,r*.27,'#ffe3bc');c.restore();
}
function course(t){
  const s=craft.state,screenX=x=>x0+px*(x-s.x),screenY=y=>y0+y*band;
  const next=s.gates.find(g=>!g.done),y=screenY(s.y);
  if(shake>0&&!prefs.reduced)c.translate(Math.cos(t*87)*shake,Math.sin(t*55)*shake);
  if(s.rush>0){c.fillStyle='#ffe79c0e';c.fillRect(0,0,w,h);}
  const rail=[];
  for(let x=-10;x<=w+10;x+=6)rail.push([x,screenY(craft.altitude(s.x+(x-x0)/px))]);
  line('#051f3b28',10,rail);line('#ebffff55',1.6,rail);
  for(const g of s.gates){
    if(screenX(g.x)<-100||screenX(g.x)>w+100)continue;
    const xx=screenX(g.x),yy=screenY(g.y),r=g.radius*band;
    arcGate(xx,yy,r,g.p,t,false);
    // Streamlines bend into the ring, making its attractive field visible.
    for(let j=-2;j<=2;j++)if(j){
      const track=[];
      for(let i=-32;i<=17;i++){
        const u=i/32;track.push([xx+u*px*146,yy+r*j*(.23+.64*u*u)+8*sin(4*u+t*2+j)]);
      }
      line(paint(c,[tone(g.p)+'00',tone(g.p)+'70',tone(g.p)+'00'],xx-px*146,yy,xx+px*78,yy),1.2,track);
    }
  }
  for(const d of s.dots){
    const xx=screenX(d.x);
    if(!d.hit&&xx>-10&&xx<w+10)orb(xx,screenY(d.y),(d.big?7:5)*hero,d.p,t+d.x);
  }
  for(const m of s.mines){
    const xx=screenX(m.x);
    if(!m.hit&&xx>-50&&xx<w+50)mine(xx,screenY(Drift.mineY(m,s.clock)),t+m.phase,Math.max(14,.054*band));
  }
  if(next&&screenX(next.x)>w+22){
    const yy=screenY(next.y),col=tone(next.p);
    path(col,[[w-6,yy],[w-14,yy-7],[w-14,yy+7]]);
    dot(c,w-32,yy,12,'#09233be0');line(col,2.7,[[w-37,yy],[w-27,yy]]);if(next.p>0)line(col,2.7,[[w-32,yy-5],[w-32,yy+5]]);
  }
  if(!s.infinite&&screenX(s.range)<w+50){
    const xx=screenX(s.range);
    c.fillStyle=paint(c,['#fff5c900','#fff3afdd','#fff5c900'],xx-60,0,xx+60,0);c.fillRect(xx-60,0,120,h);
    line('#fffbe6',2,[[xx,0],[xx,h]]);
  }
  for(let i=1;i<footprints.length;i++){
    const a=footprints[i-1],b=footprints[i];
    c.globalAlpha=i/footprints.length;
    line(tone(b.p),hero*(.9+i/footprints.length*3),[[screenX(a.x),screenY(a.y)],[screenX(b.x),screenY(b.y)]]);
  }
  c.globalAlpha=s.grace>0&&!prefs.reduced?.6+.35*sin(t*27):1;
  ship(x0,y,hero*.86,Math.atan2(s.v*band,s.speed*px)*.65,s.pol,keys.size>0,t,s.rush>0);
  c.globalAlpha=1;
  for(const g of s.gates){
    if(screenX(g.x)<-100||screenX(g.x)>w+100)continue;
    arcGate(screenX(g.x),screenY(g.y),g.radius*band,g.p,t,true);
  }
  for(const a of sparks){
    c.globalAlpha=Math.max(0,a.life*1.6);
    dot(c,a.x,a.y,a.r,a.col);
  }
  for(const o of nums){
    c.globalAlpha=clamp(o.life*2,0,1);c.fillStyle=o.col;c.textAlign='center';
    c.font='bold '+(o.exact?22:16)+'px system-ui';c.shadowColor='#142044';c.shadowBlur=5;c.fillText(o.txt,o.x,o.y);c.shadowBlur=0;
  }
  c.globalAlpha=1;
}
function audio(){
  if(!prefs.sound||!window.AudioContext)return;
  if(!music)music=new AudioContext();
  if(music.state==='suspended')music.resume().catch(()=>{});
}
function beep(freq,length=.14,level=.038,type='sine',slide=1){
  if(!music||!prefs.sound)return;
  const v=music.createOscillator(),a=music.createGain(),t=music.currentTime;
  v.type=type;v.frequency.setValueAtTime(freq,t);v.frequency.exponentialRampToValueAtTime(freq*slide,t+length);
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(level,t+.01);a.gain.exponentialRampToValueAtTime(.0001,t+length);
  v.connect(a);a.connect(music.destination);v.start();v.stop(t+length+.05);
}
function hint(text,sec=2){
  $('hint').textContent=text;uiTimer=sec;
}
function sync(){
  const s=craft.state;
  $('score').textContent=String(s.score).padStart(5,'0');
  $('track').textContent=s.name;
  $('distance').textContent=Math.floor(s.x)+' 米';
  $('progress').style.width=(s.infinite?s.x%800/8:100*s.x/s.range)+'%';
  $('chain').textContent=s.streak>1?s.streak+' 连击':s.cleared+' 环';
  $('shield').textContent='◆'.repeat(Math.max(0,s.hp));
  $('charge').textContent=s.rush>0?'脉冲 '+s.rush.toFixed(1)+' 秒':'能量 '+s.energy+'%';
  $('switch').style.color=tone(s.pol);$('switch').firstElementChild.textContent=s.pol===1?'＋':'−';
  $('switch').hidden=s.index===0;
  $('rush').style.right=s.index===0?'var(--pad)':'';
  $('rush').disabled=s.energy<100||s.rush>0;
  $('rush').classList.toggle('ready',!$('rush').disabled);
  $('lift').classList.toggle('on',!!keys.size);
}
function burst(x,y,col,n=14){
  if(prefs.reduced)return;
  for(let i=0;i<n;i++){
    const a=Math.random()*TAU,d=Math.random()*125;
    sparks.push({x,y,dx:Math.cos(a)*d-35,dy:Math.sin(a)*d,col,r:1+Math.random()*2.2,life:.2+Math.random()*.44});
  }
}
function events(){
  const s=craft.state;
  for(const e of s.events){
    const x=x0,y=y0+s.y*band;
    switch(e.kind){
      case 'ring':case 'dot':{
        const large=e.kind==='ring';
        burst(x,y,tone(s.pol),large?28:7);
        if(large||w>500)nums.push({txt:(e.exact?'完美  ':'')+'+'+e.points,col:e.exact?'#fff2ab':'#fff',life:large?1:.52,x:x+32,y:y-25,exact:e.exact});
        beep([392,440,523,587,659,784,880,1047][s.streak%8],large?.55:.22,large?.07:.038);
        if(large)beep(262,.5,.06,'triangle',2);
        if(large&&s.index===1&&s.passed===1)hint('粉色磁环将至，点「换极」或按 Shift',2.7);
        break;
      }
      case 'training':hint('靠近虚线，飞进磁环中心。前两环失误不扣护盾。',2.2);break;
      case 'flip':beep(380,.25,.05,'triangle',s.pol===1?2:.5);burst(x,y,tone(s.pol),10);break;
      case 'damage':hint(e.reason,1.75);beep(164,.4,.12,'triangle',.33);shake=10;burst(x,y,'#ff5760',32);break;
      case 'heal':hint('三次完美穿环，护盾恢复一格');break;
      case 'pulse':hint('脉冲护盾 · 得分翻倍',1.35);beep(130,.62,.08,'triangle',6);break;
      case 'ready':hint('能量已满，按 E 或点「脉冲」',1.55);break;
    }
  }
  s.events.length=0;
}
function update(dt){
  const s=craft.state;
  craft.tick(dt,keys.size>0);
  if(!footprints.length||s.x-footprints[footprints.length-1].x>2)footprints.push({x:s.x,y:s.y,p:s.pol});
  if(footprints.length>65)footprints.shift();
  for(const a of sparks){a.life-=dt;a.x+=dt*a.dx;a.y+=dt*a.dy;}
  sparks=sparks.filter(a=>a.life>0);
  for(const o of nums){o.life-=dt;o.y-=dt*46;}
  nums=nums.filter(o=>o.life>0);
  shake=Math.max(0,shake-dt*35);uiTimer-=dt;
  if(uiTimer<0&&$('hint').textContent)hint('',0);
  events();offset+=dt*s.speed*px;
  if(s.finished)finish();
}
function frame(now){
  const dt=last?Math.min(.083,(now-last)/1000):.016;last=now;
  if(!document.hidden){
    if(mode!=='play'&&frame.painted===skyKey&&((prefs.reduced||mode!=='home')&&frame.mode===mode||now-(frame.time||0)<30)){
      requestAnimationFrame(frame);return;
    }
    frame.painted=skyKey;frame.mode=mode;frame.time=now;
    clock+=mode==='home'?Math.min(.15,(now-(frame.prev||now))/1000):dt;
    frame.prev=now;
    if(mode==='play'){
      acc+=dt;
      while(mode==='play'&&acc>=1/120){update(1/120);acc-=1/120;}
      sync();
    }else if(mode==='home'&&!prefs.reduced)offset+=Math.max(dt,.03)*18;
    c.save();bg(c,offset,prefs.reduced?0:clock);
    if(mode==='home')splash(prefs.reduced?0:clock);
    else course(craft.state.clock);
    c.restore();
  }
  requestAnimationFrame(frame);
}
const button=(what,txt,main=false)=>'<button data-action="'+what+'"'+(main?' class="main"':'')+'>'+txt+'</button>';
function modal(kind,title,body){
  dialog=kind;
  sheet.dataset.kind=kind;
  content.innerHTML='<h2 id="sheet-title">'+title+'</h2><div class="sheet-body">'+body+'</div>';
  const footer=content.querySelector('.sheet-body > button.main') || (kind==='finish'&&content.querySelector('.pair'));
  if(footer){
    const bar=document.createElement('div');
    bar.className='sheet-actions';
    bar.append(footer);
    content.append(bar);
  }
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
  if(kind!=='settings')content.querySelector('button.main')?.focus();
}
function intro(){
  $('sector').textContent='航线 '+String(prefs.stage+1).padStart(2,'0')+'　/　'+Drift.stages[prefs.stage][0];
  $('record').textContent=prefs.best.toLocaleString('zh-CN');
  document.querySelector('[data-action="sound"] use').setAttribute('href',prefs.sound?'#i-speaker':'#i-mute');
  $('go').textContent=prefs.stage?'继续飞行':'开始飞行';
}
function home(){
  mode='home';keys.clear();craft=null;sheet.close();dialog='';
  document.body.classList.remove('inflight');$('home').hidden=false;$('hud').hidden=true;intro();resize();
}
function play(stage=prefs.stage){
  audio();beep(261,.3,.055,'triangle',2);
  if(stage!==7&&prefs.stage!==stage){prefs.stage=stage;persist();resize();}
  craft=Drift.run(stage,prefs.assist,stage===7?Math.floor(Date.now()/86400000):0);
  acc=0;last=0;shake=0;keys.clear();footprints=[];nums=[];sparks=[];
  sheet.close();dialog='';mode='play';
  document.body.classList.add('inflight');$('home').hidden=true;$('hud').hidden=false;
  hint(stage===0?'按住屏幕或空格上升 · 松开下滑':Drift.stages[stage][1],3.2);
  sync();
}
function finish(){
  mode='finish';keys.clear();
  const s=craft.state,win=s.finished==='won',record=prefs.records[s.index]||{};
  const best=s.score>(record.score||0);
  prefs.best=Math.max(prefs.best,Math.floor(s.x));
  prefs.records[s.index]={won:win||record.won,score:Math.max(record.score||0,s.score),perfect:Math.max(record.perfect||0,s.perfect)};
  persist();
  const label=win?'抵达星港':s.infinite?'无尽航行结束':s.finished==='short'?'穿环数不足':'护盾耗尽';
  const tip=win?'收集了 '+s.collected+' 枚光点，完美穿环 '+s.perfect+' 次。':s.index===0?'短按多次微调高度。通过至少三座磁环即可过关。':'磁环左上方有极性标记。提前换极，让磁力带你靠近环心。';
  beep(win?392:220,.57,.075,'triangle',win?2:.48);
  modal('finish',label,'<div class="results"><span><small>得分</small><strong>'+s.score+'</strong></span><span><small>距离</small><strong>'+Math.floor(s.x)+' 米</strong></span><span><small>最大连击</small><strong>'+s.top+'</strong></span></div><p>'+(best?'<b>航线新纪录</b>　':'')+tip+'</p>'+
    (win?button('next',s.index===6?'挑战无尽航线':'下一条航线',true):'')+'<div class="pair">'+button('home','回到首页')+button('again','再试一次',!win)+'</div>');
}
function pause(){
  if(mode!=='play'&&mode!=='paused')return;
  mode='paused';keys.clear();
  modal('pause','已暂停','<p>'+craft.state.name+'　·　'+Math.floor(craft.state.x)+' 米</p>'+button('resume','继续飞行',true)+
    '<div class="pair">'+button('guide','飞行指南')+button('settings','设置')+'</div><div class="pair">'+button('again','重新开始')+button('home','回到首页')+'</div>');
}
function resume(){if(mode==='paused'){mode='play';last=0;sheet.close();dialog='';}}
function close(){
  if(dialog==='finish')return home();
  if(dialog==='pause')return resume();
  if(mode==='paused')return pause();
  sheet.close();dialog='';
}
function routes(){
  modal('routes','选择航线','<div class="routes">'+Drift.stages.map(([name],i)=>{
    const record=prefs.records[i];
    return button('route'+i,'<b>'+(i===7?'∞':('0'+(i+1)))+'</b>'+name+'<span>'+(record?.won?'✓ ':'')+(record?.score?record.score+' 分':i===7?'每日航迹':'试飞')+'</span>');
  }).join('')+'</div>');
}
function settings(){
  function select(id,title,choices){
    return '<label>'+title+'<select data-pref="'+id+'">'+choices.map(([v,n])=>'<option '+(v===prefs[id]?'selected ':'')+'value="'+v+'">'+n+'</option>').join('')+'</select></label>';
  }
  const check=(k,v)=>'<label>'+v+'<input type="checkbox" data-pref="'+k+'" '+(prefs[k]?'checked':'')+'></label>';
  modal('settings','设置',select('theme','外观',[['auto','跟随系统'],['dark','夜间'],['light','日间']])+select('font','字号',[['14','小'],['16','标准'],['18','大']])+
    select('width','默认窗口大小',[['small','紧凑'],['regular','标准'],['wide','宽屏']])+check('sound','飞行音效')+check('reduced','减少动态效果')+check('assist','辅助飞行（下次起飞生效）')+
    '<p class="release-info">版本号 1.0.2　 更新日期 <time datetime="2026-12-26">2026-12-26</time></p>'+
    '<button type="button" data-eth-update="FieldDrift" data-installed="1.0.2" style="display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;line-height:1.4;width:100%;box-sizing:border-box;background:rgba(102,128,224,.15);color:inherit;padding:9px 14px;margin:10px auto;border:1px solid rgba(106,140,215,.5);border-radius:12px;font:inherit;cursor:pointer">检查更新</button><a href="https://etherealnymph.github.io/web-projects/index.html" target="_blank" rel="noopener noreferrer">作者 Etherealnymph ↗</a>'+button('close','完成',true));
}
function guide(){
  modal('guide','飞行指南','<p><b>01　保持高度</b><br>按住屏幕或空格上升，松开下滑。短按可以微调。每条航线需要穿过至少六成的磁环。</p>'+
    '<p><b>02　对准磁环</b><br>按 Shift、鼠标右键或点「换极」，使机翼与下一座磁环的颜色和正负号一致。飞船与光轨同步时，导航会帮你校正高度。</p>'+
    '<p><b>03　利用脉冲</b><br>拾取光点、穿环充能。能量满后按 E 或点「脉冲」，获得短暂护盾和双倍得分。三次完美穿环可恢复一格护盾。</p>'+
    '<p>按 Esc 暂停。可在设置中开启辅助飞行。</p>'+button('close','知道了',true));
}
const actions={
  play:()=>play(),again:()=>play(craft.state.index),next:()=>play(craft.state.index+1),endless:()=>play(7),
  guide,home,resume,pause,settings,routes,close,
  switch:()=>{if(mode==='play'&&craft.state.index!==0)craft.flip();},
  rush:()=>{if(mode==='play')craft.pulse();},
  sound:()=>{prefs.sound=!prefs.sound;audio();beep(520);intro();persist();},
  full:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$('story').textContent='此窗口不支持全屏。可在系统浏览器打开。';}}
};
document.addEventListener('click',e=>{
  const action=e.target.closest('[data-action]')?.dataset.action;if(!action)return;
  if(/^route\d$/.test(action))play(+action.slice(-1));else actions[action]?.();
});
content.addEventListener('change',e=>{
  const k=e.target.dataset.pref;if(!k)return;
  prefs[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;
  persist();style();intro();resize();if(k==='sound'&&prefs.sound){audio();beep(526);}
});
sheet.addEventListener('cancel',e=>{e.preventDefault();close();});
const clear=()=>{keys.clear();if(mode==='play')pause();};
addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||sheet.open)return;
  if(mode==='home'&&['Space','Enter'].includes(e.code)&&!e.target.closest('button,a')&&!e.repeat){e.preventDefault();play();return;}
  if(mode!=='play')return;
  if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();keys.add(e.code);return;}
  if(e.repeat)return;
  if(['ShiftLeft','ShiftRight','KeyX'].includes(e.code))actions.switch();
  if(e.code==='KeyE')actions.rush();
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();}
});
addEventListener('keyup',e=>keys.delete(e.code));
for(const el of [world,$('lift')]){
  el.addEventListener('pointerdown',e=>{
    if(mode!=='play')return;
    e.preventDefault();
    if(e.button===2){actions.switch();return;}
    if(e.button!==0)return;
    el.setPointerCapture(e.pointerId);keys.add(e.pointerId);
  });
  for(const ev of ['pointercancel','pointerup','lostpointercapture'])el.addEventListener(ev,e=>keys.delete(e.pointerId));
}
world.addEventListener('contextmenu',e=>e.preventDefault());
let resizeHandle;
addEventListener('resize',()=>{clearTimeout(resizeHandle);resizeHandle=setTimeout(resize,120);});
media.addEventListener('change',resize);
if(!document.fullscreenEnabled)document.querySelector('[data-action=full]').hidden=true;
home();requestAnimationFrame(frame);
})();
