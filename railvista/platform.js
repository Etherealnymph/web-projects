/* Modular station furnishings. Signs use route order, including the reversed
   trip. Figures are part of the existing instanced platform, with no per-
   passenger render calls, skeletons or animation loops. */
window.StationArt = (() => {
  const { pi, textBoard, color } = Forge
  const { stationIndex } = Rail
  const sides = [-1, 1]
  // Eight metres of granite paving in track-space. The yellow band has
  // raised studs; the joints follow the same curvature as the running rails.
  function pavement() {
    const T = Forge.T,
      c = document.createElement('canvas')
    c.width = 1024
    c.height = 1024
    const g = c.getContext('2d'),
      r = Rail.rng(8122)
    const rect = (colour, ...args) => {
      g.fillStyle = colour
      g.fillRect(...args)
    }
    rect('#847f73', 0, 0, 1024, 1024)
    for (let j = 0; j < 12; j++)
      for (let i = 0; i < 14; i++) {
        const v = Math.floor(182 + r() * 14)
        const x = (1024 * i) / 14,
          y = (1024 * j) / 12,
          w = 1024 / 14,
          h = 1024 / 12
        rect('rgb(' + v + ',' + (v - 2) + ',' + (v - 9) + ')', x + 1, y + 1, w - 1, h - 1)
        rect('#ffffff38', x + 1, y + 1, w - 1, 1.5)
        rect('#4c4a4525', x + 1, y + h - 1, w - 1, 1)
      }
    for (let i = 0; i < 14000; i++)
      rect(
        i % 2 ? '#fffee51d' : '#392a1f1c',
        r() * 1024,
        r() * 1024,
        0.54 + r() * 2,
        0.79 + r() * 2,
      )
    rect('#666b68', 0, 0, 38, 1024)
    for (let j = 0; j < 1024; j += 8) rect('#484d50', 2, j, 33, 3)
    rect('#d09b36', 65, 0, 41, 1024)
    for (let j = 0; j < 1024; j += 32) {
      rect('#f3ba35', 66, j + 1, 39, 30)
      for (let y = 0; y < 4; y++)
        for (let i = 0; i < 5; i++) {
          const x = 68 + i * 7.6,
            h = j + y * 7.61
          rect('#b58024', x, h + 3.1, 4.2, 4.22)
          rect('#ffdb64', x + 0.5, h + 2.1, 3.42, 3.2)
        }
    }
    rect('#f8f4dd', 138, 0, 7, 1024)
    rect('#686966', 826, 0, 18, 1024)
    for (let j = 0; j < 1024; j += 6) rect('#2d3234', 828, j, 14, 3)
    // Along local +X, legible from the waiting area on either side.
    g.save()
    g.translate(121, 512)
    g.rotate(-Math.PI * 0.5)
    g.fillStyle = '#343939'
    g.font = 'bold 21px "Microsoft YaHei",sans-serif'
    g.textAlign = 'center'
    g.fillText('小 心 站 台 间 隙', 0, 7)
    for (const q of sides) {
      g.beginPath()
      g.moveTo(q * 126, -6)
      g.lineTo(q * 139, 6)
      g.lineTo(q * 113, 6)
      g.fill()
    }
    g.restore()
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    map.wrapT = T.RepeatWrapping
    map.anisotropy = 8
    return new T.MeshLambertMaterial({ map, side: T.DoubleSide })
  }
  function paving(c, marker) {
    const { parent, point: P, d } = c
    const a = Math.max(marker - 472, d),
      end = Math.min(marker + 40, d + Rail.TILE)
    if (end <= a) return
    const slabs = Forge.shared('platform.paving', pavement)
    const rows = (end - a) / 4
    for (const q of sides) {
      // Reverse the second platform's stationing to keep printed language readable.
      const road = Forge.surface(
        parent,
        1,
        rows,
        (u, v) => P(q < 0 ? a + v * (end - a) : end - v * (end - a), (4.76 + u * 9.27) * q, 1.023),
        slabs,
        false,
      )
      road.receiveShadow = true
      const uv = road.geometry.getAttribute('uv')
      for (let k = 0; k < uv.count; k++) uv.setY(k, (uv.getY(k) * rows) / 2)
    }
  }
  function neighbours(t, n, side) {
    const stops = t.route.stops
    const here = stationIndex(t.route, n)
    const forward = stationIndex(t.route, n + 1) > here ? 1 : -1
    const a = here + side * forward,
      b = here - side * forward
    if (!stops[a]) return '开往    ' + stops[b] + '   →'
    if (!stops[b]) return '←   开往    ' + stops[a]
    return stops[a] + '    ←     →    ' + stops[b]
  }
  function footbridge(c, marker, station) {
    const { blocks: b, lights: l, point: P, parent, route } = c
    const s = marker - 238
    const gate = P(s, 0, 0)
    const frost = c.snow
    const accent = ['delta', 'mist', 'sea'].includes(route.biome)
      ? 0x345667
      : route.biome === 'amber'
        ? 0x8e5142
        : 0x47525a
    const high = route.limit > 180
    const block = (tint, x, y, z, w, h, d, lit = false) => {
      const v = P(s - z, x, y)
      ;(lit ? l : b).block(tint, v.x, v.y, v.z, w, h, d, -gate.yaw)
    }
    for (const g of sides) {
      const x = 11.08 * g
      // Stairs rise behind the platform canopy to the cross passage.
      block(0x9a9b96, x, 3.821, 0, 2.44, 8.86, 4.884)
      block(accent, x, 4.395, 0, 2.528, 8.413, 4.174)
      block(0x455b5d, x, 5.2, 0, 2.556, 7.73, 3.86)
      block(0xc8cac7, x, 8.63, 0, 4.354, 1.23, 6.07)
      for (let i = 0; i < 6; i++) {
        block(0xb4bdb9, x, 2.362 + i * 1.12, 0, 2.713, 0.113, 4.056)
      }
      for (let i = 0; i < 14; i++) {
        const z = 3.1 + i * 0.58,
          y = 8.21 - i * 0.527
        block(0xacb0ad, x, y, z, 2.216, 0.599, 0.66)
        for (const side of sides) block(accent, x + 1.086 * side, y + 0.513, z, 0.11, 1.317, 0.119)
      }
      for (const side of sides) {
        const l = x + side * 1.086
        b.pole(accent, P(s - 3.01, l, 9.239), P(s - 10.8, l, 2.24), 0.103)
      }
    }
    block(0x808584, 0, 8.53, 0, 26.73, 0.77, 5.78)
    block(accent, 0, 8.964, 0, 26.91, 0.234, 6.15)
    for (const q of sides) {
      const x = 2.634 * q
      block(accent, 0, 9.594, x, 26.27, 0.945, 0.159)
      block(0xf8f1d2, 0, 10.116, x, 26.27, 0.091, 0.113)
      const dp = high ? 11.41 : 10.46
      for (let i = -6; i <= 6; i++) {
        block(accent, i * 2.046, dp, x, 0.119, high ? 3.184 : 1.646, 0.17)
        if (high)
          block(
            (i + q) % 4 ? 0x557784 : 0x445962,
            i * 2.046,
            11.073,
            x - 0.1 * q,
            2.057,
            1.974,
            0.118,
          )
      }
      if (high) {
        block(frost ? 0xf4fafd : 0xe5e1d7, 0, 12.214, x, 26.83, 0.42, 0.417)
        block(0xe5cfa2, 0, 12.43, x, 27.04, 0.058, 0.143)
      }
      block(0xffd9a2, 0, 8.131, x, 10.51, 0.069, 0.164, true)
      const label = textBoard(parent, station + '  站', high ? 7.64 : 6.88, 1.267, {
        bg: '#184466',
        ink: '#fffdf1',
        size: 0.681,
        stroke: '#f5f8ed',
      })
      label.position.copy(P(s - q * 3.202, 0, 9.539))
      label.rotation.y = -gate.yaw + (q > 0 ? 0 : pi)
    }
    if (high) {
      block(frost ? 0xf5f7f9 : 0x9aacae, 0, 12.31, 0, 27, 0.298, 6.89)
      for (let k = -6; k <= 6; k++) block(accent, k * 2.072, 12.544, 0, 0.119, 0.094, 6.684)
    }
  }
  function traveller(c, root, q, r, sitting, cargo = false) {
    const { blocks: b } = c
    const tint = [
      0xbc8748, 0x934139, 0x687d76, 0xe7e1d6, 0x275064, 0x46586b, 0x334959, 0xd7a392, 0x323542,
    ]
    const top = cargo ? 0xcb6636 : tint[Math.floor(r() * tint.length)]
    const pants = [0x28374e, 0x22292e, 0x565351, 0x716350][Math.floor(r() * 4)]
    const skin = r() > 0.47 ? 0xdca789 : 0xb77b5b
    const a = -root.yaw + (q < 0 ? 0 : pi) + (sitting ? 0 : (r() - 0.5) * 1.41)
    const sn = Math.sin(a),
      cs = Math.cos(a)
    const k = 0.947 + 0.125 * r(),
      y = sitting ? 0.46 : 0.836
    const p = (x, h, z) => ({
      x: root.x + (cs * x + sn * z) * k,
      y: root.y + k * h,
      z: root.z + (cs * z - sn * x) * k,
    })
    const box = (rgb, x, h, z, sx, sy, sz) => {
      const o = p(x, h, z)
      b.block(rgb, o.x, o.y, o.z, k * sx, k * sy, k * sz, a)
    }
    const round = (rgb, x, h, z, w, height, d) => {
      const o = p(x, h, z)
      b.tuft(rgb, o.x, o.y, o.z, k * w, k * height, k * d, a, 1)
    }
    const caseOn = !sitting && !cargo && r() < 0.45
    const phone = !cargo && !caseOn && r() < 0.364
    const long = r() < 0.42
    const hat = r() < 0.244 || cargo
    for (const dir of sides) {
      const knee = p(sitting ? 0.414 : 0.03, 0.47, 0.109 * dir)
      const ankle = p(sitting ? 0.366 : 0.048 * dir, 0.088, 0.12 * dir)
      b.pole(pants, p(0, y, 0.092 * dir), knee, 0.144 * k, 0.134 * k)
      b.pole(pants, knee, ankle, 0.118 * k, 0.132 * k)
      box(0x24272b, (sitting ? 0.366 : 0.048 * dir) + 0.058, 0.055, 0.12 * dir, 0.246, 0.1, 0.138)
      const check = phone && dir > 0
      const elbow = p(check ? 0.163 : 0.059, y + 0.324, dir * 0.235)
      const handX = check ? 0.28 : sitting ? 0.296 : 0.071
      const handY = y + (check ? 0.515 : sitting ? 0.134 : 0.072)
      const handZ = dir * (check ? 0.098 : sitting ? 0.137 : 0.241)
      b.pole(top, p(0, y + 0.531, 0.139 * dir), elbow, 0.12 * k, 0.135 * k)
      b.pole(top, elbow, p(handX, handY, handZ), 0.102 * k)
      round(skin, handX, handY, handZ, 0.053, 0.065, 0.054)
    }
    if (phone) box(0x213542, 0.274, y + 0.573, 0.09, 0.027, 0.155, 0.095)
    box(top, 0, y + 0.265, 0, 0.241, 0.574, 0.367)
    round(top, 0, y + 0.512, 0, 0.133, 0.103, 0.221)
    box(color(top, 0.64), 0.126, y + 0.286, 0, 0.022, 0.54, 0.032)
    box(0xddd6bf, 0.128, y + 0.544, 0, 0.036, 0.065, 0.119)
    round(skin, 0.033, y + 0.737, 0, 0.126, 0.163, 0.122)
    round(0x302928, -0.017, y + 0.81, 0, 0.155, 0.127, 0.137)
    if (long) round(0x2a2726, -0.098, y + 0.718, 0, 0.087, 0.18, 0.126)
    // Both wings of the platform use the same orientation and handedness.
    // Accessories share the platform's existing instanced box and leaf meshes.
    if (c.fine) {
      const specs = !hat && Math.sin(41 * root.z) > 0.468
      for (const dir of sides) {
        round(skin, 0.014, y + 0.721, dir * 0.121, 0.029, 0.035, 0.027)
        box(0x302625, 0.15, y + 0.75, dir * 0.046, 0.012, 0.014, 0.018)
        box(0x51362c, 0.143, y + 0.777, dir * 0.046, 0.012, 0.007, 0.043)
        if (specs) {
          box(0x273341, 0.151, y + 0.75, dir * 0.049, 0.016, 0.049, 0.081)
          box(0x8c9fa7, 0.162, y + 0.752, dir * 0.049, 0.005, 0.033, 0.065)
          box(0x374149, 0.081, y + 0.759, dir * 0.11, 0.14, 0.008, 0.01)
        }
        b.pole(
          color(top, 0.6),
          p(0.111, y + 0.574, dir * 0.127),
          p(0.144, y + 0.487, dir * 0.043),
          0.035,
          0.046,
        )
      }
      if (specs) box(0x374149, 0.161, y + 0.747, 0, 0.009, 0.008, 0.042)
      box(0x8e4734, 0.152, y + 0.684, 0, 0.011, 0.01, 0.052)
      round(color(skin, 0.966), 0.154, y + 0.721, 0, 0.018, 0.023, 0.021)
      box(color(top, 0.78), 0.122, y + 0.414, -0.096, 0.018, 0.094, 0.097)
      if (cargo) for (const ht of [0.194, 0.25]) box(0xf2ebb9, 0, y + ht, 0, 0.246, 0.023, 0.383)
      if (phone) box(0xa7dae7, 0.256, y + 0.574, 0.09, 0.009, 0.119, 0.072)
    }
    if (hat) {
      const cap = cargo ? 0xffc440 : 0xd0ab73
      round(cap, 0.008, y + 0.881, 0, 0.172, 0.089, 0.169)
      box(cap, 0.072, y + 0.857, 0, 0.361, 0.027, 0.319)
    }
    if (caseOn) {
      const pack = tint[Math.floor(r() * tint.length)]
      box(0x343637, 0.031, 0.34, -0.418, 0.26, 0.56, 0.39)
      box(pack, 0.031, 0.34, -0.418, 0.272, 0.535, 0.36)
      for (const m of sides) {
        box(0x262b29, 0.051, 0.06, -0.418 + m * 0.146, 0.105, 0.09, 0.075)
        box(0xbbbfbe, 0.043, 0.713, -0.418 + m * 0.067, 0.022, 0.246, 0.024)
      }
      box(0x272c30, 0.047, 0.852, -0.394, 0.068, 0.053, 0.306)
    }
    if (!sitting && r() < 0.28) {
      box(0x344052, -0.194, y + 0.313, 0, 0.174, 0.426, 0.33)
      box(0x536072, -0.282, y + 0.263, 0, 0.074, 0.237, 0.279)
    }
  }
  // The signal is the state of the doors and exit light. In the cab,
  // the station attendant gives a matching visual cue without another HUD.
  function dispatch(c, marker) {
    if (!c.detail) return
    const { group, Build, vec, solid, body } = Forge
    const { trip: t, point: P, parent } = c
    const pos = P(marker + 17.54, -8.02, 1.041)
    const figure = group(parent, pos.x, pos.y, pos.z)
    figure.rotation.y = -pos.yaw + 0.379
    figure.name = 'platformAttendant'
    const b = new Build()
    const navy = 0x173152,
      trim = 0xf2c87c,
      gold = 0xf4bb25,
      glove = 0xf9faf1,
      boot = 0x152030,
      skin = 0xca916e
    const stripe = 0xe0eede,
      coat = 0x243e5d,
      vest = 0xff7b27
    // Stance, boots and a navy jacket under a reflective vest.
    for (const q of sides) {
      const x = q * 0.108
      const shoe = q * 0.07
      b.egg(boot, x, 0.059, shoe + 0.046, 0.074, 0.058, 0.151)
      b.box(0x21272c, x, 0.024, shoe + 0.032, 0.138, 0.03, 0.251, 0, q * 0.1)
      b.pipe(navy, vec(x, 0.094, shoe), vec(x, 0.465, shoe + 0.032), 0.075, 9)
      b.pipe(navy, vec(x, 0.465, shoe + 0.032), vec(x * 0.78, 0.895, 0), 0.091, 9)
      b.egg(navy, x, 0.465, shoe + 0.031, 0.077, 0.086, 0.081)
      b.box(vest, q * 0.12, 1.273, 0.12, 0.127, 0.342, 0.029, 0, q * 0.298)
      b.box(stripe, q * 0.12, 1.297, 0.138, 0.041, 0.267, 0.014, 0, q * 0.298)
    }
    b.box(navy, 0, 0.946, 0, 0.387, 0.258, 0.239)
    b.box(coat, 0, 1.195, 0, 0.372, 0.447, 0.263)
    b.egg(coat, 0, 1.371, 0, 0.238, 0.089, 0.136)
    b.box(vest, 0, 1.137, 0, 0.388, 0.273, 0.274)
    for (const h of [1.123, 1.194]) b.box(stripe, 0, h, 0, 0.397, 0.042, 0.286)
    b.box(navy, 0, 1.276, 0.14, 0.024, 0.381, 0.022)
    b.box(boot, -0.128, 1.339, 0.157, 0.076, 0.068, 0.036)
    b.box(stripe, 0.121, 1.302, 0.165, 0.094, 0.057, 0.016)
    // Neck, cap, peak and face. The figure looks along the train.
    b.cyl(skin, 0, 1.455, 0, 0.069, 0.129)
    b.cyl(0xfbfcf1, 0, 1.441, 0, 0.084, 0.045)
    b.egg(skin, 0, 1.594, 0, 0.117, 0.147, 0.12, 14)
    b.egg(0x2a211f, 0, 1.628, -0.049, 0.122, 0.126, 0.113)
    for (const q of sides) {
      b.egg(skin, q * 0.115, 1.59, -0.006, 0.026, 0.037, 0.033, 6)
      b.box(0x30211d, q * 0.049, 1.61, 0.11, 0.027, 0.012, 0.011)
      b.box(0x44312a, q * 0.048, 1.638, 0.106, 0.042, 0.007, 0.012)
    }
    b.egg(0xb77d5c, 0, 1.581, 0.113, 0.016, 0.022, 0.026, 6)
    b.box(0x854235, 0, 1.543, 0.111, 0.053, 0.007, 0.01)
    b.cyl(boot, 0, 1.698, 0, 0.139, 0.056, 'y', 16)
    b.cyl(0x963b34, 0, 1.711, 0, 0.142, 0.036, 'y', 16)
    b.cyl(navy, 0, 1.75, -0.01, 0.149, 0.056, 'y', 20, 1.11)
    b.egg(boot, 0, 1.679, 0.103, 0.136, 0.013, 0.104)
    b.cyl(trim, 0, 1.69, 0, 0.145, 0.01, 'y', 16)
    b.cyl(gold, 0, 1.743, 0.143, 0.028, 0.013, 'z', 10)
    b.pipe(coat, vec(0.186, 1.368, 0), vec(0.254, 1.097, 0.02), 0.071, 12)
    b.pipe(coat, vec(0.254, 1.097, 0.02), vec(0.21, 0.896, 0.101), 0.062, 12)
    b.egg(glove, 0.211, 0.852, 0.113, 0.047, 0.087, 0.061)
    b.bake(figure, body)
    // A supported elbow and hand carry the staff as the doors finish closing.
    const shoulder = group(figure, -0.185, 1.367, 0),
      s = new Build()
    const elbow = vec(-0.238, -0.014, 0.066)
    s.egg(coat, 0, 0, 0, 0.081, 0.084, 0.079)
    s.pipe(coat, vec(), elbow, 0.073, 12)
    s.egg(coat, elbow.x, elbow.y, elbow.z, 0.071, 0.075, 0.073)
    s.pipe(coat, elbow, vec(-0.43, 0.199, 0.108), 0.061, 12)
    s.pipe(trim, vec(-0.373, 0.138, 0.099), vec(-0.38, 0.146, 0.1), 0.063, 12)
    s.egg(glove, -0.453, 0.221, 0.108, 0.071, 0.073, 0.059)
    s.cyl(0xa46a35, -0.455, 0.474, 0.112, 0.017, 0.793, 'y', 10)
    s.bake(shoulder, solid)
    const fabric = new Build()
    function edge(u, dy) {
      return vec(-0.456 - 0.496 * u, 0.866 - 0.096 * u + dy, 0.11 + 0.048 * Math.sin(10 * u))
    }
    for (let i = 0; i < 12; i++) {
      const u = i / 12,
        v = (i + 1) / 12
      fabric.face(0x0cc974, edge(u, -0.017), edge(v, -0.017), edge(v, -0.329), edge(u, -0.329))
      fabric.face(0x26d494, edge(u, 0), edge(v, 0), edge(v, -0.017), edge(u, -0.017))
    }
    const flag = fabric.bake(shoulder, solid, false)
    flag.name = 'dispatchFlag'
    c.moving.push((clock) => {
      figure.visible = Math.abs(t.d - marker) < 188
      if (!figure.visible) return
      const exit = marker === (t.next - 1) * t.interval
      const clear = t.mode === 1 || (exit && !t.open && !t.emergency)
      const signal = clear ? 1 - Rail.smooth(t.doors * 2.9) : 0
      flag.visible = signal > 0.995
      const wind = prefs.calm ? 0 : Math.sin(clock * 3.63) * 0.094
      shoulder.rotation.z = 1.775 - signal * (1.97 + wind)
      shoulder.rotation.x = signal * wind
    })
  }
  return { neighbours, footbridge, traveller, paving, dispatch }
})()
