;(() => {
  const { $, display, controls, clamp, fx } = Kit,
    { hubs, Flight, fleet, tasks, weather, distance, nearest, route, move } = Air
  // Continuous filtered propeller / turbine noise, no external audio files.
  let motor = null
  function engine(play) {
    if (!window.AudioContext) return
    if (!motor && play) {
      const ctx = new AudioContext(),
        source = ctx.createBufferSource(),
        gain = ctx.createGain(),
        filter = ctx.createBiquadFilter()
      gain.gain.value = 0
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate),
        v = buffer.getChannelData(0)
      for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1
      source.buffer = buffer
      source.loop = true
      source.connect(filter).connect(gain).connect(ctx.destination)
      filter.type = 'lowpass'
      filter.Q.value = 2.4
      source.start()
      motor = { ctx, filter, gain }
    }
    if (!motor) return
    const { ctx, filter, gain } = motor
    const t = ctx.currentTime
    gain.gain.setTargetAtTime(play ? prefs.state.volume * 0.0038 * (s.grounded ? 0.6 : 1) : 0, t, 0.06)
    if (play)
      filter.frequency.setTargetAtTime(
        (s.plane === 1 ? 54 : 96) + s.throttle * 198 + s.speed * 0.16,
        t,
        0.12,
      )
  }
  let config = { from: 0, to: 1, plane: 0, weather: 0, task: 0, start: 0 }
  let book = { credits: 0, upgrades: fleet.map(() => [0, 0, 0]), runs: [], km: 0 },
    save = null
  try {
    book = JSON.parse(localStorage.getItem('skyarc.book')) || book
    save = JSON.parse(localStorage.getItem('skyarc.flight'))
    config = { ...config, ...JSON.parse(localStorage.getItem('skyarc.options')) }
  } catch {}
  function store(key, data) {
    try {
      localStorage.setItem('skyarc.' + key, JSON.stringify(data))
    } catch {}
  }
  // Keep the menu usable before the renderer and geographic data arrive. A failed
  // local load can be retried without navigating away or discarding the flight.
  const libraries = new Map()
  function getLibrary(name) {
    if (libraries.has(name)) return libraries.get(name)
    const result = new Promise((resolve, reject) => {
      const src = document.createElement('script')
      src.src = name === 'gl' ? 'assets/three.min.js' : 'assets/land.js'
      src.onload = () => {
        if (name === 'gl') Kit.bindThree()
        if (name === 'gl' ? window.THREE : window.coastData) resolve()
        else src.onerror()
      }
      src.onerror = () => {
        libraries.delete(name)
        src.remove()
        reject(new Error('未能读取 ' + src.src.split('/').pop()))
      }
      document.body.append(src)
    })
    libraries.set(name, result)
    return result
  }
  async function ready(...names) {
    $('loadError').hidden = true
    try {
      await Promise.all(names.map(getLibrary))
      return true
    } catch (error) {
      $('loadError').textContent = error.message + '。请检查游戏文件或网络连接后重试。'
      $('loadError').hidden = false
      return false
    }
  }
  addEventListener(
    'load',
    () =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (!navigator.connection?.saveData)
            for (const lib of ['gl', 'coast']) getLibrary(lib).catch(() => {})
        }),
      ),
    { once: true },
  )
  const canvas = $('world')
  let cam,
    screen,
    s,
    view,
    paused = false,
    run = 0,
    prev = 0,
    elapsed = 0,
    playing = false,
    preview,
    previewRotation = -0.64
  const ix = (id) => $(id).selectedIndex
  for (const [id, list] of [
    ['plane', fleet],
    ['weather', weather],
    ['mission', tasks],
  ]) {
    list.forEach((item) => $(id).add(new Option(item.name || item)))
    $(id).onchange = () => {
      config.plane = ix('plane')
      config.weather = ix('weather')
      config.task = ix('mission')
      refresh()
    }
  }
  const km = (d) => (d / 1000).toLocaleString('zh-CN', { maximumFractionDigits: 1 }) + ' km'
  const airport = (h, desc) => '<em>' + desc + '</em><b>' + h.code + '</b>' + h.name
  const clearSave = () => {
    save = null
    store('flight', null)
  }
  function routeLabel(flight) {
    if (flight.task === 4) return '着陆 ' + flight.target.code
    if (flight.task === 1 || flight.task === 3 || flight.task >= 5) return flight.home.code + ' 空域'
    return flight.home.code + ' → ' + flight.target.code
  }
  function refresh(persist = true) {
    const a = hubs[config.from],
      b = hubs[config.to]
    $('origin').innerHTML = airport(a, '出发')
    $('arrival').innerHTML = airport(b, '目的地')
    $('plan').querySelector('span').textContent = '查看航线  ·  ' + km(distance(a, b))
    $('plane').selectedIndex = config.plane
    $('weather').selectedIndex = config.weather
    $('mission').selectedIndex = config.task
    $('brief').textContent = tasks[config.task].brief
    for (const b of $('drills').querySelectorAll('button')) {
      b.setAttribute('aria-pressed', config.task === (b.dataset.scene === 'intercept' ? 5 : 6))
    }
    $('startMode').hidden = config.task === 4
    $('go').firstChild.textContent =
      config.task === 4
        ? '练习着陆 '
        : config.start
          ? config.task === 5
            ? '开始拦截 '
            : config.task === 6
              ? '进入靶场 '
              : '开始巡航 '
          : '跑道起飞 '
    Array.from($('startMode').children).forEach((b, i) =>
      b.setAttribute('aria-pressed', i === config.start),
    )
    $('total').textContent = km(book.km * 1000)
    $('restore').hidden = !save
    if (save) $('restore').textContent = '继续 ' + routeLabel(save) + ' · ' + km(save.distance)
    if (persist) store('options', config)
  }
  // A shared link only pre-fills the form. It must not replace a saved flight.
  const scenes = new Map([
    ['intercept', { from: 'PVG', to: 'SHA', plane: 2, weather: 0, task: 5, start: 1 }],
    ['strike', { from: 'HND', to: 'NRT', plane: 0, weather: 1, task: 6, start: 1 }],
    ['manhattan', { from: 'JFK', to: 'LGA', plane: 0, weather: 0, task: 0, start: 1 }],
    ['sunset', { from: 'PVG', to: 'SHA', plane: 0, weather: 1, task: 0, start: 1 }],
    ['pacific', { from: 'SFO', to: 'HND', plane: 2, weather: 0, task: 2, start: 1 }],
    ['haneda', { from: 'NRT', to: 'HND', plane: 1, weather: 0, task: 4, start: 1 }],
  ])
  function preset(name) {
    if (playing || !scenes.has(name)) return false
    const pick = scenes.get(name)
    const from = hubs.findIndex((h) => h.code === pick.from)
    const to = hubs.findIndex((h) => h.code === pick.to)
    if (from < 0 || to < 0) return false
    config = { ...pick, from, to }
    refresh(false)
    return true
  }
  if (!preset(location.hash.slice(1))) refresh(false)
  ;[...$('startMode').children].forEach(
    (b, i) =>
      (b.onclick = () => {
        config.start = i
        refresh()
      }),
  )
  $('swap').onclick = () => {
    ;[config.from, config.to] = [config.to, config.from]
    refresh()
  }
  document
    .querySelectorAll('[data-close]')
    .forEach((b) => (b.onclick = () => b.closest('dialog').close()))
  $('drills')
    .querySelectorAll('button')
    .forEach((button) => {
      button.onclick = () => {
        const task = button.dataset.scene === 'intercept' ? 5 : 6
        const exit = config.task === task
        config.task = exit ? 0 : task
        if (!exit) {
          config.start = 1
          if (task === 5) config.plane = 2
        }
        refresh()
        $('go').focus({ preventScroll: true })
      }
    })
  document.querySelectorAll('#presets button').forEach((button) => {
    button.onclick = () => {
      if (!preset(button.dataset.scene)) return
      $('guide').close()
      $('go').focus()
    }
  })
  window.addEventListener('hashchange', () => preset(location.hash.slice(1)))
  $('manual').onclick = $('help').onclick = () => {
    $('presets').hidden = playing
    $('guide').showModal()
  }
  // Pan and zoom in geographic coordinates; filtering never changes a destination by itself.
  const atlas = $('atlas'),
    ctx = atlas.getContext('2d')
  let purpose = 'to',
    zoom = 1,
    centre,
    chart,
    selected,
    drag = null
  const track = () => (playing ? [...s.trail, Air.sample(s)] : [])
  function plan() {
    if (!playing) return route(hubs[config.from], hubs[config.to])
    if (s.task === 1) return [s, ...s.course.slice(s.job)]
    if (s.auto && !s.autoLeg) return route(s, move(s.target, Math.PI, 7200)).concat(s.target)
    return route(s, s.target)
  }
  function fit() {
    const f = Air.frameRoute([...track(), ...plan()], atlas.height / atlas.width)
    zoom = f.zoom
    centre = f.centre
  }
  function drawChart() {
    const a = playing ? s : hubs[config.from],
      b = playing ? s.guidance : hubs[config.to]
    const path = plan()
    chart = Globe.chart(
      atlas,
      ctx,
      centre,
      zoom,
      playing ? s.home : a,
      b.code ? b : null,
      path,
      playing ? s : null,
      document.documentElement.dataset.theme === 'dark',
      track(),
    )
    const goal = b.code || '光环 ' + (s.job + 1)
    $('routeDesc').textContent =
      (playing ? '当前位置' : a.code) +
      '  →  ' +
      goal +
      '　' +
      km(distance(a, b)) +
      (playing ? ' · 海拔 ' + Math.round(s.alt) + ' m' : '')
    const bearing = Math.round(Air.mod(Air.bearing(a, path[1] || b) * Air.deg)) % 360
    $('trackKey').hidden = !playing
    $('mapStats').textContent =
      '航向 ' +
      String(bearing).padStart(3, '0') +
      '°　' +
      (playing ? '已飞 ' + km(s.distance) : '目的地标高 ' + Math.round(b.alt) + ' m')
  }
  function listAirports() {
    const q = $('find').value.trim().toUpperCase()
    selected = playing ? s.target.idx : config[purpose]
    const list = hubs.filter((a) => a.name.includes(q) || a.code.includes(q))
    if (playing) list.sort((a, b) => distance(s, a) - distance(s, b))
    $('locations').replaceChildren(
      ...list.map((a) => {
        const el = document.createElement('button')
        el.textContent = a.code + '　' + a.name
        el.setAttribute('aria-pressed', String(a.idx === selected))
        el.onclick = () => choose(a)
        return el
      }),
    )
    if (!list.length) $('locations').textContent = '没有匹配的机场'
  }
  function choose(a) {
    if (playing) {
      if (!s.setDestination(a)) {
        $('routeDesc').textContent = s.note
        return
      }
    } else {
      const alt = purpose === 'from' ? 'to' : 'from'
      if (a.idx === config[alt]) config[alt] = config[purpose]
      config[purpose] = a.idx
      refresh()
    }
    listAirports()
    fit()
    drawChart()
    fx(390, 0.12)
  }
  async function openMap(mode) {
    if (!playing && !(await ready('coast'))) return
    if ($('map').open || $('home').inert) return
    purpose = mode
    if (playing) {
      paused = true
      engine(false)
      input.clear()
    }
    fit()
    if (!playing && mode === 'from') {
      centre = { lat: 9, lon: 20 }
      zoom = 1
    }
    $('mapTitle').textContent = playing
      ? '航图与导航'
      : purpose === 'from'
        ? '选择出发机场'
        : '选择目的机场'
    $('mapDone').textContent = playing ? '返回飞行' : '确定航线'
    $('apRoute').hidden = !playing || s.exercise.intercept || s.task === 6
    $('find').value = ''
    listAirports()
    drawChart()
    $('map').showModal()
  }
  $('find').oninput = listAirports
  $('origin').onclick = () => openMap('from')
  $('arrival').onclick =
    $('plan').onclick =
    $('toggleMap').onclick =
    $('mini').onclick =
      () => openMap('to')
  $('fit').onclick = () => {
    fit()
    drawChart()
  }
  $('global').onclick = () => {
    zoom = 1
    centre = { lat: 0, lon: 0 }
    drawChart()
  }
  $('regional').onclick = () => {
    zoom = 8
    centre = playing ? { ...s } : { ...hubs[selected] }
    drawChart()
  }
  $('local').onclick = () => {
    zoom = 365
    centre = playing ? { ...s } : { ...hubs[selected] }
    drawChart()
  }
  $('nearby').onclick = () => {
    const loc = playing ? s : hubs[config.from]
    const a = [...hubs]
      .filter((a) => playing || a.idx !== loc.idx)
      .sort((a, b) => distance(loc, a) - distance(loc, b))[0]
    choose(a)
    zoom = 32
    drawChart()
  }
  $('map').onclose = () => {
    fingers.clear()
    drag = null
    if (playing) {
      paused = false
      prev = performance.now()
      canvas.focus()
    }
  }
  $('apRoute').onclick = () => {
    if (!s.auto) s.toggleAP()
    $('map').close()
  }
  const fingers = new Map()
  const point = (e) => ({ x: e.clientX, y: e.clientY })
  function pair() {
    const [a, b] = Array.from(fingers.values())
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, len: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) }
  }
  function resizeTo(k, x, y, origin = centre, prev = zoom, sx = x, sy = y) {
    const r = atlas.getBoundingClientRect(),
      cx = r.left + r.width / 2,
      cy = r.top + r.height / 2
    zoom = clamp(k, 1, 1600)
    const d = 360 / r.width
    centre = {
      lon: Air.mod(origin.lon + ((sx - cx) / prev - (x - cx) / zoom) * d + 180) - 180,
      lat: clamp(origin.lat - ((sy - cy) / prev - (y - cy) / zoom) * d, -89.99, 89.99),
    }
    drawChart()
  }
  const change = (f) => {
    zoom = clamp(zoom * f, 1, 1600)
    drawChart()
  }
  $('plus').onclick = () => change(2)
  $('minus').onclick = () => change(0.5)
  atlas.onwheel = (e) => {
    e.preventDefault()
    resizeTo(zoom * (e.deltaY > 0 ? 0.75 : 1.333), e.clientX, e.clientY)
  }
  atlas.onpointerdown = (e) => {
    atlas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, point(e))
    drag = { ...(fingers.size === 1 ? point(e) : pair()), origin: centre, zoom, moved: fingers.size > 1 }
  }
  atlas.onpointermove = (e) => {
    if (!drag || !fingers.has(e.pointerId)) return
    fingers.set(e.pointerId, point(e))
    if (fingers.size > 1) {
      const p = pair()
      resizeTo((drag.zoom * p.len) / drag.len, p.x, p.y, drag.origin, drag.zoom, drag.x, drag.y)
      return
    }
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) drag.moved = true
    if (drag.moved) resizeTo(drag.zoom, e.clientX, e.clientY, drag.origin, drag.zoom, drag.x, drag.y)
  }
  function releaseFinger(e) {
    fingers.delete(e.pointerId)
    drag = fingers.size
      ? {
          ...(fingers.size === 1 ? [...fingers.values()][0] : pair()),
          origin: centre,
          zoom,
          moved: true,
        }
      : null
  }
  atlas.onpointerup = (e) => {
    if (drag && !drag.moved && fingers.has(e.pointerId)) {
      const rect = atlas.getBoundingClientRect(),
        x = ((e.clientX - rect.x) * atlas.width) / rect.width,
        y = ((e.clientY - rect.y) * atlas.height) / rect.height
      const dist = (a) => Math.hypot(chart.x(a.lon) - x, chart.y(a.lat) - y)
      const f = [...hubs].sort((a, b) => dist(a) - dist(b))[0]
      if (dist(f) < 35) choose(f)
    }
    releaseFinger(e)
  }
  atlas.onpointercancel = releaseFinger
  addEventListener('settingschange', () => {
    if ($('map').open) drawChart()
  })
  // The hangar uses exactly the same aircraft meshes as flight.
  function showPlane(index) {
    config.plane = index
    refresh()
    const model = fleet[index],
      mods = book.upgrades[index]
    $('specs').textContent =
      model.type +
      '　·　最高 ' +
      Math.round(model.max * 3.6 * (1 + mods[0] * 0.055)) +
      ' km/h　·　机体 ' +
      (model.hp + mods[1] * 18)
    $('balance').textContent = '可用积分　' + book.credits
    $('mods').replaceChildren(
      ...['发动机', '机体加强', '抗侧风'].map((t, i) => {
        const el = document.createElement('button'),
          cost = 240 * (1 + mods[i])
        el.textContent =
          t + '  Lv.' + mods[i] + '　' + (mods[i] >= 4 ? '已满级' : '升级 ' + cost + ' 分')
        el.disabled = book.credits < cost || mods[i] >= 4
        el.onclick = () => {
          if (el.disabled) return
          mods[i]++
          book.credits -= cost
          store('book', book)
          showPlane(index)
        }
        return el
      }),
    )
    $('airList').replaceChildren(
      ...fleet.map((item, i) => {
        const el = document.createElement('button')
        el.setAttribute('aria-pressed', String(index === i))
        el.textContent = item.name
        el.onclick = () => showPlane(i)
        return el
      }),
    )
    const cv = $('preview')
    if (!preview) {
      const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }),
        scene = new THREE.Scene(),
        camera = new THREE.PerspectiveCamera(41, 1, 0.1, 220)
      Kit.add(scene, new THREE.HemisphereLight(0xffffff, 0xb9d6f2, 1.54))
      Kit.add(scene, new THREE.DirectionalLight(0xffefdb, 2), -4, 12, 2)
      preview = { scene, renderer, camera }
    }
    if (preview.air) {
      preview.scene.remove(preview.air)
      Kit.dispose(preview.air)
    }
    const p = Aircraft(index)
    p.gear.visible = false
    p.engines.visible = false
    preview.air = p.root
    preview.air.scale.setScalar(0.95)
    preview.scene.add(p.root)
  }
  $('hangarBtn').onclick = async () => {
    if (!(await ready('gl')) || $('hangar').open || $('home').inert) return
    $('hangar').showModal()
    showPlane(config.plane)
    const tick = () => {
      if (!$('hangar').open) return
      const cv = $('preview'),
        { scene, camera, air, renderer } = preview
      if (cv.width !== cv.clientWidth * 2 || cv.height !== cv.clientHeight * 2) {
        renderer.setSize(cv.clientWidth * 2, cv.clientHeight * 2, false)
        camera.aspect = cv.clientWidth / cv.clientHeight
        camera.updateProjectionMatrix()
      }
      camera.position.set(0, 11, Math.max(22, 29 / camera.aspect))
      camera.lookAt(0, 0, 0)
      if (!prefs.calm && !drag) previewRotation += 0.003
      air.rotation.y = previewRotation
      renderer.render(scene, camera)
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  $('preview').onpointerdown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag = {}
  }
  $('preview').onpointermove = (e) => {
    if (drag) previewRotation += e.movementX * 0.015
  }
  $('preview').onlostpointercapture = () => (drag = null)
  $('log').onclick = () => {
    $('records').replaceChildren(
      ...book.runs.map((a) => {
        const clickable = a?.trail?.length > 1
        const p = document.createElement(clickable ? 'button' : 'p')
        p.textContent = typeof a === 'string' ? a : a.title
        if (clickable)
          p.onclick = async () => {
            if (await ready('coast')) FlightLog.open(a)
            else $('journal').close()
          }
        return p
      }),
    )
    if (!book.runs.length) $('records').textContent = '完成一趟飞行后，航程、结果和积分会记在这里。'
    $('journal').showModal()
  }
  function pause() {
    if (paused || !playing) return
    paused = true
    engine(false)
    input.clear()
    const ready = s.done
    Air.record(s, true)
    $('playback').hidden = s.trail.length < 2
    $('playback').onclick = () =>
      FlightLog.open({
        title: routeLabel(s) + ' · ' + tasks[s.task].name,
        trail: s.trail,
      })
    if (ready) {
      const credit = s.winner && !s.demo ? Math.round(s.pending + Math.min(2000, s.distance / 5000)) : 0
      book.credits += credit
      book.km += s.distance / 1000
      const title =
        routeLabel(s) +
        ' · ' +
        tasks[s.task].name +
        ' · ' +
        km(s.distance) +
        ' · ' +
        (s.winner ? '完成 +' + credit : '未完成')
      book.runs.unshift({ title, trail: s.trail })
      book.runs = book.runs.slice(0, 30)
      store('book', book)
      clearSave()
      const stats = s.touchdown
        ? '　接地 ' +
          s.touchdown.vertical.toFixed(1) +
          ' m/s　偏离中线 ' +
          s.touchdown.offset.toFixed(1) +
          ' m'
        : ''
      $('report').textContent =
        s.reason + stats + (s.demo ? '　自动示范不计分' : '　+' + credit + ' 积分')
    } else {
      store('flight', s)
      $('report').textContent = tasks[s.task].brief
      if (s.exercise.guns || s.exercise.drops || s.exercise.kills)
        $('report').textContent +=
          '　机枪 ' +
          s.exercise.guns +
          ' 发 · 投弹 ' +
          s.exercise.drops +
          ' 次 · 拦截 ' +
          s.exercise.kills +
          ' 架'
    }
    $('menuTitle').textContent = !ready ? '飞行暂停' : s.winner ? '任务完成' : '飞行中断'
    $('flightInfo').textContent =
      routeLabel(s) + ' · ' + km(s.distance) + ' · ' + Math.floor(s.elapsed) + ' 秒'
    $('resume').hidden = ready
    $('quit').textContent = ready ? '返回机场' : '保存并返回机场'
    $('menu').showModal()
  }
  function resume() {
    paused = false
    $('menu').close()
    prev = performance.now()
    canvas.focus()
  }
  function quit() {
    if (!s.done) {
      save = s
      store('flight', save)
    }
    playing = false
    paused = false
    engine(false)
    run++
    $('menu').close()
    $('hud').hidden = true
    $('home').hidden = false
    view.destroy()
    view = null
    refresh()
  }
  function press(key) {
    if (key === 'Escape') pause()
    if (key === 'KeyH') $('keystrip').hidden = !$('keystrip').hidden
    if (['KeyB', 'KeyC', 'KeyE', 'KeyF', 'KeyX'].includes(key)) s.command(key, view.groundAt)
    if (key === 'KeyG') {
      if (s.grounded || s.auto) s.say('自动驾驶或地面滑行时由系统管理')
      else {
        s.gear = !s.gear
        s.say(s.gear ? '正在放下起落架' : '正在收起起落架')
        fx(130, 0.52, 0.23, true)
      }
    }
    if (key === 'KeyZ' || (key === 'KeyP' && s.task === 6)) {
      if (s.exercise.follow) s.exercise.follow = false
      else if (s.shots.some((p) => p.bomb)) s.exercise.follow = true
      else s.say('投弹后按 Z 跟随炸弹', 1.65)
      return
    }
    if (key === 'KeyV') {
      s.exercise.follow = false
      s.view = (s.view + 1) % 4
      s.say(['追尾视角', '驾驶舱', '侧后视角', '机背俯视'][s.view], 1.45)
    }
    if (key === 'KeyP') s.toggleAP()
    if (key === 'KeyM') openMap('to')
    if (key === 'KeyR') s.level()
    if (key === 'KeyT') s.toggleRate()
  }
  const input = controls(canvas, {
    active: () => playing && !paused,
    press,
    look: (x, y) => view.look(x, y),
  })
  for (const [el, key] of Object.entries({
    auto: 'KeyP',
    gear: 'KeyG',
    camera: 'KeyV',
    level: 'KeyR',
    speed: 'KeyT',
  }))
    $(el).onclick = () => press(key)
  $('capture').onclick = () => view.capture()
  $('pause').onclick = pause
  $('quit').onclick = quit
  $('resume').onclick = resume
  $('menu').oncancel = (e) => {
    e.preventDefault()
    if (s.done) quit()
    else resume()
  }
  $('again').onclick = () => {
    config = {
      ...config,
      from: s.home.idx,
      to: s.target.idx,
      task: s.task,
      weather: s.weather,
      plane: s.plane,
    }
    quit()
    start(false)
  }
  addEventListener('blur', pause)
  addEventListener('pagehide', () => {
    if (playing && !s.done) store('flight', s)
  })
  async function start(saved) {
    if (!$('preflight').hidden || playing) return
    if (!saved) store('options', config)
    s = new Flight({ ...config, upgrades: [...book.upgrades[config.plane]] })
    if (saved) {
      Object.assign(s, save)
      if (!save.exercise) Air.exercises.init(s)
      if (!Array.isArray(save.trail)) s.trail = [Air.sample(s)]
      s.rate = 1
    }
    $('preflightRoute').textContent = routeLabel(s)
    $('home').inert = true
    $('preflight').hidden = false
    engine(true)
    // Show the flight's route before the initial GPU upload and shader warm-up.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    try {
      if (!(await ready('gl', 'coast'))) {
        engine(false)
        return
      }
      cam ??= new THREE.PerspectiveCamera(60, 1, 0.7, 205000)
      screen ??= display(canvas, cam)
      if (!screen) {
        engine(false)
        return
      }
      view = SkyView(s, cam, screen)
      screen.resize()
      view.draw(0)
    } catch (error) {
      view?.destroy()
      view = null
      engine(false)
      console.error(error)
      $('warning').showModal()
      return
    } finally {
      $('preflight').hidden = true
      $('home').inert = false
    }
    $('home').hidden = true
    $('hud').hidden = false
    $('keystrip').hidden = false
    input.clear()
    paused = false
    playing = true
    canvas.focus({ preventScroll: true })
    prev = performance.now()
    elapsed = 0
    const token = ++run
    function frame(now) {
      if (token !== run || !playing) return
      const raw = Math.max(0.0001, (now - prev) / 1000)
      prev = now
      if (!paused) {
        const { axis, stick, has } = input,
          gain = clamp((Number(prefs.state.sensitivity) || 100) / 100, 0.5, 1.25),
          pull = prefs.state.pitch === 'push' ? -1 : 1,
          dt = Math.min(raw, 0.13)
        const keys = {
          pitch: clamp(axis('ArrowDown', 'ArrowUp') + stick.y, -1, 1) * gain * pull,
          roll: clamp(axis('ArrowRight', 'ArrowLeft') + stick.x, -1, 1) * gain,
          yaw: axis('KeyD', 'KeyA') * gain,
          power: axis('KeyW', 'KeyS'),
          boost: has('ShiftLeft'),
          fire: has('Space'),
        }
        s.tick(dt, keys, view.groundAt)
        input.advance(dt)
        screen.frame(raw)
        view.draw(dt, keys)
        engine(true)
        elapsed += dt
        if (elapsed > 7 && !s.done) {
          elapsed = 0
          store('flight', s)
        }
        if (s.done) pause()
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
  $('go').onclick = () => start(false)
  $('restore').onclick = () => start(true)
})()
