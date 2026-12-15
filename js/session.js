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
const item = key => items().find(x => x.t === key);
function open(i) {
  const s = T.S.session; s.i = i; T.save();
  const it = item(s.keys[i]);
  if (it) it.go(); else { if (i + 1 < s.keys.length) open(i + 1); else S.end(); }
}
S.start = function () {
  const cur = S.cur(); if (cur) return open(cur.i);
  const list = items(); if (!list.length) return;
  const first = Math.max(0, list.findIndex(x => !x.ok));
  T.S.session = { date: T.today(), keys: list.map(x => x.t), i: first, t0: Date.now(), sec0: T.day().sec || 0 };
  open(first);
};
S.next = function () { const cur = S.cur(); if (!cur) return; if (cur.i + 1 < cur.n) open(cur.i + 1); else S.end(); };
S.end = function () {
  const s = T.S.session; T.S.session = null;
  T.S.lastSession = s ? { date: s.date, t0: s.t0, sec0: s.sec0, keys: s.keys, upto: s.i } : null; T.save();
  T.go('summary');
};

/* the bar on top of every screen while a session runs */
T.afterRender = function (name) {
  const old = $('.stepbar'); if (old) old.remove();
  const cur = S.cur(); if (!cur || name === 'summary') return;
  const bar = document.createElement('div'); bar.className = 'stepbar';
  bar.innerHTML = '<span class="sb-n tnum">' + (cur.i + 1) + '/' + cur.n + '</span><span class="sb-t">' + esc(cur.keys[cur.i]) + '</span>' +
    '<button type="button" class="btn sm red" data-next>' + (cur.i + 1 < cur.n ? 'Дальше' : 'Итог') + '</button><button type="button" class="tbbtn sb-x" data-end aria-label="Завершить занятие">' + T.icon.close + '</button>';
  const main = $('#main'); main.parentNode.insertBefore(bar, main);
  bar.addEventListener('click', e => { if (e.target.closest('[data-next]')) S.next(); else if (e.target.closest('[data-end]')) S.end(); });
};

/* ---------- gaps ---------- */
const GRAM_FOR = { articles: ['art', 'g9ar2'], tenses: ['pp', 'g10pp', 'pres', 'nar'], prepositions: ['prep', 'g10vp', 'g9adp'], 'word order': ['q', 'g10adv'], agreement: ['g9agr'], conditionals: ['cond'], passive: ['pass'], modals: ['mod', 'obl'], 'reported speech': ['rep'], 'relative clauses': ['rel'], questions: ['q', 'g10iq'], countability: ['cnt'], 'gerund/infinitive': ['ger'], linking: ['link', 'g10cau'], comparison: ['cmp', 'g9cmp'] };
const TYPE_RU = { articles: 'артикли', tenses: 'времена', prepositions: 'предлоги', 'word order': 'порядок слов', vocabulary: 'выбор слов', collocation: 'сочетания слов', agreement: 'согласование', conditionals: 'условные предложения', passive: 'пассив', modals: 'модальные глаголы', 'reported speech': 'косвенная речь', 'relative clauses': 'придаточные', questions: 'вопросы', countability: 'исчисляемость', 'gerund/infinitive': 'герундий и инфинитив', linking: 'связки', comparison: 'сравнения', style: 'стиль', other: 'другое' };
const topicFor = type => { const ids = GRAM_FOR[type] || []; return (T.grammar || []).find(g => ids.indexOf(g.id) >= 0); };
const median = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };

