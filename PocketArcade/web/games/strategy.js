/* PocketArcade • turn-based games. All art, boards and opponents run locally. */
(() => {
'use strict';
const range=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
const blank=n=>Array(n).fill(0);
const sum=a=>a.reduce((v,n)=>v+n,0);
const count=(b,v)=>b.filter(x=>x===v).length;
const random=n=>Math.floor(Math.random()*n);
const pick=a=>a[random(a.length)];
const roll=()=>1+random(6);
const clone=s=>JSON.parse(JSON.stringify(s));
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=random(i+1);[a[j],a[i]]=[a[i],a[j]];}return a;}
function best(list,fn){
  let result,high=-Infinity;
  for(const item of list){
    const score=fn(item)+Math.random()*.03;
    if(score>high){result=item;high=score;}
  }
  return result;
}
const other=p=>3-p;
const xy=(x,y,n,h=n)=>x>=0&&x<n&&y>=0&&y<h?y*n+x:-1;
const move=(to,from=-1,extra={})=>({from,to,...extra});
const tag=(cls,parent)=>{const el=document.createElement('div');el.className=cls;parent.append(el);return el;};
const btn=(name,act,disabled=false,main=false)=>'<button data-do="'+act+'" class="gbtn'+(main?' primary':'')+'"'+(disabled?' disabled':'')+'>'+name+'</button>';
const badge=(label,val)=>'<span class="sg-badge">'+label+' <b>'+val+'</b></span>';
const token=(p,label='')=>'<i class="sg-token sg-p'+p+'">'+label+'</i>';
const pip=v=>'<span class="sg-die" aria-label="'+v+' 点">'+range(9,i=>'<i class="'+(['','4','08','048','0268','02468','023568'][v].includes(i)?'sg-dot':'')+'"></i>').join('')+'</span>';
const grid=(n,cells,cls='')=>'<div class="sg-grid '+cls+'" style="--cols:'+n+'">'+cells.join('')+'</div>';
const place=(x,y,w,h=w)=>'left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';
function position(id,body='',cls='',style='',label=''){
  return '<button class="sg-choice '+cls+'" data-pos="'+id+'" style="'+style+'" aria-label="'+(label||'位置 '+(+id+1))+'">'+body+'</button>';
}
function paths(lines,n=100){
  return '<svg viewBox="0 0 '+n+' '+n+'" class="sg-paths" preserveAspectRatio="none">'+lines.join('')+'</svg>';
}
function segment(x,y,a,b,p=0){return '<line class="sg-line'+p+'" x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'"/>';}
function stage(g,id){
  const el=tag('sg-stage sg-'+id,g.root);
  return {el,bar:tag('sg-bar',el),area:tag('sg-area',el),actions:tag('sg-actions grow',el)};
}
const vsInfo=(a,b,pre='你',post='电脑')=>badge(pre,a)+badge(post,b);
function duel(g,r){
  const {el,bar,area,actions}=stage(g,r.id);
  const s0={player:1,turns:0,winner:null,board:[],...r.start()};
  const valid=s=>s&&Array.isArray(s.board)&&s.board.length===s0.board.length&&[1,2].includes(s.player)&&s.winner==null;
  const saved=g.restore?.(v=>v?.edition===1&&valid(v.s)&&Array.isArray(v.history)&&v.history.every(valid));
  let s=saved?.s||s0,history=saved?.history||[],selected=-1,legal=[],locked=false;
  const remember=()=>g.checkpoint?.(s.turns?{edition:1,s,history:history.slice(-8)}:null);
  function draw(note){
    const busy=s.player===2||s.winner!=null;
    const targets=legal.filter(m=>m.from===selected&&m.to>=0);
    function cell(i,v='',cls='',style='',label=''){
      if(!busy){
        if(selected===i)cls+=' sg-selected';
        if(targets.some(m=>m.to===i))cls+=' sg-aim';
        else if(legal.some(m=>m.from===i))cls+=' sg-source';
      }
      if(s.last?.to===i)cls+=' sg-last';
      return position(i,v,cls,style,label);
    }
    area.innerHTML=r.view(s,cell,selected);
    bar.innerHTML=r.info(s)+badge('回合',s.turns+1);
    actions.innerHTML=btn('悔棋','undo',!history.length||busy)+
      (r.actions?r.actions(s,busy):'')+
      (selected>=0?btn('取消','cancel'):'')+
      (legal.some(m=>m.to===-2)&&!busy?btn(r.pass||'跳过','pass',false,true):'');
    g.score(r.score?r.score(s):s.turns*5);
    g.status(note||(s.player===2?'电脑思考中…':r.hint(s,selected)));
  }
  function check(note=''){
    selected=-1;
    legal=r.moves(s,s.player);
    if(!legal.length&&s.winner==null)s.winner=other(s.player);
    if(s.winner!=null){
      const desc=[ '平局','你赢了','电脑获胜'][s.winner];
      locked=true;draw(desc);
      g.checkpoint?.(null);
      g.score(s.winner===1?Math.max(1000,2200-s.turns*5):s.turns*4);
      g.after(()=>g.end(s.winner===1,desc+' · '+(r.detail?r.detail(s):s.turns+' 手')),1150);
      return;
    }
    remember();
    locked=s.player===2;
    draw(note);
    if(locked)g.after(()=>commit(r.choose(s,legal)),r.wait||530);
  }
  function commit(m){
    if(!m)return;
    const p=s.player;
    if(p===1){
      history.push(clone(s));
      if(history.length>90)history.shift();
    }
    s.extra=false;s.note='';s.last=m;
    r.play(s,m,p);s.turns++;
    if(!s.extra)s.player=other(p);
    g.sound(s.extra?'good':m.take!=null?'pop':p===1?'tap':'pop');
    check(s.note);
  }
  g.on(el,'click',e=>{
    if(locked)return;
    const hit=e.target.closest('button');
    if(!hit)return;
    const {pos,do:action}=hit.dataset;
    if(action==='undo'&&history.length){s=history.pop();check('已撤销上一步');return;}
    if(action==='cancel'){selected=-1;draw();return;}
    if(action==='pass'){commit(legal.find(m=>m.to===-2));return;}
    if(action&&r.action){r.action(s,action);selected=-1;draw();return;}
    if(pos==null)return;
    const i=+pos;
    const options=legal.filter(m=>m.to===i&&m.from===selected);
    if(options.length){commit(options.find(m=>m.die===s.focus)||options[0]);return;}
    if(legal.some(m=>m.from===i)){
      selected=selected===i?-1:i;g.sound('tap');draw();return;
    }
    const direct=legal.filter(m=>m.to===i);
    if(direct.length===1&&selected<0){commit(direct[0]);return;}
    draw(selected>=0?'请选择亮起的目标位置':r.hint(s,selected));
  });
  check();
}
const registerDuel=r=>window.register(r.id,r.help,g=>duel(g,r));
function squares(s,cell,n,cls='sg-wood',text=v=>v>2?'♛':''){
  return grid(n,s.board.map((v,i)=>cell(i,v?token((v-1)%2+1,text(v)):'',((i%n+Math.floor(i/n))%2?'sg-deep':'')+(v?' sg-busy':''))),cls);
}

// English draughts. A multiple capture is a sequence of mandatory submoves.
function draughts(b,p,only=-1){
  const captures=[],moves=[];
  b.forEach((v,i)=>{
    if(!v||v%2!==p%2||(only>=0&&only!==i))return;
    const x=i%8,y=i>>3;
    for(const dx of [-1,1])for(const dy of v>2?[-1,1]:[p===1?-1:1]){
      const j=xy(x+dx,y+dy,8),k=xy(x+dx*2,y+dy*2,8);
      if(b[j]===0)moves.push(move(j,i));
      if(b[j]&&b[j]%2!==p%2&&b[k]===0)captures.push(move(k,i,{take:j}));
    }
  });
  return captures.length||only>=0?captures:moves;
}
const checkers={
  id:'checkers',help:'你执蓝子，沿深色格斜向上走一步。能跳吃时必须吃，可连续跳吃。到达末排后加冕为王，之后也可向后走。无法行动者负。',
  start(){return {board:range(64,i=>(i%8+(i>>3))%2?(i<24?2:i>=40?1:0):0),chain:-1,quiet:0};},
  moves:(s,p)=>draughts(s.board,p,s.chain),
  play(s,m,p){
    const b=s.board,v=b[m.from];b[m.from]=0;
    const crown=v<=2&&(p===1?m.to<8:m.to>=56);
    b[m.to]=crown?v+2:v;
    s.chain=-1;s.quiet++;
    if(m.take!=null){
      b[m.take]=0;
      if(!crown&&draughts(b,p,m.to).length){s.chain=m.to;s.extra=true;}
      s.quiet=0;
    }
    if(crown){s.note='升为王棋';s.quiet=0;}
    if(s.quiet>=80)s.winner=0;
  },
  choose:(s,list)=>best(list,m=>{
    const tmp=clone(s);checkers.play(tmp,m,2);
    return (m.take!=null?9:0)+(tmp.extra?8:0)+(m.to>=56?4:0)-
      (draughts(tmp.board,1).some(j=>j.take===m.to)?7:0)+Math.min(m.to%8,7-m.to%8)*.18;
  }),
  view:(s,c)=>squares(s,c,8),
  info:s=>vsInfo(s.board.filter(v=>v%2).length,s.board.filter(v=>v&&!(v%2)).length),
  hint:(s,j)=>s.chain>=0?'同一枚棋还要继续跳吃':draughts(s.board,1).some(m=>m.take!=null)?'有子可吃，必须跳吃':j<0?'点蓝子，再点目标深色格':'沿对角线移动'
};
const ringXY=range(24,i=>{
  const a=Math.floor(i/8),d=44-a*14.4,k=i%8;
  return [50+d*[-1,0,1,1,1,0,-1,-1][k],50+d*[-1,-1,-1,0,1,1,1,0][k]];
});
const millsLines=[...range(12,i=>range(3,j=>Math.floor(i/4)*8+(i%4*2+j)%8)),...range(4,i=>[1+2*i,9+2*i,17+2*i])];
const inMill=(b,i,p)=>millsLines.some(line=>line.includes(i)&&line.every(k=>b[k]===p));
const millsAdj=ringXY.map((_,i)=>millsLines.flatMap(line=>line.includes(i)?line.filter(k=>Math.abs(line.indexOf(k)-line.indexOf(i))===1):[]));
const mills={
  id:'mills',help:'双方轮放 9 子。沿线连成三子后可移除敌子一枚，优先移除未成组的子。放完后沿线挪一格，剩 3 子时可飞到任意空点。少于 3 子或无棋可走即负。',
  start:()=>({board:blank(24),left:[0,9,9],take:false,quiet:0}),
  moves(s,p){
    const b=s.board,all=range(24);
    if(s.take){
      const enemy=all.filter(i=>b[i]===other(p)),free=enemy.filter(i=>!inMill(b,i,other(p)));
      return (free.length?free:enemy).map(i=>move(i));
    }
    if(s.left[p])return all.filter(i=>!b[i]).map(i=>move(i));
    return all.filter(i=>b[i]===p).flatMap(from=>(count(b,p)===3?all:millsAdj[from]).filter(i=>!b[i]).map(i=>move(i,from)));
  },
  play(s,m,p){
    const b=s.board;
    if(s.take){b[m.to]=0;s.take=false;s.quiet=0;if(count(b,other(p))+s.left[other(p)]<3)s.winner=p;return;}
    if(m.from>=0)b[m.from]=0;else s.left[p]--;
    b[m.to]=p;s.quiet++;
    if(inMill(b,m.to,p)&&b.includes(other(p)))s.take=s.extra=true;
    if(!s.take&&s.quiet>90)s.winner=0;
  },
  choose:(s,list)=>best(list,m=>{
    const b=s.board.slice();
    if(m.from>=0)b[m.from]=0;
    const power=p=>millsLines.filter(a=>a.includes(m.to)&&a.every(k=>!b[k]||b[k]===p))
      .reduce((v,a)=>v+[1,5,80,100][a.filter(k=>b[k]===p).length],0);
    return power(2)+power(1)*.9+millsAdj[m.to].length;
  }),
  view(s,c){
    const lines=millsLines.map(([a,m,b])=>segment(...ringXY[a],...ringXY[b],s.board[m]===s.board[a]&&s.board[m]===s.board[b]?s.board[m]:0));
    return '<div class="sg-map">'+paths(lines)+ringXY.map(([x,y],i)=>c(i,s.board[i]?token(s.board[i]):'<i class="sg-pin"></i>','sg-node',place(x-5,y-5,10))).join('')+'</div>';
  },
  info:s=>vsInfo(count(s.board,1),count(s.board,2))+badge('待放',s.left[1]),
  hint:s=>s.take?'已连成三子，点一枚红棋移除':s.left[1]?'点空位放置蓝棋':count(s.board,1)===3?'可飞到任意空点':'沿连线挪动蓝棋'
};
const fox={
  id:'fox',help:'你是蓝色狐狸，每步向任一斜角移动一格，抵达顶边获胜。四只红鹅只能斜向下走。困住狐狸则鹅赢。',
  start(){const b=blank(64);for(const i of [1,3,5,7])b[i]=2;b[58]=1;return {board:b};},
  moves(s,p){
    return s.board.flatMap((v,i)=>v!==p?[]:(p===1?[-1,1]:[1]).flatMap(d=>[-1,1].map(a=>xy(i%8+a,(i>>3)+d,8)).filter(k=>s.board[k]===0).map(k=>move(k,i))));
  },
  play(s,m,p){s.board[m.from]=0;s.board[m.to]=p;if(p===1&&m.to<8)s.winner=1;},
  choose:(s,list)=>best(list,m=>{
    const t=clone(s);fox.play(t,m,2);
    const i=t.board.indexOf(1),a=fox.moves(t,1),ys=t.board.flatMap((v,k)=>v===2?[k>>3]:[]);
    return (!a.length?100:0)-a.length*2-(Math.max(...ys)-Math.min(...ys))*3-Math.abs(m.to%8-i%8)*.35-((m.to>>3)>(i>>3)?8:0);
  }),
  view:(s,c)=>squares(s,c,8,'sg-wood',v=>v===1?'狐':'鹅'),
  info:s=>badge('距顶边',(s.board.indexOf(1)>>3)+' 格'),
  hint:()=> '蓝狐向顶边突围，红鹅只能向下走'
};
const mancala={
  id:'mancala',help:'下排是你的豆坑。点一个坑，逆时针逐坑播一豆，跳过对手的大仓。末豆入自家仓再走一轮，落进己方空坑可收走对面豆子。任意一排清空后，各收余豆，仓中豆多者赢。',
  start:()=>({board:range(14,i=>i%7===6?0:4)}),
  moves:(s,p)=>range(6,i=>i+(p-1)*7).filter(i=>s.board[i]).map(i=>move(i)),
  play(s,m,p){
    const b=s.board,base=p===1?6:13;
    let i=m.to,n=b[i];b[i]=0;
    while(n){i=(i+1)%14;if(i===(base+7)%14)continue;b[i]++;n--;}
    if(i===base)s.extra=true;
    if(i<base&&i>=base-6&&b[i]===1&&b[12-i]){
      b[base]+=1+b[12-i];b[12-i]=b[i]=0;s.note='收获对面豆子！';
    }
    if(!mancala.moves(s,1).length||!mancala.moves(s,2).length){
      for(const j of [6,13])for(let k=j-6;k<j;k++){b[j]+=b[k];b[k]=0;}
      s.winner=b[6]===b[13]?0:b[6]>b[13]?1:2;
    }
    if(s.extra&&p===1)s.note='末豆入仓，再走一轮';
  },
  choose:(s,list)=>best(list,m=>{
    const t=clone(s);mancala.play(t,m,2);
    const value=(t.board[13]-t.board[6])*2;
    if(t.extra||t.winner!=null)return value+(t.extra?8:0);
    return value-Math.max(0,...mancala.moves(t,1).map(f=>{
      const z=clone(t);mancala.play(z,f,1);return z.board[6]-t.board[6]+(z.extra?4:0);
    }));
  }),
  view:(s,c)=>'<div class="sg-tray">'+[13,12,11,10,9,8,7,6,0,1,2,3,4,5].map(i=>c(i,
    '<span class="sg-seeds">'+range(Math.min(s.board[i],12),k=>'<i class="sg-seed sg-seed'+(k%4)+'"></i>').join('')+'</span><b>'+s.board[i]+'</b>',
    'sg-pit '+(i===13?'sg-store sg-left':i===6?'sg-store sg-right':i<6?'sg-bluepit':''))).join('')+'</div>',
  info:s=>vsInfo(s.board[6],s.board[13],'你的仓','对方仓'),
  detail:s=>s.board[6]+' 比 '+s.board[13],
  hint:()=> '点下排豆坑，末豆入右仓可再播'
};
const nim={
  id:'nim',help:'每轮只能从同一堆取任意数量的石子，至少 1 颗。点一颗石子即可取走它和右边的所有石子。取走最后一颗获胜。',
  start:()=>({board:range(4,i=>2+i*2+random(2))}),
  moves:s=>s.board.flatMap((n,k)=>range(n,i=>move(k*10+i))),
  play(s,m,p){
    const row=Math.floor(m.to/10),n=m.to%10;
    s.note=(p===1?'你':'电脑')+'从第 '+(row+1)+' 堆取走 '+(s.board[row]-n)+' 颗';s.board[row]=n;
    if(!sum(s.board))s.winner=p;
  },
  choose(s,list){
    const parity=s.board.reduce((a,b)=>a^b,0);
    return random(5)?list.find(m=>(s.board[Math.floor(m.to/10)]^parity)===m.to%10)||pick(list):pick(list);
  },
  view:(s,c)=>'<div class="sg-stones">'+s.board.map((n,k)=>'<div><b>'+n+'</b>'+range(n,i=>c(k*10+i,'<span></span>','sg-crystal sg-c'+k,'','取 '+(n-i)+' 颗')).join('')+'</div>').join('')+'</div>',
  info:s=>badge('石子剩余',sum(s.board)),
  hint:()=> '点选石子，连同它右侧的全部取走'
};


// Shortest connection on a small graph. Empty locations cost one, claimed paths zero.
function shortest(nodes,start,goal,adj,cost) {
  const dist=blank(100).fill(999),open=new Set(nodes),prev=blank(100).fill(-1);
  for(const i of nodes)if(start(i))dist[i]=cost(-1,i);
  while(open.size){
    let u=-1;
    for(const i of open)if(u<0||dist[i]<dist[u])u=i;
    if(dist[u]>=999)break;
    if(goal(u)){
      const route=[];
      for(let i=u;i>=0;i=prev[i])route.push(i);
      return {distance:dist[u],route};
    }
    open.delete(u);
    for(const v of adj[u]){
      if(!open.has(v))continue;
      const d=dist[u]+cost(u,v);
      if(d<dist[v]){dist[v]=d;prev[v]=u;}
    }
  }
  return {distance:999,route:[]};
}
function routeMove(s,list,route){
  return best(list,m=>{
    s.board[m.to]=2;
    const own=route(s.board,2).distance,enemy=route(s.board,1).distance;
    s.board[m.to]=1;
    const block=route(s.board,1).distance===0;
    s.board[m.to]=0;
    return own===0?900:block?500:Math.min(20,enemy)*3-own*3.3;
  });
}
function closePath(s,p,route){
  const winner=route(s.board,p);
  if(!winner.distance){s.winner=p;s.path=winner.route;}
}
const hNodes=range(49);
const hAdj=hNodes.map(i=>[[1,0],[-1,0],[0,1],[0,-1],[-1,1],[1,-1]]
  .map(([dx,dy])=>xy(i%7+dx,Math.floor(i/7)+dy,7)).filter(j=>j>=0));
function hexPath(b,p){
  const axis=i=>p===1?Math.floor(i/7):i%7;
  return shortest(hNodes,i=>axis(i)===0,i=>axis(i)===6,hAdj,(_,i)=>b[i]===p?0:b[i]?999:1);
}
const hex={
  id:'hex',help:'你执蓝色，目标是接通上、下蓝边。红方要接通左右红边。每回合占领一枚空六边形，共边的同色格相连，先连通者胜。',
  start:()=>({board:blank(49)}),
  moves:s=>hNodes.filter(i=>!s.board[i]).map(i=>move(i)),
  choose:(s,list)=>routeMove(s,list,hexPath),
  play(s,m,p){s.board[m.to]=p;closePath(s,p,hexPath);},
  view(s,c){
    const x=i=>4+i%7*8.98+Math.floor(i/7)*4.49,y=i=>5+Math.floor(i/7)*12.45;
    const borders=paths([segment(7,2.3,63,2.3,1),segment(34,98,90,98,1),segment(1.5,13,28.5,88,2),segment(69.3,13,96.3,88,2)]);
    return '<div class="sg-hexmap">'+borders+hNodes.map(i=>c(i,'<i></i>','sg-hexcell sg-fill'+s.board[i]+
      (s.path?.includes(i)?' sg-pathwin':''),place(x(i),y(i),8.98,16.62))).join('')+'</div>';
  },
  info:s=>vsInfo(hexPath(s.board,1).distance,hexPath(s.board,2).distance,'蓝方最少还需','红方还需'),
  hint:()=> '你连通上下蓝边，阻挡红方连通左右'
};
const bridgeNodes=[[],[],[]],brAdj=range(81,()=>[]),brSites=[];
for(let i=0;i<81;i++){
  const x=i%9,y=Math.floor(i/9);
  if((x+y)%2) {
    bridgeNodes[x%2?1:2].push(i);
    for(const [dx,dy] of [[0,-2],[0,2],[2,0],[-2,0]]){
      const j=xy(x+dx,y+dy,9),mid=(i+j)/2;
      if(j>=0&&mid%9>0&&mid%9<8&&mid>8&&mid<72)brAdj[i].push(j);
    }
  }else if(x>0&&x<8&&y>0&&y<8)brSites.push(i);
}
function bridgePath(b,p){
  const axis=i=>p===1?Math.floor(i/9):i%9;
  return shortest(bridgeNodes[p],i=>axis(i)===0,i=>axis(i)===8,brAdj,(a,j)=>{
    if(a<0)return 0;
    const v=b[(a+j)/2];
    return v===p?0:v?999:1;
  });
}
const bridgit={
  id:'bridgit',help:'点虚线，在相邻蓝点间架桥，接通上下两边。电脑连接左右红点。每个交叉口只容一座桥，抢占交叉口可以阻断对手。',
  start:()=>({board:blank(81)}),
  moves:s=>brSites.filter(i=>!s.board[i]).map(i=>move(i)),
  play(s,m,p){s.board[m.to]=p;closePath(s,p,bridgePath);},
  choose:(s,list)=>routeMove(s,list,bridgePath),
  view(s,c){
    const pos=i=>[6+i%9*11,6+Math.floor(i/9)*11],lines=[];
    const nodes=[1,2].map(p=>bridgeNodes[p].map(i=>{
      const [x,y]=pos(i);
      return '<b class="sg-bnode sg-p'+p+(s.path?.includes(i)?' sg-pathwin':'')+'" style="'+place(x-2.7,y-2.7,5.4)+'"></b>';
    }).join('')).join('');
    const points=brSites.map(i=>{
      const p=s.board[i],d=(i%9%2===0)===(p===2)?9:1;
      lines.push(segment(...pos(i-d),...pos(i+d),p));
      const [x,y]=pos(i);
      return p?'':c(i,'','sg-bpoint',place(x-5.2,y-5.2,10.4));
    }).join('');
    return '<div class="sg-map sg-river">'+paths(lines)+nodes+points+'</div>';
  },
  info:s=>vsInfo(count(s.board,1),count(s.board,2),'蓝桥','红桥'),
  hint:()=> '点虚线架桥，连接上下蓝点'
};
const around=(i,n,k=1)=>range(n*n).filter(j=>j!==i&&distance(i,j,n)<=k);
const distance=(a,b,n)=>Math.max(Math.abs(a%n-b%n),Math.abs(Math.floor(a/n)-Math.floor(b/n)));
const near=hNodes.map(i=>around(i,7)),reach=hNodes.map(i=>around(i,7,2));
function infectMoves(b,p){return hNodes.filter(i=>b[i]===p).flatMap(i=>reach[i].filter(j=>!b[j]).map(j=>move(j,i)));}
const ataxx={
  id:'ataxx',help:'点蓝子，移动到周围两格内的空地。走一格可复制，走两格则跳跃。落点周围八格敌子全部变色。无路自动跳过。棋盘填满、消灭一方或满 120 手时子多者胜。',
  start(){
    const board=blank(49);board[0]=board[48]=1;board[6]=board[42]=2;
    for(const i of [10,22,26,38])board[i]=3;
    return {board};
  },
  moves:(s,p)=>infectMoves(s.board,p),
  play(s,m,p){
    const b=s.board;
    if(distance(m.from,m.to,7)>1)b[m.from]=0;
    b[m.to]=p;let n=0;
    for(const k of near[m.to])if(b[k]===other(p)){b[k]=p;n++;}
    if(n>1)s.note=(p===1?'你':'电脑')+'同化了 '+n+' 枚棋子';
    if(!infectMoves(b,other(p)).length)s.extra=true;
    if(!b.includes(other(p))||(s.extra&&!infectMoves(b,p).length)||s.turns>=119){
      const a=count(b,1),c=count(b,2);s.winner=a===c?0:a>c?1:2;
    }
  },
  choose:(s,list)=>best(list,m=>{
    const copy=distance(m.from,m.to,7)===1;
    const gain=near[m.to].filter(j=>s.board[j]===1).length;
    const old=near[m.from].filter(j=>s.board[j]===2).length;
    return 3*gain+(copy?2:-old*.42)+near[m.to].filter(j=>s.board[j]===2).length*.13;
  }),
  view:(s,c)=>grid(7,s.board.map((v,i)=>c(i,v===3?'<i class="sg-rock"></i>':v?token(v):'',v?'sg-busy':'')),'sg-field'),
  info:s=>vsInfo(count(s.board,1),count(s.board,2)),
  hint:(s,i)=>i<0?'点蓝子，近处复制，远处跳跃':'同化落点周围的红子'
};
function fleetPlace(){
  const b=blank(49),ships=[];
  for(const n of [4,3,3,2]){
    const options=hNodes.flatMap(i=>[1,7].map(d=>range(n,j=>i+d*j)))
      .filter(a=>a.every(k=>k<49&&!b[k])&&(a[1]-a[0]===7||a[0]%7+n<=7));
    const cells=pick(options);
    ships.push(cells);for(const i of cells)b[i]=ships.length;
  }
  return {b,ships,shots:blank(49)};
}
const remains=f=>f.ships.filter(a=>a.some(i=>!f.shots[i])).length;
function activeHits(f){
  return f.ships.flatMap(a=>a.every(i=>f.shots[i])?[]:a.filter(i=>f.shots[i]));
}
const fleet={
  id:'fleet',help:'双方各有 4 艘舰船，长度分别为 4、3、3、2 格，横竖排列。点对方海域发射，命中则继续。黄星表示命中，暗红表示沉没，小圆点为空。先击沉对方舰队获胜。',
  start:()=>({board:[],sides:[null,fleetPlace(),fleetPlace()]}),
  moves:(s,p)=>hNodes.filter(i=>!s.sides[other(p)].shots[i]).map(i=>move(i)),
  play(s,m,p){
    const f=s.sides[other(p)],prior=remains(f);
    f.shots[m.to]=1;
    const left=remains(f);
    if(f.b[m.to])s.extra=true;
    if(!left)s.winner=p;
    const aim='ABCDEFG'[m.to%7]+(Math.floor(m.to/7)+1);
    s.note=(p===1?'你':'电脑')+'攻击 '+aim+' · '+(left<prior?'击沉一艘！':s.extra?'命中，继续开火':'落空');
  },
  choose(s,list){
    const hits=activeHits(s.sides[1]);
    return best(list,m=>{
      const i=m.to;
      return (i%2?.6:0)+sum(hits.map(k=>Math.abs(k-i)===7||Math.abs(k-i)===1&&Math.floor(k/7)===Math.floor(i/7)?
        hits.includes(2*k-i)?20:5:0));
    });
  },
  view(s,c){
    return [2,1].map(p=>{
      const f=s.sides[p],active=activeHits(f);
      return '<div class="sg-ocean"><div>'+ (p===1?'我方海域':'敌方海域')+' · '+remains(f)+' 艘</div>'+
        grid(7,hNodes.map(i=>{
          const state=f.shots[i]?!f.b[i]?'miss':active.includes(i)?'hit':'sunk':f.b[i]&&(p===1||s.winner)?'ship':'water';
          const coord='ABCDEFG'[i%7]+(Math.floor(i/7)+1);
          const label=state==='hit'?'✦':state==='miss'?'•':state==='sunk'?'×':state==='water'&&p===2?coord:'';
          return c(i+(p===1?50:0),label,'sg-'+state,'',coord);
        }),'sg-sea')+'</div>';
    }).join('');
  },
  info:s=>vsInfo(remains(s.sides[1]),remains(s.sides[2]),'己方舰船','敌舰'),
  hint:()=> '点敌方海域开火，命中可连射'
};


// Backgammon points are 0..23. 24 and 25 are the bar and the bear-off tray.
function bgMoves(b,p,d){
  const sign=p===1?1:-1,bar=p===1?24:25,step=p===1?-1:1;
  const froms=b[bar]?[bar]:range(24).filter(i=>b[i]*sign>0),options=[];
  const relative=i=>p===1?i:23-i;
  const furthest=Math.max(...froms.map(relative));
  for(const i of froms){
    const j=i===bar?(p===1?24-d:d-1):i+step*d;
    if(j>=0&&j<24){
      if(b[j]*sign>=-1)options.push(move(j,i,{die:d,hit:b[j]*sign===-1}));
    }else if(furthest<6&&(relative(i)+1===d||relative(i)===furthest))options.push(move(26,i,{die:d}));
  }
  return options;
}
function bgStep(b,p,m){
  const sign=p===1?1:-1;
  b[m.from]-=sign;
  if(m.to===26)return;
  if(m.hit){b[m.to]=0;b[p===1?25:24]-=sign;}
  b[m.to]+=sign;
}
function withoutDie(dice,d){const a=dice.slice();a.splice(a.indexOf(d),1);return a;}
function bgDepth(b,p,dice){
  if(!dice.length)return 0;
  let score=0;
  for(const die of new Set(dice))for(const m of bgMoves(b,p,die)){
    const t=b.slice();bgStep(t,p,m);
    score=Math.max(score,1+bgDepth(t,p,withoutDie(dice,die)));
    if(score===dice.length)return score;
  }
  return score;
}
function bgOptions(b,p,dice){
  const all=Array.from(new Set(dice)).flatMap(d=>bgMoves(b,p,d));
  if(!all.length)return [];
  const depths=all.map(m=>{
    const t=b.slice();bgStep(t,p,m);
    return 1+bgDepth(t,p,withoutDie(dice,m.die));
  });
  const max=Math.max(...depths),high=Math.max(...all.map(m=>m.die));
  return all.filter((m,i)=>depths[i]===max&&(max!==1||m.die===high));
}
function bgRoll(){
  const a=roll(),b=roll();
  return a===b?[a,a,a,a]:[a,b];
}
const backgammon={
  id:'backgammon',help:'蓝棋从 24 点向 1 点行进。点棋堆，再点目标。每颗骰子走一次，双数走四次。两枚及以上敌子挡路，单枚可被撞回中栏。中栏棋必须先重入。全部进入 1～6 点后可点“收棋”，先收满 15 枚获胜。优先用满步数，仅能用一骰时须走大点。',
  start(){
    const b=blank(26);
    for(const [i,n] of [[23,2],[12,5],[7,3],[5,5]]){b[i]=n;b[23-i]=-n;}
    return {board:b,dice:bgRoll(),out:[0,0,0]};
  },
  moves(s,p){
    const list=bgOptions(s.board,p,s.dice);
    return list.length?list:[move(-2)];
  },
  play(s,m,p){
    if(m.to===-2)s.note='无可用步数，换方掷骰';
    else {
      bgStep(s.board,p,m);
      if(m.to===26)s.out[p]++;
      if(m.hit)s.note=(p===1?'你':'电脑')+'撞回了一枚棋';
      s.dice=withoutDie(s.dice,m.die);
      if(s.out[p]===15){s.winner=p;return;}
      s.extra=s.dice.length>0&&bgOptions(s.board,p,s.dice).length>0;
    }
    if(!s.extra)s.dice=bgRoll();
  },
  choose:(s,list)=>best(list,m=>m.to===-2?0:m.to===26?20:(m.hit?9:0)+(s.board[m.to]===-1?6:0)-
    (s.board[m.from]===-2?5:0)+(s.board[m.from]===-1?3:0)+m.die*.6),
  view(s,c){
    const point=i=>{
      const v=s.board[i],p=v>0?1:2,n=Math.abs(v);
      return c(i,'<small>'+(i+1)+'</small><div>'+range(Math.min(5,n),k=>token(p,k===0&&n>5?n:'')).join('')+'</div>',
        'sg-point '+(i%2?'sg-darkpoint ':'')+(i<12?'sg-bottom':''),'','第 '+(i+1)+' 点，'+n+' 子');
    };
    return '<div class="sg-bgtable"><div>'+range(12,i=>point(i+12)).join('')+'</div><section>'+
      c(24,'中栏 '+s.board[24],'sg-entry')+'<div class="sg-cubes">'+s.dice.map(pip).join('')+'</div>'+
      c(26,'收棋 '+s.out[1],'sg-entry')+'</section><div>'+range(12,i=>point(11-i)).join('')+'</div></div>';
  },
  info:s=>vsInfo(s.out[1],s.out[2],'已收蓝子','已收红子'),
  hint:s=>s.board[24]?'先点中栏，重入棋盘':'蓝子从大到小移动，全部进 1～6 后收棋'
};
const airPath=range(24,i=>i<6?[i,0]:i<12?[6,i-6]:i<18?[18-i,6]:[0,24-i]);
const airIndex=(p,step)=>(step+(p===1?0:12))%24;
const safeZone=k=>[0,6,12,18].includes(k);
function flyOptions(s,p) {
  const b=s.board,options=[],first=(p-1)*4;
  for(let i=first;i<first+4;i++){
    if(b[i]===27||b[i]===-1&&s.die!==6||b[i]+s.die>27)continue;
    const end=b[i]===-1?0:b[i]+s.die,k=airIndex(p,end);
    const enemy=range(4,j=>(2-p)*4+j);
    const capture=end>=24||safeZone(k)?[]:enemy.filter(j=>b[j]>=0&&b[j]<24&&airIndex(other(p),b[j])===k);
    options.push(move(i,-1,{end,capture}));
  }
  return options;
}
function airDie(b,p){
  const fleet=b.slice((p-1)*4,p*4);
  return fleet.every(k=>k===-1||k===27)?6:roll();
}
const ludo={
  id:'ludo',help:'点下方编号选择蓝机，按骰点沿顺时针飞行。掷 6 起飞或移动，之后再掷。四角有保护，其他位置可击退敌机。跑完一圈进入本色航道，恰好到达终点。只有待飞飞机时自动获得起飞点数。',
  start:()=>({board:Array(8).fill(-1),die:6}),
  moves(s,p){const a=flyOptions(s,p);return a.length?a:[move(-2)];},
  play(s,m,p){
    if(m.to>=0){
      s.board[m.to]=m.end;
      for(const i of m.capture)s.board[i]=-1;
      if(m.capture.length)s.note=(p===1?'你':'电脑')+'击退 '+m.capture.length+' 架飞机';
      if(m.end===27)s.note='飞机抵达终点！';
      s.extra=s.die===6;
      if(count(s.board.slice((p-1)*4,p*4),27)===4)s.winner=p;
    }else s.note='点数不合适，本轮跳过';
    s.die=airDie(s.board,s.extra?p:other(p));
  },
  choose:(s,list)=>best(list,m=>m.to===-2?0:m.end===27?100:m.capture.length?80:m.end===0?24:m.end+(safeZone(m.end)?8:0)),
  view(s,c){
    const spots=new Map();
    s.board.forEach((k,i)=>{
      if(k<0||k===27)return;
      const p=i<4?1:2,key=k>=24?24+(p-1)*3+k-24:airIndex(p,k);
      if(!spots.has(key))spots.set(key,[]);
      const cls='sg-mark'+(s.last?.to===i?' sg-airmove':'');
      const glyph=token(p,i%4+1);
      spots.get(key).push(p===1?position(i,glyph,cls,'','蓝机 '+(i+1)):'<span class="'+cls+'">'+glyph+'</span>');
    });
    const nodes=airPath.concat([[1,1],[2,2],[3,2],[5,5],[4,4],[3,4]]);
    const airport=(p,cls)=>{
      const waiting=count(s.board.slice((p-1)*4,p*4),-1);
      return '<div class="sg-airport '+cls+'"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M3 14L8 11L25 16L36 5Q43 0 45 5Q47 8 42 13L31 23L36 40L33 45L22 29L12 37L13 43L10 46L6 39L0 35L3 32L9 33L17 23Z"/></svg><span>待飞 '+waiting+' 架</span></div>';
    };
    return '<div class="sg-air">'+airport(1,'sg-blueport')+airport(2,'sg-redport')+nodes.map(([x,y],i)=>'<div class="sg-runway sg-air'+(i<24?i%4:i<27?4:5)+'" style="'+
      place(1+x*14,1+y*14,13.7)+'">'+(spots.get(i)?.join('')||(i===0?'蓝 ➜':i===12?'← 红':i<24?(safeZone(i)?'★':i<6?'→':i<12?'↓':i<18?'←':'↑'):'◆'))+'</div>').join('')+
      '<strong>终点</strong></div><div class="sg-flightbar">'+pip(s.die)+range(4,i=>c(i,'<b>'+(i+1)+'</b> '+(s.board[i]<0?'待飞':s.board[i]===27?'抵达':s.board[i]+' 格'),'sg-plane')).join('')+'</div>';
  },
  info:s=>vsInfo(count(s.board.slice(0,4),27),count(s.board.slice(4),27),'蓝机抵达','红机抵达'),
  hint:s=>'掷出 '+s.die+' 点，点下方亮起的航班'
};

// Shared playing cards, mapped by suit then rank. Two is high in the shedding game.
const deck=()=>shuffle(range(52));
const suitOf=i=>Math.floor(i/13),rankOf=i=>i%13+1;
const rankNames=['','A',2,3,4,5,6,7,8,9,10,'J','Q','K'];
const signs='♠♥♣♦';
const label=i=>signs[suitOf(i)]+rankNames[rankOf(i)];
function card(i,small=false){
  if(i===-1)return '<span class="sg-card sg-back"></span>';
  if(i==null)return '<span class="sg-card sg-hole"></span>';
  return '<span class="sg-card '+(suitOf(i)%2?'sg-red ':'')+(small?'sg-mini':'')+'"><b>'+rankNames[rankOf(i)]+'</b><i>'+signs[suitOf(i)]+'</i></span>';
}
const hand=(arr,selected=[],allowed=arr)=>'<div class="sg-hand">'+arr.map(i=>position(i,card(i),
  'sg-handcard'+(selected.includes(i)?' sg-picked':'')+(allowed.includes(i)?'':' sg-muted'),'',label(i))).join('')+'</div>';
function opponent(n){
  return '<div class="sg-rival">'+range(Math.min(n,13),()=>card(-1)).join('')+'<strong>电脑 · '+n+' 张</strong></div>';
}
const sevens={
  id:'sevens',help:'两人各 26 张。每种花色从 7 开始，向 A 和 K 两端延伸，一次接一张。无牌可接时跳过。先出完者获胜。',
  start(){
    const arr=deck(),board=blank(52),hands=[[],arr.slice(0,26).sort((a,b)=>a-b),arr.slice(26)];
    return {board,hands,player:hands[1].some(i=>rankOf(i)===7)?1:2};
  },
  moves(s,p){
    const options=s.hands[p].filter(i=>rankOf(i)===7||rankOf(i)<7&&s.board[i+1]||rankOf(i)>7&&s.board[i-1]).map(i=>move(i));
    return options.length?options:[move(-2)];
  },
  play(s,m,p){
    if(m.to<0){s.note=p===1?'本轮无牌可接':'电脑无牌可接，请继续';return;}
    s.board[m.to]=p;s.hands[p].splice(s.hands[p].indexOf(m.to),1);
    s.note=(p===1?'你':'电脑')+'接上了 '+label(m.to);
    if(!s.hands[p].length)s.winner=p;
  },
  choose:(s,list)=>best(list,m=>m.to<0?0:Math.abs(7-rankOf(m.to))+
    (s.hands[2].includes(m.to+(rankOf(m.to)>7?1:-1))?8:0)),
  view(s,c){
    const lanes=range(4,k=>'<div class="sg-lane '+(k%2?'sg-red':'')+'"><b>'+signs[k]+'</b>'+
      range(13,j=>'<i class="'+(s.board[k*13+j]?'sg-present':'')+(s.last?.to===k*13+j?' sg-played':'')+'">'+rankNames[j+1]+'</i>').join('')+'</div>');
    const allowed=sevens.moves(s,1).map(m=>m.to);
    return '<div class="sg-felt">'+opponent(s.hands[2].length)+lanes.join('')+hand(s.hands[1],[],allowed)+'</div>';
  },
  info:s=>vsInfo(s.hands[1].length,s.hands[2].length,'手牌','对手'),
  hint:s=>sevens.moves(s,1)[0].to<0?'没有相邻的牌，跳过这轮':'点亮起的牌，从 7 向两端延伸'
};
const highCard=i=>(i%13+11)%13;
function pattern(cards){
  if(!cards.length)return null;
  const vals=cards.map(highCard).sort((a,b)=>a-b),n=vals.length;
  if(n<=4&&vals[0]===vals[n-1])return {kind:['','单张','对子','三张','炸弹'][n],high:vals[0],n};
  if(n>=5&&vals[n-1]<12&&vals.every((v,i)=>v===vals[0]+i))return {kind:'顺子',high:vals[n-1],n};
  return null;
}
const beats=(a,b)=>a&&(!b||a.kind==='炸弹'&&b.kind!=='炸弹'||a.kind===b.kind&&a.n===b.n&&a.high>b.high);
function sets(cards){
  const group=range(13,k=>cards.filter(i=>highCard(i)===k)),all=[];
  for(let i=0;i<13;i++){
    for(let k=1;k<=group[i].length;k++)all.push(group[i].slice(0,k));
    const run=[];
    for(let j=i;j<12&&group[j].length;j++){
      run.push(group[j][0]);
      if(run.length>=5)all.push(run.slice());
    }
  }
  return all;
}
window.register('war','双方各 16 张，点牌选中，再点出牌。支持单张、对子、三张、至少五连的顺子和四张炸弹。3 最小，2 最大且不连顺。跟牌须同型、同张数且更大，炸弹可压其他牌型。过牌后对方重新领出。先出完牌获胜。',g=>{
  const {el,bar,area,actions}=stage(g,'war');
  const cards=deck(),byValue=(a,b)=>highCard(a)-highCard(b);
  const resume=g.restore?.(v=>v?.mine?.length>0&&v?.cpu?.length>0&&Array.isArray(v.pile)&&
    [...v.mine,...v.cpu,...v.pile].every(i=>Number.isInteger(i)&&i>=0&&i<52));
  let mine=resume?.mine||cards.slice(0,16).sort(byValue),cpu=resume?.cpu||cards.slice(16,32);
  let pile=resume?.pile||[],selected=[],busy=resume?.busy||false,turn=resume?.turn||0,choice=0;
  const options=arr=>sets(arr).filter(a=>beats(pattern(a),pattern(pile)));
  function draw(note){
    const combo=pattern(pile);
    area.innerHTML='<div class="sg-felt">'+opponent(cpu.length)+'<div class="sg-trick"><b>'+
       (combo?(busy?'你':'电脑')+' · '+combo.kind:'自由领出')+'</b><div>'+pile.map(i=>card(i,true)).join('')+'</div></div>'+hand(mine,selected)+'</div>';
    bar.innerHTML=vsInfo(mine.length,cpu.length,'手牌','对手')+badge('轮次',turn+1);
    actions.innerHTML=btn('提示','hint',busy)+btn('过牌','pass',busy||!pile.length)+btn('出牌','send',busy||!beats(pattern(selected),combo),true);
    g.status(note||(busy?'电脑思考中…':pile.length?'请压过对方的'+combo.kind:'点选手牌，打出任意合规牌型'));
    g.score((16-mine.length)*50);
  }
  function play(arr){
    const player=busy?cpu:mine;
    for(const card of arr)player.splice(player.indexOf(card),1);
    pile=arr;selected=[];turn++;choice=0;busy=!busy;g.sound(arr.length?'pop':'tap');
    draw(arr.length?'':busy?'你已过牌':'电脑过牌，请领出');
    if(!player.length){
      const won=player===mine;busy=true;
      if(won)g.score(1200+cpu.length*60);
      g.after(()=>g.end(won,won?'率先出完手牌！':'还剩 '+mine.length+' 张'),720);return;
    }
    g.checkpoint?.({mine,cpu,pile,busy,turn});
    if(busy)cpuTurn();
  }
  function cpuTurn(){
    g.after(()=>{
      const choices=options(cpu);
      play(best(choices,a=>a.length===cpu.length?500:a.length*15-pattern(a).high-(a.length===4?45:0))||[]);
    },680);
  }
  g.on(el,'click',e=>{
    if(busy)return;
    const b=e.target.closest('button');if(!b)return;
    const {pos,do:act}=b.dataset;
    if(pos!=null){
      selected=selected.includes(+pos)?selected.filter(i=>i!==+pos):[...selected,+pos];g.sound('tap');draw();
    }else if(act==='pass'&&pile.length)play([]);
    else if(act==='send'&&beats(pattern(selected),pattern(pile)))play(selected.slice().sort(byValue));
    else if(act==='hint'){
      const valid=options(mine).sort((a,b)=>b.length-a.length);
      selected=valid.length?valid[choice++%valid.length]:[];draw(selected.length?'再点提示切换可出的牌':'没有能压过的牌，请过牌');
    }
  });
  draw();
  if(busy)cpuTurn();
});


for(const rule of [checkers,mills,fox,mancala,nim,hex,bridgit,ataxx,fleet,backgammon,ludo,sevens])registerDuel(rule);
function value21(cards) {
  let points=sum(cards.map(i=>Math.min(rankOf(i),10)));
  if(points<=11&&cards.some(i=>rankOf(i)===1))points+=10;
  return points;
}
window.register('blackjack','五轮积分赛。A 可算 1 或 11，J、Q、K 计 10。点“要牌”接近 21，点“停牌”由电脑补至至少 17。超过 21 点输掉本轮。胜局得 2 分，平局得 1 分，总分超过 5 即胜。',g=>{
  const {el,bar,area,actions}=stage(g,'blackjack');
  let stock,mine,cpu,round=0,points=0,stand=false,settled=false,notice='';
  function draw(){
    if(round>1||stand||mine.length>2)g.checkpoint?.({round,points,stock,mine,cpu,stand,settled,notice});
    const spread=(arr,hide)=>'<div class="sg-spread">'+arr.map((i,k)=>card(hide&&k? -1:i)).join('')+'</div>';
    bar.innerHTML=badge('第 '+round+' 轮','/ 5')+vsInfo(points,2*(round-+!settled)-points);
    area.innerHTML='<div class="sg-felt sg-21"><strong>电脑 · '+(stand?value21(cpu):value21([cpu[0]])+' + ?')+'</strong>'+spread(cpu,!stand)+
      '<div class="sg-21mark">'+(notice||'21')+'</div>'+spread(mine,false)+'<strong>你 · '+value21(mine)+' 点</strong></div>';
    actions.innerHTML=settled?btn(round===5?'查看结果':'下一轮','next',false,true):
      btn('停牌','stay',stand)+btn('要牌','more',stand||value21(mine)>=21,true);
    g.score(points*120);
    g.status(notice||(stand?'电脑补牌中…':value21(mine)===21?'已达 21 点，请停牌':'接近 21 点，别超过它'));
  }
  function dealer(){
    if(value21(mine)<=21&&value21(cpu)<17){
      cpu.push(stock.pop());g.sound('pop');draw();g.after(dealer,430);return;
    }
    const a=value21(mine),b=value21(cpu);
    const add=a>21?0:b>21||a>b?2:a===b?1:0;
    points+=add;settled=true;
    notice=a>21?'你爆牌了':b>21?'电脑爆牌 · +2':add===2?'胜局 · +2':add===1?'平局 · +1':'电脑获胜';
    g.sound(add===2?'good':'tap');draw();
  }
  function next(){
    round++;stock=deck();mine=stock.splice(0,2);cpu=stock.splice(0,2);notice='';stand=false;settled=false;
    draw();
  }
  g.on(el,'click',e=>{
    const act=e.target.dataset.do;
    if(act==='next'&&settled){
      if(round<5)next();else g.end(points>5,'五轮结束 · '+points+' 比 '+(10-points));
      return;
    }
    if(stand)return;
    if(act==='more'&&value21(mine)<21){
      mine.push(stock.pop());g.sound('tap');
      if(value21(mine)<21){draw();return;}
    }else if(act!=='stay')return;
    stand=true;draw();g.after(dealer,450);
  });
  const resumed=g.restore?.(v=>v&&v.round>=1&&v.round<=5&&v.mine?.length>=2&&v.cpu?.length>=2&&
    v.mine.length+v.cpu.length+v.stock.length===52);
  if(resumed){
    ({round,points,stock,mine,cpu,stand,settled,notice}=resumed);draw();
    if(stand&&!settled)g.after(dealer,450);
  }else next();
});

const scores5=['一点','二点','三点','四点','五点','六点','三同','四同','葫芦','小顺','大顺','五同','全加'];
function dicePoints(dice){
  const counts=range(6,k=>count(dice,k+1)),total=sum(dice),max=Math.max(...counts);
  let longest=0,current=0;
  for(const c of counts){current=c?current+1:0;longest=Math.max(longest,current);}
  return [...counts.map((v,i)=>v*(i+1)),max>=3?total:0,max>=4?total:0,counts.includes(3)&&counts.includes(2)?25:0,
    longest>=4?30:0,longest===5?40:0,max===5?50:0,total];
}
function tally(rows){
  const top=sum(rows.slice(0,6)),bonus=top>=63?35:0;
  return {top,bonus,total:sum(rows)+bonus};
}
window.register('dice','每轮最多掷三次，点骰子锁定或解锁。任选一个未填类别记分，13 轮目标 180 分。点数栏按对应点数之和，累计 63 加 35。三同、四同计总点，葫芦为三加二，小顺和大顺为四连与五连，五同得 50，全加不限。',g=>{
  const {el,bar,area,actions}=stage(g,'dice');
  const valid=v=>v&&v.rows?.length===13&&v.dice?.length===5&&v.locks?.length===5&&v.rows.some(k=>k==null)&&v.used>=1&&v.used<=3;
  const s=g.restore?.(valid)||{rows:Array(13).fill(null),used:1,dice:range(5,roll),locks:blank(5)};
  function draw(anim=false,done=false){
    const t=tally(s.rows),pred=dicePoints(s.dice);
    bar.innerHTML=badge('轮次',Math.min(13,14-count(s.rows,null))+' / 13')+badge('点数栏',t.top+' / 63')+badge('奖励',t.bonus);
    area.innerHTML='<div class="sg-dicebox">'+s.dice.map((v,i)=>position(i,pip(v)+'<small>'+(s.locks[i]?'已锁定':'可重掷')+'</small>',
      'sg-toss '+(s.locks[i]?'sg-held':anim?'sg-rolling':''),'',v+'点')).join('')+'</div>'+
      '<div class="sg-sheet">'+scores5.map((name,i)=>'<button data-score="'+i+'"'+(s.rows[i]!=null?' disabled':'')+'><span>'+name+'</span><b>'+
        (s.rows[i]??'+'+pred[i])+'</b></button>').join('')+'<strong>总分 '+t.total+'</strong></div>';
    actions.innerHTML=btn('重掷 · 余 '+(3-s.used)+' 次','reroll',s.used===3||s.locks.every(Boolean)||done,true);
    g.score(t.total);
    g.status(s.used===3?'点一项空白栏计分':'点骰子锁定，重掷或直接选择得分类别');
    if(done){g.end(t.total>=180,'总分 '+t.total+' · 目标 180 分');return;}
    if(s.used>1||s.rows.some(v=>v!=null))g.checkpoint?.(s);
  }
  g.on(el,'click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.pos!=null){
      const i=+b.dataset.pos;s.locks[i]=1-s.locks[i];g.sound('tap');draw();
    }else if(b.dataset.score!=null){
      const i=+b.dataset.score;
      if(s.rows[i]!=null)return;
      s.rows[i]=dicePoints(s.dice)[i];
      g.sound(s.rows[i]?'good':'tap');
      if(!s.rows.includes(null))return draw(false,true);
      s.used=1;s.dice=range(5,roll);s.locks=blank(5);draw(true);
    }else if(s.used<3){
      s.used++;s.dice=s.dice.map((v,i)=>s.locks[i]?v:roll());g.sound('pop');draw(true);
    }
  });
  draw();
});

