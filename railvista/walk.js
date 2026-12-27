/* One clear walking lane along the passenger platform, in track metres.
   The coach strip and the hotspots use the same door positions as Train.pose. */
window.PlatformWalk = class {
  static can(t) {
    return !!t && !t.result && t.open && t.atPlatform
  }
  constructor(t, view) {
    const el = (id) => document.getElementById(id)
    this.t = t
    this.stock = view.train
    this.facing = new THREE.Vector3()
    this.marker = (t.next - 1) * t.interval
    this.head = this.marker + 32
    this.tail = this.marker - 465
    this.keys = new Map()
    this.pitch = -0.053
    this.zoom = 1
    this.step = 0
    this.speed = 0
    this.hint = el('walkDoor')
    this.board = el('walkBoard')
    this.model = el('walkModel')
    this.position = el('walkCar')
    this.time = el('walkTime')
    this.terminal = el('walkStation')
    this.terminal.textContent = t.location + '站'
    this.model.textContent = t.train.fullName
    this.cars = this.stock.cars
    const strip = el('walkTrain')
    strip.replaceChildren()
    this.entries = []
    this.labels = []
    for (const [i, car] of this.cars.entries()) {
      const next = document.createElement('button')
      next.type = 'button'
      const tag =
        car.number ||
        (i === 0
          ? '头'
          : t.train.type === 'steam' && i === 1
            ? '煤'
            : t.train.pair && i === 1
              ? '机'
              : String(i))
      next.textContent = tag
      next.title = next.ariaLabel =
        '走到' + (car.number ? car.number + ' 号车厢' : i === 0 ? '机车前方' : tag + '车')
      next.dataset.vehicle = i
      next.classList.toggle('powerCar', !i)
      strip.prepend(next)
      this.labels.push(next)
      for (const leaf of car.doors) {
        const at = t.d - car.shift - (car.flip ? -1 : 1) * leaf.userData.along
        if (at >= this.marker - 472 && at <= this.marker + 40)
          this.entries.push({ at, index: i, number: car.number })
      }
    }
    const index = view.effective === 2 ? view.car : 0
    this.goto(index)
    this.cached = -1
    this.hint.hidden = true
  }
  goto(index) {
    const c = this.cars[index]
    if (!c) return
    this.stop()
    const door = this.entries.find((k) => k.index === index)
    // On a power car the best lookout is just ahead of the nose.
    const mid = this.t.d - c.shift
    // Stand on the car's side of the gangway. The two doors on either
    // side of the coupler can otherwise point to two different coaches.
    const forward = door?.at >= mid
    const at =
      index === 0
        ? Math.max(this.marker, this.t.d) + c.L * 0.5 + 5.46
        : door
          ? door.at + (forward ? -2.96 : 2.96)
          : mid
    this.at = Rail.clamp(at, this.tail, this.head)
    this.yaw =
      index === 0 ? Math.PI - 0.478 : door ? (forward ? 0.721 : Math.PI - 0.721) : Math.PI / 2
    this.pitch = index === 0 ? -0.092 : -0.057
    this.zoom = 1
  }
  stop() {
    this.keys.clear()
    this.speed = 0
    for (const b of document.querySelectorAll('[data-stroll]')) b.classList.remove('pressed')
  }
  move(key, sign) {
    if (sign) {
      this.keys.set(key, sign)
      // A tap takes one step even between two slow display frames.
      this.at = Rail.clamp(this.at + sign * 0.42, this.tail, this.head)
    } else this.keys.delete(key)
  }
  drag(dx, dy) {
    this.yaw += dx * 0.0046 * this.zoom
    this.pitch = Rail.clamp(this.pitch - dy * 0.0041 * this.zoom, -1.08, 1.14)
  }
  turn() {
    this.yaw += Math.PI
    this.pitch = -0.05
  }
  zoomBy(ratio) {
    this.zoom = Rail.clamp(this.zoom * ratio, 0.55, 1.25)
  }
  place(cam, dt, calm) {
    const { clamp } = Rail
    const direction = [...this.keys.values()].at(-1) || 0
    this.speed += (direction * 4.43 - this.speed) * (calm ? 1 : Math.min(1, dt * 16))
    const prev = this.at
    this.at = clamp(this.at + dt * this.speed, this.tail, this.head)
    this.step += Math.abs(this.at - prev)
    const bob = calm
      ? 0
      : Math.min(1, Math.abs(this.speed) * 0.6) * 0.015 * Math.sin(this.step * 6.6)
    const spot = this.t.track.point(this.at, -6.81, 2.674 + bob)
    cam.position.copy(spot)
    const angle = spot.yaw + this.yaw
    this.facing.set(Math.sin(angle), Math.tan(this.pitch), -Math.cos(angle))
    cam.up.set(0, 1, 0)
    cam.lookAt(this.facing.add(cam.position))
    const fov = clamp((68 + Math.max(0, 1.72 - cam.aspect) * 15) * this.zoom, 32, 96)
    if (cam.fov !== fov) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
    cam.updateMatrixWorld()
    let index = 0,
      delta = Infinity,
      nearest = null
    const back = this.t.d - this.at
    for (const [i, car] of this.cars.entries()) {
      const d = Math.abs(back - car.shift)
      if (d < delta) {
        delta = d
        index = i
      }
    }
    for (const door of this.entries) {
      if (!nearest || Math.abs(door.at - this.at) < Math.abs(nearest.at - this.at)) nearest = door
    }
    if (this.cached !== index) {
      if (this.cached >= 0) this.labels[this.cached].removeAttribute('aria-current')
      this.labels[index].setAttribute('aria-current', 'true')
      this.labels[index].scrollIntoView({ inline: 'nearest', block: 'nearest' })
      this.cached = index
      const n = this.cars[index].number
      const loco = this.t.train.type === 'emu' ? '动车组' : '机车'
      this.position.textContent = n
        ? n + ' 号车厢'
        : !index
          ? loco
          : this.t.train.type === 'steam' && index === 1
            ? '煤水车'
            : this.t.train.pair && index === 1
              ? '机车后节'
              : '货车 ' + index
    }
    const time = Rail.clock(this.t.hour)
    if (time !== this.time.textContent) this.time.textContent = time
    const open = this.t.doors > 0.88
    this.board.disabled = !open
    let hotspot = null,
      score = Infinity
    if (open)
      for (const entry of this.entries) {
        if (Math.abs(entry.at - this.at) > 13) continue
        const p = this.t.track.point(entry.at, -4.24, 2.55)
        const pos = this.facing.copy(p).project(cam)
        if (
          Math.abs(pos.x) > 0.78 ||
          pos.y < (innerHeight < 470 ? -0.22 : -0.32) ||
          pos.y > 0.53 ||
          Math.abs(pos.z) > 1
        )
          continue
        const cost = Math.abs(pos.x) + 0.063 * Math.abs(entry.at - this.at)
        if (cost >= score) continue
        score = cost
        hotspot = entry
        this.hint.style.left = (pos.x * 50 + 50).toFixed(2) + '%'
        this.hint.style.top = (50 - pos.y * 50).toFixed(2) + '%'
      }
    this.nearest = hotspot || nearest
    const label = this.nearest ? '上 ' + this.nearest.number + ' 车' : '回值乘室'
    if (label !== this.board.textContent) this.board.textContent = label
    this.hotspot = hotspot
    this.hint.hidden = !hotspot
    if (hotspot && this.hint.textContent !== hotspot.number + ' 车上车')
      this.hint.textContent = hotspot.number + ' 车上车'
  }
  choose(entry, view) {
    if (entry) {
      view.car = entry.index
      // A reversed tail motor car has its cabin rotation reversed too.
      view.flip = this.cars[entry.index].flip
    }
    this.t.row = 0
    this.t.seatMode = entry ? 1 : 0
  }
}
