/* A single WebGL context survives train changes. All other resources that
   belong to a journey are released on change, including the water target. */
window.VistaScene = class {
  constructor(canvas) {
    const T = THREE
    this.canvas = canvas
    const renderer = (this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    }))
    renderer.shadowMap.type = T.PCFSoftShadowMap
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.04
    renderer.outputColorSpace = T.SRGBColorSpace
    this.cam = new T.PerspectiveCamera(53, 1, 0.067, 4100)
    this.scale = 1
    this.slow = 0
    this.frames = 0
    this.sample = 0
    this.quality = prefs.state.quality
    this.resize()
  }
  resize() {
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight
    if (!w || !h) return
    const q = this.quality,
      hi = q === 'high'
    const ratio = Math.min(window.devicePixelRatio || 1, hi ? 2 : q === 'low' ? 1 : 1.56)
    const area = hi ? 4650000 : q === 'low' ? 852000 : 2240000
    const pixel = Math.min(ratio, Math.sqrt(area / (w * h))) * this.scale
    this.renderer.setPixelRatio(Math.max(0.33, pixel))
    this.renderer.setSize(w, h, false)
    this.cam.aspect = w / h
    this.cam.updateProjectionMatrix()
  }
  adapt(dt) {
    if (this.quality !== 'auto' || dt > 0.25 || dt <= 0) return
    this.sample += dt
    this.frames++
    if (this.sample < 3.5) return
    const elapsed = this.sample / this.frames
    if (elapsed > 0.026) this.slow = Math.min(this.slow + 1, 2)
    else if (elapsed < 0.0178) this.slow = Math.max(this.slow - 1, -3)
    else this.slow = 0
    const old = this.scale
    if (this.slow === 2) this.scale = Math.max(0.61, old - 0.13)
    else if (this.slow === -3) this.scale = Math.min(1, old + 0.065)
    if (old !== this.scale) {
      this.resize()
      this.slow = 0
    }
    this.sample = this.frames = 0
  }
  load(trip) {
    if (this.scene) {
      this.climate.dispose()
      this.tiles.cancel()
      Forge.dispose(this.scene)
      Forge.releaseBoards()
      this.renderer.renderLists.dispose()
    }
    const q = (this.quality = prefs.state.quality)
    this.renderer.shadowMap.enabled = q !== 'low'
    this.scale = 1
    this.slow = this.frames = this.sample = 0
    this.resize()
    const scene = (this.scene = new THREE.Scene())
    this.trip = trip
    const train = (this.train = new RollingStock.Train(scene, trip))
    this.other = new RollingStock.Train(scene, trip, trip.opposingId, true)
    this.climate = WeatherWorld(scene, trip, q)
    this.tiles = new Countryside.Tiles(scene, trip, q)
    this.smoke = AirAndSmoke(scene, trip, train, q)
    this.exhaust = AirAndSmoke(scene, trip, this.other, q)
    this.view = new TravelCamera(scene, trip, train, this.cam)
    this.tiles.ensure(true)
    this.renderer.compile(this.scene, this.cam)
    const warmed = new Set()
    this.scene.traverse((o) => {
      const map = o.material?.map
      if (map?.isCanvasTexture && !warmed.has(map)) {
        this.renderer.initTexture(map)
        warmed.add(map)
      }
    })
    this.paint(0)
  }
  weather(w) {
    const t = this.trip,
      snowBefore = t.snowCover
    t.setWeather(w)
    if (snowBefore !== t.snowCover) {
      this.tiles.clear()
      this.tiles.ensure(true)
    }
  }
  paint(dt) {
    const { trip: t, train, other, view, climate, cam, tiles, renderer } = this
    const calm = prefs.calm
    Meadow.time.value = calm ? 0 : t.elapsed
    tiles.draw()
    const before = climate.settings.lamps
    train.pose(t.d, before)
    other.pose(t.reverseD, before)
    view.deckHeight = this.stand?.active(view) ? this.stand.prepare(t, view, this.canvas) : 0
    const tunnel = view.update(dt, calm)
    const exterior = view.effective
    const near = cam.position.distanceTo(train.head.position)
    RailWay.nearEye.value =
      exterior === 0 || exterior === 9
        ? Math.min(43, 0.935 * near)
        : [3, 4, 5, 8, 11].includes(exterior)
          ? 9
          : 0
    const light = climate.paint(dt, cam, train.head.position, tunnel, calm)
    if (Math.abs(before - light.lamps) > 0.095) {
      train.pose(
        t.d,
        light.lamps,
        false,
        view.effective === 1 ? 0 : view.effective === 2 ? view.car : -1,
      )
      other.pose(t.reverseD, light.lamps)
    }
    tiles.detail(cam, view.deckHeight ? Math.min(this.canvas.height, this.canvas.clientHeight) : 0)
    train.trim(cam)
    other.trim(cam)
    this.smoke.update(dt, light, cam, tunnel)
    this.exhaust.update(dt, light, cam, tunnel)
    const p = Rail.mod(t.d, Rail.STEP),
      zone = t.track.section(t.d)
    const nearWater =
      (p > zone.bridge - 287 && p < zone.bank + 270) ||
      ['sea', 'delta', 'city'].includes(t.route.biome) ||
      view.effective === 5
    climate.reflection(renderer, cam, nearWater && tunnel < 0.1 && view.effective !== 1, dt === 0)
    if (view.deckHeight) {
      // The opaque desk is drawn last. Let the GPU skip the lower part of
      // the high-cost landscape without changing the projected cab view.
      const hide = Math.max(0, view.deckHeight - 2)
      renderer.setScissor(0, hide, this.canvas.clientWidth, this.canvas.clientHeight - hide)
      renderer.setScissorTest(true)
    }
    renderer.render(this.scene, cam)
    if (view.deckHeight) {
      renderer.setScissorTest(false)
      this.stand.render(renderer, t, view, light)
    }
    return light
  }
  capture(filter, stamp) {
    // Redraw in the user event, then read before the drawing buffer is cleared.
    this.paint(0)
    const out = document.createElement('canvas'),
      c = this.canvas
    const t = this.trip,
      w = (out.width = c.width),
      h = (out.height = c.height)
    const g = out.getContext('2d', { alpha: false })
    if (filter) g.filter = filter
    g.drawImage(c, 0, 0, w, h)
    g.filter = 'none'
    if (stamp) {
      const size = Math.max(12, Math.min(w / 29, h / 19))
      g.save()
      const fill = g.createLinearGradient(0, h - size * 4, 0, h)
      fill.addColorStop(0, '#09151500')
      fill.addColorStop(1, '#061719d8')
      g.fillStyle = fill
      g.fillRect(0, h - size * 4, w, size * 4)
      g.fillStyle = '#e6c488'
      g.fillRect(0.942 * size, h - 2.55 * size, 0.096 * size, 1.86 * size)
      g.font = '700 ' + size + 'px "Microsoft YaHei",sans-serif'
      g.fillStyle = '#fff8e8'
      g.fillText(t.route.name, size * 1.47, h - size * 1.66)
      g.font = '500 ' + size * 0.55 + 'px "Microsoft YaHei",sans-serif'
      g.fillStyle = '#ffefc4'
      g.fillText(
        t.train.name + '    ' + t.location + '  →  ' + t.goal + '    ' + Rail.clock(t.hour),
        size * 1.47,
        h - size * 0.718,
      )
      g.textAlign = 'right'
      g.font = '600 ' + size * 0.5 + 'px Bahnschrift,sans-serif'
      g.fillText('R A I L V I S T A', w - size, h - size * 0.73)
      g.restore()
    }
    return out
  }
}
