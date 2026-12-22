// Ship ordinary scripts and WOFF2 files so a local file URL needs no CDN or module loader.
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const root = path.resolve(__dirname,'../..');
const dest = path.join(root,'portal/assets/offline');
const read = file => fs.readFileSync(path.join(__dirname,'node_modules',file));
const html = name => fs.readFileSync(path.join(root,name,'index.html'),'utf8');
const check = process.argv.includes('--check');
function emit(name,data) {
  const filename = path.join(dest,name);
  if (check) {
    if (!fs.readFileSync(filename).equals(Buffer.from(data))) throw new Error('Out of date: '+name);
  } else {
    fs.mkdirSync(path.dirname(filename),{recursive:true});
    fs.writeFileSync(filename,data);
  }
}
function bundle(name,code,licence) {
  const result = esbuild.buildSync({
    stdin:{contents:code,resolveDir:__dirname},write:false,format:'iife',
    target:'es2020',bundle:true,minify:true,legalComments:'inline',
    banner:{js:'/*! '+read(licence).toString().trim()+' */'}
  });
  emit(name,result.outputFiles[0].contents);
}
const faculty=html('ic-faculty');
const icons=new Set([...faculty.matchAll(/data-lucide="([\w-]+)"|renderBlock\([^,]+,\s*['"]([\w-]+)['"]/g)]
  .map(m=>(m[1]||m[2]).replace(/(^|-)(\w)/g,(_,prefix,char)=>char.toUpperCase())));
const list=[...icons].join(',');
bundle('faculty.js','import {createIcons,'+list+'} from "lucide";window.lucide={createIcons:()=>createIcons({icons:{'+list+'}})}','lucide/LICENSE');
const sceneNames=[...new Set(html('ecosystem-simulator').match(/(?<=THREE\.)\w+/g))].join(',');
bundle('ecosystem.js','import {'+sceneNames+'} from "three";import {OrbitControls} from "three/addons/controls/OrbitControls.js";window.EcoRenderer={THREE:{'+sceneNames+'},OrbitControls};','three/LICENSE');
emit('chart.js',read('chart.js/dist/chart.umd.js').toString().replace(/\/\/# sourceMappingURL=.*$/m,''));
emit('Chart-LICENSE.md',read('chart.js/LICENSE.md'));

const fa='@fortawesome/fontawesome-free/';
emit('awesome.css',read(fa+'css/all.min.css').toString().replaceAll('../webfonts/','').replace(/,url\([^)]+\.ttf\) format\("truetype"\)/g,''));
emit('Font-Awesome-LICENSE.txt',read(fa+'LICENSE.txt'));
for(const font of ['brands-400','regular-400','solid-900','v4compatibility'])
  emit('fa-'+font+'.woff2',read(fa+'webfonts/fa-'+font+'.woff2'));

let css='';
function face(name,file,weight){
  css+='@font-face{font-family:"'+name+'";src:url('+file+') format("woff2");font-weight:'+weight+';font-display:swap}\n';
}
face('Space Grotesk','space-grotesk.woff2','300 700');
for(const f of ['space-grotesk.woff2','OFL.txt'])
  emit(f==='OFL.txt'?'space-grotesk-LICENSE.txt':f,fs.readFileSync(path.join(root,'riftwing/assets',f)));
for (const [name,weights] of [
  ['JetBrains Mono',['100 800']],['Cinzel',['400 900']],['Orbitron',['400 900']],
  ['Quicksand',['300 700']],['Nunito Sans',['200 1000']],['Share Tech Mono',['400']],['Rajdhani',['400','600','700']]
]){
  const id=name.toLowerCase().replaceAll(' ','-');
  const variable=weights[0].includes(' ');
  const pkg=(variable?'@fontsource-variable/':'@fontsource/')+id+'/';
  emit(id+'-LICENSE.txt',read(pkg+'LICENSE'));
  for(const weight of weights){
    const file=id+'-latin-'+(variable?'wght':weight)+'-normal.woff2';
    emit(file,read(pkg+'files/'+file));
    face(name,file,weight);
  }
}
emit('fonts.css',css);
