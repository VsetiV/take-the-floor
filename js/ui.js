/* UI: shell, router, pictures, shared components. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc;

/* [id, name, Russian description, group] */
T.navItems = [
  ['today', 'Today', 'План на сегодня', 'home'],
  ['speak', 'Speaking', 'Говорение с разбором', 'speak'],
  ['aitalk', 'AI talk', 'Разговор с ИИ голосом', 'speak'],
  ['talk', 'Conversation', 'Ролевые разговоры', 'speak'],
  ['shadow', 'Echo', 'Слушай фразу и повторяй', 'speak'],
  ['interpret', 'Interpret', 'Перевод с русского вслух', 'speak'],
  ['chunks', 'Chunks', 'Готовые блоки: собери и скажи', 'speak'],
  ['grammar', 'Grammar', 'Грамматика', 'practice'],
  ['drills', 'Drills', 'Грамматические тренажёры', 'practice'],
  ['write', 'Writing', 'Письмо с разбором', 'practice'],
  ['words', 'Words', 'Мой словарь', 'vocab'],
  ['cards', 'Cards', 'Новые слова: карточки', 'vocab'],
  ['review', 'Review', 'Повторение', 'vocab'],
  ['phrasebook', 'Phrasebook', 'Фразы и лексика', 'vocab'],
  ['mistakes', 'Mistakes', 'Работа над ошибками', 'vocab'],
  ['texts', 'Read', 'Статья дня и тексты', 'read'],
  ['refs', 'References', 'Учебники, методика, словари', 'read'],
  ['progress', 'Progress', 'Статистика', 'you'],
  ['level', 'Level test', 'Тест уровня A1–C2', 'you'],
  ['skipped', 'Skipped', 'Отложенные задания', 'you'],
  ['ai', 'AI key', 'Подключение ИИ (бесплатно)', 'you'],
  ['prefs', 'Settings', 'Настройки', 'you']
];
T.navGroups = { home: '', speak: 'speak', practice: 'practice', vocab: 'vocabulary', read: 'read', you: 'you' };
/* the bottom bar: five main sections; the rest is in the menu */
T.tabItems = [['today', 'today'], ['grammar', 'grammar'], ['words', 'words'], ['cards', 'cards'], ['texts', 'read']];
T.isTab = name => T.tabItems.some(t => t[0] === name);
T.views = {};

/* ---------- icons ---------- */
T.icon = {
  /* the same microphone as in the menu */
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="12.5" rx="4" fill="currentColor"/><path d="M4.8 11a7.2 7.2 0 0 0 14.4 0" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="10.9" y="18" width="2.2" height="3" fill="currentColor"/><rect x="7" y="20.4" width="10" height="2.2" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 3l16 9-16 9z" fill="currentColor"/></svg>',
  menu: T.ico('menu', 26),
  close: T.ico('close', 26)
};

/* ---------- small components ---------- */
/* v4: no English section label above the title when it only repeats the menu name; no arrow before titles */
/* v4.1: every screen opens the same way: the section's big icon (only on the five main screens) and a lowercase title */
/* the opening is a poster (T.cover in js/covers.js): the drawn object of the section, the title on a plate that lies over the edge of the page.
   Buttons and long lines (o.extra) go to the page, never on the colour. o.compact = a plain title on the page (topic pages). */
