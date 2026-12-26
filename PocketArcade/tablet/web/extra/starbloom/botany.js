'use strict';
Object.assign(SB,(()=>{
 const {T,TAU,R,clamp,unit}=SB;
 const {sin,cos}=Math;
 const edge=25;
 const palettes=[
   [0xff8ac9,0xffa7b6,0xffecda,0x9588ff,0xfad5ff,0xa39eff,0xff669d,0xffc472],
   [0x94f6ff,0x6fccff,0x7690ff,0x72dcc4,0xf4ffff,0x80afff,0xffddf4],
   [0xffb354,0xf4356c,0xff846b,0xffbae0,0xffe2ad,0xff8963,0xffdc50],
   [0x965bff,0xc470ed,0x4797ff,0xfbc6ff,0xff97fa,0x7e72ff],
   [0xf0ffff,0x71e1c0,0xe3ffa2,0xfff1c2,0xffe6fa,0xf4d3ff]
 ];
 function blossomGeometry(detail){
   const xyz=[],kind=[],param=[],indices=[];
   function point(x,y,z,part,o=0,p=0){xyz.push(x,y,z);kind.push(part);param.push(o,p);return kind.length-1;}
   function quad(a,b,c,d){indices.push(a,b,c,a,c,d);}
   const petals=detail?10:7,rings=detail?5:2,slices=detail?4:2;
   for(let i=0;i<petals;i++){
     const a=i*TAU/petals,scale=i%2===0?1.13:.88,b=kind.length;
     for(let j=0;j<=rings;j++)for(let step=0;step<=slices;step++){
       const k=2*step/slices-1;
       const u=j/rings;
       const len=(.023+.225*u)*scale-(k*k*.048*u**5);
       const side=.094*(.12+Math.pow(Math.max(0,sin(u*2.69)),.54))*k;
       const y=u*(.073+.062*(i%2))-.058*u*u+.044*u**3+.043*(k*k)*sin(u*2.45);
       point(cos(a)*len-sin(a)*side,y,sin(a)*len+cos(a)*side,1,u,k);
       if(j&&step){const v=b+j*(slices+1)+step;quad(v-slices-2,v-slices-1,v,v-1);}
     }
   }
   const center=point(0,.093,0,2,1),n=detail?16:7;
   for(let i=0;i<n;i++)point(.065*cos(i*TAU/n),.045,.065*sin(i*TAU/n),2,i%2*.45);
   for(let i=0;i<n;i++)indices.push(center,center+1+i,center+1+(i+1)%n);
   if(detail){
     for(let i=0;i<11;i++){
       const x=.045*cos(i*2.4),z=.045*sin(i*2.4),y=.089+(i%3)*.007;
       indices.push(point(x-.011,y-.025,z-.007,2,0),point(x+.01,y-.025,z+.008,2,.5),point(x,y,z,2,1));
     }
   }
   const segments=detail?4:1;
   for(let p=0;p<2;p++){
     for(let j=0;j<=segments;j++){
       const y=j/segments;
       const v=point(p?.0:-.009,y,p?-.009:0,0,y);
       point(p?.0:.009,y,p?.009:0,0,y);
       if(j)quad(v-2,v-1,v+1,v);
     }
   }
   if(detail)for(let j=0;j<4;j++){
     const a=j*2.4,u=.21+.13*j,v=.29-.029*j;
     const first=point(0,u,0,3,.2);
     for(let k of [-1,1])point(v*.46*cos(a)-.059*k*sin(a),u+.105,v*.46*sin(a)+.059*k*cos(a),3,.62);
     point(v*cos(a),u+.18,v*sin(a),3,.95);
     quad(first,first+1,first+3,first+2);
   }
   const geo=new T.InstancedBufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   geo.setAttribute('part',new T.Float32BufferAttribute(kind,1));
   geo.setAttribute('uv',new T.Float32BufferAttribute(param,2));geo.setIndex(indices);return geo;
 }
 function floraMaterial(){
   return new T.ShaderMaterial({
     uniforms:{planet:{value:new T.Vector4()},clock:{value:0},breeze:{value:1},brush:{value:new T.Vector3(0,-100,0)},pulse:{value:-200}},
     side:T.DoubleSide,
     vertexShader:`
       uniform float clock,breeze,pulse;
       uniform vec3 brush;uniform vec4 planet;
       attribute vec4 loc,petal,axis;attribute float part;
       varying vec3 rgb;varying float fog;varying vec3 detail;
       void main(){
         float seed=petal.w,h=loc.w;detail=vec3(uv.x,uv.y,part);
         float slow=sin(seed+clock*.59);
         float bend=sin(seed+clock*1.8)*.09+sin(loc.x*.63+loc.z*.22+clock*1.34)*.105;
         bend*=breeze;
         vec3 b=position;
         vec3 root=(modelMatrix*vec4(loc.xyz,1.)).xyz;
         float energy=1.-smoothstep(.1,1.1,abs(length(root-brush)-(clock-pulse)*4.8));
         if(clock-pulse>4.5)energy=0.;
         if(part>.5&&part<2.5){
           float opening=clamp(.8+sin(clock*.64+seed*5.)*.32+energy,.2,1.);
           b.y+=length(b.xz)*(1.-opening)*.84;
           b.xz*=opening;
           float pitch=-.29+.45*slow;
           float roll=sin(seed*2.)*.46+bend;
           b.yz=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*b.yz;
           b.xy=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*b.xy;
           b.y+=1.;
           if(part<1.5){
             float rim=pow(uv.x,2.)*.26;
             rgb=petal.rgb*(.56+uv.x*.38+abs(uv.y)*.115+sin(seed)*.11+.061*cos(seed+position.x*16.));
             rgb=mix(rgb,vec3(1.,.94,1.),rim)+energy*.42;
             rgb*=.89+opening*.11;
           }else rgb=mix(vec3(1.,.46,.06),vec3(1.,1.,.71),uv.x)+energy;
         }else{
           rgb=mix(vec3(.015,.115,.145),vec3(.19,.66,.49),uv.x*(.66+sin(seed)*.2));
         }
         float reach=min(b.y,1.);
         b.x+=reach*reach*(bend+.19*cos(seed));
         b.z+=reach*reach*(.16*sin(seed)+.47*bend);
         // Rotate every floating flower around a unique axis. Short tendrils curl
         // towards the base. Petals orbit the cluster individually.
         vec3 q=b-vec3(0.,1.,0.);
         if(part<.5||part>2.5){
           q.y*=.48;
           q.x+=.14*sin(seed+q.y*6.)*q.y;
           rgb*=vec3(.97,1.25,1.54);
         }
         vec3 normal=normalize(axis.xyz+vec3(sin(seed+clock*.37),cos(seed+clock*.27),sin(clock*.31-seed))*.095*breeze);
         vec3 side=normalize(cross(normal,abs(normal.y)>.9?vec3(0.,0.,1.):vec3(0.,1.,0.)));
         vec3 tangent=cross(side,normal);
         float rot=axis.w+clock*.09*breeze;
         q.xz=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*q.xz;
         vec3 pos=root+(q.x*side+q.y*normal+q.z*tangent)*h;
         pos+=vec3(.11*cos(seed+clock*.32),.115*sin(seed+clock*.55),.12*cos(seed+clock*.41))*breeze;
         fog=smoothstep(23.,42.,length(root-cameraPosition));
         float clearance=length(root-planet.xyz)-planet.w;
         fog=max(fog,1.-smoothstep(9.,30.,clearance));
         fog=max(fog,1.-smoothstep(planet.w*.82+18.,planet.w*1.48+36.,length(cameraPosition-planet.xyz)-planet.w));
         pos=mix(pos,root,fog);
         gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
       }`,
     fragmentShader:`varying vec3 rgb;varying float fog;varying vec3 detail;
       void main(){
         if(fog>=1.)discard;
         vec3 color=rgb;
         if(detail.z>.5&&detail.z<1.5){
           float line=.5+.5*sin(31.*detail.y+detail.x*4.+1.45*sin(2.*detail.x));
           color+=vec3(.055,.044,.045)*(line-.4)*smoothstep(.0,.33,detail.x);
           color=mix(color,vec3(1.,.60,.22),.22*(1.-smoothstep(.0,.45,detail.x)));
           color+=vec3(.055,.043,.078)*smoothstep(.68,1.,abs(detail.y));
         }
         gl_FragColor=vec4(mix(color,vec3(.14,.11,.36),fog*.88),1.);
       }`
   });
 }
 function field(scene,low){
   const {V}=SB,geometry=[blossomGeometry(true),blossomGeometry(false)],flower=floraMaterial();
   const atlas=new Map();
   // Each cluster has a different skew plane and rolls through all three axes.
   function tendril(rng,center,biome,n,radius,hero=false){
     const points=[],u=new V(rng()-.5,rng()-.5,rng()-.5).normalize();
     const v=new V().crossVectors(u,new V(.12,1,.15)).normalize(),w=new V().crossVectors(v,u).normalize();
     const winding=(rng()>.5?1:-1)*(3.1+rng()*6),palette=palettes[biome];
     for(let i=0;i<n;i++){
       const k=i/n,theta=k*winding,depth=k-.5,r=radius*(.69+sin(k*4)*.18+rng()*.25);
       const p=center.clone().addScaledVector(u,cos(theta)*r).addScaledVector(v,sin(theta)*r).addScaledVector(w,depth*1.66*r);
       const dispersion=(.08+.38*(i%3===0))*radius;
       const normal=new V(rng()-.5,rng()-.5,rng()-.5).normalize();
       p.addScaledVector(normal,rng()*dispersion);
       if(hero)normal.z=.3+Math.abs(normal.z);
       const size=(i===0&&radius>4.6?2.7:1)*(.52+rng()*.84+(i%9===0?.97:0))*clamp(radius*.6,.6,2.18);
       points.push([p,normal.normalize(),size,palette[Math.floor(rng()*palette.length)],rng()*54]);
     }
     return points;
   }
   function makeCluster(key,center,points,near){
     const g=new T.InstancedBufferGeometry(),src=geometry[near?0:1];
     for(const attr in src.attributes)g.setAttribute(attr,src.attributes[attr].clone());
     g.setIndex(src.index.clone());
     const loc=[],hues=[],axes=[];
     for(const [p,a,h,hue,seed] of points){
       loc.push(p.x,p.y,p.z,h);
       hues.push((hue>>16)/255,((hue>>8)&255)/255,(hue&255)/255,seed);
       axes.push(a.x,a.y,a.z,Math.PI*seed);
     }
     g.setAttribute('loc',new T.InstancedBufferAttribute(new Float32Array(loc),4));
     g.setAttribute('petal',new T.InstancedBufferAttribute(new Float32Array(hues),4));
     g.setAttribute('axis',new T.InstancedBufferAttribute(new Float32Array(axes),4));g.instanceCount=points.length;
     g.boundingSphere=new T.Sphere(new V(),Math.max(...points.map(([p,a,h])=>p.length()+h)));
     const node=new T.Mesh(g,flower);scene.add(node);
     const cluster={node,points,center,near};atlas.set(key,cluster);
     return cluster;
   }
   function clear(key){
     const {node}=atlas.get(key);scene.remove(node);node.geometry.dispose();atlas.delete(key);
   }
   function garden(key,origin,biome,portrait){
     const points=[],rng=R(151+biome*184),pal=palettes[biome],f=portrait?.52:1;
     // Foreground bouquets curve around the camera, leaving an open route into the stars.
     for(let arm=0;arm<5;arm++){
       const count=(low?42:73)+(arm===0?35:0);
       for(let i=0;i<count;i++){
         const a=i/count,q=a*TAU,scatter=(i%5===0?1.72:.86),j=(rng()-.5)*scatter;
         let x,y,z,d;
         if(arm===0){
           x=(-5.4+14*a)*f;y=-2.7+1.4*Math.sin(6.1*a+.91)+j;z=-5-a*12+1.1*sin(9*a);
           d=1.05+rng()*2.28;
         }else if(arm===1){
           x=(4.2+a*4+sin(q*1.4)*2)*f;y=-1.61-1.11*sin(q+.58)+j*2;z=-4.7-a*13;
           d=.95+rng()*2.1;
         }else if(arm===2){
           x=(-7-3*sin(q*.91))*f;y=-2.4+7.5*a+j*1.6;z=-7.2-a*6;
           d=.72+rng()*1.95;
         }else if(arm===3){
           x=(13-22*a)*f;y=-5.3+2.4*cos(q*.87)+j*1.7;z=-16.4-7.8*a;
           d=1.25+rng()*2.86;
         }else{
           x=(-14+32*a)*f;y=-5.6+4*sin(q*1.31)+j*2.3;z=-30-8*cos(q);
           d=1.8+rng()*3.6;
         }
         const point=new V(x+(rng()-.5)*scatter*1.7,y,z+(rng()-.5)*scatter*2);
         const normal=new V(-x*.055+rng()-.5,rng()-.31,.35+rng()*.8).normalize();
         const size=d*(arm>1&&i%29===4?2.75:1)*(i%6===1?1.18:.58+rng()*.48);
         const hue=pal[Math.floor((a*7+rng()*3+arm*1.86)%pal.length)];
         points.push([point,normal,size,hue,rng()*41]);
       }
     }
     return makeCluster(key,origin.clone(),points,true);
   }
   function ribbons(key,origin,biome){
     const points=[],rng=R(7441+biome),count=low?13:27;
     for(let i=0;i<8;i++){
       const a=(i+.25)*.7854,r=12+7*rng();
       const center=new V(r*cos(a),i%2?6+rng()*3:-6-rng()*2.6,r*sin(a)-3.05);
       points.push(...tendril(rng,center,(biome+i)%5,count,1.73+1.11*rng()));
     }
     return makeCluster(key,origin.clone(),points,true);
   }
   
   function tick(pos,base,time,systems){
     const {body}=systems.closest(pos);
     const center=body.world.clone().sub(base);
     flower.uniforms.planet.value.set(center.x,center.y,center.z,body.radius);
     flower.uniforms.clock.value=time;
     flower.uniforms.breeze.value=config.motion?1:.1;
     const cx=Math.floor(pos.x/edge),cy=Math.floor(pos.y/edge),cz=Math.floor(pos.z/edge);
     const needed=new Set();
     const portrait=innerWidth<innerHeight*.96;
     const gardens=[];
     SB.places.forEach((place,i)=>{
       const mode=place[5],biome=i%5;
       if(mode==='moon'||mode==='solar')return;
       const origin=new V().fromArray(place,1);
       if(origin.distanceTo(pos)>95)return;
       gardens.push(origin);
       const key='garden'+i+portrait;
       const home=atlas.get(key)||(mode==='home'?garden(key,origin,biome,portrait):ribbons(key,origin,biome));
       home.node.position.copy(origin).sub(base);needed.add(key);
     });
     const radius=56;
     for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++)for(let dy=-3;dy<=3;dy++){
       const ix=cx+dx,iy=cy+dy,iz=cz+dz;
       const rnd=R(unit(ix+92,iz-5)^Math.imul(iy+84,26951));
       if(rnd()<.44)continue;
       const center=new V((ix+.22+rnd()*.56)*edge,(iy+.22+rnd()*.56)*edge,(iz+.22+rnd()*.56)*edge);
       const dist=pos.distanceTo(center);
       if(dist>radius||gardens.some(g=>g.distanceTo(center)<21))continue;
       if(center.distanceTo(body.world)<body.radius-10)continue;
       const key=ix+'/'+iy+'/'+iz;
       let group=atlas.get(key);
       const near=!low;
       if(group&&group.near!==near){clear(key);group=null;}
       if(!group){
         const size=rnd()*4+2.5;
         group=makeCluster(key,center,tendril(rnd,new V(),Math.floor(rnd()*5),low?24:48,size),near);
       }
       group.node.position.copy(center).sub(base);
       group.node.position.y+=.29*sin(time*.37+ix+iz);
       group.node.rotation.set(sin(iy+time*.07)*.14,cos(ix+time*.093)*.2,sin(iz+time*.11)*.2);
       needed.add(key);
     }
     for(const key of atlas.keys())if(!needed.has(key))clear(key);

   }
   function select(eye,ray,base){
     let closest=Infinity,hit=eye.clone().addScaledVector(ray,9);
     const v=new V();
     for(const {node,points} of atlas.values()){
       for(const [p,axis,h] of points){
         v.copy(p).applyQuaternion(node.quaternion).add(node.position).sub(eye);
         const along=v.dot(ray);if(along<.4||along>36)continue;
         const score=(v.lengthSq()-along*along)/(h*h+.25)+along*.003;
         if(score<closest){closest=score;hit.copy(v).add(eye);}
       }
     }
     return hit;
   }
   return {tick,select,burst(p,t){flower.uniforms.brush.value.copy(p);flower.uniforms.pulse.value=t;},size:()=>atlas.size};
 }
 return {field,palettes};
})());
