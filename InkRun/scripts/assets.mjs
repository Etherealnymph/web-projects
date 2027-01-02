import {build} from 'esbuild';
import {copyEnglish} from '../../FolioNest/src/voice/assets.mjs';
import {resolve} from 'node:path';
import {copySpeechAssets, notice} from '../../SuiteKit/lvdou/assets.mjs';
import {mkdirSync,copyFileSync,readFileSync,writeFileSync,existsSync,readdirSync,rmSync} from 'node:fs';
import {dirname} from 'node:path';

const dest='.work/assets/';
const clang='node_modules/@live-codes/clang-wasm/';
const read=path=>readFileSync(path,'utf8').replace(/^\ufeff/,'');
const release=JSON.parse(read('release.json'));
if(release.version!==JSON.parse(read('package.json')).version)throw Error('Release mismatch');
const copy=(src,target)=>{
  mkdirSync(dirname(dest+target),{recursive:true});
  copyFileSync(src,dest+target);
};
mkdirSync(dest,{recursive:true});
for(const name of ['index.html','style.css','conversation-list.css','first-paint.js']) if(existsSync('app/web/'+name)) copy('app/web/'+name,name);
if(existsSync('art/inkrun.svg')) copy('art/inkrun.svg','inkrun.svg');
for(const name of ['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','pyodide-lock.json','python_stdlib.zip'])
  copy('node_modules/pyodide/'+name,'py/'+name);
for(const name of ['runtime-manifest.v1.json','bin/clang.wasm.gz','bin/lld.wasm.gz','bin/memfs.wasm.gz','bin/sysroot.tar.gz'])
  copy(clang+'assets/'+name,'clang/'+name);
// Adapt just the toolchain's program streams, not the compiler's streams.
// This hook works on the pinned version in memory. No node_modules edits.
const stdio={name:'wasm-stdio',setup(build){
  build.onLoad({filter:/[\\/]clang-wasm[\\/]src[\\/]compile\.js$/},args=>{
    const src=read(args.path);
    if(!src.includes('stdin: makeStdin(input),')||src.split('order.push(chunk);').length!==3)
      throw Error('Unexpected Clang adapter version, review program streams');
    return {loader:'js',contents:src.replace('stdin: makeStdin(input),',"stdin: input?.read || makeStdin(input),")
      .replaceAll('order.push(chunk);','if(input?.write){input.write(chunk);return;} order.push(chunk);')};
  });
}};
for(const name of ['sql-wasm.js','sql-wasm.wasm'])copy('node_modules/sql.js/dist/'+name,'sql/'+name);
// An incremental rebuild can still contain the old syllable bank.
rmSync(dest+'mandarin.bin',{force:true});
copySpeechAssets(dest);
copyEnglish(dest);
await build({entryPoints:['app/web/voice/worker.js'],nodePaths:[resolve('node_modules')],bundle:true,outfile:dest+'voice.js',
  minify:true,target:'chrome93',platform:'browser',format:'iife',legalComments:'inline'});
const used=new Set(['node_modules/sql.js','node_modules/pinyin-pro']);
for(const name of ['worker','main']) {
  const input='app/web/'+name+'.js';
  if(!existsSync(input)) continue;
  const result=await build({entryPoints:[input],bundle:true,minify:true,metafile:true,
    supported:{'template-literal':false},plugins:[stdio],loader:{'.html':'text'},outfile:dest+name+'.js',platform:'browser',format:'iife',target:'chrome93',legalComments:'inline'});
  for(const path of Object.keys(result.metafile.inputs)){
    const match=path.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//);
    if(match)used.add(match[1]);
  }
}
const entries=['InkRun '+release.version+' · 开源许可与来源',
  'Pyodide 0.27.7 · MPL-2.0\nhttps://github.com/pyodide/pyodide/tree/0.27.7\nCPython 3.12.7\nhttps://github.com/python/cpython/tree/v3.12.7\n以上组件以原始构建形式分发，源代码见相应链接。'];
if(existsSync('app/notices')) for(const file of readdirSync('app/notices')) entries.push(read('app/notices/'+file));
entries.push(notice,read('../FolioNest/src/voice/NOTICE.txt'));
used.add('node_modules/core-js');
const licenses=new Map();
for(const dir of [...used].sort()) {
  const pkg=JSON.parse(read(dir+'/package.json'));
  let license=readdirSync(dir).filter(n=>/^license|^copying|^third-party-notices/i.test(n)).map(n=>read(dir+'/'+n)).join('\n');
  if(!license) license=pkg.license;
  if(!licenses.has(license))licenses.set(license,[]);
  licenses.get(license).push(pkg.name+' '+pkg.version);
}
for(const [license,modules] of licenses.entries()) entries.push(modules.join(' · ')+'\n\n'+license);
writeFileSync(dest+'notices.txt',entries.join('\n\n────────────\n\n'));
console.log('Bundled',used.size,'libraries into',dest);

