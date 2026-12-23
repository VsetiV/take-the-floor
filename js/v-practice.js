/* Interpret (Russian to English aloud), Review (spaced repetition), Phrasebook. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const ivl = d => d === 0 ? 'now' : d === 1 ? '1 day' : d < 30 ? d + ' days' : d < 365 ? Math.round(d / 30) + ' mo' : Math.round(d / 365) + ' y';
const COL = { red: 'r', blue: 'b', yellow: 'y' };
const gramLv = id => ((T.S.gram || {})[id] || {}).lv || 0;
const core = s => String(s || '').replace(/\.\.\.|…/g, ' ').replace(/\s+/g, ' ').trim();
function coverage(text, ans) {
  const a = T.canon(core(ans)).split(' ').filter(Boolean); if (!a.length) return 0;
  const t = T.canon(text).split(' ');
  return a.filter(w => t.indexOf(w) >= 0 || t.some(u => T.isTypo(u, w))).length / a.length;
}

/* ================= Interpret ================= */
/* dom: '' mixes both kinds and tilts new sentences towards the focus setting; 'pol' or 'gen' keeps only that kind */
function pickSentences(n, topics, dom) {
  const today = T.todayNum(), all = T.byDomain(T.sentences || [], dom || ''), f = T.set().focus;
  const tilt = s => (!dom && f !== 'mix' && (f === 'gen') !== T.isG(s)) ? 0.9 : 0;
  const pool = all.filter(s => !topics.length || topics.indexOf(s[1]) >= 0);
  const due = T.shuffle(pool.filter(s => { const c = T.card('se:' + s[0]); return c && !c.off && c.due <= today; }));
  const fresh = pool.filter(s => !T.card('se:' + s[0])).map(s => ({ s, k: gramLv(s[1]) + Math.random() * 2.2 + tilt(s) })).sort((a, b) => a.k - b.k).map(x => x.s);
  const out = due.slice(0, Math.ceil(n * 0.6)), per = {};
  const add = s => { if (out.length < n && out.indexOf(s) < 0) out.push(s); };
  fresh.forEach(s => { if ((per[s[1]] || 0) < (topics.length === 1 ? 99 : 2)) { const before = out.length; add(s); if (out.length > before) per[s[1]] = (per[s[1]] || 0) + 1; } });
  due.forEach(add); fresh.forEach(add);
  pool.filter(s => T.card('se:' + s[0])).sort((a, b) => T.card('se:' + a[0]).ease - T.card('se:' + b[0]).ease).forEach(add);
  return T.shuffle(out);
}

function interpretHome(main, st0) {
  main = T.root(main);
  const st = st0 || { topic: '', n: 8, open: false }, dom = T.set().domain || '', S = T.byDomain(T.sentences || [], dom);
  const seen = id => S.filter(s => s[1] === id && T.card('se:' + s[0])).length;
  const total = id => S.filter(s => s[1] === id).length;
  const chips = [['', 'mix']].concat((T.grammar || []).map(g => [g.id, g.title + ' · ' + seen(g.id) + '/' + total(g.id)]));
  const lineOf = () => [T.domName(dom), st.topic ? ((T.topicById[st.topic] || {}).title || st.topic).toLowerCase() : 'mix', st.n + ' phrases'].join(' · ');
  const sh = T.setupShell(main, { title: 'interpret', line: lineOf(), open: st.open, onToggle: v => { st.open = v; },
    body: '<p class="kicker">topics</p><div id="domh">' + T.domainSeg() + '</div><p class="kicker">grammar topic</p><div class="chips" id="tp"></div><p class="kicker">phrases</p><div class="seg" id="sz"></div>' });
  const tp = $('#tp', main), sz = $('#sz', main);
  const drawChips = () => { tp.innerHTML = chips.map(c => '<button type="button" class="chip" data-t="' + c[0] + '" aria-pressed="' + (st.topic === c[0]) + '">' + esc(c[1]) + '</button>').join(''); };
  const drawSeg = () => { sz.innerHTML = [5, 8, 12, 20].map(n => '<button type="button" data-n="' + n + '" aria-pressed="' + (st.n === n) + '">' + n + '</button>').join(''); };
  const go = () => { sh.setLine(lineOf()); interpretRun(sh.host, pickSentences(st.n, st.topic ? [st.topic] : [], dom)); };
  drawChips(); drawSeg();
  tp.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { st.topic = b.dataset.t; drawChips(); go(); } });
  sz.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { st.n = +b.dataset.n; drawSeg(); go(); } });
  T.onDomain($('#domh', main), () => interpretHome(main, st));
  go();
}

