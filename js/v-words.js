/* Cards: new words from open word lists, English on the front and Russian on the back.
   Dictionary: every word and phrase you study or already know, with search, filters and details. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc;
const $ = (s, r) => (r || document).querySelector(s);

/* ---------- the word base: data/words.js and data/words-extra.js ---------- */
const POS = { n: 'сущ.', v: 'гл.', adj: 'прил.', adv: 'нареч.', prep: 'предлог', conj: 'союз', pron: 'мест.', num: 'числ.', det: 'опред.', article: 'артикль', particle: 'частица' };
const LISTS = (T.wordLists || []).slice();
const byList = {};
T.wordById = {};
LISTS.forEach(L => {
  const raw = (T.wordData || {})[L.id] || '';
  byList[L.id] = raw ? raw.split('\n').map((r, i) => {
    const p = r.split('|'), w = [p[0], p[1] || '', p[2] || '', L.id, i + 1];
    if (!T.wordById[w[0]]) T.wordById[w[0]] = w;
    return w;
  }) : [];
  L.total = byList[L.id].length;
});
T.wordData = null; /* parsed; free the source strings */
T.wordLists = LISTS;
/* "all lists": general words first, then news and business, academic, everyday work, and the long frequency tail */
const ALL = ['ngsl', 'bsl', 'nawl', 'tsl', 'freq'].filter(id => byList[id]);
T.wordCount = () => LISTS.reduce((n, L) => n + L.total, 0);
T.wordListName = w => (LISTS.find(l => l.id === w[3]) || {}).name || '';
T.posLabel = p => String(p || '').split(',').map(x => POS[x]).filter(Boolean).slice(0, 2).join(', ');

/* words you already know: a small set synced as one document (core.js, kind "wk") */
T.knowsWord = en => !!(T.S.wk && T.S.wk[en]);
T.markKnown = function (en, on) { if (!T.S.wk) T.S.wk = {}; if (on) T.S.wk[en] = 1; else delete T.S.wk[en]; T.touch('wk'); };
const seen = w => T.knowsWord(w[0]) || !!T.S.cards['wd:' + w[0]];
/* long lists can start further down: a B2 reader knows the first thousand NGSL words anyway */
const fromOf = id => Math.max(1, +((T.set().cardFrom || {})[id]) || 1);
const listLeft = id => { const f = fromOf(id); return (byList[id] || []).reduce((n, w) => n + (w[4] < f || seen(w) ? 0 : 1), 0); };
function nextWords(list, n, skip) {
  const out = [];
  for (const id of (list === 'all' ? ALL : [list])) {
    const f = fromOf(id);
    for (const w of byList[id] || []) { if (out.length >= n) return out; if (w[4] >= f && !seen(w) && !skip.has(w[0])) out.push(w); }
  }
  return out;
}
T.wordsLeft = list => (list === 'all' ? ALL : [list]).reduce((n, id) => n + listLeft(id), 0);

/* any studied card as {en, ru, ex, note} */
const DECKS = ['word', 'vocab', 'phrase', 'mine'];
function entry(c) {
  const k = c.id.slice(3), d = c.data || {};
  if (c.deck === 'word') { const w = T.wordById[k]; return w ? { en: w[0], ru: w[1], note: T.wordListName(w) + (w[2] ? ' · ' + T.posLabel(w[2]) : '') } : null; }
  if (c.deck === 'vocab') { const v = T.vocabById[k]; return v ? { en: v[2], ru: v[3], ex: v[4], note: 'Термин · ' + (((T.vocabTopics || {})[v[1]] || [])[1] || '') } : null; }
  if (c.deck === 'phrase') { const p = T.phraseById[k]; return p ? { en: p[2], ru: p[3], ex: p[4], note: 'Фраза · ' + (((T.phraseCats || {})[p[1]] || [])[1] || '') } : null; }
  if (c.deck === 'mine') return d.en ? { en: d.en, ru: d.ru || '', note: 'Моя фраза' } : null;
  return null;
}
T.cardEntry = entry;
const hard = c => (c.lapses || 0) >= 2 || (c.ease || 2.5) < 2.05;
const statusOf = c => c.off ? 'off' : T.known(c) ? 'done' : hard(c) ? 'hard' : 'learn';
const STATUS = { learn: ['учу', 'b'], done: ['выучено', ''], hard: ['трудное', 'r'], know: ['знаю', 'y'], off: ['отключено', 'o'] };
const dueLabel = c => { const d = c.due - T.todayNum(); return c.off ? '' : d <= 0 ? 'повторить сегодня' : d === 1 ? 'завтра' : 'через ' + T.ivlLabel(d); };
T.wordsDue = () => T.due().filter(c => DECKS.indexOf(c.deck) >= 0 && entry(c)).length;

