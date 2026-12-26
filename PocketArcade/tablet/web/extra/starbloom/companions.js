'use strict';
Object.assign(SB,(()=>{
  const {T,V,clamp,wild,stories}=SB,{cos,sin,PI}=Math;
  const $=id=>document.getElementById(id);
  const keys=Object.keys(stories).filter(id=>id!=='qixi');
  const yAxis=new V(0,1,0);
  const bearing=v=>Math.atan2(-v.x,-v.z);
  function companions(scene,cam,pos,vel,controls){
    const meet=$('meet'),view=meet.querySelector('[data-act="view"]'),action=meet.querySelector('[data-act="meet"]');
    const legend=$('legend'),helm=SB.helm(controls);
    let rider=SB.traveler();
    const temp=new V(),delta=new V(),fwd=new V(),up=new V(),dest=new V(),aim=new V(),ray=new T.Raycaster();
    scene.add(rider.g);rider.g.visible=false;
    let focus,near,arriving,mount,reading,inspecting,first=false,page=0,zoom=1;
    let candidates=[],flock=[],space=[],elapsed=0,pointed=null,aimTime=0;
    function changeAvatar(){
      const old=rider.g;
      rider=SB.traveler();rider.g.visible=old.visible;
      rider.g.position.copy(old.position);rider.g.quaternion.copy(old.quaternion);rider.g.scale.copy(old.scale);
      SB.cleanup(old);scene.add(rider.g);
    }
    function occupied(){return !!(mount||arriving||reading||inspecting);}
    function getFocus(){return focus??near;}
    function reset(){
      if(mount)helm.leave();
      mount=reading=arriving=inspecting=pointed=focus=near=null;
      legend.hidden=meet.hidden=true;rider.g.visible=false;
      $('ui').removeAttribute('data-travel');
      first=false;page=0;zoom=1;aimTime=0;
    }
    function enter(selected,bodies){
      reset();space=bodies;focus=selected;
    }
    function stop(silent=false){
      if(!occupied())return;
      if(mount&&first){
        cam.getWorldDirection(fwd);
        pos.copy(mount.seat).addScaledVector(fwd,-mount.back*.782).addScaledVector(yAxis,mount.rider*1.4);
      }
      const a=mount||reading||arriving;
      const wasMount=!!mount;
      reset();focus=a;
      controls.turn(cam.rotation.y,cam.rotation.x,true);
      controls.halt();
      if(wasMount&&!silent)controls.notice('已下骑，恢复自由飞行');
    }
    function ride(a){
      if(!a||a.story||pos.distanceTo(a.point)>a.reach+.003)return;
      mount=a;arriving=null;first=false;zoom=1;focus=a;
      $('ui').dataset.travel='riding';
      helm.mount(a);controls.chime();
    }
    function showPage(){
      const [,name,lines]=stories[reading.id];
      $('chapter').textContent=name;$('pageNo').textContent=(page+1)+' / '+lines.length;
      $('narrative').textContent=lines[page];
      legend.querySelector('[data-act="rewind"]').disabled=page===0;
      legend.querySelector('[data-act="continue"]').textContent=page===lines.length-1?'下个故事':'下一段';
    }
    function read(a){
      if(!a?.story)return;
      controls.halt();reading=a;arriving=null;focus=a;page=0;elapsed=0;
      $('ui').dataset.travel='reading';meet.hidden=true;legend.hidden=false;
      showPage();controls.chime();
    }
    function stepPage(step){
      if(!reading)return;
      const next=page+step;
      if(next>=stories[reading.id][2].length){
        controls.visit(keys[(keys.indexOf(reading.id)+1)%keys.length],true);
      }else{page=Math.max(next,0);showPage();}
    }
    function approach(a){
      controls.halt();arriving=focus=a;
      $('ui').dataset.travel='approaching';
    }
    function inspect(o){
      if(o.id==='moon'){controls.visit('moon');return;}
      controls.halt();inspecting=o;focus=null;elapsed=0;zoom=1;
      $('ui').dataset.travel='inspecting';controls.chime();
      controls.turn(.214,-.201,true);
    }
    function interact(){
      if(reading)return stepPage(1);
      if(occupied())return stop();
      const a=getFocus();
      if(a){
        if(pos.distanceTo(a.point)>a.reach)return approach(a);
        return a.story?read(a):ride(a);
      }
      if(pointed)return inspect(pointed);
      controls.guide();
    }
    function another(){
      if(mount){
        first=!first;
        helm.center(first,true);return;
      }
      if(inspecting||pointed){
        const list=space.filter(o=>o.id!=='moon');
        controls.jump(list[(list.indexOf(inspecting||pointed)+1)%list.length].id,true);return;
      }
      if(nearMoon())return controls.visit('orbit');
      if(focus?.story)controls.choose('myth');else controls.guide();
    }
    function cameraTo(point,dt){
      delta.copy(point).sub(pos).normalize();
      const target=bearing(delta),pitch=Math.asin(clamp(delta.y,-1,1));
      const k=1-Math.exp(-dt*6);
      const diff=target-cam.rotation.y;
      cam.rotation.set(cam.rotation.x+(pitch-cam.rotation.x)*k,
        cam.rotation.y+Math.atan2(sin(diff),cos(diff))*k,0,'YXZ');
      controls.turn(cam.rotation.y,cam.rotation.x,true);
    }
    function follow(dt,time,yaw,pitch,portrait){
      elapsed+=dt;
      if(mount){
        const a=mount,heading=bearing(a.forward);
        const incline=a.course?Math.asin(clamp(a.forward.y,-1,1)):0;
        cam.rotation.set(clamp(pitch+incline,-1.52,1.52),heading+yaw,0,'YXZ');cam.getWorldDirection(fwd);
        if(first){
          up.copy(yAxis).applyQuaternion(a.q);
          pos.copy(a.seat).addScaledVector(up,a.rider*(['peng','whale','turtle','fish'].includes(a.id)?.914:1.199)).addScaledVector(a.forward,a.rider*.048);
          if(['gold','azure','qilin','unicorn','bird','phoenix','vermillion'].includes(a.id))pos.y+=a.rider*.623;
        }else{
          const gap=a.back*zoom*(portrait?1.598:1.096);
          pos.copy(a.seat).addScaledVector(yAxis,.224*a.rider).addScaledVector(fwd,-gap);
        }
        rider.g.visible=!first;
        rider.g.quaternion.copy(a.q);rider.g.scale.setScalar(a.rider);rider.tick(time);
        return true;
      }
      if(inspecting){
        const o=inspecting;
        const a=yaw+.069*elapsed;
        cam.rotation.set(pitch,a,0,'YXZ');cam.getWorldDirection(fwd);
        const d=o.radius*zoom*(o.id==='gas'?3.798:2.985)*(portrait?1.763:1);
        dest.copy(o.world).addScaledVector(fwd,-d);
        pos.lerp(dest,1-Math.exp(-dt*5.1));
        cam.lookAt(temp.copy(o.world).sub(pos).add(cam.position));
        return true;
      }
      if(reading){
        const a=reading,id=a.id;
        const ang=id==='qixi'?bearing(new V(0,0,-1).applyQuaternion(a.q)):id==='kuafu'?a.node.rotation.y-1.034:id==='rabbit'?-.229:id==='wugang'?.029:.146;
        const wide=innerHeight<=520&&cam.aspect>=1.46;
        const gap=a.reach*(id==='houyi'?.944:id==='rabbit'?.732:.924)*(portrait?1.357:wide?1.152:1);
        aim.copy(a.point);
        if(id==='wugang')aim.x-=.795;
        if(id==='kuafu')aim.y+=.31;
        // Lift the subject over the caption without fixing the camera to a world plane.
        dest.set(sin(ang)*gap,.119*gap,cos(ang)*gap).add(aim);
        if(wide){
          const shift=gap*.293*cam.aspect;
          aim.x+=cos(ang)*shift;aim.z-=sin(ang)*shift;
        }else aim.y-=(portrait?.13:.086)*gap;
        pos.lerp(dest,1-Math.exp(-dt*5.8));cameraTo(aim,dt);
        return true;
      }
      if(arriving){
        const a=arriving,d=pos.distanceTo(a.point);
        if(d<=a.reach*.993){
          arriving=null;$('ui').removeAttribute('data-travel');
          if(a.story)read(a);else ride(a);
          return follow(0,time,...controls.angles(),portrait);
        }
        delta.copy(a.point).sub(pos).normalize();
        const k=Math.max((d-a.reach*.714)*3.64,6.82+Number(config.animal)*2.7);
        pos.addScaledVector(delta,Math.min(k*dt,d-a.reach*.717));
        cameraTo(a.point,dt);
        return true;
      }
      return false;
    }
    function pick(dir){
      if(mount||reading||inspecting)return false;
      let best=Infinity,hit=null,planet=null;
      ray.set(cam.position,dir);ray.camera=cam;ray.far=120;
      function sphere(center,r){
        temp.copy(center).sub(pos);
        const d=temp.dot(dir);
        if(d<=0)return Infinity;
        const gap=r*r-(temp.lengthSq()-d*d);
        return gap>=0?Math.max(0,d-Math.sqrt(gap)):Infinity;
      }
      for(const a of candidates){
        if(pos.distanceToSquared(a.point)>120**2)continue;
        const intersect=ray.intersectObject(a.node,true).find(i=>i.object.isMesh);
        const d=intersect?intersect.distance:sphere(a.point,a.hit*.42);
        if(d<best){best=d;hit=a;}
      }
      for(const a of flock){
        const d=sphere(a.point,a.tiny?Math.max(a.hit,.135):a.hit);
        if(d<best&&d<60){best=d;hit=a;}
      }
      for(const o of space){
        if(pos.distanceTo(o.world)>o.radius*50||o.id==='moon'&&pos.distanceTo(o.world)<o.radius+22)continue;
        const d=sphere(o.world,o.radius);
        if(d<best){best=d;planet=o;hit=null;}
      }
      if(!hit&&!planet)return false;
      if(occupied())stop(true);
      if(hit){focus=hit;interact();}else inspect(planet);
      return true;
    }
    function nearMoon(){return pos.distanceTo(space.find(o=>o.id==='moon').world)<50;}
    function closest(){
      if(focus&&pos.distanceTo(focus.point)>77)focus=null;
      near=null;pointed=null;
      if(focus)return;
      cam.getWorldDirection(fwd);
      let score=Infinity;
      for(const list of [candidates,flock])for(const a of list){
        delta.copy(a.point).sub(pos);
        const d=delta.length(),isClose=d<a.reach*1.468;
        if(!isClose&&d>(a.tiny?3.56:18.63))continue;
        const facing=delta.normalize().dot(fwd);
        if(!isClose&&facing<(a.tiny?.979:.896))continue;
        const value=d/Math.max(.596,a.reach)+(1-facing)*.819;
        if(value<score){near=a;score=value;}
      }
      if(!nearMoon()){
        let front=-2;
        for(const o of space){
          if(pos.distanceTo(o.world)>o.radius*6)continue;
          const k=delta.copy(o.world).sub(pos).normalize().dot(fwd);
          if(k>front&&k>.4){front=k;pointed=o;}
        }
      }
    }
    function show(el,value){
      if(el.textContent!==value)el.textContent=value;
    }
    function hud(title,detail,primary,other){
      meet.hidden=false;view.hidden=!other;
      show($('who'),title);show($('range'),detail);
      action.title=primary+' (F)';show(action,primary);
      if(other){show(view,other);view.title=other+' (V)';}
    }
    function update(group,animals,dt){
      candidates=group;flock=animals;
      if(reading){meet.hidden=true;return;}
      if(mount){
        hud(mount.name,first?'第一人称':'第三人称','下骑',first?'第三人称':'第一人称');return;
      }
      if(arriving){hud(arriving.name,'正在靠近','取消');return;}
      if(inspecting){hud(inspecting.name,'环绕观测','自由飞行','下一颗');return;}
      aimTime-=dt;
      if(aimTime<=0||!dt){closest();aimTime=.105;}
      const a=getFocus();
      if(a){
        const d=pos.distanceTo(a.point),can=d<=a.reach;
        const label=a.story?(can?'读故事':'走近看看'):(can?'骑乘':'靠近骑乘');
        hud(a.name,can?(a.story?stories[a.id][1]:'可以骑乘'):SB.distance(d),label,
          nearMoon()?'环月':a.story?'神话':a.tiny?null:'坐骑');
      }else if(pointed){
        const lunar=pointed.id==='moon';
        hud(pointed.name,lunar?'从轨道降落':SB.distance(pos.distanceTo(pointed.world)),lunar?'登月':'近看',lunar?null:'下一颗');
      }else meet.hidden=true;
    }
    function manual(){
      if(reading||arriving||inspecting)stop(true);
      if(!mount)focus=null;
    }
    function wheel(n){
      if(!mount&&!inspecting)return false;
      if(!first)zoom=clamp(zoom*Math.exp(n*.001),.61,1.91);return true;
    }
    return {helm,enter,changeAvatar,inspect,follow,interact,another,stop,read,stepPage,update,manual,pick,occupied,wheel,
      render(base){if(mount)rider.g.position.copy(mount.seat).sub(base);},
      get mount(){return mount;},get seat(){return first;},get reading(){return reading;},
      get focus(){return getFocus();},get steering(){return !!(mount||inspecting);},
      get locked(){return occupied()||!!focus;}};
  }
  return {companions};
})());
