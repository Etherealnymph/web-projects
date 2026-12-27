/* Trip selection is staged until departure. Preview cards are local captures
   of this renderer, including the exact locomotives used in the journey. */
window.TravelDesk = class {
  constructor() {
    const $ = (id) => document.getElementById(id),
      icon = SymbolRV
    const { routes, trains, weather, modes, startNames, cameras } = Rail
    const select = (arr, ids) =>
      arr
        .map((text, i) => '<option value="' + (ids ? ids[i] : i) + '">' + text + '</option>')
        .join('')
    const cards = (type, options) => {
      const label = type === 'route' ? '线路' : '列车'
      document.querySelector('[data-tab="' + type + '"]').textContent =
        label + ' · ' + options.length
      $(type + 'Page').innerHTML = options
        .map((o, i) => {
          const line = type === 'route'
          const hint = line
            ? o.stops[0] + ' → ' + o.stops.at(-1) + ' · ' + o.stops.length + ' 站'
            : o.consist
          const unit = o.car === 'emu' || o.shape === 'green'
          const details = line
            ? o.tag
            : (unit
                ? o.cars + ' 辆编组'
                : (o.car === 'goods' ? '货车 ' : '客车 ') + o.cars + ' 辆') +
              ' · ' +
              o.top +
              ' km/h'
          return (
            '<button data-pick="' +
            type +
            '" data-id="' +
            i +
            '"><img loading="lazy" src="assets/' +
            type +
            i +
            '.jpg" width="522" height="288" alt=""><span><b>' +
            (o.fullName || o.name) +
            '</b><small>' +
            hint +
            '</small><small class="minor">' +
            details +
            '</small></span><i>' +
            icon('check') +
            '</i></button>'
          )
        })
        .join('')
    }
    cards('route', routes)
    cards('train', trains)
    const desc = [
      '按线路限速运行，自动减速、靠站再出发。适合第一次旅行。',
      '按目标速度巡航，不停车。自由切换镜头和时间。',
      '推前牵引，回中惰行，后拉制动。按 E 定速，自己进站停车。',
      '从站前 665 米开始，在标记前后 12 米内停稳，争取 1000 分。',
      '手动按时刻表停站，可选连续五站或开到终点，每站 1000 分。',
    ]
    $('modeList').innerHTML = modes
      .map(
        (m, i) =>
          '<button data-pick="mode" data-id="' +
          i +
          '"><span><b>' +
          m +
          '</b><small>' +
          desc[i] +
          '</small></span><i>' +
          icon('check') +
          '</i></button>',
      )
      .join('')
    $('startPoint').innerHTML = select(startNames)
    $('forecast').innerHTML = select(['线路推荐', ...weather], [-1, ...weather.keys()])
    $('startHour').innerHTML = select(
      [
        '线路推荐',
        '清晨 06:00',
        '上午 09:00',
        '正午 12:00',
        '傍晚 17:40',
        '入夜 19:30',
        '星夜 22:30',
      ],
      [-1, 6, 9, 12, 17 + 40 / 60, 19.5, 22.5],
    )
    this.filters = ['全部', '蒸汽', '内燃', '电力', '动车', '货运']
    this.category = '全部'
    this.query = { route: '', train: '' }
    $('category').innerHTML = this.filters
      .map((x) => '<button data-kind="' + x + '">' + x + '</button>')
      .join('')
    $('searchRail').oninput = () => {
      this.query[this.current] = $('searchRail').value
      this.filter()
    }
    $('allChoices').onclick = () => {
      this.category = '全部'
      $('searchRail').value = this.query[this.current] = ''
      this.filter()
    }
    const menu = $('planner')
    menu.addEventListener('click', (e) => {
      const pick = e.target.closest('[data-pick]'),
        tab = e.target.closest('[data-tab]')
      if (tab) this.page(tab.dataset.tab)
      const kind = e.target.closest('[data-kind]')
      if (kind) {
        this.category = kind.dataset.kind
        this.filter()
      }
      if (pick) {
        const { pick: k, id } = pick.dataset
        if (k === 'route' && +id !== this.draft.route) {
          this.draft.stop = 0
          this.draft.reverse = 0
          this.draft.hour = -1
          this.draft.weather = -1
        }
        this.draft[k] = +id
        if (k === 'route') {
          const q = this.query.route.trim().replace(/站$/, '')
          const n = routes[+id].stops.indexOf(q)
          if (n >= 0) this.draft.stop = n
        }
        this.recap()
      }
    })
    for (const [el, k] of Object.entries({
      origin: 'stop',
      heading: 'reverse',
      endToEnd: 'endToEnd',
      legRange: 'long',
      startPoint: 'start',
      forecast: 'weather',
      startHour: 'hour',
    })) {
      $(el).onchange = (e) => {
        this.draft[k] = +e.currentTarget.value
        if (k === 'hour') {
          const h = this.draft.hour
          if (this.draft.weather === 6 && (h < 0 || (h >= 6 && h < 18.7))) this.draft.weather = 0
          if (this.draft.weather === 9 && (h < 0 || (h >= 6 && h < 18.7))) this.draft.weather = 3
          if (this.draft.weather === 11 && (h < 15.75 || h > 19.48)) this.draft.weather = 1
        }
        if (k === 'weather')
          this.draft.hour =
            { 6: 22.5, 9: 19.5, 11: 17 + 40 / 60 }[this.draft.weather] ?? this.draft.hour
        this.recap()
      }
    }
    $('views').innerHTML = cameras
      .map(
        (s, i) =>
          '<button data-view="' +
          i +
          '">' +
          icon(
            [
              'compass',
              'pilot',
              'window',
              'train',
              'pin',
              'map',
              'track',
              'back',
              'crossing',
              'portal',
              'window',
              'wheel',
            ][i],
          ) +
          s +
          '<kbd>' +
          ([0, 'Q', 'U'][i - 9] ?? i + 1) +
          '</kbd></button>',
      )
      .join('')
    this.symbols = [
      'sun',
      'cloud',
      'fog',
      'rain',
      'snow',
      'storm',
      'moon',
      'dust',
      'thaw',
      'drizzle',
      'fog',
      'sunset',
    ]
    $('weatherGrid').innerHTML = weather
      .map((w, i) => '<button data-weather="' + i + '">' + icon(this.symbols[i]) + w + '</button>')
      .join('')
    const keys = [
      ['W S / ↑ ↓', '加减速、发车'],
      ['V', '常用制动至最大'],
      ['X', '手柄回中惰行'],
      ['E', '定速或解除'],
      ['Shift + E', '客室内定速'],
      ['B', '紧急制动或解除'],
      ['空格', '按住鸣笛'],
      ['A', '切换驾驶方式'],
      ['1–8', '切换机位'],
      ['9 / 0', '桥景与隧道口'],
      ['Q / U', '侧窗与轮组'],
      ['C', '驾驶室与环绕'],
      ['J', '驾驶与设备面板'],
      ['`', '机位选择'],
      [',', '偏好设置'],
      ['?', '打开指南'],
      ['Y / I', '前灯与雨刮'],
      ['O / K', '车门与室灯'],
      ['N / E', '座席与窗帘'],
      ['← / →', '转头或沿过道移动'],
      ['Shift + ↑ / ↓', '抬头或低头'],
      ['Home', '回正视线'],
      ['D', '导演模式'],
      ['H', '摄影模式'],
      ['Enter', '拍摄到相册'],
      ['Z', '隐藏或显示界面'],
      ['R', '选择旅程'],
      ['L', '旅途手记'],
      ['Shift + L', '沿途站序'],
      ['T', '时间与天气'],
      ['M', '开关声音'],
      ['P', '暂停或继续'],
      ['G', '行车倍速'],
      ['F2', '行车仪与速度曲线'],
      ['F3', '蒸汽司炉'],
      ['Shift + F', '切换司炉方式'],
      ['Shift + C', '添煤'],
      ['Shift + W', '补水'],
      ['Shift + V', '排汽'],
      ['F4', '下车或回驾驶室'],
      ['F', '全屏'],
      ['Esc', '返回'],
    ]
    $('keymap').innerHTML = keys
      .map(([code, desc]) => '<kbd>' + code + '</kbd><span>' + desc + '</span>')
      .join('')
    this.$ = $
  }
  filter() {
    const $ = this.$,
      k = this.current
    $('finder').hidden = k === 'mode'
    let count = 0
    if (k === 'mode') {
      $('noMatches').hidden = true
      return
    }
    const train = k === 'train'
    $('category').hidden = !train
    $('findLabel').textContent = train ? '查列车' : '查线路'
    $('searchRail').placeholder = train ? '型号、名称或车厢' : '输入线路或出发站名'
    $('searchRail').value = this.query[k]
    const compact = (s) => s.toLowerCase().replace(/[ -]/g, '')
    const q = compact(this.query[k]).replace(/站$/, '')
    for (const btn of $('category').children) {
      btn.classList.toggle('on', btn.dataset.kind === this.category)
      btn.setAttribute('aria-pressed', String(btn.dataset.kind === this.category))
    }
    for (const btn of $(k + 'Page').children) {
      const o = (train ? Rail.trains : Rail.routes)[+btn.dataset.id]
      const fields = train ? [o.fullName, o.era, o.category] : [o.name, o.tag, o.region, ...o.stops]
      const hit =
        (!train ||
          this.category === '全部' ||
          this.category === o.category ||
          o.era.startsWith(this.category)) &&
        (!q || fields.some((s) => compact(s).includes(q)))
      btn.hidden = !hit
      if (hit) count++
    }
    $('matches').textContent = count + (train ? ' 列' : ' 条')
    $('noMatches').hidden = count > 0
  }
  open(t, station) {
    const stop = station ?? t.stationIndex
    this.category = '全部'
    this.query.route = this.query.train = ''
    this.draft = {
      route: t.routeId,
      train: t.trainId,
      mode: station == null ? t.mode : 2,
      stop,
      reverse: t.direction < 0 ? 1 : 0,
      endToEnd: Number(t.endToEnd),
      long: t.range,
      start: station == null ? t.start : 1,
      weather: -1,
      hour: -1,
    }
    this.recap()
    this.$('planner').showModal()
    this.page(station == null ? 'route' : 'mode')
  }
  recap() {
    const { route, train, mode, start, stop, hour, weather } = this.draft,
      $ = this.$
    const line = Rail.routes[route],
      car = Rail.trains[train]
    document.querySelectorAll('[data-pick]').forEach((node) => {
      const on = Number(node.dataset.id) === this.draft[node.dataset.pick]
      node.classList.toggle('on', on)
      node.setAttribute('aria-pressed', String(on))
    })
    const end = line.stops.length - 1
    if (stop === 0 || stop === end) this.draft.reverse = Number(stop === end)
    const back = this.draft.reverse,
      dir = back ? -1 : 1
    $('heading').innerHTML =
      '<option value="0">往 ' +
      line.stops[end] +
      '</option><option value="1">往 ' +
      line.stops[0] +
      '</option>'
    $('heading').value = back
    $('heading').disabled = !stop || stop === end
    $('legRange').value = mode === 3 ? 0 : this.draft.long
    $('legRange').disabled = mode === 3
    $('durationChoice').hidden = mode !== 4
    $('endToEnd').value = this.draft.endToEnd
    const count = back ? stop : end - stop
    $('endToEnd').options[1].textContent = '开到终点 · ' + count + ' 站'
    $('stopOrder').innerHTML = line.stops
      .map((_, i) => {
        const n = back ? end - i : i
        return (
          '<button data-pick="stop" data-id="' +
          n +
          '" class="' +
          (stop === n ? 'on' : '') +
          '" aria-pressed="' +
          (stop === n) +
          '">' +
          line.stops[n] +
          '</button>'
        )
      })
      .join('')
    $('selection').textContent = line.name + ' · ' + car.fullName + ' · ' + Rail.modes[mode]
    const clock = hour < 0 ? line.hour : hour
    $('service').textContent =
      line.stops[stop] +
      ' → ' +
      line.stops[stop + dir] +
      '　' +
      (Rail.RANGES[mode === 3 ? 0 : this.draft.long] / 1000 + ' km　') +
      Rail.clock(clock) +
      '　' +
      Rail.weather[weather < 0 ? line.mood : weather]
    $('origin').innerHTML = line.stops
      .map((s, i) => '<option value="' + i + '">' + s + '</option>')
      .join('')
    $('origin').value = stop
    $('startPoint').value = mode === 4 ? 1 : mode === 3 ? 3 : start
    $('startPoint').disabled = mode >= 3
    $('forecast').value = weather
    $('startHour').value = hour
  }
  page(id) {
    this.current = id
    this.filter()
    for (const button of document.querySelectorAll('[data-tab]')) {
      const on = button.dataset.tab === id
      this.$(button.dataset.tab + 'Page').hidden = !on
      button.classList.toggle('on', on)
      button.setAttribute('aria-pressed', String(on))
    }
    this.$('nextTab').textContent =
      id === 'route' ? '选列车' : id === 'train' ? '玩法与起点' : '选线路'
    this.$('planner').querySelector('.scroll').scrollTop = 0
  }
  next() {
    this.page(this.current === 'route' ? 'train' : this.current === 'train' ? 'mode' : 'route')
  }
  create() {
    const o = { ...this.draft }
    if (o.hour < 0) delete o.hour
    if (o.weather < 0) delete o.weather
    return new Rail.Trip(o)
  }
}
