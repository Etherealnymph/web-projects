window.Scape = (scene, s) => {
  const T = THREE,
    { add, group, box, ball, rod, loop, mesh, mat, bake, instances, vec, clamp, rng, mix, dispose } = Kit
  const { hubs, nearest, city, world, local, distance, rad } = Air
  const night = s.weather === 3,
    dusk = s.weather === 1,
    wet = s.weather === 2,
    snow = s.weather === 4
  const art = AirfieldArt(s, night, dusk, snow)
  const [skyTop, haze, sea, light] = [
    [0x1669bb, 0xe2f0fc, 0x0c6596, 0xfff1cf],
    [0x4c477f, 0xffb57d, 0x345681, 0xffab60],
    [0x354965, 0x9dafc4, 0x314e63, 0xadc0e2],
    [0x030b26, 0x243862, 0x102a4c, 0x9fb6ec],
    [0x6a83a6, 0xf0f3f4, 0x537fa4, 0xffffff],
  ][s.weather]
  scene.fog = new T.FogExp2(haze, 0.00004)
  scene.background = new T.Color(haze)
  const amb = add(
    scene,
    new T.HemisphereLight(
      night ? 0xa9c5ff : 0xfffaff,
      night ? 0x536890 : 0x8b9caa,
      night ? 0.69 : dusk ? 0.98 : 1.02,
    ),
  )
  const sun = add(
    scene,
    new T.DirectionalLight(light, night ? 0.75 : wet ? 0.79 : dusk ? 1.59 : 1.27),
    740,
    400,
    -420,
  )
  // Cache the static city's shadow until the next geographic tile.
  sun.castShadow = !night
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, {
    left: -5230,
    right: 5230,
    top: 5230,
    bottom: -5230,
    near: 100,
    far: 35000,
  })
  sun.shadow.bias = -0.00018
  sun.shadow.normalBias = 2.4
  scene.add(sun.target)
  const shader = new T.ShaderMaterial({
    uniforms: {
      sky: { value: new T.Color(skyTop) },
      haze: { value: new T.Color(haze) },
      sun: { value: new T.Color(light) },
      t: { value: 0 },
      night: { value: night ? 1 : 0 },
      overcast: { value: wet || snow ? 1 : 0 },
      dusk: { value: dusk ? 1 : 0 },
    },
    side: T.BackSide,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform vec3 sky,haze,sun;uniform float t,night,overcast,dusk;varying vec3 dir;
  float hash(vec2 p){vec3 v=fract(p.xyx*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
  float noise(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
  }
  void main(){
   vec3 d=normalize(dir);float a=max(0.,d.y);
   vec3 col=mix(haze,sky,pow(smoothstep(-.01,.74,a),.52));
   vec2 p=d.xz/(a+.029)*1.36+vec2(t*.005,0.);
   float clouds=noise(p)*.52+noise(p*2.42)*.25+noise(p*5.3)*.14+noise(p*15.3)*.09;
   vec3 sunDir=normalize(vec3(.579,.31-.23*dusk,-1.));float gap=length(d-sunDir);
   col+=sun*pow(max(0.,1.-gap),5.)*.71*(1.-night*.89);
   col=mix(col,mix(haze,sun,.26)*(.66+clouds*.5)*(1.-night*.9),smoothstep(.51-overcast*.2,.79-overcast*.11,clouds)*smoothstep(0.,.12,a));
   col+=sun*(1.-smoothstep(.042,.048,gap))*(1.-overcast*.9);
   if(night>.5&&d.y>.05)col+=step(.9987,hash(floor(d.xz/(d.y+.2)*490.)))*.79;
   gl_FragColor=vec4(col,1.);
   #include <encodings_fragment>
  }`,
  })
  const sky = mesh(scene, new T.SphereGeometry(149000, 32, 20), shader)
  sky.renderOrder = -1000
  let tile,
    origin,
    terrain,
    labels = [],
    cities = [],
    buildings = [],
    fast = false,
    runways = [],
    cruiseGeometry = null
  const cloudMat = (() => {
    const tile = document.createElement('canvas'),
      c = tile.getContext('2d'),
      r = rng(915)
    tile.width = 512
    tile.height = 256
    for (let i = 0; i < 144; i++) {
      const x = 65 + r() * 380,
        y = 147 + r() * 48 - 65 * Math.sin(((x - 65) / 380) * Math.PI),
        size = 26 + r() * 64
      const g = c.createRadialGradient(x, y, 0, x, y, size)
      g.addColorStop(0, '#ffffff73')
      g.addColorStop(0.5, '#ffffff30')
      g.addColorStop(1, '#ffffff00')
      c.fillStyle = g
      c.fillRect(x - size, y - size, size * 2, size * 2)
    }
    const tex = new T.CanvasTexture(tile)
    return new T.SpriteMaterial({
      map: tex,
      color: night ? 0x40526f : dusk ? 0xffd3ac : wet ? 0x8796ab : 0xfcfdff,
      transparent: true,
      depthWrite: false,
      opacity: wet ? 0.79 : 0.83,
    })
  })()
  const clouds = group(scene)
  const seed = rng(41399)
  for (let i = 0; i < 96; i++) {
    const a = seed() * 6.283,
      k = 1900 + seed() * 23000
    const obj = add(
      clouds,
      new T.Sprite(cloudMat),
      Math.sin(a) * k,
      (wet ? 560 : 1330) + seed() * 2500,
      Math.cos(a) * k,
    )
    obj.scale.set(k * 0.24 + 1460, 702 + seed() * 890, 1)
  }
  function groundAt(point) {
    // Flights at high acceleration still use airport elevation for the approach.
    if (!terrain) return point.home?.alt || 0
    const { x, z } = local(origin, point)
    if (x * x + z * z < 42000 ** 2) return Math.max(0, terrain.height(x, z))
    for (const a of [s.home, s.target]) if (distance(point, a) < 6000) return a.alt
    return 0
  }
  function waterMaterial(river = false) {
    return new T.ShaderMaterial({
      uniforms: {
        t: shader.uniforms.t,
        deep: { value: new T.Color(river ? (night ? 0x0e2539 : dusk ? 0x47658b : 0x236e82) : sea) },
        haze: shader.uniforms.haze,
        sun: shader.uniforms.sun,
        night: shader.uniforms.night,
      },
      extensions: { derivatives: true },
      vertexShader: `varying vec3 point;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main(){
      point=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      #include <logdepthbuf_vertex>
    }`,
      fragmentShader: `uniform float t,night;uniform vec3 deep,haze,sun;varying vec3 point;
    #include <logdepthbuf_pars_fragment>
    void main(){
     #include <logdepthbuf_fragment>
     vec2 q=point.xz;vec3 v=cameraPosition-point;float r=length(v);v/=max(1.,r);
     // Suppress subpixel glints, especially across a grazing horizon.
     float footprint=length(fwidth(q));
     float swell=1.-smoothstep(22.,97.,footprint);
     float shade=.5+swell*(.23*sin(q.x*.013+sin(q.y*.011-t*.23))+.21*sin(q.y*.036+q.x*.0015+t*.4));
     float a=sin(q.y*.1-q.x*.019+sin(q.x*.05+t*.22)+t*.62);
     float ripple=1.-smoothstep(4.,23.,footprint);
     float detail=(1.-smoothstep(700.,6200.,r))*(1.-smoothstep(1.,7.,footprint));
     float b=cos(q.x*.17+q.y*.38+2.*a+t*.71)*.58*detail+sin(q.y*.081-q.x*.053+shade*4.+t*.86)*.46;
     b*=ripple;
     vec3 n=normalize(vec3(.05*a*ripple,1.,b*.064));
     vec3 reflected=reflect(-v,n);
     float gloss=pow(max(0.,dot(normalize(vec3(.579,.31,-1.)),reflected)),94.);
     float swash=.08*sin(q.x*.0018+1.7*sin(q.y*.0012))-.05*cos(q.y*.0023-q.x*.00198);
     vec3 lagoon=mix(deep,deep*vec3(.55,1.26,1.11),smoothstep(-.14,.14,swash));
     vec3 col=lagoon*(.72+.56*shade)*(.96+.11*b);
     col=mix(col,haze,(.04+.26*pow(1.-clamp(dot(n,v),0.,1.),3.)));
     col+=sun*(.13*gloss+.009*smoothstep(.9,1.14,b))*(1.-.79*night);
     col=mix(col,haze,1.-exp(-r*r*1.7e-9));
     gl_FragColor=vec4(col,1.);
     #include <encodings_fragment>
    }`,
    })
  }
  function pave(texSize = 512) {
    const tile = document.createElement('canvas'),
      c = tile.getContext('2d'),
      r = rng(24354)
    tile.width = tile.height = texSize
    c.fillStyle = '#babda8'
    c.fillRect(0, 0, texSize, texSize)
    for (let i = 0; i < 1400; i++) {
      c.fillStyle = r() < 0.5 ? '#2e361531' : '#e4edcc42'
      c.fillRect(r() * texSize, r() * texSize, 1 + r() * 25, 1 + r() * 17)
    }
    for (let i = 0; i < 8; i++) {
      const at = i * 64
      c.fillStyle = '#687271'
      c.fillRect(at, 0, i % 3 ? 4 : 7, 512)
      c.fillRect(0, at, 512, i % 4 ? 4 : 7)
      c.fillStyle = '#aaa897'
      c.fillRect(at, 0, 1, 512)
      c.fillRect(0, at, 512, 1)
    }
    const tex = new T.CanvasTexture(tile)
    tex.colorSpace = T.SRGBColorSpace
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.anisotropy = 4
    return tex
  }
  function runway(h, { tile, terrain, runways }) {
    const area = group(tile, h.x, h.hub.alt, h.z),
      road = night ? 0x313849 : 0x414d59
    box(area, 0x8a9380, 0, -1.5, 0, 540, 3.2, 3900)
    box(area, road, 0, 0.2, 0, 92, 0.44, 3300)
    for (let i = -7; i <= 7; i++) box(area, 0x3c4750, i * 4, 0.44, 0, 0.12, 0.01, 3298)
    for (let i = -36; i <= 36; i++) box(area, 0x3b4550, 0, 0.441, i * 44.7, 91, 0.012, 0.28)
    for (let i = 0; i < 110; i++) {
      const f = ((i * 67) % 121) / 121
      box(
        area,
        0x323940,
        (i % 2 ? -1 : 1) * (3 + f * 6),
        0.445,
        -1300 + ((i * 189) % 770),
        0.14,
        0.017,
        7 + f * 41,
      )
    }
    box(area, road, 167, 0.14, 0, 39, 0.38, 3300)
    for (const d of [-1, 1]) {
      box(area, 0xf7f4e6, d * 43, 0.446, 0, 1.1, 0.07, 3260)
      for (let n = 0; n < 6; n++)
        for (const sign of [-1, 1])
          box(area, 0xeaedf1, sign * 20, 0.467, d * (1370 - n * 154), n === 2 ? 7 : 4, 0.09, 62)
      for (let i = 0; i < 8; i++) box(area, 0xf9f2e8, (i - 3.5) * 8, 0.45, 1555 * d, 5, 0.07, 86)
      for (let i = -32; i <= 32; i++) {
        box(area, mat(i % 3 ? 0xffe5a7 : 0xfffaf2, true), d * 48, 1.04, i * 50, 2.7, 1.7, 2.7)
        if (i % 6 === 0) box(area, road, 107, 0.136, i * 50, 129, 0.344, 29)
      }
      for (let i = 0; i < 10; i++)
        box(area, mat(d > 0 ? 0x59eb81 : 0xff3c44, true), d * 28, 0.7, d * (1650 + i * 22), 3, 1.2, 5)
    }
    for (let i = -21; i <= 21; i++) box(area, 0xf8fafc, 0, 0.45, i * 70, 1.39, 0.068, 32)
    for (let i = -3; i <= 3; i++) {
      box(area, 0x7b8fa0, 330, 12, i * 180, 120, 25, 131)
      box(area, 0x355475, 269, 14, i * 180, 2, 12, 128)
      box(area, 0xd6e0dd, 320, 25, i * 180, 136, 3.2, 143)
    }
    rod(area, 0x91a5b5, -149, 37, -245, 8, 74, 12, 0.8)
    rod(area, 0x425770, -149, 79, -245, 14, 11, 12, 1.37)
    rod(area, 0xdde1dc, -149, 86, -245, 20, 3)
    rod(area, 0xe94d3c, -149, 98, -245, 1.1, 24)
    bake(area)
    runways.push(h)
    if (Math.hypot(h.x, h.z) < 20200) art.decorate(tile, h, terrain)
  }
  function* terrainMesh(region, span, n, far) {
    const { tile, fast, terrain } = region
    const g = new T.PlaneGeometry(span, span, n, n)
    g.rotateX(-Math.PI / 2)
    const count = g.attributes.position.count
    // Resolve coastal inlets and airport boundaries without increasing the
    // triangle count. The inner third is more finely sampled than the skyline.
    if (!fast && !far) {
      const p = g.attributes.position,
        u = g.attributes.uv
      const warp = (x) => x * (0.33 + 0.67 * ((2 * x) / span) ** 2)
      for (let i = 0; i < count; i++) {
        const x = warp(p.getX(i)),
          z = warp(p.getZ(i))
        p.setXYZ(i, x, 0, z)
        u.setXY(i, 0.5 + x / span, 0.5 - z / span)
      }
    }
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(3 * count), 3))
    if (fast) {
      region.cruiseGeometry = g
      for (const name of ['position', 'color', 'normal']) g.attributes[name].setUsage(T.DynamicDrawUsage)
    }
    yield* shapeGround(g, far, terrain)
    const grass = art.farmland(span)
    mesh(tile, g, new T.MeshLambertMaterial({ vertexColors: true, map: grass })).receiveShadow = true
  }

  function* shapeGround(g, far, terrain) {
    const v = g.attributes.position,
      colors = g.attributes.color,
      tone = new T.Color()
    const ground = terrain.dry ? 0xeed69f : terrain.arctic || snow ? 0xf3f6fc : 0x93b477
    for (let i = 0; i < v.count; i++) {
      if (i % 2048 === 0) yield
      const x = v.getX(i),
        z = v.getZ(i),
        d = Math.hypot(x, z)
      const h = terrain.height(x, z)
      const dist = Math.max(Math.abs(x), Math.abs(z))
      let y =
        h - (far && dist < 37500 ? 4300 + Math.min(h, 0) : 0) - Math.max(0, d - 35000) ** 2 / 12400000
      v.setY(i, y)
      let mountain = h - Math.max(0, terrain.base.alt)
      const cc = h < 0 ? 0x9dc7bb : mountain > 1200 ? 0xe4ebed : mountain > 270 ? 0x8a9484 : ground
      const f =
        0.79 + Math.cos(x * 0.0015 + z * 0.0007) * 0.046 + Math.sin(x * 0.0022 - z * 0.0015) * 0.082
      tone.set(cc).multiplyScalar(f)
      colors.setXYZ(i, tone.r, tone.g, tone.b)
    }
    if (!far && g.parameters.width === 76000) {
      // Interpolate the shoreline instead of exposing the grid's diagonals.
      const stride = g.parameters.widthSegments + 1
      const copy = v.array.slice()
      for (let i = stride + 1; i < v.count - stride - 1; i++) {
        const a = i % stride
        if (a === 0 || a === stride - 1) continue
        const index = i * 3 + 1,
          center = copy[index]
        let adjoining = 0,
          coast = false
        for (let dz = -1; dz <= 1; dz++)
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dz) continue
            const neighbor = copy[index + 3 * (dx + dz * stride)]
            if (neighbor < 0 !== center < 0) coast = true
            adjoining += neighbor * (dx * dz ? 1 : 2)
          }
        if (!coast) continue
        const smoothed = (center * 6 + adjoining) / 18
        v.setY(i, center > 0 ? Math.min(center, smoothed) : Math.min(-2, smoothed))
        colors.setXYZ(i, 0.63, 0.64, 0.39)
      }
    }
    v.needsUpdate = colors.needsUpdate = true
    g.computeVertexNormals()
    g.boundingSphere = null
  }
  function facades() {
    // Window coverage fades towards its mean below a pixel, which keeps distant
    // facades stable while the aircraft banks. Roof seams use a separate UV scale.
    const matB = new T.MeshLambertMaterial({ color: 0xf1f5ff })
    matB.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec2 face;varying vec3 style;varying float storey;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
     storey=position.y+.5;
     vec3 sz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     style=vec3(1.-abs(normal.y),smoothstep(46.,175.,sz.y),fract(dot(sz,vec3(.394,.628,.756))));
     face=vec2(uv.x*mix(sz.x,sz.z,abs(normal.x)),uv.y*mix(sz.y,sz.z,abs(normal.y)));
   `,
        )
      shader.fragmentShader =
        'varying vec2 face;varying vec3 style;varying float storey;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
    vec2 pane=face/mix(vec2(7.4,7.5),vec2(5.8,6.9),style.y);
    vec2 deriv=fwidth(pane);
    float fade=smoothstep(.78,2.1,max(deriv.x,deriv.y));
    vec2 dist=abs(fract(pane)-.5);
    vec2 coverage=1.-smoothstep(vec2(.31,.32)+style.y*.095-deriv*.22,vec2(.31,.32)+style.y*.095+max(deriv*.22,vec2(.002)),dist);
    float mask=mix(coverage.x*coverage.y,.41+.38*style.y,fade);
    vec3 glazing=mix(vec3(.047,.093,.14),vec3(.24,.43,.61),.29*style.z+storey*.65);
    if(style.x>.5){
     float sections=step(.89,fract(face.y/42.+style.z*.5));
     float stripes=step(.9,fract(face.x/28.));
     float warm=${night ? '.37' : dusk ? '.57' : '.93'};
     diffuseColor.rgb=mix(diffuseColor.rgb,glazing,mask)*mix(.35,1.26,storey)*warm*(1.-.26*sections-.17*stripes);
     float lamp=fract(sin(dot(floor(pane),vec2(31.05,87.3))+style.z)*2834.);
     float lit=mix(step(.69,lamp),.16,fade);
     float energy=${night ? '7.1' : dusk ? '.39' : '.0'};
     diffuseColor.rgb+=mix(vec3(1.28,.63,.26),vec3(.55,.95,1.29),pow(style.z,4.))*energy*mask*lit;
    }else{
     float value=step(.87,fract(face.x/17.))*step(.2,fract(face.y/21.));
     diffuseColor.rgb*=${night ? '.29' : '.8'}-.09*value;
    }
   `,
        )
    }
    return matB
  }
  function* cityscape(a, index, { tile, terrain, buildings, labels }) {
    const h = a.hub
    const r = rng(h.idx * 1721 + 24),
      { x, z } = a.center
    const outline = Metro(tile, a, terrain, buildings, night, dusk)
    yield
    const prototype = new T.BoxGeometry(1, 1, 1)
    const riverCodes = [
      'PVG',
      'SHA',
      'JFK',
      'LGA',
      'EWR',
      'CTU',
      'TFU',
      'LHR',
      'CDG',
      'CAN',
      'SZX',
      'HND',
      'HKG',
      'SIN',
      'SYD',
      'DXB',
      'SEA',
      'SFO',
    ]
    const river = riverCodes.includes(h.code)
    const riverX = (t) => x - 725 + Math.sin(t * 0.00124) * 700 + Math.sin(t * 0.00047) * 795
    const half = (t) => 300 + Math.cos(t * 0.0021) * 60
    if (river) {
      const lines = group(tile)
      const canal = new T.PlaneGeometry(2, 13800, 8, 156)
      canal.rotateX(-Math.PI / 2)
      const pv = canal.attributes.position
      for (let i = 0; i < pv.count; i++) {
        const t = pv.getZ(i),
          cx = riverX(t),
          xx = cx + pv.getX(i) * half(t)
        pv.setXYZ(i, xx, Math.max(0, terrain.height(xx, z + t)) + 4.1, z + t)
      }
      canal.computeVertexNormals()
      mesh(tile, canal, waterMaterial(true))
      for (let j of [-2440, -750, 1850, 3380]) {
        const xc = riverX(j),
          zc = z + j,
          yc = Math.max(3, terrain.height(xc, zc)) + 16
        box(lines, 0x566572, xc, yc, zc, 1020, 11, 38)
        for (let d of [-1, 1]) {
          for (let side of [-1, 1]) {
            box(lines, 0xdee3e1, xc + 235 * d, yc + 41, zc + side * 23, 15, 130, 11)
            for (let i = 1; i <= 8; i++) {
              const girder = box(
                lines,
                0xf2ecda,
                xc + 235 * d + (i - 4.5) * 26,
                yc + 48,
                zc + side * 23,
                2,
                Math.hypot((i - 4.5) * 52, 92),
                2,
              )
              girder.rotation.z = Math.atan2((i - 4.5) * 52, 92)
            }
          }
          box(lines, 0xe4dcce, xc + 235 * d, yc + 97, zc, 16, 13, 50)
        }
      }
      for (let i = 0; i < 45; i++) {
        const t = (r() - 0.5) * 8000,
          x1 = riverX(t) + (r() - 0.5) * 330,
          z1 = z + t,
          y = Math.max(0, terrain.height(x1, z1)) + 7
        box(lines, 0xe8e7ce, x1, y, z1, 15, 6, 64)
        box(lines, 0xd5724b, x1, y + 6, z1 + 12, 10, 6, 21)
      }
      bake(lines)
    }
    yield
    const slab = new T.PlaneGeometry(8600, 8540, 85, 85)
    slab.rotateX(-Math.PI / 2)
    const arr = slab.attributes.position
    for (let i = 0; i < arr.count; i++) {
      if (i % 2048 === 0) yield
      const ax = x + arr.getX(i),
        az = z + arr.getZ(i)
      const y = terrain.height(ax, az)
      arr.setXYZ(i, ax, y < 0 ? -21 : y + 1, az)
    }
    slab.computeVertexNormals()
    const district = pave()
    district.repeat.set(10, 10)
    mesh(tile, slab, new T.MeshLambertMaterial({ color: 0x98a19c, map: district })).receiveShadow = true
    const matB = facades()
    const qty = index < 2 ? 6000 : 1650,
      blocks = new T.InstancedMesh(prototype, matB, qty * 2)
    const o = new T.Object3D(),
      palette = [0x72848d, 0xb4aa9b, 0x7b96ae, 0x7c9aaa, 0xcaad9a, 0xb7bec1, 0xa9a39c, 0xe3d4c4]
    let count = 0
    const grid = 115,
      blocksWide = 76
    const angle = (h.idx % 6) * 0.061
    const iconic = ['JFK', 'PVG', 'SHA', 'LGA', 'EWR', 'SZX', 'HKG', 'DXB', 'HND', 'SYD'].includes(
      h.code,
    )
    for (let i = 0; i < qty; i++) {
      if (i % 640 === 0) yield
      const sx = ((i % blocksWide) - 38) * grid + 33 * Math.sin(i * 1.29),
        sz = (Math.floor(i / blocksWide) - Math.floor(qty / blocksWide / 2)) * grid + r() * 46
      const bx = x + sx * Math.cos(angle) + sz * Math.sin(angle),
        bz = z + sz * Math.cos(angle) - sx * Math.sin(angle)
      const d = Math.hypot(bx - x, bz - z)
      if (
        outline.some((p) => Math.abs(p.x - bx) < p.w + 49 && Math.abs(p.z - bz) < p.w + 49) ||
        r() < 0.055 ||
        d > 4290 + r() * 230 ||
        d < 165 ||
        (river && Math.abs(bx - riverX(bz - z)) < half(bz - z) + 48) ||
        terrain.nearby.some((p) => Math.abs(bx - p.x) < 570 && Math.abs(bz - p.z) < 3600)
      )
        continue
      const y = terrain.height(bx, bz)
      if (y < 0 || Math.abs(y - h.alt) > 385) continue
      let tall =
        10 +
        r() * 54 +
        Math.pow(r(), 1.92) * (iconic ? 403 : 224) * Math.exp((-d * d) / 3340000) +
        68 * Math.exp(-((bx - x - 2100) ** 2 + (bz - z - 1450) ** 2) / 690000)
      // Keep even the rooftop equipment below the approach and departure paths.
      // A city can overlap the runway of another airport in the same metro area.
      for (const airfield of terrain.nearby) {
        const dx = Math.abs(bx - airfield.x),
          dz = Math.abs(bz - airfield.z)
        if (dx < 310 && dz < 8000) {
          const ceiling = airfield.hub.alt + Math.max(0, dz - 1100) * 0.05
          tall = Math.min(tall, ceiling - y - 46)
        }
      }
      if (tall < 8) continue
      const w = 34 + r() * 54,
        depth = 34 + r() * 52
      o.position.set(bx, y + tall * 0.5 - 4, bz)
      o.rotation.y = angle
      o.scale.set(w, tall + 9, depth)
      o.updateMatrix()
      blocks.setMatrixAt(count, o.matrix)
      blocks.setColorAt(count, new T.Color(palette[Math.floor(r() * palette.length)]))
      count++
      if (tall > 80 || r() > 0.67) {
        o.position.y = y + tall + 5
        o.scale.set(w * 0.52, tall > 160 ? 33 : 11, depth * 0.65)
        o.updateMatrix()
        blocks.setMatrixAt(count, o.matrix)
        blocks.setColorAt(count, new T.Color(tall > 160 ? 0x648394 : 0xaaa49d))
        count++
      }
      if (index < 2) buildings.push({ x: bx, z: bz, y: y + tall, w: Math.max(w, depth) * 0.51 })
    }
    blocks.count = count
    blocks.castShadow = true
    blocks.receiveShadow = true
    tile.add(blocks)
    // Stylised observation towers mark the simulated city centres.
    const tower = group(tile, x, Math.max(0, terrain.height(x, z)), z)
    const marker = mat(0xff493e, true),
      glass = 0x75a7be,
      stone = 0xbcc6cb
    let high = 442
    if (['PVG', 'SHA', 'HND', 'PEK', 'CTU', 'SZX', 'CDG', 'CAN'].includes(h.code)) {
      for (let i = -1; i <= 1; i++) {
        rod(tower, stone, i * 39, 154, 0, 13, 329, 10, 0.52).rotation.z = i * 0.198
      }
      for (let i of [102, 265, 352]) {
        ball(tower, i === 265 ? 0xe5707b : glass, 0, i, 0, 50 - i * 0.066, 27, 50 - i * 0.066, 16)
        rod(tower, stone, 0, i - 12, 0, 44 - i * 0.052, 6)
      }
      rod(tower, stone, 0, 351, 0, 8, 170, 8, 0.12)
    } else {
      high = h.code === 'DXB' ? 780 : 494
      for (let i = 0; i < 7; i++) {
        const side = 104 - i * 13
        box(tower, i % 2 ? glass : stone, 0, ((i + 0.5) * high) / 8, 0, side, high / 8, side)
        box(tower, 0x547998, 0, ((i + 0.66) * high) / 8, 0, side + 2, high / 20, side + 2)
      }
      rod(tower, stone, 0, high * 0.895, 0, 8, high * 0.21, 8, 0.3)
    }
    ball(tower, marker, 0, high, 0, 4)
    bake(tower)
    buildings.push({ x, z, w: 58, y: tower.position.y + high })
    const name =
      {
        JFK: '曼哈顿',
        EWR: '曼哈顿',
        LGA: '曼哈顿',
        SFO: '旧金山湾',
        PVG: '陆家嘴',
        SHA: '陆家嘴',
        HKG: '维多利亚港',
        HND: '东京湾',
        CTU: '天府广场',
        DXB: '迪拜中心',
        SYD: '悉尼湾',
      }[h.code] || h.name + ' · 观景塔'
    labels.push({ x, z, y: tower.position.y + high, name })
  }
  function collision(pos) {
    if (s.grounded || s.alt > 6000) return false
    for (let i = 0; i < buildings.length; i++) {
      const a = buildings[i]
      if (s.alt < a.y && Math.abs(a.x - pos.x) < a.w && Math.abs(a.z - pos.z) < a.w) return true
    }
    return false
  }
  // All scenery is expressed in one floating origin. Work on the next airport
  // in small slices while cruising, and switch origins only when it is complete.
  const ocean = mesh(scene, new T.PlaneGeometry(300000, 300000), waterMaterial(), 0, -0.58, 0)
  ocean.rotation.x = -Math.PI * 0.5
  function drain(iterator) {
    let part
    do {
      part = iterator.next()
    } while (!part.done)
    return part.value
  }
  function* prepare(point, fast, quality) {
    const origin = { lat: point.lat, lon: point.lon }
    const region = {
      origin,
      fast,
      tile: group(),
      terrain: Globe.elevation(origin, fast),
      labels: [],
      cities: [],
      buildings: [],
      runways: [],
      cruiseGeometry: null,
    }
    const { terrain, labels, cities } = region
    yield
    if (!fast) yield* terrainMesh(region, 76000, quality === 'low' ? 134 : 258, false)
    yield* terrainMesh(region, 265000, fast ? 80 : 106, !fast)
    if (fast) return region
    yield* Outskirts(region, night, dusk, snow, facades)
    const near = [...terrain.nearby].sort(
      (a, b) => Math.hypot(a.center.x, a.center.z) - Math.hypot(b.center.x, b.center.z),
    )
    const main = near[0]
    const focus = main && Math.hypot(main.x, main.z) < 6200 ? main : main?.center
    const sx = focus?.x || 0,
      sz = focus?.z || 0,
      sy = main?.hub?.alt || 0
    region.light = [sx, sy, sz]
    for (const h of near) {
      if (Math.hypot(h.x, h.z) < 38000) {
        yield
        runway(h, region)
        if (Math.hypot(h.x, h.z) < 16600) {
          yield
          yield* Airside(region, h, facades, pave, night, dusk, snow)
        }
        labels.push({
          x: h.x,
          y: h.hub.alt + 105,
          z: h.z,
          name: h.hub.code + ' · ' + h.hub.name,
          hub: h.hub,
        })
      }
      if (
        Math.hypot(h.center.x, h.center.z) > 26000 ||
        cities.some((c) => Math.hypot(c.x - h.center.x, c.z - h.center.z) < 3200) ||
        cities.length >= 3
      )
        continue
      yield
      yield* cityscape(h, cities.length, region)
      cities.push(h.center)
    }
    return region
  }
  let approach = null,
    landingArea = false
  function prepareApproach() {
    if (!s.auto || !s.target || !s.target.code || (s.task !== 2 && s.task !== 0)) return
    if (!approach || approach.code !== s.target.code || approach.quality !== prefs.state.quality) {
      art.reset()
      // Centre on the final approach, so one tile covers the entry, glide and rollout.
      const fix = Air.move(s.target, Math.PI, 6200)
      approach = {
        code: s.target.code,
        quality: prefs.state.quality,
        job: prepare(fix, false, prefs.state.quality),
      }
    }
    if (approach.ready) return
    const step = approach.job.next()
    if (step.done) approach.ready = step.value
  }
  function build(point, accelerated) {
    // A cruise tile has constant topology. Only change the terrain samples.
    if (fast && accelerated && cruiseGeometry) {
      origin = { lat: point.lat, lon: point.lon }
      terrain = Globe.elevation(origin, true)
      drain(shapeGround(cruiseGeometry, false, terrain))
      return
    }
    const ready = !accelerated && approach?.ready
    landingArea = !!(
      ready &&
      approach.code === s.target?.code &&
      approach.quality === prefs.state.quality &&
      distance(point, ready.origin) < 17800
    )
    if (!landingArea) art.reset()
    const next = landingArea ? ready : drain(prepare(point, accelerated, prefs.state.quality))
    approach = null
    if (tile) {
      scene.remove(tile)
      dispose(tile)
    }
    ;({ tile, origin, fast, terrain, labels, cities, buildings, runways, cruiseGeometry } = next)
    scene.add(tile)
    if (next.light) {
      const [x, y, z] = next.light
      sun.target.position.set(x, y, z)
      sun.position.set(x + 10600, y + (dusk ? 4200 : 9100), z - 7970)
    }
  }
  function update(cam) {
    const accelerated = s.rate >= 64
    const radius = accelerated ? 63500 : landingArea ? 18000 : 12900
    if (!origin || fast !== accelerated || distance(s, origin) > radius) build(s, accelerated)
    else if (accelerated) prepareApproach()
    const pos = local(origin, s)
    if (collision(pos) && !s.done) s.finish(false, '撞上建筑 · 请拉起机头或绕行')
    scene.fog.density =
      (night ? 0.000049 : wet ? 0.000116 : snow ? 0.000087 : 0.000061) / (1 + s.alt / 9300)
    art.update(s.time)
    if (tile?.userData.animate) tile.userData.animate(s.time)
    shader.uniforms.t.value = s.time
    sky.position.copy(cam.position)
    clouds.position.set(pos.x * 0.56, 0, pos.z * 0.56)
    clouds.visible = !accelerated
    return pos
  }
  build(s, false)
  return {
    update,
    groundAt,
    get origin() {
      return origin
    },
    get shadow() {
      return !night && !wet && prefs.state.quality !== 'low'
    },
    get shadowTile() {
      return tile
    },
    get labels() {
      return labels
    },
    get terrain() {
      return terrain
    },
    get cities() {
      return cities
    },
    get runways() {
      return runways
    },
  }
}
