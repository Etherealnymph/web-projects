import './compat.js';
import {getDocument,GlobalWorkerOptions,TextLayer} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {frame} from './host.js';
import {storePages} from './db.js';
import {clip} from './core.js';
const asset=p=>new URL('public/'+p,document.baseURI).href;
GlobalWorkerOptions.workerSrc=asset('pdf.worker.js');
const pool=new Map();
async function pdf(bytes){
  const task=getDocument({data:new Uint8Array(bytes),cMapUrl:asset('cmaps/'),cMapPacked:true,
    standardFontDataUrl:asset('standard_fonts/'),wasmUrl:asset('wasm/'),iccUrl:asset('iccs/'),
    useWorkerFetch:true,isEvalSupported:false,enableXfa:false,disableFontFace:false,stopAtErrors:false});
  const protectedFile=new Promise((_,reject)=>{task.onPassword=()=>reject(Error('password'))});
  try{return await Promise.race([task.promise,protectedFile])}catch(e){
    await task.destroy().catch(()=>{});
    if(e.message==='password')throw Error('PDF 文件受密码保护。请用可直接阅读的副本导入。');
    throw Error('无法打开 PDF。'+clip(e.message||'请检查文件。',140));
  }
}
async function remember(id,open){
  while(pool.size>=3){
    const [key,old]=pool.entries().next().value;
    pool.delete(key);old.then(doc=>doc.loadingTask.destroy()).catch(()=>{});
  }
  const job=open();
  pool.set(id,job);
  try{return await job}catch(e){pool.delete(id);throw e}
}
export async function closeDocument(id){
  const pending=pool.get(id);pool.delete(id);
  if(pending)await pending.then(doc=>doc.loadingTask.destroy()).catch(()=>{});
}
async function outline(doc){
  const result=[];
  async function item(a,level){
    let target=a.dest;
    if(typeof target==='string')target=await doc.getDestination(target);
    if(Array.isArray(target)&&target.length){
      const p=Number.isInteger(target[0])?target[0]:await doc.getPageIndex(target[0]);
      if(p>=0&&p<doc.numPages)result.push({p,t:clip(a.title,124),level});
    }
    if(level<8)for(const child of a.items||[])await item(child,level+1);
  }
  for(const a of await doc.getOutline()||[])try{await item(a,1)}catch{}
  return result;
}
export async function indexPdf(id,bytes,progress){
  const doc=await remember(id,()=>pdf(bytes));
  if(doc.numPages>65536)throw Error('PDF 页数过多，请分卷导入。');
  const meta=await doc.getMetadata().catch(()=>null);
  let coverBlob=null,partial='',hasText=false;
  const suggest=[];
  for(let n=0;n<doc.numPages;n+=6){
    const pages=[];
    for(let i=n;i<Math.min(n+6,doc.numPages);i++){
      try{
        const page=await doc.getPage(i+1),v=page.getViewport({scale:1});
        const data=await page.getTextContent();
        const text=data.items.map(t=>(t.str||'')+(t.hasEOL?'\n':'')).join('').trim();
        if(text)hasText=true;
        if(text&&suggest.length<1200)suggest.push({p:i,t:clip(text.split('\n').filter(Boolean)[0]||'',66)});
        if(!i){
          const size=page.getViewport({scale:Math.min(340/v.width,470/v.height)});
          const c=document.createElement('canvas');c.width=Math.ceil(size.width);c.height=Math.ceil(size.height);
          await page.render({canvas:c,viewport:size}).promise;
          coverBlob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.86));
        }
        pages.push({text,ratio:v.width/v.height});
        page.cleanup();
      }catch(e){
        if(!i)throw e;
        pages.push({text:''});partial='部分页面未能解析，已保留原件。';
      }
    }
    await storePages(id,n,pages);
    progress(Math.min(doc.numPages,n+6),doc.numPages);
    await frame();
  }
  const chapters=await outline(doc);
  return {count:doc.numPages,title:meta?.info?.Title||'',author:meta?.info?.Author||'',
    coverBlob,outline:chapters.length?chapters:suggest,partial,
    hint:hasText?'':'此 PDF 不含文字层。请在阅读工具中选择「扫描页识别」，保存后即可检索。'};
}
export async function paintPdf(book,p,getData,surface,width,scale,signal,draft=false){
  const doc=pool.has(book.id)?await pool.get(book.id):await remember(book.id,async()=>pdf(await getData()));
  if(signal.aborted)return;
  const page=await doc.getPage(p+1);
  if(signal.aborted)return;
  const natural=page.getViewport({scale:1});
  const viewport=page.getViewport({scale:width*scale/natural.width});
  const ratio=Math.min(2.5,devicePixelRatio||1,Math.sqrt((draft?1600000:13500000)/(viewport.width*viewport.height)));
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(viewport.width*ratio);canvas.height=Math.ceil(viewport.height*ratio);
  const text=document.createElement('div');
  text.className='textLayer';text.style.setProperty('--total-scale-factor',viewport.scale);
  const task=page.render({canvas,viewport,transform:[ratio,0,0,ratio,0,0]});
  signal.addEventListener('abort',()=>task.cancel(),{once:true});
  await task.promise;
  if(signal.aborted)return;
  surface.style.width=viewport.width+'px';surface.style.height=viewport.height+'px';
  surface.replaceChildren(canvas,text);
  const layer=new TextLayer({textContentSource:page.streamTextContent(),container:text,viewport});
  signal.addEventListener('abort',()=>layer.cancel(),{once:true});
  await layer.render();
}

