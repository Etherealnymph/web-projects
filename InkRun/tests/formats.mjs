import assert from 'node:assert/strict';
import {readDoc,writeDoc} from '../app/web/doc.js';
import {ext,lang,runner,encodeFile,decodeFile,toBase64,fromBase64,writeDocx} from '../app/web/files.js';
import {unzipSync,strFromU8} from 'fflate';
for (const str of ['','测试','\n','🤗\tαβ\t   空白  \n\n','x\ny\n'.repeat(12004),'长行汉字'.repeat(5000)]) {
  const doc=writeDoc(str);
  assert.equal(readDoc(doc),str);
  assert.deepEqual(Array.from(doc.subarray(0,8)),[0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1]);
  for(const type of ['UTF-8','UTF-8 BOM','UTF-16LE','UTF-16BE']) {
    for(const eol of ['LF','CRLF','CR']){
      const data=fromBase64(encodeFile('draft.自定义',str,[],type,eol).data);
      const restored=decodeFile('draft.自定义',data);
      assert.equal(restored.text,str);
      assert.equal(restored.encoding,type);
      if(str.includes('\n'))assert.equal(restored.newline,eol);
      assert.deepEqual(fromBase64(toBase64(data)),data);
    }
  }
}
const docx=unzipSync(writeDocx('A\nB < 字符 > & C',[{from:0,to:4,color:'#009ae4',i:true,b:true,u:true}]));
assert.deepEqual(Object.keys(docx).sort(),['[Content_Types].xml','_rels/.rels','word/document.xml']);
const xml=strFromU8(docx['word/document.xml']);
assert.equal((xml.match(/w:color w:val="009AE4"/g)||[]).length,2);
assert(xml.includes('&lt; 字符 &gt; &amp; C'));
assert.throws(()=>writeDocx('field\0invalid'));
assert.throws(()=>decodeFile('file.abc',new Uint8Array([0,1,0,1])));
assert.equal(decodeFile('legacy.txt',new Uint8Array([0xd6,0xd0,0xce,0xc4])).text,'中文');
assert.equal(ext('example.FOO.py'),'py');
assert.equal(runner('example.PY'),'py');
assert.equal(runner('file.constructor'),null);
assert.equal(lang('file.constructor'),'CONSTRUCTO');
assert.equal(lang('Makefile'),'纯文本');
console.log('PASS: DOC, DOCX, UTF-8, UTF-16, GB18030, CR/LF, binary, custom extensions');


for(const [type,text] of [['GB18030','中文😀'],['GBK','中文'],['Big5','中文繁體'],['Shift_JIS','日本語'],['Windows-1252','café €']]){
  const bytes=fromBase64(encodeFile('a.txt',text,[],type).data);
  assert.equal(decodeFile('a.txt',bytes,type).text,text);
  assert.notDeepEqual(bytes,new TextEncoder().encode(text));
}
assert.throws(()=>encodeFile('a.txt','😀',[],'GBK'),/无法完整保存/);
assert.deepEqual([...fromBase64(encodeFile('a.txt','中文',[],'GBK').data)],[0xd6,0xd0,0xce,0xc4]);
