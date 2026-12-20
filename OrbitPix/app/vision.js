import {ImageSegmenter} from '@mediapipe/tasks-vision'

// These assets are gzip-compressed in the offline editor. A standalone 3D
// export already contains the inferred texture and never needs the model.
async function unpack(id) {
  const text=document.getElementById(id).textContent
  const parts=[]
  for(let i=0;i<text.length;i+=65536) {
    const bytes=atob(text.slice(i,i+65536)),part=new Uint8Array(bytes.length)
    for(let k=0;k<bytes.length;k++)part[k]=bytes.charCodeAt(k)
    parts.push(part)
  }
  const stream=new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}
let pending
async function init(){
  const loader=URL.createObjectURL(new Blob([await unpack('vision-js')],{type:'application/javascript'}))
  const binary=URL.createObjectURL(new Blob([await unpack('vision-wasm')],{type:'application/wasm'}))
  try{
    return await ImageSegmenter.createFromOptions({wasmLoaderPath:loader,wasmBinaryPath:binary},{
      baseOptions:{modelAssetBuffer:await unpack('portrait-model'),delegate:'CPU'},
      runningMode:'IMAGE',outputCategoryMask:true,outputConfidenceMasks:true
    })
  }finally{URL.revokeObjectURL(loader);URL.revokeObjectURL(binary)}
}
// 0 background, 1 hair, 2 body skin, 3 face skin, 4 clothes, 5 accessories.
export async function labels(source){
  if(!pending)pending=init().catch(error=>{pending=null;throw error})
  const net=await pending
  const seg=net.segment(source)
  try{
    const {width,height}=seg.categoryMask
    const cat=seg.categoryMask.getAsUint8Array().slice()
    const bg=seg.confidenceMasks[0].getAsFloat32Array()
    const matte=new Uint8ClampedArray(cat.length)
    const counts=[0,0,0,0,0,0]
    for(let i=0;i<cat.length;i++){
      counts[cat[i]]++
      const t=Math.max(0,Math.min(1,(.79-bg[i])/.62))
      matte[i]=255*t*t*(3-2*t)
    }
    const unit=cat.length
    const person=counts[3]>.002*unit && counts[3]+counts[1]+counts[2]+counts[4]>.035*unit
    return {cat,matte,width,height,counts,person}
  }finally{seg.close()}
}
