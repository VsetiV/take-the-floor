/* UI: shell, router, pictures, shared components. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc;

/* [id, name, Russian description, group]; the icon has the same name as the section (js/icons.js) */
T.navItems = [
  ['today', 'Today', 'План на сегодня', 'learn'],
  ['cards', 'Cards', 'Новые слова: карточки', 'learn'],
  ['words', 'Dictionary', 'Мой словарь', 'learn'],
  ['texts', 'Texts', 'Статья дня и тексты', 'learn'],
  ['review', 'Review', 'Повторение', 'learn'],
  ['mistakes', 'Mistakes', 'Работа над ошибками', 'learn'],
  ['skipped', 'Skipped', 'Отложенные задания', 'learn'],
  ['speak', 'Take the floor', 'Говорение с разбором', 'speak'],
  ['interpret', 'Interpret', 'Перевод с русского вслух', 'speak'],
  ['chunks', 'Chunks', 'Готовые блоки: собери и скажи', 'speak'],
  ['shadow', 'Shadowing', 'Повтор за диктором', 'speak'],
  ['talk', 'Conversation', 'Ролевые разговоры', 'speak'],
  ['aitalk', 'AI talk', 'Разговор с ИИ голосом', 'speak'],
  ['grammar', 'Grammar', 'Грамматика', 'gram'],
  ['drills', 'Drills', 'Грамматические тренажёры', 'gram'],
  ['write', 'Writing', 'Письмо с разбором', 'gram'],
  ['phrasebook', 'Phrasebook', 'Фразы и лексика', 'more'],
  ['level', 'Level test', 'Тест уровня A1–C2', 'more'],
  ['progress', 'Progress', 'Статистика', 'more'],
  ['ai', 'AI', 'Подключение ИИ (бесплатно)', 'more'],
  ['prefs', 'Preferences', 'Настройки', 'more']
];
T.navGroups = { learn: 'Учить', speak: 'Говорить', gram: 'Грамматика и письмо', more: 'Ещё' };
/* the bottom bar on phones: five sections, the rest is in the menu */
T.tabItems = [['today', 'Сегодня'], ['grammar', 'Грамматика'], ['words', 'Словарь'], ['cards', 'Карточки'], ['texts', 'Тексты']];
T.views = {};

