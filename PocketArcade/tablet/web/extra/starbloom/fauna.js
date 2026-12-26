'use strict';
Object.assign(SB,(()=>{
  const {T,V,TAU,R,clamp}=SB,{sin,cos,PI}=Math;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>t*t*(3-2*t);
  // Elliptical stations along the spine from the nose to the caudal peduncle.
  // Every vertex keeps its own longitudinal coordinate, including the separate flippers.
  const anatomy=[
    [0,.015,.035,.06],[.018,.097,.149,.074],[.065,.17,.23,.083],[.14,.216,.27,.085],
    [.23,.236,.272,.073],[.31,.224,.25,.07],[.41,.187,.217,.069],[.53,.157,.162,.056],
    [.62,.123,.115,.043],[.74,.092,.084,.03],[.86,.064,.056,.013],[.95,.043,.038,.006],[1,.026,.025,0]
  ];
  function section(t){
    let j=1;while(j<anatomy.length-1&&t>anatomy[j][0])j++;
    const a=anatomy[j-1],b=anatomy[j],u=(t-a[0])/(b[0]-a[0]);
    return [1,2,3].map(k=>{
      const pre=anatomy[Math.max(0,j-2)],post=anatomy[Math.min(anatomy.length-1,j+1)];
      const m=(b[k]-pre[k])/(b[0]-pre[0]),n=(post[k]-a[k])/(post[0]-a[0]);
      return lerp(a[k],b[k],smooth(u))+(b[0]-a[0])*u*(1-u)*((1-u)*m-u*n);
    });
  }
  function whale(){
    const group=new T.Group();
    const time={value:0};
    function material(tint,fluke=false){
      return new T.ShaderMaterial({
        uniforms:{clock:time,tint:{value:new T.Color(tint)},fin:{value:fluke?1:0}},
        side:T.DoubleSide,
        vertexShader:`
          uniform float clock;varying vec2 coords;varying vec3 norm,eye;varying float dist;
          void main(){
            vec3 p=position;coords=uv;
            float u=clamp(.42-position.x,0.,1.06);
            float swing=.095*sin(clock*1.47-5.2*u)*u*u;
            float lateral=.022*sin(clock*.82-4.*u)*u;
            p.y+=swing;p.z+=lateral;
            vec3 n=normal;
            n.x+=n.y*(.19*u*sin(clock*1.47-5.2*u)-.494*u*u*cos(clock*1.47-5.2*u));
            vec4 v=modelViewMatrix*vec4(p,1.);
            norm=normalMatrix*n;eye=-v.xyz;dist=length(v.xyz);
            gl_Position=projectionMatrix*v;
          }`,
        fragmentShader:`uniform vec3 tint;uniform float fin;
          varying vec2 coords;varying vec3 norm,eye;varying float dist;
          void main(){
            vec3 v=normalize(eye),n=normalize(norm);if(dot(n,v)<0.)n=-n;
            float u=coords.x,a=coords.y*6.283185;
            float rim=pow(1.-abs(dot(n,v)),2.8);
            float l=.45+.55*max(0.,dot(n,normalize(vec3(-.44,.83,.31))));
            float white=smoothstep(-.1,.14,-cos(a)-.22-.13*sin(16.*u))* (1.-smoothstep(.48,.78,u));
            float groove=pow(.5+.5*cos(49.*a-12.*u+sin(u*15.)),3.)*(1.-smoothstep(.34,.62,u));
            vec3 pearl=mix(vec3(.79,.86,.98),vec3(.9,.76,.98),.5+.5*sin(u*18.-a*1.7))-.2*groove;
            vec3 blue=mix(vec3(.062,.115,.25),vec3(.25,.62,.83),l*.7+.14*sin(18.*u+3.*a));
            blue*=.85+.18*sin(a*4.+u*4.);
            if(fin>.5){blue=mix(vec3(.14,.29,.52),vec3(.58,.87,.98),coords.y*.6+coords.x*.4);white=0.;}
            vec3 col=mix(blue,pearl,white)*(.67+.45*l)+vec3(.44,.8,.98)*rim;
            col+=vec3(.04,.09,.16)*pow(1.-abs(dot(v,n)),.7)+tint*.04;
            if(smoothstep(43.,80.,dist)>fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;gl_FragColor=vec4(mix(col,vec3(.52,.56,.81),.5*smoothstep(34.,93.,dist)),1.);
          }`
      });
    }
    function grid(nx,ny,sample,mat){
      const points=[],uv=[],ids=[];
      for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
        const v=points.length/3;points.push(...sample(i/nx,j/ny));uv.push(i/nx,j/ny);
        if(i&&j)ids.push(v-ny-2,v-1,v,v-ny-2,v,v-ny-1);
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);g.computeVertexNormals();
      return new T.Mesh(g,mat);
    }
    function surface(t,a,scale=1){
      const [height,width,y]=section(t);
      return [.42-t,y+cos(a)*height*.65*scale,sin(a)*width*.56*scale];
    }
    const body=grid(62,44,(t,s)=>surface(t,s*TAU),material(0x7ffaff));
    group.add(body);
    const fin=material(0xbeeeff,true),fins=[];
    for(const side of [-1,1]){
      const limb=grid(24,9,(u,t)=>{
        const curve=.003+.061*Math.pow(sin(PI*(.04+.96*u)),.66)*(1.26-.71*u);
        return [-.225*u+.033*sin(PI*u)+(t-.5)*curve*2,
          -.117*sin(u*2.13)+.025*cos(t*PI)*sin(u*PI)+.016*sin(PI*t)-.02*u,
          side*(.30*u+.014*sin(u*7))];
      },fin);
      limb.position.set(.128,.038,side*.125);group.add(limb);fins.push(limb);
      const tail=grid(24,10,(u,t)=>{
        const chord=.04*(1-u)+.069*Math.pow(Math.max(0,sin(PI*u)),.83);
        return [-.559-.087*u+.019*sin(PI*u*1.4)-chord*t,
          .013*sin(PI*t)-.029*sin(u*PI)+.046*u**3,
          side*(.236*u+.024*sin(u*4.8))];
      },fin);
      group.add(tail);
      const eyePos=surface(.164,side*1.71,1.016);
      const eye=new T.Mesh(new T.SphereGeometry(.0092,16,10),new T.MeshBasicMaterial({color:0x071026}));
      eye.position.set(...eyePos);group.add(eye);
      const glint=new T.Mesh(new T.SphereGeometry(.0035,8,6),new T.MeshBasicMaterial({color:0xc3faff}));
      glint.position.copy(eye.position).add(new V(.002,.001,side*.008));group.add(glint);
      const lip=new T.CatmullRomCurve3(Array.from({length:22},(_,i)=>{
        const t=.004+i*.0069;
        return new V(...surface(t,side*(1.88-.21*cos(i*.22)),1.009));
      }));
      group.add(new T.Mesh(new T.TubeGeometry(lip,32,.00145,5,false),new T.MeshBasicMaterial({color:0x335780})));
    }
    const dorsal=grid(14,5,(u,t)=>[-.154-.053*u-.062*t*(1-u),.108+.059*u,-.012*(1-u)+t*.024*(1-u)],fin);
    group.add(dorsal);
    const spots=[],rnd=R(48305);
    for(let i=0;i<350;i++){
      const u=.045+rnd()*.82,theta=(rnd()-.5)*3.2;
      spots.push(...surface(u,theta,1.014));
    }
    const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(spots,3));
    group.add(new T.Points(geometry,new T.ShaderMaterial({
      uniforms:{clock:time},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`uniform float clock;varying float bright;
        void main(){
          vec3 p=position;float u=.42-p.x;
          p.y+=.095*sin(clock*1.47-5.2*u)*u*u;
          p.z+=.022*sin(clock*.82-4.*u)*u;
          vec4 view=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*view;
          bright=.65+.35*sin(clock*2.+p.x*91.);
          gl_PointSize=clamp(47.*bright/length(view.xyz),1.,4.);
        }`,
      fragmentShader:`varying float bright;void main(){gl_FragColor=vec4(.59,.94,1.,bright*(1.-smoothstep(.18,.48,length(gl_PointCoord-.5))));}`
    })));
    group.userData.animate=t=>{
      time.value=t;fins.forEach((f,i)=>f.rotation.x=(i?1:-1)*(.17*sin(t*1.24)-.15));
    };
    return group;
  }
  function swarmGeometry(birds){
    const p=[],idx=[],tint=[];
    function v(x,y,z,k){p.push(x,y,z);tint.push(k);return tint.length-1;}
    function quad(a,b,c,d){idx.push(a,b,c,a,c,d);}
    const steps=birds?6:10,arity=birds?5:8;
    for(let i=0;i<=steps;i++){
      const u=i/steps,r=Math.pow(Math.max(0,sin(PI*u)),.71)*(birds?.07:.158)*(1.3-.66*u);
      for(let j=0;j<=arity;j++){
        const a=j/arity*TAU,k=v(.43-u*.84,r*cos(a),r*sin(a)*.71,birds?.74:.61+.31*cos(a));
        if(i&&j)quad(k-arity-2,k-1,k,k-arity-1);
      }
    }
    if(birds){
      for(const side of [-1,1]){
        let previous;
        for(let i=0;i<=9;i++){
          const u=i/9,bend=Math.pow(u,2);
          const a=v(.18-.44*bend,.058*sin(u*4.),side*.94*u,.92);
          const b=v(-.19-.26*u+.15*bend+.038*(i%2),-.01,side*.94*u,.32+.64*u);
          if(i)quad(previous,previous+1,b,a);
          previous=a;
        }
      }
      idx.push(v(.38,0,0,.27),v(.54,-.025,0,.44),v(.36,-.04,.04,.2));
      idx.push(v(-.25,0,0,.65),v(-.58,.04,.18,.7),v(-.58,.04,-.18,.7));
    }else{
      const a=v(-.31,0,0,.4),b=v(-.58,.196,0,.95),c=v(-.515,0,0,.67),d=v(-.58,-.18,0,.92);
      quad(a,b,c,d);
      idx.push(v(.11,.135,0,.6),v(-.19,.236,0,1),v(-.21,.094,0,.61));
      for(const side of [-1,1])idx.push(v(.15,-.024,side*.11,.8),v(-.12,-.154,side*.19,.95),v(-.04,0,side*.094,.31));
    }
    const g=new T.BufferGeometry();g.setIndex(idx);
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('shade',new T.Float32BufferAttribute(tint,1));return g;
  }
  function swarm(birds,count,seed){
    const rng=R(seed);
    const mat=new T.ShaderMaterial({
      uniforms:{clock:{value:0},bird:{value:birds?1:0}},side:T.DoubleSide,
      vertexShader:`uniform float clock,bird;attribute float shade,phase;varying vec3 rgb;varying float haze;
      void main(){
        vec3 p=position;
        float t=clock+phase*.18;
        if(bird>.5){
          float d=abs(p.z);
          p.y+=d*(.24+.64*sin(t*4.9-d*1.65));
          p.z*=1.-.18*abs(sin(t*4.9-d*1.65));
          rgb=mix(vec3(.15,.18,.32),vec3(1.,.94,.79),shade);
        }else{
          p.z+=.21*sin(t*7.+p.x*6.)*pow(.46-p.x,2.);
          float hue=fract(phase*.32);
          rgb=mix(vec3(.97,.48,.31),vec3(.32,.95,1.),hue)*(.78+shade*.39)+.17*shade;
        }
        vec4 mv=modelViewMatrix*instanceMatrix*vec4(p,1.);
        haze=smoothstep(26.,78.,length(mv.xyz));
        gl_Position=projectionMatrix*mv;
      }`,
      fragmentShader:`varying vec3 rgb;varying float haze;void main(){if(haze>fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;gl_FragColor=vec4(mix(rgb,vec3(.64,.54,.78),haze),1.);}`
    });
    const flock=new T.InstancedMesh(swarmGeometry(birds),mat,count);flock.frustumCulled=false;
    // Animation and markings belong to a member, even off its original path.
    const phase=new T.InstancedBufferAttribute(new Float32Array(count),1);
    flock.geometry.setAttribute('phase',phase);
    const obj=new T.Object3D(),info=Array.from({length:count},()=>[rng()-.5,rng()-.5,rng()-.5,rng()]);
    flock.userData.animate=t=>{
      mat.uniforms.clock.value=t;
      const a=t*(birds?.14:.18);
      for(let i=0;i<count;i++){
        const [x,y,z,k]=info[i];
        const b=a+x*(birds?1.23:1.02);
        obj.position.set(12*sin(b)+x*4,3.2*y+sin(b*3.8)*.78+cos(t*.88+k*3)*.48,4.3*cos(b)+z*5);
        obj.rotation.set(.11*sin(b*4),Math.atan2(4.3*sin(b),12*cos(b)),.18*cos(t*.65+k));
        obj.scale.setScalar((birds?.45:.23)+.47*k);
        phase.setX(i,obj.position.x);
        obj.updateMatrix();flock.setMatrixAt(i,obj.matrix);
      }
      phase.needsUpdate=flock.instanceMatrix.needsUpdate=true;
    };
    return flock;
  }
  function creatures(scene,compact,systems){
    const ocean=SB.group(scene),matrix=new T.Matrix4(),local=new V(),turn=new T.Quaternion(),scale=new V();
    const cetacean=whale(),calf=whale(),birds=swarm(true,compact?19:33,422),swifts=swarm(true,compact?11:22,954);
    const fish=swarm(false,compact?47:74,33),shoal=swarm(false,compact?36:63,200);
    ocean.add(cetacean,calf,birds,fish,shoal,swifts);
    const center=new V(),p=new V(),q=new T.Quaternion(),inverse=new T.Quaternion();
    const schools=[birds,swifts,fish,shoal];
    const pods=[SB.encounter('whale','星鲸'),SB.encounter('calf','幼鲸')];
    const shoals=schools.map((mesh,k)=>Array.from({length:mesh.count},(_,i)=>{
      const a=SB.encounter('flock'+k+'-'+i,k<2?'银翼飞鸟':'流光鱼');a.tiny=true;
      return a;
    }));
    const targets=pods.concat(shoals.flat());
    let seedTime=0,previous=0,framing=1;
    function update(pos,time,portrait,reset,locked,visibility=1){

      if(reset){
        center.copy(pos);seedTime=previous=time;
        // A screen rotation changes the lens, never a whale's size or route.
        framing=portrait?.49:1;
        for(const a of targets){delete a.course;delete a.flow;}
      }
      SB.reveal(ocean,visibility);
      if(!ocean.visible)return [];
      const dt=Math.min(.44,Math.max(0,time-previous));previous=time;
      const d=pos.distanceTo(center);
      if(!locked&&d>19)center.lerp(pos,(1-Math.exp(-dt*.82))*(1-19/d));
      const t=time-seedTime,b=t*.063;
      function pose(object,x,y,z,size,angle,roll,tilt,phase){
        object.position.set(x,y,z);object.rotation.set(roll,angle,tilt,'YXZ');
        object.scale.setScalar(size);object.userData.animate(t+phase);
      }
      const k=framing,extra=0;
      pose(cetacean,k*8.45-14*sin(b)+extra,9.33+1.06*sin(t*.39),-26+6*(1-cos(b))-extra,k*14.5,PI+.27+Math.atan2(.45*sin(b),cos(b)),-.34+.08*sin(t*.53),-.06+.14*sin(t*.37),0);
      pose(calf,k*17-12*sin(b+.13)+extra,7.12+.41*sin(t*.39),-25+4*(1-cos(b))-extra,k*6.6,PI+.1+Math.atan2(.41*sin(b+.13),cos(b+.13)),-.42,-.15+.16*sin(t*.41),2);
      pose(birds,-8.5*k,5.4,-20-extra*.41,1,0,0,0,0);
      pose(swifts,9.6*k,-3.6,-24-extra*.41,.887,.37,.25,.13,16);
      pose(fish,-10.4*k,.06,-12-extra*.69,.54,.23,0,0,0);
      pose(shoal,10.85*k,.10,-15-extra*.82,.65,-.34,0,0,1.7);
      for(const [i,obj] of [cetacean,calf].entries()){
        const s=obj.scale.x,u=.325,a=t+i*2;
        const saddle=[.095,.213+.095*sin(a*1.47-5.2*u)*u*u,.022*sin(a*.82-4*u)*u];
        p.copy(obj.position).add(center);systems.transport(pods[i],p);
        pods[i].set(p,obj.quaternion,s,saddle,[.015,.082,0],.123,.348,.477,1.053,center,time);
        if(pods[i].course||pods[i].flow)obj.position.copy(p).sub(center);
      }
      for(let k=0;k<schools.length;k++){
        const obj=schools[k];
        inverse.copy(obj.quaternion).invert();
        for(let i=0;i<obj.count;i++){
          obj.getMatrixAt(i,matrix);matrix.decompose(local,turn,scale);
          p.copy(local).multiplyScalar(obj.scale.x).applyQuaternion(obj.quaternion).add(obj.position).add(center);
          q.copy(obj.quaternion).multiply(turn);
          // Keep a stable identity even when the flock crosses the floating origin.
          const s=scale.x*obj.scale.x,tick=t+[0,16,0,1.7][k]+.18*local.x;
          const perch=k<2?[.064,.067,0]:[.094,.157,.028*sin(tick*7+.564)];
          const a=shoals[k][i];
          systems.transport(a,p);
          a.set(p,q,s,perch,[0,0,0],k<2?.249:.294,.354,1.02,k<2?2.46:2.13,center,time);
          if(a.course||a.flow){
            local.copy(p).sub(center).sub(obj.position).applyQuaternion(inverse).divideScalar(obj.scale.x);
            turn.copy(inverse).multiply(q);
            obj.setMatrixAt(i,matrix.compose(local,turn,scale));
          }
        }
      }
      return targets;
    }
    return {update,render(base){ocean.position.copy(center).sub(base);},targets};
  }
  return {creatures,whale};
})());
