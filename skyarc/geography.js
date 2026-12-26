window.Globe = (() => {
  const { world, local, distance, nearest, hubs, city, rad, clamp } = Air,
    { mix, rng } = Kit
  const vector = new Path2D(),
    overview = new Path2D()
  for (const ring of landData) {
    const long = ring.length > 2500 ? 11 : ring.length > 250 ? 5 : 1
    vector.moveTo(ring[0] / 1000, ring[1] / 1000)
    overview.moveTo(ring[0] / 1000, ring[1] / 1000)
    for (let i = 2; i < ring.length; i += 2) {
      vector.lineTo(ring[i] / 1000, ring[i + 1] / 1000)
      if (i % (long * 2) === 0) overview.lineTo(ring[i] / 1000, ring[i + 1] / 1000)
    }
    vector.closePath()
    overview.closePath()
  }
  const globe = document.createElement('canvas')
  globe.width = 2048
  globe.height = 1024
  const gl = globe.getContext('2d', { willReadFrequently: true })
  gl.translate(1024, 512)
  gl.scale(1024 / 180, -1024 / 180)
  gl.fillStyle = '#fff'
  gl.fill(overview)
  gl.fillRect(-180, -90, 360, 22)
  const pixels = gl.getImageData(0, 0, 2048, 1024).data
  function continent(point) {
    const x = Math.floor(((point.lon + 180) * 2048) / 360) % 2048,
      y = clamp(Math.floor(((90 - point.lat) * 1024) / 180), 0, 1023)
    return pixels[(x + y * 2048) * 4 + 3] > 120
  }
  function mask(origin, span = 90000, n = 768) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = n
    const c = tile.getContext('2d', { willReadFrequently: true }),
      step = (6371008.8 * rad * n) / span
    c.translate(n / 2, n / 2)
    c.scale(step * Math.cos(origin.lat * rad), -step)
    c.translate(-origin.lon, -origin.lat)
    c.fillStyle = 'white'
    c.fill(vector)
    c.fillRect(-180, -90, 360, 22)
    if (origin.lon > 177 || origin.lon < -177) {
      c.translate(origin.lon > 0 ? 360 : -360, 0)
      c.fill(vector)
    }
    const data = c.getImageData(0, 0, n, n).data
    return (x, z) => {
      const i = Math.floor(n * (x / span + 0.5)),
        j = Math.floor(n * (z / span + 0.5))
      return i < 0 || i >= n || j < 0 || j >= n
        ? continent(world(origin, x, z))
        : data[(i + n * j) * 4 + 3] > 125
    }
  }
  function elevation(origin, cruise = false) {
    let nearby = hubs
      .map((h) => ({ ...local(origin, h), hub: h, center: local(origin, city(h)) }))
      .filter((h) => Math.hypot(h.x, h.z) < 52000 || Math.hypot(h.center.x, h.center.z) < 45000)
    // 3.3 km cruise grid cells still have over 6 land-mask samples per side.
    const land = mask(origin, 90000, cruise ? 192 : 768)
    const latitude = origin.lat * rad,
      dry = origin.lat > 15 && origin.lat < 35 && origin.lon > -17 && origin.lon < 69
    const ocean = !continent(origin),
      arctic = Math.abs(origin.lat) > 60
    const base = nearest(origin),
      plateau = base.alt > 900
    const high =
      plateau ||
      [
        'ZQN',
        'GVA',
        'ZRH',
        'LXA',
        'KTM',
        'YVR',
        'KMG',
        'ANC',
        'HKG',
        'LIM',
        'SCL',
        'LHRX',
        'DEN',
      ].includes(base.code)
    // Sample hills in geographic space so rebuilding a tile cannot move a ridge.
    const eastScale = 1 / (6371008.8 * Math.max(0.002, Math.cos(latitude)))
    const longitude = origin.lon * rad,
      offsetZ = -origin.lat * 111195
    function height(x, z) {
      let d = Infinity,
        hub = null,
        distCity = Infinity
      for (const a of nearby) {
        const dx = Math.abs(x - a.x),
          dz = z - a.z
        const dist = Math.hypot(dx, Math.max(0, Math.abs(dz) - 1800))
        if (dx < 430 && Math.abs(dz) < 2210) return a.hub.alt
        if (dist < d) {
          d = dist
          hub = a.hub
        }
        distCity = Math.min(distCity, Math.hypot(x - a.center.x, z - a.center.z))
      }
      if (!land(x, z) && d > 640 && distCity > 1150) return -10
      const lon = longitude + x * eastScale,
        pz = z + offsetZ
      const urban = Math.min(distCity, d)
      const mountain = clamp((urban - 3500) / 13500, 0, 1)
      const ridge =
        Math.sin(lon * 1483) * Math.cos(pz * 0.00037) +
        0.36 * Math.sin(lon * 5063 + pz * 0.00071) +
        0.17 * Math.cos(lon * 12751) * Math.sin(pz * 0.0018)
      const peak = Math.pow(clamp((ridge + 0.9) * 0.54, 0.05, 1.25), 2.4)
      const alt = hub
        ? mix(hub.alt, plateau ? Math.max(1900, base.alt - 240) : 18, clamp((d - 5600) / 22000, 0, 1))
        : plateau
          ? base.alt
          : 25
      const relief =
        alt +
        mountain * (high ? 2100 : dry ? 200 : 535) * peak +
        clamp((urban - 1200) / 2500, 0, 1) * 14 * ridge
      // Reserve an obstacle envelope around each fictional approach. Outside
      // the arrival corridor the steeper mountain range remains flyable.
      const limit = hub ? hub.alt + Math.max(0, d - 4100) * 0.048 : Infinity
      return Math.max(0, Math.min(limit, relief))
    }
    return { origin, nearby, land, dry, arctic, height, high, base, ocean, plateau }
  }
  function chart(canvas, c, centre, k, origin, goal, route, flier, style, trail = []) {
    const w = canvas.width,
      h = canvas.height,
      scale = (w * k) / 360
    const x = (lon) => w / 2 + Air.wrap((lon - centre.lon) * rad) * Air.deg * scale,
      y = (lat) => h / 2 + (centre.lat - lat) * scale
    c.fillStyle = style ? '#11263c' : '#d5e9f3'
    c.fillRect(0, 0, w, h)
    c.save()
    c.translate(w / 2, h / 2)
    c.scale(scale, -scale)
    c.translate(-centre.lon, -centre.lat)
    c.fillStyle = style ? '#31566b' : '#9cbfae'
    const radius = w / (2 * scale),
      half = h / (2 * scale)
    for (let i = -1; i <= 1; i++) {
      if (Math.abs(i * 360 - centre.lon) > 180 + radius) continue
      c.save()
      c.translate(i * 360, 0)
      c.fill(k > 9 ? vector : overview)
      c.restore()
    }
    c.restore()
    c.strokeStyle = style ? '#97c5dc26' : '#26718d29'
    c.lineWidth = 1
    const gap = k <= 3 ? 30 : k <= 8 ? 10 : k <= 24 ? 5 : k <= 100 ? 1 : 0.1
    c.beginPath()
    for (let j = Math.ceil((centre.lon - radius) / gap) * gap; j < centre.lon + radius; j += gap) {
      c.moveTo(x(j), 0)
      c.lineTo(x(j), h)
    }
    for (
      let j = Math.ceil(Math.max(-90, centre.lat - half) / gap) * gap;
      j < Math.min(90, centre.lat + half);
      j += gap
    ) {
      c.moveTo(0, y(j))
      c.lineTo(w, y(j))
    }
    c.stroke()
    function trace(points, color) {
      c.strokeStyle = color
      c.lineWidth = 3
      c.beginPath()
      let last = null
      for (const p of points) {
        const sx = x(p.lon)
        if (last === null || Math.abs(sx - last) > scale * 180) c.moveTo(sx, y(p.lat))
        else c.lineTo(sx, y(p.lat))
        last = sx
      }
      c.stroke()
    }
    c.setLineDash([11, 7])
    trace(route, style ? '#ffb566' : '#a64204')
    c.setLineDash([])
    if (trail.length > 1) {
      trace(trail, style ? '#78f1e0' : '#005c91')
    }
    function dot(p, color, r = 4, name = '') {
      const px = x(p.lon),
        py = y(p.lat)
      if (px < -10 || px > w + 10 || py < -10 || py > h + 10) return
      c.fillStyle = color
      c.beginPath()
      c.arc(px, py, r, 0, 7)
      c.fill()
      if (name) {
        c.font = '700 17px Segoe UI'
        c.textAlign = px > w * 0.75 ? 'right' : 'left'
        c.textBaseline = 'middle'
        c.lineWidth = 4
        c.strokeStyle = style ? '#0b2534' : '#e8eff5'
        const offset = px > w * 0.75 ? -12 : 12
        c.strokeText(name, px + offset, py)
        c.fillText(name, px + offset, py)
      }
    }
    for (const a of hubs) dot(a, style ? '#adccd9' : '#326282', k > 8 ? 5 : 3, k > 12 ? a.code : '')
    if (origin) dot(origin, style ? '#6fffc0' : '#036558', 8, origin.code)
    if (goal) dot(goal, style ? '#ffb571' : '#ad400b', 8, goal.code)
    if (flier) {
      c.save()
      c.translate(x(flier.lon), y(flier.lat))
      c.rotate(flier.heading)
      c.fillStyle = style ? 'white' : '#15374f'
      c.fill(new Path2D('M0 -16L4 -3L15 5L15 8L3 5L2 12L6 15L-6 15L-2 12L-3 5L-15 8L-15 5L-4 -3Z'))
      c.restore()
    }
    return { x, y }
  }
  return { chart, elevation, continent }
})()
