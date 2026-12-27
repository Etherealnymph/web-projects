const test = require('node:test')
const assert = require('node:assert/strict')
const {
  Trip,
  STEP,
  routes,
  trains,
  totalStops,
  weather,
  cameras,
  stationIndex,
} = require('../rail.js')

test('rail atlas uses distinct IDs and all departures have a valid neighbour', () => {
  assert.equal(routes.length, 20)
  assert.equal(trains.length, 40)
  assert.equal(cameras.length, 12)
  assert.equal(weather.length, 12)
  assert.equal(totalStops, 264)
  for (const list of [routes, trains])
    assert.equal(new Set(list.map((row) => row.id)).size, list.length)
  assert.equal(new Set(routes.flatMap((r) => r.stops)).size, 258)
  assert.equal(new Set(trains.map((t) => t.code)).size, 39)
  assert.equal(trains.find((t) => t.id === 'cr400bfb').cars, 17)
  for (const [route, line] of routes.entries()) {
    const end = line.stops.length - 1
    assert.equal(new Set(line.stops).size, line.stops.length)
    for (let k = -end * 2; k <= end * 3; k++) {
      const a = stationIndex(line, k)
      assert.ok(Math.abs(stationIndex(line, k + 1) - a) === 1)
    }
    for (let stop = 0; stop <= end; stop++)
      for (const reverse of [true, false]) {
        const s = new Trip({ stop, reverse, route, mode: 4, endToEnd: true })
        const back = stop === end || (reverse && stop !== 0)
        assert.equal(s.location, line.stops[stop])
        assert.equal(s.terminus, line.stops[back ? 0 : end])
        assert.equal(s.legCount, back ? stop : end - stop)
        assert.deepEqual(
          s.plan.map((row) => row.name),
          back ? line.stops.slice(0, stop).reverse() : line.stops.slice(stop + 1),
        )
        assert.equal(s.plan.at(-1).name, s.terminus)
        assert.deepEqual(Trip.restore(s.save()).plan, s.plan)
        assert.deepEqual(s.retry().plan, s.plan)
      }
  }
})
test('saved return-direction driver reaches the terminus and restarts the same run', () => {
  for (let reverse of [false, true]) {
    const route = routes.findIndex((r) => r.id === 'city'),
      line = routes[route]
    let s = new Trip({
      route,
      train: 39,
      mode: 4,
      endToEnd: true,
      reverse,
      stop: reverse ? 22 : 0,
      weather: 9,
    })
    const plan = s.plan
    for (let k = 0; k < plan.length; k++) {
      assert.equal(s.goal, plan[k].name)
      assert.equal(s.signal, 0)
      assert.ok(s.open && s.atPlatform)
      s.stepLever(1)
      s.tick(1.5)
      for (let i = 0; i < 1950; i++) {
        if (s.remaining - s.stopDistance < s.v * 0.049) break
        const limit = s.v * 3.6 > s.limit - 1 ? 0 : 8
        s.stepLever(limit - s.effort)
        s.tick(0.075)
      }
      s.stepLever(-8 - s.effort)
      for (let i = 0; i < 1500 && !s.open && !s.result; i++) s.tick(0.066)
      assert.ok(s.open)
      assert.equal(s.location, plan[k].name)
      assert.equal(s.reports.length, k + 1)
      if (k === 4 || k === 15) s = Trip.restore(JSON.parse(JSON.stringify(s.save())))
    }
    assert.ok(s.result.success && s.reports.length === 22)
    assert.equal(
      s.points,
      s.reports.reduce((a, b) => a + b.score, 0),
    )
    assert.equal(s.location, reverse ? '北京南' : '上海虹桥')
    assert.deepEqual(s.retry().plan, plan)
  }
})
test('reduced adhesion, both directions and all four entry points leave enough distance to stop', () => {
  let count = 0
  for (const [route, r] of routes.entries())
    for (let stop = 0; stop < r.stops.length; stop++)
      for (const reverse of [false, true])
        for (const start of [0, 1, 2, 3]) {
          const train = [0, 3, 7, 8, 14, 17, 25, 39][(route + start + stop) % 8]
          const s = new Trip({ route, train, stop, reverse, start, weather: 4 })
          assert.ok(s.v * 3.6 <= s.limit + 0.01)
          assert.ok(s.stopDistance < s.remaining, [s.location, s.train.code, start])
          for (let i = 0; i < 270 && !s.calls && !s.missed; i++) s.tick(0.9)
          assert.equal(s.calls, 1, [s.route.name, s.train.code, stop, start, reverse, s.remaining])
          assert.equal(s.missed, 0)
          count++
        }
  console.log(count + ' snowy departures and arrivals')
})
test('doors, red signal, traction interlock and reopening after a manual close', () => {
  const s = new Trip({ train: 39, mode: 2, start: 1 })
  assert.equal(s.signal, 0)
  assert.equal(s.doorsButton(), '正在关门')
  assert.equal(s.effort, 0)
  s.tick(0.42)
  assert.ok(!s.open && s.doors > 0.2 && s.signal === 0 && s.v === 0)
  s.tick(1)
  assert.equal(s.signal, 2)
  assert.equal(s.doorsButton(), '站台侧开门')
  s.tick(1.51)
  assert.equal(s.doors, 1)
  s.stepLever(1)
  s.tick(0.6)
  assert.equal(s.d, 0)
  s.tick(10)
  const position = s.d
  assert.ok(position > 12 && !s.atPlatform)
  s.doorsButton()
  assert.ok(!s.open && s.d === position)
  s.stopNow()
  assert.equal(s.signal, 0)
})
test('scene jumps never alter a challenge and driving time assistance does not brake', () => {
  for (const mode of [3, 4]) {
    const s = new Trip({ mode })
    const d = s.d
    for (const scene of [8, 9]) assert.equal(s.jumpToScene(scene), false)
    assert.equal(s.d, d)
  }
  const s = new Trip({ mode: 2, route: 14, train: 30 })
  for (const key of [8, 9]) {
    assert.ok(s.jumpToScene(key))
    assert.equal(s.kind, key === 8 ? 'bridge' : 'tunnel')
    assert.ok(s.v > 0)
  }
  s.d = STEP - 400
  s.v = 19
  s.effort = 8
  for (let t = 0; t < 300 && s.drivingRate(8) > 1; t++) s.tick(0.066)
  assert.equal(s.drivingRate(8), 1)
  assert.ok(s.remaining > s.stopDistance)
  assert.equal(s.effort, 8)
  s.stepLever(-16)
  assert.equal(s.drivingRate(8), 8)
  assert.equal(s.drivingRate(0.5), 0.5)
})
test('weather controls, equipment and full aisle range survive save and reload', () => {
  const s = new Trip({ route: 7, train: 38, mode: 2, start: 1 })
  assert.equal(s.wiperSpeed, 0)
  s.setWeather(9)
  assert.ok(s.wet && s.wiperSpeed > 0 && s.hour > 18)
  s.setHour(10)
  assert.equal(s.weather, 3)
  s.setWeather(8)
  assert.ok(s.snowCover && !s.wet)
  s.setWeather(11)
  assert.ok(s.hour > 17 && s.hour < 18)
  const prefs = {
    seatMode: 2,
    row: 4,
    drape: 2,
    reading: true,
    headMode: 2,
    cabLight: true,
    wipeMode: 3,
  }
  Object.assign(s, prefs)
  const saved = JSON.parse(JSON.stringify(s.save()))
  const restored = Trip.restore(saved)
  for (const [k, v] of Object.entries(prefs)) assert.equal(restored[k], v)
  for (const fields of [
    { d: STEP + 30 },
    { hour: 'x' },
    { v: 36 },
    { weather: NaN },
    { next: -5 },
    { sectionLength: 4 },
  ])
    assert.equal(Trip.restore({ ...saved, ...fields }), null)
})
test('migrating a 1920 m leg keeps platform offset and passing traffic separation', () => {
  for (const i of [0, 1, 2, 4]) {
    const t = new Trip({ route: 0, mode: 2, start: 1, stop: i })
    const save = t.save()
    delete save.sectionLength
    save.d = i * 1920 + 3.7
    save.reverseD = save.d + 741
    const now = Trip.restore(save)
    assert.ok(now.open && now.atPlatform)
    assert.ok(Math.abs(now.d - STEP * i - 3.7) < 0.01)
    assert.ok(Math.abs(now.reverseD - now.d - 741) < 0.01)
    assert.equal(Trip.restore(now.save()).d, now.d)
  }
})
