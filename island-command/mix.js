// This local copy travels with the game, including when launched over file://.
(() => {
  'use strict';
  const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
  const hz=midi=>440*2**((midi-69)/12);
  const levels={musicLevel:68,fxLevel:85,worldLevel:72,motionLevel:76};
  const colors={
    key:[1,.29,.15,.045,.055,.009,.013], bass:[1,.43,.18,.09,.07,.036],
    velvet:[1,.47,.24,.145,.091,.046,.028,.009,.007],
    horn:[.61,1,.62,.33,.16,.1,.048,.019,.01],
    motor:[.46,1,.24,.47,.21,.24,.2,.08,.12,.16,.05,.08,.03,.04,.035,.06],
    blade:[.22,.24,.14,.4,.23,.58,.21,.32,.17,.18,.13,.18,.08,.09,.07],
  };
  class SoundStage {
    constructor(bpm){
      this.bpm=bpm;
      this.enabled=true; this.music=true;
      this.mix={...levels}; this.activity=0; this.nowPlaying=false;
      this.step=0; this.next=0; this.last=-1; this.transients=new Map();
      this.previewUntil=0;
      document.addEventListener('visibilitychange',()=>this.power());
      window.addEventListener('pagehide',()=>this.power(false));
      window.addEventListener('pageshow',()=>this.power());
    }
    get time(){return this.ctx?.currentTime||0;}
    gain(value,dest){
      const n=this.ctx.createGain();n.gain.value=value;n.connect(dest);return n;
    }
    smooth(param,v,seconds=.05){
      if(Math.abs(v-(this.targets.get(param)??Infinity))<1e-5)return;
      this.targets.set(param,v);
      param.setTargetAtTime(v,this.time,seconds);
    }
    power(visible=!document.hidden){
      const c=this.ctx;
      if(!c)return;
      clearTimeout(this.sleep);
      if(this.enabled&&visible){
        if(c.state!=='running')c.resume().catch(()=>{});
        this.master.gain.setTargetAtTime(.82,c.currentTime,.016);
        if(!this.timer)this.timer=setInterval(()=>this.pump(),65);
        this.pump();
      }else{
        this.master.gain.setTargetAtTime(0,c.currentTime,.008);
        clearInterval(this.timer);this.timer=0;
        this.sleep=setTimeout(()=>c.suspend().catch(()=>{}),95);
      }
    }
    unlock(){
      if(!this.enabled||document.hidden)return;
      if(this.ctx){if(this.ctx.state!=='running')this.power();return;}
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      try{
        const c=this.ctx=new Context({latencyHint:'interactive'});
        this.targets=new WeakMap();
        const limit=c.createDynamicsCompressor();
        limit.threshold.value=-15;limit.knee.value=10;limit.ratio.value=5;
        limit.attack.value=.003;limit.release.value=.19;
        this.master=this.gain(0,c.destination);limit.connect(this.master);
        const hp=c.createBiquadFilter();hp.type='highpass';hp.Q.value=.62;hp.frequency.value=28;hp.connect(limit);
        this.bed=this.gain(1,hp);
        for(const key of Object.keys(levels)){
          const output=key==='motionLevel'||key==='worldLevel'?this.bed:hp;
          this[key]=this.gain(this.mix[key]/100,output);
        }
        this.score=this.gain(0,this.musicLevel);
        this.fx=this.fxLevel;
        this.scene=this.gain(0,this.worldLevel);
        this.movement=this.gain(0,this.motionLevel);
        this.waves={};
        for(const [key,partials] of Object.entries(colors)){
          const s=new Float32Array([0,...partials]);
          this.waves[key]=c.createPeriodicWave(new Float32Array(s.length),s);
        }
        // Uncorrelated left/right wash, with a long loop and independent start offsets.
        this.noise=c.createBuffer(1,Math.floor(c.sampleRate*3.73),c.sampleRate);
        const buf=this.noise.getChannelData(0);
        for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1;
        // Two dark, tempo-related delay taps leave the motor and close Foley dry.
        for(const [side,length] of [[-.74,.75],[.74,1]]){
          const delay=c.createDelay(1);delay.delayTime.value=60/this.bpm*length;
          const low=c.createBiquadFilter();low.frequency.value=2500;low.Q.value=.25;
          const pan=c.createStereoPanner();pan.pan.value=side;
          this.score.connect(this.gain(.145,delay));
          delay.connect(low);low.connect(pan);pan.connect(hp);
          low.connect(this.gain(.22,delay));
        }
        this.build();
        this.power();
      }catch(err){
        console.warn('音频初始化失败',err);
        this.ctx?.close().catch(()=>{});this.ctx=null;
      }
    }
    set(enabled,music,prefs){
      const changed=this.enabled!==enabled;
      this.enabled=enabled;this.music=music;
      for(const name of Object.keys(levels)){
        this.mix[name]=Number.isFinite(prefs[name])?clamp(prefs[name],0,100):levels[name];
        if(this.ctx)this.smooth(this[name].gain,this.mix[name]/100,.024);
      }
      if(this.ctx){
        if(changed)this.power();
        if(enabled)this.pump();
      }
    }
    controls(prefs,save,label){
      const host=document.getElementById('mix');
      const titles={musicLevel:'配乐',fxLevel:'事件音效',worldLevel:'环境',motionLevel:label};
      for(const [name,title] of Object.entries(titles)){
        const row=document.createElement('label');
        row.innerHTML='<span>'+title+'</span><input type="range" min="0" max="100" step="1" id="'+name+'"><output></output>';
        const slider=row.querySelector('input'),out=row.querySelector('output');
        slider.value=this.mix[name];out.value=slider.value+'%';
        slider.oninput=()=>{
          this.unlock();
          prefs[name]=+slider.value;out.value=slider.value+'%';
          this.set(this.enabled,this.music,prefs);save();
        };
        slider.onchange=()=>{if(this.enabled)this.preview(name);};
        host.append(row);
      }
    }
    preview(key){
      if(!this.ctx||!this.enabled)return;
      if(key==='musicLevel'){
        if(!this.music)return;
        this.previewUntil=this.time+3;this.pump();
      }else if(key==='worldLevel'){
        this.hiss(this.worldLevel,850,290,.35,1.1,0,-.28,.16);
        this.hiss(this.worldLevel,1750,500,.21,.9,.14,.38,.13);
      }else if(key==='motionLevel'){
        this.tone(this.motionLevel,67,.16,.65,'motor',0,-.15,152,.06);
      }else this.sound('select');
    }
    source(wave,freq){
      const c=this.ctx;
      if(wave==='noise'){
        const s=c.createBufferSource();s.buffer=this.noise;s.loop=true;return s;
      }
      const s=c.createOscillator();
      if(this.waves[wave])s.setPeriodicWave(this.waves[wave]);else s.type=wave;
      s.frequency.value=freq;return s;
    }
    // Persistent sources are retuned in place at 30 Hz, never recreated per frame.
    layer(dest,wave,filter='lowpass',q=.55){
      const c=this.ctx,source=this.source(wave,70);
      const eq=c.createBiquadFilter(),pan=c.createStereoPanner(),amp=this.gain(0,dest);
      eq.type=filter;eq.Q.value=q;
      source.connect(eq);eq.connect(pan);pan.connect(amp);
      source.start(0,wave==='noise'?Math.random()*3.7:0);
      return (volume,freq,cutoff,position=0,lag=.09)=>{
        this.smooth(amp.gain,volume,lag);
        this.smooth(pan.pan,clamp(position,-1,1),lag);
        this.smooth(eq.frequency,cutoff,lag);
        if(source.frequency)this.smooth(source.frequency,freq,lag*.73);
      };
    }
    one(dest,wave,start,end,peak,duration,delay,pan,attack,sustain,q){
      if(!this.enabled||!this.ctx||document.hidden||peak<=0)return;
      const c=this.ctx,t=c.currentTime+Math.max(0,delay),noise=wave==='noise';
      const src=this.source(wave,start),amp=c.createGain(),stereo=c.createStereoPanner();
      stereo.pan.value=clamp(pan,-1,1);
      let pitch=src.frequency;
      if(noise){
        const eq=c.createBiquadFilter();eq.type='bandpass';eq.Q.value=q;
        pitch=eq.frequency;src.connect(eq);eq.connect(amp);
      }else src.connect(amp);
      pitch.setValueAtTime(start,t);
      if(start!==end)pitch.exponentialRampToValueAtTime(end,t+duration*.78);
      const g=amp.gain;
      g.setValueAtTime(0,t);g.linearRampToValueAtTime(peak,t+attack);
      const release=t+Math.max(attack,duration*sustain);
      if(release>t+attack)g.linearRampToValueAtTime(peak*.72,release);
      g.exponentialRampToValueAtTime(Math.max(.00001,peak*.003),t+duration);
      g.linearRampToValueAtTime(0,t+duration+.012);
      amp.connect(stereo);stereo.connect(dest);
      src.start(t,noise?Math.random()*3.7:0);src.stop(t+duration+.02);
      src.onended=()=>{src.disconnect();amp.disconnect();stereo.disconnect();};
    }
    tone(dest,f,v,d,w='sine',delay=0,pan=0,end=f,attack=.006,sustain=0){
      this.one(dest,w,f,end,v,d,delay,pan,attack,sustain,0);
    }
    hiss(dest,f,end,v,d,delay=0,pan=0,attack=.004,q=.68){
      this.one(dest,'noise',f,end,v,d,delay,pan,attack,0,q);
    }
    chime(notes,pan=0,delay=.095,volume=.16){
      notes.forEach((n,i)=>{
        const f=hz(n);
        this.tone(this.fx,f,volume,.56,'key',i*delay,pan);
        this.tone(this.fx,f*2.003,volume*.19,.29,'sine',i*delay+.008,pan*.55);
      });
    }
    makeSpace(){
      const g=this.bed.gain,t=this.time;
      const current=g.value;
      g.cancelScheduledValues(t);
      g.setValueAtTime(current,t);
      g.setTargetAtTime(.54,t,.018);
      g.setTargetAtTime(1,t+.22,.13);
    }
    canPlay(name,gap=.055){
      if(!this.ctx||!this.enabled||document.hidden)return false;
      const t=this.time;
      if(t-(this.transients.get(name)??-2)<gap)return false;
      this.transients.set(name,t);return true;
    }
    mode(running,ambient,moving){
      if(!this.ctx)return;
      this.nowPlaying=running;
      this.smooth(this.scene.gain,ambient,.16);
      this.smooth(this.movement.gain,moving,moving?.095:.035);
      this.pump();
    }
    // The audio clock keeps the arrangement steady even on a slow graphics frame.
    pump(){
      if(!this.ctx||document.hidden||!this.enabled)return;
      const t=this.time,preview=t<this.previewUntil;
      const play=this.music&&(this.nowPlaying||preview)&&this.mix.musicLevel>0;
      this.smooth(this.score.gain,play?(preview?.78:1):0,play?.12:.045);
      if(!play)return;
      if(this.next<t-.06)this.next=t+.022;
      while(this.next<t+.22){
        this.compose(this.step++,Math.max(.002,this.next-t));
        this.next+=15/this.bpm;
      }
    }
  }
  SoundStage.hz=hz;
  SoundStage.clamp=clamp;
  window.SoundStage=SoundStage;
})();
