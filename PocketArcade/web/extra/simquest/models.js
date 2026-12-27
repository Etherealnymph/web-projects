/* All previews run offline. Analysis cards use first-order or ideal device
   models. Logic cards advance the exact events of their small testbenches. */
;(function (Q) {
  const { clamp } = Q
  const pi = Math.PI,
    twopi = pi * 2
  function sample(a, b, n, fn, log = false) {
    n = Math.max(1, Math.round(n))
    return Array.from({ length: n + 1 }, (_, i) => {
      const x = log ? a * (b / a) ** (i / n) : a + ((b - a) * i) / n
      return [x, fn(x)]
    })
  }
  const m = (name, value, unit = '') => ({ name, value, unit })
  const voltage = (value, name = '输出电压|Output') => m(name, value, 'V')
  function logic(item, p) {
    const { h, u, b: ub, t, delay, sample: at, sel, count } = p
    const series = ['clk', 'a', 'b', 'q'].map((label) => ({ label, points: [] }))
    let q = 0,
      lastQ = 0,
      changes = 0
    const bit = (t, period) => Math.floor(Math.max(t, 0) / period) % 2
    for (let x = 0; x <= t; x++) {
      const clk = bit(x, h),
        a = p.force ?? bit(x, u),
        b = bit(x, ub),
        prior = bit(x - 1, u),
        before = bit(x - 1, ub)
      const edge = x && x % h === 0,
        pos = edge && clk,
        neg = edge && !clk
      switch (item.action) {
        case 'pass':
          q = a
          break
        case 'clk':
          q = clk
          break
        case 'single':
          q = +(x >= at)
          break
        case 'task':
          q = +(x >= at && x < at + delay)
          break
        case 'for':
          q = Math.min(count, Math.floor(x / u)) % 2
          break
        case 'repeat':
          q = Math.min(count, Math.floor(x / h)) % 2
          break
        case 'wait':
          if (a && b) q = 1
          break
        case 'delay':
          q = x < delay || delay > u ? null : bit(x - delay, u)
          break
        case 'and':
          q = a & b
          break
        case 'or':
          q = a | b
          break
        case 'xor':
          q = a ^ b
          break
        case 'nand':
          q = 1 - (a & b)
          break
        case 'nor':
          q = 1 - (a | b)
          break
        case 'same':
          q = +(a === b)
          break
        case 'reduce':
          q = clk & a & b
          break
        case 'mux':
          q = clk ? a : b
          break
        case 'select':
          q = sel ? a : b
          break
        case 'vote':
          q = +(clk + a + b >= 2)
          break
        case 'decode':
          q = a & (1 - b)
          break
        case 'posedge':
          if (pos) q = prior
          break
        case 'negedge':
          if (neg) q = prior
          break
        case 'ff':
          if (pos) q = prior ^ before
          break
        case 'enable':
          if (pos && before) q = prior
          break
        case 'reset':
          if (pos) q = before ? 0 : prior
          break
        case 'async':
          if (b) q = 0
          else if (pos) q = prior
          break
        case 'toggle':
          if (pos) q = 1 - q
          break
        default:
          throw Error(item.id)
      }
      if (x && q !== lastQ) changes++
      lastQ = q
      const values = [clk, a, b, q]
      for (const [i, row] of series.entries()) row.points.push([x, values[i]])
    }
    const metrics = {
      period: m('时钟周期|Clock period', h * 2, 'ns'),
      freq: m('时钟频率|Clock frequency', 500 / h, 'MHz'),
      changes: m('Q 翻转次数|Q changes', changes),
    }
    if (at) {
      const active = item.id === 'svdisplay',
        index = active ? at - 1 : at
      metrics.q = m('取样 Q|Sample Q', series[3].points[index][1] ?? 'X')
    }
    return {
      kind: 'digital',
      digital: true,
      x: 'ns',
      y: '',
      series,
      metrics,
      marker: at,
      domain: [0, t],
    }
  }
  function scope(item, p) {
    const model = item.model
    if (model === 'digital') return logic(item, p)
    if (model === 'lab') return Q.labScope(item, p)
    const series = [],
      metrics = {}
    const out = { kind: model, x: 'ms', y: 'V', series, metrics }
    const curve = (label, points, options = {}) => series.push({ label, points, ...options })
    const line = (label, x0, x1, n, fn, options) => curve(label, sample(x0, x1, n, fn, out.log), options)
    const fast = model.startsWith('ic')
    const t = p.t ?? (fast ? 30 : model === 'measure' ? 10 : 8)
    const r = p.r ?? 1,
      c = p.c ?? (fast ? 1.2 : 470)
    const tau = model === 'rl' ? p.l / p.ohm : (r * c) / (fast ? 1 : 1000)
    const a = p.a ?? (fast ? 1.8 : 3.3)
    if (fast) out.x = 'ns'
    function timeConstant(tc) {
      metrics.tau = m('时间常数 τ|Time constant τ', tc, out.x)
      metrics.corner = m('转折频率|Corner frequency', 1e3 / (twopi * tc), fast ? 'MHz' : 'Hz')
    }
    if (['pulse', 'icpulse', 'icstep', 'step', 'stepLin', 'rl', 'discharge'].includes(model)) {
      const delay = p.d ?? 0,
        width = p.w ?? (fast ? 5 : 2),
        period = p.period ?? (fast ? 10 : 4)
      const edge = fast ? 0.01 : 0.001
      // Integrate a piecewise-linear source exactly on each ramp and plateau.
      // Extra samples at all edges keep short pulses visible even when zoomed out.
      const times = new Set(Array.from({ length: 901 }, (_, i) => (t * i) / 900))
      for (let i = delay; i < t; i += period)
        for (const at of [i, i + edge, i + edge + width, i + edge * 2 + width]) if (at < t) times.add(at)
      const xs = [...times].sort((a, b) => a - b)
      const input = (x) => {
        if (x <= delay || model === 'discharge') return 0
        const u = (x - delay) % period
        return a * clamp(Math.min(u / edge, (2 * edge + width - u) / edge), 0, 1)
      }
      function follow(tc) {
        let y = p.init ?? 0,
          prev = 0,
          old = 0
        return xs.map((x) => {
          const u = input(x),
            dt = x - prev
          if (dt > 1e-10) {
            const k = (u - old) / dt
            y = u - k * tc + (y - old + k * tc) * Math.exp(-dt / tc)
          }
          old = u
          prev = x
          return [x, y]
        })
      }
      if (['icstep', 'step', 'stepLin'].includes(model)) {
        const values =
          model === 'stepLin'
            ? Array.from({ length: Math.floor((p.end - 1) / p.stride) + 1 }, (_, k) => 1 + k * p.stride)
            : [p.low, p.mid, p.high]
        for (const value of values) curve(value + ' kΩ', follow((value * c) / (fast ? 1 : 1000)))
        metrics.runs = m('扫描次数|Runs', values.length)
        metrics.fast = m('最短 τ|Shortest τ', (values[0] * c) / (fast ? 1 : 1000), out.x)
        metrics.slow = m('最长 τ|Longest τ', (values.at(-1) * c) / (fast ? 1 : 1000), out.x)
        if (item.id === 'steptran')
          metrics.steps = m('每轮最少步数|Min. steps / run', Math.ceil((t * 1000) / p.dt))
      } else {
        if (!p.init)
          curve(
            model === 'rl' ? 'V(src)' : 'V(in)',
            xs.map((x) => [x, input(x)]),
          )
        const result = follow(tau)
        curve('V(out)', result)
        timeConstant(tau)
        if (p.at) {
          out.marker = p.at
          metrics.read = voltage(valueAt(result, p.at), '取样值|Sample')
        } else if (p.th) {
          let left = 0,
            right = period / 2
          for (let i = 0; i < 35; i++) {
            const mid = (left + right) / 2
            if (valueAt(result, mid) < p.th) left = mid
            else right = mid
          }
          out.marker = right
          out.threshold = p.th
          const delta = item.id === 'trig'
          metrics.when = m(
            delta ? '传播延时|Delay' : '交点时刻|Crossing',
            right - (delta ? (p.th / a) * edge : 0),
            'ms',
          )
        } else if (p.strobe) {
          out.dots = Array.from(
            { length: Math.floor((1000 * t) / p.strobe) + 1 },
            (_, i) => (i * p.strobe) / 1000,
          )
          metrics.samples = m('等间距输出点|Strobe points', out.dots.length)
        } else if (p.dt) {
          metrics.steps = m('至少步数|Min. solver steps', Math.ceil((1e3 * t) / p.dt))
        } else metrics.read = voltage(result.at(-1)[1], '末端电压|Final voltage')
      }
    } else if (['ac', 'noise', 'resonance'].includes(model)) {
      const band = model === 'resonance',
        floor = model === 'noise',
        lin = item.grid === 'lin'
      out.log = !lin
      out.x = band ? 'GHz' : 'Hz'
      out.y = floor ? 'nV/√Hz' : 'dB'
      const low = band ? 0.1 : p.lo,
        high = band ? 20 : p.hi * 1e3
      const n = band
        ? 260
        : lin
          ? p.n - 1
          : Math.ceil(p.n * (item.grid === 'oct' ? Math.log2(high / low) : Math.log10(high / low)))
      const corner = 1000 / (twopi * tau)
      if (band) {
        const res = (1 / (twopi * Math.sqrt(p.l * p.c * 1e-21))) * 1e-9
        line(
          '|H|',
          low,
          high,
          n,
          (x) => -10 * Math.log10(1 + ((twopi * x * p.l - 1000 / (twopi * x * p.c)) / p.ohm) ** 2),
          { dots: true },
        )
        out.marker = res
        metrics.resonance = m('谐振频率|Resonance', res, 'GHz')
        metrics.quality = m('品质因数|Q factor', (twopi * res * p.l) / p.ohm)
        metrics.width = m('近似带宽|Bandwidth', p.ohm / (twopi * p.l), 'GHz')
      } else {
        const density = Math.sqrt(4 * 1.380649e-23 * ((p.temp ?? 27) + 273.15) * r * 1e3) * 1e9
        const transfer = (x) => 1 / Math.hypot(1, x / corner)
        line(
          floor ? 'eₙ(out)' : '|H|',
          low,
          high,
          n,
          (x) => (floor ? density * transfer(x) : 20 * Math.log10(transfer(x))),
          { dots: true },
        )
        if (corner >= low && corner <= high) out.marker = corner
        metrics.corner = m('转折频率|Corner frequency', corner, 'Hz')
        if (floor) {
          metrics.floor = m('低频噪声|LF density', density, 'nV/√Hz')
          metrics.integral = m(
            '带内噪声|RMS noise',
            (density * Math.sqrt(corner * (Math.atan(high / corner) - Math.atan(low / corner)))) / 1000,
            'µV',
          )
        } else {
          out.threshold = -10 * Math.log10(2)
          metrics.phase = m('末端相位|End phase', (-Math.atan(high / corner) * 180) / pi, '°')
          metrics.points = m('预览频点|Preview points', n + 1)
        }
      }
    } else if (model === 'four') {
      out.x = 'n'
      out.stems = true
      const harmonics = Array.from({ length: p.n }, (_, i) => [
        i + 1,
        i % 2 ? 0 : (2 * a) / (pi * (i + 1)),
      ])
      curve('V(in)', harmonics)
      metrics.dc = voltage(a / 2, '直流分量|DC term')
      metrics.fundamental = voltage((2 * a) / pi, '基波幅度|Fundamental')
      metrics.last = m('最高分析频率|Last frequency', p.n * 250, 'Hz')
    } else if (['dc', 'op', 'current', 'temp'].includes(model)) {
      const tc = (p.tc ?? 1500) * 1e-6
      const temp = model === 'temp',
        current = model === 'current',
        dc = model === 'dc'
      const gain = 1 / (r + 1)
      const x0 = temp ? -55 : (p.from ?? 0)
      const x1 = temp ? 150 : current ? 5 : dc ? p.to : Math.max(3.3, p.v)
      const inc = (p.inc ?? 1) / (item.dialect === 1 ? 1e3 : 1)
      out.x = temp ? '°C' : current ? 'mA' : 'V'
      const response = (x) => (temp ? 3.3 / (2 + tc * (x - 27)) : current ? x * r : x * gain)
      const marker = p.temp ?? p.ma ?? p.v ?? 27
      if (dc) {
        const points = Array.from(
          { length: Math.floor((x1 - x0) / inc + 1e-7) + 1 },
          (_, i) => x0 + i * inc,
        )
        curve(
          'V(out)',
          points.map((x) => [x, response(x)]),
          { dots: true },
        )
        metrics.steps = m('扫描点数|DC points', points.length)
        metrics.out = voltage(response(points.at(-1)), '末点电压|Last sample')
      } else {
        line('V(out)', x0, x1, 160, response, { dashed: true })
        out.marker = marker
        if (p.cold != null) {
          out.dots = [p.cold, 27, p.hot]
          metrics.cold = voltage(response(p.cold), '低温|Cold')
          metrics.hot = voltage(response(p.hot), '高温|Hot')
        }
        metrics.out = voltage(response(marker))
      }
      if (temp)
        metrics.shift = m('相对 27 °C|Drift vs 27 °C', (response(p.hot ?? marker) - 1.65) * 1000, 'mV')
      else if (current) metrics.p = m('负载功率|Load power', response(marker) * p.ma, 'mW')
      else {
        metrics.gain = m('电压增益|Voltage gain', gain, '×')
        metrics.ri = m('输入电阻|Input R', r + 1, 'kΩ')
        if (item.id === 'tf') metrics.ro = m('输出电阻|Output R', r / (r + 1), 'kΩ')
      }
    } else if (model === 'diode') {
      out.x = 'V'
      out.y = 'mA'
      const current = (x) => p.is * 1e-9 * Math.expm1(x / (0.025865 * p.n))
      line('I(D)', 0, 0.7, 140, current)
      metrics.current = m('0.6 V 电流|Current at 0.6 V', current(0.6), 'mA')
      metrics.peak = m('0.7 V 电流|Current at 0.7 V', current(0.7), 'mA')
      out.marker = 0.6
    } else if (model === 'mos') {
      const ratio = (p.w ?? 10) / (p.l ?? 1),
        vt = p.vt ?? 0.6
      out.x = 'V'
      out.y = 'mA'
      const beta = ((p.kp ?? 100) / 1e3) * ratio
      const current = (x) => 0.5 * beta * Math.max(0, x - vt) ** 2
      line('Id', 0, 1.8, 180, current)
      out.marker = vt
      metrics.ratio = m('宽长比|W/L', ratio)
      metrics.id = m('1.8 V 漏电流|Id at 1.8 V', current(1.8), 'mA')
      metrics.gm = m('1.8 V 跨导|gm at 1.8 V', beta * (1.8 - vt), 'mS')
    } else if (['measure', 'sine', 'clip', 'scale', 'exp', 'fm', 'pwl'].includes(model)) {
      const f = p.f ?? 1
      function input(x) {
        if (model === 'pwl') return a * clamp(Math.min(x / p.rise, (p.fall - x) / (p.fall - 3)), 0, 1)
        if (model === 'exp')
          return a * (Math.exp(-Math.max(0, x - 4) / p.tf) - Math.exp(-Math.max(0, x - 0.1) / p.tr))
        if (model === 'fm')
          return Math.sin(twopi * p.carrier * x + p.index * Math.sin((twopi * p.mod * x) / 1000))
        return (p.offset ?? 0) + a * Math.sin(twopi * f * x)
      }
      const data = sample(0, t, 2000, input)
      curve('V(in)', data)
      if (model === 'measure') {
        out.band = [p.t1, p.t2]
        const samples = sample(p.t1, p.t2, 4096, input)
        const ys = samples.map((r) => r[1]),
          hi = Math.max(...ys),
          lo = Math.min(...ys)
        const avg = (fn) =>
          (ys.reduce((v, y) => v + fn(y), 0) - (fn(ys[0]) + fn(ys.at(-1))) / 2) / (ys.length - 1)
        const mean = avg((x) => x)
        const results = {
          AVG: mean,
          RMS: Math.sqrt(avg((x) => x * x)),
          PP: hi - lo,
          MIN: lo,
          MAX: hi,
          INTEG: mean * (p.t2 - p.t1) * 1e-3,
        }
        metrics.meas = m(item.op, results[item.op], item.op === 'INTEG' ? 'V·s' : 'V')
        metrics.cycles = m('测量周期数|Window cycles', f * (p.t2 - p.t1))
        metrics.length = m('测量时长|Window length', p.t2 - p.t1, 'ms')
      } else {
        let y = input(0)
        const filtered = data.map(([x, u], i) => {
          if (p.k != null) y = clamp(u * p.k, -(p.lim ?? Infinity), p.lim ?? Infinity)
          else if (i) {
            const prev = data[i - 1][1],
              dt = x - data[i - 1][0],
              k = (u - prev) / dt
            y = u - k * tau + (y - prev + k * tau) * Math.exp(-dt / tau)
          }
          return [x, y]
        })
        curve('V(out)', filtered)
        const values = filtered.map((a) => a[1])
        metrics.peak = voltage(Math.max(...values), '输出最大值|Output max')
        metrics.pp = voltage(Math.max(...values) - Math.min(...values), '输出峰峰值|Output p-p')
        if (p.k == null) metrics.tau = m('时间常数|Time constant', tau, 'ms')
        else metrics.gain = m('设定增益|Set gain', p.k, '×')
      }
    } else throw new Error('No plot for ' + model)
    if (!out.domain) out.domain = [series[0].points[0][0], series[0].points.at(-1)[0]]
    return out
  }
  function valueAt(points, x, step = false) {
    let a = 0,
      b = points.length - 1
    if (x <= points[a][0]) return points[a][1]
    if (x >= points[b][0]) return points[b][1]
    while (b - a > 1) {
      const i = (a + b) >> 1
      if (points[i][0] <= x) a = i
      else b = i
    }
    if (step) return points[a][1]
    return (
      points[a][1] + ((points[b][1] - points[a][1]) * (x - points[a][0])) / (points[b][0] - points[a][0])
    )
  }
  Q.scope = scope
  Q.valueAt = valueAt
})(globalThis.Quest)
