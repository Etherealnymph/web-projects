/* Indexed surfaces for the character, equipment, vehicles and interiors.
 * A part is baked once per moving joint. Dimensions are in metres. */
(function(){
  'use strict';
  const MW=window.MW,T=THREE;
  const steel=new T.MeshPhongMaterial({vertexColors:true,shininess:58,specular:0x485c69});
  const cloth=new T.MeshPhongMaterial({vertexColors:true,shininess:14,specular:0x161617});
  const enamel=new T.MeshPhongMaterial({vertexColors:true,shininess:95,specular:0x788e9c});
  const neon=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const shapes=new Map();
  const cache=(key,fn)=>{
    if(!shapes.has(key))shapes.set(key,fn());
    return shapes.get(key);
  };
  function rounded(w,h,d,r,steps=2){
    const half=[w/2,h/2,d/2],p=[],n=[],idx=[];
    r=Math.max(.00001,Math.min(r,...half.map(a=>a*.98)));
    const side=2*steps+2;
    const sample=(a,i)=>i<=steps?-a+r*i/steps:a-r*(side-1-i)/steps;
    for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
      const u=(axis+1)%3,v=(axis+2)%3;
      for(let j=0;j<side;j++)for(let i=0;i<side;i++){
        const a=[],k=p.length/3;
        a[axis]=half[axis]*sign;a[u]=sample(half[u],i);a[v]=sample(half[v],j);
        const b=a.map((x,t)=>Math.max(-half[t]+r,Math.min(half[t]-r,x)));
        const len=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
        for(let t=0;t<3;t++){const q=(a[t]-b[t])/len;n.push(q);p.push(b[t]+r*q);}
        if(i&&j){
          const A=k-side-1,B=k-side,C=k-1;
          if(sign>0)idx.push(A,B,C,B,k,C);else idx.push(A,C,B,C,k,B);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    g.setIndex(idx);
    return g;
  }
  class Sculpt extends MW.Batch{
    round(c,x,y,z,w,h,d,r,q,steps=2){
      if(!(w>0&&h>0&&d>0))return;
      const g=cache([w,h,d,r,steps].join('/'),()=>rounded(w,h,d,r,steps));
      this.add(g,c,x,y,z,1,1,1,q);
    }
    hoop(c,x,y,z,r,tube,axis='z',arc=Math.PI*2,n=28){
      const g=cache('ring/'+[r,tube,arc,n].join('/'),()=>new T.TorusGeometry(r,tube,7,n,arc));
      const q=axis==='z'?null:axis==='x'?Sculpt.rot(0,Math.PI/2,0):Sculpt.rot(Math.PI/2,0,0);
      this.add(g,c,x,y,z,1,1,1,q);
    }
    // Cross sections [station, centre X, centre Y (or Z), half width, half height].
    loft(c,sections,axis='z',segments=24,power=1){
      const p=[],idx=[],curve=v=>Math.sign(v)*Math.pow(Math.abs(v),power);
      for(const [at,x,h,a,b] of sections){
        const start=p.length/3;
        for(let i=0;i<segments;i++){
          const t=i*2*Math.PI/segments,u=x+a*curve(Math.cos(t)),v=h+b*curve(Math.sin(t));
          if(axis==='z')p.push(u,v,at);else p.push(u,at,v);
          if(!start)continue;
          const k=start+i,j=start+(i+1)%segments;
          idx.push(k-segments,j-segments,k,j-segments,j,k);
        }
      }
      const end=p.length/3-segments;
      for(let i=1;i<segments-1;i++)idx.push(0,i+1,i,end,end+i,end+i+1);
      if(axis==='y')idx.reverse();
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();
      this.add(g,c,0,0,0);
    }
    mesh(parent,mat=cloth,name=''){
      const m=this.build(mat);
      m.name=name;m.receiveShadow=true;
      m.geometry.userData.mwOwned=true;
      if(parent)parent.add(m);
      return m;
    }
    static rot(x=0,y=0,z=0){return new T.Quaternion().setFromEuler(new T.Euler(x,y,z));}
  }
  Object.assign(Sculpt,{steel,cloth,enamel,neon,rounded});
  MW.Sculpt=Sculpt;
})();
