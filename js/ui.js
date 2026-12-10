/* UI: shell, router, pictures, shared components. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc;

T.navItems = [
  ['today', 'Today', 'r', 'План на сегодня'],
  ['speak', 'Take the floor', 'r', 'Говорение с разбором'],
  ['interpret', 'Interpret', 'b', 'Перевод с русского вслух'],
  ['shadow', 'Shadowing', 'y', 'Повтор за диктором'],
  ['talk', 'Conversation', 'b', 'Ролевые разговоры'],
  ['tutor', 'Ask Claude', 'r', 'Чат с Claude'],
  ['write', 'Writing', 'y', 'Письмо с разбором'],
  ['grammar', 'Grammar', 'r', 'Грамматика'],
  ['drills', 'Drills', 'y', 'Грамматические тренажёры'],
  ['review', 'Review', 'b', 'Повторение'],
  ['phrasebook', 'Phrasebook', 'y', 'Фразы и лексика'],
  ['progress', 'Progress', '', 'Статистика'],
  ['prefs', 'Preferences', '', 'Настройки']
];
T.views = {};

/* ---------- icons ---------- */
T.icon = {
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" stroke="currentColor" stroke-width="2.2" fill="none"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2.6"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.6"/></svg>'
};
T.logo = function (s) {
  s = s || 40;
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="#EFE7D6"/><rect x="4" y="0" width="7" height="24" fill="#1E4FA3"/><rect x="0" y="30" width="18" height="10" fill="#E9B32A"/><circle cx="26" cy="24" r="12" fill="#C8352A"/><rect x="14" y="5" width="22" height="3" fill="#151413"/></svg>';
};

