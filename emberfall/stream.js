// The hub and the twenty detailed forts replace whole groups of regular terrain tiles.
// Only a moving neighbourhood of tiles is resident. All samples use world coordinates.
(function(E,T,I){
  'use strict';
  const {abs,max,min,sin,cos,PI}=Math;
  function discard(group,shared){
    group.removeFromParent();
    const assets=new Set();
    group.traverse(o=>{
      if(o.isInstancedMesh)assets.add(o);
      if(o.geometry&&!shared.has(o.geometry))assets.add(o.geometry);
      if(o.material&&!shared.has(o.material)){
        assets.add(o.material);
        if(o.material.map)assets.add(o.material.map);
        if(o.material.bumpMap)assets.add(o.material.bumpMap);
      }
    });
    for(const a of assets)a.dispose();
  }
  function village(group,q,cx,cz){
    const b=new I.Batch(),rnd=E.random(q.id*133+17);
    const plaster=[0xe0d5bf,0xc7bb9e,0x9e7053,0xe2dfd4],tile=[0x4a4747,0x6e392c,0x3d5152,0x46546c];
    for(const o of q.houses){
      const {y,top,w,d}=o,x=o.x-cx,z=o.z-cz,wall=plaster[Math.floor(rnd()*4)],roof=tile[q.id%4];
      E.houseShell(b,x,y,z,w,d,wall);
      if(top-y>3.2)b.box(x,(top+y+3)/2,z,w,top-y-3,d,wall);
      for(let h=y;h<top-.8;h+=3.1){
        b.box(x,h+2.92,z,w+.26,.2,d+.26,roof);
        for(const s of [-1,1])for(const k of [-1,0,1]){
          const face=h===y&&k===0;
          if(!face){
            const offset=h===y?.13:0,side=x+s*(w*.5+offset),front=z+s*(d*.5+offset);
            const tint=rnd()>.67?0xc49352:0x344452;
            b.box(x+k*1.85,h+1.56,front,1.28,1.34,.12,tint);
            b.box(side,h+1.56,z+k*1.85,.12,1.34,1.28,tint);
            b.box(x+k*1.85,h+1.56,front,.07,1.37,.158,roof);
            b.box(side,h+1.56,z+k*1.85,.158,1.37,.07,roof);
            b.box(x+k*1.85,h+.87,front,1.5,.098,.34,roof);
            b.box(side,h+.87,z+k*1.85,.34,.098,1.5,roof);
          }else{
            b.box(x,h+2.76,z+s*(d*.5+.43),2.78,.14,1.02,roof,s*.18);
          }
        }
      }
      for(const s of [-1,1]){
        b.box(x,top+.54,z+s*d*.25,w+1.14,.23,d*.64,roof,s*.33);
        b.box(x,top+.31,z+s*d*.48,w+.7,.36,.19,0x70422d);
      }
      b.box(x,top+1.19,z,w+1,.28,.32,roof);
    }
    const x=q.x-cx,z=q.z-cz,y=q.y;
    for(const side of [-1,1])for(const k of [-1,1]){
      const a=x+side*6.24,c=z+k*6.24;
      b.box(a,y+.16,c,1.8,.43,1.8,0x8b7d67);
      b.box(a,y+.396,c,1.6,.062,1.6,0x4a5533);
      b.cyl(a,y+1.86,c,.108,.19,3.16,0x654431,9);
      for(let n=0;n<7;n++){
        const dx=sin(n*2.4)*1.17,dz=cos(n*2.4)*1.17;
        b.line(a,y+1.89,c,a+dx,y+3.7,c+dz,.084,0x654431,6);
        b.ell(a+dx,y+3.6+rnd()*.76,c+dz,1.24,1.18,1.3,
          [0x658437,0x577532,0x849d4e,0x7c8e42][(n+q.id)%4],8);
      }
      b.ell(a,y+5.1,c,1.7,1.28,1.62,0x799543,10);
      b.box(x+side*5.4,y+.38,z+k*11,1.03,.12,3,0x9a6441);
      for(const s of [-1,1])b.box(x+side*5.4,y+.18,z+k*11+s,1,.4,.19,0x49433b);
    }
    for(const s of [-1,1]){
      b.cyl(x+4.98*s,y+2.22,z-5,.082,.127,4.5,0x363939,7);
      b.box(x+4.98*s,y+4.51,z-5,.41,.57,.41,0xfcbd6a);
      b.box(x+4.98*s,y+4.84,z-5,.62,.1,.62,0x413432);
    }
    b.box(x+5,y+2.25,z-4.5,3,.91,.16,0x303b3b);
    b.box(x+5,y+2.25,z-4.75,.08,.15,.52,0x303b3b);
    const sign=E.texture(512,(ctx,n)=>{
      ctx.fillStyle='#123e47';ctx.fillRect(0,0,n,n);
      ctx.strokeStyle='#ffecd0';ctx.lineWidth=12;ctx.strokeRect(10,10,n-20,n-20);
      ctx.fillStyle='#ffefd7';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.scale(1,3.35);ctx.font='bold 95px Microsoft YaHei, sans-serif';ctx.fillText(q.name,256,78,460);
    });
    const board=new T.Mesh(new T.PlaneGeometry(2.93,.85),new T.MeshBasicMaterial({map:sign}));
    board.position.set(x+5,y+2.25,z-4.403);group.add(board,b.mesh(I.surface));
  }
  function stream(scene,world){
    const map=world.map,root=new T.Group(),tiles=new Map(),sky=E.atmosphere(scene);
    const soil=E.surfaceTexture(311),ripples=E.surfaceTexture(89);
    const ground=new T.MeshStandardMaterial({map:soil,bumpMap:soil,bumpScale:.07,vertexColors:true,roughness:.92});
    const tree=E.pineGeometry(E.random(401),'forest',0,40);
    const foliage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    const shared=new Set([ground,tree,foliage,I.surface]);
    const cityBlocks=E.citiesRenderer(shared);
    const water=new T.Mesh(new T.PlaneGeometry(2304,2304).rotateX(-PI/2),
      new T.MeshPhongMaterial({color:0x428994,specular:0xd3f6ff,shininess:28,bumpMap:ripples,bumpScale:.17}));
    ripples.repeat.set(288,288);root.add(water);scene.add(root);
    const obj=new T.Object3D(),tint=new T.Color(),grass=new T.Color(),road=new T.Color(0xc5a380);
    const sand=new T.Color(0xbf995f),snow=new T.Color(0xe6e9ed),stone=new T.Color(0x908576);
    function color(x,z,y){
      const d=map.path(x,z),{lon,lat}=E.coordinates({x,z});
      const dry=E.clamp((108-lon)*.15,0,1)*E.clamp((lat-34)*.27,0,1);
      grass.set(0x69854c).lerp(sand,dry).lerp(stone,E.clamp((y-55)/48,0,1))
        .lerp(snow,E.clamp((y-112+max(0,lat-42)*10)/28,0,1));
      tint.copy(road).lerp(grass,E.clamp((d-3.6)*.38,0,1));
      return tint.multiplyScalar(.94+sin(x*.48+z*.21)*.054+cos(z*.126-x*.058)*.083);
    }
    function tile(i,j){
      const group=new T.Group(),cx=i*160,cz=j*160+80;
      group.position.set(cx,0,cz);
      const bin=E.around(cx,cz),fort=bin.forts.find(q=>q.x===cx&&q.z===cz);
      if(fort){
        group.position.y=fort.y;
        group.animate=E.build(group,{id:fort.id,city:E.campaigns[fort.id],map:map.cityMap(fort)},
          (c,x,z,y,t)=>c.lerp(color(cx+x,cz+z,fort.y+y),t));
        cityBlocks(group,fort,cx,cz,map);
        return group;
      }
      const geo=new T.PlaneGeometry(160,160,40,40).rotateX(-PI/2);
      const {position:p,uv}=geo.attributes,colors=[];
      const rnd=E.random(Math.imul(i,73856093)^Math.imul(j,19349663));
      const {lon,lat}=E.coordinates({x:cx,z:cz});
      const dry=E.clamp((108-lon)*.15,0,1)*E.clamp((lat-34)*.27,0,1);

      const desert=bin.forts.some(q=>E.campaigns[q.id].style==='desert'&&E.edge(cx-q.x,cz-q.z)<320);
      for(let k=0;k<p.count;k++){
        const x=cx+p.getX(k),z=cz+p.getZ(k),y=map.relief(x,z);
        p.setY(k,y);uv.setXY(k,x*.18,z*.18);
        color(x,z,y);
        if(desert)tint.lerp(sand,.8);
        colors.push(tint.r,tint.g,tint.b);
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
      const floor=new T.Mesh(geo,ground);floor.receiveShadow=true;group.add(floor);
      for(const q of bin.towns)if(E.tileX(q.x)===i&&E.tileZ(q.z)===j)village(group,q,cx,cz);
      const town=bin.forts.find(q=>E.edge(cx-q.x,cz-q.z)<=0);
      if(town){cityBlocks(group,town,cx,cz,map);return group;}
      const bay=bin.forts.find(q=>E.coast(q.id)&&cx===q.x&&cz===q.z+160);
      if(bay)E.coastScene(group,bay);
      if(desert)return group;
      const count=Math.round(112-dry*87);
      const stand=new T.InstancedMesh(tree,foliage,count);
      stand.count=0;
      for(let k=0;k<count;k++){
        const x=cx+(rnd()-.5)*158,z=cz+(rnd()-.5)*158,y=map.relief(x,z);
        if(y<1||y>118||map.path(x,z)<7||bin.towns.some(q=>max(abs(q.x-x),abs(q.z-z))<24))continue;
        obj.position.set(x-cx,y-.52,z-cz);obj.scale.setScalar(4+rnd()*8);
        obj.rotation.y=rnd()*PI;obj.updateMatrix();
        stand.setMatrixAt(stand.count,obj.matrix);
        stand.setColorAt(stand.count++,tint.setScalar(.57+rnd()*.57));
      }
      if(stand.count)group.add(stand);
      return group;
    }
    let lastX,lastZ,hub;
    function refresh(x,z){
      const px=E.tileX(x),pz=E.tileZ(z);
      if(lastX===px&&lastZ===pz)return;
      lastX=px;lastZ=pz;
      const next=new Set();
      for(let i=px-3;i<=px+3;i++)for(let j=pz-3;j<=pz+3;j++){
        if(abs(i)<=2&&j>=-2&&j<=1){
          if(!hub){hub=new T.Group();hub.animate=E.build(hub,world,(c,x,z,y,t)=>c.lerp(color(x,z,y),t));root.add(hub);}
          next.add('hub');continue;
        }
        const id=i+','+j;next.add(id);
        if(!tiles.has(id)){
          const t=tile(i,j);tiles.set(id,t);root.add(t);
        }
      }
      if(hub)hub.visible=next.has('hub');
      for(const [key,o] of tiles)if(!next.has(key)){tiles.delete(key);discard(o,shared);}
      water.position.set(px*160,0,pz*160);
    }
    return (g,wet,t)=>{
      const q=g.origin||E.hub;
      root.position.set(-q.x,-(q.y||0),-q.z);
      refresh(g.p.x+q.x,g.p.z+q.z);
      ripples.offset.set(t*.017,t*.031);
      for(const o of tiles.values())if(o.animate)o.animate(g.hour,wet,t);
      sky(g.hour,wet,t,g.p);
    };
  }
  E.stream=stream;
})(Ember,THREE,Isles);
