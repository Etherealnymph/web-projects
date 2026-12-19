// Rendering of the procedural lunar surface, light field, planet and navigation beacons.
(function(root){
  'use strict';
  const T=THREE;
  function regolith() {
    // A tile of fine height derivatives, albedo and small impact bowls for the ground shader.
    const w=512, rng=LunaTerrain.random(1727), count=w*w;
    const height=new Float32Array(count),albedo=new Float32Array(count);
    const field=LunaTerrain.noise2d(1948);
    function tile(x,z,f){
      const u=x/w, v=z/w;
      return field(u*f,v*f)*(1-u)*(1-v)+field(u*f-f,v*f)*u*(1-v)+
        field(u*f,v*f-f)*(1-u)*v+field(u*f-f,v*f-f)*u*v;
    }
    for(let j=0;j<w;j++)for(let i=0;i<w;i++){
      const k=j*w+i;
      const large=tile(i,j,9), small=tile(i,j,34), sand=tile(i,j,97);
      height[k]=3.3*large+1.95*small+0.85*sand+(rng()-0.5)*0.53;
      albedo[k]=0.56 + large*0.11+small*0.071+sand*0.08+(rng()-0.5)*0.23;
    }
    for(let n=0;n<435;n++){
      const x=Math.floor(rng()*w),z=Math.floor(rng()*w),r=1.1+rng()**6*8.9;
      const a=Math.ceil(r*1.5);
      for(let j=-a;j<=a;j++)for(let i=-a;i<=a;i++){
        const d=Math.sqrt(i*i+j*j)/r;
        if(d>1.5)continue;
        const k=((x+i+w)%w)+((z+j+w)%w)*w;
        const p=0.36*Math.exp(-((d-1)**2)*22)-(1-LunaTerrain.smooth(0.1,1,d));
        height[k]+=0.41*p*r;
        albedo[k]+=0.15*p;
      }
    }
    const bytes=new Uint8ClampedArray(count*4);
    for(let j=0;j<w;j++)for(let i=0;i<w;i++){
      const k=j*w+i;
      const dx=(height[(i+1)%w+j*w]-height[(i+w-1)%w+j*w])*0.5;
      const dz=(height[i+((j+1)%w)*w]-height[i+((j+w-1)%w)*w])*0.5;
      bytes[4*k]=127-136*dx; bytes[4*k+1]=127-136*dz;
      bytes[4*k+2]=255*albedo[k]; bytes[4*k+3]=255;
    }
    const tex=new T.DataTexture(new Uint8Array(bytes.buffer),w,w);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=6;
    tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
    tex.needsUpdate=true;
    return tex;
  }
  function sky(){
    const planet = new T.TextureLoader().load(window.earthImage);
    const mat = new T.ShaderMaterial({
      uniforms: { earth:{value:planet}, planetDir:{value:new T.Vector3(0.25,0.16,-1).normalize()}, radius:{value:0.07} },
      side:T.BackSide,depthWrite:false,depthTest:false,
      vertexShader:`
        varying vec3 ray;
        void main(){
          ray=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 ray;
        uniform sampler2D earth;
        uniform vec3 planetDir;
        uniform float radius;
        float hash(vec2 p){
          vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
          q+=dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z);
        }
        float stars(vec2 p, float threshold) {
          vec2 cell=floor(p); float a=hash(cell);
          vec2 o=vec2(hash(cell+81.),hash(cell-37.))*.56+.22;
          float r=length(fract(p)-o);
          float w=clamp(fwidth(p.x),.017,.19);
          return step(threshold,a)*(1.-smoothstep(.015,.019+w*1.3,r))*
            (.25+.75*hash(cell+30.))*.8;
        }
        void main(){
          vec3 d=normalize(ray);
          float y=max(0.,d.y);
          vec3 col=vec3(.009,.016,.032) + vec3(.045,.077,.133)*exp(-y*8.6);
          col+=vec3(.052,.051,.052)*pow(max(0.,-d.x),3.0);
          vec2 uv=vec2(atan(d.x,-d.z),asin(d.y));
          float s=stars(uv*137.,.982)*.95+stars(uv*255.+32.7,.982)*.41+stars(uv*75.,.989);
          col+=vec3(.85,.925,1.)*s*smoothstep(-.025,.1,y);
          vec3 right=normalize(cross(planetDir,vec3(0.,1.,0.)));
          vec3 up=cross(right,planetDir);
          vec2 q=vec2(dot(d,right),dot(d,up))/radius;
          float r=length(q);
          if(dot(d,planetDir)>0. && r<4.0){
            float halo=max(0.,r-1.);
            float edge=1.-smoothstep(.991,1.009,r);
            float day=clamp(.65-.75*q.x+.58*q.y,0.,1.);
            vec3 glow=vec3(.13,.43,.94)*day*(.48*exp(-halo*38.)+.15*exp(-halo*2.7));
            if(r<1.014){
              vec3 N=vec3(q,sqrt(max(0.,1.-r*r)));
              vec3 sun=normalize(vec3(-.79,.52,.14));
              float light=dot(N,sun);
              float lit=smoothstep(-.13,.17,light);
              vec2 p=mat2(.933,.36,-.36,.933)*q;
              vec3 map=texture2D(earth,vec2(.5)+p*.386).rgb;
              map=pow(map,vec3(1.42,1.25,1.13))*vec3(.79,.97,1.12);
              vec3 disk=map*(.045+lit*(.7+.55*max(0.,light)))+vec3(.006,.017,.036);
              disk+=vec3(.22,.52,1.)*pow(r,5.)*max(.055,lit)*.57;
              disk+=vec3(.56,.89,1.)*pow(r,66.)*day;
              col=mix(col,disk,edge);
            }
            col+=glow*(1.-edge);
          }
          gl_FragColor=vec4(col,1.);
        }`
    });
    const obj=new T.Mesh(new T.SphereGeometry(1000,48,24),mat);
    obj.frustumCulled=false;obj.renderOrder=-100;
    return obj;
  }
  function terrainMesh(field,site,grain,sun) {
    const {w,d,heights,xs,zs,tone,light}=field;
    const geo=new T.BufferGeometry(),pos=new Float32Array(w*d*3),paint=new Float32Array(w*d*2);
    const index=new Uint32Array((w-1)*(d-1)*6);
    let p=0;
    for(let j=0;j<d;j++)for(let i=0;i<w;i++){
      const k=j*w+i;
      pos[3*k]=xs[i];pos[3*k+1]=heights[k];pos[3*k+2]=zs[j];
      paint[k*2]=light[k];paint[k*2+1]=tone[k];
      if(i===w-1||j===d-1)continue;
      index[p++]=k;index[p++]=k+w;index[p++]=k+1;
      index[p++]=k+1;index[p++]=k+w;index[p++]=k+w+1;
    }
    geo.setAttribute('position',new T.BufferAttribute(pos,3));
    geo.setAttribute('bake',new T.BufferAttribute(paint,2));
    geo.setIndex(new T.BufferAttribute(index,1));
    geo.computeVertexNormals();
    const mat = new T.ShaderMaterial({
      uniforms:{
        grit:{value:grain},sunDir:{value:new T.Vector3(-1,site.sun,0).normalize()},
        shadowField:{value:null}, shadowTransform:{value:sun.shadow.matrix},
        engine:{value:new T.Vector3()}, power:{value:0},target:{value:site.radius}
      },
      vertexShader:`
        attribute vec2 bake;
        varying vec2 lightField;
        varying vec3 N;
        varying vec3 P;
        void main() {
          lightField=bake;
          N=normal;
          P=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        #include <packing>
        uniform sampler2D grit;
        uniform sampler2D shadowField;
        uniform mat4 shadowTransform;
        uniform vec3 sunDir;
        uniform vec3 engine;
        uniform float power,target;
        varying vec2 lightField;
        varying vec3 P,N;
        float occlusion(vec3 sh) {
          if (min(sh.x,sh.y)<0. || max(sh.x,sh.y)>1. || sh.z<0. || sh.z>1.) return 1.;
          vec2 dd=vec2(.5,-.5)/1024.;
          vec4 samples=vec4(unpackRGBAToDepth(texture2D(shadowField,sh.xy+dd.xx)),
                            unpackRGBAToDepth(texture2D(shadowField,sh.xy+dd.xy)),
                            unpackRGBAToDepth(texture2D(shadowField,sh.xy+dd.yx)),
                            unpackRGBAToDepth(texture2D(shadowField,sh.xy+dd.yy)));
          return dot(step(sh.z-.00042,samples),vec4(.25));
        }
        void main(){
          vec2 p=P.xz;
          float dist=length(cameraPosition-P);
          vec3 a=texture2D(grit,p*.113).rgb;
          vec3 b=texture2D(grit,mat2(.8,-.6,.6,.8)*p*.0233).rgb;
          vec3 c=texture2D(grit,p*.00446).rgb;
          vec3 e=texture2D(grit,p*.00089).rgb;
          vec2 perturb=(a.rg-.5)*.52+(b.rg-.5)*.46+(c.rg-.5)*.48+(e.rg-.5)*.43;
          vec3 normal=normalize(N+vec3(perturb.x,0.,perturb.y));
          float intensity=dot(normal,sunDir);
          float shadow=lightField.x*occlusion((shadowTransform*vec4(P,1.)).xyz);
          float facing=max(0.,dot(N,sunDir));
          float direct=max(0.,intensity);
          float lum=pow(direct,.73)*shadow*smoothstep(-.046,.12,facing);
          float soil=lightField.y*(1.+(a.b-.55)*.53+(b.b-.55)*.52+(c.b-.55)*.48+(e.b-.55)*.46);
          vec3 color=vec3(.051,.066,.098)*(.66+.48*N.y)+lum*vec3(.838,.835,.831);
          color*=soil;
          float d=length(P-engine);
          color+=power*vec3(.43,.65,1.3)*(1.-smoothstep(.0,7.,d))*2./(1.+d*d*.44);
          // A thin projected landing circle and four localizer markings.
          float r=length(p), w=max(.038,fwidth(r));
          float line=1.-smoothstep(.035,.035+w,abs(r-target));
          float tick=step(min(abs(p.x),abs(p.y)),.063)*step(abs(r-target),.74);
          float dash=step(.31,fract(atan(p.y,p.x)*5.093));
          color=mix(color,vec3(.48,1.,.95),max(tick,line*dash)*.83*(1.-smoothstep(85.,310.,dist)));
          float haze=1.-exp(-max(0.,dist-190.)*.00027);
          color=mix(color,vec3(.236,.289,.351),haze*.67);
          gl_FragColor=vec4(color,1.);
        }`
    });
    const mesh=new T.Mesh(geo,mat);
    mesh.onBeforeRender=()=>{mat.uniforms.shadowField.value=sun.shadow.map?.texture||null;};
    return mesh;
  }
  function stones(field,site,coarse) {
    const rng=LunaTerrain.random(site.seed+922);
    const n=coarse ? 1300 : 3500;
    const geo=new T.IcosahedronGeometry(1,0);
    const p=geo.getAttribute('position');
    for(let i=0;i<p.count;i++){
      const m=1+0.19*Math.cos(18*p.getX(i)+6*p.getY(i)-9*p.getZ(i));
      p.setXYZ(i,p.getX(i)*m,p.getY(i)*m,p.getZ(i)*m);
    }
    geo.computeVertexNormals();
    const rocks=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:0x787b80,roughness:0.93,metalness:0}),n);
    const shadows=new T.InstancedMesh(new T.CircleGeometry(1,8),new T.MeshBasicMaterial({
      color:0x0d1221,transparent:true,opacity:0.65,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
    }),n);
    const marker=new T.Object3D(), color=new T.Color();
    for(let i=0;i<n;i++){
      const a=rng()*Math.PI*2,r=site.radius+1+rng()**1.45*455;
      const x=Math.cos(a)*r,z=Math.sin(a)*r,y=field.height(x,z);
      const s=(0.07+rng()**5*0.52)*(0.6+Math.min(r/68,3.8)),h=s*(0.48+rng()*0.68);
      marker.position.set(x,y-0.105*s,z);
      marker.rotation.set(rng()*0.33,a,rng()*0.32);
      marker.scale.set(s,h,s*(0.61+rng()*0.6));
      marker.updateMatrix();
      rocks.setMatrixAt(i,marker.matrix);
      rocks.setColorAt(i,color.setScalar(0.26+rng()*0.52));
      const sx=x+h*0.4/site.sun;
      marker.position.set(sx,field.height(sx,z)+0.009,z);
      marker.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(
        field.height(sx-0.4,z)-field.height(sx+0.4,z),0.8,field.height(sx,z-0.4)-field.height(sx,z+0.4)).normalize());
      marker.scale.set(s+h*0.4/site.sun,s,1);
      marker.updateMatrix();shadows.setMatrixAt(i,marker.matrix);
    }
    return [rocks,shadows];
  }
  function beacons(site,halo){
    const group=new T.Group(),lights=[];
    const grey=new T.MeshStandardMaterial({color:0x232b30,metalness:0.5,roughness:0.52});
    const white=new T.MeshStandardMaterial({color:0xe4e0d2});
    const bright=new T.MeshBasicMaterial({color:0x83fcf0});
    const add=(x,z,material,y,r1,r2,h)=>{
      const m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,8),material);
      m.position.set(x,y,z);m.castShadow=true;
      group.add(m);
    };
    const lightMat=new T.SpriteMaterial({map:halo,color:0x45ffed,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
    for(let k=0;k<8;k++){
      const a=(k+0.5)*Math.PI/4;
      const x=Math.sin(a)*(site.radius+1.4),z=Math.cos(a)*(site.radius+1.4);
      add(x,z,grey,0.105,0.17,0.32,0.21);
      add(x,z,white,0.51,0.056,0.095,0.64);
      add(x,z,grey,0.84,0.124,0.109,0.097);
      add(x,z,bright,0.97,0.105,0.105,0.17);
      const glow=new T.Sprite(lightMat);lights.push(glow);group.add(glow);glow.position.set(x,0.99,z);
    }
    group.userData.lights=lights;
    return group;
  }
  root.Surface={sky,regolith,terrainMesh,stones,beacons};
})(globalThis);
