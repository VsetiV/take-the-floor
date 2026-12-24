/* The daily session. «start» on Today runs the plan step by step (a step bar on every screen),
   and the session ends with the numbers of the day, what went wrong and where to go next.
   State: T.S.session = {date, keys: [step titles], i, h: the screen of the step}, on this device only, one a day.
   Gap rules (notes/research/methods-v4.md, section A): at most three tips, the strongest first. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;

const S = T.session = {};
S.cur = () => { const s = T.S.session; if (!s || s.date !== T.today() || !Array.isArray(s.keys)) return null; return { i: s.i, n: s.keys.length, keys: s.keys, date: s.date }; };
const items = () => (T.agenda ? T.agenda() : []);
/* the quick session (home, «quick · 10 min»): cards that are due, then one minute of speaking */
const QUICK = { t: 'quick speaking', min: 2, get ok() { return (T.day().c.speak || 0) > 0; }, go: () => T.start('speak', { uni: 'day' }) };
const item = key => key === QUICK.t ? QUICK : items().find(x => x.t === (key === 'fluency 4/3/2' ? 'fast speaking' : key));
function open(i, how) {
  const s = T.S.session; s.i = i; T.save();
  const it = item(s.keys[i]);
  S.base = { i, ok: !!(it && it.ok), dirty: false };
  if (it) { T.along(how || 'push'); it.go(); } else { if (i + 1 < s.keys.length) open(i + 1); else S.end(); }
}
S.start = function (opts) {
  S.armed = true;
  if (opts && opts.quick) {
    const rv = items().find(x => x.t === 'review'), keys = (rv && !rv.ok ? ['review'] : []).concat(T.blocked && T.blocked('speak') ? [] : [QUICK.t]);
    if (!keys.length) return T.toast('No speaking today: quiet mode is on.');
    T.S.session = { date: T.today(), keys, i: 0, quick: true };
    return open(0);
  }
  const cur = S.cur(); if (cur) return open(cur.i);
  const list = items(); if (!list.length) return;
  const first = Math.max(0, list.findIndex(x => !x.ok));
  T.S.session = { date: T.today(), keys: list.map(x => x.t), i: first };
  open(first);
};
/* the step is done: the bottom bar gives its place to one key that leads to the next step */
let timer = 0, cont = null;
const soon = () => { clearTimeout(timer); timer = setTimeout(check, 120); };
/* the next step that is not done yet */
const ahead = c => { let i = c.i + 1; while (i < c.n && (item(c.keys[i]) || { ok: true }).ok) i++; return i; };
function hideCont() { if (!cont) return; T.motion.hide(cont, 90); cont = null; T.state('hascont', false); }
function check() {
  const cur = S.cur(), s = T.S.session, b = S.base;
  if (!cur || seg() !== s.h || !document.body.classList.contains('insess')) return hideCont();
  if (cont || !b || b.i !== cur.i) return;
  const it = item(cur.keys[cur.i]); if (!it || !it.ok || (b.ok && !b.dirty)) return;
  const el = cont = document.createElement('div'), next = cur.keys[ahead(cur)]; el.className = 'contbar';
  el.innerHTML = '<button type="button" class="btn">' + (next ? 'Continue: ' + esc(T.label(next)) : 'Finish') + '</button>';
  el.firstChild.addEventListener('click', () => S.next());
  document.body.append(el); T.motion.show(el, 90); T.state('hascont', true);
}
/* everything that is done passes through these two */
const log = T.log, touch = T.touch;
T.log = function () { if (S.base) S.base.dirty = true; return log.apply(this, arguments); };
T.touch = function () { const r = touch.apply(this, arguments); if (S.base) soon(); return r; };
S.next = function () { const cur = S.cur(); if (!cur) return; const i = ahead(cur); S.armed = true; if (i < cur.n) open(i); else S.end(); };
S.end = function () {
  const s = T.S.session; T.S.session = null;
  T.S.lastSession = s ? { date: s.date, keys: s.keys, quick: s.quick } : null; T.save();
  S.base = null; S.fresh = true; T.along('fade'); T.go('summary');
};

