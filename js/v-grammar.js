/* Grammar: topics, rules and traps, exercises, diagnostic, extra exercises from the AI. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const COL = { red: 'r', blue: 'b', yellow: 'y' };
const NONE = ['—', '-', '–'];
const AI = () => T.inClaude ? 'Claude' : 'AI';
const gram = id => (T.S.gram || {})[id] || {};
function saveGram(id, patch) { T.S.gram[id] = Object.assign({}, T.S.gram[id] || {}, patch); T.touch('gram'); }
const gapHTML = q => esc(q).replace(/_{2,}/g, '<span class="blank" role="img" aria-label="gap">&nbsp;</span>');
function fill(q, opt) {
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
function home(main) {
  const G = T.grammar || [], lv = G.map(g => gram(g.id).lv || 0), mastered = lv.filter(x => x >= 3).length;
  const diagDone = G.some(g => gram(g.id).diag !== undefined);
  const rec = weakest().slice(0, 3);
  main.innerHTML = T.hero({ title: 'grammar' }) +
    '<div id="gwrap">' +
    (rec[0] ? '<button type="button" class="card tile cont" data-t="' + rec[0].id + '"><span class="tx"><span class="kicker" style="margin:0">continue</span><br><b class="disp" style="font-size:var(--fs-4)">' + esc(rec[0].title) + '</b></span></button>' : '') +
    '<div id="tps">' + LEVELS.map(L => {
      const gs = G.map((g, i) => ({ g, i })).filter(x => lvOf(x.g.id) === L); if (!gs.length) return '';
      const open = rec[0] && lvOf(rec[0].id) === L, done = gs.filter(x => gram(x.g.id).lv >= 3).length;
      return '<details class="more"' + (open ? ' open' : '') + '><summary><b class="disp" style="font-size:var(--fs-5)">' + L + '</b>&nbsp;<span class="muted small tnum">' + done + '/' + gs.length + '</span></summary><div class="grid" style="margin-top:12px">' + gs.map((x, j) => {
        const g = x.g, i = j, s = gram(g.id), best = s.best || 0;
        return '<button type="button" class="card tile ' + (COL[g.color] || '') + '" data-t="' + g.id + '"><span class="row" style="justify-content:space-between;width:100%"><span class="num" style="font-size:var(--fs-5);color:var(--muted)">' + String(i + 1).padStart(2, '0') + '</span>' +
          (s.lv >= 3 ? '<span class="tag b">mastered</span>' : s.diag === false ? '<span class="tag r">weak spot</span>' : s.n ? '<span class="tag y">in progress</span>' : '') + '</span><b class="disp" style="font-size:var(--fs-3)">' + esc(g.title) + '</b><span class="muted">' + esc(g.ru) + '</span>' +
          '<span class="row" style="width:100%;justify-content:space-between"><span></span>' + (s.n ? T.pctHTML(best) : '') + '</span></button>';
      }).join('') + '</div></details>';
    }).join('') + '</div>' + '<div class="card"><div class="row" style="justify-content:space-between"><div><h2 class="h3">diagnostic · ' + G.length + ' ' + (G.length === 1 ? 'question' : 'questions') + ' · ≈ 20 min</h2></div><button class="btn' + (diagDone ? ' ghost' : '') + '" id="diag" type="button">' + (diagDone ? 'retake' : 'start') + '</button></div></div></div>';
  $('#gwrap', main).addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (b) { topicPage(main, T.topicById[b.dataset.t]); return; }
    if (e.target.closest('#diag')) diagnostic(main);
  });
}

/* ================= topic page ================= */
function topicPage(main, tp) {
  window.scrollTo(0, 0);
  const n = (T.grammar || []).indexOf(tp) + 1, s = gram(tp.id);
  /* v4.2: Settings → explanations: en uses tp.en = {lead, sec:[[title, text]]} when the topic has it; otherwise the Russian text stays */
  const E = T.set().expl === 'en' && tp.en && tp.en.sec ? tp.en : null, lead0 = E ? E.lead : tp.lead, secs = E ? E.sec.map((x, i) => [x[0], x[1], (tp.sec[i] || [])[2]]) : tp.sec;
  main.innerHTML = '<div class="row headrow"><button class="lnk back" id="back" type="button">← all topics</button><p class="kicker">grammar</p></div>' +
    T.hero({ compact: true, title: esc(tp.title), extra: '<div class="row" style="margin-top:4px"><button class="btn" id="prac" type="button">exercises · ' + tp.ex.length + '</button>' + (s.n ? T.pctHTML(s.best || 0) : '') + '</div>' + (lead0 ? '<p class="lead2" id="lead" style="margin:6px 0 0">' + esc(lead0) + '</p><button type="button" class="lnk" id="leadmore" aria-expanded="false" hidden>more</button>' : '') }) +
    secs.map((x, i) => '<section class="tsec"><div class="bar sm ' + ['r', 'b', 'y'][i % 3] + '"></div><h2 class="disp">' + esc(x[0]) + '</h2><p style="margin-top:12px;font-size:var(--fs-3)">' + esc(x[1]) + '</p>' +
      (x[2] && x[2].length ? '<div class="list" style="margin-top:12px">' + x[2].map(e => '<div class="li"><div class="tx"><div class="en"><b>' + esc(e[0]) + '</b></div><div class="ru">' + esc(e[1]) + '</div></div>' + T.sayBtn(e[0], '') + '</div>').join('') + '</div>' : '') + '</section>').join('') +
    (tp.traps && tp.traps.length ? '<section class="card"><p class="kicker">traps</p><div>' + tp.traps.map(t => '<div class="edit"><div class="w"><del>' + esc(t[0]) + '</del> → <ins>' + esc(t[1]) + '</ins></div><div class="why">' + esc(t[2]) + '</div></div>').join('') + '</div></section>' : '') +
    '<div class="row" style="margin-top:8px"><button class="btn" id="prac2" type="button">exercises · ' + tp.ex.length + '</button><button class="btn ghost" id="more" type="button">8 more from ' + AI() + '</button><button class="btn ghost" id="intr" type="button">interpret phrases</button>' +
    (T.drillsFor ? T.drillsFor(tp.id) : []).map(d => '<button class="btn ghost" type="button" data-drill="' + d.id + '">drill: ' + esc(d.title) + '</button>').join('') + '</div>';
  T.$$('[data-drill]', main).forEach(b => b.addEventListener('click', () => T.start('drills', { set: b.dataset.drill })));
  const back = { label: tp.title, go: () => topicPage(main, tp) };
  $('#back', main).addEventListener('click', () => home(main));
  const lead = $('#lead', main), lm = $('#leadmore', main);
  if (lead && lm) { lm.hidden = lead.scrollHeight <= lead.clientHeight + 1; lm.addEventListener('click', () => { const o = lead.classList.toggle('open'); lm.textContent = o ? 'less' : 'more'; lm.setAttribute('aria-expanded', String(o)); }); }
  const go = () => runEx(main, T.shuffle(tp.ex).map(ex => ({ ex, topic: tp.id })), { title: tp.title, back, topic: tp.id });
  $('#prac', main).addEventListener('click', go); $('#prac2', main).addEventListener('click', go);
  $('#more', main).addEventListener('click', e => moreEx(main, tp, back, e.currentTarget));
  $('#intr', main).addEventListener('click', () => T.start('interpret', { n: 8, topics: [tp.id] }));
}

