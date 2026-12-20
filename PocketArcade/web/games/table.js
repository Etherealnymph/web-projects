/* PocketArcade • tabletop games. All moves are resolved locally, including CPU turns. */
(() => {
'use strict';
const indices = n => Array.from({length:n}, (_, i) => i);
const pick = items => items[Math.floor(Math.random() * items.length)];
const copy = value => JSON.parse(JSON.stringify(value));
const count = (board, player) => board.filter(value => value === player).length;
function shuffled(items) {
  for (let i=items.length-1;i>0;--i) {
    const j = Math.floor(Math.random()*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}
function button(label, action, disabled=false, primary=false) {
  return '<button class="gbtn'+(primary?' primary':'')+'" data-act="'+action+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
}
function mount(g, cls) {
  const host = document.createElement('section');
  host.className = 'tb-stage tb-'+cls;
  host.innerHTML = '<div class="tb-play"></div><div class="grow tb-tools"></div>';
  g.root.append(host);
  return [host,host.firstChild,host.lastChild];
}
const rank = card => 1+card%13;
const ranks = ' A23456789TJQK';
const face = card => rank(card)===10?'10':ranks[rank(card)];
const suit = card => '♠♥♣♦'[Math.floor(card/13)%4];
function cardArt(card, cls='', spade=false) {
  if (card == null) return '<span class="tb-card tb-space '+cls+'"></span>';
  if (card===-1) return '<span class="tb-card tb-back '+cls+'"></span>';
  const sign = spade ? '♠' : suit(card);
  return '<span class="tb-card '+('♥♦'.includes(sign)?'tb-red ':'')+cls+'"><b>'+face(card)+'</b><span>'+sign+'</span></span>';
}
const undoButton = n => button('撤销','undo',!n);
function history(frames=[]) {
  return {
    get size(){return frames.length;},
    recent:()=>frames.slice(-15),
    push(s){frames.push(copy(s));if (frames.length>180) frames.shift();},
    undo(){return frames.pop();}
  };
}
function dealSpider() {
  const stock=shuffled(indices(104));
  const piles=indices(10).map(i=>stock.splice(-5-(i<4?1:0)));
  return {stock,piles,hidden:piles.map(p=>p.length-1),sets:0,turns:0};
}
function runStart(pile, hidden) {
  let i = pile.length-1;
  while (i>hidden && rank(pile[i-1])===1+rank(pile[i])) i--;
  return i;
}
function canPlace(s, from, at, to) {
  if (from===to || !s.piles[from] || !s.piles[to]) return false;
  const src=s.piles[from],dst=s.piles[to];
  return at>=runStart(src,s.hidden[from]) && at>=0 && at<src.length &&
    (!dst.length || rank(dst[dst.length-1])===rank(src[at])+1);
}
function tidySpider(s) {
  s.piles.forEach((p,i)=>{
    s.hidden[i]=Math.max(0,Math.min(p.length-1,s.hidden[i]));
    if (p.length-runStart(p,s.hidden[i])===13) {
      p.splice(-13);
      s.hidden[i]=Math.max(0,Math.min(p.length-1,s.hidden[i]));
      s.sets++;
    }
  });
}
function spiderHints(s) {
  const hints=[];
  s.piles.forEach((p,from)=>{
    if (!p.length) return;
    const top=runStart(p,s.hidden[from]);
    for(let at=top;at<p.length;at++) {
      s.piles.forEach((dst,to)=>{
        if(!canPlace(s,from,at,to) || (!dst.length && !at)) return;
        const size=p.length-at;
        const join=dst.length?dst.length-runStart(dst,s.hidden[to]):0;
        const score=(size+join===13?1000:0)+(at && at===s.hidden[from]?100:0)+
              (at===top?20:0)+join*2+size+(dst.length?10:0);
        hints.push({from,at,to,score});
      });
    }
  });
  return hints.sort((a,b)=>b.score-a.score);
}
window.register('spider','点选一张牌或连续牌组，再点比它大 1 的列，也可直接拖动。空列可接任意牌。凑齐同列从 K 到 A 的 13 张牌即可收走，共 8 组。填满空列后才能发牌。',g=>{
  const [,play,tools]=mount(g,'spider');
  function validBoard(state){
    if(!Array.isArray(state.stock)||!Array.isArray(state.piles)||!Array.isArray(state.hidden)||
       state.piles.length!==10||state.hidden.length!==10||!state.piles.every(Array.isArray))return false;
    const cards=[...state.stock,...state.piles.flat()];
    return Number.isInteger(state.sets)&&state.sets>=0&&state.sets<8&&
      Number.isInteger(state.turns)&&state.turns>=0&&state.stock.length%10===0&&
      cards.length===104-state.sets*13&&new Set(cards).size===cards.length&&
      cards.every(c=>Number.isInteger(c)&&c>=0&&c<104)&&
      state.hidden.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=Math.max(0,state.piles[i].length-1));
  }
  const saved=g.restore?.(v=>validBoard(v.board)&&Array.isArray(v.undo)&&v.undo.every(validBoard));
  const hist=history(saved?.undo);
  let s=saved?.board||dealSpider(), selected=null, target=-1, hintNo=0, drag=null;
  const save=()=>g.checkpoint?.({board:s,undo:hist.recent()});
  play.innerHTML='<div class="tb-felt"><div class="tb-spread"></div><div class="tb-rack"></div></div>';
  const spread=play.querySelector('.tb-spread'),rack=play.querySelector('.tb-rack');
  function draw(note) {
    const canDeal=s.stock.length>0 && s.piles.every(p=>p.length);
    const score=Math.max(0,s.sets*1000 + 20*(44-s.hidden.reduce((a,b)=>a+b,0))-s.turns);
    g.score(score);
    const deep=Math.max(...s.piles.map((p,i)=>p.length-s.hidden[i]*0.55));
    spread.style.setProperty('--gap-scale', Math.min(1,15/deep));
    spread.innerHTML=s.piles.map((p,i)=>{
      const active=selected && selected.from===i;
      const legal=selected&&canPlace(s,selected.from,selected.at,i);
      const label='第 '+(i+1)+' 列'+(p.length?'，底牌 '+face(p[p.length-1]):'，空列');
      return '<div class="tb-col'+(legal?' tb-can':'')+(target===i?' tb-target':'')+'" data-col="'+i+'" aria-label="'+label+'">'+
        (p.length ? p.map((c,j)=>'<div data-at="'+j+'" class="tb-stack'+(j<s.hidden[i]?' tb-down':'')+
          (active && j>=selected.at?' tb-chosen':'')+'">'+cardArt(j<s.hidden[i]?-1:c,'',true)+'</div>').join(''):
        '<span class="tb-card tb-space">+</span>')+'</div>';
    }).join('');
    rack.innerHTML='<div class="tb-runs" aria-label="已收 '+s.sets+' 组">'+indices(8).map(i=>i<s.sets?'<b>♠</b>':'<i></i>').join('')+
      '</div><span>'+s.sets+' / 8 组</span><span>'+s.turns+' 步</span>';
    const stalled=!canDeal && !spiderHints(s).length && s.sets!==8;
    tools.innerHTML=undoButton(hist.size)+button('提示','hint')+button('发牌 × '+s.stock.length/10,'deal',!s.stock.length,true)+
      (stalled?button('结算','settle'):'');
    g.status(note || (stalled?'没有新走法了，可撤销或结算':'选中降序牌组，移到大 1 的牌上'));
    if(s.sets===8)g.end(true,'收齐 8 组黑桃，共 '+s.turns+' 步');
  }
  function complete(action) {
    hist.push(s);
    action();
    const previous=s.sets;
    tidySpider(s);s.turns++;selected=null;target=-1;hintNo=0;
    if(s.sets!==8)save();
    g.sound(s.sets>previous?'good':'pop');
    draw(s.sets>previous?'收齐一组黑桃！':'');
  }
  function select(from,at) {
    target=-1;
    if (selected && canPlace(s,selected.from,selected.at,from)) {
      complete(()=>s.piles[from].push(...s.piles[selected.from].splice(selected.at)));
    } else if (!s.piles[from].length || (selected&&selected.from===from&&selected.at===at)) {
      selected=null;draw();
    } else if (at<runStart(s.piles[from],s.hidden[from])) {
      selected=null;draw('只能移动已翻开的连续降序牌');
    } else {
      selected={from,at};g.sound('tap');draw('点高亮列移动，再点所选牌可取消');
    }
  }
  g.on(tools,'click',e=>{
    if (drag) return;
    const act=e.target.dataset.act;
    if(act==='undo'&&hist.size) {
      s=hist.undo();selected=null;target=-1;hintNo=0;save();draw();
    } else if(act==='deal'&&s.stock.length){
      if(s.piles.some(p=>!p.length))return g.status('先把牌移到所有空列，再发牌');
      complete(()=>s.piles.forEach(p=>p.push(s.stock.pop())));
    } else if(act==='hint'){
      const hints=spiderHints(s);
      if(!hints.length){selected=null;target=-1;return draw(s.stock.length?'先发一轮新牌试试':'没有可用的走法，可撤销或结算');}
      const h=hints[hintNo++%hints.length];
      selected=h;target=h.to;
      draw('第 '+(h.from+1)+' 列 → 第 '+(h.to+1)+' 列，再点提示可换一组');
    } else if(act==='settle') g.end(false,'已收齐 '+s.sets+' 组，共 '+s.turns+' 步');
  });
  g.on(spread,'pointerdown',e=>{
    if(e.button!==0||drag)return;
    const col=e.target.closest('[data-col]');
    if(!col)return;
    const from=+col.dataset.col, card=e.target.closest('[data-at]');
    const at=card?+card.dataset.at:s.piles[from].length-1;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,from,at,col};
    spread.setPointerCapture(e.pointerId);
  });
  g.on(spread,'pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const {x,y,from,at,col}=drag,dx=e.clientX-x,dy=e.clientY-y;
    if(!drag.cards && Math.hypot(dx,dy)>8 && at>=0 && at>=runStart(s.piles[from],s.hidden[from])) {
      drag.cards=Array.from(col.children).slice(at);
      col.classList.add('tb-dragging');
    }
    if(drag.cards)drag.cards.forEach(c=>c.style.transform='translate('+dx+'px,'+dy+'px)');
  });
  g.on(spread,'pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const {from,at,cards}=drag;drag=null;
    if(cards){
      const rect=spread.getBoundingClientRect(),to=Math.floor((e.clientX-rect.left)/rect.width*10);
      if(e.clientY>=rect.top-16 && e.clientY<=rect.bottom+65 && canPlace(s,from,at,to)){
        complete(()=>s.piles[to].push(...s.piles[from].splice(at)));
      } else {selected=null;target=-1;draw();}
    }else select(from,at);
  });
  g.on(spread,'lostpointercapture',()=>{if(drag){drag=null;draw();}});
  draw();
});

