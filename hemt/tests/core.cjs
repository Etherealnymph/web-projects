// Run with node hemt/tests/core.cjs. No browser, network or external PDK needed.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const context = vm.createContext({console,assert,atob})
const modules=['processes','navigation','data/rf018-dc','analysis','machines','microscope']
for(const m of modules)vm.runInContext(fs.readFileSync(path.join(__dirname,'..',m+'.js'),'utf8'),context,{filename:m+'.js'})
vm.runInContext('('+check.toString()+')()',context)

function check(){
  globalThis.two=n=>String(n).padStart(2,'0')
  globalThis.state={family:'hemt',p:defaults()}
  let dieViews=0
  function die(n,p,angle,work){
    const objects=[]
    buildDie(n,p,{work,head:1,power:1},(color,...args)=>{
      assert.ok(Number.isInteger(color)&&args.every(Number.isFinite))
      assert.ok(args.slice(3,6).every(d=>d>0),'Invalid geometry at '+n.title)
      objects.push([color,...args])
    },angle)
    assert.ok(objects.length>0&&objects.length<260)
    dieViews++
    return objects
  }
  for(const [id,route] of Object.entries(routes)){
    globalThis.journey=route
    state.family=id
    const budget=families[id].budget
    assert.ok(paid(route.length,route)<=budget)
    assert.equal(route.length-1,{hemt:23,mos:41,fin:44,gaa:49}[id])
    assert.equal(paid(route.length,route),{hemt:1608.43,mos:2290.15,fin:2683.68,gaa:3184.01}[id])
    assert.equal(new Set(route.map(n=>n.mode+'/'+n.part)).size,route.length,'Ambiguous process ID')
    assert.equal(route.at(-1).end,540)
    assert.equal(route.at(-1).key,'done')
    const cases=newWalker(route[0])
    const bank=[10,...route.filter(n=>isMachine(n.station)).map(n=>n.station)]
    assert.equal(new Set(bank).size,bank.length)
    let crossings=0
    for(let j=1;j<bank.length;j++){
      const a=approach[bank[j-1]],b=approach[bank[j]]
      assert.ok(dist(a,b)<=4.46&&dist(a,b)>=4.19,'Non-adjacent process stations')
      if(a.yaw!==b.yaw)crossings++
    }
    assert.equal(crossings,1)
    let maxTime=0,samples=0
    for(const n of route){
      assert.ok(Number.isFinite(quote(n)))
      assert.ok(n.charge.every(([name,rate,min,source])=>name&&rate>0&&min>=0&&rates[source]?.[1]?.startsWith('https:')))
      if(n.index>=4&&!['exit','change','pc','done'].includes(n.key))assert.ok(quote(n)>0,n.title)
      assert.ok(n.fields.every(k=>Object.hasOwn(params,k)))
      cases.setStage(n)
      assert.ok(cases.go(n.station),id+' cannot reach '+n.title)
      const pos=cases.actor
      let ticks=0
      while(cases.moving&&ticks++<1800){
        const before={...pos}
        cases.step(.022,0,0,3.6)
        assert.ok(dist(pos,before)<=.022*3.6+.0001,'Teleport')
        assert.ok(cases.canMove(pos.x,pos.z),'Collision at '+n.title)
        assert.ok(!cases.openness[0]||!cases.openness[1],'Both airlock doors open')
        assert.ok(!cases.openness[2]||!cases.openness[3],'Both exit doors open')
        if(ticks%32===0){
          const saved=newWalker(n,pos)
          assert.ok(dist(saved.actor,pos)<.0001,'Reload changed position')
          assert.ok(saved.go(n.station),'No path on resume')
        }
      }
      assert.ok(ticks<1800&&cases.nearby(n.station),'Stuck at '+n.title)
      maxTime=Math.max(maxTime,ticks)
      if(['suit','exit','change','pc','done'].includes(n.key))continue
      for(const tab of n.key==='probe'?[0,1]:[0]){
        const cycle=machineCycle(n,state.p,tab)
        assert.ok(cycle.phases.length>=3)
        for(const speed of [1,2,4]){
          for(const tick of [1/60,.083,.25]){
            let elapsed=0,frames=0
            const estimate=cycle.timeLeft(0,tick,speed)
            const seen=new Set()
            while(elapsed<cycle.length&&frames++<1800){
              const f=cycle.frame(elapsed)
              if(f.processing)seen.add(f.phase)
              const next=cycle.nextTime(elapsed,tick,speed)
              assert.ok(next>elapsed&&next<=cycle.length&&next-elapsed<=tick*speed+1e-8)
              assert.ok(cycle.timeLeft(next,tick,speed)<cycle.timeLeft(elapsed,tick,speed))
              elapsed=next
            }
            assert.ok(frames<1800&&cycle.timeLeft(elapsed,tick,speed)===0)
            assert.ok(Math.abs(estimate-frames*tick)<tick*3,'ETA drift for '+n.title)
            if(tick===1/60)assert.ok(frames*tick<cycle.length/speed+.06,'Playback too slow on a fast display')
            if(n.mode!=='stack')assert.equal(seen.size,cycle.phases.length,'Skipped phase on '+n.title)
          }
        }
        if(n.key==='stock'){
          for(let j=0;j<=160;j++){
            const f=cycle.frame(j/160*cycle.length)
            if(f.lift>0)assert.equal(f.reach,1,'Fork lifted before reaching the case')
            if(f.take>0)assert.equal(f.lift,1,'Case moved before clearing the tray')
            if(f.u>.75)assert.equal(f.take,1,'Tray retracted before the case cleared it')
          }
          continue
        }
        if(n.key==='ald'){
          for(let rep=0;rep<3;rep++)for(let k of [1,3]){
            const exposure=q=>cycle.frame(3.15+(cycle.length-6.3)*(rep+(k+q)/4)/3)
            assert.equal(exposure(.15).work,exposure(.85).work,'Growth during purge')
          }
        }
        let prev=0
        const captures=new Set()
        for(let j=0;j<=6000;j++){
          const f=cycle.frame(cycle.length*(j/6000))
          assert.ok(f.work>=prev&&f.work<=1)
          prev=f.work
          if(n.key!=='air'){
            if(f.head>0||f.power>0||f.processing)assert.ok(f.load===1&&f.door===0&&f.lift===1,'Unsafe seal '+n.title)
            if(f.load>0&&f.load<1)assert.ok(f.door===1&&f.lift===1,'Carrier in gate')
            if(j===6000)assert.ok(!f.load&&!f.lift&&!f.door)
            if(n.key==='probe'&&f.k===2)captures.add(f.sweep*121+f.point)
            if(j%150===0){
              die(n,state.p,'iso',f.work)
            }
          }else assert.ok(!f.inner||f.outer===1)
          samples++
        }
        if(n.key==='probe')assert.equal(captures.size,tab?484:121)
      }
      if(n.key!=='air')for(const bound of ['lo','hi']){
        const p=Object.fromEntries(Object.entries(params).map(([k,v])=>[k,v[bound]]))
        for(const angle of ['top','side','iso'])for(const u of [0,.66,1])die(n,p,angle,u)
      }
    }
    assert.equal(quote(route.at(-1)),0)
    const m=model(state.p)
    assert.ok(m.on>m.off&&m.off>0&&m.ratio>=100)
    const at=(mode,part='',angle='iso',u=1)=>die(route.find(r=>r.mode===mode&&r.part===part),state.p,angle,u)
    const probe=route.find(r=>r.key==='probe')
    const contains=(a,b)=>Math.abs(a[1]-b[1])<a[4]/2&&Math.abs(a[3]-b[3])<a[6]/2
    function contacts(p){
      const boxes=die(probe,p,'iso',.5)
      const tips=boxes.filter(o=>o[0]===diePaint.source&&(o[5]===.58||o[5]===.53))
      const pads=boxes.filter(o=>o[0]===diePaint.metal||o[0]===diePaint.gate&&o[5]===.205)
      assert.equal(tips.length,id==='hemt'?4:3)
      for(const tip of tips)assert.ok(pads.some(pad=>contains(pad,tip)&&
        Math.abs(pad[2]+pad[5]/2-(tip[2]-tip[5]/2))<1e-6),'Floating probe on '+id)
      if(id==='hemt'){
        for(const pad of pads.filter(o=>o[0]===diePaint.metal))for(const gate of pads.filter(o=>o[0]===diePaint.gate)){
          assert.ok(Math.abs(pad[1]-gate[1])>(pad[4]+gate[4])/2||
            Math.abs(pad[3]-gate[3])>(pad[6]+gate[6])/2,'Gate overlaps ohmic pad')
        }
      }
    }
    contacts(defaults())
    if(id==='hemt')for(const width of [50,200])for(const gateWidth of [20,220])
      for(const gap of [3,12])for(const length of [.5,5])for(const gateOffset of [-2,0,2])for(const offset of [-1,1])
        contacts({...defaults(),width,gateWidth,gap,length,gateOffset,offset,coverage:100})
    if(id!=='hemt'){
      assert.ok(at('fine','接触孔').some(o=>o[0]===diePaint.latent))
      assert.ok(at('develop','接触孔').some(o=>o[0]===diePaint.resist))
      assert.ok(!at('via').some(o=>o[0]===diePaint.resist))
      assert.ok(at('liner').some(o=>o[0]===diePaint.liner))
      assert.equal(at('wire').filter(o=>o[0]===diePaint.metal&&o[2]>1).length,3)
    }
    if(id==='gaa'){
      assert.ok(at('stack').filter(o=>o[0]===diePaint.sige).length===state.p.sheets)
      assert.ok(!at('release').some(o=>o[0]===diePaint.sige))
      assert.ok(at('gate','','side').filter(o=>o[0]===diePaint.gate).length>=4*state.p.sheets)
    }else if(id==='fin'){
      assert.equal(at('gate','','side').filter(o=>o[0]===diePaint.gate).length,3*state.p.fins)
    }
    console.log(id,route.length-1,'stages',cases.distance.toFixed(2),'metres',samples,'timeline samples',dollars(paid(route.length,route)),m.on.toPrecision(6),'mA')
  }
  console.log(dieViews,'device model views, parameter limits, ALD purges, pricing sources and contact patterns OK.')
  state.family='hemt'
  for(const [patch,correct] of [[{al:0},3],[{barrier:0},3],[{temp:950},3],[{metal:2},3],[{barrier:80,al:40},3],[{depth:5},0],[{gateWidth:20},0],[{gateOffset:2},1],[{},2]]){
    const m=model({...defaults(),...patch})
    assert.equal(diagnosis(m).correct,correct)
    assert.ok(!m.err||m.points===0)
  }
  assert.equal(RF018.traces.length,360)
  const distinct=new Set()
  for(let i=0;i<360;i++){
    const p={...defaults(),corner:Math.floor(i/72),polarity:Math.floor(i/36)%2,rfLength:Math.floor(i/9)%4,rfWidth:Math.floor(i/3)%3,fingers:i%3}
    const m=model(p,'mos')
    assert.ok(m.curves.flat().every(Number.isFinite))
    assert.ok(m.vth>0&&m.on>0&&m.off>0&&m.on>m.off)
    assert.ok(Math.abs(m.on-m.curves[1][120])<.001)
    distinct.add(m.on)
  }
  assert.ok(distinct.size>=200)
  assert.ok(Math.abs(model(defaults(),'mos').on-18.75352958)<1e-5)
  console.log('360 RF018 operating cases OK,',distinct.size,'different Id values. HEMT failure diagnostics OK.')
  const locked=newWalker(routes.hemt[0])
  assert.equal(locked.go(9),false)
  assert.equal(locked.go(10),false)
  const air=newWalker(routes.hemt[1],{x:3.8,z:11,yaw:0})
  for(let i=0;i<200;i++)air.step(.022,0,1)
  assert.ok(air.actor.z>=doors[1].z+.34&&air.actor.z<doors[1].z+.5,'Walked through inner door')
  assert.ok(air.nearby(9),'Cannot start shower at the inner door')
  assert.ok(approach[9].z-doors[1].z>=2.5&&doors[0].z-approach[9].z>=1.2,'Too little clearance at shower position')
  assert.ok(newWalker(routes.hemt[1],{x:3.8,z:3,yaw:0}).actor.z>9.89,'Invalid pose stranded in lab')
  // Back up to the air-shower target, activate the process, then walk through the inner door.
  assert.ok(air.go(9))
  for(let i=0;i<180&&air.moving;i++)air.step(.022)
  assert.ok(dist(air.actor,approach[9])<.01,'Did not align with the shower banks')
  assert.ok(air.nearby(9))
  air.openness[0]=0;air.openness[1]=1
  air.setStage(routes.hemt[2])
  for(let i=0;i<50;i++)air.step(.022,0,1)
  assert.ok(air.actor.z<doors[1].z-.62&&air.mask===0)
  assert.equal(air.go(8),false)
  console.log('Manual airlock entry, interlock, one-way passage and collision checks OK.')
}
