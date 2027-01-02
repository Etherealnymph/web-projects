import {zipSync, unzipSync, strToU8} from 'fflate';
import iconv from 'iconv-lite';
import {readDoc, writeDoc} from './doc.js';

export const limit=2*1024*1024;
export function ext(name) {
  const dot=name.lastIndexOf('.');
  return dot<0?'':name.slice(dot+1).toLowerCase();
}
export const scriptType=name=>({__proto__:null,sh:'sh',bash:'sh',bat:'bat',cmd:'bat'})[ext(name)];
export const isWord=name=>['doc','docx'].includes(ext(name));
export const isHTML=name=>['htm','html','xhtml'].includes(ext(name));
export const runner=name=>({__proto__:null,py:'py',pyw:'py',c:'c',cpp:'cpp',cc:'cpp',cxx:'cpp',js:'js',mjs:'js',java:'java',ts:'ts',sql:'sql'})[ext(name)] || null;
export const lang=name=>({__proto__:null,py:'Python',pyw:'Python',c:'C',h:'C / C++',cpp:'C++',cc:'C++',cxx:'C++',hpp:'C++',htm:'HTML',html:'HTML',xhtml:'HTML',js:'JavaScript',mjs:'JavaScript',jsx:'JSX',ts:'TypeScript',tsx:'TSX',java:'Java',kt:'Kotlin',kts:'Kotlin',json:'JSON',css:'CSS',yaml:'YAML',yml:'YAML',xml:'XML',svg:'SVG',md:'Markdown',markdown:'Markdown',sh:'Shell',bash:'Shell',bat:'Batch',cmd:'Batch',sql:'SQL',rs:'Rust',cs:'C#',txt:'纯文本',doc:'Word · DOC',docx:'Word · DOCX'})[ext(name)] || (ext(name).slice(0,10).toUpperCase() || '纯文本');

import {toBase64,fromBase64} from './base64.js';
export {toBase64,fromBase64};

