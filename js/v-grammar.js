/* Grammar: topics, rules and traps, exercises, diagnostic, extra exercises from the AI. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const NONE = ['—', '-', '–'];
const AI = () => T.inClaude ? 'Claude' : 'AI';
const gram = id => (T.S.gram || {})[id] || {};
function saveGram(id, patch) { T.S.gram[id] = Object.assign({}, T.S.gram[id] || {}, patch); T.touch('gram'); }
const gapHTML = q => esc(q).replace(/_{2,}/g, '<span class="blank" role="img" aria-label="gap">&nbsp;</span>');
function fill(q, opt) {
  q = q.replace(/(_{2,})\s*\([^)]*\)/, '$1'); /* the hint in brackets belongs to the task */
  let s = NONE.indexOf(String(opt).trim()) >= 0 || !String(opt).trim() ? q.replace(/_{2,}\s?/, '') : q.replace(/_{2,}/, opt);
  s = s.replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+([.,!?])/g, '$1').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
/* topics the learner keeps getting wrong in speech and writing come first (≥3 mistakes in 14 days), then the diagnosis and level */
function errWeights() {
  const n = T.mistakeTypes(14), w = {};
  Object.keys(n).forEach(k => (T.GRAM_FOR[k] || []).forEach(id => { w[id] = Math.max(w[id] || 0, n[k]); }));
  return w;
}
function weakest() {
  const W = errWeights(), err = id => (W[id] || 0) >= 3 ? W[id] : 0;
  return (T.grammar || []).slice().sort((a, b) => {
    const ga = gram(a.id), gb = gram(b.id);
    const ka = (ga.diag === false ? 0 : 2) + (ga.lv || 0) * 2 + (ga.n ? 1 : 0), kb = (gb.diag === false ? 0 : 2) + (gb.lv || 0) * 2 + (gb.n ? 1 : 0);
    return err(b.id) - err(a.id) || ka - kb || (ga.last || 0) - (gb.last || 0);
  });
}
T.weakTopic = () => weakest()[0];

/* ================= home ================= */
/* topics carry no level field: CEFR level by topic id, anything new defaults to B1 */
const LEVELS = ['A2', 'B1', 'B2', 'C1'];
const LV = {
  A2: 'pres art cnt q prep cmp quant adv abil obl used fut tags conf g10num g10pos g10how',
  B2: 'pfut inv pas2 cobj ptc rrc g9rel g9ar2 g9pre g9mod g9gp g9prv fitp asif cnd2 wev pol dlx g9ncm bset repv wish g9agr g11wf g11head g11col',
  C1: 'nom mand fprep hedg clft emph ell refr cinv g9sem'
};
const lvOf = id => { for (const k in LV) if (LV[k].split(' ').indexOf(id) >= 0) return k; return 'B1'; };
let level = '';
/* the topic to go on with, then the list of topics, level by level */
function home(main) {
  const G = T.grammar || [], rec = weakest()[0], s = rec ? gram(rec.id) : {}, diagDone = G.some(g => gram(g.id).diag !== undefined);
  if (!level) level = rec ? lvOf(rec.id) : LEVELS[0];
  main.innerHTML = T.hero({ title: 'grammar' }) + '<div id="g">' + (rec ? '<div class="stage task"><p class="kicker">' + (s.n ? 'go on' : 'next') + '</p><h2 class="disp">' + esc(rec.title) + '</h2><p class="muted">' + esc(rec.ru) + '</p><div class="row" id="acts"><button type="button" class="btn" data-t="' + rec.id + '">open</button></div></div>' : '') +
    '<div class="tabs" role="tablist">' + LEVELS.map(L => '<button role="tab" type="button" data-l="' + L + '" aria-selected="' + (L === level) + '">' + L.toLowerCase() + '</button>').join('') + '</div><div id="tps" class="low"></div>' +
    '<div class="row headrow end"><p class="small muted">' + G.length + ' questions, 20 min</p><button class="lnk" id="diag" type="button">' + (diagDone ? 'test all topics again' : 'test all topics') + '</button></div></div>';
  const list = $('#tps', main);
  const fill = () => { const gs = G.filter(g => lvOf(g.id) === level); list.innerHTML = ''; T.moreList(list, gs, (g, i) => { const s = gram(g.id);
    return '<button type="button" class="li tile" data-t="' + g.id + '"><span class="num">' + (i + 1) + '</span><span class="tx"><b lang="en">' + esc(g.title) + '</b><br><span class="small muted">' + esc(g.ru) + '</span></span>' + (s.n ? T.pctHTML(s.best || 0) : s.diag === false ? '<span class="when">weak</span>' : '') + '</button>'; }, 10); };
  fill();
  $('#g', main).addEventListener('click', e => {
    const l = e.target.closest('[data-l]'), b = e.target.closest('[data-t]');
    if (l && l.dataset.l !== level) { level = l.dataset.l; T.$$('.tabs button', main).forEach(x => x.setAttribute('aria-selected', x === l)); const go = T.flow(list); fill(); go(); }
    else if (b) T.open(() => topicPage(main, T.topicById[b.dataset.t]), { topic: b.dataset.t });
    else if (e.target.closest('#diag')) T.open(() => diagnostic(main));
  });
}

