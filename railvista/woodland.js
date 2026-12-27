/* Species-specific crowns. Sparse cut-outs are paired with sloping trunk and
   branch geometry. One delivery per species and tile, including distance LOD. */
window.Woodland = (() => {
  const { shared, pose, vec, T, color, pi } = Forge
  const { rng, tau, clamp } = Rail
  function needleAtlas(snow) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 1024
    const ctx = canvas.getContext('2d'),
      r = rng(snow ? 32 : 31)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    function stroke(x, y, u, v, w, col) {
      ctx.strokeStyle = col
      ctx.lineWidth = w
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(u, v)
      ctx.stroke()
    }
    function shade(illum) {
      const l = Math.floor(clamp(illum, 26, 248))
      return 'rgb(' + Math.floor(l * 0.862) + ',' + l + ',' + Math.floor(l * 0.927) + ')'
    }
    for (let k = 0; k < 7; k++) stroke(254 + r() * 5, 1019, 258, 32, 18 - k * 2, shade(57 + 6 * k))
    const count = 42
    for (let i = 0; i < count; i++) {
      const height = (i + 1) / count
      const y = 932 - 899 * height
      const half = (16 + 217 * (1 - height) ** 0.837) * (0.7 + r() * 0.411)
      const center = 253 + height * 9 + Math.sin(height * 8) * 2.849
      for (let q of [-1, 1]) {
        const w = half * (0.679 + r() * 0.376),
          droop = (0.831 - height) * 0.29 + r() * 0.32 - 0.129
        const slope = droop + w * 0.00095
        const sx = center + q * w,
          sy = y + w * droop
        const branchColor = shade(42 + height * 48)
        stroke(center, y, sx, sy, 2 + (1 - height) * 4, branchColor)
        for (let j = 0; j < 21; j++) {
          const f = (j + r() * 0.92) / 21,
            x = center + q * w * f,
            tip = y + Math.sin(pi * f) * 6 + droop * w * f
          const lum = 61 + 54 * height + 47 * r() + (f > 0.78 ? 34 : 0)
          for (const side of [-1, 1]) {
            const length = (0.46 + r() * 0.67) * (11 + 21 * (1 - height)) * (side === 1 ? 1.36 : 1)
            const angle = (0.17 + 1.365 * r()) * side + slope - 0.19
            const u = x + q * Math.cos(angle) * length,
              v = tip + Math.sin(angle) * length
            stroke(x, tip, u, v, 1.8 + r() * 3.426, shade(lum))
            for (let k = 0; k < 4; k++) {
              const d = r(),
                dx = x + (u - x) * d,
                dy = tip + (v - tip) * d
              stroke(
                dx,
                dy,
                dx + q * r() * 9,
                dy + (r() - 0.382) * 22,
                1.4 + r() * 1.344,
                shade(lum + r() * 31),
              )
            }
            if (snow && side < 0 && r() > 0.168) {
              const value = Math.floor(146 + height * 39 + 57 * r())
              stroke(
                x,
                tip - 5,
                u,
                v - 1,
                5 + r() * 10,
                'rgb(' + Math.max(82, value - 77) + ',' + Math.min(240, value) + ',255)',
              )
            }
          }
        }
      }
    }
    const tex = new T.CanvasTexture(canvas)
    tex.anisotropy = 4
    return tex
  }
  function material(snow) {
    return shared('fir.fan.' + snow, () => {
      const m = new T.MeshLambertMaterial({
        map: needleAtlas(snow),
        side: T.DoubleSide,
        alphaTest: 0.317,
        alphaToCoverage: true,
      })
      m.customProgramCacheKey = () => (snow ? 'sylvan.snow' : 'sylvan.needles')
      m.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader
          .replace(
            '#include <normal_fragment_begin>',
            '#include <normal_fragment_begin>\nnormal*=faceDirection;',
          )
          .replace(
            '#include <color_fragment>',
            `
          #include <color_fragment>
          float lightness=sampledDiffuseColor.g;
          vec3 shade=diffuseColor.rgb*(.51+.72*vMapUv.y+lightness*.69);
          ${
            snow
              ? `float snowCap=smoothstep(.038,.143,sampledDiffuseColor.g-sampledDiffuseColor.r);
          shade=mix(shade,vec3(.76,.864,.924)*lightness*1.58,snowCap);`
              : ''
          }
          diffuseColor.rgb=shade;
          `,
          )
          .replace(
            '#include <opaque_fragment>',
            `
            outgoingLight+=diffuseColor.rgb*.048*lightness;
            #include <opaque_fragment>
          `,
          )
      }
      return m
    })
  }
  function fan(n, snow) {
    return shared('fir.fan.cards' + n + snow, () => {
      const pts = [],
        uv = [],
        norm = [],
        index = []
      for (let j = 0; j < n; j++) {
        const angle = (j * pi) / n,
          cos = Math.cos(angle),
          sin = Math.sin(angle)
        for (let row = 0; row < 3; row++)
          for (let k = 0; k < 3; k++) {
            const x = k - 1,
              y = row * 0.5
            const wind = (j % 2 ? -0.033 : 0.061) * Math.sin(y * pi)
            const u = x * (j % 2 ? 1 : 0.891)
            pts.push(u * cos - wind * sin, y, u * sin + wind * cos)
            norm.push(cos * x + 0.01, 0.55 + 0.31 * y, sin * x - 0.02)
            uv.push(j % 2 ? 1 - k * 0.5 : k * 0.5, y)
            if (row < 2 && k < 2) {
              const a = j * 9 + row * 3 + k
              index.push(a, a + 1, a + 4, a, a + 4, a + 3)
            }
          }
      }
      const g = new T.BufferGeometry()
      for (const [attr, a, n] of [
        ['position', pts, 3],
        ['normal', norm, 3],
        ['uv', uv, 2],
      ])
        g.setAttribute(attr, new T.Float32BufferAttribute(a, n))
      g.setIndex(index)
      return g
    })
  }
  function spruce(c, p, h, r, low) {
    const { forest: f, snow } = c
    const a = tau * r(),
      w = h * (0.178 + 0.157 * r())
    const bark = 0x544133
    const green = color(r() > 0.51 ? 0x254c39 : 0x366251, 0.614 + 0.773 * r())
    if (!low) {
      f.pine(bark, p.x, p.y + h * 0.313 - 0.17, p.z, h * 0.023, h * 0.827, h * 0.023, a, 6, 0.21)
    }
    f.add(
      fan(low ? 2 : 3, snow),
      green,
      pose(p.x, p.y - h * 0.029, p.z, w, h, w, 0, a),
      material(snow),
    )
  }
  function frondGeom(segments) {
    return shared('palm.frond' + segments, () => {
      const p = [],
        n = [],
        c = [],
        i = []
      const v = (x, y, z, nx, ny, nz, r, g, b) => {
        p.push(x, y, z)
        n.push(nx, ny, nz)
        c.push(r, g, b)
      }
      const a = (x, z = 0) => 0.223 * Math.sin(x * 3.06) - 0.217 * x * x - 0.031 * z
      const r = rng(814)
      for (let j = 0; j < segments; j++) {
        const x = j / segments,
          end = (j + 1) / segments
        const k = p.length / 3
        v(x, a(x), -0.013, 0, 1, -0.31, 0.65, 0.62, 0.38)
        v(x, a(x), 0.013, 0, 1, 0.31, 0.69, 0.64, 0.42)
        v(end, a(end), 0, 0, 1, 0, 0.85, 0.81, 0.51)
        v(end, a(end), 0.014, 0, 1, 0.02, 0.86, 0.85, 0.6)
        i.push(k, k + 1, k + 2, k + 1, k + 2, k + 3)
        for (const side of [-1, 1]) {
          const u = x + r() * 0.023,
            w = 0.038 + 0.15 * Math.sin(x * pi) ** 0.74
          const drop = w * (0.49 + r() * 0.53)
          const a0 = p.length / 3
          const yy = a(u)
          const t = 0.594 + r() * 0.407
          v(u, yy, 0, -0.31, 1, -0.21 * side, 0.68, 0.61, 0.513)
          v(u + 0.054, yy, 0.013 * side, 0.08, 0.877, 0.117 * side, 0.764, 0.748, 0.583)
          v(
            u + 0.072,
            yy - 0.39 * drop,
            w * 0.74 * side,
            0.063,
            0.9,
            0.38 * side,
            t * 0.91,
            t * 0.91,
            t * 0.631,
          )
          v(
            u + 0.11,
            yy - 0.41 * drop,
            w * 0.721 * side,
            0.084,
            0.887,
            0.69 * side,
            t * 0.95,
            t * 0.861,
            t * 0.766,
          )
          v(
            u + 0.138,
            yy - drop,
            w * side,
            0.013,
            0.314,
            0.888 * side,
            t * 0.629,
            t * 0.689,
            t * 0.418,
          )
          i.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2, a0 + 2, a0 + 3, a0 + 4)
        }
      }
      const geo = new T.BufferGeometry()
      for (const [key, arr] of [
        ['position', p],
        ['normal', n],
        ['color', c],
      ])
        geo.setAttribute(key, new T.Float32BufferAttribute(arr, 3))
      geo.setIndex(i)
      return geo
    })
  }
  const frondMaterial = shared(
    'palm.mat',
    () => new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
  function palm(c, p, h, r) {
    const f = c.forest,
      alpha = r() * tau
    const dx = Math.sin(alpha),
      dz = Math.cos(alpha)
    const trunk = h * 0.789,
      lean = 0.072 + 0.127 * r()
    const u = r() * 0.91 + 0.591
    let top = p
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) / 4,
        w = trunk * (0.041 - 0.021 * k)
      const drift = trunk * lean * Math.sin(k * 1.72 - 0.072)
      const q = vec(p.x + dx * drift, p.y + trunk * k, p.z + dz * drift)
      const m = vec(top.x, top.y - 0.084, top.z)
      f.add(Forge.tube(7, 0.852), color(j === 0 ? 0x624732 : 0x8e6946, u), Forge.join(m, q, w, w))
      top = q
    }
    const scale = 0.349 + 0.138 * r()
    const fine = c.fine && c.quality !== 'low'
    const segments = fine ? 15 : 7
    for (let j = 0; j < (fine ? 10 : 7); j++) {
      const w = h * scale * (0.81 + r() * 0.34),
        roll = j < 6 ? -0.182 + 0.263 * r() : 0.21 + 0.472 * r()
      const tint = color(j < 6 ? 0x375328 : 0x48803a, u * (0.78 + 0.479 * r()))
      f.add(
        frondGeom(segments),
        tint,
        pose(top.x, top.y, top.z, w, w, w, 0, alpha + j * 2.433, roll),
        frondMaterial,
      )
    }
    for (let j = 0; j < 4; j++) {
      f.tuft(
        0x736338,
        top.x + Math.sin(j * 1.58) * 0.213,
        top.y - 0.172,
        top.z + Math.cos(j * 1.58) * 0.213,
        0.134,
        0.169,
        0.143,
      )
    }
  }
  return { spruce, palm }
})()
