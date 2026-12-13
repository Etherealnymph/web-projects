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
  const forts=[[98.8,41.5],[120,30.5],[94,32],[102,31],[89,31],[101,39],[96,37],[119,44],[126,48],[114,29],
    [116,31],[108,34],[110,30],[106,30],[101,23],[83,40],[94,29],[111,21],[118,25],[121,32]].map(([lon,lat],id)=>buildCity(project(lon,lat),id));

  // Each place has a second, fictional destination with its own random seed,
  // force roster, walls and completion record. Port scenery follows the game DEM.
  const initials='霁绮鸣星凌晓枫碧千明澄流玉宁岚落照新望长苍云暮月青锦远烟';
  const endings='竹霞岫沙川柳霜泉光澜峦雨原岩庭台渚林松津溪影岭';
  const names=new Set(E.cities.map(c=>c.name));
  const shore=new Set('沧州市 滨州市 日照市 漳州市 汕头市 汕尾市 深圳市 珠海市 湛江市 阳江市 防城港市'.split(' '));
  function port(p){
    if(shore.has(p.name))return true;
    if(p.lon<106)return false;
    for(const r of [0,.17,.35])for(let i=0;i<16;i++){
      const x=p.x+r*480*scale*cos(i*Math.PI/8),z=p.z+r*560*scale*sin(i*Math.PI/8);
      if(elevation(x,z)<0)return true;
    }
    return false;
  }
  for(const p of places){
    const id=E.campaigns.length,seed=Math.imul(id+415,72493)>>>0;
    const options=port(p)?[17,18,19]:p.lat>43?[2,6,8,16]:p.y>54?[4,11,13]:
      p.lon<105?[0,5,12,15]:p.lat<31?[1,3,9,10,14]:[0,3,7,9,12,15];
    const template=options[seed%options.length],base=E.cities[template];
    let name,n=(p.id*151)%(initials.length*endings.length);
    do{
      const start=initials[n%initials.length],end=endings[floor(n/initials.length)%endings.length];
      name=start+end+(base.style==='coast'?'港':'城');n++;
    }while(names.has(name)||name[0]===name[1]);
    names.add(name);
    E.campaigns.push({...base,name,seed,template,source:p.id,level:(id*7+1)%3,
      goal:(id%2?1:-1)*(6+seed%11),gate:seed%10-5});
    p.cityId=id;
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
        if(E.coast(q.id)&&dz>70){
          const water=smooth((dz-70)/35)*smooth((1720-abs(dx))/580)*smooth((1050-dz)/165);
          h=mix(h,-5,water);
        }
      }
      return h;
    }
    function height(x,z){
      if(abs(x)<=374&&abs(z)<=294)return core.height(x,z);
      return max(-.45,relief(x,z));
    }
    function clear(x,z,lo,hi,r){
      if(abs(x)<400&&abs(z)<320)return core.clear(x,z,lo,hi,r);
      const bin=around(x,z);
      for(const q of bin.forts){
        const a=x-q.x,b=z-q.z;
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