T.hero = (o) => {
  const name = currentName(), title = String(o.title).replace(/^→\s*/, '');
  if (o.compact) return '<header class="hero compact"><h1 class="disp">' + title + '</h1>' + (o.extra || '') + '</header>';
  return T.cover(title, name) + (o.extra ? '<div class="under">' + o.extra + '</div>' : '');
};
/* the colour of a section, shared by the poster and the top bar: the five tabs have their own, other screens take the colour of their menu group */
const COVER = { today: 'blue', grammar: 'blue', words: 'yellow', cards: 'red', texts: 'ink', summary: 'sand', unit: 'sand' }, GROUP_COVER = { speak: 'red', practice: 'blue', vocab: 'yellow', read: 'ink', you: 'sand' };
T.coverOf = name => COVER[name] || GROUP_COVER[(T.navItems.find(n => n[0] === name) || [])[3]] || 'ink';
T.toast = function (msg, ms, act) {
  const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
  const gone = () => { el.classList.add('out'); setTimeout(() => el.remove(), 180); };
  if (act) { const b = document.createElement('button'); b.type = 'button'; b.className = 'lnk inv'; b.textContent = act.label; b.addEventListener('click', () => { gone(); act.fn(); }); el.appendChild(b); }
  document.body.appendChild(el); setTimeout(gone, ms || 2600);
};
T.modal = function (html, bind) {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = '<div class="box" role="dialog" aria-modal="true">' + html + '</div>';
  const close = () => { m.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(m); if (bind) bind(m.firstChild, close);
  const f = m.querySelector('button,textarea,input'); if (f) f.focus();
  return close;
};
T.sayIcon = (text, what) => T.canSpeak() ? '<button class="btn ghost icon" data-say="' + esc(text) + '" type="button" aria-label="' + esc(what || 'listen') + ': ' + esc(text) + '">' + T.icon.play + '</button>' : '';
T.sayBtn = (text, label) => T.canSpeak() ? '<button class="btn ghost sm" data-say="' + esc(text) + '" type="button">' + T.icon.play + (label ? ' ' + esc(label) : ' Listen') + '</button>' : '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]'); if (!b) return;
  e.preventDefault(); T.speak(b.getAttribute('data-say'), b.dataset.rate ? { rate: +b.dataset.rate } : null);
});
/* one keyboard handler per screen: views set T.keyFn, the router clears it */
document.addEventListener('keydown', e => {
  if (!T.keyFn || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal')) return;
  const f = e.target.closest && e.target.closest('textarea,input,select');
  if (f && !f.readOnly) return;
  T.keyFn(e);
});
/* grade buttons for spaced repetition */
T.gradeRow = function (card, sug) {
  const c = card || { ivl: 0, reps: 0, ease: 2.5 };
  return '<div class="grades" role="group" aria-label="How easy was it to recall?">' + [[1, 'Again', 'forgot'], [2, 'Hard', 'with effort'], [3, 'Good', 'recalled'], [4, 'Easy', 'easy']].map(g =>
    '<button type="button" class="g' + g[0] + (g[0] === sug ? ' sug' : '') + '" data-g="' + g[0] + '" title="' + g[2] + ' · key ' + g[0] + '">' + g[1] + '<small>' + T.ivlLabel(T.previewIvl(c, g[0])) + '</small></button>').join('') + '</div>';
};
/* v3: the steps of a task, e.g. prepare, speak, model, repeat; cur is the index of the current step */
T.flowSteps = (names, cur) => '<ol class="flow" aria-label="Task steps">' + names.map((n, i) => '<li class="' + (i < cur ? 'done' : i === cur ? 'cur' : '') + '"' + (i === cur ? ' aria-current="step"' : '') + '><span>' + (i < cur ? '✓' : i + 1) + '</span>' + esc(n) + '</li>').join('') + '</ol>';
/* fluency numbers of one spoken attempt: {sec, words, wpm, pauses:{n,sec}|null, chunks:[used,total]|null} */
T.fluStats = function (x, prev) {
  const d = (k, v) => prev && prev[k] != null && v != null ? ' <span class="small ' + ((k === 'pz' ? v <= prev[k] : v >= prev[k]) ? 'up' : 'muted') + '">' + (v - prev[k] > 0 ? '+' : '') + (v - prev[k]) + '</span>' : '';
  const pz = x.pauses ? x.pauses.n : null, ppz = prev && prev.pauses ? prev.pauses.n : null;
  return '<div class="stats rise"><div class="stat"><div class="bar r"></div><div class="num">' + T.fmtTime(x.sec) + '</div><p>time</p></div>' +
    '<div class="stat"><div class="bar"></div><div class="num">' + x.words + d('words', x.words) + '</div><p>words</p></div>' +
    '<div class="stat"><div class="bar b"></div><div class="num">' + (x.wpm || '—') + d('wpm', x.wpm) + '</div><p>words per minute' + (x.wpm ? (x.wpm < 80 ? ': slow for now, aim for 100+' : x.wpm < 110 ? ': good pace' : ': fluent') : '') + '</p></div>' +
    '<div class="stat"><div class="bar y"></div><div class="num">' + (pz == null ? '—' : pz) + (pz != null && ppz != null ? d('pz', pz).replace('pz', '') : '') + '</div><p>' + (pz == null ? 'pauses not measured (needs the microphone)' : 'pauses over a second' + (x.pauses.sec ? ', ' + x.pauses.sec + ' s in total' : '')) + '</p></div>' +
    (x.chunks ? '<div class="stat"><div class="bar r"></div><div class="num">' + x.chunks[0] + '/' + x.chunks[1] + '</div><p>chunks used</p></div>' : '') + '</div>';
};
T.thinking = label => '<div class="thinking" role="status"><i></i><span>' + esc(label || (T.inClaude ? 'Claude' : 'AI') + ' is reading your answer…') + '</span></div>';
T.copyText = async function (text) {
  try { await navigator.clipboard.writeText(text); T.toast('Copied'); return true; }
  catch (e) { T.modal('<h2 class="disp">Copy</h2><p>Select the text and copy it by hand:</p><textarea readonly class="big">' + esc(text) + '</textarea><div class="row end" style="margin-top:12px"><button class="btn" data-close>close</button></div>'); return false; }
};

/* v3 skip: can't listen / can't speak. info = {id, view, ref, title}; the task is put in the queue (T.defer) and then() leaves it. */
const DEFER = { listen: ['can\'t listen', 'headphones-off'], speak: ['can\'t speak', 'mic-off'] };
T.deferBtn = kind => '<button class="btn ghost sm defer" type="button" data-defer="' + kind + '" title="Skip without penalty: the task stays in Skipped">' +
  ((T.icoNames || []).indexOf(DEFER[kind][1]) >= 0 ? T.ico(DEFER[kind][1], 18) + ' ' : '') + DEFER[kind][0] + '</button>';
T.deferBind = function (root, kind, info, then) {
  const b = root.querySelector('[data-defer="' + kind + '"]'); if (!b || !info) return;
  b.addEventListener('click', () => {
    T.stopSpeak(); T.dictStop();
    const added = T.defer(Object.assign({}, info, { kind }));
    T.toast(added ? 'Skipped without penalty. It waits in Skipped.' : 'This task is already in Skipped.', 3200);
    const fn = then || info.then; if (fn) fn();
  });
};
/* what the microphone is doing, in words */
const micSay = s => s === 'starting' ? 'Starting the microphone…' : s === 'listening' ? 'Speak English. Tap again to finish.' : s === 'finishing' ? 'Processing the last words…' : '';
const sttErr = c => (T.sttError ? T.sttError(c) : 'Could not start the microphone.');
const quietReason = r => !r || r === 'switched' || r === 'stopped';

/* finish listening before the answer is read; false = a second tap while the last words are being recognised */
T.halt = async b => { if (b.halting) return false; b.halting = true; try { await b.stop(); } finally { b.halting = false; } return true; };

/* Speaking box: microphone (speech recognition in the app, or Claude's dictation), timer, live transcript,
   and the recording to listen to afterwards. */
/* v4: the time and the limit in fixed-width digits, the limit smaller, so the timer never wraps or jumps */
T.setTimerText = (tm, sec, limit) => { tm.innerHTML = '<b>' + T.fmtTime(sec) + '</b>' + (limit ? '<span class="lim"> / ' + T.fmtTime(limit) + '</span>' : ''); };
/* shown when a recording could not be recognised: it is kept, one tap tries it again */
const RERUN = '<button class="btn sm" type="button" data-rerun hidden style="justify-self:start">try again</button>';
/* few free recordings left: say so in time */
const leftSay = () => { const l = T.speech && !T.inClaude && T.speech.mode() === 'cloud' ? T.speech.left() : null; return l != null && l <= 20 ? 'Groq: ' + l + ' recordings left today.' : ''; };
T.speakBox = function (host, opts) {
  opts = opts || {};
  const el = document.createElement('div'); el.className = 'speakbox';
  el.innerHTML = '<div class="microw"><button class="mic" type="button" aria-label="Start speaking">' + T.icon.mic + '</button><div><div class="tm" aria-live="off">0:00</div><div class="hint st" role="status"></div></div></div>' + RERUN +
    '<div class="partial" aria-live="polite"></div><textarea class="' + (opts.big ? 'big' : '') + '" placeholder="' + esc(String(opts.placeholder || 'Your answer appears here. You can also type or correct it.').toLowerCase()) + '" aria-label="Your answer"></textarea>' +
    '<div class="row"><button class="btn ghost sm" type="button" data-me hidden>' + T.icon.play + ' listen to yourself</button>' + (opts.defer ? T.deferBtn('speak') : '') + '</div><p class="hint kb"></p>';
  host.appendChild(el);
  if (opts.defer) T.deferBind(el, 'speak', opts.defer);
  const mic = T.$('.mic', el), tm = T.$('.tm', el), st = T.$('.st', el), ta = T.$('textarea', el), part = T.$('.partial', el), kb = T.$('.kb', el), me = T.$('[data-me]', el);
  let sec = 0, timer = null, started = 0, typedAt = 0, limit = opts.limit || 0, on = null, audio = null;
  const tick = () => { sec = (Date.now() - started) / 1000 + base; T.setTimerText(tm, sec, limit); if (limit && sec >= limit) { stopTimer(); if (T.dictActiveFor(target)) T.dictStop(); if (opts.onLimit) opts.onLimit(); } };
  let base = 0, spoken = false; /* spoken = the time was measured by the voice: correcting the text later does not add to it */
  function startTimer() { if (timer) return; started = Date.now(); timer = setInterval(tick, 250); }
  function stopTimer() { if (!timer) return; clearInterval(timer); timer = null; base = sec; }
  const again = T.$('[data-rerun]', el);
  const target = {
    keeps: true,
    partial(t) { part.textContent = t; },
    final(t) { let v = ta.value; t = String(t); if (!v.trim()) t = t.replace(/^\s+/, ''); else if (!/\s$/.test(v) && !/^\s/.test(t)) t = ' ' + t; ta.value = v + t; part.textContent = ''; ta.dispatchEvent(new Event('input')); },
    state(s, reason) {
      const active = s === 'listening' || s === 'starting';
      if (active !== on) { on = active; mic.classList.toggle('on', active); mic.innerHTML = active ? T.icon.stop : T.icon.mic; mic.setAttribute('aria-label', active ? 'Stop' : 'Start speaking'); if (!active) mic.style.removeProperty('--lvl'); }
      mic.classList.toggle('busy', s === 'finishing');
      again.hidden = !(s === 'idle' && T.dictKept(target));
      st.textContent = micSay(s);
      if (s === 'listening') { spoken = true; startTimer(); me.hidden = true; }
      if (s === 'finishing') stopTimer();
      if (s === 'idle') {
        stopTimer(); part.textContent = '';
        if (!quietReason(reason)) st.textContent = sttErr(reason);
        const url = T.speech && T.speech.lastAudio ? T.speech.lastAudio() : ''; me.hidden = !url; me.dataset.url = url || '';
        refresh();
        if (opts.onStop) opts.onStop();
      }
    },
    error(code) { st.textContent = sttErr(code); refresh(); }
  };
  function refresh() {
    const can = T.canDictate();
    mic.hidden = !can;
    kb.textContent = can ? (T.speech && !T.inClaude && T.speech.mode() === 'local' ? 'Speech is recognised on this device. You can edit the text or type more.' : ['You can edit the text or type more.', leftSay()].filter(Boolean).join(' ')) : 'No microphone here: type your answer. The timer starts when you begin.';
    if (!can) st.textContent = '';
  }
  mic.addEventListener('click', () => { T.dictToggle(target); });
  again.addEventListener('click', () => T.dictRetry(target));
  me.addEventListener('click', () => {
    if (audio && !audio.paused) { audio.pause(); return; }
    const url = me.dataset.url; if (!url) return;
    T.stopSpeak(); if (T.speech) T.speech.coolMic(); audio = new Audio(url); audio.play().catch(() => T.toast('Could not play the recording.'));
  });
  ta.addEventListener('input', () => {
    if (!T.dictActiveFor(target)) { if (!timer && !spoken && !(limit && sec >= limit) && ta.value.trim()) startTimer(); typedAt = Date.now(); }
    if (opts.onInput) opts.onInput(ta.value);
  });
  T.viewOn('cap', refresh); T.viewOn('dict', () => { if (!T.canDictate()) refresh(); });
  /* v3 fluency: pauses of a second or more between words, from the microphone level (engines that report it) */
  const pz = { n: 0, sec: 0, ev: 0, quiet: 0, spoke: false };
  T.viewOn('sttlevel', v => {
    if (!on) return;
    mic.style.setProperty('--lvl', v.toFixed(2));
    const now = Date.now(); pz.ev++;
    if (v > 0.12) { if (pz.spoke && pz.quiet && now - pz.quiet >= 1000) { pz.n++; pz.sec += (now - pz.quiet) / 1000; } pz.spoke = true; pz.quiet = 0; }
    else if (pz.spoke && !pz.quiet) pz.quiet = now;
  });
  if (T.speech && T.speech.warm) T.speech.warm();
  refresh();
  return {
    el, ta,
    get text() { return ta.value.trim(); },
    set text(v) { ta.value = v; },
    get seconds() { if (timer) tick(); return Math.round(sec); },
    /* {n, sec} or null when the level was not measured (typed answer, browser engine) */
    get pauses() { return pz.ev >= 15 ? { n: pz.n, sec: Math.round(pz.sec) } : null; },
    stop() { stopTimer(); if (T.dictActiveFor(target)) return T.dictStop(); return Promise.resolve(); },
    reset(newLimit) { stopTimer(); sec = 0; base = 0; spoken = false; ta.value = ''; part.textContent = ''; me.hidden = again.hidden = true; if (T.dictKept(target)) T.speech.dropPending(); Object.assign(pz, { n: 0, sec: 0, ev: 0, quiet: 0, spoke: false }); if (newLimit != null) limit = newLimit; T.setTimerText(tm, 0, limit); },
    startTimer, stopTimer,
    focus() { ta.focus(); }
  };
};

/* Compact answer field with a microphone, for drills. */
T.answerBox = function (host, opts) {
  opts = opts || {};
  const el = document.createElement('div'); el.className = 'ansbox';
  el.innerHTML = '<div class="ansrow"><textarea rows="2" placeholder="' + esc(String(opts.placeholder || 'Say or type it in English').toLowerCase()) + '" aria-label="Your answer" autocomplete="off" autocapitalize="sentences" spellcheck="false"></textarea><button class="mic sm" type="button" aria-label="Speak">' + T.icon.mic + '</button></div><div class="partial" aria-live="polite"></div><p class="hint"></p>' + RERUN + (opts.defer ? '<div class="row" style="margin-top:6px">' + T.deferBtn('speak') + '</div>' : '');
  host.appendChild(el);
  if (opts.defer) T.deferBind(el, 'speak', opts.defer);
  const ta = T.$('textarea', el), mic = T.$('.mic', el), part = T.$('.partial', el), hint = T.$('.hint', el);
  let spoken = false, on = null;
  const again = T.$('[data-rerun]', el);
  const target = {
    keeps: true,
    partial(t) { part.textContent = t; },
    final(t) { t = String(t); const v = ta.value; if (!v.trim()) t = t.replace(/^\s+/, ''); else if (!/\s$/.test(v) && !/^\s/.test(t)) t = ' ' + t; ta.value = v + t; part.textContent = ''; spoken = true; if (opts.onSpoken) opts.onSpoken(ta.value); },
    state(s, reason) {
      const active = s === 'listening' || s === 'starting';
      if (active !== on) { on = active; mic.classList.toggle('on', active); mic.innerHTML = active ? T.icon.stop : T.icon.mic; mic.setAttribute('aria-label', active ? 'Stop' : 'Speak'); if (!active) mic.style.removeProperty('--lvl'); }
      mic.classList.toggle('busy', s === 'finishing');
      again.hidden = !(s === 'idle' && T.dictKept(target));
      if (s === 'starting' || s === 'listening' || s === 'finishing') hint.textContent = s === 'finishing' ? 'Processing…' : s === 'starting' ? 'Starting the microphone…' : 'Speak. Tap again to finish.';
      if (s === 'idle') { part.textContent = ''; hint.textContent = quietReason(reason) ? leftSay() : sttErr(reason); }
    },
    error(code) { hint.textContent = sttErr(code); refresh(); }
  };
  function refresh() {
    const can = T.canDictate(); mic.hidden = !can;
  }
  mic.addEventListener('click', () => T.dictToggle(target));
  again.addEventListener('click', () => T.dictRetry(target));
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (opts.onEnter) opts.onEnter(); } });
  T.viewOn('cap', refresh); T.viewOn('dict', refresh);
  T.viewOn('sttlevel', v => { if (on) mic.style.setProperty('--lvl', v.toFixed(2)); });
  if (T.speech && T.speech.warm) T.speech.warm();
  refresh();
  if (opts.autofocus !== false && !window.matchMedia('(pointer:coarse)').matches) setTimeout(() => ta.focus({ preventScroll: true }), 30);
  return {
    el, ta,
    get text() { return ta.value.trim(); },
    set text(v) { ta.value = v; spoken = false; },
    get spoken() { return spoken; },
    stop() { if (T.dictActiveFor(target)) return T.dictStop(); return Promise.resolve(); },
    focus() { ta.focus(); },
    lock(v) { ta.readOnly = !!v; mic.disabled = !!v; if (v && T.dictActiveFor(target)) T.dictStop(); }
  };
};