/* ---------- icons ---------- */
T.icon = {
  /* v3: same geometry as the 'speak' icon — a circle on a stand over a floor bar */
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="8.5" r="6.5"/><rect x="10.5" y="15" width="3" height="4.5"/><rect x="5" y="19.5" width="14" height="3"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 3l16 9-16 9z" fill="currentColor"/></svg>',
  menu: T.ico('menu', 26),
  close: T.ico('close', 26)
};
T.logo = function (s) {
  s = s || 40;
  /* v3: the speaker (red circle) takes the floor (ink bar); blue column, yellow quarter circle */
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="#EFE7D6"/><rect x="5" y="0" width="7" height="25" fill="#1E4FA3"/><path d="M0 40V21a19 19 0 0 1 19 19z" fill="#E9B32A"/><circle cx="26" cy="17" r="11" fill="#C8352A"/><rect x="24.5" y="27" width="3" height="5" fill="#151413"/><rect x="0" y="31" width="40" height="4" fill="#151413"/></svg>';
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
  },
  cards(n, label) {
    return SV('<rect class="po" x="170" y="56" width="220" height="290" transform="rotate(10 280 200)"/><rect class="pb" x="150" y="60" width="220" height="290" transform="rotate(-4 260 205)"/>' +
      '<rect class="pr pop" x="120" y="64" width="220" height="290"/>' + TX(230, 170, 46, 'EN', 'tp') + '<rect class="pp" x="160" y="210" width="140" height="8"/>' + TX(230, 270, 62, String(n), 'tp') +
      '<rect class="py" x="0" y="300" width="96" height="100"/><rect class="pk" x="400" y="0" width="22" height="400"/>', n + ' ' + (label || 'new words'));
  },
  words(n) {
    let b = '';
    ['A', 'B', 'C', 'D', 'E', 'F'].forEach((l, i) => { const x = 40 + (i % 3) * 72, y = 60 + Math.floor(i / 3) * 72; b += '<rect class="' + (['pk', 'pb', 'py', 'pb', 'pk', 'pr'][i]) + '" x="' + x + '" y="' + y + '" width="60" height="60"/>' + TX(x + 30, y + 31, 30, l, i === 2 ? 'tk' : 'tp'); });
    return SV(b + '<rect class="pk" x="40" y="226" width="420" height="12"/><circle class="pr pop" cx="360" cy="130" r="96"/>' + TX(360, 120, 52, String(n), 'tp') + TX(360, 168, 16, 'WORDS', 'tp') +
      '<rect class="py" x="300" y="290" width="200" height="110"/>', n + ' words in your dictionary');
  },
  texts(n) {
    let l = ''; for (let i = 0; i < 7; i++) l += '<rect class="pk" x="40" y="' + (150 + i * 30) + '" width="' + (i === 6 ? 120 : 190) + '" height="10"/>';
    return SV('<rect class="pk" x="40" y="40" width="420" height="70"/>' + TX(250, 76, 34, 'THE DAILY', 'tp') + l + '<rect class="pb" x="260" y="150" width="200" height="140"/><circle class="pr pop" cx="400" cy="320" r="64"/>' +
      TX(400, 320, 40, String(n), 'tp') + '<rect class="py" x="0" y="370" width="230" height="30"/>', n + ' texts and articles');
  },
  mistakes(n, fixed) {
    return SV('<rect class="pk" x="40" y="90" width="300" height="12"/><rect class="pk" x="40" y="160" width="380" height="12"/><rect class="pr" x="30" y="150" width="400" height="32" style="opacity:.85"/>' +
      '<rect class="pk" x="40" y="230" width="260" height="12"/><circle class="pb pop" cx="380" cy="290" r="90"/>' + TX(380, 278, 50, String(n), 'tp') + TX(380, 324, 15, fixed != null ? fixed + ' FIXED' : 'MISTAKES', 'tp') +
      '<rect class="py" x="0" y="330" width="170" height="70"/>', n + ' mistakes' + (fixed != null ? ', ' + fixed + ' fixed' : ''));
  },
  skipped(n) {
    return SV('<rect class="pk" x="40" y="70" width="190" height="12"/><rect class="pk" x="40" y="130" width="190" height="12"/><rect class="pk" x="40" y="190" width="190" height="12"/>' +
      '<path class="pk" d="M262 60l70 76-70 76z"/><path class="pk" d="M322 60l70 76-70 76z"/><rect class="py" x="0" y="300" width="150" height="100"/><circle class="pr pop" cx="340" cy="296" r="92"/>' +
      TX(340, 282, 54, String(n), 'tp') + TX(340, 330, 15, 'SKIPPED', 'tp'), n + ' skipped tasks');
  },
  level(lbl) {
    const H = [40, 80, 120, 170, 220, 270]; let b = '';
    H.forEach((h, i) => { b += '<rect class="' + (i === 5 ? 'pr' : i % 2 ? 'pb' : 'pk') + '" x="' + (40 + i * 52) + '" y="' + (340 - h) + '" width="40" height="' + h + '"/>'; });
    return SV(b + '<rect class="pk" x="30" y="344" width="440" height="10"/><circle class="py pop" cx="410" cy="110" r="78"/>' + TX(410, 112, lbl && lbl.length > 2 ? 34 : 50, lbl || 'A1–C2', 'tk'), 'Level ' + (lbl || 'test'));
  },
  claude(on) {
    return SV('<rect class="pk" x="60" y="180" width="170" height="40"/><rect class="pk" x="110" y="120" width="14" height="60"/><rect class="pk" x="166" y="120" width="14" height="60"/>' +
      '<rect class="' + (on ? 'pb' : 'po') + '" x="230" y="150" width="70" height="100"/><circle class="' + (on ? 'pr' : 'po') + ' pop" cx="380" cy="200" r="90"/>' + TX(380, 200, 40, on ? 'ON' : 'OFF', on ? 'tp' : 'ti') +
      '<rect class="py" x="0" y="320" width="220" height="80"/>', on ? 'AI connected' : 'AI not connected');
  }
};

