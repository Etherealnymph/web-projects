/* Layered stereo ambience, motor harmonics and an original adaptive score.
   All note times are on the audio clock. No fetching, timers or per-frame buffers. */
(function(){
  'use strict';
  const MW=window.MW;
  const chords=[
    [38,57,61,64,66,69], [33,52,59,61,64,71], [35,54,57,62,66,69], [31,50,57,59,62,66],
    [38,54,57,61,64,69], [40,55,59,62,66,71], [31,54,57,59,62,69], [33,52,57,59,61,64]
  ];
  const melody=[4,2,5,3,4,1,3,2,5,2,4,3,2,1,3,4];
  const pitch=n=>440*Math.pow(2,(n-69)/12);
  const {clamp}=MW;

  function floorType(world,p){
    if(p.inWater)return 'water';
    const {x,y,z}=p.pos;
    const block=world?.getBlock?.(x,y-.12,z);
    if(block?.t===MW.BLOCK_TYPES.WATER)return 'water';
    if(world?.district?.contact(x,y-.086,z,.06,.07))return 'wood';
    const color=block?.c ?? world?.mapSampleAt?.(x,z)?.c;
    if(color==null)return 'stone';
    const r=color>>16&255,g=color>>8&255,b=color&255;
    if(g>r*1.07 && g>b*1.12)return 'grass';
    if(r>g*1.18 && g>b*1.16 && r<196)return 'wood';
    if(r>b*1.22 && g>b*1.16 && r>180)return 'sand';
    return 'stone';
  }
  function shelter(world,p){
    const {x,y,z}=p.pos;
    for(let i=2;i<=9;i++)if(world.getBlock?.(x,y+i,z) || world.district?.contact(x,y+i,z,.08,.9))return true;
    return false;
  }
  class Soundscape{
    constructor(sfx){
      this.sfx=sfx;
      const c=this.ctx=sfx.ctx;
      this.bus=(to,g=0)=>{
        const node=c.createGain();node.gain.value=g;node.connect(to);return node;
      };
      this.score=this.bus(sfx.master);
      this.outside=this.bus(sfx.master);
      this.motor=this.bus(sfx.master);
      this.room=this.bus(sfx.master);
      this.sends=[];
      // Soft, stereo early reflections. No feedback path or long tail on pause.
      if(c.createDelay && c.createStereoPanner){
        for(const [source,out,time,side,gain] of [
          [sfx.effects,this.room,.027,-.57,.22],[sfx.effects,this.room,.052,.65,.14],
          [this.score,sfx.master,.245,-.45,.23],[this.score,sfx.master,.375,.55,.13]]){
          const delay=c.createDelay(1),pan=c.createStereoPanner(),filter=c.createBiquadFilter();
          delay.delayTime.value=time;pan.pan.value=side;filter.frequency.value=2800;
          source.connect(delay);delay.connect(filter);filter.connect(pan);pan.connect(this.bus(out,gain));
          this.sends.push(delay);
        }
      }
      this.wind=[-.77,.77].map((side,i)=>{
        const src=c.createBufferSource(),f=c.createBiquadFilter(),gain=this.bus(this.outside);
        src.buffer=sfx.noiseBuffer;src.loop=true;src.playbackRate.value=i ? .938:1.037;
        f.type='bandpass';f.frequency.value=440;f.Q.value=.57;
        src.connect(f);
        if(c.createStereoPanner){
          const pan=c.createStereoPanner();pan.pan.value=side;f.connect(pan);pan.connect(gain);
        }else f.connect(gain);
        src.start(0,i*1.37);
        return {src,f,gain};
      });
      // Band-limited partials for combustion pulses, prop blades and soft piano attacks.
      const wave=partials=>c.createPeriodicWave(new Float32Array(partials.length),Float32Array.from(partials));
      this.piano=wave([0,1,.34,.11,.053,.016,.015]);
      this.hub=c.createOscillator();
      this.hub.setPeriodicWave(wave([0,.54,.21,.57,.19,.29,.41,.16,.086,.12,.07,.08,.17]));
      this.hub.connect(this.motor);this.hub.start();
      this.nextBird=0;
      this.nextSample=-1;
      this.lastMix=-1;
      this.voices=new Set();
    }
    note(hz,start,duration,loudness,pan,output=this.score,slide=0){
      if(this.voices.size>=24)return;
      const c=this.ctx,osc=c.createOscillator(),g=c.createGain(),side=c.createStereoPanner?.();
      if(!slide)osc.setPeriodicWave(this.piano);
      osc.frequency.setValueAtTime(hz,start);
      if(slide)osc.frequency.exponentialRampToValueAtTime(slide,start+duration*.82);
      g.gain.setValueAtTime(0,start);
      g.gain.linearRampToValueAtTime(loudness,start+Math.min(.026,duration/5));
      g.gain.exponentialRampToValueAtTime(.0001,start+duration);
      osc.connect(g);
      if(side){side.pan.value=pan;g.connect(side);side.connect(output);}else g.connect(output);
      this.voices.add(osc);
      osc.onended=()=>{osc.disconnect();g.disconnect();side?.disconnect();this.voices.delete(osc);};
      osc.start(start);osc.stop(start+duration+.015);
    }
    music(t,race,night){
      if(this.sfx.musicVolume===0)return;
      const beat=race ? .278:night ? .51:.428;
      if(!this.nextBeat||this.nextBeat<t-.05)this.nextBeat=t+.035;
      while(this.nextBeat<t+.48){
        const i=this.beatIndex++%64, chord=chords[Math.floor(i/8)], k=i%8, at=this.nextBeat;
        if(k===0){
          this.note(pitch(chord[0]),at,beat*9,.25,-.06);
          this.note(pitch(chord[2]),at+.04,beat*7,.116,.38);
          this.note(pitch(chord[3]),at+.086,beat*7,.074,-.38);
        }
        if(race || k===0 || k===3 || k===5 || k===6 && !night){
          const tone=chord[melody[i%16]];
          this.note(pitch(tone),at,beat*4.3,k%2 ? .068:.14,k%2?-.28:.25);
          if(k===3 || k===6 && race)this.note(pitch(tone+12),at+.012,beat*3,.053,-.25);
        }
        this.nextBeat+=beat;
      }
    }
    update(game){
      const s=this.sfx,t=this.ctx.currentTime, f=game.state==='flight'?game.airRace.sim:null;
      if(!this.running){
        this.running=true;this.beatIndex=f?f.index*16:0;this.nextBeat=0;this.nextSample=-1;
        this.nextBird=t+1.4;this.lastMix=-1;this.boosting=false;
      }
      if(t-this.lastMix<.032)return;
      this.lastMix=t;
      const p=game.player, wet=!f && ['rain','storm'].includes(game.weather),night=!f&&game.skyPreset==='night';
      const v=f?null:game.inVehicle;
      const speed=f?f.speed/54:v?Math.min(1.5,Math.abs(v.currentSpeed||0)/Math.max(1,v.speed||20)):0;
      if(t>=this.nextSample && p && !f){
        this.nextSample=t+.14;
        this.indoor=shelter(game.world,p);
        s.surface=floorType(game.world,p);
      }
      const inside=!f&&this.indoor,water=!f&&p?.inWater;
      const skim=f?clamp(1-(f.y-2)/27,0,1):water?1:(game.world?.meta?.waterLevel??-Infinity)>p?.pos.y-9 ? .45:0;
      const mix=(param,to,slew=.12)=>param.setTargetAtTime(to,t,slew);
      const wind=(wet ? .184:.04)+speed*.103+skim*.094;
      this.wind.forEach(({gain,f:filter},i)=>{
        const sway=Math.sin(t*(i?1.24:.92)+i*3.8);
        mix(gain.gain,wind*(1+.21*sway+(i?1:-1)*(f?f.bank*.26:0)),.21);
        mix(filter.frequency,water?590:wet?2700:370+speed*1350+skim*510+sway*125,.31);
      });
      mix(this.outside.gain,s.volumes.ambience*(inside ? .17:1),.16);
      mix(this.room.gain,inside ? .86:0);
      mix(this.hub.frequency,(f?30:v?.type==='drone'?78:22)+speed*(f?26:33)+(f?.boosting?5:0),.09);
      mix(this.motor.gain,(v||f)?s.volumes.engine*(.062+.065*speed+(f?.boosting ? .046:0)):0);
      mix(this.score.gain,s.musicVolume*(water ? .48:1),.28);
      if(f?.boosting&&!this.boosting){
        s.noise(.47,'bandpass',870,.155,-.4);s.tone(105,.4,'sine',.062,285,.38);
      }
      this.boosting=f?.boosting;
      if(!f && !inside && !v && !wet && !water && t>=this.nextBird && s.volumes.ambience>0){
        const freq=(night?2970:1620)+Math.random()*530,side=Math.random()*1.65-.83;
        for(let i=0;i<3;i++)this.note(freq*(1+i*.05),t+.02+i*(night ? .095:.154),night ? .062:.115,night ? .016:.034,side,this.outside,freq*(night?1.1:i===2 ? .82:1.44));
        this.nextBird=t+4+Math.random()*9;
      }
      this.music(t,f&&!f.free,night);
    }
    stop(){
      if(!this.running)return;
      this.running=false;
      const t=this.ctx.currentTime;
      for(const bus of [this.motor,this.outside,this.room,this.score])bus.gain.setTargetAtTime(0,t,.034);
      for(const osc of this.voices)osc.stop(t+.13);
    }
  }
  MW.Soundscape=Soundscape;
  MW.floorType=floorType;
})();
