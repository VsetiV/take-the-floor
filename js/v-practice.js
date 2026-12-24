/* Interpret (Russian to English aloud), Review (spaced repetition), Phrasebook. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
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
  const chips = [['', 'Mix']].concat((T.grammar || []).map(g => [g.id, g.title + ' · ' + seen(g.id) + '/' + total(g.id)]));
  const lineOf = () => [T.domName(dom), st.topic ? ((T.topicById[st.topic] || {}).title || st.topic) : 'Mixed', st.n + ' phrases'].join(' · ');
  const sh = T.setupShell(main, { title: 'interpret', line: lineOf(), open: st.open, onToggle: v => { st.open = v; },
    body: '<p class="kicker">Topics</p><div id="domh">' + T.domainSeg() + '</div><p class="kicker">Grammar topic</p><div class="chips" id="tp"></div><p class="kicker">Phrases</p><div class="seg" id="sz"></div>' });
  const tp = $('#tp', main), sz = $('#sz', main);
  const drawChips = () => { tp.innerHTML = chips.map(c => '<button type="button" class="chip" data-t="' + c[0] + '" aria-pressed="' + (st.topic === c[0]) + '">' + esc(c[1]) + '</button>').join(''); };
  const drawSeg = () => { sz.innerHTML = [5, 8, 12, 20].map(n => '<button type="button" data-n="' + n + '" aria-pressed="' + (st.n === n) + '">' + n + '</button>').join(''); };
  const go = () => { sh.setLine(lineOf()); interpretRun(sh.host, pickSentences(st.n, st.topic ? [st.topic] : [], dom)); }, again = draw => T.turn('soft', () => { draw(); go(); });
  drawChips(); drawSeg();
  tp.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { st.topic = b.dataset.t; again(drawChips); } });
  sz.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { st.n = +b.dataset.n; again(drawSeg); } });
  T.onDomain($('#domh', main), () => T.turn('soft', () => interpretHome(main, st)));
  go();
}

function interpretRun(main, queue) {
  if (!queue.length) { main.innerHTML = '<div class="empty">no phrases for this topic yet</div>'; return; }
  let i = 0; const res = [], again = new Set(), head = T.run(main, main.id === 'run' ? '' : 'interpret', finish), stage = head.stage;
  show();

  function show() {
    if (i >= queue.length) return finish();
    const s = queue[i], tp = T.topicById[s[1]] || {}, models = s[3].split('|'), id = 'se:' + s[0];
    head.at((i + 1) + ' / ' + queue.length, i / queue.length);
    const sheet = T.swap(stage, '<div class="stage task"><p class="kicker">' + esc(tp.title || s[1]) + '</p>' +
      '<p class="prompt">' + esc(s[2]) + '</p><div id="ab"></div><p class="answer muted" id="begin" lang="en" hidden></p><div id="hint"></div><div class="row" id="acts"><button class="btn" id="chk" type="button">Check</button><button class="btn ghost" id="tip" type="button">Hint</button><button class="btn ghost" id="skip" type="button">Don’t know</button></div><div id="out"></div></div>');
    let busy = false, done = false, hints = 0;
    const box = T.answerBox($('#ab', stage), { onEnter: () => check(false), defer: { id: 'interp:' + s[0], view: 'interpret', ref: { sent: s[0] }, title: s[2], then: () => { T.keyFn = null; i++; show(); } } });
    $('#chk', stage).addEventListener('click', () => check(false));
    $('#skip', stage).addEventListener('click', () => check(true));
    $('#tip', stage).addEventListener('click', () => {
      const w = models[0].split(' '), grow = T.flow(sheet); hints++;
      const h = $('#begin', stage); h.hidden = false; h.textContent = w.slice(0, Math.min(w.length - 1, hints * 2)).join(' ') + ' …'; grow();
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
      let grow = T.flow(sheet);
      busy = true; box.lock(true); $('#acts', stage).hidden = true;
      tries += giveUp ? 0 : 1;
      const out = $('#out', stage), best = T.check(text, r1 && r1.corrected ? models.concat([r1.corrected]) : models, { syn: true });
      let r = { verdict: 'wrong', corrected: '', note: '', type: '', by: 'local', fixes: [] };
      if (giveUp) { r.verdict = 'skip'; if (r1) r = Object.assign({}, r1, { verdict: 'skip' }); }
      else if (best.ok) { r.verdict = 'correct'; r.fixes = best.fixes; r.syn = best.syn; }
      else if (T.aiReady() && T.set().autoCheck && !(r1 && r1.by === 'ai' && T.same(text, t1))) {
        out.innerHTML = T.thinking('Checking…'); grow();
        try { r = await aiCheck(text); } catch (e) { r.verdict = best.score >= 0.8 ? 'minor' : 'wrong'; r.err = T.aiError(e); }
        if (!out.isConnected) return; /* the learner has left while the AI was thinking */
        grow = T.flow(sheet);
      } else if (r1 && T.same(text, t1)) r = Object.assign({}, r1);
      else r.verdict = best.score >= 0.8 ? 'minor' : 'wrong';
      busy = false;
      if (tries === 1 && !giveUp && r.verdict !== 'correct') {
        r1 = r; t1 = text;
        const h = r.hint ? { msg: r.hint, mask: '' } : T.hintFor(text, models);
        out.innerHTML = ''; $('#hint', stage).innerHTML = (r.err ? '<p class="small muted">' + esc(r.err) + '</p>' : '') + T.hintHTML(h);
        box.lock(false); $('#acts', stage).hidden = false; $('#chk', stage).textContent = 'Check again'; $('#skip', stage).textContent = 'Show answer'; box.focus();
        grow(); T.see($('#acts', stage)); return;
      }
      if (r1 && r.verdict === 'correct') r.hinted = true;
      done = true; head.begun(); $('#hint', stage).innerHTML = ''; $('#begin', stage).hidden = true; reveal(r, text, best); grow(); T.see(out);
    }

    function reveal(r, text, best) {
      const V = { correct: ['good', '✓ correct'], minor: ['mid', '≈ almost'], wrong: ['bad', '✗ mistake'], skip: ['bad', 'correct answer'] }[r.verdict];
      const target = r.by === 'ai' && r.corrected ? r.corrected : best.ans;
      let sug = { correct: 3, minor: 2, wrong: 1, skip: 1 }[r.verdict]; if ((hints || r.hinted) && sug > 2) sug = 2;
      let h = T.verdict(V[0], V[1] + (r.hinted ? ' on second try' : '')) + T.typoHTML(r.fixes) + T.synHTML(r.syn);
      if (text && r.verdict !== 'correct') h += '<p class="answer">' + T.diffHTML(text, target) + '</p>';
      if (r.note) h += '<div class="note">' + esc(r.note) + '</div>';
      if (r.err) h += '<p class="small muted">' + esc(r.err) + '</p>';
      h += '<p class="kicker" style="margin-top:16px">' + (models.length > 1 ? 'Model answers' : 'Model answer') + '</p><div class="list">' + models.map(m => '<div class="li"><div class="tx en">' + esc(m) + '</div>' + T.sayIcon(m) + '</div>').join('') + '</div>' +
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
      T.aim($('.grades .sug', out));
    }
  }

  function finish() {
    T.keyFn = null;
    if (!res.length) return T.back(() => interpretHome(T.root(main)));
    const ok = res.filter(x => x.verdict === 'correct' && !x.hinted), miss = res.filter(x => !ok.includes(x));
    T.lastSheet(head, { big: Math.round(ok.length / res.length * 100) + '%', note: ok.length + ' of ' + res.length + ' right the first time',
      acts: [['8 more', () => T.next(() => interpretRun(main, pickSentences(8, [])))], ['back to plan', '#today']],
      list: { title: 'worth another look', items: miss, row: x => T.pair(x.s[3].split('|')[0], x.s[2]) } });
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
  if (c.deck === 'phrase') { const p = T.phraseById[k]; if (!p) return null; const cat = (T.phraseCats || {})[p[1]] || []; return { kick: 'Phrase · ' + (cat[1] || ''), prompt: p[3], ans: [p[2]], show: p[2], ex: p[4], say: core(p[2]) + '. ' + p[4], mode: 'cov' }; }
  if (c.deck === 'vocab') { const v = T.vocabById[k]; if (!v) return null; const tp = (T.vocabTopics || {})[v[1]] || []; return { kick: 'Term · ' + (tp[1] || ''), prompt: v[3], ans: [v[2]], show: v[2], ex: v[4], say: v[2] + '. ' + v[4], mode: 'cov' }; }
  if (c.deck === 'sent') { const s = T.sentenceById[k]; if (!s) return null; const m = s[3].split('|'); return { kick: 'Translation · ' + ((T.topicById[s[1]] || {}).title || ''), prompt: s[2], ans: m, show: m.join('\n'), say: m[0], mode: 'sim' }; }
  if (c.deck === 'mistake') return { kick: 'Your mistake' + (d.type ? ' · ' + ((T.TYPE_RU || {})[String(d.type).toLowerCase()] || d.type) : '') + (d.n > 1 ? ' · ×' + d.n : ''), ask: 'The correct version', prompt: d.wrong, ans: [d.right], show: d.right, ex: d.why, ctx: d.ctx, say: d.right, mode: 'sim' };
  if (c.deck === 'mine') return d.ru ? { kick: 'My phrase', prompt: d.ru, ans: [d.en], show: d.en, say: d.en, mode: 'cov' } : { kick: 'My phrase', ask: 'A sentence with this phrase', prompt: d.en, ans: [d.en], show: d.en, say: d.en, mode: 'free' };
  if (c.deck === 'word') { const w = T.wordById && T.wordById[k]; if (!w) return null; return { kick: 'Word · ' + T.wordListName(w), prompt: w[1], ans: [w[0]], show: w[0] + (w[2] && T.posLabel ? ' (' + T.posLabel(w[2]) + ')' : ''), say: w[0], mode: 'cov' }; }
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
/* Review, v3: active recall. A new card is shown once to study and comes back a few cards later as a test.
   Every test is answered (typed or said); the app checks it (typos count, T.check), gives a hint after the first miss,
   opens the answer after the second, and grades the card from the result: first try Good (fast: Easy), after the hint Hard, otherwise Again. */
function reviewRun(main, introduced, decks, opt) {
  opt = opt || {}; /* opt.ids: practise these cards now, due or not; opt.back: the section to return to */
  /* the portion of the day (T.reviewToday), the most overdue first; who asks for more after it gets another one */
  const cap = T.reviewToday() || T.reviewCap();
  const dueNow = opt.ids ? opt.ids.map(id => T.S.cards[id]).filter(Boolean) : T.due().filter(c => !decks || decks.indexOf(c.deck) >= 0).sort((x, y) => x.due - y.due).slice(0, cap);
  const queue = interleave(dueNow.filter(c => describe(c))), times = {}, studied = new Set();
  let n = 0;
  if (!queue.length) return reviewDone(main, null, 0, opt.back);
  const end = () => reviewDone(main, head, n, opt.back), head = T.run(main, 'review', end), stage = head.stage;
  show();
  function show() {
    if (!queue.length) return end();
    const c = queue[0], d = describe(c);
    /* a mistake was already shown corrected: fix it yourself from the first time */
    const isNew = !c.reps && !c.last && c.deck !== 'mistake' && !studied.has(c.id) && d.mode !== 'free';
    head.at(queue.length + ' left', Math.min(1, n / (n + queue.length)));
    if (isNew) return study(c, d);
    const sheet = T.swap(stage, '<div class="stage task"><p class="kicker">' + esc(d.kick) + '</p><p class="prompt">' + esc(d.prompt) + '</p>' + (d.ctx ? '<p class="small muted">Context: ' + esc(d.ctx) + '</p>' : '') +
      '<div id="ab"></div><div id="hint"></div><div class="row" id="acts"><button class="btn" id="chk" type="button">Check</button><button class="btn ghost" id="idk" type="button">Don’t remember</button></div><div id="out"></div></div>');
    const t0 = Date.now();
    let tries = 0, busy = false, over = false;
    const box = T.answerBox($('#ab', stage), { placeholder: d.ask || 'Say or type it in English', onEnter: () => check(false) });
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
        const h = same ? { msg: 'Та же ошибка.', mask: '' } : T.hintFor(text, d.ans.map(core));
        const grow = T.flow(sheet);
        $('#hint', stage).innerHTML = T.hintHTML(h);
        $('#chk', stage).textContent = 'Check again'; box.focus();
        grow(); T.see($('#acts', stage)); return;
      }
      finish({ ok: false, text, ck, same });
    }
    function finish(r) {
      const grow = T.flow(sheet);
      over = true; box.lock(true); $('#acts', stage).hidden = true; $('#hint', stage).innerHTML = '';
      const fast = (Date.now() - t0) < (d.mode === 'sim' ? 15000 : 7000);
      const g = r.self ? 0 : r.ok ? (r.hinted ? 2 : fast && !(r.ck && r.ck.typo) ? 4 : 3) : 1;
      const fix = r.ok || r.self || r.gave ? '' : r.ck ? r.ck.ans : d.ans[0]; /* the corrected answer is already on the screen: not twice */
      let h = '';
      if (r.self) { /* free task: no verdict, the person rates themselves */ }
      else if (r.ok) h += T.verdict('good', '✓ ' + (r.hinted ? 'correct on second try' : 'correct'), d.say) + T.typoHTML(r.ck && r.ck.fixes) + T.synHTML(r.ck && r.ck.syn);
      else if (r.gave) h += T.verdict('bad', 'answer', d.say);
      else h += T.verdict('bad', '✗ ' + (r.same ? 'same mistake as before' : 'not quite'), d.say) + '<p class="answer">' + T.diffHTML(r.text, fix) + '</p>';
      h += (fix && T.same(fix, d.show) ? '' : '<div class="better">' + esc(d.show).replace(/\n/g, '<br>') + '</div>') + (d.ex ? '<p>' + esc(d.ex) + '</p>' : '');
      if (g) {
        const iv = T.previewIvl(c, g);
        h += '<details class="more"><summary>' + (iv ? 'Next time in ' + T.ivlLabel(iv, true) : 'Again in this session') + '</summary>' + T.gradeRow(c, g) + '</details>' + T.nextRow();
      } else h += T.gradeRow(c, 3);
      const out = $('#out', stage); out.innerHTML = h;
      out.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) grade(+b.dataset.g); else if (e.target.closest('#nx')) grade(g); });
      T.keyFn = e => { if (e.key >= '1' && e.key <= '4') { e.preventDefault(); grade(+e.key); } else if (e.key === 'Enter' && g) { e.preventDefault(); grade(g); } };
      if (T.set().autoSpeak && (!r.ok || r.hinted)) T.speak(d.say);
      T.aim($('#nx', out) || $('.grades button', out));
      grow(); T.see(out);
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
  function study(c, d) {
    T.swap(stage, '<div class="stage study"><p class="kicker">New · ' + esc(d.kick) + '</p>' +
      '<p class="prompt">' + esc(d.prompt) + '</p>' +
      '<div class="better">' + esc(d.show).replace(/\n/g, '<br>') + '</div>' + (d.ex ? '<p>' + esc(d.ex) + '</p>' : '') +
      '<div class="row acts">' + T.sayBtn(d.say, 'listen') + '<button class="btn" type="button" id="nx">Next</button></div></div>');
    if (T.set().autoSpeak) T.speak(d.say);
    const go = () => { studied.add(c.id); queue.shift(); queue.splice(Math.min(queue.length, 3 + Math.floor(Math.random() * 2)), 0, c); show(); };
    $('#nx', stage).addEventListener('click', go); T.aim($('#nx', stage));
    T.keyFn = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
  }
}

