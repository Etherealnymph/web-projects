/* Bake groups of static primitives to one indexed vertex-colour mesh. */
(function () {
  'use strict';
  const MW=window.MW, T=THREE;
  const shapes=new Map(), up=new T.Vector3(0,1,0);
  const get=(id,create)=>{
    if (!shapes.has(id)) shapes.set(id,create());
    return shapes.get(id);
  };
  class Batch {
    constructor(){
      this.p=[]; this.n=[]; this.c=[]; this.idx=[];
      this.pos=new T.Vector3(); this.rot=new T.Quaternion(); this.scale=new T.Vector3();
      this.mat=new T.Matrix4(); this.nmat=new T.Matrix3();
      this.v=new T.Vector3(); this.color=new T.Color();
    }
    add(g,c,x,y,z,w=1,h=1,d=1,q){
      this.mat.compose(this.pos.set(x,y,z),q||this.rot.identity(),this.scale.set(w,h,d));
      this.nmat.getNormalMatrix(this.mat);
      const offset=this.p.length/3, a=g.attributes, col=this.color.setHex(c), v=this.v;
      for(let k=0;k<a.position.count;k++){
        v.fromBufferAttribute(a.position,k).applyMatrix4(this.mat);
        this.p.push(v.x,v.y,v.z);
        v.fromBufferAttribute(a.normal,k).applyNormalMatrix(this.nmat);
        this.n.push(v.x,v.y,v.z);
        this.c.push(col.r,col.g,col.b);
        if(!g.index)this.idx.push(k+offset);
      }
      if(g.index)for(const k of g.index.array)this.idx.push(k+offset);
    }
    box(c,x,y,z,w,h,d,q){ this.add(get('box',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,q); }
    oval(c,x,y,z,w,h,d,n=12,q){
      this.add(get('s'+n,()=>new T.SphereGeometry(1,n,Math.max(4,n/2))),c,x,y,z,w,h,d,q);
    }
    pillar(c,x,y,z,r,h,ratio=1,n=12){
      const g=get('p'+ratio+'/'+n,()=>new T.CylinderGeometry(ratio,1,1,n));
      this.add(g,c,x,y+h*.5,z,r,h,r);
    }
    line(c,a,b,r,n=8) {
      const v=this.v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]), h=v.length();
      if(!h)return;
      const q=this.rot.setFromUnitVectors(up,v.normalize());
      this.add(get('l'+n,()=>new T.CylinderGeometry(1,1,1,n)),c,
        (a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,h,r,q);
    }
    build(material){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
      g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));
      g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
      g.setIndex(this.idx);
      g.computeBoundingSphere();
      const mesh=new T.Mesh(g,material||new T.MeshLambertMaterial({vertexColors:true}));
      mesh.matrixAutoUpdate=false;
      return mesh;
    }
  }
  MW.Batch=Batch;
})();
