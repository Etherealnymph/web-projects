'use strict';
const media=matchMedia('(prefers-color-scheme:dark)');
const prefs={theme:'auto',sound:true,width:'regular',font:'16',reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,best:0,stage:0,records:{},assist:false};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('FieldDrift.v2')));}catch{}
function style(){
  const r=document.documentElement;
  r.dataset.theme=prefs.theme==='auto'?(media.matches?'dark':'light'):prefs.theme;
  r.style.fontSize=prefs.font+'px';
  r.dataset.size=prefs.width;
}
function persist(){try{localStorage.setItem('FieldDrift.v2',JSON.stringify(prefs));}catch{}}
style();media.addEventListener('change',style);
