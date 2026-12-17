/* Section icons, v4.1: one Bauhaus set on a 120px grid.
   Flat circles, squares, triangles and bars in red, blue, yellow and ink, each tied to its section:
   today = sunrise, grammar = a letter, words = books, cards = cards, texts = a newspaper, speak = a microphone…
   The same drawing is used big on the five main screens, small in the bottom bar and in the menu.
   T.ico(name, size, cls) returns inline SVG. */
(function () {
'use strict';
const T = window.TTF;
const R = 'var(--red)', B = 'var(--blue)', Y = 'var(--yellow)', K = 'var(--ink)', P = 'var(--paper)';
const teeth = [0, 45, 90, 135, 180, 225, 270, 315].map(a => '<rect x="52" y="2" width="16" height="24" fill="' + K + '" transform="rotate(' + a + ' 60 60)"/>').join('');
const I = {
  /* sunrise over the horizon */
  today: '<path d="M14 76a46 46 0 0 1 92 0z" fill="' + R + '"/><rect x="0" y="76" width="120" height="10" fill="' + K + '"/><path d="M60 86h46a46 46 0 0 1-46 30z" fill="' + B + '"/><rect x="8" y="96" width="22" height="22" fill="' + Y + '"/>',
  /* the letter a: blue bowl, ink stem */
  grammar: '<circle cx="48" cy="72" r="34" fill="none" stroke="' + B + '" stroke-width="16"/><rect x="82" y="30" width="16" height="76" fill="' + K + '"/><path d="M8 8h40L8 48z" fill="' + Y + '"/><circle cx="104" cy="14" r="8" fill="' + R + '"/>',
  /* books on a shelf */
  words: '<rect x="10" y="20" width="26" height="92" fill="' + Y + '"/><rect x="40" y="36" width="16" height="76" fill="' + K + '"/><rect x="66" y="30" width="24" height="84" fill="' + B + '" transform="rotate(14 78 112)"/><rect x="0" y="112" width="120" height="8" fill="' + K + '"/><circle cx="23" cy="44" r="6" fill="' + K + '"/>',
  /* a card over a card */
  cards: '<rect x="30" y="10" width="62" height="86" fill="none" stroke="' + K + '" stroke-width="8" transform="rotate(10 61 53)"/><rect x="16" y="26" width="62" height="86" fill="' + R + '"/><circle cx="47" cy="62" r="13" fill="' + P + '"/><rect x="28" y="92" width="38" height="8" fill="' + Y + '"/>',
  /* a newspaper */
  texts: '<rect x="8" y="10" width="104" height="100" fill="' + K + '"/><rect x="18" y="20" width="84" height="14" fill="' + P + '"/><circle cx="38" cy="64" r="16" fill="' + R + '"/><rect x="62" y="48" width="40" height="6" fill="' + P + '"/><rect x="62" y="60" width="40" height="6" fill="' + P + '"/><rect x="62" y="72" width="28" height="6" fill="' + P + '"/><rect x="18" y="88" width="84" height="6" fill="' + Y + '"/>',
  /* around again: a card with a ring */
  review: '<rect x="10" y="22" width="62" height="86" fill="' + B + '"/><path d="M84 30a30 30 0 1 1-22 52" fill="none" stroke="' + K + '" stroke-width="12"/><path d="M98 14v32H66z" fill="' + K + '"/>',
  /* a microphone */
  speak: '<rect x="38" y="8" width="44" height="64" rx="22" fill="' + R + '"/><path d="M22 56a38 38 0 0 0 76 0" fill="none" stroke="' + K + '" stroke-width="10"/><rect x="55" y="92" width="10" height="20" fill="' + K + '"/><rect x="30" y="110" width="60" height="10" fill="' + B + '"/>',
  /* two voices */
  aitalk: '<circle cx="42" cy="50" r="34" fill="' + R + '"/><circle cx="82" cy="72" r="30" fill="' + B + '"/><path d="M14 104l18-26 14 14z" fill="' + K + '"/>',
  /* a conversation: two blocks with tails */
  talk: '<path d="M6 8h70v50H34L14 78V58H6z" fill="' + K + '"/><path d="M44 52h70v50h-8v18L86 102H44z" fill="' + B + '"/>',
  /* a voice and its shadow */
  shadow: '<circle cx="72" cy="66" r="40" fill="' + K + '"/><circle cx="48" cy="54" r="40" fill="' + R + '"/>',
  /* from one language to another */
  interpret: '<rect x="6" y="20" width="50" height="50" fill="' + R + '"/><rect x="64" y="50" width="50" height="50" fill="' + B + '"/><path d="M40 98h40l-14-14" fill="none" stroke="' + K + '" stroke-width="10"/>',
  /* ready-made blocks */
  chunks: '<rect x="4" y="44" width="34" height="34" fill="' + Y + '"/><rect x="43" y="44" width="34" height="34" fill="' + R + '"/><rect x="82" y="44" width="34" height="34" fill="' + B + '"/>',
  /* a target */
  drills: '<circle cx="60" cy="60" r="50" fill="none" stroke="' + B + '" stroke-width="14"/><circle cx="60" cy="60" r="18" fill="' + R + '"/>',
  /* a pencil */
  write: '<path d="M20 100l10-34 60-60 24 24-60 60z" fill="' + B + '"/><path d="M20 100l10-34 24 24z" fill="' + Y + '"/><rect x="10" y="108" width="100" height="8" fill="' + K + '"/>',
  /* an open book */
  phrasebook: '<path d="M6 24q27-10 54 4v86q-27-14-54-4z" fill="' + Y + '"/><path d="M114 24q-27-10-54 4v86q27-14 54-4z" fill="' + K + '"/>',
  /* a cross */
  mistakes: '<path d="M18 30l12-12 72 72-12 12z" fill="' + R + '"/><path d="M90 18l12 12-72 72-12-12z" fill="' + K + '"/>',
  /* a scale of levels with a pointer */
  level: '<rect x="8" y="84" width="104" height="24" fill="' + K + '"/><rect x="8" y="50" width="72" height="24" fill="' + R + '"/><rect x="11" y="19" width="40" height="18" fill="none" stroke="' + K + '" stroke-width="6"/><path d="M118 50v24l-24-12z" fill="' + K + '"/>',
  /* steps up */
  progress: '<rect x="6" y="78" width="34" height="34" fill="' + Y + '"/><rect x="43" y="44" width="34" height="68" fill="' + R + '"/><rect x="80" y="10" width="34" height="102" fill="' + B + '"/>',
  /* pause: for later */
  skipped: '<rect x="18" y="16" width="28" height="88" fill="' + K + '"/><rect x="74" y="16" width="28" height="88" fill="' + Y + '"/>',
  /* references: two quotation marks over a rule */
  refs: '<circle cx="34" cy="40" r="24" fill="' + R + '"/><path d="M10 44h24L18 92z" fill="' + R + '"/><circle cx="86" cy="40" r="24" fill="' + B + '"/><path d="M62 44h24L70 92z" fill="' + B + '"/><rect x="0" y="104" width="120" height="12" fill="' + K + '"/><rect x="96" y="84" width="20" height="20" fill="' + Y + '"/>',
  /* a key */
  ai: '<circle cx="38" cy="60" r="26" fill="none" stroke="' + K + '" stroke-width="14"/><rect x="60" y="53" width="56" height="14" fill="' + K + '"/><rect x="92" y="67" width="12" height="20" fill="' + K + '"/><circle cx="38" cy="60" r="8" fill="' + R + '"/>',
  /* a gear */
  prefs: teeth + '<circle cx="60" cy="60" r="38" fill="' + K + '"/><circle cx="60" cy="60" r="16" fill="' + P + '"/>',
  /* the logo: a speech bubble standing on the floor */
  logo: '<circle cx="66" cy="50" r="42" fill="' + R + '"/><path d="M24 62l-14 36 40-20z" fill="' + R + '"/><rect x="0" y="104" width="120" height="14" fill="' + K + '"/><rect x="54" y="38" width="24" height="24" fill="' + Y + '"/>',
  /* glyphs for buttons, in the current text colour */
  menu: '<rect x="14" y="28" width="92" height="12" fill="currentColor"/><rect x="14" y="54" width="92" height="12" fill="currentColor"/><rect x="14" y="80" width="92" height="12" fill="currentColor"/>',
  close: '<path d="M26 18l34 34 34-34 8 8-34 34 34 34-8 8-34-34-34 34-8-8 34-34-34-34z" fill="currentColor"/>',
  'mic-off': '<rect x="42" y="12" width="36" height="56" rx="18" fill="currentColor"/><path d="M28 54a32 32 0 0 0 64 0" fill="none" stroke="currentColor" stroke-width="9"/><rect x="55" y="86" width="10" height="22" fill="currentColor"/><path d="M14 22l8-8 84 84-8 8z" fill="' + R + '"/>',
  'headphones-off': '<path d="M14 76V62a46 46 0 0 1 92 0v14h-14V62a32 32 0 0 0-64 0v14z" fill="currentColor"/><rect x="10" y="70" width="28" height="40" fill="currentColor"/><rect x="82" y="70" width="28" height="40" fill="currentColor"/><path d="M14 22l8-8 84 84-8 8z" fill="' + R + '"/>'
};
/* v4.2 motion: the five big hero icons, same drawing split into parts. Outer .hp = the pose toggled by a tap (data-k 0/1), inner e-* = the one-shot entrance,
   so a tap during the entrance never fights it. Poses: today = the sun rises, grammar = the letter snaps neat, words = the books stand on a shelf,
   cards = the front card slides over the back one, texts = the newspaper folds in half. Plain CSS transitions, so a second tap turns back from wherever it is. */
const H = {
  today: '<svg x="0" y="0" width="120" height="76" viewBox="0 0 120 76" overflow="hidden"><g class="hp hp-sun"><path class="e-sun" d="M14 76a46 46 0 0 1 92 0z" fill="' + R + '"/></g></svg><rect x="0" y="76" width="120" height="10" fill="' + K + '"/><path d="M60 86h46a46 46 0 0 1-46 30z" fill="' + B + '"/><rect class="e-pop d2" x="8" y="96" width="22" height="22" fill="' + Y + '"/>',
  grammar: '<g class="hp g-bowl"><circle class="e-pop" cx="48" cy="72" r="34" fill="none" stroke="' + B + '" stroke-width="16"/></g><g class="hp g-stem"><rect class="e-drop" x="82" y="30" width="16" height="76" fill="' + K + '"/></g><g class="hp g-tri"><path class="e-pop d2" d="M8 8h40L8 48z" fill="' + Y + '"/></g><g class="hp g-dot"><circle class="e-pop d3" cx="104" cy="14" r="8" fill="' + R + '"/></g>',
  words: '<g class="hp w-y"><g class="e-rise"><rect x="10" y="20" width="26" height="92" fill="' + Y + '"/><circle cx="23" cy="44" r="6" fill="' + K + '"/></g></g><g class="hp w-k"><rect class="e-rise d2" x="40" y="36" width="16" height="76" fill="' + K + '"/></g><g class="hp w-b"><rect class="e-rise d3" x="66" y="30" width="24" height="84" fill="' + B + '"/></g><rect x="0" y="112" width="120" height="8" fill="' + K + '"/>',
  cards: '<g class="hp c-o"><g class="e-fan"><rect x="30" y="10" width="62" height="86" fill="none" stroke="' + K + '" stroke-width="8"/></g></g><g class="hp c-r"><g class="e-rise"><rect x="16" y="26" width="62" height="86" fill="' + R + '"/><circle cx="47" cy="62" r="13" fill="' + P + '"/><rect x="28" y="92" width="38" height="8" fill="' + Y + '"/></g></g>',
  texts: '<g class="hp t-b"><rect x="8" y="60" width="104" height="50" fill="' + K + '"/><rect x="18" y="68" width="84" height="6" fill="' + P + '"/><rect x="18" y="80" width="56" height="6" fill="' + P + '"/><rect x="18" y="92" width="84" height="6" fill="' + Y + '"/></g><g class="e-pop"><rect x="8" y="10" width="104" height="50" fill="' + K + '"/><rect class="e-draw" x="18" y="18" width="84" height="10" fill="' + P + '"/><circle class="e-pop d2" cx="34" cy="45" r="11" fill="' + R + '"/><rect class="e-draw d3" x="54" y="36" width="48" height="6" fill="' + P + '"/><rect class="e-draw d4" x="54" y="48" width="36" height="6" fill="' + P + '"/></g>'
};
/* old names */
I.tutor = I.aitalk; I.claude = I.ai; I.settings = I.prefs; I.read = I.texts;
T.icoNames = Object.keys(I);
T.ico = function (name, size, cls) {
  const s = size || 24;
  return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true" focusable="false">' + ((cls && cls.indexOf('ha') > -1 && H[name]) || I[name] || I.today) + '</svg>';
};
/* T.setSun is kept only so old callers do not break: the sun no longer shows plan progress (it rises and sets on a tap). */
T.setSun = function () {};
/* a tap on a big icon flips its pose; CSS transitions retarget, so rapid taps never jump */
document.addEventListener('click', function (e) {
  const el = e.target.closest && e.target.closest('.hico');
  if (el) el.dataset.k = el.dataset.k === '1' ? '0' : '1';
});
})();
