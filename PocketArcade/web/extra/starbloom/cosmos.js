'use strict';
const SB=(()=>{
  const T=THREE,V=T.Vector3,TAU=Math.PI*2;
  const R=(seed)=>()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const unit=(x,z)=>((Math.imul(x,374761393)^Math.imul(z,668265263))>>>0);
  function canvas(w,h){
    const b=document.createElement('canvas');b.width=w;b.height=h;return b.getContext('2d');
  }
  function map(c){
    const t=new T.CanvasTexture(c.canvas);t.colorSpace=T.SRGBColorSpace;return t;
  }
  function haze(){
    const c=canvas(128,128),g=c.createRadialGradient(64,64,0,64,64,64);
    [[0,1],[.09,.89],[.22,.43],[.44,.145],[.72,.048],[1,0]].forEach(([x,a])=>g.addColorStop(x,'rgba(255,255,255,'+a+')'));
    c.fillStyle=g;c.fillRect(0,0,128,128);return map(c);
  }
  const glint=haze();
  function glow(color,x,y,z,r,power=1){
    const sprite=new T.Sprite(new T.SpriteMaterial({color,map:glint,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:power,fog:false}));
    sprite.scale.setScalar(r);sprite.position.set(x,y,z);
    return sprite;
  }
  function starfield(group,rng,count){
    const pos=[],col=[],sz=[];
    for(let i=0;i<count;i++){
      let x=rng()*2-1,y=rng()*2-1,z=rng()*2-1;
      const len=Math.hypot(x,y,z);if(len>1||len<.01)continue;
      const r=280+rng()*30;
      pos.push(r*x/len,r*y/len,r*z/len);
      col.push(...(i%8===0?[1,.79,.5]:i%3===0?[.47,.84,1]:[.86,.9,1]));
      sz.push(.5+Math.pow(rng(),10)*3.5);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('tint',new T.Float32BufferAttribute(col,3));
    g.setAttribute('size',new T.Float32BufferAttribute(sz,1));
    const m=new T.ShaderMaterial({uniforms:{time:{value:0},density:{value:1}},
      vertexShader:`attribute vec3 tint;attribute float size;
      uniform float time,density;varying vec3 rgb;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        float a=.71+.26*sin(time*.9+position.x*112.);
        gl_PointSize=max(1.,size*density*(.8+.34*a));
        rgb=tint*a;
      }`,
      fragmentShader:`varying vec3 rgb;void main(){
        float d=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(rgb,(1.-smoothstep(.15,1.,d))*.91);
      }`,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending
    });
    const stars=new T.Points(g,m);stars.renderOrder=-9;group.add(stars);
    return m.uniforms;
  }
  function noiseTexture(){
    const random=R(471),s=256,d=new Uint8Array(s*s*4);
    for(let i=0;i<d.length;i++)d[i]=random()*255;
    const t=new T.DataTexture(d,s,s);t.wrapS=t.wrapT=T.RepeatWrapping;
    t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t;
  }
  const noise=noiseTexture();
  const atmos=`
    uniform sampler2D noiseMap;
    float cloud(vec2 p){
      float a=.55,s=0.;
      for(int i=0;i<6;i++){
        s+=texture2D(noiseMap,p/256.).r*a;
        p=mat2(1.66,1.28,-1.28,1.66)*p+1.56;a*=.49;
      }
      return s;
    }
  `;
  function universe(scene){
    const sky=new T.Group();scene.add(sky);
    const uniforms={noiseMap:{value:noise},season:{value:0}};
    const dome=new T.Mesh(new T.SphereGeometry(340,40,24),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,uniforms,
      vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:atmos+`
        varying vec3 p;uniform float season;
        void main(){
          vec3 v=normalize(p);
          vec2 q=vec2(atan(v.x,-v.z),asin(v.y));
          vec2 uv=vec2(q.x*.82,q.y)*3.5;
          float n=cloud(uv+vec2(32.,131.));
          float m=cloud(uv*3.+vec2(n*2.6,n*1.7));
          float lane=abs(v.y-.46-.3*v.x-.16*sin(v.z*3.)+.22*(n-.5));
          float dust=exp(-lane*6.2)*pow(max(.0,m*.82+n*.4),3.4);
          float wisps=exp(-lane*2.8)*max(0.,n-.24);
          vec3 base=vec3(.018,.028,.108)+vec3(.034,.034,.067)*m;
          vec3 color=base+mix(vec3(.28,.22,.73),vec3(.05,.71,.86),smoothstep(.32,.68,n+season*.05))*wisps;
          color+=mix(vec3(.49,.85,1.),vec3(1.,.53,.91),clamp(.45-v.x*.76,0.,1.))*dust*1.45;
          color+=vec3(.18,.09,.25)*exp(-abs(v.y-.23)*3.3)*pow(m,2.);
          vec3 ray=normalize(vec3(-.59,.08,-1.));
          float halo=pow(max(0.,dot(v,ray)),10.);
          color+=vec3(.46,.20,.19)*halo*.54;
          float arm=abs(v.y+.51-.32*v.x+.19*sin(3.*v.z)+.25*(m-.45));
          color+=mix(vec3(.14,.41,.84),vec3(.74,.33,.62),m)*pow(n,2.)*exp(-arm*4.)*1.63;
          color+=vec3(.3,.19,.11)*pow(max(.0,dot(v,ray)),160.);
          gl_FragColor=vec4(color,1.);
        }`}));
    dome.renderOrder=-12;sky.add(dome);
    const stars=starfield(sky,R(428),37000);
    const planet=new T.Group();sky.add(planet);
    const sphere=new T.Mesh(new T.SphereGeometry(1,64,40),new T.ShaderMaterial({
      uniforms:{noiseMap:{value:noise}},
      vertexShader:`varying vec3 n,v;void main(){n=normal;v=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:atmos+`
        varying vec3 n,v;
        void main(){
          vec3 N=normalize(n);
          float d=clamp(dot(N,normalize(vec3(1.,-.42,-.1)))+.13,0.,1.);
          float rim=pow(1.-abs(normalize(v).z),2.);
          float w=cloud(N.xy*6.);
          float y=N.y+w*.056;
          float stripe=cloud(vec2(N.z*4.,y*31.))-.45;
          vec3 col=mix(vec3(.12,.133,.325),vec3(.98,.73,.85),pow(d,.73));
          col+=stripe*vec3(.38,.31,.31)*(.25+d)+vec3(.022)*sin(y*160.);
          col+=vec3(.36,.49,.65)*rim;
          gl_FragColor=vec4(col,1.);
        }`}));
    planet.add(sphere);
    const rings=new T.Mesh(new T.RingGeometry(1.18,2.05,170),new T.ShaderMaterial({
      transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`varying vec2 loc;void main(){loc=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 loc;void main(){
        float r=length(loc);
        float d=smoothstep(1.18,1.4,r)*(1.-smoothstep(1.61,2.05,r));
        float s=.72+.14*sin(320.*r)+.08*sin(719.*r);
        if(r>1.63&&r<1.69||r>1.43&&r<1.46) s*=.05;
        gl_FragColor=vec4(.99,.82,.9,s*d*.43);
      }`
    }));
    rings.rotation.x=1.53;planet.add(rings);planet.rotation.z=.36;
    planet.add(glow(0x878dff,0,0,-.4,4.6,.74));
    sky.add(glow(0xffd78a,-110,18,-180,55,.65));
    const moon=new T.Mesh(new T.SphereGeometry(2.7,24,16),new T.MeshBasicMaterial({color:0xffe6c8,fog:false}));
    sky.add(moon);moon.position.set(-110,18,-180);
    const sun=new T.DirectionalLight(0xffdfcd,2.5);sun.position.set(-17,34,-40);
    const blue=new T.DirectionalLight(0x79aaff,1.04);blue.position.set(10,10,24);
    scene.add(new T.HemisphereLight(0xdfecff,0x5a458b,1.18),sun,blue);
    const motes=[];
    for(let i=0;i<16;i++){
      const a=i*.53,star=glow(i%2===0?0xf3efff:0x69f4ff,150*Math.cos(a),23+i*8%118,150*Math.sin(a),6+(i%4)*3,.78);
      sky.add(star);motes.push(star);
    }
    return function(cam,time,pixel,biome){
      sky.position.copy(cam.position);
      const portrait=cam.aspect<1;
      planet.position.set(portrait?-27:-67,portrait?64:57,-129);
      planet.scale.setScalar(portrait?10.6:15.6);
      uniforms.season.value=biome;
      stars.time.value=time;stars.density.value=pixel;
      motes.forEach((s,i)=>s.material.opacity=.48+Math.sin(time*.75+i)*.36);
    };
  }
  function wordmark(){
    const c=canvas(2048,420);
    c.textAlign='center';c.textBaseline='middle';
    c.font='italic 252px Georgia, "Times New Roman", serif';
    const phrase='Etherealnymph';
    c.shadowColor='#f5bbee';c.shadowBlur=54;
    c.fillStyle='#fff4da';c.fillText(phrase,1024,205);
    c.shadowBlur=14;c.fillText(phrase,1024,205);
    c.shadowBlur=0;c.fillStyle='#fffbef';c.fillText(phrase,1024,205);
    c.strokeStyle='#fff2c9';c.lineWidth=2;c.beginPath();
    c.moveTo(463,366);c.quadraticCurveTo(986,334,1560,363);c.stroke();
    const m=new T.MeshBasicMaterial({map:map(c),transparent:true,depthWrite:false,fog:false,side:T.DoubleSide});
    const label=new T.Mesh(new T.PlaneGeometry(1,420/2048),m);label.renderOrder=2;
    return label;
  }
  return {T,V,TAU,R,unit,clamp,canvas,map,glow,glint,noise,universe,wordmark};
})();
