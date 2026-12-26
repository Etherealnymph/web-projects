'use strict';
Object.assign(SB,(()=>{
  const {T,V,group}=SB,{sin,cos,PI}=Math;
  // World landmarks are expressed relative to a logical origin, never to a canvas size.
  const places=[
    ['星云花潮',0,0,0,.025,'home','星海里的花园'],
    ['湛蓝星旋',-61,2.4,-87,.014,'home','冰蓝色的花弧'],
    ['琥珀流萤',224,2.2,-225,.01,'home','流萤与暖光'],
    ['鲸歌星带',416,24,-384,-.044,'home','沿着鲸群飞行'],
    ['极光之眼',-1412,107,830,-.067,'home','极光里的花海'],
    ['土星环',0,0,0,-.016,'solar','掠过土星与土卫六'],
    ['广寒月宫',0,0,0,-.083,'moon','桂树下的三个故事'],
    ['灵兽星野',-559,39,805,-.086,'wild','靠近灵兽，结伴飞行'],
    ['上古天穹',-732,-128,254,.014,'myth','追日、射日与补天']
  ];
  // name, detail, focus height, approach radius, follow distance, viewing distance, rider size
  const wild={
    gold:['应龙','金翼长空',.225,2.863,8.21,9.12,.886],
    azure:['青龙','东方苍鳞',.192,2.833,8.79,9.344,.886],
    qilin:['麒麟','踏云逐星',.586,2.405,5.71,6.07,1.046],
    unicorn:['独角兽','银鬃流光',.511,2.404,5.714,5.989,1.034],
    panda:['熊猫','怀抱青竹',.438,2.151,4.334,4.68,.976],
    peng:['鲲鹏','游鱼展翼',.244,3.194,7.893,8.86,1.012],
    turtle:['玄武','龟蛇相依',.672,2.892,6.475,6.734,1.172],
    phoenix:['凤凰','金羽长翎',.147,2.135,8.91,8.683,.946],
    vermillion:['朱雀','南方赤焰',.219,2.225,7.372,7.217,.853],
    bird:['丹顶鹤','白羽掠过',.229,1.884,5.355,5.963,.64],
    fish:['锦鱼','浮光摇尾',.073,1.957,4.376,4.956,.953],
    whale:['星鲸','鲸歌领航',.088,.461,1.128,1.235,.119],
    fox:['九尾狐','九尾流霞',.45,2.4,5.7,6.6,.88],
    deer:['灵鹿','金角踏星',.68,2.35,5.4,6.2,.92],
    hare:['雪兔','长耳追月',.49,2.22,4.7,5.1,.72]
  };
  const stories={
    kuafu:['夸父','夸父逐日',[
      '天边的太阳一路向西。夸父提起木杖，迈开大步，想追上那片金光。',
      '他饮尽黄河与渭水，仍觉得口渴。北方还有一片大泽，他又踏上了路。',
      '夸父倒下时，手里的木杖落入泥土。后来的人走到这里，见到一整片遮阳的桃林。'
    ]],
    houyi:['后羿','后羿射日',[
      '十轮太阳一同升上天空，河滩开裂，禾苗低下了头。后羿带着弓箭登上高处。',
      '弓弦一响，一道箭光追上烈日。九支箭飞出去，天空也一寸寸凉快起来。',
      '最后一轮太阳停在云边。后羿收起弓，叮嘱它每日东升西落，给大地留出清凉的夜晚。'
    ]],
    nuwa:['女娲','女娲补天',[
      '天幕忽然裂开，水从裂隙倾泻下来。女娲沿山谷寻找能补住天空的石头。',
      '她把赤、黄、青、白、黑五色石放进火中，炼成闪烁的彩浆，一点一点填满裂缝。',
      '雨停了，田野重新有了炊烟。傍晚云端的五色霞光，像是当年补天留下的针脚。'
    ]],
    change:['嫦娥','嫦娥奔月',[
      '相传，后羿得了一丸仙药，托嫦娥保管。有人趁后羿外出，闯来索要仙药。',
      '为护住仙药，嫦娥将它吞下。衣袖忽然轻了起来，她越过屋檐，飞向离人间最近的月亮。',
      '自此每逢月圆，嫦娥在桂树旁遥望故乡。人间也摆出瓜果，在同一束月光下团聚。'
    ]],
    wugang:['吴刚','吴刚伐桂',[
      '月上有一株高大的桂树。传说吴刚学仙犯了错，来到树下伐桂。',
      '每次斧刃落下，树皮都会裂开一道金色的伤口。可他刚抬起手，树身就长好了。',
      '一斧，又一斧。桂树始终青翠，飘落的花瓣却把月宫染成了一片金黄。'
    ]],
    rabbit:['玉兔','玉兔捣药',[
      '月宫的石阶旁，玉兔守着一只玉臼。它把采回的药草和桂花轻轻放进去。',
      '玉杵一起一落，清脆的声音顺着夜风传开。捣碎的药末在月光里闪闪发亮。',
      '传说那是天上的灵药。若在月圆时仔细望一望，或许能看见一双长耳朵在桂影里晃动。'
    ]]
  };
  stories.qixi=['牛郎与织女','鹊桥相会',[
    '银河的两岸，牛郎挑着担子，织女放下织梭。隔着万千星火，他们又看见了彼此。',
    '七月初七，喜鹊衔来星光，一只挨着一只，在天河上架起一座桥。',
    '两人沿着鹊背走到桥心。天快亮时，织女把一缕云霞系在牛郎的扁担上，约好来年再见。'
  ]];
  function encounter(id,name,story=false){
    return {id,name,story,world:new V(),point:new V(),seat:new V(),q:new T.Quaternion(),forward:new V(),
      set(p,q,s,saddle,eye,rider,hit,reach,back,origin,time){
        this.course?.resolve(p,q,origin,time);
        this.world.copy(p);this.q.copy(q);
        this.point.fromArray(eye).multiplyScalar(s).applyQuaternion(q).add(p);
        this.seat.fromArray(saddle).multiplyScalar(s).applyQuaternion(q).add(p);
        this.forward.set(1,0,0).applyQuaternion(q);
        this.rider=s*rider;this.hit=hit*s;this.reach=Math.max(.85,reach*s);this.back=back*s;
      }};
  }
  function starWhale(){
    const g=SB.whale(),seat=[.095,.213,0];
    return {g,seat,tick(t){
      g.userData.animate(t);seat[1]=.213+.01*sin(t*1.47-1.69);seat[2]=.007*sin(t*.82-1.3);
    }};
  }
  function atlas(scene,compact,systems){
    const stage=group(scene),center=new V(),p=new V(),shelved=new Map(),actors=[],targets=[];
    let moon,focus;
    const court=new V(),myth=new V().fromArray(places[8],1),wildSpot=new V().fromArray(places[7],1);
    const lunar=[],seed=Math.random()*4294967296|0;
    function prepareCourt(){
      if(moon)return;
      moon=SB.moonCourt(compact);scene.add(moon.g);
      for(const {id,body} of moon.cast){
        const a=encounter(id,stories[id][0],true);a.node=body.g;lunar.push(a);
      }
    }
    function use(id){
      if(!shelved.has(id)){
        const model=wild[id]?(id==='whale'?starWhale():SB.makeBeast(id)):SB.human(id);
        if(id==='kuafu'){
          model.sun=SB.body('STELLAR',.51,true);
          model.g.add(model.sun.g);model.sun.g.position.set(.061,3.462,3.143);
        }
        shelved.set(id,model);
      }
      const model=shelved.get(id);stage.add(model.g);
      const a=encounter(id,(wild[id]||stories[id])[0],!!stories[id]);
      a.node=model.g;targets.push(a);return {a,model};
    }
    function animal(id,position,s,rate,facing,range){
      const entry=use(id);
      entry.model.g.scale.setScalar(s);
      actors.push({...entry,position,s,rate,facing,range});
      return entry.a;
    }
    function hero(id,position,scale=1.39){
      const entry=use(id);
      entry.model.g.scale.setScalar(scale);
      actors.push({...entry,position,s:scale});return entry.a;
    }
    const heroes=[];
    function prepareMyth(){
      if(heroes.length)return;
      for(const [i,key] of ['kuafu','houyi','nuwa'].entries()){
        const a=hero(key,myth.clone().add(new V([0,-18,18][i],0,[-6,-15,-16][i])).toArray());
        heroes.push(a);
      }
    }
    function enter(mode,index,origin,id,portrait,animalTime,peopleTime){
      for(const entry of actors)if(!entry.a.story)entry.model.g.removeFromParent();
      for(let i=actors.length-1;i>=0;i--)if(!actors[i].a.story)actors.splice(i,1);
      targets.length=0;targets.push(...heroes);focus=null;
      const view=new V(),zoom=portrait?1.431:1;
      const angles={yaw:0,pitch:places[index][4]};
      if(mode==='wild'){
        const key=wild[id]?id:'gold',s=key==='whale'?10.516:1.143;
        const [, ,y,,,dist]=wild[key],d=dist*s*zoom;
        focus=animal(key,wildSpot.clone().add(new V(-.134*d,-y*s,-d)).toArray(),s,key==='whale'?.043:.063,.558,Math.max(6.216,d*.871));
        actors.at(-1).born=animalTime;
        view.y=.126*d;angles.pitch=-.117;
      }else if(mode==='myth'){
        prepareMyth();
        focus=heroes.find(a=>a.id===id)||heroes[0];
        const d=(focus.id==='houyi'?8.912:6.124)*zoom;
        view.fromArray(actors.find(e=>e.a===focus).position).sub(origin);
        if(focus.id==='kuafu'){
          const angle=.416+.063*peopleTime;
          view.x+=9.871*(sin(angle)-sin(.416));view.z+=9.871*(cos(.416)-cos(angle));
        }
        view.x+=focus.id==='houyi'?2.317:focus.id==='kuafu'?1.063:0;
        view.z+=d;view.y+=2.834;angles.pitch=-.062;
      }else if(mode==='moon'){
        prepareCourt();focus=lunar.find(a=>a.id===id);
        if(id==='orbit'){
          view.set(0,21.675,56*zoom);angles.pitch=-Math.atan2(42.773,view.z);
        }else if(focus){
          view.copy(focus.node.position);
          const rabbit=id==='rabbit';
          view.x+=rabbit?-.484:id==='wugang'?-.82:0;
          view.z+=(rabbit?3.712:5.023)*(portrait?1.173:1);
          view.y+=rabbit?1.381:2.132;angles.pitch=rabbit?-.129:-.081;
        }else{
          view.set(-.602,2.634,portrait?17.945:10.327);angles.pitch=-.081;
        }
      }
      return {view,angles,focus};
    }
    // A single travelling encounter follows the unexplored route. Reuse sculpted
    // models and let a rider finish their trip before retiring the encounter.
    const direction=new V(),visitor=new V();
    function migrate(pos,cam,locked,age,mount){
      if(locked)return;
      for(let i=actors.length-1;i>=0;i--){
        if(!actors[i].visitor)continue;
        const {model,a}=actors[i];
        if(a===mount||a.point.distanceTo(pos)<69)continue;
        model.g.removeFromParent();actors.splice(i,1);targets.splice(targets.indexOf(a),1);
      }
      const present=actors.filter(e=>!e.a.story&&e.a.point.distanceTo(pos)<55);
      if(present.length>=2||present.some(e=>e.age<2.3))return;
      const keys=Object.keys(wild).filter(k=>!actors.some(entry=>entry.a.id===k));
      const cell=seed^SB.unit(Math.floor(pos.x/39),Math.floor(pos.z/39))^Math.imul(Math.floor(pos.y/39),7919);
      const gen=SB.R(cell^Math.imul(present.length,835716)),id=keys[Math.floor(gen()*keys.length)];
      cam.getWorldDirection(direction);
      visitor.set(present.length?(present[0].position[0]>pos.x?-11:11):gen()>.5?6:-6,gen()*8-4,-23-gen()*6).applyQuaternion(cam.quaternion);
      visitor.add(pos).sub(center);
      if(systems.closest(visitor).gap<13)return;
      animal(id,visitor.toArray(),id==='whale'?9.363:1.228,.1,Math.atan2(direction.x,direction.z)+.41,7.41);
      const item=actors[actors.length-1];item.born=age;item.visitor=true;
    }
    function update(time,people,pos,cam,locked,mount,dt,visibility=1){
      const pt=people;
      if(pos.distanceTo(myth)<145)prepareMyth();
      court.copy(systems.moon.world);court.y+=SB.moonRadius;
      if(pos.distanceTo(court)<140)prepareCourt();
      if(visibility>0)migrate(pos,cam,locked,time,mount);
      for(const entry of actors){
        const {a,model,position,s,rate,facing,range,born=0}=entry;
        const at=time-born;
        const {g}=model,id=a.id;
        g.position.fromArray(position);
        if(a.story&&pos.distanceTo(myth)>145){g.visible=false;continue;}
        if(!a.story){
          const angle=facing+at*rate;
          g.position.x+=range*(sin(angle)-sin(facing));
          g.position.z+=range*(cos(facing)-cos(angle));
          g.position.y+=.274*sin(at*.891)+.839*sin(at*.244);
          g.rotation.set(.083*sin(at*.852),-angle,.061*cos(at*.91),'YXZ');
          model.tick(at);
          const [, ,y,reach,back,,rider]=wild[id];
          p.copy(g.position).add(center);systems.transport(a,p);
          a.set(p,g.quaternion,s,model.seat,[0,y,0],rider,reach*.77,reach,back,center,time);
          if(a.course||a.flow)g.position.copy(a.world).sub(center);
        }else{
          model.tick(pt);
          if(id==='kuafu'){
            const angle=.416+.063*pt;
            g.position.x+=9.871*(sin(angle)-sin(.416));g.position.z+=9.871*(cos(.416)-cos(angle));
            g.rotation.y=PI/2-angle;model.sun.tick(pt);
          }else if(id==='nuwa'){
            g.rotation.y=.193*sin(pt*.622);g.position.y=.181*sin(pt*1.147);
          }else g.rotation.y=-.08;
          const point=[id==='houyi'?1.42:id==='kuafu'?.781:0,id==='nuwa'?1.95:1.693,0];
          a.set(p.copy(g.position).add(center),g.quaternion,s,point,point,0,1.684,id==='houyi'?7.082:5.176,0);
        }
        entry.age=(entry.age||0)+dt;
        const alpha=entry.visitor?T.MathUtils.smoothstep(entry.age,0,1.7):1;
        const clearance=a.story?1:visibility*T.MathUtils.smoothstep(systems.closest(a.world).gap,5,14);
        SB.reveal(g,a===mount?1:alpha*clearance*(1-T.MathUtils.smoothstep(pos.distanceTo(a.point),38,entry.visitor?68:96)));
      }
      if(moon){
        SB.reveal(moon.g,1-T.MathUtils.smoothstep(pos.distanceTo(court),80,134));
      }
      if(moon?.g.visible){
        moon.tick(pt,time);
        for(const [i,{body,eye}] of moon.cast.entries()){
          const point=[0,eye,0];
          lunar[i].set(p.copy(body.g.position).add(court),body.g.quaternion,1,point,point,0,1.286,i===2?4.734:6.097,0);
        }
      }
      const active=targets.filter(a=>a.node.visible);
      if(moon?.g.visible)active.push(...lunar);
      return active;
    }
    return {enter,update,render(base){
      stage.position.copy(center).sub(base);
      if(moon)moon.g.position.copy(court).sub(base);
    },get targets(){return targets.filter(a=>a.node.visible).concat(moon?.g.visible?lunar:[]);}};
  }
  return {atlas,places,wild,stories,encounter};
})());
