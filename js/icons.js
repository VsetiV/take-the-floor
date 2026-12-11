/* Section icons: one family drawn on a 24px grid, like the app's posters:
   an ink outline (2px, round joins) plus one solid accent shape in red, blue or yellow.
   T.ico(name, size) returns inline SVG; the accent comes from the icon's own colour. */
(function () {
'use strict';
const T = window.TTF;
const C = { r: 'var(--red)', b: 'var(--blue)', y: 'var(--yellow)', k: 'currentColor' };
/* [accent colour, accent shapes (filled), ink strokes] */
const I = {
  today: ['r', '<circle cx="12" cy="15" r="3.2"/>', '<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>'],
  grammar: ['b', '<rect x="15" y="12.5" width="6" height="8"/>', '<path d="M3 20.5L8.5 4h1L15 20.5M5 14.5h9"/>'],
  words: ['y', '<path d="M15.5 3.5h3.5v7l-1.75-1.3-1.75 1.3z"/>', '<path d="M3 6c3-1.6 6-1.6 9 0v14c-3-1.6-6-1.6-9 0zM12 6c3-1.6 6-1.6 9 0v14c-3-1.6-6-1.6-9 0z"/>'],
  cards: ['r', '<rect x="3.5" y="6.5" width="11.5" height="15" rx="1.5"/>', '<path d="M9 4.2l9.2 1.6c.8.1 1.4.9 1.2 1.7l-2.2 12.9"/><rect x="3.5" y="6.5" width="11.5" height="15" rx="1.5"/>'],
  texts: ['b', '<rect x="13.5" y="13" width="5" height="5"/>', '<rect x="3.5" y="3.5" width="17" height="17" rx="1"/><path d="M7 8h10M7 12h4.5M7 16h4.5"/>'],
  speak: ['r', '<rect x="8.5" y="2.5" width="7" height="11.5" rx="3.5"/>', '<path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8 21.5h8"/>'],
  interpret: ['r', '<circle cx="15" cy="12" r="6.5"/>', '<circle cx="9" cy="12" r="6.5"/>'],
  shadow: ['y', '<rect x="3" y="13" width="4.5" height="8" rx="1"/>', '<path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="16.5" y="13" width="4.5" height="8" rx="1"/>'],
  talk: ['b', '<path d="M11 12.5h9.5v6.5h-2v2.5l-3-2.5H11z"/>', '<path d="M3.5 4h12v8h-6l-3.5 3v-3H3.5z"/>'],
  tutor: ['r', '<path d="M12 6.5l1.3 3.2 3.2 1.3-3.2 1.3L12 15.5l-1.3-3.2L7.5 11l3.2-1.3z"/>', '<path d="M4 4h16v13H10l-4 3.5V17H4z"/>'],
  write: ['y', '<path d="M14.5 5.5l4 4L9 19l-4.5.5.5-4.5z"/>', '<path d="M14.5 5.5l2-2 4 4-2 2M3.5 21.5h17"/>'],
  drills: ['y', '<rect x="2.5" y="8" width="4" height="8" rx="1"/><rect x="17.5" y="8" width="4" height="8" rx="1"/>', '<path d="M6.5 12h11M6.5 9.5v5M17.5 9.5v5M1 12h1.5M21.5 12H23"/>'],
  review: ['b', '<path d="M17.5 2.5v5h-5z"/>', '<path d="M17 7A7.5 7.5 0 1 0 19.5 13"/>'],
  phrasebook: ['y', '<path d="M4 7.5h5v5.5c0 3-1.6 4.8-4.3 5.5l-.7-1.5c1.6-.6 2.4-1.7 2.5-3H4z"/>', '<path d="M13.5 7.5h5V13c0 3-1.6 4.8-4.3 5.5l-.7-1.5c1.6-.6 2.4-1.7 2.5-3h-2.5z"/>'],
  mistakes: ['r', '<path d="M8 15.5l3-4 3 4z"/>', '<path d="M3.5 8h17M3.5 19h17M6 4.5l12 7M18 4.5L6 11.5" /><path d="M11 15.5v3.5"/>'],
  level: ['b', '<rect x="16" y="4" width="4.5" height="16.5"/>', '<path d="M3.5 20.5h4.5V15H3.5zM9.8 20.5h4.5V10H9.8z"/>'],
  progress: ['y', '<circle cx="19" cy="6" r="2.5"/>', '<path d="M3.5 20.5h17M4 16l5-5 4 3 5-6.5"/>'],
  prefs: ['r', '<circle cx="15" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>', '<path d="M3.5 7h9M17.5 7h3M3.5 17h2M10.5 17h10"/>'],
  claude: ['b', '<rect x="8" y="9.5" width="8" height="6" rx="1"/>', '<path d="M9.5 3v6.5M14.5 3v6.5M12 15.5v3a2.5 2.5 0 0 1-2.5 2.5H7"/>'],
  menu: ['k', '', '<path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17"/>'],
  close: ['k', '', '<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>']
};
T.icoNames = Object.keys(I);
T.ico = function (name, size, cls) {
  const d = I[name] || I.today, s = size || 24;
  return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true" focusable="false">' +
    (d[1] ? '<g fill="' + C[d[0]] + '" stroke="none">' + d[1] + '</g>' : '') +
    '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d[2] + '</g></svg>';
};
})();
