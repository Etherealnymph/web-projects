/* Interior cameras occupy real moving cars. The locomotive cab has separate
   linkage, live dials and a swept windshield. The coach looks out over the
   current platform or landscape. No image of a view is used as a backdrop. */
window.OnBoard = (() => {
  const { T, pi, vec, group, add, object, Build, body, lit, textBoard } = Forge
  const { clamp, mix, clock } = Rail
  const ink = 0x111d21,
    brass = 0xc6995a,
    steel = 0x87989d,
    red = 0xc83b28,
    linen = 0xeedeb9,
    sides = [-1, 1]
  function display(parent, width, height, W, H) {
    const image = document.createElement('canvas')
    image.width = W
    image.height = H
    const map = new T.CanvasTexture(image)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const panel = object(
      parent,
      new T.PlaneGeometry(width, height),
      new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false }),
      0,
      0,
      0,
      false,
    )
    const g = image.getContext('2d', { willReadFrequently: true })
    const text = (str, x, y, sz, col, weight = 600, alignment = 'center') => {
      g.fillStyle = col
      g.textAlign = alignment
      g.textBaseline = 'middle'
      g.font = weight + ' ' + sz + 'px "Segoe UI","Microsoft YaHei",sans-serif'
      g.fillText(str, x, y)
    }
    return { panel, g, text, map }
  }
  function dial(parent, b, x, y, r, name, max, count, classic) {
    const rim = classic ? brass : 0x45575d
    b.cyl(ink, x, y, 0, r * 1.17, 0.063, 'z', 36)
    b.hoop(rim, x, y, 0.036, r * 1.05, 0.012, 'z', 40)
    const { panel, g, text } = display(parent, r * 2.035, r * 2.035, 384, 384)
    panel.position.set(x, y, 0.039)
    g.translate(192, 192)
    const bg = classic ? '#f0ddaf' : '#0e1e26',
      main = classic ? '#231a15' : '#eaf7fa'
    g.fillStyle = bg
    g.beginPath()
    g.arc(0, 0, 190, 0, 2 * pi)
    g.fill()
    for (let i = 0; i <= count * 5; i++) {
      const m = i / (count * 5)
      const col = m > 0.87 ? '#e84b3a' : main
      g.save()
      g.rotate((m * 1.5 - 0.75) * pi)
      g.fillStyle = col
      g.fillRect(-2.5, -178, 5, i % 5 === 0 ? 26 : 12)
      g.restore()
      if (i % 5 === 0) {
        const a = (m * 1.5 - 0.75) * pi
        text(
          m === 0 ? '0' : String(Math.round(m * max)),
          Math.sin(a) * 125,
          -Math.cos(a) * 125,
          count > 10 ? 20 : 24,
          col,
          600,
        )
      }
    }
    text(name, 0, 72, 24, main)
    text(
      name === 'bar'
        ? '制动管'
        : name === 'km/h'
          ? '速度表'
          : name === 'kN'
            ? '牵引力'
            : '锅炉压力',
      0,
      107,
      15,
      main,
    )
    const hand = group(parent, x, y, 0.05)
    const arm = new Build()
    arm.box(red, 0, r * 0.36, 0, 0.007, r * 1.05, 0.004)
    arm.cyl(rim, 0, 0, 0, 0.016, 0.013, 'z', 16)
    arm.cyl(ink, 0, 0, 0.009, 0.009, 0.008, 'z')
    arm.bake(hand, lit, false)
    return (value) => {
      hand.rotation.z = pi * (0.75 - 1.5 * clamp(value / max, 0, 1))
    }
  }
  function steamBody(root) {
    // Offset to starboard from the driver's seat, with a sightline down
    // the nearside running board to the signals and the sky beyond.
    const b = new Build(),
      x = 1.094
    b.cyl(0x242928, x, -0.73, -5.974, 0.89, 9.415, 'z', 40)
    for (let i = 0; i < 7; i++) {
      const z = -2 - i * 1.275
      b.hoop(i === 5 ? brass : 0x343e3f, x, -0.73, z, 0.893, 0.033, 'z', 36)
      b.cyl(steel, x - 0.98, -0.51, z, 0.025, 0.28, 'x', 8)
    }
    b.cyl(brass, x - 1.092, -0.51, -5.866, 0.032, 8.877, 'z', 10)
    b.box(0x272d2b, x - 1.23, -1.301, -5.742, 0.651, 0.137, 9.994)
    b.cyl(ink, x, 0.38, -9.9, 0.33, 1.31, 'y', 26, 1.45)
    b.cyl(0x323838, x, 1.036, -9.9, 0.558, 0.131, 'y', 24)
    for (const z of [-3.76, -6.5]) {
      b.cyl(ink, x, 0.149, z, 0.531, 0.574, 'y', 24)
      b.cyl(0x393d38, x, 0.442, z, 0.51, 0.113, 'y', 24, 0.8)
      b.cyl(brass, x, 0.01, z, 0.545, 0.045, 'y', 24)
    }
    b.cyl(brass, x - 0.45, 0.199, -3.98, 0.044, 3.82, 'z')
    b.cyl(brass, x - 0.45, 0.357, -4, 0.059, 0.311)
    b.cyl(brass, x - 0.45, 0.519, -4, 0.105, 0.038)
    b.bake(root, body)
  }
  function cab(scene, trip) {
    const root = group(scene),
      b = new Build(),
      lights = new Build()
    const steam = trip.train.type === 'steam',
      classic = steam || trip.train.type === 'diesel'
    const frame = classic ? 0x2a3e36 : 0x446074,
      trim = classic ? brass : steel,
      plastic = classic ? 0x38443e : 0x354958
    const z = -1.257,
      h = 0.91
    const modern = trip.train.type === 'emu' || trip.train.shape === 'green'
    const main = body.clone()
    main.shininess = 17
    if (steam) steamBody(root)
    const stoke = steam ? Instruments.boiler(root, trip, b, lights, display) : null
    const wipe = Instruments.windshield(root, trip, z)
    const keyboard = Instruments.consoleKeys(root, trip, b, classic)
    if (modern) {
      for (const q of sides) {
        b.box(0x314155, q * 0.841, 0.581, -1.078, 1.317, 0.125, 0.094, -0.21)
        b.box(0x96a8af, q * 0.841, 0.514, -1.053, 1.309, 0.011, 0.054)
        lights.box(0xbce1ef, q * 0.841, 0.517, -1.025, 1.161, 0.015, 0.008)
        b.box(ink, q * 1.274, -0.549, -0.906, 0.205, 0.446, 0.216, -0.368)
        for (let i = 0; i < 10; i++)
          b.box(
            0x3a5764,
            q * 1.273,
            -0.444 - 0.022 * i,
            -0.816 + 0.008 * i,
            0.156,
            0.012,
            0.029,
            -0.368,
          )
      }
    }
    for (const i of sides) {
      const x = i * 1.49
      b.box(frame, x, 0.04, z, 0.151, 2.061, 0.161)
      b.box(ink, x - i * 0.077, 0.04, z + 0.039, 0.033, 1.945, 0.088)
      b.box(steel, x - i * 0.066, 0.048, z + 0.088, 0.016, 2.021, 0.015)
      b.box(frame, x, -0.977, 0.324, 0.061, 1.015, 3.536)
      b.box(frame, x, h + 0.16, 0.246, 0.11, 0.313, 3.515)
      for (const s of [-0.229, 1.064]) {
        b.box(frame, x, 0.104, s, 0.128, 2.153, 0.085)
        b.cyl(trim, x - i * 0.087, 0.107, s, 0.026, 1.367)
      }
      b.box(ink, x, -0.492, 0.279, 0.181, 0.085, 3.132)
      b.cyl(trim, x - i * 0.076, -0.413, 0.253, 0.017, 3.118, 'z')
      b.box(ink, x - i * 0.164, 0.517, z + 0.066, 0.142, 0.417, 0.09)
      for (let j = 0; j < 5; j++)
        b.cyl(trim, x - i * 0.022, -0.412 + j * 0.294, z + 0.091, 0.018, 0.016, 'z', 8)
    }
    // Header, rubber gaskets, visor and fastening screws.
    b.box(frame, 0, h + 0.15, z, 3.22, 0.545, 0.23)
    b.box(ink, 0, h - 0.114, z + 0.056, 3.03, 0.046, 0.177)
    b.box(ink, 0, h + 0.236, 0.224, 3.36, 0.167, 3.414)
    b.box(trim, 0, h - 0.008, z + 0.134, 3.09, 0.018, 0.021)
    for (let i = -8; i <= 8; i++) b.cyl(steel, i * 0.18, h + 0.018, z + 0.125, 0.011, 0.02, 'z', 8)
    for (const i of sides) {
      b.box(plastic, i * 0.771, h - 0.143, z + 0.178, 1.209, 0.134, 0.083, -0.19)
      b.box(ink, i * 0.769, h - 0.198, z + 0.205, 1.217, 0.024, 0.062)
    }
    const sidePost = steam ? 0.606 : 0.931
    b.box(frame, sidePost, 0.09, z, 0.067, 1.55, 0.087)
    b.box(ink, sidePost, 0.09, z + 0.046, 0.034, 1.561, 0.019)
    const consoleY = -0.696
    b.box(frame, 0, -1.12, z, 3.222, 1.491, 0.254)
    b.box(ink, 0, -0.448, z + 0.042, 3.176, 0.116, 0.156)
    b.box(0x263635, 0, -1.092, -0.843, 3.19, 0.557, 0.845)
    b.box(plastic, 0, -0.804, -0.811, 3.044, 0.046, 0.858)
    b.box(ink, 0, -0.787, -0.34, 3.149, 0.077, 0.079)
    b.box(trim, 0, -0.777, -0.384, 3, 0.014, 0.016)
    const dash = group(root, 0, consoleY + 0.142, -0.965)
    dash.rotation.x = -0.33
    const board = new Build()
    board.box(ink, 0, 0, -0.069, 2.23, 0.444, 0.157)
    board.box(plastic, 0, 0.003, 0.005, 2.162, 0.412, 0.027)
    board.box(trim, 0, 0.217, -0.004, 2.181, 0.013, 0.103)
    board.box(ink, 0, 0.249, -0.005, 2.24, 0.033, 0.243)
    for (const i of sides) {
      for (let j = -4; j <= 4; j++) board.cyl(trim, j * 0.26, 0.19 * i, 0.023, 0.008, 0.014, 'z', 8)
    }
    const dmi = modern ? Instruments.digital(root, dash, board, trip, display) : null
    const speed = modern
      ? null
      : dial(
          dash,
          board,
          -0.242,
          0,
          0.153,
          'km/h',
          Math.ceil(trip.top / 40) * 40,
          Math.ceil(trip.top / 40) * 2,
          classic,
        )
    const air = modern ? null : dial(dash, board, -0.597, 0.016, 0.116, 'bar', 10, 10, classic)
    const drive = modern
      ? null
      : dial(dash, board, 0.75, 0.005, 0.134, steam ? 'kg/cm²' : 'kN', steam ? 16 : 200, 8, classic)
    const screen = modern ? null : display(dash, 0.512, 0.25, 640, 300)
    if (!modern) {
      board.box(ink, 0.245, 0.016, 0.041, 0.561, 0.301, 0.051)
      board.box(steel, 0.245, 0.016, 0.065, 0.532, 0.271, 0.011)
      screen.panel.position.set(0.245, 0.016, 0.076)
      const label = textBoard(dash, trip.train.code, 0.246, 0.069, {
        bg: '#7a2816',
        ink: '#ffeabc',
        stroke: '#eec888',
      })
      label.position.set(-0.902, 0.075, 0.028)
      const grid = textBoard(dash, steam ? '锅炉压力' : '牵引力', 0.191, 0.041, {
        bg: '#172326',
        ink: '#f4deaf',
        size: 0.811,
      })
      grid.position.set(0.751, -0.154, 0.047)
      for (let i = 0; i < 3; i++) {
        board.cyl(ink, -0.981 + 0.077 * i, -0.065, 0.019, 0.033, 0.039, 'z', 16)
        board.cyl(
          [0x36634f, 0xa38037, 0x964431][i],
          -0.981 + 0.077 * i,
          -0.065,
          0.04,
          0.027,
          0.026,
          'z',
          16,
        )
      }
    }
    board.bake(dash, main, false)
    // The wider desk view steps back from the windscreen. Close the
    // footwell and roof all the way to the rear partition on tall screens.
    b.box(frame, 0, -1.415, 0.89, 3.08, 0.082, 4.25)
    b.box(ink, 0, -1.364, 0.729, 2.25, 0.033, 1.98)
    for (let k = 0; k < 19; k++) b.box(plastic, 0, -1.341, -0.153 + k * 0.093, 2.17, 0.021, 0.065)
    b.box(plastic, 0, -1.069, -0.407, 2.93, 0.513, 0.106)
    for (const q of sides) {
      for (let k = 0; k < 6; k++)
        b.box(ink, q * 0.824, -0.963 - 0.032 * k, -0.349, 0.626, 0.019, 0.012)
      b.box(trim, q * 0.804, -1.347, 0.158, 0.442, 0.05, 0.21)
      b.box(ink, q * 0.804, -1.318, 0.157, 0.411, 0.032, 0.164)
      b.box(plastic, q * 1.504, 0.103, 2.134, 0.087, 2.912, 1.606)
    }
    b.box(plastic, 0, 1.032, 0.96, 3.22, 0.077, 4.25)
    for (let k = 0; k < 9; k++) b.box(frame, 0, 0.986, -0.641 + 0.349 * k, 3.074, 0.077, 0.05)
    for (const q of sides) {
      b.box(steel, 0.749 * q, 0.962, 0.303, 0.115, 0.031, 1.64)
      lights.box(0xffdc89, 0.749 * q, 0.939, 0.303, 0.056, 0.023, 1.516)
    }
    // A single signed controller in the physical cab too. This remains in
    // clean, photo and director shots when the fitted controls are stowed.
    const handle = group(root, 0.898, -0.745, -0.606)
    const grip = new Build()
    for (const q of sides) {
      b.cyl(trim, 0.898 + q * 0.056, -0.748, -0.606, 0.111, 0.023, 'x', 24)
      b.cyl(ink, 0.898 + q * 0.078, -0.748, -0.606, 0.093, 0.026, 'x', 24)
      grip.cyl(trim, q * 0.094, 0.227, 0, 0.052, 0.014, 'x', 24)
      grip.cyl(ink, q * 0.106, 0.227, 0, 0.048, 0.014, 'x', 24)
      for (let i = 0; i < 5; i++)
        grip.cyl(0x192329, q * (0.061 + 0.006 * i), 0.227, 0, 0.0505, 0.004, 'x', 24)
    }
    b.cyl(ink, 0.898, -0.748, -0.606, 0.117, 0.092, 'x', 24)
    grip.cyl(trim, 0, 0.139, 0, 0.019, 0.194, 'y', 16)
    grip.cyl(ink, 0, 0.227, 0, 0.049, 0.19, 'x', 24)
    grip.box(0xffc260, 0, 0.269, 0.024, 0.09, 0.007, 0.018, -0.526)
    grip.bake(handle, main, false)
    // Radio handset, cradle, perforated speaker and a coiled lead.
    b.box(ink, -0.889, -0.732, -0.588, 0.321, 0.074, 0.217)
    b.box(trim, -0.889, -0.693, -0.588, 0.296, 0.009, 0.191)
    b.box(0x293135, -0.889, -0.684, -0.588, 0.271, 0.017, 0.164)
    b.cyl(0x242a2c, -0.887, -0.595, -0.572, 0.037, 0.191, 'x', 16)
    for (const q of sides) {
      b.box(ink, -0.887 + q * 0.103, -0.611, -0.572, 0.062, 0.103, 0.126)
      b.box(0x434e55, -0.887 + q * 0.106, -0.667, -0.577, 0.079, 0.035, 0.128)
    }
    for (let j = 0; j < 17; j++) {
      b.hoop(
        ink,
        -0.738 + j * 0.0064,
        -0.667 - 0.0041 * j,
        -0.531 + j * 0.004,
        0.019,
        0.0039,
        'x',
        8,
      )
    }
    const pivot = group(root, -0.197, -0.395, z + 0.091)
    const blade = new Build()
    blade.pipe(ink, vec(), vec(0.012, 0.627, 0), 0.013)
    blade.pipe(ink, vec(0.012, 0.627, 0), vec(-0.04, 0.755, 0), 0.012)
    blade.box(ink, -0.041, 0.755, 0, 0.026, 0.711, 0.018)
    blade.box(steel, -0.041, 0.755, 0.011, 0.011, 0.386, 0.011)
    blade.bake(pivot, body, false)
    b.cyl(ink, -0.197, -0.395, z + 0.091, 0.056, 0.119, 'z')
    b.bake(root, main, false)
    lights.bake(root, lit, false)
    let key = ''
    return {
      root,
      handle,
      switches: keyboard,
      boiler: stoke?.targets || [],
      update(flip, calm, panel) {
        dash.visible = keyboard.root.visible = !panel
        handle.visible = !panel
        const kph = trip.v * 3.6,
          limit = trip.limit
        if (trip.cabLight) main.emissive.setRGB(0.17, 0.129, 0.075)
        else main.emissive.setRGB(0.006, 0.012, 0.016)
        keyboard.update()
        stoke?.()
        wipe(pivot)
        handle.rotation.x =
          -0.795 * (trip.emergency ? -1 : trip.auto ? trip.power - trip.brake : trip.effort / 8)
        if (panel) return
        if (modern) {
          dmi(kph, limit)
          return
        }
        speed(kph)
        air(5 - trip.brake * 3.2)
        drive(steam ? trip.pressure : trip.power * 193)
        const str = [
          Math.round(kph),
          limit,
          clock(trip.hour),
          trip.goal,
          trip.phase,
          trip.auto,
          Math.round(trip.remaining / 5),
        ].join()
        if (key === str) return
        key = str
        const { g, text, map } = screen
        g.fillStyle = '#0b1d20'
        g.fillRect(0, 0, 640, 300)
        g.fillStyle = '#8ed3bf'
        g.fillRect(22, 200, 600, 3)
        g.fillStyle = '#183d41'
        g.fillRect(0, 0, 640, 64)
        text(
          trip.auto ? '自动控制' : trip.holdSpeed ? '手动 · 定速' : '手动控制',
          28,
          32,
          34,
          '#95e0d2',
          700,
          'left',
        )
        text(clock(trip.hour), 613, 30, 38, '#e3ffef', 600, 'right')
        text(Math.round(kph), 130, 127, 96, kph > limit + 1 ? '#ff7a53' : '#f2c866')
        text('km/h', 228, 146, 35, '#a0c3c2', 600, 'left')
        text('限速  ' + limit, 595, 126, 44, '#e3e3cc', 600, 'right')
        text(
          trip.open ? trip.location + '  ·  ' + trip.phase : '下一站  ' + trip.goal,
          28,
          246,
          38,
          '#faf3df',
          600,
          'left',
        )
        if (!trip.open)
          text(
            Math.max(0, Math.round(trip.remaining / 5) * 5) + ' m',
            604,
            246,
            38,
            '#b4ffd3',
            600,
            'right',
          )
        map.needsUpdate = true
      },
    }
  }
  function coach(scene, trip) {
    const root = group(scene),
      b = new Build()
    const vintage = trip.train.type === 'steam' || trip.train.type === 'diesel'
    const wood = vintage ? 0x89522d : 0xac8560,
      edge = vintage ? 0x452c23 : 0x7c8180
    const interior = CoachRoom(root, trip, display)
    const z = -1.126
    b.box(wood, 0, -0.521, -0.766, 1.37, 0.066, 0.716, -0.025)
    b.box(edge, 0, -0.581, -0.415, 1.371, 0.065, 0.042)
    for (let j = 0; j < 14; j++) {
      b.box(
        j % 2 ? edge : 0x966749,
        0,
        -0.488 + (0.67 - j / 11) * 0.013,
        -0.464 - j * 0.045,
        1.319,
        0.003,
        0.003,
      )
    }
    // Enamel cup, tea, spoon and a printed ticket on the fold-out table.
    const x = 0.377,
      u = -0.758
    b.cyl(0xffffff, x, -0.476, u, 0.118, 0.019, 'y', 30)
    b.cyl(0xe9e3c9, x, -0.396, u, 0.071, 0.156, 'y', 32, 1.21)
    b.hoop(0x294c63, x, -0.311, u, 0.089, 0.009, 'y', 36)
    b.cyl(0x995b23, x, -0.312, u, 0.083, 0.009, 'y', 32)
    b.hoop(0xf3dfbb, x + 0.093, -0.382, u, 0.05, 0.012, 'z', 16)
    b.hoop(0x3a796e, x, -0.367, u, 0.081, 0.006, 'y', 36)
    b.pipe(steel, vec(x - 0.042, -0.357, u), vec(x - 0.133, -0.245, u - 0.045), 0.005)
    b.box(0x24423c, -0.34, -0.471, -0.736, 0.449, 0.032, 0.289, 0, -0.2)
    b.box(linen, -0.34, -0.461, -0.737, 0.437, 0.019, 0.278, 0, -0.2)
    b.box(0x2b4c41, -0.339, -0.447, -0.736, 0.446, 0.011, 0.285, 0, -0.2)
    const { panel, g, text, map } = display(root, 0.391, 0.219, 600, 320)
    panel.rotation.x = -pi * 0.5
    panel.rotation.z = -0.257
    panel.position.set(-0.276, -0.437, -0.71)

    b.bake(root, interior.base, false)
    let last = ''
    return {
      root,
      ...interior,
      ticket: panel,
      update(flip, calm) {
        interior.update(flip, calm)
        const key = trip.location + '|' + trip.goal
        if (key === last) return
        last = key
        g.fillStyle = '#f6e0b3'
        g.fillRect(0, 0, 600, 320)
        g.fillStyle = '#8b4335'
        g.fillRect(0, 0, 600, 68)
        g.fillRect(25, 216, 550, 3)
        text('云岫列车  ·  RAILVISTA', 300, 34, 35, '#fff5d7', 700)
        text(
          trip.location + '   →   ' + trip.goal,
          300,
          143,
          Math.min(53, 485 / (trip.location.length + trip.goal.length + 2)),
          '#452819',
          700,
        )
        text(trip.train.code, 34, 268, 37, '#9f392d', 700, 'left')
        text(trip.route.name, 556, 268, 36, '#492620', 700, 'right')
        map.needsUpdate = true
      },
    }
  }
  return { cab, coach }
})()