/* the bar shows only on the screen of the current step; on other screens a slim «back to plan» link stands in */
const seg = () => ((location.hash || '').replace(/^#/, '').split(/[^a-z0-9-]/)[0]) || 'today';
S.armed = false;
function reopen(i) { S.armed = true; open(i, 'pop'); }
S.skip = function () {
  const cur = S.cur(); if (!cur) return;
  const from = cur.i; if (ahead(cur) >= cur.n) return S.end();
  S.next();
  T.toast('Step skipped', { label: 'Undo', fn: () => { const c = S.cur(); if (c) reopen(from); } });
};
S.confirmEnd = function () {
  T.modal('<h2 class="disp">End the session?</h2><p class="muted">Your progress today stays saved.</p><div class="row end"><button type="button" class="btn ghost" data-close>Keep going</button><button type="button" class="btn" data-ok>End session</button></div>',
    (box, close) => box.querySelector('[data-ok]').addEventListener('click', () => { close(); S.end(); }));
};
T.afterRender = function (name) {
  const main = $('#main'), old = main.previousElementSibling; if (old && old.classList.contains('stepbar')) old.remove();
  hideCont(); T.state('insess', false);
  const cur = S.cur(); if (!cur || name === 'summary') return;
  const s = T.S.session;
  if (S.armed || !s.h) { s.h = seg(); S.armed = false; T.save(); }
  const bar = document.createElement('div'); bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Session');
  if (seg() === s.h) {
    T.state('insess', true); soon(); if (!S.base) S.base = { i: cur.i, ok: false }; /* the app was opened again in the middle of a step */
    /* the bar already says what this is */
    const k = $('h1.kicker', main); if (k && k.textContent.toLowerCase() === cur.keys[cur.i]) k.classList.add('sr');
    bar.className = 'stepbar';
    bar.innerHTML = '<span class="sb-n tnum">' + (cur.i + 1) + '/' + cur.n + '</span><span class="sb-t">' + esc(T.label(cur.keys[cur.i])) + '</span>' +
      '<button type="button" class="lnk" data-next>' + (ahead(cur) < cur.n ? 'Skip step' : 'Summary') + '</button><button type="button" class="tbbtn sb-x" data-end aria-label="End session" title="End session">' + T.icon.close + '</button>';
  } else if (name !== 'today') {
    bar.className = 'stepbar slim';
    bar.innerHTML = '<button type="button" class="lnk" data-back>← Back to plan</button>';
  } else return;
  main.parentNode.insertBefore(bar, main);
  bar.addEventListener('click', e => {
    if (e.target.closest('[data-next]')) S.skip();
    else if (e.target.closest('[data-end]')) S.confirmEnd();
    else if (e.target.closest('[data-back]')) reopen(cur.i);
  });
};

/* ---------- gaps ---------- */
const GRAM_FOR = T.GRAM_FOR;
const TYPE_RU = { articles: 'артикли', tenses: 'времена', prepositions: 'предлоги', 'word order': 'порядок слов', vocabulary: 'выбор слов', collocation: 'сочетания слов', agreement: 'согласование', conditionals: 'условные предложения', passive: 'пассив', modals: 'модальные глаголы', 'reported speech': 'косвенная речь', 'relative clauses': 'придаточные', questions: 'вопросы', countability: 'исчисляемость', 'gerund/infinitive': 'герундий и инфинитив', linking: 'связки', comparison: 'сравнения', style: 'стиль', other: 'другое' };
const topicFor = type => { const ids = GRAM_FOR[type] || []; return (T.grammar || []).find(g => ids.indexOf(g.id) >= 0); };
const median = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };

S.gaps = function () {
  const day = T.day(), c = day.c || {}, since = new Date(); since.setHours(0, 0, 0, 0); const t0 = since.getTime();
  const tips = [];
  /* grammar: drills and topics finished today below 70 %, or one error type 3+ times today */
  (day.res || []).filter(r => r.n >= 5 && r.pct < 70).sort((a, b) => a.pct - b.pct).slice(0, 1).forEach(r => tips.push({ w: 100 - r.pct, what: r.title, why: r.pct + '% right', go: () => T.start(r.kind === 'drills' ? 'drills' : 'grammar', r.kind === 'drills' ? { set: r.id } : { topic: r.id }) }));
  /* mistakes from speaking, writing and translation (drills are covered by their own result above); only known error types */
  const mis = Object.values(T.S.cards).filter(x => x.deck === 'mistake' && x.data && x.data.last >= t0 && x.data.src !== 'drills' && TYPE_RU[x.data.type]), by = {};
  mis.forEach(x => { const k = x.data.type; by[k] = (by[k] || 0) + (x.data.dd === T.today() ? x.data.dn || 1 : 1); });
  Object.keys(by).sort((a, b) => by[b] - by[a]).filter(k => by[k] >= 3 && k !== 'other' && k !== 'style').slice(0, 1).forEach(k => {
    const tp = topicFor(k);
    tips.push({ w: 40 + by[k] * 5, what: tp ? tp.title : 'Mistakes', why: T.cap1(k) + ': ' + T.count(by[k], 'mistake') + ' today', go: () => tp ? T.start('grammar', { topic: tp.id }) : T.go('mistakes') });
  });
  /* speech: tempo below 80 % of your usual, or many pauses */
  const sp = T.attemptsList('speak').filter(a => a.wpm && a.wpm < 260), today = sp.filter(a => a.created >= t0), before = sp.filter(a => a.created < t0).slice(-20);
  if (today.length && before.length >= 3) {
    const usual = median(before.map(a => a.wpm)), now = median(today.map(a => a.wpm));
    if (now < usual * 0.8) tips.push({ w: Math.round((1 - now / usual) * 100) + 20, what: 'Fast speaking', why: Math.round(now) + ' words a minute, usually ' + Math.round(usual), go: () => T.go('speak') });
  }
  const pz = today.filter(a => a.pz != null && a.sec > 20).map(a => a.pz / (a.sec / 60));
  if (pz.length && median(pz) > 8) tips.push({ w: 30, what: 'Chunks', why: 'Many long pauses in speaking', go: () => T.go('chunks') });
  /* words: «не помню» on more than a quarter of the cards */
  if ((c.gn || 0) >= 8 && (c.g1 || 0) / c.gn > 0.25) tips.push({ w: Math.round(c.g1 / c.gn * 100), what: 'Review', why: 'Forgot ' + c.g1 + ' of ' + T.count(c.gn, 'card'), go: () => T.go('review') });
  return tips.sort((a, b) => b.w - a.w).slice(0, 3);
};

/* percent of right answers today: word cards (not «не помню»), finished drills and grammar topics (their share of n answers).
   Speaking, writing and interpreting have no right/wrong, so they are left out. null when nothing can be counted. */
S.accuracy = function () {
  const day = T.day(), c = day.c || {}; let n = c.gn || 0, right = n - (c.g1 || 0);
  (day.res || []).forEach(r => { if (r.n > 0 && r.pct != null) { n += r.n; right += r.n * r.pct / 100; } });
  return n >= 1 ? { pct: Math.max(0, Math.min(100, Math.round(right / n * 100))), n } : null;
};
/* the last screen of the day: how much was done, what to take up tomorrow. Right after the session its number rolls to its place */
function summary(main) {
  /* the steps of this session, or the whole plan when it was opened from elsewhere */
  const ls = T.S.lastSession, own = ls && ls.date === T.today() ? ls.keys.map(item).filter(Boolean) : [], steps = own.length ? own : items();
  const left = steps.filter(x => !x.ok), n = steps.length - left.length, d = T.day(), acc = S.accuracy(), st = T.streak(), tips = S.gaps(), fresh = S.fresh; S.fresh = false;
  const nums = [[acc && acc.pct + '%', 'right answers'], [d.c.words, 'words said'], [Math.round((d.sec || 0) / 60), 'minutes'], [st, st === 1 ? 'day' : 'days in a row']].filter(x => x[0]), lead = nums.shift();
  main.innerHTML = '<section class="fin">' + T.cover(!left.length ? 'done' : n ? n + ' of ' + steps.length + ' done' : 'not started', 'summary') + '<div class="stage last">' +
    (lead ? '<p class="kicker">Today</p><p class="disp lead" id="lead">' + lead[0] + '</p><p class="muted">' + T.cap1(lead[1]) + '</p>' : '') +
    (nums.length ? '<div class="stats line">' + nums.map(x => '<div class="stat"><div class="num">' + x[0] + '</div><p>' + T.cap1(x[1]) + '</p></div>').join('') + '</div>' : '') +
    (left.length ? '<p class="left"><span class="muted">Left:</span> ' + esc(left.map(x => T.label(x.t)).join(', ')) + '</p>' : '') +
    '<div class="row" id="acts">' + (left.length ? '<button type="button" class="btn" id="on">' + (n ? 'Go on' : 'Start') + '</button>' : '<a class="btn" href="#today">Home</a>') + '</div>' +
    '<div class="row links">' + (left.length ? '<a class="lnk" href="#today">Home</a>' : '') + '<a class="lnk" href="#progress">Progress</a></div></div>' +
    (tips.length ? '<section class="missed"><h2 class="disp">For tomorrow</h2><div class="list">' + tips.map((g, i) => '<button type="button" class="li tile" data-g="' + i + '"><span class="tx"><b>' + esc(g.what) + '</b><br><span class="small muted">' + esc(g.why) + '</span></span></button>').join('') + '</div></section>'
      : !left.length ? '<p class="good">No gaps today. Keep it up.</p>' : '') + '</section>';
  main.firstChild.addEventListener('click', e => {
    const b = e.target.closest('[data-g],#on'); if (!b) return;
    if (b.id === 'on') S.start({ quick: own.length && ls.quick }); else tips[+b.dataset.g].go();
  });
  if (fresh && lead) T.motion.roll($('#lead', main), { delay: 260, done: () => T.haptic('ok') });
}
T.views.summary = { render: summary };
})();