function interpretRun(main, queue) {
  if (!queue.length) { main.innerHTML = '<div class="empty">no phrases for this topic yet</div>'; return; }
  let i = 0; const res = [], again = new Set();
  main.innerHTML = '<h1 class="sr">review</h1><div class="row" style="justify-content:space-between;margin-bottom:10px"><p class="kicker" style="margin:0"><span id="cnt"></span></p><button class="btn ghost sm" id="quit" type="button">finish</button></div><div class="prog"><i id="pg"></i></div><div id="stage"></div>';
  $('#quit', main).addEventListener('click', finish);
  const stage = $('#stage', main);
  show();

  function show() {
    if (i >= queue.length) return finish();
    const s = queue[i], tp = T.topicById[s[1]] || {}, models = s[3].split('|'), id = 'se:' + s[0];
    $('#cnt', main).textContent = (i + 1) + ' / ' + queue.length; $('#pg', main).style.setProperty('--p', i / queue.length);
    stage.innerHTML = '<div class="stage ' + (COL[tp.color] || '') + ' rise"><div class="row" style="margin-bottom:12px"><span class="tag">' + esc(tp.title || s[1]) + '</span>' + (T.card(id) ? '<span class="tag o">review</span>' : '<span class="tag y">new</span>') + '</div>' +
      '<p class="prompt">' + esc(s[2]) + '</p><div id="ab"></div><p class="answer muted" id="hintTx" hidden></p><div class="row" id="acts" style="margin-top:12px"><button class="btn" id="chk" type="button">check</button><button class="btn ghost" id="hint" type="button">hint</button><button class="btn ghost" id="skip" type="button">don’t know</button></div><div id="out" style="margin-top:8px"></div></div>';
    let busy = false, done = false, hints = 0;
    const box = T.answerBox($('#ab', stage), { onEnter: () => check(false), defer: { id: 'interp:' + s[0], view: 'interpret', ref: { sent: s[0] }, title: s[2], then: () => { T.keyFn = null; i++; show(); } } });
    $('#chk', stage).addEventListener('click', () => check(false));
    $('#skip', stage).addEventListener('click', () => check(true));
    $('#hint', stage).addEventListener('click', () => {
      const w = models[0].split(' '); hints++;
      const h = $('#hintTx', stage); h.hidden = false; h.textContent = w.slice(0, Math.min(w.length - 1, hints * 2)).join(' ') + ' …';
    });
    T.keyFn = null;

    /* v3 two-step feedback: after the first miss a hint (from the AI or from the word diff), a second try, then the answer */
    let tries = 0, r1 = null, t1 = '';
    const aiCheck = async (text) => {
      const p = 'You check a Russian-speaking student\'s English translation of one sentence. The grammar topic being practised: ' + (tp.title || s[1]) + '.\n' +
        'Russian: ' + s[2] + '\nReference translations: ' + models.join(' | ') + '\nStudent\'s answer (' + (box.spoken ? 'spoken and transcribed by speech recognition: ignore punctuation, capitalisation and obvious recognition errors' : 'typed: ignore punctuation and capitalisation') + '): ' + text + '\n\n' +
        'Return only JSON: {"verdict": "correct" | "minor" | "wrong", "corrected": "...", "note": "...", "hint": "...", "type": "...", "typos": []}\n' + T.TYPO_RULE + '\n' +
        '- correct: grammatical, natural and the meaning matches. It does NOT have to match the reference wording.\n- minor: the meaning is clear but there is a small slip (an article, a preposition, a word form).\n- wrong: an error in the practised structure, or the meaning differs or is incomplete.\n' +
        '- corrected: the student\'s own sentence with minimal corrections (if correct, repeat it unchanged).\n- note: 1-2 short sentences in ' + T.explainLang() + ' explaining the main problem; empty if correct.\n' +
        '- hint: one short sentence in ' + T.explainLang() + ' that points to where the main problem is (for example "Check the verb tense in the second part") WITHOUT giving the correct words; empty if correct.\n- type: one of ' + T.ERR_TYPES + '.';
      const j = await T.ask(p, { tier: 'quick' }) || {};
      return { verdict: ['correct', 'minor', 'wrong'].indexOf(j.verdict) >= 0 ? j.verdict : 'wrong', corrected: String(j.corrected || '').slice(0, 400), note: String(j.note || '').slice(0, 400), hint: String(j.hint || '').slice(0, 300), type: String(j.type || '').slice(0, 30), by: 'ai', fixes: T.cleanTypos(j.typos) };
    };
    async function check(giveUp) {
      if (busy || done) return;
      if (!await T.halt(box)) return;
      const text = box.text;
      if (!text && !giveUp) { box.focus(); T.toast('Type your translation.'); return; }
      busy = true; box.lock(true); $('#acts', stage).hidden = true;
      tries += giveUp ? 0 : 1;
      const out = $('#out', stage), best = T.check(text, r1 && r1.corrected ? models.concat([r1.corrected]) : models, { syn: true });
      let r = { verdict: 'wrong', corrected: '', note: '', type: '', by: 'local', fixes: [] };
      if (giveUp) { r.verdict = 'skip'; if (r1) r = Object.assign({}, r1, { verdict: 'skip' }); }
      else if (best.ok) { r.verdict = 'correct'; r.fixes = best.fixes; r.syn = best.syn; }
      else if (T.aiReady() && T.set().autoCheck && !(r1 && r1.by === 'ai' && T.same(text, t1))) {
        out.innerHTML = T.thinking('Checking…');
        try { r = await aiCheck(text); } catch (e) { r.verdict = best.score >= 0.8 ? 'minor' : 'wrong'; r.err = T.aiError(e); }
        if (!out.isConnected) return; /* the learner has left while the AI was thinking */
      } else if (r1 && T.same(text, t1)) r = Object.assign({}, r1);
      else r.verdict = best.score >= 0.8 ? 'minor' : 'wrong';
      busy = false;
      if (tries === 1 && !giveUp && r.verdict !== 'correct') {
        r1 = r; t1 = text;
        const h = r.hint ? { msg: r.hint, mask: '' } : T.hintFor(text, models);
        out.innerHTML = (r.err ? '<p class="small muted">' + esc(r.err) + '</p>' : '') + T.hintHTML(h);
        box.lock(false); $('#acts', stage).hidden = false; $('#chk', stage).textContent = 'check again'; $('#skip', stage).textContent = 'show answer'; box.focus();
        return;
      }
      if (r1 && r.verdict === 'correct') r.hinted = true;
      done = true; reveal(r, text, best);
    }

    function reveal(r, text, best) {
      const V = { correct: ['good', '✓ correct'], minor: ['mid', '≈ almost'], wrong: ['bad', '✗ mistake'], skip: ['bad', 'correct answer'] }[r.verdict];
      const target = r.by === 'ai' && r.corrected ? r.corrected : best.ans;
      let sug = { correct: 3, minor: 2, wrong: 1, skip: 1 }[r.verdict]; if ((hints || r.hinted) && sug > 2) sug = 2;
      let h = '<div class="verdict ' + V[0] + '">' + V[1] + (r.hinted ? ' on second try' : '') + '</div>' + T.typoHTML(r.fixes) + T.synHTML(r.syn);
      if (text && r.verdict !== 'correct') h += '<p class="small muted" style="margin:0 0 4px">' + 'Твой ответ:' + '</p><p class="answer">' + T.diffHTML(text, target) + '</p>';
      if (r.note) h += '<div class="note" style="margin-top:10px">' + esc(r.note) + '</div>';
      if (r.err) h += '<p class="small muted">' + esc(r.err) + '</p>';
      h += '<p class="kicker" style="margin-top:16px">model answer</p><div class="list">' + models.map(m => '<div class="li"><div class="tx en">' + esc(m) + '</div>' + T.sayBtn(m, '') + '</div>').join('') + '</div>' +
        T.gradeRow(T.card(id), sug);
      const out = $('#out', stage); out.innerHTML = h;
      const grade = g => {
        T.ensureCard(id, 'sent'); T.grade(id, g); T.log('interpret'); T.undefer('interp:' + s[0]);
        if (r.by === 'ai' && r.verdict !== 'correct' && text && r.corrected) T.addMistake(text, r.corrected, r.note, r.type, s[2]);
        else if (r1 && r1.by === 'ai' && t1 && r1.corrected) T.addMistake(t1, r1.corrected, r1.note, r1.type, s[2]); /* fixed after the hint: the first slip still goes to review */
        if (!again.has(s[0])) res.push({ s, verdict: r.verdict, g, hinted: !!r.hinted });
        if (g === 1 && !again.has(s[0])) { again.add(s[0]); queue.push(s); }
        i++; show();
      };
      out.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) grade(+b.dataset.g); });
      T.keyFn = e => { if (e.key >= '1' && e.key <= '4') { e.preventDefault(); grade(+e.key); } else if (e.key === 'Enter') { e.preventDefault(); grade(sug); } };
      if (T.set().autoSpeak && r.verdict !== 'correct') T.speak(target);
      const first = $('.grades .sug', out); if (first) first.focus({ preventScroll: true });
      out.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }

  function finish() {
    T.keyFn = null;
    if (!res.length) return interpretHome(T.root(main));
    const ok = res.filter(x => x.verdict === 'correct' && !x.hinted).length;
    main.innerHTML = T.hero({ title: T.pctHTML(Math.round(ok / res.length * 100), 'big'), extra: '<p class="muted" style="margin:10px 0 0">' + ok + ' of ' + res.length + ' first try</p>' }) +
      '<div class="list">' + res.map(x => '<div class="li"><span class="dot ' + (x.verdict === 'correct' && !x.hinted ? 'done' : x.verdict === 'correct' || x.verdict === 'minor' ? 'y' : 'r') + '" style="width:30px;height:30px;font-size:var(--fs-1)">' + (x.verdict === 'correct' ? '✓' : x.verdict === 'minor' ? '≈' : '✗') + '</span><div class="tx"><div>' + esc(x.s[2]) + '</div><div class="ru">' + esc(x.s[3].split('|')[0]) + '</div></div></div>').join('') + '</div>' +
      '<div class="row" style="margin-top:22px"><button class="btn" id="more" type="button">8 more</button><a class="btn ghost" href="#today">back to plan</a></div>';
    $('#more', main).addEventListener('click', () => interpretRun(main, pickSentences(8, [])));
  }
}

