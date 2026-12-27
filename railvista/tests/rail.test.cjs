const test = require('node:test'),
  assert = require('node:assert/strict')
const { Trip, Track, STEP, PERIOD, routes, trains, weather, LANE } = require('../rail.js')
test('seamless centerline, constant lane spacing and physical rail lengths', () => {
  for (const line of routes) {
    const track = new Track(line)
    for (let i = -250; i <= PERIOD + 250; i += 2.7) {
      const a = track.point(i),
        b = track.point(i + 1)
      assert.ok(Math.abs(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) - 1) < 0.001)
      const l = track.point(i, LANE)
      assert.ok(Math.abs(Math.hypot(l.x - a.x, l.z - a.z) + LANE) < 0.001)
      assert.ok(Math.abs(a.y - track.point(i + PERIOD).y) < 0.001)
    }
  }
})
test('long runs vary their bridges without changing style halfway across', () => {
  for (const line of routes) {
    const track = new Track(line, 3)
    const types = new Set()
    for (let segment = 0; segment < 16; segment++) {
      const d = segment * STEP,
        s = track.section(d)
      assert.equal(track.crossing(d + s.bridge), track.crossing(d + s.bank - 1))
      types.add(track.crossing(d + s.bridge))
    }
    assert.ok(types.size >= 3)
  }
})
test('local coordinates remain aligned on long runs and across tile joins', () => {
  for (const line of routes) {
    const track = new Track(line, 3)
    for (const cycle of [-1, 0, 1, 40, 80, 150])
      for (const delta of [-1, 0, 1]) {
        const cameraAt = PERIOD * cycle
        track.originCycle = cycle
        const seam = cameraAt + PERIOD * 0.5 + delta * 0.2
        const center = track.point(cameraAt)
        assert.ok(Math.hypot(center.x, center.z) < 1e-8)
        for (const at of [seam - 80, seam + 80]) {
          const tile = track.localFrame(at),
            shift = {}
          track.translation(tile.originCycle, shift)
          const world = track.point(seam, LANE)
          const local = tile.point(seam, LANE)
          assert.ok(Math.hypot(shift.x + local.x - world.x, shift.z + local.z - world.z) < 1e-8)
          assert.equal(world.y, local.y)
          assert.equal(world.yaw, local.yaw)
          assert.equal(tile.station(25), track.station(25))
        }
      }
  }
})
test('all lines, trains and adhesion conditions complete five consecutive legs in station order', () => {
  let worst = 0,
    passes = 0
  for (const [route, line] of routes.entries())
    for (let train = 0; train < trains.length; train++)
      for (const index of weather.keys()) {
        const s = new Trip({ train, route, weather: index })
        const ids = []
        let passed = 0
        for (let t = 0; t < 1000 && s.calls < 5; t += 0.25) {
          s.tick(0.25)
          for (const note of s.take()) {
            if (note.type === 'passing') passed++
            if (note.type === 'arrived') {
              worst = Math.max(worst, Math.abs(note.offset))
              ids.push(note.station)
              passes++
            }
          }
        }
        assert.deepEqual(ids, line.stops.slice(1, 6), line.id + ' ' + train)
        assert.ok(passed > 0)
        assert.equal(s.missed, 0)
      }
  assert.ok(worst < 0.25)
  console.log(passes + ' station calls, largest error ' + worst.toFixed(3) + ' m')
})
test('real braking wins a precision stop, overshoot fails and cannot auto-drive', () => {
  const trial = new Trip({ mode: 3 })
  assert.equal(trial.switchControl(), false)
  let braked = false
  while (!trial.result && trial.elapsed < 95) {
    if (!braked && trial.remaining <= trial.stopDistance) {
      trial.stepLever(-8)
      braked = true
    }
    trial.tick(0.02)
  }
  assert.ok(trial.result?.success, JSON.stringify([trial.remaining, trial.v]))
  assert.ok(trial.result.score > 0)
  const miss = new Trip({ mode: 3 })
  miss.stepLever(8)
  miss.tick(52)
  assert.equal(miss.result.success, false)
})
test('departing closes doors before traction, safe brake and resume', () => {
  const s = new Trip({ mode: 2, start: 1 })
  s.tick(5)
  assert.equal(s.d, 0)
  s.stepLever(1)
  s.tick(0.45)
  assert.equal(s.d, 0)
  s.tick(20)
  assert.ok(s.v > 1)
  s.stopNow()
  s.tick(25)
  assert.equal(s.v, 0)
  s.stepLever(5)
  s.tick(10)
  const restored = Trip.restore(JSON.parse(JSON.stringify(s.save())))
  s.tick(2)
  restored.tick(2)
  assert.ok(Math.abs(s.d - restored.d) < 0.001)
  assert.equal(Trip.restore({ d: NaN }), null)
})
test('sightseeing passes through stations and emits collectable waypoints', () => {
  const s = new Trip({ route: 1, train: 3, mode: 1 })
  s.tick(200)
  assert.ok(s.take().some((m) => m.type === 'flyby'))
  assert.ok(s.total > 9000)
  assert.equal(s.calls, 0)
  assert.equal(s.missed, 0)
})
