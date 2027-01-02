// Worker-only adapter for the public Lvdou and G2P WebAssembly interfaces.
// One instance per narration session. Reuse model memory, never keep views
// across allocations, and only transfer detached copies to the audio queue.
import {pronunciation} from './pronunciation.mjs';

export const sampleRate=24000;
const encoder=new TextEncoder(), decoder=new TextDecoder();
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Number(v)||1));

async function open(read,wasm,weights,init){
  const [code,model]=await Promise.all([read(wasm),read(weights)]);
  const {instance:{exports:e}}=await WebAssembly.instantiate(code,{});
  e.wasm_reset_all();
  const data=new Uint8Array(model);
  const ptr=e.wasm_alloc(data.length);
  new Uint8Array(e.memory.buffer,ptr,data.length).set(data);
  if(!e[init](ptr,data.length))throw Error('绿豆语音资源损坏，请检查安装包。');
  return e;
}

function input(e,text){
  e.wasm_reset();
  const data=encoder.encode(text+'\0');
  const p=e.wasm_alloc(data.length);
  new Uint8Array(e.memory.buffer,p,data.length).set(data);
  return p;
}

function synthesize(e,words,speed,pitch){
  if(!e.tts_plan(input(e,words),speed))return null;
  const frames=e.tts_pitch();
  if(!frames)throw Error('无法生成语调');
  // Modify predicted log F0 in place. Speed is already reflected in the
  // phoneme durations, so the audio clock can always stay at 24 kHz.
  if(pitch!==1){
    const curve=new Float32Array(e.memory.buffer,e.tts_ptr(3),frames);
    const shift=Math.log(pitch);
    for(let i=0;i<frames;i++)curve[i]=Math.min(1.51,Math.max(-1.38,curve[i]+shift));
  }
  const n=e.tts_render(1);
  if(!n)throw Error('无法合成语音');
  const voiced=new Float32Array(e.memory.buffer,e.tts_ptr(7),n);
  const air=new Float32Array(e.memory.buffer,e.tts_ptr(8),n);
  const pcm=new Float32Array(n);
  // Normalize voiced regions only. Including silence would make short
  // phrases and punctuation noticeably louder than continuous speech.
  let peak=0;
  const energies=[];
  for(let start=0;start<n;start+=256){
    let energy=0;
    for(let i=start;i<Math.min(n,start+256);i++){
      const x=pcm[i]=voiced[i]+air[i];
      energy+=x*x;
    }
    energies.push(energy);
    peak=Math.max(peak,energy);
  }
  if(!Number.isFinite(peak)||!peak)throw Error('合成音频异常');
  const active=energies.filter(v=>v>peak*.01);
  const gain=.16*Math.sqrt(256*active.length/active.reduce((a,b)=>a+b,0));
  for(let i=0;i<n;i++)pcm[i]=Math.tanh(pcm[i]*gain)*Math.min(1,i/96,(n-i-1)/96);
  return pcm;
}

export async function createLvdou(read,pinyin){
  const [g2p,tts]=await Promise.all([
    open(read,'g2p.wasm','g2p.zg2u','g2p_load'),
    open(read,'lvdou.wasm','lvdou.lvd','tts_load')
  ]);
  function convert(text){
    const n=g2p.g2p_convert(input(g2p,text));
    return n>0?decoder.decode(new Uint8Array(g2p.memory.buffer,g2p.g2p_out_ptr(),n)).trim():'';
  }
  const reading=(text,overrides)=>pronunciation(text,convert,pinyin,overrides);
  function speak(text,rate=1,pitch=1,overrides){
    // Keep a bounded synthesis window even for a run of Latin letters
    // that G2P expands to several times its original length.
    const tokens=reading(text,overrides).split(/\s+/).filter(Boolean);
    const chunks=[];
    for(let i=0;i<tokens.length;i+=56){
      const phrase=tokens.slice(i,i+56).join(' ');
      if(!/[a-z]/i.test(phrase))continue;
      const buffer=synthesize(tts,phrase,clamp(rate,.65,1.65),clamp(pitch,.65,1.65));
      if(buffer)chunks.push(buffer);
    }
    if(chunks.length<2)return chunks[0]||null;
    const joined=new Float32Array(chunks.reduce((n,part)=>n+part.length,0));
    let offset=0;
    for(const part of chunks){joined.set(part,offset);offset+=part.length}
    return joined;
  }
  return {reading,speak};
}