T.views.interpret = {
  render(main) {
    const it = T.takeIntent();
    const one = it.sent && T.sentenceById && T.sentenceById[it.sent];
    if (one) interpretRun(main, [one]); else if (it.n) interpretRun(main, pickSentences(it.n, it.topics || [])); else interpretHome(main);
  }
};

/* ================= Review ================= */
function describe(c) {
  const k = c.id.slice(3), d = c.data || {};
  if (c.deck === 'phrase') { const p = T.phraseById[k]; if (!p) return null; const cat = (T.phraseCats || {})[p[1]] || []; return { kick: 'phrase · ' + (cat[1] || ''), prompt: p[3], ans: [p[2]], show: p[2], ex: p[4], say: core(p[2]) + '. ' + p[4], mode: 'cov' }; }
  if (c.deck === 'vocab') { const v = T.vocabById[k]; if (!v) return null; const tp = (T.vocabTopics || {})[v[1]] || []; return { kick: 'term · ' + (tp[1] || ''), prompt: v[3], ans: [v[2]], show: v[2], ex: v[4], say: v[2] + '. ' + v[4], mode: 'cov' }; }
  if (c.deck === 'sent') { const s = T.sentenceById[k]; if (!s) return null; const m = s[3].split('|'); return { kick: 'translation · ' + ((T.topicById[s[1]] || {}).title || ''), prompt: s[2], ans: m, show: m.join('\n'), say: m[0], mode: 'sim' }; }
  if (c.deck === 'mistake') return { kick: 'your mistake' + (d.type ? ' · ' + ((T.TYPE_RU || {})[String(d.type).toLowerCase()] || d.type) : '') + (d.n > 1 ? ' · ×' + d.n : ''), pre: 'Исправь:', prompt: d.wrong, ans: [d.right], show: d.right, ex: d.why, ctx: d.ctx, say: d.right, mode: 'sim' };
  if (c.deck === 'mine') return d.ru ? { kick: 'my phrase', prompt: d.ru, ans: [d.en], show: d.en, say: d.en, mode: 'cov' } : { kick: 'my phrase', pre: 'Составь предложение с этой фразой:', prompt: d.en, ans: [d.en], show: d.en, say: d.en, mode: 'free' };
  if (c.deck === 'word') { const w = T.wordById && T.wordById[k]; if (!w) return null; return { kick: 'word · ' + T.wordListName(w), prompt: w[1], ans: [w[0]], show: w[0] + (w[2] && T.posLabel ? ' (' + T.posLabel(w[2]) + ')' : ''), say: w[0], mode: 'cov' }; }
  return null;
}
T.describeCard = describe;
function addNew(n) {
  let added = 0;
  for (const id of T.wordOrder()) { if (added >= n) break; if (!T.S.cards[id]) { T.ensureCard(id, id.slice(0, 2) === 'ph' ? 'phrase' : 'vocab'); added++; } }
  if (added) { const d = T.day(); d.intro = (d.intro || 0) + added; T.touch('days', d.id); }
  return added;
}

