window.Aircraft = (index, drone = false) => {
  const T = THREE,
    { mesh, mat, box, ball, rod, loop, bake, group } = Kit
  const root = group(),
    p = group(root),
    gear = group(root),
    blades = group(root),
    engines = group(root)
  const plane = Air.fleet[index],
    red = drone ? 0xff4a45 : plane.paint,
    white = drone ? 0x484865 : index === 2 ? 0x758399 : 0xf4f6f8,
    black = 0x182734,
    silver = 0x8795a3
  function foil(parent, outline, color, y, h) {
    const shape = new T.Shape()
    outline.forEach(([x, z], i) => (i ? shape.lineTo(x, -z) : shape.moveTo(x, -z)))
    shape.closePath()
    const g = new T.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: true,
      bevelSize: 0.043,
      bevelThickness: 0.04,
      bevelSegments: 2,
    })
    const m = mesh(parent, g, color, 0, y, 0)
    m.rotation.x = -Math.PI / 2
    return m
  }
  function tail(x, z, y, color, h = 1) {
    const shape = new T.Shape()
    shape.moveTo(0, 0.02)
    shape.lineTo(2.61, 3.13 * h)
    shape.lineTo(3.6, 3.13 * h)
    shape.lineTo(3.21, 0)
    shape.closePath()
    const m = mesh(
      p,
      new T.ExtrudeGeometry(shape, {
        depth: 0.13,
        bevelThickness: 0.04,
        bevelSize: 0.08,
        bevelSegments: 2,
      }),
      color,
      x + 0.065,
      y,
      z,
    )
    m.rotation.y = -Math.PI / 2
    return m
  }
  const jet = index === 2,
    prop = index === 1,
    heavy = index === 3
  const length = jet ? 9 : prop ? 4.9 : heavy ? 9.52 : 7.9,
    wide = jet ? 0.95 : prop ? 0.87 : heavy ? 1.276 : 1.02
  const profile = jet
    ? [
        [0.03, -1],
        [0.42, -0.71],
        [0.83, -0.4],
        [1, 0.25],
        [0.74, 0.84],
        [0.31, 1],
      ]
    : [
        [0.04, -1],
        [0.49, -0.969],
        [0.78, -0.88],
        [0.97, -0.78],
        [1, -0.65],
        [1, 0.36],
        [0.72, 0.66],
        [0.34, 0.89],
        [0.13, 1],
      ]
  const body = mesh(
    p,
    new T.LatheGeometry(
      profile.map(([r, z]) => new T.Vector2(r * wide, z * length)),
      32,
    ),
    white,
  )
  body.rotation.x = 1.57
  if (jet) {
    ball(p, black, 0, 0.63, -3.28, 0.654, 0.696, 2.19, 24)
    box(p, white, 0, 0.98, -1.53, 0.9, 0.55, 1.69).rotation.x = 0.3
  } else {
    ball(p, 0x172c3f, 0, 0.38 * wide, -length * 0.815, wide * 0.817, 0.478 * wide, length * 0.093, 24)
    box(p, white, 0, 0.59 * wide, -length * 0.87, 0.075, 0.67, length * 0.148).rotation.x = -0.42
  }
  for (let d of [-1, 1]) {
    const x = d * wide
    if (!jet) {
      box(p, red, x * 0.979, -0.14, -0.18 * length, 0.063, 0.13, 0.92 * length)
      box(p, silver, x * 0.983, -0.27, -0.18 * length, 0.049, 0.045, 0.956 * length)
      const count = heavy ? 21 : prop ? 3 : 9
      for (let j = 0; j < count; j++)
        ball(
          p,
          black,
          0.968 * x,
          0.23 * wide,
          length * (-0.59 + (0.928 * j) / count),
          0.069,
          prop ? 0.286 : 0.16,
          prop ? 0.346 : 0.116,
          10,
        )
    }
    if (jet) {
      foil(
        p,
        [
          [0, -5.9],
          [d * 1.4, -4],
          [d * 7.1, 2.85],
          [d * 7.1, 3.59],
          [d * 1.06, 3.04],
          [0, 4.88],
        ],
        white,
        -0.16,
        0.275,
      )
      foil(
        p,
        [
          [d * 6.51, 2.18],
          [d * 7.16, 2.89],
          [d * 7.16, 3.59],
          [d * 6.51, 3.51],
        ],
        red,
        0.121,
        0.02,
      )
      box(p, white, d * 1.08, -0.042, 1.24, 1.35, 1.31, 9.43)
      box(p, black, d * 1.08, -0.058, -3.49, 1, 0.9, 0.15)
      tail(d * 1.21, 3.26, 0.58, white, 0.98).rotation.order = 'ZXY'
      box(p, red, d * 1.21, 3.35, 6.25, 0.24, 0.39, 1.22)
      foil(
        p,
        [
          [0, 3.8],
          [d * 4.46, 6.58],
          [d * 4.63, 7.66],
          [d * 0.92, 7.1],
        ],
        white,
        0.01,
        0.19,
      )
    } else {
      const span = prop ? 7.7 : heavy ? 10.39 : 8.45,
        sweep = prop ? 0 : heavy ? 4.92 : 3.24
      const wing = foil(
        p,
        [
          [d * 0.34, -1.69],
          [d * span, sweep - 0.95],
          [d * span, sweep + 0.05],
          [d * 3, 1.36],
          [d * 0.42, 1.69],
        ],
        white,
        prop ? 0.59 : -0.48,
        0.2,
      )
      wing.rotation.order = 'ZXY'
      wing.rotation.z = d * 0.045
      const y = (prop ? 0.59 : -0.48) + span * 0.045
      box(p, red, d * (span - 0.26), y + 0.121, sweep - 0.48, 0.649, 0.246, 1.12)
      if (!prop) box(p, red, d * span, y + 0.627, sweep - 0.31, 0.115, 1.2, 0.92).rotation.x = 0.3
      box(
        p,
        mat(d === 1 ? 0x54ffb3 : 0xff3c3c, true),
        d * (span + 0.063),
        y + 0.23,
        sweep - 0.949,
        0.161,
        0.18,
        0.18,
      )
      foil(
        p,
        [
          [0, length * 0.58],
          [d * 3.74, length * 0.871],
          [d * 3.84, length * 0.965],
          [0, length * 0.892],
        ],
        white,
        0.17,
        0.155,
      )
      box(p, red, d * 3.6, 0.25, length * 0.921, 0.41, 0.234, 0.837)
    }
    if (!prop) {
      const nx = d * (jet ? 1.1 : heavy ? 4.31 : 1.61),
        nz = jet ? 5.76 : heavy ? -0.22 : 3.48,
        ny = jet ? 0 : heavy ? -1.31 : 0.37,
        r = jet ? 0.69 : heavy ? 0.92 : 0.59
      box(p, white, nx, ny + 0.35, nz, 0.25, heavy ? 1.24 : 0.34, 2.53)
      rod(p, jet ? silver : white, nx, ny, nz, r, jet ? 2.44 : 3.14, 24, 0.91).rotation.x = 1.57
      for (let t of [-1, 1]) {
        const z = nz + t * (jet ? 1.22 : 1.57)
        loop(p, silver, nx, ny, z, r * (t > 0 ? 0.83 : 0.93), 0.08)
        rod(p, black, nx, ny, z, r * (t > 0 ? 0.81 : 0.92), 0.16, 24).rotation.x = 1.57
        ball(p, silver, nx, ny, z + 0.1 * t, r * 0.27, r * 0.27, r * 0.41)
      }
      ball(
        engines,
        mat(jet ? 0x9eeaff : 0xffbb72, true),
        nx,
        ny,
        nz + (jet ? 1.4 : 1.78),
        r * 0.55,
        r * 0.55,
        jet ? 2.4 : 0.7,
      )
    }
    rod(gear, silver, d * 1.31, -1.06, 1.4, 0.097, 1.26, 8)
    rod(gear, black, d * 1.31, -1.59, 1.4, 0.41, 0.37, 14).rotation.z = 1.57
  }
  if (!jet) {
    tail(0, length * 0.936 - 3, 0.41, red, prop ? 0.64 : 1.1)
    box(p, white, 0, prop ? 2.07 : 3.42, length * 0.935, 0.269, 0.22, 1.38).rotation.x = 0.012
  }
  rod(gear, silver, 0, -1.04, -length * 0.63, 0.089, 1.41, 8)
  rod(gear, black, 0, -1.67, -length * 0.63, 0.326, 0.29, 16).rotation.z = 1.57
  if (prop) {
    for (let j = 0; j < 3; j++) {
      const g = group(blades, 0, 0, -length)
      g.rotation.z = j * 2.0944
      box(g, black, 0, 1, 0, 0.212, 1.94, 0.09)
      box(g, red, 0, 1.84, 0, 0.247, 0.163, 0.14)
    }
    ball(p, red, 0, 0, -length, 0.43, 0.43, 0.66)
  }
  bake(p)
  bake(gear)
  bake(blades)
  bake(engines)
  root.scale.setScalar(drone ? 0.79 : heavy ? 2.5 : prop ? 0.76 : 1)
  return { root, gear, blades, engines, lift: root.scale.x * 2.04 }
}
