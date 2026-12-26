const paths={
 scanText:'M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M7 9V7h10v2m-5-1v9m-3 0h6',
 screenText:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M6 16h5m2 0h5M10 7v5l5-2.5z',
 pencil:'M14 5l5 5M4 20l5-1L21 7a2 2 0 000-3l-1-1a2 2 0 00-3 0L5 15z',
 help:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M9 9a3 3 0 116 0c0 2-3 2.5-3 4.5M12 17h.01',
 settings:'M9.5 4l.7-2h3.6l.7 2 2.5 1.4 2.1-.4 1.9 3.2-1.4 1.7v4.2l1.4 1.7-1.9 3.2-2.1-.4-2.5 1.4-.7 2h-3.6l-.7-2L7 18.6l-2.1.4L3 15.8l1.4-1.7V9.9L3 8.2 4.9 5l2.1.4z M15.5 12a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0',
 download:'M12 3v12m-5-5 5 5 5-5M4 14v4a2 2 0 002 2h12a2 2 0 002-2v-4',
 down:'M6 9l6 6 6-6',prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',x:'M6 6l12 12M6 18L18 6',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 001 1h10a1 1 0 001-1l1-14M10 10v7m4-7v7',
 film:'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zM7 3v18m10-18v18M3 8h4m10 0h4M3 16h4m10 0h4M7 12h10',
 image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M3 16l5-5 4 4 2-2 7 6M16 7a1.5 1.5 0 110 3 1.5 1.5 0 010-3',
 addImage:'M13 4H5q-2 0-2 2v13q0 2 2 2h13q2 0 2-2v-8M3 17l5-5 4 4 2-2 6 5M10 8a1.3 1.3 0 11-2.6 0 1.3 1.3 0 012.6 0M19 2v6m-3-3h6',
 code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 distribute:'M2 5v14M22 5v14M6 7h3v10H6zM15 7h3v10h-3z',
 box:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
 sphere:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M3 9c1 6 17 6 18 0',
 mesh:'M12 2l10 8-4 10H6L2 10zM2 10h20M12 2L6 20l16-10M12 2l6 18L2 10',
 expand:'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
 shrink:'M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5',
 rotateL:'M3 4v6h6M3.5 10a9 9 0 119 11 9 9 0 01-8.4-5.5',
 rotateR:'M21 4v6h-6M20.5 10a9 9 0 10-9 11 9 9 0 008.4-5.5',
 play:'M7 4.5v15a1 1 0 001.5.9l12-7.5a1 1 0 000-1.8l-12-7.5a1 1 0 00-1.5.9z',
 pause:'M6 4h4v16H6zM14 4h4v16h-4z',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 reset:'M4 8V5q0-1 1-1h3m8 0h3q1 0 1 1v3m0 8v3q0 1-1 1h-3M8 20H5q-1 0-1-1v-3M16 12a4 4 0 11-8 0 4 4 0 018 0',
 chip:'M7 5h10q2 0 2 2v10q0 2-2 2H7q-2 0-2-2V7q0-2 2-2M9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 cloud:'M6 19a5 5 0 01-.8-9.9A7 7 0 0119 10a4.5 4.5 0 01-.5 9z',
 sparkles:'M10 3q1.5 8.5 9 9.5Q11.5 14 10 22 8.5 14 1 12.5 8.5 11 10 3M19 2v6m-3-3h6M20 17v4m-2-2h4',
 check:'M5 12l4.5 4.5L19 7',palette:'M12 2a10 10 0 100 20q3 0 1-4-1-3 3-3h2a4 4 0 004-4q0-8-10-9M7 9h.1M12 6h.1M17 9h.1M6 14h.1'
}
function icon(name){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(name)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
}
for(const i of document.querySelectorAll('i[data-icon]'))i.outerHTML=icon(i.dataset.icon)
for(const b of document.querySelectorAll('button[title]'))b.setAttribute('aria-label',b.title)
