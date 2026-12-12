// Lighting uses display-referred colours. The sea samples a second, mirrored view of the fjord.
(function(T, G) {
  'use strict';
  const {sin,cos,floor}=Math;
  const smooth=t=>t*t*(3-2*t);
  function gridNoise(seed,n=256) {
    const rand=T.random(seed), a=Float32Array.from({length:n*n},rand), m=n-1;
    return (x,y)=>{
      const ix=floor(x), iy=floor(y), ax=smooth(x-ix), ay=smooth(y-iy);
      const x0=ix&m,x1=(ix+1)&m, y0=(iy&m)*n,y1=((iy+1)&m)*n;
      return T.mix(T.mix(a[y0+x0],a[y0+x1],ax),T.mix(a[y1+x0],a[y1+x1],ax),ay);
    };
  }
  function texture() {
    const n=512,m=n-1,bytes=new Uint8Array(n*n*4),height=new Float32Array(n*n);
    const freq=[4,8,16,32,64,128,256], noises=freq.map((x,i)=>gridNoise(741+i,x));
    const coarse=gridNoise(99,128);
    for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
      let h=0,f=0;
      for(let j=0;j<7;j++) {
        let v=noises[j](x*freq[j]/n,y*freq[j]/n)-.5;
        h+=v*[.85,.51,.32,.215,.12,.064,.034][j];
        f+=v*[.46,.29,.17,.105,.067,.047,.029][j];
      }
      const i=y*n+x;
      height[i]=h;
      bytes[i*4+2]=T.clamp(128+f*290,0,255);
      bytes[i*4+3]=coarse(x*.25,y*.25)*255;
    }
    for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
      const i=y*n+x;
      bytes[i*4]=T.clamp(128+(height[y*n+((x+1)&m)]-height[y*n+((x-1)&m)])*1640,0,255);
      bytes[i*4+1]=T.clamp(128+(height[((y+1)&m)*n+x]-height[((y-1)&m)*n+x])*1640,0,255);
    }
    const t=new G.DataTexture(bytes,n,n);
    t.wrapS=t.wrapT=G.RepeatWrapping;
    t.generateMipmaps=true; t.minFilter=G.LinearMipmapLinearFilter;t.magFilter=G.LinearFilter;t.needsUpdate=true;
    return t;
  }
  const shared=`
    uniform vec3 sun, zenith, middle, low, glow, haze, deep, shallow;
    uniform float time, biome;
    uniform sampler2D grain;
    float fb(vec2 p) { return texture2D(grain,p).b; }
    float sat(float t){ return clamp(t,0.,1.); }
    vec3 atmosphere(vec3 dir) {
      float a=max(dir.y,0.);
      float s=length(dir-sun);
      vec3 sky=mix(low,middle,smoothstep(.015,.33,a));
      sky=mix(sky,zenith,smoothstep(.18,.79,a));
      sky=mix(sky,glow,.57*exp(-s*2.4));
      return sky+vec3(1.,.69,.38)*(.21*exp(-s*6.)+.24*exp(-s*18.));
    }
    vec3 fogged(vec3 c,vec3 dir,float d) {
      float facing=pow(max(dot(dir,sun),0.),6.);
      float fog=1.-exp(-d*(.00094+.00048*facing));
      vec3 mist=mix(middle*.84+vec3(.07),haze,.18+.76*facing);
      mist+=vec3(.25,.13,.05)*exp(-length(dir-sun)*6.);
      return mix(c,mist,min(.94,fog));
    }
  `;
  const skyVertex=`
    varying vec3 ray;
    void main() {
      ray=position;
      gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
      gl_Position.z=gl_Position.w;
    }
  `;
  const skyFragment=shared+`
    varying vec3 ray;
    void main() {
      vec3 dir=normalize(ray); float sep=length(dir-sun);
      vec3 color=atmosphere(dir);
      vec2 plane=dir.xz/max(.028,dir.y+.055);
      vec2 q=plane*vec2(.082,.138)+vec2(.002*time,.41);
      float cover=fb(q*.71)*.67+fb(q*1.91)*.22+fb(q*5.3)*.11;
      float cloud=smoothstep(.442,.68,cover)*smoothstep(.018,.23,dir.y);
      float halo=exp(-sep*2.5);
      vec3 lit=mix(vec3(.99,.98,.99),low,.53)+vec3(.23,.13,.04)*halo;
      vec3 shade=mix(middle,glow,.29+.25*halo);
      float edge=fb(q*.71+vec2(0.,.019))-.54;
      vec3 cc=mix(lit,shade,smoothstep(-.07,.22,edge)*.92);
      color=mix(color,cc,cloud*.9);
      float cirrus=fb(plane*vec2(.048,.37)+vec2(.83,.009*time));
      color=mix(color,lit,.32*smoothstep(.46,.84,cirrus)*smoothstep(.05,.4,dir.y));
      color+=vec3(.68,.41,.14)*exp(-sep*14.)+vec3(.6,.38,.2)*exp(-sep*43.);
      color=mix(min(color,vec3(1.,.952,.87)),vec3(1.),1.-smoothstep(.0165,.0188,sep));
      gl_FragColor=vec4(color,1.);
    }
  `;
  const landVertex=`
    varying vec3 world, n;
    void main() {
      #ifdef USE_INSTANCING
        world=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
        n=normalize(mat3(instanceMatrix)*normal);
      #else
        world=(modelMatrix*vec4(position,1.)).xyz;
        n=-normal;
      #endif
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }
  `;
  const landFragment=shared+`
    varying vec3 world,n;
    uniform float farHill;
    void main() {
      if(world.y<-.09) discard;
      vec3 v=world-cameraPosition;
      float d=length(v); vec3 dir=v/d;
      vec3 norm=normalize(n);
      vec2 uv=vec2(world.x+world.z*.61,world.y-world.z*.24+world.x*.23);
      vec2 other=vec2(world.z-world.x*.42,world.y*.43+world.x*.81);
      float wide=mix(fb(uv*.0081),fb(other*.014),.48);
      float detail=fb(uv*.035)*.37+fb(uv*.123)*.23+fb(other*.089)*.40;
      float crag=wide*.6+detail*.4;
      vec2 bump=texture2D(grain,uv*.009).rg-.5;
      norm=normalize(norm+vec3(bump.x,bump.y,bump.y)*.63);
      float diff=max(0.,dot(norm,sun));
      float light=smoothstep(-.18,.2,dot(norm,sun));
      float y=world.y;
      float slope=norm.y+crag*.36;
      vec3 stone=mix(vec3(.10,.112,.148),vec3(.63,.565,.525),smoothstep(.26,.80,crag));
      vec3 forest=mix(vec3(.042,.104,.116),vec3(.235,.31,.203),crag);
      float grove=smoothstep(.44,.78,slope)*smoothstep(1.,7.,y)*(1.-smoothstep(38.,175.,y));
      vec3 albedo=mix(stone,forest,grove);
      float snowLine=(biome==1.?38.:188.)+wide*83.-farHill*54.;
      float snow=smoothstep(snowLine-65.,snowLine+33.,y)*smoothstep(.36,.76,slope+(y-snowLine)*.0011+detail*.25);
      albedo=mix(albedo,vec3(.87,.925,1.),snow);
      float ao=.46+.54*smoothstep(-1.,12.,y);
      vec3 color=albedo*(vec3(.44,.57,.74)*(.65+.35*norm.y)+glow*(.31*light+.99*diff))*ao;
      color+=vec3(.018,.038,.056);
      color*=.78+.3*smoothstep(.33,.61,detail);
      if(biome==2.) color*=vec3(.74,.65,.85);
      color=mix(color,vec3(.53,.65,.66),.63*(1.-smoothstep(.0,.5,y)));
      gl_FragColor=vec4(fogged(color,dir,d*(1.-farHill*.54)),1.);
    }
  `;
  const seaVertex=`
    uniform float time;
    varying vec3 world;
    varying vec4 screen;
    void main() {
      world=(modelMatrix*vec4(position,1.)).xyz;
      float x=world.x,z=world.z;
      float wave=.054*sin(x*.63+z*.91+time*1.65)+.075*sin(z*.7+x*.17-time*1.86)+.028*sin(z*1.6-x*.33+time*1.33);
      world.y+=wave*(1.-smoothstep(35.,120.,distance(world,cameraPosition)));
      screen=projectionMatrix*viewMatrix*vec4(world,1.);
      gl_Position=screen;
    }
  `;
  const seaFragment=shared+`
    uniform sampler2D reflection, shore;
    uniform vec3 hull;
    uniform float moving;
    varying vec3 world;
    varying vec4 screen;
    void main() {
      vec3 v=world-cameraPosition;
      float dist=length(v); vec3 ray=v/dist;
      vec2 p=world.xz;
      float z=-p.y;
      vec2 banks=texture2D(shore,vec2((z+200.)/6000.,.5)).rg;
      float bank=banks.y*72.-abs(p.x-(banks.x-.5)*128.);
      vec2 uv=p+vec2(0.,time*moving);
      vec2 a=texture2D(grain,uv*vec2(.014,.037)+vec2(time*.008,time*.025)).rg-.5;
      vec2 b=texture2D(grain,uv*vec2(.035,.091)+vec2(-time*.024,time*.039)+a*.004).rg-.5;
      vec2 c=texture2D(grain,uv*vec2(.119,.205)+vec2(time*.023,-time*.062)).rg-.5;
      vec2 slope=(a*.235+b*.165+c*.085)*vec2(.68,1.);
      slope.y+=.042*cos(p.y*.7+p.x*.17-time*1.86)+.027*cos(p.x*.63+p.y*.91+time*1.65);
      slope*=1.-.72*smoothstep(24.,230.,dist);
      vec3 n=normalize(vec3(slope.x,1.,slope.y));
      float fresnel=.044+.9*pow(1.-max(0.,dot(n,-ray)),4.);
      vec2 proj=screen.xy/screen.w*.5+.5;
      vec2 st=vec2(proj.x,1.-proj.y)+slope*vec2(.23,.61);
      vec3 reflected=texture2D(reflection,clamp(st,.002,.998)).rgb;
      vec3 halfDir=normalize(sun-ray);
      float nl=max(dot(halfDir,n),0.);
      float shine=pow(nl,460.)*1.43+pow(nl,91.)*.34;
      float strand=fb(p*.017+time*.008);
      float nearShore=1.-smoothstep(0.,13.,bank);
      float w=sat(.25+nearShore*.59+strand*.32+world.y*.9+slope.y*.7);
      vec3 color=mix(deep,shallow,w);
      color+=vec3(.0,.077,.092)*smoothstep(.08,.19,slope.y+world.y*.24);
      color*=.88+.12*smoothstep(0.,18.,bank);
      color=mix(color,reflected,sat(fresnel+.16));
      color+=mix(glow,vec3(1.,.94,.8),.55)*shine;
      float foam=(1.-smoothstep(.0,3.6,bank+sin(z*1.1+time)*.64-1.3*strand))*smoothstep(.34,.7,fb(p*.26+time*.035));
      color=mix(color,vec3(.88,.96,.95),foam*.79);
      vec2 under=p-hull.xz;
      float ao=exp(-.4*dot(under*vec2(1.,.6),under*vec2(1.,.6)));
      color*=1.-.73*sqrt(ao)*(1.-smoothstep(0.,3.,hull.y));
      gl_FragColor=vec4(fogged(color,ray,dist*.68),1.);
    }
  `;
  function uniforms() {
    const map={time:0,biome:0,sun:new G.Vector3(),grain:texture(),reflection:null,hull:new G.Vector3(),moving:0,shore:null};
    for (const k of ['zenith','middle','low','glow','deep','shallow','haze']) map[k]=new G.Color();
    return Object.fromEntries(Object.entries(map).map(([k,value])=>[k,{value}]));
  }
  function lighting(u,path) {
    u.biome.value=path.id;
    u.sun.value.set(...path.sun).normalize();
    ['zenith','middle','low','glow','deep','shallow','haze'].forEach((key,i)=>{
      u[key].value.setHex(parseInt([...path.sky,...path.water,path.fog][i],16),G.LinearSRGBColorSpace);
    });
    const banks=new Uint8Array(4096*4);
    for(let i=0;i<4096;i++) {
      const s=(i+.5)/4096*6000-200;
      banks[i*4]=Math.round((path.center(s)/128+.5)*255);
      banks[i*4+1]=Math.round(path.width(s)/72*255);
    }
    if(u.shore.value) u.shore.value.dispose();
    const t=u.shore.value=new G.DataTexture(banks,4096,1);
    t.magFilter=t.minFilter=G.LinearFilter;
    t.needsUpdate=true;
  }
  Object.assign(T,{gridNoise,uniforms,lighting,shaders:{shared,skyVertex,skyFragment,landVertex,landFragment,seaVertex,seaFragment}});
})(Tide,THREE);
