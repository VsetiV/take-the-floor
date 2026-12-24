/* Cards: new words from open word lists, English on the front and Russian on the back.
   Dictionary: every word and phrase you study or already know, with search, filters and details. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc;
const $ = (s, r) => (r || document).querySelector(s);

/* ---------- the word base: data/words.js and data/words-extra.js ---------- */
const POS = { n: 'noun', v: 'verb', adj: 'adj.', adv: 'adv.', prep: 'prep.', conj: 'conj.', pron: 'pron.', num: 'num.', det: 'det.', article: 'article', particle: 'particle',
  preposition: 'prep.', conjunction: 'conj.', pronoun: 'pron.', determiner: 'det.', numeral: 'num.', postposition: 'prep.' };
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
/* a B2 reader knows the first ~2000 NGSL words, so that list starts at 2000 unless the learner chose otherwise */
const fromOf = id => { const v = +((T.set().cardFrom || {})[id]); return Math.max(1, v || (id === 'ngsl' ? 2000 : 1)); };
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
  if (c.deck === 'vocab') { const v = T.vocabById[k]; return v ? { en: v[2], ru: v[3], ex: v[4], note: 'Term · ' + (((T.vocabTopics || {})[v[1]] || [])[1] || '') } : null; }
  if (c.deck === 'phrase') { const p = T.phraseById[k]; return p ? { en: p[2], ru: p[3], ex: p[4], note: 'Phrase · ' + (((T.phraseCats || {})[p[1]] || [])[1] || '') } : null; }
  if (c.deck === 'mine') return d.en ? { en: d.en, ru: d.ru || '', note: 'My phrase' } : null;
  return null;
}
T.cardEntry = entry;
const hard = c => (c.lapses || 0) >= 2 || (c.ease || 2.5) < 2.05;
const statusOf = c => c.off ? 'off' : T.known(c) ? 'done' : hard(c) ? 'hard' : 'learn';
const STATUS = { learn: 'Learning', done: 'Learned', hard: 'Hard', know: 'Known', off: 'Off' };
const dueLabel = c => { const d = c.due - T.todayNum(); return c.off ? '' : d <= 0 ? 'Today' : d === 1 ? 'Tomorrow' : 'In ' + T.ivlLabel(d, true); };
T.wordsDue = () => T.due().filter(c => DECKS.indexOf(c.deck) >= 0 && entry(c)).length;

/* another word of the base with the same Russian meaning (authority for «власть»): a fair answer, but not the one asked */
const ruKeys = s => String(s || '').toLowerCase().replace(/\([^)]*\)/g, '').split(/[,;]/).map(x => x.trim()).filter(Boolean);
function otherMeaning(text, w) {
  const o = T.wordById[T.canon(text)];
  if (!o || o[0] === w[0]) return null;
  const mine = new Set(ruKeys(w[1]));
  return ruKeys(o[1]).some(k => mine.has(k)) ? o : null;
}

/* the two halves of the section: what you know and learn, and new words one by one. #cards is a screen of its own, so the way back, the plan and old links work as before */
T.wordTabs = on => '<nav class="wtabs" aria-label="Words">' + [['words', 'Dictionary'], ['cards', 'New cards']].map(x => '<a href="#' + x[0] + '"' + (x[0] === on ? ' aria-current="page"' : '') + '>' + x[1] + '</a>').join('') + '</nav>';
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('.wtabs a'); if (!a) return; e.preventDefault(); if (!a.hasAttribute('aria-current')) T.go(a.getAttribute('href').slice(1), 'fade'); });

