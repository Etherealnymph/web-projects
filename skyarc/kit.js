/* Small local helpers for the standalone WebGL game. Coordinates are in metres. */
const Kit = (() => {
  const T = THREE,
    $ = (id) => document.getElementById(id),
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
  // Touch sticks, mouse drag, and optional pointer lock use the same control path.
  function controls(canvas, { active, press, look, fire, lock = false }) {
    const keys = new Set(),
      stick = { x: 0, y: 0 }
    let drag = null,
      joyID = null
    const clear = () => {
      keys.clear()
      drag = joyID = null
      stick.x = stick.y = 0
      fire?.(false)
      if ($('stick')) $('stick').firstElementChild.style.transform = ''
    }
    const onKey = (k, e) => {
      if (!active() || e?.altKey || e?.ctrlKey || e?.metaKey) return
      if (e?.target?.closest?.('input,textarea,select,[contenteditable="true"]')) return
      if ((k === 'Enter' || k === 'Space') && e?.target?.closest?.('button,a')) return
      if (!keys.has(k)) press?.(k)
      keys.add(k)
      if (k === 'Space' || k.startsWith('Arrow')) e?.preventDefault()
    }
    // Pointer actions return to the world. Tab focus still activates controls normally.
    addEventListener('click', (e) => {
      if (
        e.detail &&
        e.target.closest?.('button') &&
        active() &&
        !document.querySelector('dialog[open]')
      )
        canvas.focus({ preventScroll: true })
    })
    addEventListener('keydown', (e) => {
      if (!e.repeat) onKey(e.code, e)
    })
    addEventListener('keyup', (e) => keys.delete(e.code))
    addEventListener('blur', clear)
    canvas.addEventListener('contextmenu', (e) => e.preventDefault())
    canvas.addEventListener('pointerdown', (e) => {
      if (!active()) return
      if (e.button === 2) {
        onKey('Aim')
        return
      }
      if (e.pointerType === 'mouse' && fire) fire(true)
      if (
        lock &&
        e.pointerType === 'mouse' &&
        canvas.requestPointerLock &&
        document.pointerLockElement !== canvas
      ) {
        try {
          canvas.requestPointerLock()?.catch(() => {})
        } catch {}
      }
      if (!drag) {
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
        try {
          canvas.setPointerCapture(e.pointerId)
        } catch {}
      }
    })
    document.addEventListener('pointermove', (e) => {
      if (!active()) return
      if (document.pointerLockElement === canvas) look?.(e.movementX, e.movementY)
      else if (drag && e.pointerId === drag.id) {
        look?.(e.clientX - drag.x, e.clientY - drag.y)
        drag.x = e.clientX
        drag.y = e.clientY
      }
    })
    function up(e) {
      if (e.button === 2) keys.delete('Aim')
      if (drag?.id === e.pointerId) drag = null
      if (e.pointerType === 'mouse' && e.button !== 2) fire?.(false)
    }
    document.addEventListener('pointerup', up)
    document.addEventListener('pointercancel', up)
    const joy = $('stick')
    if (joy) {
      function move(e) {
        if (e.pointerId !== joyID) return
        const b = joy.getBoundingClientRect(),
          r = b.width / 2,
          x = e.clientX - b.left - r,
          y = e.clientY - b.top - b.height / 2
        const f = 1 / Math.max(r * 0.68, Math.hypot(x, y))
        stick.x = x * f
        stick.y = y * f
        joy.firstElementChild.style.transform =
          'translate(' + stick.x * r * 0.61 + 'px,' + stick.y * r * 0.61 + 'px)'
      }
      joy.onpointerdown = (e) => {
        joy.setPointerCapture(e.pointerId)
        joyID = e.pointerId
        move(e)
      }
      joy.onpointermove = move
      joy.onlostpointercapture = () => {
        stick.x = stick.y = 0
        joyID = null
        joy.firstElementChild.style.transform = ''
      }
    }
    document.querySelectorAll('[data-key]').forEach((b) => {
      b.onpointerdown = (e) => {
        b.setPointerCapture(e.pointerId)
        onKey(b.dataset.key)
      }
      b.onlostpointercapture = () => keys.delete(b.dataset.key)
      b.onclick = (e) => {
        if (!e.detail) {
          onKey(b.dataset.key)
          keys.delete(b.dataset.key)
        }
      }
    })
    return {
      keys,
      stick,
      clear,
      has: (k) => Number(keys.has(k)),
      axis: (a, b) => Number(keys.has(a)) - Number(keys.has(b)),
    }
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
  }
})()
