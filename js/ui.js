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
/* the bottom bar: five sections, [the first screen, name, its group in the menu]. On any screen of a group its icon is lit; the group «you» has only the menu.
   «speaking» is the list of everything you do aloud (js/v-speak.js); the cards are a tab inside «words» (T.wordTabs) */
T.tabItems = [['today', 'today', 'home'], ['speaking', 'speak', 'speak'], ['grammar', 'grammar', 'practice'], ['words', 'words', 'vocab'], ['texts', 'read', 'read']];
/* screens that are in no group but belong to one */
const HOME_OF = { speaking: 'speak', summary: 'home', unit: 'home' };
T.groupOf = name => HOME_OF[name] || (T.navItems.find(n => n[0] === name) || [])[3] || '';
T.tabOf = name => (T.tabItems.find(t => t[2] === T.groupOf(name)) || [])[0] || '';
T.isTab = name => name === 'cards' || T.tabItems.some(t => t[0] === name);
/* ordinary spelling for a name that is kept in small letters: a step of the plan, a type of task. Small letters stay on posters, in the menu and in the bottom bar */
T.cap1 = s => { s = String(s == null ? '' : s); return s.charAt(0).toUpperCase() + s.slice(1); };
T.label = s => T.cap1(String(s == null ? '' : s).replace(/\b(ai|ielts|english|russian|uk|us|un|eu)\b/gi, w => ({ english: 'English', russian: 'Russian' })[w.toLowerCase()] || w.toUpperCase()).replace(/\b([abc][12]\+?)(?![a-z0-9])/gi, w => w.toUpperCase()).replace(/(^|\s)i(?=\s|$)/g, '$1I'));
T.views = {};

