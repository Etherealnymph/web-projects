// The same projection is used by the satellite overview, fast travel and walking.
(function(E){
  const data=[
    ['北京',116.4,39.9],['天津',117.4,39],['河北',114.4,38],['山西',112,37.3],['内蒙古',111,43],
    ['辽宁',123,41.5],['吉林',126,43.8],['黑龙江',128,47],['上海',121.5,31.2],['江苏',119.2,33.2],
    ['浙江',120.1,29.1],['安徽',117,32],['福建',118,26],['江西',115.5,27.8],['山东',118.3,36.4],
    ['河南',113.5,34],['湖北',112,31],['湖南',112,27.6],['广东',113.3,23.6],['广西',108.2,23.5],
    ['海南',109.8,19.2],['重庆',107.1,29.7],['四川',103,30.7],['贵州',106.5,26.5],['云南',101,25],
    ['西藏',88,31.6],['陕西',109,35.5],['甘肃',103.6,36.2],['青海',96.3,35.3],['宁夏',106,37.6],
    ['新疆',85.6,41.9],['台湾',121,23.7],['香港',114.2,22.4],['澳门',113.5,22.2]
  ];
  const regions=data.map(([name,x,y])=>{
    const full=Object.keys(E.regions).find(k=>k.startsWith(name));
    return {name,x,y,full,towns:E.places.filter(q=>q.region===full)};
  });
  const earth=new Image();
  earth.src='../mini-world/assets/blue-marble-2048.png';
  E.openAtlas=function(panel,here,go,active,records={}){
    panel.innerHTML='<div class="geography"><div><canvas id="earth" width="1070" height="760" aria-label="全国漫游地图，点选任意落脚点"></canvas>'+
      '<div class="legend">● 地区城池　<span>◆ 精选城池</span>　◎ 当前位置　·　地图可自由选点</div></div>'+
      '<div class="atlasChoices"><input type="search" id="lookup" placeholder="搜索省份、城市或区县" aria-label="搜索地名"><div id="regions"></div>'+
      '<div id="atlasLinks"></div><div id="towns"></div><button id="toCityGate" hidden></button></div></div>'+
      '<div class="travelbar"><strong id="destination"></strong><button id="navigate">设为目的地</button><button id="visit">从这里出发</button><button id="visitCity" class="primary">进入城池</button></div>'+
      '<p>共 '+E.strongholds.length+' 个地点，含 40 座精选城市。地形和建筑按比例缩小并改编，城墙和基地为游戏设施。卫星底图 NASA Blue Marble，地名 modood、QWeather。'+
      (active?'当前行动正在进行，可设置目的地，结算后可快速前往。':'')+'</p>';
    const el=id=>panel.querySelector('#'+id);
    const canvas=el('earth'),ctx=canvas.getContext('2d'),list=el('regions'),towns=el('towns');
    const px=p=>(E.coordinates(p).lon-68)*1070/73,py=p=>(57-E.coordinates(p).lat)*760/55.5;
    let current,selection,filterText='';
    const dot=(q,r,col)=>{
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(px(q),py(q),r,0,7);ctx.fill();
    };
    function draw(){
      ctx.fillStyle='#132631';ctx.fillRect(0,0,1070,760);
      if(earth.naturalWidth){
        ctx.drawImage(earth,248/360*2048,33/180*1024,73/360*2048,55.5/180*1024,0,0,1070,760);
        ctx.fillStyle='rgba(3,16,27,.41)';ctx.fillRect(0,0,1070,760);
      }
      for(const p of E.places)dot(p,2.2,p.region===current?.full?'#ffe397':'#edfaff99');
      ctx.font='bold 18px Microsoft YaHei';ctx.textAlign='center';
      for(const r of regions){
        const p=E.project(r.x,r.y);
        if(['香港','澳门','天津','上海'].includes(r.name))continue;
        ctx.fillStyle='#081520cf';ctx.fillText(r.name,px(p)+1,py(p)+2);
        ctx.fillStyle='#e9f0f5';ctx.fillText(r.name,px(p),py(p));
      }
      for(const q of E.forts){
        ctx.save();ctx.translate(px(q),py(q));ctx.rotate(.785);
        ctx.fillStyle='#ffb457';ctx.fillRect(-5,-5,10,10);ctx.restore();
      }
      const associated=selectedFort(selection);
      if(associated){
        const corner={x:associated.x-E.half,z:associated.z-E.span};
        ctx.lineWidth=2;ctx.strokeStyle='#78eaff';
        ctx.strokeRect(px(corner),py(corner),px(associated)*2-2*px(corner),py(associated)-py(corner));
        dot(associated,3,'#78eaff');
      }
      if(here){
        ctx.lineWidth=3;ctx.strokeStyle='#a3f8ff';ctx.setLineDash([8,9]);
        ctx.beginPath();ctx.moveTo(px(here),py(here));ctx.lineTo(px(selection),py(selection));ctx.stroke();ctx.setLineDash([]);
        dot(here,7,'#6be8ff');ctx.beginPath();ctx.arc(px(here),py(here),15,0,7);ctx.stroke();
      }
      const x=px(selection),y=py(selection);
      dot(selection,6,'#ffc550');ctx.lineWidth=3;ctx.strokeStyle='#ffca65';ctx.beginPath();ctx.arc(x,y,14,0,7);ctx.stroke();
      ctx.font='bold 26px Microsoft YaHei';
      const w=ctx.measureText(selection.name).width+32,l=E.clamp(x,2+w/2,1068-w/2),t=E.clamp(y-66,3,707);
      ctx.fillStyle='#0d151ceb';ctx.fillRect(l-w/2,t,w,46);ctx.fillStyle='#ffe0a0';ctx.fillText(selection.name,l,t+31);
    }
    const selectedFort=q=>E.forts.includes(q)?q:E.strongholds[q.cityId];
    function select(q){
      selection=q;
      const direct=E.forts.includes(q);
      const fort=selectedFort(q);
      el('visit').hidden=direct&&q.source==null;
      el('destination').textContent=(fort?fort.name:q.name)+(fort?(E.coast(fort.id)?' · 双航母':'')+(records[fort.id]?' · 已解放':''):'')+
        (here?'　'+(E.distance(q,here)/1000).toFixed(2)+' km':'');
      el('visit').textContent=fort?'城郊漫游':here?'快速前往':'从这里出发';
      el('visit').classList.toggle('primary',!fort);
      el('toCityGate').hidden=direct||!fort;
      if(fort)el('toCityGate').textContent='前往'+fort.name+'南门 · 设为目的地';
      el('visitCity').hidden=!fort;
      el('visitCity').disabled=active;
      for(const b of towns.querySelectorAll('button'))b.classList.toggle('active',b.place===q);
      draw();
    }
    const matchesPlace=(p,t)=>p.name.includes(t)||!!E.strongholds[p.cityId]?.name.includes(t);
    function show(r,selected) {
      current=r;
      for(const el of list.children)el.classList.toggle('active',el.textContent===r.name);
      towns.textContent=r.full+'　';
      const choices=r.towns.filter(q=>r.full.includes(filterText)||matchesPlace(q,filterText));
      for(const q of choices){
        const b=document.createElement('button');b.textContent=q.name;b.place=q;b.onclick=()=>select(q);towns.append(b);
      }
      towns.scrollTop=0;select(selected||choices[0]||r.towns[0]);
    }
    const special={full:'远征营地与精选城市',name:'战役',towns:[E.hub,...E.forts]};
    function filter(q='',init=false){
      filterText=q;list.replaceChildren();
      const matches=regions.filter(r=>r.full.includes(q)||r.towns.some(t=>matchesPlace(t,q)));
      for(const r of matches) {
        const b=document.createElement('button');b.textContent=r.name;b.onclick=()=>show(r);list.append(b);
      }
      if(q&&special.towns.some(t=>t.source==null&&(t.name===q||t.name===q+'市')))matches.unshift(special);
      else if(!q||special.full.includes(q)||special.towns.some(t=>t.name.includes(q)))matches.push(special);
      if(matches.length){
        const local=init&&here&&E.around(here.x,here.z).forts.find(f=>E.extent(f,here)<110);
        const near=local?(E.places[local.source]||local):
          init&&here&&[...E.places,...special.towns].sort((a,b)=>E.distance(here,a)-E.distance(here,b))[0];
        show(near?regions.find(r=>r.full===near.region)||special:matches[0],near||null);
      }else {towns.textContent='未找到地名，请换一个关键词。';el('visitCity').hidden=el('toCityGate').hidden=true;}
      el('navigate').disabled=!matches.length;el('visit').disabled=active||!matches.length;
    }
    el('lookup').oninput=e=>filter(e.target.value.trim());
    el('toCityGate').onclick=()=>go(selectedFort(selection),false);
    el('visitCity').onclick=()=>go(selectedFort(selection),true);
    el('navigate').onclick=()=>go(selection,false);el('visit').onclick=()=>go(E.forts.includes(selection)?E.places[selection.source]||selection:selection,true);
    const tab=document.createElement('button');tab.textContent='远征营地与 40 座精选城池';tab.id='forts';
    tab.onclick=()=>{el('lookup').value='';filter();show(special);};
    el('atlasLinks').append(tab);
    canvas.onclick=e=>{
      const x=e.offsetX*1070/canvas.clientWidth,y=e.offsetY*760/canvas.clientHeight;
      const d=r=>Math.hypot(px(r)-x,py(r)-y);
      el('lookup').value='';filter();
      const fort=special.towns.find(q=>d(q)<8);
      if(fort){show(special,fort);return;}
      const p=[...E.places].sort((a,b)=>d(a)-d(b))[0];
      const q=d(p)<6?p:{...E.project(68+x*73/1070,57-y*55.5/760),name:'自选地点'};
      show(regions.find(r=>r.full===p.region),q);
    };
    earth.onload=draw;filter('',true);
  };
})(Ember);
