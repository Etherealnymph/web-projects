/* Steam equipment shares the journey's clock and save state. The optional
   fireman's panel and the three physical wheels use the same actions. */
window.SteamDesk = class {
  constructor() {
    const byId = (id) => document.getElementById(id)
    this.panel = byId('boilerPanel')

    this.link = byId('steamLink')
    this.auto = byId('autoFire')
    this.meters = [...this.panel.querySelectorAll('.boilerMeters u')]
    this.controls = [...this.panel.querySelectorAll('#fireTools button')]
    this.pointer = new THREE.Vector3()
    this.labels = {
      fill: '给水阀 · 补水',
      vent: '排汽阀',
      fireman: '切换自动与手动司炉',
      stoke: '向炉膛添煤',
    }
  }
  open(active) {
    this.panel.hidden = !active
  }
  pick(ray, view) {
    // Include the hollow centres of the wheels, so a tap on the shaft
    // is just as usable as a tap on a narrow spoke.
    let hit = '',
      best = Infinity
    for (const target of view.cab.boiler) {
      const at = this.pointer.setFromMatrixPosition(target.matrixWorld)
      const dist = ray.distanceSqToPoint(at)
      if (dist < 0.155 ** 2 && dist < best) {
        best = dist
        hit = target.userData.action
      }
    }
    return hit
  }
  sync(t, cab, text) {
    this.link.hidden = !t.steam

    if (!t.steam) return
    const warn = t.steamPower < 0.999
    if (this.panel.hidden) return
    const levels = [t.fire, t.water, t.pressure / 16]
    for (const [i, node] of this.meters.entries()) {
      node.style.width = (100 * levels[i]).toFixed(1) + '%'
      node.classList.toggle('weak', levels[i] < (i === 2 ? 0.6 : 0.24))
    }
    text('autoFire', t.fireman ? '自动司炉' : '手动司炉')
    this.auto.setAttribute('aria-pressed', String(t.fireman))
    text('flameLevel', Math.round(t.fire * 100) + '%')
    text('glassLevel', Math.round(t.water * 100) + '%')
    text('boilerLevel', t.pressure.toFixed(1))
    const hint =
      t.exhaust > 0
        ? '排汽中 · 牵引力随汽压变化'
        : t.water < 0.24
          ? '水位偏低，补水可恢复牵引力'
          : t.feed > 0
            ? '补水中 · 汽压会短暂下降'
            : t.coal > 0
              ? '已添煤，炉火正在加强'
              : t.pressure > 14.6
                ? '正在自动泄压'
                : t.pressure < 9.5
                  ? '汽压偏低，请添煤或收牵引'
                  : t.fire < 0.32
                    ? '火力减弱，可以添煤'
                    : t.fireman
                      ? '自动照管炉火与水位，可随时接手'
                      : '牵引消耗蒸汽，注意火力与水位'
    text('fireHint', hint)
    this.panel.classList.toggle('low', warn)
    for (const [i, b] of this.controls.entries()) {
      const active = [t.coal, t.feed, t.exhaust][i] > 0
      const name = active ? ['添煤中', '停水', '停止排汽'][i] : ['添煤', '补水', '排汽'][i]
      b.classList.toggle('on', active)
      if (b.textContent !== name) b.textContent = name
      b.disabled = (i === 0 && (t.fire > 0.93 || active)) || (i === 1 && !active && t.water > 0.9)
    }
  }
}
