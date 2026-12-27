/* Per-application preferences. No cookies or server needed. */
window.prefs = (() => {
  const app = window.edition,
    key = app.id + '.preferences',
    root = document.documentElement
  const system = matchMedia('(prefers-color-scheme: light)')
  const state = {
    theme: 'dark',
    size: 16,
    width: 0,
    lang: 'zh',
    volume: 38,
    quality: 'auto',
    motion: 'auto',
    input: 'auto',
    sensitivity: 100,
    pitch: 'pull',
  }
  try {
    Object.assign(state, JSON.parse(localStorage.getItem(key)))
  } catch {}
  if (!app.bilingual) state.lang = 'zh'
  const tr = (zh, en) => (state.lang === 'en' ? en : zh)
  const dialog = document.createElement('dialog')
  dialog.id = 'preferences'
  function update() {
    root.lang = tr('zh-CN', 'en')
    root.dataset.theme = state.theme === 'system' ? (system.matches ? 'light' : 'dark') : state.theme
    root.style.fontSize = Number(state.size) + 'px'
    root.style.setProperty('--window', state.width ? Number(state.width) + 'px' : '100%')
    root.dataset.motion = state.motion
    root.dataset.input = state.input
    const label = document.getElementById('pitchLabel')
    if (label) label.textContent = state.pitch === 'push' ? '↓ / ↑' : '↑ / ↓'
  }
  let checking
  const versionParts = (v) =>
    typeof v === 'string' && /^\d{1,6}\.\d{1,6}(?:\.\d{1,6})?$/.test(v) ? v.split('.').map(Number) : null
  function newer(a, b) {
    for (let i = 0; i < 3; i++) {
      const delta = (a[i] || 0) - (b[i] || 0)
      if (delta) return delta > 0
    }
    return false
  }
  async function checkUpdate(button) {
    if (checking) return
    const status = dialog.querySelector('[data-result]'),
      source = app.updateBase
    status.replaceChildren()
    if (!source) {
      status.textContent = '尚未配置更新源。'
      return
    }
    const abort = (checking = new AbortController())
    button.disabled = true
    button.textContent = '检查中…'
    status.textContent = '正在读取网页稳定版信息…'
    const timeout = setTimeout(() => abort.abort(), 7000)
    try {
      if (!navigator.onLine) throw Error('offline')
      const response = await fetch(source + 'version.json', {
        cache: 'no-store',
        credentials: 'omit',
        signal: abort.signal,
      })
      if (!response.ok) throw Error('http')
      const info = await response.json(),
        local = versionParts(app.version),
        remote = versionParts(info.version)
      if (
        info.id !== app.id ||
        info.platform !== 'web' ||
        info.channel !== 'stable' ||
        !remote ||
        !local ||
        !/^\d{4}-\d{2}-\d{2}$/.test(info.date) ||
        new Date(info.date).toISOString().slice(0, 10) !== info.date
      )
        throw Error('version')
      if (!newer(remote, local)) {
        status.textContent = '已是最新版本'
        return
      }
      status.textContent =
        '可更新至 ' +
        info.version +
        ' · ' +
        info.date +
        (typeof info.note === 'string' && info.note ? '　' + info.note.slice(0, 320) : '')
      const link = document.createElement('a')
      link.textContent = '前往更新 ↗'
      link.href = source + 'index.html'
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      status.append(link)
    } catch {
      status.textContent = !navigator.onLine
        ? '当前离线，连接网络后可重试。'
        : abort.signal.aborted
          ? '检查超时，请重试。'
          : '检查失败。请确认网络或稍后重试。'
      button.textContent = '重试'
    } finally {
      if (button.disabled && button.textContent !== '重试') button.textContent = '检查更新'
      button.disabled = false
      clearTimeout(timeout)
      if (checking === abort) checking = null
    }
  }
  dialog.addEventListener('close', () => {
    checking?.abort()
    checking = null
  })
  function contents() {
    const sel = (key, label, opts) =>
      '<label>' +
      label +
      '<select data-pref="' +
      key +
      '">' +
      opts
        .map(
          ([k, v]) =>
            '<option value="' +
            k +
            '" ' +
            (String(k) === String(state[key]) ? 'selected' : '') +
            '>' +
            v +
            '</option>',
        )
        .join('') +
      '</select></label>'
    dialog.setAttribute('aria-label', tr('设置', 'Settings'))
    dialog.innerHTML =
      '<div class="prefTop"><img src="assets/icon.svg" alt="" width="30" height="30"><strong>' +
      tr('设置', 'Settings') +
      '</strong><button data-close aria-label="' +
      tr('关闭', 'Close') +
      '">×</button></div>' +
      (app.bilingual
        ? sel('lang', tr('语言', 'Language'), [
            ['zh', tr('简体中文', 'Chinese (Simplified)')],
            ['en', 'English'],
          ])
        : '') +
      sel('theme', tr('主题', 'Theme'), [
        ['dark', tr('夜间', 'Dark')],
        ['light', tr('日间', 'Light')],
        ['system', tr('跟随系统', 'Use system')],
      ]) +
      sel(
        'size',
        tr('字体大小', 'Font size'),
        [14, 16, 18, 20].map((n) => [n, n + ' px']),
      ) +
      sel('width', tr('默认窗口大小', 'Window size'), [
        [0, tr('适应屏幕', 'Fit screen')],
        [1100, '1100 px'],
        [1440, '1440 px'],
        [1920, '1920 px'],
      ]) +
      '<p>' +
      tr(
        '在浏览器内限制内容宽度，窄屏自动适配。',
        'Sets the maximum content width. Smaller screens fit automatically.',
      ) +
      '</p>' +
      (!app.bilingual
        ? sel('quality', '画面精度', [
            ['auto', '自动调节'],
            ['low', '性能优先'],
            ['high', '画质优先'],
          ]) +
          sel(
            'volume',
            '音效音量',
            [0, 20, 38, 60, 80, 100].map((n) => [n, n ? n + '%' : '静音']),
          )
        : '') +
      sel('input', '飞行操纵', [
        ['auto', '按设备自动显示'],
        ['touch', '始终显示摇杆和转向键'],
        ['keys', '隐藏摇杆和转向键'],
      ]) +
      sel(
        'sensitivity',
        '转向灵敏度',
        [55, 80, 100, 125].map((n) => [n, n + '%']),
      ) +
      sel('pitch', '抬头方向', [
        ['pull', '下拉摇杆或按 ↓'],
        ['push', '上推摇杆或按 ↑'],
      ]) +
      '<p>键盘在所有布局下都能使用。W / S 调油门，A / D 左右转向，方向键控制俯仰和滚转。</p>' +
      sel('motion', tr('动画', 'Motion'), [
        ['auto', tr('跟随系统', 'Use system')],
        ['less', tr('减少动态效果', 'Reduce motion')],
      ]) +
      '<div class="meta"><span>' +
      tr('版本号', 'Version') +
      '</span><b>' +
      (app.version || tr('待确认', 'Pending')) +
      '</b><span>' +
      tr('更新日期', 'Last updated') +
      '</span><b>' +
      (app.releases[app.version]?.date || tr('待确认', 'Pending')) +
      '</b></div><button data-update>检查更新</button><p data-result role="status"></p>' +
      '<a href="https://etherealnymph.github.io/web-projects/index.html" target="_blank" rel="noopener noreferrer">' +
      tr('作者', 'Author') +
      ' Etherealnymph ↗</a>'
  }
  dialog.addEventListener('change', (e) => {
    const keyName = e.target.dataset.pref
    if (!keyName) return
    state[keyName] = ['width', 'size', 'volume', 'sensitivity'].includes(keyName)
      ? Number(e.target.value)
      : e.target.value
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {}
    update()
    if (keyName === 'lang') {
      contents()
      dialog.querySelector('select').focus()
    }
    dispatchEvent(new CustomEvent('settingschange', { detail: keyName }))
  })
  dialog.onclick = (e) => {
    if (e.target.closest('[data-close]')) dialog.close()
    if (e.target.closest('[data-update]')) checkUpdate(e.target.closest('[data-update]'))
  }
  system.addEventListener('change', () => {
    if (state.theme === 'system') {
      update()
      dispatchEvent(new CustomEvent('settingschange', { detail: 'theme' }))
    }
  })
  update()
  document.body.append(dialog)
  document.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-settings]')) {
      contents()
      dialog.showModal()
    }
  })
  return {
    state,
    tr,
    dialog,
    get calm() {
      return state.motion === 'less' || matchMedia('(prefers-reduced-motion: reduce)').matches
    },
  }
})()
