/* Local, seamless cloud and wave fields. All shader outputs use display RGB. */
(function () {
  'use strict';
  const MW = window.MW;
  function texture(data,size,repeat) {
    const t = new THREE.DataTexture(data,size,size);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    if (repeat) t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.needsUpdate=true;
    return t;
  }

  function skyNoise() {
    if (MW.cloudTexture) return MW.cloudTexture;
    const size=512, random=MW.rng(817), values=new Float32Array(size*size);
    const pixels=new Uint8Array(size*size*4);
    for(let n=8;n<=256;n*=2) {
      const v=Float32Array.from({length:n*n},random), f=n/size;
      const w=0.451*Math.pow(8/n,0.81);
      for(let j=0;j<size;j++) {
        const y=Math.floor(j*f), b=y*n, c=(y+1)%n*n, fy=MW.smoothstep(j*f-y);
        for(let i=0;i<size;i++) {
          const x=Math.floor(i*f), nx=(x+1)%n, fx=MW.smoothstep(i*f-x);
          values[j*size+i]+=w*MW.lerp(MW.lerp(v[b+x],v[b+nx],fx),MW.lerp(v[c+x],v[c+nx],fx),fy);
        }
      }
    }
    for(let k=0;k<values.length;k++) {
      const y=k&~511,x=k&511;
      const dx=values[y+((x+1)&511)]-values[y+((x+511)&511)];
      const dy=values[(k+512)%values.length]-values[(k+values.length-512)%values.length];
      pixels[k*4]=values[k]*255;
      pixels[k*4+1]=MW.clamp(128+dx*3000,0,255);
      pixels[k*4+2]=MW.clamp(128+dy*3000,0,255);
      // Pack the sample facing the sunlight beside the noise and wave derivatives.
      pixels[k*4+3]=values[((y-5120)&(size*size-1))+((x+6)&511)]*255;
    }
    MW.cloudTexture=texture(pixels,size,true);
    return MW.cloudTexture;
  }

  function coastTexture(coast) {
    const { size,step }=MW.coastGrid;
    const pixels=new Uint8Array(size*size*4), d=coast.data;
    for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
      const k=j*size+i;
      let shade=0;
      for(let s=1; s<51 && i+s<size && j>=s*0.5; s+=1+(s>>3)) {
        const diff=d[k+s-Math.floor(s*0.5)*size]-Math.max(d[k],0)-s*step*0.88;
        shade=Math.max(shade,diff/(4+0.55*s));
      }
      pixels[k*4]=MW.clamp(128+d[k]*3,0,255);
      pixels[k*4+1]=255*Math.min(shade,1);
      pixels[k*4+3]=255;
    }
    return texture(pixels,size,false);
  }

  const clouds=`
    uniform sampler2D air;
    uniform float seconds;
    vec3 clouds(vec3 dir,vec3 sky,float power){
      if(dir.y<=-.012)return sky;
      vec2 p=dir.xz/(max(dir.y,0.)+.20)*.25;
      p+=vec2(seconds*.0008,0.);
      vec2 vLight=texture2D(air,p).ra;
      float b=texture2D(air,p*2.6+.17).r;
      float v=vLight.x*.74+b*.26;
      float edge=smoothstep(.423,.55,v)*smoothstep(-.012,.095,dir.y);
      float light=vLight.y;
      vec3 color=mix(vec3(.59,.74,.88),vec3(1.,.994,.94),smoothstep(-.02,.15,v-light+.09));
      return mix(sky,color,edge*power);
    }
  `;
  const vertexShader=`
    varying vec3 vPos;
    varying vec3 vNormalW;
    void main(){
      vPos=(modelMatrix*vec4(position,1.)).xyz;
      vNormalW=normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`;
  const common=`
    varying vec3 vPos;
    varying vec3 vNormalW;
    uniform vec3 sun;
    uniform sampler2D atlas;
    uniform vec3 plane;
    uniform float evening;
    vec2 coast(vec2 pos) { return texture2D(atlas,(pos+2.)/2304.+.5).rg; }
    vec3 haze(vec3 col, float d) {
      float f=1.-exp(-pow(d*.00091,1.55));
      return mix(col,mix(vec3(.69,.865,.97),vec3(1.,.72,.6),evening),f);
    }
    float shade(vec3 pos) {
      vec2 dist=pos.xz-plane.xz+(plane.y-pos.y)*sun.xz/sun.y;
      float s=exp(-dot(dist,dist)/max(7.,plane.y*.72))*(1.-smoothstep(0.,100.,plane.y-pos.y));
      return (1.-s*.42)*(1.-coast(pos.xz).g*.35);
    }`;
  function materials(coast) {
    const atlas=coastTexture(coast);
    const uniforms={
      seconds:{value:0}, air:{value:skyNoise()}, atlas:{value:atlas},
      sun:{value:new THREE.Vector3(1,.88,-.5).normalize()},
      plane:{value:new THREE.Vector3()}, evening:{value:0}
    };
    const shader=fragmentShader=>new THREE.ShaderMaterial({vertexShader,uniforms,fragmentShader:common+fragmentShader});
    const sky=shader(clouds+`
      void main(){
        vec3 dir=normalize(vPos-cameraPosition);
        float h=pow(max(0.,dir.y),.48);
        vec3 horizon=mix(vec3(.79,.94,1.),vec3(1.,.69,.48),evening);
        vec3 zenith=mix(vec3(.045,.34,.72),vec3(.14,.19,.47),evening);
        vec3 col=mix(horizon,zenith,smoothstep(0.,.87,h));
        col=clouds(dir,col,1.);
        float sd=max(dot(dir,sun),0.);
        col+=vec3(1.,.82,.52)*(.35*pow(sd,12.)+.4*pow(sd,90.)+2.*pow(sd,2700.));
        gl_FragColor=vec4(col,1.);
      }`);
    sky.side=THREE.BackSide; sky.depthWrite=false;
    const land=shader(`
      uniform sampler2D air;
      void main(){
        vec3 n=normalize(vNormalW);
        vec2 uv=(vPos.xz+vPos.y*vec2(.52,-.7));
        vec3 grain=texture2D(air,uv/86.).rgb;
        float f=texture2D(air,uv/187.).r;
        float moss=smoothstep(.53,.81,n.y+(grain.r-.5)*.62);
        float diffuse=max(dot(n,sun)+.14*(grain.g-.5),0.);
        vec3 rock=mix(vec3(.31,.34,.37),vec3(.93,.86,.72),grain.r*.72+f*.49);
        vec3 green=mix(vec3(.035,.27,.15),vec3(.69,.82,.24),f*1.6-.38);
        vec3 color=mix(rock,green,moss);
        color=mix(vec3(.97,.84,.59),color,smoothstep(1.,6.,vPos.y+grain.r*2.));
        color=mix(color,vec3(.93,.96,1.),smoothstep(134.,159.,vPos.y+f*41.+n.y*13.-27.));
        vec3 light=vec3(.44,.57,.7)+diffuse*vec3(.84,.66,.46);
        light*=mix(vec3(1.),vec3(1.04,.77,.65),evening);
        color=color*light*shade(vPos)+vec3(.025,.052,.075);
        gl_FragColor=vec4(haze(color,distance(cameraPosition,vPos)),1.);
      }`);
    const ocean=shader(`
      uniform sampler2D air;
      uniform float seconds;
      void main(){
        vec2 p=vPos.xz;
        vec3 V=cameraPosition-vPos;
        float d=length(V);
        V/=d;
        float t=seconds;
        vec3 a=texture2D(air,p*vec2(.004,.009)+vec2(t*.007,-.009*t)).rgb;
        vec3 b=texture2D(air,p*vec2(.011,.024)-vec2(t*.012,.007*t)).rgb;
        vec2 waves=(a.gb+b.bg-1.)*(.28+.3*(1.-smoothstep(0.,190.,d)));
        vec3 N=normalize(vec3(waves.x,1.,waves.y));
        float depth=(.502-coast(p).x)*85.;
        float glint=max(dot(normalize(V+sun),N),0.);
        float fresnel=.045+.74*pow(1.-clamp(dot(V,N),0.,1.),3.);
        vec3 deep=mix(vec3(.032,.24,.46),vec3(.025,.51,.67),a.r*.8+b.r*.35);
        vec3 col=mix(vec3(.17,.87,.80),deep,smoothstep(2.,39.,depth+(a.r-.5)*17.));
        col=mix(col,vec3(.67,.88,.99),fresnel);
        col*=shade(vPos);
        col=mix(col,col*vec3(.8,.57,.72)+vec3(.14,.025,.065),evening);
        float surf=depth+(b.r-.5)*7.+sin(t*1.32+p.x*.18+p.y*.23)*1.4;
        col=mix(col,vec3(.87,1.,.99),.83*(1.-smoothstep(-.8,2.9,surf)));
        col+=vec3(1.,.92,.74)*(pow(glint,92.)*.46+pow(glint,635.)*1.65);
        gl_FragColor=vec4(haze(col,d*.85),1.);
      }`);
    return {uniforms,sky,land,ocean};
  }

  MW.Air={skyNoise,clouds,materials};
})();
