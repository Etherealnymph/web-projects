import {useEffect,useState} from 'preact/hooks';
import {readPage} from './db.js';
import {render} from 'preact';
import {PageContent} from './surface.jsx';
import {parseReadings} from './voice/overrides.js';
import {paragraphs,selectedRange} from './voice/paragraphs.js';
import release from '../release.json' with {type:'json'};
import {android,host} from './host.js';
import {I,Icon,Choice,useApp} from './view.jsx';
import {narrate,speaking,stopVoice,pauseVoice} from './voice/voice.js';

const device=android?{
  play:(text,rate,pitch,started,lang)=>host('speech',{text,rate,pitch,lang},null,started),
  stop:()=>host('stopSpeech').catch(()=>{})
}:null;
let current='idle';
function change(state){
  current=state;
  window.dispatchEvent(new Event('folioNarration'));
}
function useSpeech(){
  const [state,set]=useState(current);
  useEffect(()=>{
    const sync=()=>set(current);
    window.addEventListener('folioNarration',sync);sync();
    return ()=>window.removeEventListener('folioNarration',sync);
  },[]);
  return state;
}
function listen(source,say,prefs,more=null,onPhrase,cleanup){
  if(speaking()){stopVoice();return}
  narrate(source,{rate:prefs.rate,pitch:prefs.pitch,android:device,system:prefs.system,
    more,onPhrase,paragraphs:true,readings:prefs.readings,chineseVoice:prefs.chineseVoice,englishVoice:prefs.englishVoice,
    sentencePause:prefs.sentencePause,workerURL:'./public/voice.js?v='+release.version,notice:msg=>say(msg,true),
    change:state=>{if(state==='idle')cleanup?.();change(state)},onDone:()=>say('本次朗读结束')});
}
function follow(container){
  let marked,frame;
  function clear(){
    cancelAnimationFrame(frame);
    marked?.forEach(el=>el.classList.remove('narrating'));
    marked=null;
  }
  function show(section,at){
    clear();
    let retries=0;
    function paint(){
      if(!container.isConnected||!container.classList.contains('selected'))return;
      const root=section.node();
      // The next page may still be mounting when its first audio starts.
      if(!root||root.querySelector('.md:empty')||!root.textContent.trim()){
        if(++retries<90)frame=requestAnimationFrame(paint);
        return;
      }
      if(root!==section.map?.root)section.map=paragraphs(root);
      const target=section.map.locate(section.offset+at);
      if(!target)return;
      marked=target.line;
      marked.forEach(el=>el.classList.add('narrating'));
      const body=root.closest('.paged .flowBody');
      const viewport=body||root.closest('.leafStage,.pageScroll');
      if(!viewport)return;
      const box=viewport.getBoundingClientRect(),r=target.rect;
      if(body){
        if(r.left<box.left-1||r.left>=box.right)
          body.dispatchEvent(new CustomEvent('narrationColumn',{detail:{left:r.left}}));
      }else if(r.top<box.top-2||r.bottom>box.bottom-5){
        viewport.scrollTop+=r.top-box.top-12;
      }
    }
    paint();
  }
  return {show,clear};
}
export function speakSelection(text,say,prefs){
  stopVoice();
  const container=document.querySelector('.readerPane.selected');
  const root=container?.querySelector('.words'),range=selectedRange(root);
  if(!range)return listen(text,say,prefs);
  const map=paragraphs(root,range),marker=follow(container);
  listen(map.text||text,say,prefs,null,at=>marker.show({map,node:()=>root,offset:0},at),marker.clear);
}
export function speakPage(b,pane,turn,active,say){
  if(speaking()){stopVoice();return}
  const prefs=JSON.parse(localStorage.folioLook||'{}');
  const container=document.querySelector('.readerPane.selected');
  if(!container)return;
  const range=selectedRange(container);
  if(range)return speakSelection(range.toString(),say,prefs);
  const marker=follow(container),flow=container.querySelector('.flowBody');
  const viewport=container.querySelector('.paged .flowBody')||container.querySelector('.leafStage,.pageScroll:not(.flowScroll)');
  function mounted(n){
    if(flow)return flow.querySelector('[data-page="'+n+'"]');
    return container.querySelector('[data-leaf="'+n+'"] .words');
  }
  function section(n,map,offset=0){
    return {n,map,offset,node:()=>mounted(n),text:map.text.slice(offset)};
  }
  async function prepare(n,initial){
    const root=mounted(n);
    if(root&&!root.querySelector('.md:empty')){
      const map=paragraphs(root);
      if(map.text.trim()){
        const offset=initial?map.visible(viewport):0;
        if(offset!=null)return section(n,map,offset);
        // In continuous mode the previous page may end in a blank margin.
        if(initial&&flow&&n+1<b.count&&mounted(n+1))return prepare(n+1,true);
        if(initial&&flow)throw Error('当前视图没有可朗读的文字，请移到正文。');
      }
    }
    const data=await readPage(b.id,n);
    if(!data.text.trim())throw Error('本页暂无文字。扫描版 PDF 可先用「扫描页识别」。');
    if(b.kind==='pdf')return section(n,{text:data.text});
    // Prefetch the same paragraph offsets as the next live page without
    // turning the reader or touching the user's saved position.
    const temp=document.createElement('div');
    if(['md','markdown'].includes(b.kind)){
      const {clean}=await import('./markdown.js');
      temp.innerHTML=clean(data.text);
    }else render(<PageContent b={b} p={n} data={data} width={640} done={()=>{}}/>,temp);
    const text=paragraphs(temp).text||data.text;
    render(null,temp);
    return section(n,{text});
  }
  let first,pageNumber=pane.p;
  const more=prefs.readThrough===false?null:async()=>{
    if(pageNumber+1>=b.count)return;
    const next=await prepare(++pageNumber,false);
    return {...next,enter(){turn(active,next.n)}};
  };
  listen(async()=>{
    first=await prepare(pane.p,true);
    pageNumber=first.n;
    return first.text;
  },say,prefs,more,(at,_,page)=>marker.show(page||first,at),marker.clear);
}
export function ListenButton(){
  const {book,pane,turn,active,say,prefs}=useApp();
  const state=useSpeech();
  if(book.kind==='board')return null;
  return <Icon className="voiceAction medium" label={state==='idle'?(prefs.readThrough===false?'朗读本页':'从本页朗读'):'停止朗读'} active={state!=='idle'}
    i={state==='idle'?'Volume2':'VolumeX'} onClick={()=>speakPage(book,pane,turn,active,say)}/>;
}
export function SpeechBar(){
  const {book}=useApp();
  const state=useSpeech();
  useEffect(()=>()=>stopVoice(),[book.id]);
  if(state==='idle')return null;
  return <div className="speechBar">
    <I i="Volume2" n={16}/><span role="status">{state==='loading'?'准备语音…':state==='playing'?'正在朗读':'已暂停'}</span>
    {state!=='loading'&&<button onClick={pauseVoice}>{state==='playing'?'暂停':'继续'}</button>}
    <button onClick={stopVoice}>停止</button>
  </div>
}
const samples={
  mixed:'窗外的雨停了。The morning light fell softly across the room. 我翻开书，开始新的一天。',
  zh:'清晨，窗外的雨停了。我走到书架前，挑了一本喜欢的书。',
  en:'On a quiet morning, I opened the window and listened to the rain.'
};
export function VoiceSettings(){
  const {prefs,preference,say}=useApp(),state=useSpeech();
  const [sample,choose]=useState('mixed');
  useEffect(()=>()=>{if(!document.querySelector('.reader'))stopVoice()},[]);
  function adjust(change){stopVoice();preference(change)}
  const sliders=[['rate','语速',.65,1.45,.05,1,'×'],['pitch','音调',.65,1.45,.05,1,'×']];
  if(!prefs.system)sliders.push(['sentencePause','句间停顿',.12,.7,.02,.24,'秒']);
  return <div className="field voiceOptions">
    <Choice label="语音引擎" value={prefs.system?'system':'embedded'} onChange={v=>adjust({system:v==='system'})} options={[['embedded','内置双语'],['system','系统语音']]}/>
    {!prefs.system&&<Choice label="中文音色" value={prefs.chineseVoice||'natural'} onChange={chineseVoice=>adjust({chineseVoice})} options={[['natural','自然'],['warm','温厚'],['bright','清亮']]}/>}
    {!prefs.system&&<Choice label="英文音色" value={prefs.englishVoice||'F2'} onChange={englishVoice=>adjust({englishVoice})} options={[['F2','英文女声'],['M2','英文男声']]}/>}
    <small>{prefs.system?'优先使用设备本地语音。缺少对应语言时，自动改用内置双语。':'绿豆 TTS 离线朗读普通话。遇到英文时自动切换到内置英语语音。'}</small>
    <Choice label="朗读范围" value={prefs.readThrough===false?'one':'all'} onChange={v=>preference({readThrough:v==='all'})} options={[['all','从本页连续读'],['one','只读本页']]}/>
    <small>选中文字时只读选中部分。切到后台会停止播放。</small>
    {sliders.map(([k,n,min,max,step,initial,unit])=><label key={k}><span>{n}</span>
      <input aria-label={n} type="range" min={min} max={max} step={step} value={prefs[k]??initial} onInput={e=>adjust({[k]:+e.target.value})}/>
      <output>{(prefs[k]??initial).toFixed(2)} {unit}</output></label>)}
    {!prefs.system&&<details><summary>自定义多音字读音</summary>
      <small>每行一个词，拼音用数字标声调，轻声用 5。如「单县 shan4 xian4」。</small>
      <textarea aria-label="多音字读音表" maxLength={4000} rows={3} placeholder="单县 shan4 xian4"
        value={prefs.readings||''} onChange={e=>{
          try{parseReadings(e.target.value);adjust({readings:e.target.value})}
          catch(err){say(err.message,true);e.target.value=prefs.readings||''}
        }}/>
    </details>}
    <div className="voicePreview">
      <select aria-label="试听内容" value={sample} onChange={e=>{stopVoice();choose(e.target.value)}}>
        <option value="mixed">中英混读</option><option value="zh">中文段落</option><option value="en">英文段落</option>
      </select>
      <button className="btn pale" type="button" onClick={()=>listen(samples[sample],say,prefs)}>
        <I i={state==='idle'?'Volume2':'VolumeX'}/>{state==='idle'?'试听语音':state==='loading'?'准备中 · 停止':'停止试听'}
      </button>
    </div>
    <button type="button" className="textBtn" onClick={()=>adjust({rate:1,pitch:1,sentencePause:.24,chineseVoice:'natural',englishVoice:'F2',system:false})}>恢复默认语音</button>
  </div>
}