/* ---------- small components ---------- */
/* v4: no English section label above the title when it only repeats the menu name; no arrow before titles */
const plainKicker = k => (T.navItems || []).some(n => n[1].toLowerCase() === String(k || '').toLowerCase()) || /^(preferences|grammar|speaking|progress|drills|writing|texts|dictionary|cards|mistakes|review|shadowing|chunks|interpret|level test|ai talk|conversation|phrasebook)$/i.test(String(k || '').trim());
T.hero = (o) => '<header class="hero"><div class="rise">' + (o.kicker && !plainKicker(o.kicker) ? '<p class="kicker">' + esc(o.kicker) + '</p>' : '') + '<h1 class="disp">' + String(o.title).replace(/^→\s*/, '') + '</h1>' + /* v4: no explanatory claim under titles */ (o.extra || '') + '</div><div class="pic">' + (o.pic || '') + '</div></header>';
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
/* v3: the steps of a task, e.g. подготовка → говорю → образец → повтор; cur is the index of the current step */
T.flowSteps = (names, cur) => '<ol class="flow" aria-label="Шаги задания">' + names.map((n, i) => '<li class="' + (i < cur ? 'done' : i === cur ? 'cur' : '') + '"' + (i === cur ? ' aria-current="step"' : '') + '><span>' + (i < cur ? '✓' : i + 1) + '</span>' + esc(n) + '</li>').join('') + '</ol>';
/* fluency numbers of one spoken attempt: {sec, words, wpm, pauses:{n,sec}|null, chunks:[used,total]|null} */
T.fluStats = function (x, prev) {
  const d = (k, v) => prev && prev[k] != null && v != null ? ' <span class="small ' + ((k === 'pz' ? v <= prev[k] : v >= prev[k]) ? 'up' : 'muted') + '">' + (v - prev[k] > 0 ? '+' : '') + (v - prev[k]) + '</span>' : '';
  const pz = x.pauses ? x.pauses.n : null, ppz = prev && prev.pauses ? prev.pauses.n : null;
  return '<div class="stats rise"><div class="stat"><div class="bar r"></div><div class="num">' + T.fmtTime(x.sec) + '</div><p>время</p></div>' +
    '<div class="stat"><div class="bar"></div><div class="num">' + x.words + d('words', x.words) + '</div><p>слов</p></div>' +
    '<div class="stat"><div class="bar b"></div><div class="num">' + (x.wpm || '—') + d('wpm', x.wpm) + '</div><p>слов в минуту' + (x.wpm ? (x.wpm < 80 ? ': пока медленно, цель 100+' : x.wpm < 110 ? ': хороший темп' : ': беглая речь') : '') + '</p></div>' +
    '<div class="stat"><div class="bar y"></div><div class="num">' + (pz == null ? '—' : pz) + (pz != null && ppz != null ? d('pz', pz).replace('pz', '') : '') + '</div><p>' + (pz == null ? 'паузы не измерены (нужна запись через микрофон)' : 'пауз дольше секунды' + (x.pauses.sec ? ', всего ' + x.pauses.sec + ' с' : '')) + '</p></div>' +
    (x.chunks ? '<div class="stat"><div class="bar r"></div><div class="num">' + x.chunks[0] + '/' + x.chunks[1] + '</div><p>блоков использовано</p></div>' : '') + '</div>';
};
T.thinking = label => '<div class="thinking" role="status"><i></i><span>' + esc(label || (T.inClaude ? 'Claude' : 'ИИ') + ' читает ваш ответ…') + '</span></div>';
T.copyText = async function (text) {
  try { await navigator.clipboard.writeText(text); T.toast('Скопировано'); return true; }
  catch (e) { T.modal('<h2 class="disp">Copy</h2><p>Выделите текст и скопируйте вручную:</p><textarea readonly class="big">' + esc(text) + '</textarea><div class="row end" style="margin-top:12px"><button class="btn" data-close>Закрыть</button></div>'); return false; }
};