/* ---------- pictures: constructivist compositions that carry live numbers ---------- */
const SV = (body, label) => '<svg viewBox="0 0 500 400" role="img" aria-label="' + esc(label || '') + '" preserveAspectRatio="xMidYMid meet">' + body + '</svg>';
const TX = (x, y, s, txt, cls, extra) => '<text x="' + x + '" y="' + y + '" class="st ' + (cls || 'tp') + '" font-size="' + s + '" text-anchor="middle" dominant-baseline="central"' + (extra || '') + '>' + esc(txt) + '</text>';
T.pic = {
  today(streak, done, total) {
    let sq = '';
    for (let i = 0; i < total; i++) sq += '<rect x="' + (96 + i * 46) + '" y="76" width="32" height="32" class="' + (i < done ? 'pk' : 'po') + '"/>';
    return SV('<rect class="pb" x="28" y="0" width="34" height="236"/><rect class="pk" x="96" y="40" width="380" height="12"/><rect class="pk" x="464" y="40" width="12" height="150"/>' + sq +
      '<rect class="py" x="0" y="296" width="236" height="104"/><circle class="pr pop" cx="336" cy="262" r="132"/>' +
      '<g transform="rotate(-24 336 262)">' + TX(336, 236, 84, String(streak), 'tp') + TX(336, 308, 19, T.plural(streak, 'ДЕНЬ ПОДРЯД', 'ДНЯ ПОДРЯД', 'ДНЕЙ ПОДРЯД'), 'tp') + '</g>', 'Серия: ' + streak + ' дн.; сегодня сделано ' + done + ' из ' + total);
  },
  speak(wpm) {
    return SV('<rect class="py" x="0" y="0" width="150" height="400"/><path d="M118 92a170 170 0 0 0 0 216" class="sb" stroke-width="18" fill="none"/><path d="M78 60a220 220 0 0 0 0 280" class="sb" stroke-width="10" fill="none"/>' +
      '<circle class="pr pop" cx="300" cy="170" r="122"/><rect class="pk" x="288" y="288" width="24" height="76"/><rect class="pk" x="200" y="360" width="200" height="18"/>' +
      '<path d="M440 110a140 140 0 0 1 0 180" class="sb" stroke-width="14" fill="none"/>' +
      TX(300, 152, 70, wpm ? String(wpm) : '—', 'tp') + TX(300, 216, 22, 'WORDS / MIN', 'tp'), wpm ? 'Best speaking speed: ' + wpm + ' words per minute' : 'Microphone');
  },
  interpret(n) {
    return SV('<circle class="pb" cx="176" cy="214" r="136"/><circle class="pr pop" cx="330" cy="214" r="136" style="mix-blend-mode:multiply"/>' +
      TX(140, 214, 54, 'RU', 'tp') + TX(370, 214, 54, 'EN', 'tp') + '<rect class="pk" x="60" y="28" width="330" height="14"/><path class="pk" d="M390 6l52 29-52 29z"/>' +
      '<rect class="py" x="390" y="300" width="110" height="100"/>' + TX(445, 350, 40, String(n), 'tk'), n + ' sentences waiting');
  },
  shadow(n) {
    return SV('<circle class="sb" cx="372" cy="200" r="128" fill="none" stroke-width="10"/><circle class="sy" cx="292" cy="200" r="128" fill="none" stroke-width="22"/><circle class="pr pop" cx="190" cy="200" r="128"/>' +
      '<rect class="pk" x="24" y="356" width="452" height="14"/>' + TX(190, 186, 64, String(n), 'tp') + TX(190, 244, 20, 'TEXTS', 'tp'), n + ' texts');
  },
  grammar(levels, mastered) {
    let g = '';
    levels.forEach((lv, i) => { const x = 30 + (i % 7) * 64, y = 190 + Math.floor(i / 7) * 64; g += '<rect x="' + x + '" y="' + y + '" width="52" height="52" class="' + (['po', 'py', 'pb', 'pr'][lv] || 'po') + '"/>'; });
    return SV('<rect class="pk" x="30" y="150" width="440" height="12"/>' + g + '<circle class="pr pop" cx="392" cy="96" r="84"/>' +
      TX(392, 86, 52, String(mastered), 'tp') + TX(392, 130, 16, 'OF ' + levels.length + ' TOPICS', 'tp') + '<rect class="pb" x="30" y="40" width="34" height="96"/>', mastered + ' of ' + levels.length + ' grammar topics mastered');
  },
  write(words) {
    const L = [400, 360, 420, 300, 380, 200];
    let b = ''; L.forEach((w, i) => { b += '<rect class="pk" x="70" y="' + (70 + i * 46) + '" width="' + w + '" height="14"/>'; });
    return SV('<rect class="py" x="0" y="40" width="44" height="330"/>' + b + '<circle class="pr pop" cx="300" cy="306" r="40"/>' +
      TX(400, 330, 34, String(words), 'ti') + TX(400, 368, 14, 'WORDS WRITTEN', 'ti'), words + ' words written');
  },
  talk(n) {
    return SV('<rect class="pb" x="20" y="36" width="270" height="170"/><path class="pb" d="M70 206l0 60 60-60z"/><rect class="py" x="210" y="214" width="270" height="150"/><path class="py" d="M430 364l0 36-40-36z"/>' +
      TX(155, 121, 80, '?', 'tp') + TX(345, 289, 80, '!', 'tk') + '<circle class="pr pop" cx="250" cy="210" r="46"/>' + TX(250, 210, 26, String(n), 'tp'), n + ' conversations');
  },
  review(n) {
    return SV('<rect class="po" x="150" y="40" width="230" height="290" transform="rotate(8 265 185)"/><rect class="po" x="130" y="50" width="230" height="290" transform="rotate(-6 245 195)"/>' +
      '<rect class="pr pop" x="120" y="60" width="230" height="290"/>' + TX(235, 186, 96, String(n), 'tp') + TX(235, 266, 18, 'DUE TODAY', 'tp') + '<rect class="pb" x="380" y="0" width="34" height="400"/><rect class="py" x="0" y="330" width="120" height="70"/>', n + ' cards due');
  },
  book(n) {
    return SV('<rect class="pk" x="60" y="70" width="180" height="260"/><rect class="po" x="250" y="70" width="180" height="260"/>' +
      [0, 1, 2, 3, 4].map(i => '<rect class="pp" x="84" y="' + (110 + i * 40) + '" width="' + (130 - i * 14) + '" height="10"/><rect class="pk" x="274" y="' + (110 + i * 40) + '" width="' + (120 - i * 10) + '" height="10"/>').join('') +
      '<rect class="pr" x="380" y="50" width="34" height="120"/><circle class="py pop" cx="420" cy="320" r="58"/>' + TX(420, 320, 30, String(n), 'tk'), n + ' items learned');
  },
  progress(vals) {
    const max = Math.max(10, ...vals), n = vals.length; let b = '';
    vals.forEach((v, i) => { const h = Math.round(230 * v / max); b += '<rect class="' + (i === n - 1 ? 'pr' : 'pk') + '" x="' + (40 + i * 31) + '" y="' + (330 - h) + '" width="24" height="' + Math.max(h, 3) + '"/>'; });
    const last = vals[n - 1], hl = Math.max(Math.round(230 * last / max), 3), lx = 40 + (n - 1) * 31 + 12;
    return SV('<rect class="pb" x="20" y="332" width="460" height="10"/>' + b + '<rect class="py" x="400" y="0" width="100" height="44"/>' +
      '<text x="40" y="30" class="st ti" font-size="20">14 DAYS · MINUTES</text>' + TX(Math.min(lx, 456), 330 - hl - 22, 22, last + "'", 'ti'), 'Minutes of practice per day over the last 14 days; today ' + last + ' minutes');
  },
  prefs() {
    return SV('<rect class="pk" x="40" y="90" width="420" height="10"/><circle class="pr" cx="320" cy="95" r="40"/><rect class="pk" x="40" y="200" width="420" height="10"/><circle class="pb" cx="150" cy="205" r="40"/><rect class="pk" x="40" y="310" width="420" height="10"/><circle class="py" cx="400" cy="315" r="40"/>', 'Settings');
  }
};

