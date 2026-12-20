/* Deterministic full-play action checks. Run from the project root with
   node tests/action-rules.cjs, optionally adding one or more game IDs.
   Observe the closure during play without adding hooks to the shipped files.
   Every input uses the game's gesture, button or held-key API. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {abs,min,max,hypot,cos,sin,sqrt,atan2,PI,floor}=Math;
const gameSource=name=>fs.readFileSync(path.resolve(__dirname,'..','web','games',name+'.js'),'utf8');
const views={
  lunar:'pad,x,y,vx,vy,lit',
  basket:'phase,n,wait,ball',
  hook:'mode,loot,angle',
  ski:'rows',
  runner:'items,y,jumps',
  jump:'steps,y,vy',
  slice:'items',
  pin:'x,y,vy,live',
  gates:'rings,angle',
  drift:'a,r,road,speed',
  keeper:'tx,ty',
  fishing:'mode,tension,reel',
  curl:'moving,n',
  jetpack:'walls,y,v,thrust,dist',
  pool:'shots,moving,balls,pockets,cueBall',
  bombard:'opponent,shot,delay,wall,wind,targetY',
  duel:'phase,time',
  balance:'goal,s,v,lean',
  beats:'notes,cursor,now',
  golfshot:'level,p,moving,wait',
  claw:'phase,dolls,x,correct,target',
  bubbles:'grid,current,next,ball,neighbors',
  asteroid:'x,y,vx,vy,rocks,a'
};
const entries={},noop=()=>{};
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
global.window={register:(id,_,factory)=>entries[id]=factory};
global.document={createElement:()=>({getContext:()=>ctx,setAttribute:noop,appendChild:noop,classList:{add:noop,remove:noop}})};
const source=gameSource('arcade')
    .replace('scene=create(env);','window.env=env;scene=window.scene=create(env);')
    .replace('scene.draw(t);','if(window.paint)scene.draw(t);');
eval(source);
eval(gameSource('action').replace(/game[(]'([a-z]+)',.+?h=>[{]/g,
    (s,id)=>s+' window.inspect=()=>({'+views[id]+'});'));
assert.equal(Object.keys(views).length,23);
const wrap=v=>(v+600)%400-200;
function dragShot(scene,dx,dy,power){
  const angle=atan2(dy,dx),u=200+cos(angle)*power*191,v=200+sin(angle)*power*191;
  scene.down(200,200);scene.move(u,v);scene.up(u,v);
}
function planPool(s,scene){
  const white=s.cueBall,alive=s.balls.filter(p=>p.n&&!p.pocket);
  const options=[];
  function clear(a,b,target) {
    const dx=b.x-a.x,dy=b.y-a.y;
    return !alive.some(p=>{
      if(p===target)return false;
      const r=((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy);
      return r>-0.01&&r<1&&hypot(a.x+r*dx-p.x,a.y+r*dy-p.y)<20.25;
    });
  }
  for(const obj of alive)for(const pocket of s.pockets){
    const dx=pocket.x-obj.x,dy=pocket.y-obj.y,d=hypot(dx,dy);
    const impact={x:obj.x-20*dx/d,y:obj.y-20*dy/d};
    const u=impact.x-white.x,v=impact.y-white.y,len=hypot(u,v);
    const dot=(u*dx+v*dy)/(len*d);
    if(dot<.32||impact.x<33||impact.x>367||impact.y<91||impact.y>309)continue;
    if(!clear(white,impact,obj)||!clear(obj,pocket,obj))continue;
    const value=dot*517-d-.4*len;
    const power=min(.92,(sqrt((d+64)*292/(dot*.962)**2+len*292)-142)/653);
    options.push({u,v,value,power});
  }
  if(!options.length){
    const p=alive[s.shots%alive.length];
    dragShot(scene,p.x-white.x+sin(s.shots)*9,p.y-white.y,.88);
  }else{
    const p=options.sort((a,b)=>b.value-a.value)[0];
    dragShot(scene,p.u,p.v,p.power);
  }
}
function bubbleAim(s){
  const all=[...s.grid.values()],occupied=new Set(s.grid.keys());
  const options=[];
  for(let i=-34;i<=34;i++){
    const a=i*.034,dy=-cos(a)*4;
    let dx=sin(a)*4,x=200,y=361;
    while(y>22){
      x+=dx;y+=dy;
      if(x<30||x>370){x=max(30,min(370,x));dx=-dx;}
      const p=all.find(p=>hypot(x-p.x,y-p.y)<33);
      if(!p)continue;
      const places=s.neighbors(p).filter(v=>!occupied.has(v.key));
      if(!places.length)break;
      const spot=places.sort((a,b)=>hypot(x-a.x,y-a.y)-hypot(x-b.x,y-b.y))[0];
      const reach=[spot],seen=new Set([spot.key]);
      for(const q of reach)for(const r of s.neighbors(q)){
        if(!seen.has(r.key)&&s.grid.get(r.key)?.k===s.current){seen.add(r.key);reach.push(r);}
      }
      options.push({a,score:reach.length*100-spot.y/2-abs(a)});
      break;
    }
  }
  return options.sort((a,b)=>b.score-a.score)[0]?.a||0;
}
function artillery(s){
  for(let a=1.26;a>.36;a-=.012){
    let x=59,y=216,vx=297*cos(a),vy=-297*sin(a);
    for(let j=0;j<336;j++){
      x+=vx/150;y+=vy/150;vy+=279/150;vx+=s.wind/150;
      if(abs(x-200)<28&&y>s.wall-6)break;
      if(x>=311&&x<=369&&y>=s.targetY-54&&y<=s.targetY-8)return a;
    }
  }
  return .84;
}
function mistakes(id,s,scene,plays){
  switch(id){
    case 'lunar': if(!plays)scene.key('L');break;
    case 'basket': if(!s.ball&&s.wait<=0){scene.down(153,298);scene.up();}break;
    case 'hook': if(!plays)scene.down();break;
    case 'ski': scene.down(23);break;
    case 'runner': if(!plays)scene.key('D');break;
    case 'jump': if(!plays)scene.down(26);break;
    case 'slice': if(!plays)scene.key('A');break;
    case 'pin': if(!s.live)scene.key('A');break;
    case 'gates': {
      const p=s.rings.find(p=>!p.done);scene.down(200-cos(p.a)*90,200-sin(p.a)*90);break;
    }
    case 'drift': case 'jetpack': if(!plays)scene.down();break;
    case 'keeper': scene.down(s.tx>200?44:355,s.ty);break;
    case 'fishing': if(s.mode==='rest'||s.mode==='wait')scene.down();break;
    case 'curl': case 'golfshot': if(!s.moving)dragShot(scene,1,0,.08);break;
    case 'pool': if(!s.moving)dragShot(scene,-1,0,.08);break;
    case 'bombard':
      if(!s.shot&&!s.opponent&&s.delay<=0){scene.down(60,40);scene.up();}
      break;
    case 'duel': if(s.phase==='rest'||s.phase==='wait')scene.key('A');break;
    case 'balance': case 'beats': if(!plays)scene.key('A');break;
    case 'claw':
      if(s.phase==='aim'&&!s.dolls.some(p=>p.k===s.target&&abs(p.x-211)<24))scene.key('A');
      break;
    case 'bubbles': if(!s.ball){scene.down(200,120);scene.up();}break;
    case 'asteroid': if(!plays){scene.key('A');scene.release('A');}break;
  }
}
function run(id,hz,shouldWin=true){
  let seed=5388;
  Math.random=()=>{seed=(seed*48271)%2147483647;return seed/2147483647;};
  let score=0,status='',ended,frame,plays=0;
  const reset=entries[id]({
    root:{appendChild:noop},sound:noop,status:s=>status=s,
    score(n){assert(Number.isFinite(n)&&n>=0);score=n;},
    end(win,details){assert(!ended);ended={win,details};},
    frame(fn){frame=fn;},on:noop,after(fn){fn();}
  });
  const scene=window.scene,{held}=window.env;
  let aim=null,bounced=false,index=0,step=-1;
  for(;!ended&&plays<110*hz;plays++){
    const s=window.inspect();
    window.paint=plays%29===0;
    if(!shouldWin)mistakes(id,s,scene,plays);
    else switch(id){
      case 'lunar': {
        held.clear();
        if(s.pad-s.x>s.vx+4)held.add('R');
        if(s.pad-s.x<s.vx-4)held.add('L');
        if(!plays)scene.key('R');
        if(s.vy>44&&!s.lit)scene.key('A');
        if(s.vy<16&&s.lit)scene.release('A');break;
      }
      case 'basket': {
        if(!s.ball&&s.wait<=0){
          const dt=1.35,rim=300+sin(s.phase+1.38*dt)*min(39,s.n*9);
          scene.down(67+(rim-67)/dt/1.4,292+((-111-216*dt*dt)/dt)/2.06);scene.up();
        } break;
      }
      case 'hook':
        if(!s.mode&&s.loot.some(p=>p.type!==1&&abs(s.angle-atan2(p.x-200,p.y-51))<.04))scene.down();
        break;
      case 'ski':scene.down(s.rows.find(p=>!p.done).x);break;
      case 'runner': {
        if(!plays)scene.key('D');
        const p=s.items.find(p=>p.kind!=='coin'&&p.x>42);
        if(p?.kind==='bird'&&p.x<201)scene.key('D');
        else {
          scene.release('D');
          if(p&&p.kind!=='bird'&&p.x<176&&!s.jumps)scene.key('A');
        }
        break;
      }
      case 'jump':
        if(!plays)scene.key('A');
        if(!aim||s.vy<0&&!bounced)aim=s.steps.find(p=>p.y<s.y-15);
        bounced=s.vy<0;if(aim)scene.move(aim.x);break;
      case 'slice':
        if(!plays)scene.key('A');
        for(const p of s.items)if(!p.cut&&p.k!==4&&p.y<378)scene.down(p.x,p.y);
        break;
      case 'pin':
        held.clear();
        if(!s.live)scene.key('A');
        if(s.y>285&&s.vy>0)held.add(s.x<200?'L':'R');
        break;
      case 'gates': {
        const p=s.rings.find(p=>!p.done);scene.down(200+cos(p.a)*90,200+sin(p.a)*90);break;
      }
      case 'drift':
        if(s.r+s.speed*.23<s.road(s.a+.23))scene.down();else scene.up();
        break;
      case 'keeper':scene.down(s.tx,s.ty);break;
      case 'fishing':
        if(['rest','bite'].includes(s.mode)||s.mode==='reel'&&!s.reel&&s.tension<.28)scene.down();
        if(s.mode==='reel'&&s.tension>.77)scene.up();
        break;
      case 'curl':
        if(!s.moving){
          const [x,y]=[[-19,-13],[19,-13],[0,16],[-40,28],[40,28]][s.n],v=y-232;
          dragShot(scene,x,v,hypot(x,v)/375);
        } break;
      case 'jetpack': {
        const wall=s.walls.find(p=>p.x>60);
        const y=wall.mid+15*sin(plays/hz*2+wall.phase);
        if(s.y+s.v*.28>y&&!s.thrust)scene.down();
        if(s.y+s.v*.28<=y&&s.thrust)scene.up();
        break;
      }
      case 'pool':if(!s.moving)planPool(s,scene);break;
      case 'bombard':
        if(!s.shot&&!s.opponent&&s.delay<=0){const a=artillery(s);scene.down(59+170*cos(a),216-170*sin(a));scene.up();}
        break;
      case 'duel':if(s.phase==='rest'||s.phase==='draw'&&s.time>.175)scene.key('A');break;
      case 'balance':scene.move(s.goal>s.s+s.v*.34?336:64);break;
      case 'beats':
        if(!plays)scene.key('1');
        if(s.notes[s.cursor]&&s.notes[s.cursor].time<=s.now)scene.key(s.notes[s.cursor].lane+1);
        break;
      case 'golfshot':
        if(!s.moving&&s.wait<=0){
          const plan=[[[322,92]],[[112,89],[286,89],[318,295]],[[311,298],[311,196],[86,196],[86,88],[322,75]]];
          if(step!==s.level){step=s.level;index=0;}
          const [u,v]=plan[step][min(index++,plan[step].length-1)];
          const dx=u-s.p.x,dy=v-s.p.y;
          dragShot(scene,dx,dy,(sqrt(466*hypot(dx,dy))-112)/454);
        }break;
      case 'claw':
        if(s.phase==='aim'){
          const target=s.dolls.find(p=>!p.empty&&p.k===s.target&&p.x>73&&p.x<371);
          if(target){
            const u=target.x-(31+s.correct*8)*.35;scene.move(u);if(abs(u-s.x)<6)scene.key('A');
          }
        }break;
      case 'bubbles':
        if(!s.ball){const angle=bubbleAim(s);scene.down(200+sin(angle)*171,361-cos(angle)*171);scene.up();}
        break;
      case 'asteroid': {
        const p=s.rocks.map(p=>({dx:wrap(p.x-s.x),dy:wrap(p.y-s.y),vx:p.vx-s.vx,vy:p.vy-s.vy,r:p.r}))
          .sort((a,b)=>hypot(a.dx,a.dy)-a.r-hypot(b.dx,b.dy)+b.r)[0];
        const t=hypot(p.dx,p.dy)/360;
        const da=atan2(p.dy+p.vy*t,p.dx+p.vx*t)-s.a;
        const difference=atan2(sin(da),cos(da));held.clear();
        if(abs(difference)>.05){held.add(difference>0?'R':'L');}
        if(!plays)scene.key('L');
        break;
      }
    }
    frame(1/hz);
  }
  if(reset)reset();
  console.log(hz,id,(plays/hz).toFixed(1),score,ended||status);
  return ended?.win===shouldWin;
}
const list=process.argv.length>2?process.argv.slice(2):Object.keys(views);
const failed=[];
for(const hz of [60,24])for(const id of list)if(!run(id,hz))failed.push(id+'@'+hz);
for(const id of list)if(!run(id,30,false))failed.push(id+'@30 loss branch');
assert.deepEqual(failed,[]);
