(function(I){
  'use strict';
  const {hz,clamp}=SoundStage;
  const {sin,cos,hypot}=Math;
  // "Tidewatch": a sustained string choir, sparse piano calls and low frame drums.
  const harmony=[
    [38,45,53,57,64],[34,41,50,57,62],[31,43,50,53,57],[36,43,52,55,62],
    [38,45,53,57,60],[41,48,52,57,65],[34,41,50,53,60],[33,45,52,57,62]
  ];
  const patterns=[[2,4,3,4],[3,2,4,3],[4,3,2,3]];
  class CommandSound extends SoundStage{
    constructor(){super(78);this.map=0;this.stepTime=0;this.foot=0;}
    build(){
      this.swell=[this.layer(this.scene,'noise','bandpass',.5),this.layer(this.scene,'noise','bandpass',.61)];
      this.wind=this.layer(this.scene,'noise','bandpass',1.4);
      this.vehicle=this.layer(this.movement,'motor');
      this.drone=this.layer(this.movement,'blade');
      this.rotor=this.layer(this.movement,'noise','bandpass',1);
      this.wake=this.layer(this.movement,'noise','bandpass',.54);
    }
    compose(step,d){
      const bar=Math.floor(step/16)%32,n=step%16;
      const chord=harmony[bar%8],bus=this.score;
      const octave=this.map===2?12:0,build=this.activity;
      if(n===0){
        chord.forEach((note,i)=>{
          const f=hz(note),pan=[0,-.27,.35,-.58,.64][i];
          this.tone(bus,f,i===0?.117:.058,3.82,'velvet',d+.017*i,pan,f*1.002,.49,.65);
          if(i>1)this.tone(bus,f*1.004,.032,3.47,'key',d+.044,-pan,f*.997,.6,.59);
        });
        if(bar%8===0)this.hiss(bus,950,5200,.062,3.3,d,-.29,.77);
      }
      if(n===0||n===6||n===10||n===13&&bar%2===1){
        const slot=n===0?0:n===6?1:n===10?2:3;
        const f=hz(chord[patterns[this.map][(bar+slot)%4]]+octave);
        this.tone(bus,f,.103,1.64,'key',d,sin(bar+slot)*.36,f,.013);
        this.tone(bus,f*2.003,.018,1.14,'sine',d+.012,-.42);
      }
      if((bar%8>=4||build>.5)&&(n===0||n===8)){
        const f=hz(chord[n===0?1:2]);
        this.tone(bus,f,.078,1.96,'horn',d,.22,f*.997,.31,.47);
      }
      if(n===0||n===8||build>.3&&(n===5||n===14)){
        const level=n===0?.34:n===8?.22:.115;
        this.tone(bus,91,level,.64,'bass',d,-.09,46,.005);
        this.tone(bus,176,level*.44,.29,'sine',d,.12,123,.005);
        this.hiss(bus,1000,420,.125,.29,d,-.13);
      }
      if(build>.18&&n%2===0){
        const f=hz(chord[n%4===0?1:2]);
        this.tone(bus,f,.052+build*.031,.29,'velvet',d,.19,f,.047,.29);
      }
      if(build>.45&&n%4===2)this.hiss(bus,3150,1600,.074,.18,d,.41);
    }
    pan(point,cam){
      if(!point||!cam)return 0;
      const x=(point.x-cam.x)*cos(cam.yaw)-(point.z-cam.z)*sin(cam.yaw);
      return clamp(x/(cam.dist*.55),-.87,.87);
    }
    sound(type,p=0,branch=0){
      if(!this.canPlay(type,type==='out'?.42:.075))return;
      if(['claim','lost','deploy','bonus','win','loss'].includes(type))this.makeSpace();
      const fx=this.fx;
      const tap=(pan,delay=0)=>{
        this.hiss(fx,2900,1310,.162,.081,delay,pan);
        this.tone(fx,182,.145,.102,'key',delay,pan,101,.002);
      };
      switch(type){
        case 'select':tap(p);this.tone(fx,440,.09,.19,'key',.022,p,496);break;
        case 'unit':
          tap(p);this.chime([[50,57],[62,69],[55,62],[69,76],[53,60],[57,62]][branch],p,.052,.081);break;
        case 'order':tap(p);tap(p,.074);this.tone(fx,293.66,.104,.33,'key',.073,p);break;
        case 'deploy':
          this.tone(fx,120,.28,.38,'bass',0,p,48);
          this.hiss(fx,650,180,.31,.45,0,p);
          this.chime([57,62,65],p,.073,.13);break;
        case 'supply':this.chime([69,72,77],p,.095,.14);break;
        case 'rally':this.chime([57,64,69],p,.12,.15);break;
        case 'claim':case 'lost':{
          const won=type==='claim';
          this.tone(fx,won?146.83:130.81,.17,.8,'horn',0,p,won?146.83:110,.06,.32);
          this.chime(won?[62,69,74]:[65,60,57],p,.121,.16);break;
        }
        case 'crate':tap(p);this.chime([69,65],p,.1,.104);break;
        case 'bonus':this.chime([72,76,81],p,.071,.131);break;
        case 'out':this.hiss(fx,1090,210,.16,.39,0,p);this.tone(fx,176,.08,.35,'sine',0,p,92);break;
        case 'denied':this.tone(fx,169,.127,.22,'bass',0,0,127);tap(0,.078);break;
        case 'begin':tap(0);this.chime([50,57,62,65],0,.097,.16);break;
        case 'pause':this.chime([62,57],0,.084,.088);break;
        case 'win':case 'loss':{
          const win=type==='win';
          this.tone(fx,119,.31,.84,'bass',0,0,44);
          const chord=win?[50,57,62,66,69]:[46,53,57,62,65];
          chord.forEach((n,i)=>this.tone(fx,hz(n),.126,2.95,'velvet',i*.08,(i-2)*.22,hz(n)*.999,.25,.51));
          this.chime(win?[62,69,74,78,81,86]:[74,69,65,62,57],0,.178,.153);
          break;
        }
      }
    }
    update(mode,state,cam,follow){
      if(!this.ctx||!state||!cam)return;
      const t=this.time,running=mode==='run';
      if(mode!==this.current){
        this.current=mode;
        this.mode(running,running?.9:mode==='plan'?.77:0,running?1:0);
        if(mode==='plan'){this.step=0;this.next=t;}
      }else if(t-this.last<.041||!this.enabled)return;
      this.last=t;this.map=state.map.id;
      this.activity=clamp(state.map.nodes.filter(n=>n.contest).length*.24+Math.max(...state.score)/state.map.goal*.7);
      const wind=[470,320,830][this.map];
      this.wind(.06+.02*sin(t*.61),0,wind+89*sin(t*.87),.38*sin(t*.42));
      for(let i=0;i<2;i++){
        const pulse=.92+.36*sin(t*1.54+i)+.16*sin(t*.49-i);
        this.swell[i]((.062+this.map*.007)*pulse,0,432+206*pulse,i?.78:-.78,.21);
      }
      if(!running)return;
      // Bound processing to one close source per family. Camera rotation and zoom
      // alter width and distance, while following a formation keeps it foregrounded.
      const best={};
      for(const u of state.army){
        if(!u.pace||u.def.kind==='fixed')continue;
        const family=u.def.branch===5||u.def.id===0?'feet':u.def.branch===3?'drone':u.def.kind;
        const dist=hypot(u.x-cam.x,u.z-cam.z,cam.dist*.39);
        const volume=follow===u.uid?1:clamp(23/(18+dist));
        if(!best[family]||best[family].volume<volume)
          best[family]={volume,pan:this.pan(u,cam),pace:u.pace};
      }
      const {land,air,drone,sea,feet}=best;
      this.vehicle((land?.volume||0)*.184,41+(land?.pace||0)*1.8,356,land?.pan);
      this.drone((drone?.volume||0)*.088,91+(drone?.pace||0)*1.7+sin(t*18),832,drone?.pan);
      this.rotor((air?.volume||0)*(.33+.16*sin(t*67)),0,213+53*sin(t*57),air?.pan,.017);
      this.wake((sea?.volume||0)*(.32+.06*sin(t*9)),0,782,sea?.pan);
      if(feet&&feet.volume>.19&&t>this.stepTime){
        this.foot=1-this.foot;this.stepTime=t+clamp(2.8/feet.pace,.19,.42);
        const pan=feet.pan+(this.foot?.055:-.055);
        this.tone(this.movement,108,feet.volume*.19,.155,'bass',0,pan,62);
        this.hiss(this.movement,this.foot?1050:880,420,feet.volume*.266,.19,.009,pan);
        this.hiss(this.movement,1850,1140,feet.volume*.147,.15,.096,pan+.09);
      }
    }
  }
  I.CommandSound=CommandSound;
})(window.Isles);
