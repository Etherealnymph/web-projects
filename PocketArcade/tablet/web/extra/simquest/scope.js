;(function (Q) {
  const { clamp, valueAt } = Q
  const colors = ['--trace1', '--trace2', '--trace3', '--trace4', '--trace5']
  const fmt = (n, precision = 4) => {
    if (n == null) return 'X'
    if (typeof n !== 'number') return n
    if (Math.abs(n) < 1e-12) return '0'
    return Math.abs(n) >= 1e5 || Math.abs(n) < 0.0001
      ? n.toExponential(2)
      : String(+n.toPrecision(precision))
  }
  Q.fmt = fmt
  Q.instrument = () => {
    const $ = (id) => document.getElementById(id),
      canvas = $('plot'),
      ctx = canvas.getContext('2d'),
      chart = $('chart'),
      tip = $('tooltip')
    const tr = prefs.tr
    let data = null,
      pin = null,
      hidden = new Set(),
      cursor = null,
      model = '',
      lo = 0,
      hi = 1,
      sweep = 1,
      animation = 0
    let last = null,
      drag = null
    const c = (i) => 'var(' + colors[i % colors.length] + ')'
    function legend() {
      if (!data) return
      const rows = data.series.map((s, i) => {
        const btn = document.createElement('button')
        btn.style.setProperty('--color', c(i))
        btn.textContent = s.label
        btn.title = tr('切换轨迹', 'Toggle trace')
        btn.className = hidden.has(i) ? 'off' : ''
        btn.setAttribute('aria-pressed', !hidden.has(i))
        btn.onclick = () => {
          if (hidden.has(i)) hidden.delete(i)
          else if (data.series.length - hidden.size > 1) hidden.add(i)
          legend()
          draw()
        }
        return btn
      })
      $('legend').replaceChildren(...rows)
      $('pin').setAttribute('aria-pressed', !!pin)
    }
    function set(next, id) {
      const changed = id !== model
      if (changed) {
        hidden = new Set()
        pin = null
        model = id
        lo = 0
        hi = 1
        cursor = null
      }
      if (next.digital !== data?.digital) cursor = null
      const refresh =
        changed ||
        next.series.map((s) => s.label).join(',') !== data?.series.map((s) => s.label).join(',')
      data = next
      if (refresh || $('pin').getAttribute('aria-pressed') !== String(!!pin)) legend()
      if (hidden.size && refresh) {
        hidden.clear()
        legend()
      }
      sweep = 1
      cancelAnimationFrame(animation)
      draw()
    }
    function plotFrame() {
      const rect = canvas.getBoundingClientRect(),
        dpr = Math.min(devicePixelRatio, 2)
      const w = rect.width,
        h = rect.height
      const pw = Math.round(w * dpr),
        ph = Math.round(h * dpr)
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw
        canvas.height = ph
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const css = getComputedStyle(document.documentElement),
        varOf = (s) => css.getPropertyValue(s).trim()
      const ink = varOf('--fg'),
        muted = varOf('--sub'),
        grid = varOf('--edge'),
        accent = varOf('--brand'),
        well = varOf('--well')
      const font = clamp(parseFloat(css.fontSize) * 0.76, 10, w < 465 ? 12 : 15)
      ctx.font = font + 'px Consolas, monospace'
      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'
      const y0 = 20,
        y1 = h - 28,
        x0 = data.digital ? font * 3.6 : w < 480 ? font * 3.9 : font * 4.8,
        x1 = w - 17
      const len = x1 - x0,
        height = y1 - y0
      const [min, max] = data.domain,
        span = hi - lo
      const normalize = (x) =>
        data.log ? Math.log(x / min) / Math.log(max / min) : (x - min) / (max - min)
      const number = (u) => (data.log ? min * (max / min) ** u : min + (max - min) * u)
      const X = (x) => x0 + ((normalize(x) - lo) / span) * len
      const inv = (px) => number(clamp((px - x0) / len, 0, 1) * span + lo)
      const mid = data.digital ? height / data.series.length : 0
      let bottom = 0,
        top = 0
      for (const plot of [data, pin])
        if (plot)
          for (const [i, s] of plot.series.entries()) {
            if (hidden.has(i) || plot.digital) continue
            for (const [, v] of s.points) {
              bottom = Math.min(bottom, v)
              top = Math.max(top, v)
            }
          }
      if (top === bottom) top = bottom + 1
      const countY = h < 230 ? 4 : 6
      const log = Math.floor(Math.log10((top - bottom) / countY)),
        scale = 10 ** log
      const step =
        scale *
        ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((n) => n * scale >= (top - bottom) / countY - 1e-8) ??
          10)
      const v0 = Math.floor(bottom / step) * step,
        v1 = Math.ceil(top / step) * step
      const Y = (n, i) =>
        data.digital
          ? y0 + (i + 0.5 + (n == null ? 0 : n ? -0.29 : 0.29)) * mid
          : y1 - ((n - v0) / (v1 - v0)) * height
      const line = (ax, ay, bx, by, color, wide = 1) => {
        ctx.beginPath()
        ctx.strokeStyle = color
        ctx.lineWidth = wide
        ctx.moveTo(ax, ay)
        ctx.lineTo(bx, by)
        ctx.stroke()
      }
      const dot = (x, y, r, color) => {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(x, y, r, 0, 2 * Math.PI)
        ctx.fill()
      }
      ctx.fillStyle = well
      ctx.fillRect(x0, y0, len, height)
      ctx.fillStyle = muted
      if (data.y) ctx.fillText(data.y, x0 - 8, y0 - 12)
      if (data.digital) {
        for (let i = 0; i < data.series.length; i++) {
          const y = y0 + (i + 0.5) * mid
          ctx.fillStyle = varOf(colors[i])
          ctx.fillText(data.series[i].label, x0 - 8, y)
          line(x0, y0 + i * mid, x1, y0 + i * mid, grid)
        }
      } else {
        for (let n = 0; n < 24; n++) {
          const v = v0 + n * step
          if (v > v1 + step * 1e-6) break
          const y = Y(v)
          line(x0, y, x1, y, grid)
          ctx.fillStyle = muted
          ctx.fillText(fmt(v, 3), x0 - 8, y, x0 - 9)
          if (v < v1 - 0.00001 * step) {
            ctx.globalAlpha = 0.45
            line(x0, Y(v + step * 0.5), x1, Y(v + step * 0.5), grid)
            ctx.globalAlpha = 1
          }
        }
      }
      let countX = Math.max(2, Math.min(14, Math.floor(len / (font * 4.5))))
      if (!data.log && hi - lo === 1 && (max - min) % 1 === 0) {
        const usable = [14, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2].find(
          (n) => n <= countX && ((max - min) * 2) % n === 0,
        )
        if (usable) countX = usable
      }
      if (data.log && hi - lo === 1)
        countX = Math.min(countX, Math.max(2, Math.round(Math.log10(max / min))))
      ctx.textAlign = 'center'
      for (let i = 0; i <= countX; i++) {
        const u = lo + (span * i) / countX,
          x = x0 + (len * i) / countX
        line(x, y0, x, y1, grid)
        const v = number(u)
        const word = data.x === 'Hz' && v >= 1000 ? fmt(v / 1000, 3) + 'k' : fmt(v, 3)
        ctx.fillStyle = muted
        ctx.fillText(word, clamp(x, 18, w - 20), y1 + 15, len / countX - 3)
        if (i < countX) {
          ctx.globalAlpha = 0.43
          line(x + len / countX / 2, y0, x + len / countX / 2, y1, grid)
          ctx.globalAlpha = 1
        }
      }
      ctx.fillStyle = muted
      ctx.fillText(data.x, x0 * 0.43, y1 + 15)
      line(x0, y1, x1, y1, grid)
      ctx.save()
      ctx.beginPath()
      ctx.rect(x0 - 1, y0 - 3, len * sweep + 2, height + 6)
      ctx.clip()
      if (data.band) {
        ctx.fillStyle = accent
        ctx.globalAlpha = 0.115
        ctx.fillRect(X(data.band[0]), y0, X(data.band[1]) - X(data.band[0]), height)
        ctx.globalAlpha = 1
      }
      ctx.setLineDash([4, 5])
      if (data.marker != null) line(X(data.marker), y0, X(data.marker), y1, muted)
      if (data.threshold != null) line(x0, Y(data.threshold), x1, Y(data.threshold), muted)
      ctx.setLineDash([])
      function traces(plot, ghost) {
        for (let i = 0; i < plot.series.length; i++) {
          const s = plot.series[i]
          if (hidden.has(i)) continue
          const color = varOf(colors[i % colors.length])
          ctx.globalAlpha = ghost ? 0.5 : 1
          ctx.beginPath()
          ctx.strokeStyle = color
          ctx.lineJoin = 'round'
          ctx.lineCap = 'round'
          ctx.lineWidth = ghost ? 1.4 : 2.1
          ctx.setLineDash(ghost ? [5, 4] : s.dashed ? [7, 3] : [])
          let prev = null
          for (const [x, v] of s.points) {
            const px = X(x),
              y = Y(v, i)
            if (!Number.isFinite(px)) continue
            if (data.stems) {
              ctx.moveTo(px, Y(0))
              ctx.lineTo(px, y)
            } else if (!prev) ctx.moveTo(px, y)
            else {
              if (data.digital) ctx.lineTo(px, prev.y)
              ctx.lineTo(px, y)
            }
            prev = { y }
          }
          ctx.stroke()
          ctx.setLineDash([])
          if (!ghost && (s.dots || data.stems) && s.points.length < 130)
            for (const [x, v] of s.points) dot(X(x), Y(v), 2.4, color)
          if (!ghost && data.dots && i === plot.series.length - 1)
            for (const x of data.dots) dot(X(x), Y(valueAt(s.points, x)), 2.85, color)
          if (!ghost && data.marker != null)
            dot(X(data.marker), Y(valueAt(s.points, data.marker, data.digital), i), 3.6, color)
          ctx.globalAlpha = 1
        }
      }
      if (pin) traces(pin, true)
      traces(data, false)
      ctx.restore()
      if (sweep < 1) line(x0 + len * sweep, y0, x0 + len * sweep, y1, accent, 1.6)
      tip.hidden = true
      if (cursor != null && cursor >= lo && cursor <= hi && sweep === 1) {
        let val = number(cursor)
        if (data.stems) val = Math.round(val)
        const pos = X(val)
        line(pos, y0, pos, y1, muted)
        const head = document.createElement('b')
        head.textContent = fmt(val) + ' ' + data.x
        const rows = [head]
        for (const [i, s] of data.series.entries()) {
          if (hidden.has(i)) continue
          const v = valueAt(s.points, val, data.digital)
          dot(pos, Y(v, i), 4, ink)
          dot(pos, Y(v, i), 2.7, varOf(colors[i % colors.length]))
          const row = document.createElement('div')
          row.textContent = s.label + '  ' + fmt(v) + ' ' + data.y
          row.style.color = c(i)
          rows.push(row)
        }
        tip.replaceChildren(...rows)
        tip.hidden = false
        tip.style.left =
          clamp(
            pos + tip.offsetWidth + 20 > w ? pos - 12 - tip.offsetWidth : pos + 12,
            0,
            w - tip.offsetWidth,
          ) + 'px'
        tip.style.top = Math.round(y0 + 6) + 'px'
      }
      // The narrow layout places the sliders below the main chart. Mirror its
      // live plotting area so its zoom, trace selections and pin stay identical.
      if ($('pocket').offsetWidth) {
        const dest = $('miniPlot')
        const mini = dest.getContext('2d')
        mini.clearRect(0, 0, dest.width, dest.height)
        if (len > 0 && y1 > y0)
          mini.drawImage(
            canvas,
            x0 * dpr,
            (y0 - 3) * dpr,
            len * dpr,
            (y1 - y0 + 6) * dpr,
            0,
            0,
            dest.width,
            dest.height,
          )
        $('miniLine').textContent = $('cmd').textContent
      }
      last = { rect, x0, x1, len, y0, y1, inv, span, number, normalize }
      $('zoomOut').disabled = $('resetChart').disabled = lo === 0 && hi === 1
      $('zoomIn').disabled = hi - lo < 0.04
    }
    function draw() {
      if (data && canvas.clientWidth && canvas.clientHeight) plotFrame()
    }
    function zoom(factor, pos = 0.5) {
      const span = hi - lo,
        newspan = clamp(span * factor, 1 / 32, 1)
      lo = clamp(lo + pos * (span - newspan), 0, 1 - newspan)
      hi = lo + newspan
      draw()
    }
    function point(e) {
      return clamp((e.clientX - canvas.getBoundingClientRect().left - last.x0) / last.len, 0, 1)
    }
    function cursorAt(e) {
      if (!last) return
      cursor = lo + (hi - lo) * point(e)
      draw()
    }
    canvas.onpointerdown = (e) => {
      if (!last) return
      canvas.setPointerCapture(e.pointerId)
      drag = { x: point(e), start: lo }
      cursorAt(e)
    }
    canvas.onpointermove = (e) => {
      if (drag && hi - lo < 1) {
        const span = hi - lo
        lo = clamp(drag.start + (drag.x - point(e)) * span, 0, 1 - span)
        hi = lo + span
      }
      cursorAt(e)
    }
    canvas.onpointerup = canvas.onpointercancel = () => (drag = null)
    canvas.onpointerleave = (e) => {
      if (!drag && e.pointerType !== 'touch') {
        cursor = null
        draw()
      }
    }
    canvas.ondblclick = () => {
      lo = 0
      hi = 1
      cursor = null
      draw()
    }
    canvas.onwheel = (e) => {
      if (!last || !e.shiftKey) return
      e.preventDefault()
      zoom(e.deltaY < 0 ? 0.78 : 1.3, point(e))
    }
    canvas.onkeydown = (e) => {
      if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
        cursor = clamp(
          (cursor ?? (lo + hi) / 2) + ((e.key === 'ArrowLeft' ? -1 : 1) * (hi - lo)) / 100,
          lo,
          hi,
        )
        draw()
      }
      if (e.key === 'Escape') {
        cursor = null
        draw()
      }
    }
    $('pocket').onclick = () =>
      $('scope').scrollIntoView({ block: 'center', behavior: prefs.calm ? 'instant' : 'smooth' })
    $('zoomIn').onclick = () => zoom(0.58)
    $('zoomOut').onclick = () => zoom(1 / 0.58)
    $('resetChart').onclick = canvas.ondblclick
    $('pin').onclick = () => {
      pin = pin ? null : data
      legend()
      draw()
      Q.toast(
        pin
          ? tr('已固定虚线对照，试试调整参数。', 'Dashed reference pinned. Change a value.')
          : tr('已取消对照', 'Reference removed'),
      )
    }
    $('expand').onclick = () => {
      $('scope').classList.toggle('big')
      draw()
    }
    $('replay').onclick = () => {
      cancelAnimationFrame(animation)
      const start = performance.now()
      function tick(now) {
        sweep = clamp((now - start) / (prefs.calm ? 210 : 1650), 0, 1)
        draw()
        if (sweep < 1) animation = requestAnimationFrame(tick)
      }
      animation = requestAnimationFrame(tick)
    }
    $('export').onclick = () => {
      let csv =
        [data.x, ...data.series.map((s) => s.label + (data.y ? ' (' + data.y + ')' : ''))].join(',') +
        '\r\n'
      for (let i = 0; i < data.series[0].points.length; i++)
        csv +=
          [data.series[0].points[i][0], ...data.series.map((s) => s.points[i][1] ?? 'X')].join(',') +
          '\r\n'
      Q.download(model + '.csv', csv, 'text/csv;charset=utf-8')
    }
    new ResizeObserver(draw).observe(canvas)
    return { set, draw, legend }
  }
})(globalThis.Quest)
