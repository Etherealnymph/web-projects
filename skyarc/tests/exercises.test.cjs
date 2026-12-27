const test = require('node:test')
const assert = require('node:assert/strict')
global.window = global
require('../assets/airports.js')
const A = require('../flight.js')
const flat = () => 0
const flight = (task = 0, plane = 0, start = 1) =>
  new A.Flight({ from: 0, to: 1, plane, start, weather: 0, task })
test('free flight controls work without beginning a rescue mission', () => {
  const s = flight()
  s.tick(0.11, { fire: true }, flat)
  assert.ok(s.exercise.guns > 0)
  assert.equal(s.enemies.length, 0)
  s.command('KeyB', flat)
  assert.equal(s.exercise.bombs, 5)
  assert.ok(s.exercise.aim.eta > 0)
  s.command('KeyE', flat)
  s.tick(0.1, {}, flat)
  assert.equal(s.enemies.length, 2)
  assert.ok(s.enemies.some((p) => p.phase === 'intercept'))
  s.toggleAP()
  assert.ok(s.exercise.assist)
  s.tick(0.1, { yaw: 0.5 }, flat)
  assert.ok(!s.exercise.assist)
  s.command('KeyE', flat)
  assert.equal(s.enemies.length, 0)
  assert.ok(!s.exercise.intercept)
})
test('hit window matches a moving bomb over non-flat ground and a JSON save/restore', () => {
  const s = flight(6, 0)
  const origin = { lat: s.lat, lon: s.lon }
  const ground = (p) => Math.max(0, Math.min(300, -A.local(origin, p).z - 700))
  s.vs = 18
  s.command('KeyB', ground)
  const prediction = s.exercise.aim
  s.tick(0.11, {}, ground)
  const resumed = Object.assign(flight(6), JSON.parse(JSON.stringify(s)))
  for (let i = 0; i < 720 && !resumed.exercise.lastImpact; i++) resumed.tick(0.025, {}, ground)
  assert.ok(resumed.exercise.lastImpact)
  assert.ok(A.distance(resumed.exercise.lastImpact, prediction) < 6)
  assert.ok(Math.abs(resumed.exercise.lastImpact.at - prediction.eta) < 0.04)
})
test('gun overheats, cools, and resumes; weapons stay safed during taxi', () => {
  const taxi = flight(5, 0, 0)
  taxi.tick(0.1, { fire: true }, flat)
  taxi.command('KeyB', flat)
  assert.equal(taxi.shots.length, 0)
  assert.equal(taxi.exercise.bombs, 6)
  const s = flight()
  for (let n = 0; n < 400 && !s.exercise.cooling; n++) s.tick(0.02, { fire: true }, flat)
  assert.ok(s.exercise.cooling)
  const before = s.exercise.guns
  s.tick(0.1, { fire: true }, flat)
  assert.equal(s.exercise.guns, before)
  for (let n = 0; n < 30; n++) s.tick(0.1, {}, flat)
  s.tick(0.1, { fire: true }, flat)
  assert.ok(s.exercise.guns > before)
  for (let n = 0; n < 6; n++) {
    s.command('KeyB', flat)
    for (let t = 0; t < 6; t++) s.tick(0.1, {}, flat)
  }
  assert.equal(s.exercise.bombs, 0)
  for (let n = 0; n < 70; n++) s.tick(0.1, {}, flat)
  assert.equal(s.exercise.bombs, 6)
})
test('incoming interceptors close distance, fire and can be decoyed', () => {
  const s = flight(5)
  for (let i = 0; i < 750 && !s.shots.some((b) => b.enemy); i++) s.tick(0.02, {}, flat)
  const incoming = s.shots.find((p) => p.enemy)
  assert.ok(incoming?.missile)
  s.command('KeyX', flat)
  s.tick(0.02, {}, flat)
  assert.ok(incoming.decoy)
  assert.ok(s.exercise.flareWait > 0)
  assert.equal(s.shots.filter((p) => p.flare).length, 12)
})
test('four aircraft finish all three exercises from a normal air start', () => {
  for (const task of [3, 5, 6])
    for (let plane = 0; plane < 4; plane++) {
      const s = flight(task, plane)
      const e = s.exercise
      if (task !== 6) s.toggleAP()
      const dropped = new Set()
      for (let i = 0; i < 5400 && !s.done; i++) {
        if (s.lock > 0.98) s.command('KeyF', flat)
        if (task === 6 && e.aim) {
          const t = e.targets.find((q) => !dropped.has(q.id) && A.distance(q, e.aim) < 40)
          if (t) {
            s.command('KeyB', flat)
            dropped.add(t.id)
          }
        }
        s.tick(1 / 60, { fire: task !== 6 }, flat)
      }
      assert.equal(s.winner, true, task + ' ' + plane + ' ' + s.reason)
      assert.equal(s.job, A.exercises.countNeeded(s))
      if (task === 6) assert.deepEqual([e.drops, e.hits], [4, 4])
    }
})
