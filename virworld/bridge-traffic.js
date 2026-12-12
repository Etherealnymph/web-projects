// Two streams share a continuous path. The turns are on land beyond the
// parapets, so nobody reverses into an oncoming pedestrian on the deck.
export function bridgeTraffic(walkers,space,center,crossing,span){
  const half=span+1.45, straight=half*2, lane=1.14;
  const halfLap=straight+Math.PI*lane, lap=halfLap*2;
  const pitch=lap/walkers.length, railClearance=1.86;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const positions=new Float64Array(walkers.length);

  // Along-track coordinates plus the outward normal also work on both bends.
  function track(distance){
    const dir=distance<halfLap?1:-1;
    const s=dir===1?distance:distance-halfLap;
    const angle=Math.max(0,s-straight)/lane;
    const nx=dir*Math.sin(angle), nz=dir*Math.cos(angle);
    return {x:center+dir*(Math.min(straight,s)-half),nx,nz};
  }
  function desired(w,s,path,visitor){
    const variation=.37*Math.sin(w.phase*5.4)+.19*Math.sin(s*.39+w.phase);
    const drift=variation*clamp((half-Math.abs(path.x-center))*.22,0,1);
    const usual=lane+drift;
    if(!visitor)return usual;
    const dx=visitor.x-path.x,dz=visitor.z-crossing;
    const lateral=dx*path.nx+dz*path.nz;
    if(lateral<-.18||lateral>2.77||Math.abs(dx)>4.5)return usual;
    // Determine which side of the visitor to use once, before a turn.
    const arcDist=Math.hypot(Math.max(0,Math.abs(visitor.x-center)-half),dz);
    const clearance=visitor.radius+w.radius+.06;
    // When a visitor moves across our path at close range, slide along the
    // side already occupied instead of trying to pass through their body.
    const alongside=Math.abs(dx*path.nz-dz*path.nx)<clearance;
    const maxWidth=Math.abs(path.x-center)>span-1.8?2.36:railClearance;
    const outside=alongside&&lateral+clearance<=maxWidth&&lateral-clearance>=.42?
      w.lateral>lateral:arcDist<lane;
    const bend=outside?Math.max(usual,arcDist+clearance):Math.min(usual,arcDist-clearance);
    const approach=Math.hypot(dx-path.nx*lane,dz-path.nz*lane);
    const blend=clamp((3.8-approach)/2.5,0,1);
    return usual+(clamp(bend,.42,maxWidth)-usual)*blend;
  }
  for(const [i,w] of walkers.entries()){
    const s=(i+.5)*pitch+.23*Math.sin(i*1.82);
    const path=track(s);
    w.progress=s;
    w.lateral=desired(w,s,path,null);
    const x=path.x+path.nx*w.lateral,z=crossing+path.nz*w.lateral;
    const y=space.locate(x,z,w.radius);
    if(y===null)throw new Error('虹桥通道被占用 '+x+', '+z);
    w.position={x,z,y,radius:w.radius,heading:Math.atan2(-path.nz,path.nx)};
    w.active=true;
    space.add(w.position);
  }
  function advance(dt,visitor){
    for(let i=0;i<walkers.length;i++)positions[i]=walkers[i].progress;
    for(let i=0;i<walkers.length;i++){
      const w=walkers[i],point=w.position;
      w.advancing=false;
      if(!dt)continue;
      // Control speed using the same snapshot for every pedestrian. Keep
      // room for a change of pace without compressing the queue at the exits.
      const gap=(positions[(i+1)%walkers.length]-positions[i]+lap)%lap;
      const pace=1.12+.22*Math.sin(w.phase*3.83)+.095*Math.sin(w.progress*.61);
      const stride=Math.min(Math.max(0,gap-.99),dt*clamp(pace+.69*(gap-pitch),.45,1.53));
      const path=track(w.progress);
      const target=desired(w,w.progress,path,visitor);
      const side=clamp(target-w.lateral,-dt*1.18,dt*1.18);
      // If someone steps into the lane, permit a purely lateral step.
      for(const factor of [1,.48,0,-.38,-1]){
        if(factor<0&&(!visitor||Math.hypot(point.x-visitor.x,point.z-visitor.z)>1.25))break;
        const s=(w.progress+lap+(factor<0?dt:stride)*factor)%lap;
        const next=track(s),lateral=w.lateral+(factor<0?0:side);
        const x=next.x+next.nx*lateral,z=crossing+next.nz*lateral;
        const dx=x-point.x,dz=z-point.z;
        const y=space.locate(x,z,w.radius,point);
        if(y===null||Math.abs(y-point.y)>.18)continue;
        const length=Math.hypot(dx,dz);
        if(length<1e-6)break;
        space.move(point,x,y,z);
        point.heading=Math.atan2(-dx,-dz);
        w.progress=s;w.lateral=lateral;w.walked+=length;w.advancing=true;
        break;
      }
    }
  }
  // Leave a buffer beyond both semicircles for through traffic on the banks.
  function reserved(x,z,radius){
    return Math.abs(z-crossing)<2.36+radius+.42 &&
      Math.abs(x-center)<half+2.36+radius+.42;
  }
  return {advance,reserved};
}