/* ---------- shell & router ---------- */
let current = null, viewHandlers = [];
T.viewOn = (e, f) => { T.on(e, f); viewHandlers.push([e, f]); };
T.go = name => { if (location.hash === '#' + name) render(); else location.hash = name; };
T.start = (name, intent) => { T.intent = intent || null; T.go(name); };
T.takeIntent = () => { const x = T.intent; T.intent = null; return x || {}; };
function badge(id) {
  const n = id === 'review' ? T.due().length : id === 'mistakes' && T.mistakesDue ? T.mistakesDue().length : id === 'skipped' && T.deferred ? T.deferred().length : 0;
  return n ? '<span class="badge">' + n + '</span>' : '';
}
/* the menu: one sheet of colour per group with its object; the same list stands on the left on wide screens */
function navHTML(cls) {
  let h = '<nav class="' + cls + '" aria-label="All sections">', g = null;
  T.navItems.forEach(n => {
    if (n[3] === 'home' && cls === 'snav') return;
    if (n[3] !== g) { if (g !== null) h += '</ul></section>'; g = n[3]; h += '<section class="grp" data-g="' + g + '">' + T.menuArt(g) + '<h2>' + esc(T.navGroups[g]) + '</h2><ul>'; }
    h += '<li><a href="#' + n[0] + '" data-v="' + n[0] + '"><span>' + esc(n[1].toLowerCase()) + '</span>' + badge(n[0]) + '</a></li>';
  });
  return h + '</ul></section></nav>';
}
const tabsHTML = () => T.tabItems.map(t => '<a href="#' + t[0] + '" data-v="' + t[0] + '">' + T.tabIcon(t[0]) + '<span>' + esc(t[1]) + '</span>' + badge(t[0]) + '</a>').join('');
function openSheet(v) {
  const s = T.$('#sheet'); if (!s) return;
  s.classList.toggle('open', v); document.body.classList.toggle('noscroll', v);
  s.setAttribute('aria-hidden', String(!v)); s.inert = !v;
  const b = T.$('#menuBtn'); if (b) b.setAttribute('aria-expanded', String(v));
  if (v) { const c = T.$('#sheetClose'); if (c) c.focus({ preventScroll: true }); }
}
T.openMenu = () => openSheet(true);
const brand = '<a class="brand" href="#today" aria-label="Take the Floor: today"><b>take the floor</b></a>';
T.shell = function () {
  document.body.innerHTML = '<div class="app"><aside class="rail">' + brand + '<div class="navwrap"></div></aside>' +
    '<div class="col"><header class="topbar">' + brand + '<button class="tbbtn" type="button" id="menuBtn" aria-label="Menu" aria-expanded="false" aria-controls="sheet">' + T.ico('menu', 26) + '</button></header>' +
    '<main id="main" tabindex="-1"></main></div></div>' +
    '<nav class="tabbar" aria-label="Main sections"></nav>' +
    '<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true"><div class="sheethead"><b class="disp">menu</b><button class="tbbtn" type="button" id="sheetClose" aria-label="Close menu">' + T.ico('close', 26) + '</button></div><div class="sheetnav"></div></div>';
  T.$('#sheet').inert = true;
  /* v4.2: tap any English word in the content to translate it (same popup as in the reader) */
  const NO_TR = 'button,input,textarea,select,a,label,summary,.opt,[data-no-tr],[contenteditable],.wpop,.modal,.stepbar,.contbar,.grades,.wflip,[role=button]';
  T.$('#main').addEventListener('click', e => {
    if (!T.wordAt || !T.wordPop || e.defaultPrevented) return;
    if (e.target.closest && e.target.closest(NO_TR)) return;
    if (Date.now() - T.wordPopAt() < 80) return;
    const sel = window.getSelection && String(window.getSelection()); if (sel && sel.trim()) return;
    const w = T.wordAt(e.clientX, e.clientY), rs = T.wordRects();
    if (!w || !/[A-Za-z]{2,}/.test(w) || !rs) return;
    let hit = false; for (const r of rs) if (e.clientX >= r.left - 4 && e.clientX <= r.right + 4 && e.clientY >= r.top - 4 && e.clientY <= r.bottom + 4) hit = true;
    if (!hit) return;
    const r0 = rs[0]; T.wordPop(w, { left: r0.left, top: r0.top, right: r0.right, bottom: r0.bottom });
  });
  /* close on outside tap or scroll */
  document.addEventListener('click', e => { if (T.$('.wpop') && !e.target.closest('.wpop') && Date.now() - T.wordPopAt() > 80 && !(e.target.closest('#main') && T.wordAt && /[A-Za-z]{2,}/.test(T.wordAt(e.clientX, e.clientY) || ''))) T.closeWordPop(); }, true);
  window.addEventListener('scroll', () => { if (T.$('.wpop') && Date.now() - T.wordPopAt() > 400) T.closeWordPop(); }, { passive: true });
  T.$('#menuBtn').addEventListener('click', () => openSheet(true));
  T.$('#sheetClose').addEventListener('click', () => openSheet(false));
  /* a menu link: the sheet fades away over the new screen, no slide underneath it */
  T.$('#sheet').addEventListener('click', e => { if (e.target.closest('a')) { swiped = true; openSheet(false); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && T.$('#sheet.open')) openSheet(false); });
  /* the bottom bar steps aside while the keyboard is open */
  const isField = el => el && el.matches && el.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]),select,[contenteditable=true]');
  document.addEventListener('focusin', e => { if (isField(e.target)) document.body.classList.add('kb'); });
  document.addEventListener('focusout', () => setTimeout(() => { if (!isField(document.activeElement)) document.body.classList.remove('kb'); }, 80));
  updateChrome();
  T.on('state', updateChromeSoon); T.on('sync', updateChrome);
  window.addEventListener('hashchange', navigate);
  swipeBack();
  lastName = currentName(); lastDepth = depth();
  render();
};

