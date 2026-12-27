import {uuid} from './host.js';
import {extension,basename,supported,clip} from './core.js';
import {paperInfo,safeLayers} from './stationery.js';
const tools=['tape','stamp','pen','marker','text','rect','circle','line','arrow','photo'];
export function mergeBackup(raw,b,previous){
  if(raw.length>48000000)throw Error('副本超过 48 MB。');
  const {schema,book,notes}=JSON.parse(raw);
  if(schema!==1||typeof book?.id!=='string'||!notes?.entries||!Array.isArray(notes.entries)||!Array.isArray(notes.flags))throw Error('这不是完整的 FolioNest 笔记副本。');
  if(b.kind==='board'?book.kind!=='board':(b.id!==book.id&&(!b.hash||b.hash!==book.hash)))throw Error('副本与当前书籍不匹配。');
  let count=b.count;
  if(b.kind==='board'&&Number.isInteger(book.count))count=Math.min(10000,Math.max(count,book.count));
  const valid=p=>Number.isInteger(p)&&p>=0&&p<count;
  const entries=[...previous.entries],known=new Set(entries.map(t=>t.id));
  for(const e of notes.entries){
    if(!e||!valid(e.p)||known.has(e.id))continue;
    const id=typeof e.id==='string'&&/^[a-z0-9-]{16,64}$/i.test(e.id)?e.id:uuid();
    known.add(id);entries.push({id,p:e.p,quote:String(e.quote||'').slice(0,16000),body:String(e.body||'').slice(0,90000),
      at:Number.isFinite(e.at)?e.at:Date.now(),hue:['gold','sky','rose','sage'].includes(e.hue)?e.hue:'gold'});
  }
  const flags=[...new Set([...previous.flags,...notes.flags.filter(valid)])].sort((x,y)=>x-y);
  // A new blank notebook may already have a default cover and paper.
  // Import the source template there, but keep the paper behind existing notes.
  const occupied=new Set([...previous.entries.map(e=>e.p),...previous.flags]);
  for(const [p,strokes] of Object.entries(previous.ink||{}))if(strokes?.length)occupied.add(+p);
  const ink={...previous.ink},styles={...previous.styles};
  for(const [k,v] of Object.entries(notes.styles||{}))if(valid(+k)&&!occupied.has(+k)&&['blank','dots','lines','grid','cornell'].includes(v))styles[+k]=v;
  for(const [k,list]of Object.entries(notes.ink||{})){
    if(!valid(+k)||!Array.isArray(list))continue;
    const target=[...(ink[+k]||[])],seen=new Set(target.map(a=>JSON.stringify([a.points,a.text,a.tool,a.photo])));
    for(const a of list){
      if(!a||!tools.includes(a.tool)||!Array.isArray(a.points)||!a.points.length||a.points.length>120000)continue;
      if(!a.points.every(pt=>Array.isArray(pt)&&pt.length===3&&pt.every((v,i)=>Number.isFinite(v)&&(i<2&&b.kind==='board'?Math.abs(v)<=Number.MAX_SAFE_INTEGER/1024:v>=0&&v<=1))))continue;
      if(a.tool==='photo'&&(b.kind!=='board'||typeof a.photo!=='string'||a.photo.length>2500000||!/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(a.photo)))continue;
      const key=JSON.stringify([a.points,a.text,a.tool,a.photo]);if(seen.has(key))continue;
      seen.add(key);target.push({points:a.points,tool:a.tool,photo:a.tool==='photo'?a.photo:undefined,color:/^#[\da-f]{6}$/i.test(a.color)?a.color:'auto',
        layer:Number.isInteger(a.layer)&&a.layer>0&&a.layer<=12?a.layer:1,stamp:Math.max(0,Math.min(7,Number(a.stamp)|0)),waveHeight:Math.min(8,Math.max(.5,+a.waveHeight||1.3)),opacity:Math.min(100,Math.max(5,+a.opacity||100)),pattern:["zigzag","dotted","wave","double","dash"].includes(a.pattern)?a.pattern:"solid",nib:["ball","pencil"].includes(a.nib)?a.nib:"steel",size:Math.min(12,Math.max(1,+a.size||3)),text:a.tool==='text'?String(a.text||'').slice(0,2000):undefined,pressure:!!a.pressure,tip:Math.min(100,Math.max(0,+a.tip||0)),sensitivity:Math.min(100,Math.max(0,Number.isFinite(a.sensitivity)?a.sensitivity:70))});
    }
    ink[+k]=target;
  }
  const titles={...previous.titles},ocr={...previous.ocr};
  for(const [key,value]of Object.entries(notes.titles||{})){
    if(valid(+key)&&typeof value==='string'&&!(+key in titles))titles[+key]=value.slice(0,500);
  }
  if(b.kind==='pdf'){
    for(const [key,value]of Object.entries(notes.ocr||{})){
      if(valid(+key)&&typeof value==='string'&&value.trim()&&!(+key in ocr))ocr[+key]=value.slice(0,30000);
    }
    if(Object.values(ocr).reduce((n,s)=>n+s.length,0)>4500000)throw Error('副本中的识别文字过多，请分开导入。');
  }
  const papers={...previous.papers},layers={...previous.layers};
  for(const [key,value]of Object.entries(notes.papers||{}))if(valid(+key)&&(!papers[+key]||!occupied.has(+key)))papers[+key]=paperInfo(value);
  for(const [key,value]of Object.entries(notes.layers||{}))if(valid(+key)&&!layers[+key])layers[+key]=safeLayers(value);
  return {notes:{entries,flags,ink,styles,titles,ocr,papers,layers},count};
}

export function checkRecord(input,file){
  const {schema,book:b,notes}=JSON.parse(input);
  if(schema!==1||!b||typeof b.id!=='string'||!/^[a-z0-9-]{20,48}$/i.test(b.id)||!notes||!Array.isArray(notes.entries)||!Array.isArray(notes.flags))
    throw Error('书库记录格式不完整。');
  if(!file.name||!file.folder||file.folder!==b.folder||file.name!==b.name||b.origin!=='device'||b.kind!==extension(file.name)||
    (!supported.includes(b.kind)&&b.kind!=='board')||typeof b.hash!=='string'||!/^[a-f0-9]{64}$/i.test(b.hash))
    throw Error('记录与文件不一致，请确认目录和原文件。');
  if(!Number.isInteger(b.count)||b.count<1||b.count>(b.kind==='board'?10000:65536))throw Error('页码范围无效。');
  const str=(v,limit)=>typeof v==='string'?clip(v,limit):'';
  return {id:b.id,folder:file.folder,name:file.name,hash:b.hash.toLowerCase(),kind:b.kind,
    title:str(b.title,200)||basename(b.name),author:str(b.author,110),origin:'device',count:b.count,
    fav:!!b.fav,tags:Array.isArray(b.tags)?b.tags.filter(s=>typeof s==='string').map(s=>clip(s,120)).slice(0,100):[],
    bytes:Number.isSafeInteger(b.bytes)?b.bytes:0,page:Number.isInteger(b.page)?Math.min(b.count-1,Math.max(b.page,0)):0,
    added:Number.isFinite(b.added)?b.added:Date.now(),last:Number.isFinite(b.last)?b.last:0,outline:[]};
}
