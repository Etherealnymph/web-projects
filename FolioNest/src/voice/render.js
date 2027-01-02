import {TinyVoca} from './acoustic.js';
import {accelerate,bank} from './bank.js';
import {englishPhones} from './dizione/engine.js';
import {pinyin} from 'pinyin-pro';
import {createLvdou,sampleRate} from '../../../SuiteKit/lvdou/engine.mjs';
import {splitPoint} from './spans.js';

export {sampleRate};
const ms=sampleRate/1000;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

// One pair of models at most, local to the lifetime of the narration worker.
// In a bilingual passage the second language can load while the first starts.
export function voices(read){
  const loaded={};
  async function load(lang){
    if(lang==='zh')return {lvdou:await createLvdou(read,pinyin)};
    const fast=read('voice.wasm').then(accelerate)
      .catch(()=>read('voice-basic.wasm').then(accelerate))
      .catch(()=>false);
    const [file,phones]=await Promise.all([
      read('voice-en.bin').then(bank),read('voice-lex.bin').then(bank).then(englishPhones),fast
    ]);
    const model=new TinyVoca(file);
    if(model.config.sample_rate!==sampleRate)throw Error('语音采样率不匹配');
    return {model,phones};
  }
  return lang=>loaded[lang]??=load(lang);
}

// The two models have different leading silence and output levels. Gate
// only the ends, leaving breaths and pauses within a phrase unchanged.
function master(audio,pause,rate){
  const step=5*ms;
  let from=audio.length,to=0,energy=0,active=0;
  for(let i=0;i<audio.length;i+=step){
    const end=Math.min(i+step,audio.length);
    let power=0;
    for(let j=i;j<end;j++)power+=audio[j]*audio[j];
    if(!Number.isFinite(power))throw Error('语音合成异常');
    if(power>(end-i)*.0015**2){
      from=Math.min(from,i);to=end;
      if(power>.00005*(end-i)){energy+=power;active+=end-i}
    }
  }
  if(!active)return null;
  from=Math.max(0,from-30*ms);to=Math.min(audio.length,to+36*ms);
  const gain=clamp(.127/Math.sqrt(energy/active),.48,2.9);
  const n=to-from,tail=Math.round(Math.max(0,pause/Math.sqrt(rate)-66)*ms);
  const pcm=new Float32Array(n+tail);
  for(let i=0;i<n;i++){
    const a=audio[from+i]*gain;
    const limited=Math.abs(a)>.82?Math.sign(a)*(.82+.16*Math.tanh((Math.abs(a)-.82)/.16)):a;
    pcm[i]=limited*Math.min(1,i/(ms*3),(n-i-1)/(ms*4));
  }
  return pcm;
}

function english(text,phones,pause){
  let input=text;
  if(!/[.,!?…;:—]["')\]]*$/.test(text)&&pause>=180)input+='.';
  try{return phones.phonemize(input)}
  catch(error){
    // Isolate odd OCR punctuation without falling back to a spelling voice.
    const words=input.replace(/[^a-zA-ZÀ-ž0-9' -]+/g,' ').trim();
    if(!words)return null;
    if(words===input)throw error;
    return phones.phonemize(words);
  }
}

export function render({model,phones,lvdou},{text,lang,pause=230,rate=1,pitch=1,englishVoice='F2',chineseVoice='natural',overrides},progress){
  if(lang==='zh'){
    // Three colour presets for the same Mandarin model. Combine a small
    // pitch shift with spectral tilt, preserving duration and consonants.
    const warm=chineseVoice==='warm',bright=chineseVoice==='bright';
    const audio=lvdou.speak(text,rate,pitch*(warm ? .86:bright?1.10:1),overrides);
    if(audio&&(warm||bright)){
      let low=0;
      for(let i=0;i<audio.length;i++){
        low+=.27*(audio[i]-low);
        audio[i]+=(warm?-.38:.33)*(audio[i]-low);
      }
    }
    return audio&&master(audio,pause,rate);
  }
  const opts={
    voice:englishVoice==='M2'?1:0,
    speed:.92*clamp(rate,.65,1.55),
    pitchShift:Math.log(clamp(pitch,.65,1.45))+(englishVoice!=='M2'?-.045:0),
    maxFrames:1120
  };
  function phrase(body,rest){
    if(!body)return null;
    const tokens=english(body,phones,rest);
    if(!tokens)return null;
    if(tokens.ids.length<=model.config.max_tokens){
      try{
        const result=model.synthesize(tokens.ids,tokens.stress,{...opts,progress:body===text?progress:null});
        return master(result.audio,rest,rate);
      }catch(e){if(e.message!=='split-utterance')throw e}
    }
    // Few input characters (e.g. a list of prices) can produce many phones.
    // Split again according to predicted duration, keeping both halves.
    const cut=splitPoint(body,lang,Math.ceil(body.length/2));
    if(cut<=0||cut>=body.length)throw Error('文本过长，无法合成');
    const left=phrase(body.slice(0,cut).trim(),85),right=phrase(body.slice(cut).trim(),rest);
    if(!left||!right)return left||right;
    const joined=new Float32Array(left.length+right.length);
    joined.set(left);joined.set(right,left.length);
    return joined;
  }
  return phrase(text,pause);
}