// Deal in a legal removal order. A solution exists even without recycling the stock.
function setupPatience(pyramid) {
  const byRank=indices(13).map(r=>shuffled(indices(4).map(k=>r+13*k)));
  const cards=Array(pyramid?28:35),draws=[];
  if(pyramid) {
    // Each pair is assigned to two exposed positions, or to one position and the stock.
    const pairs=byRank[12].map(k=>[k]);
    for(let r=0;r<6;r++)for(let k=0;k<4;k++) {
      pairs.push(shuffled([byRank[r][k],byRank[11-r][k]]));
    }
    shuffled(pairs);
    const occupied={cards:indices(28)};
    while(occupied.cards.some(v=>v!==null)){
      const open=shuffled(indices(28).filter(i=>uncovered(occupied,i,true)));
      const [a,b]=pairs.pop(),i=open.pop();
      cards[i]=a; occupied.cards[i]=null;
      if(b!=null){
        if(open.length && Math.random()<.54){
          const j=open.pop();cards[j]=b;occupied.cards[j]=null;
        }else draws.push(b);
      }
    }
    for(const card of pairs.flat())draws.splice(Math.floor(Math.random()*(draws.length+1)),0,card);
  } else {
    // Split four complete cycles into runs, reverse some, then shuffle the runs.
    // The first card in each run goes to stock, the rest are reachable in order.
    const offset=Math.floor(Math.random()*13);
    const ordered=indices(52).map(i=>byRank[(i+offset)%13].pop());
    const lengths=Array(14+Math.floor(Math.random()*4)).fill(2);
    for(let i=lengths.length;i<35;i++)lengths[Math.floor(Math.random()*lengths.length)]++;
    const runs=shuffled(lengths.map(n=>{
      const run=ordered.splice(0,n);return Math.random()<.5?run:run.reverse();
    }));
    const next=indices(7).map(i=>i+28);
    for(const run of runs){
      draws.push(run.shift());
      for(const card of run) {
        const col=pick(indices(7).filter(i=>next[i]>=0));
        cards[next[col]]=card;next[col]-=7;
      }
    }
    draws.push(...ordered);
  }
  const stock=draws.reverse();
  return {stock,cards,waste:pyramid?[]:[stock.pop()],turns:0,recycle:pyramid?1:0};
}
const tri=row=>row*(row+1)/2;
const rowFor=i=>Math.floor((Math.sqrt(8*i+1)-1)/2);
function uncovered(s,i,pyramid) {
  if (s.cards[i]==null) return false;
  if (!pyramid) return s.cards[i+7]==null;
  const a=i+rowFor(i)+1;
  return s.cards[a]==null&&s.cards[a+1]==null;
}
function patience(g,pyramid) {
  const [host,play,tools]=mount(g,pyramid?'pyramid':'golf');
  let s=setupPatience(pyramid),selected=null,help=[],rotation=0;
  const hist=history();
  const exposed=()=>indices(s.cards.length).filter(i=>uncovered(s,i,pyramid));
  const top=()=>s.waste[s.waste.length-1];
  const value=i=>rank(i===-1?top():s.cards[i]);
  const beside=i=>[1,12].includes(Math.abs(value(i)-value(-1)));
  function hints() {
    const options=exposed(),list=[];
    if (!pyramid) return options.filter(beside).map(i=>[i]);
    if(s.waste.length) options.push(-1);
    options.forEach((a,k)=>{
      if(value(a)===13) list.push([a]);
      else for(const b of options.slice(k+1)) if(value(a)+value(b)===13) list.push([a,b]);
    });
    return list;
  }
  const canDraw=()=>s.stock.length>0 || (s.recycle && s.waste.length>1);
  function draw(note) {
    const left=s.cards.filter(c=>c!=null).length, cleared=s.cards.length-left;
    const stalled=left && !canDraw() && !hints().length;
    const title=(i,c)=>'<button class="tb-take'+(i===selected?' tb-selected':'')+(help.includes(i)?' tb-hint':'')+'" data-pick="'+i+'" aria-label="'+suit(c)+face(c)+'">'+cardArt(c)+'</button>';
    const board=s.cards.map((c,i)=>{
      if(c==null)return '';
      const r=pyramid?rowFor(i):Math.floor(i/7),x=pyramid?(i-tri(r)+(6-r)/2):i%7;
      const open=uncovered(s,i,pyramid);
      return '<div class="tb-spot" style="left:'+x*100/7+'%;top:calc(var(--tb-row) * '+r+')">'+
        (open?title(i,c):cardArt(c,'tb-covered'))+'</div>';
    }).join('');
    play.innerHTML='<div class="tb-felt"><div class="tb-tableau">'+board+'</div><div class="tb-stock">'+
      '<button data-act="next" class="tb-take" aria-label="翻牌">'+cardArt(s.stock.length?-1:null)+'</button>'+
      '<div>'+(s.stock.length?'余 '+s.stock.length+' 张':canDraw()?'可回收':'已翻完')+'</div>'+
      (pyramid&&s.waste.length?title(-1,top()):cardArt(top()))+
      '<div>已消除<br><strong>'+cleared+' / '+s.cards.length+'</strong></div></div></div>';
    tools.innerHTML=undoButton(hist.size)+button('提示','hint')+button(s.stock.length?'翻牌':'回收', 'next',!canDraw(),true)+(stalled?button('结算','settle'):'');
    g.status(note || (stalled?'没有可消的牌，可撤销或结算':pyramid?'两张牌合为 13，K 单独消除':'点选与底牌相差 1 的牌，A 与 K 也相邻'));
    g.score(cleared*50+(!left?s.stock.length*10:0));
    if(!left)g.end(true,'牌阵已清空，共 '+s.turns+' 步');
  }
  function playMove(action) {
    hist.push(s);action();s.turns++;selected=null;rotation=0;help=[];
    g.sound('pop');draw();
  }
  g.on(host,'click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const act=btn.dataset.act;
    if(act==='undo'&&hist.size) {
      s=hist.undo();selected=null;rotation=0;help=[];draw();
    } else if(act==='next'&&canDraw()) {
      playMove(()=>{
        if(!s.stock.length){s.stock=s.waste.reverse();s.waste=[];s.recycle--;}
        s.waste.push(s.stock.pop());
      });
    } else if(act==='hint') {
      const moves=hints();selected=null;
      help=moves.length?moves[rotation++%moves.length]:[];
      draw(help.length?'点亮起的牌消除':canDraw()?'没有可消的牌，试试翻牌':'');
    } else if(act==='settle') {
      g.end(false,'牌阵还剩 '+s.cards.filter(c=>c!=null).length+' 张');
    } else if(btn.dataset.pick!=null) {
      const i=+btn.dataset.pick;
      help=[];
      if(!pyramid){
        if(!beside(i))return draw('请选与 '+face(top())+' 相邻的点数');
        playMove(()=>{s.waste.push(s.cards[i]);s.cards[i]=null;});
      }else if(i===selected){selected=null;draw();}
      else if(value(i)===13 || (selected!=null && value(i)+value(selected)===13)) {
        const remove=j=>{if(j===-1)s.waste.pop();else s.cards[j]=null;};
        playMove(()=>{if(value(i)!==13)remove(selected);remove(i);});
      }else{
        selected=i;g.sound('tap');draw('再点一张 '+ranks[13-value(i)].replace('T','10')+' 即可消除');
      }
    }
  });
  draw();
}
window.register('golf','从每列下端取一张比底牌大或小 1 的牌，它会替换底牌。A 和 K 相邻。无牌可接时翻一张新底牌，消完 35 张牌获胜。',g=>patience(g,false));
window.register('pyramid','点选两张未被压住且点数合计为 13 的牌消除。A 算 1，J 算 11，Q 算 12，K 单点即消。可用翻出的底牌配对，牌库允许回收一次，清空塔身即可。',g=>patience(g,true));

