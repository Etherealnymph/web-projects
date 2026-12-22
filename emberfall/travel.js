// Continuous world in game metres. Gazetteer locations are approximate, scenery is procedural.
(function(E){
  'use strict';
  const {sin,cos,abs,max,min,floor,round,sqrt,hypot}=Math;
  const scale=24;
  const project=(lon,lat)=>({x:(lon-100)*480*scale,z:(40.7-lat)*560*scale});
  const coordinates=({x,z})=>({lon:100+x/480/scale,lat:40.7-z/560/scale});
  const smooth=t=>{t=E.clamp(t,0,1);return t*t*(3-2*t);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const dem=Uint8Array.from(atob(E.elevation),ch=>ch.charCodeAt(0));
  function elevation(x,z){
    const {lon,lat}=coordinates({x,z});
    let v=((90-lat)*512/180%1024+1024)%1024;
    const u=(((lon+180)*1024/360+(v>512?512:0))%1024+1024)%1024;
    if(v>512)v=1024-v;
    const j=min(511,floor(v)),i=floor(u),k=i+j*1025;
    const sample=n=>dem[n]?4+((dem[n]-1)/2.8)**2*.025:-8;
    return mix(mix(sample(k),sample(k+1),u-i),mix(sample(k+1025),sample(k+1026),u-i),v-j);
  }
  const tileX=x=>floor((x+80)/160),tileZ=z=>floor(z/160);
  const bins=new Map(),key=(i,j)=>i*100000+j;
  const empty={towns:[],roads:[],rivers:[],forts:[],houses:[]};
  // Store fort footprints eight tiles at a time. A visit never needs to
  // allocate all of the individual streets, houses or troops in the country.
  const districts=new Map();
  function around(x,z){
    const i=tileX(x),j=tileZ(z),local=bins.get(key(i,j));
    if(local?.forts)return local;
    const district=districts.get(key(floor(i/8),floor(j/8)))||empty;
    if(!local)return district;
    local.forts=district.forts;
    return local;
  }
  function index(type,item,a,b,pad){
    for(let i=tileX(min(a.x,b.x)-pad);i<=tileX(max(a.x,b.x)+pad);i++)
      for(let j=tileZ(min(a.z,b.z)-pad);j<=tileZ(max(a.z,b.z)+pad);j++){
        const k=key(i,j);
        if(!bins.has(k))bins.set(k,{towns:[],roads:[],rivers:[],houses:[]});
        bins.get(k)[type].push(item);
      }
  }
  function segment(type,a,b,pad=14){
    const dx=b.x-a.x,dz=b.z-a.z;
    const n=Math.ceil(max(abs(dx),abs(dz))/280)||1;
    for(let i=0;i<n;i++){
      const u={x:a.x+dx*i/n,z:a.z+dz*i/n},v={x:a.x+dx*(i+1)/n,z:a.z+dz*(i+1)/n};
      index(type,{a:u,b:v,dx:dx/n,dz:dz/n,inv:n*n/(dx*dx+dz*dz||1)},u,v,pad);
    }
  }
  function nearest(lines,x,z){
    let d=1e8;
    for(const {a,dx,dz,inv} of lines){
      const t=E.clamp(((x-a.x)*dx+(z-a.z)*dz)*inv,0,1);
      d=min(d,(x-a.x-t*dx)**2+(z-a.z-t*dz)**2);
    }
    return sqrt(d);
  }
  // Generalised river courses with local bends. They do not set movement limits.
  for(const course of [
    [[91,33.5],[96,33],[99,29],[100.3,26.8],[102,26.5],[104.7,28.8],[106.5,29.6],[109.4,31],[111.3,30.7],[112.4,30.2],[113.2,29.5],[114.3,30.6],[116,29.7],[117,30],[118.8,32.1],[120,32.1],[122.6,31.4]],
    [[96,35],[99.4,34.8],[102,33.6],[100,36],[103.8,36.1],[106.3,38.5],[106.8,40.8],[109,40.7],[111.3,40.1],[110.5,34.7],[113.7,34.9],[115,35],[117,36.7],[119.4,37.8]],
    [[103,25.5],[105,25],[107,24.7],[109,23.8],[110.7,23.5],[112.5,23.1],[113.6,22.1]],
    [[124,52],[125.4,49.3],[124.7,45.3],[126.7,45.8],[129.5,46.8],[132.4,47.8]]
  ]){
    let last;
    for(const [lon,lat] of course){
      const b=project(lon,lat);
      if(last){
        const a=last,n=Math.ceil(E.distance(a,b)/45);
        for(let i=1;i<=n;i++){
          const t=i/n,bend=sin(t*Math.PI)*17;
          const p={x:mix(a.x,b.x,t)+bend*sin(i*.61),z:mix(a.z,b.z,t)+bend*cos(i*.75)};
          segment('rivers',last,p,54);last=p;
        }
      }
      last=b;
    }
  }
  const places=[];
  for(const [region,entries] of Object.entries(E.regions))for(const [name,[lon,lat]] of Object.entries(entries)){
    const home=project(lon,lat);
    const q={...home,region,name,lon,lat,id:places.length};
    // Separate nearby labels in dense urban areas, leaving room for their streets.
    for(let n=1;places.some(p=>E.distance(p,q)<48)||(abs(q.x)<450&&abs(q.z)<370);n++){
      q.x=home.x+round(24*sqrt(n)*cos(n*2.4));q.z=home.z+round(24*sqrt(n)*sin(n*2.4));
    }
    q.y=max(4,elevation(q.x,q.z));
    places.push(q);index('towns',q,q,q,150);
  }
  // Fictional city centres occupy complete terrain tiles, clear of named towns.
  // Leave the existing straight inter-town routes free of new city walls.
  const corridors=[];
  for(const a of places)for(const b of places){
    if(a.id>=b.id||min(abs(a.x-b.x),abs(a.z-b.z))>40||E.distance(a,b)>13500)continue;
    corridors.push([min(a.x,b.x),max(a.x,b.x),min(a.z,b.z),max(a.z,b.z)]);
  }
  const strongholds=[];
  function buildCity(h,id){
    const c=E.campaigns[id],coastal=E.coast(id);
    const q={id,name:c.name,source:c.source};
    for(let n=0;;n++){
      const d=640*sqrt(n);
      q.x=160*round((h.x+d*cos(n*2.4))/160);
      q.z=80+160*floor((h.z+d*sin(n*2.4))/160);
      const cy=q.z-E.half;
      if(max(abs(q.x),abs(cy))<3490)continue;
      if(places.some(p=>abs(p.x-q.x)<2860&&p.z>q.z-5440&&p.z<q.z+(coastal?1200:320)))continue;
      if(corridors.some(([x0,x1,z0,z1])=>x0<q.x+2710&&x1>q.x-2710&&z0<q.z+(coastal?1090:170)&&z1>q.z-5290))continue;
      if(strongholds.some(p=>abs(p.x-q.x)<5880&&abs(p.z-q.z)<6520))continue;
      break;
    }
    q.y=max(14,elevation(q.x,q.z));
    strongholds.push(q);
    const ix=floor(tileX(q.x)/8),iz=floor(tileZ(q.z)/8);
    for(let i=ix-3;i<=ix+3;i++)for(let j=iz-5;j<=iz+2;j++){
      const k=key(i,j);
      if(!districts.has(k))districts.set(k,{...empty,forts:[]});
      districts.get(k).forts.push(q);
    }
    return q;
  }
  const forts=E.cities.map((c,id)=>{
    const p=places.find(q=>q.name===c.name);
    if(!p&&!Number.isFinite(c.lon))throw Error('地名缺少坐标 '+c.name);
    if(p){p.cityId=id;c.source=p.id;}
    return buildCity(p?{x:p.x,z:p.z-(E.coast(id)?1360:560)}:project(c.lon,c.lat),id);
  });
  // Do not infer seaports from inland lakes on the coarse elevation grid.
  const shore=new Set(('滨海新区 唐山市 秦皇岛市 沧州市 丹东市 锦州市 营口市 盘锦市 葫芦岛市 '+
    '浦东新区 金山区 奉贤区 崇明区 南通市 连云港市 盐城市 宁波市 温州市 嘉兴市 舟山市 台州市 '+
    '福州市 莆田市 泉州市 漳州市 宁德市 东营市 烟台市 潍坊市 威海市 日照市 滨州市 '+
    '广州市 珠海市 汕头市 江门市 湛江市 茂名市 惠州市 汕尾市 阳江市 东莞市 中山市 潮州市 揭阳市 '+
    '北海市 防城港市 钦州市 三沙市 儋州市 琼海市 文昌市 万宁市 东方市 澄迈县 临高县 昌江黎族自治县 陵水黎族自治县 乐东黎族自治县 '+
    '新北市 台中市 台南市 桃园市 基隆市 新竹市 宜兰县 屏东县 花莲县 台东县 苗栗县 彰化县 云林县 澎湖县 '+
    '香港 九龙城 新界 澳门 氹仔岛 路环岛').split(' '));
  const port=p=>shore.has(p.name);
  function regional(p){
    const r=p.region,n=p.name;
    if(/北京市|天津市|上海市|重庆市/.test(r))return {北京市:3,天津市:18,上海市:19,重庆市:11}[r];
    if(/香港|澳门/.test(r))return r.includes('香港')?32:35;
    if(port(p)){
      if(/海南/.test(r))return 17;
      if(/福建/.test(r))return 37;
      if(/台湾/.test(r))return 39;
      if(/山东/.test(r))return 30;
      return p.lat>36?31:/广东|广西/.test(r)?32:34;
    }
    if(/西藏|青海/.test(r)||/甘孜|阿坝|迪庆/.test(n))return 4;
    if(/新疆/.test(r))return /喀什|阿克苏|和田|克孜勒苏/.test(n)?15:/阿勒泰|伊犁/.test(n)?6:23;
    if(/酒泉|嘉峪关|张掖|武威|阿拉善|石嘴山|银川|乌海|金昌/.test(n))return 5;
    if(/黑龙江|吉林/.test(r))return 2;
    if(/黄石|鄂州|宜昌|荆州|黄冈|安庆|九江|芜湖|马鞍山|铜陵|镇江|南通|岳阳|长沙|南昌|柳州|梧州|宜宾|泸州|乐山|南充|绵阳/.test(n))return 28;
    if(/江苏|浙江|安徽|江西/.test(r)&&p.lat<32.7)return 1;
    if(/四川|贵州|云南/.test(r))return 12;
    if(/福建|台湾/.test(r))return 38;
    if(/广东|海南|广西/.test(r))return 35;
    if(/内蒙古|山西|陕西|山东|河北|河南|甘肃|宁夏/.test(r))return 7;
    return p.lat>39?2:12;
  }
  for(const p of places){
    if(p.cityId!=null){E.legacyIds[p.id]=p.cityId;continue;}
    const id=E.campaigns.length,legacy=p.id+20,seed=Math.imul(legacy+415,72493)>>>0;
    const template=regional(p),base=E.cities[template];
    const style=port(p)?base.style==='strait'?'strait':'coast':['strait','coast'].includes(base.style)?(p.region==='上海市'?'river':'forest'):base.style;
    const name=/北京市|上海市|重庆市|天津市/.test(p.region)?p.region+' · '+p.name:p.name;
    const land=({desert:'荒漠与绿洲',coast:'滨海港湾',strait:'海峡岸线',river:'江岸街区',water:'水乡街巷',snow:'北国街区',gold:'北方街巷',high:'高原街区',forest:'城市街区'})[style];
    E.campaigns.push({...base,name,style,land,seed,template,source:p.id,level:(legacy*7+1)%3,
      landmark:'街区景观',goal:(legacy%2?1:-1)*(6+seed%11),gate:seed%10-5});
    E.legacyIds[p.id]=p.cityId=id;
    buildCity({x:p.x,z:p.z-(E.coast(id)?1360:560)},id);
  }
  const hub={name:'远征营地',x:0,z:0};
  // Connect every settlement and the hub, then add short alternative roads.
  const nodes=[hub,...places,...strongholds],edges=new Set();
  function link(a,b){
    const id=min(a,b)*nodes.length+max(a,b);
    if(a===b||edges.has(id))return;
    const exit=q=>strongholds.includes(q)?{x:q.x,z:q.z+101}:q;
    edges.add(id);segment('roads',exit(nodes[a]),exit(nodes[b]));
  }
  for(const q of strongholds){
    const outside={x:q.x,z:q.z+101};
    segment('roads',q,outside);
    if(q.source!=null)segment('roads',places[q.source],outside);
  }
  const used=new Set(),cost=nodes.map(()=>Infinity),prev=[];
  let cur=0;
  for(let n=0;n<nodes.length;n++){
    used.add(cur);let next=-1;
    for(let i=0;i<nodes.length;i++)if(!used.has(i)){
      const d=E.distance(nodes[i],nodes[cur]);
      if(d<cost[i]){cost[i]=d;prev[i]=cur;}
      if(next<0||cost[i]<cost[next])next=i;
    }
    if(next<0)break;
    link(next,prev[next]);cur=next;
  }
  for(let i=0;i<nodes.length;i++){
    const near=nodes.map((q,j)=>({j,d:E.distance(q,nodes[i])})).sort((a,b)=>a.d-b.d);
    for(const {j,d} of near.slice(1,4))if(d<950*scale)link(i,j);
  }
  function path(x,z){
    const bin=around(x,z);
    let d=nearest(bin.roads,x,z);
    for(const q of bin.towns){
      const a=abs(q.x-x),b=abs(q.z-z);
      if(max(a,b)<23)d=min(d,a,b);
    }
    return d;
  }
  for(const q of places){
    const rnd=E.random(q.id+343);
    q.houses=[];
    for(const i of [-2,-1,1,2])for(const j of [-2,-1,1,2]){
      const x=q.x+Math.sign(i)*(3+8*abs(i)),z=q.z+Math.sign(j)*(3+8*abs(j));
      if(path(x,z)<7)continue;
      const o={x,z,y:q.y,w:6+rnd(),d:6+rnd(),top:q.y+3.1*(1+floor(rnd()*(q.id%3+2)))};
      q.houses.push(o);index('houses',o,o,o,6);
    }
  }
  function surface(x,z) {
    const bin=around(x,z),base=elevation(x,z),r=nearest(bin.rivers,x,z);
    const hills=sin(x*.033+cos(z*.019))*cos(z*.023)+.32*sin(z*.074+x*.041)+.08*cos(x*.21-z*.13);
    let h=base+hills*E.clamp(base*.135+2,0,11);
    if(r<50)h=mix(h,-2+min(2,r*.16),smooth((50-r)/40));
    if(bin.roads.length&&h<1.6)h=mix(h,1.6,smooth((9-nearest(bin.roads,x,z))/5));
    for(const q of bin.towns){
      const d=max(abs(q.x-x),abs(q.z-z));
      if(d<38)h=mix(h,q.y,smooth((38-d)/15));
    }
    return h;
  }
  function country(core){
    const maps=new Map();
    const cityMap=q=>{
      if(!maps.has(q))maps.set(q,E.terrain(q.id));
      return maps.get(q);
    };
    function relief(x,z){
      const rim=max(abs(x)-400,abs(z)-320);
      if(rim<=-26)return core.relief(x,z);
      let h=surface(x,z);
      // Extend the valley slope outside the camp, so there is no raised rim.
      if(rim<120){
        const local=core.relief(E.clamp(x,-400,400),E.clamp(z,-320,320));
        h=mix(h,local,smooth((120-rim)/146));
      }
      for(const q of around(x,z).forts){
        if(abs(x-q.x)>2800||z<q.z-5360||z>q.z+1060)continue;
        const dx=x-q.x,dz=z-q.z,d=E.edge(dx,dz),near=max(abs(dx),abs(dz));
        if(d<165){
          const floor=E.districtHeight(q.id,dx,dz);
          h=mix(h,q.y+floor,smooth((165-d)/145));
          if(near<84)h=mix(h,q.y+cityMap(q).height(E.clamp(dx,-80,80),E.clamp(dz,-80,80)),smooth((84-near)/4));
        }
        // Keep the detailed 160 m gate mesh and its contact surface identical through the last row.
        if(E.coast(q.id)&&dz>80){
          const water=smooth((dz-80)/25)*smooth((1720-abs(dx))/580)*smooth((1050-dz)/165);
          h=mix(h,-5,water);
          const c=E.campaigns[q.id];
          if(c.style==='strait'){
            const bank=abs(dx)-372-c.variant*12-48*sin(.014*dz+c.variant);
            const ridge=64+15*sin(dx*.043+dz*.014)+12*cos(dz*.061);
            h+=smooth((bank+18)/65)*ridge*water*smooth((dz-90)/82);
          }else if(q.id>=30&&q.id<35){
            const r=hypot(abs(dx)-490,dz-250-c.variant*76);
            h+=smooth((124-r)/106)*(22+sin(dx*.11)*4)*water;
          }
        }
        if(dz>12&&dz<83&&abs(abs(dx)-160)<72){
          const dist=max(abs(abs(dx)-160)-54,abs(dz-44)-16);
          h=mix(h,q.y,smooth((7-dist)/7));
        }
        // Cut a continuous basin under the pier, including the tile seam.
        if(E.coast(q.id)&&abs(dx-320)<38&&dz>36&&dz<118){
          const basin=mix(2,-5,smooth((dz-76)/8));
          const blend=smooth((38-abs(dx-320))/13)*smooth((dz-36)/8)*smooth((118-dz)/10);
          h=mix(h,basin,blend);
        }
      }
      return h;
    }
    function height(x,z){
      if(abs(x)<=374&&abs(z)<=294)return core.height(x,z);
      for(const q of around(x,z).forts){
        const a=x-q.x,b=z-q.z;
        if(E.coast(q.id)){
          if(abs(a-320)<3.5&&b>60&&b<112)return 2;
          if(abs(abs(a)-64)<=18&&b>=133.5&&b<=258.5)return 2.5;
        }
        const c=E.campaigns[q.id],profile=c.template??q.id;
        if((profile===1||profile===10)&&abs(b-15)<13){
          const dx=abs(a-(q.id%2?13:-13));
          if(dx<6&&abs(b-11)<=1.95)return q.y+2.575-.033*(dx/.71)**2;
          if(dx<4.2)return max(q.y-2.3,relief(x,z));
        }
        if(c.style==='river'&&b<74&&abs(a-40)<24&&b>-E.span+20){
          if(E.deck(a,b))return q.y+.25;
          return max(q.y-2.3,relief(x,z));
        }
      }
      return max(-.45,relief(x,z));
    }
    function clear(x,z,lo,hi,r){
      if(abs(x)<400&&abs(z)<320)return core.clear(x,z,lo,hi,r);
      const bin=around(x,z);
      for(const q of bin.forts){
        const a=x-q.x,b=z-q.z;
        if(E.coast(q.id)&&b>=130&&b<=265){
          const u=abs(a)-64;
          if(hi>2.45&&lo<28&&hypot(u,b-238)<4+r)return false;
          if(hi>2.45&&lo<4&&abs(b-222)<1+r&&abs(u)<15+r&&abs(u-7*round(u/7))<1+r)return false;
        }
        if(E.edge(a,b)>max(80,r+3))continue;
        const m=cityMap(q);
        if(!E.openGround(m.state,a,b,lo-q.y,hi-q.y,r))return false;
        if(max(abs(a),abs(b))<=80&&!m.clear(a,b,lo-q.y,hi-q.y,r))return false;
      }
      return bin.houses.every(o=>E.clearHome(o,x,z,lo,hi,r,o.y,o.top));
    }
    function ray(a,b){
      const n=Math.ceil(E.distance(a,b)/1.35);
      for(let i=1;i<n;i++){
        const t=i/n,x=mix(a.x,b.x,t),y=mix(a.y,b.y,t),z=mix(a.z,b.z,t);
        if(y<height(x,z)||!clear(x,z,y,y,0))return t;
      }
      return 1;
    }
    return {...core,forts:strongholds,relief,height,clear,ray,cityMap,
      path:(x,z)=>{
        for(const q of around(x,z).forts){
          const a=x-q.x,b=z-q.z;
          if(E.edge(a,b)<=0)return min(E.lane(a),E.lane(b))*1.23;
        }
        return abs(x)<400&&abs(z)<320?min(core.path(x,z),path(x,z)):path(x,z);
      }};
  }
  Object.assign(E,{places,forts,strongholds,hub,project,coordinates,tileX,tileZ,around,country,elevationAt:elevation});
})(typeof module==='object'?require('./campaign.js'):Ember);
