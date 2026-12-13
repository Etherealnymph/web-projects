const paths={
 search:'M20.5 20.5 16 16 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
 plus:'M5 12h14M12 5v14',close:'m6 6 12 12M6 18 18 6',down:'m6 9 6 6 6-6',
 arrow:'M4 12h16m-6-6 6 6-6 6',right:'m9 6 6 6-6 6',
 place:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 school:'m2 9 10-6 10 6v2H2Zm1 12h18M6 11v7m6-7v7m6-7v7',
 bookmark:'M5 4q0-1 2-1h10q2 0 2 1v17l-7-4-7 4Z',
 sort:'M8 20V4L4 8M16 4v16l4-4',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 msg:'M21 11.5a9 8.5 0 0 1-13 7.7L3 21l1.5-5A9 8.5 0 1 1 21 11.5M8 10h8m-8 4h5',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 shield:'m12 2 8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5Zm-4 9 3 3 5-5',
 flag:'M5 21V4c5-4 9 4 15 0v10c-5 4-10-4-15 0',
 wallet:'M19 8V4L5 6q-2 0-2 2v10q0 2 2 2h16V8H4m17 4h-6v4h6',
 user:'M20 21a8 7 0 0 0-16 0M17 8A5 5 0 1 1 7 8a5 5 0 1 1 10 0',
 exit:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 bounty:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 6-6m0 0V2l-3 3v4h4l3-3Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 check:'m4 13 5 5L20 6',edit:'m4 16 13-13 4 4L8 20l-5 1Zm10-10 4 4',
 fire:'M12 22c6 0 9-4 9-9 0-3-2-6-4-7 0 3-1 4-2 4 0-4-2-7-6-9 1 6-6 8-6 13 0 5 4 8 9 8Z',
 bell:'M18 9a6 6 0 0 0-12 0q0 5-3 8h18q-3-3-3-8ZM10 21h4',
};
export const icon=(name,size=18)=>`<svg class="icon i-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/>${name==='fire'?'<path d="M12 21q-5-2 1-8 4 6-1 8" fill="#ffdb79" stroke="none"/>':''}</svg>`;
export const coin=`<svg aria-hidden="true" class="coin" viewBox="0 0 24 24"><circle cx="12" cy="12.6" r="10.3" fill="#e99416"/><circle cx="12" cy="11.4" r="9.6" fill="#ffce48" stroke="#f1a21b" stroke-width="1.5"/><circle cx="12" cy="11.4" r="7.3" stroke="#fff1a9" fill="none"/><path d="M12 5.5 16.3 11.4 12 17.5 7.7 11.4Z" fill="#fff8db"/></svg>`;
export function avatar(name) {
  const n=[...name].reduce((a,ch)=>a+ch.codePointAt(0),0);
  const bg=['#ffdab0','#bfe6da','#cdddfa','#ffe1d7','#e4d8fe'][n%5];
  const hair=n%2?'#343649':'#724331';
  return `<svg class="avatar" aria-hidden="true" viewBox="0 0 40 40"><circle fill="${bg}" cx="20" cy="20" r="20"/><path d="M7 36Q17 22 33 36Q20 44 7 36" fill="${n%3?'#ff8956':'#43809e'}"/><path d="M8 28C4 14 9 5 20 5S34 16 32 29Z" fill="${hair}"/><ellipse cx="20" cy="21" rx="11" ry="11.5" fill="#ffdcba"/><path fill="${hair}" d="${n%3?'M8 20q7 0 10-8 6 8 14 7Q23-4 8 20':'M7 19h9l3-4 1 4h12Q19-5 7 19'}"/><path d="M16 21v2m8-2v2m-6 4q2 2 4 0" stroke="#45332f" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M12 25h3m10 0h3" stroke="#fd9478" stroke-width="2"/>${n%2?'':'<g stroke="#4c4040" fill="none"><circle cx="15.5" cy="22" r="4"/><circle cx="24.5" cy="22" r="4"/></g>'}</svg>`;
}

