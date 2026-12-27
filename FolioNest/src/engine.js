import './compat-app.js';
import {db,get,storePages} from './db.js';
import {indexTexts,joinIndexes,inventory,mayContain,rankedPages,terms,score,segments,plain,norm} from './core.js';

const cached=new Map(),directory=new Map(),headings=new Map();
let cacheBytes=0,dirBytes=0,labels=0;
const searches={shelf:0,book:0};
function drop(id){
  cacheBytes-=cached.get(id)?.byteLength||0;cached.delete(id);
  dirBytes-=directory.get(id)?.byteLength||0;directory.delete(id);
  labels-=headings.get(id)?.length||0;headings.delete(id);
}
function cacheIndex(id,data){
  if(data.byteLength>36*1024*1024)return;
  cacheBytes-=cached.get(id)?.byteLength||0;
  cached.set(id,data);cacheBytes+=data.byteLength;
  while(cacheBytes>36*1024*1024){
    const oldest=cached.keys().next().value;
    cacheBytes-=cached.get(oldest).byteLength;cached.delete(oldest);
  }
}
function cacheRow(id,row){
  dirBytes-=directory.get(id)?.byteLength||0;
  directory.set(id,row);dirBytes+=row.byteLength;
  while(dirBytes>24*1024*1024){
    const oldest=directory.keys().next().value;
    dirBytes-=directory.get(oldest).byteLength;directory.delete(oldest);
  }
}
async function loadDirectory(conn,list){
  // IndexedDB returning a range in a single request avoids thousands of
  // transaction round trips. Pre-directory libraries fall back to full indices.
  if(list.every(b=>directory.has(b.id)))return;
  const range=IDBKeyRange.bound(['shelf'],['shelf',[]]);
  let lower=range;
  for(;;){
    const chunk=await conn.getAll('postings',lower,1024);
    for(const {id,row}of chunk)cacheRow(id,row);
    if(chunk.length<1024)return;
    lower=IDBKeyRange.bound(['shelf',chunk.at(-1).id],['shelf',[]],true);
  }
}
function headingsFor(id,outline){
  if(!outline?.length)return [];
  if(headings.has(id))return headings.get(id);
  const items=outline.map(item=>norm(item.t));
  if(items.length<50000){
    headings.set(id,items);labels+=items.length;
    while(labels>50000){const old=headings.keys().next().value;labels-=headings.get(old).length;headings.delete(old)}
  }
  return items;
}
async function postings(id){
  if(cached.has(id)){
    const hit=cached.get(id);cached.delete(id);cached.set(id,hit);return hit;
  }
  const data=await get('postings',id);
  if(!data)return null;
  cacheIndex(id,data);
  if(!directory.has(id))cacheRow(id,inventory(data));
  return data;
}
async function build(id,count){
  const chunks=[];
  for(let n=0;n<count;n+=96){
    const texts=await (await db).getAll('text',IDBKeyRange.bound([id,n],[id,Math.min(count,n+96)-1]));
    if(texts.length!==Math.min(count-n,96))throw Error('页面缓存不完整，已保留原件。');
    chunks.push(indexTexts(texts,n));
  }
  const index=joinIndexes(chunks);
  const row=inventory(index),tx=(await db).transaction('postings','readwrite');
  tx.store.put(index,id);
  tx.store.put({id,row},['shelf',id]);
  await tx.done;
  drop(id);cacheRow(id,row);cacheIndex(id,index);
  return index.byteLength;
}
async function textImport(id,data,md){
  const {pages,outline}=segments(plain(new Uint8Array(data)),md);
  for(let i=0;i<pages.length;i+=120)await storePages(id,i,pages.slice(i,i+120));
  return {count:pages.length,outline};
}
async function search({list,query,aliases=[],limit=18,exact=false,independent=false}){
  const channel=exact?'book':'shelf';
  const seq=independent?0:++searches[channel],info=terms(query,aliases,exact),hits=[];
  const obsolete=()=>seq&&seq!==searches[channel];
  if(!info.query)return [];
  function add(id,p,found,scale=1,source="text"){
    if(found&&(!exact||found.weight>=80))hits.push({id,p,source,...found,weight:scale*found.weight});
  }
  const conn=await db;
  if(list.length>20&&info.indexed&&!exact)await loadDirectory(conn,list);
  const pending=[];
  for(const book of list){
    if(obsolete())return [];
    const {id,meta,outline,notes}=book;
    if(!exact){
      add(id,book.page,score(meta,info),2.5,'catalog');
      const labels=headingsFor(id,outline);
      for(let i=0;i<labels.length;i++)add(id,outline[i].p,score(outline[i].t,info,labels[i]),1.65,'outline');
      for(const {p,t,source} of notes||[])add(id,p,score(t,info),1.1,source);
    }
    // Whiteboard contents are fully covered by metadata and noteIndex.
    if((exact||!book.board)&&mayContain(directory.get(id),info))pending.push(book);
  }
  const cap=!exact&&list.length>1?4:limit;
  // Once enough distinct pages already have the best possible text score,
  // no later body result can outrank them. Catalog and notes were checked above.
  let full=0;
  const maxima=new Map();
  function tally(start){
    for(let n=start;n<hits.length;n++){
      const h=hits[n];if(h.weight<info.ceiling)continue;
      let seen=maxima.get(h.id);
      if(!seen)maxima.set(h.id,seen=new Set());
      if(seen.size<cap&&!seen.has(h.p)){seen.add(h.p);full++}
    }
  }
  if(!exact)tally(0);
  for(const {id,count}of pending){
    if(obsolete())return [];
    if(!exact&&full>=limit)break;
    const start=hits.length;
    const index=await postings(id);
    const ranked=index?rankedPages(index,info,count,exact?count:36):null;
    // A short query may be part of a longer token with no individual posting.
    if(!ranked){
      for(let n=0;n<count;n+=72){
        const texts=await conn.getAll('text',IDBKeyRange.bound([id,n],[id,Math.min(count,n+72)-1]));
        for(let j=0;j<texts.length;j++){
          const found=score(texts[j],info);
          if(found&&(!exact||found.hit===info.query))add(id,n+j,found);
        }
        if(obsolete())return [];
        if(exact&&hits.length>=limit)break;
      }
    }else if(ranked.length){
      if(exact)ranked.sort((a,b)=>a-b);
      for(let n=0;n<ranked.length;n+=100){
        const sample=ranked.slice(n,n+100),tx=conn.transaction('text');
        const texts=await Promise.all(sample.map(p=>tx.store.get([id,p])));
        texts.forEach((s,i)=>{
          const entry=score(s,info);
          if(!exact||entry?.hit===info.query)add(id,sample[i],entry);
        });
        if(obsolete())return [];
        if(exact&&hits.length>=limit)break;
      }
    }
    if(!exact)tally(start);
  }
  const seen=new Set(),nByBook={},out=[];
  hits.sort((a,b)=>exact?a.p-b.p:b.weight-a.weight);
  for(const hit of hits){
    const key=hit.id+':'+hit.p;
    if(seen.has(key))continue;
    if(!exact&&list.length>1&&nByBook[hit.id]>=4)continue;
    seen.add(key);nByBook[hit.id]=(nByBook[hit.id]||0)+1;out.push(hit);
    if(out.length>=limit)break;
  }
  return out;
}
// Replace only the affected PDF pages and their postings in one transaction.
// Keep the original text layer separately, even after repeated corrections.
async function supplement(id,edits){
  const keys=Object.keys(edits).map(Number);
  if(!keys.length)return;
  const conn=await db,old=await postings(id);
  if(!old)throw Error('未能打开书籍索引。请重新导入文件。');
  const pages=[],patches=[];
  for(let k=0;k<keys.length;k+=80){
    const batch=keys.slice(k,k+80),tx=conn.transaction(['pages','text']);
    const pairs=await Promise.all(batch.map(p=>Promise.all([tx.objectStore('pages').get([id,p]),tx.objectStore('text').get([id,p])])));
    for(let j=0;j<batch.length;j++){
      const p=batch[j],[part,text]=pairs[j],details=part||{};
      if(!Number.isInteger(p)||p<0||p>65535||typeof text!=='string')throw Error('无法核对原书页码。');
      const base=details.original??text,extra=edits[p].trim();
      const combined=[base,extra].filter(Boolean).join('\n');
      if(extra)details.original=base;else delete details.original;
      pages.push({p,details,text:combined});
      patches.push(indexTexts([combined],p));
    }
  }
  const mask=new Uint8Array(65536);for(const p of keys)mask[p]=1;
  const keep=new Uint32Array(old.length);
  let used=0;for(const tag of old)if(!mask[tag&65535])keep[used++]=tag;
  const index=joinIndexes([keep.subarray(0,used),...patches]),row=inventory(index);
  const tx=conn.transaction(['postings','pages','text'],'readwrite');
  for(const {p,details,text}of pages){
    tx.objectStore('pages').put(details,[id,p]);
    tx.objectStore('text').put(text,[id,p]);
  }
  tx.objectStore('postings').put(index,id);
  tx.objectStore('postings').put({id,row},['shelf',id]);
  await tx.done;
  drop(id);cacheIndex(id,index);cacheRow(id,row);
  return index.byteLength;
}
self.onmessage=async({data:m})=>{
  const {request,op,id}=m;
  try{
    let result;
    if(op==='supplement')result=await supplement(id,m.edits);
    if(op==='build')result=await build(id,m.count);
    if(op==='text')result=await textImport(id,m.buffer,m.md);
    if(op==='search')result=await search(m);
    if(op==='remove')drop(id);
    self.postMessage({request,result});
  }catch(error){self.postMessage({request,error:error.message})}
};