/* ---------- small components ---------- */
T.hero = (o) => '<header class="hero"><div class="rise"><p class="kicker">' + esc(o.kicker) + '</p><h1 class="disp">' + o.title + '</h1>' + (o.claim ? '<p class="claim">' + esc(o.claim) + '</p>' : '') + (o.extra || '') + '</div><div class="pic">' + (o.pic || '') + '</div></header>';
T.toast = function (msg, ms) {
  const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
  document.body.appendChild(el); setTimeout(() => el.remove(), ms || 2600);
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
  return '<div class="grades" role="group" aria-label="Насколько легко вспомнили?">' + [[1, 'Again', 'не вспомнил'], [2, 'Hard', 'с трудом'], [3, 'Good', 'вспомнил'], [4, 'Easy', 'легко']].map(g =>
    '<button type="button" class="g' + g[0] + (g[0] === sug ? ' sug' : '') + '" data-g="' + g[0] + '" title="' + g[2] + ' · клавиша ' + g[0] + '">' + g[1] + '<small>' + T.ivlLabel(T.previewIvl(c, g[0])) + '</small></button>').join('') + '</div>';
};
T.thinking = label => '<div class="thinking" role="status"><i></i><span>' + esc(label || 'Claude читает ваш ответ…') + '</span></div>';
T.copyText = async function (text) {
  try { await navigator.clipboard.writeText(text); T.toast('Скопировано'); return true; }
  catch (e) { T.modal('<h2 class="disp">Copy</h2><p>Выделите текст и скопируйте вручную:</p><textarea readonly class="big">' + esc(text) + '</textarea><div class="row end" style="margin-top:12px"><button class="btn" data-close>Закрыть</button></div>'); return false; }
};