/* the end of a review, or its place when nothing is due today (no head: there was no run) */
function reviewDone(main, head, n, back) {
  T.keyFn = null;
  const cards = Object.values(T.S.cards).filter(c => !c.off), soon = cards.filter(c => c.due === T.todayNum() + 1).length, left = T.mistakesDue().length, fresh = T.wordOrder().some(id => !T.S.cards[id]);
  const plan = ['back to plan', '#today'], add = fresh && ['add 5 new phrases', () => { addNew(5); T.next(() => reviewRun(main, 0)); }];
  if (!head) { main.innerHTML = T.hero({ title: 'review' }) + '<div id="stage"></div>'; head = { stage: $('#stage', main), at() {}, begun() {} }; }
  T.lastSheet(head, back === 'mistakes' ? { big: n || 'Done', note: (n ? (n === 1 ? 'mistake' : 'mistakes') + ' reviewed' : '') + (left ? (n ? ', ' : '') + left + ' left today' : ''), acts: [['back to mistakes', '#mistakes'], plan] }
    : { big: n || (cards.length ? 'All done' : 'No cards yet'), note: (n ? (n === 1 ? 'card' : 'cards') + ' reviewed, ' : cards.length ? 'nothing to repeat today, ' : '') + (cards.length ? soon + ' for tomorrow' : 'words, phrases and mistakes come here by themselves'), acts: n ? [plan, add] : [add || plan, add && plan, cards.length && ['interpret', () => T.start('interpret', { n: 8 })]] });
}

