import {useState,useRef,useEffect,useMemo} from 'preact/hooks';
import {useApp,I,Icon,Choice,Logo,Empty,dateLabel} from './view.jsx';
import {BookCover,Panorama} from './art.jsx';
import {INITIAL,SAMPLE} from './library.js';
import {clip,pageLabel,titleAt} from './core.js';

const pages=[['home','全部书籍','LibraryBig'],['recent','最近阅读','Clock3'],['fav','我的收藏','Star'],['notes','读书笔记','NotebookPen'],['boards','白板','PencilRuler']];
const alpha=new Intl.Collator('zh-Hans-CN-u-co-pinyin',{numeric:true,sensitivity:'base'});
const personal=b=>b.origin!=='sample';
export function Nav(){
  const {where,books,notes,folders,dialogFor,home,sidebar,panel}=useApp();
  const chosen=(k,f)=>k===where.kind&&(!f||f===where.folder);
  const [fold,setFold]=useState(new Set());
  const hasOwn=books.some(personal);
  return <aside className="rail">
    <Logo/>
    <button className={'askBox '+(panel==='ai'?'active':'')} onClick={()=>sidebar('ai')}>
      <I i="Sparkles" n={20}/><b>AI 找书</b><I i="ArrowUpRight" n={16}/>
    </button>
    <nav>{pages.map(([kind,label,icon])=>
      <button key={kind} className={chosen(kind)?'chosen':''} aria-current={chosen(kind)?'page':null} onClick={()=>home({kind})}><I i={icon}/>{label}</button>)}</nav>
    <div className="railHead"><span>图书馆</span><Icon i="Plus" label="新建图书馆" onClick={()=>dialogFor('folder')}/></div>
    <div className="tree" role="navigation" aria-label="图书馆目录">
      {[...folders,...(books.some(b=>!personal(b))?[SAMPLE]:[])].sort((a,b)=>a===SAMPLE?1:b===SAMPLE?-1:alpha.compare(a,b)).map(folder=>{
        const parts=folder.split('/'),nested=folders.some(p=>p.startsWith(folder+'/'));
        if(parts.some((_,i)=>i&&fold.has(parts.slice(0,i).join('/'))))return null;
        return <div key={folder} className={'folderItem '+(chosen('folder',folder)?'chosen':'')} style={{paddingLeft:Math.min(42,(parts.length-1)*12)+'px'}}>
          {nested?<Icon n={15} i={fold.has(folder)?'ChevronRight':'ChevronDown'} label={'展开或收起 '+folder} onClick={()=>{const f=new Set(fold);if(f.has(folder))f.delete(folder);else f.add(folder);setFold(f)}}/>:<span className="indent"/>}
          <button title={folder} onClick={()=>home({kind:'folder',folder})}><I i={folder===SAMPLE?'BookOpen':parts.length>1?'Folder':'Library'} n={17}/><span className="cut">{parts.at(-1)}</span><small>{books.filter(b=>b.folder===folder||b.folder.startsWith(folder+'/')).length}</small></button>
          {folder!==SAMPLE&&<Icon className="addSub" n={15} i="Plus" label={'在 '+folder+' 新建文件夹'} onClick={()=>dialogFor('folder',{parent:folder})}/>}
        </div>
      })}
    </div>
    <div className="railFoot"><button onClick={()=>dialogFor('settings')}><I i="Settings"/>设置</button><span>FolioNest</span></div>
  </aside>
}
function Card({b,list,board,found,selected,toggle}){
  const {open,edit,dialogFor,notes}=useApp();
  const choosing=!!selected,checked=selected?.has(b.id);
  const read=b.last?(b.page+1)/b.count:0;
  const sheet=notes[b.id]?.styles?.[0]||'dots',cover=notes[b.id]?.papers?.[0]?.cover;
  return <article className={'bookCard '+(found?'located ':'')+(list?'listCard':'')+(board?' boardCard':'')+(choosing?' selecting':'')+(checked?' checked':'')}>
    <button className="cardCore" onClick={()=>choosing?toggle(b.id):open(b)} aria-pressed={checked} title={(choosing?'选择 ':'打开 ')+b.title}>
      {choosing&&<span className="tickBook">{checked&&<I i="Check" n={15}/>}</span>}
      {b.kind==='board'?<div className={'miniBoard sheet '+sheet} style={cover&&cover!=='auto'?{backgroundColor:cover,color:'#fff',textShadow:'0 1px 4px #122e4290'}:{}}><I i="PenLine" n={31}/><b>{b.title}</b></div>:<BookCover book={b}/>}
      <div className="cardTitle">
        <strong className="cut">{b.title}</strong>
        <span className="cut">{b.author||b.name}</span>
      </div>
      {list&&<><span className="listPath cut">{b.folder}</span><span className="when">{dateLabel(b.last)||'未读'}</span></>}
    </button>
    <div className="bookMeta">
      <span className="format">{b.kind==='board'?b.count+' 张':b.kind.toUpperCase()}</span>
      {b.kind!=='board'&&<span className="status">{read?Math.round(read*100)+'%':'未读'}</span>}
      <div className="flow"/>
      {!choosing&&list&&<Icon i="Star" active={!!b.fav} label={b.fav?'取消收藏':'收藏'} onClick={()=>edit(b.id,{fav:!b.fav})}/>}
      {!choosing&&<Icon i="MoreHorizontal" label={b.title+' · 更多'} onClick={()=>dialogFor('book',{b})}/>}
    </div>
    {b.fav&&!list&&<span className="fav"><I i="Star" fill="currentColor" n={12}/></span>}
  </article>
}
function NoteList({items}){
  const {open,sidebar}=useApp();
  return <div className="noteList">{items.map(({b,e})=>
    <button key={e.id} onClick={()=>{open(b,e.p,e.quote?.slice(0,55));sidebar('notes')}}>
      <div><I i="TextQuote" n={17}/><b>{b.title}</b><small>{pageLabel(b,e.p)}</small></div>
      {e.quote&&<blockquote className={e.hue}>{clip(e.quote,116)}</blockquote>}
      <p>{clip(e.body,160)}</p><small>{dateLabel(e.at)}　{b.folder}</small>
    </button>)}</div>
}
export function Shelf(){
  const {books,notes,where,home,prefs,preference,dialogFor,open,sidebar,folders,setDrawer}=useApp();
  const {kind,folder}=where;
  const view=kind==='folder'?folder.split('/').at(-1):pages.find(a=>a[0]===kind)?.[1];
  const [visible,limit]=useState(40),[selected,mark]=useState(null);
  const toggle=id=>mark(prev=>{const ids=new Set(prev);ids.has(id)?ids.delete(id):ids.add(id);return ids});
  useEffect(()=>{mark(null)},[kind,folder]);
  const batch=(action,items)=>dialogFor('batch',{items,action,done:()=>mark(null)});
  const scroll=useRef();
  useEffect(()=>{limit(40);if(scroll.current)scroll.current.scrollTop=0},[kind,folder,prefs.sort,where.focus]);
  const owned=books.some(b=>personal(b)&&b.kind!=='board');
  const list=useMemo(()=>books.filter(b=>{
    switch(kind){
      case 'recent':return !!b.last;
      case 'fav':return !!b.fav;
      case 'folder':return b.folder===folder;
      case 'boards':return b.kind==='board';
      case 'notes':return notes[b.id]?.entries?.length;
      default:return b.kind!=='board'&&(!owned||personal(b));
    }
  }).sort((a,b)=>(prefs.reverse&&kind!=='recent'?-1:1)*(kind==='recent'?b.last-a.last:
    prefs.sort==='filename'?alpha.compare(a.name,b.name):
    prefs.sort==='name'?alpha.compare(a.title,b.title):
    prefs.sort==='updated'?(b.updated||b.added)-(a.updated||a.added):
    prefs.sort==='added'?b.added-a.added:
    prefs.sort==='author'?alpha.compare(a.author,b.author):
    b.last-a.last||b.added-a.added)),[books,notes,kind,folder,prefs.sort,prefs.reverse]);
  const found=where.focus&&list.find(b=>b.id===where.focus.id);
  const recent=kind==='home'&&[...list].sort((a,b)=>b.last-a.last||b.added-a.added)[0];
  const entries=kind==='notes'?list.flatMap(b=>notes[b.id].entries.map(e=>({b,e}))).sort((a,b)=>b.e.at-a.e.at):[];
  const picked=selected?list.filter(b=>selected.has(b.id)):[];
  const count=kind==='notes'?entries.length:list.length;
  const board=kind==='boards';
  const folderView=kind==='folder'&&folder!==SAMPLE;
  const groups=folderView?folders.filter(f=>f.startsWith(folder+'/')&&!f.slice(folder.length+1).includes('/')):[];
  return <main className="shelf" style={{'--book-min':prefs.coverSize==='small'?'93px':prefs.coverSize==='large'?'147px':null}}>
    <header className="shelfTop">
      <Icon i="Menu" label="展开导航" className="mobileMenu" onClick={()=>setDrawer(true)}/>
      <h1 className="cut">{kind==='home'?'我的书架':view}</h1>
      <div className="flow"/>
      <button className="searchBox" aria-label="搜索书库" onClick={()=>dialogFor('find')}><I i="Search" n={18}/><span>搜索书名、作者或正文</span><kbd>Ctrl K</kbd></button>
      <button className="btn main" onClick={()=>dialogFor(board?'board':'import')}><I i="Plus" n={19}/>{board?'新白板':'导入书籍'}</button>
      <Icon className="quickAdd" i="ChevronDown" label="快速新建" onClick={()=>dialogFor('quick')}/>
    </header>
    {selected&&<div className="batchBar">
      <button onClick={()=>mark(picked.length===list.length?new Set():new Set(list.map(b=>b.id)))}>{picked.length===list.length?'取消全选':'全选'}</button>
      <strong>已选 {picked.length}</strong>
      <div className="flow"/>
      {[[picked.every(b=>b.fav)?'unstar':'star',picked.length&&picked.every(b=>b.fav)?'取消收藏':'收藏','Star'],['move','移动','Folder'],['tag','标签','Hash'],['remove','移除','Trash2']].map(([action,label,i])=><button disabled={!picked.length} className={action==='remove'?'warn':''} onClick={()=>batch(action,picked)}><I i={i} n={16}/>{label}</button>)}
      <button onClick={()=>mark(null)}>完成</button>
    </div>}
    <div className="shelfScroll" ref={scroll} onScroll={e=>{const s=e.currentTarget;if(s.scrollHeight-s.clientHeight-s.scrollTop<380&&count>visible)limit(n=>n+32)}}>
      <div className="wrap">
        {!selected&&recent&&prefs.banner!==false&&<section className="readingHero">
          <Panorama/>
          <div className="poster" aria-hidden="true"><BookCover book={recent} hero/></div>
          <div className="heroWords">
            <div className="eyebrow"><I i="BookOpen" n={17}/>{recent.last?'继续阅读':recent.sample!=null?'随书试读':'刚刚收录'}</div>
            <h2 className="cut">{recent.title}</h2>
            <div className="cut smallDesc">{recent.last?(titleAt(recent,recent.page)||recent.author||recent.name):(recent.sub||recent.author||recent.folder)}</div>
            <div className="heroActions">
              <button className="btn main" onClick={()=>open(recent)}>{recent.last?'继续阅读':'开始阅读'} <I i="ArrowRight" n={16}/></button>
              <small>{recent.last?pageLabel(recent,recent.page)+' / '+recent.count+' 页':recent.count+' 页'}</small>
            </div>
          </div>
        </section>}
        {folderView&&<div className="pathBar">
          <button onClick={()=>home({kind:'home'})}>图书馆</button>
          {folder.split('/').map((s,i,a)=><><I i="ChevronRight" n={14}/><button className="cut" onClick={()=>home({kind:'folder',folder:a.slice(0,i+1).join('/')})}>{s}</button></>)}
          <div className="flow"/>
          <button className="subAdd" onClick={()=>dialogFor('folder',{parent:folder})}><I i="FolderPlus" n={17}/>新文件夹</button>
        </div>}
        {found&&<div className="focusResult" role="status">
          <I i="BookMarked" n={25}/>
          <div className="flow"><small>已定位 · {found.name}</small><strong>{found.title}</strong>
          <span>{titleAt(found,where.focus.p)}</span></div>
          <button className="btn main" onClick={()=>open(found,where.focus.p,where.focus.hit)}>打开{pageLabel(found,where.focus.p)}</button>
          <Icon label="取消定位" i="X" onClick={()=>home({kind:'folder',folder})}/>
        </div>}
        {!!groups.length&&<div className="foldersGrid">{groups.map(f=><button className="btn pale" onClick={()=>home({kind:'folder',folder:f})}><I i="Folder" n={20}/><span className="cut">{f.split('/').at(-1)}</span></button>)}</div>}
        <div className="sectionHead">
          <h2>{kind==='home'&&!owned?'随书示例':kind==='notes'?'全部摘录':kind==='boards'?'我的白板':kind==='fav'?'已收藏':kind==='recent'?'阅读记录':'全部书籍'}<small>{count}</small></h2>
          <div className="flow"/>
          {kind!=='notes'&&<>
            {!selected&&list.length>0&&<Icon i="SquareCheck" className="selectMany" label="批量管理" onClick={()=>mark(new Set())}/>}
            {kind!=='recent'&&<><Icon i="ArrowUpDown" className="sortDirection" active={prefs.reverse} label="反转排序" onClick={()=>preference({reverse:!prefs.reverse})} n={16}/><label className="sort"><I i="ArrowUpDown" n={15}/><select aria-label="排列顺序" value={prefs.sort} onChange={e=>preference({sort:e.target.value})}>
              <option value="recent">最近阅读</option><option value="name">按书名</option><option value="filename">按文件名</option><option value="author">按作者</option><option value="added">导入时间</option><option value="updated">最近修改</option>
            </select><I i="ChevronDown" n={14}/></label></>}
            <div className="viewSwap"><Icon i="LayoutGrid" label="封面网格" active={prefs.layout==='grid'} onClick={()=>preference({layout:'grid'})} n={17}/>
              <Icon i="Rows3" label="列表" active={prefs.layout==='list'} onClick={()=>preference({layout:'list'})} n={17}/></div>
          </>}
        </div>
        {kind==='notes'?<NoteList items={entries.slice(0,visible)}/>:<div className={'books '+prefs.layout}>{list.slice(0,visible).map(b=><Card key={b.id} b={b} {...{selected,toggle}} found={found===b} board={board} list={prefs.layout==='list'}/>)}</div>}
        {!count&&<Empty title={kind==='notes'?'还没有读书笔记':kind==='fav'?'还没有收藏':board?'新建第一张白板':kind==='recent'?'还没有阅读记录':'这个位置还没有书'} icon={board?'PenLine':kind==='notes'?'StickyNote':'BookOpen'}>
          <p>{kind==='notes'?'阅读时选中文字，保存摘录或写下想法。':kind==='fav'?'在书籍菜单里点「收藏」。':board?'从空白、点阵、横线、方格和康奈尔纸张中挑选。':'在这里打开你的第一本书。'}</p>
          {['fav','notes','recent'].includes(kind)?<button className="btn pale" onClick={()=>home({kind:'home'})}>回到书架</button>:
            <button className="btn pale" onClick={()=>dialogFor(board?'board':'import')}>{board?'选择纸张':'导入书籍'}</button>}
        </Empty>}
        {count>visible&&<button className="btn pale more" onClick={()=>limit(n=>n+40)}>继续显示</button>}
      </div>
    </div>
    <nav className="mobileNav">{[pages[0],pages[3],['ai','AI 找书','Sparkles'],pages[4],['settings','设置','Settings']].map(([key,title,icon])=>
      <button className={kind===key?'chosen':''} onClick={()=>key==='settings'?dialogFor('settings'):key==='ai'?sidebar('ai'):home({kind:key})}><I i={icon} n={21}/>{key==='home'?'书架':key==='notes'?'笔记':title}</button>)}</nav>
  </main>
}
