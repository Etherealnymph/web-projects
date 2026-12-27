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
  function tail(x, z, y, color, h = 1, parent = p) {
    const shape = new T.Shape()
    shape.moveTo(0, 0.02)
    shape.lineTo(2.61, 3.13 * h)
    shape.lineTo(3.6, 3.13 * h)
    shape.lineTo(3.21, 0)
    shape.closePath()
    const m = mesh(
      parent,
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
  // Small paint panels are baked into the same vertex-colour batch as the wing.
  // Keep a physical gap between each layer at grazing angles.
  const slate = drone ? 0x25273d : 0x344860,
    edge = drone ? 0xb96f69 : 0x9aafbf
  const marks = (dir, points, color, y, parent = p) => {
    const verts = points.map(([x, z]) => new T.Vector2(dir * x, -z))
    const shape = new T.Shape(verts)
    const panel = mesh(parent, new T.ShapeGeometry(shape), color, 0, y, 0)
    panel.rotation.x = -Math.PI / 2
    return panel
  }
  const moving = [],
    guns = [],
    nozzles = []
  function elevator(dir, radius, pivotZ, y, sweep, width, colour) {
    const hinge = group(root, dir * radius, y, pivotZ)
    hinge.rotation.y = -dir * Math.atan(sweep)
    foil(
      hinge,
      [
        [0, -0.04],
        [dir * width, -0.04],
        [dir * width, 0.28],
        [0, 0.43],
      ],
      colour,
      -0.046,
      0.092,
    )
    // The bearing is recessed so that the gap stays visible at full deflection.
    box(hinge, slate, dir * (width / 2), 0, -0.011, width + 0.078, 0.108, 0.079)
    if (jet)
      marks(
        dir,
        [
          [width - 0.57, 0.014],
          [width, 0.014],
          [width, 0.27],
          [width - 0.28, 0.305],
        ],
        red,
        0.096,
        hinge,
      )
    bake(hinge)
    moving.push({ dir, hinge })
  }
  function jetDetail(d) {
    const mark = (vertices, c, y = 0.177) => marks(d, vertices, c, y)
    mark(
      [
        [1.81, -3.39],
        [7.05, 2.91],
        [6.45, 2.88],
        [1.81, -2.5],
      ],
      slate,
    )
    mark(
      [
        [1.82, -2.28],
        [6.4, 3.06],
        [5.1, 2.93],
        [1.82, 0.16],
      ],
      edge,
    )
    mark(
      [
        [1.84, -1.83],
        [5.55, 2.57],
        [5.13, 2.49],
        [1.84, -0.98],
      ],
      white,
      0.203,
    )
    mark(
      [
        [1.83, 1.17],
        [3.23, 1.96],
        [5.74, 2.41],
        [6.45, 3.44],
        [1.83, 3.015],
      ],
      drone ? 0x383a52 : 0x53657a,
      0.193,
    )
    mark(
      [
        [1.87, 2.47],
        [6.23, 2.91],
        [6.36, 3.02],
        [1.87, 2.575],
      ],
      slate,
      0.207,
    )
    mark(
      [
        [5.13, 1.17],
        [5.42, 1.52],
        [5.73, 3.41],
        [5.42, 3.365],
      ],
      red,
      0.221,
    )
    mark(
      [
        [4.82, 0.85],
        [4.96, 1.02],
        [5.248, 3.37],
        [5.12, 3.36],
      ],
      slate,
      0.218,
    )
    mark(
      [
        [2.09, -1.02],
        [2.38, -0.71],
        [2.59, 2.13],
        [2.35, 1.95],
      ],
      slate,
      0.186,
    )
    for (let j = 0; j < 5; j++) {
      box(p, slate, 1.33 * d, 0.632, -1.65 + j * 0.24, 0.64, 0.049, 0.1).rotation.y = d * -0.15
    }
    // Wingtip rail and cap lights. The training rounds sit below the leading edge.
    rod(p, slate, d * 7.11, 0.07, 2.72, 0.091, 2.73, 8).rotation.x = 1.57
    rod(p, red, d * 7.11, 0.07, 1.29, 0.092, 0.36, 8, 0).rotation.x = -1.57
    ball(p, mat(d > 0 ? 0x60ffd2 : 0xff4d48, true), d * 7.12, 0.07, 4.04, 0.105, 0.097, 0.14, 8)
    if (!drone) {
      box(p, slate, d * 4.18, -0.275, 1.76, 0.17, 0.51, 1.75)
      rod(p, 0xd3dce5, d * 4.18, -0.58, 0.87, 0.141, 3.53, 12).rotation.x = 1.57
      rod(p, slate, d * 4.18, -0.58, -1.176, 0.142, 0.58, 12, 0).rotation.x = -1.57
      rod(p, red, d * 4.18, -0.58, -0.59, 0.154, 0.141, 12).rotation.x = 1.57
      box(p, edge, d * 4.18, -0.58, 2.31, 0.7, 0.055, 0.45)
      box(p, edge, d * 4.18, -0.58, 2.31, 0.055, 0.7, 0.45)
    }
    const fin = group(p, d * 1.21, 0.54, 3.26)
    fin.rotation.z = -d * 0.255
    tail(0, 0, 0, white, 0.98, fin)
    // Two-tone fin, painted both sides and capped at the top.
    box(fin, slate, 0, 2.46, 2.813, 0.242, 0.292, 1.5)
    box(fin, red, 0, 2.913, 3.038, 0.244, 0.362, 1.153)
    box(fin, edge, 0, 1.745, 2.79, 0.235, 0.21, 0.79).rotation.x = -0.64
    mark(
      [
        [1.83, 5.18],
        [4.43, 6.7],
        [4.58, 7.58],
        [3.86, 7.45],
      ],
      slate,
      0.267,
    )
    mark(
      [
        [3.55, 6.09],
        [3.9, 6.32],
        [4.16, 7.52],
        [3.795, 7.44],
      ],
      red,
      0.287,
    )
    if (!drone) elevator(d, 1.85, 7.269, 0.12, 0.147, 2.775, edge)
  }
  function actuator(d) {
    const mount = group(
      root,
      d * (jet ? 3.1 : 3.24),
      jet ? -0.172 : prop ? 0.43 : -0.442,
      jet ? -2.7 : prop ? -1.85 : heavy ? -0.51 : -0.93,
    )
    const fire = mat(0xffb444, true),
      core = mat(0xffffcd, true)
    rod(mount, fire, 0, 0, -0.81, 0.285, 2.5, 7, 0.021).rotation.x = -1.57
    ball(mount, core, 0, 0, -0.33, 0.337, 0.239, 0.51, 7)
    bake(mount)
    mount.visible = false
    guns.push({ d, mount })
    if (jet) {
      rod(p, black, d * 3.1, -0.17, -1.14, 0.122, 3.13, 10).rotation.x = 1.57
      rod(p, edge, d * 3.1, -0.17, -0.657, 0.186, 1.86, 10).rotation.x = 1.57
    }
  }
  function turbine(x, y, z, r) {
    const g = group(engines, x, y, z)
    if (jet) {
      for (let j = 0; j < 16; j++) {
        const a = (j * Math.PI) / 8
        box(
          p,
          j % 2 ? 0x465668 : 0x334254,
          x + r * 0.76 * Math.cos(a),
          y + r * 0.76 * Math.sin(a),
          z - 0.04,
          r * 0.135,
          r * 0.277,
          0.46,
        ).rotation.z = a
      }
      loop(p, slate, x, y, z + 0.178, r * 0.716, 0.056, 24)
      loop(p, mat(drone ? 0xffb068 : 0xffba76, true), x, y, z + 0.19, r * 0.535, 0.061, 24)
      rod(g, mat(0x8ecfff, true), 0, 0, 1.62, r * 0.62, 3.24, 16, 0).rotation.x = 1.57
      ball(g, mat(0xfff0b7, true), 0, 0, 0.41, r * 0.614, r * 0.614, 1.15)
      ball(g, mat(0xffffff, true), 0, 0, 0.23, r * 0.424, r * 0.424, 1.78)
    } else {
      ball(g, mat(0xffb865, true), 0, 0, 0.07, r * 0.462, r * 0.462, 0.28)
    }
    bake(g)
    nozzles.push(g)
  }
  // Animate independent control surfaces. All static detail stays batched.
  let deflection = 0,
    elevatorAngle = 0,
    jetPower = 1
  function update(dt, keys, s, calm) {
    const a = 1 - Math.exp(-dt * 14)
    deflection += ((keys.roll || 0) * 0.48 - deflection) * a
    elevatorAngle += ((keys.pitch || 0) * 0.51 - elevatorAngle) * a
    for (const { dir, hinge } of moving)
      hinge.rotation.x = Math.min(0.75, Math.max(-0.75, -elevatorAngle - dir * deflection))
    for (const { d, mount } of guns) {
      mount.visible = !calm && s.cooldown > 0.038 && (s.rev % 2 ? -1 : 1) === d
      mount.scale.z = 0.64 + s.cooldown * 6
    }
    engines.visible = !!(keys.boost || s.throttle > 0.91) && s.speed > s.model.rotate * 0.78
    const target = keys.boost ? 1.52 : 0.72
    jetPower += (target - jetPower) * a
    for (const g of nozzles) g.scale.z = jetPower * (calm ? 1 : 1 + 0.042 * Math.sin(s.time * 62))
  }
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
    ball(p, slate, 0, 0.608, -3.28, 0.753, 0.77, 2.58, 24)
    ball(p, 0x082037, 0, 0.753, -3.37, 0.717, 0.751, 2.13, 24)
    ball(p, 0x367994, -0.161, 1.156, -3.66, 0.318, 0.36, 1.36, 20)
    ball(p, edge, 0, 0.741, -3.58, 0.756, 0.794, 0.081, 16)
    ball(p, white, 0, 0.826, -0.78, 0.711, 0.511, 2.29, 16)
    ball(p, slate, 0, 0.93, 1.426, 0.32, 0.167, 2.85, 16)
    rod(p, slate, 0, 0, -8.2, 0.029, 1.678, 12, 0.189).rotation.x = 1.57
    ball(p, red, 0, 0.127, 8.64, 0.208, 0.184, 0.419)
    box(p, slate, 0, 0.329, 8.722, 0.12, 0.124, 0.549)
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
      jetDetail(d)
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
      if (!drone) elevator(d, 0.8, length * 0.906, 0.242, 0.0188 * length, 2.52, 0xbdc9d5)
      if (!prop) {
        const a = (sweep + 0.05 - 1.36) / (span - 3)
        for (const dist of [3.49, 5.25, 6.78]) {
          const z = 1.36 + (dist - 3) * a
          ball(p, silver, d * dist, -0.451 + dist * 0.045, z - 0.14, 0.096, 0.126, 0.46, 8)
        }
        const stripe = box(
          p,
          0xb4c4d0,
          d * ((3 + span) / 2),
          -0.223 + 0.045 * ((3 + span) / 2),
          (1.36 + sweep + 0.05) / 2 - 0.395,
          (span - 3) * Math.sqrt(1 + a * a),
          0.031,
          0.044,
        )
        stripe.rotation.set(0, -d * Math.atan(a), d * 0.043, 'YXZ')
      }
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
      turbine(nx, ny, nz + (jet ? 1.22 : 1.57), r)
    }
    if (!drone) actuator(d)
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
  engines.visible = drone
  root.scale.setScalar(drone ? 0.79 : heavy ? 2.5 : prop ? 0.76 : 1)
  return { root, gear, blades, engines, update, lift: root.scale.x * 2.04 }
}
