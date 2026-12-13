/* A small stereo instrument. All timing is in the AudioContext clock. */
(function () {
  'use strict';
  let ctx, master, fx, music, echo, loop, cursor=0, beat=0, lastKey=0, suspended=false;
  const options={sound:true,fxVolume:72,musicVolume:0};
  const hz=n=>440*Math.pow(2,(n-69)/12);
  function gain(bus,to,time=.025) {
    bus.gain.setTargetAtTime(to,ctx.currentTime,time);
  }
  function unlock() {
    if (!options.sound || document.hidden) return;
    if(!ctx) {
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio) return;
      try {
        ctx=new Audio();
        const limit=ctx.createDynamicsCompressor();
        limit.threshold.value=-13;limit.knee.value=12;limit.ratio.value=5;
        master=ctx.createGain();master.connect(limit).connect(ctx.destination);
        fx=ctx.createGain();music=ctx.createGain();
        fx.connect(master); music.connect(master);
        echo=ctx.createDelay(.5);echo.delayTime.value=.21;
        const tone=ctx.createBiquadFilter();tone.frequency.value=2300;
        const tail=ctx.createGain();tail.gain.value=.19;
        echo.connect(tone).connect(tail).connect(echo);tail.connect(fx);
        fx.gain.value=options.fxVolume/100;
        music.gain.value=options.musicVolume/100;
        master.gain.value=0;
        mix();
      } catch (_) {ctx=null;return}
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function note(bus,t,n,vol,duration,wave='sine',pan=0,bend=0,send=false){
    const osc=ctx.createOscillator(), env=ctx.createGain();
    osc.type=wave;osc.frequency.value=hz(n);
    if(bend)osc.frequency.exponentialRampToValueAtTime(hz(n+bend),t+duration*.65);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(vol,t+Math.min(.012,duration/5));
    env.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(env);
    if(ctx.createStereoPanner) {
      const p=ctx.createStereoPanner();p.pan.value=pan;env.connect(p).connect(bus);
    } else env.connect(bus);
    if(send) env.connect(echo);
    osc.start(t);osc.stop(t+duration+.01);
  }
  function pluck(t,key,pan,vol=1){
    note(fx,t,key,.20*vol,.54,'sine',pan,0,true);
    note(fx,t,key+12.03,.065*vol,.23,'triangle',pan);
    note(fx,t,key+19,.04*vol,.13,'sine',pan);
  }
  function schedule(){
    const chords=[[50,57,61,64],[45,52,57,61],[47,54,57,62],[43,50,57,59]];
    if(cursor<ctx.currentTime)cursor=ctx.currentTime+.03;
    while(cursor<ctx.currentTime+.23){
      const chord=chords[Math.floor(beat/8)%4], slot=beat%8;
      if(!slot) {
        note(music,cursor,chord[0]-12,.17,3.7);
        chord.slice(1).forEach((key,i)=>note(music,cursor+i*.07,key,.07,3.3,'sine',i*.4-.4));
      }
      if(slot!==3 && slot!==7) {
        const key=chord[[0,2,1,3,2,3,1,2][slot]]+12;
        note(music,cursor,key,.092,1.05,'sine',slot%2?.3:-.24);
        note(music,cursor,key+12,.016,.38,'triangle',.19);
      }
      if(slot===7 && beat%16===15) note(music,cursor,beat%32===15?76:78,.044,1.35);
      cursor+=60/84/2;beat++;
    }
  }
  function mix(){
    if(!ctx)return;
    const audible=options.sound&&!document.hidden&&!suspended;
    gain(master,audible?.88:0,.012);
    gain(fx,options.fxVolume/100);
    gain(music,options.musicVolume/100);
    if(audible&&options.musicVolume>0){
      if(!loop){schedule();loop=setInterval(schedule,110)}
    }else{clearInterval(loop);loop=null}
    if(document.hidden&&ctx.state==='running')ctx.suspend().catch(()=>{});
    if(!document.hidden && audible && ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function play(id,combo=0){
    if(suspended||document.hidden||!options.sound||!options.fxVolume)return;
    unlock();if(!ctx)return;
    const t=ctx.currentTime+.008;
    if(id==='type'||id==='click'){
      if(t-lastKey<.034&&lastKey)return;
      lastKey=t;const key=id==='type'?79:68;
      note(fx,t,key,.08,.084,'sine',0,-4);note(fx,t,key-12,.048,.053,'triangle',0,-6);
    } else if(id==='bad'){
      note(fx,t,57,.15,.36,'triangle',-.15,-2);note(fx,t+.115,52,.15,.44,'sine',.13,-3);
    } else if(id==='tick'){
      note(fx,t,81,.09,.131,'sine',0,-1);
    } else {
      const keys=id==='win'?[62,66,69,74,78,81]:id==='hint'?[76,74]:id==='move'?[64,69]:combo>=3?[69,74,78,81]:[66,69,74];
      keys.forEach((k,i)=>pluck(t+i*(id==='win'?.104:.079),k,(i/(keys.length-1)-.5)*.65,id==='hint'?.57:.85));
    }
  }
  function configure(p){
    for(const k of ['fxVolume','musicVolume'])options[k]=Number.isFinite(+p[k])?Math.max(0,Math.min(100,+p[k])):options[k];
    options.sound=!!p.sound;mix();
  }
  document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
  document.addEventListener('keydown',unlock,true);
  document.addEventListener('visibilitychange',mix);
  window.CampSound={configure,unlock,play,pause(v){suspended=v;mix()}};
})();
