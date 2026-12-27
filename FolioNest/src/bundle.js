import {Zip,ZipPassThrough} from 'fflate';
import {mediaRows,firstMedia,ownAttachment} from './media-store.js';
import {mergeBackup} from './backup.js';
import {jsonCopy} from './library.js';

// A normal stored ZIP lets people recover a recording or the editable JSON on
// its own. Stream one MiB at a time instead of duplicating a video in base64.
const MB=1024*1024,maxFiles=4096,maxZip=0xffe00000;
const read=async(blob,start=0,end=blob.size)=>new Uint8Array(await blob.slice(start,end).arrayBuffer());
const text=new TextDecoder('utf-8',{fatal:true});
const data=(bytes)=>new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
const valid=(condition)=>{if(!condition)throw Error('备份不完整或已被修改，请选择由 FolioNest 导出的原始 ZIP 文件。')};
const mimeOf=(type,video)=>/^(audio|video)\/[a-z0-9.+-]+$/i.test(type)?type:video?'video/mp4':'audio/webm';
function suffix(name,mime){
  const ext=name.toLowerCase().match(/\.(mp3|m4a|wav|oga|ogg|mp4|mov|m4v|mkv|aif|aiff|wma|avi|wmv|3gp|flac|aac|opus|webm)$/)?.[1];
  return ext||({'video/mp4':'mp4','audio/mp4':'m4a','audio/ogg':'ogg','audio/mpeg':'mp3','audio/wav':'wav'})[mime]||'webm';
}
async function through(entry,blob){
  for(let at=0;at<blob.size;at+=MB)entry.push(await read(blob,at,at+MB),at+MB>=blob.size);
}
export async function packNotes(book,notes,progress){
  const rows=await mediaRows(book.id);
  const raw=jsonCopy({...book,cover:undefined},notes);
  if(raw.length>48000000)throw Error('笔记内容超过 48 MB，请分开导出图片与笔记。');
  const clips=rows.map(({id,name,blob,video,p,pins},i)=>{
    const mime=mimeOf(blob.type.split(';')[0],video);
    return {id,name,mime,video,p,pins,size:blob.size,path:'media/'+String(i+1).padStart(4,'0')+'.'+suffix(name,mime)};
  });
  const index=new Blob([JSON.stringify({format:'FolioNest',version:1,clips})]);
  const files=[['notes.folio.json',new Blob([raw])],['index.json',index],...rows.map((a,i)=>[clips[i].path,a.blob])];
  if(rows.length>maxFiles||index.size>16*MB||files.reduce((n,[,b])=>n+b.size,0)>maxZip-2*MB)
    throw Error('附件总量超过单个 ZIP 的容量，请将较大的音视频单独另存。');
  const parts=[];
  let complete=false,failure;
  const zip=new Zip((error,chunk,last)=>{
    if(error){failure=error;return}
    parts.push(chunk.length>65536?new Blob([chunk]):chunk);
    if(last)complete=true;
  });
  let i=0;
  for(const [path,blob] of files){
    if(i>=2)progress('正在备份音视频 '+(i-1)+' / '+rows.length);
    if(!blob.size||blob.size>512*MB)throw Error('附件为空或超过 512 MB，请检查后另存。');
    const file=new ZipPassThrough(path);zip.add(file);
    await through(file,blob);if(failure)throw failure;
    i++;
  }
  zip.end();if(failure)throw failure;valid(complete);
  return new Blob(parts,{type:'application/zip'});
}

