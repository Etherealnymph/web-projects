'use strict'
// Worker. Four sub-pixel regressors per gradient bin, fitted by scripts/train_sr.py.
const weights=new Float32Array(/*SR_WEIGHTS*/)
function enhance(src,w,h){
  const pitch=w+4,y0=new Float32Array(pitch*(h+4)),out=new Uint8ClampedArray(w*h*16)
  for(let y=-2;y<h+2;y++)for(let x=-2;x<w+2;x++){
    const p=4*(Math.min(h-1,Math.max(0,y))*w+Math.min(w-1,Math.max(0,x)))
    y0[(y+2)*pitch+x+2]=src[p]*.299+src[p+1]*.587+src[p+2]*.114
  }
  const residual=new Float32Array(4)
  for(let y=0;y<h;y++){
    if(y%64===0)self.postMessage({progress:y/h})
    for(let x=0;x<w;x++){
      const i=(y+2)*pitch+x+2,l=y0[i]
      let xx=0,xy=0,yy=0,min=l,max=l
      for(let j=-pitch;j<=pitch;j+=pitch)for(let k=-1;k<=1;k++){
        const b=i+j+k,gx=y0[b+1]-y0[b-1],gy=y0[b+pitch]-y0[b-pitch]
        xx+=gx*gx;yy+=gy*gy;xy+=gx*gy
        min=Math.min(min,y0[b]);max=Math.max(max,y0[b])
      }
      const theta=Math.floor((Math.atan2(2*xy,xx-yy)+Math.PI)*6/Math.PI)%12
      const strength=xx+yy,coherence=Math.sqrt((xx-yy)**2+4*xy*xy)/(strength+1)
      const bin=theta*9+(strength<1350?0:strength<24000?3:6)+(coherence<.38?0:coherence<.83?1:2)
      let a=100*bin
      residual.fill(0)
      for(let j=-pitch*2;j<=pitch*2;j+=pitch)for(let k=-2;k<=2;k++){
        const v=y0[i+j+k]-l
        residual[0]+=weights[a++]*v;residual[1]+=weights[a++]*v
        residual[2]+=weights[a++]*v;residual[3]+=weights[a++]*v
      }
      const px=4*(y*w+x)
      for(let sub=0;sub<4;sub++){
        const dx=(sub&1)?(x+1<w?4:0):(x?-4:0)
        const dy=(sub&2)?(y+1<h?4*w:0):(y?-4*w:0)
        const o=4*((y*2+(sub>>1))*w*2+x*2+(sub&1))
        const target=Math.min(max+3,Math.max(min-3,l+residual[sub]))
        const p0=9*src[px+3],p1=3*src[px+dx+3],p2=3*src[px+dy+3],p3=src[px+dy+dx+3]
        const sum=p0+p1+p2+p3
        out[o+3]=sum/16
        if(!sum)continue
        for(let c=0;c<3;c++)out[o+c]=(src[px+c]*p0+src[px+dx+c]*p1+src[px+dy+c]*p2+src[px+dy+dx+c]*p3)/sum
        const delta=(target-out[o]*.299-out[o+1]*.587-out[o+2]*.114)*Math.max(0,(sum-2500)/1580)
        out[o]+=delta;out[o+1]+=delta;out[o+2]+=delta
      }
    }
  }
  return out
}
// A sampled background is removed only where it is connected to an edge
// or to the user's chosen starting pixel. Interior whites are preserved.
function flood(src,w,h,tolerance,start){
  const n=w*h,queue=new Uint32Array(n),visited=new Uint8Array(n)
  const ink=[0,1,2].map(c=>{
    if(start!=null)return src[4*start+c]
    const edge=[]
    for(let i=0;i<w;i+=3)edge.push(src[4*i+c],src[4*(n-w+i)+c])
    for(let i=0;i<h;i+=3)edge.push(src[4*i*w+c],src[4*(i*w+w-1)+c])
    return edge.sort((a,b)=>a-b)[edge.length>>1]
  })
  let end=0
  function add(i){
    if(visited[i])return
    visited[i]=1
    const p=i*4
    const d=Math.sqrt(.3*(ink[0]-src[p])**2+.53*(ink[1]-src[p+1])**2+.17*(ink[2]-src[p+2])**2)
    if(d>tolerance&&src[p+3]>8)return
    queue[end++]=i
    src[p+3]*=Math.min(1,Math.max(0,(d/tolerance-.72)/.28))
  }
  if(start!=null)add(start)
  else{
    for(let i=0;i<w;i++){add(i);add(n-w+i)}
    for(let i=0;i<h;i++){add(i*w);add(i*w+w-1)}
  }
  for(let j=0;j<end;j++){
    const i=queue[j]
    if(i%w)add(i-1)
    if(i%w!==w-1)add(i+1)
    if(i>=w)add(i-w)
    if(i+w<n)add(i+w)
  }
  if(end===0||end>=n*.997)throw Error('没有区分出主体。请点选背景色或调节容差。')
  return src
}

