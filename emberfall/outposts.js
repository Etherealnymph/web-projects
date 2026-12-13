(function(E,T,I){
  'use strict';
  // All visual inventory reads the same stock as the base menu.
  function build(q){
    const root=new T.Group(),b=new I.Batch(),ramp=q.mode===3,port=q.mode===4;
    const color=q.service.color,concrete=0x777f7e,steel=0x2b3a45;
    const gear=[],crates=[];
    const deck=ramp?102:42;
    b.box(0,-.19,0,deck,.5,29,concrete);
    b.box(0,.073,0,deck-.5,.04,8,0x3a464e);
    for(let x=3-deck/2;x<deck/2;x+=6)b.box(x,.104,0,2.9,.025,.32,0xffdf9c);
    for(const s of [-1,1])b.box(0,.112,s*3.62,deck-.6,.02,.091,0xe6f6ee);
    for(const x of [-19,19]){
      b.cyl(x,4.2,0,.09,.19,8.4,0x34414c);
      b.box(x+1.68,7.1,0,3.36,2.1,.074,color);
      b.box(x+1.68,7.12,.05,.32,1.47,.095,0xffffff);
    }
    const side=port?1:-1;
    // Open frontage and sheltered vehicle apron.
    b.box(0,5.46,side*10.4,35,.55,8.9,steel);
    b.box(0,5.57,side*5.89,35,.69,.36,color);
    if(!port)b.box(0,2.68,side*14.3,34,5.42,.46,0x525e66);
    for(const x of [-16.75,-6,6,16.75]){
      b.box(x,2.68,side*6.6,.37,5.42,.37,steel);
      b.box(x,.75,side*6.6,.42,1.5,.42,0xfbd571);
    }
    if(port){
      b.box(0,-1,31,7,2,43,0x806250);
      for(let i=0;i<10;i++)for(const s of [-1,1])b.cyl(s*3.5,-1.3,14+i*4,.27,.36,4.5,0x524338,9);
    }
    for(let i=0;i<3;i++){
      const box=new I.Batch(),x=(i-1)*2.5;
      for(let k=0;k<2;k++){
        box.box(x,k+.57,0,2.16,.98,1.8,0x786348);
        for(const s of [-1,1])box.box(x+s*.7,k+.57,0,.15,1.04,1.86,0x394337);
        box.box(x,k+.57,-side*.91,.82,.24,.05,0xf7d98d);
      }
      const cargo=box.mesh(I.surface);
      cargo.position.set(port?-10:9,.08,port?10:5.8);root.add(cargo);crates.push(cargo);
    }
    q.service.models.forEach((id,i)=>{
      const m=I.model(I.units[id],1);
      const x=port?[-11,12,-14][i]:(i-1.5)*8.1;
      m.position.set(x,.16,port?28+i*10:-10);
      m.rotation.y=port?.16:Math.PI-.24;
      m.scale.setScalar(port?1.45:ramp?.87:1.12);
      if(!port)m.position.y+=.19-new T.Box3().setFromObject(m).min.y;
      root.add(m);gear.push(m);
    });
    root.add(b.mesh(I.surface));
    const tex=E.texture(512,(ctx,n)=>{
      ctx.fillStyle='#0d2633';ctx.fillRect(0,0,n,n);
      ctx.strokeStyle='#d6fcfc';ctx.lineWidth=8;ctx.strokeRect(5,7,n-10,n-14);
      ctx.fillStyle='#eaffff';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold 84px Microsoft YaHei';ctx.scale(1,3.5);
      ctx.fillText(q.service.label+'基地',n/2,74,n-36);
    });
    const sign=new T.Mesh(new T.PlaneGeometry(8.4,1.85),new T.MeshBasicMaterial({map:tex}));
    sign.position.set(0,5.84,side*5.56);if(port)sign.rotation.y=Math.PI;root.add(sign);
    return {root,gear,crates};
  }
  function depotView(scene){
    const pool=[];
    return g=>{
      for(const m of pool)m.root.visible=false;
      for(const q of g.bases){
        if(E.distance(g.p,q)>310)continue;
        let entry=pool.find(m=>m.mode===q.mode&&!m.root.visible);
        if(!entry){entry=build(q);entry.mode=q.mode;pool.push(entry);scene.add(entry.root);}
        const {root,gear,crates}=entry;
        root.visible=true;root.position.set(q.x,g.map.height(q.x,q.z),q.z);
        crates.forEach((v,i)=>v.visible=i<q.supplies/60);
        gear.forEach((v,i)=>{
          v.visible=q.mode===4?i<q.stock[0].left:q.stock[i].left>0;
          if(q.mode===4)v.position.y=(g.field?0:-g.origin.y)-root.position.y+.32;
        });
      }
    };
  }
  Object.assign(E,{depotView});
})(Ember,THREE,Isles);