/* ---------- icons ---------- */
T.icon = {
  /* the same microphone as in the menu */
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="12.5" rx="4" fill="currentColor"/><path d="M4.8 11a7.2 7.2 0 0 0 14.4 0" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="10.9" y="18" width="2.2" height="3" fill="currentColor"/><rect x="7" y="20.4" width="10" height="2.2" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 3l16 9-16 9z" fill="currentColor"/></svg>',
  up: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.8"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="2.6"/></svg>',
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
const COVER = { today: 'blue', speaking: 'red', grammar: 'blue', texts: 'ink', summary: 'sand', unit: 'sand' }, GROUP_COVER = { speak: 'red', practice: 'blue', vocab: 'yellow', read: 'ink', you: 'sand' };
T.coverOf = name => COVER[name] || GROUP_COVER[(T.navItems.find(n => n[0] === name) || [])[3]] || 'ink';
const wide = window.matchMedia('(min-width:640px)'), mouse = window.matchMedia('(hover:hover) and (pointer:fine)');
/* the next thing to press gets the focus (for the keyboard and the screen reader; the keyboard of a phone goes away), without a ring where there is only a finger */
T.aim = el => { if (el) el.focus({ preventScroll: true, focusVisible: mouse.matches }); };
/* a message at the top edge, one at a time: it stays as long as it takes to read it, and it waits while the app is not on the screen; act: { label, fn }, a way to undo */
T.toast = function (msg, act) {
  const el = document.createElement('div'), far = -20, gone = () => T.motion.hide(el, far), time = (act ? 4500 : 2200) + msg.length * 45; el.className = 'toast'; el.textContent = T.cap1(msg);
  if (act) { const b = document.createElement('button'); b.type = 'button'; b.className = 'lnk inv'; b.textContent = T.cap1(act.label); b.addEventListener('click', () => { gone(); act.fn(); }); el.appendChild(b); }
  T.$$('.toast').forEach(t => T.motion.hide(t, far));
  (T.$('.notes') || document.body).appendChild(el); T.motion.show(el, far);
  const leave = () => { if (document.hidden) document.addEventListener('visibilitychange', () => setTimeout(leave, 1500), { once: true }); else gone(); }; setTimeout(leave, time);
};
/* words that were said but not handed in are not lost with the screen, nor with an app that the phone has closed in the background:
   T.unsaid = () => ({ view, intent }) or nothing, set while there is an answer in the works; a message offers the way back to it */
const UNSAID = 'take-the-floor.unsaid', offer = w => { if (w && T.views[w.view]) setTimeout(() => T.toast('Your answer is kept.', { label: 'Back to it', fn: () => T.start(w.view, w.intent) }), 600); };
T.leave = () => { const u = T.unsaid; T.unsaid = null; offer(u && u()); };
document.addEventListener('visibilitychange', () => {
  try { const w = document.hidden && T.unsaid && T.unsaid(); if (w) localStorage.setItem(UNSAID, JSON.stringify(w)); else localStorage.removeItem(UNSAID); } catch (e) { /* private mode */ }
});
const unsaidBefore = () => { try { const w = JSON.parse(localStorage.getItem(UNSAID)); localStorage.removeItem(UNSAID); offer(w); } catch (e) { /* private mode */ } };
/* a dialog: on phones a sheet at the bottom edge that can be pulled down, on wide screens a card in the middle.
   .modal is on it only while it is open: a dialog that is leaving no longer counts and no longer catches taps */
T.modal = function (html, bind) {
  const m = document.createElement('div'), before = document.activeElement, app = T.$('.app'), M = T.motion; m.className = 'dlg modal';
  m.innerHTML = '<i class="veil"></i><div class="box" role="dialog" aria-modal="true" tabindex="-1">' + (wide.matches ? '' : '<i class="grab"></i>') + html + '</div>';
  const veil = m.firstChild, box = m.lastChild, still = T.calm() || wide.matches, title = T.$('h2,.kicker', box); if (title) box.setAttribute('aria-label', title.textContent);
  const shade = (a, b, done) => M.play(veil, p => ({ opacity: a + (b - a) * p }), 'snap', { done });
  const card = p => ({ opacity: p, transform: T.calm() ? 'none' : 'scale(' + (.96 + .04 * p).toFixed(4) + ')' });
  let y = 0;
  const close = v => {
    if (!m.classList.contains('modal')) return;
    m.classList.remove('modal'); m.inert = true; document.removeEventListener('keydown', onKey);
    if (!T.$('.modal')) app.inert = false;
    if (before && before.isConnected && before !== document.body) T.aim(before);
    const now = +getComputedStyle(veil).opacity; veil.style.opacity = '';
    if (still) { const k = +getComputedStyle(box).opacity; M.play(box, p => card(k * (1 - p)), 'snap'); } else { const at = M.where(box); M.slide(box, 'Y', at.at || y, box.offsetHeight + 40, 'snap', { v: typeof v === 'number' ? v : at.v }); }
    shade(now, 0, () => m.remove());
  };
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  m.close = close; m.addEventListener('click', e => { if (e.target === m || e.target === veil || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(m); app.inert = true; if (bind) bind(box, close);
  if (!m.isConnected || !m.classList.contains('modal')) return close;
  shade(0, 1); if (still) M.play(box, card, 'page'); else M.slide(box, 'Y', box.offsetHeight + 40, 0, 'page');
  /* the sheet goes with the finger; let go, it falls or comes back depending on where the throw would end */
  let from = 0;
  if (!wide.matches) T.drag(box, {
    axis: 'y', start: e => box.scrollTop <= 0 && !e.target.closest('textarea,input,select'), when: d => d > 0,
    grab() { from = M.stop(box); },
    move(d) { y = from + d; if (y < 0) y = -M.rubber(-y, box.offsetHeight); box.style.transform = 'translateY(' + y + 'px)'; veil.style.opacity = Math.max(0, 1 - Math.max(0, y) / box.offsetHeight); },
    end(d, v) { box.style.transform = ''; if (y + M.rest(v) > box.offsetHeight / 2) return close(v); const o = +veil.style.opacity || 1; veil.style.opacity = ''; shade(o, 1); M.slide(box, 'Y', y, 0, 'toss', { v }); y = 0; }
  });
  T.aim(box.querySelector('input,textarea') || box);
  return close;
};
T.sayIcon = (text, what) => T.canSpeak() ? '<button class="btn ghost icon" data-say="' + esc(text) + '" type="button" aria-label="' + esc(what || 'Listen') + ': ' + esc(text) + '">' + T.icon.play + '</button>' : '';
T.sayBtn = (text, label) => T.canSpeak() ? '<button class="btn ghost sm" data-say="' + esc(text) + '" type="button">' + T.icon.play + (label ? ' ' + esc(T.cap1(label)) : ' Listen') + '</button>' : '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]'); if (!b) return;
  e.preventDefault(); T.speak(b.getAttribute('data-say'), b.dataset.rate ? { rate: +b.dataset.rate } : null);
});
/* one keyboard handler per screen: views set T.keyFn, the router clears it */
document.addEventListener('keydown', e => {
  if (!T.keyFn || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal')) return;
  const f = e.target.closest && e.target.closest('textarea,input,select');
  if (f && !f.readOnly) return;
  /* Enter presses the key that has the keyboard focus */
  if (e.key === 'Enter' && e.target.matches('button:focus-visible,a:focus-visible')) return;
  T.keyFn(e);
});
/* grade buttons for spaced repetition */
T.gradeRow = function (card, sug) {
  const c = card || { ivl: 0, reps: 0, ease: 2.5 };
  return '<div class="grades" role="group" aria-label="How easy was it to recall?">' + [[1, 'Again', 'forgot'], [2, 'Hard', 'with effort'], [3, 'Good', 'recalled'], [4, 'Easy', 'easy']].map(g =>
    '<button type="button" class="g' + g[0] + (g[0] === sug ? ' sug' : '') + '" data-g="' + g[0] + '" title="' + g[2] + ' · key ' + g[0] + '">' + g[1] + '<small>' + T.ivlLabel(T.previewIvl(c, g[0])) + '</small></button>').join('') + '</div>';
};
T.thinking = label => '<div class="thinking" role="status"><i></i><span>' + esc(label || (T.inClaude ? 'Claude' : 'AI') + ' is reading your answer…') + '</span></div>';
T.copyText = async function (text) {
  try { await navigator.clipboard.writeText(text); T.toast('Copied'); return true; }
  catch (e) { T.modal('<h2 class="disp">Copy</h2><p>Select the text and copy it by hand:</p><textarea readonly class="big" aria-label="Text to copy">' + esc(text) + '</textarea><div class="row end" style="margin-top:12px"><button class="btn" data-close>Close</button></div>'); return false; }
};

/* v3 skip: can't listen / can't speak. info = {id, view, ref, title}; the task is put in the queue (T.defer) and then() leaves it. */
const DEFER = { listen: ['Can\'t listen', 'headphones-off'], speak: ['Can\'t speak', 'mic-off'] };
T.deferBtn = kind => '<button class="lnk defer" type="button" data-defer="' + kind + '" title="Skip without penalty: the task stays in Skipped">' +
  ((T.icoNames || []).indexOf(DEFER[kind][1]) >= 0 ? T.ico(DEFER[kind][1], 18) + ' ' : '') + DEFER[kind][0] + '</button>';
T.deferBind = function (root, kind, info, then) {
  const b = root.querySelector('[data-defer="' + kind + '"]'); if (!b || !info) return;
  b.addEventListener('click', () => {
    T.stopSpeak(); T.dictStop();
    const added = T.defer(Object.assign({}, info, { kind }));
    T.toast(added ? 'Skipped without penalty. It waits in Skipped.' : 'This task is already in Skipped.');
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
const RERUN = '<button class="btn sm" type="button" data-rerun hidden style="justify-self:start">Try again</button>';
/* few free recordings left: say so in time */
const leftSay = () => { const l = T.speech && !T.inClaude && T.speech.mode() === 'cloud' ? T.speech.left() : null; return l != null && l <= 20 ? 'Groq: ' + T.count(l, 'recording') + ' left today.' : ''; };
/* recognised words go to the end of the field; its last line and the key under it stay in view */
const follow = ta => { ta.scrollTop = ta.scrollHeight; const s = ta.closest('.stage'); T.see(s && T.$('#acts', s)); };
const hear = (ta, part, t) => { const v = ta.value; t = String(t); if (!v.trim()) t = t.replace(/^\s+/, ''); else if (!/\s$/.test(v) && !/^\s/.test(t)) t = ' ' + t; ta.value = v + t; part.textContent = ''; follow(ta); };
T.speakBox = function (host, opts) {
  opts = opts || {};
  const el = document.createElement('div'); el.className = 'speakbox';
  el.innerHTML = '<div class="microw"><button class="mic" type="button" aria-label="Start speaking">' + T.icon.mic + '</button><div><div class="tm" aria-live="off">0:00</div><div class="hint st" role="status"></div></div></div>' + RERUN +
    '<div class="partial" aria-live="polite"></div><textarea placeholder="' + esc(String(opts.placeholder || 'Your words appear here, you can edit them')) + '" aria-label="Your answer"></textarea>' +
    '<div class="row links"><button class="lnk" type="button" data-me hidden>' + T.icon.play + ' Listen to yourself</button>' + (opts.again ? '<button class="lnk" type="button" data-again hidden>Start over</button>' : '') + (opts.defer ? T.deferBtn('speak') : '') + '</div><p class="hint kb"></p>';
  host.appendChild(el);
  if (opts.defer) T.deferBind(el, 'speak', opts.defer);
  const mic = T.$('.mic', el), tm = T.$('.tm', el), st = T.$('.st', el), ta = T.$('textarea', el), part = T.$('.partial', el), kb = T.$('.kb', el), me = T.$('[data-me]', el), over = T.$('[data-again]', el), skip = T.$('.defer', el);
  let sec = 0, timer = null, started = 0, limit = opts.limit || 0, on = null, audio = null;
  const tick = () => { sec = (Date.now() - started) / 1000 + base; T.setTimerText(tm, sec, limit); if (limit && sec >= limit) { stopTimer(); if (T.dictActiveFor(target)) T.dictStop(); if (opts.onLimit) opts.onLimit(); } };
  let base = 0, spoken = false; /* spoken = the time was measured by the voice: correcting the text later does not add to it */
  function startTimer() { if (timer) return; started = Date.now(); timer = setInterval(tick, 250); }
  function stopTimer() { if (!timer) return; clearInterval(timer); timer = null; base = sec; }
  const again = T.$('[data-rerun]', el);
  const target = {
    keeps: true,
    partial(t) { part.textContent = t; follow(ta); },
    final(t) { hear(ta, part, t); ta.dispatchEvent(new Event('input')); },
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
    kb.textContent = can ? (T.speech && !T.inClaude && T.speech.mode() === 'local' ? 'Speech is recognised on this device.' : leftSay()) : 'No microphone here: type your answer. The timer starts when you begin.';
    if (!can) st.textContent = '';
    links();
  }
  /* «start over» comes with the first words, «can't speak» goes with them */
  function links() { const some = !!ta.value.trim() || sec > 0; if (over) over.hidden = !some; if (skip) skip.hidden = some; }
  mic.addEventListener('click', () => { T.dictToggle(target); });
  again.addEventListener('click', () => T.dictRetry(target));
  if (over) over.addEventListener('click', () => { api.stop(); api.reset(); links(); if (opts.onInput) opts.onInput(''); });
  me.addEventListener('click', () => {
    if (audio && !audio.paused) { audio.pause(); return; }
    const url = me.dataset.url; if (!url) return;
    T.stopSpeak(); if (T.speech) T.speech.coolMic(); audio = new Audio(url); audio.play().catch(() => T.toast('Could not play the recording.'));
  });
  ta.addEventListener('input', () => {
    if (!T.dictActiveFor(target)) { if (!timer && !spoken && !(limit && sec >= limit) && ta.value.trim()) startTimer(); }
    links(); if (opts.onInput) opts.onInput(ta.value);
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
  T.setTimerText(tm, 0, limit); refresh();
  const api = {
    el, ta,
    get text() { return ta.value.trim(); },
    set text(v) { ta.value = v; },
    get seconds() { if (timer) tick(); return Math.round(sec); },
    /* {n, sec} or null when the level was not measured (typed answer, browser engine) */
    get pauses() { return pz.ev >= 15 ? { n: pz.n, sec: Math.round(pz.sec) } : null; },
    stop() { stopTimer(); if (T.dictActiveFor(target)) return T.dictStop(); return Promise.resolve(); },
    reset(newLimit) { stopTimer(); sec = 0; base = 0; spoken = false; ta.value = ''; part.textContent = ''; me.hidden = again.hidden = true; if (T.dictKept(target)) T.speech.dropPending(); Object.assign(pz, { n: 0, sec: 0, ev: 0, quiet: 0, spoke: false }); if (newLimit != null) limit = newLimit; T.setTimerText(tm, 0, limit); },
    startTimer, stopTimer,
    /* listen at once: the button that led here was already the wish to speak */
    start() { if (T.canDictate() && !T.dictActiveFor(target)) T.dictToggle(target); },
    focus() { ta.focus(); }
  };
  /* an answer that was left halfway: { text, sec } */
  if (opts.had) { ta.value = opts.had.text; base = sec = opts.had.sec; spoken = true; T.setTimerText(tm, sec, limit); links(); if (opts.onInput) opts.onInput(ta.value); }
  return api;
};

/* Compact answer field with a microphone, for drills. */
T.answerBox = function (host, opts) {
  opts = opts || {};
  const el = document.createElement('div'); el.className = 'ansbox';
  el.innerHTML = '<div class="ansrow"><textarea rows="2" placeholder="' + esc(String(opts.placeholder || 'Say or type it in English')) + '" aria-label="Your answer" autocomplete="off" autocapitalize="sentences" spellcheck="false"></textarea><button class="mic sm" type="button" aria-label="Speak">' + T.icon.mic + '</button></div><div class="partial" aria-live="polite"></div><p class="hint"></p>' + RERUN + (opts.defer ? '<div class="row" style="margin-top:6px">' + T.deferBtn('speak') + '</div>' : '');
  host.appendChild(el);
  if (opts.defer) T.deferBind(el, 'speak', opts.defer);
  const ta = T.$('textarea', el), mic = T.$('.mic', el), part = T.$('.partial', el), hint = T.$('.hint', el);
  let spoken = false, hand = false, on = null;
  const again = T.$('[data-rerun]', el);
  const target = {
    keeps: true,
    partial(t) { part.textContent = t; follow(ta); },
    final(t) { hear(ta, part, t); spoken = true; hand = false; if (opts.onSpoken) opts.onSpoken(ta.value); },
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
  ta.addEventListener('input', () => { hand = true; });
  T.viewOn('cap', refresh); T.viewOn('dict', refresh);
  T.viewOn('sttlevel', v => { if (on) mic.style.setProperty('--lvl', v.toFixed(2)); });
  if (T.speech && T.speech.warm) T.speech.warm();
  refresh();
  if (opts.autofocus !== false && !T.finger()) setTimeout(() => ta.focus({ preventScroll: true }), 30);
  return {
    el, ta,
    get text() { return ta.value.trim(); },
    set text(v) { ta.value = v; spoken = false; },
    get spoken() { return spoken; },
    stop() { if (T.dictActiveFor(target)) return T.dictStop(); return Promise.resolve(); },
    /* who has said the answer will say it again: the keyboard of the phone does not come up */
    focus() { if (!spoken || hand || !T.finger()) ta.focus(); },
    lock(v) { ta.readOnly = !!v; mic.disabled = !!v; if (v && T.dictActiveFor(target)) T.dictStop(); }
  };
};

/* ---------- shell & router ---------- */
let current = null, viewHandlers = [];
T.viewOn = (e, f) => { T.on(e, f); viewHandlers.push([e, f]); };
/* the live screen: .page holds its own top bar, the bar of a session and #main. While screens change, a still picture of the old one lies beside it (js/motion.js) */
const page = () => T.$('.page');
/* a state that changes how the screen and the things around it look: home-lock, docked (the main button stands at the foot), insess, hascont, kb */
T.state = (name, on) => [document.documentElement, document.body, page()].forEach(e => e.classList.toggle(name, !!on));
function badge(id) {
  const n = id === 'review' ? T.reviewToday() : id === 'mistakes' && T.mistakesDue ? T.mistakesDue().length : id === 'skipped' && T.deferred ? T.deferred().length : 0;
  return n ? '<span class="badge">' + n + '</span>' : '';
}
/* the menu: one sheet of colour per group with its object; the same list stands on the left on wide screens */
function navHTML(cls) {
  let h = '<nav class="' + cls + '" aria-label="All sections">', g = null;
  T.navItems.forEach(n => {
    if (n[3] === 'home' && cls === 'snav') return;
    if (n[3] !== g) { if (g !== null) h += '</ul></section>'; g = n[3]; h += '<section class="grp" data-g="' + g + '">' + T.menuArt(g) + (T.navGroups[g] ? '<h2>' + esc(T.navGroups[g]) + '</h2>' : '') + '<ul>'; }
    h += '<li><a href="#' + n[0] + '" data-v="' + n[0] + '"><span>' + esc(n[1].toLowerCase()) + '</span>' + badge(n[0]) + '</a></li>';
  });
  return h + '</ul></section></nav>';
}
const tabsHTML = () => T.tabItems.map(t => '<a href="#' + t[0] + '" data-v="' + t[0] + '">' + T.tabIcon(t[0]) + '<span>' + esc(t[1]) + '</span>' + badge(t[0]) + '</a>').join('');
/* the menu opens like a fan: all the sheets start at the bottom edge and part on the way up, each to its own place; they leave together the same way */
function openSheet(v) {
  const s = T.$('#sheet'), b = T.$('#menuBtn'), M = T.motion; if (!s || s.classList.contains('open') === v) return;
  const moving = s.classList.contains('leaving'), papers = T.$$('.grp', s), top = T.$$('.veil,.sheethead', s), o = moving ? +getComputedStyle(top[0]).opacity : v ? 0 : +getComputedStyle(top[0]).opacity;
  s.classList.toggle('open', v); s.classList.toggle('leaving', !v); s.inert = !v; s.setAttribute('aria-hidden', String(!v));
  document.body.classList.toggle('noscroll', v); b.setAttribute('aria-expanded', String(v));
  if (v && !moving) s.scrollTop = 0;
  const end = () => s.classList.remove('leaving'), H = window.innerHeight;
  /* «menu» stands where the name of the app is: one is gone before the other comes */
  top.forEach((e, i) => M.play(e, p => ({ opacity: o + ((v ? 1 : 0) - o) * p }), i && !v ? [.1, 1] : 'snap', { delay: i ? (v && !moving ? 150 : 0) : v ? 0 : 30, keep: !v, done: v || i ? null : () => { end(); top.forEach(t => t.getAnimations().forEach(a => a.cancel())); } }));
  if (!T.calm()) papers.forEach(g => {
    const now = M.where(g), far = Math.max(60, H - (g.getBoundingClientRect().top - now.at));
    if (v) M.slide(g, 'Y', moving ? now.at : far, 0, 'page', { v: now.v }); else M.slide(g, 'Y', now.at, far, [.36, 1], { v: now.v });
  });
  T.aim(v ? T.$('#sheetClose') : b);
}
T.openMenu = () => openSheet(true);
const brand = '<a class="brand" href="#today" aria-label="Take the Floor: today"><b>take the floor</b></a>';
T.shell = function () {
  document.body.innerHTML = '<div class="app"><aside class="rail">' + brand + '<div class="navwrap"></div></aside>' +
    '<div class="col"><div class="page"><header class="topbar">' + brand + '<span class="tbname" aria-hidden="true"></span><button class="tbbtn" type="button" id="menuBtn" aria-label="Menu" aria-expanded="false" aria-controls="sheet">' + T.ico('menu', 26) + '</button></header>' +
    '<main id="main" tabindex="-1"></main></div></div></div>' +
    '<i class="edge"></i><nav class="tabbar" aria-label="Main sections"></nav>' +
    '<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true"><i class="veil"></i><div class="sheethead"><b class="disp">menu</b><button class="tbbtn" type="button" id="sheetClose" aria-label="Close menu">' + T.ico('close', 26) + '</button></div><div class="sheetnav"></div></div>' +
    '<div class="notes" role="status" aria-live="polite"></div>';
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
  /* the name of the section takes the place of the name of the app as soon as its title has gone under the bar */
  window.addEventListener('scroll', named, { passive: true }); window.addEventListener('resize', named);
  window.addEventListener('scroll', () => { if (T.$('.wpop') && !T.wordPopMoving()) T.closeWordPop(); }, { passive: true });
  T.$('#menuBtn').addEventListener('click', () => openSheet(true));
  T.$('#sheetClose').addEventListener('click', () => openSheet(false));
  /* a menu link: the sheets go down and the new screen is already there */
  T.$('#sheet').addEventListener('click', e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); T.go(a.dataset.v, 'none'); openSheet(false); } });
  /* the bottom bar: neighbours fade into each other; a tap on the open section returns to its beginning */
  T.$('.tabbar').addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return; e.preventDefault();
    /* from a screen inside the section back to its first screen: the same step back as the swipe, when it was opened from there */
    const v = a.dataset.v, on = currentName();
    if (v !== on && v === T.tabOf(on)) { if (trail[at - 1] && trail[at - 1].h === '#' + v) history.back(); else T.go(v, 'pop'); }
    else if (v !== on) T.go(v, 'fade');
    else if (trail[at].intent || trail[at].inner) T.go(v, 'pop');
    else window.scrollTo({ top: 0, behavior: T.calm() ? 'auto' : 'smooth' });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && T.$('#sheet.open')) openSheet(false); });
  document.addEventListener('focusin', T.keyboard);
  document.addEventListener('focusout', () => setTimeout(T.keyboard, 80));
  updateChrome();
  T.on('state', updateChromeSoon); T.on('sync', updateChrome);
  try { history.scrollRestoration = 'manual'; } catch (e) { /* the browser keeps its own way */ }
  if (history.state && history.state.i) at = history.state.i; else stamp('replaceState');
  hash = location.hash; trail[at] = { y: 0, h: hash };
  window.addEventListener('popstate', e => { swiped = !!e.hasUAVisualTransition; if (location.hash === hash && e.state && e.state.i !== at) arrive(); });
  window.addEventListener('hashchange', arrive);
  /* «← all texts» is the same step back as the swipe, when the screen was opened from there */
  T.$('#main').addEventListener('click', e => {
    const a = e.target.closest('a.back'), h = a && a.getAttribute('href'); if (!a) return; e.preventDefault();
    if (trail[at - 1] && trail[at - 1].h === h) history.back(); else T.go(h.slice(1), 'pop');
  });
  render(); T.motion.open(page()); setTimeout(T.warmArt, 1500); setTimeout(T.lexicon, 2600); unsaidBefore(); /* what the first answers will need is got ready in a quiet moment */
};

/* ---------- from screen to screen ----------
   Every screen has a number in the history: it tells forward from back, remembers how far the screen was scrolled and what it was opened with.
   Screens inside a section (a topic, an article, a task) get a number too, so the swipe from the left edge of a phone returns to the list.
   The browser may have shown that swipe itself (hasUAVisualTransition): then nothing moves a second time. */
const trail = [];
let at = 0, hash = '', way = '', swiped = false;
const stamp = how => { try { history[how]({ i: at }, ''); return true; } catch (e) { return false; } };
const currentName = () => { const n = location.hash.replace(/^#/, '').split(/[^a-z0-9-]/)[0]; return T.views[n] ? n : 'today'; };
/* how = push | pop | fade | none; left out, it follows from where we go */
T.along = how => { way = how; };
T.go = function (name, how) {
  if (how) way = how;
  if (location.hash !== '#' + name) { location.hash = name; return; }
  trail[at] = { y: 0, intent: T.intent, h: hash }; show(way || 'soft');
};
T.start = (name, intent, how) => { T.intent = intent || null; T.go(name, how); };
T.takeIntent = () => { const x = T.intent; T.intent = null; return x || {}; };
function show(how) { const y = trail[at].y; way = ''; swiped = false; T.turn(how, () => { render(); window.scrollTo(0, y); }); T.$('#main').focus({ preventScroll: true }); }
function arrive() {
  const st = history.state, known = !!st && st.i != null, to = known ? st.i : at + 1;
  if (known && to === at && location.hash === hash) return;
  const how = swiped ? 'none' : way || (to < at || currentName() === 'today' ? 'pop' : 'push');
  trail[at].y = window.scrollY; hash = location.hash;
  if (known) T.intent = trail[to] ? trail[to].intent : null; else { trail.length = to; at = to; stamp('replaceState'); }
  at = to; if (!trail[at]) trail[at] = { y: 0, intent: T.intent, h: hash };
  show(how);
}
/* a screen inside the section: draw() puts it into #main, intent is what T.start would open it with again */
T.open = function (draw, intent) {
  trail[at].y = window.scrollY; at++;
  if (stamp('pushState')) { trail.length = at; trail[at] = { y: 0, intent: intent || trail[at - 1].intent, inner: true }; } else at--;
  T.turn('push', () => { draw(); window.scrollTo(0, 0); });
};
/* back to the screen it was opened from (top: to the first screen of the section); draw() when there is none: the section was opened right on this screen */
T.back = function (draw, top) {
  let n = 0; while (trail[at - n] && trail[at - n].inner) { n++; if (!top) break; }
  if (n) history.go(-n); else { trail[at].intent = null; T.turn('pop', () => { draw(); window.scrollTo(0, 0); }); }
};
/* one step further on the same place: the next task, the result of an exercise */
T.next = draw => T.turn('push', () => { draw(); window.scrollTo(0, 0); });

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
function markNav() {
  const v = currentName(), tab = T.tabOf(v);
  T.$$('.nav a, .snav a').forEach(a => { if (a.dataset.v === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  T.$$('.tabbar a').forEach(a => { if (a.dataset.v === tab) a.setAttribute('aria-current', tab === v ? 'page' : 'true'); else a.removeAttribute('aria-current'); });
}
/* what the screen is called in the bar: what its title plate says, without the numbers beside it */
const titleOf = name => (T.tabItems.find(t => t[0] === name) || [])[1] || String((T.navItems.find(n => n[0] === name) || [])[1] || name).toLowerCase();
/* after every drawing (js/motion.js, T.turn). exer: an exercise, on a computer it stands in the middle of the free place (css) */
T.dress = () => { const main = T.$('#main'), hero = T.$('.hero.cover', main); T.state('exer', !!T.$('#stage', main) && !(hero && hero.offsetHeight)); T.place(); named(); };
function named() {
  const p = page(), bar = p && T.$('.topbar', p); if (!bar || !bar.offsetHeight) return;
  const plate = T.$('.plate', p); T.state('named', currentName() !== 'today' && !(plate && plate.offsetHeight && plate.getBoundingClientRect().bottom > bar.getBoundingClientRect().bottom + 2));
}
function render() {
  const name = currentName(), v = T.views[name], p = page(), main = T.$('#main');
  if (current && current.leave) { try { current.leave(); } catch (e) { console.error(e); } }
  T.stopSpeak(); T.dictStop();
  viewHandlers.forEach(h => T.off(h[0], h[1])); viewHandlers = []; T.keyFn = null; T.strandNow = null;
  T.$$('.modal').forEach(m => m.close()); if (T.closeWordPop) T.closeWordPop();
  main.innerHTML = ''; T.state('docked', false); T.$('.tbname', p).textContent = titleOf(name);
  current = v; p.dataset.cov = T.coverOf(name);
  try { v.render(main); } catch (e) { console.error(e); main.innerHTML = '<div class="note r">Something went wrong. Reload the page.</div>'; }
  const cover = T.$('.cover', main), bar = document.querySelector('meta[name=theme-color]'); p.dataset.p = cover ? cover.dataset.p : ''; if (bar) bar.content = { red: '#C8352A', blue: '#1E4FA3', yellow: '#E9B32A', ink: '#151413', sand: '#EADDC2' }[p.dataset.cov];
  /* v4.2: the home is exactly one screen and cannot scroll (phones only; CSS decides) */
  T.state('home-lock', name === 'today' && !!main.querySelector('.home'));
  if (T.afterRender) { try { T.afterRender(name); } catch (e) { console.error(e); } }
  T.dress(); markNav();
  const t = T.navItems.find(n => n[0] === name); document.title = 'Take the Floor' + (t && name !== 'today' ? ' · ' + t[1] : name === 'speaking' ? ' · Speak' : '');
}
/* the same screen again, with something in it changed: it stays where it is scrolled */
T.rerender = () => { T.intent = trail[at].intent; T.turn('soft', () => { const y = window.scrollY; render(); window.scrollTo(0, y); }); };
})();
