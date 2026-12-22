(function(E){
  'use strict';
  const {PI}=Math;
  const $=id=>document.getElementById(id);
  const fmt=n=>n.toLocaleString('zh-CN');
  const colors=['#7adeff','#ff806b','#ffd083'];
  function table(g,canvas,selected){
    const army=g.army,ctx=canvas.getContext('2d');
    const x=v=>450+v*.135,z=v=>760+v*.135;
    const box=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h);};
    const dot=(a,b,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(a,b,r,0,7);ctx.fill();};
    const name=(s,a,b,c='#fcf2d6')=>{
      ctx.font='bold 17px Microsoft YaHei';ctx.textAlign='center';
      const w=ctx.measureText(s).width+19;
      box(a-w/2,b-14,w,27,'#07161de8');ctx.fillStyle=c;ctx.fillText(s,a,b+6);
    };
    box(0,0,900,900,'#122823');
    if(army.fleet)box(0,773,900,127,'#164657');
    for(let i=0;i<32;i++)for(let j=0;j<32;j++){
      const c=E.random(Math.imul(i+1,73856093)^Math.imul(j,19349663)^g.id*937)();
      box(105+i*21.6,69+j*21.6,20.4,20.4,c>.78?'#435f51':c>.37?'#405054':'#544e43');
    }
    for(let i=0;i<=32;i+=4){
      box(104+i*21.6,68,2.5,692,'#aa9a74');box(104,68+i*21.6,692,2.5,'#aa9a74');
    }
    if(g.city.style==='river'){
      box(451,72,9,686,'#45abc5');
      for(let j=0;j<32;j++)box(449,74+j*21.6,13,3,'#d4ccb8');
    }
    if(g.city.style==='desert')box(106,70,688,687,'#efae5440');
    ctx.strokeStyle='#d7c398';ctx.lineWidth=7;ctx.strokeRect(105,69,691,691);
    for(const c of army.companies)if(c.n){
      dot(x(c.x)+(c.id%3-1)*1.6,z(c.z),1+Math.sqrt(c.n)*.27,colors[c.side>0?0:1]);
    }
    const f=army.fleet;
    if(f){
      for(const s of f.ships)if(s.hp)dot(x(s.x),z(s.z),4,colors[s.side>0?0:1]);
      for(const c of f.carriers)box(x(c.x)-5,z(c.z)-9,10,18,'#a7f6ff');
      name('海域 · 在空 '+f.airborne+' 架',690,828,colors[0]);
    }
    for(let i=0;i<4;i++){
      const v=army.fronts[i],a=x(v.x),b=z(v.z),open=g.map.state.open[i];
      const det=army.artillery[i];
      if(det.active||g.star.effect?.i===i){
        const bright=det.wait>.87;
        ctx.strokeStyle=g.star.effect?.i===i?'#7cffff':bright?'#fffacc':'#ffbf56';
        ctx.lineWidth=bright?5:2;
        ctx.beginPath();ctx.arc(a,b,bright?21:17,0,PI*2);ctx.stroke();
      }
      box(a-9,b-9,18,18,open?'#7dedb3':'#ec9564');
      name(v.name+' '+(open?'已破':Math.floor(v.progress)+'%'),a+[0,15,0,-15][i],b+[29,-35,-29,-35][i]);
    }
    name('中心广场 · '+Math.floor(g.capture)+'%',450,396);
    name('北 ↑',38,33);
    name('5.12 km',784,30);
    if(selected){
      const a=x(selected.x),b=z(selected.z);
      ctx.strokeStyle=colors[2];ctx.lineWidth=3;ctx.beginPath();ctx.arc(a,b,15,0,7);ctx.stroke();
    }
    const a=x(g.p.x),b=z(g.p.z);
    dot(a,b,8,'#09232c');dot(a,b,5,'#fff');
    ctx.save();ctx.translate(a,b);ctx.rotate(g.p.yaw);box(-2,-18,4,10,'white');ctx.restore();
    ctx.textAlign='left';ctx.font='17px Microsoft YaHei';
    ctx.fillStyle='#c6e1e2';ctx.fillText('● 自己',27,873);
    ctx.fillStyle=colors[0];ctx.fillText('● 我军',140,873);
    ctx.fillStyle=colors[1];ctx.fillText('● 守军',254,873);
    ctx.fillStyle=colors[2];ctx.fillText('◎ 炮兵支援',368,873);
  }
  function commandPanel(panel,g,done,depots){
    const a=g.army,f=a.fleet,sight=E.scenic[g.city.style];
    let selected=null;
    panel.innerHTML='<div class="warGrid"><div class="warMap"><canvas width="900" height="900" id="warChart" aria-label="全城四门和各部队实时位置"></canvas></div>'+
      '<div class="warOrders"><div class="warNumbers"><div>我方兵力<b id="blueCount"></b></div><div>守军兵力<b id="redCount"></b></div><div>城池面积<b>26.21 km²</b></div></div>'+
      '<div id="opStage"></div><div class="cityPoints"><button id="goDepot">基地整备 · H</button>'+
      (sight?'<button id="lookout">'+sight[3]+'</button>':'')+'</div><h3>合成旅指挥</h3><div class="commandRow"><select id="groupOrder" aria-label="选择合成旅"><option value="-1">全部 6 个旅</option>'+
      a.brigades.map((b,i)=>'<option value="'+i+'">'+b.name+' · '+E.gates[b.gate].name+'</option>').join('')+'</select>'+
      '<button id="advance">前进</button><button class="primary" id="break">突破</button><button id="wait">待命</button></div>'+
      '<div id="rosterState"></div><p>前进或突破后，先头步兵架梯登墙。到梯脚按 E 可一起攀登，车队等破门后进城。入城左转可沿石阶登墙。</p>'+
      '<h3>炮兵支援</h3><div class="commandRow"><select id="wallChoice" aria-label="选择城墙">'+
      a.fronts.map((v,i)=>'<option value="'+i+'">'+v.name+'城墙</option>').join('')+'</select>'+
      '<button id="deployArtillery" class="primary">部署炮兵</button><button id="castStar">星陨导弹</button></div><div id="artState" aria-live="polite"></div>'+
      (f?'<h3>海上编队</h3><div id="seaState"></div>'+f.carriers.map((c,i)=>
        '<div class="fleetRow"><div><b>'+c.name+' · 100 架</b><small id="planes'+i+'"></small></div><button data-board="'+i+'">登舰</button><button data-launch="'+i+'">全机出动</button></div>').join('')+
        '<button id="sail">舰队出击</button>':'')+
      '<h3>城内移动</h3><div class="cityPoints">'+E.gates.map((p,i)=>'<button data-post="'+i+'">'+p.name+'</button>').join('')+
      '<button data-post="4">住宅区</button><button data-post="5">中心广场</button>'+(f?'<button data-post="6">海岸</button>':'')+'</div>'+
      '<p>破门后可前往住宅区，步行穿过门洞即可进屋。点选地图可前往附近街道。</p><button id="relocate" disabled>请在地图上选点</button>'+
      '<button id="finishOrder">直达本城战报</button></div></div>';
    const info=t=>$('opStage').textContent=t;
    function update(){
      if(selected&&g.map.state.open.includes(true)&&$('relocate').disabled){
        $('relocate').disabled=false;$('relocate').textContent='前往所选地点';
      }
      $('blueCount').textContent=fmt(a.total(g,1));
      $('redCount').textContent=fmt(a.total(g,-1));
      info(g.phase==='ready'?'等待你的指令 · 仅指挥当前城池':('行动 '+Math.floor(g.time)+' s　已破 '+g.map.state.open.filter(Boolean).length+'/4 门　占领 '+Math.floor(g.capture)+'%'));
      $('finishOrder').hidden=g.phase!=='active';
      $('rosterState').textContent=a.brigades.map((b,i)=>(i+1)+' 旅 '+b.order).join('　');
      const i=+$('wallChoice').value,battery=a.artillery[i],front=a.fronts[i],open=g.map.state.open[i];
      $('castStar').textContent=g.star.effect?'星陨在途':g.star.cool>0?'充能 '+Math.ceil(g.star.cool)+'s':'星陨导弹 ×'+g.star.charges;
      $('castStar').disabled=open||g.star.cool>0||!g.star.charges;
      $('deployArtillery').disabled=open||!battery.unit.n;
      $('deployArtillery').textContent=open?'城门已破':battery.active?'停止轰炸':'部署炮兵';
      $('artState').textContent=front.name+' · '+(open?'已突破':battery.active?'炮兵轰炸中 '+Math.floor(front.progress)+'%':battery.unit.n?'炮兵待命 · 突破 '+Math.floor(front.progress)+'%':'已损失')+
        '　累计 '+battery.rounds+' 轮　支援中 '+a.artillery.filter(b=>b.active).length+'/4';
      if(f){
        $('seaState').textContent=(f.won?'海域已控制':f.engaged?'海上交战中':'舰队待命')+'　护航舰 '+f.ships.filter(s=>s.hp&&s.side>0).length+' · 对方 '+f.ships.filter(s=>s.hp&&s.side<0).length;
        f.carriers.forEach((c,i)=>{
          const n=f.ready(c),air=c.planes.filter(p=>p.phase==='flight').length;
          $('planes'+i).textContent='待飞 '+n+' · 在空 '+air+' · 整备 '+(100-air-n);
          panel.querySelector('[data-launch="'+i+'"]').disabled=!n;
        });
        $('sail').disabled=f.engaged;
      }
      table(g,$('warChart'),selected);
    }
    const order=t=>{a.command(g,t,+$('groupOrder').value);update();};
    $('advance').onclick=()=>order('前进');$('break').onclick=()=>order('突破');$('wait').onclick=()=>order('待命');
    $('wallChoice').value=String(Math.max(0,a.artillery.findIndex(d=>d.active)));
    $('wallChoice').onchange=update;
    $('deployArtillery').onclick=()=>{
      const i=+$('wallChoice').value;
      a.deploy(g,i,!a.artillery[i].active);update();
    };
    $('goDepot').onclick=depots;
    $('castStar').onclick=()=>{E.starCast(g,+$('wallChoice').value);update();};
    $('finishOrder').onclick=()=>{done();g.resolve();};
    const jump=(x,z,yaw=0,ship=-1)=>{
      const p=g.p;
      p.wall=null;g.room=null;
      if(p.mode===10){p.mode=0;p.eye=1.72;}
      if(p.respawn)return;
      if(ship>=0){g.ship=ship;p.mode=10;}
      Object.assign(p,{x,z,yaw,pitch:p.mode===10?-.16:E.isAir(p.mode)?-.28:0,vx:0,vz:0,vy:0,lift:E.isAir(p.mode)?E.modes[p.mode].height:0});
      g.updateHeight();g.followSquad(0);done();
    };
    if(sight)$('lookout').onclick=()=>{
      jump(sight[0],sight[1],sight[2]);g.p.pitch=sight[4];
    };
    if(f){
      $('sail').onclick=()=>{f.engaged=true;update();};
      for(const b of panel.querySelectorAll('[data-launch]'))b.onclick=()=>{f.send(+b.dataset.launch);update();};
      for(const b of panel.querySelectorAll('[data-board]'))b.onclick=()=>{
        const i=+b.dataset.board,c=f.carriers[i];jump(c.x,c.z,PI,i);
      };
    }
    function pick(x,z,label){
      selected={x,z};table(g,$('warChart'),selected);
      const inner=E.edge(x,z)<0,ready=!inner||g.map.state.open.includes(true)||E.isAir(g.p.mode);
      $('relocate').disabled=!ready;
      $('relocate').textContent=ready?'前往'+label:'城门尚未攻破 · 可选择城外或切换空中载具';
    }
    $('warChart').onclick=e=>{
      const r=e.target.getBoundingClientRect();
      const x=E.clamp(Math.round(((e.clientX-r.left)/r.width*900-450)/2.7)*20,-2620,2620);
      const z=E.clamp(Math.round(((e.clientY-r.top)/r.height*900-760)/2.7)*20,-5180,f?810:80);
      pick(x,z,'所选地点');
    };
    let street=170;
    while(!E.lot(g.id,street,-310)&&street<420)street+=20;
    const posts=[[0,34,0],[2594,-2560,-PI/2],[0,-5154,PI],[-2594,-2560,PI/2],[street,-300,0],[0,-2510,0],[53,155,PI+.4]];
    for(const b of panel.querySelectorAll('[data-post]'))b.onclick=()=>{
      const [x,z,yaw]=posts[+b.dataset.post];pick(x,z,b.textContent);
      if(!$('relocate').disabled)jump(x,z,yaw);
    };
    $('relocate').onclick=()=>{
      let {x,z}=selected;
      for(let i=0;i<32;i++){
        const y=g.map.height(x,z);
        if(g.map.clear(x,z,y,y+5,1.3)&&Math.hypot(x,z+E.half)>22)break;
        x+=3;
      }
      jump(x,z);
    };
    update();return update;
  }
  E.commandPanel=commandPanel;
})(Ember);
