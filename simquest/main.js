;(function (Q) {
  const $ = (id) => document.getElementById(id),
    dom = (sel) => Array.from(document.querySelectorAll(sel)),
    tr = prefs.tr
  const T = (s) => Q.text(s, prefs.state.lang),
    fmt = Q.fmt,
    bank = Q.all
  const info = {
    done: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.7 6.3 1-4.6 4.6 1.1 6.4-5.5-3-5.5 3 1.1-6.4L3 9.7l6.3-1Z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-7-7 7 7-7 7"/></svg>',
    chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4v16l13-8z"/></svg>',
  }
  const key = 'simquest.profile.v1'
  const profile = { last: 'tran', done: [], fav: [], drafts: {}, best: 0 }
  try {
    Object.assign(profile, JSON.parse(localStorage.getItem(key)))
  } catch {}
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(profile))
    } catch {}
  }
  let lesson,
    values,
    preview,
    group = 0,
    onlyFav = false,
    validated = false,
    toastID = 0,
    exercise = null
  const instrument = Q.instrument()
  const node = (tag, name, cls) => {
    const d = document.createElement(tag)
    if (name != null) d.textContent = name
    if (cls) d.className = cls
    return d
  }
  const allIn = (g) => bank.filter((l) => l.cat === g)
  const score = (l) => (l.goal.length > 2 ? 75 : 50)
  const win = (l) => profile.done.includes(l.id)
  const pinned = (l) => profile.fav.includes(l.id)
  const kind = (l) => Q.dialects[l.dialect]
  const xp = () => bank.filter(win).reduce((p, l) => p + score(l), 0)
  const suffix = (l) => T(Q.groupNames[l.section])
  const on = (button, val) => button.setAttribute('aria-pressed', val)
  Q.toast = (msg) => {
    $('toast').textContent = msg
    $('toast').hidden = false
    clearTimeout(toastID)
    toastID = setTimeout(() => ($('toast').hidden = true), 2600)
  }
  Q.download = (name, contents, type = 'text/plain;charset=utf-8') => {
    const link = node('a'),
      url = URL.createObjectURL(new Blob([contents], { type }))
    link.href = url
    link.download = name
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
  async function copy(contents, button) {
    let ok = false
    try {
      await navigator.clipboard.writeText(contents)
      ok = true
    } catch {
      const input = node('textarea')
      input.value = contents
      input.style.position = 'fixed'
      input.style.opacity = '0'
      ;(document.querySelector('dialog[open]') || document.body).append(input)
      input.select()
      try {
        ok = document.execCommand('copy')
      } catch {}
      input.remove()
    }
    const msg = ok ? tr('已复制', 'Copied') : tr('请选中文本后复制', 'Select the text and copy it')
    if (button) {
      button.lastElementChild.textContent = msg
      setTimeout(() => (button.lastElementChild.textContent = T(button.dataset.hint)), 1700)
    } else Q.toast(msg)
  }
  function localize() {
    document.title = tr('SimQuest · 仿真闯关', 'SimQuest · Simulation lab')
    for (const el of dom('[data-i]')) el.textContent = T(el.dataset.i)
    for (const el of dom('[data-hint]')) {
      el.title = T(el.dataset.hint)
      el.setAttribute('aria-label', el.title)
    }
    for (const el of dom('[data-group]'))
      el.lastElementChild.textContent = T(Q.groups[Number(el.dataset.group)])
    $('search').placeholder = tr(
      '搜索全部 ' + bank.length + ' 条语句',
      'Search all ' + bank.length + ' lessons',
    )
    $('search').setAttribute('aria-label', $('search').placeholder)
    $('manual').setAttribute('aria-label', tr('语句', 'Command'))
    $('plot').setAttribute(
      'aria-label',
      tr('波形图，左右方向键移动游标', 'Waveform, use left and right arrows to move the cursor'),
    )
    $('editNotice').textContent = tr(
      '只改语句中的可调数字，保持关键字、端口和标点。SPICE 输入支持工程后缀或科学计数法。',
      'Edit adjustable numbers. Keep keywords, ports and punctuation. SPICE accepts engineering suffixes and scientific notation.',
    )
  }
  function progress() {
    const items = allIn(group),
      count = items.filter(win).length,
      frac = Math.round((100 * count) / items.length)
    $('xp').lastElementChild.textContent = xp() + ' XP'
    $('progress').style.width = frac + '%'
    $('progressName').textContent = T(Q.groups[group]) + ' · ' + count + ' / ' + items.length
    $('percent').textContent = frac + '%'
    $('points').textContent = win(lesson) ? tr('✓ 已通关', '✓ Cleared') : '+' + score(lesson) + ' XP'
    on($('favorite'), pinned(lesson))
    on($('onlyFav'), onlyFav)
    for (const b of dom('[data-group]'))
      b.setAttribute('aria-current', Number(b.dataset.group) === group)
  }
  function library(scroll = false) {
    const search = $('search').value.trim().toLowerCase()
    let section = ''
    const list = bank.filter((l) => {
      if (onlyFav && !pinned(l)) return false
      if (!search && !onlyFav) return l.cat === group
      const tokens = [
        l.id,
        l.cmd,
        l.label,
        l.title,
        l.help,
        kind(l),
        Q.groupNames[l.section],
        l.aliases,
        ...l.fields.map((f) => f.name),
      ]
        .join(' ')
        .toLowerCase()
      return search.split(/\s+/).every((s) => tokens.includes(s))
    })
    const frag = document.createDocumentFragment()
    $('count').textContent = list.length
    for (const l of list) {
      if (l.section !== section) {
        section = l.section
        frag.append(node('h3', (search || onlyFav ? kind(l) + ' · ' : '') + suffix(l)))
      }
      const button = node('button'),
        name = T(l.title)
      button.dataset.lesson = l.id
      if (l.id === lesson.id) button.setAttribute('aria-current', true)
      button.title = l.label + '  ' + name
      button.className = l.label.length > 10 || l.label.length + name.length > 22 ? 'codeOnly' : ''
      const status = node('i')
      if (win(l)) status.innerHTML = info.done
      if (pinned(l)) {
        status.innerHTML = info.star
        status.className = 'fav'
      }
      button.append(node('samp', l.label), node('span', name), status)
      button.onclick = () => {
        choose(l)
        hideLibrary()
      }
      frag.append(button)
    }
    if (!list.length)
      frag.append(
        node(
          'p',
          onlyFav
            ? tr(
                '没有匹配的收藏。点标题旁的星标可以收藏语句。',
                'No matching bookmarks. Use the star by the title to bookmark a command.',
              )
            : tr('未找到语句，试试名称或英文关键字。', 'No match. Try a name or keyword.'),
          'empty',
        ),
      )
    $('entries').replaceChildren(frag)
    progress()
    if (scroll) {
      const active = $('entries').querySelector('[aria-current=true]')
      if (active) {
        const el = $('entries'),
          top = active.getBoundingClientRect().top - el.getBoundingClientRect().top
        if (top < 0 || top + active.offsetHeight > el.clientHeight)
          el.scrollTop += top - el.clientHeight * 0.4
      }
    }
  }
  function showLibrary() {
    $('library').classList.add('open')
    $('shade').hidden = false
    library(true)
  }
  function hideLibrary() {
    $('library').classList.remove('open')
    $('shade').hidden = true
  }
  function follow(dir = 1) {
    let i = bank.indexOf(lesson)
    $('search').value = ''
    onlyFav = false
    choose(bank[(i + dir + bank.length) % bank.length])
  }
  function choose(next, keep = false) {
    lesson = next
    if (!keep) {
      validated = false
      values = Q.initial(lesson)
      const drafted = profile.drafts[lesson.id] || {}
      for (const f of lesson.fields)
        if (Number.isFinite(drafted[f.id])) values[f.id] = Q.adjust(f, drafted[f.id])
      $('outcome').textContent = ''
      $('tip').hidden = true
      document.querySelector('main').scrollTop = 0
      if (location.hash && location.hash !== '#' + lesson.id)
        try {
          history.replaceState(null, '', '#' + lesson.id)
        } catch {}
    }
    group = lesson.cat
    profile.last = lesson.id
    save()
    $('title').textContent = T(lesson.title)
    $('label').textContent = lesson.label
    $('section').textContent = suffix(lesson)
    $('dialect').textContent = kind(lesson)
    $('about').textContent = T(lesson.help)
    const set = allIn(group)
    $('pageNo').textContent = String(set.indexOf(lesson) + 1).padStart(2, '0') + ' / ' + set.length
    $('edit').hidden = !/@\w+@/.test(lesson.cmd)
    $('source').lastElementChild.textContent = tr('完整示例', 'Example')
    $('aim').textContent = lesson.aim
      ? T(lesson.aim)
      : tr('调节参数，让下列目标同时达标。', 'Tune the controls to meet all targets.')
    $('statusNote').textContent =
      lesson.dialect === 1
        ? tr(
            '教学近似 · Spectre 语法示例，未在原厂求解器中运行',
            'Teaching model · Spectre templates have not been run in Spectre',
          )
        : lesson.dialect === 3
          ? tr(
              '时序预览 · ModelSim 脚本未在原厂环境运行',
              'Timing preview · Scripts have not been run in ModelSim',
            )
          : lesson.dialect === 2
            ? tr('事件时序预览 · 可导出 SystemVerilog', 'Logic timing preview · SystemVerilog export')
            : tr('浏览器教学模型 · 可导出 LTspice 网表', 'Educational preview · LTspice netlist export')
    library(true)
    controls()
    update()
  }
  function controls() {
    $('fields').replaceChildren(
      ...lesson.fields.map((f) => {
        const box = node('div', null, 'param')
        const caption = node('label', T(f.name)),
          num = node('input'),
          slider = node('input')
        const wrap = node('div', null, 'num')
        caption.htmlFor = 'v-' + f.id
        const label = T(f.name) + ' ' + f.unit
        for (const input of [num, slider]) {
          input.type = input === num ? 'number' : 'range'
          input.id = (input === num ? 'v-' : 's-') + f.id
          input.min = f.min
          input.max = f.max
          input.step = f.step
          input.value = values[f.id]
          input.setAttribute('aria-label', label)
          input.title = [T(f.hint), f.min + ' – ' + f.max + ' ' + f.unit, tr('步进 ', 'Step ') + f.step]
            .filter(Boolean)
            .join('  ·  ')
          input.onfocus = () => {
            for (const mark of dom('#cmd mark')) mark.classList.toggle('on', mark.dataset.key === f.id)
          }
          input.onblur = () => {
            for (const mark of dom('#cmd mark')) mark.classList.remove('on')
          }
        }
        num.inputMode = f.step < 1 ? 'decimal' : 'numeric'
        const set = (x) => {
          const val = Q.adjust(f, x)
          if (values[f.id] === val) return
          values[f.id] = val
          changed()
        }
        slider.oninput = () => set(+slider.value)
        num.oninput = () => {
          if (num.value !== '' && num.validity.valid) set(+num.value)
        }
        num.onchange = () => {
          const val = num.valueAsNumber
          if (Number.isFinite(val)) {
            set(val)
            if (Q.adjust(f, val) !== val)
              Q.toast(tr('已按范围和步进调整数值。', 'Adjusted to the available range and increment.'))
          }
          num.value = values[f.id]
        }
        num.onkeydown = (e) => {
          if (e.key === 'Enter') num.blur()
        }
        wrap.append(num, node('span', f.unit))
        box.append(caption, wrap, slider)
        return box
      }),
    )
  }
  function changed() {
    validated = false
    $('outcome').textContent = ''
    profile.drafts[lesson.id] = { ...values }
    save()
    update()
  }
  function command() {
    const line = lesson.cmd,
      frag = document.createDocumentFragment()
    let last = 0
    for (const match of line.matchAll(/@(\w+)@/g)) {
      frag.append(line.slice(last, match.index))
      const key = match[1],
        el = node('mark', values[key])
      el.dataset.key = key
      el.title = T(lesson.fields.find((f) => f.id === key).name)
      el.classList.toggle(
        'on',
        [key].some(
          (k) => document.activeElement?.id === 'v-' + k || document.activeElement?.id === 's-' + k,
        ),
      )
      el.onclick = () => {
        const input = $('v-' + key)
        input.focus()
        input.select()
      }
      frag.append(el)
      last = match.index + match[0].length
    }
    frag.append(line.slice(last))
    $('cmd').replaceChildren(frag)
  }
  function steps() {
    const conditions = Q.check(lesson, values, preview.metrics)
    return conditions.map((c) => ({
      ...c,
      field: lesson.fields.find((f) => f.id === c.key) ?? preview.metrics[c.key],
    }))
  }
  function hints() {
    const sample = Q.solution(lesson)
    const changed = lesson.fields.filter((f) => sample[f.id] !== values[f.id])
    const advice = lesson.tip ? T(lesson.tip) + ' ' : ''
    $('tip').textContent =
      advice +
      (changed.length
        ? tr('一组可行设置为 ', 'One solution uses ') +
          changed.map((f) => T(f.name) + ' ' + sample[f.id] + ' ' + f.unit).join(' · ')
        : tr('全部条件已满足，点击验证。', 'All set. Check your answer.'))
  }
  function goal() {
    const checks = steps()
    $('checks').replaceChildren(
      ...checks.map((c) => {
        const row = node('div', null, c.pass ? 'ok' : ''),
          label = T(c.field.name)
        row.append(
          node('i', c.pass ? '✓' : ''),
          node('span', label),
          node('b', c.op + ' ' + c.asked + ' ' + c.field.unit),
        )
        row.title = tr('当前值 ', 'Current value ') + fmt(c.value) + ' ' + c.field.unit
        return row
      }),
    )
    $('test').classList.toggle('complete', validated)
    $('check').innerHTML =
      (validated ? tr('下一关', 'Next lesson') : tr('验证答案', 'Check answer')) + info.arrow
    if (!$('tip').hidden) hints()
  }
  function update() {
    for (const f of lesson.fields) {
      const slider = $('s-' + f.id),
        num = $('v-' + f.id),
        v = values[f.id]
      if (document.activeElement !== num) num.value = v
      slider.value = v
      slider.style.setProperty('--p', ((v - f.min) / (f.max - f.min)) * 100 + '%')
    }
    preview = Q.scope(lesson, values)
    command()
    instrument.set(preview, lesson.id)
    $('metrics').replaceChildren(
      ...Object.values(preview.metrics).map((m) => {
        const div = node('div'),
          val = node('b', fmt(m.value) + ' ')
        val.append(node('small', m.unit))
        div.append(node('span', T(m.name)), val)
        return div
      }),
    )
    schematic()
    goal()
  }
  function check() {
    if (validated) {
      follow()
      return
    }
    const missing = steps().find((c) => !c.pass)
    $('outcome').classList.toggle('pass', !missing)
    if (missing) {
      $('outcome').textContent =
        T(missing.field.name) +
        tr(' 当前为 ', ' is ') +
        fmt(missing.value) +
        ' ' +
        missing.field.unit +
        tr('，请再调整。', ' — keep tuning.')
      const control = $('v-' + missing.key)
      if (control) control.focus()
      return
    }
    const fresh = !win(lesson)
    if (fresh) {
      profile.done.push(lesson.id)
      save()
      library()
    }
    validated = true
    $('outcome').textContent =
      (fresh ? '+' + score(lesson) + ' XP · ' : '') +
      (profile.done.length === bank.length
        ? tr('全库通关！', 'Library complete!')
        : tr('验证通过，波形已达标。', 'All targets met.'))
    goal()
  }

  function schematic() {
    const path = (d) => '<path d="' + d + '"/>'
    const label = (x, y, s) => '<text x="' + x + '" y="' + y + '">' + s + '</text>'
    const dot = (x, y, color = '--trace2') =>
      '<circle cx="' + x + '" cy="' + y + '" r="3" style="stroke:none;fill:var(' + color + ')"/>'
    const r = values.r ?? 1,
      c = values.c ?? (lesson.model.startsWith('ic') ? 1.2 : 470)
    const common =
      path('M25 37V23h34M25 63v13h128V61M127 23h68M153 23V42M84 76v7M77 83h14m-11 4h8') +
      dot(153, 23) +
      dot(25, 23, '--trace1')
    const source = '<circle cx="25" cy="50" r="13"/>' + path('M18 53h5v-7h5v7h4')
    const resistor = path('M59 23h6l4-6 8 12 8-12 8 12 8-12 8 12 8-12 4 6h6')
    const capacitor = path('M140 46h26m-26 7h26M153 42v4m0 7v8')
    const model = lesson.model
    let svg = ''
    if (model === 'digital') {
      svg =
        path('M6 28h54M6 49h54M6 70h54M60 16h92v65H60zM60 62l10 8-10 8M152 48h56') +
        label(32, 23, 'a') +
        label(32, 44, 'b') +
        label(32, 65, 'clk') +
        label(184, 43, 'q') +
        label(106, 53, 'DUT') +
        dot(207, 48, '--trace4')
    } else if (model === 'mos') {
      svg =
        path('M16 48h69M85 26v44M93 21v54M93 30h46V13m-5 0h10M93 66h46v13M128 79h22m-18 4h14m-10 4h6') +
        label(41, 40, 'Vg') +
        label(172, 25, '1.8 V') +
        label(176, 60, 'Id') +
        dot(16, 48, '--trace1') +
        dot(139, 30)
    } else if (['temp', 'op', 'dc'].includes(model)) {
      svg =
        common +
        source +
        resistor +
        path('M153 42l-5 3 10 5-10 5 5 4v2') +
        label(94, 11, r + ' kΩ') +
        label(184, 55, '1 kΩ')
    } else if (model === 'rl' || model === 'resonance') {
      svg =
        common +
        source +
        path(
          'M59 23h4a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0M153 42l-5 3 10 5-10 5 5 4v2',
        ) +
        label(95, 11, values.l + (model === 'rl' ? ' mH' : ' nH')) +
        label(188, 55, values.ohm + ' Ω')
      if (model === 'resonance')
        svg +=
          path('M99 76v-8m8 8v-8m-8 8v8m8-8v8') +
          '<rect x="100" y="74" width="6" height="4" style="stroke:none;fill:var(--bg)"/>'
    } else if (['pulse', 'exp', 'pwl', 'fm', 'sine', 'icpulse'].includes(model)) {
      svg =
        common +
        source +
        resistor +
        capacitor +
        label(94, 11, r + ' kΩ') +
        label(191, 54, c + (model === 'icpulse' ? ' pF' : ' nF'))
    } else {
      // Miniature of the active measurement, rather than an unrelated schematic.
      const series = preview.series[0],
        p = series.points
      const low = Math.min(0, ...p.map((r) => r[1])),
        high = Math.max(0.001, ...p.map((r) => r[1]))
      svg =
        path('M10 10v67h196') +
        '<path style="stroke:var(--trace1)" d="' +
        p
          .map(
            ([x, v], i) =>
              (i ? 'L' : 'M') +
              (15 + (i * 183) / Math.max(1, p.length - 1)).toFixed(1) +
              ' ' +
              (73 - (58 * (v - low)) / (high - low)).toFixed(1),
          )
          .join('') +
        '"/>' +
        label(45, 11, series.label)
    }
    $('diagram').innerHTML = '<svg viewBox="0 0 220 92" aria-hidden="true">' + svg + '</svg>'
  }
  function files() {
    const entries = [[lesson.id + '.' + lesson.ext, Q.file(lesson, values)]]
    if (lesson.companion) entries.push(['tb.sv', Q.fill(lesson.companion, values)])
    const messages = [
      tr(
        '将 .cir 文件放在独立目录，用 LTspice 打开并运行。曲线与求解结果可能因步长和模型存在差异。',
        'Save the .cir file in a separate folder and run it in LTspice. Solver steps and device models may change the result.',
      ),
      tr(
        '通用 Spectre 网表示例。未在 Cadence 环境中运行，使用前请核对安装版本支持的参数。',
        'Generic Spectre example. Not executed in Cadence. Check parameters against your installed version.',
      ),
      tr(
        '保存后用支持 SystemVerilog 的工具运行。例如 iverilog -g2012 -o lab ' +
          entries[0][0] +
          '，然后运行 vvp lab。',
        'Save the testbench, run iverilog -g2012 -o lab ' + entries[0][0] + ' and then vvp lab.',
      ),
      tr(
        '分别保存脚本和 tb.sv 到同一个新目录。使用 ModelSim 图形界面切换到该目录后执行 do ' +
          entries[0][0] +
          '。脚本尚未在 ModelSim 实测。',
        'Save both the script and tb.sv in a new folder. In the ModelSim GUI, change to that folder and run do ' +
          entries[0][0] +
          '. The script has not been tested in ModelSim.',
      ),
    ]
    $('fileTip').textContent = messages[lesson.dialect]
    $('fileTip').classList.toggle('note', !!(lesson.dialect % 2))
    function open(index) {
      $('filenames').replaceChildren(
        ...entries.map(([name], i) => {
          const b = node('button', name)
          on(b, i === index)
          b.onclick = () => open(i)
          return b
        }),
      )
      const [name, data] = entries[index]
      $('net').textContent = data
      $('fileDown').onclick = () => Q.download(name, data)
      $('fileCopy').onclick = () => copy(data, $('fileCopy'))
    }
    open(0)
    $('file').showModal()
  }
  function edit() {
    $('manual').value = Q.line(lesson, values)
    $('err').textContent = ''
    $('editor').showModal()
    $('manual').focus()
  }
  function apply() {
    const answer = Q.parse(lesson, $('manual').value)
    if (answer.error) {
      const f = answer.field
      $('err').textContent =
        T(answer.error) +
        (f
          ? ' ' + T(f.name) + ' ' + f.min + '–' + f.max + ' ' + f.unit + tr('，步进 ', ' step ') + f.step
          : '')
      return
    }
    $('editor').close()
    Object.assign(values, answer.values)
    changed()
    Q.toast(tr('参数和波形已更新', 'Parameters and traces updated'))
  }
  function guide() {
    const rows = [
      [
        '关卡与得分|Missions & XP',
        '从左侧选语句，调节滑块或直接输入数值。黄色数字可以定位到参数。完成所有条件后验证，每题首次通过可得经验值。进度、草稿、收藏和设置保存在当前浏览器。|Choose a command. Adjust the sliders or type numbers. Select a colored number to focus its control. Check all targets for first-clear XP. This browser saves your progress, drafts, favorites and preferences.',
      ],
      [
        '时间分析与参数扫描|Time vs. parameter sweep',
        'LTspice 的 .tran 计算随时间变化的响应。.step 指定多次运行之间要改变的量。电阻、电容和电源参数通常写在器件行里，打开完整示例可以看到它们。|In LTspice .tran computes a time-domain response. .step varies a parameter between runs. Look in the full example to see device values and sources.',
      ],
      [
        '数值和单位|Values and units',
        '在数值框中使用标注单位。编辑语句时可用 1m、20u、1e-6 等写法。LTspice 中 M 和 m 都表示毫，百万写 Meg。Spectre 区分大小写。仅标色的数字可编辑。|Use the unit shown next to each input. In the editor use 1m, 20u or 1e-6. LTspice reads both M and m as milli. Use Meg for mega. Spectre is case sensitive. Only highlighted numeric slots are editable.',
      ],
      [
        '读波形|Read the plot',
        '点图例隐藏曲线，用固定按钮保留一份虚线对照。移动游标读值，按住 Shift 滚轮缩放，放大后拖动平移。触屏可直接点波形和缩放键。左右键移动游标，双击图表复位。|Select a legend to hide a trace. Pin a dashed reference. Hover or tap to read values. Use Shift + wheel or the zoom buttons, then drag to pan. Arrow keys move the cursor. Double-click the chart to reset.',
      ],
      [
        '模型范围|Model limits',
        '电路预览使用解析公式与分段线性近似。噪声只含电阻热噪声，MOS 用长沟道近似。时序预览覆盖当前练习的逻辑事件。固定命令的设置不一定影响理想波形。网页不执行任意网表、HDL 或脚本。|Previews use analytical or piecewise-linear approximations, resistor thermal noise and long-channel MOS behavior. Timing models cover the events in these lessons. Some run settings leave ideal traces unchanged. No arbitrary netlists, HDL or scripts execute in the page.',
      ],
      [
        '快捷键|Shortcuts',
        '按 / 搜索语句，Ctrl + Enter 验证。Esc 关闭弹窗或退出放大图。|Press / to search. Ctrl + Enter checks your answer. Esc dismisses dialogs or exits the expanded chart.',
      ],
    ]
    $('guideText').replaceChildren(
      ...rows.flatMap(([title, text]) => [node('h3', T(title)), node('p', T(text))]),
    )
    $('guide').showModal()
  }
  const shuffle = (a) => {
    const list = [...a]
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[list[i], list[j]] = [list[j], list[i]]
    }
    return list
  }
  function startQuiz() {
    exercise = { list: shuffle(allIn(group)).slice(0, 5), pos: 0, points: 0, misses: [] }
    question()
    if (!$('quiz').open) $('quiz').showModal()
  }
  function question() {
    const ex = exercise,
      host = $('challenge'),
      l = ex.list[ex.pos]
    host.replaceChildren()
    if (!l) {
      profile.best = Math.max(profile.best, ex.points)
      save()
      const best = node('p', tr('最佳成绩 ', 'Best ') + profile.best + ' / 5')
      const again = node('button', tr('再来五题', 'Play again'), 'primary')
      again.onclick = startQuiz
      host.append(node('div', ex.points + ' / 5', 'bigScore'), best)
      if (ex.misses.length) {
        host.append(node('h3', tr('回到错题练习', 'Review missed lessons')))
        for (const item of ex.misses) {
          const jump = node('button', item.label + ' · ' + T(item.title))
          jump.onclick = () => {
            $('quiz').close()
            choose(item)
          }
          host.append(jump)
        }
      }
      host.append(again)
      return
    }
    const matches = shuffle(bank.filter((a) => a.dialect === l.dialect && a.label !== l.label)).slice(
      0,
      3,
    )
    const choices = shuffle([...matches, l])
    const options = node('div', null, 'answers')
    const next = node(
      'button',
      ex.pos === 4 ? tr('查看结果', 'Results') : tr('下一题', 'Next'),
      'primary',
    )
    next.hidden = true
    const feedback = node('p')
    next.onclick = () => {
      ex.pos++
      question()
    }
    for (const item of choices) {
      const btn = node('button', item.label)
      btn.onclick = () => {
        const right = item === l
        if (right) ex.points++
        else ex.misses.push(l)
        for (const [i, b] of [...options.children].entries()) {
          b.disabled = true
          if (choices[i] === l) b.className = 'yes'
          else if (btn === b) b.className = 'no'
        }
        feedback.textContent =
          (right
            ? tr('答对了。', 'Correct. ')
            : tr('本题应选 ', 'Choose ') + l.label + tr('。 ', '. ')) + T(l.help)
        next.hidden = false
        next.focus()
      }
      options.append(btn)
    }
    host.append(
      node('p', kind(l) + '  ·  ' + (ex.pos + 1) + ' / 5'),
      node('h3', T(l.title)),
      node('p', tr('选出与这个练习对应的语句。', 'Choose the command for this lesson.')),
      options,
      feedback,
      next,
    )
  }
  for (const button of dom('[data-group]'))
    button.onclick = () => {
      hideLibrary()
      $('search').value = ''
      onlyFav = false
      const items = allIn(+button.dataset.group)
      const target = items.find((i) => !win(i)) || items[0]
      choose(target)
    }
  $('filter').onsubmit = (e) => e.preventDefault()
  $('search').oninput = () => library()
  $('search').onkeydown = (e) => {
    if (e.key === 'Enter') $('entries').querySelector('button')?.click()
  }
  $('onlyFav').onclick = () => {
    onlyFav = !onlyFav
    library()
  }
  $('favorite').onclick = () => {
    if (pinned(lesson)) profile.fav = profile.fav.filter((id) => id !== lesson.id)
    else profile.fav.push(lesson.id)
    save()
    library()
  }
  $('closeLib').onclick = $('shade').onclick = hideLibrary
  $('showLib').onclick = showLibrary
  $('prev').onclick = () => follow(-1)
  $('next').onclick = () => follow()
  $('hint').onclick = () => {
    $('tip').hidden = !$('tip').hidden
    hints()
  }
  $('check').onclick = check
  $('reset').onclick = () => {
    values = Q.initial(lesson)
    changed()
  }
  $('copy').onclick = () => copy(Q.line(lesson, values))
  $('source').onclick = files
  $('edit').onclick = edit
  $('apply').onclick = apply
  $('help').onclick = $('info').onclick = guide
  $('quizBtn').onclick = startQuiz
  dom('[data-dismiss]').forEach((b) => (b.onclick = () => b.closest('dialog').close()))
  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]')) {
      if ($('editor').open && e.ctrlKey && e.key === 'Enter') {
        e.preventDefault()
        apply()
      }
      return
    }
    if (e.key === 'Escape') {
      $('scope').classList.remove('big')
      hideLibrary()
    }
    if (e.key === 'Enter' && e.ctrlKey) {
      e.preventDefault()
      check()
    }
    if (e.target.tagName === 'INPUT') return
    if (e.key === '/' && !e.metaKey && !e.ctrlKey) {
      e.preventDefault()
      if (getComputedStyle($('showLib')).display !== 'none') showLibrary()
      $('search').focus()
    }
  })
  addEventListener('settingschange', (e) => {
    if (e.detail === 'lang') {
      $('outcome').textContent = ''
      $('toast').hidden = true
      localize()
      choose(lesson, true)
      instrument.legend()
    } else instrument.draw()
  })
  addEventListener('hashchange', () => {
    const l = bank.find((l) => l.id === location.hash.slice(1))
    if (l) choose(l)
  })
  localize()
  choose(
    bank.find((l) => l.id === location.hash.slice(1)) ||
      bank.find((l) => l.id === profile.last) ||
      bank[0],
  )
})(globalThis.Quest)
