/* Today: the daily plan and the method; Preferences. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;

/* what the plan is built on (notes/research/methods-v3.md): Nation's four strands, retrieval practice, prompts before answers, task repetition */
const METHOD = [
  ['Вспоминать, а не узнавать', 'Карточки и повторение спрашивают: ответ нужно написать или сказать. После ошибки сначала подсказка и вторая попытка, потом ответ. Чем лучше результат, тем позже карточка вернётся.'],
  ['Речь по шагам', 'Подготовка, ответ по таймеру, образец с готовыми фразами, повтор той же темы. Вторая попытка главная: в ней исправления переходят в речь.'],
  ['Беглость', 'Одна тема три раза подряд, каждый раз быстрее. Содержание уже готово, поэтому тренируется скорость.'],
  ['Готовые фразы', 'Собрать из слов, вспомнить по началу и вставить в минутный монолог.'],
  ['Перевод вслух', 'Русская фраза, и сразу по-английски: слова, которые ты понимаешь, становятся словами, которые ты говоришь.'],
  ['Четыре потока', 'В плане дня поровну чтения и слушания, речи, работы над языком и беглости. Минуты за неделю видны в progress.']
];
const methodHTML = () => METHOD.map(m => '<p><b>' + esc(m[0]) + '.</b> ' + esc(m[1]) + '</p>').join('');
const seg = (key, opts, val) => '<div class="seg" data-key="' + key + '">' + opts.map(o => '<button type="button" data-v="' + esc(o[0]) + '" aria-pressed="' + (String(o[0]) === String(val)) + '">' + esc(o[1]) + '</button>').join('') + '</div>';
/* v4: rows are a label and a control; descriptions are no longer shown */
const row = (title, desc, ctrl) => '<div class="prefrow"><div><h3>' + esc(title) + '</h3></div><div>' + ctrl + '</div></div>';
const sw = (key, on, label) => '<button type="button" class="switch" role="switch" data-sw="' + key + '" aria-checked="' + !!on + '" aria-label="' + esc(label || key) + '"></button>';
T.prefUI = { seg, row, sw };
T.applyTheme = () => { document.documentElement.removeAttribute('data-theme'); };

/* ================= daily plan ================= */
/* v3: the plan is balanced across Nation's four strands (T.STRANDS): s = 'in' | 'out' | 'lang' | 'flu'.
   15 min: review, speaking, fluency, and input or new words in turn; 25: + input and a language task in turn; 40: all four strands twice.
   The strand that got the fewest minutes this week moves up. Deferred tasks and the «Сейчас не могу» toggle work as before. */
