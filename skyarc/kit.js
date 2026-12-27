/* Small local helpers for the standalone WebGL game. Coordinates are in metres. */
const Kit = (() => {
  let T
  const $ = (id) => document.getElementById(id),
    clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
    mix = (a, b, t) => a + (b - a) * t
  const rng = (seed) => () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
  const add = (parent, node, x = 0, y = 0, z = 0) => {
    parent?.add(node)
    node.position.set(x, y, z)
    return node
  }
  const group = (parent, ...pos) => add(parent, new T.Group(), ...pos)
  const materials = new Map(),
    geo = new Map()
  function mat(color, basic = false) {
    if (color?.isMaterial) return color
    const key = color + '-' + basic
    if (!materials.has(key))
      materials.set(key, new (basic ? T.MeshBasicMaterial : T.MeshStandardMaterial)({ color }))
    return materials.get(key)
  }
  function mesh(p, geom, c, ...pos) {
    return add(p, new T.Mesh(geom, mat(c)), ...pos)
  }
  function cached(key, fn) {
    if (!geo.has(key)) geo.set(key, fn())
    return geo.get(key)
  }
  function unit(p, k, fn, c, x, y, z, w, h, d) {
    const m = mesh(p, cached(k, fn), c, x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  const box = (p, c, x, y, z, w, h, d) => unit(p, 'box', () => new T.BoxGeometry(), c, x, y, z, w, h, d)
  const ball = (p, c, x, y, z, w, h = w, d = w, n = 12) =>
    unit(p, 'ball' + n, () => new T.SphereGeometry(1, n, Math.max(4, n >> 1)), c, x, y, z, w, h, d)
  const rod = (p, c, x, y, z, r, h, n = 12, top = 1) =>
    unit(p, 'rod' + n + '-' + top, () => new T.CylinderGeometry(top, 1, 1, n), c, x, y, z, r, h, r)
  const loop = (p, c, x, y, z, r, w, n = 48) =>
    unit(p, 'ring' + n + '-' + w / r, () => new T.TorusGeometry(1, w / r, 6, n), c, x, y, z, r, r, r)
  function stroke(p, c, pts, alpha = 1) {
    return add(
      p,
      new T.Line(
        new T.BufferGeometry().setFromPoints(pts),
        new T.LineBasicMaterial({ color: c, transparent: alpha < 1, opacity: alpha }),
      ),
    )
  }
  // Bake opaque primitives into one vertex-coloured mesh, with a separate emissive batch.
  function bake(p) {
    const batches = new Map(),
      matrix = new T.Matrix4(),
      normal = new T.Matrix3(),
      v = vec()
    p.updateWorldMatrix(true, true)
    const inverse = p.matrixWorld.clone().invert()
    p.traverse((m) => {
      if (!m.isMesh) return
      const key = !!m.material.isMeshBasicMaterial
      if (!batches.has(key)) batches.set(key, { pos: [], norm: [], col: [], idx: [] })
      const { pos, norm, col, idx } = batches.get(key),
        { attributes: a, index } = m.geometry,
        c = m.material.color
      matrix.multiplyMatrices(inverse, m.matrixWorld)
      normal.getNormalMatrix(matrix)
      const offset = pos.length / 3
      for (let i = 0; i < a.position.count; i++) {
        v.fromBufferAttribute(a.position, i).applyMatrix4(matrix)
        pos.push(v.x, v.y, v.z)
        v.fromBufferAttribute(a.normal, i).applyNormalMatrix(normal)
        norm.push(v.x, v.y, v.z)
        col.push(c.r, c.g, c.b)
      }
      for (let i = 0; i < (index?.count || a.position.count); i++)
        idx.push(offset + (index ? index.getX(i) : i))
    })
    p.clear()
    batches.forEach(({ pos, norm, col, idx }, basic) => {
      const g = new T.BufferGeometry()
      for (const [key, data] of [
        ['position', pos],
        ['normal', norm],
        ['color', col],
      ])
        g.setAttribute(key, new T.Float32BufferAttribute(data, 3))
      g.setIndex(idx)
      const m = mesh(
        p,
        g,
        new (basic ? T.MeshBasicMaterial : T.MeshStandardMaterial)({ vertexColors: true }),
      )
      m.castShadow = m.receiveShadow = !basic
    })
    return p
  }
  function instances(p, template, limit) {
    const parts = template.children.map((m) => {
      const i = new T.InstancedMesh(m.geometry, m.material, limit)
      i.frustumCulled = false
      i.castShadow = m.castShadow
      i.receiveShadow = m.receiveShadow
      i.instanceMatrix.setUsage(T.DynamicDrawUsage)
      p.add(i)
      return i
    })
    let count = 0
    return {
      push(o) {
        if (count >= limit) return
        o.updateMatrix()
        for (const m of parts) m.setMatrixAt(count, o.matrix)
        count++
      },
      flush() {
        for (const m of parts) {
          m.count = count
          m.instanceMatrix.needsUpdate = true
        }
        count = 0
      },
      parts,
    }
  }
  function dispose(root) {
    const seen = new Set(),
      keep = new Set([...geo.values(), ...materials.values()])
    const free = (x) => {
      if (x && !seen.has(x) && !keep.has(x)) {
        x.dispose?.()
        seen.add(x)
      }
    }
    root.traverse((o) => {
      free(o.geometry)
      if (o.isInstancedMesh) free(o)
      if (o.isLight) free(o.shadow)
      for (const m of [o.material].flat()) {
        free(m?.map)
        free(m)
      }
    })
    root.clear()
  }
  function display(canvas, camera, antialias = true) {
    let renderer
    try {
      renderer = new T.WebGLRenderer({
        canvas,
        antialias,
        logarithmicDepthBuffer: true,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      const warning = document.createElement('dialog')
      warning.innerHTML =
        '<h2>需要 WebGL</h2><p>请在支持 WebGL 的浏览器内开启硬件加速，再重新打开本页。</p><form method="dialog"><button>关闭</button></form>'
      document.body.append(warning)
      warning.showModal()
      return null
    }
    let w = 0,
      h = 0,
      ratio = 1,
      frames = 0,
      duration = 0,
      fps = 0
    function resize() {
      w = canvas.clientWidth
      h = canvas.clientHeight
      if (!w || !h) return
      const q = prefs.state.quality
      ratio =
        q === 'high'
          ? Math.min(2, devicePixelRatio)
          : q === 'low'
            ? 0.67
            : clamp(
                ratio,
                0.57,
                Math.min(1.5, devicePixelRatio, Math.max(0.65, Math.sqrt(2300000 / (w * h)))),
              )
      renderer.setPixelRatio(ratio)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    const reset = () => {
      ratio = Math.min(1.25, devicePixelRatio)
      resize()
    }
    addEventListener('settingschange', reset)
    reset()
    return {
      renderer,
      resize,
      get fps() {
        return fps
      },
      get ratio() {
        return ratio
      },
      frame(dt) {
        duration += Math.min(0.25, dt)
        frames++
        if (duration >= 1) {
          fps = Math.round(frames / duration)
          duration = frames = 0
          if (prefs.state.quality === 'auto') {
            const old = ratio
            if (fps < 40) ratio = Math.max(0.57, ratio - 0.12)
            else if (fps >= 57) ratio = Math.min(ratio + 0.05, devicePixelRatio, 1.35)
            if (Math.abs(old - ratio) > 0.01) resize()
          }
        }
      },
      dispose() {
        observer.disconnect()
        removeEventListener('settingschange', reset)
        renderer.dispose()
      },
    }
  }
  // Keep keyboard, mouse and individual fingers independent. A tap between two
  // frames must still move the rudder; held controls are sampled continuously.
  function controls(canvas, { active, press, look }) {
    const held = new Map(),
      taps = new Map()
    const stick = { x: 0, y: 0 }
    const buffered = new Set([
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'KeyA',
      'KeyD',
      'KeyW',
      'KeyS',
      'ShiftLeft',
      'Space',
    ])
    const alias = {
      ShiftRight: 'ShiftLeft',
      KeyJ: 'Space',
      KeyK: 'KeyB',
      KeyL: 'KeyF',
      Numpad4: 'KeyA',
      Numpad6: 'KeyD',
      Numpad8: 'ArrowUp',
      Numpad2: 'ArrowDown',
      Equal: 'KeyW',
      Minus: 'KeyS',
      NumpadAdd: 'KeyW',
      NumpadSubtract: 'KeyS',
    }
    const commands = new Set([
      ...buffered,
      'KeyG',
      'KeyV',
      'KeyR',
      'KeyT',
      'KeyP',
      'KeyM',
      'KeyB',
      'KeyF',
      'KeyE',
      'KeyX',
      'KeyH',
      'KeyC',
      'KeyZ',
      'Escape',
    ])
    const buttons = [...document.querySelectorAll('#hud [data-key]')]
    const joy = $('stick')
    let drag, joyID
    const light = (k, on) => {
      for (const b of buttons) if (b.dataset.key === k) b.classList.toggle('down', on)
    }
    function push(source, k) {
      if (!active() || held.has(source)) return
      held.set(source, k)
      if (buffered.has(k)) {
        const length = k === 'KeyA' || k === 'KeyD' ? 0.108 : k === 'Space' ? 0.07 : 0.061
        taps.set(k, Math.min(0.285, (taps.get(k) || 0) + length))
      }
      light(k, true)
      press(k)
    }
    function release(source, cancel = false) {
      const key = held.get(source)
      if (!key) return
      held.delete(source)
      if ([...held.values()].includes(key)) return
      light(key, false)
      if (cancel) taps.delete(key)
    }
    function center() {
      joyID = null
      stick.x = stick.y = 0
      joy.firstElementChild.style.transform = ''
    }
    const clear = () => {
      held.clear()
      taps.clear()
      drag = null
      for (const b of buttons) b.classList.remove('down')
      center()
    }
    function code(e) {
      if (e.code && e.code !== 'Unidentified') return e.code
      if (/^[a-z]$/i.test(e.key)) return 'Key' + e.key.toUpperCase()
      return (
        { ' ': 'Space', Spacebar: 'Space', Shift: 'ShiftLeft', '+': 'Equal', '-': 'Minus' }[e.key] ||
        e.key
      )
    }
    addEventListener(
      'keydown',
      (e) => {
        const raw = code(e),
          k = alias[raw] || raw
        if (!commands.has(k) || !active() || e.altKey || e.ctrlKey || e.metaKey) return
        if (e.target?.closest?.('input,textarea,select,[contenteditable=true],dialog')) return
        if (k === 'Space' && e.target?.closest?.('button,a')) return
        e.preventDefault()
        if (!e.repeat) push('key:' + raw, k)
      },
      true,
    )
    addEventListener('keyup', (e) => release('key:' + code(e)), true)
    addEventListener('blur', clear)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clear()
    })
    function focus() {
      canvas.focus({ preventScroll: true })
    }
    $('hud').addEventListener('click', (e) => {
      if (e.detail && active()) focus()
    })
    for (const root of [canvas, $('hud')]) {
      for (const event of ['contextmenu', 'dragstart', 'selectstart', 'dblclick']) {
        root.addEventListener(event, (e) => e.preventDefault())
      }
      root.addEventListener(
        'pointerdown',
        (e) => {
          if (active()) {
            e.preventDefault()
            focus()
          }
        },
        true,
      )
    }
    canvas.onpointerdown = (e) => {
      if (!active()) return
      if (e.pointerType === 'mouse' && e.button === 2) push(e.pointerId, 'Space')
      else if (!drag) drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
      canvas.setPointerCapture(e.pointerId)
    }
    canvas.onpointermove = (e) => {
      if (!active() || drag?.id !== e.pointerId) return
      look(e.clientX - drag.x, e.clientY - drag.y)
      drag.x = e.clientX
      drag.y = e.clientY
    }
    function finish(e) {
      const cancel = e.type === 'pointercancel'
      if (drag?.id === e.pointerId) drag = null
      if (joyID === e.pointerId) center()
      release(e.pointerId, cancel)
    }
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
      document.addEventListener(ev, finish, true)
    function move(e) {
      if (e.pointerId !== joyID) return
      const b = joy.getBoundingClientRect(),
        r = b.width / 2
      const x = e.clientX - b.left - r,
        y = e.clientY - b.top - b.height / 2
      const f = 1 / Math.max(r * 0.68, Math.hypot(x, y))
      stick.x = x * f
      stick.y = y * f
      joy.firstElementChild.style.transform =
        'translate(' + stick.x * r * 0.61 + 'px,' + stick.y * r * 0.61 + 'px)'
    }
    joy.onpointerdown = (e) => {
      if (joyID != null || !active()) return
      joy.setPointerCapture(e.pointerId)
      joyID = e.pointerId
      move(e)
    }
    joy.onpointermove = move
    for (const b of buttons) {
      b.onpointerdown = (e) => {
        if (!active() || e.button > 0) return
        b.setPointerCapture(e.pointerId)
        push(e.pointerId, b.dataset.key)
      }
      b.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false })
      b.onclick = (e) => {
        // Assistive / keyboard activation. Pointer events already sent the input.
        if (!e.detail && active()) {
          push('activate', b.dataset.key)
          release('activate')
          focus()
        }
      }
    }
    const has = (k) => {
      if (taps.has(k)) return 1
      for (const key of held.values()) if (k === key) return 1
      return 0
    }
    function advance(dt) {
      for (const [k, len] of taps) {
        if (len <= dt) taps.delete(k)
        else taps.set(k, len - dt)
      }
    }
    return { stick, clear, advance, has, axis: (a, b) => has(a) - has(b) }
  }
  // Short generated, non-musical action feedback, unlocked by a user gesture.
  let ctx, noise, master
  function unlock() {
    if (!window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.connect(ctx.destination)
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      let values = noise.getChannelData(0)
      for (let i = 0; i < values.length; i++) values[i] = Math.random() * 2 - 1
      const volume = () => (master.gain.value = prefs.state.volume / 100)
      volume()
      addEventListener('settingschange', volume)
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  }
  function fx(hz = 300, t = 0.12, volume = 0.15, rough = false, end = hz * 0.4) {
    if (!ctx || !prefs.state.volume) return
    const at = ctx.currentTime,
      amp = ctx.createGain(),
      osc = rough ? ctx.createBufferSource() : ctx.createOscillator()
    let freq
    if (rough) {
      osc.buffer = noise
      osc.loop = true
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      freq = filter.frequency
      osc.connect(filter)
      filter.connect(amp)
    } else {
      osc.type = 'triangle'
      freq = osc.frequency
      osc.connect(amp)
    }
    freq.setValueAtTime(hz, at)
    freq.exponentialRampToValueAtTime(Math.max(5, end), at + t)
    amp.gain.setValueAtTime(volume, at)
    amp.gain.exponentialRampToValueAtTime(0.0001, at + t)
    amp.connect(master)
    osc.start(at)
    osc.stop(at + t)
  }
  document.addEventListener('pointerdown', unlock, { once: true })
  document.addEventListener('keydown', unlock, { once: true })
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {}
  }
  document.querySelectorAll('[data-fullscreen]').forEach((b) => {
    b.hidden = !document.fullscreenEnabled
    b.onclick = fullscreen
  })
  return {
    $,
    clamp,
    mix,
    rng,
    vec,
    add,
    group,
    mat,
    mesh,
    box,
    ball,
    rod,
    loop,
    stroke,
    bake,
    instances,
    dispose,
    display,
    controls,
    fx,
    fullscreen,
    bindThree() {
      T = window.THREE
    },
  }
})()
