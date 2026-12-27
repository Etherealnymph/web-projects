/* Local Z decreases toward the leading coupler. Locomotives are assembled from
   pipes, sheet panels and castings. Passenger cars share their static mesh. */
window.RollingStock = (() => {
  const {
    T,
    pi,
    add,
    group,
    place,
    vec,
    body,
    glass,
    lit,
    Build,
    textBoard,
    object,
    color,
    dispose,
  } = Forge
  const { rng, LANE, trains, clamp } = Rail
  const iron = 0x343b40,
    shadow = 0x141a1f,
    black = 0x1e262b,
    steel = 0x8e9998,
    polish = 0xcad2ca,
    bronze = 0xd5a059,
    cream = 0xf9eacf,
    red = 0xb42d22,
    pane = 0x294651,
    reflection = 0x588097,
    wood = 0x8a5942
  const sign = [-1, 1]
  function base(b, L, steam = false, skirt = false) {
    const width = skirt ? 1.94 : steam ? 2.63 : 2.92
    b.box(black, 0, 1.04, 0, width, 0.27, L - 0.62)
    b.box(iron, 0, 0.86, 0, 1.34, 0.31, L - 0.8)
    for (const side of sign) {
      b.box(iron, side * (width / 2 - 0.16), 1.12, 0, 0.21, 0.39, L - 0.76)
      for (const d of sign) {
        b.box(iron, side * 0.79, 0.91, d * (L / 2 - 0.22), 0.33, 0.31, 0.44)
        b.cyl(black, side * 0.79, 0.9, d * (L / 2 - 0.095), 0.21, 0.15, 'z', 10)
      }
      b.box(shadow, 0, 0.88, side * (L / 2 - 0.04), 0.31, 0.29, 0.44)
    }
    if (steam) return
    b.box(iron, 0, 0.76, 0, 1.86, 0.65, Math.min(L * 0.39, 7.15))
    for (let i = -1; i <= 1; i++) b.box(steel, 0, 0.73, i * 2.3, 1.91, 0.695, 0.073)
    for (const side of sign)
      for (const d of sign) {
        const z = d * (L * 0.32)
        b.box(iron, side * 0.86, 0.73, z, 0.27, 0.37, 3.55)
        for (const u of sign) {
          const zz = z + u * 1.21
          b.cyl(black, side * 0.764, 0.457, zz, 0.465, 0.166, 'x', 12)
          b.cyl(steel, side * 0.82, 0.457, zz, 0.405, 0.1, 'x', 12)
          b.cyl(iron, side * 0.88, 0.457, zz, 0.362, 0.117, 'x', 12)
          b.cyl(steel, side * 0.968, 0.457, zz, 0.132, 0.126, 'x', 10)
          b.box(black, side * 1.034, 0.74, zz, 0.16, 0.26, 0.35)
        }
        for (let i = -1; i <= 1; i++)
          b.cyl(steel, side * 0.983, 0.76, z + i * 0.26, 0.114, 0.39, 'y', 7)
      }
  }
  function plaque(g, train, x, y, z, side, w = 1.34, h = 0.34) {
    const label = train.type === 'steam' && w >= 2 ? train.fullName : train.code
    const m = textBoard(g, label, w, h, {
      bg: train.type === 'steam' ? '#882c23' : '#263a44',
      ink: '#ffe2a1',
      stroke: '#c59159',
    })
    m.position.set(x, y, z)
    m.rotation.y = side * pi * 0.5
    return m
  }
  function topShell(b, c, L, h = 3.86, ext = 0.0) {
    const w = 1.55 + ext
    b.box(c, 0, h, 0, w * 2, 0.12, L)
    b.box(c, 0, h + 0.193, 0, 2.11, 0.17, L - 0.07)
    for (const s of sign) {
      b.box(c, s * 1.264, h + 0.105, 0, 0.6, 0.152, L - 0.03, 0, 0, -s * 0.33)
      b.box(color(c, 0.72), s * (w + 0.02), h - 0.063, 0, 0.057, 0.092, L)
    }
  }
  function steamLoco(g, t, b, light, f) {
    const L = t.length,
      c = t.body,
      paint = t.band,
      front = -6.34
    base(b, L, true)
    b.cyl(c, 0, 2.87, -1.05, 1.079, 10.58, 'z', 36)
    b.cyl(0x24282a, 0, 2.87, -5.38, 1.105, 1.88, 'z', 36)
    // Feed pipes run from the footplate over the top of the boiler. The
    // access plates, injector and hose runs differ on each side.
    for (const q of sign) {
      const pos = (z, a, r = 1.116) => vec(q * r * Math.sin(a), 2.87 + r * Math.cos(a), z)
      const offset = q > 0 ? 0.576 : 0.026
      for (const z of [-2.42, 0.78, 2.43]) {
        const rise = z + offset
        for (let i = 0; i < 6; i++) {
          const k = 1.185 - i * 0.184
          b.pipe(i === 0 ? bronze : iron, pos(rise, k), pos(rise - 0.01, k - 0.184), 0.037, 7)
        }
        for (const i of [0, 1, 2]) {
          b.cyl(steel, 1.152 * q, 3.23, rise + 0.043 * i, 0.021, 0.137, 'x', 7)
        }
      }
      const jx = q * 1.239,
        valve = q < 0 ? 2.8 : -2.853
      b.cyl(black, jx, 2.492, valve, 0.139, 0.75, 'y', 12)
      for (const h of [2.148, 2.293, 2.778, 2.89]) b.cyl(steel, jx, h, valve, 0.162, 0.041, 'y', 13)
      b.cyl(bronze, jx, 2.614, valve, 0.177, 0.223, 'x', 12)
      b.hoop(0x932917, 1.436 * q, 2.614, valve, 0.149, 0.023, 'x', 15)
      b.cyl(iron, 1.398 * q, 2.614, valve, 0.039, 0.176, 'x', 6)
      for (let i = 0; i < 3; i++)
        b.box(red, 1.432 * q, 2.614, valve, 0.039, 0.035, 0.284, (i * pi) / 3)
      for (let j = 0; j < 3; j++) {
        const x = q * (1.129 + j * 0.068)
        b.cyl(j === 0 ? steel : iron, x, 2.124 + j * 0.112, -0.662, 0.036, 7.499, 'z', 8)
        b.pipe(
          j === 0 ? bronze : steel,
          vec(x, 2.124 + j * 0.112, 3.061),
          vec(x, 2.716, 3.476 + j * 0.066),
          0.037,
        )
      }
      for (let j = 0; j < 20; j++)
        b.cyl(iron, 1.304 * q, 3.756, -6.156 + j * 0.091, 0.027, 0.11, 'x', 6)
      for (const v of [-1, 1]) {
        const x = (0.777 + 0.089 * v) * q
        b.pipe(iron, vec(x, 1.274, -6.791), vec(x, 0.724, -7.119), 0.052)
        b.pipe(iron, vec(x, 0.724, -7.119), vec(x + 0.071 * q, 0.689, -7.347), 0.049)
        b.cyl(steel, x + 0.071 * q, 0.689, -7.332, 0.081, 0.066, 'z', 7)
      }
    }
    for (let i = 0; i < 7; i++) {
      const z = 3.77 - i * 1.48
      b.cyl(i === 0 ? bronze : 0x515351, 0, 2.87, z, 1.102, 0.076, 'z', 32)
      b.cyl(black, 0, 2.87, z - 0.045, 1.107, 0.023, 'z', 32)
    }
    // Smokebox and front door, brass dogs, hand wheel, number plate.
    for (const [r, z, h, c] of [
      [1.125, -6.35, 0.164, iron],
      [1.01, -6.47, 0.16, black],
      [0.858, -6.57, 0.1, 0x363a3a],
      [0.654, -6.62, 0.076, t.body],
    ]) {
      b.cyl(c, 0, 2.87, z, r, h, 'z', 36)
    }
    b.hoop(steel, 0, 2.87, -6.58, 0.909, 0.036)
    for (let i = 0; i < 16; i++) {
      const a = (i * pi) / 8
      b.box(
        i % 2 ? steel : bronze,
        Math.cos(a) * 0.886,
        2.87 + Math.sin(a) * 0.886,
        -6.629,
        0.135,
        0.065,
        0.09,
        0,
        0,
        a,
      )
    }
    b.cyl(red, 0, 2.95, -6.699, 0.38, 0.119, 'z', 24)
    b.hoop(bronze, 0, 2.95, -6.763, 0.354, 0.022)
    for (let j = 0; j < 6; j++) {
      const k = (j * pi) / 3
      b.box(
        cream,
        0.13 * Math.cos(k),
        2.95 + 0.13 * Math.sin(k),
        -6.77,
        0.206,
        0.044,
        0.031,
        0,
        0,
        k,
      )
    }
    b.box(bronze, 0, 2.39, -6.715, 0.83, 0.26, 0.063)
    plaque(g, t, 0, 2.39, -6.754, 2, 0.79, 0.219)
    // Stack, steam dome, sandboxes, bell and whistle.
    for (const [r, y, h, top] of [
      [0.51, 3.94, 0.26, 0.72],
      [0.335, 4.28, 0.59, 1.18],
      [0.403, 4.595, 0.13, 1.15],
      [0.483, 4.688, 0.097, 0.94],
    ]) {
      b.cyl(black, 0, y, -5.17, r, h, 'y', 24, top)
    }
    b.cyl(0x08090a, 0, 4.739, -5.17, 0.4, 0.006, 'y', 24)
    for (const z of [-3.14, -0.87, 1.57]) {
      const radius = z === -0.87 ? 0.49 : 0.391
      b.cyl(iron, 0, 3.965, z, radius + 0.14, 0.25, 'y', 16, 0.81)
      b.cyl(c, 0, 4.19, z, radius, 0.415, 'y', 20)
      b.egg(c, 0, 4.39, z, radius, 0.156, radius, 16)
      b.cyl(steel, 0, 4.242, z, radius + 0.008, 0.04, 'y', 20)
    }
    b.cyl(bronze, 0, 4.26, 3.21, 0.082, 0.88)
    b.cyl(bronze, 0.27, 4.193, 3.25, 0.06, 0.72)
    for (const q of [-1, 1]) {
      const x = q * 1.21
      b.box(c, q * 1.02, 1.94, -1.17, 0.95, 0.143, 10.4)
      b.box(paint, q * 1.496, 1.919, -1.17, 0.038, 0.103, 10.4)
      b.cyl(bronze, q * 1.108, 3.195, -1.079, 0.034, 10.6, 'z', 8)
      b.cyl(steel, q * 1.132, 2.393, -0.85, 0.063, 9.3, 'z', 8)
      for (let i = 0; i < 7; i++) {
        const z = 3.617 - i * 1.52
        b.cyl(steel, q * 1.094, 3.195, z, 0.033, 0.21, 'x', 6)
        b.cyl(iron, q * 0.861, 2.36, z, 0.038, 1.17, 'y', 6)
        b.cyl(black, q * 1.39, 1.956, z, 0.051, 0.17, 'y', 6)
      }
      b.pipe(bronze, vec(x, 2.069, 2.42), vec(x, 2.06, -1.9), 0.062)
      b.pipe(bronze, vec(x, 2.06, -1.9), vec(q * 0.466, 3.86, -2.25), 0.066)
      b.cyl(black, q * 1.12, 0.94, -4.08, 0.44, 1.27, 'z', 16)
      b.cyl(steel, q * 1.12, 0.94, -4.72, 0.382, 0.09, 'z', 16)
      b.cyl(paint, q * 1.12, 0.94, -4.79, 0.325, 0.065, 'z', 16)
      b.box(c, x, 2.86, -5.376, 0.058, 1.6, 2.1)
      b.box(iron, x, 3.767, -5.27, 0.069, 0.41, 1.95, 0.14, 0, -q * 0.45)
      b.box(iron, x, 2.04, -5.3, 0.086, 0.055, 2.1)
      b.box(paint, x, 2.417, -5.35, 0.07, 0.083, 2.03)
      // Steps, footboard, pneumatic reservoirs and front buffers.
      b.cyl(0x2b3234, x, 1.475, 2.62, 0.222, 2.45, 'z', 12)
      b.cyl(steel, x, 1.475, 3.31, 0.234, 0.051, 'z')
      for (let j = 0; j < 3; j++)
        b.box(steel, q * 1.404, 0.52 + j * 0.34, -6.25, 0.381, 0.065, 0.66)
      b.cyl(steel, q * 1.28, 1.88, -6.68, 0.03, 1.13)
      b.cyl(black, q * 0.99, 1.69, -6.652, 0.179, 0.28, 'z')
      light.cyl(0xffd484, q * 0.99, 1.69, -6.802, 0.125, 0.028, 'z', 12)
    }
    b.box(red, 0, 1.207, -6.681, 3.23, 0.463, 0.33)
    b.box(black, 0, 0.599, -7.07, 2.86, 0.64, 0.175, 0.39)
    for (let j = -7; j <= 7; j++) b.box(paint, j * 0.184, 0.608, -7.18, 0.113, 0.69, 0.125, 0.398)
    b.box(steel, 0, 0.226, -7.345, 2.91, 0.124, 0.151)
    b.box(iron, 0, 0.997, -7.119, 0.41, 0.358, 0.75)
    // Cab with hollow side windows and a visible seated driver.
    b.box(c, 0, 1.963, 5.36, 3.13, 1.45, 3.49)
    b.box(iron, 0, 3.28, 6.98, 3.05, 1.76, 0.12)
    b.box(c, 0, 3.29, 3.81, 3.13, 1.77, 0.15)
    b.box(shadow, 0, 2.604, 5.266, 2.976, 0.128, 3.12)
    for (const q of sign) {
      for (const z of [3.89, 5.27, 6.93]) b.box(c, q * 1.492, 3.294, z, 0.15, 1.652, 0.141)
      b.box(c, q * 1.479, 3.958, 5.411, 0.174, 0.251, 3.118)
      b.box(bronze, q * 1.565, 2.692, 5.449, 0.043, 0.083, 3.29)
      b.box(paint, q * 1.561, 1.487, 5.377, 0.04, 0.145, 3.25)
      b.box(pane, q * 1.229, 3.39, 3.726, 0.43, 0.75, 0.067)
      b.box(pane, q * 1.449, 3.287, 4.59, 0.04, 1.11, 1.176)
      b.box(reflection, q * 1.482, 3.697, 4.59, 0.04, 0.206, 1.176)
      plaque(g, t, q * 1.578, 2.142, 4.834, q)
      b.cyl(steel, q * 1.599, 2.192, 6.683, 0.031, 1.88)
      for (let i = 0; i < 3; i++) b.box(steel, q * 1.49, 0.43 + i * 0.3, 6.21, 0.36, 0.054, 0.82)
      b.box(0x355061, q * 0.899, 2.869, 5.93, 0.47, 0.602, 0.36)
      b.egg(0xdba47f, q * 0.899, 3.398, 5.896, 0.169, 0.223, 0.179)
      b.cyl(0x1e3445, q * 0.899, 3.571, 5.865, 0.221, 0.118)
    }
    b.box(black, 0, 4.16, 5.31, 3.36, 0.23, 3.89)
    b.box(iron, 0, 4.315, 5.31, 2.622, 0.12, 3.83)
    b.box(shadow, 0, 4.438, 5.41, 1.14, 0.151, 1.354)
    b.cyl(iron, 0, 4.036, -6.36, 0.294, 0.431, 'z', 20)
    b.cyl(bronze, 0, 4.036, -6.612, 0.274, 0.092, 'z', 20)
    light.cyl(0xffefb9, 0, 4.036, -6.675, 0.22, 0.04, 'z', 20)
    f.flue = vec(0, 4.88, -5.17)
    f.lamp = vec(0, 4.036, -6.73)
  }

  function running(g, b, f, t) {
    const rim = 0x353d42
    const express = t.shape === 'rm',
      freight = t.shape === 'qj'
    const driversCount = express ? 3 : freight ? 5 : 4
    const rWheel = express ? 0.911 : freight ? 0.742 : t.shape === 'js' ? 0.794 : 0.765
    const spacing = rWheel * 2 + 0.127
    const span = spacing * (driversCount - 1),
      lead = express ? 0.612 : 0.17
    const pos = (i) => -span * 0.5 + i * spacing
    const wheel = group(),
      a = new Build()
    for (const q of sign) {
      a.cyl(black, 0.768 * q, 0, 0, 0.843, 0.194, 'x', 28)
      a.cyl(polish, 0.851 * q, 0, 0, 0.841, 0.082, 'x', 32)
      a.cyl(red, 0.886 * q, 0, 0, 0.791, 0.061, 'x', 32)
      a.cyl(shadow, 0.917 * q, 0, 0, 0.735, 0.045, 'x', 28)
      for (let i = 0; i < 9; i++) {
        a.box(red, 0.969 * q, 0, 0, 0.078, 1.476, 0.078, (i * pi) / 9)
      }
      a.cyl(steel, 0.966 * q, 0, 0, 0.231, 0.176, 'x', 12)
      a.cyl(red, 1.016 * q, 0, 0, 0.197, 0.114, 'x', 12)
      // Quarter the left/right crankpins. Both sides are driven by wheel
      // angle, so the running gear also lines up during slow motion.
      a.cyl(steel, q, q > 0 ? 0 : 0.43, q > 0 ? 0.43 : 0, 0.102, 0.153, 'x', 12)
      a.box(
        0xc44129,
        0.974 * q,
        q > 0 ? 0 : -0.568,
        q > 0 ? -0.568 : 0,
        0.088,
        0.648,
        0.215,
        q < 0 ? pi * 0.5 : 0,
      )
    }
    a.cyl(iron, 0, 0, 0, 0.116, 1.536, 'x', 8)
    a.bake(wheel, body)
    const drivers = []
    for (let i = 0; i < driversCount; i++) {
      const driver = add(g, wheel.clone(), 0, rWheel, lead + pos(i))
      driver.scale.set(1, rWheel / 0.843, rWheel / 0.843)
      drivers.push(driver)
    }
    const rods = []
    for (const side of sign) {
      const bar = group(g),
        d = new Build()
      d.box(polish, 0, 0, 0, 0.101, 0.141, span + 0.062)
      d.box(red, side * 0.055, 0, 0, 0.026, 0.052, span + 0.047)
      for (let i = 0; i < driversCount; i++) {
        d.cyl(iron, 0, 0, pos(i), 0.176, 0.175, 'x', 12)
        d.cyl(polish, 0.053 * side, 0, pos(i), 0.103, 0.142, 'x', 10)
      }
      d.bake(bar, body)
      const push = group(g),
        m = new Build()
      m.box(polish, 0, 0, 0, 0.105, 0.179, 1)
      m.box(iron, 0.061 * side, 0, 0, 0.02, 0.075, 0.974)
      m.bake(push, body)
      const shoe = group(g),
        j = new Build()
      j.cyl(polish, 0, 0, -0.585, 0.061, 1.17, 'z', 12)
      j.box(0x4c575e, 0, 0, 0, 0.268, 0.276, 0.397)
      j.cyl(black, 0.112 * side, 0, 0, 0.131, 0.102, 'x', 14)
      j.cyl(bronze, 0.171 * side, 0, 0, 0.082, 0.064, 'x', 12)
      j.bake(shoe, body)
      for (const h of [-0.151, 0.151])
        b.box(steel, 1.368 * side, rWheel + h, -3.146, 0.119, 0.045, 1.427)
      const crank = lead + pos(Math.floor((driversCount - 1) * 0.5))
      rods.push({ side, bar, push, shoe, crank, rod: crank + 3.118 })
      for (const [z, r] of express
        ? [
            [-5.18, 0.506],
            [-3.79, 0.506],
            [5.11, 0.648],
          ]
        : [
            [-5.15, 0.544],
            [5.01, 0.613],
          ]) {
        b.cyl(black, 0.763 * side, r, z, r, 0.23, 'x', 16)
        b.cyl(steel, 0.85 * side, r, z, r * 0.97, 0.12, 'x', 16)
        b.cyl(rim, 0.924 * side, r, z, r * 0.82, 0.044, 'x', 16)
        b.cyl(red, 0.961 * side, r, z, 0.21, 0.099, 'x', 10)
        b.cyl(steel, 0.992 * side, r, z, 0.088, 0.14, 'x', 8)
      }
    }
    f.rods = rods
    f.drive = (s) => {
      const a = -s / rWheel,
        throwR = (0.43 * rWheel) / 0.843
      for (const w of drivers) w.rotation.x = a
      for (const { side, bar, push, shoe, crank, rod } of rods) {
        const phase = side > 0 ? a : a - pi * 0.5
        const dy = -throwR * Math.sin(phase),
          dz = throwR * Math.cos(phase)
        bar.position.set(side * 1.128, rWheel + dy, lead + dz)
        // Solve slider-crank geometry. The connecting rod cannot stretch.
        const span = Math.sqrt(rod * rod - dy * dy),
          piston = crank + dz - span
        shoe.position.set(side * 1.322, rWheel, piston)
        push.position.set(side * 1.271, rWheel + 0.5 * dy, piston + span * 0.5)
        push.scale.z = rod
        push.rotation.x = -Math.atan2(dy, span)
      }
    }
  }
  function tender(g, t, b) {
    base(b, 10.47)
    b.box(t.body, 0, 2.073, 0, 3.02, 1.77, 9.84)
    b.box(black, 0, 3.03, 0, 2.92, 0.27, 9.69)
    b.box(t.body, 0, 3.463, 0, 2.91, 0.617, 9.77)
    const random = rng(44)
    for (let i = 0; i < 102; i++) {
      const x = (random() - 0.5) * 2.35,
        z = (random() - 0.5) * 7.48
      b.gem(
        color(iron, 0.36 + random() * 0.45),
        x,
        3.77 + (1.25 - Math.abs(x)) * 0.245,
        z,
        0.23 + random() * 0.33,
        0.16 + random() * 0.24,
        0.39 + random() * 0.28,
        random() * 6,
      )
    }
    for (const side of sign) {
      for (const h of [1.69, 2.872, 3.482])
        for (let i = 0; i < 19; i++)
          b.cyl(0x545a56, 1.521 * side, h, i * 0.516 - 4.638, 0.026, 0.062, 'x', 6)
      for (let i = 0; i < 6; i++)
        b.cyl(steel, 1.556 * side, 1.07 + i * 0.409, 4.18, 0.024, 0.673, 'z', 7)
      b.box(t.band, side * 1.515, 1.51, 0, 0.042, 0.112, 9.75)
      b.box(bronze, side * 1.474, 3.173, 0, 0.061, 0.056, 9.819)
      for (let i = -5; i <= 5; i++) b.box(iron, side * 1.52, 2.265, i * 0.921, 0.086, 1.235, 0.089)
      plaque(g, t, side * 1.577, 2.253, 0, side, 2.6, 0.61)
    }
  }
  function pantograph(b, z) {
    for (const d of sign) {
      for (let i = -1; i <= 1; i++) {
        b.cyl(iron, d * 0.443, 4.411, z + i * 0.56, 0.117, 0.386, 'y', 7)
        b.cyl(0x7c5b42, d * 0.443, 4.498, z + i * 0.56, 0.144, 0.071, 'y', 8)
      }
      b.box(steel, d * 0.443, 4.542, z, 0.116, 0.106, 1.96)
      b.pipe(red, vec(d * 0.443, 4.55, z - 0.4), vec(d * 0.291, 5.15, z + 1.532), 0.051)
      b.pipe(red, vec(d * 0.291, 5.15, z + 1.532), vec(d * 0.451, 5.69, z - 0.376), 0.046)
      b.pipe(iron, vec(d * 0.4, 4.54, z + 0.482), vec(d * 0.309, 5.145, z + 1.396), 0.026)
      b.cyl(shadow, d * 0.306, 5.146, z + 1.509, 0.091, 0.1, 'x', 8)
      b.box(iron, 0, 5.718, z - 0.381 + d * 0.128, 2.04, 0.069, 0.089)
    }
  }
  function mainline(g, t, b, l, f, windows) {
    const L = t.length,
      paint = t.body,
      stripe = t.band
    const diesel = t.type === 'diesel',
      box = ['df', 'container', 'tank', 'doublecoal', 'box'].includes(t.shape)
    const express = ['df11', 'twin', 'ss9', 'ss9g', 'df4d'].includes(t.shape)
    const modern = t.code.startsWith('HX')
    const steelRoof = modern ? 0x5e666f : 0x6a7173
    const cabBand = modern ? 0x172832 : paint
    base(b, L)
    b.box(paint, 0, 2.571, 0, 3.135, 2.893, L - 3.321)
    b.box(stripe, 0, 2.595, 0, 3.166, modern ? 0.376 : 0.2, L - 3.322)
    b.box(cream, 0, 1.396, 0, 3.158, 0.072, L - 3.322)
    b.box(0x373f44, 0, 1.18, 0, 3.167, 0.146, L - 3.319)
    topShell(b, steelRoof, L - 3.321, 4.011)
    // Distinct roof and sill profiles. The cab nose is a continuous loft.
    const rake = box ? 0.118 : modern ? 0.491 : express ? 0.695 : 0.369
    const corner = box ? 0.144 : express ? 0.427 : modern ? 0.369 : 0.3
    const brow = express ? 2.766 : modern ? 2.812 : 2.905
    const rows = [
      1.117,
      1.305,
      1.36,
      1.432,
      1.874,
      2.15,
      2.478,
      2.695,
      brow,
      3.11,
      3.758,
      3.907,
      4.022,
      4.137,
      4.288,
    ]
    const panel = box ? 1.474 : express ? 1.33 : 1.368
    for (const s of sign) {
      const p = (x, y, offset = 0) => {
        const top = Rail.smooth((y - 3.83) / 0.473)
        const under = Rail.smooth((1.53 - y) / 0.482)
        const recess = (modern ? 0.072 : 0.04) * Math.abs(x) ** 2 + corner * Math.abs(x / 1.57) ** 5
        const front =
          L / 2 -
          0.243 -
          recess -
          rake * clamp((y - brow) / 1.209, 0, 1) -
          top * 0.52 -
          under * 0.113
        return vec(x * (1 - top * 0.326 - under * 0.044), y, s * (front + offset))
      }
      const P = (x, y, z) => vec(x, y, s * (L * 0.5 - z))
      for (let i = 0; i < rows.length - 1; i++) {
        const y = rows[i],
          h = rows[i + 1]
        const coat =
          i === 2
            ? cream
            : i === 0
              ? iron
              : i === 6
                ? stripe
                : i > 11
                  ? steelRoof
                  : i >= 8
                    ? cabBand
                    : paint
        for (let k = -6; k < 6; k++) {
          const u = (1.566 * k) / 6,
            v = (1.566 * (k + 1)) / 6
          b.face(coat, p(u, y), p(v, y), p(v, h), p(u, h))
        }
        for (const side of sign) {
          const x = side * 1.566
          const a = p(x, y),
            z = p(x, h)
          b.face(coat, a, P(a.x, y, 1.669), P(z.x, h, 1.669), z)
        }
      }
      const yTop = rows.at(-1)
      for (let q = -6; q < 6; q++) {
        const a = p((1.566 * q) / 6, yTop),
          z = p((1.566 * (q + 1)) / 6, yTop)
        b.face(steelRoof, a, z, P(z.x, yTop, 1.671), P(a.x, yTop, 1.671))
      }
      const glow = s < 0 ? 0xfff0cd : 0xec4338
      const panelTint = modern ? 0x6588a1 : 0x7091a4
      for (const q of sign) {
        const edge = q * 1.566
        const glass = (mesh, tint, y0, y1, x0, x1, h) => {
          for (let i = 0; i < 8; i++) {
            const x = q * (x0 + ((x1 - x0) * i) / 8),
              u = q * (x0 + ((x1 - x0) * (i + 1)) / 8)
            mesh.face(tint, p(x, y0, h), p(u, y0, h), p(u, y1, h), p(x, y1, h))
          }
        }
        glass(b, 0x1a242b, brow + 0.017, 3.924, 0.051, panel, 0.016)
        glass(b, steel, brow + 0.064, 3.877, 0.091, panel - 0.046, 0.027)
        glass(windows, panelTint, brow + 0.098, 3.844, 0.13, panel - 0.082, 0.048)
        // Separate wiper arms, blades and grab handles at the actual rake.
        const wiper = (x, y) => p(q * x, y, 0.105)
        b.pipe(iron, wiper(0.282, brow + 0.011), wiper(0.843, brow + 0.395), 0.023, 6)
        b.pipe(black, wiper(0.393, brow + 0.322), wiper(1.198, brow + 0.471), 0.019, 6)
        b.pipe(steel, p(0.309 * q, 2.823, 0.069), p(1.268 * q, 2.823, 0.069), 0.016, 6)
        for (const x of [0.333, 1.266])
          b.pipe(iron, p(x * q, 2.823), p(x * q, 2.823, 0.096), 0.022, 6)
        // Driver side windows, door inset, handrails and steps.
        const z = s * (L * 0.5 - 1.926)
        b.box(shadow, q * 1.573, 3.438, z, 0.05, 0.929, 1.164)
        windows.box(panelTint, q * 1.599, 3.448, z, 0.026, 0.777, 1.05)
        b.box(steel, q * 1.631, 3.395, z, 0.023, 0.842, 0.024)
        const door = s * (L * 0.5 - 3.017)
        b.box(iron, q * 1.586, 2.606, door, 0.078, 2.419, 0.915)
        b.box(paint, q * 1.626, 2.608, door, 0.067, 2.354, 0.843)
        b.box(0x1c2e36, q * 1.66, 3.28, door, 0.025, 0.802, 0.679)
        windows.box(panelTint, q * 1.682, 3.28, door, 0.023, 0.694, 0.563)
        b.box(stripe, q * 1.674, 2.587, door, 0.023, 0.212, 0.841)
        for (const dir of sign)
          b.cyl(polish, q * 1.707, 2.061, door + dir * 0.49, 0.024, 1.75, 'y', 6)
        for (let i = 0; i < 4; i++)
          b.box(steel, q * 1.528, 0.412 + i * 0.289, door, 0.399, 0.064, 0.822)
        b.box(steel, q * 1.703, 2.335, door + 0.251, 0.051, 0.046, 0.177)
        // Hand-painted waist ribbon and lining tracked over the rounded face.
        for (let k = 0; k < 12; k++) {
          const a = k / 12,
            z = (k + 1) / 12
          const y = (a) =>
            modern
              ? 2.448 + 0.176 * a
              : express
                ? 2.176 + 0.409 * Rail.smooth(a)
                : 2.229 + 0.356 * a
          const at = (x, dy) => p(x * edge, y(x) + dy, 0.036)
          const ribbon = (co, lo, hi) => b.face(co, at(a, lo), at(z, lo), at(z, hi), at(a, hi))
          ribbon(stripe, -0.088, 0.099)
          if (!box) ribbon(cream, -0.167, -0.141)
        }
        const bulbX = modern ? 0.989 : 1.124,
          bulbY = modern ? 1.898 : 1.765
        const light = p(q * bulbX, bulbY, 0.068)
        b.box(black, light.x, light.y, light.z, 0.677, 0.434, 0.138, 0, s * q * -0.186)
        for (const dir of sign) {
          const radius = dir === 1 ? 0.104 : 0.143
          const pos = p(q * (bulbX + dir * 0.154), bulbY, 0.147)
          b.cyl(steel, pos.x, pos.y, pos.z, radius + 0.023, 0.194, 'z', 16)
          b.cyl(shadow, pos.x, pos.y, pos.z + 0.082 * s, radius + 0.012, 0.054, 'z', 16)
          l.cyl(
            dir === 1 ? 0xe65539 : glow,
            pos.x,
            pos.y,
            pos.z + 0.112 * s,
            radius * 0.839,
            0.016,
            'z',
            16,
          )
        }
        const hand = (side) => P(q * (0.698 + side * 0.42), 1.502, 0.107)
        b.pipe(polish, hand(-1), hand(1), 0.021)
        for (const n of sign) b.pipe(steel, hand(n), P(q * (0.698 + n * 0.42), 1.502, 0.47), 0.022)
        b.pipe(shadow, P(q * 0.313, 1.16, 0.092), P(q * 0.48, 0.689, 0.054), 0.051)
        b.pipe(shadow, P(q * 0.48, 0.689, 0.054), P(q * 0.634, 0.595, 0.091), 0.052)
        b.cyl(steel, q * 0.635, 0.595, s * (L * 0.5 - 0.094), 0.071, 0.149, 'z')
        // Equipment bays alternate with radiator louvers or filtered inlets.
        const span = L - 7.273
        const count = diesel ? 9 : 7,
          unit = span / count
        for (let j = 0; j < count; j++) {
          if (s > 0) continue
          const z = (j - (count - 1) / 2) * unit
          b.box(iron, 1.581 * q, 3.298, z, 0.047, 0.913, unit - 0.093)
          const windowsBay = !diesel && j % 3 === 1
          if (windowsBay) {
            windows.box(panelTint, 1.615 * q, 3.298, z, 0.022, 0.799, unit - 0.241)
            b.box(steel, q * 1.63, 3.298, z, 0.023, 0.814, 0.049)
          } else
            for (let k = 0; k < 8; k++) {
              b.box(
                k % 3 ? 0x858c89 : 0xb0b6ae,
                q * 1.607,
                2.919 + k * 0.107,
                z,
                0.062,
                0.034,
                unit - 0.112,
                0,
                0,
                q * 0.376,
              )
            }
          for (let k = 0; k < 4; k++)
            b.box(color(paint, 0.694), q * 1.583, 1.568 + k * 0.202, z, 0.061, 0.023, unit - 0.056)
        }
      }
      plaque(g, t, 1.64 * s, 2.018, 0, s, 1.718, 0.387)
      b.box(iron, 0, 0.744, s * (L * 0.5 - 0.331), 2.92, 0.782, 0.373, -s * 0.274)
      b.box(0x7e8585, 0, 0.319, s * (L * 0.5 - 0.23), 2.946, 0.132, 0.309)
      b.box(black, 0, 1.069, s * (L * 0.5 - 0.14), 0.466, 0.481, 0.687)
      b.box(0x533b2d, 0, 1.114, s * (L * 0.5 + 0.219), 0.357, 0.367, 0.293)
      for (let i = -6; i <= 6; i++)
        b.box(steel, i * 0.229, 0.681, s * (L * 0.5 - 0.067), 0.049, 0.617, 0.078, -s * 0.274)
      const n = modern && t.shape !== 'hxd' ? 2 : 1
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) * 0.5) * 0.498
        const lamp = p(x, 4.036, 0.052)
        b.cyl(black, x, 4.054, lamp.z, 0.236, 0.424, 'z', 20)
        b.cyl(steel, x, 4.054, lamp.z + s * 0.218, 0.201, 0.044, 'z', 20)
        l.cyl(s < 0 ? 0xffedb7 : 0x312524, x, 4.054, lamp.z + s * 0.249, 0.169, 0.03, 'z', 20)
      }
      plaque(g, t, 0, 1.889, p(0, 1.889, 0.064).z, s < 0 ? 2 : 0, 1.441, 0.322)
      if (!diesel) pantograph(b, s * Math.min(5.397, L * 0.24))
    }
    if (diesel) {
      for (let j = -2; j <= 2; j++) {
        b.cyl(black, 0, 4.339, j * 2.31, 0.871, 0.214, 'y', 18)
        for (let i = -3; i <= 3; i++) b.box(steel, 0, 4.46, j * 2.31 + i * 0.191, 1.29, 0.05, 0.06)
      }
      b.box(shadow, 0, 4.533, -1.02, 1.173, 0.399, 0.426)
      f.flue = vec(0, 4.716, -1.02)
    } else {
      b.box(iron, 0, 4.37, 0, 1.261, 0.21, 4.144)
      for (let j = -7; j <= 7; j++) b.box(steel, 0, 4.56, j * 0.266, 1.18, 0.156, 0.074)
    }
    f.lamp = vec(0, 3.93, -L / 2)
  }

  function passenger(g, t, b, lamps, length, rear, trip) {
    const L = length,
      loft = t.car === 'loft',
      emu = t.type === 'emu'
    const stripe = t.stripe,
      paint = t.coach,
      roof = loft ? 4.506 : 3.913
    base(b, L)
    b.box(paint, 0, 2.04, 0, 3.058, 1.64, L - 0.593)
    b.box(paint, 0, 3.341, 0, 3.02, (roof - 3.15) * 1.29, L - 0.65)
    b.box(iron, 0, 1.258, 0, 3.071, 0.31, L - 0.61)
    b.box(stripe, 0, 1.791, 0, 3.076, emu ? 0.41 : 0.108, L - 0.594)
    b.box(stripe, 0, roof - 0.217, 0, 3.069, 0.083, L - 0.622)
    topShell(b, emu ? 0xd3dbdc : loft ? 0x95a2a2 : 0x78817e, L - 0.535, roof)
    for (let i = -3; i <= 3; i++) {
      b.box(0x596265, 0, roof + 0.318, i * 2.26, 1.451, 0.117, 0.824)
      b.box(0x919a9a, 0, roof + 0.403, i * 2.26, 1.452, 0.058, 0.751)
      for (let j = -1; j <= 1; j++)
        b.box(iron, 0, roof + 0.437, i * 2.26 + 0.166 * j, 1.343, 0.016, 0.047)
    }
    const leaves = []
    const [first, last] = [trip.route.stops[0], trip.route.stops.at(-1)]
    const label = first + '  ⇄  ' + last
    // Each moving leaf has its own local coordinate. The opposite doors stay
    // on the static mesh. Only the left platform serves our direction.
    if (emu) {
      b.box(0x132533, 0, 2.944, 0, 3.088, 1.12, L - 0.69)
      b.box(0x555e67, 0, 1.106, 0, 2.904, 0.825, L - 0.81)
    }
    for (const q of sign) {
      const n = emu ? 12 : 11,
        step = (L - 5.4) / n
      for (let i = 0; i < n; i++) {
        const z = (i - (n - 1) * 0.5) * step
        for (const y of loft ? [2.247, 3.698] : [2.944]) {
          const size = loft ? 0.745 : 0.962
          const w = step * (emu ? 0.93 : 0.78)
          b.box(emu ? 0x193746 : 0x59615a, 1.536 * q, y, z, 0.056, size + 0.143, w + 0.128)
          lamps.box(i % 5 === 0 ? 0x92a9af : 0xccdee0, 1.569 * q, y, z, 0.02, size, w)
          if (!emu) b.box(iron, 1.591 * q, y - 0.079, z, 0.045, 0.035, w)
          if (!emu && i % 3 !== 1) b.box(iron, q * 1.596, y, z + 0.14, 0.034, size, 0.037)
          if (!emu && i % 5 === 1) b.box(cream, q * 1.587, y, z + w * 0.4, 0.033, size, w * 0.198)
        }
      }
      for (let i = 0; i < 4; i++)
        b.box(0x506056, q * 1.538, 1.442 + i * 0.069, 0, 0.012, 0.019, L - 4.81)
      b.box(iron, 0, 2.382, q * (L / 2 - 0.269), 1.556, 2.506, 0.568)
      for (let k = 0; k < 4; k++)
        b.box(shadow, 0, 2.376, q * (L / 2 - 0.063 - k * 0.122), 1.679, 2.564, 0.087)
      for (const d of sign) {
        const open = q < 0 ? new Build() : b
        const z = d * (L / 2 - 1.534)
        b.box(shadow, q * 1.543, 2.473, z, 0.047, 2.414, 1.111)
        b.box(0xb98153, q * 1.572, 1.418, z, 0.035, 0.246, 1.083)
        b.box(cream, q * 1.611, 3.756, z, 0.079, 0.1, 1.18)
        for (const e of sign) b.cyl(steel, q * 1.624, 2.301, z + 0.604 * e, 0.025, 2.091, 'y', 5)
        for (let j = 0; j < 3; j++) b.box(steel, q * 1.479, 0.65 + j * 0.256, z, 0.374, 0.046, 0.94)
        open.box(emu ? stripe : paint, q * 1.605, 2.469, z, 0.06, 2.337, 1.003)
        open.box(pane, q * 1.647, 2.991, z, 0.036, 0.821, 0.639)
        open.box(steel, q * 1.696, 2.265, z + 0.361, 0.051, 0.069, 0.199)
        if (q < 0) {
          const leaf = open.bake(g, body)
          leaf.userData = { along: z, slide: -d }
          leaves.push(leaf)
        }
      }
      if (!loft) {
        const dest = textBoard(g, label, 3.36, 0.394, {
          bg: emu ? '#122530' : '#ede6ca',
          ink: emu ? '#f7ba59' : '#233a47',
          size: 0.727,
        })
        dest.position.set(q * 1.578, emu ? 3.666 : 2.126, emu ? L * 0.5 - 4.32 : 0)
        dest.rotation.y = q * pi * 0.5
        const tag = textBoard(
          g,
          t.car === 'emu' ? t.code : t.consist.split(' · ').pop(),
          1.87,
          0.224,
          { bg: '', ink: emu ? '#222a34' : '#ffe7b5', size: 0.848 },
        )
        tag.position.set(q * 1.589, emu ? 2.195 : 2.124, 3.44)
        tag.rotation.y = dest.rotation.y
      }
      if (rear) lamps.cyl(0xff503e, q * 1.179, 1.727, L / 2 - 0.193, 0.121, 0.199, 'z', 8)
    }
    return leaves
  }
  function highSpeed(g, t, b, lamps, windows, rear = false) {
    if (t.shape === 'green' && !rear) pantograph(b, 3.956)
    return Streamliner.build(g, t, b, lamps, windows, base, rear)
  }
  function goods(g, t, b, id) {
    const L = 17.43
    base(b, L)
    b.box(0x4f5756, 0, 1.222, 0, 3.062, 0.32, L - 0.59)
    const load =
      t.shape === 'mix'
        ? ['container', 'tank', 'timber', 'box', 'coal', 'container'][id % 6]
        : t.shape
    const mark = {
      doublecoal: 'C70',
      heavy: 'C80',
      coal: 'C64',
      box: 'P70',
      tank: 'GQ70',
      container: 'X70',
      timber: 'N17',
    }[load]
    for (const side of sign) {
      const label = textBoard(g, mark, 1.12, 0.288, { bg: '#262e33', ink: '#e3e5de', size: 0.891 })
      label.position.set(side * 1.578, 1.231, -6.146)
      label.rotation.y = side * pi * 0.5
    }
    if (['coal', 'heavy', 'doublecoal', 'box'].includes(load)) {
      const closed = load === 'box',
        hi = closed ? 4.135 : load === 'heavy' ? 3.637 : 3.149
      const shell = closed ? 0x6b4b39 : load === 'heavy' ? 0x706e69 : 0x343b40
      const panel = color(shell, 0.665),
        top = hi - 0.119,
        h = hi - 1.266
      for (const side of sign) {
        b.box(panel, 0, hi - h * 0.5, side * 8.09, 2.978, h, 0.119)
        b.box(shell, side * 1.445, hi - h * 0.5, 0, 0.116, h, 16.19)
        for (let j = -7; j <= 7; j++) {
          b.box(panel, side * 1.527, hi - h * 0.5, j * 1.135, 0.129, h, 0.112)
          if (j % 2) b.box(iron, side * 1.56, 1.623, j * 0.976, 0.127, 0.145, 0.286)
        }
        b.box(iron, side * 1.509, top, 0, 0.143, 0.134, 16.39)
        b.box(iron, side * 1.514, 1.406, 0, 0.149, 0.134, 16.396)
        if (closed) {
          b.box(0x46392e, side * 1.579, 2.645, 0, 0.105, 2.55, 3.121)
          for (let i = -3; i <= 3; i++)
            b.box(shell, side * 1.643, 2.645 + i * 0.34, 0, 0.075, 0.293, 3.107)
          b.box(steel, side * 1.688, 2.645, -1.21, 0.056, 2.55, 0.091)
        } else {
          for (let i = -1; i <= 1; i++) {
            b.box(panel, side * 1.552, 1.874, i * 4.52, 0.131, 0.881, 1.657)
            b.box(black, side * 1.59, 2.266, i * 4.52, 0.151, 0.079, 1.712)
          }
        }
      }
      if (closed) topShell(b, 0x736f69, 16.328, hi)
      else {
        const random = rng(id + 19)
        for (let j = 0; j < 24; j++)
          b.egg(
            j % 3 ? 0x25272b : 0x151820,
            random() * 0.4 - 0.2,
            top - 0.238 + random() * 0.195,
            -7.46 + j * 0.644,
            1.363,
            0.349 + random() * 0.241,
            0.746,
            6,
          )
      }
    } else if (load === 'tank') {
      const paint = id % 2 ? 0xe1e1d7 : 0x48595a
      b.cyl(paint, 0, 2.733, 0, 1.415, L - 2.86, 'z', 21)
      for (const q of sign) b.egg(paint, 0, 2.733, q * (L / 2 - 1.423), 1.413, 1.413, 0.54, 12)
      for (const z of [-5.58, -2.98, 2.98, 5.58]) b.cyl(iron, 0, 2.732, z, 1.432, 0.164, 'z', 20)
      b.cyl(iron, 0, 4.281, 0, 0.5, 0.296)
      b.box(steel, 0, 4.46, 0, 1.121, 0.046, 4.336)
      for (const q of sign) {
        b.box(t.band, q * 1.41, 2.875, 0, 0.042, 0.368, 13.81)
        for (let n = 0; n < 10; n++)
          b.box(black, q * 1.449, 1.64 + n * 0.294, 0, 0.095, 0.046, 0.65)
        for (let n of sign) b.cyl(iron, 1.451 * q, 2.913, n * 0.35, 0.036, 3.122, 'y', 5)
      }
    } else if (load === 'timber') {
      for (let i = -3; i <= 3; i++)
        for (let j = 0; j < 5 - Math.abs(i); j++)
          b.cyl(
            (i + j) % 2 ? 0x966344 : 0xad7c53,
            0.403 * i,
            1.572 + j * 0.396,
            0,
            0.193,
            15.05,
            'z',
            8,
          )
      for (let i = -3; i <= 3; i++)
        for (let q of sign) b.box(iron, q * 1.476, 2.517, i * 2.49, 0.149, 2.44, 0.179)
    } else {
      for (let i of sign) {
        const z = i * 3.97,
          paint = [0xab4d35, 0x1d7882, 0x35537d, 0xe59a35, 0x53764b][(id + i + 6) % 5]
        b.box(paint, 0, 2.786, z, 2.925, 2.754, 7.82)
        for (let j = -10; j <= 10; j++)
          b.box(color(paint, 0.83), 0, 2.747, z + j * 0.35, 2.983, 2.605, 0.113)
        b.box(cream, 0, 3.3, z - 2.1, 2.993, 0.645, 1.997)
      }
    }
  }

  function contact(g, L) {
    const mat = Forge.shared('wheel.contact', () => {
      const size = 64,
        pixels = new Uint8Array(size * size * 4)
      for (let j = 0; j < size; j++)
        for (let i = 0; i < size; i++) {
          const across = Rail.smooth((1 - Math.abs(((i + 0.5) * 2) / size - 1)) / 0.57)
          const along = Rail.smooth((1 - Math.abs(((j + 0.5) * 2) / size - 1)) / 0.28)
          pixels[(j * size + i) * 4 + 3] = 152 * across * along
        }
      const map = new T.DataTexture(pixels, size, size)
      map.magFilter = map.minFilter = T.LinearFilter
      map.needsUpdate = true
      return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
    })
    const shadow = object(
      g,
      Forge.shared('projector', () => new T.PlaneGeometry()),
      mat,
      0,
      0.058,
      0,
      false,
    )
    shadow.rotation.x = -pi * 0.5
    shadow.scale.set(5.346, L + 3.7, 1)
  }
  // A light halo belongs to the physical lamp, not the camera. The depth
  // test hides it from behind the locomotive or behind a tunnel wall.
  function halos(parent, emitters, cool) {
    const texture = Forge.shared('headlight.bloom', () => {
      const n = 96,
        pixels = new Uint8Array(n * n * 4)
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const x = (2 * (i + 0.5)) / n - 1,
            y = (2 * (j + 0.5)) / n - 1,
            r = Math.sqrt(x * x + y * y)
          const a = Math.max(0, 1 - r)
          const core = Math.min(1, 0.015 / (0.008 + r * r)) * a
          const corona = 0.192 * Math.pow(a, 2.38) + 0.116 * a * a * Math.exp(-34 * Math.abs(y))
          pixels.set([255, 255, 255, Math.min(255, 255 * (core + corona))], 4 * (i + j * n))
        }
      const map = new T.DataTexture(pixels, n, n)
      map.magFilter = map.minFilter = T.LinearFilter
      map.needsUpdate = true
      return map
    })
    const bloom = new T.SpriteMaterial({
      map: texture,
      color: cool ? 0xdaf2ff : 0xffd38a,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
    for (const p of emitters) {
      const spot = new T.Sprite(bloom)
      spot.position.copy(p)
      spot.scale.setScalar(cool ? 2.63 : 3.55)
      spot.renderOrder = 4
      parent.add(spot)
    }
    return bloom
  }
  class Train {
    constructor(parent, trip, idx = trip.trainId, other = false) {
      this.root = group(parent)
      this.type = trains[idx]
      this.trip = trip
      this.opposite = other
      this.sign = other ? -1 : 1
      this.lane = this.sign * LANE
      this.cars = []
      this.closedBodies = []
      this.setLength = 0
      this.fittings = {}
      this.glazing = new T.MeshPhongMaterial({
        vertexColors: true,
        shininess: 42,
        specular: 0x7fa5b9,
      })
      RailSurface.carriage(this.glazing, true)
      this.lamps = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
      const t = this.type,
        templates = new Map(),
        unit = t.type === 'emu' || t.shape === 'green'
      let coachCount = 0
      const make = (key, L, factory, flip = false) => {
        let set = templates.get(key)
        if (!set) {
          const root = group(),
            shape = new Build(),
            lit = new Build(),
            windows = new Build()
          const doors = factory(root, shape, lit, windows)
          // All copies of this car share the same body geometry and door state.
          // Its last indices are the closed leaves. Draw them with the shell
          // while running, then restore individual moving meshes at platforms.
          const base = shape.idx.length
          if (doors)
            for (const leaf of doors) {
              const { attributes, index } = leaf.geometry,
                offset = shape.pos.length / 3
              shape.pos.push(...attributes.position.array)
              shape.norm.push(...attributes.normal.array)
              shape.col.push(...attributes.color.array)
              for (const i of index.array) shape.idx.push(i + offset)
            }
          const shell = shape.bake(root, body)
          if (doors?.length) this.closedBodies.push({ geometry: shell.geometry, base })
          lit.bake(root, this.lamps, false)
          windows.bake(root, this.glazing, false)
          if (doors) for (const leaf of doors) leaf.name = 'platformDoor'
          contact(root, L)
          set = root
          templates.set(key, set)
        } else set = set.clone()
        const first = !this.cars.length
        const shift = first ? 0 : this.setLength + L * 0.5 + 0.13
        this.setLength = shift + L * 0.5
        const labels = set.children.filter((child) => child.material?.map?.isCanvasTexture)
        const movable = set.children.filter((child) => child.name === 'platformDoor')
        const number = movable.length ? String(++coachCount).padStart(2, '0') : ''
        this.cars.push({ root: set, shift, L, flip, labels, doors: movable, number })
        this.root.add(set)
      }
      make('head', t.length, (root, b, l, w) => {
        if (t.type === 'steam') {
          steamLoco(root, t, b, l, this.fittings)
          running(root, b, this.fittings, t)
        } else if (unit) {
          this.fittings.lamp = vec(0, 2.64, -t.length * 0.5 + 0.07)
          return highSpeed(root, t, b, l, w)
        } else mainline(root, t, b, l, this.fittings, w)
      })
      if (t.type === 'steam') make('coal', 10.47, (r, b) => tender(r, t, b))
      if (t.pair) make('head', t.length, () => {}, true)
      const count = t.cars - (unit ? 1 : 0)
      const size = t.car === 'loft' ? 23.44 : t.type === 'emu' ? t.length - 0.85 : 21.94
      for (let i = 0; i < count; i++) {
        if (t.car === 'goods') make('goods' + (i % 6), 17.43, (r, b) => goods(r, t, b, i))
        else if (unit && i === count - 1) {
          make('tail', t.length, (r, b, l, w) => highSpeed(r, t, b, l, w, true), true)
        } else
          make(
            i === count - 1 ? 'end' : unit && i % 8 === 1 ? 'wire' : 'passenger',
            size,
            (r, b, l, w) => {
              const doors = passenger(r, t, b, w, size, i === count - 1, trip)
              if (t.type === 'emu' && i % 8 === 1) pantograph(b, 2.7)
              return doors
            },
          )
      }
      if (!other) for (const car of this.cars) if (car.number) Boarding.fit(car, t)
      this.head = this.cars[0].root
      const glint = new T.PointLight(0xffd18e, 1.2, 5)
      // Do not change the scene light count when the cab replaces the shell.
      this.lantern = group(this.root)
      this.lantern.add(glint)
      glint.position.copy(this.fittings.lamp)
      this.glint = glint
      this.halo = halos(this.head, unit ? Streamliner.lamps(t) : [this.fittings.lamp], unit)
      this.unit = unit
      if (!other) {
        const beam = (this.beam = new T.SpotLight(0xffdeb1, 4.5, 117, 0.31, 0.62, 1.06))
        this.lantern.add(beam.target, beam)
        beam.position.copy(this.fittings.lamp)
        beam.target.position.set(0, -1.6, -68)
      }
      this.look = new T.Vector3()
    }
    pose(distance, night, interior = false, hideCar = -1) {
      const line = this.trip.track,
        t = this.type
      this.glazing.color.set(0x497387).lerp(new T.Color(0xffcc85), night)
      this.glazing.emissive.set(0xffb152).multiplyScalar(night * 0.395)
      const mode = this.opposite ? 0 : this.trip.headMode
      this.glint.intensity =
        (this.unit ? 0.095 : 1) * (mode === 2 ? 5.83 : mode === 1 ? 2.89 : 0.54 + night * 5.98)
      const haze = +this.trip.wet * 0.13 + +(this.trip.weather === 10) * 0.54
      this.halo.opacity =
        (0.106 + night * 0.72 + haze) * (mode === 2 ? 1.32 : mode === 1 ? 0.69 : 1)
      this.lamps.color.setScalar(mode === 2 ? 1.9 : mode === 1 ? 0.72 : 1)
      if (this.beam) {
        const high =
          mode === 2 ||
          (!mode && this.trip.kind !== 'station' && Math.abs(this.trip.reverseD - distance) > 290)
        const power = mode ? 0.86 + 0.14 * night : Math.max(this.trip.wet ? 0.29 : 0.035, night)
        this.beam.intensity = power * (high ? 28.2 : 14.71)
        this.beam.angle = high ? 0.178 : 0.37
        this.beam.distance = high ? 193 : 82
        this.beam.target.position.z = high ? -101 : -27
      }
      const opening = !this.opposite && this.trip.doors > 0
      for (const { geometry, base } of this.closedBodies)
        geometry.setDrawRange(0, opening ? base : Infinity)
      for (let i = 0; i < this.cars.length; i++) {
        const { root, shift, L, flip, doors } = this.cars[i]
        root.visible = hideCar !== i
        const at = distance - shift * this.sign
        const p = line.point(at + L * 0.333, this.lane),
          q = line.point(at - L * 0.333, this.lane)
        const x = (p.x + q.x) / 2,
          y = (p.y + q.y) / 2,
          z = (p.z + q.z) / 2
        const yaw = Math.atan2(p.x - q.x, q.z - p.z),
          sgn = (flip ? -1 : 1) * this.sign
        root.position.set(x, y, z)
        root.rotation.set(
          sgn * Math.atan2(p.y - q.y, L * 0.666),
          -yaw + (sgn < 0 ? pi : 0),
          0,
          'YXZ',
        )
        for (const leaf of doors) {
          leaf.visible = opening
          const offset = at - sgn * leaf.userData.along - (this.trip.next - 1) * this.trip.interval
          const served = !this.opposite && offset >= -472 && offset <= 40
          leaf.position.z = served ? this.trip.doors * leaf.userData.slide * 1.085 : 0
        }
      }
      this.fittings.drive?.(distance * this.sign)
      this.lantern.position.copy(this.head.position)
      this.lantern.quaternion.copy(this.head.quaternion)
      this.head.updateMatrixWorld()
      if (this.fittings.flue) this.look.copy(this.fittings.flue).applyMatrix4(this.head.matrixWorld)
    }
    trim(cam) {
      for (const { root, labels, doors } of this.cars) {
        if (!root.visible) continue
        const dist = cam.position.distanceToSquared(root.position)
        if (this.opposite && dist > 1240 ** 2) {
          root.visible = false
          continue
        }
        for (const leaf of doors)
          if (leaf.passage)
            leaf.passage.visible = dist < 112 ** 2 && Math.abs(leaf.position.z) > 0.003
        if (!labels.length) continue
        const lateral =
          (cam.position.x - root.position.x) * Math.cos(root.rotation.y) -
          (cam.position.z - root.position.z) * Math.sin(root.rotation.y)
        const readable = dist < (root === this.head ? 158 : 96) ** 2
        for (const label of labels) {
          const x = label.position.x
          label.visible =
            readable &&
            (label.name !== 'coachNumber' || dist < 41 ** 2) &&
            (Math.abs(x) < 1.1 || Math.abs(Math.sin(label.rotation.y)) < 0.99 || lateral * x > 0)
        }
      }
    }
    remove() {
      dispose(this.root)
    }
  }
  return { Train }
})()
