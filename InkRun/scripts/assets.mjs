import {build} from 'esbuild';
import {mkdirSync,copyFileSync,readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs';
import {dirname} from 'node:path';

const dest='.work/assets/';
const clang='node_modules/@live-codes/clang-wasm/';
const read=path=>readFileSync(path,'utf8').replace(/^\ufeff/,'');
const copy=(src,target)=>{
  mkdirSync(dirname(dest+target),{recursive:true});
  copyFileSync(src,dest+target);
};
mkdirSync(dest,{recursive:true});
for(const name of ['index.html','style.css']) if(existsSync('app/web/'+name)) copy('app/web/'+name,name);
if(existsSync('art/inkrun.svg')) copy('art/inkrun.svg','inkrun.svg');
for(const name of ['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','pyodide-lock.json','python_stdlib.zip'])
  copy('node_modules/pyodide/'+name,'py/'+name);
for(const name of ['runtime-manifest.v1.json','bin/clang.wasm.gz','bin/lld.wasm.gz','bin/memfs.wasm.gz','bin/sysroot.tar.gz'])
  copy(clang+'assets/'+name,'clang/'+name);
const used=new Set();
for(const name of ['worker','main']) {
  const input='app/web/'+name+'.js';
  if(!existsSync(input)) continue;
  const result=await build({entryPoints:[input],bundle:true,minify:true,metafile:true,
    outfile:dest+name+'.js',platform:'browser',format:'iife',target:'chrome93',legalComments:'inline'});
  for(const path of Object.keys(result.metafile.inputs)){
    const match=path.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//);
    if(match)used.add(match[1]);
  }
}
const entries=['InkRun 1.0.0 · 开源许可与来源',
  'Pyodide 0.27.7 · MPL-2.0\nhttps://github.com/pyodide/pyodide/tree/0.27.7\nCPython 3.12.7\nhttps://github.com/python/cpython/tree/v3.12.7\n以上组件以原始构建形式分发，源代码见相应链接。'];
if(existsSync('app/notices')) for(const file of readdirSync('app/notices')) entries.push(read('app/notices/'+file));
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

