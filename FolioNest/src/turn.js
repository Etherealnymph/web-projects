// Turn the original page in place. Reflowable text uses a column copy.
// Fixed documents keep the adjacent rendered page mounted instead. The
// containing block is measured once, so text never jumps when the gutter,
// display density or CSS container changes. No layout reads during a drag.
function boxFor(live,a=live.getBoundingClientRect()){
  const b=live.parentElement.getBoundingClientRect();
  return {left:(a.left-b.left)+'px',top:(a.top-b.top)+'px',width:a.width+'px',height:a.height+'px',right:'auto',bottom:'auto'};
}
// Keep one typeset copy, including the layout of all columns in this chapter.
// The hidden frame takes no input and is invalidated when layout or text changes.
export function primePage(live,frame,source){
  const cached=frame.firstElementChild;
  if(cached?.sourcePage===source)return cached;
  const article=source?.cloneNode(true);
  if(!article)return null;
  const preview=live.cloneNode(false);
  preview.classList.remove('words','oddLeaf','turning');
  preview.classList.add('turnCopy');
  preview.setAttribute('aria-hidden','true');
  preview.inert=true;
  preview.style.removeProperty('clip-path');preview.style.removeProperty('transform');
  article.classList.add('flowPage');
  preview.append(article);preview.sourcePage=source;
  Object.assign(frame.style,boxFor(live),{visibility:'hidden'});
  frame.replaceChildren(preview);
  return preview;
}
export function beginTurn(live,frame,preview,dir,kind,anchor){
  const wrap=frame.parentElement;
  const face=live.getBoundingClientRect(),box=boxFor(live,face);
  frame.style.visibility='visible';
  if(!preview){
    // A tall PDF may be scrolled partway down. Reveal the new sheet at the top.
    frame.style.top=(parseFloat(box.top)+wrap.parentElement.scrollTop)+'px';
    frame.style.marginBlock='0';
  }
  frame.style.zIndex=dir>0?'0':'3';
  const leaf=dir>0?live:(preview||frame);
  const overlay=document.createElement('div'),back=document.createElement('div'),shadow=document.createElement('div');
  overlay.className='foldRange';back.className='paperFold';shadow.className='paperCast';
  overlay.setAttribute('aria-hidden','true');
  Object.assign(overlay.style,box);
  if(!preview){
    overlay.style.setProperty('--page',getComputedStyle(live).backgroundColor);
    overlay.style.maxHeight=box.height;
  }
  if(kind==='curl'){wrap.append(overlay);overlay.append(shadow,back)}
  else leaf.classList.add('turning');
  let at=0,y=anchor,raf=0,ended=false;
  const pct=x=>(x*100).toFixed(2)+'%';
  const side=anchor<.5?-1:1;
  function paint(){
    raf=0;
    if(ended)return;
    const t=dir>0?at:1-at;
    if(kind!=='curl'){leaf.style.transform='translate3d('+pct(-t)+',0,0)';return}
    const bow=Math.sin(t*Math.PI);
    const edge=[],inside=[],outside=[];
    const slope=Math.max(-.55,Math.min(.55,side*.13+(y-.5)*.26+(anchor-y)*.74))*bow;
    // This is the front edge under the finger. The inner edge is the paper's
    // back face, and the cast shadow falls only on the incoming page.
    for(let j=0;j<=10;j++){
      const v=j*.1,dist=v-y;
      const x=1-t-slope*dist+.053*bow*dist*dist;
      const band=bow*(.09+.105*t+.034*side*dist);
      const line=' '+j*10+'%';
      edge.push(pct(x)+line);
      inside.unshift(pct(x-band)+line);
      outside.unshift(pct(x+.055*bow)+line);
    }
    leaf.style.clipPath='polygon(0 0,'+edge.join(',')+',0 100%)';
    back.style.clipPath='polygon('+edge.concat(inside).join(',')+')';
    back.style.background='linear-gradient('+(90-slope*34)+'deg, transparent '+pct(1-t-.25*bow)+', #0002 '+pct(1-t-.19*bow)+', #fff5 '+pct(1-t-.125*bow)+', transparent '+pct(1-t-.07*bow)+', #261d123d '+pct(1-t)+') var(--page)';
    shadow.style.clipPath='polygon('+edge.concat(outside).join(',')+')';
    shadow.style.opacity=String(.22*bow);
    shadow.style.background='linear-gradient('+(90-slope*30)+'deg,#171408 '+pct(.999-t)+',transparent '+pct(1-t+.061*bow)+')';
  }
  function update(amount,height){
    at=Math.max(0,Math.min(1,amount));
    y=Math.max(0,Math.min(1,height));
    if(!raf)raf=requestAnimationFrame(paint);
  }
  function follow(origin,e){
    // Pick up the edge gradually, then put the crease directly under the
    // pointer. Keep the gesture threshold independent from the visual edge.
    const span=Math.max(1,face.width);
    const travel=Math.max(0,(origin.x-e.clientX)*dir);
    const gap=dir>0?face.right-origin.x:origin.x-face.left;
    const pickup=1-Math.exp(-travel/Math.min(34,.068*span));
    update((travel+gap*pickup)/span,(e.clientY-face.top)/Math.max(1,face.height));
  }
  function clear(){
    if(ended)return;
    ended=true;cancelAnimationFrame(raf);
    leaf.style.removeProperty('clip-path');leaf.style.removeProperty('transform');
    leaf.classList.remove('turning');overlay.remove();
    if(preview)frame.style.visibility='hidden';
    else for(const k of ['visibility','z-index','top','margin-block'])frame.style.removeProperty(k);
  }
  function settle(commit,finish,automatic=false){
    cancelAnimationFrame(raf);
    const from=at,target=commit?1:0,begin=performance.now();
    const duration=(automatic?325:215)*Math.pow(Math.abs(target-from),.75);
    function tick(now){
      if(ended)return;
      const f=duration<14?1:Math.min(1,Math.max(0,(now-begin)/duration));
      at=from+(target-from)*(1-Math.pow(1-f,2.35));
      paint();
      if(f<1)raf=requestAnimationFrame(tick);
      else{clear();if(commit)finish()}
    }
    raf=requestAnimationFrame(tick);
  }
  paint();
  return {update,follow,clear,settle};
}

