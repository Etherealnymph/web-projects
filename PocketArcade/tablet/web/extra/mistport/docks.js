'use strict';
(() => {
const R=Frontiers;
const hull=['#aa4e36','#227485','#425576','#b4894a','#317366'];
function paint(s,res){
 const t=document.createElement('canvas');t.width=80*res;t.height=66*res;
 const c=t.getContext('2d');c.scale(res,res);
 const rand=R.seeded(900+s.zone);
 c.fillStyle='#203644';c.fillRect(0,0,80,66);
 for(let x=0;x<80;x+=4)for(let y=0;y<66;y+=3){
   c.fillStyle=['#304751','#344a53','#354f5b','#2b444f','#314957'][rand()*5|0];
   c.fillRect(x+.022,y+.022,3.96,2.96);
   c.strokeStyle='#a3cad12b';c.lineWidth=.046;c.strokeRect(x+.09,y+.09,3.83,2.83);
   for(let i=0;i<4;i++){
     c.fillStyle='#1b2f3a';c.fillRect(x+(i%2?3.82:.13),y+(i<2?.13:2.81),.083,.083);
   }
 }
 c.fillStyle='#172e3e8a';c.fillRect(0,31,80,5);c.fillRect(39.5,0,4,66);
 for(const x of [2,19,30,42,54,66,78]){
   c.fillStyle='#a7e8ee3b';c.fillRect(x,0,.075,66);
   for(let i=0;i<66;i+=1.4){c.fillStyle='#ffc767a1';c.fillRect(x+.15,i,.115,.76)}
 }
 for(const y of [5,16,31,36,46,51,62]){
   c.fillStyle='#b2dddc40';c.fillRect(0,y,80,.075);
   for(let i=0;i<80;i+=2){c.fillStyle='#c5ece651';c.fillRect(i,y+.2,.9,.09)}
 }
 for(let i=0;i<3300;i++){
   const x=rand()*80,y=rand()*66;
   c.fillStyle=rand()<.4?'#e2f2fa16':'#0214242b';c.fillRect(x,y,rand()*.68,.03+rand()*.09)
 }
 for(let i=0;i<95;i++){
   const x=rand()*80,y=rand()*66;
   R.oval(c,x,y,.5+rand()*2,.09+rand()*.46,'#102e3e77');
   for(let j=0;j<7;j++){c.fillStyle='#9edef633';c.fillRect(x-1+rand(),y+rand()*.48,rand(),.03)}
 }
 c.strokeStyle='#eeaf48';c.lineWidth=.16;c.strokeRect(.45,.45,79.1,65.1);
 for(let i=0;i<80;i++){
  c.fillStyle='#0b2030';c.fillRect(i,0,.46,.55);c.fillRect(i,65.45,.46,.55);
 }
 for(let y=0;y<66;y+=22){
   for(let x=0;x<80;x+=20){
     R.txt(c,'0'+(1+(x/20)+4*(y/22)),x+5,y+4,2.45,'#b9e8f43b','center',900);
     R.txt(c,'QUAY  /  '+['WEST','PIER','EAST'][s.zone],x+5,y+5.6,.38,'#c7e8fa88');
   }
 }
 for(const b of s.walls){
   c.fillStyle='#000d1a77';c.fillRect(b.x-b.w/2+.2,b.y-b.h/2+.4,b.w+.48,b.h+.36);
   c.lineWidth=.065;c.strokeStyle='#ffd26896';c.strokeRect(b.x-b.w/2-.21,b.y-b.h/2-.21,b.w+.42,b.h+.42);
   for(let side of [-1,1]){
     R.glow(c,b.x+side*(b.w/2),b.y+b.h/2,2.45,'#ff9d4566');
     R.glow(c,b.x+side*(b.w/2),b.y-b.h/2,2,'#2bddff4d');
   }
 }
 return t;
}
R.docks=function(g){
 const s=g.s,t=paint(s,g.touch?17:22);g.world.hidden=false;
 let T=window.THREE,gl;
 if(T){
   try{
     const config={alpha:false,antialias:!g.touch&&g.w<1400,powerPreference:'high-performance'};
     const context=g.world.getContext('webgl2',config)||g.world.getContext('webgl',config);
     if(context)gl=new T.WebGLRenderer({...config,canvas:g.world,context});
   }catch{}
 }
 if(!gl){
   g.world.hidden=true;
   return {resize(){},draw(){
    const c=g.c,z=g.zoom;
    c.save();c.translate(g.w*.5-s.p.x*z,g.h*.51-s.p.y*z*.78);c.scale(z,z*.78);
    c.fillStyle='#102635';c.fillRect(-35,-35,150,140);c.drawImage(t,0,0,80,66);
    for(const b of s.walls){
      const x=b.x-b.w/2,y=b.y-b.h/2;
      c.fillStyle='#132436';c.fillRect(x,y,b.w,b.h);
      c.fillStyle=hull[b.color];c.fillRect(x,y-.82,b.w,b.h);
      c.strokeStyle='#d7ebff66';c.lineWidth=.06;c.strokeRect(x,y-.82,b.w,b.h);
      c.fillStyle='#18293a55';for(let i=.18;i<b.w;i+=.54)c.fillRect(x+i,y-.67,.13,b.h-.3);
      c.fillStyle='#ffc754';for(let i=.18;i<b.w;i+=2.3)c.fillRect(x+i,y+b.h-.58,.58,.13);
    }
    for(const d of s.bombs){R.oval(c,d.x,d.y,.53,.65,'#f85b28');R.oval(c,d.x,d.y-.25,.51,.4,'#962a26');R.oval(c,d.x,d.y-.25,.21,.19,'#ffe59d')}
    for(const e of [...s.enemies,s.p]){
      c.save();c.translate(e.x,e.y);c.rotate(e.theta);
      let k=e===s.p?'#1de6d6':e.boss?'#ffac33':'#ff6655';
      if(e.boss)c.scale(1.45,1.45);
      R.oval(c,.15,.15,.82,.73,'#0a182e96');
      R.rect(c,-.45,-.68,.86,1.36,.2,k);
      R.rect(c,.16,.03,1.15,.26,.05,'#09162a');
      R.oval(c,0,0,.52,.56,e.hit>0?'#fff':'#101c36');R.rect(c,.15,-.37,.22,.74,.1,k);c.restore();
    }
    c.restore();
   }};
 }
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,150);
 gl.setClearColor(0x0c293b);gl.setPixelRatio(Math.min(1.55,g.dpr));
 scene.add(new T.HemisphereLight(0xe2f6ff,0x829fc8,1.45));
 const key=new T.DirectionalLight(0xffe0ad,1.5);key.position.set(-4,10,-6);scene.add(key);
 const tex=new T.CanvasTexture(t);tex.colorSpace=T.SRGBColorSpace;
 const floor=new T.Mesh(new T.PlaneGeometry(80,66),new T.MeshBasicMaterial({map:tex}));
 floor.rotation.x=-Math.PI*.5;floor.position.set(40,0,33);scene.add(floor);
 const cube=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.5,.5,1,10);
 const coat=new T.MeshStandardMaterial({roughness:.74,metalness:.07}),lamp=new T.MeshBasicMaterial();
 const temp=new T.Object3D(),col=new T.Color();
 const group=(geo,mat,n)=>{
   const a=new T.InstancedMesh(geo,mat,n);a.frustumCulled=false;a.count=0;scene.add(a);
   return a;
 };
 const cargo=group(cube,coat,2600),light=group(cube,lamp,580),prop=group(cyl,coat,85);
 const pieces=group(cube,coat,1150),round=group(cyl,coat,380),led=group(cube,lamp,440);
 const shadows=group(cyl,new T.MeshBasicMaterial({transparent:true,opacity:.43,depthWrite:false}),100);
 function box(a,x,y,z,w,h,d,k,rot=0,tilt=0){
   const i=a.count++;temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(0,rot,tilt,'YXZ');temp.updateMatrix();
   a.setMatrixAt(i,temp.matrix);a.setColorAt(i,col.set(k));
 }
 const fixed=(a,x,y,w,d,horiz,yy,k)=>{
   const yaw=horiz?0:Math.PI*.5;
   function panel(obj,dx,dh,dz,W,H,D,tint){
     box(obj,x+(horiz?dx:dz),dh+yy,y+(horiz?dz:-dx),W,H,D,tint,yaw)
   }
   panel(a,0,.87,0,w,1.7,d,k);
   for(const side of [-1,1]){
    panel(a,0,1.73,side*(d/2-.1),w,.15,.14,0x99a7ad);
    panel(a,side*(w/2-.08),1.73,0,.16,.13,d,0x334754);
    panel(a,0,.23,side*d/2,w,.18,.12,0x293e50);
    for(const h of [-1,1]){
      panel(a,(w*.5-.09)*side,.87,h*(d*.5-.07),.21,1.78,.2,0x344958);
      panel(light,(w*.5-.32)*side,1.82,h*(d*.5-.15),.4,.05,.14,h===1?0xffc459:0x5cf1ff);
    }
   }
   for(let i=-w*.5+.45;i<w*.5-.24;i+=.53){
     panel(a,i,1.743,0,.13,.07,d-.62,k);
     panel(a,i,.88,d*.5,.15,1.38,.13,0x314352);
   }
   panel(a,w*.24,1.76,0,.9,.1,.94,0xf4d99d);
   panel(a,w*.24,1.83,0,.18,.05,.6,0x283649);
 };
 for(const b of s.walls)fixed(cargo,b.x,b.y,Math.max(b.w,b.h),Math.min(b.w,b.h),b.w>b.h,0,hull[b.color]);
 for(let i=0;i<40;i++){
   for(let y of [-.28,66.28]){
     box(cargo,1+i*2,.31,y,1.98,.6,.54,0x394954);box(light,1+i*2,.62,y,1.3,.07,.2,0xffae41);
   }
 }
 for(let i=0;i<66;i+=2)for(const x of [-.28,80.28])box(cargo,x,.31,i+1,.56,.6,1.97,0x283745);
 for(let i=0;i<12;i++){
   const x=i%2?-4:84,z=5+Math.floor(i/2)*11;
   box(cargo,x,1.9,z,2.6,3.8,2.5,0x326679);box(cargo,x,4,z,4,.65,4,0x142d44);
   box(light,x,4.4,z,2.5,.15,2.5,i%3===0?0xff7535:0x25d8df);
   box(prop,x,1,z+3,2,2,2,0x223e56);
 }
 function guard(e){
   const hero=e===s.p,angle=e.theta,a=Math.cos(angle),b=Math.sin(angle),m=e.boss?1.48:1;
   const k=hero?0x25e5cd:e.boss?0xffad35:e.stun>0?0x84e2ff:0xff5532;
   const shell=e.hit>0?0xfff5dc:hero?0xdcdccc:[0x933438,0x8c6b61,0x795697,0x993a19][e.type];
   const roll=hero&&e.roll>0?e.roll*25:0;
   box(shadows,e.x+.1,.045,e.y+.08,1.62*m,.02,1.46*m,0x04152c);
   function part(mesh,i,h,j,w,y,d,t,rot=0){
     box(mesh,e.x+(a*i-b*j)*m,(h+.04)*m*(roll?.61:1),e.y+(b*i+a*j)*m,w*m,y*m,d*m,t,-angle,rot);
   }
   const anim=Math.sin(e.anim)*.2;
   for(const side of [-1,1]){
    part(pieces,anim*side,.25,side*.22,.42,.48,.31,0x152430,anim*side);
    part(pieces,.18,.88,side*.52,.58,.34,.3,shell,side*.05);
    part(pieces,.54,.9,side*.4,.4,.23,.24,0x192632);
   }
   part(pieces,0,.78,0,.68,.79,.84,0x20354b,roll);
   part(pieces,-.42,.92,0,.3,.69,.64,shell);
   part(led,-.59,.96,0,.035,.17,.47,k);
   part(round,0,1.25,0,.72,.49,.74,shell);
   part(round,0,1.52,0,.66,.12,.67,hero?0x143d55:0x30394e);
   part(pieces,.3,1.32,0,.21,.25,.6,0x161f2c);
   part(led,.414,1.35,0,.026,.094,.5,k);
   part(pieces,.75,1.02,.19,1.18,.19,.25,0x0b1829);
   part(pieces,.7,1.15,.19,.65,.1,.23,hero?0xe29042:0x616a71);
   if(hero&&e.fire>0)part(led,1.57,1.02,.19,.49,.22,.22,0xffdb8a);
   if(hero&&e.drone){
     const z=Math.sin(s.t*3)*.25;
     part(pieces,-.66,1.65+z,1.14,.66,.21,.59,0x273549);part(led,-.32,1.67+z,1.14,.1,.1,.41,k);
   }
 }
 return {
  resize(){
   const h=g.h/g.zoom,w=g.w/g.zoom;
   cam.left=-w/2;cam.right=w/2;cam.top=h/2;cam.bottom=-h/2;
   cam.updateProjectionMatrix();gl.setSize(g.w,g.h,false);
  },
  draw(){
   const p=s.p;
   cam.position.set(p.x,39,p.y+.01+50*Math.sqrt(1-.78*.78));cam.lookAt(p.x,0,p.y);
   const moving=[round,pieces,led,shadows];
   for(const a of moving)a.count=0;
   const visible=(e)=>Math.abs(p.x-e.x)<g.w/g.zoom*.5+3&&Math.abs(p.y-e.y)<g.h/g.zoom*.67+4;
   for(const v of s.stores)if(visible(v)){
     box(pieces,v.x,.47,v.y,2.2,.94,1.45,v.open?0x39525a:0xce7c29);
     box(pieces,v.x,1,v.y,2.25,.22,1.5,0x2a414e);
     for(const i of [-.71,.71])box(led,v.x+i,1.12,v.y,.16,.1,1.45,v.open?0x65898a:0xffc84e);
   }
   for(const d of s.bombs)if(visible(d)){
    box(round,d.x,.6,d.y,1.1,1.2,1.1,0xbb3730);box(round,d.x,1.22,d.y,1.03,.08,1.03,0x884043);
    box(round,d.x,.71,d.y,1.12,.22,1.12,0xffc25d);
   }
   for(const e of s.enemies)if(visible(e))guard(e);
   guard(p);
   for(const a of moving){a.instanceMatrix.needsUpdate=true;if(a.instanceColor)a.instanceColor.needsUpdate=true}
   gl.render(scene,cam);
  },
  dispose(transfer=false){
   const resources=new Set([tex]);scene.traverse(m=>{if(m.isMesh){resources.add(m.material);resources.add(m.geometry);m.dispose?.()}});
   for(const r of resources)r.dispose();gl.dispose();if(!transfer)gl.forceContextLoss();
  }
 };
};
})();