/* ================= topic page ================= */
/* the rule in a few lines and the exercises first; the details, the traps and more practice unfold */
function topicPage(main, tp) {
  const s = gram(tp.id), en = T.set().expl === 'en' && tp.en && tp.en.sec ? tp.en : null, lead = en ? en.lead : tp.lead, secs = en ? en.sec.map((x, i) => [x[0], x[1], (tp.sec[i] || [])[2]]) : tp.sec;
  const link = (id, t, note, data) => '<button type="button" class="li tile"' + (id ? ' id="' + id + '"' : '') + (data ? ' data-drill="' + data + '"' : '') + '><span class="tx"><b>' + esc(t) + '</b><br><span class="small muted">' + esc(note) + '</span></span></button>';
  main.innerHTML = '<div class="row headrow"><button class="lnk back" id="back" type="button">← all topics</button><p class="kicker">grammar, ' + lvOf(tp.id).toLowerCase() + '</p></div>' +
    '<div class="stage task"><div class="khead"><h1 class="disp" lang="en">' + esc(tp.title) + '</h1>' + (s.n ? T.pctHTML(s.best || 0) : '') + '</div>' + (lead ? '<p id="lead">' + esc(lead) + '</p>' : '') + '<div class="row" id="acts"><button class="btn" id="prac" type="button">' + tp.ex.length + ' exercises</button></div></div>' +
    '<div class="uparts">' + secs.map((x, i) => T.fold(x[0], '', '<p>' + esc(x[1]) + '</p>' + (x[2] && x[2].length ? '<div class="list">' + x[2].map(e => T.pair(e[0], e[1])).join('') + '</div>' : ''), !i)).join('') +
    (tp.traps && tp.traps.length ? T.fold('traps', '', tp.traps.map(t => '<div class="edit"><div class="w"><del>' + esc(t[0]) + '</del> <ins>' + esc(t[1]) + '</ins></div><div class="why">' + esc(t[2]) + '</div></div>').join('')) : '') +
    T.fold('more practice', '', '<div class="list low">' + link('intr', 'interpret', '8 phrases on this topic') + (T.drillsFor ? T.drillsFor(tp.id) : []).map(d => link('', d.title, 'drill', d.id)).join('') + link('more', '8 new exercises', 'made by ' + AI()) + '</div>') + '</div>';
  T.$$('[data-drill]', main).forEach(b => b.addEventListener('click', () => T.start('drills', { set: b.dataset.drill })));
  const back = { label: 'back to the topic', go: () => topicPage(main, tp) };
  $('#back', main).addEventListener('click', () => T.back(() => home(main)));
  $('#prac', main).addEventListener('click', () => T.open(() => runEx(main, T.shuffle(tp.ex).map(ex => ({ ex, topic: tp.id })), { title: tp.title, back, topic: tp.id })));
  $('#more', main).addEventListener('click', e => moreEx(main, tp, back, e.currentTarget));
  $('#intr', main).addEventListener('click', () => T.start('interpret', { n: 8, topics: [tp.id] }));
}

