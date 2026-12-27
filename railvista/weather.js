/* A single moving sky and water surface. Atmospheric colour is shared by fog,
   cloud layers, reflections, lamps and the directional/hemisphere lights. */
window.WeatherWorld = (scene, trip, quality) => {
  const { T, pi, loc, vec, group, add, Build, object, color, dispose } = Forge
  const { rng, clamp, mix, smooth, tau } = Rail
  const root = group(scene),
    random = rng(trip.route.seed + 37519)
  const toColor = (v) => ({ value: new T.Color(v) })
  const uniforms = {
    mirrorMap: { value: null },
    mirrorTransform: { value: new T.Matrix4() },
    hasMirror: { value: 0 },
    zenith: toColor(0x347cbe),
    horizon: toColor(0xf6dbbc),
    solar: toColor(0xffde98),
    deep: toColor(trip.route.water),
    cloud: toColor(0xffede5),
    skyLight: toColor(0xf0cd88),
    sunDir: { value: vec() },
    time: { value: 0 },
    opacity: { value: 0 },
    night: { value: 0 },
    day: { value: 1 },
    fog: { value: 0 },
    soft: { value: 0 },
  }
  const noise = `
 float hash(vec2 p){vec3 r=fract(p.xyx*.1031);r+=dot(r,r.yzx+33.33);return fract((r.x+r.y)*r.z);}
 float noise(vec2 p){
    vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
 }
 float fbm(vec2 p){
    mat2 m=mat2(1.72,1.18,-1.18,1.72);
    float n=noise(p)*.52;p=m*p;
    n+=noise(p)*.26;p=m*p;
    n+=noise(p)*.136;p=m*p;
    return n+noise(p)*.084;
 }`
  const skyMat = new T.ShaderMaterial({
    uniforms,
    side: T.BackSide,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 ray;
    uniform vec3 zenith,horizon,solar,sunDir,cloud,skyLight;
    uniform float time,night,day,fog,opacity,soft;
    ${noise}
    void main(){
      vec3 d=normalize(ray);
      float y=max(0.,d.y),h=smoothstep(-.01,.82,y);
      vec3 col=mix(horizon,zenith,pow(h,.38));
      float r=length(d-sunDir);
      float side=pow(max(0.,dot(sunDir,d)),4.);
      col+=solar*(side*.22+exp(-6.*r)*.84);
      vec2 q=d.xz/(y+.11);
      if(night>.04&&y>.008){
        vec2 q1=vec2(atan(d.x,d.z)*180.,asin(d.y)*150.);
        float seed=hash(floor(q1));
        float grain=length(fract(q1)-.5);
        col+=night*smoothstep(.986,.999,seed)*(1.-smoothstep(.047,.184,grain))*.96;
        float band=exp(-pow(abs(d.x*.73-d.y*.35-d.z*.47+.282)*5.,2.));
        col+=vec3(.063,.095,.168)*band*night*pow(fbm(q*3.+d.xz*.4),1.6);
      }
      vec2 point=q*vec2(1.74,1.38)+vec2(time*.011,-time*.003);
      float shape=fbm(point);
      float over=smoothstep(.485-.25*opacity,.78-.13*opacity,shape);
      float billow=fbm(point*3.1+shape*.7);
      float streak=fbm(point*vec2(2.8,9.5)+shape*.33);
      float cl=smoothstep(.065,.29,y+.04)*smoothstep(.085,.97,over+.25*(billow-.43));
      float aureole=exp(-r*5.3);
      float rimLight=1.-smoothstep(.117,.434,abs(cl-.54));
      float light=.47+.5*billow+.22*shape;
      vec3 plume=mix(cloud,skyLight,side*.89)*light;
      col=mix(col,plume,cl*.95);
      col+=skyLight*.42*smoothstep(.52,.82,streak)*smoothstep(.05,.24,y)*(1.-opacity*.74);
      float spot=1.-smoothstep(.020,.023,r);
      col+=solar*(spot*2.95+exp(-r*21.)*.66)*(1.-cl*.906)*(1.-.84*opacity);
      float rayAngle=atan(d.x-sunDir.x,d.y-sunDir.y);
      float sunbeams=.37+.29*cos(rayAngle*16.+time*.024)+.19*cos(rayAngle*24.-time*.021)+.24*sin(rayAngle*38.);
      col+=solar*(.178*rimLight+.067*sunbeams)*aureole*(1.-.81*opacity);
      col=mix(col,horizon,fog*.46);
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const sky = object(root, new T.SphereGeometry(3360, 32, 18), skyMat, 0, 0, 0, false)
  sky.renderOrder = -1000
  const oceanMat = new T.ShaderMaterial({
    uniforms,
    extensions: { derivatives: true },
    vertexShader: `varying vec3 ref;
     void main(){ref=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
        varying vec3 ref;uniform vec3 horizon,solar,sunDir,deep;
    uniform sampler2D mirrorMap;
    uniform mat4 mirrorTransform;
    uniform float hasMirror;
    uniform float time,fog,opacity,night,day,soft;
    ${noise}
    void main(){
      vec3 sight=cameraPosition-ref;
      float dist=length(sight);
      vec3 v=sight/max(dist,.1);
      vec2 p=ref.xz;
      float near=1.-smoothstep(50.,650.,dist);
      float pixel=1.-smoothstep(.13,1.65,length(fwidth(p)));
      float t=time*(1.-soft*.84);
      vec2 u=p*.081;
      float a=noise(u+vec2(t*.12,t*.045))*.35+noise(u*2.18-vec2(t*.17,t*.079))*.43;
      float b=sin(p.y*1.68+p.x*.374+3.64*a+t*.94)*.4;
      b+=.322*noise(p*vec2(1.77,3.21)+vec2(t*.071,-t*.166))-.161;
      b+=.53*cos(p.x*2.66-p.y*5.642+8.26*a+t*1.7);
      b*=pixel;
      vec3 n=normalize(vec3((a-.42)*.16,1.,b*.046+(a-.32)*.14));
      vec3 refl=reflect(-v,n);
      float shine=pow(clamp(dot(refl,sunDir),0.,1.),187.);
      float fres=pow(1.-clamp(dot(v,n),0.,1.),3.);
      float woods=noise(vec2(p.x*.012+p.y*.006+b*.095,p.y*.019));
      vec3 water=deep*(.16+.77*day)*(.7+a*.5+b*.052);
      water*=.76+.51*woods;
      vec3 col=mix(water,horizon*(.66+.13*woods+b*.07),.067+.429*fres);
            if(hasMirror>.5){
        vec4 at=mirrorTransform*vec4(ref,1.);
        vec2 uv=at.xy/at.w*.5+.5;
        uv+=vec2((a-.38)*.018,b*.007+b*.00177*pixel);
        vec3 mir=texture2D(mirrorMap,clamp(uv,.002,.998)).rgb;
        float fade=smoothstep(0.,.04,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
        col=mix(col,mir*vec3(.78,.91,.94),(.284+.416*fres)*fade);
      }
      col+=solar*shine*(1.-opacity*.84)*2.37;
      col+=vec3(.24,.32,.27)*smoothstep(.82,.96,b)*near*.54;
      float mist=1.-exp(-dist*dist*(.00000197+fog*.000037));
      col=mix(col,horizon,mist);
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const water = object(root, new T.PlaneGeometry(5700, 5700), oceanMat, 0, -15.8, 0, false)
  water.rotation.x = -pi * 0.5
  const sun = add(root, new T.DirectionalLight(0xffefcd, 1.84))
  const ambient = add(root, new T.HemisphereLight(0xfffcf4, 0xbdb3a0, 1.18))
  root.add(sun.target)
  sun.castShadow = quality !== 'low'
  const shadowRange = quality === 'high' ? 74 : 61
  sun.shadow.mapSize.setScalar(quality === 'high' ? 2048 : 1536)
  Object.assign(sun.shadow.camera, {
    left: -shadowRange,
    right: shadowRange,
    bottom: -shadowRange,
    top: shadowRange,
    near: 10,
    far: 510,
  })
  sun.shadow.bias = -0.000106
  sun.shadow.normalBias = 0.036
  sun.shadow.camera.updateProjectionMatrix()
  scene.fog = new T.FogExp2(0xd6e4e8, 0.00156)
  const back = group(root)
  // Distant ridgelines with receding contrast and a continuous horizon.
  const ridges = []
  for (let tier = 0; tier < 3; tier++) {
    const mat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false })
    const r = 1370 + tier * 380,
      count = 1040
    const points = [],
      indices = [],
      col = []
    const jag = trip.route.biome === 'mist' ? 1.37 : 1
    for (let i = 0; i <= count; i++) {
      const t = (tau * i) / count
      const n =
        0.58 +
        0.16 * Math.sin(8 * t + tier * 1.93) +
        0.23 * Math.sin(t * 14 + tier) +
        0.105 * Math.sin(t * 38 + tier * 5) +
        0.018 * Math.sin(t * 107 + tier) +
        0.009 * Math.cos(t * 165)
      const h =
        (62 + n * (132 + tier * 87) * jag) *
        (trip.route.biome === 'sea' ? 0.42 : trip.route.biome === 'alpine' ? 1.58 : 1)
      for (const [y, alpha] of [
        [-180, 1],
        [h * 0.5, 0.79],
        [h, 0.55],
      ]) {
        points.push(r * Math.cos(t), y, r * Math.sin(t))
        col.push(alpha, alpha, alpha)
      }
      for (let j = 0; j < 2 && i < count; j++) {
        const k = i * 3 + j
        indices.push(k, k + 1, k + 3, k + 1, k + 4, k + 3)
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
    geo.setIndex(indices)
    ridges.push(object(back, geo, mat, 0, 0, 0, false))
  }
  // Weather is generated in camera space. Each streak falls through the field
  // continuously, including while the train is standing at a platform.
  const count = quality === 'high' ? 3900 : quality === 'low' ? 830 : 2150
  const drops = new Float32Array(count * 6),
    flakes = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    flakes[i * 3] = random() * 44 - 22
    flakes[i * 3 + 1] = random() * 28 - 11
    flakes[i * 3 + 2] = random() * 44 - 22
  }
  const flakeGeo = new T.BufferGeometry(),
    rainGeo = new T.BufferGeometry()
  flakeGeo.setAttribute('position', new T.BufferAttribute(flakes, 3).setUsage(T.DynamicDrawUsage))
  rainGeo.setAttribute('position', new T.BufferAttribute(drops, 3).setUsage(T.DynamicDrawUsage))
  const rain = add(
    root,
    new T.LineSegments(
      rainGeo,
      new T.LineBasicMaterial({
        transparent: true,
        opacity: 0.32,
        color: 0xe3f3ff,
        depthWrite: false,
      }),
    ),
  )
  const snow = add(
    root,
    new T.Points(
      flakeGeo,
      new T.PointsMaterial({
        size: 0.084,
        transparent: true,
        opacity: 0.84,
        color: 0xf8fcff,
        depthWrite: false,
      }),
    ),
  )
  rain.frustumCulled = snow.frustumCulled = false

  const hue = new T.Color(),
    dir = vec()
  const settings = { night: 0, tunnel: 0, day: 1, wet: 0, wind: 0, lamps: 0, flash: 0 }
  const U = uniforms,
    storm = () => trip.weather === 5
  let lastFlash = -40
  function paint(dt, cam, at, inside, calm) {
    const t = trip.elapsed,
      mode = trip.weather
    const phase = (tau * (trip.hour - 6)) / 24
    const height = Math.sin(phase)
    const light = smooth((height + 0.16) / 0.48)
    const night = 1 - smooth((height + 0.23) / 0.35)
    const dawn = (1 - smooth((height - 0.05) / 0.62)) * (1 - night)
    const over = [0, 0.6, 0.51, 0.82, 0.78, 0.98, 0.018, 0.625, 0.175, 0.842, 0.782, 0.352][mode]
    const mist = [0.01, 0.12, 0.88, 0.42, 0.28, 0.56, 0.02, 1.12, 0.051, 0.48, 1.981, 0.165][mode]
    const wet = trip.wet,
      dust = mode === 7
    const tunnel = clamp(inside, 0, 1)
    const grey = over * 0.78
    const lamps = Math.max(night * 0.95, 0.29 * dawn, tunnel)
    const az = 1.187 - phase * 0.67
    dir.set(Math.cos(az), Math.max(0.125, Math.abs(height) * 0.785), Math.sin(az)).normalize()
    if (night > 0.58) dir.set(-0.63, 0.41, 0.778).normalize()
    U.sunDir.value.copy(dir)
    U.zenith.value
      .set(0x256ab2)
      .lerp(hue.set(0x536f98), dawn)
      .lerp(hue.set(0x7b8f9e), grey)
      .lerp(hue.set(0x040f25), night)
    U.horizon.value
      .set(0xb1d7e8)
      .lerp(hue.set(0xffdfb5), dawn * 0.98)
      .lerp(hue.set(0xbfcbd0), grey)
      .lerp(hue.set(0x132840), night)
    U.horizon.value.multiplyScalar(1 - 0.58 * tunnel)
    U.solar.value.set(0xfff3d4).lerp(hue.set(0xffce94), dawn).lerp(hue.set(0x98bdff), night)
    U.cloud.value
      .set(0xfaf9f5)
      .lerp(hue.set(0xffdbb8), dawn)
      .lerp(hue.set(0x9fabaf), over)
      .lerp(hue.set(0x334154), night)
    U.skyLight.value.set(0xfffbea).lerp(hue.set(0xffcd80), dawn).lerp(hue.set(0x647488), night)
    if (dust) {
      U.zenith.value.lerp(hue.set(0xa87749), 0.738 * (1 - night))
      U.horizon.value.lerp(hue.set(0xe7af71), 0.817 * (1 - night * 0.633))
      U.cloud.value.lerp(hue.set(0xc18d5d), 0.83 * (1 - night))
      U.solar.value.lerp(hue.set(0xe8a24c), 0.75)
    }
    if (mode === 11) {
      U.zenith.value.set(0x354575)
      U.horizon.value.set(0xf9a67e)
      U.solar.value.set(0xffb354)
      U.cloud.value.set(0xd87b66)
      U.skyLight.value.set(0xffd299)
    }
    if (mode === 8) {
      U.zenith.value.lerp(hue.set(0x1b6ca6), 0.851 * (1 - night))
      U.horizon.value.lerp(hue.set(0xc9e5f2), 0.74 * (1 - night))
    }
    U.time.value = t
    U.opacity.value = over
    U.night.value = night
    U.day.value = light
    U.fog.value = mist
    U.soft.value = calm ? 1 : 0
    RailSurface.update(U, wet, tunnel)
    const pulse = storm() && !calm ? Math.max(0, 1 - (t - lastFlash) * 1.93) : 0
    if (storm() && t - lastFlash > 14 && random() < dt * 0.17) lastFlash = t
    U.horizon.value.addScalar(0.17 * pulse)
    scene.fog.color.copy(U.horizon.value).multiplyScalar(0.87 - 0.094 * dawn)
    scene.fog.density = 0.00167 + 0.00524 * mist + night * 0.00086 + tunnel * 0.012
    ambient.color
      .set(0xe5effa)
      .lerp(hue.set(0xa2b6cc), dawn * 0.76)
      .lerp(hue.set(0x839dcd), night)
    ambient.groundColor.set(0x968677).lerp(hue.set(0xa68c70), dawn).lerp(hue.set(0x535774), night)
    ambient.intensity =
      Math.PI * (0.709 + 0.31 * over - 0.35 * night + pulse * 0.7) * (1 - tunnel * 0.68)
    sun.intensity =
      Math.PI *
      (1.55 + 0.107 * dawn) *
      (1 - 0.88 * over) *
      (1 - 0.81 * night) *
      (1 - 0.992 * tunnel)
    sun.color.copy(U.solar.value)
    sun.target.position.copy(at)
    sun.position.copy(at).addScaledVector(dir, 238)
    // A slightly steeper sun than its apparent disk improves undercarriage light.
    sun.position.y += 17
    sky.position.copy(cam.position)
    back.position.set(cam.position.x, 0, cam.position.z)
    for (let i = 0; i < ridges.length; i++) {
      const m = ridges[i].material
      m.color.copy(U.horizon.value).lerp(hue.set(0x5f787b), (0.4 - i * 0.117) * (1 - night))
      m.color.multiplyScalar(0.99 + i * 0.168)
      m.transparent = true
      m.opacity = clamp(0.936 - 0.32 * mist, 0.2, 1)
    }
    water.position.x = cam.position.x
    water.position.z = cam.position.z
    rain.visible = wet && tunnel < 0.36
    snow.visible = (mode === 4 || dust) && tunnel < 0.36
    if (snow.visible) {
      snow.material.color.setHex(dust ? 0xe7ae65 : 0xf6fcff)
      snow.material.size = dust ? 0.057 : 0.073
      snow.material.opacity = dust ? 0.497 : 0.814
    }
    if (rain.visible || snow.visible) {
      rain.position.copy(cam.position)
      snow.position.copy(cam.position)
      rain.material.opacity = storm() ? 0.48 : 0.27
      const dir = storm() ? 0.19 : 0.052
      for (let i = 0; i < count; i++) {
        const j = i * 3,
          k = i * 6
        flakes[j + 1] -=
          dt * (wet ? 26 : dust ? 0.897 + Math.cos(i * 7 + t) * 2.312 : 2.2 + Math.sin(i) * 0.86)
        if (flakes[j + 1] < -11) flakes[j + 1] += 28
        if (flakes[j + 1] > 17) flakes[j + 1] -= 28
        if (wet) {
          drops[k] = flakes[j]
          drops[k + 1] = flakes[j + 1]
          drops[k + 2] = flakes[j + 2]
          drops[k + 3] = flakes[j] + dir
          drops[k + 4] = flakes[j + 1] - 0.54
          drops[k + 5] = flakes[j + 2] + 0.138
        } else {
          flakes[j] += dt * (dust ? 18.41 : 0.39 * Math.cos(i + t * 1.15))
          if (flakes[j] > 22) flakes[j] -= 44
          if (flakes[j] < -22) flakes[j] += 44
        }
      }
      rainGeo.attributes.position.needsUpdate = wet
      flakeGeo.attributes.position.needsUpdate = !wet
    }
    Object.assign(settings, {
      night,
      day: light,
      wet,
      lamps,
      tunnel,
      flash: pulse,
      dawn,
      wind: dust ? 1 : 0,
    })
    return settings
  }
  const mirrorCam = new T.PerspectiveCamera()
  const target = new T.WebGLRenderTarget(
    quality === 'high' ? 896 : 576,
    quality === 'high' ? 506 : 324,
    { depthBuffer: true },
  )
  // A mirror does not need every source material or another set of lights.
  // Render a single clipped vertex-colour pass in linear light. This keeps
  // all reflected shapes in perspective even when the driver changes cameras.
  const mirrorMat = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    uniforms: { haze: U.horizon, night: U.night, direction: U.sunDir },
    vertexShader: `
    varying vec3 shade; varying vec3 world;
    uniform vec3 direction;
    void main(){
      vec4 mv=vec4(position,1.);
      vec3 nor=normal;
      vec3 tint=color;
      #ifdef USE_INSTANCING
        mv=instanceMatrix*mv;
        nor=mat3(instanceMatrix)*nor;
      #endif
      #ifdef USE_INSTANCING_COLOR
        tint*=instanceColor.rgb;
      #endif
      mv=modelMatrix*mv;
      world=mv.xyz;
      shade=tint*(.61+.48*abs(dot(normalize(mat3(modelMatrix)*nor),direction)));
      gl_Position=projectionMatrix*viewMatrix*mv;
    }`,
    fragmentShader: `
    varying vec3 shade; varying vec3 world;
    uniform vec3 haze; uniform float night;
    void main(){
      if(world.y< -15.799)discard;
      vec3 c=mix(shade*(1.-.83*night),haze,1.-exp(-dot(cameraPosition-world,cameraPosition-world)*.000004));
      gl_FragColor=vec4(c,1.);
    }`,
  })
  const clearColor = new T.Color()
  const look = vec(),
    reflected = new T.Matrix4()
  const lastEye = vec(),
    lastDirection = new T.Quaternion()
  let frame = 0,
    lastTime = -1
  function reflection(renderer, cam, active, force) {
    if (!active || quality === 'low' || cam.position.y < water.position.y + 0.5) {
      U.hasMirror.value = 0
      return
    }
    // A distant river reuses its last *projected* texture for one frame.
    // Bridges, photographs and changes of perspective get a fresh pass.
    const minute = Math.floor(trip.hour * 60)
    if (
      !force &&
      U.hasMirror.value === 1 &&
      (quality !== 'high' || trip.kind !== 'bridge') &&
      lastTime === minute &&
      cam.fov === mirrorCam.fov &&
      cam.aspect === mirrorCam.aspect &&
      lastEye.distanceToSquared(cam.position) < 9 &&
      lastDirection.angleTo(cam.quaternion) < 0.035 &&
      frame++ % 2 === 1
    )
      return
    lastTime = minute
    lastEye.copy(cam.position)
    lastDirection.copy(cam.quaternion)
    mirrorCam.copy(cam)
    mirrorCam.far = Math.min(880, cam.far)
    mirrorCam.updateProjectionMatrix()
    mirrorCam.layers.set(29)
    scene.traverseVisible((item) => {
      if (
        item.isMesh &&
        !item.userData.verge &&
        !item.material.transparent &&
        (item.geometry.attributes.color || item.instanceColor)
      )
        item.layers.enable(29)
    })
    mirrorCam.position.y = 2 * water.position.y - cam.position.y
    mirrorCam.up.set(0, 1, 0).applyQuaternion(cam.quaternion)
    mirrorCam.up.y *= -1
    cam.getWorldDirection(look)
    look.y *= -1
    mirrorCam.lookAt(look.add(mirrorCam.position))
    mirrorCam.updateMatrixWorld()
    reflected.multiplyMatrices(mirrorCam.projectionMatrix, mirrorCam.matrixWorldInverse)
    const original = renderer.getRenderTarget(),
      auto = renderer.shadowMap.autoUpdate
    const previous = scene.overrideMaterial
    const clearAlpha = renderer.getClearAlpha()
    renderer.getClearColor(clearColor)
    scene.overrideMaterial = mirrorMat
    renderer.setClearColor(U.horizon.value, 1)
    renderer.shadowMap.autoUpdate = false

    try {
      renderer.setRenderTarget(target)
      renderer.render(scene, mirrorCam)
      U.mirrorMap.value = target.texture
      U.mirrorTransform.value.copy(reflected)
      U.hasMirror.value = 1
    } finally {
      renderer.setRenderTarget(original)
      renderer.setClearColor(clearColor, clearAlpha)
      renderer.shadowMap.autoUpdate = auto
      scene.overrideMaterial = previous
    }
  }
  return {
    paint,
    settings,
    water,
    sun,
    ambient,
    root,
    reflection,
    dispose() {
      target.dispose()
      mirrorMat.dispose()
    },
  }
}
