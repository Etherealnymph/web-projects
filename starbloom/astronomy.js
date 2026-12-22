'use strict';
Object.assign(SB,(()=>{
  const {T,V,TAU,group,R,noise,glow,moonRadius}=SB,{sin,cos,PI}=Math;
  // World space affects lighting, while all surface detail rotates with the body.
  const vert=`
    varying vec3 local,normalW,toEye;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*viewMatrix*p;
      local=position; normalW=mat3(modelMatrix)*normal;toEye=cameraPosition-p.xyz;
    }`;
  const frag=`
    varying vec3 local,normalW,toEye;
    uniform vec3 sunDir;
    uniform sampler2D grain;
    uniform float seconds;uniform vec3 pigment;
    float field(vec3 p){
      vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      vec2 v=i.xy+vec2(37.,71.)*i.z+f.xy;
      return mix(texture2D(grain,(v+.5)/256.).r,texture2D(grain,(v+vec2(37.5,71.5))/256.).r,f.z);
    }
    float fbm(vec3 p){
      float w=.544,c=0.;
      for(int i=0;i<5;i++){
        c+=field(p)*w;
        p=2.127*p.yzx+vec3(4.4,5.2,6.7);w*=.498;
      }
      return c;
    }
    void main(){
      vec3 p=normalize(local),n=normalize(normalW),v=normalize(toEye),l=normalize(sunDir);
      float rim=pow(1.-max(0.,dot(n,v)),2.26);
      float light=dot(n,l);
      float sun=smoothstep(-.17,.92,light);
      vec3 c;
      #ifdef STELLAR
        float a=fbm(p*6.2+vec3(.044,.058,.051)*seconds);
        float b=fbm(p*32.+a*5.+vec3(.06,.083,.04)*seconds);
        float net=abs(2.*field(p*86.+b*3.+seconds*.087)-1.);
        float plasma=smoothstep(.13,.975,.62*a+.61*b+.18*net);
        c=mix(vec3(.84,.144,.063),vec3(1.12,.989,.513),plasma);
        c+=vec3(.2,.27,.33)*pow(abs(rim),2.)+.07*net;
      #endif
      #ifdef RINGED
        float u=fbm(p*6.3);
        float w=p.y+.05*(u-.53)+.018*sin(p.z*16.+p.x);
        float stripe=fbm(vec3(p.x*4.,w*34.,p.z*4.))-.43;
        float band=sin(26.*w)+.49*cos(43.*w)+.17*sin(w*146.);
        c=mix(vec3(.79,.386,.38),vec3(1.,.874,.803),.46+.348*band+stripe*.527);
        c=mix(c,vec3(.267,.606,.778),smoothstep(.375,.97,abs(w))*.91);
        float storm=length((p-vec3(-.34,-.255,.905))*vec3(3.4,9.,3.8));
        c=mix(c,vec3(.991,.433,.282)+.136*cos(23.*storm),.61*(1.-smoothstep(.53,1.17,storm+u*.316)));
        c+=stripe*.394;
        c=c*(vec3(.139,.144,.313)+vec3(.901,.848,.71)*sun)+vec3(.349,.549,.78)*rim;
      #endif
      #ifdef OCEAN
        float land=fbm(p*3.264+4.98)+.197*fbm(p*12.1)+.057*field(p*86.);
        vec3 plains=mix(vec3(.111,.543,.311),vec3(.859,.668,.358),smoothstep(.568,.724,land));
        float glint=pow(max(0.,dot(n,normalize(l+v))),60.);
        c=mix(vec3(.044,.183,.579),vec3(.192,.827,.895),smoothstep(.501,.613,land));
        c+=glint*.75;
        c=mix(c,plains,smoothstep(.607,.621,land));
        c=mix(c,vec3(.89,.934,1.),smoothstep(.756,.941,abs(p.y)+land*.109));
        float f=fbm(9.*p+vec3(seconds*.018,.41,0.)+1.869*field(p*5.37));
        float cirrus=smoothstep(.54,.747,f);
        c=mix(c,vec3(.972,.981,1.),cirrus*.934);
        c*=vec3(.104,.116,.261)+1.068*sun;
        c+=vec3(.084,.451,.969)*rim*(.821+sun*.81);
        c+=vec3(.8,.421,.12)*smoothstep(.831,.926,field(128.*p))*(1.-cirrus)*(1.-sun)*smoothstep(.611,.638,land);
      #endif
      #ifdef ROCK
        float regolith=fbm(p*5.9);
        float grit=fbm(p*64.);
        float detail=field(p*318.);
        c=mix(vec3(.429,.443,.567),vec3(.87,.834,.872),smoothstep(.296,.857,regolith))+.264*(grit-.553)+.081*(detail-.5);
        // Crater bowls, inner slopes and sunlit rims in seamless 3D cells.
        for(int i=0;i<3;i++){
          float freq=5.63+float(i*i)*6.83;
          vec3 q=p*freq+vec3(2.2,1.16,2.53)*float(i);
          float seed=field(floor(q));
          float width=.13+.286*seed;
          vec3 r=fract(q)-.5;
          float d=length(r)/width;
          float mask=(1.-smoothstep(1.,1.17,d));
          c+=mask*.63*(.176*smoothstep(.741,.914,d)-.113+.251*dot(r,vec3(.844,.42,.366))/width);
        }
        c*=vec3(.209,.201,.346)+sun*vec3(.901,.888,.825);
        c+=vec3(.341,.425,.579)*rim*.71;
      #endif
      gl_FragColor=vec4(c*pigment,1.);
    }`;
  function saturnRing(g,sunDir){
    const disk=new T.Mesh(new T.RingGeometry(1.148,2.057,144),new T.ShaderMaterial({
      side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{sunDir},
      vertexShader:`varying vec3 r;
        void main(){r=mat3(modelMatrix)*position/length(modelMatrix[0].xyz);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 r;uniform vec3 sunDir;void main(){
        float d=length(r),dotS=dot(r,normalize(sunDir));
        float shade=dotS>0.?1.:.31+.69*smoothstep(.944,1.087,length(r-normalize(sunDir)*dotS));
        float opacity=.764+.119*sin(584.*d)+.064*sin(317.*d)+.047*cos(71.*d);
        opacity*=smoothstep(1.149,1.305,d)*(1.-smoothstep(1.818,2.056,d));
        if(d>1.633&&d<1.693||d>1.389&&d<1.405||d>1.914&&d<1.925)opacity*=.05;
        gl_FragColor=vec4(mix(vec3(.629,.711,1.),vec3(1.,.903,.773),.66+.229*sin(d*34.))*shade,opacity);
      }`
    }));
    disk.rotation.x=1.168;disk.rotation.z=.28;disk.rotation.y=.344;
    g.add(disk);
  }
  function body(kind,size,compact=false){
    const g=group(),sunDir={value:new V(-.739,.686,.46)},seconds={value:0};
    const n=compact||size<3?36:72;
    const sphere=new T.Mesh(new T.SphereGeometry(1,n,n*.625),new T.ShaderMaterial({
      uniforms:{grain:{value:noise},seconds,sunDir,pigment:{value:new V(1,1,1)}},defines:{[kind==='GAS'?'RINGED':kind]:1},vertexShader:vert,fragmentShader:frag
    }));
    g.add(sphere);g.scale.setScalar(size);
    if(kind==='RINGED'){
      saturnRing(g,sunDir);sphere.rotation.z=.361;
      g.add(glow(0xb3acff,0,0,0,4.37,.589));
    }
    if(kind==='OCEAN')g.add(glow(0x6598ff,0,0,0,4.343,.689));
    let flare;
    if(kind==='STELLAR'){
      g.add(glow(0xff6d21,0,0,0,9.78,1.12),glow(0xffb53d,0,0,0,5.881,1.55));
      flare=group(g);
      const rng=R(8543);
      const m=new T.MeshBasicMaterial({color:0xff913c,transparent:true,blending:T.AdditiveBlending,fog:false,opacity:.76,depthWrite:false});
      for(let i=0;i<8;i++){
        const s=rng()*.143+.087,x=rng()*TAU,pts=[];
        for(let j=0;j<=12;j++){
          const a=x+s*j/5,h=.92+sin(j*PI/12)*(s+.114);
          pts.push(new V(h*cos(a),h*sin(a),.026*sin(a*3.52)));
        }
        const mesh=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),18,.007+rng()*.006,5,false),m);
        flare.add(mesh);
      }
    }
    return {kind,g,sphere,flare,radius:size,world:new V(),tick(t,direction,spin=.036){
      seconds.value=t;
      if(direction)sunDir.value.copy(direction);
      sphere.rotation.y=t*spin;
      if(flare){flare.rotation.z=t*.047;flare.scale.setScalar(.98+.041*sin(t*.685));}
    }};
  }
  return {body};
})());
