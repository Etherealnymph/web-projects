'use strict';
// The order also defines the native allowlist. The online view has no lobby bridge.
const onlineLibrary = (() => {
  const sections=['全部','本站','棋类','解谜','竞技','漫游','新增'];
  const entries=[
    ['围棋 · OGS','online-go.com/','棋类','在线对弈 · 观战','Go 黑白棋'],
    ['Wordle','www.nytimes.com/games/wordle/index.html','解谜','每日英文猜词','单词'],
    ['Chess.com','www.chess.com/play','棋类','国际象棋 · 快速匹配'],
    ['Lichess','lichess.org/','棋类','国际象棋 · 练习与对弈'],
    ['Krunker.io','krunker.io/','竞技','第一人称射击 · 推荐键鼠'],
    ['Rune Relay','web-projects/PocketArcade/web/extra/runes.html','解谜','移动符文，改写路径规则','Baba Is You 推箱子','runes'],
    ['Hexbloom','web-projects/PocketArcade/web/extra/hex.html','棋类','六角领地 · 季节与花潮','Slay 策略','hex'],
    ['Field Drift','web-education/field-drift','漫游','三维电磁场 · 自由探测','电磁场 E D B H 电磁波 洛伦兹力','field-drift/index'],
    ['Starbloom','web-games/starbloom','漫游','星球登陆 · 自由骑乘','Etherealnymph 鲸鱼 青龙 凤凰 嫦娥 跟随动物 自由操控 飞行 地球 城市 建设 攻城 月宫 存档 滑杆 悬停','starbloom/index'],
    ['Perilune','web-games/lunar-descent','竞技','近月点 · 驾驶登月舱'],
    ['Riftwing','web-games/riftwing','竞技','太空飞行射击'],
    ['Emberfall','web-games/emberfall','竞技','烽火山河 · 战场策略'],
    ['Island Command','web-games/island-command','竞技','群岛前线 · 岛屿争夺'],
    ['Tide Rush','web-games/tide-rush','竞技','逐潮 · 水上竞速'],
    ['Neon Rush','web-games/neon-rush-3d','竞技','霓虹疾驰 · 城市竞速'],
    ['Sea War','web-games/seawar','竞技','怒海争锋 · 舰队对决'],
    ['War Simulator','web-games/war-simulator','竞技','铁血战线 · 战争模拟'],
    ['Lucky Slots','web-games/lucky-slots','解谜','幸运老虎机 · 休闲模拟'],
    ['Mini World','web-games/mini-world','漫游','迷你世界 · 像素宇宙'],
    ['Luoshen','web-games/mini-world/luoshen.html','漫游','洛神 · 沙盒漫游'],
    ['Virworld','web-assets/virworld','漫游','澜港 · 自由探索'],
    ['Painted Worlds','web-assets/virworld/paintings.html','漫游','画卷之门 · 画中漫游'],
    ['Cat Playground','web-games/cat-playground','漫游','猫咪互动乐园'],
    ['Cellarium','web-games/cellarium','漫游','细胞世界'],
    ['Ecosystem','web-education/ecosystem-simulator','漫游','生态系统模拟'],
    ['Number Sense','web-education/number-sense-trainer','解谜','数感训练'],
    ['Vocabulary Quiz','web-education/vocabulary-quiz-180','解谜','词汇闯关'],
    ['Stock Simulator','web-projects/stock-trading-simulator/stock-trading-simulator.html','棋类','股票交易模拟 · 策略练习'],
    ['Tibo.dog','tibo.dog/','竞技','小狗生存战'],
    ['MK48.io','mk48.io/','竞技','多人海战'],
    ['Suroi 1v1','1v1.suroi.io/','竞技','俯视射击对决'],
    ['Kiomet','kiomet.com/','棋类','即时领地策略'],
    ['Yorg.io','yorg.io/','棋类','建造与塔防'],
    ['GTA Shenzhen','gtashenzhen.com/','漫游','深圳自由探索'],
    ['Shanghai','shanghai.kunkun1023.xyz/','漫游','漫游计划 · 上海陆家嘴'],
    ['Modu City','modu.city/','漫游','魔都漫游'],
    ['Baba Is You','hempuli.itch.io/baba','解谜','Hempuli · 官方下载页','规则解谜',null,true],
    ['Slay','www.windowsgames.co.uk/slay.html','棋类','Sean O’Connor · 官方下载页','六角领地策略',null,true],
    ['Breakwater','web-games/breakwater','竞技','潮汐战线 · 海陆协同','抢滩 战场 100v100'],
    ['SkyArc','web-games/skyarc','漫游','远空航线 · 驾机巡航','飞机 飞行 模拟'],
    ['Signal Journey','web-games/signal-journey','解谜','信号之旅 · 电路实验','信号完整性 波形'],
    ['SimQuest','web-games/simquest','漫游','主板巡检 · 深入芯片','PCB IC 走线 热成像 模拟 数字电路 SPICE','simquest/index'],
    ['RailVista','web-games/railvista','漫游','云岫列车 · 山海铁路','蒸汽 火车 隧道 铁路'],
    ['雾港行动','web-games/mistport','竞技','战术搜撤 · 搜索密钥与信标撤离','Mistport 风暴 射击 远征','mistport'],
    ['烬雪行','web-games/frostblade','竞技','五重山门 · 弹反与剑术心法','Frostblade 动作 武侠 远征','frostblade'],
    ['云海战旗','web-games/cloudbanner','棋类','即时卡组 · 三路空岛攻防','Cloudbanner 策略 卡牌 远征','cloudbanner'],
    ['SimQuest 实验室','web-games/simquest/lab.html','解谜','电路设计 · SPICE 实验','仿真 晶体管 芯片'],
    ['Field Drift 实验室','web-education/field-drift/lab.html','解谜','物理实验 · 矢量与波','物理 电磁场'],
    ['逻辑织机','web-education/logic-loom','解谜','从逻辑门搭建 LL-8 处理器','Logic Loom 数字电路 NAND'],
    ['环华科过山车','web-assets/hust-coaster','漫游','华中科技大学 · 校园飞行','HUST 武汉'],
    ['清水河之旅','web-assets/uestc-campus','漫游','电子科技大学 · 清水河校区','成电 成都 UESTC 过山车'],
    ['沙河之旅','web-assets/uestc-shahe','漫游','电子科技大学 · 沙河校区','成电 成都 UESTC 过山车'],
    ['珠海一中','web-assets/zhuhai-no1','漫游','校园巡游 · 空中航线','珠海市第一中学 过山车'],
    ['浙大紫金港','web-assets/zju-zijingang','漫游','浙江大学 · 紫金港校区','ZJU 杭州 过山车'],
    ['浙大玉泉','web-assets/zju-yuquan','漫游','浙江大学 · 玉泉校区','ZJU 杭州 过山车']
  ].map(([name,path,type,note,keys='',local,product])=>{
    const site=!path.split('/')[0].includes('.');
    const voyage=Object.prototype.hasOwnProperty.call(Frontiers.schemas,local);
    const fresh=voyage||path.startsWith('web-assets/')&&!path.includes('virworld')||path.endsWith('/lab.html')||path==='web-education/logic-loom';
    const file=site?(path.endsWith('.html')?path:path+'/index.html'):path;
    const preview=site&&/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)&&location.pathname.includes('/web-projects/');
    const src=preview?location.pathname.split('/web-projects/')[0]+'/'+file:null;
    return {name,type,note,local,site,product,voyage,fresh,src,search:[name,note,type,keys].join(' ').toLowerCase(),
      href:'https://'+(site?'etherealnymph.github.io/':'')+file};
  });
  let group=0,preferred='inside',last,sequence=0,active,timer,frame;
  const $=id=>document.getElementById(id);
  const root=$('online'),panel=$('extra'),room=$('netRoom'),host=$('netHost');
  const android=typeof window.ArcadeStyle?.online==='function';
  const native=android||!!window.chrome?.webview;
  const spatial=g=>g.local==='field-drift/index'||g.local==='simquest/index';
  function setMode(value){
    preferred=value==='outside'?'outside':'inside';
    root.dataset.mode=preferred;
    if($('netMode'))$('netMode').textContent='点击封面默认'+(preferred==='outside'?'用浏览器':'在应用内')+'打开，可在设置里更改。';
  }
  function draw(query){
    const list=entries.filter(g=>(!group||(group===1?g.site:group===6?g.fresh:g.type===sections[group]))&&g.search.includes(query));
    if(group===1)list.sort((a,b)=>Number(b.fresh)-Number(a.fresh));
    if(group===5)list.sort((a,b)=>Number(spatial(b))-Number(spatial(a)));
    root.innerHTML='<div class="net-heading"><div><h1>在线游戏</h1><p id="netMode"></p></div><b>'+list.length+' 项</b></div>'+
      '<div class="net-tabs">'+sections.map((s,i)=>'<button data-net="'+i+'" aria-pressed="'+(group===i)+'">'+s+'</button>').join('')+'</div>'+
      '<div class="net-grid">'+list.map((g,offset)=>{
        const i=entries.indexOf(g),url=new URL(g.href);
        const art=g.voyage?'extra/'+g.local+'/keyart.webp':'covers/web/'+i+'.svg';
        return '<article class="net-tile" data-id="'+i+'">'+
          '<a href="'+g.href+'" rel="noopener noreferrer" target="_blank"><img class="net-art" loading="'+(offset<12?'eager':'lazy')+'" decoding="async" alt="" src="'+art+'"><div><strong>'+g.name+'</strong><small>'+g.note+'</small><span>'+(g.voyage?'远征 · 可离线':spatial(g)?'本机版 · 2.0.0':g.product?'官方页面':g.site?'本站 · github.io':url.hostname)+'</span></div></a>'+
          '<div class="net-buttons"><button data-via="inside" aria-label="在应用内打开 '+g.name+'">'+icon('monitor')+'应用内</button>'+
          '<button data-via="outside" aria-label="用浏览器打开 '+g.name+'">'+icon('globe')+'浏览器</button>'+
          (g.local?'<button data-extra="'+g.local+'" aria-label="本机玩 '+g.name+'">'+icon('play')+'本机玩</button>':'')+'</div></article>';
      }).join('')+'</div>'+(!list.length?'<p class="net-none">未找到匹配的游戏，试试其他名称或分类。</p>':'');
    setMode(preferred);
  }
  function send(verb,ticket=active?.ticket,index=active?.id){
    const top=Math.round(host.getBoundingClientRect().top/Math.max(1,innerHeight)*10000);
    if(android)window.ArcadeStyle.online(verb,ticket,index,top);
    else window.chrome.webview.postMessage(['online',verb,ticket,index,top].join('|'));
  }
  function outside(i){
    const entry=entries[i];
    if(!entry)return;
    if(native)send('outside',active?.ticket||0,i);
    else window.open(entry.src||entry.href,'_blank','noopener,noreferrer');
  }
  function lock(element,button){
    last=element;document.body.style.overflow='hidden';$('page').inert=true;
    button.focus({preventScroll:true});
  }
  function state(ticket,code,domain='',canBack=false){
    if(!active||active.ticket!==ticket)return;
    const error=['failed','blocked','lost'].includes(code);
    clearTimeout(timer);
    $('netRoom').dataset.status=code;
    $('netPrevious').disabled=!canBack;
    $('netDomain').textContent=domain||new URL(entries[active.id].href).hostname;
    $('netDomain').title=$('netDomain').textContent;
    $('netProblem').hidden=!error;
    $('netMessage').textContent=code==='blocked'?'此网站需要使用浏览器继续。':code==='lost'?'网页进程已停止，可以重新打开。':'没有连接到游戏，请检查网络后重试。';
    $('netBusy').hidden=error||code==='ready';
    if(code==='loading'){
      $('netWait').textContent='正在打开游戏…';
      timer=setTimeout(()=>{
        if(active?.ticket===ticket)$('netWait').textContent='等待网站响应，可点右上角用浏览器打开';
      },9000);
    }
  }
  window.arcadeOnlineState=state;
  function removeFrame(){
    if(frame){frame.remove();frame=null;}
  }
  function open(i,button){
    const g=entries[i];
    if(!g)return;
    removeFrame();
    active={ticket:++sequence,id:i};
    const {ticket}=active;
    room.hidden=false;$('netTitle').textContent=g.name;
    $('netPrevious').hidden=!native;
    $('netHint').hidden=!!(native||g.site);
    lock(button,$('netExit'));state(ticket,'loading');
    if(native){send('inside');return;}
    // The standalone web page must respect each site's frame policy.
    const f=frame=document.createElement('iframe');
    f.title=g.name;f.referrerPolicy='no-referrer';
    if(!g.site)f.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-orientation-lock allow-presentation');
    f.allow='fullscreen; gamepad; autoplay';f.allowFullscreen=true;
    f.onload=()=>{if(f===frame){state(ticket,'ready');f.focus();}};
    f.onerror=()=>{if(f===frame){state(ticket,'failed');removeFrame();}};
    f.src=g.src||g.href;host.append(f);
  }
  function exit(){
    if(active){
      if(native)send('close');
      active=null;clearTimeout(timer);removeFrame();room.hidden=true;
    }else if(!panel.hidden){
      panel.hidden=true;panel.querySelector('iframe').removeAttribute('src');
    }else return false;
    $('page').inert=false;document.body.style.overflow='';
    if(last?.isConnected)last.focus({preventScroll:true});
    last=null;return true;
  }
  $('netExit').onclick=panel.querySelector('button').onclick=exit;
  $('netPrevious').onclick=()=>{if(active&&native)send('back');};
  $('netReload').onclick=$('netRetry').onclick=()=>{
    if(!active)return;
    if(native&&room.dataset.status==='ready')send('reload');
    else open(active.id,last);
  };
  $('netBrowser').onclick=$('netGoBrowser').onclick=()=>{if(active)outside(active.id);};
  $('netDismiss').onclick=()=>{$('netHint').hidden=true;};
  function resize(){if(active&&native)send('bounds');}
  window.addEventListener('resize',resize);
  if(window.ResizeObserver)new ResizeObserver(resize).observe(host);
  root.addEventListener('click',e=>{
    const b=e.target.closest('a,button');
    if(!b)return;
    if(b.dataset.net){group=+b.dataset.net;draw($('search').value.trim().toLowerCase());return;}
    const i=Number(b.closest('article')?.dataset.id),g=entries[i];
    if(!g)return;
    if(g.voyage&&b.dataset.extra===g.local){
      e.preventDefault();window.dispatchEvent(new CustomEvent('playVoyage',{detail:g.local}));return;
    }
    if((b.dataset.extra&&g.local===b.dataset.extra)||(spatial(g)&&preferred==='inside'&&b.matches('a')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)){
      e.preventDefault();
      panel.hidden=false;panel.querySelector('iframe').src='extra/'+g.local+'.html';
      lock(b,panel.querySelector('button'));return;
    }
    if(!native&&(e.ctrlKey||e.metaKey||e.shiftKey)&&b.matches('a'))return;
    e.preventDefault();
    if((b.dataset.via||preferred)==='outside')outside(i);
    else open(i,b);
  });
  return {draw,exit,entries,setMode,get playing(){return !!active||!panel.hidden;},reset:()=>group=0};
})();
