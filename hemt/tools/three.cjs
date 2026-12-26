// Rebuild only if the Three.js API used by the lab changes. No runtime build step.
// npm install --prefix <tool-directory> --ignore-scripts three@0.152.2 esbuild@0.21.5
// node hemt/tools/three.cjs <tool-directory>
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const modules=path.resolve(process.argv[2]||root,'node_modules')
const esbuild=require(path.join(modules,'esbuild'))
const lib=path.join(modules,'three')
const read=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n')
if(read(path.join(lib,'build/three.min.js'))!==read(path.join(root,'../vendor/three.min.js')))
  throw Error('Expected the same version as the shared Three.js build')
const api=new Set(['REVISION'])
for(const file of fs.readdirSync(root)){
  if(!file.endsWith('.js')||file.endsWith('.min.js'))continue
  for(const [,name] of read(path.join(root,file)).matchAll(/\b(?:T|THREE)\.(\w+)/g))api.add(name)
}
const license='/*!\n'+read(path.join(lib,'LICENSE')).trim()+'\n*/'
esbuild.buildSync({
  stdin:{contents:'export {'+[...api].sort().join(',')+'} from "three"',resolveDir:path.dirname(modules)},
  bundle:true,platform:'browser',format:'iife',globalName:'THREE',minify:true,charset:'utf8',
  banner:{js:license},outfile:path.join(root,'three.lab.min.js')
})
