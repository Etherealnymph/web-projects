// Explore the whole walkable floor, including narrow gate thresholds and saved poses.
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const box=vm.createContext({assert,console})
for(const f of ['processes.js','navigation.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),box)
vm.runInContext('('+explore.toString()+')()',box)
function explore(){
  const routesByStation=new Map()
  for(const n of routes.hemt)if(!routesByStation.has(n.station))routesByStation.set(n.station,n)
  const stops=[...routesByStation.values(),routes.hemt.find(n=>n.key==='change')]
  let starts=0,walks=0,bad=0
  const errors=[],groups={}
  function tryStart(x,z,n){
    const p={x,z,yaw:0}
    const w=newWalker(n,p)
    if(dist(p,w.actor)>.0001)return
    starts++
    const fault=message=>{
      const key=n.key+' '+message
      const group=groups[key]??={count:0,x0:x,x1:x,z0:z,z1:z}
      group.count++;group.x0=Math.min(x,group.x0);group.x1=Math.max(x,group.x1)
      group.z0=Math.min(z,group.z0);group.z1=Math.max(z,group.z1)
      bad++
      if(group.count===1)errors.push([message,n.key,x,z,w.actor.x,w.actor.z,w.mask,w.path.length])
    }
    if(!w.go(n.station))return fault('No route')
    for(let i=0;i<1150&&w.moving;i++){
      const {x,z}=w.actor
      w.step(.024,0,0,3.6)
      assert.ok(Math.hypot(x-w.actor.x,z-w.actor.z)<=.024*3.6+.00001)
      assert.ok(!w.openness[0]||!w.openness[1])
      assert.ok(!w.openness[2]||!w.openness[3])
    }
    if(w.moving||!w.nearby(n.station))return fault('Stalled')
    walks++
  }
  for(const n of stops){
    for(let x=-4.5;x<10.58;x+=1.10)for(let z=-14.45;z<=15.62;z+=1.06)
      tryStart(+x.toFixed(3),+z.toFixed(3),n)
    if(['air','stock','change'].includes(n.key)){
      for(const chamber of [3.8,8.05])for(const dx of [-.66,-.05,0,.66])
        for(const z of [5.01,5.03,5.29,5.32,5.65,5.98,6.01,6.36,6.64,6.71,7,7.31,7.36,7.8,8.13,8.16,8.6,9.19,9.23,9.55,9.86,9.91,10.08])
          tryStart(chamber+dx,z,n)
    }
  }
  console.log('Accepted starts',starts,'finished',walks,'unreachable',bad,groups,errors)
  assert.equal(bad,0)
  // The floor grid above has 2226 reachable starts. Rejecting all poses is a failure.
  assert.ok(walks>=2226)
  for(const [key,x,z] of [['air',8.05,8.13],['change',3.8,8.13],['stock',-3.7,-8],['probe',-2.3,-12]]){
    const n=routes.hemt.find(s=>s.key===key)
    const w=newWalker(n,{x,z,yaw:0})
    assert.ok(dist(w.actor,{x,z})>.1 && w.go(n.station))
  }
  console.log('PASS saved poses, arrival from valid points, stale positions in the other chamber and behind equipment')
}
