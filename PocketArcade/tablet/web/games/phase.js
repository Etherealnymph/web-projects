'use strict';
(() => {
const types=[1,-1,2,-2];
const levels=[{n:7,counts:[2,2,2,2]},{n:9,counts:[4,4,4,4]},{n:11,counts:[7,7,7,7]}];
function around(i,n){
  const x=i%n,y=Math.floor(i/n),out=[];
  for(let r=Math.max(0,y-1);r<=Math.min(n-1,y+1);r++)
    for(let c=Math.max(0,x-1);c<=Math.min(n-1,x+1);c++)
      if(r!==y||c!==x)out.push(r*n+c);
  return out;
}
function plant(n,counts,first){
  const safe=new Set([first,...around(first,n)]),board=Array(n*n).fill(0);
  const pool=board.map((_,i)=>i).filter(i=>!safe.has(i));
  for(let k=0;k<counts.length;k++){
    for(let j=0;j<counts[k];j++){
      const m=Math.floor(Math.random()*pool.length);
      board[pool[m]]=types[k];
      pool[m]=pool[pool.length-1];
      pool.pop();
    }
  }
  return board;
}
function radical(q){
  const x=Math.abs(q),suffix=q<0?'i':'';
  if(!x)return '0';
  let f=Math.floor(Math.sqrt(x));
  while(x%(f*f))f--;
  const d=x/(f*f);
  if(d===1)return (f===1&&suffix?'':String(f))+suffix;
  return (f===1?'':String(f))+'√'+d+suffix;
}
function read(board,i,n,hyper){
  let a=0,b=0,r=0,v=0;
  for(const j of around(i,n)){
    const t=board[j];
    if(Math.abs(t)===1){r++;a+=t;}
    if(Math.abs(t)===2){v++;b+=t/2;}
  }
  const q=a*a+(hyper?-1:1)*b*b;
  return {a,b,r,v,q,label:r+v?radical(q):''};
}
function canOpen(clue,flags,i,n,hyper){
  if(!clue.label)return false;
  const {r,v}=read(flags,i,n,hyper);
  return r===clue.r&&v===clue.v||(!hyper&&v===clue.r&&r===clue.v);
}
// TEST_HOOK
const key='PocketArcade.phase.mode';
let pref;
try{pref=JSON.parse(localStorage.getItem(key));}catch{}
const help=[
  '翻开所有安全格就赢。第一步和周围一圈都安全。只有空白会自动展开，数字 0 旁边一定有雷！',
  '周围八格的雷分两组。实轴上 +1 和 −1 抵消，另一轴上 +i 和 −i 抵消。分别记下两组相加后的系数 a 和 b。',
  '复数模式读 √(a² + b²)，例如 +1 和 +i 得 √2。双曲模式用 ±j，读 √(a² − b²)，例如 +1 和 +j 得 0，单个 −j 得 i。',
  '选底部符号再点格子插旗，同一符号再点可撤旗。右键或长按也能循环切换。符号下方是该种雷的预计余量。',
  '翻开模式下，点已开的数字可尝试展开周围。系统核对两组旗的数量，忽略正负号，复数模式允许两组数量互换。位置标错仍会触雷。',
  '每局有三次探针。选探针再点一个数字，可看四种雷各有几枚。带亮点的格子可免费复查。'
].join('\n\n');

window.register('phase',help,start);
function start(g){
  const validPrefs=s=>s&&Number.isInteger(s.level)&&!!levels[s.level]&&typeof s.hyper==='boolean';
  const valid=s=>{
    if(!validPrefs(s))return false;
    const {n,counts}=levels[s.level],grid=x=>Array.isArray(x)&&x.length===n*n;
    const marks=x=>grid(x)&&x.every(t=>t===0||types.includes(t));
    return marks(s.board)&&marks(s.flags)&&types.every((t,k)=>s.board.filter(v=>v===t).length===counts[k])&&
      grid(s.open)&&s.open.every((v,i)=>v===0||v===1&&!s.board[i]&&!s.flags[i])&&s.open.includes(1)&&
      Array.isArray(s.scans)&&s.scans.length<=3&&s.scans.every(i=>Number.isInteger(i)&&s.open[i]===1);
  };
  const saved=g.restore(valid);
  const {level,hyper}=saved||(validPrefs(pref)?pref:{level:0,hyper:false});
  const {n,counts}=levels[level],total=counts.reduce((a,b)=>a+b),goal=n*n-total;
  const state=saved||{level,hyper,board:null,flags:Array(n*n).fill(0),open:Array(n*n).fill(0),scans:[]};
  const {flags,open,scans}=state,axis=hyper?'j':'i',symbols=['+1','−1','+'+axis,'−'+axis];
  const name=t=>symbols[types.indexOf(t)];
  const readout=i=>read(state.board,i,n,hyper);
  const shell=document.createElement('section');
  shell.className='ph-shell';
  shell.style.setProperty('--ph-n',n);
  let tool=0,pending=null,lastScan=-1,hit=-1,finished=false;
  const radio=(attr,options,chosen)=>options.map((text,i)=>'<button data-'+attr+'="'+i+'" aria-pressed="'+(i===chosen)+'">'+text+'</button>').join('');
  shell.innerHTML=
    '<div class="ph-settings">'+
      '<div class="opt" role="group" aria-label="运算模式">'+radio('ph-mode',['复数','双曲'],+hyper)+'</div>'+
      '<div class="opt" role="group" aria-label="雷区尺寸">'+radio('ph-level',levels.map(l=>l.n+'×'+l.n),level)+'</div>'+
    '</div>'+
    '<div class="ph-confirm" hidden><span>换局会清除本局进度</span><button data-ph-cancel>取消</button><button data-ph-new>换局</button></div>'+
    '<div class="ph-console">'+
      '<div class="ph-dial"><span><b class="ph-pulse"></b><strong class="ph-count"></strong></span><span class="ph-formula">√(a² '+(hyper?'−':'+')+' b²)</span><span class="ph-left"></span></div>'+
      '<div class="ph-field" role="group" aria-label="相位雷区"></div>'+
    '</div>'+
    '<div class="ph-tools" role="group" aria-label="操作工具">'+
      '<button data-ph-tool="0">翻开</button>'+
      types.map((t,k)=>'<button data-ph-tool="'+t+'" class="ph-t'+k+'"><b>'+symbols[k]+'</b><small></small></button>').join('')+
      '<button data-ph-tool="3">探针 <small></small></button>'+
    '</div>'+
    '<div class="ph-notes"><span class="ph-note" aria-live="polite"></span><button class="ph-guide" aria-expanded="false">线索图解</button></div>'+
    '<div class="ph-demo" hidden><div class="ph-sample" aria-hidden="true"></div><div class="ph-explain"></div></div>';
  g.root.append(shell);
  const $=selector=>shell.querySelector(selector),field=$('.ph-field'),legend=$('.ph-note');
  const btns=[...shell.querySelectorAll('[data-ph-tool]')];
  const cells=open.map((_,i)=>{
    const c=document.createElement('button');
    c.dataset.phCell=i;
    field.append(c);
    return c;
  });
  const tone=t=>' ph-t'+types.indexOf(t);
  const corner=hyper?'0':'√2';
  const sample=[corner,1,corner,-2,'0',2,corner,-1,corner];
  $('.ph-sample').innerHTML=sample.map(t=>typeof t==='number'?'<b class="'+tone(t)+'">'+name(t)+'</b>':'<span>'+t+'</span>').join('');
  $('.ph-explain').innerHTML='<b>为什么中间是 0？</b>两组雷各自正负相消。左上角只有 +1 和 −'+axis+'，所以读作 '+(hyper?'√(1² − 1²) = 0':'√(1² + 1²) = √2')+'。<br>空白才表示周围无雷。';
  const pos=i=>(Math.floor(i/n)+1)+' 行 '+(i%n+1)+' 列';
  function paint(i){
    const c=cells[i],t=state.board?.[i],flag=flags[i],clue=open[i]?readout(i):null;
    let cls='',txt='',aria='';
    if(finished&&t){
      txt=name(t);
      cls='mine'+tone(t)+(i===hit?' hit':flag===t?' correct':flag?' wrong':'');
      aria='雷 '+txt+(flag?'，标记 '+name(flag):'，未标');
    }else if(flag){
      cls='marked'+tone(flag)+(finished?' false':'');
      txt=name(flag);aria=(finished?'误标 ':'标记 ')+txt;
    }else if(clue){
      txt=clue.label;
      cls='opened '+(!txt?'clear':!clue.q?'zero':clue.q<0?'imag':txt.includes('√')?'root':clue.q===1?'unit':'real');
      if(txt.length>2)cls+=' long';
      if(txt.length>3)cls+=' longer';
      if(scans.includes(i))cls+=' scanned';
      if(lastScan===i)cls+=' target';
      aria=(txt?'线索 '+txt:'周围无雷')+(scans.includes(i)?'，已探测':'');
    }else{cls=finished?'safe':'covered';aria=finished?'安全':'未翻开';}
    c.className='ph-cell '+cls;
    c.textContent=txt;
    c.setAttribute('aria-label',pos(i)+'，'+aria);
    c.title=aria;
  }
  function tools(){
    for(const b of btns){
      const t=+b.dataset.phTool,k=types.indexOf(t);
      b.setAttribute('aria-pressed',t===tool);
      if(k!==-1){
        const left=counts[k]-flags.filter(f=>f===t).length;
        b.querySelector('small').textContent='余 '+left;
        b.setAttribute('aria-label','标记 '+name(t)+'，预计剩余 '+left);
      }else if(t===3){
        b.querySelector('small').textContent=(3-scans.length)+' 次';
        b.setAttribute('aria-label','探针，剩余 '+(3-scans.length)+' 次');
      }
    }
    $('.ph-left').textContent='余雷 '+(total-flags.filter(Boolean).length);
  }
  function progress(){
    const cleared=open.reduce((a,b)=>a+b,0);
    $('.ph-count').textContent='已开 '+cleared+' / '+goal;
    g.score(cleared*10);
    return cleared;
  }
  function guide(){
    if(tool===3)g.status(scans.length<3?'点一个数字，探测周围的四种雷各有几枚':'探针已用完，点带亮点的数字可复查');
    else if(tool)g.status('标记 '+name(tool)+'　·　点同类旗可撤销');
    else g.status(!state.board?'任选一格开始，首击和周围一圈都安全':'点数字可快速展开，标错位置会触雷');
    if(lastScan===-1)legend.textContent=state.board?'空白无雷，0 旁有雷':'正负雷可以相消，0 旁有雷';
  }
  function choose(t){
    if(!state.board&&t!==0){g.status('先翻开一格，再标记或使用探针');return;}
    tool=t;tools();guide();
  }
  function inspect(i){
    if(!open[i]||!readout(i).label){g.status('请点已翻开的数字，包括 0');return;}
    if(!scans.includes(i)){
      if(scans.length===3){g.status('探针已用完，点带亮点的数字可复查');return;}
      scans.push(i);g.checkpoint(state);
    }
    const prev=lastScan;
    lastScan=i;
    if(prev!==-1)paint(prev);
    paint(i);
    tool=0;tools();
    const {a,b,label}=readout(i);
    g.status('线索 '+label+'　·　a = '+a+'，b = '+b+'　·　翻开模式');
    const group=around(i,n).map(j=>state.board[j]);
    legend.innerHTML=types.map((t,k)=>'<b class="ph-t'+k+'">'+name(t)+' × '+group.filter(v=>v===t).length+'</b>').join('');
    g.sound(970);
  }
  function mark(i,t){
    if(!state.board){g.status('先翻开一格，首击周围安全');return;}
    if(open[i]){g.status('选“翻开”之后可点数字展开');return;}
    flags[i]=flags[i]===t?0:t;
    paint(i);tools();guide();
    if(flags[i])g.status('已标 '+name(flags[i])+'　·　再点撤旗，长按换旗');
    else g.status('已撤旗　·　'+(tool?'选“翻开”继续排雷':'点数字可尝试展开'));
    g.sound(flags[i]?'pop':'tap');g.checkpoint(state);
  }
  function finish(){
    finished=true;
    let exact=0,other=0,miss=0,extra=0;
    state.board.forEach((t,i)=>{
      if(t){
        if(!flags[i])miss++;
        else if(flags[i]===t)exact++;
        else other++;
      }else if(flags[i])extra++;
      paint(i);
    });
    const win=hit===-1;
    if(win)g.score(goal*10+exact*15+(3-scans.length)*30+100);
    g.status('雷面已揭晓　·　绿色为标对，橙色为类型有误，叉号为误标');
    legend.textContent='标对 '+exact+' 枚，未标 '+miss+' 枚';
    for(const b of shell.querySelectorAll('button'))b.disabled=true;
    g.end(win,(win?'安全格全部翻开！':pos(hit)+' 触到了 '+name(state.board[hit])+' 雷。')+
      '标对 '+exact+' 枚，类型有误 '+other+' 枚，漏标 '+miss+' 枚，误标安全格 '+extra+' 个。');
  }
  function reveal(i){
    if(flags[i]){g.status('这里已插旗。先撤旗再翻开');return;}
    if(!state.board)state.board=plant(n,counts,i);
    let queue=[i];
    if(open[i]){
      const c=readout(i);
      if(!c.label){g.status('这是空白格，周围没有雷');return;}
      if(!canOpen(c,flags,i,n,hyper)){
        g.status('旗数不匹配，可用探针查看雷数');return;
      }
      queue=around(i,n).filter(j=>!open[j]&&!flags[j]);
      if(!queue.length){g.status('周围已全部处理');return;}
    }
    let changed=0;
    while(queue.length){
      const j=queue.pop();
      if(open[j]||flags[j])continue;
      if(state.board[j]){hit=j;break;}
      open[j]=1;changed++;paint(j);
      if(!readout(j).label)queue.push(...around(j,n));
    }
    const cleared=progress();
    if(hit!==-1||cleared===goal)return finish();
    guide();g.sound(changed>1?'pop':'tap');g.checkpoint(state);
  }
  function cycle(i){
    mark(i,types[types.indexOf(flags[i])+1]||0);
  }
  function reset(next){
    pref=next;
    try{localStorage.setItem(key,JSON.stringify(pref));}catch{}
    g.restart();
  }
  function ask(next){
    if(next.level===level&&next.hyper===hyper)return;
    if(!state.board)return reset(next);
    pending=next;
    const panel=$('.ph-confirm');
    panel.hidden=false;
    $('.ph-settings').hidden=true;
    const size=levels[next.level].n;
    panel.querySelector('span').textContent='换成'+(next.hyper?'双曲':'复数')+' '+size+'×'+size+'？本局将结束';
    panel.querySelector('[data-ph-cancel]').focus({preventScroll:true});
  }
  function cancel(){
    pending=null;$('.ph-confirm').hidden=true;$('.ph-settings').hidden=false;
  }
  let hold=null,skip=-1;
  const cellIndex=e=>e.target.closest('[data-ph-cell]')?.dataset.phCell;
  g.on(shell,'click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if(pending){
      if(d.phNew!==undefined)reset(pending);
      else cancel();
      return;
    }
    if(d.phMode!==undefined)ask({level,hyper:d.phMode==='1'});
    if(d.phLevel!==undefined)ask({level:+d.phLevel,hyper});
    if(d.phTool!==undefined)choose(tool===+d.phTool?0:+d.phTool);
    if(b.classList.contains('ph-guide')){
      const demo=$('.ph-demo');
      demo.hidden=!demo.hidden;
      b.setAttribute('aria-expanded',!demo.hidden);
      b.textContent=demo.hidden?'线索图解':'收起图解';
      if(!demo.hidden)demo.scrollIntoView({block:'nearest'});
    }
    if(d.phCell===undefined)return;
    const i=+d.phCell;
    if(skip===i&&e.detail!==0){skip=-1;return;}
    if(tool===3)inspect(i);
    else if(tool)mark(i,tool);
    else reveal(i);
  });
  g.on(field,'contextmenu',e=>{
    e.preventDefault();
    const i=cellIndex(e);
    if(i!==undefined&&!pending&&e.pointerType!=='touch'&&!hold&&skip!==+i)cycle(+i);
  });
  g.on(field,'pointerdown',e=>{
    skip=-1;
    const i=cellIndex(e);
    if(i===undefined||e.button!==0||!e.isPrimary||e.pointerType==='mouse'||pending||open[+i])return;
    const press=hold={i:+i,x:e.clientX,y:e.clientY,id:e.pointerId};
    g.after(()=>{
      if(hold!==press)return;
      skip=press.i;cycle(press.i);
    },420);
  });
  g.on(field,'pointermove',e=>{
    if(hold&&hold.id===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10){
      skip=hold.i;hold=null;
    }
  });
  for(const event of ['pointerup','pointercancel'])
    g.on(window,event,e=>{if(hold?.id===e.pointerId)hold=null;});
  g.on(window,'blur',()=>{hold=null;skip=-1;});
  g.on(field,'keydown',e=>{
    if(pending)return;
    const i=+cellIndex(e),x=i%n;
    if(e.key.toLowerCase()==='f'){e.preventDefault();if(!e.repeat)cycle(i);return;}
    const dst={ArrowLeft:x?i-1:i,ArrowRight:x<n-1?i+1:i,ArrowUp:i-n,ArrowDown:i+n}[e.key];
    if(dst!==undefined){e.preventDefault();cells[dst]?.focus();}
  });
  for(let i=0;i<cells.length;i++)paint(i);
  tools();progress();guide();
}
})();
