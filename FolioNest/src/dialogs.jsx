import './check-updates.js';
import {Scan} from './scan.jsx';
import {useState,useRef,useEffect} from 'preact/hooks';
import {I,Icon,Logo,Modal,Empty,Choice,useApp,useLive,sizeLabel} from './view.jsx';
import {nameCheck,android,host,windows,native,external} from './host.js';
import {allowed,INITIAL,SAMPLE,restoreDevice,exportCopy} from './library.js';
import {compute,lineup} from './tasks.js';
import {crumb,pageLabel,titleAt} from './core.js';
import {BookCover} from './art.jsx';
import {configure,sessionConfig,forgetKey,eraseChat,eraseAll} from './assistant.js';
import release from '../release.json' with {type:'json'};
export const templates=[['blank','空白'],['dots','点阵'],['lines','横线'],['grid','方格'],['cornell','康奈尔']];
function Entry({label,value,change,hint,focus,placeholder='',max=148}){
  return <label className="field"><b>{label}</b><input data-focus={focus||undefined} type="text" value={value} onInput={e=>change(e.target.value)} autocomplete="off" maxLength={max} placeholder={placeholder}/>{hint&&<small>{hint}</small>}</label>
}
function ChooseFolder({value,onChange,allowRoot=false,caption='存放位置'}){
  const {folders,rootPath}=useApp();
  return <label className="field"><b>{caption}</b><select value={value} onChange={e=>onChange(e.target.value)}>
    {allowRoot&&<option value="">新建独立图书馆</option>}{folders.map(s=><option key={s} value={s}>{s.split('/').join(' › ')}</option>)}
  </select><small className="break">{rootPath}{value?' › '+value.split('/').join(' › '):''}</small></label>
}
function FormDialog({title,submit,confirm,children,wide,cancel}){
  const {setDialog}=useApp();const [error,fail]=useState(''),[submitting,set]=useState(false);
  async function save(e){
    e.preventDefault();if(submitting)return;
    fail('');set(true);
    try{await submit()}catch(e){fail(e.message)}
    finally{set(false)}
  }
  return <Modal title={title} wide={wide} close={cancel} actions={<><button className="btn" onClick={cancel||(()=>setDialog(null))}>取消</button><button className="btn main" disabled={submitting} onClick={save}>{submitting?'请稍候…':confirm}</button></>}>
    <form onSubmit={save} className="stack">{children}{error&&<p role="alert" className="warn">{error}</p>}<button type="submit" hidden/></form>
  </Modal>
}
function defaultFolder(where){
  return where.folder&&where.folder!==SAMPLE?where.folder:INITIAL;
}
function Folder(){
  const {dialog,directory}=useApp();
  const [parent,choose]=useState(dialog.parent||''),[name,input]=useState('');
  return <FormDialog title={parent?'新建文件夹':'新建图书馆'} confirm="创建并打开" submit={()=>directory(name,parent)}>
    <Entry focus label={parent?'文件夹名':'图书馆名称'} value={name} change={input} max={70} placeholder={parent?'例如，现代文学':'例如，大学课程'}/>
    <ChooseFolder allowRoot value={parent} onChange={choose} caption="上级目录"/>
  </FormDialog>
}
export function Papers({value,set}){
  return <div className="paperTypes" role="group" aria-label="白板纸张">
    {templates.map(([key,label])=><button type="button" aria-pressed={value===key} onClick={()=>set(key)}><span className={'sheet '+key}/>{label}</button>)}
  </div>
}
function Board(){
  const {where,board}=useApp();
  const [folder,choose]=useState(defaultFolder(where)),[style,set]=useState('dots'),[title,input]=useState('');
  return <FormDialog title="新建白板" submit={()=>board(title.trim()||'随手记',folder,style)} confirm="开始书写">
    <Entry label="白板名称" value={title} change={input} placeholder="随手记" focus max={70}/>
    <ChooseFolder value={folder} onChange={choose}/>
    <div className="field"><b>选择纸张</b><Papers value={style} set={set}/></div>
  </FormDialog>
}
function ImportBooks(){
  const {where,addFiles,prefs,preference,dialog,run}=useApp();
  const [folder,choose]=useState(defaultFolder(where)),[wait,waiting]=useState(false);
  const pick=useRef();
  const submit=async()=>{
    if(dialog.files)return addFiles(dialog.files,folder,false);
    if(!native)return pick.current.click();
    waiting(true);
    await run(async()=>{
      const data=await host('pick');if(data.files?.length)await addFiles(data.files,folder,prefs.move);
    });waiting(false);
  };
  return <Modal title="导入书籍和课件" actions={<button disabled={wait} className="btn main" onClick={submit}><I i="FolderOpen"/>{dialog.files?'开始导入':'选择文件'}</button>}>
    <div className="stack">
      <div className="drop"><I i="BookCopy" n={34}/><strong>{dialog.files?'已选 '+dialog.files.length+' 个文件':'可以一次选择多本书'}</strong>
        <p>TXT、Markdown、PDF、EPUB<br/>Word 文档和 PowerPoint 课件</p>
      </div>
      <ChooseFolder value={folder} onChange={choose}/>
      {native?<div className="field">
        <Choice label="导入方式" value={prefs.move} onChange={move=>preference({move})} options={[[true,'移动原件'],[false,'保留原件']]}/>
        <small>{prefs.move?'先校验副本、读取内容并保存书库记录。全部成功后才移除原件。只读来源会自动保留原件。':'仅复制书籍到指定目录，保留来源文件。'}</small>
      </div>:<p className="minor">网页版会将副本存入本机浏览器，保留原件。清理网站数据会移除书库和笔记，请先导出重要内容。安装版可以将文件移动至设备文件夹。</p>}
      <input hidden type="file" multiple accept={allowed} ref={pick} onChange={e=>{const files=[...e.target.files];e.target.value='';if(files.length)addFiles(files,folder,false)}}/>
    </div>
  </Modal>
}
function Options({b}){
  const {open,dialogFor,edit,notes,organize,run,sidebar,forget}=useApp();
  const [folder,choose]=useState(b.folder),[title,update]=useState(b.title),[author,wrote]=useState(b.author||'');
  const [tags,tag]=useState((b.tags||[]).join('、')),[fav,star]=useState(!!b.fav),[remove,confirm]=useState(false);
  const sample=b.origin==='sample';
  return <FormDialog title="书籍详情" submit={async()=>{
    if(remove)return forget(b);
    if(!title.trim())throw Error('标题不能为空。');
    return organize(b,{title:title.trim(),author:author.trim(),tags:tags.split(/[,，、]/).map(s=>s.trim()).filter(Boolean),folder,fav});
  }} confirm={remove?'确定移除':'保存更改'}>
    {remove?<p>移除《{b.title}》在本机书架上的记录、索引与缓存。{b.origin==='device'?'目录中的书籍和已保存的笔记副本会保留。':'浏览器里的书籍和笔记也会移除，请先另存重要笔记。'}</p>:<>
      <div className="bookInfo">{b.kind!=='board'&&<BookCover book={b}/>}<div>
        <strong className="break">{b.name}</strong>
        <p className="minor">{b.kind.toUpperCase()} · {b.count} 页 {sizeLabel(b.bytes)}</p>
        <p className="minor break">{b.folder}</p>
        <button className="textBtn" type="button" onClick={()=>open(b)}>打开 <I i="ArrowUpRight" n={15}/></button>
      </div>
      <Icon i="Star" active={fav} label={fav?'取消收藏':'收藏'} onClick={()=>star(!fav)}/></div>
      {b.hint&&<small>{b.hint}</small>}
      <Entry label="显示标题" value={title} change={update}/>
      <Entry label="作者" value={author} change={wrote}/>
      <Entry label="标签" value={tags} change={tag} placeholder="多个标签用逗号分隔"/>
      {!sample&&<ChooseFolder caption="移至目录" value={folder} onChange={choose}/>}
      <div className="inline">
        {b.kind!=='board'&&<button className="textBtn" type="button" onClick={()=>run(()=>exportCopy(b))}><I i="Download" n={16}/>另存原书</button>}
        <button className="textBtn" type="button" onClick={()=>dialogFor('export',{b})}><I i="NotebookPen" n={16}/>导出笔记</button>
        <button className="warn" type="button" onClick={()=>confirm(true)}>移出书架</button>
      </div>
    </>}
  </FormDialog>
}
function Excerpt({hit,text}){
  const i=hit?text.toLowerCase().indexOf(hit.toLowerCase()):-1;
  if(i<0)return text;
  return <>{text.slice(0,i)}<mark>{text.slice(i,i+hit.length)}</mark>{text.slice(i+hit.length)}</>;
}
export function Hits({hits,inline=false,go,numbered=false}){
  const {books,home,open,setPanel}=useApp();
  return <div className="hits">{hits.map((h,rank)=>{
    const b=books.find(b=>b.id===h.id);
    if(!b||h.p<0||h.p>=b.count)return null;
    const path=b.folder.split('/');
    const locate=()=>home({kind:'folder',folder:b.folder,focus:{id:b.id,p:h.p,hit:h.hit}});
    const chapter=titleAt(b,h.p);
    return <article key={h.id+'-'+h.p} className="hit">
      <div className="hitName">{numbered&&<b className="evidence">{rank+1}</b>}<I i={b.kind==='board'?'PenLine':'BookOpen'} n={17}/><strong>{b.title}</strong></div>
      {!inline&&<div className="crumbs">{path.map((name,i)=><><button type="button" onClick={i===path.length-1?locate:()=>home({kind:'folder',folder:path.slice(0,i+1).join('/')})}>{name}</button><I i="ChevronRight" n={12}/></>)}<button type="button" className="locate" title="在书架上定位" aria-label={'定位 '+b.name} onClick={locate}>{b.name}</button></div>}
      <p>{h.source==='note'?<b>读书笔记 · </b>:h.source==='ink'?<b>手写页文字 · </b>:null}<Excerpt text={h.snippet} hit={h.hit}/></p>
      <div className="hitAction"><small className="cut">{chapter}</small><button className="btn pale" onClick={()=>{if(go)return go(b,h);open(b,h.p,h.hit);if(h.source==='note')setPanel('notes')}}>打开{pageLabel(b,h.p)} <I i="ArrowRight" n={14}/></button></div>
    </article>
  })}</div>
}
function Find({pair=false}){
  const {books,notes,open,dialogFor}=useApp();
  const [input,change]=useState(''),[results,set]=useState(null),[error,fail]=useState('');
  useEffect(()=>{
    if(!input.trim()){set(null);return}
    let alive=true;
    const id=setTimeout(async()=>{
      try{
        const hits=await compute('search',{list:lineup(books,notes),query:input,limit:42});
        if(alive)set(hits);
      }catch(e){if(alive)fail(e.message)}
    },160);
    return ()=>{alive=false;clearTimeout(id)};
  },[input]);
  return <Modal title={pair?'双开 · 选择另一个窗格':'搜索书库'} wide>
    <div className="stack">
      <div className="searchInput"><I i="Search"/><input type="search" data-focus value={input} onInput={e=>change(e.target.value)} placeholder="书名、作者、路径、笔记或正文…" aria-label="搜索内容" maxLength={320}/></div>
      {pair&&<button className="btn pale" onClick={()=>dialogFor('board')}><I i="PenLine"/>在另一侧新建白板</button>}
      {error&&<p className="warn">{error}</p>}
      {results?results.length?<Hits hits={results}/>:<Empty icon="Search" title="没有匹配的内容"><p>试试作者姓氏或较短的关键词。</p></Empty>:
      <div className="pairList">
        {[...books].sort((a,b)=>b.last-a.last||b.added-a.added).slice(0,120).map(b=><button onClick={()=>open(b)}>
          {b.kind==='board'?<I i="PencilRuler" n={25}/>:<BookCover book={b}/>}
          <span className="cut"><b>{b.title}</b><small>{b.folder}</small></span><I i="ChevronRight" n={15}/>
        </button>)}
      </div>}
    </div>
  </Modal>
}
function Settings(){
  const {prefs,preference,rootPath,setRootPath,go,setBusy,dialogFor,setDialog,refresh,say,knownMode}=useApp();
  const [license,setLicense]=useState('');
  if(license)return <Modal title="开源许可" close={()=>setLicense('')} wide><pre className="termsPage">{license}</pre></Modal>;
  const restore=()=>{setDialog(null);go(async()=>{
    const report=await restoreDevice(setBusy);await refresh();
    if(report.length)dialogFor('report',{report});else say('没有可恢复的新记录。');
  })};
  return <Modal title="设置">
    <div className="stack">
      <div className="field"><b>主题</b><Choice label="主题" value={prefs.theme} options={[['system','跟随系统','Monitor'],['day','日间','Sun'],['night','夜间','Moon']]} onChange={theme=>preference({theme})}/></div>
      <label className="field"><b>界面字体大小　{prefs.size} px</b><input type="range" min="13" max="20" value={prefs.size} onInput={e=>preference({size:+e.target.value})}/></label>
      <label className="field"><b>默认窗口大小</b><select value={prefs.width} onChange={e=>preference({width:+e.target.value})}>
        {[[0,'自动适应屏幕'],[900,'紧凑 · 900 × 680'],[1160,'标准 · 1160 × 780'],[1440,'宽屏 · 1440 × 900']].map(([v,label])=><option value={v}>{label}</option>)}
      </select><small>{windows?'下次启动时按屏幕可用空间打开。':'控制工作区的最大宽度，手机和分屏下自动适配。'}</small></label>
      <div className="field"><b>书库存放位置</b><small className="break">{rootPath}</small>
        {native&&<div className="inline">
          {android&&<button className="btn pale" onClick={async()=>{
            try{const status=await host('authorize');setRootPath(status.root||rootPath)}catch(e){say(e.message,true)}
          }}>授权图书目录</button>}
          <button className="btn pale" onClick={restore}>从目录恢复</button>
        </div>}
      </div>
      <button className="barLink" onClick={()=>dialogFor('api',{back:true})}><I i="Sparkles"/>AI 辅助设置 <span className="flow"/><I i="ChevronRight"/></button>
      <div className="release">
        <Logo/><p className="versionLine"><span>{knownMode()}</span>　<span>版本号 {release.version}</span>　<span>更新日期 {release.date}</span></p>
        <button className="textBtn" type="button" data-eth-update="FolioNest" data-installed={release.version}>检查更新</button>
        <button className="textBtn" onClick={()=>external(release.home)}>作者 Etherealnymph <I i="ArrowUpRight" n={15}/></button>
        <button className="textBtn" onClick={async()=>{try{
          const r=await fetch('./public/licenses.txt');if(!r.ok)throw Error();setLicense(await r.text());
        }catch{say('暂时无法打开许可文件，请检查安装包或网络。',true)}}}>开源许可</button>
      </div>
    </div>
  </Modal>
}
function API(){
  const {dialog,dialogFor,setDialog}=useApp();
  const [current,set]=useState(sessionConfig),[visible,show]=useState(false);
  const close=()=>dialog.back?dialogFor('settings'):setDialog(null);
  return <FormDialog title="AI 辅助设置" confirm="连接本次会话" cancel={close} submit={()=>{if(!current.key)throw Error('请填入 API Key。');configure(current);close()}}>
    <p className="minor">本地检索无需密钥。连接后，找书和跨书对读会发送问题、本次连接的近期提问，以及最多 12 条候选的书名、作者、章节和短摘录。问本页时发送所选文字或本页内容，最多 6000 字符。自动检索笔记只在本机进行。不会把匹配的笔记正文和目录路径发给接口。</p>
    <Entry label="兼容 Chat Completions 的 HTTPS 地址" value={current.endpoint} change={endpoint=>set({...current,endpoint})} max={520}/>
    <Entry label="模型名称" value={current.model} change={model=>set({...current,model})} placeholder="填写服务商提供的模型 ID"/>
    <div className="field"><b>API Key</b><div className="inputIcon">
      <input data-focus type={visible?'text':'password'} value={current.key} onInput={e=>set({...current,key:e.target.value})} aria-label="API Key" autocomplete="off" spellcheck="false"/>
      <Icon i={visible?'EyeOff':'Eye'} label={visible?'隐藏密钥':'显示密钥'} onClick={()=>show(!visible)}/>
    </div></div>
    <small>密钥和对话只保留在当前会话，退出后清除。删除对话会移除本机的消息和草稿，服务商的记录需向服务商管理。主动保存的读书笔记独立保留。</small>
    <button type="button" className="textBtn" onClick={()=>{forgetKey();close()}}>清除密钥并返回本地模式</button>
  </FormDialog>
}
function ConfirmDelete(){
  const {dialog:{id},setDialog,setPinQuote}=useApp();
  return <FormDialog title={id?'删除对话':'清空所有对话'} confirm="彻底删除" submit={()=>{id?eraseChat(id):eraseAll();setPinQuote('');setDialog(null)}}>
    <p>将停止相关请求并彻底清除本机对应的对话、摘录上下文和未发送草稿。此操作无法撤销。</p>
  </FormDialog>
}
function Report(){
  const {dialog:{report}}=useApp();
  return <Modal title={'已收录 '+report.filter(r=>r.ok).length+' / '+report.length+' 项'}>
    <div className="stack">{report.map(item=><div className="field"><strong className="break">{item.name}</strong><small className={item.ok?'':'warn'}>{item.message||item.error||'已恢复'}</small></div>)}</div>
  </Modal>
}
export function Dialogs(){
  const {dialog}=useApp();
  switch(dialog.type){
    case 'settings':return <Settings/>;
    case 'folder':return <Folder/>;
    case 'board':return <Board/>;
    case 'import':return <ImportBooks/>;
    case 'book':return <Options b={dialog.b}/>;
    case 'find':return <Find/>;
    case 'pair':return <Find pair/>;
    case 'report':return <Report/>;
    case 'api':return <API/>;
    case 'erase':return <ConfirmDelete/>;
    case 'scan':return <Scan/>;
    case 'more':return <More/>;
    case 'timer':return <TimerDialog/>;
    case 'note':return <Mark/>;
    case 'export':return <ExportPanel/>;
    case 'label':case 'paper':case 'clear':case 'removeNote':return <MarkTools/>;
    default:return null;
  }
}