/* v3 interleaving: formats take turns (word, phrase, term, sentence, mistake) instead of one deck in a row */
function interleave(cards) {
  const by = {}; T.shuffle(cards).forEach(c => { (by[c.deck] = by[c.deck] || []).push(c); });
  const keys = T.shuffle(Object.keys(by)), out = [];
  while (keys.some(k => by[k].length)) keys.forEach(k => { if (by[k].length) out.push(by[k].shift()); });
  return out;
}
const GRADE_RU = { 1: 'Again · missed', 2: 'Hard · second try', 3: 'Good · recalled', 4: 'Easy · instant' };

/* Review, v3: active recall. A new card is shown once to study and comes back a few cards later as a test.
   Every test is answered (typed or said); the app checks it (typos count, T.check), gives a hint after the first miss,
   opens the answer after the second, and grades the card from the result: first try Good (fast: Easy), after the hint Hard, otherwise Again. */
function reviewRun(main, introduced, decks, opt) {
  opt = opt || {}; /* opt.ids: practise these cards now, due or not; opt.back: the section to return to */
  /* a big backlog is cut to ~40 cards a day (60 on long days), the most overdue first; the rest wait for tomorrow */
  const cap = T.planMinutes(T.set().minutes) >= 45 ? 60 : 40;
  const dueNow = opt.ids ? opt.ids.map(id => T.S.cards[id]).filter(Boolean) : T.due().filter(c => !decks || decks.indexOf(c.deck) >= 0).sort((x, y) => x.due - y.due).slice(0, cap);
  const queue = interleave(dueNow.filter(c => describe(c))), times = {}, studied = new Set();
  let n = 0;
  if (!queue.length) return reviewDone(main, 0, opt.back);
  main.innerHTML = '<h1 class="sr">review</h1><div class="row" style="justify-content:space-between;margin-bottom:10px"><p class="kicker" style="margin:0"><span id="cnt"></span> left</p><button class="btn ghost sm" id="quit" type="button">finish</button></div><div class="prog"><i id="pg"></i></div>' +
    '<div id="stage"></div>';
  $('#quit', main).addEventListener('click', () => reviewDone(main, n, opt.back));
  const stage = $('#stage', main);
  show();
  function show() {
    if (!queue.length) return reviewDone(main, n, opt.back);
    const c = queue[0], d = describe(c);
    /* a mistake was already shown corrected: fix it yourself from the first time */
    const isNew = !c.reps && !c.last && c.deck !== 'mistake' && !studied.has(c.id) && d.mode !== 'free';
    $('#cnt', main).textContent = queue.length; $('#pg', main).style.setProperty('--p', Math.min(1, n / (n + queue.length)));
    const col = { phrase: 'y', vocab: 'b', sent: 'r', mistake: 'r', mine: 'y', word: 'b' }[c.deck] || '';
    if (isNew) return study(c, d, col);
    stage.innerHTML = '<div class="stage ' + col + ' rise"><div class="row" style="margin-bottom:12px"><span class="tag">' + esc(d.kick) + '</span>' + (studied.has(c.id) ? '<span class="tag y">test</span>' : '') + '</div>' +
      '<p class="muted" style="margin:0 0 6px">' + esc(d.pre || (d.mode === 'free' ? '' : 'Say it in English')) + '</p><p class="prompt">' + esc(d.prompt) + '</p>' + (d.ctx ? '<p class="small muted">Context: ' + esc(d.ctx) + '</p>' : '') +
      '<div id="ab"></div><div id="hint"></div><div class="row" id="acts" style="margin-top:12px"><button class="btn" id="chk" type="button">check</button><button class="btn ghost" id="idk" type="button">don’t remember</button></div><div id="out" style="margin-top:8px"></div></div>';
    const t0 = Date.now();
    let tries = 0, first = '', busy = false, over = false;
    const box = T.answerBox($('#ab', stage), { placeholder: d.mode === 'free' ? 'your sentence' : 'say or type it in english', onEnter: () => check(false) });
    $('#chk', stage).addEventListener('click', () => check(false));
    $('#idk', stage).addEventListener('click', () => check(true));
    T.keyFn = null;
    function evaluate(text) {
      const ck = T.check(text, d.ans.map(a => d.mode === 'cov' ? core(a) : a), { syn: true });
      if (ck.ok) return ck;
      if (d.mode === 'cov' && Math.max.apply(null, d.ans.map(a => coverage(text, a))) >= 0.999) return { ok: true, fixes: [], syn: [], ans: d.ans[0] };
      return ck;
    }
    async function check(giveUp) {
      if (busy || over) return; busy = true;
      await box.stop(); busy = false;
      const text = box.text;
      if (!text && !giveUp) { box.focus(); T.toast('Type an answer.'); return; }
      if (d.mode === 'free' && !giveUp) return finish({ self: true, text });
      if (giveUp) return finish({ ok: false, text, gave: true });
      tries++;
      const ck = evaluate(text);
      const same = c.deck === 'mistake' && !ck.ok && T.check(text, [d.prompt]).ok;
      if (ck.ok) return finish({ ok: true, text, ck, hinted: tries > 1 });
      if (tries === 1) {
        first = text;
        const h = same ? { msg: 'Та же ошибка.', mask: '' } : T.hintFor(text, d.ans.map(core));
        $('#hint', stage).innerHTML = T.hintHTML(h);
        $('#chk', stage).textContent = 'check again'; box.focus();
        return;
      }
      finish({ ok: false, text, ck, same });
    }
    function finish(r) {
      over = true; box.lock(true); $('#acts', stage).hidden = true;
      const fast = (Date.now() - t0) < (d.mode === 'sim' ? 15000 : 7000);
      const g = r.self ? 0 : r.ok ? (r.hinted ? 2 : fast && !(r.ck && r.ck.typo) ? 4 : 3) : 1;
      let h = '';
      if (r.self) { /* free task: no verdict, the person rates themselves */ }
      else if (r.ok) h += '<div class="verdict good">✓ ' + (r.hinted ? 'correct on second try' : 'correct') + '</div>' + T.typoHTML(r.ck && r.ck.fixes) + T.synHTML(r.ck && r.ck.syn);
      else if (r.gave) h += '<div class="verdict bad">answer</div>';
      else h += '<div class="verdict bad">✗ ' + (r.same ? 'same mistake as before' : 'not quite') + '</div><p class="answer">' + T.diffHTML(r.text, r.ck ? r.ck.ans : d.ans[0]) + '</p>';
      h += '<div class="better" style="margin-top:8px">' + esc(d.show).replace(/\n/g, '<br>') + '</div>' + (d.ex ? '<p style="margin-top:10px">' + esc(d.ex) + '</p>' : '') +
        '<div class="row" style="margin-top:8px">' + T.sayBtn(d.say, 'listen') + '</div>';
      if (g) {
        const iv = T.previewIvl(c, g);
        h += '<p class="small" style="margin:14px 0 6px"><b>' + GRADE_RU[g] + '</b> · ' + (iv ? 'next in ' + ivl(iv) : 'again this session') + '</p>' +
          '<div class="row"><button class="btn" type="button" id="nx">next →</button></div>' +
          '<details class="more" style="margin-top:10px"><summary>change grade</summary>' + T.gradeRow(c, g) + '</details>';
      } else h += T.gradeRow(c, 3);
      const out = $('#out', stage); out.innerHTML = h;
      out.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) grade(+b.dataset.g); else if (e.target.closest('#nx')) grade(g); });
      T.keyFn = e => { if (e.key >= '1' && e.key <= '4') { e.preventDefault(); grade(+e.key); } else if (e.key === 'Enter' && g) { e.preventDefault(); grade(g); } };
      if (T.set().autoSpeak && (!r.ok || r.hinted)) T.speak(d.say);
      const f = $('#nx', out) || $('.grades button', out); if (f) f.focus({ preventScroll: true });
      out.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      void first;
    }
    function grade(g) {
      if (opt.ids && c.due > T.todayNum() && g > 1) { /* extra practice before the card is due: the schedule stays */ } else T.grade(c.id, g);
      T.log('review'); n++;
      queue.shift(); times[c.id] = (times[c.id] || 0) + 1;
      if (g === 1 && times[c.id] < 3) queue.splice(Math.min(queue.length, 3 + Math.floor(Math.random() * 3)), 0, c);
      show();
    }
  }
  /* first meeting with a card: look, listen, say it aloud; the test comes a few cards later */
  function study(c, d, col) {
    stage.innerHTML = '<div class="stage study ' + col + ' rise"><div class="row" style="margin-bottom:12px"><span class="tag">' + esc(d.kick) + '</span><span class="tag y">new</span></div>' +
      '<p class="prompt">' + esc(d.prompt) + '</p>' +
      '<div class="better" style="margin-top:8px">' + esc(d.show).replace(/\n/g, '<br>') + '</div>' + (d.ex ? '<p style="margin-top:10px">' + esc(d.ex) + '</p>' : '') +
      '<div class="row acts">' + T.sayBtn(d.say, 'listen') + '<button class="btn" type="button" id="nx">next →</button></div></div>';
    if (T.set().autoSpeak) T.speak(d.say);
    const go = () => { studied.add(c.id); queue.shift(); queue.splice(Math.min(queue.length, 3 + Math.floor(Math.random() * 2)), 0, c); show(); };
    $('#nx', stage).addEventListener('click', go); $('#nx', stage).focus({ preventScroll: true });
    T.keyFn = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
  }
}

