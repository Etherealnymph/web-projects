import {useEffect,useState} from 'preact/hooks';
import {get} from './db.js';
import {android,host} from './host.js';
import {I,Icon,Choice,useApp} from './view.jsx';
import {narrate,speaking,stopVoice,pauseVoice} from './voice/voice.js';

const device=android?{
  play:(text,rate,pitch,started)=>host('speech',{text,rate,pitch},null,started),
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
    more,workerURL:'./public/voice.js',notice:msg=>say(msg,true),change,onDone:()=>say('本次朗读结束')});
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
    return {text,enter(){pageNumber=next;turn(active,next)}};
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
export function VoiceSettings(){
  const {prefs,preference,say}=useApp(),state=useSpeech();
  useEffect(()=>()=>{if(!document.querySelector('.reader'))stopVoice()},[]);
  return <div className="field voiceOptions">
    <Choice label="语音引擎" value={prefs.system?'system':'embedded'} onChange={v=>{stopVoice();preference({system:v==='system'})}} options={[['embedded','内置普通话'],['system','系统语音']]}/>
    <Choice label="朗读范围" value={prefs.readThrough===false?'one':'all'} onChange={v=>preference({readThrough:v==='all'})} options={[['all','从本页连续读'],['one','只读本页']]}/>
    <small>选中文字时只读选中部分。切到后台会停止播放。</small>
    <small>内置语音约 2.6 MB，可离线朗读。系统本地语音不可用时自动切回内置语音。</small>
    {[['rate','语速'],['pitch','音调']].map(([k,n])=><label>{n}　{(prefs[k]??1).toFixed(2)} ×<input aria-label={n} type="range" min=".65" max="1.45" step=".05" value={prefs[k]??1} onInput={e=>preference({[k]:+e.target.value})}/></label>)}
    <button className="btn pale" onClick={()=>listen('你好，欢迎来到我的书房。远处的潮水，轻轻拍打着海岸。',say,prefs)}>
      <I i={state==='idle'?'Volume2':'VolumeX'}/>{state==='idle'?'试听语音':state==='loading'?'正在准备 · 停止':'停止试听'}</button>
  </div>
}
