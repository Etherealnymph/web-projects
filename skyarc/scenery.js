// Ground-side details are local to a geographic tile. The landscape recycles
// one albedo source and a small number of instanced meshes for distant objects.
window.AirfieldArt = (s, night, dusk, snow) => {
  const T = THREE
  const { rng, vec, group, bake, instances, rod, box, mat, ball, mesh } = Kit
  const active = []
  let source
  function farmland(span) {
    if (!source) {
      const c = document.createElement('canvas'),
        p = c.getContext('2d'),
        r = rng(46297)
      const size = 1024
      c.width = size
      c.height = size
      p.fillStyle = '#9eac8c'
      p.fillRect(0, 0, size, size)
      const layout = (x, y, w, h) => {
        if (w * h > 5800 || (w * h > 1500 && r() < 0.65)) {
          const n = 0.28 + r() * 0.44
          if (w > h) {
            layout(x, y, w * n, h)
            layout(x + w * n, y, w * (1 - n), h)
          } else {
            layout(x, y, w, h * n)
            layout(x, y + h * n, w, h * (1 - n))
          }
          return
        }
        p.fillStyle = [
          '#a2b78e',
          '#bdc79b',
          '#bfc09b',
          '#d5cb91',
          '#90ad90',
          '#a5c882',
          '#c7caa2',
          '#8caa79',
          '#dde0af',
        ][Math.floor(r() * 9)]
        p.fillRect(x + 0.65, y + 0.65, w - 0.7, h - 0.7)
        p.fillStyle = r() < 0.5 ? '#61584725' : '#f4ffda29'
        if (r() < 0.5) {
          for (let i = 2; i < h - 1; i += 3) p.fillRect(x, y + i, w, 0.8)
        } else {
          for (let i = 2; i < w - 1; i += 3) p.fillRect(x + i, y, 0.8, h)
        }
      }
      layout(0, 0, size, size)
      for (let i = 0; i < 53; i++) {
        const x = r() * size,
          y = r() * size
        for (let j = 0; j < 320; j++) {
          const a = r() * 6.28,
            b = r() * r() * 90
          p.fillStyle = r() < 0.5 ? '#2a562765' : '#335d3c59'
          p.beginPath()
          p.arc(x + Math.cos(a) * b, y + Math.sin(a) * b * 0.7, 1.3 + 3.5 * r(), 0, 6.29)
          p.fill()
        }
      }
      for (let n = 0; n < 6; n++) {
        p.beginPath()
        const y = r() * size,
          f = 28 + r() * 61
        for (let x = 0; x <= size; x += 8) {
          const h = y + f * Math.sin(x * 0.0061359) + 11 * Math.cos(x * 0.024544)
          x ? p.lineTo(x, h) : p.moveTo(x, h)
        }
        p.lineWidth = 3
        p.strokeStyle = '#535e4e'
        p.stroke()
        p.lineWidth = 1.35
        p.strokeStyle = night ? '#ffce7c' : '#ccc8a3'
        p.stroke()
      }
      for (let n = 0; n < 23000; n++) {
        p.fillStyle = r() < 0.5 ? '#172a262a' : '#e6ede021'
        p.fillRect(r() * size, r() * size, 1 + r() * 3, 1 + r() * 4)
      }
      source = c
    }
    const map = new T.CanvasTexture(source)
    map.colorSpace = T.SRGBColorSpace
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = 4
    map.repeat.set(span / 4940, span / 4940)
    map.rotation = 0.276
    return map
  }
  function treeBelt(parent, h, terrain) {
    if (terrain.dry) return
    const r = rng(h.hub.idx * 7742 + 1915),
      conifers = snow || terrain.arctic || terrain.plateau
    const total = prefs.state.quality === 'low' ? 800 : 3200
    const forest = new T.InstancedMesh(
      conifers ? new T.ConeGeometry(1, 1, 6) : new T.IcosahedronGeometry(1, 0),
      new T.MeshLambertMaterial(),
      total,
    )
    const temp = new T.Object3D(),
      tint = new T.Color()
    let count = 0
    for (let i = 0; i < 100; i++) {
      const cx = (r() < 0.5 ? -1 : 1) * (520 + r() * 3300),
        cz = (r() - 0.5) * 10800
      for (let j = 0; j < total / 100; j++) {
        const x = cx + (r() - 0.5) * 591,
          z = cz + (r() - 0.5) * 348
        if (Math.abs(x) < 459 || (Math.abs(z) > 4300 && Math.abs(x) < 730)) continue
        const y = terrain.height(x + h.x, z + h.z) - h.hub.alt
        if (y < -0.4) continue
        const height = 5 + r() * 14
        temp.position.set(x, y + 0.43 * height, z)
        temp.rotation.y = r() * 6.28
        temp.scale.set(height * 0.4, height * (conifers ? 1.24 : 0.57), height * 0.47)
        temp.updateMatrix()
        forest.setMatrixAt(count, temp.matrix)
        tint.set(snow ? 0xaac0cb : r() < 0.33 ? 0x526936 : 0x285935).multiplyScalar(0.48 + r() * 0.9)
        forest.setColorAt(count++, tint)
      }
    }
    forest.count = count
    parent.add(forest)
  }
  function parked(p, x, z, dir) {
    const plane = group(p, x, 4.4, z)
    plane.rotation.y = dir < 0 ? 1.57 : -1.57
    const paint = dir < 0 ? 0xe95738 : 0x227790
    rod(plane, 0xdfebec, 0, 0, 0, 2, 23, 9).rotation.x = 1.57
    ball(plane, 0xecf6fc, 0, 0, -11.5, 2, 1.8, 3.3, 8)
    ball(plane, 0x274762, 0, 0.93, -12.6, 1.79, 0.78, 1.57, 8)
    rod(plane, 0xc7d8df, 0, 0.39, 14, 2, 5, 9, 0.38).rotation.x = 1.4
    for (let a of [-1, 1]) {
      box(plane, 0xe7edf6, a * 8, -0.22, 2, 16.4, 0.48, 3.84).rotation.y = -a * 0.35
      box(plane, paint, a * 15.57, 0.58, 4.49, 0.32, 1.72, 2.96)
      box(plane, paint, a * 3, 0.87, 14, 6, 0.29, 2.58).rotation.y = -a * 0.27
      rod(plane, paint, a * 6.8, -1.69, 0.3, 0.87, 4, 8, 0.89).rotation.x = 1.57
      rod(plane, 0x111f32, a * 6.8, -1.69, -1.69, 0.79, 0.18, 8).rotation.x = 1.57
      box(plane, 0x212838, a * 1.4, -3, 3, 0.91, 2.9, 1.2)
      for (let j = 0; j < 15; j++)
        box(plane, 0x32425a, a * 1.947, 0.13, -8.75 + j * 1.3, 0.15, 0.62, 0.52)
    }
    box(plane, paint, 0, 3.08, 14, 0.45, 6.71, 3.9).rotation.x = 0.48
  }
  function decorate(tile, h, terrain) {
    const airport = group(tile, h.x, h.hub.alt, h.z)
    const terminal = group(airport)
    const runwayLight = mat(0x80deff, true),
      windows = mat(night || dusk ? 0xffd595 : 0x507c95, night || dusk)
    box(terminal, 0x7a8386, -230, 0.08, 660, 259, 0.5, 1200)
    box(terminal, 0x687279, -342, 13, 650, 71, 26, 1120)
    for (let side of [-1, 1]) box(terminal, windows, -342 + side * 36, 16, 650, 1, 9, 1109)
    box(terminal, 0xc8d3d1, -342, 27, 650, 94, 4.1, 1134)
    for (let i = 0; i < 15; i++) {
      const z = 139 + i * 72
      box(terminal, 0x7796a6, -291, 6, z, 43, 4.6, 6)
      box(terminal, 0xecdb76, -223, 0.39, z, 108, 0.074, 0.69)
      box(terminal, 0xdceaf9, -303, 13, z - 29, 2.7, 26, 2.7)
      if (i % 3 !== 1) parked(terminal, -253, z, -1)
      if (i % 3 === 0) parked(terminal, 221, z - 770, 1)
      const pole = group(terminal, -138, 0, z)
      rod(pole, 0x536473, 0, 9, 0, 0.48, 18, 7)
      box(pole, runwayLight, 0, 18, 0, 1, 1.48, 4.4)
      if (i % 3 === 1) {
        box(terminal, 0xeede44, -213, 1.7, z + 9, 6, 3, 4)
        box(terminal, 0xfafffa, -213, 3.34, z + 9, 3.1, 1.7, 3.82)
      }
    }
    for (const d of [-1, 1]) {
      for (let i = 0; i < 27; i++) {
        box(
          terminal,
          mat(i % 4 === 0 ? 0xff4643 : 0xffe7ba, true),
          0,
          1.17,
          d * (1700 + i * 26),
          i % 4 === 0 ? 34 : 6,
          0.94,
          1.96,
        )
      }
      for (let j = 0; j < 9; j++) box(terminal, 0xbbbfc3, 100, 0.45, d * (60 + j * 179), 13, 1, 3)
    }
    const sock = group(airport, 89, 0, 1080)
    rod(sock, 0xc6d0c8, 0, 6, 0, 0.15, 12, 8)
    for (let i = 0; i < 6; i++)
      rod(
        sock,
        i % 2 ? 0xf4e8d8 : 0xe34722,
        0.66 + i * 1.3,
        12 - i * 0.26,
        0,
        1 - 0.091 * i,
        1.39,
        9,
        0.84,
      ).rotation.z = -1.8
    active.push({ sock })
    bake(terminal)
    treeBelt(airport, h, terrain)
    // Baggage trains use the apron, never the playable runway.
    for (let i = 0; i < 3; i++) {
      const train = group(airport, -163, 1.3, 0)
      box(train, 0xffcb58, 0, 0, 0, 2.9, 2, 5)
      box(train, 0x47515b, 0, 1, -0.55, 2.7, 1.45, 2.46)
      for (const side of [-1, 1]) box(train, mat(0xffe9be, true), side, 0, -2.55, 0.54, 0.45, 0.25)
      for (let j = 1; j <= 3; j++) box(train, 0xc6d5da, 0, 0, 5.8 * j, 2.8, 2.2, 4.8)
      bake(train)
      active.push({ train, i })
    }
  }
  function update(time) {
    for (const { train, sock, i } of active) {
      if (sock) sock.rotation.y = 0.21 * Math.sin(time * 2.89) + 0.42 * Math.sin(time * 0.37)
      if (train) {
        const t = i * 2.094 + time * 0.023
        train.position.z = 670 + 520 * Math.cos(t)
        train.position.x = -163 + 15 * Math.sin(t)
        train.rotation.y = Math.atan2(-15 * Math.cos(t), 520 * Math.sin(t))
      }
    }
  }
  return { farmland, decorate, update, reset: () => (active.length = 0) }
}
