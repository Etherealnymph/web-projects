/* One continuous carriage, centred on the player's table. Window, seat and
   aisle camera positions are in this coordinate system, never a second scene. */
window.CoachRoom = function (root, t, display) {
  const { T, pi, vec, group, object, Build, textBoard, body, color } = Forge
  const { rng, clamp, mix } = Rail
  const b = new Build(),
    cushions = new Build(),
    emissive = new Build()
  const train = t.train,
    steam = train.type === 'steam'
  const crew = train.car === 'goods'
  const sleeper = /卧/.test(train.consist)
  const modern = train.car === 'emu' || train.shape === 'green'
  const classic = !modern && (steam || train.type === 'diesel')
  const wood = classic ? 0x825437 : 0xae8863,
    edge = classic ? 0x432d21 : 0x7c8589
  const bronze = classic ? 0xae8657 : 0xbdc8cc,
    steel = 0x8a999a,
    ink = 0x1b2628
  const curtain = classic ? (sleeper ? 0x8b4247 : 0xb1834a) : modern ? 0x748da0 : 0x316e73
  const linen = modern ? 0xcedae0 : 0xe3d3b3
  const seats = modern ? 0x27557e : sleeper ? 0x306a6c : steam ? 0x315c43 : 0x376258
  const wall = modern ? 0xc0cdd2 : 0xbeb398,
    ivory = 0xfff9e8,
    mid = 0.318,
    zWall = -1.126
  const signs = [-1, 1]
  const prev = crew ? 0 : modern ? 4 : 3,
    pitch = crew ? 3.06 : modern ? 2.68 : 2.894
  const half = (prev + 0.5) * pitch,
    length = half * 2,
    pane = pitch * 0.787
  const rand = rng(t.trainId + 419)
  const base = body.clone()
  const cloth = body.clone()
  const glow = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  const soft = Forge.color(0xfed589)
  base.shininess = 19
  cloth.shininess = 7
  function pillow(tint, x, y, z, w, h, d, angle = 0, r = 0.04) {
    const radius = Math.min(w * 0.48, h * 0.48, d * 0.48, r)
    const shape = Forge.shared(['pad', w, h, d, radius].join('/'), () => {
      const box = new T.BoxGeometry(w, h, d, 4, 4, 4)
      const p = box.attributes.position,
        n = box.attributes.normal
      const limits = vec(w * 0.5 - radius, h * 0.5 - radius, d * 0.5 - radius)
      const min = limits.clone().negate()
      const u = vec(),
        v = vec(),
        norm = vec()
      for (let i = 0; i < p.count; i++) {
        u.fromBufferAttribute(p, i)
        // Move the inner rings towards the edges for a wide, flat middle.
        for (const k of ['x', 'y', 'z']) {
          const m = Math.sign(u[k])
          if (m && Math.abs(u[k]) < (limits[k] + radius) * 0.95) {
            u[k] = m * limits[k]
          }
        }
        v.copy(u).clamp(min, limits)
        norm.subVectors(u, v).normalize()
        v.addScaledVector(norm, radius)
        p.setXYZ(i, v.x, v.y, v.z)
        n.setXYZ(i, norm.x, norm.y, norm.z)
      }
      return box
    })
    cushions.insert(shape, tint, Forge.pose(x, y, z, 1, 1, 1, 0, 0, angle))
  }
  const shading = { value: new T.Vector4(pitch, 0, 0, 0) }
  function interiorLight(mat, knit) {
    mat.customProgramCacheKey = () => (knit ? 'linenV2' : 'wallV2')
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.bay = shading
      shader.vertexShader =
        'varying vec3 seatAt;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nseatAt=position;',
        )
      shader.fragmentShader =
        'varying vec3 seatAt;uniform vec4 bay;\n' +
        shader.fragmentShader
          .replace(
            '#include <color_fragment>',
            `
        #include <color_fragment>
        float row=fract(seatAt.x/bay.x+.5);
        float seatEnd=abs(row-.5)*2.;
        float aisle=abs(.318-seatAt.z);
        float floorHeight=seatAt.y+1.13;
        float strip=abs(aisle-.421);
        float shaft=abs(fract(row+.086*seatAt.y-.191*aisle+.03*bay.w)-.47)*2.;
        float sunray=1.-smoothstep(.2,.662,shaft);
        float ambient=.57+.43*smoothstep(.01,1.27,floorHeight);
        float lamp=.46*exp(-strip*7.9)*smoothstep(.33,1.16,seatAt.y);
        float wallShade=1.-.284*smoothstep(1.02,1.413,aisle);
        float light=bay.y*(.21+.63*sunray)*smoothstep(.24,1.409,aisle);
        float lampHead=lamp+bay.z*(1.-smoothstep(.17,1.19,abs(seatAt.x)))*.416;
        float bulk=(.69+.28*smoothstep(.03,1.,abs(shaft)))*wallShade;
        float foot=1.-.46*(1.-smoothstep(.02,.254,floorHeight))*smoothstep(.06,.356,aisle);
        diffuseColor.rgb*=(mix(.97,bulk,.66)*foot*ambient+lampHead*.48);
        diffuseColor.rgb+=diffuseColor.rgb*light*vec3(1.,.878,.686);
        ${
          knit
            ? `
          vec3 rib=seatAt*vec3(39.,51.,72.);
          float weave=1.+.043*sin(rib.y*24.)+.039*sin((rib.x+rib.z)*11.);
          float rows=smoothstep(.92,.99,cos(rib.z*6.14));
          float dotGrid=smoothstep(.1,.83,sin(rib.z*4.4)*cos(rib.y*4.4));
          diffuseColor.rgb*=weave*(1.-rows*.086+dotGrid*.129);
          diffuseColor.rgb*=(.893+.106*smoothstep(.04,.29,abs(seatAt.y+.555)));
          diffuseColor.rgb*=1.-.31*smoothstep(.24,.37,seatAt.y)*smoothstep(.65,.98,seatEnd)*smoothstep(.513,.71,seatAt.y);
        `
            : `
          float planks=sin(seatAt.z*119.+1.33*cos(5.*seatAt.x)+sin(8.*seatAt.x));
          diffuseColor.rgb*=1.+.034*planks;
        `
        }
      `,
          )
          .replace(
            '#include <emissivemap_fragment>',
            `
        #include <emissivemap_fragment>
        totalEmissiveRadiance+=diffuseColor.rgb*(.037+.16*bay.z+.124*lampHead)*vec3(1.,.875,.61);
      `,
          )
    }
  }
  interiorLight(cloth, true)
  interiorLight(base, false)
  const led = modern ? 0xfffee2 : 0xffdfa5
  const lining = classic ? 0x998064 : 0x939fa3
  b.box(ink, 0, -1.237, mid, length, 0.117, 3.125)
  b.box(lining, 0, 1.172, mid, length, 0.164, 3.111)
  b.box(linen, 0, 1.115, mid, length, 0.072, 1.361)
  b.box(0x393b39, 0, -1.17, mid, length, 0.049, 3.06)
  b.box(modern ? 0x2e4b59 : 0x565246, 0, -1.139, mid, length, 0.026, 0.61)
  for (const side of signs) {
    const boundary = mid + side * (mid - zWall)
    const inside = (lift) => boundary - side * lift
    b.box(wall, 0, 0.893, boundary, length, 0.529, 0.129)
    b.box(linen, 0, -0.899, boundary, length, 0.617, 0.119)
    b.box(wood, 0, -0.681, inside(0.083), length, 0.097, 0.184)
    b.box(ink, 0, -1.106, inside(0.09), length, 0.071, 0.074)
    b.box(edge, 0, -0.59, inside(0.062), length, 0.092, 0.169)
    b.box(bronze, 0, 0.642, inside(0.098), length, 0.025, 0.055)
    b.box(edge, 0, -1.111, mid + side * 0.316, length, 0.02, 0.026)
    // Rack and headliner. Baggage sits on individual metal tubes.
    const shelf = modern ? 0.802 : 0.773
    b.box(linen, 0, 1.009, inside(0.461), length, 0.126, 0.91, side * 0.217)
    b.box(bronze, 0, shelf, inside(0.663), length, 0.051, 0.078)
    b.box(ink, 0, shelf + 0.028, inside(0.679), length, 0.024, 0.022)
    for (let j = 0; j < 6; j++)
      b.cyl(steel, 0, shelf, inside(0.157 + j * 0.083), 0.013, length, 'x', 6)
    b.box(ink, 0, 1.054, mid + side * 0.436, length, 0.067, 0.172)
    b.box(steel, 0, 1.036, mid + side * 0.436, length, 0.061, 0.151)
    for (let i = -prev; i <= prev; i++) {
      const x = i * pitch,
        end = x + pitch * 0.5
      b.box(linen, end - (pitch - pane) * 0.25, 0.021, boundary, (pitch - pane) * 0.5, 1.347, 0.16)
      b.box(
        linen,
        x - pitch * 0.5 + (pitch - pane) * 0.25,
        0.021,
        boundary,
        (pitch - pane) * 0.5,
        1.347,
        0.16,
      )
      b.box(wood, end - 0.037, 0.022, inside(0.074), 0.053, 1.342, 0.057)
      for (const q of signs) {
        b.box(ink, x + q * pane * 0.5, 0.023, inside(0.034), 0.071, 1.202, 0.098)
        b.box(edge, x + q * (pane * 0.5 + 0.018), 0.023, inside(0.08), 0.066, 1.257, 0.078)
        b.box(steel, x + q * (pane * 0.5 + 0.012), 0.023, inside(0.13), 0.016, 1.153, 0.017)
      }
      for (const a of [-0.539, 0.601]) {
        b.box(edge, x, a, inside(0.053), pane, 0.072, 0.075)
        b.box(bronze, x, a, inside(0.087), pane, 0.022, 0.037)
        b.box(ink, x, a * 0.94, inside(0.047), pane, 0.018, 0.036)
      }
      b.cyl(steel, x, 0.672, inside(0.157), 0.013, pane + 0.18, 'x')
      b.box(wood, x, 0.722, inside(0.128), pitch - 0.038, 0.083, 0.129)
      b.pipe(
        steel,
        vec(end - 0.057, shelf, inside(0.668)),
        vec(end - 0.057, 1.092, inside(0.609)),
        0.016,
      )
      b.box(steel, end - 0.057, shelf, inside(0.341), 0.043, 0.048, 0.633)
      emissive.box(led, x, 1.002, mid + side * 0.436, pitch - 0.151, 0.041, 0.119)
      if ((i !== 0 || side > 0) && rand() > 0.34) {
        const x0 = x + (rand() - 0.5) * 1.306,
          cz = inside(0.381)
        const hue = [0x6e4533, 0x834139, 0x445760, 0x2c3e47, 0x846839][Math.floor(rand() * 5)]
        b.box(hue, x0, shelf + 0.13, cz, 0.601, 0.215, 0.334)
        for (const p of signs) {
          b.box(0x3e352c, x0 + p * 0.204, shelf + 0.13, cz, 0.027, 0.22, 0.356)
          b.box(bronze, x0 + p * 0.205, shelf + 0.118, cz - side * 0.181, 0.043, 0.035, 0.011)
        }
        b.box(ink, x0, shelf + 0.121, cz - side * 0.189, 0.166, 0.024, 0.026)
      }
      if (sleeper && (i !== 0 || side > 0)) {
        // Folded quilts and upper berths with guard rail and ladder.
        for (const level of [-0.644, 0.155]) {
          b.box(wood, x, level - 0.065, inside(0.61), pitch - 0.151, 0.136, 1.038)
          cushions.box(seats, x, level + 0.036, inside(0.61), pitch - 0.163, 0.123, 1.054)
          cushions.box(0xeff4e8, x + 0.18, level + 0.128, inside(0.55), pitch - 0.65, 0.105, 0.829)
          cushions.egg(ivory, x - 0.947, level + 0.202, inside(0.579), 0.307, 0.151, 0.413, 8)
          cushions.box(0x839a92, x + 0.856, level + 0.207, inside(0.538), 0.372, 0.126, 0.813)
          b.cyl(steel, x + 0.479, level + 0.314, inside(1.148), 0.018, 1.287, 'x', 8)
          for (const q of signs)
            b.cyl(steel, x + 0.479 + q * 0.627, level + 0.154, inside(1.148), 0.017, 0.328, 'y', 8)
        }
        for (const q of signs)
          b.cyl(steel, x - 1.088 + 0.158 * q, -0.249, inside(1.159), 0.018, 1.77, 'y', 8)
        for (let j = 0; j < 5; j++)
          b.cyl(steel, x - 1.088, -0.936 + j * 0.306, inside(1.164), 0.023, 0.341, 'x', 8)
      } else {
        for (const q of signs) {
          const back = x + q * (pitch * 0.5 - 0.176)
          const accent = modern ? 0x294153 : 0x30281f
          const upholstery = color(seats, 0.84 + 0.18 * rand())
          b.box(accent, back - q * 0.286, -0.818, inside(0.62), 0.649, 0.124, 1.004)
          b.box(ink, back - q * 0.245, -0.963, inside(0.639), 0.229, 0.354, 0.637)
          for (let j = 0; j < 2; j++) {
            const cz = inside(0.367 + j * 0.507)
            // Recessed backs, bolstered cushions and linen antimacassars.
            pillow(upholstery, back, -0.137, cz, 0.18, 0.985, 0.493, -0.107 * q, 0.067)
            pillow(
              color(upholstery, 1.078),
              back - 0.102 * q,
              -0.143,
              cz,
              0.068,
              0.73,
              0.403,
              -0.107 * q,
              0.029,
            )
            for (const dir of signs) {
              pillow(
                color(upholstery, 0.748),
                back - 0.108 * q,
                -0.14,
                cz + dir * 0.212,
                0.079,
                0.747,
                0.065,
                -0.107 * q,
                0.032,
              )
              b.cyl(
                color(upholstery, 1.42),
                back - 0.139 * q,
                -0.159,
                cz + dir * 0.142,
                0.003,
                0.579,
                'y',
                6,
              )
            }
            pillow(upholstery, back - 0.339 * q, -0.657, cz, 0.62, 0.15, 0.498, 0, 0.054)
            cushions.cyl(upholstery, back - 0.65 * q, -0.652, cz, 0.078, 0.491, 'z', 10)
            cushions.cyl(upholstery, back + 0.05 * q, 0.331, cz, 0.097, 0.48, 'z', 12)
            pillow(ivory, back - 0.051 * q, 0.239, cz, 0.077, 0.234, 0.374, -0.107 * q, 0.019)
            const seam = modern ? 0x8aabac : 0xc4b999
            b.box(seam, back - 0.114 * q, 0.151, cz, 0.016, 0.017, 0.311)
            if (!crew && Math.abs(i) < 2) {
              const label = textBoard(
                root,
                Math.abs(i) + 7 + (q > 0 ? 1 : 0) + (j ? ' B' : ' A'),
                0.118,
                0.048,
                { bg: '#eeeadf', ink: '#425f67', size: 0.793 },
              )
              label.position.set(back - 0.119 * q, 0.233, cz)
              label.rotation.y = -q * pi * 0.5
            }
            cushions.box(
              0xdadacc,
              back + 0.101 * q,
              0.294,
              cz,
              0.081,
              0.179,
              0.385,
              0,
              0,
              -0.107 * q,
            )
            cushions.cyl(ivory, back + 0.045 * q, 0.348, cz, 0.099, 0.381, 'z', 12)
            if (modern)
              b.box(0x9faab0, back - 0.096 * q, 0.21, cz, 0.019, 0.015, 0.281, 0, 0, -0.106 * q)
          }
          for (let j = 0; j < 3; j++) {
            const cz = inside(0.176 + 0.486 * j)
            b.box(steel, back - q * 0.174, -0.495, cz, 0.049, 0.269, 0.044)
            b.box(accent, back - q * 0.321, -0.384, cz, 0.526, 0.068, 0.074)
            b.cyl(accent, back - q * 0.587, -0.384, cz, 0.034, 0.076, 'z', 8)
          }
          b.pipe(
            steel,
            vec(back - q * 0.057, -0.307, inside(1.147)),
            vec(back + 0.051 * q, 0.352, inside(1.147)),
            0.015,
            8,
          )
        }
        if (i !== 0 || side > 0) {
          b.box(wood, x, -0.518, inside(0.456), 1.062, 0.063, 0.751)
          b.box(linen, x, -0.479, inside(0.453), 1.046, 0.022, 0.744)
          b.box(steel, x, -0.684, inside(0.342), 0.046, 0.376, 0.05, -side * 0.49)
          if (!crew && rand() > 0.58) {
            b.cyl(0x909878, x + 0.214, -0.362, inside(0.514), 0.065, 0.225, 'y')
            b.cyl(ink, x + 0.214, -0.251, inside(0.514), 0.066, 0.036, 'y')
          }
        }
      }
    }
  }

  for (const side of signs) {
    const x = side * (half - 0.06)
    b.box(lining, x, 0, mid, 0.105, 2.475, 3.003)
    b.box(ink, x - side * 0.069, -0.115, mid, 0.049, 2.136, 1.049)
    b.box(wall, x - side * 0.107, -0.104, mid, 0.042, 2.07, 0.981)
    b.box(bronze, x - side * 0.15, 0.015, mid, 0.044, 1.26, 0.783)
    b.box(0x254150, x - side * 0.179, 0.035, mid, 0.018, 1.169, 0.709)
    b.box(bronze, x - side * 0.204, -0.357, mid + 0.409, 0.072, 0.249, 0.034)
    for (let k = -2; k <= 2; k++)
      b.box(steel, x - side * 0.149, -0.84 + 0.04 * k, mid, 0.028, 0.017, 0.747)
    b.box(ink, x - side * 0.223, 0.82, mid, 0.04, 0.206, 1.377)
    const sign = textBoard(
      root,
      crew ? '值乘室' : sleeper ? '卧铺车厢' : train.fullName,
      1.249,
      0.154,
      { bg: '#0f201b', ink: '#f7b65e', size: 0.766 },
    )
    sign.position.set(x - side * 0.252, 0.82, mid)
    sign.rotation.y = -pi * 0.5 * side
  }
  // Brass shades and ceiling vents break up the continuous overhead light.
  for (let i = -prev; i <= prev; i++) {
    const x = pitch * i
    b.box(wall, x, 1.058, mid, 0.488, 0.046, 0.554)
    for (let k = -4; k <= 4; k++) b.box(0x465154, x + k * 0.041, 1.023, mid, 0.011, 0.025, 0.393)
    if (classic) {
      b.cyl(bronze, x + 0.647, 0.998, mid, 0.073, 0.204, 'y', 12)
      b.cyl(lining, x + 0.647, 0.916, mid, 0.197, 0.12, 'y', 16, 0.671)
      emissive.egg(led, x + 0.647, 0.863, mid, 0.165, 0.068, 0.165, 12)
    }
  }
  // Fabric on every window folds back in pairs. Only the player's curtains
  // move. Use a local scale about each rail to keep pleats attached.
  const curtains = []
  for (const side of signs) {
    const wallZ = mid + side * (mid - zWall)
    for (let i = -prev; i <= prev; i++) {
      for (const dir of signs) {
        const mobile = !i && side === -1
        const fabric = mobile ? new Build() : cushions
        const rail = pane * 0.508
        const x = mobile ? 0 : i * pitch + rail * dir,
          origin = mobile ? 0 : wallZ
        const n = mobile ? 24 : 11
        const weight = mobile ? rail : 0.254
        const p = (k, h) =>
          vec(
            x - (dir * weight * k) / n,
            h,
            origin -
              side *
                (0.127 + 0.026 * Math.cos(k * pi) + 0.009 * Math.sin(3 * k) + 0.008 * (0.646 - h)),
          )
        for (let k = 0; k < n; k++) {
          const f = color(curtain, k % 2 ? 0.948 : 0.634)
          fabric.face(f, p(k, 0.657), p(k + 1, 0.657), p(k + 1, -0.576), p(k, -0.576))
        }
        if (mobile) {
          const mesh = fabric.bake(root, cloth, false)
          mesh.position.set(rail * dir, 0, wallZ)
          curtains.push(mesh)
        }
      }
    }
  }
  b.bake(root, base, false)
  cushions.bake(root, cloth, false)
  emissive.bake(root, glow, false)
  const info = display(root, 0.624, 0.104, 800, 144)
  info.panel.position.set(0, 0.735, zWall + 0.216)
  let board = ''
  let opening = 0.172,
    last = -1
  function update(flip, calm) {
    const day = t.hour > 6.1 && t.hour < 18.8 && t.kind !== 'tunnel'
    const warmth = t.reading ? 0.025 : !day ? 0.013 : 0.004
    shading.value.y = day ? 0.908 : 0
    shading.value.z = t.reading ? 1 : !day ? 0.36 : 0
    shading.value.w = calm ? 0 : Math.cos(t.d * 0.032)
    base.emissive.copy(soft).multiplyScalar(warmth)
    cloth.emissive.copy(soft).multiplyScalar(warmth * 0.52)
    glow.color.setScalar(t.reading ? 1.41 : day ? 0.91 : 0.579)
    const dt = t.elapsed - last
    const goal = [0.185, 0.574, 1.016][t.drape]
    opening =
      calm || last === -1 || dt === 0 || dt > 0.52
        ? goal
        : mix(opening, goal, 1 - Math.exp(-dt * 6.4))
    last = t.elapsed
    for (const drape of curtains) drape.scale.x = opening
    const text =
      (crew ? '值乘室' : sleeper ? '卧铺' : modern ? '二等座' : '硬座') +
      '   ·   ' +
      (flip ? '右侧' : '左侧') +
      '    ' +
      Rail.clock(t.hour)
    if (board !== text) {
      const g = info.g
      g.fillStyle = '#15262a'
      g.fillRect(0, 0, 800, 144)
      info.text(text, 400, 77, 69, modern ? '#a9e9e1' : '#ffd6a1', 600)
      info.map.needsUpdate = true
      board = text
    }
  }
  return { update, crew, pitch, prev, half, base, curtains }
}
