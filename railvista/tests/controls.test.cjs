const test = require('node:test'),
  assert = require('node:assert/strict')
const { Trip, routes, trains, STEP, RANGES } = require('../rail.js')
test('signed controller, coasting and measured-speed hold are distinct in every train', () => {
  for (const [train] of trains.entries()) {
    const t = new Trip({ train, mode: 2, route: 7, long: 1, start: 1 })
    assert.equal(t.auto, false)
    assert.equal(t.toggleHold(), false)
    t.setNotch(7)
    assert(!t.open && t.effort === 7)
    t.tick(0.65)
    assert.equal(t.v, 0)
    t.tick(30)
    const powered = t.v
    assert.ok(t.v > 3)
    t.setNotch(0)
    t.tick(4)
    assert(t.v < powered && t.power === 0 && t.brake === 0 && t.v > powered * 0.8)
    const start = t.v
    assert.ok(t.toggleHold() && t.effort === 0)
    t.tick(110)
    assert.equal(t.auto, false)
    assert.ok(Math.abs(t.v - start) < 0.035, [train, t.v, start])
    const r = Trip.restore(t.save())
    assert.equal(r.holdSpeed, start)
    r.setNotch(-5)
    assert.equal(r.holdSpeed, 0)
    r.tick(1)
    assert(r.v < start && r.brake > 0 && !r.power)
    assert.ok(r.toggleHold())
    assert.equal(r.effort, 0)
    r.stopNow()
    assert(!r.holdSpeed && r.emergency)
  }
})
test('manual changes while closing are queued without moving on open doors', () => {
  const t = new Trip({ mode: 2, start: 1 })
  t.stepLever(1)
  t.tick(0.1)
  assert(!t.open && t.doors > 0)
  const before = t.effort
  t.stepLever(-1)
  assert.equal(t.effort, before - 1)
  t.stepLever(1)
  t.tick(0.8)
  assert(t.doors > 0 && t.power === 0 && t.d === 0 && t.v === 0)
  t.tick(1)
  assert(t.v > 0 && t.power > 0 && t.effort === before)
})
test('held departures keep clocks, moving doors and oncoming traffic alive', () => {
  const t = new Trip({ mode: 0, start: 1 })
  const before = t.dwell,
    other = t.reverseD
  t.tick(55, true)
  assert.equal(t.v, 0)
  assert.equal(t.dwell, before)
  assert.notEqual(t.reverseD, other)
  t.tick(11)
  assert.ok(!t.open && t.v > 0)
})
test('each distance has its own record and restorable timetable', () => {
  const keys = new Set()
  for (const [long, m] of RANGES.entries()) {
    const t = new Trip({ mode: 4, route: 7, train: 39, start: 1, long, stop: 4, reverse: true })
    keys.add(t.serviceKey)
    assert.equal(t.remaining, m)
    assert.equal(t.retry().interval, m)
    assert.deepEqual(Trip.restore(t.save()).plan, t.plan)
    assert.equal(t.track.kind(t.d + STEP), long ? 'field' : 'station')
    assert.equal(new Trip({ mode: 3, long }).interval, STEP)
  }
  assert.equal(keys.size, RANGES.length)
})
test('old saved runs still approach the correct platform after route extensions', () => {
  for (const [route, count] of [
    [0, 7],
    [5, 9],
    [11, 6],
    [14, 10],
  ]) {
    const t = new Trip({ route, mode: 2, start: 1 })
    const old = t.save()
    delete old.stationCount
    const r = Trip.restore({
      ...old,
      d: (count - 1) * STEP + 234,
      next: count,
      open: false,
      doors: 0,
    })
    assert.equal(r.location, routes[route].stops[count - 1])
    assert.equal(r.goal, routes[route].stops[count - 2])
    assert.equal(r.remaining, STEP - 234)
  }
})

test('6.24 and 33.28 km sections reach the next scheduled stop even from the far terminus', () => {
  let calls = 0
  for (const [route, line] of routes.entries())
    for (const long of [2, 3])
      for (const back of [true, false]) {
        const stop = back ? line.stops.length - 1 : 0
        let t = new Trip({
          route,
          start: 1,
          mode: 0,
          train: back ? 39 : route % 3 ? 3 : 4,
          weather: back ? 4 : 0,
          long,
          stop,
          reverse: back,
        })
        const target = t.goal,
          interval = t.interval
        assert.equal(t.remaining, RANGES[long])
        assert.equal(interval, RANGES[long])
        const before = t.d
        t.tick(36)
        const after = Trip.restore(JSON.parse(JSON.stringify(t.save())))
        assert.equal(after.d, t.d)
        assert.equal(after.goal, target)
        assert.equal(after.range, long)
        t = after
        for (let i = 0; i < 2700 && !t.calls && !t.missed; i++) t.tick(1)
        assert(t.calls === 1 && !t.missed && t.open, [line.id, long, back, t.remaining])
        assert.ok(Math.abs(t.d - before - interval) < 0.22)
        assert.equal(t.location, target)
        calls++
      }
  console.log({ extraArrivals: calls })
})
test('at a held speed, limits and scheduled stops remain the driver’s responsibility', () => {
  const t = new Trip({ route: 7, train: 39, start: 3, mode: 2, long: 3, weather: 0 })
  assert.ok(t.toggleHold())
  const speed = t.v
  for (let n = 0; n < 1000 && t.remaining <= 700; n++) t.tick(0.1)
  assert.equal(t.calls, 0)
  assert.equal(t.missed, 1)
  assert.ok(Math.abs(t.v - speed) < 0.08)
  assert.equal(t.holdSpeed, speed)
  assert(!t.auto)
})

