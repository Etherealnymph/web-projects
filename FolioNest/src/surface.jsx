import {useState,useRef,useLayoutEffect,useEffect,useMemo} from 'preact/hooks';
import {useApp,I,Icon} from './view.jsx';
import {get,readPage} from './db.js';
import {payload} from './library.js';
import {titleAt,clip} from './core.js';
import {external} from './host.js';

export function Picture({id,index,alt='',className}){
  const [url,set]=useState('');
  useEffect(()=>{
    let alive=true,src='';
    get('assets',[id,index]).then(f=>{if(f&&alive){src=URL.createObjectURL(f);set(src)}});
    return ()=>{alive=false;if(src)URL.revokeObjectURL(src)};
  },[id,index]);
  return url?<img className={className} src={url} alt={alt} draggable={false}/>:null;
}
function Table({rows}){return <div className="tableBox"><table><tbody>{rows.map(r=><tr>{r.map(cell=><td>{cell}</td>)}</tr>)}</tbody></table></div>}
function Slide({b,data,width}){
  const {w,h,back,nodes}=data.slide;
  const factor=width/w;
  return <div className="slide" style={{width:width+'px',height:Math.ceil(width*h/w)+'px',background:back}}>
    {nodes.map((s,i)=>{
      const align=({ctr:'center',b:'flex-end'})[s.position]||'flex-start';
      return <div className="shape" key={i} style={{top:s.y*factor+'px',left:s.x*factor+'px',width:Math.max(1,s.w*factor)+'px',height:Math.max(1,s.h*factor)+'px',
        color:s.ink,background:s.color,border:s.stroke?'1px solid '+s.stroke:'none',
        transform:s.r?'rotate('+s.r+'deg)':'',borderRadius:s.kind==='ellipse'?'50%':s.kind==='roundRect'?'9px':'',
        justifyContent:align,fontSize:width/48+'px'}}>
        {s.image!=null?<Picture id={b.id} index={s.image}/>:s.rows.length?<Table rows={s.rows}/>:
          s.paras.map(p=><div style={{textAlign:p.align,paddingInline:width*.009+'px'}}>
            {p.spans.map(r=><span style={{fontSize:r.size?Math.max(r.size*factor,3.5)+'px':null,color:r.ink,
              fontWeight:r.b?'700':'400',fontStyle:r.i?'italic':'normal'}}>{r.text}</span>)}
          </div>)}
      </div>
    })}
  </div>
}
function Blocks({blocks,id}){
  return blocks.map((a,i)=>{
    if(a.kind==='image')return <Picture key={i} id={id} index={a.image} alt={a.text}/>;
    if(a.kind==='table')return <Table rows={a.rows}/>;
    const Tag=['h1','h2','h3','h4','h5','h6','blockquote','pre','figcaption','li'].includes(a.kind)?a.kind:'p';
    return <Tag key={i}>{a.spans?.map(s=><span style={{fontWeight:s.b?'bold':null,fontStyle:s.i?'italic':null,textDecoration:s.u?'underline':null}}>{s.t}</span>)||a.text}</Tag>
  });
}
function Markdown({text,done}){
  const [html,set]=useState('');
  useEffect(()=>{
    let alive=true;
    import('./markdown.js').then(m=>{if(alive){set(m.clean(text));requestAnimationFrame(()=>alive&&done())}});
    return ()=>{alive=false};
  },[text]);
  return <div className="md" dangerouslySetInnerHTML={{__html:html}} onClick={e=>{
    const link=e.target.closest('a');if(link){e.preventDefault();external(link.href)}
  }}/>;
}
function Pdf({book,p,width,done,draft}){
  const ref=useRef(),[error,set]=useState('');
  useEffect(()=>{
    if(width<1)return;
    let cancel=new AbortController();const el=ref.current;
    import('./pdf.js').then(m=>m.paintPdf(book,p,()=>payload(book),el,width,1,cancel.signal,draft)).then(()=>{
      if(!cancel.signal.aborted)done();
    }).catch(e=>{if(!cancel.signal.aborted)set(e.message)});
    return ()=>cancel.abort();
  },[book.id,p,width,draft]);
  if(error)return <p className="warn">{error}</p>;
  return <div className="pdfPage" ref={ref}/>;
}
export function PageContent({b,p,data,width,done,draft=false}){
  if(!data)return <p className="pageLoading">正在翻页…</p>;
  if(b.kind==='pdf')return <Pdf book={b} p={p} width={width} done={done} draft={draft}/>;
  if(data.slide)return <><Slide b={b} data={data} width={width}/>{data.notes&&<div className="slideNotes"><b>演讲备注</b><p>{data.notes}</p></div>}</>;
  if(data.blocks)return <Blocks blocks={data.blocks} id={b.id}/>;
  if(['md','markdown'].includes(b.kind))return <Markdown text={data.text} done={done}/>;
  const head=b.outline?.find(h=>h.p===p)?.t;
  let text=data.text;if(head&&text.startsWith(head))text=text.slice(head.length).trimStart();
  return <>{head&&<h1>{head}</h1>}{text.split(b.kind==='txt'?/\n+/:/\n\s*\n/g).map(s=><p className={b.kind==='txt'&&/^[\u3400-\u9fff“「《]/.test(s)?'indented':''}>{s}</p>)}</>
}
export function rangesFor(el,needle,many=false){
  const ranges=[],vals=[],nodes=[];
  if(!needle||!el)return ranges;
  const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  let n,all='';
  while((n=walk.nextNode())){
    const str=n.data;
    for(let j=0;j<str.length;j++){
      if(/\s/.test(str[j]))continue;
      nodes.push(n);vals.push(j);all+=str[j].toLowerCase();
    }
  }
  const q=needle.replace(/\s/g,'').toLowerCase();if(!q)return [];
  let i=0;
  while((i=all.indexOf(q,i))>=0&&ranges.length<300){
    const end=i+q.length-1;
    if(!nodes[i]||!nodes[end])break;
    const r=new Range();
    r.setStart(nodes[i],vals[i]);r.setEnd(nodes[end],vals[end]+1);ranges.push(r);
    if(!many)break;i+=q.length;
  }
  return ranges;
}
export function useMarks(el,scroll,index,entries,p,hit,ready,width){
  const first=useRef('');
  useLayoutEffect(()=>{
    if(!el.current||!ready)return;
    let keys=[];
    const show=(hue,ranges)=>{
      if(!window.Highlight||!CSS.highlights||!ranges.length)return;
      const key='book'+index+'-'+hue;
      CSS.highlights.set(key,new Highlight(...ranges));keys.push(key);
    };
    const groups={gold:[],sky:[],rose:[],sage:[]};
    for(const e of entries)if(e.p===p&&e.quote&&groups[e.hue])groups[e.hue].push(...rangesFor(el.current,e.quote));
    for(const [k,v]of Object.entries(groups))show(k,v);
    const found=rangesFor(el.current,hit,true);
    if(found.length){
      show('query',found);
      if(first.current!==p+'-'+hit){
        const top=found[0].getBoundingClientRect().top-scroll.current.getBoundingClientRect().top;
        if(top<26||top>scroll.current.clientHeight-62)scroll.current.scrollTop+=top-110;
        first.current=p+'-'+hit;
      }
    }else first.current='';
    return ()=>{for(const key of keys)CSS.highlights.delete(key)};
  },[entries,p,hit,ready,width,index]);
}
