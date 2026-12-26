// The suite is south of the clean bay. No swapping or hiding one room to enter another.
function makeRooms({T,scene,labGroup,ensureBay,box,cyl,panel,label,placards,flush,setParent,tools,wafer,screen,flat,ceiling,tailorKit,shadow}){
  const pale=0xb9cedc,metal=0x54738a,dark=0x102e49,blue=0x166ca3,white=0xe7f2fa,teal=0x008e88
  const suite=new T.Group(),leaves=[],sensors=[]
  scene.add(labGroup,suite)
  function station(id){
    const [x,z,turn]=stations[id],g=new T.Group()
    g.position.set(x,0,z);g.rotation.y=turn*Math.PI/2
    ;(id===10?labGroup:suite).add(g)
    tools[id]=g;setParent(g)
  }
  function glass(g,x,y,z,w,h,d,opacity=.24){
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshPhongMaterial({
      color:0x79cadc,specular:0xf5ffff,transparent:true,opacity,depthWrite:false,shininess:75
    }))
    g.add(m);m.position.set(x,y,z);return m
  }
  setParent(suite)
  box(3,4.56,11.5,16,.16,9.4,metal)
  for(let i=0;i<10;i++)for(let k=0;k<6;k++){
    const x=-4.2+i*1.6,z=7.63+k*1.58
    box(x,4.45,z,1.575,.06,1.55,white)
    if((i+1)%3===0||!i){
      box(x,4.385,z,.62,.07,1.39,metal)
      box(x,4.34,z,.55,.048,1.31,0xf5fcff,ceiling)
    }else if(k%3===1){
      box(x,4.36,z,1.2,.06,1.1,metal)
      for(let j=-5;j<=5;j++)box(x,4.31,z+.092*j,1.18,.037,.062,pale)
    }
  }
  for(const x of [-5,11]){
    box(x,2.25,11.55,.15,4.5,9.2,pale)
    box(x,1.94,11.55,.2,1.89,8.81,0x73b7d5)
    for(let z=7;z<=16;z+=1.5)box(x,2.06,z,.24,4.12,.091,white)
    for(const y of [.16,.86,3.28])box(x,y,11.54,.26,.091,9.15,blue)
  }
  for(const [x,w,z,h] of [[3,16,16.08,4.5],[-1.18,7.64,7,4.5],[5.93,2.06,7,4.5],[10.06,1.88,7,4.5]]){
    box(x,h/2,z,w,h,.21,white)
    for(let i=0;i<Math.floor(w);i++)box(x-w/2+i+.5,1.99,z,.986,3.96,.227,pale)
    box(x,3.28,z,w,.114,.254,blue)
    box(x,.25,z,w,.4,.255,metal)
  }
  // Four real door apertures. The two exit doors share a second interlock.
  for(const x of [shower.x,8.05]){
    const inner=x===shower.x?shower.inner:7,middle=(inner+9.55)*.5,depth=9.72-inner
    box(x,3.74,middle,2.56,1.48,depth,white)
    box(x,3.277,middle,2.59,.118,depth,blue)
    for(const side of [-1,1]){
      box(x+side*1.139,1.53,middle,.347,3.07,depth,metal)
      box(x+side*1.139,1.4,9.628,.352,2.8,.045,white)
      for(let y=.12;y<2.88;y+=.55)box(x+side*1.139,y,9.659,.293,.021,.04,pale)
    }
    box(x,.047,middle,2.06,.076,depth,dark)
    for(let k=-8;k<=8;k++)box(x+k*.113,.094,middle,.076,.019,depth-.02,metal)
    box(x,2.92,middle,1.94,.097,depth,metal)
    box(x,2.85,middle,.66,.041,depth-.8,0xf9ffff,ceiling)
    box(x,2.97,9.651,2.62,.53,.061,x<6?blue:teal)
    label(x,2.978,9.691,2.18,.353,x<6?'02   /   风淋入口':'单向出口   ·   请勿进入','transparent')
    box(x,2.97,inner-.135,2.62,.516,.063,x<6?blue:teal)
    const sign=label(x,2.978,inner-.174,2.18,.353,x<6?'风淋室   ·   入口':'出口   /   更衣区','transparent')
    sign.rotation.y=Math.PI
  }
  for(const z of [10.18,13.59])box(3,.012,z,15.8,.012,.045,0xf7bc38)
  for(const x of [2.79,4.81,7.03,9.07])box(x,.013,11.9,.048,.011,3.37,0xf7bc38)
  for(const x of [3.8,8.05])for(let i=0;i<3;i++)for(const side of [-1,1])
    box(x+.147*side,.015,10.68+i*1.04,.061,.012,.429,0xf9fdff,flat,0,side*(x<6?.84:-.84))
  // The analysis partition stops before the walkway.
  glass(suite,-1.965,1.54,9.13,.051,3.05,4.18,.38)
  for(const z of [7.17,9.25,11.21])box(-1.96,1.92,z,.117,3.82,.121,metal)
  for(const y of [.17,1.28,2.96])box(-1.96,y,9.13,.13,.092,4.24,white)
  label(-3.47,3.24,7.17,2.68,.48,'C   /   数据分析区')
  label(.09,3.24,7.17,3.45,.51,'A   /   更衣准备区')
  label(3.1,2.35,15.926,4.4,.65,'洁净室   ·   制造与测试').rotation.y=Math.PI
  // Storage bench along the back wall.
  for(let k=0;k<7;k++){
    const x=-2.25+k*1.71
    box(x,.56,15.947,1.68,1.11,.24,metal)
    box(x,.61,15.794,1.61,.867,.072,white)
    box(x,.914,15.744,.63,.061,.035,metal)
    box(x,1.132,15.91,1.704,.095,.43,dark)
  }
  flush()
  station(8)
  panel(0,.018,.17,6,3.38,shadow,-Math.PI/2)
  const lockers=[]
  for(let j=-2;j<=2;j++){
    const x=j*.787,c=j===0
    box(x,1.32,.042,.782,2.635,.944,metal)
    box(x,1.33,.49,.759,2.502,.07,c?dark:j%2?pale:white)
    box(x,2.371,.54,.747,.332,.08,c?0x007b84:blue)
    lockers.push([x,2.369,.588,.665,.236,c?'我的柜位':j===2?'配电':'A 0'+(j+3),'transparent'])
    if(j===2)continue
    if(!c){
      for(let k=0;k<5;k++)box(x,.442+k*.057,.543,.449,.021,.014,metal)
      box(x-.216,1.439,.561,.098,.296,.089,dark)
      box(x-.216,1.53,.608,.054,.042,.013,0x41e6bf,flat)
      box(x-.216,1.395,.628,.039,.127,.044,metal)
    }else{
      cyl(0,2.065,.706,.019,.725,metal,undefined,'x')
      box(0,.534,.712,.733,.047,.386,pale)
      box(0,.152,.712,.733,.043,.383,pale)
      for(const side of [-1,1]){
        box(side*.366,1.181,.726,.036,2.06,.406,metal)
        box(side*.366,1.181,.938,.013,2.055,.009,0x75f7e0,flat)
      }
      box(0,2.167,.739,.733,.044,.359,white)
      box(0,2.138,.812,.61,.022,.034,0xf4ffff,ceiling)
    }
  }
  placards(lockers)
  tailorKit.lockerOutfit(tools[8])
  flush()
  station(9)
  const jets=new T.Group()
  tools[9].add(jets);setParent(jets)
  // Each articulated jet faces the marked standing point. Its outlet position is
  // shared with the air-stream renderer and the overhead plan.
  for(const s of [-1,1]){
    for(const z of shower.banks){
      const tilt=Math.atan2(shower.stand-shower.inner-z,shower.outlet),dx=Math.cos(tilt),dz=Math.sin(tilt)
      box(s*.952,1.374,z-.079,.042,2.42,.526,dark)
      box(s*.923,1.374,z-.079,.018,2.369,.461,pale)
      for(const y of shower.rows){
        cyl(s*.915,y,z-.107,.156,.039,metal,undefined,'x')
        for(const [setback,radius,len,c] of [[.126,.128,.128,0x7293ac],[.081,.105,.108,metal],
          [.033,.09,.058,pale],[.013,.071,.027,teal],[0,.054,.012,dark]]){
          cyl(s*(shower.outlet+setback*dx),y,z-setback*dz,radius,len,c,c===dark?flat:undefined,'x',s*tilt)
        }
      }
      for(const y of [.255,2.49])box(s*.911,y,z-.063,.012,.022,.278,0x73f2f4,flat)
    }
  }
  flush();setParent(tools[9])
  for(const s of [-1,1]){
    // Service panels and return grilles extend to the entry threshold.
    for(const z of [1.885,2.505,3.125,3.655]){
      box(s*.956,1.435,z,.027,2.697,.603,pale)
      box(s*.938,1.41,z,.018,2.46,.551,0x93aebf)
      for(let k=0;k<8;k++)box(s*.923,.27+k*.045,z,.015,.019,.402,metal)
      box(s*.923,1.41,z,.017,.81,.382,metal)
      box(s*.908,1.41,z,.017,.77,.343,dark)
      for(let k=0;k<18;k++)box(s*.893,1.064+k*.041,z,.023,.021,.335,0x94b6cc)
      for(const y of [.83,2.03])for(const dz of [-.213,.213]){
        cyl(s*.919,y,z+dz,.018,.012,metal,undefined,'x')
      }
    }
    for(const y of [.137,2.715])box(s*.916,y,1.95,.057,.051,3.81,white)
    box(s*.897,2.674,1.95,.01,.019,3.81,0xb4f4ff,flat)
  }
  box(-1.169,1.597,shower.outer-shower.inner+.155,.232,.475,.09,dark)
  box(-1.169,1.636,shower.outer-shower.inner+.211,.178,.253,.021,0x00d5c7,flat)
  flush()
  station(11)
  box(1.169,1.59,.196,.244,.495,.097,dark)
  box(1.169,1.63,.251,.171,.245,.021,0x30fcd7,flat)
  flush()
  doors.forEach(({x,z},i)=>{
    const pair=[]
    for(const side of [-1,1]){
      const g=new T.Group();suite.add(g);pair.push(g);setParent(g);g.position.set(x,0,z)
      const cx=side*.472
      box(cx,.494,0,.946,.955,.092,pale)
      box(cx,2.545,0,.946,.411,.092,pale)
      for(const k of [-1,1])box(cx+k*.414,1.655,0,.119,1.43,.093,white)
      for(const y of [.969,2.345])box(cx,y,0,.87,.062,.111,metal)
      box(side*.028,1.41,0,.04,2.74,.105,dark)
      box(cx,1.274,0,.725,.023,.064,0xdbfafb)
      glass(g,cx,1.654,0,.713,1.344,.039)
      box(cx,.268,0,.828,.203,.106,metal)
      flush()
    }
    leaves.push(pair)
    const indicator=new T.Mesh(new T.BoxGeometry(1.86,.046,.18),new T.MeshBasicMaterial({color:0xffb039}))
    indicator.position.set(x,2.748,z);suite.add(indicator);sensors.push(indicator)
  })
  station(10)
  box(0,1.27,0,2.24,2.53,1.05,metal)
  box(0,1.36,.535,2.15,2.21,.08,dark)
  for(let j=0;j<3;j++){
    const y=.571+j*.566
    box(0,y,.71,2.11,.065,.57,pale)
    for(const x of [-.62,0,.62]){
      if(j===1&&x===0)continue // The retractable cassette occupies this shelf.
      cyl(x,y+.091,.739,.244,.11,blue)
      panel(x,y+.15,.74,.447,.447,wafer,-Math.PI/2)
      cyl(x,y+.19,.739,.082,.035,metal)
    }
  }
  label(0,2.33,.591,2.07,.28,'样品柜   /   外延片与硅片')
  flush()
  station(12)
  box(0,.868,.55,2.65,.12,1.71,white)
  for(let x of [-1.11,1.11])box(x,.43,.48,.28,.85,1.41,metal)
  box(0,1.33,.37,.17,.85,.23,metal)
  box(0,1.77,.491,1.92,1.17,.147,dark)
  panel(0,1.788,.57,1.835,1.058,screen)
  box(0,.983,1.13,1.18,.089,.455,dark)
  for(let j=-6;j<=6;j++)for(let k=0;k<4;k++)box(j*.082,1.032,.994+k*.085,.074,.015,.071,pale)
  box(1.12,1.391,.57,.316,.93,.79,dark)
  label(0,2.33,.589,1.57,.221,'器件分析工作站')
  flush();setParent(scene)
  // Project the full width of a recessed object onto the entrance. Reject it
  // only when the entire sight cone passes through an opaque side wall.
  function hidden(eye,x,z,r){
    const jamb=shower.outer+.06,halfWidth=.98
    if(!eye||eye.z<=jamb||z>=jamb)return false
    return (Math.abs(eye.x-x)-halfWidth)*(jamb-z)>(halfWidth+r)*(eye.z-jamb)
  }
  const lastJet=shower.inner+Math.max(...shower.banks)+.2
  return (values,mask,z,eye)=>{
    // Cull the far side only when the shared opaque wall and closed doors occlude it.
    labGroup.visible=z<10.08||mask!==0
    if(labGroup.visible)ensureBay()
    jets.visible=!hidden(eye,shower.x,lastJet,.98)
    for(let i=0;i<4;i++){
      const {x,z:depth}=doors[i],travel=.946*values[i]
      const visible=!hidden(eye,x,depth+.1,.96+travel)
      sensors[i].visible=visible
      leaves[i].forEach((g,j)=>{
        g.visible=visible
        g.position.x=x+(j?1:-1)*travel
      })
      sensors[i].material.color.setHex(values[i]>.95?0x30efc6:mask&(1<<i)?0x77d4ff:0xffb13e)
    }
  }
}
