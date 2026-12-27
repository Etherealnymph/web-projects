// Single, cancellable narration session. Keep only two phrases queued, even
// when a whole novel is passed in. AudioContext.resume must run in the gesture.
let session=null;
const clamp=n=>Math.min(1.65,Math.max(.65,Number(n)||1));
export const speaking=()=>session!==null;
export function stopVoice(){
  const s=session;
  if(!s)return;
  session=null;
  clearTimeout(s.timeout);
  s.worker?.terminate();
  s.android?.stop();
  if(s.service)s.service.cancel();
  if(s.context?.state!=='closed')s.context?.close().catch(()=>{});
  s.change('idle');
}
export function pauseVoice(){
  const s=session;
  if(!s||!s.started)return;
  s.paused=!s.paused;
  const action=s.paused?'suspend':'resume';
  if(s.android){s.paused?s.android.stop():s.continue()}
  else if(s.service)s.service[s.paused?'pause':'resume']();
  else s.context[action]().catch(()=>{if(session===s)stopVoice()});
  s.change(s.paused?'paused':'playing');
}
export function narrate(source,{workerURL='voice.js',android=null,rate=1,pitch=1,system=false,
    change=()=>{},notice=()=>{},onPhrase=()=>{},onDone=()=>{},more=null}={}){
  stopVoice();
  const s=session={started:false,paused:false,change};
  change('loading');
  rate=clamp(rate);pitch=clamp(pitch);
  function fail(reason){
    if(session!==s)return;
    stopVoice();notice(reason||'无法播放，请检查媒体音量并重试。');
  }
  function finish(){
    if(session!==s)return;
    stopVoice();onDone();
  }
  function playing(){
    if(s.started)return;
    s.started=true;change('playing');
  }
  try{
    s.context=new AudioContext();
    const prime=s.context.resume();
    prime.catch(()=>fail('声音被设备暂停，请再次点朗读。'));
    s.timeout=setTimeout(()=>fail('语音启动超时，请重试。'),14000);
    Promise.resolve(typeof source==='function'?source():source).then(async text=>{
      if(session!==s)return;
      if(!text||!text.trim())return fail('没有可朗读的文字。');
      const cn=/[\u3400-\u9fff]/.test(text);
      let index=0;
      // Read the next section only when this one has finished. Reuse the
      // unlocked AudioContext and speech worker across page boundaries.
      async function advance(play){
        if(session!==s||s.advancing)return;
        if(!more)return finish();
        s.advancing=true;
        try{
          const value=await more();
          if(session!==s)return;
          if(!value||!value.text?.trim())return finish();
          index=0;text=value.text;
          value.enter?.();
          s.advancing=false;
          if(s.paused&&s.android)return;
          play();
        }catch(e){if(session===s)fail(e.message)}
      }
      function next(size=42){
        const start=index;
        let part=text.slice(index,index+size);
        if(!part)return;
        if(part.length===size){
          const boundary=Math.max(...Array.from('。！？；，：,;?!\n. ').map(c=>part.lastIndexOf(c)));
          if(boundary>=size*.28)part=part.slice(0,boundary+1);
          if(/[\ud800-\udbff]$/.test(part))part=part.slice(0,-1);
        }
        index+=part.length;
        return {start,text:part};
      }
      const service=window.speechSynthesis;
      const local=(system||!cn)&&service?.getVoices().find(v=>v.localService&&v.lang.startsWith(cn?'zh':'en'));
      function embedded(){
        if(session!==s)return;
        const ctx=s.context,worker=s.worker=new Worker(workerURL);
        let cursor=0,queued=0,pending=null,done=false;
        function fill(){
          if(session!==s||pending)return;
          if(!done&&queued<2){
            pending=next();
            if(pending){
              worker.postMessage({text:pending.text,rate,pitch});return;
            }
            done=true;
          }
          if(done&&!queued){
            if(s.started)advance(()=>{done=false;fill()});else fail('未找到可以朗读的文字。');
          }
        }
        worker.onerror=()=>fail('内置语音加载失败，请重新打开后重试。');
        worker.onmessage=async({data:{pcm,spoken,error}})=>{
          if(session!==s)return;
          if(error)return fail(error);
          try{
            await prime;
            if(session!==s)return;
            const part=pending;pending=null;
            if(!spoken){fill();return}
            const buffer=ctx.createBuffer(1,pcm.length,12000);
            buffer.copyToChannel(pcm,0);
            const node=ctx.createBufferSource();
            node.buffer=buffer;node.playbackRate.value=pitch;node.connect(ctx.destination);
            cursor=Math.max(cursor,ctx.currentTime+.012);
            node.start(cursor);cursor+=buffer.duration/pitch;
            if(!queued)onPhrase(part.start,part.text);
            else s.upcoming=part;
            queued++;playing();clearTimeout(s.timeout);
            node.onended=()=>{
              if(session!==s)return;
              node.disconnect();queued--;
              if(queued&&s.upcoming)onPhrase(s.upcoming.start,s.upcoming.text);
              fill();
            };
            fill();
          }catch(e){fail(e.message)}
        };
        fill();
      }
      if(android&&(system||!cn)){
        s.android=android;
        let ticket=0;
        s.continue=async()=>{
          if(session!==s)return;
          const token=++ticket,part=next(84);
          if(!part)return advance(s.continue);
          const resume=()=>{
            if(session!==s||token!==ticket||s.paused)return;
            clearTimeout(s.timeout);index=part.start;s.android=null;
            android.stop();embedded();
          };
          index=part.start;
          clearTimeout(s.timeout);
          s.timeout=setTimeout(resume,5500);
          try{
            const result=await android.play(part.text,rate,pitch,()=>{
              if(session!==s||token!==ticket||!s.android||s.paused)return;
              clearTimeout(s.timeout);playing();onPhrase(part.start,part.text);
              s.timeout=setTimeout(resume,90000);
            });
            if(session!==s||token!==ticket||!s.android||s.paused)return;
            if(!result.done)return resume();
            index+=part.text.length;
            s.continue();
          }catch{resume()}
        };
        s.continue();return;
      }
      if(!local){embedded();return}
      s.service=service;
      function speak(){
        if(session!==s||!s.service)return;
        const part=next(124);
        if(!part)return advance(speak);
        const u=new SpeechSynthesisUtterance(part.text);
        u.voice=local;u.lang=local.lang;u.rate=rate;u.pitch=pitch;
        function fallback(){
          if(session!==s||!s.service)return;
          clearTimeout(s.timeout);s.service=null;
          u.onend=u.onerror=null;service.cancel();index=part.start;
          embedded();
        }
        clearTimeout(s.timeout);s.timeout=setTimeout(fallback,3500);
        u.onstart=()=>{
          if(session!==s||!s.service)return;
          clearTimeout(s.timeout);playing();onPhrase(part.start,part.text);
        };
        u.onend=speak;u.onerror=fallback;
        service.speak(u);
      }
      speak();
    }).catch(e=>fail(e.message));
  }catch(e){fail('设备无法启动音频。'+e.message)}
}
window.addEventListener('pagehide',stopVoice);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});
