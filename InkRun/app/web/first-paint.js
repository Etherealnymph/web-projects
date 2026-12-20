// Resolve appearance before any CSS or editor work, including restored night mode.
const preferredNight=window.Ink?.dark?.()??matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.dataset.theme=preferredNight?'dark':'light';
