import {createContext} from 'preact';
import {useContext,useEffect,useLayoutEffect,useState,useRef} from 'preact/hooks';
import {Headphones,SquareCheck,Pointer,Stamp,Lasso,Camera,ImagePlus,X,ChevronRight,ChevronLeft,ChevronDown,MoreHorizontal,ArrowUpRight,Check,Folder,Library,Star,BookOpen,Sparkles,PanelLeft,FileText,Search,Menu,Settings,Plus,Download,Bookmark,PenLine,Highlighter,Ellipsis,Trash2,ArrowLeft,FolderPlus,Clock3,PanelsTopLeft,ArrowRight,BookOpenCheck,Eye,EyeOff,BookMarked,StickyNote,RefreshCw,LayoutGrid,Rows3,Palette,Book,TextCursorInput,SquarePen,NotebookPen,NotebookTabs,MessageSquarePlus,MessagesSquare,Send,StopCircle,Pin,List,Upload,PanelRight,Columns2,SquareSplitHorizontal,Monitor,Sun,Moon,Grid2X2,Copy,MoveRight,History,Save,FileDown,ZoomIn,ZoomOut,PenTool,Undo2,Redo2,Eraser,Hand,Minus,Square,Circle,Type,Maximize,Minimize,Mic,Volume2,VolumeX,Filter,Folders,ScrollText,ArrowUpDown,PencilRuler,BookCopy,ArrowUp,CornerDownRight,HardDrive,Share2,Pencil,Cloud,FolderOpen,Info,Hash,BookText,ScanSearch,FilePlus2,RectangleHorizontal,Notebook,TextQuote,Link2,Lightbulb,Layers,Timer,LibraryBig} from 'lucide-preact';
const icons={Headphones,SquareCheck,Pointer,Stamp,Lasso,Camera,ImagePlus,X,ChevronRight,ChevronLeft,ChevronDown,MoreHorizontal,ArrowUpRight,Check,Folder,Library,Star,BookOpen,Sparkles,PanelLeft,FileText,Search,Menu,Settings,Plus,Download,Bookmark,PenLine,Highlighter,Ellipsis,Trash2,ArrowLeft,FolderPlus,Clock3,PanelsTopLeft,ArrowRight,BookOpenCheck,Eye,EyeOff,BookMarked,StickyNote,RefreshCw,LayoutGrid,Rows3,Palette,Book,TextCursorInput,SquarePen,NotebookPen,NotebookTabs,MessageSquarePlus,MessagesSquare,Send,StopCircle,Pin,List,Upload,PanelRight,Columns2,SquareSplitHorizontal,Monitor,Sun,Moon,Grid2X2,Copy,MoveRight,History,Save,FileDown,ZoomIn,ZoomOut,PenTool,Undo2,Redo2,Eraser,Hand,Minus,Square,Circle,Type,Maximize,Minimize,Mic,Volume2,VolumeX,Filter,Folders,ScrollText,ArrowUpDown,PencilRuler,BookCopy,ArrowUp,CornerDownRight,HardDrive,Share2,Pencil,Cloud,FolderOpen,Info,Hash,BookText,ScanSearch,FilePlus2,RectangleHorizontal,Notebook,TextQuote,Link2,Lightbulb,Layers,Timer,LibraryBig};
export const Context=createContext(null);
export const useApp=()=>useContext(Context);
export const I=({i,n=19,sw=1.8,fill,...props})=>{const Comp=icons[i]||Book;return <Comp size={n} strokeWidth={sw} aria-hidden="true" fill={fill||'none'} {...props}/>};
export function Icon({i,label,onClick,className='',active,n=19,...props}){
  return <button type="button" title={label} aria-label={label} aria-pressed={active==null?undefined:!!active} className={'icon '+className+(active?' active':'')} onClick={onClick} {...props}><I i={i} n={n}/></button>
}
export function Logo(){return <span className="brand"><img width="33" height="33" src="./public/icon.svg" alt=""/>FolioNest</span>}
export function Empty({icon='Library',title,children}){return <div className="empty"><span className="seed"><I i={icon} n={28}/></span><b>{title}</b>{children}</div>}
export function Choice({value,options,onChange,label}){
  return <div role="group" aria-label={label} className="choice">{options.map(([key,name,icon])=>
    <button type="button" aria-pressed={key===value} onClick={()=>onChange(key)} key={key} title={name}>{icon&&<I i={icon} n={16}/>}<span>{name}</span></button>)}</div>
}
export function Modal({title,children,wide=false,close,actions,closable=true}){
  const {setDialog}=useApp();
  const d=useRef();
  const exit=close||(()=>setDialog(null));
  useLayoutEffect(()=>{
    const el=d.current;
    el.showModal();el.querySelector('[data-focus]')?.focus();
    return ()=>el.close();
  },[]);
  return <dialog ref={d} aria-label={title} className={wide?'wide':''} onCancel={e=>{e.preventDefault();if(closable)exit()}} onClick={e=>{
    if(!closable||e.target!==d.current)return;
    const r=d.current.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)exit();
  }}>
    <header><h2>{title}</h2>{closable&&<Icon label="关闭窗口" i="X" onClick={exit}/>}</header>
    <section className="dialogBody">{children}</section>
    {actions&&<div className="actions">{actions}</div>}
  </dialog>
}
export function useMeasure(){
  const ref=useRef(null),[size,store]=useState(0);
  useLayoutEffect(()=>{
    const el=ref.current;if(!el)return;
    const ro=new ResizeObserver(([a])=>store(a.contentRect.width));ro.observe(el);return ()=>ro.disconnect();
  },[]);return [ref,size];
}
export function useLive(fn,delay,deps){
  useEffect(()=>{const t=setTimeout(fn,delay);return ()=>clearTimeout(t)},deps);
}
export const sizeLabel=n=>n?((n<1048576?Math.max(.1,n/1024).toFixed(1)+' KiB':(n/1048576).toFixed(1)+' MiB')):'';
export const dateLabel=t=>t?new Date(t).toLocaleDateString('zh-CN',{month:'short',day:'numeric'}):'';
