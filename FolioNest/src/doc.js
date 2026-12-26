// Word 97-2003. The CFB container is separate from the Word binary text streams.
// See MS-DOC sections 2.5 (FIB), 2.8 (PLCs), 2.9 (Clx, Pcd) and 3.1 (retrieving text).
import CFB from 'cfb';

const view = data => new DataView(data.buffer, data.byteOffset, data.byteLength);
const u16 = (a, k) => view(a).getUint16(k, true);
const u32 = (a, k) => view(a).getUint32(k, true);
const set16 = (a, k, v) => view(a).setUint16(k, v, true);
const set32 = (a, k, v) => view(a).setUint32(k, v, true);
const err = () => { throw new Error('此 DOC 的结构不受支持或内容已损坏。请先用 Word 另存为 DOCX。'); };

export function readDoc(bytes) {
  const file = CFB.read(bytes, {type:'array'});
  const get = name => { const bytes=CFB.find(file, '/' + name)?.content; return bytes && new Uint8Array(bytes); };
  const w = get('WordDocument');
  if (!w || u16(w,0)!==0xa5ec || u16(w,2)<0xc1) err();
  const flags=u16(w,10);
  if (flags & 0x8100) throw new Error('无法打开加密的 DOC，请先在 Word 中解除加密。');
  const table = get(flags&512 ? '1Table' : '0Table');
  const lw = 34+2*u16(w,32), fc=lw+2+4*u16(w,lw);
  if (!table || u16(w,fc)<=33) err();
  const n=u32(w,lw+14);
  if(n>8*1024*1024) throw new Error('文档正文超过 800 万字符。');
  let p=u32(w,fc+2+33*8);
  const end=p+u32(w,fc+6+33*8);
  if (end>table.length) err();
  while(p<end && table[p]===1) p+=3+u16(table,p+1);
  if(table[p++]!==2) err();
  const size=u32(table,p);p+=4;
  const count=(size-4)/12;
  if(!Number.isInteger(count)||count<=0||p+size>end||u32(table,p)!==0) err();
  const pieces=[];
  let i=0;
  for(; i<count; i++) {
    const cp=u32(table,p+4*i);
    if(cp>=n) break;
    const len=Math.min(n,u32(table,p+4*i+4))-cp;
    const raw=u32(table,p+4*(count+1)+8*i+2);
    const compressed=!!(raw&0x40000000);
    const off=(raw&0x3fffffff)/(compressed?2:1);
    const limit=off+len*(compressed?1:2);
    if(len<0 || limit>w.length) err();
    const encoding=compressed?'windows-1252':'utf-16le';
    pieces.push(new TextDecoder(encoding,{ignoreBOM:true}).decode(w.subarray(off,limit)));
  }
  if(u32(table,p+4*i)<n) err();
  return pieces.join('').replace(/\x13[^\x13-\x15]*\x14/g,'').replace(/\r$/,'')
    .replace(/\r\x07/g,'\t').replace(/[\r\v\f]/g,'\n').replace(/[\x00-\x08\x0e-\x1f]/g,'');
}

