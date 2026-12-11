/* Section icons, v3: a Bauhaus set on a 24px grid, drawn like the app's posters.
   Only flat solid primitives: circle, square, triangle, half and quarter circles, bars.
   Rules: bars are 3px thick with square ends, no rounded corners, no outlines;
   ink (currentColor) carries the form, one accent (red, blue or yellow) carries the idea.
   The 4-point star of quarter circles marks Claude / AI everywhere.
   T.ico(name, size) returns inline SVG; colours are CSS variables, so the dark theme works. */
(function () {
'use strict';
const T = window.TTF;
const C = { r: 'var(--red)', b: 'var(--blue)', y: 'var(--yellow)', k: 'currentColor' };
/* 4-point star of four quarter circles, centre (x,y), half-size s */
const star = (x, y, s) => '<path d="M' + x + ' ' + (y - s) + 'A' + s + ' ' + s + ' 0 0 0 ' + (x + s) + ' ' + y + 'A' + s + ' ' + s + ' 0 0 0 ' + x + ' ' + (y + s) + 'A' + s + ' ' + s + ' 0 0 0 ' + (x - s) + ' ' + y + 'A' + s + ' ' + s + ' 0 0 0 ' + x + ' ' + (y - s) + 'Z"/>';
/* small microphone: head circle, stem, floor bar */
const micK = '<circle cx="12" cy="8.5" r="6"/><rect x="10.5" y="14" width="3" height="5"/><rect x="5" y="19" width="14" height="3"/>';
const phonesK = '<path d="M3 15v-3a9 9 0 0 1 18 0v3h-3v-3a6 6 0 0 0-12 0v3z"/>';
const slash = '<path d="M3.2 1.1L22.9 20.8l-2.1 2.1L1.1 3.2z"/>';
/* a paper-coloured gap around the slash, cut out of the ink with a mask */
const gap = '<mask id="ttf-off-gap" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><path d="M3.2-1L25 20.8 20.8 25-1 3.2z" fill="#000"/></mask>';
/* each icon: list of [colour, shapes], drawn in order */
const I = {
  /* calendar header bar over the red sun of the day */
  today: [['k', '<rect x="3" y="3" width="18" height="4"/><rect x="6" y="1" width="3" height="4"/><rect x="15" y="1" width="3" height="4"/>'], ['r', '<circle cx="12" cy="15" r="6.5"/>']],
  /* two cards, one laid on the other */
  cards: [['k', '<rect x="9" y="2" width="12" height="15"/>'], ['r', '<rect x="3" y="7" width="12" height="15"/>']],
  /* open book: ink page, yellow page, red ribbon */
  words: [['k', '<rect x="2" y="5" width="9.5" height="16"/>'], ['y', '<rect x="12.5" y="5" width="9.5" height="16"/>'], ['r', '<path d="M15 2h4v10l-2-2-2 2z"/>']],
  /* column of type: headline bar, lines, blue picture block */
  texts: [['k', '<rect x="3" y="3" width="18" height="4"/><rect x="3" y="10.5" width="8.5" height="3"/><rect x="3" y="17" width="8.5" height="3"/>'], ['b', '<rect x="14" y="10.5" width="7" height="9.5"/>']],
  /* three-quarter ring with an arrowhead: around again */
  review: [['b', '<path d="M12 3a9 9 0 1 0 9 9h-3.5A5.5 5.5 0 1 1 12 6.5z"/>'], ['k', '<path d="M11 0.5l7.5 4.25L11 9z"/>']],
  /* red cross over an ink rule */
  mistakes: [['r', '<rect x="10.5" y="0" width="3" height="19" transform="rotate(45 12 9.5)"/><rect x="10.5" y="0" width="3" height="19" transform="rotate(-45 12 9.5)"/>'], ['k', '<rect x="2" y="19.5" width="20" height="3"/>']],
  /* microphone: red voice on an ink stand */
  speak: [['r', '<circle cx="12" cy="8.5" r="6.5"/>'], ['k', '<rect x="10.5" y="15" width="3" height="4.5"/><rect x="5" y="19.5" width="14" height="3"/>']],
  /* two languages overlap: blue and red circles, ink lens of meaning */
  interpret: [['b', '<circle cx="8.5" cy="12" r="6.5"/>'], ['r', '<circle cx="15.5" cy="12" r="6.5"/>'], ['k', '<path d="M12 6.53A6.5 6.5 0 0 1 12 17.47A6.5 6.5 0 0 1 12 6.53z"/>']],
  /* headphones: yellow arc, ink cups */
  shadow: [['y', phonesK], ['k', '<rect x="2" y="13" width="6" height="9"/><rect x="16" y="13" width="6" height="9"/>']],
  /* two speech blocks with triangular tails */
  talk: [['k', '<path d="M2 2h13v10H6.5L2 16.5z"/>'], ['b', '<path d="M9 9h13v13.5L17.5 18H9z"/>']],
  /* speaking with AI: ink speech block, red star inside */
  aitalk: [['k', '<path d="M2 2h20v15H9.5L4 22.5V17H2z"/>'], ['r', star(12, 9.5, 5.5)]],
  /* AI connection: blue star with ink plug prongs */
  ai: [['b', star(12, 9.5, 8)], ['k', '<rect x="7.5" y="17.5" width="3" height="5"/><rect x="13.5" y="17.5" width="3" height="5"/>']],
  /* the letter A as a solid triangle, blue block */
  grammar: [['k', '<path d="M1.5 22L9.5 2l8 20z"/>'], ['b', '<rect x="14" y="13" width="8" height="9"/>']],
  /* dumbbell: yellow weights on an ink bar */
  drills: [['k', '<rect x="1" y="10.5" width="22" height="3"/>'], ['y', '<rect x="4" y="5" width="4.5" height="14"/><rect x="15.5" y="5" width="4.5" height="14"/>']],
  /* pencil: yellow body, ink point, red end */
  write: [['y', '<path d="M15.2 2.6l6.2 6.2-11 11-6.2-6.2z"/>'], ['k', '<path d="M4.2 13.6l6.2 6.2L1.5 22.5z"/>'], ['r', '<path d="M17.6.2l6.2 6.2-2.4 2.4-6.2-6.2z"/>']],
  /* quotation marks: circle plus wedge */
  phrasebook: [['y', '<circle cx="7" cy="9" r="4.5"/><path d="M11.5 9c0 6-3 10-8 12l-1-2c2.5-1.3 4-3.5 4.3-6z"/>'], ['k', '<circle cx="17" cy="9" r="4.5"/><path d="M21.5 9c0 6-3 10-8 12l-1-2c2.5-1.3 4-3.5 4.3-6z"/>']],
  /* three steps, the top one blue */
  level: [['k', '<rect x="2" y="15" width="5.5" height="7"/><rect x="9.25" y="9" width="5.5" height="13"/>'], ['b', '<rect x="16.5" y="2" width="5.5" height="20"/>']],
  /* a rising wedge under a yellow sun */
  progress: [['y', '<circle cx="7" cy="7" r="4.5"/>'], ['k', '<path d="M2 22L22 6v16z"/>']],
  /* two sliders with red knobs */
  prefs: [['k', '<rect x="2" y="5.5" width="20" height="3"/><rect x="2" y="15.5" width="20" height="3"/>'], ['r', '<circle cx="15.5" cy="7" r="4"/><circle cx="8.5" cy="17" r="4"/>']],
  /* skipped for later: yellow and ink triangles run up to a bar */
  /* chunks: ready-made blocks stacked into a phrase — two ink blocks, a red one that completes the row */
  chunks: [['k', '<rect x="1" y="13" width="9" height="9"/><rect x="5.5" y="2" width="9" height="9"/>'], ['r', '<rect x="12" y="13" width="11" height="9"/>']],
  skipped: [['y', '<path d="M1.5 4l9 8-9 8z"/>'], ['k', '<path d="M10 4l9 8-9 8z"/><rect x="19" y="4" width="3.5" height="16"/>']],
  /* button glyphs: ink form with a red slash */
  'mic-off': [['m', gap], ['k', micK, 1], ['r', slash]],
  'headphones-off': [['m', gap], ['k', phonesK + '<rect x="2" y="13" width="6" height="9"/><rect x="16" y="13" width="6" height="9"/>', 1], ['r', slash]],
  menu: [['k', '<rect x="3" y="5" width="18" height="3"/><rect x="3" y="10.5" width="18" height="3"/><rect x="3" y="16" width="18" height="3"/>']],
  close: [['k', '<path d="M5.6 3.5L12 9.9l6.4-6.4 2.1 2.1-6.4 6.4 6.4 6.4-2.1 2.1-6.4-6.4-6.4 6.4-2.1-2.1 6.4-6.4-6.4-6.4z"/>']]
};
/* old names */
I.tutor = I.aitalk;
I.claude = I.ai;
T.icoNames = Object.keys(I);
T.ico = function (name, size, cls) {
  const d = I[name] || I.today, s = size || 24;
  return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true" focusable="false">' +
    d.map(p => p[0] === 'm' ? '<defs>' + p[1] + '</defs>' : '<g fill="' + C[p[0]] + '"' + (p[2] ? ' mask="url(#ttf-off-gap)"' : '') + '>' + p[1] + '</g>').join('') + '</svg>';
};
})();
