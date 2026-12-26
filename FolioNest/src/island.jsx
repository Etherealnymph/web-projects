import {useLayoutEffect,useRef,useState} from 'preact/hooks';
import {Icon,useApp} from './view.jsx';
export function Island({restore,controls}){
  const {book,pane,dialogFor}=useApp(),ref=useRef(),drag=useRef();
  const [pos,set]=useState(()=>{try{return JSON.parse(localStorage.folioIsland)||[.94,.06]}catch{return [.94,.06]}});
  function place(){
    const e=ref.current;if(!e)return;
    const parent=e.parentElement;
    e.style.left=6+pos[0]*Math.max(0,parent.clientWidth-e.offsetWidth-12)+'px';
    e.style.top=6+pos[1]*Math.max(0,parent.clientHeight-e.offsetHeight-12)+'px';
  }
  useLayoutEffect(()=>{
    place();const ro=new ResizeObserver(place);ro.observe(ref.current.parentElement);ro.observe(ref.current);
    return ()=>ro.disconnect();
  },[pos]);
  function down(e){
    if(e.target.closest('button'))return;
    const node=ref.current;
    node.setPointerCapture(e.pointerId);
    drag.current=[e.clientX-node.offsetLeft,e.clientY-node.offsetTop];
  }
  function move(e){
    if(!drag.current)return;
    const node=ref.current,wrap=node.parentElement;
    const norm=(v,span)=>Math.max(0,Math.min(1,(v-6)/Math.max(1,span-12)));
    set([norm(e.clientX-drag.current[0],wrap.clientWidth-node.offsetWidth),norm(e.clientY-drag.current[1],wrap.clientHeight-node.offsetHeight)]);
  }
  function up(){drag.current=null;try{localStorage.folioIsland=JSON.stringify(pos)}catch{}}
  return <div className="island" ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
    <span className="grip" title="拖动悬浮岛"/>
    <Icon i="Maximize" label="展开工具栏" onClick={restore}/>
    {book.kind==='board'||controls.writing?<Icon i="Undo2" label="撤销上一笔" onClick={()=>controls.undo.current[pane.key]?.()}/>:<Icon i="Bookmark" active={controls.marked} label="切换书签" onClick={controls.flag}/>}
    <Icon i="MoreHorizontal" label="阅读工具" onClick={()=>dialogFor('more',controls)}/>
  </div>
}
export function DocTabs(){
  const {books,book,open,panes}=useApp();
  const [ids,set]=useState([book.id]);
  useLayoutEffect(()=>set(old=>old.includes(book.id)?old:[...old.slice(-7),book.id]),[book.id]);
  if(ids.length<2||panes.length>1)return null;
  return <div className="docTabs">{ids.map(id=>{
    const b=books.find(x=>x.id===id);if(!b)return null;
    return <div className={id===book.id?'current':''}><button className="cut" onClick={()=>{if(id!==book.id)open(b)}}>{b.title}</button>
      <Icon i="X" n={14} label={'关闭标签 '+b.title} onClick={()=>{const next=ids.filter(v=>v!==id);set(next);if(id===book.id)open(books.find(x=>x.id===next.at(-1)))}}/></div>
  })}</div>
}
