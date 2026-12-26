import {payload} from './library.js';
import {get} from './db.js';

export async function recognize(book,start,end,settings,signal,progress,found){
  const worker=new Worker(new URL('public/ocr/recognize.js',document.baseURI));
  let pending,cur=start;
  const abort=()=>{worker.terminate();pending?.reject(new DOMException('已停止','AbortError'))};
  signal.addEventListener('abort',abort,{once:true});
  worker.onmessage=({data})=>{
    if('progress'in data){progress(cur,'识别中 · '+data.progress+'%');return}
    if(data.error)pending?.reject(Error(data.error));else pending?.resolve(data);
  };
  worker.onerror=e=>{e.preventDefault();pending?.reject(Error('无法载入本地识别组件。请检查网络或安装包。'))};
  const call=(data,move=[])=>new Promise((resolve,reject)=>{
    signal.throwIfAborted();
    const t=setTimeout(()=>reject(Error('识别超时，可试试逐页处理。')),115000);
    pending={resolve:x=>{clearTimeout(t);resolve(x)},reject:e=>{clearTimeout(t);reject(e)}};
    worker.postMessage(data,move);
  });
  try{
    progress(cur,'正在加载本地语言包');
    const [{grayPdfPage}]=await Promise.all([import('./pdf.js'),call({language:settings.lang})]);
    for(;cur<=end;cur++){
      signal.throwIfAborted();
      if(settings.blankOnly&&(await get('text',[book.id,cur]))?.trim()){
        found(cur,null);continue;
      }
      progress(cur,'正在读取原页');
      const page=await grayPdfPage(book,cur,()=>payload(book),signal);
      progress(cur,'正在识别');
      const result=await call({...page,layout:settings.layout},[page.pixels.buffer]);
      if(result.text.length>30000)throw Error('单页文字超过三万字，请分割文件后重试。');
      found(cur,result);
    }
  }finally{
    signal.removeEventListener('abort',abort);worker.terminate();
  }
}
