// Loaded on demand, on a separate thread. No native bridge or API key.
import {gunzipSync} from 'fflate';
let core,engine,step;
async function resource(name){
  const r=await fetch(new URL(name,self.location.href),{credentials:'omit',mode:'same-origin'});
  if(!r.ok)throw Error('缺少识别组件，请检查资源目录。');
  return new Uint8Array(await r.arrayBuffer());
}
async function init(language){
  if(!['chi_sim+eng','eng','chi_sim'].includes(language))throw Error('请指定识别语言。');
  const wasmBinary=await resource('lstm.wasm');
  core=await TesseractCore({wasmBinary,print(){},printErr(){},TesseractProgress(v){
    if(v>step+9&&v<100){step=v;self.postMessage({progress:v})}
  }});
  for(const name of language.split('+')){
    const data=gunzipSync(await resource(name+'.bin'));
    core.FS.writeFile('/'+name+'.traineddata',data);
  }
  engine=new core.TessBaseAPI();
  if(engine.Init('/',language,core.OEM_LSTM_ONLY)!==0)throw Error('识别语言未能载入。');
  for(const name of language.split('+'))core.FS.unlink('/'+name+'.traineddata');
  engine.SetVariable('user_defined_dpi','300');
}
self.onmessage=async({data})=>{
  try{
    if(data.language){await init(data.language);self.postMessage({ready:true});return}
    step=0;
    const {pixels,w,h,layout}=data;
    if(!engine||w*h!==pixels.length||pixels.length>5000000)throw Error('页图无效。');
    const addr=core._malloc(pixels.length);
    if(!addr)throw Error('设备暂时没有足够内存识别这一页。');
    try{
      core.HEAPU8.set(pixels,addr);
      engine.SetPageSegMode(layout===6?6:3);
      engine.SetImage(addr,w,h,1,w);
      const text=engine.GetUTF8Text().trim().replace(/(?<=[\p{Script=Han}，。！？；、（《「『])[ \t]+(?=[\p{Script=Han}，。！？；、）》」』])/gu,'');
      self.postMessage({text,confidence:engine.MeanTextConf()});
    }finally{engine.Clear();core._free(addr)}
  }catch(e){self.postMessage({error:e.message||'识别失败，请尝试其他排版。'})}
};
