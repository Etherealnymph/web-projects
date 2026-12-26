const test = require('node:test'),
  assert = require('node:assert/strict')
const q = require('../library')
for (const name of ['circuits', 'labs', 'analog', 'digital', 'models']) require('../' + name)
const lesson = (id) => q.all.find((l) => l.id === id)
test('Every goal has a reachable answer. Reference solutions are not the initial values', () => {
  assert.equal(q.all.length, new Set(q.all.map((l) => l.id)).size)
  for (const l of q.all) {
    const v = q.initial(l),
      answer = q.solution(l)
    const passed = (v) => q.check(l, v, q.scope(l, v).metrics).every((c) => c.pass)
    assert.equal(passed(v), false, l.id)
    assert.equal(passed(answer), true, l.id)
    for (const f of l.fields) {
      assert.equal(q.adjust(f, answer[f.id]), answer[f.id], l.id + ' field ' + f.id)
      assert.ok(q.text(f.name, 'en').length, l.id)
    }
  }
})
test('Commands round-trip, complete files contain no empty slots, all language fields exist', () => {
  for (const l of q.all)
    for (const data of [
      q.initial(l),
      q.solution(l),
      ...['min', 'max'].map((side) => Object.fromEntries(l.fields.map((f) => [f.id, f[side]]))),
    ]) {
      const cmd = q.line(l, data),
        src = q.file(l, data)
      assert.ok(src.includes(cmd), l.id)
      assert.doesNotMatch(src, /@\w+@|undefined|\{cmd\}/, l.id)
      const parsed = q.parse(l, cmd)
      assert.ok(!parsed.error, l.id + ' ' + cmd)
      assert.equal(q.line(l, { ...data, ...parsed.values }), cmd, l.id)
      assert.ok(q.parse(l, cmd + '\n.unexpected').error, l.id)
      for (const text of [l.title, l.help, ...l.fields.map((f) => f.name)])
        assert.ok(text.split('|')[1], l.id)
    }
})
test('All preview coordinates and metric values remain finite at control boundaries', () => {
  for (const l of q.all)
    for (const side of ['min', 'value', 'max']) {
      const values = Object.fromEntries(l.fields.map((f) => [f.id, f[side]]))
      const preview = q.scope(l, values)
      assert.ok(preview.series.length, l.id)
      for (const s of preview.series) {
        assert.ok(s.points.length > 1, l.id)
        let last = -Infinity
        for (const [x, y] of s.points) {
          assert.ok(Number.isFinite(x) && x >= last, l.id)
          assert.ok(Number.isFinite(y) || (preview.digital && y === null), l.id)
          last = x
        }
      }
      for (const m of Object.values(preview.metrics))
        assert.ok(Number.isFinite(m.value) || m.value === 'X', l.id)
    }
})
test('Units and numeric constraints are handled by the local command reader', () => {
  const tran = lesson('tran')
  assert.deepEqual(q.parse(tran, '.tran 0 0.012 0 5e-6').values, { t: 12, dt: 5 })
  assert.deepEqual(q.parse(tran, '.tran 0 12M 0 5µ').values, { t: 12, dt: 5 })
  for (const invalid of [
    '.tran 0 40m 0 10u',
    '.tran 0 NaN 0 5u',
    '.tran 0 12m 0 5.2u',
    '.trans 0 12m 0 5u',
  ])
    assert.ok(q.parse(tran, invalid).error)
})
test('Analytical checks on RC, RMS, resonance and delay', () => {
  const model = (id) => q.scope(lesson(id), q.initial(lesson(id)))
  const plot = model('tran')
  assert.ok(Math.abs(q.valueAt(plot.series[1].points, 0.4705) - 3.3 * (1 - Math.exp(-1))) < 0.001)
  assert.ok(Math.abs(model('measRMS').metrics.meas.value - 3.3 / Math.SQRT2) < 1e-5)
  assert.ok(Math.abs(model('trig').metrics.when.value - 0.47 * Math.log(2)) < 1e-4)
  const lab = lesson('spl')
  assert.ok(Math.abs(q.scope(lab, q.solution(lab)).metrics.resonance.value - 2.4) < 0.01)
})
test('Combination labs link .step, .tran, thresholds and output measurements', () => {
  const get = (id) => q.scope(lesson(id), q.solution(lesson(id)))
  assert.equal(get('steptran').series.length, 3)
  assert.equal(get('steptran').domain[1], 12)
  const sample = get('samplelist')
  sample.series.forEach((s, i) =>
    assert.equal(sample.metrics['run' + i].value, q.valueAt(s.points, sample.marker)),
  )
  const ac = get('sweepcap')
  assert.ok(Math.abs(ac.metrics.run0.value / ac.metrics.run1.value - 10) < 1e-7)
  const rise = get('risetime')
  assert.ok(Math.abs(rise.metrics.rise.value - 0.1 * Math.log(9)) < 0.00035)
  assert.equal(get('powermeas').metrics.power.value, 8)
  for (const id of ['sweepcap', 'sweepdc', 'sweepnoise', 'sweepcoil', 'sweepgate']) {
    const series = get(id).series
    assert.equal(series.length, 3)
    for (let j = 1; j < 3; j++) {
      assert.deepEqual(
        series[0].points.map((row) => row[0]),
        series[j].points.map((row) => row[0]),
      )
      assert.notDeepEqual(series[0].points, series[j].points)
    }
  }
})
test('A coincident nonblocking update is sampled only on the next clock edge', () => {
  const l = lesson('svnegedge'),
    v = q.solution(l),
    z = q.scope(l, v)
  const qAt = (i) => z.series[3].points[i][1]
  assert.equal(z.series[1].points[6][1], 1)
  assert.equal(qAt(6), 0)
  assert.equal(qAt(12), 1)
})
