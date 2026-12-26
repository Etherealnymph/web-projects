/* Domain instruments use the same live quantities as the gate checks.
   The displays indicate phase, carrier lock and relative beat frequency. */
window.DomainScene = (scene, sim, at) => {
  const T = THREE,
    { group, box, mat, bake, rod, loop, ball, vec, mesh, stroke, clamp } = Kit
  const { accent, second } = sim.stage
  const plate = 0x15243b,
    steel = 0x4f7187,
    ceramic = 0xafcada,
    copper = 0xcb7141
  const light = mat(accent, true),
    edge = mat(second, true)
  const { legend } = Components
  const frames = []
  const dynamic = (color) => new T.MeshBasicMaterial({ color })
  function bridge(z, build) {
    const root = group(scene, at(z), 0, -z)
    const update = build(root)
    frames.push((t, v) => {
      root.visible = z >= sim.z - 14 && z < sim.z + 80
      if (!root.visible) return
      root.position.set(at(z), sim.depth, -z)
      update(t, v)
    })
  }
  // A differential pair passes under the clock. The cyan strip is the stable
  // sampling interval. The output digits are driven by the comparator.
  function clock(root) {
    const metal = group(root)
    const bit0 = group(root),
      bit1 = group(root)
    for (const side of [-1, 1]) {
      for (let n = 0; n < 2; n++) {
        const x = side * (10.3 + n * 1.2)
        box(metal, plate, x, 3, 0, 1.1, 14, 2.2)
        for (let j = 0; j < 8; j++) {
          box(metal, steel, x, j * 1.12 + 0.3, 1.02, 1, 0.89, 0.38)
          box(metal, n ? edge : light, x, j * 1.12 + 0.62, 1.23, 0.81, 0.068, 0.04)
        }
      }
      const x = side * 9
      box(metal, plate, x, 4.4, 0, 2.7, 4.1, 0.9)
      box(metal, light, x, 2.6, 0.55, 2.6, 0.047, 0.09)
      for (let d of [-1, 1]) {
        box(bit0, light, x + d * 0.62, 4.4, 0.54, 0.22, 2.52, 0.14)
        box(bit0, light, x, 4.4 + d * 1.25, 0.54, 1.31, 0.2, 0.14)
      }
      box(bit1, mat(0x62ffcb, true), x, 4.4, 0.54, 0.23, 2.59, 0.14)
      box(bit1, mat(0x62ffcb, true), x, 3.13, 0.54, 1.24, 0.2, 0.14)
      box(bit1, mat(0x62ffcb, true), x - 0.31, 5.42, 0.54, 0.82, 0.21, 0.14).rotation.z = 0.58
    }
    box(metal, plate, 0, 9.48, 0, 24.1, 1.86, 1.1)
    box(metal, light, 0, 8.53, 0.615, 23.8, 0.057, 0.09)
    box(metal, 0x2a775c, 0, 9.52, 0.56, 4, 1.4, 0.08)
    for (const k of [-1, 1]) {
      box(metal, light, k * 4.5, 9.12, 0.62, 3, 0.08, 0.05)
      box(metal, light, k * 3, 9.52, 0.62, 0.08, 0.87, 0.05)
    }
    box(metal, light, 0, 9.92, 0.62, 6.02, 0.08, 0.05)
    for (let i = -6; i <= 6; i++) box(metal, ceramic, i, 8.82, 0.64, 0.055, 0.16, 0.04)
    bake(metal)
    bake(bit0)
    bake(bit1)
    legend(root, 'CLK', -8.2, 9.52, 0.59, 3.5)
    legend(root, 'ADC', 8.2, 9.52, 0.59, 3.5)
    const marker = box(root, dynamic(second), 0, 9.54, 0.72, 0.16, 1.61, 0.1)
    const tick = box(root, dynamic(accent), 0, 8.38, 0.13, 19.7, 0.065, 0.36)
    return (t, v) => {
      const high = sim.branch ? v.locked : v.logic
      bit0.visible = !high
      bit1.visible = !!high
      marker.visible = !!sim.devices.ADC && !sim.branch
      marker.position.x = (sim.val('ADC') - 90) / 15
      marker.material.color.set(v.timed ? 0x85ffcd : 0xff9365)
      tick.material.color.set(sim.branch || prefs.calm || t % 1 < 0.5 ? accent : 0x305882)
    }
  }
  // Two reflecting dishes, each with a feed, support arms and a moving train
  // of circular wavefronts. Locking the PLL brings both into phase.
  function aerial(root) {
    const metal = group(root),
      arcs = []
    for (const side of [-1, 1]) {
      const x = side * 14.6
      rod(metal, plate, x, -0.8, 0, 3.3, 8.8, 10, 0.55)
      for (let n = 0; n < 4; n++)
        rod(metal, n % 2 ? copper : light, x, 1.7 + n * 0.38, 0, 2.55 - n * 0.067, 0.2, 12)
      const base = group(metal, x, 5.4, 0)
      base.quaternion.setFromUnitVectors(vec(0, 1, 0), vec(-side * 0.54, 0.66, 0.5).normalize())
      const curve = Array.from(
        { length: 13 },
        (_, i) => new T.Vector2((6 * i) / 12, 2.25 * (i / 12) ** 2),
      )
      mesh(base, new T.LatheGeometry(curve, 36), steel)
      for (let i = 1; i <= 4; i++)
        loop(
          base,
          i === 4 ? light : ceramic,
          0,
          2.25 * (i / 4) ** 2 + 0.03,
          0,
          1.5 * i,
          0.067,
          36,
        ).rotation.x = Math.PI / 2
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4
        const p = vec(Math.cos(a) * 6, 2.25, Math.sin(a) * 6),
          hub = vec(0, 5.4, 0)
        const strut = rod(
          base,
          ceramic,
          p.x / 2,
          (p.y + hub.y) / 2,
          p.z / 2,
          0.085,
          p.distanceTo(hub),
          6,
        )
        strut.quaternion.setFromUnitVectors(vec(0, 1, 0), hub.sub(p).normalize())
      }
      rod(base, edge, 0, 5.26, 0, 0.55, 1.3, 10, 0.58)
      ball(base, light, 0, 6, 0, 0.29)
      const emitter = group(root, x, 5.4, 0)
      emitter.quaternion.copy(base.quaternion)
      for (let n = 0; n < 3; n++) {
        const material = new T.MeshBasicMaterial({
          color: second,
          transparent: true,
          opacity: 0.4,
          depthWrite: false,
        })
        const arc = loop(emitter, material, 0, 0, 0, 1, 0.014, 52)
        arc.rotation.x = Math.PI / 2
        arcs.push({ arc, n, side })
      }
    }
    bake(metal)
    for (const m of metal.children) m.material.side = T.DoubleSide
    return (t, v) => {
      for (const { arc, n, side } of arcs) {
        const phase =
          (n / 3 + (prefs.calm ? 0.01 : t * 0.62 * (v.locked ? 1 : side > 0 ? 0.81 : 1.2))) % 1
        arc.position.y = 6.3 + phase * 8
        arc.scale.setScalar(1.3 + phase * 4.6)
        arc.material.color.set(v.locked ? (Math.abs(v.rf - 2.4) < 0.085 ? 0x6dffda : second) : accent)
        arc.material.opacity = (1 - phase) * (v.locked ? 0.95 : 0.46)
      }
    }
  }
  // The two side bands collapse to baseband when the mixer is tuned.
  function receive(root) {
    const body = group(root)
    for (const side of [-1, 1]) {
      const x = side * 12.5
      box(body, plate, x, 0.4, 0, 4.6, 11, 5.6)
      for (let i = 0; i < 9; i++) {
        box(body, steel, x, 1 + i * 0.48, 0, 5.09, 0.29, 5.86)
        box(body, light, x, 1 + i * 0.48, 2.95, 4.7, 0.038, 0.025)
      }
      rod(body, plate, x, 6.2, 0, 1.2, 2.5)
      for (let n = 0; n < 6; n++)
        loop(body, n === 2 ? edge : copper, x, 10, 1.85 - 0.64 * n, 4.9, 0.22, 42)
      for (const a of [-1, 1]) loop(body, light, x, 10, 2.35 * a, 5.44, 0.085, 44)
      legend(root, side === -1 ? 'RF' : 'LO', x, 0.22, 3, 3.8)
    }
    bake(body)
    const waves = [accent, second].map((color) =>
      stroke(
        root,
        color,
        Array.from({ length: 192 }, () => vec()),
        0.94,
      ),
    )
    return (t, v) => {
      const delta = sim.part('MIX') ? Math.abs(sim.part('MIX') - 2.4) : 0.18
      const a = clamp(v.signal * 5, 0.36, 2.4)
      for (let j = 0; j < 2; j++) {
        const line = waves[j],
          pos = line.geometry.attributes.position
        for (let n = 0; n < pos.count; n++) {
          const f = n / (pos.count - 1),
            envelope = Math.sin(f * Math.PI)
          const x = 25 * (f - 0.5),
            phase = prefs.calm ? 0 : t * 3
          const u = Math.sin((2.8 + (j ? delta * 65 : 0)) * f * Math.PI * 2 - phase)
          pos.setXYZ(n, x, 10 + a * u * envelope, delta === 0 ? 0 : 0.5 * j)
        }
        line.frustumCulled = false
        pos.needsUpdate = true
        line.material.color.set(delta === 0 ? 0x88ffdd : j ? second : accent)
      }
    }
  }
  if (sim.index === 1) for (let z of [26, 56, 87]) bridge(z, clock)
  if (sim.index === 2) for (let z of [28, 55, 85]) bridge(z, aerial)
  if (sim.index === 3) for (let z of [29, 54, 79]) bridge(z, receive)
  return (t, v) => {
    for (const draw of frames) draw(t, v)
  }
}