S.gaps = function () {
  const day = T.day(), c = day.c || {}, since = new Date(); since.setHours(0, 0, 0, 0); const t0 = since.getTime();
  const tips = [];
  /* grammar: drills and topics finished today below 70 %, or one error type 3+ times today */
  (day.res || []).filter(r => r.n >= 5 && r.pct < 70).sort((a, b) => a.pct - b.pct).slice(0, 1).forEach(r => tips.push({ w: 100 - r.pct, area: 'Грамматика', what: r.title + ': ' + r.pct + '% верно', go: () => T.start(r.kind === 'drills' ? 'drills' : 'grammar', r.kind === 'drills' ? { set: r.id } : { topic: r.id }), btn: 'Повторить тему' }));
  /* mistakes from speaking, writing and translation (drills are covered by their own result above); only known error types */
  const mis = Object.values(T.S.cards).filter(x => x.deck === 'mistake' && x.data && x.data.last >= t0 && x.data.src !== 'drills' && TYPE_RU[x.data.type]), by = {};
  mis.forEach(x => { const k = x.data.type; by[k] = (by[k] || 0) + (x.data.dd === T.today() ? x.data.dn || 1 : 1); });
  Object.keys(by).sort((a, b) => by[b] - by[a]).filter(k => by[k] >= 3 && k !== 'other' && k !== 'style').slice(0, 1).forEach(k => {
    const tp = topicFor(k);
    tips.push({ w: 40 + by[k] * 5, area: tp ? 'Грамматика' : 'Слова', what: (TYPE_RU[k] || k) + ': ' + by[k] + ' ' + T.plural(by[k], 'ошибка', 'ошибки', 'ошибок') + ' сегодня', go: () => tp ? T.start('grammar', { topic: tp.id }) : T.go('mistakes'), btn: tp ? tp.title : 'Мои ошибки' });
  });
  /* speech: tempo below 80 % of your usual, or many pauses */
  const sp = T.attemptsList('speak').filter(a => a.wpm && a.wpm < 260), today = sp.filter(a => a.created >= t0), before = sp.filter(a => a.created < t0).slice(-20);
  if (today.length && before.length >= 3) {
    const usual = median(before.map(a => a.wpm)), now = median(today.map(a => a.wpm));
    if (now < usual * 0.8) tips.push({ w: Math.round((1 - now / usual) * 100) + 20, area: 'Говорение', what: 'темп ' + Math.round(now) + ' слов/мин, обычно ' + Math.round(usual), go: () => T.go('speak'), btn: 'Беглость 4/3/2' });
  }
  const pz = today.filter(a => a.pz != null && a.sec > 20).map(a => a.pz / (a.sec / 60));
  if (pz.length && median(pz) > 8) tips.push({ w: 30, area: 'Говорение', what: 'много длинных пауз', go: () => T.go('chunks'), btn: 'Готовые блоки' });
  /* words: «не помню» on more than a quarter of the cards */
  if ((c.gn || 0) >= 8 && (c.g1 || 0) / c.gn > 0.25) tips.push({ w: Math.round(c.g1 / c.gn * 100), area: 'Слова', what: 'не вспомнили ' + c.g1 + ' из ' + c.gn + ' карточек', go: () => T.go('review'), btn: 'Повторение' });
  /* steps left undone */
  const ls = T.S.lastSession, plan = items(), left = plan.filter(x => !x.ok);
  if (ls && ls.date === T.today() && left.length) tips.push({ w: 10, area: 'План', what: 'не сделано ' + left.length + ' ' + T.plural(left.length, 'шаг', 'шага', 'шагов'), go: () => left[0].go(), btn: left[0].t });
  return tips.sort((a, b) => b.w - a.w).slice(0, 3);
};

function summary(main) {
  const plan = items(), done = plan.filter(x => x.ok).length, mins = T.minutesToday(), tips = S.gaps();
  main.innerHTML = '<section class="sum"><div class="sum-pic" aria-hidden="true"><i class="c"></i><i class="s"></i><i class="b"></i></div>' +
    '<h1 class="disp">Итог дня</h1><div class="sum-nums"><div><b class="num tnum">' + mins + '</b><span>мин</span></div><div><b class="num tnum">' + done + '/' + plan.length + '</b><span>шагов</span></div><div><b class="num tnum">' + T.streak() + '</b><span>' + T.plural(T.streak(), 'день', 'дня', 'дней') + ' подряд</span></div></div>' +
    '<h2 class="disp sum-h">Где пробелы</h2>' +
    (tips.length ? '<ol class="gaps">' + tips.map((g, i) => '<li class="' + (i ? '' : 'top') + '"><span class="ga">' + esc(g.area) + '</span><span class="gw">' + esc(g.what) + '</span><button type="button" class="btn sm' + (i ? '' : ' red') + '" data-g="' + i + '">' + esc(g.btn) + '</button></li>').join('') + '</ol>'
      : '<p class="gaps-none">Пробелов не видно. Так держать.</p>') +
    '<div class="row" style="margin-top:28px"><a class="btn ghost" href="#today">На главную</a><a class="btn ghost" href="#progress">Прогресс</a></div></section>';
  $('.sum', main).addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) tips[+b.dataset.g].go(); });
}
T.views.summary = { render: summary };
})();
