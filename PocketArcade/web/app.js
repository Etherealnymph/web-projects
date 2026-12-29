'use strict';
(() => {
const $=id=>document.getElementById(id);
const all=selector=>Array.from(document.querySelectorAll(selector));
const action=name=>document.querySelector('[data-action="'+name+'"]');
const title=Object.fromEntries(catalog);
const ids=Object.keys(title);
const classes=[ids,...[1,2,3].map(i=>catalog.filter(row=>row[2]===i).map(row=>row[0]))];
const voyages=Object.keys(Frontiers.schemas);
classes.push(voyages);
const artwork=id=>voyages.includes(id)?'extra/'+id+'/keyart.webp':'covers/'+id+'.svg';
const hasProgress=id=>{try{return !!localStorage.getItem('PocketArcade.resume.v1.'+id)}catch{return false}};
const tags=Object.fromEntries(catalog.map(row=>[row[0],row[3]]));
let tag='',scope='all';
const features=[
  ['mistport','搜回密钥，穿过集装箱区，在风暴前撤离。'],
  ['frostblade','五关雪夜剑试，弹反破势，叠加九种心法。'],
  ['cloudbanner','三路争夺风井，组建军团，攻破浮空王庭。'],
  ['gomoku','挑战三档电脑对手，或与朋友同屏对弈。'],
  ['phase','正负雷能相消。读懂根号与零，借助探针解开雷阵。'],
  ['stars','穿越星海，收集能量，击退 45 架敌机。'],
  ['gems','交换相邻宝石，打出连锁消除，点亮整座矿洞。'],
  ['spider','整理散落的黑桃，收齐从 K 到 A 的八组牌。'],
  ['mines','跟着数字找出地雷，让每一步都有把握。']
];
const storeName='PocketArcade.v1';
let data={webMode:'inside',theme:'auto',font:'normal',size:'standard',audio:true,music:.58,favorites:[],history:[],scores:{},wins:{},day:0,today:[]};
try{Object.assign(data,JSON.parse(localStorage.getItem(storeName)||'{}'));}catch{}
const desktop=!!window.chrome?.webview;
let tab='home',category=0,slide=0,session=null,dialog='',audio=null,toastTimer,savedY=0,lastFocus,shown=ids;
const media=matchMedia('(prefers-color-scheme:dark)');
const theme=()=>{
  const dark=window.androidIsDark??window.ArcadeStyle?.dark()??window.windowsIsDark??media.matches;
  const night=data.theme==='auto'?dark:data.theme==='dark';
  document.documentElement.dataset.theme=night?'dark':'light';
  document.documentElement.style.fontSize=({small:14,normal:16,large:18}[data.font]||16)+'px';
  document.querySelector('meta[name="theme-color"]').content=night?'#121422':'#f5f6fb';
  document.documentElement.dataset.size=data.size;
  document.documentElement.style.colorScheme=night?'dark':'light';
  onlineLibrary.setMode(data.webMode);
  if(desktop)window.chrome.webview.postMessage('preferences|'+data.size+'|'+(night?'dark':'light')+'|'+data.theme);
  window.ArcadeStyle?.applyMode(data.theme);
};
media.addEventListener('change',theme);
window.addEventListener('arcadeAppearance',theme);
function toast(txt){
  clearTimeout(toastTimer);$('toast').textContent=txt;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,1450);
}
function save(){
  try{localStorage.setItem(storeName,JSON.stringify(data));}
  catch{toast('无法保存到本机，请检查可用空间');}
}
// Allocate the audio graph when the lobby is idle. Keep the device suspended until a gesture.
function prepareSound(){
  if(!data.audio||audio||document.hidden)return;
  try{
    audio=new AudioContext();
    if(audio.state==='running')audio.suspend().catch(()=>{});
  }catch{}
}
if('requestIdleCallback' in window)window.requestIdleCallback(prepareSound);
function sound(key){
  if(!data.audio)return;
  try{
    if(!audio)audio=new AudioContext();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    const osc=audio.createOscillator(),vol=audio.createGain(),now=audio.currentTime;
    const freq=typeof key==='number'?key:({tap:463,pop:690,good:840,bad:170}[key]||520);
    const duration=typeof key==='number'?.26:(key==='tap'?.06:.13);
    osc.type=key==='bad'?'triangle':'sine';
    osc.frequency.setValueAtTime(freq,now);
    if(typeof key!=='number')osc.frequency.exponentialRampToValueAtTime(freq*(key==='bad'?.46:1.32),now+duration);
    vol.gain.setValueAtTime(.0001,now);vol.gain.exponentialRampToValueAtTime(.055,now+.005);
    vol.gain.exponentialRampToValueAtTime(.0001,now+duration);
    osc.connect(vol);vol.connect(audio.destination);osc.start(now);osc.stop(now+duration+.01);
  }catch{}
}
function drawAudio(){
  for(const btn of all('[data-action="audio"]')){
    btn.innerHTML=icon(data.audio?'audio':'mute');btn.title=data.audio?'关闭音效':'开启音效';
  btn.setAttribute('aria-label',btn.title);
  }
}
function favoriteButton(btn,id){
  const liked=data.favorites.includes(id);
  btn.classList.toggle('liked',liked);
  btn.innerHTML=icon('heart');
  btn.title=(liked?'取消收藏':'收藏')+title[id];
  btn.setAttribute('aria-label',btn.title);
  btn.setAttribute('aria-pressed',liked);
}
function favorite(id){
  const added=!data.favorites.includes(id);
  data.favorites=added?[id,...data.favorites]:data.favorites.filter(x=>x!==id);
  save();sound('tap');
  if(session)favoriteButton(action('favorite'),id);
  else if(tab==='favorites')list();
  else favoriteButton(document.querySelector('[data-save="'+id+'"]'),id);
  toast(added?'已收藏「'+title[id]+'」':'已取消收藏');
}
function feature(n){
  slide=(n+features.length)%features.length;
  const [id,msg]=features[slide];
  const premium=voyages.includes(id);
  $('banner').toggleAttribute('data-voyage',premium);
  $('scene').src=premium?artwork(id):'covers/hero-'+id+'.svg';
  $('banner').querySelector('.tag').innerHTML=icon('star')+(premium?'远征系列　·　'+tags[id]:'精选推荐');
  $('feature-title').textContent=title[id];
  $('tagline').textContent=msg;
  $('play').onclick=()=>openGame(id);
  $('indicators').innerHTML=features.map(([key],i)=>'<button aria-label="切换到'+title[key]+'" aria-current="'+(i===slide)+'" data-slide="'+i+'"></button>').join('');
}
let startX,startY;
$('banner').addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY;},{passive:true});
$('banner').addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;
  if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.3)feature(slide+(dx>0?-1:1));
},{passive:true});
function dayNumber(){
  const now=new Date();
  return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
}
function todaysGames(){
  const day=dayNumber();
  if(data.day!==day||data.challengeVersion!==2){data.challengeVersion=2;data.day=day;data.today=[];}
  // Preserve challenges already completed today across catalog updates.
  return classes.slice(1,4).map((group,i)=>data.today.find(id=>group.includes(id))||group[(day*[7,5,9][i]+i*3)%group.length]);
}
function daily(){
  const selected=todaysGames(), completed=data.today.length;
  const achieved=Object.keys(data.wins).length;
  modal('daily','每日挑战　'+completed+' / 3',
    '<p>'+(completed===3?'三项挑战全部完成！明天再见。':'每款通关一次，点亮今天的三座奖杯。')+'</p>'+
    '<div class="quests">'+selected.map((id,i)=>{
      const cleared=data.today.includes(id);
      return '<button data-game="'+id+'"><img src="'+artwork(id)+'" alt=""><b>'+title[id]+'</b><span>'+
        (cleared?'已通关':['益智','棋牌','街机'][i])+'</span>'+icon(cleared?'cup':'right')+'</button>';
    }).join('')+'</div>'+
    '<p class="quest-info">累计通关 '+achieved+' 款，已赢得 '+Object.values(data.wins).reduce((n,v)=>v+n,0)+' 局</p>');
}
function filters(){
  const pills=(items,pref,picked)=>items.map(([id,name])=>'<button data-'+pref+'="'+id+'" aria-pressed="'+(id===picked)+'">'+name+'</button>').join('');
  const items=Array.from(new Set(classes[category].map(id=>tags[id])));
  modal('filters','筛选游戏',
    '<h3>游玩状态</h3><div class="chips">'+pills([['all','不限'],['fresh','还没玩过'],['left','未通关'],['won','已通关']],'scope',scope)+'</div>'+
    '<h3>玩法</h3><div class="chips">'+pills([['','不限'],...items.map(n=>[n,n])],'tag',tag)+'</div>'+
    row('clearFilter','重置','applyFilter','查看游戏'));
}
// The default lazy-load distance can include dozens of complex SVGs on Android.
const shelfObserver=typeof IntersectionObserver==='function' ? new IntersectionObserver(items=>{
  for(const {target:img,isIntersecting} of items){
    if(!isIntersecting||!img.isConnected||!img.dataset.src)continue;
    img.src=img.dataset.src;delete img.dataset.src;shelfObserver.unobserve(img);
  }
},{rootMargin:'290px 0px'}):null;
function list(){
  shelfObserver?.disconnect();
  todaysGames();
  $('daily').classList.toggle('all-clear',data.today.length===3);
  const query=$('search').value.trim().toLowerCase();
  const online=tab==='online';
  $('online').hidden=!online;
  $('catalog').hidden=$('shelf').hidden=online;
  if(online){
    all('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
    $('results').hidden=$('banner').hidden=$('empty').hidden=true;
    onlineLibrary.draw(query);return;
  }
  const source=tab==='home'?ids:data[tab];
  const matched=source.filter(id=>title[id]&&(!query||title[id].includes(query)||id.includes(query)||tags[id].includes(query)||(id==='phase'&&['复扫雷','复数扫雷','双曲扫雷','complexweeper'].some(name=>name.includes(query)))));
  const available=matched.filter(id=>(!tag||tags[id]===tag)&&(scope==='all'||(scope==='fresh'&&!data.history.includes(id))||(scope==='left'&&!data.wins[id])||(scope==='won'&&data.wins[id])));
  const filtered=!!tag||scope!=='all';
  action('filters').classList.toggle('filtered',filtered);
  shown=available.filter(id=>classes[category].includes(id));
  $('banner').hidden=tab!=='home'||!!query||filtered;
  all('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
  all('[data-group]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.group===category));
  $('total').textContent=available.length;
  $('shelf').style.marginTop=$('banner').hidden?'0':'';
  $('results').hidden=(!query&&!filtered)||!shown.length;
  $('results').textContent=[tag,({fresh:'还没玩过',left:'未通关',won:'已通关'})[scope],'找到 '+shown.length+' 款游戏'].filter(Boolean).join('  ·  ');
  action('random').disabled=!shown.length;
  const firstRow=innerWidth<580?6:innerWidth<880?12:18;
  const html=shown.map((id,i)=>'<article class="card"><button class="card-open" data-game="'+id+'"><img '+(shelfObserver&&i>=firstRow?'data-src':'src')+'="'+artwork(id)+'" width="312" height="186" alt="" draggable="false" decoding="async">'+(data.wins[id]?'<span class="medal" title="通关 '+data.wins[id]+' 次">'+icon('cup')+'</span>':'')+'<span class="card-name">'+title[id]+'</span></button><button class="ib fav-icon" data-save="'+id+'"></button></article>').join('');
  $('catalog').innerHTML=html;
  for(const im of $('catalog').querySelectorAll('img[data-src]'))shelfObserver.observe(im);
  for(const id of voyages){
    const card=$('catalog').querySelector('[data-game="'+id+'"]')?.closest('.card');
    if(card){card.classList.add('expedition-card');card.dataset.genre=tags[id];card.toggleAttribute('data-resume',hasProgress(id))}
  }
  all('[data-save]').forEach(btn=>favoriteButton(btn,btn.dataset.save));
  $('empty').hidden=!!shown.length;
  if(!shown.length){
    const [head,info]=(query||filtered)?['没找到这款游戏','试试其他名称或分类。']:category?['这个分类里还没有游戏','切到全部看看吧。']:tab==='history'?['还没有游玩记录','玩过的游戏会出现在这里。']:['还没有收藏','点游戏名旁的爱心，就能在这里找到它。'];
    $('empty').querySelector('h2').textContent=head;
    $('empty').querySelector('p').textContent=info;
  }
}
function chooseTab(next){
  $('search').value='';$('top').classList.remove('searching');
  onlineLibrary.reset();tab=next;category=0;scope='all';tag='';list();window.scrollTo(0,0);
}
function search(){
  const box=$('top').classList;
  if(box.contains('searching')&&innerWidth<=1060){
    box.remove('searching');$('search').value='';list();
  }else{box.add('searching');$('search').focus();$('search').select();}
}
$('search').oninput=()=>{list();window.scrollTo(0,0);};
$('search').onkeydown=e=>{if(e.key==='Enter')$('search').blur();};
function formatTime(seconds){
  const pad=n=>String(Math.floor(n)).padStart(2,'0');
  return pad(seconds/60)+':'+pad(seconds%60);
}
function openGame(id){
  if(!games.has(id)){toast('未能加载游戏资源');return;}
  if(!session)savedY=window.scrollY;
  close(false);
  if(session){
    if(id===session.id)session.checkpoint(null);
    session.destroy();
  }
  $('top').hidden=$('lobby').hidden=true;$('room').hidden=false;
  $('toast').hidden=true;
  document.activeElement?.blur();window.scrollTo(0,0);
  data.history=[id,...data.history.filter(x=>x!==id)].slice(0,ids.length);save();
  document.title='PocketArcade · '+title[id];
  $('game-title').textContent=title[id];
  $('room').classList.toggle('expedition',voyages.includes(id));
  $('room-art').src=artwork(id);
  $('ftScore').textContent='0 分';
  favoriteButton(action('favorite'),id);
  $('score').textContent='0';$('best').textContent=data.scores[id]||0;
  $('time').textContent='00:00';$('hint').textContent='';
  sound('tap');
  let lastPulse=0;
  const scoreEl=$('score');
  session=new Session(id,$('board'),{
    score:n=>{
      if(n>+scoreEl.textContent&&performance.now()-lastPulse>300&&scoreEl.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
        lastPulse=performance.now();
        scoreEl.animate([{transform:'scale(1)'},{transform:'scale(1.16)',color:'var(--accent)'},{transform:'scale(1)'}],{duration:215});
      }
      scoreEl.textContent=n;
      $('ftScore').textContent=n+' 分';
    },
    hint:msg=>$('hint').textContent=msg,
    tick:n=>$('time').textContent=formatTime(n),
    effects:()=>data.audio,music:()=>data.music,
    end:result,sound,restart:()=>openGame(id)
  });
  session.run();
  if(session.restored&&!voyages.includes(id))toast('已恢复上次的进度');
}
function record(){
  if(!session||session.points<=(data.scores[session.id]||0))return false;
  data.scores[session.id]=session.points;
  $('best').textContent=session.points;save();return true;
}
function leave(){
  close(false);record();
  const previous=session.id;session.destroy();session=null;
  $('room').hidden=true;$('lobby').hidden=$('top').hidden=false;
  document.title='PocketArcade';
  if(tab!=='home'||scope!=='all')list();
  else {
    const fav=document.querySelector('[data-save="'+previous+'"]');
    if(fav)favoriteButton(fav,previous);
    if(data.wins[previous]||voyages.includes(previous))list();
  }
  window.scrollTo(0,savedY);
}
function modal(kind,name,html){
  if(!dialog){
    lastFocus=document.activeElement;
    if(session)session.pause();
  }
  dialog=kind;
  const panel=$('modal');
  panel.dataset.kind=kind;
  panel.innerHTML='<h2 id="modal-title">'+name+'</h2><button class="ib" title="关闭" aria-label="关闭" data-action="close">'+icon('close')+'</button><div class="modal-body">'+html+'</div>';
  const footer=panel.querySelector('.modal-body > .grow:last-child');
  if(footer)panel.append(footer);
  $('page').inert=true;
  $('overlay').hidden=false;
  $('modal').focus({preventScroll:true});
  document.body.style.overflow='hidden';
}
function close(resume=true){
  if(!dialog)return;
  $('overlay').hidden=true;$('page').inert=false;dialog='';
  document.body.style.overflow='';
  $('modal').replaceChildren();
  if(resume&&session)session.resume();
  if(resume&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
}
function row(a,b,c,d){
  return '<div class="grow">'+(a?'<button class="gbtn" data-action="'+a+'">'+b+'</button>':'')+'<button class="gbtn primary" data-action="'+c+'">'+d+'</button></div>';
}
function settings(){
  function opts(label,key,options){
    return '<div class="option-group"><h3>'+label+'</h3><div class="opt">'+options.map(([val,caption,ico])=>
      '<button data-pref="'+key+'" data-value="'+val+'" aria-pressed="'+(data[key]===val)+'">'+(ico?icon(ico):'')+caption+'</button>').join('')+'</div></div>';
  }
  modal('settings','设置',
    opts('外观','theme',[['light','日间','sun'],['dark','夜间','moon'],['auto','跟随系统','monitor']])+
    opts('字体大小','font',[['small','小'],['normal','标准'],['large','大']])+
    opts(desktop?'默认窗口大小（下次启动生效）':'默认窗口大小（内容宽度）','size',[['compact','紧凑'],['standard','标准'],['wide','宽大'],['max','铺满']])+
    '<label class="sound-option">远征背景音乐 <input aria-label="远征背景音乐" type="range" min="0" max="100" step="1" id="tuneMusic" value="'+Math.round(data.music*100)+'"><output>'+Math.round(data.music*100)+'%</output></label>'+
    opts('点击在线游戏封面时','webMode',[['inside','应用内打开','monitor'],['outside','默认浏览器','globe']])+
    '<div class="release-info"><span>版本号 3.0.0</span><span>更新日期 <time datetime="2026-12-29">2026-12-29</time></span></div>'+
    '<button type="button" data-eth-update="PocketArcade" data-installed="3.0.0" style="display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;line-height:1.4;width:100%;box-sizing:border-box;background:rgba(102,128,224,.15);color:inherit;padding:9px 14px;margin:10px auto;border:1px solid rgba(106,140,215,.5);border-radius:12px;font:inherit;cursor:pointer">检查更新</button><a class="author" href="https://etherealnymph.github.io/web-projects/index.html" target="_blank" rel="noopener noreferrer">作者 Etherealnymph ↗</a>'+
    row(null,null,'close','完成'));
}
function result(win,detail){
  const id=session.id;
  let badge='';
  if(win){
    if(todaysGames().includes(id)&&!data.today.includes(id)){
      data.today.push(id);badge='每日挑战 '+data.today.length+' / 3';
    }else if(!data.wins[id])badge='首次通关 · 获得奖杯';
    data.wins[id]=(data.wins[id]||0)+1;
    save();
  }
  const high=record();
  sound(win?'good':'bad');
  modal('end',win?'挑战成功！':'本局结束','<p id="summary"></p><p class="record">'+(high?'新纪录 · ':'')+session.points+' 分　'+formatTime(session.elapsed())+'</p>'+row('leave','返回列表','again',session.lifecycle?.duel?.()?'同局再战':'再来一局'));
  $('summary').textContent=detail||'';
  if(win){
    $('modal').querySelector('.modal-body').insertAdjacentHTML('afterbegin','<div class="victory">'+icon('cup')+'<b>'+badge+'</b></div>');
  }
}
function pause(){
  if(!session||dialog)return;
  if(session.done){modal('end','本局结束','<p>'+title[session.id]+' · '+session.points+' 分</p>'+row('leave','返回列表','again',session.lifecycle?.duel?.()?'同局再战':'再来一局'));return;}
  modal('pause','已暂停','<p>'+title[session.id]+' · '+session.points+' 分 · '+formatTime(session.elapsed())+'</p>'+row('leave','返回列表','close','继续游戏'));
}
function back(){
  if(onlineLibrary.exit())return true;
  if(dialog){close();return true;}
  if(session){
    if(session.done)leave();
    else modal('exit','返回游戏列表？','<p>'+(session.saved?'进度已保存在本机，下次打开可继续。':'本局进度将结束，最高分会保留在本机。')+'</p>'+row('leave','返回列表','close','继续游戏'));
    return true;
  }
  if($('search').value||$('top').classList.contains('searching')){
    $('top').classList.remove('searching');$('search').value='';$('search').blur();list();return true;
  }
  if(tab!=='home'||category||scope!=='all'||tag){chooseTab('home');return true;}
  return false;
}
const actions={
  filters,
  clearFilter:()=>{tag='';scope='all';close();list();window.scrollTo(0,0);},
  applyFilter:()=>{
    const chosen=$('modal').querySelector('[data-tag][aria-pressed=true]');
    tag=chosen.dataset.tag;
    scope=$('modal').querySelector('[data-scope][aria-pressed=true]').dataset.scope;
    close();list();window.scrollTo(0,0);
  },
  toTop:()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'}),
  home:()=>chooseTab('home'),search,settings,back,leave,pause,daily,
  next:()=>feature(slide+1),prev:()=>feature(slide-1),
  random:()=>{if(shown.length)openGame(shown[Math.floor(Math.random()*shown.length)]);},
  audio:()=>{
    data.audio=!data.audio;
    if(!data.audio&&audio)audio.suspend().catch(()=>{});
    session?.lifecycle?.mix();save();drawAudio();sound('pop');toast(data.audio?'音效已开启':'音效已关闭');
  },
  favorite:()=>favorite(session.id),
  again:()=>{
    const race=session.lifecycle?.duel?.();
    record();openGame(session.id);
    if(race)session.lifecycle.invite(race);
  },
  close:()=>close(),
  help:()=>{
    modal('help',title[session.id]+' · 玩法','<p id="rules"></p>'+row(null,null,'close','知道了'));
    $('rules').textContent=games.get(session.id).help;
  },
  restart:()=>session.done?openGame(session.id):modal('restart','重新开始？','<p>当前对局将结束。</p>'+row('close','继续游戏','again','重新开始'))
};
document.addEventListener('input',e=>{
  if(e.target.id!=='tuneMusic')return;
  data.music=e.target.valueAsNumber/100;
  e.target.nextElementSibling.textContent=e.target.value+'%';
  session?.lifecycle?.mix();save();
});
document.addEventListener('click',e=>{
  if(e.target===$('overlay'))return close();
  const btn=e.target.closest('button');
  if(!btn)return;
  const a=btn.dataset;
  if(a.action&&Object.prototype.hasOwnProperty.call(actions,a.action))actions[a.action]();
  else if(a.tab)chooseTab(a.tab);
  else if(a.save)favorite(a.save);
  else if(a.game)openGame(a.game);
  else if(a.group){
    const sticky=$('shelf').getBoundingClientRect().top<=1;
    category=+a.group;tag='';list();
    if(sticky)window.scrollTo(0,$('banner').hidden?0:$('banner').offsetTop+$('banner').offsetHeight+20);
  }
  else if(a.tag!==undefined||a.scope!==undefined){
    for(const item of btn.parentElement.children)item.setAttribute('aria-pressed',item===btn);
  }
  else if(a.slide)feature(+a.slide);
  else if(a.pref){
    data[a.pref]=a.value;theme();save();
    all('[data-pref="'+a.pref+'"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===a.value));
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();back();}
  if(onlineLibrary.playing)return;
  if(e.key==='/'&&!dialog&&!session&&e.target!==$('search')){e.preventDefault();search();}
  if(!dialog&&session&&e.key.toLowerCase()==='p')pause();
  if(dialog&&e.key==='Tab'){
    const buttons=all('#modal button:not(:disabled),#modal a[href]');
    const idx=buttons.indexOf(document.activeElement);
    e.preventDefault();
    buttons[(idx+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){record();pause();}});
window.addEventListener('pagehide',()=>{record();session?.remember();});
window.arcadePause=()=>{record();pause();};
window.arcadeBack=back;
window.addEventListener('scroll',()=>{action('toTop').hidden=!!session||scrollY<innerHeight;},{passive:true});
window.addEventListener('playVoyage',e=>{if(tab==='online'&&!session&&voyages.includes(e.detail))openGame(e.detail)});
theme();drawAudio();feature(0);list();
})();

