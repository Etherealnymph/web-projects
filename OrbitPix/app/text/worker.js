// This code runs in a dedicated Blob worker immediately after the embedded
// TesseractCore factory. The worker has no remote scripts or model downloads.
let T,engine,lastStep=0
self.onmessage=async e=>{
  const {op,wasm,models,language,gray,width,height,layout}=e.data
  try{
    if(op==='prepare'){
      T=await TesseractCore({
        wasmBinary:wasm,print:()=>{},printErr:()=>{},
        TesseractProgress:percent=>{
          if(percent>lastStep+7&&percent<100){
            lastStep=percent;self.postMessage({step:percent})
          }
        }
      })
      for(const [k,model] of Object.entries(models))T.FS.writeFile('/'+k+'.traineddata',model)
      engine=new T.TessBaseAPI()
      if(engine.Init('/',language,T.OEM_LSTM_ONLY)!==0)throw Error('语言模型加载失败')
      for(const k of Object.keys(models))T.FS.unlink('/'+k+'.traineddata')
      engine.SetVariable('user_defined_dpi','300')
      self.postMessage({ready:true});return
    }
    if(!engine||gray.length!==width*height)throw Error('请重新加载素材')
    const addr=T._malloc(gray.length)
    if(!addr)throw Error('可用内存不足，请减小选区')
    try{
      lastStep=0
      T.HEAPU8.set(gray,addr)
      engine.SetPageSegMode(layout)
      engine.SetImage(addr,width,height,1,width)
      const text=engine.GetUTF8Text()
      const confidence=engine.MeanTextConf()
      self.postMessage({text,confidence})
    }finally{engine.Clear();T._free(addr)}
  }catch(e){self.postMessage({error:e?.message||'文字识别失败，请缩小范围重试'})}
}
