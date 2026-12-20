'use strict';
// All external pages stay in the system browser. No remote content runs inside the game room.
const onlineLibrary = (() => {
  const sections=['全部','本站','棋类','解谜','竞技','漫游'];
  const entries=[
    ['围棋 · OGS','online-go.com/','棋类','在线对弈 · 观战','Go 黑白棋'],
    ['Wordle','www.nytimes.com/games/wordle/index.html','解谜','每日英文猜词','单词'],
    ['Chess.com','www.chess.com/play','棋类','国际象棋 · 快速匹配'],
    ['Lichess','lichess.org/','棋类','国际象棋 · 练习与对弈'],
    ['Krunker.io','krunker.io/','竞技','第一人称射击 · 推荐键鼠'],
    ['Rune Relay','PocketArcade/web/extra/runes.html','解谜','移动符文，改写路径规则','Baba Is You 推箱子','runes'],
    ['Hexbloom','PocketArcade/web/extra/hex.html','棋类','六角领地 · 季节与花潮','Slay 策略','hex'],
    ['Field Drift','field-drift','竞技','磁场穿梭 · 收集星核','电磁场','field-drift/index'],
    ['Starbloom','starbloom','漫游','深空花园 · 无界飞行','Etherealnymph 鲸鱼','starbloom/index'],
    ['Perilune','lunar-descent','竞技','近月点 · 驾驶登月舱'],
    ['Riftwing','riftwing','竞技','太空飞行射击'],
    ['Emberfall','emberfall','竞技','烽火山河 · 战场策略'],
    ['Island Command','island-command','竞技','群岛前线 · 岛屿争夺'],
    ['Tide Rush','tide-rush','竞技','逐潮 · 水上竞速'],
    ['Neon Rush','neon-rush-3d','竞技','霓虹疾驰 · 城市竞速'],
    ['Sea War','seawar','竞技','怒海争锋 · 舰队对决'],
    ['War Simulator','war-simulator','竞技','铁血战线 · 战争模拟'],
    ['Lucky Slots','lucky-slots','解谜','幸运老虎机 · 休闲模拟'],
    ['Mini World','mini-world','漫游','迷你世界 · 像素宇宙'],
    ['Luoshen','mini-world/luoshen.html','漫游','洛神 · 沙盒漫游'],
    ['Virworld','virworld','漫游','澜港 · 自由探索'],
    ['Painted Worlds','virworld/paintings.html','漫游','画卷之门 · 画中漫游'],
    ['Cat Playground','cat-playground','漫游','猫咪互动乐园'],
    ['Cellarium','cellarium','漫游','细胞世界'],
    ['Ecosystem','ecosystem-simulator','漫游','生态系统模拟'],
    ['Number Sense','number-sense-trainer','解谜','数感训练'],
    ['Vocabulary Quiz','vocabulary-quiz-180','解谜','词汇闯关'],
    ['Stock Simulator','stock-trading-simulator/stock-trading-simulator.html','棋类','股票交易模拟 · 策略练习'],
    ['Tibo.dog','tibo.dog/','竞技','小狗生存战'],
    ['MK48.io','mk48.io/','竞技','多人海战'],
    ['Suroi 1v1','1v1.suroi.io/','竞技','俯视射击对决'],
    ['Kiomet','kiomet.com/','棋类','即时领地策略'],
    ['Yorg.io','yorg.io/','棋类','建造与塔防'],
    ['GTA Shenzhen','gtashenzhen.com/','漫游','深圳自由探索'],
    ['Shanghai','shanghai.kunkun1023.xyz/','漫游','漫游计划 · 上海陆家嘴'],
    ['Modu City','modu.city/','漫游','魔都漫游'],
    ['Baba Is You','hempuli.itch.io/baba','解谜','Hempuli · 官方下载页','规则解谜',null,true],
    ['Slay','www.windowsgames.co.uk/slay.html','棋类','Sean O’Connor · 官方下载页','六角领地策略',null,true]
  ].map(([name,path,type,note,keys='',local,product])=>{
    const site=!path.split('/')[0].includes('.');
    return {name,type,note,local,site,product,search:[name,note,type,keys].join(' ').toLowerCase(),
      href:'https://'+(site?'etherealnymph.github.io/web-projects/'+(path.endsWith('.html')?path:path+'/index.html'):path)};
  });
  let group=0;
  const root=document.querySelector('#online');
  function draw(query){
    const list=entries.filter(g=>(!group||(group===1?g.site:g.type===sections[group]))&&g.search.includes(query));
    root.innerHTML='<div class="net-heading"><div><h1>在线游戏</h1><p>网页在系统浏览器中打开。带「本机玩」的游戏可离线运行。</p></div><b>'+list.length+' 项</b></div><div class="net-tabs">'+sections.map((s,i)=>'<button data-net="'+i+'" aria-pressed="'+(group===i)+'">'+s+'</button>').join('')+'</div><div class="net-grid">'+list.map(g=>{
      const i=entries.indexOf(g);
      return '<article class="net-tile"><a href="'+g.href+'" rel="noopener noreferrer" target="_blank"><img class="net-art" loading="lazy" decoding="async" alt="" src="covers/web/'+i+'.svg"><div><strong>'+g.name+' ↗</strong><small>'+g.note+'</small><span>'+(g.product?'获取原作':g.site?'本站 · github.io':new URL(g.href).hostname)+'</span></div></a>'+(g.local?'<button class="net-launch" data-extra="'+g.local+'">本机玩</button>':'')+'</article>';
    }).join('')+'</div>'+(!list.length?'<p class="net-none">未找到匹配的游戏，试试其他名称或分类。</p>':'');
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.net){group=+b.dataset.net;draw(document.querySelector('#search').value.trim().toLowerCase());}
    if(b.dataset.extra&&['runes','hex','field-drift/index','starbloom/index'].includes(b.dataset.extra)){
      const panel=document.getElementById('extra');
      panel.hidden=false;panel.querySelector('iframe').src='extra/'+b.dataset.extra+'.html';
      document.body.style.overflow='hidden';panel.querySelector('button').focus();
    }
  });
  function exit(){
    const panel=document.getElementById('extra');
    if(panel.hidden)return false;
    panel.hidden=true;panel.querySelector('iframe').removeAttribute('src');document.body.style.overflow='';return true;
  }
  document.querySelector('#extra button').onclick=exit;
  return {draw,exit,entries,reset:()=>group=0};
})();