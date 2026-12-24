/* Covers, v5: every section opens as a poster: flat stripes and a circle in the primary colours, one drawn object with volume on top.
   Objects are pictures in css/art (rendered from our own 3D models, print dot added); everything that must stay live is text:
   the date on the calendar, the word of the day set in metal type, the title.
   T.cover(title, name) returns the whole header; T.menuArt(group) the small object of a menu group. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, ART = 'css/art/';
const R = 'var(--red)', B = 'var(--blue)', Y = 'var(--yellow)', K = 'var(--ink)', P = 'var(--paper)', W = 'var(--card-w)', S = 'var(--sand)';
/* the drawing board: 390 units wide, --u is one unit (css/app.css). Bands run across the whole cover, objects stand on the board at the right */
const u = n => 'calc(' + n + '*var(--u))';
const at = (x, y, w, h) => 'left:' + u(x) + ';top:' + u(y) + ';width:' + u(w) + (h ? ';height:' + u(h) : '');
/* data-f: the kind of a shape (h a stripe across, v a bar, o a circle). From section to section shapes of a kind turn into each other (js/motion.js) */
const band = (f, c, st) => '<i data-f="' + f + '" style="background:' + c + ';' + st + '"></i>';
const low = (c, b, h) => band('h', c, 'left:0;right:0;bottom:' + u(b) + ';height:' + u(h));
const bar = (c, bottom) => band('v', c, 'left:var(--m);width:22px;top:' + u(18) + ';bottom:' + u(bottom));
const disc = (x, y, d, c) => band('o', c, at(x, y, d, d) + ';border-radius:50%');
const img = (n, x, y, w, ratio, rot) => '<img class="ob" alt="" draggable="false" decoding="sync" src="' + ART + n + '.webp" style="' + at(x, y, w, w * ratio) + ';--r:' + (rot || 0) + 'deg">';
/* a scene: colours that fill the cover, then the board */
const scene = (back, board) => back + '<div class="stg">' + board + '</div>';

/* ---------- the calendar: today's date, one page a day ---------- */
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const page = d => '<b class="cd">' + d.getDate() + '</b><span class="cw">' + DAYS[d.getDay()] + '</span>';
const TEAR = 'take-the-floor.calendar';
function calendar(tear) {
  const d = new Date(), y = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1);
  return '<div class="ob cal" style="' + at(92, 0, 254, 254 * 900 / 820) + ';--r:3deg"><img alt="" draggable="false" src="' + ART + 'calendar.webp"><span class="cm">' + MONTHS[d.getMonth()] + '</span>' + page(d) +
    (tear ? '<div class="leaf" aria-hidden="true">' + page(y) + '</div>' : '') + '</div>';
}
/* yesterday's page is torn off once, on the first visit of a day (never on the very first one) */
function newDay() {
  try {
    const last = localStorage.getItem(TEAR), now = T.today();
    if (last === now) return false;
    localStorage.setItem(TEAR, now); return !!last;
  } catch (e) { return false; }
}

/* ---------- metal type: a word set letter by letter ---------- */
const TYPE = { a: [0, 118], b: [122, 129], c: [255, 116], d: [375, 129], e: [508, 118], f: [630, 85], g: [719, 129], h: [852, 124], i: [980, 62], j: [1046, 63], k: [1113, 119], l: [1236, 62], m: [1302, 173], n: [1479, 124], o: [1607, 122], p: [1733, 129], q: [1866, 129], r: [1999, 86], s: [2089, 107], t: [2200, 79], u: [2283, 121], v: [2408, 117], w: [2529, 174], x: [2707, 121], y: [2832, 128], z: [2964, 105], ' ': [3073, 66] };
const TYPE_W = 3143, TYPE_H = 320, ROW = 250, LAP = 3;
const wide = s => [...s].reduce((a, c) => a + TYPE[c][1] - LAP, LAP);
/* one or two rows, split where the longer row is shortest */
function rows(text) {
  const w = text.split(' '); let best = [text];
  for (let i = 1; i < w.length; i++) { const r = [w.slice(0, i).join(' '), w.slice(i).join(' ')]; if (Math.max(...r.map(wide)) < Math.max(...best.map(wide))) best = r; }
  return best;
}
function metal(text) {
  const rs = rows(text), full = Math.max(...rs.map(wide)), k = Math.min(322 / full, 214 / (TYPE_H + ROW * (rs.length - 1)));
  const h = (TYPE_H + ROW * (rs.length - 1)) * k, x0 = (390 - full * k) / 2, y0 = Math.max(2, (214 - h) / 2);
  return '<div class="ob type" style="' + at(x0, y0, full * k, h) + ';--r:-1.5deg">' + rs.map((r, i) => {
    let x = 0; return [...r].map(c => { const g = TYPE[c], s = '<i style="' + at(x * k, i * ROW * k, g[1] * k, TYPE_H * k) + ';background-size:' + u(TYPE_W * k) + ' ' + u(TYPE_H * k) + ';background-position:' + u(-g[0] * k) + ' 0"></i>'; x += g[1] - LAP; return s; }).join('');
  }).join('') + '</div>';
}
/* the word of the day: an entry of the topic vocabulary short enough for the type case; the article is dropped on the cover */
let pool = null;
const plain = s => s.toLowerCase().replace(/^(a|an|the|to) /, '');
T.dayWord = function () {
  if (!pool) pool = (T.vocab || []).filter(v => /^[a-z]+( [a-z]+){0,2}$/i.test(v[2]) && Math.max(...rows(plain(v[2])).map(r => r.length)) <= 10 && plain(v[2]).length >= 4);
  if (!pool.length) return { en: 'floor', ru: 'слово' };
  const n = T.todayNum(), v = pool[(n * 7919) % pool.length];
  return { en: v[2], ru: v[3], ex: v[4] };
};

