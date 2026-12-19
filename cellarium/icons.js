/* Local SVG line icons. All coordinates are in a 24-unit viewBox. */
(function () {
  const paths = {
    compare: 'M12 3v18M8 5H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4M16 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4',
    save: 'M5 3h12l4 4v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 3v6h9V3M7 21v-7h10v7',
    folder: 'M3 8V6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v1H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9M3 8v5',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9.2 9a2.9 2.9 0 0 1 5.7.65c0 2.2-2.9 2.45-2.9 4.35M12 17h.01',
    settings: 'M9.5 3 10 2h4l.8 2.6 2 .9 2.6-.9 2 3.5-1.9 2 .1 3.4 1.9 2.3-2.2 3.5-2.6-.7-2.1 1.1L14 22h-4l-.8-2.5-2-.9-2.8.8-2-3.6 2-2.1v-3.4L2.5 8l2.1-3.4 2.6.9 1.9-1ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
    clock: 'M3 11a9 9 0 1 1 3 7M3 5v6h6M12 7v5l3 2',
    chart: 'M3 3v17h18M7 14l4-5 4 3 6-7',
    grid: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM9 3v18M15 3v18M3 9h18M3 15h18',
    expand: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
    shrink: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
    pencil: 'm4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1ZM14 5l5 5M4 15l5 5',
    eraser: 'M4 16a2 2 0 0 1 0-3L14 3a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3L11 20H8ZM8 9l7 7M9 20h12',
    hand: 'M8 12V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v6a8 8 0 0 1-8 8c-3.8 0-5.2-2.3-7-5l-2.5-4a1.7 1.7 0 0 1 2.7-2L8 14Z',
    stamp: 'M5 21h14M3 17v-2a3 3 0 0 1 3-3h3c1-2-1-4-1-6a4 4 0 1 1 8 0c0 2-2 4-1 6h3a3 3 0 0 1 3 3v2Z',
    undo: 'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
    redo: 'm15 5 6 6-6 6M21 11H10a6 6 0 0 0-6 6v2',
    fit: 'M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3m-8 0H5a2 2 0 0 1-2-2v-3M8 8h8v8H8Z',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    x: 'M6 6l12 12M18 6 6 18',
    right: 'm9 6 6 6-6 6',
    down: 'm6 9 6 6 6-6',
    prev: 'M5 5v14M19 5 9 12l10 7Z',
    next: 'M19 5v14M5 5l10 7-10 7Z',
    play: 'M6 4.8Q6 3 7.7 3.9l12 7q1.9 1.1 0 2.2l-12 7Q6 21 6 19.2Z',
    pause: 'M6 5h4v14H6ZM14 5h4v14h-4Z',
    reset: 'M3 4v6h6M3.4 10a9 9 0 1 1 2 8',
    dice: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 8h.1M16 8h.1M12 12h.1M8 16h.1M16 16h.1',
    trash: 'M3 6h18M9 6V3h6v3M5.5 6l1 13a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2l1-13M10 10v7M14 10v7',
    sliders: 'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h5m4 0h9M11 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM18 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM12 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
    gallery: 'M4 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM14 3h6a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM4 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1ZM14 14h7v7h-7Z',
    palette: 'M12 22A10 10 0 1 1 22 12c0 4-2.5 5-5 5h-2c-3 0 1 5-3 5ZM7 11h.1m2.8-4H10m5 .5h.1m2.4 4h.1',
    check: 'm5 12 4 4L19 6',
    mouse: 'M5 9a7 7 0 1 1 14 0v6a7 7 0 1 1-14 0ZM12 6v4',
    export: 'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
    import: 'M12 15V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
    sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    moon: 'M21 14a9.2 9.2 0 1 1-11-11 9.2 9.2 0 0 0 11 11Z',
    system: 'M4 3h16a2 2 0 0 1 2 2v11H2V5a2 2 0 0 1 2-2ZM12 16v5m-5 0h10',
    layers: 'm12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',
    pulse: 'M2 12h5l3-8 4 16 3-8h5',
    arrow: 'M5 19 19 5m-11 0h11v11',
    info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v5M12 7h.1',
    mirror: 'M12 2v20M3 17h5V7ZM21 17h-5V7Z'
  };
  function icon(id) {
    return '<svg class="icon i-' + id + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[id] + '"/></svg>';
  }
  document.querySelectorAll('[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon); });
  window.Cellarium.icon = icon;
})();
