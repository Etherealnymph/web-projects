import {buildSync} from '../build/vendor/node_modules/esbuild/lib/main.js'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const read=path=>fs.readFileSync(path,'utf8')
const pack=buildSync({
  entryPoints:['app/engine.js'],nodePaths:['build/vendor/node_modules'],bundle:true,write:false,
  format:'iife',globalName:'Orbit',minify:true,target:'es2020',legalComments:'none'
})
const engine='/*\n'+read('build/vendor/node_modules/three/LICENSE')+'\n*/\n'+pack.outputFiles[0].text
fs.writeFileSync('build/engine.js',engine)
{
  let html=read('app/editor.html.in')
  const icon=fs.readFileSync('app/assets/icon-256.png').toString('base64')
  html=html.replaceAll('assets/icon-256.png','data:image/png;base64,'+icon)
  html=html.replace(/<link rel="stylesheet" href="(.*?)">/g,(_,src)=>'<style>'+read('app/'+src)+'</style>')
  html=html.replace(/<script([^>]*) src="(.*?)"><\/script>/g,(_,attrs,src)=>{
    const data=src==='engine.js'?engine:read('app/'+src)
    return '<script'+attrs+'>'+data.replace(/<\/script/gi,'<\\/script')+'</script>'
  })
  if(!html.includes('<script id="engine">'+engine.slice(0,64)) || !engine.includes('var Orbit=')){
    throw new Error('3D 引擎未内嵌，请检查入口模板和打包配置')
  }
  // Both files must work when opened directly, with no module server.
  for(const path of ['app/index.html','build/OrbitPix.html'])fs.writeFileSync(path,html)
  console.log('Bundled',Buffer.byteLength(html),'bytes')
}
