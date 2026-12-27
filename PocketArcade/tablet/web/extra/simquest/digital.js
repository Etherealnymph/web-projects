;(function ({ topic, field: F }) {
  const h = F(
    'h',
    '半周期|Half period',
    'ns',
    3,
    11,
    2,
    5,
    '相邻翻转间隔。完整时钟周期是这里的两倍。|A full clock period takes two toggles.',
  )
  const u = F('u', 'A 翻转间隔|A toggle interval', 'ns', 2, 20, 2, 8)
  const b = F('b', 'B 翻转间隔|B toggle interval', 'ns', 4, 30, 2, 14)
  const t = F('t', '运行时长|Run time', 'ns', 40, 200, 10, 80)
  const count = F('count', '翻转次数|Toggle count', '', 2, 20, 1, 6)
  const delay = F('delay', '延迟|Delay', 'ns', 1, 7, 1, 2)
  const n = F('sample', '采样时刻|Sample at', 'ns', 1, 38, 1, 12)
  const param = F('sel', '选择位|Select bit', '', 0, 1, 1, 0)
  const stamp = String.fromCharCode(96) + 'timescale 1ns/1ps'
  const pre = 'module tb;\n  logic clk=0, a=0, b=0;\n'
  const stim = '  always #@h@ clk = ~clk;\n  always #@u@ a <= ~a;\n  always #@b@ b <= ~b;\n'
  const end = '  initial begin\n    #@t@;\n    $finish;\n  end\nendmodule'
  const wave = '  initial $monitor("%0t  clk=%b a=%b b=%b q=%b", $time, clk, a, b, q);\n'
  const harness = (body, replace = '') =>
    stamp +
    '\n' +
    pre +
    (replace ? stim.replace(replace, '  {cmd}') : stim) +
    '  ' +
    body +
    '\n' +
    wave +
    end
  const logic = 'wire q;\n  {cmd}'
  const seq = 'logic q=0;\n  {cmd}'
  const pass = 'wire q = a;'
  const example = (body = pass) => harness(body + '\n  {cmd}')
  const standard = [h, u, b, t]
  const qname = 'q'
  let add = topic(2, 'time')
  add(
    'svclock',
    'always #',
    '周期时钟|Periodic clock',
    '每经过半周期翻转一次时钟。时间单位为 ns，频率等于 1000 除以纳秒周期，单位 MHz。|Toggle clk every half period. With time in ns, divide 1000 by the full period to get MHz.',
    standard,
    'always #@h@ clk = ~clk;',
    'digital',
    harness(pass, '  always #@h@ clk = ~clk;'),
    [
      ['freq', '=', 100],
      ['t', '≥', 100],
    ],
    {
      aim: '产生 100 MHz 时钟并记录至少十个周期。|Generate a 100 MHz clock and capture at least ten cycles.',
      action: 'pass',
    },
  )
  add(
    'svtime',
    String.fromCharCode(96) + 'timescale',
    '时间单位与精度|Time unit and precision',
    '1 ns 是延时单位，1 ps 是舍入精度。#5 就是五个时间单位。|The delay unit is 1 ns with 1 ps rounding precision. #5 spans five time units.',
    standard,
    stamp,
    'digital',
    harness(pass).replace(stamp, '{cmd}'),
    [
      ['h', '=', 7],
      ['u', '=', 10],
    ],
    { action: 'pass' },
  )
  add(
    'svdelay',
    'initial #',
    '延时激励|Delayed stimulus',
    'initial 只从零时刻执行一次。等待指定时间后置位 q，随后一直保持。|initial runs once from time zero. Set q after the specified delay, then hold it.',
    [n, ...standard],
    'initial #@sample@ q = 1;',
    'digital',
    harness(seq),
    [['sample', '=', 25]],
    { action: 'single' },
  )
  add(
    'svrep',
    'repeat',
    '定次翻转|Finite toggles',
    '重复指定次数，以半周期为间隔翻转。偶数次翻转后信号回到低电平。|Repeat a fixed number of toggles. An even count returns the initial low state.',
    [count, ...standard],
    'initial repeat (@count@) #@h@ q = ~q;',
    'digital',
    harness(seq),
    [
      ['count', '=', 10],
      ['h', '=', 5],
    ],
    { action: 'repeat' },
  )
  add(
    'svforever',
    'forever',
    '连续激励|Continuous stimulus',
    'forever 内必须有推进仿真时间的等待事件。这里让 q 随时钟同步翻转。|Wait for time or an event inside a forever loop. Toggle q in step with the clock.',
    standard,
    'initial forever #@h@ q = ~q;',
    'digital',
    harness(seq),
    [
      ['h', '=', 3],
      ['t', '=', 60],
    ],
    { action: 'clk' },
  )
  add(
    'svwait',
    'wait',
    '等待条件|Wait for condition',
    '等到 A、B 同为 1，再置位 q。条件消失后，q 仍保持高电平。|Raise q when A and B first become high together. q stays high after that moment.',
    standard,
    'initial begin wait(a && b); q = 1; end',
    'digital',
    harness(seq),
    [
      ['u', '=', 12],
      ['b', '=', 16],
    ],
    { action: 'wait' },
  )
  add(
    'svfor',
    'for',
    '计数激励|Counted stimulus',
    '循环变量控制重复次数，每次等待一个输入间隔并翻转 q。|Use a loop variable to count toggles separated by a delay.',
    [count, ...standard],
    'initial for (int i=0; i<@count@; i++) #@u@ q = ~q;',
    'digital',
    harness(seq),
    [
      ['count', '=', 7],
      ['u', '=', 6],
    ],
    { action: 'for' },
  )
  add(
    'svassignDelay',
    'assign #',
    '门延时|Gate delay',
    '给连续赋值增加惯性延迟。短于延迟的脉冲会被滤掉，开头可能处于未知状态。|Delay a continuous assignment. Pulses shorter than the inertial delay are suppressed. The output may start unknown.',
    [delay, ...standard],
    'assign #@delay@ q = a;',
    'digital',
    harness(logic),
    [
      ['delay', '=', 5],
      ['u', '=', 10],
    ],
    { action: 'delay' },
  )
  add = topic(2, 'logic')
  for (const [id, label, title, help, exp, aa, bb] of [
    [
      'and',
      'assign &',
      '与门|AND',
      '两个输入均为 1 时输出才为 1。|Both inputs must be high.',
      'a & b',
      6,
      10,
    ],
    [
      'or',
      'assign |',
      '或门|OR',
      '至少一个输入为 1 时，输出为 1。|Either high input sets q.',
      'a | b',
      10,
      12,
    ],
    [
      'xor',
      'assign ^',
      '异或门|XOR',
      '两路输入不同时输出为 1。让两路同步翻转，观察异或输出。|Unequal inputs set q. Toggle both in sync and inspect XOR.',
      'a ^ b',
      10,
      10,
    ],
    [
      'nand',
      'nand',
      '与非门|NAND',
      '同时为 1 时输出低电平，其余组合为高。|Both inputs high drive q low. Other pairs drive it high.',
      '~(a & b)',
      12,
      8,
    ],
    [
      'nor',
      'nor',
      '或非门|NOR',
      '两路都为 0 时才输出 1。|Only two low inputs produce a high output.',
      '~(a | b)',
      4,
      10,
    ],
    [
      'same',
      '==',
      '相等比较|Equality',
      '两路值相等时输出高电平。此处输入只会取 0 或 1。|Equal input bits drive q high. This example uses known bits.',
      'a == b',
      6,
      6,
    ],
    [
      'reduce',
      '&{a,b,clk}',
      '归约与|Reduction AND',
      '拼成三位向量，再把所有位做与运算。|Concatenate three bits and AND-reduce the resulting vector.',
      '&{a,b,clk}',
      12,
      18,
    ],
    [
      'mux',
      '? :',
      '二选一|Multiplexer',
      '用时钟电平作为选择位，高电平选 A，低电平选 B。|Select A while clk is high, otherwise B.',
      'clk ? a : b',
      14,
      10,
    ],
  ]) {
    const code = ['nand', 'nor'].includes(id) ? id + ' (q, a, b);' : 'assign q = ' + exp + ';'
    add(
      'sv' + id,
      label,
      title,
      help,
      standard,
      code,
      'digital',
      harness(logic),
      [
        ['u', '=', aa],
        ['b', '=', bb],
      ],
      {
        action: id,
        aim: '设置两路输入节奏，检查输出真值。|Set both input rates and inspect the truth table.',
      },
    )
  }
  add(
    'svlocal',
    'localparam',
    '局部常量|Local parameter',
    '固定的选择位决定输出跟随哪个输入。localparam 不能在实例化时覆盖。|A fixed selection chooses the input. A localparam cannot be overridden at instantiation.',
    [param, ...standard],
    "localparam bit SEL = 1'b@sel@;",
    'digital',
    harness('{cmd}\n  wire q = SEL ? a : b;'),
    [
      ['sel', '=', 1],
      ['u', '=', 12],
    ],
    { action: 'select' },
  )
  add(
    'svcomb',
    'always_comb',
    '组合过程|Combinational block',
    '组合逻辑中为所有输入情况赋值，可以避免意外锁存。|Assign all paths in a combinational block to avoid unintended latches.',
    standard,
    'always_comb begin\n    if (clk) q = a;\n    else q = b;\n  end',
    'digital',
    harness('logic q;\n  {cmd}'),
    [
      ['h', '=', 7],
      ['u', '=', 4],
    ],
    { action: 'mux' },
  )
  add(
    'svcase',
    'case',
    '分支译码|Case decoding',
    '把两位输入译码成一个独热输出，只在二进制 10 时置位。|Decode one selected pair. Only binary 10 raises q.',
    standard,
    "always_comb begin\n    case ({a,b})\n      2'b10: q = 1;\n      default: q = 0;\n    endcase\n  end",
    'digital',
    harness('logic q;\n  {cmd}'),
    [
      ['u', '=', 10],
      ['b', '=', 20],
    ],
    { action: 'decode' },
  )
  add(
    'svfunc',
    'function automatic',
    '组合函数|Automatic function',
    '把无时间延迟的组合计算封装成函数，例如三输入多数表决。|Wrap a zero-time calculation in a function. This example votes on three inputs.',
    standard,
    'function automatic logic vote(input logic x,y,z);\n    return (x & y) | (x & z) | (y & z);\n  endfunction',
    'digital',
    harness('{cmd}\n  wire q=vote(a,b,clk);'),
    [
      ['u', '=', 12],
      ['b', '=', 16],
    ],
    { action: 'vote' },
  )
  add = topic(2, 'seq')
  for (const [id, label, title, help, code, period, input] of [
    [
      'posedge',
      '@(posedge)',
      '上升沿采样|Rising edge',
      '上升沿复制 A，其他时间保持 q。|Sample A on rising clock edges and hold between edges.',
      'always @(posedge clk) q <= a;',
      5,
      12,
    ],
    [
      'negedge',
      '@(negedge)',
      '下降沿采样|Falling edge',
      '下降沿采样。当 A 在同一时刻通过非阻塞赋值翻转，采样读到的是翻转前的值。|Sample on falling edges. A nonblocking input change on that edge leaves the old value visible to the sampler.',
      'always @(negedge clk) q <= a;',
      3,
      6,
    ],
    [
      'ff',
      'always_ff',
      '触发器|Flip-flop',
      'always_ff 描述单驱动时序逻辑。右值在时钟边沿读取，用非阻塞赋值更新。|Use an always_ff block for single-driver sequential logic. Read inputs at the edge and update with a nonblocking assignment.',
      'always_ff @(posedge clk) q <= a ^ b;',
      7,
      10,
    ],
    [
      'enable',
      'if (enable)',
      '时钟使能|Clock enable',
      '只有 B 为高时才在上升沿采样 A，否则保持输出。|Capture A on a rising edge only when B is high.',
      'always @(posedge clk) if (b) q <= a;',
      9,
      14,
    ],
    [
      'reset',
      'if (reset)',
      '同步复位|Synchronous reset',
      'B 充当高有效复位。在下一个上升沿把输出清零。|B is active-high reset. Clear the output at the next rising edge.',
      'always @(posedge clk) q <= b ? 0 : a;',
      3,
      8,
    ],
    [
      'async',
      'or posedge',
      '异步复位|Asynchronous reset',
      'B 上升时立即复位，无须等时钟，释放后继续按上升沿采样。|Reset immediately on the rising edge of B, then resume sampling when reset is released.',
      'always @(posedge clk or posedge b) if (b) q <= 0; else q <= a;',
      7,
      12,
    ],
    [
      'toggle',
      '<=',
      '二分频|Divide by two',
      '在每个上升沿取反寄存器，输出频率为时钟的一半。|Toggle a register on each rising edge to divide the clock frequency by two.',
      'always @(posedge clk) q <= ~q;',
      3,
      10,
    ],
  ])
    add(
      'sv' + id,
      label,
      title,
      help,
      standard,
      code,
      'digital',
      harness(seq),
      [
        ['h', '=', period],
        ['u', '=', input],
      ],
      { action: id },
    )
  add = topic(2, 'bench')
  add(
    'svtask',
    'task automatic',
    '激励任务|Stimulus task',
    '任务可以包含延时。调用一次就能发出一个宽度可调的脉冲。|Tasks can consume simulation time. Call this one to generate a single pulse.',
    [n, delay, ...standard],
    'task automatic pulse;\n    #@sample@ q = 1;\n    #@delay@ q = 0;\n  endtask',
    'digital',
    harness('logic q=0;\n  {cmd}\n  initial pulse();'),
    [
      ['sample', '=', 16],
      ['delay', '=', 6],
    ],
    { action: 'task' },
  )
  add(
    'svmonitor',
    '$monitor',
    '变化时打印|Monitor changes',
    '参数发生变化后，在该时刻末尾打印最新值。输出波形为 A 和 B 的异或。|Print current values at the end of a time slot with a change. q shows A XOR B.',
    standard,
    'initial $monitor("%0t  a=%b b=%b q=%b", $time, a, b, q);',
    'digital',
    harness('wire q=a^b;').replace(wave, '  {cmd}\n'),
    [
      ['t', '=', 50],
      ['u', '=', 6],
    ],
    { action: 'xor' },
  )
  for (const [op, zh, en, ex] of [
    [
      'display',
      '单次打印',
      'Display',
      '在指定时刻的活动区立即打印。如果输入也在此刻用非阻塞赋值更新，可能读到旧值。|Print immediately in the active region. A nonblocking change in that time slot may still be pending.',
    ],
    [
      'strobe',
      '延后打印',
      'Strobe',
      '在当前时刻的更新完成之后再输出。|Print after pending updates in the current time slot.',
    ],
  ])
    add(
      'sv' + op,
      '$' + op,
      zh + '|' + en,
      ex,
      [n, ...standard],
      'initial #@sample@ $' + op + '("t=%0t a=%b q=%b", $time, a, q);',
      'digital',
      example(),
      [
        ['sample', '=', 16],
        ['u', '=', 8],
      ],
      { action: 'pass' },
    )
  add(
    'svassert',
    'assert',
    '即时断言|Immediate assertion',
    '用断言验证与门结果。示例在稳定的奇数时刻检查已知逻辑。|Check an AND gate with an immediate assertion. The chosen odd sample times avoid changing input edges.',
    [F('sample', '检查时刻|Check time', 'ns', 1, 39, 2, 11), ...standard],
    'initial #@sample@ assert(q == (a & b)) else $error("gate mismatch");',
    'digital',
    example('wire q=a & b;'),
    [
      ['sample', '=', 15],
      ['b', '=', 12],
    ],
    { action: 'and' },
  )
  add(
    'svdumpfile',
    '$dumpfile',
    '指定波形文件|Waveform file',
    '在支持 VCD 的仿真器上设置输出文件名，并记录测试平台变量。|Name the output VCD in a supporting simulator and record testbench signals.',
    standard,
    'initial begin\n    $dumpfile("simquest.vcd");\n    $dumpvars(0, tb);\n  end',
    'digital',
    example(),
    [
      ['t', '=', 120],
      ['h', '=', 5],
    ],
    { action: 'pass' },
  )
  add(
    'svdumpvars',
    '$dumpvars',
    '记录层次|Dump hierarchy',
    '0 表示从指定作用域向下记录全部层次，1 只记录当前层。示例仅有一层。|Depth 0 includes all descendants and 1 includes the selected level. This testbench has one level.',
    [F('depth', '记录深度|Depth', '', 0, 1, 1, 0), ...standard],
    '$dumpvars(@depth@, tb);',
    'digital',
    harness(pass + '\n  initial begin\n    $dumpfile("simquest.vcd");\n    {cmd}\n  end'),
    [
      ['depth', '=', 1],
      ['t', '=', 100],
    ],
    { action: 'pass' },
  )
  add(
    'svfinish',
    '$finish',
    '结束仿真|Finish',
    '达到指定时长后结束仿真。即使时钟仍在运行，进程也会退出。|Terminate simulation after the chosen duration, even if clocks are running.',
    [t, h, u, b],
    'initial #@t@ $finish;',
    'digital',
    harness(pass).replace(end, '  {cmd}\nendmodule'),
    [
      ['t', '=', 150],
      ['h', '=', 5],
    ],
    { action: 'pass' },
  )
  add = topic(3, 'tool')
  // The DO file and its companion bench are kept separate for transparent use.
  const companion = stamp + '\n' + pre + stim + '  wire q=a^b;\nendmodule\n'
  const lines = [
    [
      'vlib',
      'vlib',
      '设计库|Design library',
      '在新目录中建立用于练习的本地库。脚本检查目录存在性，再决定是否创建。|Create a local practice library in a fresh folder. The script checks for an existing directory first.',
      'if {![file isdirectory sq_work]} { vlib sq_work }',
      110,
    ],
    [
      'vmap',
      'vmap',
      '库映射|Map library',
      '把逻辑库名映射到本地练习目录。请在单独目录中运行脚本。|Map a logical library to the local exercise folder. Run the script in a separate directory.',
      'vmap sq_work sq_work',
      120,
    ],
    [
      'vlog',
      'vlog -sv',
      '编译测试文件|Compile a bench',
      '让编译器以 SystemVerilog 语法读取配套的 tb.sv，将结果放入指定库。|Compile the companion tb.sv as SystemVerilog into the selected library.',
      'vlog -sv -work sq_work tb.sv',
      130,
    ],
    [
      'vsim',
      'vsim',
      '加载顶层|Load the top level',
      '加载编译好的顶层 tb。开启信号访问，方便观察内部节点。|Load tb with signal access for waveform inspection.',
      'vsim -voptargs=+acc sq_work.tb',
      140,
    ],
    [
      'addwave',
      'add wave',
      '添加波形|Add wave traces',
      '在图形界面里把顶层下的信号加入波形窗口。预览显示相同的四条逻辑线。|Add the top-level signals to the GUI Wave window. The preview shows the same four logic signals.',
      'add wave sim:/tb/clk sim:/tb/a sim:/tb/b sim:/tb/q',
      150,
    ],
    [
      'run',
      'run',
      '推进仿真|Advance time',
      '按指定时间推进仿真。测试平台有持续时钟，采用有限时长便于暂停观察。|Advance by a finite duration to pause for inspection with free-running clocks.',
      'run @t@ ns',
      160,
    ],
    [
      'examine',
      'examine',
      '检查节点值|Examine a node',
      '读取仿真停止时的节点值，在命令窗口返回二进制结果。|Read the final node value as binary in the transcript.',
      'examine -radix binary sim:/tb/q',
      170,
    ],
  ]
  const script = lines.map((x) => x[4])
  for (const [i, [id, label, title, help, code, target]] of lines.entries()) {
    const body = script.slice()
    body[i] = '{cmd}'
    add(
      'do' + id,
      label,
      title,
      help,
      [t, h, u, b],
      code,
      'digital',
      body.join('\n'),
      [
        ['t', '=', target],
        ['h', '=', 7],
      ],
      { action: 'xor', companion, aliases: 'modelsim questa medicine' },
    )
  }
  add(
    'doforce',
    'force',
    '强制信号|Force a signal',
    '临时把 A 固定在指定值，观察异或输出。运行结束后用 noforce 释放。|Override A and inspect XOR. Release the override with noforce at the end of the run.',
    [F('force', '强制值|Forced A', '', 0, 1, 1, 1), t, h, u, b],
    'force -freeze sim:/tb/a @force@ 0 ns',
    'digital',
    script.slice(0, 5).join('\n') + '\n{cmd}\nrun @t@ ns\nnoforce sim:/tb/a',
    [
      ['force', '=', 0],
      ['t', '=', 100],
    ],
    { action: 'xor', companion },
  )
})(globalThis.Quest)