/* Speaking box: microphone (Claude dictation) or the keyboard's own dictation, timer, live transcript. */
T.speakBox = function (host, opts) {
  opts = opts || {};
  const el = document.createElement('div'); el.className = 'speakbox';
  el.innerHTML = '<div class="microw"><button class="mic" type="button" aria-label="Start speaking">' + T.icon.mic + '</button><div><div class="tm" aria-live="off">0:00</div><div class="hint st"></div></div></div>' +
    '<div class="partial" aria-live="polite"></div><textarea class="' + (opts.big ? 'big' : '') + '" placeholder="' + esc(opts.placeholder || 'Your answer appears here. You can also type or correct it.') + '" aria-label="Your answer"></textarea><p class="hint kb"></p>';
  host.appendChild(el);
  const mic = T.$('.mic', el), tm = T.$('.tm', el), st = T.$('.st', el), ta = T.$('textarea', el), part = T.$('.partial', el), kb = T.$('.kb', el);
  let sec = 0, timer = null, started = 0, typedAt = 0, limit = opts.limit || 0;
  const tick = () => { sec = (Date.now() - started) / 1000 + base; tm.textContent = T.fmtTime(sec) + (limit ? ' / ' + T.fmtTime(limit) : ''); if (limit && sec >= limit) { stopTimer(); if (T.dictActiveFor(target)) T.dictStop(); if (opts.onLimit) opts.onLimit(); } };
  let base = 0;
  function startTimer() { if (timer) return; started = Date.now(); timer = setInterval(tick, 250); }
  function stopTimer() { if (!timer) return; clearInterval(timer); timer = null; base = sec; }
  const target = {
    partial(t) { part.textContent = t; },
    final(t) { let v = ta.value; t = String(t); if (!v.trim()) t = t.replace(/^\s+/, ''); ta.value = v + t; part.textContent = ''; ta.dispatchEvent(new Event('input')); },
    state(s, reason) {
      const on = s === 'listening' || s === 'starting';
      mic.classList.toggle('on', on); mic.innerHTML = on ? T.icon.stop : T.icon.mic; mic.setAttribute('aria-label', on ? 'Stop' : 'Start speaking');
      st.textContent = s === 'starting' ? 'Подключаю микрофон…' : s === 'listening' ? 'Говорите по-английски. Нажмите ещё раз, чтобы закончить.' : s === 'finishing' ? 'Дописываю последние слова…' : '';
      if (s === 'listening') startTimer(); if (s === 'idle') { stopTimer(); part.textContent = ''; if (reason === 'not_granted') st.textContent = 'Микрофон не разрешён. Можно печатать или диктовать с клавиатуры.'; if (opts.onStop) opts.onStop(); }
    },
    error(code) { st.textContent = code === 'not_granted' ? 'Микрофон не разрешён.' : code === 'unavailable' ? 'Диктовка здесь недоступна.' : code === 'dismissed' ? 'Нажмите ещё раз, чтобы разрешить микрофон.' : 'Не удалось включить микрофон.'; refresh(); }
  };
  function refresh() {
    const can = T.canDictate();
    mic.hidden = !can;
    kb.innerHTML = can ? 'Можно и печатать. Если микрофон записал не то слово, возможно, его стоит произнести чётче.' : '<b>Как говорить:</b> на iPhone нажмите значок микрофона на клавиатуре; на Windows нажмите <b>Win + H</b>. Говорите по-английски, текст появится в поле. Таймер включится, когда начнёте.';
    if (!can) st.textContent = '';
  }
  mic.addEventListener('click', () => { T.dictToggle(target); });
  ta.addEventListener('input', () => {
    if (!T.dictActiveFor(target)) { if (!timer && ta.value.trim()) startTimer(); typedAt = Date.now(); }
    if (opts.onInput) opts.onInput(ta.value);
  });
  T.viewOn('cap', refresh); T.viewOn('dict', () => { if (!T.canDictate()) refresh(); });
  refresh();
  return {
    el, ta,
    get text() { return ta.value.trim(); },
    set text(v) { ta.value = v; },
    get seconds() { if (timer) tick(); return Math.round(sec); },
    stop() { stopTimer(); if (T.dictActiveFor(target)) return T.dictStop(); return Promise.resolve(); },
    reset(newLimit) { stopTimer(); sec = 0; base = 0; ta.value = ''; part.textContent = ''; if (newLimit != null) limit = newLimit; tm.textContent = '0:00' + (limit ? ' / ' + T.fmtTime(limit) : ''); },
    startTimer, stopTimer,
    focus() { ta.focus(); }
  };
};

