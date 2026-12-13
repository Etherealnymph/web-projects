// A separate, read-only gazetteer. Coordinates label regions on a low-resolution global mosaic.
(function(){
  const data=[
    ['北京',116.4,39.9],['天津',117.4,39],['河北',114.4,38],['山西',112,37.3],['内蒙古',111,43],
    ['辽宁',123,41.5],['吉林',126,43.8],['黑龙江',128,47],['上海',121.5,31.2],['江苏',119.2,33.2],
    ['浙江',120.1,29.1],['安徽',117,32],['福建',118,26],['江西',115.5,27.8],['山东',118.3,36.4],
    ['河南',113.5,34],['湖北',112,31],['湖南',112,27.6],['广东',113.3,23.6],['广西',108.2,23.5],
    ['海南',109.8,19.2],['重庆',107.1,29.7],['四川',103,30.7],['贵州',106.5,26.5],['云南',101,25],
    ['西藏',88,31.6],['陕西',109,35.5],['甘肃',103.6,36.2],['青海',96.3,35.3],['宁夏',106,37.6],
    ['新疆',85.6,41.9],['台湾',121,23.7],['香港',114.2,22.4],['澳门',113.5,22.2]
  ];
  const supplemental={'台湾省':['台北市','新北市','台中市','台南市','高雄市','桃园市','基隆市','新竹市','嘉义市'],
    '香港特别行政区':['香港岛','九龙','新界'],'澳门特别行政区':['澳门半岛','氹仔','路环']};
  const index={...window.Regions,...supplemental};
  const regions=data.map(([name,x,y])=>{
    const full=Object.keys(index).find(k=>k.startsWith(name));
    return {name,x,y,full,towns:index[full]};
  });
  const earth=new Image();
  earth.src='../mini-world/assets/blue-marble-2048.png';
  window.openAtlas=function(panel){
    panel.innerHTML='<div class="geography"><canvas id="earth" width="1070" height="760" aria-label="中国及周边卫星影像"></canvas><div><input type="search" id="lookup" placeholder="搜索省份、城市或区县" aria-label="搜索地名"><div id="regions"></div></div></div><p id="towns"></p><p>省级位置为示意点，部分地区仅列代表地名。底图 © NASA Blue Marble · 地名索引 modood。地理浏览与虚构战役独立。</p>';
    const canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d'),list=panel.querySelector('#regions');
    let current=regions[0];
    const px=r=>(r.x-68)*14.65,py=r=>(57-r.y)*13.7;
    function draw(){
      if(earth.naturalWidth){
        ctx.drawImage(earth,248/360*2048,33/180*1024,73/360*2048,55.5/180*1024,0,0,1070,760);
        ctx.fillStyle='rgba(3,16,27,.36)';ctx.fillRect(0,0,1070,760);
      }
      ctx.lineWidth=2;ctx.strokeStyle='#ffca65';ctx.font='bold 26px "Microsoft YaHei"';
      for(const r of regions) {
        ctx.fillStyle=r===current?'#ffb642':'#fff';ctx.beginPath();ctx.arc(px(r),py(r),r===current?8:5,0,7);ctx.fill();
      }
      const x=px(current),y=py(current);
      ctx.beginPath();ctx.arc(x,y,16,0,7);ctx.stroke();
      const w=ctx.measureText(current.full).width+32,l=Math.min(x+18,1070-w);
      ctx.fillStyle='#0d151ceb';ctx.fillRect(l,y-52,w,46);ctx.fillStyle='#ffe0a0';ctx.fillText(current.full,l+16,y-20);
    }
    function show(r) {
      current=r;
      for(const el of list.children)el.classList.toggle('active',el.textContent===r.name);
      panel.querySelector('#towns').textContent=r.full+'　'+r.towns.join(' · ');
      draw();
    }
    function filter(q=''){
      list.replaceChildren();
      const matches=regions.filter(r=>r.full.includes(q)||r.towns.some(t=>t.includes(q)));
      for(const r of matches) {
        const b=document.createElement('button');b.textContent=r.name;b.onclick=()=>show(r);list.append(b);
      }
      if(matches.length)show(matches[0]);else panel.querySelector('#towns').textContent='未找到地名，请换一个关键词。';
    }
    panel.querySelector('#lookup').oninput=e=>filter(e.target.value.trim());
    canvas.onclick=e=>{
      const x=e.offsetX*1070/canvas.clientWidth,y=e.offsetY*760/canvas.clientHeight;
      const d=r=>Math.hypot(px(r)-x,py(r)-y);
      show([...regions].sort((a,b)=>d(a)-d(b))[0]);
    };
    earth.onload=draw;filter();
  };
})();