/* another word of the base with the same Russian meaning (authority for «власть»): a fair answer, but not the one asked */
const ruKeys = s => String(s || '').toLowerCase().replace(/\([^)]*\)/g, '').split(/[,;]/).map(x => x.trim()).filter(Boolean);
function otherMeaning(text, w) {
  const o = T.wordById[T.canon(text)];
  if (!o || o[0] === w[0]) return null;
  const mine = new Set(ruKeys(w[1]));
  return ruKeys(o[1]).some(k => mine.has(k)) ? o : null;
}

/* ======================= Cards ======================= */
const SESSION = 20;
T.views.cards = {
  render(main) {
    /* v3: 'recall' (default) — the Russian translation, you type or say the English word; 'en' / 'ru' — the old flip cards */
    const st = { list: T.set().cardList || 'ngsl', dir: T.set().cardMode || 'recall', skip: new Set(), done: [], q: [] };
    if (st.list !== 'all' && !byList[st.list]) st.list = 'ngsl';
    let cur = null, busy = false;
    main.innerHTML = T.hero({ kicker: 'Cards · новые слова', title: 'Карточки', claim: 'Перевод по-русски — вспомните слово по-английски, напишите или скажите его. Вспомнили сразу — слово знакомое. Со второй попытки или не вспомнили — оно уходит в повторение. Вспоминать полезнее, чем листать.', pic: T.pic.cards(T.wordsLeft(st.list), 'new words') }) +
      '<div class="chips" id="lists" role="group" aria-label="Набор слов">' + LISTS.concat([{ id: 'all', name: 'Все наборы' }]).map(L =>
        '<button type="button" class="chip" data-list="' + L.id + '" aria-pressed="' + (L.id === st.list) + '" title="' + esc(L.full || 'Все наборы по очереди') + '">' + esc(L.name) + (L.lvl ? '&nbsp;<small class="muted">' + esc(L.lvl) + '</small>' : '') + '</button>').join('') + '</div>' +
      '<div class="row" style="justify-content:space-between;align-items:center;margin:14px 0 18px;gap:12px"><p class="small muted" id="lnote" style="margin:0;flex:1 1 260px"></p>' +
      '<div class="seg" role="group" aria-label="Режим карточек">' + [['recall', 'Вспомнить'], ['en', 'Листать EN → RU'], ['ru', 'Листать RU → EN']].map(d => '<button type="button" data-dir="' + d[0] + '" aria-pressed="' + (d[0] === st.dir) + '">' + d[1] + '</button>').join('') + '</div></div>' +
      '<div class="row" id="from" style="gap:8px;align-items:center;margin:-6px 0 18px"></div><div id="deck"></div>';
    const deck = $('#deck', main);
    $('#from', main).addEventListener('click', e => {
      const b = e.target.closest('[data-from]'); if (!b) return;
      const m = Object.assign({}, T.set().cardFrom || {}); m[st.list] = +b.dataset.from; T.saveSettings({ cardFrom: m });
      st.q = []; cur = null; note(); next();
    });
    $('#lists', main).addEventListener('click', e => {
      const b = e.target.closest('[data-list]'); if (!b) return;
      st.list = b.dataset.list; st.q = []; T.saveSettings({ cardList: st.list });
      main.querySelectorAll('[data-list]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      note(); cur = null; next();
    });
    main.querySelector('.seg').addEventListener('click', e => {
      const b = e.target.closest('[data-dir]'); if (!b) return;
      st.dir = b.dataset.dir; T.saveSettings({ cardMode: st.dir });
      main.querySelectorAll('[data-dir]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      if (cur) { st.q.unshift(cur); cur = null; } next();
    });
    note(); next();

    function note() {
      const ids = st.list === 'all' ? ALL : [st.list];
      const total = ids.reduce((n, id) => n + (byList[id] || []).length, 0), left = T.wordsLeft(st.list);
      const L = LISTS.find(l => l.id === st.list);
      const due = T.due('word').length;
      $('#lnote', main).innerHTML = esc(L ? L.full : 'Все наборы по очереди: основные, деловые, академические, бытовые, частотные') + '<br>Осталось <b>' + left + '</b> из ' + total +
        ' · знаю ' + Object.keys(T.S.wk || {}).length + ' · учу ' + Object.values(T.S.cards).filter(c => c.deck === 'word').length +
        (due ? ' · <a href="#" id="dueRv">повторить слова (' + due + ')</a>' : '');
      const a = $('#dueRv', main); if (a) a.addEventListener('click', e => { e.preventDefault(); T.start('review', { decks: ['word'] }); });
      /* where to start in a long list */
      const len = L ? L.total : 0, f = L ? fromOf(L.id) : 1;
      const steps = [1, 500, 1000, 2000, 4000, 8000].filter(x => x < len - 200);
      $('#from', main).innerHTML = steps.length > 1 ? '<span class="small muted">Начать со слова №</span><div class="seg sm" role="group" aria-label="С какого слова начать">' +
        steps.map(x => '<button type="button" data-from="' + x + '" aria-pressed="' + (x === f) + '">' + String(x) + '</button>').join('') + '</div>' +
        '<span class="small muted">' + (f > 1 ? 'первые ' + (f - 1) + ' слов пропущены' : 'самые частые слова — первыми') + '</span>' : '';
    }

    function next() {
      busy = false;
      if (st.done.length && st.done.length % SESSION === 0 && !st.cont) return summary();
      st.cont = false;
      if (!cur) { if (!st.q.length) st.q = nextWords(st.list, 12, st.skip); cur = st.q.shift() || null; }
      if (!cur) return empty();
      if (st.dir === 'recall') return recall();
      const w = cur, en = st.dir === 'en';
      const face = (big, small, isEn) => '<p class="kicker">' + esc(isEn ? T.wordListName(w) + (w[2] ? ' · ' + T.posLabel(w[2]) : '') : 'Перевод') + '</p>' +
        (isEn ? '<p class="wword" lang="en">' + esc(big) + '</p>' : '<p class="wtr">' + esc(big) + '</p>') + (small || '');
      const listen = T.canSpeak() ? '<button type="button" class="btn ghost sm" data-say="' + esc(w[0]) + '">' + T.icon.play + ' Listen</button>' : '';
      const front = en ? face(w[0], listen + '<p class="small muted wtip">Нажмите — перевод</p>', true) : face(w[1], '<p class="small muted wtip">Нажмите — английское слово</p>', false);
      const back = en ? face(w[1], '<p class="wsub" lang="en">' + esc(w[0]) + '</p>' + listen, false) : face(w[0], '<p class="wsub">' + esc(w[1]) + '</p>' + listen, true);
      deck.innerHTML = '<div class="wcard rise" id="wc"><div class="wflip" id="wf" role="button" tabindex="0" aria-label="Перевернуть карточку"><div class="wside front">' + front + '</div><div class="wside back" aria-hidden="true">' + back + '</div></div></div>' +
        '<div class="wacts"><button type="button" class="btn blue" data-a="learn" title="Клавиша ←">← Учить</button><button type="button" class="btn ghost sm" data-a="skip" title="Клавиша ↓">Пропустить</button><button type="button" class="btn" data-a="know" title="Клавиша →">Знаю →</button></div>' +
        '<p class="small muted wfoot">' + (st.done.length % SESSION + 1) + ' из ' + SESSION + ' · свайп вправо — «Знаю», влево — «Учить»' + (st.done.length ? ' · <a href="#" id="undo">отменить последнее</a>' : '') + '</p>';
      bind();
      if (T.set().autoSpeak !== false && en) T.speak(w[0]);
    }

    function bind() {
      const wc = $('#wc', deck), wf = $('#wf', deck);
      let sx = 0, sy = 0, dx = 0, drag = false, moved = false;
      const flip = () => { wc.classList.toggle('flip'); const on = wc.classList.contains('flip'); wf.querySelector('.front').setAttribute('aria-hidden', String(on)); wf.querySelector('.back').setAttribute('aria-hidden', String(!on)); if (on && st.dir === 'ru' && T.set().autoSpeak !== false) T.speak(cur[0]); };
      wf.addEventListener('pointerdown', e => { if (e.button > 0 || e.target.closest('[data-say]')) return; sx = e.clientX; sy = e.clientY; dx = 0; drag = true; moved = false; wc.style.transition = 'none'; try { wf.setPointerCapture(e.pointerId); } catch (x) { /* old browsers */ } });
      wf.addEventListener('pointermove', e => {
        if (!drag) return; dx = e.clientX - sx; const dy = e.clientY - sy;
        if (!moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) moved = true;
        if (moved) { wc.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 22) + 'deg)'; wc.dataset.hint = dx > 50 ? 'know' : dx < -50 ? 'learn' : ''; }
      });
      const end = cancel => { if (!drag) return; drag = false; wc.style.transition = '';
        if (!cancel && moved && Math.abs(dx) > 90) return act(dx > 0 ? 'know' : 'learn');
        wc.style.transform = ''; wc.dataset.hint = ''; if (!cancel && !moved) flip(); };
      wf.addEventListener('pointerup', () => end(false));
      wf.addEventListener('pointercancel', () => end(true));
      wf.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
      deck.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => act(b.dataset.a)));
      const u = $('#undo', deck); if (u) u.addEventListener('click', e => { e.preventDefault(); undo(); });
      T.keyFn = e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); act('know'); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); act('learn'); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); act('skip'); }
        else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); }
        else if (e.key === 'l' || e.key === 'L' || e.key === 'д' || e.key === 'Д') T.speak(cur[0]);
      };
    }

    /* active recall: Russian prompt, the English word typed or said; a hint after the first miss, the answer after the second */
    function recall() {
      busy = false;
      const w = cur, foot = '<p class="small muted wfoot">' + (st.done.length % SESSION + 1) + ' из ' + SESSION + (st.done.length ? ' · <a href="#" id="undo">отменить последнее</a>' : '') + '</p>';
      deck.innerHTML = '<div class="stage b rise wrecall"><p class="kicker">' + esc(T.wordListName(w) + (w[2] ? ' · ' + T.posLabel(w[2]) : '')) + '</p><p class="muted" style="margin:0 0 4px">Как это по-английски?</p><p class="wtr">' + esc(w[1]) + '</p>' +
        '<div id="ab"></div><div id="hint"></div><div class="row" id="acts" style="margin-top:12px"><button class="btn red" id="chk" type="button">Проверить</button><button class="btn ghost" id="idk" type="button">Не помню</button><button class="btn ghost sm" id="skp" type="button" title="Клавиша ↓ — слово не нужно">Пропустить</button></div><div id="out" style="margin-top:8px"></div></div>' + foot;
      let tries = 0, over = false;
      const box = T.answerBox($('#ab', deck), { placeholder: 'Слово по-английски', onEnter: () => check(false) });
      $('#chk', deck).addEventListener('click', () => check(false));
      $('#idk', deck).addEventListener('click', () => check(true));
      $('#skp', deck).addEventListener('click', () => act('skip'));
      const u = $('#undo', deck); if (u) u.addEventListener('click', e => { e.preventDefault(); undo(); });
      T.keyFn = e => { if (e.key === 'ArrowDown') { e.preventDefault(); act('skip'); } };
      async function check(giveUp) {
        if (over) return;
        await box.stop();
        const text = box.text;
        if (!text && !giveUp) { box.focus(); T.toast('Напишите или скажите слово, или нажмите «Не помню».'); return; }
        if (giveUp) return finish(false);
        const ck = T.check(text, [w[0]]);
        if (ck.ok) return finish(true, ck, tries > 0);
        const alt = otherMeaning(text, w);
        if (alt) { $('#hint', deck).innerHTML = '<div class="hintbox" role="status"><b>Тоже верный перевод</b>, но здесь задумано другое слово: <span class="mask" lang="en">' + esc(T.mask(w[0])) + '</span></div>'; box.text = ''; box.focus(); return; }
        tries++;
        if (tries === 1) { $('#hint', deck).innerHTML = T.hintHTML(T.hintFor(text, [w[0]])); $('#chk', deck).textContent = 'Проверить ещё раз'; box.focus(); return; }
        finish(false, null, false, text);
      }
      function finish(ok, ck, hinted, text) {
        over = true; box.lock(true); $('#acts', deck).hidden = true;
        const kind = ok && !hinted ? 'know' : 'learn';
        const msg = ok && !hinted ? 'Слово знакомое: в повторение оно не пойдёт.' : ok ? 'Со второй попытки: слово уйдёт в повторение, первый повтор завтра.' : 'Слово уйдёт в повторение и вернётся сегодня же.';
        $('#out', deck).innerHTML = '<div class="verdict ' + (ok && !hinted ? 'good">✓ Верно' : ok ? 'mid">✓ Верно со второй попытки' : 'bad">' + (text ? '✗ Не то слово' : 'Ответ')) + '</div>' + (ck ? T.typoHTML(ck.fixes) : '') +
          (text ? '<p class="answer">' + T.diffHTML(text, w[0]) + '</p>' : '') + '<p class="wword" lang="en" style="margin:6px 0">' + esc(w[0]) + '</p><p class="small muted" style="margin:0 0 10px">' + msg + '</p>' +
          '<div class="row">' + T.sayBtn(w[0], 'Listen') + '<button class="btn red" type="button" id="nx">Дальше →</button>' + (ok ? '' : '<button class="btn ghost sm" type="button" id="iknow">Я это знал(а)</button>') + '</div>';
        $('#nx', deck).addEventListener('click', () => act(kind, { hinted: ok && hinted }));
        const ik = $('#iknow', deck); if (ik) ik.addEventListener('click', () => act('know'));
        $('#nx', deck).focus({ preventScroll: true });
        T.keyFn = e => { if (e.key === 'Enter') { e.preventDefault(); act(kind, { hinted: ok && hinted }); } else if (e.key === 'l' || e.key === 'L' || e.key === 'д' || e.key === 'Д') T.speak(w[0]); };
        if (T.set().autoSpeak !== false) T.speak(w[0]);
      }
    }

    function act(kind, o) {
      if (busy || !cur) return; busy = true;
      const w = cur, id = 'wd:' + w[0], had = !!T.S.cards[id];
      if (kind !== 'skip') T.log('wseen'); /* the daily goal on Today counts every decided card */
      if (kind === 'know') T.markKnown(w[0], true);
      else if (kind === 'learn') { T.ensureCard(id, 'word'); if (o && o.hinted && !had) T.grade(id, 2); T.log('wnew'); }
      else st.skip.add(w[0]);
      st.done.push([w, kind, !had]); cur = null;
      const wc = $('#wc', deck);
      if (st.dir === 'recall') { note(); next(); }
      else if (wc && kind !== 'skip') { wc.style.transform = 'translateX(' + (kind === 'know' ? 120 : -120) + 'vw) rotate(' + (kind === 'know' ? 18 : -18) + 'deg)'; wc.style.opacity = '0'; setTimeout(() => { note(); next(); }, 200); }
      else { note(); next(); }
    }
    function undo() {
      const last = st.done.pop(); if (!last) return;
      const w = last[0];
      if (last[1] === 'know') T.markKnown(w[0], false);
      else if (last[1] === 'learn') { const c = T.S.cards['wd:' + w[0]]; if (c && (last[2] || (!c.reps && !c.last))) { delete T.S.cards[c.id]; T.touch('cards', c.id); } }
      else st.skip.delete(w[0]);
      if (cur) st.q.unshift(cur);
      cur = w; st.cont = true; note(); next();
    }
    function summary() {
      const part = st.done.slice(-SESSION), learn = part.filter(x => x[1] === 'learn'), know = part.filter(x => x[1] === 'know').length;
      deck.innerHTML = '<div class="stage y rise"><p class="kicker">' + SESSION + ' карточек позади</p><h2 class="disp">Готово</h2>' +
        '<div class="stats"><div class="stat"><p class="num">' + know + '</p><p>уже знаю</p></div><div class="stat"><p class="num">' + learn.length + '</p><p>буду учить</p></div><div class="stat"><p class="num">' + (part.length - know - learn.length) + '</p><p>пропущено</p></div></div>' +
        (learn.length ? '<p>Новые слова уже в повторении. Повторите их сразу, пока помните, — так они держатся дольше.</p><p class="small">' + learn.map(x => '<b lang="en">' + esc(x[0][0]) + '</b> — ' + esc(x[0][1].split(',')[0])).join(' · ') + '</p>' : '') +
        '<div class="row" style="margin-top:14px">' + (learn.length ? '<button type="button" class="btn red" id="rv">Повторить новые (' + learn.length + ')</button>' : '') + '<button type="button" class="btn ' + (learn.length ? 'ghost' : 'red') + '" id="more">Ещё ' + SESSION + ' слов</button></div></div>';
      const rv = $('#rv', deck); if (rv) rv.addEventListener('click', () => T.start('review', { decks: ['word'] }));
      $('#more', deck).addEventListener('click', () => { st.cont = true; next(); });
      T.keyFn = e => { if (e.key === 'Enter') { e.preventDefault(); st.cont = true; next(); } };
    }
    function empty() {
      deck.innerHTML = '<div class="empty"><p><b>В этом наборе новых слов нет.</b></p><p>Все слова отмечены как знакомые или уже в повторении. Выберите другой набор выше или загляните в «Словарь».</p><p><a class="btn" href="#words">Открыть словарь</a></p></div>';
    }
  },
  leave() { T.stopSpeak(); }
};

