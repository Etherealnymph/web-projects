(function(root){
  'use strict';
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  class FlightSound{
    constructor(opts){
      this.opts=opts;this.ctx=null;this.active=false;this.beat=0;this.nextBeat=0;this.disabled=false;
    }
    init(context){
      const c=this.ctx=context;
      const compressor=c.createDynamicsCompressor();
      compressor.threshold.value=-17;compressor.knee.value=12;compressor.ratio.value=6;compressor.attack.value=.004;
      compressor.release.value=.18;compressor.connect(c.destination);
      this.fx=c.createGain();this.fx.connect(compressor);
      this.score=c.createGain();this.score.connect(compressor);
      this.hum=c.createGain();this.hum.connect(this.fx);this.hum.gain.value=0;
      this.engines=[];
      for(const [freq,wave] of [[47,'sine'],[70.4,'triangle']]){
        const o=c.createOscillator();o.type=wave;o.frequency.value=freq;o.connect(this.hum);o.start();this.engines.push(o);
      }
      this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);
      const data=this.noise.getChannelData(0),rng=RW.random(182);
      for(let i=0;i<data.length;i++)data[i]=rng()*2-1;
      this.mix(true);
    }
    unlock(){
      if(this.disabled)return;
      try{
        if(!this.ctx)this.init(new (window.AudioContext||window.webkitAudioContext)());
        if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
      }catch{this.disabled=true;}
    }
    mix(now=false){
      if(!this.ctx)return;
      const mute=this.opts.muted,sec=this.ctx.currentTime;
      for(const [node,v] of [[this.fx,this.opts.volume*.0054],[this.score,this.opts.music*.0051]]){
        const to=mute?0:v;
        if(now)node.gain.value=to;
        else node.gain.setTargetAtTime(to,sec,.025);
      }
    }
    play(active){
      if(!this.ctx)return;
      if(active&&!this.active)this.nextBeat=this.ctx.currentTime+.065;
      this.active=active;
      if(!active)this.hum.gain.setTargetAtTime(0,this.ctx.currentTime,.085);
    }
    tone(f,to,len,vol,wave='sine',when=0,pan=0,music=false,attack=.005){
      const c=this.ctx;if(!c||this.opts.muted||vol<=0)return;
      const t=c.currentTime+when;
      const gain=c.createGain();gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(vol,t+Math.min(len*.3,attack));
      gain.gain.exponentialRampToValueAtTime(.0001,t+len);
      const target=music?this.score:this.fx;
      if(pan&&c.createStereoPanner){
        const pos=c.createStereoPanner();pos.pan.value=pan;gain.connect(pos).connect(target);
      }else gain.connect(target);
      let src,freq;
      if(wave==='noise'){
        const filter=c.createBiquadFilter();filter.type='bandpass';filter.Q.value=.72;
        freq=filter.frequency;src=c.createBufferSource();src.buffer=this.noise;src.loop=true;
        src.connect(filter).connect(gain);
      }else{
        src=c.createOscillator();src.type=wave;freq=src.frequency;src.connect(gain);
      }
      freq.setValueAtTime(f,t);freq.exponentialRampToValueAtTime(to,t+len*.89);
      src.start(t);src.stop(t+len+.01);
    }
    click(){
      this.tone(740,920,.082,.092,'triangle');
      this.tone(2200,1200,.068,.091,'noise');
    }
    events(events,p){
      if(!this.ctx||this.opts.muted||!this.opts.volume)return;
      let kills=0;
      for(const event of events){
        const {type,pos}=event;
        let pan=0,atten=1;
        if(pos){
          const offset=pos.clone().sub(p.pos),d=offset.length();
          pan=clamp(offset.dot(p.right)/Math.max(4,d),-.93,.93);
          atten=clamp(165/(d+85),.24,1);
        }
        const note=(f,end,t,v,w='sine',delay=0)=>this.tone(f,end,t,v*atten,w,delay,pan);
        switch(type){
          case 'fire':
            pan=.36*event.side;
            note(1160,91,.142,.125,'triangle');
            note(195,44,.127,.15);
            note(4500,580,.132,.115,'noise');break;
          case 'hit':
            if(!event.killed){note(1560,980,.061,.078,'sine');note(4800,2100,.056,.115,'noise');}break;
          case 'kill':{
            if(++kills>3)break;
            const big=event.kind==='core';
            note(460,42,big?2.5:1.15,.86,'noise');
            note(2300,91,big?1.4:.56,.5,'noise');
            note(104,24,big?2:.74,.72);
            if(big||event.kind==='heavy'){note(164,29,1.26,.63,'triangle',.23);note(3200,35,1.72,.5,'noise',.23);}
            const freq=524*2**(Math.min(12,event.combo*2)/12);
            note(freq,freq,.16,.132,'sine',.09);note(freq*1.5,freq*1.5,.26,.081,'sine',.16);break;
          }
          case 'missile':note(2300,360,.67,.61,'noise');note(90,660,.43,.15,'triangle');break;
          case 'locked':note(930,930,.11,.077);note(1395,1395,.125,.075,'sine',.075);break;
          case 'dash':pan=event.x*.67;note(370,2590,.25,.549,'noise');note(1940,78,.55,.49,'noise',.12);note(133,45,.75,.273);break;
          case 'hurt':note(event.shield?372:153,60,.46,.38,'triangle');note(1300,105,.52,.52,'noise');
            if(event.broken)for(let i=0;i<3;i++)note(605,427,.18,.15,'triangle',i*.18);
            break;
          case 'pulse':note(71,29,1.5,.88);note(2980,139,.88,.64,'noise');note(1450,82,1.2,.25,'triangle');break;
          case 'barrier':note(643,157,.54,.24,'triangle');note(1950,870,.38,.19,'noise');break;
          case 'parry':note(520,1318,.305,.26);note(1300,4200,.24,.31,'noise');break;
          case 'flyby':note(625,79,.66,.23,'triangle');note(1630,224,.74,.47,'noise');break;
          case 'enemyShot':note(event.torpedo?108:430,86,.23,event.torpedo?.23:.089,'triangle');break;
          case 'blast':note(710,67,.48,.31,'noise');break;
          case 'stage':note(99,41,.85,.35);note(132,264,.37,.097,'triangle');break;
          case 'laser':for(let i=0;i<4;i++)note(453,766,.245,.151,'triangle',i*.37);break;
          case 'beam':note(1250,82,.91,.88,'noise');note(252,53,1.16,.38,'sawtooth');break;
          case 'hot':note(350,187,.33,.14,'triangle');break;
          case 'breach':case 'clear':case 'win':case 'defeat':{
            const melody=type==='defeat'?[330,277,220,165]:type==='win'?[330,494,659,784,988,1318]:[523,659,784];
            melody.forEach((f,i)=>note(f,f,.69,.174,'triangle',i*.15));break;
          }
        }
      }
    }
    tick(game){
      if(!this.active||!this.ctx||this.opts.muted)return;
      const c=this.ctx,t=c.currentTime,p=game.player;
      this.hum.gain.setTargetAtTime(.036+p.boost*.036,t,.18);
      this.engines[0].frequency.setTargetAtTime(47+27*p.boost,t,.11);
      this.engines[1].frequency.setTargetAtTime(70.4+41*p.boost,t,.11);
      if(!this.opts.music)return;
      if(this.nextBeat<t-.22)this.nextBeat=t+.02;
      const intense=game.level===2||p.hull<38;
      while(this.nextBeat<t+.15){
        const i=this.beat++,n=i%16,b=i%64;
        const root=[55,43.654,65.406,48.999][Math.floor(b/16)];
        const dt=Math.max(0,this.nextBeat-t);
        const play=(freq,end,dur,amp,wave='sine',pan=0,attack=.009)=>this.tone(freq,end,dur,amp,wave,dt,pan,true,attack);
        if(n===0){
          for(const k of [2,3,4,6])play(root*k,root*k*.999,2.58,.067,'triangle',k%3?.45:-.45,.35);
        }
        if(n%4===0||n===14||intense&&n===7)play(134,36,.342,.51);
        if(n===4||n===12){play(3300,690,.31,.265,'noise',-.16);play(190,76,.13,.195,'triangle');}
        if(n%2===0||intense)play(7100,3999,n===6?.23:.081,.114,'noise',.39);
        if([0,3,5,6,8,11,14].includes(n)){
          const f=root*(n===6||n===14?2:1);play(f,f,.37,.243,'triangle');
        }
        if(n%2===1&&game.level>0||n%4===2){
          const f=root*[4,6,8,9,12,8,6,9][(i>>1)%8];play(f,f,.317,.084,'sine',Math.sin(i)*.7);
        }
        this.nextBeat+=intense?.112:.125;
      }
    }
  }
  root.FlightSound=FlightSound;
})(globalThis);
