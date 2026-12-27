export const android=!!window.FolioBridge;
export const windows=!!window.chrome?.webview;
export const native=android||windows;
const calls=new Map();
let request=0;
function reply({id,data,error}){
  const job=calls.get(id);
  if(!job)return;
  calls.delete(id);
  if(error)job.reject(Error(error));else job.resolve(data??{});
}
if(windows)window.chrome.webview.addEventListener('message',e=>reply(e.data));
let chunk='';
if(android)window.folioReturn=(b64,last)=>{
  chunk+=b64;
  if(!last)return;
  const raw=chunk;chunk='';
  reply(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)))));
};
window.folioSpeaking=id=>calls.get(id)?.started?.();
export function host(op,payload={},signal,started){
  return new Promise((resolve,reject)=>{
    if(!native)return reject(Error('当前操作需要安装版。'));
    const id=++request;
    const send=o=>android?window.FolioBridge.send(JSON.stringify(o)):window.chrome.webview.postMessage(o);
    function cancel(){
      if(calls.delete(id))send({op:'cancel',id:0,request:id});
      reject(new DOMException('已取消','AbortError'));
    }
    if(signal?.aborted)return cancel();
    const clear=fn=>v=>{signal?.removeEventListener('abort',cancel);fn(v)};
    calls.set(id,{resolve:clear(resolve),reject:clear(reject),started});
    signal?.addEventListener('abort',cancel,{once:true});
    try{send({...payload,id,op})}catch(e){calls.delete(id);reject(e)}
  });
}
export function external(url){
  if(!/^https?:\/\//i.test(url))return;
  if(native)return host('external',{url});
  window.open(url,'_blank','noopener,noreferrer');
}
export function base64(bytes){
  let s='';
  for(let n=0;n<bytes.length;n+=32768)s+=String.fromCharCode(...bytes.subarray(n,n+32768));
  return btoa(s);
}
export async function download(blob,name){
  if(!(blob instanceof Blob))blob=new Blob([blob],{type:'text/plain;charset=utf-8'});
  if(native){
    const {token}=await host('beginExport',{name,mime:blob.type.split(';')[0]});
    if(!token)return false;
    try{
      for(let n=0;n<blob.size;n+=524288){
        const buf=new Uint8Array(await blob.slice(n,n+524288).arrayBuffer());
        await host('appendExport',{token,data:base64(buf)});
      }
      await host('finishExport',{token,size:blob.size});
      return true;
    }catch(e){host('abortExport',{token}).catch(()=>{});throw e}
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);return true;
}
export const uuid=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),i=>i.toString(16).padStart(2,'0')).join('');
export const frame=()=>new Promise(resolve=>setTimeout(resolve,0));
export function nameCheck(input){
  const s=(input||'').trim().normalize('NFC');
  if(s.length<1||s.length>70||/[\\/:*?"<>|\x00-\x1f]/.test(s)||s.startsWith('.')||s.endsWith('.')||/^(con|nul|aux|prn|com\d|lpt\d)(\.|$)/i.test(s))
    throw Error('请使用 1–70 个字符的有效名称，避开斜杠、特殊符号及保留名称。');
  return s;
}
