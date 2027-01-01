import {useEffect,useState} from 'preact/hooks';
import {get} from './db.js';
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
function listen(source,say,prefs,more=null){
  if(speaking()){stopVoice();return}
  narrate(source,{rate:prefs.rate,pitch:prefs.pitch,android:device,system:prefs.system,
    more,englishVoice:prefs.englishVoice,sentencePause:prefs.sentencePause,workerURL:'./public/voice.js?v=3',notice:msg=>say(msg,true),change,onDone:()=>say('本次朗读结束')});
}
export function speakSelection(text,say,prefs){
  stopVoice();
  listen(text,say,prefs);
}
export function speakPage(b,pane,turn,active,say){
  const prefs=JSON.parse(localStorage.folioLook||'{}');
  const picked=window.getSelection();
  const selected=document.querySelector('.readerPane.selected')?.contains(picked?.anchorNode)&&picked?.toString().trim();
  const page=document.querySelector('.readerPane.selected .flowBody [data-page="'+pane.p+'"]');
  let start='';
  if(page){
    const rect=page.closest('.leafStage').getBoundingClientRect();
    const line=Array.from(page.querySelectorAll('p,h1,h2,h3,li,pre')).find(el=>Array.from(el.getClientRects())
      .some(r=>r.bottom>rect.top+2&&r.top<rect.bottom&&r.right>rect.left&&r.left<rect.right));
    start=line?.textContent?.trim().slice(0,32)||'';
  }
  let pageNumber=pane.p;
  const more=selected||prefs.readThrough===false?null:async()=>{
    if(pageNumber+1>=b.count)return;
    const next=pageNumber+1,text=await get('text',[b.id,next]);
    if(!text?.trim())throw Error('下一页还没有可朗读的文字。扫描页可先识别。');
    pageNumber=next;
    return {text,enter(){turn(active,next)}};
  };
  listen(async()=>{
    if(selected)return selected;
    const text=await get('text',[b.id,pane.p]);
    if(!text?.trim())throw Error('本页暂无文字。扫描版 PDF 可先用「扫描页识别」。');
    const at=start?text.indexOf(start):-1;
    return at>0?text.slice(at):text;
  },say,prefs,more);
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
  if(!prefs.system)sliders.push(['sentencePause','句间停顿',.12,.7,.02,.28,'秒']);
  return <div className="field voiceOptions">
    <Choice label="语音引擎" value={prefs.system?'system':'embedded'} onChange={v=>adjust({system:v==='system'})} options={[['embedded','内置双语'],['system','系统语音']]}/>
    {!prefs.system&&<Choice label="英文音色" value={prefs.englishVoice||'F2'} onChange={englishVoice=>adjust({englishVoice})} options={[['F2','英文女声'],['M2','英文男声']]}/>}
    <small>{prefs.system?'优先使用设备本地语音。缺少对应语言时，自动改用内置双语。':'绿豆 TTS 离线朗读普通话。遇到英文时自动切换到内置英语语音。'}</small>
    <Choice label="朗读范围" value={prefs.readThrough===false?'one':'all'} onChange={v=>preference({readThrough:v==='all'})} options={[['all','从本页连续读'],['one','只读本页']]}/>
    <small>选中文字时只读选中部分。切到后台会停止播放。</small>
    {sliders.map(([k,n,min,max,step,initial,unit])=><label key={k}><span>{n}</span>
      <input aria-label={n} type="range" min={min} max={max} step={step} value={prefs[k]??initial} onInput={e=>adjust({[k]:+e.target.value})}/>
      <output>{(prefs[k]??initial).toFixed(2)} {unit}</output></label>)}
    <div className="voicePreview">
      <select aria-label="试听内容" value={sample} onChange={e=>{stopVoice();choose(e.target.value)}}>
        <option value="mixed">中英混读</option><option value="zh">中文段落</option><option value="en">英文段落</option>
      </select>
      <button className="btn pale" type="button" onClick={()=>listen(samples[sample],say,prefs)}>
        <I i={state==='idle'?'Volume2':'VolumeX'}/>{state==='idle'?'试听语音':state==='loading'?'准备中 · 停止':'停止试听'}
      </button>
    </div>
    <button type="button" className="textBtn" onClick={()=>adjust({rate:1,pitch:1,sentencePause:.28,englishVoice:'F2',system:false})}>恢复默认语音</button>
  </div>
}
