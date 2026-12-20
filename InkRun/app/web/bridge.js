// Android keeps the session in app-private storage. Executed programs do not
// share a JavaScript context with this page and receive only the active source.
let next=0;
const requests=new Map();
export function call(op,params={},abort) {
  return new Promise((resolve,reject)=>{
    const id=++next;
    if(!window.Ink) return reject(new Error('无法连接 Android 文件服务。'));
    // Remove cancelled records now. A delayed reply must never resolve
    // a deleted conversation or block the next request.
    const cancel=()=>{
      if(requests.delete(id)&&op==='chat')signal('cancelChat',{request:id});
      reject(new DOMException('已停止','AbortError'));
    };
    if(abort?.aborted)return cancel();
    const release=()=>abort?.removeEventListener('abort',cancel);
    requests.set(id,{resolve,reject,release});
    abort?.addEventListener('abort',cancel,{once:true});
    try{ window.Ink.post(JSON.stringify({...params,op,id})); }
    catch(e){requests.delete(id);release();reject(e);}
  });
}
export function signal(op,params={}){
  window.Ink?.post(JSON.stringify({...params,op,id:0}));
}
window.inkReceive=value=>{
  if(value.event){window.dispatchEvent(new CustomEvent('native',{detail:value}));return;}
  const req=requests.get(value.id);
  if(!req)return;
  requests.delete(value.id);req.release();
  if(value.error)req.reject(new Error(value.error));
  else req.resolve(value);
};
let chunks='';
window.inkChunk=(chunk,last)=>{
  chunks+=chunk;
  if(last){const data=chunks;chunks='';window.inkReceive(JSON.parse(data));}
};

