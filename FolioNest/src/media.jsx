import {useEffect,useRef,useState} from 'preact/hooks';
import {put,remove} from './db.js';
import {mediaRows,ownAttachment} from './media-store.js';
import {download} from './host.js';
import {I,Icon,useApp,sizeLabel} from './view.jsx';

const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function sourceURL(item,set){
  if(!item)return;
  const url=URL.createObjectURL(item.blob);
  set(url);return ()=>URL.revokeObjectURL(url);
}
export function MediaDock({close}){
  const {book,pane,say,turn,active}=useApp(),id=book.id;
  const [files,load]=useState([]),[current,choose]=useState(null),[src,url]=useState(''),[mini,fold]=useState(false);
  const [record,busy]=useState(''),[time,elapsed]=useState(0),[deleting,confirm]=useState(false);
  const pick=useRef(),player=useRef(),mic=useRef(),live=useRef(true),nonce=useRef(0);
  const item=files.find(f=>f.id===current);
  const fail=e=>say(e.message||String(e),true);
  const read=async(key)=>{
    const rev=++nonce.current;
    const rows=await mediaRows(id);
    if(!live.current||rev!==nonce.current)return;
    const next=rows.reverse();load(next);choose(key??next[0]?.id);confirm(false);
  };
  useEffect(()=>{
    const reload=e=>{if(e.detail===id)read().catch(fail)};
    window.addEventListener('folioMediaChange',reload);
    read().catch(fail);
    const stop=()=>{if(document.hidden)stopRecording()};
    document.addEventListener('visibilitychange',stop);
    return ()=>{
      window.removeEventListener('folioMediaChange',reload);
      live.current=false;stopRecording();document.removeEventListener('visibilitychange',stop);
    };
  },[]);
  useEffect(()=>sourceURL(item,url),[current]);
  async function store(blob,name,p){
    const key=Date.now()*1000+Math.floor(Math.random()*1000);
    const video=blob.type.startsWith('video/')||/\.(mp4|mov|m4v|mkv)$/i.test(name);
    const clean=name.replace(/[\x00-\x1f\\/:*?"<>|]/g,'_').slice(0,400);
    const safe=/\.(mp3|m4a|wav|oga|ogg|mp4|mov|m4v|mkv|flac|aac|opus|webm|aif|aiff|wma|avi|wmv|3gp)$/i.test(clean)?clean:clean+(video?'.mp4':'.webm');
    const row={id:key,name:safe,blob,p,video,pins:[]};
    try{await put('assets',row,[id,key]);await read(key);say('已保存到《'+book.title+'》的本机附件')}
    catch(e){
      if(!live.current)throw e;
      load(list=>[row,...list]);choose(key);say('本机存储空间不足，附件仅本次可用，请先另存。',true);
    }
  }
  async function attach(e){
    const file=e.target.files[0];e.target.value='';
    if(!file)return;
    if(!/^(audio|video)\//.test(file.type)&&!/\.(mp3|m4a|wav|oga|ogg|webm|mp4|m4v|mov|flac|aac|opus)$/i.test(file.name))return say('请选择音频或视频文件。');
    if(file.size>512*1024*1024)return say('单个附件请控制在 512 MB 以内。');
    if(!file.size)return say('文件内容为空。');
    const p=pane.p;
    if(file.size>12*1024*1024)say('正在保存本机附件…');
    await store(await ownAttachment(file),file.name,p);
  }
  function stopRecording(){
    const recording=mic.current;
    if(recording?.state==='recording'||recording?.state==='paused')recording.stop();
    recording?.stream?.getTracks().forEach(t=>t.stop());
  }
  async function start(){
    if(mic.current||record)return;
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return say('当前系统不支持录音。可选择本地音频。',true);
    busy('waiting');let stream;
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
      if(!live.current||document.hidden){stream.getTracks().forEach(t=>t.stop());busy('');return}
      player.current?.pause();
      const r=new MediaRecorder(stream);mic.current=r;
      const parts=[];let bytes=0;const pos=pane.p,at=Date.now();
      r.ondataavailable=e=>{
        if(e.data?.size){parts.push(e.data);bytes+=e.data.size}
        if(bytes>=128*1024*1024)stopRecording();
      };
      let tick=0;
      r.onstop=async()=>{
        clearInterval(tick);mic.current=null;stream.getTracks().forEach(t=>t.stop());
        if(live.current)busy('');
        if(!bytes){say('没有录到声音，请检查麦克风。');return}
        const mime=r.mimeType||parts[0].type||'audio/webm';
        try{await store(new Blob(parts,{type:mime}),'语音笔记-'+at+(mime.includes('mp4')?'.m4a':mime.includes('ogg')?'.ogg':'.webm'),pos)}
        catch{say('录音未能存入本机。请检查磁盘空间。',true)}
      };
      r.onerror=()=>{stopRecording();say('录音中断，请检查麦克风连接。')};
      r.start(1000);busy('live');elapsed(0);
      tick=setInterval(()=>elapsed(Math.floor((Date.now()-at)/1000)),500);
    }catch{
      stream?.getTracks().forEach(t=>t.stop());mic.current=null;busy('');
      say('没有获得麦克风访问权限，仍可导入本机音视频。',true);
    }
  }
  async function pin(){
    if(!item||!player.current)return;
    const seconds=Number(player.current.currentTime.toFixed(2));
    const p=pane.p;
    if(item.pins.some(a=>a.p===p&&Math.abs(a.seconds-seconds)<.3))return say('此位置已有标记。');
    const next={...item,pins:[...item.pins,{p,seconds}].sort((a,b)=>a.seconds-b.seconds)};
    await put('assets',next,[id,next.id]);load(files.map(a=>a===item?next:a));
  }
  async function erase(){
    await remove('assets',[id,item.id]);url('');await read();
  }
  const Media=item?.video?'video':'audio';
  return <section className={'mediaDock'+(mini?' miniMedia':'')} aria-label="随页音视频">
    <header><I i="Headphones" n={17}/><b className="cut">随页音视频</b><div className="flow"/>
      {record==='live'&&<button className="recording" onClick={stopRecording}><I i="StopCircle" n={17}/>停止 {clock(time)}</button>}
      <Icon i={mini?'Maximize':'Minus'} label={mini?'展开媒体':'收起媒体'} onClick={()=>fold(!mini)}/>
      {!record&&<Icon i="X" label="关闭媒体" onClick={close}/>}
    </header>
    <div className="mediaOptions" hidden={mini}>
      <div className="inline">
        <button className="btn pale" disabled={!!record} onClick={()=>pick.current.click()}><I i="FolderOpen" n={16}/>本地音视频</button>
        <input ref={pick} type="file" hidden accept="audio/*,video/*" onChange={e=>attach(e).catch(fail)}/>
        {!record&&<button className="btn pale" onClick={start}><I i="Mic" n={16}/>录音</button>}
        {record==='waiting'&&<small>等待麦克风授权…</small>}
      </div>
      {item&&<select aria-label="当前媒体" value={current} onChange={e=>{url('');choose(+e.target.value);confirm(false)}}>
        {files.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}
      </select>}
      {!item&&<small>一边看课件一边记笔记。切到后台会结束录音。附件仅存本机，移除书籍前请另存。</small>}
    </div>
    {item&&src&&<Media key={current} src={src} ref={player} playsInline preload="metadata" controls onError={()=>say('当前设备无法播放此编码，请选择其他音视频。',true)}/>}
    {item&&!mini&&<>
      <div className="pinRow">
        <button className="textBtn" onClick={()=>pin().catch(fail)}><I i="Pin" n={15}/>标记到第 {pane.p+1} 页</button>
        <Icon i="Download" label="另存媒体文件" onClick={()=>download(item.blob,item.name.replace(/[\\/:*?"<>|]/g,'_')).catch(fail)}/>
        <Icon i="Trash2" label="移除媒体" onClick={()=>confirm(!deleting)}/>
      </div>
      {deleting&&<div className="inline"><button className="btn warn" onClick={()=>erase().catch(fail)}>确认移除本机附件</button><button className="btn" onClick={()=>confirm(false)}>取消</button></div>}
      {!!item.pins.length&&<div className="pinList">
        {item.pins.map(({seconds,p})=><button onClick={()=>{turn(active,p);if(player.current)player.current.currentTime=seconds}}>{clock(seconds)} · 第 {p+1} 页</button>)}
      </div>}
      <small>{sizeLabel(item.blob.size)}　在「导出与恢复笔记」中可备份全部附件。</small>
    </>}
  </section>
}
