(() => {
'use strict';
const list=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
const random=n=>Math.floor(Math.random()*n);
const pick=a=>a[random(a.length)];
function shuffle(a){
  for(let i=a.length-1;i>0;i--){const j=random(i+1);[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
const zeros=n=>list(n,()=>0),sum=a=>a.reduce((x,y)=>x+y,0);
const x=(i,n)=>i%n,y=(i,n)=>Math.floor(i/n);
function near(i,n,h=n,diag=false){
  const result=[];
  for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){
    if((!u&&!v)||(!diag&&u&&v))continue;
    const a=i%n+u,b=y(i,n)+v;
    if(a>=0&&a<n&&b>=0&&b<h)result.push(b*n+a);
  }
  return result;
}
function component(a,start,n,h=n){
  const set=new Set([start]);
  for(const i of set)near(i,n,h).forEach(j=>{if(a[j]===a[start])set.add(j);});
  return [...set];
}
function components(a,value,n){
  const seen=new Set(),out=[];
  a.forEach((v,i)=>{
    if(v!==value||seen.has(i))return;
    const part=component(a,i,n);
    part.forEach(j=>seen.add(j));out.push(part);
  });
  return out;
}
const lines=n=>list(2*n,k=>list(n,i=>k<n?k*n+i:i*n+k-n));
const edgeKey=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
const svg=(content,w=40,h=w)=>'<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+content+'</svg>';
const path=(d,fill,extra='')=>'<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
const circle=(cx,cy,r,fill,extra='')=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" '+extra+'/>';
const line=(a,b,c,d,color,width=2)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round"/>';
const palette=['#ff828b','#ffc86a','#60ddba','#6ac9fa','#a99afd','#eb88de'];
function create(parent,cls='',tag='div',text=''){
  const el=document.createElement(tag);
  el.className=cls;el.textContent=text;parent.appendChild(el);return el;
}
function btn(parent,label,action,cls='gbtn'){
  const b=create(parent,cls,'button',label);b.type='button';b.onclick=action;return b;
}
function drawCell(b,html='',cls='',title){
  b.className='pz-cell '+cls;
  if(b.pzContent!==html){b.innerHTML=html;b.pzContent=html;}
  if(title)b.setAttribute('aria-label',title);
}
function game(id,help,levels,start){
  window.register(id,help,g=>{
    const root=create(g.root,'pz pz-game-'+id),key='pocket.puzzles.'+id;
    let level=0;
    try{level=Number(localStorage.getItem(key))||0;}catch{}
    if(!levels[level])level=0;
    if(levels.length>1){
      const menu=create(root,'pz-menu');
      levels.forEach((name,i)=>{
        const b=btn(menu,name,()=>{
          if(i===level)return;
          try{localStorage.setItem(key,i);}catch{}
          g.restart();
        },i===level?'pz-active':'');
        b.setAttribute('aria-pressed',String(level===i));
      });
    }
    const stage=create(root,'pz-stage'),bar=create(root,'grow pz-bar');
    const state={},history=[];
    let hints=0,moves=0,locked=false,undo;
    const t={root,stage,bar,g,level,state,
      grid(n,h=n,cls='',limit=54){
        const box=create(stage,'pz-grid '+cls);
        box.style.cssText='--pw:'+n+';--ph:'+h+';--pvh:'+limit+'vh';
        const cells=list(n*h,i=>{
          const b=btn(box,'',()=>t.click(i),'pz-cell');b.dataset.idx=i;
          b.setAttribute('aria-label',(y(i,n)+1)+' 行 '+(i%n+1)+' 列');return b;
        });
        cells.el=box;return cells;
      },
      button:(name,fn)=>btn(bar,name,fn),
      msg:s=>g.status(s),
      bad(s){g.sound('bad');g.status(s);},
      refresh(){if(locked)return;t.draw();if(undo)undo.disabled=!history.length;},
      change(action,sound='tap'){
        if(locked)return;
        if(!t.noUndo){
          history.push(JSON.stringify(state));
          if(history.length>180)history.shift();
        }
        action();moves++;g.sound(sound);t.refresh();
      },
      assist(){if(!locked&&t.hint){hints++;t.hint();}},
      back(){
        if(!history.length||locked)return;
        Object.assign(state,JSON.parse(history.pop()));g.sound('tap');t.refresh();
      },
      win(detail,points=500){
        if(locked)return;locked=true;
        g.score(Math.max(20,points+level*150-moves-hints*40));g.end(true,detail);
      },
      lose(detail){if(!locked){locked=true;g.end(false,detail);}}
    };
    start(t,state,level);
    if(!t.noUndo)undo=t.button('撤销',t.back);
    if(t.hint)t.button('提示',t.assist);
    t.refresh();
  });
}
const reg=['轻松','进阶','挑战'];
// Keep tap-to-select and keyboard activation intact when a piece is not dragged.
function dragPiece(t,container,items,canLift,drop,visual){
  let grab=null;
  function pos(e){
    const el=document.elementFromPoint(e.clientX,e.clientY);
    return items.indexOf(el?.closest('button'));
  }
  function clear(){
    if(!grab)return;
    grab.preview?.remove();
    items[grab.from].classList.remove('pz-lifting');
    grab=null;
  }
  t.g.on(container,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    const from=pos(e);
    if(from<0||!canLift(from))return;
    const el=items[from];
    el.setPointerCapture(e.pointerId);
    grab={from,id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  t.g.on(container,'pointermove',e=>{
    if(!grab||grab.id!==e.pointerId)return;
    if(!grab.preview&&Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<9)return;
    if(!grab.preview){
      const b=items[grab.from],piece=visual(b);
      if(!piece)return;
      const rect=piece.getBoundingClientRect();
      const preview=grab.preview=piece.cloneNode(true);
      preview.classList.add('pz-preview');
      Object.assign(preview.style,{width:rect.width+'px',height:rect.height+'px'});
      b.appendChild(preview);b.classList.add('pz-lifting');
    }
    grab.preview.style.left=e.clientX+'px';grab.preview.style.top=e.clientY+'px';
  });
  t.g.on(container,'pointerup',e=>{
    if(!grab||grab.id!==e.pointerId)return;
    const {from,preview}=grab,to=pos(e);
    clear();
    if(!preview)return;
    const cancel=event=>{
      if(event.pointerId!==undefined&&event.pointerId!==e.pointerId)return;
      event.stopImmediatePropagation();event.preventDefault();
    };
    container.addEventListener('click',cancel,{capture:true,once:true});
    t.g.after(()=>container.removeEventListener('click',cancel,true),0);
    if(to>=0&&from!==to)drop(from,to);
  });
  t.g.on(container,'pointercancel',clear);
  t.g.on(container,'lostpointercapture',clear);
  t.g.on(window,'blur',clear);
}
const crown=svg(path('M7 28 4 11 13 17 20 6 27 17 36 11 33 28Z','#ffbc36','stroke="#9b4917" stroke-width="2"')+
  circle(4,10,3,'#ffde80')+circle(20,6,3.5,'#ffd663')+circle(36,10,3,'#ffde80')+
  path('M8 30H32V35H8Z','#ffbd3d','stroke="#994717" stroke-width="2"')+path('M20 16 24 21 20 26 16 21Z','#f36578'));
const clash=(a,b,n)=>a%n===b%n||y(a,n)===y(b,n)||Math.abs(a%n-b%n)===Math.abs(y(a,n)-y(b,n));
game('queens','每行、每列各放一位皇后，斜线上也不能相遇。轻点棋盘放置或收回。淡紫色格子标出已经受到攻击的位置。',['4 皇后','6 皇后','8 皇后'],(t,s,l)=>{
  const n=[4,6,8][l],cells=t.grid(n,n,'pz-chess');
  s.a=[];
  function solve(a){
    if(a.some(i=>a.some(j=>i!==j&&clash(i,j,n))))return;
    if(a.length===n)return a;
    const r=list(n).find(r=>!a.some(i=>y(i,n)===r));
    for(let i=n*r;i<n*r+n;i++)if(!a.some(j=>clash(i,j,n))){
      const v=solve([...a,i]);if(v)return v;
    }
  }
  t.click=i=>t.change(()=>{s.a=s.a.includes(i)?s.a.filter(j=>j!==i):[...s.a,i];});
  t.hint=()=>{const answer=solve(s.a);
    if(!answer)return t.bad('现在的摆法无法完成，试着收回一位皇后');
    t.click(answer[s.a.length]);
  };
  t.draw=()=>{
    let danger=0;
    cells.forEach((b,i)=>{
      const on=s.a.includes(i),hit=s.a.some(j=>i!==j&&clash(i,j,n));
      if(on&&hit)danger++;
      drawCell(b,on?crown:hit?'<i class="pz-speck"></i>':'',((x(i,n)+y(i,n))%2?'pz-dim ':'')+(on?(hit?'pz-error':'pz-ok'):''));
    });
    t.msg(!s.a.length?'点格子放皇后，同排、同列、斜线不能相遇':
      '已放 '+s.a.length+' / '+n+' · '+(danger?danger+' 位皇后相互威胁':'目前安全'));
    if(s.a.length===n&&!danger)t.win('所有皇后都安全了');
  };
});
const horse=svg(path('M9 34 12 26 20 19 14 19 10 23 5 19 13 8 18 8 17 3 23 6 Q35 12 31 33Z','#f6f6ff','stroke="#323061" stroke-width="2.2"')+circle(16,13,1.9,'#373260')+path('M21 7 Q31 17 24 32H31Q35 12 21 7Z','#9d8afb')+path('M7 33H33V38H7Z','#3a316a'));
function routeKnight(n,path,limit=35000){
  const next=list(n*n,i=>list(n*n).filter(j=>Math.abs((x(i,n)-x(j,n))*(y(i,n)-y(j,n)))===2));
  const used=new Set(path);
  function search(){
    if(--limit<0)return;
    if(path.length===n*n)return path.slice();
    const open=v=>next[v].filter(i=>!used.has(i));
    const choices=open(path[path.length-1]).map(i=>[i,open(i).length]).sort((a,b)=>a[1]-b[1]);
    for(const [v] of choices){
      used.add(v);path.push(v);const p=search();path.pop();used.delete(v);
      if(p)return p;
    }
  }
  return search();
}
game('knight','骑士按“日”字跳跃。浅绿色圆点是可走的落脚点，每格只能访问一次。走满整盘即胜利。',['5 × 5','6 × 6','8 × 8'],(t,s,l)=>{
  const n=[5,6,8][l],cells=t.grid(n,n,'pz-chess');
  s.path=[pick([0,n-1,n*n-n,n*n-1])];
  const legal=i=>{
    const p=s.path[s.path.length-1];
    return !s.path.includes(i)&&Math.abs((x(i,n)-x(p,n))*(y(i,n)-y(p,n)))===2;
  };
  t.click=i=>legal(i)?t.change(()=>s.path.push(i),'pop'):t.bad('只能跳到绿色标记处');
  t.hint=()=>{
    const way=routeKnight(n,s.path.slice());
    if(!way)return t.bad('当前路线难以走通，先撤销几步');
    t.click(way[s.path.length]);
  };
  t.draw=()=>{
    cells.forEach((b,i)=>{
      const k=s.path.indexOf(i),on=k===s.path.length-1;
      drawCell(b,on?horse:k>=0?k+1:legal(i)?'<i class="pz-dot"></i>':'',
        on?'pz-now':k>=0?'pz-used':(x(i,n)+y(i,n))%2?'pz-dim':'');
    });
    t.msg(cells.some((_,i)=>legal(i))?'已巡游 '+s.path.length+' / '+cells.length+' 格':'无路可走，可撤销后重试');
    if(s.path.length===cells.length)t.win('骑士走遍了 '+cells.length+' 格');
  };
});
game('hanoi','拖动圆盘，或依次点起点柱和目标柱。每次只能移最上方的圆盘，小盘可以放在大盘上。把所有圆盘移到最右边的金色柱。',['3 层','4 层','5 层','6 层'],(t,s,l)=>{
  const n=l+3;Object.assign(s,{pegs:[list(n,i=>n-i),[],[]],from:-1,moves:0});
  const row=create(t.stage,'pz-towers');
  const posts=list(3,i=>btn(row,'',()=>t.click(i),'pz-post'));
  function move(a,b){
    const u=s.pegs[a],v=s.pegs[b];
    if(v.length&&v[v.length-1]<u[u.length-1])return t.bad('大盘不能压在小盘上');
    s.from=-1;
    t.change(()=>{v.push(u.pop());s.moves++;},'pop');
  }
  dragPiece(t,row,posts,i=>s.pegs[i].length,move,b=>b.lastElementChild);
  t.click=i=>{
    if(s.from<0&&!s.pegs[i].length)return;
    if(s.from<0||s.from===i){s.from=s.from===i?-1:i;t.refresh();}
    else move(s.from,i);
  };
  t.hint=()=>{
    let dest=2;
    for(let v=n;v>0;v--){
      const p=s.pegs.findIndex(a=>a.includes(v));if(p===dest)continue;
      const spare=3-p-dest;
      if(list(v-1,i=>i+1).every(i=>s.pegs[spare].includes(i)))return move(p,dest);
      dest=spare;
    }
  };
  t.draw=()=>{
    posts.forEach((p,i)=>{
      p.innerHTML='<i></i>'+s.pegs[i].map((v,j)=>'<span style="width:'+(30+v*66/n)+'%;bottom:'+(6+j*11)+'%;background:'+palette[v-1]+'">'+v+'</span>').join('');
      p.classList.toggle('pz-raised',s.from===i);p.setAttribute('aria-label','第 '+(i+1)+' 根柱子');
    });
    t.msg('已走 '+s.moves+' 步 · 最少 '+((1<<n)-1)+' 步');
    if(s.pegs[2].length===n)t.win('用了 '+s.moves+' 步完成迁移');
  };
});

const pegPlan=[[10,24],[15,17],[29,15],[14,16],[31,29],[28,30],[17,15],[30,16],[15,17],[44,30],[46,44],[32,46],[2,16],[4,2],[25,23],[11,25],[17,15],[30,16],[15,17],[34,32],[32,18],[20,34],[18,16],[19,33],[34,32]];
game('peg','点击或拖动一枚珠子，横向或纵向跳过紧挨着的另一枚珠子，落到空孔。被跳过的珠子会收走。让棋盘上只剩一枚珠子。',['7 颗','14 颗','26 颗'],(t,s,l)=>{
  const cells=t.grid(7,7,'pz-pegboard'),n=[6,13,25][l];
  const slots=list(49,i=>i%7>=2&&i%7<=4||i>=14&&i<35);
  const snapshots=[];
  s.a=zeros(49);s.a[24]=1;s.from=-1;
  for(let k=0;k<n;k++){
    const [a,b]=pegPlan[k];s.a[a]=s.a[(a+b)/2]=1;s.a[b]=0;
    snapshots.push(s.a.join(''));
  }
  function legal(a,b){return s.a[a]&&slots[b]&&!s.a[b]&&s.a[(a+b)/2]&&
     (Math.abs(a-b)===14||Math.abs(a-b)===2&&y(a,7)===y(b,7));}
  dragPiece(t,cells.el,cells,i=>s.a[i],(a,b)=>{
    if(legal(a,b)){s.from=a;t.click(b);}else t.bad('跳过紧邻的珠子，落到空孔');
  },b=>b.firstChild);
  t.click=i=>{
    if(s.a[i]){s.from=s.from===i?-1:i;t.refresh();return;}
    const j=s.from;
    if(!legal(j,i))return t.bad('点选珠子，再点发光的空孔');
    s.from=-1;t.change(()=>{s.a[j]=s.a[(i+j)/2]=0;s.a[i]=1;},'pop');
  };
  t.hint=()=>{
    const step=snapshots.indexOf(s.a.join(''));
    if(step<0)return t.bad('已偏离示例路径，撤销到之前的局面再试');
    const [a,b]=pegPlan[step];s.from=a;t.click(b);
  };
  t.draw=()=>{
    let available=false;
    cells.forEach((b,i)=>{
      if(!slots[i]){drawCell(b,'','pz-air');b.disabled=true;return;}
      if(s.a[i]&&[i-2,i+2,i-14,i+14].some(j=>legal(i,j)))available=true;
      drawCell(b,'<i></i>',s.a[i]?(s.from===i?'pz-picked':'pz-bead'):legal(s.from,i)?'pz-hole-lit':'pz-hole');
    });
    t.msg(available?'剩余 '+sum(s.a)+' 颗 · 隔一颗跳入空孔':'没有可跳的珠子，试着撤销');
    if(sum(s.a)===1)t.win('最后一枚珠子留下了');
  };
});

function floodMove(a,n,c){
  const b=a.slice();component(a,0,n).forEach(i=>b[i]=c);return b;
}
function floodBest(a,n){
  let best=0,target=-1;
  for(let i=0;i<6;i++)if(i!==a[0]){
    const score=component(floodMove(a,n,i),0,n).length;
    if(score>best){best=score;target=i;}
  }
  return target;
}
function floodBudget(a,n){
  let steps=0;
  while(!a.every(v=>v===a[0])){a=floodMove(a,n,floodBest(a,n));steps++;}
  return steps;
}
game('flood','从左上角的星星开始，点击下方色盘改变连通区域的颜色。吸收上下左右同色的格子，在限定步数内染满全盘。',['7 × 7','10 × 10','14 × 14'],(t,s,l)=>{
  const n=[7,10,14][l],cells=t.grid(n,n,'pz-floodboard'),shapes=['●','▲','◆','✚','■','✿'];
  s.a=list(n*n,()=>random(6));
  s.left=floodBudget(s.a,n)+2-l;
  const pad=create(t.stage,'pz-paints');
  const paints=palette.map((c,i)=>{
    const b=btn(pad,shapes[i],()=>t.click(i),'');b.style.background=c;return b;
  });
  t.click=i=>{if(i!==s.a[0])t.change(()=>{s.a=floodMove(s.a,n,i);s.left--;},'pop');};
  t.hint=()=>{if(s.left>0)t.click(floodBest(s.a,n));else t.back();};
  t.draw=()=>{
    const owned=new Set(component(s.a,0,n));
    cells.forEach((b,i)=>{
      b.style.background=palette[s.a[i]];
      drawCell(b,!i?'★':owned.has(i)?'':shapes[s.a[i]]);
      b.onclick=()=>t.click(s.a[i]);
    });
    paints.forEach((b,i)=>b.disabled=i===s.a[0]||!s.left);
    t.msg('剩余 '+s.left+' 步 · 已染 '+owned.size+' / '+s.a.length);
    if(owned.size===s.a.length)t.win('染满全盘，还剩 '+s.left+' 步',500+25*s.left);
    else if(!s.left)t.lose('已染 '+owned.size+' 格，试试优先连接大片的同色格');
  };
});
function clueGrid(t,n,totals){
  const cells=t.grid(n+1,n+1,'pz-cluegrid'),hints=[],body=[];
  cells.forEach((b,i)=>{
    const u=x(i,n+1)-1,v=y(i,n+1)-1;
    if(u<0||v<0){
      if(u<0&&v<0){drawCell(b,'','pz-air');b.disabled=true;return;}
      const k=u<0?v:n+u;hints[k]=b;b.disabled=true;
    }else{
      body[v*n+u]=b;b.onclick=()=>t.click(v*n+u);
    }
  });
  function tally(values){
    const counts=lines(n).map(line=>sum(line.map(i=>values[i])));
    counts.forEach((v,k)=>drawCell(hints[k],v+'<small>/'+totals[k]+'</small>',
      'pz-total '+(v===totals[k]?'pz-ok':v>totals[k]?'pz-error':'')));
    return counts.filter((v,k)=>v===totals[k]).length;
  }
  return {body,tally};
}
function correctOne(t,s,solution,skip=()=>false){
  const i=solution.findIndex((v,i)=>!skip(i)&&s.a[i]!==v&&s.a[i]);
  const k=i>=0?i:solution.findIndex((v,i)=>!skip(i)&&s.a[i]!==v);
  if(k>=0)t.change(()=>s.a[k]=solution[k],'pop');
}
game('sums','点击数字把它计入所在行列，再点可取消。让所有行列的选中数字之和等于边上的目标值。边上显示当前和与目标和。',['4 × 4','5 × 5','6 × 6'],(t,s,l)=>{
  const n=l+4,values=list(n*n,()=>1+random(9)),groups=lines(n);
  let answer;
  do{answer=list(n*n,()=>random(2));}while(groups.some(line=>line.every(i=>answer[i]===answer[line[0]])));
  const totals=groups.map(a=>sum(a.map(i=>values[i]*answer[i])));
  const {body,tally}=clueGrid(t,n,totals);s.a=zeros(n*n);
  t.click=i=>t.change(()=>s.a[i]^=1);
  t.hint=()=>correctOne(t,s,answer);
  t.draw=()=>{
    body.forEach((b,i)=>drawCell(b,values[i],s.a[i]?'pz-now':''));
    const good=tally(values.map((v,i)=>v*s.a[i]));
    t.msg('已配平 '+good+' / '+2*n+' 条数列');
    if(good===2*n)t.win('每一行、每一列都正好达标');
  };
});
const pine=svg(path('M17 25H23V38H17Z','#915642')+path('M20 2 8 18H13L4 30Q20 35 36 30L27 18H32Z','#117e5e')+path('M20 2 8 18H13L4 30 20 27Z','#4ed9a7'));
const tent=svg(path('M2 33 15 9H27L39 33Z','#f7aa41','stroke="#a4581a" stroke-width="1.5"')+path('M2 33 15 9 28 33Z','#ffe492')+path('M8 33 15 19 22 33Z','#34315d')+path('M15 9V2L24 5Z','#ed5878'));
function pairsCover(trees,tents,n){
  const owner=new Map();
  function match(tree,seen){
    for(const i of near(tree,n)){
      if(!tents.includes(i)||seen.has(i))continue;
      seen.add(i);
      if(!owner.has(i)||match(owner.get(i),seen)){owner.set(i,tree);return true;}
    }
    return false;
  }
  return trees.filter(i=>match(i,new Set())).length;
}
function campsite(n,count){
  for(let pass=0;pass<80;pass++){
    const trees=[],answer=zeros(n*n);
    for(const i of shuffle(list(n*n))){
      if(trees.includes(i)||near(i,n,n,true).some(j=>answer[j]))continue;
      const p=pick(near(i,n).filter(j=>!trees.includes(j)&&!answer[j]));
      if(p===undefined)continue;
      answer[i]=1;trees.push(p);
      if(trees.length===count)return {trees,answer};
    }
  }
  return campsite(n,count-1);
}
game('tents','每棵树都要和上下左右的一顶帐篷配对，帐篷不能相邻，斜角也不行。边上的数字表示每行或每列需要几顶。点击空地可放置、标空或取消。',['5 × 5','6 × 6','8 × 8'],(t,s,l)=>{
  const n=[5,6,8][l],{trees,answer}=campsite(n,[5,8,13][l]);
  const totals=lines(n).map(line=>sum(line.map(i=>answer[i])));
  const {body,tally}=clueGrid(t,n,totals);s.a=zeros(n*n);
  t.click=i=>{if(!trees.includes(i))t.change(()=>s.a[i]=(s.a[i]+1)%3);};
  t.hint=()=>correctOne(t,s,answer,i=>s.a[i]===2&&!answer[i]);
  t.draw=()=>{
    let errors=0;
    const spots=[];
    body.forEach((b,i)=>{
      const on=s.a[i]===1;
      const bad=on&&(near(i,n,n,true).some(j=>s.a[j]===1)||!near(i,n).some(j=>trees.includes(j)));
      if(on)spots.push(i);if(bad)errors++;
      drawCell(b,trees.includes(i)?pine:on?tent:s.a[i]===2?'×':'',bad?'pz-error':on?'pz-sand':trees.includes(i)?'pz-grass':'');
    });
    const good=tally(s.a.map(v=>+(v===1)));
    const paired=pairsCover(trees,spots,n);
    t.msg(errors?'红色的帐篷挨得太近或没有树':'树木配对 '+paired+' / '+trees.length+' · 依照行列数字扎营');
    if(!errors&&good===2*n&&paired===trees.length)t.win('所有帐篷都有各自的树荫');
  };
});


// Shared vector board. Node coordinates and strokes stay in board space at every zoom.
function mapBoard(t,w,h,cls){
  const box=create(t.stage,'pz-map '+cls);box.style.aspectRatio=w+'/'+h;
  const ink=create(box,'pz-ink');
  return {
    paint:body=>ink.innerHTML=svg(body,w,h),
    point(label,px,py,size,action,styles=''){
      const b=btn(box,label,action,'pz-node '+styles);
      b.style.cssText='left:'+px/w*100+'%;top:'+py/h*100+'%;width:'+size/w*100+'%;height:'+size/h*100+'%';
      return b;
    },box
  };
}
function connected(n,pairs){
  const set=new Set([0]);
  for(const i of set)pairs.forEach(([a,b])=>{if(a===i)set.add(b);if(b===i)set.add(a);});
  return set.size===n;
}
const archipelagos=[
  [[0,0],[2,0],[4,0],[0,2],[4,2],[0,4],[2,4],[4,4]],
  [[0,0],[2,0],[4,0],[6,0],[0,2],[2,2],[6,2],[2,4],[4,4],[6,4],[0,6],[4,6],[6,6]],
  [[0,0],[2,0],[6,0],[8,0],[0,2],[4,2],[8,2],[2,4],[4,4],[6,4],[8,4],[0,6],[2,6],[6,6],[0,8],[4,8],[6,8],[8,8]]
];
function archipelago(points){
  const edges=[];
  points.forEach(([x,y],i)=>{
    for(const axis of [0,1]){
      const j=points.findIndex(([a,b])=>axis?x===a&&b>y:y===b&&a>x);
      if(j>=0)edges.push([i,j]);
    }
  });
  function cross([a,b],[c,d]){
    const [[x1,y1],[x2,y2],[x3,y3],[x4,y4]]=[a,b,c,d].map(i=>points[i]);
    return x1<x3&&x3<x2&&y3<y1&&y1<y4||x3<x1&&x1<x4&&y1<y3&&y3<y2;
  }
  const answer=zeros(edges.length);
  for(const k of shuffle(list(edges.length))){
    if(!edges.some((e,j)=>answer[j]&&cross(e,edges[k])))answer[k]=1+random(2);
  }
  if(!connected(points.length,edges.filter((_,k)=>answer[k])))return archipelago(points);
  for(const k of shuffle(list(edges.length))){
    if(random(2)&&connected(points.length,edges.filter((_,j)=>answer[j]&&j!==k)))answer[k]=0;
  }
  return {edges,answer,cross};
}
game('hashi','点两座水平或竖直相邻的岛，循环铺设单桥、双桥或拆桥。数字是岛需要的桥数，桥不能交叉，所有岛最后都要连通。',reg,(t,s,l)=>{
  const p=archipelagos[l],n=4+l*2,size=n*40+60,map=mapBoard(t,size,size,'pz-sea');
  const {edges,answer,cross}=archipelago(p);
  const counts=a=>p.map((_,i)=>sum(edges.map((e,k)=>e.includes(i)?a[k]:0)));
  const goal=counts(answer),xy=p.map(v=>v.map(c=>c*40+30));
  const islands=xy.map(([a,b],i)=>map.point(goal[i],a,b,48,()=>t.click(i)));
  Object.assign(s,{a:zeros(edges.length),from:-1});
  t.click=i=>{
    if(i===s.from||s.from<0){s.from=s.from===i?-1:i;t.refresh();return;}
    const k=edges.findIndex(e=>e.includes(s.from)&&e.includes(i));
    s.from=-1;
    if(k<0||edges.some((e,j)=>s.a[j]&&cross(e,edges[k]))){t.refresh();return t.bad('只能连接相邻岛，桥不能交叉');}
    t.change(()=>s.a[k]=(s.a[k]+1)%3,'pop');
  };
  t.hint=()=>{
    s.from=-1;
    const k=s.a.findIndex((v,j)=>v&&!answer[j]);
    if(k>=0)t.change(()=>s.a[k]=0);
    else correctOne(t,s,answer);
  };
  t.draw=()=>{
    const count=counts(s.a);
    islands.forEach((b,i)=>{
      b.className='pz-node '+(s.from===i?'pz-now':count[i]===goal[i]?'pz-ok':count[i]>goal[i]?'pz-error':'');
      b.title='已连接 '+count[i]+' 座桥';
    });
    map.paint(edges.map(([a,b],k)=>{
      const [u,v]=xy[a],[w,h]=xy[b],dx=u===w?1:0,dy=1-dx;
      const stroke=(d,c,r)=>line(u+d*dx,v+d*dy,w+d*dx,h+d*dy,c,r);
      return s.a[k]?(s.a[k]===1?[0]:[-5,5]).map(d=>stroke(d,'#86562f',8)+stroke(d,'#ffcf84',4)).join(''):stroke(0,'#5789af44',2);
    }).join(''));
    const all=count.every((v,i)=>v===goal[i]);
    const linked=connected(p.length,edges.filter((_,i)=>s.a[i]));
    t.msg(s.from>=0?'这座岛已有 '+count[s.from]+' / '+goal[s.from]+' 座桥':all&&!linked?'所有岛还需要互相连通':'已满足 '+count.filter((v,i)=>v===goal[i]).length+' / '+p.length+' 座岛');
    if(all&&linked)t.win('桥梁数量正确，群岛已连通');
  };
});
function trailSuggestion(edges,used,start){
  const open=edges.filter((_,i)=>!used.includes(i));
  if(!open.length)return;
  const vertices=[...new Set(open.flat())],odd=vertices.filter(i=>open.filter(e=>e.includes(i)).length%2);
  if(start===-1)return odd[0]??vertices[0];
  if(odd.length&&!odd.includes(start))return;
  for(const edge of open.filter(e=>e.includes(start))){
    const next=edge.find(i=>i!==start),rest=open.filter(e=>e!==edge),set=new Set([next]);
    for(const i of set)rest.forEach(([a,b])=>{if(a===i)set.add(b);if(b===i)set.add(a);});
    if(rest.every(([a])=>set.has(a)))return next;
  }
}
const drawings=[
  [[[40,112],[160,32],[280,112],[280,278],[40,278]], [4,0,1,2,3,4,2,0,3]],
  [[[42,42],[160,42],[278,42],[42,160],[160,160],[278,160],[42,278],[160,278],[278,278]], [0,1,2,4,5,8,7,6,3,0,4,7]],
  [[[160,25],[293,120],[244,284],[76,284],[27,120],[160,92],[225,140],[200,215],[120,215],[95,140],[160,160]],[0,1,2,3,4,0,5,6,7,8,9,5,10,7,2,8,10,6,1,5]]
];
game('trails','任选一个圆点出发，拖动或依次点相邻圆点，让每条虚线恰好经过一次。圆点可以重复经过，线条交叉处没有圆点就不能拐弯。',['屋顶','花窗','星盘'],(t,s,l)=>{
  const [points,walk]=drawings[l],edges=walk.slice(1).map((b,i)=>[walk[i],b]);
  const map=mapBoard(t,320,320,'pz-stars');
  Object.assign(s,{used:[],pos:-1});
  const dots=points.map(([u,v],i)=>{
    const b=map.point('',u,v,40,()=>{});b.dataset.node=i;
    b.setAttribute('aria-label','节点 '+(i+1));
    b.onclick=e=>{if(e.detail===0)t.click(i);};return b;
  });
  t.click=i=>{
    if(i===s.pos)return;
    const k=edges.findIndex((e,j)=>!s.used.includes(j)&&e.includes(s.pos)&&e.includes(i));
    if(s.pos!==-1&&k<0)return;
    t.change(()=>{if(k>=0)s.used.push(k);s.pos=i;},'pop');
  };
  function touch(e){
    const b=document.elementFromPoint(e.clientX,e.clientY);
    if(b&&map.box.contains(b)&&b.dataset.node!==undefined)t.click(+b.dataset.node);
  }
  t.g.on(map.box,'pointerdown',e=>{map.box.setPointerCapture(e.pointerId);touch(e);});
  t.g.on(map.box,'pointermove',e=>{if(map.box.hasPointerCapture(e.pointerId))touch(e);});
  t.hint=()=>{
    const i=trailSuggestion(edges,s.used,s.pos);
    if(i===undefined)return t.bad('当前路径已断开，试着撤销几步');t.click(i);
  };
  t.draw=()=>{
    dots.forEach((b,i)=>b.className='pz-node '+(i===s.pos?'pz-hot':edges.some((e,k)=>!s.used.includes(k)&&e.includes(i)&&(s.pos<0||e.includes(s.pos)))?'pz-next':''));
    map.paint(edges.map(([a,b],i)=>line(...points[a],...points[b],s.used.includes(i)?'#6df5d5':'#a7a4d5',s.used.includes(i)?7:3).replace('/>',s.used.includes(i)?'/>':'stroke-dasharray="6 7"/>')).join(''));
    t.msg(s.pos<0?'点亮第一个节点':'已连 '+s.used.length+' / '+edges.length+' 条边');
    if(s.used.length===edges.length)t.win('一笔完成了整幅图案');
  };
});
const mirrors=[
  [5,[[0,2],[2,2],[2,0],[4,0],[4,3],[3,3],[3,4],[4,4]]],
  [6,[[0,0],[3,0],[3,2],[1,2],[1,5],[4,5],[4,1],[5,1]]],
  [7,[[0,1],[5,1],[5,5],[3,5],[3,3],[1,3],[1,6],[6,6],[6,2]]]
];
function laserRoute(n,beam,board,wall){
  let [u,v]=beam[0],dx=1,dy=0;
  const points=[[u,v]],seen=new Set();
  const [ex,ey]=beam[beam.length-1];
  while(points.length<4*n*n){
    u+=dx;v+=dy;
    if(u<0||u>=n||v<0||v>=n)break;
    points.push([u,v]);
    const k=v*n+u,key=k+','+dx+','+dy;
    if(u===ex&&v===ey)return {points,arrived:true};
    if(wall.includes(k)||seen.has(key))break;
    seen.add(key);
    if(board[k]===1)[dx,dy]=[dy,dx];
    else if(board[k]===2)[dx,dy]=[-dy,-dx];
  }
  return {points,arrived:false};
}
game('laser','轻点银色镜片切换反射方向。让激光穿过所有金色晶体，再到达绿色接收器。深色挡块会吸收光束。',reg,(t,s,l)=>{
  const [n,beam]=mirrors[l],cells=t.grid(n,n,'pz-lab'),answer=zeros(n*n);
  const idx=([a,b])=>b*n+a;
  for(let i=1;i<beam.length-1;i++){
    const [a,b]=beam[i-1],[u,v]=beam[i+1];
    answer[idx(beam[i])]=(u-a)*(v-b)>0?1:2;
  }
  const route=laserRoute(n,beam,answer,[]).points.map(idx);
  const free=shuffle(list(n*n).filter(i=>!route.includes(i)));
  const wall=free.splice(0,l+2);
  free.slice(0,3+l).forEach(i=>answer[i]=1+random(2));
  const gems=shuffle(route.slice(1,-1).filter(i=>!answer[i])).slice(0,3+l);
  s.a=answer.map(v=>v&&1+random(2));
  s.a[idx(beam[1])]=3-answer[idx(beam[1])];
  const ray=create(cells.el,'pz-ink');
  t.click=i=>{if(s.a[i])t.change(()=>s.a[i]=3-s.a[i],620);};
  t.hint=()=>correctOne(t,s,answer);
  t.draw=()=>{
    const {points,arrived}=laserRoute(n,beam,s.a,wall),visited=points.map(idx);
    const lit=gems.filter(i=>visited.includes(i)).length;
    cells.forEach((b,i)=>{
      const mirror=s.a[i];
      drawCell(b,mirror?'<i class="pz-mirror" style="transform:rotate('+(mirror===1?45:-45)+'deg)"></i>':
        i===route[0]?'▶':i===route[route.length-1]?'◎':gems.includes(i)?'◆':'',
        wall.includes(i)?'pz-rock':mirror?'pz-socket':gems.includes(i)?'pz-gem':i===route[0]?'pz-start':'pz-receiver');
    });
    const d='M'+points.map(([a,b])=>(a+.5)*40+','+(b+.5)*40).join(' L');
    ray.innerHTML=svg(path(d,'none','stroke="#fd517991" stroke-width="7"')+path(d,'none','stroke="#fff6d4" stroke-width="2"'),40*n);
    t.msg('晶体 '+lit+' / '+gems.length+' · '+(arrived?'光束已到达':'请转动镜片'));
    if(arrived&&lit===gems.length)t.win('全部晶体都亮了');
  };
});

// Constraint games. The grid accepts every legal answer; the stored solution
// supplies a fallback move and allows the generator to remove redundant clues.
function enterNumbers(t,s,keys,editable,render,answer,limit=Math.max(...answer)){
  s.a=keys.slice();
  s.selected=keys.findIndex((v,i)=>editable(i)&&!v);
  const pad=create(t.stage,'pz-keypad');
  function input(k){
    if(k>limit||!editable(s.selected)||keys[s.selected])return;
    t.change(()=>s.a[s.selected]=k);
  }
  list(limit,i=>btn(pad,i+1,()=>input(i+1)));
  t.button('清除',()=>input(0));
  t.click=i=>{if(editable(i)&&!keys[i]){s.selected=i;t.refresh();}};
  t.hint=()=>correctOne(t,s,answer);
  t.g.on(window,'keydown',e=>{
    if(e.altKey||e.ctrlKey)return;
    if(/^[0-9]$/.test(e.key))input(+e.key);
    if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();input(0);}
  });
  t.draw=()=>render(s.a);
}
function latin(n){
  const cols=shuffle(list(n)),nums=shuffle(list(n,i=>i+1));
  return shuffle(list(n)).flatMap(i=>cols.map(j=>nums[(i+j)%n]));
}
function kakuroPuzzle(l){
  const rows=[
    ['...#','....','#...'],
    ['...##','.....','##...','...##','...##'],
    ['..#...','......','#...##','##...#','......','...#..']
  ][l];
  const n=rows[0].length+1,h=rows.length+1,answer=zeros(n*h),nums=latin(9);
  function active(i){return rows[y(i,n)-1]?.[i%n-1]==='.';}
  answer.forEach((_,i)=>{if(active(i))answer[i]=nums[y(i,n)*9+i%n];});
  const groups=[],labels=list(n*h,()=>['','']);
  answer.forEach((v,i)=>{
    if(v)return;
    [1,n].forEach((d,axis)=>{
      const ids=[];
      for(let j=i+d;answer[j]&&(d===n||j%n!==0);j+=d)ids.push(j);
      if(ids.length){
        const total=sum(ids.map(k=>answer[k]));
        groups.push({ids,total});labels[i][axis]=total;
      }
    });
  });
  const keys=zeros(n*h);
  function count(){
    const values=keys.slice();
    let found=0,remaining=450;
    const indexes=list(n*h).filter(i=>answer[i]&&!keys[i]);
    const constraints=indexes.map(i=>groups.filter(g=>g.ids.includes(i)));
    function visit(k){
      if(k===indexes.length){found++;return;}
      if(--remaining<0){found=2;return;}
      const i=indexes[k];
      for(let v=1;v<=9&&found<2;v++){
        values[i]=v;
        if(constraints[k].every(({ids,total})=>{
          const filled=ids.map(j=>values[j]).filter(Boolean),rest=ids.length-filled.length,delta=total-sum(filled);
          return new Set(filled).size===filled.length&&delta>=rest&&delta<=9*rest;
        }))visit(k+1);
        values[i]=0;
      }
    }
    visit(0);return found;
  }
  const known=shuffle(list(n*h).filter(i=>answer[i]));
  for(let k=0;k<known.length;k++){
    if(k>=l&&count()===1)break;
    keys[known[k]]=answer[known[k]];
  }
  return {n,h,answer,keys,groups,labels};
}
game('kakuro','在白格中填入 1 到 9。斜线右上的数字表示右边连续白格的和，左下的数字表示下方连续白格的和。同一段里数字不能重复。',reg,(t,s,l)=>{
  const {n,h,answer,keys,groups,labels}=kakuroPuzzle(l);
  const cells=t.grid(n,h,'pz-kakuro',47);
  enterNumbers(t,s,keys,i=>!!answer[i],a=>{
    const errors=new Set();
    let good=0;
    const focus=new Set();
    groups.forEach(({ids,total})=>{
      const vs=ids.map(i=>a[i]).filter(Boolean);
      if(ids.includes(s.selected))ids.forEach(i=>focus.add(i));
      if(sum(vs)>total||new Set(vs).size!==vs.length||vs.length===ids.length&&sum(vs)!==total)
        ids.forEach(i=>errors.add(i));
      else if(vs.length===ids.length)good++;
    });
    cells.forEach((b,i)=>{
      if(!answer[i]){
        const [r,d]=labels[i];drawCell(b,'<small>'+r+'</small><small>'+d+'</small>','pz-block '+(r||d?'pz-slash':''));
      }else drawCell(b,a[i]||'',(keys[i]?'pz-fixed ':'')+(errors.has(i)?'pz-error':focus.has(i)?'pz-peer':'')+(s.selected===i?' pz-focus':''));
    });
    t.msg('已完成 '+good+' / '+groups.length+' 段 · 点空格后选数字');
    if(good===groups.length)t.win('横竖所有总和都吻合');
  },answer,9);
});
const patterns=['1010010111000011','010110011010101001100110011001100101','1100101010110010011001010100110110011010001100110110110010010101'];
function binaryPuzzle(l){
  const n=4+l*2,invert=random(2),transpose=random(2),flip=random(2);
  const answer=list(n*n,i=>{
    const u=flip?n-1-i%n:i%n,v=y(i,n);
    return (+patterns[l][transpose?u*n+v:v*n+u])^invert;
  });
  const keys=list(n*n,()=>-1),valid=[];
  for(let i=0;i<1<<n;i++){
    const bits=i.toString(2).padStart(n,'0');
    if(bits.split('0').length===n/2+1&&!/000|111/.test(bits))valid.push([...bits].map(Number));
  }
  function count(){
    const choices=list(n,r=>valid.filter(v=>v.every((k,c)=>keys[r*n+c]<0||k===keys[r*n+c])));
    const rows=[];
    let total=0,budget=700;
    function go(k){
      if(k===n){
        if(new Set(list(n,c=>rows.map(a=>a[c]).join(''))).size===n)total++;
        return;
      }
      if(--budget<0){total=2;return;}
      for(const row of choices[k]){
        if(total>1)return;
        if(rows.includes(row)||row.some((v,i)=>k>=2&&v===rows[k-1][i]&&v===rows[k-2][i]||
          rows.filter(a=>a[i]===v).length>=n/2))continue;
        rows.push(row);go(k+1);rows.pop();
      }
    }
    go(0);return total;
  }
  const remove=shuffle(list(n*n));
  for(let i=0;i<n*n;i++){
    if(i>=n*n*.3&&count()===1)break;
    keys[remove[i]]=answer[remove[i]];
  }
  return {n,keys,answer};
}
game('binary','点空格循环填入 0、1 或清空。每行每列两种数字各占一半，横竖不能有三个连续相同数字，任意两行、任意两列都不能完全相同。',['4 × 4','6 × 6','8 × 8'],(t,s,l)=>{
  const {n,keys,answer}=binaryPuzzle(l),cells=t.grid(n,n,'pz-bits');
  s.a=keys.slice();
  t.click=i=>{if(keys[i]===-1)t.change(()=>s.a[i]=(s.a[i]+2)%3-1);};
  t.hint=()=>correctOne(t,s,answer);
  t.draw=()=>{
    const bad=new Set(),seen=new Map();
    lines(n).forEach((ids,j)=>{
      const vs=ids.map(i=>s.a[i]);
      if(vs.filter(v=>!v).length>n/2||vs.filter(v=>v===1).length>n/2)ids.forEach(i=>bad.add(i));
      vs.forEach((v,i)=>{if(v>=0&&v===vs[i+1]&&v===vs[i+2])ids.slice(i,i+3).forEach(k=>bad.add(k));});
      if(vs.includes(-1))return;
      const key=(j<n?'r':'c')+vs.join('');
      if(seen.has(key))[...ids,...seen.get(key)].forEach(i=>bad.add(i));
      seen.set(key,ids);
    });
    cells.forEach((b,i)=>drawCell(b,s.a[i]<0?'':s.a[i],(s.a[i]===0?'pz-zero ':s.a[i]===1?'pz-one ':'')+(keys[i]>=0?'pz-lock ':'')+(bad.has(i)?'pz-error':'')));
    t.msg(bad.size?'红色标记处不符合规则':'还剩 '+s.a.filter(v=>v<0).length+' 格 · 深色角标为已知数');
    if(!bad.size&&!s.a.includes(-1))t.win('横竖都达成了平衡');
  };
});
function skyline(values){
  let max=0,count=0;
  values.forEach(v=>{if(v>max){max=v;count++;}});return count;
}
function latinPuzzle(n,skies){
  const answer=latin(n),keys=zeros(n*n),groups=lines(n),signs=[];
  const clues=groups.map(ids=>{
    const values=ids.map(i=>answer[i]);
    return [skyline(values),skyline(values.reverse())];
  });
  if(!skies)answer.forEach((_,i)=>near(i,n).filter(j=>j>i).forEach(j=>{
    if(random(10)<5)signs.push([i,j,answer[i]<answer[j]]);
  }));
  if(!skies&&!signs.length)signs.push([0,1,answer[0]<answer[1]]);
  const perms=[];
  function perm(a){
    if(a.length===n){perms.push(a);return;}
    for(let v=1;v<=n;v++)if(!a.includes(v))perm([...a,v]);
  }
  perm([]);
  const candidates=groups.map((ids,k)=>perms.filter(row=>skies?
    skyline(row)===clues[k][0]&&skyline(row.slice().reverse())===clues[k][1]:
    signs.every(([i,j,lt])=>!ids.includes(i)||!ids.includes(j)||(row[ids.indexOf(i)]<row[ids.indexOf(j)])===lt)));
  function count(){
    const possible=candidates.map((rows,k)=>rows.filter(row=>groups[k].every((i,j)=>!keys[i]||keys[i]===row[j])));
    let total=0,budget=140;
    function visit(r,cols){
      if(r===n){total++;return;}
      if(--budget<0){total=2;return;}
      for(const row of possible[r]){
        if(total>1)return;
        const next=[];
        for(let j=0;j<n;j++){
          const rows=cols[j].filter(col=>col[r]===row[j]);
          if(!rows.length)break;
          next.push(rows);
        }
        if(next.length===n)visit(r+1,next);
      }
    }
    visit(0,possible.slice(n));return total;
  }
  const order=shuffle(list(n*n));
  for(let j=0;j<order.length;j++){
    if(j>=(skies?n-3:(n-3)*2)&&count()===1)break;
    keys[order[j]]=answer[order[j]];
  }
  return {answer,keys,signs,clues,groups};
}
function latinGame(t,s,l,skies){
  const n=skies?l+3:l+4,{answer,keys,signs,clues,groups}=latinPuzzle(n,skies);
  const size=skies?n+2:n,grid=t.grid(size,size,skies?'pz-sky':'pz-ineq',48);
  const locate=i=>skies?(y(i,n)+1)*size+1+i%n:i;
  const cells=answer.map((_,i)=>grid[locate(i)]);
  grid.forEach(b=>{b.disabled=true;drawCell(b,'','pz-air');});
  cells.forEach((b,i)=>{b.disabled=false;b.onclick=()=>t.click(i);});
  enterNumbers(t,s,keys,()=>true,a=>{
    const errors=new Set();
    groups.forEach((ids,k)=>{
      const vs=ids.map(i=>a[i]);
      ids.forEach((i,j)=>{if(a[i]&&vs.indexOf(a[i])!==vs.lastIndexOf(a[i]))errors.add(i);});
      if(skies){
        const j=k%n,ends=k<n?[(j+1)*size,(j+2)*size-1]:[j+1,size*(size-1)+j+1];
        ends.forEach((p,side)=>{
          const bad=!vs.includes(0)&&skyline(side?vs.slice().reverse():vs)!==clues[k][side];
          if(bad)ids.forEach(i=>errors.add(i));
          drawCell(grid[p],clues[k][side],'pz-look '+(bad?'pz-error':vs.includes(0)?'':'pz-ok'));
        });
      }
    });
    const decorations=a.map(()=>[]);
    signs.forEach(([i,j,lt])=>{
      const bad=a[i]&&a[j]&&((a[i]<a[j])!==lt);
      if(bad){errors.add(i);errors.add(j);}
      decorations[i].push('<span class="'+(j-i===1?'pz-right':'pz-down')+'">'+(lt?'‹':'›')+'</span>');
    });
    cells.forEach((b,i)=>{
      const tower=skies&&a[i]?'<i class="pz-building" style="height:'+(18+70*a[i]/n)+'%"></i>':'';
      drawCell(b,tower+'<b>'+(a[i]||'')+'</b>'+decorations[i].join(''),
        (keys[i]?'pz-fixed ':'')+(errors.has(i)?'pz-error ':'')+(i===s.selected?'pz-focus':''));
    });
    t.msg(errors.size?'红色格子之间有冲突':'每行每列填入 1 至 '+n+' · 剩余 '+a.filter(v=>!v).length+' 格');
    if(!errors.size&&!a.includes(0))t.win(skies?'每个街口的视野都正确':'所有大小关系都成立');
  },answer);
}
game('skyscrapers','数字代表楼高。每行每列各用一次从 1 到边长的数字。边缘数字表示从该方向看得见几栋楼，较高的大楼会挡住后方矮楼。',['3 × 3','4 × 4','5 × 5'],(t,s,l)=>latinGame(t,s,l,true));
game('futoshiki','每行每列填入 1 到边长的数字，各用一次。相邻格要符合标出的大小关系，尖端指向较小的数。',['4 × 4','5 × 5','6 × 6'],(t,s,l)=>latinGame(t,s,l,false));


// Vehicles are represented by origin, unit stride, length. Generate only
// contiguous unobstructed displacements, so a long drag cannot cross a car.
const garages=[
  [[12,1,2],[14,6,2],[21,1,2],[4,6,3],[26,1,2],[34,1,2]],
  [[12,1,2],[8,1,2],[16,6,3],[3,1,3],[19,1,3],[10,1,2],[27,6,2],[30,1,3],[6,1,2],[29,6,2],[1,1,2]],
  [[12,1,2],[3,6,2],[22,1,2],[4,1,2],[29,6,2],[18,1,2],[32,1,2],[15,6,2],[25,6,2],[7,1,2],[0,6,2]],
  [[13,1,2],[2,6,2],[10,6,3],[3,1,3],[21,6,3],[6,1,2],[23,6,2],[9,6,2],[25,1,2],[11,6,2],[19,1,2]],
  [[12,1,2],[34,1,2],[9,1,3],[16,6,2],[18,1,3],[25,6,2],[3,1,3],[1,6,2],[24,6,2],[2,6,3],[0,6,2]],
  [[12,1,2],[31,1,2],[8,6,2],[4,6,2],[24,6,2],[18,1,2],[1,6,2],[21,6,3],[20,6,2],[2,1,2],[22,1,2]]
];
function parkingMoves(garage,positions){
  const occupied=zeros(36),moves=[];
  positions.forEach((p,i)=>{
    const [,d,len]=garage[i];
    for(let j=0;j<len;j++)occupied[p+j*d]=1;
  });
  positions.forEach((p,i)=>{
    const [,d,len]=garage[i];
    for(const dir of [-1,1])for(let r=1;r<6;r++){
      const pos=p+dir*r*d,k=pos+(dir>0?(len-1)*d:0);
      if(k<0||k>=36||occupied[k]||d===1&&y(k,6)!==y(p,6))break;
      moves.push([i,pos]);
    }
  });
  return moves;
}
function parkingAdvice(garage,start){
  const queue=[[start,null]],seen=new Set([start.join(',')]);
  for(let i=0;i<queue.length;i++){
    const [p,first]=queue[i];
    for(const move of parkingMoves(garage,p)){
      const next=p.slice();next[move[0]]=move[1];
      if(next[0]===16)return first||move;
      const key=next.join(',');
      if(!seen.has(key)){seen.add(key);queue.push([next,first||move]);}
    }
  }
}
function carArt(k,len,d){
  const width=len*48,paint=k===0?'#ff5b66':['#68bdff','#ffc75b','#a58cf3','#55ceb4','#ef87ba'][k%5];
  const wheels=[10,width-20].map(px=>[1,37].map(py=>'<rect x="'+px+'" y="'+py+'" rx="3" width="10" height="10" fill="#171c3d"/>').join('')).join('');
  const shape=wheels+'<rect x="3" y="5" width="'+(width-6)+'" height="40" rx="11" fill="#12163980"/>'+
    '<rect x="3" y="3" width="'+(width-6)+'" height="39" rx="10" fill="'+paint+'"/>'+
    '<rect x="14" y="7" width="'+(width-35)+'" height="31" rx="7" fill="#28375e"/>'+
    '<rect x="22" y="9" width="'+(width-58)+'" height="27" rx="5" fill="'+paint+'"/>'+
    path('M'+(width-25)+' 10l-8 17V12z','#77c4ef')+
    line(width-8,11,width-8,16,'#fff9b5',4)+line(width-8,30,width-8,35,'#fff9b5',4)+
    line(12,6,width-14,6,'#ffffff69',2);
  return d===1?svg(shape,width,48):svg('<g transform="translate(48 0) rotate(90)">'+shape+'</g>',48,width);
}
game('parking','让红车开到右侧出口。每辆车只能沿车身方向前后移动。拖动车辆，或点选车辆后再点亮起的目的格。一次长距离移动也只算一步。',list(6,i=>'第'+(i+1)+'关'),(t,s,l)=>{
  const garage=garages[l],cells=t.grid(6,6,'pz-lot'),box=cells.el;
  Object.assign(s,{p:garage.map(c=>c[0]),moves:0,selected:-1});
  const cars=garage.map(([,d,len],i)=>{
    const b=btn(box,'',e=>{if(e.detail===0)select(i);},'pz-car');
    b.innerHTML=carArt(i,len,d);b.setAttribute('aria-label',i?'车辆 '+(i+1):'红车');
    b.style.width=(d===1?len:1)*100/6+'%';b.style.height=(d===6?len:1)*100/6+'%';
    let drag=null;
    const axis=e=>d===1?e.clientX:e.clientY;
    t.g.on(b,'pointerdown',e=>{
      b.setPointerCapture(e.pointerId);
      const moves=parkingMoves(garage,s.p).filter(m=>m[0]===i).map(m=>(m[1]-s.p[i])/d);
      drag={a:axis(e),cell:box.clientWidth/6,min:Math.min(0,...moves),max:Math.max(0,...moves),delta:0};
      b.classList.add('pz-dragging');
    });
    t.g.on(b,'pointermove',e=>{
      if(!drag)return;
      const delta=drag.delta=Math.min(drag.max,Math.max(drag.min,(axis(e)-drag.a)/drag.cell));
      b.style.transform='translate'+(d===1?'X':'Y')+'('+delta*drag.cell+'px)';
    });
    const stop=()=>{drag=null;b.classList.remove('pz-dragging');b.style.transform='';};
    t.g.on(b,'pointerup',()=>{
      if(!drag)return;
      const step=Math.round(drag.delta);stop();
      if(step)move(i,s.p[i]+step*d);else select(i);
    });
    t.g.on(b,'pointercancel',stop);t.g.on(window,'blur',stop);
    return b;
  });
  function select(i){s.selected=s.selected===i?-1:i;t.refresh();}
  function move(i,p){
    if(!parkingMoves(garage,s.p).some(([j,k])=>j===i&&k===p))return;
    s.selected=-1;t.change(()=>{s.p[i]=p;s.moves++;},'pop');
  }
  const landing=(i,p)=>p>s.p[i]?p+garage[i][1]*(garage[i][2]-1):p;
  t.click=k=>{
    const m=parkingMoves(garage,s.p).find(([i,p])=>i===s.selected&&landing(i,p)===k);
    if(m)move(...m);
  };
  t.hint=()=>{const m=parkingAdvice(garage,s.p);if(m)move(...m);};
  t.draw=()=>{
    const available=parkingMoves(garage,s.p).filter(m=>m[0]===s.selected).map(m=>landing(...m));
    cells.forEach((b,k)=>drawCell(b,available.includes(k)?'<i class="pz-dot"></i>':k===17?'▶':''));
    cars.forEach((b,i)=>{
      b.style.left=s.p[i]%6*100/6+'%';b.style.top=y(s.p[i],6)*100/6+'%';
      b.classList.toggle('pz-picked',s.selected===i);
    });
    t.msg('已走 '+s.moves+' 步 · '+(s.selected<0?'拖动车辆移出红车':available.length?'点击绿色落点':'这辆车暂时被挡住了'));
    if(s.p[0]===16)t.win('红车成功出库，用了 '+s.moves+' 步');
  };
});
function tilePairs(n){
  const h=n+1,pairs=[];
  if(n%2===0){
    for(let i=0;i<n*h;i+=2)pairs.push([i,i+1]);
  }else for(let row=0;row<h;row+=2)for(let c=0;c<n;c++)pairs.push([row*n+c,row*n+n+c]);
  // Flip two parallel dominoes in a square to produce a fresh tiling.
  for(let k=0;k<120;k++){
    const u=pick(pairs),d=u[1]-u[0],offset=d===1?n:1;
    if(offset===1&&u[0]%n===n-1)continue;
    const v=pairs.find(b=>b[0]===u[0]+offset&&b[1]===u[1]+offset);
    if(v)[u[1],v[0]]=[v[0],u[1]];
  }
  const values=shuffle(list(n,a=>list(a+1,b=>[a,b])).flat()),pips=zeros(n*h);
  pairs.forEach(([i,j],k)=>{[pips[i],pips[j]]=shuffle(values[k].slice());});
  return {pips,pairs};
}
const dice=list(6,i=>svg([[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8]][i].map(k=>circle(10+10*(k%3),10+10*y(k,3),4,'currentColor')).join('')));
game('domino','点相邻两格组成骨牌。每种点数组合只能用一次，顺序不限，空白代表零点。点已配对的格子可以拆开。把所有格子配成一整套。',['0 至 3','0 至 4','0 至 5'],(t,s,l)=>{
  const n=l+4,{pips,pairs}=tilePairs(n),cells=t.grid(n,n+1,'pz-domino',46);
  const key=([i,j])=>edgeKey(pips[i],pips[j]);
  const row=create(t.stage,'pz-inventory');
  const tags=pairs.map(key).sort().map(k=>create(row,'','span',k));
  Object.assign(s,{chosen:[],from:-1});
  t.click=i=>{
    const k=s.chosen.findIndex(e=>e.includes(i));
    if(k>=0){s.from=-1;return t.change(()=>s.chosen.splice(k,1));}
    const from=s.from;
    if(from===i||from<0||!near(i,n,n+1).includes(from)){s.from=i===from?-1:i;t.refresh();return;}
    const e=[i,from];
    if(s.chosen.some(p=>key(p)===key(e)))return t.bad('这一对点数已经用过了');
    s.from=-1;t.change(()=>s.chosen.push(e),'pop');
  };
  t.hint=()=>{
    s.from=-1;
    const has=(a,e)=>a.some(v=>v.includes(e[0])&&v.includes(e[1]));
    const wrong=s.chosen.findIndex(e=>!has(pairs,e));
    if(wrong>=0)t.change(()=>s.chosen.splice(wrong,1));
    else t.change(()=>s.chosen.push(pairs.find(e=>!has(s.chosen,e))));
  };
  t.draw=()=>{
    const used=s.chosen.map(key);
    tags.forEach(b=>b.classList.toggle('pz-complete',used.includes(b.textContent)));
    cells.forEach((b,i)=>{
      const pair=s.chosen.find(v=>v.includes(i));
      const j=pair?.find(v=>v!==i),dir=j-i;
      const side=dir===1?'e':dir===-1?'w':dir===n?'s':'n';
      drawCell(b,dice[pips[i]],i===s.from?'pz-now':pair?'pz-paired pz-'+side:'',pips[i]+' 点');
      b.style.setProperty('--die',pair?palette[(pips[i]+pips[j])%6]:'');
    });
    t.msg('已配对 '+used.length+' / '+pairs.length+' · 空白是零点');
    if(used.length===pairs.length)t.win('每一块骨牌都找到了位置');
  };
});
function loopEdges(n){
  const pairs=[],sides=[];
  for(let i=0;i<n*n;i++){
    const a=i+y(i,n),b=a+1,c=b+n+1,d=c-1;
    sides.push([[a,b],[b,c],[d,c],[a,d]].map(([u,v])=>{
      const k=pairs.findIndex(([p,q])=>p===u&&q===v);
      return k<0?pairs.push([u,v])-1:k;
    }));
  }
  return {pairs,sides};
}
function singleLoop(pairs,a){
  const edges=pairs.filter((_,i)=>a[i]);
  if(!edges.length)return false;
  const points=new Map();
  edges.forEach(([i,j])=>{
    if(!points.has(i))points.set(i,[]);points.get(i).push(j);
    if(!points.has(j))points.set(j,[]);points.get(j).push(i);
  });
  if([...points.values()].some(v=>v.length!==2))return false;
  const walk=new Set([edges[0][0]]);
  for(const i of walk)points.get(i).forEach(j=>walk.add(j));
  return walk.size===points.size;
}
function loopPuzzle(n){
  const {pairs,sides}=loopEdges(n),answer=zeros(pairs.length);
  const inside=new Set();
  function toggle(i){sides[i].forEach(k=>answer[k]^=1);}
  while(inside.size<Math.ceil(n*n*.55)){
    const candidates=shuffle(list(n*n).filter(i=>!inside.has(i)&&(!inside.size||near(i,n).some(j=>inside.has(j)))));
    const good=candidates.find(i=>{
      toggle(i);if(singleLoop(pairs,answer))return true;toggle(i);return false;
    });
    if(good===undefined)break;inside.add(good);
  }
  return {pairs,sides,answer,clues:sides.map(ids=>sum(ids.map(k=>answer[k])))};
}
game('loop','点两个圆点之间的虚线画边，再点可擦除。数字表示这格四周要有多少条边。按数字画出一条不相交、不分叉的闭合回路。',['3 × 3','4 × 4','5 × 5'],(t,s,l)=>{
  const n=l+3,{pairs,sides,answer,clues}=loopPuzzle(n);
  const px=i=>18+52*(i%(n+1)),py=i=>18+52*y(i,n+1),size=n*52+36;
  const map=mapBoard(t,size,size,'pz-loopboard');
  const strokes=pairs.map(([i,j],k)=>{
    const b=map.point('',(px(i)+px(j))/2,(py(i)+py(j))/2,42,()=>t.click(k),'pz-edge');
    if(j-i===1)b.style.height=23/size*100+'%';else b.style.width=23/size*100+'%';
    b.setAttribute('aria-label','第 '+(k+1)+' 条边');return b;
  });
  s.a=zeros(pairs.length);
  t.click=k=>t.change(()=>s.a[k]^=1,'pop');
  t.hint=()=>correctOne(t,s,answer);
  t.draw=()=>{
    const counts=sides.map(ids=>sum(ids.map(k=>s.a[k]))),degree=zeros((n+1)**2);
    const ink=pairs.map(([i,j],k)=>{
      if(s.a[k]){degree[i]++;degree[j]++;}
      return line(px(i),py(i),px(j),py(j),s.a[k]?'#7865ec':'#98a1c3',s.a[k]?5:2)
        .replace('/>',s.a[k]?'/>':'stroke-dasharray="3 5"/>');
    }).join('');
    map.paint(ink+degree.map((v,i)=>circle(px(i),py(i),4.3,v>2?'#fa5978':v===2?'#8771f3':'#666e91')).join('')+
      clues.map((v,i)=>'<text x="'+(44+i%n*52)+'" y="'+(51+y(i,n)*52)+'" text-anchor="middle" font-size="20" font-weight="bold" fill="'+
        (counts[i]===v?'#159d78':counts[i]>v?'#f65675':'var(--text)')+'">'+v+'</text>').join(''));
    const exact=clues.filter((v,i)=>counts[i]===v).length;
    t.msg(exact===n*n?'检查是否只有一条闭合回路':'已满足 '+exact+' / '+n*n+' 个数字');
    if(exact===n*n&&singleLoop(pairs,s.a))t.win('所有线段首尾相连');
  };
});
const islands=[
  ['0001110111100001101010011','1110110100000010110000110','0000011010110110000101101','0011110100100011010110011'],
  ['111100000101110001111011000000111110','110001100101001000101110100100111001','101011100001101101110100000110110000','011011010011000100110001000101110101'],
  ['1110000001101110000011011010100011000101001110001','1011001101101110000110011000110110110000000011111','1111000000101001000011101101000110101001011111001','1000100101010101101000110010000011010100001110111']
];
function seaCheck(a,n,clues){
  const sea=components(a,0,n),land=components(a,1,n);
  const blocks=new Set(),good=new Set();
  a.forEach((v,i)=>{
    if(i%n===n-1||i>=n*n-n)return;
    const square=[i,i+1,i+n,i+n+1];
    if(square.every(k=>!a[k]))square.forEach(k=>blocks.add(k));
  });
  for(const part of land){
    const labels=part.filter(i=>clues[i]);
    if(labels.length===1&&clues[labels[0]]===part.length)good.add(labels[0]);
  }
  return {blocks,good,win:sea.length===1&&!blocks.size&&land.length===good.size,sea:sea.length};
}
game('island','点击浅色陆地将其变成海水，或再点还原。每座岛只能有一个数字，面积等于该数字。所有海水必须上下左右连通，不能出现 2×2 的纯海水区。',['5 × 5','6 × 6','7 × 7'],(t,s,l)=>{
  const n=l+5,cells=t.grid(n,n,'pz-arch');
  const source=pick(islands[l]),rot=random(4);
  const answer=list(n*n,i=>+source[[i,n*n-1-i,y(i,n)+n*(i%n),n*n-1-y(i,n)-n*(i%n)][rot]]);
  const clues=zeros(n*n);
  const regions=components(answer,1,n);
  regions.forEach(part=>clues[pick(part)]=part.length);
  s.a=list(n*n,()=>1);
  t.click=i=>{if(!clues[i])t.change(()=>s.a[i]^=1,'pop');};
  t.hint=()=>correctOne(t,s,answer);
  t.draw=()=>{
    const {good,blocks,sea,win}=seaCheck(s.a,n,clues);
    cells.forEach((b,i)=>drawCell(b,clues[i]||(!s.a[i]?'∿':''),
      blocks.has(i)?'pz-error':good.has(i)?'pz-ok':s.a[i]?'pz-land':'pz-water'));
    t.msg(blocks.size?'红色海域形成了 2 × 2 方块':'岛屿 '+good.size+' / '+regions.length+' · '+sea+' 片海域');
    if(win)t.win('海水连通，岛屿全部成形');
  };
});

function weighResult(trays,candidates,heavy){
  const side=trays[heavy];
  return {side,candidates:candidates.filter(i=>trays[i]===side)};
}
function autoTrays(n,candidates){
  const group=Math.round(candidates.length/3);
  const sides=zeros(n);
  candidates.forEach((i,j)=>sides[i]=j<group?1:j<group*2?2:0);
  return sides;
}
game('balances','只有一颗球偏重。切换左盘或右盘，点小球放入对应托盘，再点可取回。两边球数相等才能称量。利用结果排除轻球，在次数用完前锁定重球。',['8 颗','12 颗','24 颗'],(t,s,l)=>{
  const n=[8,12,24][l],heavy=random(n);
  t.noUndo=true;
  Object.assign(s,{trays:zeros(n),candidates:list(n),left:l===0?2:3,mode:1,side:-1});
  const view=create(t.stage,'pz-scale');
  const scale=create(view,'pz-beam');
  const left=create(view,'pz-pan pz-pan-left'),right=create(view,'pz-pan pz-pan-right');
  const choices=create(t.stage,'pz-choice');
  const options=['放左盘','放右盘','猜重球'].map((v,i)=>btn(choices,v,()=>{
    if(s.left||i===2){s.mode=i+1;t.refresh();}
  }));
  const rack=create(t.stage,'pz-balls');rack.style.setProperty('--cols',n===8?4:6);
  const balls=list(n,i=>btn(rack,i+1,()=>t.click(i),''));
  const weigh=t.button('称一下',()=>{
    const a=s.trays.filter(v=>v===1).length,b=s.trays.filter(v=>v===2).length;
    if(!a||a!==b)return t.bad('两边要放一样多的球，且不能空盘');
    t.change(()=>{
      Object.assign(s,weighResult(s.trays,s.candidates,heavy));
      s.left--;
      if(!s.left||s.candidates.length===1)s.mode=3;
    },'pop');
  });
  weigh.classList.add('primary');
  t.button('清盘',()=>{s.trays.fill(0);s.side=-1;t.refresh();});
  t.click=i=>{
    if(s.mode===3){
      if(i===heavy)t.win('找到了偏重的 '+(i+1)+' 号球',500+s.left*100);
      else t.lose('真正偏重的是 '+(heavy+1)+' 号球');
      return;
    }
    if(!s.left)return;
    if(s.side>=0){s.trays.fill(0);s.side=-1;}
    s.trays[i]=s.trays[i]===s.mode?0:s.mode;
    t.g.sound('tap');t.refresh();
  };
  t.hint=()=>{
    if(!s.left||s.candidates.length===1){s.mode=3;t.refresh();return;}
    s.trays=autoTrays(n,s.candidates);s.side=-1;s.mode=1;t.refresh();
    t.msg('候选球分成三组，点“称一下”缩小范围');
  };
  t.draw=()=>{
    const tilt=s.side===1?-1:s.side===2?1:0;
    scale.innerHTML=svg(path('M121 106 146 31Q150 20 154 31L179 106Z','#6571bd')+
      path('M108 103H192V112H108Z','#383b77')+line(55,28-tilt*17,245,28+tilt*17,'#6754d9',8)+
      circle(150,28,10,'#ffe29a','stroke="#ac6c1c" stroke-width="3"'),300,120);
    [left,right].forEach((el,i)=>{
      el.style.top=(48+tilt*(i?1:-1)*14)+'%';
      const numbers=list(n).filter(j=>s.trays[j]===i+1).map(j=>j+1);
      el.textContent=numbers.length<=6?numbers.join(' · '):numbers.length+' 颗';
    });
    balls.forEach((b,i)=>{
      b.className=(s.candidates.includes(i)?'':'pz-clear ')+(s.trays[i]===1?'pz-left':s.trays[i]===2?'pz-rightball':'');
      b.disabled=s.mode===3&&!s.candidates.includes(i);
    });
    options.forEach((b,i)=>{b.classList.toggle('primary',s.mode===i+1);b.disabled=!s.left&&i!==2;});
    weigh.disabled=!s.left||s.side!==-1||s.mode===3;
    const message=s.side===-1?'剩余 '+s.left+' 次称量':['两盘平衡','左盘较重','右盘较重'][s.side];
    t.msg(message+' · '+(s.mode===3?'点选你认为偏重的球':s.candidates.length+' 颗待排查'));
  };
});
function turnStrip(a,n,k){
  const ids=lines(n)[k],row=ids.map(i=>a[i]).reverse();
  ids.forEach((i,j)=>a[i]=1-row[j]);
}
function flipPuzzle(n){
  const goal=list(n*n,i=>((i%n)+y(i,n))%2),a=goal.slice(),plan=[];
  // Reversing and turning over any strip is its own inverse.
  for(let i=0;i<2*n-3;i++){
    const k=pick(list(2*n).filter(v=>v!==plan[0]));
    turnStrip(a,n,k);plan.unshift(k);
  }
  if(a.every((v,i)=>v===goal[i])){turnStrip(a,n,0);plan.unshift(0);}
  return {goal,a,plan};
}
const sun=svg(circle(20,20,9,'#fff5c6')+list(8,i=>{
  const a=i*Math.PI/4;return line(20+Math.cos(a)*13,20+Math.sin(a)*13,20+Math.cos(a)*16,20+Math.sin(a)*16,'#fff9d8',3);
}).join(''));
const moon=svg(path('M28 30A14 14 0 1 1 15 6A15 15 0 0 0 31 26Z','#ebebff')+path('M26 6 28 12 34 14 28 16 26 22 24 16 18 14 24 12Z','#ffdf9f'));
game('crossflip','点左侧或顶部的箭头，把整行或整列从另一面翻过来。日月互换，顺序也会反转。让左上角是太阳，其余格子按日月交替排布。',['3 × 3','5 × 5','7 × 7'],(t,s,l)=>{
  const n=3+2*l,{goal,a,plan}=flipPuzzle(n),all=t.grid(n+1,n+1,'pz-flip');
  Object.assign(s,{a,plan,count:0});
  const cells=[],arrows=[];
  all.forEach((b,i)=>{
    const r=y(i,n+1)-1,c=i%(n+1)-1;
    if(i===0){drawCell(b,sun,'pz-sun');b.disabled=true;return;}
    if(c<0||r<0){
      const k=r<0?n+c:r;
      arrows[k]=b;drawCell(b,r<0?'↕':'↔','pz-axis');
      b.onclick=()=>turn(k);
    }else{
      cells[r*n+c]=b;b.onclick=()=>t.msg('用左侧和顶部的箭头翻面');
    }
  });
  function turn(k){
    t.change(()=>{
      turnStrip(s.a,n,k);s.count++;
      if(s.plan[0]===k)s.plan.shift();else s.plan.unshift(k);
    },'pop');
    for(const i of lines(n)[k]){
      const b=cells[i];
      if(b.animate&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
        b.animate([{transform:'scale(1)'},{transform:k<n?'scaleX(.15)':'scaleY(.15)'},{transform:'scale(1)'}],{duration:185});
    }
  }
  t.hint=()=>turn(s.plan[0]);
  t.draw=()=>{
    const good=s.a.filter((v,i)=>v===goal[i]).length;
    cells.forEach((b,i)=>drawCell(b,s.a[i]?moon:sun,(s.a[i]?'pz-moon':'pz-sun')+(s.a[i]===goal[i]?' pz-aligned':'')));
    t.msg('日月交替 · 归位 '+good+' / '+cells.length+' · 翻面 '+s.count+' 次');
    if(good===cells.length)t.win('用 '+s.count+' 次翻面排好了日月');
  };
});
const ops=['+','−','×','÷'];
function calculate(a,b,op){
  if(op===0)return a+b;
  if(op===1)return a-b;
  if(op===2)return a*b;
  return Math.abs(b)<1e-10?null:a/b;
}
function solve24(a,fractionOnly=false,used=false){
  if(a.length===1)return Math.abs(a[0]-24)<1e-8&&(!fractionOnly||used)?[]:null;
  for(let i=0;i<a.length;i++)for(let j=0;j<a.length;j++)if(i!==j){
    for(let k=0;k<4;k++){
      if(j<i&&(k===0||k===2))continue;
      const v=calculate(a[i],a[j],k);if(v===null)continue;
      const rest=a.filter((_,p)=>p!==i&&p!==j);
      const path=solve24([...rest,v],fractionOnly,used||Math.abs(v-Math.round(v))>1e-8);
      if(path)return [[i,j,k],...path];
    }
  }
  return null;
}
function make24(l){
  if(l===2)return shuffle(pick([[3,3,8,8],[1,5,5,5],[1,3,4,6],[4,4,7,7],[1,4,5,6],[2,3,5,12]]).slice());
  for(let attempt=0;attempt<30;attempt++){
    const a=list(4,()=>1+random(l===0?7:13));
    const path=solve24(a);
    if(path&&(l||path.every(([i,j,k])=>k!==3)))return a;
  }
  return shuffle([1,2,3,4]);
}
function fraction(v){
  if(Math.abs(v-Math.round(v))<1e-8)return String(Math.round(v));
  for(let d=2;d<=2500;d++)if(Math.abs(v*d-Math.round(v*d))<1e-8)return Math.round(v*d)+'/'+d;
  return String(+v.toFixed(4));
}
game('target24','每张数字牌只能用一次。点一张牌、一个运算符，再点另一张牌，把它们合成一个新数。可以出现分数或负数。最后一张正好为 24 即可。',['基础','进阶','分数'],(t,s,l)=>{
  const values=make24(l);
  Object.assign(s,{a:values,from:-1,op:-1,log:[]});
  const board=create(t.stage,'pz-math'),log=create(board,'pz-log'),deck=create(board,'pz-cards'),pad=create(board,'pz-operators');
  const opButtons=ops.map((v,i)=>btn(pad,v,()=>{
    if(s.from<0)return t.bad('先选择第一个数字');
    s.op=i;t.refresh();
  }));
  function combine(i,j,k){
    const a=s.a[i],b=s.a[j],v=calculate(a,b,k);
    if(v===null)return t.bad('零不能作除数');
    s.from=s.op=-1;
    t.change(()=>{
      s.a=s.a.filter((_,p)=>p!==i&&p!==j);s.a.push(v);
      s.log.push([fraction(a),ops[k],fraction(b),'=',fraction(v)].join(' '));
    },'pop');
  }
  t.click=i=>{
    if(i===s.from){s.op=s.from=-1;t.refresh();return;}
    if(s.from<0||s.op<0){s.from=i;t.refresh();return;}
    combine(s.from,i,s.op);
  };
  t.hint=()=>{
    const path=solve24(s.a);
    if(!path?.length)return t.bad('这组剩余数字无解，试着撤销');
    combine(...path[0]);
  };
  t.draw=()=>{
    log.innerHTML=s.log.length?s.log.map(v=>'<div>'+v+'</div>').join(''):'<strong>24</strong>';
    deck.replaceChildren();
    s.a.forEach((v,i)=>{
      const b=btn(deck,fraction(v),()=>t.click(i),s.from===i?'pz-select':'');
      if(fraction(v).length>=4)b.classList.add('pz-fraction');
    });
    opButtons.forEach((b,i)=>b.classList.toggle('primary',s.op===i));
    t.msg(s.a.length===1?'结果为 '+fraction(s.a[0])+' · 可以撤销再试':s.from<0?'选四张牌，算出 24':s.op<0?'选择加、减、乘、除':'点第二张牌完成运算');
    if(s.a.length===1&&Math.abs(s.a[0]-24)<1e-8)t.win('算对了！最后算式为 '+s.log[2]);
  };
});
// Seven possible positions per digit. Empty positions remain tappable.
const digitMasks=['012456','25','02346','02356','1235','01356','013456','025','0123456','012356'];
const stickCoords=[[0,0,1,0],[0,0,0,1],[1,0,1,1],[0,1,1,1],[0,1,0,2],[1,1,1,2],[0,2,1,2]];
function stickBoard(a,op,b,c){
  return [digitMasks[a],op?'1':'01',digitMasks[b],digitMasks[c]].map((mask,i)=>list(i===1?2:7,j=>+mask.includes(String(j))));
}
function stickRead(a){
  const values=a.map((v,i)=>{
    const str=v.map((v,k)=>v?k:'').join('');
    return i===1?['01','1'].indexOf(str):digitMasks.indexOf(str);
  });
  if(values.includes(-1))return null;
  const [p,op,q,r]=values;
  return {text:p+(op?' − ':' + ')+q+' = '+r,valid:(op?p-q:p+q)===r};
}
function stickOptions(a){
  const result=[];
  a.forEach((v,i)=>v.forEach((s,j)=>{
    if(!s)return;
    a.forEach((w,p)=>w.forEach((u,q)=>{
      if(u)return;
      a[i][j]=0;a[p][q]=1;
      const eq=stickRead(a);
      if(eq)result.push({move:[i,j,p,q],eq});
      a[i][j]=1;a[p][q]=0;
    }));
  }));
  return result;
}
let stickLevels;
function stickPuzzle(level){
  if(!stickLevels){
    stickLevels=[[],[],[]];
    for(let left=0;left<10;left++)for(let right=0;right<10;right++)for(let op=0;op<2;op++){
      const value=op?left-right:left+right;
      if(value<0||value>9)continue;
      const a=stickBoard(left,op,right,value);
      for(const {move:[i,j,p,q],eq} of stickOptions(a))if(!eq.valid){
        const copy=a.map(v=>v.slice());copy[i][j]=0;copy[p][q]=1;
        stickLevels[i===1||p===1?2:i===p?0:1].push(copy);
      }
    }
  }
  return pick(stickLevels[level]).map(v=>v.slice());
}
game('matchstick','先点一根火柴，再点一条灰色虚线，把它移到空位。只能移动一根，允许旋转，也可改变加减号。等号固定。让算式成立。',['数字内','跨数字','运算符'],(t,s,l)=>{
  const start=stickPuzzle(l);
  s.a=start.map(v=>v.slice());s.from=null;
  const tray=create(t.stage,'pz-sticks');
  const buttons=s.a.map((v,i)=>{
    if(i===3)create(tray,'pz-equals','div','=');
    const place=create(tray,i===1?'pz-stick-op':'pz-stick-number');
    return v.map((_,j)=>{
      const [a,b,c,d]=i===1?[[.5,.5,.5,1.5],[0,1,1,1]][j]:stickCoords[j];
      const stick=btn(place,'',()=>t.click(i,j),c===a?'pz-vertical':'pz-horizontal');
      stick.setAttribute('aria-label','第 '+(i+1)+' 组，第 '+(j+1)+' 根火柴');
      stick.style.left=(a+c)*50+'%';stick.style.top=(b+d)*25+'%';return stick;
    });
  });
  const caption=create(t.stage,'pz-stick-result');
  function place(i,j,p,q){
    s.from=null;
    t.change(()=>{s.a[i][j]=0;s.a[p][q]=1;},'pop');
  }
  t.click=(i,j)=>{
    if(s.a[i][j]){
      s.from=s.from&&s.from[0]===i&&s.from[1]===j?null:[i,j];
      t.refresh();
    }else if(s.from)place(...s.from,i,j);
    else t.bad('先选择一根火柴');
  };
  t.noUndo=false;
  t.hint=()=>{
    if(JSON.stringify(s.a)!==JSON.stringify(start))t.back();
    const solution=stickOptions(s.a).find(o=>o.eq.valid);
    if(solution){
      const [i,j]=solution.move;
      s.from=[i,j];t.refresh();t.msg('已选中可移动的火柴，试试新的位置');
    }
  };
  t.draw=()=>{
    buttons.forEach((v,i)=>v.forEach((b,j)=>{
      b.classList.toggle('pz-struck',!!s.a[i][j]);
      b.classList.toggle('pz-picked',!!s.from&&s.from[0]===i&&s.from[1]===j);
    }));
    const eq=stickRead(s.a),changed=JSON.stringify(s.a)!==JSON.stringify(start);
    caption.textContent=eq?eq.text:'数字不完整';
    if(changed){
      if(eq?.valid){t.win(eq.text+'，等式成立');return;}
      t.msg('还不成立 · 撤销后再移一根');
    }else t.msg(s.from?'点击一条灰色虚线放下火柴':'移动一根火柴，让算式成立');
    buttons.flat().forEach(b=>b.disabled=changed);
  };
});

function transmission(nodes,a,start){
  const spin=zeros(nodes.length),queue=[start],jam=new Set();
  spin[start]=1;
  for(const i of queue)for(const j of nodes[i].adj)if(a[j]){
    if(!spin[j]){spin[j]=-spin[i];queue.push(j);}
    else if(spin[j]===spin[i]){jam.add(i);jam.add(j);}
  }
  return {spin,jam,connected:queue.length===sum(a)};
}
function gearPuzzle(n){
  const nodes=list(n*n,i=>({x:25+42*(i%n)+21*(y(i,n)%2),y:25+36.374*y(i,n)}));
  nodes.forEach(p=>p.adj=list(n*n).filter(j=>j!==nodes.indexOf(p)&&Math.hypot(nodes[j].x-p.x,nodes[j].y-p.y)<42.1));
  const total=2*n-1;
  let answer,outputs,spin;
  for(let attempt=0;attempt<150;attempt++){
    answer=zeros(n*n);answer[0]=1;
    while(sum(answer)<total){
      const slots=list(n*n).filter(i=>!answer[i]&&nodes[i].adj.filter(j=>answer[j]).length===1);
      if(!slots.length)break;
      const i=pick(slots);answer[i]=1;
    }
    if(sum(answer)!==total)continue;
    spin=transmission(nodes,answer,0).spin;
    outputs=list(n*n).filter(i=>i&&answer[i]&&nodes[i].adj.filter(j=>answer[j]).length===1)
      .sort((a,b)=>nodes[b].x+nodes[b].y-nodes[a].x-nodes[a].y).slice(0,n-2);
    if(outputs.length>=2&&nodes[outputs[0]].x+nodes[outputs[0]].y>n*45)break;
  }
  if(!outputs?.length||sum(answer)!==total||outputs.some(i=>!answer[i]))return gearPuzzle(n);
  const free=shuffle(list(n*n).filter(i=>!answer[i]));
  return {nodes,answer,outputs,spin,blocked:free.slice(0,n-1)};
}
const gearBody=list(12,i=>'<rect x="17" y="0" rx="1.2" width="6" height="8" transform="rotate('+30*i+' 20 20)" fill="currentColor"/>').join('')+
  circle(20,20,16.4,'currentColor')+circle(20,20,12,'#202941');
game('gears','点空轴装上齿轮，再点可以取下。相邻齿轮转向相反，三个齿轮互相咬合会卡住。用完所有齿轮，把金色动力轮接到各个输出轮，且转向都符合箭头。',reg,(t,s,l)=>{
  const n=4+l,{nodes,answer,outputs,spin:target,blocked}=gearPuzzle(n);
  const map=mapBoard(t,n*42+30,(n-1)*36.374+50,'pz-engine');
  const fixed=[0,...outputs],total=sum(answer);
  s.a=nodes.map((_,i)=>+fixed.includes(i));
  const cogs=nodes.map(({x,y},i)=>{
    const b=map.point('',x,y,43,()=>t.click(i),'pz-gear');
    b.disabled=fixed.includes(i)||blocked.includes(i);
    b.setAttribute('aria-label',i===0?'动力轮':outputs.includes(i)?'输出轮':blocked.includes(i)?'固定螺帽':'齿轮轴');
    return b;
  });
  t.click=i=>{
    if(fixed.includes(i)||blocked.includes(i))return;
    if(!s.a[i]&&sum(s.a)===total)return t.bad('齿轮已用完，点蓝色齿轮取回');
    t.change(()=>s.a[i]^=1,'pop');
  };
  t.hint=()=>correctOne(t,s,answer);
  t.draw=()=>{
    const {spin,jam,connected}=transmission(nodes,s.a,0);
    cogs.forEach((b,i)=>{
      const color=i===0?'pz-motor':jam.has(i)?'pz-jam':outputs.includes(i)?
        spin[i]===target[i]?'pz-live':'pz-goal':'pz-metal';
      const cls='pz-node pz-gear '+color+(spin[i]&&!jam.size?(spin[i]===1?' pz-cw':' pz-ccw'):'');
      if(b.className!==cls)b.className=cls;
      const label=fixed.includes(i)?target[i]===1?'↻':'↺':spin[i]?spin[i]===1?'↻':'↺':'·';
      const body=s.a[i]?svg(gearBody)+'<span>'+label+'</span>':blocked.includes(i)?'<i class="pz-bolt"></i>':'<i class="pz-axle"></i>';
      if(body!==b.pzContent){b.innerHTML=body;b.pzContent=body;}
    });
    const success=outputs.filter(i=>spin[i]===target[i]).length;
    t.msg(jam.size?'红色齿轮互相卡住了':'剩余齿轮 '+(total-sum(s.a))+' · 输出正确 '+success+' / '+outputs.length);
    if(!jam.size&&connected&&sum(s.a)===total&&success===outputs.length)t.win('每个输出轮的方向都正确');
  };
});
})();
