/* Parametric rolling stock. Radial sections change continuously from the
   coupler cover through the windscreen and into the passenger compartment.
   Shape controls are artistic fits. They are not manufacturing dimensions. */
window.Streamliner = (() => {
  const { T, pi, vec, object, color, shared, textBoard, group, Build } = Forge
  const { mix, smooth, clamp, tau } = Rail
  // fairing length, tip width, tip elevation, fullness, cab visor start,
  // sweep, windscreen angle, accent-line level and colour pattern.
  const profiles = {
    af: [10.4, 0.348, 1.43, 0.98, 0.504, 0.13, 0.923, 1.91, 'af'],
    smart: [10.7, 0.332, 1.39, 1.02, 0.482, 0.17, 0.917, 1.85, 'smart'],
    blueaf: [9.16, 0.346, 1.37, 0.95, 0.466, 0.19, 0.976, 1.88, 'af'],
    bf: [10.5, 0.358, 1.38, 0.85, 0.513, 0.14, 1.008, 1.92, 'bf'],
    bluebf: [8.95, 0.416, 1.43, 0.91, 0.493, 0.2, 1.01, 1.89, 'bf'],
    phoenix: [10.8, 0.375, 1.38, 0.91, 0.504, 0.17, 0.96, 1.94, 'smart'],
    eagle: [11.6, 0.295, 1.34, 0.96, 0.528, 0.145, 0.9, 1.88, 'eagle'],
    sword: [11.9, 0.32, 1.17, 1.12, 0.53, 0.19, 0.848, 1.77, 'hr'],
    rabbit: [9.21, 0.52, 1.24, 0.77, 0.46, 0.147, 1.01, 1.92, 'hr'],
    ice: [8.57, 0.46, 1.31, 0.85, 0.42, 0.172, 0.976, 1.93, 'hr'],
    two: [8.98, 0.48, 1.48, 0.82, 0.461, 0.21, 0.912, 1.84, 'belt'],
    sleeper: [8.98, 0.48, 1.48, 0.82, 0.461, 0.21, 0.912, 1.84, 'belt'],
    five: [6.85, 0.64, 1.77, 0.75, 0.31, 0.19, 1.13, 1.79, 'hr'],
    one: [3.86, 0.86, 2.07, 0.52, 0.23, 0.17, 1.06, 1.86, 'flat'],
    city: [4.45, 0.66, 1.63, 0.588, 0.266, 0.18, 1.18, 1.8, 'hr'],
    green: [5.86, 0.72, 1.52, 0.68, 0.375, 0.26, 1.13, 1.84, 'hr'],
  }
  const charcoal = 0x172026,
    pale = 0xe5e9e9
  // Smooth body, including a skirt below the window band. The front is
  // closed by revolving the first section into the centre at z=0.
  function shape(t) {
    const [nose, tip, y0, round, screen, sweep, angle, stripe, pattern] = profiles[t.shape]
    const end = -t.length * 0.5,
      fore = pattern === 'flat',
      wide = t.shape === 'one' ? 1.592 : 1.559
    function at(s, phi, out = 0) {
      const u = clamp(s / nose, 0, 1)
      const cap = Math.sqrt(clamp(1 - (Math.max(0, 0.47 - s) / 0.47) ** 2, 0, 1))
      const body = clamp(u ** round, 0, 1)
      const shoulder = 1 - Math.pow(1 - body, 2.07)
      const w = (tip + (wide - tip) * (1 - (1 - body ** 0.67) ** 2.45)) * cap
      const base = y0 - (fore ? 0.74 : 0.353)
      const sole = mix(base, 0.524, smooth(u / 0.48))
      const rise = fore ? smooth(u / 0.99) : mix(smooth(u), smooth((u - 0.329) / 0.585), 0.59)
      const top = mix(y0 + (fore ? 1.019 : 0.446), 4.076, rise)
      const center = (sole + top) * 0.5
      const p = mix(0.919, 0.482, shoulder)
      const x = Math.sin(phi),
        y = Math.cos(phi)
      const xNorm = Math.sign(x) * Math.pow(Math.abs(x), p)
      const yNorm = Math.sign(y) * Math.pow(Math.abs(y), y > 0 ? p + 0.058 : p)
      const tuck = 1 - smooth((-yNorm - 0.38) / 0.55) * 0.081
      return vec(
        (w * tuck + out) * xNorm,
        center + ((top - sole) * 0.5 * cap + out) * yNorm,
        end + s,
      )
    }
    return { nose, end, screen, sweep, angle, stripe, pattern, fore, wide, at }
  }
  function skin(t) {
    const key = 'shell.' + t.shape + '.' + t.code
    const spec = shape(t)
    const { nose, end, screen, sweep, angle, stripe, pattern, fore, at } = spec
    const geometry = shared(key, () => {
      const rows = 66,
        cols = 84,
        pos = [],
        uv = [],
        col = [],
        faces = []
      const base = color(t.body)
      for (let i = 0; i <= rows + 1; i++) {
        const s = i <= rows ? nose * (i / rows) ** 1.45 : t.length - 0.163
        for (let k = 0; k <= cols; k++) {
          const phi = (k / cols - 0.5) * tau
          const q = at(s, phi)
          pos.push(q.x, q.y, q.z)
          uv.push(s / nose, phi)
          col.push(base.r, base.g, base.b)
          if (i > rows || k === cols) continue
          const a = i * (cols + 1) + k,
            b = a + cols + 1
          faces.push(a, b, a + 1, a + 1, b, b + 1)
        }
      }
      const g = new T.BufferGeometry()
      for (const [name, src, size] of [
        ['position', pos, 3],
        ['uv', uv, 2],
        ['color', col, 3],
      ])
        g.setAttribute(name, new T.Float32BufferAttribute(src, size))
      g.setIndex(faces)
      g.computeVertexNormals()
      return g
    })
    const paint = shared('polish.' + key, () => {
      const mat = Forge.body.clone()
      RailSurface.carriage(mat)
      const compile = mat.onBeforeCompile
      mat.customProgramCacheKey = () => 'coach.shell.04'
      mat.onBeforeCompile = (s, r) => {
        compile.call(mat, s, r)
        Object.assign(s.uniforms, {
          visor: { value: new T.Vector4(screen, sweep, angle, stripe) },
          design: {
            value: new T.Vector3(
              ['af', 'bf', 'hr', 'flat', 'belt', 'smart', 'eagle'].indexOf(pattern),
              nose,
              t.length,
            ),
          },
          lacquer: { value: color(t.band) },
          gold: { value: color(t.stripe) },
        })
        s.vertexShader =
          'varying vec2 outline;\n' +
          s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\noutline=uv;')
        s.fragmentShader =
          `
          varying vec2 outline;
          uniform vec4 visor;
          uniform vec3 design,lacquer,gold;
          float rvBand(float a,float w) {
             float d=max(.0012,fwidth(a)*.68);
             return 1.-smoothstep(w-d,w+d,abs(a));
          }
        ` +
          s.fragmentShader
            .replace(
              '#include <color_fragment>',
              `
          #include <color_fragment>
          float u=outline.x, p=abs(outline.y), pos=u*design.y, y=localAt.y, k=design.x;
          vec3 black=vec3(.004,.009,.013);
          float style=step(4.5,k);
          float breakline=1.-smoothstep(.4,1.14,u);
          float brow=visor.x+visor.y*pow(p,2.1);
          float upper=.856-.119*pow(p,1.37);
          float visorLine=length(vec2((u-(upper+brow)*.5)/max(.025,(upper-brow)*.5),p/visor.z));
          float fade=1.-smoothstep(.977,1.023,visorLine);
          float hood=(1.-smoothstep(.91,.96,p))*(1.-smoothstep(.91,.96,u));
          float arc=visor.w+breakline*(.56+.125*sin(6.28*u))-.48*(1.-smoothstep(0.,.37,u));
          float stripe=rvBand(y-arc,.108+.059*breakline);
          float lining=rvBand(y-arc+.176,.018);
          float express=1.-step(.5,abs(k-1.));
          float band=smoothstep(.66,.685,u)*rvBand(y-2.89,.56)*smoothstep(.654,.727,u);
          float wing=(1.-smoothstep(1.05,1.129,u))*smoothstep(.654,.711,u)*
               rvBand(y-2.994,.433-.161*(1.-smoothstep(.7,.884,u)));
          band=max(band,wing);
          if(k<.5||style>.5){
            float wrap=1.29-.73*exp(-40.*(u-.47)*(u-.47));
            stripe=max(stripe,rvBand(p-wrap,.107)*(1.-smoothstep(.57,.814,u)));
            stripe=max(stripe,hood*(1.-smoothstep(.45,.54,u)));
          }
          if(express>.5) {
            stripe=max(stripe,rvBand(p-(.35+1.02*smoothstep(.22,.62,u)),.144)*(1.-smoothstep(.6,.72,u)));
            stripe=max(stripe,(1.-smoothstep(.355,.361,p))*(1.-smoothstep(.25,.45,u)));
          }
          if(k>3.5 && k<4.5) { stripe=rvBand(y-1.98,.094);lining=rvBand(y-1.824,.027);band*=.1; }
          if(abs(k-3.)<.1) {
            stripe=rvBand(y-2.,.153);
            fade=max(fade,(1.-smoothstep(.18,.28,u))*(1.-smoothstep(1.62,1.68,p)));
          }
          float underside=smoothstep(1.82,2.,p)*(1.-smoothstep(.91,1.07,y));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.036,.049),underside*.94);
          diffuseColor.rgb=mix(diffuseColor.rgb,black,band);
          diffuseColor.rgb=mix(diffuseColor.rgb,lacquer,clamp(stripe,0.,1.));
          diffuseColor.rgb=mix(diffuseColor.rgb,gold,clamp(lining+style*rvBand(y-arc-.28-.21*breakline,.058),0.,1.));
          float groove=rvBand(pos-.849,.012)+rvBand(pos-1.105,.007)+rvBand(pos-.905*design.y,.009);
          float window=1.-smoothstep(.818,.87,visorLine);
          vec3 wind=mix(black,vec3(.013,.035,.052)+.024*smoothstep(visor.x,.76,u),window);
          diffuseColor.rgb=mix(diffuseColor.rgb,wind,fade);
          float seam=rvBand(abs(fract(pos/1.646)-.5)-.489,.005);
          float flank=smoothstep(.394,.54,u)*(1.-smoothstep(1.1,1.167,y));
          float split=rvBand(y-1.063,.009)*smoothstep(.268,.32,u);
          float vent=rvBand(y-.859,.129)*rvBand(fract(pos/2.76)-.5,.227)
                  *rvBand(fract(pos*9.4)-.5,.276)*smoothstep(.65,.76,u);
          groove+=(seam*.63+vent)*flank+split;
          groove+=rvBand(pos-.485,.008)*(1.-smoothstep(.61,1.1,p));
          float flap=rvBand((p-1.637)-.096*(u-.21),.016)*(1.-smoothstep(.084,.183,u));
          groove+=flap;
          diffuseColor.rgb*=1.-.65*clamp(groove,0.,1.);
          diffuseColor.rgb*=1.-.27*flank;
          float fringe=rvBand(visorLine-.914,.017);
          diffuseColor.rgb+=fringe*vec3(.097,.112,.123);
        `,
            )
            .replace(
              '#include <opaque_fragment>',
              `
          float paneMask=max(window,wing*.813);
          float gloss=.38+.51*facing;
          float film=texture2D(rockMap,vec2(localAt.x*.13+localAt.z,localAt.y)*vec2(.41,.82)).r;
          vec3 blueGlass=env*edge*vec3(.415,.623,.716);
          vec3 reflected=blueGlass*(gloss+.158*rainDusk.x+.082*film);
          float sunstar=pow(max(0.,dot(r,sunAxis)),134.);
          reflected+=edge*vec3(1.,.84,.65)*sunstar*.603;
          vec3 cabinTone=vec3(.008,.027,.043)*(.34+1.3*heightFalloff)*(1.-rainDusk.w);
          outgoingLight=mix(outgoingLight,cabinTone+reflected,paneMask*.82);
          outgoingLight+=paneMask*rainDusk.x*.052*smoothstep(.52,.75,film);
          #include <opaque_fragment>
        `,
            )
      }
      return mat
    })
    return { geometry, paint, ...spec }
  }
  function build(g, t, b, lamps, windows, base, rear = false) {
    const { geometry, paint, at, nose, end, wide, screen, angle, pattern, fore } = skin(t)
    object(g, geometry, paint)
    const L = t.length,
      start = end + nose
    // Bogies and underfloor equipment sit aft of the fairing.
    const under = group(g, 0, 0, 0.94)
    const bogies = new Build()
    base(bogies, L - 2.37, false, true)
    bogies.bake(under, Forge.body)
    b.box(charcoal, 0, 2.28, L * 0.5 - 0.184, 2.93, 3.24, 0.125)
    b.box(0x1e2829, 0, 2.409, L * 0.5 - 0.028, 1.819, 2.74, 0.21)
    const leaves = []
    const beam = rear ? 0xff3632 : 0xfff1c8,
      code = t.code
    for (const sign of [-1, 1]) {
      // Follow the sectional contour rather than sinking a box through the shell.
      const glass = pattern === 'hr' || pattern === 'belt'
      const eye = fore ? 0.132 : glass ? 0.259 : 0.232
      const a0 = fore ? 1.525 : glass ? 1.09 : 1.097
      const pos = (s, a, h) => at(s * nose, a * sign, h)
      for (let i = 0; i < 16; i++) {
        const u = i / 16,
          v = (i + 1) / 16
        const rim = (t, side, raise, amount) => {
          const s = eye + 0.169 * t - 0.029
          const top = Math.sin(t * pi) ** 0.63
          const a = a0 - 0.312 * t + side * top * amount
          return pos(s, a, raise)
        }
        for (const [mesh, tint, depth, radius] of [
          [b, 0x1a232b, 0.021, 0.209],
          [b, 0x51616b, 0.037, 0.148],
          [lamps, beam, 0.046, 0.079],
        ]) {
          mesh.face(
            tint,
            rim(u, -1, depth, radius),
            rim(v, -1, depth, radius),
            rim(v, 1, depth, radius),
            rim(u, 1, depth, radius),
          )
        }
      }
      const trim = (t, delta) => pos(screen + 0.039 + t * 0.075, 0.045 + 0.55 * t + delta, 0.022)
      b.pipe(charcoal, trim(0, 0), trim(1, 0), 0.017, 8)
      b.pipe(charcoal, trim(0.76, 0), trim(0.36, 0.37), 0.013, 7)
      const seal = pos(0.33, 0.89, 0.032)
      b.egg(0xfaf8db, seal.x, seal.y, seal.z, 0.036, 0.032, 0.083, 8)
      const x = wide * sign,
        len = L - nose,
        n = Math.max(5, Math.floor((len - 4) / 1.752))
      for (let i = 0; i < n; i++) {
        const z = start + 2.23 + ((i + 0.5) * (len - 4.56)) / n
        windows.box(
          i % 3 ? 0x567782 : 0x455e67,
          x,
          2.849,
          z,
          0.043,
          0.78,
          Math.min(1.437, (len - 5) / n),
        )
      }
      b.box(0x172d39, 1.526 * sign, 3.107, start + 0.712, 0.096, 0.817, 1.253)
      windows.box(0x698590, 1.56 * sign, 3.098, start + 0.671, 0.068, 0.738, 1.12)
      b.box(0x4d5256, x + sign * 0.043, 2.37, start + 2.036, 0.074, 0.084, 0.203)
      b.box(0x475258, x, 2.51, start + 1.867, 0.048, 2.18, 0.799)
      b.box(t.body, 1.584 * sign, 2.51, start + 1.867, 0.027, 2.146, 0.751)
      b.box(charcoal, 1.604 * sign, 3.011, start + 1.87, 0.038, 0.869, 0.496)
      const z = L * 0.5 - 1.326
      b.box(charcoal, x, 2.399, z, 0.042, 2.34, 1.132)
      const leaf = sign === (rear ? 1 : -1) ? new Build() : b
      leaf.box(pattern === 'hr' ? t.body : t.band, x + sign * 0.023, 2.399, z, 0.036, 2.28, 1.061)
      leaf.box(0x18304a, x + sign * 0.054, 2.902, z, 0.036, 0.996, 0.619)
      leaf.box(0x465761, x + sign * 0.064, 2.255, z + 0.378, 0.047, 0.092, 0.089)
      b.box(0xbcc7bf, x + sign * 0.044, 3.607, z, 0.061, 0.079, 1.18)
      b.box(0x535954, x + sign * 0.065, 1.206, z, 0.138, 0.054, 1.198)
      if (leaf !== b) {
        const door = leaf.bake(g, Forge.body)
        door.userData = { along: z, slide: -1 }
        leaves.push(door)
      }
      for (let j = 0; j < 5; j++)
        b.box(0x52606a, 1.491 * sign, 1.13, start + 2.6 + j * 0.14, 0.04, 0.478, 0.067)
      const mark = textBoard(g, t.series, 2.346, 0.443, { bg: '', ink: '#222c33', size: 0.89 })
      mark.position.set(x + sign * 0.028, 1.46, start + len * 0.45)
      mark.rotation.y = sign * pi * 0.5
      const tab = textBoard(g, code, 1.72, 0.249, { bg: '', ink: '#273239', size: 0.78 })
      tab.position.set(x + sign * 0.028, 1.457, z - 1.64)
      tab.rotation.y = sign * pi * 0.5
    }
    if (!fore) {
      b.box(0x555b5c, 0, 4.067, start + 2.95, 1.406, 0.123, 3.246)
      for (let i = -6; i <= 6; i++)
        b.box(0x7c8184, 0, 4.145, start + 2.95 + i * 0.201, 1.341, 0.064, 0.062)
    }
    const light = at(nose * (fore ? 0.813 : 0.873), 0, 0.058)
    b.egg(charcoal, light.x, light.y, light.z, 0.32, 0.095, 0.269)
    lamps.egg(beam, light.x, light.y + 0.006, light.z - 0.14, 0.209, 0.076, 0.147)
    return leaves
  }
  function lamps(t) {
    const { at, nose, pattern, fore } = shape(t)
    const glass = pattern === 'hr' || pattern === 'belt'
    const eye = fore ? 0.132 : glass ? 0.259 : 0.232
    const angle = (fore ? 1.525 : glass ? 1.09 : 1.097) - 0.16
    return [-1, 1].map((q) => at((eye + 0.051) * nose, angle * q, 0.112))
  }
  return { build, profiles, lamps }
})()
