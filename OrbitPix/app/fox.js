import * as T from 'three'

// A small vinyl fox, constructed from rounded lofts, swept curves and ellipsoids.
export function makeFox(variant=0) {
  const group = new T.Group()
  const head = new T.Group()
  group.add(head)
  head.position.set(0,1.69,.025)
  head.rotation.z=-.055
  const orange='#ff862e', white='#fff2d9', dark='#392637', blue='#397cea'
  const scarf=[blue,'#23ac9b','#ee526b','#9172e4','#f0b02d','#3064a5'][variant%6]
  const occluders=[]
  function part(geo,color,parent=group,gloss=0) {
    const material=new T.ShaderMaterial({
      uniforms:{shine:{value:gloss},tint:{value:new T.Color(color)}},
      vertexShader:`attribute float shade;
        varying vec3 N; varying float ao; varying vec3 v;
        void main(){ao=shade; N=normalMatrix*normal; vec4 p=modelViewMatrix*vec4(position,1.);
          v=-p.xyz;gl_Position=projectionMatrix*p;}`,
      fragmentShader:`varying vec3 N; varying float ao; varying vec3 v;
        uniform vec3 tint; uniform float shine;
        void main(){
          vec3 n=normalize(N); vec3 eye=normalize(v);
          vec3 light=normalize(vec3(-.55,.85,.65));
          float l=dot(n,light);
          float soft=smoothstep(-.52,1.,l);
          float rim=pow(1.-max(0.,dot(n,eye)),3.);
          float spec=pow(max(0.,dot(n,normalize(light+eye))),18.);
          vec3 k=mix(vec3(.54,.39,.44),vec3(1.24,1.21,1.19),soft);
          vec3 c=tint*k*ao;
          c+=vec3(.98,.65,.37)*.044*pow(max(0.,-n.y),3.)*ao;
          c+=vec3(1.,.81,.52)*pow(max(0.,dot(n,normalize(vec3(.96,.68,-.35)))),4.)*.58*ao;
          c+=vec3(.96,.93,1.)*rim*.115*ao+spec*mix(.092,.38,shine)*ao;
          c+=pow(max(0.,dot(n,normalize(vec3(-.25,.55,-.7)))),3.)*vec3(.55,.42,.27)*ao;
          c+=.009*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`,side:T.DoubleSide})
    const m=new T.Mesh(geo,material)
    parent.add(m)
    return m
  }
  function egg(color,x,y,z,w,h,d,parent=group,shadow=.5,gloss=0,form=null){
    const geo=new T.SphereGeometry(1,56,40)
    if(form) {
      let p=geo.attributes.position
      for(let i=0;i<p.count;i++) p.setXYZ(i,...form(p.getX(i),p.getY(i),p.getZ(i)))
      geo.computeVertexNormals()
    }
    const a=part(geo,color,parent,gloss)
    a.position.set(x,y,z); a.scale.set(w,h,d)
    if(shadow) occluders.push({m:a,r:shadow})
    return a
  }
  // rings are [height, centerX, centerZ, radiusX, radiusZ]
  function loft(color,rings,parent=group){
    const g=new T.BufferGeometry(),p=[],idx=[]
    const curves=[1,2,3,4].map(n=>new T.CatmullRomCurve3(rings.map(a=>new T.Vector3(a[0],a[n],0))))
    const seg=48,m=56
    for(let j=0;j<=seg;j++){
      let [x,z,w,d]=curves.map(c=>c.getPoint(j/seg))
      for(let i=0;i<m;i++) {
        const t=2*Math.PI*i/m
        p.push(x.y+w.y*Math.cos(t),x.x,z.y+d.y*Math.sin(t))
        if(j){const a=j*m+i,b=j*m+(i+1)%m;idx.push(a-m,a,b,b,b-m,a-m)}
      }
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setIndex(idx);g.computeVertexNormals()
    return part(g,color,parent)
  }
  function stroke(color,pts,r,parent=group){
    const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
    part(new T.TubeGeometry(path,36,r,12,false),color,parent)
    for(const p of [pts[0],pts[pts.length-1]])egg(color,...p,r,r,r,parent,0)
  }
  // Curled tail behind the right shoulder
  const tail=new T.Group()
  group.add(tail)
  tail.position.set(.15,0,-.4)
  tail.rotation.y=-.16
  loft('#f87824',[[.01,.41,0,0,0],[.07,.46,0,.35,.19],[.21,.57,0,.47,.32],[.47,.76,-.01,.46,.38],[.72,.95,-.04,.365,.34],[.91,1.07,-.07,.31,.29]],tail)
  loft(white,[[.77,1,-.062,.01,.02],[.83,1.01,-.065,.31,.29],[.91,1.055,-.07,.33,.3],[1.09,1.13,-.075,.277,.26],[1.29,1.24,-.08,.16,.152],[1.48,1.265,-.09,.047,.04],[1.51,1.255,-.09,0,0]],tail)
  egg(orange,0,.56,-.04,.565,.625,.51,group,.72,0,(x,y,z)=>[x*(1-.13*y),y,z*(1-.13*y)])
  egg(white,0,.54,.325,.395,.474,.196,group,.28)
  for(let s of [-1,1]){
    egg('#fb8229',.43*s,.308,-.045,.276,.297,.346,group,.54)
    egg(orange,.4*s,.178,.29,.265,.187,.3,group,.52).rotation.y=.34*s
    egg(white,.44*s,.16,.448,.226,.168,.209,group,.44)
    let arm=egg(orange,.291*s,.51,.383,.155,.327,.172,group,.5)
    arm.rotation.z=s*-.19
    egg(white,.23*s,.233,.51,.169,.178,.174,group,.65)
  }
  // Fluffy head, broad at the cheekbones
  egg(orange,0,0,0,.937,.79,.75,head,.8,0,(x,y,z)=>[x*(1-.145*y),y,z])
  for(let s of [-1,1]){
    let ear=new T.Group()
    ear.position.set(.596*s,.494,-.023)
    ear.rotation.z=-s*.31
    ear.rotation.y=s*.24
    head.add(ear)
    loft('#ff832b',[[-.35,0,0,.12,.08],[-.1,0,0,.354,.203],[.15,0,0,.327,.20],[.388,0,0,.215,.158],[.579,0,0,.118,.105],[.642,0,0,.054,.055],[.655,0,0,0,0]],ear)
    loft('#db5421',[[-.11,0,.138,.15,0],[.08,0,.146,.26,.089],[.28,0,.151,.182,.067],[.445,0,.12,.10,.065],[.525,0,.106,0,0]],ear)
    loft('#ffbb91',[[-.075,0,.197,.07,0],[.03,0,.205,.199,.054],[.155,0,.2,.194,.064],[.327,0,.174,.119,.056],[.462,0,.147,.035,.03],[.486,0,.138,0,0]],ear)
    let cheek=egg(white,.391*s,-.325,.431,.496,.288,.268,head,.28,0,(x,y,z)=>[x,y*(1-.18*x*s),z])
    cheek.rotation.z=s*.23;cheek.rotation.y=.44*s
    egg('#ff956a',.617*s,-.21,.648,.115,.052,.025,head,0).rotation.y=.53*s
    egg('#221624',.37*s,-.008,.696,.114,.131,.076,head,.42,.95).rotation.y=.36*s
    egg('#ffffff',.37*s-.016,.032,.774+.006*s,.032,.034,.018,head,0)
    egg('#ffffff',.37*s+.039,-.044,.768-.009*s,.013,.014,.008,head,0)
    egg('#ffc891',.333*s,.208,.659,.071,.029,.025,head,0).rotation.z=-s*.15
  }
  egg(white,0,-.348,.604,.415,.277,.18,head,.18)
  egg(white,0,-.225,.7,.255,.142,.122,head,.19)
  egg('#372531',0,-.177,.811,.092,.064,.055,head,.42,.48,(x,y,z)=>[x*(1+.28*y),y,z])
  egg('#fff3df',-.023,-.153,.863,.019,.009,.005,head,0)
  stroke('#633731',[[0,-.222,.817],[0,-.277,.81]],.011,head)
  for(let s of [-1,1])stroke('#633731',[[0,-.266,.811],[s*.045,-.298,.8],[s*.101,-.299,.795],[s*.153,-.26,.797]],.013,head)
  // Small tuft
  loft(orange,[[.635,-.055,.09,.101,.054],[.747,-.063,.108,.181,.12],[.813,-.083,.113,.144,.084],[.878,-.142,.112,.071,.053],[.919,-.22,.108,0,0]],head)
  loft(orange,[[.65,.122,.11,.092,.064],[.743,.12,.126,.131,.101],[.811,.11,.118,.098,.074],[.872,.061,.108,0,0]],head)
  // Scarf and brass clasp
  egg(scarf,0,.978,.018,.594,.177,.529,group,.6)
  const wrap=egg(scarf,0,.929,.011,.565,.14,.548,group,.42)
  wrap.rotation.z=.105
  const flap=new T.Group()
  group.add(flap)
  flap.position.set(.35,.94,.357);flap.rotation.z=.59
  loft(scarf,[[-.46,.012,.114,0,0],[-.433,.006,.115,.098,.044],[-.34,0,.11,.114,.052],[-.15,0,.096,.113,.072],[0,0,0,.087,.073]],flap)
  egg('#ffb52a',.324,.91,.495,.109,.11,.059,group,.34,.42).rotation.y=.41
  egg('#ffe394',.339,.922,.538,.062,.063,.023,group,0,.12).rotation.y=.41
  const tag=new T.Shape()
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?.034:.072
    tag[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))
  }
  const star=part(new T.ExtrudeGeometry(tag,{depth:.008,bevelThickness:.003,bevelSize:.003,bevelSegments:2}),'#fffad2')
  star.position.set(.351,.92,.554)
  star.rotation.y=.41

  group.updateMatrixWorld(true)
  // Bake broad contact shading between adjacent toy parts.
  const inv=occluders.map(o=>({m:o.m,r:o.r,mat:o.m.matrixWorld.clone().invert(),
    size:Math.min(o.m.scale.x,o.m.scale.y,o.m.scale.z)}))
  const point=new T.Vector3(),q=new T.Vector3()
  group.traverse(m=>{
    if(!m.isMesh)return
    let pos=m.geometry.attributes.position, a=new Float32Array(pos.count)
    for(let i=0;i<pos.count;i++){
      point.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld)
      let weight=.44*Math.exp(-12*Math.max(0,point.y))
      for(const o of inv){
        if(o.m===m)continue
        q.copy(point).applyMatrix4(o.mat)
        let d=(q.length()-1)*o.size
        if(d>.44||d<-.15)continue
        weight+=o.r*.72*Math.exp(-Math.abs(d)*13)*Math.min(1,o.size*6)
      }
      a[i]=Math.max(.35,Math.exp(-weight))
    }
    m.geometry.setAttribute('shade',new T.BufferAttribute(a,1))
  })
  group.scale.z=[1,.89,1.16,1.05,.95,1.1][variant%6]
  group.position.x=-.166
  return group
}
