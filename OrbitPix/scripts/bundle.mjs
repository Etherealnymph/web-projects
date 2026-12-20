import {buildSync} from '../build/vendor/node_modules/esbuild/lib/main.js'
import fs from 'node:fs'
import {videoNotices} from './video-notices.mjs'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const read=path=>fs.readFileSync(path,'utf8')
const pack=buildSync({
  absWorkingDir:process.cwd(),entryPoints:['app/engine.js'],nodePaths:['build/vendor/node_modules'],bundle:true,write:false,
  format:'iife',globalName:'Orbit',minify:true,target:'es2020',legalComments:'none'
})
const film=buildSync({
  absWorkingDir:process.cwd(),entryPoints:['app/video/main.js'],nodePaths:['build/vendor/node_modules'],bundle:true,write:false,
  format:'iife',minify:true,target:'es2020',legalComments:'inline',loader:{'.html':'text','.css':'text'}
}).outputFiles[0].text
const engine='/*\n'+read('build/vendor/node_modules/three/LICENSE')+'\n*/\n'+pack.outputFiles[0].text
fs.writeFileSync('build/engine.js',engine)
{
  let html=read('app/editor.html.in').replace('<dialog id="modal"',match=>read('app/lab.html')+match)
  const net=buildSync({
    absWorkingDir:process.cwd(),entryPoints:['app/vision.js'],nodePaths:['build/vendor/node_modules'],bundle:true,write:false,
    format:'iife',globalName:'PortraitNet',minify:true,target:'es2020',legalComments:'inline'
  }).outputFiles[0].text
  const packAsset=(id,path)=>{
    const data=fs.readFileSync(path)
    if(id==='portrait-model'&&createHash('sha256').update(data).digest('hex')!=='c6748b1253a99067ef71f7e26ca71096cd449baefa8f101900ea23016507e0e0')throw Error('Unexpected portrait model')
    return '<script type="application/octet-stream" id="'+id+'">'+gzipSync(data,{level:6}).toString('base64')+'</script>'
  }
  const prefix='build/vendor/node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.'
  fs.writeFileSync('build/Video-Notices.txt',videoNotices())
  const notices='<script type="text/plain" id="orbit-credits">'+videoNotices().replace(/<\/script/gi,'<\\/script')+'</script>'
  const voices=notices+packAsset('orbit-zh','build/voice/mandarin.bin')+packAsset('orbit-en','build/voice/english.wasm')
  const assets=voices+packAsset('vision-js',prefix+'js')+packAsset('vision-wasm',prefix+'wasm')+
    packAsset('portrait-model','build/models/selfie_multiclass_256x256.tflite')
  const gallery=read('app/assets/demo.json').trim()
  const galleryData=JSON.parse(gallery)
  if(galleryData.photos.length!==6||galleryData.thumbs.length!==3)throw Error('Missing gallery views')
  const worker=read('app/pixels.js').replace('/*SR_WEIGHTS*/',()=>read('app/sr-model.json'))
  const icon=fs.readFileSync('app/assets/icon-256.png').toString('base64')
  html=html.replaceAll('assets/icon-256.png','data:image/png;base64,'+icon)
  html=html.replace(/<link rel="stylesheet" href="(.*?)">/g,(_,src)=>'<style>'+read('app/'+src)+'</style>')
  html=html.replace(/<script([^>]*) src="(.*?)"><\/script>/g,(_,attrs,src)=>{
    const data=src==='video/main.js'?film:src==='engine.js'?engine:src==='vision.js'?net:src==='pixels.js'?worker:src==='project.js'?read('app/project.js').replace('/*DEMO_VIEWS*/null',()=>gallery):read('app/'+src)
    return '<script'+attrs+'>'+data.replace(/<\/script/gi,'<\\/script')+'</script>'
  })
  if(!html.includes('<script id="engine">'+engine.slice(0,64)) || !engine.includes('var Orbit=')){
    throw new Error('3D 引擎未内嵌，请检查入口模板和打包配置')
  }
  html=html.replace('<!-- vision-assets -->',()=>assets)
  // Both files must work when opened directly, with no module server.
  for(const path of ['app/index.html','build/OrbitPix.html'])fs.writeFileSync(path,html)
  console.log('Bundled',Buffer.byteLength(html),'bytes')
}
