(function(T,G){
  const {PI}=Math;
  const wakeVertex=`
    varying vec2 coord;
    void main() {
      coord=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`;
  const wakeFragment=`
    varying vec2 coord;
    uniform sampler2D grain;
    uniform float time, speed, bend, power;
    void main(){
      float z=coord.y*39.;
      float x=abs((coord.x-.5)*36.+bend*z*z*.014);
      float cut=1.-smoothstep(15.,39.,z);
      if(x>5.+.49*z || z<.02) discard;
      vec2 st=vec2(x,z-time*16.);
      vec2 offset=texture2D(grain,st*.038).rg-.5;
      float rough=texture2D(grain,st*vec2(.11,.044)+.014*offset).b;
      float bubbles=texture2D(grain,st*.48+.023*offset).b;
      float f=rough*.64+bubbles*.36;
      float feather=abs(x-(1.52+z*.32)+(.5-rough)*(.66+z*.23));
      float sides=(1.-smoothstep(.0,1.+z*.11,feather))*smoothstep(.1,2.,z);
      float jet=1.-smoothstep(.1,1.12+z*.18,abs(x-1.04));
      jet*=smoothstep(3.24,4.,z)*(1.-smoothstep(5.,30.,z));
      float foam=max(sides,jet);
      float alpha=clamp(foam*(f+.43)*1.11+f*.44+.56*bubbles-.64,0.,1.);
      vec3 water=mix(vec3(.27,.64,.72),vec3(.94,1.,1.),smoothstep(.04,.94,foam+.68*f-.1));
      water+=power*jet*vec3(.0,.4,.63);
      gl_FragColor=vec4(water,alpha*cut*speed*.91);
    }`;
  const sprayVertex=`
    attribute vec4 seed;
    varying vec2 coord;
    varying float fade;
    uniform float time,speed,burst;
    void main(){
      float age=fract(time*(1.12+seed.z*.47)+seed.x);
      float size=(.011+pow(seed.y,4.)*.14+age*.21)*speed;
      float side=seed.w<.5?-1.:1.;
      float offset=seed.z*.61+.1;
      vec3 p=vec3(side*(1.66+offset*.52+age*(3.+6.*seed.y)),.07+age*(1.-age)*offset*(5.+burst*15.),.28+seed.z*3.+age*18.);
      p.y+=seed.y*.27*sin(age*28.);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      mv.xy+=position.xy*size*vec2(2.9,1.65);
      coord=uv;
      fade=(1.-age)*speed*(.36+seed.z*.62);
      gl_Position=projectionMatrix*mv;
    }
  `;
  const sprayFragment=`
    varying vec2 coord;
    varying float fade;
    uniform sampler2D grain;
    void main(){
      float r=length(coord-.5);
      float alpha=(1.-smoothstep(.08,.5,r))*smoothstep(.23,.61,texture2D(grain,coord*.29).b);
      gl_FragColor=vec4(.91,.981,1.,alpha*fade);
    }`;
  function wake(u,hero) {
    const root=new G.Group();
    const uniforms={...u,speed:{value:0},bend:{value:0},power:{value:0},burst:{value:0}};
    const shader=(v,f)=>new G.ShaderMaterial({uniforms,vertexShader:v,fragmentShader:f,transparent:true,depthWrite:false,side:G.DoubleSide});
    const foam=new G.Mesh(new G.PlaneGeometry(36,39).rotateX(PI/2).translate(0,.17,19.5),shader(wakeVertex,wakeFragment));
    foam.renderOrder=1;root.add(foam);
    const geo=new G.InstancedBufferGeometry();
    const plane=new G.PlaneGeometry(1,1);
    geo.index=plane.index;geo.attributes=plane.attributes;
    geo.instanceCount=hero?1650:240;
    const rand=T.random(hero?43:25);
    geo.setAttribute('seed',new G.InstancedBufferAttribute(Float32Array.from({length:geo.instanceCount*4},rand),4));
    const spray=new G.Mesh(geo,shader(sprayVertex,sprayFragment));
    spray.frustumCulled=false;spray.renderOrder=2;root.add(spray);
    return {root,uniforms};
  }
  function courseProps(path,world) {
    const root=new G.Group(),objects=[];
    function add(obj,num,x,h=0) {
      obj.position.set(path.center(num)+x,h,-num);
      obj.rotation.y=-Math.atan(path.slope(num));
      root.add(obj);objects.push({obj,s:num});
      return obj;
    }
    const basic=c=>new G.MeshBasicMaterial({color:c});
    const mint=basic(0x6afff5),dark=basic(0x142b40),red=basic(0xff481a),white=basic(0xfffafa);
    const glow=new G.MeshBasicMaterial({color:0x18ffe9,transparent:true,opacity:.24,blending:G.AdditiveBlending,depthWrite:false});
    const gates=[];
    const arch=new G.Group(),radius=path.gates[0].r;
    for(const [r,thickness,m] of [[radius+.24,.36,dark],[radius,.173,mint],[radius+.575,.095,white],[radius,.69,glow]]) {
      arch.add(new G.Mesh(new G.TorusGeometry(r,thickness,8,76,PI),m));
    }
    const poles=new T.Batch();
    for(const d of [-1,1]) {
      const x=d*(radius+.12);
      poles.cyl(x,.5,0,.94,1.15,2.1,0x15243c);
      poles.cyl(x,1.68,0,.88,.88,.45,0xff632e);
      poles.cyl(x,2.16,0,.56,.81,.58,0xb7c2cf);
      for(let j=0;j<3;j++) {
        const y=3.4+j*1.08;
        poles.line([x+d*1.7,y+.44,.25],[x+d*.83,y,.25],.154,0x73fff4);
        poles.line([x+d*1.7,y-.44,.25],[x+d*.83,y,.25],.154,0x73fff4);
      }
    }
    arch.add(poles.mesh(world.materials.prop));
    path.gates.forEach(g=>gates.push(add(arch.clone(),g.s,g.x)));
    const stone=new G.DodecahedronGeometry(1,1);
    const p=stone.attributes.position;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const f=.86+.18*Math.sin(x*6.+z*3.+y*2.);
      p.setXYZ(i,x*f,-y*f,z*f);
    }
    stone.computeVertexNormals();
    const rockmat=world.materials.land;
    const danger=new T.Batch();
    danger.cyl(0,2.6,0,.06,.073,3.8,0xb2b4a9);
    danger.box(0,4.35,0,1.4,1.4,.12,0xfe3910,0,0,PI/4);
    const cross=danger.mesh(world.materials.prop);
    for(let d of [-1,1]){
      const bar=new G.Mesh(new G.BoxGeometry(1.2,.19,.13),white);bar.rotation.z=d*PI/4;bar.position.set(0,4.35,.05);cross.add(bar);
    }
    for(const rock of path.rocks) {
      const obj=new G.Group();
      const b=new G.Mesh(stone,rockmat);
      b.scale.set(rock.r,3.25,rock.r); obj.add(b,cross.clone());
      add(obj,rock.s,rock.x);
    }
    const ramp=new G.Group();
    const deck=new G.Mesh(new G.BoxGeometry(12.8,.72,12.4),dark);
    deck.position.set(0,.62,6);deck.rotation.x=.188;ramp.add(deck);
    for(const d of [-1,1]) {
      const edge=new G.Mesh(new G.BoxGeometry(.55,.94,12.46),red);
      edge.position.set(d*6.2,.65,6);edge.rotation.x=.188;ramp.add(edge);
      for(let i=0;i<3;i++) {
        const bar=new G.Mesh(new G.BoxGeometry(5.8,.11,1.2),mint);
        bar.position.set(2.47*d,2.02-i*.49,1.48+i*2.6);
        bar.rotation.set(.188,-d*.43,0);
        ramp.add(bar);
      }
    }
    for(const r of path.ramps) add(ramp.clone(),r.s,r.x);
    const final=new T.Batch(),w=path.width(path.length);
    for(const d of [-1,1]){
      final.box(d*w,9,0,1.65,21,2.6,0xff3a0a);
      final.box(d*(w-2),18,0,4,4.2,2.1,0xff5b12);
    }
    for(let x=-24;x<24;x++) for(let y=0;y<3;y++) {
      final.box((x+.5)*w/24,16+y*1.5,0,w/24,1.54,1,(x+y)%2?0x101b2b:0xfcfcfc);
    }
    add(final.mesh(world.materials.prop),path.length,0);
    world.root.add(root);
    function update(s,on,gate) {
      root.visible=on;
      if (!on) return;
      for(const o of objects) o.obj.visible=o.s>=s-25 && o.s<s+460;
      for(let i=0;i<gates.length;i++) gates[i].visible=i<=gate+1 && path.gates[i].s>s-15;
    }
    return {update};
  }
  Object.assign(T,{wake,courseProps});
})(Tide,THREE);
