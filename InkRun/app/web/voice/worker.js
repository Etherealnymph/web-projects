// Only this worker loads the local speech engines. It is terminated on stop.
import {pinyin} from 'pinyin-pro';
import {createLvdou,sampleRate} from '../../../../SuiteKit/lvdou/engine.mjs';

async function read(name){
  const response=await fetch(name);
  if(!response.ok)throw Error('绿豆语音资源加载失败，请重试。');
  return response.arrayBuffer();
}

let engine;
self.onmessage=async({data:{text,rate,pitch}})=>{
  try{
    engine??=createLvdou(read,pinyin);
    const pcm=(await engine).speak(text,rate,pitch);
    self.postMessage({pcm,sampleRate},pcm?[pcm.buffer]:[]);
  }catch(e){
    engine=null;
    self.postMessage({error:e.message||'绿豆语音合成失败，请重试。'});
  }
};
