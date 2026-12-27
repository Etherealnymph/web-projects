/* Physical equipment shared by the different driving stands. Controls are
   anchored in cab coordinates, including the centres used by touch input. */
window.Instruments = (() => {
  const { T, pi, vec, group, object, Build, body, lit, textBoard } = Forge
  const { clamp, clock } = Rail
  const ink = 0x11191d,
    brass = 0xc39859,
    silver = 0x919997,
    teal = 0x557778
  const controls = [
    ['headlights', '前灯', 'Y', 0x76cac3],
    ['wipers', '雨刮', 'I', 0x789fd4],
    ['cabLight', '室灯', 'K', 0xffca6f],
    ['doors', '车门', 'O', 0x84d561],
    ['horn', '鸣笛', '空格', 0xe27544],
  ]
  function values(t) {
    const cargo = t.train.car === 'goods'
    return [
      ['自动', '近光', '远光'][t.headMode],
      ['自动', '慢速', '快速', '关闭'][t.wipeMode],
      t.cabLight ? '开启' : '关闭',
      !t.atPlatform ? '锁闭' : t.open ? (cargo ? '结束' : '关门') : cargo ? '装卸' : '开门',
      '鸣笛',
    ]
  }
  function consoleKeys(root, t, b, classic) {
    const buttons = []
    const panel = group(root, 0, -0.757, -0.567)
    panel.rotation.x = -0.292
    const shell = new Build()
    shell.box(ink, 0, -0.033, 0, 1.178, 0.128, 0.263)
    shell.box(classic ? 0x40352a : 0x354451, 0, 0.027, 0, 1.137, 0.067, 0.249)
    for (const q of [-1, 1]) {
      for (const p of [-1, 1]) {
        shell.cyl(classic ? brass : silver, p * 0.555, 0.066, q * 0.109, 0.007, 0.009, 'y')
      }
      for (let k = 0; k < 6; k++) {
        const x = q * 1.211,
          z = -0.748 + 0.048 * k
        b.box(ink, x, -0.775, z, 0.295, 0.029, 0.029)
        b.box(silver, x, -0.755, z - 0.006, 0.274, 0.009, 0.009)
      }
      if (q > 0)
        for (let i = -8; i <= 8; i++) {
          const a = i * 0.0994
          b.box(
            i > 0 ? 0x70c7ac : i === 0 ? 0xfbe29e : 0xea7347,
            0.898,
            -0.748 + 0.118 * Math.cos(a),
            -0.606 - 0.118 * Math.sin(a),
            i % 2 ? 0.043 : 0.086,
            0.008,
            0.005,
            -a,
          )
        }
    }
    for (const [i, entry] of controls.entries()) {
      const x = (i - 2) * 0.222
      const cap = group(panel, x, 0.074, 0)
      const top = new Build()
      shell.cyl(ink, x, 0.057, 0, 0.089, 0.04, 'y', 24)
      shell.cyl(classic ? brass : silver, x, 0.079, 0, 0.078, 0.014, 'y', 24)
      shell.cyl(ink, x, 0.086, 0, 0.068, 0.011, 'y', 24)
      top.cyl(0x142322, 0, 0.028, 0, 0.057, 0.037, 'y', 20)
      top.cyl(entry[3], 0, 0.04, 0, 0.054, 0.022, 'y', 20, 0.94)
      top.cyl(0xe2e6e0, 0, 0.057, 0, 0.011, 0.006, 'y', 12)
      top.bake(cap, body, false)
      const lamp = object(
        cap,
        new T.CylinderGeometry(0.043, 0.045, 0.007, 20),
        new T.MeshBasicMaterial({ color: entry[3] }),
        0,
        0.05,
        0,
        false,
      )
      const glyph = textBoard(cap, i === 4 ? '鸣' : entry[2], 0.054, 0.045, {
        bg: '',
        ink: '#132227',
        size: 0.95,
      })
      glyph.rotation.x = -pi / 2
      glyph.position.set(0, 0.066, 0)
      buttons.push({ cap, lamp, shade: Forge.color(entry[3]) })
    }
    shell.bake(panel, body, false)
    let down = -1,
      until = -1
    return {
      root: panel,
      centres: buttons.map((k) => k.cap),
      push(i) {
        down = i
        until = t.elapsed + 0.22
      },
      update() {
        const status = [t.headMode > 0, t.wiperSpeed !== 0, t.cabLight, t.open, false]
        buttons.forEach(({ cap, lamp, shade }, j) => {
          const pressed = j === down && t.elapsed < until
          cap.position.y = 0.074 - (pressed ? 0.027 : status[j] ? 0.011 : 0)
          lamp.material.color.copy(shade).multiplyScalar(pressed ? 2 : status[j] ? 1.05 : 0.416)
        })
      },
    }
  }
  // Beads of water in local windshield coordinates. The swept sector ages
  // by blade phase instead of disappearing for the entire wiper cycle.
  function windshield(root, t, z) {
    const uniforms = {
      time: { value: 0 },
      phase: { value: 0 },
      wipe: { value: 0 },
      amount: { value: 0 },
    }
    const mat = new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 here;
        void main(){here=position.xy+vec2(.197,.549);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
      `,
      fragmentShader: `varying vec2 here;
        uniform float phase, time, wipe, amount;
        float noise2(vec2 c) {
          vec3 q=fract(vec3(c.xyx)*vec3(.1211,.1071,.0987));
          q+=dot(q,q.yzx+33.3);
          return fract((q.x+q.y)*q.z);
        }
        vec2 drops(vec2 pt,vec2 detail,float fall) {
          vec2 p=pt*detail;
          p.y+=fall*time*(.24+1.6*noise2(vec2(floor(p.x),1.)));
          vec2 id=floor(p);
          float seed=noise2(id);
          float lum=noise2(id+21.7);
          vec2 v=fract(p)-vec2(.2+.6*seed,.28+.42*lum);
          float r=.053+.142*lum;
          v.y*=.903-.19*fall;
          float d=length(v)/r;
          float frame=1.-smoothstep(.82,1.08,d);
          float shade=1.-smoothstep(-.31,.42,v.y/r);
          float rim=1.-smoothstep(.101,.297,length(v/r-vec2(-.39,.51)));
          float tail=.12*step(.0,v.y)*(1.-smoothstep(.0,.045,abs(v.x)))*fall;
          return vec2(max(frame*.54,tail)*smoothstep(.18,1.,seed),shade*.92+rim);
        }
        void main(){
          float a=atan(-here.x,here.y);
          float d=length(here);
          float mask=(1.-smoothstep(1.094,1.122,d))*smoothstep(.352,.404,d)*(1.-smoothstep(1.238,1.29,abs(a-.05)));
          float next=acos(clamp((a-.05)/1.28,-1.,1.));
          float age=min(mod(phase-next,6.28319),mod(phase+next,6.28319));
          float swept=1.-mask*wipe*(1.-.64*smoothstep(.32,5.,age));
          vec2 beads=drops(here,vec2(17.,14.),.63);
          vec2 dew=drops(here,vec2(47.,46.),.038);
          vec2 data=beads.x>dew.x*.77?beads:dew*vec2(.77,1.);
          float alpha=swept*amount*(data.x+.025);
          vec3 rgb=mix(vec3(.023,.069,.103),vec3(1.),clamp(data.y,0.,1.));
          gl_FragColor=vec4(rgb,alpha);
          #include <colorspace_fragment>
        }`,
    })
    const pane = object(root, new T.PlaneGeometry(2.81, 1.129), mat, 0, 0.154, z + 0.026, false)
    pane.renderOrder = 7
    let last = t.elapsed,
      phase = -0.03
    return (blade) => {
      const dt = Math.max(0, t.elapsed - last)
      last = t.elapsed
      const rate = t.wiperSpeed
      if (rate) phase = Rail.mod(phase + dt * rate, Rail.tau)
      else phase = 0
      blade.rotation.z = rate ? Math.cos(phase) * 1.28 + 0.05 : 1.426
      pane.visible = t.wet && t.kind !== 'tunnel'
      uniforms.phase.value = phase
      uniforms.wipe.value = rate ? 1 : 0
      uniforms.time.value = t.elapsed
      uniforms.amount.value = t.weather === 5 ? 1 : 0.78
    }
  }
  // A dedicated digital driving stand for electric multiple units. The
  // limit profile and grade come from the same track as the movement model.
  function digital(root, dash, board, t, display) {
    const gauges = [],
      screenWidth = 0.601
    const white = '#e6f7fb',
      amber = '#ffcf69',
      green = '#6ef0b7',
      blue = '#9abdd1',
      danger = '#ff7057',
      bg = '#071620'
    for (const j of [-1, 0, 1]) {
      const x = j * 0.682
      const block = group(dash, x, 0, 0.056)
      block.rotation.y = -j * 0.076
      const casework = new Build()
      casework.box(0x17232b, 0, 0, -0.028, 0.676, 0.395, 0.112)
      casework.box(0x030a0e, 0, 0, 0.029, 0.621, 0.329, 0.025)
      for (const q of [-1, 1]) {
        for (let k = 0; k < 4; k++)
          casework.box(
            k === 1 ? teal : 0x3c4a52,
            q * 0.322,
            0.126 - k * 0.081,
            0.034,
            0.016,
            0.059,
            0.015,
          )
        for (let k = 0; k < 6; k++)
          casework.box(0x425564, q * (0.018 + 0.048 * k), -0.177, 0.035, 0.033, 0.013, 0.013)
      }
      casework.bake(block, body, false)
      const panel = display(block, screenWidth, 0.303, 672, 336)
      panel.panel.position.z = 0.045
      gauges.push(panel)
    }
    function box(g, x, y, w, h, tint) {
      g.fillStyle = tint
      g.fillRect(x, y, w, h)
    }
    function arc(g, cx, cy, r, from, to, w, tint) {
      g.strokeStyle = tint
      g.lineWidth = w
      g.beginPath()
      g.arc(cx, cy, r, from, to)
      g.stroke()
    }
    function frame({ g, text }, title, value, color = white) {
      box(g, 0, 0, 672, 336, bg)
      box(g, 0, 0, 672, 57, '#143047')
      box(g, 0, 56, 672, 2, '#3c758a')
      text(title, 21, 29, 32, blue, 600, 'left')
      text(value, 647, 29, 32, color, 700, 'right')
    }
    let stamp = -1
    return (kph, limit) => {
      const mark = Math.floor(t.elapsed * 12)
      const flags = [
        mark,
        t.weather,
        clock(t.hour),
        t.open,
        t.mode,
        t.cabLight,
        t.emergency,
        t.goal,
        t.headMode,
        t.wipeMode,
        t.signal,
        t.effort,
      ].join()
      if (stamp === flags) return
      stamp = flags
      const speed = Math.round(kph)
      const above = kph > limit + 1
      const risk = above || t.emergency
      const state = t.signal,
        signal = [danger, amber, green][state]
      const grade = t.track.slope(t.d) * 1000
      const { g, text } = gauges[1]
      frame(gauges[1], t.train.code, clock(t.hour))
      const c = 178,
        y = 207,
        max = Math.ceil((t.top + 30) / 50) * 50
      const theta = (s) => pi * (0.736 + clamp(s / max, 0, 1) * 1.528)
      arc(g, c, y, 128, theta(0), theta(max), 13, '#2b4556')
      arc(g, c, y, 128, theta(limit), theta(max), 13, danger)
      arc(g, c, y, 128, theta(0), theta(kph), 15, risk ? danger : green)
      for (let j = 0; j <= max; j += 10) {
        const a = theta(j)
        g.save()
        g.translate(c, y)
        g.rotate(a)
        box(g, 108, -1, j % 50 === 0 ? 18 : 9, 3, blue)
        g.restore()
        if (j % 50 === 0) text(j, c + 91 * Math.cos(a), y + 91 * Math.sin(a), 21, white)
      }
      text(speed, c, y - 4, speed >= 100 ? 71 : 80, risk ? danger : white, 800)
      text('km/h', c, y + 53, 25, blue)
      text('限速', 376, 104, 32, blue)
      text(limit, 625, 104, 56, amber, 800, 'right')
      box(g, 337, 145, 299, 3, '#2c4c5d')
      text(['停车', '接近', '通行'][state], 416, 196, 39, signal)
      g.fillStyle = signal
      g.beginPath()
      g.arc(347, 196, 13, 0, Math.PI * 2)
      g.fill()
      text(t.auto ? '自动' : t.holdSpeed ? '定速' : '手动', 638, 196, 36, white, 600, 'right')
      box(g, 335, 247, 310, 65, risk ? '#702724' : '#164549')
      text(t.phase, 490, 280, 39, risk ? '#ffefbe' : green)
      frame(
        gauges[0],
        '列车状态',
        t.open ? '站台侧开门' : t.signal === 0 ? '牵引封锁' : '车门锁闭',
        t.signal === 0 ? amber : green,
      )
      const { g: a, text: label } = gauges[0]
      const cars = t.train.cars
      const len = 594 / cars
      for (let k = 0; k < cars; k++) {
        const x = 39 + len * k
        box(a, x, 94, len - 5, 52, '#365870')
        box(a, x + 2, 96, len - 9, 48, t.open ? '#725c28' : '#164038')
        box(a, x, 86, len - 5, 4, t.open ? amber : green)
        label(k + 1, x + len / 2 - 2, 120, cars > 10 ? 19 : 29, white)
      }
      ;[
        ['牵引', t.power, green],
        ['制动', t.brake, '#f39363'],
      ].forEach(([name, v, col], i) => {
        const y = 178 + i * 57
        label(name, 74, y + 12, 30, blue)
        box(a, 135, y, 362, 24, '#203948')
        box(a, 135, y, 362 * v, 24, col)
        label(Math.round(v * 100) + '%', 620, y + 12, 32, col, 600, 'right')
      })
      label('管压  ' + Math.round(500 - t.brake * 320) + ' kPa', 171, 299, 28, white, 600, 'left')
      label(
        '坡度  ' + (grade >= 0 ? '+' : '') + grade.toFixed(1) + '‰',
        626,
        299,
        28,
        blue,
        600,
        'right',
      )
      const next = t.nextRestriction
      frame(
        gauges[2],
        t.open ? '停靠  ' + t.location : '下站  ' + t.goal,
        t.open ? '站内' : Math.max(0, Math.round(t.remaining)) + ' m',
        amber,
      )
      const { g: r, text: line } = gauges[2]
      const yPos = (v) => 231 - (v / max) * 150
      for (let j = 0; j < 5; j++) {
        box(r, 32, 79 + j * 38, 606, 1, '#284457')
        box(r, 32 + j * 150, 79, 1, 154, '#284457')
      }
      // Same distance axis and recommended speed as the pop-out train
      // monitor. Update the textures together, at most 12 times per second.
      const { span, points } = t.driverProfile()
      for (const [field, tint] of [
        ['limit', amber],
        ['advised', green],
      ]) {
        r.beginPath()
        r.lineWidth = 5
        r.strokeStyle = tint
        points.forEach((pt, j) => {
          const x = 32 + (601 * pt.delta) / span
          if (j && field === 'limit') r.lineTo(x, yPos(points[j - 1].limit))
          r.lineTo(x, yPos(pt[field]) + (field === 'advised' ? 3 : 0))
        })
        r.stroke()
      }
      if (t.mode !== 1 && t.remaining <= span && t.remaining > 0) {
        const x = 32 + (601 * t.remaining) / span
        for (let y = 77; y < 224; y += 18) box(r, x, y, 3, 10, white)
      }
      box(r, 30, yPos(kph) - 3, 30, 6, white)
      for (let k = 0; k < 3; k++)
        line(k === 0 ? '当前' : Math.round((k * span) / 2) + ' m', 61 + k * 267, 251, 23, blue)
      line(
        next
          ? '前方 ' + next.at + ' m   限速 ' + next.limit
          : '建议速度   ' + Math.round(points[0].advised) + ' km/h',
        33,
        301,
        30,
        white,
        600,
        'left',
      )
      for (const gauge of gauges) gauge.map.needsUpdate = true
    }
  }
  function boiler(root, t, b, lights, display) {
    const iron = 0x283130,
      copper = 0xb87137,
      dark = 0x17201f
    // The boiler backhead lies to the right of the engineer's seat.
    const cast = group(root, 1.113, 0.019, -1.215)
    const bulk = new Build()
    bulk.cyl(iron, 0, -0.767, 0.013, 0.908, 0.106, 'z', 48)
    bulk.hoop(0x55504a, 0, -0.767, 0.077, 0.828, 0.043, 'z', 48)
    for (let k = 0; k < 25; k++) {
      const a = k * 0.118
      bulk.cyl(
        k % 4 ? 0x776347 : brass,
        0.815 * Math.cos(a),
        -0.767 + 0.815 * Math.sin(a),
        0.117,
        0.018,
        0.044,
        'z',
        7,
      )
    }
    const valves = []
    for (const x of [-0.464, -0.121, 0.222]) {
      const height = x < -0.25 ? 0.215 : 0.233
      bulk.cyl(copper, x, -0.125, 0.153, 0.026, height + 0.38, 'y', 16)
      bulk.cyl(brass, x, height * 0.5, 0.153, 0.043, 0.087)
      bulk.cyl(iron, x, height * 0.5, 0.119, 0.032, 0.21, 'z')
      const moving = new Build(),
        pivot = group(cast, x, height * 0.5, 0.229)
      moving.hoop(0xa33623, 0, 0, 0, 0.128, 0.015, 'z', 28)
      moving.cyl(brass, 0, 0, 0.006, 0.027, 0.036, 'z', 8)
      for (let k = 0; k < 3; k++)
        moving.box(0x9d3022, 0, 0, 0, 0.253, 0.018, 0.013, 0, 0, (k * pi) / 3)
      moving.cyl(iron, 0.103, 0, 0.022, 0.019, 0.043, 'z', 8)
      moving.cyl(brass, 0.103, 0, 0.045, 0.014, 0.007, 'z', 8)
      moving.bake(pivot, body, false)
      pivot.userData.action = ['fill', 'vent', 'fireman'][valves.length]
      valves.push(pivot)
      for (let k = 0; k < 3; k++)
        bulk.cyl(k === 1 ? iron : brass, x, -0.165 + k * 0.056, 0.154, 0.038, 0.041, 'y', 10)
    }
    bulk.cyl(brass, -0.654, -0.164, 0.174, 0.05, 0.266, 'y')
    bulk.cyl(0x313731, -0.654, -0.164, 0.174, 0.056, 0.211, 'y')
    const water = object(
      cast,
      new T.BoxGeometry(0.065, 0.211, 0.016),
      new T.MeshBasicMaterial({ color: 0x66bebd }),
      -0.662,
      -0.164,
      0.225,
      false,
    )
    for (let j = 0; j < 7; j++) bulk.box(ink, -0.626, -0.255 + j * 0.03, 0.226, 0.029, 0.006, 0.007)
    for (let i = 0; i < 2; i++) {
      bulk.cyl(i ? copper : brass, -0.317, -0.264 - 0.084 * i, 0.17, 0.025, 0.741, 'x', 12)
      bulk.cyl(iron, -0.499, -0.264 - 0.084 * i, 0.17, 0.043, 0.068, 'x', 10)
    }
    bulk.bake(cast, body)
    // Cast-iron grate at the foot of the stand with a bed of live coals.
    const ember = object(
      root,
      new T.PlaneGeometry(0.696, 0.278),
      new T.MeshBasicMaterial({ color: 0xf07b24 }),
      0.023,
      -1.082,
      -0.33,
      false,
    )
    b.box(0x211d15, 0.023, -1.083, -0.353, 0.763, 0.36, 0.032)
    for (let i = -7; i <= 7; i++) b.box(iron, 0.023 + 0.046 * i, -1.082, -0.305, 0.02, 0.293, 0.026)
    for (const q of [-1, 1]) {
      b.box(iron, 0.023, -1.082 + q * 0.137, -0.301, 0.713, 0.036, 0.031)
      b.cyl(copper, q * 0.397, -1.051, -0.278, 0.026, 0.498, 'y', 12)
      b.cyl(brass, q * 0.397, -1.126, -0.278, 0.041, 0.069, 'y', 14)
      b.cyl(copper, q * 0.552, -1.04, -0.291, 0.022, 0.484, 'y', 12)
    }
    const plate = textBoard(root, t.train.series, 0.273, 0.074, {
      bg: '#53241b',
      ink: '#fbdc92',
      stroke: '#af7a33',
    })
    plate.position.set(-0.842, -0.953, -0.279)
    ember.userData.action = 'stoke'
    const update = () => {
      const heat =
        0.209 +
        t.fire * 0.855 +
        Math.cos(t.elapsed * 13.842) * 0.093 +
        Math.sin(t.elapsed * 21) * 0.065
      water.scale.y = t.water
      water.position.y = -0.2695 + 0.1055 * t.water
      const target = [
        -Math.min(t.feed * 1.5, 1) * 2.8,
        Math.min(t.exhaust * 2, 1) * 3.9,
        t.fireman ? 0 : 1.67,
      ]
      for (let i = 0; i < valves.length; i++)
        valves[i].rotation.z += (target[i] - valves[i].rotation.z) * 0.18
      ember.material.color.setRGB(heat, 0.043 + heat * 0.212, 0.017)
    }
    update.targets = [...valves, ember]
    return update
  }
  return { boiler, digital, windshield, consoleKeys, controls, values }
})()
