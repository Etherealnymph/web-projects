'use strict';
const strokes = {
 book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14',
 left:'M20 12H4M11 5l-7 7 7 7',up:'M6 15l6-6 6 6',
 keys:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8',
 md:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM6 15V9l3 3 3-3v6M17 9v6m-2-2 2 2 2-2',
 all:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
 number:'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17',
 date:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4M17 3v4M3 10h18M8 15h3',
 link:'M9.5 14.5a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7L11 6M14.5 9.5a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7L13 18',
 photo:'M5 3.5h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2v-13q0-2 2-2ZM3 17l5-5 4 4 4-5 5 6M11.5 8.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 text:'M5 7V4h14v3M12 4v16M9 20h6',
 folder:'M3 7V6q0-2 2-2h4l2.8 3H19q2 0 2 2v9q0 2-2 2H5q-2 0-2-2ZM3 7v4',
 bookmark:'M6 5q0-2 2-2h8q2 0 2 2v16l-6-4-6 4Z',
 plus:'M5 12h14M12 5v14', x:'M6 6l12 12M18 6 6 18', menu:'M3 5h18M3 12h18M3 19h18',
 settings:'M9 4l1-2h4l1 2 2 1 2 .1 2 3.5-1.3 2v2.8l1.3 2-2 3.5h-2l-2 1-1 2h-4l-1-2-2-1H5l-2-3.5 1.3-2v-2.8L3 8.6 5 5l2 .1ZM15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 0 1 7.2 0',
 paste:'M8 5H6q-2 0-2 2v12q0 2 2 2h6M16 5h2q2 0 2 2v3M8 3h8v4H8zM14 17h8M18 13v8M8 12h4',
 copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM15 5q0-2-2-2H5q-2 0-2 2v8q0 2 2 2',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 check:'M4 12l5 5 11-11',down:'M6 9l6 6 6-6',
 sort:'M3 5h11M3 10h8M3 15h5M17 5v15M13 16l4 4 4-4',
 filter:'M3 7h5M12 7h9M3 17h9M16 17h5M12 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M16 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 dots:'M4 12h.1M12 12h.1M20 12h.1',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
 edit:'M4 16 16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1ZM14 6l4 4',
 export:'M3 15v4q0 2 2 2h14q2 0 2-2v-4M12 3v13M7 11l5 5 5-5',
 pause:'M8 5v14M16 5v14', play:'M6 4l13 8-13 8Z',
 external:'M14 4h6v6M20 4 10 14M10 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-5',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 remove:'M5 12h14'
};
function icon(key,solid=false) {
 return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${solid?'currentColor':'none'}" stroke="currentColor" stroke-width="${key==='dots'?3.3:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[key] || strokes.text}"/></svg>`;
}
