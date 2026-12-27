// Original, consistently stroked control glyphs. Every button has a text name.
window.SymbolRV = (() => {
  const paths = {
    train:
      'M5 15V6Q5 3 9 3H15Q19 3 19 6V15Q19 18 16 18H8Q5 18 5 15ZM5 11H19M8 14h.6m6.8 0h.6M9 18l-4 4m10-4 4 4M8 20H16M12 4v7',
    arrow: 'M3 12h17m-6-6 6 6-6 6',
    back: 'M21 12H4m6 6-6-6 6-6',
    up: 'M6 15l6-6 6 6',
    down: 'M6 9l6 6 6-6',
    minus: 'M5 12h14',
    plus: 'M5 12h14M12 5v14',
    check: 'M4 12l5 5L20 6',
    close: 'M5 5l14 14M19 5 5 19',
    sky: 'M9 16H5a4 4 0 0 1-.2-8 7 7 0 0 1 13 1 4 4 0 0 1-.3 8H13',
    sun: 'M16.6 12a4.6 4.6 0 1 1-9.2 0 4.6 4.6 0 1 1 9.2 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    cloud:
      'M6 18c-6.3 0-6.5-8.5-.4-9.3 2.5-6.2 11.2-6 12.5.5 5.7.4 5.9 8.8-.4 8.8H6ZM5 9q3 0 4.5 2.4',
    fog: 'M4 8h16M2 12h13m4 0h3M5 16h15M7 20h8M8 4h7',
    rain: 'M5 15a4 4 0 0 1 .6-8c2.6-5.2 10.3-5 11.8.4 6-.1 6 7.4.7 7.6M10 13l-3 8m7-8-3 8m5-4-1.4 4',
    storm: 'M5 15a4 4 0 0 1 .6-8c2.6-5.2 10.3-5 11.8.4 6-.1 6 7.4.7 7.6M13 10l-4 6h6l-5 6',
    snow: 'M12 2v20M3.4 7l17.2 10M3.4 17 20.6 7M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4-1-1-4M21 14l-4 1 1 4M3 14l4 1-1 4M21 10l-4-1 1-4',
    dust: 'M2 8h12a3 3 0 1 0-3-3M2 12h17a2 2 0 1 0-2-2M4 16h10a2.5 2.5 0 1 1-2.5 2.5M3 20h2m1-16h1M19 17h2',
    thaw: 'M18 10a5 5 0 1 0-6-6M4 9l9 10M3 17l11-6M8 8l.9 12M16 2V1M21 7h2M13 12l4 1m-7 3-2 3',
    drizzle: 'M19 10a7 7 0 0 1-8-8 8 8 0 0 0-8 8c0 2.8 1 4 3 5m3 0-2 4m6-5-3 7m7-6-2 4',
    sunset: 'M2 16h20M4 20h16M7 16a5 5 0 0 1 10 0M3 7l2 2m16-2-2 2M12 2v5m-3-3 3 3 3-3',
    moon: 'M20 14a8.1 8.1 0 0 1-10-11 9.2 9.2 0 1 0 10 11ZM17 2v7m-3.5-3.5h7',
    mute: 'M4 9h3l5-4v14l-5-4H4ZM16 9l6 6m0-6-6 6',
    audio: 'M3 9h3l6-5v16l-6-5H3ZM16 8q3 4 0 8M19 5q5 7 0 14',
    book: 'M5 5q0-2 2-2h12v18H7a2 2 0 0 1 0-4h12M5 5v14M9 8h6m-6 4h3',
    settings:
      'M8 4l1-2h6l1 2 3 1 2.5 4-1.6 3 1.6 3-2.5 4-3 1-1 2H9l-1-2-3-1-2.5-4 1.6-3-1.6-3L5 5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
    expand: 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
    shrink: 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',
    flip: 'M3 7h17l-4-4m5 14H4l4 4',
    pause: 'M7 4h2v16H7zm8 0h2v16h-2z',
    play: 'M6 4l14 8-14 8Z',
    stop: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M9 9h6v6H9Z',
    horn: 'M3 10h5l8-5v14l-8-5H3ZM6 14v5h3l1-4M20 9q2 3 0 6M8 10v4',
    pilot: 'M3 18a10.3 10.3 0 1 1 18 0H3Zm8.5-4L16 9M7 11l-1-1M12 8V6m6 6h1',
    view: 'M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4M6 12q6-9 12 0-6 9-12 0Zm6 0h.2',
    movie: 'M4 8h16v13H4zM4 8 3 5l16-3 1 3-16 3ZM4 12h16M7 8l3 4m4-4 3 4',
    photo:
      'M3 8q0-2 2-2h3l2-3h4l2 3h3q2 0 2 2v10q0 2-2 2H5q-2 0-2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0M18 9h.1',
    help: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M9.4 9q.5-2.6 3.2-2.2c3.5.4 2.8 4 1 4.9q-1.8.7-1.7 2m0 3h.1',
    mouse: 'M5 9a7 7 0 1 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',
    grid: 'M3 3h18v18H3ZM9 3v18m6-18v18M3 9h18M3 15h18',
    crossing: 'M2 7h20M3 4v3m4-3v3m5-3v3m5-3v3m4-3v3M3 20V9h18v11M4 18a8 8 0 0 1 16 0M2 20h20',
    portal: 'M3 20V11A9 9 0 0 1 21 11V20H3ZM7 20V11A5 5 0 0 1 17 11V20M8 17h8M9 14h6',
    wheel: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 3v7m0 4v7M3 12h8m3 0h7M6 6l12 12M6 18 18 6',
    ticket: 'M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6ZM15 5v3m0 3v2m0 3v3',
    eye: 'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 0 1-6 0 3 3 0 0 1 6 0M3 3l18 18',
    download: 'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5',
    compass: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 8l-5 3-3 5 5-3z',
    window: 'M4 19V7q0-4 4-4h8q4 0 4 4v12ZM3 21h18M4 9h16M4 16l5-4 4 3 3-2 4 3',
    track: 'M6 21 10 3m4 0 4 18M7 6h10M5 12h14M3 18h18',
    map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15',
    pin: 'M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  }
  const svg = (k) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    (paths[k] || paths.compass) +
    '"/></svg>'
  for (const element of document.querySelectorAll('[data-icon]'))
    element.innerHTML = svg(element.dataset.icon)
  return svg
})()
