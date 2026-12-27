/* Deterministic battlefield rules shared by the local player and the room server.
   Forward at heading zero is north (-Z). Positions in metres, time in seconds. */
;(function (scope) {
  'use strict'
  const TAU = Math.PI * 2,
    clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    sq = (x) => x * x
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
  const bearing = (a, b) => Math.atan2(b.x - a.x, a.z - b.z)
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
  const worlds = [
    {
      name: '白崖海岸',
      desc: '潮滩上抢占灯塔，向北切断货运线。',
      points: [
        [-280, 650],
        [-60, 315],
        [-248, 0],
        [135, -320],
        [30, -680],
      ],
      labels: ['登陆场', '果园', '灯塔', '车站', '山口'],
    },
    {
      name: '珊瑚水道',
      desc: '从航母甲板起飞，穿越浅滩争夺岛链。',
      points: [
        [60, 640],
        [225, 305],
        [-15, 0],
        [-230, -310],
        [120, -655],
      ],
      labels: ['南码头', '信标', '电台', '油库', '北码头'],
    },
    {
      name: '雪杉谷地',
      desc: '沿峡谷两岸推进，争夺中央铁路桥。',
      points: [
        [260, 700],
        [-140, 370],
        [0, 0],
        [250, -360],
        [-175, -700],
      ],
      labels: ['仓库', '锯木厂', '铁桥', '哨卡', '雪松岭'],
    },
  ]
  const loadouts = [
    {
      name: '尖兵',
      gun: '短管冲锋枪',
      ammo: 32,
      delay: 0.086,
      damage: 28,
      spread: 0.013,
      range: 158,
      skill: '突进',
    },
    {
      name: '猎手',
      gun: '长管步枪',
      ammo: 6,
      delay: 0.83,
      damage: 112,
      spread: 0.0016,
      range: 540,
      skill: '侦测',
    },
    {
      name: '军医',
      gun: '半自动步枪',
      ammo: 15,
      delay: 0.22,
      damage: 51,
      spread: 0.006,
      range: 230,
      skill: '急救',
    },
    {
      name: '工兵',
      gun: '班用机枪',
      ammo: 64,
      delay: 0.11,
      damage: 31,
      spread: 0.016,
      range: 210,
      skill: '爆破',
    },
  ]
  const rides = [
    { name: '步行', hp: 100, speed: 8, eye: 1.68 },
    {
      name: '中型坦克',
      hp: 440,
      speed: 21,
      eye: 2.68,
      gun: '坦克炮',
      ammo: 6,
      delay: 1.45,
      damage: 175,
      spread: 0.002,
      range: 510,
      radius: 11,
    },
    {
      name: '螺旋桨战机',
      hp: 240,
      speed: 88,
      eye: 1.8,
      gun: '航炮',
      ammo: 64,
      delay: 0.09,
      damage: 48,
      spread: 0.006,
      range: 500,
      radius: 4,
    },
    {
      name: '试验飞碟',
      hp: 310,
      speed: 39,
      eye: 1.5,
      gun: '脉冲炮',
      ammo: 16,
      delay: 0.37,
      damage: 90,
      spread: 0.003,
      range: 400,
      radius: 7,
    },
    { name: '登陆艇抢滩', gun: '乘艇突击' },
    {
      name: '火箭炮车',
      hp: 295,
      speed: 24,
      eye: 3.7,
      gun: '车载机枪',
      ammo: 48,
      delay: 0.096,
      damage: 36,
      spread: 0.012,
      range: 245,
    },
  ]
  const airborne = (ride) => ride === 2 || ride === 3
  const groundVehicle = (ride) => ride === 1 || ride === 5
  // Difficulty changes bot behaviour around the driver. Human vs human damage
  // never uses this reduction, and the room host always chooses standard.
  const levels = [
    {
      name: '训练',
      hint: '免疫电脑伤害，可练瞄准、驾驶和占点',
      hurt: 0,
      range: 0.42,
      delay: 1.25,
      spread: 2.8,
      interval: 2.2,
      heal: 0,
      shield: 8,
      assist: 1.1,
    },
    {
      name: '轻松',
      hint: '敌人反应慢，脱战 3 秒自动回血和维修',
      hurt: 0.14,
      range: 0.72,
      delay: 0.68,
      spread: 1.88,
      interval: 1.48,
      heal: 0.105,
      shield: 8,
      assist: 0.58,
    },
    {
      name: '标准',
      hint: '常规敌军火力，受伤后可用军医治疗',
      hurt: 0.5,
      range: 1,
      delay: 0,
      spread: 1,
      interval: 1,
      heal: 0,
      shield: 4,
      assist: 0,
    },
    {
      name: '挑战',
      hint: '敌人射得更准、更快，伤害更高',
      hurt: 0.9,
      range: 1.12,
      delay: 0,
      spread: 0.79,
      interval: 0.86,
      heal: 0,
      shield: 3,
      assist: 0,
    },
  ]
  const defaultOptions = {
    map: 0,
    night: false,
    rule: 0,
    side: 0,
    level: 1,
    tickets: 350,
    size: 100,
    role: 0,
    ride: 0,
  }
  function sanitize(raw = {}) {
    const opts = {}
    for (const [key, limit] of Object.entries({
      map: 2,
      rule: 2,
      side: 1,
      level: levels.length - 1,
      role: 3,
      ride: 5,
    }))
      opts[key] = clamp(raw?.[key] | 0, 0, limit)
    opts.night = !!raw?.night
    opts.tickets = [150, 350, 750, 1200].includes(raw?.tickets) ? raw.tickets : 350
    opts.size = [12, 25, 50, 100].includes(raw?.size) ? raw.size : 100
    return opts
  }
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
  }
  function coast(x, z, map) {
    if (map === 0) return x + 475 + 82 * Math.sin(z * 0.006) + Math.cos(z * 0.013) * 33
    if (map === 1)
      return Math.min(
        737 - Math.abs(z),
        410 + Math.sin(z * 0.011) * 99 - Math.abs(x - 100 * Math.sin(z * 0.005)),
      )
    return Math.abs(x - 95 * Math.sin(z * 0.006)) - 21
  }
  function ground(x, z, map) {
    const shore = coast(x, z, map)
    if (map === 1 && Math.abs(x) < 31 && Math.abs(Math.abs(z) - 929) < 158) return 7.1
    if (map === 2 && (Math.abs(z) < 19 || Math.abs(Math.abs(z) - 520) < 15) && Math.abs(x) < 150)
      return 2.2
    const land = map === 2 ? 2.2 : 1.4
    if (shore < 0) return Math.max(-2.4, shore * 0.08)
    const max = map === 2 ? 33 : map === 1 ? 6 : 15
    const r = Math.max(0, Math.min(1, (Math.abs(x) - 330) / 550))
    return (
      Math.min(1, shore / 55) *
      (land +
        (Math.sin(z * 0.008) * Math.cos(x * 0.013) + 1) * max * (0.075 + r * 0.76) +
        r * r * max * 1.6)
    )
  }
  function layout(map) {
    const r = random(481 + map),
      cities = worlds[map],
      buildings = []
    const points = cities.points.map(([x, z], i) => ({
      i,
      x,
      z,
      y: ground(x, z, map),
      owner: i === 2 ? -1 : i < 2 ? 0 : 1,
      control: i === 2 ? 0 : i < 2 ? 1 : -1,
      name: cities.labels[i],
    }))
    const add = (x, z, w, d, h, kind) => {
      if (map === 1 && Math.abs(z) > 710) return
      if (Math.abs(x - worlds[map].points[2][0]) < w + 12 && Math.abs(z) < 210) return
      if (
        Math.abs(x) > 1150 ||
        Math.abs(z) > 1150 ||
        ground(x, z, map) < 0.45 ||
        points.some((p) => distance(p, { x, z }) < 18)
      )
        return
      if (buildings.some((b) => Math.abs(b.x - x) < w + b.w + 2 && Math.abs(b.z - z) < d + b.d + 2))
        return
      buildings.push({
        id: buildings.length,
        x,
        z,
        w,
        d,
        h,
        y: ground(x, z, map),
        kind,
        hp: kind === 1 ? 80 : kind === 2 ? 120 : 250,
      })
    }
    for (const p of points) {
      for (let i = 0; i < 34; i++) {
        const a = i * 2.4 + p.i,
          rad = 23 + r() * 121,
          x = p.x + Math.sin(a) * rad,
          z = p.z + Math.cos(a) * rad
        if (i % 4 === 0) add(x, z, 4.5, 1.05, 1.26, 1)
        else if (i % 4 === 1) add(x, z, 1.6, 1.5, 2.3, 2)
        else add(x, z, 4 + r() * 4, 4 + r() * 4, 4 + r() * 6, 0)
      }
    }
    for (let i = 0; i < 210; i++)
      add((r() - 0.5) * 2120, (r() - 0.5) * 2100, 5 + r() * 6, 4 + r() * 6, 4 + r() * 5, 0)
    return { points, buildings }
  }
  // Uniform grid for cover queries. Only occupied cells near a shot or a move are visited.
  class Cover {
    constructor(list) {
      this.cells = new Map()
      for (const b of list)
        for (let ix = Math.floor((b.x - b.w - 3) / 64); ix <= Math.floor((b.x + b.w + 3) / 64); ix++)
          for (let iz = Math.floor((b.z - b.d - 3) / 64); iz <= Math.floor((b.z + b.d + 3) / 64); iz++) {
            const k = ix + iz * 1000
            if (!this.cells.has(k)) this.cells.set(k, [])
            this.cells.get(k).push(b)
          }
    }
    at(x, z) {
      return this.cells.get(Math.floor(x / 64) + Math.floor(z / 64) * 1000)
    }
    block(x, z, r, y) {
      return this.at(x, z)?.find(
        (b) => b.hp > 0 && y < b.y + b.h && Math.abs(b.x - x) < b.w + r && Math.abs(b.z - z) < b.d + r,
      )
    }
    hit(x, y, z, dx, dy, dz, limit) {
      let best = limit,
        wall = null
      const check = (ix, iz) => {
        const cell = this.cells.get(ix + iz * 1000)
        if (!cell) return
        for (const b of cell) {
          if (b.hp <= 0) continue
          const ax = (b.x - x - b.w) / (dx || 1e-8),
            bx = (b.x - x + b.w) / (dx || 1e-8),
            az = (b.z - z - b.d) / (dz || 1e-8),
            bz = (b.z - z + b.d) / (dz || 1e-8)
          const near = Math.max(0, Math.min(ax, bx), Math.min(az, bz)),
            far = Math.min(Math.max(ax, bx), Math.max(az, bz), best)
          if (near >= far) continue
          const height = y + dy * near
          if (
            (height > b.y + b.h && y + dy * far > b.y + b.h) ||
            (height < b.y - 1 && y + dy * far < b.y - 1)
          )
            continue
          best = near
          wall = b
        }
      }
      let ix = Math.floor(x / 64),
        iz = Math.floor(z / 64)
      const sx = dx >= 0 ? 1 : -1,
        sz = dz >= 0 ? 1 : -1
      let tx = ((ix + (sx > 0 ? 1 : 0)) * 64 - x) / (dx || 1e-8),
        tz = ((iz + (sz > 0 ? 1 : 0)) * 64 - z) / (dz || 1e-8)
      for (let n = 0; n < 36; n++) {
        check(ix, iz)
        if (Math.min(tx, tz) > best) break
        if (tx < tz) {
          ix += sx
          tx += 64 / Math.abs(dx)
        } else {
          iz += sz
          tz += 64 / Math.abs(dz)
        }
      }
      return { wall, d: best }
    }
  }
  class Battle {
    constructor(options = {}) {
      this.opts = sanitize({ ...defaultOptions, ...options })
      const { map, size, tickets } = this.opts
      Object.assign(this, layout(map))
      this.cover = new Cover(this.buildings)
      this.r = random(1240813 + map)
      this.units = []
      this.events = []
      this.barrage = []
      this.time = 0
      this.winner = -1
      this.scores = [tickets, tickets]
      this.capturing = []
      this.destroyed = []
      for (let id = 0; id < size * 2; id++) {
        const u = {
          id,
          team: id % 2,
          role: (id >> 1) % 4,
          human: false,
          kills: 0,
          deaths: 0,
          points: 0,
          orders: -1,
          rally: -1,
          support: 0,
        }
        this.units.push(u)
        this.spawn(u, true)
      }
    }
    get difficulty() {
      return levels[this.opts.level]
    }
    setLevel(index) {
      this.opts.level = clamp(index | 0, 0, levels.length - 1)
      for (const u of this.units) {
        if (u.human && u.hp > 0 && this.opts.level === 0) u.hp = rides[u.ride].hp
        if (!u.human) {
          u.think = 0
          u.enemy = -1
          u.aimTime = 0
        }
      }
    }
    human(id, role, ride) {
      const u = this.units[id]
      if (!u) return
      Object.assign(u, { human: true, kills: 0, deaths: 0, points: 0, orders: -1, rally: -1 })
      u.role = clamp(role | 0, 0, 3)
      u.selected = clamp(ride | 0, 0, 5)
      this.spawn(u, true)
      return u
    }
    spawn(u, initial = false) {
      const { team, id } = u,
        s = team ? -1 : 1
      const available = this.points.filter((p) => p.owner === team).sort((a, b) => s * (a.z - b.z))
      const front = available[0] || { x: 0, z: 930 * s }
      const index = id >> 1
      const landing = initial && this.opts.map !== 2 && (u.human ? u.selected === 4 : index % 23 === 7)
      const ride = u.human
        ? u.selected === 4
          ? 0
          : u.selected
        : index % 21 === 9
          ? 1
          : index % 50 === 14
            ? 2
            : 0
      const rally = this.points[u.rally]
      let spot = !initial && u.human && rally?.owner === team ? rally : front,
        forward = 0
      if (initial && !u.human) {
        if (index % 6 === 1) spot = this.points[team ? 4 : 0]
        else if (index % 3 === 0 || index % 7 === 2) {
          spot = this.points[2]
          forward = -30 - this.r() * 80
        }
      }
      if (u.human && initial && !airborne(ride)) {
        spot = this.points[2]
        forward = -80
      }
      let x, z
      for (let n = 0; n < 40; n++) {
        x = spot.x + (this.r() - 0.5) * (u.human ? 28 : 115)
        z = spot.z + s * ((this.r() - 0.5) * 45 - forward)
        if (!this.cover.block(x, z, 3, 0) && ground(x, z, this.opts.map) >= 0) break
      }
      if (u.human && initial && !airborne(ride)) {
        x = spot.x + 1.4 + ((id % 6) - 1) * 1.3
        z = s * (82 + Math.floor(id / 6) * 2.4)
      }
      if (initial && u.human && groundVehicle(ride)) {
        x = spot.x + ((index % 5) - 2) * 4.6
        z = s * (93 + Math.floor(index / 5) * 9.6)
      }
      if (ride === 2) {
        x = u.human ? 0 : 30
        z = s * 990
      }
      const y = ground(x, z, this.opts.map)
      Object.assign(u, {
        x,
        z,
        y: y + (ride === 2 ? (u.human && this.opts.map === 1 ? 1.38 : 90) : ride === 3 ? 23 : 0),
        yaw: bearing({ x, z }, this.points[2]),
        pitch: 0,
        roll: 0,
        vy: 0,
        ride,
        hp: rides[ride].hp,
        ammo: (ride ? rides[ride] : loadouts[u.role]).ammo,
        reload: 0,
        cd: 0,
        respawn: 0,
        grenades: 3,
        throwCd: 0,
        shield: u.human ? this.difficulty.shield : 1,
        sinceHit: 0,
        aimTime: 0,
        skill: 0,
        rush: 0,
        flash: 0,
        move: 0,
        scan: 0,
        think: this.r() * 0.28,
        goal: 2,
        enemy: -1,
        dodge: 0,
        takeoff: ride === 2 && u.human && this.opts.map === 1 ? 3 : 0,
      })
      u.landing = 0
      u.drop = false
      if (ride === 2) {
        u.yaw = team ? Math.PI : 0
        u.pitch = -0.09
      }
      if (landing) {
        // Approach the western shoreline in a landing craft, then continue on foot.
        // Select a separate beach lane per squad so the boats do not overlap.
        u.z = s * (u.human ? 42 + index * 8 : 28 + Math.floor(index / 23) * 27)
        const shore =
          this.opts.map === 0
            ? -475 - 82 * Math.sin(u.z * 0.006) - 33 * Math.cos(u.z * 0.013)
            : 100 * Math.sin(u.z * 0.005) - 410 - 99 * Math.sin(u.z * 0.011)
        u.landing = 124 + (index % 5) * 7
        u.x = shore - u.landing + 3
        u.y = 1.08
        u.yaw = Math.PI * 0.5
        u.shield = 8.4
        u.selected = 0
      }
      if (
        !landing &&
        u.human &&
        initial &&
        ride === 0 &&
        this.units.filter((a) => a.human).length === 1
      ) {
        const guard = this.units.find((a) => a.team === team && !a.human && a.ride === 1)
        if (guard)
          Object.assign(guard, {
            x: x - 5,
            z: z - s * 14,
            y: ground(x - 5, z - s * 14, this.opts.map),
            yaw: team ? Math.PI : 0,
          })
      }
      if (u.human && initial) u.support = 0
    }
    event(type, data) {
      if (this.events.length < 600) this.events.push({ type, ...data })
    }
    damage(u, d, by) {
      if (u.hp <= 0 || u.shield > 0 || u.team === by.team) return
      if (u.human && !by.human) d *= this.difficulty.hurt
      if (d <= 0) return
      u.sinceHit = 0
      u.hp = Math.max(0, u.hp - d)
      if (by.human || u.human) this.event('hit', { id: u.id, by: by.id, amount: Math.round(d) })
      if (u.hp === 0) {
        u.deaths++
        u.respawn = u.human ? 3 : 4 + this.r() * 3
        by.kills++
        by.points += 100
        by.support = Math.max(0, by.support - 2)
        this.scores[u.team] = Math.max(0, this.scores[u.team] - 1)
        this.event('kill', { id: u.id, by: by.id, x: u.x, y: u.y, z: u.z, ride: u.ride })
      }
    }
    break(b, amount) {
      if (!b || b.hp <= 0) return
      b.hp -= amount
      if (b.hp <= 0) {
        this.destroyed.push(b.id)
        this.event('debris', { id: b.id, x: b.x, y: b.y + 1, z: b.z })
      }
    }
    blast(by, x, y, z, r, power) {
      this.event('boom', { x, y, z, r })
      for (const u of this.units)
        if (u.hp > 0 && u.team !== by.team) {
          const d = Math.hypot(u.x - x, u.z - z, u.y - y)
          if (d < r) this.damage(u, power * (1 - (0.8 * d) / r), by)
        }
      for (const b of this.buildings)
        if (b.hp > 0 && distance(b, { x, z }) < r + b.w) this.break(b, power * 1.6)
    }
    fire(u, aim = false) {
      if (u.cd > 0 || u.reload > 0 || u.hp <= 0) return
      const g = u.ride ? rides[u.ride] : loadouts[u.role]
      if (!u.ammo) {
        u.reload = 2
        return
      }
      const targetingPlayer = !u.human && this.units[u.enemy]?.human
      const tuning = this.difficulty
      u.cd = g.delay * (u.human ? 1 : (2.6 + this.r() * 1.6) * (targetingPlayer ? tuning.interval : 1))
      u.flash = 0.078
      u.shield = u.human && tuning.heal ? Math.min(2, u.shield) : 0
      u.ammo--
      const err = u.human
        ? g.spread * (aim ? 0.27 : 1)
        : (0.028 + this.r() * 0.034) * (targetingPlayer ? tuning.spread : 1)
      const h = u.y + rides[u.ride].eye
      const a = u.yaw + (this.r() - 0.5) * err,
        b = u.pitch + (this.r() - 0.5) * err
      let dx = Math.sin(a) * Math.cos(b),
        dz = -Math.cos(a) * Math.cos(b),
        dy = Math.sin(b)
      let { wall, d } = this.cover.hit(u.x, h, u.z, dx, dy, dz, g.range)
      // Clip shots against hills and the water line.
      for (let n = 2; n < d; n += Math.max(1, Math.min(7, n * 0.1))) {
        if (h + n * dy < Math.max(0, ground(u.x + n * dx, u.z + n * dz, this.opts.map))) {
          d = n
          wall = null
          break
        }
      }
      let victim = null
      for (const v of this.units) {
        if (v.team === u.team || v.hp <= 0) continue
        const x = v.x - u.x,
          z = v.z - u.z,
          y = v.y + rides[v.ride].eye * 0.65 - h
        const t = dx * x + dz * z + dy * y
        if (t <= 0 || t > d) continue
        const radius = v.ride
          ? groundVehicle(v.ride)
            ? 2.5
            : 3.5
          : 0.54 + (u.human ? Math.min(0.95, t * 0.006) + tuning.assist * Math.min(1, t / 24) : 0)
        if (
          sq(x - t * dx) + sq(z - t * dz) > sq(radius) ||
          Math.abs(y - t * dy) > (v.ride ? 2 : 1.02 + (u.human ? 0.16 + tuning.assist * 0.5 : 0))
        )
          continue
        victim = v
        d = t
        wall = null
      }
      const x = u.x + dx * d,
        y = h + dy * d,
        z = u.z + dz * d
      if (victim) this.damage(victim, g.damage * (victim.ride === 1 && u.ride === 0 ? 0.27 : 1), u)
      else if (wall) this.break(wall, g.damage * (u.ride ? 1 : 0.12))
      if (g.radius) this.blast(u, x, y, z, g.radius, g.damage * 0.72)
      this.event('shot', { id: u.id, x0: u.x, y0: h, z0: u.z, x, y, z, ride: u.ride })
    }
    action(u, act) {
      if (!u || u.hp <= 0) return
      const g = u.ride ? rides[u.ride] : loadouts[u.role]
      if (act === 'reload' && u.reload <= 0 && u.ammo < g.ammo) u.reload = u.ride ? 2.9 : 1.72
      if (act === 'grenade' && u.grenades > 0 && !u.ride && u.throwCd <= 0) {
        const range = clamp(33 + u.pitch * 33, 10, 62)
        const x = u.x + Math.sin(u.yaw) * range,
          z = u.z - Math.cos(u.yaw) * range
        this.barrage.push({
          id: u.id,
          x,
          z,
          y: Math.max(0, ground(x, z, this.opts.map)),
          at: this.time + 1.65,
          from: [u.x, u.y + 1.4, u.z],
        })
        u.grenades--
        u.throwCd = 1.1
      }
      if (act === 'mount' && !u.ride && !u.landing && !u.drop) {
        const tank = this.units.find(
          (a) =>
            a.team === u.team && !a.human && a.hp > 0 && groundVehicle(a.ride) && distance(a, u) < 18,
        )
        if (tank) {
          const old = { x: u.x, y: u.y, z: u.z, hp: u.hp, ride: 0, ammo: loadouts[tank.role].ammo }
          Object.assign(u, {
            x: tank.x,
            y: tank.y,
            z: tank.z,
            hp: tank.hp,
            ride: tank.ride,
            ammo: tank.ammo,
            reload: 0,
            cd: 0.2,
          })
          Object.assign(tank, old)
          this.event('mounted', { id: u.id })
        }
      }
      if (act === 'jump' && u.ride === 0 && !u.landing && !u.drop && u.vy === 0) u.vy = 6
      if (act === 'exit' && u.ride) {
        if (groundVehicle(u.ride)) {
          const driver = this.units
            .filter((a) => a.team === u.team && !a.human && !a.ride && !a.drop && !a.landing && a.hp > 0)
            .sort((a, b) => distance(u, a) - distance(u, b))[0]
          if (driver)
            Object.assign(driver, {
              x: u.x,
              y: u.y,
              z: u.z,
              ride: u.ride,
              hp: u.hp,
              ammo: u.ammo,
              cd: 0.3,
            })
          u.x += 3.5
        }
        u.drop = airborne(u.ride) && u.y > Math.max(0, ground(u.x, u.z, this.opts.map)) + 3
        u.selected = u.ride = 0
        if (!u.drop) u.y = Math.max(0.05, ground(u.x, u.z, this.opts.map))
        u.hp = 90
        u.ammo = loadouts[u.role].ammo
        u.reload = 0
        u.roll = u.pitch = 0
      }
      if (act === 'skill' && u.skill <= 0) {
        u.skill = 16
        if (u.role === 0) u.rush = 5
        if (u.role === 1) u.scan = 9
        if (u.role === 2) {
          for (let a of this.units)
            if (a.team === u.team && a.hp > 0 && distance(u, a) < 28)
              a.hp = Math.min(rides[a.ride].hp, a.hp + 75)
        }
        if (u.role === 3)
          this.blast(u, u.x + Math.sin(u.yaw) * 18, u.y + 1, u.z - Math.cos(u.yaw) * 18, 12, 215)
        this.event('skill', { id: u.id, role: u.role })
      }
      if (act === 'barrage' && u.support <= 0) {
        const rack = u.ride === 5
        u.support = rack ? 23 : 43
        const p = this.points[u.orders],
          t = u.pitch < -0.012 ? clamp((u.y + 1.8) / -Math.sin(u.pitch), 24, 260) : 95
        const x = p ? p.x : u.x + t * Math.sin(u.yaw),
          z = p ? p.z : u.z - t * Math.cos(u.yaw)
        const flightTime = rack ? 1.6 + Math.min(3, Math.hypot(x - u.x, z - u.z) / 340) : 1.6
        for (let i = 0; i < 16; i++) {
          const tx = x + (this.r() - 0.5) * 66,
            tz = z + (this.r() - 0.5) * 66
          this.barrage.push({
            id: u.id,
            x: tx,
            z: tz,
            y: Math.max(0, ground(tx, tz, this.opts.map)),
            at: this.time + flightTime + i * 0.14,
            ...(rack ? { rail: i, duration: flightTime } : {}),
          })
        }
        this.event('call', { id: u.id, x, z })
      }
    }
    move(u, dt, forward, side, sprint = false) {
      const m = this.opts.map,
        air = airborne(u.ride)
      if (u.landing > 0) {
        const step = Math.min(u.landing, dt * (16 + clamp(forward, -1, 1) * 6))
        u.x += step
        u.landing -= step
        u.move = 0
        u.y = 1.08 + 0.075 * Math.sin(this.time * 4.7 + u.id)
        if (!u.landing) {
          u.y = Math.max(0, ground(u.x, u.z, m))
          this.event('ashore', { id: u.id })
          u.rush = 12
        }
        return
      }
      let speed = rides[u.ride].speed * (u.rush > 0 ? 1.6 : 1)
      if (!u.human && !air) speed *= 0.73
      if (sprint && !u.ride) speed *= 1.52
      const run = Math.max(1, Math.hypot(forward, side))
      forward /= run
      side /= run
      if (u.ride === 2) {
        forward = 0.83 + forward * 0.27
        side *= 0.21
      }
      if (ground(u.x, u.z, m) < 0 && !air) speed *= 0.48
      const dx = (Math.sin(u.yaw) * forward + Math.cos(u.yaw) * side) * speed * dt
      const dz = (-Math.cos(u.yaw) * forward + Math.sin(u.yaw) * side) * speed * dt
      u.move = Math.hypot(dx, dz) / dt
      const r = groundVehicle(u.ride) ? 2.1 : 0.4
      const wall = this.cover.block(u.x + dx, u.z + dz, r, u.y + 0.1)
      if (!wall || air) {
        u.x += dx
        u.z += dz
      } else {
        if (!this.cover.block(u.x + dx, u.z, r, u.y + 0.1)) u.x += dx
        if (!this.cover.block(u.x, u.z + dz, r, u.y + 0.1)) u.z += dz
        if (u.ride === 1) this.break(wall, 180 * dt)
        if (!u.human && u.dodge <= 0) u.dodge = 1.9
      }
      if (Math.max(Math.abs(u.x), Math.abs(u.z)) > 1180) {
        if (u.ride === 2) u.yaw = Math.atan2(-u.x, u.z)
        u.x = clamp(u.x, -1179, 1179)
        u.z = clamp(u.z, -1179, 1179)
      }
      const floor = Math.max(-0.48, ground(u.x, u.z, m))
      if (air) {
        u.y += dt * (u.takeoff > 0 ? 14 : Math.sin(u.pitch) * speed * (u.ride === 2 ? 1 : 0.55))
        u.y = clamp(u.y, floor + (u.ride === 2 ? (u.takeoff > 0 ? 1.38 : 7) : 4), 285)
        if (wall) u.y = Math.max(u.y, wall.y + wall.h + 3)
      } else {
        u.vy = u.drop ? -8 : u.vy - dt * 16
        u.y += u.vy * dt
        if (u.y <= floor) {
          u.y = floor
          u.vy = 0
          u.drop = false
        }
      }
    }
    bot(u, dt) {
      if (u.think <= 0) {
        u.think = 0.19 + this.r() * 0.18
        const old = u.enemy
        const radius = u.ride === 2 ? 340 : u.ride ? 183 : u.role === 1 ? 160 : 93
        const humanRange = radius * this.difficulty.range
        let best = Math.max(radius, humanRange)
        u.enemy = -1
        for (let i = 1 - u.team; i < this.units.length; i += 2) {
          const v = this.units[i]
          if (v.hp <= 0 || v.shield > 0) continue
          const d2 = sq(v.x - u.x) + sq(v.z - u.z) + sq(v.y - u.y)
          if (d2 >= best * best || d2 > sq(v.human ? humanRange : radius)) continue
          const d = Math.sqrt(d2)
          if (
            this.cover.hit(
              u.x,
              u.y + rides[u.ride].eye,
              u.z,
              (v.x - u.x) / d,
              (v.y - u.y - 0.45) / d,
              (v.z - u.z) / d,
              d,
            ).wall
          )
            continue
          best = d
          u.enemy = i
        }
        if (old !== u.enemy) u.aimTime = 0
        const command = this.units.find((a) => a.human && a.team === u.team && a.orders >= 0)
        if (command && u.id % 5 < 2) u.goal = command.orders
        else {
          let value = Infinity
          for (const p of this.points) {
            const dd =
              distance(p, u) + (p.owner === u.team ? 900 : 0) + Math.abs(p.i - ((u.id >> 1) % 5)) * 90
            if (dd < value) {
              value = dd
              u.goal = p.i
            }
          }
        }
      }
      const tgt = this.units[u.enemy],
        engaged = tgt && tgt.hp > 0
      const p = engaged ? tgt : this.points[u.goal],
        dist = distance(u, p)
      const angle = bearing(u, p),
        damp = Math.min(1, dt * (u.ride === 2 ? 1.6 : 8))
      u.yaw += wrap(angle - u.yaw) * damp
      u.pitch = mix(
        u.pitch,
        engaged
          ? Math.atan2(p.y + 1 - u.y - rides[u.ride].eye, dist)
          : u.ride === 2
            ? clamp((80 - u.y) * 0.01, -0.35, 0.5)
            : 0,
        damp,
      )
      if (engaged && Math.abs(wrap(angle - u.yaw)) < 0.16) {
        u.aimTime += dt
        if (!tgt.human || u.aimTime >= this.difficulty.delay) this.fire(u)
      } else u.aimTime = 0
      const move = dist > (engaged ? 32 : 9 + (u.id % 16)) ? 1 : 0
      this.move(
        u,
        dt,
        u.dodge > 0 ? 0.1 : move,
        u.dodge > 0 ? (u.id % 4 < 2 ? 1 : -1) : engaged ? Math.sin(this.time + u.id) * 0.44 : 0,
      )
    }
    step(dt, orders = {}) {
      if (this.winner >= 0) return
      this.time += dt
      for (const u of this.units) {
        // A player can queue a friendly rally point even during the respawn countdown.
        if (u.human && Number.isInteger(orders[u.id]?.rally)) u.rally = clamp(orders[u.id].rally, -1, 4)
        if (u.hp <= 0) {
          u.respawn -= dt
          if (u.respawn <= 0) this.spawn(u)
          continue
        }
        for (const k of [
          'shield',
          'throwCd',
          'cd',
          'rush',
          'flash',
          'scan',
          'skill',
          'support',
          'think',
          'dodge',
          'takeoff',
        ])
          if (u[k] > 0) u[k] = Math.max(0, u[k] - dt)
        if (u.reload > 0) {
          u.reload = Math.max(0, u.reload - dt)
          if (!u.reload) u.ammo = (u.ride ? rides[u.ride] : loadouts[u.role]).ammo
        } else if (!u.ammo) this.action(u, 'reload')
        if (!u.human) {
          if (u.landing) this.move(u, dt, 0, 0)
          else this.bot(u, dt)
          continue
        }
        u.sinceHit += dt
        if (this.difficulty.heal && u.sinceHit >= 3) {
          const max = rides[u.ride].hp
          u.hp = Math.min(max, u.hp + max * this.difficulty.heal * dt)
        }
        const o = orders[u.id] || {}
        if (Number.isFinite(o.yaw)) u.yaw = wrap(o.yaw)
        if (Number.isFinite(o.pitch)) u.pitch = clamp(o.pitch, -1.38, 1.32)
        if (Number.isInteger(o.point)) u.orders = clamp(o.point, -1, 4)
        if (Array.isArray(o.actions)) for (const a of o.actions.slice(0, 6)) this.action(u, a)
        const f = clamp(Number(o.f) || 0, -1, 1),
          s = clamp(Number(o.s) || 0, -1, 1)
        if (u.ride === 2) {
          u.yaw += s * dt * 0.95
          u.roll = mix(u.roll, -s * 0.62, dt * 4)
        }
        this.move(u, dt, f, s, o.fast)
        if (o.fire) this.fire(u, o.aim)
      }
      this.barrage = this.barrage.filter((m) => {
        if (m.rail != null && !m.launch && m.at - this.time <= m.duration) {
          const owner = this.units[m.id]
          // Cancel rounds still on the rails when the truck is lost or abandoned.
          if (owner.hp <= 0 || owner.ride !== 5) return false
          const lateral = ((m.rail % 8) - 3.5) * 0.46
          const dx = Math.sin(owner.yaw),
            dz = -Math.cos(owner.yaw)
          m.launch = [
            owner.x + dx * 1.55 - dz * lateral,
            owner.y + (m.rail < 8 ? 4.84 : 4.38),
            owner.z + dz * 1.55 + dx * lateral,
          ]
        }
        if (m.at > this.time) return true
        this.blast(this.units[m.id], m.x, m.y, m.z, m.from ? 10 : 16, m.from ? 143 : 178)
        return false
      })
      const power = [0, 0]
      for (const p of this.points) {
        let force = 0
        for (const u of this.units)
          if (
            u.hp > 0 &&
            !airborne(u.ride) &&
            !u.drop &&
            !u.landing &&
            sq(u.x - p.x) + sq(u.z - p.z) < sq(32)
          )
            force += (u.team === 0 ? 1 : -1) * (u.human ? 4 : 1)
        p.force = force
        p.control = clamp(p.control + clamp(force, -9, 9) * dt * 0.043, -1, 1)
        const old = p.owner
        if (p.control >= 1) p.owner = 0
        else if (p.control <= -1) p.owner = 1
        else if ((p.control < 0 && old === 0) || (p.control > 0 && old === 1)) p.owner = -1
        if (old !== p.owner && p.owner >= 0) {
          this.event('flag', { i: p.i, team: p.owner })
          for (const u of this.units)
            if (u.team === p.owner && u.hp > 0 && distance(u, p) < 32) u.points += 250
        }
        if (p.owner >= 0) power[p.owner]++
      }
      if (this.opts.rule !== 2) {
        for (let i = 0; i < 2; i++) {
          this.scores[i] = Math.max(
            0,
            this.scores[i] - dt * (Math.max(0, power[1 - i] - power[i]) * 1.15 + 0.14),
          )
          if (this.opts.rule === 1 && power[i] === 5) this.winner = i
        }
      }
      if (this.scores.some((x) => x <= 0) || this.time >= 1200)
        this.winner = this.scores[0] >= this.scores[1] ? 0 : 1
    }
  }
  function mix(a, b, t) {
    return a + (b - a) * t
  }
  const api = {
    Battle,
    airborne,
    groundVehicle,
    worlds,
    rides,
    loadouts,
    ground,
    coast,
    layout,
    defaultOptions,
    levels,
    sanitize,
    distance,
    bearing,
    wrap,
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else scope.Field = api
})(globalThis)