/* ======================= Cards ======================= */
const SESSION = 20;
T.views.cards = {
  render(main) {
    /* recall (by default): the Russian translation, you type or say the English word; en, ru: cards that turn over */
    const st = { list: T.set().cardList || 'ngsl', dir: T.set().cardMode || 'recall', skip: new Set(), done: [], q: [] };
    if (st.list !== 'all' && !byList[st.list]) st.list = 'ngsl';
    let cur = null, head = null;
    const all = LISTS.concat([{ id: 'all', name: 'All lists' }]), L = () => all.find(l => l.id === st.list);
    const pick = (attr, list, on, cls) => list.map(x => '<button type="button" class="' + (cls || '') + '" data-' + attr + '="' + x[0] + '" aria-pressed="' + (x[0] === on) + '">' + x[1] + '</button>').join('');
    const sh = T.setupShell(main, { title: 'words', top: T.wordTabs('cards'), line: '',
      body: '<p class="kicker">Word list</p><div class="chips" id="lists" role="group" aria-label="Word list">' + pick('list', all.map(l => [l.id, esc(T.label(l.name)) + (l.lvl ? '&nbsp;<small class="muted">' + esc(l.lvl) + '</small>' : '')]), st.list, 'chip') + '</div><p class="small muted" id="lnote"></p>' +
        '<p class="kicker">Answer</p><div class="seg" role="group" aria-label="Card mode">' + pick('dir', [['recall', 'Write or say'], ['en', 'Card: EN → RU'], ['ru', 'Card: RU → EN']], st.dir) + '</div><div id="from"></div>' });
    sh.body.addEventListener('click', e => {
      const b = e.target.closest('[data-list],[data-dir],[data-from]'); if (!b) return; const d = b.dataset;
      if (d.dir) { st.dir = d.dir; T.saveSettings({ cardMode: st.dir }); if (cur) st.q.unshift(cur); }
      else {
        if (d.list) { st.list = d.list; T.saveSettings({ cardList: st.list }); } else T.saveSettings({ cardFrom: Object.assign({}, T.set().cardFrom, { [st.list]: +d.from }) });
        st.q = [];
      }
      T.$$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      cur = null; T.turn('soft', deal);
    });
    deal();

    function deal() {
      const ids = st.list === 'all' ? ALL : [st.list], len = L().total || 0, steps = [1, 500, 1000, 2000, 4000, 8000].filter(x => x < len - 200);
      sh.setLine(T.label(L().name) + (st.list === 'all' ? '' : ' words'));
      $('#lnote', main).textContent = T.wordsLeft(st.list) + ' of ' + ids.reduce((n, id) => n + (byList[id] || []).length, 0) + ' words left';
      /* a long list can be started further down */
      $('#from', main).innerHTML = steps.length > 1 ? '<p class="kicker">Start from word</p><div class="seg" role="group" aria-label="Start from word">' + pick('from', steps.map(x => [x, x]), fromOf(st.list)) + '</div>' : '';
      head = T.run(sh.host, '', undo, false, 'Undo'); next({ still: true });
    }
    function next(o) {
      const was = $('.missed', main); if (was) was.remove();
      const n = st.done.length % SESSION, over = st.done.length && !n && !st.cont; st.cont = false;
      if (!cur && !over) { if (!st.q.length) st.q = nextWords(st.list, 12, st.skip); cur = st.q.shift() || null; }
      head.begun(st.done.length > 0);
      if (over) return summary();
      if (!cur) return T.swap(head.stage, '<div class="empty"><p><b>No new words here</b></p><p><a class="btn" href="#words">Open dictionary</a></p></div>');
      head.at(n + 1 + ' / ' + SESSION, n / SESSION);
      if (st.dir === 'recall') recall(o); else flip(o);
    }

    /* a card that turns over by a tap; pulled to the right it is known, to the left it goes to learning */
    function flip(o) {
      const w = cur, en = st.dir === 'en', M = T.motion, word = '<p class="wword" lang="en">' + esc(w[0]) + '</p>', ru = cls => '<p class="' + cls + '">' + esc(w[1]) + '</p>', say = T.sayIcon(w[0]);
      if (!$('.wdeck', head.stage)) {
        head.stage.innerHTML = '<div class="wdeck"></div><div class="wacts"><button type="button" class="btn ghost" data-a="learn">Learn</button><button type="button" class="lnk" data-a="skip">Skip</button><button type="button" class="btn ghost" data-a="know">Know</button></div>';
        $('.wacts', head.stage).addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a); });
      }
      const wc = T.swap($('.wdeck', head.stage), '<div class="wcard"><div class="wflip" role="button" tabindex="0" aria-label="Turn the card over"><div class="wside front">' + (en ? word + say : ru('wtr')) + '</div><div class="wside back" inert>' +
        (en ? ru('wtr') + '<p class="wsub" lang="en">' + esc(w[0]) + '</p>' : word + ru('wsub')) + say + '</div></div><i class="wsay know">Know</i><i class="wsay learn">Learn</i></div>', o), wf = wc.firstChild;
      const turn = () => { const on = wc.classList.toggle('flip'); $('.front', wf).inert = on; $('.back', wf).inert = !on; if (on && !en && T.set().autoSpeak !== false) T.speak(w[0]); };
      wf.addEventListener('click', e => { if (!e.target.closest('[data-say]')) turn(); });
      wf.addEventListener('keydown', e => { if (e.target === wf && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); turn(); } });
      let x = 0, x0 = 0;
      T.drag(wc, {
        axis: 'x', grab() { x0 = M.stop(wc); },
        move(d) { x = x0 + d; wc.style.transform = M.look.card(x); wc.dataset.hint = x > 44 ? 'know' : x < -44 ? 'learn' : ''; },
        end(d, v) {
          const to = x + M.rest(v); wc.style.transform = '';
          if (Math.abs(to) > wc.offsetWidth / 2) return act(to > 0 ? 'know' : 'learn', { at: x, v });
          wc.dataset.hint = ''; M.slide(wc, 'card', x, 0, 'toss', { v });
        }
      });
      T.keyFn = e => {
        const kind = { ArrowRight: 'know', ArrowLeft: 'learn', ArrowDown: 'skip' }[e.key];
        if (kind) { e.preventDefault(); act(kind); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); turn(); } else if (/^[lд]$/i.test(e.key)) T.speak(w[0]);
      };
      if (T.set().autoSpeak !== false && en) T.speak(w[0]);
    }

    /* active recall: a hint after the first miss, the answer after the second */
    function recall(o) {
      const w = cur, sheet = T.swap(head.stage, '<div class="stage task"><p class="kicker">' + esc(T.cap1(T.posLabel(w[2]) || 'word')) + '</p><p class="prompt">' + esc(w[1]) + '</p><div id="ab"></div><div id="hint"></div>' +
        '<div class="row" id="acts"><button class="btn" id="chk" type="button">Check</button><button class="btn ghost" id="skp" type="button">Skip</button><button class="btn ghost" id="idk" type="button">Don’t remember</button></div><div id="out"></div></div>', o && o.still ? o : null);
      let tries = 0, over = false;
      const box = T.answerBox($('#ab', sheet), { placeholder: 'English word', onEnter: () => check(false) }), hint = $('#hint', sheet);
      $('#chk', sheet).addEventListener('click', () => check(false));
      $('#idk', sheet).addEventListener('click', () => check(true));
      $('#skp', sheet).addEventListener('click', () => act('skip'));
      T.keyFn = e => { if (e.key === 'ArrowDown') { e.preventDefault(); act('skip'); } };
      async function check(giveUp) {
        if (over || !await T.halt(box)) return;
        const text = box.text;
        if (!text && !giveUp) { box.focus(); T.toast('Type a word.'); return; }
        if (giveUp) return finish(false);
        const ck = T.check(text, [w[0]]);
        if (ck.ok) return finish(true, ck, tries > 0);
        const alt = otherMeaning(text, w), grow = T.flow(sheet);
        if (alt) { hint.innerHTML = '<div class="hintbox" role="status"><b>Смысл верный, но слово другое:</b> <span class="mask" lang="en">' + esc(T.mask(w[0])) + '</span></div>'; box.text = ''; }
        else if (tries++) return finish(false, null, false, text);
        else { hint.innerHTML = T.hintHTML(T.hintFor(text, [w[0]])); $('#chk', sheet).textContent = 'Check again'; }
        box.focus(); grow(); T.see($('#acts', sheet));
      }
      function finish(ok, ck, hinted, text) {
        const grow = T.flow(sheet), out = $('#out', sheet), go = () => act(ok && !hinted ? 'know' : 'learn', { hinted: ok && hinted });
        over = true; box.lock(true); $('#acts', sheet).hidden = true; hint.innerHTML = '';
        out.innerHTML = T.verdict(!ok ? 'bad' : hinted ? 'mid' : 'good', ok ? '✓ correct' + (hinted ? ' on second try' : '') : text ? '✗ wrong word' : 'answer', w[0]) + (ck ? T.typoHTML(ck.fixes) : '') +
          (text ? '<p class="answer">' + T.diffHTML(text, w[0]) + '</p>' : '') + '<p class="wword" lang="en">' + esc(w[0]) + '</p>' + (ok && !hinted ? '' : '<p class="small muted">Comes back ' + (ok ? 'tomorrow' : 'today') + '</p>') +
          (ok ? '' : '<div class="row links"><button class="lnk" type="button" id="iknow">I knew it</button></div>') + T.nextRow();
        $('#nx', out).addEventListener('click', go); T.aim($('#nx', out));
        if (!ok) $('#iknow', out).addEventListener('click', () => act('know'));
        T.keyFn = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } else if (/^[lд]$/i.test(e.key)) T.speak(w[0]); };
        grow(); T.see(out);
        if (T.set().autoSpeak !== false) T.speak(w[0]);
      }
    }

    function act(kind, o) {
      if (!cur) return; o = o || {};
      const w = cur, id = 'wd:' + w[0], had = !!T.S.cards[id];
      if (!T.set().cardsStarted) T.saveSettings({ cardsStarted: true });
      if (kind !== 'skip') T.log('wseen'); /* the daily goal on Today counts every decided card */
      if (kind === 'know') T.markKnown(w[0], true);
      else if (kind === 'learn') { T.ensureCard(id, 'word'); if (o.hinted && !had) T.grade(id, 2); T.log('wnew'); }
      else st.skip.add(w[0]);
      st.done.push([w, kind, !had]); cur = null;
      next({ to: kind === 'know' ? 1 : -1, at: o.at, v: o.v });
    }
    /* the last card comes back from the side it went to */
    function undo() {
      const last = st.done.pop(); if (!last) return;
      const w = last[0], kind = last[1];
      if (kind === 'know') T.markKnown(w[0], false);
      else if (kind === 'learn') { const c = T.S.cards['wd:' + w[0]]; if (c && (last[2] || (!c.reps && !c.last))) { delete T.S.cards[c.id]; T.touch('cards', c.id); } }
      else st.skip.delete(w[0]);
      if (cur) st.q.unshift(cur);
      cur = w; st.cont = true; next({ still: true });
      if (!T.calm()) T.motion.slide($('.wcard,.stage', head.stage), 'card', window.innerWidth * (kind === 'know' && st.dir !== 'recall' ? 1 : -1), 0);
    }
    function summary() {
      const part = st.done.slice(-SESSION), by = kind => part.filter(x => x[1] === kind), learn = by('learn'), more = () => { st.cont = true; next(); };
      T.lastSheet(head, {
        big: learn.length + ' new', note: by('know').length + ' known, ' + by('skip').length + ' skipped',
        acts: [['next ' + SESSION + ' words', more], learn.length && ['review the new ones', () => T.start('review', { decks: ['word'] })]],
        list: { title: 'to learn', items: learn, row: x => T.pair(x[0][0], x[0][1]) }
      });
      head.begun(true); /* the last card can still be taken back */
      T.keyFn = e => { if (e.key === 'Enter') { e.preventDefault(); more(); } };
    }
  },
  leave() { T.stopSpeak(); }
};

