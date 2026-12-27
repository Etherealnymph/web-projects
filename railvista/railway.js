/* Curved rails, permanent way, viaducts, catenary, tunnel lining and platforms.
   Every dimension is built relative to the same alignment as both trains. */
window.RailWay = (() => {
  const {
    T,
    vec,
    add,
    group,
    loc,
    pi,
    Build,
    Scatter,
    body,
    solid,
    lit,
    bulbs,
    color,
    place,
    object,
    surface,
    textBoard,
    shared,
  } = Forge
  const { LANE, GAUGE, STEP, TILE, rng, mod, clamp, tau } = Rail
  const grey = 0x797f7b,
    pale = 0xd8d5bf,
    dark = 0x393e3d,
    metal = 0x667577,
    wood = 0x614633
  const directions = [-1, 1],
    trackLanes = [LANE, -LANE]
  function roadbed(ctx) {
    const {
      d,
      line,
      parent,
      point: P,
      side: S,
      random,
      detail,
      fine,
      kind,
      blocks: b,
      lights: l,
      snow,
    } = ctx
    const steam = ctx.trip.train.type === 'steam'
    const ballast = snow ? 0xb7bfc1 : 0x777571
    const slices = detail ? 40 : 20
    const gravel = RailSurface.ballast
    const slope = [-5.78, -4.52, 4.52, 5.78]
    const height = [-1.32, -0.37, -0.37, -1.32]
    const slab = surface(
      parent,
      3,
      slices,
      (_, t, i) => {
        const p = P(d + t * TILE, slope[i], height[i])
        p.color = snow ? 0xf6f6f4 : balL(i)
        return p
      },
      gravel,
      false,
    )
    slab.receiveShadow = true
    function balL(i) {
      return i === 1 || i === 2 ? 0xe6e2dd : 0xc7c2be
    }
    // Continuous strips avoid gaps at curved joints. Rail head and web are
    // placed separately so the polished running surface remains visible at dawn.
    const bed = new Scatter()
    for (let i = 0; i < slices; i++) {
      const a = d + (TILE * i) / slices,
        c = d + (TILE * (i + 1)) / slices
      for (const lane of trackLanes) {
        for (const dir of directions) {
          const x = lane + dir * GAUGE * 0.5
          bed.pole(0x65534a, P(a, x, -0.124), P(c, x, -0.124), 0.112, 0.155)
          bed.pole(0xc1c8c7, P(a, x, -0.029), P(c, x, -0.029), 0.131, 0.058)
        }
      }
      if (kind === 'bridge') {
        bed.pole(0x615851, P(a, 0, -1.002), P(c, 0, -1.002), 10.6, 1.01)
        for (const q of directions) {
          bed.pole(0x9a9687, P(a, 5.32 * q, -0.741), P(c, 5.32 * q, -0.741), 0.886, 0.538)
          bed.pole(pale, P(a, 5.79 * q, 0.61), P(c, 5.79 * q, 0.61), 0.079, 0.094)
          bed.pole(metal, P(a, 5.79 * q, -0.12), P(c, 5.79 * q, -0.12), 0.061, 0.08)
        }
      }
    }
    bed.bake(parent, true, body)
    if (detail) {
      for (let i = 0; i < 224; i++) {
        const at = d + ((i + 0.5) * TILE) / 224
        const p = line.point(at)
        for (const lane of trackLanes) {
          const x = p.x + lane * p.cs,
            z = p.z + lane * p.sn
          b.block(
            color(steam ? wood : 0x93918a, 0.75 + random() * 0.37),
            x,
            p.y - 0.28,
            z,
            2.66,
            0.163,
            0.27,
            -p.yaw,
            p.grade,
          )
          if (fine && i % 2 === 0) {
            for (const q of directions)
              b.block(
                ironShade,
                x + p.cs * q * 0.812,
                p.y - 0.185,
                z + p.sn * q * 0.812,
                0.34,
                0.052,
                0.19,
                -p.yaw,
                p.grade,
              )
          }
        }
      }
    }
    if (kind === 'tunnel') return
    for (const i of directions) {
      for (let j = 0; j < 40; j++)
        if (kind === 'bridge') {
          const p = P(d + j * 4, 5.79 * i, 0.084)
          b.block(dark, p.x, p.y, p.z, 0.098, 1.25, 0.098)
        }
    }
    if (ctx.powered) {
      const power = new Scatter()
      for (let i = 0; i < 4; i++) {
        const a = d + i * 40,
          n = a + 40
        const q = line.point(a)
        for (const dir of directions) {
          const x = (kind === 'station' ? 6.23 : 5.44) * dir
          const p = P(a, x, 3.599)
          power.block(0x727e78, p.x, p.y, p.z, 0.199, 8.667, 0.201, -q.yaw)
          // Add foot fixings and insulated supports on nearby masts.
          if (ctx.fine) {
            for (const k of [-1, 1]) {
              const st = P(a + k * 0.109, x, 3.599)
              power.block(0x98a398, st.x, st.y, st.z, 0.234, 8.667, 0.035, -q.yaw)
            }
            for (let j = 0; j < 6; j++) {
              const pin = P(a, x - dir * (0.286 + j * 0.052), 6.322 - 0.02 * j)
              power.block(0x795741, pin.x, pin.y, pin.z, 0.031, 0.175, 0.189, -q.yaw)
            }
          }
          const foot = P(a, x, -0.258)
          power.block(0x7a7b6f, foot.x, foot.y, foot.z, 0.621, 1.643, 0.667, -q.yaw)
          const lane = dir * Math.abs(LANE)
          power.pole(dark, P(a, x, 7.63), P(a, lane - dir * 0.43, 7), 0.094)
          power.pole(metal, P(a, x, 5.72), P(a, lane, 7), 0.093)
          power.pole(dark, P(a, lane - dir * 0.46, 5.81), P(a, x, 6.43), 0.068)
          for (let j = 0; j < 4; j++) {
            const p = a + j * 10
            const drop = (t) => 6.92 - 0.55 * Math.sin(t * pi * 0.25)
            power.pole(0x493929, P(p, lane, 5.78), P(p + 10, lane, 5.78), 0.033)
            power.pole(dark, P(p, lane, drop(j)), P(p + 10, lane, drop(j + 1)), 0.024)
            power.pole(dark, P(p, lane, 5.78), P(p, lane, drop(j)), 0.018)
          }
        }
      }
      // Close roadside equipment passes the exterior camera every 40 m.
      // Keep the view clear instead of clipping the eye through a column.
      power.bake(
        parent,
        false,
        shared('mast', () => {
          const m = new T.MeshLambertMaterial({ side: T.DoubleSide })
          m.onBeforeCompile = (s) => {
            s.uniforms.exterior = nearEye
            s.fragmentShader =
              'uniform float exterior;\n' +
              s.fragmentShader.replace(
                '#include <color_fragment>',
                `
          #include <color_fragment>
          float range=length(vViewPosition);
          // Soften only foreground masts crossing the subject. Horizontal
          // contact wires remain continuous in the track-facing views.
          if(exterior>.5){
            float inner=1.-smoothstep(exterior*.68,exterior,range);
            vec2 ray=vViewPosition.xy/max(vViewPosition.z,.1);
            float frame=1.-smoothstep(.18,.47,abs(ray.x));
            float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
            if(noise<max((1.-smoothstep(1.,5.5,range)),inner*frame))discard;
          }
        `,
              )
          }
          return m
        }),
      )
    } else if (kind === 'field') {
      const wires = b
      for (let i = 0; i < 4; i++) {
        const a = d + i * 40
        const p = line.point(a, 7.45, 2.5)
        b.block(wood, p.x, p.y, p.z, 0.197, 10.4, 0.224, -p.yaw)
        for (const y of [6.75, 7.39]) {
          const k = P(a, 7.45, y)
          b.block(0x443d34, k.x, k.y, k.z, 2.07, 0.152, 0.139, -p.yaw)
          for (let z of [-0.78, 0.78]) {
            const end = P(a, 7.45 + z, y + 0.17)
            b.block(pale, end.x, end.y, end.z, 0.144, 0.23, 0.14)
            for (let j = 0; j < 3; j++) {
              const point = (j) =>
                P(a + (40 * j) / 3, 7.45 + z, y + 0.244 - 0.652 * Math.sin((pi * j) / 3))
              wires.pole(dark, point(j), point(j + 1), 0.026)
            }
          }
        }
      }
    }
  }
  const nearEye = { value: 0 }
  const ironShade = 0x413e39
  function viaduct(c) {
    const { d, route, parent, point: P, blocks: b, lights: l, line } = c
    const style = line.crossing(d),
      arch = style === 'arch',
      truss = style === 'steel',
      lower = style === 'deck'
    const piers = new Scatter()
    const bridge = new Build(),
      deck = arch ? 0x94866d : 0xa6aca9
    for (let i = 0; i < 5; i++) {
      const u = d + i * 32,
        p = line.point(u),
        z = p.z,
        x = p.x
      piers.block(deck, x, p.y - 14, z, arch ? 11 : 8.4, 23, arch ? 4.84 : 3.52, -p.yaw)
      piers.block(color(deck, 0.72), x, p.y - 14.82, z, arch ? 11.8 : 10.54, 2.72, 6.59, -p.yaw)
      piers.block(color(deck, 1.28), x, p.y - 3.04, z, 11.38, 1.83, 6.21, -p.yaw)
      for (let side of directions) {
        const x = side * 5.35
        const sections = arch ? 14 : 4
        for (let k = 0; k < sections; k++) {
          const a = u + (32 * k) / sections,
            q = u + (32 * (k + 1)) / sections
          if (arch) {
            const bend = (t) =>
              -10.7 + 8.12 * Math.sqrt(Math.max(0, 1 - ((t / sections) * 2 - 1) ** 2))
            const sign = (u, v) => P(u, x, v)
            bridge.face(
              k % 2 ? 0x918774 : 0x9e937e,
              sign(a, -1.12),
              sign(q, -1.12),
              sign(q, bend(k + 1)),
              sign(a, bend(k)),
            )
            piers.pole(0xc3b59a, sign(a, bend(k)), sign(q, bend(k + 1)), 0.54, 1.19)
            if (side < 0)
              bridge.face(
                0x594d40,
                sign(a, bend(k)),
                P(a, -x, bend(k)),
                P(q, -x, bend(k + 1)),
                sign(q, bend(k + 1)),
              )
          } else {
            b.pole(truss ? 0x773c31 : deck, P(a, x, -2.42), P(q, x, -2.42), 0.52, 2.7)
            b.pole(dark, P(a, x, -3.82), P(q, x, -3.82), 0.68, 0.31)
          }
          if (lower) {
            const coat = route.biome === 'sea' || route.biome === 'delta' ? 0x3c7786 : 0x58736d
            // A below-deck lattice keeps the sightline across the water open.
            for (let j = 0; j < 2; j++) {
              const aa = a + j * 4,
                bb = aa + 4
              const height = (t) => -5.31 - 1.48 * Math.sin((Math.PI * (t - u)) / 32)
              const foot = (t) => P(t, x, height(t))
              const upper = (t) => P(t, x, -2.95)
              b.pole(coat, foot(aa), foot(bb), 0.395, 0.51)
              b.pole(coat, upper(aa), foot(aa), 0.221, 0.28)
              b.pole(0xabc5bd, j ? upper(aa) : foot(aa), j ? foot(bb) : upper(bb), 0.256, 0.21)
              if (side < 0 && j === 0)
                b.pole(0x4b6463, foot(aa), P(aa, -x, height(aa)), 0.38, 0.388)
            }
          }
          if (truss) {
            // Place the top chord at parapet level. The red web is
            // visible from the bank without crossing the carriage windows.
            const top = 1.17,
              bottom = -4.32
            const y = k % 2 ? top : bottom,
              ny = k % 2 ? bottom : top
            b.pole(0xb5482f, P(a, x, y), P(q, x, ny), 0.314, 0.331)
            b.pole(0x913c29, P(a, x, top), P(q, x, top), 0.313, 0.242)
            b.pole(0xce6740, P(a, x, top + 0.138), P(q, x, top + 0.138), 0.34, 0.054)
            b.pole(0x813221, P(a, x, bottom), P(q, x, bottom), 0.526, 0.452)
            b.pole(0x793728, P(a, x, bottom), P(a, x, top), 0.19, 0.26)
          }
          if (k % 2 === 0 && arch) {
            const pillar = line.point(a, x, -1.898)
            piers.block(
              color(deck, 0.82),
              pillar.x,
              pillar.y,
              pillar.z,
              0.43,
              1.31,
              0.17,
              -pillar.yaw,
            )
          }
        }
      }
    }
    const pierMat = arch ? RailSurface.masonry : RailSurface.rock
    bridge.bake(parent, pierMat)
    for (const m of piers.bake(parent, true)) {
      // Instanced batches store colours in instanceColor and have no colour attribute.
      m.material = shared('pier.' + style, () => {
        const material = pierMat.clone()
        material.vertexColors = false
        material.onBeforeCompile = pierMat.onBeforeCompile
        material.customProgramCacheKey = pierMat.customProgramCacheKey
        return material
      })
    }
  }

  function tunnel(c) {
    const { d, parent, route, line, point: P, blocks: b, lights: l } = c
    const entrance = line.kind(d - 1) !== 'tunnel',
      exit = line.kind(d + TILE) !== 'tunnel'
    const tunnel = new Build()
    const roof = (s, t, r) => P(s, Math.cos(pi * t) * r, 1.54 + r * Math.sin(pi * t))
    for (let i = 0; i < 20; i++) {
      const at = d + i * 8
      for (let j = 0; j < 16; j++) {
        const a = j / 16,
          h = (j + 1) / 16
        const tint = i % 4 ? 0x353a3a : 0x575950
        tunnel.face(
          tint,
          roof(at, a, 6.69),
          roof(at, h, 6.69),
          roof(at + 8, h, 6.69),
          roof(at + 8, a, 6.69),
        )
        if ((entrance && i === 0) || (exit && i === 19)) {
          const end = i ? d + TILE : d
          tunnel.face(
            j % 2 ? 0xbab49d : 0xb8b7ae,
            roof(end, a, 6.69),
            roof(end, h, 6.69),
            roof(end, h, 9.87),
            roof(end, a, 9.87),
          )
          b.pole(pale, roof(end, a, 6.82), roof(end, h, 6.82), 0.32)
        }
      }
      for (const q of directions) {
        b.pole(0x535350, P(at, q * 5.711, -0.472), P(at + 8, q * 5.711, -0.472), 1.92, 0.64)
        b.pole(0x414841, P(at, q * 6.82, 0.07), P(at + 8, q * 6.82, 0.07), 0.425, 3.48)
        b.pole(0x96764a, P(at, q * 6.59, 1.01), P(at + 8, q * 6.59, 1.01), 0.113, 0.126)
        const p = line.point(at + 4, q * 6.04, 3.994)
        l.block(0xffdfab, p.x, p.y, p.z, 0.23, 0.173, 2.358, -p.yaw)
        const bottom = P(at + 4, q * 6.495, 0.445)
        l.block(0x76eadf, bottom.x, bottom.y, bottom.z, 0.144, 0.12, 1.453, -p.yaw)
        if ((entrance && i === 0) || (exit && i === 19)) {
          const k = line.point(i ? d + TILE : d, 8.461 * q, 0.05)
          b.block(0xb2ad9b, k.x, k.y, k.z, 3.53, 3.45, 2.1, -k.yaw)
        }
      }
    }
    tunnel.bake(parent, RailSurface.masonry)
    // One continuous topographic surface over the liner, from portal to
    // portal. Shared world coordinates keep every seam closed, even across
    // three tiles. Roots on the crown follow the very same height function.
    const { mix, smooth } = Rail,
      rand = rng(7019 + d)
    const span = line.section(d),
      base = d - mod(d, STEP)
    const depth = (s) => Math.min(s - base - span.mouth, base + span.exit - s)
    const cap = (s, x) => {
      const rise = depth(s),
        side = Math.abs(x)
      const r =
        0.86 * Math.sin(0.13 * s + 0.15 * x) +
        0.62 * Math.cos(0.76 * x - 0.055 * s) +
        0.7 * Math.sin(s * 0.27 - 0.043 * x)
      const apron = 11.91 - 13.4 * smooth((side - 11.54) / 3.82)
      const high =
        15.8 + 6.52 * Math.sin(0.026 * s) + 2.93 * Math.cos(0.055 * s + 0.16 * x) + 3.18 * r
      const peak =
        apron +
        smooth(rise / 35) * (7 + 4.52 * Math.sin(0.043 * s + 0.04 * x) + high * 0.61) +
        smooth(rise / 9) * (1.86 + r)
      const root = Countryside.floor(line, s, x)
      return mix(
        line.elev(s) + Math.max(peak, 11.08 - 14.5 * smooth((side - 10.4) / 5)),
        root - 4.1,
        smooth((side - 11.75) / 16),
      )
    }
    const capMesh = surface(
      parent,
      30,
      66,
      (u, v) => {
        const x = (u - 0.5) * 56,
          s = d + v * TILE
        const p = P(s, x, 0)
        p.y = cap(s, x)
        const moss = smooth((p.y - line.elev(s) - 13) / 11 + Math.sin(0.31 * x + 0.18 * s) * 0.41)
        p.color = color(route.stone, 0.81 + 0.19 * Math.cos(s * 0.821 + x * 0.646)).lerp(
          new T.Color(c.snow ? 0xf0f7f8 : route.ground),
          moss,
        )
        return p
      },
      RailSurface.rock,
      c.detail && c.quality !== 'low',
    )
    capMesh.receiveShadow = true
    if (route.biome !== 'desert') {
      for (let i = 0; i < (c.quality === 'low' ? 22 : 53); i++) {
        const s = d + rand() * TILE,
          x = rand() * 34 - 17
        if (depth(s) < 3.8 || (depth(s) < 11 && Math.abs(x) < 5)) continue
        Countryside.tree(
          c,
          s,
          x,
          3.93 + rand() * 7.09,
          rand,
          !c.detail || depth(s) > 24,
          cap(s, x) - 1.19,
        )
      }
    }
    const idx = Math.floor(d / STEP),
      name = line.route.name + ' · ' + String(mod(idx, 5) + 1) + ' 号'
    for (const q of directions) {
      if (q < 0 ? !entrance : !exit) continue
      const rim = q < 0 ? d : d + TILE
      const arch = new Build()
      for (const side of directions) {
        for (let j = 0; j < 16; j++) {
          const v = j / 16,
            w = (j + 1) / 16
          const facing = (t) =>
            P(
              rim + q * 0.13,
              side * Math.sin(t * pi * 0.5) * 6.72,
              1.52 + 6.72 * Math.cos(t * pi * 0.5),
            )
          const top = (t) => P(rim + q * 0.13, side * Math.sin(t * pi * 0.5) * 6.72, 11.86)
          arch.face(0x887e71, facing(v), facing(w), top(w), top(v))
          const flute = (a, r) =>
            P(rim + q * 0.31, side * Math.sin(a * pi * 0.5) * r, 1.52 + Math.cos(a * pi * 0.5) * r)
          const light = j % 2 === 0 ? 0xa89d89 : 0x9f917b
          arch.face(light, flute(v, 6.72), flute(w, 6.72), flute(w, 7.32), flute(v, 7.32))
        }
        const flank = (x, z, y) => P(rim + q * z, x * side, y)
        const pier = flank(9.74, -0.1, 5.4)
        arch.box(0x8b8678, pier.x, pier.y, pier.z, 6.05, 12.91, 1.34, 0, -pier.yaw)
        arch.face(
          0x706858,
          flank(7.2, 0, -1.1),
          flank(7.2, 0, 6.25),
          flank(11.82, 18, 1.95),
          flank(11.82, 18, -2),
        )
        arch.beam(0x8f8a7a, flank(7.2, 0, 6.25), flank(11.82, 18, 1.95), 0.82, 0.36)
        for (let i = 0; i < 54; i++) {
          const u = flank(2.85 + c.random() * 9.74, 0.52, 11.84 + c.random() * 2.49)
          Biome.leaf(
            c.forest,
            color(route.leaf, 0.64 + c.random()),
            u.x,
            u.y,
            u.z,
            1.75,
            1.48,
            1.78,
            c.random() * tau,
            2,
          )
        }
      }
      for (const [e, w, h] of [
        [11.94, 26.38, 0.45],
        [11.51, 26.06, 0.49],
        [11.17, 25.68, 0.23],
      ]) {
        const u = P(rim, 0, e)
        arch.box(0xa69d8d, u.x, u.y, u.z, w, h, 2.1, 0, -u.yaw)
      }
      arch.bake(parent, RailSurface.masonry)
      const pos = P(rim + q * 0.87, 0, 9.54)
      const sign = textBoard(parent, name, 6.42, 1.15, {
        bg: '#262c2b',
        ink: '#ffdf9a',
        stroke: '#d6b36f',
      })
      sign.position.copy(pos)
      sign.rotation.y = -pos.yaw + (q < 0 ? 0 : pi)
    }
  }
  function platform(c) {
    const { line, d, blocks: b, parent, lights: l, point: P, trip, route, detail, random } = c
    const next = Math.round((d + 80) / line.interval)
    const marker = next * line.interval
    const station = line.station(next)
    const steel = 0x647779,
      concrete = 0xc4bcaa
    const platform = b
    const cargo = trip.train.car === 'goods'
    if (d === marker - 320) StationArt.footbridge(c, marker, station)
    StationArt.paving(c, marker)
    for (const q of directions) {
      for (let j = 0; j < 20; j++) {
        const at = d + j * 8
        if (at < marker - 472 || at >= marker + 40) continue
        const stride = (side, y) => P(at, side * q, y)
        const beam = (color, offset, y, w, h) =>
          platform.pole(color, stride(offset, y), P(at + 8, offset * q, y), w, h)
        beam(concrete, 9.41, -0.92, 9.24, 3.813)
        beam(0x6e746c, 4.921, 0.909, 0.286, 0.217)
        if (at < marker - 376 || at >= marker + 10) continue
        const pole = stride(9.7, 3.599)
        b.block(steel, pole.x, pole.y, pole.z, 0.263, 5.45, 0.299, -pole.yaw)
        b.block(0x555a57, pole.x, pole.y - 1.65, pole.z, 0.375, 1.483, 0.412, -pole.yaw)
        const a = stride(9.8, 4.642)
        for (let g of directions)
          platform.pole(steel, a, stride(9.8 + g * 3.18, 6.266), 0.147, 0.174)
        beam(0x546665, 9.53, 6.259, 8.89, 0.291)
        beam(0xbdbaba, 5.085, 6.267, 0.225, 0.44)
        beam(steel, 12.76, 6.082, 0.208, 0.269)
        const light = stride(7.392, 6.029)
        l.block(0xf4d7ab, light.x, light.y, light.z, 0.333, 0.126, 4.355, -light.yaw)
        if (j % 6 === 1) {
          const at2 = line.point(at + 2, 8.844 * q, 4.463)
          const board = textBoard(parent, station, 4.796, 1.33, {
            bg: '#14495a',
            ink: '#fff8ea',
            stroke: '#a7d0cb',
            size: 0.424,
            footer: StationArt.neighbours(trip, next, q),
          })
          board.position.copy(at2)
          board.rotation.y = -at2.yaw - q * pi * 0.5
          for (const m of [-1, 1]) {
            // The hangers stop at the top frame, clear of both faces of the sign.
            const post = P(at + 2 + m * 1.56, 8.844 * q, 5.636)
            b.block(steel, post.x, post.y, post.z, 0.062, 1.069, 0.073, -post.yaw)
          }
        }
        if (j % 3 === 1) {
          const bench = P(at + 3.85, 8.29 * q, 1.495)
          b.block(0x79452c, bench.x, bench.y, bench.z, 0.674, 0.119, 3.488, -bench.yaw)
          b.block(
            wood,
            bench.x + q * 0.313 * bench.cs,
            bench.y + 0.342,
            bench.z + q * 0.313 * bench.sn,
            0.113,
            0.63,
            3.483,
            -bench.yaw,
          )
          for (const dx of [-1, 1]) {
            const foot = P(at + 3.85 + dx, 8.291 * q, 1.253)
            b.block(dark, foot.x, foot.y, foot.z, 0.62, 0.49, 0.127, -foot.yaw)
          }
        }
        if (!detail) continue
        const roll = rng((at + q * 7053) * 991 + route.seed)
        if (!cargo || roll() < 0.18) {
          for (const spot of [0, 1]) {
            if (roll() < (cargo ? 0.71 : 0.47)) continue
            const m = line.point(
              at + spot * 3.58 + roll() * 2.85,
              (j % 3 === 1 ? 10.43 + roll() * 0.56 : 7.864 + roll() * 0.68) * q,
              1.027,
            )
            StationArt.traveller(c, m, q, roll, false, cargo)
          }
          if (!cargo && j % 3 === 1 && roll() < 0.46)
            StationArt.traveller(c, line.point(at + 3.57, 8.207 * q, 1.026), q, roll, true)
        }
      }
    }

    // At the stopping position a steam driver's eye is behind the
    // locomotive centre, whereas on an EMU it is near the nose. Calibrate
    // the sighting pole to the eye, leaving room for a late but valid stop.
    // The centre of the scoring window is still the stripe by the coupler.
    const stopAt = marker + trip.driverOffset + 22.95
    if (d === marker) {
      StationArt.dispatch(c, marker)
      const p = P(marker + trip.train.length * 0.5, -5.991, 1.044)
      b.block(0xf9eade, p.x, p.y, p.z, 2.029, 0.019, 0.22, -p.yaw)
    }
    for (const metres of [300, 200, 100, 50, 0]) {
      const s = stopAt - metres
      if (s < d || s >= d + TILE) continue
      // A two-sided sign needs its post to end just above the lower
      // rim. Otherwise the post crosses the lettering in the tail view.
      const pole = metres ? -5.098 : -6.064
      const top = 3.432 - (metres ? 0.25 : 0.599) + 0.012
      const p = P(s, pole, (top + 1.02) / 2)
      b.block(0x515e63, p.x, p.y, p.z, 0.084, top - 1.02, 0.087, -p.yaw)
      const plate = textBoard(
        parent,
        metres ? metres + ' m' : '停',
        metres ? 1.04 : 1.198,
        metres ? 0.507 : 1.198,
        {
          bg: metres ? '#203441' : '#145980',
          ink: metres ? '#ffe8ae' : '#f7f9ff',
          stroke: '#fcfdfa',
          size: metres ? 0.68 : 0.714,
        },
      )
      plate.position.copy(P(s, pole, 3.432))
      plate.rotation.y = -p.yaw + (metres ? 0.27 : 0.126)
      if (!metres) {
        plate.name = 'stopBoard'
        plate.userData.marker = marker
        c.stopBoard = plate
        plate.userData.height = plate.position.y
        const s = P(stopAt, pole, 2.102)
        for (let i = 0; i < 5; i++) {
          b.block(
            i % 2 ? 0xe9b64f : 0x233236,
            s.x,
            s.y + i * 0.151,
            s.z,
            0.147,
            0.15,
            0.151,
            -p.yaw,
          )
        }
      }
    }
    if (d === marker) departureSignal(c, marker, station)
    if (d === marker - 160) {
      const stationHouse = group(parent)
      place(stationHouse, P(marker - 81, 20.68, 0))
      const hall = new Build()
      hall.box(0xf0e1c2, 0, 3.47, 0, 13.4, 9.16, 69.4)
      hall.box(0xd5bf94, 0, 8.23, 0, 15.75, 1.261, 71.83)
      hall.box(0x305766, -6.82, 4, 0, 0.225, 6.4, 65.64)
      for (let k = -8; k <= 8; k++) hall.box(pale, -7.01, 4.11, k * 4.119, 0.62, 8.427, 0.483)
      for (const q of directions) {
        hall.box(0x41545d, q * 4.748, 9.574, 0, 10.204, 0.546, 74.13, 0, 0, -q * 0.217)
        hall.box(0x374042, q * 5.442, 7.952, 0, 9.558, 0.18, 73.46)
      }
      hall.box(0xd3bf8d, 0, 9.244, 0, 14.276, 4.16, 17.692)
      hall.box(0x41545d, 0, 11.501, 0, 19.161, 0.585, 20.51)
      hall.bake(stationHouse, body)
      const sign = textBoard(stationHouse, station, 13.6, 2.968, {
        bg: '#fff3d6',
        ink: '#ad3120',
        size: 0.79,
      })
      sign.position.set(-7.23, 9.519, 0)
      sign.rotation.y = -pi * 0.5
    }
  }
  // In-game departure indication. The signal and the controller read the
  // same door interlock, including after the player reopens the train.
  function departureSignal(c, marker, station) {
    const { blocks: b, point: P, trip: t, parent } = c
    const at = marker + 59.5,
      side = -5.26
    const p = P(at, side, 1.81)
    b.block(0x656e6d, p.x, p.y, p.z, 0.195, 5.37, 0.196, -p.yaw)
    b.block(0x343c3e, p.x, p.y + 2.34, p.z, 0.925, 2.899, 0.31, -p.yaw)
    b.block(0x73716b, p.x, p.y - 1.89, p.z, 0.485, 1.847, 0.533, -p.yaw)
    const keys = [0xff3521, 0xffbd29, 0x48ffb1]
    for (const i of [0, 1, 2]) {
      const h = 3.334 + 0.799 * i,
        r = P(at - 0.15, side, h),
        shade = P(at - 0.343, side, h + 0.343)
      b.tuft(0x221f1b, r.x, r.y, r.z, 0.34, 0.34, 0.14, 0, 1)
      b.block(0x2d393f, shade.x, shade.y, shade.z, 0.767, 0.077, 0.543, -p.yaw)
    }
    // Suspend the exit nameplate off the mast so it reads equally well
    // on approach and looking back from the outside camera.
    b.pole(0x6d7b7d, P(at, side, 2.693), P(at, side - 2.65, 2.693), 0.084, 0.08)
    for (const j of [0.61, 2.38])
      b.pole(0x67747b, P(at, side - j, 2.72), P(at, side - j, 2.608), 0.06, 0.05)
    const target = textBoard(parent, station, 2.36, 0.61, {
      bg: '#152f40',
      ink: '#e6eff1',
      size: 0.75,
      stroke: '#94a4a3',
    })
    target.position.copy(P(at, side - 1.5, 2.304))
    target.rotation.y = -p.yaw + 0.095
    const mat = new T.MeshBasicMaterial({ color: keys[0], toneMapped: false })
    const lens = object(
      parent,
      shared('exitLamp', () => new T.SphereGeometry(0.265, 12, 8)),
      mat,
      0,
      0,
      0,
      false,
    )
    lens.name = 'exitAspect'
    let shown = -1
    c.moving.push(() => {
      const red = t.mode !== 1 && marker >= t.next * t.interval
      const light = red
        ? 0
        : marker === (t.next - 1) * t.interval && (t.open || t.doors > 0.005 || t.emergency)
          ? 0
          : 2
      if (shown === light) return
      shown = light
      const r = P(at - 0.285, side, 3.334 + 0.799 * shown)
      lens.position.copy(r)
      lens.userData.aspect = shown
      mat.color.set(keys[shown]).multiplyScalar(2.28)
    })
  }
  // Inter-station countdown markers for long drives. Track position is
  // referenced to the cab, so the number changes as the driver passes it.
  // Reserve the platform proper for the calibrated final approach markers.
  function approach(c) {
    const { line, d, trip: t, parent, point: P, blocks: b, kind } = c
    if (!c.detail || kind === 'station' || kind === 'tunnel') return
    const section = Math.floor(d / line.interval) + 1
    const marker = section * line.interval
    const metres = marker + t.driverOffset - d
    const km = Math.floor(metres / 1000),
      delta = metres - km * 1000
    if (km < 1 || delta >= TILE || (km !== 1 && km !== 2 && km % 5 !== 0)) return
    const s = d + delta
    const bridge = kind === 'bridge'
    const pole = bridge ? -5.315 : -5.965
    const x = pole - 0.675,
      base = bridge ? -0.08 : -2.92
    const z = 3.43
    const root = P(s, pole, base)
    const cap = P(s, pole, z - 0.646)
    b.pole(0x849393, root, cap, 0.086)
    b.pole(0x405466, P(s, x - 1.039, z - 0.639), P(s, pole + 0.272, z - 0.639), 0.064, 0.103)
    b.pole(0x778384, P(s, x - 0.67, z - 0.665), P(s, pole, z - 1.294), 0.065)
    for (const k of [0, 1, 2, 3, 4]) {
      const p = P(s, pole, 0.74 + k * 0.18)
      b.block(k % 2 ? 0xe7cd98 : 0x444e58, p.x, p.y, p.z, 0.128, 0.18, 0.131, -p.yaw)
    }
    const board = textBoard(parent, line.station(section), 3.084, 1.23, {
      bg: km === 1 ? '#204f6c' : '#245143',
      ink: '#fcf9ed',
      stroke: '#ffffff',
      size: 0.447,
      footer: '前 方   ' + km + ' km',
    })
    board.position.copy(P(s, x, z))
    board.rotation.y = -root.yaw + 0.137
    board.name = 'advanceStation'
    board.userData.km = km
    board.userData.target = line.station(section)
  }
  function signals(c) {
    const { line, d, point: P, blocks: b, lights: l, parent } = c
    const at = d + (mod(d, STEP) === 1440 ? 117 : 73),
      k = mod(d, STEP)
    const seg = line.section(d)
    if (![160, Math.min(seg.bank, seg.exit), 1440].includes(k) || line.kind(at) === 'tunnel') return
    const side = k === 1440 ? -6.16 : 5.84
    const p = P(at, side, 1.618)
    b.block(0x535958, p.x, p.y, p.z, 0.252, 5.844, 0.252, -p.yaw)
    b.block(0x333a3c, p.x, p.y + 2.316, p.z, 0.86, 2.365, 0.438, -p.yaw)
    for (let i = 0; i < 3; i++) {
      const light = P(at - 0.251, side, 3.227 + i * 0.689)
      l.tuft(
        i === 0
          ? k === 1440 && c.trip.mode !== 1 && line.kind(at + 150) === 'station'
            ? 0xffb628
            : 0x5af78e
          : 0x392f26,
        light.x,
        light.y,
        light.z,
        0.22,
        0.235,
        0.192,
      )
    }
    const board = textBoard(parent, String(line.limit(at)), 0.938, 0.714, {
      bg: '#f5e7b9',
      ink: '#26272a',
    })
    board.position.set(p.x, p.y + 0.169, p.z + 0.16)
    board.rotation.y = -p.yaw
  }
  function build(ctx) {
    ctx.powered = ['emu', 'electric'].includes(ctx.trip.train.type)
    roadbed(ctx)
    if (ctx.kind === 'bridge') viaduct(ctx)
    if (ctx.kind === 'tunnel') tunnel(ctx)
    if (ctx.kind === 'station') platform(ctx)
    approach(ctx)
    signals(ctx)
  }
  return { build, nearEye }
})()
