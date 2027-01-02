import {parseReadings} from './overrides.js';
import {spokenParts} from './spans.js';

let session=null;
const clamp=n=>Math.min(1.55,Math.max(.65,Number(n)||1));
export const speaking=()=>!!session;

export function stopVoice(){
  const s=session;
  if(!s)return;
  session=null;
  clearTimeout(s.timeout);
  s.cancel?.();
  s.worker?.terminate();
  for(const node of s.nodes){node.onended=null;node.disconnect()}
  if(s.context?.state!=='closed')s.context?.close().catch(()=>{});
  s.change('idle');
}
export function pauseVoice(){
  const s=session;
  if(!s?.started)return;
  s.paused=!s.paused;
  clearTimeout(s.timeout);
  s.change(s.paused?'paused':'playing');
  if(s.paused)s.suspend?.();else s.resume?.();
}

export function narrate(source,{workerURL='voice.js',android=null,rate=1,pitch=1,system=false,englishVoice='F2',chineseVoice='natural',readings='',sentencePause=.24,paragraphs=false,
    change=()=>{},notice=()=>{},onPhrase=()=>{},onDone=()=>{},more=null}={}){
  stopVoice();
  const s=session={started:false,paused:false,change,nodes:new Set()};
  const alive=()=>session===s;
  let parts,page=null,finished=false,previousPage=null;
  change('loading');
  rate=clamp(rate);pitch=clamp(pitch);
  const gap=Math.min(.7,Math.max(.12,Number(sentencePause)||.24));
  function fail(msg){
    if(!alive())return;
    stopVoice();notice(msg||'无法播放，请检查媒体音量并重试。');
  }
  function finish(){
    if(!alive())return;
    if(!s.started)return fail('未找到可以朗读的文字。');
    stopVoice();onDone();
  }
  function watch(ms,action){
    clearTimeout(s.timeout);
    if(!s.paused)s.timeout=setTimeout(action,ms);
  }
  function announce(part){
    if(!alive()||part.announced)return;
    part.announced=true;
    if(previousPage!==part.page){
      previousPage=part.page;
      part.page?.enter?.();
    }
    onPhrase(part.start,part.text,part.page);
    if(!s.started){s.started=true;change('playing')}
  }
  // A following page may be prefetched, but turn it only when its first
  // buffer is heard. Never advance the visible page while paused.
  async function pull(){
    while(alive()&&!finished){
      const part=parts.next().value;
      if(part)return {...part,page};
      page=more?await more():null;
      if(!page?.text?.trim()){finished=true;break}
      parts=spokenParts(page.text,paragraphs);
    }
  }
  let prime;
  function embedded(first){
    if(!alive())return;
    clearTimeout(s.timeout);
    s.cancel?.();s.cancel=null;
    const ctx=s.context,worker=s.worker=new Worker(workerURL);
    const dictionary=parseReadings(readings);
    const pending=[],queue=[];
    let cursor=0,busy=false,problem='',reserve=null,sent=0;
    const timeout=()=>fail('内置语音准备超时，请重新开始朗读。');
    s.suspend=()=>ctx.suspend().catch(()=>fail());
    // Bound synthesis and scheduled buffers together. Web Audio owns the
    // sample clock, so UI redraws and timer jitter cannot separate sentences.
    async function fill(){
      if(busy||!alive()||s.paused)return;
      busy=true;
      try{
        while(!finished&&!s.paused&&alive()&&queue.length+pending.length<4){
          const part=first||await pull();
          first=null;
          if(!alive()||!part)break;
          pending.push(part);
          const pause=part.pause>=200?part.pause-230+Math.round(gap*1000):part.pause;
          const overrides=part.lang==='zh'?dictionary.filter(([word])=>part.text.includes(word)):null;
          worker.postMessage({text:part.text,lang:part.lang,pause,rate,pitch,englishVoice,chineseVoice,overrides,forecast:sent++===1});
        }
      }catch(e){problem=e.message;finished=true}
      finally{busy=false}
      if(!alive()||s.paused)return;
      if(!queue.length){
        if(pending.length)watch(35000,timeout);
        else if(finished)problem?fail(problem):finish();
      }
    }
    worker.onerror=()=>fail('内置语音加载失败，请重新打开后重试。');
    function schedule({part,pcm,sampleRate}){
      const buffer=ctx.createBuffer(1,pcm.length,sampleRate);
      buffer.copyToChannel(pcm,0);
      const node=ctx.createBufferSource();
      node.buffer=buffer;node.connect(ctx.destination);
      const item={node,part};
      s.nodes.add(node);
      queue.push(item);
      node.onended=()=>{
        if(!alive())return;
        node.disconnect();s.nodes.delete(node);
        queue.splice(queue.indexOf(item),1);
        if(queue.length&&!s.paused)announce(queue[0].part);
        fill();
      };
      cursor=Math.max(cursor,ctx.currentTime+.012);
      node.start(cursor);cursor+=buffer.duration;
      if(queue.length===1&&!s.paused)announce(part);
    }
    worker.onmessage=async({data:{pcm,sampleRate,renderMs,error,eta}})=>{
      try{
        await prime;
        if(!alive())return;
        if(eta!=null){
          if(reserve&&eta<700*reserve.pcm.length/reserve.sampleRate){
            clearTimeout(s.timeout);
            schedule(reserve);reserve=null;
          }
          return;
        }
        const part=pending.shift();
        if(error)return fail(error);
        const next=pending[0];
        if(!pcm?.length&&next){fill();return}
        // A brief heading can finish before the first long sentence is ready.
        // Estimate the work on this device and hold that heading only when
        // needed. Normal paragraphs start as soon as the first buffer arrives.
        if(!s.started&&!reserve&&pcm?.length&&next){
          const seconds=pcm.length/sampleRate;
          const factor=Math.min(.85,Math.max(.2,renderMs/(seconds*1000)));
          const forecast=next.text.length*(next.lang==='en' ? .065 : .22)/rate;
          if(seconds<Math.min(4.5,.22+factor*forecast)){
            reserve={part,pcm,sampleRate};
            watch(35000,timeout);
            return;
          }
        }
        clearTimeout(s.timeout);
        if(reserve){schedule(reserve);reserve=null}
        if(pcm?.length)schedule({part,pcm,sampleRate});
        fill();
      }catch(e){fail(e.message)}
    };
    s.resume=()=>ctx.resume().then(()=>{
      if(queue.length&&!s.paused)announce(queue[0].part);
      fill();
    }).catch(()=>fail());
    watch(35000,timeout);
    fill();
  }

  // Only an explicitly selected, installed system voice is used. If a
  // language is missing, replay that same sentence in the bilingual engine.
  async function device(){
    const service=android?null:window.speechSynthesis;
    if(!android&&!service)return embedded();
    let part,ticket=0,active=false,issued=false,utterance;
    function cancel(){
      ticket++;
      if(utterance)utterance.onstart=utterance.onend=utterance.onerror=null;
      if(android)android.stop();else service.cancel();
    }
    s.cancel=cancel;
    s.suspend=()=>{
      if(android&&issued){cancel();active=false;issued=false}
      else if(service)service.pause();
    };
    s.resume=()=>{
      if(service)service.resume();
      if(issued&&active)watch(90000,()=>embedded(part));
      else if(!active)play();
    };
    async function play(){
      if(!alive()||s.paused||active)return;
      active=true;
      const key=++ticket;
      if(!part){
        try{part=await pull()}catch(e){return fail(e.message)}
      }
      const valid=()=>alive()&&ticket===key;
      if(!valid())return;
      if(s.paused){active=false;return}
      if(!part)return finish();
      const fallback=()=>{if(valid())embedded(part)};
      let heard=false;
      const started=()=>{
        if(!valid()||s.paused)return;
        heard=true;announce(part);watch(90000,fallback);
      };
      const done=()=>{
        if(!valid())return;
        clearTimeout(s.timeout);
        if(!heard)return fallback();
        part=null;active=false;issued=false;ticket++;
        play();
      };
      watch(5500,fallback);
      try{
        if(android){
          issued=true;
          const result=await android.play(part.text,rate,pitch,started,part.lang);
          if(result?.done)done();else fallback();
          return;
        }
        if(!service.getVoices().length)await new Promise(resolve=>setTimeout(resolve,220));
        if(!valid())return;
        if(s.paused){active=false;return}
        const voices=service.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===part.lang);
        const preferred=part.lang==='zh'?/^zh[-_](?:cn|hans)/i:/^en[-_](?:us|gb)/i;
        const local=voices.find(v=>preferred.test(v.lang))||voices[0];
        if(!local)return fallback();
        utterance=new SpeechSynthesisUtterance(part.text);
        utterance.voice=local;utterance.lang=local.lang;utterance.rate=rate;utterance.pitch=pitch;
        utterance.onstart=started;utterance.onend=done;utterance.onerror=fallback;
        issued=true;
        service.speak(utterance);
      }catch{fallback()}
    }
    play();
  }
  try{
    // Unlock audio on the initiating gesture, including for a possible
    // fallback from the system engine after an asynchronous error.
    s.context=new AudioContext();
    prime=s.context.resume();
    prime.catch(()=>fail('声音被设备暂停，请再次点朗读。'));
    watch(30000,()=>fail('语音启动超时，请重试。'));
    Promise.resolve(typeof source==='function'?source():source).then(text=>{
      if(!alive())return;
      if(!text?.trim())return fail('没有可朗读的文字。');
      parts=spokenParts(text,paragraphs);
      if(system)return device();
      embedded();
    }).catch(e=>fail(e.message));
  }catch(e){fail('设备无法启动音频。'+e.message)}
}
window.addEventListener('pagehide',stopVoice);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});