function reviewDone(main, n, back) {
  T.keyFn = null;
  if (back === 'mistakes') {
    const left = T.mistakesDue().length;
    main.innerHTML = T.hero({ title: 'done', extra: left ? '<p class="kicker" style="margin-top:12px">left today: ' + left + '</p>' : '' }) +
      '<div class="row"><a class="btn" href="#mistakes">to mistakes</a><a class="btn ghost" href="#today">back to plan</a></div>';
    return;
  }
  const tomorrow = Object.values(T.S.cards).filter(c => !c.off && c.due === T.todayNum() + 1).length;
  const left = T.wordOrder().filter(id => !T.S.cards[id]).length;
  const hasCards = Object.values(T.S.cards).some(c => !c.off);
  main.innerHTML = T.hero({ title: n ? 'done for today' : hasCards ? 'nothing due' : 'no cards yet', extra: hasCards ? '<p class="kicker" style="margin-top:12px">' + (n ? 'Cards: ' + n + ' · ' : '') + 'Tomorrow: ' + tomorrow + '</p>' : '' }) +
    '<div class="row">' + (left ? '<button class="btn" id="add" type="button">+5 new phrases and terms</button>' : '') + (hasCards ? '<button class="btn" id="intr" type="button">interpret</button>' : '') + '<a class="btn ghost" href="#today">back to plan</a></div>';
  const a = $('#add', main); if (a) a.addEventListener('click', () => { addNew(5); reviewRun(main, 0); });
  const ib = $('#intr', main); if (ib) ib.addEventListener('click', () => T.start('interpret', { n: 8 }));
}

