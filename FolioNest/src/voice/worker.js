// A dedicated worker keeps model loading and synthesis off the reader UI.
import 'core-js/actual/array/at.js';
import 'core-js/actual/string/at.js';
import 'core-js/actual/object/has-own.js';
import {voices,render,sampleRate} from './render.js';

const voice=voices(async name=>{
  const response=await fetch(name);
  if(!response.ok)throw Error('语音资源加载失败');
  return response.arrayBuffer();
});

let chain=Promise.resolve();
self.onmessage=({data})=>{
  const ready=voice(data.lang).catch(()=>null);
  chain=chain.then(async()=>{
    const model=await ready;
    if(!model)throw Error('内置语音加载失败，请重新打开后重试。');
    const at=performance.now();
    const progress=data.forecast?eta=>self.postMessage({eta}):null;
    const pcm=render(model,data,progress),renderMs=performance.now()-at;
    self.postMessage({pcm,sampleRate,renderMs},pcm?[pcm.buffer]:[]);
  }).catch(()=>self.postMessage({error:'内置语音合成失败，请重试或改用系统语音。'}));
};