// Three overlapping peaks. Row counts are 3, 6, 9 and 10.
const peakRows=[3,6,9,10],peakUnits=range(28);
function peakBelow(i){
  if(i>=18)return [];
  const first=i<3?3+2*i:i<9?9+i-3+Math.floor((i-3)/2):i+9;
  return [first,first+1];
}
const peakOpen=(b,i)=>b[i]!=null&&peakBelow(i).every(j=>b[j]==null);
const peakMove=(s,i)=>peakOpen(s.b,i)&&[1,12].includes(Math.abs(rankOf(s.top)-rankOf(s.b[i])));
function makePeaks(){
  const cards=deck();
  return {b:cards.splice(0,28),top:cards.pop(),stock:cards,combo:0,score:0};
}
window.register('trisuits','消除三座牌峰。点选未被压住、与底牌相邻的点数，A 和 K 也相邻。连续消牌获得连击奖励，翻牌会重置连击。牌库用尽前清空牌峰。',g=>{
  const {el,bar,area,actions}=stage(g,'trisuits');
  const save=g.restore?.(v=>v?.s?.b?.length===28&&Array.isArray(v.s.stock)&&Array.isArray(v.history));
  let s=save?.s||makePeaks(),history=save?.history||[],glow=-1,over=false;
  function draw(){
    const moves=peakUnits.filter(i=>peakMove(s,i)),cleared=count(s.b,null),blocked=!moves.length&&!s.stock.length;
    bar.innerHTML=badge('消除',cleared+'/28')+badge('连击','×'+s.combo)+badge('牌库',s.stock.length);
    let i=-1;
    const trio=peakRows.map((n,r)=>range(n,j=>{
      i++;
      if(s.b[i]==null)return '';
      const x=r===3?j:r===2?j+.5:r===1?j+Math.floor(j/2)+1:j*3+1.5;
      const open=peakOpen(s.b,i);
      return position(i,card(open?s.b[i]:-1),'sg-peak'+(i===glow?' sg-picked':''),place(x*10+.22,r*18,9.5,45),open?label(s.b[i]):'背面');
    }).join('')).join('');
    area.innerHTML='<div class="sg-felt"><div class="sg-peaks">'+trio+'</div><div class="sg-peakbase">'+
      position(28,card(s.stock.length?-1:null),'','','翻牌')+'<b>'+s.stock.length+' 张</b>'+card(s.top)+'<b>底牌</b></div></div>';
    actions.innerHTML=btn('撤销','undo',!history.length)+btn('提示','hint')+(blocked?btn('结算','done',false,true):btn('翻牌','next',false,true));
    g.score(s.score);
    g.status(blocked?'无可接的牌，可撤销或结算':moves.length?'点与底牌相邻的牌，连续消除可加分':'暂无可接的牌，请翻牌');
    if(cleared===28){over=true;g.score(s.score+s.stock.length*100);g.end(true,'清空三峰，剩余 '+s.stock.length+' 张底牌');}
    else g.checkpoint?.(history.length?{s,history:history.slice(-10)}:null);
  }
  g.on(el,'click',e=>{
    const b=e.target.closest('button');if(!b||over)return;
    const action=b.dataset.do,i=+b.dataset.pos;
    glow=-1;
    if(action==='undo'&&history.length){s=history.pop();draw();return;}
    if(action==='hint'){
      const slots=peakUnits.filter(i=>peakMove(s,i));
      glow=best(slots,i=>peakBelow(i).length+peakUnits.filter(k=>peakBelow(k).includes(i)).length)??-1;
      draw();return;
    }
    if(action==='done'){g.end(false,'剩余 '+s.b.filter(v=>v!=null).length+' 张牌');return;}
    if((action==='next'||i===28)&&s.stock.length){
      history.push(clone(s));s.top=s.stock.pop();s.combo=0;g.sound('tap');
    }else if(i>=0&&i<28&&peakMove(s,i)){
      history.push(clone(s));s.top=s.b[i];s.b[i]=null;s.combo++;s.score+=50+15*(s.combo-1);g.sound(350+Math.min(600,s.combo*60));
    }else return;
    draw();
  });
  draw();
});