/* ---------- posters ---------- */
const card = (x, r, c, inner) => '<div class="ob fc" style="' + at(x, 26, 156, 208) + ';--r:' + r + 'deg;background:' + c + '">' + (inner || '') + '</div>';
const POSTER = {
  today: tear => scene(bar(K, 0) + low(K, 40, 20) + low(R, 0, 40), disc(146, 14, 256, Y) + calendar(tear)),
  mic: () => scene(low(K, 34, 22) + bar(Y, 56), disc(130, 2, 214, P) + img('mic', 118, 2, 262, 980 / 920)),
  bricks: () => scene(band('h', P, 'left:0;right:0;bottom:0;top:' + u(92)) + bar(K, 0), disc(158, 14, 216, Y) + img('bricks', 62, 4, 316, 880 / 1020)),
  type: () => scene(band('o', B, 'left:' + u(-70) + ';top:' + u(30) + ';width:' + u(240) + ';height:' + u(240) + ';border-radius:50%') + low(K, 42, 22), metal(plain(T.dayWord().en))),
  cards: () => { const w = T.dayWord(); return scene(low(W, 0, 62) + band('v', K, 'right:0;top:0;bottom:0;width:52px'), card(206, 12, Y) + card(132, 3, B) + card(60, -7, W, '<b>' + esc(w.en) + '</b><span>' + esc(w.ru.split(/[,;(]/)[0].trim()) + '</span>')); },
  paper: () => scene(low(R, 0, 22), disc(186, 6, 250, Y) + '<div class="ob np" style="' + at(104, 26, 272) + ';--r:-8deg"><b>the daily floor</b></div>'),
  book: () => scene(low(K, 34, 22) + bar(R, 56), disc(144, 8, 220, B) + img('book', 158, 6, 208, 540 / 480, 4)),
  shelf: () => scene(low(R, 0, 22) + bar(Y, 22), disc(144, 8, 220, Y) + img('book', 158, 6, 208, 540 / 480, 4)),
  pencil: () => scene(low(K, 34, 22) + bar(R, 56), disc(138, 4, 226, P) + img('pencil', 132, 0, 244, 1)),
  steps: () => scene(low(K, 0, 22) + bar(Y, 22), disc(150, 6, 218, B) + img('steps', 148, 4, 222, 540 / 480)),
  /* settings, the key, the level test, put-off tasks: only the title on its colour, no picture */
  plain: () => ''
};
/* which poster a screen gets; the title plate colour goes with the poster */
const SCREEN = { today: 'today', grammar: 'bricks', chunks: 'bricks', drills: 'pencil', write: 'pencil', words: 'type', cards: 'type', review: 'cards', phrasebook: 'book', mistakes: 'book', texts: 'paper', refs: 'shelf', progress: 'steps', level: 'plain', skipped: 'plain', ai: 'plain', prefs: 'plain', summary: 'steps' };
const PLATE = { today: 'k', mic: 'k', bricks: 'w', type: 'r', cards: 'w', paper: 'y', book: 'k', shelf: 'y', pencil: 'w', steps: 'k', plain: 'k' };
T.posterOf = name => SCREEN[name] || 'mic';
T.cover = function (title, name, cls) {
  const p = T.posterOf(name), tear = p === 'today' && newDay();
  return '<header class="hero cover ' + (T.isTab(name) ? 'full ' : '') + (cls || '') + '" data-p="' + p + '"><div class="poster" aria-hidden="true"><i class="wash"></i><div class="deep">' + POSTER[p](tear) + '</div></div>' +
    '<h1 class="disp plate ' + PLATE[p] + '">' + title + '</h1></header>';
};
/* the page falls, then leaves the document */
document.addEventListener('animationend', e => { if (e.target.classList && e.target.classList.contains('leaf')) e.target.remove(); });
/* the objects of the other posters are read while the first screen rests: they are there from the first frame of a transition */
let warm = null;
T.warmArt = () => { warm = warm || ['mic', 'bricks', 'type', 'paper', 'book', 'pencil', 'steps', 'mic-small', 'news', 'calendar'].map(n => { const i = new Image(); i.src = ART + n + '.webp'; if (i.decode) i.decode().catch(() => { /* offline for the first time */ }); return i; }); };
/* a tap on the poster nudges the object; plain transitions, so a second tap turns back from wherever it is */
document.addEventListener('click', e => { const c = e.target.closest && e.target.closest('.poster'); if (c) c.dataset.k = c.dataset.k === '1' ? '0' : '1'; });

/* ---------- menu ---------- */
const GROUP = { speak: ['mic-small', 384, 480], practice: ['pencil', 500, 500], vocab: ['book', 480, 540], read: ['news', 480, 540], you: ['steps', 480, 540] };
T.menuArt = g => GROUP[g] ? '<img class="mart" alt="" draggable="false" decoding="async" width="' + GROUP[g][1] + '" height="' + GROUP[g][2] + '" src="' + ART + GROUP[g][0] + '.webp">' : '';

/* ---------- bottom bar: small solids; the open section is in colour, the rest are grey ---------- */
let id = 0;
const SOLID = { r: ['#E0503F', '#C8352A', '#8E2119'], b: ['#3F73CC', '#1E4FA3', '#123571'], y: ['#F8CC59', '#E9B32A', '#B07F10'], k: ['#4A4642', '#1D1B19', '#000'], w: ['#FFFDF6', '#F3EAD6', '#B9AC90'], g: ['#A79F91', '#7D766A', '#4F4A41'] };
function solid(d, c, attr) {
  const g = 'sol' + id++, C = SOLID[c];
  return '<linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop stop-color="' + C[0] + '"/><stop offset="1" stop-color="' + C[1] + '"/></linearGradient><g ' + (attr || '') + '>' +
    [4, 3, 2, 1].map(z => '<path d="' + d + '" transform="translate(0 ' + z + ')" fill="' + C[2] + '"/>').join('') + '<path d="' + d + '" fill="url(#' + g + ')"/><path d="' + d + '" fill="none" stroke="#fff" stroke-opacity="' + (c === 'w' ? .9 : .32) + '" stroke-width=".9" transform="translate(0 .5)" style="clip-path:inset(0 0 55% 0)"/></g>';
}
const box = (x, y, w, h, r) => 'M' + (x + r) + ' ' + y + 'h' + (w - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v' + (h - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1-' + r + ' ' + r + 'h-' + (w - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1-' + r + '-' + r + 'v-' + (h - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + '-' + r + 'z';
const TAB = {
  today: o => solid('M12 31a16 16 0 0 1 32 0z', o ? 'r' : 'g') + solid(box(5, 33, 46, 7, 2.5), 'k'),
  /* a microphone: the head, the arch that holds it, the foot */
  speaking: o => solid('M12 22h5.5v2a10.5 10.5 0 0 0 21 0v-2H44v2a16 16 0 0 1-13 15.7V42h7v5H18v-5h7v-2.3A16 16 0 0 1 12 24z', 'k') + solid(box(20.5, 4, 15, 27, 7.5), o ? 'r' : 'g'),
  grammar: o => solid('M28 11c-11 0-17 7-17 16s6 16 17 16h15V11h-9v3c-2-2-4-3-6-3zM27.5 20c4 0 6.5 3 6.5 7s-2.5 7-6.5 7-6.5-3-6.5-7 2.5-7 6.5-7z', o ? 'b' : 'g', 'fill-rule="evenodd"'),
  words: o => solid(box(9, 12, 11, 31, 2), o ? 'y' : 'g') + solid(box(22, 7, 11, 36, 2), o ? 'r' : 'k') + solid(box(34, 14, 10, 30, 2), o ? 'b' : 'g', 'transform="rotate(-13 40 40)"'),
  texts: o => solid(box(8, 9, 40, 33, 3), 'w') + '<path d="M13 15h30" stroke="#1D1B19" stroke-width="4"/><rect x="13" y="22" width="13" height="14" fill="' + (o ? '#C8352A' : '#8F887B') + '"/><path d="M30 24h13M30 29.5h13M30 35h13" stroke="#1D1B19" stroke-width="2"/>'
};
/* both states are drawn once and cross-fade */
T.tabIcon = n => '<span class="ti" aria-hidden="true">' + [0, 1].map(o => '<svg class="' + (o ? 'on' : 'off') + '" viewBox="0 0 56 56" focusable="false">' + TAB[n](o) + '</svg>').join('') + '</span>';
})();
