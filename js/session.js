/* v4: the daily session. «Начать» on Today runs the plan step by step (a step bar on every screen),
   and the session ends with «Где пробелы»: what went wrong today and where to go next.
   State: T.S.session = {date, keys:[step titles], i, t0, sec0} — local only, one per day.
   Gap rules (notes/research/methods-v4.md, section A): at most three tips, the strongest first. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;

const S = T.session = {};
S.cur = () => { const s = T.S.session; if (!s || s.date !== T.today() || !Array.isArray(s.keys)) return null; return { i: s.i, n: s.keys.length, keys: s.keys, date: s.date }; };
const items = () => (T.agenda ? T.agenda() : []);
/* the quick session (home, «quick · 10 min»): cards that are due, then one minute of speaking */
const QUICK = { t: 'quick speaking', min: 2, go: () => T.start('speak', { uni: 'day' }) };
const item = key => key === QUICK.t ? QUICK : items().find(x => x.t === (key === 'fluency 4/3/2' ? 'fast speaking' : key));
function open(i) {
  const s = T.S.session; s.i = i; T.save();
  const it = item(s.keys[i]);
  S.base = { i, ok: !!(it && it.ok), dirty: false }; hideCont();
  if (it) it.go(); else { if (i + 1 < s.keys.length) open(i + 1); else S.end(); }
}
S.start = function (opts) {
  S.armed = true;
  if (opts && opts.quick) {
    const rv = items().find(x => x.t === 'review'), keys = (rv && !rv.ok ? ['review'] : []).concat(T.blocked && T.blocked('speak') ? [] : [QUICK.t]);
    if (!keys.length) return T.toast('quiet mode is on');
    T.S.session = { date: T.today(), keys, i: 0, t0: Date.now(), sec0: T.day().sec || 0, quick: true };
    return open(0);
  }
  const cur = S.cur(); if (cur) return open(cur.i);
  const list = items(); if (!list.length) return;
  const first = Math.max(0, list.findIndex(x => !x.ok));
  T.S.session = { date: T.today(), keys: list.map(x => x.t), i: first, t0: Date.now(), sec0: T.day().sec || 0 };
  open(first);
};
/* v4.2: a full-width «continue» appears when the block is done (its plan item turns ok) and goes straight to the next block */
let contTimer = 0;
function hideCont() { const c = $('.contbar'); if (c) c.remove(); document.body.classList.remove('hascont'); }
function checkCont() {
  const cur = S.cur(), s = T.S.session;
  if (!cur || !s || seg() !== s.h || !document.body.classList.contains('insess')) return hideCont();
  if ($('.contbar')) return;
  const b = S.base; if (!b || b.i !== cur.i) return;
  const it = item(cur.keys[cur.i]); if (!it || !it.ok || (b.ok && !b.dirty)) return;
  const last = cur.i + 1 >= cur.n, nx = last ? '' : cur.keys[cur.i + 1];
  const el = document.createElement('div'); el.className = 'contbar';
  el.innerHTML = '<button type="button" class="btn red" data-cont>' + (last ? 'finish · summary' : 'continue · ' + esc(nx)) + '</button>';
  el.querySelector('button').addEventListener('click', () => { hideCont(); S.next(); });
  document.body.appendChild(el); document.body.classList.add('hascont');
}
S.checkCont = checkCont;
const log0 = T.log;
T.log = function () { const r = log0.apply(this, arguments); if (S.base) S.base.dirty = true; clearTimeout(contTimer); contTimer = setTimeout(checkCont, 120); return r; };
setInterval(() => { if (T.S.session) checkCont(); }, 900);
S.next = function () { const cur = S.cur(); if (!cur) return; S.armed = true; if (cur.i + 1 < cur.n) open(cur.i + 1); else S.end(); };
S.end = function () {
  const s = T.S.session; T.S.session = null;
  T.S.lastSession = s ? { date: s.date, t0: s.t0, sec0: s.sec0, keys: s.keys, upto: s.i } : null; T.save();
  T.go('summary');
};

