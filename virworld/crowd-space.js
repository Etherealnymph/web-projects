const cellSize=2;
const obstacleSize=8;
const cellKey=(x,z)=>x*8192+z;

export function createPedestrianSpace({ground,solids,limits}) {
  const occupants=new Map(),obstacles=new Map();
  const keyFor=(x,z)=>cellKey(Math.floor(x/cellSize),Math.floor(z/cellSize));

  for(const solid of solids){
    const left=Math.floor((solid.x-solid.w*.5-1)/obstacleSize);
    const right=Math.floor((solid.x+solid.w*.5+1)/obstacleSize);
    const north=Math.floor((solid.z-solid.d*.5-1)/obstacleSize);
    const south=Math.floor((solid.z+solid.d*.5+1)/obstacleSize);
    for(let x=left;x<=right;x++) for(let z=north;z<=south;z++){
      const key=cellKey(x,z);
      if(!obstacles.has(key)) obstacles.set(key,[]);
      obstacles.get(key).push(solid);
    }
  }
  function floorFor(x,z,radius){
    if(Math.abs(x)>limits.x-radius||Math.abs(z)>limits.z-radius) return null;
    const y=ground(x,z);
    if(y===null) return null;
    const key=cellKey(Math.floor(x/obstacleSize),Math.floor(z/obstacleSize));
    if(obstacles.get(key)?.some(solid=>y<solid.h&&
      Math.abs(solid.x-x)<solid.w*.5+radius&&Math.abs(solid.z-z)<solid.d*.5+radius)) return null;
    return y;
  }
  function blocked(x,y,z,radius,except){
    const cx=Math.floor(x/cellSize),cz=Math.floor(z/cellSize);
    for(let dx=-1;dx<=1;dx++) for(let dz=-1;dz<=1;dz++){
      const cell=occupants.get(cellKey(cx+dx,cz+dz));
      if(!cell) continue;
      for(const person of cell){
        if(person===except||Math.abs(y-person.y)>1.60) continue;
        const gap=radius+person.radius;
        if((person.x-x)**2+(person.z-z)**2<gap*gap) return true;
      }
    }
    return false;
  }
  function add(person){
    const key=keyFor(person.x,person.z);
    if(!occupants.has(key)) occupants.set(key,new Set());
    occupants.get(key).add(person);
  }
  function remove(person){
    const key=keyFor(person.x,person.z);
    const cell=occupants.get(key);
    cell?.delete(person);
    if(cell?.size===0) occupants.delete(key);
  }
  function locate(x,z,radius,except){
    const y=floorFor(x,z,radius);
    return y!==null&&!blocked(x,y,z,radius,except)?y:null;
  }
  function move(person,x,y,z){
    if(keyFor(x,z)===keyFor(person.x,person.z)){
      person.x=x;person.y=y;person.z=z;return;
    }
    remove(person);
    person.x=x;person.y=y;person.z=z;
    add(person);
  }
  return {add,remove,locate,move,blocked,floorFor};
}
