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
  if(n>2*1024*1024) throw new Error('文档正文超过 200 万字符。');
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

function utf16(value) {
  const a=new Uint8Array(2*value.length);
  for(let i=0;i<value.length;i++) set16(a,2*i,value.charCodeAt(i));
  return a;
}

// One Normal paragraph style plus the reserved built-in style slots.
function styles() {
  const a=new Uint8Array(82);
  set16(a,0,18); set16(a,2,15); set16(a,4,10); set16(a,6,1);
  set16(a,8,0x0fff); set16(a,10,15);
  set16(a,20,32); set16(a,22,0x6000);set16(a,24,0xfff1);
  set16(a,26,2); set16(a,28,32);set16(a,32,6);
  a.set(utf16('Normal'),34);set16(a,48,2);
  return a;
}

export function writeDoc(text) {
  const plain=text.replace(/\r\n?/g,'\n').replace(/\n/g,'\r')+'\r';
  const data=utf16(plain), start=2048, end=start+data.length;
  const first=Math.ceil(end/512), chp=first*512, pap=chp+512;
  // A paragraph needs a boundary in the PAPX FKP even when its style is
  // unchanged. Otherwise Word displays the line breaks inside one paragraph.
  const breaks=[start];
  for(let i=0;i<plain.length;i++) if(plain.charCodeAt(i)===13) breaks.push(start+2*(i+1));
  if(breaks.length>150001) throw new Error('DOC 最多支持 15 万段，请改存为其他格式。');
  const pages=Math.ceil((breaks.length-1)/29);
  const w=new Uint8Array(Math.max(pap+512*pages,4096));
  const t=new Uint8Array(Math.max(4096,1024+8*pages));
  set16(w,0,0xa5ec);set16(w,2,0xc1);set16(w,6,0x409);
  set16(w,10,0x1204);set16(w,12,0xbf);w[19]=0x10;
  set32(w,24,start);set32(w,28,end);set16(w,32,14);set16(w,60,0x804);
  set16(w,62,22);set32(w,64,pap+512*pages);set32(w,76,plain.length);
  for(const k of [108,120,132]) set32(w,k,0xfffff);
  set16(w,152,93);
  w.set(data,start);
  let offset=0;
  const entry=(index,bytes)=>{
    set32(w,154+index*8,offset); set32(w,158+index*8,bytes.length);
    t.set(bytes,offset);offset+=bytes.length;
  };
  const style=styles();entry(0,style);offset=0;entry(1,style);
  const sec=new Uint8Array(20);
  set32(sec,4,plain.length);set32(sec,10,0xffffffff);set32(sec,16,0xffffffff);
  entry(6,sec);
  const chpx=new Uint8Array(12);
  set32(chpx,0,start);set32(chpx,4,end);set32(chpx,8,chp/512);entry(12,chpx);
  set32(w,chp,start);set32(w,chp+4,end);w[chp+511]=1;
  const papx=new Uint8Array(8*pages+4);
  for(let i=0;i<pages;i++) {
    const pos=pap+512*i, first=29*i, len=Math.min(29,breaks.length-1-first);
    set32(papx,i*4,breaks[first]); set32(papx,(pages+1+i)*4,pos/512);
    for(let j=0;j<=len;j++) set32(w,pos+j*4,breaks[first+j]);
    for(let j=0;j<len;j++) w[pos+4*(len+1)+13*j]=253;
    w[pos+506]=1;w[pos+511]=len;
  }
  set32(papx,pages*4,end); entry(13,papx);
  const fonts=new Uint8Array(56);
  fonts[0]=1; fonts[4]=51; fonts[5]=38;set16(fonts,6,400);
  fonts.set(utf16('Arial'),44);entry(15,fonts);
  const dop=new Uint8Array(500);set16(dop,0,0x20);set16(dop,2,4);
  set16(dop,4,0x831); set32(dop,38,plain.length-1);entry(31,dop);
  const clx=new Uint8Array(21);
  clx[0]=2;set32(clx,1,16);set32(clx,9,plain.length);set32(clx,15,start);
  entry(33,clx);
  const c=CFB.utils.cfb_new();
  CFB.utils.cfb_add(c,'WordDocument',w);CFB.utils.cfb_add(c,'1Table',t);
  return new Uint8Array(CFB.write(c,{type:'array'}));
}


