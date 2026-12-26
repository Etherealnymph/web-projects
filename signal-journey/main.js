;(() => {
  const { $, clamp, fx, controls, display } = Kit,
    { stages, items, Link } = Trace
  let sim,
    view,
    id = 0,
    last = 0,
    elapsed = 0,
    yaw = 0,
    pitch = 0,
    drag = null,
    dragtime = 0,
    start = false,
    until = 0,
    warp = 0,
    focus = true
  let scores = [0, 0, 0, 0]
  try {
    scores = JSON.parse(localStorage.getItem('signal-journey.best')) || scores
  } catch {}
  const cam = new THREE.PerspectiveCamera(72, 1, 0.055, 355)
  const canvas = $('world'),
    screen = display(canvas, cam),
    wave = $('wave'),
    ctx = wave.getContext('2d')
  if (!screen) return
  const marks = {
    C: 'M2 13h13m0-9v18m9-18v18m0-9h14',
    A: 'M8 3v20l22-10zM2 8h6M2 18h6M30 13h8M11 8h5m-2.5-2.5v5M11 18h5',
    R: 'M2 13h5l3-6 5 12 5-12 5 12 5-12 3 6h5',
    L: 'M1 15h4a4 6 0 0 1 8 0a4 6 0 0 1 8 0a4 6 0 0 1 8 0h9',
    FB: 'M2 13h36M10 6h20v14H10zM16 7v12m8-12v12',
    TVS: 'M20 2 8 6v8q1 6 12 10 11-4 12-10V6zM14 13l4 4 8-9',
    M: 'M3 13h9m0-7v14m4-16v18m0-13h12V2m-12 16h12v6M21 15l-4 3 4 3',
    ADC: 'M2 17h7v-4h7V8h7V3h6M2 13q4-18 9-6M22 20h15m-4-4 4 4-4 4',
    DAC: 'M2 6h5v4h5v4h5v5h4M22 14q3-14 8 0t8-1',
    PLL: 'M2 13h5a10 10 0 1 0 20 0 10 10 0 1 0-20 0M27 13h11M10 13q4-10 7 0t7 0',
    MIX: 'M2 13h8a10 10 0 1 0 20 0 10 10 0 1 0-20 0M30 13h8M13 6l14 14M13 20 27 6',
    BIAS: 'M2 13h13m0-10v20m7-15v10m0-5h16',
    MIR: 'M3 4h9v18H3m9-9h16m0 0V4h9m-9 9v9h9',
  }
  for (let item of ['AC', 'CF']) marks[item] = marks.C
  for (let item of ['LNA', 'PA', 'CMP']) marks[item] = marks.A
  marks.D = marks.R
  function note(msg, t = 2.4) {
    $('messages').textContent = msg
    until = elapsed + t
  }
  function icon(k) {
    return '<svg viewBox="0 0 40 26" aria-hidden="true"><path d="' + marks[k] + '"/></svg>'
  }
  const active = () => !document.querySelector('dialog[open]') && sim?.status === 'active'
  const keys = controls(canvas, {
    active,
    press: (key) => {
      start = true
      if (key === 'Escape') pause()
      if (key === 'KeyE') place(null, sim.selected, view.pointer)
      if (key === 'Enter') sim.gate()
      if (key === 'KeyZ') sim.undo()
      if (key === 'KeyX') sim.remove()
      if (key === 'KeyQ') sim.adjust('width')
      if (key === 'KeyV') sim.adjust('layer')
      if (key === 'KeyB') sim.adjust('route')
      if (key === 'BracketLeft') sim.tune(-1)
      if (key === 'BracketRight') sim.tune(1)
      if (key === 'KeyH') guide()
      if (key.startsWith('Digit')) select(Number(key.slice(-1)) - 1)
      refresh()
    },
    look: (dx, dy) => {
      dragtime = 0.84
      yaw = clamp(yaw - dx * 0.0043, -2.88, 2.88)
      pitch = clamp(pitch - dy * 0.004, -1.1, 1.24)
    },
  })
  canvas.addEventListener('pointerdown', (e) => {
    drag = [e.clientX, e.clientY]
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!drag && active() && e.pointerType === 'mouse') view.aim(e)
  })
  canvas.addEventListener('pointerleave', () => view.aim())
  canvas.addEventListener('pointercancel', () => {
    drag = null
    view.aim()
  })
  canvas.addEventListener('pointerup', (e) => {
    if (drag && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 6 && active() && e.button === 0) {
      const part = view.pick(e)
      if (part) select(sim.stage.parts.indexOf(part))
      else place(e)
    }
    drag = null
  })
  const tray = $('tray'),
    parts = $('inventory'),
    prev = $('prevParts'),
    next = $('nextParts')
  function pageState() {
    prev.disabled = parts.scrollLeft < 1
    next.disabled = parts.scrollWidth - parts.scrollLeft - parts.clientWidth < 1
  }
  function layoutParts() {
    // Compare to the full tray to avoid toggling visibility as arrows take up space.
    prev.hidden = next.hidden = parts.scrollWidth <= tray.clientWidth + 1
    pageState()
  }
  function scrollParts(direction) {
    const step = parts.children[1].offsetLeft - parts.children[0].offsetLeft
    const count = Math.max(1, Math.floor((parts.clientWidth + 1) / step))
    parts.scrollBy({ left: direction * step * count, behavior: prefs.calm ? 'instant' : 'smooth' })
  }
  prev.onclick = () => scrollParts(-1)
  next.onclick = () => scrollParts(1)
  parts.addEventListener('scroll', pageState, { passive: true })
  const layout = new ResizeObserver(layoutParts)
  layout.observe(tray)
  layout.observe(parts)
  function select(i) {
    if (i < 0 || i >= sim.stage.parts.length) return
    sim.choice = i
    refresh()
    note(items[sim.selected][4], 3)
    const selected = $('inventory').children[i]
    if (
      selected.offsetLeft + selected.offsetWidth > parts.clientWidth + parts.scrollLeft ||
      parts.scrollLeft > selected.offsetLeft
    )
      selected.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  function place(pointer, key = sim.selected, preview = null) {
    if (!active()) return
    const target = pointer ? view.aim(pointer) : preview
    start = true
    sim.place(key, target?.offset, target?.side)
    refresh()
  }
  function configure() {
    const dev = sim.stage.parts.map((key, i) => {
      const button = document.createElement('button')
      button.title = items[key][4]
      button.setAttribute('aria-label', i + 1 + ' ' + items[key][0])
      button.innerHTML =
        '<small>' + (i + 1) + '</small>' + icon(key) + '<span>' + items[key][0] + '</span><i></i>'
      button.onclick = () => select(i)
      button.ondblclick = () => place()
      button.draggable = true
      button.ondragstart = (e) => e.dataTransfer.setData('text/plain', key)
      return button
    })
    parts.replaceChildren(...dev)
    parts.scrollLeft = 0
    layoutParts()
    const ops = [
      ['width', '线宽'],
      ['space', '间距'],
      ['layer', '过孔'],
      ['route', '路径'],
    ]
    if (id === 1) ops.push(['balance', '差分'], ['branch', '出口'])
    $('traces').replaceChildren(
      ...ops.map(([k, label]) => {
        const b = document.createElement('button')
        b.dataset.action = k
        b.innerHTML = label + '<b></b>'
        b.onclick = () => {
          sim.adjust(k)
          refresh()
        }
        return b
      }),
    )
  }
  canvas.ondragover = (e) => {
    e.preventDefault()
    view.aim(e)
  }
  canvas.ondrop = (e) => {
    e.preventDefault()
    const key = e.dataTransfer.getData('text/plain')
    if (!active() || !sim.stage.parts.includes(key)) return
    place(e, key)
  }
  function refresh() {
    const k = sim.selected,
      v = sim.val(k),
      data = items[k]
    $('name').textContent = data[0] + ' · ' + k
    $('mode').textContent = sim.devices[k]
      ? '已接入 ' + Math.round(sim.devices[k].z) + ' m · 再次放置可移位'
      : '选好参数，点击前方走线接入'
    $('value').textContent = v + ' ' + data[1]
    $('less').disabled = $('more').disabled = data[2].length < 2
    $('remove').disabled = !sim.devices[k]
    $('build').firstChild.textContent = sim.devices[k] ? '移位 ' : '放置 '
    for (const [i, b] of [...$('inventory').children].entries()) {
      b.classList.toggle('installed', !!sim.devices[sim.stage.parts[i]])
      b.setAttribute('aria-pressed', i === sim.choice)
    }
    const labels = {
      width: sim.track.name,
      space: [0.4, 0.8, 1.6][sim.space] + ' mm',
      layer: sim.layer ? '内层' : '表层',
      route: sim.route ? '绕行' : '直达',
      balance: [8, 4, 0][sim.imbalance] + '%',
      branch: sim.branch ? '射频' : '数字',
    }
    for (const b of $('traces').children) b.lastChild.textContent = labels[b.dataset.action]
    $('destination').textContent = '前往' + sim.goal
  }
  function change(index) {
    document.querySelectorAll('dialog[open]').forEach((d) => d.close())
    keys.clear()
    view?.destroy()
    id = index
    sim = new Link(id)
    view = SignalView(sim, cam, screen)
    yaw = pitch = warp = 0
    start = false
    elapsed = 0
    dragtime = 0
    $('retry').hidden = false
    $('messages').textContent = ''
    $('arrival').hidden = true
    $('domain').textContent = '0' + (id + 1) + ' · ' + stages[id].domain
    $('channel').textContent = stages[id].from
    $('steps').replaceChildren(
      ...stages.flatMap((stage, i) => {
        const button = document.createElement('button')
        button.innerHTML = '<span>0' + (i + 1) + '</span>' + stage.name
        button.title = stage.name
        if (i === id) button.setAttribute('aria-current', 'step')
        button.onclick = () => {
          if (i !== id) change(i)
        }
        return i ? [document.createElement('i'), button] : [button]
      }),
    )
    configure()
    refresh()
    drawHud()
    canvas.focus()
    last = performance.now()
  }
  function pause() {
    if (!active()) return
    keys.clear()
    $('menuTitle').textContent = sim.stage.name + ' · 暂停'
    $('report').textContent = sim.stage.brief
    $('retry').hidden = false
    $('resume').textContent = '继续'
    $('menu').showModal()
  }
  function guide() {
    $('title').textContent = sim.stage.name
    $('summary').textContent = sim.stage.brief + '　就地滤噪已完成 ' + sim.bonus / 120 + ' / 2。'
    $('checklist').innerHTML = sim.read.checks
      .map(
        ([ok, help, name]) =>
          '<li class="' + (ok ? 'ok' : '') + '">' + (ok ? '✓ ' + name : '○ ' + help) + '</li>',
      )
      .join('')
    $('book').replaceChildren(
      ...sim.stage.parts.map((k, i) => {
        const button = document.createElement('button')
        button.innerHTML = '<b>' + k + ' · ' + items[k][0] + '</b><p>' + items[k][4] + '</p>'
        button.onclick = () => {
          $('guide').close()
          select(i)
        }
        return button
      }),
    )
    keys.clear()
    $('guide').showModal()
  }

  function chapters() {
    $('levels').replaceChildren(
      ...stages.map((stage, i) => {
        const b = document.createElement('button')
        b.innerHTML =
          '<span>0' +
          (i + 1) +
          '　' +
          stage.name +
          '</span><span>' +
          (scores[i] || '练习') +
          (scores[i] ? ' 分' : '') +
          '</span>'
        b.onclick = () => change(i)
        return b
      }),
    )
    keys.clear()
    $('chapters').showModal()
  }
  function finish() {
    const won = sim.status === 'win'
    keys.clear()
    warp = 0
    if (won) {
      scores[id] = Math.max(sim.score, scores[id])
      try {
        localStorage.setItem('signal-journey.best', JSON.stringify(scores))
      } catch {}
    }
    $('menuTitle').textContent = won
      ? id === 3
        ? '信号已抵达 · 链路闭合'
        : sim.goal + ' · 通过'
      : '信号丢失'
    $('report').textContent = won
      ? '就地滤噪 ' +
        sim.bonus / 120 +
        '/2　完整性 ' +
        Math.ceil(sim.energy) +
        '%　信噪比 ' +
        sim.read.snr.toFixed(1) +
        ' dB　用时 ' +
        sim.t.toFixed(1) +
        ' 秒　本段 ' +
        sim.score +
        ' 分' +
        (id === 3 ? '　合计最高分 ' + scores.reduce((a, b) => a + b, 0) : '')
      : '尝试先放置匹配电阻抵消反射，再抑制噪声，避开串扰峰值。'
    $('resume').textContent = won
      ? id === 3
        ? '重新出发'
        : '下一段 · ' + stages[id + 1].name
      : '再试一次'
    $('retry').hidden = !won
    $('menu').showModal()
  }
  function drawHud() {
    const v = sim.read,
      phase = elapsed,
      style = getComputedStyle(document.documentElement),
      color = style.getPropertyValue('--brand')
    const y = (x) => 62 - 46 * clamp(x, -1.25, 1.25)
    ctx.clearRect(0, 0, 496, 124)
    ctx.strokeStyle = style.getPropertyValue('--edge')
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let i = 0; i <= 500; i += 31) {
      ctx.moveTo(i, 0)
      ctx.lineTo(i, 124)
    }
    for (let i = 0; i <= 124; i += 31) {
      ctx.moveTo(0, i)
      ctx.lineTo(496, i)
    }
    ctx.stroke()
    for (let j = 0; j < 2; j++) {
      ctx.beginPath()
      ctx.strokeStyle = j ? color : '#f5a34b'
      ctx.lineWidth = j ? 3.6 : 1.6
      for (let i = 0; i < 496; i++) {
        const a = i * 0.048 - phase * 3.4
        const noisy =
          Math.sin(a * 17) * v.hf * 4.6 +
          Math.sin(a * 5.6) * v.ripple * 12 +
          Math.sin(a * 32) * v.noise * 0.66
        let x = clamp(v.signal * 1.89, 0.105, 0.88) * Math.sin(a)
        if (id === 1 && sim.part('ADC') && !sim.branch)
          x = v.logic ? Math.sign(Math.sin(a)) * 0.68 : -0.68
        if (id === 2 && !sim.part('DAC')) x = Math.sign(Math.sin(a)) * 0.64
        if (v.oscil) x += Math.sin(a * 7) * 0.56
        const yy = y(j ? x + noisy : noisy * 1.5)
        if (!i) ctx.moveTo(i, yy)
        else ctx.lineTo(i, yy)
      }
      ctx.stroke()
    }
    $('meters').textContent = Math.max(0, Math.ceil(sim.stage.length - 3 - sim.z)) + ' m'
    $('snr').textContent = v.snr.toFixed(1) + ' dB'
    $('hp').textContent = Math.ceil(sim.energy) + '%'
    $('life').value = sim.energy
    $('progress').firstElementChild.style.width =
      Math.min(100, (100 * sim.z) / (sim.stage.length - 3)) + '%'
    const next = sim.probes.find((p) => !p.passed && p.z >= sim.z - 3 && p.z - sim.z < 18)
    $('tips').textContent =
      next && !sim.localFilter(next.z)
        ? '加分点 ' + Math.round(next.z) + ' m · 就近放电容或磁珠'
        : v.hint ||
          (sim.end
            ? id === 2
              ? '等待绿色接收窗口'
              : '已满足全部条件，验证链路'
            : '沿光带前行，到达判决门')
    $('voltage').textContent = Math.round(v.signal * 1000) + ' mV'
    $('delay').textContent =
      id === 1
        ? '判决 ' + v.logic
        : id === 2
          ? v.rf
            ? v.rf.toFixed(2) + ' GHz'
            : 'LC 未接'
          : v.delay.toFixed(1) + ' ns'
    $('reflection').textContent = id === 2 ? (v.locked ? '锁定' : '未锁定') : 'Γ ' + v.gamma.toFixed(2)
    $('arrival').hidden = !sim.end || sim.status !== 'active'
    $('timeWindow').hidden = id !== 2
    $('timeWindow').firstElementChild.style.left = sim.window * 100 + '%'
    $('verify').textContent = id === 2 ? (sim.open ? '发射 · 窗口开启' : '等待窗口') : '验证链路 ↗'
    $('pursuit').hidden = !v.echo || sim.z <= 8 || sim.z - sim.reflection > 43
    $('pursuit').textContent = '反射追击　' + Math.max(0, Math.round(sim.z - sim.reflection)) + ' m'
  }
  $('resume').onclick = () => {
    if (sim.status === 'active') $('menu').close()
    else change(sim.status === 'lost' ? id : (id + 1) % 4)
  }
  $('menu').oncancel = (e) => {
    if (sim.status !== 'active') e.preventDefault()
  }
  $('build').onclick = () => place()
  $('remove').onclick = () => {
    sim.remove()
    refresh()
  }
  $('less').onclick = () => {
    sim.tune(-1)
    refresh()
  }
  $('more').onclick = () => {
    sim.tune(1)
    refresh()
  }
  $('verify').onclick = () => sim.gate()
  $('pause').onclick = pause
  $('routeBook').onclick = $('map').onclick = chapters
  $('retry').onclick = () => change(id)
  $('details').onclick = guide
  document
    .querySelectorAll('[data-close]')
    .forEach((b) => (b.onclick = () => b.closest('dialog').close()))
  addEventListener('blur', () => {
    if (start) pause()
  })
  addEventListener('settingschange', drawHud)
  prefs.dialog.addEventListener('close', () => keys.clear())
  function frame(now) {
    requestAnimationFrame(frame)
    const raw = Math.max(0.001, (now - last) / 1000),
      dt = Math.min(raw, 0.08)
    last = now
    if (document.querySelector('dialog[open]')) return
    const { has, axis, stick } = keys
    elapsed += dt
    const forward = axis('KeyW', 'KeyS') + axis('ArrowUp', 'ArrowDown') - stick.y,
      side = axis('KeyD', 'KeyA') + axis('ArrowRight', 'ArrowLeft') + stick.x
    if (forward || side) start = true
    if (start) sim.step(dt, { forward, side, jump: has('Space'), fast: has('ShiftLeft') })
    else {
      sim.read = sim.measure(elapsed)
    }
    for (const e of sim.events.splice(0)) {
      note(e.msg)
      refresh()
      if (e.type === 'place') fx(1070, 0.17, 0.26, false, 323)
      else if (e.type === 'sample') fx(1510, 0.22, 0.28, false, 600)
      else if (e.type === 'harm') fx(430, 0.32, 0.31, true)
      else if (e.type === 'lost' || e.type === 'win') {
        fx(960, 0.61, 0.36, e.type === 'lost', e.type === 'win' ? 1640 : 60)
        if (e.type === 'win' && id === 2 && !prefs.calm) warp = 0.001
        else finish()
      } else fx(660, 0.061, 0.15)
    }
    if (warp > 0) {
      warp += dt * 0.69
      if (warp >= 1) finish()
    }
    if (elapsed > until) $('messages').textContent = ''
    dragtime -= dt
    if (dragtime <= 0 && !drag) {
      yaw *= Math.exp(-dt * 4)
      pitch *= Math.exp(-dt * 4)
    }
    screen.frame(raw)
    view.draw(dt, yaw, pitch, elapsed, warp)
    drawHud()
  }
  change(0)
  requestAnimationFrame(frame)
})()