/* ================= exercises ================= */
function runEx(main, items, opts) {
  let i = 0; const res = [];
  const run = T.run(main, opts.title, finish), stage = run.stage;
  show();
  function show() {
    if (i >= items.length) return finish();
    const it = items[i], ex = it.ex, tp = T.topicById[it.topic] || {}, kind = ex[0];
    const why = String((kind === 'mc' ? ex[4] : ex[3]) || '');
    const order = kind === 'mc' ? T.shuffle(ex[2].map((o, k) => k)) : [];
    run.at((i + 1) + ' / ' + items.length, i / items.length);
    let h = '<div class="stage' + (kind === 'mc' ? '' : ' task') + '">' + (opts.mixed ? '<span class="tag" style="margin-bottom:12px;display:inline-block">' + esc(tp.title || '') + '</span>' : '');
    if (kind === 'mc') h += '<p class="kicker">choose</p><p class="prompt">' + gapHTML(ex[1]) + '</p><div class="opts">' + order.map((k, n) => '<button type="button" class="opt" data-o="' + k + '"><span class="tag o">' + (n + 1) + '</span> ' + esc(ex[2][k] === '—' ? '— (nothing)' : ex[2][k]) + '</button>').join('') + '</div>';
    else if (kind === 'gap') h += '<p class="kicker">fill the gap</p><p class="prompt">' + gapHTML(ex[1]) + '</p><input type="text" id="gi" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Missing word">';
    else h += '<p class="kicker">' + (kind === 'fix' ? 'fix the mistake' : 'translate') + '</p><p class="prompt">' + esc(ex[1]) + '</p><div id="ab"></div>';
    if (kind !== 'mc') h += '<div class="row" id="acts"><button class="btn" id="chk" type="button">check</button><button class="btn ghost" id="skip" type="button">skip</button></div>';
    h += '<div id="out"></div></div>';
    const sheet = T.swap(stage, h);
    let box = null, done = false, grow = null;
    if (kind === 'fix' || kind === 'tr') { box = T.answerBox($('#ab', stage), { onEnter: () => check(false), placeholder: kind === 'fix' ? 'corrected sentence' : 'your translation' }); if (kind === 'fix') box.text = ex[1]; }
    if (kind === 'gap') { const gi = $('#gi', stage); gi.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(false); } }); if (!T.finger()) gi.focus(); }
    if (kind === 'mc') {
      $('.opts', stage).addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b && !done) check(false, +b.dataset.o); });
      T.keyFn = e => { const k = +e.key; if (k >= 1 && k <= ex[2].length && !done) { e.preventDefault(); check(false, order[k - 1]); } };
    } else {
      $('#chk', stage).addEventListener('click', () => check(false));
      $('#skip', stage).addEventListener('click', () => check(true));
      T.keyFn = null;
    }

    async function check(skip, pick) {
      if (done) return;
      grow = T.flow(sheet);
      let verdict = 'wrong', user = '', right = '', note = '', wrongS = '', rightS = '', fixes = [], syn = [];
      if (kind === 'mc') {
        verdict = pick === ex[3] ? 'correct' : 'wrong'; user = ex[2][pick];
        T.$$('.opt', stage).forEach(b => { const k = +b.dataset.o; b.disabled = true; if (k === ex[3]) b.classList.add('good'); else if (k === pick) b.classList.add('bad'); });
        rightS = fill(ex[1], ex[2][ex[3]]); wrongS = fill(ex[1], user);
      } else if (kind === 'gap') {
        const gi = $('#gi', stage); user = gi.value.trim();
        const allowNone = ex[2].some(a => NONE.indexOf(a) >= 0);
        if (!user && !skip && !allowNone) { gi.focus(); return; }
        const noneOk = allowNone && (!user || NONE.indexOf(user) >= 0);
        const ck = skip || noneOk ? null : T.check(user, ex[2].filter(a => NONE.indexOf(a) < 0));
        verdict = !skip && (noneOk || (ck && ck.ok)) ? 'correct' : 'wrong';
        if (ck && ck.ok) fixes = ck.fixes;
        gi.readOnly = true; right = ex[2].filter(a => NONE.indexOf(a) < 0)[0] || '— (nothing)';
        rightS = fill(ex[1], ck && ck.ok ? ck.ans : ex[2][0]); wrongS = fill(ex[1], user || '—');
      } else {
        if (!await T.halt(box)) return; user = box.text;
        if (!user && !skip) { box.focus(); return; }
        if (!skip && kind === 'fix' && T.check(user, [ex[1]]).ok) { T.toast('The sentence is unchanged.'); return; }
        done = true; box.lock(true); $('#acts', stage).hidden = true;
        const best = T.check(user, ex[2], { syn: kind === 'tr' }); right = best.ans;
        if (skip) verdict = 'skip';
        else if (best.ok) { verdict = 'correct'; fixes = best.fixes; syn = best.syn || []; }
        else if (T.aiReady() && T.set().autoCheck) {
          $('#out', stage).innerHTML = T.thinking('Checking…'); grow();
          try {
            const j = await T.ask('You check a Russian-speaking student\'s answer in an English grammar exercise on "' + (tp.title || '') + '".\n' + (kind === 'fix' ? 'Task: correct the mistake in this sentence: ' : 'Task: translate into English: ') + ex[1] + '\nReference answers: ' + ex[2].join(' | ') + '\nStudent\'s answer' + (box.spoken ? ' (spoken, transcribed by speech recognition: ignore punctuation, capitalisation and recognition errors)' : ' (ignore punctuation and capitalisation)') + ': ' + user +
              '\n\nReturn only JSON: {"verdict": "correct" | "minor" | "wrong", "corrected": "the student\'s sentence with minimal corrections", "note": "1-2 short sentences in ' + T.explainLang() + '; empty if correct", "typos": []}\nAny natural correct wording counts as correct; "wrong" means the practised grammar is wrong or the meaning differs.\n' + T.TYPO_RULE, { tier: 'quick' }) || {};
            verdict = ['correct', 'minor', 'wrong'].indexOf(j.verdict) >= 0 ? j.verdict : 'wrong';
            if (j.corrected && verdict !== 'correct') right = String(j.corrected).slice(0, 300);
            note = String(j.note || '').slice(0, 300); fixes = T.cleanTypos(j.typos);
          } catch (e) { verdict = best.score >= 0.9 ? 'minor' : 'wrong'; note = T.aiError(e); }
          grow = T.flow(sheet);
        } else verdict = best.score >= 0.9 ? 'minor' : 'wrong';
        rightS = right; wrongS = kind === 'fix' ? ex[1] : user;
      }
      if (!sheet.isConnected) return; /* the learner has left while the AI was thinking */
      done = true;
      const acts = $('#acts', stage); if (acts) acts.hidden = true;
      res.push({ it, verdict });
      if (verdict !== 'correct' && wrongS && rightS) {
        if (kind !== 'tr' || note) T.addMistake(kind === 'tr' ? user : wrongS, rightS, (note ? note + ' ' : '') + why, tp.title || 'grammar', kind === 'tr' ? ex[1] : '');
      }
      const V = { correct: ['good', '✓ correct'], minor: ['mid', '≈ almost'], wrong: ['bad', '✗ wrong'], skip: ['bad', 'answer'] }[verdict];
      let o = T.verdict(V[0], V[1], rightS || right) + T.typoHTML(fixes) + T.synHTML(syn);
      if (kind === 'gap' && verdict !== 'correct') o += '<p class="answer">Правильно: <b>' + esc(right) + '</b></p>';
      if ((kind === 'fix' || kind === 'tr') && verdict !== 'correct') o += (user && verdict !== 'skip' ? '<p class="answer">' + T.diffHTML(user, right) + '</p>' : '') + '<p class="answer"><b>' + esc(right) + '</b></p>';
      if (note) o += '<div class="note">' + esc(note) + '</div>';
      if (why) o += '<p>' + esc(why) + '</p>';
      o += T.nextRow();
      const out = $('#out', stage); out.innerHTML = o;
      const next = () => { i++; show(); };
      $('#nx', out).addEventListener('click', next); T.aim($('#nx', out));
      T.keyFn = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } };
      grow(); T.see(out);
    }
  }
  function finish() {
    T.keyFn = null;
    if (!res.length) return T.back(opts.back.go);
    const score = res.reduce((s, r) => s + (r.verdict === 'correct' ? 1 : r.verdict === 'minor' ? 0.5 : 0), 0), pct = Math.round(score / res.length * 100);
    if (opts.topic && res.length >= Math.min(6, items.length)) {
      const g = gram(opts.topic), best = Math.max(g.best || 0, pct);
      saveGram(opts.topic, { best, last: Date.now(), n: (g.n || 0) + 1, lv: best >= 85 ? 3 : best >= 60 ? 2 : 1 });
    }
    if (opts.diag) {
      const by = {}; res.forEach(r => { by[r.it.topic] = r.verdict === 'correct'; });
      Object.keys(by).forEach(id => saveGram(id, { diag: by[id], lv: Math.max(gram(id).lv || 0, by[id] ? 1 : 0) }));
    }
    T.log('grammar'); if (opts.topic) { const tp = (T.grammar || []).find(g => g.id === opts.topic); T.logResult('grammar', opts.topic, tp ? tp.title : opts.title, pct, res.length); }
    const wrong = res.filter(r => r.verdict !== 'correct'), again = ['once more', () => T.next(() => runEx(main, T.shuffle(items), opts))], back = [opts.back.label, () => T.back(opts.back.go)];
    const right = r => { const ex = r.it.ex; return ex[0] === 'mc' ? fill(ex[1], ex[2][ex[3]]) : ex[0] === 'gap' ? fill(ex[1], ex[2][0]) : ex[2][0]; };
    T.lastSheet(run, { big: pct + '%', note: (res.length - wrong.length) + ' of ' + res.length + ' right', acts: opts.diag ? [back] : pct < 85 ? [again, back] : [back, again],
      list: { title: 'worth another look', items: wrong, row: r => T.pair(right(r), opts.diag || opts.mixed ? (T.topicById[r.it.topic] || {}).title : r.it.ex[0] === 'tr' ? r.it.ex[1] : '') } });
  }
}

