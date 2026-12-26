/* Short design experiments. Each combines directives into one self-contained
   LTspice example. The browser evaluates these bounded educational models. */
;(function (Q) {
  const { topic, field: F } = Q
  const add = topic(0, 'combined')
  const r = F('r', '串联电阻|Series resistance', 'kΩ', 0.1, 5, 0.1, 1)
  const c = F('c', '电容|Capacitance', 'nF', 10, 1000, 10, 470)
  const amp = F('a', '正弦峰值|Peak amplitude', 'V', 0.2, 5, 0.1, 2)
  const a = F('low', '电阻 A|Resistor A', 'kΩ', 0.1, 0.9, 0.1, 0.5)
  const b = F('mid', '电阻 B|Resistor B', 'kΩ', 1, 2, 0.1, 1)
  const d = F('high', '电阻 C|Resistor C', 'kΩ', 2.5, 10, 0.5, 3)
  const n = F('n', '每十倍频点数|Points per decade', '', 10, 200, 10, 40)
  const rf = F('ohm', '串联电阻|Series resistance', 'Ω', 2, 100, 1, 50)
  const freq = F('probe', '测量频率|Probe frequency', 'Hz', 10, 20000, 10, 500)
  const src = 'V1 in 0 PULSE(0 3.3 0 1u 1u 2m 4m)\n'
  const rc = 'R1 in out @r@k\nC1 out 0 @c@n\n'
  const stepped = 'R1 in out {RV}\nC1 out 0 @c@n\n'
  const scan = '.step param RV list @low@k @mid@k @high@k\n'
  const ac = 'V1 in 0 AC 1\n'
  const acRun = '.ac dec @n@ 1 1Meg'
  const pulse = src + stepped + '{cmd}'
  add(
    'steptran',
    '.step + .tran',
    '联动扫描|Sweep a transient',
    '先列出 RV 的三种取值，再用 .tran 设定每一轮的时长和最大步长。观察时间轴和三条充电曲线分别受哪一行影响。|Set three RV values, then the duration and maximum step of every run. Watch which line changes the time axis and which changes the curves.',
    [
      a,
      b,
      d,
      c,
      F('t', '停止时间|Stop time', 'ms', 3, 30, 0.5, 8),
      F('dt', '最大步长|Max time step', 'µs', 1, 100, 1, 20),
    ],
    scan + '.tran 0 @t@m 0 @dt@u',
    'step',
    pulse,
    [
      ['low', '=', 0.2],
      ['high', '≥', 5],
      ['t', '≥', 12],
      ['dt', '≤', 5],
    ],
    {
      aliases: '梯度 扫参 时间 组合 transient parameter sweep',
      aim: '比较快、中、慢三种充放电过程，至少观察三个周期。|Compare slow and fast responses for at least three periods.',
    },
  )
  add(
    'samplelist',
    '.step + FIND',
    '批量取样|Sample three runs',
    '在三条输出曲线上取同一时刻的值。移动竖线，比较放电过程中不同电阻保留的电压。|Sample three voltages at the same instant. Move the cursor into the discharge phase to compare them.',
    [a, b, d, c, F('at', '取样时刻|Sample time', 'ms', 0.1, 7.9, 0.1, 1)],
    scan + '.tran 0 8m 0 2u\n.meas tran vo FIND V(out) AT @at@m',
    'lab',
    pulse,
    [
      ['at', '=', 3],
      ['high', '=', 6],
    ],
  )
  add(
    'sweepcap',
    '.step + .ac',
    '电容与带宽|Capacitance and bandwidth',
    '同一个 RC 滤波器，三次改变电容。观察哪条曲线最早下降 3 dB。|Compare three capacitor values on one RC filter. Find the first curve to drop by 3 dB.',
    [
      r,
      F('small', '小电容|Small capacitor', 'nF', 1, 90, 1, 10),
      F('large', '大电容|Large capacitor', 'nF', 150, 2000, 50, 500),
      n,
    ],
    '.step param CV list @small@n 100n @large@n\n' + acRun,
    'lab',
    ac + 'R1 in out @r@k\nC1 out 0 {CV}\n{cmd}',
    [
      ['large', '=', 1000],
      ['n', '≥', 100],
    ],
  )
  add(
    'sweepdc',
    '.step + .dc',
    '分压器曲线族|Divider family',
    '外层 .step 替换串联电阻。内层 .dc 扫描输入电压。三条直线的斜率就是分压比。|The outer step replaces the series resistor and the inner sweep varies the source. Each slope gives a divider ratio.',
    [
      a,
      b,
      d,
      F('to', '输入上限|Input limit', 'V', 2, 5, 0.5, 3),
      F('inc', '步进|Increment', 'V', 0.01, 0.2, 0.01, 0.1),
    ],
    scan + '.dc V1 0 @to@ @inc@',
    'lab',
    'V1 in 0 0\nR1 in out {RV}\nR2 out 0 1k\n{cmd}',
    [
      ['to', '=', 5],
      ['high', '=', 4],
      ['inc', '≤', 0.05],
    ],
  )
  add(
    'sweepnoise',
    '.step + .noise',
    '热噪声与带宽|Noise and bandwidth',
    '电阻越大，低频噪声密度越高，带宽却越窄。比较 1 Hz 到 1 MHz 内的积分噪声。|A larger resistor raises low-frequency noise density while narrowing bandwidth. Compare integrated noise from 1 Hz to 1 MHz.',
    [a, b, d, c, n],
    scan + '.noise V(out) V1 dec @n@ 1 1Meg',
    'lab',
    ac + stepped + '{cmd}',
    [
      ['c', '=', 100],
      ['high', '≥', 7],
      ['n', '≥', 80],
    ],
  )
  add(
    'sweepcoil',
    '.step + L',
    '调谐谐振峰|Tune the resonance',
    '串联 RLC 的输出取自电阻。电感改变中心频率，串联电阻影响峰宽。|Read the voltage across R in a series RLC network. Inductance sets the peak position and resistance sets the width.',
    [
      F('l', '中间电感|Middle inductor', 'nH', 3, 5.5, 0.1, 3.3),
      F('c', '电容|Capacitance', 'pF', 0.5, 2, 0.1, 1.2),
      rf,
    ],
    '.step param LV list 2n @l@n 8n\n.ac dec 180 100Meg 20G',
    'lab',
    ac + 'L1 in mid {LV}\nC1 mid out @c@p\nR1 out 0 @ohm@\n{cmd}',
    [
      ['l', '=', 4.4],
      ['c', '=', 1],
      ['ohm', '≤', 20],
    ],
  )
  add(
    'sweepgate',
    '.step + W',
    '晶体管尺寸扫描|Transistor sizing',
    '对同一个长沟道 NMOS 模型改变宽度，再扫描栅压。图中显示漏电流，漏端电源提供的电流是 −I(Vd)。|Step the width of a long-channel NMOS, then sweep the gate. The drain current equals −I(Vd).',
    [
      F('w', '中间宽度|Middle width', 'µm', 6, 24, 1, 10),
      F('l', '沟道长度|Length', 'µm', 0.5, 3, 0.1, 1),
      F('vt', '阈值|Threshold', 'V', 0.3, 1, 0.05, 0.6),
    ],
    '.step param WN list 5u @w@u 25u\n.dc Vg 0 1.8 0.01',
    'lab',
    'Vd d 0 1.8\nVg g 0 0\nM1 d g 0 0 nch W={WN} L=@l@u\n.model nch NMOS(Level=1 Vto=@vt@ Kp=100u)\n{cmd}',
    [
      ['w', '=', 15],
      ['vt', '=', 0.5],
      ['l', '=', 1.5],
    ],
  )
  add(
    'acwhen',
    '.meas AC WHEN',
    '自动找带宽|Measure bandwidth',
    '在幅值降至通带增益的 0.7071 倍时读出频率。通带增益为 1，图中虚线对应约 −3 dB。|Find the frequency where the magnitude falls to 0.7071 of the unity passband gain. The dotted line is approximately −3 dB.',
    [r, c, n],
    acRun + '\n.meas ac fc WHEN mag(V(out))=0.70710678 FALL=1',
    'lab',
    ac + rc + '{cmd}',
    [
      ['corner', '≥', 1500],
      ['n', '≥', 100],
    ],
    { tip: '减小 R 或 C 可提高带宽。|Reduce R or C to increase bandwidth.' },
  )
  add(
    'acgain',
    '.meas AC FIND',
    '定频读增益|Gain at one frequency',
    'FIND 提取表达式，AT 指定频率。让测量点移到通带以外，观察电压增益的衰减。|FIND selects the expression and AT selects the frequency. Move the measurement above the passband to inspect attenuation.',
    [r, c, n, freq],
    acRun + '\n.meas ac gain FIND db(V(out)) AT @probe@',
    'lab',
    ac + rc + '{cmd}',
    [
      ['probe', '=', 10000],
      ['gain', '≤', -20],
    ],
  )
  add(
    'risetime',
    'TRIG + TARG',
    '上升时间|Rise time',
    '从 3.3 V 的 10% 到 90% 计时。两次读数都取输出电压的第一次上升沿。|Measure the interval from 10% to 90% of 3.3 V. Both crossings use the first rising edge of the output.',
    [F('r', '电阻|Resistor', 'kΩ', 0.2, 1.2, 0.1, 1), F('c', '电容|Capacitor', 'nF', 50, 600, 10, 470)],
    '.tran 0 8m 0 1u\n.meas tran tr TRIG V(out) VAL=0.33 RISE=1 TARG V(out) VAL=2.97 RISE=1',
    'lab',
    src + rc + '{cmd}',
    [['rise', '≤', 0.25]],
    { aim: '让上升时间不超过 250 µs。|Reach 90% within 250 µs of crossing 10%.' },
  )
  add(
    'powermeas',
    '.meas PARAM',
    '有效值与功率|RMS and power',
    '先测完整周期的有效值，再用 PARAM 引用测量结果，算出电阻上的平均功率。|Measure RMS across full cycles. Reuse the result with PARAM to compute average load power.',
    [r, amp],
    '.tran 0 10m 0 2u\n.meas tran Vr RMS V(in) FROM 0 TO 10m\n.meas tran Pw PARAM Vr*Vr/(@r@k)',
    'lab',
    'V1 in 0 SINE(0 @a@ 1k)\nR1 in 0 @r@k\n{cmd}',
    [['power', '≥', 8]],
    { tip: '正弦峰值除以 √2 等于有效值。|For a sine, divide the peak amplitude by √2 to get RMS.' },
  )
  add(
    'limitcheck',
    'B + .meas PP',
    '限幅与峰峰值|Clip and measure',
    '行为源先放大再对称限幅。改变输入或限幅值，看波形平顶与峰峰值的关系。|Amplify and symmetrically limit a sine. Observe how the ceiling changes the flat tops and peak-to-peak voltage.',
    [amp, F('k', '增益|Gain', '×', 1, 6, 0.5, 2), F('lim', '限幅|Ceiling', 'V', 0.5, 5, 0.1, 3)],
    'B1 out 0 V=limit(@k@*V(in),-@lim@,@lim@)\n.tran 0 8m 0 2u\n.meas tran swing PP V(out)',
    'clip',
    'V1 in 0 SINE(0 @a@ 1k)\nR1 out 0 1k\n{cmd}',
    [
      ['lim', '=', 1.8],
      ['pp', '=', 3.6],
    ],
  )
  Q.labScope = (item, p) => {
    const run = (model, extra = {}) => Q.scope({ model }, { ...p, ...extra })
    const m = (name, value, unit) => ({ name, value, unit })
    const ac = () => run('ac', { lo: 1, hi: 1000 })
    const values = [p.low, p.mid, p.high]
    function family(arr, unit, make, name, key, outUnit) {
      const data = arr.map(make)
      return {
        ...data[0],
        marker: null,
        series: data.map((x, i) => ({ ...x.series[0], label: arr[i] + ' ' + unit })),
        metrics: Object.fromEntries(
          data.map((o, i) => [
            'run' + i,
            m(name + ' · ' + arr[i] + ' ' + unit, o.metrics[key].value, outUnit),
          ]),
        ),
      }
    }
    switch (item.id) {
      case 'samplelist': {
        const out = run('step')
        out.marker = p.at
        out.metrics = Object.fromEntries(
          out.series.map((row, i) => ['run' + i, m(row.label, Q.valueAt(row.points, p.at), 'V')]),
        )
        return out
      }
      case 'sweepcap':
        return family(
          [p.small, 100, p.large],
          'nF',
          (c) => run('ac', { c, lo: 1, hi: 1000 }),
          'fc',
          'corner',
          'Hz',
        )
      case 'sweepdc':
        return family(values, 'kΩ', (r) => run('dc', { r, from: 0 }), 'Vout', 'out', 'V')
      case 'sweepnoise':
        return family(values, 'kΩ', (r) => run('noise', { r, lo: 1, hi: 1000 }), 'RMS', 'integral', 'µV')
      case 'sweepcoil':
        return family([2, p.l, 8], 'nH', (l) => run('resonance', { l }), 'f₀', 'resonance', 'GHz')
      case 'sweepgate':
        return family([5, p.w, 25], 'µm', (w) => run('mos', { w }), 'Id', 'id', 'mA')
      case 'acwhen':
        return ac()
      case 'acgain': {
        const out = ac()
        out.marker = p.probe
        const dB = -10 * Math.log10(1 + (p.probe / out.metrics.corner.value) ** 2)
        out.metrics = {
          corner: out.metrics.corner,
          probe: m('探针|Probe', p.probe, 'Hz'),
          gain: m('增益|Gain', dB, 'dB'),
        }
        return out
      }
      case 'risetime': {
        const out = run('pulse')
        const edge = (th) => {
          let a = 0,
            b = 2
          for (let i = 0; i < 45; i++) {
            const mid = (a + b) * 0.5
            if (Q.valueAt(out.series[1].points, mid) < th) a = mid
            else b = mid
          }
          return b
        }
        const t0 = edge(0.33),
          t1 = edge(2.97)
        out.band = [t0, t1]
        out.dots = [t0, t1]
        out.metrics = {
          t0: m('10%', t0, 'ms'),
          t1: m('90%', t1, 'ms'),
          rise: m('上升时间|Rise time', t1 - t0, 'ms'),
        }
        return out
      }
      case 'powermeas': {
        const out = run('measure', { f: 1, t1: 0, t2: 10 })
        out.metrics = {
          rms: m('有效值|RMS', p.a / Math.SQRT2, 'V'),
          current: m('有效电流|RMS current', p.a / Math.SQRT2 / p.r, 'mA'),
          power: m('平均功率|Power', (p.a * p.a) / (2 * p.r), 'mW'),
        }
        return out
      }
      default:
        throw Error(item.id)
    }
  }
})(globalThis.Quest)