const xmlns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const escapeXml=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
const xmlHead='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const types=xmlHead+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>';
const rels=xmlHead+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
function runXml(text, style) {
  let tags='';
  if(style) {
    if(style.b) tags+='<w:b/>';
    if(style.i) tags+='<w:i/>';
    if(style.u) tags+='<w:u w:val="single"/>';
    if(/^#[0-9a-f]{6}$/i.test(style.color)) tags+='<w:color w:val="'+style.color.slice(1).toUpperCase()+'"/>';
  }
  return '<w:r>'+(tags?'<w:rPr>'+tags+'</w:rPr>':'')+text.split('\t').map(part=>'<w:t xml:space="preserve">'+escapeXml(part)+'</w:t>').join('<w:tab/>')+'</w:r>';
}

// Formatting ranges are sorted, disjoint UTF-16 intervals. Match CodeMirror's offsets.
export function writeDocx(text,marks=[]) {
  if(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/.test(text)) throw new Error('正文中含 Word 无法保存的控制字符。');
  const paragraphs=[], lines=text.split('\n');
  if(lines.length>100000) throw new Error('DOCX 段落过多，请分成多个文件。');
  let pos=0, j=0;
  for(const line of lines) {
    const end=pos+line.length;
    let runs='';
    while(pos<end){
      while(j<marks.length && marks[j].to<=pos) j++;
      const m=marks[j];
      const inside=m && m.from<=pos;
      const next=!m ? end : Math.min(end,inside ? m.to : m.from);
      runs+=runXml(text.slice(pos,next),inside ? m : null);
      pos=next;
    }
    paragraphs.push('<w:p>'+runs+'</w:p>');
    pos++;
  }
  const body=xmlHead+'<w:document xmlns:w="'+xmlns+'"><w:body>'+paragraphs.join('')+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>';
  const xml=strToU8(body);
  if(xml.length>10*1024*1024) throw new Error('DOCX 正文过大，请分成多个文件。');
  return zipSync({'[Content_Types].xml':strToU8(types),'_rels/.rels':strToU8(rels),'word/document.xml':xml},{level:4});
}
function readDocx(bytes) {
  let seen=false;
  const data=unzipSync(bytes,{filter:file=>{
    if(file.name!=='word/document.xml') return false;
    if(seen||file.originalSize>10*1024*1024) throw new Error('DOCX 正文重复或超过 10 MB。');
    seen=true; return true;
  }})['word/document.xml'];
  if(!data) throw new Error('缺少 DOCX 正文，文件可能已损坏或加密。');
  const xml=new TextDecoder(data[0]===255?'utf-16le':'utf-8').decode(data);
  if(/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error('不支持含外部实体的文档。');
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  const root=doc.documentElement, ns=root.namespaceURI;
  if(root.localName!=='document'||!ns) throw new Error('无法读取 DOCX 正文。');
  const all=(el,n)=>Array.from(el.getElementsByTagNameNS(ns,n));
  const val=el=>el.getAttributeNS(ns,'val');
  let text='', first=true;
  const marks=[];
  for(const p of all(root,'p')){
    if(!first) text+='\n';
    first=false;
    for(const r of all(p,'r')) {
      if(r.closest('del')) continue;
      const from=text.length, style={};
      for(const node of r.children) {
        switch(node.localName){
          case 't': text+=node.textContent;break;
          case 'tab':text+='\t';break;
          case 'br':case 'cr':text+='\n';break;
          case 'rPr':
            for(const attr of node.children){
              const key=attr.localName, v=val(attr);
              if(['b','i','u'].includes(key)&&!['0','false','off','none'].includes(v)) style[key]=true;
              if(key==='color'&&/^[a-f0-9]{6}$/i.test(v)) style.color='#'+v.toLowerCase();
            }
        }
      }
      if(text.length>limit||marks.length>25000) throw new Error('正文或格式过多，无法在手机上打开。');
      if(text.length>from&&Object.keys(style).length) marks.push({from,to:text.length,...style});
    }
  }
  return {text,marks};
}
export const legacy=['GB18030','GBK','Big5','Shift_JIS','Windows-1252'];
export const encodings=['UTF-8','UTF-8 BOM','UTF-16LE','UTF-16BE',...legacy];
export function legacyBytes(text,encoding){
  const bytes=iconv.encode(text,encoding);
  // Some legacy encoders substitute '?' silently. Refuse the write if
  // reading the saved bytes would change the document.
  if(new TextDecoder(encoding,{fatal:true}).decode(bytes)!==text)
    throw Error(encoding+' 无法完整保存这些字符，请选择 UTF-8 或 UTF-16。');
  return bytes;
}
export function decodeFile(name,bytes,requested='auto') {
  const suffix=ext(name);
  let res={text:'',marks:[],encoding:'UTF-8',newline:'LF'};
  if(suffix==='docx') Object.assign(res,readDocx(bytes),{encoding:'DOCX',protect:true});
  else if(suffix==='doc') Object.assign(res,{text:readDoc(bytes),encoding:'DOC',protect:true});
  else {
    let encoding=requested,text;
    const auto=requested==='auto';
    if(auto){
      encoding='UTF-8';
      if(bytes[0]===255&&bytes[1]===254)encoding='UTF-16LE';
      if(bytes[0]===254&&bytes[1]===255)encoding='UTF-16BE';
      if(bytes[0]===239&&bytes[1]===187&&bytes[2]===191)encoding='UTF-8 BOM';
    }
    if(!encodings.includes(encoding))throw Error('不支持这种编码。');
    try{text=new TextDecoder(encoding.split(' ')[0],{fatal:true}).decode(bytes)}
    catch{
      if(!auto||encoding!=='UTF-8')throw Error('无法按 '+encoding+' 读取，请换一种编码。');
      encoding='GB18030';text=new TextDecoder('gb18030',{fatal:true}).decode(bytes);
    }
    if(/[\x00]/.test(text)||/[\x01-\x07\x0E-\x19].{0,12}[\x01-\x07\x0E-\x19]/.test(text))
      throw new Error('检测到二进制文件，请选择文本、代码或 Word 文档。');
    res.encoding=encoding;
    res.newline=text.includes('\r\n')?'CRLF':text.includes('\r')?'CR':'LF';
    res.text=text.replace(/\r\n?/g,'\n');
  }
  if(res.text.length>limit) throw new Error('单个文件最多可编辑 2,097,152 个字符。');
  return res;
}

export function encodeFile(name,text,marks=[],encoding='UTF-8',newline='LF') {
  if(text.length>limit) throw new Error('文件过大，请分成多个文件保存。');
  if(ext(name)==='docx') return {data:toBase64(writeDocx(text,marks)),encoding:'DOCX'};
  if(ext(name)==='doc') return {data:toBase64(writeDoc(text)),encoding:'DOC'};
  if(newline==='CRLF') text=text.replace(/\n/g,'\r\n');
  if(newline==='CR') text=text.replace(/\n/g,'\r');
  if(legacy.includes(encoding))return {data:toBase64(legacyBytes(text,encoding)),encoding};
  if(encoding==='UTF-16LE'||encoding==='UTF-16BE') {
    const data=new Uint8Array(2+text.length*2);
    const v=new DataView(data.buffer), le=encoding==='UTF-16LE';
    v.setUint16(0,0xfeff,le);
    for(let i=0;i<text.length;i++) v.setUint16(i*2+2,text.charCodeAt(i),le);
    return {data:toBase64(data),encoding};
  }
  if(!encodings.includes(encoding))throw Error('请指定文本编码。');
  return {data:toBase64(strToU8((encoding==='UTF-8 BOM'?'\uFEFF':'')+text)),encoding};
}


