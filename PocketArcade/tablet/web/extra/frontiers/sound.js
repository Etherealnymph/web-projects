/* Two independent buses. Only the active match owns an audio context. */
'use strict';
(() => {
const bank={
  select:[620,980,.07,.065], loot:[480,1550,.22,.105], alarm:[285,204,.25,.11],
  burst:[140,39,.135,.19,2200], distant:[110,42,.085,.045,1050],
  hit:[172,49,.10,.13,620], thud:[117,24,.29,.27,990], blast:[98,28,.45,.27,1900],
  slip:[310,79,.19,.06,3700], slash:[800,100,.15,.056,4900], parry:[1840,930,.23,.15,5300],
  magic:[360,1280,.37,.1,2500], spawn:[630,430,.17,.095,1350], strike:[295,128,.11,.068,1600],
  banner:[349,698,.31,.115], shield:[844,491,.14,.1,3700], click:[240,395,.08,.065,1700]
};
class Mix {
  constructor(base,fx,music){
    this.base=base; this.fx=fx; this.level=music; this.volume=1; this.clips={}; this.index=0; this.pause=false;
    this.last={}; this.voices=0;
  }
  start(){
    if(this.closed)return;
    try{
      if(!this.ctx){
        const ctx=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
        const limiter=ctx.createDynamicsCompressor();
        limiter.threshold.value=-11;limiter.ratio.value=5;limiter.connect(ctx.destination);
        this.bgm=ctx.createGain();this.bgm.connect(limiter);
        this.effects=ctx.createGain();this.effects.connect(limiter);
        this.noise=ctx.createBuffer(1,Math.ceil(.5*ctx.sampleRate),ctx.sampleRate);
        let buf=this.noise.getChannelData(0);
        for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1;
        this.mix();
      }
      if(!this.pause&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
    }catch{}
  }
  mix(){
    if(this.ctx){
      this.bgm.gain.setTargetAtTime(this.level*this.volume*.82,this.ctx.currentTime,.09);
      this.effects.gain.setTargetAtTime(this.fx?1:0,this.ctx.currentTime,.015);
    }
    if(this.element)this.element.volume=Math.min(1,this.level*this.volume*.82);
  }
  duck(v){if(v!==this.volume){this.volume=v;this.mix()}}
  enable(enabled,volume){
    this.fx=enabled;this.level=volume;this.mix();
    if(volume>0&&this.wanted&&this.active!==this.wanted)this.track(this.wanted);
  }
  track(name){
    if(this.closed)return;
    this.start();this.wanted=name;
    if(!this.level){
      if(this.active!==name){
        this.index++;this.active=null;this.fade();this.stopMedia();
      }
      return;
    }
    if(this.active===name)return;
    this.active=name;
    const id=++this.index, url=this.base+'music/'+name+'.mp3';
    if(location.protocol==='file:'||!this.ctx){this.media(url);return}
    if(!this.clips[name])this.clips[name]=fetch(url).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
      .then(b=>this.ctx.decodeAudioData(b));
    this.clips[name].then(b=>{
      if(this.closed||this.index!==id)return;
      const c=this.ctx,now=c.currentTime,source=c.createBufferSource(),gain=c.createGain();
      source.buffer=b;source.loop=true;source.connect(gain);gain.connect(this.bgm);
      gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(1,now+.72);
      this.fade();source.start();this.current={source,gain};this.stopMedia();
    }).catch(()=>{if(!this.closed&&this.index===id)this.media(url)});
  }
  fade(){
    if(!this.current)return;
    const {source,gain}=this.current,t=this.ctx.currentTime;
    gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,.21);
    source.onended=()=>{source.disconnect();gain.disconnect()};
    source.stop(t+1.2);this.current=null;
  }
  stopMedia(){if(this.element){this.element.onerror=null;this.element.pause();this.element.removeAttribute('src');this.element.load();this.element=null}}
  media(url){
    this.fade();this.stopMedia();this.element=new Audio(url);this.element.loop=true;
    const song=this.element;
    song.onerror=()=>{if(this.element===song&&!this.closed){this.active=null;delete this.clips[this.wanted];this.stopMedia()}};
    this.mix();if(!this.pause)song.play().catch(()=>{});
  }
  suspend(on){
    this.pause=on;
    if(this.ctx&&!this.closed)(on?this.ctx.suspend():this.ctx.resume()).catch(()=>{});
    if(this.element){if(on)this.element.pause();else this.element.play().catch(()=>{})}
  }
  play(key,pan=0){
    if(!this.fx||!this.ctx||this.closed||this.pause||this.voices>14)return;
    const c=this.ctx,t=c.currentTime;
    if(this.last[key]!=null&&t-this.last[key]<.034)return;
    this.last[key]=t;this.voices++;
    const [a,b,len,vol,cut]=bank[key]||bank.click;
    const gain=c.createGain(),osc=c.createOscillator();
    if(pan&&c.createStereoPanner){
      const stereo=c.createStereoPanner();stereo.pan.value=Math.max(-.85,Math.min(.85,pan));gain.connect(stereo);stereo.connect(this.effects);
    }else gain.connect(this.effects);
    osc.type=cut?'triangle':'sine';osc.frequency.setValueAtTime(a,t);
    osc.frequency.exponentialRampToValueAtTime(b,t+len);osc.connect(gain);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.004);
    gain.gain.exponentialRampToValueAtTime(.0001,t+len);
    if(cut){
      const src=c.createBufferSource(),filter=c.createBiquadFilter();
      filter.type='bandpass';filter.Q.value=.47;filter.frequency.setValueAtTime(cut,t);
      filter.frequency.exponentialRampToValueAtTime(cut*.22,t+len);
      src.buffer=this.noise;src.connect(filter);filter.connect(gain);src.start(t);src.stop(t+len);
    }
    osc.onended=()=>{this.voices--;gain.disconnect()};osc.start(t);osc.stop(t+len+.01);
  }
  dispose(){this.closed=true;this.stopMedia();this.index++;this.clips={};if(this.ctx)this.ctx.close().catch(()=>{});}
}
window.FrontierMix=Mix;
})();