// Physical panel in the changing room. Main and lighting contacts have separate travel.
function installSupply({T,scene,box,cyl,placards,paint,flush,setParent,ceiling,flat,fill,sun,panels,electronics,tint}){
  const enclosure=new T.Group(),handle=new T.Group(),key=new T.Group()
  enclosure.position.set(panelStop.x,1.52,8.248)
  enclosure.name='DB-01'
  scene.add(enclosure)
  const graphite=0x102134,steel=0x35556e,ceramic=0xe7f3fb,red=0xc73527
  setParent(enclosure)
  box(0,0,0,.702,1.314,.135,graphite)
  box(0,0,.062,.678,1.287,.047,steel)
  box(0,0,.087,.612,1.189,.043,ceramic)
  box(0,.399,.117,.61,.255,.016,graphite)
  const legends=[]
  const label=(...args)=>legends.push(args)
  label(0,.426,.128,.49,.123,'实验室配电','#102134','#eefaff',.69)
  label(0,.315,.128,.505,.068,'DB–01    ·    总配电','#102134','#a0c5d8',.73)
  for(const s of [-1,1])for(const y of [-.554,.56])cyl(s*.273,y,.115,.015,.016,steel,paint,'z')
  for(let i=0;i<5;i++)box(0,-.52+.022*i,.116,.377,.01,.017,steel)
  for(const s of [-1,1])box(s*.148,-.035,.122,.253,.367,.036,graphite)
  label(-.148,-.315,.116,.229,.096,'总电闸','#193a52','#ffffff',.64)
  label(.148,-.315,.116,.229,.096,'照明','#193a52','#ffffff',.64)
  label(-.148,.109,.142,.098,.069,'I','#102134','#ffffff',.8)
  label(-.148,-.173,.142,.098,.063,'O','#102134','#ffffff',.78)
  flush()
  placards(legends,80)
  enclosure.add(handle,key)
  handle.position.set(-.148,-.03,.149);key.position.set(.148,-.03,.148)
  setParent(handle)
  box(0,0,.049,.119,.053,.134,steel)
  box(0,0,.118,.209,.075,.051,red)
  for(let i=-2;i<=2;i++)box(i*.034,0,.147,.009,.055,.012,0xf7804c)
  flush()
  setParent(key)
  box(0,0,.02,.203,.296,.055,0xf6fcff)
  box(0,.076,.051,.019,.046,.005,steel)
  cyl(0,-.079,.049,.019,.008,steel,paint,'z')
  flush()
  setParent(scene)
  const indicators=[-.148,.148].map(x=>{
    const m=new T.Mesh(new T.BoxGeometry(.179,.036,.014),new T.MeshBasicMaterial())
    m.position.set(x,.211,.117);enclosure.add(m)
    return m
  })
  const warm=new T.PointLight(0xffc77c,0,3.65,1.7)
  warm.position.set(1.48,2.27,9.32);scene.add(warm)
  const diffuse=diffuseFinish(T,fill,sun,warm)
  const ambient=new T.Color(),sky=new T.Color(0xcbebff)
  let master=+state.power.main,lit=+(master&&state.power.lights)
  let first=true,prev=0,rocker=+state.power.lights
  const approach=(v,target,delta)=>v<target?Math.min(v+delta,target):Math.max(v-delta,target)
  function update(now,force=false){
    const on=+state.power.main,light=+(on&&state.power.lights)
    if(!force&&!first&&master===on&&lit===light&&rocker===+state.power.lights){prev=0;return false}
    const dt=prev?Math.max(.001,Math.min(.1,(now-prev)/1000)):1/60
    prev=now
    master=approach(master,on,motionReduced.matches?1:dt*4.7)
    lit=approach(lit,light,motionReduced.matches?1:dt*3.25)
    const f=lit*lit*(3-2*lit),s=master*master*(3-2*master)
    handle.rotation.x=.75-s*1.5
    rocker=approach(rocker,+state.power.lights,motionReduced.matches?1:dt*7.4)
    key.rotation.x=.232-.464*rocker
    indicators[0].material.color.setHex(on?0x53f4c4:0xff9a36)
    indicators[1].material.color.setHex(light?0xf7fcff:0x344759)
    fill.intensity=.178+s*.158+f*.764
    fill.color.setHex(0x8fc5ff).lerp(ambient.setHex(0xeaf7ff),f)
    fill.groundColor.setHex(0x435d87).lerp(ambient.setHex(0xa7acbd),f)
    sun.intensity=.087+s*.115+f*.738
    sun.color.setHex(0x91bbf4).lerp(ambient.setHex(0xfff6e6),f)
    warm.intensity=(1-f)*(1.34-.34*s)
    diffuse.update()
    ceiling.color.setRGB(.052+.948*f,.088+.912*f,.127+.873*f)
    flat.color.setRGB(.092+.36*s+.548*f,.148+.37*s+.482*f,.22+.39*s+.39*f)
    tint.setRGB(.062+.11*s+.828*f,.098+.13*s+.772*f,.187+.16*s+.653*f)
    scene.background.setHex(0x102845).lerp(sky,f)
    scene.fog.color.copy(scene.background)
    for(const mat of panels)mat.color.setRGB(.29+.09*s+.62*f,.38+.12*s+.50*f,.48+.13*s+.39*f)
    for(const mat of electronics)mat.color.setRGB(.006+.994*s,.009+.991*s,.014+.986*s)
    first=false
    return true
  }
  update(performance.now())
  function hit(ray){
    const pick=ray.intersectObject(enclosure,true)[0]
    if(!pick)return
    const p=enclosure.worldToLocal(pick.point.clone())
    const control=Math.abs(p.y+.035)<.191&&Math.abs(p.x)<.279
    return {distance:pick.distance,switch:control?(p.x<0?'main':'lights'):null}
  }
  return {update,hit,diffuse:diffuse.material}
}

// A matte finish for overloaded devices. The animated chamber and character
// keep their own materials. All cabinet and wall meshes have rigid transforms.
function diffuseFinish(T,fill,sun,warm){
  const uniforms=T.UniformsUtils.clone(T.UniformsLib.fog)
  for(const key of ['sky','ground','direct','local'])uniforms[key]={value:new T.Color()}
  uniforms.lightDir={value:sun.position.clone().normalize()}
  uniforms.bulb={value:warm.position}
  const material=new T.ShaderMaterial({
    uniforms,fog:true,vertexColors:true,
    vertexShader:`
      uniform vec3 sky, ground, direct, local, lightDir, bulb;
      varying vec3 shade;
      #include <fog_pars_vertex>
      void main(){
        vec3 n=normalize(mat3(modelMatrix)*normal);
        vec3 delta=bulb-(modelMatrix*vec4(position,1.)).xyz;
        float d=max(.001,length(delta));
        float glow=max(0.,1.-d/3.65);
        vec3 light=mix(ground,sky,n.y*.5+.5)+direct*max(0.,dot(n,lightDir));
        light+=local*max(0.,dot(n,delta)/d)*glow*glow;
        shade=color*light;
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      varying vec3 shade;
      #include <fog_pars_fragment>
      void main(){
        gl_FragColor=vec4(shade,1.);
        #include <encodings_fragment>
        #include <fog_fragment>
      }`
  })
  function update(){
    uniforms.sky.value.copy(fill.color).multiplyScalar(fill.intensity)
    uniforms.ground.value.copy(fill.groundColor).multiplyScalar(fill.intensity)
    uniforms.direct.value.copy(sun.color).multiplyScalar(sun.intensity)
    uniforms.local.value.copy(warm.color).multiplyScalar(warm.intensity)
  }
  return {material,update}
}