/* the bar shows only on the screen of the current step; on other screens a slim «back to plan» link stands in */
const seg = () => ((location.hash || '').replace(/^#/, '').split(/[^a-z0-9-]/)[0]) || 'today';
S.armed = false;
function reopen(i) { S.armed = true; open(i); }
S.skip = function () {
  const cur = S.cur(); if (!cur) return;
  if (cur.i + 1 >= cur.n) return S.end();
  const from = cur.i; S.next();
  T.toast('step skipped', 3000, { label: 'undo', fn: () => { const c = S.cur(); if (c) reopen(from); } });
};
S.confirmEnd = function () {
  T.modal('<h2 class="disp">end session?</h2><p class="muted" style="margin:12px 0 18px">Your progress today stays saved.</p><div class="row"><button type="button" class="btn" data-ok>end session</button><button type="button" class="btn ghost" data-close>keep going</button></div>',
    (box, close) => box.querySelector('[data-ok]').addEventListener('click', () => { close(); S.end(); }));
};
T.afterRender = function (name) {
  const old = $('.stepbar'); if (old) old.remove();
  hideCont(); setTimeout(checkCont, 200);
  document.body.classList.remove('insess');
  const cur = S.cur(); if (!cur || name === 'summary') return;
  const s = T.S.session;
  if (S.armed || !s.h) { s.h = seg(); S.armed = false; T.save(); }
  const main = $('#main'), bar = document.createElement('div');
  if (seg() === s.h) {
    document.body.classList.add('insess');
    bar.className = 'stepbar';
    bar.innerHTML = '<span class="sb-n tnum">' + (cur.i + 1) + '/' + cur.n + '</span><span class="sb-t">' + esc(cur.keys[cur.i]) + '</span>' +
      '<button type="button" class="lnk" data-next>' + (cur.i + 1 < cur.n ? 'skip step' : 'summary') + '</button><button type="button" class="tbbtn sb-x" data-end aria-label="end session" title="end session">' + T.icon.close + '</button>';
  } else if (name !== 'today') {
    bar.className = 'stepbar slim';
    bar.innerHTML = '<button type="button" class="lnk" data-back>← back to plan</button>';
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
  (day.res || []).filter(r => r.n >= 5 && r.pct < 70).sort((a, b) => a.pct - b.pct).slice(0, 1).forEach(r => tips.push({ w: 100 - r.pct, area: 'grammar', what: r.title + ': ' + r.pct + '% correct', go: () => T.start(r.kind === 'drills' ? 'drills' : 'grammar', r.kind === 'drills' ? { set: r.id } : { topic: r.id }), btn: 'review topic' }));
  /* mistakes from speaking, writing and translation (drills are covered by their own result above); only known error types */
  const mis = Object.values(T.S.cards).filter(x => x.deck === 'mistake' && x.data && x.data.last >= t0 && x.data.src !== 'drills' && TYPE_RU[x.data.type]), by = {};
  mis.forEach(x => { const k = x.data.type; by[k] = (by[k] || 0) + (x.data.dd === T.today() ? x.data.dn || 1 : 1); });
  Object.keys(by).sort((a, b) => by[b] - by[a]).filter(k => by[k] >= 3 && k !== 'other' && k !== 'style').slice(0, 1).forEach(k => {
    const tp = topicFor(k);
    tips.push({ w: 40 + by[k] * 5, area: tp ? 'grammar' : 'words', what: k + ': ' + by[k] + ' ' + (by[k] === 1 ? 'mistake' : 'mistakes') + ' today', go: () => tp ? T.start('grammar', { topic: tp.id }) : T.go('mistakes'), btn: tp ? tp.title : 'mistakes' });
  });
  /* speech: tempo below 80 % of your usual, or many pauses */
  const sp = T.attemptsList('speak').filter(a => a.wpm && a.wpm < 260), today = sp.filter(a => a.created >= t0), before = sp.filter(a => a.created < t0).slice(-20);
  if (today.length && before.length >= 3) {
    const usual = median(before.map(a => a.wpm)), now = median(today.map(a => a.wpm));
    if (now < usual * 0.8) tips.push({ w: Math.round((1 - now / usual) * 100) + 20, area: 'speaking', what: 'pace ' + Math.round(now) + ' wpm, usually ' + Math.round(usual), go: () => T.go('speak'), btn: 'fast speaking' });
  }
  const pz = today.filter(a => a.pz != null && a.sec > 20).map(a => a.pz / (a.sec / 60));
  if (pz.length && median(pz) > 8) tips.push({ w: 30, area: 'speaking', what: 'many long pauses', go: () => T.go('chunks'), btn: 'chunks' });
  /* words: «не помню» on more than a quarter of the cards */
  if ((c.gn || 0) >= 8 && (c.g1 || 0) / c.gn > 0.25) tips.push({ w: Math.round(c.g1 / c.gn * 100), area: 'words', what: 'forgot ' + c.g1 + ' of ' + c.gn + ' cards', go: () => T.go('review'), btn: 'review' });
  /* steps left undone */
  const ls = T.S.lastSession, plan = items(), left = plan.filter(x => !x.ok);
  if (ls && ls.date === T.today() && left.length) tips.push({ w: 10, area: 'plan', what: left.length + ' ' + (left.length === 1 ? 'step' : 'steps') + ' not done', go: () => left[0].go(), btn: left[0].t });
  return tips.sort((a, b) => b.w - a.w).slice(0, 3);
};

/* percent of right answers today: word cards (not «не помню»), finished drills and grammar topics (their share of n answers).
   Speaking, writing and interpreting have no right/wrong, so they are left out. null when nothing can be counted. */
S.accuracy = function () {
  const day = T.day(), c = day.c || {}; let n = c.gn || 0, right = n - (c.g1 || 0);
  (day.res || []).forEach(r => { if (r.n > 0 && r.pct != null) { n += r.n; right += r.n * r.pct / 100; } });
  return n >= 1 ? { pct: Math.max(0, Math.min(100, Math.round(right / n * 100))), n } : null;
};
function countUp(el, to, ms, done) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || to === 0) { el.textContent = to + '%'; return done && done(); }
  const t0 = performance.now(); el.textContent = '0%';
  (function f(now) {
    if (!el.isConnected) return;
    const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(to * e) + '%';
    if (k < 1) requestAnimationFrame(f); else if (done) done();
  })(t0);
}
function summary(main) {
  /* what was really done: the steps of this session, or of the whole plan when it was opened from elsewhere */
  const ls = T.S.lastSession, plan = T.agenda ? T.agenda() : [], mine = ls && ls.date === T.today() ? plan.filter(x => ls.keys.indexOf(x.t) >= 0) : [], steps = mine.length ? mine : plan;
  const nOk = steps.filter(x => x.ok).length, full = !steps.length || nOk === steps.length;
  const tips = S.gaps(), acc = S.accuracy(), st = T.streak();
  main.innerHTML = '<section class="sum fin">' + T.cover(full ? 'done' : nOk ? nOk + ' of ' + steps.length + ' done' : 'not yet', 'summary') +
    (full ? '' : '<p class="fin-left">' + esc('left: ' + steps.filter(x => !x.ok).map(x => x.t).join(', ')) + '</p>') +
    (acc ? '<b class="fin-pct num tnum" aria-hidden="true">0%</b><p class="fin-cap" id="fin-cap">right answers' + (st ? ' · ' + st + ' ' + (st === 1 ? 'day' : 'days') : '') + '</p><span class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' + acc.pct + ' percent right answers today</span>'
      : (st ? '<p class="fin-cap" style="margin-top:22px">' + st + ' ' + (st === 1 ? 'day' : 'days') + ' in a row</p>' : '')) +
    '<div class="fin-gaps"><h2 class="fin-h">for tomorrow</h2>' +
    (tips.length ? '<ol class="gaps">' + tips.map((g, i) => '<li class="' + (i ? '' : 'top') + '"><span class="ga">' + esc(g.area) + '</span><span class="gw">' + esc(g.what) + '</span><button type="button" class="btn sm' + (i ? '' : ' red') + '" data-g="' + i + '">' + esc(g.btn) + '</button></li>').join('') + '</ol>'
      : '<p class="gaps-none">No gaps today. Keep it up.</p>') +
    '<div class="row" style="margin-top:28px"><a class="btn ghost" href="#today">home</a><a class="btn ghost" href="#progress">progress</a></div></div></section>';
  const root = $('.sum', main), pct = $('.fin-pct', root);
  root.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) tips[+b.dataset.g].go(); });
  /* the number counts up and settles with one haptic */
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!root.isConnected) return;
    root.classList.add('on');
    if (pct) setTimeout(() => countUp(pct, acc.pct, 600, () => { if (T.haptic) T.haptic('ok'); }), 650);
  }));
}
T.views.summary = { render: summary };
})();