export function speakPage(b,pane,run,say){
  return run(async()=>{
    const {get}=await import('./db.js');
    const text=await get('text',[b.id,pane.p]);
    if(!text)return say('本页没有可朗读的文字。');
    const {rate=1,pitch=1,system=false}=JSON.parse(localStorage.folioLook||'{}');
    if(android){const result=await host('speech',{text,rate,pitch,system});return say(result.message)}
    const service=window.speechSynthesis;if(!service)throw Error('当前设备没有可用的朗读引擎。');
    if(service.speaking){service.cancel();say('朗读已停止');return}
    const parts=text.match(/[^。！？!?\n]{1,140}[。！？!?]?/gu)||[];
    let i=0;
    function next(){
    if(i>=parts.length)return;
    const speech=new SpeechSynthesisUtterance(parts[i++]);
    speech.rate=rate;speech.pitch=pitch;speech.onend=next;
    speech.lang=/[\u3400-\u9fff]/.test(text)?'zh-CN':'en-US';
    const local=service.getVoices().find(v=>v.localService&&v.lang.startsWith(speech.lang.slice(0,2)));
    if(local)speech.voice=local;
    speech.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled')say('请在系统中安装对应语言的语音。')};
    service.speak(speech);
    }
    next();
  });
}
function TimerDialog(){
  const {dialog,setDialog}=useApp(),[mins,set]=useState(25);
  return <FormDialog title="计时器" confirm="开始计时" submit={()=>{
    if(mins<1||mins>180||!Number.isInteger(mins))throw Error('请输入 1 到 180 之间的整数。');
    dialog.timer(mins);setDialog(null);
  }}><label className="field">专注时长（分钟）<input type="number" min="1" max="180" value={mins} onInput={e=>set(+e.target.value)}/></label></FormDialog>;
}
function More(){
  const {dialog,book:b,pane,panes,sidebar,dialogFor,setDialog,findPair,setQuiet,run,say,open,notes,prefs,preference}=useApp();
  function cmd(label,i,fn){
    return <button onClick={()=>{setDialog(null);fn()}}><I i={i} n={21}/>{label}</button>;
  }
  const read=()=>speakPage(b,pane,run,say);
  return <Modal title="阅读工具">
    <div className="toolTiles">
      {cmd(dialog.marked?'取消书签':'添加书签','Bookmark',dialog.flag)}
      {cmd('书内搜索','Search',()=>sidebar('find'))}
      {cmd('阅读设置','Palette',()=>sidebar('look'))}
      {cmd(panes.length>1?'结束双开':'双开','Columns2',findPair)}
      {b.kind==='board'&&<>
        {cmd('更改模板','Notebook',()=>dialogFor('paper',{b,p:pane.p,sheet:notes[b.id].styles[pane.p]||notes[b.id].styles[0]||'dots'}))}
        {cmd('拍照插入','Camera',()=>dialog.plane('camera'))}
        {cmd('插入图片','ImagePlus',()=>dialog.plane('picture'))}
        {cmd('白板截图','ScanSearch',()=>dialog.plane('capture'))}
        {panes.length===1&&cmd('当前笔记双开','BookCopy',()=>open(b,pane.p,'',true))}
        {cmd('侧栏移至'+(prefs.side==='left'?'右侧':'左侧'),'PanelLeft',()=>preference({side:prefs.side==='left'?'right':'left'}))}
      </>}
      {cmd('最小化工具栏','Minimize',dialog.minimize)}
      {cmd('计时器','Timer',()=>dialogFor('timer',{timer:dialog.timer}))}
      {cmd('专注阅读','Maximize',()=>{sidebar('');setQuiet(true)})}
      {b.kind!=='board'&&cmd(dialog.writing?'结束手写':'手写批注','PenTool',dialog.draw)}
      {b.kind!=='board'&&cmd('朗读 / 停止','Volume2',read)}
      {b.kind==='pdf'&&cmd('扫描页识别','ScanSearch',()=>dialogFor('scan',{b,p:pane.p}))}
      {cmd('导出笔记','FileDown',()=>dialogFor('export',{b}))}
      {cmd('书籍详情','Info',()=>dialogFor('book',{b}))}
      {cmd('在书库找书','Library',()=>dialogFor('find'))}
      {cmd('应用设置','Settings',()=>dialogFor('settings'))}
    </div>
  </Modal>
}
function Mark(){
  const {dialog:{b,p,text},setDialog,noteFor,say}=useApp();
  const [body,set]=useState(''),[hue,tint]=useState('gold');
  return <FormDialog title="摘录与笔记" confirm="保存摘录" submit={()=>{noteFor(b,p,text,body,hue);setDialog(null);say('摘录已保存')}}>
    <blockquote className={hue}>{text.slice(0,480)}</blockquote>
    <textarea data-focus rows="5" aria-label="添加摘录想法" placeholder="写下你的想法…" value={body} onInput={e=>set(e.target.value)}/>
    <div className="swatches">{['gold','sky','sage','rose'].map((h,i)=><button type="button" className={h} title={['金色','蓝色','绿色','粉色'][i]} aria-pressed={hue===h} onClick={()=>tint(h)}/>)}</div>
  </FormDialog>
}
function MarkTools(){
  const {dialog:d,setDialog,annotate}=useApp();
  const [text,set]=useState(''),[style,change]=useState(d.sheet);
  function accept(){
    if(d.type==='label'){
      if(!text.trim())throw Error('请输入文字。');
      d.apply(text.trim());
    }
    if(d.type==='removeNote')annotate(d.b.id,n=>({...n,entries:n.entries.filter(e=>e.id!==d.e.id)}));
    if(d.type==='clear')d.apply();
    if(d.type==='paper')annotate(d.b.id,n=>({...n,styles:{...n.styles,[d.p]:style}}));
    setDialog(null);
  }
  return <FormDialog title={({label:'添加文字',removeNote:'删除笔记',clear:'清空本页笔迹',paper:'纸张样式'})[d.type]}
    confirm={({label:'插入',removeNote:'删除',clear:'清空',paper:'应用到本页'})[d.type]} submit={accept}>
    {d.type==='label'?<><div className="presets">{['⭐','💡','📌','✅','❓','⚠️'].map(t=><button type="button" onClick={()=>set(text+t)}>{t}</button>)}</div><textarea data-focus rows="4" aria-label="文字内容" value={text} maxLength={1800} onInput={e=>set(e.target.value)}/></>:
      d.type==='paper'?<Papers value={style} set={change}/>:
        <p>{d.type==='clear'?'清空当前页的所有笔迹和文字标记？':'删除这条笔记及其对应的划线？'}</p>}
  </FormDialog>
}
function ExportPanel(){
  const {dialog:{b},pane,notes,setDialog,go,flush,run,annotate,say,setBusy}=useApp();
  const pick=useRef(),n=notes[b.id],p=pane?.id===b.id?pane.p:b.page;
  function send(kind){
    setDialog(null);
    go(async()=>{
      const {exportNotes}=await import('./export.js');
      setBusy('正在导出…');
      const done=await exportNotes(kind,b,n,p,setBusy);if(done)say('已导出笔记副本。');
    });
  }
  async function restore(raw){
    const {mergeBackup}=await import('./export.js');
    const result=mergeBackup(raw,b,n);
    if(b.kind==='pdf'&&Object.keys(result.notes.ocr||{}).length)
      await compute('supplement',{id:b.id,edits:result.notes.ocr});
    annotate(b.id,()=>result.notes,{count:result.count});
    await flush();setDialog(null);say('已合并笔记，已有条目保留。');
  }
  const items=[['md','Markdown','摘录、书签、手打笔记'],['txt','TXT','纯文本笔记'],['pdf','PDF','手写页和文字笔记'],
    ['json','FolioNest 副本','保留笔迹与样式，可再次编辑'],['png','PNG','当前页的手写图层']];
  if(b.kind==='pdf')items.unshift(['copy','带批注的 PDF','在 PDF 副本上叠加手写，文字笔记附在末尾']);
  const [error,fail]=useState('');
  const safely=async fn=>{try{await fn()}catch(e){fail(e.message)}};
  return <Modal title="导出与恢复笔记">
    <div className="exportList">{items.map(([kind,label,hint])=><button onClick={()=>send(kind)}>
      <I i="FileDown"/><span><b>{label}</b><small>{hint}</small></span><I i="ChevronRight" n={16}/>
    </button>)}</div>
    <button className="barLink" onClick={()=>safely(async()=>{
      if(!native)return pick.current.click();
      const data=await host('pickNotes');if(data.record)await restore(data.record);
    })}><I i="Upload"/>合并已有的 .folio.json 笔记副本</button>
    <input hidden type="file" accept=".json" ref={pick} onChange={e=>{const file=e.target.files[0];if(file)safely(async()=>restore(await file.text()));e.target.value=''}}/>
    {error&&<p className="warn">{error}</p>}
  </Modal>
}
