// All icons use the text colour of their control. The application mark uses the brand gradient.
const paths={
  speaker:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',
  paragraph:'M19 4h-9a5 5 0 0 0 0 10h2m0-10v16m4-16v16',
  book:'M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14',
  left:'M15 5l-7 7 7 7',
  search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15.3 15.3 21 21',
  plus:'M5 12h14M12 5v14',
  folder:'M3 17V6a2 2 0 0 1 2-2h5l2 2.6h7a2 2 0 0 1 2 2v1M3 18l2.8-8h16l-3 9H4a1 1 0 0 1-1-1',
  more:'M12 5h.01M12 12h.01M12 19h.01',
  close:'M6 6l12 12M18 6 6 18',
  code:'M7 7 2 12l5 5M17 7l5 5-5 5M14 4l-4 16',
  text:'M4 6h16M4 12h16M4 18h10',
  doc:'M5 3h9l5 5v13H5zM14 3v6h5M8.5 12.5h7M8.5 16h5',
  undo:'M9 5 3 11l6 6M3 11h11c6 0 7 3.5 7 8',
  redo:'M15 5l6 6-6 6M21 11H10c-6 0-7 3.5-7 8',
  save:'M4 4h13l3 3v13H4zM8 4v6h8V4M8 20v-6h8v6',
  saveAs:'M12 20H4V4h13l3 3v3M8 4v6h7V4M15 17l5-5 2 2-5 5-3 1z',
  play:'M6.5 4.8a1 1 0 0 1 1.5-.9L20 11a1.1 1.1 0 0 1 0 2L8 20.1a1 1 0 0 1-1.5-.9Z',
  eye:'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  stop:'M6 6h12v12H6z',
  globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3.5 2',
  copy:'M8 8h12v13H8zM4 16V3h11',
  expand:'M4 9V4h5M15 4h5v5M4 15v5h5M15 20h5v-5',
  settings:'M3 7h4M11 7h10M3 17h10M17 17h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  snippet:'M6 3h12v18l-6-4-6 4zM9.5 8H15M9.5 11H13',
  check:'M4 12l5 5L20 6',
  right:'M9 6l6 6-6 6',
  trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M11 11h1v5h1M12 7h.01',
  bold:'M7 12h7a4 4 0 0 0 0-8H7v16h8a4 4 0 0 0 0-8H7',
  italic:'M11 4h8M5 20h8M15 4 9 20',
  underline:'M6 3v8a6 6 0 0 0 12 0V3M5 21h14',
  palette:'M7 10h.01M11 7h.01M16 9h.01M12 21a9 9 0 1 1 9-9c0 3.5-2 3.5-5 3.5s-1 3-1 4S13 21 12 21Z',
  erase:'M3 14 14 3l7 7-10 10H9zM8 9l7 7M10 20h11',
  enter:'M20 6v8H4M9 9l-5 5 5 5',
  sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1',
  keyboard:'M2 5h20v14H2zM6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M8 15h8'
};
export function icon(name){
  return '<svg class="ico i-'+name+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+paths[name]+'"/></svg>';
}
export function decorate(root=document) {
  root.querySelectorAll('[data-icon]').forEach(button=>{button.insertAdjacentHTML('afterbegin',icon(button.dataset.icon));button.removeAttribute('data-icon');});
}

