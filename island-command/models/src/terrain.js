(function(I,G){
  'use strict';
  const {min,max,abs,cos,sin,PI,hypot,floor}=Math;
  const {clamp,lerp,paint}=I;
  const smooth=t=>t*t*(3-2*t);
  const ease=(a,b,x)=>smooth(clamp((x-a)/(b-a),0,1));
  function noise(seed,size=128){
    const random=I.rand(seed),a=Float32Array.from({length:size*size},random),m=size-1;
    return (x,z)=>{
      const i=floor(x),j=floor(z),u=smooth(x-i),v=smooth(z-j);
      const l=i&m,r=(i+1)&m,top=(j&m)*size,bot=((j+1)&m)*size;
      return lerp(lerp(a[l+top],a[r+top],u),lerp(a[l+bot],a[r+bot],u),v);
    };
  }
  const f=noise(154),g=noise(622);
  function oceanNoise(){
    const n=512,a=new Uint8Array(4*n*n),rng=I.rand(779);
    const layers=[4,8,16,32,64,128,256].map((k,i)=>noise(87*i+19,k));
    const h=new Float32Array(n*n);
    for(let i=0;i<n*n;i++){
      const x=i%n,z=floor(i/n);
      let height=0;
      for(let l=0;l<layers.length;l++){
        const w=(4<<l)/n;
        height+=(layers[l](x*w,z*w)-.5)*Math.pow(.57,l);
      }
      h[i]=height;
      a[i*4+2]=clamp(height*156+128,0,255);
      a[i*4+3]=rng()*255;
    }
    for(let i=0;i<n*n;i++){
      const x=i%n,z=i-x;
      a[4*i]=clamp(128+1821*(h[z+(x+1)%n]-h[z+(x+n-1)%n]),0,255);
      a[4*i+1]=clamp(128+1821*(h[(i+n)%(n*n)]-h[(i-n+n*n)%(n*n)]),0,255);
    }
    const t=new G.DataTexture(a,n,n);
    t.wrapS=t.wrapT=G.RepeatWrapping;
    t.generateMipmaps=true;t.minFilter=G.LinearMipmapLinearFilter;t.magFilter=G.LinearFilter;t.anisotropy=4;t.needsUpdate=true;
    return t;
  }
  const vs=`
    varying vec3 wpos;
    uniform float tm;
    void main(){
      wpos=position;
      wpos.y+=.057*sin(wpos.x*.94+tm*1.28)+.048*sin(wpos.z*1.2-wpos.x*.42+tm*1.93);
      gl_Position=projectionMatrix*viewMatrix*vec4(wpos,1.);
    }
  `;
  const fs=`
    varying vec3 wpos;
    uniform float tm,extraDistance;
    uniform sampler2D textureMap,relief;
    uniform vec3 deep,bay,beach,sky;
    float n(vec2 uv){return texture2D(textureMap,uv).b;}
    void main() {
      vec2 p=wpos.xz;
      vec3 v=normalize(cameraPosition-wpos);
      float far=distance(cameraPosition,wpos);
      float depth=max(0.,(0.5-texture2D(relief,p/384.+.5).r)*32.);
      float bed=n(p*.025)*.7+.3*n(p*.117);
      vec2 b=texture2D(textureMap,p*vec2(.015,.045)+tm*vec2(.005,.011)).rg-.5;
      vec2 c=texture2D(textureMap,p*vec2(.078,.125)+tm*vec2(-.018,.023)+b*.007).rg-.5;
      vec2 d=texture2D(textureMap,p*vec2(.26,.37)+tm*vec2(-.046,-.031)).rg-.5;
      vec2 slope=b*.32+c*.236+d*.107;
      vec3 norm=normalize(vec3(slope.x,1.,slope.y));
      float coast=1.-smoothstep(1.,10.,depth+bed*3.-1.);
      float crest=1.-smoothstep(.15,3.,depth-b.y*.72+bed*.67);
      vec3 col=mix(deep,bay,coast*.92+bed*.081);
      col=mix(col,beach,crest*.78);
      col*=.74+.25*bed+.14*n(p*.006)+.14*slope.y;
      float sparkle=max(0.,dot(norm,normalize(normalize(vec3(0.56,.78,-.53))+v)));
      float fr=.034+.69*pow(1.-max(dot(norm,v),0.),4.);
      col=mix(col,sky,fr);
      col+=vec3(1.,.936,.74)*(pow(sparkle,265.)*.46+pow(sparkle,28.)*.077);
      float wave=n(p*.093+vec2(.02*tm,0.)+b*.04)*.7+n(p*.337)*.3;
      float foam=(1.-smoothstep(.13,1.68,depth+wave*.86+sin(tm*1.9+bed*6.28)*.28))*(.38+.62*smoothstep(.32,.59,wave));
      foam+=coast*.63*smoothstep(.62,.81,wave)*smoothstep(.22,.8,sin(depth*4.5-tm*1.6+bed*4.));
      col=mix(col,vec3(.85,.98,.98),min(1.,foam));
      col+=.035*vec3(.29,.82,.91)*sin(slope.x*9.+slope.y*4.);
      col=mix(col,sky,smoothstep(185.,510.,far-extraDistance)*.97);
      gl_FragColor=vec4(col,1.);
    }
  `;
  const palettes=[
    {shallow:0x94e1ce,water:0x129299,ocean:0x0e435f,sky:0xa2c7dc,earth:0xaaa66a,grass:0x426340,sand:0xd6b980,rock:0x696b63},
    {shallow:0xf1d5a2,water:0x499297,ocean:0x1f485f,sky:0xf3c59b,earth:0xd6a361,grass:0x9b633b,sand:0xf0d198,rock:0x96482c},
    {shallow:0xa5dee4,water:0x528fa4,ocean:0x183451,sky:0xbfd7ef,earth:0xf4f6f8,grass:0x8dabb8,sand:0xc3d7df,rock:0x69768b}
  ];
  const grain=oceanNoise();
  function terrain(map){
    const pal=palettes[map.id],random=I.rand(map.seed);
    const root=new G.Group();
    const outcrops=[];
    for(let i=0;i<22;i++){
      const a=PI*2*i/22,r=168+random()*21;
      outcrops.push({x:1.07*r*sin(a),z:r*cos(a),r:14+random()*26,alt:10+random()*28});
    }
    const all=[...map.nodes,...outcrops];
    function height(x,z){
      let h=-18;
      const perturb=(f(x*.079,z*.079)-.5)*6.1+(g(x*.177,z*.177)-.5)*2.43+(g(x*.47,z*.47)-.5)*1.039;
      for(const n of all){
        const dx=x-n.x,dz=z-n.z;
        if(abs(dx)>n.r+18||abs(dz)>n.r+18)continue;
        const d=Math.sqrt(dx*dx+dz*dz),edge=n.r-d+perturb;
        if(n.alt){
          h=max(h,edge<0?edge*.61:Math.pow(edge/n.r,.89)*n.alt*(.57+g(x*.134,z*.134)*.91));
        }else{
          const mound=ease(.01,6.4,edge);
          const rough=f(x*.14,z*.14)*.61+g(x*.27,z*.27)*.32;
          const blanket=1-ease(.53,.8,d/n.r);
          const y=edge<0?edge*.69:.15+2.31*mound+(rough-.4)*.61*mound;
          h=max(h,lerp(y,2.5,blanket));
        }
      }
      return h;
    }
    function spot(x,z){
      const n=I.closest(map,x,z),dist=I.dist(n,{x,z});
      let road=1e3,surface=height(x,z);
      for(const link of map.bridges){
        const a=(x-link.p.x)*link.ux+(z-link.p.z)*link.uz;
        if(a<0||a>link.l)continue;
        const d=abs((x-link.p.x)*link.uz-(z-link.p.z)*link.ux);
        road=min(d,road);
        if(d<2.91)surface=max(surface,bridgeY(a,link));
      }
      return {road,n,dist,surface};
    }
    function bridgeY(a,l){
      const from=l.p.r*.62,to=l.l-l.q.r*.62;
      if(a<from||a>to)return 2.54;
      return 2.59+2.76*sin(PI*(a-from)/(to-from));
    }
    const size=384,divs=I.capture?256:448;
    const geo=new G.PlaneGeometry(size,size,divs,divs).rotateX(-PI*.5);
    const pos=geo.attributes.position,colors=[],base=new G.Color(),rock=new G.Color(pal.rock),
      grass=new G.Color(pal.grass),sand=new G.Color(pal.sand),earth=new G.Color(pal.earth),pathColor=new G.Color(map.id===2?0xaabac3:0xb79b6a);
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getZ(i),h=height(x,z);
      pos.setY(i,h);
      const patches=.61*g(.143*x,.143*z)+.39*f(.312*x,.312*z);
      base.copy(grass).lerp(earth,patches).lerp(sand,1-ease(.61,2.31,h+patches*.42));
      if(h>3)base.lerp(rock,ease(3,8,h)).lerp(earth,ease(12,28,h));
      if(h>1.5&&h<3.5){
        let road=99;
        for(const l of map.bridges) {
          const a=(x-l.p.x)*l.ux+(z-l.p.z)*l.uz;
          if(a>=0&&a<=l.l)road=min(road,abs((x-l.p.x)*l.uz-(z-l.p.z)*l.ux));
        }
        base.lerp(pathColor,1-ease(1.5,3.25,road+patches*.57));
      }
      base.multiplyScalar(.82+f(x*.37,z*.37)*.25+g(x*1.25,z*1.25)*.16);
      colors.push(base.r,base.g,base.b);
    }
    geo.setAttribute('color',new G.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    const ground=new G.MeshStandardMaterial({vertexColors:true,roughness:.97});
    ground.onBeforeCompile=shader=>{
      shader.uniforms.rocky={value:grain};
      shader.fragmentShader='uniform sampler2D rocky;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 wp=(vec4(-vViewPosition,1.)*viewMatrix).xyz+cameraPosition;
        vec2 co=wp.xz+wp.y*.6;
        float detail=texture2D(rocky,co*.061).b*.45+texture2D(rocky,co*.174).b*.35+texture2D(rocky,co*.458).b*.2;
        diffuseColor.rgb*=.37+1.04*detail+.22*texture2D(rocky,co*.116).a;
      `);
    };
    const land=new G.Mesh(geo,ground);land.name='Island_Terrain';land.receiveShadow=true;land.castShadow=true;root.add(land);
    const resolution=768,buf=new Uint8Array(resolution**2*4);
    for(let j=0;j<resolution;j++)for(let i=0;i<resolution;i++){
      const h=height(((i+.5)/resolution-.5)*size,((j+.5)/resolution-.5)*size);
      buf[(j*resolution+i)*4]=clamp(128+h*8,0,255);
    }
    const relief=new G.DataTexture(buf,resolution,resolution);
    relief.minFilter=relief.magFilter=G.LinearFilter;relief.needsUpdate=true;
    const rgb=hex=>new G.Color(hex).convertLinearToSRGB();
    const seaMat=new G.ShaderMaterial({uniforms:{tm:{value:0},extraDistance:{value:0},textureMap:{value:grain},relief:{value:relief},
      deep:{value:rgb(pal.ocean)},bay:{value:rgb(pal.water)},beach:{value:rgb(pal.shallow)},sky:{value:rgb(pal.sky)}},
      vertexShader:vs,fragmentShader:fs});
    const sea=new G.Mesh(new G.PlaneGeometry(1450,1450,220,220).rotateX(-PI*.5),seaMat);sea.name='Ocean';root.add(sea);
    const b=new I.Batch();
    for(const l of map.bridges){
      const start=l.p.r*.62,end=l.l-l.q.r*.62,len=end-start,count=Math.ceil(len/3.29),step=len/count;
      for(let j=0;j<count;j++){
        const d=start+(j+.5)*step,x=l.p.x+l.ux*d,z=l.p.z+l.uz*d,y=bridgeY(d,l);
        const dy=bridgeY(d+step*.5,l)-bridgeY(d-step*.5,l);
        const rx=-Math.atan2(dy,step);
        b.box(x,y-.413,z,5.33,.873,step+.219,0x586165,rx,l.yaw);
        if(j%2===0)b.box(x,y+.059,z,.127,.042,step*.81,0xdedfc7,rx,l.yaw);
        for(const sign of [-1,1]){
          const X=x+sign*l.uz*2.53,Z=z-sign*l.ux*2.53;
          b.box(X,y+.147,Z,.214,.43,step+.158,0xb5b7ac,rx,l.yaw);
          if(j%3===0){
            b.box(X,y+.427,Z,.26,.38,.39,0xffac2a,0,l.yaw);
            b.cyl(X,y*.5-.49,Z,.371,.459,y+.87,0x7e8581,8);
          }
          if(j===0 || j===count-1)b.box(X,y+.693,Z,.67,1.46,1.089,0xe1a436,0,l.yaw);
        }
      }
      b.part('bridge_'+l.p.i+'_'+l.q.i);
    }
    const palms=map.id!==2;
    const trunkMat=map.id===2?0x51453f:0x836444;
    const treeGeos=[];
    for(let j=0;j<4;j++){
      const pine=!palms||(j===3&&map.id===0);
      const tb=new I.Batch();
      if(pine){
        tb.cyl(0,2,0,.11,.251,4,trunkMat,6);
        for(let k=0;k<4;k++){
          const r=1.39-k*.21;
          tb.cyl(0,1.88+k*1.1,0,.048,r,2.8,k%2?0x295844:0x356849,8);
          if(map.id===2)tb.cyl(0,2.28+k*1.1,0,.048,r*.84,2.34,0xe0e8ea,8);
        }
      }else{
        const h=3.98+random()*2.4,bend=.42+random()*.53;
        tb.line(0,-.22,0,bend*.74,h*.5,0,.172,trunkMat);
        tb.line(bend*.74,h*.5,0,bend,h,0,.133,trunkMat);
        for(let k=0;k<12;k++){
          const a=2.4*k,l=1.7+random()*1.84,rise=random()*1.16+.39;
          const color=[0x385c32,0x649039,0x264a32,0x316342][(j+k)%4];
          const palm=new G.PlaneGeometry(.82,l,2,5).rotateX(-PI*.5);
          const p=palm.attributes.position;
          for(let i=0;i<p.count;i++){
            const u=(p.getZ(i)+l*.5)/l,width=.14+sin(PI*u);
            p.setXYZ(i,p.getX(i)*width,sin(PI*u*.88)*rise-u*u*(k%2?.65:1.37)-abs(p.getX(i))*.5,u*l);
          }
          palm.computeVertexNormals();
          tb.add(palm,color,bend,h,0,0,a);
        }
      }
      treeGeos.push(tb.geo());
      if(I.capture)I.capture((pine?'pine':'palm')+'_'+j,new G.Mesh(treeGeos[j],foliageSource()));
      function foliageSource(){return new G.MeshStandardMaterial({side:G.DoubleSide,vertexColors:true});}
    }
    const foliage=new G.MeshStandardMaterial({vertexColors:true,side:G.DoubleSide,roughness:.94});
    const trees=treeGeos.map(geo=>new G.InstancedMesh(geo,foliage,1200)),counts=[0,0,0,0];
    const obj=new G.Object3D();
    for(const n of map.nodes){
      for(let i=0;i<265;i++){
        const a=random()*PI*2,r=n.r*(.61+random()*.39);
        const x=n.x+r*sin(a),z=n.z+r*cos(a),y=height(x,z);
        if(spot(x,z).road<3.86||y<.42)continue;
        if(random()<(map.id===1?.23:.74)&&r<n.r*.941){
          const k=floor(random()*4);
          obj.position.set(x,y-.21,z);obj.scale.setScalar(.42+random()**1.5*(n.home?.89:.97));
          obj.rotation.y=random()*6.28;obj.updateMatrix();trees[k].setMatrixAt(counts[k]++,obj.matrix);
        }else if(random()<.68){
          const scale=.73+random()**2*2.41;
          const geo=new G.IcosahedronGeometry(1,1).scale(scale,scale*(.55+random()*.447),scale*.85);
          if(I.capture&&!root.userData.hasRock){
            root.userData.hasRock=true;I.capture('boulder',new G.Mesh(geo.clone(),new G.MeshStandardMaterial({color:pal.rock})));
          }
          b.add(geo,random()>.49?pal.rock:0x8b8980,x,y-.23,z,random(),a,random());
        }
      }
    }
    trees.forEach((tree,j)=>{tree.count=counts[j];tree.castShadow=true;tree.receiveShadow=true;root.add(tree);});
    root.add(b.mesh(I.surface));
    function dispose(){
      root.traverse(obj=>{if(obj.isInstancedMesh)obj.dispose();if(obj.geometry)obj.geometry.dispose();});
      for(const m of [ground,seaMat,foliage,relief])m.dispose();
    }
    return {root,height,spot,pal,land,sea,dispose,distance:seaMat.uniforms.extraDistance,update:time=>{seaMat.uniforms.tm.value=time;}};
  }
  I.terrain=terrain;
})(Isles,THREE);
