(function(I,G){
  const $=id=>document.getElementById(id);
  const data=I.assetList(),canvas=document.querySelector('canvas');
  const r=new G.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  const cam=new G.PerspectiveCamera(36,1,.01,2500),scene=new G.Scene();
  const ambient=new G.HemisphereLight(0xe4f4ff,0xbdd2e1,.86);
  const key=new G.DirectionalLight(0xffe4bc,1.51),back=new G.DirectionalLight(0xbce2ff,1.64);
  key.position.set(-8,10,-4);back.position.set(4,9,10);scene.add(ambient,key,back);
  const stage=new G.Group();scene.add(stage);
  const grid=new G.GridHelper(90,60,0x6f98a3,0x628194);
  grid.material.transparent=true;grid.material.opacity=.24;scene.add(grid);
  const shadow=document.createElement('canvas');shadow.width=shadow.height=128;
  const ctx=shadow.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#030912cf');g.addColorStop(.46,'#03091288');g.addColorStop(1,'#0000');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  const disc=new G.Mesh(new G.PlaneGeometry(1,1).rotateX(-Math.PI/2),new G.MeshBasicMaterial({map:new G.CanvasTexture(shadow),transparent:true,depthWrite:false}));
  scene.add(disc);
  let item,model,size,active=false,turn=true,wire=false,dist=1,pitch=.31,yaw=0,last=0,t=0,drag;
  const rotors=[],joints=[],materials=new Set(),cache=new Map();
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    r.setPixelRatio(Math.min(2,Math.max(1.25,devicePixelRatio),Math.sqrt(5850000/(w*h))));
    r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  }
  function reset(){
    const soldier=item.category==='soldiers',far=item.category==='maps';
    yaw=soldier?.49:.681;pitch=soldier?.146:far?1.03:.526;
    dist=1;stage.rotation.y=0;
  }
  function show(entry){
    stage.clear();rotors.length=0;joints.length=0;materials.clear();
    item=entry;
    if(!cache.has(item.id))cache.set(item.id,item.make());
    model=cache.get(item.id);
    stage.add(model);
    const box=new G.Box3().setFromObject(model),center=box.getCenter(new G.Vector3());
    size=box.getSize(new G.Vector3());model.position.sub(center);
    grid.position.y=-size.y*.5-.015;grid.scale.setScalar(Math.max(size.x,size.y,size.z)/16);
    disc.position.y=grid.position.y+.009;disc.scale.set(Math.max(size.x,size.z)*1.77,1,Math.max(size.z,size.x)*1.77);
    disc.visible=item.category!=='maps';
    model.traverse(o=>{
      if(o.userData.rotor)rotors.push(o);
      if(o.userData.joint)joints.push(o);
      if(o.material){o.material.wireframe=wire;materials.add(o.material);}
    });
    $('play').hidden=!rotors.length&&!joints.length;active=false;$('play').classList.remove('on');
    $('group').textContent=I.categories[item.category]+'  /  '+(item.side>0?'蓝方':item.side<0?'红方':'通用');
    $('name').textContent=item.name;$('path').textContent=item.file;$('info').textContent=item.notes;
    $('download').href=item.file;
    document.querySelectorAll('#items button').forEach(b=>b.classList.toggle('on',b.dataset.id===item.id));
    reset();
  }
  function list(){
    const q=$('search').value.trim().toLowerCase(),cat=$('filter').value,side=$('side').value;
    const found=data.filter(a=>(!cat||a.category===cat)&&(!side||String(a.side)===side)&&
       (a.name+' '+a.file+' '+a.notes).toLowerCase().includes(q));
    $('items').replaceChildren();$('total').textContent=found.length+' / '+data.length;
    if(!found.length){$('items').innerHTML='<p>没有符合条件的模型</p>';return;}
    for(const a of found){
      const b=document.createElement('button');b.dataset.id=a.id;
      b.innerHTML='<i>'+String(data.indexOf(a)+1).padStart(3,'0')+'</i><span>'+a.name+'<em>'+a.id+'.glb</em></span><b class="'+(a.side===-1?'red':'')+'">'+(a.side===1?'蓝方':a.side===-1?'红方':'')+'</b>';
      b.onclick=()=>show(a);$('items').append(b);
    }
    show(found.includes(item)?item:found[0]);
  }
  for(const [k,v] of Object.entries(I.categories))$('filter').add(new Option(v,k));
  for(const id of ['filter','search','side'])$(id).oninput=list;
  $('play').onclick=()=>{$('play').classList.toggle('on',active=!active);};
  $('turn').onclick=()=>{$('turn').classList.toggle('on',turn=!turn);};
  $('wire').onclick=()=>{wire=!wire;$('wire').classList.toggle('on',wire);materials.forEach(m=>m.wireframe=wire);};
  $('reset').onclick=reset;
  canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId);turn=false;$('turn').classList.remove('on');};
  canvas.onpointermove=e=>{
    if(!drag)return;yaw+=(e.clientX-drag.clientX)*.009;
    pitch=I.clamp(pitch+(e.clientY-drag.clientY)*.008,-.91,1.52);drag=e;
  };
  canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
  canvas.onwheel=e=>{e.preventDefault();dist=I.clamp(dist*Math.exp(e.deltaY*.001),.22,4);};
  function draw(now){
    const dt=Math.min(.1,(now-last)*.001);last=now;
    if(turn)yaw+=dt*.21;
    if(active)t+=dt;
    for(const o of rotors)o.rotation.y=t*23.562;
    for(const o of joints)o.rotation.x=I.pose(o.userData.joint,t*7.854,active?1:0);
    const width=Math.hypot(size.x,size.z);
    const h=Math.max(size.y,width*Math.sin(pitch)+size.y*Math.cos(pitch),width/cam.aspect);
    const len=Math.max(.88,h)*dist*2.33;
    cam.position.set(Math.sin(yaw)*Math.cos(pitch)*len,Math.sin(pitch)*len,-Math.cos(yaw)*Math.cos(pitch)*len);
    cam.lookAt(0,0,0);cam.near=Math.max(.003,len*.001);cam.far=Math.max(400,len*5);cam.updateProjectionMatrix();
    r.render(scene,cam);requestAnimationFrame(draw);
  }
  window.onresize=resize;resize();list();requestAnimationFrame(draw);
})(Isles,THREE);
