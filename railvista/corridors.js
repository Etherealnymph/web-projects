/* Regional scenery. Each structure follows the same curved survey as the
   train. Locations are scenic compositions, not a survey of the real lines. */
window.Corridors = (() => {
  const {
    Build,
    Scatter,
    T,
    color,
    vec,
    group,
    shared,
    object,
    surface,
    pose,
    textBoard,
    pi,
    body,
  } = Forge
  const { TILE, STEP, mod, tau, mix, rng, clamp, smooth } = Rail
  const rock = 0x786e5f,
    stone = 0xb0a494,
    dark = 0x3e403d,
    rail = 0x59615e
  const inside = [-1, 1]
  function wallSide(s) {
    return 92 + 17 * Math.sin(s * 0.013) + 13 * Math.cos(s * 0.031)
  }
  function avoid(c, s, x) {
    const { route, kind } = c
    if (route.biome === 'city' && x > 34 && x < 52) return true
    switch (route.id) {
      case 'jingzhang':
        return Math.abs(wallSide(s) - x) < 14
      case 'wuguang':
      case 'hada':
      case 'hukun':
      case 'hefu':
        return kind === 'field' && x > 16 && x < 125
      case 'xicheng':
      case 'zhengyu':
      case 'chengkun':
        return x > 9 && x < 51
    }
    return false
  }
  function wall(c, F, P) {
    const { parent, line, d, detail } = c
    const b = new Build()
    const ledge = (at, x = 0, h = 0) => {
      const width = wallSide(at)
      const p = P(line, at, width + x)
      p.y = F(line, at, width) + 9.6 + 2.52 * Math.sin(at * 0.042) + h
      return p
    }
    const step = detail ? 4 : 8
    for (let j = 0; j < TILE / step; j++) {
      const at = d + step * j,
        q = at + step
      const along = (x, h, y, z, col) => b.beam(col, ledge(at, x, h), ledge(q, x, h), y, z)
      along(0, -6.573, 6.914, 13.55, stone)
      along(0, -1.05, 7.173, 0.512, rock)
      along(0, 0.14, 7.024, 0.42, 0xc4b696)
      for (const side of inside) {
        along(side * 3.192, 0.96, 0.655, 1.614, 0xac9a82)
        along(side * 3.197, 1.74, 0.815, 0.25, 0x6b685c)
        for (let k = 0; k < step; k += 2) {
          const p = ledge(at + 0.411 + k, 3.229 * side, 2.144)
          b.box(0xa99c88, p.x, p.y, p.z, 0.745, 0.869, 1.22, -p.yaw)
        }
      }
    }
    const at = d + 81
    const p = ledge(at)
    const g = group(parent, p.x, p.y, p.z)
    g.rotation.y = -p.yaw
    const tower = new Build(),
      roof = new Build()
    tower.box(0x8d8375, 0, -4.8, 0, 12.306, 17.621, 13.451)
    tower.box(0xb4a58b, 0, 6.05, 0, 11.251, 6.802, 12.176)
    for (const y of [3.57, 8.79, 9.477]) {
      tower.box(0x60594d, 0, y, 0, 12.101, 0.475, 12.691)
      tower.box(0xd2c6a8, 0, y + 0.297, 0, 11.874, 0.212, 12.633)
    }
    for (const q of inside) {
      for (let i = -1; i <= 1; i++) {
        const x = q * 5.656,
          z = i * 3.43
        tower.box(dark, x, 6.297, z, 0.159, 2.569, 1.636)
        tower.cyl(dark, x, 7.534, z, 0.816, 0.141, 'x', 12)
        tower.box(0x2e302f, i * 3.05, 6.281, q * 6.089, 1.339, 2.712, 0.167)
        tower.cyl(0x2e302f, i * 3.05, 7.604, q * 6.096, 0.66, 0.162, 'z', 12)
        if (detail)
          for (let k = -1; k <= 1; k++)
            tower.box(0x67655b, 5.786 * q, 6.589, z + 0.47 * k, 0.07, 2.795, 0.092)
      }
      for (let j = -3; j <= 3; j++) {
        tower.box(stone, 5.59 * q, 10.121, j * 1.861, 0.851, 1.316, 1.28)
        tower.box(stone, j * 1.792, 10.121, 5.906 * q, 1.203, 1.316, 0.797)
      }
      roof.box(0x434847, 1.817 * q, 13.247, 0, 4.72, 0.453, 8.57, 0, 0, -q * 0.452)
      roof.box(0x62635e, q * 3.924, 12.473, 0, 0.347, 0.496, 8.89)
      roof.box(0x834433, q * 3.536, 11.138, 0, 0.31, 2.472, 6.418)
    }
    roof.box(0xaa8264, 0, 11.22, 0, 6.91, 2.81, 6.04)
    roof.box(0x504f49, 0, 14.422, 0, 0.466, 0.56, 8.647)
    tower.bake(g, RailSurface.masonry)
    roof.bake(g, body)
    b.bake(parent, RailSurface.masonry)
  }
  function cable(c) {
    const { line, d, point: P, lights: l, blocks: b } = c
    const span = line.section(d),
      s = mod(d, STEP)
    const n = (span.bank - span.bridge) / TILE
    const k = (s - span.bridge) / TILE
    if (k !== 0 && (k !== n - 1 || n < 3)) return
    const t = d + (n < 3 ? TILE : k === 0 ? 103 : 57),
      h = n < 3 ? 46 : 61
    const p = P(t, 0, 0)
    const g = group(c.parent, p.x, p.y, p.z)
    g.rotation.y = -p.yaw
    const head = new Build(),
      ribs = new Build()
    const coat = 0xdfdfd8,
      cable = 0x889399,
      trim = 0xa93427
    head.box(0xa8b2ae, 0, -12.877, 0, 23.197, 17.91, 11.082)
    head.box(0xd6d6c2, 0, -4.104, 0, 21.231, 3.151, 10.49)
    head.box(coat, 0, 15.77, 0, 15.83, 3.957, 4.38)
    head.box(trim, 0, 15.347, 0, 16.23, 0.729, 4.597)
    for (const q of inside) {
      const strip = (color, a, b, w, v) =>
        head.beam(color, vec(q * a[0], a[1], 0), vec(q * b[0], b[1], 0), w, v)
      strip(coat, [9.74, -5], [8.135, 19.67], 3.978, 5.353)
      strip(coat, [8.21, 18.741], [1.202, h], 3.173, 4.752)
      strip(0xa6adad, [9.979, -4], [9.068, 20.478], 0.998, 5.79)
      strip(trim, [9.146, 18.74], [2.36, h], 0.43, 4.853)
      head.box(coat, q * 0.88, h - 0.518, 0, 3.85, 4.47, 4.92)
      const tip = P(t, q * 1.17, h + 2.12)
      l.tuft(0xff5d3e, tip.x, tip.y, tip.z, 0.328, 0.442, 0.338)
      for (const dir of inside) {
        for (let count = 0; count < 13; count++) {
          const u = count / 12
          const foot = P(t + dir * (23 + 65 * u), q * 6.346, -0.825)
          const x = 7.51 * (1 - u) + 1.918 * u
          const upper = P(t + dir * 2.101, q * x, 22.841 + u * (h - 25.226))
          ribs.pipe(count % 4 === 0 ? 0xe8e7cd : cable, foot, upper, 0.123, 5)
          const end = vec().lerpVectors(foot, upper, 0.075)
          ribs.pipe(trim, foot, end, 0.191, 6)
          l.tuft(
            count % 2 ? 0xffbf6b : 0x7ae9fa,
            foot.x,
            foot.y + 0.734,
            foot.z,
            0.161,
            0.133,
            0.228,
          )
        }
      }
    }
    head.bake(g, body)
    ribs.bake(c.parent, body, false)
  }
  // Mountain railway with a second maintenance gallery hewn into the rock.
  function cliff(c, F, P) {
    const { d, line, detail, blocks: b, parent } = c
    const canyon = c.route.id === 'chengkun'
    if (c.kind === 'station' || c.kind === 'tunnel') return
    const edge = (s) => 35.97 + 7.32 * Math.sin(s * 0.032) + 3.43 * Math.sin(s * 0.099)
    function bank(s, dx, dy) {
      const p = P(line, s, edge(s) + dx)
      p.y = line.elev(s) + dy + Math.sin(s * 0.017) * 1.82
      return p
    }
    const runs = detail ? 56 : 28
    surface(
      parent,
      24,
      runs,
      (_, t, i) => {
        const s = d + t * TILE,
          u = i / 24
        const h = 24 + 26 * (1 + Math.cos(s * 0.031)) * 0.64 + 31 * Math.sin(s * 0.01)
        const crest = 21.8 + 0.751 * h
        const dx =
          2.93 +
          u * u * 18 +
          7.3 * Math.sin(u * 5 + s * 0.088) +
          5.51 * Math.sin(u * 13 + s * 0.031)
        const broken =
          1.32 * Math.cos(s * 0.659 + 21 * u) +
          1.29 * Math.sin(s * 0.82 - 14 * u) +
          2.1 * Math.sin(u * 34 + 0.054 * s)
        const p = bank(
          s,
          dx + broken + u * 7.16,
          mix(-30, crest, Math.min(1, u * 1.31)) - smooth((u - 0.797) / 0.201) * 92,
        )
        const mulch = smooth((u - 0.63) / 0.24)
        p.color = color(
          canyon ? 0x9e866f : 0x999895,
          0.63 + 0.194 * Math.sin(s * 0.158 + 5.9 * u) + 0.19 * u + 0.064 * broken,
        )
        p.color.lerp(color(c.route.leaf, 0.79), mulch)
        return p
      },
      RailSurface.rock,
      true,
    )
    const rand = rng(c.id * 813 + 149)
    for (let i = 0; i < 37; i++) {
      const s = d + rand() * TILE
      const x = edge(s) + 2 + rand() * 5
      const centre = P(line, s, x)
      centre.y = F(line, s, x) + 0.613
      if (centre.y < -13) continue
      for (let n = 0; n < 4; n++) {
        Biome.leaf(
          c.forest,
          color(c.route.leaf, 0.62 + rand() * 0.64),
          centre.x + rand() * 3 - 1,
          centre.y + rand() * 2,
          centre.z + rand() * 4 - 2,
          3.112,
          2.8,
          3.14,
          rand() * 2 * pi,
          2,
        )
      }
    }
    const step = 8
    for (let i = 0; i < TILE; i += step) {
      const s = d + i,
        at = (xx, y) => bank(s, xx, y)
      const along = (x, y, w, h, tint) => b.pole(tint, at(x, y), bank(s + step, x, y), w, h)
      if (canyon) {
        along(-3, -0.275, 5.831, 0.731, 0x8c7762)
        along(-5.71, 0.948, 0.14, 0.161, rail)
        along(-5.71, 0.511, 0.072, 0.091, rail)
        b.pole(rail, at(-5.71, 0.118), at(-5.71, 1.001), 0.145)
        b.pole(0x666459, at(-0.31, -12), at(-5.08, -0.613), 0.635)
        b.pole(stone, at(-0.75, -28), at(-0.75, 0.066), 1.56)
      } else {
        const p = at(-3, 2.091)
        b.block(0x897d64, p.x, p.y, p.z, 0.489, 11.686, 1.094, -p.yaw)
        for (let k = 0; k < 6; k++) along(-3, k * 1.834 - 3.215, 0.414, 0.33, 0x8a806d)
      }
    }
  }
  function farm(c, F, P) {
    const { route, d, line, kind, detail, parent } = c
    if (!['field', 'station'].includes(kind) || c.snow) return
    const tea = route.id === 'hefu' || route.id === 'hukun',
      yellow = route.id === 'wuguang',
      grain = route.id === 'hada'
    const b = c.blocks
    const rnd = rng(c.id * 41 + route.seed + 951)
    const pitch = grain ? 9.5 : tea ? 3.6 : 7.244,
      n = grain ? 9 : tea ? 23 : 12
    const sides = grain && kind === 'field' ? inside : [1]
    const local = (s, x, h) => {
      const p = P(line, s, x)
      p.y = F(line, s, x) + h
      return p
    }
    for (const q of sides) {
      const start = kind === 'station' ? 52 : tea ? 17 : 11
      const r = route.id === 'hefu' ? 0.033 : 0.029
      const meadow = new Build()
      const segments = detail ? 32 : 16
      for (let j = 0; j < n; j++) {
        const lo = start + j * pitch,
          hi = lo + pitch
        const h = tea ? 0.614 : grain ? 0.274 : 0.264
        const shade = tea
          ? j % 2
            ? 0x447b2f
            : 0x5a8e36
          : yellow
            ? j % 4 === 1
              ? 0xedb324
              : 0xf1cc31
            : [0xb29c33, 0xb48832, 0xcdaf38, 0x83612d][Math.floor(j / 3) % 4]
        const p = (s, at, above) => {
          const bow = tea
            ? 3.718 * Math.sin(s * 0.036 + at * 0.027)
            : 1.453 * Math.sin(s * r + at * 0.015)
          return local(s, q * (at + bow), above)
        }
        for (let i = 0; i < segments; i++) {
          const s = d + (i * TILE) / segments,
            next = d + ((i + 1) * TILE) / segments
          const m = p(s, lo, h)
          if (m.y < -14.76 || m.y > line.elev(s) + 11) continue
          // Interpolate height on both edges of each row, including the
          // run of the bank leading into the bridge.
          const corn = color(shade, 0.839 + rnd() * 0.218)
          const border = tea ? 0.481 : 0.268
          const a = p(s, lo, h),
            d1 = p(s, hi - border, h),
            e = p(next, lo, h),
            f = p(next, hi - border, h)
          meadow.face(corn, a, d1, f, e)
          if ((tea || j === 0) && detail) {
            const lower = (v) => vec(v.x, v.y - 1.18, v.z)
            meadow.face(color(shade, 0.5), a, e, lower(e), lower(a))
            meadow.face(color(shade, 0.431), d1, f, lower(f), lower(d1))
          }
          if (tea && detail) {
            const t = p(s, (lo + hi) * 0.5, h + 0.346)
            const u = p(next, (lo + hi) * 0.5, h + 0.346)
            meadow.face(corn, a, t, u, e)
            meadow.face(color(corn, 1.317), t, d1, f, u)
          }
        }
      }
      const field = shared('crop.' + route.id, () => {
        const mat = Forge.lambert()
        return RailSurface.attach(
          mat,
          'crop.' + route.id,
          `
          vec2 uvCrop=landscapeAt.xz;
          vec3 seedCrop=texture2D(pebbleMap,uvCrop*.431).rgb;
          vec3 patchCrop=texture2D(pebbleMap,uvCrop*.043).rgb;
          float stem=fract(uvCrop.x*${tea ? '1.284' : '2.426'}+patchCrop.g);
          float bands=smoothstep(.5,.7,stem)*(1.-smoothstep(.75,.9,stem));
          float fadeCrop=1.-smoothstep(26.,198.,length(vViewPosition));
          float soil=seedCrop.g+seedCrop.r*.62;
          diffuseColor.rgb*=.53+patchCrop.b*.561+fadeCrop*(soil*.845-.607-.233*bands);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.082,.138,.032),smoothstep(.92,1.42,soil)*.46);
        `,
          { pebbleMap: { value: Biome.grain } },
        )
      })
      meadow.bake(parent, field, false)
    }
    if (grain && d % STEP === 160) silo(c, F, P)
    if (!detail || kind === 'station') return
    for (let i = 0; i < 53; i++) {
      const s = d + rnd() * TILE,
        x = 13 + rnd() ** 2 * 36,
        p = local(s, x, 0.76)
      if (p.y < -14.95 || p.y > line.elev(s) + 8) continue
      if (!grain)
        Biome.leaf(
          c.forest,
          color(tea ? 0x537522 : 0xffd233, 0.7 + 0.47 * rnd()),
          p.x,
          p.y,
          p.z,
          0.987,
          0.417,
          0.917,
          rnd() * 4,
          2,
        )
    }
  }
  function silo(c, F, P) {
    const { line, d, parent } = c
    for (let j = 0; j < 5; j++) {
      const s = d + 48 + j * 14.46,
        p = P(line, s, 45)
      const g = group(parent, p.x, F(line, s, 45), p.z)
      g.rotation.y = -p.yaw
      const w = new Build()
      w.cyl(0xa9a299, 0, 7.4, 0, 6.11, 19.007, 'y', 18)
      w.cyl(0x834c38, 0, 18.36, 0, 6.53, 3.195, 'y', 18, 0.191)
      w.cyl(0xb1966b, 0, 19.938, 0, 1.091, 2.613, 'y', 9)
      w.box(0x594e3d, 0, 21.267, 0, 1.765, 0.796, 14.648)
      for (let i = 0; i < 14; i++) {
        w.cyl(0x796e5f, 0, 1.373 + i * 1.189, 0, 6.15, 0.12, 'y', 18)
      }
      for (const q of inside) w.cyl(0x4a4942, -6.168, 8.5, q * 0.601, 0.087, 17.914, 'y', 6)
      for (let i = 0; i < 25; i++) w.box(0x665744, -6.217, 0.346 + i * 0.702, 0, 0.128, 0.11, 1.29)
      w.bake(g, body)
      c.built.push({ s, x: 45, r: 8.4 })
    }
  }
  function harbour(c, F, P) {
    const { d, line, kind, blocks: b, parent } = c
    if (kind !== 'field' || mod(d, STEP) > 1000) return
    const at = d + 84
    const river = (s, x, h) => {
      const p = P(line, s, x)
      p.y = -15.8 + h
      return p
    }
    const a = river(at, -36, 0.81),
      q = river(at, -99, 0.81)
    b.pole(0x805733, a, q, 4.27, 0.752)
    for (let i = 0; i < 19; i++) {
      const x = -36 - 3.5 * i
      for (const dir of inside) {
        const p = river(at + dir * 2.386, x, 0.487)
        b.block(0x625036, p.x, p.y - 3, p.z, 0.44, 8.21, 0.483)
        if (c.detail) b.block(0xf0dcac, p.x, p.y + 1.265, p.z, 0.484, 0.184, 0.53)
      }
      if (!c.detail) continue
      const foot = river(at, x, 1.224)
      b.block(0xb49776, foot.x, foot.y, foot.z, 3.311, 0.142, 4.059, -foot.yaw)
    }
    for (let i = 0; i < 3; i++) {
      const p = river(at + (i % 2 === 0 ? -1 : 1) * 8, -55 - i * 16, 0)
      const g = group(parent, p.x, p.y, p.z)
      g.rotation.y = pi * 0.5 - p.yaw
      const craft = new Build()
      craft.egg(0x3a6273, 0, 0.077, 0, 1.913, 1.136, 6.994, 16)
      craft.box(0xe7e5c8, 0, 1.115, 0.237, 3.568, 0.374, 10.276)
      craft.box(0xd5d9c5, 0, 2.273, 1.449, 2.785, 2.256, 3.796)
      craft.box(0x2b4552, 0, 2.742, 1.435, 2.87, 0.783, 3.989)
      craft.box(0xbd684c, 0, 3.614, 1.425, 3.241, 0.309, 4.178)
      craft.cyl(0xe9e5db, 0, 4.34, -1.854, 0.086, 6.289, 'y', 6)
      for (const q of inside)
        craft.pipe(0x997b60, vec(q * 1.451, 1.253, -3.664), vec(0, 7.121, -1.854), 0.041)
      craft.bake(g, body)
      c.moving.push((time) => (g.rotation.x = 0.045 * Math.sin(1.872 * time + i)))
    }
  }
  // Separate lanes on an embankment. Cars are kept in one repeating world
  // pattern across tile boundaries so faster trains can overtake them.
  function riversideRoad(c) {
    const { line, d, parent, blocks: b, lights: l } = c
    const at = (s, x, y) => line.point(s, x + 44, y)
    for (let i = 0; i < TILE; i += 8) {
      const a = d + i,
        s = a + 8
      const span = (shade, x, y, w, h) => b.pole(shade, at(a, x, y), at(s, x, y), w, h)
      span(0x40464b, 0, 0.39, 10.18, 1.31)
      span(0xead8b1, 0, 1.073, 0.138, 0.038)
      for (const q of inside) {
        span(0x8f9a99, q * 4.754, 1.494, 0.527, 0.946)
        span(0xc5d1ca, q * 4.754, 1.994, 0.581, 0.13)
        span(0xd3deca, q * 4.16, 1.072, 0.087, 0.038)
      }
      if (i % 32 === 0) {
        span(0x747f7b, 0, -0.615, 9.91, 1.39)
        b.pole(0x707574, at(a + 4, 0, -23), at(a + 4, 0, -1.16), 2.41, 3.62)
        const foot = at(a, -4.7, 1.763),
          rim = at(a, -4.7, 8.66),
          head = at(a, -2.49, 9.27)
        b.pole(0x464e50, foot, rim, 0.143)
        b.pole(0x464e50, rim, head, 0.143)
        l.block(0xffe1ab, head.x, head.y, head.z, 1.237, 0.112, 0.419, -head.yaw)
      }
    }
    if (!c.detail) return
    const base = new Build(),
      glass = 0x183346
    base.box(0x2b343f, 0, 0.359, 0, 1.94, 0.456, 4.44)
    base.box(0xbcc4c4, 0, 0.687, 0, 1.91, 0.546, 4.43)
    base.box(glass, 0, 1.133, 0.18, 1.785, 0.584, 2.49)
    base.box(0xd2d6cc, 0, 1.408, 0.275, 1.841, 0.115, 2.311)
    for (const q of inside) {
      base.box(0x96a09b, q * 0.89, 1.145, 0.433, 0.121, 0.586, 0.115)
      for (const z of inside) base.cyl(0x222b32, q * 0.936, 0.327, 1.311 * z, 0.363, 0.165, 'x', 8)
      base.box(0xffdf9b, q * 0.619, 0.707, -2.226, 0.484, 0.177, 0.076)
      base.box(0xdd2314, q * 0.671, 0.741, 2.228, 0.456, 0.191, 0.076)
    }
    const original = base.bake(null, body, false)
    const cars = [
      original,
      original.clone(),
      original.clone(),
      original.clone(),
      original.clone(),
      original.clone(),
    ]
    parent.add(...cars)
    c.moving.push((t) => {
      for (let j = 0; j < cars.length; j++) {
        const q = j % 2 === 0 ? -1 : 1
        const s =
          d + mod(t * q * (q < 0 ? 12 : 16) + ((j >> 1) * TILE) / 3 + (q < 0 ? 11 : 53), TILE)
        Forge.place(cars[j], at(s, q * 2.186, 1.097), q < 0)
      }
    })
  }
  function skyline(c, F, P) {
    const { line, d, lights: l } = c
    riversideRoad(c)
    const city = new Scatter(),
      cap = new Scatter()
    const r = rng(c.id * 353 + 11)
    const glass = shared('facade', () =>
      RailSurface.attach(
        Forge.lambert({ vertexColors: false }),
        'facade4',
        `
       vec3 w=landscapeAt, normalTower=normalize(normalAt);
       vec3 eyeTower=normalize(cameraPosition-w);
       vec3 sight=reflect(-eyeTower,normalTower);
       vec2 wallCoord=vec2(abs(normalTower.x)>.61?w.z:w.x,w.y);
       float hue=clamp(diffuseColor.r*.94+diffuseColor.b,.03,.96);
       float modPanel=step(.33,hue);
       vec2 cell=wallCoord/vec2(1.79+.54*modPanel+.46*hue,3.27+.83*hue);
       vec2 id=floor(cell),uv=fract(cell);
       float seed=fract(sin(dot(id,vec2(43.531,11.261)))*24917.81);
       vec2 edge=abs(uv-.5);
       float dw=clamp(length(fwidth(cell)),.021,.17);
       float pane=(1.-smoothstep(.379-dw,.426+dw,edge.y))*(1.-smoothstep(.41-dw,.468+dw,edge.x));
       float side=1.-smoothstep(.4,.69,abs(normalTower.y));
       float band=1.-smoothstep(.036,.068,abs(uv.y-.953));
       float skyBand=.23+.77*smoothstep(-.48,.23,sight.y+.12*sin(w.z*.112+3.1*id.x));
       vec3 reflection=mix(airTone,domeTone,smoothstep(.0,.774,sight.y))*skyBand;
       float zone=fract(sin(dot(floor(id*vec2(.29,.62)),vec2(2.153,26.72)))*553.446);
       float bright=smoothstep(.54,.59,.5*zone+.45*seed)*(.02+.98*rainDusk.y);
       float windowsill=smoothstep(.53,.75,uv.y)*smoothstep(.42,.75,zone);
       float front=pow(max(0.,dot(sunAxis,sight)),33.);
       vec3 office=mix(vec3(1.,.583,.269),vec3(.623,.846,1.),step(.79,seed));
       vec3 wallPlate=diffuseColor.rgb;
       diffuseColor.rgb*=.71+.382*band;
       vec3 facing=wallPlate*vec3(.199,.293,.43)*(.33+seed+windowsill*.421);
       float skyLine=.58+.28*sin(.043*w.x+.095*w.z)+.11*cos(.26*w.x-.1*w.z);
       reflection*=.48+.52*smoothstep(skyLine-.48,skyLine+.14,w.y/89.);
       diffuseColor.rgb=mix(diffuseColor.rgb,facing,pane*side);
       float glow=pow(1.-max(0.,dot(normalTower,eyeTower)),2.477);
    `,
        {},
        `
      outgoingLight+=side*pane*(reflection*(.14+.093*seed+.206*glow)+front*.229+office*bright*(.43+.46*windowsill));
      outgoingLight*=mix(.5,1.,smoothstep(-5.,17.,w.y));
    `,
      ),
    )
    for (const q of inside) {
      for (let j = 0; j < 12; j++) {
        const row = j % 3,
          column = Math.floor(j / 3)
        const s = d + 18 + column * 41
        const x = q * ((q < 0 ? 217 : 87) + row * 69 + r() * 18)
        const p = P(line, s, x),
          ground = F(line, s, x)
        if (ground < -13.7) continue
        const h = (18 + r() ** 1.65 * 163) * (0.368 + 0.313 * (1 + row))
        const w = 18 + r() * 17,
          z = 20 + r() * 12
        const top = ground + h
        const tint = [0x779ab1, 0xc6b9a4, 0x3d6176, 0x87a9a4, 0x3d444c, 0xa3988d][
          Math.floor(r() * 6)
        ]
        const neon = [0x76a8b3, 0xe1b26a, 0x8eb3ca, 0xa56263][j % 4]
        city.block(tint, p.x, ground + h * 0.5 - 4.3, p.z, w, h + 8.6, z)
        if (j % 3 !== 2)
          city.block(color(tint, 1.134), p.x + 3, top - 17, p.z, w * 0.751, 53.141, z * 0.64)
        cap.block(
          0x505b60,
          p.x + 3,
          top + (j % 3 === 2 ? 0.59 : 10.28),
          p.z,
          w * 0.747,
          1.386,
          z * 0.65,
        )
        if (j % 2) cap.block(0x798991, p.x, top + 11, p.z, 0.457, 17.98, 0.482)
        // Mechanical floors, sunscreens and projecting base storeys.
        const faceX = p.x - q * (w * 0.5 + 0.07)
        if (j % 3 === 0) {
          const shade = color(tint, 1.421)
          for (let i = -3; i <= 3; i++) {
            cap.block(shade, faceX, ground + h * 0.5, p.z + i * z * 0.15, 0.494, h + 0.14, 0.374)
          }
          for (let i = 0; i < 4; i++)
            cap.block(0x63757c, p.x, ground + h * 0.8 + i * 0.616, p.z, w + 0.43, 0.276, z + 0.526)
          city.block(color(tint, 0.812), p.x - 4 * q, ground + 2.8, p.z, w + 7.4, 10.7, z + 2.8)
          cap.block(0xaeb5b2, p.x - 4 * q, ground + 8.36, p.z, w + 8.38, 0.637, z + 3.68)
          l.block(neon, faceX - q * 7.864, ground + 5.7, p.z, 0.28, 0.298, z + 2.72)
        } else if (j % 2) {
          for (let k = 1; k < 6; k++)
            cap.block(0x9a9a92, p.x, ground + (h * k) / 6, p.z, w + 0.513, 0.43, z + 0.639)
        }
        if (j % 3 === 2 || j % 5 === 1) {
          const face = p.x - q * (w * 0.5 + 0.121)
          for (const edge of inside)
            l.block(
              neon,
              face,
              ground + h * 0.598,
              p.z + edge * (z * 0.5 - 0.416),
              0.191,
              h * 0.811,
              0.398,
            )
          l.block(neon, p.x, top - 0.378, p.z, w + 0.267, 0.524, z + 0.172)
        }
        c.built.push({ s, x, r: 0.49 * Math.max(w, z) })
      }
    }
    city.bake(c.parent, false, glass)
    cap.bake(c.parent, false)
  }
  function build(c, F, P) {
    if (c.kind === 'bridge' && c.line.crossing(c.d) === 'cable') cable(c)
    if (c.route.biome === 'city') skyline(c, F, P)
    switch (c.route.id) {
      case 'jingzhang':
        if (c.kind !== 'station') wall(c, F, P)
        break
      case 'zhengyu':
        if (c.kind !== 'bridge') cliff(c, F, P)
        break
      case 'chengkun':
      case 'xicheng':
        cliff(c, F, P)
        break
      case 'hainan':
        harbour(c, F, P)
        break
      case 'hukun':
      case 'hefu':
      case 'hada':
      case 'wuguang':
        farm(c, F, P)
        break
    }
  }
  return { build, wallSide, avoid }
})()
