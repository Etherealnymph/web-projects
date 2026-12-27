'use strict';
(()=>{
  const S=Space,{$,V,ctl,clock,player,settings,clamp,icon,button}=S,F=window.Field,W=window.Observatory;
  if(!S.T)return;
  const t=F.subtypes;
  const levels=[
    {name:'双极引航',mode:'探针校准',text:'在双电荷与磁偶极子之间，依次采样四种场量。',tip:'点击金色信标靠近。切换到底部对应的场量，再按 F 采样。也可以手动驾驶，沿箭头寻找信标。',
      points:[[-1.67,1.87,1.23],[2.6,1.2,2.2],[1.34,-2.1,-.86],[-2.15,.55,-2.55]],keys:[0,1,2,3]},
    {name:'介质之海',mode:'介电调谐',text:'改变相对介电常数，给三座充电站匹配电场。',tip:'固定自由电荷时，电场强度与相对介电常数成反比。靠近信标后调节 εᵣ，实测与目标的偏差需小于 5%。',
      points:[[-2.1,1,1.6],[0,-2.2,-1.5],[1.4,2.1,1.8]],keys:[0,0,0],er:[2,4,6]},
    {name:'磁镜回廊',mode:'磁路调谐',text:'控制线圈极性与磁导率，匹配磁感应强度和方向。',tip:'B = μ₀μᵣH。增大 μᵣ 能提高 B 的大小。若方向相反，请把线圈反向。+Y 为朝上。',
      points:[[.4,2.47,.52],[2.63,-1.21,1.34],[-1.38,-1.9,-1.33]],keys:[2,2,2],mr:[3,2,5],polar:[1,-1,1]},
    {name:'洛伦兹弹弓',mode:'粒子投射',text:'预判带电粒子的三维弧线，连续命中三座接收环。',tip:'青色虚线是预测弹道。先调水平角，观察最小偏差，再微调仰角。粒子电荷变号会反转弯曲方向。累计四次落空需要重新挑战。',points:[],keys:[0,0,0]},
    {name:'追逐波峰',mode:'波相位',text:'在电磁波振荡时，捕捉不同方向的场峰。',tip:'蓝色电场沿 Y 轴，橙色磁场沿 Z 轴。等信号达到指定方向峰值的 82% 再采样。可减慢或冻结相位来观察。',
      points:[[-3.15,0,.6],[.2,0,-.6],[3.6,0,.88]],keys:[0,2,3],polar:[1,-1,1]},
    {name:'四场共振',mode:'联合校准',text:'同时满足电场、磁感应强度及极性，修复深空基站。',tip:'每站都要同时匹配 E 和 B。先调介电常数，后调磁导率，最后核对线圈极性。累计五次失误需要重新挑战。',
      points:[[-2.2,-1.2,1.4],[2.36,1.45,-2.1],[.6,-1.5,2.4]],keys:[0,2,0],er:[3,6,2],mr:[4,2,6],polar:[-1,1,-1]},
    {name:'跃迁猎场',mode:'限时追踪',text:'驾驶探针追踪巡回信标，在计时结束前捕获八个移动目标。',tip:'行动后计时开始。跟上移动信标并切换到相应的场量，靠近后按 F 捕获。连续快速捕获能获得时间奖励。每次误判扣 4 秒，追踪时预先切换场量最省时。',points:Array.from({length:8},()=>[0,0,0]),keys:[0,2,1,3,1,2,3,0]}
  ];
  const targets=[[3.926475,.34875,3.831857],[2.416772,1.522455,-1.23333],[4.498175,-1.21408,.696098]];
  let model,view,level,index=0,phase=0,rate=1,near=false,flight=null,launch,steps,hit,scanned=0;
  let goal=V(),probe,match=null,previous='',strobe=0,huntTime=0,huntPhase=0,lastCatch=-20,combo=0,following=false,holdUntil=-1;
  function orbit(i){
    const a=2.5+i*2.37+huntPhase*(.45+.05*i)*(i%2?-1:1),r=1+i%3*.29;
    return V(4.3*r*Math.cos(a),Math.sin(i*12)*2+1.2*Math.sin(a*2),2.85*r*Math.sin(a));
  }
  const precision=n=>n===0?'0':Math.abs(n)>=10000||Math.abs(n)<.001?n.toExponential(1):String(Number(n.toPrecision(3)));
  const channel=(i,value)=>precision(value)+' '+t[i].unit;
  const percent=x=>Math.round(x*100)+'%';
  const attach=(id,html)=>{if($(id)&&$(id).innerHTML!==html)$(id).innerHTML=html};
  const levelId=()=>clock.level;
  const planes=['关闭','XZ','XY','YZ'],axes=['','y','z','x'];
  const pins=[];
  let beam=null,lastShot=null,beamMode='both',beamSpeed=1.5;
  function releasePair(reuse=false){
    if(model.wave||view.hunt)return;
    const from=reuse&&lastShot?lastShot.from:player.toArray();
    const pitch=ctl.mode===2?ctl.pitch:0;
    const forward=reuse&&lastShot?lastShot.forward:[-Math.sin(ctl.yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(ctl.yaw)*Math.cos(pitch)];
    const velocity=forward.map(v=>v*beamSpeed);
    const pair=[1,-1].map(q=>F.traceParticle(model,from,velocity,q,beamMode));
    lastShot={from,forward};beam={pair,at:0};
    if(!rate){rate=1;$('timeScale').textContent='1.0×'}
    W.ions(pair);S.sound('scan');
    if(S.width<=820)S.setPanel();else if($('panel').dataset.kind==='beam')ionPanel();
    S.message('红色 ＋　蓝色 −　·　'+(beamMode==='both'?'电场与磁场':beamMode==='E'?'仅电场力':'仅磁场力'));
  }
  function ionTool(){
    return model.wave||view.hunt?'':'<button class="soft" data-do="beam">'+icon('bolt',15)+'正负粒子对照</button>';
  }
  function ionPanel(){
    if(model.wave||view.hunt)return;
    S.setPanel('正负粒子对照','<small>从探针沿当前朝向发射。两颗试验粒子的初速度、质量相同，电荷相反。</small>'+
      '<div class="sections">'+[['both','E + B'],['E','仅 E'],['B','仅 B']].map(([id,label])=>'<button data-do="force-'+id+'" aria-pressed="'+(beamMode===id)+'">'+label+'</button>').join('')+'</div>'+
      slider('ionSpeed','初速度',beamSpeed,.5,4,.25,' m/μs')+
      '<div class="dual"><button class="primary" data-do="emit">探针发射</button><button data-do="rerun" '+(!lastShot?'disabled':'')+'>原位重放</button></div>'+
      (beam?'<div class="reading ionReadout"><b id="ionClock"></b><div><span>＋</span> <strong id="plusSpeed"></strong></div><div><span>−</span> <strong id="minusSpeed"></strong></div></div><button class="soft" data-do="clearBeam">清除轨迹</button>':'')+
      '<small>荷质比 ±10¹¹ C/kg。每秒播放 1 μs，按 T 慢放。仅 B 时速率不变。到达源核心或越界时停止。</small>','beam');
    ionReadout();
  }
  function ionReadout(){
    if(!beam||!$('ionClock'))return;
    $('ionClock').textContent=beam.at.toFixed(2)+' μs';
    beam.pair.forEach(({speeds},j)=>{
      const k=Math.min(speeds.length-1,Math.round(beam.at*60));
      $(j?'minusSpeed':'plusSpeed').textContent=speeds[k].toFixed(3)+' m/μs'+(k===speeds.length-1?' · 已停止':'');
    });
  }
  function updateSection(){
    const n=view.slice,el=$('sliceSwitch'),legend=$('sliceLegend'),q=t[view.focus];
    el.setAttribute('aria-pressed',n!==0);
    $('sliceLabel').textContent=n?planes[n]:'切面';
    legend.hidden=!n;
    if(!n)return;
    const anchor=view.fixed??(player[axes[n]]+(ctl.mode===2?(n===1?-.62:-.44):0));
    const key=q.key+n;
    if(legend.dataset.key!==key){
      legend.dataset.key=key;legend.style.setProperty('--tone',q.color);
      legend.innerHTML='<span>'+q.key+'　0</span><i></i><span>'+F.sectionMax(model,view.focus)+' '+q.unit+'</span><b></b>';
    }
    legend.querySelector('b').textContent=axes[n].toUpperCase()+' '+anchor.toFixed(1)+' m';
  }
  function setSection(k){
    view.slice=k;view.fixed=null;previous='';
    updateSection();
    if($('panel').dataset.kind==='layers')layers();
    S.sound('scan');
  }
  function sampling(){
    return '<section class="sampleList"><div><b>定点记录</b><button class="soft" data-do="record">'+icon('pin',14)+'记录当前位置</button></div>'+
      pins.map(({position,values},i)=>'<button class="stored" data-do="recall-'+i+'"><b>'+'ABC'[i]+'</b><span>'+channel(view.focus,values[view.focus])+'<small>'+position.map(p=>p.toFixed(1)).join('　')+' m</small></span>'+icon('go',16)+'</button>').join('')+
      (pins.length?'<button data-do="clearPins" class="clearPins">清除记录</button>':'<small>记录完整的四场读数。点击记录返回采样点，最多保留最近三处。</small>')+'</section>';
  }
  function init(){
    W.init();
    $('instruments').innerHTML='<div class="readouts">'+t.map((a,i)=>'<button data-do="field-'+i+'" style="--tone:'+a.color+'" title="'+a.title+' · '+(i+1)+'"><span><strong>'+a.key+'</strong><em>'+a.title+'</em></span><b id="val'+i+'">—</b><small>'+a.unit+'</small></button>').join('')+'</div>';
    $('side').innerHTML='<button data-do="layers" class="soft">'+icon('layers',16)+'场图层</button>'+
      '<button id="sliceSwitch" data-do="slice" class="soft" title="场强切面 · X">'+icon('scan',16)+'<span id="sliceLabel">切面</span></button>'+
      '<button data-do="time" class="soft">'+icon('time',16)+'<em id="timeScale">1.0×</em></button>'+
      '<button data-do="home" class="soft">'+icon('target',16)+'回正</button>'+
      '<button id="ionTool" data-do="beam" class="soft" title="正负粒子对照 · J">'+icon('wave',16)+'粒子束</button>'+
      '<button id="hunter" data-do="level-6" class="soft">'+icon('bolt',16)+'限时追踪</button>';
    $('workspace').innerHTML='<div id="sliceLegend" hidden></div><div id="phaseMeter" hidden><small id="phaseText"></small><div><i></i><b></b></div></div><div id="feedback"></div>';
    $('panel').addEventListener('input',changed);
    $('panel').addEventListener('change',e=>{if(e.target.type==='checkbox')changed(e)});
  }
  function build(){
    beam=null;
    W.setDesign(level.keys.map((k,i)=>t[k].key+' 采样站'));
    W.build(model,view,clock.sandbox?[]:level.points);
    W.sync(index,clock.won);
    if(model.uniform)updateShot();
  }
  function load(i,sandbox){
    lastShot=null;index=0;scanned=0;near=false;phase=0;rate=1;previous='';flight=null;match=null;strobe=0;huntTime=49;huntPhase=0;lastCatch=-20;combo=0;following=false;
    level=levels[i];model=F.defaults();pins.length=0;W.pins(pins);$('sliceLegend').dataset.key='';
    view={slice:0,fixed:null,focus:level.keys[0],layers:[false,false,false,false],grid:false,arrows:true,context:true,vectors:true};
    player.set(.22,-.89,3.2);
    ctl.home=[.255,.352,16.95];ctl.limit=[-10,10,-6.5,6.5,-9,9];ctl.min=4.1;ctl.max=29;ctl.follow=4.9;ctl.move=4.5;
    if(i===1){model.mag=.53;model.charges[0][3]=12;model.charges[1][3]=-12}
    if(i===2){ctl.home=[-.46,.35,16.7];view.grid=true;model.mag=-1}
    if(i===3){
      model.uniform=true;ctl.home=[.33,.91,17.8];player.set(-4,0,0);
      launch={q:1,speed:5,angle:0,elevation:0};view.focus=2;view.vectors=false;
    }
    if(i===4){model.wave=true;ctl.home=[.5,.46,19.5];player.set(-4.6,-1.36,2.4)}
    if(i===5){model.charges.push([0,.7,-3.58,4]);view.layers[2]=true}
    if(i===6&&!sandbox){
      view.hunt=true;ctl.home=[.22,.49,19];ctl.move=5.35;model.flux=.55;
      level.points=level.points.map((p,j)=>orbit(j).toArray());
    }
    $('side').querySelector('[data-do="time"]').hidden=!!view.hunt;
    $('ionTool').hidden=!!view.hunt||model.wave;
    $('hunter').hidden=!!view.hunt||S.height<540;
    $('timeScale').textContent='1.0×';$('phaseMeter').hidden=!model.wave||sandbox;
    $('workspace').classList.toggle('withPhase',model.wave&&!sandbox);
    $('feedback').className='';
    $('actions').innerHTML='<button data-do="tune">'+icon('tune',16)+(model.uniform?'发射台':model.wave?'波形':'调场')+'</button>'+
      '<button data-do="inspect">'+icon('wave',16)+'测量</button>';
    build();setGoal();refreshDeck();hud();
    if(model.uniform)tuner();
  }
  function setGoal(){
    if(clock.sandbox)return;
    holdUntil=-1;goal.fromArray(model.uniform?targets[index]:level.points[index]);
    const er=level.er?.[index],mr=level.mr?.[index],polar=level.polar?.[index];
    const expected=F.sample({...model,er:er||1,mr:mr||1,mag:polar||1},goal.x,goal.y,goal.z,0);
    match={er,mr,polar,E:expected.readings[0],B:expected.readings[2],sign:Math.sign(expected.B[1])};
    W.sync(index);near=false;
  }
  function refreshDeck(){
    document.querySelectorAll('[data-do^="field-"]').forEach((el,i)=>{
      el.setAttribute('aria-pressed',i===view.focus);el.classList.toggle('also',view.layers[i]&&i!==view.focus);
    });
    W.stylePaths();
  }
  function field(i){
    view.focus=i;refreshDeck();S.sound('tick');previous='';
    if($('panel').dataset.kind==='inspect')inspect();
    if($('panel').dataset.kind==='layers')layers();
    if($('panel').dataset.kind==='tune'&&!model.uniform)tuner();
  }
  function targetSamples(){return F.sample(model,goal.x,goal.y,goal.z,phase)}
  function checks(){
    const sample=targetSamples(),c=[];
    if(level.er)c.push(['E',sample.readings[0],match.E,0]);
    if(level.mr)c.push(['B',sample.readings[2],match.B,2]);
    return {values:c,signOK:!level.mr||Math.sign(sample.B[1])===match.sign,pass:c.every(a=>Math.abs(a[1]/a[2]-1)<.05)};
  }
  function phaseSignal(){
    const k=level.keys[index],v=F.sample(model,goal.x,goal.y,goal.z,phase).vectors[k];
    const peak=F.sample({...model,mirror:false},0,0,0,0).vectors[k];
    const axis=k===0?1:2;
    return level.polar[index]*v[axis]/peak[axis];
  }
  function updateShot(){
    if(flight)return;
    steps=F.launch(launch,model,2.55);hit=F.closest(steps,targets[index]);
    W.preview(steps,targets[index]);
    if($('deviation'))$('deviation').textContent='最近偏差 '+hit.d.toFixed(2)+' m · 容差 0.50 m';
  }
  function fire(){
    if(flight||clock.won)return;
    S.trigger();S.sound('launch');flight={time:0,frame:0};rate=1;$('timeScale').textContent='1.0×';
    if($('panel').dataset.kind==='tune')$('panel').querySelectorAll('input,select,button[data-do="polarity"]').forEach(el=>el.disabled=true);
  }
  function pass(){
    S.stop();S.sound('ok');strobe=1;
    W.burst(goal,t[level.keys[index]].color);
    if(view.hunt){
      combo=clock.elapsed-lastCatch<4.3?combo+1:1;
      if(combo>1)huntTime+=1.2;
      lastCatch=clock.elapsed;
    }
    const old=level.keys[index];index++;scanned++;
    if(index>=level.keys.length){
      index=level.keys.length-1;scanned=level.keys.length;
      S.setPanel();W.sync(scanned,true);
      S.finish(['四个传感器已校准。试试改变介质，让电场减弱而电位移保持稳定。','三站电场匹配成功。介质极化降低了电场强度。','线圈和导磁材料已配合，磁镜重新工作。','三束粒子全部命中。磁场弯折轨迹，电场改变动能。','电场与磁场的方向和峰值都已记录。','电磁场联合校准完成。你可以进入限时追踪或自由巡航。','八个信标均已回收 · 剩余 '+Math.ceil(huntTime)+' 秒。'][levelId()]);
      return;
    }
    if(model.uniform){updateShot();if($('panel').dataset.kind==='tune')tuner()}
    else if($('panel').dataset.kind==='tune')S.setPanel();
    setGoal();previous='';
    if(view.hunt&&combo>1){S.message(combo+' 连击 · 时间 +1.2 秒','good',1100);return}
    S.message((model.uniform?'接收环命中':'已记录 '+t[old].key)+' · '+scanned+' / '+level.keys.length,'good',1480);
  }
  function approach(){
    S.stop();S.trigger();
    if(ctl.mode===2&&goal.distanceTo(player)>.95){
      ctl.yaw=Math.atan2(player.x-goal.x,player.z-goal.z);ctl.pitch=Math.asin(clamp((player.y-goal.y)/player.distanceTo(goal),-.95,.95));
    }
    following=true;
    S.navigate(goal,view.hunt?.56:.13,()=>{
      following=false;
      if(levelId()===1||levelId()===2||levelId()===5)tuner();
      else if(view.focus!==level.keys[index])S.message('切换到 '+t[level.keys[index]].key+' · '+t[level.keys[index]].title);
      else S.message('已到达 · 再按一次采样','good');
    });
  }
  function collect(){
    if(clock.won)return S.act('map');
    if(model.uniform)return fire();
    if(clock.sandbox)return inspect();
    if(ctl.tracking&&!(near&&view.hunt)){S.stop();return}
    if(!near)return approach();
    S.trigger();
    if(view.focus!==level.keys[index]){
      if(view.hunt){huntTime-=4;return S.mistake('场量错误 · 扣除 4 秒')}
      S.message('这里需要 '+t[level.keys[index]].key+' · 请先切换底部场量','warn');S.sound('fail');return;
    }
    if(model.wave&&phaseSignal()<.82)return S.mistake('还没到目标波峰。观察进度条，变绿时再次采样。');
    if(!model.wave){
      const c=checks();
      if(!c.pass||!c.signOK){
        tuner();return S.mistake(c.signOK?'读数偏离目标，请调整介质参数。':'方向相反，请切换线圈极性。',levelId()===5?5:0);
      }
    }
    pass();
  }
  function step(dt){
    phase+=dt*rate;
    if(beam&&rate&&beam.at<4.8){
      beam.at=Math.min(4.8,beam.at+dt*rate);
      W.ionProgress(beam.at);
    }
    if(view.hunt&&!clock.won){
      if(clock.started){
        huntTime-=dt;huntPhase+=dt;
        if(huntTime<=0){huntTime=0;return S.mistake('时间到。已回收 '+scanned+' / 8 个信标。',1)}
      }
      for(let i=index;i<Math.min(level.keys.length,index+3);i++){
        const p=orbit(i);
        W.moveRelay(i,p);level.points[i]=p.toArray();
        if(i===index)goal.copy(p);
      }
      if(following&&ctl.tracking)S.followPoint(goal);
      if(!ctl.tracking)following=false;
    }
    const range=goal.distanceTo(player);
    if(view.hunt&&range<=2.1)holdUntil=clock.play+.52;
    near=view.hunt?range<4.4&&clock.play<=holdUntil:range<=.85;
    if(view.hunt)hud();
    if(strobe>0){strobe=Math.max(0,strobe-dt*1.7);$('feedback').style.opacity=strobe*.6}
    if(flight){
      flight.time+=dt*rate;
      flight.frame=Math.min(steps.length-1,Math.floor(flight.time*120));
      W.animateShot(flight.frame);
      if(flight.frame>=(hit.d<.50?hit.index:steps.length-1)){
        W.animateShot(-1);flight=null;
        if($('panel').dataset.kind==='tune')tuner();
        if(hit.d<.5){
          if(clock.sandbox)S.message('脉冲命中','good');else pass();
        }else if(clock.sandbox)S.message('最近偏差 '+hit.d.toFixed(2)+' m');
        else S.mistake('脉冲偏离 '+hit.d.toFixed(2)+' m。试着调整极性、水平角和仰角。',4);
      }
    }
  }
  function hud(){
    if(!level)return;
    updateSection();
    probe=F.sample(model,player.x,player.y,player.z,phase);
    probe.readings.forEach((v,i)=>{const a=$('val'+i),txt=precision(v);if(a.textContent!==txt)a.textContent=txt});
    const required=t[level.keys[index]],distance=player.distanceTo(goal);
    let text='',name='',symbol='go';
    if(model.uniform){
      text='环 '+(index+1)+' / 3　偏差 <em>'+hit.d.toFixed(2)+' m</em><br>对准半径 0.50 m 的接收环';
      name=flight?'脉冲飞行中':'发射脉冲';symbol='bolt';
    }else if(clock.sandbox){
      text='自由移动探针，改变场源和介质。';name='查看矢量';symbol='wave';
    }else{
      const desc=model.wave?((level.polar[index]===1?'+':'−')+(level.keys[index]===0?'Y':'Z')+' 波峰'):required.title;
      const need=view.focus!==level.keys[index];
      const aim='<em>'+required.key+'</em> '+desc;
      if(ctl.tracking){name='停止导航';symbol='close';text='正在靠近 '+aim}
      else if(!near){
        text='前往 '+S.pad(index+1)+' 号站，采集 '+aim+'<br>距目标 <b>'+distance.toFixed(1)+' m</b>';
        name='靠近信标';
      }else if(need){text='切换到 <em>'+required.key+' · '+required.title+'</em> 后采样';name='切换至 '+required.key;symbol='layers'}
      else if(level.er||level.mr){
        const c=checks();text='目标 '+c.values.map(a=>'<em>'+a[0]+' '+channel(a[3],a[2])+'</em>').join('　')+(level.mr?'<br>磁场朝 '+(match.sign>0?'+Y':'−Y'):'');
        name=c.signOK&&c.pass?'确认校准':'校验读数';symbol='scan';
      }else{text=model.wave?'捕捉 '+aim:'信标已连接 · 采集 '+aim;name='采集 '+required.key;symbol='scan'}
      if(model.wave){
        const v=phaseSignal();
        $('phaseMeter').classList.toggle('ok',v>=.82);$('phaseText').textContent=desc+'　'+percent(v);
        $('phaseMeter').querySelector('b').style.left=clamp(v*.5+.5,0,1)*100+'%';
      }
    }
    if(view.hunt){
      text='<em>'+Math.ceil(huntTime)+' 秒</em>　回收 '+scanned+' / 8　连击 '+combo+'<br>捕获 <b>'+required.key+'</b> · '+distance.toFixed(1)+' m'+(near?' · 在范围内':'');
      name=near?'捕获信标':ctl.tracking?'停止追踪':'锁定追踪';
      symbol=near?'bolt':'target';
    }
    if(clock.won&&!clock.sandbox){name='选择任务';symbol='map'}
    const stamp=text+scanned+name;
    if(previous!==stamp){
      previous=stamp;
      S.objective(text,clock.sandbox?'':level.keys.map((_,i)=>'<i class="'+(i<scanned?'lit':'')+'"></i>').join(''));
      S.actionButton(name,symbol);
    }
    const status=t[view.focus].key+'  ·  εᵣ '+model.er+'   μᵣ '+model.mr+(rate===0?'    相位冻结':'');
    if($('status').textContent!==status)$('status').textContent=status;
    if(!$('panel').hidden)panelReadout();
  }
  function inspect(){
    const type=t[view.focus];
    S.setPanel(type.key+' · '+type.title,'<div class="component" id="vectorDetails"></div>'+
      '<p>'+[
        '单位正电荷受到的电场力。箭头指向正试探电荷的受力方向。',
        '电位移 D = ε₀εᵣE。沿闭合面向外的总通量等于包围的自由电荷。',
        '磁感应强度 B = μ₀μᵣH。磁力 qv × B 始终垂直于速度。',
        '磁场强度 H 描述自由电流产生的磁场。在这里保持线圈电流，改磁导率只改变 B。'
      ][view.focus]+'</p><button class="soft" data-do="layers">'+icon('layers',16)+'叠加多种场量</button>'+
      ionTool()+sampling()+'<small>'+ (model.wave?'平面波横向分量分别缩放展示。传播已放慢。':model.uniform?'匀强场示意。弹道使用游戏时间和缩放后的力系数。':'点电荷与磁偶极子的叠加，源核心内设有数值上限。均匀、线性、各向同性介质中 E 与 D 同向，B 与 H 同向。')+'</small>','inspect');
    panelReadout();
  }
  function panelReadout(){
    if($('panel').dataset.kind==='beam')return ionReadout();
    if($('vectorDetails')){
      const {vectors,readings}=F.sample(model,player.x,player.y,player.z,phase);
      const i=view.focus;
      attach('vectorDetails','<strong>'+channel(i,readings[i])+'</strong>'+vectors[i].map((v,j)=>'<span>'+('XYZ'[j])+'<b>'+precision(v*t[i].scale)+'</b></span>').join(''));
    }
    if($('calibration')&&match){
      const c=checks();
      attach('calibration',c.values.map(([key,v,d,i])=>'<div class="'+(Math.abs(v/d-1)<.05?'ready':'')+'"><span>'+key+' 站点 '+precision(v)+'</span><b>目标 '+channel(i,d)+'</b></div>').join('')+
        (level.mr?'<div class="'+(c.signOK?'ready':'')+'">方向 '+(c.signOK?'一致':'相反')+' · 目标 '+(match.sign>0?'+Y':'−Y')+'</div>':''));
    }
    if($('deviation'))$('deviation').classList.toggle('ready',hit.d<.50);
  }
  function check(k,n,value){
    return '<label class="toggle">'+n+'<input type="checkbox" data-scope="'+k+'" '+(value?'checked':'')+'></label>';
  }
  function layers(){
    S.setPanel('场图层',t.map((a,i)=>check('extra'+i,'<span style="--tone:'+a.color+'"><b>'+a.key+'</b>'+a.title+'</span>',view.layers[i]||view.focus===i)).join('')+
      '<small>底部切换主场。勾选其他场量可叠加，重合的线会略微错开显示。</small>'+
      '<hr><b>场强切面</b><div class="sections">'+planes.map((plane,k)=>'<button data-do="slice-'+k+'" aria-pressed="'+(view.slice===k)+'">'+plane+'</button>').join('')+'</div>'+
      (view.slice?check('anchor','固定当前切面',view.fixed!=null)+'<small>颜色从深蓝到金色，等值线使用对数刻度。最亮的区域已达到或超过量程上限。</small>':'')+
      '<hr>'+check('vectors','探针矢量',view.vectors)+check('grid','空间箭头阵列',view.grid)+
      (model.wave?'':check('context','背景场线',view.context)+check('arrows','场线方向',view.arrows)),'layers');
    $('panel').querySelector('[data-scope="extra'+view.focus+'"]').disabled=true;
  }
  function slider(key,label,val,min,max,step,unit=''){
    return '<label class="knob"><span>'+label+'<em id="out-'+key+'">'+val+unit+'</em></span><input type="range" data-scope="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" data-unit="'+unit+'"></label>';
  }
  function tuner(){
    let html='';
    if(model.uniform){
      html='<div class="reading" id="deviation">最近偏差 '+hit.d.toFixed(2)+' m · 容差 0.50 m</div>'+
        slider('angle','水平角',launch.angle,-85,85,1,'°')+slider('elevation','仰角',launch.elevation,-30,30,1,'°')+
        slider('speed','初速度',launch.speed,3,7,.25,' m/s')+
        '<button class="soft" data-do="polarity">粒子电荷 '+(launch.q>0?'＋':'−')+' · 点击反转</button>'+
        '<small>调整角度使虚线穿过接收环。'+(clock.sandbox?'自由实验。':'还可失误 '+(4-clock.attempts)+' 次。')+'</small>';
    }else if(model.wave){
      html=check('mirror','叠加反向波，观察驻波',model.mirror)+
        slider('er','相对介电常数 εᵣ',model.er,1,8,.5)+slider('mr','相对磁导率 μᵣ',model.mr,1,8,.5)+
        '<small>演示采用固定波长，传播放慢。介质的折射率越大，波峰移动越慢。E 沿 Y 轴，B 沿 Z 轴。视觉振幅各自归一化，探针读数使用实际单位。</small>';
    }else{
      html=(!clock.sandbox&&(level.er||level.mr)?'<div id="calibration" class="reading"></div>':'')+
        slider('er','相对介电常数 εᵣ',model.er,1,8,.5)+slider('mr','相对磁导率 μᵣ',model.mr,1,8,.5)+
        '<button class="soft" data-do="reverse">线圈极性 '+(model.mag>0?'＋':'−')+' · 点击反转</button>'+
        (clock.sandbox?slider('flux','自由电荷倍数',model.flux,.2,3,.2,'×')+
          '<div class="dual"><button data-do="addPlus">放置 ＋</button><button data-do="addMinus">放置 −</button></div><button class="soft" data-do="removeSource">撤销新增场源</button>'+
          '<small>在探针位置放置 4 nC 点电荷，最多同时保留八个场源。</small>':'<small>调节均匀介质，观察 E 和 B。D 由自由电荷决定，H 由给定的磁偶极矩决定。</small>');
    }
    S.setPanel(model.uniform?'脉冲发射台':model.wave?'行波与驻波':'场源与介质',html,'tune');
    panelReadout();
  }
  function changed(e){
    const el=e.target,k=el.dataset.scope;
    if(!k)return;
    if(e.type==='change'&&el.type==='checkbox')return;
    const v=el.type==='checkbox'?el.checked:Number(el.value);
    if(k==='ionSpeed'){beamSpeed=v;$('out-ionSpeed').textContent=v+' m/μs';return}
    if(beam&&['er','mr','mag','flux'].includes(k)){beam=null;W.clearIons()}
    if(k==='anchor')view.fixed=v?player[axes[view.slice]]+(ctl.mode===2?(view.slice===1?-.62:-.44):0):null;
    else if(k.startsWith('extra'))view.layers[+k.slice(5)]=v;
    else if(['angle','elevation','speed'].includes(k)){
      if(flight)return;launch[k]=v;updateShot();
    }else if(k in model)model[k]=v;
    else view[k]=v;
    if($('out-'+k))$('out-'+k).textContent=v+el.dataset.unit;
    if(k==='mirror'&&!clock.sandbox&&v)S.message('驻波用于观察。采样时将恢复行波。');
    W.stylePaths();S.trigger();hud();
  }
  function action(a){
    if(a.startsWith('force-')){
      beamMode=a.slice(6);
      if(beam)releasePair(true);else ionPanel();
      return;
    }
    if(a.startsWith('field-'))return field(+a.slice(6));
    if(a.startsWith('slice-'))return setSection(+a.slice(6));
    if(a.startsWith('recall-')){
      const rec=pins[+a.slice(7)];
      if(rec){following=false;S.navigate(V(...rec.position),.09,()=>S.message('已回到记录点'));S.setPanel()}
      return;
    }
    if(['tune','layers','inspect','beam'].includes(a)&&$('panel').dataset.kind===a)return S.setPanel();
    switch(a){
      case 'go':
        if(!clock.sandbox&&!view.hunt&&near&&!model.uniform&&!clock.won&&view.focus!==level.keys[index])return field(level.keys[index]);
        if(model.mirror&&!clock.sandbox&&near){model.mirror=false;S.setPanel();S.message('已恢复行波');return}
        return collect();
      case 'beam':return ionPanel();
      case 'emit':return releasePair();
      case 'rerun':return releasePair(true);
      case 'clearBeam':lastShot=beam=null;W.clearIons();return ionPanel();
      case 'slice':return setSection((view.slice+1)%4);
      case 'record':
        if(pins.length===3)pins.shift();
        pins.push({position:player.toArray(),values:F.sample(model,...player.toArray(),phase).readings});
        W.pins(pins);S.sound('ok');inspect();return;
      case 'clearPins':pins.length=0;W.pins(pins);inspect();return;
      case 'tune':return tuner();
      case 'inspect':return inspect();
      case 'layers':return layers();
      case 'reverse':
        model.mag*=-1;build();tuner();return;
      case 'polarity':
        if(flight)return;
        launch.q*=-1;updateShot();tuner();return;
      case 'addPlus':case 'addMinus':
        if(!clock.sandbox||model.uniform||model.wave)return;
        if(model.charges.length>=8)return S.message('场源数量已达上限。');
        if(model.charges.some(p=>Math.hypot(p[0]-player.x,p[1]-player.y,p[2]-player.z)<1.48))return S.message('与其他电荷太近，请稍稍移开探针。');
        model.charges.push([...player.toArray(),a==='addPlus'?4:-4]);build();return;
      case 'removeSource':
        if(clock.sandbox&&model.charges.length>(levelId()===5?3:2)){model.charges.pop();build()}else S.message('没有新增场源。');
        return;
      case 'time':
        if(view.hunt)return;
        rate=rate===1?.25:rate===.25?0:1;
        $('timeScale').textContent=rate===0?'冻结':rate===.25?'0.25×':'1.0×';
        S.message(rate===0?'场的演化已冻结，仍可驾驶探针。':'场演化速度 '+rate+'×');return;
    }
  }
  function node(id){
    const i=+id.slice(5);
    if(i===index){if(near)collect();else approach()}
    else if(level.points[i]){following=false;S.navigate(V(...level.points[i]));S.message('当前校准目标是 '+S.pad(index+1)+' 号站。')}
  }
  function pick(ray){
    const a=W.pick(ray);if(!a)return;
    if(a.type==='relay')node('point'+a.key);
    else if(a.type==='source'){
      const q=model.charges[a.key];
      const target=V(...q),outside=player.clone().sub(target).normalize().multiplyScalar(1.38);
      S.navigate(target.add(outside));S.message('场源 '+(q[3]*model.flux).toFixed(1)+' nC · 正在靠近');
    }
  }
  function key(code){
    const n='Digit1 Digit2 Digit3 Digit4'.split(' ').indexOf(code);
    if(n>=0)field(n);
    if(code==='KeyX')action('slice');
    if(code==='KeyJ')releasePair();
    if(code==='KeyT')action('time');
    if(code==='KeyL')action('layers');
    if(code==='KeyG')action('tune');
  }
  const guide=()=>'<p>数字键 1–4 切换 E、D、B、H。按 L 叠加场线与箭头阵列，G 调场，T 慢放或冻结，X 切换切面。静态场中按 J 发射正负两颗粒子，点「粒子束」可单独观察电场力或磁场力。测量面板可记录读数并回到原处。点空白处会沿当前高度飞行。</p><p>任务图谱可直接选择任意关卡，再点「自由探索」进入对应的实验。场线上的光点只指示方向，不代表粒子流速。坐标以米为单位。</p>';
  S.start({levels,init,load,hud,step,action,pick,node,key,guide,theme:W.theme,paint:dt=>W.paint(dt,phase),
    focus:()=>clock.sandbox?V():goal});
})();
