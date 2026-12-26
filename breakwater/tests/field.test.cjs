const test = require('node:test'),
  assert = require('node:assert/strict')
const { Battle, ground, rides } = require('../battle.js')
const { packet, receive } = require('../wire.js')
test('all maps deploy 100 v 100 with open sightlines in both directions', () => {
  for (let map = 0; map < 3; map++)
    for (let team = 0; team < 2; team++) {
      const b = new Battle({ map })
      const u = b.human(team, 1, 0)
      assert.equal(b.units.length, 200)
      assert.ok(b.cover.hit(u.x, u.y + 1.65, u.z, Math.sin(u.yaw), 0, -Math.cos(u.yaw), 78).d >= 70)
      for (let n = 0; n < 600; n++) {
        b.step(1 / 30)
        b.events = []
      }
      assert.ok(b.units.some((v) => v.kills > 0))
      assert.ok(b.units.every((v) => Number.isFinite(v.x + v.y + v.z + v.hp)))
    }
})
test('tank takeover, grenade cooldown and artillery consume inputs once', () => {
  const b = new Battle(),
    u = b.human(0, 0, 0)
  b.action(u, 'mount')
  assert.equal(u.ride, 1)
  b.action(u, 'exit')
  assert.equal(u.ride, 0)
  for (const cmd of ['grenade', 'grenade', 'barrage', 'barrage']) b.action(u, cmd)
  assert.equal(u.grenades, 2)
  assert.equal(b.barrage.length, 17)
  for (let t = 0; t < 130; t++) b.step(1 / 30)
  assert.equal(b.barrage.length, 0)
})
test('destruction, respawn, score and victory survive snapshot transfer', () => {
  const b = new Battle({ size: 12 }),
    u = b.human(0, 1, 1),
    v = b.human(1, 2, 0)
  b.break(b.buildings[0], 500)
  u.shield = 0
  b.damage(u, 1000, v)
  assert.equal(u.hp, 0)
  for (let t = 0; t < 93; t++) b.step(1 / 30)
  assert.equal(u.hp, rides[1].hp)
  b.scores[1] = 0
  b.step(1 / 30)
  const client = new Battle(b.opts)
  receive(client, JSON.parse(JSON.stringify(packet(b))))
  assert.equal(client.winner, 0)
  assert.equal(client.units[0].deaths, 1)
  assert.equal(client.buildings[0].hp, 0)
})
test('Rally choices survive snapshots and cannot spawn a player on a lost point', () => {
  const b = new Battle({ size: 12 }),
    u = b.human(0, 0, 0)
  u.hp = 0
  u.respawn = 0.01
  b.step(0.02, { [u.id]: { rally: 0 } })
  assert.ok(Math.abs(u.z - b.points[0].z) < 25)
  const copy = new Battle(b.opts)
  receive(copy, JSON.parse(JSON.stringify(packet(b))))
  assert.equal(copy.units[u.id].rally, 0)
  b.points[0].owner = 1
  b.points[0].control = -1
  u.hp = 0
  u.respawn = 0.01
  b.step(0.02)
  assert.ok(Math.abs(u.z - b.points[1].z) < 25)
  u.kills = 99
  u.deaths = 10
  b.human(u.id, 2, 1)
  assert.equal(u.kills + u.deaths, 0)
  assert.equal(u.rally, -1)
})
test('island deck ends above water, between island and carrier is sea', () => {
  assert.ok(ground(0, 930, 1) > 6)
  assert.ok(ground(0, 758, 1) < 0)
})
