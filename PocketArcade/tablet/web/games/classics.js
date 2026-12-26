(() => {
'use strict';
const seq = (n, f = i => i) => Array.from({length:n}, (_,i) => f(i));
const choose = a => a[Math.floor(Math.random()*a.length)];
function mix(a) {
  for (let i=a.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}
const offsets = [[0,-1],[1,0],[0,1],[-1,0]];
const arrow = ['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
function neighbor(i,d,n,h=n) {
  const x=i%n+offsets[d][0],y=Math.floor(i/n)+offsets[d][1];
  return x<0||x>=n||y<0||y>=h ? -1 : y*n+x;
}
const around = (i,n,h=n) => seq(4,d=>neighbor(i,d,n,h)).filter(j=>j>=0);
function node(parent, cls, tag='div', label='') {
  const el=document.createElement(tag);
  el.className=cls;
  el.textContent=label;
  parent.appendChild(el);
  return el;
}
function button(parent,label,fn,cls='') {
  const b=node(parent,'gbtn cx-btn '+cls,'button',label);
  b.type='button';
  b.onclick=fn;
  return b;
}
const row = g => node(g.root,'grow cx-row');
function arrive(el,x,y,duration=120) {
  if(!el || !el.animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  el.animate([{transform:'translate('+x+'%,'+y+'%)',opacity:.75},{transform:'none',opacity:1}],
    {duration,easing:'ease-out'});
}
function level(g,id,labels) {
  const key='pocket.classics.'+id;
  let picked=0;
  try {picked=Number(localStorage.getItem(key))||0;} catch {}
  if(!labels[picked]) picked=0;
  const bar=node(g.root,'cx-level');
  if(labels.length>3) bar.classList.add('cx-long');
  labels.forEach((label,i)=>{
    const btn=node(bar,i===picked?'cx-active':'','button',label);
    btn.setAttribute('aria-pressed',String(i===picked));
    btn.onclick=()=>{
      if(i===picked) return;
      try {localStorage.setItem(key,i);} catch {}
      g.restart();
    };
  });
  return picked;
}
function grid(g,kind,n,height=n,size=410,vh=56) {
  const el=node(g.root,'cx-grid cx-'+kind);
  el.style.cssText='--n:'+n+';--h:'+height+';--width:'+size+'px;--limit:'+vh+'vh';
  const cells=seq(n*height,i=>{
    const c=node(el,'','button');
    c.dataset.index=i;
    c.setAttribute('aria-label',(Math.floor(i/n)+1)+' 行 '+(i%n+1)+' 列');
    c.addEventListener('contextmenu',e=>e.preventDefault());
    return c;
  });
  return {el,cells};
}
function directions(g,board,act,pad=true) {
  g.on(window,'keydown',e=>{
    const d=arrow.indexOf(e.key);
    if(d<0||e.altKey||e.ctrlKey) return;
    e.preventDefault();
    act(d);
  });
  let start;
  g.on(board,'pointerdown',e=>{
    start=[e.clientX,e.clientY];
  });
  g.on(board,'pointercancel',()=>start=null);
  g.on(board,'pointerup',e=>{
    if(!start) return;
    const x=e.clientX-start[0],y=e.clientY-start[1];
    start=null;
    if(Math.max(Math.abs(x),Math.abs(y))<16) return;
    act(Math.abs(x)>Math.abs(y)?x<0?3:1:y<0?0:2);
    const suppress=ev=>{ev.stopImmediatePropagation();ev.preventDefault();};
    board.addEventListener('click',suppress,{capture:true,once:true});
    g.after(()=>board.removeEventListener('click',suppress,true),180);
  });
  if(pad) {
    const r=row(g);
    r.classList.add('cx-pad');
    [3,0,2,1].forEach(d=>button(r,'↑→↓←'[d],()=>act(d)));
    return r;
  }
}
const sprite = (body,w=32) => '<svg viewBox="0 0 '+w+' '+w+'" aria-hidden="true">'+body+'</svg>';
const flag=sprite('<path fill="#303058" d="M13 4h3v21h-3zm-4 19h12v3H9zm-3 3h18v3H6z"/><path fill="#ff4b6c" d="M16 4h12v11H16z"/><path fill="#ce3459" d="M24 15h4l-4 4z"/>');
const mine=sprite('<path stroke="#23233c" stroke-width="3" d="M16 1v30M1 16h30M5 5l22 22M5 27L27 5"/><circle cx="16" cy="16" r="10" fill="#23233c"/><path d="M11 10h5v4h-5z" fill="white"/>');

window.register('mines','点开安全格，数字表示周围八格中的雷数。右键、长按或切换插旗可标雷。周围旗数与数字相等时，点数字可一次翻开相邻格，标错也会触雷。',g=>{
  const diff=level(g,'mines',['轻松 9×9','进阶 12×12','专家 16×16']);
  const n=[9,12,16][diff],count=[10,24,45][diff],size=n*n;
  const {el,cells}=grid(g,'mines',n,n,490,56);
  const actions=row(g);
  let planting=false,started=false,done=false,exposed=0,held=-1,touch=null;
  const bombs=new Set(),flags=new Set(),seen=new Set();
  const mark=button(actions,'插旗',()=>{
    planting=!planting;
    mark.classList.toggle('primary',planting);
    mark.innerHTML=flag+(planting?'插旗中':'插旗');
    mark.setAttribute('aria-pressed',String(planting));
    update();
  });
  mark.insertAdjacentHTML('afterbegin',flag);
  const tally=node(actions,'cx-tally','span');
  const nearby=seq(size,i=>seq(9,k=>i+(Math.floor(k/3)-1)*n+k%3-1)
    .filter(j=>j!==i&&j>=0&&j<size&&Math.abs(i%n-j%n)<=1));
  const adj=new Array(size).fill(0);
  function save(){
    if(!done)g.checkpoint?.({diff,bombs:[...bombs],flags:[...flags],seen:[...seen]});
  }
  function showCell(p){
    const val=adj[p],c=cells[p];
    c.className='cx-open';
    c.dataset.num=val;
    c.textContent=val||'';
    c.setAttribute('aria-label',val?'周围有 '+val+' 颗雷':'安全');
  }
  const saved=g.restore?.(v=>{
    const valid=a=>Array.isArray(a)&&a.length===new Set(a).size&&a.every(x=>Number.isInteger(x)&&x>=0&&x<size);
    return v.diff===diff&&valid(v.bombs)&&valid(v.flags)&&valid(v.seen)&&v.flags.length<=count&&
      (v.bombs.length===count||(!v.bombs.length&&!v.seen.length))&&v.seen.length<size-count&&
      v.seen.every(x=>!v.bombs.includes(x)&&!v.flags.includes(x));
  });
  if(saved){
    for(const b of saved.bombs){bombs.add(b);nearby[b].forEach(j=>adj[j]++);}
    for(const i of saved.flags){
      flags.add(i);cells[i].innerHTML=flag;cells[i].setAttribute('aria-pressed','true');
    }
    for(const i of saved.seen){seen.add(i);showCell(i);}
    exposed=seen.size;started=bombs.size>0;g.score(exposed*10);
  }
  function update() {
    tally.textContent='雷 '+(count-flags.size)+'　安全格 '+exposed+'/'+(size-count);
    g.status(planting?'插旗模式 · 再点已插旗的格子可拔旗':started?'点数字快速展开 · 右键或长按插旗':'首击安全 · 右键或长按插旗');
  }
  let focused=-1;
  function preview(i){
    if(focused===i)return;
    if(focused>=0)nearby[focused].forEach(k=>cells[k].classList.remove('cx-neighbor'));
    focused=i;
    if(i<0||done||!seen.has(i)||!adj[i]||planting)return;
    for(const k of nearby[i])if(!seen.has(k)&&!flags.has(k))cells[k].classList.add('cx-neighbor');
  }
  function setFlag(i) {
    preview(-1);
    if(done||seen.has(i)) return;
    if(flags.has(i)) flags.delete(i);
    else if(flags.size===count){g.status('旗子已用完，点一面旗子收回');return;}
    else flags.add(i);
    cells[i].innerHTML=flags.has(i)?flag:'';
    cells[i].setAttribute('aria-pressed',String(flags.has(i)));
    if(flags.has(i))arrive(cells[i].firstChild,0,-26);
    g.sound('tap'); update(); save();
  }
  function flip(i) {
    preview(-1);
    if(done) return;
    if(planting&&!seen.has(i)) return setFlag(i);
    if(flags.has(i)) return;
    if(!started) {
      mix(seq(size).filter(j=>j!==i&&!nearby[i].includes(j))).slice(0,count).forEach(b=>{
        bombs.add(b);nearby[b].forEach(j=>adj[j]++);
      });
      started=true;
    }
    const stack=[i];
    if(seen.has(i)) {
      if(!adj[i]||nearby[i].filter(j=>flags.has(j)).length!==adj[i]) {
        g.status('周围的旗数与数字相等，就能快速展开');return;
      }
      stack.push(...nearby[i]);
    }
    while(stack.length) {
      const p=stack.pop();
      if(flags.has(p)||seen.has(p)) continue;
      if(bombs.has(p)) {
        done=true;
        bombs.forEach(b=>{
          cells[b].className=b===p?'cx-blast':'cx-reveal';
          cells[b].innerHTML=mine;
        });
        flags.forEach(f=>{if(!bombs.has(f))cells[f].className='cx-blast';});
        g.score(exposed*10);
        g.end(false,'触雷了，已排查 '+exposed+' 个安全格');return;
      }
      seen.add(p);exposed++;
      showCell(p);
      if(adj[p]===0) stack.push(...nearby[p]);
    }
    update();
    g.score(exposed*10);g.sound('pop');
    if(exposed===size-count) {
      done=true;
      bombs.forEach(b=>{cells[b].innerHTML=flag;});
      g.score(exposed*10+Math.max(50,600*(diff+1)-Math.floor(g.elapsed())));
      g.end(true,'已避开全部 '+count+' 颗雷');
    }else save();
  }
  cells.forEach((c,i)=>{
    c.onpointerenter=e=>{if(e.pointerType==='mouse'&&seen.has(i))preview(i);};
    c.onclick=()=>{if(held===i){held=-1;return;}flip(i);};
    c.onpointerdown=e=>{
      held=-1;
      touch=null;
      if(e.button===2){setFlag(i);return;}
      if(seen.has(i))preview(i);
      if(e.pointerType!=='mouse'&&!seen.has(i)) {
        const token={};
        touch=token;
        g.after(()=>{if(touch===token){held=i;setFlag(i);}},420);
      }
    };
    c.onpointerleave=c.onpointerup=c.onpointercancel=()=>{touch=null;preview(-1);};
  });
  g.on(window,'blur',()=>{touch=null;preview(-1);});
  el.oncontextmenu=e=>e.preventDefault();
  update();
});

// Count solutions with a minimum-candidate search. Stop at the second one.
function solutions(a,limit=2) {
  const rows=new Uint16Array(9),cols=new Uint16Array(9),blocks=new Uint16Array(9);
  const blanks=[];
  let total=0;
  a.forEach((v,i)=>{
    const r=(i/9)|0,c=i%9,b=((r/3)|0)*3+((c/3)|0);
    if(v){rows[r]|=1<<v;cols[c]|=1<<v;blocks[b]|=1<<v;}
    else blanks.push([r,c,b]);
  });
  function search(k) {
    if(k===blanks.length){total++;return;}
    let index=k,bits=0,best=10;
    for(let j=k;j<blanks.length;j++) {
      const [r,c,b]=blanks[j],m=1022&~(rows[r]|cols[c]|blocks[b]);
      let count=0;
      for(let t=m;t;t&=t-1) count++;
      if(!count) return;
      if(count<best){best=count;index=j;bits=m;if(best===1)break;}
    }
    [blanks[k],blanks[index]]=[blanks[index],blanks[k]];
    const [r,c,b]=blanks[k];
    while(bits&&total<limit) {
      const bit=bits&-bits;bits-=bit;
      rows[r]|=bit;cols[c]|=bit;blocks[b]|=bit;
      search(k+1);
      rows[r]^=bit;cols[c]^=bit;blocks[b]^=bit;
    }
    [blanks[k],blanks[index]]=[blanks[index],blanks[k]];
  }
  search(0);
  return total;
}
window.register('sudoku','每行、每列、每个粗线九宫格都要填入 1 到 9，数字不能重复。点选空格后按数字，开启笔记可暂记候选数。红色表示重复。',g=>{
  const diff=level(g,'sudoku',['入门','进阶','困难']);
  const order=()=>mix([0,1,2]).flatMap(k=>mix([0,1,2]).map(i=>k*3+i));
  const rows=order(),cols=order(),nums=mix(seq(9,i=>i+1));
  const answer=rows.flatMap(r=>cols.map(c=>nums[(3*r+Math.floor(r/3)+c)%9]));
  const fixed=answer.slice();
  let count=81;
  for(const i of mix(seq(81))) {
    fixed[i]=0;
    if(solutions(fixed)>1) fixed[i]=answer[i];
    else if(--count===[42,33,27][diff]) break;
  }
  let a=fixed.slice(),notes=seq(81,()=>0),selected=a.indexOf(0),pencil=false,help=0;
  const peers=seq(81,i=>seq(81).filter(j=>i!==j&&(i%9===j%9||
    Math.floor(i/9)===Math.floor(j/9)||(Math.floor(i/27)===Math.floor(j/27)&&
    Math.floor(i%9/3)===Math.floor(j%9/3)))));
  const {cells}=grid(g,'sudoku',9,9,430,50);
  const pad=node(g.root,'cx-digits'),history=[];
  seq(9,i=>button(pad,i+1,()=>input(i+1)));
  const bar=row(g);
  const pen=button(bar,'笔记',()=>{pencil=!pencil;pen.classList.toggle('primary',pencil);draw();});
  button(bar,'清除',()=>input(0));
  const back=button(bar,'撤销',()=>{
    if(history.length) {[a,notes,selected]=history.pop();draw();}
  });
  const hint=button(bar,'提示',()=>{
    const i=a[selected]!==answer[selected]?selected:a.findIndex((v,j)=>v!==answer[j]);
    if(i>=0){selected=i;help++;input(answer[i],true);}
  });
  function draw() {
    back.disabled=!history.length;
    hint.disabled=help>=3;
    let conflicts=0;
    cells.forEach((c,i)=>{
      const conflict=a[i]&&peers[i].some(j=>a[j]===a[i]);
      c.setAttribute('aria-label',(Math.floor(i/9)+1)+' 行 '+(i%9+1)+' 列，'+(a[i]||'空'));
      c.className=[fixed[i]?'cx-fixed':'',peers[selected].includes(i)?'cx-peer':'',
        a[i]&&a[i]===a[selected]?'cx-match':'',i===selected?'cx-focus':'',conflict?'cx-error':''].join(' ');
      if(conflict) conflicts++;
      if(notes[i]&&!a[i]) c.innerHTML='<span>'+seq(9,k=>'<i>'+((notes[i]&(1<<(k+1)))?k+1:'')+'</i>').join('')+'</span>';
      else c.textContent=a[i]||'';
    });
    const correct=a.filter((v,i)=>v===answer[i]).length-count;
    g.status((conflicts?'有 '+conflicts+' 个重复数字':pencil?'笔记模式':'剩余 '+a.filter(v=>!v).length+' 格')+' · 提示剩余 '+(3-help)+' 次');
    g.score(Math.max(0,(a.filter(Boolean).length-count-conflicts)*20-help*40));
    if(correct===81-count) {
      g.score(correct*20-help*40+200*(diff+1));g.end(true,'九宫格填写正确，使用了 '+help+' 次提示');
    }
  }
  function input(k,force=false) {
    if(fixed[selected]) {g.status('请先选择未给定数字的格子');return;}
    history.push([a.slice(),notes.slice(),selected]);
    if(pencil&&k&&!force&&!a[selected]) notes[selected]^=1<<k;
    else {
      a[selected]=k;notes[selected]=0;
      if(k) peers[selected].forEach(j=>notes[j]&=~(1<<k));
    }
    g.sound('tap');draw();
  }
  cells.forEach((c,i)=>c.onclick=()=>{selected=i;draw();});
  g.on(window,'keydown',e=>{
    if(/^[0-9]$/.test(e.key)) input(+e.key);
    else if(['Backspace','Delete'].includes(e.key)) input(0);
    else if(arrow.includes(e.key)){
      e.preventDefault();
      const p=neighbor(selected,arrow.indexOf(e.key),9);
      if(p>=0){selected=p;draw();}
    }
  });
  draw();
});

window.register('slide','按从左往右、从上往下的顺序排好数字，空位留在右下。点击同一行或同一列的数字可整排移动，也可以滑动或使用方向键移动数字块。',g=>{
  const n=level(g,'slide',['3 × 3','4 × 4','5 × 5'])+3;
  const {el,cells}=grid(g,'slide',n);
  const a=seq(n*n,i=>(i+1)%(n*n)),history=[];
  let empty=n*n-1,last=-1,moves=0;
  function swap(j) {
    last=empty;
    [a[empty],a[j]]=[a[j],a[empty]];
    empty=j;
  }
  do {
    for(let k=0;k<n*n*10;k++) swap(choose(around(empty,n).filter(j=>j!==last)));
  } while(a.filter((v,i)=>v===i+1).length>=n*n/2);
  const bar=row(g);
  const undo=button(bar,'撤销',()=>{if(history.length)slide(history.pop(),true);});
  function draw() {
    let placed=0;
    cells.forEach((c,i)=>{
      c.textContent=a[i]||'';
      c.setAttribute('aria-label',a[i]?'数字 '+a[i]:'空位');
      c.className=!a[i]?'cx-empty':a[i]===i+1?'cx-set':'';
      if(a[i]===i+1) placed++;
    });
    undo.disabled=!history.length;
    g.score(placed*25);
    g.status('已走 '+moves+' 步 · '+placed+' / '+(n*n-1)+' 块归位');
    if(placed===n*n-1) {
      g.score(placed*25+Math.max(50,n*n*40-moves));
      g.end(true,'用 '+moves+' 步拼好数字方阵');
    }
  }
  function slide(i,back=false) {
    if(i<0||i===empty) return;
    const delta=i-empty;
    const step=Math.sign(delta)*(delta%n===0?n:Math.floor(i/n)===Math.floor(empty/n)?1:0);
    if(!step) return;
    if(!back) history.push(empty);
    moves+=back?-1:1;
    const moved=[];
    while(i!==empty){moved.push(empty);swap(empty+step);}
    g.sound('pop');draw();
    moved.forEach(j=>arrive(cells[j],100*(step%n),Math.trunc(step/n)*100));
  }
  cells.forEach((c,i)=>c.onclick=()=>slide(i));
  directions(g,el,d=>slide(neighbor(empty,(d+2)%4,n)),false);
  draw();
});

window.register('lights','点一盏灯，同时切换它与上下左右相邻灯的状态。让所有灯都熄灭即可过关。同一格点两次会抵消。',g=>{
  const n=4+level(g,'lights',['4 × 4','5 × 5','6 × 6']);
  const {cells}=grid(g,'lights',n);
  const board=seq(n*n,()=>0),left=new Set(),history=[];
  let helps=0;
  const bar=row(g);
  const undo=button(bar,'撤销',()=>{
    if(!history.length) return;
    toggle(history.pop());draw();
  });
  button(bar,'提示',()=>{
    const i=left.values().next().value;
    if(i===undefined)return;
    helps++;
    cells[i].classList.add('cx-help');g.status('试试点一下标记的灯');
  });
  function toggle(i) {
    [i,...around(i,n)].forEach(j=>board[j]^=1);
    if(left.has(i))left.delete(i);
    else left.add(i);
  }
  do {
    board.fill(0);left.clear();
    mix(seq(n*n)).slice(0,(n-2)*n-2).forEach(toggle);
  } while(board.reduce((a,b)=>a+b)<n);
  function draw() {
    undo.disabled=!history.length;
    cells.forEach((c,i)=>{
      c.className=board[i]?'cx-lit':'';
      c.setAttribute('aria-pressed',String(!!board[i]));
    });
    const count=board.filter(Boolean).length;
    g.status('还亮着 '+count+' 盏 · 已走 '+history.length+' 步');
    if(!count) {
      g.score(Math.max(10,n*n*30-history.length*5-helps*35));g.end(true,'用 '+history.length+' 步熄灭了所有灯');
    }
  }
  cells.forEach((c,i)=>c.onclick=()=>{history.push(i);toggle(i);g.sound(board[i]?560:380);draw();});
  draw();
});

window.register('merge','点击相连的相同数字。两枚合成升一级，三枚升两级，五枚升三级，八枚以上升四级。新数字会落到点击的位置或其下方。用完步数前合出目标数字。',g=>{
  const diff=level(g,'merge',['目标 7','目标 8','目标 9']),target=7+diff;
  const n=5,{cells}=grid(g,'merge',n);
  let a=seq(25,()=>1+Math.floor(Math.random()*3)),turn=30+diff*15,score=0,shuffle=2;
  const bar=row(g);
  const reset=button(bar,'洗牌 ×2',()=>{
    if(!shuffle)return;
    shuffle--;
    reset.textContent='洗牌 ×'+shuffle;
    reset.disabled=!shuffle;
    rearrange();g.sound('tap');draw();
  });
  function group(i) {
    const found=new Set([i]);
    for(const j of found) around(j,n).forEach(k=>{if(a[k]===a[i])found.add(k);});
    return found;
  }
  const stuck=()=>a.every((v,i)=>group(i).size===1);
  function rearrange() {
    for(let t=0;t<16;t++) {
      mix(a);
      if(!stuck())return;
    }
    const p=a.findIndex((v,i)=>a.indexOf(v)!==i);
    if(p>=0){const j=around(a.indexOf(a[p]),n)[0];[a[j],a[p]]=[a[p],a[j]];}
  }
  function draw(gain=0) {
    cells.forEach((c,i)=>{
      c.textContent=a[i];c.dataset.num=a[i];
      c.setAttribute('aria-label','数字 '+a[i]);
    });
    g.status('还剩 '+turn+' 步 · 目标 '+target+(gain?' · +'+gain:''));
    g.score(score);
  }
  function play(i) {
    const set=group(i);
    if(set.size<2){g.status('找两枚或更多相邻的相同数字');return;}
    const v=a[i]+(set.size>=8?4:set.size>=5?3:set.size>=3?2:1);
    const gain=set.size*(1<<v);
    score+=gain;turn--;
    set.forEach(k=>a[k]=0);a[i]=v;
    for(let x=0;x<n;x++) {
      const list=seq(n,y=>a[y*n+x]).filter(Boolean);
      for(let y=n-1;y>=0;y--) {
        const k=y*n+x,prev=a[k];
        a[k]=list.pop()||1+Math.floor(Math.random()*(v>=7?5:3));
        if(prev!==a[k])arrive(cells[k],0,-22,150);
      }
    }
    if(stuck()) rearrange();
    g.sound(set.size>=4?'good':'pop');draw(gain);
    if(v>=target||turn===0) g.end(v>=target,'最高数字 '+Math.max(...a)+'，累计 '+score+' 分');
  }
  if(stuck())rearrange();
  cells.forEach((c,i)=>c.onclick=()=>play(i));
  draw();
});

const pixelArt=[
  ['十字','00100','00100','11111','00100','00100'],
  ['王冠','10101','11111','11111','01110','01110'],
  ['房子','00100','01110','11111','11011','11011'],
  ['苹果','00000110','00001100','00111100','01111110','11111111','11111111','01111110','00100100'],
  ['礼物','01100110','01011010','11111111','00011000','11111111','11111111','11111111','11111111'],
  ['阴云','00000000','00111000','01111100','11111110','11111111','00000000','01010100','00000000'],
  ['小狗','0110000110','1111111111','1111111111','1101111011','1101111011','1111001111','0111001110','0011111100','0001101000','0000110000'],
  ['熊掌','0000110000','0110110110','0110110110','0000000000','0001111000','0011111100','0111111110','1111111111','1111111111','0111001110'],
  ['宝剑','0000110000','0001111000','0001111000','0001111000','0001111000','0111111110','0000110000','0000110000','0000110000','0001111000'],
  ['心愿','01010','11111','11111','01110','00100'],
  ['小树','00100','01110','11111','00100','00100'],
  ['咖啡','10100','01000','11111','11101','11111'],
  ['微笑','00000000','01100110','01100110','00000000','01000010','01111110','00111100','00000000'],
  ['蘑菇','00111100','01111110','11100111','11100111','11111111','00111100','00111100','00111100'],
  ['小猫','10000001','11000011','11111111','11111111','10111101','11100111','01111110','00111100'],
  ['宝石','0011111100','0111111110','1100110011','1111111111','0111111110','0011111100','0001111000','0000110000','0000000000','0000000000'],
  ['飞船','0000110000','0001111000','0011111100','0011001100','0011001100','0111111110','1111111111','1011111101','0001001000','0001001000'],
  ['兔子','0110000110','0110000110','0110000110','0111111110','1111111111','1101111011','1111001111','0111111110','0011111100','0011111100']
];
const runs = line=>line.join('').split(/0+/).map(s=>s.length).filter(Boolean).join(' ')||'0';
window.register('nonogram','数字按顺序表示每行或每列连续涂色的格数，色块之间至少留一格。拖动可连续涂色，切换标空或右键可记下空格。拼出隐藏图案即可。',g=>{
  const diff=level(g,'nonogram',['5 × 5','8 × 8','10 × 10']);
  const [name,...lines]=choose(pixelArt.filter(a=>a.length-1===[5,8,10][diff]));
  const n=lines.length,answer=Array.from(lines.join(''),Number);
  const ids=seq(2*n,k=>seq(n,i=>k<n?k*n+i:i*n+k-n));
  const clues=ids.map(index=>runs(index.map(j=>answer[j])));
  const box=node(g.root,'cx-nono-wrap');
  box.style.setProperty('--n',n);
  node(box,'cx-corner');
  const labels=[];
  seq(n,i=>labels[n+i]=node(box,'cx-clue cx-col','span',clues[n+i].replace(/ /g,'\n')));
  const cells=seq(n*n,i=>{
    if(i%n===0) labels[i/n]=node(box,'cx-clue','span',clues[i/n]);
    const c=node(box,'cx-pixel','button');
    c.dataset.index=i;
    c.setAttribute('aria-label',(Math.floor(i/n)+1)+' 行 '+(i%n+1)+' 列');
    if(i%n===5)c.style.borderLeft='2px solid var(--muted)';
    if(Math.floor(i/n)===5)c.style.borderTop='2px solid var(--muted)';
    return c;
  });
  let board=seq(n*n,()=>0),mark=false,ink=null,previous=-1,checks=0;
  const history=[];
  const bar=row(g);
  const mode=button(bar,'标空 ×',()=>{
    mark=!mark;mode.classList.toggle('primary',mark);mode.textContent=mark?'标空中 ×':'标空 ×';draw();
  });
  const undo=button(bar,'撤销',()=>{if(history.length){board=history.pop();draw();}});
  button(bar,'检查',()=>{
    checks++;let error=0;
    cells.forEach((c,i)=>{
      if(board[i]&&board[i]!==answer[i]&&!(board[i]===-1&&!answer[i])) {
        error++;c.classList.add('cx-error');
      }
    });
    g.status(error?'已标红 '+error+' 处错误':'目前填入的格子都正确');
  });
  function draw() {
    undo.disabled=!history.length;
    let filled=0;
    ids.forEach((index,k)=>{
      const ok=runs(index.map(i=>+(board[i]===1)))===clues[k];
      labels[k].classList.toggle('cx-done',ok);
      if(ok)filled++;
    });
    cells.forEach((c,i)=>{
      c.textContent=board[i]===-1?'×':'';
      c.className='cx-pixel'+(board[i]===1?' cx-painted':'');
    });
    g.status((mark?'标记空格':'涂色')+' · 已完成 '+filled+' / '+(n*2)+' 条线');
    if(filled===2*n&&board.every((v,i)=>v!==-1||!answer[i])) {
      ink=null;
      g.score(Math.max(20,n*n*10-history.length-checks*20));
      g.end(true,'你画出了「'+name+'」');
    }
  }
  function paint(i) {
    if(ink===null||previous===i||i<0) return;
    previous=i;board[i]=ink;g.sound('tap');draw();
  }
  g.on(box,'contextmenu',e=>e.preventDefault());
  g.on(box,'pointerdown',e=>{
    if(e.target.dataset.index===undefined)return;
    const i=+e.target.dataset.index;
    history.push(board.slice());
    ink=(mark||e.button===2)?-1:1;
    if(board[i]===ink)ink=0;
    previous=-1;box.setPointerCapture(e.pointerId);paint(i);
  });
  g.on(box,'pointermove',e=>{
    if(ink===null) return;
    const el=document.elementFromPoint(e.clientX,e.clientY);
    if(el&&box.contains(el)&&el.dataset.index!==undefined)paint(+el.dataset.index);
  });
  box.onpointerup=box.onpointercancel=box.onlostpointercapture=()=>{ink=null;};
  draw();
});


// Grow a spanning tree. Each edge is represented by two matching connection bits.
function tree(n,start,backtrack) {
  const edges=seq(n*n,()=>0),frontier=[start];
  while(frontier.length) {
    const i=backtrack?frontier.length-1:Math.floor(Math.random()*frontier.length);
    const u=frontier[i],v=choose(around(u,n).filter(k=>!edges[k]));
    if(v===undefined){frontier.splice(i,1);continue;}
    const d=[-n,1,n,-1].indexOf(v-u);
    edges[u]|=1<<d;
    edges[v]|=1<<((d+2)%4);
    frontier.push(v);
  }
  return edges;
}
window.register('pipes','点击一块管道将它顺时针旋转 90°。让所有管道与中间的水源连通，所有接口都要严密相接。亮起的管道已经通水。',g=>{
  const n=[5,7,9][level(g,'pipes',['5 × 5','7 × 7','9 × 9'])],start=(n*n-1)/2;
  const {cells}=grid(g,'pipes',n);
  const rotate=mask=>((mask<<1)&15)|(mask>>3);
  const original=tree(n,start,false);
  const angles=seq(n*n,()=>Math.floor(Math.random()*4));
  const board=original.map((mask,i)=>{
    for(let t=0;t<angles[i];t++) mask=rotate(mask);
    return mask;
  });
  let moves=0,helps=0;
  const bar=row(g);
  button(bar,'校正一格',()=>{
    const i=board.findIndex((v,j)=>v!==original[j]);
    if(i<0)return;
    while(board[i]!==original[i]) turn(i);
    helps++;g.sound('pop');draw();
  });
  function turn(i) {
    board[i]=rotate(board[i]);angles[i]++;moves++;
    cells[i].firstChild.style.transform='rotate('+angles[i]*90+'deg)';
  }
  function draw() {
    const active=new Set([start]);
    for(const i of active) for(let d=0;d<4;d++) {
      const j=neighbor(i,d,n);
      if((board[i]&(1<<d))&&(board[j]&(1<<((d+2)%4))))active.add(j);
    }
    cells.forEach((c,i)=>c.classList.toggle('cx-wet',active.has(i)));
    g.status('已连通 '+active.size+' / '+board.length+' · 旋转 '+moves+' 次');
    g.score(Math.max(0,active.size*10-helps*15));
    if(active.size===board.length) {
      g.score(Math.max(10,active.size*30-helps*30-moves));
      g.end(true,'旋转 '+moves+' 次，水流到达所有管道');
    }
  }
  cells.forEach((c,i)=>{
    const path=['M16 16V0','M16 16H32','M16 16V32','M16 16H0'].filter((_,d)=>original[i]&(1<<d)).join('');
    c.innerHTML=sprite('<path d="'+path+'" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="16" cy="16" r="'+(i===start?10:5)+'" fill="currentColor"/><circle cx="16" cy="16" r="'+(i===start?6:2)+'" fill="'+(i===start?'#ffe490':'#23294a')+'"/>');
    c.firstChild.style.transform='rotate('+angles[i]*90+'deg)';
    c.onclick=()=>{turn(i);g.sound('tap');draw();};
  });
  draw();
});

const levels=[
  ['#######','#     #','#  $ .#','# @   #','#  $ .#','#     #','#######'],
  ['#######','# . . #','#  #  #','# $$  #','#  @  #','#######'],
  ['#######','#    .#','# ##  #','#@ $$ #','# ##  #','#    .#','#######'],
  ['#######','# . . #','#  $  #','## $ ##','# @$  #','#  .  #','#######'],
  ['########','#  .   #','# # $  #','#  # $ #','#  $   #','#. @# .#','########'],
  ['########','# .  . #','# $$ # #','#  @   #','# # $$ #','# .  . #','########']
];
const robot=sprite('<path d="M15 5h2v6h-2zM3 15h26v9H3zM8 25h5v4H8zM19 25h5v4h-5z" fill="#464387"/><path d="M7 10h18v16H7zM5 13h22v11H5z" fill="#7060ee"/><path d="M8 14h16v8H8z" fill="#262648"/><path d="M11 16h3v4h-3zm8 0h3v4h-3z" fill="#88ffdb"/><path d="M13 3h6v5h-6z" fill="#fc6989"/>');
const crate=sprite('<rect x="3" y="3" width="26" height="26" rx="3" fill="currentColor"/><path d="M7 7h18v18H7zM7 7l18 18M7 25L25 7" stroke="rgba(63,30,40,.38)" fill="none" stroke-width="3"/><path d="M5 5h22" stroke="#fff" opacity=".5" stroke-width="2"/>');
window.register('boxes','用方向键、滑动或点击相邻格子移动机器人。把所有箱子推到圆形标记上。一次只能推一个箱子，不能拉回；卡住可以撤销。',g=>{
  const levelNo=level(g,'boxes',levels.map((_,i)=>i+1+' 关'));
  const map=levels[levelNo],n=map[0].length,h=map.length,tiles=map.join('');
  const {el,cells}=grid(g,'boxes',n,h,440,52);
  let p=tiles.indexOf('@'),boxes=seq(tiles.length).filter(i=>tiles[i]==='$');
  const history=[];
  const controls=directions(g,el,move);
  const undo=button(controls,'撤销',()=>{
    if(history.length){[p,boxes]=history.pop();draw();}
  });
  function move(d) {
    const q=neighbor(p,d,n,h);
    if(q<0||tiles[q]==='#')return;
    const index=boxes.indexOf(q),r=neighbor(q,d,n,h);
    if(index>=0&&(r<0||tiles[r]==='#'||boxes.includes(r))){g.sound('bad');return;}
    history.push([p,boxes.slice()]);
    if(index>=0) boxes[index]=r;
    p=q;g.sound(index<0?'tap':tiles[r]==='.'?'good':'pop');draw();
    const [dx,dy]=offsets[d];
    arrive(cells[p].firstChild,-dx*100,-dy*100,90);
    if(index>=0)arrive(cells[r].firstChild,-dx*100,-dy*100,90);
  }
  function draw() {
    undo.disabled=!history.length;
    let placed=0;
    cells.forEach((c,i)=>{
      const box=boxes.includes(i),goal=tiles[i]==='.';
      c.className=tiles[i]==='#'?'cx-wall':goal?'cx-target':'';
      c.innerHTML=box?crate:i===p?robot:'';
      if(box&&goal)placed++;
    });
    g.status('归位 '+placed+' / '+boxes.length+' · 已走 '+history.length+' 步');
    g.score(placed*100);
    if(placed===boxes.length) {
      g.score((levelNo+1)*300+Math.max(0,120-history.length));
      g.end(true,'第 '+(levelNo+1)+' 关，用 '+history.length+' 步推好所有箱子');
    }
  }
  cells.forEach((c,i)=>c.onclick=()=>{
    const d=seq(4).find(d=>neighbor(p,d,n,h)===i);
    if(d!==undefined)move(d);
  });
  draw();
});

window.register('maze','先捡起金钥匙，再到达绿色出口。方向键、滑动或点四周格子移动。也可以直接点同一直道的远处。紫色足迹帮你原路返回。',g=>{
  const n=[9,13,19][level(g,'maze',['小径','山谷','秘境'])];
  const links=tree(n,0,true),goal=n*n-1;
  const {el,cells}=grid(g,'maze',n,n,460,55);
  let p=0,moves=0,hasKey=false,helpers=0;
  const trail=new Set([0]);
  function exit(i,d) {return (links[i]&(1<<d))?neighbor(i,d,n):-1;}
  function route(from,to) {
    const prev=new Map([[from,-1]]);
    for(const [v] of prev) {
      if(v===to) break;
      for(let d=0;d<4;d++) {
        const u=exit(v,d);
        if(u>=0&&!prev.has(u)) prev.set(u,v);
      }
    }
    const path=[];
    for(let x=to;x!==from;x=prev.get(x)) path.push(x);
    return path.reverse();
  }
  const deadEnds=seq(n*n).filter(i=>i!==0&&i!==goal&&(links[i]&(links[i]-1))===0);
  const key=choose(deadEnds)||Math.floor(n*n/2);
  const optimal=route(0,key).length+route(key,goal).length;
  const controls=directions(g,el,d=>move(d));
  button(controls,'指路',()=>{
    helpers++;const next=route(p,hasKey?goal:key).slice(0,4);
    next.forEach(i=>cells[i].classList.add('cx-next'));
  });
  function move(d,distance=1) {
    for(let i=0;i<distance;i++) {
      const q=exit(p,d);
      if(q<0) break;
      p=q;moves++;trail.add(p);
      if(!hasKey&&p===key){hasKey=true;trail.clear();trail.add(p);g.sound('good');break;}
      if(p===goal&&hasKey)break;
    }
    g.sound('tap');draw();
  }
  function draw() {
    cells.forEach((c,i)=>{
      c.className=i===p?'cx-player':i===key&&!hasKey?'cx-key':i===goal?'cx-exit':trail.has(i)?'cx-trail':'';
    });
    g.status((hasKey?'已拿到钥匙 · 前往绿色出口':'找到金钥匙')+' · 已走 '+moves+' 步');
    g.score(hasKey?100:0);
    if(p===goal&&hasKey) {
      g.score(Math.max(100,4*n*n-(moves-optimal)*2-helpers*25));
      g.end(true,'用 '+moves+' 步到达出口，最短路径 '+optimal+' 步');
    }
  }
  cells.forEach((c,i)=>{
    if(!((links[i]>>1)&1))c.style.borderRight='2px solid var(--rail)';
    if(!(links[i]&4))c.style.borderBottom='2px solid var(--rail)';
    c.onclick=()=>{
      const dx=i%n-p%n,dy=Math.floor(i/n)-Math.floor(p/n);
      if(dx&&dy)return;
      move(dx?dx>0?1:3:dy>0?2:0,Math.abs(dx||dy));
    };
  });
  draw();
});

// Reverse valid pours from sorted bottles. A moved segment can always be
// poured back because its source stays the same color or becomes empty.
function bottles(n) {
  let best,quality=-1;
  for(let pass=0;pass<12;pass++) {
    const a=seq(n+2,i=>i<n?[i,i,i,i]:[]);
    for(let step=0;step<10*n;step++) {
      const candidates=[];
      a.forEach((u,i)=>{
        const last=u[u.length-1];
        let len=0;
        while(len<u.length&&u[u.length-1-len]===last)len++;
        if(len<2&&len!==u.length)return;
        a.forEach((v,j)=>{
          if(i===j||v.length===4||v[v.length-1]===last)return;
          const kmax=Math.min(4-v.length,len===u.length?len:len-1);
          for(let k=1;k<=kmax;k++) if(k!==u.length||v.length) candidates.push([i,j,k]);
        });
      });
      if(!candidates.length)break;
      const [i,j,k]=choose(candidates);a[j].push(...a[i].splice(-k));
      const empty=a.filter(v=>!v.length).length;
      const score=a.reduce((s,v)=>s+new Set(v).size,0)+empty*3;
      if(score>quality&&empty>0) {best=a.map(v=>v.slice());quality=score;}
    }
    if(quality>=n*4+4)break;
  }
  return mix(best);
}
window.register('colors','先选一支试管，再点空管或顶层同色且有空间的试管。连续同色的水会尽量倒出。把每种颜色装满单独一管即可。符号相同代表同一种颜色。',g=>{
  const n=[4,6,8][level(g,'colors',['4 色','6 色','8 色'])];
  let a=bottles(n),from=-1;
  const box=node(g.root,'cx-flasks');
  box.style.setProperty('--n',a.length/2);
  const icons=['●','◆','✦','▲','■','✚','♥','✿'];
  const tubes=a.map((v,i)=>{
    const t=node(box,'','button');
    t.onclick=()=>tap(i);return t;
  });
  const history=[],initial=a.map(v=>v.slice()),bar=row(g);
  const undo=button(bar,'撤销',()=>{if(history.length){a=history.pop();from=-1;draw();}});
  button(bar,'还原',()=>{a=initial.map(v=>v.slice());history.length=0;from=-1;draw();});
  function draw() {
    undo.disabled=!history.length;
    let full=0;
    a.forEach((v,i)=>{
      const complete=v.length===4&&v.every(x=>x===v[0]);
      if(complete) full++;
      const t=tubes[i];
      t.className=i===from?'cx-lift':complete?'cx-sorted':'';
      t.setAttribute('aria-label','第 '+(i+1)+' 管，从下至上 '+(v.map(x=>icons[x]).join(' ')||'空'));
      t.innerHTML=v.map(x=>'<span data-num="'+(x+1)+'">'+icons[x]+'</span>').join('');
    });
    g.status((from>=0?'选择要倒入的试管':'完成 '+full+' / '+n+' 色')+' · 已倒 '+history.length+' 次');
    g.score(full*80);
    if(full===n){
      g.score(n*120+Math.max(0,n*20-history.length));g.end(true,'用 '+history.length+' 次倒水分好了 '+n+' 种颜色');
    }
  }
  function tap(i) {
    const v=a[i],u=a[from];
    if(from===i) from=-1;
    else if(!u) {if(!v.length)return;from=i;}
    else if(v.length===4||(v.length&&v[v.length-1]!==u[u.length-1])) {
      from=i;draw();g.status('只能倒进空管或顶层同色的试管 · 已换选');return;
    } else {
      history.push(a.map(b=>b.slice()));
      const top=u[u.length-1];
      while(v.length<4&&u[u.length-1]===top)v.push(u.pop());
      g.sound('pop');from=-1;draw();
      arrive(tubes[i].lastElementChild,0,-85,180);
      return;
    }
    draw();
  }
  draw();
});
})();
