// Station faces point along local +Z. The last coordinate is an integral number of quarter turns.
// World coordinates for the interlock, local depths for the two banks on either side.
const shower={x:3.8,inner:5.65,outer:9.55,stand:8.27,outlet:.795,banks:[.41,1.4],rows:[.43,.901,1.372,1.843,2.314]}
// Keep the room IDs stable for doors, the stock cabinet and saved lessons.
// Each manufacturing step gets its own machine, including repeated lithography.
const linePitch=4.2
const machineId=rank=>rank<8?rank:rank+5
const isMachine=i=>i<8||i>=13
const stations=Array(8).fill(null).concat([
  [.1,7.7,0],[shower.x,shower.inner,0],[-2,2,1],[8.05,7,2],[-3.36,7.8,0]])
const toolNames=['外延生长炉','隔离刻蚀机','掩模对准曝光机','电子束蒸镀台','快速退火炉','清洗涂胶台','显影与剥离台','探针测试台','更衣柜','风淋室','样品柜','洁净室出口','分析电脑']
const families={
  hemt:{name:'GaN HEMT',title:'氮化镓高电子迁移率管',note:'三轮光刻、欧姆接触和双指肖特基栅。挑战负栅压关断。',sample:'AlGaN / AlN / GaN',budget:1700},
  mos:{name:'TSMC 180 RF',title:'平面射频 MOSFET',note:'选择极性、工艺角与指宽。查看 rf018.scs 的 1.8 V 直流仿真数据。',sample:'Si (100) · 180 nm RF',budget:3000},
  fin:{name:'FinFET',title:'鳍式场效应管',note:'刻出硅鳍，再用替换金属栅从三面控制沟道。',sample:'Si (100) · 体硅鳍',budget:3500},
  gaa:{name:'GAA',title:'环栅纳米片晶体管',note:'交替生长 Si/SiGe，释放悬空硅片，让栅极包围每层沟道。',sample:'Si (100) · 堆叠纳米片',budget:4000}
}
const rates={
  // Rates are in USD per hour unless the source is a wafer listing.
  utah:['犹他大学 NanoFab · 2026 年 7 月企业费率','https://www.nanofab.utah.edu/documents/2026/06/cleanroom-rates-7-1-2026.pdf'],
  unl:['内布拉斯加大学 · 2025/26 企业费率','https://nanofab.unl.edu/fees/'],
  albany:['奥尔巴尼大学 · Extrion 标准费率，最低 $200 / 次','https://www.albany.edu/ion-beam-lab/usage-fees'],
  tamu:['得州农工大学 AggieFab · G&P CMP，企业按 $55 × 3','https://aggiefab.tamu.edu/fees/'],
  si:['UniversityWafer · 100 mm 硅片 #1114','https://order.universitywafer.com/default.aspx?cat=Silicon&diam=100mm'],
  gan:['MSE Supplies · 2 英寸半绝缘 GaN 模板','https://www.msesupplies.com/collections/gallium-nitride-gan-template-on-sapphire-0001-n-type-p-type-semi-insulating/products/mse-pro-2-inch-semi-insulating-gan-2-um-gallium-nitride-template-on-sapphire-0001-1']
}
const costs={
  free:[],si:[['硅片',14.62,0,'si']],gan:[['GaN 模板',899.95,0,'gan'],['MOCVD 外延估算',196,60,'utah']],
  wash:[['湿台与热板',38,15,'utah'],['旋涂',8,10,'unl']],
  clean:[['湿台',38,10,'utah']],develop:[['湿台',38,12,'utah']],strip:[['湿台',38,25,'utah']],
  expose:[['掩模对准',46,30,'unl']],fine:[['电子束图形化',200,45,'utah']],
  etch:[['ICP 刻蚀',176,25,'utah']],release:[['选择性刻蚀类比',176,30,'utah']],
  deposit:[['电子束蒸镀',156,40,'utah']],anneal:[['快速热处理',186,12,'utah']],
  probe:[['探针台',38,30,'utah'],['参数分析仪',38,30,'utah']],
  oxide:[['热氧化',146,40,'utah']],ald:[['原子层沉积',156,40,'utah']],
  wcvd:[['钨沉积估算（参照 LPCVD 机时）',186,30,'utah']],
  poly:[['多晶硅沉积',186,35,'utah']],implant:[['离子注入 · 分摊机时',160,30,'albany']],
  epi:[['硅基外延估算（参照 MOCVD 费率）',196,45,'utah']],film:[['等离子体沉积',180,25,'utah']],
  metal:[['金属沉积',170,30,'utah']],cmp:[['化学机械抛光',165,20,'tamu']]
}
const dollars=v=>'$'+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const quote=n=>n.charge.reduce((sum,[,price,minutes])=>sum+Math.round(price*(minutes?minutes/60:1)*100),0)/100
const paid=(index=state.stage,route=journey)=>route.slice(0,index).reduce((sum,n)=>sum+Math.round(quote(n)*100),0)/100
const field=(name,unit,lo,hi,step,value,hint,labels)=>({name,unit,lo,hi,step,value,hint,labels})
const choice=(name,labels,value,hint)=>field(name,'',0,labels.length-1,1,value,hint,labels)
const params={
  al:field('铝组分','%',0,50,1,25,'铝组分影响极化电荷，也会改变应变指标。'),
  barrier:field('AlGaN 势垒厚度','nm',0,100,1,25,'厚度为零时没有 AlGaN 势垒。'),
  spacer:field('AlN 间隔层','nm',0,2,.5,.5,'选 0 可比较省略间隔层的样片。'),
  width:field('台面宽度','µm',50,200,10,80,'栅极需要跨越整个有源区。'),
  depth:field('台面刻蚀深度','nm',5,100,5,50,'刻蚀过浅，台面以外的二维电子气仍可导电。'),
  gap:field('源漏间距','µm',3,12,.5,5,'两块接触金属之间的距离。'),
  access:field('接入区长度','µm',.5,4,.5,2,'缩短接入区可降低串联电阻。'),
  offset:field('横向偏移','µm',-1,1,.1,.5,'移动掩模，让俯视图上的对准十字重合。'),
  coverage:field('金属覆盖率','%',70,100,5,95,'覆盖不足会限制导通电流。'),
  metal:choice('源漏金属层叠',['Ti / Al / Ni / Au','Ti / Al / Au','Ni / Au','Cr / Au'],0,'从半导体表面向外排列。首层金属影响接触。'),
  anneal:choice('退火程度',['不足','适中','过度'],1,'比较接触损耗对输出曲线的影响。'),
  temp:field('模拟退火温度','°C',500,1000,25,800,'仅用于本课程的失效判定。'),
  length:field('栅长','µm',.5,5,.1,1,'栅长决定沟道中的受控区长度。'),
  gateWidth:field('栅宽','µm',20,220,10,110,'归一化电流以该宽度计算。'),
  gateOffset:field('栅极中心偏移','µm',-2,2,.1,0,'偏移过大将导致漏电增加。'),
  gateMetal:choice('肖特基栅金属',['Ni / Au','Pt / Au','Ti / Au'],0,'改变金属会影响栅下势垒。'),
  gate:choice('栅势垒',['较低','标准','较高'],1,'提高栅势垒会使模拟阈值电压正移。'),
  polarity:choice('器件极性',['NMOS · nmos_rf','PMOS · pmos_rf'],0,'PMOS 曲线使用电压与电流的绝对值。'),
  corner:choice('工艺角',['TT','FF','SS','SF','FS'],0,'依次表示 N 管和 P 管的快慢。'),
  rfLength:choice('沟道长度 L',['180 nm','250 nm','350 nm','500 nm'],0,'采用模型尺寸范围内的四个采样长度。'),
  rfWidth:choice('单指宽度 Wf',['1.5 µm','4 µm','8 µm'],1,'总宽度为单指宽度乘以指数量。'),
  fingers:choice('指数量 NF',['1','8','64'],1,'每组尺寸都使用独立的 RF 子电路扫描。'),
  finH:field('硅鳍高度','nm',25,60,5,40,'每条鳍的有效栅宽约为鳍宽加两倍鳍高。'),
  finW:field('鳍宽','nm',5,14,1,8,'横向缩窄硅鳍，可加强侧壁栅控制。'),
  fins:field('并联鳍数','条',1,4,1,2,'多条硅鳍共享一条栅电极。'),
  sheetW:field('片宽','nm',15,45,5,30,'每层薄片的周长计入有效栅宽。'),
  sheetH:field('片厚','nm',4,9,1,5,'改变厚度可观察环栅电场控制的趋势。'),
  sheets:field('堆叠层数','层',2,4,1,3,'牺牲层去除后，每层硅片都由栅包围。'),
  nanoL:field('栅长','nm',12,32,2,20,'缩短栅长会增加本模型中的短沟道泄漏。'),
  eot:field('等效氧化层厚度','nm',.6,1.5,.1,.9,'以等效的二氧化硅厚度表达栅介质电容。')
}
const defaults=()=>Object.fromEntries(Object.entries(params).map(([key,f])=>[key,f.value]))
const valueText=(k,p)=>params[k].labels?.[p[k]]??`${p[k]} ${params[k].unit}`
const routineNames={
  air:['外门闭锁','侧向高速气流除尘','回风过滤','解锁内门'],
  wash:['丙酮清洗','异丙醇清洗','去离子水漂洗','氮气吹干','热板脱水','中心滴胶','旋转铺展','软烘定膜'],
  develop:['显影液铺展','静置显影','去离子水冲洗','旋干检查'],
  strip:['浸润胶层','溶解光刻胶','移去多余金属','冲洗与干燥'],
  clean:['湿法清洁','去离子水漂洗','旋转甩干']
}
const kitNames=[['清洁双手','戴好口罩和头罩','穿上连体洁净服','穿好洁净靴','戴好无尘手套'],['收好手套','归还洁净靴','归还连体洁净服','收好头罩与口罩','换回常服，清洁双手']]
const equipment={
  growth:0,etch:1,expose:2,deposit:3,anneal:4,wash:5,develop:6,strip:6,probe:7,clean:5,
  epi:0,oxide:0,ald:0,poly:0,wcvd:0,film:0,release:1,implant:1,fine:2,metal:3,cmp:6,
  suit:8,air:9,stock:10,exit:11,change:8,pc:12,done:12
}
const moduleNames={epi:'外延生长腔',oxide:'热氧化炉',ald:'原子层沉积腔',poly:'多晶硅沉积炉',wcvd:'钨沉积反应腔',film:'介质沉积腔',release:'选择性刻蚀腔',implant:'离子注入机',fine:'电子束直写机',metal:'金属溅射台',cmp:'化学机械抛光台',clean:'晶圆清洗台'}
function buildJourney(id){
  const hemt=id==='hemt',planar=id==='mos',gaa=id==='gaa',list=[]
  function add(key,title,hint,fields=[],opts={}){
    const station=equipment[key],bill=opts.bill??[key]
    const n={key,family:id,station:station<8?machineId(list.length-3):station,title,hint,fields,tool:moduleNames[key]||toolNames[station],
      charge:bill.flatMap(k=>costs[k]||[]),index:list.length,mode:key,part:'',...opts}
    list.push(n)
    return n
  }
  function litho(part,fields,fine=false){
    add('wash',part+' · 清洗涂胶','在湿台清洗、漂洗并吹干，转到热板脱水，旋涂光刻胶后软烘。',[],{part})
    add(fine?'fine':'expose',part+(fine?' · 电子束直写':' · 对准曝光'),fine?'校准标记，让聚焦电子束在抗蚀剂上逐区写入图形。':'对准'+part+'掩模。紫外光改变胶层溶解性，显影前保留潜像。',fields,{part})
    add('develop',part+' · 显影冲洗','显影液选择性溶去胶层，再漂洗、甩干，保留下一步所需的掩模。',[],{part,hour:true})
  }
  add('suit','换上洁净服','在更衣柜按顺序穿戴，检查袖口与裤脚，再走到右侧风淋室。')
  add('air','走进风淋室','穿过外门，站到格栅中央启动风淋。等内门打开再进入洁净室。')
  add('stock',hemt?'领取外延样片':'领取硅晶圆',hemt?'在样品柜核对 AlGaN / AlN / GaN 结构。':'选取洁净的 Si (100) 晶圆，确认本次实验的器件参数。',hemt?['al','barrier','spacer']:planar?['polarity','corner']:[],{bill:[hemt?'gan':'si'],hour:true})
  if(hemt){
    add('growth','回看外延生长','回放已领样片的生长过程。观察 GaN 上的间隔层和势垒层，以及界面附近的二维电子气。')
    litho('台面',['width'])
    add('etch','刻蚀隔离台面','ICP-RIE 去除未受保护区域的异质结，随后去胶，隔离相邻器件。',['depth'],{hour:true})
    litho('源漏',['access','gap','offset'])
    add('deposit','蒸镀源漏金属','将晶圆正面朝下，蒸发源位于下方。金属同时落在窗口和胶层表面。',['metal','coverage'],{part:'源漏'})
    add('strip','源漏金属剥离','溶解胶层并带走其上方的金属，只留下窗口中的接触。',[],{part:'源漏',hour:true})
    add('anneal','快速热退火','用灯阵快速升温、保温和冷却，让源漏形成欧姆接触。',['temp','anneal'],{hour:true})
    litho('栅极',['length','gateWidth','gateOffset'])
    add('deposit','蒸镀栅极金属','在两个接入区形成肖特基栅。观察金属穿过光刻胶窗口落到势垒层。',['gateMetal','gate'],{part:'栅极'})
    add('strip','栅极金属剥离','移去残胶和多余金属，检查双指栅与源漏的相对位置。',[],{part:'栅极',hour:true})
  }else{
    add('clean','硅片表面清洁','去除表面污染，漂洗并干燥，为后续前道加工准备硅表面。')
    if(planar){
      add('implant','阱区离子注入','用阱区掩模限定注入范围。NMOS 使用 p 型体区，PMOS 使用 n 阱。',[],{mode:'well'})
      add('anneal','阱区热处理','去除注入掩模后进行热处理，让阱区掺杂激活并重新分布。',[],{mode:'wellHeat'})
      add('etch','刻出浅沟槽','按隔离掩模刻出硅槽，保留中央有源区。',[],{mode:'trench'})
      add('film','浅槽介质填充','向沟槽沉积氧化物，表面保留抛光余量。',[],{mode:'stiFill'})
      add('cmp','浅槽隔离平坦化','抛光去掉多余氧化物，仅保留沟槽内的绝缘材料。',[],{mode:'stiPolish'})
      add('oxide','生长栅氧化层','氧化物在硅表面及界面处生长，绝缘层将栅极与沟道隔开。')
      add('poly','沉积多晶硅','在栅氧化层上覆盖多晶硅，供下一轮栅图形转移。')
      litho('栅极',['rfLength','rfWidth','fingers'],true)
      add('etch','刻出多晶硅栅','把掩模图形转移到多晶硅，清除残胶。射频管的多个栅指并联工作。',[],{mode:'pattern'})
      add('implant','形成浅源漏扩展区','由栅极自对准遮挡，先在两侧形成浅扩展区。',[],{mode:'extension'})
    }else{
      if(gaa)add('epi','生长 Si / SiGe 叠层','交替生长 SiGe 牺牲层和 Si 沟道层，保留后续环栅所需的层间间隔。',['sheets','sheetH'],{mode:'stack'})
      litho(gaa?'叠层鳍':'硅鳍',gaa?['sheetW']:['finW','finH','fins'],true)
      add('etch',gaa?'刻蚀叠层鳍':'刻蚀立体硅鳍','沿硬掩模各向异性刻蚀，保留平行的窄脊，随后去除掩模。',[],{mode:'fin'})
      add('film','填充隔离介质','在鳍之间填充氧化物，先覆盖鳍顶，留出抛光余量。',[],{mode:'stiFill'})
      add('cmp','隔离介质平坦化','抛光至鳍顶附近，移除高出的氧化物。',[],{mode:'stiPolish'})
      add('etch','回刻隔离介质','定量降低鳍间氧化物高度，露出鳍侧壁。',[],{mode:'sti'})
      add('poly','沉积牺牲栅材料','在临时栅介质上覆盖多晶硅，为后续替换栅保留空间。',[],{mode:'dummyFilm'})
      litho('牺牲栅',['nanoL'],true)
      add('etch','刻出跨鳍牺牲栅','按光刻窗口移除两侧的多晶硅，保留跨越沟道的临时栅。',[],{mode:'dummy'})
    }
    add('ald','沉积侧墙介质','交替引入前驱体与反应物，在水平面和栅侧壁形成连续的绝缘膜。',[],{mode:'sideFilm'})
    add('etch','刻出栅侧墙','定向回刻水平部分，只保留栅两侧的绝缘间隔物。',[],{mode:'side'})
    if(planar){
      add('implant','源漏区重掺杂','借助侧墙和栅极自对准注入，形成低电阻的深源漏区。',[],{mode:'sd'})
    }else{
      add('etch','凹陷源漏区','以栅侧墙为边界，在两端刻出选择性外延的生长空间。',[],{mode:'recess'})
      if(gaa){
        add('release','横向回蚀 SiGe','从源漏端部选择性移去一小段 SiGe，给内侧墙留出空间。',[],{mode:'innerRecess'})
        add('ald','填充内侧墙凹槽','共形介质覆盖端面并填入 SiGe 的凹槽。',[],{mode:'innerFilm'})
        add('etch','修整内侧墙','移去凹槽外多余的绝缘膜，重新露出硅片端部，保留沟槽中的内侧墙。',[],{mode:'inner'})
      }
      add('epi','选择性外延源漏','在暴露的晶体表面生长掺杂源漏，连接每一条硅沟道。',[],{mode:'sd'})
    }
    add('anneal','掺杂激活退火','用短时热处理激活掺杂，观察源漏区的变化。')
    if(planar){
      add('metal','溅射反应金属','在晶圆表面覆盖一层薄金属，包括裸硅区域和绝缘侧墙。',[],{mode:'silicideMetal'})
      add('anneal','形成自对准硅化物','金属与裸硅在加热时反应，形成低电阻的源漏与多晶硅栅接触。',[],{mode:'silicideHeat'})
      add('strip','去除未反应金属','在湿台选择性去除绝缘表面的残余金属，留下硅化物。',[],{mode:'salicide',tool:'选择性湿法清洗台'})
    }
    add('film','层间介质填充','用绝缘介质包围栅和源漏，填平各结构之间的空隙。',[],{mode:'ild'})
    add('cmp','平坦化介质','抛光垫和载片头相对旋转，配合浆料去除表面高点。')
    if(!planar){
      add('release','移除牺牲栅','选择性去掉多晶硅和临时介质，保留两侧的绝缘侧墙。',[],{mode:'remove'})
      if(gaa)add('release','释放悬空纳米片','选择性移去沟道间的 SiGe，保留两端连接源漏的硅片。',[],{mode:'release'})
      add('ald','共形沉积高 κ 介质',gaa?'前驱体交替脉冲，逐层包覆每张硅片的上、下表面和侧壁。':'在鳍顶和两个侧壁逐层覆盖高介电常数绝缘膜。',['eot'])
      add('ald',gaa?'沉积环绕金属栅':'沉积三面金属栅','共形沉积功函数金属。栅与沟道之间保留高 κ 介质。',[],{mode:'gate'})
      add('wcvd','填充金属栅槽','在栅槽中填充导电金属，先保留顶部过填充层。',[],{mode:'gateFill'})
      add('cmp','金属栅平坦化','移去高于层间介质的金属，隔开相邻的金属栅。',[],{mode:'gatePolish'})
    }
    litho('接触孔',[],true)
    add('etch','开接触孔','沿介质向下刻蚀，分别露出源、栅、漏接触区。',[],{mode:'via'})
    add('ald','沉积接触阻挡层','共形薄膜沿着孔壁和孔底覆盖，为接触塞提供衬层。',[],{mode:'liner'})
    add('wcvd','填充钨接触塞','沉积钨填满接触孔，连接下方的源、栅、漏。',[],{mode:'plug'})
    add('cmp','接触塞平坦化','移去孔外的钨和衬层，三个端子保持隔离。',[],{mode:'plugPolish'})
    add('metal','溅射互连金属','从上方的溅射靶沉积金属膜，覆盖接触塞和介质表面。',[],{mode:'wireFilm'})
    litho('测试焊盘',[],true)
    add('etch','刻出互连与焊盘','转移布线图形并去胶，露出彼此分离的测试焊盘。',[],{mode:'wire'})
  }
  add('probe','测量器件特性','先后完成转移特性和输出特性扫描，抬起探针并保存数据。',[],{hour:true})
  add('exit','通过洁净室出口','将晶圆装盒。到出口刷卡开门，沿通道走回更衣区。')
  add('change','换回日常服装','在更衣柜依次归还洁净装备，然后走到左侧分析区。')
  add('pc','在电脑上分析数据','比较两组曲线，检查导通电流与开关比，完成测量判读。')
  add('done','实验已完成','查看实验报告、导出扫描数据，或沿用参数再做一片。')
  // Course clock and billable time are distinct. All courses end at 17:00.
  let minutes=0
  for(const n of list){
    n.step=hemt?[0,0,0,0,1,1,1,1,2,2,2,3,3,4,5,5,5,6,6,7,7,7,7,8][n.index]:n.index
    n.start=minutes
    if(hemt)minutes+=n.hour?60:0
    else minutes=Math.max(0,Math.min(540,Math.round(540*(n.index-1)/(list.length-6))))
    n.end=minutes
  }
  return list
}
const routes=Object.fromEntries(Object.keys(families).map(id=>[id,buildJourney(id)]))