/* v3 skip: «Не могу слушать» / «Не могу говорить». info = {id, view, ref, title}; the task is put in the queue (T.defer) and then() leaves it. */
const DEFER = { listen: ['Не могу слушать', 'headphones-off'], speak: ['Не могу говорить', 'mic-off'] };
T.deferBtn = kind => '<button class="btn ghost sm defer" type="button" data-defer="' + kind + '" title="Пропустить без штрафа: задание останется в «Отложенных»">' +
  ((T.icoNames || []).indexOf(DEFER[kind][1]) >= 0 ? T.ico(DEFER[kind][1], 18) + ' ' : '') + DEFER[kind][0] + '</button>';
T.deferBind = function (root, kind, info, then) {
  const b = root.querySelector('[data-defer="' + kind + '"]'); if (!b || !info) return;
  b.addEventListener('click', () => {
    T.stopSpeak(); T.dictStop();
    const added = T.defer(Object.assign({}, info, { kind }));
    T.toast(added ? 'Отложено без штрафа. Вернёмся к этому в «Отложенных заданиях».' : 'Это задание уже в «Отложенных».', 3200);
    const fn = then || info.then; if (fn) fn();
  });
};
/* what the microphone is doing, in words */
const micSay = s => s === 'starting' ? 'Включаю микрофон…' : s === 'listening' ? 'Говорите по-английски. Нажмите ещё раз, чтобы закончить.' : s === 'finishing' ? 'Распознаю последние слова…' : '';
const sttErr = c => (T.sttError ? T.sttError(c) : 'Не удалось включить микрофон.');
const quietReason = r => !r || r === 'switched' || r === 'stopped';

/* Speaking box: microphone (speech recognition in the app, or Claude's dictation), timer, live transcript,
   and the recording to listen to afterwards. */