// Read only the exact uncompressed layout above. No paths from an archive are
// extracted to disk. Bounded slices keep large video data out of the JS heap.
async function directory(file){
  valid(file.size>=22&&file.size<=maxZip);
  const end=data(await read(file,file.size-22));
  const n=end.getUint16(10,true),size=end.getUint32(12,true),start=end.getUint32(16,true);
  valid(end.getUint32(0,true)===0x06054b50&&!end.getUint32(4,true)&&end.getUint16(8,true)===n&&
    n>=2&&n<=maxFiles+2&&size<=MB&&start+size===file.size-22&&!end.getUint16(20,true));
  const bytes=await read(file,start,start+size),view=data(bytes),items=new Map();
  let at=0,offset=0;
  for(let i=0;i<n;i++){
    valid(at+46<=size&&view.getUint32(at,true)===0x02014b50);
    const u16=k=>view.getUint16(at+k,true),u32=k=>view.getUint32(at+k,true);
    const length=u32(24),len=u16(28),crc=u32(16);
    // fflate writes bit 3 only in the local streaming header.
    valid((u16(8)===0||u16(8)===8)&&!u16(10)&&u32(20)===length&&length>0&&length<=512*MB&&
      u32(42)===offset&&!u16(30)&&!u16(32)&&!u16(34)&&len<=64&&at+46+len<=size);
    const path=text.decode(bytes.subarray(at+46,at+46+len));
    valid(!items.has(path)&&/^(?:notes\.folio\.json|index\.json|media\/\d{4}\.[a-z0-9]{2,5})$/.test(path));
    const begin=offset+30+len,stop=begin+length;
    valid(stop+16<=start);
    const header=await read(file,offset,begin),h=data(header);
    valid(h.getUint32(0,true)===0x04034b50&&h.getUint16(6,true)===8&&!h.getUint16(8,true)&&
      h.getUint16(26,true)===len&&!h.getUint16(28,true)&&text.decode(header.subarray(30))===path);
    const tag=data(await read(file,stop,stop+16));
    valid(tag.getUint32(0,true)===0x08074b50&&tag.getUint32(4,true)===crc&&tag.getUint32(8,true)===length&&tag.getUint32(12,true)===length);
    items.set(path,{begin,stop,crc});
    offset=stop+16;at+=46+len;
  }
  valid(at===size&&offset===start);
  return items;
}
export async function unpackNotes(file,book,previous,progress){
  const items=await directory(file);
  async function checked(path,max,type){
    const entry=items.get(path);valid(entry&&entry.stop-entry.begin<=max);
    items.delete(path);
    const blob=file.slice(entry.begin,entry.stop,type);
    const check=new ZipPassThrough(path);check.ondata=()=>{};
    const local=await ownAttachment(blob,(data,final)=>check.push(data,final));
    valid((check.crc>>>0)===entry.crc);
    return local;
  }
  const raw=await checked('notes.folio.json',192*MB,'application/json');
  const result=mergeBackup(await raw.text(),book,previous);
  const manifest=await checked('index.json',16*MB,'application/json');
  const {format,version,clips}=JSON.parse(await manifest.text());
  valid(format==='FolioNest'&&version===1&&Array.isArray(clips)&&clips.length===items.size);
  const rows=[],seen=new Set(),page=p=>Number.isInteger(p)&&p>=0&&p<result.count;
  for(const clip of clips){
    progress('正在校验音视频 '+(rows.length+1)+' / '+clips.length);
    const {id,name,video,mime,path,size,p,pins}=clip;
    valid(Number.isSafeInteger(id)&&id>=firstMedia&&!seen.has(id));
    seen.add(id);
    valid(typeof name==='string'&&!!name.length&&name.length<=1024&&!/[\x00-\x1f\\/:*?"<>|]/.test(name)&&
      typeof video==='boolean'&&typeof mime==='string'&&mime.length<=100&&mime===mimeOf(mime,video));
    valid(/\.(mp3|m4a|wav|oga|ogg|mp4|mov|m4v|mkv|flac|aac|opus|webm|aif|aiff|wma|avi|wmv|3gp)$/i.test(name));
    valid(page(p)&&Array.isArray(pins)&&pins.every(a=>page(a?.p)&&Number.isFinite(a.seconds)&&a.seconds>=0));
    const blob=await checked(path,512*MB,mime);
    valid(blob.size===size);
    rows.push({id,name,video,blob,p,pins:pins.map(({p,seconds})=>({p,seconds}))});
  }
  valid(!items.size);
  return {...result,rows};
}