/* ======================= Dictionary ======================= */
T.views.words = {
  render(main) {
    const st = { f: 'all', sort: 'new', q: '', n: 60 };
    let items = [];
    main.innerHTML = '<div id="hd"></div>' +
      '<div class="row" style="gap:10px;margin:0 0 14px"><input id="q" type="search" placeholder="Поиск: по-английски или по-русски" autocomplete="off" autocapitalize="off" spellcheck="false" style="flex:1 1 240px;min-width:0" aria-label="Поиск по словарю">' +
      '<button type="button" class="btn ghost" id="add">+ Своё слово</button></div>' +
      '<div class="chips" id="flt" role="group" aria-label="Фильтр"></div>' +
      '<div class="row" style="justify-content:space-between;align-items:center;margin:12px 0"><p class="small muted" id="cnt" style="margin:0"></p><div class="seg" id="srt" role="group" aria-label="Порядок">' +
      [['new', 'Новые'], ['az', 'A–Z'], ['due', 'К повтору']].map(s => '<button type="button" data-s="' + s[0] + '" aria-pressed="' + (s[0] === st.sort) + '">' + s[1] + '</button>').join('') + '</div></div>' +
      '<div id="lst"></div><div id="base"></div>';
    const q = $('#q', main);
    let tmr = 0;
    q.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { st.q = q.value.trim().toLowerCase(); st.n = 60; list(); }, 160); });
    $('#flt', main).addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; st.f = b.dataset.f; st.n = 60; list(); });
    $('#srt', main).addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; st.sort = b.dataset.s; main.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); list(); });
    $('#add', main).addEventListener('click', addOwn);
    T.viewOn('state', () => { if (!document.querySelector('.modal')) refresh(); });
    refresh();

    function collect() {
      const out = [];
      Object.values(T.S.cards).forEach(c => { if (DECKS.indexOf(c.deck) < 0) return; const e = entry(c); if (e) out.push({ c, e, s: statusOf(c), t: c.created || 0 }); });
      Object.keys(T.S.wk || {}).forEach((en, i) => { if (T.S.cards['wd:' + en]) return; const w = T.wordById[en]; out.push({ w: en, e: { en, ru: w ? w[1] : '', note: w ? T.wordListName(w) + (w[2] ? ' · ' + T.posLabel(w[2]) : '') : '' }, s: 'know', t: i }); });
      return out;
    }
    function refresh() {
      items = collect();
      const due = T.wordsDue();
      $('#hd', main).innerHTML = T.hero({ kicker: 'Dictionary · мой словарь', title: 'Словарь', claim: 'Все слова и фразы, которые вы учите или уже знаете. Нажмите на слово — подробности, произношение, сброс.',
        pic: T.pic.words(items.length), extra: '<div class="row" style="margin-top:16px">' + (due ? '<button type="button" class="btn red" id="rv">Повторить сейчас (' + due + ')</button>' : '<span class="tag o">на сегодня всё повторено</span>') + '<a class="btn ghost" href="#cards">Новые слова</a></div>' });
      const rv = $('#rv', main); if (rv) rv.addEventListener('click', () => T.start('review', { decks: DECKS }));
      list();
    }
    function list() {
      const cnt = { all: items.length, learn: 0, done: 0, hard: 0, know: 0, off: 0 };
      items.forEach(x => { cnt[x.s]++; });
      $('#flt', main).innerHTML = [['all', 'Все'], ['learn', 'Учу'], ['hard', 'Трудные'], ['done', 'Выучено'], ['know', 'Знаю'], ['off', 'Отключено']].filter(f => f[0] === 'all' || f[0] === st.f || cnt[f[0]])
        .map(f => '<button type="button" class="chip" data-f="' + f[0] + '" aria-pressed="' + (f[0] === st.f) + '">' + f[1] + '&nbsp;<small>' + cnt[f[0]] + '</small></button>').join('');
      let v = items.filter(x => st.f === 'all' ? x.s !== 'off' : x.s === st.f);
      if (st.q) v = v.filter(x => x.e.en.toLowerCase().indexOf(st.q) >= 0 || String(x.e.ru).toLowerCase().indexOf(st.q) >= 0);
      if (st.sort === 'az') v.sort((a, b) => a.e.en.localeCompare(b.e.en));
      else if (st.sort === 'due') v.sort((a, b) => (a.c ? a.c.due : 1e9) - (b.c ? b.c.due : 1e9));
      else v.sort((a, b) => (b.c ? 1 : 0) - (a.c ? 1 : 0) || b.t - a.t);
      $('#cnt', main).textContent = v.length + ' ' + T.plural(v.length, 'запись', 'записи', 'записей') + (st.q ? ' по запросу «' + st.q + '»' : '');
      const L = $('#lst', main);
      if (!items.length) L.innerHTML = '<div class="empty"><p><b>Словарь пока пуст.</b></p><p>Слова появляются здесь, когда вы отмечаете их в «Карточках» или учите фразы в повторении.</p><p><a class="btn red" href="#cards">Открыть карточки</a></p></div>';
      else if (!v.length) L.innerHTML = '<p class="muted">Ничего не найдено.</p>';
      else L.innerHTML = '<div class="list">' + v.slice(0, st.n).map(x => {
        const s = STATUS[x.s];
        return '<button type="button" class="li tile" data-k="' + esc(x.c ? x.c.id : 'wk:' + x.w) + '"><span class="tx"><b lang="en">' + esc(x.e.en) + '</b><br><span class="small muted">' + esc(x.e.ru) + '</span></span>' +
          '<span style="text-align:right;flex:none"><span class="tag ' + s[1] + '">' + s[0] + '</span>' + (x.c && x.s !== 'off' ? '<br><span class="small muted">' + dueLabel(x.c) + '</span>' : '') + '</span></button>';
      }).join('') + '</div>' + (v.length > st.n ? '<div class="row" style="margin-top:12px"><button type="button" class="btn ghost" id="moreL">Показать ещё (' + (v.length - st.n) + ')</button></div>' : '');
      L.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => detail(b.dataset.k)));
      const m = $('#moreL', main); if (m) m.addEventListener('click', () => { st.n += 120; list(); });
      base();
    }
    /* search the whole base of ~17 000 words and add from it */
    function base() {
      const B = $('#base', main);
      if (st.q.length < 2) { B.innerHTML = ''; return; }
      const res = [], qq = st.q, terms = [];
      /* terms of data/vocab-v3.js and other vocabulary that is not in the word lists */
      for (const v of (T.vocab || [])) {
        if (terms.length >= 6) break;
        if (T.S.cards['vo:' + v[0]]) continue;
        if (v[2].toLowerCase().replace(/^(an?|the) /, '').indexOf(qq) === 0 || v[2].toLowerCase().indexOf(qq) === 0 || (qq.length >= 3 && /[а-яё]/.test(qq) && String(v[3]).toLowerCase().indexOf(qq) >= 0)) terms.push(v);
      }
      for (const L of LISTS) for (const w of byList[L.id]) {
        if (res.length >= 12) break;
        if (seen(w)) continue;
        if (w[0].indexOf(qq) === 0 || (qq.length >= 3 && /[а-яё]/.test(qq) && w[1].toLowerCase().indexOf(qq) >= 0)) res.push(w);
      }
      B.innerHTML = !res.length && !terms.length ? '' : '<h3 class="disp" style="font-size:18px;margin:26px 0 8px">В базе слов</h3><div class="list">' + terms.map(v =>
        '<div class="li"><span class="tx"><b lang="en">' + esc(v[2]) + '</b> <span class="tag o">термин</span><br><span class="small muted">' + esc(v[3]) + '</span></span>' +
        '<span class="row" style="gap:6px;flex:none"><button type="button" class="btn blue sm" data-learnv="' + esc(v[0]) + '">Учить</button></span></div>').join('') + res.map(w =>
        '<div class="li"><span class="tx"><b lang="en">' + esc(w[0]) + '</b> <span class="small muted">' + esc(T.posLabel(w[2])) + '</span><br><span class="small muted">' + esc(w[1]) + '</span></span>' +
        '<span class="row" style="gap:6px;flex:none"><button type="button" class="btn blue sm" data-learn="' + esc(w[0]) + '">Учить</button><button type="button" class="btn ghost sm" data-know="' + esc(w[0]) + '">Знаю</button></span></div>').join('') + '</div>';
      B.querySelectorAll('[data-learn]').forEach(b => b.addEventListener('click', () => { T.ensureCard('wd:' + b.dataset.learn, 'word'); T.log('wnew'); T.toast('Добавлено в повторение: ' + b.dataset.learn); }));
      B.querySelectorAll('[data-learnv]').forEach(b => b.addEventListener('click', () => { T.ensureCard('vo:' + b.dataset.learnv, 'vocab'); T.log('wnew'); T.toast('Добавлено в повторение'); }));
      B.querySelectorAll('[data-know]').forEach(b => b.addEventListener('click', () => { T.markKnown(b.dataset.know, true); T.toast('Отмечено как знакомое'); }));
    }
    function detail(k) {
      if (k.indexOf('wk:') === 0) {
        const en = k.slice(3), w = T.wordById[en];
        return T.modal('<p class="kicker">Знаю · ' + esc(w ? T.wordListName(w) : '') + '</p><h2 class="disp" lang="en" style="word-break:break-word">' + esc(en) + '</h2>' + (w ? '<p class="prompt">' + esc(w[1]) + '</p>' : '') +
          '<p class="small muted">Слово отмечено как знакомое: в карточках и повторении его нет.</p><div class="row" style="margin-top:14px">' + T.sayBtn(en) +
          '<button type="button" class="btn blue" id="toL">Всё-таки учить</button><button type="button" class="btn ghost" id="unK">Убрать из «Знаю»</button><button type="button" class="btn ghost" data-close>Закрыть</button></div>', (box, close) => {
          $('#toL', box).addEventListener('click', () => { T.markKnown(en, false); T.ensureCard('wd:' + en, 'word'); close(); refresh(); });
          $('#unK', box).addEventListener('click', () => { T.markKnown(en, false); close(); refresh(); });
        });
      }
      const c = T.S.cards[k]; if (!c) return; const e = entry(c); if (!e) return;
      const nd = c.off ? '—' : c.due <= T.todayNum() ? 'сегодня' : T.addDays(T.today(), c.due - T.todayNum()).split('-').reverse().join('.');
      T.modal('<p class="kicker">' + esc(e.note) + '</p><h2 class="disp" lang="en" style="word-break:break-word">' + esc(e.en) + '</h2><p class="prompt">' + esc(e.ru) + '</p>' + (e.ex ? '<p lang="en"><i>' + esc(e.ex) + '</i></p>' : '') +
        '<div class="kv"><span>Статус</span><b>' + STATUS[statusOf(c)][0] + '</b></div><div class="kv"><span>Повторений подряд</span><b>' + (c.reps || 0) + '</b></div><div class="kv"><span>Ошибок</span><b>' + (c.lapses || 0) + '</b></div>' +
        '<div class="kv"><span>Интервал</span><b>' + (c.ivl ? T.ivlLabel(c.ivl) : '—') + '</b></div><div class="kv"><span>Следующий повтор</span><b>' + nd + '</b></div>' +
        '<div class="row" style="margin-top:16px">' + T.sayBtn(e.en) + '<button type="button" class="btn ghost" id="rst" title="Начать с нуля: повтор сегодня">Учить заново</button>' +
        '<button type="button" class="btn ghost" id="off">' + (c.off ? 'Вернуть в повторение' : 'Не повторять') + '</button>' +
        (c.deck === 'word' ? '<button type="button" class="btn ghost" id="kn">Я это знаю</button>' : '') + '<button type="button" class="btn" data-close>Закрыть</button></div>', (box, close) => {
        $('#rst', box).addEventListener('click', () => { c.reps = 0; c.ivl = 0; c.due = T.todayNum(); c.off = false; T.touch('cards', c.id); close(); T.toast('Карточка начнётся сначала сегодня'); refresh(); });
        $('#off', box).addEventListener('click', () => { c.off = !c.off; if (!c.off && c.due < T.todayNum()) c.due = T.todayNum(); T.touch('cards', c.id); close(); refresh(); });
        const kn = $('#kn', box); if (kn) kn.addEventListener('click', () => { delete T.S.cards[c.id]; T.touch('cards', c.id); T.markKnown(c.id.slice(3), true); close(); refresh(); });
      });
    }
    function addOwn() {
      T.modal('<h2 class="disp">Своё слово</h2><p class="small muted">Слово или фраза попадёт в повторение. Перевод можно не писать: тогда в повторении нужно будет придумать с ней предложение.</p>' +
        '<label class="small" for="nen">По-английски</label><input type="text" id="nen" lang="en" autocapitalize="off" spellcheck="false" maxlength="200" style="width:100%;margin:4px 0 12px">' +
        '<label class="small" for="nru">Перевод</label><input type="text" id="nru" maxlength="200" style="width:100%;margin:4px 0 12px">' +
        '<div class="row end"><button type="button" class="btn ghost" data-close>Отмена</button><button type="button" class="btn red" id="ok">Добавить</button></div>', (box, close) => {
        const go = () => { const en = $('#nen', box).value.trim(), ru = $('#nru', box).value.trim(); if (!en) { $('#nen', box).focus(); return; } T.addPhrase(en, ru); close(); T.toast('Добавлено: ' + en); refresh(); };
        $('#ok', box).addEventListener('click', go);
        box.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
      });
    }
  }
};
})();
