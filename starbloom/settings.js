'use strict';
const config={mode:'auto',font:'16',width:'regular',quality:'auto',speed:'1',sound:false,sign:true,motion:true};
try{Object.assign(config,JSON.parse(localStorage.getItem('Starbloom.v1')));}catch{}
const system=matchMedia('(prefers-color-scheme: dark)');
function appearance(){
  const r=document.documentElement;
  r.dataset.theme=config.mode==='auto'?(system.matches?'dark':'light'):config.mode;
  r.style.fontSize=config.font+'px';r.dataset.width=config.width;
}
function remember(){try{localStorage.setItem('Starbloom.v1',JSON.stringify(config));}catch{}}
appearance();system.addEventListener('change',appearance);