/* ---------- motion between screens ----------
   main tabs: a quick cross-fade; going deeper: the new screen slides in from the right on a spring curve;
   going back: it slides out to the right. Only transform and opacity, nothing runs with reduced motion. */
let lastName = null, lastDepth = 0, swiped = false, activeVT = null;
function depth() { const h = (location.hash || '').replace(/^#/, ''); const n = currentName(); return T.isTab(n) && !/\//.test(h) ? 0 : /\//.test(h) ? 2 : 1; }
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function navigate() {
  const d = depth(), dir = swiped ? 'none' : d > lastDepth ? 'push' : d < lastDepth ? 'pop' : 'fade';
  swiped = false; lastDepth = d; lastName = currentName();
  /* tabs switch instantly, like iOS tab bars; only going deeper or back slides */
  if (dir === 'none' || dir === 'fade' || calm() || !document.startViewTransition) { if (activeVT) activeVT.skipTransition(); render(); return; }
  if (activeVT) activeVT.skipTransition();
  document.documentElement.dataset.nav = dir;
  try {
    const vt = activeVT = document.startViewTransition(render);
    vt.finished.finally(() => { if (activeVT === vt) { activeVT = null; delete document.documentElement.dataset.nav; } });
  } catch (e) { delete document.documentElement.dataset.nav; render(); }
}
/* a tap during a slide finishes it at once, so the tap reaches the new screen instead of being lost */
document.addEventListener('pointerdown', () => { if (activeVT) activeVT.skipTransition(); }, true);
/* swipe from the left edge goes back, the screen follows the finger (installed app only: Safari has its own) */
function swipeBack() {
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  /* in Safari the browser animates its own back swipe: don't add a second slide on top */
  if (!standalone) { window.addEventListener('popstate', () => { if (navigator.maxTouchPoints > 0) swiped = true; }); return; }
  let x0 = 0, y0 = 0, t0 = 0, on = false, dx = 0;
  const col = () => T.$('.col');
  document.addEventListener('touchstart', e => {
    const t = e.touches[0]; on = t.clientX < 24 && depth() > 0 && !T.$('#sheet.open') && !T.$('.modal');
    if (!on) return; x0 = t.clientX; y0 = t.clientY; t0 = performance.now(); dx = 0;
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!on) return; const t = e.touches[0]; dx = Math.max(0, t.clientX - x0);
    if (Math.abs(t.clientY - y0) > 40 && dx < 20) { on = false; col().style.transform = ''; return; }
    col().style.transition = 'none'; col().style.transform = 'translateX(' + dx + 'px)';
  }, { passive: true });
  const end = cancel => {
    if (!on) return; on = false;
    const c = col(), v = dx / Math.max(1, performance.now() - t0), go = !cancel && (dx > innerWidth * 0.33 || v > 0.6);
    /* hand the finger's speed to the release: a fast flick finishes faster */
    const rest = go ? innerWidth - dx : dx, dur = Math.min(0.42, Math.max(0.2, rest / Math.max(v * 1000, 900)));
    c.style.transition = 'transform ' + dur.toFixed(2) + 's cubic-bezier(.32,.72,0,1)';
    if (go) {
      c.style.transform = 'translateX(100%)';
      let done = false;
      const fin = () => { if (done) return; done = true; swiped = true; c.style.transition = 'none'; c.style.transform = ''; history.back(); };
      c.addEventListener('transitionend', fin, { once: true }); setTimeout(fin, dur * 1000 + 80);
    } else c.style.transform = '';
  };
  document.addEventListener('touchend', () => end(false));
  document.addEventListener('touchcancel', () => end(true));
}
let chromeT = null, chromeHTML = {};
function updateChromeSoon() { clearTimeout(chromeT); chromeT = setTimeout(updateChrome, 300); }
/* rewrite the menus only when something in them changed: no flicker on every state save */
function put(el, key, html) { if (el && chromeHTML[key] !== html) { chromeHTML[key] = html; el.innerHTML = html; return true; } return false; }
function updateChrome() {
  let ch = false;
  ch = put(T.$('.rail .navwrap'), 'rail', navHTML('nav')) || ch;
  ch = put(T.$('.sheetnav'), 'sheet', navHTML('snav')) || ch;
  ch = put(T.$('.tabbar'), 'tabs', tabsHTML()) || ch;
  if (ch) markNav();
}
function markNav() { const v = currentName(); T.$$('.nav a, .tabbar a, .snav a').forEach(a => { if (a.dataset.v === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
function currentName() { const h = (location.hash || '').replace(/^#/, '').split(/[^a-z0-9-]/)[0]; return T.views[h] ? h : 'today'; }
function render() {
  const name = currentName(); const v = T.views[name];
  if (current && current.leave) { try { current.leave(); } catch (e) { console.error(e); } }
  T.stopSpeak(); T.dictStop();
  viewHandlers.forEach(h => T.off(h[0], h[1])); viewHandlers = []; T.keyFn = null; T.strandNow = null;
  if (T.$('#sheet.open')) openSheet(false);
  T.$$('.modal').forEach(m => m.remove());
  const main = T.$('#main'); main.innerHTML = '';
  current = v; document.body.dataset.cov = T.coverOf(name);
  const bar = document.querySelector('meta[name=theme-color]'); if (bar) bar.content = { red: '#C8352A', blue: '#1E4FA3', yellow: '#E9B32A', ink: '#151413', sand: '#EADDC2' }[document.body.dataset.cov];
  try { v.render(main); } catch (e) { console.error(e); main.innerHTML = '<div class="note r">Something went wrong. Reload the page.</div>'; }
  /* v4.2: the home is exactly one screen and cannot scroll (phones only; CSS decides) */
  document.body.classList.toggle('home-lock', name === 'today' && !!document.querySelector('main .home'));
  if (T.afterRender) { try { T.afterRender(name); } catch (e) { console.error(e); } }
  markNav(); window.scrollTo(0, 0);
  const t = T.navItems.find(n => n[0] === name); document.title = 'Take the Floor' + (t && name !== 'today' ? ' · ' + t[1] : '');
}
T.rerender = render;
})();
