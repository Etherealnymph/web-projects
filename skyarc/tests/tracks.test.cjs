const test = require('node:test'),
  assert = require('node:assert/strict')
global.window = global
require('../assets/airports.js')
const A = require('../flight.js')

test('fit the entire great circle including longitude wraparound', () => {
  for (const [src, dst] of [
    ['PVG', 'SHA'],
    ['SFO', 'HND'],
    ['LAX', 'AKL'],
    ['SYD', 'LHR'],
    ['HND', 'JFK'],
  ]) {
    const line = A.route(...[src, dst].map((id) => A.hubs.find((h) => h.code === id)))
    const { centre, zoom } = A.frameRoute(line)
    assert.ok(Number.isFinite(centre.lon + centre.lat + zoom))
    for (const point of line) {
      assert.ok(Math.abs(A.wrap((point.lon - centre.lon) * A.rad)) * A.deg * zoom <= 180)
      assert.ok(Math.abs(point.lat - centre.lat) * zoom <= (180 * 620) / 1120)
    }
  }
})

test('telemetry stays bounded across a long route and replay interpolates through the date line', () => {
  const flight = new A.Flight({ from: 0, to: 1, plane: 0, start: 1, task: 0, weather: 0 })
  const initial = flight.trail[0]
  for (let i = 1; i <= 10000; i++) {
    flight.time += 3
    flight.alt = i % 1800
    flight.distance += 850
    Object.assign(flight, A.move(flight, 0.5, 850))
    A.record(flight)
  }
  const points = flight.trail
  assert.ok(points.length <= 360)
  assert.equal(points[0], initial)
  assert.equal(points.at(-1).time, flight.time)
  assert.ok(points.every((p, i) => !i || p.time > points[i - 1].time))
  assert.ok(JSON.stringify(points).length < 50000)
  const mid = A.replayAt(
    [
      { ...initial, time: 0, lon: 179, heading: 3 },
      { ...initial, time: 10, lon: -179, heading: -3 },
    ],
    5,
  )
  assert.ok(Math.abs(mid.lon) > 179.99)
  assert.ok(Math.abs(mid.heading) > 3.14)
})