function sprintTopic() {
  /* de Jong & Perfetti 2011: 4/3/2 works when the topic is one you already spoke on; take one from 1–7 days ago, not today's */
  const t0 = new Date(); t0.setHours(0, 0, 0, 0);
  const recent = T.attemptsList('speak').filter(a => a.sub !== 'sprint' && a.created > Date.now() - 7 * 864e5 && a.created < t0.getTime() && a.title).pop();
  if (recent) return { id: 'sp-' + recent.task, prompt: recent.title, familiar: true };
  const qs0 = T.byDomain(T.questions || [], T.set().domain || ''), wt = T.weekTopic && T.weekTopic(), onT = wt ? qs0.filter(x => T.onTopic(wt, x)) : [];
  const qs = onT.length ? onT : qs0, q = qs.length ? qs[T.todayNum() % qs.length] : null;
  return q ? { id: 'sp-' + q[0], prompt: q[1] } : null;
}
/* the short level test is offered as the first step on one day only; later it stays in settings and on the level screen */
function levelItem() {
  const lt = T.set().levelTest, ask = T.set().ltAsk, td = T.today();
  if (lt ? !(ask === td && lt.d === td) : ask && ask !== td) return null;
  return { s: 'lang', t: 'level test', d: 'Грамматика и слова: с какого юнита начать', min: 6, ok: !!lt, go: () => { if (ask !== td) T.saveSettings({ ltAsk: td }); T.start('level', { parts: ['grammar', 'vocab'] }); }, col: 'b' };
}
const IELTS = ' <span class="ielts">ielts</span>';
function agenda() {
  const U = T.unit(); if (U) T.startUnit(U.id);
  const s = T.set(), m = T.planMinutes(s.minutes), c = T.day().c || {}, dn0 = T.todayNum(), odd = dn0 % 2 === 1;
  const newAvail = Math.min(T.newLeftToday(), T.wordOrder().filter(id => !T.S.cards[id]).length);
  /* the portion for one day: what has been reviewed today counts, the rest of a big backlog waits for tomorrow */
  const t0 = new Date().setHours(0, 0, 0, 0), seen = Object.values(T.S.cards).filter(x => (x.last || 0) >= t0 && (x.created || 0) < t0).length;
  const rv = Math.min(T.due().length, Math.max(0, (m >= 45 ? 60 : 40) - seen)) + newAvail;
  const review = { s: 'lang', t: 'review', d: rv ? rv + ' ' + T.plural(rv, 'карточка', 'карточки', 'карточек') + ': вспомнить и сказать или написать самому' : 'Всё повторено', min: T.clamp(Math.round(rv / 3), 2, m >= 45 ? 8 : 5), ok: rv === 0, go: () => T.go('review'), col: 'b' };
  const nw = m >= 45 ? 15 : 10;
  const words = { s: 'lang', t: 'new words', d: nw + ' слов: по русскому переводу вспомнить английское слово', min: Math.max(3, Math.round(nw / 3)), ok: (c.wseen || 0) >= nw, go: () => T.go('cards'), col: 'b' };
  const nI = m >= 45 ? 10 : 8;
  const interp = { s: 'lang', t: 'interpreting', d: nI + ' фраз с русского на английский: подсказка, вторая попытка', min: Math.round(nI * 0.7), ok: (c.interpret || 0) >= nI, go: () => T.start('interpret', { n: nI }), col: 'r' };
  const chunks = { s: 'lang', t: 'chunks', d: '8 фраз: собрать из слов и закончить по началу', min: 5, ok: (c.chunks || 0) >= 8, go: () => T.start('chunks', { grp: s.focus === 'gen' ? 'talk' : 'disc' }), col: 'y' };
  const read = { s: 'in', t: 'article of the day', d: 'Статья по уровню: читаешь, нажимаешь на незнакомые слова, короткий тест', min: m >= 45 ? 8 : 6, ok: (c.read || 0) >= 1, key: 'read', go: () => { const open = p => T.go(p && p.a ? 'texts/' + encodeURIComponent(p.a.id) : 'texts'); (T.pickReading ? T.pickReading() : Promise.resolve({})).then(open, () => open({})); }, col: 'y' };
  const tid = T.pickText(), tx = T.textById[tid];
  const shadow = tx ? { s: 'flu', t: 'echo', d: 'повтори фразы из статьи дня', min: 6, ok: (c.shadow || 0) >= 1, go: () => T.start('shadow', { text: tid }), col: 'y' } : null;
  const sp = sprintTopic();
  const sprint = sp ? { s: 'flu', t: 'fast speaking', suf: '4/3/2', d: 'одна речь три раза: за 2, 1,5 и 1 минуту, каждый раз быстрее', min: 6, ok: (c.sprint || 0) >= 1, go: () => T.start('speak', { sprint: sp, short: true }), col: 'r' } : null;
  const sk = m >= 45 ? (odd ? 'long' : 'uni') : m >= 30 ? ['debate', 'long', 'uni'][dn0 % 3] : 'q';
  const speak = { s: 'out', t: 'speaking', ielts: !!(U && U.speak && U.speak.ielts), d: { q: 'Вопрос: подготовка, ответ 45 секунд, образец, повтор', long: 'Монолог: подготовка, две минуты рассказа, образец, повтор', debate: 'Дебаты: 90 секунд за или против, образец, повтор', uni: 'Вузовский формат: брифинг, объяснение или ответ на вопрос за минуту, затем повтор' }[sk], min: m >= 30 ? 10 : 6, ok: false, go: () => U ? T.start('speak', { task: T.unitQuestion(U) }) : sk === 'uni' ? T.start('speak', { uni: 'day' }) : T.start('speak', { kind: sk, week: true }), col: 'r' };
  /* v4.3: two questions of the unit for 30 minutes and more; the answers of other blocks do not count here */
  const spoke = (c.speak || 0) - (c.sprint || 0) - (c.utask || 0) - (c.debate || 0);
  speak.ok = spoke >= (m >= 30 ? 2 : 1);
  if (U) { speak.d = (m >= 30 ? 'Два вопроса' : 'Вопрос') + ' по теме юнита: подготовка, ответ, образец, повтор'; speak.ielts = T.unitQuestion(U).ielts; }
  const ug = U ? T.unitGrammar(U).map(id => T.topicById[id]).filter(Boolean) : [], wt = ug.find(g => ((T.S.gram || {})[g.id] || {}).best < 85 || !(T.S.gram || {})[g.id]) || (T.weakTopic && T.weakTopic()) || ug[0];
  const gItem = wt ? { s: 'lang', t: 'grammar', sub: wt && wt.title, d: wt.title + ': правило, ловушки, упражнения', min: 6, ok: (c.grammar || 0) >= 1, go: () => T.start('grammar', { topic: wt.id }), col: 'b' } : null;
  const wItem = { s: 'out', t: 'writing', d: 'Абзац на 80–130 слов: разбор, сами исправляете, новая версия', min: 12, ok: (c.write || 0) >= 1, go: () => T.start('write', { kind: 'para' }), col: 'y' };
  const dr = T.drillPick && T.drillPick(), dn = m >= 45 ? 20 : 10;
  const dItem = dr ? { s: 'lang', t: 'drill', sub: dr && dr.title, d: dr.title + ': ' + dn + ' заданий, после ошибки подсказка', min: m >= 45 ? 7 : 4, ok: (c.drills || 0) >= 1, go: () => T.start('drills', { set: dr.id, n: dn }), col: 'y' } : null;
  const talk = { s: 'out', t: 'ai talk', d: 'Ролевая ситуация или свободный чат', min: 6, ok: (c.talk || 0) + (c.tutor || 0) >= 1, go: () => T.go('talk'), col: 'b' };
  const mono = { s: 'out', t: 'chunk monologue', d: 'Минута речи, в которую нужно вставить три готовых блока', min: 5, ok: (c.chunkmono || 0) >= 1, go: () => T.start('chunks', { mono: true }), col: 'r' };
  const debate = { s: 'out', t: 'debate', d: 'Дебаты: 90 секунд за или против, образец, повтор', min: 6, ok: (c.debate || 0) >= 1, go: () => T.start('speak', { kind: 'debate', week: true }), col: 'b' };
  /* the final task of the unit, once its grammar and speaking are good enough */
  const ur = U && (T.S.units || {})[U.id] || {}, spoken = U && U.task.type !== 'write';
  const utask = U && ((c.utask || 0) >= 1 || (ur.g >= 60 && ur.s >= 60 && !(ur.t >= 60))) ? { s: 'out', t: 'unit task', d: 'Итоговое задание юнита', min: 6, ok: (c.utask || 0) >= 1, go: () => T.startUnitTask(U), col: 'r' } : null;
  /* fluency on even days, grammar on odd ones */
  const flu = (dn0 % 4 === 0 && sprint) || shadow || sprint;
  /* the second speaking block changes every day: Russian → English aloud, a conversation, a monologue with ready chunks */
  const out2 = [interp, T.aiReady() ? talk : debate, mono][dn0 % 3];
  /* professor's review (notes/reviews/2026-12-16-methods-v41.md): interpreting every other day; on the other days chunks / drill / grammar picked by mistakes */
  const langTurn = [chunks, dItem, gItem].filter(Boolean), langX = langTurn[Math.floor(dn0 / 2) % Math.max(1, langTurn.length)];
  let items;
  const unitG = U && gItem ? gItem : null;
  if (m >= 45) items = [review, words, read, speak, flu, unitG || langX, out2, utask || (odd ? wItem : dn0 % 3 === 0 ? mono : interp)];
  else if (m >= 30) items = [review, speak, read, out2, utask || (odd ? gItem || langX : flu)];
  else items = [review, speak, odd ? utask || gItem || langX : [read, out2, flu][Math.floor(dn0 / 2) % 3]];
  const lvl = levelItem(); if (lvl) { if (m >= 30) items.pop(); items.unshift(lvl); }
  items = items.filter(Boolean).filter((x, i, a) => a.indexOf(x) === i);
  /* the strand with the fewest minutes this week comes right after review */
  const wk = T.strandMinutes(7), tot = T.STRAND_KEYS.reduce((n, k) => n + wk[k], 0);
  if (tot >= 30) {
    const weak = T.STRAND_KEYS.slice().sort((a, b) => wk[a] - wk[b])[0], wi = items.findIndex(x => x.s === weak && !x.ok);
    if (wk[weak] / tot < 0.15 && wi > 1) { const x = items.splice(wi, 1)[0]; x.boost = true; items.splice(1, 0, x); }
  }
  /* v3 skip: what needs the ears or the voice; tasks put off with «Не могу…» stay not done until they are completed */
  const isDebate = y => !!(y.ref && y.ref.task && y.ref.task.kind === 'debate');
  [[interp, 'interpret', 's'], [shadow, 'shadow', 'ls'], [speak, 'speak', 's', y => !/^speak:sprint:/.test(y.id) && !/unit-u\d+-t$/.test(y.id) && !isDebate(y)], [utask, spoken ? 'speak' : 'write', spoken ? 's' : '', y => /unit-u\d+-t$/.test(y.id)], [debate, 'speak', 's', isDebate], [sprint, 'speak', 's', y => /^speak:sprint:/.test(y.id)], [talk, 'talk', 's'], [mono, 'chunks', 's']].forEach(a => { if (a[0]) { a[0].view = a[1]; a[0].need = a[2]; a[0].dm = a[3]; } });
  items.forEach(x => {
    const mine = y => y.view === x.view && (!x.dm || x.dm(y));
    const d = x.view && T.deferred().filter(mine).filter(y => !T.blocked(y.kind))[0];
    if (x.view && T.deferred().some(mine)) {
      x.ok = false;
      if (d) { x.d = 'skipped: ' + d.title; x.go = () => T.openDeferred(d); }
    }
  });
  const q = T.set().quiet || '';
  if (q) {
    const n0 = items.length, silent = items.filter(x => !x.need || !(x.need === 'ls' ? q : T.blocked(x.need === 's' ? 'speak' : 'listen')));
    [chunks, dItem, gItem, wItem].forEach(x => { if (x && silent.length < n0 && silent.indexOf(x) < 0) silent.push(x); });
    items = silent;
  }
  return items;
}
/* minutes per strand over the last 7 days, with a nudge for the weakest one */
function strandsHTML() {
  const wk = T.strandMinutes(7), tot = T.STRAND_KEYS.reduce((n, k) => n + wk[k], 0), max = Math.max(1, ...T.STRAND_KEYS.map(k => wk[k]));
  const weak = T.STRAND_KEYS.slice().sort((a, b) => wk[a] - wk[b])[0];
  const EN = { in: ['reading'], out: ['speaking'], lang: ['language'], flu: ['fluency'] };
  return '<section class="strands" aria-label="Balance this week"><p class="kicker">last 7 days</p>' +
    T.STRAND_KEYS.map(k => '<div class="hbar"><span><b>' + esc(EN[k][0]) + '</b></span><span class="tr"><i class="s-' + k + '" style="--p:' + (wk[k] / max).toFixed(3) + '"></i></span><b>' + wk[k] + '′</b></div>').join('') +
    (tot >= 30 && wk[weak] / tot < 0.15 ? '<p class="small muted" style="margin:8px 0 0">Least this week: ' + esc(EN[weak][0]) + ', ' + wk[weak] + ' min.</p>' : '') + '</section>';
}
T.strandsHTML = strandsHTML;
T.agenda = agenda;
/* is this skill switched off by the «Сейчас не могу» toggle; kind: 'listen' | 'speak' | 'both' */
T.blocked = kind => { const q = T.set().quiet || ''; return !!q && (q === 'both' || q === kind); };


