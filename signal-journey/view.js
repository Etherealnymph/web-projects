window.SignalView = (sim, cam, screen) => {
  const T = THREE,
    { vec, clamp, mix, rng, group, bake, add, ball, loop, box, rod, mesh, mat, stroke, dispose } = Kit
  const { accent, second, length } = sim.stage,
    { legend, footprint } = Components
  const scene = new T.Scene(),
    r = rng(172 + sim.index)
  scene.background = new T.Color(sim.stage.sky)
  scene.fog = new T.FogExp2(sim.stage.sky, 0.022)
  add(scene, new T.HemisphereLight(0xc1eafa, 0x466289, 1.4))
  add(scene, new T.DirectionalLight(0xffe2c1, 1.86), -30, 60, 26)
  const key = add(scene, new T.PointLight(accent, 2.85, 21))
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, '#fff9')
  g.addColorStop(0.19, '#fff3')
  g.addColorStop(0.55, '#fff1')
  g.addColorStop(1, '#fff0')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const flare = new T.CanvasTexture(c)
  const glow = (p, color, x, y, z, w) => {
    const sprite = add(
      p,
      new T.Sprite(
        new T.SpriteMaterial({
          color,
          map: flare,
          transparent: true,
          opacity: 0.78,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      ),
      x,
      y,
      z,
    )
    sprite.scale.setScalar(w)
    return sprite
  }
  const dust = []
  for (let i = 0; i < 2500; i++) dust.push((r() - 0.5) * 202, r() * 63 - 4, 30 - r() * 231)
  const dustGeo = new T.BufferGeometry()
  dustGeo.setAttribute('position', new T.Float32BufferAttribute(dust, 3))
  const stars = add(
    scene,
    new T.Points(
      dustGeo,
      new T.PointsMaterial({
        color: accent,
        size: 0.105,
        blending: T.AdditiveBlending,
        transparent: true,
        opacity: 0.81,
      }),
    ),
  )
  Components.board(scene, sim)
  const at = (z) => Trace.route(z, sim.index, sim.routeVisual)
  const showDomain = DomainScene(scene, sim, at)
  const tunnel = group(scene, at(length), 0, -length)
  const terminal = Components.arch(group(tunnel), accent, second)
  const portal = group(tunnel)
  loop(portal, mat(0xdfffee, true), 0, 4, 0, 4.27, 0.06, 64)
  for (let n = 0; n < 12; n++) {
    const angle = (n * Math.PI) / 6
    glow(tunnel, accent, Math.cos(angle) * 5.3, 4 + Math.sin(angle) * 5.3, 1.2, 4.5)
  }
  const disk = mesh(
    tunnel,
    new T.CircleGeometry(4.34, 64),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.26,
      color: accent,
      blending: T.AdditiveBlending,
    }),
    0,
    4,
    0,
  )
  let name = legend(tunnel, sim.goal, 0, 9.094, 1.93, 5.54)
  const die = group(scene, at(length) + 6, 0, -length - 42)
  Components.chip(die, accent, 17)
  bake(die)
  die.scale.set(15, 27, 15)
  legend(
    scene,
    'IC ' + String(sim.index + 1).padStart(2, '0'),
    die.position.x,
    14,
    die.position.z + 27,
    17,
  )
  const paths = []
  function ribbon(color, width, offset, y, kind = 'main', opacity = 1) {
    const matl =
      kind === 'bed'
        ? new T.MeshStandardMaterial({ color, side: T.DoubleSide, metalness: 0.42, roughness: 0.36 })
        : new T.MeshBasicMaterial({
            color,
            transparent: opacity < 1,
            opacity,
            depthWrite: opacity === 1,
            blending: opacity < 1 ? T.AdditiveBlending : T.NormalBlending,
            side: T.DoubleSide,
          })
    const geo = new T.PlaneGeometry(1, 1, 1, 256)
    const m = mesh(scene, geo, matl)
    m.frustumCulled = false
    paths.push({ geo, width, offset, y, kind, m })
    return m
  }
  const isDigital = sim.index === 1
  const raycaster = new T.Raycaster(),
    ndc = new T.Vector2()
  let pointer = null
  function aim(event) {
    pointer = null
    if (!event) return
    const rect = screen.renderer.domElement.getBoundingClientRect()
    ndc.set(
      (2 * (event.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (event.clientY - rect.top)) / rect.height,
    )
    raycaster.setFromCamera(ndc, cam)
    const hit = raycaster.intersectObject(base, false)[0]
    if (!hit) return
    const z = -hit.point.z
    if (z < sim.z + 1 || z > sim.z + 36) return
    pointer = { offset: z - sim.z - 5, side: hit.point.x > at(z) ? 1 : -1 }
    return pointer
  }
  const edge = () => sim.track.width * 0.5
  const base = ribbon(
    0x394356,
    () => 2 * edge() + 0.51,
    () => 0,
    -0.085,
    'bed',
  )
  ribbon(
    sim.index === 1 ? 0x253454 : 0x74513b,
    () => 2 * edge(),
    () => 0,
    0,
    'bed',
  )
  for (let d of [-1, 1]) {
    ribbon(
      accent,
      () => 0.071,
      () => d * (edge() + 0.054),
      0.061,
    )
    ribbon(
      accent,
      () => 0.57,
      () => d * (edge() + 0.054),
      0.06,
      'main',
      0.16,
    )
    ribbon(
      second,
      () => 0.049,
      () => d * (edge() - 0.34),
      0.071,
    )
    ribbon(
      0x7299a1,
      () => 0.154,
      () => d * (edge() + 1.13),
      -0.39,
    )
    ribbon(
      0x764330,
      () => 1.26,
      () => d * (edge() + 3 + sim.space),
      -0.4,
      'near',
    )
    ribbon(
      0xff9954,
      () => 0.098,
      () => d * (edge() + 3 + sim.space),
      -0.35,
      'near',
    )
  }
  ribbon(
    accent,
    () => 0.037,
    () => 0,
    0.049,
    'main',
    0.45,
  )
  const risers = group(scene),
    staticPads = group(),
    pins = [],
    glows = []
  box(staticPads, 0xd49961, 0, 0, 0, 1.72, 0.16, 1.43)
  box(staticPads, 0x303f4c, 0, 0.072, 0, 1.31, 0.085, 1.012)
  rod(staticPads, 0xb48156, 0, 0.14, 0, 0.328, 0.053, 16)
  rod(staticPads, 0x10202a, 0, 0.17, 0, 0.182, 0.06, 16)
  bake(staticPads)
  const pads = Kit.instances(scene, staticPads, 110),
    dummy = new T.Object3D()
  const floorMarks = group(scene),
    warning = group(scene)
  for (let z = -4; z <= length; z += 4) {
    const mark = group(floorMarks)
    mark.userData.z = z
    for (let d of [-1, 1]) {
      box(mark, mat(accent, true), d * 0.23, 0, 0, 0.09, 0.033, 0.59).rotation.y = 0.86 * d
      box(mark, mat(0xffdccc, true), d * 1.46, 0, 0, 0.36, 0.033, 0.045)
    }
    bake(mark)
    if (z > 0 && z % 16 === 0)
      legend(mark, String(z).padStart(2, '0'), -1.42, 0.03, 0.67, 1.47, '#f0e7d0', true)
  }
  const checkpoints = []
  for (const probe of sim.probes) {
    const { z } = probe
    const mark = group(scene)
    const m = new T.MeshBasicMaterial({ color: 0xffa351, transparent: true, opacity: 0.94 })
    loop(mark, m, 0, 2.59, 0, 3.98, 0.046, 60)
    for (const direction of [-1, 1])
      for (let j = 0; j < 8; j++) {
        const a = direction * (0.19 + j * 0.146)
        box(mark, m, Math.sin(a) * 4.3, 2.59 + Math.cos(a) * 4.3, 0, 0.16, 0.4, 0.095).rotation.z = -a
      }
    legend(mark, 'XT  ' + Math.round(z) + ' m', 0, 7.65, 0, 3.6, '#ffeece')
    checkpoints.push({ probe, mark, m })
    const gate = group(warning, at(z), 0, -z)
    for (let d of [-1, 1]) {
      const p = group(gate, d * 7.19, 0, 0)
      for (let i = 0; i < 4; i++)
        rod(p, i % 2 ? 0x662e37 : 0xe48f57, 0, 0.72 * i + 0.61, 0, 1.02, 0.71, 12)
      rod(p, mat(0xff6b41, true), 0, 3.39, 0, 1.23, 0.23, 16)
      bake(p)
      legend(p, 'XT', 0, 2.27, 1.05, 1.24, '#fff3d2')
      glows.push(glow(p, 0xff5625, 0, 3.8, 0, 8.3))
    }
    const bolts = Array.from({ length: 4 }, () =>
      stroke(
        gate,
        0xff9163,
        Array.from({ length: 25 }, () => vec()),
        0.85,
      ),
    )
    gate.userData = { z, bolts }
  }
  let last = ''
  function build() {
    const signature = [
      sim.width,
      sim.space,
      sim.depth.toFixed(2),
      sim.routeVisual.toFixed(2),
      sim.goal,
    ].join('-')
    if (last === signature) return
    last = signature
    tunnel.position.y = sim.depth
    if (name.userData.text !== sim.goal) {
      tunnel.remove(name)
      dispose(name)
      name = legend(tunnel, sim.goal, 0, 9.09, 1.98, 5.7)
      name.userData.text = sim.goal
    }
    for (const { geo, width, offset, y, kind } of paths) {
      const pos = geo.attributes.position
      for (let i = 0; i < 257; i++) {
        const z = -16 + (i / 256) * (length + 25)
        for (let j = 0; j < 2; j++)
          pos.setXYZ(
            2 * i + j,
            at(z) + offset() + width() * (j - 0.5),
            y + (kind === 'near' ? 0 : sim.depth),
            -z,
          )
      }
      pos.needsUpdate = true
      if (kind === 'bed') {
        geo.computeVertexNormals()
        geo.computeBoundingSphere()
      }
    }
    for (const mark of floorMarks.children) {
      const z = mark.userData.z
      mark.position.set(at(z), sim.depth + 0.073, -z)
      for (let d of [-1, 1]) {
        dummy.position.set(at(z) + d * (edge() + 0.94), sim.depth - 0.16, -z)
        pads.push(dummy)
      }
    }
    pads.flush()
  }
  const streams = Array.from({ length: 4 }, (_, i) => {
    const line = stroke(
      scene,
      i < 2 ? accent : i === 2 ? 0xffaf5c : 0xff6576,
      Array.from({ length: 244 }, () => vec()),
      i === 1 ? 0.44 : 0.97,
    )
    line.frustumCulled = false
    return line
  })
  const nodes = group(scene)
  for (let i = 0; i < 18; i++) {
    const q = group(nodes)
    ball(q, mat(0xffffff, true), 0, 0, 0, 0.084, 0.084, 0.19, 6)
    glow(q, accent, 0, 0, 0, 1.61)
  }
  const echo = group(scene)
  loop(echo, mat(0xff5846, true), 0, 2, 0, 3.35, 0.15)
  for (let i = 0; i < 6; i++)
    glow(echo, 0xff5131, Math.sin(i * 1.05) * 2.4, 2 + Math.cos(i * 1.05) * 2.4, 0, 5.76)
  const parts = group(scene)
  const hand = group(scene),
    handRing = loop(hand, new T.MeshBasicMaterial({ color: accent }), 0, 0.09, 0, 0.87, 0.035, 32)
  handRing.rotation.x = 1.57
  const active = new Map()
  function devices() {
    for (const [id, p] of active)
      if (!sim.devices[id]) {
        parts.remove(p)
        dispose(p)
        active.delete(id)
      }
    for (const [id, dev] of Object.entries(sim.devices)) {
      let p = active.get(id)
      if (!p) {
        p = group(parts)
        const component = footprint(id, accent)
        p.add(component)
        component.scale.setScalar(
          ['DAC', 'M', 'ADC', 'A', 'CF', 'CMP', 'PLL', 'MIR', 'BIAS', 'MIX', 'LNA', 'PA'].includes(id)
            ? 0.53
            : 0.77,
        )
        box(p, 0x0a333c, 0, 0, 0, 2.75, 0.14, 2.23)
        for (const d of [-1, 1]) box(p, mat(accent, true), 0, 0.11, d * 1.134, 2.76, 0.048, 0.063)
        glow(p, accent, 0, 0.59, 0.38, 3.7)
        active.set(id, p)
      }
      const label = id + ' ' + sim.val(id) + Trace.items[id][1]
      if (p.userData.label !== label) {
        if (p.userData.plate) {
          const prev = p.userData.plate
          p.remove(prev)
          dispose(prev)
        }
        p.userData.plate = legend(p, label, 0, 1.75, 0, 2.53, '#ddfbff', false, true)
        p.userData.label = label
      }
      const dt = sim.t - dev.time
      p.position.set(
        at(dev.z) + dev.side * (edge() - 0.71),
        sim.depth + 0.18 + (prefs.calm ? 0 : Math.exp(-dt * 6) * 1.64),
        -dev.z,
      )
    }
    const next = sim.footprint(sim.selected, pointer?.offset, pointer?.side)
    hand.position.set(at(next.z) + next.side * (edge() - 0.71), sim.depth + 0.17, -next.z)
    handRing.material.color.set(
      sim.probes.some((p) => !p.passed && Math.abs(p.z - next.z) <= 10) &&
        ['C', 'L', 'FB', 'CF'].includes(sim.selected)
        ? 0xffc167
        : accent,
    )
    handRing.scale.setScalar(pointer?.side ? 1.035 : 0.84)
  }
  // Keep labels legible while moving past components. Prioritize the selected
  // part and the nearest footprints if two labels project onto the same pixels.
  const projected = vec()
  function labels() {
    cam.updateMatrixWorld()
    const view = screen.renderer.domElement
    const height = view.clientHeight,
      width = view.clientWidth
    const placed = []
    const candidates = [...active].sort(([a], [b]) => {
      const rank = (id) => (sim.selected === id ? -1 : Math.abs(sim.devices[id].z - sim.z))
      return rank(a) - rank(b)
    })
    for (const [id, p] of candidates) {
      const label = p.userData.plate
      const distance = p.position.distanceTo(cam.position)
      label.visible = false
      if (distance > 26 || distance < 1.65) continue
      label.quaternion.copy(cam.quaternion)
      const maxWidth = Math.min(width * 0.24, 110)
      const pixels = clamp((2.53 * height) / (distance * 1.6), Math.min(68, maxWidth), maxWidth)
      const scale = ((pixels / 2.53) * distance * 2 * Math.tan((cam.fov * Math.PI) / 360)) / height
      label.scale.setScalar(scale)
      label.material.color.set(id === sim.selected ? 0xffdc98 : 0xffffff)
      label.position.y = id === 'L' ? 2.11 : 1.64
      for (let n = 0; n < 3; n++) {
        projected.copy(label.position).add(p.position).project(cam)
        if (projected.z < 0 || projected.z >= 1) break
        const x = ((1 + projected.x) * width) / 2,
          y = ((1 - projected.y) * height) / 2
        if (x < pixels * 0.54 || x > width - pixels * 0.54 || y < height * 0.17 || y > height * 0.8)
          break
        if (
          !placed.some(
            (a) =>
              Math.abs(x - a.x) < (a.pixels + pixels) * 0.54 &&
              Math.abs(y - a.y) < Math.max(a.pixels, pixels) * 0.32,
          )
        ) {
          placed.push({ x, y, pixels })
          label.visible = true
          break
        }
        label.position.y += scale * 0.97
      }
    }
  }
  function draw(dt, yaw, pitch, elapsed, travel = 0) {
    build()
    devices()
    let t = elapsed,
      signal = sim.read
    showDomain(t, signal)
    const z = sim.z,
      x = at(z) + sim.x,
      delta = sim.routeVisual * 0.013
    const shake = prefs.calm ? 0 : signal.attack * 0.035 + Math.min(0.04, signal.hf) * 0.42
    const aim = -(at(z + 7) - at(z)) / 7
    cam.position.set(
      x + Math.sin(t * 38) * shake,
      sim.depth + 2.19 + sim.jump + Math.sin(t * 33) * shake,
      -z,
    )
    cam.rotation.set(
      pitch - 0.166,
      yaw + Math.atan(aim),
      prefs.calm ? 0 : Math.sin(t * 2.1) * signal.hf,
      'YXZ',
    )
    if (travel) {
      cam.position.z -= travel * 52
      cam.position.y += Math.sin(Math.PI * travel) * 14 + travel * 23
      cam.rotation.set(0.31 - 0.78 * travel, 0, 0, 'YXZ')
    }
    key.position.set(x, sim.depth + 3.77, -z - 5)
    cam.fov = clamp(72 + signal.attack * 4 + Math.max(0, 1 - cam.aspect) * 19 + travel * 23, 66, 103)
    cam.updateProjectionMatrix()
    disk.material.opacity = 0.22 + Math.sin(t * 3) * 0.064 + (signal.ready ? 0.39 : 0)
    portal.rotation.y = prefs.calm ? 0 : Math.sin(t * 2) * 0.27
    stars.position.z = (elapsed * 0.37) % 15
    for (const { probe, mark, m } of checkpoints) {
      mark.position.set(at(probe.z), sim.depth, -probe.z)
      const filtered = sim.localFilter(probe.z)
      m.color.set(probe.passed ? 0x57ffbf : filtered ? accent : 0xffa351)
      m.opacity = probe.passed || prefs.calm ? 0.88 : 0.62 + 0.36 * signal.beat
    }
    for (const gate of warning.children) {
      const { z, bolts } = gate.userData
      const intensity = signal.beat
      for (const [k, line] of bolts.entries()) {
        const pos = line.geometry.attributes.position
        for (let i = 0; i < 25; i++) {
          const d = i / 24
          pos.setXYZ(
            i,
            (d - 0.5) * 14.41,
            3.21 -
              (1.12 + 1.85 * intensity) * Math.sin(Math.PI * d) +
              Math.sin(i * 16 + t * 22 + k) * 0.26,
            Math.sin(t * 4.31 + i) * 0.31 + (k - 2) * 1.34,
          )
        }
        line.frustumCulled = false
        pos.needsUpdate = true
        line.material.opacity = 0.21 + intensity * 0.49
      }
    }
    glows.forEach((s) => (s.material.opacity = 0.33 + signal.beat * 0.54))
    echo.position.set(at(sim.reflection), sim.depth, -sim.reflection)
    echo.visible = signal.echo
    const amp = clamp(signal.signal * 2.58, 0.17, 1.03)
    for (let j = 0; j < streams.length; j++) {
      const pos = streams[j].geometry.attributes.position
      const digits =
        (sim.index === 1 && !sim.branch && sim.part('ADC')) || (sim.index === 2 && !sim.part('DAC'))
      for (let i = 0; i < 244; i++) {
        const a = z + i * 0.245 - 3,
          y = a * 0.95 - t * 4.4
        const signalV = digits ? (isDigital && !signal.logic ? -1 : Math.sign(Math.sin(y))) : Math.sin(y)
        const disturbance = signal.hf * 5 * Math.sin(y * 8) + signal.ripple * 13 * Math.sin(y * 3.79)
        const side = j < 2 ? 1 : -1
        pos.setXYZ(
          i,
          at(a) + side * (j < 2 ? edge() - 0.15 : edge() + sim.space + 3) + 0.072 * j,
          j < 2
            ? sim.depth + 1.14 + signalV * amp + disturbance + (j === 1 ? 0.13 : 0)
            : 0.49 + Math.sin(y * 1.52 + j * 0.6) * 0.68,
          -a,
        )
      }
      pos.needsUpdate = true
    }
    for (let j = 0; j < nodes.children.length; j++) {
      const a = z + ((t * 8.4 + j * 3.79) % 64)
      nodes.children[j].position.set(at(a), sim.depth + 0.27 + Math.sin(j + t * 4) * 0.043, -a)
    }
    labels()
    screen.renderer.render(scene, cam)
  }
  function pick(event) {
    const rect = screen.renderer.domElement.getBoundingClientRect()
    ndc.set(
      (2 * (event.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (event.clientY - rect.top)) / rect.height,
    )
    raycaster.setFromCamera(ndc, cam)
    const hit = raycaster
      .intersectObjects(parts.children, true)
      .find(({ object }) => object.visible && object.isMesh)
    if (!hit) return
    let group = hit.object
    while (group && group.parent !== parts) group = group.parent
    for (const [id, p] of active) if (group === p) return id
  }
  return {
    draw,
    aim,
    pick,
    get pointer() {
      return pointer
    },
    destroy() {
      dispose(scene)
      flare.dispose()
    },
  }
}
