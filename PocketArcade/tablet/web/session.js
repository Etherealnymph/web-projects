'use strict';
const games = new Map();
window.register = (id,help,start)=>{
  if (games.has(id)) throw Error('重复的游戏名称 '+id);
  games.set(id,{help,start});
};

// A session owns its listeners, animation loop and remaining timer durations.
class Session {
  constructor(id,root,hooks){
    this.id=id;
    this.root=root;
    this.hooks=hooks;
    this.born=performance.now();
    this.suspended=0;
    this.points=0;
    this.events=[];
    this.timers=new Set();
    this.frames=[];
    this.raf=0;
    this.done=false;
    this.destroyed=false;
    this.nextFrame=this.nextFrame.bind(this);
  }
  // Long games save after each move. Their timers exclude time spent away.
  get key(){return 'PocketArcade.resume.v1.'+this.id;}
  load(){
    try{return JSON.parse(localStorage.getItem(this.key)||'null');}catch{return null;}
  }
  checkpoint(state){
    if(this.done||this.destroyed)return;
    try{
      if(state){
        localStorage.setItem(this.key,JSON.stringify({state,seconds:this.elapsed()}));
        this.saved=true;
      }else{
        localStorage.removeItem(this.key);
        this.saved=false;
      }
    }catch{this.saved=false;}
  }
  restore(validate){
    const save=this.load();
    if(!save)return null;
    try{
      if(validate(save.state)&&Number.isFinite(save.seconds)&&save.seconds>=0){
        this.born-=save.seconds*1000;
        this.hooks.tick(save.seconds);
        this.restored=this.saved=true;
        return save.state;
      }
    }catch{}
    this.checkpoint(null);
    return null;
  }
  remember(){
    if(this.saved&&!this.done)this.checkpoint(this.load()?.state);
  }
  run(){
    const s=this;
    const api={
      root:s.root,
      effects:s.hooks.effects,music:s.hooks.music,lifecycle:hooks=>{s.lifecycle=hooks},
      checkpoint:state=>s.checkpoint(state),
      restore:validate=>s.restore(validate),
      score:n=>{s.points=Math.max(0,Math.round(n));s.hooks.score(s.points);},
      status:msg=>s.hooks.hint(msg),
      end:(ok,detail)=>s.finish(ok,detail),
      restart:()=>s.hooks.restart(),
      sound:key=>s.hooks.sound(key),
      elapsed:()=>s.elapsed(),
      setElapsed:seconds=>{s.born=performance.now()-Math.max(0,seconds)*1000;s.hooks.tick(seconds)},
      on:(target,type,listener,options)=>{
        const safe=e=>{
          if(!s.destroyed&&!s.done&&(!s.suspended||type==='blur'||type==='keyup'||type==='pointercancel'||type==='lostpointercapture'))listener(e);
        };
        target.addEventListener(type,safe,options);
        s.events.push(()=>target.removeEventListener(type,safe,options));
      },
      after:(fn,ms)=>s.schedule(fn,ms,0),
      every:(fn,ms)=>s.schedule(fn,ms,ms),
      frame:fn=>s.frames.push(fn)
    };
    this.cleanup=games.get(this.id).start(api);
    this.schedule(()=>this.hooks.tick(this.elapsed()),500,500);
    this.startFrames();
  }
  elapsed(){return ((this.suspended||performance.now())-this.born)/1000;}
  schedule(fn,ms,repeat){
    const t={fn,remaining:ms,repeat};
    this.timers.add(t);
    this.arm(t);
    return t;
  }
  arm(t){
    t.due=performance.now()+t.remaining;
    t.id=setTimeout(()=>{
      this.timers.delete(t);
      if(this.done||this.destroyed)return;
      t.fn();
      if(t.repeat&&!this.done&&!this.destroyed)this.schedule(t.fn,t.repeat,t.repeat);
    },t.remaining);
  }
  nextFrame(now){
    if(this.done||this.destroyed||this.suspended)return;
    const dt=Math.min(.1,Math.max(0,(now-this.prev)/1000));
    this.prev=now;
    for(const fn of this.frames)fn(dt,this.elapsed());
    if(!this.done&&!this.suspended&&!this.destroyed)this.raf=requestAnimationFrame(this.nextFrame);
  }
  startFrames(){
    if(this.frames.length) {
      this.prev=performance.now();
      this.raf=requestAnimationFrame(this.nextFrame);
    }
  }
  pause(){
    if(this.done||this.suspended)return;
    window.dispatchEvent(new Event('blur'));
    this.lifecycle?.pause(true);
    this.suspended=performance.now();
    this.remember();
    cancelAnimationFrame(this.raf);
    for(const t of this.timers){
      clearTimeout(t.id);
      t.remaining=Math.max(0,t.due-this.suspended);
    }
  }
  resume(){
    if(this.done||!this.suspended)return;
    this.born+=performance.now()-this.suspended;
    this.lifecycle?.pause(false);
    this.suspended=0;
    for(const t of this.timers)this.arm(t);
    this.startFrames();
  }
  finish(ok,detail){
    if(this.done||this.destroyed)return;
    this.pause();
    if(this.saved)this.checkpoint(null);
    this.done=true;
    this.hooks.tick(this.elapsed());
    this.hooks.end(ok,detail);
  }
  destroy(){
    this.remember();
    this.destroyed=true;
    this.lifecycle?.destroy();
    for(const remove of this.events) remove();
    for(const t of this.timers)clearTimeout(t.id);
    cancelAnimationFrame(this.raf);
    if(typeof this.cleanup==='function')this.cleanup();
    this.root.replaceChildren();
  }
}
