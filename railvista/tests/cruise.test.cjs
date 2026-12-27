const test = require('node:test')
const assert = require('node:assert/strict')
const { routes, trains, LONG, STEP, Trip } = require('../rail.js')
const resume = (t) => Trip.restore(JSON.parse(JSON.stringify(t.save())))

test('oncoming traffic uses compatible power, the speed of that model and the same timetable when resuming', () => {
  for (const [route, line] of routes.entries())
    for (const [train, loco] of trains.entries()) {
      const t = new Trip({ route, train, stop: line.stops.length - 1, reverse: true, long: true })
      const other = trains[t.opposingId]
      const wired = (type) => type === 'electric' || type === 'emu'
      assert.notEqual(loco.id, other.id)
      assert.equal(wired(loco.type), wired(other.type))
      assert.ok(t.opposingSpeed > 0 && t.opposingSpeed * 3.6 <= Math.min(line.limit, other.top))
      assert.equal(t.opposingId, resume(t).opposingId)
      const n = t.meetSeconds
      assert.ok(n > 0 && n < 100)
      const rev = t.reverseD
      t.tick(0.2)
      assert.ok(Math.abs(t.reverseD - rev + 0.2 * t.opposingSpeed) < 0.001)
    }
})
test('between stops only real platforms can open doors and the precision challenge stays short', () => {
  const t = new Trip({ train: 39, route: 7, mode: 2, long: true, start: 1 })
  assert.equal(t.location, '北京南')
  assert.equal(t.goal, '廊坊')
  for (let i = 1; i < 8; i++) {
    t.d = i * STEP
    assert.equal(t.kind, 'field')
    assert.equal(t.atPlatform, false)
    assert.ok(t.doorsButton().includes('停稳'))
  }
  assert.equal(t.interval, LONG)
  assert.equal(new Trip({ mode: 3, long: true }).interval, STEP)
  const check = new Trip({
    mode: 4,
    long: true,
    route: 7,
    train: 39,
    stop: 4,
    reverse: true,
    endToEnd: true,
  })
  assert.equal(check.retry().interval, LONG)
  assert.equal(check.origin * LONG, check.d)
  assert.equal(check.legCount, 4)
  assert.ok(check.plan.every((row) => row.target > 200))
  assert.equal(check.plan.at(-1).name, '北京南')
  assert.deepEqual(resume(check).plan, check.plan)
  assert.notEqual(
    check.serviceKey,
    new Trip({ mode: 4, route: 7, train: 39, stop: 4, reverse: true, endToEnd: true }).serviceKey,
  )
})
test('full-speed cruise, scenery sections, brake profile and automatic arrivals over extended sections', () => {
  let count = 0,
    max = 0,
    top = 0
  for (const [route, r] of routes.entries())
    for (const train of [0, 3, 4, 17, 22, 35, 39])
      for (const weather of [0, 4, 9]) {
        const back = weather !== 0
        let t = new Trip({
          route,
          train,
          stop: back ? r.stops.length - 1 : 0,
          reverse: back,
          weather,
          long: true,
          start: 1,
        })
        const next = t.goal
        let v = 0,
          cruise = 0
        for (let i = 0; i < 1400 && !t.calls && !t.missed; i++) {
          t.tick(0.96)
          if (t.v * 3.6 > 349.5) cruise++
          v = Math.max(v, t.v * 3.6)
          assert.ok(t.v * 3.6 < t.limit + 0.8)
          if (i === 175) t = resume(t)
        }
        assert.equal(t.missed, 0, [r.id, train, weather, t.remaining])
        assert.equal(t.location, next)
        assert.equal(t.calls, 1)
        assert.ok(t.atPlatform && t.open)
        if (t.limit === 350 && weather === 0) {
          assert.ok(cruise > 12, [t.route.id, t.train.code, v, cruise])
          top++
        }
        max = Math.max(max, Math.abs(t.d - (t.next - 1) * LONG))
        count++
      }
  console.log({ extendedArrivals: count, maxOffset: max, cruisedAt350: top })
})
test('manual fast service, advance braking curve and arrival on the last 16.64 km in either direction', () => {
  for (const back of [false, true]) {
    let t = new Trip({
      route: 7,
      train: 39,
      stop: back ? 1 : 21,
      reverse: back,
      weather: 9,
      long: true,
      mode: 4,
      endToEnd: true,
    })
    t.stepLever(1)
    t.tick(2)
    t.stepLever(8)
    for (let i = 0; i < 2200; i++) {
      t.tick(0.107)
      if (i === 1550) t = resume(t)
      if (t.remaining - t.stopDistance < t.v * 0.052) break
    }
    assert.ok(t.v > 95)
    const profile = t.driverProfile()
    assert.ok(profile.span >= t.remaining)
    assert.equal(profile.points.at(-1).advised, 0)
    assert.equal(t.drivingRate(1), 1)
    assert.equal(t.drivingRate(8), 0.25)
    t.stepLever(-16)
    assert.equal(t.drivingRate(8), 8)
    t.tick(160)
    assert.ok(t.result?.success && t.points > 680)
    assert.equal(t.location, back ? '北京南' : '上海虹桥')
    assert.equal(t.reports.length, 1)
  }
})

test('steam firing is opt-in, independent of driving and limited to steam locomotives', () => {
  const e = new Trip({ train: 3 })
  assert.equal(e.operateBoiler('fill'), '')
  assert.equal(e.feed, 0)
  for (const train of [0, 6, 8, 9]) {
    let t = new Trip({ train, mode: 2, route: 8, long: true })
    assert.ok(t.fireman && !t.auto && t.steam)
    t.effort = 8
    t.tick(105)
    assert.equal(t.steamPower, 1)
    t.operateBoiler('fireman')
    t.tick(97)
    assert.ok(t.steamPower < 0.31 && t.water < 0.24)
    const water = t.water,
      fire = t.fire
    t.operateBoiler('stoke')
    t.operateBoiler('fill')
    assert.ok(t.fire > fire)
    t.tick(0.3)
    const copy = resume(t)
    assert.ok(copy.water > water && copy.feed > 0 && copy.coal > 0 && !copy.fireman)
    t = copy
    t.operateBoiler('fireman')
    t.tick(70)
    assert.equal(t.steamPower, 1)
    const pressure = t.pressure
    t.operateBoiler('vent')
    t.tick(1.65)
    assert.ok(t.exhaust && t.pressure < pressure)
    t.tick(5)
    assert.ok(!t.exhaust && !t.feed && !t.coal)
  }
})