function onboarding(main) {
  /* v4: no questions: 30 minutes, settings live in Settings */
  T.$('.page').dataset.cov = 'red'; T.state('docked', true);
  main.innerHTML = T.cover('take<br>the floor', 'speak', 'onb') + '<div class="dock"><button class="go" id="start" type="button">start</button><div class="dock-sub"><button class="lnk" id="lvl0" type="button">check my level first</button></div></div>';
  $('#lvl0', main).addEventListener('click', () => { T.saveSettings({ onboarded: true }); T.go('level'); });
  $('#start', main).addEventListener('click', () => { T.saveSettings({ onboarded: true }); T.rerender(); });
}

function todayView(main) {
  if (!T.set().onboarded) return onboarding(main);
  const items = agenda(), done = items.filter(x => x.ok).length, cur = T.session && T.session.cur();
  const all = done === items.length, left = items.filter(x => !x.ok).reduce((a, x) => a + x.min, 0), total = items.reduce((a, x) => a + x.min, 0);
  const label = cur || (done && !all) ? 'continue' : all ? 'once more' : 'start';
  const st = T.streak(), U = T.unit();
  T.state('docked', true);
  main.innerHTML = '<section class="home' + (items.length > 6 ? ' long' : '') + (items.length > 7 ? ' longer' : '') + '">' + T.hero({ title: 'today' }) +
    '<div class="home-meta">' + (U ? '<a class="un" href="#unit/' + U.id + '">unit ' + Number(T.unitNum(U)) + ', ' + esc(U.title) + '</a>' : '<span></span>') +
    '<span class="mt tnum">' + (all ? 'plan done' : (done ? left + ' of ' + total : total) + ' min') + (st > 0 ? '<span class="sep" aria-hidden="true">·</span><b class="tnum" role="img" aria-label="' + st + ' ' + (st === 1 ? 'day' : 'days') + ' in a row">' + st + '</b>' : '') + '</span></div>' +
    '<div class="planbar" role="img" aria-label="' + done + ' of ' + items.length + ' done"><span class="pb-t" aria-hidden="true"><i id="pbi" style="transform:scaleX(0)"></i></span><b class="tnum" aria-hidden="true">' + done + '/' + items.length + '</b></div>' +
    '<ol class="agenda" id="ag">' + items.map((x, i) => '<li class="it' + (x.ok ? ' ok' : '') + (cur && cur.keys[cur.i] === x.t ? ' now' : '') + '" data-c="' + (x.col || '') + '"><button type="button" data-i="' + i + '"><span class="n tnum">' + (i + 1) + '</span><span class="tx">' + esc(x.t) + (x.suf ? ' <span class="suf">' + esc(x.suf) + '</span>' : '') + (x.ielts ? IELTS : '') + (x.sub ? '<small>' + esc(x.sub) + '</small>' : '') + '</span><span class="mn"' + (x.ok ? ' aria-label="done"' : '') + '>' + (x.ok ? '✓' : x.min + ' min') + '</span></button></li>').join('') + '</ol>' +
    '<div id="defq"></div><div id="notes"></div></section>' +
    '<div class="dock"><button class="go" id="go" type="button">' + label + '</button>' +
    '<div class="dock-sub"><button class="lnk" id="quick" type="button">quick · 10 min</button><button class="lnk qt" id="quiet" type="button" aria-pressed="' + !!T.set().quiet + '"><i aria-hidden="true"></i>quiet</button></div></div>';
  /* v4.2: a thin ink bar above the plan fills with done / total (scaleX, one frame after paint so it grows) */
  const pbi = $('#pbi', main);
  if (pbi) requestAnimationFrame(() => requestAnimationFrame(() => { if (pbi.isConnected) pbi.style.transform = 'scaleX(' + (items.length ? done / items.length : 0) + ')'; }));
  $('#quick', main).addEventListener('click', () => T.session.start({ quick: true }));
  /* quiet: no listening and no speaking today (the same setting as «skip for now» in settings: '' or 'both') */
  $('#quiet', main).addEventListener('click', () => { T.saveSettings({ quiet: T.set().quiet ? '' : 'both' }); T.rerender(); });
  $('#go', main).addEventListener('click', () => T.session.start());
  $('#ag', main).addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) items[+b.dataset.i].go(); });
  /* deferred tasks: one compact line */
  const defq = $('#defq', main), D = T.deferred(), okD = D.filter(d => !T.blocked(d.kind));
  if (D.length) {
    defq.innerHTML = '<div class="defline"><span>skipped: <b class="tnum">' + D.length + '</b></span>' + (okD.length ? '<button type="button" class="btn sm" id="defgo">do it</button>' : '') + '<a class="btn sm ghost" href="#skipped">list</a></div>';
    const g = $('#defgo', defq); if (g) g.addEventListener('click', () => T.openDeferred(okD[0]));
  }
  /* only what needs action: AI errors and sync problems */
  const notes = $('#notes', main);
  const upd = () => {
    if (!notes.isConnected) return;
    const b = T.aiBlock(); let h = '';
    if (b && b !== 'unavailable' && b !== 'no_key') h += '<div class="note r">' + esc(T.aiBlockMsg()) + '</div>';
    if (T.sync.note) h += '<div class="note">' + esc(T.sync.note) + '</div>';
    notes.innerHTML = h;
  };
  upd(); T.viewOn('cap', upd); T.viewOn('sync', upd);
}
T.views.today = { render: todayView };
/* ielts tag on the speaking task screen of a unit (plain text tag) */
if (T.speakTask && !T.speakTask.wrapped) {
  const orig = T.speakTask;
  T.speakTask = function (main, task, back) { const r = orig.apply(this, arguments); if (task && task.ielts) { const k = main.querySelector('.kicker'); if (k) k.insertAdjacentHTML('beforeend', IELTS); } return r; };
  T.speakTask.wrapped = true;
}

