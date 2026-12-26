'use strict';
Object.assign(SB,(()=>{
  const {T,V,R,group,glow,Sculpt}=SB;
  const smooth=T.MathUtils.smoothstep;
  // Keep depth testing on multi-part sculptures. Dither the silhouette as a unit.
  function reveal(root,amount){
    if(!root.userData.fade){
      const fade=root.userData.fade={value:amount},materials=new Map();
      root.traverse(node=>{
        if(!node.material)return;
        const old=node.material;
        if(materials.has(old)){node.material=materials.get(old);return;}
        const mat=node.geometry?.attributes.dye?old.clone():old;
        node.material=mat;materials.set(old,mat);
        mat.onBeforeCompile=shader=>{
          shader.uniforms.appear=fade;
          shader.fragmentShader='uniform float appear;\n'+shader.fragmentShader.replace(/void main\s*\(\s*\)\s*\{/,match=>match+
            'if(appear<1. && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>appear)discard;');
        };
        mat.needsUpdate=true;
      });
    }
    root.userData.fade.value=amount;
    root.visible=amount>.001;
  }

  function bridge(scene,systems){
    const g=group(scene),birds=new Sculpt(),thread=new Sculpt();
    const arch=x=>-x*x*.027;
    for(const side of [-1,1]){
      const path=[];
      for(let i=-24;i<=24;i++){
        const x=i*.52,y=arch(x);
        path.push([x,y-.1,side*1.13,.026]);
        if(i%4===0){
          thread.dot(0xffebc7,[x,y,side*1.13],.09);
          g.add(glow(0xffc77c,x,y,side*1.13,1.6,.77));
        }
        const z=side*(.45+.12*Math.cos(i)),dir=i<0?1:-1;
        birds.oval(0x192047,[x,y-.19,z],[.3,.121,.132],null,8,0x536dc6);
        birds.dot(0x171833,[x+dir*.21,y-.11,z],.114);
        birds.line(0xffc88d,[[x+dir*.3,y-.11,z,.046],[x+dir*.44,y-.135,z,.002]],3,5);
        birds.plume(0x243681,0x77dfff,[[x-dir*.15,y-.19,z,.09],[x-dir*.7,y-.38,z,.059],[x-dir*.89,y-.44,z,0]],[0,0,1]);
        for(const wing of [-1,1]){
          const lift=.17+.2*Math.cos(i*.78);
          birds.plume(0xffffff,0x182955,[[x,y-.18,z,.136],[x-dir*.083,y-.15,z+wing*.26,.17],
            [x-dir*.23,y+lift,z+wing*.47,.093],[x-dir*.4,y+lift+.09,z+wing*.59,0]],[1,0,0]);
        }
      }
      thread.line(0xffd386,path,96,6,0xffedfa);
    }
    birds.mesh(g);thread.mesh(g);
    const pair=['cowherd','weaver'].map(id=>SB.human(id));
    g.add(...pair.map(p=>p.g));
    const a=SB.encounter('qixi','牛郎与织女',true);a.node=g;
    g.visible=false;
    const location=new V(),travel=new V();
    let found=false,wander=0,age=0;
    function update(pos,cam,people,dt,reset,locked){
      if(!found){
        if(!reset&&!locked)wander+=Math.min(30,pos.distanceTo(travel));
        travel.copy(pos);
        if(wander<55)return;
        wander-=55;
        if(Math.random()>.24)return;
        location.set(Math.random()*8-4,-1.5,-48).applyQuaternion(cam.quaternion).add(pos);
        const {body,gap}=systems.closest(location);
        if(gap<Math.max(100,body.radius*5))return;
        found=true;
        g.quaternion.copy(cam.quaternion);
        a.set(location,g.quaternion,1,[0,1,0],[0,1,0],0,3.7,8,0);
      }
      age+=dt;
      reveal(g,smooth(age,0,3.6)*(1-smooth(pos.distanceTo(location),64,112)));
      if(g.visible)pair.forEach(({g:person,tick},i)=>{
        const x=(i?1:-1)*(1.66-.67*Math.cos(people*.38));
        person.position.set(x,arch(x),0);person.rotation.y=i?-1.1:1.1;tick(people);
      });
    }
    function restore(data){
      g.visible=false;found=!!data;wander=age=0;
      if(!found)return;
      location.fromArray(data.p);g.quaternion.fromArray(data.q).normalize();
      a.set(location,g.quaternion,1,[0,1,0],[0,1,0],0,3.7,8,0);age=4;
    }
    return {restore,save:()=>found?{p:location.toArray(),q:g.quaternion.toArray()}:null,update,render(base){g.position.copy(location).sub(base);},
      get target(){return g.visible&&age>.85?a:null;},get found(){return found;},
      view(){return new V(0,2,15).applyQuaternion(g.quaternion).add(location);},g,location,a};
  }

  function weather(scene,compact){
    let seed=Math.random()*4294967296|0;const rng=R(seed);
    const count=compact?1900:3800,points=[];
    for(let i=0;i<count;i++)points.push(rng()*26,rng()*26,rng()*26);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    const uniforms={amount:{value:0},kind:{value:0},time:{value:0},offset:{value:new V()},pixel:{value:1}};
    const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,depthTest:false,
      vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`varying vec2 p;uniform float amount,time,kind;void main(){
        float clouds=.49+.14*sin(8.*p.x+time*.28+sin(9.*p.y))+.17*cos(6.*p.y-time*.19)+.2*length(p-.5);
        gl_FragColor=vec4(mix(vec3(.16,.24,.39),vec3(.65,.73,.93),clouds),amount*clouds*(kind==1.?1.14:kind==2.?.26:.66));
      }`
    }));
    const rain=new T.Points(geo,new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,depthTest:false,
      vertexShader:`uniform float kind,time,pixel;uniform vec3 offset;varying float alpha;
        void main(){
          bool snow=kind==4.;
          float v=snow?1.42:kind==2.?8.:kind==3.?16.:12.;
          vec3 p=mod(position-offset+vec3(time*.61+sin(time+position.y)*.38,-time*v,0.),26.)-13.;
          float d=length(p);
          alpha=(1.-smoothstep(8.,12.9,d))*smoothstep(.16,1.,d);
          if(kind==2.&&position.x<19.)alpha=0.;
          gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);
          gl_PointSize=pixel*clamp((snow?48.:kind==5.?42.:104.)/d,2.,48.);
        }`,
      fragmentShader:`uniform float kind,amount;varying float alpha;
        void main(){
          vec2 q=gl_PointCoord-.5;
          if(kind<4.)q.x=(q.x+q.y*.11)*8.;
          float r=kind==5.?abs(q.x)+abs(q.y):length(q);
          gl_FragColor=vec4(.76,.89,1.,alpha*amount*(1.-smoothstep(.12,.49,r))*(kind<4.?.61:.89));
        }`
    }));
    veil.frustumCulled=rain.frustumCulled=false;veil.renderOrder=80;rain.renderOrder=81;scene.add(veil,rain);
    const span=190;
    function sample(p){
      const x=Math.round(p.x/span),y=Math.round(p.y/span),z=Math.round(p.z/span);
      const random=R(seed^SB.unit(x,z)^Math.imul(y,78173));
      const kind=1+Math.floor(random()*5);
      const d=Math.hypot(p.x-x*span,p.y-y*span,p.z-z*span);
      const amount=1-smooth(d,kind===4?67:36,span*.5);
      return {kind,amount:random()<.18||!(x||y||z)?0:amount};
    }
    function update(pos,t,pixel,dt){
      const {kind,amount}=sample(pos),u=uniforms;
      if(kind!==u.kind.value&&u.amount.value<.015)u.kind.value=kind;
      u.amount.value+=((kind===u.kind.value?amount:0)-u.amount.value)*(1-Math.exp(-dt*4));
      u.time.value=t;u.offset.value.set(pos.x%26,pos.y%26,pos.z%26);u.pixel.value=pixel;
      veil.visible=u.amount.value>.005;rain.visible=veil.visible&&u.kind.value>1;
      return u.amount.value>.1?['','雾','小雨','大雨','雪','冰雹'][u.kind.value]:'';
    }
    return {sample,update,span,get seed(){return seed;},restore(s){seed=s;uniforms.amount.value=0;}};
  }
  return {weather,bridge,reveal};
})());
