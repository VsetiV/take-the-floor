/* Small glyphs for buttons, in the current text colour. Covers, menu objects and the bottom bar are in js/covers.js.
   T.ico(name, size, cls) returns inline SVG. */
(function () {
'use strict';
const T = window.TTF, R = 'var(--red)', B = 'var(--blue)', Y = 'var(--yellow)', K = 'var(--ink)', P = 'var(--paper)';
const I = {
  'menu': '<rect x="14" y="28" width="92" height="12" fill="currentColor"/><rect x="14" y="54" width="92" height="12" fill="currentColor"/><rect x="14" y="80" width="92" height="12" fill="currentColor"/>',
  'close': '<path d="M26 18l34 34 34-34 8 8-34 34 34 34-8 8-34-34-34 34-8-8 34-34-34-34z" fill="currentColor"/>',
  'mic-off': '<rect x="42" y="12" width="36" height="56" rx="18" fill="currentColor"/><path d="M28 54a32 32 0 0 0 64 0" fill="none" stroke="currentColor" stroke-width="9"/><rect x="55" y="86" width="10" height="22" fill="currentColor"/><path d="M14 22l8-8 84 84-8 8z" fill="' + R + '"/>',
  'headphones-off': '<path d="M14 76V62a46 46 0 0 1 92 0v14h-14V62a32 32 0 0 0-64 0v14z" fill="currentColor"/><rect x="10" y="70" width="28" height="40" fill="currentColor"/><rect x="82" y="70" width="28" height="40" fill="currentColor"/><path d="M14 22l8-8 84 84-8 8z" fill="' + R + '"/>'
};
T.icoNames = Object.keys(I);
T.ico = (name, size, cls) => '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 120 120" width="' + (size || 24) + '" height="' + (size || 24) + '" aria-hidden="true" focusable="false">' + (I[name] || '') + '</svg>';
})();
