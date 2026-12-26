'use strict';
Object.assign(SB,(()=>{
  const infrastructure={river:['河道',3],bridge:['木桥',3],road:['石路',3]};
  const tile=(x,z)=>x+','+z;
  function waterworks(buildings,add){
    const cells=new Map(),bridges=new Map();
    const grid=v=>Math.round(v/6)*6;
    function water(x,z){return cells.get(tile(x,z))==='river';}
    function rebuild(){
      cells.clear();bridges.clear();
      for(const {type,x,z,angle} of buildings){
        if(type==='bridge')bridges.set(tile(x,z),angle);
        else if(infrastructure[type])cells.set(tile(x,z),type);
      }
      for(const {type,x,z} of buildings){
        if(type==='river'){
          add('block',0x259bb2,x,.02,z,6,.04,6);
          for(let i=0;i<17;i++)add('block',0x77dace,x+Math.sin(i*6.96+z)*2.24,.045,z+Math.cos(i*2.8+x)*2.66,.25+i%5*.19,.008,.035);
          for(const sign of [-1,1])for(const vertical of [true,false]){
            const a=vertical?sign:0,b=vertical?0:sign;
            if(water(x+a*6,z+b*6))continue;
            for(let i=-5;i<=5;i++){
              const h=.135+.031*Math.sin(i*3.83);
              add('block',i%2?0xb6ae9b:0x998d86,x+a*2.89+(vertical?0:i*.54),h*.5,z+b*2.89+(vertical?i*.54:0),vertical?.215:.525,h,vertical?.525:.215);
            }
          }
        }
        if(type==='road'){
          for(let i=0;i<6;i++)for(let j=0;j<6;j++)add('block',(i+j)%3?0xc3b7a0:0xbca88d,x+i-2.5,.027,z+j-2.5,.98,.054,.98);
        }
        if(type==='bridge'){
          const east=bridges.get(tile(x,z))!==0;
          const plank=(c,u,y,v,w,h,d)=>add('block',c,x+(east?v:u),y,z+(east?u:v),east?d:w,h,east?w:d);
          for(let i=-7;i<=7;i++)plank(i%2?0x9d5738:0xc2794d,0,.126,i*.4,2.54,.144,.392);
          for(const s of [-1,1]){
            plank(0x9d4231,s*1.2,1.18,0,.1,.1,6);
            for(let i=-2;i<=2;i++)plank(0x773b36,s*1.2,.65,i*1.45,.118,1.2,.118);
          }
        }
      }
    }
    function blocks(x,z,r){
      const X=grid(x),Z=grid(z);
      for(let dx=-6;dx<=6;dx+=6)for(let dz=-6;dz<=6;dz+=6){
        const a=X+dx,b=Z+dz,key=tile(a,b);
        if(Math.max(Math.abs(x-a),Math.abs(z-b))>=3+r||!cells.has(key))continue;
        if(r>.4)return true;
        if(!water(a,b))continue;
        if(!bridges.has(key)||Math.abs(bridges.get(key)?z-b:x-a)>1.12-r)return true;
      }
      return false;
    }
    function preview(kind,feet,yaw,ahead,obstacles){
      const x=grid(feet.x-6*Math.sin(yaw)),z=grid(feet.z-6*Math.cos(yaw));
      ahead.set(x,0,z);
      if(kind==='bridge'){
        // Snap to the nearest visible piece of water even on an oblique approach.
        let best=11;
        for(const o of buildings){
          if(o.type!=='river'||bridges.has(tile(o.x,o.z)))continue;
          const dx=o.x-feet.x,dz=o.z-feet.z,d=Math.hypot(dx,dz);
          const dot=-(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d;
          if(dot>.78&&d+4*(1-dot)<best){best=d+4*(1-dot);ahead.set(o.x,0,o.z);}
        }
        return best<11;
      }
      if(cells.has(tile(x,z))||Math.max(Math.abs(x),Math.abs(z))>96)return false;
      if(Math.max(Math.abs(feet.x-x),Math.abs(feet.z-z))<3.35)return false;
      return !obstacles.some(o=>Math.hypot(Math.max(Math.abs(o.x-x)-3,0),Math.max(Math.abs(o.z-z)-3,0))<o.r);
    }
    function angle(x,z,yaw){
      if(water(x,z-6)||water(x,z+6))return Math.PI/2;
      if(water(x-6,z)||water(x+6,z))return 0;
      return Math.abs(Math.sin(yaw))>.707?Math.PI/2:0;
    }
    function height(x,z){
      const key=tile(grid(x),grid(z));
      return bridges.has(key)?.198:cells.get(key)==='road'?.054:0;
    }
    return {rebuild,blocks,preview,angle,height};
  }
  return {waterworks,infrastructure};
})());
