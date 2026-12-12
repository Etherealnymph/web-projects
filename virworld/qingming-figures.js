import * as T from './vendor/three.module.js';

// Profiles measured from the ground in metres, with a separate depth at each ring.
function profile(rings,sides,folds=0){
  const vertices=[],uv=[],indices=[];
  for(let i=0;i<rings.length;i++){
    const [y,w,d,forward=0]=rings[i];
    for(let j=0;j<=sides;j++){
      const a=(j/sides-.5)*Math.PI*2;
      const wave=1+folds*(Math.sin(a*9+y*.8)+.4*Math.sin(5*a))*(1-y*.56);
      vertices.push(Math.sin(a)*w*wave,y,forward-Math.cos(a)*d*wave);
      uv.push(j/sides,(y-rings[0][0])/(rings.at(-1)[0]-rings[0][0]));
      if(i&&j){
        const k=i*(sides+1)+j;
        indices.push(k-sides-2,k-1,k,k-sides-2,k,k-sides-1);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
export function garments(){
  const robe=profile([[.157,.243,.166],[.18,.25,.169],[.48,.218,.147],[.79,.19,.129],
    [.971,.15,.109],[1,.155,.112],[1.04,.173,.121],[1.24,.185,.123],[1.32,.21,.097],
    [1.384,.12,.072],[1.40,.061,.053]],30,.055);
  const face=profile([[-.135,.021,.022,-.042],[-.118,.047,.056,-.027],[-.076,.076,.083,-.01],
    [-.02,.087,.093],[.023,.086,.096],[.066,.088,.091],[.099,.074,.073],[.127,.039,.04],[.132,.001,.001]],18);
  const paper=document.createElement('canvas');
  paper.width=512;paper.height=256;
  const c=paper.getContext('2d');
  c.fillStyle='#fff7ed';c.fillRect(0,0,512,256);
  function stroke(color,thickness,x,y,m,n,u,v){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,u,v);
    c.strokeStyle=color;c.lineWidth=thickness;c.stroke();
  }
  for(const a of [-1,1]){
    const x=256+a*30;
    const blush=c.createRadialGradient(x,155,1,x,155,32);
    blush.addColorStop(0,'#da6c474a');blush.addColorStop(1,'#da6c4700');
    c.fillStyle=blush;c.fillRect(x-32,123,64,64);
    stroke('#583f30',5,x-14*a,111,x+3*a,102,x+18*a,107);
    stroke('#37251a',3.6,x-12*a,124,x+4*a,119,x+14*a,122);
    stroke('#855b43',1.35,x-9*a,125,x,129,x+10*a,124);
    c.fillStyle='#342b21';c.beginPath();c.arc(x,124,3.2,0,Math.PI*2);c.fill();
    stroke('#a5765d',2.1,257+a*4,129,256+a*5,141,256+a*9,149);
  }
  stroke('#8a5244',3,240,172,256,176,272,172);
  stroke('#bf7865',2.6,246,178,256,180,266,177);
  c.fillStyle='#2e251f';c.beginPath();c.moveTo(0,0);c.lineTo(512,0);c.lineTo(512,256);
  c.lineTo(378,256);c.lineTo(342,95);c.quadraticCurveTo(256,45,170,95);c.lineTo(134,256);c.lineTo(0,256);c.fill();
  const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;
  const features=new T.MeshLambertMaterial({map,side:T.DoubleSide});
  return {robe,face,features};
}

// Bake stationary fittings into one draw per hull. Keep the rig, wake and crew mobile.
export function joinFittings(group,material) {
  const pos=[],normal=[],rgb=[],indices=[],p=new T.Vector3(),n=new T.Matrix3();
  for(const mesh of [...group.children]){
    if(!mesh.isMesh||mesh.material.transparent)continue;
    mesh.updateMatrix();n.getNormalMatrix(mesh.matrix);
    const geometry=mesh.geometry, start=pos.length/3;
    const {position,normal:normals}=geometry.attributes;
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrix).toArray(pos,pos.length);
      p.fromBufferAttribute(normals,i).applyNormalMatrix(n).toArray(normal,normal.length);
      mesh.material.color.toArray(rgb,rgb.length);
    }
    for(let i=0;i<geometry.index.count;i++)indices.push(start+geometry.index.getX(i));
    group.remove(mesh);
  }
  const shape=new T.BufferGeometry();
  for(const [name,data] of [['position',pos],['normal',normal],['color',rgb]])shape.setAttribute(name,new T.Float32BufferAttribute(data,3));
  shape.setIndex(indices);
  group.add(new T.Mesh(shape,material));
}
