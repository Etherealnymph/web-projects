window.BattleView = (b, id, cam, screen) => {
  const T = THREE,
    { vec, group, box, rod, ball, bake, instances, add, clamp, mat, fx, $, mix } = Kit
  const { distance, bearing, ground, coast, loadouts, rides, wrap } = Field
  const player = b.units[id],
    scene = new T.Scene(),
    land = Landscape(scene, b),
    obj = new T.Object3D(),
    tmp = vec()
  const vfx = FieldEffects(scene, screen, b.opts.night)
  // Smooth only drawing coordinates between 15 Hz server states. Collisions, aiming
  // and capture checks continue using the room's authoritative simulation.
  const poses = b.units.map((u) => ({
    x: u.x,
    y: u.y,
    z: u.z,
    yaw: u.yaw,
    pitch: u.pitch,
    roll: u.roll,
  }))
  function pose(u, dt, online) {
    if (!online) return u
    const v = poses[u.id],
      a = !u.hp || distance(u, v) > 22 ? 1 : 1 - Math.exp(-dt * 30)
    for (const k of ['x', 'y', 'z', 'pitch', 'roll']) v[k] = mix(v[k], u[k], a)
    v.yaw += Field.wrap(u.yaw - v.yaw) * a
    return v
  }
  const types = [0, 1].map((team) =>
    [
      Models.infantry(team),
      Models.tank(team),
      Models.plane(team),
      Models.disc(team),
      Models.infantry(team, 1),
      Models.infantry(team, -1),
      Models.truck(team),
    ].map((model) => instances(scene, model, 105)),
  )
  let offsetView = false
  $('camera').setAttribute('aria-pressed', 'false')
  const spinner = group()
  for (let j = 0; j < 3; j++) {
    const blade = group(spinner)
    blade.rotation.z = (j * Math.PI * 2) / 3
    box(blade, 0x27313b, 0, 1.06, 0, 0.19, 1.89, 0.078)
    box(blade, 0xf2c971, 0, 1.94, 0, 0.19, 0.2, 0.086)
  }
  const propellers = instances(scene, bake(spinner), 70)
  const landing = instances(scene, Models.landingCraft(), 60)
  const parachutes = instances(scene, Models.canopy(), 60)
  const foam = group()
  for (const d of [-1, 1]) box(foam, 0xbed8cd, 4.1 * d, 0, 5, 0.44, 0.048, 18).rotation.y = d * 0.18
  const wake = instances(scene, bake(foam), 60)
  const blob = group()
  rod(blob, 0x474739, 0, 0, 0, 0.64, 0.025, 7)
  const shadow = instances(scene, bake(blob), 210)
  const effects = [0xffe386, 0xff7f31, 0x4c4a49, 0xff4335].map((c, i) => {
    const g = group()
    if (i === 0) box(g, mat(c, true), 0, 0, 0, 1, 1, 1)
    else ball(g, mat(c, i !== 2), 0, 0, 0, 1, 1, 1, 6)
    return instances(scene, bake(g), 230)
  })
  const gun = Models.weapon(player.role),
    weaponScene = new T.Scene(),
    eye = new T.PerspectiveCamera(61, 1, 0.01, 5)
  weaponScene.add(gun)
  add(weaponScene, new T.HemisphereLight(0xffffff, 0xb1a18b, 1.87))
  add(weaponScene, new T.DirectionalLight(0xffe0bd, 1.92), 2, 4, 0)
  const flash = ball(weaponScene, mat(0xffe6a2, true), 0, 0, 0, 0.058, 0.057, 0.185, 6)
  // Prepare programs while deployment is still assembling the scene. Smoke
  // and muzzle flashes can be absent for seconds after combat begins.
  const rd = screen.renderer
  const configureShadows = () => {
    rd.shadowMap.enabled = prefs.state.quality !== 'low' && screen.ratio > 0.72
    rd.shadowMap.type = T.PCFShadowMap
  }
  configureShadows()
  rd.compile(scene, cam)
  rd.compile(weaponScene, eye)
  const vignette = $('hurt')
  vignette.style.opacity = '0'
  const canvas = $('overlay'),
    c = canvas.getContext('2d')
  const colors = ['#6ee1ff', '#ff9177', '#f4e1ac'],
    letters = 'ABCDE'
  const atlas = $('atlas'),
    label = (x, z) => ({ x, z }),
    dots = [],
    notices = []
  let hurt = 0,
    hit = 0,
    threat = 0,
    lastDamage = 0,
    message = '',
    until = 0,
    w = 0,
    h = 0,
    clock = 0,
    frame = 0
  const say = (s, sec = 2.5) => {
    message = s
    until = clock + sec
  }
  const radar = document.createElement('canvas')
  radar.width = radar.height = 700
  const brush = radar.getContext('2d')
  for (let i = 0; i < 700; i += 3)
    for (let j = 0; j < 700; j += 3) {
      const x = ((i - 350) * 24) / 7,
        z = ((j - 350) * 24) / 7,
        t = coast(x, z, b.opts.map),
        y = ground(x, z, b.opts.map)
      brush.fillStyle =
        t < 0 && y <= 0
          ? '#194361'
          : t < 58
            ? '#8c825a'
            : b.opts.map === 2
              ? '#637680'
              : y > 17
                ? '#35564c'
                : '#486850'
      brush.fillRect(i, j, 3, 3)
    }
  brush.fillStyle = '#182d32'
  b.buildings.forEach((a) =>
    brush.fillRect(350 + ((a.x - a.w) * 7) / 24, 350 + ((a.z - a.d) * 7) / 24, 5, 4),
  )
  function map(ctx, x, y, size, large = false) {
    const range = large ? 2400 : 390,
      k = size / range,
      cx = large ? 0 : player.x,
      cz = large ? 0 : player.z
    ctx.save()
    ctx.translate(x, y)
    ctx.beginPath()
    if (large) ctx.rect(-size / 2, -size / 2, size, size)
    else ctx.arc(0, 0, size / 2, 0, Math.PI * 2)
    ctx.clip()
    ctx.fillStyle = '#07151e'
    ctx.fill()
    // Only sample the visible square of the map. Clip the edge of the
    // world in source coordinates, preserving the scale at the coastline.
    const texels = radar.width / 2400
    ctx.drawImage(
      radar,
      (cx + 1200 - range / 2) * texels,
      (cz + 1200 - range / 2) * texels,
      range * texels,
      range * texels,
      -size / 2,
      -size / 2,
      size,
      size,
    )
    ctx.strokeStyle = '#ffffff21'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let i = -5; i <= 5; i++) {
      const v = (size * i) / 10
      ctx.moveTo(-size / 2, v)
      ctx.lineTo(size / 2, v)
      ctx.moveTo(v, -size / 2)
      ctx.lineTo(v, size / 2)
    }
    ctx.stroke()
    const disk = (p, r, color) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc((p.x - cx) * k, (p.z - cz) * k, r, 0, Math.PI * 2)
      ctx.fill()
    }
    // One fill for each team; off-radar soldiers never enter the path.
    const limit = (size / 2 + 4) ** 2
    for (let team = 0; team < 2; team++) {
      ctx.beginPath()
      for (const a of b.units) {
        if (a.hp <= 0 || a.team !== team) continue
        const dx = (a.x - cx) * k,
          dz = (a.z - cz) * k
        if (!large && dx * dx + dz * dz > limit) continue
        if (team !== player.team && !player.scan && a.flash <= 0 && distance(a, player) >= 96) continue
        const r = a.ride ? 3.8 : 2
        ctx.moveTo(dx + r, dz)
        ctx.arc(dx, dz, r, 0, Math.PI * 2)
      }
      ctx.fillStyle = colors[team]
      ctx.fill()
    }
    for (const f of b.points) {
      if (!large && distance(f, player) * k > size / 2 + 14) continue
      if (f.i === player.orders) disk(f, large ? 19 : 13, '#ffca61')
      disk(f, large ? 14 : 10, colors[f.owner] || colors[2])
      ctx.font = 'bold ' + (large ? 17 : 12) + 'px Segoe UI'
      ctx.fillStyle = '#10222d'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(letters[f.i], (f.x - cx) * k, (f.z - cz) * k)
    }
    ctx.translate((player.x - cx) * k, (player.z - cz) * k)
    ctx.rotate(player.yaw)
    ctx.beginPath()
    ctx.moveTo(0, -10)
    ctx.lineTo(7, 7)
    ctx.lineTo(0, 4)
    ctx.lineTo(-7, 7)
    ctx.closePath()
    ctx.fillStyle = 'white'
    ctx.fill()
    ctx.restore()
    if (!large) {
      ctx.beginPath()
      ctx.arc(x, y, size / 2, 0, Math.PI * 2)
      ctx.strokeStyle = '#c1e4ff70'
      ctx.lineWidth = 2
      ctx.stroke()
    }
  }
  const events = () => {
    for (const e of b.events.splice(0)) {
      const a = b.units[e.id],
        mine = e.id === id,
        close = distance(e, player) < 135
      if (e.type === 'shot') {
        if (mine || distance(a, player) < 88) {
          fx(mine ? 1900 : 880, 0.16, mine ? 0.6 : 0.075, true, 120)
          if (mine) fx(173, 0.15, 0.37)
        }
        if (!mine || e.ride) dots.push({ ...e, life: 0.14 })
      }
      if (e.type === 'hit') {
        if (mine) {
          hurt = 0.72
          threat = bearing(player, b.units[e.by])
        }
        if (e.by === id) {
          hit = 0.27
          lastDamage = e.amount
          fx(900, 0.07, 0.16)
        }
      }
      if (e.type === 'kill') {
        if (e.by === id) {
          say('击破目标   +100', 1.65)
          fx(1250, 0.12, 0.2)
        }
        if (mine) hurt = 0.6
      }
      if (e.type === 'flag')
        say(letters[e.i] + ' · ' + b.points[e.i].name + (e.team === player.team ? ' 已占领' : ' 已失守'))
      if (e.type === 'call' && mine) say('火箭弹已发射 · 注意落点')
      if (e.type === 'ashore' && mine) say('抵达滩头 · 向旗点推进')
      if (e.type === 'mounted' && mine) say('已接管' + rides[player.ride].name + ' · F 下车')
      if (e.type === 'skill' && mine)
        say(['疾速突进 · 5 秒', '侦测已开启 · 9 秒', '已治疗附近友军', '爆破装药已引爆'][a.role])
      if (e.type === 'boom' || e.type === 'debris' || (e.type === 'kill' && e.ride)) {
        dots.push({ ...e, life: 1.35, r: e.r || 6 })
        if (close) {
          fx(330, 0.88, 0.96, true, 45)
          fx(94, 0.68, 0.5, false, 22)
        }
      }
    }
  }
  function draw(dt, aim, yaw, pitch, online) {
    clock += dt
    frame++
    events()
    const p = player,
      alive = p.hp > 0,
      gear = p.ride ? rides[p.ride] : loadouts[p.role],
      damp = 1 - Math.exp(-dt * 14)
    const zoom = aim && alive,
      hand = p.ride === 0 && alive && (!offsetView || zoom),
      kick = p.flash / 0.078
    const desired = zoom ? (hand && p.role === 1 ? 21 : 47) : 76
    cam.fov = mix(cam.fov, desired, damp)
    cam.updateProjectionMatrix()
    const stride = hand && p.move > 2 && !prefs.calm ? Math.sin(clock * 12) * 0.034 : 0
    const own = pose(p, dt, online)
    cam.position.set(own.x, own.y + rides[p.ride].eye + stride, own.z)
    cam.rotation.set(pitch + kick * 0.01, -yaw, p.roll || 0, 'YXZ')
    let blocked = false
    if (!hand && !zoom) {
      const infantry = !p.ride && !p.landing
      const behind = !alive
        ? 6
        : infantry
          ? 3.45
          : p.ride === 1
            ? 10
            : p.ride === 5 || p.landing
              ? 12
              : 18
      // Keep the player and reticle in the portrait viewport when looking over one shoulder.
      const sideScale = Math.min(1, cam.aspect * 1.05)
      const lateral = offsetView && alive ? (infantry ? 0.97 : behind * 0.48) * sideScale : 0
      cam.translateZ(behind)
      cam.translateX(lateral)
      cam.translateY(!alive ? 5 : infantry ? 1.08 : p.ride === 1 ? 2.6 : p.ride === 5 ? 3.5 : 4)
      cam.position.y = Math.max(cam.position.y, ground(cam.position.x, cam.position.z, b.opts.map) + 2)
      // Pull in near solid cover. Never place the chase camera beyond a wall.
      const ey = own.y + rides[p.ride].eye
      const delta = tmp.set(cam.position.x - own.x, cam.position.y - ey, cam.position.z - own.z)
      const dist = delta.length()
      delta.normalize()
      const obstruction = b.cover.hit(own.x, ey, own.z, delta.x, delta.y, delta.z, dist)
      if (obstruction.wall) {
        const safe = Math.max(0.01, obstruction.d - 0.32)
        blocked = safe < (infantry ? 1 : 5)
        cam.position.set(own.x, ey, own.z).addScaledVector(delta, safe)
      }
      cam.rotateX(!alive ? -0.6 : infantry ? -0.09 : -0.064)
      if (lateral) cam.rotateY((infantry ? 0.04 : 0.142) * sideScale)
    }
    cam.updateMatrixWorld()
    land(cam, clock)
    for (const u of b.units) {
      if (u.hp <= 0) continue
      const visual = u === p ? own : pose(u, dt, online)
      if (u.landing) {
        obj.position.set(visual.x, visual.y - 0.32, visual.z)
        obj.rotation.set(0, -Math.PI / 2, 0)
        obj.scale.setScalar(1)
        landing.push(obj)
        obj.position.y = 0.145
        wake.push(obj)
      }
      if (u.drop) {
        obj.position.set(visual.x, visual.y, visual.z)
        obj.rotation.set(0, -visual.yaw, 0)
        obj.scale.setScalar(1)
        parachutes.push(obj)
      }
      if (u === p && (hand || zoom || blocked)) continue
      const d = distance(p, u)
      if (d > 850) continue
      obj.position.set(visual.x, visual.y, visual.z)
      obj.rotation.set(Field.airborne(u.ride) ? visual.pitch : 0, -visual.yaw, visual.roll, 'YXZ')
      obj.scale.setScalar(1)
      const meshIndex =
        u.ride === 5
          ? 6
          : u.ride || (u.move > 1 && d < 110 ? (Math.sin(clock * 11 + u.id) > 0 ? 4 : 5) : 0)
      types[u.team][meshIndex].push(obj)
      if (u.ride === 2 && !prefs.calm) {
        obj.translateZ(-5.12)
        obj.rotateZ(clock * 26)
        propellers.push(obj)
        obj.position.set(visual.x, visual.y, visual.z)
      }
      if (d < 200 && (prefs.state.quality === 'low' || screen.ratio <= 0.72)) {
        obj.position.y = Math.max(0.04, ground(u.x, u.z, b.opts.map) + 0.047)
        obj.rotation.set(0, -u.yaw, 0)
        obj.scale.set(u.ride ? 4 : 1, 1, u.ride ? 5 : 1)
        shadow.push(obj)
      }
    }
    types.forEach((row) => row.forEach((i) => i.flush()))
    shadow.flush()
    landing.flush()
    wake.flush()
    parachutes.flush()
    propellers.flush()
    for (let i = dots.length - 1; i >= 0; i--) {
      const e = dots[i]
      e.life -= dt
      if (e.life < 0) {
        dots.splice(i, 1)
        continue
      }
      if (e.type === 'shot') {
        const t = clamp(1 - e.life / 0.14, 0, 1)
        obj.position.set(mix(e.x0, e.x, t), mix(e.y0, e.y, t), mix(e.z0, e.z, t))
        obj.lookAt(e.x, e.y, e.z)
        obj.scale.set(0.055, 0.055, Math.min(8, distance(e, { x: e.x0, z: e.z0 }) * 0.24))
        effects[0].push(obj)
      } else {
        const t = 1 - e.life / 1.35
        vfx.explode(e, t)
      }
    }
    for (const m of b.barrage) {
      const t = m.at - b.time
      if (m.from) {
        const a = 1 - t / 1.65
        obj.position.set(
          mix(m.from[0], m.x, a),
          mix(m.from[1], m.y, a) + a * (1 - a) * 30,
          mix(m.from[2], m.z, a),
        )
        obj.scale.setScalar(0.28)
        effects[3].push(obj)
        continue
      }
      if (m.rail != null) {
        if (!m.launch) continue
        const [lx, ly, lz] = m.launch
        const a = clamp(1 - t / m.duration, 0, 1)
        const arch = Math.min(460, 52 + Math.hypot(m.x - lx, m.z - lz) * 0.44)
        const x = mix(lx, m.x, a),
          y = mix(ly, m.y, a) + arch * a * (1 - a),
          z = mix(lz, m.z, a)
        const dx = (m.x - lx) / m.duration,
          dy = (m.y - ly + arch * (1 - 2 * a)) / m.duration,
          dz = (m.z - lz) / m.duration
        vfx.trail(x, y, z, t, -dx, -dy, -dz, a * m.duration)
        obj.position.set(x, y, z)
        obj.lookAt(x + dx, y + dy, z + dz)
        obj.scale.set(0.15, 0.15, 2.65)
        effects[0].push(obj)
        continue
      }
      if (t < 1.52) {
        vfx.trail(m.x + t * 66, m.y + t * 89, m.z + t * 42, t)
        obj.position.set(m.x + t * 66, m.y + t * 89, m.z + t * 42)
        obj.lookAt(m.x, m.y, m.z)
        obj.scale.set(0.33, 0.33, 12)
        effects[0].push(obj)
      }
    }
    effects.forEach((i) => i.flush())
    vfx.flush()
    configureShadows()
    rd.autoClear = true
    rd.render(scene, cam)
    if (hand && !(zoom && p.role === 1)) {
      eye.aspect = cam.aspect
      eye.updateProjectionMatrix()
      gun.position.set(
        zoom ? 0 : Math.min(0.235, cam.aspect * 0.2),
        zoom ? -0.114 : -0.225 + stride * 0.6,
        -0.525 + kick * 0.052,
      )
      gun.rotation.set(p.reload ? -0.58 : 0.016, zoom ? 0 : 0.108, p.reload ? -0.64 : 0)
      flash.visible = kick > 0.33
      flash.position.copy(gun.position).add(vec(zoom ? 0 : -0.073, 0.01, -0.57))
      rd.autoClear = false
      rd.clearDepth()
      rd.render(weaponScene, eye)
    }
    const mobile = canvas.clientWidth <= 960 || matchMedia('(pointer:coarse)').matches
    if (canvas.clientWidth !== w || canvas.clientHeight !== h) {
      w = canvas.clientWidth
      h = canvas.clientHeight
      const sc = Math.min(2, devicePixelRatio)
      canvas.width = w * sc
      canvas.height = h * sc
      c.setTransform(sc, 0, 0, sc, 0, 0)
    }
    c.clearRect(0, 0, w, h)
    function text(s, x, y, size = 14, color = '#fff', align = 'center') {
      c.font =
        'bold ' +
        Math.round(size * clamp(prefs.state.size / 16, 0.86, mobile ? 1.04 : 1.25)) +
        'px "Segoe UI","Microsoft YaHei"'
      c.textAlign = align
      c.textBaseline = 'middle'
      c.shadowColor = '#03111c'
      c.shadowBlur = 4
      c.shadowOffsetY = 1
      c.fillStyle = color
      c.fillText(s, x, y)
      c.shadowBlur = c.shadowOffsetY = 0
    }
    const panel = (x, y, w, h, color = '#061720ad') => {
      c.fillStyle = color
      c.beginPath()
      c.roundRect(x, y, w, h, 6)
      c.fill()
    }
    const center = w / 2,
      mid = h / 2
    hurt = Math.max(0, hurt - dt)
    hit = Math.max(0, hit - dt)
    if (hurt && alive) {
      const angle = threat - yaw - Math.PI / 2,
        rad = Math.min(112, Math.min(w, h) * 0.16)
      c.save()
      c.globalAlpha = clamp(hurt * 2, 0, 1)
      c.lineWidth = 4
      c.strokeStyle = '#ff6b56'
      c.beginPath()
      c.arc(center, mid, rad, angle - 0.29, angle + 0.29)
      c.stroke()
      c.translate(center, mid)
      c.rotate(angle)
      c.fillStyle = '#ff9371'
      c.beginPath()
      c.moveTo(rad + 13, 0)
      c.lineTo(rad + 5, -6)
      c.lineTo(rad + 5, 6)
      c.fill()
      c.restore()
    }
    if (hit > 0 && lastDamage > 0 && alive)
      text('−' + lastDamage, center + 33, mid - 21, 13, '#ffcc83', 'left')
    if (hurt || vignette.style.opacity !== '0')
      vignette.style.opacity = !prefs.calm && hurt ? hurt.toFixed(3) : '0'
    for (const f of b.points) {
      const dis = distance(f, p),
        a = wrap(bearing(p, f) - yaw)
      if ((dis > 520 && p.orders !== f.i) || Math.abs(a) > 1.3) continue
      tmp.set(f.x, f.y + 16, f.z).project(cam)
      if (tmp.z > 1 || tmp.y > 0.69 || tmp.y < -0.86) continue
      const x = (tmp.x + 1) * center,
        y = (1 - tmp.y) * mid
      panel(x - 27, y - 15, 54, 40)
      text(letters[f.i] + (p.orders === f.i ? ' ⚑' : ''), x, y - 3, 16, colors[f.owner] || colors[2])
      text(Math.ceil(dis) + 'm', x, y + 14, 11)
    }
    for (const u of b.units) {
      if (u === p || u.hp <= 0) continue
      const enemy = u.team !== p.team,
        dist = distance(p, u)
      if (dist > 130 && !(enemy && p.scan > 0)) continue
      if (
        (!enemy || p.scan <= 0) &&
        ((enemy && dist > 82) ||
          b.cover.hit(
            p.x,
            p.y + 1.6,
            p.z,
            (u.x - p.x) / dist,
            (u.y - p.y) / dist,
            (u.z - p.z) / dist,
            dist,
          ).wall)
      )
        continue
      const pos = online ? poses[u.id] : u
      tmp.set(pos.x, pos.y + (u.ride ? 4 : 2.38), pos.z).project(cam)
      if (tmp.z > 1 || Math.abs(tmp.x) > 1 || Math.abs(tmp.y) > 1) continue
      const fx = (tmp.x + 1) * center,
        fy = (1 - tmp.y) * mid - 6
      c.beginPath()
      if (enemy) {
        c.moveTo(fx - 5, fy - 3.4)
        c.lineTo(fx + 5, fy - 3.4)
        c.lineTo(fx, fy + 4)
        c.closePath()
      } else c.arc(fx, fy, 2.64, 0, Math.PI * 2)
      c.fillStyle = colors[u.team]
      c.strokeStyle = '#061720b0'
      c.lineWidth = 1.46
      c.stroke()
      c.fill()
    }
    if (zoom && hand && p.role === 1) {
      c.beginPath()
      c.rect(0, 0, w, h)
      c.arc(center, mid, Math.min(w, h) * 0.414, 0, 6.29)
      c.fillStyle = '#050b12df'
      c.fill('evenodd')
    }
    // Mark the projected impact line for chase cameras mounted above vehicles.
    const sight = tmp.set(0, 0, 0)
    if (!hand && alive && !zoom) {
      const dist = p.ride === 2 ? 170 : !p.ride ? 46 : 94
      sight
        .set(
          own.x + dist * Math.sin(yaw) * Math.cos(pitch),
          own.y + rides[p.ride].eye + dist * Math.sin(pitch),
          own.z - dist * Math.cos(yaw) * Math.cos(pitch),
        )
        .project(cam)
    }
    c.save()
    c.translate(center * (1 + sight.x), mid * (1 - sight.y))
    c.strokeStyle = hit ? '#ffae69' : 'white'
    c.lineWidth = 2
    c.shadowColor = '#13202f'
    c.shadowBlur = 3
    if (hit) c.rotate(Math.PI / 4)
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2)
      c.beginPath()
      c.moveTo(5 + kick * 3, 0)
      c.lineTo(13 + kick * 4, 0)
      c.stroke()
    }
    c.restore()
    const scoreShift = w < 384 ? 45 : 0
    const exitAction = Field.airborne(p.ride) ? '跳伞' : p.ride ? '离车' : '接管'
    panel(center - 97, 13 + scoreShift, 194, 55)
    for (let j = 0; j < 2; j++)
      text(Math.ceil(b.scores[j]), center + (j ? 63 : -63), 29 + scoreShift, 18, colors[j])
    text(
      Math.floor(b.time / 60) + ':' + ('0' + Math.floor(b.time % 60)).slice(-2),
      center,
      29 + scoreShift,
      12,
    )
    b.points.forEach((f, i) =>
      text(letters[i], center + (i - 2) * 31, 54 + scoreShift, 14, colors[f.owner] || colors[2]),
    )
    const cap = b.points.find((f) => distance(f, p) < 32)
    if (cap && !Field.airborne(p.ride)) {
      const color = colors[cap.control > 0 ? 0 : 1],
        control = clamp(Math.abs(cap.control), 0, 1)
      panel(center - 79, 74 + scoreShift, 158, 36)
      text(
        letters[cap.i] + '  ' + cap.name + '  ' + Math.round(control * 100) + '%',
        center,
        88 + scoreShift,
        14,
        color,
      )
      c.fillStyle = '#98bdc444'
      c.fillRect(center - 63, 101 + scoreShift, 126, 3)
      c.fillStyle = color
      c.fillRect(center - 63, 101 + scoreShift, 126 * control, 3)
    }
    if (!mobile) {
      map(c, 108, h - 151, 172)
      text('北', 108, h - 243, 12)
      text(
        b.units.filter((a) => a.human).length +
          (online ? ' 人在线' : ' 名玩家') +
          '  ·  ' +
          b.opts.size +
          ' 对 ' +
          b.opts.size,
        19,
        25,
        13,
        'white',
        'left',
      )
      text((screen.fps || '…') + ' FPS', 19, 47, 12, '#d8e6ed', 'left')
      text(
        'E ' +
          loadouts[p.role].skill +
          (p.skill ? ' ' + Math.ceil(p.skill) + 's' : '') +
          '     Q 火箭齐射' +
          (p.support ? ' ' + Math.ceil(p.support) + 's' : '') +
          (p.ride ? '     F ' + exitAction : '     R 换弹'),
        center,
        h - 23,
        13,
      )
    }
    const hx = mobile ? (w < 500 ? 83 : center) : w - 125,
      hy = mobile ? (w < 500 ? h - 148 : h - 46) : h - 80
    panel(hx - (mobile ? 68 : 105), hy - 25, mobile ? 136 : 210, mobile ? 55 : 87)
    text('✚ ' + Math.ceil(p.hp), hx - (mobile ? 34 : 55), hy, mobile ? 15 : 22, '#95ffc8')
    text(p.reload ? '换弹中' : p.ammo + ' / ' + gear.ammo, hx + (mobile ? 29 : 38), hy, mobile ? 15 : 22)
    text(
      (mobile ? '' : gear.gun + ' · ') + p.kills + ' 击破  ' + p.points + ' 分',
      hx,
      hy + (mobile ? 18 : 31),
      mobile ? 11 : 13,
    )
    if (!mobile && alive) {
      const tank = b.units.find(
        (a) =>
          a.team === p.team &&
          !a.human &&
          Field.groundVehicle(a.ride) &&
          a.hp > 0 &&
          distance(p, a) < 18,
      )
      text(
        !online && b.opts.level === 0
          ? '训练 · 免疫电脑伤害'
          : !online && b.difficulty.heal && p.sinceHit >= 3 && p.hp < rides[p.ride].hp
            ? p.ride
              ? '正在维修'
              : '正在回血'
            : p.shield > 0
              ? '保护中 ' + Math.ceil(p.shield) + ' 秒'
              : p.ride
                ? p.ride === 5
                  ? 'M 选目标 · Q 车载齐射'
                  : Field.airborne(p.ride)
                    ? rides[p.ride].name +
                      ' · 高度 ' +
                      Math.round(p.y - Math.max(0, ground(p.x, p.z, b.opts.map))) +
                      ' m'
                    : '装甲部署'
                : tank
                  ? 'F  接管友军' + rides[tank.ride].name
                  : 'G  手雷 × ' + p.grenades,
        center,
        h - 55,
        14,
        '#ffe4b1',
      )
    }
    if (p.landing || p.drop)
      text(
        p.landing
          ? '登陆艇 · 距岸 ' + Math.ceil(p.landing) + ' m'
          : '开伞下降 · ' + Math.ceil(p.y - ground(p.x, p.z, b.opts.map)) + ' m',
        center,
        mid * 0.75,
        14,
        '#bcffdc',
      )
    if (until > clock && alive) text(message, center, mid * 0.57, mobile ? 13 : 18, '#ffdb94')
    if (!alive) {
      panel(center - 106, mid - 35, 212, 70)
      text('阵亡  ·  ' + Math.ceil(p.respawn) + ' 秒后重返战场', center, mid, 15)
    }
    if ($('tactics').open) map(atlas.getContext('2d'), 270, 270, 540, true)
    if (frame % 8 === 1) {
      const label = (id, str) => {
        const node = $(id)
        if (node.textContent !== str) node.textContent = str
      }
      label('special', p.skill ? Math.ceil(p.skill) + 's' : loadouts[p.role].skill)
      label('getOff', exitAction)
      $('getOff').disabled = !!(p.drop || p.landing)
      label('salvo', p.support ? Math.ceil(p.support) + 's' : '齐射')
      label('grenade', '雷 ' + p.grenades)
      $('grenade').hidden = $('jump').hidden = !!p.ride
    }
  }
  return {
    draw,
    say,
    camera() {
      offsetView = !offsetView
      $('camera').setAttribute('aria-pressed', String(offsetView))
      say(
        offsetView
          ? player.ride || player.landing
            ? '侧后视角'
            : '越肩视角'
          : player.ride
            ? '跟随视角'
            : '第一人称',
        1.5,
      )
    },
    map: () => map(atlas.getContext('2d'), 270, 270, 540, true),
    destroy() {
      Kit.dispose(scene)
      Kit.dispose(weaponScene)
    },
  }
}
