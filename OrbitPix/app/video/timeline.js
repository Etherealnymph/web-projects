// Times in an edit and its cues are always in the original asset's clock.
// This keeps a word or a voice aligned after a trim, a split or a speed change.
let next = 0
export const uid = () => 'i'+ ++next
export const clamp = (n,a,b) => Math.max(a,Math.min(b,n))
export const round = n => Math.round(n*1000)/1000
export const esc = s => String(s??'').replace(/[<>"&']/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]))
export const safeName = n => (String(n).replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').trim().slice(0,65).replace(/[. ]+$/,'')||'OrbitPix')
export const length = c => (c.out-c.in)/c.speed
export const sourceTime = (c,dt) => c.in+dt*c.speed
export const clock = (s,digits=1) => {
  const n=Math.max(0,Math.round((s||0)*10**digits)), sec=Math.floor(n/10**digits)
  const pad=x=>String(x).padStart(2,'0')
  return (sec>=3600||digits===3?pad(Math.floor(sec/3600))+':':'')+pad(Math.floor(sec/60)%60)+':'+pad(sec%60)
    +(digits?'.'+String(n%10**digits).padStart(digits,'0'):'')
}
export function project() {
  return {name:'我的影片', clips:[], width:1280,height:720,fit:'contain',mode:'both',subSize:5,subY:86,subColor:'#ffffff',
    subStyle:'shade',target:'en',volume:1,voices:1,muted:false,showSubs:true}
}
export function clip(kind,source='',duration=3) {
  return {id:uid(),kind,source,in:0,out:duration,speed:1,volume:1,fit:'auto',title:'',caption:'',design:'sky',
    ink:'#ffffff',background:'#152d59',events:[]}
}
export function layout(p) {
  let total=0
  const rows=p.clips.map((c,index)=>{
    const start=total
    total+=length(c)
    return {c,index,start,end:total}
  })
  return {rows,total}
}
export const at = (l,t) => l.rows.find(r=>t<r.end-1e-7)||l.rows[l.rows.length-1]
export function sliceClip(c,a,b) {
  const next=JSON.parse(JSON.stringify(c))
  next.id=uid();next.in=a;next.out=b
  next.events=next.events.filter(e=>e.b>a+1e-6 && e.a<b-1e-6)
  for(const e of next.events){
    e.id=uid()
    e.a=Math.max(a,e.a);e.b=Math.min(b,e.b)
  }
  return next
}
export function split(p,t){
  const r=at(layout(p),t)
  if(!r||t-r.start<.04||r.end-t<.04)throw Error('请将播放头移到片段内部，离边界至少 0.04 秒')
  const {c}=r,mid=sourceTime(c,t-r.start)
  const left=sliceClip(c,c.in,mid),right=sliceClip(c,mid,c.out)
  p.clips.splice(r.index,1,left,right)
  return right
}
export function insert(p,clips,where,t,selected){
  let i=where==='first'?0:where==='after'?1+p.clips.findIndex(c=>c.id===selected):p.clips.length
  if(where==='here'&&p.clips.length){
    const r=at(layout(p),t)
    if(t-r.start<.04)i=r.index
    else if(r.end-t<.04)i=r.index+1
    else {split(p,t);i=r.index+1}
  }
  p.clips.splice(i,0,...clips)
}
export function eventsOf(p){
  const list=[]
  for(const {c,start} of layout(p).rows){
    for(const cue of c.events){
      const a=start+(Math.max(cue.a,c.in)-c.in)/c.speed
      const b=start+(Math.min(cue.b,c.out)-c.in)/c.speed
      if(b>a+.0001)list.push({c,cue,a,b,start})
    }
  }
  return list.sort((x,y)=>x.a-y.a||x.b-y.b)
}
export function addEvent(p,a,b,text){
  if(!Number.isFinite(a+b)||a<0||b-a<.01)throw Error('请填写有效的字幕起止时间')
  let first
  const group=uid()
  for(const r of layout(p).rows){
    const {c,start,end}=r
    if(end<=a+1e-6||start>=b-1e-6)continue
    const cue={id:uid(),group,a:sourceTime(c,Math.max(a-start,0)),b:sourceTime(c,Math.min(b,end)-start),...text}
    c.events.push(cue)
    first=first||cue
  }
  if(!first)throw Error('起点超出影片时长，请移动播放头')
  return first
}
export function lines(e,mode,target){
  const result=mode==='both'?[e.zh,e.en]:mode==='pair'?[e[e.original]||e.zh||e.en,e[target]]:mode==='target'?[e[target]]:[e[mode]]
  return [...new Set(result.filter(Boolean))].join('\n')
}
export function activeLines(p,c,t) {
  if(!p.showSubs)return ''
  return c.events.filter(e=>e.a<=t+1e-6&&e.b>t+1e-6).map(e=>lines(e,p.mode,p.target)).filter(Boolean).join('\n')
}
export function subtitleFile(p,vtt=false) {
  const fmt=t=>vtt?clock(t,3):clock(t,3).replace('.',',')
  let out=vtt?'WEBVTT\n\n':'',ix=0
  for(const {cue,a,b} of eventsOf(p)){
    const s=lines(cue,p.mode,p.target)
    if(!s)continue
    out+=(++ix)+'\n'+fmt(a)+' --> '+fmt(b)+'\n'+s+'\n\n'
  }
  if(!ix)throw Error('当前字幕语言没有文字，请添加或切换字幕语言')
  return out
}
const stamp=s=>s.replace(',','.').split(':').reduce((v,x)=>v*60+Number(x),0)
export function parseSubs(text,lang='auto'){
  const list=[]
  for(const block of text.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n').split(/\n[\t ]*\n/)){
    const m=block.match(/(?:^|\n)\s*((?:\d+:)?\d+:\d+(?:[.,]\d+)?)\s*-->\s*((?:\d+:)?\d+:\d+(?:[.,]\d+)?)[^\n]*\n([\s\S]+)/)
    if(!m)continue
    const a=stamp(m[1]),b=stamp(m[2])
    const data={}
    for(const raw of m[3].split('\n')){
      const s=raw.replace(/<[^>]*>/g,'').trim()
      if(!s)continue
      const k=lang==='auto'?guess(s):lang
      data[k]=data[k]?data[k]+'\n'+s:s
      data.original=data.original||k
    }
    if(data.original&&Number.isFinite(b)&&b-a>=.01)list.push({a,b,data})
  }
  return list
}
export const guess=s=>/[\u3040-\u30ff]/.test(s)?'ja':/[\uac00-\ud7af]/.test(s)?'ko':/[\u3400-\u9fff]/.test(s)?'zh':'en'
export const languages={zh:'中文',en:'英语',ja:'日语',ko:'韩语',fr:'法语',de:'德语',es:'西班牙语',it:'意大利语',ru:'俄语',pt:'葡萄牙语'}
export function ranges(p,kind,t,n){
  const l=layout(p)
  if(!l.rows.length)throw Error('请先导入视频或插入页面')
  if(kind==='interval'){
    if(n<.1||!Number.isFinite(n))throw Error('分段时长至少为 0.1 秒')
    if(l.total/n>1000)throw Error('请增大分段时长，单次最多处理 1000 段')
    return Array.from({length:Math.ceil(l.total/n-1e-8)},(_,i)=>({start:i*n,end:Math.min(l.total,(i+1)*n)}))
  }
  return kind==='clips'?l.rows:kind==='one'?[at(l,t)]:[{start:0,end:l.total}]
}
