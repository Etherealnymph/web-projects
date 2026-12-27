/* Magnetic observatory. All paths, shells and particles are generated in 3D. */
window.Observatory=(()=>{
  const S=Space,{T,V,tau,color,scene,camera,ctl,player,clock,settings,rnd,clamp}=S;
  if(!T)return {};
  const A=Art,{group,add,mat,unlit,box,sphere,cylinder,ring,glow,canvasTex,sprite,instance,cleanup}=A,F=Field;
  const darkMetal=mat('#3f5073',.67,.255),steel=mat('#c8d9e6',.62,.22),copper=mat('#df7337',.55,.29);
  const gold=unlit('#ffda94'),aqua=unlit('#66f4ff'),blue=unlit('#5e9fff');
  const random=rnd(238001);
  let room,sky,stars,base,ship,fieldLines,markers=[],targets=[],vectors=[],arcs=[],m,channels,settings3d,impact,pulse;
  let blast,swarm,flightPath,trajectory,orbitTime=0,simTime=0,vectorGrid,wave,design,track;
  const upward=V(0,1,0),eye=V(),pointer=V();
  function galaxy(){
    const seeds=Float32Array.from({length:65536},random);
    const noise=(x,y)=>{
      let u=Math.floor(x),v=Math.floor(y),dx=x-u,dy=y-v;
      const i=((u&255)+(v<<8))&65535,j=(i+256)&65535;
      dx=dx*dx*(3-2*dx);dy=dy*dy*(3-2*dy);
      return (1-dy)*(seeds[i]*(1-dx)+seeds[i+1&65535]*dx)+dy*(seeds[j]*(1-dx)+seeds[j+1&65535]*dx);
    };
    const tex=canvasTex(1536,768,(g,w,h)=>{
      const img=g.createImageData(w,h);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=(y*w+x)*4,u=x/w*tau,v=y/h;
        let ax=Math.sin(u)*2.5+3,ay=v*8+Math.cos(u)*2+17;
        const f=noise(ax,ay),p=ay+f*.77,q=ax+f*.35;
        let n=.57*f+.27*noise(q*2,p*2)+.18*noise(q*4,p*4)+.089*noise(q*8,p*8)+.044*noise(q*16,p*16)+.028*noise(q*32,p*32);
        n=Math.pow(Math.max(0,n-.135),2.9);
        const band=Math.exp(-Math.pow((v-.58+.105*Math.sin(u*2+.4)+.053*Math.sin(u*5)+.1*f)*6.6,2));
        const b=band*n*3.18,side=.5+.5*Math.sin(u*4-1.2),grain=(random()-.5)*2.3;
        const edge=2.5+4.5*band+grain*.35;
        img.data[i]=edge+b*(75-60*side);img.data[i+1]=edge*1.55+b*(38+32*side);
        img.data[i+2]=edge*3.35+b*141;img.data[i+3]=255;
      }
      g.putImageData(img,0,0);
    });
    sky=add(scene,new T.SphereGeometry(158,54,32),new T.MeshBasicMaterial({map:tex,side:T.BackSide,depthWrite:false,fog:false}));sky.renderOrder=-30;
    const n=6900,a=new Float32Array(n*3),sizes=new Float32Array(n),tones=new Float32Array(n*3);
    for(let i=0;i<n;i++){
      const c=random()*2-1,s=Math.sqrt(1-c*c),t=tau*random(),k=i*3;
      a[k]=s*Math.cos(t)*100;a[k+1]=c*100;a[k+2]=s*Math.sin(t)*100;
      sizes[i]=1.2+Math.pow(random(),7)*3.95;
      const shade=color(['#d3e2ff','#a1ccff','#8defff','#fff4d6','#b9b8ff'][i%5]).multiplyScalar(.38+random()*.62);
      shade.toArray(tones,k);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(a,3));geometry.setAttribute('aSize',new T.BufferAttribute(sizes,1));
    geometry.setAttribute('aColor',new T.BufferAttribute(tones,3));
    stars=new T.Points(geometry,new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uTime:{value:0},uDpr:{value:1}},
      vertexShader:'attribute float aSize;attribute vec3 aColor;varying vec3 vColor;uniform float uTime,uDpr;void main(){vColor=aColor*(.72+.28*sin(uTime*1.17+position.x)); gl_PointSize=aSize*uDpr;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec3 vColor;void main(){float i=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vColor,(1.-smoothstep(.0,1.,i))*.97);}'
    }));stars.renderOrder=-28;scene.add(stars);
    for(let i=0;i<24;i++){
      const size=.33+random()*.55,t=tau*random(),s=(random()-.5)*80;
      const a=group(stars,Math.sin(t)*75,s,Math.cos(t)*75);
      glow(a,'#7dc4ff',size*2.7,0,0,0,.56);
      for(let j=0;j<2;j++){
        const ray=glow(a,'#bbdfff',size*2,0,0,0,.45);ray.scale.y=size*.16;ray.material.rotation=j*Math.PI*.5;
      }
    }
  }
  function well(){
    const deck=group(scene,0,-3.66,0);
    const tex=canvasTex(1536,1536,(g,w,h)=>{
      g.translate(w/2,h/2);
      const grad=g.createRadialGradient(0,0,0,0,0,w*.49);
      grad.addColorStop(0,'#183d7611');grad.addColorStop(.62,'#1379bc13');grad.addColorStop(1,'#15105200');
      g.fillStyle=grad;g.fillRect(-w/2,-w/2,w,w);
      for(let i=1;i<=68;i++){
        const r=i*10;
        if(i%4!==0&&i!==66&&i!==67)continue;
        g.strokeStyle=i>=64?'#79a9fe66':i%16===0?'#5ba2ff7b':'#7cbaff32';
        g.lineWidth=i===64?2.7:1.5;g.beginPath();g.arc(0,0,r,0,tau);g.stroke();
      }
      for(let i=0;i<144;i++){
        g.rotate(tau/144);g.strokeStyle=i%6===0?'#83dbff8b':'#6da6ff70';
        g.lineWidth=i%6===0?2.6:1.6;
        g.beginPath();g.moveTo(0,657);g.lineTo(0,i%6===0?631:647);g.stroke();
        if(i%9===0){g.strokeStyle='#77b0f538';g.lineWidth=1.4;g.beginPath();g.moveTo(0,16);g.lineTo(0,626);g.stroke()}
      }
      g.fillStyle='#81ceff96';g.textAlign='center';g.font='600 20px Consolas';
      for(let i=0;i<4;i++){g.fillText(['−Z','+X','+Z','−X'][i],0,-688);g.rotate(tau/4)}
    });
    const mesh=add(deck,new T.PlaneGeometry(19.2,19.2),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.81}));
    mesh.rotation.x=-Math.PI*.5;
    return deck;
  }
  function plasma(tint,hot){
    return new T.ShaderMaterial({
      uniforms:{t:{value:0},tint:{value:color(tint)},fire:{value:color(hot)}},
      vertexShader:'varying vec3 p; varying vec3 N;varying vec3 V; void main(){p=position;N=normalize(normalMatrix*normal);vec4 w=modelViewMatrix*vec4(position,1.);V=-w.xyz;gl_Position=projectionMatrix*w;}',
      fragmentShader:[
        'varying vec3 p,N,V;uniform vec3 tint,fire;uniform float t;',
        'float hash(vec3 a){a=fract(a*.1031);a+=dot(a,a.zyx+33.33);return fract((a.x+a.y)*a.z);}',
        'float n(vec3 v){vec3 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);',
        'return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),',
        'mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1)),f.x),f.y),f.z);}',
        'void main(){vec3 q=p*3.35+vec3(0,t*.28,t*.15);float a=n(q);float v=.5*a+.27*n(q*2.2+a*2.)+.15*n(q*4.7+a*3.)+.08*n(q*11.9);',
        'float edge=1.-clamp(dot(normalize(N),normalize(V)),0.,1.);vec3 c=mix(tint*.36,fire,smoothstep(.24,.86,v));',
        'c=mix(c,vec3(1.,.99,.96),pow(edge,2.)*.95+smoothstep(.665,.86,v)*.8);gl_FragColor=vec4(c,1.);',
        '#include <encodings_fragment>',
        '}'].join('\n')
    });
  }
  function source(a,j){
    const [x,y,z,q]=a,isHot=q>0,c=isHot?'#ff6537':'#238dff',h=isHot?'#ffb952':'#51edff';
    const p=group(room,x,y,z),r=Math.min(.85,.39+.25*Math.abs(q/8));
    const sun=sphere(p,r,plasma(c,h),0,0,0,52);
    glow(p,c,r*7,0,0,0,.69);glow(p,c,r*4.6,0,0,0,.9);
    const axis=group(p);axis.rotation.set(.42,0,isHot?-.47:.47);
    for(let i=0;i<3;i++){
      const spin=group(axis);spin.rotation.y=tau/6*i;
      ring(spin,r*1.33,.008,unlit(h));
      for(let k=0;k<2;k++){
        ring(spin,r*1.35,.031,steel,0,0,0,k*Math.PI+.18,1.15,23);
        ring(spin,r*1.4,.013,unlit(h),0,0,0,k*Math.PI+.23,.99,22);
        const angle=k*Math.PI+1.37;
        sphere(spin,.046,unlit('#fffcdf'),Math.cos(angle)*r*1.34,Math.sin(angle)*r*1.34,0,10);
      }
    }
    A.batch(axis);
    const symbol=canvasTex(128,128,g=>{
      g.strokeStyle='#fff';g.shadowColor=isHot?'#871627':'#00438c';g.shadowBlur=15;
      g.lineWidth=15;g.lineCap='round';g.beginPath();g.moveTo(27,64);g.lineTo(101,64);
      if(isHot){g.moveTo(64,27);g.lineTo(64,101)}g.stroke();
    });
    const sign=sprite(p,symbol,0xffffff,r*1.2,r*1.2);
    sign.material.depthTest=false;sign.renderOrder=8;
    const light=new T.PointLight(c,2.6,4.8,1.7);p.add(light);
    targets.push({node:sun,type:'source',key:j});
    arcs.push({axis,sun,p,sign,r,type:'source',j});
  }
  function magnet(){
    const shell=group(room),band=group(shell);
    for(let i=0;i<8;i++){
      const y=(i-3.5)*.128;
      const wire=ring(band,.437,.054,copper,0,y,0);
      wire.rotation.x=Math.PI/2;
      if(i%2===0)ring(band,.492,.009,gold,0,y,0).rotation.x=Math.PI/2;
    }
    cylinder(band,.33,1.33,steel);cylinder(band,.28,1.45,blue);
    for(const i of [-1,1]){
      cylinder(band,.54,.14,darkMetal,0,i*.6,0);
      cylinder(band,.557,.023,i===1?gold:aqua,0,i*.64,0);
      ring(band,.575,.012,gold,0,i*.87,0).rotation.x=Math.PI/2;
      glow(shell,i===1?'#ff9a32':'#35deff',1.44,0,i*.75,0,.47);
    }
    A.batch(band);arcs.push({type:'coil',p:shell});
  }
  function streamMesh(parent,curves,index){
    const positions=[],others=[],data=[],indices=[],heads=[];
    let n=0;
    const isMag=index>1;
    for(let c=0;c<curves.length;c++){
      const points=curves[c],total=points.length-1;
      let length=0;
      for(let i=0;i<=total;i++){
        const a=points[i],b=points[Math.min(total,i+1)],d=points[Math.max(0,i-1)];
        if(i)length+=Math.hypot(a[0]-d[0],a[1]-d[1],a[2]-d[2]);
        positions.push(...a,...a);
        const t=[b[0]-d[0],b[1]-d[1],b[2]-d[2]];
        others.push(...t,...t);
        const phase=c*.61218;
        data.push(-1,length,phase,i/total,1,length,phase,i/total);
        if(i<total)indices.push(n,n+1,n+2,n+1,n+3,n+2);
        n+=2;
        if((c%2===0&&i===Math.floor(total*(.32+.1*(c%5)))||c%5===1&&i===Math.floor(total*.68))&&Math.hypot(...t)>.002)
          heads.push([V(...a),V(...t).normalize()]);
      }
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geom.setAttribute('tangent3',new T.Float32BufferAttribute(others,3));
    geom.setAttribute('aData',new T.Float32BufferAttribute(data,4));geom.setIndex(indices);
    const u={uTime:{value:0},uResolution:{value:new T.Vector2(innerWidth,innerHeight)},uAlpha:{value:1},uColor:{value:color(F.subtypes[index].color).convertLinearToSRGB()},uSpeed:{value:1},uWidth:{value:3.8},uSplit:{value:0},uTint:{value:0}};
    const shader=new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,uniforms:u,
      vertexShader:[
        'attribute vec3 tangent3;attribute vec4 aData;varying vec4 v;varying float fade;uniform vec2 uResolution;uniform float uWidth,uSplit;',
        'void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vec4 d=projectionMatrix*modelViewMatrix*vec4(tangent3,0.);',
        'vec2 along=(d.xy*p.w-p.xy*d.w)*uResolution;vec2 offset=vec2(-along.y,along.x)/max(.000001,length(along));',
        'p.xy+=offset*2.*(aData.x*uWidth+uSplit)*p.w/uResolution;gl_Position=p;v=aData;fade=(1.-smoothstep(8.,13.5,length(position)))*(.9-.42*smoothstep(16.,25.,p.w));}'
      ].join('\n'),
      fragmentShader:[
        'varying vec4 v;varying float fade;uniform vec3 uColor;uniform float uTime,uAlpha,uSpeed,uTint;',
        'void main(){float d=abs(v.x);float phase=fract(v.y*.325-uTime*uSpeed*.54+v.z);',
        'float peak=pow(max(0.,1.-abs(phase-.86)*11.),2.1);float trail=smoothstep(.50,.86,phase)*(1.-smoothstep(.84,.88,phase));',
        'float core=(1.-smoothstep(.03,.235,d));float aura=exp(-4.8*d)*(1.-smoothstep(.8,1.,d));',
        'vec3 c=mix(uColor,mix(vec3(1.,.35,.15),uColor,smoothstep(.0,.38,v.w)),uTint);',
        'float energy=(.55+trail*.34+peak*1.25);gl_FragColor=vec4(c+peak*.75,clamp(uAlpha*fade*energy*(core*.84+aura*.37+peak*aura*.8),.0,1.));}'
      ].join('\n')
    });
    const mesh=add(parent,geom,shader);
    mesh.frustumCulled=false;
    const arrows=instance(parent,new T.ConeGeometry(.052,.20,6),new T.MeshBasicMaterial({color:F.subtypes[index].color,transparent:true,opacity:.85,depthWrite:false}),heads.length,(d,i)=>{
      d.position.copy(heads[i][0]);d.quaternion.setFromUnitVectors(upward,heads[i][1]);
    });
    return {mesh,arrows,u,index,isMag};
  }
  function paths(){
    if(fieldLines)cleanup(fieldLines);
    fieldLines=group(room);channels=[];
    const electrical=[],magnetic=[];
    if(m.uniform){
      for(let i=-3;i<=3;i++)for(const z of [-3,0,3]){
        electrical.push([[-8,i-2.28,z],[8,i+2.28,z]]);
        magnetic.push([[i*1.7,-4,z],[i*1.7,5,z]]);
      }
    }else if(!m.wave){
      for(const a of m.charges){
        if(a[3]*m.flux<=0)continue;
        const polar=[.28,.55,.87,1.17,1.47,1.74,2.04,2.38,2.71];
        for(let k=0;k<polar.length;k++){
          const count=k<2?4:k>5?5:7;
          for(let j=0;j<count;j++){
            if(m.charges.length>2&&j%2)continue;
            const t=tau*j/count+k*.173,alpha=polar[k],r=.70,sgn=m.flux>0?1:-1;
            const fil=F.stream(m,[a[0]+sgn*r*Math.cos(alpha),a[1]+r*Math.sin(alpha)*Math.cos(t),a[2]+r*Math.sin(alpha)*Math.sin(t)],false,1,445,.119);
            electrical.push(fil);
            if(m.charges.length===2&&Math.hypot(...fil.at(-1))>9&&fil.at(-1)[0]<0)electrical.push(fil.map(([x,y,z])=>[-x,y,z]).reverse());
          }
        }
      }
      if(electrical.length===0)for(const a of m.charges)for(let i=0;i<26;i++){
        const y=1-2*(i+.5)/26,s=Math.sqrt(1-y*y);
        electrical.push(F.stream(m,[a[0]+.69*s*Math.cos(i*2.4),a[1]+.69*y,a[2]+.69*s*Math.sin(i*2.4)],false,-1,96,.14).reverse());
      }
      for(const radius of [1.6,2.7,4.1,5.9,7.8]){
        for(let j=0;j<8;j++){
          const t=j*tau/8+radius*.1,points=[];
          const a=Math.asin(Math.sqrt(.91/radius)),n=84;
          for(let k=0;k<=n;k++){
            const angle=a+(Math.PI-2*a)*k/n,r=radius*Math.sin(angle)**2;
            points.push([r*Math.sin(angle)*Math.cos(t),r*Math.cos(angle),r*Math.sin(angle)*Math.sin(t)]);
          }
          magnetic.push(m.mag<0?points.reverse():points);
        }
      }
    }
    if(m.wave)return;
    for(let i=0;i<4;i++)channels.push(streamMesh(fieldLines,i<2?electrical:magnetic,i));
    stylePaths();
  }
  function stylePaths(){
    if(!channels)return;
    const s=settings3d;
    for(const {mesh,arrows,index,u,isMag} of channels){
      const active=s.focus===index,companion=s.layers[index],dual=s.layers[index^1]||s.focus===(index^1);
      const faint=s.context&&((s.focus<2)!==(index<2))&&(index===0||index===2)&&!s.layers[index^1];
      mesh.visible=active||companion||faint;
      arrows.visible=s.arrows&&(active||companion);
      u.uAlpha.value=active?(m.uniform?.63:.91):companion?.62:.12;
      u.uWidth.value=active?(S.width<690?2.85:4.1):2.75;
      u.uSplit.value=dual&&(companion||active)?(index%2?2.6:-2.6):0;
      u.uTint.value=index===0&&!m.uniform?.94:0;
      u.uSpeed.value=(isMag?1.14:.88)*Math.min(1.55,Math.pow(index===0?1/m.er:index===2?m.mr:1,.42));
      arrows.material.opacity=active?.85:.5;
    }
  }
  function relay(parent,pos,id){
    const body=group(parent,...pos),shell=group(body),spin=group(body);
    shell.rotation.x=.65;shell.rotation.y=-.24;
    const chrome=mat('#c0cce1',.65,.23),belt=unlit('#ffcd77');
    for(let i=0;i<3;i++){
      const start=tau*i/3;
      ring(shell,.41,.046,chrome,0,0,0,start,1.52,19);
      ring(shell,.375,.018,belt,0,0,0,start,1.74,20);
    }
    const outer=add(spin,new T.OctahedronGeometry(.23),new T.MeshStandardMaterial({color:'#ffedc1',emissive:'#d06d17',emissiveIntensity:1.2,flatShading:true,roughness:.25,metalness:.55}));
    glow(body,'#ffc355',1.98,0,0,0,.55);
    const aura=ring(spin,.49,.009,gold);aura.rotation.y=.43;
    targets.push({node:outer,type:'relay',key:id});
    const mark=S.mark('point'+id,body.position,'<i></i><span>'+S.pad(id+1)+'</span>','前往信标 '+(id+1),'waypoint');
    mark.lift=.86;mark.declutter=true;mark.dock=true;
    markers.push({mark,body,shell,spin,outer,aura,id});
  }
  function gate(pos){
    if(impact)cleanup(impact);
    impact=group(room,...pos);
    ring(impact,.54,.061,steel);ring(impact,.48,.024,gold);
    for(let j=0;j<4;j++)ring(impact,.65,.024,gold,0,0,0,j*tau/4,.8,15);
    glow(impact,'#ffc253',1.5,0,0,0,.58);
    impact.rotation.y=.82;
  }
  function guideVectors(){
    for(let i=0;i<4;i++){
      const c=F.subtypes[i].color;
      const body=group(room),bar=cylinder(body,.019,1,unlit(c),0,.5,0,7);
      const head=cylinder(body,.084,.232,unlit(c),0,1,0,12,0);
      const text=canvasTex(64,64,(g,w,h)=>{g.font='italic 700 49px Consolas';g.textAlign='center';g.fillStyle=c;g.fillText('EDBH'[i],w*.5,50)});
      const tag=sprite(body,text,0xffffff,.33,.33,0,1.26,0);
      tag.material.depthTest=false;tag.renderOrder=9;
      vectors.push({body,bar,head,tag});
    }
    const points=[];
    for(let x=-6;x<=6;x+=1.5)for(let y=-3;y<=3;y+=1.5)for(let z=-4;z<=4;z+=2)points.push(V(x,y,z));
    const geo=new T.ConeGeometry(.065,.33,6);
    vectorGrid=instance(room,geo,new T.MeshBasicMaterial({transparent:true,opacity:.68,depthWrite:false,color:'#7fe4ff'}),points.length,()=>{});
    vectorGrid.userData.points=points;
    vectorGrid.frustumCulled=false;
    vectorGrid.visible=false;
  }
  const helper=new T.Object3D();
  function updateVectors(){
    const s=settings3d,mag=s.focus>=2;
    const {vectors:dirs,readings}=F.sample(m,player.x,player.y,player.z,simTime);
    for(let i=0;i<4;i++){
      const {body,bar,head,tag}=vectors[i];
      body.visible=(s.focus===i||s.layers[i])&&ctl.mode!==2&&s.vectors&&readings[i]>1e-8;
      if(!body.visible)continue;
      const length=(s.focus===i?1.05:.69)+Math.min(1,Math.log1p(readings[i]/[4,.05,1,1][i])*.35);
      body.position.copy(player);
      if(i%2&&(s.layers[i-1]||s.focus===i-1))body.position.y+=.23;
      body.quaternion.setFromUnitVectors(upward,pointer.fromArray(dirs[i]).normalize());
      bar.scale.y=length;bar.position.y=length*.5;head.position.y=length;tag.position.y=length+.27;
    }
    vectorGrid.visible=s.grid;
    if(!vectorGrid.visible)return;
    const pts=vectorGrid.userData.points;
    const fn=mag?F.Hfield:F.Efield;
    const a=[0,0,0];vectorGrid.material.color.set(F.subtypes[s.focus].color);
    for(let i=0;i<pts.length;i++){
      const p=pts[i];
      fn(m,p.x,p.y,p.z,simTime,a);pointer.fromArray(a);
      const k=pointer.length();
      helper.position.copy(p);helper.quaternion.setFromUnitVectors(upward,pointer.normalize());
      helper.scale.setScalar(k<1e-10?0:Math.min(1.6,.45+Math.log1p(k)*.4));
      helper.updateMatrix();vectorGrid.setMatrixAt(i,helper.matrix);
    }
    vectorGrid.instanceMatrix.needsUpdate=true;
  }
  function buildWave(){
    wave=group(room);wave.userData.beams=[];
    const origins=[-2.3,0,2.3];
    for(const z of origins){
      A.line(wave,[[-8,0,z],[8,0,z]],'#cfe5ff',.5);
      for(let j=0;j<2;j++){
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.BufferAttribute(new Float32Array(241*3),3));
        const c=j?'#ffa54d':'#64eeff';
        const curve=new T.Line(geo,new T.LineBasicMaterial({color:c,transparent:true,opacity:z===0?.99:.55}));
        curve.frustumCulled=false;wave.add(curve);
        const shafts=instance(wave,new T.CylinderGeometry(.014,.014,1,5),new T.MeshBasicMaterial({color:c,transparent:true,opacity:z===0?.95:.42}),41,()=>{});
        const tips=instance(wave,new T.ConeGeometry(.057,.19,6),new T.MeshBasicMaterial({color:c}),41,()=>{});
        shafts.frustumCulled=tips.frustumCulled=false;
        wave.userData.beams.push({curve,shafts,tips,z,j});
      }
    }
    for(const x of [-7.95,7.95]){
      const ringA=ring(wave,2.7,.075,steel,x);ringA.rotation.y=Math.PI/2;
      ring(wave,2.56,.021,x<0?aqua:gold,x).rotation.y=Math.PI/2;
    }
  }
  function waveTick(){
    if(!wave)return;
    for(const {curve,shafts,tips,z,j} of wave.userData.beams){
      const col=F.subtypes[j?(settings3d.focus===3?3:2):(settings3d.focus===1?1:0)].color;
      curve.material.color.set(col);shafts.material.color.set(col);tips.material.color.set(col);
      const pos=curve.geometry.attributes.position;
      for(let i=0;i<241;i++){
        const x=(i-120)/15;
        const a=Math.cos(F.phase(m,x,simTime)),b=m.mirror?Math.cos(F.phase(m,x,-simTime)):0;
        const amplitude=(j?a-b:a+b)*(m.mirror?1.55:2.1);
        pos.setXYZ(i,x,j?0:amplitude,z+(j?amplitude:0));
        if(i%6===0){
          helper.position.set(x,j?0:amplitude*.5,z+(j?amplitude*.5:0));
          helper.scale.set(1,Math.abs(amplitude),1);helper.rotation.set(j?Math.PI*.5:0,0,amplitude>=0?0:Math.PI);
          helper.updateMatrix();shafts.setMatrixAt(i/6,helper.matrix);
          helper.position.set(x,j?0:amplitude,z+(j?amplitude:0));
          helper.scale.setScalar(Math.min(1,Math.abs(amplitude)*3));helper.updateMatrix();tips.setMatrixAt(i/6,helper.matrix);
        }
      }
      pos.needsUpdate=shafts.instanceMatrix.needsUpdate=tips.instanceMatrix.needsUpdate=true;
    }
  }
  function cannon(){
    const mount=group(room,-4,0,0);
    cylinder(mount,.478,.49,darkMetal,0,-.48,0,12,.74);
    cylinder(mount,.51,.06,aqua,0,-.34,0,12);
    ring(mount,.5,.028,aqua,0,-.116,0).rotation.x=Math.PI/2;
    sphere(mount,.15,unlit('#e6ffff'));glow(mount,'#46e8ff',1.44,0,0,0,.77);
    for(const x of [-6,6])for(const j of [-1,1]){
      const plate=group(room,x,0,j*3.85);
      box(plate,.3,3,.65,darkMetal);box(plate,.034,2.74,.68,j===1?gold:aqua,-Math.sign(x)*.17,0,0);
      for(const sign of [-1,1])box(plate,.45,.15,.77,steel,0,1.5*sign);
    }
  }
  function preview(steps,pos){
    if(trajectory)cleanup(trajectory);
    if(!impact||impact.position.distanceToSquared(V(...pos))>.01)gate(pos);
    trajectory=group(room);
    instance(trajectory,new T.SphereGeometry(.027,6,4),unlit('#a4ffef'),Math.ceil(steps.length/4),(obj,i)=>{
      obj.position.fromArray(steps[i*4]);obj.scale.setScalar(i%5?1:1.9);
    });
    pulse=group(trajectory);
    sphere(pulse,.115,unlit('#e4ffff'));glow(pulse,'#4afffd',1.3,0,0,0,.92);pulse.visible=false;
    flightPath=steps;
  }
  function animateShot(i){
    if(!pulse)return;
    pulse.visible=i>=0;
    if(i>=0)pulse.position.fromArray(flightPath[Math.min(i,flightPath.length-1)]);
  }
  function burst(pos,tint='#65ffef'){
    if(blast)cleanup(blast);
    blast=group(scene);blast.position.copy(pos);blast.userData.life=0;
    const rays=new T.BufferGeometry(),stream=new Float32Array(324);
    for(let i=0;i<54;i++){
      const a=tau*random(),y=random()*2-1,s=Math.sqrt(1-y*y),p=V(Math.sin(a)*s,y,Math.cos(a)*s).multiplyScalar(.4+random()*.85);
      p.toArray(stream,6*i);p.multiplyScalar(1.34).toArray(stream,6*i+3);
    }
    rays.setAttribute('position',new T.BufferAttribute(stream,3));
    blast.add(new T.LineSegments(rays,new T.LineBasicMaterial({color:tint,transparent:true,depthWrite:false,blending:T.AdditiveBlending})));
    const ball=glow(blast,tint,3.2,0,0,0,.68);
    for(let i=0;i<2;i++){
      const halo=ring(blast,.83,.012,new T.MeshBasicMaterial({color:tint,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
      halo.rotation.set(i*1.1,.4,-.45);
    }
  }
  function beacons(){
    swarm=group(room);
    for(let i=0;i<12;i++){
      const radius=1+(i%3)*.29,tint=['#718efa','#ce8fea','#ffb065','#57e6c6'][i%4];
      const y=Math.sin(i*12)*2;
      const points=Array.from({length:76},(_,j)=>{
        const a=j*tau/76+i*.32;
        return [4.3*radius*Math.cos(a),y+1.2*Math.sin(a*2),2.85*radius*Math.sin(a)];
      });
      A.line(swarm,points,tint,.21,true);
    }
  }
  function moveRelay(i,pos){
    if(markers[i])markers[i].body.position.copy(pos);
  }
  // A sampling plane evaluates the same SI field functions as the instrument.
  // Ranges stay fixed when the user moves the probe or changes the material.
  let plane,sectionStamp='',sectionTime=-1;
  const sectionProbe=V(),sectionVector=[0,0,0],axisNames=['','y','z','x'];
  function makeSection(){
    const high=rendererBudget();
    const geo=new T.PlaneGeometry(18,13,high?140:88,high?100:64);
    const level=new T.BufferAttribute(new Float32Array(geo.attributes.position.count),1);
    level.setUsage(T.DynamicDrawUsage);geo.setAttribute('strength',level);
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,
      uniforms:{uCold:{value:color('#20375b')},uMid:{value:color('#72e6ff')},uWarm:{value:color('#ffbb5f')}},
      vertexShader:`
        attribute float strength;
        varying float intensity;
        varying vec2 coord;
        void main(){
          coord=uv;intensity=strength;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
        }
      `,
      fragmentShader:`
        uniform vec3 uCold,uMid,uWarm;
        varying vec2 coord;
        varying float intensity;
        float isoline(float s){
          float a=abs(fract(s+.5)-.5);
          return 1.-smoothstep(.0,.016,a);
        }
        void main(){
          float edge=min(min(coord.x,coord.y),min(1.-coord.x,1.-coord.y));
          float mask=smoothstep(0.,.085,edge);
          float isograph=isoline(intensity*9.)*smoothstep(.008,.026,intensity);
          float grid=max(isoline((coord.x-.5)*18.),isoline((coord.y-.5)*13.));
          float q=clamp(intensity,0.,1.);
          vec3 heat=mix(uCold,uMid,smoothstep(.03,.57,q));
          heat=mix(heat,uWarm,smoothstep(.62,.98,q));
          heat+=vec3(.39)*isograph+vec3(.085)*grid;
          float alpha=.20+.34*q+isograph*.24+.17*grid;
          gl_FragColor=vec4(heat,min(.88,alpha)*mask);
          #include <encodings_fragment>
        }
      `
    });
    material.forceSinglePass=true;
    plane=add(scene,geo,material);plane.visible=false;plane.renderOrder=-2;
  }
  function rendererBudget(){return settings.quality!=='low'&&(S.width>700||settings.quality==='high')}
  function sectionTick(){
    const n=settings3d.slice;
    if(!n){if(plane)plane.visible=false;return}
    if(!plane)makeSection();
    const a=settings3d.fixed??(player[axisNames[n]]+(ctl.mode===2?(n===1?-.62:n===2?-.44:-.44):0));
    plane.visible=true;
    plane.rotation.set(n===1?-Math.PI/2:0,n===3?Math.PI/2:0,0);
    plane.position.set(n===3?a:0,n===1?a:0,n===2?a:0);plane.updateMatrix();
    const i=settings3d.focus;
    const key=[n,i,a.toFixed(3),m.mirror,m.er,m.mr,m.flux,m.mag].join('/');
    if(sectionStamp===key&&(!m.wave||Math.abs(sectionTime-simTime)<.032))return;
    sectionStamp=key;sectionTime=simTime;
    const {position,strength}=plane.geometry.attributes;
    const calc=i<2?F.Efield:F.Hfield,factor=[1,m.er*F.epsilon0,m.mr*F.mu0,1][i]*F.subtypes[i].scale;
    const hi=F.sectionMax(m,i);
    const normal=1/Math.log(81);
    for(let j=0;j<position.count;j++){
      const p=sectionProbe.fromBufferAttribute(position,j).applyMatrix4(plane.matrix);
      const v=calc(m,p.x,p.y,p.z,simTime,sectionVector);
      const reading=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])*factor;
      strength.setX(j,Math.min(.996,Math.log1p(80*reading/hi)*normal));
    }
    strength.needsUpdate=true;
    plane.material.uniforms.uMid.value.set(F.subtypes[i].color);
    plane.material.uniforms.uWarm.value.set(i===2?'#fff79c':'#ffae52');
  }
  let postGroup;
  function pins(points){
    if(postGroup)cleanup(postGroup);postGroup=group(scene);
    points.forEach(({position},i)=>{
      const p=group(postGroup,...position),tint=['#ffe691','#87eafe','#e1acff'][i];
      const halo=ring(p,.241,.013,unlit(tint));halo.rotation.x=Math.PI/2;
      sphere(p,.064,unlit(tint),0,0,0,10);
      const text=canvasTex(80,80,(ctx,w,h)=>{
        ctx.fillStyle='#0c1729';ctx.beginPath();ctx.arc(40,40,35,0,tau);ctx.fill();
        ctx.fillStyle=tint;ctx.strokeStyle=tint;ctx.lineWidth=3;ctx.stroke();
        ctx.font='bold 42px Consolas';ctx.textAlign='center';ctx.fillText('ABC'[i],40,54);
      });
      sprite(p,text,0xffffff,.42,.42,0,.43,0);
    });
  }

  let ionGroup=null,ionPaths=[];
  function clearIons(){
    if(ionGroup)cleanup(ionGroup);
    ionGroup=null;ionPaths=[];
  }
  function ions(pair){
    clearIons();ionGroup=group(scene);ionGroup.name='test-particles';
    for(const [j,trace] of pair.entries()){
      const hue=j?'#56eaff':'#ff7192',points=trace.positions.map(q=>V(...q));
      const count=points.length-1,parts=[];
      const scale=V(),dir=V(),up=V(0,1,0),mid=V(),matrix=new T.Matrix4(),rotation=new T.Quaternion();
      // Instanced segments preserve nonuniform step lengths, including turns
      // that slow all the way to zero. The two draw calls reveal the trail.
      for(const radius of [.024,.076]){
        const soft=radius>.04;
        const material=new T.MeshBasicMaterial({color:hue,transparent:true,depthWrite:false,
          opacity:soft?.21:.99,blending:soft?T.AdditiveBlending:T.NormalBlending});
        const mesh=new T.InstancedMesh(new T.CylinderGeometry(radius,radius,1,7),material,count);
        for(let k=0;k<count;k++){
          dir.subVectors(points[k+1],points[k]);
          const len=dir.length();
          if(len>1e-8)rotation.setFromUnitVectors(up,dir.multiplyScalar(1/len));
          mid.addVectors(points[k+1],points[k]).multiplyScalar(.5);
          scale.set(1,len>1e-8?len+.014:0,1);
          mesh.setMatrixAt(k,matrix.compose(mid,rotation,scale));
        }
        mesh.count=0;mesh.frustumCulled=false;
        ionGroup.add(mesh);parts.push(mesh);
      }
      const cap=group(ionGroup);
      sphere(cap,.078,unlit('#fbffff'),0,0,0,14);glow(cap,hue,1.35,0,0,0,1.3);
      const sig=canvasTex(64,64,g=>{
        g.fillStyle='#0c1021';g.beginPath();g.arc(32,32,28,0,tau);g.fill();
        g.strokeStyle=hue;g.lineWidth=4;g.stroke();
        g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.moveTo(16,32);g.lineTo(48,32);
        if(!j){g.moveTo(32,16);g.lineTo(32,48)}g.stroke();
      });
      const sign=sprite(cap,sig,'#ffffff',.315,.315,0,.29);
      sign.material.depthTest=false;sign.renderOrder=10;
      ionPaths.push({cap,points,parts,sign,count});
    }
    ionProgress(0);
  }
  function ionProgress(at){
    for(const {cap,points,parts,sign,count} of ionPaths){
      const i=Math.min(count,at*60),n=Math.floor(i);
      for(const part of parts)part.count=n;
      cap.position.copy(points[n]).lerp(points[Math.min(n+1,count)],i-n);
      sign.visible=camera.position.distanceToSquared(cap.position)>.32;
    }
  }
  function init(){
    A.lights();galaxy();base=well();ship=A.probe(scene,false);
    ship.craft.scale.setScalar(1.08);
    track=group(scene);
    ring(track,.29,.021,aqua).rotation.x=Math.PI*.5;track.visible=false;
  }
  function build(model,s,pts){
    clearIons();
    if(room)cleanup(room);
    S.clearMarks();if(blast){cleanup(blast);blast=null}
    sectionStamp='';room=group(scene);markers=[];arcs=[];targets=[];vectors=[];wave=channels=fieldLines=impact=trajectory=pulse=null;
    m=model;settings3d=s;
    if(m.wave)buildWave();
    else if(m.uniform)cannon();
    else{m.charges.forEach(source);magnet()}
    paths();guideVectors();
    if(s.hunt)beacons();
    pts.forEach((a,i)=>relay(room,a,i));base.visible=true;
    sync(0);
  }
  function sync(n,done=false){
    for(const r of markers){
      const past=r.id<n,current=r.id===n&&!done;
      r.body.visible=!settings3d.hunt||!past&&r.id<=n+2;
      r.body.scale.setScalar(past?.58:current?1.1:.77);
      r.outer.material.emissive.set(past?'#08cfb4':current?'#e68d29':'#3f568d');
      r.outer.material.color.set(past?'#baffdd':current?'#fff0ab':'#91b5e6');
      r.mark.goal=current;r.mark.visible=!past&&r.body.visible;
      if(settings3d.hunt)r.outer.material.emissive.set(F.subtypes['EDBH'.indexOf(design[r.id][0])].color);
      r.mark.el.classList.toggle('active',current);
      r.mark.el.innerHTML=current?'<i></i><span>'+S.pad(r.id+1)+' · '+design[r.id]+'</span>':'<i></i><span>'+S.pad(r.id+1)+'</span>';
    }
  }
  function paint(dt,t){
    if(!room)return;
    const low=settings.motion==='low';
    simTime=t;orbitTime+=low?dt*.15:dt;
    const time=orbitTime;
    sky.position.copy(camera.position);stars.position.copy(camera.position);
    stars.material.uniforms.uTime.value=time;stars.material.uniforms.uDpr.value=S.ratio;
    ship.body.visible=ctl.mode!==2;ship.body.position.copy(player);
    ship.craft.rotation.y=ctl.yaw;
    ship.craft.rotation.z=.04*Math.sin(time*2);
    ship.halo.rotation.z=time*.86;
    track.visible=ctl.tracking!=null;
    if(track.visible){track.position.copy(ctl.tracking.goal);track.scale.setScalar(1+Math.sin(time*5)*.24)}
    for(const a of arcs){
      if(a.type==='source'){
        a.sun.material.uniforms.t.value=time;a.axis.rotation.y=.18*time*(a.j%2?1:-1);
        a.sign.position.copy(camera.position).sub(a.p.position).normalize().multiplyScalar(a.r+.065);
      }else a.p.rotation.y=time*.28;
    }
    for(const {mark,shell,spin,body} of markers){
      if(mark.goal)body.scale.setScalar(player.distanceTo(body.position)<.9?.57:1.1);
      shell.rotation.y=time*.8;spin.rotation.set(.05,1.24*time,.25);
      if(mark.goal)body.rotation.z=.14*Math.sin(time*3);
    }
    for(const {u} of channels){u.uTime.value=t;u.uResolution.value.set(S.width,S.height)}
    if(impact)impact.rotation.z=time*.65;
    if(blast){
      const a=blast.userData.life+=dt*1.45;
      if(a>=1){cleanup(blast);blast=null}
      else{
        blast.scale.setScalar(.2+1.38*(1-(1-a)**2));
        blast.children.forEach(obj=>obj.material.opacity=(1-a)*.79);
      }
    }
    updateVectors();waveTick();sectionTick();
  }
  function pick(ray){
    const hits=ray.intersectObjects(targets.filter(a=>a.type!=='relay'||markers[a.key].body.visible).map(a=>a.node),false);
    if(hits.length)return targets.find(a=>a.node===hits[0].object);
    const p=V();
    if(ray.ray.intersectPlane(new T.Plane(V(0,1,0),-player.y),p)&&Math.abs(p.x)<=11&&Math.abs(p.z)<=11)S.navigate(p);
    return null;
  }
  function theme(){
    if(sky)sky.material.color.set(settings.theme==='day'||document.documentElement.dataset.theme==='light'?'#c3defd':'#ffffff');
  }
  return {init,build,paint,sync,pins,ions,ionProgress,clearIons,moveRelay,burst,preview,animateShot,pick,stylePaths,theme,setDesign(titles){design=titles}};
})();