/* Board games. A snapshot is taken before the human move, never between CPU moves. */
const axes=[[1,0],[0,1],[1,1],[1,-1]];
const inside=(x,y,w,h=w)=>x>=0&&x<w&&y>=0&&y<h;
function line(b,i,w,h,dx,dy,p) {
  const cells=[];
  let x=i%w+dx,y=Math.floor(i/w)+dy;
  while(inside(x,y,w,h)&&b[x+y*w]===p) {cells.push(x+y*w);x+=dx;y+=dy;}
  return {cells,free:inside(x,y,w,h)&&!b[x+y*w],stop:inside(x,y,w,h)?x+y*w:-1};
}
function streak(b,i,w,h,n) {
  for (const [dx,dy] of axes) {
    const a=line(b,i,w,h,dx,dy,b[i]),c=line(b,i,w,h,-dx,-dy,b[i]);
    if(a.cells.length+c.cells.length+1>=n)return [...a.cells,i,...c.cells];
  }
}
function best(moves,weight) {
  let max=-Infinity,tied=[];
  for(const move of moves){
    const v=weight(move);
    if(v>max){max=v;tied=[move];}else if(v===max)tied.push(move);
  }
  return pick(tied);
}
function nearby(b,w,i){
  const x=i%w,y=Math.floor(i/w);
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
    if(inside(x+dx,y+dy,w) && b[i+dy*w+dx])return true;
  }
  return false;
}
// Score all five-cell windows, including broken threes and interrupted fours.
const GI=indices(225);
const GWindows=GI.map(i=>{
  const list=[];
  for(const [dx,dy] of axes) {
    const d=dx+15*dy, group=[];
    for(let k=0;k<5;k++){
      const x=i%15-k*dx,y=Math.floor(i/15)-k*dy;
      if(inside(x,y,15)&&inside(x+dx*4,y+dy*4,15))group.push(i-k*d);
    }
    list.push({d,group});
  }
  return list;
});
function threats(b,i,p) {
  let sum=0,force=0,live=0,openFour=false;
  for(const {group,d} of GWindows[i]){
    let prior=-1,fours=0,threes=0,val=0;
    for(const start of group){
      let n=0,zero=-1;
      for(let off=0;off<5;off++){
        const k=start+off*d;
        if(b[k]===p)n++;
        else if(b[k]){n=-1;break;}
        else if(k!==i)zero=k;
      }
      if(n===4)return 10000000;
      if(n===3&&zero!==prior){fours++;prior=zero;}
      if(n===2)threes++;
      if(n>=0)val+=[1,14,145,5500][n];
    }
    if(fours>=2)openFour=true;
    if(fours)force++;else if(threes>=3)live++;
    sum+=val;
  }
  if(openFour)return 400000;
  return sum+(force>=2?350000:force&&live?130000:live>=2?36000:live*1450);
}
function gCandidates(b,moves,p) {
  const result=[];
  for(const i of moves){
    if(b[i]||!nearby(b,15,i))continue;
    const attack=threats(b,i,p),block=threats(b,i,3-p);
    const mid=14-Math.abs(i%15-7)-Math.abs(Math.floor(i/15)-7);
    result.push({i,attack,block,v:attack+block*.91+mid});
  }
  return result.sort((a,c)=>c.v-a.v);
}
function gAdvice(b,p,difficulty=1,moves=GI) {
  const list=gCandidates(b,moves,p);
  if(!list.length)return 112;
  const direct=list.find(m=>m.attack===10000000)||list.find(m=>m.block===10000000);
  if(direct)return direct.i;
  if(!difficulty)return pick(list.slice(0,4)).i;
  if(difficulty===1||list[0].attack>=300000)return list[0].i;
  // Compare the best few choices against forcing replies. Mutations are undone in place.
  const bestFew=list.slice(0,8);
  for(const m of bestFew){
    b[m.i]=p;
    const replies=gCandidates(b,moves,3-p).slice(0,5);
    let worst=Infinity;
    for(const response of replies){
      b[response.i]=3-p;
      const continuation=gCandidates(b,moves,p)[0];
      const next=continuation?continuation.attack-.65*continuation.block:0;
      const value=next>9000000?200000:Math.max(-250000,Math.min(200000,next))*.52-response.attack;
      worst=Math.min(worst,value);
      b[response.i]=0;
    }
    b[m.i]=0;
    if(Number.isFinite(worst))m.v+=worst*.85;
  }
  return bestFew.sort((a,c)=>c.v-a.v)[0].i;
}
const gomoku={
  id:'gomoku',w:15,h:15,desc:'黑棋先行。横、竖或斜向连成至少 5 子即胜。触屏上先点选交叉点，可滑动微调，再点同一位置或按“落子”。鼠标可直接落子。首手前可选人机难度或同屏双人。',
  legal:s=>GI.filter(i=>!s.b[i]),
  choose:(s,moves)=>gAdvice(s.b,2,s.difficulty??1,moves),
  apply(s,i){s.b[i]=s.player;s.win=streak(s.b,i,15,15,5);}
};
window.register('gomoku',gomoku.desc,g=>{
  const [host,play,tools]=mount(g,'gomoku');
  const saved=g.restore?.(v=>v&&[0,1,2,3].includes(v.mode)&&Array.isArray(v.moves)&&
    v.moves.length<225&&new Set(v.moves).size===v.moves.length&&v.moves.every(i=>GI.includes(i)));
  let mode=saved?.mode??1,moves=saved?.moves||[],b=Array(225).fill(0);
  moves.forEach((i,j)=>b[i]=1+j%2);
  let pending=-1,finished=false,holding=null,thinking=false;
  const names=['入门','进阶','高手','双人'];
  const who=()=>1+moves.length%2;
  const coord=i=>'ABCDEFGHJKLMNOP'[i%15]+(15-Math.floor(i/15));
  const modes=document.createElement('div');modes.className='tb-gmodes';host.prepend(modes);
  play.innerHTML='<div class="tb-wood"><div class="tb-ggrid"></div><div class="tb-gcursor" hidden></div></div>';
  const grid=play.querySelector('.tb-ggrid'),cursor=play.querySelector('.tb-gcursor');
  grid.innerHTML=GI.map(i=>'<button aria-label="'+coord(i)+'" class="tb-cell'+
    ([3,7,11].includes(i%15)&&[3,7,11].includes(Math.floor(i/15))?' tb-star':'')+'" data-cell="'+i+'"></button>').join('');
  const cells=Array.from(grid.children);grid.append(cursor);
  function preview(i) {
    pending=i;
    cursor.hidden=i<0;
    if(i>=0) {
      cursor.style.left=(i%15+.5)*100/15+'%';
      cursor.style.top=(Math.floor(i/15)+.5)*100/15+'%';
      cursor.classList.toggle('tb-white',who()===2);
    }
    const place=tools.querySelector('[data-act="place"]');
    if(place){place.disabled=i<0;place.textContent=i>=0?coord(i)+' 落子':'确认落子';}
  }
  function draw(note) {
    modes.innerHTML=names.map((name,i)=>'<button data-mode="'+i+'" aria-pressed="'+(mode===i)+'"'+(moves.length?' disabled':'')+'>'+name+'</button>').join('');
    cells.forEach((el,i)=>{
      const last=moves[moves.length-1]===i;
      el.classList.toggle('tb-last',last);
      if(!b[i])el.innerHTML='';
      else if(!el.firstChild)el.innerHTML='<span class="tb-stone tb-own'+b[i]+'"></span>';
      el.setAttribute('aria-label',coord(i)+(b[i]===1?' 黑':b[i]?' 白':''));
    });
    tools.innerHTML=button('悔棋','undo',!moves.length||thinking)+button('提示','hint',thinking)+button('确认落子','place',true,true);
    preview(-1);
    g.status(note||('第 '+(moves.length+1)+' 手 · '+(thinking?'电脑思考中…':(who()===1?'黑棋':'白棋')+'落子')));
    g.score(moves.length*2);
  }
  function bot(){
    thinking=true;
    g.after(()=>{thinking=false;put(gAdvice(b,2,mode));},360);
  }
  function put(i){
    if(i<0||b[i]||thinking||finished)return;
    const s={b,player:who()};gomoku.apply(s,i);
    moves.push(i);g.sound(s.player===1?330:450);
    if(s.win||moves.length===225){
      finished=true;
      const name=s.win?(s.player===1?'黑棋获胜':'白棋获胜'):'和棋';
      draw(name);
      if(s.win){
        const sorted=s.win.slice().sort((a,b)=>a-b),a=sorted[0],c=sorted[sorted.length-1];
        for(const j of sorted)cells[j].classList.add('tb-win');
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('viewBox','0 0 150 150');
        svg.innerHTML='<path d="M'+(a%15*10+5)+' '+(Math.floor(a/15)*10+5)+' L'+(c%15*10+5)+' '+(Math.floor(c/15)*10+5)+'"/>';
        grid.append(svg);
      }
      const won=!!s.win&&(s.player===1||mode===3);
      g.score(won?2000+(mode===3?0:mode*400)-moves.length*3:moves.length*2);
      g.checkpoint?.(null);
      g.after(()=>g.end(won,name+' · '+moves.length+' 手'),1450);
      return;
    }
    g.checkpoint?.({mode,moves});
    if(who()===2&&mode!==3)bot();
    draw();
  }
  function at(e){
    const r=grid.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)*15/r.width),y=Math.floor((e.clientY-r.top)*15/r.height);
    return inside(x,y,15)&&!b[x+15*y]?x+15*y:-1;
  }
  g.on(grid,'pointerdown',e=>{
    if(e.button!==0||finished||thinking||holding)return;
    const i=at(e);if(i<0)return;
    holding={id:e.pointerId,cell:i,direct:e.pointerType==='mouse'||pending===i};
    grid.setPointerCapture(holding.id);preview(i);
  });
  g.on(grid,'pointermove',e=>{
    if(holding?.id!==e.pointerId)return;
    const i=at(e);if(i!==holding.cell)holding.direct=false;
    if(i!==pending)preview(i);
  });
  g.on(grid,'pointerup',e=>{
    if(holding?.id!==e.pointerId)return;
    const direct=holding.direct;holding=null;
    if(direct)put(pending);
    else if(pending>=0)g.status('已选 '+coord(pending)+'，再点一次确认落子');
  });
  for(const event of ['lostpointercapture','pointercancel'])g.on(grid,event,()=>{holding=null;});
  g.on(grid,'click',e=>{
    if(!e.detail&&e.target.closest('[data-cell]'))put(+e.target.closest('[data-cell]').dataset.cell);
  });
  g.on(host,'click',e=>{
    if(thinking||finished||holding)return;
    const {act,mode:d}=e.target.dataset;
    if(d!=null&&!moves.length){mode=+d;draw();return;}
    if(act==='place')put(pending);
    if(act==='undo'&&moves.length){
      b[moves.pop()]=0;
      if(mode!==3&&moves.length)b[moves.pop()]=0;
      g.checkpoint?.(moves.length?{mode,moves}:null);
      draw();
    }
    if(act==='hint'){
      preview(gAdvice(b,who(),2));g.status('推荐 '+coord(pending)+'，可确认或另选');
    }
  });
  if(mode!==3&&who()===2)bot();draw();
});
function flips(b,i,p) {
  if(b[i])return [];
  const list=[];
  for(const [x,y] of axes)for(const d of [1,-1]){
    const ray=line(b,i,8,8,d*x,d*y,3-p);
    if(b[ray.stop]===p)list.push(...ray.cells);
  }
  return list;
}
const reversi={
  id:'reversi',w:8,h:8,
  desc:'你执黑棋。将对方棋子夹在新子和已有棋子之间，横、竖、斜线上的夹子都会翻色。无处落子自动跳过，双方均无棋可下时子多者胜。',
  info:'落在小圆点上，夹住白棋并翻色',
  init(s){s.b[27]=s.b[36]=2;s.b[28]=s.b[35]=1;},
  legal:(s,p)=>indices(64).filter(i=>flips(s.b,i,p).length),
  choose:(s,moves)=>best(moves,i=>{
    const b=s.b.slice(),f=flips(b,i,2);
    for(const j of f)b[j]=2;
    b[i]=2;
    const x=Math.min(i%8,7-i%8),y=Math.min(Math.floor(i/8),7-Math.floor(i/8));
    const risk=x<=1&&y<=1&&!s.b[(i<32?0:56)+(i%8<4?0:7)];
    const position=(!x&&!y)?120:risk?-40:(!x||!y)?10:0;
    const mobility=reversi.legal({b},1).length;
    return position+f.length*(s.turn>44?3:0.6)-mobility*2;
  }),
  apply(s,i){
    const changed=flips(s.b,i,s.player);
    s.b[i]=s.player;for(const j of changed)s.b[j]=s.player;
    s.flipped=changed;
  }
};
function drops(b) {
  const out=[];
  for(const x of [3,2,4,1,5,0,6])for(let i=35+x;i>=0;i-=7)if(!b[i]){out.push(i);break;}
  return out;
}
// Depth-limited negamax search with alpha-beta pruning.
function dropSearch(b,i,p,depth,alpha,beta) {
  b[i]=p;
  let v;
  if(streak(b,i,7,6,4))v=10000+depth;
  else if(!depth)v=3-Math.abs(i%7-3);
  else {
    const list=drops(b);
    let reply=-Infinity;
    for(const j of list){
      reply=Math.max(reply,dropSearch(b,j,3-p,depth-1,-beta,-alpha));
      beta=Math.min(beta,-reply);
      if(alpha>=beta)break;
    }
    v=list.length?-reply:0;
  }
  b[i]=0;
  return v;
}
const connect={
  id:'connect',w:7,h:6,desc:'你用橙色棋，点击任意一列把棋子落到最下方。横、竖或斜线连成四子获胜。',
  info:'点选一列投入橙色棋子',
  legal:s=>drops(s.b),
  choose:(s,moves)=>best(moves,i=>dropSearch(s.b,i,2,4,-Infinity,Infinity)*10-Math.abs(i%7-3)),
  apply(s,i){s.b[i]=s.player;s.win=streak(s.b,i,7,6,4);}
};
function morrisMoves(b,p) {
  const open=indices(9).filter(i=>!b[i]),moves=[];
  if(count(b,p)<3) return open.map(i=>({from:-1,to:i}));
  for(const to of open) for(let from=0;from<9;from++){
    if(b[from]!==p)continue;
    const d=Math.abs(from-to);
    if(from===4 || to===4 || d===3 || (d===1 && Math.floor(from/3)===Math.floor(to/3))) moves.push({from,to});
  }
  return moves;
}
function moveStone(b,{from,to},p){
  if(from>=0)b[from]=0;
  b[to]=p;
}
function morrisValue(board,move,p,depth) {
  const b=board.slice();moveStone(b,move,p);
  if(streak(b,move.to,3,3,3))return 100+depth;
  const replies=morrisMoves(b,3-p);
  if(!replies.length)return 100+depth;
  if(!depth)return (b[4]===p?1:b[4]?-1:0);
  return -Math.max(...replies.map(m=>morrisValue(b,m,3-p,depth-1)));
}
const morris={
  id:'morris',w:3,h:3,
  desc:'黑棋先行，双方各放 3 子，然后沿连线移动一子到相邻空点。先连成直线三子或困住对手获胜。局面重复三次或 60 步未决为和棋。',
  info:'你执黑棋，先放置 3 子',
  init(s){s.visits={};},
  legal:(s,p)=>morrisMoves(s.b,p),
  choose:(s,moves)=>best(moves,m=>morrisValue(s.b,m,2,4)),
  apply(s,m){
    moveStone(s.b,m,s.player);
    s.win=streak(s.b,m.to,3,3,3);
    const key=s.b.join('')+s.player;
    s.visits[key]=(s.visits[key]||0)+1;
    s.draw=s.visits[key]>=3 || s.turn>=59;
  }
};
// Edges 0..19 run horizontally, 20..39 vertically on the 5x5 dot lattice.
const boxes=indices(16).map(i=>[i,i+4,20+i+Math.floor(i/4),21+i+Math.floor(i/4)]);
const touches=indices(40).map(i=>indices(16).filter(k=>boxes[k].includes(i)));
const dots={
  id:'dots',w:5,h:5,desc:'点相邻两点之间的虚线画一条边。画完一个方格的最后一条边即可占领它，并继续行动。16 格全满后，占格多者胜。',
  info:'你用蓝线，封闭方格可再画一笔',
  init(s){s.b=Array(40).fill(0);s.owners=Array(16).fill(0);},
  legal:s=>indices(40).filter(i=>!s.b[i]),
  choose:(s,moves)=>best(moves,i=>touches[i].reduce((v,k)=>{
    const edges=boxes[k].filter(e=>s.b[e]).length;
    return v+[0,1,-10,100][edges];
  },0)),
  apply(s,i){
    s.b[i]=s.player;
    for(const k of touches[i])if(boxes[k].every(e=>s.b[e])){s.owners[k]=s.player;s.extra=true;}
  }
};
function dotBoard(s){
  const pos=n=>(100*n+22)/444*100+'%';
  let html='';
  s.owners.forEach((v,i)=>{
    if(v)html+='<b class="tb-box tb-own'+v+'" style="top:'+pos(Math.floor(i/4))+';left:'+pos(i%4)+'">'+(v===1?'你':'机')+'</b>';
  });
  for(let i=0;i<25;i++)html+='<span class="tb-dot" style="left:'+pos(i%5)+';top:'+pos(Math.floor(i/5))+'"></span>';
  s.b.forEach((v,i)=>{
    const vert=i>=20,j=vert?i-20:i;
    const x=vert?j%5:j%4+.5,y=vert?Math.floor(j/5)+.5:Math.floor(j/4);
    html+='<button class="tb-edge tb-own'+v+(vert?' tb-vert':'')+(i===s.last?' tb-last':'')+
      '" style="left:'+pos(x)+';top:'+pos(y)+'" data-cell="'+i+'" aria-label="'+(vert?'竖线':'横线')+(j+1)+'"></button>';
  });
  return html;
}
function gameBoard(g,rules) {
  const {w,h,id}=rules,[,play,tools]=mount(g,id);
  const counted=rules===dots || rules===reversi, hist=history();
  let s={player:1,turn:0,last:-1,b:Array(w*h).fill(0)}, selected=-1,finished=false;
  if(rules.init)rules.init(s);
  const summary=()=>{
    const grid=s.owners||s.b;
    return [count(grid,1),count(grid,2)];
  };
  function draw(note) {
    const legal=rules.legal(s,s.player), scores=summary();
    const placing=rules===morris && count(s.b,1)===3;
    let board='';
    if(rules===dots)board=dotBoard(s);
    else {
      if(rules===morris)board='<svg viewBox="0 0 300 300" class="tb-lines"><path d="M50 50H250V250H50ZM50 50L250 250M250 50L50 250M150 50V250M50 150H250"/></svg>';
      for(let i=0;i<w*h;i++){
        const color=s.b[i],x=i%w,y=Math.floor(i/w);
        const possible=s.player===1 && ((rules===reversi&&legal.includes(i)) ||
          (rules===morris&&placing&&selected>=0&&legal.some(m=>m.from===selected&&m.to===i)));
        const state=(i===s.last?' tb-last':'')+(i===selected?' tb-selected':'')+(s.win&&s.win.includes(i)?' tb-win':'')+
          (possible?' tb-legal':'')+(s.flipped&&s.flipped.includes(i)?' tb-flip':'');
        board+='<button class="tb-cell'+state+'" data-cell="'+i+'" aria-label="'+(y+1)+' 行 '+(x+1)+' 列'+
          (color?(color===1?'，己方':'，对方'):'，空')+'"><span class="tb-stone tb-own'+color+'"></span></button>';
      }
    }
    play.innerHTML='<div class="tb-board" style="--tb-cols:'+w+'">'+board+'</div>';
    const label=counted?'你 '+scores[0]+'　电脑 '+scores[1]:'第 '+(s.turn+1)+' 手';
    tools.innerHTML='<span class="tb-label">'+label+'</span>'+undoButton(s.player===1&&hist.size);
    g.score((counted?scores[0]:Math.min(50,s.turn))*10);
    g.status(note||(s.player===2?'电脑思考中…':placing?
      (selected<0?'点选一枚黑棋，再移到相邻空点':'点亮起的空位移动黑棋'):rules.info));
  }
  function step(move) {
    const p=s.player;
    s.extra=false;
    rules.apply(s,move);
    s.last=rules===morris?move.to:move;s.turn++;selected=-1;
    g.sound(s.extra?'good':p===1?'tap':'pop');
    s.player=s.extra?p:3-p;
    let legal=rules.legal(s,s.player),winner=s.win?p:0,note='';
    if(!legal.length && rules===reversi){
      s.player=p; legal=rules.legal(s,p);
      if(legal.length)note=p===1?'电脑无棋可下，你继续':'你无棋可下，电脑继续';
    }
    if(!legal.length && rules===morris)winner=p;
    if(s.extra&&p===1)note='占领成功，再画一条线';
    if(winner||s.draw||!legal.length){
      const [a,b]=summary();
      if(counted)winner=a===b?0:a>b?1:2;
      const outcome=winner===1?'你赢了':winner===2?'电脑获胜':'平局';
      finished=true;draw(outcome);
      g.score((winner===1?1000:0)+(counted?a*10:winner===1?Math.max(0,500-s.turn*5):Math.min(50,s.turn)*10));
      g.after(()=>g.end(winner===1,outcome+' · '+(counted?a+' 比 '+b:s.turn+' 手')),680);
      return;
    }
    draw(note);
    if(s.player===2)g.after(()=>step(rules.choose(s,legal)),rules===dots?300:430);
  }
  g.on(play,'click',e=>{
    if(s.player!==1||finished)return;
    const el=e.target.closest('[data-cell]');
    if(!el)return;
    const i=+el.dataset.cell,legal=rules.legal(s,1);
    let action;
    if(rules===morris){
      if(s.b[i]===1&&count(s.b,1)===3) {
        selected=selected===i?-1:i;
        draw(selected>=0&&!legal.some(m=>m.from===selected)?'这枚棋子无处可走，换一枚试试':'');
        return;
      }
      action=legal.find(m=>m.to===i&&m.from===selected);
    }else if(rules===connect)action=legal.find(m=>m%7===i%7);
    else action=legal.find(m=>m===i);
    if(action==null)return;
    hist.push(s);step(action);
  });
  g.on(tools,'click',e=>{
    if(e.target.dataset.act==='undo'&&hist.size&&s.player===1&&!finished){
      s=hist.undo();selected=-1;draw();
    }
  });
  draw();
}
for(const game of [reversi,connect,morris,dots])window.register(game.id,game.desc,g=>gameBoard(g,game));


