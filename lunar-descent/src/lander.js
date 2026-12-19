// Original lander geometry. Local origin is the centre of mass.
(function (root) {
  'use strict';
  const T = THREE, PI = Math.PI, F = Flight;
  const v = (x,y,z) => new T.Vector3(x,y,z);
  function texture(width,height,paint) {
    const c = document.createElement('canvas');
    c.width=width; c.height=height;
    paint(c.getContext('2d'),width,height);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy=4;
    return tex;
  }
  function foilBumps() {
    const tex = texture(512,512,(c,w,h)=>{
      const rand=LunaTerrain.random(533);
      c.fillStyle='#777'; c.fillRect(0,0,w,h);
      for (const spacing of [68,33,14,7]) {
        const points = [];
        const n = Math.ceil(512/spacing)+4;
        for(let j=0;j<n;j++)for(let i=0;i<n;i++){
          const x=(i-2+rand()*0.9)*spacing, y=(j-2+rand()*0.9)*spacing;
          points.push([x,y]);
          if(i===0||j===0) continue;
          const k=j*n+i;
          for(const tri of [[k-1,k-n,k],[k-1,k-n,k-n-1]]) {
            const g=c.createLinearGradient(...points[tri[0]],...points[tri[2]]);
            g.addColorStop(0,'#'+Math.floor(rand()*151+80).toString(16).repeat(3));
            g.addColorStop(1,'#'+Math.floor(rand()*151+26).toString(16).repeat(3));
            c.fillStyle=g;c.globalAlpha=spacing>35?1:spacing/62;
            c.beginPath();
            for (const p of tri)c.lineTo(...points[p]);
            c.closePath();c.fill();
          }
        }
      }
    });
    tex.colorSpace=T.NoColorSpace;
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.repeat.set(1.5,1.5);
    return tex;
  }

  // Merge fixed pieces by surface so that many hundreds of parts cost only a few draw calls.
  function batch(group) {
    const batches=new Map(), geometries=new Set();
    group.updateMatrixWorld(true);
    group.traverse(mesh=>{
      if(!mesh.isMesh) return;
      const g=mesh.geometry;
      geometries.add(g);
      const m=mesh.material;
      if(!batches.has(m)) batches.set(m,{position:[],normal:[],uv:[]});
      const bucket=batches.get(m);
      const geo=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(mesh.matrixWorld);
      for(const name in bucket) {
        const data=geo.attributes[name].array, out=bucket[name];
        for(let i=0;i<data.length;i++) out.push(data[i]);
      }
      geo.dispose();
    });
    for(const g of geometries)g.dispose();
    const result = new T.Group();
    for(const [material,attrs] of batches) {
      const geo = new T.BufferGeometry();
      for(const name in attrs) geo.setAttribute(name,new T.Float32BufferAttribute(attrs[name],name==='uv'?2:3));
      const mesh=new T.Mesh(geo,material);
      mesh.castShadow=mesh.receiveShadow=true;
      result.add(mesh);
    }
    return result;
  }

  function build() {
    const craft = new T.Group();
    const pbr=(color,metalness,roughness,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
    const white=pbr(0xe4e3e1,0.32,0.39), ceramic=pbr(0xb1b9bf,0.44,0.53);
    const grey=pbr(0x727c85,0.63,0.39), black=pbr(0x20242b,0.55,0.47);
    const rubber=pbr(0x0a0c12,0.12,0.6), silver=pbr(0xe8e3d9,0.88,0.23);
    const gold=pbr(0xe9942b,0.77,0.27), bronze=pbr(0x9c5723,0.67,0.32);
    const foil=pbr(0xe38a21,0.82,0.265,{bumpMap:foilBumps(),bumpScale:0.53});
    const orange=pbr(0xe55419,0.28,0.4);
    const glass=pbr(0x123758,0.76,0.17,{emissive:0x081f30});
    const cyan=new T.MeshBasicMaterial({color:0xbdfaff});
    const red=new T.MeshBasicMaterial({color:0xff3316});
    const goldLED=new T.MeshBasicMaterial({color:0xffcd72});
    const bodyMat=new T.MeshStandardMaterial({map:texture(768,300,(c,w,h)=>{
      c.fillStyle='#c0c6c7';c.fillRect(0,0,w,h);
      c.fillStyle='#192129';
      c.font='900 150px Arial'; c.fillText('PL–07',36,170);
      c.font='bold 43px Arial';c.fillText('P E R I L U N E',47,248);
      c.fillStyle='#e55215';c.fillRect(555,56,138,191);
      c.fillStyle='white';
      c.beginPath(); c.moveTo(567,207); c.lineTo(627,96);c.lineTo(681,207);c.lineTo(627,175);c.closePath();c.fill();
    })});
    const boxShape = new T.BoxGeometry(1,1,1);
    const sphere = new T.SphereGeometry(1,22,14);
    const up = v(0,1,0);
    function add(geo,mat,x,y,z,parent=craft) {
      const mesh=new T.Mesh(geo,mat);
      mesh.position.set(x,y,z);
      parent.add(mesh);
      return mesh;
    }
    function box(mat,x,y,z,w,h,d,parent) {
      const m=add(boxShape,mat,x,y,z,parent);
      m.scale.set(w,h,d);
      return m;
    }
    function cyl(mat,x,y,z,top,base,h,seg=24,parent,angle=0) {
      return add(new T.CylinderGeometry(top,base,h,seg,1,false,angle),mat,x,y,z,parent);
    }
    function ring(mat,x,y,z,r,t,parent) {
      const m=add(new T.TorusGeometry(r,t,8,40),mat,x,y,z,parent);
      m.rotation.x=PI/2;
      return m;
    }
    function bubble(mat,x,y,z,w,h,d,parent) {
      const m=add(sphere,mat,x,y,z,parent);m.scale.set(w,h,d);return m;
    }
    function rod(mat,a,b,r,parent,endR=r) {
      const A=v(...a),B=v(...b),C=A.clone().lerp(B,0.5);
      const m=cyl(mat,C.x,C.y,C.z,endR,r,A.distanceTo(B),10,parent);
      m.quaternion.setFromUnitVectors(up,B.sub(A).normalize());
      return m;
    }
    function wire(mat,points,r,parent){
      const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)));
      return add(new T.TubeGeometry(curve,18,r,7,false),mat,0,0,0,parent);
    }
    function local(yaw,x=0,y=0,z=0,parent=craft){
      const g=new T.Group(); g.rotation.y=yaw;g.position.set(x,y,z);parent.add(g);
      return g;
    }
    function oct(mat,y,top,btm,h){return cyl(mat,0,y,0,top,btm,h,8,craft,PI/8);}

    // Engine throat, regenerative cooling jacket and exposed feed pipes.
    cyl(rubber,0,-1.07,0,0.42,0.38,0.55);
    cyl(black,0,-1.53,0,0.37,0.71,0.63,44);
    for(let i=0;i<13;i++) {
      ring(i%3===0?bronze:grey,0,-1.24-i*0.05,0,0.39+i*0.027,0.012);
    }
    ring(silver,0,-1.85,0,0.718,0.031);
    cyl(rubber,0,-1.854,0,0.69,0.69,0.016,40);
    for(let i=0;i<4;i++){
      const g=local(i*PI/2+0.5);
      wire(bronze,[[0,-0.8,1.18],[0,-1.11,0.97],[0,-1.09,0.64],[0,-1.33,0.42]],0.056,g);
      rod(grey,[0.22,-0.93,0.78],[0.18,-1.37,0.47],0.035,g);
    }
    oct(black,-0.97,1.51,1.37,0.15);
    oct(grey,-0.86,1.67,1.54,0.1);
    oct(foil,-0.38,1.65,1.65,0.88);
    oct(black,0.086,1.72,1.74,0.115);
    oct(silver,0.163,1.71,1.71,0.05);
    oct(foil,0.235,1.42,1.69,0.11);
    for(let i=0;i<8;i++){
      const g=local(i*PI/4);
      box(black,0,-0.34,1.536,1.23,0.87,0.072,g);
      box(foil,0,-0.35,1.62,1.16,0.772,0.19,g);
      for(const x of [-0.58,0.58]){
        box(bronze,x,-0.357,1.73,0.045,0.8,0.035,g);
        for(const y of [-0.66,-0.05])box(silver,x,y,1.745,0.07,0.055,0.04,g);
      }
      if(i%2){
        bubble(foil,0,-0.34,1.51,0.53,0.52,0.56,g);
        ring(bronze,0,-0.36,1.51,0.544,0.027,g);
        wire(silver,[[-0.46,-0.15,1.84],[-0.22,0.07,1.84],[0.06,0.02,1.92],[0.26,-0.21,2]],0.028,g);
        box(black,0,-0.01,1.96,0.4,0.22,0.26,g);
        box(white,0,0.117,1.96,0.45,0.08,0.31,g);
        for(const side of [-1,1]){
          rod(black,[0.17*side,-0.011,1.98],[0.36*side,-0.011,1.98],0.051,g,0.1);
          rod(grey,[0.35*side,-0.011,1.98],[0.37*side,-0.011,1.98],0.101,g);
        }
        rod(black,[0,-0.005,2.04],[0,0,2.26],0.056,g,0.101);
      }
      box(silver,0,-0.81,1.6,1.25,0.048,0.08,g);
    }

    // Pressurised faceted cabin, glazed ports and service panels.
    oct(black,0.37,1.24,1.41,0.31);
    oct(white,0.78,1.33,1.33,0.83);
    oct(black,1.235,1.325,1.342,0.09);
    oct(ceramic,1.54,1.059,1.326,0.54);
    oct(white,1.845,1.036,1.074,0.083);
    oct(grey,1.91,0.97,1.04,0.056);
    cyl(white,0,1.986,0,0.63,0.85,0.115,32);
    cyl(black,0,2.05,0,0.535,0.555,0.04);
    cyl(silver,0,2.109,0,0.48,0.5,0.09);
    ring(gold,0,2.155,0,0.435,0.024);
    cyl(grey,0,2.159,0,0.34,0.34,0.016);
    for(let i=0;i<8;i++){
      const g=local(i*PI/4);
      box(grey,0.49,0.779,1.222,0.012,0.81,0.02,g);
      box(white,0,0.78,1.24,0.944,0.745,0.034,g);
      for(let k=0;k<3;k++)box(black,0.27+k*0.052,1.04,1.268,0.028,0.11,0.026,g);
      if(i===0||i===4){
        add(new T.PlaneGeometry(0.785,0.308),bodyMat,0,0.75,1.26,g);
        box(orange,0,0.442,1.261,0.967,0.075,0.015,g);
      }else if(i%2){
        box(black,-0.064,0.757,1.277,0.68,0.545,0.049,g);
        for(let k=0;k<8;k++)box(grey,-0.064,0.53+k*0.064,1.304,0.64,0.018,0.02,g);
        box(orange,0.34,0.697,1.272,0.088,0.478,0.026,g);
      }else{
        box(foil,0,0.7,1.295,0.89,0.5,0.206,g);
        box(grey,0,0.978,1.303,0.905,0.05,0.219,g);
        for(const dx of [-0.3,0.3])box(white,dx,0.7,1.411,0.05,0.5,0.028,g);
      }
      const windowG=local(0,0,1.54,1.11,g); windowG.rotation.x=-0.424;
      if(i%4!==2){
        box(rubber,0,0,0,0.793,0.446,0.077,windowG);
        box(grey,0,0,0.044,0.711,0.354,0.02,windowG);
        box(glass,0,0,0.063,0.665,0.312,0.026,windowG);
        box(black,0,0,0.084,0.03,0.312,0.012,windowG);
        box(cyan,0,0.129,0.077,0.593,0.012,0.012,windowG);
      }else {
        box(orange,0,0,0,0.663,0.448,0.025,windowG);
      }
      box(black,0,0.31,1.254,0.36,0.12,0.24,g);
      box(i%2===0?cyan:goldLED,0,0.31,1.384,0.24,0.05,0.025,g);
    }

    // Four loaded struts, A-frames, hydraulic lines, pivot joints and pads.
    for(let i=0;i<4;i++){
      const g=local(i*PI/2);
      box(grey,0,-0.405,1.783,0.41,0.747,0.161,g);
      box(black,0,-0.161,1.901,0.408,0.39,0.267,g);
      rod(silver,[-0.26,-0.11,1.928],[0.26,-0.11,1.928],0.114,g);
      for(const side of [-1,1]){
        const q=side;
        rod(grey,[1.07*q,-0.726,1.262],[0.12*q,-1.956,3.05],0.057,g);
        rod(silver,[0.84*q,-0.779,1.177],[0.1*q,-1.553,2.81],0.036,g);
        rod(gold,[0.65*q,-0.97,1.75],[0.48*q,-1.27,2.094],0.07,g);
        rod(black,[0.31*q,-1.72,2.727],[0.14*q,-1.938,3.056],0.076,g);
        bubble(black,1.07*q,-0.726,1.262,0.117,0.12,0.112,g);
      }
      const pt=(t)=>[0,-0.11-2.245*t,1.928+1.422*t];
      for(const [a,b,r,mat] of [[0,1,0.089,silver],[0.055,0.145,0.127,black],[0.145,0.385,0.145,foil],
        [0.385,0.41,0.15,bronze],[0.42,0.49,0.125,black],[0.5,0.54,0.127,white],
        [0.68,0.925,0.13,ceramic],[0.74,0.87,0.132,orange],[0.91,0.94,0.14,black]]) rod(mat,pt(a),pt(b),r,g);
      wire(black,[[-0.15,-0.12,1.86],[-0.23,-0.33,2.28],[-0.175,-0.892,2.529],[-0.063,-1.161,2.63]],0.022,g);
      rod(grey,[-0.19,-1.96,3.086],[0.19,-1.96,3.086],0.116,g);
      bubble(black,0,-2.329,3.35,0.142,0.162,0.142,g);
      cyl(gold,0,-2.448,F.LEG,0.201,0.389,0.13,20,g);
      cyl(black,0,-2.53,F.LEG,0.395,0.4,0.04,20,g);
      ring(silver,0,-2.504,F.LEG,0.386,0.019,g);
      box(i%2?red:cyan,0,-1.182,2.79,0.099,0.045,0.045,g);
    }
    // Communications array and ranging sensors.
    const boom = local(0,-0.99,1.75,0.25);
    rod(black,[0,0,0],[-0.29,0.652,0],0.077,boom);
    rod(grey,[0.43,0.14,0],[-0.25,0.564,0],0.043,boom);
    const dish=local(-0.38,-0.26,0.65,0,boom);
    dish.rotation.x=0.93; dish.rotation.z=0.32;
    const profile = Array.from({length:14},(_,i)=>{
      const x=i/13*0.598;return new T.Vector2(x,x*x*0.562);
    });
    const bowl=new T.LatheGeometry(profile,48);
    const antennaMat=white.clone(); antennaMat.side=T.DoubleSide;
    add(bowl,antennaMat,0,0,0,dish);
    ring(grey,0,0.202,0,0.597,0.021,dish);
    cyl(gold,0,0.04,0,0.14,0.19,0.145,16,dish);
    for(let i=0;i<3;i++)rod(black,[Math.cos(i*2*PI/3)*0.505,0.16,Math.sin(i*2*PI/3)*0.505],[0,0.468,0],0.014,dish);
    cyl(gold,0,0.476,0,0.056,0.091,0.144,14,dish);
    const mast = local(0,1.141,0.561,0.3);
    box(black,0,0.448,0,0.285,0.46,0.33,mast);
    rod(silver,[0,0.36,0],[0,2.35,0],0.032,mast);
    rod(black,[0,2.11,0],[0,2.768,0],0.017,mast);
    rod(silver,[0,1.3,0],[-0.34,1.3,0],0.025,mast);
    box(ceramic,0,1.489,0,0.26,0.19,0.21,mast);
    box(black,0,1.489,0.117,0.197,0.131,0.066,mast);
    box(red,0,2.71,0,0.051,0.089,0.051,mast);
    box(gold,0,1.99,0,0.066,0.16,0.066,mast);
    return batch(craft);
  }

  function haloTexture(){
    return texture(128,128,c=>{
      const grad=c.createRadialGradient(64,64,0,64,64,64);
      grad.addColorStop(0,'rgba(255,255,255,1)');
      grad.addColorStop(0.15,'rgba(255,255,255,0.53)');
      grad.addColorStop(0.5,'rgba(255,255,255,0.12)');
      grad.addColorStop(1,'rgba(255,255,255,0)');
      c.fillStyle=grad; c.fillRect(0,0,128,128);
    });
  }
  function exhaust() {
    // Volumetric appearance from stacked, tapered shells. The core starts inside the nozzle.
    const engine = new T.Group(), geo = new T.CylinderGeometry(0.58,0.13,1,36,10,true);
    geo.translate(0,-0.5,0);
    const layers=[];
    for(let i=0;i<4;i++){
      const mat=new T.ShaderMaterial({
        uniforms:{time:{value:0}, layer:{value:i}},
        transparent:true,blending:T.AdditiveBlending,depthWrite:false,
        vertexShader:`
          varying vec2 st;
          uniform float layer, time;
          void main() {
            st=uv;
            vec3 p=position; float d=1.-uv.y;
            p.xz *= (1.0+sin(d*25.-time*23.)*0.05 + sin(d*8.0)*0.08) * (1.+d*layer*0.49);
            gl_Position=projectionMatrix * modelViewMatrix * vec4(p,1.);
          }`,
        fragmentShader:`
          varying vec2 st;
          uniform float layer,time;
          void main() {
            float d=1.-st.y;
            float noise=sin(st.x*119.38+d*40.-time*9.)*sin(st.x*219.91-d*20.-time*32.);
            vec3 hot=mix(vec3(1.,0.94,0.81),vec3(0.3,0.68,1.0),smoothstep(0.,0.6,d));
            vec3 tint=mix(hot,vec3(0.21,0.46,0.96),layer*0.286);
            float a=pow(st.y,1.45)*(1.0+noise*0.16+0.17*sin(32.*d-time*2.0));
            gl_FragColor=vec4(tint, a*(1.20-layer*0.37));
          }`
      });
      const m=new T.Mesh(geo,mat);engine.add(m);layers.push(m);
    }
    const glow = new T.Sprite(new T.SpriteMaterial({
      map:haloTexture(),color:0x88cfff,transparent:true,depthWrite:false,blending:T.AdditiveBlending
    }));
    glow.position.y=-0.56; engine.add(glow);
    const light=new T.PointLight(0x74beff,0,10,1.65);light.position.y=-0.59;engine.add(light);
    function set(power,t){
      engine.visible=power>0.005;
      const f=Math.sqrt(power)*(1+0.044*Math.sin(t*47)+0.023*Math.cos(t*73));
      glow.scale.set(5.6,5.85,1).multiplyScalar(f);
      glow.material.opacity=f*0.97;
      light.intensity=16*f;
      layers.forEach((m,i)=>{
        m.scale.set(0.57+i*0.19,(2.35+i*1.38)*f,0.57+i*0.19);
        m.material.uniforms.time.value=t;
      });
    }
    return {object:engine,set};
  }
  root.Lander={build,exhaust,haloTexture};
})(globalThis);
