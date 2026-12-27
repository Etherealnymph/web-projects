// The web edition preserves the Android bridge protocol. No server stores source.
import {toBase64,fromBase64} from './files.js';
const night=matchMedia('(prefers-color-scheme: dark)');
const current=()=>night.matches;
night.addEventListener('change',()=>window.inkReceive?.({event:'night',night:current()}));
const send=(id,result)=>window.inkReceive({id,...result});
const handles=new Map(),requests=new Map();
let cached={meta:null,docs:[]};
const db=new Promise(resolve=>{
  try{
    const req=indexedDB.open('inkrun-web-local',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('drafts');
    req.onerror=()=>resolve(null);
    req.onsuccess=()=>resolve(req.result);
  }catch{resolve(null)}
});
async function drafts(edit){
  const storage=await db;
  if(!storage){if(edit)throw Error('浏览器未允许保存草稿，请下载文件。');return cached;}
  const tx=storage.transaction('drafts',edit?'readwrite':'readonly'),store=tx.objectStore('drafts');
  if(edit){
    const {meta,docs}=edit;
    store.put(meta,'meta');
    const ids=new Set(meta.order);
    for(const d of docs)if(ids.has(d.id))store.put(d,d.id);
    const keys=store.getAllKeys();
    keys.onsuccess=()=>{for(const id of keys.result)if(id!=='meta'&&!ids.has(id))store.delete(id)};
    for(const uri of handles.keys())if(!meta.recent.some(m=>m.uri===uri))handles.delete(uri);
  }else{
    const read=store.get('meta');
    read.onsuccess=()=>{
      cached.meta=read.result||null;cached.docs=[];
      for(const id of cached.meta?.order||[]){
        const q=store.get(id);q.onsuccess=()=>{if(q.result)cached.docs.push(q.result)};
      }
    };
  }
  await new Promise((ok,fail)=>{tx.oncomplete=ok;tx.onabort=()=>fail(Error('草稿未能持久保存，请下载文件。'));});
  return edit?{}:cached;
}
function choose(){
  return new Promise(resolve=>{
    const input=document.createElement('input');input.type='file';input.multiple=true;
    input.hidden=true;document.body.append(input);
    const finish=()=>{const files=[...input.files];input.remove();resolve(files)};
    input.onchange=input.oncancel=finish;
    input.click();
  });
}
const token=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
const hash=async bytes=>crypto.subtle?toBase64(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))):'';
async function read(file,uri,resources=false){
  if(file.size>8*1024*1024)throw Error('超过 8 MiB');
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(!resources)handles.set(uri,file);
  return {name:file.name,uri,data:toBase64(bytes),hash:await hash(bytes)};
}
async function open(resources){
  const chosen=await choose(),errors=[],files=[];
  let bytes=0;
  for(const f of chosen){
    if(bytes+f.size>16*1024*1024){errors.push(f.name+' 超过本次 16 MiB 的合计限制');continue}
    try{
      const uri='web:'+token();
      files.push(await read(f,uri,resources));bytes+=f.size;
    }catch(e){errors.push(f.name+' · '+e.message)}
  }
  return {files,errors,cancelled:!chosen.length};
}
async function save(msg){
  if(msg.gbText!=null&&!confirm('网页端会将 GB18030 文本另存为 UTF-8，继续吗？'))return {cancelled:true};
  const data=msg.gbText!=null?new TextEncoder().encode(msg.gbText):fromBase64(msg.data);
  const file=new File([data],msg.name,{type:'application/octet-stream'});
  if(typeof showSaveFilePicker==='function'&&window.isSecureContext){
    try{
      const target=await showSaveFilePicker({suggestedName:msg.name});
      const output=await target.createWritable();
      await output.write(file);await output.close();
    }catch(e){
      if(e.name==='AbortError')return {cancelled:true};
      if(e.name!=='SecurityError'&&e.name!=='NotAllowedError')throw e;
      download(file);
    }
  }else download(file);
  const uri=msg.uri||'web:'+token();handles.set(uri,file);
  return {uri,name:msg.name,hash:await hash(data),encoding:msg.gbText!=null?'UTF-8':msg.encoding};
}
function download(file){
  const link=document.createElement('a');link.href=URL.createObjectURL(file);link.download=file.name;
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
async function chat(job){
  const controller=new AbortController();requests.set(job.id,controller);
  try{
    const endpoint=new URL(job.url);
    if(endpoint.protocol!=='https:'||endpoint.username||endpoint.password)throw Error('需要 HTTPS 接口。');
    const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+job.key},
      body:JSON.stringify({model:job.model,messages:job.messages}),credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});
    if(!response.ok)throw Error('服务返回 HTTP '+response.status+'，请检查接口、模型与密钥。');
    const body=await response.json();
    return {content:body.choices?.[0]?.message?.content||''};
  }catch(e){
    if(e.name==='TypeError')throw Error('请求失败。接口需允许当前站点的跨域请求。');
    throw e;
  }finally{requests.delete(job.id);}
}

