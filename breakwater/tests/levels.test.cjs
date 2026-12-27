const test = require('node:test'),
  assert = require('node:assert/strict')
const { Battle, rides, levels, sanitize } = require('../battle.js')
test('four AI difficulties, player-only protection and no spontaneous respawn', () => {
  const b = new Battle({ size: 12 }),
    u = b.human(0, 0, 0),
    foe = b.units[1]
  assert.equal(b.difficulty.name, '轻松')
  b.time = 33
  for (const [i, amount] of [0, 14, 50, 90].entries()) {
    b.setLevel(i)
    u.hp = 100
    u.shield = 0
    b.damage(u, 100, foe)
    assert.equal(u.hp, 100 - amount)
  }
  assert.equal(sanitize({ level: 999 }).level, levels.length - 1)
  b.setLevel(0)
  assert.equal(u.hp, 100)
  assert.equal(b.time, 33)
  u.shield = 0
  b.damage(u, 27, b.human(1, 0, 0))
  assert.equal(u.hp, 73)
})
test('easy heals infantry and vehicles only after leaving combat', () => {
  for (const ride of [0, 1, 2, 3, 5]) {
    const b = new Battle({ size: 12, level: 1 })
    const u = b.human(0, 0, ride)
    b.bot = () => {}
    u.shield = 0
    b.damage(u, 100, b.units[1])
    const old = u.hp
    for (let i = 0; i < 170; i++) b.step(1 / 60)
    assert.equal(u.hp, old)
    for (let i = 0; i < 160; i++) b.step(1 / 60)
    assert.equal(u.hp, rides[ride].hp)
    b.setLevel(2)
    b.damage(u, 60, b.units[1])
    const reduced = u.hp
    for (let i = 0; i < 260; i++) b.step(1 / 60)
    assert.equal(u.hp, reduced)
  }
})
test('easy gives the player a reaction window at close range', () => {
  for (const level of [1, 2]) {
    const b = new Battle({ size: 12, level })
    const u = b.human(0, 0, 0),
      e = b.units[1]
    Object.assign(e, { enemy: 0, think: 2, yaw: 0, x: u.x, z: u.z + 10, y: u.y, cd: 0, aimTime: 0 })
    u.shield = 0
    const ammo = e.ammo
    b.bot(e, 1 / 60)
    if (level === 1) {
      assert.equal(e.ammo, ammo)
      for (let i = 0; i < 48; i++) b.bot(e, 1 / 60)
    }
    assert.ok(e.ammo < ammo)
  }
})
