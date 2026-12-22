'use strict';
const $ = s => document.querySelector(s);
const main = $('#main'), dialog = $('dialog');
const key = 'humanbench.local.v1';
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const escapeText = s => String(s).replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const icon = id => '<svg aria-hidden="true" class="ic"><use href="#'+id+'"/></svg>';
const button = (action,label,cls='') => `<button class="${cls}" data-action="${action}">${label}</button>`;
const randomName = () => pick(['星际','量子','极光','银河','像素','光速','云端','月球']) + pick(['水母','海獭','松鼠','山雀','小熊','信使','橘猫','企鹅']);
const defaults = {theme:'dark',size:'16',width:'1160',records:[],active:null,nick:''};
let state={...defaults}, local=true;
try {
  const parsed=JSON.parse(localStorage.getItem(key));
  if (parsed && Array.isArray(parsed.records)) state={...defaults,...parsed};
} catch {local=false}
let view='', tickId, lastTick=0, locked=false, selectedReport;
function save(){
  try {localStorage.setItem(key,JSON.stringify(state));local=true}
  catch {local=false}
  if ($('#storage')) $('#storage').textContent=local?'进度自动保存在本机，可随时续答':'存储不可用，关闭页面后进度将丢失';
  if ($('#timer')) $('#timer').title=local?'本轮作答时长':'存储不可用';
  if ($('#warning')) $('#warning').hidden=local;
}
function applySettings(){
  const root=document.documentElement;
  const mode=state.theme==='auto'?(systemTheme.matches?'dark':'light'):state.theme;
  root.dataset.mode=mode;
  root.style.fontSize=state.size+'px';
  root.style.setProperty('--limit',state.width+'px');
  $('meta[name=theme-color]').content=mode==='dark'?'#070c19':'#f4f8ff';
  refreshChart();
}
systemTheme.addEventListener('change',applySettings);
function modal(title,content){
  $('#modalTitle').textContent=title;
  $('#modal').innerHTML=content;
  if(!dialog.open) dialog.showModal();
}
function settings(){
  const select=(id,label,options)=>`<label class="row">${label}<select id="${id}">${options.map(([value,text])=>`<option value="${value}" ${state[id]===value?'selected':''}>${text}</option>`).join('')}</select></label>`;
  modal('设置',select('theme','主题',[['light','日间'],['dark','夜间'],['auto','跟随系统']])+
    select('size','字体大小',[['14','小'],['16','标准'],['18','大']])+
    select('width','默认窗口大小',[['1000','紧凑 · 1000 px'],['1160','标准 · 1160 px'],['1380','宽屏 · 1380 px']])+
    `<small>窗口设置调整页面最大宽度，实际宽度随屏幕自适应。</small>
     <div class="row"><a href="https://etherealnymph.github.io/web-projects/index.html" target="_blank" rel="noopener noreferrer">作者 Etherealnymph ↗</a><small>v1.1</small></div>
     <div class="actions">${button('close','完成','primary')}</div>`);
  $('#modal').onchange=e=>{
    state[e.target.id]=e.target.value;
    applySettings(); save();
  };
}
function rules(){
  modal('评测说明',`<p>假设你是一个大模型。读懂用户要求，追踪多轮对话，判断哪些说法有依据。每轮 27 道原创单选题，预计 8 分钟，不限时。点击选项或按 A–D、1–4 键直接提交。相邻两轮题目不同，可以随时回看本题材料，旧版未完成的试卷仍按原规则续答。</p>
  <p>六项能力分别计分。每题答对得 80 分，10 秒内答对再得 20 分，之后每秒少 1 分，30 秒后无速度加分。切到后台和打开弹窗的时间不计入。</p>
  <p>各维度取该类全部题目的平均分，综合分取六维均值。错题、跳过和未答均计 0 分。可以提前交卷，交卷后可看解析。</p>
  <p>趣味参数量 = 1000 ×（综合分 ÷ 100）³，四舍五入到 0.1 B。1 B 代表十亿参数。结果仅供娱乐，不能衡量真实智力或模型性能。</p>
  <p>本机保留当前进度和最近 20 份报告。排行榜按参数量从高到低排列，同分用时短者优先。昵称和答题数据不会上传。</p>
  <div class="actions">${button('close','知道了','primary')}</div>`);
}
function screen(name){
  clearInterval(tickId);
  view=name;
  locked=false;
  if(dialog.open)dialog.close();
  window.scrollTo(0,0);
}
function home(){
  if(view==='quiz')save();
  screen('home');
  main.replaceChildren($('#home').content.cloneNode(true));
  $('#nickname').value=state.nick || randomName();
  if(state.active){
    $('#launch').hidden=true;
    const {name,answers}=state.active;
    $('#resume').innerHTML=`<p class="dim" style="margin-bottom:14px">${escapeText(name)} · ${state.active.paper[0].task?'':'旧版试卷 · '}已完成 ${answers.length} / 27 题</p>
    ${button('continue','继续评测 '+icon('arrow'),'primary')}${button('restart',state.active.paper[0].task?'重新开始':'换用新版题库','link')}`;

  }
  $('#launch').onsubmit=e=>{
    e.preventDefault();
    state.nick=$('#nickname').value.trim()||randomName();
    const paper=makePaper(state.lastPaper || state.records[0]?.paper);
    state.lastPaper=paper.map(({task,variant})=>({task,variant}));
    state.active={name:state.nick,paper,answers:[],elapsed:0};
    save(); quiz();
  };
  if(state.records.length)$('#last').innerHTML=button('last','查看上次报告','link');
  save();
}
const fmt=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0');
const studyTime=q=>q.memory?5000:0;
function matrix(data){
  return `<span class="matrix" role="img" aria-label="方格 ${data}">${[...data].map(v=>'<i class="'+(v==='1'?'lit':'')+'"></i>').join('')}</span>`;
}
function material(q){
  if(q.matrix)return matrix(q.matrix);
  if(q.lines)return '<div class="context">'+q.lines.map(line=>{
    const pos=line.indexOf('　');
    return '<div><b>'+escapeText(line.slice(0,pos))+'</b><span>'+escapeText(line.slice(pos+1))+'</span></div>';
  }).join('')+'</div>';
  if(q.layers)return '<div class="layers">'+q.layers.map(matrix).join('<span>+</span>')+'</div>';
  if(q.net)return '<div class="net">'+(Array.isArray(q.net)?q.net:[5,1,2,3,4,6]).map(n=>'<b>'+n+'</b>').join('')+'</div>';
  return q.sample?`<div class="sample">${escapeText(q.sample)}</div>`:'';
}
function showChoices(){
  const a=state.active, q=a.paper[a.answers.length];
  $('#task').innerHTML=`<h2 class="prompt">${escapeText(q.prompt)}</h2>${material(q)}
    <div class="options ${q.tiles?'tiles':''}">${q.choices.map((c,i)=>button('choose'+i,'<b>'+('ABCD'[i])+'</b>'+(q.tiles?matrix(c):escapeText(c)),'option')).join('')}</div>`;
}
function tick(){
  const now=performance.now(),a=state.active;
  if(view!=='quiz'||!a)return;
  const delta=now-lastTick;
  lastTick=now;
  if(locked||document.hidden||dialog.open)return;
  const q=a.paper[a.answers.length], before=a.elapsed;
  a.elapsed+=delta;
  if(Math.floor(before/1000)!==Math.floor(a.elapsed/1000))save();
  const left=studyTime(q)-a.elapsed;
  if($('#count')){
    if(left<=0)showChoices();
    else $('#count').textContent=Math.ceil(left/1000);
  }
  const time=a.answers.reduce((sum,r)=>sum+r.ms,0)+Math.max(0,-left);
  $('#timer').textContent=fmt(time);
}
function quiz(){
  screen('quiz');
  const a=state.active,i=a.answers.length,q=a.paper[i];
  main.innerHTML=`<section class="quiz">
    <div class="bar">${button('home',icon('back')+'保存退出')}<span class="label">${icon('clock')}<span id="timer"></span></span></div>
    <div class="panel">
    <div class="bar"><span class="kicker"><b></b>${axesFor(a)[q.dim]}</span><strong>${String(i+1).padStart(2,'0')} <span class="dim">/ 27</span></strong></div>
    <div class="progress"><div style="width:${(i+1)/27*100}%"></div></div>
    <div id="task" aria-live="polite"></div>
    <div class="bar">${button('submit','提前交卷','dim')}${button('skip','跳过本题 '+icon('arrow'),'secondary')}</div>
    <small id="warning" class="wrong" hidden>本机存储不可用，请勿关闭页面。</small>
    </div></section>`;
  if(a.elapsed<studyTime(q)){
    $('#task').innerHTML=`<div class="recall"><h2>记住下面的顺序</h2><div class="sample">${q.memory}</div><span class="dim"><b id="count">5</b> 秒后隐藏</span></div>`;
  } else showChoices();
  lastTick=performance.now();tick();tickId=setInterval(tick,100);save();
}
function answer(index){
  if(view!=='quiz'||locked||dialog.open)return;
  tick();
  const a=state.active,i=a.answers.length,q=a.paper[i];
  if(index!==null && !$('.option'))return;
  locked=true;
  const ms=Math.round(Math.max(0,a.elapsed-studyTime(q)));
  const choice=index===null?null:q.choices[index];
  a.answers.push({choice,ms});
  a.elapsed=0;
  if(a.answers.length===a.paper.length){finish();return}
  save();
  document.querySelectorAll('.option').forEach((el,k)=>{el.disabled=true;el.classList.toggle('chosen',k===index)});
  setTimeout(()=>{if(view==='quiz'&&locked&&state.active===a)quiz()},240);
}
function evaluate(a){
  const scores=dimensions.map(()=>0),counts=dimensions.map(()=>0);
  let right=0,total=0,attempts=0;
  a.paper.forEach((q,i)=>{
    counts[q.dim]++;
    const r=a.answers[i];
    if(!r)return;
    total+=r.ms;
    if(r.choice!==null)attempts++;
    if(r.choice===q.answer){
      right++;
      scores[q.dim]+=80+Math.min(20,Math.max(0,30-r.ms/1000));
    }
  });
  const axes=scores.map((s,i)=>s/counts[i]);
  const mean=axes.reduce((x,y)=>x+y,0)/axes.length;
  return {axes,mean,params:Math.round(10000*(mean/100)**3)/10,total,attempts,right};
}
function finish(){
  const a=state.active;
  if(!a)return;
  const record={...a,...evaluate(a),date:Date.now()};
  state.active=null;
  state.records.unshift(record);
  state.records.length=Math.min(20,state.records.length);
  save();report(record);
}
function drawChart(ctx,axes,labels,light=false){
  const point=(i,r)=>[225+Math.sin(i*Math.PI/3)*r,194-Math.cos(i*Math.PI/3)*r];
  function polygon(radii){
    ctx.beginPath();
    radii.forEach((r,i)=>ctx.lineTo(...point(i,r)));
    ctx.closePath();ctx.stroke();
  }
  ctx.lineWidth=1;
  ctx.strokeStyle=light?'#c1d2ea':'#30405d';
  for(let r=24;r<=120;r+=24)polygon(axes.map(()=>r));
  for(let i=0;i<6;i++){
    ctx.beginPath();ctx.moveTo(225,194);ctx.lineTo(...point(i,120));ctx.stroke();
  }
  const grad=ctx.createLinearGradient(110,0,345,0);
  grad.addColorStop(0,light?'#007899':'#55e7ff');grad.addColorStop(1,light?'#643fe0':'#ad86ff');
  ctx.strokeStyle=grad;ctx.lineWidth=2.5;
  polygon(axes.map(x=>1.2*x));
  ctx.fillStyle=grad;ctx.globalAlpha=.25;ctx.fill();ctx.globalAlpha=1;
  ctx.textAlign='center';
  axes.forEach((v,i)=>{
    ctx.fillStyle=grad;
    ctx.beginPath();ctx.arc(...point(i,v*1.2),4,0,2*Math.PI);ctx.fill();
    const [x,y]=point(i,166);
    ctx.fillStyle=light?'#23324d':'#e7efff';ctx.font='16px "Microsoft YaHei",sans-serif';
    ctx.fillText(labels[i],x,y);
    ctx.font='bold 18px "Segoe UI", sans-serif';ctx.fillStyle=light?'#0870bc':'#79dbff';
    ctx.fillText(Math.round(v),x,y+23);
  });
}
function refreshChart(){
  if(view!=='report')return;
  const ctx=$('.chart').getContext('2d');
  ctx.setTransform(2,0,0,2,0,0);
  ctx.clearRect(0,0,450,400);
  drawChart(ctx,selectedReport.axes,axesFor(selectedReport),document.documentElement.dataset.mode==='light');
}
function highlight(r){
  if(r.attempts<27)return '已作答 '+r.attempts+' / 27 题';
  if(r.right===27)return '全部答对';
  if(!r.right)return '本次没有答对的题目';
  const best=Math.max(...r.axes);
  const strongest=axesFor(r).filter((_,i)=>r.axes[i]===best);
  return strongest.length<=2?strongest.join('、')+'得分最高':'有 '+strongest.length+' 个维度并列最高分';
}
function exportImage(){
  const r=selectedReport;
  const canvas=document.createElement('canvas');
  canvas.width=1200;canvas.height=1600;
  const c=canvas.getContext('2d');
  c.scale(2,2);
  const bg=c.createLinearGradient(0,0,600,800);bg.addColorStop(0,'#142c50');bg.addColorStop(1,'#090d20');
  c.fillStyle=bg;c.fillRect(0,0,600,800);
  function line(text,y,size,fill='#f0f5ff'){
    c.textAlign='center';c.fillStyle=fill;c.font='bold '+size+'px "Segoe UI","Microsoft YaHei", sans-serif';c.fillText(text,300,y,548);
  }
  line('HumanBench    /    人脑算力测试',55,21,'#94c9ff');
  line(r.name+' 的六维报告',108,27);
  line(r.params.toFixed(1)+' B',190,66,'#76ddff');
  line('综合分 '+r.mean.toFixed(1)+'     ·     答对 '+r.right+'/27     ·     用时 '+fmt(r.total),237,18);
  c.save();c.translate(75,270);drawChart(c,r.axes,axesFor(r));c.restore();
  line(highlight(r)+'    ·    '+new Date(r.date).toLocaleDateString('zh-CN'),720,16,'#adc3df');
  line('仅供娱乐，不代表真实智力水平     /     Etherealnymph',765,15,'#8aa2c0');
  const a=document.createElement('a');a.download='HumanBench-'+r.date+'.png';a.href=canvas.toDataURL();a.click();
}
function review(q,i,r){
  const choice=r?.choice,ok=choice===q.answer;
  const describe=v=>q.tiles?matrix(v):escapeText(v);
  const status=!r?'未作答':choice===null?'已跳过':ok?'正确':'错误';
  return `<details><summary>第 ${i+1} 题 · ${escapeText(q.task || previousAxes[q.dim])}　<span class="${ok?'correct':'wrong'}">${status}</span></summary>
    <p>${escapeText(q.prompt)}</p>${material(q)}
    <p>你的答案　${choice==null?'—':describe(choice)}　<span class="dim">${r?(r.ms/1000).toFixed(1)+' 秒':''}</span></p>
    <p class="correct">正确答案　${describe(q.answer)}</p><p class="dim">${escapeText(q.why)}</p></details>`;
}
function report(r){
  screen('report');selectedReport=r;
  const stats=[['综合分',r.mean.toFixed(1)],['答对',r.right+' / 27'],['已作答',r.attempts+' / 27'],['用时',fmt(r.total)]];
  const label=r.axes.map((x,i)=>axesFor(r)[i]+' '+Math.round(x)).join('，');
  main.innerHTML=`<section class="report">
    <div class="bar">${button('home',icon('back')+'返回首页')}<small>${new Date(r.date).toLocaleString('zh-CN')}</small></div>
    <div class="panel"><h2>${escapeText(r.name)} 的六维报告${r.paper[0].task?'':' · 旧版'}</h2>
    <div class="result"><div><div class="label" style="display:block;margin-top:1rem">趣味换算 · 大模型参数量</div>
    <div class="score">${r.params.toFixed(1)} B</div>
    <div class="stats">${stats.map(([k,v])=>`<div><span class="dim">${k}</span><strong>${v}</strong></div>`).join('')}</div>
    <p class="dim">${r.attempts<27?'有 '+(27-r.attempts)+' 道题跳过或未答，按 0 分计。':highlight(r)+'。'}</p>
    </div><canvas class="chart" role="img" aria-label="${label}" width="900" height="800"></canvas></div>
    <div class="actions">${button('export',icon('save')+'保存成绩图','primary')}${button('home','返回首页','secondary')}</div>
    <p class="note">${local?'仅供娱乐，不代表真实智力水平':'当前无法保存记录，请下载成绩图。'}</p>
    <div class="bar" style="margin:2rem 0 1rem"><h3>逐题解析</h3>
    ${r.right<27?'<label><input type="checkbox" id="missed"> 隐藏答对的题</label>':''}</div>
    ${r.paper.map((q,i)=>review(q,i,r.answers[i])).join('')}</div></section>`;
  if($('#missed')) $('#missed').onchange=e=>{
    document.querySelectorAll('.report details').forEach((el,i)=>{
      el.hidden=e.target.checked && r.answers[i]?.choice===r.paper[i].answer;
    });
  };
  refreshChart();
}
function ranking(){
  const items=state.records.map((r,id)=>({r,id})).sort((a,b)=>b.r.params-a.r.params||a.r.total-b.r.total);
  const rows=items.map(({r,id},i)=>button('record'+id,
    `<b>${i+1}</b><span>${escapeText(r.name)}<small>${r.paper[0].task?'':'旧版 · '}${new Date(r.date).toLocaleString('zh-CN')} · ${fmt(r.total)}</small></span><strong>${r.params.toFixed(1)} B</strong>${icon('arrow')}`,'row rank')).join('');
  modal('本机排行榜',rows?'<p>最近 20 份报告，点击任意一条查看详情。</p>'+rows:'<p>还没有成绩。交卷后，报告会出现在这里。</p>');
}
function confirmAction(title,text,id,action){
  modal(title,`<p>${text}</p><div class="actions">${button('close','取消','secondary')}${button(id,action,'primary')}</div>`);
}
const actions={
  close:()=>dialog.close(), home, help:rules, rank:ranking, settings,
  dice:()=>{const n=$('#nickname');let v=randomName();while(v===n.value)v=randomName();n.value=v},
  continue:quiz,
  restart:()=>confirmAction('重新开始？','未交卷的进度将被替换，历史报告会保留。','reset','重新开始'),
  reset:()=>{state.active=null;home()},
  skip:()=>answer(null),
  submit:()=>confirmAction('提前交卷？','还有 '+(27-state.active.answers.length)+' 道题未完成。交卷后无法续答，未答题按 0 分计。','finish','确认交卷'),
  finish, last:()=>report(state.records[0]),export:exportImage
};
document.addEventListener('click',e=>{
  const action=e.target.closest('[data-action]')?.dataset.action;
  if(!action||locked&&view==='quiz')return;
  if(action.startsWith('choose'))answer(Number(action.slice(6)));
  else if(action.startsWith('record'))report(state.records[Number(action.slice(6))]);
  else actions[action]?.();
});
document.addEventListener('keydown',e=>{
  if(view!=='quiz'||dialog.open||locked||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  const i='abcd1234'.indexOf(e.key.toLowerCase());
  if(i!==-1)answer(i%4);
});
document.addEventListener('visibilitychange',()=>{lastTick=performance.now();if(view==='quiz')save()});
window.addEventListener('pagehide',()=>{if(view==='quiz')save()});
dialog.addEventListener('close',()=>{lastTick=performance.now()});
applySettings(); home();
