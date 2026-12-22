'use strict';
Object.assign(SB,(()=>{
  const {T,V,TAU,R,group,glow}=SB;
  // A stream crosses both horizons. The same model re-emerges at the other end.
  function passage(scene,systems,compact){
    const rng=R(914),nodes=[],unit=new V(),mesh=new T.InstancedMesh(
      new T.IcosahedronGeometry(1),new T.MeshBasicMaterial(),compact?310:740);
    const temp=new T.Object3D();
    mesh.frustumCulled=false;scene.add(mesh);
    for(let i=0;i<mesh.count;i++){
      const a=rng()*TAU,h=rng()*2-1;
      nodes.push({a,h,phase:rng(),size:i%7===0?.36+rng()*.62:.06+rng()*.17});
      mesh.setColorAt(i,new T.Color([0xffdfbf,0x95efff,0xffad69,0xb984ff][i%4]));
    }
    const cargo=['fox','fish','bird','hare','deer','qilin'].map((id,i)=>{
      const model=SB.makeBeast(id);scene.add(model.g);
      return {...model,phase:i/6};
    });
    function update(pos,base,t){
      const {black,white}=systems,near=Math.min(pos.distanceTo(black.world),pos.distanceTo(white.world));
      mesh.visible=near<360;
      if(!mesh.visible){for(const {g} of cargo)g.visible=false;return;}
      function stream(node,phase,a,h,size){
        const u=phase*2-1,b=u<0?black:white,r=b.radius+Math.abs(u)*(66+17*Math.abs(u));
        const angle=a+u*2.1;
        unit.set(Math.cos(angle)*Math.sqrt(1-h*h),h,Math.sin(angle)*Math.sqrt(1-h*h));
        node.position.copy(b.world).sub(base).addScaledVector(unit,r);
        node.scale.setScalar(size*T.MathUtils.smoothstep(Math.abs(u),0,.085)*(1-T.MathUtils.smoothstep(Math.abs(u),.76,1)));
        node.rotation.set(h,angle,t*.43);
      }
      nodes.forEach(({phase,a,h,size},i)=>{
        stream(temp,(phase+t*.069)%1,a,h,size);temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);
      });
      mesh.instanceMatrix.needsUpdate=true;
      cargo.forEach(({g,tick,phase},i)=>{
        stream(g,(t*.045+phase)%1,1.54+i*.12,.21*Math.sin(i*4),1.65);
        g.visible=g.scale.x>.001;
        if(g.visible)tick(t);
      });
    }
    return {update};
  }

  function palaces(scene,systems){
    const hall=group(scene),location=new V(),prior=new V(),axis=new V();
    const names=['凌霄宝殿','瑶池仙阙','紫微星宫'];
    let name='',age=0,distance=0,ready=false;
    hall.visible=false;
    function prepare(){
      if(ready)return;
      ready=true;SB.palace(hall);
      const stone=new SB.Sculpt();
      for(const side of [-1,1]){
        const wing=group(hall,[side*6.4,.82,-3.2]);wing.scale.setScalar(.56);SB.palace(wing);
        stone.oval(0x7666a4,[side*4,-.7,-2],[5,.8,4],null,18,0xdddcff);
        for(let i=0;i<8;i++){
          const x=side*(1+i),y=-1.2-Math.sin(i)*.66;
          stone.line(0x433968,[[x,y,-1,1.3],[x,y-1,-1,.8],[x,y-2.2-Math.sin(i*4),-1,0]],8,7,0xb0c2ff);
          hall.add(glow(0xffc974,x,1.65+Math.sin(i),2,1.2,.84));
        }
      }
      stone.mesh(hall);
    }
    function update(pos,cam,base,dt,reset,locked){
      if(!reset&&!locked)distance+=Math.min(10,pos.distanceTo(prior));
      prior.copy(pos);
      if(name&&location.distanceTo(pos)>145)name='';
      if(!name&&distance>=42){
        distance%=42;
        if(Math.random()<.36){
          axis.set(Math.random()>.5?24:-24,6+Math.random()*9,-64).applyQuaternion(cam.quaternion);
          location.copy(pos).add(axis);
          if(systems.closest(location).gap>140){
            prepare();age=0;name=names[Math.floor(Math.random()*names.length)];
            hall.quaternion.copy(cam.quaternion);
          }
        }
      }
      if(!name){hall.visible=false;return '';}
      age+=dt;
      hall.position.copy(location).sub(base);hall.position.y+=.35*Math.sin(age*.42);
      SB.reveal(hall,T.MathUtils.smoothstep(age,0,3)*(1-T.MathUtils.smoothstep(pos.distanceTo(location),76,133)));
      return hall.visible&&age>1.5?name:'';
    }
    function restore(data){
      name='';distance=0;hall.visible=false;
      if(!data)return;
      prepare();name=names[data.index];location.fromArray(data.p);hall.quaternion.fromArray(data.q).normalize();age=4;
    }
    return {update,restore,save:()=>name?{p:location.toArray(),q:hall.quaternion.toArray(),index:names.indexOf(name)}:null};
  }

  // Original couplets selected on arrival. Keep a separate history for each scene.
  const verses={
    雪:['一夜星河白，千山落羽轻','天风吹碎玉，万里共飞花','隔岸无灯火，雪明归路长'],
    雾:['雾里闻钟远，星前见月迟','一痕山欲隐，半卷水初开','云深不辨岸，微火引星舟'],
    雨:['银河敲夜雨，花影落衣襟','星舟停小雨，隔水听风声','万点银针落，天河又一秋'],
    冰雹:['飞珠鸣玉磬，碎影入星潭','万壑闻冰响，长空散玉丸','白石来天外，敲开一片云'],
    鹊桥:['银汉横天阔，双星一夕逢','鹊羽铺长夜，云梭织旧盟','一年相望久，今夜过银河'],
    宫阙:['玉阙浮云外，风铃落九天','高楼无地起，一瓦一星辰','月上琉璃殿，灯明碧落深'],
    水路:['两山分落日，一棹破金波','桥影随潮转，云光入水深','雪峰浮碧浪，舟尾散银星'],
    入画:['云开千里卷，人入一江春','一笔青山远，半桥烟水明','风过长街市，灯摇画里船'],
    山河:['山色连城远，人声入巷深','半城斜日暖，一径晚风轻','沿街寻旧梦，转角见新枝'],
    地球:['一桥分碧水，两岸落桃花','人间炊烟暖，远客认归途','野径穿花去，青山入户来'],
    月球:['桂影轻摇夜，清辉满广寒','玉杵声声远，星河夜夜明','一轮悬玉镜，万里照人归'],
    黑洞:['万光归一夜，星海寂无声','长河沉暗壑，孤影入无涯','天心藏万象，一瞬没星舟'],
    白洞:['一线天光破，千星出晓云','深空开玉户，万物逐光还','暗尽银河涌，星回白昼生'],
    恒星:['金焰浮天海，长风卷日轮','云涛生赤火，万里照星尘','一轮悬碧落，千焰映归舟'],
    星野:['花开星雨里，鲸过月明中','远岫藏星火，天河送客舟','长风携鹤影，一路入繁花','谁把春光种，花开到九天'],
    星球:['云绕孤星转，山随远日明','独立星辰上，回看万里天','天涯寻异土，落地是新乡']
  };
  function poetry(el){
    let last='',expires=0,next=0;
    const history=new Map();
    function update(key,t,enabled){
      if(!enabled||!config.poetry){el.hidden=true;last='';next=0;return;}
      if(t>=expires)el.hidden=true;
      if(!key){last='';return;}
      if(key===last&&t<next)return;
      const pool=verses[key],choices=pool.filter(s=>s!==history.get(key));
      const line=choices[Math.floor(Math.random()*choices.length)];
      history.set(key,line);last=key;expires=t+5.6;next=t+42+Math.random()*30;
      el.hidden=false;el.textContent=line;
      el.getAnimations().forEach(a=>a.cancel());
      el.animate?.([{opacity:0},{opacity:1,offset:.18},{opacity:1,offset:.78},{opacity:0}],{duration:5600,fill:'forwards'});
    }
    return {update,reset(){last='';el.hidden=true;}};
  }
  return {passage,palaces,poetry};
})());
