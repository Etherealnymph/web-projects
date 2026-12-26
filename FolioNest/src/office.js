// Parse data, never execute embedded documents, links, fonts, macros or scripts.
import {unzipSync,strFromU8} from 'fflate';
import {storePages,put} from './db.js';
import {clip,segments,plain} from './core.js';
import {frame} from './host.js';
import {readDoc} from './doc.js';
import CFB from 'cfb';

export const list=(node,name)=>node?[...node.getElementsByTagNameNS('*',name)]:[];
export const first=(node,name)=>node?.getElementsByTagNameNS('*',name)[0];
export const direct=(node,name)=>node?[...node.children].find(el=>el.localName===name):null;
export const val=(el,key='val')=>el?.getAttribute(key)??el?.getAttribute('w:'+key)??'';
export const content=el=>(el?.textContent||'').replace(/\s+/g,' ').trim();
const textOfXml=b=>b[0]===255||b[0]===254?plain(b):strFromU8(b);
const imageTypes={jpg:'jpeg',jpeg:'jpeg',png:'png',webp:'webp',gif:'gif',avif:'avif',bmp:'bmp'};
export function joinFile(base,file){
  try{file=decodeURIComponent(file.split('#')[0].split('?')[0])}catch{return ''}
  if(!file||/^(?:\w+:|\/\/)/.test(file))return '';
  const parts=file.startsWith('/')?[]:base.split('/').slice(0,-1);
  for(const s of file.split('/')){
    if(!s||s==='.')continue;
    if(s==='..'){if(!parts.length)return '';parts.pop();}
    else parts.push(s);
  }
  return parts.join('/');
}
export class Package {
  constructor(data,id){
    let budget=0,files=0;
    this.id=id;this.ids=new Map();this.images=[];
    this.raw=unzipSync(data,{filter:item=>{
      if(++files>24000)throw Error('文件分片过多，请分册导入。');
      const k=item.name;
      if(k.includes('..\\')||k.includes('../')||k.startsWith('/')||!/\.(xml|rels|opf|x?html?|ncx|jpeg|jpg|gif|webp|png|avif|bmp)$/i.test(k))return false;
      budget+=item.originalSize;
      if(item.originalSize>96*1024*1024||budget>440*1024*1024)throw Error('文件展开后过大，请先分卷或压缩书内图片。');
      return true;
    }});
  }
  xml(name,optional=false){
    const bytes=this.raw[name];
    if(!bytes){if(optional)return null;throw Error('文档缺少 '+clip(String(name),80));}
    const xml=new DOMParser().parseFromString(textOfXml(bytes),'application/xml');
    if(xml.querySelector('parsererror')){if(optional)return null;throw Error('文档结构损坏，请重新导出。');}
    return xml;
  }
  rels(file){
    const result={};
    const path=file.replace(/([^/]+)$/,'_rels/$1.rels');
    for(const el of list(this.xml(path,true),'Relationship')){
      if(val(el,'TargetMode')==='External')continue;
      const name=joinFile(file,val(el,'Target'));if(name)result[val(el,'Id')]=name;
    }
    return result;
  }
  image(path){
    if(!path||!this.raw[path])return null;
    if(this.ids.has(path))return this.ids.get(path);
    const type=imageTypes[path.split('.').pop().toLowerCase()];
    if(!type||!this.raw[path].length)return null;
    const id=this.images.length;
    this.images.push(new Blob([this.raw[path]],{type:'image/'+type}));
    this.ids.set(path,id);
    return id;
  }
  async save(){
    for(let i=0;i<this.images.length;i+=12)
      await Promise.all(this.images.slice(i,i+12).map((b,j)=>put('assets',b,[this.id,i+j])));
  }
}
async function storeBlocks(id,chapters){
  const outline=[];
  let batch=[],n=0;
  const flush=async(force=false)=>{
    if(batch.length&&(force||batch.length>=60)){await storePages(id,n,batch);n+=batch.length;batch=[];await frame()}
  };
  for(const ch of chapters){
    let lines=[],blocks=[],units=0;
    const close=()=>{
      if(blocks.length)batch.push({text:lines.join('\n'),blocks});
      blocks=[];lines=[];units=0;
    };
    if(ch.title&&ch.blocks.length)outline.push({p:n+batch.length,t:clip(ch.title,100),level:1});
    for(const block of ch.blocks){
      const {kind,text='',image}=block;
      if(!text.trim()&&image==null)continue;
      let split=text.length>2400?segments(text).pages.map(p=>p.text):[text];
      for(const part of split){
        let wt=(kind==='image'?640:Math.max(34,part.length));
        if(units>0&&(units+wt>1370||kind==='h1'))close();
        if(/^h[1-4]$/.test(kind)&&part.trim()&&part!==ch.title)
          outline.push({p:n+batch.length,t:clip(part,92),level:Number(kind[1])});
        blocks.push(split.length>1?{kind:'p',text:part}:block);
        lines.push(part);units+=wt;
      }
      await flush();
    }
    close();await flush();
  }
  await flush(true);
  return {outline,count:n};
}
function epubBlocks(pack,path){
  const bytes=pack.raw[path];if(!bytes)return [];
  let x=pack.xml(path,true);
  if(!x){
    // A detached template is inert even when an ebook contains active HTML.
    const template=document.createElement('template');
    template.innerHTML=textOfXml(bytes);
    x=template.content;
  }
  const root=x.getElementsByTagNameNS?first(x,'body')||x:x;
  const blocks=[];
  const pushImg=el=>{
    const src=val(el,'src')||val(el,'xlink:href')||val(el,'href');
    const image=pack.image(joinFile(path,src));
    if(image!=null)blocks.push({kind:'image',image,text:val(el,'alt')});
  };
  function walk(el){
    const name=(el.localName||'').toLowerCase();
    if(['script','style','nav','form','head','iframe','noscript','object','link','button','input'].includes(name))return;
    if(['img','image'].includes(name)){pushImg(el);return;}
    if(/^(h[1-6]|p|blockquote|li|pre|dt|dd|caption|tr|figcaption)$/.test(name)){
      const pieces=[];
      const collect=a=>{
        if(a.nodeType===3){pieces.push(a.nodeValue);return;}
        const tag=a.localName;
        if(tag==='img'||tag==='image')pushImg(a);
        else if(tag==='br')pieces.push('\n');
        else if(!['script','style','iframe','svg','rt','rp'].includes(tag)){
          if(tag==='td'||tag==='th')pieces.push('\t');
          for(const n of a.childNodes)collect(n);
        }
      };
      collect(el);
      const text=pieces.join('').replace(/[ ]+/g,' ').trim();
      if(text)blocks.push({kind:name,text});
    }else{
      let inline='';
      const add=()=>{const s=inline.trim();if(s)blocks.push({kind:'p',text:s});inline=''};
      for(const n of el.childNodes){
        if(n.nodeType===3)inline+=n.nodeValue;
        else if(n.nodeType===1){
          if(['em','b','i','span','a','strong'].includes(n.localName)&&!n.querySelector('img,image'))inline+=n.textContent;
          else {add();walk(n)}
        }
      }
      add();
    }
  }
  walk(root);
  return blocks;
}
async function epub(pack){
  const opf=val(first(pack.xml('META-INF/container.xml'),'rootfile'),'full-path');
  const doc=pack.xml(opf);
  const title=content(first(doc,'title')),author=list(doc,'creator').map(content).join(' / ');
  const files=new Map(),labels=new Map();let nav='',ncx='',cover='';
  for(const item of list(doc,'item')){
    const path=joinFile(opf,val(item,'href'));files.set(val(item,'id'),path);
    if(val(item,'properties').split(/\s+/).includes('nav'))nav=path;
    if(val(item,'properties').includes('cover-image'))cover=path;
    if(val(item,'media-type').includes('ncx'))ncx=path;
  }
  for(const n of list(doc,'meta'))if(val(n,'name')==='cover')cover=files.get(val(n,'content'))||cover;
  for(const a of list(pack.xml(nav,true),'a')){
    const path=joinFile(nav,val(a,'href'));
    if(path&&!labels.has(path))labels.set(path,content(a));
  }
  for(const n of list(pack.xml(ncx,true),'navPoint')){
    const path=joinFile(ncx,val(first(n,'content'),'src'));
    if(path&&!labels.has(path))labels.set(path,content(first(n,'navLabel')));
  }
  const refs=list(doc,'itemref'),chapters=[];
  let omitted=0,coverId=pack.image(cover);
  for(let i=0;i<refs.length;i++){
    const file=files.get(val(refs[i],'idref'));
    if(!file||!pack.raw[file]){omitted++;continue;}
    const blocks=epubBlocks(pack,file);
    if(!blocks.length){omitted++;continue;}
    const h=blocks.find(block=>/^h\d/.test(block.kind))?.text;
    const label=labels.get(file)||h||(blocks.length===1&&blocks[0].kind==='image'?'插页':'章节 '+(i+1));
    if(coverId==null&&i===0&&blocks[0]?.kind==='image')coverId=blocks[0].image;
    chapters.push({title:label,blocks});
    if(i%24===0)await frame();
  }
  const result=await storeBlocks(pack.id,chapters);
  return {...result,title,author,coverBlob:pack.images[coverId],partial:omitted?'有 '+omitted+' 个章节为空或不能解析，已保留原件。':''};
}
async function docx(pack){
  const file='word/document.xml',doc=pack.xml(file),rels=pack.rels(file),blocks=[];
  const meta=pack.xml('docProps/core.xml',true);
  const title=content(first(meta,'title')),author=content(first(meta,'creator'));
  const styles=new Map(list(pack.xml('word/styles.xml',true),'style').map(s=>[val(s,'styleId'),val(first(s,'name'))]));
  const body=first(doc,'body');
  function para(p){
    const style=val(first(p,'pStyle')),name=styles.get(style)||style;
    const size=name.match(/(?:heading|标题)\s*([1-6])/i);
    const kind=size?'h'+size[1]:/^(title|标题)$/i.test(name)?'h1':first(p,'numPr')?'li':/quote|引用/i.test(name)?'blockquote':'p';
    const spans=[];
    for(const node of list(p,'r')){
      let t='';
      for(const a of node.children){
        if(a.localName==='t')t+=a.textContent;
        if(a.localName==='br')t+='\n';
        if(a.localName==='tab')t+='\t';
        if(a.localName==='drawing'||a.localName==='pict'){
          const img=first(a,'blip')||first(a,'imagedata');
          const image=pack.image(rels[val(img,'r:embed')||val(img,'r:id')]);
          if(image!=null)blocks.push({kind:'image',text:'',image});
        }
      }
      if(t)spans.push({t,b:!!first(node,'b'),i:!!first(node,'i'),u:!!first(node,'u')});
    }
    const text=spans.map(s=>s.t).join('');
    if(text.trim())blocks.push({kind,text,spans:spans.some(x=>x.b||x.i||x.u)?spans:undefined});
  }
  if(body)for(const el of body.children){
    if(el.localName==='p')para(el);
    else if(el.localName==='tbl'){
      const rows=list(el,'tr').map(tr=>[...tr.children].filter(a=>a.localName==='tc').map(td=>list(td,'t').map(t=>t.textContent).join('')));
      blocks.push({kind:'table',rows,text:rows.map(row=>row.join('\t')).join('\n')});
    }else if(el.localName==='sdt')for(const p of list(el,'p'))para(p);
  }
  return {...await storeBlocks(pack.id,[{blocks}]),title,author};
}
// Office binary presentations contain both slide-level and outline text records.
// Keep the groups separate to avoid merging text from masters, notes and deleted edits.
function legacySlides(bytes){
  const file=CFB.read(bytes,{type:'array'}),buf=CFB.find(file,'/PowerPoint Document')?.content;
  if(!buf)throw Error('无法读取 PPT 文件，请另存为 PPTX。');
  const data=new Uint8Array(buf),view=new DataView(data.buffer);
  const u16=n=>view.getUint16(n,true),u32=n=>view.getUint32(n,true);
  const slideText=[],sequences=[];
  function scan(at,end,depth,slide,groups){
    if(depth>32)return;
    while(at+8<=end){
      const vi=u16(at),type=u16(at+2),size=u32(at+4),next=at+8+size;at+=8;
      if(next>end)break;
      if(type===1006){const item=[];slideText.push(item);scan(at,next,depth+1,item,null);}
      else if(type===4080&&(vi>>4)===0){
        const seq=[];sequences.push(seq);scan(at,next,depth+1,null,seq);
      }else if(type===1011&&groups){slide=[];groups.push(slide)}
      else if([4000,4008].includes(type)&&slide){
        const text=new TextDecoder(type===4000?'utf-16le':'windows-1252').decode(data.subarray(at,next)).replace(/[\r\v]/g,'\n').replace(/\0/g,'').trim();
        if(text&&!slide.includes(text))slide.push(text);
      }else if((vi&15)===15&&![1008,1016,1004,4080].includes(type))scan(at,next,depth+1,slide,groups);
      at=next;
    }
  }
  scan(0,data.length,0,null,null);
  const primary=sequences.filter(s=>s.some(a=>a.length)).at(-1)||[];
  const main=primary.length?primary:slideText;
  return main.map((a,i)=>{
    const lines=[...new Set([...a,...(slideText.length===main.length?slideText[i]:[])])];
    const text=lines.join('\n');
    return {text,blocks:lines.map((text,j)=>({kind:j?'p':'h1',text}))};
  });
}
export async function office(id,kind,buf){
  const bytes=new Uint8Array(buf);
  if(kind==='doc'||kind==='ppt'){
    if(bytes[0]===0x50&&bytes[1]===0x4b)return office(id,kind+'x',buf);
    const {pages,outline}=kind==='doc'?segments(readDoc(bytes)):{pages:legacySlides(bytes)};
    if(!pages.some(p=>p.text?.trim()))throw Error('文件没有可读取的正文。可用 Office 另存为 PDF、DOCX 或 PPTX 后再导入。');
    await storePages(id,0,pages);
    return {count:pages.length,outline:outline||pages.map((p,i)=>({p:i,t:clip(p.text.split('\n')[0]||'幻灯片 '+(i+1),70)})),hint:'旧版 Office 文件采用正文阅读模式，复杂图形和原页面布局请用 PDF 查看。'};
  }
  const pkg=new Package(bytes,id);
  let result;
  if(kind==='epub')result=await epub(pkg);
  if(kind==='docx')result=await docx(pkg);
  if(kind==='pptx')result=await (await import('./slides.js')).slides(pkg);
  await pkg.save();
  return result;
}
