/* North-up game layouts. These settings only affect newly generated geographic
   worlds. The earlier sandboxes keep their seeds, coordinates and save slots. */
(function(){
  'use strict';
  const MW=window.MW;
  const mapped=new Set(['forbidden','changan','uestc','zh1z','taiwan','japan','beijing','washington','tokyo','earth']);
  function changan(){
    // Historical reconstruction, 1:5. The outer city was approximately
    // 9721 by 8651 m. Ward sizes differ on either side of the imperial precinct.
    const features=[],rnd=MW.rng(60231),x=[-972,-807,-641,-473,-298,-149,0,149,298,473,641,807,972];
    const z=[-865,-734,-599,-467,-349,-233,-120,-10,98,208,318,427,534,642,754,865];
    const rect=(kind,x0,z0,x1,z1)=>features.push([kind,[x0,z0,x1,z0,x1,z1,x0,z1]]);
    for(const a of x.slice(1,-1)){
      const northern=Math.abs(a)<298?-349:-865;
      features.push([a===0?'avenue':'street',[a,northern,a,865]]);
      if(!a)for(const s of [-8,8])features.push(['avenue',[s,northern,s,865]]);
    }
    for(const a of z.slice(1,-1)){
      if(a< -349){
        for(const side of [-1,1])features.push(['street',[side*972,a,side*298,a]]);
      }else features.push([a===-349?'avenue':'street',[-972,a,972,a]]);
    }
    rect('quad',-292,-858,292,-358);
    // Outer wards, imperial offices and the palace precincts are distinct.
    // Central processional route, flanking courts and a wide forecourt.
    features.push(['avenue',[0,-855,0,-349]]);
    for(const side of [-1,1]){
      rect(5,side*296-2,-860,side*296+2,-352);
      for(const a of [102,198])features.push(['street',[a*side,-849,a*side,-350]]);
      for(const z of [-639,-529,-434])features.push(['street',[0,z,294*side,z]]);
      for(const x of [48,150,246])for(const z of [-824,-776,-710,-663,-498,-464,-404,-375]){
        if(x===48&&z< -640)continue;
        const cx=x*side;
        rect(5,cx-28,z-8,cx+28,z+8);
        rect(4,cx-35,z-9,cx-31,z+14);
        rect(4,cx+31,z-9,cx+35,z+14);
      }
      for(const z of [-580,-349]){
        rect(6,side*19,z-2,side*92,z+2);
        rect(6,side*112,z-2,side*189,z+2);
        rect(6,side*207,z-2,side*295,z+2);
      }
      for(const z of [-812,-762,-713,-661])rect(6,side*47-15,z-8,side*47+15,z+8);
    }
    features.push(['quad',[230,-865,230,-1080,291,-1140,291,-1337,610,-1337,610,-865]]);
    features.push(['avenue',[410,-1103,410,-865]]);
    features.push(['water',[348,-1257,393,-1271,453,-1253,517,-1258,532,-1220,488,-1193,428,-1208,377,-1194,340,-1218],
      [408,-1249,422,-1238,419,-1226,395,-1232]]);
    for(const side of [-1,1]){
      for(const z of [-921,-980,-1046,-1092,-1141]){
        const x=410+side*66;
        rect(6,x-19,z-9,x+19,z+9);
        rect(5,x-26,z-10,x-22,z+13);
      }
      for(const z of [-966,-1020,-1070])features.push(['street',[410,z,410+side*165,z]]);
    }
    for(const x of [325,380,440,508,558])rect(5,x-18,-1301,x+18,-1284);
    for(const z of [-1203,-1228,-1254])rect(7,298,z-8,330,z+8);
    rect('park',635,607,966,855);
    features.push(['water',[692,737,771,680,925,694,943,768,776,813,720,794]]);
    for(let i=0;i<x.length-1;i++)for(let j=0;j<z.length-1;j++){
      const X=x[i],Z=z[j],w=x[i+1]-X,h=z[j+1]-Z;
      if((i>=4&&i<8&&Z< -349)||(i>=10&&Z>=642))continue;
      if((i===2||i===9)&&(j===5||j===6)){
        rect('quad',X+8,Z+7,X+w-8,Z+h-7);continue;
      }
      rect('park',X+13,Z+11,X+w-13,Z+h-11);
      for(let n=0;n<3;n++)for(let m=0;m<2;m++){
        const px=X+w*(n+.5)/3,pz=Z+h*(m+.5)/2;
        const a=12+rnd()*5,b=6+rnd()*4;
        rect(4+Math.floor(5*rnd()),px-a,pz-b,px+a,pz+b);
      }
    }
    for(const side of [-1,1]){
      rect(7,side*972-3,-865,side*972+3,865);
      // Keep the gate openings clear of the outer rampart.
      const intervals=side<0?[[-972,-16],[16,393],[427,972]]:[[-972,-657],[-625,-16],[16,625],[657,972]];
      for(const [a,b] of intervals)rect(7,a,side*865-3,b,side*865+3);
    }
    return {features,limit:[1010,1355],scale:5};
  }
  const tang=changan();
  function prepare(meta){
    if(!mapped.has(meta.id))return false;
    const id=meta.id;
    meta.layoutId=id;meta.clearLots=[];
    if(id==='earth'){
      meta.terrain.elevation='terrarium-world';
      meta.geography.proceduralElevation=false;meta.maxY=9000;
      return true;
    }
    const data=MW.atlasStreets[id]||MW.atlasRelief[id]||tang;
    const city=['beijing','washington','tokyo'].includes(id);
    const [w,d]=data.limit;
    meta.bounds=meta.travelBounds=city?16384:w-2;
    meta.travelBoundsZ=city?16384:d-2;
    meta.mapBounds=city?4800:Math.max(w,d);
    meta.terrain={profile:id,baseHeight:3,chunkSize:256,radius:6,budget:3,nearRadius:2,cacheLimit:169,
      elevation:city?'mapzen-128':data.levels?'terrarium-region':'plan'};
    meta.geography={units:'metres',scale:data.scale||1,projection:id==='changan'?'historical':'local-equirectangular'};
    if(data.center)meta.geography.origin={lat:data.center[1],lon:data.center[0]};
    meta.waterLevel=.25;meta.fallbackY=-128;meta.maxY=480;meta.minY=-128;meta.drawDistance=1960;
    return true;
  }
  function generate(b,m){
    const w=b.w,map=w.terrain.map,id=m.layoutId;
    const result={labels:[],destinations:[],discoveries:[],pickups:[],vehicles:[],zones:[],killTarget:15};
    result.objective=({
      uestc:'从教学楼前往图书馆，再向东寻找田径场',
      zh1z:'探索教学区，向东南走到田径场',
      changan:'沿朱雀大街北行，探索东西两市与大明宫',
      forbidden:'从午门沿中轴向北，穿过三大殿前往御花园',
      beijing:'从天安门经过故宫，沿中轴线向北到景山',
      washington:'沿国家广场向西寻找倒影池与林肯纪念堂',
      tokyo:'从东京塔北上，经日比谷公园前往皇居外苑',
      japan:'探索日本列岛，按 P 选择城市或富士山',
      taiwan:'沿西部平原南下，再翻越中央山脉到东岸'
    })[id];
    const targets=[];
    function reserve(x,z,width,depth){
      m.clearLots.push([x,z,width,depth]);
    }
    function spot(name,x,z,description,approach=0,iconHeight=0){
      targets.push({name,x,z,description,approach});
      if(iconHeight)result.labels.push({text:name,x,z,y:iconHeight,color:0xffe3a3,width:Math.min(36,8+name.length*1.8)});
    }
    function place(name,lon,lat,description){
      const q=MW.Geography.toWorld(lat,lon,m.geography.origin),k=m.geography.scale;
      spot(name,Math.round(q.x/k),Math.round(q.z/k),description);
    }
    function school(name,x,z,width,depth,h,main=false){
      reserve(x,z,width+6,depth+14);
      b.modern(x,z,width,depth,3,h,{wall:id==='zh1z'?0xeee2cb:0xcabfa9,
        roof:id==='zh1z'?0xaa5941:0x607983,glass:0x60a3be,name,classroom:true});
      if(main)m.mainBuilding=[x+.5,z+.5];
      spot(name,x,z,'进入教学楼，左侧候梯，右侧走楼梯，讲台旁按 E 答题。',depth/2+7,h+8);
    }
    function monument(name,x,z,width,depth,gate=false){
      reserve(x,z,width+9,depth+12);
      if(gate)b.gate(x,z,width,depth,3,{h:12,towers:false});
      else b.hall(x,z,width,depth,3,{wall:0xa23926,roof:0xda9e36,doorName:name,columns:true});
      spot(name,x,z,'沿中轴线探索庭院与宫殿。',depth/2+12,26);
    }
    function palace(){
      const base=MW.atlasStreets.forbidden.center;
      const shift=MW.Geography.toWorld(base[1],base[0],m.geography.origin);
      const ox=Math.round(shift.x),oz=Math.round(shift.z);
      const axis=[[ '午门',8,430,70,16,true],['太和门',-1,265,48,18,true],
        ['太和殿',-7,51,54,26],['中和殿',-9,-14,22,22],['保和殿',-11,-73,40,16],
        ['乾清门',-16,-166,30,12,true],['乾清宫',-20,-267,42,18],
        ['交泰殿',-22,-304,16,14],['坤宁宫',-22,-336,38,14],['神武门',-27,-509,50,16,true]];
      for(const [name,x,z,a,d,g] of axis){
        monument(name,x+ox,z+oz,a,d,g);
      }
      spot('御花园',ox-24,oz-421,'内廷以北的园林。');
    }
    switch(id){
      case 'uestc':
        map.data.schools.forEach((row,i)=>school(...row,i===0));
        reserve(466,240,102,172);b.track(466,240,44,79,2);
        spot('东区田径场',466,240,'东部运动区，南面是球场。');
        spot('清水河畔',-184,364,'沿湖岸寻找连接教学区的林荫路。');
        spot('学知苑',145,-527,'北侧生活区。');
        spot('湿地公园',-322,-267,'图书馆北侧的绿地。');
        spot('湖心岛',-472,81,'从图书馆向西，沿步道看湖。');
        spot('电子科技博物馆',-393,108,'图书馆西侧。');
        break;
      case 'zh1z':
        map.data.schools.forEach((row,i)=>school(...row,i===0));
        reserve(140,175,110,172);b.track(140,175,45,78,2);
        spot('田径场',140,175,'教学区东南的环形跑道。');
        spot('球场',218,179,'田径场东侧。');
        spot('第一饭堂',29,-66,'教学区北侧。');
        spot('第二饭堂',-12,-154,'沿校园道路向北。');
        spot('体育馆',-128,-304,'校园西北侧。');
        break;
      case 'forbidden':
        palace();
        spot('东华门',360,208,'外朝东侧。');spot('西华门',-381,222,'外朝西侧。');
        break;
      case 'changan':
        monument('明德门',0,865,46,12,true);
        monument('朱雀门',0,-349,44,14,true);
        monument('承天门',0,-580,36,12,true);
        monument('太极宫 · 太极殿',0,-687,42,20);
        monument('两仪殿',0,-745,32,14);
        monument('甘露殿',0,-794,28,14);
        monument('丹凤门',410,-865,38,12,true);
        monument('大明宫 · 含元殿',410,-985,46,20);
        monument('宣政殿',410,-1045,38,18);
        monument('紫宸殿',410,-1097,34,18);
        spot('太液池',419,-1189,'大明宫后部的园池与岛屿。');
        monument('兴庆宫',841,-179,42,20);
        for(const side of [-1,1]){
          const x=557*side;
          spot(side<0?'西市':'东市',x,-121,'市内街巷交错，沿主街可抵达朱雀大街。');
          for(const s of [-1,1])for(const z of [-196,-158,-95,-51]){
            b.gableHouse(x+s*34,z,24,16,3,6,0xc6905e,0x634638);
            b.lanternString(x-17,z,x+17,z,10);
          }
        }
        reserve(392,507,64,64);b.pagoda(392,507,3,7,26);
        spot('大慈恩寺 · 大雁塔',392,507,'位于唐长安城东南部。',21,52);
        spot('曲江池',690,711,'城东南的园林水域。');
        break;
      case 'beijing':
        monument('天安门',-234,518,60,24,true);
        monument('端门',-244,333,56,24,true);
        palace();
        place('正阳门',116.39142,39.89876,'中轴线南段。');
        place('景山',116.39068,39.92444,'故宫北侧。');
        place('北海公园',116.38243,39.92728,'景山西侧。');
        place('天坛 · 祈年殿',116.40662,39.88224,'外城东南的坛庙。');
        place('钟鼓楼',116.38901,39.94184,'中轴线北端。');
        break;
      case 'washington':{
        const x=5,z=2;
        reserve(x,z,65,65);
        w.beginDetail('monument',x,3,z);
        for(let y=0;y<169;y++){
          const r=Math.max(0,Math.floor(y<153?8.38-y*.0126:6.45*(169-y)/16));
          b.fill(x-r,y+3,z-r,x+r,y+3,z+r,0xf1e9db,{jitter:0});
        }
        w.endDetail();
        spot('华盛顿纪念碑',x,z,'向西是倒影池与林肯纪念堂，向东是国家广场。',60,180);
        place('林肯纪念堂',-77.05018,38.88928,'国家广场西端。');
        place('国会大厦',-77.00902,38.88981,'国家广场东端。');
        place('杰斐逊纪念堂',-77.03654,38.88139,'潮汐湖以南。');
        place('史密森城堡',-77.02612,38.88817,'国家广场南侧。');
        place('波托马克河岸',-77.05295,38.8879,'沿河岸步道向北漫游。');
        break;
      }
      case 'tokyo':{
        const x=-990,z=1380;
        reserve(x,z,83,83);
        w.beginDetail('tower',x,3,z);
        const levels=MW.towerLevels||[[0,39],[150,8],[250,3.5],[293,1]];
        for(let j=1;j<levels.length;j++){
          const [y0,r0]=levels[j-1],[y1,r1]=levels[j];
          for(let y=y0;y<y1;y++){
            const r=Math.round(MW.lerp(r0,r1,(y-y0)/(y1-y0)));
            for(const a of [-1,1])for(const c of [-1,1])b.set(x+a*r,y+3,z+c*r,0xdb532a,0);
          }
        }
        for(const [y,r]of [[150,17],[250,8]])b.fill(x-r,y-2,z-r,x+r,y+6,z+r,0x9fc1cd,{jitter:0});
        b.fill(x,296,z,x,335,z,0xefefe7,{jitter:0});w.endDetail();
        spot('东京塔',x,z,'芝公园一带的红白铁塔。',108,348);
        place('东京站',139.76607,35.68245,'皇居以东的交通枢纽。');
        place('皇居外苑',139.7568,35.67915,'皇居东南侧的开放空间。');
        place('银座',139.7652,35.67169,'沿街道向南通往新桥。');
        place('日比谷公园',139.75527,35.67353,'皇居外苑南侧。');
        place('滨离宫',139.7639,35.65949,'东京湾边的庭园。');
        place('浅草',139.79666,35.71477,'隅田川西岸。');
        break;
      }
      case 'taiwan':
      case 'japan':{
        const sites=id==='japan'?
          [['东京',139.76,35.68],['富士山',138.7274,35.3606],['大阪',135.5,34.69],['京都',135.76,35.01],
            ['札幌',141.35,43.06],['仙台',140.87,38.27],['广岛',132.46,34.39],['松山',132.77,33.84],
            ['福冈',130.4,33.59],['鹿儿岛',130.56,31.59],['那霸',127.68,26.21]]:
          [['台北',121.56,25.04],['基隆',121.74,25.13],['新竹',120.97,24.8],['台中',120.68,24.14],
            ['台南 · 安平',120.16,23.001],['高雄',120.31,22.63],['屏东',120.49,22.67],
            ['台东',121.14,22.76],['花莲',121.6,23.98],['玉山',120.957,23.47],['澎湖',119.57,23.57]];
        for(const [name,lon,lat] of sites)place(name,lon,lat,'区域缩尺地图，城镇仅展示位置与示意建筑。');
        break;
      }
    }
    map.finalize();
    function clear(x,z,r=.69){
      if(Math.abs(x)>m.travelBounds-r||Math.abs(z)>m.travelBoundsZ-r||map.water(x,z)||map.structure(x,z,r))return false;
      const y=w.terrainGroundAt(x,z);
      if(y<1.7||w.collidesBox(x,y+.07,z,r,2.15,true)||w.collidesBox(x,y+.065,z,.35,1.78))return false;
      return !b.elevators.some(e=>Math.abs(x-e.x)<2+r&&Math.abs(z-e.z)<2+r);
    }
    function approach(x,z,min=0,room=.69){
      for(let i=min;i<=160;i+=i<15?1:3){
        const n=i?Math.max(12,Math.ceil(i*1.6)):1;
        for(let j=0;j<n;j++){
          const a=j/n*Math.PI*2,px=Math.round(x+Math.sin(a)*i),pz=Math.round(z+Math.cos(a)*i);
          if(clear(px,pz,room))return {x:px,z:pz,y:w.terrainGroundAt(px,pz)};
        }
      }
      return null;
    }
    for(const item of targets){
      const q=approach(item.x,item.z+item.approach);
      if(!q)continue;
      const {x,z,y}=q;
      const yaw=Math.atan2(x-item.x,z-item.z);
      result.destinations.push({...item,x,z,y,yaw,geo:true,anchor:[item.x,item.z]});
      result.discoveries.push({x,z,y,name:item.name,id:id+'-geo-'+result.destinations.length,r:7,text:item.description});
      if(result.zones.length<3)result.zones.push({name:item.name,x,z,r:10,enemy:true});
      if(map.country){
        result.labels.push({text:item.name,x,z,y:y+16,width:19,color:0xffdc99});
      }
    }
    const start=result.destinations[0];
    result.spawn=[start.x,start.y+.09,start.z];
    result.spawnYaw=start.yaw;
    result.spawnPitch=id==='tokyo'||id==='washington'?.31:-.04;
    const occupied=[start];
    for(const [i,type] of ['car','drone',...(map.country||map.city?['jet']:[])].entries()){
      const p=approach(start.x+(i%2?-1:1)*(8+6*i),start.z+4+i*4,0,2.4);
      if(!p||occupied.some(v=>Math.hypot(v.x-p.x,v.z-p.z)<5))continue;
      occupied.push(p);result.vehicles.push({x:p.x,z:p.z,type});
    }
    if(map.country||id==='tokyo'){
      const s=result.destinations.find(v=>['高雄','东京','滨离宫'].includes(v.name))||start;
      outer:for(let r=10;r<790;r+=7)for(let j=0;j<48;j++){
        const x=s.x+Math.sin(j*.131)*r,z=s.z+Math.cos(j*.131)*r;
        if(w.terrainGroundAt(x,z)>-1||!map.water(x,z))continue;
        if(![[-5,0],[5,0],[0,-5],[0,5]].every(([a,c])=>map.water(x+a,z+c)))continue;
        const q=approach(x,z);
        if(q&&Math.hypot(x-q.x,z-q.z)<28){
          result.vehicles.push({type:'boat',x,z});
          result.destinations.push({...q,name:'水岸 · 游艇',geo:true,yaw:Math.atan2(q.x-x,q.z-z)});
          break outer;
        }
      }
    }
    for(const [i,q] of result.destinations.entries()){
      const p=approach(q.x+3,q.z+2);
      if(p)result.pickups.push({item:['backpack3','medkit','armor','backpack2'][i%4],x:p.x,y:p.y+.75,z:p.z});
    }
    result.advanced={base:[start.x,start.z],rail:[]};
    return result;
  }

  // Furnish the gaps in the source data without scattering a second street grid
  // over a real street, water body, building or entrance.
  function furnish(d){
    const world=d.world,map=world.terrain.map,m=world.meta,id=m.id,rnd=d.random;
    const exclusion=[...m.destinations,...m.vehicles,...m.pickups,...m.doors.filter(v=>!v.interior)];
    function open(x,z,r){
      if(Math.abs(x)>m.travelBounds-r||Math.abs(z)>m.travelBoundsZ-r||
          map.water(x,z)||map.onRoad(x,z,r)||map.structure(x,z,r)||
          map.reserved.some(a=>Math.abs(a[0]-x)<a[2]/2+r&&Math.abs(a[1]-z)<a[3]/2+r)||
          exclusion.some(q=>(x-q.x)**2+(z-q.z)**2<(5+r)**2))return false;
      return !world.topBlock(x,z)&&!d.contact(x,0,z,r,220)&&world.terrainGroundAt(x,z)>1.35;
    }
    if(map.country){
      for(const dest of m.destinations){
        if(!dest.anchor||['玉山','富士山'].includes(dest.name))continue;
        for(let i=0;i<170;i++){
          const x=dest.x+rnd()*116-58,z=dest.z+rnd()*116-58;
          if(!open(x,z,4))continue;
          const y=world.terrainGroundAt(x,z),h=3+rnd()*12;
          d.add('building',x,y-.5,z,4.8,h,5);
          d.solid(x,y-.5,z,4.8,h,5);
        }
      }
    }
    const rows=map.features.filter(f=>['lane','street','avenue','path'].includes(f.kind));
    for(let i=0;i<Math.min(5200,rows.length*7);i++){
      const f=rows[Math.floor(rnd()*rows.length)],a=f.rings[0];
      const j=2+2*Math.floor(rnd()*(a.length/2-1)),x=a[j-2],z=a[j-1];
      const dx=a[j]-x,dz=a[j+1]-z,L=Math.hypot(dx,dz);
      if(L<4)continue;
      const t=rnd(),offset=({avenue:9.1,street:6,lane:4.2,path:3}[f.kind])*(rnd()<.5?-1:1);
      const px=x+t*dx+dz/L*offset,pz=z+t*dz-dx/L*offset;
      if(!open(px,pz,1.23))continue;
      const choice=map.antique?['pine','planter','canopy','bench']:['canopy','pole','bench','bicycle','planter','bin'];
      d.add(choice[i%choice.length],px,world.terrainGroundAt(px,pz),pz);
    }
    const green=map.features.filter(f=>f.kind==='park'||f.kind==='quad');
    const [ew,ns]=map.data.limit;
    const sites=green.length?green:null;
    for(let i=0;i<90000&&d.count<11000;i++){
      const f=sites&&i%4?sites[Math.floor(rnd()*sites.length)]:null;
      const x=f?f.x0+rnd()*f.w:(rnd()*2-1)*ew,z=f?f.z0+rnd()*f.d:(rnd()*2-1)*ns;
      if(f&&!map.inside(f,x,z))continue;
      if(!open(x,z,.95))continue;
      const y=world.terrainGroundAt(x,z);
      // Leave the stone courts on the palace axis open.
      if((id==='forbidden'&&Math.abs(x)<87&&z>-377&&z<465)||
         (id==='beijing'&&Math.abs(x+265)<87&&z>-861&&z<580))continue;
      const tree=rnd()<(map.country?.8:map.antique?.25:.45);
      d.add(tree?(rnd()<.45?'pine':'canopy'):'meadow',x,y-.054,z,.65+rnd()*.62);
    }
  }
  MW.Layouts={prepare,generate,furnish,tang,has:id=>mapped.has(id)};
})();
