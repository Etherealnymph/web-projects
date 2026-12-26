let engine,next=0;const pending=new Map();
export function compute(op,payload={},move=[]){
  if(!engine){
    engine=new Worker(new URL('public/engine.js',document.baseURI),{type:'module'});
    engine.onmessage=({data:m})=>{
      const job=pending.get(m.request);if(!job)return;
      pending.delete(m.request);
      if(m.error)job.reject(Error(m.error));else job.resolve(m.result);
    };
    engine.onerror=()=>{
      for(const job of pending.values())job.reject(Error('检索引擎未加载，请使用较新的浏览器或系统 WebView。'));
      pending.clear();engine.terminate();engine=null;
    };
  }
  return new Promise((resolve,reject)=>{
    const request=++next;pending.set(request,{resolve,reject});
    engine.postMessage({request,op,...payload},move);
  });
}
function noteIndex(note){
  if(!note)return [];
  const rows=note.entries.map(e=>({p:e.p,t:[e.quote,e.body].filter(Boolean).join(' '),source:'note'}));
  for(const [key,title] of Object.entries(note.titles||{}))
    if(title)rows.push({p:Number(key),t:title,source:'ink'});
  for(const [key,actions] of Object.entries(note.ink||{})){
    const text=actions.filter(a=>a.text).map(a=>a.text).join(' ');
    if(text)rows.push({p:Number(key),t:text,source:'ink'});
  }
  return rows;
}
export function lineup(books,annotations={}){
  return books.map(b=>({
    id:b.id,page:b.page||0,count:b.count,board:b.kind==='board',
    meta:[b.title,b.author,b.tags?.join(' '),b.folder,b.name].filter(Boolean).join(' · '),
    outline:b.outline,
    notes:noteIndex(annotations[b.id])
  }));
}
