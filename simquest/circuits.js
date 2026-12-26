;(function ({ topic, field: F }) {
  const stop = F(
    't',
    '停止时间|Stop time',
    'ms',
    3,
    30,
    0.5,
    6,
    '决定时间轴的右边界。|Sets the right edge of the time axis.',
  )
  const max = F(
    'dt',
    '最大步长|Max time step',
    'µs',
    1,
    100,
    1,
    25,
    '上限越小，越容易看见短暂变化，求解时间也会增加。|Smaller limits help resolve fast changes at a higher solver cost.',
  )
  const r = F('r', '串联电阻|Series resistor', 'kΩ', 0.1, 10, 0.1, 1)
  const c = F('c', '负载电容|Load capacitor', 'nF', 10, 2000, 10, 470)
  const a = F('a', '输入幅度|Amplitude', 'V', 0.2, 5, 0.1, 3.3)
  const f = F('f', '输入频率|Frequency', 'kHz', 0.1, 5, 0.1, 1)
  const d = F('d', '延时|Delay', 'ms', 0, 2, 0.1, 0.3)
  const db = F('n', '每十倍频点数|Points per decade', '', 2, 200, 1, 20)
  const start = F('lo', '起始频率|Start', 'Hz', 1, 100, 1, 10)
  const hi = F('hi', '截止扫描频率|Stop', 'kHz', 1, 200, 1, 10)
  const temp = F('temp', '工作温度|Temperature', '°C', -40, 125, 1, 27)
  const v = F('v', '直流电压|DC voltage', 'V', 0.1, 5, 0.1, 3.3)
  const freqRC = [db, start, hi, r, c]
  const rc = 'R1 in out @r@k\nC1 out 0 @c@n'
  const base = 'R1 in out 1k\nC1 out 0 470n'
  const src = 'V1 in 0 PULSE(0 3.3 0 1u 1u 2m 4m)'
  const div = 'V1 in 0 @v@\nR1 in out @r@k\nR2 out 0 1k'
  const ac = 'V1 in 0 AC 1\n' + rc + '\n{cmd}'
  const run = '.tran 0 8m 0 10u'
  const sine = 'V1 in 0 SINE(0 @a@ @f@k)'
  const tran = src + '\n' + base + '\n' + run + '\n{cmd}'
  const sinus = sine + '\n' + base + '\n.tran 0 10m 0 5u\n{cmd}'
  const wave = '{cmd}\n' + base + '\n' + run
  let add = topic(0, 'core')
  add(
    'tran',
    '.tran',
    '瞬态分析|Transient analysis',
    '沿时间观察方波如何给电容充放电。第一个 0 保留默认输出间隔，最后一项限制求解步长。参数扫描请用 .step。|See how a pulse charges and discharges a capacitor. The first zero leaves the output interval automatic. The last argument limits solver steps. Use .step to sweep parameters.',
    [stop, max, r, c],
    '.tran 0 @t@m 0 @dt@u',
    'pulse',
    src + '\n' + rc + '\n{cmd}',
    [
      ['t', '≥', 12],
      ['dt', '≤', 10],
    ],
    {
      aim: '看清三个完整周期，同时限制每一步的时间。|Resolve three full periods with finer timing.',
      aliases: 'trans 瞬时 时间 时域 梯度',
    },
  )
  add(
    'step',
    '.step param',
    '参数扫描|Parameter sweep',
    '用一次运行比较三只不同的电阻。列表里的每个值都会重跑同一条 .tran，电阻越大，充放电越慢。|Repeat .tran for each resistance. Higher resistance slows charging and discharging. The list is the independent variable.',
    [
      F('low', '电阻 A|Resistor A', 'kΩ', 0.1, 0.9, 0.1, 0.5),
      F('mid', '电阻 B|Resistor B', 'kΩ', 1, 2, 0.1, 1),
      F('high', '电阻 C|Resistor C', 'kΩ', 2.5, 10, 0.5, 3),
      c,
    ],
    '.step param RV list @low@k @mid@k @high@k',
    'step',
    src + '\nR1 in out {RV}\nC1 out 0 @c@n\n{cmd}\n' + run,
    [
      ['low', '≤', 0.2],
      ['high', '≥', 6],
    ],
    {
      aim: '拉开三条充电曲线，找出最慢的一条。|Spread the three curves apart and identify the slowest one.',
      aliases: '扫参 梯度仿真 扫描 sweep',
    },
  )
  add(
    'ac',
    '.ac dec',
    '交流小信号|AC small signal',
    '在每个十倍频程放置相同数量的点。对单位交流源做线性化频率扫描，寻找 RC 低通的 −3 dB 转折点。|Distribute points evenly per decade. Drive the linearized low-pass filter with AC 1 and find its −3 dB corner.',
    freqRC,
    '.ac dec @n@ @lo@ @hi@k',
    'ac',
    ac,
    [
      ['n', '≥', 60],
      ['corner', '≥', 900],
      ['corner', '≤', 1200],
    ],
    {
      aim: '把转折点调至 1 kHz 附近，增加扫描密度。|Tune the corner near 1 kHz and sample more densely.',
      tip: '保持 1 kΩ，试试 150 nF。|Keep 1 kΩ and try 150 nF.',
    },
  )
  add(
    'dc',
    '.dc',
    '直流扫描|DC sweep',
    '逐点改变 V1 的直流值。分压器输出和输入成正比，换电阻能改变直线的斜率。|Step the DC value of V1. The resistor ratio determines the slope of this transfer curve.',
    [
      F('from', '初始电压|Start', 'V', -5, 0, 0.1, 0),
      F('to', '终止电压|Stop', 'V', 1, 8, 0.1, 5),
      F('inc', '增量|Increment', 'V', 0.01, 0.5, 0.01, 0.1),
      r,
    ],
    '.dc V1 @from@ @to@ @inc@',
    'dc',
    'V1 in 0 0\nR1 in out @r@k\nR2 out 0 1k\n{cmd}',
    [
      ['to', '=', 3.3],
      ['inc', '≤', 0.05],
    ],
  )
  add(
    'op',
    '.op',
    '直流工作点|Operating point',
    '只计算一个静态解。图中标出当前输入电压和输出电压，虚线延伸表示分压关系。|Solve a single DC bias point. The marked input and output sit on a reference divider characteristic.',
    [v, r],
    '.op',
    'op',
    div + '\n{cmd}',
    [
      ['out', '≥', 1.17],
      ['out', '≤', 1.23],
    ],
    {
      tip: '分压公式为 Vout = Vin × R2 / (R1 + R2)。R2 固定 1 kΩ。|Use Vout = Vin × R2 / (R1 + R2) with R2 = 1 kΩ.',
    },
  )
  add(
    'tf',
    '.tf',
    '直流传输函数|DC transfer function',
    '求 V(out) 对 V1 的小信号增益及输入、输出电阻。曲线斜率就是增益。|Find incremental gain from V1 to V(out), input resistance and output resistance. The slope is the gain.',
    [v, r],
    '.tf V(out) V1',
    'op',
    div + '\n{cmd}',
    [['gain', '=', 0.25]],
    { tip: '将上臂电阻设为下臂的三倍。|Set the upper resistor to three times the lower resistor.' },
  )
  add(
    'noise',
    '.noise',
    '噪声谱密度|Noise spectrum',
    '指定输出节点、参考输入源和频带。这里按热噪声模型显示电阻噪声经过 RC 后的幅度谱密度。|Select output, reference source and frequency range. This preview filters resistor thermal noise through the RC network.',
    [...freqRC, temp],
    '.noise V(out) V1 dec @n@ @lo@ @hi@k',
    'noise',
    ac + '\n.temp @temp@',
    [
      ['hi', '≥', 80],
      ['temp', '≥', 85],
    ],
  )
  add(
    'four',
    '.four',
    '傅里叶分量|Fourier components',
    '指定基频和谐波数。这里用 50% 占空比方波展示各次谐波，理想方波的偶次分量为零。|Set fundamental and harmonic count. An ideal 50% duty pulse has no even harmonics.',
    [F('n', '谐波次数|Harmonic count', '', 3, 25, 1, 7), a],
    '.four 250 @n@ V(in)',
    'four',
    'V1 in 0 PULSE(0 @a@ 0 1n 1n 1.999999m 4m)\nR1 in 0 1k\n.tran 0 16m 0 2u\n{cmd}',
    [['n', '≥', 15]],
  )
  add = topic(0, 'sweep')
  for (const [kind, min, max, n, step, goal, label, title, help] of [
    [
      'lin',
      10,
      501,
      50,
      1,
      300,
      '线性采样',
      'Linear sampling',
      '在整个频带均匀分配固定数量的频点。|Use a fixed number of points, equally spaced over the band.',
    ],
    [
      'oct',
      1,
      60,
      6,
      1,
      20,
      '倍频程采样',
      'Octave sampling',
      '每当频率翻倍就取指定数量的点。|Use the specified number of points for every doubling of frequency.',
    ],
  ]) {
    add(
      'ac' + kind,
      '.ac ' + kind,
      label + '|' + title,
      help,
      [
        F(
          'n',
          kind === 'lin' ? '总点数|Total points' : '每倍频点数|Points per octave',
          '',
          min,
          max,
          step,
          n,
        ),
        start,
        hi,
        r,
        c,
      ],
      '.ac ' + kind + ' @n@ @lo@ @hi@k',
      'ac',
      ac,
      [['n', '≥', goal]],
      { grid: kind },
    )
  }
  add(
    'steplin',
    '.step',
    '等间距扫描|Linear stepping',
    '起点到终点按固定增量取值。改变增量，数一数需要仿真几次。|Count the runs between the first and last values at a fixed increment.',
    [F('end', '终值|Stop', 'kΩ', 2, 8, 1, 4), F('stride', '增量|Step', 'kΩ', 0.5, 2, 0.5, 1), c],
    '.step param RV 1k @end@k @stride@k',
    'stepLin',
    src + '\nR1 in out {RV}\nC1 out 0 @c@n\n{cmd}\n' + run,
    [['runs', '=', 7]],
    {
      tip: '总次数等于终点减起点再除以增量，向下取整后加一。|Use floor((stop − start) / increment) + 1.',
    },
  )
  add(
    'temp',
    '.temp',
    '工作温度|Temperature',
    '改变有正温度系数的上臂电阻，观察输出漂移。标称温度是 27 °C，曲线展示整个温区供对照。|Change the upper resistor temperature and inspect output drift. Nominal temperature is 27 °C. The curve gives context across temperatures.',
    [temp, F('tc', '一阶温度系数|Linear coefficient', 'ppm/°C', 100, 5000, 100, 1500)],
    '.temp @temp@',
    'temp',
    'V1 in 0 3.3\nR1 in out 1k tc={@tc@*1u}\nR2 out 0 1k\n{cmd}\n.op',
    [
      ['temp', '=', 85],
      ['tc', '≥', 3000],
    ],
  )
  add(
    'steptemp',
    '.step temp',
    '温度角|Temperature corners',
    '对同一分压器依次做低温、常温和高温分析。|Run the same divider at cold, room and hot temperatures.',
    [F('cold', '低温|Cold', '°C', -55, 0, 5, -20), F('hot', '高温|Hot', '°C', 60, 150, 5, 80)],
    '.step temp list @cold@ 27 @hot@',
    'temp',
    'V1 in 0 3.3\nR1 in out 1k tc=0.0015\nR2 out 0 1k\n{cmd}\n.op',
    [
      ['cold', '≤', -40],
      ['hot', '≥', 125],
    ],
  )
  add = topic(0, 'measure')
  for (const [op, zh, en, expl] of [
    [
      'AVG',
      '平均值',
      'Mean',
      '计算窗内的时间平均值。整周期的无偏正弦波均值接近零。|Average over time. A zero-offset sine averages to zero over complete periods.',
    ],
    [
      'RMS',
      '有效值',
      'RMS',
      '先取平方再平均，最后开方。整周期正弦波的有效值约为峰值的 0.707 倍。|Square, average, and take a square root. A full-cycle sine has RMS near 0.707 times its amplitude.',
    ],
    [
      'MIN',
      '最小值',
      'Minimum',
      '记录指定时间范围内的最低点。|Record the lowest voltage inside the time window.',
    ],
    [
      'MAX',
      '最大值',
      'Maximum',
      '记录指定时间范围内的峰值。|Capture the highest value inside the time window.',
    ],
    [
      'PP',
      '峰峰值',
      'Peak to peak',
      '窗内的最大值减去最小值。|Subtract the minimum from the maximum in the window.',
    ],
    [
      'INTEG',
      '电压积分',
      'Integral',
      '把电压沿时间积分。正负面积会相互抵消。|Integrate voltage over time. Positive and negative areas cancel.',
    ],
  ]) {
    add(
      'meas' + op,
      '.meas ' + op,
      zh + '|' + en,
      expl,
      [F('t1', '起点|From', 'ms', 0, 4, 0.1, 1), F('t2', '终点|To', 'ms', 4.1, 10, 0.1, 7), a, f],
      '.meas tran result ' + op + ' V(in) FROM @t1@m TO @t2@m',
      'measure',
      sinus,
      [
        ['t1', '=', 2],
        ['t2', '=', 8],
        ['f', '=', 1],
      ],
      { op },
    )
  }
  add(
    'find',
    '.meas FIND',
    '定时取值|Sample at a time',
    '指定 AT 后的时间，读取这一时刻的输出。|Use AT to read a single sample of the output waveform.',
    [F('at', '取样时刻|Sample time', 'ms', 0.1, 7.9, 0.1, 1)],
    '.meas tran sample FIND V(out) AT @at@m',
    'pulse',
    tran,
    [['at', '=', 2.5]],
  )
  add(
    'when',
    '.meas WHEN',
    '寻找交点|Threshold crossing',
    '报告输出第一次上升到门限的时间。|Report the first rising crossing of a specified voltage.',
    [F('th', '门限|Threshold', 'V', 0.1, 3, 0.05, 1)],
    '.meas tran crossing WHEN V(out)=@th@ RISE=1',
    'pulse',
    tran,
    [['th', '=', 1.65]],
  )
  add(
    'trig',
    '.meas TRIG',
    '传播延时|Propagation delay',
    '分别指定输入触发和输出目标，计算第一次过阈值的时间差。|Subtract a trigger time at the input from the first target crossing at the output.',
    [F('th', '共同门限|Shared threshold', 'V', 0.1, 3, 0.05, 1.65)],
    '.meas tran delay TRIG V(in) VAL=@th@ RISE=1 TARG V(out) VAL=@th@ RISE=1',
    'pulse',
    tran,
    [['th', '=', 2.5]],
  )
  add(
    'save',
    '.save',
    '选择保存节点|Save nodes',
    '只将指定节点写入结果文件，减少大型电路的波形数据量。下方改变仿真时长，保存节点不变。|Write only selected nodes to the results. Change the simulation duration below while keeping the saved nodes fixed.',
    [stop],
    '.save V(in) V(out)',
    'pulse',
    src + '\n' + base + '\n.tran 0 @t@m\n{cmd}',
    [['t', '=', 16]],
  )
  add = topic(0, 'sources')
  add(
    'pulse',
    'PULSE',
    '脉冲激励|Pulse source',
    '依次设置低电平、高电平、延时、上升时间、下降时间、脉宽与周期。|Set low and high levels, delay, rise and fall times, pulse width, then period.',
    [
      a,
      d,
      F('w', '高电平时间|High time', 'ms', 0.1, 2.5, 0.1, 2),
      F('period', '周期|Period', 'ms', 3, 8, 0.1, 4),
    ],
    'V1 in 0 PULSE(0 @a@ @d@m 1u 1u @w@m @period@m)',
    'pulse',
    wave,
    [
      ['period', '=', 4],
      ['w', '=', 1],
      ['d', '=', 0],
    ],
  )
  add(
    'sine',
    'SINE',
    '正弦源|Sine source',
    '偏置平移整条曲线，幅值决定峰值，频率决定相同时间里能容纳多少个周期。|Offset shifts the trace. Amplitude sets the peak and frequency sets the number of cycles.',
    [F('offset', '偏置|Offset', 'V', -3, 3, 0.1, 0), a, f],
    'V1 in 0 SINE(@offset@ @a@ @f@k)',
    'sine',
    wave,
    [
      ['offset', '=', 1.5],
      ['a', '=', 1],
      ['f', '=', 2],
    ],
  )
  add(
    'pwl',
    'PWL',
    '分段线性激励|Piecewise linear',
    '按时间、电压成对输入折点。直线连接相邻点，最后一个值持续到仿真结束。|List time and voltage pairs. Linear segments connect them. The last value is held.',
    [
      a,
      F('rise', '到达峰值|Time to peak', 'ms', 0.2, 2, 0.1, 1),
      F('fall', '回到零点|Return to zero', 'ms', 3.1, 7.9, 0.1, 5),
    ],
    'V1 in 0 PWL(0 0 @rise@m @a@ 3m @a@ @fall@m 0)',
    'pwl',
    wave,
    [
      ['rise', '=', 0.5],
      ['fall', '=', 6],
    ],
  )
  add(
    'exp',
    'EXP',
    '指数激励|Exponential',
    '两个延时和时间常数分别决定上升、下降。观察信号通过 RC 后的第二次平滑。|Set separate delays and time constants for rise and decay. The RC load smooths it again.',
    [
      a,
      F('tr', '上升常数|Rise constant', 'ms', 0.1, 2, 0.1, 0.4),
      F('tf', '下降常数|Fall constant', 'ms', 0.1, 2, 0.1, 0.8),
    ],
    'V1 in 0 EXP(0 @a@ 0.1m @tr@m 4m @tf@m)',
    'exp',
    wave,
    [
      ['tr', '≥', 1.2],
      ['tf', '≤', 0.3],
    ],
  )
  add(
    'sffm',
    'SFFM',
    '单音调频|Single-tone FM',
    '调制指数控制相位摆动，瞬时频率随调制信号变化。|The modulation index sets phase deviation. Instantaneous frequency follows the modulating signal.',
    [
      F('carrier', '载波|Carrier', 'kHz', 1, 4, 0.1, 2),
      F('index', '调制指数|Index', '', 0.1, 3, 0.1, 0.8),
      F('mod', '调制频率|Modulation', 'Hz', 50, 300, 10, 200),
    ],
    'V1 in 0 SFFM(0 1 @carrier@k @index@ @mod@)',
    'fm',
    wave,
    [
      ['index', '≥', 2.5],
      ['mod', '=', 250],
    ],
  )
  const sineRun = sine + '\n{cmd}\nR2 out 0 1k\n' + run
  const scale = F('k', '增益|Gain', '×', 0.1, 5, 0.1, 2)
  add(
    'bsource',
    'B',
    '行为电压源|Behavioral voltage',
    '让输出按表达式跟随输入。在这里，限幅函数模拟饱和。|Define voltage with an expression. Here a limit function models clipping.',
    [scale, F('lim', '限幅|Limit', 'V', 0.5, 5, 0.1, 2), a, f],
    'B1 out 0 V=limit(V(in)*@k@,-@lim@,@lim@)',
    'clip',
    sineRun,
    [
      ['lim', '=', 1.2],
      ['k', '≥', 3],
    ],
  )
  add(
    'vcvs',
    'E · VCVS',
    '压控电压源|Voltage-controlled voltage',
    '前两个节点是输出，后两个是控制输入。理想源按常数比例放大差分电压。|The first pair are outputs and the next pair are control inputs. The source scales differential voltage.',
    [scale, a, f],
    'E1 out 0 in 0 @k@',
    'scale',
    sineRun,
    [
      ['k', '=', 0.5],
      ['a', '=', 2],
    ],
  )
  add(
    'vccs',
    'G · VCCS',
    '压控电流源|Voltage-controlled current',
    '跨导的单位为西门子。源电流流入 1 kΩ 电阻，在输出端转成电压。|Transconductance is measured in siemens. Source current through the 1 kΩ load creates voltage.',
    [F('k', '跨导|Transconductance', 'mS', 0.1, 5, 0.1, 1), a, f],
    'G1 0 out in 0 @k@m',
    'scale',
    sineRun,
    [
      ['k', '=', 2.5],
      ['a', '=', 1],
    ],
  )
  const sensor = sine + '\nR1 in sense 1k\nVsense sense 0 0\n{cmd}\nR2 out 0 1k\n' + run
  add(
    'cccs',
    'F · CCCS',
    '流控电流源|Current-controlled current',
    '在感测支路串入 0 V 电压源，再按比例复制它的电流。|Insert a 0 V sensor in the input branch and mirror its current by a specified ratio.',
    [scale, a, f],
    'F1 0 out Vsense @k@',
    'scale',
    sensor,
    [
      ['k', '=', 3],
      ['a', '=', 1],
    ],
  )
  add(
    'ccvs',
    'H · CCVS',
    '流控电压源|Current-controlled voltage',
    '跨阻把感测电流转换为输出电压。输入电阻为 1 kΩ。|Transresistance converts sensed current to voltage. The input resistor is 1 kΩ.',
    [F('k', '跨阻|Transresistance', 'kΩ', 0.1, 5, 0.1, 1.5), a, f],
    'H1 out 0 Vsense @k@k',
    'scale',
    sensor,
    [
      ['k', '=', 4],
      ['f', '=', 0.5],
    ],
  )
  add(
    'isource',
    'I · DC',
    '独立电流源|DC current source',
    '正电流由第一个节点流向第二个节点。这里从地向负载注入电流。|Positive current flows from the first terminal into the second. This source feeds the load from ground.',
    [F('ma', '电流|Current', 'mA', 0.1, 5, 0.1, 1), r],
    'I1 0 out @ma@m',
    'current',
    '{cmd}\nR1 out 0 @r@k\n.op',
    [['out', '=', 3.3]],
    { tip: '毫安乘以千欧得到伏特。|Milliamps times kilohms gives volts.' },
  )
  add = topic(0, 'model')
  const rcTask = [
    ['tau', '≥', 0.95],
    ['tau', '≤', 1.05],
  ]
  add(
    'resistor',
    'R',
    '电阻|Resistor',
    '更改串联电阻并比较方波和电容电压。RC 时间常数等于 R × C。|Change the series resistance and compare the pulse to capacitor voltage. The time constant is R × C.',
    [r, c],
    'R1 in out @r@k',
    'pulse',
    src + '\n{cmd}\nC1 out 0 @c@n\n' + run,
    rcTask,
  )
  add(
    'capacitor',
    'C',
    '电容|Capacitor',
    '电容储存电荷。相同电流下，容量越大，电压变化越慢。|A capacitor stores charge. For equal current, larger capacitance slows the voltage change.',
    [c, r],
    'C1 out 0 @c@n',
    'pulse',
    src + '\nR1 in out @r@k\n{cmd}\n' + run,
    [['tau', '≤', 0.2]],
  )
  add(
    'inductor',
    'L',
    '电感|Inductor',
    '观测串联 RL 中的电阻电压。电流不会瞬间跳变，时间常数是 L / R。|Observe the resistor in a series RL branch. Current cannot jump instantaneously. The time constant is L / R.',
    [F('l', '电感|Inductance', 'mH', 1, 100, 1, 30), F('ohm', '负载|Load', 'Ω', 10, 200, 5, 100)],
    'L1 in out @l@m Rser=0',
    'rl',
    src + '\n{cmd}\nR1 out 0 @ohm@\n' + run,
    [['tau', '=', 1]],
  )
  const diode = 'V1 in 0 0\nD1 in 0 demo\n{cmd}\n.dc V1 0 0.7 0.005'
  add(
    'diode',
    '.model D',
    '二极管模型|Diode model',
    '改变饱和电流和理想因子。这里用 27 °C 附近的指数模型展示正向电流。|Adjust saturation current and ideality. The preview uses the exponential model near 27 °C.',
    [
      F('is', '饱和电流|Saturation current', 'pA', 0.1, 10, 0.1, 1),
      F('n', '理想因子|Ideality', '', 1, 2, 0.05, 1.3),
    ],
    '.model demo D(Is=@is@p N=@n@)',
    'diode',
    diode,
    [
      ['is', '=', 2],
      ['n', '=', 1.5],
    ],
  )
  const w = F('w', '沟道宽度|Width', 'µm', 1, 50, 1, 10)
  const len = F('l', '沟道长度|Length', 'µm', 0.5, 5, 0.5, 1)
  const vt = F('vt', '阈值|Threshold', 'V', 0.3, 1.2, 0.05, 0.6)
  const mos = 'Vg g 0 0\nVd d 0 1.8\n'
  add(
    'nmos',
    'M · NMOS',
    '场效应管|NMOS transistor',
    '端口顺序为漏、栅、源、体。增大宽长比，观察长沟道近似下的转移曲线。|Connect drain, gate, source and body in order. Increase W/L on a long-channel transfer curve.',
    [w, len],
    'M1 d g 0 0 nch W=@w@u L=@l@u',
    'mos',
    mos + '{cmd}\n.model nch NMOS(Level=1 Vto=0.6 Kp=100u)\n.dc Vg 0 1.8 0.01',
    [['ratio', '=', 20]],
  )
  add(
    'modelmos',
    '.model NMOS',
    '阈值与跨导|Threshold & process gain',
    '定义示例 Level 1 模型。Vto 设置开启门槛，Kp 缩放漏电流。|Define an illustrative level 1 model. Vto sets threshold and Kp scales drain current.',
    [vt, F('kp', '工艺跨导参数|Process gain', 'µA/V²', 50, 300, 10, 100)],
    '.model nch NMOS(Level=1 Vto=@vt@ Kp=@kp@u)',
    'mos',
    mos + 'M1 d g 0 0 nch W=10u L=1u\n{cmd}\n.dc Vg 0 1.8 0.01',
    [
      ['vt', '=', 0.45],
      ['kp', '=', 200],
    ],
  )
  add(
    'subckt',
    '.subckt',
    '封装子电路|Subcircuit definition',
    '用 .subckt 和 .ends 包住一段电路，再用 X 元件调用。形参 RV 指定默认阻值。|Wrap a network in .subckt and .ends. An X instance uses its default RV value.',
    [r],
    '.subckt filter a b params: RV=@r@k',
    'pulse',
    '{cmd}\nR1 a b {RV}\nC1 b 0 470n\n.ends filter\n' + src + '\nX1 in out filter\n' + run,
    [['r', '=', 2.2]],
  )
  add(
    'xsub',
    'X',
    '子电路实例|Subcircuit instance',
    '传入节点，覆盖子电路默认参数。节点位置对应子电路声明顺序。|Pass nodes in declaration order and override a subcircuit parameter.',
    [r, c],
    'X1 in out filter RV=@r@k CV=@c@n',
    'pulse',
    '.subckt filter a b params: RV=1k CV=470n\nR1 a b {RV}\nC1 b 0 {CV}\n.ends filter\n' +
      src +
      '\n{cmd}\n' +
      run,
    rcTask,
  )
  add = topic(0, 'setup')
  add(
    'param',
    '.param',
    '命名参数|Named parameter',
    '为阻值和容值命名，再用花括号引用。调整任一参数即可改变时间常数。|Name values and reference them in braces. Both parameters change the time constant.',
    [r, c],
    '.param RV=@r@k CV=@c@n',
    'pulse',
    src + '\n{cmd}\nR1 in out {RV}\nC1 out 0 {CV}\n' + run,
    [
      ['tau', '≥', 1.45],
      ['tau', '≤', 1.55],
    ],
  )
  add(
    'func',
    '.func',
    '定义函数|User function',
    '定义可复用的表达式，再从行为源调用。试着反相并缩小正弦信号。|Define an expression and call it from a behavioral source. Invert and attenuate a sine.',
    [F('k', '系数|Factor', '×', -3, 3, 0.1, 1), a, f],
    '.func scaleSig(x) {x*(@k@)}',
    'scale',
    sine + '\n{cmd}\nB1 out 0 V=scaleSig(V(in))\n' + run,
    [['k', '=', -0.5]],
  )
  add(
    'ic',
    '.ic',
    '初始电压|Initial condition',
    '用初始条件给电容预充电。放电到初始电压的 36.8% 约需一个时间常数。|Precharge a capacitor. Discharging to 36.8% takes about one time constant.',
    [F('init', '初始电压|Initial voltage', 'V', 0.1, 5, 0.1, 2), r, c],
    '.ic V(out)=@init@',
    'discharge',
    'R1 out 0 @r@k\nC1 out 0 @c@n\n{cmd}\n' + run,
    [
      ['init', '=', 3.3],
      ['tau', '=', 1],
    ],
  )
  add(
    'nodeset',
    '.nodeset',
    '初始猜值|Initial guess',
    '给直流求解器一个起始猜值。线性分压器最终仍会收敛到相同的工作点。|Give the DC solver a starting guess. A linear divider still settles at the same solution.',
    [F('guess', '猜值|Guess', 'V', 0, 3.3, 0.05, 0.5), v, r],
    '.nodeset V(out)=@guess@',
    'op',
    div + '\n{cmd}\n.op',
    [
      ['guess', '=', 1.65],
      ['out', '=', 1.65],
    ],
  )
  add(
    'reltol',
    '.options reltol',
    '相对容差|Relative tolerance',
    '缩小相对容差通常会增加求解开销。图形显示理想 RC 参考曲线，真实迭代误差要在求解器中比较。|Tighter tolerance can increase solver cost. This plot is the ideal RC reference. Compare iteration errors in the solver.',
    [F('tol', '相对容差|Relative tolerance', '', 0.0001, 0.005, 0.0001, 0.001), stop],
    '.options reltol=@tol@',
    'pulse',
    src + '\n' + base + '\n{cmd}\n.tran 0 @t@m',
    [['tol', '≤', 0.0002]],
  )
  add(
    'compression',
    '.options plotwinsize',
    '禁用波形压缩|Disable compression',
    '设为 0 停止有损波形压缩，有助于频谱与小纹波测量。图上展示压缩前的参考曲线。|Zero disables lossy waveform compression, useful for spectra and ripple. The preview shows the uncompressed reference.',
    [F('win', '压缩窗口|Window', '', 0, 500, 10, 300), stop],
    '.options plotwinsize=@win@',
    'pulse',
    src + '\n' + base + '\n{cmd}\n.tran 0 @t@m',
    [
      ['win', '=', 0],
      ['t', '≥', 12],
    ],
  )
})(globalThis.Quest)
