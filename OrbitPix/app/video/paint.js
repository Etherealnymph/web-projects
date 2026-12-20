import {clamp,activeLines,sourceTime,length} from './timeline.js'

const gradient=(ctx,x,y,a,b,stops)=>{
  const g=ctx.createLinearGradient(x,y,a,b)
  stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c))
  return g
}
function disk(ctx,x,y,r,col){
  ctx.fillStyle=col
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
}
function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
// A layered, resolution-independent scene for the title page and the sample.
function vista(x,w,h,warm,t){
  const night=['#07152f','#193e71','#467ab1','#83adc4','#ffc3aa']
  const day=['#442260','#915691','#e78579','#ffae78','#ffdd96']
  const rnd=random(912),sx=w*(w<h?.66:.726),sy=h*(w<h?.27:.34),u=Math.min(w,h)
  x.fillStyle=gradient(x,0,0,0,h*.674,warm?day:night);x.fillRect(0,0,w,h)
  const halo=x.createRadialGradient(sx,sy,0,sx,sy,u*.46)
  halo.addColorStop(0,warm?'#ffdf8fab':'#ffddd7a3');halo.addColorStop(.46,'#ffdcd633');halo.addColorStop(1,'#ffa08e00')
  disk(x,sx,sy,u*.46,halo)
  for(let i=0;i<205;i++){
    const a=rnd(),b=rnd()
    x.globalAlpha=.12+.66*Math.abs(Math.sin(i+t*.42))
    disk(x,w*a,h*b*.46,(.22+rnd()**3)*u/680,'#fae8d8')
  }
  x.globalAlpha=1
  disk(x,sx,sy,u*.118,gradient(x,0,sy-u*.1,0,sy+u*.12,['#fffceb',warm?'#ffdf94':'#ffd3be']))
  for(let n=0;n<28;n++){
    const x0=w*((rnd()+t*.001)%1),y=h*(.25+.36*rnd()),len=w*(.04+.22*rnd())
    x.fillStyle=gradient(x,x0,y,x0+len,y,['#ffe4d200','#ffd0b747','#ffe8c900'])
    x.fillRect(x0,y,len,Math.max(1,u*rnd()*.0045))
  }
  const horizon=h*.692
  x.fillStyle=gradient(x,0,horizon,0,h,warm?['#ffb386','#ad5376','#29183b']:['#8ba7c4','#315188','#071530'])
  x.fillRect(0,horizon,w,h-horizon)
  for(let i=0;i<680;i++){
    const p=rnd(),a=rnd(),dx=(rnd()+rnd()-1)*(.06+p*.17)*w
    x.fillStyle='rgba(255,227,184,'+(.05+a*.43*(1-p))+')'
    x.fillRect(sx+dx+Math.sin(i+t*1.25)*u*.007,horizon+p*p*h*.3,u*(.003+rnd()*.038),Math.max(.5,u*.0025*a))
  }
  const mountains=warm?['#cd777d','#9c5273','#693565','#422455','#301c40','#201434']:['#787da0','#505f8a','#304574','#1c305e','#101e41','#07132a']
  for(let i=0;i<6;i++){
    const base=h*(.602+.045*i),phase=t*(.004+i*.002)
    const height=a=>h*(.04*Math.sin(a*6+i+phase)+.019*Math.cos(19*a+1.6*i+phase*3)+.014*Math.sin(43*a+i*9)
      +.008*Math.sin(a*102+phase*5)+.005*Math.cos(a*259+i)+.003*rnd())
    for(const right of [false,true]){
      const extent=(right?.355:.767)-i*(right?.065:.12)+(right?0:.012*Math.sin(i))
      const bx=right?w:0,side=right?-1:1
      x.fillStyle=mountains[i]
      x.beginPath()
      const y0=i<3?horizon:base+h*.016
      x.moveTo(bx,y0)
      for(let n=0;n<=240;n++){
        const k=n/240,a=extent*k
        const y=base+height(a)*(1-k*k)+h*(-.17-.025*i)*Math.pow(1-k,.85)+k*(y0-base)
        x.lineTo(bx+w*side*a,y)
      }
      x.lineTo(bx+side*w*(extent+.012),y0);x.closePath();x.fill()
      x.globalAlpha=.43
      for(let j=0;j<12;j++)x.fillRect(bx,y0+u*rnd()*.014,side*w*extent*rnd(),u*.0014)
      x.globalAlpha=1
    }
  }
  // A single sail, with its reflection directly beneath it.
  x.save()
  x.translate(sx-u*.06,h*.778+Math.sin(t*1.8)*h*.0015);x.scale(u/600,u/600)
  x.fillStyle=warm?'#381b36':'#131f40'
  x.beginPath();x.moveTo(-16,0);x.lineTo(18,-1);x.lineTo(11,4);x.lineTo(-10,4);x.fill()
  x.fillRect(1,-34,1,34);x.fillStyle='#fff2cf'
  x.beginPath();x.moveTo(-1,-33);x.lineTo(-13,-5);x.lineTo(0,-3);x.fill()
  x.beginPath();x.moveTo(4,-25);x.lineTo(4,-3);x.lineTo(12,-5);x.fill()
  x.restore()
  for(let i=0;i<8;i++){
    const a=w*(.48+rnd()*.145+t*.003),b=h*(.16+rnd()*.14),r=u*(.004+rnd()*.006),d=r*(.23+.6*Math.sin(t*2+i))
    x.beginPath();x.moveTo(a-r,b-d);x.quadraticCurveTo(a-r*.45,b-d,a,b+r*.21);x.quadraticCurveTo(a+r*.4,b-d,a+r,b-d)
    x.strokeStyle='#172347';x.lineWidth=Math.max(1,u/570);x.stroke()
  }
  x.fillStyle=gradient(x,0,h*.74,0,h,['#09112900','#070d25dc']);x.fillRect(0,h*.74,w,h*.26)
}
function cover(x,w,h,img,fit) {
  const iw=img.videoWidth||img.naturalWidth||img.width,ih=img.videoHeight||img.naturalHeight||img.height
  if(!iw||!ih)return
  const k=(fit==='cover'?Math.max:Math.min)(w/iw,h/ih)
  x.drawImage(img,(w-iw*k)/2,(h-ih*k)/2,iw*k,ih*k)
}
const font='"Microsoft YaHei UI","PingFang SC","Noto Sans CJK SC",system-ui,sans-serif'
function wrap(x,text,max,count){
  const rows=[]
  for(const raw of String(text||'').split('\n')){
    let line=''
    for(const word of raw.match(/[A-Za-z0-9'-]+[ ]?|./gu)||[]){
      if(line&&x.measureText(line+word).width>max){rows.push(line.trim());line=''}
      line+=word
    }
    if(line)rows.push(line.trim())
  }
  if(rows.length>count)rows[count-1]+='…'
  return rows.slice(0,count)
}
function title(x,w,h,c,t,progress){
  const u=Math.min(w,h),left=['sky','sun','photo'].includes(c.design),portrait=h>w
  if(!c.title&&!c.caption)return
  const a=left?w*.084:w/2,mid=h*(portrait&&left?.535:.486)
  if(left){
    x.fillStyle=gradient(x,0,0,portrait?0:w*.74,portrait?h:0,portrait?['#070d2000','#0b102665','#070d2000']:['#06112a80','#08112e00'])
    x.fillRect(0,0,w,h)
  }
  x.textAlign=left?'left':'center';x.textBaseline='middle'
  const size=u*(portrait?.095:.094)
  x.font='700 '+size+'px '+font
  const maxW=left&&!portrait?w*.58:w*.84
  const rows=wrap(x,c.title,maxW,4)
  const base=mid-Math.max(rows.length-1,0)*size*.58
  x.fillStyle=c.ink
  if(left){
    x.fillRect(a,base-size*.98,size*(.61+Math.min(1,t/2)*.45),Math.max(1,u*.005))
  }
  x.shadowColor='rgba(10,17,44,.3)';x.shadowBlur=u*.022;x.shadowOffsetY=u*.003
  rows.forEach((s,i)=>x.fillText(s,a,base+i*size*1.22,maxW))
  x.font='500 '+u*.039+'px '+font
  const words=wrap(x,c.caption,maxW,3)
  x.globalAlpha=.89
  words.forEach((s,i)=>x.fillText(s,a,base+size*(Math.max(rows.length-1,0)*1.22+1.04)+i*u*.052,maxW))
}
function subtitles(x,w,h,text,p){
  const size=clamp(Math.min(w,h)*p.subSize/100,1,w/7)
  x.textAlign='center';x.textBaseline='middle';x.font='650 '+size+'px '+font
  const rows=wrap(x,text,w*.876,6),dy=size*1.31
  const top=clamp(h*p.subY/100-(rows.length-1)*dy/2,dy,h-Math.max(1,rows.length)*dy)
  x.fillStyle=p.subColor;x.lineWidth=size*.111;x.strokeStyle='#070912ef';x.lineJoin='round'
  for(const [i,s] of rows.entries()){
    const y=top+i*dy
    if(p.subStyle==='shade'){
      const wid=Math.min(w*.88,x.measureText(s).width)+size*.82
      x.fillStyle='#020716ae';x.fillRect((w-wid)/2,y-dy/2,wid,dy+.25);x.fillStyle=p.subColor
    }else if(p.subStyle==='outline')x.strokeText(s,w/2,y,w*.88)
    else {x.shadowColor='#000c';x.shadowBlur=size*.17;x.shadowOffsetY=size*.052}
    x.fillText(s,w/2,y,w*.88)
  }
}
export function paint(canvas,p,c,dt,img=null,noText=false) {
  const x=canvas.getContext('2d',{alpha:false}),w=canvas.width,h=canvas.height
  x.save()
  x.fillStyle=c?.background||'#111b30';x.fillRect(0,0,w,h)
  if(!c){vista(x,w,h,false,0);x.restore();return}
  const t=sourceTime(c,dt)
  if(c.kind==='video'||c.kind==='image'){
    x.fillStyle='#080a10';x.fillRect(0,0,w,h)
    if(img)cover(x,w,h,img,c.fit==='auto'?p.fit:c.fit)
  }else if(c.design==='sky'||c.design==='sun'){
    vista(x,w,h,c.design==='sun',t)
  }else if(c.design==='bloom'){
    x.fillStyle=gradient(x,0,0,w,h,['#092257','#42459d','#a84f95']);x.fillRect(0,0,w,h)
    for(let i=0;i<32;i++){
      x.beginPath();x.ellipse(w*.84,h*.55,h*(.4+i*.019),h*.69,t*.057+i*.024,0,Math.PI*2)
      x.strokeStyle='#ffdfed36';x.lineWidth=h*.0016;x.stroke()
    }
  }
  if(c.kind!=='video')title(x,w,h,c,t,dt/length(c))
  x.restore()
  const text=noText?'':activeLines(p,c,t)
  if(text){x.save();subtitles(x,w,h,text,p);x.restore()}
}
