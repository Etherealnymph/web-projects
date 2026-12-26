/* Deliberately small, deterministic signal model. No SPICE solver here.
   Distances are in level units. Gains and noise floors are game parameters. */
;(function (scope) {
  const stages = [
    {
      name: '铜线海峡',
      domain: 'PCB 走线',
      from: '传感器',
      to: '模拟输入焊盘',
      length: 96,
      accent: 0x56efd5,
      second: 0xffad55,
      sky: 0x143547,
      brief: '弱信号要穿过两处串扰。先滤噪，再放大。阻抗失配会引来反射。',
      parts: ['C', 'FB', 'A', 'R', 'L', 'D', 'TVS', 'AC'],
    },
    {
      name: '判决回廊',
      domain: '模拟前端',
      from: '差分输入',
      to: '数字内核',
      length: 108,
      accent: 0x93bdff,
      second: 0xffb762,
      sky: 0x29345b,
      brief: '开启 MOS，调低比较阈值，寻找 ADC 的稳定采样时刻。也可切换射频直通支路。',
      parts: ['M', 'CMP', 'ADC', 'CF', 'MIR', 'C', 'R', 'DAC', 'PLL'],
    },
    {
      name: '天线跃迁',
      domain: '射频发射',
      from: '数字内核',
      to: '远端芯片',
      length: 94,
      accent: 0xffbd78,
      second: 0x7ae8ff,
      sky: 0x4a2c53,
      brief: '重构、锁频、放大，调谐 LC 网络。接收窗亮起时按发射，跳到新芯片。',
      parts: ['DAC', 'PLL', 'PA', 'L', 'C', 'FB', 'R', 'TVS'],
    },
    {
      name: '静默港湾',
      domain: '射频接收',
      from: '接收天线',
      to: '基带终点',
      length: 88,
      accent: 0x86ffbc,
      second: 0xbb9afb,
      sky: 0x123c43,
      brief: '匹配接收端，用低噪声放大器恢复振幅。混频回到基带，再调整偏置。',
      parts: ['R', 'LNA', 'MIX', 'BIAS', 'FB', 'C', 'CF', 'TVS'],
    },
  ]
  const items = {
    C: [
      '电容',
      'pF',
      [0.5, 0.8, 1, 1.5, 2, 4.7],
      2,
      '分流纹波。容量过大会拖慢边沿。射频端与电感共同谐振。',
    ],
    FB: ['磁珠', 'Ω', [40, 80, 120, 240], 2, '抑制高频毛刺。阻抗越大，高频串扰越弱，压降越大。'],
    A: ['运放', '×', [1.5, 2, 3, 4, 6, 8], 2, '放大有用信号和已有噪声。高增益缺少补偿会自激。'],
    R: [
      '终端电阻',
      'Ω',
      [25, 33, 47, 50, 56, 75, 100],
      3,
      '匹配负载与走线阻抗，可消除追来的反射。标准线为 50 Ω。',
    ],
    L: [
      '电感',
      'nH',
      [1.8, 2.2, 3.3, 4.4, 5.6, 6.8, 8.2],
      2,
      '降低高频噪声，也会带来延迟。与 1 pF 配对时可试 4.4 nH。',
    ],
    D: ['分压器', '%', [35, 50, 70, 85, 90], 3, '减少振幅，避免焊盘过载。过度分压会丢失弱信号。'],
    TVS: ['浪涌保护', '次', [1], 0, '承受一次串扰峰或反射碰撞。消耗后可以重新放置。'],
    AC: ['耦合电容', 'nF', [1, 10, 100, 220], 1, '隔离直流偏置，同时削弱低频。小电容衰减更明显。'],
    M: [
      'MOS 开关',
      'V',
      [0.3, 0.5, 0.7, 0.9, 1.1, 1.3],
      1,
      '调高栅压至 0.9 V 以上，使采样通道充分导通。',
    ],
    CMP: [
      '比较器',
      'V',
      [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7],
      5,
      '输入高于阈值才判为 1。请同时留出噪声裕量。',
    ],
    ADC: [
      '采样时钟',
      '°',
      [0, 30, 60, 90, 120, 150, 180],
      0,
      '将时钟边沿放到稳定区中部。90° 时建立与保持裕量相等。',
    ],
    CF: ['反馈补偿', 'pF', [0.5, 1, 2, 4, 8], 2, '抑制自激与毛刺。过补偿会使边沿变慢。'],
    MIR: ['电流镜', '%', [85, 95, 100, 105, 115], 2, '匹配两个支路电流。偏差会产生相位错开的影像。'],
    DAC: [
      '波形重构',
      'bit',
      [4, 6, 8, 10, 12],
      2,
      '增加重构精度可降低量化误差，位数越高，转换延迟越长。',
    ],
    PLL: [
      '锁相环',
      'GHz',
      [2.2, 2.3, 2.4, 2.5, 2.6],
      1,
      '目标载频 2.40 GHz。调整后稳定 1.2 秒完成锁定。',
    ],
    PA: ['功率放大', 'dB', [3, 6, 9, 12, 15, 18], 1, '增益太低无法跨越间隙，太高会压缩并引入噪声。'],
    LNA: ['低噪放', 'dB', [3, 6, 9, 12, 15, 18], 4, '恢复微弱信号。输入过强会使接收机饱和。'],
    MIX: ['混频器', 'GHz', [2.25, 2.35, 2.4, 2.45, 2.55], 1, '使本振与来波载频一致，差频降至基带。'],
    BIAS: [
      '偏置',
      'V',
      [0.3, 0.4, 0.5, 0.6, 0.7],
      3,
      '把直流工作点调到 0.50 V，为正负摆幅保留同等余量。',
    ],
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    tau = Math.PI * 2
  const traceLevels = [
    { width: 4.6, z: 72, name: '窄线' },
    { width: 6.3, z: 50, name: '标准' },
    { width: 8.25, z: 36, name: '宽线' },
  ]
  function route(z, i, detour = 0) {
    const x = Math.sin(z * 0.082 + i) * 3.9 + Math.sin(z * 0.176 + i * 1.6) * 1.25
    const f = clamp((z - 12) / 49, 0, 1)
    return x + detour * Math.sin(f * Math.PI) ** 2 * 10
  }
  function resonance(l, c) {
    return l && c ? (1 / (tau * Math.sqrt(l * c * 1e-21))) * 1e-9 : 0
  }
  class Link {
    constructor(index = 0) {
      this.index = index
      this.stage = stages[index]
      this.t = 0
      this.z = 0
      this.x = 0
      this.energy = 100
      this.devices = {}
      this.values = {}
      this.history = []
      this.events = []
      this.choice = 0
      this.width = 1
      this.space = 1
      this.layer = 0
      this.route = 0
      this.routeVisual = 0
      this.depth = 0
      this.imbalance = 0
      this.branch = 0
      this.probes = [31, this.stage.length * 0.69].map((z) => ({ z, passed: false }))
      this.feedback = 0
      this.reflection = -36
      this.stun = 0
      this.cooldown = 0
      this.guard = 0
      this.lock = 0
      this.jump = 0
      this.vy = 0
      this.score = 0
      this.status = 'active'
      this.triggered = 0
      this.lastZone = 0
      for (const key of this.stage.parts) this.values[key] = items[key][3]
      this.read = this.measure()
    }
    get selected() {
      return this.stage.parts[this.choice]
    }
    get end() {
      return this.z >= this.stage.length - 3
    }
    get track() {
      return traceLevels[this.width]
    }
    get goal() {
      return this.index === 1 && this.branch ? '射频直通' : this.stage.to
    }
    get window() {
      return (this.t % 4) / 4
    }
    get open() {
      return this.window >= 0.52 && this.window <= 0.87
    }
    val(k) {
      return items[k][2][this.values[k]]
    }
    part(k) {
      return this.devices[k] ? this.val(k) : 0
    }
    event(type, msg, key) {
      this.events.push({ type, msg, key })
    }
    select(k) {
      if (this.stage.parts.includes(k)) this.choice = this.stage.parts.indexOf(k)
    }
    tune(direction, key = this.selected) {
      if (this.status !== 'active' || !this.stage.parts.includes(key)) return
      const count = items[key][2].length
      this.values[key] = (this.values[key] + direction + count) % count
      if (key === 'PLL') this.lock = 0
      this.read = this.measure()
      this.event('tune', items[key][0] + ' ' + this.val(key) + ' ' + items[key][1], key)
    }
    // Find an unoccupied footprint along the chosen side of the trace.
    footprint(key = this.selected, offset = 0, side = 0) {
      const z = clamp(this.z + 5 + offset, 2, this.stage.length - 1)
      const preferred =
        side || this.devices[key]?.side || (Object.keys(this.devices).length % 2 ? 1 : -1)
      const occupied = Object.entries(this.devices)
        .filter(([name]) => name !== key)
        .map(([, device]) => device)
      for (let i = 0; i < 16; i++)
        for (const delta of i ? [i, -i] : [0]) {
          const p = z + delta * 2.9
          if (p < 2 || p > this.stage.length - 1) continue
          if (!occupied.some((d) => Math.abs(d.z - p) < 2.65)) return { z: p, side: preferred }
        }
      return { z, side: preferred }
    }
    get bonus() {
      return this.probes.filter((probe) => probe.passed).length * 120
    }
    localFilter(z) {
      return ['C', 'L', 'FB', 'CF'].some((k) => this.devices[k] && Math.abs(this.devices[k].z - z) <= 10)
    }
    place(key = this.selected, offset = 0, side = 0) {
      if (this.status !== 'active' || !this.stage.parts.includes(key)) return
      this.select(key)
      const prev = this.read
      // Each component has one active footprint. Replacing moves that footprint.
      const footprint = this.footprint(key, offset, side)
      const old = this.devices[key]
      this.history.push({ key, old })
      this.history = this.history.slice(-32)
      this.devices[key] = { ...footprint, time: this.t }
      if (key === 'PLL') this.lock = 0
      this.read = this.measure()
      const change = this.read.snr - prev.snr
      this.event(
        'place',
        items[key][0] +
          ' · ' +
          Math.round(footprint.z) +
          ' m 已接入' +
          (Math.abs(change) > 0.12
            ? '　信噪比 ' + (change > 0 ? '+' : '') + change.toFixed(1) + ' dB'
            : ''),
        key,
      )
    }
    remove(key = this.selected) {
      if (!this.devices[key]) {
        this.event('tip', '这个器件尚未接入')
        return
      }
      this.history.push({ key, old: this.devices[key] })
      delete this.devices[key]
      this.read = this.measure()
      this.event('remove', '已移除' + items[key][0], key)
    }
    undo() {
      const action = this.history.pop()
      if (!action) return
      if (action.old) this.devices[action.key] = action.old
      else delete this.devices[action.key]
      this.read = this.measure()
      this.event('remove', '已撤销上次布线', action.key)
    }
    adjust(what, dir = 1) {
      if (this.status !== 'active') return
      if (what === 'width') this.width = (this.width + dir + 3) % 3
      if (what === 'space') this.space = (this.space + dir + 3) % 3
      if (what === 'layer') {
        this.layer = 1 - this.layer
        this.reflection = Math.max(this.reflection, this.z - 19)
      }
      if (what === 'route') this.route = 1 - this.route
      if (what === 'balance') this.imbalance = (this.imbalance + dir + 3) % 3
      if (what === 'branch') this.branch = 1 - this.branch
      this.read = this.measure()
      this.event(
        'route',
        {
          width: this.track.name + ' · ' + this.track.z + ' Ω',
          space: '邻线间距 ' + [0.4, 0.8, 1.6][this.space] + ' mm',
          layer: this.layer ? '换到内层 · 注意过孔反射' : '回到表层',
          route: this.route ? '已绕开强干扰区' : '直达路径',
          balance: '差分失配 ' + [8, 4, 0][this.imbalance] + '%',
          branch: '目标 · ' + this.goal,
        }[what],
      )
    }
    measure(t = this.t) {
      const v = (k) => this.part(k),
        i = this.index
      const zone = Math.max(...this.probes.map(({ z }) => Math.exp(-(((this.z - z) / 10) ** 2))))
      const beat = 0.5 + 0.5 * Math.sin((tau * t) / 3.2),
        attack = zone * (0.18 + 0.82 * beat)
      const z0 = this.track.z + (this.layer ? 6 : 0),
        termination = v('R') || 240,
        gamma = Math.abs((termination - z0) / (termination + z0))
      const echo = gamma > 0.21
      const coupled =
        (1 + this.width * 0.18) *
        [1.52, 1, 0.52][this.space] *
        (this.layer ? 0.34 : 1) *
        (this.route ? 0.37 : 1)
      // The nearer a shunt or bead is to the interference, the more it attenuates.
      // A remote part still shapes the overall transfer function of the chain.
      const local = (k) =>
        v(k) ? v(k) * (1 + 1.95 * Math.exp(-(((this.devices[k].z - this.z) / 10) ** 2))) : 0
      const hf =
        (coupled * (0.008 + attack * 0.069)) /
        (1 + local('FB') / 42 + local('L') * 0.44 + local('C') * 0.18)
      const ripple = (0.012 + 0.005 * beat) / (1 + local('C') * 2.3 + local('CF') * 1.7)
      const loss =
        (0.77 + this.width * 0.092) *
        (this.route ? 0.91 : 1) *
        (this.layer ? 0.96 : 1) *
        (1 - v('FB') * 0.00034) *
        (1 - v('L') * 0.007)
      const drive = v('A') || 1,
        gain = drive * (v('D') / 100 || 1)
      const oscil = (drive >= 6 && !v('CF') && v('C') < 2) || v('PA') >= 15
      const mismatch =
        i === 1 ? [0.08, 0.04, 0][this.imbalance] + Math.abs((v('MIR') || 100) - 100) / 100 : 0
      const rf = resonance(v('L'), v('C'))
      const locked = v('PLL') === 2.4 && this.lock >= 1.2
      const timed = v('ADC') >= 60 && v('ADC') <= 120 && v('C') < 4.7 && v('CF') < 8
      const delay =
        (this.route ? 2.1 : 0.25) +
        (this.layer ? 0.5 : 0) +
        v('C') * 0.36 +
        v('FB') * 0.0018 +
        v('L') * 0.11 +
        v('DAC') * 0.07
      let signal = [0.053, 0.53, 0.134, 0.13][i] * loss * gain * (v('AC') ? v('AC') / (v('AC') + 1) : 1)
      if (i === 1) signal *= Math.min(1, v('M') / 1.04) * (1 - mismatch)
      if (i === 2)
        signal *= 10 ** (v('PA') / 20) * (rf ? clamp(1 - Math.abs(rf - 2.4) * 0.83, 0.19, 1) : 0.82)
      if (i === 3) signal *= 10 ** (v('LNA') / 20)
      let noise = Math.hypot(hf, ripple, 0.0016, oscil ? 0.096 : 0, 0.002 * gamma, mismatch * 0.068)
      if (i === 0) noise = Math.hypot(noise * gain * 0.62, 0.004)
      if (i === 2) noise = Math.hypot(noise, 1 / 2 ** (v('DAC') || 4), v('PA') * 0.0011)
      if (i === 3) noise += Math.abs((v('BIAS') || 0.3) - 0.5) * 0.12
      const snr = 20 * Math.log10(Math.max(0.0001, signal) / noise),
        logic = v('CMP') && signal > v('CMP') + 2 * noise ? 1 : 0
      const checks =
        i === 0
          ? [
              [v('C') || v('FB') || v('L'), '放置电容或磁珠滤噪', '滤除纹波或毛刺'],
              [signal >= 0.105 && signal <= 0.47, '用运放将振幅调到 105–470 mV', '振幅达标'],
              [snr >= 17, '信噪比需达到 17 dB，试试电容配磁珠', '信噪比 ≥ 17 dB'],
              [!oscil, '降低增益，消除自激', '放大级稳定'],
            ]
          : i === 1 && !this.branch
            ? [
                [v('M') >= 0.9, '将 MOS 栅压调至 0.9 V 以上并放置', 'MOS 已导通'],
                [mismatch <= 0.045, '调节差分对，失配不要超过 4%', '差分支路匹配'],
                [logic, '放置比较器，降低阈值使判决为 1', '判决为 1'],
                [timed, '接入 ADC，采样相位设在 60°–120°', '建立与保持通过'],
              ]
            : i === 1
              ? [
                  [v('M') >= 0.9, '开启 MOS，栅压至少 0.9 V', 'MOS 已导通'],
                  [v('DAC') >= 8, '接入至少 8 bit 的 DAC', '波形已重构'],
                  [locked, '锁相环设为 2.4 GHz 并稳定 1.2 秒', '锁相环锁定'],
                  [!echo, '放置电阻，匹配当前走线阻抗', '阻抗匹配'],
                ]
              : i === 2
                ? [
                    [v('DAC') >= 8, '接入 8 bit 或更高精度的 DAC', '基带已重构'],
                    [locked, '接入 PLL，锁定 2.4 GHz 并稳定 1.2 秒', '载波已锁定'],
                    [v('PA') >= 9 && v('PA') <= 12, '将功放设为 9–12 dB 并接入', '功率合格'],
                    [Math.abs(rf - 2.4) < 0.085, '用电感和电容把谐振调至 2.4 GHz 附近', '天线匹配'],
                  ]
                : [
                    [!echo, '放置匹配电阻降低反射', '输入已匹配'],
                    [
                      signal >= 0.21 && signal <= 0.46,
                      '调低噪放增益，让振幅在 210–460 mV 之间',
                      '接收增益合适',
                    ],
                    [v('MIX') === 2.4, '放置混频器，本振设为 2.40 GHz', '基带已解调'],
                    [v('BIAS') === 0.5 && snr >= 17, '偏置设为 0.5 V，信噪比不低于 17 dB', '工作点稳定'],
                  ]
      return {
        signal,
        noise,
        snr,
        attack,
        hf,
        ripple,
        beat,
        gamma,
        echo,
        z0,
        logic,
        oscil,
        rf,
        delay,
        timed,
        locked,
        mismatch,
        checks,
        ready: checks.every((row) => !!row[0]),
        hint: checks.find((row) => !row[0])?.[1] || '',
      }
    }
    gate() {
      if (this.status !== 'active') return false
      if (!this.end) {
        this.event('tip', '继续沿发光走线前进')
        return false
      }
      const r = this.measure()
      if (!r.ready) {
        this.event('tip', r.hint)
        return false
      }
      if (this.index === 2 && !this.open) {
        this.event('tip', '等待接收窗的绿色区间')
        return false
      }
      this.status = 'win'
      this.score =
        this.bonus +
        Math.max(
          100,
          Math.round(
            this.energy * 10 +
              Math.min(40, r.snr) * 13 +
              Math.max(0, 420 - this.t * 2) -
              Object.keys(this.devices).length * 15,
          ),
        )
      this.event('win', this.index === 2 ? '锁定成功，正在跨越芯片' : '已通过 ' + this.goal)
      return true
    }
    damage(amount, msg) {
      if (this.guard > 0) return
      if (this.devices.TVS) {
        delete this.devices.TVS
        this.event('remove', '保护环已吸收一次冲击', 'TVS')
        this.guard = 1.5
        return
      }
      this.guard = 0.79
      this.energy = Math.max(0, this.energy - amount)
      this.event('harm', msg)
    }
    step(dt, input) {
      if (this.status !== 'active') return
      this.t += dt
      this.lock = this.part('PLL') === 2.4 ? Math.min(this.lock + dt, 1.3) : 0
      this.guard = Math.max(0, this.guard - dt)
      this.depth += (-this.layer * 4.2 - this.depth) * Math.min(1, dt * 4.6)
      this.routeVisual += (this.route - this.routeVisual) * Math.min(1, dt * 3.2)
      const r = (this.read = this.measure())
      const dz = clamp(input.forward || 0, -1, 1) * (input.fast ? 12 : 7.6) * dt
      this.z = clamp(this.z + dz / (1 + r.delay * 0.039 + this.route * 0.16), 0, this.stage.length - 1.5)
      for (const point of this.probes)
        if (
          !point.passed &&
          Math.abs(this.z - point.z) < 3 &&
          this.localFilter(point.z) &&
          r.snr >= 12 &&
          !r.oscil
        ) {
          point.passed = true
          this.event('sample', '就地滤噪通过　+120 分')
        }
      this.vy -= dt * 15
      if (input.jump && this.jump <= 0) this.vy = 6
      this.jump = Math.max(0, this.jump + dt * this.vy)
      const push = Math.sin((this.t * tau) / 1.6) * r.hf * 78 * (this.jump > 0.15 ? 0.2 : 1)
      this.x += dt * (clamp(input.side || 0, -1, 1) * 5.6 + push)
      const edge = this.track.width * 0.5 - 0.21
      if (Math.abs(this.x) > edge) {
        this.damage(11, '越过铜箔边缘 · 向中心移动')
        this.x = Math.sign(this.x) * edge * 0.48
      }
      if (r.echo && this.z > 8) {
        this.reflection += dt * (3.4 + r.gamma * 3.3)
        if (this.reflection >= this.z - 1) {
          this.damage(18, '反射追上了你 · 放置终端电阻')
          this.reflection = this.z - 29
        }
      } else this.reflection = Math.max(-40, this.reflection - dt * 9)
      if (r.oscil) this.energy -= 9 * dt
      else if (
        this.z > 8 &&
        this.z < this.stage.length - 5 &&
        r.attack > 0.37 &&
        r.snr < 11 &&
        this.jump < 0.25
      )
        this.energy -= 7 * dt
      else if (r.snr > 21 && !r.echo) this.energy = Math.min(100, this.energy + dt * 1.2)
      if (this.energy <= 0) {
        this.energy = 0
        this.status = 'lost'
        this.event('lost', '信号衰减至零')
      }
      if (this.end && !this.triggered) {
        this.triggered = 1
        this.event('tip', r.hint || '抵达节点 · 执行验证')
      }
    }
  }
  const api = { Link, stages, items, route, resonance, traceLevels }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else scope.Trace = api
})(globalThis)
