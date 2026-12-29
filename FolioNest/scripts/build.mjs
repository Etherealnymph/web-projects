import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {cpSync,mkdirSync,readFileSync,writeFileSync,readdirSync,existsSync,statSync} from 'node:fs';
const dir='public/',pdf='node_modules/pdfjs-dist/';
const read=p=>readFileSync(p,'utf8');
const meta=JSON.parse(read('release.json'));
if(meta.version!==JSON.parse(read('package.json')).version)throw Error('Release mismatch');
mkdirSync(dir,{recursive:true});
for(const name of ['iccs','cmaps','standard_fonts','wasm'])cpSync(pdf+name,dir+name,{recursive:true});
cpSync('art/icon.svg',dir+'icon.svg');
cpSync('art/icon.png',dir+'icon.png');
cpSync('src/theme.js',dir+'theme.js');
const common={bundle:true,platform:'browser',format:'esm',target:'chrome86',minify:true,legalComments:'inline',metafile:true};
const result=await build({...common,entryPoints:['src/main.jsx','src/engine.js','src/pdf.js'],outdir:dir,splitting:true,chunkNames:'chunks/[name]-[hash]',jsx:'automatic',jsxImportSource:'preact',define:{'process.env.NODE_ENV':'"production"'}});
await build({...common,entryPoints:['src/pdf-worker.js'],outfile:dir+'pdf.worker.js'});
// Android tablets with Chromium 92 reject static class blocks with
// Unexpected token '{'. All lazy dependencies and workers use the same floor.
// Two speech models, a lexicon and an optional SIMD kernel. None is loaded
// on launch. Keep the hashes here to detect a stale or incomplete source zip.
const voiceFiles=[];
for(const [name,digest] of [
  ['voice-en.bin','6c21769a4c5f5c6b6bbc86ec36213402dda20b7679022030de7a30911270a4ef'],
  ['voice-lex.bin','01a8b1cbb8f4396dfd11f5ea1a8ce18b88ad34947071f24f919f7f8f7933dca0'],
  ['voice-zh.bin','09d1f881f16120ea47a81ca24497ed2e5795dbee94783f7e6e834d9fd6cfccf5'],
  ['voice-basic.wasm','110228c70adb1b2924926944bd8693e50736567015126c533de507c7f46bccef'],
  ['voice.wasm','7ffb5b3318d8a66af43f9a8342056ab14f080fed3d11d1cbbd49c16db4ce0f93']
]){
  const payload=readFileSync('src/voice/'+name);
  if(createHash('sha256').update(payload).digest('hex')!==digest)throw Error('Speech resource mismatch '+name);
  writeFileSync(dir+name,payload);
  voiceFiles.push(dir+name);
}
await build({...common,entryPoints:['src/voice/worker.js'],format:'iife',outfile:dir+'voice.js'});
const used=new Set(['node_modules/pdfjs-dist','node_modules/pinyin-pro']);
for(const file of Object.keys(result.metafile.inputs)){
  const m=file.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)/);
  if(m)used.add(m[1]);
}
// Keep recognition out of the startup bundles. Source and language packages
// are pinned in the lock file, and the shipped binary payloads are verified.
const ocrDir=dir+'ocr/';
mkdirSync(ocrDir,{recursive:true});
const ocr=['lstm.wasm','eng.bin','chi_sim.bin','recognize.js'].map(f=>ocrDir+f);
for(const [name,file,digest] of [
  ['lstm.wasm','tesseract.js-core/tesseract-core-lstm.wasm','220e2e87551edccb85519796a170469f8ab2a8055216789e3b8b1ada18b7bc2b'],
  ['eng.bin','@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz','45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91'],
  ['chi_sim.bin','@tesseract.js-data/chi_sim/4.0.0_best_int/chi_sim.traineddata.gz','b8a23f10c7de500891eb458a8adc9cc58ab7f242f08b7d149f5e9aea4ad5db7c']
]){
  const payload=readFileSync('node_modules/'+file);
  if(createHash('sha256').update(payload).digest('hex')!==digest)throw Error('Unexpected OCR resource '+name);
  writeFileSync(ocrDir+name,payload);
}
await build({...common,entryPoints:['src/ocr-worker.js'],format:'iife',outfile:ocrDir+'recognize.js',
  banner:{js:read('node_modules/tesseract.js-core/tesseract-core-lstm.js')+'\n;'}});
for(const name of ['tesseract.js-core','@tesseract.js-data/eng','@tesseract.js-data/chi_sim'])used.add('node_modules/'+name);
const notices=[read('src/voice/NOTICE.txt'),'Tesseract English and Chinese Simplified language models · tessdata_fast, Apache-2.0\nhttps://github.com/tesseract-ocr/tessdata_fast\nThe full Apache-2.0 license follows with tesseract.js-core.'];
for(const mod of [...used].sort()){
  const lib=JSON.parse(read(mod+'/package.json'));
  const terms=readdirSync(mod).filter(f=>/^(copying|license|notice)(\.|$)/i.test(f)&&statSync(mod+'/'+f).isFile()).map(f=>read(mod+'/'+f));
  notices.push([lib.name+' '+lib.version,lib.license,...terms].join('\n'));
}
writeFileSync(dir+'licenses.txt',notices.join('\n\n'));
writeFileSync('index.html',read('src/shell.html').replaceAll('@VERSION@',meta.version));
// Include only dependencies used by this build. Stale development chunks stay out of releases.
const files=[...ocr,...voiceFiles,dir+'voice.js','index.html','public/pdf.worker.js','public/icon.png','public/icon.svg','public/licenses.txt','public/theme.js',...Object.keys(result.metafile.outputs)];
for(const name of ['iccs','cmaps','standard_fonts','wasm'])
  for(const file of readdirSync(dir+name,{recursive:true})){
    const path=dir+name+'/'+file.replaceAll('\\','/');
    if(statSync(path).isFile())files.push(path);
  }
mkdirSync('build',{recursive:true});
writeFileSync('build/assets.json',JSON.stringify([...new Set(files)],null,1));
console.log('FolioNest',meta.version,used.size,'libraries',files.length,'files',Math.round(files.reduce((s,p)=>s+statSync(p).size,0)/1024),'KiB');
