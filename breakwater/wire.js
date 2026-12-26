;(function (scope) {
  const fields =
    'x y z yaw pitch roll hp role ride ammo reload flash move kills deaths points respawn skill support scan shield rush orders selected human takeoff cd grenades throwCd landing drop rally'.split(
      ' ',
    )
  const quant = (n) => (typeof n === 'number' ? Math.round(n * 1000) / 1000 : n)
  function packet(b) {
    return {
      type: 'state',
      t: quant(b.time),
      w: b.winner,
      s: b.scores.map(quant),
      u: b.units.map((u) => fields.map((f) => quant(u[f]))),
      p: b.points.map((p) => [p.owner, quant(p.control), p.force]),
      d: b.destroyed,
      events: b.events.splice(0),
      m: b.barrage,
    }
  }
  function receive(b, frame) {
    b.time = frame.t
    b.winner = frame.w
    b.scores = frame.s
    frame.u.forEach((values, i) =>
      fields.forEach((f, j) => {
        b.units[i][f] = values[j]
      }),
    )
    frame.p.forEach(([owner, control, force], i) =>
      Object.assign(b.points[i], { owner, control, force }),
    )
    for (const id of frame.d) b.buildings[id].hp = 0
    b.events.push(...frame.events)
    b.barrage = frame.m
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { packet, receive }
  else scope.Wire = { packet, receive }
})(globalThis)