T.views.review = { render(main) { const it = T.takeIntent(); if (it.ids || it.decks) reviewRun(main, 0, it.decks, it); else reviewRun(main, T.introduceNew()); } };

/* ================= Phrasebook ================= */
const status = id => { const c = T.card(id); if (!c || c.off) return ''; return T.known(c) ? '<span class="tag b">known</span>' : '<span class="tag y">learning</span>'; };
T.views.phrasebook = {
  render(main) {
    const want = T.takeIntent().tab, TABS = [['disc', 'Discussion'], ['talk', 'Everyday'], ['media', 'Media'], ['terms', 'Terms'], ['words', 'Words'], ['my', 'Mine']];
    const st = { tab: ({ ph: 'disc', vo: 'terms' })[want] || (TABS.some(t => t[0] === want) ? want : 'disc'), cat: '', q: '' };
    main.innerHTML = T.hero({ title: 'phrasebook' }) +
      '<div class="tabs" role="tablist">' + TABS.map(t => '<button role="tab" data-tab="' + t[0] + '">' + t[1] + '</button>').join('') + '</div><div id="pb"></div>';
    const pb = $('#pb', main);
    main.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { st.tab = b.dataset.tab; st.cat = ''; st.q = ''; draw(); } });
    draw();
    function draw() {
      T.$$('.tabs [data-tab]', main).forEach(b => b.setAttribute('aria-selected', b.dataset.tab === st.tab));
      if (st.tab === 'my') return drawMine();
      const isPh = ['disc', 'talk', 'media'].indexOf(st.tab) >= 0, cats = isPh ? T.phraseCats : T.vocabTopics, pre = isPh ? 'ph:' : 'vo:';
      const grp = isPh ? st.tab : st.tab === 'terms' ? 'pol' : 'gen';
      const items = isPh ? (T.phrases || []).filter(p => T.phraseGroup(p) === grp) : (T.vocab || []).filter(v => T.vocabGroup(v) === grp);
      const keys = Object.keys(cats).filter(k => (cats[k][2] || (isPh ? 'disc' : 'pol')) === grp);
      pb.innerHTML = '<input type="search" id="q" placeholder="search in english or russian" aria-label="Search" value="' + esc(st.q) + '"><div class="chips" id="cats" style="margin:14px 0 20px"></div><div id="lst"></div>';
      const chips = [['', 'All · ' + items.length]].concat(keys.map(k => [k, cats[k][0]]));
      const drawChips = () => { $('#cats', pb).innerHTML = chips.map(c => '<button type="button" class="chip" data-c="' + c[0] + '" aria-pressed="' + (st.cat === c[0]) + '">' + esc(c[1]) + '</button>').join(''); };
      const drawList = () => {
        const q = st.q.trim().toLowerCase();
        const rows = items.filter(x => (!st.cat || x[1] === st.cat) && (!q || (x[2] + ' ' + x[3]).toLowerCase().indexOf(q) >= 0));
        let h = '', last = '';
        rows.forEach(x => {
          if (x[1] !== last) { last = x[1]; h += '<h2 class="disp" style="margin:26px 0 10px">' + esc(cats[x[1]][0]) + '</h2><p class="muted" style="margin:-4px 0 8px">' + esc(cats[x[1]][1]) + '</p>'; }
          const id = pre + x[0], c = T.card(id);
          h += '<div class="li"><div class="tx"><div class="en"><b>' + esc(x[2]) + '</b> ' + status(id) + '</div><div class="ru">' + esc(x[3]) + '</div><div class="small" style="margin-top:4px">' + esc(x[4]) + '</div></div><div class="row" style="flex-wrap:nowrap">' + T.sayBtn(core(x[2]) + '. ' + x[4], '') +
            (c && !c.off ? '' : '<button type="button" class="btn ghost sm" data-learn="' + esc(id) + '">learn</button>') + '</div></div>';
        });
        $('#lst', pb).innerHTML = rows.length ? '<div class="list">' + h + '</div>' : '<div class="empty">Nothing found.</div>';
      };
      drawChips(); drawList();
      $('#cats', pb).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { st.cat = b.dataset.c; drawChips(); drawList(); } });
      $('#q', pb).addEventListener('input', e => { st.q = e.target.value; drawList(); });
      $('#lst', pb).addEventListener('click', e => {
        const b = e.target.closest('[data-learn]'); if (!b) return;
        const id = b.dataset.learn, c = T.card(id);
        if (c) { c.off = false; c.due = T.todayNum(); T.touch('cards', id); } else T.ensureCard(id, isPh ? 'phrase' : 'vocab');
        b.outerHTML = '<span class="tag y">learning</span>'; T.toast('Added');
      });
    }
    function drawMine() {
      const mine = Object.values(T.S.cards).filter(c => !c.off && (c.deck === 'mine' || c.deck === 'mistake')).sort((a, b) => b.created - a.created);
      pb.innerHTML = '<section class="card y"><p class="kicker">own phrase</p><div class="split"><div><label class="lab" for="en">english</label><input type="text" id="en" placeholder="e.g. to strike a balance between"></div><div><label class="lab" for="ru">translation</label><input type="text" id="ru" placeholder="найти баланс между"></div></div><div class="row" style="margin-top:14px"><button class="btn" id="add" type="button">add to cards</button></div></section>' +
        (mine.length ? '<div class="list" id="mineList">' + mine.map(c => { const d = c.data || {}; return '<div class="li"><div class="tx">' + (c.deck === 'mistake' ? '<div class="en"><del>' + esc(d.wrong) + '</del> → <ins>' + esc(d.right) + '</ins></div><div class="small">' + esc(d.why) + '</div>' : '<div class="en"><b>' + esc(d.en) + '</b></div><div class="ru">' + esc(d.ru) + '</div>') + '</div>' + status(c.id) + '<button type="button" class="btn ghost sm" data-del="' + esc(c.id) + '" aria-label="Delete">✕</button></div>'; }).join('') + '</div>'
          : '<div class="empty">Nothing yet.</div>');
      $('#add', pb).addEventListener('click', () => { const en = $('#en', pb).value.trim(); if (!en) return; T.addPhrase(en, $('#ru', pb).value.trim()); T.toast('Added'); drawMine(); });
      const ml = $('#mineList', pb);
      if (ml) ml.addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; const c = T.card(b.dataset.del); if (c) { c.off = true; T.touch('cards', c.id); } b.closest('.li').remove(); });
    }
  }
};
})();
