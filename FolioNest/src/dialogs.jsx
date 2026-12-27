import {mediaCount,addMedia} from './media-store.js';
import {basePaper,paperInfo} from './stationery.js';
import {VoiceSettings,speakPage} from './listen.jsx';
import './check-updates.js';
import {Scan} from './scan.jsx';
import {useState,useRef,useEffect,useLayoutEffect} from 'preact/hooks';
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
function Recipe({style,set,recipe,change,cover}){
  const color=(key,title,colors)=><div className="field"><b>{title}</b>
    <div className="paperColors">
      <button type="button" onClick={()=>change({...recipe,[key]:'auto'})} aria-pressed={recipe[key]==='auto'}>自动</button>
      {colors.map(v=><button type="button" key={v} style={{background:v}} title={title+' '+v} aria-pressed={recipe[key]===v} onClick={()=>change({...recipe,[key]:v})}/>)}
      <input aria-label={'自定'+title} type="color" value={recipe[key]==='auto'?colors[0]:recipe[key]} onInput={e=>change({...recipe,[key]:e.target.value})}/>
    </div>
  </div>;
  return <>
    <div className="field"><b>页面尺寸</b>
      <Choice label="页面尺寸" value={recipe.format} onChange={format=>change({...recipe,format})}
        options={[['infinite','无边界'],['a4','A4 纵向'],['landscape','A4 横向'],['square','正方形']]}/>
      {recipe.format!=='infinite'&&<small>灰色区域标记页外空间。可继续在页外书写，导出时会保留边注。</small>}
    </div>
    <div className="field"><b>纸张模板</b><Papers value={style} set={set}/></div>
    {cover&&color('cover','封面颜色',['#326d68','#3b527a','#915243','#a77b3c','#745985'])}
    {color('background','纸张颜色',['#fffefa','#fff4d6','#edfaef','#eef6fc','#202936'])}
    {style!=='blank'&&<>
      {color('rule','辅助线颜色',['#89aabc','#949796','#68a999','#ce8292','#b1a3ce'])}
      <label className="field"><b>线条间距　{recipe.pitch} px</b>
        <input type="range" min="12" max="60" value={recipe.pitch} onInput={e=>change({...recipe,pitch:+e.target.value})}/>
      </label>
    </>}
  </>;
}
function Board(){
  const {where,board,prefs,dialog}=useApp(),notebook=!!dialog.notebook;
  const [folder,choose]=useState(defaultFolder(where)),[style,set]=useState(notebook?'lines':prefs.defaultPaper||'dots'),[title,input]=useState('');
  const [recipe,change]=useState({...basePaper,format:notebook?'a4':'infinite',cover:notebook?'#326d68':'auto'});
  return <FormDialog title={notebook?'新建笔记本':'新建白板'} submit={()=>board(title.trim()||'随手记',folder,style,recipe)} confirm="开始书写">
    <Entry label={notebook?'笔记本名称':'白板名称'} value={title} change={input} placeholder="随手记" focus max={70}/>
    <ChooseFolder value={folder} onChange={choose}/>
    <Recipe {...{style,set,recipe,change}} cover/>
  </FormDialog>
}
function Quick(){
  const {where,dialogFor,board,run}=useApp();
  const parent=defaultFolder(where);
  return <Modal title="快速新建"><div className="toolTiles">
    <button onClick={()=>run(()=>board('速记 · '+new Date().toLocaleDateString('zh-CN').replaceAll('/','-'),parent,'lines',{...basePaper,format:'a4',cover:'#326d68'}))}><I i="PenLine"/>快速笔记</button>
    <button onClick={()=>dialogFor('board',{notebook:true})}><I i="NotebookPen"/>新建笔记本</button>
    <button onClick={()=>dialogFor('board')}><I i="PencilRuler"/>新建白板</button>
    <button onClick={()=>dialogFor('folder',{parent})}><I i="FolderPlus"/>新建文件夹</button>
    <button onClick={()=>dialogFor('import')}><I i="Upload"/>导入书籍</button>
    <button onClick={()=>dialogFor('folder')}><I i="Library"/>新建图书馆</button>
  </div></Modal>;
}
function Batch(){
  const {dialog:{items,action,done},batch,where}=useApp();
  const [value,set]=useState(action==='move'?defaultFolder(where):'');
  const name={star:'收藏',unstar:'取消收藏',tag:'添加标签',move:'移动到文件夹',remove:'从书架移除'}[action];
  return <FormDialog title={name+' · '+items.length+' 项'} confirm={name} submit={async()=>{
    if(action==='tag'&&!value.trim())throw Error('请输入标签。');
    await batch(items,action,value.trim());done();
  }}>
    <p className="minor">{items.slice(0,6).map(b=>'《'+b.title+'》').join('、')}{items.length>6?' 等':''}</p>
    {action==='move'&&<ChooseFolder value={value} onChange={set}/>}
    {action==='tag'&&<Entry label="添加标签" value={value} change={set} focus max={32}/>}
    {action==='remove'&&<p className="warn">将移除所选条目的本机记录、缓存和随附的本地媒体。安装版图书目录中的书籍和笔记副本会保留，浏览器本地副本将被删除。请先另存重要资料。</p>}
    {['remove','move'].includes(action)&&items.some(b=>b.origin==='sample')&&<small>随书示例会留在原来的位置。</small>}
  </FormDialog>;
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
    {remove?<p>移除《{b.title}》在本机书架上的记录、索引、缓存和随页音视频。需要保留录音时请先用「笔记与附件 ZIP」备份。{b.origin==='device'?'目录中的书籍和已保存的笔记副本会保留。':'浏览器里的书籍和笔记也会移除，请先另存重要笔记。'}</p>:<>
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
  const focus=useRef();
  useLayoutEffect(()=>{
    const area=document.querySelector('.layout'),prev=document.activeElement;
    area.inert=true;area.setAttribute('aria-hidden','true');
    focus.current?.focus({preventScroll:true});
    return ()=>{area.inert=false;area.removeAttribute('aria-hidden');prev?.focus({preventScroll:true})};
  },[]);
  const restore=()=>{setDialog(null);go(async()=>{
    const report=await restoreDevice(setBusy);await refresh();
    if(report.length)dialogFor('report',{report});else say('没有可恢复的新记录。');
  })};
  const group=(icon,title)=> <h2><span><I i={icon} n={19}/></span>{title}</h2>;
  return <main className="settingsPage" aria-label="设置">
    <header><div><button className="textBtn" ref={focus} onClick={()=>setDialog(null)}><I i="ArrowLeft" n={18}/>返回</button>
      <h1>设置</h1><button className="textBtn" onClick={()=>setDialog(null)}>完成</button></div></header>
    <div className="settingsStream">
      {group('Palette','显示与排版')}
      <section className="stack">
      <div className="field"><b>主题</b><Choice label="主题" value={prefs.theme} options={[['system','跟随系统','Monitor'],['day','日间','Sun'],['night','夜间','Moon']]} onChange={theme=>preference({theme})}/></div>
      <label className="field"><b>界面字体大小　{prefs.size} px</b><input type="range" min="13" max="20" value={prefs.size} onInput={e=>preference({size:+e.target.value})}/></label>
      <label className="field"><b>默认窗口大小</b><select value={prefs.width} onChange={e=>preference({width:+e.target.value})}>
        {[[0,'自动适应屏幕'],[900,'紧凑 · 900 × 680'],[1160,'标准 · 1160 × 780'],[1440,'宽屏 · 1440 × 900']].map(([v,label])=><option value={v}>{label}</option>)}
      </select><small>{windows?'下次启动时按屏幕可用空间打开。':'控制工作区的最大宽度，手机和分屏下自动适配。'}</small></label>
        <div className="field"><b>平板与电脑封面尺寸</b>
          <Choice label="书架封面尺寸" value={prefs.coverSize||'normal'} onChange={coverSize=>preference({coverSize})}
            options={[['small','紧凑'],['normal','标准'],['large','宽松']]}/></div>
        <div className="field"><b>首页继续阅读</b>
          <Choice label="首页横幅" value={prefs.banner!==false} onChange={banner=>preference({banner})}
            options={[[true,'显示横幅'],[false,'仅显示书架']]}/></div>
      </section>
      {group('BookOpen','阅读与手写')}
      <section className="stack">
        <div className="field"><b>默认翻页方式</b><Choice label="默认翻页方式" value={prefs.flip}
          options={[['curl','仿真'],['scroll','上下'],['cover','覆盖'],['plain','简约']]} onChange={flip=>preference({flip})}/></div>
        <label className="settingToggle">仿真翻页时横屏双页<input type="checkbox" role="switch" checked={prefs.spread!==false} onChange={e=>preference({spread:e.target.checked})}/></label>
        <label className="settingToggle">默认仅用手写笔书写<input type="checkbox" role="switch" checked={!!prefs.stylus} onChange={e=>preference({stylus:e.target.checked})}/></label>
        <div className="field"><b>默认纸张</b><Papers value={prefs.defaultPaper||'dots'} set={defaultPaper=>preference({defaultPaper})}/></div>
        <div className="field"><b>阅读侧栏</b><Choice label="默认侧栏位置" value={prefs.side||'right'} options={[['left','左侧'],['right','右侧']]} onChange={side=>preference({side})}/></div>
      </section>
      {group('Volume2','听读语音')}
      <section className="stack"><VoiceSettings/><small>Audio-CMN (CC BY-SA 4.0, 2015), Chen Wang, Hugo Pierre Lopez. 音节经裁剪和压缩，详见开源许可。</small></section>
      {group('HardDrive','书库与备份')}
      <section className="stack">
      <div className="field"><b>书库存放位置</b><small className="break">{rootPath}</small>
        {native&&<div className="inline">
          {android&&<button className="btn pale" onClick={async()=>{
            try{const status=await host('authorize');setRootPath(status.root||rootPath)}catch(e){say(e.message,true)}
          }}>授权图书目录</button>}
          <button className="btn pale" onClick={restore}>从目录恢复</button>
        </div>}
      </div>
       {native&&<div className="field"><b>导入方式</b><Choice label="默认导入方式" value={prefs.move} onChange={move=>preference({move})} options={[[false,'保留原件'],[true,'移动原件']]}/></div>}
       <small>书籍详情和笔记保存在本机。可从阅读工具导出可恢复的笔记副本。</small>
      </section>
      {group('Sparkles','AI 辅助设置')}
      <section className="stack"><API inline/></section>
      {group('Info','关于 FolioNest')}
      <section className="stack"><div className="release">
        <Logo/><p className="versionLine"><span>{knownMode()}</span>　<span>版本号 {release.version}</span>　<span>更新日期 {release.date}</span></p>
        <button className="textBtn" type="button" data-eth-update="FolioNest" data-installed={release.version}>检查更新</button>
        <button className="textBtn" onClick={()=>external(release.home)}>作者 Etherealnymph <I i="ArrowUpRight" n={15}/></button>
        <button className="textBtn" onClick={async()=>{try{
          if(license){setLicense('');return}
          const r=await fetch('./public/licenses.txt');if(!r.ok)throw Error();setLicense(await r.text());
        }catch{say('暂时无法打开许可文件，请检查安装包或网络。',true)}}}>{license?'收起许可':'开源许可'}</button>
      </div>{license&&<pre className="termsPage">{license}</pre>}</section>
    </div>
  </main>
}
function API({inline=false}){
  const {dialog,dialogFor,setDialog,say}=useApp();
  const [current,set]=useState(sessionConfig),[visible,show]=useState(false);
  const close=()=>inline?set(sessionConfig()):dialog.back?dialogFor('settings'):setDialog(null);
  const save=()=>{if(!current.key)throw Error('请填入 API Key。');configure(current);close()};
  const form=<>
    <p className="minor">本地检索无需密钥。连接后，找书和跨书对读会发送问题、本次连接的近期提问，以及最多 12 条候选的书名、作者、章节和短摘录。问本页时发送所选文字或本页内容，最多 6000 字符。自动检索笔记只在本机进行。不会把匹配的笔记正文和目录路径发给接口。</p>
    <Entry label="兼容 Chat Completions 的 HTTPS 地址" value={current.endpoint} change={endpoint=>set({...current,endpoint})} max={520}/>
    <Entry label="模型名称" value={current.model} change={model=>set({...current,model})} placeholder="填写服务商提供的模型 ID"/>
    <div className="field"><b>API Key</b><div className="inputIcon">
      <input data-focus={!inline||undefined} type={visible?'text':'password'} value={current.key} onInput={e=>set({...current,key:e.target.value})} aria-label="API Key" autocomplete="off" spellcheck="false"/>
      <Icon i={visible?'EyeOff':'Eye'} label={visible?'隐藏密钥':'显示密钥'} onClick={()=>show(!visible)}/>
    </div></div>
    <small>密钥和对话只保留在当前会话，退出后清除。删除对话会移除本机的消息和草稿，服务商的记录需向服务商管理。主动保存的读书笔记独立保留。</small>
    <button type="button" className="textBtn" onClick={()=>{forgetKey();close();say('已切换到本地模式')}}>清除密钥并返回本地模式</button>
  </>;
  return inline?<>{form}<button type="button" className="btn pale" onClick={()=>{try{save();say('本次会话已配置')}catch(e){say(e.message,true)}}}>连接本次会话</button></>:
    <FormDialog title="AI 辅助设置" confirm="连接本次会话" cancel={close} submit={save}>{form}</FormDialog>;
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
    case 'quick':return <Quick/>;
    case 'batch':return <Batch/>;
    case 'board':return <Board/>;
    case 'newPage':return <NewPage/>;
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

function NewPage(){
  const {dialog,setDialog,run,notes,pane,book}=useApp(),picker=useRef();
  const [file,setFile]=useState(null),[page,setPage]=useState(1);
  function add(kind){
    setDialog(null);
    run(async()=>{
      if(kind!=='source')return dialog.addPage(kind);
      if(!file)return;
      if(file.size>100*1024*1024)throw Error('文件大于 100 MB，请先分卷或压缩。');
      let photo;
      if(/\.pdf$/i.test(file.name))photo=await (await import('./pdf.js')).pagePhoto(file,page);
      else{
        const src=URL.createObjectURL(file);
        try{
          const image=new Image();image.src=src;await image.decode();
          const canvas=document.createElement('canvas'),s=Math.min(1,1600/Math.max(image.width,image.height));
          canvas.width=Math.max(1,Math.round(image.width*s));canvas.height=Math.max(1,Math.round(image.height*s));
          const g=canvas.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height);
          g.drawImage(image,0,0,canvas.width,canvas.height);
          photo={data:canvas.toDataURL('image/jpeg',.83),ratio:canvas.width/canvas.height};
        }finally{URL.revokeObjectURL(src)}
      }
      if(photo.data.length>2500000)throw Error('页面内容过大，请缩小图片。');
      const {pageSize}=await import('./stationery.js');
      const [w,h]=pageSize(notes[book.id].papers?.[pane.p])||[760,972.8];
      const width=Math.min(w,h*photo.ratio),height=width/photo.ratio;
      const pos=t=>[(w+t*width)/1520,(h+t*height)/1945.6,.5];
      return dialog.addPage('blank',{tool:'photo',layer:1,size:1,color:'auto',points:[pos(-1),pos(1)],photo:photo.data});
    });
  }
  return <Modal title="添加页面"><div className="stack">
    <div className="toolTiles">
      {[[ 'same','当前模板','Notebook'],['blank','空白页','FilePlus2'],['duplicate','复制当前页','Copy']].map(([k,n,i])=>
        <button onClick={()=>add(k)}><I i={i}/>{n}</button>)}
      <button onClick={()=>picker.current.click()}><I i="ImagePlus"/>图片或 PDF</button>
      <input hidden ref={picker} type="file" accept="image/*,application/pdf" onChange={e=>{setFile(e.target.files[0]);setPage(1)}}/>
    </div>
    {file&&<><b className="break">{file.name}</b>
      {/\.pdf$/i.test(file.name)&&<label className="field">PDF 页码<input type="number" min="1" value={page} onInput={e=>setPage(+e.target.value)}/></label>}
      <button className="btn main" onClick={()=>add('source')}>添加为新页面</button>
    </>}
    <small>新页面会放在末尾。导入的页面作为可移动的图片保留在底层。</small>
  </div></Modal>
}
function TimerDialog(){
  const {dialog,setDialog}=useApp(),[mins,set]=useState(25);
  return <FormDialog title="计时器" confirm="开始计时" submit={()=>{
    if(mins<1||mins>180||!Number.isInteger(mins))throw Error('请输入 1 到 180 之间的整数。');
    dialog.timer(mins);setDialog(null);
  }}><label className="field">专注时长（分钟）<input type="number" min="1" max="180" value={mins} onInput={e=>set(+e.target.value)}/></label></FormDialog>;
}
function More(){
  const {turn,active,dialog,book:b,pane,panes,sidebar,dialogFor,setDialog,findPair,setQuiet,run,say,open,notes,prefs,preference}=useApp();
  function cmd(label,i,fn){
    return <button onClick={()=>{setDialog(null);fn()}}><I i={i} n={21}/>{label}</button>;
  }
  const read=()=>speakPage(b,pane,turn,active,say);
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
      {cmd('随页音视频','Headphones',dialog.listen)}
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
  const {dialog:d,setDialog,annotate,notes}=useApp();
  const [recipe,setRecipe]=useState(()=>paperInfo(notes[d.b?.id]?.papers?.[d.p]));
  const [text,set]=useState(''),[style,change]=useState(d.sheet);
  function accept(){
    if(d.type==='label'){
      if(!text.trim())throw Error('请输入文字。');
      d.apply(text.trim());
    }
    if(d.type==='removeNote')annotate(d.b.id,n=>({...n,entries:n.entries.filter(e=>e.id!==d.e.id)}));
    if(d.type==='clear')d.apply();
    if(d.type==='paper')annotate(d.b.id,n=>({...n,styles:{...n.styles,[d.p]:style},papers:{...n.papers,[d.p]:recipe}}));
    setDialog(null);
  }
  return <FormDialog title={({label:'添加文字',removeNote:'删除笔记',clear:d.layer?'清空当前层':'清空本页笔迹',paper:'纸张样式'})[d.type]}
    confirm={({label:'插入',removeNote:'删除',clear:'清空',paper:'应用到本页'})[d.type]} submit={accept}>
    {d.type==='label'?<><div className="presets">{['⭐','💡','📌','✅','❓','⚠️'].map(t=><button type="button" onClick={()=>set(text+t)}>{t}</button>)}</div><textarea data-focus rows="4" aria-label="文字内容" value={text} maxLength={1800} onInput={e=>set(e.target.value)}/></>:
      d.type==='paper'?<Recipe style={style} set={change} recipe={recipe} change={setRecipe} cover={!d.p}/>:
        <p>{d.type==='clear'?(d.layer?'清空「'+d.layer+'」中的标记和笔迹？':'清空当前页的所有笔迹和文字标记？'):'删除这条笔记及其对应的划线？'}</p>}
  </FormDialog>
}
function ExportPanel(){
  const {dialog:{b},pane,notes,setDialog,go,flush,run,annotate,say,setBusy}=useApp();
  const pick=useRef(),zipPick=useRef(),n=notes[b.id],p=pane?.id===b.id?pane.p:b.page;
  const [attachments,count]=useState(0);
  useEffect(()=>{
    let alive=true;
    mediaCount(b.id).then(total=>{if(alive)count(total)}).catch(()=>{});
    return ()=>{alive=false};
  },[b.id]);
  function send(kind){
    setDialog(null);
    go(async()=>{
      const {exportNotes}=await import('./export.js');
      setBusy('正在导出…');
      const done=await exportNotes(kind,b,n,p,setBusy);if(done)say('已导出笔记副本。');
    });
  }
  async function restore(raw,zip=false){
    await flush();
    const result=zip?await (await import('./bundle.js')).unpackNotes(raw,b,n,setBusy):
      (await import('./backup.js')).mergeBackup(raw,b,n);
    const added=zip?await addMedia(b.id,result.rows):0;
    if(b.kind==='pdf'&&Object.keys(result.notes.ocr||{}).length)
      await compute('supplement',{id:b.id,edits:result.notes.ocr});
    annotate(b.id,()=>result.notes,{count:result.count});
    await flush();setDialog(null);say(zip?'已合并笔记和时间标记，新增 '+added+' 个附件。':'已合并笔记，已有条目保留。');
  }
  const items=[['md','Markdown','摘录、书签、手打笔记'],['txt','TXT','纯文本笔记'],['pdf','PDF','手写页和文字笔记'],
    ['json','FolioNest 副本','保留笔迹与样式，可再次编辑'],['png','PNG','当前页的手写图层'],
    ['bundle','笔记与附件 ZIP',attachments?'可编辑笔记、'+attachments+' 个本机附件及时间标记':'笔记与随页音视频，不包含书籍原件']];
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
    <button className="barLink" onClick={()=>zipPick.current.click()}><I i="Upload"/>恢复含附件的 .folio.zip 备份</button>
    <input hidden type="file" accept=".zip,application/zip" ref={zipPick} onChange={e=>{
      const file=e.target.files[0];e.target.value='';
      if(file)safely(async()=>{
        setBusy('正在检查备份…');fail('');
        try{await restore(file,true)}finally{setBusy('')}
      });
    }}/>

    {error&&<p className="warn">{error}</p>}
  </Modal>
}
