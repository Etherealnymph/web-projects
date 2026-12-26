window.Landscape = (scene, b) => {
  const { map, night } = b.opts,
    { mat, mesh, box, ball, rod, group, bake, add, instances, loop, rng, vec } = Kit,
    T = THREE
  const { ground, coast } = Field
  const r = rng(33821 + map),
    water = night ? 0x1d3a50 : map === 1 ? 0x41a9b1 : 0x477984
  const haze = night ? 0x36445f : map === 2 ? 0xc2d9e3 : 0xeecfaf
  scene.background = new T.Color(haze)
  scene.fog = new T.FogExp2(haze, night ? 0.00235 : 0.00155)
  add(
    scene,
    new T.HemisphereLight(night ? 0xbad6fd : 0xfff9ee, night ? 0x655982 : 0x948b71, night ? 0.95 : 1.08),
  )
  const sun = add(
    scene,
    new T.DirectionalLight(night ? 0xa1caff : 0xffe2b1, night ? 0.76 : 1.71),
    -400,
    360,
    -450,
  )
  sun.castShadow = true
  scene.add(sun.target)
  sun.shadow.mapSize.set(1536, 1536)
  Object.assign(sun.shadow.camera, { left: -72, right: 72, top: 72, bottom: -72, near: 1, far: 400 })
  sun.shadow.normalBias = 0.11
  sun.shadow.bias = -0.0004
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new T.Color(night ? 0x08152f : map === 2 ? 0x3e76aa : 0x438ac6) },
      low: { value: new T.Color(haze) },
      night: { value: night ? 1 : 0 },
    },
    vertexShader:
      'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 top,low;uniform float night;varying vec3 d;
 float noise2d(vec2 p) {
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  vec2 k=vec2(43.,19.); vec4 q=fract(sin(vec4(dot(i,k),dot(i+vec2(1.,0.),k),dot(i+vec2(0.,1.),k),dot(i+1.,k))*.1)*4217.54);
  return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y);
 }
 void main(){
 vec3 a=normalize(d);float h=max(0.,a.y);
 vec3 c=mix(low,top,smoothstep(0.,0.65,h));float sun=distance(a,normalize(vec3(-.6,.39,-1.)));
 c+=vec3(1.,.72,.45)*pow(max(0.,1.-sun),6.)*(1.-.86*night);
 vec2 q=a.xz/(.09+h)*2.7;
 float n=noise2d(q)*.5+noise2d(q*2.2)*.27+noise2d(q*5.)*.17+noise2d(q*10.)*.06;
 c=mix(c,mix(vec3(.89,.87,.82),vec3(.14,.18,.29),night),smoothstep(.47,.72,n)*smoothstep(0.,.21,h)*.9);
 c+=vec3(1.3,1.3,1.1)*(1.-smoothstep(.034,.037,sun));
 gl_FragColor=vec4(c,1.);
 #include <encodings_fragment>
 }`,
  })
  const sky = mesh(scene, new T.SphereGeometry(1900, 36, 22), skyMat)
  let n = 260,
    geo = new T.PlaneGeometry(2600, 2600, n, n)
  geo.rotateX(-Math.PI / 2)
  const pos = geo.attributes.position,
    col = [],
    tone = new T.Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      land = map === 1 && Math.abs(z) > 768 ? -2 : ground(x, z, map),
      t = coast(x, z, map)
    pos.setY(i, land)
    let color = map === 2 ? 0xe0e8e6 : t < 55 ? 0xd8bf8a : map === 1 ? 0x60994e : 0x789054
    if (t > 10 && (Math.abs(x - Math.sin(z * 0.007) * 61) < 8 || Math.abs(z % 335) < 8))
      color = map === 2 ? 0x919b94 : 0xb7966b
    tone.set(color).multiplyScalar(0.86 + r() * 0.17 + 0.068 * Math.sin(x * 0.04) * Math.cos(z * 0.06))
    col.push(tone.r, tone.g, tone.b)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  geo.computeVertexNormals()
  // Repeating tilled soil and worn stone relief, independent from terrain tint.
  const texture = (road = false) => {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 512
    const ctx = tile.getContext('2d')
    ctx.fillStyle = road ? '#6e6960' : '#d9ddcb'
    ctx.fillRect(0, 0, 512, 512)
    if (road)
      for (let j = 0; j < 24; j++)
        for (let i = -1; i < 13; i++) {
          const a = 125 + r() * 48
          ctx.fillStyle = 'rgb(' + a + ',' + (a - 3) + ',' + (a - 12) + ')'
          ctx.fillRect(((i + (j % 2) * 0.5) * 512) / 12 + 1, (j * 512) / 24 + 1, 41, 19.8)
        }
    for (let i = 0; i < 34000; i++) {
      ctx.fillStyle = r() < 0.5 ? '#27271a22' : '#fffeed22'
      ctx.fillRect(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 8)
    }
    if (road)
      for (let i of [75, 153, 355, 432]) {
        ctx.fillStyle = '#211d173b'
        ctx.fillRect(i, 0, 19, 512)
      }
    const tex = new T.CanvasTexture(tile)
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }
  const field = texture()
  field.repeat.set(265, 265)
  mesh(
    scene,
    geo,
    new T.MeshLambertMaterial({ map: field, vertexColors: true, flatShading: true }),
  ).receiveShadow = true
  const path = new T.PlaneGeometry(13.5, 404, 6, 202)
  path.rotateX(-Math.PI / 2)
  const pv = path.attributes.position,
    center = b.points[2].x
  for (let i = 0; i < pv.count; i++) {
    const x = pv.getX(i) + center,
      z = pv.getZ(i)
    pv.setX(i, x)
    pv.setY(i, ground(x, z, map) + 0.085)
  }
  path.computeVertexNormals()
  const stone = texture(true)
  stone.repeat.set(1, 34)
  mesh(scene, path, new T.MeshLambertMaterial({ map: stone })).receiveShadow = true
  // The ocean is one animated surface. Color and specular streaks depend on
  // view angle, sun direction and wave slope instead of a flat blue floor.
  const seaMaterial = new T.ShaderMaterial({
    uniforms: {
      clock: { value: 0 },
      sea: { value: new T.Color(water) },
      haze: { value: new T.Color(haze) },
      dark: { value: night ? 1 : 0 },
    },
    vertexShader: `varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader: `varying vec3 world;uniform vec3 sea,haze;uniform float clock,dark;
   void main(){
    vec2 q=world.xz;
    float a=q.x*.52+q.y*.78+clock*1.79;
    float b=q.x*1.4-q.y*1.28+clock*2.05;
    float c=sin(q.y*3.54+sin(a)+clock*2.)+sin(q.x*3.-q.y*6.3-clock);
    vec3 n=normalize(vec3(.072*cos(a)+.053*cos(b)+.042*c,1.,.052*sin(a)-.083*sin(b)+.02*c));
    vec3 v=normalize(cameraPosition-world);
    float f=pow(1.-max(0.,dot(n,v)),4.);
    vec3 col=mix(sea*mix(.94,1.24,.5+.5*sin(a)*cos(b)),haze,.68*f);
    float r=max(0.,dot(reflect(-v,n),normalize(vec3(-.6,.39,-1.))));
    col+=mix(vec3(1.,.7,.38),vec3(.44,.7,.89),dark)*(pow(r,40.)*.62+pow(r,220.)*2.);
    col+=mix(vec3(.17,.34,.36),vec3(.04,.12,.16),dark)*smoothstep(1.48,1.9,c);
    float fog=length(cameraPosition-world)*.0015;
    gl_FragColor=vec4(mix(col,haze,1.-exp(-fog*fog)),1.);
    #include <encodings_fragment>
   }`,
  })
  const ocean = mesh(scene, new T.PlaneGeometry(4900, 4900), seaMaterial, 0, -0.04, 0)
  ocean.rotation.x = -Math.PI * 0.5
  const scenery = group(scene),
    metal = 0x485968
  for (let i = 0; i < 92; i++) {
    const a = i * 2.4,
      sz = 130 + r() * 175
    if ((map === 1 && i % 2 === 0) || (map === 0 && Math.sin(a) < -0.4)) continue
    rod(
      scenery,
      map === 2 ? 0x8eabbb : 0x748675,
      Math.sin(a) * 1460,
      0,
      Math.cos(a) * 1460,
      sz,
      sz * (map === 2 ? 2.5 : 1.4),
      6,
      0.083,
    )
  }
  for (let i = 0; i < 4900; i++) {
    const x = (r() - 0.5) * 2280,
      z = (r() - 0.5) * 2350,
      h = ground(x, z, map)
    if (h < 0) box(scenery, night ? 0x38536a : 0x91b5b5, x, 0.025, z, 1 + r() * 4, 0.02, 0.1 + r() * 0.2)
    else if (i % 3 === 0)
      box(
        scenery,
        map === 2 ? 0xa4b7ba : 0x646c37,
        x,
        h + 0.08,
        z,
        0.28 + r() * 1.6,
        0.22 + r() * 0.33,
        0.41,
      )
  }
  function carrier(side) {
    const z = side * 929
    box(scenery, metal, 0, 2, z, 56, 9, 313)
    box(scenery, 0x667487, 0, 6.67, z, 64, 0.76, 316)
    box(scenery, 0x7a8a9e, 24, 15, z, 11, 19, 43)
    box(scenery, 0x3c4d5c, 23, 23, z, 14, 4, 30)
    rod(scenery, metal, 22, 33, z, 0.78, 26)
    for (let i = -7; i <= 7; i++) box(scenery, 0xf0c966, 0, 7.09, z + i * 20, 1.08, 0.11, 10)
    for (let d of [-1, 1]) box(scenery, 0xf6edc5, d * 13, 7.09, z, 0.61, 0.11, 313)
  }
  if (map === 1) {
    carrier(1)
    carrier(-1)
  }
  if (map === 0) {
    for (let i = 0; i < 25; i++) {
      const x = -620 - r() * 530,
        z = (r() - 0.5) * 1980
      box(scenery, metal, x, 2, z, 14, 7, 76)
      box(scenery, 0x73818b, x, 8, z, 10, 9, 18)
      rod(scenery, metal, x, 17, z, 0.89, 13)
    }
    const x = -340,
      z = -76
    for (let i = 0; i < 6; i++)
      rod(scenery, i % 2 ? 0xffefe1 : 0xad4639, x, i * 5 + 3, z, 8 - i * 0.62, 5.2, 12, 0.92)
    rod(scenery, mat(0xffde9a, true), x, 32, z, 4.1, 3)
    rod(scenery, metal, x, 35, z, 5.9, 3, 12, 0.03)
  }
  if (map === 2)
    for (let z of [0, 520, -520]) {
      box(scenery, metal, 0, 1.9, z, 320, 0.8, 28)
      for (let d of [-1, 1]) {
        box(scenery, 0xab5b47, 0, 5.6, z + d * 13, 310, 0.72, 0.78)
        for (let i = -10; i <= 10; i++)
          box(scenery, 0xab5b47, i * 15, 3.5, z + d * 13, 0.67, 5, 0.67).rotation.z = i % 2 ? 1 : -1
      }
    }
  // Distinct shoreline silhouettes, breakwaters, beached hulls and signal lamps.
  if (map !== 2) {
    const bank = (z) =>
      map === 0
        ? -475 - 82 * Math.sin(z * 0.006) - 33 * Math.cos(z * 0.013)
        : 100 * Math.sin(z * 0.005) - 410 - 99 * Math.sin(z * 0.011)
    for (let i = 0; i < 144; i++) {
      const z = i * 8.8 - 620,
        x = bank(z) + 6 + r() * 21,
        h = ground(x, z, map)
      if (Math.abs(z) < 120 && i % 3 === 1) continue
      for (const d of [-1, 1]) box(scenery, metal, x, h + 0.65, z, 0.19, 2.6, 0.26).rotation.x = d * 0.81
      box(scenery, 0x514e43, x, h + 0.64, z, 2.34, 0.19, 0.24).rotation.z = -0.55
      for (let j = 0; j < 3; j++) {
        box(
          scenery,
          night ? 0x607a93 : 0xc5d6cc,
          bank(z) - 1 - j * 3,
          0.09,
          z + j * 2,
          0.63,
          0.025,
          1.8 + r() * 2,
        ).rotation.y = 0.22 * r()
      }
    }
    for (let d of [-1, 1]) {
      const z = 67 * d,
        x = bank(z) + 32,
        h = ground(x, z, map)
      for (let i = 0; i < 3; i++) {
        box(scenery, 0x766f5c, x, h + 0.32 + i * 0.64, z, 5, 0.63, 8)
        box(scenery, metal, x - 2.55, h + 0.31 + i * 0.64, z, 0.34, 0.23, 7.6)
      }
      box(scenery, 0x99917f, x, h + 2.19, z, 7, 0.64, 9)
      for (let i of [-1, 1])
        rod(scenery, mat(0xffcd78, true), x - 2.8, h + 1.91, z + 3.76 * i, 0.18, 0.32)
      rod(scenery, metal, x + 0.5, h + 5.71, z + 0.69, 0.12, 7.8)
      rod(scenery, mat(0xff6d51, true), x + 0.5, h + 9.71, z + 0.69, 0.21, 0.3)
      // Freighters offshore.
      for (let k = 0; k < 4; k++) {
        const hx = -892 - k * 53,
          hz = d * (182 + k * 139)
        box(scenery, 0x3a474c, hx, 2, hz, 22, 8, 101)
        box(scenery, metal, hx, 6, hz, 23, 0.83, 103)
        box(scenery, 0x67706e, hx, 10, hz + 15, 16, 8, 32)
        rod(scenery, 0x515758, hx, 21, hz + 24, 2.1, 17)
        for (let n = 0; n < 6; n++)
          box(scenery, mat(0xffcc86, true), hx + 8.2, 12, hz + n * 5, 0.43, 1.12, 3.1)
      }
    }
  }
  bake(scenery)
  // Field telegraph line, verge grass, hedgerows and windbreaks.
  const detail = group(scene)
  for (let k = 0; k < 13; k++) {
    const z = 188 - k * 31,
      x = center + 10.25,
      y = ground(x, z, map)
    rod(detail, 0x6a4833, x, y + 4.2, z, 0.17, 8.4, 7)
    box(detail, 0x735138, x, y + 7.5, z, 2.9, 0.2, 0.17)
    for (const s of [-1, 1]) {
      rod(detail, 0x9fc2ba, x + s, y + 7.81, z, 0.1, 0.45, 6)
      if (k < 12)
        Kit.stroke(
          scene,
          0x3b3231,
          Array.from({ length: 12 }, (_, j) => {
            const f = j / 11
            return vec(
              x + s,
              7.88 + y * (1 - f) + ground(x, z - 31, map) * f - Math.sin(f * Math.PI) * 1.25,
              z - 31 * f,
            )
          }),
        )
    }
  }
  for (let k = 0; k < 560; k++) {
    const z = r() * 292 - 146,
      x = center + (r() < 0.5 ? -1 : 1) * (7 + r() * 18),
      y = ground(x, z, map)
    if (y < 0) continue
    for (let i = 0; i < 3; i++)
      rod(
        detail,
        map === 2 ? 0xbfc4b7 : r() < 0.5 ? 0x7b803b : 0x546135,
        x + r(),
        y + 0.2,
        z + r(),
        0.13,
        0.34 + r() * 0.58,
        3,
        0.01,
      ).rotation.z = r() * 0.85 - 0.4
  }
  bake(detail)
  const tree = instances(scene, Models.tree(map), 1660),
    obj = new T.Object3D(),
    plants = []
  for (let i = 0; i < 1660; i++) {
    const x = (r() - 0.5) * 2350,
      z = (r() - 0.5) * 2350,
      h = ground(x, z, map)
    if (
      h < 1 ||
      (Math.abs(x - center) < 12 && Math.abs(z) < 209) ||
      b.cover.block(x, z, 4, 0) ||
      (map === 1 && Math.abs(x) < 42 && Math.abs(z) > 710)
    )
      continue
    obj.position.set(x, h - 0.45, z)
    obj.rotation.y = r() * 6
    obj.scale.setScalar(0.78 + r() * 0.96)
    plants.push([x, h, z, obj.rotation.y, obj.scale.x])
  }
  let lastX = -9000,
    lastZ = -9000
  const sets = Array.from({ length: 6 }, (_, i) =>
    instances(scene, i < 4 ? Models.cottage(i, map) : Models.cover(i - 3), b.buildings.length),
  )
  const shade = group()
  rod(shade, 0x474639, 0, 0, 0, 1, 0.018, 9)
  const shadow = instances(scene, bake(shade), b.buildings.length)
  let count = -1
  function walls(camera) {
    let total = 0
    for (const a of b.buildings) if (a.hp <= 0) total++
    if (count === total && Math.hypot(lastX - camera.x, lastZ - camera.z) < 36) return
    lastX = camera.x
    lastZ = camera.z
    const range = prefs.state.quality === 'low' ? 460 : 920
    for (const [x, h, z, yaw, s] of plants) {
      if ((x - lastX) ** 2 + (z - lastZ) ** 2 > range ** 2) continue
      obj.position.set(x, h - 0.45, z)
      obj.rotation.set(0, yaw, 0)
      obj.scale.setScalar(s)
      tree.push(obj)
    }
    tree.flush()
    count = total
    for (const a of b.buildings) {
      if ((a.x - lastX) ** 2 + (a.z - lastZ) ** 2 > range ** 2) continue
      obj.rotation.set(0, 0, 0)
      obj.position.set(a.x, a.y - 0.16, a.z)
      obj.scale.set(a.w, a.hp <= 0 ? 0.39 : a.h + 0.2, a.d)
      sets[a.hp <= 0 ? 5 : a.kind ? a.kind + 3 : a.id % 4].push(obj)
      obj.position.set(a.x + 0.55, a.y + 0.075, a.z + 0.65)
      obj.scale.set(a.w * 1.52, 1, a.d * 1.43)
      shadow.push(obj)
    }
    sets.forEach((s) => s.flush())
    shadow.flush()
  }
  const flags = b.points.map((p) => {
    const post = group(scene, p.x, p.y, p.z)
    rod(post, metal, 0, 7, 0, 0.172, 14, 8)
    const fabric = box(post, new T.MeshBasicMaterial(), 2.42, 12.4, 0, 4.82, 2.91, 0.08)
    const ring = loop(post, fabric.material, 0, 0.22, 0, 32, 0.144, 72)
    ring.rotation.x = Math.PI / 2
    return { post, fabric }
  })
  return (cam, t) => {
    walls(cam.position)
    sun.target.position.copy(cam.position)
    sun.position.set(cam.position.x - 96, cam.position.y + 117, cam.position.z - 78)
    sky.position.copy(cam.position)
    seaMaterial.uniforms.clock.value = prefs.calm ? 0 : t
    flags.forEach(({ fabric }, i) => {
      fabric.material.color.set([0x51c5ff, 0xff6046][b.points[i].owner] || 0xffdd94)
      fabric.rotation.y = Math.sin(t * 3 + i) * 0.11
    })
  }
}
