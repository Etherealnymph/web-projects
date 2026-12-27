/* A live driver's aid, with the same setpoint and notches as the physical
   controls. This panel never pauses the simulation or enables autopilot. */
window.DrivingAid = class {
  constructor() {
    this.panel = document.getElementById('assistance')
    this.dash = document.getElementById('dash')
    this.slider = document.getElementById('presetEffort')
    this.buttons = [...this.panel.querySelectorAll('[data-preset]')]
    this.switches = [...this.panel.querySelectorAll('#auxiliary button')]
    this.g = document.getElementById('speedPlot').getContext('2d')
    this.g.scale(2, 2)
  }
  toggle(open) {
    this.panel.hidden = !open
    this.dash.setAttribute('aria-expanded', String(open))
  }
  apply(t, index, power) {
    if (t.result) return
    const entry = index == null
    if (t.auto) {
      const n = entry ? Number(this.slider.value) : [0, Math.round(t.limit * 0.68), t.limit][index]
      t.cruise = Rail.clamp(n, 0, t.top)
    } else {
      const n = entry ? Number(this.slider.value) : [-8, 0, 8][index]
      if (t.open && n > 0) t.depart()
      if (!t.open) power(Rail.clamp(n, -8, 8))
    }
  }
  sync(t, other, text) {
    if (this.panel.hidden) return
    const profile = t.driverProfile()
    const grade = t.track.slope(t.d) * 1000
    text(
      'rideSlope',
      (grade > 0 ? '上坡 ' : grade < 0 ? '下坡 ' : '平坡 ') + Math.abs(grade).toFixed(1) + '‰',
    )
    const limit = t.limit,
      proposed = Math.round(profile.points[0].advised)
    text('advisoryLimit', limit)
    text('advisorySpeed', proposed)
    text('actualSpeed', Math.round(t.v * 3.6))
    const rect = t.nextRestriction
    text('nextLimit', rect ? rect.at + ' m 后限速 ' + rect.limit : '前方 1 km 限速不变')
    const next = profile.points.find((item) => item.kind !== t.kind)
    const kind = { field: '区间', bridge: '上桥', tunnel: '入隧', station: '站台' }
    text(
      'nextZone',
      next
        ? Math.round(next.delta) + ' m · ' + kind[next.kind]
        : t.remaining < 1280
          ? t.goal + '站'
          : '',
    )
    const eta = t.meetSeconds
    const crossing =
      eta === null ? '正通过' : eta < 1.5 ? '即将交会' : '约 ' + Math.ceil(eta) + ' 秒后交会'
    text('meetTrain', '对向  ' + other.fullName + '   ·   ' + crossing)
    text('presetKind', t.auto ? '目标速度' : '手动档位')
    const effort = Math.abs(t.effort)
    const value = t.auto
      ? t.cruise + ' km/h'
      : t.holdSpeed
        ? '定速 ' + Math.round(t.holdSpeed * 3.6) + ' km/h'
        : t.effort
          ? (t.effort > 0 ? '牵引 ' : '制动 ') + effort + ' 档'
          : '惰行'
    text('presetInfo', t.open && !t.auto ? '向右滑动发车' : value)
    const names = t.auto
      ? ['停车', '缓行', '按限速']
      : ['常用制动', '惰行', t.open ? '关门发车' : '牵引 8 档']
    for (const [i, node] of this.buttons.entries()) {
      if (node.textContent !== names[i]) node.textContent = names[i]
    }
    const s = this.slider
    if (Number(s.min) !== (t.auto ? 0 : -8)) s.min = t.auto ? 0 : -8
    if (Number(s.max) !== (t.auto ? t.top : 8)) s.max = t.auto ? t.top : 8
    const target = t.auto ? t.cruise : t.effort
    if (Number(s.value) !== target) s.value = target
    s.setAttribute('aria-valuetext', value)
    const modes = Instruments.values(t)
    for (const [i, btn] of this.switches.entries()) {
      const k = [3, 0, 1][i],
        label = Instruments.controls[k][1]
      const txt = (i === 0 && t.train.car === 'goods' ? '货场' : label) + ' ' + modes[k]
      if (btn.textContent !== txt) btn.textContent = txt
      btn.disabled = !i && !t.atPlatform
    }
    this.draw(t, profile)
  }
  draw(t, { span, points }) {
    const c = this.g,
      w = 340
    const top = Math.max(60, t.top) * 1.05
    const yFor = (v) => 77 - (69 * Math.max(0, v)) / top
    const stops = t.remaining >= 0 && t.remaining <= span
    const n = points.length - 1
    const sc = w / n
    c.fillStyle = '#0b1f27'
    c.fillRect(0, 0, w, 100)
    for (let i = 0; i < n; i++) {
      const shade = { bridge: '#163742', tunnel: '#262e42', station: '#263a35' }[points[i].kind]
      if (shade) {
        c.fillStyle = shade
        c.fillRect(i * sc, 0, sc + 0.25, 78)
      }
    }
    c.lineWidth = 0.75
    c.strokeStyle = '#71909752'
    c.beginPath()
    for (let i = 1; i <= 4; i++) {
      c.moveTo(0, 4 + 18.4 * i)
      c.lineTo(w, 4 + 18.4 * i)
      c.moveTo(i * 85, 0)
      c.lineTo(i * 85, 78)
    }
    c.stroke()
    c.lineWidth = 1.8
    for (const [property, col] of [
      ['limit', '#ffbd62'],
      ['advised', '#61dfbf'],
    ]) {
      c.strokeStyle = col
      c.beginPath()
      points.forEach((p, i) => {
        if (i > 0 && property === 'limit') c.lineTo(i * sc, yFor(points[i - 1].limit))
        c.lineTo(i * sc, yFor(p[property]) + (property === 'advised' ? 1 : 0))
      })
      c.stroke()
    }
    c.strokeStyle = '#f7e4c6'
    if (stops) {
      const x = (w * t.remaining) / span
      c.setLineDash([3.2, 2.8])
      c.beginPath()
      c.moveTo(x, 3)
      c.lineTo(x, 77)
      c.stroke()
      c.setLineDash([])
      c.fillStyle = '#fff2d4'
      c.font = 'bold 12px "Microsoft YaHei",sans-serif'
      c.textAlign = x > 245 ? 'right' : 'left'
      c.fillText(t.goal, x + (x > 245 ? -6 : 6), 15, 92)
    }
    c.fillStyle = '#d5e3e4'
    c.font = '13px "Segoe UI",sans-serif'
    for (const f of [0, 0.5, 1]) {
      c.textAlign = f === 0 ? 'left' : f === 1 ? 'right' : 'center'
      c.fillText(
        f ? Math.round(span * f) + ' m' : '现在',
        f * w + (f === 0 ? 5 : f === 1 ? -5 : 0),
        92,
      )
    }
    c.fillStyle = t.v * 3.6 > t.limit + 2 ? '#ff9673' : '#fff'
    c.beginPath()
    c.arc(4.3, yFor(t.v * 3.6), 3.66, 0, Math.PI * 2)
    c.fill()
  }
}
