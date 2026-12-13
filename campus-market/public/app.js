import {icon as I,coin,avatar,illustration} from './art.js';
const $=s=>document.querySelector(s), app=$('#app'), modal=$('#modal');
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const cash=n=>Number((n/100).toFixed(2)).toString();
const price=n=>`<span class="price">${n?coin+cash(n):'免费'}</span>`;
const when=n=>new Date(Number(n)).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const names={product:'信息商城',bounty:'悬赏大厅',post:'交流广场',profile:'个人中心',wallet:'我的钱包',admin:'管理后台'};
const kinds={product:'经验商品',bounty:'悬赏',post:'帖子',comment:'评论'};
const states={live:'已发布',review:'待审核',hidden:'已下架',rejected:'未通过',open:'待接单',working:'待交付',delivered:'待验收',held:'申诉期内',disputed:'仲裁中',paid:'已结算',refunded:'已退款'};
const rules={white:'白名单',black:'黑名单',mask:'替换词'};
let data,page='product',section='orders',query='',category='',sort='default',adminData,adminTab='review',noticeTimer;
let compare=null;
const item=id=>data.entries.find(e=>e.id===id);
const button=(label,doit,cls='',attrs='')=>`<button type="button" class="${cls}" data-do="${doit}" ${attrs}>${label}</button>`;
const goto=(key,txt=names[key],cls='')=>button(txt,'nav',cls,`data-key="${key}"`);
const idAttr=id=>`data-id="${id}"`;
const compactTime=n=>{
  if(!n) return '等待审核';
  const m=Math.ceil((n-data.now)/60000);
  return m<=0?'即将处理':m>=1440?'剩 '+Math.floor(m/1440)+' 天':m>=60?'剩 '+Math.floor(m/60)+' 小时':'剩 '+m+' 分钟';
};
const empty=t=>`<div class="empty">${I('book',36)}<p>${t}</p></div>`;
const tagList=e=>e.tags.map(t=>`<span class="tag"># ${esc(t)}</span>`).join('');
const person=e=>`<span class="person">${avatar(e.nickname)}${esc(e.nickname)}</span>`;
const rate=()=>Number((data.policy.bps/100).toFixed(2))+'%';
const adminLabels={review:'内容复核',disputes:'交易仲裁',flags:'举报',rules:'过滤词库',incidents:'命中日志',history:'操作记录'};
const tab=(key,txt,current,op)=>button(txt,op,current===key?'selected':'',`data-key="${esc(key)}"`);
function toast(message){
  if(!message)return;
  const el=$('#toast');el.textContent=message; el.classList.add('show');
  (modal.open?modal:document.body).append(el);
  clearTimeout(noticeTimer); noticeTimer=setTimeout(()=>el.classList.remove('show'),3200);
}
async function api(action,fields={}) {
  const resp=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,action})});
  const v=await resp.json();
  if(!resp.ok){
    if(resp.status===401){modal.close();data=await api('board');render()}
    throw Error(v.error||'操作失败');
  }
  return v;
}
function popup(title,content,wide=false){
  const t=$('#toast'); if(t) document.body.append(t);
  modal.className=wide?'wide':'';
  modal.innerHTML=`<div class="modalhead"><h2 id="dialog-title">${title}</h2>${button(I('close',22),'close','round','aria-label="关闭"')}</div><div class="modalbody">${content}</div>`;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
modal.addEventListener('close',()=>{const t=$('#toast'); if(t)document.body.append(t)});
modal.addEventListener('click',e=>{
  const box=modal.getBoundingClientRect();
  if(e.target===modal && (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom))modal.close();
});
const logo=`<img src="/logo.svg" width="38" height="38" alt="">知集`;
function header(){
  const nav=['product','bounty','post','profile'].map((p,i)=>goto(p,I(['book','bounty','msg','user'][i])+names[p],page===p?'active':'')).join('');
  return `<header><div class="shell headerbar">
    ${goto('product',logo,'brand')}
    ${button(I('place',16)+esc(data.school)+(data.demo?'<small>演示</small>':I('down',13)),'guide','school')}
    <nav>${nav}</nav>
    <div class="userbar">${goto('wallet',coin+cash(data.me.balance),'balance')}
    ${button(I('plus',19)+'发布','publish','primary publish')}
    ${button(avatar(data.me.nickname)+I('down',14),'account','account','aria-label="账号与设置"')}</div>
  </div></header>`;
}
function login(){
  return `<main class="shell login"><div class="brand">${logo}</div><div class="welcome">
    <h1>校园经验，<em>轻松找到</em></h1><p>${esc(data.school)} · 校园经验交易平台</p></div><div class="panel signin">
    <h2>${data.demo?'选择演示身份':'学校邮箱登录'}</h2>
    ${data.demo?accounts():`<form data-form="verify"><label>学校邮箱<input type="email" name="email" autocomplete="email" placeholder="${esc(data.domains.map(x=>'@'+x).join(' / '))}" required></label>
    <div class="row"><input aria-label="验证码" name="code" required pattern="[0-9]{6,10}" inputmode="numeric" autocomplete="one-time-code" placeholder="邮件验证码">${button('发送验证码','otp','light')}</div>
    <button class="primary">验证并登录</button></form>`}
    <p class="muted">${data.demo?'本地演示使用虚构人物和资料，数据保存在本机。':'首次登录自动创建昵称，邮箱不会显示在个人主页。登录即表示同意遵守校园分享公约。'}</p>${button('查看校园分享公约','guide','textlink')}
  </div></main>`;
}
function accounts(){
  return `<div class="accountgrid">${Object.entries(data.accounts).map(([id,name])=>button(avatar(name)+esc(name)+(name===data.me?.nickname?' ✓':''),'demo','',`data-key="${id}"`)).join('')}</div>`;
}
function hero(){
 const market=page==='product';
 const hot={product:['选课避坑','保研','实习面试','数学建模'],bounty:['保研','数学建模','自习','实习'],post:['复习','早八']}[page];
 return `<section class="hero ${market?'':'short'}"><div class="herotext">
   <h1>${market?'校园经验，<em>轻松找到</em>':page==='bounty'?'发布悬赏，<em>同学来帮</em>':'校园日常，<em>一起聊聊</em>'}</h1>
   <form class="search" data-form="search">${I('search',23)}<input aria-label="搜索" type="search" name="q" value="${esc(query)}" placeholder="${market?'搜索选课、竞赛、保研、实习经验…':'搜索'+kinds[page]+'标题、标签或同学…'}"><button class="primary">搜索</button></form>
   <div class="hot">热门搜索 ${hot.map(q=>button(esc(q),'hot','',`data-key="${q}"`)).join('')}</div>
 </div></section>`;
}
function filtered(){
  const list=data.entries.filter(e=>e.kind===page && e.status==='live' && (!category||e.category===category)
   && (page!=='bounty'||['open','working','delivered'].includes(e.stage))
   && [e.title,e.summary,...e.tags,e.nickname,e.category].join(' ').toLowerCase().includes(query.toLowerCase()));
  if(sort==='low'||sort==='high') list.sort((a,b)=>(a.price-b.price)*(sort==='low'?1:-1));
  else if(sort==='default') list.sort((a,b)=>page==='bounty'?Number(b.stage==='open')-Number(a.stage==='open'):b.sales-a.sales||b.comments-a.comments);
  return list;
}
function favorite(e) {
  return button(I('bookmark',18),'favorite','save '+(e.saved?'saved':''),idAttr(e.id)+` aria-label="${e.saved?'取消收藏':'收藏'}" aria-pressed="${e.saved}"`);
}
function card(e){
  const picked=compare?.has(e.id);
  return `<article class="card ${picked?'picked':''}">
    <div class="cover">${illustration(data.categories.indexOf(e.category))}
      <span class="chip">${e.category}</span>${compare?'<span class="save">'+(picked?I('check'):I('plus'))+'</span>':favorite(e)}</div>
    <div class="cardbody"><h3>${button(esc(e.title),compare?'pick':'detail','stretch',idAttr(e.id))}</h3>
      <div class="byline">${person(e)}<small>${e.comments?I('msg',14)+e.comments:when(e.created).split(' ')[0]}</small></div>
      <div class="cardfoot">${price(e.price)}<span>${e.mine?'我发布的':e.bought?'已解锁':e.price?e.sales+' 人购买':'直接阅读'}</span></div>
    </div></article>`;
}
function comparison(){
 const group=[...compare].map(item).filter(Boolean);
 if(group.length<2)return toast('请至少选择两份经验');
 const floor=Math.min(...group.map(e=>e.price));
 popup('经验比价',`<div class="comparisons">${group.map(e=>`<article><div class="row between">${price(e.price)}${e.price===floor?'<small>组内最低价</small>':''}</div>
  <h3>${esc(e.title)}</h3>${person(e)}<p>${esc(e.summary)}</p><small>${e.category} · ${e.comments} 条评论</small>
  ${button('查看详情','detail','light full',idAttr(e.id))}</article>`).join('')}</div>`,true);
}
function feed(e) {
 return `<article class="panel feed"><div class="row between">${person(e)}<span class="muted">${e.category} · ${when(e.created)}</span></div>
  <h3>${button(esc(e.title),'detail','stretch',idAttr(e.id))}</h3>
  <div class="row between">${e.kind==='bounty'?price(e.price):'<span class="muted">'+I('msg',16)+e.comments+' 条评论</span>'}
  ${e.kind==='bounty'?'<span class="muted">'+states[e.stage]+' · '+compactTime(e.due)+'</span>':tagList(e)}</div></article>`;
}
function side(){
 const bounties=data.entries.filter(e=>e.kind==='bounty'&&e.status==='live'&&e.stage==='open').sort((a,b)=>b.price-a.price).slice(0,4);
 return `<aside>
   ${page==='product'?`<section class="panel hotlist"><div class="row between"><h2>${I('fire',24)}热门悬赏</h2>${goto('bounty','更多'+I('right',15),'more')}</div>
    ${bounties.map(e=>button(`<span class="asktitle">${esc(e.title)}</span><span class="row between">${price(e.price)}<small>${I('clock',14)}${compactTime(e.due)}</small></span>`,'ask','ask',idAttr(e.id))).join('')||empty('暂时没有悬赏')}
    ${button(I('plus')+'发布悬赏','publish','light full','data-key="bounty"')}</section>`:
    `<section class="panel"><h2>${I(page==='post'?'msg':'bounty',22)}${page==='post'?'分享校园见闻':'有问题想请教？'}</h2><p class="muted">${page==='post'?'分享日常、交流方法，也可以在评论区留下你的建议。':'发布时冻结赏金，一人接单。7 天无人接单自动退回。接单后 48 小时内须交付，交付后 48 小时内可验收或申诉。'}</p>${button(I('plus')+'发布'+kinds[page],'publish','primary full','data-key="'+page+'"')}</section>`}
    <section class="panel guide"><h2>${I('shield',22)}校园分享公约</h2><p class="muted">分享亲历经验和公开信息，保护隐私，拒绝试卷和保密资料。</p>${button('查看完整规则 '+I('arrow',16),'guide','textlink')}</section>
 </aside>`;
}
function market(){
 const list=filtered(),isPost=page==='post';
 return hero()+`<div class="columns"><section class="content">
  <div class="sectiontitle row between"><h2>${page==='product'?'发现经验':page==='bounty'?'最新悬赏':'同学动态'}</h2>
   <div class="sort">${tab('default','推荐',sort,'sort')}${tab('new','最新',sort,'sort')}${isPost?'':tab(sort==='low'?'high':'low','价格'+(sort==='low'?' ↑':sort==='high'?' ↓':I('sort',15)),sort==='high'?'low':sort==='low'?'high':'','sort')}${page==='product'?button(compare?'退出比价':'比价','compare',compare?'selected':''):''}</div></div>
  <div class="filters">${['',...data.categories].map(k=>tab(k,k||'全部',category,'category')).join('')}</div>
  ${compare?`<div class="row between comparebar"><span>选择 2～3 份经验（已选 ${compare.size}）</span>${button('开始比价','comparison','primary',compare.size<2?'disabled':'')}</div>`:''}
  ${query?`<div class="results">“${esc(query)}” 的搜索结果 · ${list.length} 条 ${button(I('close',16)+'清除','hot','textlink')}</div>`:''}
  ${list.length?`<div class="${page==='product'?'grid':'stack'}">${list.map(page==='product'?card:feed).join('')}</div>`:
  `<div class="panel centered">${empty(query?'没有匹配的内容，试试其他关键词':'这个分类还没有内容')}${button(page==='product'?'去发布悬赏':'发布'+kinds[page],'publish','primary','data-key="'+(page==='product'?'bounty':page)+'"')}</div>`}
  </section>${side()}</div>`;
}
function profile(){
 const tabs={orders:'交易订单',published:'我的发布',favorites:'我的收藏'};
 let content;
 if(section==='orders'){
  content=data.orders.map(t=>`<div class="order"><div class="orderhead"><span>${t.buying?(t.kind==='bounty'?'我悬赏的':'我购买的'):(t.kind==='bounty'?'我接的单':'我卖出的')} · #${t.id}</span><b>${states[t.status]}</b></div>
   <div class="row between"><strong>${esc(t.title)}</strong>${price(t.gross)}</div>
   <div class="muted">${t.due?'截止 '+when(t.due):when(t.created)} ${t.buying?'':' · 结算抽成 '+cash(t.fee)+' 币，净收入 '+cash(t.gross-t.fee)+' 币'}</div>
   ${t.reason?'<p>申诉原因 · '+esc(t.reason)+'</p>':''}${t.decision?'<p>处理结果 · '+esc(t.decision)+'</p>':''}
   <div class="row">${item(t.entry)?button('查看详情','detail','outline',idAttr(t.entry)):''}${tradeActions(t)}</div>
   </div>`).join('');
 }else{
   content=data.entries.filter(e=>section==='published'?e.mine:e.saved).map(e=>button(`<span>${kinds[e.kind]}　${esc(e.title)}</span><span class="muted">${states[e.status]}${I('right')}</span>`,'detail','orderline',idAttr(e.id))).join('');
 }
 return `<div class="profile panel row">${avatar(data.me.nickname)}<div><h2>${esc(data.me.nickname)} ${button(I('edit',16),'rename','','aria-label="修改昵称"')}</h2><p class="muted">${esc(data.school)} · ${data.demo?'演示账号':'校园邮箱已验证'}</p></div>${goto('wallet',coin+cash(data.me.balance)+' 信息币 '+I('right'),'light push')}</div>
 <section class="panel"><div class="tabs">${Object.entries(tabs).map(([k,v])=>tab(k,v,section,'section')).join('')}</div>${content||empty('这里还没有记录')}</section>`;
}
function tradeActions(t) {
 const a=idAttr(t.id);
 if(t.buying && t.status==='open')return button('取消悬赏','cancel','outline',a);
 if(!t.buying && t.status==='working')return button('提交交付','deliver','primary',a);
 if(t.buying && ['held','delivered'].includes(t.status))return (t.status==='delivered'?button('确认验收','accept','primary',a):'')+button('申请仲裁','dispute','outline',a);
 return '';
}
function wallet(){
 const open=data.orders.filter(o=>!['refunded','paid'].includes(o.status));
 const held=open.filter(o=>o.buying).reduce((v,t)=>v+t.gross,0);
 const pending=open.filter(o=>!o.buying).reduce((v,t)=>v+t.gross-t.fee,0);
 return `<section class="panel wallet"><div><h2>可用信息币</h2><div class="big">${coin} ${cash(data.me.balance)}</div>
  <div>已托管 ${cash(held)}　·　预计收入 ${cash(pending)}</div></div>
  <div class="row">${button('模拟充值','topup','primary')}${button(data.me.signed?'今日已签到':'签到 +'+data.policy.daily,'sign','outline',data.me.signed?'disabled':'')}</div>
 </section>
 <section class="panel"><h2>钱包明细</h2><p class="muted">今日已模拟充值 ${cash(data.me.charged)} / ${data.policy.topup} 币 · 收入结算时销毁 ${rate()} · 仅限站内消费，无现金价值，不可提现或转账。</p>
 ${data.ledger.map(l=>`<div class="ledger"><div><strong>${l.action} ${l.trade?'#'+l.trade:''}</strong><small>${when(l.created)}</small></div><div><b class="${l.amount>0?'up':''}">${l.amount>0?'+':''}${cash(l.amount)}</b><small>余额 ${cash(l.balance)}</small></div></div>`).join('')||empty('暂无流水')}</section>`;
}

function management(){
 const a=adminData,k=adminTab;
 if(!a)return empty('正在读取管理记录…');
 let rows='';
 for(const x of a[k]){
   const id=idAttr(x.id);
   if(k==='review'||k==='flags'){
    rows+=`<article class="order"><strong>${kinds[x.kind]} · ${esc(x.title||'评论')} ${esc(x.nickname)}</strong>
     ${x.reason?'<p>举报原因 · '+esc(x.reason)+'</p>':''}<p>${esc(x.summary)}</p><div class="prose">${esc(x.body)}</div><div>${tagList(x)}</div>
     <div class="row">${k==='review'?button('同意发布','approve','primary',id)+button('拒绝','reject','outline',id):
        button('下架内容','hide','light',idAttr(x.entry))+button('忽略举报','dismiss','outline',id)}</div></article>`;
   }else if(k==='disputes'){
     rows+=`<article class="order"><strong>#${x.id} · ${esc(x.title)} · ${cash(x.gross)} 币</strong>
      <p>${esc(x.buyer)} 向 ${esc(x.seller)} 提出申诉 · ${esc(x.reason)}</p>
      <details><summary>核对商品或交付内容</summary><div class="prose">${esc(x.summary || x.body)}<hr>${esc(x.snapshot||'未交付')}</div></details>
      ${button('裁定退款','refund','light',id)} ${x.snapshot?button('裁定付款','pay','outline',id):''}</article>`;
   }else if(k==='rules'){
     rows+=`<div class="ledger"><span>${rules[x.kind]}　${esc(x.word)}</span>${button('移除','removeRule','textlink',id)}</div>`;
   }else{
     rows+=`<div class="ledger"><span>${esc(x.nickname)} · ${esc(x.action||x.scope+' / '+x.verdict)}<small>${when(x.created)}</small></span>${k==='incidents'?button('查阅原文','reveal','textlink',id):''}</div>`;
   }
 }
 return `<div class="row between adminhead"><h2>管理后台</h2><span class="muted">${a.stats.users} 位用户 · 托管 ${cash(a.stats.held)} 币 · 已销毁 ${cash(a.stats.burned)} 币</span></div>
 <section class="panel"><div class="tabs">${Object.entries(adminLabels).map(([id,label])=>tab(id,label+(a[id].length?' '+a[id].length:''),k,'adminTab')).join('')}</div>
 ${k==='rules'?`<p class="muted">黑名单优先，白名单仅豁免替换词。内置隐私和保密规则始终启用。</p><form data-form="rule" class="ruleform"><select name="kind" aria-label="类型"><option value="mask">替换词</option><option value="black">黑名单</option><option value="white">白名单</option></select><input name="word" placeholder="输入词语" required maxlength="32"><button class="primary">添加</button></form>`:''}
 ${k==='incidents'?'<p class="muted">原文加密保存 '+data.policy.days+' 天。所有查阅都会留下操作记录。</p>':''}
 ${rows||empty('暂无记录')}</section>`;
}
function render(){
 if(!data.me){app.innerHTML=login();return}
 const content=page==='profile'?profile():page==='wallet'?wallet():page==='admin'?management():market();
 app.innerHTML=header()+`<main class="shell ${['profile','wallet','admin'].includes(page)?'narrow':''}">${content}</main>
 <footer>知集 · ${esc(data.school)} ${data.demo?' / 本地演示 · 示例数据':''}　${button('平台规则','guide','textlink')}</footer>`;
}
async function load(){
 data=await api('board');
 if(!data.me || (page==='admin' && !data.me.admin)) page='product';
 if(page==='admin') adminData=await api('admin');
 render();
}
async function navigate(key){
 modal.close();page=key;query='';category='';sort='default';section='orders';compare=null;
 await load();window.scrollTo(0,0);
}
function detailButtons(e,d,t){
 const a=idAttr(e.id);
 if(e.status!=='live')return '<p class="muted">'+states[e.status]+'</p>'+(t?tradeActions(t):'');
 if(d.locked) return `<div class="locked">${I('lock',28)}<p>解锁完整内容 · 共 ${d.count} 字</p>${button(coin+cash(e.price)+' 币解锁','buy','primary',a)}</div>`;
 if(e.kind==='bounty' && e.stage==='open' && !e.mine)return button('接下悬赏 · 预计获得 '+cash(e.price-e.fee)+' 币','take','primary full',idAttr(e.trade));
 if(t) return `<div class="row">${tradeActions(t)}</div>`;
 return '';
}
async function details(id){
 const d=await api('detail',{id}),e=item(id);
 if(!e) {await load();return}
 const t=data.orders.find(t=>t.entry===id && t.status!=='refunded');
 const attr=idAttr(id);
 popup(kinds[e.kind]+ ' / '+e.category,`<article class="detail">
  <h2>${esc(e.title)}</h2>
  <div class="row between">${person(e)}<small>${when(e.created)}</small>${e.kind!=='post'?price(e.price):''}</div>
  <div class="row wrap">${tagList(e)}</div>
  ${e.summary?`<div class="preview"><b>内容预览</b><p>${esc(e.summary)}</p></div>`:''}
  ${e.kind==='bounty'?`<p class="hint">${states[e.stage]} · ${e.due?compactTime(e.due)+'，截止 '+when(e.due):states[e.status]} · 结算时抽成 ${cash(e.fee)} 币</p>`:''}
  ${d.body?`<div class="prose">${esc(d.body)}</div>`:''}
  ${d.delivery?`<div class="preview"><b>私密交付内容</b><div class="prose">${esc(d.delivery)}</div></div>`:''}
  ${t?.status==='held'?'<p class="hint">申诉截止 '+when(t.due)+'，到期自动结算。</p>':''}
  ${detailButtons(e,d,t)}
  ${e.status==='live'?`<div class="tools row">
    ${button(I('bookmark',16)+(e.saved?'已收藏':'收藏'),'favorite','textlink',attr+' data-detail="1"')}
    ${button(I('flag',15)+'举报','report','muted',attr)}
    ${data.me.admin?button('下架','hide','muted',attr):''}</div>
    <h3>评论 · ${d.comments.length}</h3>
    <form data-form="comment" ${attr} class="commentbox"><input aria-label="评论" name="body" placeholder="友善交流，请勿泄露付费正文" required maxlength="500"><button class="primary">评论</button></form>
    ${d.comments.map(x=>`<div class="comment"><div class="row between">${person(x)}${button('举报','report','muted',idAttr(x.id))}</div><p>${esc(x.body)}</p></div>`).join('')}`:''}
 </article>`,true);
}
function publish(kind='product'){
 const product=kind==='product',bounty=kind==='bounty';
 popup('发布到知集',`<div class="tabs">${['product','bounty','post'].map(k=>tab(k,kinds[k],kind,'publish')).join('')}</div>
 <form data-form="publish"><input type="hidden" name="kind" value="${kind}">
 <label>标题<input required minlength="4" maxlength="55" name="title" placeholder="${bounty?'一句话说清你的问题':'给分享起个清晰的标题'}"></label>
 <div class="formrow"><label>分类<select name="category">${data.categories.map(x=>'<option>'+x+'</option>').join('')}</select></label>
 ${product||bounty?`<label>${bounty?'赏金':'售价'}（币）<input type="number" name="price" min="${bounty?1:0}" max="${data.policy[kind]}" required value="${Math.min(bounty?15:5,data.policy[kind])}"></label>`:''}</div>
 <label>标签<input name="tags" maxlength="60" placeholder="空格分隔，最多 5 个"></label>
 ${product?'<label>免费预览<textarea name="summary" rows="2" required minlength="8" maxlength="240" placeholder="写下买家在解锁前能看到的简介"></textarea></label>':''}
 <label>${bounty?'需求描述与验收标准':product?'完整正文':'正文'}<textarea name="body" rows="5" minlength="${product?30:8}" maxlength="10000" required placeholder="${product?'至少 30 字，付费内容在购买后显示':'请填写至少 8 个字'}"></textarea></label>
 <div class="hint">${bounty?'发布即冻结赏金，可用 '+cash(data.me.balance)+' 币。':product?'0 币免费。付款后有 24 小时申诉期。':''}${kind!=='post'?'结算抽成 '+rate()+'。<b id="net"></b><br>':''}仅限站内文字，禁止隐私、试卷、保密材料和外链。导师与实验室内容需要人工审核。</div>
 <button class="primary">确认发布${kinds[kind]}</button></form>`,true);
 updateNet();
}
function updateNet(){
 const el=$('#net');
 if(!el)return;
 const n=Number($('[name=price]').value)*100;
 el.textContent=n>0?'预计到手 '+cash(n-Math.round(n*data.policy.bps/10000))+' 币':'';
}
function guide(){
 popup('校园分享公约',`<div class="prose"><h3>分享亲历，尊重边界</h3><p>仅限个人经验、主观分享、流程总结及公开信息整理。禁止侵犯隐私、发布试卷或校内保密材料、点名攻击、抄袭、引流和站外交易。请用文字概括，暂不支持外链和文件。</p>
 <h3>交易与申诉</h3><p>商品购买即解锁，24 小时内可在订单中申请仲裁。退款会撤销阅读权限。悬赏发布时冻结，审核通过后 7 天内无人接单自动退还，接单后须在 48 小时内交付。验收期 48 小时，逾期自动付款。发生争议时暂停结算。</p>
 <h3>信息币仅限站内消费</h3><p>注册赠 ${data.policy.welcome} 币，每日签到得 ${data.policy.daily} 币，每日模拟充值上限 ${data.policy.topup} 币。交易完成时从收入中扣除并销毁 ${rate()}，退款不抽成。无现金价值，不支持提现或转账。</p>
 <h3>内容审核与隐私</h3><p>敏感词替换为 **，高危内容直接拦截。导师和实验室相关公开内容需要人工复核。命中原文加密保存 ${data.policy.days} 天，管理员查阅会留下记录。悬赏交付仅交易双方可见，仲裁时管理员可复核。发现问题请使用详情页举报。</p></div>`);
}
function account(){
 popup('账号与设置',`<div class="row">${person(data.me)}<small>${esc(data.school)}</small></div>
 <div class="accountmenu">${goto('profile',I('user')+'个人中心')+goto('wallet',I('wallet')+'我的钱包')+(data.me.admin?goto('admin',I('shield')+'管理后台'):'')+button(I('book')+'平台规则','guide')}</div>
 ${data.demo?'<h3>切换演示身份</h3>'+accounts()+'<p class="muted">本机共享演示数据。切换到知集小管家可进入管理后台。</p>':''}
 ${button(I('exit')+'退出登录','logout','outline full') }`);
}
const prompts={
 report:['举报内容','请说明违规原因'],dispute:['申请仲裁','说明交付问题或与描述不符之处'],deliver:['提交交付','写下完整的解决方案，提交后将进入 48 小时验收期'],
 pay:['裁定付款','请输入仲裁说明'],refund:['裁定退款','请输入仲裁说明']
};
function ask(op,id){
 const [title,hint]=prompts[op];
 popup(title,`<form data-form="${op}" ${idAttr(id)}><label>${hint}<textarea rows="6" name="${op==='deliver'?'body':'reason'}" minlength="${op==='deliver'?8:op==='dispute'?4:2}" maxlength="${op==='deliver'?10000:500}" required></textarea></label><button class="primary">确认${title}</button></form>`);
}
function confirmAction(op,id){
 const e=item(id);
 const copy={
  buy:['确认购买','将支付 '+cash(e?.price)+' 币，解锁《'+esc(e?.title)+'》。购买后 24 小时内可以申请仲裁。'],
  take:['确认接单','请在 48 小时内完成站内文字交付，逾期赏金将退回。'],
  accept:['确认验收','请先核对交付内容。确认后立即付款，订单将结束。'],
  cancel:['取消悬赏','冻结的赏金将全额退回。'],
  hide:['下架内容','内容将对外隐藏。未结算商品订单会退款，履约中的悬赏转人工仲裁。'],
  reject:['拒绝发布','内容不会公开，已冻结的悬赏币将退回。'],
  removeRule:['移除规则','新发布的内容将不再应用此条自定义规则。']
 }[op];
 if(op==='buy'&&e.price>data.me.balance) return popup('余额不足',`<p>可用 ${cash(data.me.balance)} 币，购买需要 ${cash(e.price)} 币。</p>${goto('wallet','前往钱包','primary full')}`);
 popup(copy[0],`<p class="prose">${copy[1]}</p><div class="row end">${button('返回','close','outline')}${button(copy[0],'confirm','primary',idAttr(id)+' data-key="'+op+'"')}</div>`);
}

async function mutate(op,fields={},reopen){
 const result=await api(op,fields);
 modal.close();
 await load();
 if(reopen && item(reopen)) await details(reopen);
 toast(result.message);
 return result;
}
async function click(el){
 const {do:op,key}=el.dataset,id=Number(el.dataset.id);
 switch(op){
   case 'nav':return navigate(key);
   case 'close':return modal.close();
   case 'guide':return guide();
   case 'account':return account();
   case 'otp':{
     const email=el.form.elements.email;
     if(!email.reportValidity()) return;
     const v=await api('otp',{email:email.value});
     toast(v.message);el.textContent='重新发送';return;
   }
   case 'logout':
   case 'demo':
     await api(op,{account:key});sessionStorage.setItem('chosen','yes');adminTab='review';return navigate('product');
   case 'hot':query=key||'';category='';render();return;
   case 'category':category=key;render();return;
   case 'compare':compare=compare?null:new Set();render();return;
   case 'pick':
     if(compare.has(id))compare.delete(id);
     else if(compare.size===3)return toast('一次最多比较 3 份，点击已选商品可以取消');
     else compare.add(id);
     render();return;
   case 'comparison':return comparison();
   case 'sort':sort=key;render();return;
   case 'section':section=key;return load();
   case 'adminTab':adminTab=key;return load();
   case 'rename':return popup('修改昵称',`<form data-form="nickname"><input name="name" aria-label="昵称" required minlength="2" maxlength="16" value="${esc(data.me.nickname)}"><button class="primary">保存</button></form>`);
   case 'publish':return publish(key||(['bounty','post'].includes(page)?page:'product'));
   case 'topup':{
     const remaining=data.policy.topup-data.me.charged/100;
     return popup('模拟充值',remaining?`<form data-form="topup"><label>充值金额（币）<input name="amount" type="number" min="1" max="${remaining}" required value="${Math.min(30,remaining)}"></label><div class="hint">今日还可充值 ${remaining} 币。仅作模拟，不收取人民币，不支持提现。</div><button class="primary">确认模拟充值</button></form>`:'今日已达到模拟充值上限，明天再来。');
   }
   case 'sign':return mutate(op);
   case 'detail':
   case 'ask':return details(id);
   case 'favorite':return mutate(op,{id,save:!item(id).saved},el.dataset.detail?id:null);
   case 'approve':return mutate('moderate',{id,verdict:op});
   case 'dismiss':return mutate(op,{id});
   case 'reveal':{
     const r=await api(op,{id});
     return popup('命中原文 #'+id,`<div class="hint">本次访问已记录，仅用于复核。</div><pre class="prose">${esc(JSON.stringify(r.raw,null,2))}</pre>`);
   }
   case 'confirm':{
     const trade=data.entries.find(x=>x.trade===id);
     if(['hide','reject'].includes(key))return mutate('moderate',{id,verdict:key});
     return mutate(key,{id},key==='buy'?id:key==='take'?trade?.id:null);
   }
   default: if(prompts[op])return ask(op,id);return confirmAction(op,id);
 }
}
async function submit(form){
 const op=form.dataset.form,p=Object.fromEntries(new FormData(form)),id=Number(form.dataset.id);
 if(op==='search'){query=p.q.trim();category='';render();return}
 if(op==='verify'){await api(op,p);return navigate('product')}
 if(op==='publish'){
   if(p.price!==undefined) p.price=Number(p.price);
   const result=await api(op,p);
   await navigate(result.message.includes('审核')?'profile':p.kind);
   if(result.message.includes('审核')){section='published';render()}
   toast(result.message);return;
 }
 if(op==='comment')return mutate('publish',{kind:'comment',parent:id,body:p.body},id);
 if(op==='pay'||op==='refund')return mutate('resolve',{id,verdict:op,...p});
 if(op==='topup')p.amount=Number(p.amount);
 if(id)p.id=id;
 return mutate(op,p);
}
let busy=false;
async function perform(el,fn) {
 if(busy)return;
 busy=true;
 if(el)el.disabled=true;
 try { await fn(); }
 catch(e){toast(e.message)}
 finally {busy=false;if(el)el.disabled=false}
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-do]');
 if(btn)perform(btn,()=>click(btn));
});
document.addEventListener('submit',e=>{
 e.preventDefault();perform(e.submitter,()=>submit(e.target));
});
document.addEventListener('input',e=>{if(e.target.name==='price')updateNet()});
async function init(){
 try{
   data=await api('board');
   if(data.demo && !data.me && !sessionStorage.getItem('chosen')){
     await api('demo',{account:'lin'});await load();
   }else render();
 }catch(e){
   app.innerHTML='<main class="shell panel">连接知集失败，请检查服务后刷新页面。'+esc(e.message)+'</main>';
 }
}
init();
