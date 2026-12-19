// GPU sky. All star samples, cloud patterns, planetary lighting and rings are generated locally.
(function(root){
  'use strict';
  const T=THREE, {random,V}=RW;
  function clouds(){
    const n=512,buf=new Uint8Array(n*n*4),rng=random(4413);
    for(let i=0;i<buf.length;i++)buf[i]=Math.floor(rng()*256);
    const tex=new T.DataTexture(buf,n,n,T.RGBAFormat);
    tex.magFilter=tex.minFilter=T.LinearFilter;
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;
    return tex;
  }
  function starSheet(low){
    const rng=random(3139);
    const c=document.createElement('canvas'),w=c.width=low?2048:4096,h=c.height=w/2,g=c.getContext('2d');
    g.fillStyle='#000';g.fillRect(0,0,w,h);
    for(let k=0;k<25000;k++){
      const x=rng()*w,y=rng()*h,z=rng()**7,r=(.25+z*1.04)*w/3800;
      const color=rng()>.22?'191,222,255':'255,204,170';
      const alpha=.12+rng()*.54+z*.36;
      if(z>.96&&rng()>.63){
        const size=r*(4+rng()*8),b=g.createRadialGradient(x,y,0,x,y,size);
        b.addColorStop(0,'rgba('+color+',.66)');b.addColorStop(.19,'rgba('+color+',.18)');b.addColorStop(1,'rgba('+color+',0)');
        g.fillStyle=b;g.fillRect(x-size,y-size,size*2,size*2);
        if(rng()>.78){g.fillStyle='rgba('+color+',.41)';g.fillRect(x-size*.43,y-.35,size*.86,.7);g.fillRect(x-.35,y-size*.43,.7,size*.86);}
      }
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle='rgba('+color+','+alpha+')';g.fill();
    }
    const tex=new T.CanvasTexture(c);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.minFilter=T.LinearMipMapLinearFilter;tex.needsUpdate=true;
    return tex;
  }
  function backdrop(low,zone=0){
    const mat=new T.ShaderMaterial({
      defines:{ZONE:zone},uniforms:{seeds:{value:clouds()},stars:{value:starSheet(low)}},
      side:T.BackSide,depthWrite:false,depthTest:false,
      vertexShader:`
        varying vec3 ray;
        void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
      `,
      fragmentShader:`
        uniform sampler2D seeds,stars;
        varying vec3 ray;
        const mat2 turn=mat2(.80,.60,-.60,.80);
        vec3 noise3(vec2 uv) {
          vec2 ij=floor(uv),f=fract(uv);
          return texture2D(seeds,(ij+f*f*(3.-2.*f)+.5)/512.).rgb;
        }
        vec3 cloud(vec2 uv) {
          vec3 t=vec3(0.);
          float a=.515;
          for(int i=0;i<7;i++){
            t+=noise3(uv)*a;
            uv=turn*uv*2.09+vec2(31.29,8.27);
            a*=.522;
          }
          return t;
        }
        float sq(float a){return a*a;}
        float streak(vec2 d,float size){
          return exp(-abs(d.y)*size-abs(d.x)*3.);
        }
        void main(){
          vec3 rd=normalize(ray);
          vec2 uv=vec2(atan(rd.x,-rd.z),asin(rd.y));
          vec2 skyuv=vec2(uv.x*.159155+.5,uv.y*.31831+.5);
          vec2 p=vec2(rd.x+rd.z*.47,rd.y+.25*rd.x+rd.z*.13);
          vec3 m=cloud(p*2.8+27.2);
          vec3 n=cloud(p*4.9+m.rb*2.64+vec2(-3.1,54.));
          float belt=exp(-2.8*abs(rd.y+rd.x*.36+.43*rd.z+(m.g-.52)*.46));
          float density=pow(clamp(n.g*1.33-.31,0.,1.),2.)*belt;
          float haze=pow(clamp(m.r*1.7-.37,0.,1.),2.);
          vec3 violet=mix(vec3(.28,.11,.49),vec3(.85,.29,.71),smoothstep(.48,.87,m.g));
          vec3 blue=mix(vec3(.05,.24,.58),vec3(.16,.76,.94),m.b);
          vec3 col=vec3(.009,.018,.047)+vec3(.015,.029,.067)*haze;
          col+=mix(violet,blue,smoothstep(.28,.79,n.r+rd.x*.17))*(.07*haze+.94*density);
          float filament=smoothstep(.41,.71,n.b)*smoothstep(.45,.78,n.g);
          col+=vec3(.285,.392,.66)*filament*belt*(.56+.7*m.r);
          col*=.54+.6*smoothstep(.25,.58,n.g);
          col+=texture2D(stars,skyuv).rgb*1.47+texture2D(stars,skyuv*1.75+.31).rgb*.72;
          #if ZONE == 2
          col=col.brg*vec3(.92,.53,1.13);
          col+=vec3(.33,.086,.35)*haze*.53;
          vec3 center=normalize(vec3(.035,.248,-1.));
          vec3 right=normalize(cross(center,vec3(0.,1.,0.)));
          vec3 up=cross(right,center);
          float along=dot(rd,center);
          if(along>.26){
            vec2 xy=mat2(.98,.198,-.198,.98)*vec2(dot(right,rd),dot(up,rd))/along;
            float d=length(xy);
            // Luminous accretion disk with two lensed arcs above and below the shadow.
            float r=.204;
            float gap=abs(d-r);
            float ang=atan(xy.y,xy.x);
            float grain=texture2D(seeds,vec2(ang*.053,d*2.4)).r;
            vec2 warp=xy*(1.-r*r/(d*d+.001));
            vec2 disc=vec2(xy.x,xy.y*7.1);
            float radius=length(disc);
            float outer=length(vec2(warp.x,warp.y*(xy.y<0.?3.05:1.49)));
            float a=ang-.6*log(d+.1);
            float clouds=cloud(vec2(a*1.9,outer*28.)+27.).g;
            float lines=noise3(vec2(outer*221.,a*.47)).g;
            float textureFactor=.27+clouds*.93+lines*.42+.12*grain;
            float t=pow(clamp(1.-outer/.62,0.,1.),2.);
            float curve=smoothstep(.005,.092,outer)*t*textureFactor;
            float facing=clamp(.92-xy.x,0.,1.8);
            float haze=exp(-abs(xy.y)*9.-d*1.2);
            vec3 amber=mix(vec3(.93,.135,.029),vec3(1.,.64,.22),t);
            col+=vec3(.94,.25,.064)*haze*.72;
            col+=amber*(.33*exp(-gap*8.)+curve*1.97)*facing;
            col*=smoothstep(r-.012,r+.006,d);
            float rim=exp(-gap*360.)+.25*exp(-gap*87.);
            col+=vec3(1.,.85,.57)*rim*2.7;
            float swirl=cloud(vec2(ang*1.8,radius*23.-.68*log(.3+radius))).r;
            float sharp=noise3(vec2(radius*59.,ang*2.1)).g;
            float plane=smoothstep(.248,.44,radius)*(1.-smoothstep(.51,1.96,radius));
            plane*=pow(clamp(.64*sharp+.95*swirl,0.,1.),1.54);
            float front=smoothstep(-.01,.011,-xy.y);
            float visible=max(front,smoothstep(r+.086,r+.17,d));
            float intensity=plane*visible*clamp(.79-xy.x*.52,.17,1.25);
            col=mix(col,vec3(.86,.173,.012),clamp(intensity*.67,0.,.85));
            col+=vec3(1.,.46,.17)*intensity*1.69;
            col+=vec3(.79,.29,.081)*exp(-abs(xy.y)*153.)*smoothstep(r,r*1.43,d)*exp(-d*1.4);
          }
          #else
          #if ZONE == 1
          col=col.bgr*vec3(1.09,.86,1.37);
          col+=vec3(.12,.04,.023)*belt;
          vec3 sun=normalize(vec3(.315,.291,-1.));
          #else
          vec3 sun=normalize(vec3(.082,.395,-1.));
          #endif
          float sd=length(rd-sun);
          float flare=.00033/(sd*sd+.0001)+.044/(sd+.059)*exp(-sd*2.);
          col+=vec3(.62,.86,1.)*flare;
          col+=vec3(.19,.48,.83)*streak(rd.xy-sun.xy,420.)*max(0.,dot(rd,sun));
          col+=vec3(.93,.91,1.)*(1.-smoothstep(.013,.015,sd));
          // Ray/sphere intersection followed by atmosphere and oblique rings.
          #if ZONE == 1
          vec3 center=vec3(-.646,-.107,-1.);
          float radius=.512;
          vec3 light=normalize(vec3(.88,.72,-.19));
          float along=dot(center,rd);
          float dd=dot(center,center)-along*along;
          float radial=sqrt(max(0.,dd))/radius;
          if(along>0.){
            float edge=max(0.,radial-1.);
            float side=clamp(dot(normalize(rd*along-center),light)*.87+.53,0.,1.);
            col+=vec3(1.,.43,.12)*side*(.96*exp(-edge*68.)+.44*exp(-edge*9.));
            if(radial<1.){
              float hit=along-sqrt(max(0.,radius*radius-dd));
              vec3 normal=(rd*hit-center)/radius;
              vec2 map=vec2(normal.x-normal.z*.47,normal.y+.2*normal.x);
              vec3 base=cloud(map*3.366+52.57);
              vec3 dusty=cloud(map*6.4+base.rb*1.8);
              vec3 thin=cloud(map*vec2(32.,57.)+dusty.gb*2.8);
              float mixv=dusty.g*.56+base.b*.32+thin.r*.28;
              float dunes=abs(base.r-.45+dusty.b*.14);
              float crack=exp(-dunes*72.)*smoothstep(.3,.64,dusty.r);
              vec3 rock=mix(vec3(.195,.055,.052),vec3(.91,.343,.116),smoothstep(.31,.72,mixv));
              rock=mix(rock,vec3(.97,.76,.51),smoothstep(.604,.85,mixv));
              float day=dot(normal,light);
              float ridges=pow(abs(thin.b-.5)*1.7,1.8)*1.5;
              rock*=.72+thin.g*.42+ridges;
              col=rock*(.028+1.24*pow(max(0.,day),.69));
              col+=vec3(.029,.027,.066)+vec3(1.,.184,.026)*crack*(1.-smoothstep(-.12,.27,day))*.76;
              col+=vec3(.56,.31,.162)*pow(radial,8.)*side;
              col+=vec3(.98,.84,.55)*pow(radial,78.)*side;
            }
          }
          #else
          vec3 center=vec3(.568,.095,-1.);
          float radius=.378;
          vec3 light=normalize(vec3(-.86,.54,.09));
          float along=dot(center,rd);
          float dd=dot(center,center)-along*along;
          float radial=sqrt(max(0.,dd))/radius;
          float limb=max(0.,radial-1.);
          float phase=clamp(dot(normalize(rd*max(.0001,along)-center),light)*.8+.48,.0,1.);
          float hit=99.;
          if(along>0.){
            col+=vec3(.13,.58,1.)*(.62*exp(-limb*50.)+.36*exp(-limb*6.3))*phase;
            if(radial<1.){
              hit=along-sqrt(radius*radius-dd);
              vec3 normal=(rd*hit-center)/radius;
              vec2 mapUV=vec2(normal.x+normal.z*.4,normal.y-.29*normal.x+.04*normal.z);
              vec3 continent=cloud(mapUV*vec2(4.,7.)+42.);
              vec3 pattern=cloud(mapUV*vec2(5.,24.)+continent.gb*2.2);
              vec3 whorl=cloud(mapUV*vec2(19.,39.)+pattern.rr*2.1);
              float lat=mapUV.y+(continent.r-.5)*.042+(pattern.r-.5)*.075;
              float bands=noise3(vec2(lat*62.,42.)).y*.6+noise3(vec2(lat*117.,86.)).b*.4;
              float swirls=clamp((bands*.28+pattern.g*.46+whorl.g*.26)*2.-.52,0.,1.);
              float day=dot(normal,light);
              float earth=clamp(day,0.,1.);
              vec3 surface=mix(vec3(.014,.095,.235),vec3(.028,.361,.533),swirls);
              surface=mix(surface,vec3(.67,.876,.94),smoothstep(.42,.79,swirls)*.91);
              vec3 dark=vec3(.012,.023,.072)*(.71+swirls*.55);
              col=dark+surface*(.036+pow(earth,.73)*1.04);
              col+=vec3(.04,.23,.44)*smoothstep(-.33,.19,day)*.56;
              col+=vec3(.078,.31,.6)*pow(radial,6.)*phase;
              col+=vec3(.57,.95,1.)*pow(radial,90.)*phase;
              col+=vec3(.12,.22,.32)*pow(radial,15.)*.26;
            }
          }
          vec3 axis=normalize(vec3(-.37,.906,.182));
          float t=dot(center,axis)/dot(rd,axis);
          if(t>0.&&t<hit){
            vec3 point=rd*t-center;
            float r=length(point)/radius;
            if(r>1.16&&r<2.09){
              float bands=noise3(vec2(r*140.,3.)).r*.6+noise3(vec2(r*380.,7.)).g*.4;
              float mask=smoothstep(1.16,1.42,r)*(1.-smoothstep(1.95,2.09,r));
              mask*=1.-smoothstep(1.62,1.63,r)*(1.-smoothstep(1.66,1.67,r))*.96;
              mask*=1.-smoothstep(1.88,1.89,r)*(1.-smoothstep(1.918,1.93,r))*.8;
              float lit=1.;
              if(dot(point,light)<0.)lit=.14+.86*smoothstep(.88,1.08,length(cross(light,point))/radius);
              vec3 ring=mix(vec3(.29,.38,.59),vec3(.85,.92,.95),bands)*lit;
              col=mix(col,ring,mask*(.33+.452*bands));
            }
          }
          #endif
          #endif
          gl_FragColor=vec4(col,1.);
        }
      `
    });
    const space=new T.Mesh(new T.SphereGeometry(2650,48,24),mat);
    space.renderOrder=-1000;space.frustumCulled=false;return space;
  }
  function halo(){
    const c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);
    for(const [d,a] of [[0,1],[.09,.85],[.27,.39],[.57,.092],[1,0]])r.addColorStop(d,'rgba(255,255,255,'+a+')');
    g.fillStyle=r;g.fillRect(0,0,128,128);return new T.CanvasTexture(c);
  }
  function rockMeshes(rocks,low){
    const rng=random(3613),g=new T.Group(),temp=new T.Object3D(),tint=new T.Color();
    const n=256,bytes=new Uint8Array(n*n*4);
    for(let k=0;k<n*n;k++){
      const v=Math.floor(rng()*120+105);
      bytes[k*4]=v;bytes[k*4+1]=v;bytes[k*4+2]=v;bytes[k*4+3]=255;
    }
    const tex=new T.DataTexture(bytes,n,n);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
    tex.repeat.set(2,2);tex.generateMipmaps=true;tex.needsUpdate=true;
    const mat=new T.MeshStandardMaterial({color:0x726e78,flatShading:true,roughness:.91,map:tex,bumpMap:tex,bumpScale:.07,vertexColors:true});
    const groups=[];
    for(let shape=0;shape<6;shape++){
      const geo=new T.IcosahedronGeometry(1,low?4:7);
      const pos=geo.getAttribute('position'),cols=[];
      const factors=V(.79+rng()*.4,.86+rng()*.27,.85+rng()*.3);
      const pits=Array.from({length:7},()=>({v:V(rng()-.5,rng()-.5,rng()-.5).normalize(),r:.13+rng()*.38}));
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),v=V(x,y,z);
        let f=.97+.109*Math.sin(x*4.7+shape)*Math.cos(y*6.3)*Math.sin(z*3.8+1.5)
          +.069*Math.cos(x*9.2+2)*Math.sin(z*7+y*6.8)+.04*Math.sin(y*21.5+x*22+z*14);
        for(const pit of pits){
          const r=v.distanceTo(pit.v)/pit.r;
          if(r<1.3)f+=pit.r*(r<1?-.37*(1-r*r):.09*(1.3-r));
        }
        v.multiply(factors).multiplyScalar(f);
        pos.setXYZ(i,v.x,v.y,v.z);
        const a=.38+Math.max(0,f-.76)*1.81;
        cols.push(a,a,a*1.05);
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
      geo.computeVertexNormals();
      const list=rocks.filter(r=>r.shape===shape);
      const mesh=new T.InstancedMesh(geo,mat,list.length);
      list.forEach((a,i)=>mesh.setColorAt(i,tint.setScalar(.49+rng()*.57)));
      mesh.frustumCulled=false;
      groups.push({list,mesh});g.add(mesh);
    }
    g.update=time=>{
      for(const {list,mesh} of groups){
        list.forEach((a,i)=>{
          temp.position.copy(a.pos);temp.scale.setScalar(a.r);
          temp.rotation.set(i+time*a.spin*.6,time*a.spin+i*2,i*.683);
          temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);
        });
        mesh.instanceMatrix.needsUpdate=true;
      }
    };
    return g;
  }
  root.Cosmos={backdrop,rockMeshes,halo};
})(globalThis);
