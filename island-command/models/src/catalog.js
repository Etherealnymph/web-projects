// Island Command: deterministic, fixed-step simulation of a fictional field exercise.
(function(I) {
  'use strict';
  const {sin,cos,hypot,PI,min,max,abs}=Math;
  const clamp=(x,a,b)=>max(a,min(x,b));
  const lerp=(a,b,f)=>a+(b-a)*f;
  const rand=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
  const factions=['陆军','空军','海军','无人部队','工程保障','士兵'];
  // name, model, type of movement, credits, speed, flag pressure, stamina, special ability, description
  const rows=[
    ['步兵班','squad','land',55,9,8,86,'flag','四人编队。中立据点争夺力提高 50%。'],
    ['机动巡逻车','jeep','land',75,17,8,106,'dash','高速轮式平台，调动最初四秒提速 35%。'],
    ['装甲运兵车','carrier','land',115,11,14,173,'guard','八轮重型运输车，驻守己方据点时耐力消耗减半。'],
    ['重型履带车','crawler','land',145,8,19,221,'steady','履带式重装平台，争夺时耐力消耗降低 25%。'],
    ['山地机甲','walker','land',165,12,20,189,'flag','双足越野机甲，争夺中立据点时效能提高 50%。'],
    ['战地指挥车','command','land',130,12,10,128,'lead','指挥编组，使所在据点所有友军争夺力提高 25%。'],
    ['轻型直升机','heli','air',85,24,7,75,'dash','快速抵达岛屿，出发四秒内提速 35%。'],
    ['重型运输机','chinook','air',145,18,15,138,'guard','双旋翼运输机，驻守己方据点时耐力消耗减半。'],
    ['倾转旋翼机','tilt','air',130,27,12,111,'flag','高速垂直起降平台，争夺中立据点时效能提高 50%。'],
    ['空中指挥机','wing','air',155,23,10,123,'lead','空中协调编队，同一据点友军争夺力提高 25%。'],
    ['医疗直升机','medheli','air',120,20,5,109,'heal','飞行医疗站，驻点期间每秒为同岛友军恢复 3 点耐力。'],
    ['后勤飞艇','blimp','air',185,11,11,194,'pay','长航时飞艇，驻点后每秒提供 2 点补给。'],
    ['突击快艇','boat','sea',65,23,7,85,'dash','沿岛高速机动，调动最初四秒提速 35%。'],
    ['登陆气垫艇','hover','sea',110,17,13,129,'flag','沿岸夺旗平台，争夺中立据点时效能提高 50%。'],
    ['双体巡逻舰','cat','sea',130,16,16,169,'steady','双船体稳定性高，争夺时耐力消耗降低 25%。'],
    ['海上指挥舰','ship','sea',165,13,16,182,'lead','移动海上指挥所，同岛友军争夺力提高 25%。'],
    ['舰队补给船','cargo','sea',145,12,8,164,'pay','浮动补给站，驻点后每秒提供 2 点补给。'],
    ['海上医院船','hospital','sea',140,14,7,166,'heal','海上救护中心，每秒为同岛友军恢复 3 点耐力。'],
    ['四旋翼蜂群','swarm','air',50,30,5,52,'dash','三机编队，调动最初四秒提速 35%。'],
    ['机械犬小队','dogs','land',70,16,9,84,'flag','四足无人平台，中立据点争夺力提高 50%。'],
    ['无人履带车','rover','land',90,14,11,116,'steady','紧凑履带底盘，耐力消耗降低 25%。'],
    ['无人水翼艇','foil','sea',90,27,10,93,'dash','高速无人海上平台，出发四秒内提速 35%。'],
    ['飞翼无人机','uav','air',110,33,10,90,'flag','飞翼平台，争夺中立据点时效能提高 50%。'],
    ['重载六旋翼','hex','air',125,22,9,122,'supply','空中补给平台，到达后友军每秒恢复 2 点耐力。'],
    ['机动医疗车','medic','land',85,13,5,100,'heal','野外救护站，驻点后每秒为同岛友军恢复 3 点耐力。'],
    ['工程抢修车','crane','land',95,11,9,133,'supply','随队保障，同一据点友军每秒恢复 2 点耐力。'],
    ['野战补给站','depot','fixed',125,0,1,119,'pay','固定建筑，每秒增加 2 点补给。每岛限建一座。'],
    ['医疗帐篷','tent','fixed',100,0,2,137,'heal','固定医疗点，同岛友军每秒恢复 3 点耐力。每岛限一座。'],
    ['前线指挥塔','tower','fixed',130,0,6,148,'lead','固定指挥站，同岛友军争夺力提高 25%。每岛限一座。'],
    ['驻防营地','camp','fixed',145,0,16,211,'guard','常驻守备队，守旗时耐力消耗减半。每岛限一座。'],
    ['山地步兵','alpine','land',70,11,9,103,'steady','山地行军组，争夺时耐力消耗降低 25%。'],
    ['空降兵','para','air',100,22,10,84,'flag','乘降落伞跨海抵达目标岛，争夺中立据点时效能提高 50%。'],
    ['野战军医','corpsman','land',60,10,3,82,'heal','徒步医疗小队，每秒为同岛友军恢复 3 点耐力。'],
    ['工程兵','sapper','land',75,10,8,108,'supply','携带工程包，到达后每秒为友军恢复 2 点耐力。'],
    ['旗手卫队','guard','land',95,9,12,129,'guard','驻守己方据点时耐力消耗减半。'],
    ['通信兵','signals','land',90,10,6,92,'lead','背负式通信组，同岛友军争夺力提高 25%。']
  ];
  const units=rows.map(([name,model,kind,cost,speed,power,life,trait,info],id)=>({name,model,kind,cost,speed,power,life,trait,info,id,branch:Math.floor(id/6)}));
  const missions=[
    {name:'翡翠群岛',tag:'海峡联演',seed:40,goal:300,layout:[[-42,58,34],[-79,-8,26],[0,0,29],[79,8,26],[42,-58,34]]},
    {name:'赤沙港湾',tag:'沙洲竞逐',seed:173,goal:360,layout:[[-10,67,32],[-84,8,29],[0,-2,23],[83,-13,29],[11,-69,32]]},
    {name:'霜峰列岛',tag:'极地拉练',seed:338,goal:420,layout:[[-56,50,31],[-75,-22,28],[0,0,25],[74,23,28],[56,-52,31]]}
  ];
  const links=[[0,1],[0,2],[1,2],[1,4],[2,3],[2,4],[0,3],[3,4]];
  function mapFor(id){
    const m=missions[id],nodes=m.layout.map(([x,z,r],i)=>({x,z,r,i,name:['蓝方基地','A','B','C','红方基地'][i],
        home:i===0||i===4,owner:i===0?1:i===4?-1:0,control:i===0?100:i===4?-100:0,
        pressure:[0,0],boost:[0,0],crate:0,contest:false}));
    const bridges=links.map(([a,b])=>{
      const p=nodes[a],q=nodes[b],l=dist(p,q),ux=(q.x-p.x)/l,uz=(q.z-p.z)/l;
      return {p,q,l,ux,uz,yaw:Math.atan2(ux,uz)};
    });
    return {...m,id,nodes,bridges};
  }
  function closest(map,x,z,condition=()=>true){
    let best=null,d=Infinity;
    for(const n of map.nodes)if(condition(n)){
      const dd=hypot(n.x-x,n.z-z);
      if(dd<d){d=dd;best=n;}
    }
    return best;
  }
  Object.assign(I,{closest,clamp,lerp,rand,dist,missions,units,factions,mapFor,links});
})(typeof module!=='undefined'?module.exports:window.Isles={});