/* ================= settings ================= */
const GOAL = [['uni', 'study'], ['ielts', 'ielts'], ['general', 'general']], ACCENT = [['en-GB', 'british'], ['en-US', 'american']];
const name = (list, v) => (list.find(x => x[0] === v) || list[0])[1];
/* what is set now, in a word: next to the name of a group */
const NOTE = { practice: s => T.planMinutes(s.minutes) + ' min a day', voice: s => (T.cap.tts ? '' : name(ACCENT, s.accent) + ', ') + s.rate + '×' };
/* a line for every group; the controls unfold */
function prefsView(main) {
  const s = T.set(), own = !T.inClaude, P = T.pwa || {}, ai = own ? !!T.apiKey() : T.aiReady();
  main.innerHTML = '<div id="pv">' + T.hero({ title: 'settings' }) + '<div class="uparts">' +
    T.fold('practice', NOTE.practice(s),
      row('minutes a day', '', seg('minutes', [[15, '15'], [30, '30'], [45, '45']], T.planMinutes(s.minutes))) +
      row('skip for now', '', seg('quiet', [['', 'nothing'], ['listen', 'listening'], ['speak', 'speaking'], ['both', 'both']], s.quiet || '')) +
      row('goal', '', seg('goal', GOAL, s.goal)) +
      row('topics', '', seg('focus', [['pol', 'politics'], ['mix', 'mixed'], ['gen', 'daily life']], s.focus)) +
      row('new cards a day', '', seg('newPerDay', [[4, '4'], [8, '8'], [12, '12'], [16, '16']], s.newPerDay)) +
      row('explanations', '', seg('expl', [['ru', 'in russian'], ['en', 'in english']], s.expl || 'ru'))) +
    T.fold('voice', NOTE.voice(s),
      (T.cap.tts ? row('voice', '', seg('voice', [['', 'auto'], ['buttery', 'buttery'], ['airy', 'airy'], ['glassy', 'glassy'], ['rounded', 'rounded']], s.voice)) : row('accent', '', seg('accent', ACCENT, s.accent))) +
      row('speed', '', seg('rate', [[0.8, '0.8×'], [0.9, '0.9×'], [0.95, '0.95×'], [1, '1×'], [1.1, '1.1×']], s.rate)) +
      row('say the answers aloud', '', sw('autoSpeak', s.autoSpeak, 'say the answers aloud')) +
      row('vibration on taps', '', sw('haptics', s.haptics !== false, 'vibration on taps')) +
      '<button class="btn ghost full" type="button" id="test">' + T.icon.play + ' test the voice</button>') +
    (own && T.sttPrefs ? T.fold('speech recognition', '', '<div id="stt"></div>') : '') +
    '<a class="part" href="#ai"><span class="uh"><b class="disp">' + (own ? 'ai' : 'claude') + '</b><small>' + (ai ? 'connected' : 'not connected') + '</small></span></a>' +
    T.fold('install the app', P.standalone ? 'installed' : '', '<div id="inst"></div>') +
    T.fold('my progress', '', '<div id="sync"></div><div class="row links"><button class="lnk" type="button" id="exp">copy as text</button><button class="lnk" type="button" id="imp">restore from text</button></div><div class="row links"><button class="lnk" type="button" id="rst">delete everything</button></div>') +
    T.fold('how it works', '', methodHTML()) + '</div></div>';

  $('#pv', main).addEventListener('click', e => {
    const b = e.target.closest('.seg [data-v]');
    if (b) {
      const k = b.parentNode.dataset.key, num = ['minutes', 'newPerDay', 'aiLimit', 'rate'].indexOf(k) >= 0;
      T.saveSettings(k === 'expl' ? { expl: b.dataset.v, explain: b.dataset.v } : { [k]: num ? +b.dataset.v : b.dataset.v });
      T.$$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b));
      const part = b.closest('.part'), f = NOTE[$('.uh b', part).textContent]; if (f) $('.uh small', part).textContent = f(T.set());
      return;
    }
    const w = e.target.closest('[data-sw]');
    if (w) { const k = w.dataset.sw, v = w.getAttribute('aria-checked') !== 'true'; w.setAttribute('aria-checked', v); T.saveSettings({ [k]: v }); return; }
    if (e.target.closest('#test')) { T.speak('Good afternoon. Today we will discuss the balance of power in Europe after 1815.'); return; }
    if (e.target.closest('#exp')) { T.copyText(T.exportData()); return; }
    if (e.target.closest('#imp')) {
      T.modal('<h2 class="disp">restore</h2><p>Вставь сохранённый текст. Он заменит прогресс на этом устройстве.</p><textarea class="big" id="ij" aria-label="Backup"></textarea><div class="row end"><button class="btn ghost" data-close type="button">cancel</button><button class="btn" id="ido" type="button">restore</button></div>', (box, close) => {
        $('#ido', box).addEventListener('click', () => { try { T.importData($('#ij', box).value.trim()); close(); T.applyTheme(); T.toast('Progress restored'); T.rerender(); } catch (err) { T.toast('Это не похоже на копию Take the Floor.'); } });
      });
      return;
    }
    if (e.target.closest('#rst')) {
      T.modal('<h2 class="disp">delete everything?</h2><p>Карточки, история, статистика и настройки удалятся на всех устройствах. Вернуть их нельзя, поэтому сначала сохрани файл.</p><div class="row end"><button class="btn ghost" data-close type="button">cancel</button><button class="btn" id="rdo" type="button">delete</button></div>', (box, close) => {
        $('#rdo', box).addEventListener('click', () => {
          T.resetAll();
          try { localStorage.removeItem('take-the-floor.tutor'); } catch (err) { /* none */ }
          close(); T.applyTheme(); T.toast('Progress deleted'); T.go('today');
        });
      });
    }
  });

  if ($('#stt', main)) T.sttPrefs($('#stt', main));

  /* install */
  const inst = $('#inst', main);
  if (own) {
    const P = T.pwa || {};
    /* the same address installs on the other device too */
    const other = () => '<p class="small muted">' + (P.ios ? 'На компьютере: открой этот же адрес в Edge или Chrome и установи как приложение.' : 'На iPhone: открой этот же адрес в Safari, нажми «Поделиться» и «На экран Домой».') + ' Адрес: <b>' + esc(location.origin + location.pathname) + '</b></p>';
    const drawPwa = () => {
      if (!inst.isConnected) return;
      if (P.standalone) inst.innerHTML = '<p>Приложение установлено. Оно работает без интернета и обновляется само.</p>' + other();
      else if (!P.web) inst.innerHTML = '<p>Это локальная копия. Чтобы установить приложение, открой опубликованный адрес Take the Floor.</p>';
      else if (P.canPrompt) { inst.innerHTML = '<p>Своё окно и значок, работает без интернета.</p><button class="btn full" type="button" id="pins">install</button>' + other(); $('#pins', inst).addEventListener('click', () => { P.prompt().then(drawPwa); }); }
      else inst.innerHTML = '<p>' + P.howTo() + '</p>' + other();
    };
    drawPwa(); T.viewOn('pwa', drawPwa);
  }
  const drawInst = async () => {
    if (own) return;
    const d = T.cap.desktop; let state = null;
    try { state = d && d.install && d.install.state ? await d.install.state() : null; } catch (err) { state = null; }
    if (!inst.isConnected) return;
    if (state === 'available') {
      inst.innerHTML = '<p>Своё окно и значок на панели задач.</p><button class="btn full" type="button" id="ins">install on this computer</button>';
      $('#ins', inst).addEventListener('click', () => { try { Promise.resolve(d.install.request()).then(drawInst, () => drawInst()); } catch (err) { drawInst(); } });
    } else if (state === 'installed') {
      inst.innerHTML = '<p>Приложение установлено на этом компьютере.</p>' + (d.install.open ? '<button class="btn full" type="button" id="opn">open the app</button>' : '');
      const o = $('#opn', inst); if (o) o.addEventListener('click', () => { try { d.install.open(); } catch (err) { /* none */ } });
    } else inst.innerHTML = '<p>На Windows открой эту страницу в приложении Claude: здесь появится кнопка установки. На iPhone открой её в приложении Claude: прогресс общий.</p>';
  };
  drawInst(); T.viewOn('cap', n => { if (n === 'desktop') drawInst(); });

  /* sync status */
  const sy = $('#sync', main);
  const drawSync = () => {
    if (own) {
      sy.innerHTML = '<p>Чтобы продолжить на другом устройстве, сохрани файл здесь, отправь его себе и добавь там.</p>' +
        '<div class="row pair"><button class="btn" type="button" id="fsave">save a file</button><button class="btn ghost" type="button" id="fmerge">add a file</button></div>';
      $('#fsave', sy).addEventListener('click', () => { T.saveProgressFile().then(ok => { if (ok) T.toast('the file is ready'); }); });
      $('#fmerge', sy).addEventListener('click', () => T.pickProgressFile(txt => {
        try { const n = T.mergeData(txt); T.applyTheme(); T.toast('added: ' + n); T.rerender(); } catch (err) { T.toast('Это не файл прогресса Take the Floor.'); }
      }));
      return;
    }
    const st = T.sync.state;
    sy.innerHTML = '<p style="margin:0 0 10px">' + (st === 'on' ? 'Прогресс хранится в твоём аккаунте Claude, он общий для компьютера и iPhone.' : st === 'connecting' ? 'Подключаюсь к хранилищу Claude…' : esc(T.sync.note || 'Прогресс хранится только на этом устройстве. Общим он становится, когда приложение открыто в Claude.')) + '</p>' +
      (st === 'on' ? '<button class="btn ghost sm" type="button" id="syn">sync now</button>' : '');
    const b = $('#syn', sy); if (b) b.addEventListener('click', () => { T.sync.refresh().then(() => T.toast('Done')); });
  };
  drawSync(); T.viewOn('sync', drawSync);
}
T.views.prefs = { render: prefsView };
})();
