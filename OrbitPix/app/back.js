'use strict'
// The photograph is only ever used on the visible side. On the reverse we
// use a new colour field from the silhouette, class palettes and side seams.
const ReverseView=(()=>{
  const plate=(w,h)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;return c
  }
  const ctx=c=>c.getContext('2d',{willReadFrequently:true})
  async function segment(source){
    const k=Math.min(1,550/Math.max(source.width,source.height))
    const c=plate(Math.max(1,Math.round(k*source.width)),Math.max(1,Math.round(k*source.height)))
    ctx(c).drawImage(source,0,0,c.width,c.height)
    return PortraitNet.labels(c)
  }
  function keepPerson(source,net){
    const tiny=plate(net.width,net.height),m=ctx(tiny),alpha=m.createImageData(net.width,net.height)
    for(let i=0;i<net.matte.length;i++)alpha.data[4*i+3]=net.matte[i]
    m.putImageData(alpha,0,0)
    const c=plate(source.width,source.height),g=ctx(c)
    g.drawImage(source,0,0)
    g.globalCompositeOperation='destination-in'
    g.imageSmoothingQuality='high';g.drawImage(tiny,0,0,c.width,c.height)
    g.globalCompositeOperation='source-over'
    return c
  }
  const lerp=(a,b,t)=>a+(b-a)*t
  function statistics(pix,w,h,net){
    const classes=new Uint8Array(w*h)
    const info=Array.from({length:6},()=>({r:0,g:0,b:0,n:0,l:w,t:h,rgt:0,bm:0}))
    const rows=new Float32Array(h*5)
    for(let y=0;y<h;y++){
      let left=w,right=-1
      for(let x=0;x<w;x++){
        const i=y*w+x,p=4*i
        if(pix[p+3]<90)continue
        left=Math.min(left,x);right=x
        const tag=net?net.cat[Math.floor(y*net.height/h)*net.width+Math.floor(x*net.width/w)]:0
        classes[i]=tag
        const a=info[tag];a.r+=pix[p];a.g+=pix[p+1];a.b+=pix[p+2];a.n++
        a.l=Math.min(a.l,x);a.rgt=Math.max(a.rgt,x);a.t=Math.min(a.t,y);a.bm=Math.max(a.bm,y)
      }
      const r=5*y
      rows[r+3]=left;rows[r+4]=right
      if(left>right)continue
      // Sample the edges, never any pixels from central facial features or labels.
      const step=Math.max(2,Math.round((right-left)*.115))
      let n=0
      for(let x=left;x<=right;x++)if(x-left<step||right-x<step){
        const p=(y*w+x)*4
        if(pix[p+3]<160)continue
        n++
        for(let j=0;j<3;j++)rows[r+j]+=pix[p+j]
      }
      for(let j=0;j<3;j++)rows[r+j]/=Math.max(1,n)
    }
    const colour=(i,fallback)=>{const a=info[i];return a.n?[a.r/a.n,a.g/a.n,a.b/a.n]:fallback}
    return {classes,info,colour,rows}
  }
  function rearTexture(front,net){
    const w=front.width,h=front.height,frontPixels=ctx(front).getImageData(0,0,w,h).data
    const out=plate(w,h),g=ctx(out),im=g.createImageData(w,h),rgba=im.data
    const {info,classes,rows,colour}=statistics(frontPixels,w,h,net)
    const face=info[3],hair=info[1],hasHair=hair.n>face.n*.018
    const skin=colour(2,colour(3,[181,128,100]))
    const strands=hasHair?colour(1,[44,34,32]):skin
    const fabric=colour(4,colour(5,[72,88,108]))
    const cx=(face.l+face.rgt)/2
    const rx=Math.max(5,(face.rgt-face.l+1)*.62)
    const top=Math.min(face.t,hair.t),hh=Math.max(5,face.bm-top)
    const longHair=hasHair&&hair.bm>face.bm+hh*.24&&hair.n>face.n*.45
    const clad=info[4].n>face.n*.4
    const shoulder=longHair?Math.min(h-1,hair.bm):face.bm
    let seed=75
    for(let y=0;y<h;y++){
      const start=rows[5*y+3],end=rows[5*y+4]
      const band=[0,0,0]
      let total=0
      const radius=Math.max(3,Math.round(h*.029))
      for(let a=Math.max(0,y-radius);a<=Math.min(y+radius,h-1);a++)if(rows[a*5+4]>=rows[a*5+3]){
        const k=1-Math.abs(a-y)/(radius+1)
        total+=k;for(let j=0;j<3;j++)band[j]+=rows[5*a+j]*k
      }
      for(let j=0;j<3;j++)band[j]/=Math.max(.1,total)
      for(let x=0;x<w;x++){
        const i=y*w+x,p=4*i,o=4*(y*w+w-1-x)
        if(!(rgba[o+3]=frontPixels[p+3]))continue
        const u=(x-start)/Math.max(1,end-start)*2-1
        const v=(y-top)/hh,headX=(x-cx)/rx
        const tag=classes[i]
        seed=(Math.imul(1664525,seed)+1013904223)>>>0
        const noise=(seed/4294967296-.5)
        let col=band,amp=.995-.19*u*u+.078*Math.cos(4*u+1),spec=noise*3
        if(net){
          const scalp=tag===3||tag===1||
            (v<1&&Math.abs(headX)<.96&&tag!==4)||
            (longHair&&y<shoulder&&Math.abs(headX)<.90+.19*Math.sin(3*v))
          const neckline=1.18-.133*headX*headX
          if(!clad&&v>1.25&&tag===5){col=skin;amp=.97-.13*u*u}
          else if(scalp&&(tag===1||longHair||v<.87-.135*headX*headX+.017*Math.sin(14*headX)+noise*.017)){
            col=strands
            const t=headX/(.45+.55*Math.sqrt(Math.max(0,v)))+.11*Math.sin(v*5+headX*2)+.045*Math.sin(7*v+headX)+.01*Math.sin(40*headX+v*9)
            const glint=Math.exp(-Math.pow((v-.29-.09*headX*headX)*8,2))
            const strand=hasHair?Math.sin(43*t+2*Math.sin(t*6))*.046+Math.cos(121*t+v)*.036+Math.sin(283*t)*.045+Math.sin(177*t+Math.sin(v*23+t*4.8))*.04:0
            amp=clamp(1.14-.3*headX*headX-.28*v+glint*.18+strand,.48,1.48)
            spec+=hasHair?(glint*(11+strand*50)+4*Math.cos(t*16)+noise*3):3
          }else if(tag===3||(tag===2&&(!clad||Math.abs(u)>.84||v<neckline))||
              (v<neckline&&Math.abs(headX)<.53-.11*Math.max(0,v-.8))){
            col=skin
            amp=clamp(.97-.25*Math.exp(-Math.pow((v-.89)*8,2))-.13*u*u,.5,1.1)
          }else{
            col=fabric
            const folds=.042*Math.sin(14*u+2.3*Math.sin(v*3.2))+.025*Math.sin(28*u+v*3)
            const seam=Math.max(0,1-115*Math.abs(v-neckline))+
              .55*Math.max(0,1-28*Math.abs(Math.abs(u)-.76+.08*Math.cos(v*2.8)))+
              .32*Math.max(0,1-130*Math.abs(u))
            const shoulders=Math.exp(-Math.pow((v-1.24-.19*Math.abs(u))*4.2,2))
            amp=1.01-.28*u*u+folds-.22*seam+.19*shoulders
            if(tag===4)for(let j=0;j<3;j++)rgba[o+j]=(lerp(col[j],band[j],.12))*amp+spec
            if(tag===4)continue
          }
        }
        for(let j=0;j<3;j++)rgba[o+j]=col[j]*amp+spec
      }
    }
    g.putImageData(im,0,0)
    return out
  }
  async function infer(photo,method,remove,signal){
    const img=await Orbit.decode(photo.src)
    let front=plate(img.width,img.height),g=ctx(front)
    g.drawImage(img,0,0)
    let net=null
    if(method!=='object'){
      try{net=await segment(front)}
      catch(e){if(method==='portrait')throw Error('人像分割无法启动，请更新 WebView 或改用物品推测')}
      if(!net?.person){
        if(method==='portrait')throw Error('没有识别到清晰的人像，请换正面照，或使用物品模式')
        net=null
      }
    }
    check(signal)
    if(net)front=keepPerson(front,net)
    else if(remove){
      const mask=Orbit.plainMask(front)
      g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0,front.width,front.height)
      g.globalCompositeOperation='source-over'
    }
    const back=rearTexture(front,net)
    return {images:[{src:front.toDataURL('image/webp',.97),angle:photo.angle},
      {src:back.toDataURL('image/webp',.97),angle:norm(photo.angle+180),inferred:true}],
      label:net?'人像背影估算':'物品背面估算',person:!!net}
  }
  return {infer,plate,ctx,segment,keepPerson}
})()
