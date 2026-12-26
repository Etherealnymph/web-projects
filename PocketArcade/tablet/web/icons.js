'use strict';
const icons = {
  globe:'<circle cx="12" cy="12" r="9.2"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/>',
  refreshWeb:'<path d="M21 11a9 9 0 1 0-2 7M21 4v7h-7"/>',
  game:'<path d="M7 5h10q3 0 4 5l1 6c.5 4-2.3 5-5 2l-2-2H9l-2 2c-2.7 3-5.5 2-5-2l1-6q1-5 4-5Z"/><path d="M6 10.5h4M8 8.5v4M15 11.5h.1M18 9.5h.1"/>',
  heart:'<path d="M20.5 5.8C18.1 3.2 14 4 12 6.6 10 4 5.9 3.2 3.5 5.8.1 9.8 2.8 14 12 20.4 21.2 14 23.9 9.8 20.5 5.8Z"/>',
  clock:'<circle cx="12" cy="12" r="9.2"/><path d="M12 7v5l3.3 2"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  audio:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5"/>',
  settings:'<path d="M9.5 4 10 2h4l.5 2 2.2 1.4 2.1-.6 2.2 3.6-1.6 1.7v3.7l1.6 1.8-2.2 3.6-2.1-.6-2.2 1.3L14 22h-4l-.5-2.1-2.2-1.3-2.1.6L3 15.6l1.6-1.8v-3.7L3 8.4l2.2-3.6 2.1.6Z"/><circle cx="12" cy="12" r="3.4"/>',
  star:'<path fill="currentColor" d="m12 2 3.1 6.4 7 1-5.1 5 1.2 7-6.2-3.3-6.2 3.3L7 14.4l-5.1-5 7-1Z"/>',
  play:'<path fill="currentColor" d="M6 4.3q0-1.5 1.6-.6L20 11q1.5 1 0 2L7.6 20.3Q6 21.2 6 19.7Z"/>',
  left:'<path d="m14.5 6-6 6 6 6"/>',right:'<path d="m9.5 6 6 6-6 6"/>',back:'<path d="m11 5-7 7 7 7M4 12h17"/>',
  dice:'<g transform="rotate(15 12 12)"><rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3" d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01"/></g>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  puzzle:'<path d="M4 6h5V5a3 3 0 0 1 6 0v1h4v5h1a2.5 2.5 0 0 1 0 5h-1v5h-5v-1a2.5 2.5 0 0 0-5 0v1H4v-5h1a2.5 2.5 0 0 0 0-5H4Z"/>',
  cards:'<rect x="7" y="3" width="13" height="17" rx="2" transform="rotate(13 13 12)"/><path d="m4 7-2 1 2 13h9M12 11.5l2-2 1 2.5-2 2Z"/>',
  stick:'<rect x="2" y="14" width="20" height="6.5" rx="2"/><circle cx="11" cy="6" r="3.5"/><path d="M11 10v4m5-3h2M6 17.2h2"/>',
  cup:'<path d="M7 3h10v7a5 5 0 0 1-10 0ZM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 3v5m-4 1h8"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01"/>',
  restart:'<path d="M3.5 4v6h6m-6 0a8.5 8.5 0 1 1 1 7"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
  moon:'<path d="M20.5 15.2A9 9 0 0 1 9 3.5a9 9 0 1 0 11.5 11.7Z"/>',
  monitor:'<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M12 18v3m-4 0h8"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" viewBox="0 0 24 24">'+icons[name]+'</svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