function diagnostic(main) {
  const items = (T.grammar || []).map(g => { const quick = g.ex.filter(x => x[0] === 'mc' || x[0] === 'gap'); return { ex: T.pick(quick.length ? quick : g.ex), topic: g.id }; });
  runEx(main, items, { title: 'diagnostic', diag: true, mixed: true, back: { label: 'all topics', go: () => home(main) } });
}

function validEx(x) {
  if (!Array.isArray(x) || typeof x[1] !== 'string' || !Array.isArray(x[2]) || !x[2].length || !x[2].every(a => typeof a === 'string' && a.length < 300)) return false;
  if (x[0] === 'mc') return x[2].length >= 2 && Number.isInteger(x[3]) && x[3] >= 0 && x[3] < x[2].length && /_{2,}/.test(x[1]);
  if (x[0] === 'gap') return /_{2,}/.test(x[1]);
  return x[0] === 'fix' || x[0] === 'tr';
}
async function moreEx(main, tp, back, btn) {
  if (!T.aiReady()) { T.toast(T.aiBlockMsg()); return; }
  const label = btn.innerHTML; btn.disabled = true; $('b', btn).textContent = 'writing them…';
  const L = T.explainLang();
  const p = 'Create 8 new grammar exercises for a Russian-speaking B1 student of political science on this English topic: ' + tp.title + ' (' + tp.ru + ').\n' +
    'Mix contexts: about half from politics, history and international relations, half from everyday life (study, work, travel, friends, shopping, plans). Mix the four formats below, at least one of each. Make the traps typical for Russian speakers.\nReturn only a JSON array. Each item is one of:\n' +
    '["mc", "sentence with ___", ["option A", "option B", "option C"], indexOfCorrectOption, "short explanation in ' + L + '"]\n' +
    '["gap", "sentence with ___ and a hint in brackets if needed", ["accepted answer", "another accepted answer"], "short explanation in ' + L + '"]\n' +
    '["fix", "a sentence with exactly one typical mistake", ["the corrected sentence"], "short explanation in ' + L + '"]\n' +
    '["tr", "a Russian sentence to translate", ["English translation", "another correct translation"], "short explanation in ' + L + '"]\n' +
    'In "mc" exactly one option is correct; write "—" for "no word".';
  try {
    const arr = await T.ask(p, { tier: 'default' });
    if (!btn.isConnected) return;
    const items = (Array.isArray(arr) ? arr : []).filter(validEx).slice(0, 10).map(ex => ({ ex: ex.map(v => typeof v === 'string' ? v.slice(0, 400) : v), topic: tp.id }));
    if (!items.length) throw { code: 'invalid_json' };
    T.open(() => runEx(main, items, { title: tp.title + ', by ' + AI(), back, topic: tp.id }));
  } catch (e) { if (!btn.isConnected) return; btn.disabled = false; btn.innerHTML = label; T.toast(T.aiError(e)); }
}

T.views.grammar = {
  render(main) {
    const it = T.takeIntent();
    if (it.topic && T.topicById[it.topic]) return topicPage(main, T.topicById[it.topic]);
    if (it.diag) return diagnostic(main);
    home(main);
  }
};
})();
