'use strict';
Object.assign(SB,(()=>{
  const {T,V,TAU}=SB,{sin,cos,PI,sqrt}=Math;
  // A sculpt is one indexed mesh, including markings and small ornaments.
  // All paths are in model coordinates. The fourth coordinate is the local radius.
  const fabric=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      attribute vec3 dye;varying vec3 albedo,N,toEye;
      void main(){
        vec4 m=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*m;
        N=normalMatrix*normal;toEye=-m.xyz;albedo=dye;
      }`,
    fragmentShader:`
      varying vec3 albedo,N,toEye;
      void main(){
        vec3 v=normalize(toEye),n=normalize(N);
        if(dot(v,n)<0.)n=-n;
        vec3 light=normalize(vec3(-.46,.79,.51));
        float l=dot(n,light);
        float edge=pow(1.-clamp(dot(n,v),0.,1.),2.6);
        vec3 color=albedo*mix(vec3(.54,.54,.73),vec3(1.09,1.045,1.015),smoothstep(-.73,.81,l));
        color+=pow(max(0.,dot(n,normalize(light+v))),33.)*(.043+.112*albedo);
        color+=edge*(vec3(.195,.29,.355)+vec3(.21,.085,.04)*l)*(.39+.61*smoothstep(.08,.6,length(albedo)));
        color+=vec3(.1,.095,.17)*max(0.,n.x)*max(.1,-l);
        gl_FragColor=vec4(mix(color,vec3(.22,.27,.52),.5*smoothstep(43.,99.,length(toEye))),1.);
      }`
  });
  const palette=new Map();
  function tint(c){
    if(!palette.has(c))palette.set(c,new T.Color(c).convertLinearToSRGB());
    return palette.get(c);
  }
  const vec=p=>new V(p[0],p[1],p[2]);
  function group(parent,p=[0,0,0]){
    const g=new T.Group();g.position.set(...p);if(parent)parent.add(g);return g;
  }
  class Sculpt{
    constructor(){this.xyz=[];this.colors=[];this.faces=[];}
    // Closed cross-sections share seam vertices for continuous normals.
    patch(c,end,n,m,fn){
      const a=tint(c),b=tint(end??c);
      for(let i=0;i<=n;i++){
        const t=i/n;
        for(let j=0;j<m;j++){
          const q=fn(t,j/m*TAU,i,j);
          const k=this.xyz.length/3;
          this.xyz.push(q.x,q.y,q.z);
          this.colors.push(a.r+(b.r-a.r)*t,a.g+(b.g-a.g)*t,a.b+(b.b-a.b)*t);
          if(i){
            const h=j===m-1?k-m+1:k+1;
            this.faces.push(k-m,k,h,k-m,h,h-m);
          }
        }
      }
      return this;
    }
    oval(c,p,r,rot=null,d=12,end){
      const q=new V(),v=vec(p),e=rot?new T.Euler(...rot):null;
      return this.patch(c,end,Math.max(5,Math.round(d*.72)),d,(t,a)=>{
        const b=(t-.5)*PI,s=Math.max(.0002,cos(b));
        q.set(s*r[0]*cos(a),r[1]*sin(b),s*r[2]*sin(a));
        if(e)q.applyEuler(e);
        return q.add(v);
      });
    }
    dot(c,p,r,d=9){return this.oval(c,p,[r,r,r],null,d);}
    // Parallel-transported rings keep tapered horns, tails and ribbons smooth.
    line(c,points,n=points.length*3,m=8,end,flat=1,widthAxis=null){
      const path=new T.CatmullRomCurve3(points.map(vec),false,'catmullrom',.47);
      const down=new V(0,1,0),side=new V(0,0,1),bin=new V(),axis=new V(),q=new V();
      let r,center,dir;
      const last=points.length-1;
      return this.patch(c,end,n,m,(t,a,i,j)=>{
        if(!j){
          center=path.getPoint(t);dir=path.getTangent(t);
          if(i===0||widthAxis)axis.copy(widthAxis?vec(widthAxis):Math.abs(dir.y)>.9?side:down);
          axis.addScaledVector(dir,-axis.dot(dir));
          if(axis.lengthSq()<.00001)axis.crossVectors(dir,Math.abs(dir.y)>.9?side:down);
          axis.normalize();bin.crossVectors(dir,axis).normalize();
          const k=Math.min(Math.floor(t*last),last-1),v=t*last-k;
          r=Math.max(.0003,points[k][3]*(1-v)+points[k+1][3]*v);
        }
        return q.copy(center).addScaledVector(axis,r*cos(a)).addScaledVector(bin,r*flat*sin(a));
      });
    }
    plume(c,end,pts,width=[0,1,0],flat=.22,n=12){
      return this.line(c,pts,n,7,end,flat,width);
    }
    hoop(c,center,x,y,r,tilt=0,count=32){
      const p=[];
      for(let i=0;i<=count;i++){
        const t=i/count*TAU;
        p.push([center[0]+x*cos(t),center[1]+y*sin(t)*cos(tilt),center[2]+y*sin(t)*sin(tilt),r]);
      }
      return this.line(c,p,count,6);
    }
    mesh(parent){
      if(!this.xyz.length)return;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
      g.setAttribute('dye',new T.Float32BufferAttribute(this.colors,3));
      g.setIndex(this.faces);g.computeVertexNormals();g.computeBoundingSphere();
      const mesh=new T.Mesh(g,fabric);
      if(parent)parent.add(mesh);
      return mesh;
    }
  }
  function eye(b,x,y,z,r,side=1,iris=0x145058){
    b.oval(0x19132d,[x,y,z],[r*.97,r,r*.55],null,12);
    b.oval(iris,[x+.05*r,y,z+side*.23*r],[r*.79,r*.88,r*.43],null,12);
    b.oval(0x101327,[x+.15*r,y+.1*r,z+side*.47*r],[r*.54,r*.7,r*.36]);
    b.dot(0xfffbd6,[x+.36*r,y+.39*r,z+side*.76*r],.247*r);
    b.dot(0xbdecff,[x-.19*r,y-.36*r,z+side*.77*r],.12*r);
  }
  function trail(c,g,pts,steps=38,alpha=.72){
    const path=new T.CatmullRomCurve3(pts.map(vec));
    const mesh=new T.Mesh(new T.TubeGeometry(path,steps,.014,6,false),
      new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,opacity:alpha,blending:T.AdditiveBlending,fog:false}));
    g.add(mesh);return mesh;
  }
  function cleanup(root){
    root.removeFromParent();
    const set=new Set();
    root.traverse(o=>{
      if(o.geometry&&!o.isSprite)set.add(o.geometry);
      if(o.material&&o.material!==fabric)set.add(o.material);
    });
    set.forEach(r=>r.dispose());
  }
  return {Sculpt,group,eye,trail,cleanup};
})());
