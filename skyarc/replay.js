/* Replay saved telemetry without running the simulator or network requests. */
window.FlightLog = (() => {
  const { $, clamp } = Kit
  const modal = $('replay'),
    map = $('trackMap'),
    ctx = map.getContext('2d')
  const profile = $('profile'),
    pen = profile.getContext('2d'),
    scrub = $('scrub')
  const base = document.createElement('canvas')
  base.width = map.width
  base.height = map.height
  const clock = (seconds) => {
    const whole = Math.floor(seconds),
      minutes = Math.floor(whole / 60),
      h = Math.floor(minutes / 60)
    return [h, minutes % 60, whole % 60].map((n) => String(n).padStart(2, '0')).join(':')
  }
  let record,
    projection,
    start,
    span,
    timer = 0,
    cursor = 0,
    height = 0
  const plane = new Path2D(
    'M0 -17L4 -3L16 5L16 9L3 5L2 12L6 15L6 17L0 15L-6 17L-6 15L-2 12L-3 5L-16 9L-16 5L-4 -3Z',
  )
  const light = () => document.documentElement.dataset.theme === 'light'
  function routeBase() {
    const frame = Air.frameRoute(record.trail, map.height / map.width)
    projection = Globe.chart(
      base,
      base.getContext('2d'),
      frame.centre,
      frame.zoom,
      null,
      null,
      record.trail,
      null,
      !light(),
    )
  }
  function paint(ratio) {
    cursor = clamp(ratio, 0, 1)
    scrub.value = cursor * 1000
    const time = start + cursor * span,
      trail = record.trail,
      p = Air.replayAt(trail, time)
    $('trackTime').textContent = clock(time) + ' / ' + clock(start + span)
    $('trackData').textContent =
      '高度 ' +
      Math.round(p.alt) +
      ' m　空速 ' +
      Math.round(p.speed * 3.6) +
      ' km/h　航程 ' +
      (p.distance / 1000).toFixed(1) +
      ' km'
    const x = projection.x,
      y = projection.y
    ctx.drawImage(base, 0, 0)
    ctx.strokeStyle = light() ? '#005e91' : '#78f1e0'
    ctx.lineWidth = 4
    ctx.beginPath()
    let last = null
    for (const a of trail) {
      if (a.time > time) break
      const u = x(a.lon)
      if (last === null || Math.abs(last - u) > map.width * 0.72) ctx.moveTo(u, y(a.lat))
      else ctx.lineTo(u, y(a.lat))
      last = u
    }
    if (last !== null && Math.abs(last - x(p.lon)) < map.width * 0.72) ctx.lineTo(x(p.lon), y(p.lat))
    ctx.stroke()
    ctx.save()
    ctx.translate(x(p.lon), y(p.lat))
    ctx.rotate(p.heading)
    ctx.lineWidth = 5
    ctx.strokeStyle = '#112a43'
    ctx.stroke(plane)
    ctx.fillStyle = 'white'
    ctx.fill(plane)
    ctx.restore()
    const w = profile.width,
      h = profile.height,
      bottom = h - 8
    const toY = (alt) => bottom - ((bottom - 12) * alt) / height
    const toX = (t) => 8 + ((w - 16) * (t - start)) / span
    pen.clearRect(0, 0, w, h)
    pen.beginPath()
    for (let i = 0; i <= 4; i++) {
      const py = toY((height * i) / 4)
      pen.moveTo(0, py)
      pen.lineTo(w, py)
    }
    pen.strokeStyle = light() ? '#bdd1df' : '#49719566'
    pen.lineWidth = 1.5
    pen.stroke()
    pen.beginPath()
    for (const a of trail) pen.lineTo(toX(a.time), toY(a.alt))
    pen.lineWidth = 3
    pen.strokeStyle = ctx.strokeStyle
    pen.stroke()
    pen.lineTo(w - 8, bottom)
    pen.lineTo(8, bottom)
    pen.closePath()
    pen.fillStyle = light() ? '#00619924' : '#78f1e024'
    pen.fill()
    pen.beginPath()
    pen.moveTo(toX(time), 0)
    pen.lineTo(toX(time), h)
    pen.fillStyle = pen.strokeStyle = light() ? '#ae3900' : '#ff9a66'
    pen.lineWidth = 2
    pen.stroke()
    pen.beginPath()
    pen.arc(toX(time), toY(p.alt), 6, 0, 7)
    pen.fill()
  }
  function stop() {
    cancelAnimationFrame(timer)
    timer = 0
    $('rollTape').textContent = cursor >= 1 ? '重播' : '播放'
  }
  function toggle() {
    if (timer) return stop()
    if (cursor >= 1) cursor = 0
    let prev = performance.now()
    function animate(now) {
      paint(cursor + Math.min(now - prev, 125) / 18000)
      prev = now
      if (cursor >= 1) stop()
      else timer = requestAnimationFrame(animate)
    }
    $('rollTape').textContent = '暂停'
    timer = requestAnimationFrame(animate)
  }
  function open(entry) {
    if (!entry?.trail?.length) return
    record = entry
    start = entry.trail[0].time
    span = Math.max(0.01, entry.trail.at(-1).time - start)
    height = Math.max(1, ...entry.trail.map((p) => p.alt))
    $('trackTitle').textContent = entry.title
    $('peak').textContent = '高度剖面　最高 ' + Math.max(...entry.trail.map((p) => p.alt)) + ' m'
    routeBase()
    paint(1)
    stop()
    modal.showModal()
  }
  function seek(e) {
    const r = profile.getBoundingClientRect()
    paint((((e.clientX - r.x) / r.width) * profile.width - 8) / (profile.width - 16))
    stop()
  }
  profile.onpointerdown = (e) => {
    profile.setPointerCapture(e.pointerId)
    seek(e)
  }
  profile.onpointermove = (e) => {
    if (profile.hasPointerCapture(e.pointerId)) seek(e)
  }
  scrub.oninput = () => {
    paint(+scrub.value / 1000)
    stop()
  }
  $('rollTape').onclick = toggle
  modal.addEventListener('close', stop)
  addEventListener('settingschange', () => {
    if (modal.open) {
      routeBase()
      paint(cursor)
    }
  })
  return { open }
})()
