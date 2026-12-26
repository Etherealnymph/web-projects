import {list,first,direct,val,content} from './office.js';
import {clip} from './core.js';
import {storePages} from './db.js';
import {frame} from './host.js';

const number=(el,k)=>Number(val(el,k))||0;
const themes={dk1:'#15191e',lt1:'#ffffff',dk2:'#20374b',lt2:'#e9ecef',accent1:'#467dac',accent2:'#b76149',accent3:'#72a05b'};
function makePalette(doc){
  let map={...themes};
  for(const node of first(doc,'clrScheme')?.children||[]){
    const s=val(first(node,'srgbClr'))||val(first(node,'sysClr'),'lastClr');
    if(/^[0-9A-F]{6}$/i.test(s))map[node.localName]='#'+s;
  }
  return {...map,tx1:map.dk1,bg1:map.lt1,tx2:map.dk2,bg2:map.lt2};
}
function paint(node,palette,otherwise){
  if(!node)return otherwise;
  const solid=node.localName==='solidFill'?node:direct(node,'solidFill');
  if(!solid)return otherwise;
  const s=val(first(solid,'srgbClr'));
  if(/^[\da-f]{6}$/i.test(s))return '#'+s;
  return palette[val(first(solid,'schemeClr'))]||otherwise;
}
function box(shape){
  const xfrm=direct(direct(shape,'spPr')||direct(shape,'grpSpPr')||shape,'xfrm')||direct(shape,'xfrm');
  if(!xfrm)return null;
  const off=direct(xfrm,'off'),ext=direct(xfrm,'ext');
  const inner=direct(xfrm,'chOff'),cs=direct(xfrm,'chExt');
  return {x:number(off,'x'),y:number(off,'y'),w:number(ext,'cx'),h:number(ext,'cy'),r:number(xfrm,'rot')/60000,
    ix:number(inner,'x'),iy:number(inner,'y'),iw:number(cs,'cx'),ih:number(cs,'cy')};
}
function placeholder(el,layout){
  const ph=first(el,'ph');
  if(!ph||!layout)return;
  const shapes=list(layout,'sp');
  return shapes.find(s=>first(s,'ph')&&((val(ph,'idx')&&val(ph,'idx')===val(first(s,'ph'),'idx'))||
    (val(ph,'type')&&val(ph,'type')===val(first(s,'ph'),'type'))));
}
function lines(el,palette,isTitle){
  return list(el,'p').map(para=>{
    const pr=direct(para,'pPr');
    const spans=[];
    for(const run of para.children){
      if(run.localName==='br'){spans.push({text:'\n'});continue}
      const node=direct(run,'t');if(!node)continue;
      const props=direct(run,'rPr')||first(pr,'defRPr');
      spans.push({text:node.textContent,ink:paint(props,palette,null),
        size:(number(props,'sz')||(isTitle?3300:1850))*127,b:val(props,'b')==='1',i:val(props,'i')==='1'});
    }
    return {align:({ctr:'center',r:'right',l:'left',just:'justify'})[val(pr,'algn')]||'left',spans};
  });
}
function slide(pack,file,palette,sw,sh){
  const doc=pack.xml(file),rels=pack.rels(file);
  const layoutPath=Object.values(rels).find(f=>f.includes('slideLayouts/'));
  const layout=pack.xml(layoutPath,true);
  const master=layoutPath?pack.xml(Object.values(pack.rels(layoutPath)).find(f=>f.includes('slideMasters/')),true):null;
  const back=[doc,layout,master].map(node=>paint(first(node,'bgPr'),palette,null)).find(Boolean)||palette.bg1;
  const nodes=[],text=[];
  function sequence(tree,sx=1,sy=1,dx=0,dy=0){
    if(!tree)return;
    for(const el of tree.children){
      const kind=el.localName;
      if(!['sp','pic','graphicFrame','grpSp','cxnSp'].includes(kind))continue;
      const parent=placeholder(el,layout),fallback=placeholder(parent||el,master);
      const ph=val(first(el,'ph'),'type')||val(first(parent,'ph'),'type');
      const title=/title/i.test(ph);
      const b=box(el)||box(parent)||box(fallback)||{x:.06*sw,y:(title?.08:.27)*sh,w:sw*.88,h:sh*(title?.16:.62),r:0};
      const region={x:dx+sx*b.x,y:dy+sy*b.y,w:b.w*sx,h:b.h*sy,r:b.r};
      if(kind==='grpSp'){
        const nx=region.w/(b.iw||b.w||1),ny=region.h/(b.ih||b.h||1);
        sequence(el,nx,ny,region.x-nx*b.ix,region.y-ny*b.iy);continue;
      }
      const shape=direct(el,'spPr');
      const color=paint(shape,palette,null);
      const stroke=paint(direct(shape,'ln'),palette,null);
      const ink=back==='#000000'?'#ffffff':palette.tx1;
      const img=val(first(el,'blip'),'r:embed');
      const image=img?pack.image(rels[img]):null;
      const paras=lines(el,palette,title);
      const str=paras.map(p=>p.spans.map(r=>r.text).join('')).join('\n').trim();
      if(str)text.push(str);
      const rows=list(el,'tr').map(row=>[...row.children].filter(n=>n.localName==='tc').map(n=>list(n,'t').map(t=>t.textContent).join('')));
      const position=val(first(el,'bodyPr'),'anchor');
      nodes.push({...region,kind:val(first(shape,'prstGeom'),'prst'),color,stroke,ink,image,paras,rows,position});
    }
  }
  sequence(first(doc,'spTree'));
  const link=Object.values(rels).find(p=>p.includes('notesSlides/'));
  const notes=link?list(pack.xml(link,true),'sp').filter(a=>val(first(a,'ph'),'type')==='body').flatMap(a=>list(a,'t').map(content)).join(' '):'';
  return {text:[...text,notes].filter(Boolean).join('\n'),notes,slide:{w:sw,h:sh,back,nodes}};
}
export async function slides(pack){
  const file='ppt/presentation.xml',doc=pack.xml(file),rels=pack.rels(file);
  const size=first(doc,'sldSz'),w=number(size,'cx')||12192000,h=number(size,'cy')||6858000;
  const palette=makePalette(pack.xml('ppt/theme/theme1.xml',true));
  const paths=list(doc,'sldId').map(s=>rels[val(s,'r:id')]);
  const meta=pack.xml('docProps/core.xml',true),outline=[];
  let partial='';
  for(let p=0;p<paths.length;p++){
    const data=slide(pack,paths[p],palette,w,h);
    if(!data.text&&!data.slide.nodes.some(s=>s.image!=null))partial='部分幻灯片只有特殊图形或没有正文，已保留原件。';
    outline.push({p,t:clip(data.text.split('\n')[0]||'幻灯片 '+(p+1),80)});
    await storePages(pack.id,p,[data]);
    if(p%8===0)await frame();
  }
  return {partial,title:content(first(meta,'title')),author:content(first(meta,'creator')),outline,count:paths.length,hint:'展示幻灯片中的图像、文字、基本形状和演讲备注，不播放转场或宏。'};
}
