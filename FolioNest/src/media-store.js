import {db} from './db.js';

// Imported book resources use the lower part of the compound index.
export const firstMedia=1e12;
const scope=id=>IDBKeyRange.bound([id,firstMedia],[id,Number.MAX_SAFE_INTEGER]);
export const mediaCount=async id=>(await db).count('assets',scope(id));
export const mediaRows=async id=>(await db).getAll('assets',scope(id));

// Android's system picker returns content:// references. A slice can pass a
// read check, then fail with InvalidBlob when IndexedDB copies its backing file.
// Retain independent chunks, and reuse each read for backup validation.
export async function ownAttachment(file,visit){
  const parts=[],step=1024*1024;
  for(let at=0;at<file.size;at+=step){
    const data=new Uint8Array(await file.slice(at,at+step).arrayBuffer());
    if(data.length!==Math.min(step,file.size-at))throw Error('附件读取不完整，请重新选择。');
    visit?.(data,at+step>=file.size);
    parts.push(new Blob([data]));
  }
  return new Blob(parts,{type:file.type});
}

// A repeat import only adds missing page/time pins. Never replace an existing
// recording with bytes supplied by an archive, even when its ID matches.
export async function addMedia(id,rows){
  if(!rows.length)return 0;
  const tx=(await db).transaction('assets','readwrite');
  let added=0;
  try{
    for(const row of rows){
      const key=[id,row.id],old=await tx.store.get(key);
      if(!old){await tx.store.add(row,key);added++;continue}
      if(old.name!==row.name||old.blob?.size!==row.blob.size)
        throw Error('本机有编号相同但内容不同的附件，请保留两个副本。');
      const pins=old.pins.slice(),seen=new Set(pins.map(a=>a.p+'/'+a.seconds));
      for(const pin of row.pins){
        const k=pin.p+'/'+pin.seconds;
        if(!seen.has(k)){seen.add(k);pins.push(pin)}
      }
      if(old.pins.length!==pins.length)
        await tx.store.put({...old,pins:pins.sort((a,b)=>a.seconds-b.seconds)},key);
    }
    await tx.done;
  }catch(e){
    try{tx.abort()}catch{}
    await tx.done.catch(()=>{});
    if(e.name==='QuotaExceededError')throw Error('本机存储空间不足，未写入附件。');
    if(e.message?.includes('InvalidBlob'))throw Error('系统文件无法写入书库，请先保存到本机再选择。');
    throw e;
  }
  window.dispatchEvent(new CustomEvent('folioMediaChange',{detail:id}));
  return added;
}
