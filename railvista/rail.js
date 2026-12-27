/* Pure timetable, rolling stock and alignment model. Distances in metres,
   velocities in m/s. Scenery geometry and timetable are simulated. */
;(function (scope) {
  const tau = 2 * Math.PI,
    STEP = 2080, // terrain pattern, independent of the chosen station interval
    LONG = 8 * STEP,
    RANGES = [STEP, LONG, 3 * STEP, 16 * STEP],
    PERIOD = STEP * 5,
    TILE = 160,
    GAUGE = 1.435,
    LANE = -2.57
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const mix = (a, b, t) => a + (b - a) * t
  const mod = (v, m) => ((v % m) + m) % m
  const fract = (x) => x - Math.floor(x)
  const smooth = (t) => {
    t = clamp(t, 0, 1)
    return t * t * (3 - 2 * t)
  }
  function rng(key) {
    let seed = (key * 3735928559) >>> 0
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
  }
  const { routes, trains, stops: totalStops } = scope.RailAtlas || require('./atlas.js')
  // A corridor is linear. The positive arc length keeps increasing while
  // the station index reverses at each terminus, never wrapping end to start.
  function stationIndex(route, position) {
    const end = route.stops.length - 1
    return end - Math.abs(mod(position, 2 * end) - end)
  }
  function originAt(route, stop, back = false) {
    return mod((back ? -1 : 1) * Math.floor(Number(stop) || 0), (route.stops.length - 1) * 2)
  }
  const weather = [
    '晴朗',
    '多云',
    '薄雾',
    '阵雨',
    '飘雪',
    '雷雨',
    '晴夜星光',
    '风沙',
    '雪后初晴',
    '夜雨',
    '浓雾',
    '晚霞',
  ]
  function adhesionIn(w) {
    return w === 4 ? 0.84 : [3, 5, 9].includes(w) ? 0.91 : w === 8 ? 0.94 : 1
  }
  const cameras = [
    '环绕',
    '驾驶室',
    '乘客',
    '追随',
    '道旁',
    '航拍',
    '车头',
    '车尾',
    '桥景',
    '洞口',
    '侧窗',
    '轮组',
  ]
  const speedString = (v) => String(Math.round(v * 3.6))
  function clock(hour) {
    const seconds = mod(Math.floor(hour * 3600), 86400)
    return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60]
      .map((n) => String(n).padStart(2, '0'))
      .join(':')
  }
  // Arc-length table. Move the axle pairs by the same distance along curves,
  // keeping couplers aligned. A continuous periodic integral supports long trips.
  // A route has five different river crossings and tunnels. Units here
  // are whole scenery tiles so the liner, terrain and running rails meet.
  const sections = [
    [3, 6, 8, 9],
    [5, 8, 2, 3],
    [2, 7, 8, 9],
    [7, 9, 3, 5],
    [3, 5, 6, 9],
  ].map(([a, b, c, d]) => ({ bridge: a * TILE, bank: b * TILE, mouth: c * TILE, exit: d * TILE }))
  class Track {
    constructor(route, extended = false) {
      this.route = route
      this.interval = RANGES[Number(extended)] ?? STEP
      this.originCycle = 0
      // Gentler horizontal curves on extended, higher-speed routes.
      this.bend = route.bend * (extended ? Math.min(1, 72 / route.limit) : 1)
      const ph = route.seed * 0.531
      this.ph = ph
      const pos = (this.pos = new Float64Array((PERIOD / 2 + 1) * 2))
      for (let i = 2; i < pos.length; i += 2) {
        const at = i - 1
        const angle = this.turn(at),
          grade = this.slope(at)
        const step = 2 * Math.sqrt(1 - grade * grade)
        pos[i] = pos[i - 2] + Math.sin(angle) * step
        pos[i + 1] = pos[i - 1] - Math.cos(angle) * step
      }
    }
    turn(d) {
      const t = (tau * d) / PERIOD
      return (
        (0.39 * Math.sin(t * 6 + this.ph) +
          0.165 * Math.sin(t * 13 + this.ph * 0.72) +
          0.13 * Math.cos(t * 3)) *
        this.bend
      )
    }
    elev(d) {
      const t = (tau * d) / PERIOD
      return (
        (3.4 * Math.sin(t * 5 + this.ph * 0.25) + 2.86 * Math.cos(t * 3 + this.ph)) *
        this.route.grade
      )
    }
    slope(d) {
      const t = (tau * d) / PERIOD
      return (
        (((17 * Math.cos(t * 5 + this.ph * 0.25) - 8.58 * Math.sin(t * 3 + this.ph)) * tau) /
          PERIOD) *
        this.route.grade
      )
    }
    // Keep float geometry within a few kilometres of the camera, even on
    // 800 km runs. Distance, gradient, scores and train timing stay absolute.
    localFrame(d) {
      const frame = Object.create(this)
      frame.originCycle = Math.round(d / PERIOD)
      return frame
    }
    translation(cycle, target) {
      const delta = cycle - this.originCycle,
        p = this.pos
      target.x = delta * p[p.length - 2]
      target.z = delta * p[p.length - 1]
    }
    point(d, side = 0, up = 0) {
      const base = Math.floor(d / PERIOD),
        a = (d - base * PERIOD) * 0.5,
        lo = Math.floor(a)
      const u = a - lo,
        i = lo * 2,
        p = this.pos
      const yaw = this.turn(d),
        sn = Math.sin(yaw),
        cs = Math.cos(yaw)
      const x = mix(p[i], p[i + 2], u) + (base - this.originCycle) * p[p.length - 2],
        z = mix(p[i + 1], p[i + 3], u) + (base - this.originCycle) * p[p.length - 1]
      return {
        x: x + cs * side,
        y: this.elev(d) + up,
        z: z + sn * side,
        yaw,
        sn,
        cs,
        grade: this.slope(d),
      }
    }
    station(index) {
      return this.route.stops[stationIndex(this.route, index)]
    }
    section(d) {
      const leg = mod(Math.floor(d / STEP), 5)
      // Keep each departure scene familiar. Each other leg has a distinct
      // profile and each route cycles through them in its own order.
      return sections[leg === 0 ? 0 : 1 + mod(leg - 1 + this.route.seed, 4)]
    }
    crossing(d) {
      const r = this.route,
        leg = Math.floor(mod(d, this.interval) / STEP)
      // Keep each signature crossing by the departure station. Vary the
      // spans on the longer stretches between the towns.
      const cable = r.id === 'zhengyu' || r.id === 'guangshen'
      const first = cable ? 'cable' : r.bridge
      if (!leg || leg % 6 === 0) return first
      const salt = Math.floor(d / this.interval) + r.seed
      if (leg % 6 === 1) return first === 'beam' ? 'deck' : 'beam'
      if (leg % 6 === 2) return first === 'steel' ? 'arch' : first === 'arch' ? 'deck' : 'steel'
      if (leg % 6 === 3) return mod(salt, 2) ? first : 'beam'
      if (leg % 6 === 4) return r.biome === 'sea' || r.biome === 'city' || cable ? 'cable' : 'arch'
      return first === 'arch' ? 'steel' : 'deck'
    }
    kind(d) {
      const f = mod(d, STEP),
        s = this.section(d)
      const through = mod(d, this.interval)
      if (through < 160 || through >= this.interval - 480) return 'station'
      if (f >= s.bridge && f < s.bank) return 'bridge'
      if (f >= s.mouth && f < s.exit) return 'tunnel'
      return 'field'
    }
    limit(d) {
      // The eight scenery sections of the cruising alignment share a
      // speed envelope. Short runs retain their local practice limits.
      if (this.interval !== STEP) return this.route.limit
      const top = this.route.limit,
        phase = mod(d, STEP),
        s = this.section(d)
      if (phase > s.mouth - 138 && phase < s.exit + 49) return Math.min(132, top - 10)
      if (phase > s.bridge - 30 && phase < s.bank + 10) return Math.max(88, top - 12)
      return top
    }
  }

  const modes = ['自动停站', '自由观景', '手动驾驶', '精准停靠', '全线值乘']
  const startNames = ['临江桥头', '始发站台', '穿山隧道', '进站前方']
  const startAt = [693, 0, 1130, STEP - 665]
  class Trip {
    constructor(o = {}) {
      this.routeId = clamp(Math.floor(+o.route || 0), 0, routes.length - 1)
      this.trainId = clamp(Math.floor(+o.train || 0), 0, trains.length - 1)
      this.train = trains[this.trainId]
      this.route = routes[this.routeId]
      this.track = new Track(this.route, Number(o.mode) === 3 ? false : o.long)
      this.top = this.train.top
      this.start = clamp(Math.floor(+o.start || 0), 0, startAt.length - 1)
      this.mode = clamp(Math.floor(+o.mode || 0), 0, modes.length - 1)
      this.weather = clamp(Math.floor(o.weather ?? this.route.mood), 0, weather.length - 1)
      this.hour = mod(
        o.hour ?? { 6: 22.5, 9: 19.5, 11: 17 + 40 / 60 }[this.weather] ?? this.route.hour,
        24,
      )
      this.timeScale = o.timeScale ?? 1
      this.motion = 1
      this.elapsed = 0
      this.total = 0
      this.origin = originAt(this.route, o.stop, o.reverse)
      this.opposingId = this.chooseOpposing()
      this.endToEnd = !!o.endToEnd && this.mode === 4
      this.weatherAtStart = this.weather
      this.hourAtStart = this.hour
      this.reports = []
      this.times = new Map()
      if (this.service) this.start = 1
      else if (this.challenge) this.start = 3
      const segment = this.track.section(this.interval * this.origin)
      const offset =
        this.start === 0
          ? Math.max(segment.bridge + 76, (segment.bridge + segment.bank) / 2 - 27)
          : this.start === 2
            ? segment.mouth - 150
            : this.start === 3
              ? this.interval - 665
              : startAt[this.start]
      this.d = this.interval * this.origin + offset
      this.next = this.origin + 1
      this.v =
        this.d % this.interval === 0
          ? 0
          : Math.min(this.top * 0.79, this.route.limit * 0.8, this.mode === 3 ? 78 : 161) / 3.6
      this.cruise = Math.round(Math.min(this.top, this.route.limit) * (this.long ? 1 : 0.92))
      // A scenic start can be much closer to the platform on the return
      // trip. Start at an attainable approach speed in all stopping modes.
      if (this.mode === 0 || this.mode === 2) this.v = Math.min(this.v, this.targetSpeed())
      this.power = 0
      this.brake = 0
      this.jerk = 0
      this.effort = 0
      this.holdSpeed = 0
      // The optional steam desk is a lightweight game system. A new trip
      // starts with a fireman on duty, independently of the driving mode.
      this.fireman = true
      this.fire = 0.64
      this.water = 0.67
      this.pressure = 12.6
      this.feed = 0
      this.exhaust = 0
      this.coal = 0
      this.headMode = 0
      this.wipeMode = 0
      this.cabLight = false
      this.reading = false
      this.drape = 0
      this.seatMode = this.train.car === 'goods' ? 0 : 1
      this.row = 0
      this.dwell = this.v === 0 ? 5.2 : 0
      this.doors = this.v === 0 ? 1 : 0
      this.open = this.v === 0
      this.emergency = false
      this.infraction = 0
      this.timer = 0
      this.points = 0
      this.calls = 0
      this.missed = 0
      this.result = null
      this.messages = []
      this.passing = 0
      this.meetIn = 18
      this.reverseD = this.d + 1070
      this.spacing = 0
      this.legSeconds = 0
      this.arrival = 0
      this.everFast = false
    }
    // Longitudinal location of the eye relative to the lead vehicle centre.
    get driverOffset() {
      return this.steam
        ? -4.72
        : this.train.length * 0.5 - (this.train.type === 'emu' ? 4.915 : 2.08)
    }
    get interval() {
      return this.track.interval
    }
    get long() {
      return this.interval !== STEP
    }
    get range() {
      return RANGES.indexOf(this.interval)
    }
    get serviceKey() {
      return (
        this.route.id +
        '-' +
        this.train.id +
        (this.long ? (this.range === 1 ? '-long' : '-range' + this.range) : '') +
        (this.endToEnd ? '-to-' + this.origin : '')
      )
    }
    get stationIndex() {
      return stationIndex(this.route, this.next - 1)
    }
    get direction() {
      return stationIndex(this.route, this.next) > this.stationIndex ? 1 : -1
    }
    get terminus() {
      return this.route.stops[this.direction === 1 ? this.route.stops.length - 1 : 0]
    }
    get legCount() {
      if (!this.endToEnd) return 5
      const end = this.route.stops.length - 1
      return end - mod(this.origin, end)
    }
    get service() {
      return this.mode === 4
    }
    // Work backwards from the stop to bound braking speed in each four-metre
    // section. Then integrate the achievable forward speed and travel time.
    // Clock and weather changes during play do not move the scheduled times.
    allowance(index) {
      if (this.times.has(index)) return this.times.get(index)
      const adhesion = adhesionIn(this.weatherAtStart)
      const ds = 4,
        n = this.interval / ds
      const speeds = new Float64Array(n + 1),
        resistance = new Float64Array(n)
      for (let i = n - 1; i >= 0; i--) {
        const d = index * this.interval + ds * i
        const rolling = 0.013 + 9.81 * this.track.slope(d + ds * 0.5)
        resistance[i] = rolling
        const limit = (Math.min(this.track.limit(d), this.top) - 2) / 3.6
        const b = this.train.brake * adhesion * 0.96 + rolling + 0.000033 * speeds[i + 1] ** 2
        speeds[i] = Math.min(limit, Math.sqrt(speeds[i + 1] ** 2 + 2 * b * ds))
      }
      let duration = 1.48,
        v = 0
      for (let i = 0; i < n; i++) {
        const traction = this.train.acc * adhesion * this.taper(v)
        const a = traction - resistance[i] - 0.000033 * v * v
        const end = Math.min(speeds[i + 1], Math.sqrt(Math.max(0.01, v * v + 2 * a * ds)))
        duration += (2 * ds) / (v + end)
        v = end
      }
      const target = Math.round(duration + 3)
      this.times.set(index, target)
      return target
    }
    get due() {
      return this.allowance(this.next - 1)
    }
    get plan() {
      return Array.from({ length: this.legCount }, (_, i) => ({
        name: this.track.station(this.origin + i + 1),
        target: this.allowance(this.origin + i),
        actual: this.reports[i],
      }))
    }
    // Both arrival outcomes advance next. Retrying must start at the same
    // approach (or the original dispatch point for a whole service).
    retry() {
      return new Trip({
        route: this.routeId,
        train: this.trainId,
        weather: this.weatherAtStart,
        hour: this.hourAtStart,
        timeScale: this.timeScale,
        mode: this.mode,
        stop: this.origin,
        endToEnd: this.endToEnd,
        long: this.range,
        start: this.start,
      })
    }
    evaluate(entry) {
      if (!this.service) {
        if (this.challenge) this.result = entry
        return
      }
      const { duration, offset, success, score, penalty } = entry
      this.reports.push({ duration, offset, success, score, penalty })
      if (this.reports.length === this.legCount) {
        const total = this.reports.reduce((n, r) => n + r.score, 0)
        this.result = { service: true, score: total, success: this.reports.every((r) => r.success) }
      }
    }
    get auto() {
      return this.mode <= 1
    }
    get challenge() {
      return this.mode === 3 || this.service
    }
    get remaining() {
      return this.next * this.interval - this.d
    }
    get limit() {
      return Math.min(this.top, this.track.limit(this.d))
    }
    get location() {
      return this.track.station(this.next - 1)
    }
    get goal() {
      return this.track.station(this.next)
    }
    get kind() {
      return this.track.kind(this.d)
    }
    get wet() {
      return this.weather === 3 || this.weather === 5 || this.weather === 9
    }
    get snowCover() {
      return this.weather === 4 || this.weather === 8 || this.route.id === 'alpine'
    }
    get adhesion() {
      return adhesionIn(this.weather)
    }
    get atPlatform() {
      return Math.abs(this.d - (this.next - 1) * this.interval) <= 12.01 && this.v < 0.015
    }
    get wiperSpeed() {
      return [
        this.wet ? (this.weather === 5 ? 4.98 : 2.89) : this.weather === 4 ? 1.91 : 0,
        2.31,
        5.36,
        0,
      ][this.wipeMode]
    }
    get signal() {
      if (this.open || this.doors > 0.005 || this.emergency) return 0
      if (this.mode !== 1 && this.remaining < 570) return 1
      return 2
    }
    chooseOpposing() {
      // Heritage excursions meet other unpowered stock. Electrified lines
      // keep power on both tracks. Use a different model when possible.
      const family = this.train.type
      let pool
      if (family === 'steam') pool = ['js', 'qj', 'steam', 'night', 'diesel']
      else if (family === 'diesel')
        pool =
          this.route.id === 'grass'
            ? ['hxn3', 'df4d', 'df11g']
            : ['df4bg', 'df11', 'diesel', 'freight', 'df4d', 'hxn5']
      else if (family === 'electric' || this.route.limit < 190)
        pool = ['electric', 'ss9g', 'hxd1d', 'hxd3c', 'hxd3d']
      else if (['alpine', 'hada'].includes(this.route.id)) pool = ['crh5a', 'crh380b', 'cr400bf']
      else if (this.route.id === 'jingzhang') pool = ['cr400bfc', 'cr400bfz', 'crh5a']
      else if (this.route.limit >= 300)
        pool = ['cr400bf', 'express', 'crh380a', 'crh380b', 'cr400afz', 'cr400bfz']
      else pool = ['crh5a', 'crh2a', 'cr300af', 'cr300bf', 'crh1a']
      let i = mod(this.route.seed + this.trainId + this.origin, pool.length)
      if (pool[i] === this.train.id) i = (i + 1) % pool.length
      return trains.findIndex((train) => train.id === pool[i])
    }
    get opposingSpeed() {
      return (
        (Math.min(this.route.limit, trains[this.opposingId].top) * (this.long ? 0.88 : 0.77)) / 3.6
      )
    }
    get meetSeconds() {
      const gap = this.reverseD - this.d
      return gap >= 0 ? gap / (this.v + this.opposingSpeed) : null
    }
    // The driver display uses a more forgiving brake curve than a full
    // application. Roll the speed limit backwards over the next kilometre.
    driverProfile(count = 64) {
      const lookAhead = this.long ? clamp((this.v * this.v) / this.decel, 1250, 8100) : 1250
      const span = Math.min(lookAhead, Math.max(180, this.remaining + 36))
      const ds = span / count,
        points = []
      let next = this.top / 3.6
      for (let i = count; i >= 0; i--) {
        const delta = i * ds,
          d = this.d + delta
        const limit = Math.min(this.top, this.track.limit(d))
        const slope = this.track.slope(d)
        const a = Math.max(0.24, 0.734 * this.decel + 0.013 + slope * 9.81)
        const arrival =
          this.mode === 1 ? this.top / 3.6 : Math.sqrt(2 * a * Math.max(0, this.remaining - delta))
        next = Math.min(limit / 3.6, arrival, Math.sqrt(next * next + 2 * a * ds))
        points[i] = {
          delta,
          limit,
          advised: Math.min(this.top, next * 3.6),
          kind: this.track.kind(d),
        }
      }
      return { span, points }
    }
    get nextRestriction() {
      const posted = this.limit
      for (let s = 20; s <= 1060; s += 20) {
        const limit = Math.min(this.top, this.track.limit(this.d + s))
        if (limit !== posted) return { at: s, limit }
      }
      return null
    }
    // Manual closing is separate from a traction demand. Trying to operate
    // platform doors elsewhere never changes the consist or the controls.
    doorsButton() {
      const cargo = this.train.car === 'goods'
      if (this.result || !this.atPlatform)
        return cargo ? '需停稳在货场内' : '需在站台停车标前后 12 米内停稳'
      if (this.open) {
        this.depart()
        this.effort = 0
        return cargo ? '装卸结束' : '正在关门'
      }
      this.open = true
      this.holdSpeed = 0
      this.power = this.effort = this.jerk = 0
      this.dwell = this.auto ? 8.4 : 0
      this.emit('opening')
      return cargo ? '开始装卸' : '站台侧开门'
    }
    get steam() {
      return this.train.type === 'steam'
    }
    get steamPower() {
      if (!this.steam) return 1
      return clamp((this.pressure - 3.9) / 5.6, 0.25, 1) * clamp(this.water / 0.24, 0.46, 1)
    }
    operateBoiler(action) {
      if (!this.steam || this.result) return ''
      if (action === 'fireman') {
        this.fireman = !this.fireman
        return this.fireman ? '自动司炉接管' : '手动司炉 · 留意火力与水位'
      }
      if (action === 'stoke') {
        if (this.coal > 0) return '正在添煤'
        if (this.fire > 0.93) return '炉火已旺'
        this.coal = 2.15
        this.fire = Math.min(1, this.fire + 0.245)
        return '添煤 · 炉火增强'
      }
      if (action === 'fill') {
        if (this.water > 0.9) return '水位充足'
        this.feed = this.feed > 0 ? 0 : 5.8
        return this.feed ? '给水阀开启' : '给水阀关闭'
      }
      if (action === 'vent') {
        this.exhaust = this.exhaust > 0 ? 0 : 3.7
        return this.exhaust ? '排汽阀开启' : '排汽阀关闭'
      }
      return ''
    }
    tendFire(dt) {
      const demand = this.power,
        filling = this.feed > 0
      const relief = this.exhaust > 0 || this.pressure > 14.62
      if (this.fireman) {
        const target = clamp(0.34 + demand * 0.47 + (12.47 - this.pressure) * 0.154, 0.18, 0.99)
        this.fire = mix(this.fire, target, dt * 0.247)
        if (!filling) this.water += dt * (0.67 - this.water) * 0.137
      } else this.fire -= dt * (0.0049 + 0.0056 * demand)
      this.water += dt * ((filling ? 0.046 : 0) - 0.0014 - 0.0036 * demand - (relief ? 0.007 : 0))
      this.pressure +=
        dt *
        (0.582 * (this.fire - 0.314 - 0.464 * demand) -
          (this.pressure - 12.6) * 0.0078 -
          (filling ? 0.186 : 0) -
          (relief ? 0.939 : 0))
      this.fire = clamp(this.fire, 0.053, 1)
      this.pressure = clamp(this.pressure, 4, 15)
      this.water = clamp(this.water, 0.085, 0.948)
      this.feed = this.water > 0.94 ? 0 : Math.max(0, this.feed - dt)
      this.exhaust = Math.max(0, this.exhaust - dt)
      this.coal = Math.max(0, this.coal - dt)
    }
    get decel() {
      return this.train.brake * this.adhesion
    }
    // At 8x a train can traverse the entire scoring window between two
    // input samples. Give the driver real time to react to the same brake
    // curve. This does not apply brakes, move a stop, or change the score.
    drivingRate(requested) {
      if (
        requested <= 1 ||
        this.auto ||
        this.open ||
        this.emergency ||
        this.v < 0.2 ||
        this.remaining < -12
      )
        return requested
      // At 350 km/h the 24 m stopping band lasts only 247 ms at 1x. During
      // fast-forward, let the player see the cue and move the lever. At 1x
      // the driver always gets unmodified real time, including at high speed.
      const fullBrake = this.effort === -8
      let margin = this.remaining - this.stopDistance
      if (fullBrake) {
        if (margin >= -11.85) return requested
        // A late service brake leaves a separate window for emergency braking.
        margin = this.remaining - this.predictStop(true)
      }
      if (margin < -12) return requested
      const gaining = this.v * 3.6 < this.top - 0.2 ? Math.max(0, this.jerk) : 0
      const closing = this.v * (1 + gaining / this.decel)
      if (!fullBrake && margin <= Math.max(19, closing * 0.37)) {
        if (closing >= 71) return 0.25
        if (closing >= 39) return 0.5
      }
      const reaction = margin / Math.max(3, this.v * (fullBrake ? 0.55 : 1.8))
      return reaction < 1.4
        ? 1
        : reaction < 2.4
          ? Math.min(2, requested)
          : reaction < 3.5
            ? Math.min(4, requested)
            : requested
    }
    // Both displays use the same margin for the driver's service brake cue.
    get brakeCue() {
      return Math.min(11, this.v * 0.39 + 0.7)
    }
    get stopDistance() {
      return this.predictStop(this.emergency)
    }
    get overrunAdvice() {
      const gap = this.remaining - this.predictStop(true)
      return gap > 6 ? '保持制动 · 准备按 B' : gap < -12 ? '预计过标 · B 急停' : '现在按 B 紧急制动'
    }
    predictStop(emergency) {
      // Predict a full service or emergency brake application on the actual descending or
      // rising route. Match the in-game brake lag with short initial steps.
      let at = this.d,
        speed = this.v,
        a = this.jerk
      const force = this.decel * (emergency ? 1.41 : 1),
        response = emergency ? 16 : 5.8
      for (let i = 0; i < 1400 && speed > 0.04; i++) {
        const dt = i < 30 ? 1 / 30 : 0.14
        const req = -force - 0.013 - 0.000033 * speed * speed - 9.81 * this.track.slope(at)
        a = mix(a, req, Math.min(1, dt * response))
        const end = Math.max(0, speed + a * dt)
        at += (end + speed) * 0.5 * dt
        speed = end
      }
      return at - this.d
    }
    // The regulator holds the measured speed. The driver keeps responsibility
    // for limits and stops, and any manual notch immediately overrides it.
    toggleHold() {
      if (this.result || this.open || this.doors > 0 || this.emergency || this.v < 1 / 3.6)
        return false
      if (this.auto) this.switchControl()
      if (this.holdSpeed > 0) this.holdSpeed = 0
      else {
        this.holdSpeed = this.v
        this.effort = 0
      }
      this.jerk = this.power = this.brake = 0
      return true
    }
    setNotch(value) {
      if (this.result) return
      if (this.auto) this.switchControl()
      const n = clamp(Math.round(Number(value) || 0), -8, 8)
      if (this.open && n > 0) this.depart()
      if (this.open) return
      this.holdSpeed = 0
      this.effort = n
      this.emergency = false
      if (!n) this.power = this.brake = this.jerk = 0
    }
    get phase() {
      if (this.result) return '本次成绩'
      if (this.emergency) return '紧急制动'
      if (this.open) return this.train.car === 'goods' ? '装卸货物' : '车门已开'
      if (this.doors > 0.01) return '关闭中'
      if (this.v < 0.13) return '停车'
      if (this.holdSpeed > 0) return '定速'
      if (this.brake > 0.15) return '制动'
      if (this.v * 3.6 > this.limit + 2) return '超速'
      if (this.power > 0.15) return '牵引'
      return this.auto ? '巡航' : '惰行'
    }
    emit(type, data = {}) {
      this.messages.push({ type, ...data })
    }
    take() {
      const a = this.messages
      this.messages = []
      return a
    }
    setHour(hour) {
      this.hour = mod(hour, 24)
      if (this.hour > 5.2 && this.hour < 18.7) {
        if (this.weather === 6) this.weather = 0
        if (this.weather === 9) this.weather = 3
      }
      if (this.weather === 11 && (this.hour < 15.75 || this.hour > 19.48)) this.weather = 1
    }
    setWeather(w) {
      this.weather = clamp(w, 0, weather.length - 1)
      if (w === 6) this.hour = 22.5
      if (w === 9) this.hour = 19.5
      if (w === 11) this.hour = 17 + 40 / 60
    }
    continueTrip(manual = true) {
      if (!this.result) return false
      this.result = null
      this.mode = manual ? 2 : 0
      this.endToEnd = false
      this.reports = []
      this.effort = this.holdSpeed = this.power = this.brake = this.jerk = 0
      this.emergency = false
      this.dwell = this.open && !manual ? 5 : 0
      if (!manual && this.v < 0.1) this.cruise = this.limit
      return true
    }
    switchControl() {
      if (this.challenge || this.result) return false
      this.holdSpeed = 0
      this.mode = this.auto ? 2 : 0
      this.power = this.brake = this.effort = 0
      this.emergency = false
      if (this.auto && this.open) this.dwell = 3
      return true
    }
    stepLever(n) {
      if (this.result) return
      if (this.emergency && n > 0) this.emergency = false
      if (this.open) {
        if (n > 0) this.depart()
        return
      }
      // Register a new setting immediately while the doors finish closing.
      // integrate() still interlocks the traction circuit until they shut.
      if (this.auto && this.doors > 0.005) return
      if (this.auto) {
        if (n > 0 && this.cruise >= this.top) this.cruise = this.top
        else this.cruise = clamp(this.cruise + n * 5, 0, this.top)
      } else this.setNotch(this.effort + n)
    }
    stopNow() {
      this.holdSpeed = 0
      this.emergency = !this.emergency
      this.effort = 0
      if (this.emergency) {
        this.power = 0
        this.brake = 1
        if (this.challenge) this.infraction += 45
      }
    }
    depart() {
      if (!this.open) return
      this.everFast = false
      this.open = false
      this.holdSpeed = 0
      this.effort = this.auto ? 0 : 4
      this.dwell = 0
      this.emit('closing')
    }
    jumpToScene(shot) {
      if (
        this.challenge ||
        this.result ||
        this.open ||
        this.doors > 0 ||
        this.emergency ||
        (shot !== 8 && shot !== 9)
      )
        return false
      const base = Math.floor(this.d / STEP) * STEP,
        section = this.track.section(base)
      const offset = shot === 8 ? section.bridge + 36 : section.exit - 96
      this.d = base + offset
      this.v = Math.min(this.top * 0.75, this.limit * 0.8, 104) / 3.6
      this.reverseD = this.d + 1070
      this.holdSpeed = 0
      this.jerk = this.effort = this.power = this.brake = this.infraction = this.legSeconds = 0
      return true
    }
    skip() {
      if (this.challenge || this.result) return false
      this.d = this.next * this.interval - 560
      this.v = Math.min(70, this.top * 0.8) / 3.6
      this.dwell = 0
      this.open = false
      this.doors = 0
      this.power = this.brake = this.effort = this.jerk = 0
      this.holdSpeed = 0
      this.reverseD = this.d + 945
      this.emergency = false
      this.infraction = 0
      return true
    }
    arrived() {
      const error = Math.abs(this.remaining)
      const timing = this.challenge ? Math.abs(this.legSeconds - (this.service ? this.due : 43)) : 0
      const score = Math.max(
        1,
        Math.round(1000 - 42 * error - this.infraction - Math.max(0, timing - 8) * 3),
      )
      const entry = {
        station: this.goal,
        index: stationIndex(this.route, this.next),
        score: this.auto ? 0 : score,
        at: this.hour,
        manual: !this.auto,
        offset: this.remaining,
        duration: this.legSeconds,
        penalty: Math.round(this.infraction),
        success: true,
      }
      this.calls++
      this.points += entry.score
      this.arrival = this.elapsed
      this.emit('arrived', entry)
      this.evaluate(entry)
      this.infraction = 0
      this.legSeconds = 0
      this.next++
      this.v = 0
      this.power = 0
      this.brake = 0
      this.effort = 0
      this.jerk = 0
      this.holdSpeed = 0
      this.dwell = 8.4
      this.open = true
      this.emergency = false
    }
    missedStop() {
      const entry = {
        station: this.goal,
        success: false,
        score: 0,
        offset: this.remaining,
        duration: this.legSeconds,
        penalty: Math.round(this.infraction),
      }
      this.emit('missed', entry)
      this.evaluate(entry)
      this.infraction = 0
      this.legSeconds = 0
      this.missed++
      this.next++
    }
    targetSpeed() {
      const t = Math.min(this.cruise, this.top) / 3.6
      if (this.mode === 1) return t
      let allowed = Math.min(t, this.limit / 3.6)
      const dist = this.remaining
      for (const delta of [70, 160, 300, 510, 900]) {
        const posted = this.track.limit(this.d + delta) / 3.6
        allowed = Math.min(
          allowed,
          Math.sqrt(posted * posted + 2 * this.decel * 0.74 * Math.max(0, delta - 96)),
        )
      }
      const down = Math.min(0, this.track.slope(this.d) * 9.81)
      const a = Math.max(0.22, this.decel * 0.71 + down * 0.77)
      const arrival = Math.sqrt(Math.max(0, 2 * a * (dist - 0.04 - this.v * 0.85)))
      return Math.min(allowed, arrival)
    }
    taper(v) {
      // Keep enough tractive effort for cruise to counter air resistance.
      return clamp((this.top / 3.6 - v) / 7, this.long ? 0.5 : 0.12, 1)
    }
    integrate(dt, holdPlatform) {
      this.elapsed += dt
      this.setHour(this.hour + (dt * this.timeScale) / 3600)
      this.timer += dt
      if (!this.open) this.legSeconds += dt
      this.doors = clamp(this.doors + (this.open ? 1 : -1) * dt * 0.88, 0, 1)
      if (this.dwell > 0 && this.auto && !holdPlatform) {
        this.dwell -= dt
        if (this.dwell <= 0) this.depart()
      }
      const immobile = this.open || this.doors > 0.005
      const g = this.track.slope(this.d)
      const resist = 0.013 + 0.000033 * this.v * this.v + 9.81 * g
      const pull = this.train.acc * this.adhesion * this.taper(this.v) * this.steamPower
      if (immobile || this.effort || this.emergency || this.auto) this.holdSpeed = 0
      const coasting = !this.auto && !this.effort && !this.holdSpeed && !immobile && !this.emergency
      if (this.auto || this.holdSpeed > 0) {
        const dv = (this.holdSpeed || this.targetSpeed()) - this.v
        const a = dv * 1.46 + resist
        this.power = clamp(a / pull, 0, 1)
        this.brake = clamp(-a / this.decel, 0, 1)
      } else {
        this.power = Math.max(0, this.effort / 8)
        this.brake = Math.max(0, -this.effort / 8)
      }
      if (immobile || this.emergency) {
        this.power = 0
        this.brake = 1
      }
      if (this.steam) this.tendFire(dt)
      const force =
        this.power * pull - this.brake * this.decel * (this.emergency ? 1.41 : 1) - resist
      // Neutral has no residual powered acceleration or downhill creep.
      this.jerk = coasting
        ? Math.min(-0.012, force)
        : mix(this.jerk, force, Math.min(1, dt * (this.emergency ? 16 : 5.8)))
      const prev = this.v
      this.v = immobile ? 0 : clamp(this.v + this.jerk * dt, 0, this.top / 3.6)
      if (this.v < 0.015 && this.power === 0 && prev < 0.015) this.v = 0
      if (immobile) this.jerk = 0
      if (this.v > 1) this.everFast = true
      if (!this.auto && this.v * 3.6 > this.limit + 2) this.infraction += dt * 3.2
      const travel = (prev + this.v) * 0.5 * dt
      const beforeStation = this.remaining
      this.d += travel
      this.total += travel
      if (beforeStation > 480 && this.remaining <= 480)
        this.emit('approach', { station: this.goal, pass: this.mode === 1 })
      // Other traffic maintains its own speed and passes at varying intervals.
      const speed = this.opposingSpeed
      const before = this.reverseD - this.d
      this.reverseD -= dt * speed
      if (before >= 0 && this.reverseD < this.d) {
        this.passing++
        this.emit('passing')
      }
      if (this.reverseD < this.d - 610) this.reverseD = this.d + 1330 + mod(this.passing * 514, 830)
      if (this.mode === 1) {
        if (this.remaining <= 0) {
          this.emit('flyby', { station: this.goal })
          this.next++
        }
      } else if (this.mode === 0 && this.remaining < 0.21 && this.v < 0.42) {
        this.arrived()
      } else if (!this.auto && Math.abs(this.remaining) <= 12 && this.v < 0.17 && this.everFast) {
        this.arrived()
      } else if (this.remaining < -12) this.missedStop()
    }
    // The sky, boiler, traffic and sliding doors keep moving while the
    // player is on the platform. Only the automatic departure is held.
    tick(dt, holdPlatform = false) {
      while (dt > 1e-6 && !this.result) {
        const step = Math.min(dt, 1 / 30)
        this.integrate(step, holdPlatform)
        dt -= step
      }
    }
    save() {
      const { messages, train, route, track, times, ...data } = this
      return { ...data, sectionLength: this.interval, stationCount: this.route.stops.length }
    }
    static restore(raw) {
      // v1.0 used a 1920 m section. Preserve the station, platform offset
      // and the separation to the oncoming train when extending the site.
      if (
        raw &&
        (raw.sectionLength ?? 1920) === 1920 &&
        Number.isInteger(raw.next) &&
        Number.isFinite(raw.d) &&
        Math.abs(raw.d - raw.next * 1920) <= 1940
      ) {
        const offset = raw.d - (raw.next - 1) * 1920
        const shift = (STEP - 1920) * (raw.next - 1 + smooth((offset - 1460) / 380))
        raw = { ...raw, d: raw.d + shift, reverseD: raw.reverseD + shift }
      }
      const interval = RANGES.includes(raw?.sectionLength) ? raw.sectionLength : STEP
      // Old services returning from a former terminus must keep their
      // location and direction when new stations are appended to a line.
      const oldCounts = { 0: 7, 5: 9, 11: 6, 14: 10 }
      const expanded = routes[raw?.routeId]
      const count = raw?.stationCount ?? oldCounts[raw?.routeId]
      if (
        expanded &&
        count === oldCounts[raw.routeId] &&
        count < expanded.stops.length &&
        Number.isInteger(raw.next) &&
        raw.next >= count &&
        raw.next <= 1e8
      ) {
        const end = count - 1,
          cycle = 2 * end,
          k = raw.next - 1
        const next =
          k +
          (Math.floor(k / cycle) + (mod(k, cycle) >= end ? 1 : 0)) *
            2 *
            (expanded.stops.length - count) +
          1
        const delta = next - raw.next,
          offset = interval * delta
        raw = {
          ...raw,
          d: raw.d + offset,
          reverseD: raw.reverseD + offset,
          next,
          origin: raw.mode === 4 ? raw.origin + delta : raw.origin,
        }
      }
      if (
        !raw ||
        !trains[raw.trainId] ||
        !routes[raw.routeId] ||
        !Number.isFinite(raw.d + raw.v + raw.next) ||
        !Number.isSafeInteger(raw.next) ||
        raw.next < 1 ||
        raw.next > 1e8 ||
        raw.d > raw.next * interval + 12.01 ||
        raw.d < (raw.next - 1) * interval - 12.01 ||
        (raw.sectionLength != null && ![1920, ...RANGES].includes(raw.sectionLength)) ||
        (interval !== STEP && raw.mode === 3) ||
        [
          'hour',
          'weather',
          'origin',
          'hourAtStart',
          'weatherAtStart',
          'reverseD',
          'timeScale',
        ].some((key) => raw[key] != null && !Number.isFinite(raw[key]))
      )
        return null
      if (
        !Number.isInteger(raw.mode) ||
        !modes[raw.mode] ||
        !Number.isInteger(raw.routeId) ||
        !Number.isInteger(raw.trainId)
      )
        return null
      const trip = new Trip({
        route: raw.routeId,
        train: raw.trainId,
        mode: raw.mode,
        long: RANGES.indexOf(interval),
        stop: raw.origin,
        weather: raw.weather,
        hour: raw.hour,
      })
      for (const [key, value] of Object.entries(raw)) {
        if (
          !Object.hasOwn(trip, key) ||
          [
            'train',
            'route',
            'track',
            'messages',
            'result',
            'origin',
            'opposingId',
            'reports',
            'times',
            'top',
          ].includes(key)
        )
          continue
        if (
          typeof value === typeof trip[key] &&
          (typeof value !== 'number' || Number.isFinite(value))
        )
          trip[key] = value
      }
      // A v1.0 suspended journey can be faster than the replacement engine.
      trip.hour = mod(trip.hour, 24)
      trip.timeScale = clamp(trip.timeScale, 0, 3600)
      trip.effort = clamp(Math.round(trip.effort), -8, 8)
      trip.doors = clamp(trip.doors, 0, 1)
      if (
        trip.auto ||
        trip.effort ||
        trip.open ||
        trip.emergency ||
        trip.doors > 0 ||
        trip.holdSpeed < 1 / 3.6 ||
        trip.holdSpeed > trip.top / 3.6
      )
        trip.holdSpeed = 0
      if ((trip.open && !trip.atPlatform) || (trip.doors > 0.005 && trip.v > 0.016)) return null
      trip.pressure = clamp(trip.pressure, 4, 15)
      trip.fire = clamp(trip.fire, 0.053, 1)
      trip.water = clamp(trip.water, 0.085, 0.948)
      trip.feed = clamp(trip.feed, 0, 5.8)
      trip.exhaust = clamp(trip.exhaust, 0, 3.7)
      trip.coal = clamp(trip.coal, 0, 2.15)
      trip.drape = clamp(Math.round(trip.drape), 0, 2)
      trip.seatMode = clamp(Math.round(trip.seatMode), 0, trip.train.car === 'goods' ? 1 : 2)
      const rows =
        trip.train.car === 'goods'
          ? 0
          : trip.train.car === 'emu' || trip.train.shape === 'green'
            ? 4
            : 3
      trip.row = trip.seatMode === 2 ? clamp(Math.round(trip.row), -rows, rows) : 0
      trip.headMode = clamp(Math.round(trip.headMode), 0, 2)
      trip.wipeMode = clamp(Math.round(trip.wipeMode), 0, 3)
      trip.weather = clamp(Math.round(trip.weather), 0, weather.length - 1)
      trip.endToEnd = trip.endToEnd && trip.service
      trip.v = clamp(trip.v, 0, trip.top / 3.6)
      trip.cruise = clamp(trip.cruise, 0, trip.top)
      if (trip.service) {
        if (
          !Array.isArray(raw.reports) ||
          raw.reports.length >= trip.legCount ||
          trip.next !== trip.origin + 1 + raw.reports.length
        )
          return null
        for (const r of raw.reports) {
          if (
            !r ||
            typeof r.success !== 'boolean' ||
            ![r.score, r.duration, r.offset, r.penalty].every(Number.isFinite)
          )
            return null
          trip.reports.push({ ...r })
        }
      }
      return trip
    }
  }
  const API = {
    Trip,
    Track,
    trains,
    routes,
    stationIndex,
    originAt,
    totalStops,
    weather,
    cameras,
    startNames,
    startAt,
    modes,
    STEP,
    LONG,
    RANGES,
    TILE,
    GAUGE,
    LANE,
    PERIOD,
    tau,
    clamp,
    mix,
    smooth,
    mod,
    fract,
    rng,
    clock,
    speedString,
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = API
  else scope.Rail = API
})(globalThis)