/* ======================= Dictionary ======================= */
T.views.words = {
  render(main) {
    const st = { f: 'all', sort: 'new', q: '', n: 60 };
    let items = [], tmr = 0;
    main.innerHTML = T.hero({ title: 'words' }) + T.wordTabs('words') + '<div class="row" id="do"></div>' +
      '<div class="find"><input id="q" type="search" placeholder="Search" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Search dictionary"><button type="button" class="btn ghost icon" id="add" aria-label="Add a word">' + T.icon.plus + '</button></div>' +
      '<div class="chips line" id="flt" role="group" aria-label="Filter"></div>' +
      '<div class="lhead" id="srow"><p id="cnt" role="status"></p><select class="pick" id="srt" aria-label="Order">' + [['new', 'Newest first'], ['due', 'Due first'], ['az', 'A – Z']].map(s => '<option value="' + s[0] + '">' + s[1] + '</option>').join('') + '</select></div>' +
      '<div id="lst"></div><div id="base"></div>';
    const q = $('#q', main), was = {};
    /* the parts of the screen are rewritten only when something in them has changed */
    const put = (s, html) => { const e = $(s, main); if (was[s] !== html) { was[s] = html; e.innerHTML = html; } return e; };
    q.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { st.q = q.value.trim().toLowerCase(); st.n = 60; list(); }, 160); });
    $('#flt', main).addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) T.turn('soft', () => { st.f = b.dataset.f; st.n = 60; list(); }); });
    $('#srt', main).addEventListener('change', e => T.turn('soft', () => { st.sort = e.target.value; list(); }));
    $('#add', main).addEventListener('click', addOwn);
    $('#do', main).addEventListener('click', e => { if (e.target.closest('#rv')) T.go('review'); });
    $('#lst', main).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) detail(b.dataset.k); else if (e.target.closest('#moreL')) { st.n += 120; list(); } });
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
      const due = T.reviewToday();
      put('#do', !items.length ? '' : due ? '<button type="button" class="btn" id="rv">Review · ' + due + '</button>' : '<p class="muted">Nothing to review today</p>');
      list();
    }
    function list() {
      const has = new Set(items.map(x => x.s)), kinds = [['learn', 'Learning'], ['hard', 'Hard'], ['done', 'Learned'], ['know', 'Known'], ['off', 'Off']].filter(f => f[0] === st.f || has.has(f[0]));
      put('#flt', kinds.length < 2 ? '' : [['all', 'All']].concat(kinds).map(f => '<button type="button" class="chip" data-f="' + f[0] + '" aria-pressed="' + (f[0] === st.f) + '">' + f[1] + '</button>').join(''));
      let v = items.filter(x => st.f === 'all' ? x.s !== 'off' : x.s === st.f);
      if (st.q) v = v.filter(x => x.e.en.toLowerCase().indexOf(st.q) >= 0 || String(x.e.ru).toLowerCase().indexOf(st.q) >= 0);
      if (st.sort === 'az') v.sort((a, b) => a.e.en.localeCompare(b.e.en));
      else if (st.sort === 'due') v.sort((a, b) => (a.c ? a.c.due : 1e9) - (b.c ? b.c.due : 1e9));
      else v.sort((a, b) => (b.c ? 1 : 0) - (a.c ? 1 : 0) || b.t - a.t);
      $('#cnt', main).textContent = v.length + ' ' + (v.length === 1 ? 'entry' : 'entries') + (st.q ? ' for “' + st.q + '”' : '');
      const none = !items.length;
      /* sorted by day, the day is a heading over its words; otherwise it stands at the right, and only when it is not today: half of the list is for today */
      const when = x => x.c && x.s !== 'off' ? dueLabel(x.c) : STATUS[x.s], days = st.sort === 'due';
      const head = (x, prev) => days && (!prev || when(prev) !== when(x)) ? '<h2 class="kicker day">' + when(x) + '</h2>' : '';
      const end = x => { const t = (x.s === 'hard' && st.f !== 'hard' ? ['<b>Hard</b>'] : []).concat(days || when(x) === 'Today' || (st.f === x.s && !x.c) ? [] : [when(x)]); return t.length ? '<span class="small muted when">' + t.join(' · ') + '</span>' : ''; };
      $('#flt', main).hidden = $('#srow', main).hidden = none; $('#srt', main).hidden = v.length < 3;
      /* at the right: when the word comes back; for the others, what they are */
      put('#lst', none && !st.q ? '<div class="empty"><p><b>No words yet</b></p><p>They come from cards and texts, or find any word here</p><p><a class="btn" href="#cards">Open cards</a></p></div>' : !v.length ? '' :
        '<div class="list">' + v.slice(0, st.n).map((x, i) => head(x, i && v[i - 1]) + '<button type="button" class="li tile" data-k="' + esc(x.c ? x.c.id : 'wk:' + x.w) + '"><span class="tx"><b lang="en">' + esc(x.e.en) + '</b><br><span class="small muted">' + esc(x.e.ru) + '</span></span>' +
          end(x) + '</button>').join('') + '</div>' +
        (v.length > st.n ? '<button type="button" class="lnk" id="moreL">' + Math.min(120, v.length - st.n) + ' more</button>' : ''));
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
      B.innerHTML = !res.length && !terms.length ? ($('.li', main) ? '' : '<p class="muted">Nothing found.</p>') : '<h2 class="kicker">More words</h2><div class="list">' + terms.map(v =>
        '<div class="li"><span class="tx"><b lang="en">' + esc(v[2]) + '</b><br><span class="small muted">' + esc(v[3]) + '</span></span>' +
        '<button type="button" class="btn ghost sm" data-learnv="' + esc(v[0]) + '">Learn</button></div>').join('') + res.map(w =>
        '<div class="li"><span class="tx"><b lang="en">' + esc(w[0]) + '</b><br><span class="small muted">' + esc(w[1]) + '</span></span>' +
        '<button type="button" class="lnk" data-know="' + esc(w[0]) + '">Know</button><button type="button" class="btn ghost sm" data-learn="' + esc(w[0]) + '">Learn</button></div>').join('') + '</div>';
      B.querySelectorAll('[data-learn]').forEach(b => b.addEventListener('click', () => { T.ensureCard('wd:' + b.dataset.learn, 'word'); T.log('wnew'); T.toast('Added'); }));
      B.querySelectorAll('[data-learnv]').forEach(b => b.addEventListener('click', () => { T.ensureCard('vo:' + b.dataset.learnv, 'vocab'); T.log('wnew'); T.toast('Added'); }));
      B.querySelectorAll('[data-know]').forEach(b => b.addEventListener('click', () => { T.markKnown(b.dataset.know, true); T.toast('Marked as known'); }));
    }
    const wordHead = (kick, en, ru, ex) => '<p class="kicker">' + esc(kick) + '</p><div class="whead"><h2 class="disp" lang="en">' + esc(en) + '</h2>' + T.sayIcon(en) + '</div><p class="prompt">' + esc(ru) + '</p>' + (ex ? '<p lang="en">' + esc(ex) + '</p>' : '');
    function detail(k) {
      if (k.indexOf('wk:') === 0) {
        const en = k.slice(3), w = T.wordById[en];
        return T.modal(wordHead('Known', en, w ? w[1] : '') +
          '<div class="row"><button type="button" class="btn" id="toL">Learn it</button><button type="button" class="btn ghost" data-close>Close</button></div><div class="row links"><button type="button" class="lnk" id="unK">Remove</button></div>', (box, close) => {
          $('#toL', box).addEventListener('click', () => { T.markKnown(en, false); T.ensureCard('wd:' + en, 'word'); close(); refresh(); });
          $('#unK', box).addEventListener('click', () => { T.markKnown(en, false); close(); refresh(); });
        });
      }
      const c = T.S.cards[k]; if (!c) return; const e = entry(c); if (!e) return;
      T.modal(wordHead(e.note, e.en, e.ru, e.ex) +
        '<p class="muted">' + STATUS[statusOf(c)] + (c.off ? '' : ' · next review ' + dueLabel(c).toLowerCase()) + (c.reps || c.lapses ? ' · recalled ' + (c.reps || 0) + ' in a row' + (c.lapses ? ', forgotten ' + c.lapses : '') : '') + '</p>' +
        '<div class="row">' + (c.off ? '' : '<button type="button" class="btn" id="now">Practise now</button>') + (c.deck === 'word' ? '<button type="button" class="btn ghost" id="kn">I know it</button>' : '') + (c.off ? '<button type="button" class="btn" id="off">Back to review</button>' : '') + '</div>' +
        '<div class="row links">' + (c.off ? '' : '<button type="button" class="lnk" id="off">Stop reviewing</button>') + '<button type="button" class="lnk" data-close>Close</button><button type="button" class="lnk" id="rst">Start over</button></div>', (box, close) => {
        $('#rst', box).addEventListener('click', () => { c.reps = 0; c.ivl = 0; c.due = T.todayNum(); c.off = false; T.touch('cards', c.id); close(); T.toast('Starting over'); refresh(); });
        $('#off', box).addEventListener('click', () => { c.off = !c.off; if (!c.off && c.due < T.todayNum()) c.due = T.todayNum(); T.touch('cards', c.id); close(); refresh(); });
        const now = $('#now', box); if (now) now.addEventListener('click', () => { close(); T.start('review', { ids: [c.id], back: 'words' }); });
        const kn = $('#kn', box); if (kn) kn.addEventListener('click', () => { delete T.S.cards[c.id]; T.touch('cards', c.id); T.markKnown(c.id.slice(3), true); close(); refresh(); });
      });
    }
    function addOwn() {
      T.modal('<h2 class="disp">Add a word</h2><label class="lab" for="nen">English</label><input type="text" id="nen" lang="en" autocapitalize="off" spellcheck="false" maxlength="200"><label class="lab" for="nru">Translation</label><input type="text" id="nru" maxlength="200">' +
        '<div class="row end"><button type="button" class="btn ghost" data-close>Cancel</button><button type="button" class="btn" id="ok">Add</button></div>', (box, close) => {
        const go = () => { const en = $('#nen', box).value.trim(), ru = $('#nru', box).value.trim(); if (!en) { $('#nen', box).focus(); return; } T.addPhrase(en, ru); close(); T.toast('Added: ' + en); refresh(); };
        $('#ok', box).addEventListener('click', go);
        box.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
      });
    }
  }
};
})();
