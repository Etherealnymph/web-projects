(function(T,G){
  'use strict';
  const {PI,sin,cos,abs,pow}=Math;
  // Each longitudinal station describes [z, x, y, radius across, radius up].
  function loft(stations,roundness=.7,sides=40,subdivisions=5) {
    const n=(stations.length-1)*subdivisions;
    const p=[],idx=[],uvs=[];
    const spline=(i,k,t)=>{
      const a=stations[Math.max(0,i-1)][k],b=stations[i][k],c=stations[i+1][k],d=stations[Math.min(stations.length-1,i+2)][k];
      return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)));
    };
    const circular=x=>Math.sign(x)*pow(abs(x),roundness);
    for(let i=0;i<=n;i++){
      const seg=Math.min(stations.length-2,Math.floor(i/subdivisions));
      const [z,x,y,w,h]=[0,1,2,3,4].map(k=>spline(seg,k,i/subdivisions-seg));
      for(let j=0;j<sides;j++) {
        const a=j/sides*2*PI;
        p.push(x+circular(cos(a))*Math.max(.002,w),y+circular(sin(a))*Math.max(.002,h),z);
        uvs.push(i/n,j/sides);
        if(i<n) {
          const l=i*sides+j,r=i*sides+(j+1)%sides;
          idx.push(l,r,l+sides,r,r+sides,l+sides);
        }
      }
    }
    for(let i=1;i<sides-1;i++) {
      idx.push(0,i+1,i, n*sides,n*sides+i,n*sides+i+1);
    }
    const geo=new G.BufferGeometry();
    geo.setAttribute('position',new G.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new G.Float32BufferAttribute(uvs,2));
    geo.setIndex(idx);geo.computeVertexNormals();
    return geo;
  }
  const finishVert=`
    attribute vec3 tint,coat;
    varying vec3 world,n,paint,finish;
    void main(){
      paint=tint;
      finish=coat;
      world=(modelMatrix*vec4(position,1.)).xyz;
      n=normalize(mat3(modelMatrix)*normal);
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }
  `;
  const finishFrag=T.shaders.shared+`
    varying vec3 world,n,paint,finish;
    void main() {
      if(world.y<-.004 && cameraPosition.y<0.)discard;
      float metal=finish.x,plastic=finish.y,light=finish.z;
      vec3 normal=normalize(n);
      vec3 v=world-cameraPosition;
      float d=length(v);vec3 ray=v/d;
      vec3 r=reflect(ray,normal);
      float facing=max(dot(-ray,normal),0.);
      float edge=pow(1.-facing,3.);
      float direct=max(dot(normal,sun),0.);
      float spec=max(dot(r,sun),0.);
      vec3 env=atmosphere(r);
      float ridge=fb(vec2(r.x*.59+r.z*.17,.12))*.44;
      env=mix(vec3(.085,.15,.21)+vec3(.09,.13,.14)*ridge,env,smoothstep(ridge-.016,ridge+.013,r.y));
      env=mix(mix(deep,shallow,.5)*(.76+.36*fb(r.xz*3.)),env,smoothstep(-.062,.006,r.y));
      env+=vec3(.45,.57,.64)*smoothstep(.965,.998,r.y)*.66;
      vec3 c=paint*(vec3(.56,.65,.78)*(.92+.29*normal.y)+.55*glow*(.2+direct));
      c+=paint*.19;
      float reflectance=(.095+.48*metal+.69*edge)*(1.-plastic*.79);
      c=mix(c,env,reflectance);
      c+=vec3(1.,.9,.72)*(pow(spec,350.)*1.45+pow(spec,26.)*.32);
      c+=pow(max(dot(r,normalize(vec3(-.7,.46,-.5))),0.),42.)*.24;
      c+=vec3(.25,.47,.59)*.34*smoothstep(.81,.88,-normal.y);
      c+=vec3(.24,.28,.31)*pow(max(dot(r,normalize(vec3(-.8,.255,-.1))),0.),22.)*(1.-plastic);
      c*=.86+.14*smoothstep(-.17,.37,normal.y);
      c*=.69+.31*smoothstep(-.1,.53,world.y);
      c=mix(c,paint,light);
      gl_FragColor=vec4(fogged(c,ray,d),1.);
    }
  `;
  function label(text,small=false) {
    const canvas=document.createElement('canvas'); canvas.width=512;canvas.height=192;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=small?'#16202b':'#fff9ea';
    ctx.font=(small?'italic 900 84px':'italic 900 194px')+' Arial';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(text,256,104,495);
    const t=new G.CanvasTexture(canvas);t.anisotropy=8;
    return new G.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  }
  // Bake fixed transforms and paint parameters. Only the decals and animated jets stay separate.
  function shell(root,u) {
    const vertices=[],indices=[],normals=[],tints=[],coats=[];
    for(const part of root.children.slice()) {
      const m=part.material;
      if(!m.tint)continue;
      const geo=part.geometry;
      part.updateMatrix();
      geo.applyMatrix4(part.matrix);
      const start=vertices.length/3;
      const p=geo.attributes.position, n=geo.attributes.normal;
      for(let i=0;i<p.count;i++){
        vertices.push(p.getX(i),p.getY(i),p.getZ(i));
        normals.push(n.getX(i),n.getY(i),n.getZ(i));
        tints.push(m.tint.r,m.tint.g,m.tint.b);
        coats.push(m.m,m.p,m.l);
      }
      if(geo.index)for(let i=0;i<geo.index.count;i++)indices.push(start+geo.index.getX(i));
      else for(let i=0;i<p.count;i++)indices.push(start+i);
      root.remove(part);
      geo.dispose();
    }
    const geometry=new G.BufferGeometry();
    for(const [key,data] of [['position',vertices],['normal',normals],['tint',tints],['coat',coats]])
      geometry.setAttribute(key,new G.Float32BufferAttribute(data,3));
    geometry.setIndex(indices);
    root.add(new G.Mesh(geometry,new G.ShaderMaterial({uniforms:u,vertexShader:finishVert,fragmentShader:finishFrag})));
  }
  function boat(u,paintColor=0xff4911,number='07',hero=true) {
    const root=new G.Group();
    const jets=[];
    const mat=(c,m=0,p=0,l=0)=>({tint:new G.Color(c).convertLinearToSRGB(),m,p,l});
    const orange=mat(paintColor),white=mat(0xf8f7ed),black=mat(0x121924,.05,.58),carbon=mat(0x25313b,.19,.51);
    const glass=mat(0x03121d,.79),chrome=mat(0x858788,.69),led=mat(0xff3b10,0,0,1),core=mat(0x58ebff,0,0,1);
    const mesh=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{
      const obj=new G.Mesh(g,m);root.add(obj);obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);return obj;
    };
    const shape=(stations,m,r=.68)=>mesh(loft(stations,r,hero?44:20,hero?5:2),m);
    const box=(w,h,l,m,...args)=>mesh(new G.BoxGeometry(w,h,l),m,...args);
    const pipe=(r1,r2,len,m,x,y,z)=>mesh(new G.CylinderGeometry(r1,r2,len,hero?40:18),m,x,y,z,PI/2);
    const ring=(r,diameter,m,x,y,z)=>mesh(new G.TorusGeometry(r,diameter,8,hero?48:22),m,x,y,z);
    // Keel, faired upper deck and the smoked, wraparound cockpit.
    shape([[-4.45,0,.44,.03,.03],[-3.44,0,.28,.57,.24],[-1.7,0,.16,1.02,.46],
      [.6,0,.16,1.36,.53],[2.35,0,.18,1.35,.53],[3.14,0,.19,1.21,.48],[3.32,0,.22,1.02,.36]],black,.52);
    shape([[-4.47,0,.48,.03,.02],[-3.7,0,.51,.51,.14],[-2.45,0,.52,.96,.28],[-.5,0,.56,1.24,.39],
      [1.13,0,.6,1.32,.36],[2.5,0,.6,1.28,.27],[3.19,0,.55,1.08,.18]],white,.57);
    shape([[-4.18,0,.57,.05,.03],[-2.8,0,.68,.33,.12],[-1.15,0,.85,.6,.17],[.85,0,.87,.86,.27],
      [2.45,0,.84,.71,.19],[3.05,0,.72,.41,.07]],orange);
    shape([[-2.67,0,.745,.11,.06],[-2.05,0,.84,.585,.25],[-.73,0,.965,.86,.578],[.33,0,.99,.856,.633],
      [1.14,0,.996,.707,.515],[1.91,0,.9,.53,.25],[2.26,0,.84,.22,.036]],black,.8);
    shape([[-2.53,0,.786,.13,.038],[-1.91,0,.91,.566,.26],[-.73,0,1.045,.837,.554],[.31,0,1.08,.829,.604],
      [1.06,0,1.06,.687,.49],[1.68,0,1.004,.49,.211],[1.85,0,.99,.3,.053]],glass,.82);
    shape([[-.5,0,1.6,.055,.014],[.28,0,1.659,.349,.05],[.91,0,1.54,.532,.087],[1.62,0,1.235,.534,.154],
      [2.28,0,1.003,.38,.148],[2.85,0,.836,.17,.038]],orange,.73);
    if(hero) {
      for(let i=0;i<6;i++) box(.73-i*.05,.039,.093,black,0,1.43-i*.077,1.35+i*.193,.37);
      box(.14,.076,.52,white,0,1.689,.35,.09);
    }
    const numberMat=hero&&label(number),wordMat=hero&&label('TIDE RUSH',true);
    for(const d of [-1,1]) {
      const side=(rows,m,r)=>shape(rows.map(([z,x,y,w,h])=>[z,d*x,y,w,h]),m,r);
      // Twin wave-piercing sponsons, a dark chine and a slim deck stripe.
      side([[-3.79,1.21,.38,.026,.033],[-2.55,1.39,.2,.28,.3],[-.6,1.57,.09,.429,.47],
        [1.64,1.608,.084,.48,.538],[3.23,1.59,.175,.44,.472],[3.58,1.555,.22,.345,.34]],black,.56);
      side([[-3.86,1.19,.399,.018,.024],[-2.71,1.36,.435,.268,.194],[-1.09,1.5,.488,.429,.328],
        [.7,1.59,.49,.517,.412],[2.53,1.581,.52,.51,.439],[3.31,1.55,.48,.445,.338],[3.6,1.56,.423,.32,.216]],orange,.54);
      side([[-3.785,1.2,.45,.028,.018],[-2.7,1.36,.56,.22,.1],[-.84,1.505,.695,.379,.188],
        [.05,1.52,.739,.368,.19],[.99,1.46,.77,.236,.16],[1.59,1.473,.86,.11,.061]],white,.74);
      side([[-3.81,1.2,.363,.026,.012],[-2.52,1.686,.312,.038,.046],[-1.1,1.918,.329,.045,.054],
        [.7,2.092,.341,.038,.051],[2.59,2.078,.373,.042,.046],[3.45,1.927,.343,.011,.018]],white,.7);
      side([[-2.26,.49,.8,.08,.02],[-1.1,.868,.956,.13,.079],[.42,.93,1.022,.149,.112],
        [1.86,.897,.963,.24,.154],[2.98,.827,.788,.213,.093]],orange,.68);
      side([[-.4,1.35,.91,.057,.018],[1.14,1.467,.86,.309,.201],[2.5,1.444,.864,.316,.218],
        [3.31,1.432,.811,.25,.125]],carbon,.5);
      side([[.48,1.795,.853,.042,.037],[1.88,1.78,.915,.134,.129],[2.94,1.713,1.156,.154,.311],
        [3.29,1.661,1.305,.111,.41],[3.46,1.66,1.216,.046,.39]],orange,.6);
      // Brushed metal jet housings and recessed, illuminated nozzles.
      const x=d*1.041;
      pipe(.56,.52,.94,carbon,x,.46,2.981);
      pipe(.48,.531,.59,black,x,.46,3.48);
      pipe(.405,.49,.28,chrome,x,.46,3.765);
      pipe(.378,.36,.044,black,x,.46,3.914);
      ring(.313,.029,core,x,.46,3.946);
      ring(.442,.034,black,x,.46,3.81);
      pipe(.153,.16,.069,carbon,x,.46,3.953);
      jets.push(pipe(.081,.246,.96,new G.MeshBasicMaterial({color:0x64f6ff,transparent:true,opacity:.66,blending:G.AdditiveBlending,depthWrite:false}),x,.46,4.387));
      box(.45,.06,.043,led,d*1.546,.703,3.561);
      box(.78,.077,.091,led,d*.389,.706,3.24);
      if(hero){
        for(let j=0;j<8;j++){
          box(.434,.045,.097,black,d*1.45,1.068+sin(.4*j)*.013,1.16+.152*j,.13,d*.18);
          const a=j*PI/4;
          box(.128,.038,.07,chrome,x+.208*cos(a),.46+.208*sin(a),3.945,0,.31,a);
        }
        mesh(new G.PlaneGeometry(1.31,.509),numberMat,d*2.137,.65,1.757,0,d*PI/2);
        mesh(new G.PlaneGeometry(1.14,.418),wordMat,d*1.526,.898,-.704,-PI/2,0,-d*PI/2);
        box(.06,.027,1.41,orange,d*1.794,.913,-.326,-.058);
      }
    }
    // Aerofoil and its two stanchions.
    for(let d of [-1,1]) box(.105,.772,.338,carbon,d*.824,1.16,2.851,-.39,0,d*.065);
    shape([[2.718,0,1.475,1.56,.023],[2.83,0,1.51,1.824,.072],[3.133,0,1.571,1.891,.078],
      [3.289,0,1.64,1.918,.044]],black,.51);
    box(3.83,.041,.056,white,0,1.674,3.283);
    for(let d of [-1,1]) box(.092,.259,.744,orange,d*1.876,1.61,3.063,.22);
    if(hero) {
      mesh(new G.PlaneGeometry(1.61,.47),label('TIDE RUSH'),0,1.645,3.024,-PI/2-.21);
      for(let i=-3;i<=3;i++) box(.079,.244,.19,carbon,i*.173,.258,3.347,.08);
    }
    shell(root,u);
    return {root,jets};
  }
  Object.assign(T,{boat});
})(Tide,THREE);
