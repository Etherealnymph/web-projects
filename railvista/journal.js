/* The lightweight log is stored separately from local JPEG photographs.
   A blocked database never prevents a trip or a direct download. */
window.RideBook = class {
  constructor(notify) {
    this.notify = notify
    this.data = this.read('log') || {}
    const d = this.data
    for (const k of ['calls', 'passed', 'distance', 'shots', 'manual', 'trials'])
      if (!Number.isFinite(d[k])) d[k] = 0
    for (const k of ['best', 'stamps', 'fleet', 'lines', 'captures', 'services'])
      if (!d[k] || typeof d[k] !== 'object') d[k] = {}
    this.urls = []
    this.db = null
    this.current = null
    this.stat = 0
    this.tab = 'map'
    this.lastSaved = performance.now()
  }
  read(k) {
    try {
      return JSON.parse(localStorage.getItem('railvista.' + k))
    } catch {
      return null
    }
  }
  write(k, data) {
    try {
      localStorage.setItem('railvista.' + k, JSON.stringify(data))
      return true
    } catch {
      return false
    }
  }
  session(t, view, guided = false) {
    if (!t || t.result) return
    const data = {
      controlVersion: 2,
      ride: t.save(),
      view: view.view,
      car: view.car,
      flip: view.flip,
      guided,
    }
    this.write('ride', data)
    this.write('log', this.data)
    this.lastSaved = performance.now()
  }
  last() {
    const r = this.read('ride')
    if (!r || r.ride?.result) return null
    const t = Rail.Trip.restore(r.ride)
    if (t && r.controlVersion !== 2 && t.mode === 0) t.switchControl()
    return t
      ? {
          t,
          view: Number.isInteger(r.view) ? Rail.mod(r.view, Rail.cameras.length) : 0,
          car: Number.isInteger(r.car) ? r.car : null,
          flip: !!r.flip,
          guided: !!r.guided,
        }
      : null
  }
  add(t) {
    this.data.fleet[t.train.id] = true
    this.data.lines[t.route.id] = true
  }
  record(t, event) {
    const data = this.data
    if (event.type === 'arrived') {
      const key = t.route.id + '-' + event.index
      data.calls++
      if (event.manual) data.manual++
      data.stamps[key] = (data.stamps[key] || 0) + 1
      if (event.manual) {
        const ref = t.route.id + '-' + t.train.id
        data.best[ref] = Math.max(data.best[ref] || 0, event.score)
      }
    }
    if ((event.type === 'arrived' || event.type === 'missed') && t.result) {
      data.trials++
      if (t.service) {
        const key = t.serviceKey
        data.services[key] = Math.max(data.services[key] || 0, t.points)
      }
      // A completed run must not re-open the last approach on next launch.
      this.write('ride', null)
    }
    if (event.type === 'passing') data.passed++
    this.write('log', data)
  }
  total(labels, nums) {
    return (
      '<div class="totals">' +
      labels
        .map((name, i) => '<div><small>' + name + '</small><b>' + nums[i] + '</b></div>')
        .join('') +
      '</div>'
    )
  }
  map(t) {
    const stop = t.stationIndex,
      next = stop + t.direction
    const leg = t.open
      ? '正在停靠 ' + t.location
      : '距 ' + t.goal + ' 还有 ' + Math.max(0, Math.round(t.remaining)) + ' 米'
    const line = t.route.stops
      .map((_, i) => {
        const n = t.direction < 0 ? t.route.stops.length - 1 - i : i,
          name = t.route.stops[n],
          hits = this.data.stamps[t.route.id + '-' + n] || 0
        return (
          '<button data-station="' +
          n +
          '" class="' +
          ((n === next && !t.open) || (n === stop && t.open) ? 'on' : hits ? 'passed' : '') +
          '" title="从' +
          name +
          '重新出发"><span></span>' +
          name +
          '<small>' +
          (n === stop
            ? t.open
              ? '停靠'
              : '出发'
            : n === next
              ? '下一站'
              : (n - stop) * t.direction < 0
                ? '后方'
                : ((t.interval / 1000) * Math.abs(n - stop)).toFixed(2) + ' km') +
          '</small></button>'
        )
      })
      .join('')
    return (
      '<h3>' +
      t.route.name +
      ' · ' +
      t.train.name +
      '</h3><p>' +
      t.route.region +
      '　' +
      leg +
      '　往 ' +
      t.terminus +
      '</p><div class="railMap">' +
      line +
      '</div>' +
      this.total(
        ['本程里程', '停靠车站', '途中会车'],
        [(t.total / 1000).toFixed(2) + ' km', t.calls + ' 站', t.passing + ' 次'],
      ) +
      '<p>每段 ' +
      (t.interval / 1000).toFixed(2) +
      ' 公里，到终点后折返。选择站名可另开旅程。站距和时刻为游戏设定。' +
      (t.challenge ? '挑战中不能跳过区间。' : '') +
      '</p>' +
      (t.service ? '<h3>全线值乘 · ' + t.points + ' 分</h3>' + this.timetable(t) : '') +
      '<div class="split"><button data-do="plan">改选行程</button><button data-do="skip" class="primary" ' +
      (t.challenge || t.remaining < 562 || t.open ? 'disabled' : '') +
      '>快进至站前</button></div>'
    )
  }
  stamps(t) {
    const d = this.data
    const hit = Object.keys(d.stamps).length
    const best = d.best[t.route.id + '-' + t.train.id]
    return (
      this.total(
        ['累计里程', '停靠印章', '手动到站'],
        [(d.distance / 1000).toFixed(1) + ' km', hit + ' / ' + Rail.totalStops, d.manual + ' 次'],
      ) +
      '<p>每次停稳抵达车站可盖章。已搭乘 ' +
      Object.keys(d.fleet).length +
      ' 种列车，途中会车 ' +
      d.passed +
      ' 次。' +
      t.route.name +
      ' · ' +
      t.train.name +
      ' 的手动停靠最高分为 ' +
      (best || 0) +
      '。' +
      (t.long ? '长' : '短') +
      '区间五站值乘最佳成绩 ' +
      (d.services[t.route.id + '-' + t.train.id + (t.long ? '-long' : '')] || 0) +
      ' / 5000。</p>' +
      Rail.routes
        .map((route) => {
          const cells = route.stops
            .map((name, j) => {
              const n = d.stamps[route.id + '-' + j] || 0
              return (
                '<span title="已停靠 ' +
                n +
                ' 次" class="' +
                (n ? 'won' : '') +
                '">' +
                name +
                '</span>'
              )
            })
            .join('')
          return (
            '<div class="lineStamp"><strong>' +
            route.name +
            '<small>' +
            route.region +
            '</small></strong>' +
            cells +
            '</div>'
          )
        })
        .join('')
    )
  }
  timetable(t) {
    const rows = t.plan
      .map(({ name, target, actual }, i) => {
        const current = i === t.reports.length
        const eta = current && !t.open ? t.legSeconds : 0
        return (
          '<tr class="' +
          (current ? 'current' : !actual ? 'wait' : actual.success ? 'arrived' : 'miss') +
          '"><th scope="row">' +
          name +
          '</th><td>' +
          target +
          ' s</td><td>' +
          (actual
            ? actual.duration.toFixed(1) + ' s'
            : current && !t.open
              ? eta.toFixed(1) + ' s'
              : '—') +
          '</td><td>' +
          (actual?.success
            ? (actual.offset < 0 ? '+' : '−') + Math.abs(actual.offset).toFixed(1) + ' m'
            : actual
              ? '通过'
              : '—') +
          '</td><td>' +
          (actual ? actual.score : current ? '本段' : '—') +
          '</td></tr>'
        )
      })
      .join('')
    const ontime = t.plan.filter(
      (p) => p.actual?.success && Math.abs(p.target - p.actual.duration) <= 8,
    ).length
    return (
      '<div class="tableBox"><table class="timetable" aria-label="全线值乘成绩"><thead><tr><th>到站</th><th>计划</th><th>用时</th><th>过标</th><th>得分</th></tr></thead><tbody>' +
      rows +
      '</tbody></table></div><p class="scheduleKey">按时停靠 ' +
      ontime +
      ' / ' +
      t.legCount +
      '　·　过标为正，提前停稳为负。每段从关门开始计时，上下客时间不计入。</p>'
    )
  }
  dispatch(t) {
    const key = t.serviceKey
    const message = t.missed
      ? '通过了 ' + t.missed + ' 座车站。下次在预测距离接近剩余距离时按 V，停在站牌前后 12 米内。'
      : '完成全部 ' + t.legCount + ' 站停靠。把每段用时控制在计划前后 8 秒内，可以拿到时间满分。'
    return (
      '<h2>' +
      t.route.name +
      ' · ' +
      (t.result.success ? '全线到达' : '值乘报告') +
      '</h2><div class="score">' +
      t.result.score +
      '<small> / ' +
      t.legCount * 1000 +
      '</small></div>' +
      this.timetable(t) +
      '<p>' +
      message +
      '</p>' +
      this.total(
        ['停靠', '本趟里程', '同车同线最佳'],
        [
          t.calls + ' / ' + t.legCount,
          (t.total / 1000).toFixed(1) + ' km',
          this.data.services[key] || 0,
        ],
      )
    )
  }
  result(t) {
    if (t.service) return this.dispatch(t)
    const e = t.result
    const name = e.success
      ? e.score >= 950
        ? '精准到站'
        : e.score > 750
          ? '平稳停靠'
          : '停车成功'
      : '驶过站牌'
    let hint = e.success
      ? Math.abs(e.offset) < 0.5
        ? '停在了标记旁。'
        : e.offset > 0
          ? '停车稍早，下次可以晚一点制动。'
          : '停车偏晚，下次可以稍早制动。'
      : '越过停车标 12 米。下次看到「现在拉到底」时，把手柄向后拉到底，或按 V 保持常用制动。'
    if (e.duration > 51 && e.success) hint += ' 接近车站时少用低速滑行可以节省时间。'
    if (e.penalty) hint += ' 操作扣分 ' + e.penalty + '。'
    return (
      '<h2>' +
      e.station +
      ' · ' +
      name +
      '</h2><div class="score">' +
      e.score +
      '<small> / 1000</small></div><p>' +
      hint +
      '</p>' +
      this.total(
        ['与站牌相差', '行驶用时', '该车线路最佳'],
        [
          Math.abs(e.offset).toFixed(2) + ' m',
          e.duration.toFixed(1) + ' s',
          this.data.best[t.route.id + '-' + t.train.id] || 0,
        ],
      )
    )
  }
  database() {
    if (this.db) return this.db
    this.db = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(Error('IndexedDB unavailable'))
        return
      }
      const req = indexedDB.open('railvista.album', 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains('pictures'))
          db.createObjectStore('pictures', { keyPath: 'id', autoIncrement: true })
      }
      req.onerror = () => reject(req.error)
      req.onblocked = () => reject(Error('Album busy'))
      req.onsuccess = () => resolve(req.result)
    })
    return this.db
  }
  async operation(mode, fn) {
    const db = await this.database()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('pictures', mode)
      const result = fn(tx.objectStore('pictures'))
      tx.oncomplete = () => resolve(result?.result)
      tx.onabort = tx.onerror = () => reject(tx.error)
    })
  }
  download(blob, name) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.download = name + '.jpg'
    a.href = url
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
  async take(canvas, t, download = false) {
    const name = t.route.name + ' · ' + t.train.name + ' · ' + Rail.clock(t.hour)
    const filename = '云岫列车-' + t.route.name + '-' + Date.now()
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.955))
    if (!blob) throw Error('Cannot create photo')
    if (!download) {
      try {
        await this.operation('readwrite', (s) => s.add({ name, filename, blob }))
        this.data.shots++
        this.write('log', this.data)
        this.notify('已存入相册 · 在旅途手记中查看')
        return
      } catch {
        this.notify('相册暂时不可用，已改用图片下载')
      }
    }
    this.download(blob, filename)
  }
  release() {
    this.stat++
    for (const url of this.urls) URL.revokeObjectURL(url)
    this.urls = []
    this.photos = []
    this.current = null
  }
  async gallery(node) {
    this.release()
    const id = this.stat
    node.textContent = '正在读取本地相册…'
    try {
      const photos = await this.operation('readonly', (s) => s.getAll())
      if (id !== this.stat || this.tab !== 'gallery') return
      if (!photos.length) {
        node.innerHTML =
          '<h3>第一张旅途照片</h3><p>点相机或按 H，调整光线与取景，然后按快门。照片只保存在此浏览器，可随时下载。</p><button data-do="photo" class="primary">去拍照</button>'
        return
      }
      this.photos = photos.reverse()
      this.urls = this.photos.map((p) => URL.createObjectURL(p.blob))
      node.innerHTML =
        '<p>本机共 ' +
        photos.length +
        ' 张照片。点击放大或下载原图。</p><div id="galleryGrid">' +
        this.photos
          .map(
            (f, i) =>
              '<button data-picture="' +
              i +
              '"><img loading="lazy" src="' +
              this.urls[i] +
              '" alt="沿途照片"><span></span></button>',
          )
          .join('') +
        '</div>'
      node.querySelectorAll('button span').forEach((n, i) => (n.textContent = this.photos[i].name))
    } catch {
      if (id === this.stat)
        node.textContent = '此浏览器不允许存入本地相册。摄影模式下仍可直接下载。'
    }
  }
  async remove() {
    if (this.current == null) return
    const id = this.photos[this.current].id
    await this.operation('readwrite', (s) => s.delete(id))
    this.current = null
  }
}
