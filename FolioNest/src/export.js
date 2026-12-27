import {pageSize,visibleInk} from './stationery.js';
import {download,frame} from './host.js';
import {notesText,pageLabel,clip} from './core.js';
import {payload,jsonCopy} from './library.js';
import {paint,paper,boardFrame,W,H,grid,decodePhoto} from './draw.js';
import {PDFDocument,degrees} from 'pdf-lib';
const safeName=s=>s.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,90);
const blob=(canvas,type='image/png')=>new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('图像导出失败。')),type,.92));
export function inkPage(b,n,p,w,h,transparent=false){
  const recipe=n.papers?.[p],size=pageSize(recipe);
  if(size)h=Math.round(w*size[1]/size[0]);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const g=canvas.getContext('2d');
  if(b.kind==='board'){
    const actions=visibleInk(n,p);
    const frame=size?{x:0,y:0,s:w/size[0]}:boardFrame(actions,w,h,true);
    if(size){
      const guide={tool:'rect',size:1,points:[[0,0],[size[0]/W,size[1]/H]]};
      const fit=boardFrame([...actions,guide],w,h);
      if(actions.some(a=>a.points.some(([x,y])=>x*W<0||x*W>size[0]||y*H<0||y*H>size[1])))Object.assign(frame,fit);
    }
    const {x,y,s}=frame;
    const bg=recipe?.background&&recipe.background!=='auto'?recipe.background:'#fffefa',d=parseInt(bg.slice(1),16);
    const dark=(d>>16)*299+(d>>8&255)*587+(d&255)*114<128000;
    g.fillStyle=bg;g.fillRect(0,0,w,h);
    grid(g,n.styles[p]||n.styles[0],w,h,frame,dark,recipe);
    g.translate(x,y);g.scale(s,s);
    for(const a of actions)paint(g,a,W,H,dark?'dark':'light');
    return canvas;
  }
  if(!transparent)paper(g,'blank',w,h);
  for(const stroke of visibleInk(n,p))paint(g,stroke,w,h);
  return canvas;
}
async function addRaster(doc,canvas,width=595){
  const png=await doc.embedPng(await (await blob(canvas)).arrayBuffer());
  const height=width*canvas.height/canvas.width;
  const page=doc.addPage([width,height]);page.drawImage(png,{x:0,y:0,width,height});
  canvas.width=canvas.height=1;
}
async function addNotes(doc,b,n){
  const w=1280,h=1750,x=95;
  const canvas=document.createElement('canvas');
  let g,y=0,number=0;
  function start(){
    canvas.width=w;canvas.height=h;
    g=canvas.getContext('2d');
    g.fillStyle='#fffefa';g.fillRect(0,0,w,h);
    g.font='600 25px "Microsoft YaHei", sans-serif';g.fillStyle='#366c61';
    g.fillText('FolioNest     /     '+clip(b.title,34),x,84);
    g.fillText(String(++number),w-136,84);
    g.fillStyle='#b7d0c9';g.fillRect(x,116,w-x*2,1);y=193;
  }
  start();
  for(let line of notesText(b,n).split('\n')){
    const title=line.startsWith('# '),sub=line.startsWith('## '),quote=line.startsWith('> ');
    const font=title?'700 49px SimSun,serif':sub?'600 34px "Microsoft YaHei",sans-serif':'30px "Microsoft YaHei",sans-serif';
    const height=title?81:sub?64:53;
    const ink=title?'#183b36':sub?'#266858':quote?'#6b6656':'#273633';
    const display=title||sub||quote?line.replace(/^(?:##?|>) /,''):line;
    g.font=font;
    let piece='',width=0;
    async function push(text){
      if(y>h-112){await addRaster(doc,canvas);start()}
      g.font=font;g.fillStyle=ink;
      if(quote){g.fillStyle='#dfb46f';g.fillRect(x,y-31,5,49);g.fillStyle=ink}
      g.fillText(text,x+(quote?24:0),y);y+=line?height:25;
    }
    for(const c of display){
      const len=g.measureText(c).width;
      if(width+len>w-2*x-25&&piece){await push(piece);piece='';width=0;}
      piece+=c;width+=len;
    }
    await push(piece);
  }
  await addRaster(doc,canvas);
}
async function makePDF(b,n,annotated,notify){
  const doc=annotated?await PDFDocument.load(await payload(b)):await PDFDocument.create();
  doc.setTitle(b.title+' · FolioNest');doc.setCreator('FolioNest · Etherealnymph');
  if(annotated){
    for(const [idx,actions]of Object.entries(n.ink)){
      if(!actions.length||+idx>=doc.getPageCount())continue;
      const page=doc.getPage(+idx),box=page.getCropBox(),rotation=(page.getRotation().angle%360+360)%360;
      const w=rotation%180?box.height:box.width,h=rotation%180?box.width:box.height;
      const factor=Math.min(2,2100/Math.max(w,h));
      const layer=inkPage(b,n,+idx,Math.ceil(w*factor),Math.ceil(h*factor),true);
      const file=await doc.embedPng(await (await blob(layer)).arrayBuffer());
      page.drawImage(file,{x:box.x+([90,180].includes(rotation)?box.width:0),y:box.y+([180,270].includes(rotation)?box.height:0),width:w,height:h,rotate:degrees(rotation)});
      notify('批注副本 · '+(+idx+1)+' / '+b.count);await frame();
    }
  }else{
    for(let i=0;i<b.count;i++){
      if(b.kind!=='board'&&!n.ink[i]?.length)continue;
      notify('手写页 · '+(i+1)+' / '+b.count);
      await preparePhotos(n,i);
      const page=inkPage(b,n,i,1400,1792);
      if(b.kind!=='board'){
        const g=page.getContext('2d');g.font='24px sans-serif';g.fillStyle='#24524a';
        g.fillText(clip(b.title,45)+' · '+pageLabel(b,i),25,1762);
      }
      await addRaster(doc,page,n.papers?.[i]?.format==='landscape'?842:595);await frame();
    }
  }
  if(n.entries.length||n.flags.length||!doc.getPageCount())await addNotes(doc,b,n);
  return new Blob([await doc.save()],{type:'application/pdf'});
}
async function preparePhotos(n,p){
  await Promise.all((n.ink[p]||[]).filter(a=>a.tool==='photo').map(decodePhoto));
}
export async function exportNotes(kind,b,n,p,progress){
  const name=safeName(b.title)+' · 笔记';
  if(kind==='md')return download(new Blob([notesText(b,n)],{type:'text/markdown;charset=utf-8'}),name+'.md');
  if(kind==='txt')return download(notesText(b,n).replace(/^(?:##?|>) /gm,''),name+'.txt');
  if(kind==='json')return download(new Blob([jsonCopy({...b,cover:undefined},n)],{type:'application/json'}),name+'.folio.json');
  if(kind==='bundle'){
    const {packNotes}=await import('./bundle.js');
    const archive=await packNotes(b,n,progress);
    progress('正在保存笔记与附件…');
    return download(archive,name+'.folio.zip');
  }
  if(kind==='png')await preparePhotos(n,p);
  if(kind==='png')return download(await blob(inkPage(b,n,p,1800,2304)),name+'-'+(p+1)+'.png');
  if(kind==='pdf'||kind==='copy')return download(await makePDF(b,n,kind==='copy',progress),name+(kind==='copy'?' · 批注副本':'')+'.pdf');
  throw Error('未知格式。');
}
export {mergeBackup} from './backup.js';
