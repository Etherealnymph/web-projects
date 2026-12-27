// Rendering only. The scoring, steering, hit tests and release trajectory
// all live in combat.js, which can also be exercised without a browser.
window.AirWeapons = (s, scene, scape, draw) => {
  const { projection, showText, path, circle, panel, c } = draw
  const { local, move, distance, bearing, wrap, clamp } = Air
  const { $, mat, box, ball, rod, loop, bake, group, fx } = Kit
  const T = THREE,
    e = s.exercise
  let lastDrop = e.dropId,
    lastTone = e.tone,
    lastBlast = e.blastId
  const pads = [],
    shells = [],
    bursts = [],
    bombs = []
  const temp = new T.Object3D(),
    glow = new T.Color()
  const geometry = new T.CylinderGeometry(1, 1, 1, 5)
  geometry.rotateX(Math.PI * 0.5)
  const rounds = new T.InstancedMesh(geometry, new T.MeshBasicMaterial(), 160)
  rounds.frustumCulled = false
  rounds.instanceMatrix.setUsage(T.DynamicDrawUsage)
  rounds.setColorAt(0, glow)
  scene.add(rounds)
  function ring(g, t, y, r, w) {
    const shape = loop(g, mat(t, true), 0, y, 0, r, w, 56)
    shape.rotation.x = -Math.PI * 0.5
  }
  function pad() {
    const g = group(scene),
      a = group(g)
    rod(a, 0x294253, 0, -9, 0, 111, 23, 16)
    rod(a, 0xff8c3c, 0, 4, 0, 108, 5, 16)
    rod(a, 0x364954, 0, 7, 0, 101, 3, 16)
    ring(a, 0xff8536, 9, 73, 6)
    ring(a, 0xfff1cf, 10, 39, 5)
    rod(a, 0xff6d32, 0, 10, 0, 14, 3, 12)
    for (let i = 0; i < 8; i++) {
      const x = Math.cos((i * Math.PI) / 4) * 93,
        z = Math.sin((i * Math.PI) / 4) * 93
      box(a, 0xf6eee2, x, 16, z, 8, 20, 8)
      box(a, mat(0xff4725, true), x, 27, z, 11, 6, 11)
    }
    bake(a)
    const line = new T.Mesh(
      new T.CylinderGeometry(12, 5, 175, 8),
      new T.MeshBasicMaterial({ color: 0xffbd70, transparent: true, opacity: 0.24, depthWrite: false }),
    )
    line.position.y = 93
    g.add(line)
    return g
  }
  function falling() {
    const g = group(scene)
    rod(g, 0x263548, 0, 0, 0, 0.83, 4.2, 9, 0.78).rotation.x = 1.571
    ball(g, 0x383d4b, 0, 0, -2.1, 0.83, 0.83, 1.01, 8)
    rod(g, 0xffc54f, 0, 0, -1.67, 0.89, 0.65, 9).rotation.x = 1.571
    box(g, 0xd16d31, 0, 0, 1.86, 3, 0.22, 1.6)
    box(g, 0xd16d31, 0, 0, 1.86, 0.22, 3, 1.6)
    return bake(g)
  }
  function explosion() {
    const g = group(scene)
    const sphere = new T.IcosahedronGeometry(1, 0)
    const cloud = new T.InstancedMesh(
      sphere,
      new T.MeshLambertMaterial({ transparent: true, opacity: 0.84, depthWrite: false }),
      72,
    )
    cloud.frustumCulled = false
    g.add(cloud)
    const halo = loop(
      g,
      new T.MeshBasicMaterial({ color: 0xffd485, transparent: true, opacity: 0.87, depthWrite: false }),
      0,
      0,
      0,
      1,
      0.03,
      45,
    )
    halo.rotation.x = Math.PI * 0.5
    return g
  }
  function expand(o, p) {
    const a = 1 - clamp(p.life / 1.42, 0, 1),
      k = p.scale || 1
    const [cloud, halo] = o.children
    cloud.material.emissive.set(p.water ? 0x325168 : a < 0.22 ? 0xb12e04 : 0x1e0f07)
    cloud.material.opacity = 0.86 * (1 - a ** 1.65)
    halo.scale.setScalar(k * (13 + 145 * Math.sqrt(a)))
    halo.material.opacity = Math.max(0, 1 - a * 1.53)
    halo.material.color.set(p.water ? 0x9de7ff : 0xffdf96)
    for (let i = 0; i < cloud.count; i++) {
      const spread = (i % 3 === 0 ? 119 : 17 + ((i * 67) % 43)) * Math.sqrt(a)
      const size =
        (i % 3 === 0 ? 4 : p.water ? 5 + ((i * 29) % 11) : 10 + ((i * 13) % 10)) *
        (1 - Math.pow(a, 2.35)) *
        (0.27 + Math.sin(a * 2.35) * 1.1)
      const up = (4 + (i % 9)) * (p.water ? 20 : 11)
      temp.position.set(
        Math.cos(i * 6.977) * spread,
        up * a - (i % 3 === 0 || p.water ? 145 : 12) * a * a,
        Math.sin(i * 6.977) * spread,
      )
      temp.scale.set(size, size * (p.water ? 2.46 : 1), size)
      temp.rotation.set(a, i * 0.42, 0)
      temp.updateMatrix()
      cloud.setMatrixAt(i, temp.matrix)
      glow.set(
        p.water
          ? i % 2
            ? 0xd0f4ff
            : 0x7dcbe7
          : a < 0.32
            ? i % 2
              ? 0xff8a32
              : 0xffe974
            : i % 3
              ? 0x404b54
              : 0xf76516,
      )
      cloud.setColorAt(i, glow)
    }
    cloud.instanceMatrix.needsUpdate = true
    cloud.instanceColor.needsUpdate = true
    o.scale.setScalar(k)
  }
  function sync(pool) {
    pool(pads, e.targets, pad, (o, p) => {
      o.rotation.y = s.time * 0.055
    })
    pool(bursts, s.explosions, explosion, expand)
    bombs.length = 0
    let count = 0
    for (const b of s.shots) {
      if (b.bomb) {
        bombs.push(b)
        continue
      }
      if (count >= 160) continue
      const pos = local(scape.origin, b)
      const speed = b.missile ? 54 : b.flare ? 7 : 19
      const w = b.missile ? 2.45 : b.flare ? 1.15 : clamp(distance(b, s) * 0.0018, 0.19, 1.9)
      const c = b.flare ? 0xfff2c6 : b.enemy ? 0xff4228 : b.missile ? 0x48faff : 0xffcf52
      temp.position.set(pos.x, b.alt, pos.z)
      temp.rotation.set(b.pitch || 0, -b.heading, 0, 'YXZ')
      temp.scale.set(w, w, speed)
      temp.updateMatrix()
      rounds.setMatrixAt(count, temp.matrix)
      rounds.setColorAt(count++, glow.set(c))
    }
    rounds.count = count
    if (count) {
      rounds.instanceMatrix.needsUpdate = true
      rounds.instanceColor.needsUpdate = true
    }
    pool(shells, bombs, falling, (o, b) => {
      o.rotation.set(b.pitch, -b.heading, 0.48 * s.time, 'YXZ')
      o.scale.setScalar(clamp(distance(s, b) * 0.005, 1, 4))
    })
    if (lastDrop !== e.dropId) {
      lastDrop = e.dropId
      fx(265, 0.38, 0.51, true, 61)
    }
    if (lastTone !== e.tone) {
      lastTone = e.tone
      fx(1420, 0.58, 0.38, true, 245)
    }
    if (lastBlast !== e.blastId) {
      lastBlast = e.blastId
      fx(330, 0.87, 0.68, true, 43)
    }
  }
  const write = (el, next) => {
    if (el.textContent !== next) el.textContent = next
  }
  function refresh() {
    const use = (id, txt, waiting = false) => {
      const b = $(id)
      write(b.firstElementChild, txt)
      b.classList.toggle('waiting', waiting)
    }
    const required = s.task === 5 || s.task === 3
    use('encounter', s.task === 6 ? '重排' : required ? '切目标' : e.intercept ? '撤离' : '拦截')
    $('encounter').setAttribute(
      'aria-pressed',
      required ? e.priority === s.lockID && s.lockID >= 0 : e.intercept,
    )
    $('sight').setAttribute('aria-pressed', e.sight)
    $('missile').classList.toggle('ready', s.lock > 0.98)
    const seconds = (x) => Math.ceil(x) + 's'
    use('flares', e.flareWait > 0 ? seconds(e.flareWait) : '干扰', e.flareWait > 0)
    use('fire', e.cooling ? '冷却' : '机枪', e.cooling)
    $('fire').style.setProperty('--heat', e.temperature.toFixed(2))
    use(
      'missile',
      e.missiles ? '追踪 ' + e.missiles : seconds(e.missileRefill),
      e.missileWait > 0 || !e.missiles,
    )
    use('bomb', e.bombs ? '投弹 ' + e.bombs : seconds(e.bombRefill), e.bombWait > 0 || !e.bombs)
    const auto = $('auto')
    auto.setAttribute('aria-pressed', s.task === 6 ? !!e.follow : s.auto || e.assist)
    write(
      auto,
      s.task === 6
        ? e.follow
          ? '返回机位'
          : '跟弹'
        : s.auto || e.assist
          ? '手动'
          : e.intercept
            ? '跟踪'
            : '领航',
    )
  }

  const screen = (p, dy = 0) => projection({ ...local(scape.origin, p), y: p.alt + dy })
  function render(w, h, small, mobile, labelY) {
    const cx = w / 2,
      cy = h / 2
    let q
    if (e.follow) return
    if (e.sight && e.aim) {
      const { aim } = e
      q = screen(aim, 10)
      let focus = null,
        dist = Infinity
      for (const target of e.targets) {
        const d = distance(aim, target)
        if (d < dist) {
          dist = d
          focus = target
        }
      }
      const ready = !!focus && dist <= focus.radius
      const ink = ready ? '#70ffd8' : '#ffffff'
      for (const target of [...e.targets].reverse()) {
        const pt = screen(target, 15)
        if (!pt || (pt.y < labelY + 43 && Math.abs(pt.x - cx) < 171 && target !== focus)) continue
        const r = target === focus ? 18 : 9
        const d = distance(s, target)
        const color = ready && target === focus ? '#5fffd6' : '#ffad44'
        path(
          [pt.x - r, pt.y, pt.x, pt.y - r, pt.x + r, pt.y, pt.x, pt.y + r, pt.x - r, pt.y],
          '#452d1780',
          4,
        )
        path([pt.x - r, pt.y, pt.x, pt.y - r, pt.x + r, pt.y, pt.x, pt.y + r, pt.x - r, pt.y], color, 2)
        if (target === focus) {
          const dir = pt.x > cx + 10 ? -1 : 1,
            x = clamp(pt.x + dir * 85, 57, w - 57)
          panel(x - 51, pt.y - 12, 102, 24)
          showText('靶标 ' + (target.id + 1) + ' · ' + Math.round(d) + 'm', x, pt.y, 11, color)
          if (q) {
            c.setLineDash([5, 4])
            path([pt.x, pt.y, q.x, q.y], color, 1.6)
            c.setLineDash([])
          }
        }
      }
      if (q) {
        circle(q.x, q.y, 23, '#06233f98', true, 4.5)
        circle(q.x, q.y, 23, ink, true, 2.1)
        circle(q.x, q.y, 4, ink)
        path([q.x - 33, q.y, q.x - 16, q.y], ink, 2)
        path([q.x + 33, q.y, q.x + 16, q.y], ink, 2)
        if (q.y + 47 < h) {
          const msg = ready
            ? '现在投弹'
            : focus
              ? '偏差 ' + Math.round(dist) + ' m'
              : '落点 ' + aim.eta.toFixed(1) + ' 秒'
          panel(q.x - 48, q.y + 27, 96, 23, ready ? '#075e4d' : '#051830c7')
          showText(msg, q.x, q.y + 38, 12, ink)
        }
      }
      if (focus && (!q || !screen(focus, 15))) {
        const diff = wrap(bearing(s, focus) - s.heading)
        const msg = ready
          ? '落点重合，请投弹'
          : Math.abs(diff) > 1.57
            ? '已飞过 · E 重排'
            : diff > 0.24
              ? '向右转追靶'
              : diff < -0.24
                ? '向左转追靶'
                : '靶标在机身下方'
        const y = small ? 111 : h < 480 ? 99 : 132
        panel(cx - 79, y - 13, 158, 26)
        showText(msg, cx, y, 12, ink)
      }
    }
    if (e.intercept) {
      const guided = s.shots.some((p) => p.enemy && p.missile && !p.decoy)
      if (guided || e.evade > 0) {
        const y = small ? 110 : h < 480 ? 105 : 134
        panel(cx - 86, y - 12, 172, 24, guided ? '#a2231eed' : '#124b45db')
        showText(guided ? '追踪弹来袭  ·  X 干扰' : '干扰有效 ' + e.evade.toFixed(1) + ' s', cx, y, 12)
      }
      if (mobile) {
        const y = small ? 93 : 62
        panel(cx - 55, y, 110, 5, '#27394c')
        panel(
          cx - 55,
          y,
          110 * clamp(s.hp / s.maxHp, 0, 1),
          5,
          s.hp < s.maxHp * 0.35 ? '#ff835c' : '#73ffbe',
        )
      }
    }
    if (s.view < 2 && (!e.aim || e.intercept)) {
      const near = move(s, s.heading, 1400 * Math.cos(s.pitch))
      const cross = screen({ ...near, alt: s.alt + 1400 * Math.sin(s.pitch) })
      if (cross) {
        const { x, y } = cross
        circle(x, y, 7, '#17324977', true, 3)
        circle(x, y, 6, e.feedback > 0 ? '#76ffcb' : '#ffffffed', true, 1.8)
        path([x - 24, y, x - 7, y, x, y + 4, x + 7, y, x + 24, y], '#ffffffde', 1.8)
        if (e.feedback > 0) {
          for (const u of [-1, 1])
            for (const v of [-1, 1]) path([x + u * 8, y + v * 8, x + u * 15, y + v * 15], '#6effbd', 2)
        }
      }
    }
  }
  return { sync, refresh, render }
}
