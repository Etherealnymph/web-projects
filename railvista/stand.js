/* The cab stand is drawn in the same GL context as the railway. A single
   layout drives the printed plates, the physical grip, touch and keyboard.
   No controls cover the windscreen, even while panning the view. */
window.DriverStand = (() => {
  const { T, Build } = Forge
  const { clamp } = Rail
  const byId = (id) => document.getElementById(id)
  function layout(w, H) {
    const vertical = w < 565 || (w < 730 && H > w * 0.96)
    const high = !vertical && H > 566
    const compact = w < 900 || !high
    const outer = vertical ? 9 : clamp(w * 0.019, 9, 36)
    const gap = vertical ? 12 : clamp(w * 0.0175, 13, 32)
    const top = high ? 25 : 19,
      bottom = high ? 15 : 9
    const h = Math.round(
      vertical
        ? Math.min(Math.max(218, H * 0.563), clamp(H * 0.413, 312, 466))
        : Math.min(Math.max(114, H * 0.468), clamp(H * 0.306, 151, 354)),
    )
    const body = h - top - bottom
    const bW = vertical
      ? clamp(w * 0.252, 79, 142)
      : clamp(Math.min(w * 0.128, body * 0.889), 81, 201)
    const lever = { x: w - outer - bW, y: top, w: bW, h: body }
    const pads = [],
      keyBoxes = []
    const pad = (x, y, width, height, nx, ny) => {
      const bw = width / nx,
        bh = height / ny
      pads.push({ x, y, w: width, h: height })
      for (let i = 0; i < nx * ny; i++)
        keyBoxes.push({ x: x + bw * (i % nx), y: y + bh * Math.floor(i / nx), w: bw, h: bh })
    }
    let display
    if (vertical) {
      const dh = Math.round(body * 0.393)
      display = { x: outer, y: top, w: w - 2 * outer, h: dh }
      lever.y += dh + gap
      lever.h -= dh + gap
      pad(outer, lever.y, lever.x - gap - outer, lever.h, 4, 4)
    } else {
      const free = w - outer * 2 - bW - gap * 3
      const keyWidth = clamp(Math.min(free * 0.105, body * 0.595), 40, 154)
      const left = keyWidth * 3,
        right = keyWidth * 2
      pad(outer, top, left, body, 3, 3)
      display = { x: outer + left + gap, y: top, w: free - left - right, h: body }
      pad(lever.x - gap - right, top, right, body, 2, 3)
    }
    const gripRadius = clamp(Math.min(bW * 0.154, lever.h * 0.092), 9, 26)
    return {
      w,
      H,
      h,
      display,
      pads,
      vertical,
      compact,
      keyBoxes,
      lever,
      gripRadius,
      travel: Math.max(13, lever.h * 0.5 - gripRadius - clamp(lever.h * 0.134, 14, 32)),
      outer,
    }
  }
  // Neutral is a wide detent, especially useful with a finger over the scale.
  const notch = (t) => (t.emergency ? -8 : t.auto ? Math.round((t.power - t.brake) * 8) : t.effort)
  const holds = { more: '1', less: '-1', horn: 'horn' }
  const hotKeys = { 空格: 'Space', '⇧L': 'Shift+L', '?': '/', '`': '`', ',': ',' }
  function switches(t, s, second, vertical) {
    const open = t.open && t.doors > 0.88
    const aide = ['aide', '行车仪', 'F2', 'blue', !byId('assistance').hidden]
    const journal = ['journey', '站序', '⇧L', 'blue']
    const v = ['serviceBrake', '制动', 'V', 'amber', t.effort === -8]
    const main = [
      ['plan', '行程', 'R', 'blue'],
      ['outside', '外景', 'C'],
      ['views', '机位', '`', '', !byId('views').hidden],
      [
        'drive',
        t.service ? '时刻表' : t.challenge ? '挑战' : t.auto ? '接管' : '切自动',
        'A',
        '',
        t.auto,
      ],
      ['pause', s.paused ? '继续' : '暂停', 'P', s.paused ? 'green' : '', s.paused],
      ['rate', s.actualRate + '×', 'G', s.actualRate < s.rate ? 'amber' : '', s.actualRate !== 1],
      ['doors', t.open ? '关门' : '开门', 'O', '', t.open],
      open ? ['platform', '下车', 'F4', 'blue'] : v,
      ['desk', '设备', 'J', 'blue'],
      ['more', '加档', 'W', 'green', t.effort > 0],
      ['less', '减档', 'S', 'amber', t.effort < 0],
      ['coast', '回中', 'X', '', !notch(t) && !t.holdSpeed && !t.auto],
      ['holdSpeed', t.holdSpeed ? '解除' : '定速', 'E', 'green', t.holdSpeed > 0],
      ['horn', '鸣笛', '空格', '', s.ring],
      ['brake', t.emergency ? '缓解' : '急停', 'B', 'brake', t.emergency],
    ]
    const extra = [
      ['headlights', '前灯', 'Y', '', t.headMode > 0],
      ['wipers', '雨刮', 'I', '', t.wiperSpeed > 0],
      ['cabLight', '室灯', 'K', '', t.cabLight],
      t.steam
        ? ['boiler', '司炉', 'F3', t.steamPower < 0.999 ? 'brake' : 'amber', !t.fireman]
        : journal,
      ['sky', '天气', 'T', '', !byId('sky').hidden],
      ['settings', '设置', ',', 'blue'],
      ['audio', s.audio ? '静音' : '声音', 'M', '', s.audio],
      ['expand', '全屏', 'F', '', !!document.fullscreenElement],
      ['desk', '返回', 'J', 'green'],
      ['photo', '摄影', 'H', 'blue'],
      ['director', '导演', 'D'],
      ['help', '指南', '?'],
      ['journal', '手记', 'L', 'blue'],
      ['clean', '净屏', 'Z'],
      aide,
    ]
    if (vertical) {
      main.splice(3, 0, aide)
      extra.splice(3, 0, ['outside', '外景', 'C'])
    }
    return second ? extra : main
  }
  function paintSheet(root, b, layout, z) {
    const ratio = Math.min(Math.max(1.5, devicePixelRatio || 1), 2.5, 4096 / b.w)
    const paper = document.createElement('canvas')
    paper.width = Math.max(1, Math.ceil(b.w * ratio))
    paper.height = Math.max(1, Math.ceil(b.h * ratio))
    const ctx = paper.getContext('2d', { alpha: false })
    ctx.scale(paper.width / b.w, paper.height / b.h)
    const map = new T.CanvasTexture(paper)
    map.colorSpace = T.SRGBColorSpace
    map.minFilter = map.magFilter = T.LinearFilter
    map.generateMipmaps = false
    const mesh = new T.Mesh(
      new T.PlaneGeometry(b.w, b.h),
      new T.MeshBasicMaterial({ map, toneMapped: false }),
    )
    mesh.position.set(b.x + b.w * 0.5, layout.h - b.y - b.h * 0.5, z)
    root.add(mesh)
    return { ctx, map }
  }
  function makeGrip(root, l, classic) {
    const r = l.gripRadius,
      a = l.lever.w * 0.591
    const b = new Build()
    const gold = classic ? 0xc9a362 : 0xc0d4dd
    b.box(0x222828, 0, -r * 0.25, -r * 0.47, a * 0.336, r * 1.99, r * 0.52)
    b.box(0x090f10, 0, -r * 0.19, 0, a * 0.53, r * 1.83, r * 0.72)
    b.cyl(0x23282b, 0, 0, 0, r, a, 'x', 24)
    for (const sign of [-1, 1]) {
      b.cyl(gold, sign * a * 0.485, 0, 0, r * 1.063, a * 0.075, 'x', 28)
      b.cyl(0x101419, sign * a * 0.54, 0, 0, r * 0.938, a * 0.061, 'x', 24)
      b.cyl(0x53605f, sign * a * 0.298, 0, 0, r * 1.012, a * 0.026, 'x', 20)
      for (let j = 0; j < 4; j++)
        b.cyl(0x0c1215, sign * a * (0.321 + 0.035 * j), 0, 0, r * 1.034, a * 0.017, 'x', 24)
    }
    b.box(0x15191a, 0, 0, r * 0.945, a * 0.49, r * 0.734, r * 0.109)
    b.box(0xffca6c, 0, 0, r * 1.025, a * 0.456, r * 0.26, r * 0.08)
    const m = b.bake(
      root,
      new T.MeshPhongMaterial({
        vertexColors: true,
        shininess: 28,
        specular: 0x444444,
        toneMapped: false,
      }),
      false,
    )
    const white = new T.DirectionalLight(0xfff6e7, 2.39)
    white.position.set(-30, 132, 78)
    root.add(white, new T.HemisphereLight(0xc9dce4, 0x7a7f7d, 1.67))
    return m
  }
  const place = (node, b) => {
    Object.assign(node.style, {
      left: b.x + 'px',
      top: b.y + 'px',
      width: b.w + 'px',
      height: b.h + 'px',
    })
  }
  const nameMap = {
    more: '前推一档，长按连续加档',
    less: '后拉一档，长按连续减档',
    holdSpeed: '回中并保持当前速度，再按解除',
    coast: '回到零位，取消定速并惰行',
    serviceBrake: '常用制动拉到底',
    brake: '紧急制动或解除紧急制动',
    desk: '切换驾驶和设备面板',
    rate: '切换行车倍速',
    drive: '切换自动和手动驾驶',
    aide: '打开行车仪和制动曲线',
    plan: '安排旅程',
    outside: '切换到车外',
    views: '选择机位',
    platform: '下车到站台',
    sky: '时间和天气',
  }
  return class DriverStand {
    constructor(api) {
      this.api = api
      this.panel = byId('cabInputs')
      this.keys = byId('panelKeys')
      this.master = byId('master')
      this.live = byId('instrumentStatus')
      this.buttons = []
      this.canvas = byId('world')
      this.pushed = new Set()
      this.reset()
      this.hookLever()
      this.panel.addEventListener('focusin', () => api.invalidate())
      this.panel.addEventListener('focusout', () => api.invalidate())
    }
    reset() {
      this.page = 0
      this.t = null
      this.cancel()
      this.notice('', 0)
      this.scheduled = 0
      this.keyState = ''
    }
    flash(k) {
      this.recent = k
      this.pressUntil = performance.now() + 126
      this.scheduled = 0
      clearTimeout(this.pressTimer)
      this.pressTimer = setTimeout(() => {
        this.recent = null
        this.api.invalidate()
      }, 142)
      this.api.invalidate()
    }
    active(view) {
      return this.api.show(view)
    }
    cancel() {
      if (this.drag != null) {
        const id = this.drag.id
        this.drag = null
        if (this.master.hasPointerCapture(id)) this.master.releasePointerCapture(id)
      }
      this.pushed.clear()
    }
    notice(msg, duration = 2150) {
      clearTimeout(this.timer)
      this.message = msg
      this.scheduled = 0
      if (msg) {
        this.live.textContent = msg
        this.timer = setTimeout(() => {
          this.message = ''
          this.scheduled = 0
          this.api.invalidate()
        }, duration)
      }
    }
    hookLever() {
      const m = this.master,
        api = this.api
      const apply = (e, first) => {
        const l = this.l,
          rect = m.getBoundingClientRect()
        const dist = ((rect.top + rect.height / 2 - e.clientY) * l.lever.h) / rect.height
        if (first) {
          const current = (notch(this.t) * l.travel) / 8
          this.drag = {
            id: e.pointerId,
            offset: Math.abs(dist - current) < l.gripRadius * 0.92 ? dist - current : 0,
          }
        }
        const raw = ((dist - this.drag.offset) / l.travel) * 8
        const n = Math.abs(raw) < 0.76 ? 0 : clamp(Math.round(raw), -8, 8)
        if (
          (n !== notch(this.t) || (first && (!this.drag.offset || this.t.auto))) &&
          !(this.t.open && n <= 0 && !first)
        ) {
          api.power(n)
          this.scheduled = 0
        }
      }
      m.onpointerdown = (e) => {
        if (e.button !== 0 || this.drag || !this.t) return
        e.preventDefault()
        this.canvas.focus({ preventScroll: true })
        m.setPointerCapture(e.pointerId)
        api.dismiss()
        apply(e, true)
      }
      m.onpointermove = (e) => {
        if (e.pointerId === this.drag?.id) apply(e, false)
      }
      m.onpointerup =
        m.onpointercancel =
        m.onlostpointercapture =
          (e) => {
            if (this.drag?.id === e.pointerId) this.drag = null
          }
      m.onkeydown = (e) => {
        const k = e.code,
          v = notch(this.t)
        const n = {
          ArrowUp: v + 1,
          ArrowRight: v + 1,
          ArrowDown: v - 1,
          ArrowLeft: v - 1,
          Home: 0,
          Enter: 0,
          End: 8,
          PageUp: 8,
          PageDown: -8,
        }[k]
        if (n === undefined) return
        e.stopPropagation()
        e.preventDefault()
        api.power(clamp(n, -8, 8))
      }
    }
    addButton() {
      const btn = document.createElement('button'),
        api = this.api
      btn.type = 'button'
      this.keys.append(btn)
      this.buttons.push(btn)
      btn.onpointerdown = (e) => {
        if (e.button !== 0) return
        e.preventDefault()
        this.canvas.focus({ preventScroll: true })
        const action = btn.dataset.panel
        btn.setPointerCapture(e.pointerId)
        this.pushed.add(btn)
        if (holds[action]) {
          api.dismiss()
          api.press(e.pointerId, holds[action], btn)
        }
        api.invalidate()
      }
      btn.onpointerup =
        btn.onpointercancel =
        btn.onlostpointercapture =
          (e) => {
            api.release(e.pointerId)
            if (this.pushed.delete(btn)) api.invalidate()
          }
      btn.onclick = (e) => {
        const key = btn.dataset.panel
        if (holds[key] && e.detail > 0) return
        this.flash(key)
        if (key === 'settings') document.querySelector('#tools [data-settings]').click()
        else api.operate(key, btn)
      }
    }
    rebuild(l, classic) {
      if (this.scene) Forge.dispose(this.scene)
      this.classic = classic
      this.l = l
      this.scene = new T.Scene()
      this.camera = new T.OrthographicCamera(0, l.w, l.H, 0, 0.1, 820)
      this.camera.position.z = 480
      this.plate = paintSheet(this.scene, { x: 0, y: 0, w: l.w, h: l.h }, l, 0)
      this.instrument = paintSheet(this.scene, l.display, l, 1)
      this.grip = makeGrip(this.scene, l, classic)
      const rects = [...l.keyBoxes, l.display]
      while (this.buttons.length < rects.length) this.addButton()
      this.buttons.forEach((btn, i) => {
        btn.hidden = !rects[i]
        if (rects[i]) place(btn, rects[i])
        else delete btn.dataset.panel
      })
      place(this.master, l.lever)
      byId('game').style.setProperty('--desk-height', l.h + 'px')
      this.keyState = this.buttonId = this.displayName = ''
      this.scheduled = 0
    }
    prepare(t, view, canvas) {
      this.t = t
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        classic = t.steam || t.train.type === 'diesel'
      if (!this.l || w !== this.l.w || h !== this.l.H || this.classic !== classic) {
        this.rebuild(layout(w, h), classic)
      }
      return this.l.h
    }
    sync(t, view) {
      if (!this.l || this.t !== t) return
      const state = this.api.status()
      const buttons = switches(t, state, this.page, this.l.vertical)
      buttons.push(['aide', '打开行车仪', 'F2'])
      const id = JSON.stringify(buttons)
      if (id !== this.buttonId) {
        this.buttonId = id
        // Rebinding a switch bank also resets the speedometer's accessible name.
        this.displayName = ''
        this.labels = buttons
        buttons.forEach(([key, title, kbd, tone, on], i) => {
          const btn = this.buttons[i]
          btn.dataset.panel = key
          btn.textContent = title
          btn.title = (nameMap[key] || title) + ' (' + kbd + ')'
          btn.setAttribute('aria-label', btn.title)
          btn.setAttribute('aria-keyshortcuts', hotKeys[kbd] || kbd)
          if (on == null) btn.removeAttribute('aria-pressed')
          else btn.setAttribute('aria-pressed', String(!!on))
        })
      }
      const n = notch(t)
      const aria = t.emergency
        ? '紧急制动'
        : t.holdSpeed > 0
          ? '维持速度 ' + Math.round(t.holdSpeed * 3.6)
          : n > 0
            ? '牵引 ' + n + ' 档'
            : n < 0
              ? '制动 ' + -n + ' 档'
              : '零位惰行'
      if (this.master.title !== aria) {
        this.master.title = aria
        this.master.setAttribute('aria-valuenow', String(n))
        this.master.setAttribute('aria-valuetext', aria)
      }
    }
    render(renderer, t, view, light) {
      const { l, plate, instrument, classic } = this
      const now = performance.now(),
        n = notch(t)
      const state = this.api.status()
      const compare = [
        n,
        this.page,
        state.paused,
        state.audio,
        state.rate,
        state.actualRate,
        state.ring,
        t.open,
        t.mode,
        t.holdSpeed,
        t.headMode,
        t.wipeMode,
        t.cabLight,
        t.fireman,
        t.emergency,
        this.message,
      ].join('|')
      const update = now >= this.scheduled || compare !== this.last
      if (update) {
        this.sync(t, view)
        this.last = compare
        this.scheduled = now + 64
        const description = StandArt.display(
          instrument.ctx,
          l.display,
          t,
          { ...state, notice: this.message },
          classic,
        )
        instrument.map.needsUpdate = true
        if (this.displayName !== description) {
          const screen = this.buttons[l.keyBoxes.length]
          screen.setAttribute('aria-label', description + '，按 F2 打开行车仪')
          this.displayName = description
        }
      }
      const down = this.buttons.findIndex(
        (btn) =>
          this.pushed.has(btn) ||
          btn.classList.contains('pressed') ||
          (state.key && btn.dataset.panel === state.key) ||
          (now < this.pressUntil && btn.dataset.panel === this.recent),
      )
      const focus = this.buttons.indexOf(document.activeElement)
      const focused = focus >= 0 && this.buttons[focus].matches(':focus-visible') ? focus : -1
      const keyState = this.buttonId + '/' + down + '/' + focused
      if (keyState !== this.keyState) {
        this.keyState = keyState
        if (!plate.caps) {
          StandArt.metal(plate.ctx, l, classic)
          plate.caps = []
        }
        l.keyBoxes.forEach((b, i) => {
          const id = [...this.labels[i], i === down, i === focused].join('/')
          if (plate.caps[i] === id) return
          plate.caps[i] = id
          const ctx = plate.ctx
          ctx.fillStyle = '#0b1518'
          ctx.fillRect(b.x, b.y, b.w, b.h)
          StandArt.button(ctx, b, this.labels[i], i === down, i === focused, classic)
        })
        plate.map.needsUpdate = true
      }
      this.grip.position.set(
        l.lever.x + l.lever.w * 0.416,
        l.h - l.lever.y - l.lever.h * 0.5 + (l.travel * n) / 8,
        l.gripRadius + 7,
      )
      this.grip.rotation.x = -n * 0.024
      const clear = renderer.autoClear,
        reset = renderer.info.autoReset
      renderer.autoClear = renderer.info.autoReset = false
      renderer.clearDepth()
      renderer.render(this.scene, this.camera)
      renderer.autoClear = clear
      renderer.info.autoReset = reset
    }
  }
})()
