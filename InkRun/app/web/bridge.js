// Android keeps the session in app-private storage. Executed programs do not
// share a JavaScript context with this page and receive only the active source.
let next=0;
const requests=new Map();
export function call(op,params={}) {
  return new Promise((resolve,reject)=>{
    const id=++next;
    if(!window.Ink) return reject(new Error('无法连接 Android 文件服务。'));
    requests.set(id,{resolve,reject});
    try{ window.Ink.post(JSON.stringify({...params,op,id})); }
    catch(e){requests.delete(id);reject(e);}
  });
}
export function signal(op,params={}){
  window.Ink?.post(JSON.stringify({...params,op,id:0}));
}
window.inkReceive=value=>{
  if(value.event){window.dispatchEvent(new CustomEvent('native',{detail:value}));return;}
  const req=requests.get(value.id);
  if(!req)return;
  requests.delete(value.id);
  if(value.error)req.reject(new Error(value.error));
  else req.resolve(value);
};
let chunks='';
window.inkChunk=(chunk,last)=>{
  chunks+=chunk;
  if(last){const data=chunks;chunks='';window.inkReceive(JSON.parse(data));}
};

