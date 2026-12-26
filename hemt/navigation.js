// All courses run up the left bank, cross once and return along the right.
const limits=[-4.57,10.57,0,15.62]
const fixedObstacles=[
  [-5,-.54,.48,3.52],[-.54,1.14,1.56,2.44],
  [-2.16,2.37,6.7,8.97],[-5,-1.68,6.7,9.62],[-2.32,-1.6,7,11.57],
  [-5,3.12,6.6,7.41],[4.48,7.37,6.6,7.41],[8.73,11,6.6,7.41],
  [2.2,3.12,shower.inner-.35,9.97],[4.48,5.41,shower.inner-.35,9.97],
  [6.53,7.37,6.65,9.97],[8.73,9.56,6.65,9.97]
]
const obstacles=[],approach=[]
let line
function configureLine(family){
  if(line?.family===family)return
  const steps=routes[family].filter(n=>isMachine(n.station))
  const rows=Math.floor(steps.length/2)
  const far=2-linePitch*rows
  line={family,steps,rows,far,back:far-3.7}
  limits[2]=line.back+.45
  stations.length=13
  for(const [rank,n] of steps.entries()){
    const left=rank<rows,row=left?rank+1:2*rows-rank
    stations[n.station]=[left?-2.45:9.3,2-linePitch*row,left?1:-1]
  }
  // The service void behind a bank is inaccessible. Allow for the extended
  // load shelves and the operator's body, even when the glass doors are open.
  obstacles.splice(0,obstacles.length,...fixedObstacles,
    [-5,.59,line.back,2-linePitch+2.34],
    [6.26,11,line.back,stations[steps.at(-1).station][1]+2.34])
  approach.length=stations.length
  stations.forEach(([x,z,d],i)=>{
    const forward=isMachine(i)?3.65:[2.94,shower.stand-shower.inner,3.2,1.74,3.14][i-8]
    approach[i]={x:x+Math.sin(d*Math.PI/2)*forward,z:z+Math.cos(d*Math.PI/2)*forward,yaw:d*Math.PI/2}
  })
  graphs.clear()
}
const doors=[
  {x:shower.x,z:shower.outer,label:'风淋外门'},{x:shower.x,z:shower.inner,label:'风淋内门'},
  {x:8.05,z:7,label:'出口内门'},{x:8.05,z:9.55,label:'出口外门'}
]
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const containsXZ=(x,z,[l,r,b,t])=>x>=l&&x<=r&&z>=b&&z<=t
const inside=(x,z,boxes)=>containsXZ(x,z,limits)&&!boxes.some(box=>containsXZ(x,z,box))
function clearLine(a,b,boxes){
  // Segment / axis-aligned box slab intersection. Even brief corner hits block a shortcut.
  const dx=b.x-a.x,dz=b.z-a.z
  for(const [l,r,t,u] of boxes){
    if((a.x<l&&b.x<l)||(a.x>r&&b.x>r)||(a.z<t&&b.z<t)||(a.z>u&&b.z>u))continue
    let start=0,end=1
    if(dx){start=Math.max(start,((dx>0?l:r)-a.x)/dx);end=Math.min(end,((dx>0?r:l)-a.x)/dx)}
    if(dz){start=Math.max(start,((dz>0?t:u)-a.z)/dz);end=Math.min(end,((dz>0?u:t)-a.z)/dz)}
    if(start<=end)return false
  }
  return true
}
function gateBox(i){
  const {x,z}=doors[i]
  return [x-1,x+1,z-.34,z+.34]
}
const doorBoxes=doors.map((_,i)=>gateBox(i))
const closedBoxes=mask=>obstacles.concat(doorBoxes.filter((_,i)=>!(mask&(1<<i))))
const graphs=new Map()
configureLine('hemt')
function graphFor(mask){
  if(graphs.has(mask))return graphs.get(mask)
  const boxes=closedBoxes(mask),nodes=[]
  for(const [l,r,t,b] of boxes)for(const x of [l-.11,r+.11])for(const z of [t-.11,b+.11]){
    if(inside(x,z,boxes))nodes.push({x,z})
  }
  for(const {x,z} of doors)for(const k of [-.66,.66]){
    if(inside(x,z+k,boxes))nodes.push({x,z:z+k})
  }
  const links=nodes.map((a,i)=>nodes.flatMap((b,j)=>j!==i&&clearLine(a,b,boxes)?[[j,dist(a,b)]]:[]))
  const graph={boxes,nodes,links}
  graphs.set(mask,graph)
  return graph
}
function shortestPath(start,end,mask){
  const {boxes,nodes,links}=graphFor(mask)
  if(!inside(end.x,end.z,boxes)||!inside(start.x,start.z,boxes))return []
  if(clearLine(start,end,boxes))return [end]
  const cost=nodes.map(a=>clearLine(start,a,boxes)?dist(start,a):Infinity)
  const prev=nodes.map(()=>-1),seen=new Set()
  let best=Infinity,last=-1
  for(;;){
    let i=-1,min=best
    for(let j=0;j<nodes.length;j++)if(cost[j]<min&&!seen.has(j)){min=cost[j];i=j}
    if(i===-1)break
    seen.add(i)
    const total=min+dist(nodes[i],end)
    if(total<best&&clearLine(nodes[i],end,boxes)){best=total;last=i}
    for(const [j,delta] of links[i])if(min+delta<cost[j]){cost[j]=min+delta;prev[j]=i}
  }
  if(last<0)return []
  const path=[end]
  for(let i=last;i>=0;i=prev[i])path.unshift(nodes[i])
  return path
}
// Follow the centre of each authorised doorway before turning into the next
// aisle. Graph corners alone give the shortest path but can graze a door jamb.
function findPath(start,end,mask){
  if(!mask)return shortestPath(start,end,mask)
  const direction=Math.sign(end.z-start.z)
  const gates=doors.filter((d,i)=>(mask&(1<<i))&&
    (d.z-start.z)*direction>0&&(end.z-d.z)*direction>0)
  if(!gates.length)return shortestPath(start,end,mask)
  gates.sort((a,b)=>(a.z-b.z)*direction)
  const waypoints=[]
  for(const d of gates){
    for(const side of [-1,1]){
      const gap=Math.abs(d.z-(side<0?start:end).z)
      if(gap>.36)waypoints.push({x:d.x,z:d.z+side*direction*Math.min(.84,gap)})
    }
  }
  const path=[]
  let from=start
  for(const target of [...waypoints,end]){
    if(target!==end&&dist(from,target)<.01)continue
    const leg=shortestPath(from,target,mask)
    if(!leg.length)return shortestPath(start,end,mask)
    path.push(...leg);from=target
  }
  return path
}
const wrapAngle=v=>Math.atan2(Math.sin(v),Math.cos(v))
const bearing=(from,to)=>Math.atan2(from.x-to.x,from.z-to.z)
function doorAccess(stage,position){
  if(stage==='air')return 1
  if(stage==='stock'&&position.z>shower.inner-.62&&Math.abs(position.x-shower.x)<1.5)return 2
  if(stage==='change'&&position.z<10.08)return 12
  return 0
}
function newWalker(n,snapshot){
  configureLine(n.family)
  const fallback=n.key==='suit'?{x:1.04,z:11.66,yaw:.24}:n.key==='air'?approach[8]:
    n.key==='stock'?approach[9]:n.key==='change'?approach[11]:approach[n.station]
  // A stale pose from a previous floor plan must not start on the wrong side of an interlock.
  const sameZone=z=>n.key==='air'?z>shower.inner+.34:n.key==='stock'?z<shower.outer-.34:n.key==='change'?true:
    ['suit','pc','done'].includes(n.key)?z>9.89:z<6.66
  // A point can be outside the collision boxes yet isolated in the wrong vestibule
  // or behind an entire row of machines. Test the route once when loading a saved pose.
  const valid=snapshot&&[snapshot.x,snapshot.z,snapshot.yaw].every(Number.isFinite)
    &&sameZone(snapshot.z)&&findPath(snapshot,approach[n.station],doorAccess(n.key,snapshot)).length>0
  const actor={...(valid?snapshot:fallback),pitch:valid&&Number.isFinite(snapshot.pitch)?Math.max(-1.07,Math.min(.93,snapshot.pitch)):-.085}
  if(!Number.isFinite(actor.heading))delete actor.heading
  let mask=doorAccess(n.key,actor)
  const openness=doors.map((d,i)=>mask&(1<<i)&&Math.abs(actor.z-d.z)<.42?1:0)
  let path=[],destination=null,goal=null,guide=[],guideAt=null,remaining=0,travel=0,bob=0
  let stage=n.key
  function setStage(next){
    stage=next.key
    mask=doorAccess(stage,actor)
    guideAt=null
  }
  function cancel(){path=[];destination=null;goal=null}
  function walk(target,id=null){
    const points=findPath(actor,target,mask)
    if(!points.length)return false
    path=points;destination=id;goal=target
    return true
  }
  function go(i,target=approach[i]){return walk(target,i)}
  function nearby(i,a=approach[i]){
    // Holding W until the inner door stops the body still leaves it fully on the grate.
    if(i===9)return Math.abs(actor.x-a.x)<.68&&actor.z>shower.inner+.34&&actor.z<8.86
    if(i===11)return Math.abs(actor.x-a.x)<.95&&Math.abs(actor.z-a.z)<1.06
    return dist(actor,a)<(isMachine(i)?1.96:1.64)&&clearLine(actor,a,closedBoxes(mask))
  }
  function updateDoors(dt){
    let changed=false
    if((mask===2&&actor.z<shower.inner-.62)||(mask===12&&actor.z>10.08)){
      mask=0;guideAt=null
    }
    // Exit vestibule interlock. Let the first door seal before opening the second.
    for(let i=0;i<4;i++){
      const d=doors[i]
      const sensor=Math.abs(actor.x-d.x)<1.5&&Math.abs(actor.z-d.z)<(i===1?shower.stand-shower.inner+.6:2)
      const interlocked=openness[i^1]===0
      const want=(mask&(1<<i))&&sensor&&interlocked&&(i!==2||actor.z<8.15)&&(i!==3||actor.z>=8.15)
      const value=want?Math.min(1,openness[i]+dt*2.1):Math.max(0,openness[i]-dt*2.1)
      if(value!==openness[i]){openness[i]=value;changed=true}
    }
    return changed
  }
  function canMove(x,z){
    return inside(x,z,obstacles)&&doorBoxes.every((box,i)=>!containsXZ(x,z,box)||
      ((mask&(1<<i))&&openness[i]>=.96))
  }
  function guideTo(i,target=approach[i]){
    if(!guideAt||guideAt.target!==target||dist(actor,guideAt)>.27){
      guide=findPath(actor,target,mask);guideAt={x:actor.x,z:actor.z,target}
      remaining=guide.slice(1).reduce((s,p,j)=>s+dist(guide[j],p),0)
    }
    const next=guide[0]||target
    return {path:guide,angle:wrapAngle(actor.yaw-bearing(actor,next)),distance:remaining+dist(actor,next)}
  }
  function step(dt,lateral=0,forward=0,speed=3.4){
    let changed=updateDoors(dt)
    const start={x:actor.x,z:actor.z},next=path[0]
    if(lateral||forward)cancel()
    if(path.length){
      const to=dist(actor,next)
      const turn=to<.015?0:wrapAngle(bearing(actor,next)-actor.yaw)
      actor.yaw+=turn*Math.min(1,dt*8)
      actor.pitch+=(-.085-actor.pitch)*Math.min(1,dt*5)
      const fraction=to?Math.min(1,dt*speed/to):0
      const x=actor.x+(next.x-actor.x)*fraction,z=actor.z+(next.z-actor.z)*fraction
      if(canMove(x,z)){actor.x=x;actor.z=z}
      if(dist(actor,next)<.001)path.shift()
      changed=true
    }else if(goal){
      const turn=Number.isFinite(goal.yaw)?wrapAngle(goal.yaw-actor.yaw):0
      actor.yaw+=turn*Math.min(1,dt*9)
      if(Number.isFinite(goal.yaw))actor.heading=actor.yaw
      if(Math.abs(turn)<.02)cancel()
      changed=true
    }else if(lateral||forward){
      const v=speed*dt/Math.max(1,Math.hypot(lateral,forward))
      const x=actor.x+(lateral*Math.cos(actor.yaw)-forward*Math.sin(actor.yaw))*v
      const z=actor.z-(forward*Math.cos(actor.yaw)+lateral*Math.sin(actor.yaw))*v
      if(canMove(x,actor.z))actor.x=x
      if(canMove(actor.x,z))actor.z=z
    }
    const d=dist(actor,start)
    travel+=d
    if(d>.0001)actor.heading=bearing(start,actor)
    const was=bob
    bob=d>.0001?Math.min(1,bob+dt*10):Math.max(0,bob-dt*7)
    return changed||d>0||was!==bob
  }
  function moveFrame(dt,lateral,forward,watchSpeed){
    // A collision-safe path can still appear to skip an entire doorway at 4x.
    // Show at least five intervals of a door stroke and two poses in its threshold.
    const gated=mask||openness.some(Boolean)
    const seconds=watchSpeed?Math.min(dt*watchSpeed,gated?.09:.25):dt
    let changed=false
    // Collision checks use the same short substeps in both renderers.
    for(let t=seconds;t>0;t-=.024){
      if(step(Math.min(t,.024),lateral,forward,watchSpeed?3.6:3.4))changed=true
    }
    return changed
  }
  return {actor,openness,canMove,go,walk,nearby,step,moveFrame,guideTo,cancel,setStage,
    get moving(){return !!goal},get destination(){return destination},get distance(){return travel},
    get motion(){return bob},get mask(){return mask},get path(){return path}}
}
