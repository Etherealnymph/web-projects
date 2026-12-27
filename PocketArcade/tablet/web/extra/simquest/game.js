/* SimQuest – all tasks use the same mutable electrical state as the 3D scene. */
'use strict';
(()=>{
  const S=Space,{V,$,settings,player,ctl,clock,icon,clamp,pad}=S;
  if(!S.T)return;
  const C=Circuit,W=Fabric,{levels,guide}=C;
  let model,reading,die=false,view='signal',id='F1',todo,stage=0,seed=0,source=0,chart,chartTime=-1,snap='';
  const nodes=[...C.components,...C.blocks],goalPoint=V(),endpoint=V();
  const has=id=>C.blocks.some(a=>a.id===id);
  const nodeBy=id=>nodes.find(a=>a.id===id);
  const job=()=>!clock.sandbox&&!clock.won&&todo[stage];
  const target=()=>guide[job()]?.[0]||'';
  const goal=()=>job()&&has(target())!==die?die?'':'U1':job()==='short'?'':target();
  const amps=()=>Math.round(1000*reading.current)+' mA',mhz=()=>Number(reading.freq.toFixed(2))+' MHz';
  const location=a=>goalPoint.set(a.x,W.top(a),a.z);
  const action=(cmd,n,ico='',extra='')=>'<button data-do="'+cmd+'" class="soft '+extra+'">'+(ico?icon(ico,16):'')+n+'</button>';
  const group=(title,content)=>'<div class="reading"><span>'+title+'</span><strong>'+content+'</strong></div>';
  let trace,range=Infinity,signal=0,arrow=0,dy=0,angle=0,lastBeep=-1;
  const tracePoint=V();
  const away=()=>trace&&(trace.layer==='die')!==die;
  const locked=()=>trace&&!away()&&range<1.28;
  function scan(){
    if(!trace||away()){range=Infinity;W.locate(null);return}
    const y=W.floorAt(trace.x,trace.z);
    tracePoint.set(trace.x,y+1.47,trace.z);
    const dx=trace.x-player.x,dz=trace.z-player.z;
    dy=tracePoint.y-player.y;
    // Read direction in the current camera's floor plane, not world axes.
    angle=Math.atan2(dx,-dz)+ctl.yaw;
    range=tracePoint.distanceTo(player);
    signal=100/(1+Math.pow(range/3.36,1.82));
    arrow=Math.round(angle*4/Math.PI+8)%8;
    W.locate(tracePoint,range,y);
    if(clock.started&&!clock.paused&&range<3&&!locked()&&clock.t-lastBeep>.34+.17*range&&settings.sfx){
      lastBeep=clock.t;S.sound('tick');
    }
  }
  function viewRadar(){
    const radar=$('traceDial');
    radar.hidden=!trace||away();
    if(radar.hidden)return;
    const z=dy>1.15?'升高':dy< -1.15?'降低':'高度合适';
    const signalText=(locked()?'已定位':(Math.hypot(trace.x-player.x,trace.z-player.z)<.4?'同一位置':['前方','右前','右侧','右后','后方','左后','左侧','左前'][arrow]))+' · '+z;
    radar.querySelector('i').style.transform='rotate('+angle.toFixed(3)+'rad)';
    radar.querySelector('b').textContent=signalText;
    radar.querySelector('small').textContent='信号 '+Math.round(signal)+'%';
    radar.querySelector('u').style.width=signal.toFixed(1)+'%';
    radar.classList.toggle('fixed',locked());
  }
  function pulse(){
    if(away())return switchScene(!die);
    S.setPanel();S.stop();S.trigger();
    const ok=locked();W.pingProbe(ok);
    if(!ok){
      S.sound('scan');
      S.message('扫描到断点 · '+$('traceDial').querySelector('b').textContent+'，距离 '+range.toFixed(1));
      return;
    }
    model.cuts=model.cuts.filter(k=>k!==trace.id);
    stage++;S.sound('ok');
    if(stage===todo.length){
      S.finish('三处断线均已修复。主控电源、片内时钟和串行闪存已重新连通。');
    }else{
      S.message(trace.label+'已恢复。请切换到'+(die?'主板':'芯片')+'继续追踪。','good',3000);
    }
    update();
  }
  // An optional manual probe follows an actual board or die interconnect.
  // Curves on the small scope always describe the nearest end component.
  const boardWires=[
    ['5V','J1','F1','输入'],['F1','F1','U2','保险'],['3V3','U2','U1','稳压'],
    ['REG','U2','C2','滤波'],['C1','C2','C1','左支'],['C3','C2','C3','右支'],
    ['CLK','X1','U1','时钟'],['DATA','U1','J2','数据'],['OUT','J2','U3','闪存'],
    ['BUS','U3','J3','调试'],['LED','U1','D1','状态']
  ];
  const dieWires=[
    ['CLK','PLL','ALU','时钟'],['DATA','ALU','SRAM','写入'],['OUT','SRAM','BUS','回读'],
    ['BUS','I/O','BUS','输入'],['LED','ALU','BUS','运算']
  ];
  let wire=null;
  const wires=()=>die?dieWires:boardWires,nowOn=V(),ahead=V();
  function leaveWire(restore=true){
    if(!wire)return;
    wire=null;W.inspectPath('');
    $('wireStrip').replaceChildren();$('wireStrip').hidden=true;
    document.documentElement.removeAttribute('data-wire');
    if(restore)update();
  }
  function wireMenu(){
    if(trace)return S.message('当前任务请用探测脉冲寻找断点');
    if($('panel').dataset.kind==='wires'){S.setPanel();return}
    leaveWire();S.stop();
    S.setPanel('沿线巡检','<small>点选铜线，拖动进度条检查任意位置。也可播放巡检，按 V 切换局部或第一视角。</small><div class="wireList">'+
      wires().map(([name,a,b,n])=>{
        const on=W.pathNamed(name).powered;
        return '<button data-do="wire-'+name+'"><b>'+n+'</b><span>'+a+' → '+b+'</span><small class="'+(on?'pass':'off')+'">'+(on?'有信号':'无信号')+'</small></button>';
      }).join('')+'</div><small>亮线为选择的网络。波形显示最近端点的模型读数，巡检进度是几何位置，动画速度不代表信号的实际传播速度。</small>','wires');
  }
  function startWire(name,t=0){
    if(trace)return;
    const line=wires().find(x=>x[0]===name);
    if(!line)return;
    leaveWire(false);S.stop();S.setPanel();view='signal';side();
    const [,a,b,n]=line;
    const path=W.pathNamed(name);
    wire={name,a,b,t,play:false,path};
    W.sync(model,reading,view,'','');W.inspectPath(name);
    document.documentElement.dataset.wire='yes';
    const el=$('wireStrip');
    el.hidden=false;
    el.innerHTML='<div><b>'+name+' · '+n+'</b><output id="wireValue"></output>'+action('wireend','','close')+'</div>'+
      '<input type="range" min="0" max="1000" aria-label="沿线位置" id="wireRange" value="'+Math.round(t*1000)+'">'+
      '<div>'+action('goto-'+a,a)+action('wireplay','巡检','play')+action('goto-'+b,b)+'</div>';
    el.querySelector('[data-do=wireend]').setAttribute('aria-label','结束巡线');
    $('wireRange').addEventListener('input',e=>{
      wire.t=e.target.value/1000;wire.play=false;wireStep(0,true);
    });
    S.sound('scan');wireStep(0,true);
  }
  function wireStep(dt,scrub=false){
    if(!wire)return;
    if(wire.play){
      wire.t=Math.min(1,wire.t+dt*.165*settings.speed);
      if(wire.t===1)wire.play=false;
    }
    const {name,a,b,t,path}=wire;
    W.setCursor(t);W.wirePosition(name,t,nowOn);
    player.set(nowOn.x,die?2.34:2,nowOn.z);
    if(ctl.mode===2&&(wire.play||scrub)){
      const walk=t>.96?-1:1;
      W.wirePosition(name,t+.04*walk,ahead).sub(nowOn).multiplyScalar(walk);
      const yaw=Math.atan2(-ahead.x,-ahead.z);
      ctl.yaw+=Math.atan2(Math.sin(yaw-ctl.yaw),Math.cos(yaw-ctl.yaw))*(scrub?1:1-Math.exp(-dt*9));
      ctl.pitch=.81;
    }
    const nearest=t<.5?a:b;
    if(id!==nearest){id=nearest;snap=''}
    const el=$('wireValue'),pct=Math.round(t*100),text=(path.powered?'有信号':'无信号')+' · '+pct+'%';
    if(text!==el.textContent){el.textContent=text;el.className=path.powered?'pass':'off'}
    const button=$('wireStrip').querySelector('[data-do=wireplay]');
    if(button.dataset.running!==String(wire.play)){
      button.dataset.running=String(wire.play);button.innerHTML=icon(wire.play?'pause':'play',14)+(wire.play?'暂停':'巡检');
    }
    if(!scrub)$('wireRange').value=Math.round(t*1000);
  }
  function init(){
    W.init();
    $('workspace').innerHTML='<div id="wireStrip" hidden></div><button id="traceDial" data-do="go" hidden><i>↑</i><span><b></b><small></small><span><u></u></span></span></button>';
    $('actions').innerHTML=action('parts','元件','pin')+action('hint','提示','help');
    $('instruments').innerHTML='<button data-do="measure" id="meter"><div class="meterLabel"><strong id="meterId"></strong><span id="meterName"></span>'+icon('wave',16)+'</div>'+
      '<div class="meterMain"><div><strong id="meterValue"></strong><span id="meterNote"></span></div><canvas width="360" height="100" id="scope"></canvas></div></button>';
    chart=$('scope').getContext('2d');
    $('panel').addEventListener('change',e=>{
      const el=e.target,k=el.dataset.circuit;
      if(!k)return;
      model[k]=['sum','carry'].includes(k)?el.value:+el.value;
      S.trigger();update();S.sound('tick');refreshPanel(k);
    });
  }
  function load(i,sandbox){
    seed=(seed+1)%165013;
    model=C.config(i,seed,sandbox);
    todo=levels[i].steps;stage=0;source=0;
    view='signal';snap='';
    if(sandbox)$('missionName').textContent='芯片自由行';
    switchScene(!sandbox&&has(target()),false);
  }
  function switchScene(toDie,animate=true){
    leaveWire(false);S.stop();S.setPanel();
    die=toDie;W.show(die);
    id=goal()||(die?'ALU':job()==='short'?'U2':'U1');
    document.documentElement.dataset.scene=die?'die':'board';
    if(animate){
      S.cameraMode(0,true);S.sound('scan');
      const screen=$('screen');
      if(settings.motion!=='low')screen.animate?.([{opacity:.2,filter:'brightness(1.9)'},{opacity:1,filter:'none'}],{duration:360});
      S.message(die?'已进入 U1 · 裸片视图':'已回到 PCB · 整板视图');
    }
    side();update();
  }
  function side(){
    $('side').innerHTML='<div class="scaleBar">'+action('change-scale',die?'返回 PCB':'进入芯片',die?'layers':'chip','zoomIn')+'</div>'+
      '<div class="viewModes">'+[['signal','走线','wave'],['heat','热成像','scan'],['layers','分层','layers']].map(([k,t,i])=>
        '<button class="soft" aria-pressed="'+(view===k)+'" data-do="mode-'+k+'">'+icon(i,16)+'<span>'+t+'</span></button>').join('')+'</div>'+
        (C.fault(job(),seed)?'':action('wires','巡线','compass','wireMenu'));
  }
  function update(){
    reading=C.simulate(model);trace=C.fault(job(),seed);scan();viewRadar();
    W.sync(model,reading,view,trace?'':id,trace?'':goal());
    chartTime=-1;snap='';hud();
  }
  function meter(a){
    const t=reading.temperature(a.id).toFixed(1)+' °C';
    const v=a.id==='J1'?5:a.id==='F1'?reading.vin:!reading.passed.supplyTrace&&(a.id==='U1'||has(a.id))?0:reading.rail;
    const timing=['PLL','X1','J3','BUS','U3','ALU','J2','SRAM','I/O'].includes(a.id);
    const f=a.id==='X1'?reading.output?24:0:reading.freq;
    const heat=view==='heat';
    return {v,f,t,timing,
      label:heat?t:timing?Number(f.toFixed(2))+' MHz':v.toFixed(2)+' V',
      note:heat?v.toFixed(2)+' V　'+amps():timing?v.toFixed(2)+' V　'+t:(a.id==='F1'&&!model.fuse?'输入 5.00 V · 断路':amps()+'　'+t)};
  }
  function draw(a,m){
    if(!chart||clock.t-chartTime<.063&&chartTime>=0)return;
    chartTime=clock.t;
    const c=chart,w=c.canvas.width,h=c.canvas.height;
    c.clearRect(0,0,w,h);c.lineWidth=1;c.strokeStyle='#71b9b342';c.beginPath();
    for(let x=0;x<w;x+=20){c.moveTo(x,0);c.lineTo(x,h)}
    for(let y=10;y<h;y+=20){c.moveTo(0,y);c.lineTo(w,y)}
    c.stroke();
    const color=view==='heat'?'#ffbb68':'#87ffce';
    const t=settings.motion==='low'?0:clock.t,stop=['J2','U3','J3','BUS','I/O'].includes(a.id)&&!reading.link;
    c.save();c.beginPath();c.shadowBlur=8;c.shadowColor=color;c.strokeStyle=color;c.lineWidth=3;
    let prev=-1;
    for(let x=0;x<=w;x+=2){
      const phase=(x/w*5+.13*t)*m.f/80;
      const wave=m.timing?(m.f&&!stop?Number(phase%1<.5):0):1;
      const y=85-wave*m.v*13;
      if(x&&Math.abs(prev-y)>8)c.lineTo(x,prev);
      c.lineTo(x,y);prev=y;
    }
    c.stroke();c.restore();
  }
  function hud(){
    if(!model)return;
    const a=nodeBy(id),m=meter(a),need=job(),isFree=clock.sandbox;
    if(snap!==id+'|'+need+'|'+view+'|'+clock.won+'|'+isFree){
      snap=id+'|'+need+'|'+view+'|'+clock.won+'|'+isFree;
      $('meterId').textContent=id;$('meterName').textContent=a.name;
      $('meterValue').textContent=m.label;$('meterNote').textContent=m.note;
      const progress=todo.map((k,i)=>'<i class="'+(i<stage?'lit':i===stage?'now':'')+'"></i>').join('');
      if(isFree){
        S.objective('点选器件测量，切换分层、热成像或进入芯片。','');
        S.actionButton('检查 '+id,'scan');
      }else if(clock.won){
        S.objective(stage===todo.length?'主板测试通过':'请重新挑战',progress);
        S.actionButton('任务图谱','map');
      }else if(trace){
        S.objective(trace.label,progress);
      }else{
        const change=has(target())!==die,focus=need==='short'?'C1 / C2 / C3':target();
        S.objective('<b>'+focus+'</b>　'+guide[need][1],progress);
        S.actionButton(change?die?'回到主板':'进入芯片':need==='short'&&view!=='heat'?'扫描热斑':need==='short'?'检查电容':'检查 '+target(),change?'chip':need==='short'?'scan':'target');
      }
    }
    if(trace){
      viewRadar();
      const phase=away()?die?'回到 PCB，查找':'进入 U1，查找':locked()?'定位成功，修复':'循信号强度查找';
      S.objective(phase+' <b>'+trace.label+'</b>');
      S.actionButton(away()?(die?'回到主板':'进入芯片'):locked()?'修复断线':'脉冲探测',away()?'chip':locked()?'bolt':'scan');
    }
    draw(a,m);
    const msg=(die?'U1  /  DIE':'SQ-01  /  PCB')+'　'+(isFree?'自由探索':pad(Math.floor(clock.elapsed/60))+':'+pad(Math.floor(clock.elapsed%60))+'　失误 '+clock.attempts+'/'+(clock.level===6?5:3));
    if($('status').textContent!==msg)$('status').textContent=msg;
  }
  function select(a){
    if(a.id===id)return;
    id=a.id;update();
  }
  function approach(n){
    leaveWire();
    const a=nodeBy(n);if(!a)return;
    if(has(n)!==die)switchScene(has(n));
    S.setPanel();S.stop();select(a);S.trigger();
    const dst=location(a);
    if(player.distanceTo(dst)<1.72){inspect();return}
    const elevated=view==='layers'&&(die||n==='U1');
    let y=Math.max(dst.y+.97,die?1.7:1.91);
    const z=clamp(a.z+(ctl.mode===2?1.48:.71),-5.45,5.45);
    endpoint.set(a.x,y,z);
    endpoint.y=Math.max(y,W.floorAt(a.x,z)+.48,elevated?3.85:0);
    S.navigate(endpoint,.14,()=>{
      if(id!==n)return;
      if(ctl.mode===2){
        ctl.yaw=0;ctl.pitch=Math.atan2(player.y+.15-W.top(a),player.z-a.z);
      }
      inspect();
    });
  }
  function inspect(){
    S.stop();S.sound('scan');
    const a=nodeBy(id);
    S.setPanel('<em>'+a.id+'</em> '+a.name,panelBody(a),'check');
  }
  function refreshPanel(key=''){
    if($('panel').dataset.kind!=='check')return;
    const y=$('panel').scrollTop;
    $('panel').querySelector('section').innerHTML=panelBody(nodeBy(id));
    if(key)$('panel').querySelector('[data-circuit="'+key+'"]')?.focus({preventScroll:true});
    $('panel').scrollTop=y;
  }
  function choose(title,k,list,suffix=''){
    return '<label class="choose">'+title+'<select data-circuit="'+k+'">'+list.map(x=>'<option value="'+x+'" '+(x===model[k]?'selected':'')+'>'+x+suffix+'</option>').join('')+'</select></label>';
  }
  function validTarget(k){return k===job()||clock.sandbox}
  function checkButton(k,title='确认并检测'){
    if(!validTarget(k))return '<small>'+(reading.passed[k]?'这项检测已通过。':'按左上角的任务指引，先完成当前步骤。')+'</small>';
    return '<button class="primary wide" data-do="test-'+k+'">'+icon('check',17)+' '+title+'</button>';
  }
  function selectOnly(k,body){return validTarget(k)?body:''}
  function panelBody(a){
    const k=a.id,m=meter(a),on=reading.output;
    const data='<div class="metrics"><strong>'+m.label+'</strong><span>'+m.note+'</span></div>';
    const text=data+'<p>'+a.info+'</p>';
    if(k==='J1')return text+action('goto-F1','检查 F1','next');
    if(k==='U1')return text+group('内核频率',mhz())+group('电源状态',on?'运行中':'停机')+action('change-scale','进入芯片内部','chip');
    if(k==='F1')return text+group('输入端','5.00 V')+group('输出端',reading.vin.toFixed(2)+' V')+checkButton('fuse',model.fuse?'取下保险丝':'装入保险丝');
    if(k==='U2'){
      const r=[.55,1,1.1,1.5,2,2.2,2.5,3.3,4.4];
      return text+group('目标电压','3.30 V')+'<code>Vout = 1.10 × (1 + Rt / Rb)</code>'+selectOnly('reg',choose('上臂 Rt','rt',r,' kΩ')+choose('下臂 Rb','rb',r,' kΩ'))+
        group('输出电压',reading.rail.toFixed(2)+' V')+checkButton('reg');
    }
    if(k[0]==='C')return text+group('温度',m.t)+group('支路电流',((k==='C'+model.short)?(reading.rail/.72*1000).toFixed(0):'0')+' mA')+
      '<div class="caps">'+['C1','C2','C3'].map(x=>action('goto-'+x,x,'',x===id?'on':'')).join('')+'</div>'+
      checkButton('short',clock.sandbox&&k!=='C'+model.short?'模拟支路短路':'替换 '+k);
    if(k==='J2')return text+(validTarget('bus')?harness():group('连接',reading.link?'全部就绪':'待连接'))+checkButton('bus','测试三条线路');
    if(k==='PLL')return text+'<code>f = 24 × N / M　目标 80 MHz</code>'+selectOnly('pll',choose('倍频 N','n',Array.from({length:15},(_,i)=>i+1))+choose('分频 M','d',[1,2,3,4,5,6,8]))+group('当前频率',mhz())+checkButton('pll','锁定频率');
    if(k==='ALU')return text+selectOnly('logic',choose('和位 S','sum',Object.keys(C.gates))+choose('进位 C','carry',Object.keys(C.gates)))+truth()+checkButton('logic','校验四组输入');
    if(k==='SRAM')return text+memory()+checkButton('memory','验证奇偶校验');
    if(k==='D1')return text+'<div class="checks">'+['fuse','short','reg','bus','pll','logic','memory'].map((k,i)=>'<div class="'+(reading.passed[k]?'pass':'')+'">'+icon(reading.passed[k]?'check':'close',16)+['输入','温度','电压','跳线','频率','逻辑','存储'][i]+'</div>').join('')+'</div>'+checkButton('boot','执行自检');
    if(k==='X1')return text+group('PLL 输出',mhz())+action('goto-PLL','检查 PLL','next');
    return text+group('数据通道',reading.link&&on?'连通':'等待')+group('锁相状态',reading.stable?'稳定':'失锁')+action('goto-'+(die?'ALU':'J2'),die?'进入运算单元':'检查总线跳线','next');
  }


  const leads=['SCK','MOSI','NSS'],pads=['SI','CS','CK'],colors=['#71ddff','#ffb655','#75e5a5'];
  function harness(){
    const cords=model.pins.map((r,j)=>r<0?'':'<path stroke="'+colors[j]+'" d="M0 '+(20+44*j)+' C 43 '+(20+44*j)+',57 '+(20+44*r)+',100 '+(20+44*r)+'"/>').join('');
    const plug=(left,i)=>{
      const index=left?i:model.pins.indexOf(i),color=colors[index]||'var(--muted)';
      return '<button style="--c:'+color+'" class="socket '+(index===source?'on':'')+'" data-do="'+(left?'in-':'out-')+i+'">'+(left?leads:pads)[i]+'</button>';
    };
    return '<small>先选左侧信号，再点右侧接口。已占用的接口可以重新接线。</small><div class="wireBoard"><div>'+leads.map((_,i)=>plug(true,i)).join('')+'</div><svg viewBox="0 0 100 128" preserveAspectRatio="none">'+cords+'</svg><div>'+pads.map((_,i)=>plug(false,i)).join('')+'</div></div>';
  }
  function truth(){
    return '<table class="truth"><thead><tr><th>A</th><th>B</th><th>S</th><th>C</th><th>应为 SC</th></tr></thead><tbody>'+
      reading.tt.map(({a,b,sum,carry,ok})=>'<tr class="'+(ok?'pass':'')+'"><td>'+a+'</td><td>'+b+'</td><td>'+sum+'</td><td>'+carry+'</td><td>'+(a^b)+' '+(a&b)+' '+(ok?'✓':'×')+'</td></tr>').join('')+'</tbody></table>';
  }
  function memory(){
    const {rows,columns}=C.parity(model.cells);
    const flag=n=>'<strong class="'+(n?'odd':'even')+'">'+(n?'奇':'偶')+'</strong>';
    let html='<div class="matrix">';
    for(let i=0;i<16;i++){
      html+='<button class="'+(model.cells[i]?'one':'')+'" data-do="flip-'+i+'" aria-label="第'+(1+(i>>2))+'行第'+(1+i%4)+'列，'+model.cells[i]+'" '+(validTarget('memory')?'':'disabled')+'>'+model.cells[i]+'</button>';
      if(i%4===3)html+=flag(rows[i>>2]);
    }
    return html+columns.map(flag).join('')+'</div><small>点格子翻转 0 和 1，使每行每列都为偶校验。</small>';
  }
  function parts(){
    const listing=arr=>'<div class="partList">'+arr.map(a=>'<button data-do="goto-'+a.id+'" class="'+(id===a.id?'on':'')+'"><em>'+a.id+'</em><span>'+a.name+'</span><small>'+(view==='heat'?reading.temperature(a.id).toFixed(1)+'°C':a.group)+'</small></button>').join('')+'</div>';
    S.setPanel('元件导航','<small>点选任一元件，探针将自动靠近并测量。</small><b>PCB · 主板</b>'+listing(C.components)+'<b>U1 · 芯片</b>'+listing(C.blocks),'parts');
  }
  function nearest(){
    let min=Infinity,found;
    for(const a of W.targets){
      const d=player.distanceToSquared(location(a));
      if(d<min){found=a;min=d}
    }
    return found;
  }
  function verify(k){
    if(!validTarget(k))return;
    const free=clock.sandbox;
    if(k==='fuse')model.fuse=free?!model.fuse:true;
    if(k==='short'){
      if(id==='C'+model.short)model.short=0;
      else if(free)model.short=+id.slice(1);
    }
    if(k==='boot')model.boot=true;
    if(k==='memory'&&!free){
      // The stored parity bits protect a single corrupted bit. Do not accept an
      // unrelated even-parity codeword as a repair.
      const initial=C.grid(seed);
      if(initial.some((bit,i)=>bit!==model.cells[i])){
        const msg='原始数据只有一处翻转。请恢复多余的改动。';
        S.mistake(msg,clock.level===6?5:3);return;
      }
    }
    update();refreshPanel();
    if(free){S.sound('ok');S.message(reading.valid?'整板自检通过':'状态已更新，点 D1 查看自检结果');return}
    if(!reading.passed[k]){
      const why={short:'这颗电容没有短路。检查温度最高的支路。',reg:'把上臂调到下臂阻值的两倍。',bus:'检查时钟、数据和片选的对应接口。',pll:'频率不匹配。调整 N 和 M 的比值。',logic:'真值表仍有不正确的行。',memory:'仍有行或列未通过偶校验。',boot:'主板未通过自检。'};
      S.mistake(why[k]||'请检查通路。',clock.level===6?5:3);return;
    }
    stage++;S.setPanel();S.sound('ok');
    const done={fuse:'保险丝已接通',short:'过流解除',reg:'输出稳定在 3.30 V',bus:'三条总线全部连通',pll:'时钟锁定 80 MHz',logic:'半加器四项测试通过',memory:'SRAM 数据已恢复',boot:'全链路自检通过'};
    if(stage===todo.length){
      S.finish(done[k]+'。'+[
        '调整反馈比后，稳压器为主控提供了正确的供电。','短路支路已经移除，负载电流恢复到 150 mA。','时钟、数据、片选各归其位，串行闪存可以工作了。','片内时钟已经同步，时钟周期为 12.5 ns。','异或门计算和位，与门产生进位。','行列偶校验定位了单比特翻转，存储器恢复了原始内容。','从供电到逻辑和存储，七项检查全部通过。'
      ][clock.level]);
    }else{
      S.message(done[k]+' · 下一步，'+guide[job()][1],'good',3350);
      if(goal())id=goal();
      if(job()==='short'&&view!=='heat'){view='heat';side()}
      else if(job()!=='short'&&view==='heat'){view='signal';side()}
    }
    update();
  }
  function mode(k){
    const t=k===view?'normal':k;
    view=t;side();update();S.sound('scan');
    if($('panel').dataset.kind==='parts')parts();else refreshPanel();
    S.message(({signal:'走线 · 亮点表示模拟信号的传播方向',heat:'热成像 · 红色温度高，蓝色温度低',layers:die?'分层 · 基底、互连、功能电路':'分层 · 主控封装已抬起，可进入芯片',normal:'标准视图'})[t]);
  }
  function go(){
    if(clock.won&&!clock.sandbox)return S.act('map');
    if(clock.sandbox)return approach(id);
    if(trace)return pulse();
    if(has(target())!==die)return switchScene(!die);
    if(job()==='short'){
      if(view!=='heat')return mode('heat');
      return approach(/^C[123]$/.test(id)?id:'C1');
    }
    return approach(target());
  }
  function handle(cmd){
    S.trigger();
    if(cmd==='wires')return wireMenu();
    if(cmd.startsWith('wire-'))return startWire(cmd.slice(5));
    if(cmd==='wireend')return leaveWire();
    if(cmd==='wireplay'&&wire){
      if(wire.t>=1)wire.t=0;
      wire.play=!wire.play;wireStep(0,true);return;
    }
    leaveWire();
    if(cmd==='go')return go();
    if(cmd==='parts')return parts();
    if(cmd==='change-scale')return switchScene(!die);
    if(cmd==='hint')return S.message(clock.sandbox?'点选元件可改变状态。点 D1 检查整板是否正常。':levels[clock.level].tip,'',6200);
    if(cmd==='measure')return approach(id);
    const [k,n]=cmd.split('-'),r=+n;
    switch(k){
      case 'goto':return approach(n);
      case 'mode':return mode(n);
      case 'test':return verify(n);
      case 'in':source=r;return refreshPanel();
      case 'out':{
        if(!validTarget('bus'))return;
        const last=model.pins.indexOf(r);
        if(last>=0&&last!==source)model.pins[last]=-1;
        model.pins[source]=r;
        const next=model.pins.indexOf(-1);source=next<0?(source+1)%3:next;
        break;
      }
      case 'flip':if(!validTarget('memory'))return;model.cells[r]^=1;break;
      default:return;
    }
    S.sound('tick');update();refreshPanel();
  }
  function focus(){return trace&&!away()?tracePoint:location(nodeBy(id))}
  function pick(raycaster){
    if(trace&&!away()&&range<2.5){
      const ring=tracePoint.clone();ring.y-=1.39;
      if(raycaster.ray.distanceToPoint(ring)<.57){
        if(locked())pulse();else S.navigate(tracePoint,.13,()=>S.message('已到达，按修复断线。'));
        return;
      }
    }
    const selected=W.pick(raycaster.ray);
    if(selected.id)approach(selected.id);
    else if(!trace&&selected.wire)startWire(selected.wire.name,selected.wire.t);
    else if(selected.point){
      leaveWire();
      S.setPanel();
      const dest=selected.point;
      dest.y=trace?W.floorAt(dest.x,dest.z)+1.47:Math.max(dest.y,die&&view==='layers'?2.78:1.78);
      S.navigate(dest,.13,()=>select(nearest()));
    }
  }
  function key(code){
    const cmd={KeyI:'change-scale',KeyL:'mode-layers',KeyT:'mode-heat',KeyG:'mode-signal',KeyN:'parts',KeyB:'wires'}[code];
    if(cmd)handle(cmd);
  }
  function guideText(){
    return '<p>点击元件查看测量值，点击空白板面让探针飞往该处。点「元件」可跨板层导航。自由探索可以改写电路参数，试试断开供电或更换逻辑门。</p>'+
      '<p>I 切换主板和芯片，T 热成像，G 走线，L 分层，N 元件导航，B 沿线巡检。点选亮线后拖动游标，或点巡检自动查看。手动移动退出巡线。再次点击当前图层可关闭叠加显示。</p>'+
      '<small>板图与封装为示意模型。电压按理想反馈、限流和等效负载估算。温度、信号光点及波形的播放速度用于教学演示。</small>';
  }
  S.start({levels,init,load,step(dt){wireStep(dt);W.step(dt);scan()},paint:W.paint,resize:W.resize,framing:W.framing,focus,hud,pick,action:handle,key,node:approach,guide:guideText,
    get wire(){return wire},
    moving(){leaveWire();if(!ctl.tracking&&$('panel').hidden&&clock.sandbox&&clock.t-chartTime>.045){const a=nearest();if(a&&a.id!==id)select(a)}},
    get circuit(){return model},get reading(){return reading},get active(){return id},get layer(){return view},get die(){return die},get task(){return job()},get distance(){return range},get trace(){return trace}});
})();

