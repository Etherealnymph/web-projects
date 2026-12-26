/* Offline lesson library. A lesson is a command template plus its complete
   example, adjustable inputs, an illustrated model and a measurable task. */
;(function (root) {
  const all = [],
    groups = ['电路仿真|Circuits', '模拟 IC|Analog IC', '数字 IC|Digital IC']
  const dialects = ['LTspice', 'Spectre', 'SystemVerilog', 'ModelSim']
  const ext = ['cir', 'scs', 'sv', 'do']
  const groupNames = {
    combined: '组合实验|Combined labs',
    core: '基础分析|Core analyses',
    sweep: '扫描与温度|Sweeps & temperature',
    measure: '测量与输出|Measurements',
    sources: '信号源|Signal sources',
    model: '器件与模型|Devices & models',
    setup: '参数与设置|Parameters & settings',
    analyses: 'Spectre 分析|Spectre analyses',
    chip: '片内器件|On-chip devices',
    config: '运行设置|Run controls',
    time: '时间与激励|Time & stimulus',
    logic: '组合逻辑|Combinational logic',
    seq: '时序逻辑|Sequential logic',
    bench: '测试平台|Testbench',
    tool: '仿真脚本|Simulator scripts',
  }
  const text = (s, lang) => {
    const a = String(s ?? '').split('|')
    return lang === 'en' && a[1] ? a[1] : a[0]
  }
  const field = (id, name, unit, min, max, step, value, hint = '') => ({
    id,
    name,
    unit,
    min,
    max,
    step,
    value,
    hint,
  })
  function topic(dialect, section) {
    return (id, label, title, help, fields, cmd, model, example, goal, extra = {}) => {
      if (all.some((item) => item.id === id)) throw new Error('Duplicate lesson ' + id)
      const cat = Math.min(2, dialect)
      const item = {
        id,
        label,
        title,
        help,
        fields,
        cmd,
        model,
        example,
        goal,
        dialect,
        cat,
        section,
        ext: ext[dialect],
        ...extra,
      }
      all.push(item)
      return item
    }
  }
  const initial = (item) => Object.fromEntries(item.fields.map((f) => [f.id, f.value]))
  const tokens = /@(\w+)@/g
  const fill = (pattern, v) => pattern.replace(tokens, (_, k) => String(v[k]))
  const line = (item, v) => fill(item.cmd, v)
  function file(item, v) {
    const main = fill(item.example, v).replace('{cmd}', () => line(item, v))
    return (
      [
        '* SimQuest  /  ' + item.label + '\n' + main + '\n.end',
        '// SimQuest  /  ' + item.label + '\nsimulator lang=spectre\n' + main,
        '// SimQuest  /  ' + item.label + '\n' + main,
        '# SimQuest  /  ' + item.label + '\n' + main,
      ][item.dialect].trim() + '\n'
    )
  }
  const eps = 1e-7
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
  const adjust = (f, x) =>
    +clamp(f.min + Math.round((x - f.min) / f.step) * f.step, f.min, f.max).toFixed(9)
  function check(item, v, metrics = {}) {
    return item.goal.map(([key, op, asked]) => {
      const value = v[key] ?? metrics[key]?.value
      const pass =
        op === '≥'
          ? value + eps >= asked
          : op === '≤'
            ? value - eps <= asked
            : Math.abs(value - asked) < eps
      return { key, op, asked, value, pass }
    })
  }
  // Only numeric slots are editable. Never evaluate a user's string as JS,
  // shell code, SPICE, TCL or HDL. Fixed syntax and units are checked first.
  const escape = (s) => s.replace(/[.*+?^$}\x7b()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')
  function parse(item, input) {
    const expr = /@(\w+)@(Meg|meg|[munpkMG])?/g
    const fields = [],
      spice = item.dialect === 0
    const factor = (s) =>
      ({ p: 1e-12, n: 1e-9, u: 1e-6, m: 1e-3, k: 1000, M: 1e6, meg: 1e6, G: 1e9, '': 1 })[
        s === 'M' && !spice ? 'M' : s?.toLowerCase() === 'g' ? 'G' : (s || '').toLowerCase()
      ]
    let re = '^',
      end = 0
    for (const match of item.cmd.matchAll(expr)) {
      re += escape(item.cmd.slice(end, match.index))
      re +=
        '([+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?)' +
        (item.dialect <= 1 ? '(Meg|meg|[munpkMGµμ]?)' : '()')
      fields.push({ key: match[1], unit: match[2] })
      end = match.index + match[0].length
    }
    re += escape(item.cmd.slice(end)) + '$'
    const m = new RegExp(re, spice ? 'i' : '').exec(input.trim())
    if (!m)
      return {
        error:
          '请保持示例的关键字、节点名与标点，只改数字和支持的单位。|Keep the keywords, nodes and punctuation. Edit numbers and supported unit suffixes only.',
      }
    const v = {}
    for (const [i, { key, unit }] of fields.entries()) {
      const f = item.fields.find((x) => x.id === key)
      const value = (Number(m[2 * i + 1]) * factor(m[2 * i + 2].replace(/[µμ]/, 'u'))) / factor(unit)
      if (
        !f ||
        !Number.isFinite(value) ||
        Math.abs(adjust(f, value) - value) > eps ||
        (v[key] !== undefined && Math.abs(v[key] - value) > eps)
      )
        return {
          field: f,
          error: '请检查范围、步进和重复参数。|Check the range, increment and repeated values.',
        }
      v[key] = adjust(f, value)
    }
    return { values: v }
  }
  // Worked examples use only values available on the visible controls.
  function solution(item) {
    const v = initial(item)
    for (const [key, op, x] of item.goal) if (Object.hasOwn(v, key)) v[key] = x
    const recipes = {
      acwhen: { c: 100 },
      risetime: { c: 100 },
      powermeas: { a: 4 },
      ac: { c: 150 },
      op: { v: 2.4 },
      tf: { r: 3 },
      steplin: { end: 7 },
      isource: { ma: 3.3 },
      resistor: { r: 2, c: 500 },
      capacitor: { c: 200 },
      inductor: { l: 100 },
      nmos: { w: 20 },
      xsub: { r: 2, c: 500 },
      param: { r: 3, c: 500 },
      ic: { r: 2, c: 500 },
      spdc: { r: 2 },
      spvi: { ma: 0.9 },
      spr: { r: 2 },
      spc: { c: 0.5 },
      spl: { l: 4.4, c: 1 },
      spmos: { w: 30 },
      spparam: { r: 2.5 },
      spsub: { c: 0.8 },
      spic: { r: 2, c: 500 },
      spsave: { c: 1 },
      spsel: { c: 1 },
      spinfo: { c: 1 },
    }
    return { ...v, ...recipes[item.id] }
  }
  const Quest = {
    solution,
    all,
    groups,
    groupNames,
    dialects,
    text,
    field,
    topic,
    initial,
    fill,
    line,
    file,
    check,
    clamp,
    adjust,
    parse,
  }
  root.Quest = Quest
  if (typeof module !== 'undefined') module.exports = Quest
})(globalThis)
