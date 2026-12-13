(function(E,T,I){
  'use strict';
  const {sin,cos,abs,PI,pow,max,min}=Math;
  function texture(n,paint){
    const c=document.createElement('canvas');c.width=c.height=n;
    paint(c.getContext('2d'),n);
    const t=new T.CanvasTexture(c);
    t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
  }
  function surface(seed,stone=false){
    const rand=E.random(seed);
    return texture(512,(ctx,n)=>{
      ctx.fillStyle='#d5d4d0';ctx.fillRect(0,0,n,n);
      if(stone){
        for(let j=0;j<16;j++)for(let i=-1;i<8;i++) {
          const x=64*i+32*(j%2),y=32*j;
          ctx.fillStyle='hsl(36,6%,'+(72+rand()*22)+'%)';ctx.fillRect(x,y,64,32);
          ctx.fillStyle='#685e54';ctx.fillRect(x,y,64,2);ctx.fillRect(x,y,2,32);
          ctx.fillStyle='#fff9';ctx.fillRect(x+2,y+2,62,1);
        }
      }
      for(let j=0;j<42000;j++) {
        const r=j<1500?rand()*23:rand()*3;
        ctx.fillStyle=rand()>.48?'#443532'+(r>3?'09':'38'):'#ffffff'+(r>3?'0b':'4a');
        ctx.fillRect(rand()*n,rand()*n,r,r*.66);
      }
    });
  }
  const round16=n=>Math.round(n/16)*16;
  function atmosphere(scene) {
    const sky=new T.HemisphereLight(0xfff3e0,0x98816d,1),sun=new T.DirectionalLight(0xffd39a,2);
    sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
    Object.assign(sun.shadow.camera,{left:-76,right:76,bottom:-76,top:76,near:1,far:300});
    sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00023;sun.shadow.normalBias=.038;
    scene.add(sky,sun,sun.target);
    const fog=scene.fog=new T.FogExp2(0xffdda8,.006);
    const u={sun:{value:new T.Vector3()},day:{value:1},dusk:{value:1},wet:{value:0},clock:{value:0}};
    const mat=new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,uniforms:u,
      vertexShader:`varying vec3 dir;
        void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position.z=gl_Position.w;}`,
      fragmentShader:`varying vec3 dir;
      uniform vec3 sun;uniform float day,dusk,wet,clock;
      float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
      float noise(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 i=floor(p);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
      void main(){
        vec3 d=normalize(dir);float h=max(0.,d.y),dx=length(d-sun);
        vec3 high=mix(vec3(.18,.41,.62),vec3(.32,.35,.46),dusk);
        vec3 low=mix(vec3(.88,.93,.98),vec3(1.,.74,.48),dusk);
        low=mix(low,vec3(.67,.72,.76),wet);
        high=mix(high,vec3(.26,.32,.4),wet);
        vec3 a=mix(low,high,pow(min(h*1.38,1.),.65));
        vec2 st=d.xz/(h+.08)*1.65+vec2(clock*.013,0.);
        float cloud=noise(st)*.51+noise(st*2.2)*.25+noise(st*4.4)*.14+noise(st*9.)*.07+noise(st*17.)*.03;
        a=mix(a,mix(low*1.2,high*.88,smoothstep(.43,.85,cloud)),smoothstep(.42-wet*.26,.66,cloud)*smoothstep(.0,.15,h));
        a+=vec3(1.,.63,.28)*exp(-dx*5.)*.82*(1.-wet);
        a=mix(vec3(.042,.078,.15)+.12*exp(-h*5.),a,day);
        a+=vec3(.65,.82,1.)*(1.-day)*step(.998,hash(floor(d.xy*680.)))*smoothstep(.06,.3,h);
        a+=(1.-wet)*vec3(1.,.91,.7)*(1.-smoothstep(.033,.035,dx));
        gl_FragColor=vec4(a,1.);
      }`
    });
    const dome=new T.Mesh(new T.SphereGeometry(1,32,20),mat);dome.renderOrder=-100;dome.frustumCulled=false;scene.add(dome);
    const a=new T.Color(),b=new T.Color(),c=new T.Color();
    return (hour,wet,t,p)=>{
      const elevation=sin((hour-6)*PI/12),day=E.clamp((elevation+.18)*3.6,0,1);
      const dusk=E.clamp(1.56-abs(elevation)*2,0,1)*day;
      const dir=u.sun.value.set(-cos(hour*PI/12)*.59,abs(elevation)*.69,-.9).normalize();
      sun.position.copy(dir).multiplyScalar(145);sun.position.y=max(sun.position.y,29);
      sun.target.position.set(round16(p.x),round16(p.y),round16(p.z));
      sun.position.add(sun.target.position);u.clock.value=t;u.wet.value=wet;u.day.value=day;u.dusk.value=dusk;
      fog.color.copy(a.set(0x344968).lerp(b.set(0xc9d7e1).lerp(c.set(0xffc68c),dusk*(1-wet)),day));
      fog.density=.0062+wet*.006;
      sun.color.copy(a.set(0xa9ccff).lerp(b.set(0xfff4dd).lerp(c.set(0xffb165),dusk),day));
      sky.color.copy(a.set(0x779ace).lerp(b.set(0xe3edff),day));
      sky.groundColor.copy(a.set(0x415078).lerp(b.set(0xba9985),day));
      sky.intensity=.59+day*.81;sun.intensity=(.35+2.03*day)*(1-wet*.73);
    };
  }
  function pineGeometry(rand,style,id,count=98){
    const snowy=style==='snow';
    const pine=new I.Batch();
    pine.cyl(0,.36,0,.015,.028,.74,0x493c30,6);
    const needles=[],tones=[];
    for(let i=0;i<count;i++){
      const t=i/count,a=i*2.399,r=(1-t)*(.13+rand()*.14)+.012,y=.27+t*.72;
      const tint=new T.Color(snowy&&i%3===1?0xe1e8ed:style==='red'?0xb44421:style==='gold'&&id?0xcc8630:0x30513c);
      for(let j=-1;j<=1;j++){
        const dir=a+j*.38,dx=sin(dir),dz=cos(dir),w=r*(.18+rand()*.37),h=y+rand()*.045;
        needles.push(0,y+.115,0,r*dx+w*dz,h,r*dz-w*dx,r*dx*1.12,h-rand()*.09,r*dz*1.12);
        for(const f of [1.55,.54,1.03])tones.push(tint.r*f,tint.g*f,tint.b*f);
      }
    }
    pine.p.push(...needles);pine.c.push(...tones);
    const start=pine.n.length/3;
    for(let i=0;i<needles.length/3;i++){pine.n.push(0,1,0);pine.idx.push(start+i);}
    return pine.geo();
  }
  function build(scene,game,edgeColor) {
    const {map}=game,id=game.city.template??game.id,{height,road}=map,rand=E.random(game.city.seed+137);
    const style=game.field?'forest':game.city.style;
    const snowy=style==='snow',water=style==='water'||style==='coast';
    const soil=surface(131),brick=surface(821,true);
    function mesh(geo,material,shadows=true){
      const o=new T.Mesh(geo,material);scene.add(o);o.castShadow=shadows;o.receiveShadow=true;return o;
    }
    const field=game.field;
    const ground=(field?new T.PlaneGeometry(800,640,400,320):new T.PlaneGeometry(160,160,240,240)).rotateX(-PI/2);
    const {position:p,uv}=ground.attributes,colors=[];
    const path=new T.Color(snowy?0xb4aaaa:water?0xa39d94:0xc39e78);
    const grass=new T.Color(snowy?0xe2ecf7:water?0x779469:style==='forest'?0x70894b:style==='red'?0xb2724b:0xb08c50);
    const tc=new T.Color();
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),y=field?map.relief(x,z):height(x,z);
      const d=field?map.path(x,z):abs(x-road(z)),edge=E.clamp((d-4.4+rand()*.9)*.55,0,1);
      p.setY(i,y);uv.setXY(i,x*.22,z*.22);
      tc.copy(path).lerp(grass,edge);
      const shade=.9+rand()*.15+sin(x*.4)*cos(z*.55)*.09+sin(x*3.8)*.035;
      if(y<-1.2)tc.multiplyScalar(.55);
      if(!field&&z<0&&d>5&&!snowy)tc.lerp(path,.69);
      if(field&&y>19)tc.lerp(new T.Color(y>64?0xe1e6e6:0x887761),min(1,(y-19)*.053));
      if(d<5&&abs(d-1.8)<.39)tc.multiplyScalar(.77);
      tc.multiplyScalar(shade);
      const inset=field?min(400-abs(x),320-abs(z)):80-max(abs(x),abs(z));
      if(inset<15)edgeColor(tc,x,z,y,(1-inset/15)**2);
      colors.push(tc.r,tc.g,tc.b);
    }
    // The adjoining stream grid uses four-metre edges. Match all intermediate
    // vertices to those same straight edges to prevent daylight through cracks.
    const nx=ground.parameters.widthSegments,nz=ground.parameters.heightSegments,stride=field?2:6;
    function stitch(start,step,n){
      for(let i=0;i<n;i+=stride){
        const k=start+i*step,first=p.getY(k),last=p.getY(k+stride*step);
        for(let j=1;j<stride;j++)p.setY(k+j*step,first+(last-first)*j/stride);
      }
    }
    stitch(0,1,nx);stitch(nz*(nx+1),1,nx);stitch(0,nx+1,nz);stitch(nx,nx+1,nz);
    ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals();
    mesh(ground,new T.MeshStandardMaterial({vertexColors:true,map:soil,bumpMap:soil,bumpScale:.076,roughness:water?.44:.88}),false);
    let ripples;
    if(water) {
      const river=new T.PlaneGeometry(160,160).rotateX(-PI/2);
      ripples=surface(392);
      ripples.repeat.set(field?285:24,field?260:16);
      const waterMat=new T.MeshPhongMaterial({color:0x46888a,specular:0xd7f8ff,shininess:27,bumpMap:ripples,bumpScale:.16});
      mesh(river,waterMat,false).position.y=field?0:-1.97;
    }
    const b=new I.Batch(),stone=new I.Batch(),light=new I.Batch(),wood=0x603326;
    const red=field?0x853327:[0x922d24,0x28635f,0x385881,0x456344,0x4c345d][id%5];
    const tile=snowy?0xcecdca:water?0x3a5057:style==='red'?0x7c3524:style==='forest'?0x284b3c:0x3e4246;
    function roof(x,y,z,w,d,h,fancy) {
      // Sample each slope independently so eave corners curve up above the ridge ends.
      const point=(face,s,v)=>{
        const rx=(1-v)*w*.5,rz=(1-v)*d*.5,crest=v*w*.24;
        const xx=face<2?s*(rx+crest):(face===2?-1:1)*(rx+crest);
        const zz=face<2?(face?-1:1)*rz:s*rz;
        return [x+xx,y+h*(v*v*.52+v*.48+pow(abs(s),4)*(1-v)*.22),z+zz];
      };
      for(let f=0;f<4;f++){
        const segments=fancy?16:8,g=new T.PlaneGeometry(1,1,segments,4),p=g.attributes.position;
        for(let i=0;i<p.count;i++)p.setXYZ(i,...point(f,p.getX(i)*2,p.getY(i)+.5));
        g.computeVertexNormals();
        b.add(g,tile,0,0,0);
        for(let j=0;j<segments;j++){
          const s=j*2/segments-1;
          b.line(...point(f,s,0),...point(f,s+2/segments,0),.092,fancy?0xc88c49:0x312e2d,4);
          if(fancy&&f<2)for(let k=0;k<2;k++)b.line(...point(f,s,k/2),...point(f,s,(k+1)/2),.048,0x6d6961,4);
        }
        if(f<2)for(const s of [-1,1]) {
          const end=point(f,s,0);
          b.line(...end,...point(f,s,1),.126,0x806141,6);
          if(fancy)b.line(...end,end[0]+s*.47,end[1]+.76,end[2],.13,0xbd8244,5);
        }
      }
      b.box(x,y+h,z,w*.53,.27,.34,0x886540);
      for(const s of [-1,1])b.line(x+s*w*.25,y+h,z,x+s*(w*.25+.53),y+h+.48,z,.13,0xae8149);
    }
    function building(x,y,z,width,depth,floors,fancy=false,residential=false) {
      for(let i=0;i<floors;i++){
        const w=width-i*1.2,d=depth-i*.9,wall=water&&!fancy?0xd2cfbc:0x694033;
        const entrance=residential&&i===0;
        if(entrance)E.houseShell(b,x,y,z,w,d,wall);
        else{
          b.box(x,y+1.2,z,w,3.8,d,wall);
          b.box(x,y+.2,z,w+.75,.48,d+.75,0x594b41);
        }
        for(const s of [-1,1]){
          const n=Math.round(w/1.9);
          for(let k=0;k<=n;k++) {
            const col=x+w*(k/n-.5);
            if(!entrance||Math.abs(col-x)>1.24)b.box(col,y+1.78,z+s*d/2,.19,3.35,.29,fancy?red:wood);
            if(k===n)continue;
            const cx=col+w/n*.5;
            if(entrance&&Math.abs(cx-x)<2.1)continue;
            const face=d*.5+(entrance?.13:0);
            light.box(cx,y+1.9,z+s*(face+.04),w/n*.63,1.35,.06,rand()>.32?0xffaf52:0x5d4033);
            b.box(cx,y+1.9,z+s*(face+.09),.09,1.5,.07,wood);
            b.box(cx,y+1.8,z+s*(face+.09),w/n,.11,.07,wood);
          }
          b.box(x+s*w/2,y+1.78,z,.2,3.35,.28,red);
          if(fancy)for(const dir of [-1,1]){
            const a=x+dir*(w*.5+.43),l=z+s*(d*.5+.55);
            b.line(a,y+3.19,l,a,y+2.23,l,.045,wood);
            light.ell(a,y+2.12,l,.34,.56,.34,0xff6423,9);
            b.box(a,y+1.43,l,.114,.33,.1,0xea9526);
          }
        }
        b.box(x,y+3,z,w+1.8,.35,d+1.8,0x3c2720);
        roof(x,y+3.12,z,w+3.7,d+3.7,i===floors-1?2.35:1.72,fancy);
        y+=4.15;
      }
    }
    function landmark({x,z}){
      const y=height(x,z),gold=0xe5a848,ink=0x333843;
      const rim=(r,tilt=0,col=gold)=>b.add(new T.TorusGeometry(r,.18,9,48),col,x,y+5,z,tilt,0,0);
      const pillar=(a,h,r,c)=>b.cyl(x+a,y+h*.5,z,r,r*1.1,h,c,14);
      b.box(x,y+.12,z,6.2,.45,5.6,0x625a4d);
      switch(id){
        case 0:
        case 8:
          for(const s of [-1,1])pillar(2.7*s,7.6,.2,red);
          roof(x,y+7,z,7.8,5,1.65,true);
          if(id===0){
            b.cyl(x,y+4.15,z,2.2,2.2,2.44,red,32,PI/2);
            b.cyl(x,y+4.15,z+1.26,2,2,.1,0xe1bf86,32,PI/2);
            for(let j=0;j<18;j++)b.ell(x+cos(j*.35)*1.86,y+4.15+sin(j*.35)*1.86,z+1.36,.09,.09,.09,gold,8);
          }else{
            b.line(x,y+7,z,x,y+5.8,z,.15,ink);
            b.cyl(x,y+4,z,1.22,1.82,3.9,0x977348,24);
            for(const h of [2,2.5,5])b.cyl(x,y+h,z,2-h*.1,2-h*.1,.15,gold,24);
          }
          break;
        case 1:
          rim(4,0,wood);rim(3.5,0,wood);pillar(0,5,.31,wood);
          for(let j=0;j<16;j++){
            const a=j*PI/8;
            b.line(x,y+5,z,x+cos(a)*4,y+5+sin(a)*4,z,.115,wood);
            b.box(x+cos(a)*4,y+5+sin(a)*4,z,.27,1.03,1.55,0xb2753a,0,0,a);
          }
          break;
        case 2:
        case 5:
        case 6:
          for(let j=-4;j<=4;j++){
            const h=12-abs(j)*1.75+rand()*2;
            b.cyl(x+j*.76,y+h*.5,z+sin(j*8),id===5?.65:.08,1.12,h,
              id===5?0xad5232:id===6?0x93ccdf:0xb8e8fc,6,0,0,-j*.067);
          }
          break;
        case 3:building(x,y,z,4,4,2,true);break;
        case 4:
        case 18:
          pillar(0,2,1.69,ink);rim(3.6);rim(3.4,.82);rim(3.35,-.86);
          light.ell(x,y+5,z,1.4,1.4,1.4,id===4?0x80deff:0xffcc72,24);
          if(id===18)for(let j=0;j<18;j++)light.ell(x+3.6*cos(j*.35),y+5+3.6*sin(j*.35),z,.23,.33,.23,0xff6a28,8);
          break;
        case 7:
          for(const s of [-1,1])pillar(s*2.6,8,.29,red);
          for(const h of [5.2,6.6,8]){b.box(x,y+h,z,8,.34,.52,gold);roof(x,y+h+.15,z,8,2,.85,true);}
          break;
        case 9:
          b.ell(x,y+.75,z,3.3,3.7,3.3,0x9f7653);
          pillar(-1.24,8,.65,0x634936);
          light.box(x,y+1.42,z+3.12,1.75,1.85,.3,0xff7221);
          break;
        case 10:
        case 19:
          b.ell(x,y+.6,z,5.4,1.4,1.7,wood);
          for(let j=-1;j<=1;j++){
            if(j&&id===10)continue;
            const h=11-abs(j)*2.6;
            pillar(j*3.3,h,.11,wood);
            for(let k=0;k<4;k++){
              const w=1.48-k*.095;
              b.box(x+j*3.3,y+3.38+k*h*.17,z,w*2,h*.16,.2,id===10?0xfff5dc:0xb0462a,0,0,.05);
              b.box(x+j*3.3,y+2.5+k*h*.17,z,w*2+.2,.11,.3,wood);
            }
          }
          break;
        case 11:
        case 13:
          for(const s of [-1,1]){
            const h=id===11?7:13;
            stone.box(x+s*2,y+h/2,z,3,h,3,0x6c717a);
            if(id===13)roof(x+s*2,y+h,z,4,4,2,true);
            else for(const f of [-1,0,1])stone.box(x+s*2+f,y+h+.4,z, .52,.93,3,0x564b49);
          }
          break;
        case 12:
        case 14:
        case 16:
          for(let j=0;j<(id===14?22:4);j++){
            const a=rand()*6-3,h=5+rand()*6;
            pillar(a,h,id===14?.078:.14,id===14?0x667942:wood);
            for(let i=0;i<6;i++){
              const r=id===14?.5:1.9;
              b.ell(x+a+(rand()-.5)*r*2.4,y+h-rand()*3,z+(rand()-.5)*r*2,r,r*.65,r,
                id===14?0x549357:id===16?0xf6a0a2:0xc23521,8);
            }
          }
          break;
        case 15:
        case 17:
          for(let j=0;j<5;j++){
            const r=2.42-j*.25;
            b.cyl(x,y+j*2.55+1.38,z,r-.24,r,2.56,id===15?red:j%2?0xc45536:0xe4d8b6,12);
            if(id===15)b.cyl(x,y+j*2.55+2.32,z,r*.66,r*1.56,1.4,gold,8);
          }
          light.ell(x,y+13.46,z,1,1,1,0xffca55);
          break;
      }
    }
    if(field){
      for(const q of map.crossings) {
        const a=q.angle;
        b.box(q.x,4.2,q.z,11.3,.6,81,0x8b7060,0,a);
        for(let j=-39;j<=39;j+=3){
          const x=q.x+sin(a)*j,z=q.z+cos(a)*j;
          b.box(x,4.51,z,11.4,.03,.09,0x403d33,0,a);
          for(const s of [-1,1]){
            const u=x+s*5.4*cos(a),v=z-s*5.4*sin(a);
            b.box(u,3,v,.34,5.25,.34,0x564036,0,a);
            b.box(u,5.47,v,.21,.19,3.1,0x9a5838,0,a);
          }
        }
      }
      map.blocks.forEach(({x,z,dir,w},i)=>{
        stone.box(x,10,z,w,12,5,0x908375);
        building(x,16,z,12,6,E.cities[i].tiers-1,true);
        for(const s of [-1,1])building(x+s*10,16,z,4,4,1);
        b.box(x,12,z-dir*2.58,4,6,.25,wood);
      });
      const place=(k,x,y,z,s=1,angle=0)=>{
        const o=I.model(I.units[k],1);o.scale.setScalar(s);o.rotation.y=angle;
        o.position.set(x,y,z);scene.add(o);
      };
      for(const q of map.bases){
        const {x,z,mode}=q,y=height(x,z);
        place(28,x-14,y,z-10);
        if(mode===1){
          for(let j=0;j<3;j++){place(29,x+j*8-6,y,z-9);place(1+j,x+j*9-10,y,z+9);}
        }else if(mode===3){
          b.box(x,9,z,96,.19,12,0x4b5557);
          for(let j=-44;j<46;j+=6)b.box(x+j,9.115,z,3,.03,.42,0xfaf1d9);
          place(8,x-5,y,z-10,.72);place(22,x+19,y,z-10);place(6,x-26,y,z+10);
        }else{
          b.box(x,1,z+23,7,2,39,0x80664d);
          for(let j=0;j<10;j++){
            b.box(x,2.01,z+5+j*4,7.1,.04,.08,0x574430);
            for(const side of [-1,1])b.cyl(x+side*3.47,1.19,z+5+j*4,.25,.29,3.1,0x5d5146,10);
          }
          place(12,x-9,0,z+19);place(15,x+10,0,z+29);place(13,x-12,0,z+36);
        }
      }
    }else{
    for(const wall of map.walls) {
      const s=Math.sign(wall.x);
      stone.box(wall.x,2.7,0,wall.w,11.4,5,0x918475);
      b.box(wall.x,8.17,0,wall.w+.1,.42,5.56,0x574e47);
      for(let i=0;i<32;i++)stone.box(s*(6.3+i*2),8.9,2.04,1.15,1.29,.84,0x84786b);
      for(const x of [24,47,64])building(s*x,8.38,0,6,5,x===24&&id%3===1?2:1);
      for(const x of [6.4,10.5,19,29,42,54]) {
        b.cyl(s*x,7.4,3,.08,.1,7,wood,6);
        b.box(s*x,7.47,3.1,1.5,5.68,.08,red);
        b.box(s*x,7.55,3.17,1,1,.07,0xe5ab64,0,0,PI/4);
        b.box(s*x,7.55,3.22,.72,.72,.07,red,0,0,PI/4);
      }
      stone.box(s*8.25,3,0,5.5,12,6,0x998f7b);
      for(const z of [14,33,47]){
        const x=s*(5.65+.5*sin(z)),y=height(x,z);
        b.cyl(x,y+1.85,z,.08,.14,4.4,wood,7);
        b.box(x-s*.38,y+3.74,z,1.37,.13,.16,wood);
        light.ell(x-s*.78,y+3.13,z,.27,.47,.27,0xff7125,9);
        b.box(x-s*.78,y+3.57,z,.45,.09,.41,0x3a2b23);
        b.box(x-s*.78,y+2.67,z,.39,.1,.37,0x412820);
        b.box(x-s*.78,y+2.48,z,.09,.32,.09,0xbf4d2d);
      }
    }
    stone.box(0,7.7,0,11,2.6,6,0x928675);
    building(0,9,0,17,7.3,game.city.tiers,true);
    b.box(0,7.65,3.1,5,.0+1.47,.18,0xb68e58);b.box(0,7.65,3.22,4.8,1.29,.13,0x2f2521);
    const plaque=texture(256,(ctx,n)=>{
      ctx.font='bold 70px KaiTi,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffdf8d';
      ctx.fillText(game.city.name,128,128);
    });
    mesh(new T.PlaneGeometry(4.36,3.4),new T.MeshBasicMaterial({map:plaque,transparent:true}),false).position.set(0,7.63,3.31);
    for(const o of map.houses)building(o.x,o.y,o.z,o.w,o.d,o.floors,o.special,true);
    landmark(map.landmark);
    for(const t of map.trenches)for(let j=-t.w;j<t.w;j++){
      const x=t.x+j,z=t.z+.42*sin(x*.48);
      for(const s of [-1,1]){
        const y=height(x,z+s*2.57);
        b.box(x,y-.83,z+s*1.51,.94,1.64,.21,wood);
        for(let i=0;i<2;i++)b.box(x+i*.15,y+i*.26,z+s*2.72,.98,.3,.67,rand()>.5?0x81745b:0x998869,0,rand()*.2);
      }
    }
    for(let i=0;i<1250;i++){
      const x=rand()*112-56,z=rand()*122-57;
      if(abs(x-road(z))<4.6)continue;
      const y=height(x,z),r=rand()*.19+.025;
      b.add(new T.DodecahedronGeometry(1).scale(r*1.5,r,r),0x856e5c,x,y,z);
    }
    }
    const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    // Planar grain across both vertical beams and the curved slopes of the roofs.
    const details=b.geo(),v=details.attributes.position,uvWood=[];
    for(let i=0;i<v.count;i++)uvWood.push((v.getX(i)+v.getZ(i)*.62)*.43,(v.getY(i)+v.getZ(i)*.3)*.14);
    details.setAttribute('uv',new T.Float32BufferAttribute(uvWood,2));
    mesh(details,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:soil}));
    const masonry=stone.geo(),pos=masonry.attributes.position,norm=masonry.attributes.normal,uvs=[];
    for(let i=0;i<pos.count;i++)uvs.push((abs(norm.getZ(i))>.5?pos.getX(i):pos.getZ(i))/8,pos.getY(i)/8);
    masonry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
    mesh(masonry,new T.MeshPhongMaterial({vertexColors:true,map:brick,bumpMap:brick,bumpScale:.12,shininess:4}));
    mesh(light.geo(),new T.MeshBasicMaterial({vertexColors:true}),false);
    const pine=pineGeometry(rand,style,id);
    const trees=field?[]:map.trees.filter(q=>abs(q.x)<79&&abs(q.z)<79);
    if(field)for(let j=0;j<2550;j++){
      const x=rand()*777-387,z=rand()*604-302;
      if(map.path(x,z)<10||height(x,z)<1||map.gates.some(q=>Math.hypot(q.x-x,q.z-z)<25)||
        map.bases.some(q=>Math.abs(q.x-x)<50&&Math.abs(q.z-z)<19))continue;
      trees.push({x,z,h:5+rand()*9});
    }
    const forest=new T.InstancedMesh(pine,solid,trees.length),o=new T.Object3D();
    trees.forEach(({x,z,h},i)=>{
      o.position.set(x,height(x,z),z);o.scale.setScalar(h);o.rotation.y=rand()*PI;o.updateMatrix();forest.setMatrixAt(i,o.matrix);
      forest.setColorAt(i,tc.setScalar(.53+rand()*.64));
    });
    forest.castShadow=forest.receiveShadow=true;scene.add(forest);
    // Tapered tufts along the roadside, one draw call.
    const verts=[],tints=[];
    for(let i=0;i<(field?13500:4500);i++){
      const x=field?rand()*600-300:rand()*64-32,z=field?rand()*520-260:rand()*60+5;
      if((field?map.path(x,z):abs(x))<5+rand()||height(x,z)<0)continue;
      const y=height(x,z)-.08;
      tc.set(snowy?0xb9a687:water?0x66804a:0xb58a42).multiplyScalar(rand()*.9+.5);
      for(let j=0;j<6;j++) {
        const ax=x+rand()*.36,az=z+rand()*.35;
        verts.push(ax-.024,y,az,ax+.034,y,az,ax+rand()*.29-.16,y+.2+rand()*.49,az+rand()*.31-.15);
        for(const v of [.32,.32,1.3])tints.push(tc.r*v,tc.g*v,tc.b*v);
      }
    }
    const tufts=new T.BufferGeometry();
    tufts.setAttribute('position',new T.Float32BufferAttribute(verts,3));tufts.setAttribute('color',new T.Float32BufferAttribute(tints,3));tufts.computeVertexNormals();
    mesh(tufts,solid,false);

    return (hour,wet,t)=>{
      if(ripples)ripples.offset.set(.018*t,.035*t);

    };
  }
  Object.assign(E,{build,texture,pineGeometry,surfaceTexture:surface,atmosphere});
})(Ember,THREE,Isles);
