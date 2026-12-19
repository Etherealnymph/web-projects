'use strict';
// Fixed-cadence capture of the same cockpit renderer and simulation as the app.
// The automated player supplies inputs only. Intermission cards are selected immediately.
const capture=(()=>{
  const game=new RW.Battle({difficulty:1}),pilot=new Pilot();
  const options={quality:'high',shake:true,cockpit:true,font:1,volume:70,music:40,muted:false};
  const sky=document.querySelector('#sky'),screen=document.querySelector('#hud');
  const view=new SpaceView(sky,options,game.rocks);
  const hud=new Display(screen,view,options);
  const output=document.createElement('canvas');
  output.width=sky.clientWidth;output.height=sky.clientHeight;
  const canvas=output.getContext('2d',{alpha:false});
  const audio=new OfflineAudioContext(2,48000*60,48000);
  let clock=0,frame=0;
  const mixer=new FlightSound(options);
  mixer.init(new Proxy(audio,{
    get(obj,name){
      if(name==='currentTime')return clock;
      const value=Reflect.get(obj,name,obj);
      return typeof value==='function'?value.bind(obj):value;
    }
  }));
  mixer.play(true);
  view.place(game,false);view.render(game,0);
  let section=game.stage;
  function draw(fps,encode=true){
    const dt=1/fps,events=[];
    clock=frame/fps;
    for(let k=0;k<120/fps;k++)events.push(...pilot.step(game));
    if(game.stage!==section){section=game.stage;view.place(game,false);}
    view.handle(events,game);hud.events(events);mixer.events(events,game.player);mixer.tick(game);
    view.render(game,dt);
    hud.draw(game,dt,{x:output.width*.5,y:output.height*.5});
    canvas.drawImage(sky,0,0);canvas.drawImage(screen,0,0);
    const state={frame:frame++,level:game.stage,phase:game.phase,points:game.score,kills:game.stats.kills};
    if(encode)state.image=output.toDataURL('image/jpeg',.95).split(',')[1];
    return state;
  }
  async function streamAudio(duration){
    const buf=await audio.startRendering();
    const n=Math.min(buf.length,Math.ceil((duration+.2)*buf.sampleRate));
    const ints=new Int16Array(n*2);
    for(let i=0;i<2;i++){
      const ch=buf.getChannelData(i);
      for(let k=0;k<n;k++)ints[2*k+i]=Math.round(32767*Math.max(-1,Math.min(1,ch[k])));
    }
    const bytes=new Uint8Array(ints.buffer);
    let string='';
    for(let i=0;i<bytes.length;i+=16384)string+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return btoa(string);
  }
  return {draw,streamAudio,png:()=>output.toDataURL('image/png').split(',')[1]};
})();
