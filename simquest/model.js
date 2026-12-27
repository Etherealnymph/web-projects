/* A small deterministic board model. Rails use a divider and a current-limited
   source, the PLL is an ideal ratio and digital blocks use truth tables. */
(function(root){
  'use strict';
  const parts=[
    ['J1','USB 供电口',-7.81,0,.73,'供电','输入端提供 5 V 直流电。点保险丝座检查电源通路。'],
    ['F1','保险丝座',-5.93,-.13,.44,'供电','输入和输出均应为 5 V。断路时，后级电压为零。'],
    ['U2','可调稳压器',-4.3,-.86,.54,'供电','基准电压 1.10 V。上臂与下臂的阻值之比决定输出电压。'],
    ['C1','滤波电容',-6.55,2.03,1.42,'供电','电容支路正常时不吸收稳态直流。击穿会造成过流和局部升温。'],
    ['C2','滤波电容',-4.71,2.47,1.39,'供电','测量元件的温度，找到发热异常的短路支路。'],
    ['C3','滤波电容',-3.03,2.55,1.17,'供电','替换故障电容可以恢复供电，其他电容保持原位。'],
    ['X1','晶体振荡器',-3.62,-3.48,.49,'时钟','石英时钟的基频为 24 MHz。倍频与分频由片内 PLL 控制。'],
    ['U1','主控芯片',.32,-.15,.82,'计算','中央处理器。进入封装内部，可以检查锁相环、运算和存储单元。'],
    ['U3','串行闪存',4.85,-2.5,.58,'数据','通过时钟、控制器输出和片选三条信号线连接主控芯片。'],
    ['J2','总线跳线',4.56,1.53,.53,'数据','将时钟接到 CK，数据接到 SI，低有效片选接到 CS。'],
    ['D1','状态灯阵列',-.84,3.67,.31,'数据','电源、时钟、总线和运算自检全部通过后四盏绿灯点亮。'],
    ['J3','调试排针',7.36,.22,.84,'数据','高电平为 3.3 V。主控检查通过后从调试端口送出节拍。']
  ];
  const die=[
    ['PLL','锁相环',-4.81,-2.43,.65,'时钟','输入 24 MHz。输出频率等于输入频率乘以倍频系数 N，再除以分频系数 M。'],
    ['ALU','算术逻辑单元',-.9,-.32,.62,'逻辑','本关要搭建一个一位半加器。两个二进制位相加，可以产生和位与进位。'],
    ['SRAM','片上存储器',4.05,-1.22,.65,'存储','读取每一行和列的奇偶校验值，定位意外翻转的存储单元。'],
    ['BUS','片内总线',1.9,3.01,.42,'数据','检查时钟同步和串行输出，将片上结果传回 PCB。'],
    ['I/O','输入输出环',-4.8,2.46,.62,'数据','焊盘将芯片信号通过金属键合线传到引脚。']
  ];
  const asNodes=arr=>arr.map(([id,name,x,z,h,group,info])=>({id,name,x,z,h,group,info}));
  const components=asNodes(parts),blocks=asNodes(die);
  const levels=[
    {name:'唤醒主板',mode:'电源检修',text:'追踪 5 V 输入，接通保险丝，再把主控电压调到 3.30 V。',tip:'靠近 F1 测量并接通。进入 U2 调节电阻，令上臂阻值等于下臂两倍。',steps:['fuse','reg']},
    {name:'异常热斑',mode:'短路定位',text:'利用热成像找出击穿的滤波电容，让电源脱离限流。',tip:'打开热视图。依次测量 C1、C2、C3，只有一颗电容的温度显著偏高。',steps:['short']},
    {name:'三线交叉',mode:'总线重连',text:'从跳线端子为片选、时钟和数据寻找正确的去向。',tip:'J2 左边来自 U1，右边通往 U3。SCK 接 CK，MOSI 接 SI，NSS 接 CS。先选左端，再选右端。',steps:['bus']},
    {name:'八十兆节拍',mode:'时钟合成',text:'进入主控封装，把 24 MHz 基准时钟变为 80 MHz。',tip:'在片内选择 PLL，调整 N 和 M 使 24 × N ÷ M 等于 80。观察下方的波形周期。',steps:['pll']},
    {name:'硅片加法器',mode:'数字逻辑',text:'在运算核心选择两个逻辑门，让四行真值表全部通过。',tip:'半加器对两个一位二进制数相加。当输入恰好一个 1 时和位为 1，两个都是 1 时进位为 1。',steps:['logic']},
    {name:'翻转的比特',mode:'存储恢复',text:'从行列奇偶校验找出被翻转的 SRAM 单元，恢复数据。',tip:'原数据每行、每列都有偶数个 1。寻找标为奇数的一行与一列，翻转交叉的单元。',steps:['memory']},
    {name:'全链路上线',mode:'综合任务',text:'在板级和芯片内部排除多处故障，回到 PCB 完成自检。',tip:'按供电、总线、片内时钟、算术和存储的顺序恢复系统，最后回到 D1。累计五次错误将重新开始。',steps:['fuse','short','reg','bus','pll','logic','memory','boot']},
    {name:'断线追踪',mode:'空间盲测',text:'驾驶探针，在主板与芯片之间定位三处断线，逐段恢复信号。',tip:'按 F 发出探测脉冲，箭头相对于当前视角。用摇杆或 WASD 接近信号源，Q 和 E 调整高度。金环出现时，点环或靠近后修复。',steps:['supplyTrace','clockTrace','flashTrace']}
  ];
  const gates={
    'XOR':(a,b)=>a^b,'OR':(a,b)=>a|b,'AND':(a,b)=>a&b,'NAND':(a,b)=>1-(a&b),'NOR':(a,b)=>1-(a|b)
  };
  function grid(seed){
    let word=seed*127+451;
    const a=Array(16).fill(0);
    for(let r=0;r<3;r++)for(let c=0;c<3;c++){
      word=(Math.imul(word,1664525)+1013904223)>>>0;
      const bit=word>>>31;
      a[4*r+c]=bit;a[4*r+3]^=bit;a[12+c]^=bit;a[15]^=bit;
    }
    return a;
  }
  const broken=[
    {id:'supplyTrace',layer:'board',name:'3V3',label:'主控供电线',a:[-3.39,-.86],b:[-2.93,-.4]},
    {id:'clockTrace',layer:'die',name:'CLK',label:'片内时钟线',a:[-2.75,-1.92],b:[-2.75,-.68]},
    {id:'flashTrace',layer:'board',name:'OUT',label:'串行输出线',a:[6.27,.58],b:[6.27,-1.41]}
  ];
  function fault(k,seed){
    const trace=broken.find(it=>it.id===k);
    if(!trace)return null;
    const r=.16+.68*((seed*127+trace.name.length)%61)/60;
    const [x,z]=trace.a.map((p,i)=>p+(trace.b[i]-p)*r);
    return {...trace,x,z};
  }
  function config(i=0,seed=0,sandbox=false){
    const list=sandbox?[]:levels[i].steps;
    const has=k=>list.includes(k);
    const cells=grid(seed);
    if(has('memory'))cells[(seed*7+6)%16]^=1;
    return {cuts:broken.filter(t=>has(t.id)).map(t=>t.id),fuse:!has('fuse'),short:has('short')?(seed%3+1):0,rt:has('reg')?1.1:2.2,rb:1.1,
      pins:has('bus')?[-1,-1,-1]:[2,0,1],n:has('pll')?4:10,d:3,
      sum:has('logic')?'OR':'XOR',carry:has('logic')?'NOR':'AND',cells,boot:!has('boot')};
  }
  function parity(cells){
    const rows=[0,0,0,0],columns=[0,0,0,0];
    cells.forEach((v,i)=>{rows[i>>2]^=v;columns[i%4]^=v});
    return {rows,columns};
  }
  function simulate(m){
    const usb=5,vin=m.fuse?usb:0,nominal=Math.min(4.8,1.10*(1+m.rt/m.rb));
    const resistance=m.short?.72:1e10,load=1/(1/22+1/resistance);
    const rail=Math.min(vin?nominal:0,.55*load),current=rail/load;
    const cut=k=>m.cuts?.includes(k);
    const power=rail*current,output=rail>=2.95&&rail<=3.65&&!cut('supplyTrace');
    const freq=output&&!cut('clockTrace')?24*m.n/m.d:0,stable=Math.abs(freq-80)<.005;
    const link=!cut('flashTrace')&&m.pins.join(',')==='2,0,1';
    const tt=[0,1,2,3].map(j=>{
      const a=j>>1,b=j&1,sum=gates[m.sum](a,b),carry=gates[m.carry](a,b);
      return {a,b,sum,carry,ok:sum===(a^b)&&carry===(a&b)};
    });
    const logic=tt.every(r=>r.ok),memory=m.cells.every((v,i)=>v===0||v===1)&&!Object.values(parity(m.cells)).flat().some(Boolean);
    const passed={fuse:m.fuse,reg:Math.abs(rail-3.3)<.015,short:!m.short,bus:link,pll:stable,logic,memory};
    for(const k of broken)passed[k.id]=!cut(k.id);
    const valid=Object.values(passed).every(Boolean);
    passed.boot=m.boot&&valid;
    const temperature=id=>{
      if(id==='C'+m.short)return 27+rail*rail/resistance*301;
      if(id==='U2')return 26+Math.max(0,(vin-rail)*current)*14;
      if(id==='U1'||id==='ALU')return 25+(cut('supplyTrace')?0:rail)*4.1;
      if(id==='F1')return 26+current*7;
      return 25.4+Math.min(rail*1.45,6);
    };
    return {usb,vin,rail,current,power,nominal,freq,output,stable,link,logic,memory,valid,tt,temperature,passed};
  }
  const guide={
    fuse:['F1','检查保险丝座，接通 5 V 输入'],reg:['U2','调节反馈电阻，得到 3.30 V'],short:['C1','用热成像寻找短路电容'],
    bus:['J2','重连闪存的三条信号线'],pll:['PLL','配置 80 MHz 片内时钟'],logic:['ALU','修复一位半加器'],memory:['SRAM','排查 SRAM 的奇偶错误'],boot:['D1','运行最后一次系统自检']
  };
  const model={components,blocks,levels,guide,gates,grid,config,parity,simulate,broken,fault};
  if(typeof module!=='undefined')module.exports=model;else root.Circuit=model;
})(globalThis);
