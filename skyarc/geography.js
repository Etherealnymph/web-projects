window.Globe = (() => {
  const { world, local, distance, nearest, hubs, city, rad, clamp } = Air,
    { mix, rng } = Kit
  // Use only the edges that cross the sampled latitude. One enormous Path2D
  // made Chromium spend several seconds repeatedly reallocating its contours.
  let bands, globalMask
  function indexLand() {
    const bytes = atob(window.coastData)
    let cursor = 0
    function uint() {
      let v = 0,
        shift = 0,
        b
      do {
        b = bytes.charCodeAt(cursor++)
        v |= (b & 127) << shift
        shift += 7
      } while (b & 128)
      return v
    }
    const next = () => {
      const v = uint()
      return (v >>> 1) ^ -(v & 1)
    }
    bands = Array.from({ length: 1441 }, () => [])
    function edge(x, y, u, v) {
      if (y === v) return
      const lo = Math.min(y, v),
        hi = Math.max(y, v)
      const slope = (u - x) / (v - y),
        offset = x - slope * y
      for (let b = Math.floor((lo + 90000) / 125); b <= Math.floor((hi + 90000) / 125); b++) {
        bands[b].push(lo, hi, offset, slope)
      }
    }
    while (cursor < bytes.length) {
      const n = uint(),
        firstX = next(),
        firstY = next()
      let x = firstX,
        y = firstY
      for (let i = 1; i < n; i++) {
        const u = x + next(),
          v = y + next()
        edge(x, y, u, v)
        x = u
        y = v
      }
      edge(x, y, firstX, firstY)
    }
    bands = bands.map((b) => Float64Array.from(b))
  }
  const ascending = (a, b) => a - b
  function raster(centre, width, height, spanX, spanY, polar = true) {
    if (!bands) indexLand()
    const result = new Uint8Array(width * height),
      hits = []
    const west = centre.lon * 1000 - spanX * 500,
      step = width / (spanX * 1000)
    const wraps = west < -180000 ? -1 : west + spanX * 1000 > 180000 ? 1 : 0
    for (let row = 0; row < height; row++) {
      const y = 1000 * (centre.lat + spanY * (0.5 - (row + 0.5) / height))
      const edges = bands[Math.floor((y + 90000) / 125)]
      if (!edges) continue
      const at = row * width
      if (polar && y <= -68000) {
        result.fill(1, at, at + width)
        continue
      }
      hits.length = 0
      for (let i = 0; i < edges.length; i += 4) {
        if (y >= edges[i] && y < edges[i + 1]) hits.push(edges[i + 2] + y * edges[i + 3])
      }
      hits.sort(ascending)
      for (let pass = 0; pass <= (wraps ? 1 : 0); pass++) {
        const x0 = west - pass * wraps * 360000
        for (let j = 1; j < hits.length; j += 2) {
          if (hits[j] < x0) continue
          const left = Math.max(0, Math.round((hits[j - 1] - x0) * step))
          if (left >= width) break
          const right = Math.min(width, Math.round((hits[j] - x0) * step))
          result.fill(1, at + left, at + right)
        }
      }
    }
    return result
  }
  function continent(point) {
    if (!globalMask) globalMask = raster({ lat: 0, lon: 0 }, 4096, 2048, 360, 180)
    const x = Math.floor(((point.lon + 180) * 4096) / 360) & 4095
    const y = clamp(Math.floor(((90 - point.lat) * 2048) / 180), 0, 2047)
    return !!globalMask[x + y * 4096]
  }
  function mask(origin, span = 90000, n = 768) {
    const spanY = span / (6371008.8 * rad)
    const data = raster(origin, n, n, spanY / Math.max(0.002, Math.cos(origin.lat * rad)), spanY)
    return (x, z) => {
      const i = Math.floor(n * (x / span + 0.5)),
        j = Math.floor(n * (z / span + 0.5))
      return i < 0 || i >= n || j < 0 || j >= n ? continent(world(origin, x, z)) : !!data[i + n * j]
    }
  }
  // Cache coastlines independently from the overlay; replay and moving aircraft
  // can repaint their track without processing any geometry a second time.
  const backgrounds = new WeakMap()
  function drawCoast(c, centre, w, h, radius, half, dark) {
    const key = [centre.lon, centre.lat, w, h, radius, dark].join(',')
    let entry = backgrounds.get(c)
    if (entry?.key !== key) {
      const mask = raster(centre, w, h, 2 * radius, 2 * half, false)
      const image = c.createImageData(w, h)
      const ocean = dark ? [17, 38, 60] : [213, 233, 243],
        land = dark ? [49, 86, 107] : [156, 191, 174]
      for (let i = 0, j = 0; i < mask.length; i++, j += 4) {
        const col = mask[i] ? land : ocean
        image.data[j] = col[0]
        image.data[j + 1] = col[1]
        image.data[j + 2] = col[2]
        image.data[j + 3] = 255
      }
      entry = { key, image }
      backgrounds.set(c, entry)
    }
    c.putImageData(entry.image, 0, 0)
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
      // Reclaimed apron, service roads and satellite districts at coastal
      // airports. Keep their footprint stable when the floating origin moves.
      if (!land(x, z) && d > 2840 + 440 * Math.sin((z + offsetZ) * 0.0017) && distCity > 1150) return -10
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
    const radius = w / (2 * scale),
      half = h / (2 * scale)
    drawCoast(c, centre, w, h, radius, half, style)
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
