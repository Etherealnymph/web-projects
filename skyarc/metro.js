/* Original procedural landmarks. The silhouettes and neighborhoods are
   stylized game geometry, not surveyed buildings or navigation data. */
window.Metro = (tile, area, terrain, buildings, night, dusk) => {
  const { group, mat, box, loop, rod, ball, bake, mesh, rng, vec } = Kit,
    T = THREE
  const code = area.hub.code
  const { x, z } = area.center
  const bright = night || dusk
  const glass = 0x487796,
    lightGlass = 0x8aafc2,
    silver = 0xd0d7d8,
    stone = 0xaba598
  const windows = mat(bright ? 0xffca75 : 0xabc8db, bright),
    ribbon = mat(bright ? 0x48d8ff : 0x97b4c6, bright)
  const roofs = mat(bright ? 0xff483d : 0xd05643, true)
  const clusters = []
  const base = (dx, dz, w, height) => {
    const bx = x + dx,
      bz = z + dz,
      y = Math.max(0, terrain.height(bx, bz))
    clusters.push({ x: bx, z: bz, w })
    buildings.push({ x: bx, z: bz, w, y: y + height })
    return group(tile, bx, y, bz)
  }
  const beam = (p, color, ax, ay, az, bx, by, bz, w) => {
    const d = vec(bx - ax, by - ay, bz - az)
    const m = box(p, color, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, w, d.length(), w)
    m.quaternion.setFromUnitVectors(vec(0, 1, 0), d.normalize())
  }
  // Layered glass facades taper around a concrete core.
  function twist(dx, dz, h, tint) {
    const p = base(dx, dz, 80, h)
    for (let k = 0; k < 26; k++) {
      const a = group(p, 0, (h * (k + 0.5)) / 26, 0)
      a.rotation.y = k * 0.068
      const width = 115 - k * 2.07
      box(a, tint, 0, 0, 0, width, h / 25.1, width)
      box(a, k % 4 ? ribbon : silver, 0, -h / 57, 0, width + 1.7, 2.21, width + 1.7)
      for (const d of [-1, 1]) box(a, silver, d * width * 0.5, 0, -width * 0.42, 3, h / 25, 3)
    }
    rod(p, roofs, 0, h + 3, 0, 3, 5)
    bake(p)
  }
  function steps(dx, dz, h, n, antenna = 0) {
    const p = base(dx, dz, 70, h + antenna)
    for (let k = 0; k < n; k++) {
      const w = 111 - (k * 63) / n,
        l = h / n
      box(p, k % 2 ? lightGlass : glass, 0, (k + 0.5) * l, 0, w, l, w * 0.89)
      for (let j = 0; j < 6; j++)
        box(p, j ? 0x7692a4 : windows, 0, k * l + (j * l) / 6, 0, w + 3, 2, w * 0.89 + 3)
      for (const d of [-1, 1])
        for (const e of [-1, 1]) box(p, silver, w * 0.46 * d, (k + 0.5) * l, w * 0.4 * e, 4, l, 4)
    }
    if (antenna) {
      rod(p, silver, 0, h + antenna * 0.46, 0, 12, antenna * 1.14, 8, 0.095)
      ball(p, roofs, 0, h + antenna, 0, 2.5)
    }
    bake(p)
  }
  function iron(dx, dz, h, red) {
    const p = base(dx, dz, 70, h),
      ys = [0, 0.18, 0.38, 0.71, 0.94],
      wide = [67, 43, 19, 9, 4]
    for (let i = 0; i < 4; i++) {
      const a = ys[i] * h,
        b = ys[i + 1] * h,
        wa = wide[i],
        wb = wide[i + 1]
      const color = red ? (i % 2 ? silver : 0xe44c38) : 0x815a43
      for (let d of [-1, 1])
        for (let e of [-1, 1]) {
          beam(p, color, wa * d, a, wa * e, wb * d, b, wb * e, i < 2 ? 10 : 6)
          for (let n = 0; n < 5; n++) {
            const k = n / 5,
              k2 = (n + 1) / 5,
              s = n % 2 ? 1 : -1
            const ar = wa + (wb - wa) * k,
              br = wa + (wb - wa) * k2
            beam(
              p,
              color,
              ar * d,
              a + (b - a) * k,
              ar * e * s,
              br * d,
              a + (b - a) * k2,
              -br * e * s,
              2.4,
            )
            beam(
              p,
              color,
              ar * e * s,
              a + (b - a) * k,
              ar * d,
              -br * e * s,
              a + (b - a) * k2,
              br * d,
              2.4,
            )
          }
        }
      box(p, color, 0, b, 0, wb * 2.69, 7, wb * 2.69)
      box(p, windows, 0, b + 3, 0, wb * 2.76, 2.5, wb * 2.76)
    }
    rod(p, silver, 0, h * 0.975, 0, 3, h * 0.074, 8, 0.41)
    ball(p, roofs, 0, h, 0, 2.9)
    bake(p)
  }
  function wheel(dx, dz) {
    const p = base(dx, dz, 98, 190)
    const ring = group(p, 0, 105, 0)
    ring.rotation.y = -0.32
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12
      rod(ring, silver, Math.sin(a) * 41, Math.cos(a) * 41, 0, 0.71, 82, 4).rotation.z = -a
      ball(ring, i % 3 ? windows : ribbon, Math.sin(a) * 83, Math.cos(a) * 83, 0, 4)
    }
    for (const d of [-1, 1]) {
      loop(ring, ribbon, 0, 0, 5 * d, 83, 2, 48)
      beam(p, silver, 48 * d, 0, 15, 0, 105, 0, 5)
    }
    bake(p)
  }
  if (['SHA', 'PVG'].includes(code)) {
    twist(455, -120, 628, glass)
    steps(224, -230, 361, 11, 62)
    const p = base(612, 68, 63, 491)
    box(p, 0x436c8c, 0, 177, 0, 105, 354, 74)
    for (let d of [-1, 1]) beam(p, silver, 54 * d, 0, 39, 33 * d, 472, 39, 6)
    for (let d of [-1, 1]) box(p, glass, d * 33, 407, 0, 23, 131, 74)
    box(p, glass, 0, 476, 0, 94, 23, 75)
    box(p, ribbon, 0, 488, 0, 96, 4, 78)
    bake(p)
  } else if (['JFK', 'LGA', 'EWR'].includes(code)) {
    steps(484, 830, 367, 9, 82)
    steps(1180, -630, 408, 6, 109)
    twist(-688, 1310, 334, 0x5d8ea3)
  } else if (code === 'HND' || code === 'NRT') {
    iron(570, 445, 329, true)
    steps(258, -960, 270, 7, 65)
  } else if (code === 'CDG' || code === 'ORY') iron(271, 820, 325, false)
  else if (['LHR', 'LGW'].includes(code)) {
    wheel(-280, 560)
    twist(818, -331, 310, lightGlass)
  } else if (code === 'DXB') {
    steps(337, 380, 404, 12, 50)
    twist(-244, 280, 377, lightGlass)
  } else if (code === 'SYD') {
    const p = base(285, 616, 133, 117)
    box(p, 0xb9996a, 0, 5, 0, 257, 15, 183)
    for (let k = 0; k < 3; k++)
      for (let d of [-1, 1]) {
        const sail = ball(p, 0xe9eceb, 74 * k - 67, 43, d * 31, 31, 63, 26, 14)
        sail.rotation.z = -0.54
        sail.rotation.x = 0.34 * d
      }
    bake(p)
  } else if (['SIN', 'HKG', 'CAN', 'SZX', 'ICN', 'KUL', 'TPE'].includes(code)) {
    twist(635, 171, 446, lightGlass)
    steps(-230, 417, 391, 8, 69)
  }
  return clusters
}
