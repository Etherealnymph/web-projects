// A single auxiliary canvas is reused for the fitting mirror, static inspection and the live detail.
// Only the die is enlarged. Neither the lab wafer nor the transfer chuck carries a giant transistor.
const diePaint={
  base:0x37547a,si:0x55b3ff,gan:0x427ad9,oxide:0x74e7da,aln:0xffe4a5,barrier:0x16a6af,
  resist:0x9865ea,metal:0xffbc4e,gate:0xf57a43,glass:0xc7e8fc,sige:0xd682ba,side:0x8ea2bd,
  channel:0x75fff4,mask:0x395678,doped:0x4b9ba6,active:0x38c3bd,poly:0xa594e6,source:0xb3d0ed,
  latent:0xffda5f,hot:0xff653c,liner:0x6e78a5,fill:0xe39559
}
function buildDie(n,p,f,emit,angle){
  const family=state.family,C=diePaint,all=journey.slice(0,n.index)
  // Longitudinal HEMT / planar cut. Cut transverse to the channel through
  // the gate centre for multi-gate devices to expose every fin and sheet.
  const transverse=family==='fin'||family==='gaa',side=angle==='side'
  let order=0
  function box(c,x,y,z,w,h,d,a=1){
    if(w<=0||h<=0||d<=0)return
    if(!side)return emit(c,x,y,z,w,h,d,a)
    if(transverse?Math.abs(x)>w/2:Math.abs(z)>d/2&&c!==C.channel)return
    const front=c===C.poly&&transverse?-.01:(++order)*.005
    emit(c,transverse?z:x,y,front,transverse?d:w,h,.004,a)
  }
  const t=f.work,clamp=x=>Math.max(0,Math.min(1,x)),k=n.key
  const done=(mode,part)=>all.some(o=>o.mode===mode&&(!part||o.part===part))
  const current=(mode,part)=>n.mode===mode&&(!part||n.part===part)
  const amount=(mode,from=.24,to=.79,part='')=>done(mode,part)?1:current(mode,part)?clamp((t-from)/(to-from)):0
  const interval=(c,x1,x2,y1,y2,z,d,alpha=1)=>box(c,(x2+x1)/2,(y2+y1)/2,z,x2-x1,y2-y1,d,alpha)
  const film=(c,x,y,z,w,h,d,a=1)=>box(c,x,y+h/2,z,w,h,d,a)
  const width=4,depth=2.67
  if(family==='hemt'){
    const gan=k==='stock'?1:amount('growth',.25,.5)
    const spacer=k==='stock'?1:amount('growth',.5,p.spacer?.55:.501)
    const layer=k==='stock'?1:amount('growth',p.spacer?.55:.5,.75)
    const mesa=amount('etch',.5,.75),etched=Math.min(1,p.depth/(p.barrier+p.spacer+3))*mesa
    const size=2.98+p.width/200*.91,w=size/2,zSize=1.12+p.width/200*1.22
    const gaY=-.4,top=gaY+.13*gan,aln=p.spacer*.053*spacer
    const barrier=Math.min(.42,p.barrier*.0071)*layer,y=top+barrier+aln
    film(C.base,0,-1.04,0,width,.64,depth)
    film(C.gan,0,gaY,0,width,.13*gan,depth)
    function layerBlock(c,b,h){
      film(c,0,b,0,size,h,zSize)
      for(const sign of [-1,1]){
        film(c,sign*(w/2+1),b,0,2-w,h*(1-etched),depth)
        film(c,0,b,sign*(zSize+depth)/4,size,h*(1-etched),(depth-zSize)/2)
      }
    }
    layerBlock(C.aln,top,aln)
    layerBlock(C.barrier,top+aln,barrier)
    if(p.barrier&&p.al&&layer>.62){
      for(let j=0;j<18;j++)box(C.channel,-w+.08+(size-.16)*j/17,top-.026,zSize/2+.006,.072,.023,.022)
    }
    // The central drain is shared by two mirrored source-gate paths.
    const delta=p.offset*.076,src=.967+p.gap*.039,gw=.057+p.length*.055
    // Run the common gate bus in the strip beyond all three contacts.
    const margin=src*.49-.172-gw/2-.035
    const gOff=delta+Math.max(-margin,Math.min(margin,p.gateOffset*.104))
    const gateSpan=zSize*Math.min(1,p.gateWidth/p.width),gateZ=(gateSpan-zSize)/2
    const contacts=[-src+delta,delta,src+delta],gates=[-src*.51+gOff,src*.51+gOff]
    const part=n.part||(['etch'].includes(k)?'台面':'')
    if(n.index>=4&&part){
      const prep=k==='wash'?clamp((t-.622)*4.2):1
      const dissolving=k==='strip'?clamp((t-.23)*1.96):k==='etch'?clamp((t-.75)*4):0
      const dev=k==='develop'?clamp((t-.13)*1.91):['wash','expose'].includes(k)?0:1
      const resist=.147*prep*(1-dissolving)
      const coat=k==='deposit'?clamp((t-.5)*4):k==='strip'?1-dissolving:0
      function positive(a,b,opening){
        const h=resist*(opening?1-dev:1)
        interval(opening&&k==='expose'&&t>=.5?C.latent:C.resist,a,b,y,y+h,0,zSize+.034,.86)
        if(!opening&&coat>0)interval(C.metal,a,b,y+h,y+h+.059*coat,0,zSize+.034)
        if(k==='expose'&&opening){
          for(let j=0;j<9;j++)for(const edge of [a,b])
            box(C.glass,edge,y+h+.011,(j-4)*zSize/9,.015,.015,zSize/16)
        }
      }
      if(part==='台面'){
        positive(-w,w,false)
        for(const sign of [-1,1]){
          const ink=k==='expose'&&t>=.5?C.latent:C.resist
          film(ink,sign*(w/2+1),y,0,2-w,resist*(1-dev),depth,.81)
          film(ink,0,y,sign*(zSize+depth)/4,size,resist*(1-dev),(depth-zSize)/2,.81)
        }
      }else{
        const positions=part==='栅极'?gates:contacts,pad=part==='栅极'?gw:.344
        let last=-w
        for(const x of positions){positive(last,x-pad/2,false);positive(x-pad/2,x+pad/2,true);last=x+pad/2}
        positive(last,w,false)
      }
      if(k==='expose'){
        for(const sign of [-1,1])for(const mark of [0,1]){
          const x=sign*1.41+(mark?(part==='栅极'?gOff:delta):0),z=sign*1.14
          box(mark?C.channel:C.metal,x,y+.16+mark*.023,z,.203,.018,.023)
          box(mark?C.channel:C.metal,x,y+.16+mark*.023,z,.023,.018,.203)
        }
      }
    }
    const sd=amount('deposit',.5,.75,'源漏'),gate=amount('deposit',.5,.75,'栅极')
    for(const x of contacts){
      film(C.metal,x,y,0,.345*p.coverage/100,.158*sd,zSize*.805)
      if(sd&&amount('anneal'))film(C.gate,x,y,.01,.353*p.coverage/100,.039*amount('anneal'),zSize*.81)
    }
    for(const x of gates)film(C.gate,x,y,gateZ,gw,.205*gate,gateSpan)
    film(C.gate,gOff,y,-zSize*.464,src*1.1,.205*gate,.085)
    if(k==='probe'&&!f.preview){
      for(const x of contacts)box(C.source,x,y+.693-f.head*.245,0,.054,.58,.054)
      box(C.source,gates[0],y+.74-f.head*.245,gateZ,.05,.58,.05)
    }
    return
  }
  const planar=family==='mos',gaa=family==='gaa'
  const machine=mode=>amount(mode,.5,.75),pulse=mode=>amount(mode,0,1)
  const siBase=-.606,pedestal=siBase+.279,filmTop=gaa&&p.sheets===4?1.154:1.015
  const surface=planar?-.086:gaa?pedestal+p.sheets*.311:.15+p.finH*.009
  const gWidth=planar?.46+p.rfLength*.17:.423+p.nanoL*.018
  const zCount=gaa?1:p.fins,zHeight=gaa?.39+p.sheetW*.013:.068+p.finW*.013
  const fin=machine('fin'),sti=machine('stiFill'),polish=machine('stiPolish')
  const sd=machine('sd'),ld=machine('extension'),sideFilm=pulse('sideFilm'),sideTop=sideFilm*(1-machine('side'))
  const metal=pulse('gate'),highK=pulse('ald'),fill=machine('gateFill')
  const gateTop=planar?surface+.696:filmTop-.048
  const active=done('anneal')||current('anneal')&&t>.56?C.active:C.doped

  // Divide a top film into non-overlapping rectangles inside and outside the mask.
  // 'holes' is positive for contact openings. Lines and gate fingers stay protected.
  function regions(pattern,holes,draw){
    let left=-width/2
    for(const [x,w,d] of pattern){
      draw(left,x-w/2,0,depth,!holes)
      draw(x-w/2,x+w/2,0,d,holes)
      for(const s of [-1,1])draw(x-w/2,x+w/2,s*(d+depth)/4,(depth-d)/2,!holes)
      left=x+w/2
    }
    draw(left,width/2,0,depth,!holes)
  }
  function photo(part,mode,y,pattern,holes=false){
    if(n.part!==part&&n.mode!==mode)return
    const prep=amount('wash',.625,.86,part)*(1-amount(mode,.78,.99))
    const dev=amount('develop',.15,.56,part)
    const written=amount('fine',.5,.75,part)*(1-dev)
    regions(pattern,holes,(x0,x1,z,d,open)=>{
      film(C.resist,(x0+x1)/2,y,z,x1-x0,.129*prep*(open?1-dev:1),d,.92)
      if(open&&written)film(C.latent,(x0+x1)/2,y+.13,z+d*(written-1)/2,x1-x0,.012,d*written,.91)
    })
  }
  film(C.base,0,-1.047,0,width,.444,depth)
  if(planar){
    const trench=machine('trench'),well=machine('well'),drive=amount('wellHeat',.3,.72)
    const wellColor=p.polarity?0x927ddd:0x4183c7
    for(const x of [-1.75,0,1.75]){
      const width=x?.50:3,top=surface-(x?.52*trench:0)
      film(C.si,x,siBase,0,width,top-siBase,depth)
      const h=Math.min(top-siBase,.18*well+.34*drive)
      film(wellColor,x,top-h,0,width,h,depth+.002)
      if(x)film(C.oxide,x,siBase,0,.5,.52*sti,depth)
    }
    film(C.oxide,0,surface,0,width,.151*sti*(1-polish),depth)
    const pattern=machine('pattern'),oxide=machine('oxide'),poly=machine('poly')
    const silicide=machine('silicideMetal'),cleaned=amount('salicide',.25,.75)
    const unreacted=silicide*(1-cleaned)
    const metalColor=done('silicideHeat')||current('silicideHeat')&&t>.5?C.metal:C.source
    for(const s of [-1,1]){
      const outside=gWidth/2+.165,w=1.5-outside
      film(active,s*(gWidth/2+.128),surface-.093*ld,0,.27,.095*ld,depth+.021)
      film(active,s*(1.5+outside)/2,surface-.222*sd,0,w,.224*sd,depth+.024)
      film(C.side,s*(gWidth/2+.087),surface+.002,0,.174*sideFilm,.674,2.452)
      film(C.side,s*(3+gWidth)/4,surface,0,(3-gWidth)/2,.049*sideTop,2.45)
      film(metalColor,s*(1.5+outside)/2,surface+.005,0,w,.058*silicide,2.45)
      film(C.source,s*1.75,surface+.005,0,.5,.052*unreacted,2.45)
      film(C.source,s*(gWidth/2+.091),gateTop-.021,0,.188,.044*unreacted,2.45)
    }
    const gateSpan=3.33*(1-pattern)+gWidth*pattern
    film(C.oxide,0,surface,0,gateSpan,.056*oxide,2.47)
    film(C.poly,0,surface+.056,0,gateSpan,.64*poly,2.458)
    film(C.side,0,gateTop,0,gWidth,.05*sideTop,2.45)
    film(metalColor,0,gateTop,0,gWidth,.042*silicide,2.457)
    photo('栅极','pattern',gateTop+.002,[[0,gWidth,2.454]])
  }else{
    const stack=amount('stack',.25,.75),recess=machine('recess'),released=amount('release',.26,.78)
    const innerCut=amount('innerRecess',.26,.78),inner=pulse('innerFilm')
    const etchback=machine('sti'),dummy=machine('dummyFilm')*(1-amount('remove',.26,.78))
    const dummyWidth=width-(width-gWidth)*machine('dummy')
    const dielectric=(surface-siBase)*sti+.136*sti*(1-polish)-(surface-pedestal)*etchback
    if(!gaa)film(C.si,0,siBase,0,width,(surface-siBase)*(1-fin),depth)
    film(C.oxide,0,siBase,0,width,dielectric,depth)
    film(C.poly,0,-.318,0,dummyWidth,(gateTop+.318)*dummy,2.36,.89)
    photo('牺牲栅','dummy',gateTop+.003,[[0,gWidth,2.36]])
    for(let j=0;j<zCount;j++){
      const z=gaa?0:(j-(zCount-1)/2)*.531
      const gw=gaa?zHeight*fin+depth*(1-fin):zHeight
      const len=4-1.83*recess
      if(gaa){
        film(C.si,0,siBase,z,4,pedestal-siBase,gw)
        for(let h=0;h<p.sheets;h++){
          const bottom=pedestal+.311*h,hSi=.067+.013*p.sheetH,spacer=.311-hSi
          const grow=clamp(stack*p.sheets-h),y=bottom+spacer
          film(C.sige,0,bottom,z,len-.48*innerCut,spacer*clamp(grow*2),gw*(1-released))
          for(const s of [-1,1]){
            film(C.side,s*(len/2-.12),bottom,z,.24,spacer*inner,gw)
            film(C.side,s*(len/2+.031),bottom,z,.062*inner*(1-machine('inner')),.311,gw+.052)
          }
          film(C.si,0,y,z,len,hSi*clamp((grow-.5)*2),gw)
          for(const s of [-1,1]){
            const layer=s>0?y+hSi:y-.032
            film(C.oxide,0,layer,z,gWidth,.033*highK,gw+.064)
            film(C.oxide,0,y,z+s*(gw+.032)/2,gWidth,hSi,.033*highK)
            film(C.gate,0,layer+(s>0?.033:-.03),z,gWidth*.94,.03*metal,gw+.157,.89)
            film(C.gate,0,y-.032,z+s*(gw+.115)/2,gWidth*.94,hSi+.064,.051*metal,.93)
          }
          const start=bottom+(h?.063:0)
          film(C.fill,0,start,z,gWidth*.93,(y-.062-start)*fill,gw+.131)
        }
      }else{
        film(C.si,0,siBase,z,len,surface-siBase,gw)
        for(const s of [-1,1]){
          film(C.oxide,0,-.328,z+s*(gw/2+.019),gWidth,surface+.337,.038*highK)
          film(C.gate,0,-.328,z+s*(gw/2+.086),gWidth,surface+.431,.096*metal)
        }
        film(C.oxide,0,surface,z,gWidth,.042*highK,gw+.08)
        film(C.gate,0,surface+.042,z,gWidth,.061*metal,gw+.279)
      }
      for(const s of [-1,1]){
        film(active,s*1.535,-.335,z,.949,(surface+.415)*sd,gw+.198)
        film(C.side,s*(gWidth/2+.071),-.325,z,.14*sideFilm,gateTop+.325,gw+.21,side?.51:.89)
        film(C.side,s*(width+gWidth)/4,surface,z,(width-gWidth)/2,.056*sideTop,gw)
      }
      if(n.part==='硅鳍'||n.part==='叠层鳍'||n.mode==='fin'){
        const part=gaa?'叠层鳍':'硅鳍'
        const coat=amount('wash',.65,.83,part)*(1-amount('fin',.78,1)),develop=amount('develop',.16,.56,part)
        const written=amount('fine',.5,.75,part)*(1-develop)
        if(j===0)film(C.resist,0,surface,0,width,.11*coat*(1-develop),depth,.85)
        film(C.resist,0,surface,z,width,.12*coat*develop,zHeight,.88)
        if(written){
          const a=j===0?-depth/2:z-.531+zHeight/2,b=z-zHeight/2
          film(C.latent,2*(written-1),surface+.111,(a+b)/2,width*written,.013,b-a,.91)
          if(j===zCount-1)film(C.latent,2*(written-1),surface+.111,(z+zHeight/2+depth/2)/2,width*written,.013,depth/2-z-zHeight/2,.91)
        }
      }
    }
    film(C.side,0,gateTop,0,gWidth,.055*sideTop,2.36)
    const cap=gaa?.063:.102
    film(C.fill,0,surface+cap,0,gWidth,(filmTop-surface-cap)*fill,2.2,.93)
    film(C.fill,0,filmTop,0,width,.082*fill*(1-machine('gatePolish')),depth)
    if(gaa)for(const s of [-1,1])film(C.gate,0,pedestal,(zHeight*.5+.114)*s,gWidth,(surface-pedestal+.062)*metal,.119)
  }
  if(k==='clean'){
    const y=gaa?pedestal:surface
    for(let j=0;j<56;j++){
      if((j+.5)/56<t)continue
      box(j%2?C.aln:C.side,1.86*Math.cos(j*6.073),y+.022,1.224*Math.sin(j*4.521),.045,.041,.05)
    }
  }
  if(k==='anneal'&&f.power>0){
    const y=n.mode==='wellHeat'?surface:planar?gateTop+.056:gateTop
    film(C.hot,0,y+.013,0,width,.017*f.power,depth,.37*f.power)
  }
  const ild=machine('ild'),cmp=machine('cmp'),contact=machine('via'),liner=pulse('liner')
  const plug=machine('plug'),blanket=machine('wireFilm'),wire=machine('wire')
  film(C.glass,0,siBase+.241,0,3.97,(filmTop-siBase-.241+.18*(1-cmp))*ild,2.615,side?.08:.18)
  const holes=[],pads=[]
  for(let i=-1;i<=1;i++){
    const bottom=i?surface+.053:planar?gateTop+.04:filmTop-.138
    const x=i*1.22,span=i&&family==='fin'?Math.max(.324,(p.fins-1)*.531+zHeight):.324
    const h=filmTop-bottom
    holes.push([x,.26,span])
    pads.push([x,.679,Math.max(1.21,span+.07)])
    film(C.mask,x,filmTop-h*contact,0,.26,h*contact,span,.46)
    for(const s of [-1,1])film(C.liner,x+.118*s,bottom,0,.023*liner,h,span)
    film(C.liner,x,bottom,0,.238,.022*liner,span)
    film(C.source,x,bottom+.02,0,.218,(h-.02)*plug,span)
    if(k==='probe'&&!f.preview)box(C.source,x,filmTop+.61-f.head*.24,0,.084,.53,.084)
  }
  photo('接触孔','via',filmTop+.005,holes,true)
  film(C.source,0,filmTop,0,width,.075*plug*(1-machine('plugPolish')),depth)
  regions(pads,false,(x0,x1,z,d,open)=>{
    film(C.metal,(x0+x1)/2,filmTop,z,x1-x0,.105*blanket*(open?1-wire:1),d)
  })
  photo('测试焊盘','wire',filmTop+.107,pads)
}
function microText(n,p,f){
  const a=state.family,k=n.key
  if(k==='stock')return families[a].sample+' · '+(a==='hemt'?'异质结截面':'表面待加工')
  if(k==='probe'){
    const m=model(p)
    if(f.k===2&&f.reading)return f.reading
    if(a==='mos')return `单指局部 · L ${valueText('rfLength',p)} · 全管 ${valueText('fingers',p)} × ${valueText('rfWidth',p)}`
    return a==='hemt'?`双指栅 · 栅长 ${p.length} µm · 栅宽 ${p.gateWidth} µm`:`有效栅宽 ${concise(m.width)} µm · 橙色为栅，金色为测试焊盘`
  }
  if(f.processing===false&&!f.preview)return f.work===0?'入片前 · '+n.title:'出片后 · '+n.title
  const desc={
    growth:`蓝色 GaN → ${p.spacer?'AlN '+p.spacer+' nm → ':''}AlGaN ${p.barrier} nm`,
    wash:'紫色光刻胶先铺展，再通过软烘定膜',develop:'紫色为余胶，窗口露出下方材料',
    expose:'浅黄色为潜像，紫色为未曝光光刻胶',fine:'浅黄色为电子束写入的潜像，紫色部分将在显影后保留',
    etch:`台面宽 ${p.width} µm · 沟道位于势垒下方`,
    deposit:'金属同时覆盖光刻胶顶面与开口底部',strip:'余胶与其上的金属移除，留下接触图形',
    anneal:a==='hemt'?'接触界面发生变化，降低串联电阻':'掺杂激活，源漏结构保持原位',
    stack:`已生长 ${Math.floor(Math.min(1,Math.max(0,(f.work-.25)*2))*p.sheets)} / ${p.sheets} 层硅片 · 粉色为 SiGe 牺牲层`,
    fin:a==='fin'?`${p.fins} 条硅鳍 · 鳍高 ${p.finH} nm · 鳍宽 ${p.finW} nm`:'保留硅与 SiGe 交替的叠层鳍',
    inner:'浅灰色内侧墙隔开源漏与后续金属栅',release:'选择性去掉粉色 SiGe，蓝色硅沟道悬空',
    ald:a==='gaa'?'青色高 κ 介质包覆每张硅片的四面':'青色高 κ 介质包覆鳍顶与两侧',
    gate:a==='gaa'?'橙色金属栅环绕每层硅沟道':'橙色为横跨鳍顶与两侧的金属栅',
    pattern:'单个多晶硅栅指 · L '+valueText('rfLength',p)+' · 共 '+valueText('fingers',p)+' 指并联',
    well:p.polarity?'蓝紫色为 n 阱，后续在两侧形成 p 型源漏':'蓝色为 p 型体区，后续在两侧形成 n 型源漏',
    oxide:'浅青色为栅氧化层 · 厚度已单独放大',
    extension:'栅极挡住离子束，在两侧形成浅扩展区',
    sd:a==='mos'?'青绿色区域为重掺杂源漏，侧墙下保留浅扩展区':'青绿色外延源漏连接两侧的沟道端部',
    wire:'金色为金属布线 · 银色接触塞向下连接源、栅、漏'
  }
  return desc[n.mode]||n.hint
}
let microscope=null
function createMicroscope(forVideo=false){
  let renderer,scene,camera,fit,meshes,flatCanvas
  const boxes=[],colors=new Set(),T=window.THREE
  const view={mount:null,n:null,p:null,f:null,angle:'iso',yaw:.68,pitch:.43,spin:0}
  if(lab&&!lab.plan&&T){
    try{
      renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
      scene=new T.Scene()
      camera=new T.OrthographicCamera(-3,3,2,-2,.1,50)
      scene.add(new T.HemisphereLight(0xf5faff,0x7b8ba4,1.24))
      const sun=new T.DirectionalLight(0xfff6dd,.9);sun.position.set(-4,7,5);scene.add(sun)
      const rim=new T.DirectionalLight(0x9fceff,.46);rim.position.set(1,4,-6);scene.add(rim)
      const cube=new T.BoxGeometry()
      meshes=[1,.84,.42,.18].map(opacity=>{
        const mat=new T.MeshPhongMaterial({shininess:24,specular:0x293e56,transparent:opacity<1,opacity,depthWrite:opacity===1})
        const mesh=new T.InstancedMesh(cube,mat,260)
        // Compile the instanced-color shader even when the first render is the fitting mirror.
        mesh.setColorAt(0,new T.Color(0xffffff))
        mesh.frustumCulled=false;mesh.count=0
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        mesh.renderOrder=opacity===1?0:Math.round((1-opacity)*10)
        scene.add(mesh);return mesh
      })
    }catch{renderer=null}
  }
  if(!renderer)flatCanvas=document.createElement('canvas')
  const c=renderer?.domElement||flatCanvas
  const matrix=renderer&&new T.Matrix4(),color=renderer&&new T.Color()
  c.setAttribute('role','img')
  function add(c,x,y,z,w,h,d,alpha=1){
    if(w<=.0001||h<=.0001||d<=.0001||alpha<.01)return
    if(!forVideo)colors.add(c)
    if(!renderer){boxes.push({c,x,y,z,w,h,d,alpha});return}
    const m=meshes[alpha>=.99?0:alpha>=.71?1:alpha>=.32?2:3],i=m.count++
    m.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z))
    m.setColorAt(i,color.setHex(c))
  }
  function flat(w,h,scale,y){
    if(c.width!==w)c.width=w
    if(c.height!==h)c.height=h
    const g=c.getContext('2d')
    g.resetTransform();g.globalAlpha=1;g.clearRect(0,0,w,h)
    if(view.angle==='fit')return drawKitPortrait(g,w,h,view.kit,view.yaw,view.walking?view.time:0)
    const top=view.angle==='top',iso=view.angle==='iso'
    const yaw=iso?view.yaw+view.spin:0,pitch=iso?view.pitch:top?Math.PI/2:0
    const cw=Math.cos(yaw),sw=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
    // Project the same cuboids and camera onto a 2D canvas when WebGL is unavailable.
    const axes=[[cw,sp*sw,cp*sw],[0,-cp,sp],[-sw,sp*cw,cp*cw]]
    const xyz=['x','y','z'],sizes=['w','h','d']
    const project=(box,k)=>axes[0][k]*box.x+axes[1][k]*(box.y-y)+axes[2][k]*box.z
    g.translate(w/2,h/2);g.scale(scale,scale)
    g.lineWidth=.006;g.strokeStyle='#0923374d'
    boxes.sort((a,b)=>{
      for(const j of [1,2,0]){
        const v=axes[j][2],delta=a[xyz[j]]-b[xyz[j]]
        if(Math.abs(v)>.0001&&2*Math.abs(delta)>=a[sizes[j]]+b[sizes[j]]-.00001)return delta*v
      }
      return project(a,2)-project(b,2)
    })
    for(const box of boxes){
      const x=project(box,0),z=project(box,1)
      g.globalAlpha=box.alpha
      for(let j=0;j<3;j++){
        const v=axes[j][2]
        if(Math.abs(v)<.0001)continue
        const half=box[sizes[j]]*.5*Math.sign(v)
        const mx=x+axes[j][0]*half,my=z+axes[j][1]*half
        const a=(j+1)%3,b=(j+2)%3
        const ux=axes[a][0]*box[sizes[a]]*.5,uy=axes[a][1]*box[sizes[a]]*.5
        const vx=axes[b][0]*box[sizes[b]]*.5,vy=axes[b][1]*box[sizes[b]]*.5
        const light=iso?[.76,v>0?1.13:.69,.96][j]:1
        const rgb=[16,8,0].map(bit=>Math.min(255,Math.round((box.c>>bit&255)*light)))
        g.fillStyle='rgb('+rgb.join(',')+')'
        g.beginPath()
        g.moveTo(mx-ux-vx,my-uy-vy);g.lineTo(mx+ux-vx,my+uy-vy)
        g.lineTo(mx+ux+vx,my+uy+vy);g.lineTo(mx-ux+vx,my-uy+vy)
        g.closePath();g.fill();g.stroke()
      }
    }
  }
  let lastWidth=0,lastHeight=0
  function render(){
    if(!forVideo&&(!view.mount||!c.isConnected))return
    if(view.angle==='nets')return terminalMap(view)
    const fitting=view.angle==='fit'
    const quality=state.quality==='low'?1:Math.min(2,Math.max(1.35,devicePixelRatio))
    const w=forVideo?724:Math.round(c.clientWidth*quality),h=forVideo?442:Math.round(c.clientHeight*quality)
    if(!w||!h)return
    if(renderer)meshes.forEach(m=>m.count=0)
    boxes.length=0;colors.clear()
    if(!fitting)buildDie(view.n,view.p,view.f,add,view.angle)
    if(!forVideo&&!fitting){
      const key=view.mount.parentElement.querySelector('.materialKey')
      const codes=[...colors].join(',')+view.angle
      if(key&&key.dataset.codes!==codes){
        key.dataset.codes=codes
        const names={si:'Si',gan:'GaN',aln:'AlN',barrier:'AlGaN',sige:'SiGe',resist:'光刻胶',
          channel:'二维电子气',poly:state.family==='mos'?'多晶硅栅':'牺牲栅',doped:'掺杂区',oxide:'介质',
          side:'侧墙',gate:'栅金属',metal:'金属',source:'接触'}
        Object.assign(names,{latent:'潜像',active:'激活区',hot:'热区',liner:'阻挡层',fill:'填充金属'})
        if(state.family==='hemt'&&view.n.index<17)names.gate='合金界面'
        if(view.n.key==='clean'){names.aln='杂质';delete names.side}
        ui.html(key,Object.entries(names).filter(([k])=>colors.has(diePaint[k])).map(([k,label])=>
          `<span><i style="background:#${diePaint[k].toString(16).padStart(6,'0')}"></i>${label}</span>`).join(''))
      }
    }
    const top=view.angle==='top',side=view.angle==='side',asp=w/h
    const cross=side&&['fin','gaa'].includes(state.family)
    const sx=fitting?1.21:cross?3.26:side||top?4.6:5.42,sy=fitting?1.69:top?3.21:side?3.38:4.42
    const span=Math.max(sx/asp,sy)*.5
    const y=fitting?.745:state.family==='hemt'?-.209:.13
    if(!renderer)return flat(w,h,h/(2*span),y)
    if(w!==lastWidth||h!==lastHeight){renderer.setSize(w,h,false);lastWidth=w;lastHeight=h}
    Object.assign(camera,{left:-span*asp,right:span*asp,bottom:-span,top:span})
    camera.updateProjectionMatrix()
    if(fitting&&!fit)fit=tailor(T).mascot(scene)
    if(fit)fit.hero.visible=fitting
    const centreX=fitting?-.1*Math.sin(view.yaw):0
    if(fitting){
      const t=view.time||0
      fit.update(view.kit,t*7.8,view.walking?.86:0,0,t)
      fit.hero.rotation.y=view.yaw;camera.position.set(centreX,1.25,9)
    }else{
      const pitch=top?Math.PI/2-.0001:side?.0001:view.pitch
      const yaw=top||side?0:view.yaw+view.spin
      camera.position.set(9*Math.cos(pitch)*Math.sin(yaw),y+9*Math.sin(pitch),9*Math.cos(pitch)*Math.cos(yaw))
      for(const m of meshes){
        m.instanceMatrix.needsUpdate=true
        if(m.instanceColor)m.instanceColor.needsUpdate=true
      }
    }
    camera.lookAt(centreX,y,0)
    renderer.render(scene,camera)
  }
  if(forVideo)return {
    view,canvas:c,update,
    dispose(){
      if(!renderer)return
      for(const m of meshes){m.dispose();m.material.dispose()}
      meshes[0].geometry.dispose()
      renderer.dispose();renderer.forceContextLoss()
    }
  }
  let drag
  c.addEventListener('webglcontextlost',e=>e.preventDefault())
  c.addEventListener('webglcontextrestored',()=>requestAnimationFrame(render))
  c.onpointerdown=e=>{
    if(!['iso','fit'].includes(view.angle))return
    c.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch}
  }
  c.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    view.yaw=drag.yaw+(drag.x-e.clientX)*.013
    view.pitch=Math.min(1.44,Math.max(-.16,drag.pitch+(e.clientY-drag.y)*.011))
    render()
  }
  c.onlostpointercapture=()=>drag=null
  new ResizeObserver(render).observe(c)
  function setAngle(angle){
    c.style.visibility=angle==='nets'?'hidden':''
    if(view.mount.id==='preview'&&angle!=='nets'){
      view.mount.querySelector('.terminalMap')?.remove()
      ui.write($('#previewCaption'),microText(view.n,view.p,view.f))
      view.selectedNet=''
    }
    view.angle=angle
    if(view.mount.id==='microMount')ui.write($('#microKind'),families[state.family].name+' · '+
      (angle==='side'?['fin','gaa'].includes(state.family)?'栅中心横截面':'沟道纵截面':'示意'))
    for(const b of view.mount.parentElement.querySelectorAll('[data-angle]')){
      b.setAttribute('aria-pressed',b.dataset.angle===view.angle)
      b.onclick=()=>setAngle(b.dataset.angle)
    }
    render()
  }
  function attach(mount,angle,n,p,f,kit=0){
    Object.assign(view,{mount,n,p,f,kit,time:0,walking:false,yaw:angle==='fit'?-.24:.68,pitch:.43,spin:0})
    mount.append(c)
    ui.attr(c,'aria-label',angle==='fit'?'奶龙洁净装备试穿镜，可拖动旋转':'单个晶体管动态放大示意，三维视图可拖动旋转')
    setAngle(angle)
  }
  function update(n,p,f){
    view.n=n;view.p=p;view.f=f;view.spin=motionReduced.matches?0:.13*Math.sin(f.ratio*Math.PI)
    render()
  }
  function detach(){view.mount=null;c.remove()}
  return {view,attach,update,detach,render,startedInPlan:!!lab?.plan}
}
function scope(){
  // A fitting or sample preview may have been opened while Three.js downloaded.
  if(microscope?.startedInPlan&&!lab?.plan&&!microscope.view.mount)microscope=null
  return microscope??=createMicroscope()
}
function upgradeMicroscope(){
  if(!microscope?.startedInPlan)return
  const {mount,angle,n,p,f,kit,yaw,pitch}=microscope.view
  // Leave an open fitting dialog alone until it closes. Its animation owns the view.
  if(!mount||mount.id!=='microMount'&&mount.id!=='liveKit')return
  microscope.detach()
  const next=scope()
  next.attach(mount,angle,n,p,f,kit)
  Object.assign(next.view,{yaw,pitch})
  next.render()
}
function detachPreview(){
  if(microscope?.view.mount?.id!=='microMount')microscope?.detach()
}
function showFitting(kit,mount=$('#fitting')){scope().attach(mount,'fit',null,null,null,kit)}
function previewHTML(){
  const angles={iso:'三维',side:'截面',top:'俯视'}
  if(state.family==='hemt'||state.family==='mos')angles.nets='整管'
  return `<div class="previewTabs tabs">${Object.entries(angles).map(([key,title])=>`<button data-angle="${key}">${title}</button>`).join('')}</div>
    <div id="preview"></div><div id="previewCaption"></div><div class="materialKey"></div>`
}
const previewFrame={work:1,preview:true,processing:true,ratio:1,head:0}
function showPreview(n,p){
  const mount=$('#preview')
  if(!mount)return
  scope().attach(mount,n.key==='expose'?'top':'iso',n,p,previewFrame)
}
function updatePreview(n,p){
  scope().update(n,p,previewFrame)
  if(scope().view.angle!=='nets')ui.write($('#previewCaption'),microText(n,p,previewFrame))
}
function mountMicro(n,p){
  scope().attach($('#microMount'),'iso',n,p,{...previewFrame,work:0})
  ui.write($('#microKind'),families[state.family].name+' · 示意')
  const zoom=$('#microZoom')
  zoom.onclick=()=>{
    const expanded=$('#microPanel').classList.toggle('expanded')
    zoom.setAttribute('aria-pressed',expanded)
    ui.attr(zoom,'title',expanded?'还原器件视图':'放大器件视图')
    ui.attr(zoom,'aria-label',ui.sourceTitle(zoom))
    scope().render()
  }
}
function unmountMicro(){
  if($('#microPanel').classList.contains('expanded'))$('#microZoom').click()
  $('#microZoom').onclick=$('#clip').onclick=null
  if(microscope?.view.mount?.id==='microMount')microscope.detach()
}
function renderMicro(cycle,f){
  scope().update(cycle.n,cycle.p,f)
  const label=microText(cycle.n,cycle.p,f)
  ui.write($('#microCaption'),label)
}