const art=[
  `<g transform="translate(-7 1) rotate(-10)">
   <rect x="-56" y="-37" width="105" height="82" rx="7" fill="#ff7844"/><rect x="-53" y="-43" width="100" height="80" rx="7" fill="#fff7e5"/><path d="M-53-17v-19q0-7 7-7h86q7 0 7 7v19Z" fill="#ff7541"/>
   <path d="M-31-48v14m57-14v14" stroke-width="5"/><path d="M-30-48v13m57-13v13" stroke="white" stroke-width="2"/>
   <path d="M-39-4h67m-67 13h67m-67 13h67M-23-9v37M-3-9v37m19-37v37" stroke="#c4b6a4" stroke-width="1.6"/>
   <path d="m-18 6 7 8L5-5" stroke="#ff5d38" stroke-width="5"/></g>
   <g transform="translate(27 36) rotate(35)"><path d="M0 8-8-9v-73H8v73Z" fill="#ffce43"/><path d="m0 8-8-17h16Z" fill="#fff0ca"/><path d="M0-10v-53M-8-65H8"/><path fill="#ff8971" d="M-8-74v-10q8-6 16 0v10Z"/></g>`,
  `<g transform="rotate(8)"><path d="m-48 4 10-34h74L47 4v28h-95z" fill="#649f87"/><path d="M-36 18q1-12 36-12t36 12v16q-36 22-72 0Z" fill="#ffc048"/><path d="M-69-21 0-50l69 29L0 9Z" fill="#445889"/><path d="M0-22 54-10v36" stroke="#faaf28" stroke-width="4"/><path d="m49 33 5-14 6 14Z" fill="#ff823e"/><circle cy="-22" r="5" fill="#ffd04c"/></g><g transform="translate(-19 37) rotate(-16)"><rect x="-42" y="-10" width="85" height="20" rx="8" fill="#fff8dd"/><path d="m-7-10 4 33 7-6 7 5-5-32Z" fill="#ff784e"/></g>`,
  `<g transform="rotate(7)"><path d="M-30-31H-55Q-55 0-20 5m50-36h25Q55 0 20 5" stroke-width="10"/><path d="M-30-31H-55Q-55 0-20 5m50-36h25Q55 0 20 5" stroke="#ffb636" stroke-width="5"/><path d="m-10 12-4 18-12 7h52l-12-7-4-18Z" fill="#ffad36"/><path d="M-34-40Q-34 18 0 18T34-40Z" fill="#ffca46"/><rect x="-38" y="-46" width="76" height="9" rx="4" fill="#ffdb6c"/><path d="M-24-29q0 24 13 33" stroke="#fff2bb" stroke-width="5"/><path d="m0-29 5 10 11 1-8 9 2 11-10-5-10 5 2-11-8-9 11-1Z" fill="#fffbea"/><rect x="-29" y="35" width="58" height="13" rx="3" fill="#665d91"/></g><path d="m-66-40-9-6m132 59 9 4M-45 24l-6 8" stroke="#eb8355" stroke-width="5"/>`,
  `<g transform="rotate(-6)"><rect x="-56" y="-40" width="110" height="75" rx="7" fill="#648acd"/><rect x="-49" y="-32" width="96" height="58" rx="3" fill="#ecfaff"/><path d="M-69 33H67l-6 10H-63Z" fill="#abc9ef"/><path d="M-38-21h50m-50 9h30m-30 8h33M-38 6h16" stroke="#719bca" stroke-width="4"/><path d="M-1 1q3-3 7-3h28q7 0 7 7v18H-1Z" fill="#ffbb34"/><path d="M10-2v-6h16v6m-26 9q20 13 41 0M18 9h4v6h-4z"/></g><g transform="translate(47 24)"><circle r="21" fill="#fffbe7"/><path d="m-10-1 7 8L9-7" stroke="#48a37f" stroke-width="6"/></g>`,
  `<g transform="rotate(-13)"><path d="M-25-42h31v38l27 37q5 11-9 11h-70q-13 0-8-11l29-37Z" fill="#f4faff"/><path d="M-35 10q14-6 28 0t23 0l16 23q6 11-8 11h-70q-13 0-8-11Z" fill="#6dd0ae"/><rect x="-30" y="-47" width="41" height="10" rx="4" fill="#95e4d9"/><path d="M-12-27H4m-10 9H4"/><circle cx="-14" cy="23" r="6" fill="#fff"/></g><circle cx="34" cy="-5" r="10" fill="#97cee9"/><circle cx="54" cy="-24" r="6" fill="#ffbd5d"/>`,
  `<g transform="rotate(8)"><path d="M-12-33q0-24 25 0" stroke-width="5"/><rect x="-46" y="-35" width="92" height="84" rx="26" fill="#fc8952"/><path d="M-35-5v-6q0-14 17-14h30" stroke="#ffcd91" stroke-width="5"/><rect x="-29" y="7" width="58" height="34" rx="8" fill="#ffd260"/><path d="M-28 18h56M17 19v6M-9-16H9v12H-9Z" fill="white"/></g>`,
  `<g transform="rotate(-10)"><path d="m-51 28 23-54h80v62h-91Z" fill="#708ad6"/><rect x="-55" y="5" width="99" height="23" rx="4" fill="#ff9d4b"/><rect x="-46" y="-18" width="101" height="23" rx="4" fill="#fff1d7"/><rect x="-51" y="-41" width="98" height="23" rx="4" fill="#67bfac"/><path d="M-31-34h54m-41 24h59m-76 28h32" stroke="white" stroke-width="4"/><path d="M11-17H26V7l-7-6-8 6Z" fill="#f55d44"/></g>`
];
export function illustration(i) {
 const colors=['#ffe5cb','#dcf2db','#e7e2ff','#daeaff','#d5f1f0','#ffe8ab','#ffe1df'];
 return `<svg class="art" viewBox="0 0 300 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <rect width="300" height="140" fill="${colors[i]}"/>
 <g fill="#fff" opacity=".38"><circle cx="150" cy="73" r="62"/><path d="M0 114q21-28 48-5t52 3 41 29H0zm300-38q-37-8-51 20t-46 46h97Z"/></g>
 <g transform="translate(151 72)" stroke="#29384c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
 <ellipse cy="48" rx="71" ry="6" fill="#263654" stroke="none" opacity=".11"/>
 <path d="m-82-18 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z M82 8l3 8 7 3-7 2-3 8-3-8-7-2 7-3Z" fill="#ffdf65" stroke-width="1.8"/>
 <path d="m61-39 5-6m4 14 9-2m-143 59-6 5" stroke-width="3"/>
 ${art[i]}</g></svg>`;
}
