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
  }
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
      '</b></div>' +
      '<button class="checkRelease" data-eth-update="SimQuest" data-installed="'+app.version+'">'+tr('检查更新','Check for updates')+'</button>'+
      '<a href="https://etherealnymph.github.io/web-projects/index.html" target="_blank" rel="noopener noreferrer">' +
      tr('作者', 'Author') +
      ' Etherealnymph ↗</a>'
  }
  dialog.addEventListener('change', (e) => {
    const keyName = e.target.dataset.pref
    if (!keyName) return
    state[keyName] = ['width', 'size', 'volume'].includes(keyName)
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
