/* Printed markings for the fitted driving stand. Static castings, key faces
   and the live instruments are separate textures. All measurements are in
   logical screen pixels, also used by the keyboard and touch targets. */
window.StandArt = (() => {
  const { clamp } = Rail
  const pi = Math.PI
  function gradient(g, x, y, w, h, colours) {
    const a = g.createLinearGradient(x, y, x + w, y + h)
    colours.forEach((c, i) => a.addColorStop(i / (colours.length - 1), c))
    return a
  }
  function box(g, x, y, w, h, r, col, edge = null, weight = 1) {
    g.beginPath()
    g.roundRect(x, y, w, h, Math.max(0, r))
    g.fillStyle = col
    g.fill()
    if (edge) {
      g.strokeStyle = edge
      g.lineWidth = weight
      g.stroke()
    }
  }
  function dot(g, x, y, r, col, edge = null, sw = 1) {
    g.beginPath()
    g.arc(x, y, r, 0, pi * 2)
    g.fillStyle = col
    g.fill()
    if (edge) {
      g.strokeStyle = edge
      g.lineWidth = sw
      g.stroke()
    }
  }
  function label(g, t, x, y, size, tint, align = 'center', w = 999, weight = 700) {
    g.font = weight + ' ' + size + 'px "Segoe UI","Microsoft YaHei",sans-serif'
    g.fillStyle = tint
    g.textAlign = align
    g.textBaseline = 'middle'
    g.fillText(t, x, y, w)
  }
  function screw(g, x, y, r = 3.5) {
    dot(g, x, y + 1, r + 1, '#07111255', '#ffffff12')
    dot(
      g,
      x,
      y,
      r,
      gradient(g, x - r, y - r, r * 2, r * 2, ['#dadecf', '#47535a', '#83908e']),
      '#182123',
    )
    g.save()
    g.translate(x, y)
    g.rotate((x * 17 + y * 19) % pi)
    g.fillStyle = '#1c2123'
    g.fillRect(-r * 0.71, -0.59, r * 1.42, 1.18)
    g.restore()
  }
  function metal(g, layout, classic) {
    const { w, h, lever: b, display: d, pads } = layout
    const r = Rail.rng(874)
    const dark = classic ? '#11211f' : '#162432'
    box(
      g,
      -1,
      0,
      w + 2,
      h + 10,
      5,
      gradient(
        g,
        0,
        0,
        0,
        h,
        classic
          ? ['#43544c', '#2a3f38', '#23332e', '#151f1d']
          : ['#647a89', '#415462', '#253545', '#152433'],
      ),
    )
    box(g, 0, 0, w, 11, 0, gradient(g, 0, 0, 0, 11, ['#0c1214', '#344243', '#101719', '#090e11']))
    box(g, 0, 11, w, 2, 0, classic ? '#b69256' : '#99abb0')
    for (let i = 0; i < w * h * 0.054; i++) {
      g.fillStyle = i % 2 ? '#00000020' : '#ffffff13'
      g.fillRect(r() * w, 14 + r() * h, 0.5 + r() * 0.9, 0.6)
    }
    const inset = (p, pad = 5) => {
      const { x, y, w, h } = p
      box(g, x - pad, y - pad + 1, w + 2 * pad, h + 2 * pad, 6, '#070d11', '#fff3', 1.5)
      box(
        g,
        x - pad + 1,
        y - pad + 1,
        w + 2 * pad - 2,
        h + 2 * pad - 2,
        5,
        gradient(g, x, y, 0, h, [dark, '#091317', '#1d262a']),
        '#050909',
      )
    }
    for (const p of pads) inset(p, 4)
    inset(d, 5)
    inset(b, 4)
    const { x, y, w: width, h: height } = b
    const midX = x + width * 0.416,
      middleY = y + height * 0.5
    box(
      g,
      x,
      y,
      width,
      height,
      5,
      gradient(
        g,
        x,
        0,
        width,
        0,
        classic ? ['#465047', '#273932', '#32443c'] : ['#495b67', '#2a3846', '#344553'],
      ),
    )
    const extent = layout.travel
    const slot = width * 0.245
    box(
      g,
      midX - slot * 0.5,
      middleY - extent - 7,
      slot,
      2 * extent + 14,
      7,
      '#050a0a',
      '#788789',
      1.5,
    )
    for (let i = 0; i < 2; i++)
      box(
        g,
        midX - slot * (0.47 - i * 0.9),
        middleY - extent - 4,
        1.4,
        extent * 2 + 8,
        1,
        '#e2ebea88',
      )
    for (let i = -8; i <= 8; i++) {
      const a = middleY - (i / 8) * extent
      const t = i === 0 ? '#ffe09a' : i > 0 ? '#88ecd2' : '#ff9c72'
      box(
        g,
        x + width * 0.599,
        a - 1,
        width * (i % 2 === 0 ? 0.093 : 0.045),
        i % 2 === 0 ? 2 : 1,
        1,
        t,
      )
      box(g, midX + slot * 0.46 - 2, a - 1.4, 3.2, 2.8, 0.65, '#1e2e30')
      if (i % 4 === 0)
        label(g, i === 0 ? '0' : Math.abs(i), x + width * 0.805, a, clamp(width * 0.101, 11, 17), t)
    }
    const fs = clamp(height * 0.079, 10, 16)
    label(g, '▲  牵引', x + width * 0.5, y + fs * 0.85, fs, '#b2f5e3', 'center', width * 0.68)
    label(
      g,
      '▼  制动',
      x + width * 0.5,
      y + height - fs * 0.85,
      fs,
      '#ffb192',
      'center',
      width * 0.68,
    )
    for (const xx of [x + 6, x + width - 6])
      for (const yy of [y + 6, y + height - 6]) screw(g, xx, yy, 2.45)
    for (const xx of [d.x - 10, d.x + d.w + 10])
      for (const yy of [d.y + 2, d.y + d.h - 2]) screw(g, xx, yy, 2.82)
    if (layout.outer > 14)
      for (const xx of [layout.outer * 0.36, w - layout.outer * 0.36])
        for (const yy of [25, h - 12]) screw(g, xx, yy, 3.52)
  }
  const palettes = {
    dark: ['#49555c', '#344248', '#242f35', '#10171c'],
    green: ['#358471', '#246051', '#204840', '#0d2525'],
    brake: ['#c9573b', '#99331f', '#76251e', '#441717'],
    amber: ['#a97c40', '#76532c', '#573b24', '#352512'],
    blue: ['#446d8c', '#30536c', '#203c53', '#112630'],
    warm: ['#505749', '#3b4439', '#2a332d', '#161f1c'],
  }
  function button(g, b, key, down, focus, classic) {
    const { x, y, w, h } = b
    const [id, caption, kbd, tone, on] = key
    const gap = Math.max(1.1, Math.min(w, h) * 0.042)
    const a = w - 2 * gap,
      d = h - 2 * gap
    const rise = down ? 1 : clamp(d * 0.106, 2.3, 5.3)
    const k = clamp(Math.min(a, d) * 0.102, 2, 8)
    const c = palettes[tone] || (classic ? palettes.warm : palettes.dark)
    const top = y + gap + clamp(d * 0.106, 2.3, 5.3) - rise,
      x0 = x + gap
    box(g, x0 - 1, y + gap - 1, a + 2, d + 2, k + 0.5, '#03090b', '#354445')
    box(g, x0, top, a, d - rise + rise, k, c[3])
    const face = d - clamp(d * 0.106, 2.3, 5.3)
    box(
      g,
      x0,
      top,
      a,
      face,
      k,
      gradient(g, 0, top, 0, face, down ? [c[2], c[1]] : c.slice(0, 3)),
      focus ? '#fff6c6' : down ? '#7de2c5' : '#ffffff32',
      focus ? 2 : 1,
    )
    box(g, x0 + k * 0.76, top + 0.3, a - 1.5 * k, 1.1, 0.56, down ? '#0004' : '#ffffff3b')
    const small = d < 42 || w < 57,
      tight = d < 35
    const textSize = clamp(Math.min(a * 0.31, face * 0.42), 11, Math.min(22, 15 + w * 0.052))
    const led = clamp(w * 0.137, 6, 17)
    let line = top + face * 0.6
    if (on) {
      g.save()
      g.shadowBlur = 6
      g.shadowColor = tone === 'brake' ? '#ff9c66' : '#50f5c7'
      box(
        g,
        x0 + a * 0.104,
        top + face * 0.157,
        led,
        2.7,
        1.35,
        tone === 'brake' ? '#ffb69e' : '#69ffcf',
      )
      g.restore()
    } else
      box(g, x0 + a * 0.104, top + face * 0.157, led, 2.45, 1.25, '#060b0d91', '#ffffff18', 0.65)
    const size = clamp(face * 0.205, 9, 13)
    label(
      g,
      kbd,
      x0 + a * 0.911,
      top + Math.max(6.4, face * 0.206),
      size,
      on ? '#b0fce3' : '#d0d9d4',
      'right',
      a * 0.475,
      600,
    )
    line = top + face * (small ? 0.657 : 0.62)
    label(g, caption, x0 + a * 0.5, line + 0.8, textSize, '#000a', 'center', a * 0.88)
    label(
      g,
      caption,
      x0 + a * 0.5,
      line - 0.45,
      textSize,
      tone === 'amber' ? '#fff0ca' : '#f4f7f3',
      'center',
      a * 0.88,
    )
    if (tight && down) box(g, x0 + 2, top + face - 2, a - 4, 1, 1, '#fff9')
  }
  function arc(g, r, a, b, width, col) {
    g.beginPath()
    g.strokeStyle = col
    g.lineWidth = width
    g.arc(0, 0, r, a, b)
    g.stroke()
  }
  function speedometer(g, t, cx, cy, r, classic) {
    const kph = Math.round(t.v * 3.6),
      end = t.top > 240 ? 400 : t.top > 120 ? 240 : 120
    const hot = t.emergency || t.v * 3.6 > t.limit + 1.4
    const span = pi * 1.491,
      start = pi * 0.755
    g.save()
    g.translate(cx, cy)
    const edge = classic
      ? ['#f1d799', '#9f6e3c', '#f9e2ab', '#604024']
      : ['#7f9aaa', '#26343e', '#537184', '#1b2833']
    dot(g, 0, 0, r, gradient(g, -r, -r, r * 1.9, r * 1.9, edge), '#030709', 1.4)
    const glass = g.createRadialGradient(-0.14 * r, -0.241 * r, r * 0.092, 0, 0, r * 0.93)
    glass.addColorStop(0, classic ? '#fff4d8' : '#193347')
    glass.addColorStop(0.82, classic ? '#e2cda0' : '#0e2334')
    glass.addColorStop(1, classic ? '#978158' : '#050f1c')
    dot(g, 0, 0, r * 0.933, glass, '#070909', r * 0.029)
    const ink = classic ? '#322c20' : '#d0e7ef'
    const steps = end === 400 ? 40 : 48
    arc(g, r * 0.819, start, start + span, r * 0.047, classic ? '#ac9264' : '#334856')
    arc(
      g,
      r * 0.819,
      start + (span * t.limit) / end,
      start + span,
      r * 0.063,
      classic ? '#a13720' : '#ee775d',
    )
    if (!classic && kph)
      arc(g, r * 0.819, start, start + (span * kph) / end, r * 0.053, hot ? '#ff7848' : '#6be7c0')
    for (let i = 0; i <= steps; i++) {
      const a = start + (span * i) / steps,
        big = i % 4 === 0
      const length = big ? 0.112 : 0.058
      g.beginPath()
      g.moveTo(r * 0.803 * Math.cos(a), r * 0.803 * Math.sin(a))
      g.lineTo(r * (0.803 - length) * Math.cos(a), r * (0.803 - length) * Math.sin(a))
      g.strokeStyle = ink
      g.lineWidth = Math.max(1, r * (big ? 0.019 : 0.01))
      g.stroke()
      if (big && (r >= 82 || i % 8 === 0))
        label(
          g,
          Math.round((end * i) / steps),
          r * 0.566 * Math.cos(a),
          r * 0.566 * Math.sin(a),
          clamp(r * 0.121, 7.5, 14),
          ink,
        )
    }
    if (t.holdSpeed > 0) {
      const mark = start + (span * t.holdSpeed * 3.6) / end
      dot(
        g,
        Math.cos(mark) * r * 0.869,
        Math.sin(mark) * r * 0.869,
        r * 0.056,
        '#64f6c4',
        '#0c2e27',
        1.55,
      )
    }
    const a = start + (span * t.v * 3.6) / end
    g.save()
    g.rotate(a)
    g.shadowColor = '#0005'
    g.shadowBlur = 2
    g.fillStyle = classic ? '#b82b24' : '#ffe799'
    g.beginPath()
    g.moveTo(-r * 0.104, -r * 0.034)
    g.lineTo(r * 0.788, 0)
    g.lineTo(-r * 0.104, r * 0.034)
    g.fill()
    g.restore()
    dot(g, 0, 0, r * 0.076, classic ? '#b69c5a' : '#7f99a6', '#27353a', r * 0.016)
    dot(g, 0, 0, r * 0.037, '#252830')
    const y = r * 0.364
    box(
      g,
      -r * 0.417,
      y - r * 0.197,
      r * 0.834,
      r * 0.399,
      r * 0.056,
      classic ? '#282f27' : '#071522',
      classic ? '#927e51' : '#33505f',
    )
    label(g, kph, 0, y - r * 0.002, r * 0.346, hot ? '#ff8368' : classic ? '#ffebb1' : '#fff')
    label(g, 'km/h', 0, r * 0.689, r * 0.146, ink)
    g.restore()
  }

  const white = '#eef5ec',
    green = '#7aefc5',
    muted = '#9bb9c3',
    orange = '#ffd389',
    red = '#ff9577'
  const distance = (m) =>
    Math.abs(m) >= 1000
      ? (m / 1000).toFixed(2) + ' km'
      : (Math.abs(m) < 60 ? m.toFixed(1) : Math.round(m)) + ' m'
  function advice(t, s) {
    const n = Math.abs(t.effort),
      margin = t.remaining - (t.auto ? 0 : t.stopDistance),
      decel = t.effort === -8
    let gear = t.emergency
      ? '紧急制动'
      : t.open
        ? t.phase
        : t.auto
          ? '自动 · ' + t.phase
          : t.holdSpeed > 0
            ? '定速 ' + Math.round(t.holdSpeed * 3.6)
            : !n
              ? '零位 · 惰行'
              : (t.effort > 0 ? '牵引 ' : '制动 ') + n + ' 档'
    let warning = t.emergency || t.effort < 0 ? red : t.holdSpeed > 0 ? orange : green
    let reason = '',
      tone = white,
      priority = false
    if (s.paused) {
      reason = '行车暂停 · 按 P 继续'
      tone = orange
    } else if (t.emergency) {
      reason = '再按 B 解除紧急制动'
      tone = red
      priority = true
    } else if (t.open) {
      reason = t.auto ? Math.ceil(Math.max(0, t.dwell)) + ' 秒后自动发车' : '前推手柄或按 W 发车'
      tone = green
    } else if (t.doors > 0.01) {
      reason = n
        ? '关门中 · 已选' + (t.effort > 0 ? '牵引 ' : '制动 ') + n + ' 档'
        : '关门中 · 等待牵引'
    } else if (t.auto) {
      reason = t.mode === 1 ? '沿线观光 · 过站不停' : '自动停站 · 按 A 接管'
    } else if (t.remaining < -12) {
      reason = '已越过停车标'
      tone = red
    } else if (decel && Math.abs(margin) <= 11.85) {
      reason =
        '预计' +
        (Math.abs(margin) < 0.08
          ? '停准'
          : (margin < 0 ? '过标 ' : '提前 ') + Math.abs(margin).toFixed(1) + ' m') +
        ' · 保持制动'
      tone = green
      priority = true
    } else if (t.v < 0.18) {
      reason =
        t.remaining < 90
          ? '轻推手柄向停车标靠近'
          : t.effort > 0
            ? '牵引起步 · W 继续加档'
            : t.effort < 0
              ? '回中后向前推手柄起步'
              : '前推手柄或按 W 起步'
      tone = t.effort > 0 ? green : orange
    } else if (decel && margin < -11.85) {
      reason = t.overrunAdvice
      tone = red
      priority = true
    } else if (margin < -0.72) {
      reason = '立即拉到底 · V 制动'
      tone = red
      priority = true
    } else if (margin < t.brakeCue) {
      reason = '现在拉到底 · V 制动'
      tone = orange
      priority = true
    } else if (margin < t.v * 2 + 4) {
      reason =
        s.actualRate < 1 && s.rate > 1 ? '慢放 · 准备按 V 制动' : '准备制动 · ' + distance(margin)
      tone = orange
      priority = true
    } else if (t.v * 3.6 > t.limit + 1) {
      reason = '超速 · 收回手柄减速'
      tone = red
    } else if (decel) {
      reason = '将提前停车 · X 惰行'
      tone = orange
    } else if (t.steam && t.steamPower < 0.998) {
      reason = '动力不足 · F3 司炉'
      tone = orange
    } else if (t.remaining < Math.max(720, t.interval * 0.1) || margin < t.remaining * 0.55) {
      reason = '距制动点 ' + distance(margin) + ' · V 制动'
    } else if (s.notice) {
      reason = s.notice
    } else if (t.service)
      reason =
        '值乘 ' +
        Math.min(t.reports.length + 1, t.legCount) +
        '/' +
        t.legCount +
        ' 站 · ' +
        Math.round(t.legSeconds) +
        ' / ' +
        t.due +
        ' s'
    else if (t.holdSpeed > 0) {
      reason = '定速运行 · 需手动停车'
    } else if (!n) {
      reason = 'W 牵引   E 定速   S 制动'
    } else if (t.effort > 0) {
      reason = '回中惰行 · 按 E 维持速度'
    } else reason = 'X 回中 · V 常用制动'
    if (s.notice && !priority) {
      reason = s.notice
      tone = orange
    }
    return { gear, warning, reason, tone, margin }
  }
  function display(g, b, t, s, classic) {
    const { w, h } = b
    const r = Math.min(h * 0.466, w * 0.193)
    const details = advice(t, s)
    const { gear, warning, reason, tone, margin } = details
    const small = w < 310 || h < 118
    const x0 = r < 42 ? 0 : r * 2 + Math.min(15, w * 0.033),
      gap = clamp(h * 0.053, 5, 12)
    const x = x0 + gap,
      span = w - x - gap,
      end = x + span
    const size = clamp(Math.min(h * 0.106, span * 0.066), 11, 23)
    const tiny = clamp(size * 0.77, 10, 17)
    const live = t.v * 3.6 > t.limit + 1
    const mark = t.auto
      ? t.mode === 1
        ? '观光'
        : '自动'
      : t.challenge
        ? t.service
          ? '值乘'
          : '挑战'
        : '手动'
    const miles = distance(Math.max(0, t.remaining))
    const kind = t.steam
      ? '汽压 ' + t.pressure.toFixed(1) + ' · 水位 ' + Math.round(t.water * 100) + '%'
      : '坡度 ' + (t.track.slope(t.d) * 1000).toFixed(1) + '‰'
    const middle =
      t.service && t.open
        ? '值乘 ' + t.legCount + ' 站'
        : !t.auto &&
            t.v > 0.15 &&
            t.remaining < Math.max(1750, t.interval * 0.15, (t.remaining - margin) * 2.1)
          ? '制距 ' + distance(t.remaining - margin)
          : kind
    g.fillStyle = classic ? '#17211e' : '#162333'
    g.fillRect(0, 0, w, h)
    if (x0) speedometer(g, t, x0 * 0.5, h * 0.5, r, classic)
    box(
      g,
      x0 + 1,
      1,
      w - x0 - 2,
      h - 2,
      5,
      gradient(
        g,
        0,
        0,
        0,
        h,
        classic ? ['#15221f', '#091712', '#0b1815'] : ['#0b1a28', '#06111c', '#0a1621'],
      ),
      '#72868796',
      1,
    )
    const line = (y, color = '#314344') => box(g, x, y, span, 1, 0, color)
    const signal = ['#ff7773', '#ffce75', '#59e4a4'][t.signal]
    const radius = clamp(h * 0.032, 3, 6)
    const time = Rail.clock(t.hour)
    const left = span * (small ? 0.51 : 0.46)
    const header = h * 0.112
    g.shadowColor = signal
    g.shadowBlur = 7
    dot(g, x + radius + 1, header, radius, signal)
    g.shadowBlur = 0
    if (!x0) {
      label(
        g,
        Math.round(t.v * 3.6) + ' km/h',
        x + radius * 3.7,
        header,
        tiny * 1.34,
        white,
        'left',
        left - radius * 4,
      )
      label(g, mark, x + left + 4, header, tiny, green, 'left', span * 0.207)
    } else {
      label(
        g,
        (span > 172 ? t.train.code + '  ' : '') + mark,
        x + radius * 3.7,
        header,
        tiny,
        green,
        'left',
        left + span * 0.172 - radius * 4,
      )
      label(g, time, end, header, tiny, muted, 'right', span * 0.326)
    }
    line(h * 0.205)
    const nextStation = t.open ? t.location + ' → ' + t.goal : t.goal
    label(g, nextStation, x, h * 0.342, size * 1.29, white, 'left', span * 0.563)
    label(g, miles, end, h * 0.346, size * 1.06, orange, 'right', span * 0.421)
    box(g, x, h * 0.461, span, 3, 1.5, '#39505c')
    box(
      g,
      x,
      h * 0.461,
      Math.max(4, span * clamp(1 - t.remaining / t.interval, 0, 1)),
      3,
      1.5,
      t.remaining < 0 ? red : green,
    )
    const row = h * 0.595,
      band = span * 0.39
    box(
      g,
      end - band,
      row - size * 0.69,
      band,
      size * 1.36,
      3,
      live ? '#913426' : '#3a3223',
      live ? red : '#b99b5b',
    )
    label(
      g,
      '限速 ' + Math.round(t.limit),
      end - band * 0.5,
      row,
      tiny * 1.11,
      live ? white : orange,
      'center',
      band * 0.91,
    )
    const running = !t.open && t.doors <= 0.01
    const effort = running ? t.power - t.brake : 0
    const pct = Math.round(Math.abs(effort) * 100)
    const force = (effort < -0.001 ? '制动 ' : effort > 0.001 ? '牵引 ' : '输出 ') + pct + '%'
    const short = (t.effort > 0 ? '牵引 ' : t.effort < 0 ? '制动 ' : '惰行 ') + Math.abs(t.effort)
    const showLoad = running && !t.emergency
    const wide = span > 204
    const legend =
      showLoad && !t.auto && !t.holdSpeed ? (t.effort ? short + ' 档' : '零位惰行') : gear
    const badge = showLoad && wide && !t.auto && !t.holdSpeed ? legend + '  ' + pct + '%' : legend
    label(g, badge, x, row, size, warning, 'left', span * 0.58)
    if (showLoad) {
      // Bipolar effort meter. The handle always indicates the driver's
      // request. This strip reads the actual regulator output on grades.
      const length = span * 0.555,
        cx = x + length * 0.5,
        y = h * 0.687,
        ht = Math.max(1.6, h * 0.014)
      box(g, x, y, length, ht, 0.8, '#2d4550')
      if (pct)
        box(
          g,
          cx + Math.min(0, effort) * length * 0.5,
          y,
          length * 0.5 * Math.abs(effort),
          ht,
          1,
          effort < 0 ? red : green,
        )
      box(g, cx - 0.65, y - 1.15, 1.3, ht + 2.3, 0.5, '#e2f0de')
      if (t.holdSpeed || t.auto) {
        label(g, force, end, h * 0.754, tiny, effort < 0 ? red : green, 'right', band)
      }
    }
    const showingForce = showLoad && (t.holdSpeed || t.auto)
    if (!small || showingForce) {
      label(g, middle, x, h * 0.765, tiny, muted, 'left', span * (showingForce ? 0.59 : 0.742))
      if (!showingForce)
        label(g, 'F2 行车仪', end, h * 0.765, tiny * 0.93, muted, 'right', span * 0.24)
    }
    const y = small && !showingForce ? 0.729 : 0.842
    line(h * y)
    const room = span / Math.max(8, reason.length * 0.89)
    label(
      g,
      reason,
      x + span * 0.5,
      h * (y + 1) * 0.5,
      clamp(Math.min(size * 0.935, room), 10, 20),
      tone,
      'center',
      span - 1,
    )
    return [mark + '驾驶', t.location + ' 到 ' + t.goal, miles, gear, showLoad ? force : '', reason]
      .filter(Boolean)
      .join('，')
  }
  return { metal, button, display }
})()
