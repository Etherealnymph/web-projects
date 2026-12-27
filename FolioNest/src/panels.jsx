import {VoiceSettings} from './listen.jsx';
import {useState,useEffect,useRef,useLayoutEffect,useReducer} from 'preact/hooks';
import {I,Icon,Choice,Empty,useApp,dateLabel} from './view.jsx';
import {Hits} from './dialogs.jsx';
import {chatState,subscribe,newChat,chooseChat,modifyChat,toggleOnline,stopChat,ask,modes} from './assistant.js';
import {compute,lineup} from './tasks.js';
import {clip,pageLabel,titleAt} from './core.js';
import {native,android,external} from './host.js';
import {get} from './db.js';
import {FlipChoice,canFlow} from './flow.jsx';
// If the panel was dismissed while an optional model request was pending,
// show a short-lived in-app link, based solely on a verified local record.
export function FoundNotice(){
  const {panel,dialog,busy,pane,books,open,sidebar}=useApp();
  const [key,show]=useState(null);
  useLayoutEffect(()=>subscribe(id=>{
    if(id&&panel!=='ai'){
      const s=chatState().sessions.find(s=>s.id===id);
      if(s)show({id,n:s.messages.length-1});
    }else if(key&&!chatState().sessions.some(s=>s.id===key.id))show(null);
  }),[panel,key]);
  useEffect(()=>{
    if(!key)return;
    if(panel==='ai'){show(null);return}
    const t=setTimeout(()=>show(null),24000);
    return ()=>clearTimeout(t);
  },[panel,key]);
  if(!key||panel==='ai'||busy||dialog)return null;
  const session=chatState().sessions.find(s=>s.id===key.id);
  const h=session?.messages[key.n]?.hits?.[0],b=h&&books.find(b=>b.id===h.id);
  if(!b||h.p<0||h.p>=b.count||pane?.id===b.id&&pane?.p===h.p)return null;
  return <div className="foundNotice" role="status">
    <button className="noticeCopy" onClick={()=>{show(null);chooseChat(key.id);sidebar('ai')}}>
      <small><I i="Sparkles" n={14}/>找书结果 · 查看线索</small>
      <b className="cut">{b.title}</b>
    </button>
    <button className="btn main" onClick={()=>{show(null);open(b,h.p,h.hit)}}>打开{pageLabel(b,h.p)}</button>
    <Icon label="关闭找书提示" i="X" n={16} onClick={()=>show(null)}/>
  </div>;
}
function Chat(){
  const {books,notes,dialogFor,book,pane,pinQuote,setPinQuote,noteFor,say,folders,readPair}=useApp();
  const [,sync]=useReducer(n=>n+1,0),[history,show]=useState(false);
  const {sessions,active,configured,online}=chatState();
  const {id,busy,messages,draft,scope,preview}=active;
  const [scopes,filter]=useState(false);
  const mode=active.mode==='compare'||book&&book.kind!=='board'?active.mode:'lookup';
  const searching=mode==='lookup'||mode==='compare';
  const offline=searching&&scope==='notes';
  const compare=mode==='compare';
  const available=[...new Set([...folders,...books.map(b=>b.folder)])].sort((a,b)=>a.localeCompare(b,'zh-CN'));
  const canCompare=hits=>hits?.some(h=>h.id!==hits[0].id);
  const scroll=useRef(null),input=useRef(null);
  useLayoutEffect(()=>subscribe(sync),[]);
  useLayoutEffect(()=>{if(scroll.current){const a=scroll.current.querySelector('.message.assistant:last-child');scroll.current.scrollTop=a?Math.max(0,a.offsetTop-14):scroll.current.scrollHeight}},[messages.length,id,busy,history,preview.length]);
  const context=book&&book.kind!=='board'?{book,p:pane.p,quote:pinQuote}:null;
  const questions=compare?(books.some(b=>b.origin!=='sample')?['不同书里都提到的…','请对照解释…']:['两本书怎样描写声音和回声？','哪些书提到用铅笔画图？']):mode==='lookup'?(books.filter(b=>b.origin!=='sample').length?['我在哪本书里读过…','我在哪页记下了…']:['哪本书写到了灯塔和雾号？','如何找到北极星？','水滴里倒立的树林在哪里？']):({
    ask:['这一页想表达什么？','有哪些地方值得再想一想？'],summary:['请概括这页的三个要点。'],cards:['帮我做三张复习卡。'],explain:['请解释这里的意思。'],translate:['翻译成中文','翻译成英文']
  }[mode]||[]);
  const write=question=>{
    if(!question.trim()||busy)return;
    if(matchMedia('(pointer: coarse)').matches||innerWidth<640)input.current?.blur();
    ask({books,notes,context,question,mode});
  };
  const insert=message=>{
    const hit=message.hits?.[0],b=books.find(b=>b.id===hit?.id);
    if(!b)return say('书籍已不在书架里。');
    noteFor(b,hit.p,hit.snippet,message.text,'sage');say('已另存至《'+b.title+'》的读书笔记');
  };
  return <>
    <div className="chatBar">
      <button className="btn pale" onClick={()=>{newChat();filter(false);setPinQuote('');show(false)}}><I i="MessageSquarePlus" n={16}/>新对话</button>
      <Icon label="对话列表" i="History" active={history} onClick={()=>show(!history)}/>
      <Icon label="删除当前对话" i="Trash2" onClick={()=>dialogFor('erase',{id})}/>
      <div className="flow"/>
      {searching&&!history&&<Icon label="限定查找范围" i="Filter" active={scopes||scope!=='all'} onClick={()=>filter(!scopes)}/>}
      <Icon label="AI 设置" i="Settings" onClick={()=>dialogFor('api')}/>
    </div>
    {!history&&searching&&(scopes||scope!=='all')&&<div className="scopeRow">
      <I i="FolderOpen" n={16}/>
      <select value={scope} disabled={busy} aria-label="查找范围" onChange={e=>{modifyChat({scope:e.target.value});filter(false)}}>
        <option value="all">全部书库</option><option value="owned">仅自己导入的书和白板</option>
        <option value="notes">只查笔记和白板文字 · 本地</option>
        <optgroup label="目录及其子目录">{available.map(f=><option key={f} value={'dir:'+f}>{f}</option>)}</optgroup>
      </select>
      <Icon label="清除查找范围" i="X" n={16} disabled={busy} onClick={()=>{modifyChat({scope:'all'});filter(false)}}/>
    </div>}
    {history?<div className="panelScroll">
      <div className="historyList">{sessions.map(s=><div key={s.id}>
        <button className={'cut '+(s===active?'chosen':'')} onClick={()=>{chooseChat(s.id);setPinQuote('');show(false)}}>{s.title}</button>
        <Icon label={'删除对话 '+s.title} i="Trash2" onClick={()=>dialogFor('erase',{id:s.id})}/>
      </div>)}</div>
      <button className="btn warn" onClick={()=>dialogFor('erase')}>清空所有对话</button>
      <p className="minor">对话只保留在本次会话中。</p>
    </div>:<>
      <div className="panelScroll chatScroll" ref={scroll}>
        {!messages.length&&<div className="chatWelcome">
          <span className="spark"><I i="Sparkles" n={30} sw={1.6}/></span>
          <h2>{compare?'想对照哪一个主题？':mode==='lookup'?'还记得哪些线索？':modes[mode]}</h2>
          {compare?<p>输入一个主题或问题。<br/>对照原文，并排阅读相关的书。</p>:mode==='lookup'?<p>一句话、一个人名，或某个场景。<br/>在书目、正文和本地笔记中查找。</p>:<p>从选文或正在阅读的页面开始。</p>}
          {questions.map(q=><button className="tip" onClick={()=>q.endsWith('…')?(modifyChat({draft:q.slice(0,-1)}),input.current.focus()):write(q)}><I i="CornerDownRight" n={16}/>{q}</button>)}
        </div>}
        {messages.map((m,i)=><div className={'message '+m.role} key={id+i}>
          {m.via&&<small><I i="Sparkles" n={14}/>{m.via}</small>}
          <p>{m.text}</p>
          {canCompare(m.hits)&&<button className="btn pale readPair" onClick={()=>readPair(m.hits)}><I i="Columns2" n={16}/>双开对照前两本书</button>}
          {m.hits?.length>0&&<><Hits hits={m.hits} numbered={m.mode==='compare'}/><button className="textBtn" onClick={()=>insert(m)}><I i="NotebookPen" n={15}/>存到首条结果的笔记</button></>}
        </div>)}
        {busy&&<div className="message assistant"><div className="typing" role="status"><I i="ScanSearch" n={18}/>{preview.length?'本地结果已就绪，AI 正在核对…':searching?'正在检索书库…':'正在整理内容…'}</div>
          {preview.length>0&&<Hits hits={preview}/>}</div>}
      </div>
      <section className="composer">
        <div className="composeTools">
          <select aria-label="助手功能" value={mode} disabled={busy} onChange={e=>modifyChat({mode:e.target.value})}>
            {Object.entries(modes).filter(([k])=>context||k==='lookup'||k==='compare').map(([k,v])=><option value={k}>{v}</option>)}
          </select>
          <button className="textBtn" disabled={offline} onClick={()=>configured?toggleOnline():dialogFor('api')}>
            <I i={online&&!offline?'Cloud':'HardDrive'} n={14}/>{offline?'仅本地':online?'AI 已开启':configured?'本地模式':'本地 · 接入 AI'}
          </button>
        </div>
        {context&&!searching&&<div className="refQuote">
          <small>{pinQuote?'已选文字 · '+clip(pinQuote,50):book.title+' · '+pageLabel(book,pane.p)}</small>
          {pinQuote&&<Icon i="X" label="取消选文" n={15} onClick={()=>setPinQuote('')}/>}
        </div>}
        <div className="chatInput">
          <textarea enterkeyhint="send" aria-label="问题" ref={input} placeholder={compare?'输入主题或问题…':mode==='lookup'?'描述你记得的内容…':questions[0]||'写下你的问题…'} value={draft} rows="2" maxLength="1800"
            onInput={e=>modifyChat({draft:e.target.value})}
            onKeyDown={e=>{if(!e.isComposing&&!e.shiftKey&&e.key==='Enter'){e.preventDefault();write(draft||(!searching?questions[0]:''))}}}/>
          {busy?<Icon label="停止请求" onClick={()=>stopChat()} i="StopCircle"/>:
            <Icon label="发送问题" className="send" i="ArrowUp" disabled={!draft.trim()&&searching} onClick={()=>write(draft||questions[0])}/>}
        </div>
        <small>{offline?'只查本机批注和白板文字，不发送请求。':online?'将发送问题、近期提问及相关摘录。':'仅在本机查找，关闭程序会清除对话。'}</small>
      </section>
    </>}
  </>
}
import {PageContent} from './surface.jsx';
function BoardThumbnail({book,p}){
  const {notes}=useApp(),ref=useRef(),n=notes[book.id];
  useEffect(()=>{
    let live=true;
    (async()=>{
      const [{inkPage},{decodePhoto}]=await Promise.all([import('./export.js'),import('./draw.js')]);
      await Promise.allSettled((n.ink[p]||[]).filter(a=>a.tool==='photo').map(decodePhoto));
      if(!live||!ref.current)return;
      const image=inkPage(book,n,p,264,338);
      const target=ref.current;target.width=image.width;target.height=image.height;
      target.getContext('2d').drawImage(image,0,0);
    })().catch(()=>{});
    return ()=>{live=false};
  },[book.id,p,n.ink[p],n.layers?.[p],n.styles[p],n.papers?.[p]]);
  return <canvas className="thumbBoard" ref={ref}/>;
}
function Thumbnails({book,pane,go}){
  const [start,set]=useState(Math.floor(pane.p/6)*6);
  return <><div className="tocMeta"><button disabled={!start} onClick={()=>set(start-6)}>上一组</button>
    {start+1} – {Math.min(start+6,book.count)} / {book.count}
    <button disabled={start+6>=book.count} onClick={()=>set(start+6)}>下一组</button></div>
    <div className="pageGrid">{Array.from({length:Math.min(6,book.count-start)},(_,i)=>start+i).map(p=>
      <button key={p} aria-pressed={pane.p===p} onClick={()=>go(p)}>{book.kind==='board'?<BoardThumbnail book={book} p={p}/>:<PageContent b={book} p={p} width={112} data={{}} done={()=>{}}/>}{p+1}</button>)}</div></>
}
function Outline(){
  const {book,pane,turn,active,setPanel,notes,annotate}=useApp();
  const [tab,choose]=useState('toc'),[desc,reverse]=useState(false);
  const [draft,edit]=useState('');
  const titles=notes[book.id].titles||{};
  useEffect(()=>edit(titles[pane.p]||''),[pane.p,tab]);
  const go=p=>{turn(active,p);if(innerWidth<940)setPanel('')};
  const markers=notes[book.id].flags;
  const list=tab==='custom'?Object.entries(titles).map(([p,t])=>({p:+p,t})):tab==='flags'?markers.map(p=>({p,t:titleAt(book,p)||pageLabel(book,p)})):
    book.outline?.length?book.outline:Array.from({length:book.count},(_,p)=>({p,t:notes[book.id].titles[p]||pageLabel(book,p)}));
  const [query,set]=useState('');
  const items=list.filter(x=>!query||x.t.toLowerCase().includes(query.toLowerCase())||String(x.p+1)===query);
  const [n,more]=useState(120),[offset,startAt]=useState(0),current=useRef();
  const head=list.findLast?.(x=>x.p<=pane.p)||[...list].reverse().find(x=>x.p<=pane.p);
  useLayoutEffect(()=>{
    if(!head||tab!=='toc'||query){startAt(0);return}
    const i=desc?list.length-1-list.indexOf(head):list.indexOf(head);
    startAt(Math.max(0,i-50));more(120);
  },[desc,tab,query,book.id]);
  useLayoutEffect(()=>{
    current.current?.querySelector('.chosen')?.scrollIntoView({block:'nearest'});
  },[offset,desc,tab,query,book.id]);
  return <div className="panelScroll">
    <h3 className="cut">{book.title}</h3><small>{book.author||'佚名'}</small>
    <div className="tocMeta">{book.outline?.length?'共 '+book.outline.length+' 章':'共 '+book.count+' 页'}<button onClick={()=>reverse(!desc)}><I i="ArrowUpDown" n={16}/>{desc?'正序':'倒序'}</button></div>
    <Choice label="目录或书签" value={tab} options={[['toc','目录'],['flags','书签 · '+markers.length],['notes','笔记']]} onChange={v=>{choose(v);set('')}}/>
    <div className="tocMeta"><button onClick={()=>{choose('custom');set('')}}>自定义大纲</button>{['board','pdf'].includes(book.kind)&&<button onClick={()=>choose('thumb')}>缩略图</button>}</div>
    {tab==='custom'&&<form onSubmit={e=>{
      e.preventDefault();const next={...titles};
      if(draft.trim())next[pane.p]=draft.trim();else delete next[pane.p];
      annotate(book.id,m=>({...m,titles:next}));
    }}><input className="tocSearch" maxLength={120} aria-label="大纲标题" placeholder="当前页标题，清空可移除" value={draft} onInput={e=>edit(e.target.value)}/><button className="btn pale">保存第 {pane.p+1} 页标题</button></form>}
    {tab==='thumb'?<Thumbnails {...{book,pane,go}}/>:tab==='notes'?<Notes/>:<>
    {list.length>10&&<input className="tocSearch" type="search" placeholder="搜索章节或页码" value={query} onInput={e=>set(e.target.value)}/>}
    {offset>0&&<button className="btn pale" onClick={()=>{const delta=Math.min(120,offset);startAt(offset-delta);more(n+delta)}}>显示前面的章节</button>}
    <div className="outlineList" ref={current}>{(desc?items.reverse():items).slice(offset,offset+n).map((a,i)=>
      <button key={i} style={{paddingLeft:(12+Math.min(3,(a.level||1)-1)*10)+'px'}} className={(tab==='flags'?a.p===pane.p:head===a)?'chosen':''}
        onClick={()=>{turn(active,a.p);if(innerWidth<940)setPanel('')}}><span>{a.t}</span><small>{a.p+1}</small></button>)}
    </div>
    {!items.length&&<Empty icon="Bookmark" title={tab==='flags'?'暂无书签':'没有匹配章节'}/>}
    {items.length>offset+n&&<button className="btn pale" onClick={()=>more(n+160)}>显示更多</button>}</>}
  </div>
}
function FindInPage(){
  const {book,active,turn,setPanel}=useApp();
  const [q,change]=useState(''),[hits,set]=useState([]),[searching,wait]=useState(false);
  useEffect(()=>{
    let live=true;wait(true);
    const t=setTimeout(async()=>{
      try{
        const result=q.trim()?await compute('search',{list:lineup([book]),query:q,exact:true,limit:250}):[];
        if(live)set(result);
      }finally{if(live)wait(false)}
    },180);
    return ()=>{clearTimeout(t);live=false};
  },[q,book.id]);
  return <div className="panelScroll">
    <div className="searchInput"><I i="Search"/><input autofocus aria-label="书内查找" type="search" placeholder="输入原文或词语" value={q} onInput={e=>change(e.target.value)}/></div>
    {q.trim()&&<small>{searching?'查找中…':hits.length+(hits.length===250?'+':'')+' 页包含此内容'}</small>}
    <Hits hits={hits} inline go={(b,h)=>{turn(active,h.p,h.hit);if(innerWidth<940)setPanel('')}}/>
  </div>
}
function ReaderLook(){
  const {prefs,preference,book,setPanel}=useApp();
  return <div className="panelScroll stack">
    {canFlow(book)&&<div className="field"><b>翻页方式</b><FlipChoice/>{prefs.flip==='curl'&&<label><input type="checkbox" checked={prefs.spread!==false} onChange={e=>preference({spread:e.target.checked})}/> 横屏双页</label>}<small>轻点正文中央进入专注阅读，轻点两侧翻页。上下模式可连续跨章。</small></div>}
    <div className="field"><b>阅读纸色</b>
      <Choice label="纸色" value={prefs.paper} onChange={paper=>preference({paper})} options={[['auto','主题'],['warm','暖白'],['leaf','青绿'],['night','夜读']]}/>
    </div>
    <div className="field"><b>正文字体</b>
      <Choice label="正文字体" value={prefs.face} onChange={face=>preference({face})} options={[['serif','宋体'],['sans','黑体'],['kai','楷体']]}/>
    </div>
    {[['font','字号',14,38,1,' px'],['line','行距',1.3,2.5,.05,' 倍'],['measure','行宽',480,1050,10,' px']].map(([k,n,min,max,step,u])=>
      <label className="field"><b>{n}　{prefs[k]}{u}</b><input type="range" min={min} max={max} step={step} value={prefs[k]} onInput={e=>preference({[k]:+e.target.value})}/></label>)}
    {canFlow(book)&&<>
      <label className="field"><b>阅读亮度　{prefs.systemLight?'跟随系统':prefs.brightness+'%'}</b>
        <input type="range" aria-label="亮度" min="30" max="100" value={prefs.systemLight?100:prefs.brightness} onInput={e=>preference({brightness:+e.target.value,systemLight:false})}/>
      </label>
      <label><input type="checkbox" checked={prefs.systemLight} onChange={e=>preference({systemLight:e.target.checked})}/> 跟随系统亮度</label>
      <label className="field"><b>自动阅读速度　{prefs.speed} px/s</b><input type="range" min="10" max="100" value={prefs.speed} onInput={e=>preference({speed:+e.target.value})}/></label>
    </>}
    <div className="field"><b>听读语音</b>
      <VoiceSettings/>
    </div>
    <div className="field"><b>边栏位置</b><Choice label="边栏位置" value={prefs.side||'right'} onChange={side=>preference({side})} options={[['left','左侧'],['right','右侧']]}/></div>
    <div className="printSample" style={{fontFamily:'var(--'+prefs.face+')',fontSize:prefs.font+'px',lineHeight:prefs.line}}>纸上的风景，留给下一次相遇。</div>
    <p className="minor">文字排版作用于电子书正文。PDF 和幻灯片可使用底部缩放按钮。</p>
    <button className="btn pale" onClick={()=>preference({font:19,face:'serif',line:1.92,measure:730,paper:'auto',systemLight:true,flip:'scroll',speed:25})}>恢复阅读默认值</button>
  </div>
}
function Notes(){
  const {book,notes,pane,active,annotate,turn,dialogFor,setPanel,saveState,noteFor,say}=useApp();
  const [draft,input]=useState(''),[filter,set]=useState('all');
  const entries=notes[book.id].entries.filter(e=>filter==='all'||e.p===pane.p);
  return <div className="panelScroll stack">
    <div className="field"><textarea value={draft} onInput={e=>input(e.target.value)} aria-label="新笔记内容" rows="3" placeholder={'在'+pageLabel(book,pane.p)+'写下想法…'}/>
      <div className="inline"><small>{saveState||'关联当前页'}</small><div className="flow"/>
        <button className="btn pale" disabled={!draft.trim()} onClick={()=>{noteFor(book,pane.p,'',draft.trim());input('')}}>保存笔记</button></div>
    </div>
    <button className="barLink" onClick={()=>dialogFor('export',{b:book})}><I i="FileDown"/>导出或恢复笔记 <span className="flow"/><I i="ChevronRight" n={16}/></button>
    <Choice label="笔记筛选" value={filter} onChange={set} options={[['all','全部 · '+notes[book.id].entries.length],['page','当前页']]}/>
    {entries.length?entries.map(e=><Note key={e.id} entry={e}/>):<Empty icon="PenLine" title="还没有摘录"><p>选中文字后点「摘录」，或在上方写笔记。</p></Empty>}
  </div>
}
function Note({entry:e}){
  const {book,active,annotate,turn,dialogFor,setPanel}=useApp();
  const [editing,edit]=useState(false);
  function patch(change){annotate(book.id,n=>({...n,entries:n.entries.map(a=>a.id===e.id?{...a,...change}:a)}))}
  return <div className="entry">
    <div className="inline">
      <button className="textBtn" onClick={()=>{turn(active,e.p,e.quote?.slice(0,40));if(innerWidth<940)setPanel('')}}>{pageLabel(book,e.p)} <I i="ArrowUpRight" n={14}/></button>
      <small>{dateLabel(e.at)}</small><div className="flow"/>
      <Icon i={editing?'Check':'Pencil'} label={editing?'完成编辑':'编辑笔记'} n={16} onClick={()=>edit(!editing)}/>
      <Icon i="Trash2" label="删除笔记" n={16} onClick={()=>dialogFor('removeNote',{e,b:book})}/>
    </div>
    {e.quote&&<blockquote className={e.hue}>{clip(e.quote,440)}</blockquote>}
    {editing?<><textarea rows="4" aria-label="编辑已有笔记" value={e.body} onInput={ev=>patch({body:ev.target.value})}/>
      <div className="swatches">{['gold','sky','sage','rose'].map((h,i)=><button className={h} title={['金色','蓝色','绿色','粉色'][i]} aria-pressed={e.hue===h} onClick={()=>patch({hue:h})}/>)}</div></>:<p className="noteText">{e.body}</p>}
  </div>
}
export function Panel(){
  const {panel,setPanel,book}=useApp();
  return <aside className={'rightPanel '+panel}>
    <div className="panelHead">
      <I i={({ai:'Sparkles',notes:'NotebookPen',toc:'List',find:'Search',look:'Palette'})[panel]}/>
      <h2>{({ai:'AI 找书',notes:'读书笔记',toc:'目录与书签',find:'书内搜索',look:'阅读设置'})[panel]}</h2>
      <div className="flow"/><Icon i="X" label="关闭侧栏" onClick={()=>setPanel('')}/>
    </div>
    {panel==='ai'?<Chat/>:book&&<div className="panelInside" key={book.id}>{panel==='notes'?<Notes/>:panel==='toc'?<Outline/>:panel==='look'?<ReaderLook/>:<FindInPage/>}</div>}
  </aside>
}
