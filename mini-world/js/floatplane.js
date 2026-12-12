/* Original twin-float racer. Sections describe smoothly varying elliptic profiles. */
(function () {
  'use strict';
  const MW=window.MW, T=THREE;
  function loft(rows,axis) {
    const n=36,p=[],idx=[];
    rows.forEach(([s,r,h,offset=0,sweep=0],j)=>{
      for(let i=0;i<n;i++) {
        const a=2*Math.PI*i/n,u=Math.cos(a)*r,v=Math.sin(a)*h;
        if(axis==='z')p.push(u,v+offset,s);
        if(axis==='x')p.push(s,v+offset,sweep-u);
        if(axis==='y')p.push(u,s,sweep-v);
        if(j){
          const a=j*n+i,b=j*n+(i+1)%n;
          idx.push(a-n,b-n,a,b-n,b,a);
        }
      }
    });
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(idx);g.computeVertexNormals();
    return g;
  }

  MW.floatplane=function() {
    const model=new T.Group(),b=new MW.Batch();
    const yellow=0xffb000,navy=0x102e5b,ivory=0xfff8df,steel=0xb6c7d5;
    const body=[
      [-3.7,.01,.01],[-3.56,.35,.36],[-3.32,.55,.56],[-3.05,.64,.65],
      [-2.1,.75,.76],[-1.22,.79,.83],[0,.76,.77],[.76,.65,.71,.035],
      [2.42,.35,.39,.17],[3.8,.18,.18,.29],[4.16,.08,.11,.29],[4.23,.01,.01,.29]
    ];
    b.add(loft(body,'z'),yellow,0,0,0);
    for(const [c,height] of [[navy,.17],[ivory,.062]])for(const s of [-1,1]) {
      for(let i=3;i<body.length-2;i++) {
        const end=k=>[s*(body[k][1]+(c===navy?-.11:.01)),(body[k][3]||0)+.025,body[k][0]];
        b.line(c,end(i),end(i+1),height,12);
      }
    }
    b.oval(0x196091,0,.58,-.73,.615,.68,1.36,32);
    for(const z of [-1.39,-.38,.09]){
      const k=Math.sqrt(1-((z+.73)/1.36)**2);
      for(let j=0;j<18;j++){
        const at=i=>[.62*k*Math.cos(i*Math.PI/18),.58+.69*k*Math.sin(i*Math.PI/18),z];
        b.line(steel,at(j),at(j+1),.025);
      }
    }

    for (const sign of [-1,1]) {
      const section=(x,r)=>[x*sign,r,r*.132,x*.066-.13,-.51+x*.075];
      const part=(color,...rows)=>b.add(loft(sign>0?rows:rows.reverse(),'x'),color,0,0,0);
      part(yellow,section(.28,1.27),section(2,1.085),section(4,.90),section(4.48,.85));
      part(navy,section(4.48,.85),section(4.92,.81));
      part(ivory,section(4.92,.81),section(5.37,.75));
      part(navy,section(5.37,.75),section(5.65,.66),section(5.88,.44),section(5.97,.01));
      part(yellow,[0,.83,.11,.28,3.15],[sign*1.44,.58,.08,.31,3.33],[sign*2.02,.4,.067,.34,3.39],[sign*2.19,.01,.01,.34,3.4]);
      b.line(0xa45d0e,[sign*.72,-.01,.53],[sign*4.4,.245,.48],.012);
      b.oval(sign===1?0x4fffb2:0xff392a,sign*5.92,.259,-.06,.063,.062,.122);
      const x=sign*1.34;
      b.add(loft([[-3.47,.005,.02,.28],[-3,.23,.25,.14],[-2.1,.34,.37],[.2,.36,.39],[1.58,.31,.34],[2.7,.17,.15,.09],[2.85,.01,.01,.11]],'z'),steel,x,-1.59,0);
      for(const z of [-1.61,.84]) {
        b.line(navy,[sign*.45,-.34,z],[x,-1.5,z+.05],.073);
        b.line(yellow,[sign*2.35,.02,-.4],[x,-1.54,z],.062);
        b.line(steel,[0,-1.54,z],[x,-1.54,z],.051);
      }
    }
    b.add(loft([[.29,.135,.87,0,3.29],[.68,.127,.75,0,3.38],[1.04,.11,.62,0,3.47]],'y'),yellow,0,0,0);
    for(const [color,rows] of [
      [navy,[[1.04,.11,.62,0,3.47],[1.32,.095,.54,0,3.56]]],
      [ivory,[[1.32,.095,.54,0,3.56],[1.57,.085,.47,0,3.64]]],
      [navy,[[1.57,.085,.47,0,3.64],[1.85,.06,.36,0,3.71],[1.95,.045,.22,0,3.74],[1.98,.01,.01,0,3.75]]]
    ])b.add(loft(rows,'y'),color,0,0,0);
    b.oval(navy,0,0,-3.71,.24,.24,.34,20);
    const paint=new T.MeshPhongMaterial({vertexColors:true,shininess:44,specular:0x797979});
    paint.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <output_fragment>',`
          float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
          outgoingLight+=rim*vec3(.43,.54,.72);
          #include <output_fragment>`);
    };
    model.add(b.build(paint));
    const prop=new T.Mesh(new T.CircleGeometry(1.3,48),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false}));
    prop.position.z=-3.71;
    model.add(prop);
    return model;
  };

  // A pair of tapered ribbons follows the actual wingtip paths, including during rolls.
  MW.trail=function(scene,side){
    const n=42,points=new Float32Array(n*6),colors=[],indices=[];
    for(let i=0;i<n;i++){
      for(let j=0;j<2;j++) colors.push(1,1,1,(1-i/n)**1.4);
      const k=i*2;
      if(i)indices.push(k-2,k-1,k,k,k-1,k+1);
    }
    const g=new T.BufferGeometry(),attr=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage);
    g.setAttribute('position',attr);
    g.setAttribute('color',new T.Float32BufferAttribute(colors,4));
    g.setIndex(indices);
    const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}));
    mesh.frustumCulled=false;
    scene.add(mesh);
    const tip=new T.Vector3();
    let last=-1;
    return (model,f,reset)=>{
      if(f.time-last>.019) {points.copyWithin(6,0,-6);last=f.time;}
      for(let j=0;j<2;j++){
        tip.set(side*5.9,.25+(j-.5)*(f.boosting?.19:.085),.08);
        model.localToWorld(tip).toArray(points,j*3);
      }
      if(reset)for(let i=1;i<n;i++)points.copyWithin(i*6,0,6);
      attr.needsUpdate=true;
      mesh.material.opacity=f.boosting?.94:.36;
    };
  };
})();