/* ================= exercises ================= */
function runEx(main, items, opts) {
  let i = 0; const res = [];
  window.scrollTo(0, 0);
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:10px"><p class="kicker" style="margin:0">' + esc(opts.title) + ' · <span id="cnt"></span></p><button class="btn ghost sm" id="quit" type="button">finish</button></div><div class="prog"><i id="pg"></i></div><div id="stage"></div>';
  $('#quit', main).addEventListener('click', finish);
  const stage = $('#stage', main);
  show();
  function show() {
    if (i >= items.length) return finish();
    const it = items[i], ex = it.ex, tp = T.topicById[it.topic] || {}, kind = ex[0];
    const why = String((kind === 'mc' ? ex[4] : ex[3]) || '');
    const order = kind === 'mc' ? T.shuffle(ex[2].map((o, k) => k)) : [];
    $('#cnt', main).textContent = (i + 1) + ' / ' + items.length; $('#pg', main).style.setProperty('--p', i / items.length);
    let h = '<div class="stage ' + (COL[tp.color] || '') + ' rise">' + (opts.mixed ? '<span class="tag" style="margin-bottom:12px;display:inline-block">' + esc(tp.title || '') + '</span>' : '');
    if (kind === 'mc') h += '<p class="kicker">choose</p><p class="prompt">' + gapHTML(ex[1]) + '</p><div class="opts">' + order.map((k, n) => '<button type="button" class="opt" data-o="' + k + '"><span class="tag o">' + (n + 1) + '</span> ' + esc(ex[2][k] === '—' ? '— (nothing)' : ex[2][k]) + '</button>').join('') + '</div>';
    else if (kind === 'gap') h += '<p class="kicker">fill the gap</p><p class="prompt">' + gapHTML(ex[1]) + '</p><input type="text" id="gi" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Missing word">';
    else h += '<p class="kicker">' + (kind === 'fix' ? 'fix the mistake' : 'translate') + '</p><p class="prompt">' + esc(ex[1]) + '</p><div id="ab"></div>';
    if (kind !== 'mc') h += '<div class="row" id="acts" style="margin-top:12px"><button class="btn" id="chk" type="button">check</button><button class="btn ghost" id="skip" type="button">skip</button></div>';
    h += '<div id="out" style="margin-top:8px"></div></div>';
    stage.innerHTML = h;
    let box = null, done = false;
    if (kind === 'fix' || kind === 'tr') { box = T.answerBox($('#ab', stage), { onEnter: () => check(false), placeholder: kind === 'fix' ? 'corrected sentence' : 'your translation' }); if (kind === 'fix') box.text = ex[1]; }
    if (kind === 'gap') { const gi = $('#gi', stage); gi.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(false); } }); if (!window.matchMedia('(pointer:coarse)').matches) gi.focus(); }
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
          $('#out', stage).innerHTML = T.thinking('Checking…');
          try {
            const j = await T.ask('You check a Russian-speaking student\'s answer in an English grammar exercise on "' + (tp.title || '') + '".\n' + (kind === 'fix' ? 'Task: correct the mistake in this sentence: ' : 'Task: translate into English: ') + ex[1] + '\nReference answers: ' + ex[2].join(' | ') + '\nStudent\'s answer' + (box.spoken ? ' (spoken, transcribed by speech recognition: ignore punctuation, capitalisation and recognition errors)' : ' (ignore punctuation and capitalisation)') + ': ' + user +
              '\n\nReturn only JSON: {"verdict": "correct" | "minor" | "wrong", "corrected": "the student\'s sentence with minimal corrections", "note": "1-2 short sentences in ' + T.explainLang() + '; empty if correct", "typos": []}\nAny natural correct wording counts as correct; "wrong" means the practised grammar is wrong or the meaning differs.\n' + T.TYPO_RULE, { tier: 'quick' }) || {};
            verdict = ['correct', 'minor', 'wrong'].indexOf(j.verdict) >= 0 ? j.verdict : 'wrong';
            if (j.corrected && verdict !== 'correct') right = String(j.corrected).slice(0, 300);
            note = String(j.note || '').slice(0, 300); fixes = T.cleanTypos(j.typos);
          } catch (e) { verdict = best.score >= 0.9 ? 'minor' : 'wrong'; note = T.aiError(e); }
        } else verdict = best.score >= 0.9 ? 'minor' : 'wrong';
        rightS = right; wrongS = kind === 'fix' ? ex[1] : user;
      }
      if (!$('#out', stage) || !stage.isConnected) return; /* the learner has left while the AI was thinking */
      done = true;
      const acts = $('#acts', stage); if (acts) acts.hidden = true;
      res.push({ it, verdict });
      if (verdict !== 'correct' && wrongS && rightS) {
        if (kind !== 'tr' || note) T.addMistake(kind === 'tr' ? user : wrongS, rightS, (note ? note + ' ' : '') + why, tp.title || 'grammar', kind === 'tr' ? ex[1] : '');
      }
      const V = { correct: ['good', '✓ correct'], minor: ['mid', '≈ almost'], wrong: ['bad', '✗ wrong'], skip: ['bad', 'answer'] }[verdict];
      let o = '<div class="verdict ' + V[0] + '">' + V[1] + '</div>' + T.typoHTML(fixes) + T.synHTML(syn);
      if (kind === 'gap' && verdict !== 'correct') o += '<p class="answer">Правильно: <b>' + esc(right) + '</b></p>';
      if ((kind === 'fix' || kind === 'tr') && verdict !== 'correct') o += (user && verdict !== 'skip' ? '<p class="answer">' + T.diffHTML(user, right) + '</p>' : '') + '<p class="answer"><b>' + esc(right) + '</b></p>';
      if (note) o += '<div class="note">' + esc(note) + '</div>';
      if (why) o += '<p style="margin-top:8px">' + esc(why) + '</p>';
      o += '<div class="row" style="margin-top:12px">' + T.sayBtn(rightS || right, 'listen') + '<button class="btn" type="button" id="nx">next</button></div>';
      const out = $('#out', stage); out.innerHTML = o;
      const next = () => { i++; show(); };
      $('#nx', out).addEventListener('click', next); $('#nx', out).focus({ preventScroll: true });
      T.keyFn = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } };
      out.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }
  function finish() {
    T.keyFn = null;
    if (!res.length) return opts.back.go();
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
    const wrong = res.filter(r => r.verdict !== 'correct');
    window.scrollTo(0, 0);
    main.innerHTML = T.hero({ title: T.pctHTML(pct, 'big'), extra: '<p class="muted" style="margin:10px 0 0">' + esc(opts.title) + (pct >= 85 ? ' · great' : pct >= 60 ? ' · good' : ' · keep practicing') + '</p>' }) +
      (wrong.length ? '<p class="kicker">mistakes</p><div class="list">' + wrong.map(r => { const ex = r.it.ex; return '<div class="li"><div class="tx"><div class="en">' + esc(ex[0] === 'tr' ? ex[1] : ex[0] === 'mc' ? fill(ex[1], ex[2][ex[3]]) : ex[0] === 'gap' ? fill(ex[1], ex[2][0]) : ex[2][0]) + '</div>' + (opts.diag || opts.mixed ? '<div class="ru">' + esc((T.topicById[r.it.topic] || {}).title || '') + '</div>' : '') + '</div></div>'; }).join('') + '</div>' : '') +
      '<div class="row" style="margin-top:22px">' + (opts.topic ? '<button class="btn" id="again" type="button">again</button>' : '') + '<button class="btn" id="bk" type="button">' + esc(opts.back.label) + '</button>' + (opts.back.label === 'all topics' ? '' : '<button class="btn ghost" id="all" type="button">all topics</button>') + '</div>';
    const a = $('#again', main); if (a) a.addEventListener('click', () => runEx(main, T.shuffle(items), opts));
    $('#bk', main).addEventListener('click', () => opts.back.go());
    const al = $('#all', main); if (al) al.addEventListener('click', () => home(main));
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
  if (!T.aiReady()) { T.toast(T.aiBlockMsg(), 4500); return; }
  const label = btn.innerHTML; btn.disabled = true; btn.innerHTML = 'Generating…';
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
    runEx(main, items, { title: tp.title + ' · by ' + AI(), back, topic: tp.id });
  } catch (e) { if (!btn.isConnected) return; btn.disabled = false; btn.innerHTML = label; T.toast(T.aiError(e), 4500); }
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
