/* Top-level input, HUD and simulation clock. The menu, camera and run pause
   are independent so changing a preference never advances a paused train. */
;(() => {
  const $ = (id) => document.getElementById(id),
    all = (s) => document.querySelectorAll(s)
  const game = $('game'),
    canvas = $('world'),
    icon = SymbolRV
  const { Trip, clamp, mod, clock, cameras, modes, weather } = Rail
  const sound = new RailSound(),
    book = new RideBook(notify),
    desk = new TravelDesk(),
    aide = new DrivingAid(),
    firebox = new SteamDesk()
  const rates = [1, 2, 4, 8, 0.5]
  let world,
    t,
    view,
    ready = false,
    paused = false,
    rate = 1,
    actualRate = 1,
    photo = false,
    frozen = true,
    hidden = false,
    stamp = true
  let frame = performance.now(),
    hudTime = 0,
    dirty = true,
    noticeTimer,
    introTimer,
    qualityDirty = false,
    booting = false
  let lost = false,
    shotBusy = false,
    guided = false
  let previousWeather = -1,
    wasNight = false
  const filterList = [
    'none',
    'sepia(.24) contrast(1.15) saturate(.86)',
    'saturate(.82) hue-rotate(12deg) brightness(1.12)',
    'sepia(.27) saturate(1.27) contrast(1.07)',
    'grayscale(1) contrast(1.15)',
  ]
  const buttonName = (el, name) => {
    el.setAttribute('aria-label', name)
    el.title = name
  }
  const text = (name, value) => {
    const el = $(name),
      next = String(value)
    if (el.textContent !== next) el.textContent = next
  }
  function notify(str, duration = 2360) {
    clearTimeout(noticeTimer)
    if (
      world?.stand &&
      view?.effective === 1 &&
      !view.walk &&
      !view.director &&
      !hidden &&
      !photo
    ) {
      world.stand.notice(str, duration)
      $('message').hidden = true
      dirty = true
      return
    }
    if (!str || hidden || view?.director) {
      $('message').hidden = true
      return
    }
    $('intro').hidden = true
    text('message', str)
    $('message').hidden = false
    noticeTimer = setTimeout(() => {
      $('message').hidden = true
    }, duration)
  }
  function error(message, detail) {
    ready = false
    sound.mute(true)
    $('boot').hidden = false
    $('boot').querySelector('p').textContent = message
    $('boot').querySelector('.progress').hidden = true
    $('again').hidden = false
    if (detail) console.error(detail)
  }
  function anyDialog() {
    return !!document.querySelector('dialog[open]')
  }
  function unhold() {
    view?.walk?.stop()
    releaseGrip()
    for (const id of [...held.keys()]) release(id)
    for (const element of all('[data-hold]')) element.classList.remove('pressed')
    touches.clear()
    gaze.clear()
    lastTap = null
    if (sound.ringing) sound.horn(false, t)
  }
  function dismiss() {
    aide.toggle(false)
    firebox.open(false)
    $('views').hidden = $('sky').hidden = true
    if (view) $('coachTools').hidden = view.effective !== 2
    $('skyButton').setAttribute('aria-expanded', 'false')
    $('viewsButton').setAttribute('aria-expanded', 'false')
  }
  function layer() {
    const none = hidden || view.director
    $('hud').hidden = none || photo || !!view.walk
    $('walkway').hidden = !view.walk
    $('photo').hidden = none || !photo
    $('shade').hidden = none || photo
    game.classList.toggle('clean', none)
    $('message').hidden = true
    $('intro').hidden = true
    dismiss()
    dirty = true
    hudTime = 0
  }
  function modal(id) {
    unhold()
    dismiss()
    const dialog = $(id)
    if (!dialog.open) dialog.showModal()
  }
  function close() {
    const d = [...all('dialog[open]')].pop()
    if (d) d.close()
  }
  function leaveDialogs() {
    for (const d of all('dialog[open]')) d.close()
  }
  function store() {
    if (ready && t && !booting) book.session(t, view, guided)
  }
  function run(next, cam = 0, flip = false, guide = false, car = null) {
    guided = guide
    sound.cancelSpeech()
    booting = true
    unhold()
    dismiss()
    leaveDialogs()
    paused = hidden = photo = false
    frozen = true
    actualRate = rate = 1
    canvas.style.filter = ''
    t = next
    world.stand.reset()
    world.load(t)
    view = world.view
    view.change(cam)
    if (car != null && world.train.cars[car]?.number) view.car = car
    view.flip = flip
    if (cam || flip) world.paint(0)
    previousWeather = -1
    book.add(t)
    qualityDirty = false
    ready = true
    booting = false
    frame = performance.now()
    $('boot').hidden = true
    layer()
    sync(true)
    store()
    canvas.focus({ preventScroll: true })
  }
  function first() {
    const query = new URLSearchParams(location.search)
    const opts = {}
    for (const k of ['train', 'route', 'hour', 'mode', 'start', 'weather', 'stop']) {
      if (!query.has(k)) continue
      const raw = query.get(k)
      let n = Number(raw)
      if (!Number.isFinite(n) && (k === 'route' || k === 'train')) {
        n = Rail[k === 'route' ? 'routes' : 'trains'].findIndex((x) => x.id === raw)
      }
      if (Number.isFinite(n) && n >= 0) opts[k] = k === 'stop' ? Math.floor(n) : n
    }
    if (query.has('reverse')) opts.reverse = query.get('reverse') !== '0'
    if (query.has('long'))
      opts.long = Rail.RANGES[Number(query.get('long'))] ? Number(query.get('long')) : 1
    if (query.has('through')) opts.endToEnd = query.get('through') !== '0'
    const preset = Object.keys(opts).length > 0
    // A fresh-entry link starts a new ride once. Reloading the same tab
    // after driving should restore its progress, including on file://.
    const fresh =
      query.has('new') && performance.getEntriesByType('navigation')[0]?.type !== 'reload'
    const last = preset || fresh ? null : book.last()
    // A fresh journey starts at the platform, in the driver's seat.
    // An explicit camera or scenery preset can start on the approach.
    opts.mode ??= 2
    opts.long ??= 1
    if (!preset) opts.start = 1
    const camera = Number.parseInt(query.get('view'), 10)
    const trip = last ? last.t : new Trip(opts)
    if (opts.weather === 6 && opts.hour == null) trip.setWeather(6)
    run(
      trip,
      Number.isFinite(camera)
        ? mod(camera - 1, cameras.length)
        : (last?.view ?? (trip.auto ? 0 : 1)),
      last?.flip || false,
      last?.guided || false,
      last?.car,
    )
    if (last) notify('继续上次的行程 · ' + trip.route.name)
    else if (trip.service) notify('值乘 ' + trip.legCount + ' 站 · W 发车，A 查看时刻表', 5000)
    else if (!trip.challenge) {
      $('intro').hidden = false
      clearTimeout(introTimer)
      introTimer = setTimeout(() => {
        $('intro').hidden = true
      }, 5800)
    }
  }
  function sync(force = false) {
    if (!ready) return
    if (view.walk) return
    const available = PlatformWalk.can(t)
    $('disembark').hidden =
      !available ||
      photo ||
      paused ||
      !aide.panel.hidden ||
      !firebox.panel.hidden ||
      !$('views').hidden ||
      !$('sky').hidden
    if (available)
      text('waitTrain', t.auto ? '发车前 ' + Math.ceil(t.dwell / actualRate) + ' 秒' : 'F4')
    const kph = Math.round(t.v * 3.6),
      manual = !t.auto,
      phase = t.phase
    text('line', t.route.name)
    text('model', t.train.fullName)
    text('from', t.location)
    text('to', t.goal)
    text('speed', kph)
    text('limit', t.limit)
    text('clock', clock(t.hour))
    text('skyClock', clock(t.hour))
    const metres = Math.max(0, t.remaining),
      progress = clamp(1 - metres / t.interval, 0, 1)
    const rem =
      metres > 999
        ? (metres / 1000).toFixed(2) + ' km'
        : (metres < 60 && manual ? metres.toFixed(1) : Math.round(metres)) + ' m'
    text(
      'remaining',
      t.open ? (t.auto ? Math.max(0, Math.ceil(t.dwell)) + ' 秒后发车' : '按 + 发车') : rem,
    )
    text(
      'segment',
      t.open
        ? (t.stationIndex === 0 || t.stationIndex === t.route.stops.length - 1) && t.calls
          ? '折返 · 往' + t.terminus
          : t.phase
        : t.mode === 1
          ? '途经'
          : t.service
            ? Math.min(t.legCount, t.reports.length + 1) +
              '/' +
              t.legCount +
              ' 站 · ' +
              Math.round(t.legSeconds) +
              '/' +
              t.due +
              ' s'
            : t.challenge
              ? '目标站 · ' + t.legSeconds.toFixed(1) + ' s'
              : t.kind === 'bridge'
                ? '跨江大桥'
                : t.kind === 'tunnel'
                  ? '穿山隧道'
                  : t.remaining < 355
                    ? '即将进站'
                    : '往' + t.terminus,
    )
    $('position').style.width = (progress * 100).toFixed(2) + '%'
    $('station')
      .querySelector('button')
      .setAttribute(
        'aria-label',
        t.location +
          ' 到 ' +
          t.goal +
          '，' +
          (t.open ? '停靠中' : '剩余 ' + rem) +
          '，查看沿线站点',
      )
    text('state', phase)
    const locked = t.holdSpeed > 0
    $('speedKeeper').setAttribute('aria-pressed', String(locked))
    text('speedKeeper', locked ? '解除' : '定速')
    text(
      'gear',
      t.emergency
        ? '按 B 解除'
        : t.open
          ? '按 + 发车'
          : t.auto
            ? '目标 ' + t.cruise
            : t.effort === 0
              ? locked
                ? Math.round(t.holdSpeed * 3.6) + ' km/h'
                : '0 档'
              : (t.effort > 0 ? '牵引 ' : '制动 ') + Math.abs(t.effort) + ' 档',
    )
    const red = t.emergency || kph > t.limit + 1
    $('dash').classList.toggle('warn', red)
    $('level').style.width =
      clamp(t.brake > 0 ? t.brake : t.power || (t.v * 3.6) / t.top, 0, 1) * 100 + '%'
    $('brake').classList.toggle('on', t.emergency)
    $('brake').setAttribute('aria-pressed', String(t.emergency))
    $('training').hidden = !manual || t.open || t.doors > 0.01
    if (!t.auto && !$('training').hidden) {
      const stop = t.stopDistance,
        margin = t.remaining - stop
      const now = margin < t.brakeCue && margin > -12
      const onTarget = t.effort === -8 && Math.abs(margin) <= 11.8 && !t.emergency
      const late = margin < -0.72
      const overrun = t.effort === -8 && margin < -11.85 && !t.emergency
      const title = t.emergency
        ? '紧急制动已启用'
        : onTarget
          ? '制动中 · 预计停准'
          : t.remaining < 0
            ? '已经过标'
            : t.v < 0.19
              ? '尚未到站'
              : late
                ? '需要立即制动'
                : now
                  ? '现在制动'
                  : margin < t.v * 2 + 4
                    ? '准备制动'
                    : '预计停车距离'
      const hint = t.emergency
        ? '再按 B 解除，解除后重新给档'
        : onTarget
          ? '保持制动 · 预计' +
            (Math.abs(margin) < 0.1
              ? '正点停靠'
              : (margin < 0 ? '超出' : '提前') + Math.abs(margin).toFixed(1) + ' 米停下')
          : t.v < 0.19
            ? t.remaining < 90
              ? '轻按 + 继续接近停车标'
              : '长按 + 或 W 增加牵引起步'
            : late
              ? '立刻减速，越过站牌 12 米将错过车站'
              : now
                ? '按 V 或轻触常用制动，保持到停车'
                : t.brake > 0.87
                  ? '即将提前停下，点惰行让车继续走'
                  : actualRate < rate
                    ? '已放慢 · 距建议制动点 ' + Math.round(margin) + ' 米，准备按 V'
                    : '距离相等时按 V，停在站牌前后 12 米内'
      text('brakeTitle', overrun ? '常用制动已满' : title)
      text('brakeDistance', stop.toFixed(1) + ' / ' + Math.max(0, t.remaining).toFixed(1) + ' m')
      text('brakeHint', overrun ? t.overrunAdvice : hint)
      $('training').classList.toggle('far', margin > Math.max(t.v * 8, 345) && !t.emergency)
      $('training').classList.toggle('warn', !onTarget && (late || now))
      $('training').classList.toggle('onTarget', onTarget)
      $('brakeProgress').firstElementChild.style.width =
        clamp((stop / Math.max(0.01, t.remaining)) * 100, 0, 100) + '%'
    }
    game.classList.toggle('manual', manual)
    game.classList.toggle('cab', view.effective === 1)
    const seat = view.effective === 2
    $('coachTools').hidden =
      !seat || !$('views').hidden || !$('sky').hidden || !aide.panel.hidden || !firebox.panel.hidden
    game.classList.toggle('passenger', seat)
    game.classList.toggle('isInTrain', seat || view.effective === 1)
    if (seat) {
      const aisle = t.seatMode === 2,
        crew = view.coach.crew
      text('seatMode', crew ? ['入座', '靠窗'][t.seatMode] : ['入座', '过道', '靠窗'][t.seatMode])
      text('otherSide', aisle ? '转身' : '换一侧')
      text('drape', ['半掩', '拉帘', '开帘'][t.drape])
      $('drape').hidden = aisle
      $('reading').setAttribute('aria-pressed', t.reading ? 'true' : 'false')
      const buttons = [
        document.querySelector('[data-do=prevRow]'),
        document.querySelector('[data-do=nextRow]'),
      ]
      buttons.forEach((b, i) => {
        b.hidden = !aisle
        b.disabled = t.row === (i ? 1 : -1) * view.coach.prev
      })
    }
    const scenic = view.view === 8 || view.view === 9
    $('takeScene').hidden = !scenic || t.challenge || t.open || t.doors > 0 || t.emergency
    if (scenic) text('takeScene', view.view === 8 ? '从桥头看起' : '从出洞前看起')
    consoleView()
    aide.sync(t, world.other.type, text)
    firebox.sync(t, view.effective === 1, text)
    $('paused').hidden = !paused
    if (force) {
      $('pause').innerHTML = icon(paused ? 'play' : 'pause')
      buttonName($('pause'), paused ? '继续 (P)' : '暂停 (P)')
      audioIcon()
    }
    $('drive').querySelector('span').textContent = t.service ? '时刻表' : modes[t.mode]
    buttonName($('drive'), t.service ? '本次行车时刻表 (A)' : '切换自动和手动驾驶 (A)')
    $('viewsButton').querySelector('span').textContent = cameras[view.effective]
    const isNight = t.hour >= 19 || t.hour < 5.2
    if (previousWeather !== t.weather || force || isNight !== wasNight) {
      wasNight = isNight
      previousWeather = t.weather
      $('skyButton').querySelector('i').innerHTML = icon(
        t.hour >= 19 || t.hour < 5.2
          ? t.weather === 0
            ? 'moon'
            : desk.symbols[t.weather]
          : desk.symbols[t.weather],
      )
      buttonName($('skyButton'), weather[t.weather] + ' · 时间与天气 (T)')
      for (const node of all('[data-weather]'))
        node.classList.toggle('on', Number(node.dataset.weather) === t.weather)
    }
    if (document.activeElement !== $('hour')) $('hour').value = Math.floor(t.hour * 60)
    if (document.activeElement !== $('timeScale')) $('timeScale').value = t.timeScale
    text('rate', actualRate + '×')
    $('rate').classList.toggle('slowing', actualRate < rate)
    $('rate').title =
      actualRate < rate ? '制动提示时减速 · 常用制动后恢复 ' + rate + '×' : '行车倍速 (G)'
    const assignment = FieldGuide.tasks[t.routeId]
    const can = FieldGuide.ready(t, view)
    const done = book.data.captures[t.route.id]
    $('assignment').hidden = !guided || manual || done || paused
    if (!$('assignment').hidden) {
      text('guideName', assignment.title + (can ? '  ·  现在拍摄' : '  ·  等待取景'))
      $('assignment').classList.toggle('lit', can)
      text('guideCaption', can ? '点击定格，再按快门' : assignment.caption)
    }
    $('captureTip').hidden = !(photo && !done && (can || guided))
    if (!$('captureTip').hidden)
      text('captureTip', can ? '快门收集 · ' + assignment.title : assignment.caption)
  }
  function audioIcon() {
    const on = sound.enabled && prefs.state.volume > 0
    $('audio').innerHTML = icon(on ? 'audio' : 'mute')
    buttonName($('audio'), on ? '关闭音效 (M)' : '开启音效 (M)')
    $('audio').setAttribute('aria-pressed', String(on))
  }
  function setCamera(index, announce = true) {
    releaseGrip()
    world.stand.page = 0
    gaze.clear()
    lastTap = null
    view.change(index)
    view.update(0, prefs.calm)
    dismiss()
    dirty = true
    if (announce && (!paused || view.effective === 1)) notify(cameras[view.view] + '视角', 1150)
    sync(true)
    store()
  }
  function skyChange() {
    sync(true)
    dirty = true
  }
  function skyToggle() {
    const show = $('sky').hidden
    dismiss()
    $('sky').hidden = !show
    $('skyButton').setAttribute('aria-expanded', String(show))
    skyChange()
  }
  function viewsToggle() {
    const show = $('views').hidden
    dismiss()
    for (const n of all('[data-view]'))
      n.classList.toggle('on', Number(n.dataset.view) === view.view)
    $('views').hidden = !show
    $('viewsButton').setAttribute('aria-expanded', String(show))
    if (show) $('coachTools').hidden = true
  }
  function toggleAid() {
    const show = aide.panel.hidden
    dismiss()
    aide.toggle(show)
    $('intro').hidden = $('message').hidden = true
    sync()
  }
  aide.dash.onclick = () => toggleAid()
  aide.dash.onkeydown = (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.stopPropagation()
      e.preventDefault()
      if (!e.repeat) toggleAid()
    }
  }
  function setAim(index) {
    aide.apply(t, index, power)
    dirty = true
    sync()
  }
  aide.slider.oninput = () => setAim(null)
  for (const [index, button] of aide.buttons.entries()) button.onclick = () => setAim(index)
  function journal(tab) {
    book.release()
    book.tab = tab
    for (const node of all('[data-note]')) node.classList.toggle('on', node.dataset.note === tab)
    const page = $('logPage')
    if (tab === 'gallery') book.gallery(page)
    else
      page.innerHTML =
        tab === 'stamps'
          ? book.stamps(t)
          : tab === 'guide'
            ? FieldGuide.shelf(book.data)
            : book.map(t)
    page.scrollTop = 0
    modal('log')
  }
  $('log').addEventListener('close', () => book.release())
  function showPic(n) {
    book.current = n
    const item = book.photos[n]
    if (!item) return
    $('print').src = book.urls[n]
    text('photoLabel', item.name)
    text('discard', '删除这张')
    modal('enlarge')
  }
  function photograph() {
    leaveDialogs()
    if (view.director) view.auto(false)
    hidden = false
    photo = !photo
    frozen = true
    $('filter').value = 0
    $('exposure').value = 100
    $('bank').value = 0
    view.bank = 0
    canvas.style.filter = ''
    $('grid').hidden = true
    $('photo').querySelector('[data-do="grid"]').classList.remove('on')
    $('photo').querySelector('[data-do="stamp"]').classList.toggle('on', stamp)
    freezeLabel()
    layer()
    sync(true)
    if (photo && $('captureTip').hidden) notify('已定格 · 拖动取景，按快门存入相册', 2200)
  }
  function freezeLabel() {
    $('freeze').innerHTML = icon(frozen ? 'play' : 'pause') + (frozen ? '继续行驶' : '定格')
  }
  function applyFilter() {
    const str = filterList[Number($('filter').value)]
    canvas.style.filter =
      (str === 'none' ? '' : str + ' ') + 'brightness(' + Number($('exposure').value) / 100 + ')'
    view.bank = (Number($('bank').value) * Math.PI) / 180
    dirty = true
  }
  async function shoot(download = false) {
    if (shotBusy) return
    shotBusy = true
    try {
      sound.event('snapshot')
      const capture = t,
        hit = !view.walk && !book.data.captures[t.route.id] && FieldGuide.ready(t, view)
      await book.take(world.capture(canvas.style.filter, stamp), t, download)
      if (hit) {
        book.data.captures[capture.route.id] = true
        book.write('log', book.data)
        if (t === capture) guided = false
        notify(
          '已收集「' +
            FieldGuide.tasks[capture.routeId].title +
            '」 · ' +
            Object.keys(book.data.captures).length +
            ' / ' +
            FieldGuide.tasks.length,
        )
        sync()
      }
    } catch {
      notify('保存失败，请检查本机存储空间')
    } finally {
      shotBusy = false
    }
  }
  function lever(n) {
    if (photo || t.result) return
    if (paused) {
      paused = false
      sync(true)
    }
    const wait = t.open
    if (t.auto && view.effective === 1) t.switchControl()
    t.stepLever(n)
    if (wait && n < 0) notify('向前推手柄或按 W 发车')
    else if (t.auto && !wait && !t.doors) text('gear', '目标 ' + t.cruise)
    dirty = true
    hudTime = 0
  }

  function equipment(k) {
    const i = Instruments.controls.findIndex((q) => q[0] === k)
    if (i < 0 || t.result) return
    const name = Instruments.controls[i][1]
    const msg = k === 'doors' ? t.doorsButton() : ''
    if (k === 'headlights') t.headMode = mod(t.headMode + 1, 3)
    if (k === 'wipers') t.wipeMode = mod(t.wipeMode + 1, 4)
    if (k === 'cabLight') t.cabLight = !t.cabLight
    view.cab.switches.push(i)
    sound.hit(1131, 0.104, 0.038)
    sound.hit(567, 0.061, 0.046, 0.05)
    const status = msg || name + ' · ' + Instruments.values(t)[i]
    notify(status, 1500)
    dirty = true
    hudTime = 0
    sync(true)
  }
  function releaseGrip() {
    world?.stand?.cancel()
  }
  function consoleView() {
    const visible = world.stand.active(view)
    $('cabInputs').hidden = !visible
    game.classList.toggle('desk', visible)
    if (visible) world.stand.sync(t, view)
  }
  function driver() {
    if (t.service) {
      journal('map')
      return
    }
    if (!t.switchControl()) {
      notify('精准停靠使用手动驾驶')
      return
    }
    if (!paused) notify(t.auto ? '自动停站已接管' : '手动驾驶 · W / S 调档，V 制动，X 惰行')
    sync(true)
    dirty = true
  }
  function power(value) {
    const old = t.effort
    if (t.challenge && t.result) return
    if (t.open && value <= 0) {
      notify('向前推或按 W 关门发车')
      return
    }
    t.setNotch(value)
    if (old !== value) sound.event('click')
    if (paused) {
      paused = false
      sync(true)
    }
    dirty = true
    hudTime = 0
  }
  function audioToggle() {
    if (prefs.state.volume === 0) {
      modalSound()
      return
    }
    const active = sound.set(!sound.enabled)
    audioIcon()
    notify(
      active
        ? prefs.state.announce === 'voice' && !sound.voice
          ? '已开启音效 · 本机暂无中文语音，使用字幕'
          : '已开启列车与环境音效'
        : '已静音',
      1850,
    )
  }
  function modalSound() {
    const b = document.querySelector('#tools [data-settings]')
    b.click()
    requestAnimationFrame(() => prefs.dialog.querySelector('[data-pref="volume"]')?.focus())
  }
  function cancelClean() {
    if (view.director) view.auto(false)
    hidden = false
    layer()
    sync(true)
  }
  function director() {
    if (photo) return
    view.auto()
    hidden = false
    layer()
  }
  function retry() {
    run(t.retry(), view.view)
  }
  function disembark() {
    if (!PlatformWalk.can(t)) return notify('停稳开门后，按 F4 下车')
    if (view.director) view.auto(false)
    unhold()
    paused = hidden = photo = false
    view.walk = new PlatformWalk(t, view)
    if (t.auto) t.dwell = Math.max(6, t.dwell)
    layer()
    frame = performance.now()
    canvas.focus({ preventScroll: true })
  }
  function board(seat, hotspot = false) {
    const visit = view.walk
    if (!visit || (seat && t.doors <= 0.88)) return
    unhold()
    const entry = hotspot ? visit.hotspot : visit.nearest
    if (seat) visit.choose(entry, view)
    view.walk = null
    layer()
    setCamera(seat ? 2 : 1, false)
    notify(
      seat
        ? entry
          ? '已进入 ' + entry.number + ' 号车厢'
          : '已回到值乘室'
        : t.auto
          ? '返回驾驶室 · 即将发车'
          : '返回驾驶室 · W 发车',
    )
    canvas.focus({ preventScroll: true })
  }
  function action(k, node) {
    if (view.walk && !['walkBack', 'walkBoard', 'walkPhoto', 'walkTurn', 'expand'].includes(k))
      return
    switch (k) {
      case 'platform':
        disembark()
        break
      case 'walkBack':
        board(false)
        break
      case 'walkBoard':
        board(true, node === $('walkDoor'))
        break
      case 'walkPhoto':
        shoot()
        break
      case 'walkTurn':
        view.walk?.turn()
        break
      case 'boiler': {
        if (!t.steam) {
          notify('蒸汽机车可使用司炉功能')
          break
        }
        const show = firebox.panel.hidden
        dismiss()
        firebox.open(show)
        $('intro').hidden = $('message').hidden = true
        sync()
        break
      }
      case 'stoke':
      case 'vent':
      case 'fill':
      case 'fireman': {
        const status = t.operateBoiler(k)
        if (!status) break
        sound.event('click')
        if (k === 'stoke') sound.hit(299, 0.43, 0.71, 0.04)
        if (k === 'fill') sound.hit(1160, 0.24, 0.3, 0.08)
        if (firebox.panel.hidden) notify(status, 1830)
        sync()
        dirty = true
        store()
        break
      }
      case 'aide':
        toggleAid()
        break
      case 'plan':
        leaveDialogs()
        dismiss()
        unhold()
        desk.open(t)
        break
      case 'next':
        desk.next()
        break
      case 'begin':
        {
          const next = desk.create()
          run(next, next.auto ? 0 : 1)
        }
        break
      case 'close':
        close()
        break
      case 'dismiss':
        dismiss()
        break
      case 'help':
        modal('help')
        break
      case 'endGuide':
        guided = false
        sync()
        store()
        break
      case 'settings':
        unhold()
        dismiss()
        break
      case 'journey':
        journal('map')
        break
      case 'journal':
        journal('stamps')
        break
      case 'audio':
        audioToggle()
        break
      case 'sky':
        skyToggle()
        break
      case 'outside':
        setCamera(0)
        break
      case 'views':
        viewsToggle()
        break
      case 'director':
        director()
        break
      case 'photo':
        photograph()
        break
      case 'grid':
        $('grid').hidden = !$('grid').hidden
        node.classList.toggle('on', !$('grid').hidden)
        break
      case 'stamp':
        stamp = !stamp
        node.classList.toggle('on', stamp)
        notify(stamp ? '照片将附上行程信息' : '照片将不带文字')
        break
      case 'clean':
        hidden = !hidden
        layer()
        break
      case 'freeze':
        frozen = !frozen
        freezeLabel()
        break
      case 'cycle':
        setCamera(view.view + 1)
        applyFilter()
        break
      case 'shoot':
        shoot()
        break
      case 'download':
        shoot(true)
        break
      case 'savePhoto': {
        const p = book.photos[book.current]
        if (p) book.download(p.blob, p.filename)
        break
      }
      case 'discard':
        if (node.textContent === '确认删除') {
          book
            .remove()
            .then(() => {
              $('enlarge').close()
              journal('gallery')
            })
            .catch(() => text('discard', '无法删除'))
        } else text('discard', '确认删除')
        break
      case 'desk': {
        releaseGrip()
        const deskOn = view.view === 1 && !view.atDesk
        if (view.view !== 1) setCamera(1, false)
        view.atDesk = deskOn
        world.stand.page = deskOn ? 1 : 0
        view.update(0, prefs.calm)
        layer()
        sync(true)
        break
      }
      case 'seat':
      case 'prevRow':
      case 'nextRow':
      case 'reading':
      case 'drape':
      case 'side':
        if (view.effective !== 2) break
        if (k === 'side') view.flip = !view.flip
        if (k === 'seat') {
          t.seatMode = (t.seatMode + 1) % (view.coach.crew ? 2 : 3)
          if (t.seatMode !== 2) t.row = 0
          notify(
            ['靠窗 · 拖动环视', '座席 · 拖动环视', '过道 · 左右方向键前后走动'][t.seatMode],
            1630,
          )
        }
        if (k === 'drape') {
          if (t.seatMode === 2) t.seatMode = 0
          t.drape = (t.drape + 1) % 3
        }
        if (k === 'reading') t.reading = !t.reading
        if (k === 'nextRow' || k === 'prevRow') {
          if (t.seatMode !== 2) break
          t.row = clamp(t.row + (k === 'nextRow' ? 1 : -1), -view.coach.prev, view.coach.prev)
        } else if (k !== 'reading') {
          view.dx = view.dy = 0
          view.zoom = 1
        }
        dirty = true
        hudTime = 0
        sync()
        break
      case 'pause':
        if (photo) {
          frozen = !frozen
          freezeLabel()
          break
        }
        paused = !paused
        if (paused) {
          unhold()
          $('message').hidden = true
          world.stand.notice('', 0)
        }
        dirty = true
        sync(true)
        store()
        break
      case 'drive':
        driver()
        break
      case 'less':
        lever(-1)
        break
      case 'more':
        lever(1)
        break
      case 'holdSpeed': {
        if (t.toggleHold()) {
          const held = t.holdSpeed > 0
          sound.event('click')
          notify(
            held
              ? '定速 ' + Math.round(t.holdSpeed * 3.6) + ' km/h · 到站需自行制动'
              : '定速解除 · 零位惰行',
            1950,
          )
        } else notify(t.emergency ? '先按 B 解除紧急制动' : '车门关闭并起步后可定速')
        sync(true)
        dirty = true
        break
      }
      case 'coast':
        power(0)
        break
      case 'serviceBrake':
        power(-8)
        break
      case 'brake':
        t.stopNow()
        notify(t.emergency ? '紧急制动 · 再按一次解除' : '已解除紧急制动')
        hudTime = 0
        break
      case 'rate':
        actualRate = rate = rates[(rates.indexOf(rate) + 1) % rates.length]
        sync()
        break
      case 'headlights':
      case 'cabLight':
      case 'doors':
      case 'wipers':
        equipment(k)
        break
      case 'horn': {
        const key = 'once'
        if (!held.has(key)) {
          press(key, 'horn', $('horn'))
          setTimeout(() => release(key), 455)
        }
        break
      }
      case 'expand':
        if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
        else if (game.requestFullscreen)
          game.requestFullscreen().catch(() => notify('当前浏览器未允许全屏'))
        else notify('此浏览器不支持网页全屏')
        break
      case 'retry':
        retry()
        break
      case 'resumeManual':
      case 'return':
        if (!t.continueTrip(k === 'resumeManual')) return
        rate = actualRate = 1
        $('result').close()
        if (!t.auto) setCamera(1, false)
        paused = false
        sync(true)
        dirty = true
        store()
        break
      case 'takeScene':
        if (t.jumpToScene(view.view)) {
          world.tiles.ensure(true)
          view.road = NaN
          dirty = true
          sync(true)
          store()
        }
        break
      case 'skip':
        if (!t.challenge && !t.open && t.remaining >= 562) {
          t.skip()
          world.tiles.ensure(true)
          view.road = NaN
          dirty = true
          close()
          sync(true)
        }
        break
    }
  }
  document.addEventListener('click', (e) => {
    if (!ready) return
    const b = e.target.closest('button')
    if (!b || b.disabled) return
    if (b.dataset.panel) return
    if (view.walk && b.dataset.vehicle != null) view.walk.goto(Number(b.dataset.vehicle))
    if (view.walk && b.dataset.stroll != null && !e.detail) {
      view.walk.move('tap', Number(b.dataset.stroll))
      view.walk.move('tap', 0)
    }
    if (b.dataset.do !== 'help') $('intro').hidden = true
    if (b.dataset.hold && e.detail > 0) return
    if (!b.closest('.flyout') && !['sky', 'views', 'boiler'].includes(b.dataset.do)) dismiss()
    if (b.hasAttribute('data-view')) setCamera(Number(b.dataset.view))
    if (b.hasAttribute('data-weather')) {
      world.weather(Number(b.dataset.weather))
      skyChange()
    }
    if (b.hasAttribute('data-hour')) {
      t.setHour(Number(b.dataset.hour))
      skyChange()
    }
    if (b.hasAttribute('data-note')) journal(b.dataset.note)
    if (b.hasAttribute('data-picture')) showPic(Number(b.dataset.picture))
    if (b.hasAttribute('data-guide')) {
      const pick = FieldGuide.journey(Number(b.dataset.guide))
      if (pick.view === 2) pick.t.seatMode = 0
      run(pick.t, pick.view, pick.flip, true)
    }
    if (b.hasAttribute('data-station')) {
      close()
      desk.open(t, Number(b.dataset.station))
    }
    if (b.dataset.do) action(b.dataset.do, b)
    if (!b.closest('dialog') && !anyDialog() && e.detail > 0) canvas.focus({ preventScroll: true })
  })
  $('hour').oninput = (e) => {
    t.setHour(Number(e.target.value) / 60)
    skyChange()
  }
  $('timeScale').onchange = (e) => {
    t.timeScale = Number(e.target.value)
    skyChange()
  }
  for (const name of ['exposure', 'bank', 'filter']) $(name).oninput = applyFilter
  for (const d of all('dialog')) {
    d.addEventListener('close', () => {
      dirty = true
      frame = performance.now()
      if (!anyDialog()) canvas.focus({ preventScroll: true })
    })
    if (d.id === 'result')
      d.addEventListener('cancel', (e) => {
        e.preventDefault()
        action('resumeManual')
      })
    else
      d.addEventListener('pointerdown', (e) => {
        if (e.target !== d) return
        const rect = d.getBoundingClientRect()
        if (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        )
          d.close()
      })
  }
  // Keep keyboard head movement responsive while paused, and independent
  // of train speed. Arrow up/down remain traction controls without Shift.
  const gaze = new Map()
  let lastTap = null
  function panKeys(delta) {
    if (!gaze.size || view.walk || view.director) return
    let x = 0,
      y = 0
    for (const [u, v] of gaze.values()) {
      x += u
      y += v
    }
    const step = Math.min(delta, 0.062) * (prefs.calm ? 172 : 282)
    view.drag(x * step, y * step, true)
    dirty = true
  }
  function centerView() {
    if (view.director || view.walk) return
    gaze.clear()
    const atDesk = view.atDesk
    const savedTilt = view.bank
    view.change(view.view)
    view.atDesk = atDesk
    if (photo) view.bank = savedTilt
    dirty = true
  }
  const touches = new Map(),
    held = new Map()
  function press(id, value, el) {
    if (held.has(id) || !ready || anyDialog()) return
    $('intro').hidden = true
    if (value === 'horn' && !prefs.state.volume) {
      modalSound()
      return
    }
    const entry = { el, value, next: performance.now() + 325 }
    held.set(id, entry)
    el?.classList.add('pressed')
    if (value === 'horn') {
      if (paused) {
        paused = false
        sync(true)
      }
      if (view.effective === 1) view.cab.switches.push(4)
      sound.horn(true, t)
      audioIcon()
    } else lever(Number(value))
  }
  function release(id) {
    const item = held.get(id)
    if (!item) return
    held.delete(id)
    if (![...held.values()].some((k) => item.el === k.el)) item.el?.classList.remove('pressed')
    if (item.value === 'horn' && ![...held.values()].some((k) => k.value === 'horn'))
      sound.horn(false, t)
  }
  function repeat(now) {
    for (const item of held.values()) {
      if (item.value === 'horn' || now < item.next) continue
      item.next = now + (t.auto ? 113 : 92)
      lever(Number(item.value))
    }
  }
  for (const el of all('[data-hold]')) {
    el.onpointerdown = (e) => {
      if (e.button !== 0) return
      e.preventDefault()
      dismiss()
      el.setPointerCapture?.(e.pointerId)
      press(e.pointerId, el.dataset.hold, el)
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      el.addEventListener(type, (e) => release(e.pointerId))
  }
  game.addEventListener('contextmenu', (e) => {
    if (!e.target.closest('dialog')) e.preventDefault()
  })
  game.addEventListener('dragstart', (e) => e.preventDefault())
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!ready || anyDialog()) return
      e.preventDefault()
      view.zoomBy(Math.exp(Math.sign(e.deltaY) * 0.089))
      dirty = true
    },
    { passive: false },
  )
  canvas.onpointerdown = (e) => {
    if (!ready || anyDialog()) return
    $('intro').hidden = true
    dismiss()
    canvas.focus({ preventScroll: true })
    canvas.setPointerCapture?.(e.pointerId)
    touches.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      x0: e.clientX,
      y0: e.clientY,
      start: performance.now(),
    })
    if (touches.size > 1) {
      lastTap = null
      for (const point of touches.values()) point.moved = true
    }
  }
  const length = () => {
    const [a, b] = touches.values()
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  canvas.onpointermove = (e) => {
    const pos = touches.get(e.pointerId)
    if (!pos || !ready) return
    const old = touches.size === 2 ? length() : 0
    const dx = e.clientX - pos.x,
      dy = e.clientY - pos.y
    pos.x = e.clientX
    pos.y = e.clientY
    if (Math.hypot(pos.x0 - pos.x, pos.y0 - pos.y) >= 8) pos.moved = true
    if (old > 4) view.zoomBy(clamp(old / Math.max(4, length()), 0.72, 1.37))
    else if (touches.size === 1) {
      if (!dx && !dy) return
      if (view.director) cancelClean()
      view.drag(dx, dy)
    }
    dirty = true
  }
  for (const btn of all('[data-stroll]')) {
    btn.onpointerdown = (e) => {
      if (!view?.walk || e.button !== 0) return
      btn.setPointerCapture(e.pointerId)
      view.walk.move(e.pointerId, Number(btn.dataset.stroll))
      btn.classList.add('pressed')
    }
    btn.onpointerup =
      btn.onpointercancel =
      btn.onlostpointercapture =
        (e) => {
          btn.classList.remove('pressed')
          view?.walk?.move(e.pointerId, 0)
        }
  }
  const picker = new THREE.Raycaster()
  function roomHit(x, y) {
    if (!view || view.walk || view.director || hidden || photo) return ''
    const boiler = view.effective === 1 && t.steam
    if (!boiler && (view.effective !== 2 || t.seatMode === 2)) return ''
    const rect = canvas.getBoundingClientRect()
    picker.setFromCamera(
      { x: ((x - rect.left) * 2) / rect.width - 1, y: 1 - ((y - rect.top) * 2) / rect.height },
      world.cam,
    )
    if (boiler) return firebox.pick(picker.ray, view)
    const { ticket, curtains } = view.coach
    const hits = picker.intersectObjects([ticket, ...curtains], false)
    if (!hits.length) return ''
    return hits[0].object === ticket ? 'journey' : 'drape'
  }
  canvas.addEventListener('pointermove', (e) => {
    if (!e.buttons && e.pointerType === 'mouse') {
      const k = roomHit(e.clientX, e.clientY)
      canvas.classList.toggle('interactive', !!k)
      const hint = firebox.labels[k] || (k === 'journey' ? '查看沿线车站' : k ? '开合窗帘' : '')
      if (canvas.title !== hint) canvas.title = hint
    }
  })
  canvas.onpointerup = (e) => {
    const pos = touches.get(e.pointerId)
    touches.delete(e.pointerId)
    if (!pos) return
    if (!pos.moved && Math.hypot(pos.x0 - e.clientX, pos.y0 - e.clientY) < 8) {
      if (hidden || view.director) cancelClean()
      else if (touches.size === 0) {
        const k = roomHit(e.clientX, e.clientY)
        if (k) action(k)
        else if (e.pointerType !== 'mouse' && !view.walk) {
          const now = performance.now()
          if (
            lastTap &&
            now - lastTap.time < 340 &&
            Math.hypot(lastTap.x - pos.x, lastTap.y - pos.y) < 28
          ) {
            centerView()
            lastTap = null
          } else lastTap = now - pos.start < 275 ? { x: pos.x, y: pos.y, time: now } : null
        }
      }
    }
  }
  canvas.onlostpointercapture = canvas.onpointercancel = (e) => touches.delete(e.pointerId)
  canvas.ondblclick = () => {
    if (ready && !photo && !view.walk) centerView()
  }
  $('result').addEventListener('keydown', (e) => {
    if (e.isComposing || e.repeat || e.altKey || e.metaKey || e.ctrlKey) return
    const k = { KeyA: 'return', KeyR: 'retry' }[e.code]
    if (k) {
      e.preventDefault()
      e.stopPropagation()
      action(k)
    }
  })
  const keyMap = {
    F2: 'aide',
    F3: 'boiler',
    F4: 'platform',
    KeyE: 'holdSpeed',
    Comma: 'settings',
    Backquote: 'views',
    Minus: 'less',
    Equal: 'more',
    KeyJ: 'desk',
    KeyY: 'headlights',
    KeyI: 'wipers',
    KeyK: 'cabLight',
    KeyO: 'doors',
    KeyR: 'plan',
    KeyL: 'journal',
    KeyT: 'sky',
    KeyP: 'pause',
    KeyA: 'drive',
    KeyD: 'director',
    KeyH: 'photo',
    KeyF: 'expand',
    KeyM: 'audio',
    KeyG: 'rate',
    KeyB: 'brake',
    KeyX: 'coast',
    KeyV: 'serviceBrake',
    KeyZ: 'clean',
    Slash: 'help',
    F1: 'help',
  }
  const binds = { KeyW: 1, ArrowUp: 1, KeyS: -1, ArrowDown: -1, Space: 'horn' }
  window.addEventListener('keydown', (e) => {
    if (!ready || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || anyDialog()) return
    const code = e.code
    if (view.walk) {
      if (code === 'Tab' || (e.target.closest?.('button') && ['Space', 'Enter'].includes(code)))
        return
      const direction = {
        KeyW: 1,
        KeyS: -1,
        ArrowRight: 1,
        ArrowUp: 1,
        ArrowLeft: -1,
        ArrowDown: -1,
        KeyA: -1,
        KeyD: 1,
      }[code]
      const op = {
        Escape: 'walkBack',
        F4: 'walkBack',
        KeyC: 'walkBack',
        Digit2: 'walkBack',
        Digit3: 'walkBoard',
        Enter: 'walkBoard',
        KeyH: 'walkPhoto',
        KeyQ: 'walkTurn',
        KeyF: 'expand',
      }[code]
      if (direction || op) e.preventDefault()
      if (!e.repeat && direction) view.walk.move(code, direction)
      if (!e.repeat && op) action(op)
      return
    }
    $('intro').hidden = true
    if (code === 'Escape') {
      e.preventDefault()
      if (hidden || view.director) cancelClean()
      else if (photo) photograph()
      else if (
        !$('sky').hidden ||
        !$('views').hidden ||
        !aide.panel.hidden ||
        !firebox.panel.hidden
      )
        dismiss()
      else if (view.effective === 1 && world.stand.page) {
        view.atDesk = true
        action('desk')
      } else action('pause')
      return
    }
    if (
      e.target.matches?.('select,input,textarea,[contenteditable]') &&
      [
        'ArrowUp',
        'ArrowDown',
        'Space',
        'ArrowRight',
        'ArrowLeft',
        'Enter',
        'Home',
        'End',
        'PageUp',
        'PageDown',
      ].includes(code)
    )
      return
    if (e.target.closest?.('button') && (code === 'Space' || code === 'Enter')) return
    if (code === 'Home' && !view.director) {
      e.preventDefault()
      if (!e.repeat) centerView()
      return
    }
    if (!view.director && !(view.effective === 2 && t.seatMode === 2)) {
      const axis = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: e.shiftKey ? [0, -1] : null,
        ArrowDown: e.shiftKey ? [0, 1] : null,
      }[code]
      if (axis) {
        e.preventDefault()
        if (!e.repeat) {
          gaze.set(code, axis)
          panKeys(0.038)
        }
        return
      }
    }
    if (photo && code === 'Enter') {
      e.preventDefault()
      if (!e.repeat) shoot()
      return
    }
    if (/^Digit[0-9]$/.test(code) || code === 'KeyQ' || code === 'KeyU') {
      if (!e.repeat) {
        e.preventDefault()
        if (view.director) cancelClean()
        setCamera(code === 'KeyQ' ? 10 : code === 'KeyU' ? 11 : (Number(code.slice(5)) || 10) - 1)
        if (photo) applyFilter()
      }
      return
    }
    if (e.shiftKey && !photo && !view.director) {
      const alt = {
        KeyL: 'journey',
        KeyE: 'holdSpeed',
        ...(t.steam ? { KeyF: 'fireman', KeyC: 'stoke', KeyV: 'vent', KeyW: 'fill' } : {}),
      }[code]
      if (alt) {
        e.preventDefault()
        if (!e.repeat) action(alt)
        return
      }
    }
    if (code === 'KeyC') {
      if (!e.repeat) {
        if (view.director) cancelClean()
        setCamera(view.view === 1 ? 0 : 1)
      }
      return
    }
    if (!photo && Object.hasOwn(binds, code)) {
      e.preventDefault()
      if (!e.repeat) {
        const value = binds[code]
        press(code, value, document.querySelector('[data-hold="' + value + '"]'))
      }
      return
    }
    const insideCoach = view.effective === 2
    const coachKey =
      insideCoach &&
      {
        KeyN: 'seat',
        KeyE: 'drape',
        KeyK: 'reading',
        ArrowLeft: t.seatMode === 2 ? 'prevRow' : null,
        ArrowRight: t.seatMode === 2 ? 'nextRow' : null,
      }[code]
    const k = coachKey || keyMap[code]
    if (!k) return
    e.preventDefault()
    if (e.repeat || (photo && !['audio', 'photo', 'clean', 'pause', 'expand'].includes(k))) return
    if (view.director && k !== 'director' && k !== 'audio') cancelClean()
    if (hidden && k !== 'clean' && k !== 'audio' && k !== 'photo') cancelClean()
    if (view.effective === 1) world.stand.flash(k)
    if (k === 'settings') $('tools').querySelector('[data-settings]').click()
    else action(k)
  })
  window.addEventListener('keyup', (e) => {
    gaze.delete(e.code)
    view?.walk?.move(e.code, 0)
    release(e.code)
  })
  window.addEventListener('blur', () => {
    unhold()
    store()
  })
  window.addEventListener('pagehide', () => {
    unhold()
    store()
    sound.mute(true)
  })
  document.addEventListener('visibilitychange', () => {
    frame = performance.now()
    if (document.hidden) {
      unhold()
      store()
      sound.mute(true)
    }
  })
  window.addEventListener('settingschange', (e) => {
    if (!ready) return
    if (e.detail === 'quality') qualityDirty = true
    if (e.detail === 'announce') sound.cancelSpeech()
    if (e.detail === 'volume') {
      if (prefs.state.volume > 0) sound.start()
      else sound.set(false)
      audioIcon()
    }
    if (e.detail === 'width' || e.detail === 'size') world.resize()
    dirty = true
  })
  window.addEventListener('resize', () => {
    world?.resize()
    dirty = true
  })
  document.addEventListener('fullscreenchange', () => {
    const el = document.querySelector('[data-do="expand"]')
    el.innerHTML = icon(document.fullscreenElement ? 'shrink' : 'expand')
    world?.resize()
    dirty = true
  })
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    lost = true
    store()
    unhold()
    sound.mute(true)
    error('图形设备暂停响应，正在尝试恢复画面。')
  })
  canvas.addEventListener('webglcontextrestored', () => {
    if (!t || !world) return
    try {
      lost = false
      ready = true
      paused = true
      const old = view
      world.load(t)
      view = world.view
      view.change(old.view)
      view.car = old.car
      view.atDesk = old.atDesk
      view.flip = old.flip
      $('boot').hidden = true
      layer()
      sync(true)
    } catch (err) {
      error('图形设备尚未恢复。请重新加载。', err)
    }
  })
  function events() {
    for (const event of t.take()) {
      sound.event(event.type)
      book.record(t, event)
      if (event.type === 'approach' && prefs.state.announce !== 'off') {
        const arrival = event.pass ? '即将通过' : '前方到站'
        if (!view.atDesk && !t.challenge && (!guided || book.data.captures[t.route.id]))
          notify(arrival + ' · ' + event.station, 2680)
        sound.announce(arrival + '，' + event.station + '站。')
      }
      if (event.type === 'arrived') sound.announce(event.station + '站，到了。')
      if (event.type === 'arrived')
        notify(
          '抵达 ' +
            event.station +
            ' · ' +
            (event.manual ? '本次 ' + event.score + ' 分' : '已盖车站印章'),
          3200,
        )
      if (t.service && !t.result && ['arrived', 'missed'].includes(event.type))
        book.session(t, view, guided)
      if (event.type === 'missed' && !t.result)
        notify('已驶过 ' + event.station + ' · 继续前往 ' + t.goal)
      if (event.type === 'closing') {
        const closed = t.train.car === 'goods' ? '装卸完毕' : '正在关门'
        notify(closed + (t.auto || t.effort > 0 ? ' · 准备发车' : ' · 牵引发车'), 1240)
      }
      if (event.type === 'flyby') notify('途经 ' + event.station, 1540)
      if (t.result && ['arrived', 'missed'].includes(event.type)) {
        hidden = false
        photo = false
        view.auto(false)
        canvas.style.filter = ''
        layer()
        $('evaluation').innerHTML = book.result(t)
        $('result').querySelector('[data-do=retry]').textContent = t.service
          ? '重新值乘'
          : '再试一次'
        modal('result')
        $('result').scrollTop = 0
      }
    }
  }
  function draw(now) {
    requestAnimationFrame(draw)
    if (!ready || document.hidden || lost || booting) return
    const blocked = anyDialog()
    const dt = Math.max(0, (now - frame) / 1000)
    frame = now
    if (!blocked) {
      repeat(now)
      panKeys(dt)
    }
    if (qualityDirty && !blocked) {
      const v = view
      world.load(t)
      view = world.view
      view.change(v.view)
      view.car = v.car
      view.atDesk = v.atDesk
      view.flip = v.flip
      if (v.director) view.auto(true)
      view.dx = v.dx
      view.dy = v.dy
      view.yaw = v.yaw
      view.pitch = v.pitch
      view.zoom = v.zoom
      qualityDirty = false
      dirty = true
      frame = performance.now()
    }
    const idle = blocked || !!t.result || (photo ? frozen : paused)
    actualRate = view.walk ? 1 : idle ? rate : t.drivingRate(rate)
    const step = idle ? 0 : Math.min(0.12, dt) * actualRate
    if (step > 0) {
      const prev = t.total
      t.tick(step, !!view.walk)
      book.data.distance += Math.max(0, t.total - prev)
      events()
      world.adapt(dt)
    }
    if (step > 0 || dirty) {
      world.paint(step)
      dirty = false
      if (!hidden && !view.director && now >= hudTime) {
        sync()
        hudTime = now + 86
      }
    }
    sound.update(t, view, world.climate.settings, idle)
    if (now - book.lastSaved > 6500 && !blocked) store()
  }
  function init() {
    try {
      world = new VistaScene(canvas)
      world.stand = new DriverStand({
        show: (v) => v.shot === 1 && !v.walk && !v.director && !photo && !hidden,
        status: () => ({
          rate,
          actualRate,
          paused,
          ring: sound.ringing,
          audio: sound.enabled,
          key: sound.ringing
            ? 'horn'
            : held.has('KeyW') || held.has('ArrowUp')
              ? 'more'
              : held.has('KeyS') || held.has('ArrowDown')
                ? 'less'
                : '',
        }),
        invalidate: () => {
          dirty = true
          hudTime = 0
        },
        operate: (key, node) => {
          if (key !== 'views' && key !== 'aide' && key !== 'sky' && key !== 'boiler') dismiss()
          action(key, node)
          dirty = true
          hudTime = 0
        },
        power,
        press,
        release,
        dismiss,
      })
      first()
      window.railApp = {
        get trip() {
          return t
        },
        get view() {
          return view
        },
        get paused() {
          return paused
        },
        get actualRate() {
          return actualRate
        },
        get rate() {
          return rate
        },
        world,
        book,
        sound,
      }
      new ResizeObserver(() => {
        world.resize()
        dirty = true
      }).observe(game)
      requestAnimationFrame(draw)
    } catch (err) {
      error('画面初始化失败，请检查浏览器硬件加速和 WebGL 支持，再重新加载。', err)
    }
  }
  requestAnimationFrame(init)
})()
