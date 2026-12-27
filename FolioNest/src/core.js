// Fixed, zero-based source locations remain stable across different font sizes.
export const supported=['txt','md','markdown','epub','doc','docx','ppt','pptx','pdf'];
export const extension=n=>n.slice(n.lastIndexOf('.')+1).toLowerCase();
export const basename=n=>n.replace(/\.[^.]+$/,'');
export const blankNotes=()=>({entries:[],flags:[],ink:{},styles:{},titles:{},papers:{},layers:{}});
export const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim();
export const clip=(s,n=100)=>s.length>n?s.slice(0,n)+'…':s;
export const crumb=book=>[...book.folder.split('/'),book.name].join(' › ');
export const pageLabel=(book,p)=>book.kind==='board'?'第 '+(p+1)+' 张':book.kind==='pptx'||book.kind==='ppt'?'幻灯片 '+(p+1):'第 '+(p+1)+' 页';
export const titleAt=(book,p)=>book.outline?.filter(a=>a.p<=p).at(-1)?.t||'';
export function plain(bytes){
  if(bytes[0]===255&&bytes[1]===254)return new TextDecoder('utf-16le').decode(bytes);
  if(bytes[0]===254&&bytes[1]===255)return new TextDecoder('utf-16be').decode(bytes);
  try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
  catch{return new TextDecoder('gb18030').decode(bytes)}
}
export function segments(input,markdown=false){
  const raw=input.replace(/\r\n?/g,'\n').replace(/\u0000/g,'');
  const pages=[],outline=[];
  let text='',fence=false;
  function finish(){
    if(text.trim()){pages.push({text:text.trimEnd()});}
    text='';
  }
  const chapter=/^(?:第[〇○零一二三四五六七八九十百千万两\d]+[卷部篇章节讲回集]|(?:chapter|part|section|lecture)\s+[ivxlcdm\d]+|卷[一二三四五六七八九十\d]|序言|前言|后记|尾声|附录|引言)/iu;
  for(let row of raw.split('\n')){
    const clean=row.trim(),md=markdown&&/^#{1,4}\s/.test(clean);
    if(!fence && clean.length>0 && clean.length<=105 && (chapter.test(clean)||md)){
      if(!md||/^#{1,2}\s/.test(clean)||text.length>520)finish();
      outline.push({p:pages.length,t:clean.replace(/^#{1,4}\s*/,''),level:md?clean.indexOf(' '):1});
    }
    if(markdown&&/^(?:\x60\x60\x60|~~~)/.test(clean))fence=!fence;
    const cap=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(row)?1180:2200;
    if(!fence && text.length>cap*.63 && text.length+row.length>cap)finish();
    while(row.length>cap*1.35){
      if(text.length)finish();
      let i=cap;
      while(i>cap*.72&&!/[。！？，；.!?;,\s]/.test(row[i]))i--;
      if(i<=cap*.72)i=cap;
      if(/[\uD800-\uDBFF]/.test(row[i]))i++;
      text=row.slice(0,i+1);row=row.slice(i+1);finish();
    }
    if(row||text)text+=row+'\n';
    if(text.length>(fence?10000:cap))finish();
  }
  finish();
  return {pages,outline:outline.filter(h=>h.p<pages.length)};
}
export function notesText(book,notes){
  const parts=['# '+book.title,'',crumb(book),''];
  for(const e of [...notes.entries].sort((a,b)=>a.p-b.p||a.at-b.at)){
    parts.push('## '+pageLabel(book,e.p)+'  '+titleAt(book,e.p),'');
    if(e.quote)parts.push(...e.quote.split('\n').map(x=>'> '+x),'');
    if(e.body)parts.push(e.body,'');
  }
  if(notes.flags.length)parts.push('## 书签','',...notes.flags.map(p=>'- '+pageLabel(book,p)+' '+titleAt(book,p)),'');
  const drawings=Object.entries(notes.ink).filter(([,v])=>v.length);
  if(drawings.length){
    parts.push('## 手写笔迹','');
    for(const [p,list] of drawings){
      parts.push('- '+pageLabel(book,+p)+' · '+list.length+' 笔');
      for(const a of list)if(a.text)parts.push('  '+a.text);
    }
    parts.push('','笔迹坐标保存在同目录的 FolioNest 数据副本，可在应用中导出 PNG 或 PDF。');
  }
  return parts.join('\n');
}
// Fold neighbouring word pairs to compact, page-scoped postings. Every result is
// checked against stored text so collisions do not become AI citations.
function hash(s){
  let h=2166136261;
  for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
  return (h^(h>>>16))&65535;
}
const parts=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+|(?:(?![\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}])[\p{L}\p{N}_])+/gu;
export function grams(s){
  const terms=new Set();
  for(const [term] of norm(s).matchAll(parts)){
    const n=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(term[0])?2:3;
    if(term.length<n)terms.add(term);
    else for(let i=0;i+n<=term.length;i++)terms.add(term.slice(i,i+n));
  }
  return terms;
}
export function indexTexts(texts,offset=0){
  const packed=[];
  for(let j=0;j<texts.length;j++){
    if(j+offset>=65536)throw Error('单本书最多 65,536 页，请分卷导入。');
    for(const gram of grams(texts[j]))packed.push(hash(gram)*65536+j+offset);
  }
  return Uint32Array.from(packed);
}
export function joinIndexes(arr){
  const result=new Uint32Array(arr.reduce((n,a)=>n+a.length,0));
  let offset=0;
  for(const b of arr){result.set(b,offset);offset+=b.length}
  return result.sort();
}
function bound(data,n){
  let lo=0,hi=data.length;
  while(lo<hi){const m=(lo+hi)>>>1;if(data[m]<n)lo=m+1;else hi=m;}
  return lo;
}
const east=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
const completeGram=g=>g.length>=3||g.length>=2&&east.test(g);
export function terms(input,aliases=[],exact=false){
  const query=norm(input).slice(0,500);
  const words=exact?[]:query.replace(
    /我在哪本书里读过|我在哪页记下了|我想找一本|我想找|我还记得|我只记得|我记得|记得有|帮我找|找一下|查一下|找一本|我要找|有没有|有哪些|哪本书|哪一本|那本书|有一本|一篇|一本|哪个目录|那本|里面|还有一个|好像还有|好像有|关于|那一页|有一段|提到了|提到|讲到了|讲到|讲的是|说的是|好像是|书名|那段话|那句话|在哪里|在哪页|的书|的那本|怎么找|是什么|相关的|讲过|写到了|写到|有关|找找|记不清|不记得|忘了|是哪本|帮我|给我/g,' ')
    .replace(/\b(?:where|can you|looking for|book|find|which|that|there|does|about|chapter|mentions?|what|with|and|the|was|from)\b/gi,' ')
    .replace(/[的与和及里吗了]/g,' ').match(parts)||[];
  const relevant=[...new Set([...words,...aliases.map(norm)].filter(v=>v.length>=2&&v.length<=120))];
  const phrases=exact?[query]:[...new Set([query,...relevant])];
  const basis=exact||!relevant.length?[query]:relevant;
  let tokens=[...new Set(basis.flatMap(s=>[...grams(s)]))].slice(0,100);
  if(!tokens.some(completeGram)&&!exact)tokens=[...new Set([...tokens,...grams(query)])].slice(0,100);
  const tags=tokens.map(hash),indexed=tokens.some(completeGram);
  const ceiling=phrases.reduce((n,p)=>n+(p===query?80:Math.min(32,p.length*4)),tokens.length*2);
  return {phrases,tokens,query,tags,indexed,ceiling};
}
// A coarse, book-level directory is separate from the full page index. Sparse
// reports use sorted tags, dense volumes at most 8 KiB. A positive match is
// always rechecked in the page text, including when two tags collide.
export function inventory(index){
  const n=Math.min(index.length,4096),short=new Uint16Array(n);
  let last=-1,count=0,bitmap;
  for(let i=0;i<index.length;i++){
    const tag=index[i]>>>16;
    if(tag===last)continue;
    last=tag;
    if(count<4096){short[count++]=tag;continue}
    if(!bitmap){
      bitmap=new Uint8Array(8192);
      for(const t of short)bitmap[t>>>3]|=1<<(t&7);
    }
    bitmap[tag>>>3]|=1<<(tag&7);
  }
  return bitmap||short.slice(0,count);
}
export function mayContain(row,info){
  if(!row||!info.indexed)return true;
  if(row instanceof Uint8Array)return info.tags.some(n=>row[n>>>3]&(1<<(n&7)));
  return info.tags.some(n=>row[bound(row,n)]===n);
}
export function rankedPages(index,info,count,max=36){
  if(!info.indexed)return null;
  const scores=new Float32Array(count);
  for(const key of info.tags){
    const tag=key*65536,begin=bound(index,tag),end=bound(index,tag+65536);
    const weight=Math.log(2+count/(1+end-begin));
    for(let i=begin;i<end;i++){scores[index[i]&65535]+=weight;}
  }
  const top=[];
  if(max>=count){
    for(let p=0;p<count;p++)if(scores[p]>0)top.push(p);
    return top;
  }
  for(let p=0;p<count;p++)if(scores[p]>0){
    if(top.length===max&&top[top.length-1].value>=scores[p])continue;
    let j=top.length;
    while(j>0&&top[j-1].value<scores[p])j--;
    top.splice(j,0,{p,value:scores[p]});if(top.length>max)top.pop();
  }
  return top.map(t=>t.p);
}
export function score(raw,info,source=norm(raw)){
  let weight=0,pos=-1,hit='';
  for(const word of info.phrases){
    const i=source.indexOf(word);
    if(i<0)continue;
    weight+=word===info.query?80:Math.min(32,word.length*4);
    if(!hit){pos=i;hit=word}
  }
  for(const g of info.tokens){
    const i=source.indexOf(g);
    if(i<0)continue;
    if(!hit){pos=i;hit=g}
    weight+=2;
  }
  if(!weight)return null;
  const text=String(raw).replace(/\s+/gu,' ').trim(),left=Math.max(0,pos-48);
  return {weight,hit,snippet:(left?'…':'')+clip(text.slice(left),148)};
}
