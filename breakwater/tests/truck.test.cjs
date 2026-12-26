const test = require('node:test'),
  assert = require('node:assert/strict')
const { Battle, airborne, sanitize, ground } = require('../battle.js')
const { packet, receive } = require('../wire.js')

test('rocket truck stays on terrain and launches one synchronized round per rail', () => {
  assert.equal(sanitize({ ride: 5 }).ride, 5)
  assert.equal(airborne(5), false)
  for (let map = 0; map < 3; map++) {
    const battle = new Battle({ map, size: 12 })
    const u = battle.human(0, 0, 5)
    const clients = new Battle(battle.opts)
    battle.step(1 / 30, { 0: { point: 2, f: 1, fire: true, actions: ['barrage'] } })
    assert.equal(u.ride, 5)
    assert.equal(u.ammo, 47)
    assert.equal(u.support, 23)
    assert.ok(Math.abs(ground(u.x, u.z, map) - u.y) < 0.2)
    assert.equal(battle.barrage.length, 16)
    assert.equal(battle.barrage.filter((m) => m.launch).length, 1)
    const z = battle.barrage[0].launch[2]
    for (let n = 0; n < 20; n++) battle.step(1 / 30, { 0: { f: 1 } })
    assert.equal(battle.barrage[0].launch[2], z)
    assert.ok(battle.barrage[3].launch[2] < z - 2)
    receive(clients, JSON.parse(JSON.stringify(packet(battle))))
    assert.equal(clients.units[0].ride, 5)
    assert.equal(clients.barrage.length, 16)
    assert.deepEqual(clients.barrage[0].launch, battle.barrage[0].launch)
    for (let n = 0; n < 115; n++) battle.step(1 / 30)
    assert.equal(battle.barrage.length, 0)
  }
})
test('losing a rocket truck cancels unfired rounds but preserves launched ones', () => {
  const b = new Battle({ size: 12 })
  const u = b.human(0, 1, 5)
  b.action(u, 'barrage')
  b.step(1 / 30)
  u.shield = 0
  b.damage(u, 5000, b.units[1])
  for (let n = 0; n < 12; n++) b.step(1 / 30)
  assert.ok(b.barrage.some((m) => m.rail === 0 && m.launch))
  assert.equal(
    b.barrage.some((m) => m.rail === 1),
    false,
  )
  for (let n = 0; n < 60; n++) b.step(1 / 30)
  assert.equal(b.barrage.length, 0)
})
