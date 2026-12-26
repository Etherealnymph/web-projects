const test = require('node:test'),
  assert = require('node:assert/strict')
const { Battle, ground, coast } = require('../battle.js')
const { packet, receive } = require('../wire.js')
test('Both sides land on each coast and continue on foot', () => {
  for (const map of [0, 1])
    for (const side of [0, 1]) {
      const b = new Battle({ map, size: 12 }),
        p = b.human(side, 0, 4)
      const x = p.x
      assert.ok(p.landing > 100 && coast(p.x, p.z, map) < 0)
      b.step(1 / 30, { [p.id]: { f: 1 } })
      const client = new Battle(b.opts)
      receive(client, JSON.parse(JSON.stringify(packet(b))))
      assert.ok(Math.abs(client.units[side].landing - p.landing) < 0.001)
      for (let i = 0; i < 270; i++) b.step(1 / 30, { [p.id]: { f: 1 } })
      assert.ok(!p.landing && p.rush > 0 && p.x > x + 120)
      assert.ok(coast(p.x, p.z, map) > 0)
    }
  assert.equal(new Battle({ map: 2 }).human(0, 0, 4).landing, 0)
})
test('Air bailout descends under canopy without immediately teleporting to ground', () => {
  const b = new Battle({ size: 12 }),
    p = b.human(0, 0, 2),
    y = p.y
  b.action(p, 'exit')
  assert.ok(p.drop && p.y === y)
  b.step(0.1)
  assert.equal(p.y, y - 0.8)
  for (let i = 0; i < 155; i++) b.step(0.1)
  assert.ok(!p.drop && Math.abs(p.y - ground(p.x, p.z, 0)) < 0.05)
})
