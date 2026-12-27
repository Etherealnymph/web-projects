/* Eye positions are tied to a track coordinate or a particular moving car.
   In narrow tunnels the roaming cameras use a safe forward lookout. */
window.TravelCamera = class {
  constructor(scene, trip, train, cam) {
    this.scene = scene
    this.trip = trip
    this.train = train
    this.cam = cam
    this.cab = OnBoard.cab(scene, trip)
    this.coach = OnBoard.coach(scene, trip)
    this.cab.root.visible = this.coach.root.visible = false
    this.view = 0
    this.shot = 0
    this.director = false
    this.sequence = 0
    this.age = 0
    this.zoom = 1
    this.yaw = -0.632
    this.pitch = 0.131
    this.offset = 1.9
    this.dx = this.dy = 0
    this.bank = 0
    this.flip = false
    this.road = NaN
    this.car =
      trip.train.car === 'goods' ? 0 : trip.train.type === 'steam' || trip.train.pair ? 2 : 1
    this.row = trip.row
    this.lastSeat = trip.seatMode
    this.eye = Forge.vec()
    this.aim = Forge.vec()
    this.turn = new THREE.Quaternion()
    this.temp = Forge.vec()
    this.euler = new THREE.Euler()
    this.atDesk = false
    this.inside = 0
    this.effective = 0
  }
  get exterior() {
    return !!this.walk || (this.shot !== 1 && this.shot !== 2)
  }
  get name() {
    return Rail.cameras[this.shot]
  }
  change(n) {
    this.atDesk = false
    if (this.director) {
      this.director = false
      this.sequence = 0
    }
    this.view = this.shot = Rail.mod(n, Rail.cameras.length)
    this.road = NaN
    this.age = this.dx = this.dy = 0
    this.zoom = 1
    this.bank = 0
    if (this.view === 0) {
      this.yaw = -0.632
      this.pitch = 0.131
      this.offset = 1.9
    }
  }
  auto(enable = !this.director) {
    this.director = enable
    if (enable) {
      this.age = 0
      this.sequence = 0
      this.shot = 0
      this.road = NaN
      this.zoom = 1
      this.dx = this.dy = this.bank = 0
    } else this.change(this.view)
  }
  drag(dx, dy, keys = false) {
    const reversed = !keys && prefs.state.look === 'reverse'
    const speed =
      prefs.state.sensitivity === 'fine' ? 0.6 : prefs.state.sensitivity === 'fast' ? 1.45 : 1
    // Slow angular changes while using the zoom lens.
    const scale = speed * (this.walk ? 1 : this.view === 0 ? 1 : Rail.clamp(this.zoom, 0.4, 1.15))
    dx *= scale
    dy *= scale
    if (this.walk) return this.walk.drag(reversed ? -dx : dx, reversed ? -dy : dy)
    if (this.director) this.change(0)
    if (this.view === 0) {
      this.yaw += (reversed ? -dx : dx) * 0.00623
      this.pitch = Rail.clamp(this.pitch + (reversed ? dy : -dy) * 0.0049, -0.045, 1.32)
    } else {
      const limit =
        this.view === 1 ? 0.77 : this.view === 2 ? Math.PI : this.view === 10 ? 1.52 : 2.64
      this.dx = Rail.clamp(this.dx + (reversed ? dx : -dx) * 0.0043, -limit, limit)
      this.dy = Rail.clamp(this.dy + (reversed ? dy : -dy) * 0.0038, -0.72, 0.92)
    }
  }
  zoomBy(raw) {
    if (this.walk) return this.walk.zoomBy(raw)
    this.zoom = Rail.clamp(this.zoom * raw, 0.33, this.shot === 0 || this.shot === 5 ? 4.7 : 1.25)
  }
  progress(dt, calm) {
    this.age += dt
    if (!this.director) return
    const t = this.trip
    const cuts = calm ? [0, 3, 2, 5, 1, 4, 7] : [0, 5, 4, 1, 2, 7, 3, 6, 5, 0, 4, 2]
    const span = this.shot === 4 ? 9.25 : calm ? 20 : 12
    if (this.age >= span) {
      this.age = 0
      this.sequence = (this.sequence + 1) % cuts.length
      this.road = NaN
      this.shot = cuts[this.sequence]
      if (this.shot === 4 && t.v < 2) this.shot = 0
      if (this.sequence === 7) this.shot = 10
      if (this.sequence === 9) this.shot = 11
    }
  }
  update(dt, calm = false) {
    if (this.walk) {
      this.effective = 4
      this.coach.root.visible = this.cab.root.visible = false
      this.inside = 0
      this.walk.place(this.cam, dt, calm)
      return 0
    }
    this.progress(dt, calm)
    const { trip: t, train: stock, cam, eye, aim, temp } = this
    const { clamp, mod, mix, smooth, STEP, LANE } = Rail
    const { pi, vec } = Forge
    const at = t.d,
      frac = mod(at, STEP),
      track = t.track
    const zone = track.section(at)
    const narrow = frac > zone.mouth - 39 && frac < zone.exit + 28
    const station = t.kind === 'station'
    const phase = this.age
    let id = this.shot
    const overRiver = frac > zone.bridge - 39 && frac < zone.bank + 12
    const emerging = frac > zone.exit - 151 && frac < zone.exit + 82
    if (this.director && !calm) {
      if (emerging) id = 9
      else if (overRiver && this.sequence % 2 === 1) id = 8
      else if (station && t.v < 4) id = 0
    }
    if (narrow && [0, 3, 4, 5].includes(id)) id = 6
    if (narrow && (id === 8 || (id === 9 && !emerging))) id = 10
    this.effective = id
    this.cab.root.visible = id === 1
    this.coach.root.visible = id === 2
    const far = id === 7 ? stock.cars.length - 1 : id === 2 ? this.car : 0
    const car = stock.cars[far]
    const ref = car.root
    for (const item of stock.cars) item.root.visible = true
    const q = ref.quaternion
    const base = ref.position
    const point = (x, y, z, target = eye) => target.set(x, y, z).applyQuaternion(q).add(base)
    const dist = at - car.shift
    const lean = calm ? 0 : clamp(t.v / 12, 0, 1) * Math.sin(t.elapsed * 2.3) * 0.005
    const tall = clamp(1.45 - cam.aspect, 0, 1)
    const wide = clamp(cam.aspect - 1.95, 0, 1.5)
    let fov = 52 + 12 * tall
    let observed = dist
    const zoom = this.zoom
    const boost = this.director && !calm

    if (id === 1 || id === 2) {
      ref.visible = false
      const cab = id === 1,
        room = cab ? this.cab : this.coach
      const steam = t.train.type === 'steam'
      const rel = cab ? -t.driverOffset : room.crew ? (steam ? 5.11 : car.L * 0.5 - 2.38) : 0
      const x = cab ? (steam ? -1.094 : -0.264) : this.flip ? 0.318 : -0.318
      const h = cab ? 3.496 : t.train.car === 'loft' ? 3.7 : 2.451
      room.root.position.copy(point(x, h, rel))
      room.root.quaternion.copy(q)
      if (!cab) room.root.rotateY(this.flip ? -pi / 2 : pi / 2)
      room.update(this.flip, calm, cab && !!this.deckHeight)
      cam.position.copy(room.root.position)
      if (cab && this.deckHeight && !this.director) {
        // Keep the windscreen sill just behind the driving desk, even when
        // the player uses a phone in portrait orientation.
        const fraction = 1 - this.deckHeight / Math.max(1, innerHeight)
        const hFov = 2 * Math.atan(1.34 / cam.aspect)
        fov = clamp(Math.max(59, Math.min(86, (hFov * 180) / pi)) * zoom, 30, 91)
        const y = Math.atan((fraction - 0.47) * 2 * Math.tan((fov * pi) / 360)) - 0.306
        temp.set(this.dx * 0.058, lean, 0).applyQuaternion(room.root.quaternion)
        cam.position.add(temp)
        this.euler.set(y + this.dy, this.dx, lean * 0.42, 'YXZ')
        cam.quaternion.copy(room.root.quaternion).multiply(this.turn.setFromEuler(this.euler))
      } else {
        const dir = this.flip ? -1 : 1
        // The controls occupy the bottom of the live view. Frame the lowest
        // row of instrument text above them even on a short laptop screen.
        const foot = clamp(75 / Math.max(320, cam.aspect > 1 ? innerHeight : 900), 0.071, 0.173)
        let yaw = 0,
          pitch = cab ? -0.123 - 0.92 * (foot - 0.042) - 0.09 * wide : -0.045
        if (!cab && !this.director && t.seatMode === 1) {
          yaw = -1.067 * dir
          pitch = -0.121
          temp.set(-0.793 * dir, 0.028 + lean, -0.105)
        } else if (!cab && !this.director && t.seatMode === 2) {
          const target = clamp(t.row, -room.prev, room.prev)
          const jump = calm || dt === 0 || this.lastSeat !== 2
          this.row = jump ? target : this.row + clamp(target - this.row, -dt * 1.48, dt * 1.48)
          const walk =
            calm || Math.abs(target - this.row) < 0.01 ? 0 : Math.sin(this.row * 11.48) * 0.037
          yaw = -pi * 0.5 * dir
          pitch = -0.099
          temp.set(this.row * room.pitch * dir, 0.334 + lean + walk, 0.318)
          observed += this.row * room.pitch
        } else temp.set(this.dx * 0.069, lean, 0)
        if (!cab) this.lastSeat = t.seatMode
        temp.applyQuaternion(room.root.quaternion)
        cam.position.add(temp)
        this.euler.set(pitch + this.dy, yaw + this.dx, lean * 0.42 + this.bank, 'YXZ')
        cam.quaternion.copy(room.root.quaternion).multiply(this.turn.setFromEuler(this.euler))
        fov = (cab ? 75 : t.seatMode === 1 ? 83 : 76) + 5 * tall - 13 * wide
        fov = clamp(fov * zoom, 30, 89)
      }
      observed -= rel
    } else {
      if (id === 0) {
        let a = this.yaw,
          b = this.pitch,
          r = (22.92 + 11 * tall) * zoom
        if (this.director) {
          const z = smooth(phase / 12)
          if (this.sequence === 0) {
            a = -0.54 - (boost ? 0.834 * z : 0)
            b = 0.16 + (boost ? 0.168 * z : 0)
          } else {
            a = 2.56 - (boost ? 1.41 * z : 0)
            b = 0.255
          }
          r *= 1.04 + (boost ? 0.45 * z : 0)
        }
        let dx = Math.sin(a) * Math.cos(b) * r,
          dy = Math.sin(b) * r,
          dz = -Math.cos(a) * Math.cos(b) * r
        // Outdoors only a strip either side of the track is kept clear of
        // trees. Lift or tuck in at high zoom, bridges and platform canopies.
        if (station && Math.abs(dx + LANE) > 4.65 && Math.abs(dz) < 260) {
          const q = dx + LANE < 0 ? -1 : 1
          const limit = q < 0 ? 5.08 : 10.06
          dx = q * Math.min(Math.abs(dx), limit)
          dy = Math.min(dy, 2.1)
          if (Math.abs(dz) < 9) dz = dz < 0 ? -9 : 9
        }
        const upper = clamp((Math.abs(dx + LANE) - 20) / 16, 0, 1)
        dy = Math.max(dy, upper * 18)
        const floor = Countryside.floor(track, at - dz, LANE + dx)
        let height = Math.max(1.94, 2.68 + dy, floor - base.y + 2.66)
        // Ease the orbit above a through-truss on approach. The nearer
        // girder is 2.78 m from the centre of the train on the left, but
        // 7.92 m away on the right. Keep a real, continuous line of sight.
        if (track.crossing(at) === 'steel') {
          const nearSide = 5.35 - Math.sign(dx) * LANE
          const ratio = (Math.abs(dx) + 0.5) / nearSide
          const lift = smooth(Math.min(frac - zone.bridge + 114, zone.bank - frac + 85) / 72)
          const above = Math.min(15, 1.65 + ratio * 1.2)
          height += lift * Math.max(0, above - height)
        }
        if (Math.abs(dx) < 2.32 && dz > -7 && dz < stock.setLength + 5)
          height = Math.max(6.96, height)
        if (Math.abs(dx) < 2.5 && Math.abs(dz) < car.L / 2 + 1) height = Math.max(7.74, height)
        if (!station && Math.abs(dx) > 17 && Math.abs(dx) < 30 && frac > 968)
          height = Math.max(height, 6.33)
        point(dx, height, dz)
        point(0, 2.7, Math.min(this.offset, r * 0.121), aim)
        observed = at - dz
      } else if (id === 3) {
        const offset = clamp(31 * zoom, 14, 91)
        let lifts = 9.46 * zoom
        if (station) lifts = Math.min(lifts, 9.78)
        const k = mod(at - offset, STEP)
        const behind = track.section(at - offset)
        if (k >= behind.mouth - 20 && k < behind.exit + 20) lifts = 6.18
        eye.copy(track.point(at - offset, LANE - (station ? 0 : 3.91), Math.max(6.21, lifts)))
        aim.copy(track.point(at + 8, LANE, 2.42))
        observed = at - offset
        fov = 57 + 10 * tall
      } else if (id === 4) {
        const v = Math.max(8, t.v)
        if (
          !Number.isFinite(this.road) ||
          this.road < at - Math.max(56, v * 4.2) ||
          this.road > at + 234
        ) {
          this.road = at + Math.max(24, v * 3.94)
          const location = track.section(this.road)
          if (
            mod(this.road, STEP) > location.mouth - 30 &&
            mod(this.road, STEP) < location.exit + 53
          )
            this.road = STEP * Math.floor(this.road / STEP) + location.mouth - 65
        }
        const kind = track.kind(this.road)
        const lateral = kind === 'station' ? -7 : kind === 'bridge' ? -17.5 : -7.72
        eye.copy(
          track.point(
            this.road,
            lateral,
            kind === 'bridge' ? 4.11 : kind === 'station' ? 2.43 : 0.675,
          ),
        )
        const f = Countryside.floor(track, this.road, lateral)
        eye.y = Math.max(eye.y, f + 1.51)
        aim.copy(
          track.point(at - clamp((at - this.road + 10) * 0.67, 0, stock.setLength), LANE, 2.137),
        )
        observed = this.road
        fov = clamp((53 + 12 * tall) * zoom, 20, 84)
      } else if (id === 8) {
        // Keep the camera above the river, not inside the bridge or cliff.
        const mid = at - frac + (zone.bridge + zone.bank) * 0.5
        if (overRiver) {
          const across = clamp(95 * zoom + 49 * tall, 41, 290)
          const from = clamp(at + 39, mid - 78, mid + 92)
          const y = Countryside.floor(track, from, -across)
          eye.copy(
            track.point(from, -across, 16 + 9 * tall + (boost ? 5 * Math.sin(phase * 0.28) : 0)),
          )
          eye.y = Math.max(eye.y, y + 18)
          aim.copy(track.point(at - clamp(stock.setLength * 0.198, 24, 65), 0, 0.02))
          observed = from
          fov = 40 + 12 * tall
        } else {
          point(-31, 23, -28)
          aim.copy(track.point(at - 19, LANE, 1.77))
          fov = clamp(55 * zoom, 27, 78)
        }
      } else if (id === 9) {
        const center = at - frac + zone.exit
        if (emerging) {
          // A low shot near the mouth, then a dolly clear of the running
          // line. The nose can be up to fourteen metres ahead of the origin.
          const nose = at - center + car.L * 0.5
          const follow = smooth((nose + 16) / 47)
          const slide = Math.max(0, nose - 12)
          const tripod = center + 41 + (slide * slide) / (slide + 5)
          const side = LANE - 6.92 - 4.41 * follow
          const floor = Countryside.floor(track, tripod, side)
          eye.copy(track.point(tripod, side, 2.19 + 0.97 * follow))
          eye.y = Math.max(eye.y, floor + 1.57)
          aim.copy(track.point(center + clamp(nose - 6, -1, 89), LANE, 3.12))
          fov = clamp((25 + 15 * tall + 9 * follow) * zoom, 15, 86)
          observed = tripod
        } else {
          const forward = at + car.L * 0.5 + 20.25
          const atPlatform = track.kind(forward) === 'station'
          const side = atPlatform ? LANE - 1.9 : LANE - 6.8
          eye.copy(track.point(forward, side, atPlatform ? 4.257 : 3.38))
          eye.y = Math.max(eye.y, Countryside.floor(track, forward, side) + 1.78)
          aim.copy(track.point(at + car.L * 0.25, LANE, 2.51))
          fov = clamp((36 + 17 * tall) * zoom, 16, 88)
          observed = forward
        }
      } else if (id === 10) {
        const steam = t.train.type === 'steam'
        const pos = steam ? 3.51 : -car.L * 0.5 + (t.train.type === 'emu' ? 7.74 : 2.66)
        point(steam ? -1.818 : -1.904, steam ? 3.53 : 3.394, pos)
        point(steam ? -1.26 : -1.599, steam ? 2.973 : 2.51, pos - 9, aim)
        fov = clamp((67 + 10 * tall) * zoom, 32, 82)
        observed = at - pos
      } else if (id === 11) {
        // The running-board camera is within the structure gauge, even
        // when a second train passes on the other road.
        const steam = t.train.type === 'steam',
          front = steam ? -3.46 : -car.L * 0.5 + 1.24
        point(-2.41, station ? 1.33 : 0.693, front)
        point(-0.88, 0.744, front + 3.914, aim)
        fov = clamp((79 + 5 * tall) * zoom, 31, 93)
        observed = at - front
      } else if (id === 5) {
        const a = boost ? 0.58 + phase * 0.111 : 1.23
        const r = clamp(84 * zoom, 28, 328)
        const z = -Math.cos(a) * r + 34
        const x = -r * Math.sin(a)
        const top = Math.max(42, r * 0.79, Countryside.floor(track, at - z, x) - base.y + 44)
        point(x, top, z)
        aim.copy(track.point(at - 43, LANE, 2.1))
        observed = at - z
        fov = 52 + 17 * tall
      } else {
        const dir = id === 6 ? 1 : -1
        const offset = (car.L * 0.5 + 0.64) * dir
        observed = dist + offset
        eye.copy(track.point(observed, LANE, 3.23 + lean * 2))
        aim.copy(track.point(observed + dir * 34, LANE, 2.204))
        fov = clamp((66 + tall * 12) * zoom, 26, 85)
      }
      cam.position.copy(eye)
      cam.up.set(0, 1, 0)
      cam.lookAt(aim)
      if (id !== 0)
        cam.quaternion.multiply(this.turn.setFromEuler(this.euler.set(this.dy, this.dx, 0, 'YXZ')))
      cam.rotateZ(this.bank)
    }
    if (cam.fov !== fov) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
    cam.updateMatrixWorld()
    const k = mod(observed, STEP)
    const bounds = track.section(observed)
    this.inside = smooth(Math.min(k - bounds.mouth + 1, bounds.exit + 1 - k) / 14)

    return this.inside
  }
}
