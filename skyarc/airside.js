// Fictional service towns, cargo depots and highway around each field.
// Draw every block with one instanced facade mesh per airport.
window.Airside = function* ({ tile, terrain, buildings }, h, facades, pave, night, dusk, snow) {
  const T = THREE,
    { group, box, rod, bake, mat, rng } = Kit
  const r = rng(531797 + h.hub.idx * 12953),
    low = prefs.state.quality === 'low'
  const apron = group(tile, h.x, h.hub.alt, h.z)
  const steel = 0x99a9b0,
    slate = 0x405765,
    pane = mat(night || dusk ? 0xffd18b : 0x39758b, night || dusk)
  const warning = mat(0xff6454, true)
  // The cargo apron lies on the opposite side to the passenger terminal.
  box(apron, 0x7a8589, 395, -0.36, -187, 398, 1, 2450)
  for (const side of [-1, 1]) {
    const sx = side * 463
    box(apron, 0x484f51, sx, -0.46, 0, 29, 1.7, 4110)
    for (let i = -34; i <= 34; i++) {
      box(apron, 0xffdfa3, sx, 0.45, i * 59, 1, 0.12, 14)
      if (i % 2 === 1 || i % 2 === -1) {
        const c = side * 6 * (r() > 0.5 ? -1 : 1),
          tz = i * 59 + r() * 14
        box(apron, [0xd48b4b, 0xc8d4ce, 0x5486a4][Math.floor(r() * 3)], sx + c, 1.94, tz, 3.55, 3, 11)
        box(apron, 0xfdebd6, sx + c, 1.68, tz + Math.sign(c) * 7, 3.55, 2.8, 3.4)
      }
      if (i % 3 === 0) {
        box(apron, 0x7a8d91, sx + 17, 9, i * 59, 0.65, 18, 0.65)
        box(apron, mat(night ? 0xffdb88 : 0xf6edd7, true), sx + 14, 18, i * 59, 6.7, 1.4, 2)
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = side * (296 + 98 * (i % 2)),
        z = -1190 + Math.floor(i / 2) * 116
      rod(apron, 0xb5b7b9, x, 17, z, 38, 36, 20)
      for (const y of [8, 30]) rod(apron, 0xd57745, x, y, z, 38.6, 2.9, 20)
      rod(apron, 0xdce6e4, x, 36, z, 39, 3.7, 20, 0.91)
      rod(apron, slate, x, 39, z, 6, 5, 10)
    }
    for (let i = 0; i < 7; i++) {
      const x = side * (260 + (i % 3) * 59),
        z = -1503 + Math.floor(i / 3) * 52
      for (let k = 0; k < 4; k++) {
        box(
          apron,
          [0xb84e34, 0x356a86, 0xffab47, 0x2f876e][Math.floor(r() * 4)],
          x,
          4 + r() * 5,
          z + k * 11,
          42,
          12,
          9,
        )
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = side * 328,
        z = -940 + 135 * i
      box(apron, steel, x, 18, z, 151, 38, 117)
      box(apron, pane, x - 76 * side, 19, z, 2, 20, 107)
      for (const d of [-1, 1]) {
        const roof = box(apron, i === 2 ? 0x829fae : 0xd4e1e7, x, 42, z + 32 * d, 160, 3, 67)
        roof.rotation.x = d * 0.16
        box(apron, warning, x - 76 * side, 39, z + 49 * d, 2.5, 2.5, 3)
      }
    }
  }
  // Cargo gantries and an office tower, lit and recognizable from the runway.
  for (let i = 0; i < 3; i++) {
    const z = -1420 + 70 * i
    for (const x of [221, 419]) box(apron, 0xc95631, x, 21, z, 6, 42, 6)
    box(apron, 0xffaf48, 316, 41, z, 223, 7, 5)
    box(apron, 0xf7f4e2, 335 + i * 31, 35, z, 15, 9, 12)
  }
  for (const dir of [-1, 1]) {
    const x = 385 * dir,
      z = dir > 0 ? 1040 : -240
    box(apron, steel, x, 30, z, 64, 64, 70)
    for (let n = 0; n < 7; n++) box(apron, pane, x, 10 + n * 8, z, 65, 4.2, 71)
    box(apron, 0xd4d0c5, x, 62, z, 75, 4, 81)
    rod(apron, slate, x, 69, z, 1.3, 22, 6)
    rod(apron, warning, x, 81, z, 1.6, 3, 6)
  }
  bake(apron)
  yield
  const blocks = new T.InstancedMesh(new T.BoxGeometry(), facades(), low ? 3000 : 6700)
  let count = 0
  const temp = new T.Object3D(),
    color = new T.Color()
  const roofs = [0x92a8bd, 0xa25340, 0x40758a, 0xbdb9a5, 0x804c46]
  const walls = [0xffe4c5, 0xa2b2be, 0xd8d5be, 0xa09586, 0xe9ece8, 0x7499ad, 0xb45e42, 0x517a99]
  function add(x, y, z, w, H, d, tint) {
    if (count >= blocks.instanceMatrix.count) return
    temp.position.set(x, y, z)
    temp.scale.set(w, H, d)
    temp.updateMatrix()
    blocks.setMatrixAt(count, temp.matrix)
    blocks.setColorAt(count++, color.set(tint))
  }
  const lots = group(tile)
  const ground = pave()
  ground.repeat.set(1, 1)
  const lotSurface = new T.MeshLambertMaterial({ map: ground, color: night ? 0x918896 : 0xc5c9c4 })
  const groundGeo = new T.PlaneGeometry(808, 808)
  const occupied = (x, z) =>
    terrain.nearby.some(
      (p) =>
        (Math.abs(x - p.x) < 732 && Math.abs(z - p.z) < 8000) ||
        Math.hypot(x - p.center.x, z - p.center.z) < 4200,
    )
  for (const side of [-1, 1]) {
    const center = 1 + r() * 0.69
    for (let j = -4; j <= 3; j++) {
      if (j % 3 === 0) yield
      for (let i = 0; i < (low ? 2 : 3); i++) {
        if (i > 0 && r() < 0.32) continue
        const x = h.x + side * (962 + i * 817),
          z = h.z + j * 818 + 149
        if (occupied(x, z)) continue
        // Don't pave through slopes or coastal water.
        const flat = [
          [-415, -415],
          [415, -415],
          [-415, 415],
          [415, 415],
          [0, 0],
        ].every(([a, b]) => Math.abs(terrain.height(x + a, z + b) - h.hub.alt) < 0.4)
        if (flat) {
          const plot = new T.Mesh(groundGeo, lotSurface)
          plot.rotation.x = -Math.PI / 2
          plot.position.set(x, h.hub.alt + 0.64, z)
          plot.receiveShadow = true
          lots.add(plot)
        }
        const industrial = (j === -1 && i === 0) || r() < 0.2
        const population = 0.26 + r() * 0.65
        const rise = Math.exp(-((j + 3.3) ** 2 + (i - center) ** 2) * 0.4)
        for (let a = 0; a < 8; a++)
          for (let b = 0; b < 8; b++) {
            if (r() > population + 0.12 * rise) continue
            const bx = x + (a - 3.5) * 101 + 12 * r(),
              bz = z + (b - 3.5) * 101 + 14 * r()
            if (Math.abs(bx - h.x) < 536) continue
            const by = terrain.height(bx, bz)
            if (by < 0 || Math.abs(by - h.hub.alt) > 24) continue
            const w = industrial ? 73 : 29 + r() * 44,
              d = industrial ? 66 : 30 + r() * 45
            const high = industrial ? 11 + r() * 19 : 12 + r() ** 1.6 * (38 + rise * 155)
            add(bx, by + (high - 5) / 2, bz, w, high + 5, d, walls[Math.floor(r() * walls.length)])
            if (high > 58 || industrial || r() < 0.27) {
              const rooftop = high > 58
              add(
                bx,
                by + high + (rooftop ? 4 : 1),
                bz,
                w * (rooftop ? 0.52 : 1.03),
                rooftop ? 9 : 3,
                d * (rooftop ? 0.64 : 1.03),
                snow ? 0xe5edf0 : rooftop ? steel : roofs[Math.floor(r() * roofs.length)],
              )
            }
            buildings.push({ x: bx, z: bz, w: Math.max(w, d) * 0.5, y: by + high })
          }
      }
    }
  }
  if (!lots.children.length) {
    groundGeo.dispose()
    ground.dispose()
    lotSurface.dispose()
  }
  blocks.count = count
  blocks.castShadow = blocks.receiveShadow = true
  blocks.name = 'airport-districts'
  tile.add(blocks)
}

// World-aligned hamlets, tree rows, pylons, wind farms and shipping traffic.
// Rows stay put as the camera's floating origin changes beneath the flight.
window.Outskirts = function* ({ origin, tile, terrain, buildings }, night, dusk, snow, facades) {
  const T = THREE,
    { rng, vec, group, box, bake, rod, mat, instances } = Kit
  const low = prefs.state.quality === 'low'
  const obj = new T.Object3D(),
    color = new T.Color(),
    turners = [],
    ships = []
  const treeColor = snow
    ? [0xbad2d1, 0x849a90]
    : terrain.dry
      ? [0x968540, 0x557633]
      : [0x304b2c, 0x43692b, 0x245636]
  const palette = [0xd0b39c, 0xd6d6c9, 0xb6c3b7, 0xcda77d, 0xe4d6c8, 0x8398ab]
  const roof = [0xa54a28, 0x8f3929, 0x2f5c84, 0x607b86, 0xb5a080]
  function batch(name, geometry, material, n) {
    const part = new T.InstancedMesh(geometry, material, n)
    part.name = name
    part.castShadow = part.receiveShadow = !low
    part.count = 0
    tile.add(part)
    return (x, y, z, w, h, d, c, a = 0) => {
      if (part.count >= n) return
      obj.position.set(x, y, z)
      obj.scale.set(w, h, d)
      obj.rotation.y = a
      obj.updateMatrix()
      part.setMatrixAt(part.count, obj.matrix)
      part.setColorAt(part.count++, color.set(c))
    }
  }
  const homes = batch('roadside-towns', new T.BoxGeometry(), facades(), low ? 2000 : 5500)
  const detail = batch(
    'outlying-roads',
    new T.BoxGeometry(),
    new T.MeshLambertMaterial(),
    low ? 2450 : 6800,
  )
  const trees = batch(
    'roadside-trees',
    new T.IcosahedronGeometry(1, 0),
    new T.MeshLambertMaterial(),
    low ? 3350 : 12600,
  )
  const spacing = 2210,
    metre = 111195,
    row = Math.round((origin.lat * metre) / spacing)
  const breeze = group(),
    mast = group()
  rod(mast, 0xd2d7d9, 0, 53, 0, 5.4, 114, 9, 0.5)
  rod(mast, 0xd04e2e, 0, 35, 0, 5, 7, 9, 0.95)
  box(mast, 0xebefe9, 0, 111, 0, 9, 9, 20)
  box(mast, mat(0xff5a44, true), 0, 117, 0, 2.7, 2.7, 3)
  bake(mast)
  for (let i = 0; i < 3; i++) {
    const p = group(breeze)
    p.rotation.z = i * 2.094
    rod(p, 0xe9e7df, 0, 25, 0, 3.8, 52, 6, 0.21).scale.z = 0.85
    box(p, 0xf27543, 0, 47, 0, 2.9, 3.5, 1.9)
  }
  bake(breeze)
  const vessel = group()
  box(vessel, 0x2c414e, 0, 4, 0, 28, 16, 144)
  box(vessel, 0xbf5733, 0, 2, 0, 29, 6, 145)
  box(vessel, 0xa9aeb3, 0, 12, 0, 27, 3, 138)
  box(vessel, 0xeae6d4, 0, 21, 50, 21, 19, 17)
  box(vessel, 0x405f79, 0, 27, 50, 24, 4, 19)
  box(vessel, mat(0xffad54, true), 0, 33, 47, 2, 5, 2)
  for (let i = 0; i < 24; i++) {
    box(
      vessel,
      [0x406684, 0xc55c3e, 0xe3b254, 0x409390, 0x6a8faf][i % 5],
      ((i % 3) - 1) * 8,
      18,
      -60 + Math.floor(i / 3) * 12.3,
      7.2,
      10 + (i % 4) * 2,
      11,
    )
  }
  for (const d of [-1, 1]) box(vessel, 0xddede2, d * 23, 0.42, 114, 4, 0.72, 128).rotation.y = 0.17 * d
  bake(vessel)
  const field = instances(tile, mast, 40),
    sails = instances(tile, breeze, 40),
    boats = instances(tile, vessel, 55)
  const ang = 0.64
  for (let j = row - 9; j <= row + 9; j++) {
    if (j % 4 === 0) yield
    const unit = metre * Math.cos(((j * spacing) / metre) * Air.rad)
    const col = Math.round((origin.lon * unit) / spacing)
    for (let i = col - 9; i <= col + 9; i++) {
      const random = rng(Math.imul(i, 9189217) ^ Math.imul(j, 1970733))
      const x = i * spacing - origin.lon * unit + (random() - 0.5) * 1050,
        z = origin.lat * metre - j * spacing + (random() - 0.5) * 1240
      if (x * x + z * z > (low ? 14500 : 19800) ** 2) continue
      if (
        terrain.nearby.some(
          (p) =>
            (Math.abs(x - p.x) < 3450 && Math.abs(z - p.z) < 3550) ||
            Math.hypot(x - p.center.x, z - p.center.z) < 4560,
        )
      )
        continue
      const level = terrain.height(x, z)
      if (level < 0) {
        if (
          random() < 0.24 &&
          terrain.height(x - 440, z - 600) < 0 &&
          terrain.height(x + 440, z + 600) < 0
        )
          ships.push({ x, z, dir: random() * 6.28, phase: random() * 8 })
        continue
      }
      const inPath = terrain.nearby.some((p) => Math.abs(x - p.x) < 1050 && Math.abs(z - p.z) < 8700)
      if (inPath) continue
      const n = random()
      if (n < 0.082) {
        for (let a = -2; a <= 2; a++) {
          const xx = x + 215 * a,
            zz = z + 111 * a,
            y = terrain.height(xx, zz)
          if (y < 0) continue
          obj.position.set(xx, y - 3, zz)
          obj.rotation.set(0, ang, 0)
          obj.scale.setScalar(1)
          field.push(obj)
          turners.push({
            x: xx + Math.sin(ang) * 12,
            z: zz + Math.cos(ang) * 12,
            y: y + 108,
            phase: random() * 6.28,
          })
        }
      }
      if (n > 0.23 && n < 0.9) {
        const large = random() < 0.29
        const len = large ? 9 : 5
        const tint = palette[Math.floor(random() * palette.length)]
        const roofColor = snow ? 0xddeaf0 : roof[Math.floor(random() * roof.length)]
        const theta = Math.floor(random() * 6) * 0.19,
          cos = Math.cos(theta),
          sin = Math.sin(theta)
        for (let a = -len; a <= len; a++) {
          const cx = x + a * 58 * cos,
            cz = z - a * 58 * sin
          const gy = terrain.height(cx, cz)
          if (gy < 0 || Math.abs(gy - level) > 50) continue
          detail(cx, gy - 0.46, cz, 59, 3.8, 17, night ? 0x7a765a : 0x505d59, theta)
          for (const side of [-1, 1]) {
            if (random() < 0.23) continue
            const w = 25 + random() * 20,
              d = 19 + random() * 19,
              height = (large ? 21 : 9) + random() * (large ? 54 : 16)
            const gap = side * (28 + random() * 16)
            const xx = cx + gap * sin,
              zz = cz + gap * cos
            const y = terrain.height(xx, zz)
            if (y < 0 || Math.abs(y - level) > 40) continue
            homes(xx, y + height * 0.5 - 4, zz, w, height + 9, d, tint, theta)
            detail(xx, y + height, zz, w + 2, 3.8, d + 2, roofColor, theta)
            buildings.push({ x: xx, z: zz, w: Math.max(w, d) * 0.5, y: y + height })
            if (large && random() < 0.34)
              detail(xx, y + height + 4, zz, w * 0.63, 7, d * 0.43, 0xa1a5af, theta)
          }
        }
      }
      if (!terrain.dry || n > 0.6) {
        for (let a = 0; a < (low ? 15 : 54); a++) {
          const xx = x + (random() - 0.5) * 952,
            zz = z + (random() - 0.5) * 385 + 332
          const y = terrain.height(xx, zz)
          if (y < 0) continue
          const height = 8 + random() * 18
          trees(
            xx,
            y + height * 0.27,
            zz,
            height * 0.6,
            height * 0.72,
            height * 0.5,
            treeColor[Math.floor(random() * treeColor.length)],
            a,
          )
        }
      }
    }
  }
  field.flush()
  tile.userData.animate = (t) => {
    obj.scale.setScalar(1)
    for (const m of turners) {
      obj.position.set(m.x, m.y, m.z)
      obj.rotation.set(0, ang, m.phase - t * 0.99, 'YXZ')
      sails.push(obj)
    }
    sails.flush()
    for (const m of ships) {
      const a = m.dir + Math.sin(t * 0.011 + m.phase) * 0.48,
        dist = Math.sin(t * 0.013 + m.phase) * 344
      obj.position.set(m.x - Math.sin(m.dir) * dist, 0, m.z - Math.cos(m.dir) * dist)
      obj.rotation.set(0, a + (Math.cos(t * 0.013 + m.phase) < 0 ? Math.PI : 0), 0)
      boats.push(obj)
    }
    boats.flush()
  }
  tile.userData.animate(0)
}
