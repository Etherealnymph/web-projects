import {layout,at,split,sliceClip,clock,length,clamp,lines,eventsOf} from './timeline.js'
import {canvas} from './media.js'
import {paint} from './paint.js'
import {icon} from './icons.js'

export function timeline(w){
  const {$,assets,player}=w,rail=$('rail'),track=$('track')
  let zoom=1,scale=0,rows=[],total=0,drag='',state,selected,manual=false
  function button(parent,cls,text,title){
    const b=document.createElement('button')
    b.className=cls;b.textContent=text;b.title=title||text
    parent.appendChild(b);return b
  }
  function move(from,to){
    if(from<0||to<0||to>=rows.length||from===to)return
    w.change(()=>{
      const list=w.p.clips
      const [c]=list.splice(from,1)
      list.splice(to,0,c)
    },()=>layout(w.p).rows[to].start)
  }
  function xAt(t) {
    const r=at({rows},t)
    return r?r.x+(t-r.start)/(r.end-r.start)*r.width:0
  }
  function tAt(e){
    const x=e.clientX-track.getBoundingClientRect().left
    const r=rows.find(r=>r.x+r.width>x)
    return r?clamp(r.start+(x-r.x)/r.width*(r.end-r.start),0,total):total
  }
  function build(){
    const l=layout(w.p)
    rows=l.rows;total=l.total
    const empty=!rows.length
    $('empty').hidden=!empty;$('track').hidden=empty;$('needle').hidden=empty
    $('scrub').max=total||1
    $('total').textContent='/ '+clock(total)
    $('counter').textContent=rows.length+' 个片段'
    for(const id of ['split','duplicate','del','zoomOut','zoomIn'])$(id).disabled=empty
    for(const id of ['ruler','segments','words','dubs'])$(id).replaceChildren()
    const style=getComputedStyle(rail)
    const base=Math.max(50,rail.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-1)
    scale=Math.max(base/(total||1),.25)*zoom
    let x=0
    for(const r of rows){
      r.width=Math.max(66,(r.end-r.start)*scale)
      r.x=x;x+=r.width
    }
    track.style.width=Math.round(Math.max(base,x))+'px'
    let prev=-100
    for(const r of rows){
      const {c,width,x,start,end,index}=r
      const b=button($('segments'),'segment'+(width<135?' short':''),'')
      b.draggable=true;b.style.left=x+'px';b.style.width=Math.max(8,width-4)+'px'
      const a=assets.get(c.source),mini=document.createElement('div')
      mini.className='mini'
      if(a)mini.style.backgroundImage='url("'+a.thumb+'")'
      else{
        const pic=canvas(160,90)
        paint(pic,w.p,c,0,null,true)
        mini.style.backgroundImage='url("'+pic.toDataURL('image/jpeg',.76)+'")'
      }
      const label=document.createElement('span'),detail=document.createElement('small')
      label.textContent=(index+1)+' · '+(c.title||a?.name||'标题页')
      detail.textContent=clock(length(c))+(c.speed!==1?' · '+c.speed+'×':'')
      b.title=label.textContent+'  '+detail.textContent
      b.append(mini,label,detail)
      b.onclick=e=>{
        w.seek(e.detail?clamp(tAt(e),start,Math.max(start,end-.001)):start)
        if(w.active==='title'&&c.kind!=='video')w.edits.loadCard()
        else if(w.active==='title'||w.active==='output')w.tab('edit')
      }
      b.ondblclick=()=>{w.seek(start);w.tab(c.kind==='video'?'edit':'title')}
      b.ondragstart=e=>{player.stop();drag=c.id;e.dataTransfer.setData('text/orbit-clip',drag);e.dataTransfer.effectAllowed='move'}
      b.ondragenter=()=>{if(drag&&drag!==c.id)b.classList.add('over')}
      b.ondragleave=b.ondragend=()=>b.classList.remove('over')
      b.addEventListener('dragend',()=>drag='')
      b.ondrop=e=>{
        b.classList.remove('over')
        if(drag&&e.dataTransfer.getData('text/orbit-clip')===drag){
          e.preventDefault();e.stopPropagation()
          move(rows.findIndex(r=>r.c.id===drag),index);drag=''
        }
      }
      r.el=b
      const step=Math.max(1,Math.floor(width/90))
      for(let k=0;k<step;k++){
        const xx=x+k*width/step
        if(xx-prev<58)continue
        const label=document.createElement('span')
        label.style.left=xx+'px';label.textContent=clock(start+k*(end-start)/step,(end-start)/step<1.9?1:0)
        $('ruler').appendChild(label);prev=xx
      }
    }
    for(const {cue,a,b} of eventsOf(w.p)){
      const text=lines(cue,w.p.mode,w.p.target)||cue[cue.original]||cue.zh||cue.en
      for(const [parent,label] of [['words',text],['dubs',assets.get(cue.voice)?.name]]){
        if(!label)continue
        const el=button($(parent),'event',label)
        el.style.left=xAt(a)+'px';el.style.width=Math.max(4,xAt(b)-xAt(a))+'px'
        el.onclick=e=>{
          e.stopPropagation();w.seek(a)
          w.tab(parent==='words'?'subs':'voice')
          if(parent==='words')w.lang.choose(cue.id)
        }
      }
    }
    selected=null
    display(clamp(player.pos,0,total),player.playing)
  }
  function display(t,running){
    $('time').textContent=clock(t)
    $('scrub').value=t;$('scrub').style.setProperty('--done',(total?100*t/total:0)+'%')
    if(state!==running){state=running;$('play').innerHTML=icon(running?'pause':'play')}
    const x=xAt(t)
    $('needle').style.left=x+'px'
    if(!manual){
      if(x<rail.scrollLeft)rail.scrollLeft=Math.max(0,x-32)
      if(x>rail.scrollLeft+rail.clientWidth-36)rail.scrollLeft=x-rail.clientWidth*.68
    }
    const row=at({rows},t)
    if(selected!==row){
      selected=row
      for(const r of rows)r.el.classList.toggle('selected',r===row)
      $('left').disabled=!row||row.index===0;$('right').disabled=!row||row.index===rows.length-1
      if(w.edits&&running)w.edits.selection()
    }
  }
  $('scrub').oninput=e=>w.seek(+e.target.value,false)
  $('scrub').onchange=()=>{w.lang.cursor();w.edits.estimate()}
  $('ruler').onpointerdown=e=>{
    e.preventDefault();manual=true;e.currentTarget.setPointerCapture(e.pointerId)
    w.seek(tAt(e),false)
  }
  $('ruler').onpointermove=e=>{if(manual)w.seek(tAt(e),false)}
  $('ruler').onlostpointercapture=()=>{manual=false;w.lang.cursor();w.edits.estimate()}
  for(const id of ['words','dubs'])$(id).onclick=e=>{w.seek(tAt(e));w.tab(id==='words'?'subs':'voice')}
  $('play').onclick=()=>player.play()
  $('screen').onclick=()=>{if(total)player.play()}
  $('prev').onclick=()=>{if(w.row)w.seek(rows[Math.max(0,w.row.index-1)].start)}
  $('next').onclick=()=>{if(w.row)w.seek(rows[w.row.index+1]?.start??total)}
  $('mute').onclick=()=>w.change(()=>w.p.muted=!w.p.muted)
  $('wide').onclick=()=>{
    const on=$('movie').classList.toggle('wide')
    $('wide').title=on?'退出放大':'放大预览'
    $('wide').innerHTML=icon(on?'close':'wide')
  }
  $('zoomIn').onclick=()=>{zoom=Math.min(24,zoom*1.6);build()}
  $('zoomOut').onclick=()=>{zoom=Math.max(.15,zoom/1.6);build()}
  $('split').onclick=()=>{
    if(w.change(()=>split(w.p,player.pos)))w.notify('已在 '+clock(player.pos,3)+' 拆分')
  }
  $('left').onclick=()=>move(w.row.index,w.row.index-1)
  $('right').onclick=()=>move(w.row.index,w.row.index+1)
  $('duplicate').onclick=()=>{
    const {index,c,end}=w.row
    w.change(()=>w.p.clips.splice(index+1,0,sliceClip(c,c.in,c.out)),end)
  }
  $('del').onclick=()=>{
    const {index,start}=w.row
    w.change(()=>w.p.clips.splice(index,1),start)
  }
  let width=0
  new ResizeObserver(()=>{
    if(rail.clientWidth&&width!==rail.clientWidth){width=rail.clientWidth;build()}
  }).observe(rail)
  return {build,display}
}
