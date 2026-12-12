import * as T from './vendor/three.module.js';

export function streetLife({part,branch,mat,solids,vendors,trees,bank,center,width,deck}){
  const box=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,9);
  const parasol=new T.LatheGeometry([[0,.45],[.21,.39],[.60,.26],[1,.029],[1.01,0]].map(([r,h])=>new T.Vector2(r,h)),32);
  const hoop=new T.TorusGeometry(1,.054,6,24);
  const ball=new T.SphereGeometry(1,9,6);
  const bark=mat('#584331'),wood=mat('#895d3b'),pale=mat('#b08a59');
  const rope=mat('#b4976c'),fruit=mat('#ae5f34'),cream=mat('#d6bd82');
  const canvas=['#b89360','#aa8b64','#b69f73','#8b836a'].map(c=>mat(c,{side:T.DoubleSide}));
  // Draw a spray of spring leaves and fine forks into a cut-out texture.
  const spray=document.createElement('canvas');spray.width=spray.height=192;
  const ink=spray.getContext('2d');
  let seed=83;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function sprig(x,y,a,r,level){
    const u=x+Math.cos(a)*r,v=y+Math.sin(a)*r;
    ink.strokeStyle=level>1?'#64573a':'#7e7942';
    ink.lineWidth=.94+level*.44;
    ink.beginPath();ink.moveTo(x,y);ink.quadraticCurveTo((x+u)/2+1.93,(y+v)/2-2,u,v);ink.stroke();
    if(level>0){
      for(let k=-1;k<=1;k++)sprig(u,v,a+k*.7+rng()*.42-.21,r*(.53+rng()*.22),level-1);
    }else for(let i=0;i<9;i++){
      ink.fillStyle=['#a39e54','#676c37','#6c793c','#b2aa64','#8c9357'][Math.floor(rng()*5)];
      ink.beginPath();ink.ellipse(u+rng()*17-8,v+rng()*16-8,1.1+rng()*2.3,2+rng()*4.3,rng()*3,0,Math.PI*2);ink.fill();
    }
  }
  for(let i=0;i<9;i++)sprig(96,106,i*.71,27+rng()*6,3);
  const leavesMap=new T.CanvasTexture(spray);leavesMap.colorSpace=T.SRGBColorSpace;
  const leafCard=new T.PlaneGeometry(2.4,2.4);
  const shoots=mat('#fbefd2',{map:leavesMap,side:T.DoubleSide,alphaTest:.29});
  const foliage=['#8a8959','#687146','#a09b63'].map(c=>mat(c));
  const radial=(x,z,r,i,n)=>[x+r*Math.cos(i*2*Math.PI/n),z+r*Math.sin(i*2*Math.PI/n)];
  function umbrella(x,y,z,r,i){
    const h=y+2.18;
    part(bark,rod,x,y+1.31,z,.045,2.62,.045);
    part(canvas[i%4],parasol,x,h,z,r,1,r);
    part(wood,rod,x,h+.47,z,.055,.16,.055);
    for(let j=0;j<16;j++){
      const [a,b]=radial(x,z,r,j,16);
      branch(pale,[x,h+.43,z],[a,h,b],.019);
      branch(bark,[x,h-.19,z],[(a+x)/2,h+.23,(b+z)/2],.012);
    }
  }
  // The deck is parabolic. Four legs of each table rest at their own deck height.
  const stalls=[[-23,1],[-18,1],[-13,-1],[-9,-1],[-5,-1],[5,1],[11,1],[15,1],[20,-1],[24,-1]];
  for(const [i,[dx,side]] of stalls.entries()){
    const x=center+dx,z=side*2.93,y=deck(x)+.86;
    for(const a of [-1,1])for(const b of [-1,1]){
      const base=deck(x+a*.94);
      part(wood,rod,x+a*.94,(base+y)/2,z+b*.31,.047,y-base,.047);
    }
    part(wood,box,x,y,z,2.12,.097,.81);
    part(canvas[(i+2)%4],box,x,y+.057,z,1.71,.03,.78);
    if(i%3!==1) umbrella(x,deck(x),z+side*.25,1.43,i);
    if(i%3===1){
      for(const a of [-1,1]) for(const b of [-1,1])
        part(wood,rod,x+a,(deck(x+a)+y+1.51)/2,z+b*.39,.032,y+1.51-deck(x+a),.032);
      part(canvas[i%4],box,x,y+1.51,z,2.42,.067,1.48);
      for(let k=0;k<9;k++)part(canvas[i%4],box,x+(k-4)*.267,y+1.42,z-side*.73,.255,.18,.046);
    }
    for(let k=0;k<5;k++){
      const px=x+(k-2)*.31;
      if(i%3===2)part(canvas[k%4],box,px,y+.16,z,.27,.17,.54);
      else for(let j=0;j<3;j++)part(i%3?cream:fruit,ball,px,y+.16,z+(j-1)*.18,.11,.089,.085);
    }
    solids.push({x,z,w:2.14,d:.86,h:y+1.6});
    vendors.push({x:x+1.54,z:z-side*.10,side:1,call:i%3+1});
  }
  // Alternating ties and crossing timbers, with no posts in the channel.
  for(let j=-7;j<=7;j++){
    const x=center+width*j/8;
    const y=deck(x)-.67;
    part(wood,rod,x,y,0,.15,8.01,.15,Math.PI/2,Math.PI/2);
    for(const s of [-1,1]){
      const z=s*3.62;
      branch(pale,[x-1.85,deck(x-1.85)-.88,z],[x+1.85,deck(x+1.85)-.24,z],.131);
      branch(bark,[x-1.85,deck(x-1.85)-.24,z],[x+1.85,deck(x+1.85)-.88,z],.133);
      for(let k=-1;k<=1;k++) part(rope,rod,x,y+k*.076,z,.178,.038,.178);
    }
  }
  for(const side of [-1,1]){
    solids.push({x:center,z:3.5*side,w:width*2,d:.19,h:9});
    for(const end of [-1,1]){
      const x=center+end*(width+1.8),z=4*side;
      part(bark,rod,x,3.1,z,.087,6,.087);
      part(pale,rod,x,5.7,z,.14,.27,.14);
      part(wood,box,x,5.91,z,1.38,.08,.12);
      for(let i=0;i<3;i++)part(wood,box,x,5.3+i*.16,z,.66,.10,.11);
      solids.push({x,z,w:.21,d:.21,h:6});
    }
  }
  // Two-wheeled freight carts at the mill, wharf, gate and wine shop.
  for(const [side,z,offset] of [[-1,411,14],[1,223,10],[1,205,9],[-1,12,8],[1,-271,21],[1,-370,34],[1,-467,38]]){
    const x=bank(side,z,offset);
    if(solids.some(s=>Math.abs(s.x-x)<s.w/2+1.1&&Math.abs(s.z-z)<s.d/2+2.1)) continue;
    for(const a of [-1,1]){
      const xx=x+a*.81;
      part(bark,hoop,xx,.78,z,.64,.64,.64,Math.PI/2);
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        branch(wood,[xx,.78,z],[xx,.78+.64*Math.sin(a),z+.64*Math.cos(a)],.029);
      }
      part(wood,rod,xx,.78,z,.12,.32,.12,0,Math.PI/2);
      part(wood,box,x+a*.49,.83,z+1.04,.088,.11,4.6);
      part(bark,box,x+a*.69,1.14,z,.084,.42,2.3);
      for(let k=0;k<3;k++)part(canvas[(k+1)%4],ball,x+a*.31,1.19,z+(k-1)*.73,.36,.29,.44,k*.19);
    }
    part(wood,box,x,.92,z,1.48,.13,2.33);
    solids.push({x,z:z+1,w:1.85,d:4.64,h:1.64});
  }
  // Pollarded trees with individually forked twigs at the outskirts and city wall.
  for(let i=0;i<1550&&trees.length<397;i++){
    const s=i%2?1:-1;
    const z=i<98?354+(i*71%178):i<172?-335+((i*13)%91):-523+(i*137%1047);
    const offset=i<98?14+(i*31%44):i<172?9+(i*41%59):i%5===0?2.4:11+(i*23%119);
    const x=bank(s,z,offset+1.4*Math.sin(i*5));
    if(Math.abs(z)<8||Math.abs(z+286)<6||Math.abs(z+380)<7&&s>0&&offset<40||
      trees.some(t=>(t.x-x)**2+(t.z-z)**2<10))continue;
    if(solids.some(b=>Math.abs(x-b.x)<b.w/2+1.1&&Math.abs(z-b.z)<b.d/2+1.3))continue;
    const size=.66+(i*17%13)*.073,dx=Math.sin(i)*.71;
    const fork=[x+dx,2.34*size,z+.27];
    trees.push({x,z,size});solids.push({x,z,w:.47,d:.47,h:3.21});
    branch(bark,[x,.12,z],fork,.24*size);
    for(let k=0;k<6;k++){
      const [a,b]=radial(x,z,(1.31+.32*(k%3))*size,k+i*.72,6);
      const tip=[a,(3.65+.67*(k%3))*size,b];
      branch(bark,fork,tip,.093*size);
      for(let j=0;j<4;j++){
        const [c,d]=radial(a,b,(.53+.51*Math.sin(i*31+j*9+k))*size,j+i*.59,4);
        branch(bark,tip,[c,tip[1]+.88*size,d],.029*size);
        if(j%2===0){
          const y=tip[1]+.86*size;
          const span=size*(.59+.33*Math.cos(i*7+k*11+j));
          const angle=i*.87+k*.67+j*.5;
          part(shoots,leafCard,c,y,d,span*1.46,span*1.16,1,angle,.26*Math.sin(k+i));
          part(shoots,leafCard,c,y-.05,d,span*1.19,span,1,angle+1.57,.41*Math.sin(i-j));
          branch(bark,[c,y,d],[c+.38*size,y+.54*size,d+.28],.015);
          branch(bark,[c,y,d],[c-.28*size,y+.26*size,d-.42],.014);
        }
      }
    }
  }
  for(const side of [-1,1]) for(let i=0;i<420;i++){
    const z=-540+i*2.57,x=bank(side,z,.17+.46*Math.sin(i*2.21));
    if(Math.abs(z)<6||side>0&&z<296&&z>112)continue;
    const h=.23+.24*Math.sin(i*1.31);
    for(let k=0;k<5;k++)part(foliage[k%3],ball,x+k*.086,.16+h*.33,z+k*.18,.045,.14+h,.072,i+.17*k,(k-2)*.32);
  }
}