function preview(msg){
  const key=token(),address='./preview.html#'+key;
  const channel=new BroadcastChannel('inkrun-preview-'+key);
  const done=()=>{channel.close();clearTimeout(timer)};
  const timer=setTimeout(done,60000);
  channel.onmessage=e=>{
    if(e.data==='ready')channel.postMessage({html:msg.html,name:msg.name,network:msg.op==='browser'});
    else if(e.data==='done')done();
  };
  if(msg.op==='browser'){
    const tab=window.open(address,'_blank');
    if(tab){tab.opener=null;return {};}
  }
  const dlg=document.createElement('dialog');dlg.className='web-output';
  const back=document.createElement('button');back.textContent='‹ 返回编辑器';
  const frame=document.createElement('iframe');frame.src=address;frame.title='独立网页预览';
  dlg.append(back,frame);document.body.append(dlg);dlg.showModal();
  back.onclick=()=>dlg.close();dlg.onclose=()=>{done();dlg.remove()};
  return {};
}
let terminal=null;
const sw=navigator.serviceWorker;
if(sw&&isSecureContext){
  sw.register('./terminal-sw.js',{scope:'./'}).catch(()=>{});
  sw.addEventListener('message',({data,ports})=>{
    if(!terminal||data?.input!==terminal.run||!ports[0])return;
    const port=ports[0];
    if(terminal.rows.length)port.postMessage(terminal.rows.shift());
    else{
      const session=terminal;
      const answer=s=>{clearTimeout(timer);port.postMessage(s);session.answer=null};
      const timer=setTimeout(()=>answer('wait'),12000);
      terminal.answer=answer;
    }
  });
}
async function handle(m){
  switch(m.op){
    case 'init':return {...await drafts(),night:current()};
    case 'session':return drafts(m);
    case 'open':return open(m.resources);
    case 'recent':{
      const file=handles.get(m.uri);
      if(!file)throw Error('浏览器需要重新授权，请点「打开」选择原文件。');
      return {files:[await read(file,m.uri)]};
    }
    case 'save':return save(m);
    case 'preview':case 'browser':return preview(m);
    case 'chat':return chat(m);
    case 'cancelChat':requests.get(m.request)?.abort();break;
    case 'gbSize':return {size:new TextEncoder().encode(m.text).length};
    case 'copy':{
      try{
        if(!navigator.clipboard?.writeText)throw Error();
        await navigator.clipboard.writeText(m.text);
      }catch{
        const focus=document.activeElement,area=document.createElement('textarea');
        area.value=m.text;area.readOnly=true;
        area.style.cssText='position:fixed;left:0;top:0;opacity:0;pointer-events:none';
        document.body.append(area);
        try{
          area.select();
          if(!document.execCommand('copy'))throw Error('浏览器未允许复制，请检查剪贴板权限。');
        }finally{area.remove();focus?.focus({preventScroll:true})}
      }
      break;
    }
    case 'theme':try{localStorage.setItem('inkrun-web-theme',m.mode)}catch{}break;
    case 'startInput':terminal={run:m.run,rows:[]};break;
    case 'input':{
      if(terminal?.run!==m.run)break;
      const answer=m.eof?'end':'line'+m.line;
      if(terminal.answer)terminal.answer(answer);else terminal.rows.push(answer);
      break;
    }
    case 'endInput':terminal?.answer?.('end');terminal=null;break;
  }
  return {};
}
window.Ink={web:true,dark:current,interactive:()=>!!sw?.controller,post(raw){
  const msg=JSON.parse(raw);
  handle(msg).then(result=>{if(msg.id)send(msg.id,result)},e=>{
    if(msg.id)send(msg.id,{error:e.message||'操作失败'});
  });
}};
