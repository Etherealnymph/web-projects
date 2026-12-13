// Local synthesis. A shared delay bus adds short echoes to the exterior sounds.
(function(E){
  'use strict';
  class Sound {
    constructor(){this.volume=.48;this.music=.5;this.muted=false;this.beat=0;this.foot=0;this.lastBeam=0;}
    start(){
      if(!window.AudioContext)return;
      if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return;}
      const c=this.ctx=new AudioContext(),out=this.out=c.createGain();
      out.gain.value=0;
      const limit=c.createDynamicsCompressor();out.connect(limit).connect(c.destination);
      const delay=c.createDelay(),echo=c.createGain(),muffle=c.createBiquadFilter();
      delay.delayTime.value=.195;echo.gain.value=.19;muffle.frequency.value=1000;
      delay.connect(muffle).connect(echo);echo.connect(out);echo.connect(delay);this.echo=delay;
      const buffer=this.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate),data=buffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      const loop=(hz,type)=>{
        const source=type?c.createOscillator():c.createBufferSource();
        if(type){source.type=type;source.frequency.value=hz;}else{source.buffer=buffer;source.loop=true;}
        const filter=c.createBiquadFilter(),gain=c.createGain();
        filter.frequency.value=type?235:hz;gain.gain.value=0;
        source.connect(filter).connect(gain).connect(out);source.start();
        return {source,gain:gain.gain,filter:filter.frequency};
      };
      this.air=loop(425);this.rain=loop(7300);this.motor=loop(53,'triangle');this.hum=loop(85,'sine');
      this.update(null);
    }
    note(hz,to,life,level,type='sine',pan=0,offset=0){
      const c=this.ctx;
      if(!c||this.muted||!level||c.state==='suspended')return;
      const t=c.currentTime+offset;
      const gain=c.createGain(),source=hz?c.createOscillator():c.createBufferSource();
      let tail=source;
      if(hz){
        source.type=type;source.frequency.setValueAtTime(hz,t);
        source.frequency.exponentialRampToValueAtTime(to,t+life*.8);
      }else{
        source.buffer=this.noise;tail=c.createBiquadFilter();tail.frequency.value=to;source.connect(tail);
      }
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(Math.max(.00015,level),t+Math.min(.12,life*.07));
      gain.gain.exponentialRampToValueAtTime(.0001,t+life);
      const stereo=c.createStereoPanner();stereo.pan.value=E.clamp(pan,-1,1);
      tail.connect(gain).connect(stereo);stereo.connect(this.out);stereo.connect(this.echo);
      source.start(t);source.stop(t+life+.02);
    }
    event(e,p) {
      if(!this.ctx)return;
      const a=e.a||e,d=a.x==null?0:E.distance(a,p);
      const pan=d?((a.x-p.x)*Math.cos(p.yaw)+(a.z-p.z)*Math.sin(p.yaw))/d:0;
      const level=1/(1+d*.065);
      const n=(a,b,c,v,type='sine',t=0)=>this.note(a,b,c,v*level,type,pan,t);
      if(e.type==='beam') {
        if(!e.own&&this.ctx.currentTime-this.lastBeam<.052)return;
        this.lastBeam=this.ctx.currentTime;
        n(0,2600,.17,.54);n(175,46,.21,.48);n(e.side>0?660:380,81,.16,.19,'triangle');
      } else if(e.type==='burst'){
        n(0,880,1.7,1.5);n(104,28,1.45,.95);n(0,2450,.5,.6);n(61,32,1.8,.26,'sine',.14);
      } else if(e.type==='launch'&&e.star){
        n(192,940,.65,.26,'sine');n(1540,112,1.33,.27,'triangle',.26);n(85,37,1.01,.52);
      } else if(e.type==='launch'){n(0,1250,.66,.36);n(620,92,.74,.21,'triangle');}
      else if(e.type==='damage'){n(0,460,.3,.52);n(125,82,.19,.27);}
      else if(e.type==='hit')n(1150,930,.11,.09);
      else if(e.type==='ride')n(90,480,.68,.18,'triangle');
      else if(e.type==='order'||e.type==='end'){
        [196,293.66,392,587.33].forEach((h,i)=>n(h,h,1,.22,'triangle',i*.12));
      }else if(e.type==='notice')n(698,880,.24,.08);
    }
    update(g,paused=false){
      const c=this.ctx;if(!c)return;
      const t=c.currentTime,p=g?.p,speed=p?Math.hypot(p.vx,p.vz):0;
      const adjust=(a,v)=>a.setTargetAtTime(v,t,.12);
      adjust(this.out.gain,this.muted||document.hidden?0:this.volume*(paused?.32:1));
      adjust(this.air.gain,(.09+speed*.008)*(g?.room?.26:1));adjust(this.air.filter,410+speed*25+Math.sin(t*.6)*110);
      adjust(this.rain.gain,g?.weather===1?(g.room?.021:.075):0);
      adjust(this.motor.gain,p?.mode?.12:0);adjust(this.hum.gain,p?.mode?.065:0);
      adjust(this.motor.source.frequency,35+speed*3);adjust(this.hum.source.frequency,70+speed*4);
      if(!paused&&p&&!p.mode&&speed>1&&!p.lift&&t>this.foot){
        this.foot=t+2.13/speed;this.note(0,g.room?470:g.weather===2?2200:680,.22,.31);this.note(g.room?160:102,49,.11,.11);
      }
      if(this.muted||paused||t<this.beat)return;
      const active=g?.phase==='active',step=active?.405:.76;
      this.beat=t+step;
      const i=this.index=(this.index||0)%32;
      const root=[73.42,58.27,65.41,55][Math.floor(i/8)];
      const pitch=root*[4,6,8,6,4,3,4.5,6][i%8];
      if(i%4===0){
        this.note(root,root,step*7,.225*this.music,'triangle');
        this.note(root*1.5,root*1.502,step*8,.116*this.music);
      }
      if(i%2===0||i%7===0){
        this.note(pitch,pitch*.999,step*4,.17*this.music,'sine',Math.sin(i)*.45);
        this.note(pitch*2,pitch*2,.6,.046*this.music,'triangle');
      }
      if(active&&i%2===0)this.note(103,38,.5,.32*this.music);
      this.index++;
    }
  }
  E.Sound=Sound;
})(Ember);