/* Original 11×11 sprites for the matching game. */
const spriteData=[
  ['樱桃','#ef4568','#9f245e','#43b68c',
   ['......gggg.','.....gg..gg','....g.g....','...g...g...','.ccc...g...','chccc.ccc..','ccccschccc.','cccssccccs.','.sss.cccss.','......sss..']],
  ['宝石','#23c6e2','#2971b9','#9ee8fb',
   ['..ggggggg..','.ghhhcgggg.','ghhcccggggg','cccccccssss','.gcccccsss.','..gcccsss..','...gccss...','....gcs....','.....s.....']],
  ['星星','#ffd45c','#ec8f45','#ffd45c',
   ['.....c.....','....ccc....','....chc....','cccchcccccc','.chccccccs.','..ccccccs..','..ccccccs..','..cccsccs..','.ccss.sccs.','.ss.....ss.']],
  ['四叶草','#54c78a','#188467','#80e2ad',
   ['..cc...cc..','.chcc.chcc.','.gccs.gccs.','..sscccss..','....ccc....','.cccggcccc.','ghccc.gcccs','gcccs.gcscs','.sss...sss.','.....s.....','......ss...']],
  ['月亮','#a291fc','#6e49b9','#f5bc39',
   ['...ccc.....','..chc....g.','.chc....ggg','chcc.....g.','cccc.......','cccc......c','ccccc....cs','.ccccccccs.','..cccssss..','....sss....']],
  ['蝴蝶','#ed73ab','#903569','#833c8a',
   ['cc.......cc','chc.g.g.chc','cccc.g.cccc','cchccgccchc','ssccsgsccss','..sssgsss..','.cccsgsccc.','.chcsgschc.','.ccs...scc.','..s.....s..']],
  ['花朵','#f7885b','#dd4254','#ffdc56',
   ['....ccc....','...chccc...','.ccsscsscc.','chccgggcccs','cccgghggccs','scccgggccss','.ssccgcsss.','..cccsccc..','..ccssscc..','...ss.ss...']],
  ['钥匙','#ffbe3f','#d9803c','#f4da65',
   ['..ccc......','.ghhcc.....','ghc..cs....','gcc..cs....','gcccccsc...','.cccsscc...','..ss..gcc..','.......gcc.','......ssgcc','........cs.','.......ss..']]
];
function sprite(k) {
  const [name,c,s,g,rows]=spriteData[k];
  const paths={c:'',s:'',h:'',g:''};
  rows.forEach((row,y)=>row.split('').forEach((v,x)=>{
    if(v!=='.')paths[v]+='M'+x+' '+y+'h1v1h-1z';
  }));
  return '<svg viewBox="0 0 11 11" shape-rendering="crispEdges" role="img" aria-label="'+name+'">'+
    Object.keys(paths).map(v=>'<path d="'+paths[v]+'" fill="'+({c,s,h:'#fff5dc',g})[v]+'"/>').join('')+'</svg>';
}
window.register('memory','连续翻开两张相同图案的牌就能收走它们。记住每张牌的位置，连续配对和更少的尝试都有额外奖励。',g=>{
  const [,play,tools]=mount(g,'memory');
  const deck=shuffled(indices(16).map(i=>i%8));
  let first=-1,locked=false,pairs=0,moves=0,streak=0,score=0;
  play.innerHTML='<div class="tb-pairs">'+deck.map((v,i)=>'<button class="tb-pair" aria-label="第 '+(i+1)+' 张" data-cell="'+i+'"><span class="tb-front">'+sprite(v)+'</span><span class="tb-rear">?</span></button>').join('')+'</div>';
  const cards=Array.from(play.querySelectorAll('button'));
  function draw(){
    tools.innerHTML='<span class="tb-label">配对 '+pairs+' / 8</span><span class="tb-label">尝试 '+moves+' 次</span><span class="tb-label">连击 × '+streak+'</span>';
    g.score(score);
  }
  function reveal(i,visible) {
    cards[i].classList.toggle('tb-open',visible);
    cards[i].querySelector('.tb-front').setAttribute('aria-hidden',String(!visible));
    cards[i].setAttribute('aria-label','第 '+(i+1)+' 张'+(visible?'，'+spriteData[deck[i]][0]:''));
  }
  g.on(play,'click',e=>{
    const card=e.target.closest('button');
    if(!card||locked||card.disabled)return;
    const i=+card.dataset.cell;
    if(first===i)return;
    reveal(i,true);
    if(first===-1){first=i;g.sound('tap');return;}
    moves++;
    const a=first;first=-1;
    if(deck[a]===deck[i]){
      cards[i].disabled=cards[a].disabled=true;
      pairs++;streak++;score+=100+20*(streak-1);
      g.sound(460+streak*60);
      g.status(streak>1?'连击 × '+streak+'，额外加 '+(streak-1)*20+' 分':'找到一对'+spriteData[deck[i]][0]+'！');
      if(pairs===8){
        score+=Math.max(0,24-moves)*10;
        g.after(()=>g.end(true,'用了 '+moves+' 次尝试，收齐 8 对图案'),550);
      }
    }else{
      streak=0;locked=true;g.sound('pop');g.status('记住这两张的位置');
      g.after(()=>{reveal(i,false);reveal(a,false);locked=false;},790);
    }
    draw();
  });
  g.status('翻开两张图案相同的牌');draw();
});
function feedback(answer,guess) {
  let hit=0,common=0;
  for (let i=0;i<4;i++)if(answer[i]===guess[i])hit++;
  for (let k=0;k<6;k++)common+=Math.min(count(guess,k),count(answer,k));
  return [hit,common-hit];
}
window.register('code','从 6 种颜色中选出 4 颗珠子，可重复。提交后，本行第一个数字是颜色和位置都对的颗数，第二个是颜色对、位置错的颗数。每颗只计算一次，8 轮内猜出排列。',g=>{
  const [host,play,tools]=mount(g,'code');
  const secret=indices(4).map(()=>Math.floor(Math.random()*6)),trials=[];
  let row=[],done=false;
  const bead=v=>'<b class="tb-bead tb-bead'+v+'">'+(v===undefined?'':v+1)+'</b>';
  const format=arr=>indices(4).map(i=>bead(arr[i])).join('');
  const palette=indices(6).map(v=>'<button data-bead="'+v+'" aria-label="颜色 '+(v+1)+'">'+bead(v)+'</button>').join('');
  function draw() {
    const head='<div class="tb-attempt tb-caption"><span>轮</span><span>颜色排列</span><span>全对</span><span>错位</span></div>';
    play.innerHTML='<div class="tb-guesses">'+head+indices(8).map(i=>{
      const trial=trials[i],active=i===trials.length&&!done;
      return '<div class="tb-attempt'+(active?' tb-current':'')+'"><span>'+(i+1)+'</span><span>'+format(trial?trial.row:active?row:[])+
        '</span><strong>'+(trial?trial.hit:'·')+'</strong><strong>'+(trial?trial.off:'·')+'</strong></div>';
    }).join('')+'</div><div class="tb-palette">'+palette+'</div>';
    tools.innerHTML=button('退一颗','back',!row.length)+button('提交','check',row.length!==4,true);
  }
  function action(v){
    if(done)return;
    if(v==='check'&&row.length===4) {
      const [hit,off]=feedback(secret,row);
      trials.push({hit,off,row});row=[];
      const win=hit===4;
      done=win||trials.length===8;
      g.score(win?1000+(8-trials.length)*200:Math.max(...trials.map(t=>t.hit*100+t.off*25)));
      g.status('全对 '+hit+' 颗，错位 '+off+' 颗'+(done?'':'，还剩 '+(8-trials.length)+' 轮'));
      g.sound(win?'good':'pop');
      if(done)g.after(()=>g.end(win,win?'第 '+trials.length+' 轮猜中全部颜色':'正确顺序为 '+secret.map(i=>i+1).join(' · ')),430);
    }else if(v==='back'&&row.length){row.pop();g.sound('tap');}
    else if(Number.isInteger(v)&&v>=0&&v<6&&row.length<4){row.push(v);g.sound(330+55*v);}
    else return;
    draw();
  }
  g.on(host,'click',e=>{
    const el=e.target.closest('button');
    if(el)action(el.dataset.act||+el.dataset.bead);
  });
  g.on(window,'keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
    if(/^[1-6]$/.test(e.key))action(+e.key-1);
    if(e.key==='Backspace'){e.preventDefault();action('back');}
    if(e.key==='Enter' && !e.target.closest('button')){e.preventDefault();action('check');}
  });
  g.status('选 4 颗彩珠，颜色可以重复');draw();
});
})();