test('emergency brake guidance uses the emergency stopping distance for every formation', () => {
  let worst = 0
  for (let train = 0; train < trains.length; train++)
    for (const weather of [0, 3, 4]) {
      const t = new Trip({ mode: 2, route: 7, train, long: 1, start: 0, weather })
      t.v = t.top / 3.6
      const start = t.d,
        normal = t.stopDistance
      t.stopNow()
      const predicted = t.stopDistance
      assert.ok(predicted < normal)
      t.tick(160)
      assert.equal(t.v, 0)
      const error = Math.abs(predicted - (t.d - start))
      worst = Math.max(error, worst)
      assert.ok(error < 0.35)
    }
  console.log({ emergencyStops: trains.length * 3, maxDeviation: worst })
})

test('a challenge can continue in manual mode without restarting or enabling an automatic departure', () => {
  for (const mode of [3, 4])
    for (const pass of [true, false]) {
      const t = new Trip({ mode, route: 0, train: 0, long: mode === 4 ? 1 : 0 })
      assert.equal(t.continueTrip(), false)
      for (let attempt = 0; attempt < 6 && !t.result; attempt++) {
        t.d = t.next * t.interval + (pass ? -2 : 12.4)
        t.v = pass ? 0.01 : 15
        t.open = false
        t.doors = 0
        t.everFast = true
        t.tick(0.04)
      }
      assert.ok(t.result)
      const d = t.d,
        next = t.goal
      assert.equal(t.result.success, pass)
      assert.ok(t.continueTrip())
      assert.equal(t.result, null)
      assert.ok(!t.auto && !t.challenge && t.mode === 2 && !t.holdSpeed && !t.effort)
      assert.equal(t.d, d)
      assert.equal(t.goal, next)
      const saved = Trip.restore(t.save())
      assert.equal(saved.goal, next)
      assert.ok(!saved.auto)
      saved.tick(12)
      if (pass) {
        assert.equal(saved.d, d)
        assert.ok(saved.open)
        saved.setNotch(4)
        saved.tick(4)
        assert.ok(saved.v > 0)
      } else assert.ok(saved.d > d)
    }
})

test('fast-forward leaves time to act on the visible cue without braking for the player', () => {
  let samples = 0,
    worst = 0
  for (const [train] of trains.entries())
    for (const weather of [0, 3, 4])
      for (const response of [0.3, 0.45]) {
        const t = new Trip({ mode: 2, route: 7, train, long: 1, start: 0, weather })
        t.v = t.top / 3.6
        t.setNotch(8)
        // Start 10 s ahead of the brake cue. Include acceleration, grade,
        // a frame budget of 33 ms and up to 67 ms to refresh the instrument.
        for (let i = 0; i < 5; i++) t.d = t.interval - t.stopDistance - t.v * 10
        const frame = () => t.tick(t.drivingRate(8) / 30)
        for (let i = 0; i < 700 && t.remaining - t.stopDistance >= t.brakeCue; i++) frame()
        const remain = t.remaining
        const delta = remain - t.stopDistance
        assert(delta > 0 && delta < 11.01)
        assert.equal(t.drivingRate(1), 1)
        assert.equal(t.drivingRate(0.5), 0.5)
        if (t.top === 350) assert.equal(t.drivingRate(8), 0.25)
        for (let i = 0; i < 2 + Math.round(response * 30); i++) frame()
        assert(!t.brake && t.effort === 8 && t.remaining < remain && !t.auto)
        t.setNotch(-8)
        assert.equal(t.drivingRate(8), 8)
        t.tick(180)
        const error = Math.abs(t.interval - t.d)
        assert.ok(t.calls === 1 && t.open && !t.missed && error <= 12, [
          t.train.code,
          weather,
          response,
          delta,
          error,
        ])
        worst = Math.max(worst, error)
        samples++
      }
  console.log({ delayedInputs: samples, maxOffset: worst })
})

test('after a late V, fast-forward makes the B cue visible but leaves recovery to the driver', () => {
  for (const train of [0, 2, 22, 39]) {
    const t = new Trip({ mode: 2, route: 7, train, long: 1, start: 0, weather: 0 })
    t.v = t.top / 3.6
    t.setNotch(-8)
    for (let i = 0; i < 5; i++) t.d = t.interval - t.stopDistance + 24
    for (let i = 0; i < 1200 && t.remaining - t.predictStop(true) > 6; i++)
      t.tick(t.drivingRate(8) / 30)
    assert.equal(t.drivingRate(8), 1)
    assert.equal(t.drivingRate(1), 1)
    assert.equal(t.overrunAdvice, '现在按 B 紧急制动')
    t.tick(0.3)
    assert(!t.emergency && t.effort === -8)
    t.stopNow()
    assert.equal(t.drivingRate(8), 8)
    t.tick(150)
    assert.ok(t.calls === 1 && t.open && !t.missed, t.train.code)
  }
})
