// The printed edge, folded back and shadow follow the same moving curve.
export function curlPage(el,reverse,anchor,done){
  const wrap=el.parentElement,fold=document.createElement('div'),shade=document.createElement('div');
  fold.className='paperFold';shade.className='paperCast';wrap.append(shade,fold);
  const side=anchor<.5?-1:1,front=[],back=[],glow=[];
  for(let j=0;j<=32;j++){
    const t=j/32,k=Math.sin(t*Math.PI),edge=[],inside=[],shadow=[];
    for(let i=0;i<=24;i++){
      const y=i/24,d=(y-.5)*side;
      const x=101-103*t-k*(21*d+6*Math.sin(y*Math.PI));
      const span=k*(10+20*t+13*(d+.5)+7*Math.sin(y*Math.PI));
      const pt=v=>v.toFixed(2)+'% '+(100*y).toFixed(2)+'%';
      edge.push(pt(x));inside.unshift(pt(x-span));shadow.push(pt(x+1+5*k));
    }
    front.push({clipPath:'polygon(0 0,'+edge.join(',')+',0 100%)'});
    back.push({clipPath:'polygon('+[...edge,...inside].join(',')+')',backgroundPosition:(104*t)+'% 50%',opacity:Math.min(1,k*8)});
    glow.push({clipPath:'polygon('+[...shadow,...edge.reverse()].join(',')+')',opacity:k*.22});
  }
  const opts={duration:480,direction:reverse?'reverse':'normal',easing:'cubic-bezier(.18,.52,.34,1)'};
  const a=el.animate(front,opts),b=fold.animate(back,opts),c=shade.animate(glow,opts);
  const clear=()=>{fold.remove();shade.remove();b.cancel();c.cancel();done()};
  a.onfinish=clear;
  return ()=>{a.cancel();clear()};
}
