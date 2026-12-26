const test = require('node:test')
const assert = require('node:assert/strict')
const { Link, route, resonance } = require('../link.js')
function run(l, seconds, forward = 0) {
  for (let i = 0; i < Math.round(seconds * 60); i++) l.step(1 / 60, { forward })
}
function build(i, recipe) {
  const l = new Link(i)
  for (const tok of recipe.split(' ')) {
    const [key, setting] = tok.split(':')
    if (setting != null) l.values[key] = Number(setting)
    l.place(key)
  }
  return l
}
test('Changing width, spacing, route and layer alters impedance and predictable interference', () => {
  const l = new Link()
  l.z = 31
  assert.ok(l.measure(0.8).attack > l.measure(2.4).attack)
  const original = l.measure(0.8)
  l.adjust('space')
  l.adjust('route')
  l.adjust('layer')
  assert.ok(l.measure(0.8).hf < original.hf * 0.1)
  assert.ok(l.read.delay > original.delay)
  assert.ok(route(33, 0, 1) - route(33, 0, 0) > 8)
  l.adjust('width')
  assert.equal(l.read.z0, 42)
  assert.ok(l.track.width > 7)
})
test('A component can be placed, moved, removed and restored while its tuning remains live', () => {
  const l = new Link()
  const noise = l.read.noise
  l.place('C')
  const z0 = l.devices.C.z
  assert.ok(l.read.noise < noise)
  l.tune(1)
  assert.equal(l.part('C'), 1.5)
  l.place('C', 4)
  assert.notEqual(l.devices.C.z, z0)
  l.undo()
  assert.equal(l.devices.C.z, z0)
  l.remove()
  assert.equal(l.part('C'), 0)
  l.undo()
  assert.equal(l.part('C'), 1.5)
})
test('Compensation recovers an unstable amplifier. TVS is single use. Reflections can end a run', () => {
  const l = build(0, 'A:5')
  assert.equal(l.read.oscil, true)
  run(l, 2)
  assert.ok(l.energy < 85)
  l.place('C')
  l.tune(2)
  assert.equal(l.read.oscil, false)
  const vulnerable = build(0, 'TVS')
  vulnerable.z = 13
  vulnerable.reflection = 13
  run(vulnerable, 0.1)
  assert.equal(vulnerable.energy, 100)
  assert.ok(!vulnerable.devices.TVS)
  run(vulnerable, 40)
  assert.equal(vulnerable.status, 'lost')
  const stable = build(0, 'R')
  stable.z = 13
  run(stable, 40)
  assert.equal(stable.energy, 100)
  assert.equal(stable.read.gamma, 0)
})
test('filter placement improves local margins and each marked probe awards its bonus once', () => {
  const l = build(0, 'C FB A R')
  l.z = 26
  const hf = l.measure(0.8).hf
  l.place('FB', 0, -1)
  assert.equal(l.devices.FB.z, 31)
  assert.equal(l.devices.FB.side, -1)
  assert.ok(l.measure(0.8).hf < hf * 0.6)
  l.z = 31
  run(l, 2)
  assert.equal(l.bonus, 120)
  run(l, 2)
  assert.equal(l.bonus, 120)
  l.z = l.probes[1].z - 5
  l.place('C', 0, 1)
  l.z += 5
  run(l, 4)
  assert.equal(l.bonus, 240)
})
test('MOS, comparator and sampling phase gate the digital output', () => {
  const l = build(1, 'M:3 CMP:2 ADC:0 R')
  l.adjust('balance')
  l.z = 106
  assert.equal(l.gate(), false)
  l.tune(3, 'ADC')
  assert.equal(l.read.logic, 1)
  l.tune(3, 'CMP')
  assert.equal(l.read.logic, 0)
  assert.equal(l.gate(), false)
  l.tune(-3, 'CMP')
  assert.equal(l.gate(), true)
})
test('The RF bypass requires a stable PLL, a DAC and matching', () => {
  const l = build(1, 'M:3 DAC PLL:2 R')
  l.adjust('branch')
  l.z = 106
  assert.equal(l.gate(), false)
  run(l, 1.3)
  assert.equal(l.read.ready, true)
  l.tune(1, 'PLL')
  assert.equal(l.read.locked, false)
  l.tune(-1, 'PLL')
  run(l, 1.3)
  assert.equal(l.gate(), true)
})
test('All four chapters can be completed from the start using the standard path', () => {
  const chain = ['C FB A R', 'M:3 CMP:2 ADC:3 R', 'DAC PLL:2 PA:2 L:3 C R', 'R LNA:2 MIX:2 BIAS:2']
  for (const [i, recipe] of chain.entries()) {
    const l = build(i, recipe)
    l.adjust('balance')
    assert.equal(l.gate(), false)
    run(l, 16.2, 1)
    assert.equal(l.end, true)
    if (i === 2) {
      assert.ok(Math.abs(resonance(4.4, 1) - 2.4) < 0.01)
      assert.equal(l.open, false)
      assert.equal(l.gate(), false)
      run(l, 2.2)
    }
    assert.equal(l.gate(), true, l.read.hint)
    assert.equal(l.status, 'win')
    assert.equal(l.gate(), false)
    assert.ok(l.score > 500)
  }
})
