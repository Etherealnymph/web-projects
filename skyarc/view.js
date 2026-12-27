window.SkyView = (s, cam, screen) => {
  const T = THREE,
    { vec, clamp, group, add, mat, rod, box, ball, loop, mesh, bake, fx, $, mix, dispose } = Kit
  const { deg, rad, wrap, mod, local, world, bearing, distance, nearest, runway } = Air
  const scene = new T.Scene(),
    scape = Scape(scene, s),
    plane = Aircraft(s.plane),
    groundAt = scape.groundAt
  scene.add(plane.root)
  plane.root.traverse((n) => (n.castShadow = false))
  let shadowTile = null
  const gates = s.course.map((ring, i) => {
    const g = group(scene),
      m = new T.MeshBasicMaterial({ color: 0x70f7ff })
    loop(g, m, 0, 0, 0, ring.radius, 6, 60)
    loop(g, m, 0, 0, 0, ring.radius * 0.91, 1.6, 56)
    for (let j = 0; j < 12; j++) {
      const d = (j * Math.PI) / 6
      box(g, m, Math.cos(d) * ring.radius, Math.sin(d) * ring.radius, 0, 20, 3.5, 6).rotation.z = d
    }
    return { g, m }
  })
  const approach =
    s.task === 4
      ? Array.from({ length: 5 }, (_, i) => {
          const distance = 4020 - 680 * i,
            point = Air.move(s.target, Math.PI, distance)
          const m = new T.MeshBasicMaterial({
            color: 0x6affbe,
            transparent: true,
            opacity: 0.86,
            depthWrite: false,
          })
          const ring = loop(scene, m, 0, 0, 0, 38, 1.55, 52)
          return { point, ring, distance }
        })
      : []
  const drones = []
  const shadow = ball(
    scene,
    new T.MeshBasicMaterial({ color: 0x040e1a, transparent: true, opacity: 0.46 }),
    0,
    0,
    0,
    4,
    0.1,
    5.6,
  )
  const gust = new Float32Array(1200 * 3)
  for (let i = 0; i < gust.length; i++) gust[i] = (Math.random() - 0.5) * 120
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(gust, 3))
  const particles = add(
    scene,
    new T.Points(
      g,
      new T.PointsMaterial({
        color: 0xffffff,
        size: s.weather === 4 ? 0.27 : 0.123,
        transparent: true,
        opacity: 0.78,
      }),
    ),
  )
  particles.visible = s.weather === 4 || s.weather === 2
  const canvas = $('gauges'),
    c = canvas.getContext('2d'),
    tmp = vec(),
    v = vec(),
    blue = '#a7f8ff',
    orange = '#ffbf79'
  let w = 0,
    h = 0,
    frame = 0,
    orbit = 0,
    elev = 0,
    orbitTime = 0,
    rev = s.rev,
    job = s.job,
    jobFired = -1
  const weapons = AirWeapons(s, scene, scape, { projection, showText, path, circle, panel, c })
  let oldCamera = -1,
    bombTilt = 0
  function showText(txt, x, y, size = 14, ink = '#fff', align = 'center', weight = '600') {
    c.fillStyle = ink
    c.textAlign = align
    c.textBaseline = 'middle'
    c.font =
      weight +
      ' ' +
      Math.max(10, Math.round(size * clamp(prefs.state.size / 16, 0.86, w < 720 ? 1.04 : 1.22))) +
      'px "Segoe UI","Microsoft YaHei"'
    c.fillText(txt, x, y)
  }
  function path(coords, color, line = 1) {
    c.beginPath()
    for (let i = 0; i < coords.length; i += 2)
      i ? c.lineTo(coords[i], coords[i + 1]) : c.moveTo(coords[i], coords[i + 1])
    c.strokeStyle = color
    c.lineWidth = line
    c.stroke()
  }
  function panel(x, y, W, H, color = '#051830bb', r = 9) {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, y, W, H, r)
    c.fill()
  }
  function circle(x, y, r, color, stroke = false, line = 1) {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    if (stroke) {
      c.strokeStyle = color
      c.lineWidth = line
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  function projection(p) {
    tmp.set(p.x, p.y, p.z).project(cam)
    if (tmp.z <= 0 || tmp.z >= 1 || Math.abs(tmp.x) > 1 || Math.abs(tmp.y) > 1) return null
    return { x: (w * (tmp.x + 1)) / 2, y: (h * (1 - tmp.y)) / 2 }
  }
  function dial(x, y, r, value, max, title, unit) {
    c.save()
    c.translate(x, y)
    circle(0, 0, r, '#324863')
    circle(0, 0, r - 3, '#081827')
    for (let i = 0; i < 31; i++) {
      const a = (-229 + i * 9.27) * rad,
        j = i % 5 === 0
      path(
        [
          (r - 7) * Math.cos(a),
          (r - 7) * Math.sin(a),
          (r - (j ? 15 : 10)) * Math.cos(a),
          (r - (j ? 15 : 10)) * Math.sin(a),
        ],
        i > 25 ? orange : '#cdeaf4',
        j ? 2 : 1,
      )
    }
    const a = (-229 + clamp(value / max, 0, 1) * 278.1) * rad
    path([0, 0, (r - 9) * Math.cos(a), (r - 9) * Math.sin(a)], orange, 3)
    circle(0, 0, 3, 'white')
    showText(title, 0, -r * 0.32, 11, blue)
    panel(-r * 0.59, 0.06 * r, r * 1.18, r * 0.44, '#05111e', 4)
    showText(Math.round(value), 0, r * 0.28, r * 0.3)
    showText(unit, 0, r * 0.66, 10, '#b7ccdd')
    c.restore()
  }
  function cockpit(mobile) {
    const cy = mobile ? h - 73 : h - clamp(h * 0.128, 76, 123),
      ch = h - cy
    const r = Math.min(ch * 0.84, w * 0.138),
      offset = r * 2.83
    // Canopy rails with a separate instrument panel and a moving attitude indicator.
    c.save()
    for (const d of [-1, 1]) {
      const a = d > 0 ? w : 0
      path([a + d * 13, cy, a - d * w * 0.046, h * 0.29, a - d * w * 0.15, -17], '#111d29', 24)
      path([a + d * 9, cy, a - d * w * 0.048, h * 0.29, a - d * w * 0.15, -17], '#4f6473', 3)
    }
    const paint = c.createLinearGradient(0, cy - ch, 0, h)
    paint.addColorStop(0, '#3b5366')
    paint.addColorStop(0.2, '#1c2c3b')
    paint.addColorStop(1, '#061220')
    panel(-20, cy - ch + 4, w + 40, ch * 2, paint, 28)
    const x = w / 2
    panel(x - r * 1.72, cy - r, r * 3.44, r * 2, '#040c14')
    panel(x - r * 1.55, cy - r * 0.89, r * 3.1, r * 1.78, '#234260')
    c.save()
    c.beginPath()
    c.rect(x - r * 1.54, cy - r * 0.83, r * 3.08, r * 1.59)
    c.clip()
    c.translate(x, cy)
    c.rotate(-s.roll)
    c.translate(0, clamp(s.pitch * 1.5, -1, 1) * r)
    c.fillStyle = '#317ac0'
    c.fillRect(-r * 4, -4 * r, r * 8, r * 4)
    c.fillStyle = '#9b6540'
    c.fillRect(-r * 4, 0, r * 8, r * 4)
    path([-r * 3, 0, r * 3, 0], '#fff', 1.5)
    for (let i = -4; i <= 4; i++)
      if (i) {
        path([-r * 0.4, r * i * 0.22, r * 0.4, r * i * 0.22], '#ffffffb5')
        if (i % 2 === 0) showText(String(-5 * i), r * 0.63, r * i * 0.22, 10)
      }
    c.restore()
    path(
      [x - r * 0.82, cy, x - r * 0.23, cy, x, cy + 6, x + r * 0.23, cy, x + r * 0.82, cy],
      '#f3d55f',
      3,
    )
    showText(String(Math.round(mod(s.heading * deg))).padStart(3, '0') + '°', x, cy + r * 0.6, 13)
    if (!mobile || w > 670) {
      dial(x - offset, cy, r, s.speed * 3.6, s.maxSpeed * 4.5, '空速', 'km/h')
      dial(x + offset, cy, r, s.alt, 18000, '海拔', 'm')
      for (const side of [-1, 1])
        for (let i = 0; i < 5; i++)
          circle(x + (4.33 + 0.35 * i) * r * side, cy, r * 0.078, i < 3 ? '#8bf7ce' : '#67829b')
    }
    c.restore()
  }
  function radar(pos) {
    const ox = 16,
      oy = h - 144
    c.save()
    c.beginPath()
    c.roundRect(ox, oy, 164, 128, 9)
    c.clip()
    panel(ox, oy, 164, 128, '#0b2239d9')
    const k = 0.0045,
      px = ox + 82,
      py = oy + 64
    for (const a of scape.cities) {
      const x = px + (a.x - pos.x) * k,
        y = py + (a.z - pos.z) * k
      for (let i = -5; i < 6; i++) {
        path([x - 26, y + i * 5, x + 26, y + i * 5], '#42687d')
        path([x + i * 5, y - 26, x + i * 5, y + 26], '#42687d')
      }
    }
    for (const a of scape.runways) {
      const x = px + (a.x - pos.x) * k,
        y = py + (a.z - pos.z) * k
      path([x, y - 8, x, y + 8], '#96fdda', 3)
      showText(a.hub.code, x, y + 15, 11, '#96fdda')
    }
    // Only project recent samples while they are within the local radar.
    c.beginPath()
    c.strokeStyle = '#75e4d3'
    c.lineWidth = 1.75
    c.moveTo(px, py)
    for (let i = s.trail.length - 1; i >= 0; i--) {
      const p = local(s, s.trail[i]),
        dx = p.x * k,
        dz = p.z * k
      c.lineTo(px + dx, py + dz)
      if (Math.abs(dx) > 100 || Math.abs(dz) > 80) break
    }
    c.stroke()
    if (s.task === 1)
      for (let i = s.job; i < s.course.length; i++) {
        const a = local(s, s.course[i])
        circle(px + a.x * k, py + a.z * k, 2.3, i === s.job ? orange : '#6fffea', true)
      }
    const heading = bearing(s, s.guidance)
    c.setLineDash([4, 5])
    path([px, py, px + Math.sin(heading) * 128, py - Math.cos(heading) * 128], orange, 1.5)
    c.setLineDash([])
    for (const m of s.exercise.targets) {
      const a = local(s, m)
      circle(px + a.x * k, py + a.z * k, 3, orange, true, 1.8)
    }
    for (const e of s.enemies) {
      const a = local(scape.origin, e)
      circle(px + (a.x - pos.x) * k, py + (a.z - pos.z) * k, 3, '#ff7065')
    }
    showText('北', ox + 14, oy + 14, 11)
    circle(px, py, 46, '#99e9ff66', true)
    c.translate(px, py)
    c.rotate(s.heading)
    c.fillStyle = 'white'
    c.fill(new Path2D('M0 -10L7 7L0 4L-7 7Z'))
    c.restore()
  }
  function hud(pos) {
    if (canvas.clientWidth !== w || canvas.clientHeight !== h) {
      w = canvas.clientWidth
      h = canvas.clientHeight
      const sc = Math.min(2, devicePixelRatio)
      canvas.width = w * sc
      canvas.height = h * sc
      c.setTransform(sc, 0, 0, sc, 0, 0)
    }
    c.clearRect(0, 0, w, h)
    const mobile = prefs.state.input === 'touch' || w <= 960 || matchMedia('(pointer:coarse)').matches,
      small = w < 530,
      center = w / 2,
      mid = h / 2
    const focus = s.exercise.targets[0] || s.enemies.find((p) => p.id === s.lockID)
    const a = focus || s.guidance,
      d = distance(s, a),
      rel = wrap(bearing(s, a) - s.heading)
    const agl = Math.max(0, s.alt - groundAt(s)),
      tower = nearest(s)
    const heading = String(Math.round(mod(s.heading * deg))).padStart(3, '0')
    const label =
      s.task === 1
        ? '光环 ' + Math.min(6, s.job + 1) + '/6'
        : s.task === 3
          ? '救援 ' + s.job + '/5'
          : s.task === 5
            ? '敌机拦截 ' + s.job + '/6'
            : s.task === 6
              ? '靶场投弹 ' + s.job + '/4'
              : focus
                ? '拦截演练 · 击落 ' + s.exercise.kills
                : a.code + ' · ' + a.name
    const y = mobile ? (w > 730 ? 37 : 79) : 36
    if (!small) {
      const size = mobile ? 68 : 133
      panel(center - size, y - 21, size * 2, 43)
      for (let i = -6; i <= 6; i++) {
        let tick = Math.round((s.heading * deg) / 5) * 5 + i * 5,
          x = center + wrap(tick * rad - s.heading) * deg * 4
        if (Math.abs(x - center) > size - 8) continue
        path([x, y - 16, x, y - 11], '#dceeff')
        if (tick % 15 === 0 && Math.abs(x - center) > 29) showText(mod(tick) + '', x, y + 4, 11)
      }
      showText(heading + '°', center, y + 4, 16, blue)
    }
    const labelY = small ? 65 : y + 44
    panel(center - (small ? 112 : 130), labelY - 14, small ? 224 : 260, 28)
    showText(
      label + '    ' + (d > 1000 ? (d / 1000).toFixed(d > 50000 ? 0 : 1) + ' km' : Math.round(d) + ' m'),
      center,
      labelY,
      small ? 11 : 13,
    )
    const tx = center + Math.sin(rel) * Math.min(166, w * 0.32),
      ty = labelY + 25
    c.save()
    c.translate(tx, ty)
    c.rotate(rel)
    c.fillStyle = orange
    c.fill(new Path2D('M0 -9 L7 6 L0 3 L-7 6Z'))
    c.restore()
    if (s.task === 4 && !s.grounded) {
      const { x, z } = local(s.target, s)
      const dy = s.alt - s.target.alt - Air.glideHeight(z)
      const text =
        (Math.abs(x) < 2 ? '中线' : (x < 0 ? '偏左 ' : '偏右 ') + Math.round(Math.abs(x)) + ' m') +
        '   ·   ' +
        (Math.abs(dy) < 2
          ? '下滑道居中'
          : (dy < 0 ? '偏低 ' : '偏高 ') + Math.round(Math.abs(dy)) + ' m')
      const by = h < 470 ? labelY + 44 : labelY + 52
      panel(center - 96, by - 12, 192, 24)
      showText(text, center, by, 12, Math.abs(x) < 30 && Math.abs(dy) < 16 ? '#85ffd2' : orange)
    }
    let taken = []
    const sy = mid - (h < 430 ? 8 : 35)
    for (const a of scape.labels) {
      if (s.exercise.intercept || s.task === 6) break
      if (s.task === 4 && a.hub && a.hub.code === s.target.code) continue
      const spot = projection(a)
      if (!spot || spot.y < labelY + 44 || spot.y > h * 0.78) continue
      const dir = spot.x < center ? -1 : 1
      if (taken.some((p) => Math.abs(p.x - spot.x) < 145 && Math.abs(p.y - spot.y) < 68)) continue
      taken.push(spot)
      const count = distance(s, world(scape.origin, a.x, a.z))
      let x = clamp(spot.x + dir * 86, 64, w - 64),
        y = spot.y - 48
      if (
        y < labelY + 37 ||
        (Math.abs(y - sy) < 57 && (x < (small ? 158 : 199) || x > w - (small ? 158 : 199)))
      )
        y = Math.min(y, sy - 63)
      if (
        y < labelY + 37 ||
        (Math.abs(y - ty) < 20 && Math.abs(x - tx) < 85) ||
        (small && x > w - 123 && y < 212)
      )
        continue
      circle(spot.x, spot.y, 3, blue)
      path([spot.x, spot.y, spot.x, y, x, y], blue)
      panel(x - 64, y - 12, 128, 24, '#0a2238ae')
      showText(a.name, x, y, 11, a.hub ? '#aaffdf' : 'white')
    }
    for (const e of s.enemies) {
      const ep = local(scape.origin, e)
      const q = projection({ ...ep, y: e.alt }),
        locked = e.id === s.lockID
      if (!q) {
        const rel = wrap(bearing(s, e) - s.heading)
        showText(rel > 0 ? '▶' : '◀', rel > 0 ? w - 33 : 33, mid + 66, 22, '#ff886e')
        continue
      }
      const radius = clamp(13000 / distance(e, s), 17, 52)
      c.strokeStyle = locked && s.lock >= 0.99 ? '#f43b19' : '#ffc260'
      c.lineWidth = 2
      c.strokeRect(q.x - radius, q.y - radius, radius * 2, radius * 2)
      const tag = clamp(q.x, 54, w - 54)
      panel(tag - 50, q.y - radius - 22, 100, 19)
      showText(
        (e.boss ? '领队 ' : s.task === 3 ? '无人机 ' : locked && s.lock >= 0.98 ? '已锁定 ' : '敌机 ') +
          Math.round(distance(s, e)) +
          ' m',
        tag,
        q.y - radius - 12,
        11,
      )
      if (locked) {
        panel(q.x - radius, q.y + radius + 5, radius * 2, 4, '#323948')
        panel(q.x - radius, q.y + radius + 5, radius * 2 * s.lock, 4, '#ff6c45')
      }
      if (e.max && e.hp < e.max)
        panel(q.x - radius, q.y - radius - 3, (radius * 2 * e.hp) / e.max, 3, '#b9ff94')
    }
    if (s.view === 1 && !s.exercise.follow) cockpit(mobile)
    if (!mobile) radar(pos)
    for (let i of [-1, 1]) {
      const bx = i > 0 ? w - (small ? 47 : 73) : small ? 47 : 73
      const ww = small ? 78 : 109
      panel(bx - ww / 2, sy - 36, ww, 78)
      showText(i > 0 ? '离地  m' : '空速  km/h', bx, sy - 19, 11, '#d0e6f3')
      showText(Math.round(i > 0 ? agl : s.speed * 3.6), bx, sy + 2, small ? 19 : 24)
      showText(
        i > 0
          ? (s.vs >= 0 ? '+' : '') + s.vs.toFixed(1) + ' m/s'
          : '油门 ' + Math.round(s.throttle * 100) + '%',
        bx,
        sy + 26,
        11,
        blue,
      )
    }
    if (!mobile) {
      panel(16, 69, 195, 46)
      showText(Air.tasks[s.task].name + ' · ' + s.phase, 29, 83, 14, '#fff', 'left')
      showText(
        '航程 ' + (s.distance / 1000).toFixed(1) + ' km   ' + (screen.fps || '…') + ' FPS',
        29,
        101,
        12,
        blue,
        'left',
      )
      panel(w - 216, 69, 200, 46)
      showText(
        s.model.name + ' · ' + (s.gear ? '起落架放下' : '起落架收起'),
        w - 30,
        83,
        13,
        '#fff',
        'right',
      )
      panel(w - 198, 99, 164, 5, '#364e5c')
      panel(w - 198, 99, 164 * clamp(s.hp / s.maxHp, 0, 1), 5, '#85f4cc')
    }
    weapons.render(w, h, small, mobile, labelY)
    let hint = s.noteTime > 0 ? s.note : ''
    if (s.phase === '失速') hint = '失速 · 推油门并压低机头'
    else if (!s.grounded && agl < 130 && s.vs < -3 && !s.gear) hint = '低空警告 · 放下起落架'
    if (s.heat > 0 && !prefs.calm) {
      c.fillStyle = 'rgba(245,34,17,' + s.heat * 0.42 + ')'
      c.fillRect(0, 0, w, h)
    }
    if (hint) {
      const y = small
        ? Math.min(h - 207, mid + Math.max(82, h * 0.21))
        : h * (s.view === 1 ? 0.62 : 0.78)
      c.font = '14px "Microsoft YaHei"'
      const len = Math.min(w - 26, c.measureText(hint).width + 48)
      panel(center - len / 2, y - 16, len, 32)
      c.save()
      c.translate(center, y)
      c.scale(Math.min(1, (len - 12) / Math.max(1, c.measureText(hint).width)), 1)
      showText(hint, 0, 0, small ? 11 : 13, '#ffe5b1')
      c.restore()
    }
  }
  function draw(dt, keys = {}) {
    const pos = scape.update(cam)
    const q = plane.root
    q.position.set(pos.x, s.alt + plane.lift, pos.z)
    q.rotation.set(s.pitch, -s.heading, s.roll, 'YXZ')
    plane.gear.position.y = (1 - s.gearPosition) * 1.76
    plane.gear.visible = s.gearPosition > 0.2
    plane.blades.rotation.z += dt * Math.max(8, s.speed)
    plane.update(dt, keys, s, prefs.calm)
    q.visible = s.view !== 1
    shadow.position.set(pos.x, groundAt(s) + 0.7, pos.z)
    shadow.rotation.y = -s.heading
    shadow.material.opacity = 0.34 * clamp(1 - (s.alt - groundAt(s)) / 130, 0, 1)
    const d = q.scale.x,
      dist = 32 * d
    if (oldCamera !== s.view) {
      orbit = 0
      elev = 0
      oldCamera = s.view
    }
    if (orbitTime > 0) orbitTime -= dt
    else if (!prefs.calm) {
      orbit *= Math.exp(-dt * 3)
      elev *= Math.exp(-dt * 3)
    }
    const e = s.exercise
    const aimSlope = e.sight && e.aim ? Math.atan2(s.alt - e.aim.alt, Math.max(10, e.aim.range)) : 0
    bombTilt = mix(
      bombTilt,
      aimSlope > 0 ? clamp(aimSlope + 0.135, 0.19, 1.05) : 0,
      prefs.calm ? 1 : Math.min(1, dt * 5.2),
    )
    cam.position.copy(q.position)
    const dropped = e.follow && s.shots.find((p) => p.bomb && p.serial === e.dropId)
    const hit = e.follow && e.lastImpact && s.time - e.lastImpact.at < 1.1 ? e.lastImpact : null
    if (e.follow && !dropped && !hit) e.follow = false
    if (e.follow) {
      const target = dropped || hit
      const floor = groundAt(target)
      const point = local(scape.origin, target)
      const k = clamp(target.alt - floor, 0, 245)
      const angle = (dropped?.heading ?? s.heading) + 0.55
      const dest = vec(point.x, target.alt + 2 + (hit ? 34 : 0), point.z)
      cam.position
        .copy(dest)
        .add(
          vec(-Math.sin(angle) * (382 - 1.32 * k), 160 - 0.535 * k, Math.cos(angle) * (382 - 1.32 * k)),
        )
      cam.lookAt(dest)
    } else if (s.view === 1) {
      cam.rotation.copy(q.rotation)
      cam.rotateY(-orbit)
      cam.rotateX(-elev)
      cam.position.y += 1.13 * d
      cam.translateZ(-4.3 * d)
    } else {
      const az = s.heading + orbit + (s.view === 2 ? 1.09 : 0),
        tilt = clamp(
          (s.view === 3 ? 1.26 : 0.274 + (s.view === 0 ? bombTilt : 0)) - s.pitch * 0.63 + elev,
          -1.23,
          1.48,
        )
      const radius = dist * (s.view === 3 ? 1.82 : 1)
      cam.position.add(
        vec(
          -Math.sin(az) * Math.cos(tilt) * radius,
          Math.sin(tilt) * radius,
          Math.cos(az) * Math.cos(tilt) * radius,
        ),
      )
      cam.position.y = Math.max(cam.position.y, groundAt(s) + 2.3)
      cam.lookAt(tmp.copy(q.position).add(vec(0, s.view === 3 ? 0 : 4.8 * d, 0)))
      if (s.view === 0) cam.rotateZ(s.roll * 0.29)
    }
    cam.fov = clamp(56 + Math.max(0, 1.19 - cam.aspect) * 31 + (s.speed / s.maxSpeed) * 5, 55, 90)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    if (particles.visible) {
      particles.position.copy(cam.position)
      for (let i = 1; i < gust.length; i += 3) {
        gust[i] -= dt * (s.weather === 2 ? 67 : 14)
        if (gust[i] < -60) gust[i] += 120
      }
      g.attributes.position.needsUpdate = true
    }
    for (const { point, distance, ring } of approach) {
      const p = local(scape.origin, point),
        ahead = pos.z - p.z
      ring.position.set(p.x, s.target.alt + Air.glideHeight(distance), p.z)
      ring.visible = !s.grounded && ahead > 15
      ring.material.opacity = 0.85 * clamp((ahead - 15) / 105, 0, 1)
    }
    gates.forEach(({ g, m }, i) => {
      const a = s.course[i],
        target = local(scape.origin, a)
      g.visible = i >= s.job
      g.position.set(target.x, a.alt, target.z)
      m.color.set(i === s.job ? 0xffb842 : 0x64dfff)
    })
    function pool(array, objects, create, put) {
      while (array.length < objects.length) array.push(create())
      array.forEach((o, i) => {
        const item = objects[i]
        o.visible = !!item
        if (!item) return
        const p = local(scape.origin, item)
        o.position.set(p.x, item.alt, p.z)
        put(o, item)
      })
    }
    pool(
      drones,
      s.enemies,
      () => {
        let a = Aircraft(2, true)
        scene.add(a.root)
        a.gear.visible = false
        return a.root
      },
      (o, e) => {
        o.rotation.set(e.pitch || 0, -e.angle, e.bank || 0, 'YXZ')
        o.scale.setScalar(e.boss ? 4.1 : 2.45)
      },
    )
    weapons.sync(pool)
    if (s.rev !== rev) {
      fx(760, 0.18, 0.4, true)
      rev = s.rev
    }
    if (s.job !== job) {
      fx(s.task === 3 ? 330 : 760, 0.41, 0.45, s.task === 3, 110)
      job = s.job
    }
    const map = screen.renderer.shadowMap
    map.autoUpdate = false
    map.type = T.PCFSoftShadowMap
    map.enabled = scape.shadow
    if (!map.enabled) shadowTile = null
    else if (shadowTile !== scape.shadowTile) {
      map.needsUpdate = true
      shadowTile = scape.shadowTile
    }
    // Warm programs for objects outside the initial frustum before handing over controls.
    if (frame === 0) screen.renderer.compile(scene, cam)
    screen.renderer.render(scene, cam)
    hud(pos)
    if (frame++ % 6 === 0) {
      $('speed').textContent = s.rate + '×'
      weapons.refresh()
      $('gear').setAttribute('aria-pressed', String(s.gear))
      $('gear').textContent = s.gear ? '收轮' : '放轮'
      $('speed').hidden = s.exercise.intercept || s.task === 6
    }
  }
  return {
    draw,
    groundAt,
    look: (dx, dy) => {
      orbit += dx * 0.006
      elev = clamp(elev + dy * 0.005, -1, 1.35)
      orbitTime = 1.2
    },
    destroy() {
      dispose(scene)
    },
    capture() {
      draw(0)
      const photo = document.createElement('canvas'),
        src = screen.renderer.domElement
      photo.width = src.width
      photo.height = src.height
      photo.getContext('2d').drawImage(src, 0, 0)
      const a = document.createElement('a')
      a.download = 'SkyArc-' + s.home.code + '-' + s.target.code + '.jpg'
      a.href = photo.toDataURL('image/jpeg', 0.95)
      a.click()
    },
  }
}
