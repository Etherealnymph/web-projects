const test = require('node:test'),
  assert = require('node:assert/strict')
const { once } = require('node:events'),
  { WebSocket } = require('ws'),
  { host } = require('../server.cjs')
test(
  '50 clients take 25 seats per side and receive a common battlefield, 51st rejected',
  { timeout: 16000 },
  async () => {
    const { server, rooms } = host()
    const sockets = []
    try {
      server.listen(0, '127.0.0.1')
      await once(server, 'listening')
      const url = 'ws://127.0.0.1:' + server.address().port + '/room'
      function connect() {
        const s = new WebSocket(url)
        sockets.push(s)
        return new Promise((ok, no) => {
          s.on('error', no)
          s.on('open', () =>
            s.send(JSON.stringify({ type: 'join', code: 'TEAM', options: { map: 1, role: 2 } })),
          )
          s.on('message', (buf) => {
            const msg = JSON.parse(buf)
            if (msg.type === 'error') ok(msg)
            if (msg.type === 'welcome') {
              s.slot = msg.id
              s.send(JSON.stringify({ type: 'input', fire: true, actions: ['grenade'] }))
            }
            if (msg.type === 'state' && msg.u.filter((u) => u[24]).length === 50) ok(msg)
          })
        })
      }
      const frames = await Promise.all(Array.from({ length: 50 }, connect))
      assert.equal(new Set(sockets.map((s) => s.slot)).size, 50)
      assert.equal(frames[0].u.length, 50)
      assert.equal(frames[0].t, frames[49].t)
      assert.equal(rooms.get('TEAM').battle.units.filter((a) => a.team === 1 && a.human).length, 25)
      assert.equal((await connect()).type, 'error')
      const removed = sockets[0]
      removed.close()
      await once(removed, 'close')
      const back = await connect()
      assert.equal(back.u.length, 50)
      assert.equal(sockets.at(-1).slot, removed.slot)
    } finally {
      for (const s of sockets) s.terminate()
      server.close()
    }
  },
)
