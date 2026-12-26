;(function (scope) {
  'use strict'
  const rad = Math.PI / 180,
    deg = 1 / rad,
    R = 6371008.8,
    clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    mix = (a, b, t) => a + (b - a) * t
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)),
    mod = (a) => ((a % 360) + 360) % 360
  const fleet = [
    {
      name: '海燕 21',
      type: '双发公务机',
      max: 246,
      rotate: 56,
      roll: 1.58,
      pitch: 0.56,
      acc: 8,
      span: 17,
      paint: 0xe44232,
      hp: 115,
    },
    {
      name: '林隼 7',
      type: '轻型螺旋桨机',
      max: 119,
      rotate: 34,
      roll: 1.28,
      pitch: 0.76,
      acc: 6,
      span: 12,
      paint: 0xffb62a,
      hp: 96,
    },
    {
      name: '银梭 39',
      type: '三角翼拦截机',
      max: 482,
      rotate: 78,
      roll: 2.76,
      pitch: 0.98,
      acc: 16,
      span: 13,
      paint: 0x31bdda,
      hp: 140,
    },
    {
      name: '鲸落 880',
      type: '远程宽体客机',
      max: 286,
      rotate: 74,
      roll: 0.9,
      pitch: 0.39,
      acc: 6.8,
      span: 50,
      paint: 0x3358cf,
      hp: 160,
    },
  ]
  const tasks = [
    { name: '自由探索', brief: '开阔天空中练习飞行。降落并停稳后结算里程。' },
    { name: '穿环挑战', brief: '沿航向穿过 6 座光环。越接近中心，积分越高。' },
    { name: '洲际速递', brief: '把观测样本安全送到目的机场。自动驾驶可协助着陆。' },
    { name: '空域救援', brief: '赶走 5 架失控无人机，保护救援航线。对准目标锁定后发射。' },
    { name: '进近训练', brief: '从目的地跑道南端开始。对齐引导环，轻柔接地。P 可观看自动着陆示范。' },
  ]
  const weather = ['晴空', '晚霞', '雨幕', '星夜', '雪境']
  const hubs = scope.airportData.map(([code, name, lat, lon, alt], idx) => ({
    idx,
    code,
    name,
    lat,
    lon,
    elevation: alt,
    alt: Math.max(0, alt),
  }))
  function bearing(a, b) {
    const f1 = a.lat * rad,
      f2 = b.lat * rad,
      dl = (b.lon - a.lon) * rad
    return Math.atan2(
      Math.sin(dl) * Math.cos(f2),
      Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl),
    )
  }
  function distance(a, b) {
    const u = Math.sin(((b.lat - a.lat) * rad) / 2),
      v = Math.sin(((b.lon - a.lon) * rad) / 2)
    return (
      R *
      2 *
      Math.asin(Math.sqrt(clamp(u * u + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * v * v, 0, 1)))
    )
  }
  function move(a, angle, metres) {
    const d = metres / R,
      s = Math.sin(d),
      c = Math.cos(d),
      lat = a.lat * rad
    const f = Math.asin(clamp(Math.sin(lat) * c + Math.cos(lat) * s * Math.cos(angle), -1, 1))
    const l =
      a.lon * rad + Math.atan2(Math.sin(angle) * s * Math.cos(lat), c - Math.sin(lat) * Math.sin(f))
    return { lat: f * deg, lon: mod(l * deg + 180) - 180 }
  }
  const local = (origin, a) => ({
    x: wrap((a.lon - origin.lon) * rad) * R * Math.cos(origin.lat * rad),
    z: (origin.lat - a.lat) * rad * R,
  })
  const world = (origin, x, z) => ({
    lat: origin.lat - (z / R) * deg,
    lon: mod(origin.lon + ((x / R) * deg) / Math.max(0.002, Math.cos(origin.lat * rad)) + 180) - 180,
  })
  function nearest(position) {
    let min = Infinity,
      target = hubs[0]
    for (const h of hubs) {
      const d = distance(h, position)
      if (d < min) {
        min = d
        target = h
      }
    }
    return target
  }
  function city(h) {
    const centers = {
      PVG: [31.236, 121.502],
      SHA: [31.236, 121.502],
      JFK: [40.746, -73.989],
      LGA: [40.748, -73.99],
      EWR: [40.733, -74.002],
      CTU: [30.66, 104.066],
      TFU: [30.66, 104.066],
      HKG: [22.29, 114.16],
      SZX: [22.535, 114.05],
      PEK: [39.914, 116.44],
      PKX: [39.914, 116.44],
      HND: [35.681, 139.768],
      DXB: [25.196, 55.273],
      SYD: [-33.866, 151.21],
      SFO: [37.789, -122.399],
      LHR: [51.505, -0.09],
      CDG: [48.857, 2.306],
      ICN: [37.545, 126.97],
      SIN: [1.289, 103.85],
      CAN: [23.121, 113.323],
      LAX: [34.052, -118.244],
      ZQN: [-45.022, 168.65],
      SEA: [47.606, -122.33],
      TPE: [25.038, 121.56],
    }
    const c = centers[h.code]
    return c ? { lat: c[0], lon: c[1] } : move(h, 0.74, 8400)
  }
  function navigation(s) {
    const target = s.target
    return {
      to: target,
      heading: bearing(s, target),
      remaining: distance(s, target),
      eta: distance(s, target) / Math.max(1, s.speed),
    }
  }
  function route(a, b, num = 128) {
    const d = distance(a, b),
      hd = bearing(a, b)
    return Array.from({ length: num + 1 }, (_, i) => move(a, hd, (d * i) / num))
  }
  function glideHeight(distance) {
    return Math.max(0, (distance - 950) * 0.055)
  }
  function runway(s, hub = nearest(s)) {
    const { x, z } = local(hub, s)
    return Math.abs(x) < 46 && Math.abs(z) < 1650 ? hub : null
  }
  // Sparse, bounded recorder. Preserve the initial climb, turns, altitude changes
  // and the most recent 40 samples when simplifying a long time-compressed flight.
  const sample = (s) => ({
    lat: +s.lat.toFixed(6),
    lon: +s.lon.toFixed(6),
    alt: Math.round(s.alt),
    time: +s.time.toFixed(2),
    speed: +s.speed.toFixed(1),
    heading: +s.heading.toFixed(4),
    distance: Math.round(s.distance),
  })
  function record(s, force = false) {
    const list = s.trail,
      prev = list.at(-1)
    if (prev) {
      if (!force && s.time - prev.time < 2.5 && s.distance - prev.distance < 600) return
      if (s.time - prev.time < 0.01) {
        if (force) list[list.length - 1] = sample(s)
        return
      }
    }
    list.push(sample(s))
    if (list.length <= 360) return
    // Estimate the visual error of dropping each point using its neighbors.
    // Keep endpoints and never remove two adjacent samples in the same pass.
    let candidates = []
    for (let i = 1; i < list.length - 40; i++) {
      const a = list[i - 1],
        b = list[i],
        c = list[i + 1]
      const fraction = (b.time - a.time) / (c.time - a.time)
      const dx = wrap((b.lon - a.lon) * rad) - wrap((c.lon - a.lon) * rad) * fraction
      const dy = (b.lat - mix(a.lat, c.lat, fraction)) * rad
      const error =
        R * Math.hypot(dx * Math.cos(b.lat * rad), dy) +
        Math.abs(b.alt - mix(a.alt, c.alt, fraction)) * 4 +
        Math.abs(b.speed - mix(a.speed, c.speed, fraction)) * 3 +
        (c.time - a.time) * 0.5
      candidates.push({ i, error })
    }
    const discard = new Set()
    for (const { i } of candidates.sort((a, b) => a.error - b.error)) {
      if (!discard.has(i - 1) && !discard.has(i + 1)) discard.add(i)
      if (discard.size >= 96) break
    }
    s.trail = list.filter((_, i) => !discard.has(i))
  }
  // Find the shortest longitude interval even for routes crossing the date line.
  function frameRoute(points, aspect = 620 / 1120) {
    if (!points.length) return { centre: { lat: 0, lon: 0 }, zoom: 1 }
    const sorted = points.map((p) => mod(p.lon)).sort((a, b) => a - b)
    let gap = 0,
      left = 0
    for (let i = 0; i < sorted.length; i++) {
      const right = sorted[i + 1] ?? sorted[0] + 360
      if (right - sorted[i] > gap) {
        left = right
        gap = right - sorted[i]
      }
    }
    const span = 360 - gap,
      lo = Math.min(...points.map((p) => p.lat)),
      hi = Math.max(...points.map((p) => p.lat))
    const scale = (360 * 0.76) / Math.max(0.24, span, (hi - lo) / aspect)
    return {
      centre: { lat: (lo + hi) * 0.5, lon: mod(left + span * 0.5 + 180) - 180 },
      zoom: clamp(scale, 1, 1600),
    }
  }
  function replayAt(trail, time) {
    const j = trail.findIndex((p) => p.time >= time)
    if (j <= 0) return j === 0 ? trail[0] : trail.at(-1)
    const a = trail[j - 1],
      b = trail[j],
      k = (time - a.time) / Math.max(0.001, b.time - a.time)
    return {
      lat: mix(a.lat, b.lat, k),
      lon: mod(a.lon + wrap((b.lon - a.lon) * rad) * deg * k + 180) - 180,
      alt: mix(a.alt, b.alt, k),
      speed: mix(a.speed, b.speed, k),
      distance: mix(a.distance, b.distance, k),
      heading: wrap(a.heading + wrap(b.heading - a.heading) * k),
      time,
    }
  }
  // Each phase uses the same position and heading as manual flight. Speeds are m/s.
  class Flight {
    constructor(o) {
      const home = hubs[o.from] || hubs[0],
        dest = hubs[o.to] || hubs[1],
        model = fleet[o.plane]
      const approach = o.task === 4,
        cruise = o.start === 1 || approach
      Object.assign(this, {
        home,
        target: dest,
        model,
        weather: o.weather,
        plane: o.plane,
        task: o.task,
        view: 0,
        time: 0,
        elapsed: 0,
        heading: 0,
        roll: 0,
        pitch: 0,
        vs: 0,
        throttle: cruise ? 0.65 : 1,
        gear: !cruise,
        grounded: !cruise,
        gearPosition: cruise ? 0 : 1,
        speed: cruise ? model.max * 0.62 : 0,
        assist: true,
        auto: false,
        rate: 1,
        distance: 0,
        wasAirborne: cruise,
        phase: cruise ? '巡航' : '滑跑',
        job: 0,
        pending: 0,
        hp: model.hp,
        done: false,
        winner: false,
        note: '',
        noteTime: 0,
        banked: 0,
        upgrades: o.upgrades || [0, 0, 0],
        shots: [],
        enemies: [],
        explosions: [],
        cooldown: 0,
        heat: 0,
        lock: 0,
        lockID: -1,
        nextID: 0,
        rev: 0,
        levelTime: 0,
      })
      this.hp = this.maxHp
      // In air, start south of the skyline so it fills the forward view.
      const start = cruise
        ? move(move(city(home), -Math.PI * 0.5, 790), Math.PI, 4450)
        : move(home, Math.PI, 1230)
      this.lat = start.lat
      this.lon = start.lon
      this.alt = home.alt + (cruise ? 920 : 0)
      this.course = []
      this.demo = false
      this.touchdown = null
      if (approach) {
        const startPoint = move(move(dest, Math.PI, 4750), Math.PI * 0.5, 23)
        Object.assign(this, startPoint, {
          alt: dest.alt + 211,
          gear: true,
          gearPosition: 1,
          speed: model.rotate * 1.17,
          pitch: -0.055,
          vs: -model.rotate * 0.064,
          throttle: (model.rotate * 1.17) / (this.maxSpeed * 0.81),
          phase: '进近训练',
        })
      }
      if (o.task === 1) {
        const spacing = this.model.max * 5
        for (let i = 0; i < 6; i++) {
          const d = (cruise ? 1600 : 3200) + i * spacing
          const pt = move(start, 0.072 * Math.sin(i * 1.1), d)
          this.course.push({
            ...pt,
            alt: home.alt + (cruise ? 920 + Math.sin(i * 1.7) * 90 : 310 + i * 118),
            radius: 170 - i * 10,
          })
        }
      }
      this.trail = []
      record(this)
      this.say(
        cruise
          ? tasks[this.task].brief
          : '油门已推满 · 达到 ' + Math.round(this.model.rotate * 3.6) + ' 千米/时自动抬头',
        5,
      )
    }
    get maxSpeed() {
      return this.model.max * (1 + this.upgrades[0] * 0.055)
    }
    get maxHp() {
      return this.model.hp + this.upgrades[1] * 18
    }
    get stability() {
      return 1 + this.upgrades[2] * 0.2
    }
    say(msg, t = 3.2) {
      this.note = msg
      this.noteTime = t
    }
    get guidance() {
      return this.task === 1 && this.course[this.job] ? this.course[this.job] : this.target
    }
    setDestination(hub) {
      if ([2, 4].includes(this.task) && this.target.code !== hub.code) {
        this.say('本任务需要飞抵指定机场')
        return false
      }
      this.target = hub
      this.autoLeg = 0
      this.say('航向已更新 · ' + hub.name)
      return true
    }
    toggleAP() {
      this.auto = !this.auto
      this.autoLeg = 0
      this.rate = 1
      this.say(this.auto ? '自动驾驶接管 · ' + (this.guidance.name || '光环航线') : '手动飞行')
      if (this.task === 1 && this.auto) {
        this.demo = true
        this.say('领航练习 · 自动穿环不计分')
      }
      if (this.task === 4 && this.auto) {
        this.demo = true
        const fix = local(this.target, this)
        if (fix.z > 900 && fix.z < 6900 && Math.abs(fix.x) < 330) this.autoLeg = 1
        this.say('自动示范 · 本次训练不计分')
      }
    }
    toggleRate() {
      if (
        !this.auto ||
        this.alt - nearest(this).alt < 180 ||
        this.autoLeg > 0 ||
        this.task === 3 ||
        this.task === 1
      ) {
        this.say('远航加速需要自动驾驶、离地 180 米以上且不在进近或救援中')
        return
      }
      this.rate = { 1: 4, 4: 16, 16: 64, 64: 256, 256: 1024, 1024: 1 }[this.rate]
      this.say('航行速度 × ' + this.rate, 1.5)
    }
    level() {
      this.roll = 0
      this.pitch = 0
      this.vs = 0
      this.auto = false
      this.rate = 1
      this.say('机翼改平', 1.5)
    }
    finish(win, reason) {
      this.done = true
      this.winner = win
      this.reason = reason
      this.rate = 1
      this.auto = false
    }
    // Approach from the south via a holding fix on the extended runway centreline.
    guidanceStep(dt, ground) {
      const ring = this.task === 1 && this.course[this.job]
      const fix = ring || move(this.target, Math.PI, 7200),
        d = distance(this, fix)
      const hb = this.target.alt || 0
      const dn = distance(this, this.target)
      if (this.grounded) {
        this.throttle = 1
        return
      }
      if (!ring && d < 450 && this.autoLeg === 0) {
        this.autoLeg = 1
        this.rate = Math.min(4, this.rate)
      }
      let next = fix
      if (this.autoLeg)
        next = move(this.target, Math.PI, clamp(local(this.target, this).z - 900, 0, 6400))
      const turn = wrap(bearing(this, next) - this.heading)
      const factor = clamp(dt * 1.5, 0, 1)
      this.roll = mix(this.roll, clamp(-turn * 0.86, -0.63, 0.63), factor)
      this.heading += clamp(turn, -dt * 0.52, dt * 0.52)
      const dist = this.autoLeg ? Math.max(0, dn - 950) : d
      let altitude = ring
        ? ring.alt
        : this.autoLeg
          ? hb + dist * 0.055
          : hb + 420 + Math.min(10200, d * 0.051)
      altitude = Math.max(altitude, ground + (this.autoLeg ? 0 : 160))
      const targetSpeed = ring
        ? this.maxSpeed * 0.53
        : this.autoLeg
          ? this.model.rotate * 1.09
          : Math.min(this.maxSpeed * 0.87, this.model.rotate * 1.1 + d * 0.0048)
      this.throttle = clamp(targetSpeed / this.maxSpeed, 0, 1)
      this.speed = mix(this.speed, targetSpeed, Math.min(1, dt * 0.6))
      this.gear = !!this.autoLeg
      const vs = clamp((altitude - this.alt) * 0.84, -this.speed * 0.27, this.speed * 0.34)
      this.vs = vs
      this.pitch = mix(this.pitch, Math.asin(clamp(vs / this.speed, -0.7, 0.7)), factor)
      if (this.autoLeg && dn < 2100) this.rate = 1
      if (this.autoLeg && dn < 1180) this.vs = -Math.min(6, Math.max(1.8, (this.alt - hb) * 0.7))
      this.phase = ring ? '领航练习' : this.autoLeg ? '精密进近' : d < 14000 ? '进近转弯' : '自动巡航'
    }
    move(dt, keys, groundAt) {
      const down = keys.pitch || 0,
        bank = keys.roll || 0,
        yaw = keys.yaw || 0,
        acc = keys.power || 0
      const ground = Math.max(-50, groundAt(this))
      const m = this.model
      if (this.grounded) {
        this.vs = 0
        this.pitch = this.roll = 0
        this.throttle = this.wasAirborne
          ? 0
          : this.auto
            ? 1
            : clamp(this.throttle + acc * dt * 0.48, 0, 1)
        this.heading += yaw * dt * 0.28
        if (this.wasAirborne) {
          this.speed = Math.max(0, this.speed - dt * 10)
          if (this.speed <= 0.1) {
            this.speed = 0
            const landed = runway(this)
            if (!landed) {
              this.finish(false, '偏离跑道，未能停稳')
              return
            }
            if (this.task === 2 && landed.code !== this.target.code) {
              this.finish(false, '降落机场与速递目的地不符')
              return
            }
            if ((this.task === 1 && this.job < 6) || (this.task === 3 && this.job < 5)) {
              this.finish(false, '任务尚未完成')
              return
            }
            if (this.task === 4) {
              if (landed.code !== this.target.code) {
                this.finish(false, '未在指定机场着陆')
                return
              }
              this.pending = this.demo ? 0 : this.touchdown.score
            } else this.pending += this.task === 2 ? 1200 : 380
            this.finish(true, '已在' + landed.name + '停稳')
          }
        } else {
          this.speed = Math.max(
            0,
            this.speed + dt * (m.acc * this.throttle - 1.1 - (1 - this.throttle) * 5),
          )
          if (this.speed > 4 && !runway(this)) {
            this.finish(false, '滑出跑道')
            return
          }
          if (this.speed >= m.rotate && (this.assist || down > 0.1 || this.auto)) {
            this.grounded = false
            this.wasAirborne = true
            this.pitch = 0.166
            this.vs = this.speed * 0.17
            this.alt += 0.61
            this.phase = '爬升'
            this.say('已离地 · 按 G 收起起落架，R 改平')
          }
        }
      } else if (this.auto) this.guidanceStep(dt, ground)
      else {
        this.throttle = clamp(this.throttle + acc * dt * 0.4, 0, 1)
        this.roll = wrap(this.roll - bank * m.roll * dt)
        const ctrl = clamp(this.speed / (m.rotate * 0.72), 0.17, 1)
        this.pitch +=
          dt * (down * Math.cos(this.roll) * m.pitch + yaw * Math.sin(this.roll) * 0.38) * ctrl
        this.heading +=
          dt *
          ((yaw * Math.cos(this.roll) * 0.38 - down * Math.sin(this.roll) * m.pitch) * ctrl -
            Math.sin(this.roll) * clamp(20 / Math.max(30, this.speed), 0.05, 0.25))
        if (Math.abs(this.pitch) > Math.PI / 2) {
          this.pitch = Math.sign(this.pitch) * Math.PI - this.pitch
          this.heading += Math.PI
          this.roll = wrap(this.roll + Math.PI)
        }
        const goal = this.maxSpeed * this.throttle * (keys.boost ? 1.23 : 1) * (this.gear ? 0.81 : 1)
        this.speed = clamp(
          this.speed +
            dt *
              (clamp((goal - this.speed) * 0.29, -m.acc * 1.9, m.acc * 1.53) - Math.sin(this.pitch) * 8),
          0.01,
          this.maxSpeed * 1.28,
        )
        const stall = clamp(1 - this.speed / (m.rotate * 0.81), 0, 1)
        const wind =
          this.weather === 2
            ? ((Math.sin(this.time * 2) + Math.sin(this.time * 4.13)) * 2.6) / this.stability
            : 0
        const v = this.speed * Math.sin(this.pitch) - stall * 69 - (1 - Math.cos(this.roll)) * 2.6 + wind
        this.vs = mix(this.vs, v, Math.min(1, dt * 5))
        if (stall > 0.05) this.pitch = Math.max(-1.4, this.pitch - dt * stall * 0.36)
        this.phase = stall > 0.05 ? '失速' : this.vs > 3 ? '爬升' : this.vs < -3 ? '下降' : '平飞'
      }
      this.heading = wrap(this.heading)
      this.gearPosition = clamp(this.gearPosition + (this.gear ? 1 : -1) * dt * 0.72, 0, 1)
      const step = this.speed * Math.cos(this.pitch) * dt
      const at = move(this, this.heading, step)
      this.lat = at.lat
      this.lon = at.lon
      this.distance += step
      this.alt = Math.min(17200, this.alt + dt * this.vs)
      if (this.alt === 17200) {
        this.vs = 0
        this.pitch = Math.min(0, this.pitch)
      }
      const y = groundAt(this)
      if (this.grounded) this.alt = y
      else if (this.alt <= y + 0.05) {
        const airport = runway(this)
        const impact = this.vs
        this.alt = y
        if (!airport) this.finish(false, '接触地形 · 请提高高度或对准跑道')
        else if (this.gearPosition < 0.97) this.finish(false, '起落架没有完全放下')
        else if (
          Math.abs(this.roll) > 0.31 ||
          impact < -10 ||
          this.speed > m.rotate * 1.68 ||
          Math.abs(Math.sin(this.heading)) > 0.2
        )
          this.finish(false, '着陆过重或偏离航向')
        else {
          const pos = local(airport, this)
          const offset = Math.abs(pos.x),
            vertical = Math.abs(impact)
          const near = Math.abs(Math.abs(pos.z) - 950)
          const score = Math.max(80, Math.round(1000 - vertical * 44 - offset * 7 - near * 0.33))
          this.touchdown = { offset, vertical, score }
          this.grounded = true
          this.auto = false
          this.rate = 1
          this.throttle = 0
          this.heading = Math.cos(this.heading) > 0 ? 0 : Math.PI
          this.phase = '着陆滑行'
          this.say('接地 · 自动制动')
        }
      }
    }
    combat(dt, buttons) {
      if (this.grounded || this.task !== 3) return
      if (this.enemies.length < 2 && this.job + this.enemies.length < 5) {
        const start = move(
          this,
          this.heading + (0.5 - Math.random()) * 0.43,
          1500 + Math.random() * 1200,
        )
        const boss = this.nextID === 4
        this.enemies.push({
          ...start,
          id: this.nextID++,
          alt: this.alt + (Math.random() - 0.5) * 121,
          angle: this.heading,
          hp: boss ? 240 : 90,
          interval: 5,
          boss,
        })
      }
      let min = Infinity,
        best = null
      for (const e of this.enemies) {
        const d = distance(this, e),
          a = Math.hypot(
            wrap(bearing(this, e) - this.heading),
            Math.atan2(e.alt - this.alt, d) - this.pitch,
          )
        if (d < 4600 && a < min) {
          min = a
          best = e
        }
        if (d > 4000) e.angle = bearing(e, this)
        else if (d < 510) e.angle += dt * 0.51
        Object.assign(e, move(e, e.angle, Math.max(this.speed * 0.61, 33) * dt))
        e.alt = mix(e.alt, this.alt + Math.sin(this.time * 0.72 + e.id) * 125, 0.081 * dt)
        e.interval -= dt
        if (e.interval < 0 && d < 2100) {
          e.interval = e.boss ? 3 : 6.5
          this.shots.push({
            ...move(e, 0, 0),
            alt: e.alt,
            heading: bearing(e, this),
            speed: 480,
            vs: (this.alt - e.alt) / Math.max(0.2, d / 480),
            life: 6,
            enemy: true,
          })
          this.say('来袭 · 转向或拉升躲避', 1.6)
        }
      }
      this.lockID = best?.id ?? -1
      this.lock = clamp(this.lock + dt * (min < 0.16 ? 1.5 : -4), 0, 1)
      this.cooldown = Math.max(0, this.cooldown - dt)
      if (buttons.fire && this.cooldown <= 0) {
        const locked = this.lock >= 0.99
        this.cooldown = locked ? 0.7 : 0.1
        this.rev++
        this.shots.push({
          ...move(this, 0, 0),
          alt: this.alt,
          heading: this.heading,
          vs: this.speed * Math.sin(this.pitch),
          speed: 840,
          life: 5,
          enemy: false,
          target: locked ? best?.id : null,
          pitch: this.pitch,
        })
      }
      for (const s of this.shots) {
        s.life -= dt
        const t = this.enemies.find((e) => e.id === s.target)
        if (t) {
          s.heading = bearing(s, t)
          s.pitch = Math.atan2(t.alt - s.alt, distance(s, t))
        }
        const pt = move(s, s.heading, s.speed * Math.cos(s.pitch || 0) * dt)
        s.lat = pt.lat
        s.lon = pt.lon
        s.alt += dt * (s.enemy ? s.vs : s.speed * Math.sin(s.pitch))
        if (s.enemy) {
          if (Math.hypot(distance(s, this), this.alt - s.alt) < 35) {
            this.hp -= 21
            this.heat = 0.57
            s.life = 0
          }
        } else
          for (const e of this.enemies) {
            if (Math.hypot(distance(s, e), e.alt - s.alt) < (t ? 85 : 53)) {
              e.hp -= t ? 100 : 28
              s.life = 0
              if (e.hp <= 0 && !e.down) {
                e.down = true
                this.explosions.push({ ...e, life: 1.3 })
                this.job++
                this.pending += 320
                this.say('解除威胁 · ' + this.job + ' / 5')
              }
              break
            }
          }
      }
      this.enemies = this.enemies.filter((e) => !e.down)
      this.shots = this.shots.filter((s) => s.life > 0)
      this.heat = Math.max(0, this.heat - dt)
      this.explosions = this.explosions.filter((e) => (e.life -= dt) > 0)
      if (this.hp <= 0) this.finish(false, '机体受损 · 救援中断')
      if (this.job >= 5) this.finish(true, '空域已安全，救援编队可以通行')
    }
    tick(dt, keys, groundAt) {
      if (this.done) return
      this.elapsed += dt
      if (
        this.auto &&
        Math.abs(keys.pitch || 0) +
          Math.abs(keys.yaw || 0) +
          Math.abs(keys.roll || 0) +
          Math.abs(keys.power || 0) >
          0.02
      ) {
        this.auto = false
        this.rate = 1
        this.say('已切回手动')
      }
      if (this.auto && distance(this, this.guidance) < 14000) this.rate = Math.min(this.rate, 4)
      if (this.task === 1) this.rate = 1
      this.noteTime -= dt
      // Fast-forward in bounded steps. Reduce step near a waypoint to prevent overshoot.
      let remain = Math.min(dt, 0.16) * this.rate
      while (remain > 0.00001 && !this.done) {
        const sub = Math.min(remain, this.rate > 16 ? 0.25 : this.rate > 1 ? 0.09 : 0.025)
        this.time += sub
        this.move(sub, keys, groundAt)
        remain -= sub
        if (this.auto && this.rate > 4 && distance(this, this.guidance) < 14000) {
          this.rate = 4
          break
        }
        if (this.done) break
        this.combat(sub, keys)
        if (this.task === 1 && this.course[this.job]) {
          const ring = this.course[this.job],
            d = Math.hypot(distance(this, ring), this.alt - ring.alt)
          if (d < ring.radius) {
            this.job++
            this.pending += this.auto ? 0 : Math.round(150 + (ring.radius - d) * 0.6)
            this.say('穿环成功 · ' + this.job + ' / 6', 1.6)
            if (this.job === 6) this.finish(true, '完成全部光环')
          }
        }
      }
      if (Number.isFinite(this.lat + this.lon + this.alt)) record(this, this.done)
      if (this.time > 0 && !Number.isFinite(this.lat + this.lon + this.alt))
        this.finish(false, '飞行数据无效，请重试')
    }
  }
  const api = {
    record,
    sample,
    frameRoute,
    replayAt,
    fleet,
    weather,
    tasks,
    hubs,
    Flight,
    rad,
    deg,
    wrap,
    mod,
    clamp,
    move,
    distance,
    bearing,
    route,
    city,
    world,
    local,
    nearest,
    runway,
    navigation,
    glideHeight,
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else scope.Air = api
})(globalThis)
