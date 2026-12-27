import {get,put,all,db,storePages,forget} from './db.js';
import {native,host,uuid,frame,nameCheck,download} from './host.js';
import {compute} from './tasks.js';
import {extension,basename,blankNotes,notesText,supported,clip} from './core.js';

import {checkRecord,mergeBackup} from './backup.js';
export const INITIAL='我的书房';
export const SAMPLE='随书示例';
export const allowed=supported.map(s=>'.'+s).join(',');
export async function fingerprint(buffer){
  if(!crypto.subtle)throw Error('校验文件需要 HTTPS、localhost 或安装版。');
  const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',buffer));
  return [...bytes].map(n=>n.toString(16).padStart(2,'0')).join('');
}
export const localBook=b=>native&&b.origin==='device';
export async function payload(b){
  if(localBook(b)){
    const access=await host('locate',{folder:b.folder,name:b.name});
    const data=await readTicket(access.token);
    if(b.hash&&await fingerprint(data)!==b.hash)throw Error('书籍原件发生过变动，请重新导入后阅读。');
    return data;
  }
  const data=await get('payload',b.id);
  if(!data)throw Error('书籍存档不可用，请从原文件重新导入。');
  return data.arrayBuffer();
}
async function readTicket(token){
  const res=await fetch((window.chrome?.webview?'https://books.folionest.local/':'./')+'__books/'+encodeURIComponent(token),{cache:'no-store',credentials:'omit'});
  if(!res.ok)throw Error('无法打开书籍副本，请查看文件夹授权。');
  return res.arrayBuffer();
}
async function cover(blob){
  if(!blob)return '';
  try{
    const img=await createImageBitmap(blob);
    const c=document.createElement('canvas'),k=Math.min(1,290/img.width,420/img.height);
    c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));
    const g=c.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,c.width,c.height);
    g.drawImage(img,0,0,c.width,c.height);img.close();
    return c.toDataURL('image/jpeg',.80);
  }catch{return ''}
}
export async function folders(){
  return (await get('shelf','folders'))||[INITIAL];
}
export async function makeFolder(name,parent=''){
  const label=nameCheck(name),full=parent?parent+'/'+label:label;
  if(label===SAMPLE||full.length>155||full.split('/').length>10)throw Error('名称保留或路径太长，请换一个简短的名称。');
  const list=await folders();
  if(list.some(p=>p.toLowerCase()===full.toLowerCase()))throw Error('相同位置已有这个文件夹。');
  if(native)await host('folder',{folder:full});
  const next=[...list,full];
  await put('shelf',next,'folders');return next;
}
export const jsonCopy=(book,notes)=>JSON.stringify({schema:1,book,notes});
const queues=new Map();
export const pendingWrites=()=>Promise.all([...queues.values()]);
export function persist(book,notes,mirror=true,progressOnly=false){
  const task=(queues.get(book.id)||Promise.resolve()).catch(()=>{}).then(async()=>{
    const tx=(await db).transaction(progressOnly?['books']:['books','marks','records'],'readwrite');
    tx.objectStore('books').put(book,book.id);
    if(progressOnly){await tx.done;return}
    tx.objectStore('marks').put(notes,book.id);
    const serial=mirror?jsonCopy(book,notes):null,memo=mirror?notesText(book,notes):null;
    if(mirror)tx.objectStore('records').put({folder:book.folder,name:book.name,record:serial,memo},book.id);
    await tx.done;
    if(mirror&&localBook(book)){
      await host('write',{idBook:book.id,folder:book.folder,name:book.name,record:serial,memo});
      const check=await get('books',book.id);
      if(!check||check.hash!==book.hash)throw Error('书库记录未验证。');
    }
  });
  queues.set(book.id,task);
  const end=()=>{if(queues.get(book.id)===task)queues.delete(book.id)};
  task.then(end,end);
  return task;
}
async function parse(id,kind,data,progress){
  if(['txt','md','markdown'].includes(kind))
    return compute('text',{id,buffer:data,md:kind!=='txt'},[data]);
  if(kind==='pdf')return (await import('./pdf.js')).indexPdf(id,data,progress);
  return (await import('./office.js')).office(id,kind,data);
}
async function finish(ticket,hash,remove){
  if(ticket)return host('finish',{token:ticket,hash,remove});
  return {moved:false};
}
async function duplicateName(name,folder,books){
  const taken=new Set((books||await all('books')).filter(b=>b.folder===folder).map(b=>b.name.toLowerCase()));
  let i=1,candidate=name;
  while(taken.has(candidate.toLowerCase()))candidate=basename(name)+' ('+(++i)+').'+extension(name);
  return candidate;
}
function validatePage(meta){
  if(!meta?.count)throw Error('没有找到可读页面，已保留原件。');
}
export async function ingest(source,folder,move,progress=()=>{},batch){
  const id=uuid(),kind=extension(source.name);
  if(!supported.includes(kind))throw Error('不支持此格式，请选择 TXT、MD、PDF、EPUB、Word 或 PowerPoint。');
  if(!source.size&&source.size!==-1)throw Error('空文件无法阅读。');
  if(source.size>320*1024*1024)throw Error('单份文件超过 320 MiB，请分卷导入。');
  let ticket='',hash='',saved=false,book,notes;
  const started=performance.now(),device=!!source.token&&native;
  let name=source.name;
  try{
    progress('正在核对文件');
    let data;
    const known=batch||await all('books');
    if(device){
      const copy=await host('stage',{token:source.token,folder});
      ticket=copy.token;name=copy.name;hash=copy.hash;
      data=await readTicket(ticket);
      if(data.byteLength!==copy.size||await fingerprint(data)!==hash)
        throw Error('副本校验失败，已保留原件。');
    }else{
      data=await source.arrayBuffer();hash=await fingerprint(data);
      name=await duplicateName(name,folder,known);
    }
    const existing=known.find(b=>b.folder===folder&&b.hash===hash);
    if(existing){
      if(ticket)await host('discard',{token:ticket});
      return {book:existing,duplicate:true,message:'本文件已在该目录中，已跳过并保留原件。'};
    }
    const bytes=data.byteLength;
    if(!device){
      await put('payload',new Blob([data]),id);
      if(await fingerprint(await (await get('payload',id)).arrayBuffer())!==hash)throw Error('本地副本校验失败。');
    }
    progress('正在读取内容');
    const m=await parse(id,kind,data,(p,n)=>progress('解析 PDF · '+p+' / '+n));
    validatePage(m);
    progress('正在建立全文索引');
    const indexBytes=await compute('build',{id,count:m.count});
    const now=Date.now();
    book={id,name,kind,bytes,hash,title:clip((m.title||'').trim()||basename(source.name),200),
      author:clip(m.author||'',110),tags:[],folder,count:m.count,outline:m.outline||[],hint:m.hint||m.partial||'',
      origin:device?'device':'browser',page:0,added:now,last:0,cover:await cover(m.coverBlob),indexBytes};
    notes=blankNotes();
    progress('正在保存书库记录');
    await persist(book,notes);saved=true;batch?.push(book);
    const status=await finish(ticket,hash,move&&!m.partial);ticket='';
    return {book,notes,ms:Math.round(performance.now()-started),message:m.partial||status.reason||
      (status.moved?'已校验并移动到 '+folder:device?'已保存副本，原件保留。':'已保存到浏览器书库，原件保留。')};
  }catch(e){
    if(!saved){
      if(kind==='pdf')await (await import('./pdf.js')).closeDocument(id).catch(()=>{});
      await forget(id).catch(()=>{});
      if(ticket)await host('discard',{token:ticket}).catch(()=>{});
      throw e;
    }
    return {book,notes,message:'副本已收录，原件移除未确认。'+e.message};
  }
}
export async function relocate(book,notes,folder){
  if(book.folder===folder)return book;
  if(queues.has(book.id))await queues.get(book.id);
  if(localBook(book)){
    const stage=await host('relocate',{folder:book.folder,name:book.name,to:folder,idBook:book.id});
    const next={...book,folder,name:stage.name};
    try{
      if(stage.hash!==book.hash)throw Error('目录中的原件发生变化，已取消移动。');
      await persist(next,notes);
    }catch(e){
      await host('discard',{token:stage.token}).catch(()=>{});
      await persist(book,notes,false);throw e;
    }
    let result;
    try{result=await finish(stage.token,stage.hash,true)}catch{result={moved:false}}
    if(!result.moved)next.warning='目标副本已保存。原目录的文件未能移除，请核对。';
    return next;
  }
  const next={...book,folder,name:await duplicateName(book.name,folder)};
  await persist(next,notes);return next;
}
export async function makeBoard(title,folder,style,recipe){
  const id=uuid(),name=await duplicateName(nameCheck(title)+'.board',folder),notes=blankNotes();
  notes.styles[0]=style;
  if(recipe)notes.papers={0:recipe};
  const b={id,name,kind:'board',title,author:'',tags:[],folder,count:1,outline:[],origin:native?'device':'browser',
    page:0,last:Date.now(),added:Date.now()};
  if(native){
    const status=await host('board',{folder,name,idBook:id});
    b.hash=status.hash;b.name=status.name;
  }
  await storePages(id,0,[{text:title}]);
  await persist(b,notes);
  return {book:b,notes};
}
export async function restoreDevice(progress){
  if(!native)return [];
  const {records}=await host('list');
  const existing=new Set((await all('books')).map(b=>b.id));
  const known=new Set(await folders()),report=[];
  for(const file of records){
    let id;
    try{
      const {record}=await host('readRecord',file);
      const book=checkRecord(record,file);
      if(existing.has(book.id))continue;
      id=book.id;
      progress('恢复 '+book.name);
      const data=await payload(book);
      if(book.kind!=='board'){
        const parsed=await parse(id,book.kind,data,()=>{});
        validatePage(parsed);book.count=parsed.count;book.outline=parsed.outline;
        book.page=Math.min(book.page,book.count-1);book.hint=parsed.hint||parsed.partial||'';
        book.cover=await cover(parsed.coverBlob);
        book.indexBytes=await compute('build',{id,count:book.count});
      }else await storePages(id,0,[{text:book.title}]);
      const {notes}=mergeBackup(record,book,blankNotes());
      if(book.kind==='pdf'&&Object.keys(notes.ocr||{}).length)
        book.indexBytes=await compute('supplement',{id,edits:notes.ocr});
      await persist(book,notes,false);
      existing.add(id);
      const parts=book.folder.split('/');
      for(let n=1;n<=parts.length;n++)known.add(parts.slice(0,n).join('/'));
      report.push({name:book.name,ok:true});
    }catch(e){
      if(id&&!existing.has(id)&&!await get('books',id)){
        await compute('remove',{id}).catch(()=>{});
        await forget(id).catch(()=>{});
      }
      report.push({name:file.name,error:e.message})
    }
    await frame();
  }
  await put('shelf',[...known],'folders');
  return report;
}
export async function removeFromShelf(book){
  if(queues.has(book.id))await queues.get(book.id);
  if(book.kind==='pdf')await (await import('./pdf.js')).closeDocument(book.id);
  await compute('remove',{id:book.id});
  await forget(book.id);
}
export async function exportCopy(b){
  const bytes=await payload(b);
  return download(new Blob([bytes],{type:'application/octet-stream'}),b.name);
}
