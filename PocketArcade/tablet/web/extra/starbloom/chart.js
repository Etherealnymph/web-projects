'use strict';
Object.assign(SB,(()=>{
  const {V,distance}=SB;
  function waypoint(i,systems){
    if(i===5)return systems.gas.world.clone();
    if(i===6)return systems.moon.world.clone().add(new V(0,SB.moonRadius,0));
    return new V().fromArray(SB.places[i],1);
  }
  function chart(pos,systems,bridge){
    const entries=SB.places.map(([name],i)=>({name,point:waypoint(i,systems),act:'go'+i}));
    for(const o of systems.items)entries.push({name:o.name,point:o.world,act:'jump-'+o.id,body:o});
    if(bridge.found)entries.push({name:'鹊桥',point:bridge.location,act:'visit-qixi'});
    const center=systems.sun.world;
    const narrow=innerWidth<560,cx=narrow?216:320,cy=narrow?212:198,k=narrow?1:1.48;
    // Continuous radial compression preserves bearings across light years and local landmarks.
    const radius=d=>d<5000?62*Math.sqrt(d/5000):d<5e6?62+85*Math.log(d/5000)/Math.log(1000):
      147+40*Math.min(1,Math.log(d/5e6)/Math.log(2e4));
    function project(v){
      const p=v.clone().sub(center),angle=Math.atan2(p.z,p.x),r=radius(p.length());
      return [cx+k*r*Math.cos(angle),cy+r*Math.sin(angle)];
    }
    const rings=systems.items.filter(o=>o.planet).map(o=>
      '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+radius(o.r)*k+'" ry="'+radius(o.r)+'"/>').join('');
    const preview=systems.items.filter(o=>o.planet).map(o=>{
      const p=o.world.clone().sub(center),r=radius(o.r);
      const theta=Math.atan2(p.z/Math.cos(o.tilt),p.x);
      return `<circle data-planet="${o.name}" data-phase="${theta}" data-period="${o.days}" data-radius="${r}" r="5"><title>${o.name}</title></circle>`;
    }).join('');
    const labels=[],dots=[];
    for(const {point,act,name,body} of entries){
      if(body?.secondary||(body?.parent&&!body.planet)||act==='go5'||act==='go6')continue;
      const [x,y]=project(point);
      const color=body?.kind==='STELLAR'?'#ffdb99':body?'#8dc5ff':'#ffbce2';
      const w=name.length*14+10;
      let left=x>cx*1.35?x-w-8:x+9,top=y-8;
      for(let i=0;i<30;i++){
        if(top>=3&&top<cy*2-18&&!labels.some(([l,t,b])=>left<l+b&&left+w>l&&Math.abs(t-top)<17))break;
        top=y-8+(i%2===0?1:-1)*(1+(i>>1))*17;
      }
      labels.push([left,top,w]);
      dots.push(`<g data-act="${act}" tabindex="0" role="button" aria-label="瞬移至${name}" style="color:${color}">
        <path d="M${x},${y} L${left>x?left:left+w},${top+8}" stroke="currentColor" opacity=".45"/>
        <circle cx="${x}" cy="${y}" r="${body===systems.sun?6:3.7}" fill="currentColor"/>
        <text x="${left+4}" y="${top+13}">${name}</text></g>`);
    }
    const [x,y]=project(pos);
    const options=entries.slice(SB.places.length);
    options.sort((a,b)=>pos.distanceToSquared(a.point)-pos.distanceToSquared(b.point));
    return `<div class="starmap"><svg viewBox="0 0 ${2*cx} ${2*cy}" aria-label="日心全局星图">
      <g stroke="#afceff" opacity=".19" stroke-width=".85">${rings}</g>
      ${dots.join('')}
      <g class="forecast" data-k="${k}" data-x="${cx}" data-y="${cy}" opacity="0" fill="#85ffdf" stroke="#124f65" stroke-width="1" pointer-events="none">${preview}</g>
      <g transform="translate(${x},${y})" stroke="#76ffdc" pointer-events="none"><circle r="9"/><path d="M-14 0h7M7 0h7M0 -14v7M0 7v7"/></g>
    </svg><small>⊕ 你的位置　·　径向距离压缩　·　点名称瞬移</small></div>
    <label class="pace">公转预览<output for="ephemeris">当前时刻</output>
      <input type="range" id="ephemeris" min="0" max="1000" step="1" value="0"></label>
    <input type="search" id="destinationSearch" aria-label="查找天体或地标" placeholder="查找天体或地标" autocomplete="off">
    <p id="emptySearch" hidden>没有匹配的地点</p>
    <div class="destinations">${options.map(({point,name,act})=>
      `<button data-act="${act}">${name}<small>${distance(pos.distanceTo(point))}</small></button>`).join('')}</div>
    <p>距离和瞬移以当前时刻为准。八大行星采用平均轨道半径，天体大小和时间经过调整。只收录部分卫星与近邻恒星，黑洞和白洞为幻想地标。</p>`;
  }
  function previewOrbits(input){
    // Logarithmic sensitivity covers Mercury through Neptune on one dial.
    const days=Math.round(Math.expm1(input.value*Math.log(59801)/1000));
    const scope=input.closest('.sheet-body'),ghosts=scope.querySelector('.forecast');
    ghosts.setAttribute('opacity',days?1:0);
    for(const dot of ghosts.children){
      const {radius,period,phase}=dot.dataset,a=phase-days*SB.TAU/period;
      dot.setAttribute('cx',+ghosts.dataset.x+ghosts.dataset.k*radius*Math.cos(a));
      dot.setAttribute('cy',+ghosts.dataset.y+radius*Math.sin(a));
    }
    scope.querySelector('output').textContent=days?'绿点 · '+days+' 天后':'当前时刻';
  }
  return {chart,waypoint,previewOrbits};
})());