/* Compact answer field with a microphone, for drills. */
T.answerBox = function (host, opts) {
  opts = opts || {};
  const el = document.createElement('div'); el.className = 'ansbox';
  el.innerHTML = '<div class="ansrow"><textarea rows="2" placeholder="' + esc(opts.placeholder || 'Say or type it in English') + '" aria-label="Your answer" autocomplete="off" autocapitalize="sentences" spellcheck="false"></textarea><button class="mic sm" type="button" aria-label="Speak">' + T.icon.mic + '</button></div><div class="partial" aria-live="polite"></div><p class="hint"></p>';
  host.appendChild(el);
  const ta = T.$('textarea', el), mic = T.$('.mic', el), part = T.$('.partial', el), hint = T.$('.hint', el);
  let spoken = false;
  const target = {
    partial(t) { part.textContent = t; },
    final(t) { t = String(t); if (!ta.value.trim()) t = t.replace(/^\s+/, ''); ta.value += t; part.textContent = ''; spoken = true; },
    state(s) { const on = s === 'listening' || s === 'starting'; mic.classList.toggle('on', on); mic.innerHTML = on ? T.icon.stop : T.icon.mic; mic.setAttribute('aria-label', on ? 'Stop' : 'Speak'); if (s === 'idle') part.textContent = ''; },
    error(code) { hint.textContent = code === 'not_granted' ? 'Микрофон не разрешён: можно печатать.' : 'Микрофон сейчас недоступен: можно печатать.'; refresh(); }
  };
  function refresh() {
    const can = T.canDictate(); mic.hidden = !can;
    if (!can && !/Микрофон/.test(hint.textContent)) hint.innerHTML = 'Голосом: на <b>iPhone</b> — 🎤 на клавиатуре, на <b>Windows</b> — <b>Win + H</b>.';
    if (can && /Голосом/.test(hint.textContent)) hint.textContent = '';
  }
  mic.addEventListener('click', () => T.dictToggle(target));
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (opts.onEnter) opts.onEnter(); } });
  T.viewOn('cap', refresh); T.viewOn('dict', refresh);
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
function navHTML() {
  const due = T.due().length;
  return '<nav class="nav" aria-label="Sections">' + T.navItems.map(n => '<a href="#' + n[0] + '" data-v="' + n[0] + '"><i class="' + n[2] + '"></i><span>' + esc(n[1]) + '</span>' + (n[0] === 'review' && due ? '<span class="badge">' + due + '</span>' : '') + '</a>').join('') + '</nav>';
}
T.shell = function () {
  document.body.innerHTML = '<div class="app"><aside class="rail"><a class="brand" href="#today">' + T.logo(40) + '<b>Take<br>the floor</b></a><div class="navwrap"></div><div class="grow"></div><div class="railstat"></div></aside>' +
    '<div><div class="topbar"><a class="brand" href="#today">' + T.logo(32) + '<b>Take the floor</b></a><span class="sp"></span><span class="st"></span><button class="btn sm" id="menuBtn" aria-label="Menu" style="background:#151413;border-color:#EFE7D6;color:#EFE7D6">' + T.icon.menu + '</button></div>' +
    '<main id="main" tabindex="-1"></main></div></div><div class="sheet" id="sheet" role="dialog" aria-label="Menu"><div class="row" style="justify-content:space-between;margin-bottom:18px">' + T.logo(36) + '<button class="btn sm" id="sheetClose" aria-label="Close menu" style="background:#151413;border-color:#EFE7D6;color:#EFE7D6">' + T.icon.close + '</button></div><div class="navwrap"></div></div>';
  T.$('#menuBtn').addEventListener('click', () => { T.$('#sheet').classList.add('open'); });
  T.$('#sheetClose').addEventListener('click', () => T.$('#sheet').classList.remove('open'));
  T.$('#sheet').addEventListener('click', e => { if (e.target.closest('a')) T.$('#sheet').classList.remove('open'); });
  updateChrome();
  T.on('state', updateChromeSoon); T.on('sync', updateChrome);
  window.addEventListener('hashchange', render);
  render();
};
let chromeT = null;
function updateChromeSoon() { clearTimeout(chromeT); chromeT = setTimeout(updateChrome, 300); }
function updateChrome() {
  T.$$('.navwrap').forEach(w => { w.innerHTML = navHTML(); });
  markNav();
  const s = T.streak(), m = T.minutesToday();
  const sync = T.sync.state === 'on' ? 'синхронизировано' : T.sync.state === 'connecting' ? 'подключаю синхронизацию…' : 'только на этом устройстве';
  const rs = T.$('.railstat'); if (rs) rs.innerHTML = '<div><b>' + s + '</b> ' + T.plural(s, 'день', 'дня', 'дней') + ' подряд · <b>' + m + '</b> мин сегодня</div>' +
    '<div style="margin-top:6px">Claude · ' + esc(T.modelName()) + ': <b>' + T.aiUsed() + '</b> из ' + T.aiLimit() + ' запросов</div><div style="margin-top:6px">Прогресс: ' + esc(sync) + '</div>';
  const tb = T.$('.topbar .st'); if (tb) tb.textContent = s + ' · ' + m + "'";
}
function markNav() { const v = currentName(); T.$$('.nav a').forEach(a => { if (a.dataset.v === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
function currentName() { const h = (location.hash || '').replace(/^#/, '').split(/[^a-z0-9-]/)[0]; return T.views[h] ? h : 'today'; }
function render() {
  const name = currentName(); const v = T.views[name];
  if (current && current.leave) { try { current.leave(); } catch (e) { console.error(e); } }
  T.stopSpeak(); T.dictStop();
  viewHandlers.forEach(h => T.off(h[0], h[1])); viewHandlers = []; T.keyFn = null;
  const sheet = T.$('#sheet'); if (sheet) sheet.classList.remove('open');
  T.$$('.modal').forEach(m => m.remove());
  const main = T.$('#main'); main.innerHTML = '';
  current = v;
  try { v.render(main); } catch (e) { console.error(e); main.innerHTML = '<div class="note r">Что-то пошло не так при открытии раздела. Обновите страницу.</div>'; }
  markNav(); window.scrollTo(0, 0);
  const t = T.navItems.find(n => n[0] === name); document.title = 'Take the Floor' + (t && name !== 'today' ? ' · ' + t[1] : '');
}
T.rerender = render;
})();
