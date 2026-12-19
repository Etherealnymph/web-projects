// The same fixed-step integrator is used for live controls and the hands-off prediction.
// A seek changes only the cursor. A control change cuts the old branch at that cursor.
(function(root){
  'use strict';
  const F=typeof module!=='undefined'?require('./flight.js'):root.Flight;
  class FlightTape {
    constructor(site,terrain){
      this.site=site;
      this.terrain=terrain;
      this.frames=[F.start(site,terrain)];
      this.position=0;
      this.recorded=0;
      this.dirty=true;
      this.events=[];
      this.comparison=null;
      this.revision=0;
      this.predict();
    }
    get now(){return this.frames[this.position];}
    get last(){return this.frames[this.frames.length-1];}
    seek(tick){
      this.position=F.clamp(Math.round(tick),0,this.frames.length-1);
      this.recorded=Math.max(this.recorded,this.position);
    }
    fork(){
      this.frames.length=this.position+1;
      this.recorded=this.position;
      this.comparison=null;
      this.dirty=true;
      this.revision++;
    }
    setAuto(auto) {
      if(this.now.end||this.now.auto===auto)return;
      this.fork();
      F.control(this.now,auto);
    }
    disturb(){
      if (!F.disturb(this.now)) return false;
      this.fork();
      return true;
    }
    predict(){
      if (!this.dirty) return;
      let s=this.last;
      while(!s.end){
        s={...s};
        F.step(s,this.site,this.terrain);
        this.frames.push(s);
      }
      this.dirty=false;
      this.indexEvents();
    }
    indexEvents(){
      this.events=[];
      let lastFault=0, lastAuto=true;
      for(const s of this.frames){
        if(s.events>lastFault) this.events.push({tick:s.tick,type:'fault'});
        if(s.auto!==lastAuto) this.events.push({tick:s.tick,type:s.auto?'auto':'manual'});
        lastFault=s.events;lastAuto=s.auto;
      }
    }
    advance(count,input={}){
      if (this.now.end) return;
      const hands=!!(input.x||input.z||input.thrust||input.hold||input.lever!=null);
      if(hands){
        this.fork();
        if(this.now.auto)F.control(this.now,false);
      }
      for(let i=0;i<count&&!this.now.end;i++){
        if(this.position+1===this.frames.length){
          const s={...this.now};
          F.step(s,this.site,this.terrain,input);
          this.frames.push(s);
          this.dirty=true;
        }
        this.position++;
      }
      this.recorded=Math.max(this.recorded,this.position);
    }
    undo(seconds=5){
      this.seek(this.position-Math.round(120*seconds));
      this.fork();
      this.predict();
    }
    // Try the most recent sampled takeover first, preserving every recorded engine fault.
    // Yield between candidates so that the UI can draw and cancel the search.
    *rescuePlans(){
      if(!this.now.end || this.now.end.status==='success')return null;
      const end=this.position, revision=this.revision;
      const oldest=Math.max(0,end-12*120);
      let count=0;
      for(let i=end-30;i>=oldest;i-=30){
        for(const duration of [0,0.9,1.6,2.5,3.8]){
          let s={...this.frames[i]};
          F.control(s,true);
          s.burnUntil=i+Math.round(duration*120);
          const replay=[s];
          while(!s.end){
            s={...s};
            F.step(s,this.site,this.terrain);
            // Automatic site faults are already injected by F.step.
            const old=this.frames[s.tick];
            if(old && old.fault===288 && old.events>s.events)F.disturb(s);
            replay.push(s);
          }
          count++;
          if(s.end.status==='success' && s.events>=this.now.events){
            return {i,count,duration,replay,revision,end};
          }
          yield count;
        }
      }
      return null;
    }
    applyRescue(plan){
      if(!plan||this.revision!==plan.revision||this.position!==plan.end)return false;
      const original=this.frames;
      this.comparison={frames:original,decision:plan.i,end:plan.end,duration:plan.duration};
      this.frames=original.slice(0,plan.i).concat(plan.replay);
      this.position=Math.max(0,plan.i-270);
      this.recorded=plan.i;
      this.dirty=false;
      this.revision++;
      this.indexEvents();
      this.events.push({tick:plan.i,type:'rescue'});
      return true;
    }
    csv(){
      const columns='time_s,east_m,up_m,south_m,agl_m,vx_mps,vy_mps,vz_mps,speed_horizontal_mps,error_m,tilt_deg,throttle_pct,fuel_kg,control,side_fault,result';
      const rows=[columns];
      const emit=s=>rows.push([
        ...[s.t,s.x,s.y,s.z,Math.max(0,F.altitude(s,this.terrain)),s.vx,s.vy,s.vz,F.horizontal(s),F.distance(s),
          F.tilt(s),s.power*100,s.fuel].map(v=>v.toFixed(5)),s.auto?'auto':'manual',s.fault?1:0,s.end?.status||''
      ].join(','));
      for(let i=0;i<=this.recorded;i+=12)emit(this.frames[i]);
      if(this.recorded%12)emit(this.frames[this.recorded]);
      return rows.join('\r\n')+'\r\n';
    }
  }
  if(typeof module!=='undefined') module.exports=FlightTape;
  else root.FlightTape=FlightTape;
})(globalThis);
