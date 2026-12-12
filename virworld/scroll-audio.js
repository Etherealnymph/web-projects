const cueNames=['tea','cakes','fruit','cloth','market-a','market-b','market-c'];
const preferenceKey='virworld-ambient-enabled';
const bounded=(x,min,max)=>Math.max(min,Math.min(max,x));
const falloff=(d,range)=>Math.max(0,1-d/range)**2;

function audioPreference(){
  try { return localStorage.getItem(preferenceKey)!=='muted'; }
  catch { return true; }
}

function makeWaterBuffer(context) {
  const duration=8;
  const samples=Math.round(context.sampleRate*duration);
  const buffer=context.createBuffer(1,samples,context.sampleRate);
  const values=buffer.getChannelData(0);
  let previous=0,low=0,mid=0;
  for(let i=0;i<samples;i++) {
    const next=(Math.random()*2-1);
    low+=(next-low)*.078;
    mid+=(next-mid)*.27;
    const t=i/context.sampleRate;
    const ebb=.56+.15*Math.sin(t*Math.PI)+.12*Math.cos(t*Math.PI*1.75);
    values[i]=(.68*low+.32*mid+.14*(next-previous))*ebb;
    previous=next;
  }
  for(let at=.22;at<duration-.20;at+=.034+Math.random()*.14) {
    const offset=Math.floor(at*context.sampleRate);
    const length=Math.round((.027+Math.random()*.055)*context.sampleRate);
    const pitch=390+Math.random()*1100;
    const strength=.008+Math.random()*.027;
    for(let i=0;i<length;i++) {
      const progress=i/length;
      const seconds=i/context.sampleRate;
      const envelope=Math.sin(Math.PI*progress)*Math.exp(-progress*4);
      values[offset+i]+=Math.sin(2*Math.PI*pitch*seconds*(1-.27*progress))*envelope*strength;
    }
  }
  // Match the start and end of the loop without an audible seam.
  const join=Math.round(context.sampleRate*.04);
  for(let i=0;i<join;i++){
    const mix=i/join;
    values[i]=values[samples-join+i]*(1-mix)+values[i]*mix;
  }
  return buffer;
}

