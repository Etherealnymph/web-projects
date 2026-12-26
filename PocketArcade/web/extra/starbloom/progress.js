'use strict';
Object.assign(SB,(()=>{
  // Validate a complete snapshot before changing the live world.
  function readJourney(text,systems){
    const state=JSON.parse(text);
    const check=ok=>{if(!ok)throw Error('存档格式不正确或版本不兼容');};
    const number=(n,limit=2e11)=>Number.isFinite(n)&&Math.abs(n)<=limit;
    const vector=(v,len=3)=>Array.isArray(v)&&v.length===len&&v.every(x=>number(x));
    const body=id=>systems.items.find(o=>o.id===id);
    check(state?.format==='starbloom-journey'&&state.version===1);
    check(vector(state.pos)&&vector(state.angles,2)&&Math.abs(state.angles[1])<=Math.PI/2+.01);
    check(vector(state.clocks)&&state.clocks.every(x=>x>=0&&x<1e10));
    check(Number.isInteger(state.weather)&&Math.abs(state.weather)<=2147483648);
    check(['jade','peach','night'].includes(state.avatar));
    check(!state.anchor||body(state.anchor));
    if(state.cleared!==undefined)check(Array.isArray(state.cleared)&&state.cleared.length<=SB.earthPlaces.length&&state.cleared.every(id=>SB.earthIndex.has(id)));
    if(state.liberated!==undefined)check(Array.isArray(state.liberated)&&state.liberated.length<=SB.models.cities.length&&state.liberated.every(id=>SB.earthIndex.get(id)?.city));
    if(state.ground){
      if(state.ground.area!==undefined)check(state.ground.id==='ocean'&&SB.earthIndex.has(state.ground.area));
      check(SB.canLand(body(state.ground.id))&&state.anchor===state.ground.id);
      check(vector(state.ground.feet)&&state.ground.feet.every(x=>number(x,state.ground.area?5000:100)));
    }
    for(const site of [state.bridge,state.palace]){
      if(!site)continue;
      check(vector(site.p)&&vector(site.q,4)&&Math.abs(Math.hypot(...site.q)-1)<.001);
    }
    if(state.palace)check([0,1,2].includes(state.palace.index));
    const plots=state.buildings;
    check(plots&&typeof plots==='object'&&!Array.isArray(plots));
    for(const [id,list] of Object.entries(plots)){
      check(SB.canLand(body(id))&&Array.isArray(list)&&list.length<=100);
      const tiles=new Map();
      for(const place of list){
        check(place&&typeof place.type==='string'&&Object.hasOwn(SB.plans,place.type));
        check(place.angle===undefined||number(place.angle));
        check(number(place.x,100)&&number(place.z,100));
        if(SB.infrastructure[place.type]){
          const key=place.x+','+place.z;
          check(id!=='ocean'&&place.x%6===0&&place.z%6===0);
          check(place.type==='bridge'?tiles.get(key)==='river'&&[0,Math.PI/2].includes(place.angle):!tiles.has(key));
          tiles.set(key,place.type);
        }
      }
    }
    return state;
  }
  function downloadJourney(data){
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.download='Starbloom-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
    a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  return {readJourney,downloadJourney};
})());