// OCR renders a fresh, undecorated page. Handwriting never becomes model input.
export async function grayPdfPage(book,p,getData,signal){
  const doc=pool.has(book.id)?await pool.get(book.id):await remember(book.id,async()=>pdf(await getData()));
  signal.throwIfAborted();
  const page=await doc.getPage(p+1),original=page.getViewport({scale:1});
  const scale=Math.min(2600/Math.max(original.width,original.height),Math.sqrt(4000000/(original.width*original.height)));
  const viewport=page.getViewport({scale});
  const canvas=document.createElement('canvas'),w=canvas.width=Math.ceil(viewport.width),h=canvas.height=Math.ceil(viewport.height);
  const job=page.render({canvas,viewport,background:'#fff'}),stop=()=>job.cancel();
  signal.addEventListener('abort',stop,{once:true});
  try{
    await job.promise;
    signal.throwIfAborted();
    const rgba=canvas.getContext('2d').getImageData(0,0,w,h).data;
    const pixels=new Uint8Array(w*h),hist=new Uint32Array(256);
    for(let i=0,k=0;i<pixels.length;i++,k+=4){
      const v=(rgba[k]*77+rgba[k+1]*150+rgba[k+2]*29)>>>8;
      pixels[i]=v;hist[v]++;
    }
    let low=0,high=255,total=0;
    while(low<240&&(total+=hist[low])<pixels.length*.008)low++;
    total=0;
    while(high>low+1&&(total+=hist[high])<pixels.length*.008)high--;
    const dark=hist.slice(0,100).reduce((a,b)=>a+b,0)>pixels.length*.63;
    if(high-low>25){
      const gain=255/(high-low);
      for(let i=0;i<pixels.length;i++){
        const v=Math.min(255,Math.max(0,Math.round((pixels[i]-low)*gain)));
        pixels[i]=dark?255-v:v;
      }
    }
    // Estimate body height from the horizontal ink projection. Oversized
    // slide headings are less accurate with the compact LSTM models.
    const spans=[];let n=0;
    for(let y=0;y<h;y++){
      let count=0;
      for(let k=y*w,end=k+w;k<end;k++)if(pixels[k]<148)count++;
      if(count>w*.005)n++;
      else{if(n>10&&n<h*.22)spans.push(n);n=0}
    }
    spans.sort((a,b)=>a-b);
    const body=spans[Math.floor(spans.length*.56)];
    if(body>60&&spans.length>=2){
      const factor=Math.max(.32,41/body),small=document.createElement('canvas');
      const x=small.width=Math.round(w*factor),y=small.height=Math.round(h*factor);
      const ctx=small.getContext('2d');
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(canvas,0,0,x,y);
      const buf=ctx.getImageData(0,0,x,y).data,scaled=new Uint8Array(x*y);
      const gain=high-low>25?255/(high-low):1;
      for(let i=0,k=0;i<scaled.length;i++,k+=4){
        let gray=(buf[k]*77+buf[k+1]*150+buf[k+2]*29)>>>8;
        if(gain!==1)gray=Math.min(255,Math.max(0,Math.round((gray-low)*gain)));
        scaled[i]=dark?255-gray:gray;
      }
      small.width=small.height=0;
      return {pixels:scaled,w:x,h:y};
    }
    return {pixels,w,h};
  }finally{
    signal.removeEventListener('abort',stop);canvas.width=canvas.height=0;
    if(p!==book.page)page.cleanup();
  }
}

export async function pagePhoto(file,p){
  const doc=await pdf(await file.arrayBuffer());
  try{
    if(!Number.isInteger(p)||p<1||p>doc.numPages)throw Error('请选择第 1 至 '+doc.numPages+' 页。');
    const page=await doc.getPage(p),v=page.getViewport({scale:1});
    const viewport=page.getViewport({scale:1650/Math.max(v.width,v.height)});
    const canvas=document.createElement('canvas');
    canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
    await page.render({canvas,viewport}).promise;
    return {data:canvas.toDataURL('image/jpeg',.85),ratio:v.width/v.height};
  }finally{await doc.loadingTask.destroy().catch(()=>{})}
}
