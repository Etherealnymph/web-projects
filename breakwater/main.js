;(() => {
  const { $, clamp, display, controls, fx } = Kit,
    { Battle, worlds, loadouts, rides } = Field
  const canvas = $('world'),
    cam = new THREE.PerspectiveCamera(76, 1, 0.065, 3000)
  let generation = 0,
    b,
    player,
    screen,
    view,
    ws,
    online = false,
    paused = false,
    ended = false,
    playing = false,
    mouse = false,
    aim = false,
    yaw = 0,
    pitch = 0,
    point = -1,
    rally = -1,
    actions = [],
    previous = 0,
    carry = 0,
    lastSend = 0
  let record = { battles: 0, wins: 0, kills: 0 }
  try {
    Object.assign(record, JSON.parse(localStorage.getItem('breakwater.score')))
  } catch {}
  function score() {
    $('stats').textContent =
      '战斗 ' + record.battles + ' 场　胜利 ' + record.wins + ' 场　击破 ' + record.kills
  }
  score()
  const select = (id, list) => list.forEach((item) => $(id).add(new Option(item.name)))
  select('map', worlds)
  select('ride', rides)
  select('role', loadouts)
  let difficulty = 1
  try {
    const previousLevel = localStorage.getItem('breakwater.level')
    if (previousLevel !== null && /^[0-3]$/.test(previousLevel)) difficulty = Number(previousLevel)
  } catch {}
  function levelUI() {
    for (const id of ['level', 'pauseLevel']) {
      const group = $(id)
      for (const [i, el] of Array.from(group.children).entries())
        el.setAttribute('aria-pressed', i === difficulty)
    }
    $('difficultyText').textContent = $('pauseLevelText').textContent = Field.levels[difficulty].hint
  }
  for (const id of ['level', 'pauseLevel'])
    Field.levels.forEach((level, i) => {
      const el = document.createElement('button')
      el.textContent = level.name
      el.onclick = () => {
        if (online || ended) return
        difficulty = i
        if (playing && paused) b.setLevel(i)
        try {
          localStorage.setItem('breakwater.level', String(i))
        } catch {}
        levelUI()
      }
      $(id).append(el)
    })
  levelUI()
  const ix = (id) => $(id).selectedIndex
  const options = () => ({
    map: ix('map'),
    ride: ix('ride'),
    role: ix('role'),
    side: ix('side'),
    rule: ix('rule'),
    level: online ? 2 : difficulty,
    night: !!ix('night'),
    tickets: +$('tickets').value,
    size: [12, 25, 50, 100][ix('size')],
  })
  function refresh() {
    $('ride').options[4].disabled = ix('map') === 2
    if (ix('map') === 2 && ix('ride') === 4) $('ride').selectedIndex = 0
    const o = options(),
      u = loadouts[o.role]
    $('mission').textContent =
      o.ride === 4
        ? '从海上接近滩头，登陆后获得 12 秒突进。'
        : o.ride === 5
          ? 'M 标记旗点，Q 从炮架逐发齐射。车载机枪负责近身掩护。'
          : worlds[o.map].desc + ' ' + (o.ride ? rides[o.ride].gun : u.gun) + ' · ' + u.skill
    $('ruleText').textContent = [
      '占据更多旗点并击破敌军，先耗尽对手兵力获胜。',
      '同时控制五面旗帜可提前获胜，也可耗尽对方兵力。',
      '击破对方单位耗损兵力，据点仅用于重生。',
    ][o.rule]
    $('summary').textContent =
      (online ? '25 × 25' : o.size + ' × ' + o.size) +
      '　' +
      (o.night ? '夜间' : '白昼') +
      '　' +
      o.tickets +
      ' 兵力'
    $('go').firstElementChild.textContent = online ? '创建或加入房间' : '进入战场'
    $('roomBox').hidden = !online
    $('difficulty').hidden = online
    $('size').disabled = online
    $('error').hidden = true
    for (const [i, el] of Array.from($('network').children).entries())
      el.setAttribute('aria-pressed', +online === i)
  }
  document.querySelectorAll('select').forEach((s) => (s.onchange = refresh))
  Array.from($('network').children).forEach(
    (el, i) =>
      (el.onclick = () => {
        online = !!i
        refresh()
      }),
  )
  const requestedRoom = new URL(location.href).searchParams.get('room')
  if (requestedRoom && /^[A-Za-z0-9-]{1,16}$/.test(requestedRoom)) {
    online = true
    $('code').value = requestedRoom.toUpperCase()
  }
  $('code').onkeydown = (e) => {
    if (e.key === 'Enter') $('go').click()
  }
  $('inviteUrl').onclick = () => $('inviteUrl').select()
  $('copyLink').onclick = async () => {
    const field = $('inviteUrl')
    field.focus()
    field.select()
    let copied = false
    try {
      await navigator.clipboard.writeText(field.value)
      copied = true
    } catch {
      try {
        copied = document.execCommand('copy')
      } catch {}
    }
    $('copyLink').textContent = copied ? '已复制' : '请手动复制'
  }
  function share() {
    $('invite').hidden = !online
    if (!online) return
    const invite = new URL(location.pathname, location.origin)
    invite.searchParams.set('room', $('code').value.toUpperCase())
    $('inviteUrl').value = invite.href
    $('copyLink').textContent = '复制链接'
    $('inviteHint').textContent = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
      ? '当前链接仅限本机。跨设备请运行 npm run lan，从终端列出的局域网地址进入。'
      : '同一网络的队友打开链接后，可选兵种并加入。联机时战斗会继续。'
  }
  // Read-only shortcuts never join a room or start a battle.
  const setups = new Map([
    ['beach', { map: 0, ride: 4, night: 1 }],
    ['carrier', { map: 1, ride: 2, night: 0 }],
    ['barrage', { map: 0, ride: 5, night: 0 }],
    ['saucer', { map: 2, ride: 3, night: 0 }],
  ])
  function preset(name) {
    if (playing || online || !setups.has(name)) return false
    for (const [id, index] of Object.entries(setups.get(name))) $(id).selectedIndex = index
    refresh()
    return true
  }
  if (!preset(location.hash.slice(1))) refresh()
  document.querySelectorAll('#presets button').forEach((button) => {
    button.onclick = () => {
      if (!preset(button.dataset.scene)) return
      $('guide').close()
      $('go').focus()
    }
  })
  window.addEventListener('hashchange', () => preset(location.hash.slice(1)))
  $('manual').onclick = $('help').onclick = () => {
    $('presets').hidden = playing || online
    $('guide').showModal()
  }
  $('extras').onclick = () => $('options').showModal()
  function release() {
    input.clear()
    mouse = aim = false
    actions = []
    if (document.pointerLockElement) document.exitPointerLock()
  }
  const input = controls(canvas, {
    lock: true,
    active: () => playing && !paused && !ended,
    fire: (f) => (mouse = f),
    look: (x, y) => {
      const factor = aim ? 0.0012 : 0.0031
      yaw += x * factor
      pitch = clamp(pitch - y * factor, -1.34, 1.28)
    },
    press: (key) => {
      if (key === 'KeyM') return chart()
      if (key === 'KeyV') return view.camera()
      if (key === 'Escape') return pause()
      if (key === 'Aim') aim = !aim
      const action = {
        KeyE: 'skill',
        KeyR: 'reload',
        KeyQ: 'barrage',
        KeyF: player.ride ? 'exit' : 'mount',
        KeyG: 'grenade',
        Jump: 'jump',
        Space: 'jump',
      }[key]
      if (action) {
        actions.push(action)
        if (action === 'mount' && !player.landing && !player.drop)
          view.say('靠近 18 米内的友军坦克或炮车可接管驾驶')
        if (action === 'barrage' && player.support > 0)
          view.say('齐射装填中 · ' + Math.ceil(player.support) + ' 秒')
        if (action === 'skill' && player.skill > 0)
          view.say('技能冷却中 · ' + Math.ceil(player.skill) + ' 秒')
      }
    },
  })
  function ready(model, id) {
    $('deploy').inert = false
    b = model
    player = b.units[id]
    screen ??= display(canvas, cam)
    if (!screen) {
      quit()
      return
    }
    screen.resize()
    view = BattleView(b, id, cam, screen)
    $('go').disabled = false
    $('home').hidden = true
    $('hud').hidden = false
    playing = true
    paused = ended = false
    previous = performance.now()
    carry = 0
    yaw = player.yaw
    pitch = player.pitch
    point = -1
    rally = -1
    view.say(
      (online ? '房间 ' + $('code').value + ' · ' : '') +
        (player.team ? '红军' : '蓝军') +
        ' · ' +
        worlds[b.opts.map].name +
        ' · ' +
        (player.landing ? 'W 加速抢滩' : player.ride ? '掩护地面部队' : '占领旗点'),
      4,
    )
    canvas.focus()
    const idLoop = ++generation
    requestAnimationFrame((t) => loop(t, idLoop))
  }
  function fail(msg) {
    $('error').hidden = false
    $('error').textContent = msg
    $('go').disabled = false
  }
  function start() {
    $('error').hidden = true
    if (!online) {
      $('go').disabled = true
      const battle = new Battle(options()),
        p = battle.human(ix('side'), ix('role'), ix('ride'))
      ready(battle, p.id)
      return
    }
    if (!/^https?:$/.test(location.protocol))
      return fail(
        '联机请先在 breakwater 目录运行 npm ci 和 npm start，再打开 http://127.0.0.1:8194。单机可直接进入。',
      )
    if (!/^[A-Za-z0-9-]{1,16}$/.test($('code').value))
      return fail('房间号可使用 1 至 16 位字母、数字和短横线。')
    $('go').disabled = true
    const socket = new WebSocket(
      (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/room',
    )
    ws = socket
    let info = null,
      reason = ''
    const join = { type: 'join', code: $('code').value, options: options() }
    $('deploy').inert = true
    $('go').firstElementChild.textContent = '正在连接房间…'
    const guard = setTimeout(() => {
      if (!playing) socket.close()
    }, 7000)
    socket.onopen = () => socket.send(JSON.stringify(join))
    socket.onmessage = (e) => {
      if (socket !== ws) return
      const data = JSON.parse(e.data)
      if (data.type === 'error') reason = data.error
      else if (data.type === 'welcome') {
        info = data
        $('code').value = data.key
        online = true
      } else if (data.type === 'state' && info) {
        if (!playing) {
          clearTimeout(guard)
          const model = new Battle(info.options)
          Wire.receive(model, data)
          ready(model, info.id)
        } else {
          const wasDead = player.hp <= 0
          Wire.receive(b, data)
          if (wasDead && player.hp > 0) {
            pitch = player.pitch
            yaw = player.yaw
          }
        }
      }
    }
    socket.onclose = () => {
      clearTimeout(guard)
      if (socket !== ws) return
      quit()
      fail(reason || '未连接到房间服务。请从 npm start 启动的地址进入，静态托管只支持单机。')
    }
  }
  $('go').onclick = start
  function pause() {
    if (!playing || paused || ended) return
    paused = true
    release()
    $('menuTitle').textContent = online ? '战斗仍在继续' : '战术暂停'
    $('result').textContent =
      worlds[b.opts.map].name +
      ' · ' +
      (player.team ? '红军' : '蓝军') +
      ' · ' +
      player.kills +
      ' 击破 / ' +
      player.deaths +
      ' 阵亡 / ' +
      player.points +
      ' 分'
    $('again').hidden = online
    $('inGameLevel').hidden = online
    share()
    $('resume').hidden = false
    $('menu').showModal()
  }
  function resume() {
    if (ended) return
    $('menu').close()
    paused = false
    previous = performance.now()
    canvas.focus()
  }
  function quit() {
    $('deploy').inert = false
    playing = false
    paused = false
    ended = false
    release()
    if (ws) {
      const s = ws
      ws = null
      s.close()
    }
    document.querySelectorAll('dialog[open]').forEach((d) => d.close())
    view?.destroy()
    view = null
    $('hud').hidden = true
    $('home').hidden = false
    $('go').disabled = false
    score()
    refresh()
  }
  function finish() {
    ended = true
    paused = true
    release()
    const won = b.winner === player.team
    record.battles++
    record.kills += player.kills
    if (won) record.wins++
    try {
      localStorage.setItem('breakwater.score', JSON.stringify(record))
    } catch {}
    $('tactics').close()
    $('inGameLevel').hidden = true
    $('menuTitle').textContent = won ? '战斗胜利' : '战斗失利'
    $('result').textContent =
      '蓝军 ' +
      Math.ceil(b.scores[0]) +
      ' · 红军 ' +
      Math.ceil(b.scores[1]) +
      '　' +
      player.kills +
      ' 击破 / ' +
      player.deaths +
      ' 阵亡 / ' +
      player.points +
      ' 分'
    $('invite').hidden = true
    $('resume').hidden = true
    $('again').hidden = online
    if (!$('menu').open) $('menu').showModal()
  }
  $('pause').onclick = pause
  $('resume').onclick = resume
  $('quit').onclick = quit
  $('again').onclick = () => {
    quit()
    start()
  }
  $('menu').oncancel = (e) => {
    e.preventDefault()
    if (!ended) resume()
    else quit()
  }
  addEventListener('blur', () => {
    if (playing && !paused && !online) pause()
  })
  let updateAt = 0
  function reportFront() {
    const teams = [0, 1].map((side) => b.units.filter((u) => u.team === side))
    const mine = teams[player.team]
      .slice()
      .sort((a, c) => c.points - a.points || c.kills - a.kills || a.id - c.id)
    $('warStats').innerHTML = teams
      .map(
        (team, i) =>
          '<div>' +
          ['蓝军', '红军'][i] +
          '<b>' +
          Math.ceil(b.scores[i]) +
          '</b><small>' +
          team.filter((u) => u.hp > 0).length +
          ' 在场 · ' +
          team.filter((u) => u.human).length +
          ' 玩家</small></div>',
      )
      .join('')
    const flags = b.points.map((p) => {
      const label = 'ABCDE'[p.i] + '  ' + p.name,
        color = p.control >= 0 ? '#54c5fa' : '#ff8b77'
      const status = p.owner < 0 ? '争夺中' : p.owner === player.team ? '友方' : '敌方'
      const option = $('rally').options[p.i + 1]
      option.disabled = p.owner !== player.team
      option.textContent = label + (option.disabled ? ' · 不可用' : '')
      return (
        '<div><span>' +
        label +
        '</span><i><b style="background:' +
        color +
        ';width:' +
        Math.round(100 * Math.abs(p.control)) +
        '%"></b></i><span>' +
        status +
        '</span></div>'
      )
    })
    $('flagStatus').innerHTML = flags.join('')
    $('personal').textContent =
      (player.team ? '红军' : '蓝军') +
      ' · ' +
      loadouts[player.role].name +
      '　队内第 ' +
      (mine.indexOf(player) + 1) +
      ' / ' +
      mine.length +
      ' 名　' +
      player.points +
      ' 分　' +
      player.kills +
      ' 击破　' +
      player.deaths +
      ' 阵亡'
    updateAt = b.time + 0.4
  }
  $('rally').onchange = () => {
    rally = Number($('rally').value)
  }
  function chart() {
    paused = true
    release()
    view.map()
    $('targets').replaceChildren(
      ...b.points.map((p) => {
        const button = document.createElement('button')
        button.textContent = 'ABCDE'[p.i]
        button.title = p.name
        button.setAttribute('aria-pressed', p.i === point)
        button.onclick = () => choose(p.i)
        return button
      }),
    )
    $('rally').replaceChildren(
      new Option('自动 · 最前方的友军据点', '-1'),
      ...b.points.map((p) => new Option(p.name, String(p.i))),
    )
    $('rally').value = String(rally)
    reportFront()
    $('tactics').showModal()
  }
  function choose(i) {
    point = i === point ? -1 : i
    player.orders = point
    view.say(point < 0 ? '已取消标记' : '集结目标 · ' + b.points[point].name)
    $('tactics').close()
  }
  $('atlas').onclick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const target = {
      x: ((e.clientX - rect.x) / rect.width) * 2400 - 1200,
      z: ((e.clientY - rect.y) / rect.height) * 2400 - 1200,
    }
    const f = [...b.points].sort((a, b) => Field.distance(a, target) - Field.distance(b, target))[0]
    if (Field.distance(f, target) < 180) choose(f.i)
  }
  $('tactics').onclose = () => {
    if (!ended) {
      paused = false
      previous = performance.now()
    }
  }
  $('chart').onclick = chart
  function loop(now, idLoop) {
    if (!playing || idLoop !== generation) return
    const raw = Math.max(0.0001, (now - previous) / 1000),
      dt = Math.min(0.1, raw)
    previous = now
    if ((!paused || online) && !ended) {
      const { axis, has, stick } = input
      yaw += dt * axis('ArrowRight', 'ArrowLeft') * 1.84
      pitch = clamp(pitch + dt * axis('ArrowUp', 'ArrowDown') * 1.23, -1.34, 1.28)
      const f = axis('KeyW', 'KeyS') - stick.y,
        s = axis('KeyD', 'KeyA') + stick.x
      const order = {
        type: 'input',
        f,
        s,
        yaw,
        pitch,
        point,
        rally,
        actions,
        fast: has('ShiftLeft'),
        aim,
        fire: !paused && (mouse || (has('Space') && player.ride) || has('Fire') || has('Enter')),
      }
      if (online) {
        if (player.ride === 2) yaw += dt * s * 0.95
        if (now - lastSend > 28 && ws.readyState === 1) {
          ws.send(JSON.stringify(order))
          actions = []
          lastSend = now
        }
      } else {
        carry += dt
        const dead = player.hp <= 0
        while (carry >= 1 / 60) {
          b.step(1 / 60, { [player.id]: order })
          order.actions = actions = []
          carry -= 1 / 60
          if (player.ride === 2) {
            order.yaw = yaw = player.yaw
          }
        }
        if (dead && player.hp > 0) {
          pitch = player.pitch
          yaw = player.yaw
        }
      }
      if ($('tactics').open && b.time >= updateAt) reportFront()
      screen.frame(raw)
      view.draw(dt, aim, yaw, pitch, online)
      if (b.winner >= 0) finish()
    }
    if (playing && !ended) requestAnimationFrame((t) => loop(t, idLoop))
  }
})()
