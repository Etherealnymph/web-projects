// Optional trusted-LAN host. Only serves files used by the game.
const { WebSocketServer, WebSocket } = require('ws')
const http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path')
const { Battle, sanitize } = require('./battle.js'),
  { packet } = require('./wire.js')
const content = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  webp: 'image/webp',
  ico: 'image/x-icon',
  svg: 'image/svg+xml',
}
function host() {
  const rooms = new Map(),
    server = http.createServer((req, res) => {
      const url = req.url.split('?')[0],
        file = url === '/' ? '/index.html' : url
      if (req.method !== 'GET' || !/^\/(?:assets\/)?[\w.-]+\.(html|js|css|webp|svg|ico)$/.test(file)) {
        res.writeHead(404)
        res.end()
        return
      }
      fs.readFile(path.join(__dirname, file), (err, buf) => {
        if (err) {
          res.writeHead(404)
          res.end()
          return
        }
        res.writeHead(200, {
          'Content-Type': content[file.split('.').pop()],
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'no-store',
        })
        res.end(buf)
      })
    })
  const wss = new WebSocketServer({ server, path: '/room', maxPayload: 2048, perMessageDeflate: false })
  const say = (s, d) => s.readyState === WebSocket.OPEN && s.send(JSON.stringify(d))
  wss.on('connection', (s, req) => {
    if (
      req.headers.origin &&
      !['http://' + req.headers.host, 'https://' + req.headers.host].includes(req.headers.origin)
    ) {
      s.close(1008)
      return
    }
    let room, id, key
    const timeout = setTimeout(() => {
      if (!room) s.close()
    }, 8000)
    const reject = (error) => {
      say(s, { type: 'error', error })
      s.close()
    }
    s.on('message', (data) => {
      let v
      try {
        v = JSON.parse(data)
      } catch {
        return
      }
      if (!v || typeof v !== 'object') return
      if (!room) {
        if (v.type !== 'join' || typeof v.code !== 'string' || !/^[a-zA-Z0-9-]{1,16}$/.test(v.code))
          return reject('请输入 1 至 16 位字母、数字或短横线。')
        key = v.code.toUpperCase()
        const opts = sanitize(v.options)
        if (!rooms.has(key)) {
          if (rooms.size >= 12) return reject('房间已满，请稍后再试。')
          rooms.set(key, {
            battle: new Battle({ ...opts, size: 25, level: 2 }),
            clients: new Map(),
            inputs: {},
          })
        }
        const target = rooms.get(key)
        if (target.battle.winner >= 0) return reject('这场战斗已结束，请换一个房间号。')
        const open = target.battle.units.filter((u) => !u.human)
        if (!open.length) return reject('此房间已有 50 名玩家。')
        const blue = open.filter((u) => u.team === 0).length,
          red = open.length - blue
        const side = blue === red ? opts.side : blue > red ? 0 : 1
        id = open.find((u) => u.team === side).id
        room = target
        room.battle.human(id, opts.role, opts.ride)
        room.clients.set(id, s)
        room.inputs[id] = { actions: [] }
        clearTimeout(timeout)
        say(s, { type: 'welcome', options: room.battle.opts, id, key })
      } else if (v.type === 'input') {
        const prev = room.inputs[id]
        const actions = Array.isArray(v.actions)
          ? v.actions.filter((k) =>
              ['skill', 'reload', 'barrage', 'exit', 'mount', 'grenade', 'jump'].includes(k),
            )
          : []
        room.inputs[id] = {
          f: Number(v.f) || 0,
          s: Number(v.s) || 0,
          yaw: v.yaw,
          pitch: v.pitch,
          point: v.point,
          rally: v.rally,
          fire: !!v.fire,
          aim: !!v.aim,
          fast: !!v.fast,
          actions: [...prev.actions, ...actions].slice(0, 6),
          until: room.battle.time + 0.45,
        }
      }
    })
    s.on('error', () => s.terminate())
    s.on('close', () => {
      clearTimeout(timeout)
      if (!room) return
      room.clients.delete(id)
      delete room.inputs[id]
      room.battle.units[id].human = false
      if (!room.clients.size) rooms.delete(key)
    })
  })
  let tick = 0
  const timer = setInterval(() => {
    tick++
    for (const room of rooms.values()) {
      const b = room.battle
      if (room.done) continue
      for (const [id, o] of Object.entries(room.inputs))
        if (o.until < b.time) room.inputs[id] = { actions: [] }
      b.step(1 / 30, room.inputs)
      for (const o of Object.values(room.inputs)) o.actions = []
      if (tick % 2 === 0 || b.winner >= 0) {
        const msg = JSON.stringify(packet(b))
        for (const s of room.clients.values())
          if (s.readyState === WebSocket.OPEN) {
            if (s.bufferedAmount > 524288) s.terminate()
            else s.send(msg)
          }
        if (b.winner >= 0) room.done = true
      }
    }
  }, 1000 / 30)
  server.on('close', () => {
    clearInterval(timer)
    wss.close()
  })
  return { server, rooms }
}
module.exports = { host }
if (require.main === module) {
  const port = Number(process.env.PORT || 8194),
    address = process.argv.includes('--lan') ? '0.0.0.0' : process.env.HOST || '127.0.0.1'
  const { server } = host()
  server.listen(port, address, () => {
    const endpoint = (ip) => 'http://' + ip + ':' + server.address().port + '/'
    if (address !== '0.0.0.0') {
      console.log('潮汐战线  ' + endpoint(address))
      return
    }
    console.log('潮汐战线 · 仅供可信局域网，按 Ctrl+C 停止')
    const interfaces = require('node:os').networkInterfaces()
    for (const [name, addresses] of Object.entries(interfaces)) {
      for (const entry of addresses || [])
        if (!entry.internal && entry.family === 'IPv4') {
          console.log(name + '   ' + endpoint(entry.address))
        }
    }
    console.log('仅本机可用   ' + endpoint('127.0.0.1'))
  })
}
