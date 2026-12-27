// GPU-batched billboards retain their positions in the world after a puff
// leaves the stack. Exhaust follows the curve already traversed by the engine.
window.AirAndSmoke = (parent, trip, stock, quality) => {
  const { T, vec, loc, group, add, shared, Build, object } = Forge
  const { clamp, mix, rng, tau, LANE } = Rail
  const root = group(parent),
    fog = group(root),
    effects = group(root)
  const seed = rng(751 + trip.trainId)
  const steam = stock.type.type === 'steam',
    outlet = stock.fittings.flue
  const limit = quality === 'low' ? 94 : 205
  const quads = new T.PlaneGeometry(1, 1)
  const puffMat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      cloudMap: { value: Biome.grain },
      dark: { value: 0 },
      fogColor: { value: new T.Color() },
      clock: { value: 0 },
      sunlight: RailSurface.lit.sunAxis,
      skylight: RailSurface.lit.airTone,
    },
    vertexShader: `
    varying vec2 corner; varying vec4 params; varying float dist;
    void main(){
       vec4 pos=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
       dist=-pos.z;
       pos.xy+=position.xy*vec2(instanceMatrix[0][0],instanceMatrix[1][1]);
       corner=uv-.5;
       params=vec4(instanceMatrix[2][0],instanceMatrix[2][1],instanceMatrix[2][2],instanceMatrix[0][1]);
       gl_Position=projectionMatrix*pos;
    }`,
    fragmentShader: `
    uniform sampler2D cloudMap;
    uniform vec3 sunlight,skylight; uniform float dark,clock; uniform vec3 fogColor;
    varying vec2 corner; varying vec4 params; varying float dist;
    void main(){
      float phase=params.z+params.w*2.4;
      mat2 rot=mat2(cos(phase),-sin(phase),sin(phase),cos(phase));
      vec2 p=rot*corner;
      float e=dot(p,p);
      if(e>.249)discard;
      vec2 k=p*.77+vec2(params.z*.17,params.w*.23);
      vec3 large=texture2D(cloudMap,k).rgb;
      vec2 twist=k+large.rg*.063;
      vec2 small=texture2D(cloudMap,twist*2.76).rg;
      float foam=texture2D(cloudMap,k*7.91).r;
      float rough=.51*large.r+.28*small.r+.125*small.g+.085*foam;
      float r2=e+(rough-.49)*.19;
      bool mist=abs(params.w)>.999;
      float fade=mist?1.-smoothstep(.002,.231,e+.021*rough)
                      :1.-smoothstep(.056,.119,r2);
      float a=params.x*fade*(.49+.92*rough)*smoothstep(.2,1.,dist);
      if(a<.004)discard;
      vec3 ray=normalize(mat3(viewMatrix)*sunlight);
      vec2 edge=corner*2.64;
      vec3 n=normalize(vec3(edge+vec2(large.r-.48,small.r-.48)*.83,
                         sqrt(max(.05,1.-dot(edge,edge)))));
      float lobe=clamp(.64+.46*dot(n,ray)+.49*corner.y+.29*(small.g-.5),.1,1.2);
      float rim=pow(1.-max(0.,n.z),2.)*clamp(.7-ray.z*.47,0.,1.);
      float scatter=.43+lobe*lobe*1.45+rim*.63;
      vec3 colorBase=mix(vec3(.048,.049,.052),vec3(.87,.88,.87),params.y);
      vec3 ink=colorBase*mix(vec3(.76,.82,.91),skylight*vec3(1.27,1.07,.86),.17+.75*lobe);
      ink*=scatter*(.58+rough*.74+foam*.21);
      ink=mix(ink,fogColor,min(.94,dist*.00161));
      if(mist)ink=mix(fogColor,vec3(.84,.86,.88),.25);
      ink*=1.-dark*.74;
      gl_FragColor=vec4(ink,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const puff = add(effects, new T.InstancedMesh(quads, puffMat, limit + 16))
  puff.frustumCulled = false
  puff.instanceMatrix.setUsage(T.DynamicDrawUsage)
  puff.renderOrder = 7
  const data = []
  function smoke(age, position) {
    const n = seed(),
      m = seed()
    data.push({
      age,
      x: position.x,
      y: position.y,
      z: position.z,
      span: (steam ? 5.9 : 3.2) * (0.76 + 0.54 * m),
      k: n * 6.28,
      drift: 0.84 + m * 0.74,
      m,
    })
    if (data.length > limit) data.shift()
  }
  let clock = 0,
    previous = -10000
  const scratch = new T.Matrix4()
  function stamp(o, k, pos, w, h, a, bright, rot, age) {
    const t = scratch.identity().elements
    t[0] = w
    t[5] = h
    t[8] = a
    t[9] = bright
    t[10] = rot
    t[1] = age
    t[12] = pos.x
    t[13] = pos.y
    t[14] = pos.z
    o.setMatrixAt(k, scratch)
  }
  function update(dt, light, cam, inside) {
    const night = light.lamps
    const t = trip.elapsed
    puffMat.uniforms.dark.value = night
    puffMat.uniforms.fogColor.value.copy(parent.fog.color)
    puffMat.uniforms.clock.value = t
    const distance = stock.opposite ? trip.reverseD : trip.d
    const e = stock.head.position
    const v = stock.opposite ? trip.opposingSpeed : trip.v
    if (outlet) {
      const reset = Math.abs(distance - previous) > (dt === 0 ? 0.01 : 31)
      previous = distance
      const interval = (quality === 'low' ? 0.07 : 0.035) * (steam ? 1 : 2.2)
      if (reset) {
        data.length = 0
        clock = 0
        for (let i = limit - 8; i > 0; i--) {
          const age = interval * i
          const back = trip.track.point(
            distance - (v * age + outlet.z) * stock.sign,
            stock.lane,
            outlet.y,
          )
          smoke(age, back)
        }
      }
      for (const item of data) item.age += dt
      clock += dt
      while (clock >= interval) {
        clock -= interval
        const p = stock.look
        const old = trip.track.point(
          distance - (v * clock + outlet.z) * stock.sign,
          stock.lane,
          outlet.y,
        )
        smoke(clock, clock < 0.009 ? p : old)
      }
      let count = 0
      for (const item of data) {
        const { age, span, k, drift, m } = item
        if (age > span) continue
        const alpha = age / span
        const x = item.x + age * (1.17 + Math.sin(age * 0.53 + k) * 0.64) * drift
        const y =
          item.y +
          (steam ? 4.39 : 2.88) * Math.log1p(age * 2.13) +
          age * (0.66 + m * 0.44) +
          0.57 * Math.sin(k + age) * alpha
        const z = item.z + (Math.cos(age * 0.7 + k) * 0.48 - 0.081 * v) * age
        let size = (steam ? 1.23 : 0.66) + Math.pow(age, 0.69) * (steam ? 5.24 : 2.22)
        const opacity = (steam ? 0.87 : 0.135) * Math.pow(1 - alpha, 1.13) * (1 - 0.91 * inside)
        const ink = steam
          ? clamp(
              0.42 +
                1.36 * Math.sqrt(alpha) +
                0.098 * m -
                light.wet * 0.06 +
                (0.59 - (stock.opposite ? 0.42 : trip.power)) * 0.145 -
                (!stock.opposite ? trip.coal * 0.19 : 0),
              0,
              1,
            )
          : 0.18
        stamp(
          puff,
          count++,
          { x, y, z },
          size * (0.9 + alpha * 0.25),
          size * (1.18 - 0.47 * alpha),
          opacity,
          ink,
          k,
          alpha,
        )
        if (count >= limit - 17) break
      }
      // A short column connects the moving chimney to the newest free
      // puff, including at high speed and on lower frame-rate devices.
      if (steam) {
        const tip = stock.look
        for (let i = 3; i >= 0; i--) {
          const a = clock * (i + 1) * 0.25
          const side = a * v * stock.sign
          const m = trip.track.point(distance, stock.lane)
          stamp(
            puff,
            count++,
            { x: tip.x - m.sn * side, y: tip.y + 0.063 + a * 11.3, z: tip.z + m.cs * side },
            1.04 + a * 5,
            1.19 + a * 6,
            (0.46 - (0.23 * i) / 4) * (1 - 0.96 * inside),
            0.32 + (0.88 - trip.power) * 0.12,
            t + i * 0.43,
            0.01,
          )
        }
      }
      if (steam && !stock.opposite) {
        // The exhaust valve has its own white jet. The darker chimney
        // cloud after adding coal comes from the separate stack outlet.
        if (trip.exhaust > 0 || trip.pressure > 14.62) {
          for (let i = 0; i < 14; i++) {
            const age = (t * 1.86 + i / 14) % 1
            const pos = trip.track.point(
              distance - 3.223 - v * age * 0.527,
              LANE + 0.251 + age * (0.944 + 0.247 * Math.sin(i)),
              4.544 + 3.53 * age,
            )
            const width = 0.294 + age * 2.497
            stamp(
              puff,
              count++,
              pos,
              width,
              width * 1.674,
              (1 - age) * 0.772,
              1,
              i * 0.391 + age,
              age * 0.52,
            )
          }
        }
        for (const q of [-1, 1])
          for (let i = 0; i < 6; i++) {
            const phase = (i / 6 + t * 1.239) % 1
            const j = trip.track.point(
              distance + 4.25 - v * phase * 0.58,
              LANE + q * (1.39 + phase * 0.91),
              0.69 + phase * 0.646,
            )
            const r = 0.53 + phase * 2.1
            const push = 0.52 + 0.44 * Math.cos(trip.d * 1.73 + q * 1.52)
            stamp(puff, count++, j, r, r * 0.73, (1 - phase) * push * 0.45, 0.996, q + i, phase)
          }
      }
      puff.count = count
      puff.visible = count > 0
      puff.instanceMatrix.needsUpdate = true
    } else puff.visible = false
    if (!stock.opposite) {
      const eye = stock.fittings.lamp
      const p = stock.head.localToWorld(eye.clone())
      const heading = vec(0, 0, -1).applyQuaternion(stock.head.quaternion)
      const k = clamp(loc(cam.position).sub(p).normalize().dot(heading), 0, 1)
      glow.position.copy(p).addScaledVector(heading, 0.091)
      glow.material.opacity = (0.34 + 0.52 * light.lamps) * k * k
      glow.scale.setScalar(1.29 + 2.56 * light.lamps)
      const showFog =
        trip.weather === 2 || trip.route.biome === 'mist' || trip.route.biome === 'alpine'
      haze.visible = showFog
      if (showFog) {
        const origin = Math.floor(trip.d / 160)
        let count = 0
        for (let i = -5; i <= 5; i++) {
          const id = origin + i
          for (const q of [-1, 1]) {
            const p = trip.track.point(id * 160 + 62 * Math.sin(id * 13), q * 94)
            p.x +=
              Math.sin(t * 0.052 + id * 312 + q) * 13 +
              q * (42 + 83 * (0.5 + 0.5 * Math.sin(id * 0.41 + 1)))
            p.y = 12 + 22 * Math.sin(id * 6.79 + q)
            const alpha = clamp(1 - Math.abs(id * 160 - trip.d) / 902, 0, 1)
            stamp(
              haze,
              count++,
              p,
              492,
              44 + 14 * Math.sin(id + q),
              (trip.weather === 2 ? 0.79 : 0.36) * alpha,
              0.93,
              id * 0.074,
              q,
            )
          }
        }
        haze.count = count
        haze.instanceMatrix.needsUpdate = true
      }
    }
  }
  const haze = add(fog, new T.InstancedMesh(quads, puffMat, 24))
  haze.frustumCulled = false
  haze.renderOrder = 2
  haze.visible = false
  const lamp = shared('halo', () => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const p = c.getContext('2d'),
      g = p.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#fffff5')
    g.addColorStop(0.21, '#ffd487b3')
    g.addColorStop(0.45, '#ffb85539')
    g.addColorStop(1, '#ffcb6900')
    p.fillStyle = g
    p.fillRect(0, 0, 128, 128)
    return new T.CanvasTexture(c)
  })
  const glow = add(
    root,
    new T.Sprite(
      new T.SpriteMaterial({
        map: lamp,
        transparent: true,
        blending: T.AdditiveBlending,
        opacity: 0.51,
        depthWrite: false,
      }),
    ),
  )
  glow.visible = !stock.opposite
  return { update, root, puff }
}
