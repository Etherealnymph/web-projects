/* PocketArcade · original match, tile, word and garden games. */
(() => {
'use strict';
const range=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
const rand=n=>Math.floor(Math.random()*n);
function mix(a){
  for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function node(host,cls,html='',tag='div'){
  const el=document.createElement(tag);el.className=cls;el.innerHTML=html;host.append(el);return el;
}
function button(host,text,fn,cls='gbtn'){
  const b=node(host,cls,text,'button');b.type='button';b.onclick=fn;return b;
}
function options(g,id,names){
  let n=0;
  try{n=Number(localStorage.getItem('pa.mode.'+id))||0;}catch{}
  if(!names[n])n=0;
  const bar=node(g.root,'mo-options');
  names.forEach((name,i)=>{
    const b=button(bar,name,()=>{
      if(n===i)return;
      try{localStorage.setItem('pa.mode.'+id,i);}catch{}
      g.restart();
    },i===n?'mo-active':'');
    b.setAttribute('aria-pressed',i===n);
  });
  return n;
}
function grid(g,w,h,cls){
  const panel=node(g.root,'mo-grid '+cls);
  panel.style.setProperty('--cols',w);panel.style.setProperty('--rows',h);
  const cells=range(w*h,i=>{
    const b=node(panel,'mo-cell','','button');b.type='button';b.dataset.slot=i;
    b.setAttribute('aria-label',Math.floor(i/w)+1+' 行 '+(i%w+1)+' 列');
    return b;
  });
  return {panel,cells};
}
function animate(el,from,to={},ms=180){
  if(el.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    el.animate([from,to],{duration:ms,easing:'cubic-bezier(.25,.75,.25,1)'});
}
function meter(g){
  const host=node(g.root,'mo-meter','<i></i><span></span>');
  return (pct,txt)=>{host.firstChild.style.width=Math.min(100,pct*100)+'%';host.lastChild.textContent=txt;};
}
const jewels=[
 ['#3adffc','#076edc','15,5 35,5 46,20 25,46 4,20'],
 ['#ff94a5','#dc1f59','25,2 46,25 25,48 4,25'],
 ['#ffe874','#f4851b','25,2 44,13 44,36 25,47 6,36 6,13'],
 ['#85ff91','#02a879','12,5 38,5 45,12 45,38 38,45 12,45 5,38 5,12'],
 ['#e1aeff','#8042ec','25,3 48,43 2,43'],
 ['#ffb861','#ea4624','25,2 32,16 48,19 36,30 39,46 25,39 10,46 14,30 2,19 18,16']
].map(([c,d,p])=>'<svg viewBox="0 0 50 50" aria-hidden="true"><polygon points="'+p+'" fill="'+d+'" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><polygon transform="translate(7 5) scale(.72)" points="'+p+'" fill="'+c+'"/><path d="M15 16l10 -5 -3 5 -7 4z" fill="white" opacity=".85"/></svg>');
function hits(a,n){
  const matched=new Set();
  for(let i=0;i<a.length;i++){
    if(a[i]<0)continue;
    for(const step of [1,n]){
      if(step===1&&i%n>=n-2)continue;
      if(a[i]===a[i+step]&&a[i]===a[i+step*2]){
        matched.add(i);matched.add(i+step);matched.add(i+step*2);
      }
    }
  }
  return matched;
}
function swap(a,i,j){[a[i],a[j]]=[a[j],a[i]];}
const near=(i,j,n)=>Math.abs(i%n-j%n)+Math.abs(Math.floor(i/n)-Math.floor(j/n))===1;
function gemMove(a,n){
  for(let i=0;i<a.length;i++)for(const j of [i+1,i+n]){
    if(j>=a.length||!near(i,j,n)||a[i]===a[j])continue;
    swap(a,i,j);const ok=hits(a,n).size;swap(a,i,j);
    if(ok)return [i,j];
  }
}
function fresh(n,k){
  let a;
  do{
    a=[];
    for(let i=0;i<n*n;i++){
      let v;
      do{v=rand(k);}while((i%n>1&&v===a[i-1]&&v===a[i-2])||(v===a[i-n]&&v===a[i-2*n]));
      a.push(v);
    }
  }while(!gemMove(a,n));
  return a;
}
window.register('gems','轻扫宝石，或依次点击相邻两颗交换。横竖三个相同就能消除。下落形成的连锁每次多一倍基础分，四连、五连有额外奖励。无解时自动洗牌，提示不扣步数。',g=>{
  const level=options(g,'gems',['浅矿','晶洞','星核']);
  const n=[7,8,8][level],k=[5,5,6][level],goal=[1100,1750,1800][level];
  let moves=[26,27,26][level],a=fresh(n,k),locked=false,sel=-1,total=0,chain=0,gesture;
  const progress=meter(g),{panel,cells}=grid(g,n,n,'mo-gems');
  const bar=node(g.root,'grow');
  const hint=button(bar,'提示',()=>{
    if(locked)return;pick(-1);
    const move=gemMove(a,n);if(move)move.forEach(i=>cells[i].classList.add('mo-hint'));
    g.status('交换两颗金色描边的宝石');
  });
  button(bar,'新盘',()=>g.restart());
  function score(){
    g.score(total);progress(total/goal,'剩余 '+moves+' 步　·　'+total+' / '+goal+' 分');
  }
  function draw(){
    cells.forEach((c,i)=>{c.className='mo-cell';c.innerHTML=jewels[a[i]];});
    score();
  }
  function pick(i){
    sel=i;cells.forEach((c,j)=>{c.classList.remove('mo-hint');c.classList.toggle('mo-picked',j===i);});
  }
  function resolve(){
    let found=hits(a,n);
    if(!found.size){
      if(total>=goal||moves<=0){
        g.end(total>=goal,'获得 '+total+' 分，目标 '+goal+' 分');return;
      }
      if(!gemMove(a,n)){a=fresh(n,k);draw();g.status('无可用交换，已换新盘');}
      locked=false;hint.disabled=false;return;
    }
    chain++;
    const points=found.size*10*Math.min(chain,6)+Math.max(0,found.size-3)*7;
    total+=points;score();g.sound(420+105*Math.min(chain,7));
    g.status((chain>1?chain+' 连锁！':'消除 '+found.size+' 颗')+'　+'+points+' 分');
    for(const i of found){a[i]=-1;cells[i].classList.add('mo-pop');}
    g.after(()=>{
      const falls=[];
      for(let x=0;x<n;x++){
        let dest=n-1;
        for(let y=n-1;y>=0;y--){
          if(a[y*n+x]<0)continue;
          falls[dest*n+x]=dest-y;a[dest*n+x]=a[y*n+x];dest--;
        }
        const drop=dest+1;
        for(;dest>=0;dest--){a[dest*n+x]=rand(k);falls[dest*n+x]=drop;}
      }
      draw();
      falls.forEach((f,i)=>{if(f)animate(cells[i].firstChild,{transform:'translateY(-'+f*100+'%)'});});
      g.after(resolve,190);
    },155);
  }
  function move(i,j){
    if(locked||j<0||j>=a.length||!near(i,j,n))return;
    pick(-1);swap(a,i,j);
    if(!hits(a,n).size){
      swap(a,i,j);g.sound('tap');g.status('这步没有消除，试试其他方向');
      for(const id of [i,j])animate(cells[id],{transform:'scale(.7)'});
      return;
    }
    locked=hint.disabled=true;chain=0;moves--;draw();
    for(const [x,y] of [[i,j],[j,i]]){
      animate(cells[x].firstChild,{transform:'translate('+(y%n-x%n)*100+'%,'+(Math.floor(y/n)-Math.floor(x/n))*100+'%)'}, {},130);
    }
    g.after(resolve,135);
  }
  function tap(i){
    if(locked)return;
    if(sel>=0&&near(sel,i,n))move(sel,i);
    else {pick(sel===i?-1:i);g.sound('tap');}
  }
  g.on(panel,'pointerdown',e=>{
    const c=e.target.closest('[data-slot]');if(!c||locked||e.button||gesture)return;
    gesture={i:+c.dataset.slot,x:e.clientX,y:e.clientY,p:e.pointerId};
    panel.setPointerCapture(e.pointerId);
  });
  g.on(panel,'pointerup',e=>{
    if(!gesture||gesture.p!==e.pointerId)return;
    const {i,x,y}=gesture;gesture=null;
    const dx=e.clientX-x,dy=e.clientY-y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<11)tap(i);
    else move(i,i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):n*Math.sign(dy)));
  });
  for(const type of ['pointercancel','lostpointercapture'])g.on(panel,type,()=>gesture=null);
  cells.forEach((c,i)=>c.onclick=e=>{if(!e.detail)tap(i);});
  draw();g.status('滑动交换相邻宝石，连成三个或更多');
});

// Route in a one-cell border. Search direct routes, then one or two corners.
function linkPath(a,w,h,i,j){
  if(i===j||a[i]<0||a[i]!==a[j])return;
  const ax=i%w,ay=Math.floor(i/w),bx=j%w,by=Math.floor(j/w);
  const empty=(x,y)=>x<0||y<0||x>=w||y>=h||a[y*w+x]===-1;
  function clear(x,y,u,v){
    const dx=Math.sign(u-x),dy=Math.sign(v-y);
    if(!dx&&!dy)return true;
    for(x+=dx,y+=dy;x!==u||y!==v;x+=dx,y+=dy)if(!empty(x,y))return false;
    return true;
  }
  const st=[ax,ay],to=[bx,by];
  if((ax===bx||ay===by)&&clear(ax,ay,bx,by))return [st,to];
  for(const [x,y] of [[ax,by],[bx,ay]])
    if(empty(x,y)&&clear(ax,ay,x,y)&&clear(x,y,bx,by))return [st,[x,y],to];
  for(let x=-1;x<=w;x++)
    if(empty(x,ay)&&empty(x,by)&&clear(ax,ay,x,ay)&&clear(x,ay,x,by)&&clear(x,by,bx,by))return [st,[x,ay],[x,by],to];
  for(let y=-1;y<=h;y++)
    if(empty(ax,y)&&empty(bx,y)&&clear(ax,ay,ax,y)&&clear(ax,y,bx,y)&&clear(bx,y,bx,by))return [st,[ax,y],[bx,y],to];
}
function linkPair(a,w,h){
  for(let i=0;i<a.length;i++)if(a[i]>=0)for(let j=i+1;j<a.length;j++)
    if(linkPath(a,w,h,i,j))return [i,j];
}
function relink(a,w,h){
  const slots=range(a.length).filter(i=>a[i]>=0),vals=slots.map(i=>a[i]);
  if(!slots.length)return;
  for(let t=0;t<12;t++){
    mix(vals);slots.forEach((i,j)=>a[i]=vals[j]);if(linkPair(a,w,h))return;
  }
  // The leftmost two fruit in row order can always meet via the top or left border.
  const first=slots[0],next=slots[1];
  swap(a,next,slots.slice(1).find(i=>a[i]===a[first]));
}
const fruits=['🍉','🍇','🍋','🍊','🥝','🍒','🍓','🍑','🍍','🥑','🍎','🌸','🥕','🌻','🍐','🍌'];
window.register('link','连续点击两个相同图案。连接线只能水平或垂直，最多拐两次，可以绕过棋盘外沿。连续快速配对能增加连击奖励。没有可配的图案会自动重排。',g=>{
  const mode=options(g,'link',['果盘','花园','果林']);
  const w=[6,6,8][mode],h=[6,8,8][mode];
  const a=range(w*h,i=>Math.floor(i/2)%(mode?16:9));
  relink(a,w,h);
  const {panel,cells}=grid(g,w,h,'mo-link'),bar=node(g.root,'grow');
  let sel=-1,left=w*h/2,combo=0,points=0,locked=false,last=-10,hints=3,redraws=3;
  const hint=button(bar,'提示 × 3',()=>{
    if(locked||!hints)return;
    hints--;hint.textContent='提示 × '+hints;hint.disabled=!hints;
    sel=-1;draw();linkPair(a,w,h)?.forEach(i=>cells[i].classList.add('mo-aim'));
  });
  const reshuffle=button(bar,'重排 × 3',()=>{
    if(locked||!redraws)return;
    redraws--;reshuffle.textContent='重排 × '+redraws;reshuffle.disabled=!redraws;
    relink(a,w,h);sel=-1;draw();g.sound('pop');
  });
  function draw(){
    cells.forEach((c,i)=>{
      c.disabled=a[i]<0;c.textContent=fruits[a[i]]||'';c.className='mo-cell'+(i===sel?' mo-picked':'');
      c.setAttribute('aria-label',c.textContent||'空位');
    });
  }
  cells.forEach((c,i)=>c.onclick=()=>{
    if(locked||a[i]<0)return;
    if(i===sel||sel<0){sel=i===sel?-1:i;draw();g.sound('tap');return;}
    const path=linkPath(a,w,h,sel,i);
    if(!path){sel=i;draw();g.status('最多两个拐角，可以从外侧绕过');return;}
    locked=true;
    const layer=node(panel,'mo-path','<svg viewBox="0 0 '+w+' '+h+'"><polyline fill="none" stroke="#ffde51" stroke-width=".10" stroke-linecap="round" stroke-linejoin="round" points="'+path.map(([x,y])=>(x+.5)+','+(y+.5)).join(' ')+'"/></svg>');
    cells[sel].classList.add('mo-pop');c.classList.add('mo-pop');
    a[sel]=a[i]=-1;sel=-1;left--;combo=g.elapsed()-last<3.5?combo+1:1;last=g.elapsed();
    points+=50+Math.min(combo-1,10)*10;g.score(points);g.sound(470+Math.min(combo,10)*45);
    g.status('剩余 '+left+' 对　·　'+combo+' 连击');
    g.after(()=>{
      layer.remove();draw();
      if(!left){g.end(true,'全部配对成功，剩余 '+hints+' 次提示');return;}
      if(!linkPair(a,w,h)){relink(a,w,h);draw();g.status('没有可配图案，已自动重排');}
      locked=false;
    },205);
  });
  draw();g.status('连接相同图案，最多拐两次');
});

// Polyomino placement. Three available pieces form a tray, rows and columns clear together.
const shapes=['11','111','11/11','1111','111/010','100/111','01/11','1/1/1','111/101','111/100/100','1','110/011','11111','011/110','11/10'];
function rotate(a){return range(a[0].length,x=>a.map(row=>row[x]).reverse().join(''));}
function footprint(a){
  const out=[];a.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')out.push([x,y]);}));return out;
}
function placement(a,x,y,coords){
  const cells=[];
  for(const [dx,dy] of coords){
    const u=x+dx,v=y+dy,i=v*8+u;
    if(u<0||u>7||v<0||v>7||a[i])return null;
    cells.push(i);
  }
  return cells;
}
function fullLines(a){
  const rows=[];
  for(let j=0;j<8;j++)for(const ids of [range(8,i=>j*8+i),range(8,i=>i*8+j)])
    if(ids.every(i=>a[i]))rows.push(ids);
  return rows;
}
window.register('blocks','下方每组三块，拖到棋盘或先选图形再点空位。点格时以图形左上角为准，靠边会自动贴齐。填满整行或整列即可消除，连消得分更高。旋转不限次数，清除 16 条线获胜。',g=>{
  const meterSet=meter(g);
  const {panel,cells}=grid(g,8,8,'mo-blocks');
  const tray=node(g.root,'mo-tray'),bar=node(g.root,'grow');
  let a=Array(64).fill(0),hand=[],sel=0,score=0,combo=0,lines=0,lock=false,drag,prev;
  const turn=button(bar,'旋转 ↻',()=>{
    if(lock||!hand[sel])return;
    hand[sel].shape=rotate(hand[sel].shape);draw();g.sound('tap');
  });
  const undo=button(bar,'撤销',()=>{
    if(!prev||lock)return;
    ({a,score,combo,lines,hand,sel}=prev);prev=null;draw();g.sound('pop');g.status('已撤销上一步');
  });
  function deal(){
    hand=range(3,i=>{
      let shape=shapes[rand(i?shapes.length:8)].split('/');
      for(let j=rand(4);j>0;j--)shape=rotate(shape);
      return {shape,c:1+rand(6)};
    });sel=0;
  }
  function fits(){
    for(const item of hand)if(item){
      let s=item.shape;
      for(let r=0;r<4;r++){
        const pts=footprint(s);
        for(let i=0;i<64;i++)if(placement(a,i%8,i>>3,pts))return true;
        s=rotate(s);
      }
    }
    return false;
  }
  function preview(ids=[]){
    cells.forEach((c,i)=>c.classList.toggle('mo-ghost',ids.includes(i)));
  }
  function target(i,center){
    if(!hand[sel]||i<0)return null;
    const sh=hand[sel].shape;
    const x=Math.max(0,Math.min(8-sh[0].length,i%8-(center?Math.floor(sh[0].length/2):0)));
    const y=Math.max(0,Math.min(8-sh.length,(i>>3)-(center?Math.floor(sh.length/2):0)));
    return placement(a,x,y,footprint(sh));
  }
  function draw(){
    cells.forEach((c,i)=>c.className='mo-cell tile-'+a[i]);
    [...tray.children].forEach((button,i)=>{
      button.className=i===sel?'mo-piece active':'mo-piece';
      button.disabled=!hand[i];button.innerHTML='';
      if(!hand[i])return;
      const {shape,c}=hand[i];
      const part=node(button,'mo-poly');
      part.style.gridTemplateColumns='repeat('+shape[0].length+',1fr)';
      part.style.setProperty('--scale',Math.max(4,shape[0].length,shape.length));
      for(const row of shape)for(const v of row)node(part,v==='1'?'tile-'+c:'');
    });
    meterSet(lines/16,'已消除 '+lines+' / 16 条线');g.score(score);
    undo.disabled=!prev;turn.disabled=!hand[sel];
  }
  function drop(ids){
    if(lock||!ids||!hand[sel])return;
    prev={a:[...a],score,combo,lines,hand:JSON.parse(JSON.stringify(hand)),sel};
    ids.forEach(i=>a[i]=hand[sel].c);hand[sel]=null;sel=hand.findIndex(Boolean);
    if(sel<0)deal();
    const done=fullLines(a);
    lines+=done.length;score+=ids.length*5;
    combo=done.length?combo+1:0;
    score+=done.length*(65+combo*20+done.length*15);
    draw();g.sound(done.length?'good':'pop');
    ids.forEach(i=>animate(cells[i],{transform:'scale(.54)'}));
    g.status(done.length?'消除 '+done.length+' 线　·　'+combo+' 连击':'拖动图形或点空格放下');
    const complete=()=>{
      draw();lock=false;
      if(lines>=16||!fits()){lock=true;g.end(lines>=16,'共消除 '+lines+' 条线，得分 '+score);}
    };
    if(done.length){
      lock=true;for(const i of new Set(done.flat())){a[i]=0;cells[i].classList.add('mo-pop');}
      g.after(complete,205);
    }else complete();
  }
  function select(i){sel=i;draw();g.sound('tap');}
  cells.forEach((c,i)=>{
    c.onclick=()=>{
      const ids=target(i,false);
      if(ids)drop(ids);
      else if(!lock){g.status('位置有重叠，试试旋转或换个空位');animate(c,{transform:'scale(.7)'});}
    };
    c.onpointerenter=e=>{if(!lock&&!drag&&e.pointerType==='mouse')preview(target(i,false)||[]);};
    c.onpointerleave=()=>preview();
  });
  for(let i=0;i<3;i++){
    const b=button(tray,'',e=>{if(!e.detail&&!lock&&hand[i])select(i);},'mo-piece');
    b.setAttribute('aria-label','第 '+(i+1)+' 个拼块');
    g.on(b,'pointerdown',e=>{
      if(lock||e.button||drag||!hand[i])return;
      select(i);drag=e.pointerId;b.setPointerCapture(drag);
    });
  }
  function hover(e){
    const b=panel.getBoundingClientRect(),x=Math.floor((e.clientX-b.left)/b.width*8);
    const y=Math.floor((e.clientY-b.top-(e.pointerType==='touch'?b.height/16:0))/b.height*8);
    if(Math.min(x,y)<0||Math.max(x,y)>7)return null;
    return target(x+y*8,true);
  }
  g.on(tray,'pointermove',e=>{if(e.pointerId===drag)preview(hover(e)||[]);});
  g.on(tray,'pointerup',e=>{
    if(e.pointerId!==drag)return;
    drag=null;preview();drop(hover(e));
  });
  for(const type of ['lostpointercapture','pointercancel'])g.on(tray,type,()=>{drag=null;preview();});
  deal();draw();g.status('填满一行或一列即可消除，图形可以旋转');
});

const idioms=[
 ['一心一意','专注于一件事，心无旁骛'],['画龙点睛','补上关键一笔，使作品生动起来'],['守株待兔','抱着偶然的运气，不肯主动努力'],['井底之蛙','见识狭窄，只看见头顶一小片天'],['水到渠成','条件成熟，事情自然成功'],
 ['雪中送炭','在别人的困境中送去急需的帮助'],['锦上添花','在美好之上再添一层美好'],['掩耳盗铃','自欺欺人，以为自己听不见别人也听不见'],['刻舟求剑','拘泥旧办法，无视情况变化'],['亡羊补牢','遭受损失后及时补救，防止再犯'],
 ['百发百中','瞄得准，每次射击都能命中'],['胸有成竹','动笔前已对要画的竹子心中有数'],['叶公好龙','口头上喜欢，真见到了却害怕'],['狐假虎威','借强者的威风吓唬别人'],['坐井观天','从狭小的角度看广阔的世界'],
 ['风和日丽','微风吹拂，阳光明媚'],['春暖花开','春天气温回升，百花绽放'],['鸟语花香','鸟鸣悦耳，鲜花芬芳'],['万里无云','晴空辽阔，一片云也没有'],['山清水秀','形容山水景色秀丽'],
 ['一石二鸟','做一件事，得到两个好处'],['对牛弹琴','给不懂的人讲深奥道理，白费口舌'],['盲人摸象','只知局部就妄下对整体的判断'],['画蛇添足','多做无益的事，反而弄巧成拙'],['惊弓之鸟','受过惊吓后，稍有动静就害怕'],
 ['马到成功','刚开始就顺利取得成功'],['愚公移山','有毅力，能克服极大的困难'],['闻鸡起舞','听到鸡叫就起来练剑，勤奋自勉'],['卧薪尝胆','忍辱负重，牢记过去的耻辱以图奋起'],['滴水穿石','力量虽小，坚持不懈就能成功'],
 ['望梅止渴','用想象中的酸甜果子暂时安慰自己'],['四面楚歌','陷入孤立无援、四面受敌的处境'],['破釜沉舟','砸锅沉船，断绝退路，下定决心'],['草木皆兵','惊慌之下，把草木也当作敌兵'],['负荆请罪','背着荆条主动向人认错'],
 ['柳暗花明','困境中忽然出现新的转机'],['鹏程万里','用大鹏远飞祝愿前途远大'],['天马行空','想象奔放，如神马在空中奔驰'],['不翼而飞','没有翅膀却突然消失了'],['众志成城','团结一心，力量如坚固的城墙']
];
window.register('idioms','每盘四个成语。点一个空格看释义，从下方选字填入。正确的字会锁定，答错的字自动退回。连续三盘全部填对即过关。',g=>{
  const chosen=mix(idioms.slice()).slice(0,12);
  let round=0,points=0,streak=0,selected=0,locked=false,hints=3;
  const clue=node(g.root,'mo-clue'),{cells}=grid(g,4,4,'mo-id');
  const bank=node(g.root,'mo-bank'),bar=node(g.root,'grow');
  const hint=button(bar,'提示 × 3',()=>{
    if(locked||!hints)return;
    hints--;hint.textContent='提示 × '+hints;hint.disabled=!hints;
    [...bank.children].find(b=>!b.disabled&&b.textContent===word(selected))?.classList.add('mo-aim');
    streak=0;
  });
  const word=i=>chosen[round*4+(i>>2)][0][i%4];
  function update(){g.status('第 '+(round+1)+' / 3 盘　·　'+streak+' 连对');}
  function mark(i){
    if(locked||cells[i].disabled)return;
    selected=i;clue.textContent=chosen[round*4+(i>>2)][1];
    cells.forEach((c,j)=>c.classList.toggle('mo-picked',i===j));
    [...bank.children].forEach(b=>b.classList.remove('mo-aim'));
  }
  function start(){
    const letters=[];locked=false;bank.replaceChildren();
    for(let k=0;k<4;k++){
      const blanks=mix([0,1,2,3]).slice(0,2);
      for(let j=0;j<4;j++){
        const i=k*4+j,c=cells[i];
        c.disabled=!blanks.includes(j);c.textContent=c.disabled?word(i):'';
        c.className='mo-cell';c.onclick=()=>mark(i);
        if(!c.disabled)letters.push(word(i));
      }
    }
    if(round)letters.push(...mix([...'风月清明玉花天里星光']).slice(0,round*2));
    mix(letters).forEach(letter=>{
      const b=button(bank,letter,()=>{
        if(locked)return;
        if(letter!==word(selected)){
          streak=0;update();g.sound('bad');
          animate(b,{transform:'translateX(9px)',background:'#ff6574'});return;
        }
        b.disabled=true;
        const c=cells[selected];c.disabled=true;c.textContent=letter;c.classList.add('mo-found');
        animate(c,{transform:'scale(.68)'});streak++;points+=20+Math.min(30,streak*3);
        g.score(points);g.sound(410+Math.min(10,streak)*53);update();
        const next=range(16,k=>(selected+k+1)%16).find(i=>!cells[i].disabled);
        if(next!==undefined)return mark(next);
        locked=true;g.status('本盘全对！');g.after(()=>{
          round++;if(round===3)g.end(true,'已填好 12 个成语，获得 '+points+' 分');else start();
        },670);
      },'mo-letter');
    });
    mark(cells.findIndex(c=>!c.disabled));update();
  }
  start();
});


// Garden defense uses path distance for enemy priority, independent of frame speed.
window.register('garden','保护下方花房，坚持六波。先选花，再点圆形花圃种下。红花射速快，蓝花减速，金花有范围伤害。点已种的花可以升级或移除。精英虫更难消灭，每放走一只虫扣一颗心。',g=>{
  const top=node(g.root,'mo-garden-top');
  const canvas=node(g.root,'mo-field','','canvas');
  const tools=node(g.root,'grow mo-tools');
  const info=node(g.root,'grow mo-tools');
  const hud=node(g.root,'grow mo-tools');
  const c=canvas.getContext('2d',{alpha:false});
  const path=[[-18,60],[82,60],[82,198],[192,198],[192,60],[328,60],[328,304],[180,304],[180,391]];
  const pads=[[36,133],[137,109],[135,251],[254,113],[259,242],[373,195],[80,320],[261,353]];
  const types=[{name:'红花',cost:50,damage:11,delay:.43,r:95,color:'#fa5a61'},{name:'蓝花',cost:60,damage:9,delay:.64,r:108,color:'#49adff'},{name:'金花',cost:85,damage:20,delay:1.11,r:92,color:'#ffd046'}];
  const cumulative=[0];for(let i=1;i<path.length;i++)cumulative.push(cumulative[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
  const end=cumulative[cumulative.length-1];
  const towers=pads.map(()=>null),bugs=[],rays=[],petals=[];
  let selected=0,active=-1,coins=135,life=6,wave=0,left=0,spawn=0,running=false,speed=1,pts=0,time=0,done=false;
  const flowers=types.map((type,i)=>button(tools,'<i style="background:'+type.color+'"></i>'+type.name+' '+type.cost,()=>{
    selected=i;active=-1;refresh();g.sound('tap');
  }));
  const play=button(hud,'开始第 1 波',()=>{
    if(running||done)return;
    wave++;left=5+wave*2;spawn=.08;running=true;active=-1;refresh();g.sound('pop');
  },'gbtn primary');
  const rapid=button(hud,'速度 × 1',()=>{speed=speed===1?2:1;rapid.textContent='速度 × '+speed;});
  function refresh(){
    top.innerHTML='<span>● '+coins+' 阳光</span><span>第 '+wave+' / 6 波</span><span>♥ '+life+'</span>';
    play.disabled=running;play.textContent=running?'防守中':'开始第 '+Math.min(wave+1,6)+' 波';
    flowers.forEach((b,i)=>{b.classList.toggle('primary',active<0&&selected===i);b.setAttribute('aria-pressed',active<0&&selected===i);});
    info.replaceChildren();
    if(active>=0){
      const plant=towers[active],type=types[plant.type];
      const price=Math.floor(type.cost*(.6+.25*plant.level)),refund=Math.floor(plant.spent*.7);
      const upgrade=button(info,plant.level===3?'已满级':'升级 · '+price,()=>{
        if(plant.level>=3||coins<price)return;
        plant.level++;plant.spent+=price;coins-=price;g.sound('good');refresh();
      });
      upgrade.disabled=plant.level===3||coins<price;
      button(info,'移除 +'+refund,()=>{towers[active]=null;active=-1;coins+=refund;refresh();});
      button(info,'取消',()=>{active=-1;refresh();});
      g.status(type.name+' · '+plant.level+' 级　升级提高射程与伤害');
    }else{
      g.status((running?'守住花房　':'点空花圃种植　')+['红花速射','蓝花减速','金花范围伤害'][selected]);
    }
  }
  g.on(canvas,'pointerdown',e=>{
    if(done||e.button!==0)return;
    const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*400,y=(e.clientY-r.top)/r.height*400;
    const idx=pads.findIndex(([u,v])=>Math.hypot(x-u,y-v)<34);
    if(idx<0){active=-1;refresh();return;}
    if(towers[idx]){active=active===idx?-1:idx;refresh();return;}
    const type=types[selected];if(coins<type.cost){g.status('阳光不足，消灭虫子可获得阳光');return;}
    coins-=type.cost;active=-1;towers[idx]={type:selected,level:1,spent:type.cost,wait:0};
    g.sound('pop');refresh();
  });
  function tick(dt){
    time+=dt;
    if(!running||done)return;
    if(left&&(spawn-=dt)<=0){
      const big=left===1&&wave%2===0,swift=!big&&left%4===0;
      const life=[0,39,69,108,160,235,310][wave]*(big?2.25:swift?.72:1);
      bugs.push({d:0,x:-18,y:60,slow:0,hp:life,max:life,big,swift,flash:0});
      spawn=1.32-wave*.075;left--;
    }
    for(const b of bugs){
      b.slow-=dt;b.flash-=dt;
      b.d+=dt*(42+wave*4)*(b.big?.77:b.swift?1.42:1)*(b.slow>0?.47:1);
      if(b.d>=end){b.hp=-1;life--;g.sound('bad');refresh();continue;}
      let k=1;while(cumulative[k]<b.d)k++;
      const f=(b.d-cumulative[k-1])/(cumulative[k]-cumulative[k-1]);
      b.x=path[k-1][0]*(1-f)+path[k][0]*f;b.y=path[k-1][1]*(1-f)+path[k][1]*f;
    }
    towers.forEach((plant,i)=>{
      if(!plant||(plant.wait-=dt)>0)return;
      const [x,y]=pads[i],type=types[plant.type],r=type.r+10*(plant.level-1);
      let target=null;
      for(const b of bugs)if(b.hp>0&&(!target||b.d>target.d)&&Math.hypot(b.x-x,b.y-y)<r)target=b;
      if(!target)return;
      const dmg=type.damage*(1+(plant.level-1)*.83);
      for(const b of bugs){
        if(b.hp<=0)continue;
        if(b!==target&&(plant.type!==2||Math.hypot(target.x-b.x,target.y-b.y)>65))continue;
        b.hp-=dmg;b.flash=.1;if(plant.type===1)b.slow=1.7;
      }
      rays.push({x,y,u:target.x,v:target.y,color:type.color,t:.16,burst:plant.type===2});
      plant.wait=type.delay;
    });
    for(let i=bugs.length-1;i>=0;i--){
      if(bugs[i].hp>0)continue;
      const b=bugs.splice(i,1)[0];
      if(b.d<end){
        coins+=b.big?23:7;pts+=wave*10;g.score(pts);g.sound(380+wave*60);refresh();
        for(let j=0;j<7;j++)petals.push({x:b.x,y:b.y,d:j*6.28/7,t:.34});
      }
    }
    for(const list of [rays,petals])for(let i=list.length-1;i>=0;i--)if((list[i].t-=dt)<0)list.splice(i,1);
    if(life<=0||(!left&&!bugs.length)){
      running=false;
      if(life<=0||wave===6){
        done=true;g.end(life>0,life>0?'花房保卫成功，剩余 '+life+' 颗心':'守到了第 '+wave+' 波');return;
      }
      coins+=32;g.sound('good');refresh();g.status('第 '+wave+' 波结束，奖励 32 阳光。准备下一波吧！');
    }
  }
  function dot(x,y,r,col,h=r){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill();
  }
  function pathLine(pts,col,w){
    c.lineCap=c.lineJoin='round';c.strokeStyle=col;c.lineWidth=w;c.beginPath();
    pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
  }
  function draw(){
    c.fillStyle='#6ccc8c';c.fillRect(0,0,400,400);
    for(let i=0;i<130;i++)dot(i*173%400,(i*i*13+72*i)%401,i%3+1,i%4?'#49b377':'#afe897');
    pathLine(path,'#2c946c',48);pathLine(path,'#efaf68',42);pathLine(path,'#ffdb8d',36);
    c.setLineDash([4,14]);pathLine(path,'#dba86c',3);c.setLineDash([]);
    pathLine([[18,52],[27,60],[18,68]],'#a9522f',4);
    for(const [x,y] of [[46,243],[123,31],[134,156],[292,357],[39,368],[202,246],[369,79],[252,178],[110,364],[372,319]]){
      for(let i=0;i<5;i++)dot(x+Math.cos(i*1.256)*4,y+Math.sin(i*1.256)*4,3,i%2?'#fff5cf':'#fff9dd');
      dot(x,y,2.8,'#ed9c3f');
    }
    if(active>=0){
      const plant=towers[active];
      dot(...pads[active],types[plant.type].r+10*(plant.level-1),'#ffffcc55');
    }
    pads.forEach(([x,y],i)=>{
      dot(x,y+5,24,'#258468');dot(x,y,24,i===active?'#fff699':'#e5f6bd');dot(x,y,20,'#48a478');
      const plant=towers[i];
      if(!plant){
        pathLine([[x-7,y],[x+7,y]],'#d6f3b6',4);pathLine([[x,y-7],[x,y+7]],'#d6f3b6',4);return;
      }
      const type=types[plant.type],u=y-4+Math.sin(time*4+i)*1.5;
      for(let j=0;j<8;j++)dot(x+13*Math.sin(j*.785),u+13*Math.cos(j*.785),9,type.color);
      dot(x,u,12,'#fff6c0');dot(x-5,u,1.9,'#50243a',3);dot(x+5,u,1.9,'#50243a',3);
      for(let j=0;j<plant.level;j++)dot(x+8*j-4*(plant.level-1),y+20,3.5,'#ffe267');
    });
    c.fillStyle='#fff7d8';c.fillRect(158,367,44,33);c.fillStyle='#276b66';c.fillRect(173,379,14,22);
    pathLine([[155,370],[180,351],[205,370]],'#db525d',9);
    for(const b of bugs){
      const {x,y}=b,r=b.big?17:b.swift?10:13;
      dot(x,y+7,r+1,'#83572666',r*.7);
      for(const side of [-1,1]){
        dot(x+side*r,y-3,r*.7,'#fffdecaa',6+3*Math.sin(time*26));
        dot(x+side*5,y-11,2.6,'#31304d');
      }
      dot(x,y,r,b.flash>0?'#fff5c8':b.slow>0?'#268acd':b.big?'#843478':b.swift?'#f15d4d':'#473562');
      for(const side of [-1,1])dot(x+side*4,y-1,2.2,'white',3);
      c.fillStyle='#313351';c.fillRect(x-r,y-r-8,2*r,4);
      c.fillStyle='#b6ff6d';c.fillRect(x-r,y-r-8,2*r*b.hp/b.max,4);
    }
    for(const b of rays){
      c.globalAlpha=b.t/.16;pathLine([[b.x,b.y],[b.u,b.v]],b.color,6);pathLine([[b.x,b.y],[b.u,b.v]],'#fff',2);
      if(b.burst)dot(b.u,b.v,65*(1-b.t/.16),'#ffda7766');
    }
    c.globalAlpha=1;
    for(const b of petals)dot(b.x+Math.sin(b.d)*(.34-b.t)*69,b.y+Math.cos(b.d)*(.34-b.t)*69,b.t*9,'#fff7ac');
  }
  function resize(){
    const px=Math.max(400,Math.min(1536,Math.round(canvas.getBoundingClientRect().width*(window.devicePixelRatio||1))));
    if(canvas.width!==px){canvas.width=canvas.height=px;c.setTransform(px/400,0,0,px/400,0,0);draw();}
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  refresh();resize();
  g.frame(dt=>{const steps=Math.max(1,Math.ceil(dt*speed/.025));for(let j=0;j<steps;j++)tick(dt*speed/steps);draw();});
  return ()=>observer.disconnect();
});
})();

