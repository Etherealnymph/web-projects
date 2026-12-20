'use strict';
const $=id=>document.getElementById(id),settings=document.querySelector('dialog');
const read=(k,def)=>{try{return JSON.parse(localStorage.getItem('extra.'+k))??def;}catch{return def;}};
const write=(k,v)=>{try{localStorage.setItem('extra.'+k,JSON.stringify(v));}catch{}};
const media=matchMedia('(prefers-color-scheme: dark)');
let cfg=read('config',{mode:'auto',font:16,width:540});
function apply(){
  const el=document.documentElement;
  let mode=cfg.mode;
  if(mode==='auto'){
    mode=media.matches?'dark':'light';
    try{if(window.parent!==window)mode=window.parent.document.documentElement.dataset.theme||mode;}catch{}
  }
  el.dataset.theme=mode;el.style.colorScheme=mode;el.style.fontSize=cfg.font+'px';el.style.setProperty('--width',cfg.width+'px');
}
for(const k of ['mode','font','width']){
  $(k).value=cfg[k];$(k).onchange=()=>{cfg[k]=$(k).value;write('config',cfg);apply();};
}
apply();media.addEventListener('change',apply);
$('gear').onclick=()=>settings.showModal();
$('done').onclick=()=>settings.close();
if(window.parent!==window){
  try{new MutationObserver(apply).observe(window.parent.document.documentElement,{attributes:true,attributeFilter:['data-theme']});}catch{}
}
