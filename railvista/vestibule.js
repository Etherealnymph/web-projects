/* A recessed passage behind each sliding door. Rays are traced inside a
   local 3-D box, so the tread, side rails and inner window show parallax
   from eye level. Draw only for doors which are really open on this side. */
window.Boarding = (() => {
  const { shared, T, object, textBoard, pi } = Forge
  const panel = shared('door.inset', () => new T.PlaneGeometry(1.012, 2.252))
  const light = shared(
    'door.vestibule',
    () =>
      new T.ShaderMaterial({
        vertexShader: `
      varying vec3 toEntry;
      varying vec3 entry;
      void main(){
        entry=position;
        vec4 at=modelMatrix*vec4(position,1.);
        toEntry=(at.xyz-cameraPosition)*mat3(modelMatrix);
        gl_Position=projectionMatrix*viewMatrix*at;
      }`,
        fragmentShader: `
      varying vec3 toEntry;
      varying vec3 entry;
      float box2(vec2 p, vec2 halfSize) {
        vec2 v=abs(p)-halfSize;
        float d=max(v.x,v.y);
        float k=max(.001,fwidth(d)*.6);
        return 1.-smoothstep(-k,k,d);
      }
      void main(){
        vec3 d=normalize(toEntry);
        vec3 walls=vec3(.598,1.129,1.81);
        vec3 hit=(walls-entry*sign(d))/max(abs(d),vec3(.00001));
        float k=min(hit.x,min(hit.y,hit.z));
        vec3 at=entry+d*k;
        vec3 cream=vec3(.91,.78,.55),iron=vec3(.085,.102,.11);
        vec3 c;
        if(k==hit.z){
          c=mix(iron,cream*.75,box2(at.xy,vec2(.469,1.083)));
          c=mix(c,vec3(.041,.091,.106),box2(at.xy-vec2(0.,.32),vec2(.363,.512)));
          c+=vec3(.126,.183,.201)*max(0.,1.-abs(at.y-.6))*box2(at.xy-vec2(0.,.32),vec2(.32,.47));
          c=mix(c,iron,box2(at.xy-vec2(.32,-.31),vec2(.096,.023)));
          c=mix(c,vec3(.38,.33,.263),box2(at.xy+vec2(0.,.971),vec2(.451,.084)));
        }else if(k==hit.y){
          if(at.y<0.){
            float tread=.7+.035*cos(at.z*152.);
            c=vec3(.202,.169,.13)*tread;
            c=mix(c,vec3(.85,.413,.054),1.-step(.119,-at.z));
            c=mix(c,vec3(.014),1.-step(.054,-at.z));
          }else{
            c=mix(cream,vec3(1.62,1.4,1.18),box2(at.xz+vec2(0.,.84),vec2(.126,.776)));
          }
        }else{
          float joint=step(.006,abs(at.z+.941));
          c=mix(vec3(.135,.211,.237),cream*.81,smoothstep(-.457,-.426,at.y));
          c*=.6+.4*joint;
          c*=.55+.45*smoothstep(-1.06,.971,at.y);
          c=mix(c,iron,box2(at.zy+vec2(.42,.13),vec2(.175,.97)));
          c=mix(c,vec3(.2,.324,.351),box2(at.zy+vec2(.42,.13),vec2(.133,.936)));
        }
        vec3 bar=entry+d*((-.226-entry.z)/min(d.z,-.001));
        float r=abs(abs(bar.x)-.465);
        float handle=box2(vec2(r,bar.y+.066),vec2(.019,.699));
        if(at.z<-.226)c=mix(c,vec3(1.09,.65,.092)*(.79+.54*cos(r*138.)),handle);
        c*=.639+.31*exp(at.z*.694);
        c*=.54+.46*smoothstep(.0,.106,min(1.126-abs(entry.y),.506-abs(entry.x)));
        if(abs(entry.x)>.486)c=iron;
        if(entry.y>1.011 && abs(entry.x)<.43)c=vec3(1.19,.95,.65);
        if(entry.y< -1.047)c=mix(iron,vec3(.894,.603,.149),step(-1.1,entry.y));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
      }),
  )
  function fit(car, t) {
    const side = car.flip ? 1 : -1
    const tip = car.doors.length === 1
    const half = tip ? (t.shape === 'one' ? 1.592 : 1.559) + 0.029 : 1.573
    for (const leaf of car.doors) {
      const z = leaf.userData.along
      const recess = object(car.root, panel, light, side * half, tip ? 2.399 : 2.468, z, false)
      recess.rotation.y = side * pi * 0.5
      recess.visible = false
      leaf.passage = recess
      const badge = textBoard(car.root, car.number, 0.361, 0.248, {
        bg: '#112f40',
        ink: '#ffe59a',
        stroke: '#d3d9cd',
        size: 0.727,
      })
      badge.position.set(side * (half + 0.05), tip ? 3.724 : 3.786, z + Math.sign(z) * 0.825)
      badge.rotation.y = side * pi * 0.5
      badge.name = 'coachNumber'
      car.labels.push(badge)
    }
  }
  return { fit }
})()
