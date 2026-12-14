// Apply the saved appearance before the stylesheet paints the first frame.
(() => {
  const root = document.documentElement
  const system = window.matchMedia('(prefers-color-scheme: dark)')
  const key = 'invoice-studio:theme'
  let choice = 'system'
  try {
    const saved = localStorage.getItem(key)
    if (saved === 'light' || saved === 'dark') choice = saved
  } catch {}

  function apply() {
    root.dataset.appearance = choice
    root.dataset.theme = choice === 'system' ? (system.matches ? 'dark' : 'light') : choice
  }
  apply()
  system.addEventListener('change', apply)
  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.getElementById('theme')
    picker.value = choice
    picker.addEventListener('change', () => {
      choice = picker.value
      apply()
      try {
        if (choice === 'system') localStorage.removeItem(key)
        else localStorage.setItem(key, choice)
      } catch {}
    })
  })
})()
