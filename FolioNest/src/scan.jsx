import {useState,useRef,useEffect} from 'preact/hooks';
import {I,Icon,Modal,useApp} from './view.jsx';
import {compute} from './tasks.js';
import {download} from './host.js';
import {pageLabel,basename,clip} from './core.js';

export function Scan(){
  const {dialog:{b,p},notes,annotate,setDialog,flush,say}=useApp();
  const prior=notes[b.id].ocr||{};
  const [lo,from]=useState(String(p+1)),[hi,to]=useState(String(p+1));
  const [lang,language]=useState('chi_sim+eng'),[layout,format]=useState(3),[skip,preferBlank]=useState(true);
  const [edits,set]=useState({}),[page,choose]=useState(p),[scores,rate]=useState({});
  const [status,msg]=useState(''),[error,fail]=useState(''),[running,run]=useState(false),[saving,busy]=useState(false),[warn,confirm]=useState(false);
  const job=useRef(),live=useRef(true);
  useEffect(()=>()=>{live.current=false;job.current?.abort()},[]);
  const all={...prior,...edits};
  const keys=Object.keys({...all,[p]:true}).map(Number).sort((a,b)=>a-b);
  const pos=keys.indexOf(page),dirty=Object.keys(edits).length,blocked=running||saving;
  const exits=()=>{if(blocked)return;if(dirty)confirm(true);else setDialog(null)};
  const change=(p,value)=>set(row=>({...row,[p]:value}));
  async function start(){
    const a=Number(lo)-1,z=Number(hi)-1;
    if(!Number.isInteger(a)||!Number.isInteger(z)||a<0||z<a||z>=b.count)return fail('请填写 1 到 '+b.count+' 之间的有效页码范围。');
    if(z-a>=200)return fail('一次最多识别 200 页。保存本批后可继续下一批。');
    const ctrl=job.current=new AbortController();
    run(true);fail('');msg('正在准备…');
    let n=0,skipped=0,empty=0;
    try{
      const {recognize}=await import('./recognize.js');
      await recognize(b,a,z,{lang,layout,blankOnly:skip&&z!==a},ctrl.signal,
        (i,s)=>live.current&&msg('第 '+(i+1)+' 页 · '+s),
        (i,r)=>{
          if(!live.current)return;
          if(!r||Object.hasOwn(edits,i)){skipped++;return}
          if(!r.text){empty++;return}
          if(!n)choose(i);
          change(i,r.text);
          rate(prev=>({...prev,[i]:Math.round(r.confidence)}));n++;
        });
    }catch(e){if(live.current&&!ctrl.signal.aborted)fail(e.message||'识别中断。')}
    finally{if(live.current){
      msg((ctrl.signal.aborted?'已停止 · ':'')+'已识别 '+n+' 页'+(skipped?' · 已跳过 '+skipped+' 页':'')+(empty?' · 未读到文字 '+empty+' 页':''));
      run(false);
    }}
  }
  async function apply(){
    busy(true);fail('');msg('正在更新书内文字索引…');
    try{
      await flush();
      const ocr=Object.fromEntries(Object.entries(all).filter(([,v])=>v.trim()).map(([k,v])=>[k,v.trim()]));
      if(Object.values(ocr).reduce((n,s)=>n+s.length,0)>4500000)throw Error('累计识别字数超过 450 万。请先导出文本，再分卷处理。');
      const indexBytes=await compute('supplement',{id:b.id,edits});
      annotate(b.id,n=>({...n,ocr}),{indexBytes});
      await flush();
      setDialog(null);say('已保存 '+dirty+' 页，可在书内搜索或用 AI 找书。');
    }catch(e){fail(e.message);msg('');busy(false)}
  }
  const exportText=async()=>{
    try{
      const text=keys.filter(i=>all[i]?.trim()).map(i=>pageLabel(b,i)+'\n'+all[i].trim()).join('\n\n');
      if(!text)return fail('暂时没有可导出的文字。');
      if(await download(text,basename(b.name)+' · 识别文字.txt'))msg('已导出识别文字。');
    }catch(e){fail(e.message)}
  };
  return <Modal title="扫描页识别" wide close={exits} closable={!blocked} actions={warn?<><button className="btn pale" onClick={()=>confirm(false)}>继续校对</button>
      <button className="btn warn" onClick={()=>setDialog(null)}>放弃更改</button></>:
    <>{running?<button className="btn pale" onClick={()=>job.current?.abort()}>停止识别</button>:
        <button className="btn pale" disabled={saving} onClick={exportText}><I i="Download" n={16}/>导出 TXT</button>}
      <button className="btn main" disabled={blocked||!dirty} onClick={apply}>{saving?'保存中…':dirty?'保存 '+dirty+' 页':'保存文字'}</button></>}>
    <div className="scanFields">
      <p className="minor">{clip(b.title,46)} · 共 {b.count} 页。仅在本机读取原页。保存后可搜索、朗读和问本页，PDF 保持原样。</p>
      <div className="ranges">
        <label className="field"><b>起始页</b><input type="number" min="1" max={b.count} disabled={blocked} value={lo} onInput={e=>from(e.target.value)}/></label>
        <label className="field"><b>结束页</b><input type="number" min="1" max={b.count} disabled={blocked} value={hi} onInput={e=>to(e.target.value)}/></label>
        <label className="field"><b>识别语言</b><select value={lang} onChange={e=>language(e.target.value)} disabled={blocked}>
          <option value="chi_sim+eng">中英混排</option><option value="chi_sim">简体中文</option><option value="eng">英语</option>
        </select></label>
        <label className="field"><b>页面排版</b><select value={layout} onChange={e=>format(+e.target.value)} disabled={blocked}>
          <option value="3">自动分析</option><option value="6">单栏文字</option>
        </select></label>
      </div>
      <div className="scanBar">
        {Number(hi)>Number(lo)?<label><input type="checkbox" checked={skip} disabled={blocked} onChange={e=>preferBlank(e.target.checked)}/> 跳过已有文字的页</label>:
          <small>手动校对中的页面会跳过</small>}
        <button className="btn pale" disabled={blocked||warn} onClick={start}><I i="ScanSearch" n={17}/>开始识别</button>
      </div>
      {status&&<p role="status" className="minor">{status}</p>}
      {error&&<p className="warn" role="alert">{error}</p>}
      <div className="scanPages">
        <Icon label="上一条识别结果" i="ChevronLeft" disabled={!pos} onClick={()=>choose(keys[pos-1])}/>
        <select aria-label="校对页" value={page} onChange={e=>choose(+e.target.value)}>
          {keys.map(k=><option value={k}>{pageLabel(b,k)}{Object.hasOwn(edits,k)?' · 待保存':''}{scores[k]!=null?' · '+scores[k]+'%':''}</option>)}
        </select>
        <Icon label="下一条识别结果" i="ChevronRight" disabled={pos+1>=keys.length} onClick={()=>choose(keys[pos+1])}/>
      </div>
      <textarea aria-label="校对识别文字" value={all[page]||''} rows="7" disabled={blocked||warn} maxLength="30000"
        placeholder="识别后在这里校对，也可直接补录本页文字。" onInput={e=>change(page,e.target.value)}/>
      <div className="scanBar"><small>{(all[page]||'').length} 字 · 请核对人名和数字</small>
        <button className="textBtn" disabled={blocked||!Object.hasOwn(edits,page)} onClick={()=>set(old=>{const v={...old};delete v[page];return v})}>撤销本页更改</button></div>
      {warn&&<p role="alert" className="warn">还有未保存的校对结果。</p>}
    </div>
  </Modal>
}