function setupSolitaire(free){
  const stock=deck();
  const cols=range(free?8:7,i=>stock.splice(0,free?(i<4?7:6):i+1));
  return {stock,cols,hidden:cols.map(a=>free?0:a.length-1),waste:[],free:free?Array(4).fill(null):[],home:blank(4),turns:0};
}
const last=a=>a[a.length-1];
const stackable=(bottom,top)=>suitOf(bottom)%2!==suitOf(top)%2&&rankOf(bottom)===rankOf(top)+1;
function movable(s,col,at) {
  const cards=s.cols[col];
  if(at<s.hidden[col]||at>=cards.length)return false;
  for(let j=at+1;j<cards.length;j++)if(!stackable(cards[j-1],cards[j]))return false;
  return true;
}
// 0..7 tableau, 8..11 spare cells, 12..15 foundations, 16 waste, 17 draw pile.
function sequence(s,source,at){
  if(source<8)return s.cols[source].slice(at);
  if(source<12)return [s.free[source-8]];
  if(source<16)return [s.home[source-12]?(source-12)*13+s.home[source-12]-1:null];
  return [last(s.waste)];
}
function destinations(s,src,at){
  const a=sequence(s,src,at),c=a[0],one=a.length===1,out=[];
  if(c==null||src<8&&!movable(s,src,at))return out;
  if(one&&rankOf(c)===s.home[suitOf(c)]+1)out.push(12+suitOf(c));
  if(s.free.length&&one&&src<8)for(let k=0;k<4;k++)if(s.free[k]==null)out.push(8+k);
  const capacity=(count(s.free,null)+1)*2**s.cols.filter(x=>!x.length).length;
  s.cols.forEach((col,i)=>{
    if(i===src)return;
    if(!col.length){
      if(s.free.length?a.length<=capacity/2:rankOf(c)===13)out.push(i);
    }else if(stackable(last(col),c)&&(!s.free.length||a.length<=capacity))out.push(i);
  });
  return out;
}
function transfer(s,source,at,dest){
  const a=sequence(s,source,at);
  if(source<8){
    s.cols[source].splice(at);
    s.hidden[source]=Math.max(0,Math.min(s.hidden[source],at-1));
  }else if(source<12)s.free[source-8]=null;
  else if(source<16)s.home[source-12]--;
  else s.waste.pop();
  if(dest<8)s.cols[dest].push(...a);
  else if(dest<12)s.free[dest-8]=a[0];
  else s.home[dest-12]++;
  s.turns++;
}
function solHints(s,auto=false){
  const all=[];
  function add(src,at=0){
    const a=sequence(s,src,at),c=a[0];if(c==null)return;
    for(const dest of destinations(s,src,at)){
      const home=dest>=12;
      if(auto&&!home)continue;
      if(dest<8&&!s.cols[dest].length&&src<8&&!at)continue;
      const uncovers=src<8&&at===s.hidden[src]&&at>0;
      const score=home?100:uncovers?70:src>=8?50:dest<8?20:0;
      all.push({src,at,dest,score:score+a.length});
    }
  }
  s.cols.forEach((a,i)=>{
    if(auto&&a.length)add(i,a.length-1);
    else for(let j=a.length-1;j>=s.hidden[i]&&movable(s,i,j);j--)add(i,j);
  });
  for(let j=0;j<s.free.length;j++)if(s.free[j]!=null)add(8+j);
  if(s.waste.length)add(16);
  return all.sort((a,b)=>b.score-a.score);
}
function solitaire(g,free){
  const {el,bar,area,actions}=stage(g,free?'freecell':'klondike');
  const valid=s=>s&&s.cols?.length===(free?8:7)&&s.home?.length===4&&s.hidden?.length===s.cols.length&&
    s.cols.flat().length+s.stock.length+s.waste.length+s.free.filter(v=>v!=null).length+sum(s.home)===52;
  const saved=g.restore?.(v=>valid(v?.s)&&Array.isArray(v.history)&&v.history.every(valid));
  let s=saved?.s||setupSolitaire(free),history=saved?.history||[],selected=null,highlight=-1,cycle=0,lock=false;
  const name=i=>i<8?'第 '+(i+1)+' 列':i<12?'空当 '+(i-7):i<16?signs[i-12]+' 收牌区':'翻牌区';
  function remember(){
    history.push(clone(s));if(history.length>120)history.shift();cycle=0;
  }
  function draw(note){
    const done=sum(s.home),targets=selected?destinations(s,selected.src,selected.at):[];
    bar.innerHTML=badge('已收',done+'/52')+badge('步数',s.turns)+
      (free?badge('可用空当',count(s.free,null)):badge('牌库',s.stock.length));
    function slot(i,body,cls='',at=0){
      const active=selected?.src===i&&at>=selected.at;
      return '<button class="sg-slot '+cls+(active?' sg-picked':'')+(i===highlight?' sg-guide':'')+
        (targets.includes(i)?' sg-valid':'')+'" data-src="'+i+'" data-at="'+at+'" aria-label="'+name(i)+'">'+body+'</button>';
    }
    const placeholders=s.home.map((n,i)=>slot(i+12,n?card(i*13+n-1):'<span class="sg-card sg-hole">'+signs[i]+'</span>')).join('');
    const head=free?s.free.map((c,i)=>slot(i+8,card(c))).join(''):
      slot(17,s.stock.length?card(-1):'<span class="sg-card sg-hole">↻</span>')+slot(16,card(last(s.waste)))+'<span></span>';
    const cols=s.cols.map((a,i)=>'<div data-col="'+i+'" class="sg-col'+(i===highlight?' sg-guide':'')+(targets.includes(i)?' sg-valid':'')+'">'+
      (a.length?a.map((c,k)=>slot(i,card(k<s.hidden[i]?-1:c),k<s.hidden[i]?'sg-down':'',k)).join(''):slot(i,card(null)))+'</div>').join('');
    area.innerHTML='<div class="sg-felt sg-layout" style="--cols:'+s.cols.length+'"><div>'+head+placeholders+'</div><div>'+cols+'</div></div>';
    const canAuto=solHints(s,true).length>0;
    actions.innerHTML=btn('撤销','undo',!history.length)+btn('提示','hint')+btn('自动收牌','auto',!canAuto,true);
    g.score(Math.max(0,done*80-s.turns));
    g.status(note||(selected?'已选 '+name(selected.src)+'，点亮起的位置移动':free?'红黑交替降序，左上可暂存单张':'左上翻牌，红黑交替，空列从 K 起'));
    if(done===52){lock=true;g.end(true,'收齐四种花色，共 '+s.turns+' 步');}
    else g.checkpoint?.(s.turns?{s,history:history.slice(-12)}:null);
  }
  // Drag a valid run as a unit, leaving the hit test to the actual destination below it.
  let gesture=null,lastDrop=-Infinity;
  g.on(area,'pointerdown',e=>{
    if(lock||gesture||e.button!==0)return;
    const source=e.target.closest('[data-src]');
    if(!source)return;
    const src=+source.dataset.src,at=+source.dataset.at;
    if(src===17)return;
    const targets=destinations(s,src,at);
    if(!targets.length)return;
    gesture={src,at,source,targets,x:e.clientX,y:e.clientY,id:e.pointerId};
  });
  function destination(e) {
    const el=document.elementFromPoint(e.clientX,e.clientY);
    if(!el||!area.contains(el))return -1;
    const spot=el.closest('[data-col],[data-src]');
    return spot?+(spot.dataset.col??spot.dataset.src):-1;
  }
  g.on(area,'pointermove',e=>{
    if(gesture?.id!==e.pointerId)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(!gesture.cards&&Math.hypot(dx,dy)>7){
      area.setPointerCapture(e.pointerId);
      gesture.cards=gesture.src<8?Array.from(gesture.source.parentNode.children).slice(gesture.at):[gesture.source];
      const nodes=area.querySelectorAll('[data-col],.sg-layout>div:first-child [data-src]');
      for(const node of nodes)if(gesture.targets.includes(+(node.dataset.col??node.dataset.src)))node.classList.add('sg-drop');
    }
    if(gesture.cards)for(const card of gesture.cards){
      card.classList.add('sg-dragging');card.style.transform='translate('+dx+'px,'+dy+'px)';
    }
  });
  function cancel(){
    const active=gesture?.cards;gesture=null;
    if(active)draw();
  }
  g.on(area,'pointercancel',cancel);g.on(area,'lostpointercapture',cancel);g.on(window,'blur',cancel);
  g.on(window,'pointerup',e=>{
    if(gesture?.id!==e.pointerId)return;
    const m=gesture;gesture=null;
    if(!m.cards)return;
    lastDrop=performance.now();
    const dst=destination(e);
    if(m.targets.includes(dst)){
      remember();transfer(s,m.src,m.at,dst);selected=null;highlight=-1;
      g.sound(dst>=12?'good':'pop');draw();
    }else draw('请将牌放在亮起的目标上');
  });
  g.on(el,'click',e=>{
    if(lock||performance.now()-lastDrop<55)return;
    const btn=e.target.closest('button'),col=e.target.closest('[data-col]');
    const act=btn?.dataset.do;
    if(act==='undo'&&history.length){s=history.pop();selected=null;highlight=-1;cycle=0;draw();return;}
    if(act==='hint'){
      const hints=solHints(s);
      if(!hints.length){selected=null;highlight=-1;draw((s.stock.length||s.waste.length)?'试试再翻一张牌':'没有直接走法，试试撤销或重开');return;}
      const m=hints[cycle++%hints.length];selected=m;highlight=m.dest;
      draw(name(m.src)+' → '+name(m.dest)+'，再点提示可切换');return;
    }
    if(act==='auto'){
      let a=solHints(s,true)[0];if(!a)return;
      remember();selected=null;highlight=-1;
      do{transfer(s,a.src,a.at,a.dest);a=solHints(s,true)[0];}while(a);
      g.sound('good');draw();return;
    }
    const src=+(btn?.dataset.src??col?.dataset.col);
    if(!Number.isInteger(src))return;
    const at=btn?+btn.dataset.at:Math.max(0,s.cols[src].length-1);
    highlight=-1;
    if(src===17){
      if(!s.stock.length&&!s.waste.length)return;
      remember();selected=null;
      if(s.stock.length)s.waste.push(s.stock.pop());
      else{s.stock=s.waste.reverse();s.waste=[];}
      s.turns++;g.sound('tap');draw();return;
    }
    if(selected){
      const targets=destinations(s,selected.src,selected.at),same=selected.src===src&&selected.at===at;
      const dst=same?targets.find(t=>t>=12):targets.includes(src)?src:null;
      if(dst!=null){
        remember();transfer(s,selected.src,selected.at,dst);selected=null;
        g.sound(dst>=12?'good':'pop');draw();return;
      }
      if(same){selected=null;draw();return;}
    }
    if(src<8&&!movable(s,src,at)||sequence(s,src,at)[0]==null){
      selected=null;draw('请选择可移动的明牌');return;
    }
    selected={src,at};g.sound('tap');
    draw(destinations(s,src,at).length?'':'这组牌暂无可放位置');
  });
  draw();
}
window.register('freecell','点一张牌或降序牌组，再点目的列。红黑交替、数字递减。也可以直接拖动。左上四个空当可暂存单张，空列可接任意牌。空当和空列越多，可一次移动的牌越多。同花色从 A 到 K 收到右上。再点选中牌可收牌。',g=>solitaire(g,true));
window.register('klondike','点左上翻牌，用完可回收。列间按红黑交替、数字递减接牌，空列只能放 K 或以 K 开头的牌组。同花色从 A 到 K 收到右上。可拖动或点选牌后再点目的地，重复点选中牌可收牌。',g=>solitaire(g,false));
})();

