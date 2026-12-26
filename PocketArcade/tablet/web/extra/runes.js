'use strict';
// A socket changes every bridge of the rune's colour. Pushed runes may cross solid bridges.
const maps=[
  ['初次点亮','#########','#@B+.#.*#','#....b.E#','#....#..#','#########'],
  ['转角','#########','#..@.#.E#','#..B.#..#','#....b..#','#..+.#*.#','#########'],
  ['借路','#########','#..*#..E#','#...#...#','#@..b...#','#.B.#..*#','#..+#...#','#########'],
  ['两束星光','##########','#..+#...E#','#.B.#.####','#@..b...*#','#...#..###','#.Y.+.#..#','#...#y#*.#','#...#....#','##########'],
  ['回声','###########','#...#...#E#','#.B.+.Y.+.#','#.@.b...y.#','#.*.#..*#.#','###########'],
  ['交错','##########','#.*.#..E.#','#...#.#..#','#.B.b.#y##','#..+#.#*.#','#@..#.+..#','##y##.Y..#','#...#....#','##########'],
  ['绕行','###########','#..*#..#.*#','#.B.b..#..#','#.@.#..y.E#','#..+#Y.#..#','##y##..##b#','#...#+.#..#','#.*.b..#..#','###########'],
  ['最后的星图','############','#.#+#.*.#.E#','#...#.#.#..#','#.B.b...y..#','#...#...#..#','#@..#.Y.##b#','##y##...#..#','#.*.b.+.#*.#','############']
];
const decode=rows=>{
  const [title,...lines]=rows;
  let pos,boxes={},moons=[];
  const tiles=[...lines.join('')].map((c,i)=>{
    if(c==='@')pos=i;
    if(c==='B'||c==='Y')boxes[i]=c.toLowerCase();
    if(c==='*')moons.push(i);
    return 'BY@*'.includes(c)?'.':c;
  });
  return {title,tiles,width:lines[0].length,start:{pos,boxes,moons}};
};
function powered(m,s){return Object.keys(s.boxes).filter(i=>m.tiles[i]==='+').map(i=>s.boxes[i]);}
function step(m,s,dir){
  const delta=[-1,-m.width,m.width,1][dir],pos=s.pos+delta,active=powered(m,s);
  const ok=i=>['.','+','E',...active].includes(m.tiles[i]);
  if(!ok(pos))return;
  const boxes={...s.boxes};
  if(boxes[pos]){
    const j=pos+delta;
    if(boxes[j]||!ok(j))return;
    boxes[j]=boxes[pos];delete boxes[pos];
  }
  const next={boxes,pos,moons:s.moons.filter(i=>i!==pos)};
  const open=powered(m,next);
  if([pos,...Object.keys(boxes)].some(p=>['b','y'].includes(m.tiles[p])&&!open.includes(m.tiles[p])))return;
  return next;
}
function solved(m,s){return !s.moons.length&&m.tiles[s.pos]==='E';}
function solve(m,s,limit=35000){
  const queue=[[s,'']],seen=new Set();
  for(let n=0;n<queue.length&&n<limit;n++){
    const [state,path]=queue[n];
    if(solved(m,state))return path;
    for(let i=0;i<4;i++){
      const after=step(m,state,i);if(!after)continue;
      const id=JSON.stringify(after);if(seen.has(id))continue;
      seen.add(id);queue.push([after,path+i]);
    }
  }
}
if(typeof module!=='undefined')module.exports={maps,decode,solve,step,solved};
else {
  let stage=read('runes.level',0)%maps.length,m,s,past,finished;
  function start(){
    m=decode(maps[stage]);s=m.start;past=[];finished=false;
    $('puzzle').style.gridTemplateColumns='repeat('+m.width+',1fr)';
    draw('将符文推上虚线圆环，打开同色桥。收齐月牙，前往白色信标。');
  }
  function draw(text){
    finished=solved(m,s);
    const power=powered(m,s);
    $('caption').textContent=(stage+1)+' / '+maps.length+' · '+m.title;
    $('meter').textContent='月牙 '+(m.start.moons.length-s.moons.length)+' / '+m.start.moons.length+'  ·  '+past.length+' 步';
    $('message').textContent=finished?'信标已点亮！'+(stage===maps.length-1?'全部星图完成。':'可以进入下一关了。'):text||(m.tiles[s.pos]==='E'?'还有月牙在等你。':'已点亮 '+power.length+' 座机关。');
    $('puzzle').innerHTML=m.tiles.map((t,i)=>{
      const bridge=t==='y'||t==='b',stone=s.boxes[i],gold=stone==='y'||t==='y';
      const kind=t==='#'?'wall':t==='+'?'pad':bridge?(power.includes(t)?'bridge':'gap'):'';
      const content=s.pos===i?'<i class="avatar"></i>':stone?'<i class="'+(gold?'ruby':'azure')+'">'+(gold?'✦':'◆')+'</i>':s.moons.includes(i)?'☾':t==='E'?'⚑':bridge?(gold?'✦':'◆'):'';
      return '<div class="tile '+kind+'" style="--ch:var(--'+(gold?'sun':'sky')+')">'+content+'</div>';
    }).join('');
    $('undo').disabled=!past.length;$('next').textContent=finished?(stage===maps.length-1?'再玩一遍':'下一关'):'提示一步';
  }
  function move(i){
    if(finished||settings.open)return;
    const next=step(m,s,i);if(!next)return;
    past.push(s);s=next;draw();
  }
  $('next').onclick=()=>{
    if(!finished){const path=solve(m,s);return draw(path?'建议向 '+['左','上','下','右'][path[0]]+' 移动一步。':'这里走不通了，试试撤销或重新开始。');}
    stage=(stage+1)%maps.length;write('runes.level',stage);start();
  };
  $('undo').onclick=()=>{if(past.length){s=past.pop();draw();}};
  $('new').onclick=start;
  document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>move(+b.dataset.d));
  addEventListener('keydown',e=>{
    const d=['arrowleft','arrowup','arrowdown','arrowright','a','w','s','d'].indexOf(e.key.toLowerCase());
    if(d>=0){e.preventDefault();move(d%4);}
  });
  let swipe;
  $('puzzle').onpointerdown=e=>{swipe=e;$('puzzle').setPointerCapture(e.pointerId);};
  $('puzzle').onpointerup=e=>{if(!swipe)return;const x=e.clientX-swipe.clientX,y=e.clientY-swipe.clientY;
    if(Math.hypot(x,y)>12)move(Math.abs(x)>Math.abs(y)?(x<0?0:3):(y<0?1:2));swipe=null;};
  start();
}