// Inpaint only the painted pixels. Diffuse from the known boundary, then
// relax the interior using its four-neighbour discrete Laplace equation.
function repair(src,w,h,paint){
  const n=w*h,mask=new Uint8Array(n)
  let count=0
  for(let i=0;i<n;i++)if(paint[i]>3){mask[i]=1;count++}
  if(!count)throw Error('先涂抹需要修复的区域')
  if(count>=n*.72)throw Error('请缩小选区，保留足够的周边纹理')
  const order=new Uint32Array(count)
  let end=0
  function visit(i){
    if(mask[i]===1){order[end++]=i;mask[i]=2}
  }
  function around(i,f){
    const x=i%w
    if(x)f(i-1)
    if(x<w-1)f(i+1)
    if(i>=w)f(i-w)
    if(i<n-w)f(i+w)
  }
  for(let i=0;i<n;i++)if(mask[i]===1){
    const x=i%w
    if(x&&!mask[i-1]||x<w-1&&!mask[i+1]||i>=w&&!mask[i-w]||i<n-w&&!mask[i+w])visit(i)
  }
  const tmp=new Float32Array(4)
  for(let a=0;a<end;a++){
    const i=order[a],x=i%w
    tmp.fill(0)
    let weight=0
    for(let y=-2;y<=2;y++)for(let dx=-2;dx<=2;dx++){
      const j=i+y*w+dx
      if(x+dx<0||x+dx>=w||j<0||j>=n||mask[j]!==0)continue
      const k=1/(dx*dx+y*y)
      weight+=k
      for(let c=0;c<4;c++)tmp[c]+=k*src[j*4+c]
    }
    if(weight)for(let c=0;c<4;c++)src[i*4+c]=tmp[c]/weight
    mask[i]=0
    around(i,visit)
  }
  const passes=Math.min(75,Math.max(5,Math.round(13000000/count)))
  for(let a=0;a<passes;a++)for(let p=0;p<count;p++){
    const i=order[a%2?p:count-1-p],x=i%w,l=x?i-1:i,r=x<w-1?i+1:i,u=i<w?i:i-w,d=i<n-w?i+w:i
    for(let c=0;c<4;c++)src[i*4+c]=(src[l*4+c]+src[r*4+c]+src[u*4+c]+src[d*4+c])*.25
  }
  return src
}
self.onmessage=e=>{
  try{
    const {pixels,w,h,action,mask,tolerance,point}=e.data
    let out=pixels
    if(action==='sr')out=enhance(pixels,w,h)
    else if(action==='repair')out=repair(pixels,w,h,mask)
    else if(action==='cut')out=flood(pixels,w,h,tolerance,point)
    else if(action==='erase'){for(let i=0;i<mask.length;i++)out[4*i+3]*=1-mask[i]/255}
    else throw Error('未知操作')
    self.postMessage({pixels:out},[out.buffer])
  }catch(error){self.postMessage({error:error.message})}
}