/* v4: the time and the limit in fixed-width digits, the limit smaller, so the timer never wraps or jumps */
T.setTimerText = (tm, sec, limit) => { tm.innerHTML = '<b>' + T.fmtTime(sec) + '</b>' + (limit ? '<span class="lim"> / ' + T.fmtTime(limit) + '</span>' : ''); };
T.speakBox = function (host, opts) {
  opts = opts || {};
  const el = document.createElement('div'); el.className = 'speakbox';
  el.innerHTML = '<div class="microw"><button class="mic" type="button" aria-label="Start speaking">' + T.icon.mic + '</button><div><div class="tm" aria-live="off">0:00</div><div class="hint st" role="status"></div></div></div>' +
    '<div class="partial" aria-live="polite"></div><textarea class="' + (opts.big ? 'big' : '') + '" placeholder="' + esc(opts.placeholder || 'Your answer appears here. You can also type or correct it.') + '" aria-label="Your answer"></textarea>' +
    '<div class="row"><button class="btn ghost sm" type="button" data-me hidden>' + T.icon.play + ' Послушать себя</button>' + (opts.defer ? T.deferBtn('speak') : '') + '</div><p class="hint kb"></p>';
  host.appendChild(el);
  if (opts.defer) T.deferBind(el, 'speak', opts.defer);
  const mic = T.$('.mic', el), tm = T.$('.tm', el), st = T.$('.st', el), ta = T.$('textarea', el), part = T.$('.partial', el), kb = T.$('.kb', el), me = T.$('[data-me]', el);
  let sec = 0, timer = null, started = 0, typedAt = 0, limit = opts.limit || 0, on = null, audio = null;
  const tick = () => { sec = (Date.now() - started) / 1000 + base; T.setTimerText(tm, sec, limit); if (limit && sec >= limit) { stopTimer(); if (T.dictActiveFor(target)) T.dictStop(); if (opts.onLimit) opts.onLimit(); } };
  let base = 0;
  function startTimer() { if (timer) return; started = Date.now(); timer = setInterval(tick, 250); }
  function stopTimer() { if (!timer) return; clearInterval(timer); timer = null; base = sec; }
  const target = {
    partial(t) { part.textContent = t; },
    final(t) { let v = ta.value; t = String(t); if (!v.trim()) t = t.replace(/^\s+/, ''); else if (!/\s$/.test(v) && !/^\s/.test(t)) t = ' ' + t; ta.value = v + t; part.textContent = ''; ta.dispatchEvent(new Event('input')); },
    state(s, reason) {
      const active = s === 'listening' || s === 'starting';
      if (active !== on) { on = active; mic.classList.toggle('on', active); mic.innerHTML = active ? T.icon.stop : T.icon.mic; mic.setAttribute('aria-label', active ? 'Stop' : 'Start speaking'); if (!active) mic.style.removeProperty('--lvl'); }
      mic.classList.toggle('busy', s === 'finishing');
      st.textContent = micSay(s);
      if (s === 'listening') { startTimer(); me.hidden = true; }
      if (s === 'finishing') stopTimer();
      if (s === 'idle') {
        stopTimer(); part.textContent = '';
        if (!quietReason(reason)) st.textContent = sttErr(reason);
        const url = T.speech && T.speech.lastAudio ? T.speech.lastAudio() : ''; me.hidden = !url; me.dataset.url = url || '';
        if (opts.onStop) opts.onStop();
      }
    },
    error(code) { st.textContent = sttErr(code); refresh(); }
  };
  function refresh() {
    const can = T.canDictate();
    mic.hidden = !can;
    kb.textContent = can ? (T.speech && !T.inClaude && T.speech.mode() === 'local' ? 'Речь распознаётся прямо на этом устройстве. Распознанный текст можно поправить или дописать с клавиатуры.' : 'Распознанный текст можно поправить или дописать с клавиатуры.') : 'Здесь микрофон недоступен: напишите ответ. Таймер включится, когда начнёте.';
    if (!can) st.textContent = '';
  }
  mic.addEventListener('click', () => { T.dictToggle(target); });
  me.addEventListener('click', () => {
    if (audio && !audio.paused) { audio.pause(); return; }
    const url = me.dataset.url; if (!url) return;
    T.stopSpeak(); audio = new Audio(url); audio.play().catch(() => T.toast('Не удалось воспроизвести запись.'));
  });
  ta.addEventListener('input', () => {
    if (!T.dictActiveFor(target)) { if (!timer && ta.value.trim()) startTimer(); typedAt = Date.now(); }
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
    reset(newLimit) { stopTimer(); sec = 0; base = 0; ta.value = ''; part.textContent = ''; me.hidden = true; Object.assign(pz, { n: 0, sec: 0, ev: 0, quiet: 0, spoke: false }); if (newLimit != null) limit = newLimit; T.setTimerText(tm, 0, limit); },
    startTimer, stopTimer,
    focus() { ta.focus(); }
  };
};

/* Compact answer field with a microphone, for drills. */
T.answerBox = function (host, opts) {
  opts = opts || {};
  const el = document.createElement('div'); el.className = 'ansbox';
  el.innerHTML = '<div class="ansrow"><textarea rows="2" placeholder="' + esc(opts.placeholder || 'Say or type it in English') + '" aria-label="Your answer" autocomplete="off" autocapitalize="sentences" spellcheck="false"></textarea><button class="mic sm" type="button" aria-label="Speak">' + T.icon.mic + '</button></div><div class="partial" aria-live="polite"></div><p class="hint"></p>' + (opts.defer ? '<div class="row" style="margin-top:6px">' + T.deferBtn('speak') + '</div>' : '');
  host.appendChild(el);
  if (opts.defer) T.deferBind(el, 'speak', opts.defer);
  const ta = T.$('textarea', el), mic = T.$('.mic', el), part = T.$('.partial', el), hint = T.$('.hint', el);
  let spoken = false, on = null;
  const target = {
    partial(t) { part.textContent = t; },
    final(t) { t = String(t); const v = ta.value; if (!v.trim()) t = t.replace(/^\s+/, ''); else if (!/\s$/.test(v) && !/^\s/.test(t)) t = ' ' + t; ta.value = v + t; part.textContent = ''; spoken = true; if (opts.onSpoken) opts.onSpoken(ta.value); },
    state(s, reason) {
      const active = s === 'listening' || s === 'starting';
      if (active !== on) { on = active; mic.classList.toggle('on', active); mic.innerHTML = active ? T.icon.stop : T.icon.mic; mic.setAttribute('aria-label', active ? 'Stop' : 'Speak'); if (!active) mic.style.removeProperty('--lvl'); }
      mic.classList.toggle('busy', s === 'finishing');
      if (s === 'starting' || s === 'listening' || s === 'finishing') hint.textContent = s === 'finishing' ? 'Распознаю…' : s === 'starting' ? 'Включаю микрофон…' : 'Говорите. Нажмите ещё раз, чтобы закончить.';
      if (s === 'idle') { part.textContent = ''; hint.textContent = quietReason(reason) ? '' : sttErr(reason); }
    },
    error(code) { hint.textContent = sttErr(code); refresh(); }
  };
  function refresh() {
    const can = T.canDictate(); mic.hidden = !can;
  }
  mic.addEventListener('click', () => T.dictToggle(target));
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
/* the full list on wide screens: grouped, with icons */
function navHTML() {
  let h = '<nav class="nav" aria-label="Разделы">', g = '';
  T.navItems.forEach(n => {
    if (n[3] !== g) { g = n[3]; h += '<p class="ng">' + esc(T.navGroups[g]) + '</p>'; }
    h += '<a href="#' + n[0] + '" data-v="' + n[0] + '">' + T.ico(n[0], 22) + '<span>' + esc(n[1]) + '</span>' + badge(n[0]) + '</a>';
  });
  return h + '</nav>';
}
/* the menu on phones: everything that is not in the bottom bar, as big tiles */
function sheetHTML() {
  const tabs = T.tabItems.map(t => t[0]); let h = '', g = '';
  T.navItems.filter(n => tabs.indexOf(n[0]) < 0).forEach(n => {
    if (n[3] !== g) { if (g) h += '</div>'; g = n[3]; h += '<p class="ng">' + esc(T.navGroups[g]) + '</p><div class="sgrid">'; }
    h += '<a href="#' + n[0] + '" data-v="' + n[0] + '" class="stile">' + T.ico(n[0], 30) + '<span><b>' + esc(n[1]) + '</b><small>' + esc(n[2]) + '</small></span>' + badge(n[0]) + '</a>';
  });
  return '<nav class="snav" aria-label="Все разделы">' + h + (g ? '</div>' : '') + '</nav>';
}
const tabsHTML = () => T.tabItems.map(t => '<a href="#' + t[0] + '" data-v="' + t[0] + '">' + T.ico(t[0], 24) + '<span>' + esc(t[1]) + '</span>' + badge(t[0]) + '</a>').join('');
function openSheet(v) {
  const s = T.$('#sheet'); if (!s) return;
  s.classList.toggle('open', v); document.body.classList.toggle('noscroll', v);
  const b = T.$('#menuBtn'); if (b) b.setAttribute('aria-expanded', String(v));
  if (v) { const c = T.$('#sheetClose'); if (c) c.focus(); }
}
T.openMenu = () => openSheet(true);
T.shell = function () {
  document.body.innerHTML = '<div class="app"><aside class="rail"><a class="brand" href="#today">' + T.logo(40) + '<b>Take<br>the floor</b></a><div class="navwrap"></div><div class="grow"></div><div class="railstat"></div></aside>' +
    '<div><header class="topbar"><a class="brand" href="#today" aria-label="Take the Floor: Today">' + T.logo(32) + '<b>Take the floor</b></a><span class="sp"></span><span class="st"></span><button class="tbbtn" type="button" id="menuBtn" aria-label="Меню: все разделы" aria-expanded="false" aria-controls="sheet">' + T.icon.menu + '</button></header>' +
    '<main id="main" tabindex="-1"></main></div></div>' +
    '<nav class="tabbar" aria-label="Главные разделы"></nav>' +
    '<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="Все разделы"><div class="sheethead">' + T.logo(36) + '<b>Take the floor</b><span class="sp"></span><button class="tbbtn" type="button" id="sheetClose" aria-label="Закрыть меню">' + T.icon.close + '</button></div><div class="sheetstat"></div><div class="sheetnav"></div></div>';
  T.$('#menuBtn').addEventListener('click', () => openSheet(true));
  T.$('#sheetClose').addEventListener('click', () => openSheet(false));
  T.$('#sheet').addEventListener('click', e => { if (e.target.closest('a')) openSheet(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && T.$('#sheet.open')) openSheet(false); });
  /* the bottom bar steps aside while the keyboard is open */
  const isField = el => el && el.matches && el.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]),select,[contenteditable=true]');
  document.addEventListener('focusin', e => { if (isField(e.target)) document.body.classList.add('kb'); });
  document.addEventListener('focusout', () => setTimeout(() => { if (!isField(document.activeElement)) document.body.classList.remove('kb'); }, 80));
  updateChrome();
  T.on('state', updateChromeSoon); T.on('sync', updateChrome);
  /* v4: a short cross-fade between screens where the browser can do it */
  window.addEventListener('hashchange', () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !calm) { try { document.startViewTransition(render); return; } catch (e) { /* fall through */ } }
    render();
  });
  render();
};
let chromeT = null;
function updateChromeSoon() { clearTimeout(chromeT); chromeT = setTimeout(updateChrome, 300); }
function updateChrome() {
  T.$$('.rail .navwrap').forEach(w => { w.innerHTML = navHTML(); });
  const sn = T.$('.sheetnav'); if (sn) sn.innerHTML = sheetHTML();
  const tb = T.$('.tabbar'); if (tb) tb.innerHTML = tabsHTML();
  markNav();
  const s = T.streak(), m = T.minutesToday();
  const sync = T.sync.state === 'on' ? 'синхронизировано' : T.sync.state === 'connecting' ? 'подключаю синхронизацию…' : 'только на этом устройстве';
  const stat = '<div><b>' + s + '</b> ' + T.plural(s, 'день', 'дня', 'дней') + ' подряд · <b>' + m + '</b> мин сегодня</div>' +
    '<div style="margin-top:6px">' + (T.inClaude ? 'Claude' : 'ИИ') + ' · ' + esc(T.modelName()) + ': <b>' + T.aiUsed() + '</b> из ' + T.aiLimit() + ' запросов</div><div style="margin-top:6px">Прогресс: ' + esc(sync) + '</div>';
  const rs = T.$('.railstat'); if (rs) rs.innerHTML = stat;
  const ss = T.$('.sheetstat'); if (ss) ss.innerHTML = stat;
  const st = T.$('.topbar .st'); if (st) { st.innerHTML = '<span class="tb-s" title="Дней подряд"><i aria-hidden="true"></i>' + s + '</span><span class="tb-m">' + m + '′</span>'; st.setAttribute('aria-label', s + ' ' + T.plural(s, 'день', 'дня', 'дней') + ' подряд, ' + m + ' мин сегодня'); }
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
  current = v;
  try { v.render(main); } catch (e) { console.error(e); main.innerHTML = '<div class="note r">Что-то пошло не так при открытии раздела. Обновите страницу.</div>'; }
  if (T.afterRender) { try { T.afterRender(name); } catch (e) { console.error(e); } }
  markNav(); window.scrollTo(0, 0);
  const t = T.navItems.find(n => n[0] === name); document.title = 'Take the Floor' + (t && name !== 'today' ? ' · ' + t[1] : '');
}
T.rerender = render;
})();