// A shared recognizer keeps PDF, slide and text gestures consistent. The
// direction is locked after the first meaningful horizontal movement.
export function dragOrigin(e,element){
  const rect=element.getBoundingClientRect(),now=performance.now();
  return {id:e.pointerId,x:e.clientX,y:e.clientY,t:now,rect,
          last:e.clientX,when:now,speed:0,anchor:(e.clientY-rect.top)/Math.max(1,rect.height)};
}
export function pullTurn(a,e,element,prepare){
  if(!a||a.id!==e.pointerId||a.vertical)return;
  const dx=a.x-e.clientX,dy=e.clientY-a.y,now=performance.now();
  if(!a.dir){
    if(Math.hypot(dx,dy)<5)return;
    if(Math.abs(dx)<Math.abs(dy)*1.12||getSelection()?.toString()||
      (e.pointerType==='mouse'&&e.target.closest('.flowPage')&&now-a.t>165)){
      a.vertical=true;return;
    }
    a.dir=dx>0?1:-1;
    a.fx=prepare(a.dir,a.anchor);
    if(!a.fx)return;
    element.classList.add('pulling');
    try{element.setPointerCapture(a.id)}catch{}
  }
  if(!a.fx)return;
  if(e.cancelable)e.preventDefault();
  const elapsed=now-a.when;
  if(elapsed>5){
    a.speed=elapsed>145?0:(a.last-e.clientX)*a.dir/elapsed;
    a.last=e.clientX;a.when=now;
  }
  a.fraction=Math.max(0,Math.min(1,a.dir*dx/Math.max(1,a.rect.width*.86)));
  if(a.fx.follow)a.fx.follow(a,e);
  else a.fx.update(a.fraction,(e.clientY-a.rect.top)/Math.max(1,a.rect.height));
}
export function finishPull(a,e){
  const dx=e.clientX-a.x,age=performance.now()-a.when;
  const fast=age<105&&a.speed>.44&&Math.abs(dx)>21;
  const back=age<90&&a.speed<-.35;
  a.fx?.settle((-dx*a.dir>0)&&!back&&(a.fraction>=.255||fast));
}
