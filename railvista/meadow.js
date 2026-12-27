/* Packed roadside meadow. One shadow-receiving draw for hundreds of clumps.
   Local blade sway is sampled in world coordinates; it stays continuous when
   a section is streamed or reloaded. Photo mode stops the wind as well. */
window.Meadow = (() => {
  const { T, shared, pose, color, vec } = Forge
  const { rng, tau, clamp, smooth, TILE } = Rail
  const time = { value: 0 }
  function grassGeometry() {
    const r = rng(90127),
      xyz = [],
      uv = [],
      normals = [],
      colors = [],
      idx = []
    for (let j = 0; j < 29; j++) {
      const yaw = tau * r(),
        u = Math.cos(yaw),
        v = Math.sin(yaw)
      const x = (r() - 0.5) * 1.27,
        z = (r() - 0.5) * 1.27
      const h = 0.33 + 0.72 * r() ** 1.38,
        w = (0.013 + 0.023 * r()) * Math.min(h + 0.48, 1)
      const lean = (0.07 + 0.31 * r()) * h,
        red = 0.68 + r() * 0.55,
        k = xyz.length / 3
      // Two triangles at the root and a tapered tip. Taller stalks
      // bend more; tangents remain consistent after instancing.
      for (const [side, height] of [
        [-1, -0.16],
        [1, -0.16],
        [-0.54, 0.54],
        [0.54, 0.54],
        [0, 1],
      ]) {
        const offset = w * side,
          bend = height * height * lean
        xyz.push(x + u * offset + v * bend, h * height, z + v * offset - u * bend)
        normals.push(0.4 * v, 0.78 + height * 0.24, -0.4 * u)
        uv.push(side, height)
        const shade = 0.18 + height * 0.85
        colors.push(red * shade, shade, shade * 0.78)
      }
      idx.push(k, k + 2, k + 3, k, k + 3, k + 1, k + 2, k + 4, k + 3)
    }
    return geometry(xyz, uv, normals, colors, idx)
  }
  function geometry(xyz, uv, normals, colors, idx) {
    const g = new T.BufferGeometry()
    for (const [name, buf, n] of [
      ['position', xyz, 3],
      ['color', colors, 3],
      ['normal', normals, 3],
      ['uv', uv, 2],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(buf, n))
    g.setIndex(idx)
    return g
  }
  function flowers() {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const pen = c.getContext('2d'),
      r = rng(2294)
    for (let i = 0; i < 64; i++) {
      const x = r() * 238 + 9,
        y = r() ** 1.35 * 127 + 10,
        bend = r() * 47 - 21
      const dim = 85 + r() * 77
      pen.strokeStyle = 'rgb(' + [dim * 0.8, dim, dim * 0.4] + ')'
      pen.lineWidth = 1.3
      pen.beginPath()
      pen.moveTo(x, 264)
      pen.quadraticCurveTo(x + 4, y + 33, x + bend, y)
      pen.stroke()
      for (let j = 0; j < 8; j++) {
        const t = r() * 0.65 + 0.12,
          d = j % 2 === 0 ? 1 : -1
        pen.fillStyle = pen.strokeStyle
        pen.beginPath()
        pen.ellipse(x + bend * t * t + d * 3, 267 * (1 - t) + t * y, 8, 2.05, -0.9 * d, 0, tau)
        pen.fill()
      }
      for (let j = 0; j < 9; j++) {
        const shade = 192 + r() * 63,
          cx = x + bend + (r() - 0.5) * 16,
          cy = y + r() * 24
        pen.fillStyle = 'rgb(' + [shade, shade, shade] + ')'
        pen.beginPath()
        pen.ellipse(cx, cy, 1.55 + r() * 2.2, 1.6 + r() * 1.9, 0, 0, tau)
        pen.fill()
      }
    }
    const texture = new T.CanvasTexture(c)
    texture.anisotropy = 2
    return texture
  }
  function meadowMaterial(flower) {
    const mat = new T.MeshLambertMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      map: flower ? flowers() : null,
      alphaTest: flower ? 0.4 : 0,
      alphaToCoverage: flower,
    })
    mat.customProgramCacheKey = () => (flower ? 'flower.c' : 'grasses.c')
    mat.onBeforeCompile = (s) => {
      s.uniforms.windMeadow = time
      Object.assign(s.uniforms, RailSurface.lit)
      s.vertexShader =
        'uniform float windMeadow;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          float side=instanceMatrix[3].x*.36+instanceMatrix[3].z*.74;
          float wind=.38*sin(side*1.42+windMeadow*1.87)+.61*cos(side*.67+windMeadow*.83);
          transformed.x+=max(0.,position.y)*wind*.142;
        `,
        )
      s.fragmentShader =
        'uniform vec3 sunAxis; uniform vec4 rainDusk;\n' +
        s.fragmentShader
          .replace(
            '#include <normal_fragment_begin>',
            `
          #include <normal_fragment_begin>
          normal*=faceDirection;
        `,
          )
          .replace(
            '#include <opaque_fragment>',
            `
          vec3 lightDir=mat3(viewMatrix)*sunAxis;
          float gold=smoothstep(.45,1.,dot(normalize(vViewPosition),lightDir));
          float amber=smoothstep(.68,1.,dot(normalize(vViewPosition),-lightDir));
          outgoingLight+=diffuseColor.rgb*(.104+.36*gold+1.07*amber)*(1.-rainDusk.y)*vec3(1.18,.92,.65);
          #include <opaque_fragment>
        `,
          )
    }
    return mat
  }
  function bloomGeometry() {
    const xyz = [],
      uv = [],
      norm = [],
      col = [],
      idx = []
    for (let i = 0; i < 3; i++) {
      const a = (Math.PI * i) / 3,
        k = i * 4
      for (const [x, y] of [
        [-1, 0],
        [1, 0],
        [1, 1],
        [-1, 1],
      ]) {
        xyz.push(0.77 * x * Math.cos(a), y - 0.14, 0.77 * x * Math.sin(a) + y * 0.128)
        norm.push(0.28 * x, 0.94, y * 0.11)
        uv.push((x + 1) * 0.5, y)
        const h = 0.39 + 0.88 * y
        col.push(h, h, h)
      }
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
    return geometry(xyz, uv, norm, col, idx)
  }
  const g = shared('meadow.tuft', grassGeometry),
    grass = shared('meadow.grass', () => meadowMaterial(false))
  const f = shared('meadow.bloom', bloomGeometry),
    blossom = shared('meadow.flower', () => meadowMaterial(true))
  function plant(c, line, ground, point) {
    if (!c.fine || c.snow || c.kind === 'tunnel') return
    const { d, route, plants: batch } = c,
      dry = route.biome === 'desert'
    const random = rng(17711 + route.seed * 318 + 23 * c.id)
    const bank = c.kind === 'station' ? 15.71 : 5.89
    const number = dry
      ? 294
      : c.kind === 'bridge'
        ? 535
        : c.kind === 'station'
          ? 1280
          : c.quality === 'high'
            ? 2980
            : 2030
    const plain = route.id === 'wuguang' || route.id === 'hada'
    const olive = new T.Color(dry ? 0xaa883c : route.biome === 'amber' ? 0x9d792a : 0x60752d)
    for (let i = 0; i < number; i++) {
      const side = random() > 0.5 ? 1 : -1
      const s = d + TILE * random(),
        x = side * (bank + random() ** 1.84 * (dry ? 20 : 12.3))
      const h = ground(line, s, x)
      if (
        h < -15.57 ||
        h < line.elev(s) - 6 ||
        c.built.some((k) => Math.abs(k.s - s) < k.r && Math.abs(k.x - x) < k.r)
      )
        continue
      const loc = point(line, s, x),
        sway = 0.5 + 0.26 * Math.sin(s * 0.038 + x * 0.112) + 0.21 * Math.sin(s * 0.251 + x * 0.895)
      const w = 1.22 + random() * 0.99
      const size = (0.32 + random() * 0.37 + 0.28 * sway) * (dry ? 0.59 : 1)
      const green = olive.clone().lerp(color(0xd3a75c), Math.max(0, sway * 1.04 - 0.33) * random())
      green.multiplyScalar(0.6 + random() * 0.8)
      batch.add(g, green, pose(loc.x, h - 0.03, loc.z, w, size, w, 0, random() * tau), grass)
    }
    if (dry || c.kind === 'bridge') return
    const rape = route.biome === 'mist' || route.id === 'wuguang'
    // Weave herbaceous bands through the grassy verge; perspective reduces
    // these clumps to flecks of colour in wider shots.
    for (let i = 0; i < (plain ? 126 : 65); i++) {
      const s0 = d + random() * 155
      const x0 = bank + 1.4 + random() * (plain ? 16 : 10.1)
      const side = random() > 0.5 ? 1 : -1
      const bloom = rape
        ? random() < 0.95
          ? 0xffd53c
          : 0xfff9d7
        : random() > 0.28
          ? route.flower
          : 0xede8c5
      const height = (0.359 + random() * 0.48) * (rape ? 1.17 : 1)
      for (let j = 0; j < 17; j++) {
        const s = s0 + random() * 5.6,
          x = (x0 + random() * 2.9 - 1.45) * side
        const h = ground(line, s, x)
        if (h < -15.51 || h < line.elev(s) - 5) continue
        const loc = point(line, s, x),
          w = 0.83 + random() * 0.88
        batch.add(
          f,
          color(bloom, 0.71 + random() * 0.74),
          pose(loc.x, h, loc.z, w, height * (0.82 + random() * 0.42), w, 0, random() * 3),
          blossom,
        )
      }
    }
  }
  return { plant, time }
})()
