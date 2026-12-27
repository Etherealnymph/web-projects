const test = require('node:test')
const assert = require('node:assert/strict')
const { Trip, STEP, routes, trains, weather } = require('../rail.js')
test('missing a stop retries the same station, train, direction, hour and weather', () => {
  for (let stop = 0; stop < 5; stop++) {
    const t = new Trip({ mode: 3, route: 2, stop, train: 7, weather: 4, hour: 23.5 })
    const d = t.d,
      station = t.goal
    t.tick(60)
    assert.ok(t.result && !t.result.success)
    const retry = t.retry()
    assert.deepEqual(
      [retry.goal, retry.d, retry.mode, retry.trainId, retry.weather, retry.hour],
      [station, d, 3, 7, 4, 23.5],
    )
  }
})
test('a driver completes five timed legs on every route and train including a saved approach', () => {
  let worst = 0,
    late = 0
  for (let route = 0; route < routes.length; route++)
    for (let train = 0; train < trains.length; train++) {
      const origin = (train + route) % 5
      let t = new Trip({
        mode: 4,
        stop: origin,
        start: 0,
        route,
        train,
        weather: (route + train) % weather.length,
      })
      assert.ok(t.open && t.d === origin * STEP && !t.skip() && !t.switchControl())
      const plan = t.plan
      for (let i = 0; i < 5; i++) {
        assert.equal(plan[i].name, t.goal)
        t.stepLever(1)
        t.tick(1.5)
        t.stepLever(8 - t.effort)
        for (let j = 0; j < 2500; j++) {
          if (j === 172 && i === 2) t = Trip.restore(JSON.parse(JSON.stringify(t.save())))
          if (t.remaining - t.stopDistance < t.v * 0.065) break
          const target = t.v * 3.6 > t.limit - 1 ? 0 : t.v * 3.6 < t.limit - 5 ? 8 : t.effort
          t.stepLever(target - t.effort)
          t.tick(0.115)
        }
        t.stepLever(-8 - t.effort)
        for (let n = 0; n < 1200 && !t.result && !t.open; n++) t.tick(0.1)
        assert.equal(t.calls, i + 1, [route, train, i, t.remaining, t.v])
        assert.equal(t.reports.length, i + 1)
        const r = t.reports[i]
        assert.ok(Math.abs(r.duration - plan[i].target) <= 8, [
          route,
          train,
          i,
          r.duration,
          plan[i].target,
        ])
        worst = Math.max(worst, Math.abs(r.offset))
        late = Math.max(late, r.duration - plan[i].target)
      }
      assert.equal(t.result.success, true)
      assert.equal(t.result.score, t.points)
      assert.ok(t.points > 3500 && t.points <= 5000)
      assert.deepEqual(t.retry().plan, plan)
    }
  console.log(
    routes.length * trains.length * 5 + ' manual calls, largest error (m)',
    worst.toFixed(2),
    'maximum delay (s)',
    late.toFixed(2),
  )
})
test('missed stops score zero and do not reset later legs, corrupt reports are rejected', () => {
  const t = new Trip({ mode: 4 })
  t.stepLever(1)
  t.tick(2)
  t.stepLever(4)
  t.tick(600)
  assert.equal(t.missed, 5)
  assert.equal(t.points, 0)
  assert.ok(t.result && !t.result.success)
  assert.ok(t.retry().open)
  const fresh = t.retry()
  assert.equal(Trip.restore({ ...fresh.save(), reports: [null] }), null)
  assert.equal(Trip.restore({ ...fresh.save(), mode: 7 }), null)
})
