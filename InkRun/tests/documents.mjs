import {mkdirSync,writeFileSync} from 'node:fs';
import {writeDoc} from '../app/web/doc.js';
import {writeDocx} from '../app/web/files.js';

mkdirSync('.work',{recursive:true});
writeFileSync('.work/web-test.doc',writeDoc('InkRun 编辑文档\n新的一行，🚀\n中文テスト\n'+'Hello InkRun\n'.repeat(150)));
writeFileSync('.work/web-test.docx',writeDocx('InkRun 文档样本\nNext line\t3 < 5 & colors > emoji 🚀\n   留下空格    \n',[
  {from:0,to:6,b:true,color:'#009ae4'},{from:9,to:18,i:true,u:true}
]));

