'use strict';
(() => {
const limit=(x,min,max)=>Math.min(max,Math.max(min,x));
const schemas={
 mistport:{name:'雾港行动',en:'MISTPORT',genre:'战术搜撤',accent:'#ffb04e',song:'quay',
 text:'回收密钥，守住信标。安全返航，或携带装备深入下一个港区。',
 help:'左摇杆或 WASD 移动。按住右摇杆自动瞄准，拖动可指定射击方向。鼠标按住开火。靠近发光货箱后搜索，搜到两枚密钥后到绿色信标区启动撤离，守住阵地。翻滚可短暂无敌，换弹时注意掩体。点击右上角地图可放大，点选目的地可规划路线，再点标记取消。脉冲可扫描并瘫痪守卫。撤离后可以结算或继续深入，最后一个港区要击倒督卫。'},
 frostblade:{name:'烬雪行',en:'FROSTBLADE',genre:'动作冒险',accent:'#a7ebff',song:'surge',
 text:'穿过五重山门，在刀锋落下的一瞬反击，夺回雪山的长明灯。',
 help:'左右移动，连按或长按斩击打出三段剑招。敌人蓄力后闪红，命中前格挡可弹反。蓝色提示消失前再按一次斩击，发动回风斩贯穿敌人。闪身能穿过敌人，跳跃可躲避地波并接空中斩。剑意达到 60 后释放大招。过关可自选心法，叠加招式效果。'},
 cloudbanner:{name:'云海战旗',en:'CLOUDBANNER',genre:'即时策略',accent:'#ffe29a',song:'pennant',
 text:'指挥空岛军团，争夺风井，攻破对方的浮空堡垒。',
 help:'选手牌，再点三条航线之一出兵，或拖牌到航线上。法术对准目标施放。占领中立风井会加快水晶恢复。未选牌时，拖动蓝方部队到相邻航线，消耗 2 水晶调兵，冷却 8 秒。键盘可用 Z、X 调动当前航线靠近风井的部队。积满号令可发动全军突进。守住自己的城堡，逐关征服三座浮岛。'}
};
const R={schemas,limit,modules:{},tau:Math.PI*2,
 rng:s=>{s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296},
 seeded(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)},
 clock:t=>Math.floor(Math.max(0,t)/60)+':'+String(Math.floor(Math.max(0,t))%60).padStart(2,'0'),
 color(c,t){return c+Math.floor(limit(t,0,1)*255).toString(16).padStart(2,'0')},
 rect(c,x,y,w,h,r,color){
    r=Math.max(0,Math.min(r,w/2,h/2));c.fillStyle=color;c.beginPath();
    c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.fill();
 },
 oval(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),0,0,this.tau);c.fillStyle=color;c.fill()},
 poly(c,pts,color){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=color;c.fill()},
 txt(c,t,x,y,sz,col='#fff',align='center',weight=700){c.fillStyle=col;c.font=weight+' '+sz+'px "Segoe UI","Microsoft YaHei",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y)},
 grad(c,y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g},
 glow(c,x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)},
 read(key,def){try{return JSON.parse(localStorage.getItem(key))||def}catch{return def}},
 write(key,ob){try{localStorage.setItem(key,JSON.stringify(ob));return true}catch{return false}},
};
window.Frontiers=R;
const icons={
 shoot:'<circle cx="12" cy="12" r="8"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/>',
 dash:'<path d="m4 4 8 8-8 8m9-16 8 8-8 8"/>',
 blade:'<path d="m6 14 11-11 5-1-1 5L10 18m-7-6 9 9m-4-5-6 6"/>',
 box:'<path d="M2 7 12 2l10 5v11l-10 5-10-5zM2 7l10 5 10-5m-10 5v11M7 4.5l10 5v4"/>',
 reload:'<path d="M21 11a9 9 0 1 0-2 7M21 4v7h-7"/>',
 aid:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
 guard:'<path d="M12 2 3 5v6q0 7 9 11 9-4 9-11V5zM7 11l4 4 6-7"/>',
 power:'<path d="M13 2 3 14h8l-1 8 11-13h-9z"/>',
 jump:'<path d="M4 12l8-8 8 8M12 5v16M4 20h16"/>',
 map:'<path d="m2 5 7-3 7 3 6-3v17l-6 3-7-3-7 3zM9 2v17M16 5v17"/>',
 flag:'<path d="M5 22V3c5-5 9 5 16 0v11c-7 5-11-5-16 0"/>',
};
R.icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>';
// A challenge is a scenario, not a network connection. Only a six-digit
// seed, game ID and optional score travel between installations.
const codeOK=code=>typeof code==='string'&&/^[0-9]{6}$/.test(code);
const todayCode=()=>new Date(Date.now()+28800000).toISOString().slice(2,10).replace(/-/g,'');
const cardFor=(m,code)=>Array.isArray(m.duels)?m.duels.find(a=>a?.code===code):null;
const points=n=>Number.isSafeInteger(n)&&n>=0&&n<=99999999?n:0;
const challengeURL=(id,code,goal)=>'https://etherealnymph.github.io/web-games/'+id+'/index.html?duel='+code+(goal?'&goal='+goal:'');
function fromInvite(id,url){
  try{
    const u=new URL(url),code=u.searchParams.get('duel');
    if(!codeOK(code)||u.origin!=='https://etherealnymph.github.io'||u.pathname!=='/web-games/'+id+'/index.html')return null;
    return {code,goal:points(Number(u.searchParams.get('goal')))};
  }catch{return null}
}
R.duelPlan=(id,code)=>{
  if(!codeOK(code)||!Object.prototype.hasOwnProperty.call(schemas,id))return null;
  const salt={mistport:131,frostblade:197,cloudbanner:281}[id];
  const roll=R.seeded(Math.imul(+code+salt,2654435761));
  return {code,trial:1+Math.floor(roll()*3),pick:Math.floor(roll()*3),seed:(roll()*4294967296)>>>0};
};
function rememberDuel(m,s,score,win){
  if(!codeOK(s.duel?.code))return '';
  const code=s.duel.code,old=cardFor(m,code),best=points(old?.best),goal=points(s.duel.goal);
  const row={code,best:Math.max(score,best),won:!!(old?.won||win)};
  m.duels=[row,...(Array.isArray(m.duels)?m.duels:[]).filter(a=>codeOK(a?.code)&&a.code!==code)].slice(0,12);
  const gap=score-goal;
  const outcome=goal?(gap===0?'追平目标':gap>0?'超出目标 '+gap+' 分':'距目标还差 '+(-gap)+' 分'):'';
  return '同局码 '+code+' · '+(score>best&&old?'刷新本机纪录！':'本机最佳 '+row.best+' 分。')+(outcome?outcome+'。':'');
}
function duelMenu(g,selected=todayCode(),goal=0){
  g.showingBook=false;g.replacing=false;
  const m=g.meta,latest=m.duels?.[0]?.code,today=todayCode();
  const code=codeOK(selected)?selected:today;
  g.preview={code,goal:points(goal)};
  g.sheet.innerHTML='<section class="ft-decision ft-duel"><div class="ft-kicker">'+g.m.en+'　/　同局挑战</div>'+
    '<h2>和朋友比一局</h2><p>把这六位数告诉朋友。双方用相同装备和规则开局，比最终得分。</p>'+
    '<div class="ft-code"><input aria-label="六位同局码" maxlength="6" inputmode="numeric" autocomplete="off" spellcheck="false" data-code value="'+code+'">'+
    '<button data-today>今日</button><button data-shuffle>换码</button>'+
    (codeOK(latest)&&latest!==today?'<button data-recent>上局</button>':'')+'</div>'+
    '<div class="ft-scenario"><strong></strong><span></span><small></small></div>'+
    '<button data-invite>复制挑战链接</button><span role="status" data-hint></span>'+
    '<input aria-label="挑战链接" data-url readonly hidden>'+
    '<div class="ft-go"><button data-rack>返回备战</button><button class="ft-main" data-join>开始挑战</button></div></section>';
  const input=g.sheet.querySelector('[data-code]');
  input.onfocus=()=>input.select();
  input.oninput=()=>{g.preview.goal=0;input.value=input.value.replace(/\D/g,'');previewDuel(g)};
  input.onkeydown=e=>{if(e.key==='Enter'&&codeOK(input.value)){e.preventDefault();input.blur();g.sheet.querySelector('[data-join]').click()}};
  input.onpaste=e=>{
    const raw=e.clipboardData?.getData('text/plain')?.trim();
    if(!raw)return;
    e.preventDefault();
    const parsed=codeOK(raw)?{code:raw,goal:0}:fromInvite(g.id,raw);
    if(parsed){
      g.preview=parsed;input.value=parsed.code;previewDuel(g);input.blur();
    }else g.sheet.querySelector('[data-hint]').textContent='请粘贴本游戏的链接或六位数字。';
  };
  previewDuel(g);g.sheet.scrollTop=0;
}
function previewDuel(g){
  const find=q=>g.sheet.querySelector(q),d=g.preview;
  d.code=find('[data-code]').value;
  const plan=R.duelPlan(g.id,d.code);
  find('[data-hint]').textContent='';
  find('[data-url]').hidden=true;
  find('[data-invite]').disabled=find('[data-join]').disabled=!plan;
  const [heading,details,record]=find('.ft-scenario').children;
  if(!plan){heading.textContent='请输入六位数字';details.textContent=record.textContent='';return}
  const best=cardFor(g.meta,d.code);
  const [name,note]=g.game.trials[plan.trial-1];
  heading.textContent=name+'　·　'+g.game.kits[plan.pick][0];
  details.textContent=note;
  record.textContent=(d.code===todayCode()?'今日 · ':'')+'标准难度 · '+(best?'最佳 '+points(best.best)+' 分'+(best.won?' ✓':''):'尚未挑战')+(d.goal?' · 目标 '+d.goal+' 分':'');
  const target=points(best?.best);
  find('[data-invite]').textContent=target?'复制战绩链接':'复制挑战链接';
  find('[data-url]').value=challengeURL(g.id,d.code,target||d.goal);
}
async function copyInvite(g){
  const box=g.sheet.querySelector('[data-url]'),hint=g.sheet.querySelector('[data-hint]'),text=box.value;
  let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}catch{}
  if(!box.isConnected||box.value!==text)return;
  if(!ok){
    box.hidden=false;box.select();box.setSelectionRange(0,text.length);
    try{ok=document.execCommand('copy')}catch{}
    if(ok){box.blur();box.hidden=true}
  }
  hint.textContent=ok?'已复制，可发给朋友。':'长按链接即可手动复制。';
}
class Match{
 constructor(api,id,base){
   this.api=api;this.id=id;this.base=base;this.m=schemas[id];this.game=R.modules[id];this.ui={};this.fx=[];this.s=null;
   const key=this.key='frontiers.stats.'+id;
   this.meta=Object.assign({runs:0,wins:0,xp:0,high:0,pick:0,mode:0},R.read(key,{}));
   this.mix=new FrontierMix(base+'frontiers/',api.effects(),api.music());
   this.touch=matchMedia('(pointer:coarse)').matches;
   this.reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
   this.held={};this.pressed={};this.pointers={};this.cursor={x:0,y:0};
   this.padX=this.padY=this.aimX=this.aimY=0;this.saveIn=this.acc=this.wallTime=this.shake=0;
   this.root=api.root;
   this.root.innerHTML='<div class="ft" data-title="'+id+'"><canvas class="ft-world"></canvas><canvas class="ft-plane"></canvas><div class="ft-hud"></div><div class="ft-input"></div><div class="ft-notice" role="status"></div><div class="ft-sheet" hidden></div></div>';
   const el=this.el=this.root.firstChild;
   el.style.setProperty('--gold',this.m.accent);
   el.style.setProperty('--poster','url("'+new URL(base+id+'/keyart.webp',document.baseURI).href+'")');
   const [world,plane,hud,pad,note,sheet]=el.children;
   Object.assign(this,{world,plane,hud,pad,note,sheet,c:plane.getContext('2d')});
   this.resize();this.events();
   this.saved=api.restore(o=>o&&o.id===id&&o.rev===1&&o.s&&Number.isFinite(o.s.t)&&this.game.valid(o.s));
   this.menu();
   api.frame(dt=>this.frame(dt));
 }
 resize(){
   const w=this.el.clientWidth,h=this.el.clientHeight;
   if(!w||!h||this.w===w&&this.h===h)return;
   this.w=w;this.h=h;this.dpr=Math.min(window.devicePixelRatio||1,Math.max(1,Math.min(2,1500/Math.max(w,h))));
   this.plane.width=Math.round(w*this.dpr);this.plane.height=Math.round(h*this.dpr);
   this.c.setTransform(this.dpr,0,0,this.dpr,0,0);
   this.el.classList.toggle('ft-tall',h>w*1.1);this.el.classList.toggle('ft-low',h<425);
   this.el.classList.toggle('ft-touch',this.touch||w<770);
   if(this.s){this.game.size?.(this);if(this.s.choice)this.render()}
 }
 menu(){
   let m=this.meta,items=this.game.kits;
   this.showingBook=false;this.replacing=false;this.pendingTrial=0;this.preview=null;
   this.el.classList.add('ft-home');
   this.sheet.hidden=false;
   this.sheet.innerHTML='<div class="ft-intro"><div class="ft-entry"><div class="ft-kicker">'+this.m.en+'<span>　/　'+this.m.genre+'</span></div>'+
    '<button data-duel>同局挑战</button>'+
    '<button data-book>'+R.icon('guard')+'试炼 '+this.game.trials.filter((v,i)=>m.marks?.[i+1]>0).length+'/3</button></div>'+
    '<h1>'+this.m.name+'</h1><p>'+this.m.text+'</p>'+
    '<div class="ft-brief"><span>选择'+this.game.unit+'</span><small>熟练度 '+Math.min(9,1+Math.floor(m.xp/1500))+'　胜场 '+m.wins+'　最佳 '+m.high+'</small></div>'+
    '<div class="ft-kits">'+items.map((a,i)=>'<button data-kit="'+i+'">'+a[0]+'</button>').join('')+'</div>'+
    '<div class="ft-desc"></div><div class="ft-modes">'+['入门','标准','极限'].map((a,i)=>'<button data-hard="'+i+'">'+a+'</button>').join('')+'</div>'+
    '<div class="ft-go">'+(this.saved?'<button class="ft-main" data-play="load">继续上局</button>':'')+
    '<button class="'+(this.saved?'':'ft-main')+'" data-play="new">'+(this.saved?'新开一局':'开始行动　→')+'</button></div></div>';
   this.sheet.scrollTop=0;this.game.prepare?.(this);this.refresh();
 }
 refresh(){
   const m=this.meta;m.pick=limit(m.pick|0,0,this.game.kits.length-1);m.mode=limit(m.mode|0,0,2);
   for(const b of this.sheet.querySelectorAll('button[data-kit],button[data-hard]'))b.setAttribute('aria-pressed',b.dataset.kit!=null?+b.dataset.kit===m.pick:+b.dataset.hard===m.mode);
   this.sheet.querySelector('.ft-desc').textContent=this.game.kits[m.pick][1];
   R.write(this.key,m);
 }
 book(){
   this.showingBook=true;this.replacing=false;this.preview=null;
   const m=this.meta;
   this.sheet.innerHTML='<section class="ft-decision ft-trials"><div class="ft-kicker">'+this.m.en+'　/　试炼</div>'+
     '<h2>选择一项试炼</h2><p>标准难度　·　'+this.game.kits[m.pick][0]+'　·　通关记录最佳成绩</p>'+
     '<div class="ft-options">'+this.game.trials.map(([name,detail],i)=>{
       const best=m.marks?.[i+1]|0;
       return '<button data-trial="'+(i+1)+'"><small>'+(best?'已通过　'+best+' 分':'0'+(i+1))+'</small>'+
         '<strong>'+name+'</strong><span>'+detail+'</span></button>';
     }).join('')+'</div><div class="ft-go"><button data-rack>返回备战</button></div></section>';
   this.sheet.scrollTop=0;
 }
 invite(code,goal){
   if(!this.s&&codeOK(code))duelMenu(this,code,points(Number(goal)));
 }
 start(trial=0){
   if(this.saved){
     this.replacing=true;this.pendingTrial=trial;
     const s=this.saved.s;
     this.sheet.innerHTML='<section class="ft-decision"><div class="ft-kicker">本机存档</div><h2>要替换上局进度吗？</h2>'+
       '<p>上一次'+(s.trial?'试炼':'行动')+'已得 '+(s.score|0)+' 分。开始新局后，只会保留新局的进度。</p>'+
       '<div class="ft-go"><button data-abort>取消</button><button data-confirm class="ft-main">开始新局</button></div></section>';
     this.sheet.scrollTop=0;return;
   }
   this.begin(false,trial);
 }
 begin(load,trial=0){
   this.mix.start();
   this.clear();this.sheet.hidden=true;this.sheet.innerHTML='';this.el.classList.remove('ft-home');
   const plan=!load&&this.preview&&R.duelPlan(this.id,this.preview.code);
   if(load)this.s=this.saved.s;
   else if(plan){
     // Pass only the fixed preset. A player's custom deck stays untouched.
     this.s=this.game.newGame(plan.pick,1,plan.seed,undefined,undefined,{trial:plan.trial});
     this.s.duel={code:plan.code,goal:this.preview.goal||points(cardFor(this.meta,plan.code)?.best)};
   }else this.s=this.game.newGame(this.meta.pick,trial?1:this.meta.mode,Math.floor(Math.random()*4294967296),undefined,undefined,{...this.meta,trial});
   this.preview=null;
   this.showingBook=this.replacing=false;
   this.api.setElapsed?.(this.s.t);
   this.saved=null;this.game.mount(this);
   this.mix.track(this.game.cue?.(this.s)||this.m.song);
   this.game.size?.(this);this.updateScore();
   const race=this.s.duel;
   if(codeOK(race?.code))this.notify('同局码 '+race.code+(points(race.goal)?'　目标 '+race.goal+' 分':''),2.6);
   this.save();this.showChoice();this.render();
 }
 save(){
   if(!this.s||this.ended)return;
   this.api.checkpoint({rev:1,id:this.id,s:this.s});this.saveIn=3;
 }
 updateScore(){
   const score=this.s.score|0;
   if(this.score!==score){
     const goal=points(this.s.duel?.goal);
     if(goal&&this.score<=goal&&score>goal)this.notify('已超过目标 '+goal+' 分！');
     this.score=score;this.api.score(score);
   }
 }
 finish(win,detail){
   if(this.ended)return;
   this.ended=true;this.clear();this.updateScore();
   const m=this.meta;
   m.runs++;m.xp+=Math.max(20,this.score);m.high=Math.max(m.high,this.score);
   if(win)m.wins++;
   const trial=this.s.trial;
   if(trial&&this.game.trials[trial-1]){
     if(!m.marks)m.marks={};
     if(win)m.marks[trial]=Math.max(m.marks[trial]||0,this.score,1);
     detail='试炼「'+this.game.trials[trial-1][0]+'」'+(win?'通过。':'未完成。')+detail;
   }
   detail=rememberDuel(m,this.s,this.score,win)+detail;
   R.write(this.key,m);this.api.checkpoint(null);this.mix.suspend(true);
   this.api.end(win,detail);
 }
 showChoice(){
   const event=this.s.choice;
   this.sheet.hidden=!event;
   this.el.classList.toggle('ft-choosing',!!event);
   if(!event){this.sheet.replaceChildren();this.mix.duck(1);return}
   this.mix.duck(.38);this.clear();this.save();this.sheet.scrollTop=0;
   this.sheet.innerHTML='<section class="ft-decision"><div class="ft-kicker">'+event.tag+'</div><h2>'+event.title+'</h2>'+
    '<p>'+event.text+'</p><div class="ft-options">'+event.items.map((x,i)=>'<button data-take="'+i+'"><small>0'+(i+1)+'</small><strong>'+x[0]+'</strong><span>'+x[1]+'</span></button>').join('')+'</div></section>';
 }
 choose(i){
   if(!this.s?.choice?.items[i])return;
   const choice=this.s.choice;this.s.choice=null;
   this.game.take(this.s,i,choice,this);if(this.ended)return;
   this.updateScore();this.mix.play('loot');this.showChoice();this.save();this.render();
 }
 notify(text,ttl=2){this.note.textContent=text;this.note.classList.add('live');this.ttl=ttl}
 effect(x,y,color,count=10,speed=90,dur=.39){
   if(this.reduce)count=Math.min(count,3);
   for(let i=0;i<count&&this.fx.length<180;i++){
     const a=Math.random()*R.tau,r=speed*(.25+.75*Math.random()),life=dur*(.35+.65*Math.random());
     this.fx.push({x,y,vx:r*Math.cos(a),vy:r*Math.sin(a),color,life,max:life});
   }
 }
 text(x,y,label,color='#fff'){if(this.fx.length<210)this.fx.push({x,y,label,color,vx:0,vy:-40,life:.69,max:.69})}
 impact(n=4){if(!this.reduce)this.shake=Math.max(this.shake,n)}
 sfx(...a){this.mix.play(...a)}
 controls(actions){
   this.pad.innerHTML='<div class="ft-stick"><div class="ft-thumb"></div></div><div class="ft-buttons">'+
    actions.map(([id,label,icon,k],i)=>'<button class="ft-act ft-b'+i+'" data-press="'+id+'" aria-label="'+label+'">'+R.icon(icon)+'<span>'+label+'</span><kbd>'+k+'</kbd><b></b></button>').join('')+'</div>';
   this.stick=this.pad.firstElementChild;this.thumb=this.stick.firstChild;
   this.buttons={};for(const b of this.pad.querySelectorAll('[data-press]'))this.buttons[b.dataset.press]=b;
 }
 cooldown(id,n,label){
   const b=this.buttons[id],sec=n>.02?n>1?Math.ceil(n):n.toFixed(1):'';
   if(b.lastElementChild.textContent!==String(sec)){b.lastElementChild.textContent=sec;b.classList.toggle('ft-cool',!!sec)}
   if(label&&b.children[1].textContent!==label)b.children[1].textContent=label;
 }
 axis(){
   let x=this.padX+(this.held.right?1:0)-(this.held.left?1:0),y=this.padY+(this.held.down?1:0)-(this.held.up?1:0);
   let r=Math.max(1,Math.hypot(x,y));return [x/r,y/r];
 }
 clear(){
   this.held={};this.pressed={};this.pointers={};this.padX=this.padY=this.aimX=this.aimY=0;
   if(this.thumb)this.thumb.style.transform='';
   if(this.buttons)for(const b of Object.values(this.buttons))b.classList.remove('down');
   this.drag=null;this.game.clear?.(this);
 }
 hold(key,val){
   if(!key)return;
   if(val&&!this.held[key])this.pressed[key]=true;
   this.held[key]=val;
   this.buttons?.[key]?.classList.toggle('down',val);
 }
 pointer(e){const b=this.plane.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}
 move(e){
   const p=this.pointers[e.pointerId];
   const xy=this.pointer(e);if(e.pointerType==='mouse')this.cursor=xy;
   if(!p)return;
   if(p.type==='board'){this.game.pointer?.(this,xy,'move');return}
   if(p.type!=='stick'&&p.type!=='aim')return;
   let dx=e.clientX-p.x,dy=e.clientY-p.y;
   const d=Math.hypot(dx,dy),div=Math.max(p.radius,d);
   if(p.type==='stick'){
     this.padX=d>5?dx/div:0;this.padY=d>5?dy/div:0;
     this.thumb.style.transform='translate('+this.padX*p.radius+'px,'+this.padY*p.radius+'px)';
   }else{
     this.aimX=d>9?dx/d:0;this.aimY=d>9?dy/d:0;
   }
 }
 release(e){
   const p=this.pointers[e.pointerId];if(!p)return;
   delete this.pointers[e.pointerId];
   if(p.type==='board')this.game.pointer?.(this,this.pointer(e),e.type==='pointerup'?'up':'cancel');
   if(p.type==='stick'){this.padX=this.padY=0;this.thumb.style.transform=''}
   if(p.type==='aim')this.aimX=this.aimY=0;
   if(p.key)this.hold(p.key,false);
 }
 events(){
   const {api,el}=this;
   api.on(window,'resize',()=>this.resize());
   this.observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>this.resize()):null;
   this.observer?.observe(el);
   api.on(this.sheet,'click',e=>{
     const b=e.target.closest('button');if(!b)return;
     const a=b.dataset;
     if(a.kit!=null){this.meta.pick=+a.kit;this.refresh();this.game.pick?.(this)}
     if(a.hard!=null){this.meta.mode=+a.hard;this.refresh()}
     if(this.game.menuClick?.(this,a))return;
     if(a.duel!=null||a.today!=null)duelMenu(this);
     if(a.recent!=null)duelMenu(this,this.meta.duels?.[0]?.code);
     if(a.shuffle!=null)duelMenu(this,String(Math.floor(Math.random()*1e6)).padStart(6,'0'));
     if(a.invite!=null)copyInvite(this);
     if(a.join!=null&&codeOK(this.preview?.code))this.start();
     if(a.book!=null)this.book();
     if(a.rack!=null)this.menu();
     if(a.trial!=null)this.start(+a.trial);
     if(a.abort!=null)this.preview?duelMenu(this,this.preview.code,this.preview.goal):this.showingBook?this.book():this.menu();
     if(a.confirm!=null)this.begin(false,this.pendingTrial);
     if(a.play==='load')this.begin(true);else if(a.play==='new')this.start();
     if(a.take!=null)this.choose(+a.take);
   });
   api.on(el,'contextmenu',e=>e.preventDefault());
   api.on(el,'pointerdown',e=>{
     if(e.pointerType==='touch'&&!this.touch){this.touch=true;this.el.classList.add('ft-touch')}
     if(!this.s||this.s.choice||this.ended||e.button!==0)return;
     const ctl=e.target.closest('[data-press],.ft-stick');
     let p={type:'board'};
     if(ctl){
       const b=ctl.getBoundingClientRect(),key=ctl.dataset.press;
       p={type:!key?'stick':(key==='fire'?'aim':'act'),key,x:b.left+b.width/2,y:b.top+b.height/2,radius:b.width*.34};
       if(Object.values(this.pointers).some(q=>q.type===p.type&&q.key===key))return;
       this.hold(key,true);
     }else if(!this.game.pointer||Object.values(this.pointers).some(q=>q.type==='board'))return;
     e.preventDefault();this.mix.start();
     el.setPointerCapture(e.pointerId);this.pointers[e.pointerId]=p;
     if(p.type==='board')this.game.pointer(this,this.pointer(e),'down');
     this.move(e);
   });
   api.on(el,'pointermove',e=>this.move(e));
   for(const type of ['pointerup','pointercancel','lostpointercapture'])api.on(el,type,e=>this.release(e));
   const keymap=Object.assign({KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'},this.game.keys);
   api.on(window,'keydown',e=>{
     if(e.ctrlKey||e.metaKey||e.altKey||this.ended||e.target.closest?.('input,textarea,select'))return;
     if(!this.s){if(!this.editor&&!this.preview&&!this.showingBook&&!this.replacing&&!e.repeat&&e.code==='Enter'&&!e.target.closest?.('button')){e.preventDefault();this.begin(!!this.saved)}return}
     if(this.s.choice){if(!e.repeat&&/^[123]$/.test(e.key)){e.preventDefault();this.choose(+e.key-1)}return}
     const key=keymap[e.code];if(key){e.preventDefault();this.hold(key,true)}
   });
   api.on(window,'keyup',e=>this.hold(keymap[e.code],false));
   api.on(window,'blur',()=>this.clear());
   api.on(window,'pagehide',()=>this.save());
 }
 pause(on){this.clear();if(on)this.save();this.mix.suspend(on)}
 render(){
   if(!this.s||!this.w)return;
   const c=this.c;
   c.save();c.setTransform(this.dpr,0,0,this.dpr,0,0);
   c.clearRect(0,0,this.w,this.h);
   if(this.shake>.15)c.translate((Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake);
   this.game.draw(this);
   for(const f of this.fx){
     c.globalAlpha=Math.min(1,2*f.life/f.max);
     if(f.label!=null){c.shadowBlur=3;c.shadowColor='#050916';R.txt(c,f.label,f.x,f.y,15,f.color);c.shadowBlur=0}
     else{c.fillStyle=f.color;c.fillRect(f.x,f.y,2.5,2.5)}
   }
   c.restore();
 }
 frame(dt){
   if(this.ended||!this.s||this.s.choice)return;
   const s=this.s;
   this.acc+=Math.min(.10,dt);this.wallTime+=dt;
   for(;this.acc>=1/60;this.acc-=1/60){
     s.t+=1/60;
     this.game.step(s,this,1/60);this.pressed={};
     if(this.ended||s.choice){this.acc=0;break}
   }
   if(this.ended)return;
   this.shake*=Math.exp(-15*dt);
   if(this.ttl>0&&(this.ttl-=dt)<=0)this.note.classList.remove('live');
   if(this.fx.length)this.fx=this.fx.filter(f=>{f.x+=f.vx*dt;f.y+=f.vy*dt;return(f.life-=dt)>0});
   this.updateScore();this.render();
   if(s.choice)this.showChoice();
   else if((this.saveIn-=dt)<=0)this.save();
 }
 destroy(){this.save();this.observer?.disconnect();this.mix.dispose();this.game.unmount?.(this)}
}
R.Match=Match;
})();
