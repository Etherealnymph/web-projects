'use strict';
const R=4, cells=[],idx=new Map(),dirs=[[0,1],[0,-1],[1,0],[1,-1],[-1,0],[-1,1]];
for(let q=-R;q<=R;q++)for(let r=-R;r<=R;r++){
  if(Math.abs(q+r)>R)continue;
  idx.set(q+','+r,cells.length);
  cells.push({q,r,x:(q+r/2)*49,y:r*42.44,bud:!q&&!r||Math.abs(r)===3&&q===-Math.sign(r)});
}
cells.forEach(c=>c.near=dirs.map(([u,v])=>idx.get((c.q+u)+','+(c.r+v))).filter(Number.isInteger));
const corners=Array.from({length:6},(_,k)=>[Math.sin(k*Math.PI/3)*27.4,Math.cos(k*Math.PI/3)*27.4].join(',')).join(' ');
const seedBoard=()=>cells.map(c=>c.q<=-3&&Math.abs(c.r)<=1?[1,c.q===-4?2:1]:c.q>=3&&Math.abs(c.r)<=1?[2,c.q===4?2:1]:[0,0]);
let state=read('hex.v1',null),past=[];
function start(){state={round:1,water:3,board:seedBoard(),done:false};past=[];draw('你是青色。点相邻空格播种，或点自己的花朵加固。');}
function cost(k,p){
  const [owner,strength]=state.board[k];
  if(p===owner)return strength<3?1:0;
  const support=cells[k].near.reduce((a,i)=>a+(state.board[i][0]===p?state.board[i][1]:0),0);
  return support>strength?(owner?2:1):0;
}
function plant(k,p){const v=state.board[k];v[1]=v[0]===p?v[1]+1:1;v[0]=p;}
function total(p){return state.board.reduce((s,v,i)=>s+(v[0]===p?cells[i].bud?3:1:0),0);}
function draw(text,last=-1){
  const a=total(1),b=total(2);
  if(!a||!b)state.done=true;
  if(state.done)text=(a===b?'平局':a>b?'花园盛放，你赢了！':'对手占优，再试一次。')+' 最终得分 '+a+' 比 '+b;
  $('caption').textContent='第 '+state.round+' / 14 轮  ·  '+a+' ∶ '+b;
  $('meter').textContent=state.done?'终局':'露水 '+state.water+' / 3';
  $('map').innerHTML=cells.map(({x,y,bud,q,r},i)=>{
    const [p,n]=state.board[i];
    return '<g tabindex="0" role="button" data-i="'+i+'" aria-label="'+(p===1?'我方':p===2?'对手':'空地')+' '+n+(bud?' 花心':'')+'，列'+q+' 行'+r+'" class="'+(i===last?'new':'')+'" transform="translate('+x+' '+y+')"><polygon class="p'+p+'" points="'+corners+'"/>'+
      (bud?'<text class="flower" y="'+(p?-4:7)+'" font-size="21">✦</text>':'')+
      (p?'<text font-size="14" y="'+(bud?13:4)+'">'+(p===1?'●':'◆').repeat(n)+'</text>':'')+'</g>';
  }).join('');
  $('message').textContent=text||('下次涨潮还有 '+(3-(state.round-1)%3)+' 轮。花心可为相邻花朵加固。');
  $('undo').disabled=!past.length;$('next').textContent=state.done?'再来一局':'结束回合';
  write('hex.v1',state);
}
function save(){past.push(JSON.stringify(state));}
function choose(k){
  if(state.done)return;
  const need=cost(k,1),[who]=state.board[k];
  if(!need||need>state.water)return draw(need?'争夺需要两滴露水。':who===1?'花朵已满级。':who?'附近己方花朵的强度之和需高于对手。':'从青色领地边缘向外播种。');
  save();plant(k,1);state.water-=need;
  if(!state.water)finishTurn(false);else draw('',k);
}
function finishTurn(record=true){
  if(state.done)return start();
  if(record)save();
  for(let drops=3;drops>0;){
    let best=-1,value=-1;
    for(let i=0;i<cells.length;i++){
      const c=cost(i,2);if(!c||c>drops)continue;
      const [p,n]=state.board[i],near=cells[i].near;
      const threat=near.filter(j=>state.board[j][0]===1).length;
      const gain=(p===2?(threat?2-n*.25:.15):p===1?2.3:1.6)+(cells[i].bud&&p!==2?4:0)+
        near.filter(j=>cells[j].bud&&state.board[j][0]!==2).length*.6+threat*.14+Math.random()*.42;
      if(gain>value){value=gain;best=i;}
    }
    if(best<0)break;
    drops-=cost(best,2);plant(best,2);
  }
  const tide=state.round%3===0;
  if(tide)cells.forEach((c,i)=>{
    const owner=state.board[i][0];if(!c.bud||!owner)return;
    for(const j of c.near)if(state.board[j][0]===owner)state.board[j][1]=Math.min(3,state.board[j][1]+1);
  });
  if(state.round===14)state.done=true;else state.round++;
  state.water=3;draw(tide?'花潮已至，花心周围的同色花朵获得加固。':'');
}
$('map').onclick=e=>{const g=e.target.closest('g');if(g)choose(+g.dataset.i);};
$('map').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();const i=e.target.dataset.i;if(i!=null){choose(+i);$('map').children[i].focus();}}};
$('undo').onclick=()=>{if(past.length){state=JSON.parse(past.pop());draw('已撤销。');}};
$('new').onclick=start;$('next').onclick=()=>finishTurn();
if(!state||state.board?.length!==cells.length)start();else draw('已继续上次对局。');
