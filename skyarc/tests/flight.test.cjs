const test = require('node:test'),
  assert = require('node:assert/strict')
global.window = global
require('../assets/airports.js')
const A = require('../flight.js')
test('final approach records sink rate and offset for all planes; autopilot only demonstrates', () => {
  for (let plane = 0; plane < 4; plane++)
    for (let demo of [false, true]) {
      const s = flight({ task: 4, plane })
      if (demo) s.toggleAP()
      for (let i = 0; i < 1600 && !s.done; i++) s.tick(0.1, {}, () => s.target.alt)
      assert.equal(s.winner, true, plane + ' ' + s.reason)
      assert.equal(s.demo, demo)
      assert.ok(s.touchdown.offset < 24 && s.touchdown.vertical > 0 && s.touchdown.vertical < 7)
      assert.equal(s.pending, demo ? 0 : s.touchdown.score)
    }
})
const idx = (code) => A.hubs.findIndex((a) => a.code === code)
const flight = (opts = {}) =>
  new A.Flight({ from: 0, to: 1, plane: 0, start: 1, task: 0, weather: 0, ...opts })
test('149 unique airport codes with finite global routes, including the date line', () => {
  assert.equal(new Set(A.hubs.map((a) => a.code)).size, 149)
  for (const a of A.hubs)
    for (const b of A.hubs) {
      const pos = A.move(a, A.bearing(a, b), A.distance(a, b))
      assert.ok(A.distance(pos, b) < 0.01)
    }
})
test('ground roll, launch, manual takeover, level, stall and gear-up impact', () => {
  const s = flight({ start: 0 })
  for (let i = 0; i < 180; i++) s.tick(0.1, {}, (p) => s.home.alt)
  assert.ok(!s.grounded && s.alt > s.home.alt + 50)
  s.toggleAP()
  s.tick(0.04, { roll: 1 }, () => 0)
  assert.ok(!s.auto)
  s.level()
  assert.equal(s.roll, 0)
  s.speed = 1
  s.tick(0.12, {}, () => 0)
  assert.equal(s.phase, '失速')
  s.gear = false
  s.gearPosition = 0
  s.alt = 1
  s.vs = -10
  s.tick(0.15, {}, () => 0)
  assert.ok(s.done && !s.winner)
})
test('autopilot closes the loop through four airframes and high-altitude airports', () => {
  for (const [from, to, plane, start] of [
    ['PVG', 'SHA', 0, 0],
    ['JFK', 'LGA', 1, 0],
    ['SFO', 'HND', 2, 1],
    ['LXA', 'CTU', 3, 0],
    ['CTU', 'LXA', 0, 0],
    ['SYD', 'JFK', 2, 0],
    ['SHA', 'PVG', 0, 1],
  ]) {
    const s = flight({ from: idx(from), to: idx(to), plane, start, task: 2 })
    s.toggleAP()
    const floor = (p) => (A.distance(s.home, p) < A.distance(s.target, p) ? s.home.alt : s.target.alt)
    for (let i = 0; i < 21000 && !s.done; i++) {
      if (s.auto && s.time > 22 && s.alt > 350 && A.distance(s, s.target) > 15000) s.rate = 1024
      s.tick(1 / 30, {}, floor)
    }
    assert.equal(s.winner, true, from + ' → ' + to + ' ' + s.reason)
    assert.equal(s.speed, 0)
    assert.ok(s.pending > 0)
  }
})
test('flight state round trip, air rescue and completed gates', () => {
  let s = flight({ task: 3 })
  for (let i = 0; i < 350; i++) s.tick(1 / 60, { fire: true }, () => 0)
  assert.ok(s.rev > 0)
  assert.ok(s.enemies.length)
  const resumed = Object.assign(flight(), JSON.parse(JSON.stringify(s)))
  resumed.tick(0.1, {}, () => 0)
  assert.ok(resumed.distance > s.distance)
  s = flight({ task: 1 })
  for (const ring of s.course) {
    Object.assign(s, { lat: ring.lat, lon: ring.lon, alt: ring.alt })
    s.tick(0.04, {}, () => 0)
  }
  assert.ok(s.winner)
  assert.equal(s.job, 6)
})
