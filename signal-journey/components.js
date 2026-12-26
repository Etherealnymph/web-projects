window.Components = (() => {
  const T = THREE,
    { group, box, rod, ball, mesh, mat, bake, loop, vec, stroke } = Kit
  const gold = 0xc69352,
    tin = 0xaab6ca,
    carbon = 0x182437,
    ink = 0x0a172c,
    cyan = 0x48eadd
  function legend(p, str, x, y, z, width, color = '#c5deec', floor = false, tag = false) {
    const canvas = document.createElement('canvas'),
      c = canvas.getContext('2d')
    canvas.width = 512
    canvas.height = 128
    if (tag) {
      c.fillStyle = '#061828df'
      c.beginPath()
      c.roundRect(3, 4, 506, 120, 24)
      c.fill()
    }
    c.fillStyle = color
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 90px Consolas, Microsoft YaHei'
    c.fillText(str, 256, 66, tag ? 462 : 505)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const sprite = mesh(
      p,
      new T.PlaneGeometry(width, width * 0.25),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.DoubleSide }),
      x,
      y,
      z,
    )
    if (floor) sprite.rotation.x = -Math.PI / 2
    return sprite
  }
  function capacitor(p, accent) {
    for (const a of [-1, 1]) rod(p, tin, a * 0.43, 0.34, 0, 0.076, 0.73, 8)
    rod(p, carbon, 0, 1.72, 0, 0.94, 2.62, 24)
    for (const a of [0.47, 0.61, 2.9]) rod(p, a < 1 ? tin : accent, 0, a, 0, 0.954, 0.112, 24)
    rod(p, tin, 0, 3.061, 0, 0.876, 0.082, 24)
    for (let n = 0; n < 3; n++) box(p, carbon, 0, 3.11, 0, 0.036, 0.018, 1.44).rotation.y = n * 1.047
    box(p, accent, 0.15, 1.72, 0.934, 0.178, 2.16, 0.027)
    for (let y of [1, 1.65, 2.31]) box(p, carbon, 0.15, y, 0.962, 0.116, 0.047, 0.028)
  }
  function chip(p, accent, legs = 8) {
    box(p, ink, 0, 0.52, 0, 3.58, 0.81, 3.54)
    box(p, carbon, 0, 0.979, 0, 3.31, 0.14, 3.31)
    box(p, 0x273a4f, 0, 1.07, 0, 2.21, 0.061, 2.23)
    box(p, mat(accent, true), 0, 0.73, 0, 3.593, 0.034, 3.558)
    rod(p, mat(accent, true), -1.31, 1.08, 1.27, 0.15, 0.038, 9)
    for (let i = 0; i < legs; i++)
      for (let side = 0; side < 4; side++) {
        const lead = group(p)
        lead.rotation.y = (side * Math.PI) / 2
        const x = ((i - (legs - 1) * 0.5) * 3.03) / legs
        box(lead, tin, x, 0.39, 1.91, 1.36 / legs, 0.149, 0.52)
        box(lead, tin, x, 0.23, 2.11, 1.36 / legs, 0.38, 0.149)
        box(lead, gold, x, 0.082, 2.22, 1.54 / legs, 0.134, 0.31)
      }
  }
  function coil(p) {
    rod(p, carbon, 0, 0.92, 0, 1.09, 1.37, 20)
    for (let n = 0; n < 6; n++)
      loop(p, 0xe59348, 0, 0.38 + n * 0.221, 0, 1.122, 0.099, 24).rotation.x = 1.57
    rod(p, 0x40566a, 0, 1.625, 0, 0.746, 0.08, 16)
  }
  function small(p, key) {
    const color =
      { FB: 0x283342, R: 0x526aae, D: 0xb9814d, TVS: 0x295854, C: 0xe3ae68, AC: 0xdfb26f, CF: 0xe3ae68 }[
        key
      ] || 0x25364c
    box(p, color, 0, 0.49, 0, 2.27, 0.79, 1.27)
    for (let d of [-1, 1]) box(p, tin, d * 1, 0.49, 0, 0.45, 0.87, 1.32)
    if (key === 'R' || key === 'D')
      for (let i = 0; i < 3; i++)
        box(p, [0x2f2729, 0xe9b458, 0xa44639][i], i * 0.42 - 0.44, 0.49, 0, 0.19, 0.82, 1.3)
    if (key === 'TVS') box(p, 0xe9dfba, 0.55, 0.49, 0, 0.24, 0.84, 1.3)
  }
  function footprint(key, accent) {
    const p = group()
    if (key === 'L') coil(p)
    else if (['C', 'R', 'D', 'CF', 'AC', 'TVS', 'FB'].includes(key)) small(p, key)
    else chip(p, accent, 4)
    return bake(p)
  }
  function arch(p, accent, secondary) {
    for (const d of [-1, 1]) {
      box(p, 0x162736, d * 5.72, 4, 0, 2.54, 10.83, 3.24)
      box(p, 0x3b5b6c, d * 5.72, 8.45, 0, 2.84, 1.15, 3.75)
      box(p, mat(secondary, true), d * 5.72, 8.147, 1.907, 2.22, 0.075, 0.052)
      for (let i = 0; i < 9; i++) {
        box(p, gold, d * 5.82, i * 0.74 + 0.8, 1.64, 1.92, 0.31, 0.67)
        box(p, mat(accent, true), d * 4.83, i * 0.74 + 0.8, 1.993, 0.253, 0.236, 0.018)
      }
    }
    for (let d of [-1, 1]) {
      box(p, 0x263852, 0, 10.76, d * 1.12, 16, 1.17, 1.4)
      box(p, mat(accent, true), 0, 10.49, d * 1.86, 15.67, 0.085, 0.118)
    }
    loop(p, 0x214859, 0, 4, 0.41, 5.46, 0.51, 64)
    loop(p, mat(accent, true), 0, 4, 0.87, 5.42, 0.143, 64)
    for (let i = 0; i < 28; i++) {
      let a = (i * Math.PI) / 14
      box(
        p,
        mat(i % 4 === 0 ? secondary : accent, true),
        Math.sin(a) * 4.85,
        4 + Math.cos(a) * 4.85,
        0.85,
        0.37,
        i % 4 === 0 ? 0.55 : 0.2,
        0.28,
      ).rotation.z = -a
    }
    return bake(p)
  }
  function board(scene, sim) {
    const { accent, second } = sim.stage
    const palette = ['#062934', '#101d42', '#251435', '#093336']
    const canvas = document.createElement('canvas'),
      c = canvas.getContext('2d'),
      r = Kit.rng(4242)
    canvas.width = canvas.height = 1024
    c.fillStyle = palette[sim.index]
    c.fillRect(0, 0, 1024, 1024)
    for (let n = 0; n < 650; n++) {
      const x = Math.floor(r() * 48) * 23,
        y = Math.floor(r() * 48) * 23
      c.fillStyle = '#aac5e43b'
      c.fillRect(x, y, 1.84, 1.84)
    }
    for (let k = 0; k < 25; k++) {
      c.save()
      c.translate(r() * 1024, r() * 1024)
      c.rotate(Math.floor(r() * 4) * 1.57)
      for (let i = 0; i < 4; i++) {
        const d = i * 9
        c.lineWidth = 3.8
        c.strokeStyle = ['#298c8559', '#4e9fc955', '#a5845d88'][k % 3]
        c.beginPath()
        c.moveTo(d, -50)
        c.lineTo(d, 44 + d * 0.5)
        c.lineTo(96 + d, 140 + d * 0.5)
        c.lineTo(96 + d, 220 + i * 18)
        c.stroke()
        c.fillStyle = '#d2a95a'
        c.beginPath()
        c.arc(96 + d, 220 + i * 18, 6, 0, 7)
        c.fill()
      }
      c.restore()
    }
    const tex = new T.CanvasTexture(canvas)
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.repeat.set(6, 8)
    tex.anisotropy = 8
    tex.colorSpace = T.SRGBColorSpace
    const base = mesh(
      scene,
      new T.PlaneGeometry(340, 424),
      new T.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.6 }),
      0,
      -5.4,
      -60,
    )
    base.rotation.x = -Math.PI / 2

    // Landmark components flank the traversable trace. Small parts are batched.
    const templates = [capacitor, chip, coil, (p) => small(p, 'R'), (p) => small(p, 'C')].map((fn) => {
      const m = group()
      fn(m, accent)
      return Kit.instances(scene, bake(m), 300)
    })
    const dummy = new T.Object3D(),
      strips = group(scene)
    for (let side of [-1, 1])
      for (let i = 0; i < 42; i++) {
        const z = 15 - i * 4.9,
          x = side * (21 + r() * 10),
          key = i % 3
        const sz = (key === 0 ? 4.2 : 2.59) + r() * 1.84
        dummy.position.set(x, -5.33, z)
        dummy.scale.setScalar(sz)
        dummy.rotation.y = 0
        if (i % 3 !== 1 && (!sim.index || i % 3 === 2)) {
          templates[key].push(dummy)
          if (i % 6 === 0)
            legend(scene, 'C' + (i + 10), x - 1.69, sz * 1.54 - 5.32, z + sz * 0.91, sz * 0.78)
        }
        for (let j = 0; j < 4; j++) {
          const x1 = side * (36 + r() * 95)
          dummy.position.set(x1, -5.37, z + (r() - 0.5) * 7)
          dummy.scale.setScalar(1 + r() * 4.24)
          templates[Math.floor(r() * 5)].push(dummy)
          const size = r() * 19 + 6
          box(strips, carbon, x1, -5 + size * 0.5, z - 5, 6, size, 7)
          for (let n = 0; n < 4; n++)
            box(
              strips,
              mat(n === 3 ? second : accent, true),
              x1,
              -5 + size * (0.77 + n * 0.05),
              z - 1.45,
              4.5,
              0.085,
              0.01,
            )
        }
      }
    for (const t of templates) t.flush()
    for (let n = 0; n < 76; n++)
      for (let side of [-1, 1]) {
        const z = 16 - 2.1 * n,
          x = side * (18 + 1.9 * Math.sin(z * 0.06))
        box(strips, gold, x, -5.32, z, 3, 0.19, 1.2)
        box(strips, tin, x, -5.054, z, 2.84, 0.433, 0.96)
        box(strips, mat(accent, true), x, -4.851, z, 0.69, 0.112, 0.51)
      }
    bake(strips)
  }
  return { legend, footprint, board, arch, chip, capacitor }
})()
