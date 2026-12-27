;(function ({ topic, field: F }) {
  // Generic Spectre examples use built-in primitives. No foundry model is required.
  const r = F('r', '电阻|Resistance', 'kΩ', 0.1, 10, 0.1, 1)
  const c = F('c', '负载电容|Load', 'pF', 0.1, 10, 0.1, 1.2)
  const a = F('a', '电源幅度|Supply amplitude', 'V', 0.1, 3.3, 0.1, 1.8)
  const v = F('v', '电源电压|Supply', 'V', 0.1, 3.3, 0.1, 1.8)
  const t = F('t', '终止时间|Stop time', 'ns', 10, 100, 1, 30)
  const dt = F('dt', '最大步长|Max step', 'ps', 5, 200, 5, 100)
  const n = F('n', '每十倍频点数|Points per decade', '', 5, 100, 5, 20)
  const lo = F('lo', '起始频率|Start frequency', 'Hz', 1, 100, 1, 10)
  const hi = F('hi', '终止频率|Stop frequency', 'kHz', 1, 100, 1, 20)
  const nf = F('c', '负载电容|Load', 'nF', 10, 1000, 10, 470)
  const freq = [lo, hi, n, r, nf]
  const seq = 'Vin (in 0) vsource type=pulse val0=0 val1=1.8 rise=10p fall=10p width=5n period=10n'
  const filter = 'R1 (in out) resistor r=@r@k\nC1 (out 0) capacitor c=@c@p'
  const pulse = seq + '\n' + filter + '\n{cmd}'
  const fast = seq + '\nR1 (in out) resistor r=1k\nC1 (out 0) capacitor c=1.2p'
  const divider =
    'Vin (in 0) vsource type=dc dc=@v@\nR1 (in out) resistor r=@r@k\nR2 (out 0) resistor r=1k'
  const ac =
    'Vin (in 0) vsource type=dc dc=0 mag=1\nR1 (in out) resistor r=@r@k\nC1 (out 0) capacitor c=@c@n\n{cmd}'
  const run = 'time1 tran stop=30n maxstep=50p'
  let add = topic(1, 'analyses')
  add(
    'sptran',
    'tran',
    '瞬态与步长|Transient and max step',
    'Spectre 用实例名加分析类型。stop 限制总时长，maxstep 约束自适应步长。这里用纳秒和皮秒观察片内 RC。|Name the analysis, then choose its type. Set duration with stop and bound the adaptive step with maxstep. This example uses ns and ps.',
    [t, dt, r, c],
    'time1 tran stop=@t@n maxstep=@dt@p',
    'icpulse',
    pulse,
    [
      ['t', '≥', 50],
      ['dt', '≤', 25],
    ],
    { aim: '观察五次充放电并缩短求解步长。|Capture five charge cycles with smaller steps.' },
  )
  add(
    'spdc',
    'dc',
    '偏置解|DC bias',
    'dc 计算静态工作点。用右侧的分压电阻把偏置调到目标电平。|Solve the static operating point. Tune the divider to set the bias voltage.',
    [v, r],
    'bias dc',
    'op',
    divider + '\n{cmd}',
    [
      ['out', '≥', 0.59],
      ['out', '≤', 0.61],
    ],
    { tip: '电源取 1.8 V，上臂取 2 kΩ。|Use a 1.8 V rail and a 2 kΩ upper resistor.' },
  )
  add(
    'spsweep',
    'dc param',
    '参数扫描|DC parameter sweep',
    '在 parameters 中声明 vinp，随后对它做等间距扫描。|Declare vinp in parameters, then sweep its value uniformly.',
    [
      F('to', '末端电压|Stop voltage', 'V', 1, 3.3, 0.1, 1.8),
      F('inc', '步进|Step', 'mV', 5, 100, 5, 50),
      r,
    ],
    'transfer dc param=vinp start=0 stop=@to@ step=@inc@m',
    'dc',
    'parameters vinp=0\nVin (in 0) vsource dc=vinp\nR1 (in out) resistor r=@r@k\nR2 (out 0) resistor r=1k\n{cmd}',
    [
      ['to', '=', 1.2],
      ['inc', '≤', 10],
    ],
  )
  add(
    'spac',
    'ac',
    '交流频率响应|AC sweep',
    '用交流幅值为 1 V 的源驱动 RC，dec 指定每十倍频的采样点数。|Drive an RC network with AC magnitude 1 V. Use dec to choose points per decade.',
    freq,
    'resp ac start=@lo@ stop=@hi@k dec=@n@',
    'ac',
    ac,
    [
      ['n', '≥', 70],
      ['hi', '≥', 50],
    ],
  )
  add(
    'splin',
    'ac lin',
    '线性频率响应|Linear frequency sweep',
    'lin 是全区间的线性采样点数。观察低频转折处需要多高的分辨率。|lin sets a total count with linear spacing. Inspect the resolution around the low-frequency corner.',
    [lo, hi, F('n', '点数|Total points', '', 10, 500, 10, 50), r, nf],
    'resp ac start=@lo@ stop=@hi@k lin=@n@',
    'ac',
    ac,
    [
      ['n', '≥', 200],
      ['hi', '≤', 5],
    ],
    { grid: 'lin' },
  )
  add(
    'spnoise',
    'noise',
    '输出噪声|Output noise',
    '选择输出端口和参考输入源，估算等效噪声。此处只展示电阻热噪声通过低通后的输出。|Select output terminals and a reference input. The preview shows output noise from the filtered resistor only.',
    freq,
    'nout (out 0) noise start=@lo@ stop=@hi@k dec=@n@ iprobe=Vin',
    'noise',
    ac,
    [
      ['r', '≥', 4],
      ['hi', '≥', 40],
    ],
  )
  add(
    'spnest',
    'sweep',
    '嵌套分析|Nested sweep',
    '对不同电阻值重复执行瞬态分析。每条彩线是一组独立的工作条件。|Repeat the enclosed transient analysis at different resistance values. Each color is a separate run.',
    [
      F('low', '小电阻|Small R', 'kΩ', 0.1, 0.9, 0.1, 0.5),
      F('mid', '中电阻|Medium R', 'kΩ', 1, 2, 0.1, 1),
      F('high', '大电阻|Large R', 'kΩ', 2.5, 10, 0.5, 4),
      c,
    ],
    'test sweep param=rv values=[@low@k @mid@k @high@k] {\n  inner tran stop=30n maxstep=50p\n}',
    'icstep',
    'parameters rv=1k\n' + seq + '\nR1 (in out) resistor r=rv\nC1 (out 0) capacitor c=@c@p\n{cmd}',
    [
      ['mid', '=', 1.5],
      ['high', '=', 8],
    ],
  )
  add(
    'spstrobe',
    'strobeperiod',
    '频谱前的等间隔采样|Uniform sampling',
    '指定结果输出的时间间隔，方便后续频谱分析。它与限制求解步长的 maxstep 用途不同。|Request uniform output times before spectral analysis. maxstep controls the integration step separately.',
    [t, F('strobe', '输出间隔|Strobe period', 'ps', 25, 1000, 25, 500)],
    'tim tran stop=@t@n strobeperiod=@strobe@p',
    'icpulse',
    fast + '\n{cmd}',
    [
      ['strobe', '=', 100],
      ['t', '=', 40],
    ],
  )
  add(
    'spacc',
    'errpreset',
    '精度预设|Accuracy preset',
    'conservative 选择较严格的误差预设。图中是理想参考响应，实际开销和误差应在 Spectre 比较。|conservative requests tighter tolerances. Use the ideal reference here, then compare cost and error in Spectre.',
    [t, dt],
    'tim tran stop=@t@n maxstep=@dt@p errpreset=conservative',
    'icpulse',
    fast + '\n{cmd}',
    [['dt', '=', 10]],
  )
  add = topic(1, 'chip')
  add(
    'spvp',
    'vsource pulse',
    '片内脉冲|Pulse stimulus',
    '设置低电平、高电平与翻转节奏。固定边沿各为 10 ps。|Choose voltage levels and repetition. Each edge is fixed at 10 ps.',
    [
      a,
      F('w', '脉宽|Width', 'ns', 0.5, 7, 0.5, 5),
      F('period', '周期|Period', 'ns', 8, 24, 1, 10),
      r,
      c,
    ],
    'Vin (in 0) vsource type=pulse val0=0 val1=@a@ rise=10p fall=10p width=@w@n period=@period@n',
    'icpulse',
    '{cmd}\n' + filter + '\n' + run,
    [
      ['a', '=', 1.2],
      ['period', '=', 12],
      ['w', '=', 3],
    ],
  )
  add(
    'spvs',
    'vsource sine',
    '正弦小信号|Sinusoidal stimulus',
    'sinedc 给出时域偏置，ampl 是峰值。调整偏置让输入落在供电范围内。|sinedc sets time-domain offset. ampl specifies peak amplitude. Fit the sine between the rails.',
    [
      F('offset', '直流偏置|DC offset', 'V', 0, 1.8, 0.1, 0.5),
      F('a', '交流峰值|AC amplitude', 'V', 0.05, 1, 0.05, 0.8),
      F('f', '频率|Frequency', 'kHz', 0.5, 5, 0.5, 1),
    ],
    'Vin (in 0) vsource type=sine sinedc=@offset@ ampl=@a@ freq=@f@k',
    'sine',
    '{cmd}\nR1 (in out) resistor r=1k\nC1 (out 0) capacitor c=470n\ntime1 tran stop=8m maxstep=5u',
    [
      ['offset', '=', 0.9],
      ['a', '≤', 0.5],
    ],
  )
  add(
    'spvi',
    'isource',
    '偏置电流|Bias current',
    '向接地负载注入恒流，观察负载电压。|Source constant current into a grounded load and inspect its voltage.',
    [F('ma', '偏置电流|Bias current', 'mA', 0.01, 2, 0.01, 0.3), r],
    'Iin (0 out) isource type=dc dc=@ma@m',
    'current',
    '{cmd}\nR1 (out 0) resistor r=@r@k\nop1 dc',
    [['out', '=', 0.9]],
  )
  add(
    'spr',
    'resistor',
    '阻值与延时|Resistance & delay',
    '在片上负载不变时，提高电阻会增加时间常数。|With the same on-chip load, increasing resistance increases the time constant.',
    [r, c],
    'R1 (in out) resistor r=@r@k',
    'icpulse',
    seq + '\n{cmd}\nC1 (out 0) capacitor c=@c@p\n' + run,
    [['tau', '=', 2.4]],
  )
  add(
    'spc',
    'capacitor',
    '片上电容|On-chip capacitor',
    '加大负载抑制高频分量，但留给电平恢复的时间越来越少。|A larger load attenuates fast components and slows settling.',
    [c, r],
    'C1 (out 0) capacitor c=@c@p',
    'icpulse',
    seq + '\nR1 (in out) resistor r=@r@k\n{cmd}\n' + run,
    [['tau', '≤', 0.5]],
  )
  add(
    'spl',
    'inductor',
    '串联谐振|Series resonance',
    '在串联 RLC 中，电感与电容的电抗相消时负载分到最高电压。|In a series RLC circuit the load sees the peak voltage when the two reactances cancel.',
    [F('l', '电感|Inductance', 'nH', 1, 20, 0.1, 6.8), c, F('ohm', '负载|Load', 'Ω', 5, 100, 5, 25)],
    'L1 (in a) inductor l=@l@n',
    'resonance',
    'Vin (in 0) vsource dc=0 mag=1\n{cmd}\nC1 (a out) capacitor c=@c@p\nR1 (out 0) resistor r=@ohm@\na1 ac start=100M stop=20G dec=100',
    [
      ['resonance', '≥', 2.38],
      ['resonance', '≤', 2.42],
    ],
    { tip: '试试 4.4 nH 与 1 pF。|Try 4.4 nH with 1 pF.' },
  )
  add(
    'spmos',
    'mos1',
    '长沟道转移特性|Long-channel transfer',
    '通用一级 NMOS 教学模型，不含工艺库。扫描栅压查看导通后漏电流的上升。|Sweep gate voltage on a generic level 1 NMOS. This is an educational model without a PDK.',
    [
      F('w', '沟道宽度|Channel width', 'µm', 1, 50, 1, 10),
      F('l', '沟道长度|Channel length', 'µm', 0.5, 5, 0.5, 1),
      F('vt', '阈值|Threshold', 'V', 0.3, 1.2, 0.05, 0.6),
    ],
    'M1 (d g 0 0) nch w=@w@u l=@l@u',
    'mos',
    'parameters vg=0\nVgate (g 0) vsource dc=vg\nVdrain (d 0) vsource dc=1.8\nmodel nch mos1 type=n vto=@vt@ kp=100u\n{cmd}\ncurve dc param=vg start=0 stop=1.8 step=0.01\nsave Vdrain:p',
    [
      ['ratio', '=', 30],
      ['vt', '=', 0.5],
    ],
  )
  add(
    'spvcvs',
    'vcvs',
    '理想电压增益|Ideal voltage gain',
    '用受控源建立理想增益级。这里没有压摆率或电源轨限制。|Drive an ideal gain stage with a controlled source. This model has no slew or supply limits.',
    [F('k', '增益|Gain', '×', 0.5, 10, 0.5, 2), F('a', '输入峰值|Input peak', 'V', 0.05, 1, 0.05, 0.2)],
    'E1 (out 0 in 0) vcvs gain=@k@',
    'scale',
    'Vin (in 0) vsource type=sine sinedc=0 ampl=@a@ freq=1k\n{cmd}\nR1 (out 0) resistor r=1k\ntim tran stop=8m maxstep=5u',
    [
      ['k', '=', 5],
      ['a', '=', 0.1],
    ],
  )
  add = topic(1, 'config')
  add(
    'spparam',
    'parameters',
    '设计变量|Design variables',
    '在网表开头统一声明电阻、电容，按名称传给器件。|Declare resistance and capacitance at the top and pass them by name.',
    [r, c],
    'parameters rv=@r@k cv=@c@p',
    'icpulse',
    '{cmd}\n' + seq + '\nR1 (in out) resistor r=rv\nC1 (out 0) capacitor c=cv\n' + run,
    [['tau', '=', 3]],
  )
  add(
    'spsub',
    'subckt',
    '层次化模块|Hierarchy',
    '把 RC 封装为带参数的模块。端口 a 是输入，b 是输出。|Wrap the RC in a parameterized cell with input a and output b.',
    [r, c],
    'subckt cell (a b)\nparameters rv=@r@k cv=@c@p\nR0 (a b) resistor r=rv\nC0 (b 0) capacitor c=cv\nends cell',
    'icpulse',
    '{cmd}\n' + seq + '\nX1 (in out) cell\n' + run,
    [['tau', '=', 0.8]],
  )
  add(
    'spopt',
    'options',
    '求解容差|Solver tolerances',
    'reltol 约束相对误差，vabstol 和 iabstol 控制绝对误差。浏览器显示参考曲线，不模拟迭代过程。|reltol sets relative tolerance. vabstol and iabstol control absolute tolerance. The preview omits solver iterations.',
    [
      F('rel', '相对容差|Relative tolerance', '', 0.0001, 0.005, 0.0001, 0.001),
      F('va', '电压绝对容差|Voltage tolerance', 'µV', 1, 20, 1, 5),
      F('ia', '电流绝对容差|Current tolerance', 'pA', 1, 20, 1, 5),
      r,
      c,
    ],
    'simopt options reltol=@rel@ vabstol=@va@u iabstol=@ia@p',
    'icpulse',
    seq + '\n' + filter + '\n{cmd}\n' + run,
    [
      ['rel', '≤', 0.0002],
      ['va', '=', 1],
      ['ia', '=', 1],
    ],
  )
  add(
    'sptemp',
    'temp / tnom',
    '温度设置|Simulation temperature',
    '设仿真温度并保持建模标称温度为 27 °C，观察正温度系数引起的漂移。|Change ambient temperature at a fixed nominal 27 °C and inspect positive temperature drift.',
    [F('temp', '温度|Temperature', '°C', -40, 125, 1, 27)],
    'opts options temp=@temp@ tnom=27',
    'temp',
    '{cmd}\nVin (in 0) vsource dc=3.3\nR1 (in out) resistor r=1k tc1=0.0015\nR2 (out 0) resistor r=1k\nop1 dc',
    [['temp', '=', 125]],
  )
  add(
    'spic',
    'ic',
    '节点初值|Initial node value',
    '为无源放电网络指定起始电压。观察第一个时间常数内的电压变化。|Set the initial node voltage of a discharge network. Watch the first time constant.',
    [F('init', '初始电压|Initial voltage', 'V', 0.1, 3.3, 0.1, 1.8), r, nf],
    'ic out=@init@',
    'discharge',
    'R1 (out 0) resistor r=@r@k\nC1 (out 0) capacitor c=@c@n\n{cmd}\nt1 tran stop=8m maxstep=10u',
    [
      ['init', '=', 1.2],
      ['tau', '=', 1],
    ],
  )
  for (const [key, label, title, cmd, help, target] of [
    [
      'spsave',
      'save',
      '保存信号|Save signals',
      'save in out Vin:p',
      '用节点名指定电压，用实例名加端口指定支路电流。预览展示两个电压。|Node names select voltages and instance terminals select currents. The preview shows both voltages.',
      50,
    ],
    [
      'spsel',
      'saveOptions',
      '选择性保存|Selective saving',
      'saveOptions options save=selected\nsave out',
      '仅保留指定的输出，减少长时间仿真的数据量。输入在预览中仅供参考。|Only retain requested outputs. The input is shown as a reference in the preview.',
      60,
    ],
    [
      'spinfo',
      'info',
      '导出工作点|Operating-point report',
      'finalTimeOP info what=oppoint where=rawfile',
      '在瞬态完成后记录最终工作点，用于检查器件状态。|Record final operating point information after the transient analysis.',
      45,
    ],
  ])
    add(
      key,
      label,
      title,
      help,
      [t, r, c],
      cmd,
      'icpulse',
      seq + '\n' + filter + '\ntime1 tran stop=@t@n\n{cmd}',
      [
        ['t', '=', target],
        ['tau', '=', 1],
      ],
    )
})(globalThis.Quest)
