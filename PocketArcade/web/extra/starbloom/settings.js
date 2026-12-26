'use strict';
const config={avatar:'jade',poetry:true,mode:'auto',font:'16',width:'regular',quality:'auto',speed:'1',rideMode:'follow',rideSpeed:'8',animal:'1',people:'1',sound:false,sign:true,motion:true};
try{Object.assign(config,JSON.parse(localStorage.getItem('Starbloom.v1')));}catch{}
if(!['jade','peach','night'].includes(config.avatar))config.avatar='jade';
if(config.rideMode!=='free')config.rideMode='follow';
for(const [key,min,max] of [['speed',.25,8],['rideSpeed',0,30],['animal',0,4],['people',0,4]]){
  const n=Number(config[key]);config[key]=String(Number.isFinite(n)?Math.max(min,Math.min(max,n)):1);
}
const system=matchMedia('(prefers-color-scheme: dark)');
function appearance(){
  const r=document.documentElement;
  r.dataset.theme=config.mode==='auto'?(system.matches?'dark':'light'):config.mode;
  r.style.fontSize=config.font+'px';r.dataset.width=config.width;
}
function remember(){try{localStorage.setItem('Starbloom.v1',JSON.stringify(config));}catch{}}
appearance();system.addEventListener('change',appearance);