T.views.review = { render(main) { const it = T.takeIntent(); if (it.ids || it.decks) reviewRun(main, 0, it.decks, it); else reviewRun(main, T.introduceNew()); } };

/* ================= Phrasebook ================= */
/* six tabs; in a tab the categories unfold, a search looks through all of them; + puts a phrase into review */
const PB = [['disc', 'Discussion'], ['talk', 'Everyday'], ['media', 'Media'], ['terms', 'Terms'], ['words', 'Words'], ['my', 'Mine']];
let pbTab = 'disc';
T.views.phrasebook = {
  render(main) {
    const want = T.takeIntent().tab, to = { ph: 'disc', vo: 'terms' }[want] || want; if (PB.some(t => t[0] === to)) pbTab = to;
    main.innerHTML = T.hero({ title: 'phrasebook' }) + '<div class="tabs" role="tablist">' + PB.map(t => '<button role="tab" type="button" data-tab="' + t[0] + '" aria-selected="' + (t[0] === pbTab) + '">' + t[1] + '</button>').join('') + '</div><div id="pb"></div>';
    const pb = $('#pb', main), draw = () => pbTab === 'my' ? mine() : book();
    $('.tabs', main).addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b || b.dataset.tab === pbTab) return; pbTab = b.dataset.tab; T.$$('.tabs button', main).forEach(x => x.setAttribute('aria-selected', x === b)); const go = T.flow(pb); draw(); go(); });
    pb.addEventListener('click', e => {
      const b = e.target.closest('[data-learn]'); if (!b) return;
      const id = b.dataset.learn, c = T.card(id);
      if (c) { c.off = false; c.due = T.todayNum(); T.touch('cards', id); } else T.ensureCard(id, id.slice(0, 2) === 'ph' ? 'phrase' : 'vocab');
      b.disabled = true; b.innerHTML = '✓'; T.toast('In review');
    });
    draw();

    function book() {
      const ph = ['disc', 'talk', 'media'].includes(pbTab), cats = ph ? T.phraseCats : T.vocabTopics, pre = ph ? 'ph:' : 'vo:', grp = ph ? pbTab : pbTab === 'terms' ? 'pol' : 'gen';
      const all = ((ph ? T.phrases : T.vocab) || []).filter(x => (ph ? T.phraseGroup : T.vocabGroup)(x) === grp), keys = Object.keys(cats).filter(k => all.some(x => x[1] === k));
      const row = x => { const id = pre + x[0], c = T.card(id), end = !c || c.off ? '<button type="button" class="btn ghost icon" data-learn="' + esc(id) + '" aria-label="Learn: ' + esc(x[2]) + '">' + T.icon.plus + '</button>' : '<span class="when small muted">' + (T.known(c) ? 'Known' : 'Learning') + '</span>';
        return '<div class="li"><span class="tx"><b lang="en">' + esc(x[2]) + '</b><br><span class="small muted">' + esc(x[3]) + '</span><br><span class="small" lang="en">' + esc(x[4]) + '</span></span>' + T.sayIcon(core(x[2]) + '. ' + x[4]) + end + '</div>'; };
      pb.innerHTML = '<input type="search" id="q" placeholder="Search" aria-label="Search in English or Russian"><div id="lst"></div>';
      const lst = $('#lst', pb), cat = k => all.filter(x => x[1] === k);
      function fill(q) {
        const hits = q && all.filter(x => (x[2] + ' ' + x[3]).toLowerCase().includes(q)); lst.innerHTML = '';
        if (q) { if (hits.length) T.moreList(lst, hits, row); else lst.innerHTML = '<div class="empty">nothing found</div>'; return; }
        lst.innerHTML = '<div class="uparts">' + keys.map(k => T.fold(cats[k][0], String(cat(k).length), '<p class="small muted">' + esc(cats[k][1]) + '</p>')).join('') + '</div>';
        T.$$('.part>div', lst).forEach((d, i) => T.moreList(d, cat(keys[i]), row));
      }
      fill(''); $('#q', pb).addEventListener('input', e => fill(e.target.value.trim().toLowerCase()));
    }
    /* the learner's own phrases */
    function mine() {
      const L = Object.values(T.S.cards).filter(c => !c.off && c.deck === 'mine').sort((a, b) => b.created - a.created);
      pb.innerHTML = '<div class="stage own"><p class="kicker">Own phrase</p><input type="text" id="en" placeholder="In English" aria-label="In English" autocapitalize="off"><input type="text" id="ru" placeholder="перевод" aria-label="Translation"><button class="btn full" id="add" type="button">Add to review</button></div><div id="ml"></div>';
      const ml = $('#ml', pb);
      if (L.length) T.moreList(ml, L, c => T.pair(c.data.en, c.data.ru, T.sayIcon(c.data.en) + '<button type="button" class="btn ghost icon" data-del="' + esc(c.id) + '" aria-label="Delete: ' + esc(c.data.en) + '">' + T.icon.close + '</button>')); else ml.innerHTML = '<div class="empty">Your phrases will be here</div>';
      $('#add', pb).addEventListener('click', () => { const en = $('#en', pb).value.trim(); if (!en) return $('#en', pb).focus(); T.addPhrase(en, $('#ru', pb).value.trim()); T.toast('In review'); const go = T.flow(ml); mine(); go(); });
      ml.addEventListener('click', e => {
        const b = e.target.closest('[data-del]'), c = b && T.card(b.dataset.del); if (!c) return;
        const li = b.closest('.li'), off = on => { c.off = on; T.touch('cards', c.id); }, go = T.flow(ml, { out: li }); off(true); li.remove(); go();
        T.toast('Deleted', { label: 'undo', fn: () => { off(false); if (ml.isConnected) mine(); } });
      });
    }
  }
};
})();
