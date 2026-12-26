'use strict';
Object.assign(SB,(()=>{
  const {T,V,clamp}=SB;
  const up=new V(0,1,0);
  const $=id=>document.getElementById(id);
  const heading=v=>Math.atan2(-v.z,v.x);

  // A course belongs to one animal, not to the camera. Natural poses keep
  // advancing while we steer, so animation and the other animals never pause.
  function course(a,guard){
    const location=a.world.clone(),rotation=a.q.clone();
    const axis=new V(),step=new V(),angles=new T.Euler(0,0,0,'YZX');
    const last=new V(),natural=new T.Quaternion();
    const alignment=new T.Quaternion(),level=new T.Quaternion();
    const clearance=Math.max(.15,Math.min(a.hit,a.back*.37));
    let manual=false,speed=0,turnRate=0,lastTime;
    function take(){
      manual=true;
      location.copy(a.world);rotation.copy(a.q);
      angles.setFromQuaternion(rotation,'YZX');
      speed=turnRate=0;
    }
    function handoff(){
      if(!manual)return;
      manual=false;
      if(lastTime===undefined){delete a.course;return;}
      // Match the current pose exactly. Ease pitch and bank back to the
      // animal's own motion, keeping its new position and compass heading.
      axis.set(1,0,0).applyQuaternion(natural);
      level.setFromAxisAngle(up,heading(a.forward)-heading(axis));
      alignment.copy(natural).invert().premultiply(rotation);
    }
    function drive(dt,turn,lift,throttle){
      // Substep steering and collisions at low frame rates and top speed.
      const count=Math.max(1,Math.ceil(dt*60)),h=dt/count;
      const k=1-Math.exp(-h*7),response=1-Math.exp(-h*10);
      for(let i=0;i<count;i++){
        turnRate+=(-turn*1.81-turnRate)*response;
        angles.y+=turnRate*h;
        angles.z+=(lift*1.22-angles.z)*k;
        angles.x+=(-turnRate*.187-angles.x)*k;
        rotation.setFromEuler(angles);
        axis.set(1,0,0).applyQuaternion(rotation);
        speed=throttle===0?0:speed+(throttle-speed)*k;
        location.addScaledVector(axis,speed*h);
        guard(location,null,clearance);
      }
    }
    function resolve(p,q,origin,time){
      // Subtract the school origin before integrating deltas. The player
      // can dismount while the original flock is still catching up.
      step.copy(p).sub(origin);
      if(!manual&&lastTime!==undefined){
        const dt=Math.max(0,time-lastTime);
        alignment.slerp(level,1-Math.exp(-dt*4.6));
        location.add(step.sub(last).applyQuaternion(level));
        rotation.copy(alignment).multiply(q);
        guard(location,null,clearance);
      }
      last.copy(p).sub(origin);natural.copy(q);lastTime=time;
      p.copy(location);q.copy(rotation);
    }
    return {take,handoff,drive,resolve,get speed(){return speed;}};
  }
  function helm(controls){
    const ui=$('ui'),modes=$('riding'),power=$('power'),dial=$('throttle');
    const follow=modes.querySelector('[data-act=follow]'),free=modes.querySelector('[data-act=pilot]');
    const readout=$('velocity'),pause=$('brake');
    let animal=null,manual=false,throttle=Number(config.rideSpeed),resume=throttle||8;
    let handle=null,shown='',rate=0,displaySpeed=-1;
    function speed(value){
      throttle=clamp(value,0,Number(dial.max));
      if(throttle>0)resume=throttle;
      const n=Math.round(throttle*2)/2;
      if(displaySpeed!==n||Number(dial.value)!==n){
        displaySpeed=n;dial.value=n;
        dial.style.setProperty('--fill',n/Number(dial.max)*100+'%');
        dial.setAttribute('aria-valuetext',Math.round(Math.min(n,SB.lightSpeed)*SB.km)+' 千米每秒');
      }
      const paused=!throttle;
      if(pause.getAttribute('aria-pressed')!==String(paused)){
        pause.setAttribute('aria-pressed',String(paused));
        pause.querySelector('span').textContent=paused?'继续':'悬停';
        pause.title=paused?'继续飞行 (空格)':'悬停 (空格)';
      }
    }
    function save(){
      speed(Math.round(throttle*2)/2);
      const value=String(throttle);
      if(config.rideSpeed!==value){config.rideSpeed=value;remember();}
    }
    function stopInput(){
      if(handle!==null&&dial.hasPointerCapture(handle))dial.releasePointerCapture(handle);
      handle=null;
      if(manual)save();
    }
    function center(first,snap=false){
      controls.turn(manual||first?0:.794,first?(manual?-.038:-.176):manual?-.238:-.274,snap);
    }
    function mode(isFree,first,initial=false){
      if(!animal||(manual===isFree&&!initial))return;
      controls.halt();
      manual=isFree;
      ui.dataset.ride=manual?'free':'follow';
      free.setAttribute('aria-pressed',String(manual));
      follow.setAttribute('aria-pressed',String(!manual));
      power.hidden=!manual;
      if(manual){
        animal.course??=course(animal,controls.guard);
        animal.course.take();
        speed(throttle);
        meter(0);
      }else animal.course?.handoff();
      if(!initial){config.rideMode=ui.dataset.ride;remember();}
      // Return behind the saddle when steering. On handoff, keep the view.
      if(initial||manual)center(first,initial);
    }
    function mount(a){
      animal=a;modes.hidden=false;
      mode(config.rideMode==='free',false,true);
    }
    function leave(){
      stopInput();
      animal?.course?.handoff();
      animal=null;manual=false;
      modes.hidden=power.hidden=true;
      ui.removeAttribute('data-ride');
      rate=0;
    }
    function brake(){
      if(!manual)return;
      speed(throttle>0?0:resume);save();
    }
    function meter(n){
      const value=Math.round(n*SB.km).toString();
      if(shown!==value){readout.textContent=shown=value;}
    }
    function drive(dt,turn,lift,change,boost){
      if(!manual)return;
      if(change)speed(throttle+change*dt*12);
      const target=Math.min(SB.lightSpeed,throttle*(boost?1.6:1));
      animal.course.drive(dt,clamp(turn,-1,1),clamp(lift,-1,1),target);
      rate+=dt;
      if(rate>.084||target===0){
        meter(animal.course.speed);rate=0;
      }
    }
    // A rotated native range keeps assistive and keyboard input. Capture its
    // pointer separately from the steering stick for simultaneous thumb drags.
    function slide(e){
      if(handle!==e.pointerId)return;
      const r=dial.getBoundingClientRect();
      const v=clamp((r.bottom-11-e.clientY)/Math.max(1,r.height-22),0,1);
      speed(Math.round(v*Number(dial.max)*2)/2);
    }
    dial.onpointerdown=e=>{
      if(handle!==null||e.button!==0||!manual)return;
      e.preventDefault();
      handle=e.pointerId;dial.setPointerCapture(handle);slide(e);
    };
    dial.onpointermove=slide;
    dial.onpointerup=dial.onpointercancel=dial.onlostpointercapture=e=>{
      if(e.pointerId===handle)stopInput();
    };
    dial.oninput=()=>speed(Number(dial.value));
    dial.onchange=save;
    dial.addEventListener('keydown',e=>{
      if(['Home','End','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown'].includes(e.code))e.stopPropagation();
    });
    return {mount,leave,center,mode,drive,stopInput,brake,save,
      get manual(){return manual;},get throttle(){return throttle;}};
  }
  return {helm};
})());