export function createScrollAudio(button) {
  const AudioContext=window.AudioContext??window.webkitAudioContext;
  let preference=audioPreference();
  let context,master,waterGain,waterPan,waterTone,murmur,calls;
  let nextBird=0,nextCall=0,activeId=null,samplePromise=null;
  let momentarilyQuiet=false;
  const voices=new Map(), chatterStreams=[];
  function setStatus() {
    const enabled=Boolean(preference&&context?.state==='running');
    button.disabled=!AudioContext;
    button.setAttribute('aria-pressed',String(enabled));
    button.setAttribute('aria-label',enabled?'关闭环境声':'开启环境声');
    button.title=enabled?'关闭环境声（M）':'开启环境声（M）';
    button.dataset.sound=enabled?'on':'off';
    button.querySelector('.audio-icon').textContent=enabled?'♪':'♩';
  }
  function graph() {
    context=new AudioContext();
    context.addEventListener('statechange',setStatus);
    master=context.createGain();
    master.gain.value=0;
    const compressor=context.createDynamicsCompressor();
    compressor.threshold.value=-22;compressor.ratio.value=3;
    master.connect(compressor).connect(context.destination);
    const source=context.createBufferSource();
    source.buffer=makeWaterBuffer(context);
    source.loop=true;
    source.loopEnd=source.buffer.duration-.04;
    waterTone=context.createBiquadFilter();
    waterTone.type='lowpass';waterTone.frequency.value=760;
    waterTone.Q.value=.32;
    waterGain=context.createGain();waterGain.gain.value=0;
    waterPan=context.createStereoPanner();
    source.connect(waterTone).connect(waterGain).connect(waterPan).connect(master);
    source.start();
    murmur=context.createGain();murmur.gain.value=0;
    calls=context.createGain();calls.gain.value=0;
    murmur.connect(master);calls.connect(master);
  }
  function gain(node,value,speed=.25) {
    node.gain.setTargetAtTime(value,context.currentTime,speed);
  }
  function silence() {
    if(!context) return;
    gain(master,0,.09);
  }
  function loadVoices() {
    samplePromise??=Promise.allSettled(cueNames.map(async name=>{
      const result=await fetch(new URL('./art/audio/'+name+'.wav',import.meta.url));
      if(!result.ok) throw new Error('无法载入画境音色 '+name);
      const clip=await context.decodeAudioData(await result.arrayBuffer());
      voices.set(name,clip);
    }));
    return samplePromise;
  }
  function startMurmur() {
    if(chatterStreams.length) return;
    const clips=cueNames.slice(4).map(name=>voices.get(name)).filter(Boolean);
    for(const [i,clip] of clips.entries()) {
      const layer=context.createBufferSource();
      layer.buffer=clip;layer.loop=true;
      layer.playbackRate.value=[.83,1.02,.92][i];
      const mask=context.createBiquadFilter();mask.type='bandpass';mask.Q.value=.57;
      mask.frequency.value=[425,640,570][i];
      const level=context.createGain();level.gain.value=[.22,.15,.11][i];
      const pan=context.createStereoPanner();pan.pan.value=(i-1)*.47;
      layer.connect(mask).connect(level).connect(pan).connect(murmur);
      layer.start(0,clip.duration*(i+1)*.17);chatterStreams.push(layer);
    }
  }
  function spatialDelta(x,z,y,heading,sourceX,sourceZ){
    const dx=sourceX-x,dz=sourceZ-z;
    const distance=Math.hypot(dx,dz,y*.75);
    return {distance,pan:bounded((Math.cos(heading)*dx-Math.sin(heading)*dz)/Math.max(12,distance),-.86,.86)};
  }
  function bird(now,pan,volume){
    const length=.091+Math.random()*.068;
    const base=2100+Math.random()*1420;
    const count=2+Math.floor(Math.random()*3);
    for(let note=0;note<count;note++){
      const at=now+note*(length+.045),end=at+length;
      const voice=context.createOscillator(),overtone=context.createOscillator();
      voice.type='sine';overtone.type='sine';
      const start=base+Math.random()*620;
      voice.frequency.setValueAtTime(start,at);
      voice.frequency.exponentialRampToValueAtTime(start*1.22,at+length*.27);
      voice.frequency.exponentialRampToValueAtTime(start*.83,end);
      overtone.frequency.setValueAtTime(start*2.04,at);
      overtone.frequency.exponentialRampToValueAtTime(start*1.69,end);
      const breath=context.createGain(),partial=context.createGain();
      partial.gain.value=.12;
      breath.gain.setValueAtTime(.0001,at);
      breath.gain.exponentialRampToValueAtTime(Math.max(.001,volume*(.79+Math.random()*.21)),at+.016);
      breath.gain.exponentialRampToValueAtTime(.0001,end);
      const spatial=context.createStereoPanner();spatial.pan.value=pan;
      voice.connect(breath);overtone.connect(partial).connect(breath);
      breath.connect(spatial).connect(master);
      voice.start(at);overtone.start(at);voice.stop(end);overtone.stop(end);
      voice.onended=()=>{voice.disconnect();overtone.disconnect();partial.disconnect();breath.disconnect();spatial.disconnect();};
    }
  }
  function vendorCue(buffer,distance,pan) {
    const speaker=context.createBufferSource();
    const air=context.createBiquadFilter();air.type='lowpass';air.frequency.value=2900-distance*40;
    const volume=context.createGain();volume.gain.value=falloff(distance,46)*1.3;
    const spatial=context.createStereoPanner();spatial.pan.value=pan;
    speaker.buffer=buffer;
    speaker.playbackRate.value=.92+Math.random()*.16;
    speaker.connect(air).connect(volume).connect(spatial).connect(calls);
    speaker.start();
    speaker.onended=()=>{speaker.disconnect();air.disconnect();volume.disconnect();spatial.disconnect();};
  }
  async function arm() {
    if(!AudioContext||!preference) return;
    try {
      if(!context) graph();
      await context.resume();
      setStatus();
    } catch {
      setStatus();
    }
  }
  function toggle() {
    preference=!context||context.state!=='running'?true:!preference;
    try { localStorage.setItem(preferenceKey,preference?'on':'muted'); } catch {}
    if(preference) void arm();
    else {
      silence();
      setStatus();
    }
  }
  function quiet(value) {
    if(momentarilyQuiet===value) return;
    momentarilyQuiet=value;
    if(value) silence();
  }
  function update({id,x,y,z,heading,waterX,riverWidth,vendors,boat=false,night=false}) {
    if(!context||context.state!=='running') return;
    if(document.hidden||momentarilyQuiet||!preference) return;
    const now=context.currentTime;
    if(activeId!==id){
      activeId=id;
      nextBird=now+.8;
      nextCall=now+.85;
    }
    gain(master,.50,.29);
    const shore=Math.abs(x-waterX)-riverWidth;
    const waterDistance=Math.hypot(Math.max(shore,0),Math.max(y,0)*.77);
    const water=falloff(waterDistance,73)*(.46+(boat?.23:0)+(id==='fuchun'?.13:0));
    gain(waterGain,.023+water);
    waterTone.frequency.setTargetAtTime((boat?1060:790)+falloff(waterDistance,23)*780,now,.24);
    const waterSide=spatialDelta(x,z,0,heading,waterX,z);
    waterPan.pan.setTargetAtTime(waterSide.pan*.56,now,.26);

    if(id==='qingming'){
      void loadVoices();
      startMurmur();
      const nearby=vendors.map(vendor=>({...vendor,...spatialDelta(x,z,y,heading,vendor.x,vendor.z)}))
        .sort((a,b)=>a.distance-b.distance);
      const closest=nearby[0];
      const amount=closest?falloff(closest.distance,48):0;
      gain(murmur,amount*(night?.35:.57));gain(calls,night?.56:1,.20);
      if(closest&&now>=nextCall&&closest.distance<36) {
        const queue=nearby.filter(vendor=>vendor.distance<Math.min(37,closest.distance+10));
        const vendor=queue[Math.floor(Math.random()*queue.length)];
        const clip=voices.get(cueNames[vendor.call]);
        if(clip){vendorCue(clip,vendor.distance,vendor.pan);nextCall=now+6+Math.random()*9;}
      }
    } else {
      gain(murmur,0);gain(calls,0);
    }
    const wooded=Math.max(0,shore);
    if(now>=nextBird&&y<125){
      const sourceX=waterX+Math.sign(x-waterX||1)*(riverWidth+24+Math.random()*17);
      const sourceZ=z+(Math.random()-.5)*43;
      const source=spatialDelta(x,z,Math.max(y,1),heading,sourceX,sourceZ);
      const volume=(.013+falloff(source.distance,100)*.055)*(id==='qingming'?.58:1)*(night?.30:1);
      if(wooded<115) bird(now,source.pan,volume);
      nextBird=now+(night?6.5:2.5)+Math.random()*(id==='qingming'?7.5:3.8);
    }
  }
  button.addEventListener('click',toggle);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) silence();});
  setStatus();
  return {arm,toggle,quiet,update};
}
