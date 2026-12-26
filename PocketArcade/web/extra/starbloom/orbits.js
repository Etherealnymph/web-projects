'use strict';
Object.assign(SB,(()=>{
  const {T,V,R,TAU,group,glow}=SB;
  const km=1000,AU=149597870.7/km,ly=9.46073e12/km;
  const lightSpeed=29979/km;
  const distance=d=>d>ly*.01?(d/ly).toFixed(2)+' 光年':d>AU*.1?(d/AU).toFixed(2)+' AU':Math.round(d*km).toLocaleString('en-US')+' km';

  function horizon(white){
    const g=group(),c=white?0x88ecff:0xff9955;
    const sphere=new T.Mesh(new T.SphereGeometry(1,64,40),new T.MeshBasicMaterial({color:white?0xffffff:0x010009,fog:false}));
    g.add(sphere);
    const rim=glow(c,0,0,0,7,1.3);g.add(rim);
    const disk=new T.Mesh(new T.RingGeometry(1.01,3.4,144),new T.ShaderMaterial({
      side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{clock:{value:0},ice:{value:+white}},
      vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 q;uniform float clock,ice;
        void main(){
          float r=length(q),a=atan(q.y,q.x)-clock/r;
          float streak=.52+.24*sin(60.*r+3.*sin(4.*a))+.2*sin(133.*r+6.*a);
          vec3 c=mix(vec3(1.,.41,.12),vec3(.25,.84,1.),ice);
          float light=pow(max(0.,1.-(r-1.)/2.4),2.);
          gl_FragColor=vec4(c+light*.52,light*(streak+.42)*(1.+.5*cos(a)));
        }`
    }));
    disk.rotation.set(1.02,.2,-.3);g.add(disk);
    const arc=new T.Mesh(new T.TorusGeometry(1.035,.025,10,120),new T.MeshBasicMaterial({color:c,fog:false}));
    g.add(arc);
    return {g,sphere,arc,kind:white?'WHITE':'BLACK',world:new V(),tick(t){
      disk.material.uniforms.clock.value=t*(white?-1:1);
    }};
  }

  // Scatter relief in body coordinates, so landmarks rotate with the terrain.
  function terrain(o,index,compact){
    const earth=o.id==='ocean',rng=R(index*8251),n=compact?900:1800;
    const mesh=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({roughness:1,fog:false}),n);
    const node=new T.Object3D(),up=new V(0,1,0);
    for(let i=0;i<n;i++){
      const a=rng()*TAU,h=2*rng()-1,r=Math.sqrt(1-h*h);
      node.position.set(r*Math.sin(a),h,r*Math.cos(a));
      node.quaternion.setFromUnitVectors(up,node.position);
      const size=.003+.029*rng()**3;
      node.scale.set(size,size*(earth?1.8:.35+rng()),size*.85);
      node.updateMatrix();mesh.setMatrixAt(i,node.matrix);
      mesh.setColorAt(i,new T.Color(earth?(h>.72?0xe6ffff:rng()<.5?0x238c82:0x69b581):o.id==='mars'?0xc35732:0x9886a0).multiplyScalar(.6+rng()*.8));
    }
    o.sphere.add(mesh);
    // Hide relief from orbit, then reveal it over the last stretch of descent.
    mesh.material.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
        float range=length(cameraPosition-modelMatrix[3].xyz)/length(modelMatrix[0].xyz);
        float eyeDist=length(cameraPosition-(modelMatrix*instanceMatrix[3]).xyz);
        vec3 transformed=position*smoothstep(2.,5.,eyeDist)*(1.-smoothstep(1.03,1.35,range));`);
    };
    o.relief=mesh;
  }

  function systems(scene,compact){
    const items=[],delta=new V(),light=new V(),up=new V(0,1,0);
    function add(id,name,kind,radius,pigment,spin=.032){
      const o=kind==='BLACK'||kind==='WHITE'?horizon(kind==='WHITE'):SB.body(kind,radius,compact);
      Object.assign(o,{id,name,radius,spin,shift:new V(),planet:false});
      if(pigment)o.sphere.material.uniforms.pigment.value.fromArray(pigment);
      o.g.scale.setScalar(radius);scene.add(o.g);items.push(o);
      if((kind==='ROCK'&&id!=='moon')||kind==='OCEAN')o.terrainSeed=items.length;
      return o;
    }
    const sun=add('sun','太阳','STELLAR',92);
    sun.world.set(-658,137,-1390);
    // Mean orbital radii in thousands of km, periods in days. Initial phases are illustrative.
    function satellite(parent,id,name,kind,size,r,days,phase,tilt,color,spin){
      const o=add(id,name,kind,size,color,spin);
      return Object.assign(o,{parent,r,days,phase,tilt:tilt*Math.PI/180,planet:parent===sun});
    }
    const planet=(...p)=>satellite(sun,...p);
    const gas=planet('gas','土星','RINGED',82,1432000,10747,.54,2.5,null,.081);
    const earth=planet('ocean','地球','OCEAN',56,149600,365.2,2.25,0,null,.036);
    const moon=satellite(earth,'moon','月球','ROCK',SB.moonRadius,384.4,27.3,1.85,5.1,null,.0013);
    satellite(gas,'titan','土卫六','ROCK',17,1221.9,15.945448,2.18,1,[1.3,.89,.52],.007);
    planet('mercury','水星','ROCK',22,57900,88,.03,7,[1,.94,.82],.004);
    planet('venus','金星','GAS',48,108200,224.7,4.23,3.4,[1.28,1.08,.65],-.002);
    planet('mars','火星','ROCK',31,228000,687,5.45,1.8,[1.39,.68,.45],.035);
    const jupiter=planet('jupiter','木星','GAS',88,778500,4331,3.23,1.3,[1.16,.91,.72],.087);
    const uranus=planet('uranus','天王星','GAS',66,2867000,30589,1.68,.8,[.58,1.27,1.35],-.05);
    const neptune=planet('neptune','海王星','GAS',64,4515000,59800,4.85,1.8,[.32,.66,1.5],.053);
    // JPL mean satellite elements. The simplified planes use the parent's approximate tilt.
    const ice=[.88,1.11,1.25],rock=[.83,.75,.66];
    for(const [parent,id,name,size,r,days,tilt,color] of [
      [jupiter,'io','木卫一',15,421.8,1.762732,3,[1.38,1.1,.48]],
      [jupiter,'europa','木卫二',14,671.1,3.525463,3.5,ice],
      [jupiter,'ganymede','木卫三',19,1070.4,7.155588,3.2,rock],
      [jupiter,'callisto','木卫四',18,1882.7,16.69044,3.3,rock],
      [gas,'mimas','土卫一',7,186,.942422,28,rock],
      [gas,'enceladus','土卫二',8,238.4,1.370218,27,ice],
      [gas,'tethys','土卫三',10,295,1.887802,28,ice],
      [gas,'dione','土卫四',10,377.7,2.736916,27,ice],
      [gas,'rhea','土卫五',11,527.2,4.517503,27,rock],
      [gas,'iapetus','土卫八',11,3561.7,79.331002,19,rock],
      [uranus,'miranda','天卫五',8,129.846,1.413479,102,ice],
      [uranus,'ariel','天卫一',10,190.929,2.520379,98,ice],
      [uranus,'umbriel','天卫二',10,265.986,4.144177,98,rock],
      [uranus,'titania','天卫三',12,436.298,8.705869,98,ice],
      [uranus,'oberon','天卫四',11,583.511,13.463237,98,rock],
      [neptune,'triton','海卫一',13,354.8,5.8792,157.3,ice]
    ])satellite(parent,id,name,'ROCK',size,r,days,items.length*2.4,tilt,color,TAU/(days*300));
    // Equatorial directions (RA in hours, declination in degrees) rotated to the ecliptic.
    // Close binaries share a catalog direction. Component offsets in AU are schematic.
    for(const [id,name,d,ra,dec,color,separation=0] of [
      ['proxima','比邻星',4.2465,14.496,-62.68,[1,.56,.43]],
      ['alphaA','南门二 A',4.37,14.66,-60.83,[1,1,.89]],
      ['alphaB','南门二 B',4.37,14.66,-60.83,[1,.81,.65],23],
      ['barnard','巴纳德星',5.96,17.964,4.69,[1,.64,.48]],
      ['luhmanA','卢曼 16 A',6.5,10.82,-53.32,[.63,.31,.23]],
      ['luhmanB','卢曼 16 B',6.5,10.82,-53.32,[.53,.28,.29],3],
      ['wise','WISE 0855',7.3,8.917,-7.25,[.32,.21,.34]],
      ['wolf','沃尔夫 359',7.86,10.941,7.01,[1,.46,.39]],
      ['lalande','拉兰德 21185',8.3,11.05,35.97,[1,.61,.48]],
      ['sirius','天狼星 A',8.6,6.752,-16.72,[.81,1.21,1.97]],
      ['siriusB','天狼星 B',8.6,6.752,-16.72,[.78,1.22,2.2],20],
      ['luytenA','鲸鱼座 BL',8.7,1.65,-17.95,[1,.68,.47]],
      ['luytenB','鲸鱼座 UV',8.7,1.65,-17.95,[1,.54,.42],5],
      ['ross','罗斯 154',9.7,18.817,-23.83,[1,.56,.49]]
    ]){
      const a=ra*TAU/24,b=dec*TAU/360;
      const star=add(id,name,'STELLAR',id==='sirius'?110:47,color);
      star.world.set(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b))
        .applyAxisAngle(new V(1,0,0),.4091).multiplyScalar(d*ly).add(sun.world);
      star.secondary=!!separation;
      star.world.x+=separation*AU;
    }
    const black=add('black','黑洞 · 夜渊','BLACK',34);black.world.set(-2200,264,-940);
    const white=add('white','白洞 · 晨曦','WHITE',31);white.world.set(1850,-297,1360);
    let clock=0;
    function update(t){
      clock=t;
      for(const o of items){
        if(!o.parent)continue;
        const a=o.phase-t*TAU/(300*o.days),z=o.r*Math.sin(a);
        o.shift.copy(o.world).negate();
        o.world.set(o.r*Math.cos(a),z*Math.sin(o.tilt),z*Math.cos(o.tilt)).add(o.parent.world);
        o.shift.add(o.world);
      }
    }
    // Preserve each animal's identity through the two horizons. Its regular
    // animation still supplies the wing beats and pose during transit.
    function transport(a,p){
      if(a.course){delete a.flow;return;}
      if(!a.flow){
        const d=p.distanceTo(black.world),w=p.distanceTo(white.world);
        if(Math.min(d,w)>146)return;
        const incoming=d<w,body=incoming?black:white;
        const r=p.distanceTo(body.world);
        a.flow={start:clock,axis:p.clone().sub(body.world).normalize(),gap:(incoming?-1:1)*Math.max(0,r-body.radius)};
      }
      const {start,axis,gap}=a.flow,u=gap+(clock-start)*14;
      if(u>150||clock<start){delete a.flow;return;}
      const body=u>=0?white:black;
      p.copy(axis).applyAxisAngle(up,(clock-start)*.15).multiplyScalar(body.radius+Math.abs(u)).add(body.world);
    }
    function closest(pos){
      let body=null,gap=Infinity;
      for(const o of items){
        const d=pos.distanceTo(o.world)-o.radius;
        if(d<gap){gap=d;body=o;}
      }
      return {body,gap};
    }
    function guard(pos,vel,padding=0){
      for(const o of items){
        const r=o.radius+padding+.55;
        delta.copy(pos).sub(o.world);
        if(delta.lengthSq()>=r*r)continue;
        if(!delta.lengthSq())delta.copy(up);
        delta.normalize();pos.copy(o.world).addScaledVector(delta,r);
        if(vel)vel.addScaledVector(delta,-Math.min(0,delta.dot(vel)));
      }
    }
    // The engine damps velocity relative to the nearest body. Substeps keep
    // even an 8x boosted dive outside the surface at low frame rates.
    function fly(pos,vel,wish,dt,boost){
      const {body:o,gap}=closest(pos),r=o.radius;
      if(gap<5*r)pos.addScaledVector(o.shift,1-T.MathUtils.smoothstep(gap,3*r,5*r));
      const n=Math.max(1,Math.ceil(dt*90)),h=dt/n;
      for(let i=0;i<n;i++){
        delta.copy(pos).sub(o.world);
        const d=Math.max(r,delta.length()),falloff=1-T.MathUtils.smoothstep(d/r,2.6,4.5);
        const gravity=o===black?138*(r/d)**1.42*(1-T.MathUtils.smoothstep(d/r,4,6)):
          o===white?-84*(r/d)**1.35*(1-T.MathUtils.smoothstep(d/r,4,6)):34*falloff*(r/d)**2;
        delta.normalize();
        vel.lerp(wish,1-Math.exp(-h*3.7));
        // Extra thrust is strongest at the surface, even when facing inward.
        const thrust=1-T.MathUtils.smoothstep(d/r,4.5,5);
        const escape=boost?Math.max(0,gravity+85-3.7*wish.dot(delta))*thrust:0;
        vel.addScaledVector(delta,h*(escape-gravity)).clampLength(0,lightSpeed);
        pos.addScaledVector(vel,h);guard(pos,vel);
      }
    }
    function render(pos,base,t){
      for(const o of items){
        const d=pos.distanceTo(o.world);
        // Project remote objects along their true sightline, preserving angular size.
        const scale=Math.min(1,248/Math.max(d,1));
        o.g.position.copy(o.world).sub(pos).multiplyScalar(scale).add(pos).sub(base);
        // Subpixel moons share a sightline with their parent until we approach.
        if(o.parent&&!o.planet){
          o.g.visible=d<o.radius*5000;
          if(!o.g.visible)continue;
        }
        const min=o.kind==='STELLAR'?.36:o.parent&&!o.planet?0:.105;
        const fade=o.parent&&!o.planet?1-T.MathUtils.smoothstep(d/o.radius,2000,5000):1;
        o.g.scale.setScalar(Math.max(min,o.radius*scale)*fade);
        if(o.flare){
          o.flare.visible=d<o.radius*100&&d>o.radius*1.45;
          o.flare.children[0].material.opacity=.76*T.MathUtils.smoothstep(d/o.radius,1.45,1.95);
        }
        if(o.terrainSeed&&!o.relief&&d<1.5*o.radius)terrain(o,o.terrainSeed,compact);
        if(o.relief)o.relief.visible=d<1.36*o.radius;
        light.copy(sun.world).sub(o.world);
        if(!light.lengthSq())light.set(-1,1,1);
        o.tick(t,light.normalize(),o.spin);
        if(o.arc)o.arc.quaternion.setFromUnitVectors(new V(0,0,1),delta.copy(pos).sub(o.world).normalize());
      }
    }
    update(0);
    return {items,update,guard,render,closest,transport,fly,moon,sun,gas,black,white};
  }
  return {systems,km,AU,ly,distance,lightSpeed};
})());
