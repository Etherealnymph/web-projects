// Geometry for the entry suite and the two cleanroom transition points.
function makeRooms({T,scene,box,cyl,panel,label,flush,setParent,tools,wafer,screen}){
  const pale=0xb9cedc,metal=0x54738a,dark=0x102e49,blue=0x166ca3,white=0xe7f2fa
  const labGroup=new T.Group(),suite=new T.Group()
  for(const object of [...scene.children])if(!object.isLight)labGroup.add(object)
  scene.add(labGroup,suite)
  function station(id){
    const [x,z,turn]=stations[id]
    const g=new T.Group()
    tools[id]=g;g.position.set(x,0,z);g.rotation.y=turn*Math.PI/2
    ;(foyer(id)?suite:labGroup).add(g);setParent(g)
  }
  setParent(suite)
  box(-1.4,4,-.2,13.7,.15,10.6,metal)
  for(let i=-8;i<6;i++)for(let k=-4;k<5;k++){
    box(i+.4,3.91,k,.98,.06,.98,white)
    if(k%3===0)box(i+.4,3.85,k,.89,.04,.32,0xffffff)
  }
  for(let i=-8;i<=5;i++)for(const z of [-3.8,4.5]){
    box(i,1.98,z,.988,3.94,.19,pale)
    box(i,.26,z,.996,.44,.24,metal)
    box(i,3.18,z,1,.10,.24,blue)
  }
  for(let x of [-7.95,5.03]){
    box(x,1.95,.1,.21,3.91,8.8,pale)
    box(x,2,.04,.23,1.64,8.5,0x72bdd6)
    for(let z=-3.6;z<4.5;z+=1.25)box(x,1.92,z,.28,3.84,.09,white)
  }
  // Glazed partition, open at its near end.
  box(-3.37,1.45,-2,.105,2.9,3.4,0x72b8c9)
  for(let z of [-3.65,-2,-.3])box(-3.37,1.97,z,.14,3.95,.13,metal)
  for(let y of [.25,1.2,2.87])box(-3.37,y,-2,.145,.09,3.4,white)
  for(let z of [-.72,2.74])box(-1.22,.008,z,11,.012,.045,0xf7bc38)
  label(-4.89,3.08,-3.64,2.63,.42,'C   /   数据分析区')
  label(-.82,3.15,-3.62,3.28,.41,'A   /   更衣准备区')
  flush()
  station(8)
  for(let j=-2;j<=2;j++){
    const x=j*.754,c=j===0
    box(x,1.29,.04,.75,2.56,.91,metal)
    box(x,1.31,.49,.728,2.43,.07,c?dark:j%2?pale:white)
    box(x,2.35,.54,.72,.32,.08,c?0x007b84:blue)
    label(x,2.35,.587,.62,.255,c?'我的柜位':'A 0'+(j+3),'transparent')
    if(!c){
      for(let k=0;k<5;k++)box(x,.42+k*.061,.542,.43,.025,.014,metal)
      box(x-.21,1.45,.57,.106,.31,.095,dark)
      box(x-.21,1.53,.621,.065,.053,.014,0x44e6c1)
    }else{
      // Hanging clean suit with a hood, zip, sleeves and boots.
      cyl(0,2.08,.7,.026,.62,metal,undefined,'x')
      box(0,1.93,.72,.046,.33,.03,white)
      box(0,1.55,.69,.34,.57,.22,0xc6eded)
      box(0,1.56,.812,.018,.55,.01,blue)
      box(-.094,1.65,.815,.117,.086,.02,blue)
      for(const side of [-1,1]){
        box(.235*side,1.529,.67,.112,.548,.162,0xc6eded)
        box(.097*side,.972,.68,.167,.635,.204,0xb2d9e8)
        box(.14*side,.284,.76,.185,.211,.337,white)
        box(.14*side,.18,.76,.201,.032,.359,metal)
      }
      box(0,.532,.676,.7,.076,.336,pale)
      box(0,1.926,.727,.27,.272,.219,white)
      box(0,1.957,.84,.218,.092,.015,metal)
      for(const side of [-1,1])box(side*.339,1.32,.6,.027,2.32,.11,0x43edd5)
    }
  }
  flush()
  station(9)
  tools[9].userData.doors=[]
  for(const side of [-1,1]){
    box(side*1.12,1.45,.64,.28,2.9,1.82,metal)
    box(side*1.12,1.45,1.56,.292,2.9,.045,pale)
    for(let y=.54;y<2.6;y+=.48){
      cyl(side*.971,y,.83,.112,.081,dark,undefined,'x')
      cyl(side*.95,y,.83,.069,.09,pale,undefined,'x')
    }
    flush()
    const door=new T.Group();tools[9].add(door);tools[9].userData.doors.push(door);setParent(door)
    box(side*.48,1.4,-.1,.953,2.78,.09,0x96b4c2)
    box(side*.48,1.54,-.03,.707,1.42,.05,0x325f78)
    box(side*.48,1.54,.004,.63,1.33,.04,0x72d3e1)
    flush();setParent(tools[9])
  }
  box(0,2.9,.64,2.55,.41,1.86,blue)
  label(0,2.9,1.58,2.25,.34,'风淋室   /   入口','transparent')
  box(0,.051,.64,2.04,.082,1.9,metal)
  for(let k=-8;k<=8;k++)box(k*.11,.101,.64,.046,.02,1.85,dark)
  flush()
  station(10)
  box(0,1.27,0,2.24,2.53,1.05,metal)
  box(0,1.36,.535,2.15,2.21,.08,dark)
  for(let j=0;j<3;j++){
    const y=.73+j*.58
    box(0,y,.71,2.11,.065,.57,pale)
    for(const x of [-.62,0,.62]){
      cyl(x,y+.105,.739,.255,.148,blue)
      panel(x,y+.189,.74,.478,.478,wafer,-Math.PI/2)
    }
  }
  label(0,2.33,.591,2.07,.28,'样品柜   /   外延片')
  flush()
  station(11)
  label(0,2.6,.27,2.5,.36,'出口   /   返回更衣区','#00776c')
  box(0,1.71,.321,.182,.46,.18,metal)
  box(0,1.8,.418,.119,.13,.022,0x26fdd7)
  flush()
  station(12)
  box(0,.868,.55,3.46,.12,1.71,white)
  for(let x of [-1.42,1.42])box(x,.43,.48,.38,.85,1.41,metal)
  box(0,1.33,.37,.17,.85,.23,metal)
  box(0,1.77,.491,1.92,1.17,.147,dark)
  panel(0,1.788,.57,1.835,1.058,screen)
  box(0,.983,1.13,1.18,.089,.455,dark)
  for(let j=-6;j<=6;j++)for(let k=0;k<4;k++)box(j*.082,1.032,.994+k*.085,.074,.015,.071,pale)
  box(1.34,1.391,.57,.49,.93,.79,dark)
  label(0,2.33,.589,1.57,.221,'器件分析工作站')
  flush();setParent(scene)
  return function zone(id){
    suite.visible=foyer(id);labGroup.visible=!suite.visible
  }
}
