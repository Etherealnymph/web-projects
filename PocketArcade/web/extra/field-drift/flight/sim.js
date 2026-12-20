'use strict';
// Distances use metres, altitudes use a fraction of the visible flight band.
const Drift=(()=>{
  const stages=[
    ['晨星海岸','跟随光点，穿过三座磁环。',95,5,0],
    ['双生月','看到粉色磁环时换极，吸附同色轨道。',104,7,1],
    ['风切峡谷','绕开红色晶簇，完美穿环回复能量。',110,8,2],
    ['云上河流','用脉冲护盾穿越带电风暴。',115,10,3],
    ['暗潮回廊','在反向磁场中寻找安全的高度。',120,11,4],
    ['碎光群岛','抓住换极时机，保持连击。',128,12,5],
    ['昼夜分界','跨过最后的离子风暴，返回星港。',140,14,6],
    ['无尽航线','每 800 米，风速与磁场都会增强。',105,Infinity,7]
  ];
  function clamp(x,a,b){return Math.min(b,Math.max(a,x));}
  function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
  function run(index,assist=false,seed=0){
    const [name,desc,speed,count,rank]=stages[index],infinite=!isFinite(count);
    let random=rng(112544+index*291+seed*129),last=1;
    const gap=300+rank*8,range=320+(count-1)*gap+130;
    const state={name,desc,index,range,assist,infinite,gates:[],dots:[],mines:[],clock:0,x:0,y:.5,v:0,pol:1,
      score:0,hp:assist?5:3,streak:0,top:0,energy:0,rush:0,grace:0,speed,cleared:0,collected:0,perfect:0,passed:0,finished:'',events:[],pending:0,lastSafe:0};
    const emit=(kind,body={})=>state.events.push({kind,...body});
    function altitude(x){
      const diff=infinite?Math.min(6,x/1050):rank;
      return .5+(.165+diff*.012)*Math.sin(x*.008+index*.7)*Math.min(1,x/270)+.064*Math.sin(x*.016)*Math.min(1,diff*.28)*Math.min(1,x/300);
    }
    function generate(){
      for(;state.pending<count&&state.pending*gap<state.x+1300;state.pending++){
        const k=state.pending,x=320+k*gap,y=altitude(x),r=infinite?Math.min(7,k/1.75):rank;
        if(k>0&&r>=1&&(k===1||k%3!==2||r>3&&random()>.3))last*=-1;
        state.gates.push({x,y,p:last,k,radius:(assist?.213:.163)-.006*r});
        for(let j=5;j>=0;j--){
          const xx=x-j*gap/6;
          state.dots.push({x:xx,y:altitude(xx),p:last,big:j===0});
        }
        if(r>=2&&k>0){
          const xx=x-gap*.55,side=Math.sign(.5-altitude(xx))||1;
          state.mines.push({x:xx,y:altitude(xx)+side*.252,amp:r>3?.058:0,phase:random()*Math.PI*2});
          if(r>=5)state.mines.push({x:x-88,y:clamp(altitude(x-88)-side*.30,.03,.97),amp:.028,phase:k});
        }
      }
    }
    function trim(){
      for(const key of ['dots','mines','gates'])while(state[key][0]?.x<state.x-600)state[key].shift();
    }
    generate();
    function flip(){if(!state.finished){state.pol*=-1;emit('flip');}}
    function pulse(){
      if(state.finished||state.energy<100||state.rush>0)return;
      state.energy=0;state.rush=3.3;emit('pulse');
    }
    function damage(reason){
      if(state.grace>0||state.rush>0)return;
      state.hp--;state.grace=1.35;state.streak=0;
      emit('damage',{reason});
      if(state.hp<=0)state.finished='lost';
    }
    function add(n,body){
      const points=Math.round(n*(state.rush>0?2:1)*(1+Math.min(2,Math.floor(state.streak/6)*.25)));
      state.score+=points;state.streak++;state.top=Math.max(state.top,state.streak);
      const before=state.energy;state.energy=Math.min(100,state.energy+(n<50?4:12));
      if(state.energy===100&&before!==100)emit('ready');
      emit(n<50?'dot':'ring',{...body,points});
    }
    function tick(dt,up){
      if(state.finished)return;
      const s=state;
      s.clock+=dt;s.grace=Math.max(0,s.grace-dt);s.rush=Math.max(0,s.rush-dt);
      s.speed=(speed+(infinite?Math.min(68,Math.floor(s.x/800)*5):0))*(assist?.83:1)*(s.rush>0?1.23:1);
      const next=s.gates.find(g=>!g.done);
      let force=up?-1.45:1.22;
      if(s.clock<.85&&!up&&s.passed===0)force=.12;
      if(next){
        const dx=next.x-s.x,dy=next.y-s.y;
        if(dx<155&&dx>0){
          const same=next.p===s.pol||s.rush>0;
          const power=(1-dx/155)*(same?1:-.28);
          force+=clamp(dy*8.4,-1.85,1.85)*power;
          if(same)force-=s.v*power*2.5;
        }
      }
      if(rank>=3)force+=Math.sin(s.x*.022)*.4;
      if(assist||s.rush>0)force+=(altitude(s.x+45)-s.y)*(s.rush?12:4.1)-s.v*1.5;
      s.v=clamp(s.v+(force-s.v*2.65)*dt,-.55,.55);
      s.y+=s.v*dt;
      if(s.y<.02||s.y>.98){s.y=clamp(s.y,.02,.98);s.v=-s.v*.32;}
      s.x+=dt*s.speed;
      for(const d of s.dots){
        if(d.hit||Math.abs(d.x-s.x)>12)continue;
        if(Math.hypot((d.x-s.x)/145,d.y-s.y)<(s.rush?.34:assist?.15:.099)&&(d.p===s.pol||s.rush>0)){
          d.hit=true;s.collected++;add(10,d);
        }
      }
      for(const m of s.mines){
        if(m.hit||Math.abs(m.x-s.x)>14)continue;
        const dy=s.y-mineY(m,s.clock);
        if(Math.hypot((m.x-s.x)/155,dy)<.082){
          m.hit=true;
          if(s.rush>0)add(100,m);else damage('触碰了红色晶簇');
        }
      }
      if(next&&s.x>=next.x){
        next.done=true;s.passed++;
        const delta=Math.abs(next.y-s.y),colour=s.pol===next.p;
        if(s.rush>0||delta<=next.radius&&colour){
          next.success=true;s.cleared++;s.lastSafe=next.x;
          const exact=delta<next.radius*.39&&colour;
          if(exact)s.perfect++;
          add(exact?300:150,{...next,exact});
          if(exact&&s.perfect%3===0&&s.hp<(assist?5:3)){s.hp++;emit('heal');}
        }else if(index===0&&s.passed<=2){emit('training');s.streak=0;}
        else damage(!colour?'极性不匹配，换成与磁环同色':'错过磁环，靠近光轨再穿过');
      }
      if(!s.finished&&s.x>=range)s.finished=s.cleared>=Math.ceil(count*.6)?'won':'short';
      if(s.finished)emit('end');
      trim();generate();
    }
    return {state,tick,flip,pulse,altitude};
  }
  function mineY(m,t){return m.y+Math.sin(t*2.2+m.phase)*m.amp;}
  return {stages,run,mineY,clamp,rng};
})();
if(typeof module!=='undefined')module.exports=Drift;
