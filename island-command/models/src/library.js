// Definitions shared by the offline viewer and the Node GLB exporter.
(function(I,G){
  const labels={soldiers:'单兵',units:'载具与编队',formations:'联合编组',facilities:'设施',props:'物件',environment:'环境',maps:'场景'};
  const names={
    base_platform:'基地平台',outpost_platform:'据点平台',hangar:'半圆机库',control_tower:'基地指挥塔',
    apron:'停机坪引道',fuel_depot:'燃料储罐组',cargo_stack:'补给箱堆',runway:'跑道',helipad:'直升机停机坪',
    field_shelter:'野外营房',paired_crates:'物资箱组',containers:'集装箱组',storage_tanks:'港区储罐',
    flagpole:'旗台及旗杆',beacons:'灯柱组',pennant:'旗面',crate:'补给箱',boulder:'岸礁',
    palm_0:'海岛棕榈 I',palm_1:'海岛棕榈 II',palm_2:'海岛棕榈 III',pine_3:'常青松',pine_0:'积雪松树'
  };
  function gather(){
    const list=[],scenes=new Map(),pieces={};
    function add(category,key,name,make,side=0,notes=''){
      const id=key+(side>0?'_blue':side<0?'_red':'');
      const file=category+'/'+id+'.glb';
      list.push({category,key,id,name,file,side,notes,make});
    }
    function origin(obj){
      const box=new G.Box3().setFromObject(obj),v=box.getCenter(new G.Vector3());
      obj.position.sub(new G.Vector3(v.x,box.min.y,v.z));return obj;
    }
    function collect(key,obj){
      if(!pieces[key])pieces[key]=obj;
    }
    function stations(map){
      I.capture=collect;
      const bases=map.nodes.map(n=>{
        const st=I.station(n);
        st.update(.35);
        const root=st.root;root.name='Base_'+n.i;
        // Remove the HUD rings and the temporary contest supply box.
        for(const m of root.children.slice())if(!m.visible||m.material?.isMeshBasicMaterial)root.remove(m);
        return root;
      });
      I.capture=null;
      return bases;
    }
    const baseMap=I.mapFor(0),sites=stations(baseMap);
    function scene(id){
      if(scenes.has(id))return scenes.get(id);
      const map=I.mapFor(id);
      I.capture=collect;
      const tr=I.terrain(map);
      I.capture=null;
      const root=tr.root;
      tr.sea.geometry.dispose();tr.sea.geometry=new G.PlaneGeometry(384,384).rotateX(-Math.PI*.5);
      tr.sea.material=new G.MeshStandardMaterial({color:tr.pal.water,roughness:.32,metalness:.15});
      tr.sea.position.y=-.07;
      for(const b of stations(map))root.add(b);
      scenes.set(id,root);return root;
    }
    for(const side of [1,-1]){
      for(const [key,name] of [['squad','步兵'],['alpine','山地步兵'],['para','空降兵'],['corpsman','野战军医'],['sapper','工程兵'],['guard','旗手'],['signals','通信兵']]){
        add('soldiers','person_'+key,name,()=>I.soldier(key,side),side,'独立头部、躯干、双肩、髋和膝节点，含行进动画');
      }
      for(const def of I.units){
        add(def.kind==='fixed'?'facilities':'units',def.model,def.name,()=>I.model(def,side),side,I.factions[def.branch]+' · 游戏内完整单位');
      }
      add('props','single_drone','单架四旋翼',()=>I.model(I.units[18],side,true),side);
      add('props','single_dog','单体机械犬',()=>I.model(I.units[19],side,true),side);
      add('props','parachute','降落伞与吊绳',()=>origin(I.parachute(side)),side);
      const squads=[
        ['initial','开局联合编队',[0,2,1,6,18,14]],
        ['convoy','陆军机动纵队',[1,2,3,5,24]],
        ['flight','航空编队',[6,7,8,10]],
        ['flotilla','海上编队',[12,13,14,15,16,17]],
        ['automata','无人平台编组',[18,19,20,21,22,23]],
        ['support','工程保障编组',[24,25,26,27,28,29]],
        ['infantry','步兵混编队',[0,30,32,33,34,35]]
      ];
      for(const [key,name,ids] of squads){
        add('formations',key,name,()=>{
          const group=new G.Group();group.name=key;
          ids.forEach((j,k)=>{
            const def=I.units[j],o=I.model(def,side);o.name=def.model;
            const d=key==='infantry'?6.5:17;
            o.position.set(d*(k%3-1),def.kind==='air'?7:0,d*(Math.floor(k/3)-.5));
            if(key==='initial') {
              const [x,z]=[[-10,-10],[5,-12],[13,-5],[-19,4],[17,9],[36,13]][k];
              o.position.set(x,def.kind==='air'?9:0,z);
            }
            group.add(o);
          });
          return group;
        },side,ids.map(i=>I.units[i].name).join('、'));
      }
    }
    sites.forEach((o,i)=>add('facilities','island_'+i,['蓝方基地','A 据点','B 据点','C 据点','红方基地'][i],
      ()=>{const g=o.clone();g.position.set(0,0,0);return g;},i===0?1:i===4?-1:0,'含平台与配套设施'));
    for(const [key,name] of Object.entries(names)){
      const category=key.startsWith('palm')||key.startsWith('pine')||key==='boulder'?'environment':
        ['paired_crates','containers','cargo_stack','pennant','beacons','crate','flagpole'].includes(key)?'props':'facilities';
      add(category,key,name,()=>{
        if(!pieces[key])scene(key==='pine_0'?2:0);
        const o=pieces[key].clone();
        if(key==='pennant')o.geometry=o.geometry.clone();
        return origin(o);
      });
    }
    for(const l of baseMap.bridges){
      const key='bridge_'+l.p.i+'_'+l.q.i;
      add('environment',key,'跨海桥 '+l.p.name+' — '+l.q.name,()=>{
        scene(0);const obj=pieces[key].clone();obj.rotation.y=-l.yaw;return origin(obj);
      },0,'翡翠群岛桥体，长轴已转至 Z 方向');
    }
    for(let id=0;id<3;id++){
      add('maps','archipelago_'+id,I.missions[id].name,()=>scene(id).clone(),0,'地形、静态海面、桥梁、植被、两座基地与三个据点，不含单位和界面');
    }
    return list;
  }
  Object.assign(I,{assetList:gather,categories:labels});
})(Isles,THREE);
