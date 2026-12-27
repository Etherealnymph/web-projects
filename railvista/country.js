/* Track-aligned relief, stone spires and hand-built scenery grouped into
   independently recyclable sections. Static content is deterministic per route. */
window.Countryside = (() => {
  const {
    T,
    pi,
    vec,
    loc,
    add,
    group,
    shared,
    color,
    lambert,
    Build,
    Scatter,
    cube,
    pose,
    object,
    surface,
    place,
    solid,
    body,
    lit,
    bulbs,
    dispose,
  } = Forge
  const { STEP, TILE, LANE, clamp, rng, mod, tau, mix, smooth } = Rail
  const TWO = [-1, 1],
    WATER = -15.8
  function fieldPoint(line, s, x, y = 0) {
    const shift = clamp(x, -82, 82)
    const p = line.point(s, shift, y)
    p.x += x - shift
    return p
  }
  function floor(line, s, x) {
    const id = line.route.biome,
      offset = Math.abs(x),
      at = mod(s, STEP)
    const y = line.elev(s),
      wobble = Math.sin(s * 0.021) * 0.42 + Math.cos(x * 0.061 - s * 0.016) * 0.34
    const span = line.section(s)
    const delta = Math.max(span.bridge - at, at - span.bank)
    const river = smooth((78 - delta + Math.sin(x * 0.022) * 58 + wobble * 12) / 129)
    const tunnel = smooth(Math.min(at - span.mouth + 68, span.exit + 66 - at) / 94)
    const rim = smooth((offset - 6) / 56)
    if (offset < 5.77) return mix(y - 1.14, WATER - 4, river)
    const remote = smooth((offset - 41) / 189)
    const range = {
      mist: 38,
      sea: 17,
      delta: 4,
      grass: 32,
      desert: 36,
      alpine: 115,
      amber: 64,
      city: 3,
    }[id]
    let hills =
      0.6 +
      0.4 * Math.sin(s * 0.018 + x * 0.011) +
      0.3 * Math.cos(s * 0.034 - x * 0.032) +
      wobble * 0.18
    const flank = smooth((offset - 7.74) / 12)
    const bevel = smooth((offset - 5.67) / 4.1)
    const verge = -1.32 - bevel * 0.75
    let land = y + verge + rim * (wobble * 2 - 0.49) + remote * hills * range
    // An estuary runs parallel to the track; the viaduct crosses a tributary.
    if (id === 'sea') {
      if (x < 0) land = mix(land, WATER - 4, smooth((offset - 12 + 6 * wobble) / 24))
      if (x > 0) land -= 16 * remote * smooth((offset - 170) / 60)
    }
    if (id === 'delta' || id === 'city') {
      if (x < 0)
        land = mix(land, WATER - 3, smooth((offset - (id === 'city' ? 40 : 27) + wobble * 12) / 22))
      if (id === 'delta' && x > 0) land -= 20 * remote * smooth((offset - 115) / 29)
    }
    if (id === 'mist' && x < 0)
      land -= 18 * smooth((offset - 68) / 74) * (1 - smooth((offset - 186) / 90))
    const mountain = flank * tunnel * (14 + 14 * rim + 18 * remote + 6 * wobble)
    land += mountain
    if (id === 'desert') land += 4 * rim * wobble
    if (id === 'grass') land += 3 * rim * Math.sin(x * 0.03 + s * 0.029)
    if ((at > STEP - 302 || at < 104) && x > 0 && x < 42)
      land = mix(y - 1.23, land, smooth((x - 27) / 15))
    const stream =
      river * (1 - smooth((offset - (id === 'sea' ? 274 : 62)) / (id === 'sea' ? 145 : 132)))
    let result = mix(land, WATER - 4.71 + Math.min(0, wobble), stream)
    if (line.route.id === 'jingzhang' && x > 20) {
      const band = 1 - smooth(Math.abs(x - Corridors.wallSide(s)) / 53)
      result = Math.max(
        result,
        mix(result, 22 + 13.41 * Math.sin(0.014 * s) + 7.392 * Math.cos(0.029 * s), band),
      )
    }
    if (id === 'city' && x < -147) result = mix(result, -3 + 4 * wobble, smooth((-x - 147) / 51))
    if (line.route.id === 'hada' && offset > 15)
      result = mix(
        result,
        land - remote * hills * range * 0.91,
        smooth((offset - 15) / 31) * (1 - stream),
      )
    return result
  }
  const area = [
    0, 4.4, 5.75, 7.7, 10, 13, 18, 24, 32, 40, 50, 65, 79, 99, 121, 147, 180, 217, 257, 315, 385,
    460,
  ]
  function terrain(c) {
    const { line, route, parent, detail, d, snow } = c
    const color1 = new T.Color(snow ? 0xe1ecec : route.ground)
    const color2 = new T.Color(snow ? 0x9eb0c1 : route.stone)
    const bank = new T.Color(snow ? 0xbcd0df : route.biome === 'sea' ? 0xe2c798 : 0xac9b75)
    const layer = new T.Color()
    const at = [
      ...area
        .slice(1)
        .reverse()
        .map((x) => -x),
      ...area,
    ]
    const g = surface(
      parent,
      at.length - 1,
      detail ? 32 : 16,
      (_, t, i) => {
        const s = d + t * TILE,
          x = at[i],
          p = fieldPoint(line, s, x)
        const h = floor(line, s, x)
        const high = smooth((h - p.y - 3) / 27),
          shore = 1 - smooth((h - WATER) / 4.24)
        const a =
          0.88 +
          Math.cos(x * 0.096 + s * 0.052) * 0.075 +
          Math.cos(s * 0.157 + x * 0.115) * 0.087 +
          Math.sin(x * 0.11 + s * 0.062) * 0.069
        layer
          .copy(color1)
          .lerp(color2, high * 0.69)
          .lerp(bank, shore)
          .multiplyScalar(a)
        if (Math.abs(x) < 7) layer.multiplyScalar(0.59)
        p.color = layer
        p.y = h
        return p
      },
      shared('valleySurface', () => {
        const m = lambert()
        m.onBeforeCompile = (shader) => {
          shader.uniforms.coverMap = { value: RailSurface.moss }
          shader.uniforms.patternNoise = { value: Biome.grain }
          shader.vertexShader =
            'varying vec3 field;\n' +
            shader.vertexShader.replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\n field=position+modelMatrix[3].xyz;',
            )
          shader.fragmentShader =
            'uniform sampler2D coverMap, patternNoise; varying vec3 field;\n' +
            shader.fragmentShader.replace(
              '#include <color_fragment>',
              `#include <color_fragment>
          vec2 patternXZ=field.xz*.095;
          float noise=.5+.24*cos(patternXZ.x+sin(patternXZ.y))+.21*sin(patternXZ.y*.93+patternXZ.x*.7);
          float detail=1.-smoothstep(.15,1.5,length(fwidth(field.xz)));
          float fleck=fract(sin(dot(floor(field.xz*3.62),vec2(31.85,69.31)))*25482.26);
          vec3 hazeTex=texture2D(patternNoise,field.xz*.016).rgb;
          vec3 grass=texture2D(patternNoise,field.xz*.185).rgb;
          diffuseColor.rgb*=(.37+.31*noise+detail*(fleck-.5)*.07+.32*hazeTex.g+.28*hazeTex.r+.26*grass.b);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.043,.11,.046),.27*smoothstep(.52,.83,hazeTex.r));
          vec3 cover=texture2D(coverMap, field.xz*.278+vec2(.02*hazeTex.r,.026*hazeTex.g)).rgb;
          vec3 fringe=texture2D(coverMap, field.xz*.082+grass.g*.012).rgb;
          float soils=clamp(cover.r*1.85+cover.g*1.1-.21,.28,1.95);
          float coverFade=1.-smoothstep(96.,670.,length(vViewPosition));
          float avoidSnow=1.-smoothstep(.2,.62,diffuseColor.b);
          diffuseColor.rgb*=mix(1.,soils*(.44+1.38*fringe.r),coverFade*avoidSnow);
          float thicket=smoothstep(.392,.712,hazeTex.g*.45+hazeTex.r*.6+grass.g*.24);
          diffuseColor.rgb*=mix(vec3(.92,.99,.95),vec3(.54,.714,.59),thicket*avoidSnow);
          diffuseColor.rgb*=.66+.42*grass.g+.31*grass.b;
          diffuseColor.rgb*=mix(vec3(.97,.97,.93),vec3(.54,.66,.52),smoothstep(.16,.93,hazeTex.g)*avoidSnow);
          float sand=1.-smoothstep(-15.75,-14.1,field.y);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.53,.487,.32),sand*.63);
        `,
            )
        }
        return m
      }),
    )
    g.receiveShadow = true
    // Densely sampled near-bank rocks break up the edge without a transparent overlay.
    const r = rng(c.id * 163 + 275)
    if (detail)
      for (let i = 0; i < 110; i++) {
        const x = (r() - 0.5) * 217,
          s = d + r() * TILE
        const y = floor(line, s, x)
        if (y < WATER - 2.6 || y > WATER + 4) continue
        const p = fieldPoint(line, s, x)
        c.forest.tuft(
          color(route.stone, 0.69 + 0.59 * r()),
          p.x,
          y + 0.3,
          p.z,
          1 + r() * 3,
          0.89 + r() * 2.1,
          1.4 + r() * 3,
          r() * 4,
        )
      }
  }
  function mountain(id, shape) {
    return shared('ridge' + id + shape, () => {
      const rows = 28,
        cols = 30,
        index = [],
        pos = [],
        col = []
      const r = rng(623 + shape * 104)
      const mesa = id === 'desert',
        alpine = id === 'alpine' || id === 'grass',
        karst = id === 'mist'
      const stone = new T.Color(mesa ? 0xbb6231 : alpine ? 0x7c8992 : 0x85806a)
      const moss = new T.Color(mesa ? 0xde9761 : id === 'amber' ? 0xa24d27 : 0x456637)
      const snow = new T.Color(0xe8eff0)
      const n = new T.Color()
      for (let i = 0; i <= rows; i++) {
        const h = i / rows
        for (let j = 0; j < cols; j++) {
          const a = (j * tau) / cols
          const fac =
            0.84 +
            0.09 * Math.sin(7 * a + h * 3 + shape) +
            0.091 * Math.sin(4 * a - h) +
            0.064 * Math.cos(a * 11 + h * 2)
          const crown = karst
            ? Math.pow(1 - h, 0.5) * (0.87 + 0.13 * Math.cos(h * 5 + 0.82))
            : mesa
              ? Math.pow(1 - h, 0.11)
              : Math.pow(1 - h, 0.76)
          const seam =
            1 + 0.042 * Math.sin(2 * a - 1.78 * h + shape) + 0.025 * Math.sin(14 * a + 5.37 * h)
          const w = crown * fac * seam * (0.94 + 0.12 * r())
          const ratio =
            0.99 + (1 - h) * (0.085 * Math.sin(a * 3 + shape) + 0.048 * Math.cos(7 * a + h * 8))
          const x = Math.cos(a) * w + h * 0.21 * Math.cos(shape),
            z = Math.sin(a) * w + h * 0.127 * Math.sin(1.32 * shape)
          pos.push(x, i === rows ? 0.997 : h * ratio, z)
          let cover = 0.46 + 0.38 * Math.cos(a * 6 + h * 2) + 0.37 * r()
          if (karst) cover += Math.max(0, h - 0.61) * 1.96
          if (mesa) cover = 0.56 + 0.27 * Math.sin(h * 41)
          n.copy(stone).lerp(moss, clamp(cover, 0, 1))
          if (alpine) n.lerp(snow, smooth((h - 0.563 + 0.12 * r()) / 0.136))
          n.multiplyScalar(0.7 + 0.4 * r())
          col.push(n.r, n.g, n.b)
          if (i < rows) {
            const a = i * cols + j,
              b = i * cols + ((j + 1) % cols)
            index.push(a, a + cols, b, b, a + cols, b + cols)
          }
        }
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
      g.setIndex(index)
      g.computeVertexNormals()
      return g
    })
  }

  function spires(c) {
    const { line, route, random: r, d, parent } = c
    const id = route.biome
    const group1 = group(parent)
    for (const side of TWO) {
      const alpine = id === 'alpine',
        cliff = id === 'mist',
        sea = id === 'sea'
      if ((id === 'city' || id === 'delta') && side < 0) continue
      const count = cliff ? 5 : 2
      for (let j = 0; j < count; j++) {
        const far = j > 1
        const x = (far ? 595 + r() * 330 : 273 + r() * 325) * side
        const s = d + r() * TILE
        const p = fieldPoint(line, s, x)
        const g = mountain(id, Math.floor(r() * 5))
        let height = cliff
          ? 72 + r() * 134
          : alpine
            ? 148 + r() * 272
            : id === 'desert'
              ? 68 + r() * 130
              : 51 + r() * 112
        const width = cliff ? 80 + r() * 84 : alpine ? 236 + r() * 178 : 135 + r() * 190
        if (sea && side < 0) {
          if (r() < 0.49) continue
          height = 51 + r() * 51
          p.x -= 276
        }
        if (id === 'grass') p.x += side * 218
        if (id === 'city' || id === 'delta') p.x += side * 310
        const m = object(group1, g, Biome.mountainMaterial(id), p.x, WATER - 14, p.z, false)
        const w = Math.min(width, Math.abs(x) * 0.719)
        m.scale.set(w, height + 21, w * (0.76 + r() * 0.45))
        m.rotation.y = r() * tau
      }
    }
  }

  function tree(c, s, x, height, seed, low = false, rootHeight) {
    const { forest: f, route: id, line, snow } = c
    const p = fieldPoint(line, s, x)
    p.y = rootHeight ?? floor(line, s, x)
    const { x: xx, y, z } = p,
      biome = id.biome
    if (y < WATER + 0.45) return
    const fir = snow || biome === 'alpine' || (id.id === 'grass' && seed() > 0.59)
    if (fir) {
      Woodland.spruce(c, p, height, seed, low)
      return
    }
    if (biome === 'sea' && Math.abs(x) < 92 && seed() < (id.id === 'hainan' ? 0.86 : 0.36)) {
      Woodland.palm(c, p, height, seed)
      return
    }
    const scale = height
    const summer = seed() > 0.52 ? id.leaf : id.light
    let leaf = color(summer, 0.67 + seed() * 0.39)
    if (biome === 'delta' && seed() > 0.61) leaf.set(seed() < 0.55 ? 0xffafb2 : 0xfde3d8)
    if (biome === 'amber' && seed() > 0.56) leaf.set(seed() < 0.63 ? 0xb82d1c : 0xffb62c)
    const trunk = biome === 'delta' ? 0x675744 : 0x564033
    if (low) {
      f.pine(
        trunk,
        xx,
        y + scale * 0.199 - 0.39,
        z,
        scale * 0.031,
        scale * 0.696,
        scale * 0.031,
        seed() * 3,
        5,
        0.54,
      )
      Biome.leaf(
        f,
        leaf,
        xx,
        y + 0.526 * scale,
        z,
        0.57 * scale,
        0.594 * scale,
        0.57 * scale,
        seed() * 3.14,
        2,
      )
      return
    }
    f.pine(
      trunk,
      xx,
      y + scale * 0.265 - 0.24,
      z,
      scale * 0.026,
      scale * 0.706,
      scale * 0.026,
      seed() * 3,
      6,
      0.52,
    )

    const wide = 0.24 + seed() * 0.14
    const count = Math.abs(x) < 57 ? 9 : 6
    for (let n = 0; n < count; n++) {
      const a = n * 2.426 + seed() * 0.37
      const radius = n < count - 1 ? height * wide * (0.5 + seed() * 0.51) : 0
      const h = height * (n === count - 1 ? 0.874 : 0.44 + seed() * 0.368)
      const w = scale * wide * (0.63 + seed() * 0.29)
      const moss = color(leaf, 0.49 + (h / height) * 0.81 + seed() * 0.46)
      if (n < count - 1 && Math.abs(x) < 52) {
        const u = vec(xx, y + scale * 0.31, z),
          top = vec(xx + Math.sin(a) * radius, y + h, z + Math.cos(a) * radius)
        const mid = u.clone().lerp(top, 0.52)
        mid.x += 0.31 * Math.sin(n * 0.74)
        f.pole(trunk, u, mid, 0.018 * scale)
        f.pole(trunk, mid, top, 0.01 * scale)
      }
      Biome.leaf(
        f,
        moss,
        xx + Math.sin(a) * radius,
        y + h,
        z + Math.cos(a) * radius,
        w * 1.475,
        w * 1.27,
        w * 1.42,
        a,
        c.fine && Math.abs(x) < 48 ? 4 : 3,
      )
    }
  }
  // Small interlocking crowns grow along contour bands instead of the
  // uniformly spaced, isolated trunks that read as dots on distant hills.
  function copses(c) {
    const { line, d, id, route, forest: f } = c
    const r = rng(id * 10429 + route.seed * 37 + 15047)
    const count = c.quality === 'low' ? 12 : route.biome === 'mist' ? 41 : 24
    const wetland = route.biome === 'delta' || route.biome === 'sea'
    if (c.snow) return
    for (let j = 0; j < count; j++) {
      const sign = r() < 0.5 ? -1 : 1
      const start = d + r() * TILE
      const x0 = sign * (wetland ? 63 + 143 * r() : 49 + 164 * r())
      const cast = r() * tau
      const size = 4.6 + r() * 5.2
      const primary = r() < 0.49 ? route.leaf : route.ground
      const base = color(primary, 0.69 + r() * 0.24)
      for (let k = 0; k < 11; k++) {
        const angle = cast + 2.37 * k,
          radius = 4.45 * Math.sqrt(k)
        const x = x0 + radius * Math.cos(angle)
        const s = start + radius * 1.6 * Math.sin(angle)
        const y = floor(line, s, x)
        if (y < WATER + 0.62 || Math.abs(x) < 36 || (c.kind === 'station' && Math.abs(x) < 55))
          continue
        if (
          Corridors.avoid(c, s, x) ||
          c.built.some((w) => Math.abs(s - w.s) < w.r && Math.abs(x - w.x) < w.r)
        )
          continue
        const u = fieldPoint(line, s, x)
        const h = size * (0.447 + r() * 0.694)
        const moss = color(base, 0.684 + 0.414 * r() + 0.179 * Math.cos(cast))
        Biome.leaf(f, moss, u.x, y + h * 0.368, u.z, h * 0.903, h * 0.813, h * 0.878, angle, 2)
      }
    }
  }
  function foliage(c) {
    const { line, d, route, detail, fine, kind, forest: f, blocks: b } = c
    const r = rng(c.id * 107 + line.route.seed * 576)
    const bare = route.biome === 'desert',
      alpine = route.biome === 'alpine'
    const sparse = route.biome === 'grass' || bare
    const density = bare ? 26 : sparse ? 84 : route.biome === 'city' ? 64 : alpine ? 401 : 256
    for (let i = 0; i < density; i++) {
      const x = (r() < 0.5 ? -1 : 1) * ((route.biome === 'sea' ? 28 : 25) + r() ** 1.36 * 173)
      const s = d + r() * TILE
      if (
        (kind === 'station' && Math.abs(x) < 43) ||
        (kind === 'tunnel' && Math.abs(x) < 14) ||
        (kind === 'bridge' && Math.abs(x) < 43)
      )
        continue
      if (
        Corridors.avoid(c, s, x) ||
        c.built.some((k) => Math.abs(s - k.s) < k.r && Math.abs(x - k.x) < k.r)
      )
        continue
      const size = bare
        ? 1.24 + r() * 2
        : (3.05 + r() * (alpine ? 17 : 12.86)) * (0.852 + 0.28 * Math.sin(s * 0.083 + x * 0.037))
      const seed = rng((c.id + 241) * 383 + i * 949 + line.route.seed * 785)
      tree(c, s, x, size, seed, !detail || Math.abs(x) > 76 || bare)
    }
    if (!bare && !sparse && route.biome !== 'city' && !alpine) copses(c)
    if (!detail || kind === 'tunnel') return
    const n = fine ? 302 : 139
    for (let i = 0; i < n; i++) {
      const side = r() < 0.5 ? -1 : 1
      const s = d + r() * TILE
      const x = side * ((kind === 'station' ? 14 : 6.4) + r() ** 1.7 * 26)
      const y = floor(line, s, x)
      if (y < WATER + 0.05) continue
      const p = fieldPoint(line, s, x),
        size = 0.37 + r() * 1.18
      if (r() < 0.19 || bare) {
        f.tuft(
          color(route.stone, 0.69 + r() * 0.76),
          p.x,
          y + 0.083,
          p.z,
          size * 1.26,
          size * 0.61,
          size * 1.69,
          r() * 4,
        )
      } else {
        Biome.leaf(
          f,
          color(route.light, 0.491 + r() * 0.48),
          p.x,
          y + size * 0.16,
          p.z,
          size * 1.29,
          size * 0.93,
          size * 1.34,
          r() * 4,
        )
      }
    }
    Meadow.plant(c, line, floor, fieldPoint)
  }
  function village(c, s, x, variant = 0) {
    const { line, blocks: b, route, lights: l, random: r } = c
    if (Corridors.avoid(c, s, x)) return
    const p = fieldPoint(line, s, x),
      y = floor(line, s, x)
    if (y < WATER + 1 || y > 23) return
    const angle = -p.yaw + (variant === 1 ? 0.16 : 0),
      w = 6.8 + r() * 5.4,
      d = 7.81 + r() * 6.87
    const h = r() > 0.5 ? 6.6 : 3.53
    const ink = route.biome === 'delta' || route.biome === 'mist'
    const roof = c.snow ? 0xd5e3e6 : ink ? 0x384848 : variant === 2 ? 0x466469 : 0x964d32
    const paint = ink ? 0xf2eadd : variant === 1 ? 0xe7cf90 : 0xd79c65
    c.built.push({ s, x, r: Math.max(d, w) * 0.69 })
    function box(col, xx, yy, zz, wide, high, deep, zrot = 0, light = false) {
      const u = Math.cos(angle),
        v = Math.sin(angle)
      ;(light ? l : b).block(
        col,
        p.x + u * xx + v * zz,
        y + yy,
        p.z - v * xx + u * zz,
        wide,
        high,
        deep,
        angle,
        0,
        zrot,
      )
    }
    box(0x858379, 0, -2.28, 0, w + 0.42, 5.1, d + 0.4)
    box(paint, 0, h * 0.5, 0, w, h, d)
    for (let q of TWO) {
      box(roof, q * w * 0.286, h + 0.734, 0, w * 0.63, 0.61, d + 2.06, -q * 0.352)
      box(0x434643, q * w * 0.556, h + 0.4, 0, 0.31, 0.23, d + 2.28)
      box(0x644e3c, q * w * 0.483, h * 0.5, -d * 0.494, 0.28, h, 0.3)
      box(0x694731, q * (w * 0.5 + 0.055), 1.312, 0, 0.24, 2.64, 1.68)
      for (let k of TWO) {
        for (let j = 0; j < (h > 5 ? 2 : 1); j++) {
          box(0x38444b, q * (w * 0.5 + 0.105), 2 + j * 3, k * d * 0.29, 0.27, 1.78, 1.813)
          box(
            r() > 0.5 ? 0xffcd75 : 0xffeed8,
            q * (w * 0.5 + 0.173),
            2 + j * 3,
            k * d * 0.29,
            0.21,
            1.403,
            1.515,
            0,
            true,
          )
          box(0x52534c, q * (w * 0.5 + 0.3), 2 + j * 3, k * d * 0.29, 0.08, 1.406, 0.1)
        }
      }
      if (h > 5) {
        box(0x674433, q * w * 0.5, 3.4, 0, 1.81, 0.283, d + 0.66)
        box(0x5b3726, q * (w * 0.5 + 0.861), 4.33, 0, 0.16, 0.145, d + 0.53)
      }
    }
    box(roof, 0, h + 1.848, 0, 0.41, 0.441, d + 2.52)
    if (ink) {
      for (const side of TWO) {
        for (let i = 0; i < 3; i++) {
          const height = h + 1.473 + i * 0.574
          const width = w * (1.092 - 0.248 * i)
          const z = side * (d * 0.5 + 0.62)
          box(0xeee6d4, 0, height - 0.811, z, width, 1.693, 0.446)
          box(roof, 0, height + 0.113, z, width + 0.274, 0.257, 0.512)
        }
        for (let j = 0; j < 6; j++) {
          const span = j * 0.096 * w
          box(0x354146, side * span, h + 1.988 - span * 0.37, 0, 0.078, 0.081, d + 2.187)
        }
      }
    }
    box(0x746559, -1.58, h + 1.93, d * 0.26, 0.699, 2.651, 0.883)
  }
  function beacon(c, s, x) {
    const p = fieldPoint(c.line, s, x)
    const y = Math.max(WATER - 1, floor(c.line, s, x))
    const g = group(c.parent, p.x, y, p.z)
    const b = new Build(),
      l = new Build()
    b.gem(c.route.stone, 0, -0.63, 0, 18, 4.562, 14, 1.6, 1)
    for (let i = 0; i < 6; i++)
      b.cyl(i % 2 ? 0xde4334 : 0xf5efe4, 0, 5 + i * 4.58, 0, 5.4 - i * 0.487, 4.61, 'y', 16, 0.91)
    b.cyl(0x46545b, 0, 30.81, 0, 4.182, 1.029, 'y', 16)
    l.cyl(0xffeeb2, 0, 32.967, 0, 2.29, 3.28, 'y', 12)
    b.cyl(0xba3c2e, 0, 35.476, 0, 3.108, 2.86, 'y', 16, 0.119)
    b.cyl(0x434c4e, 0, 38.22, 0, 0.121, 3.911)
    b.bake(g)
    l.bake(g, lit, false)
  }
  function boat(c, s, x, wooden = false) {
    const { line, parent } = c,
      p = fieldPoint(line, s, x)
    if (floor(line, s, x) > WATER - 0.6) return
    const g = group(parent, p.x, WATER, p.z)
    g.rotation.y = 1.1 + c.random() * 1.6
    const b = new Build(),
      hull = wooden ? 0x78523c : 0x254657
    b.box(hull, 0, 0.29, 0, 2.31, 1.32, 9.439)
    b.box(0xf0c684, 0, 0.86, 0, 2.41, 0.195, 9.479)
    b.box(0xe5e5dd, 0, 0.183, -5.162, 2.221, 0.882, 1.98, 0.414)
    if (wooden) {
      b.box(0x715036, 0, 1.412, 0, 2.119, 1.706, 5.2)
      b.box(0x354843, 0, 2.38, 0, 3.794, 0.22, 6.17)
    } else {
      b.cyl(0x9c8a79, 0, 6.576, 0, 0.086, 12, 'y', 6)
      b.face(0xffedd9, vec(0.06, 11.92, -0.47), vec(0.06, 2.26, -0.47), vec(0.06, 2.26, -4.169))
      b.face(0xff975e, vec(0.063, 10.71, 0.15), vec(0.05, 2.019, 0.12), vec(0.06, 2.643, 4.131))
    }
    b.bake(g)
    c.moving.push((t) => {
      g.position.y = WATER + Math.sin(t * 1.32 + x) * 0.156
      g.rotation.z = 0.055 * Math.sin(t * 0.76 + s)
    })
  }

  // A desert watchtower and a pack train follow the dunes. Parts of
  // the caravan share one mesh; the whole group moves only on the flat bank.
  function caravan(c, at) {
    const x = -23,
      p = fieldPoint(c.line, at, x)
    const g = group(c.parent, p.x, p.y, p.z),
      b = new Build()
    g.rotation.y = -p.yaw
    for (let i = 0; i < 7; i++) {
      const z = i * 4.61 - 11,
        side = Math.sin(i) * 0.55
      const fur = [0xbd824b, 0xe1b576, 0x915635][i % 3]
      const y = floor(c.line, at - z, x + side) - p.y
      b.egg(fur, side, y + 1.44, z, 0.46, 0.579, 1.18, 8)
      for (const k of TWO) {
        b.egg(fur, side, y + 1.921, z + k * 0.48, 0.321, 0.52, 0.444, 8)
        for (const q of TWO) {
          const u = side + k * 0.246,
            v = z + q * 0.662
          const hoof = vec(u, y + 0.095, v + k * 0.18)
          const knee = vec(u, y + 0.683, v + 0.13)
          b.pipe(fur, vec(u, y + 1.56, v), knee, 0.103, 5)
          b.pipe(fur, knee, hoof, 0.081, 5)
          b.egg(0x442915, u, y + 0.076, hoof.z, 0.12, 0.093, 0.193, 5)
        }
        b.box(i % 2 ? 0x7b4331 : 0x386261, side + k * 0.454, y + 1.521, z, 0.231, 0.62, 0.72)
        b.box(0xe69843, side + k * 0.455, y + 1.51, z, 0.242, 0.117, 0.736)
      }
      b.pipe(fur, vec(side, y + 1.172, z - 0.737), vec(side, y + 2.263, z - 1.41), 0.204)
      b.egg(fur, side, y + 2.287, z - 1.493, 0.19, 0.236, 0.36, 8)
      b.egg(0x563520, side, y + 2.22, z - 1.788, 0.162, 0.137, 0.134, 6)
      b.pipe(0x7d512f, vec(side, y + 1.76, z + 0.906), vec(side, y + 0.952, z + 1.286), 0.049, 5)
      if (i > 0)
        b.pipe(
          0x63462f,
          vec(side, y + 2.26, z - 1.68),
          vec(Math.sin(i - 1) * 0.55, y + 1.75, z - 3.79),
          0.028,
          5,
        )
    }
    b.bake(g, body)
    c.built.push({ s: at, x, r: 18 })
    const baseline = g.position.clone()
    c.moving.push((t) => {
      const walk = Math.sin(t * 0.132)
      g.position.set(
        baseline.x + p.sn * walk * 2.09,
        baseline.y + Math.sin(t * 5) * 0.046,
        baseline.z - p.cs * walk * 2.09,
      )
    })
  }
  function riverside(c) {
    const { line, d, blocks: b, lights: l } = c
    const phase = mod(d, STEP)
    if (phase !== 160 && phase !== 320 && phase !== 960) return
    // Houses face the canal. Quays and descending steps keep the buildings
    // grounded where the bank falls away to water level.
    for (let i = 0; i < 8; i++) {
      const s = d + 13 + i * 17
      const x = 22.1 + 2 * Math.sin(i * 3.4 + c.id)
      const h = floor(line, s, x)
      if (h < WATER + 1.6) continue
      village(c, s, x, i % 3)
      const roadP = fieldPoint(line, s, 12.8)
      const y = floor(line, s, 12.8)
      b.block(0xa9a18d, roadP.x, y - 0.34, roadP.z, 4.39, 0.86, 17.66, -roadP.yaw)
      for (let q of TWO) {
        const p = fieldPoint(line, s + q * 4, 15.11)
        b.block(0x593922, p.x, y + 1.94, p.z, 0.102, 3.92, 0.1, -p.yaw)
        l.tuft(0xff7c43, p.x, y + 3.746, p.z, 0.451, 0.683, 0.45, 0, 1)
        b.block(0x9c3426, p.x, y + 3.01, p.z, 0.09, 0.44, 0.09)
      }
      const x2 = -16.3,
        lp = fieldPoint(line, s, x2),
        y2 = floor(line, s, x2)
      if (y2 > WATER + 3) {
        b.block(0x918776, lp.x, (y2 + WATER) / 2 - 1, lp.z, 4.86, y2 - WATER + 2.06, 18.7, -lp.yaw)
        for (let j = -1; j <= 1; j++) {
          const post = fieldPoint(line, s + j * 5.9, -18.29)
          b.block(0xc9c4b1, post.x, y2 + 0.57, post.z, 0.31, 1.24, 0.33, -post.yaw)
        }
        const edge = fieldPoint(line, s, -18.29)
        b.block(0xcdcbb9, edge.x, y2 + 0.906, edge.z, 0.17, 0.19, 18.49, -edge.yaw)
      }
      c.built.push({ s, x, r: 10 })
    }
  }
  function landmark(c) {
    const { line, d, parent, blocks: b, lights: l, route, point: P, random: r } = c
    const s = d + 66
    const phase = mod(d, STEP)
    if (route.id === 'grass') {
      for (let i = 0; i < 3; i++) {
        const x = (i % 2 ? -1 : 1) * (68 + r() * 144)
        const z = d + 31 + 47 * i
        const y = floor(line, z, x),
          p = fieldPoint(line, z, x)
        if (y < WATER + 2) continue
        const base = new Build(),
          blades = new Build()
        const g = group(parent, p.x, y, p.z)
        base.cyl(0xf3f1e3, 0, 24, 0, 1.426, 52, 'y', 10, 0.46)
        base.box(0xfff9f2, 0, 49, 0, 2.988, 2.64, 5.03)
        const spinner = group(g, 0, 49, 2.698)
        for (let j = 0; j < 3; j++) {
          const t = (tau * j) / 3
          blades.pipe(0xf7f0e2, vec(), vec(Math.sin(t) * 19.234, Math.cos(t) * 19.234, 0), 0.49, 6)
          blades.pipe(
            0xe76440,
            vec(Math.sin(t) * 18, Math.cos(t) * 18, 0),
            vec(Math.sin(t) * 19.29, Math.cos(t) * 19.29, 0),
            0.54,
            6,
          )
        }
        base.bake(g)
        blades.bake(spinner)
        c.moving.push((t) => (spinner.rotation.z = t * 0.648 + i * 1.368))
      }
    }
    const crossing = line.section(d)
    const stretch = Math.floor(mod(d, line.interval) / STEP)
    if (route.biome === 'sea' && phase === crossing.bridge && stretch % 3 !== 1)
      beacon(c, s, stretch % 3 ? -91 : -59)
    if (phase === crossing.bank && route.biome === 'mist' && stretch % 3 === 0) {
      // Tiered hilltop pavilion.
      const x = 74,
        p = fieldPoint(line, s, x),
        h = floor(line, s, x),
        g = group(parent, p.x, h - 0.12, p.z)
      const b = new Build()
      for (let i = 0; i < 5; i++) {
        const y = i * 4.873,
          w = 6.914 - i * 0.723
        b.cyl(0x923c24, 0, y + 2.627, 0, w * 0.66, 5.278, 'y', 8, 0.92)
        b.cyl(0xf5ddae, 0, y + 3.41, 0, w * 0.728, 0.71, 'y', 8)
        b.cyl(0x32484a, 0, y + 4.68, 0, w, 2.266, 'y', 8, 0.39)
        for (let j = 0; j < 8; j++) {
          const a = (j * tau) / 8
          b.cyl(
            0x722619,
            Math.sin(a) * w * 0.728,
            y + 2.14,
            Math.cos(a) * w * 0.728,
            0.139,
            4.32,
            'y',
            5,
          )
        }
      }
      b.cyl(0xf5b84a, 0, 27.51, 0, 1.126, 6.817, 'y', 8, 0.06)
      b.bake(g)
    }
    if (route.biome === 'desert' && phase === 320 && stretch % 3 === 0) {
      const x = -57,
        p = fieldPoint(line, s, x),
        h = floor(line, s, x)
      const g = group(parent, p.x, h - 0.41, p.z),
        b = new Build()
      b.cyl(0xbb754a, 0, 6.77, 0, 13, 16, 'y', 4, 0.53)
      b.box(0xb96d3e, 0, 15.417, 0, 9.548, 2.03, 9.39)
      for (let i = -2; i <= 2; i++)
        for (const side of TWO) {
          b.box(0xba7846, side * 4.034, 16.8, 1.943 * i, 1.16, 1.99, 1.2)
          b.box(0xbd7947, 1.943 * i, 16.8, side * 4.034, 1.16, 1.99, 1.2)
        }
      b.bake(g)
    }
    Corridors.build(c, floor, fieldPoint)
    if (
      route.biome === 'desert' &&
      c.detail &&
      phase === (c.line.kind(d - phase + 320) === 'field' ? 320 : 160)
    )
      caravan(c, d + 53)
    if (route.id === 'delta' && c.kind === 'field') riverside(c)
    if (route.id === 'grass' && c.detail && c.kind === 'field') {
      for (let i = 0; i < 24; i++) {
        const x = -21 - r() * 35,
          z = d + r() * 116,
          p = fieldPoint(line, z, x),
          y = floor(line, z, x)
        if (y < WATER + 0.4) continue
        b.tuft(0xf2ecdf, p.x, y + 0.68, p.z, 0.46, 0.58, 0.869, i * 0.68, 1)
        b.tuft(
          0x4a423c,
          p.x + Math.sin(i * 0.68) * 0.65,
          y + 0.72,
          p.z + Math.cos(i * 0.68) * 0.65,
          0.247,
          0.3,
          0.245,
        )
      }
    }
    if (c.kind === 'bridge')
      for (const q of TWO) {
        const x = q * (14 + r() * 47)
        boat(c, d + 38 + r() * 97, x, route.biome !== 'sea')
      }
    if (route.biome === 'sea' || route.biome === 'delta')
      boat(c, d + 54, -73, route.biome === 'delta')
    if (c.kind === 'station' || (c.kind === 'field' && phase !== 1120 && phase !== 160)) {
      if (route.biome !== 'desert' && route.biome !== 'city') {
        const houses = route.biome === 'delta' ? 11 : c.kind === 'station' ? 7 : 4
        for (let i = 0; i < houses; i++) {
          village(
            c,
            d + 12 + ((i * 37) % 137),
            (i % 2 ? 1 : -1) * (35 + Math.floor(i / 4) * 28 + r() * 11),
            i % 3,
          )
        }
      }
    }
  }
  function* build(root, trip, id, detail, fine, quality) {
    root.name = 'section-' + id
    const d = id * TILE,
      line = trip.track.localFrame(d + TILE * 0.5),
      route = trip.route,
      point = (s, x, y) => line.point(s, x, y)
    const ctx = {
      trip,
      line,
      route,
      d,
      id,
      parent: root,
      point,
      detail,
      fine,
      quality,
      built: [],
      moving: [],
      kind: line.kind(d + TILE / 2),
      random: rng(id * 373 + route.seed),
      snow: trip.snowCover,
      blocks: new Scatter(),
      lights: new Scatter(),
      plants: new Scatter(),
      forest: new Scatter(),
    }
    terrain(ctx)
    if (quality !== 'low' || id % 2 === 0) spires(ctx)
    yield
    landmark(ctx)
    yield
    foliage(ctx)
    yield
    RailWay.build(ctx)
    yield
    const shadows = quality !== 'low' && detail
    ctx.blocks.bake(root, shadows)
    ctx.forest.bake(root, shadows)
    const groundCover = ctx.plants.bake(root, false)
    for (const m of groundCover) {
      m.receiveShadow = true
      m.userData.verge = true
      m.userData.capacity = m.count
    }
    ctx.lights.bake(root, false, bulbs)
    return {
      root,
      id,
      cycle: line.originCycle,
      detail,
      fine,
      moving: ctx.moving,
      groundCover,
      stopBoard: ctx.stopBoard,
    }
  }
  class Tiles {
    constructor(parent, trip, quality) {
      this.group = group(parent)
      this.trip = trip
      this.quality = quality
      this.tiles = new Map()
      this.localEye = vec(0, 0, 0)
      this.queue = []
      this.job = null
      this.focus = NaN
    }
    cancel() {
      if (this.job) dispose(this.job.root)
      this.job = null
    }
    ensure(quick = false) {
      const q = this.quality,
        low = q === 'low',
        hi = q === 'high'
      const { track, d } = this.trip
      const center = Math.floor(d / TILE)
      // Rebase the light, water and rolling stock while inside a tunnel.
      // Each tile has a fixed local frame and only needs a parent translation.
      // In-progress construction continues uninterrupted.
      const drift = Math.abs(d - track.originCycle * Rail.PERIOD)
      if (
        (quick && !this.tiles.size) ||
        drift > Rail.PERIOD * 1.5 ||
        (drift >= Rail.PERIOD && Math.abs(mod(d, STEP) - track.section(d).mouth - 84) < 34)
      ) {
        track.originCycle = Math.round(d / Rail.PERIOD)
        for (const tile of this.tiles.values()) track.translation(tile.cycle, tile.root.position)
      }
      if (this.focus !== center) {
        this.cancel()
        this.focus = center
        const range = low ? 5 : hi ? 9 : 7
        this.queue = []
        for (let i = 0; i <= range; i++) {
          for (const id of i === 0 ? [center] : [center + i, center - i]) {
            const item = this.tiles.get(id)
            const detail = i <= (low ? 2 : 3),
              fine = !low && (i <= 1 || (i === 2 && (id > center || hi)))
            if (!item || (detail && !item.detail) || (fine && !item.fine))
              this.queue.push({ id, detail, fine })
          }
        }
        for (const [id, tile] of this.tiles) {
          if (Math.abs(id - center) > range + 1) {
            dispose(tile.root)
            this.tiles.delete(id)
          }
        }
      }
      // A replacement remains off-scene until it is complete, so the
      // previous LOD never disappears during construction. On first load or
      // an explicit jump, finish the entire visible range before drawing it.
      if (this.queue.length || this.job) {
        const start = performance.now()
        do {
          if (!this.job) {
            const { id, detail, fine } = this.queue.shift(),
              root = group()
            this.job = { root, parts: build(root, this.trip, id, detail, fine, q) }
          }
          const step = this.job.parts.next()
          if (step.done) {
            const tile = step.value
            const current = this.tiles.get(tile.id)
            if (current) dispose(current.root)
            track.translation(tile.cycle, tile.root.position)
            this.group.add(tile.root)
            this.tiles.set(tile.id, tile)
            this.job = null
          }
        } while ((this.queue.length || this.job) && (quick || performance.now() - start < 1.9))
      }
    }
    draw() {
      this.ensure()
      const t = this.trip.elapsed
      for (const tile of this.tiles.values()) {
        for (const fn of tile.moving) fn(t)
      }
    }
    // Positions in each batch are randomly distributed. Reducing its instance
    // count thins the distant verge evenly without rebuilding the geometry.
    detail(cam, cabHeight = 0) {
      for (const tile of this.tiles.values()) {
        // A character that becomes an eight-pixel blur in phone landscape
        // gets a larger face in the driving view. Anchor it to the pole and
        // keep both the driver reference point and the scoring zone fixed.
        const eye = this.localEye.subVectors(cam.position, tile.root.position)
        const board = tile.stopBoard
        if (board) {
          const dist = eye.distanceTo(board.position)
          const s = cabHeight
            ? clamp(
                (18 * dist * 2 * Math.tan((cam.fov * Math.PI) / 360)) / (1.198 * cabHeight),
                1,
                2.3,
              )
            : 1
          board.scale.set(s, s, 1)
          board.position.y = board.userData.height + (s - 1) * 0.599
        }
        for (const m of tile.groundCover) {
          const distance = eye.distanceTo(m.boundingSphere.center) - TILE * 0.5
          const fade = smooth(m.material.map ? (distance - 100) / 185 : (distance - 24) / 170)
          m.count = Math.round(m.userData.capacity * (1 - fade))
          m.visible = m.count > 0
        }
      }
    }
    clear() {
      this.cancel()
      for (const tile of this.tiles.values()) dispose(tile.root)
      this.tiles.clear()
      this.queue.length = 0
      this.focus = NaN
    }
  }
  return { Tiles, floor, WATER, tree }
})()
