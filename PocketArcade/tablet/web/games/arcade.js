/* Local arcade. All physics and artwork use a 400-unit square. */
(() => {
'use strict';
const TAU = Math.PI*2, {sin,cos,abs,max,min,floor,hypot}=Math;
const clamp=(x,a,b)=>max(a,min(x,b)), rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[floor(Math.random()*a.length)];
const ink='#16203e', white='#fff', aqua='#61f6d2', yellow='#ffda58', coral='#ff6d79';
function box(c,x,y,w,h,color,r=0) {
  c.fillStyle=color;
  if (!r || w<=0 || h<=0) return c.fillRect(x,y,w,h);
  r=min(r,w/2,h/2);
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.fill();
}
function oval(c,x,y,w,h,color) {
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
}
const dot=(c,x,y,r,col)=>oval(c,x,y,r,r,col);
function line(c,x,y,x2,y2,color,width=2) {
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
}
function poly(c,col,...p) {
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fillStyle=col;c.fill();
}
function label(c,text,x,y,size,col=white,align='center') {
  c.fillStyle=col;c.font='bold '+size+'px "Segoe UI","Microsoft YaHei",sans-serif';
  c.textAlign=align;c.textBaseline='middle';c.fillText(text,x,y);
}
function tag(c,text,x=200,y=24,w=146) {
  box(c,x-w/2,y-14,w,28,'rgba(14,22,52,.82)',14);label(c,text,x,y+1,15);
}
function star(c,x,y,r,col=yellow) {
  const p=[];
  for(let i=0;i<10;i++) {const a=TAU*i/10,s=i%2?r*.53:r;p.push(x+sin(a)*s,y-cos(a)*s);}
  poly(c,col,...p);
}
function gem(c,x,y,r) {
  dot(c,x,y+1.5,r,'#c6752d');dot(c,x,y,r,yellow);dot(c,x,y,r*.72,'#f3a729');
  star(c,x,y,r*.69,'#fff3a1');
}
const skies=new WeakMap();
function sky(c,a,b) {
  let cached=skies.get(c);
  if(!cached||cached.a!==a||cached.b!==b){
    const grad=c.createLinearGradient(0,0,0,400);
    grad.addColorStop(0,a);grad.addColorStop(1,b);
    cached={a,b,grad};skies.set(c,cached);
  }
  box(c,0,0,400,400,cached.grad);
}
function cloud(c,x,y,w) {
  box(c,x-w/2,y,w,w*.16,'#ffffffbb',9);
  box(c,x-w*.38,y-w*.12,w*.45,w*.26,'#ffffffbb',8);
  box(c,x-w*.09,y-w*.25,w*.38,w*.39,'#ffffffbb',10);
}
function night(c,t=0) {
  sky(c,'#151632','#373275');
  for(let i=1;i<62;i++) {
    const s=i%5?1.6:3.1;
    box(c,i*137.1%400,(i*i*67+t*(i%4+1)*16)%400,s,s,i%3?'#e4e3ff8c':'#b59bd588');
  }
}
function landscape(c) {
  sky(c,'#75cdf8','#ffe6b5');dot(c,287,91,34,'#ffed9d');
  cloud(c,53,70,90);cloud(c,340,136,108);cloud(c,154,118,67);
  poly(c,'#72adbb',-15,204,62,130,151,231,257,144,342,213,411,184,410,410,-15,410);
  for(let i=-1;i<6;i++)oval(c,i*97,317+sin(i*4)*38,92,96,'#50aa85');
  for(let i=-1;i<7;i++)oval(c,i*80,382+sin(i)*25,105,90,'#74c767');
}
const keymap={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D',a:'L',d:'R',w:'U',s:'D',' ':'A',Enter:'A'};
const arrows={L:['向左',180],U:['向上',-90],D:['向下',90],R:['向右',0]};
function game(id,help,create) {
  window.register(id,help,g=>{
    const board=document.createElement('canvas'),bar=document.createElement('div');
    board.className='arc-board';
    board.setAttribute('aria-label',help);
    const c=board.getContext('2d',{alpha:false});
    g.root.appendChild(board);bar.className='arc-bar';
    const held=new Set(),buttons={},particles=[],keySources=new Map();
    let pointer=null,finished=false,lastStatus='',lastScore=-1,t=0,scene;
    let interactive=id==='stack',lastDraw=0;
    function resize(){
      // Always use real layout pixels, including desktop scale and orientation changes.
      const width=board.getBoundingClientRect?.().width||400;
      const px=clamp(Math.round(width*(window.devicePixelRatio||1)),400,1440);
      if(board.width===px&&board.height===px)return;
      board.width=board.height=px;
      skies.delete(c);
      c.setTransform(px/400,0,0,px/400,0,0);
      if(scene)scene.draw(t);
    }
    resize();
    const observer=window.ResizeObserver?new ResizeObserver(resize):null;
    observer?.observe(board);
    g.on(window,'resize',resize);
    function key(source,k) {
      if(finished)return;
      const prev=keySources.get(source);
      if(prev) {
        keySources.delete(source);
        if(!Array.from(keySources.values()).includes(prev)) {
          held.delete(prev);if(buttons[prev])buttons[prev].classList.remove('arc-pressed');
          if(scene.release)scene.release(prev);
        }
      }
      if(!k || finished || buttons[k]?.disabled)return;
      interactive=true;keySources.set(source,k);held.add(k);
      if(buttons[k])buttons[k].classList.add('arc-pressed');
      if(scene.key)scene.key(k);
    }
    function stick() {
      const track=document.createElement('div');
      track.className='arc-stick';track.tabIndex=0;
      track.setAttribute('role','group');track.setAttribute('aria-label','方向滑杆，拖动转向或按方向键');
      track.innerHTML=['U','R','D','L'].map((d,i)=>'<i style="transform:rotate('+i*90+'deg)"></i>').join('')+'<b></b>';
      const knob=track.lastElementChild;
      g.root.appendChild(track);
      let active=null,prev='';
      function slide(e){
        if(e.pointerId!==active||finished)return;
        const b=track.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
        const d=hypot(x,y),radius=b.width*.29,f=min(1,radius/max(.01,d));
        knob.style.transform='translate('+x*f+'px,'+y*f+'px)';
        if(d<b.width*.115){prev=track.dataset.to='';return;}
        // Keep the previous axis near the diagonals to avoid accidental double turns.
        const lateral=abs(x)>abs(y)*(prev==='L'||prev==='R'?.82:prev?1.22:1);
        const k=lateral?(x<0?'L':'R'):(y<0?'U':'D');
        if(k!==prev){prev=track.dataset.to=k;key('stick',k);key('stick');}
      }
      function releaseStick(e){
        if(active===null||(e.type!=='blur'&&e.pointerId!==active))return;
        active=null;prev=track.dataset.to='';knob.style.transform='';
      }
      g.on(track,'pointerdown',e=>{
        if(e.button!==0||active!==null||finished)return;
        e.preventDefault();active=e.pointerId;track.setPointerCapture(active);slide(e);
      });
      g.on(track,'pointermove',slide);
      for(const type of ['pointerup','pointercancel','lostpointercapture'])g.on(track,type,releaseStick);
      g.on(window,'blur',releaseStick);
    }
    function pad(...keys) {
      g.root.appendChild(bar);
      for(let item of keys) {
        const [k,title]=Array.isArray(item)?item:[item,''];
        const b=buttons[k]=document.createElement('button');b.type='button';
        b.className='arc-key'+(k==='A'?' arc-main':'');bar.appendChild(b);
        if(!title && arrows[k]) {
          b.setAttribute('aria-label',arrows[k][0]);
          b.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transform:rotate('+arrows[k][1]+'deg)"><path d="M4 12h15M12 5l7 7-7 7"/></svg>';
        }else b.textContent=title;
        g.on(b,'pointerdown',e=>{
          if(e.button!==0)return;
          e.preventDefault();b.setPointerCapture(e.pointerId);key(e.pointerId,k);
        });
        for(const ev of ['pointerup','pointercancel','lostpointercapture'])g.on(b,ev,e=>{
          if(ev==='pointercancel')scene.cancel?.();
          key(e.pointerId);
        });
        g.on(b,'click',e=>{if(e.detail===0){key('access',k);key('access');}});
      }
    }
    function point(ev) {
      const b=board.getBoundingClientRect();
      return [400*(ev.clientX-b.left)/b.width,400*(ev.clientY-b.top)/b.height];
    }
    g.on(board,'pointerdown',ev=>{
      if(finished || ev.button!==0 || pointer!==null)return;
      interactive=true;ev.preventDefault();pointer=ev.pointerId;board.setPointerCapture(pointer);
      if(scene.down)scene.down(...point(ev));
    });
    g.on(board,'pointermove',ev=>{if(!finished&&ev.pointerId===pointer&&scene.move)scene.move(...point(ev));});
    function release(ev){
      if(pointer!==ev.pointerId)return;
      pointer=null;
      if(finished)return;
      if(ev.type==='pointerup')scene.up?.(...point(ev));
      else scene.cancel?.();
    }
    g.on(board,'pointerup',release);g.on(board,'pointercancel',release);g.on(board,'lostpointercapture',release);
    const translate=e=>keymap[e.key]||keymap[e.key.toLowerCase()]||e.key;
    g.on(window,'keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
      const k=translate(e);
      if(buttons[k] || (scene.keys&&scene.keys.includes(k))) {
        e.preventDefault();if(!e.repeat)key(e.code||e.key,k);
      }
    });
    g.on(window,'keyup',e=>key(e.code||e.key));
    function resetControls(){
      scene.cancel?.();
      for(const src of keySources.keys())key(src);
      pointer=null;
    }
    g.on(window,'blur',resetControls);
    g.on(document,'visibilitychange',resetControls);
    const env={
      c,pad,held,stick,
      action:(text,disabled=false)=>{
        const b=buttons.A;
        if(b.textContent!==text)b.textContent=text;
        if(b.disabled!==disabled)b.disabled=disabled;
      },
      axis:()=>Number(held.has('R'))-Number(held.has('L')),
      status:s=>{if(s!==lastStatus){lastStatus=s;g.status(s);}},
      score:n=>{n=max(0,floor(n));if(n!==lastScore){lastScore=n;g.score(n);}},
      sound:s=>g.sound(s),
      end:(win,detail)=>{
        if(finished)return;
        if(win){
          env.burst(68,110,yellow,20);env.burst(332,110,aqua,20);env.burst(200,62,coral,20);
        }
        finished=true;g.after(()=>g.end(win,detail),480);
      },
      burst:(x,y,col=yellow,n=11)=>{
        for(let i=0;i<n&&particles.length<144;i++){
          const a=rnd(0,TAU),v=rnd(32,148);
          particles.push({x,y,vx:v*cos(a),vy:v*sin(a),s:rnd(2.5,5.5),ttl:rnd(.16,.43),col});
        }
      }
    };
    scene=create(env);
    scene.draw(0);
    g.frame(dt=>{
      dt=min(scene.physics ? .09 : .05,dt);
      if(finished&&!particles.length)return;
      const steps=scene.physics?max(1,Math.ceil(dt*scene.physics)):1;
      for(let i=0;i<steps;i++){
        t+=dt/steps;
        if(!finished)scene.tick(dt/steps,t);
      }
      // Keep the attract screen light without throttling the simulation or
      // dropping the first animation frame after a tap.
      if(!interactive&&!finished&&!particles.length&&t-lastDraw<1/24)return;
      lastDraw=t;
      scene.draw(t);
      for(let i=particles.length-1;i>=0;i--) {
        const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=190*dt;p.ttl-=dt;
        if(p.ttl<0){particles.splice(i,1);continue;}
        c.globalAlpha=min(1,p.ttl*6);box(c,p.x,p.y,p.s,p.s,p.col);
      }
      c.globalAlpha=1;
    });
    return ()=>observer?.disconnect();
  });
}

window.ArcadeKit=Object.freeze({TAU,clamp,rnd,pick,ink,white,aqua,yellow,coral,box,oval,dot,line,
  poly,label,tag,star,gem,sky,cloud,night,landscape,game});

game('snake','拖动方向滑杆转向，松手回中并沿原方向前进。也可在棋盘滑动或按方向键。吃果子长大，每 5 颗出现限时金果。别碰墙和自己，收集 40 颗过关。',h=>{
  const {c}=h,dirs={L:-1,R:1,U:-20,D:20},turns=[];
  const body=[209,208,207,206],X=n=>n%20*20+10,Y=n=>floor(n/20)*20+10;
  let dir=1,fruit=213,bonus=0,eaten=0,points=0,running=false,wait=0,startX,startY,swiped=false,previous=[];
  h.stick();h.status('拖动滑杆出发，松手保持方向');
  function turn(k) {
    const d=dirs[k],prev=turns[turns.length-1]||dir;
    if(!d||d===-prev)return;
    running=true;
    if(turns.length<2&&prev!==d)turns.push(d);
  }
  function spawn(){
    do{fruit=floor(Math.random()*400);}while(body.includes(fruit));
  }
  return {
    keys:['L','R','U','D'],key:turn,
    down(x,y){startX=x;startY=y;swiped=false;},
    move(x,y){
      const u=x-startX,v=y-startY;
      if(max(abs(u),abs(v))>14){swiped=true;turn(abs(u)>abs(v)?(u<0?'L':'R'):(v<0?'U':'D'));startX=x;startY=y;}
    },
    up(x,y){
      if(swiped)return;
      const dx=x-X(body[0]),dy=y-Y(body[0]);
      turn(abs(dx)>=abs(dy)?(dx<0?'L':'R'):(dy<0?'U':'D'));
    },
    tick(dt){
      if(!running)return;
      if(bonus>0&&(bonus-=dt)<=0)spawn();
      h.status('果子 '+eaten+' / 40'+(bonus>0?'  ·  金果 '+Math.ceil(bonus)+' 秒':'  ·  速度 '+(floor(eaten/5)+1)+' 级'));
      wait+=dt;const speed=max(.084,.192-eaten*.0036);
      if(wait<speed)return;
      wait-=speed;dir=turns.shift()||dir;
      const from=body[0],n=from+dir;
      if(n<0||n>=400||abs(X(n)-X(from))>20||body.slice(0,-1).includes(n)){
        h.burst(X(from),Y(from),coral);return h.end(false,'吃到 '+eaten+' 颗果子');
      }
      previous=body.slice();body.unshift(n);
      if(n===fruit){
        points+=bonus>0?30:10;eaten++;h.score(points);h.sound('pop');h.burst(X(n),Y(n));
        if(eaten===40)return h.end(true,'果园丰收！收集了全部 40 颗果子');
        bonus=eaten%5===4?4:0;spawn();
      }else body.pop();
    },
    draw(t){
      box(c,0,0,400,400,'#193452');
      for(let i=0;i<400;i++)if((i+floor(i/20))%2)box(c,i%20*20,floor(i/20)*20,20,20,'#203c5a');
      const x=X(fruit),y=Y(fruit)+sin(t*6);
      dot(c,x,y,13+1.5*sin(t*6),bonus>0?'#ffdf6838':'#ff75832b');
      dot(c,x,y,9,bonus>0?yellow:coral);dot(c,x-3,y-3,2,'#ffffffbd');
      poly(c,'#88e676',x,y-7,x+2,y-12,x+7,y-12,x+5,y-8);
      const k=min(1,wait/.065);
      const at=(fn,i)=>fn(previous[i]??body[i])*(1-k)+fn(body[i])*k;
      for(let i=body.length-1;i>=0;i--) {
        const px=at(X,i),py=at(Y,i);
        if(i>0)line(c,px,py,at(X,i-1),at(Y,i-1),'#41ceae',14);
        box(c,px-9,py-9,18,18,i===0?'#bbf995':i%2?'#57dfb2':'#67eeba',6);
        if(i>0)box(c,px-5,py-6,9,3,'#ffffff47',2);
      }
      c.save();c.translate(at(X,0),at(Y,0));c.rotate(dir===20?TAU/4:dir===-20?-TAU/4:dir===-1?TAU/2:0);
      for(const i of [-4,4]){dot(c,3,i,3,white);dot(c,4,i,1.7,ink);}c.restore();
      if(!running)tag(c,'拖动滑杆，吃掉果子',200,302,190);
    }
  };
});

game('bricks','拖动挡板或用左右键，点击发球或按空格。球越靠边反弹，角度越大。接住掉落的加宽道具，3 条命挑战 3 关。',h=>{
  const {c}=h,colors=['#fa697e','#ff9c64','#f8cf56','#57d3b2','#5eb5fa','#b694f7'];
  let level=1,lives=3,score=0,blocks=[],drops=[],wide=0,px=200,x=200,y=338,vx=0,vy=0,active=false;
  h.pad('L',['A','发球'],'R');
  function build(){
    blocks=[];drops=[];wide=0;
    for(let i=0;i<7;i++)for(let j=0;j<level+3;j++){
      if(level===2 && (i+j)%5===0)continue;
      blocks.push({x:13+i*54,y:49+j*25,col:colors[j],hp:level===3&&!(i%2)&&j<2?2:1});
    }
  }
  build();h.status('点击发球，拖动挡板');
  function serve(){
    if(active)return;
    active=true;h.action('接球中',true);vx=pick([-114,114]);vy=-214-level*24;h.sound('tap');
  }
  function slide(u) {
    const lim=wide>0?62:43;px=clamp(u,lim,400-lim);if(!active)x=px;
  }
  return {
    key(k){if(k==='A')serve();},down(u){slide(u);serve();},move:slide,
    tick(dt){
      wide=max(0,wide-dt);
      slide(px+h.axis()*372*dt);const w=wide>0?62:43;
      h.status('第 '+level+' / 3 关  ·  '+(active?'剩余 '+blocks.length+' 块':'点击发球'));
      for(let i=drops.length-1;i>=0;i--){
        const d=drops[i];d.y+=dt*145;
        if(d.y>=344&&d.y<370&&abs(d.x-px)<w+9){
          wide=10;h.sound('good');h.burst(d.x,d.y,aqua);drops.splice(i,1);
        }else if(d.y>414)drops.splice(i,1);
      }
      if(!active)return;
      // A ball travels at most four pixels per collision check, even at a slow frame rate.
      const count=Math.ceil(dt*400/4);
      for(let j=0;j<count;j++){
        const prevY=y;
        x+=vx*dt/count;y+=vy*dt/count;
        if(x<7||x>393){vx=-vx;x=clamp(x,7,393);}
        if(y<7){vy=abs(vy);y=7;}
        if(y>=343&&prevY<=343&&vy>0&&abs(x-px)<w+6){
          const ang=clamp((x-px)/w,-1,1)*1.13,s=min(375,hypot(vx,vy)+4);
          vx=s*sin(ang);vy=-s*cos(ang);y=342.95;h.sound('tap');
        }
        if(y>407){
          active=false;h.action('发球');y=338;x=px;h.burst(px,357,coral);h.sound('bad');
          if(!--lives)return h.end(false,'打到了第 '+level+' 关');
          return;
        }
        for(let i=blocks.length-1;i>=0;i--){
          const b=blocks[i];if(x<b.x-7||x>b.x+57||y<b.y-7||y>b.y+27)continue;
          const dx=x-clamp(x,b.x,b.x+50),dy=y-clamp(y,b.y,b.y+20);
          if(dx*dx+dy*dy>49||dx*vx+dy*vy>=0)continue;
          if(abs(dx)>abs(dy)){vx=-vx;x=b.x+(dx<0?-7:57);}
          else {vy=-vy;y=b.y+(dy<0?-7:27);}
          h.burst(x,y,b.col,8);h.sound('pop');score+=10;h.score(score);
          if(--b.hp===0){
            blocks.splice(i,1);
            if(Math.random()<.105)drops.push({x:b.x+25,y:b.y+10});
          }
          if(blocks.length===0){
            if(level===3)return h.end(true,'三关全清！还剩 '+lives+' 条命');
            level++;build();active=false;h.action('发球');px=x=200;y=338;h.sound('good');return;
          }
          break;
        }
      }
    },
    draw(t){
      night(c);
      for(let i=0;i<3;i++)dot(c,25+i*20,23,6,i<lives?coral:'#484474');
      for(const b of blocks){
        box(c,b.x,b.y,50,20,b.col,5);box(c,b.x+3,b.y+2,44,4,'#fff5',2);
        if(b.hp>1)box(c,b.x+20,b.y+8,10,7,'#742d47',2);
      }
      for(const d of drops){dot(c,d.x,d.y,11,aqua);label(c,'↔',d.x,d.y,18,ink);}
      if(!active){
        for(let i=1;i<8;i++)dot(c,px,338-(i*12+t*22%12),2,'#fff7');
        tag(c,'点击发球',200,218,106);
      }
      const w=wide>0?62:43;
      for(let i=4;i>=1;i--)if(active)dot(c,x-i*vx*.016,y-i*vy*.016,7-i,'#e1fff982');
      dot(c,x,y,7,white);box(c,px-w,350,w*2,14,aqua,7);box(c,px-w+5,352,w*2-10,4,'#eaffff',2);
      if(wide>0)box(c,px-w,373,2*w*wide/10,3,aqua,1);
    }
  };
});

game('orbit','点击画面或按空格在两条轨道间跳跃。提前换轨，收集 20 枚星币，避开红色尖刺。',h=>{
  const {c}=h;
  let a=-TAU/4,r=90,to=90,next=a+1.9,items=[],n=0,running=false,chain=0,score=0;
  h.pad(['A','跳跃换轨']);h.status('点击起飞，再点换轨');
  function fill(){
    while(next<a+TAU-.15){
      const lane=pick([90,163]);
      items.push({a:next,lane,trap:Math.random()<.73});
      next+=rnd(1.28,1.82);
    }
  }
  fill();
  function jump(){
    if(!running)running=true;
    else to=to===90?163:90;
    h.sound('tap');
  }
  const xy=(angle,radius)=>[200+cos(angle)*radius,200+sin(angle)*radius];
  return {
    down:jump,key:jump,
    tick(dt){
      if(!running)return;
      a+=dt*(1.38+min(1.29,n*.065));
      r+=clamp(to-r,-540*dt,540*dt);
      fill();
      for(let i=items.length-1;i>=0;i--){
        const p=items[i],d=p.a-a;
        const dist=rad=>hypot(rad-r,2*Math.sqrt(rad*r)*sin(d/2));
        // Do not collide with a newly generated token nearly a full turn ahead.
        if(d>.35)continue;
        if(!p.got&&dist(p.lane)<21){
          p.got=true;n++;score+=10+min(5,chain++)*2;h.score(score);h.burst(...xy(p.a,p.lane));h.sound('pop');
          if(n===20)return h.end(true,'20 枚星币收入囊中');
        }
        if(p.trap&&dist(253-p.lane)<19){
          h.burst(...xy(a,r),coral,22);return h.end(false,'收集了 '+n+' 枚星币');
        }
        if(d<-.27){if(!p.got)chain=0;items.splice(i,1);}
      }
      h.status('星币 '+n+' / 20  ·  连击 '+chain);
    },
    draw(t){
      night(c,t*.18);
      for(const radius of [90,163]){
        c.beginPath();c.arc(200,200,radius,0,TAU);c.strokeStyle='#8c91d169';c.lineWidth=4;c.stroke();
        for(let i=0;i<36;i++)dot(c,...xy(TAU*i/36,radius),1.65,'#bfceff');
      }
      dot(c,200,200,57,'#7069bd');dot(c,194,194,51,'#9286e0');
      dot(c,224,174,10,'#796bbc');dot(c,172,217,13,'#796bbc');dot(c,186,161,6,'#796bbc');
      label(c,n+'/20',200,201,25);
      for(const p of items){
        if(!p.got)gem(c,...xy(p.a,p.lane),10);
        if(p.trap){
          c.save();c.translate(...xy(p.a,253-p.lane));c.rotate(t*1.4);
          star(c,0,0,17,coral);dot(c,0,0,9,'#e3445b');dot(c,-2,-2,3,'#ffd0cd');c.restore();
        }
      }
      for(let i=1;i<=7;i++)dot(c,...xy(a-i*.055,r),9-i,'#71ead89e');
      dot(c,...xy(a,r),11,aqua);dot(c,...xy(a,r),6,white);
      if(!running)tag(c,'点击起飞',200,232,102);
    }
  };
});

function roadCar(c,x,y,s,col,hero=false) {
  c.save();c.translate(x,y);c.scale(s,s);
  oval(c,0,-1,39,6,'#11163077');
  for(const i of [-31,17])box(c,i,-14,14,16,ink,3);
  poly(c,col,-34,-25,-25,-27,-18,-40,18,-40,25,-27,34,-25,34,-6,-34,-6);
  poly(c,'#203355',-21,-27,-15,-37,15,-37,21,-27);
  poly(c,'#6889ad',-15,-37,6,-37,-4,-27,-21,-27);
  box(c,-34,-24,68,4,'#ffffff6e');
  box(c,-36,-9,72,6,'#253050',2);
  box(c,-29,-18,17,7,'#bf2142',2);box(c,12,-18,17,7,'#bf2142',2);
  box(c,-28,-17,10,4,'#ffaca6');box(c,18,-17,10,4,'#ffaca6');
  box(c,-8,-15,16,7,'#f4f5ef',1);
  if(hero){
    box(c,-30,-30,60,4,ink,1);box(c,-25,-26,4,5,ink);box(c,21,-26,4,5,ink);
    for(const i of [-21,21]){box(c,i-4,-6,8,6,'#202641',2);box(c,i-2,-5,4,5,aqua);}
  }
  c.restore();
}
game('race','点左半边或右半边换车道，也可以按左右键。点护盾或按空格可穿过车辆 2 秒，每收集 4 枚星币补充一次。跑完 2 公里过关。',h=>{
  const {c}=h,traffic=[];
  let running=false,lane=0,aim=0,metres=0,coins=0,speed=.39,spawn=.1,alive=true,shield=0,charges=1;
  h.pad('L',['A','加油出发'],'R');h.status('点左右两侧换道');
  const project=z=>{
    const s=.12+.88*z*z;
    return [200+sin(metres*.013+z*1.9)*74*(1-z),112+s*226,s];
  };
  function turn(k) {
    if(!alive)return;
    if(k==='A' && running && charges && shield<=0){
      shield=2;charges--;h.sound('good');
    }
    running=true;
    if(k==='A')return;
    aim=clamp(aim+(k==='L'?-1:1),-1,1);
    h.sound('tap');
  }
  function row() {
    const safe=pick([-1,0,1]),twins=metres>360&&Math.random()<.52;
    const block=pick([-1,0,1].filter(v=>v!==safe));
    for(let pos=-1;pos<=1;pos++) {
      if(!twins&&pos!==safe&&pos!==block)continue;
      traffic.push({pos,z:0,coin:pos===safe,color:pick([coral,'#bb8af5','#e3e9f5','#73bdff'])});
    }
    spawn=1.28-.37*min(1,metres/1850);
  }
  return {
    key:turn,down(x){turn(x<200?'L':'R');},
    tick(dt){
      if(!running)return;
      shield-=dt;
      h.action(shield>0?'保护中':'护盾 ×'+charges,shield>0||charges===0);
      lane+=clamp(aim-lane,-dt*5.6,dt*5.6);
      speed=.39+metres*.000154;
      metres+=dt*speed*102;
      if((spawn-=dt)<=0)row();
      for(let i=traffic.length-1;i>=0;i--){
        const a=traffic[i];a.z+=dt*speed;
        // Register the coin as the row clears the rear bumper, so immediate
        // steering toward the next pickup doesn't clip the passed traffic.
        const near=a.coin?a.z>=1.045&&a.z<=1.095:a.z>=.95&&a.z<=1.048;
        if(near&&abs(lane-a.pos)<(a.coin?.34:.66)){
          if(a.coin){coins++;if(coins%4===0)charges++;h.burst(200+a.pos*94,314);h.sound('pop');traffic.splice(i,1);}
          else if(shield>0){h.burst(200+lane*94,314,aqua);traffic.splice(i,1);}
          else {alive=false;h.burst(200+lane*94,315,coral,30);return h.end(false,'行驶 '+floor(metres)+' 米，收集 '+coins+' 枚星币');}
        }else if(a.z>1.21)traffic.splice(i,1);
      }
      h.score(min(2000,metres)+coins*60);
      h.status('里程 '+min(2000,floor(metres))+' / 2000 米  ·  星币 '+coins);
      if(metres>=2000)return h.end(true,'抵达终点！额外收集 '+coins+' 枚星币');
    },
    draw(t){
      sky(c,'#7bcdf8','#f3ffd5');cloud(c,84,38,90);cloud(c,311,59,130);
      dot(c,256,69,23,'#ffe387');
      for(let i=-1;i<=5;i++){
        const x=100*i-metres*.08%100;
        poly(c,'#6395b4',x-90,143,x,62+(i%2)*21,x+89,143);
      }
      for(let i=-1;i<=7;i++)oval(c,i*72,147+sin(i*2)*13,72,39,'#459974');
      box(c,0,138,400,262,'#7ecd72');
      const strip=(a,b,x,r,col)=>{
        poly(c,col,a[0]+(x-r)*a[2],a[1],a[0]+(x+r)*a[2],a[1],
             b[0]+(x+r)*b[2],b[1]+.5,b[0]+(x-r)*b[2],b[1]+.5);
      };
      for(let i=0;i<60;i++) {
        const a=project(i/50),b=project((i+1)/50),stripe=floor(i/4-metres*.166)%2===0;
        if(stripe)box(c,0,a[1],400,b[1]-a[1]+.5,'#69c672');
        strip(a,b,0,150,stripe?white:coral);strip(a,b,0,141,'#53556b');
        if(stripe)for(const j of [-47,47])strip(a,b,j,2.4,'#f7f1e7');
      }
      for(let i=0;i<6;i++)for(const side of [-1,1]){
        const [x,y,s]=project(i*.2+metres/102%.2),u=x+side*204*s;
        box(c,u-5*s,y-45*s,10*s,45*s,'#886751');
        poly(c,'#388566',u-29*s,y-23*s,u+29*s,y-23*s,u,y-99*s);
        poly(c,'#4daa78',u-23*s,y-53*s,u+23*s,y-53*s,u,y-111*s);
      }
      for(let i=traffic.length-1;i>=0;i--){
        const a=traffic[i],[x,y,s]=project(a.z),u=x+a.pos*94*s;
        if(a.coin)gem(c,u,y-18*s,s*16);else roadCar(c,u,y,s,a.color);
      }
      roadCar(c,200+lane*94,338+sin(t*20),1,'#56f5d1',true);
      if(shield>0){
        const sx=200+lane*94;
        dot(c,sx,318,46,'#a6fff840');c.strokeStyle=aqua;c.lineWidth=3;c.beginPath();c.arc(sx,318,46,-TAU/4,TAU*(shield/2-.25));c.stroke();
      }
      tag(c,(running?floor(speed*367):0)+' 公里/时',72,25,122);
      if(!running)tag(c,'左右换道，收集星币',200,211,196);
    }
  };
});

function spaceship(c,x,y,enemy,color) {
  c.save();c.translate(x,y);
  if(enemy){
    box(c,-13,-10,26,20,color,6);box(c,-17,-5,34,10,color,4);
    box(c,-12,-5,24,10,'#462963',5);
    for(let side of [-1,1]){
      dot(c,side*6,0,3,yellow);box(c,side*12-2,5,4,9,color,1);
      box(c,side*9-2,-14,4,6,color,1);
    }
  }else {
    poly(c,'#69b0ff',-24,16,-22,4,-9,-5,-6,-1,6,-1,9,-5,22,4,24,16,0,10);
    poly(c,'#f1f2ff',-11,13,-8,-3,-2,-21,2,-21,8,-3,11,13);
    box(c,-4,-9,8,15,'#3384ed',4);box(c,-3,-8,6,6,aqua,3);
    for(let i of [-18,18])box(c,i-2,2,4,8,'#ffe898',1);
    box(c,-6,12,12,4,'#665db3',1);
  }
  c.restore();
}
game('stars','拖动飞船或按左右键移动，武器自动开火。拾取青色能量升级火力。点脉冲或按空格可清除敌方子弹并获得短暂护盾。击退 45 架敌机获胜。',h=>{
  const {c}=h,enemies=[],shots=[],drops=[];
  let x=200,aim=200,running=false,hearts=3,shield=0,boost=0,spawn=.2,fire=0,kills=0,combo=0,points=0,pulse=0;
  h.pad('L',['A','起飞'],'R');h.status('点击起飞，左右移动');
  function move(u){aim=clamp(u,22,378);running=true;}
  function hit(){
    if(shield>0)return;
    hearts--;shield=1.45;combo=0;h.burst(x,350,coral,18);h.sound('bad');
  }
  return {
    down:move,move,key(k){
      if(running&&k==='A'&&pulse<=0){
        pulse=9;shield=2;h.sound('good');
        for(let i=shots.length-1;i>=0;i--){
          const b=shots[i];if(b.v<0)continue;
          h.burst(b.x,b.y,aqua,5);shots.splice(i,1);
        }
      }
      running=true;
    },
    tick(dt,t){
      if(!running)return;
      shield-=dt;boost-=dt;pulse-=dt;
      h.action(pulse>0?'冷却 '+Math.ceil(pulse)+' 秒':'脉冲',pulse>0);
      aim=clamp(aim+h.axis()*332*dt,22,378);x+=clamp(aim-x,-dt*660,dt*660);
      if((spawn-=dt)<=0){
        const strong=Math.random()<min(.34,kills/60);
        const centre=rnd(50,350);
        enemies.push({centre,x:centre,y:-10,v:rnd(43,63)+kills*.76,offset:rnd(0,TAU),hp:strong?3:1,fire:rnd(1,3),strong});
        spawn=max(.36,.8-kills*.011);
      }
      if((fire-=dt)<=0){
        fire=boost>0?.118:.18;
        if(boost>0){
          for(let i of [-1,1])shots.push({x:x+11*i,y:342,v:-455});
        }else shots.push({x,y:334,v:-455});
      }
      for(let i=enemies.length-1;i>=0;i--){
        const e=enemies[i];e.y+=e.v*dt;e.x=e.centre+sin(t*2+e.offset)*29;
        if(e.y>410){enemies.splice(i,1);continue;}
        if(abs(e.x-x)<29&&abs(e.y-350)<25){enemies.splice(i,1);hit();continue;}
        if((e.fire-=dt)<=0&&e.y<252){
          shots.push({x:e.x,y:e.y+8,v:177+kills});e.fire=1.76;
        }
      }
      for(let i=shots.length-1;i>=0;i--){
        const b=shots[i];b.y+=dt*b.v;
        if(b.y<-10||b.y>412){shots.splice(i,1);continue;}
        if(b.v>0){
          if(abs(b.x-x)<14&&abs(b.y-350)<17){hit();shots.splice(i,1);}
          continue;
        }
        for(let j=enemies.length-1;j>=0;j--){
          const e=enemies[j];if(abs(b.x-e.x)>18||abs(b.y-e.y)>19)continue;
          shots.splice(i,1);
          if(--e.hp===0){
            enemies.splice(j,1);kills++;combo++;points+=(e.strong?35:15)+min(10,combo);h.score(points);
            h.burst(e.x,e.y,e.strong?coral:yellow,14);h.sound('pop');
            if(kills%6===0)drops.push({x:e.x,y:e.y});
          }else h.burst(e.x,e.y,coral,4);
          break;
        }
      }
      for(let i=drops.length-1;i>=0;i--){
        const p=drops[i];p.y+=dt*110;
        if(abs(x-p.x)<27&&abs(p.y-350)<21){
          boost=6;h.sound('good');h.burst(p.x,p.y,aqua);drops.splice(i,1);
        }else if(p.y>412)drops.splice(i,1);
      }
      h.status('击落 '+kills+' / 45  ·  护甲 '+max(0,hearts)+(boost>0?'  ·  双炮 '+Math.ceil(boost)+' 秒':''));
      if(!hearts)return h.end(false,'击落了 '+kills+' 架敌机');
      if(kills>=45)return h.end(true,'星域安全！击落了 '+kills+' 架敌机');
    },
    draw(t){
      night(c,t);
      dot(c,335,86,56,'#353467');dot(c,342,80,49,'#413873');
      oval(c,323,63,13,9,'#37346c');dot(c,340,82,6,'#39346b');
      for(const e of enemies)spaceship(c,e.x,e.y,true,e.strong?'#ef739a':'#ffbc59');
      for(const b of shots)box(c,b.x-2.5,b.y-6,5,13,b.v>0?coral:aqua,3);
      for(const d of drops){dot(c,d.x,d.y,12,aqua);label(c,'+',d.x,d.y,22,ink);}
      if(pulse>8.6){
        c.beginPath();c.arc(x,350,(9-pulse)*1350,0,TAU);c.strokeStyle='#8ff6fe88';c.lineWidth=6;c.stroke();
      }
      if(shield>0){dot(c,x,350,30,'#8ff6fe45');c.globalAlpha=.64+.3*sin(t*27);}
      poly(c,'#7b99ff',x-6,364,x,388+sin(t*28)*6,x+6,364);
      poly(c,aqua,x-4,364,x,381+sin(t*28)*4,x+4,364);
      spaceship(c,x,350,false);c.globalAlpha=1;
      for(let i=0;i<3;i++)box(c,17+20*i,17,16,6,i<hearts?aqua:'#4f527e',3);
      if(!running) {
        for(let i=0;i<5;i++)spaceship(c,72+64*i,110+abs(i-2)*18,true,i%2?coral:yellow);
        tag(c,'点击起飞 · 自动射击',200,222,186);
      }
    }
  };
});

game('stack','点击画面或按空格放下方块。伸出的部分会掉落，连续精准对齐 3 次可以补宽。盖到第 24 层获胜。',h=>{
  const {c}=h,layers=[{x:-60,z:-60,w:120,d:120,index:0}],chips=[];
  let current,axis,dim,pos,dir=1,perfect=0,score=0,cam=0,lock=0,memo='',show=0;
  h.pad(['A','落下方块']);h.status('瞄准边缘，点击落下');
  const project=(x,z,n)=>[200+x-z,248+(x+z)*.45-(n-cam)*16];
  function prism(p,drop=0) {
    const {x,z,w,d,index:n}=p,hue=(202+n*14)%360;
    const [a,b]=project(x,z,n),[u,v]=project(x+w,z,n),[k,l]=project(x+w,z+d,n),[e,f]=project(x,z+d,n);
    const color=light=>'hsl('+hue+', 79%, '+light+'%)';
    c.save();c.translate(0,drop);
    poly(c,color(45),u,v,k,l,k,l+16.5,u,v+16.5);
    poly(c,color(57),k,l,e,f,e,f+16.5,k,l+16.5);
    poly(c,color(72),a,b,u,v,k,l,e,f);
    line(c,e,f,k,l,'#ffffff77',1.5);line(c,k,l,u,v,'#ffffff55',1.5);
    c.restore();
  }
  function add() {
    const n=layers.length;
    axis=n%2?'x':'z';dim=n%2?'w':'d';dir=pick([-1,1]);
    pos=-dir*136;
    current={...layers[n-1],index:n};current[axis]+=pos;
  }
  add();
  function place(){
    if(lock>0||!current)return;
    const top=layers[layers.length-1],n=layers.length;
    lock=.13;show=.72;
    if(abs(pos)<5.5){
      perfect++;score+=15+min(5,perfect)*5;current[axis]=top[axis];
      if(perfect%3===0) {
        const width=min(120,current[dim]+18);current[axis]-=(width-current[dim])/2;current[dim]=width;
        memo='连击补宽！';
      }else memo='完美 × '+perfect;
      h.burst(...project(current.x+current.w,current.z+current.d,n));h.sound('good');
    }else if(abs(pos)>=top[dim]){
      chips.push({...current,drop:0});current=null;
      return h.end(false,'共搭成 '+(n-1)+' 层');
    }else {
      const cut={...current,drop:0};
      cut[dim]=abs(pos);
      if(pos>0)cut[axis]=top[axis]+top[dim];
      chips.push(cut);current[axis]=max(top[axis],current[axis]);current[dim]-=abs(pos);
      score+=10;perfect=0;memo='第 '+n+' 层';h.sound('tap');
    }
    layers.push(current);h.score(score);h.status('高度 '+n+' / 24 层  ·  精准连击 '+perfect);
    if(n===24){current=null;return h.end(true,'成功搭建 24 层云端高塔');}
    add();
  }
  return {
    key:place,down:place,
    tick(dt) {
      lock-=dt;show-=dt;
      pos+=dir*(107+layers.length*5)*dt;
      if(abs(pos)>=136){pos=clamp(pos,-136,136);dir=-dir;}
      current[axis]=layers[layers.length-1][axis]+pos;
      cam+=min(1,dt*13)*(max(0,layers.length-6)-cam);
      for(let i=chips.length-1;i>=0;i--){
        const piece=chips[i];piece.drop+=dt*(218+piece.drop*4);if(piece.drop>330)chips.splice(i,1);
      }
    },
    draw(t){
      sky(c,'#5f85d9','#ffc6c5');dot(c,308,93,38,'#fff0bc');
      cloud(c,(t*6+82)%560-80,106,115);cloud(c,(t*12+394)%600-100,160,131);
      for(let i=0;i<16;i++){
        const y=320+roundCity(i);
        box(c,i*27,y,26,400-y,'#9485c5');
        for(let j=0;j<3;j++)box(c,i*27+4+j*7,y+7,4,7,'#e3c8dd');
      }
      for(const p of chips)prism(p,p.drop);
      for(let i=max(0,layers.length-18);i<layers.length;i++)prism(layers[i]);
      if(current)prism(current);
      if(show>0)tag(c,memo,200,47,144);
      else if(layers.length===1)tag(c,'对齐后点击落下',200,47,174);
    }
  };
  function roundCity(i){return Math.round(32*sin(i*41));}
});

game('mole','点击地鼠或按数字 1 至 9（从左到右、从上到下）。金色地鼠得分翻倍，红色炸弹扣 30 分。空格可开启一次 5 秒双倍奖励。30 秒拿到 350 分过关。',h=>{
  const {c}=h,holes=Array.from({length:9},(_,i)=>({x:75+i%3*125,y:118+floor(i/3)*110,time:0,type:'',hit:0}));
  let running=false,time=30,wait=0,score=0,combo=0,hits=0,double=0,used=false;
  h.pad(['A','开始挑战']);h.status('打地鼠，别碰红炸弹');
  function spawn(){
    const free=holes.filter(p=>p.time<=0&&p.hit<=0);
    if(!free.length)return;
    const p=pick(free),r=Math.random();
    p.type=hits===0?'normal':r<.2?'bomb':r<.34?'gold':'normal';p.time=p.life=.82+time*.021;
    wait=.35+time*.012;
  }
  function tap(i){
    if(!running){running=true;h.action('双倍奖励 ×1');spawn();return;}
    const p=holes[i];if(!p||p.time<=0)return;
    p.time=0;p.hit=.4;
    if(p.type==='bomb'){h.sound('bad');h.burst(p.x,p.y-31,coral);p.amt=-30;combo=0;}
    else {
      hits++;combo++;p.amt=(10+min(combo-1,5))*(p.type==='gold'?2:1)*(double>0?2:1);
      h.sound('pop');h.burst(p.x,p.y-31,yellow);
    }
    score=max(0,score+p.amt);h.score(score);
  }
  return {
    keys:'123456789',
    key(k){
      if(k!=='A'||!running)tap(+k-1);
      else if(!used){double=5;used=true;h.sound('good');}
    },
    down(x,y){
      tap(holes.findIndex(p=>abs(x-p.x)<59&&y>p.y-84&&y<p.y+25));
    },
    tick(dt){
      if(!running)return;
      wait-=dt;time-=dt;double-=dt;
      if(used)h.action(double>0?'双倍奖励 '+Math.ceil(double)+' 秒':'双倍奖励已用完',true);
      if(wait<=0)spawn();
      for(const p of holes){
        p.hit-=dt;
        if(p.time>0&&(p.time-=dt)<=0&&p.type!=='bomb')combo=0;
      }
      h.status('还剩 '+max(0,Math.ceil(time))+' 秒  ·  连击 '+combo+'  ·  目标 350 分');
      if(time<=0)return h.end(score>=350,'击中 '+hits+' 只地鼠，获得 '+score+' 分');
    },
    draw(t){
      sky(c,'#92de82','#42a679');
      for(let i=0;i<90;i++){
        const u=i*97%400,v=i*i*71%399;
        line(c,u,v,u+3,v-5,'#459d6875');line(c,u,v,u-3,v-6,'#f5ffb566');
      }
      box(c,12,12,376,9,'#18455a77',5);box(c,12,12,376*time/30,9,double>0?aqua:time>6?yellow:coral,5);
      for(let i=0;i<holes.length;i++){
        const p=holes[i],{x,y}=p;
        oval(c,x,y+4,52,19,'#a0e574');oval(c,x,y,51,18,'#75533d');oval(c,x,y+3,47,14,'#382d3c');
        const demo=!running&&i===1;
        if(p.time>0||demo){
          const a=demo?.96+sin(t*4)*.04:clamp(min(p.life-p.time,p.time)*9,0,1);
          const v=y+37-a*72;
          c.save();c.beginPath();c.rect(x-48,y-83,96,89);c.clip();
          if(p.type==='bomb'){
            line(c,x,v-19,x+8,v-32,ink,6);star(c,x+9,v-35,9);
            dot(c,x,v+6,31,'#e54f60');dot(c,x-12,v-8,7,'#ff8992');label(c,'!',x+2,v+7,36);
          }else {
            const fur=p.type==='gold'?'#ffb328':'#ab673e';
            for(const s of [-1,1]){
              dot(c,x+22*s,v-12,10,fur);dot(c,x+22*s,v-12,5,'#efad86');
            }
            box(c,x-32,v-23,64,87,fur,31);
            oval(c,x,v+16,21,14,'#ffdfac');
            for(const s of [-1,1]){
              dot(c,x+12*s,v,4,ink);dot(c,x+11*s,v-1.5,1.5,white);
              oval(c,x+20*s,v+8,5,3,'#ed8c71');
            }
            oval(c,x,v+10,8,5,'#502f36');box(c,x-5,v+16,10,8,white,2);box(c,x,v+16,1,8,'#d19366');
            if(p.type==='gold')star(c,x,v-21,10,white);
          }
          c.restore();
        }
        if(p.hit>0)label(c,(p.amt>0?'+':'')+p.amt,x,y-87+100*p.hit,24,p.amt>0?white:'#b92a42');
        label(c,String(i+1),x,y+27,14,'#174e44');
      }
      if(!running)tag(c,'点击开始，目标 350 分',200,198,214);
    }
  };
});

game('archer','按住画面瞄准，松手放箭。也可以按上下键调角度，按空格射击。虚线提示部分弹道。风向和箭靶会变化，10 支箭拿到 60 环过关。',h=>{
  const {c}=h,X=56,Y=248,goal=336,gravity=278;
  let elevation=.34,shot=null,remaining=10,wind=0,target=207,phase=0,points=0,flash=0,result='',hitY=0,aiming=false;
  h.pad('U',['A','放箭'],'D');h.status('按住瞄准，松手放箭');
  function aim(x,y){if(!shot&&flash<=0)elevation=clamp(Math.atan2(Y-y,max(38,x-X)),-.32,1.15);}
  function fire(){
    if(shot||flash>0)return;
    shot={x:X,y:Y,vx:425*cos(elevation),vy:-425*sin(elevation)};h.action('飞行中',true);
    h.sound('tap');remaining--;
  }
  function arrow(x,y,a){
    c.save();c.translate(x,y);c.rotate(a);
    line(c,-43,0,0,0,ink,3);
    poly(c,'#566379',-10,-5,1,0,-10,5);
    poly(c,'#e05450',-36,0,-42,-5,-50,-5,-44,0,-50,5,-42,5);
    c.restore();
  }
  return {
    down(x,y){if(!shot&&flash<=0){aiming=true;aim(x,y);}},
    move(x,y){if(aiming)aim(x,y);},up(){if(aiming)fire();aiming=false;},cancel(){aiming=false;},
    key(k){if(k==='A')fire();else elevation=clamp(elevation+(k==='U'?.018:-.018),-.32,1.15);},
    tick(dt){
      if(flash>0){
        if((flash-=dt)<=0){
          if(remaining===0)return h.end(points>=60,'10 支箭共获得 '+points+' 环');
          wind=rnd(-82,82);h.action('放箭');
        }
        return;
      }
      if(!shot){
        elevation=clamp(elevation+(Number(h.held.has('U'))-Number(h.held.has('D')))*dt*.63,-.32,1.15);
      }
      phase+=dt*(1.03+(10-remaining)*.09);
      target=207+sin(phase)*min(91,(10-remaining-(shot?1:0))*14);
      h.status('剩余 '+remaining+' 支箭  ·  '+points+' / 60 环');
      if(!shot)return;
      const p=shot;
      const step=min(dt,(goal-p.x)/max(1,p.vx));
      p.x+=p.vx*step+wind*step*step/2;p.y+=p.vy*step+gravity*step*step/2;
      p.vx+=wind*step;p.vy+=gravity*step;
      if(p.x>=goal-.05||p.y>420||p.vx<=0){
        hitY=p.y-target;
        const rings=max(0,10-floor(abs(hitY)/5.6));
        result=rings===0?'脱靶':rings===10?'正中靶心！':'命中 '+rings+' 环';
        points+=rings;h.score(points);h.action(result,true);h.sound(rings>=8?'good':rings?'pop':'bad');
        if(rings)h.burst(goal,p.y,yellow);flash=.77;shot=null;
      }
    },
    draw(){
      landscape(c);
      box(c,353,61,8,298,'#965939',3);box(c,357,61,3,298,'#c98a56',2);
      oval(c,goal+12,target,19,58,'#d39a58');oval(c,goal+8,target,17,56,'#824e31');
      for(let i=5;i>=1;i--)oval(c,goal,target,i*3.5,i*11.2,[null,'#ffcd41','#ef514f','#436db6','#263654','#f7f3e1'][i]);
      if(flash>0&&abs(hitY)<56)arrow(goal,target+hitY,.06);
      c.save();c.translate(X-25,Y);c.rotate(-elevation);
      c.beginPath();c.arc(-10,0,37,-1.35,1.35);c.lineWidth=7;c.strokeStyle='#74382e';c.stroke();
      line(c,-2,-36,-18,0,ink);line(c,-18,0,-2,36,ink);
      c.restore();
      if(!shot&&flash<=0) {
        arrow(X,Y,-elevation);
        for(let i=1;i<=14;i++){
          const dt=i*.048,x=X+dt*425*cos(elevation)+wind*dt*dt/2;
          if(x>goal-(remaining===10?2:92))break;
          dot(c,x,Y-dt*425*sin(elevation)+gravity*dt*dt/2,2.5,'#23375ec7');
        }
      }
      if(shot)arrow(shot.x,shot.y,Math.atan2(shot.vy,shot.vx));
      tag(c,'仰角 '+Math.round(elevation*360/TAU)+'°',68,24,113);
      tag(c,abs(wind)<1?'无风':(wind<0?'← 逆风 ':'顺风 → ')+Math.ceil(abs(wind)/17)+' 级',316,24,145);
      if(flash>0)tag(c,result,200,126,138);
      if(remaining===10&&!aiming)tag(c,'按住瞄准，松手放箭',200,338,204);
    }
  };
});

game('pong','你控制下方青色球拍。拖动或用左右键接球，击中球拍两端可以改变回球角度。点击或按空格开球，先拿 7 分者胜。',h=>{
  const {c}=h;
  let player=200,ai=200,x=200,y=320,vx=0,vy=0,playing=false,us=0,them=0,streak=0,points=0,delay=0,estimate=200;
  h.pad('L',['A','开球'],'R');h.status('你控制下方青色球拍');
  function serve(){
    if(playing)return;
    vx=pick([-88,88]);vy=-235;playing=true;h.action('对打中',true);h.sound('tap');
  }
  function slide(u){player=clamp(u,40,360);if(!playing)x=player;}
  return {
    key(k){if(k==='A')serve();},down(u){slide(u);serve();},move:slide,
    tick(dt){
      slide(player+h.axis()*383*dt);
      if(!playing)return;
      delay-=dt;
      if(delay<=0){
        estimate=vy<0?x+vx*.078+rnd(-14,14):200;
        delay=.10+rnd(0,.055);
      }
      const reach=(162+streak*3+us*5)*dt;
      ai=clamp(ai+clamp(estimate-ai,-reach,reach),38,362);
      const prev=y;
      x+=vx*dt;y+=vy*dt;
      if(x<8||x>392){vx=-vx;x=clamp(x,8,392);h.sound('tap');}
      const ours=vy>0,bat=ours?player:ai,bound=ours?328:72;
      if((ours?prev<=bound&&y>=bound:prev>=bound&&y<=bound)&&abs(x-bat)<(ours?47:43)){
        const a=clamp((x-bat)/41,-1,1)*1.07,speed=min(489,hypot(vx,vy)*1.058);
        vx=sin(a)*speed;vy=(ours?-1:1)*cos(a)*speed;y=bound;
        if(ours){streak++;points+=3;h.score(points);}
        h.sound('pop');h.burst(x,y,ours?aqua:coral,4);
      }
      if(y<-8||y>408){
        if(y<0){us++;points+=100;h.score(points);h.burst(x,25);h.sound('good');}
        else {them++;h.sound('bad');}
        if(us>=7||them>=7)return h.end(us>them,'最终比分 '+us+' 比 '+them);
        playing=false;h.action('开球');y=320;x=player;streak=0;
      }
      h.status('你 '+us+' 比 '+them+' 对手  ·  '+(playing?'回击 '+streak+' 次':'点击开球'));
    },
    draw(){
      sky(c,'#2e365a','#17495e');
      box(c,16,16,368,368,'#ffffff0d',14);box(c,17,17,366,366,'#11172d30',14);
      for(let i=0;i<10;i++)box(c,i*40+8,199,24,2,'#bcc4ed66');
      label(c,them,200,138,55,'#ff99ad9f');label(c,us,200,258,55,'#78e7daa3');
      box(c,ai-38,50,76,14,coral,7);box(c,ai-32,52,64,4,'#ffc8cc',2);
      box(c,player-40,336,80,14,aqua,7);box(c,player-34,338,68,4,'#d7fff8',2);
      if(playing)for(let i=5;i>=1;i--)dot(c,x-vx*i*.016,y-vy*i*.016,8-i,'#ffee897c');
      dot(c,x,y,8,yellow);dot(c,x-2,y-2,4,'#fff1b2');
      if(!playing)tag(c,'点击开球，先赢 7 分',200,200,184);
    }
  };
});

game('echo','点击开始，记住亮起的色块及旋律，再按顺序点回去。也可用数字键 1 至 4。每轮可重听一次。每过一轮多一个音，完成 12 轮过关。',h=>{
  const {c}=h;
  const tones=[262,330,392,523],cols=['#74e4c7','#fb9e96','#ffd166','#9bb8ff'],symbols=['圆','角','方','星'];
  let notes=[],phase='ready',idx=0,active=-1,lit=0,delay=0,msg='点击开始',rounds=0,replayed=false,progress=0;
  h.pad(['A','开始记忆']);h.status('记住色块亮起的顺序');
  function play(i){
    active=i;lit=.28;h.sound(tones[i]);
  }
  function next(replay=false) {
    replayed=replay;
    if(!replay)notes.push(floor(rnd(0,4)));
    idx=0;delay=.65;phase='play';msg='仔细听';h.action('播放中',true);
    h.status('第 '+notes.length+' / 12 轮  ·  记住顺序');
  }
  function press(i){
    if(phase==='ready'){next();return;}
    if(phase!=='repeat'||i<0||i>3)return;
    play(i);
    if(notes[idx]!==i){
      msg='是 '+(notes[idx]+1)+' 号';
      return h.end(false,'完成了 '+rounds+' 轮，这一步应点 '+(notes[idx]+1)+' 号');
    }
    idx++;progress=max(progress,rounds*(rounds+1)*5+idx*10);h.score(progress);
    msg=idx+' / '+notes.length;
    if(idx===notes.length){
      phase='won';delay=.8;rounds++;msg='正确！';h.action('回答正确',true);
      if(rounds===12)return h.end(true,'连续记住了 12 轮旋律');
    }
  }
  return {
    keys:'1234',
    key(k){
      if(k!=='A'||phase==='ready')press(+k-1);
      else if(phase==='repeat'&&!replayed)next(true);
    },
    down(x,y){
      if(phase==='ready')return next();
      if(abs(x-200)<6||abs(y-200)<6||hypot(x-200,y-200)<59)return;
      press((x>200?1:0)+(y>200?2:0));
    },
    tick(dt){
      if((lit-=dt)<=0)active=-1;
      if(phase==='play'&&(delay-=dt)<=0){
        if(idx<notes.length){play(notes[idx++]);delay=.68-.021*notes.length;}
        else {
          idx=0;phase='repeat';msg='轮到你';h.action(replayed?'本轮已重听':'再听一次',replayed);
          h.status('第 '+notes.length+' / 12 轮  ·  请按顺序点亮');
        }
      }else if(phase==='won'&&(delay-=dt)<=0)next();
    },
    draw(){
      night(c);
      for(let i=0;i<4;i++){
        const a=i%2,b=floor(i/2),x=a?304:96,y=b?304:96;
        c.globalAlpha=active===i?1:phase==='play'?.48:.86;
        box(c,x-86,y-86,172,172,cols[i],24);c.globalAlpha=1;
        if(active===i)box(c,x-81,y-81,162,162,'#ffffffa0',22);
        if(i===0)dot(c,x,y-10,24,ink);
        if(i===1)poly(c,ink,x,y-40,x+28,y+10,x-28,y+10);
        if(i===2)box(c,x-22,y-32,44,44,ink,6);
        if(i===3)star(c,x,y-10,31,ink);
        label(c,(i+1)+' · '+symbols[i],x,y+40,17,ink);
      }
      dot(c,200,200,63,'#1e2147');dot(c,200,200,54,'#363967');
      label(c,msg,200,192,18);label(c,notes.length+' / 12',200,218,13,'#c8cbff');
    }
  };
});

function seaMine(c,x,y) {
  for(let i=0;i<8;i++){
    const a=TAU*i/8;
    line(c,x+cos(a)*13,y+sin(a)*13,x+cos(a)*21,y+sin(a)*21,'#ee7d9b',5);
  }
  dot(c,x,y,17,'#37334f');dot(c,x-4,y-4,10,'#524570');
  dot(c,x,y,7,'#f5507a');dot(c,x-2,y-2,3,'#fbb9b4');
}
function treasure(c,x,y) {
  c.save();c.translate(x,y);c.rotate(-.09);dot(c,0,0,23,'#ffe78636');
  box(c,-17,-13,34,27,'#955027',6);box(c,-17,-10,34,10,'#d97732',4);
  box(c,-19,-2,38,4,yellow,2);box(c,-14,-12,4,25,'#fec957');box(c,10,-12,4,25,'#fec957');
  box(c,-5,-4,10,11,yellow,2);dot(c,0,0,2,'#914123');
  star(c,14,-16,7,'#fff4ad');c.restore();
}
function swimmer(c,x,y,ang,t) {
  c.save();c.translate(x,y);c.rotate(ang);
  const flit=sin(t*19)*3;
  poly(c,'#fa8253',-12,0,-33,-13+flit,-30,flit,-33,13+flit);
  poly(c,'#fa8253',-8,-7,-11,-21,2,-17,8,-9);
  oval(c,0,0,22,15,'#ffae45');oval(c,4,6,15,8,'#ffdd81');
  oval(c,-8,0,6,14,white);oval(c,-10,5,8,4,'#fb7946');
  dot(c,11,-3,6,white);dot(c,13,-3,3.4,ink);dot(c,14,-4,1.25,white);
  c.restore();
}
game('fish','拖动画面或用上下键引导小鱼。收集 16 个宝箱过关，蓝色气泡可以补充氧气，避开红色水雷。按空格或点击备用氧气可补充一次。',h=>{
  const {c}=h,rows=[];
  let y=194,target=194,live=false,wait=.08,oxygen=100,chests=0,points=0,n=0,speed=126,prev=190,flash=0,reserve=true;
  h.pad('U',['A','潜入海底'],'D');h.status('上下移动，寻找宝藏');
  function generate(){
    n++;
    const goal=clamp(prev+rnd(-153,153),72,323);
    const hazards=[75,155,235,315].filter(v=>abs(v-goal)>73);
    if(n<9&&hazards.length>1)hazards.splice(floor(Math.random()*hazards.length),1);
    rows.push({x:427,y:goal,hazards,bubble:n%4===0});
    prev=goal;
    wait=1.27-.019*min(16,chests);
  }
  function move(u,v){live=true;target=clamp(v,45,354);}
  return {
    down:move,move,
    key(k){
      if(live&&k==='A'&&reserve){
        reserve=false;oxygen=min(100,oxygen+35);h.sound('good');h.burst(71,y,aqua);
      }
      live=true;if(k!=='A')target=clamp(target+(k==='U'?-30:30),45,354);
    },
    tick(dt){
      if(!live)return;
      flash-=dt;
      h.action(reserve?'备用氧气':'已补充',!reserve);
      target=clamp(target+(Number(h.held.has('D'))-Number(h.held.has('U')))*dt*242,45,354);
      y+=clamp(target-y,-dt*295,dt*295);
      oxygen-=dt*4.8;speed=126+chests*5;
      if((wait-=dt)<=0)generate();
      for(let i=rows.length-1;i>=0;i--){
        const p=rows[i];p.x-=speed*dt;
        if(p.x<-25){rows.splice(i,1);continue;}
        const dx=p.x-71;
        if(abs(dx)>40)continue;
        if(!p.taken&&dx<=8&&hypot(dx,p.y-y)<34){
          p.taken=true;
          if(p.bubble){oxygen=min(100,oxygen+32);points+=15;}
          else {chests++;points+=40;}
          h.score(points);h.sound('good');h.burst(p.x,p.y,p.bubble?aqua:yellow);
        }
        if(flash<=0)for(let j=0;j<p.hazards.length;j++){
          const hy=p.hazards[j];
          if(hypot(dx,hy-y)<30){
            p.hazards.splice(j,1);flash=.9;oxygen-=28;h.sound('bad');h.burst(p.x,hy,coral,20);break;
          }
        }
      }
      h.status('宝箱 '+chests+' / 16  ·  氧气 '+max(0,Math.ceil(oxygen))+'%');
      if(chests>=16)return h.end(true,'满载而归！收集了 16 个宝箱');
      if(oxygen<=0)return h.end(false,'氧气耗尽，带回 '+chests+' 个宝箱');
    },
    draw(t){
      sky(c,'#2abacb','#173e7b');
      for(let i=0;i<4;i++){
        const x=i*138+sin(t*.73)*16;
        poly(c,'#b4ffff16',x,-10,x+46,-10,x-54,400,x-157,400);
      }
      for(let i=1;i<29;i++){
        const u=(423+i*137-t*(i%5+1)*1.8%423)%423,v=400-(i*i*77+t*(i%3+1)*8)%400;
        dot(c,u,v,2+i%5,'#d5ffff40');dot(c,u-1,v-1,1,'#efffff9e');
      }
      for(let i=0;i<10;i++){
        const x=i*51-t*21%51;
        for(const k of [-1,0,1]) {
          c.beginPath();c.moveTo(x,393);
          c.quadraticCurveTo(x+k*15,368,x+k*12+8*sin(t*2+i),344+(i%3)*9+abs(k*13));c.lineWidth=7;
          c.strokeStyle=k===0?'#249e94':'#238482';c.stroke();
        }
      }
      for(let i=-1;i<=10;i++)oval(c,i*52-t*21%52,402,50,25,'#236195');
      for(const p of rows) {
        for(const hy of p.hazards)seaMine(c,p.x,hy);
        if(!p.taken){
          if(!p.bubble)treasure(c,p.x,p.y);
          else {
            dot(c,p.x,p.y,19,'#9bfcff');dot(c,p.x,p.y,16,'#2b98d9');
            dot(c,p.x-7,p.y-8,4,'#fff8');label(c,'+',p.x,p.y+2,22);
          }
        }
      }
      if(flash>0)c.globalAlpha=.67+.28*sin(t*27);
      swimmer(c,71,y+(live?0:sin(t*3)*5),clamp((target-y)/140,-.5,.5),t);c.globalAlpha=1;
      label(c,'氧气',36,22,14);box(c,63,16,316,12,'#154163',6);box(c,65,18,max(0,oxygen)*3.12,8,oxygen>32?aqua:coral,4);
      if(!live){treasure(c,256,138);seaMine(c,301,252);tag(c,'拖动小鱼，收集宝箱',200,303,207);}
    }
  };
});
})();
