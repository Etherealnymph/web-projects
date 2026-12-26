import {strict as assert} from 'node:assert';
import {mkdirSync,writeFileSync} from 'node:fs';
import CFB from 'cfb';
import {inventory,mayContain,segments,plain,grams,score,terms,indexTexts,joinIndexes,rankedPages,crumb,notesText,blankNotes} from '../src/core.js';
import {readDoc} from '../src/doc.js';
import {lineup} from '../src/tasks.js';

const pages=['天青色的海。','Chapter 2\n听见了灯塔的雾号，信天翁。','米和面','古城测绘 AerialHill 山水','Print针孔成像 camera'];
const idx=joinIndexes([indexTexts(pages.slice(0,2)),indexTexts(pages.slice(2),2)]);
function expected(q,p,aliases=[],exact=false){
  const query=terms(q,aliases,exact);
  const result=rankedPages(idx,query,pages.length);
  if(result!==null)assert(result.includes(p),q);
  assert(score(pages[p],query)?.hit,q);
}
expected('我记得有一本提到了信天翁的书',1);
expected('航海笔记',1,['雾号']);
expected('针孔成像',4);
expected('米和面',2,[],true);
expected('米和面',2);
expected('面',2);
expected('aerialhill',3);
expected('月色下的天空',0,['天青色']);
assert.equal(score('nothing',terms('针孔成像')),null);
assert(grams('Print针孔成像').has('针孔'));
const short=inventory(idx);
assert(short instanceof Uint16Array);
assert(mayContain(short,terms('有没有写到针孔成像的书')));
assert(mayContain(short,terms('忘了名字',['雾号'])));
assert(mayContain(short,terms('面')));
const dense=inventory(Uint32Array.from({length:65536},(_,i)=>65536*i+41));
assert(dense instanceof Uint8Array);
assert.equal(dense.byteLength,8192);
assert(mayContain(dense,terms('任何字词')));
assert(!mayContain(inventory(new Uint32Array()),terms('任意词')));
for(const word of ['needle','boat','月色','小屋','过江','云山','Maple','一二三四','针孔lamp'] ){
  const corpus=Array.from({length:99},(_,n)=>n===85?'在第86页找到 '+word+' 的图。':'No content · '+n);
  const table=joinIndexes([indexTexts(corpus)]),info=terms(word);
  assert(mayContain(inventory(table),info));
  assert(rankedPages(table,info,corpus.length).includes(85));
}
assert.deepEqual(segments('第一章 玻璃\n世界\n第二章 石头\n海面').outline.map(o=>o.p),[0,1]);
assert.deepEqual(segments('# 标题\n~~~\n### 测试\n~~~\n## 小节',true).outline.map(a=>a.p),[0,1]);
assert.equal(plain(Buffer.from('\ufeff河流','utf16le')),'河流');
assert.throws(()=>indexTexts(['abc'],65536));
const b={title:'测试',folder:'书库/科普',name:'风.txt',page:2,count:6,id:'paper'};
const n=blankNotes();n.flags.push(1);n.entries.push({p:3,quote:'云层',body:'大气'});
n.titles[0]='第一张白板';n.ink[1]=[{tool:'text',text:'引力波'}];
assert.equal(crumb(b),'书库 › 科普 › 风.txt');
assert(notesText(b,n).includes('第 4 页'));
assert(lineup([b],{paper:n})[0].notes.some(o=>o.t.includes('引力波')));

// Self-authored binary fixtures for the Office 97-2003 text readers.
const folder='build/fixtures/';
mkdirSync(folder,{recursive:true});
function ole(entries){
  const file=CFB.utils.cfb_new();
  for(const [name,data] of Object.entries(entries))CFB.utils.cfb_add(file,name,data);
  return CFB.write(file,{type:'buffer'});
}
const body='第一章 光谱\r一片棱镜把白光分解成各种颜色。\r';
const doc=Buffer.alloc(4096),table=Buffer.alloc(4096);
doc.writeUInt16LE(0xa5ec,0);doc.writeUInt16LE(0xc1,2);
doc.writeUInt16LE(14,32);doc.writeUInt16LE(22,62);
doc.writeUInt32LE(body.length,76);
doc.writeUInt16LE(93,152);doc.writeUInt32LE(21,152+6+33*8);
doc.write(body,1024,'utf16le');
table[0]=2;table.writeUInt32LE(16,1);table.writeUInt32LE(body.length,9);
table.writeUInt32LE(1024,15);
const by=ole({WordDocument:doc,'0Table':table});
assert.equal(readDoc(by),body.trim().replaceAll('\r','\n'));
writeFileSync(folder+'spectrum.doc',by);
function record(id,v,items){
  const data=Buffer.concat(items),hdr=Buffer.alloc(8);
  hdr.writeUInt16LE(v);hdr.writeUInt16LE(id,2);hdr.writeUInt32LE(data.length,4);
  return Buffer.concat([hdr,data]);
}
const seq=['植物观察','蒸腾作用发生在叶片的气孔。'].flatMap(line=>[record(1011,0,[Buffer.alloc(20)]),record(4000,0,[Buffer.from(line,'utf16le')])]);
writeFileSync(folder+'leaf.ppt',ole({'PowerPoint Document':record(1000,15,[record(4080,15,seq)])}));
console.log('PASS indexing, normalization, natural language and alias lookup, file path, annotations, binary Word, fixture generation.');
