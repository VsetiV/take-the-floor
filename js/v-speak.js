/* Speaking: timed tasks with feedback, 4/3/2 fluency sprint, shadowing and retelling. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const KIND = { uni: 'University · 60 sec', q: 'Question · 45 sec', long: 'Long turn · 2 min', debate: 'Debate · 90 sec', retell: 'Retell · 2 min', sprint: '4/3/2 Sprint' };
const PH_CATS = { uni: ['st', 'ev', 'hd', 'cn'], q: ['op', 'ev', 'bt', 'cn'], long: ['st', 'ce', 'ev', 'cn'], debate: ['ag', 'cc', 'ev', 'cn'] };
/* everyday topics get conversational phrases: stories, reactions, conversation glue */
const PH_G = { q: ['op', 'fi', 'ex', 'fe'], long: ['ex', 'fi', 'fe', 'cn'], debate: ['ag', 'cc', 'fi', 'cn'] };

function phrasesFor(task) {
  let ids = (task.ph || []).filter(id => T.phraseById[id]);
  if (ids.length < 4) ((task.g ? PH_G : PH_CATS)[task.kind] || PH_CATS.q).forEach(cat => { const opts = (T.phrases || []).filter(p => p[1] === cat && ids.indexOf(p[0]) < 0); if (opts.length && ids.length < 4) ids.push(T.pick(opts)[0]); });
  return ids.map(id => T.phraseById[id]);
}

/* ================= one speaking task ================= */
/* v3 task cycle (Ellis 2009, Bygate 2001, noticing the gap): подготовка → говорю → образец → повтор.
   The sample offline is a set of ready-made blocks (chunks) with examples; with the AI it is also a stronger version of the answer.
   The second attempt has a goal (use two blocks, fewer pauses, faster), and the numbers of both attempts are compared.
   task: {kind, id, label, prompt, points, pro, con, ph, limit, prep, ctx}; back: {label, go} */
const STEPS = ['prepare', 'speak', 'sample', 'repeat'];
const PREP = { q: 30, debate: 45, long: 60, uni: 45 };
T.speakTask = function (main, task, back) {
  const prev = T.attemptsList('speak').filter(a => a.task === task.id);
  const targets = phrasesFor(task).slice(0, 3).map(p => ({ en: p[2], ru: p[3], ex: p[4] }));
  let side = '', notes = '';
  main.innerHTML = '<div class="row headrow"><button class="lnk back" id="back" type="button">← ' + esc(back.label) + '</button><p class="kicker">' + esc(task.label || KIND[task.kind] || '') + (prev.length ? ' · attempt ' + (prev.length + 1) : '') + '</p></div>' +
    '<div id="flow"></div><div class="stage r rise"><p class="prompt">' + esc(task.prompt) + '</p>' +
    (task.points ? '<p class="kicker">plan</p><ul class="points">' + task.points.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
    (task.pro ? '<div class="seg" id="side" style="margin:4px 0 14px"><button type="button" data-s="for" aria-pressed="false">for</button><button type="button" data-s="against" aria-pressed="false">against</button></div><div id="args"></div>' : '') +
    '<div class="row" style="margin-top:14px">' + T.sayBtn(task.prompt, 'listen') + '</div></div>' +
    '<div id="prep"></div><div id="sp"></div><div id="res"></div><div id="rep"></div>';
  $('#back', main).addEventListener('click', () => back.go());
  const flow = $('#flow', main), step = i => { flow.innerHTML = T.flowSteps(STEPS, i); };
  step(0);
  if (task.pro) {
    $('#side', main).addEventListener('click', e => {
      const b = e.target.closest('[data-s]'); if (!b) return; side = b.dataset.s;
      T.$$('#side button', main).forEach(x => x.setAttribute('aria-pressed', x === b));
      const args = side === 'for' ? task.pro : task.con;
      $('#args', main).innerHTML = '<p class="kicker">arguments</p><ul class="points">' + args.map(a => '<li>' + esc(a) + '</li>').join('') + '</ul>';
    });
  }
  const prep = $('#prep', main), sp = $('#sp', main), res = $('#res', main), rep = $('#rep', main);
  const dinfo = { id: 'task:' + task.id, view: 'speak', ref: { task }, title: String(task.label ? task.label + ': ' : '') + String(task.prompt).slice(0, 110), then: () => back.go() };
  const chunkList = (text, big) => '<div class="list chunks">' + targets.map(t => { const u = text != null && T.chunkUsed(text, t.en); return '<div class="li"><span class="dot ' + (text == null ? 'y' : u ? 'done' : 'o') + '" style="width:28px;height:28px;font-size:var(--fs-1)">' + (text == null ? '•' : u ? '✓' : '–') + '</span><div class="tx"><div class="en"><b>' + esc(t.en) + '</b> <span class="ru">' + esc(t.ru) + '</span></div>' + (big && t.ex ? '<div class="small" style="margin-top:4px">' + esc(t.ex) + '</div>' : '') + '</div>' + (big && t.ex ? T.sayBtn(t.ex, '') : '') + '</div>'; }).join('') + '</div>';
  const used = text => targets.filter(t => T.chunkUsed(text, t.en)).length;

  /* 1. preparation: time to plan, keywords only, the blocks to use */
  let left = task.prep || PREP[task.kind] || 30;
  prep.innerHTML = '<div class="card y"><p class="kicker">step 1 · prepare</p><div class="row" style="justify-content:space-between"><div class="timerbig" id="pt">' + T.fmtTime(left) + '</div><button class="btn" id="skip" type="button">start speaking</button></div>' +
    '<input type="text" id="notes" placeholder="keywords: cause, two examples, my view…" aria-label="Notes" autocomplete="off" spellcheck="false">' +
    '<p class="kicker" style="margin-top:14px">chunks</p>' + chunkList(null, false) + '<div class="row" style="margin-top:10px">' + T.deferBtn('speak') + '</div></div>';
  const iv = setInterval(() => { left--; const el = $('#pt', prep); if (!el) { clearInterval(iv); return; } el.textContent = T.fmtTime(Math.max(0, left)); if (left <= 0) { clearInterval(iv); go(true); } }, 1000);
  $('#skip', prep).addEventListener('click', () => { clearInterval(iv); go(false); });
  T.deferBind(prep, 'speak', dinfo, () => { clearInterval(iv); back.go(); });

  /* 2. speaking */
  let sb = null, x1 = null, a1 = null, better1 = '';
  function go(timeUp) {
    const ni = $('#notes', prep); notes = ni ? ni.value.trim() : notes;
    step(1);
    prep.innerHTML = (timeUp ? '<p class="note">Time is up.</p>' : '') + (notes ? '<p class="small muted"><b>' + esc(notes) + '</b></p>' : '') +
      '<div class="chips" style="margin:0 0 10px">' + targets.map(t => '<span class="tag y" lang="en">' + esc(t.en) + '</span>').join('') + '</div>';
    sp.innerHTML = '<div class="stage"><p class="kicker">step 2 · speak</p><div id="sb"></div><div class="row" style="margin-top:14px"><button class="btn" id="done" type="button">done</button><button class="btn ghost" id="reset" type="button">start over</button></div></div>';
    sb = T.speakBox($('#sb', sp), { defer: dinfo, limit: task.limit, big: true, onLimit: () => { T.toast('Time is up.'); const d = $('#done', sp); if (d) d.focus(); } });
    $('#done', sp).addEventListener('click', done1);
    $('#reset', sp).addEventListener('click', () => { sb.stop(); sb.reset(); });
  }
  const measure = box => { const text = box.text, sec = Math.max(1, box.seconds), words = T.words(text); return { text, sec, words, wpm: sec >= 10 ? Math.round(words / (sec / 60)) : null, pauses: box.pauses, chunks: [used(text), targets.length] }; };
  let fin1 = false;
  async function done1() {
    if (fin1) return;
    await sb.stop();
    const x = measure(sb);
    if (x.words < 3) { T.toast('Say at least a couple of sentences.'); return; }
    fin1 = true; x1 = x; T.undefer(dinfo.id); T.$$('#sp button', main).forEach(b => { b.disabled = true; }); sb.ta.readOnly = true;
    a1 = T.addAttempt({ kind: 'speak', sub: task.kind, task: task.id, title: String(task.prompt).slice(0, 160), text: x.text.slice(0, 4000), sec: x.sec, words: x.words, wpm: x.wpm, pz: x.pauses ? x.pauses.n : null, pzs: x.pauses ? Math.round(x.pauses.sec * 10) / 10 : null, side });
    T.log('speak'); T.log('words', x.words);
    sample();
  }

  /* 3. the sample: blocks with examples (offline) and the AI's stronger version */
  function sample() {
    step(2);
    const last = prev[prev.length - 1];
    res.innerHTML = '<p class="kicker" style="margin-top:22px">step 3 · sample</p>' + T.fluStats(x1, last && last.wpm ? { words: last.words, wpm: last.wpm } : null) +
      '<section><h2 class="disp">chunks</h2><div id="chl">' + chunkList(x1.text, true) + '</div></section>' +
      '<div id="fb"></div><div class="row" id="next" style="margin-top:22px"><button class="btn" id="again2" type="button">repeat</button><button class="btn ghost" id="other" type="button">' + esc(back.label) + '</button></div>';
    const fbHost = $('#fb', res);
    const o = { mode: 'speak', task: task.prompt + (side ? ' (the learner argues ' + side + ' the motion)' : '') + (task.ctx ? '\n' + task.ctx : ''), text: x1.text, sec: x1.sec, words: x1.words, wpm: x1.wpm };
    const opts = { label: 'Reading your answer…', hintFirst: true, holdBetter: true, onShadow: shadowModal, onResult: fb => {
      better1 = fb.better || ''; a1.level = fb.level; a1.scores = fb.scores; a1.fb = fb; T.touch('attempts', a1.id);
      (fb.phrases || []).slice(0, 2).forEach(p => { if (!targets.some(t => T.same(t.en, p.en))) targets.push({ en: p.en, ru: p.ru, ex: '' }); });
      const chl = $('#chl', res); if (chl) chl.innerHTML = chunkList(x1.text, true);
    } };
    if (T.aiReady() && T.set().autoCheck) T.feedbackFlow(fbHost, o, opts);
    else if (T.aiReady()) { fbHost.innerHTML = '<button class="btn" type="button">get feedback</button>'; T.$('button', fbHost).addEventListener('click', () => T.feedbackFlow(fbHost, o, opts)); }
    else fbHost.innerHTML = '<p class="small muted">' + (T.inClaude ? '' : '<a href="#ai">connect ai</a>') + '</p>';
    $('#again2', res).addEventListener('click', retry);
    $('#other', res).addEventListener('click', () => back.go());
  }

  /* 4. the same task again, with a goal */
  function retry() {
    step(3); T.stopSpeak();
    $('#next', res).remove();
    rep.innerHTML = '<div class="stage b rise" style="margin-top:22px"><p class="kicker">step 4 · repeat</p><h2 class="disp">same topic again</h2><p style="margin:8px 0 10px">Before: ' + (x1.wpm || '—') + ' wpm' + (x1.pauses ? ', pauses ' + x1.pauses.n : '') + '</p>' +
      '<div class="chips" style="margin:0 0 10px">' + targets.map(t => '<span class="tag y" lang="en">' + esc(t.en) + '</span>').join('') + '</div><div id="sb2"></div><div class="row" style="margin-top:14px"><button class="btn" id="done2" type="button">done, compare</button></div></div><div id="cmp"></div>';
    const sb2 = T.speakBox($('#sb2', rep), { defer: dinfo, limit: task.limit, big: true, onLimit: () => { T.toast('Time is up.'); } });
    let fin2 = false;
    rep.scrollIntoView({ block: 'start', behavior: 'smooth' });
    $('#done2', rep).addEventListener('click', async () => {
      if (fin2) return;
      await sb2.stop();
      const x2 = measure(sb2);
      if (x2.words < 3) { T.toast('Say at least a couple of sentences.'); return; }
      fin2 = true; $('#done2', rep).disabled = true; sb2.ta.readOnly = true; T.undefer(dinfo.id);
      const a2 = T.addAttempt({ kind: 'speak', sub: task.kind, task: task.id, title: String(task.prompt).slice(0, 160), text: x2.text.slice(0, 4000), sec: x2.sec, words: x2.words, wpm: x2.wpm, pz: x2.pauses ? x2.pauses.n : null, pzs: x2.pauses ? Math.round(x2.pauses.sec * 10) / 10 : null, side, rep: 2 });
      T.log('speak2'); T.log('words', x2.words);
      const gain = x1.wpm && x2.wpm ? Math.round((x2.wpm - x1.wpm) / x1.wpm * 100) : 0, goal = x2.chunks[0] >= Math.min(2, targets.length);
      const cmp = $('#cmp', rep);
      cmp.innerHTML = '<div class="rise"><p class="kicker" style="margin-top:22px">second try vs first</p><h2 class="disp">' + (goal ? 'Goal reached' : gain > 0 ? 'Pace up ' + gain + '%' : 'Done') + '</h2>' + T.fluStats(x2, x1) +
        '<div id="chl2">' + chunkList(x2.text, false) + '</div>' +
        '<div id="fb2"></div><div class="row" style="margin-top:18px">' + (T.aiReady() ? '<button class="btn" id="fbb2" type="button">feedback on try 2</button>' : '') + '<button class="btn" id="again" type="button">same topic again</button><button class="btn ghost" id="other2" type="button">' + esc(back.label) + '</button></div></div>';
      if (better1) { const bh = document.createElement('section'); bh.innerHTML = '<h2 class="disp">sample</h2><div class="better" style="margin-top:14px">' + esc(better1) + '</div><div class="row" style="margin-top:10px">' + T.sayBtn(better1, 'listen') + '<button class="btn ghost sm" type="button" data-copy-better>copy</button><button class="btn ghost sm" type="button" data-shadow>read aloud</button></div>'; cmp.firstChild.insertBefore(bh, $('#fb2', cmp)); bh.addEventListener('click', e => { if (e.target.closest('[data-copy-better]')) T.copyText(better1); if (e.target.closest('[data-shadow]')) shadowModal(better1); }); }
      const fb2 = $('#fbb2', cmp);
      if (fb2) fb2.addEventListener('click', () => { fb2.remove(); T.feedbackFlow($('#fb2', cmp), { mode: 'speak', task: task.prompt, text: x2.text, sec: x2.sec, words: x2.words, wpm: x2.wpm }, { onShadow: shadowModal, onResult: fb => { a2.level = fb.level; a2.scores = fb.scores; a2.fb = fb; T.touch('attempts', a2.id); } }); });
      $('#again', cmp).addEventListener('click', () => { T.speakTask(main, task, back); window.scrollTo(0, 0); });
      $('#other2', cmp).addEventListener('click', () => back.go());
    });
  }
};

function shadowModal(text) {
  T.modal('<h2 class="disp">read it aloud</h2><div class="better">' + esc(text) + '</div>' +
    '<div class="row" style="margin-top:14px">' + T.sayBtn(text, 'listen') + '<button class="btn ghost sm" type="button" data-say="' + esc(text) + '" data-rate="0.8">slow</button><button class="btn sm" type="button" data-close>close</button></div>');
}

/* ================= 4/3/2 sprint ================= */
function sprintRun(main, topic, short, back) {
  const lims = short ? [120, 90, 60] : [240, 180, 120], rounds = [];
  let r = 0, sb = null, closing = false;
  T.strandNow = 'flu'; /* fluency strand: the same familiar content, faster */
  main.innerHTML = '<div class="row headrow"><button class="lnk back" id="back" type="button">← ' + esc(back.label) + '</button><p class="kicker">4/3/2 Sprint</p></div>' +
    '<div class="stage r"><p class="prompt">' + esc(topic.prompt) + '</p>' + (topic.points ? '<ul class="points">' + topic.points.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') + '</div><div id="rd"></div>';
  $('#back', main).addEventListener('click', () => back.go());
  const rd = $('#rd', main);
  round();
  function round() {
    closing = false;
    rd.innerHTML = '<div class="stage"><p class="kicker">round ' + (r + 1) + ' of 3 · ' + T.fmtTime(lims[r]) + '</p><h2 class="disp">' + ['tell it all', 'faster', 'even faster'][r] + '</h2>' +
      '<div id="sb"></div><div class="row" style="margin-top:14px"><button class="btn" id="fin" type="button">finish round</button></div></div>';
    sb = T.speakBox($('#sb', rd), { defer: { id: 'sprint:' + topic.id, view: 'speak', ref: { sprint: topic, short }, title: '4/3/2: ' + String(topic.prompt).slice(0, 110), then: () => back.go() }, limit: lims[r], big: true, onLimit: finishRound });
    $('#fin', rd).addEventListener('click', finishRound);
  }
  async function finishRound() {
    if (closing) return; closing = true;
    await sb.stop();
    const text = sb.text, sec = Math.max(1, sb.seconds), words = T.words(text), pz = sb.pauses;
    rounds.push({ text, sec, words, wpm: sec >= 10 ? Math.round(words / (sec / 60)) : 0, pz: pz ? pz.n : null });
    r++;
    if (r < 3) {
      const x = rounds[r - 1];
      rd.innerHTML = '<div class="card y rise"><p class="kicker">round ' + r + ' done</p><div class="stats"><div class="stat"><div class="num">' + x.words + '</div><p>words</p></div><div class="stat"><div class="num">' + (x.wpm || '—') + '</div><p>words per minute</p></div>' + (x.pz != null ? '<div class="stat"><div class="num">' + x.pz + '</div><p>pauses over 1 s</p></div>' : '') + '</div><button class="btn" id="nx" type="button">start round ' + (r + 1) + '</button></div>';
      $('#nx', rd).addEventListener('click', round);
    } else results();
  }
  function results() {
    const totalW = rounds.reduce((s, x) => s + x.words, 0), last = rounds[2], max = Math.max(1, ...rounds.map(x => x.wpm));
    const a = T.addAttempt({ kind: 'speak', sub: 'sprint', task: topic.id, title: String(topic.prompt).slice(0, 160), text: last.text.slice(0, 4000), sec: last.sec, words: last.words, wpm: last.wpm, rounds: rounds.map(x => ({ sec: x.sec, words: x.words, wpm: x.wpm })) });
    T.log('speak'); T.log('sprint'); T.log('words', totalW); T.undefer('sprint:' + topic.id);
    const gain = rounds[0].wpm ? Math.round((last.wpm - rounds[0].wpm) / rounds[0].wpm * 100) : 0;
    rd.innerHTML = '<div class="rise"><p class="kicker">sprint result</p><h2 class="disp">' + (gain > 0 ? 'Pace up ' + gain + '%' : 'Sprint done') + '</h2>' +
      '<div class="hbars" style="margin:18px 0">' + rounds.map((x, i) => '<div class="hbar"><span>round ' + (i + 1) + ' · ' + T.fmtTime(lims[i]) + '</span><span class="tr"><i style="width:' + Math.round(x.wpm / max * 100) + '%"></i></span><b>' + x.wpm + '</b></div>').join('') + '</div>' +
      '<p class="muted small">Words: ' + totalW + (rounds.every(x => x.pz != null) ? ' · pauses: ' + rounds.map(x => x.pz).join(' → ') : '') + '</p><div id="fb"></div><div class="row" style="margin-top:20px"><button class="btn" id="fbb" type="button">feedback on last round</button><button class="btn ghost" id="bk" type="button">' + esc(back.label) + '</button></div></div>';
    $('#bk', rd).addEventListener('click', () => back.go());
    $('#fbb', rd).addEventListener('click', e => {
      e.target.remove();
      T.feedbackFlow($('#fb', rd), { mode: 'speak', task: topic.prompt, text: last.text, sec: last.sec, words: last.words, wpm: last.wpm }, { onResult: fb => { a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); const sv = Object.keys(fb.scores || {}).map(k => fb.scores[k]).filter(v => typeof v === 'number'); if (sv.length) { const v = sv.reduce((x, y) => x + y, 0) / sv.length * 10; T.setResult(t.id, v); $('#res', body).insertAdjacentHTML('beforebegin', '<div class="row" style="margin:14px 0 0"><span class="muted">retell</span>' + T.pctHTML(v) + '</div>'); } }, onShadow: shadowModal });
    });
  }
}

/* ================= University tasks (v3) =================
   Short formats from seminar and IR language courses: a 60-second briefing, explaining a term, summarising, answering in Q&A. */
const UNI_T = { brief: ['Briefing · 60 sec', ['st8', 'st2', 'st7', 'cn4']], explain: ['Explain · 60 sec', ['cl7', 'cl1', 'st6', 'cn1']], sum: ['Summary · 60 sec', ['hd5', 'st2', 'st4', 'cn3']], qa: ['Q&A · 45 sec', ['qa1', 'qa2', 'qa10', 'cn7']] };
const UNI = [
  ['u1', 'brief', 'Brief a minister in 60 seconds: what are the three main risks of a trade war between major economies?', ['the issue in one sentence', 'three risks, the most serious first', 'one recommendation']],
  ['u2', 'brief', 'Brief a journalist in 60 seconds: why do economic sanctions often fail to change a government\'s behaviour?', ['the short answer first', 'two reasons', 'one example', 'what might work better']],
  ['u3', 'brief', 'Brief your team in 60 seconds on the outcome of an international summit. You may invent the details.', ['who met and why', 'what was agreed', 'what was not agreed', 'what happens next']],
  ['u4', 'explain', 'Explain to a first-year student in one minute what the "security dilemma" is.', ['a simple definition', 'one historical example', 'why it still matters']],
  ['u5', 'explain', 'Explain in one minute the difference between a state and a nation.', ['what a state is', 'what a nation is', 'an example where they do not match']],
  ['u6', 'explain', 'Explain in one minute what "soft power" means and give an example.', ['a definition in your own words', 'where the idea comes from', 'one country and how it uses it']],
  ['u7', 'sum', 'Summarise the main argument of the last article or text you read, in 60 seconds.', ['the author and the topic', 'the main claim', 'two pieces of evidence', 'your own view']],
  ['u8', 'sum', 'Summarise in one minute the arguments for and against compulsory voting.', ['what compulsory voting is', 'two arguments for', 'two arguments against', 'your conclusion']],
  ['u9', 'qa', 'After your talk on EU enlargement someone asks: "Isn\'t enlargement making the EU less effective?" Answer the question.', ['thank them and restate the question', 'your answer with one reason', 'admit one limit', 'finish with your main point']],
  ['u10', 'qa', 'After your presentation someone asks: "Why should we trust opinion polls at all?" Answer as the speaker.', ['restate the question', 'when polls are reliable', 'when they fail', 'your conclusion']]
];
const uniTask = x => ({ kind: 'uni', id: x[0], label: UNI_T[x[1]][0], prompt: x[2], points: x[3], ph: UNI_T[x[1]][1], limit: x[1] === 'qa' ? 45 : 60, prep: 45 });

/* ================= Speak home ================= */
function taskFrom(kind, x) {
  const g = T.isG(x);
  if (kind === 'q') return { kind, g, id: x[0], prompt: x[1], limit: 45 };
  if (kind === 'long') return { kind, g, id: x.id, label: 'Long turn · ' + x.title, prompt: x.prompt, points: x.points, ph: x.ph, limit: 120, prep: 60 };
  return { kind, g, id: x.id, prompt: x.motion, pro: x.pro, con: x.con, limit: 90 };
}
const SPEAK_TABS = [['q', 'questions'], ['long', 'long turn'], ['debate', 'debate'], ['uni', 'university'], ['sprint', '4/3/2 sprint'], ['hist', 'history']];
function speakHome(main, tab, st) {
  main = T.root(main);
  tab = tab || 'q'; st = st || { open: false };
  const tries = {}; T.attemptsList('speak').forEach(a => { tries[a.task] = (tries[a.task] || 0) + 1; });
  const dom = T.set().domain || '', Q = T.byDomain(T.questions, dom), L = T.byDomain(T.longTurns, dom), D = T.byDomain(T.debates, dom);
  const sprintTopics = () => {
    const sq = T.questions.filter(q => !T.isG(q)).slice(0, 18).concat(T.questions.filter(T.isG).slice(0, 12));
    return L.map(l => ({ id: 'sp-' + l.id, prompt: l.prompt, points: l.points })).concat(T.byDomain(sq, dom).map(q => ({ id: 'sp-' + q[0], prompt: q[1] })));
  };
  const lineOf = () => [tab === 'hist' || tab === 'uni' ? '' : T.domName(dom), SPEAK_TABS.find(t => t[0] === tab)[1]].filter(Boolean).join(' · ');
  const sh = T.setupShell(main, { title: 'speaking', line: lineOf(), open: tab === 'hist' || st.open, onToggle: v => { st.open = v; },
    body: '<div class="tabs" role="tablist">' + SPEAK_TABS.map(t => '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + '</button>').join('') + '</div>' +
      (tab === 'hist' || tab === 'uni' ? '' : '<div id="domh">' + T.domainSeg() + '</div>') + '<div id="pane" style="margin-top:14px"></div>' });
  const back = { label: 'another topic', go: () => { speakHome(main, tab, st); window.scrollTo(0, 0); } };
  main.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) speakHome(main, b.dataset.tab, st); });
  if (tab !== 'hist' && tab !== 'uni') T.onDomain($('#domh', main), () => speakHome(main, tab, st));
  const pane = $('#pane', main), host = sh.host;
  const startTask = t => { sh.setOpen(false); T.speakTask(host, t, back); window.scrollTo(0, 0); };
  const mark = id => tries[id] ? '<span class="tag b">' + tries[id] + '×</span>' : '';
  const noTasks = () => { host.innerHTML = '<div class="empty">no tasks here yet</div>'; };
  const rowBtn = (i, inner, id) => '<button type="button" class="li tile" data-i="' + i + '" style="background:none;border-bottom:1px solid var(--line)">' + inner + mark(id) + '</button>';
  if (tab === 'q') {
    const wt = T.weekTopic && T.weekTopic(), QS = wt ? Q.filter(q => T.onTopic(wt, q)).concat(Q.filter(q => !T.onTopic(wt, q))) : Q;
    let shown = 8;
    const drawQ = () => {
      $('#ql', pane).innerHTML = QS.slice(0, shown).map(q => rowBtn(Q.indexOf(q), '<span class="tx en">' + esc(q[1]) + '</span>', q[0])).join('');
      $('#qm', pane).hidden = shown >= QS.length;
    };
    pane.innerHTML = '<div class="list" id="ql"></div><div class="row" style="margin-top:14px"><button class="btn ghost sm" id="qm" type="button">more</button></div>';
    drawQ();
    $('#qm', pane).addEventListener('click', () => { shown += 8; drawQ(); });
    pane.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) startTask(taskFrom('q', Q[+b.dataset.i])); });
    if (Q.length) { const onT = wt ? Q.filter(q => T.onTopic(wt, q) && !tries[q[0]]) : [], fresh = Q.filter(q => !tries[q[0]]); T.speakTask(host, taskFrom('q', T.pick(onT.length ? onT : fresh.length ? fresh : Q)), back); } else noTasks();
  } else if (tab === 'long') {
    pane.innerHTML = '<div class="list">' + L.map((l, i) => rowBtn(i, '<span class="tx"><b>' + esc(l.title) + '</b><br><span class="small muted">' + esc(l.prompt) + '</span></span>', l.id)).join('') + '</div>';
    pane.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) startTask(taskFrom('long', L[+b.dataset.i])); });
    const fl = L.filter(l => !tries[l.id]);
    if (L.length) T.speakTask(host, taskFrom('long', T.pick(fl.length ? fl : L)), back); else noTasks();
  } else if (tab === 'debate') {
    pane.innerHTML = '<div class="list">' + D.map((d, i) => rowBtn(i, '<span class="tx en">' + esc(d.motion) + '</span>', d.id)).join('') + '</div>';
    pane.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) startTask(taskFrom('debate', D[+b.dataset.i])); });
    const fd = D.filter(d => !tries[d.id]);
    if (D.length) T.speakTask(host, taskFrom('debate', T.pick(fd.length ? fd : D)), back); else noTasks();
  } else if (tab === 'uni') {
    pane.innerHTML = '<div class="list">' + UNI.map((x, i) => rowBtn(i, '<span class="tx"><span class="tag ' + ({ brief: 'r', explain: 'b', sum: 'y', qa: 'o' })[x[1]] + '">' + esc(UNI_T[x[1]][0]) + '</span><br><span class="en">' + esc(x[2]) + '</span></span>', x[0])).join('') + '</div>';
    pane.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) startTask(uniTask(UNI[+b.dataset.i])); });
    const fu = UNI.filter(x => !tries[x[0]]); T.speakTask(host, uniTask(T.pick(fu.length ? fu : UNI)), back);
  } else if (tab === 'sprint') {
    const topics = sprintTopics();
    const runSprint = t => { sh.setOpen(false); sprintRun(host, t, st.short !== false, back); window.scrollTo(0, 0); };
    pane.innerHTML = '<div class="seg" id="len"><button type="button" data-l="1" aria-pressed="' + (st.short !== false) + '">2 / 1.5 / 1 min</button><button type="button" data-l="0" aria-pressed="' + (st.short === false) + '">4 / 3 / 2 min</button></div>' +
      '<div class="list" style="margin-top:12px">' + topics.map((t, i) => rowBtn(i, '<span class="tx en">' + esc(t.prompt) + '</span>', t.id)).join('') + '</div>';
    $('#len', pane).addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; st.short = b.dataset.l === '1'; T.$$('#len button', pane).forEach(x => x.setAttribute('aria-pressed', x === b)); });
    pane.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) runSprint(topics[+b.dataset.i]); });
    if (topics.length) sprintRun(host, T.pick(topics), st.short !== false, back); else noTasks();
  } else {
    const list = T.attemptsList().filter(a => a.kind === 'speak' || a.kind === 'write' || a.kind === 'talk').reverse().slice(0, 60);
    pane.innerHTML = list.length ? '<div class="list">' + list.map(a => '<button type="button" class="li tile" data-a="' + esc(a.id) + '" style="background:none;border-bottom:1px solid var(--line)"><span class="dot ' + (a.kind === 'write' ? 'y' : a.kind === 'talk' ? 'b' : 'r') + '" style="width:40px;height:40px;font-size:var(--fs-1)">' + esc(a.level || '·') + '</span><span class="tx"><span class="en">' + esc(a.title || '') + '</span><br><span class="small muted">' + new Date(a.created).toLocaleDateString('en-GB') + ' · ' + (a.words || 0) + ' words' + (a.wpm ? ' · ' + a.wpm + ' wpm' : '') + '</span></span></button>').join('') + '</div>' : '<div class="empty">Nothing here yet.</div>';
    pane.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = T.S.attempts[b.dataset.a]; if (!a) return;
      T.modal('<p class="kicker">' + new Date(a.created).toLocaleString('en-GB') + '</p><h2 class="disp" style="font-size:var(--fs-5)">' + esc(a.title || '') + '</h2><p class="answer" style="margin-top:12px">' + esc(a.text || '') + '</p><div id="mfb"></div><div class="row end" style="margin-top:14px"><button class="btn" data-close type="button">close</button></div>', box => {
        if (a.fb) T.renderFeedback($('#mfb', box), T.cleanFeedback(a.fb), { original: a.text });
      });
    });
  }
}
T.views.speak = {
  render(main) {
    const it = T.takeIntent();
    if (it.task && it.task.prompt) return T.speakTask(main, it.task, { label: 'another topic', go: () => speakHome(main, ['q', 'long', 'debate', 'uni'].indexOf(it.task.kind) >= 0 ? it.task.kind : 'q') });
    if (it.uni) { const x = UNI.find(u => u[0] === it.uni) || UNI[T.todayNum() % UNI.length]; return T.speakTask(main, uniTask(x), { label: 'another topic', go: () => speakHome(main, 'uni') }); }
    if (it.sprint && it.sprint.prompt) return sprintRun(main, it.sprint, it.short !== false, { label: 'another topic', go: () => speakHome(main, 'sprint') });
    if (it.kind) {
      const back = { label: 'another topic', go: () => speakHome(main, it.kind) };
      const tries = {}; T.attemptsList('speak').forEach(a => { tries[a.task] = 1; });
      const src = it.kind === 'q' ? T.questions : it.kind === 'long' ? T.longTurns : T.debates;
      const wt = it.week && T.weekTopic && T.weekTopic(), onT = wt ? src.filter(x => T.onTopic(wt, x)) : [];
      return T.speakTask(main, taskFrom(it.kind, T.pickFresh(onT.some(x => !tries[Array.isArray(x) ? x[0] : x.id]) ? onT : src, x => tries[Array.isArray(x) ? x[0] : x.id])), back);
    }
    speakHome(main, 'q');
  }
};

/* ================= Shadowing ================= */
function shadowHome(main, o) {
  main = T.root(main); o = o || {};
  const done = {}; Object.values(T.S.days).forEach(d => { (d.texts || []).forEach(id => { done[id] = 1; }); });
  const dom = T.set().domain || '', list = T.byDomain(T.modernTexts(), dom);
  const first = o.pick ? null : (T.textById[T.pickText()] || list[0] || null);
  const sh = T.setupShell(main, { title: 'shadowing', line: T.domName(dom) + (first ? ' · ' + first.title.toLowerCase() : ' · pick a text'), open: !!o.pick || !!o.open, onToggle: v => { o.open = v; },
    body: '<p class="kicker">topics</p><div id="domh">' + T.domainSeg() + '</div><p class="kicker">texts</p><div class="list" id="texts">' + list.map((t, i) => '<button type="button" class="li tile" data-i="' + i + '"><span class="tx"><b>' + esc(t.title) + '</b> <span class="small muted">' + esc(t.era) + '</span><br><span class="small muted">' + esc(t.ru) + '</span></span>' +
      (T.getResult(t.id) != null ? T.pctHTML(T.getResult(t.id)) : done[t.id] ? '<span class="tag o">done</span>' : '') + '</button>').join('') + '</div>' });
  T.onDomain($('#domh', main), () => shadowHome(main, { open: true }));
  $('#texts', main).addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; sh.setOpen(false); sh.setLine(T.domName(dom) + ' · ' + list[+b.dataset.i].title.toLowerCase()); shadowText(sh.host, list[+b.dataset.i]); window.scrollTo(0, 0); });
  if (first) shadowText(sh.host, first);
}
function markText(id) { const d = T.day(); d.texts = d.texts || []; if (d.texts.indexOf(id) < 0) { d.texts.push(id); T.log('shadow'); } }

function shadowText(main, t, mode) {
  mode = mode || 'sh';
  const back = { label: t.title, go: () => shadowText(main, t, 'qs') };
  main.innerHTML = '<div class="row headrow"><button class="lnk back" id="back" type="button">← all texts</button><p class="kicker">shadowing · ' + esc(t.era) + '</p></div>' +
    T.hero({ title: esc(t.title) }) + '<p class="muted small">' + esc(t.ru) + '</p>' +
    '<div class="tabs" role="tablist">' + [['sh', 'Shadowing'], ['rt', 'Retell'], ['qs', 'Discuss']].map(x => '<button role="tab" data-m="' + x[0] + '" aria-selected="' + (x[0] === mode) + '">' + x[1] + '</button>').join('') + '</div><div id="body"></div>';
  $('#back', main).addEventListener('click', () => { T.stopSpeak(); T.dictStop(); shadowHome(T.root(main), { pick: true }); window.scrollTo(0, 0); });
  main.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) shadowText(main, t, b.dataset.m); });
  const body = $('#body', main);
  if (mode === 'sh') {
    let rate = 1; const tried = new Set(), scs = {}; let hide = true, saved = false;
    body.innerHTML = '<div class="row" style="margin-bottom:12px"><button class="btn" id="all" type="button">' + T.icon.play + ' play all</button><div class="seg" id="rate">' + [0.8, 0.9, 1].map(r => '<button type="button" data-r="' + r + '" aria-pressed="' + (r === rate) + '">' + r + '×</button>').join('') + '</div><button class="btn ghost sm" id="stop" type="button">' + T.icon.stop.replace('viewBox', 'width="16" height="16" viewBox') + ' stop</button></div>' +
      '<div class="row" style="margin-bottom:6px"><div class="seg" id="vis"><button type="button" data-v="hide" aria-pressed="true">text hidden</button><button type="button" data-v="show" aria-pressed="false">show text</button></div>' + T.deferBtn('listen') + T.deferBtn('speak') + '</div>' +
      '<p class="small muted" id="stg" style="margin:0 0 10px"></p>' +
      '<div id="sents">' + t.s.map((s, i) => '<div class="sent" data-i="' + i + '"><p class="en" data-en style="margin:0 0 8px" hidden>' + esc(s) + '</p><div class="row"><button class="btn ghost sm" type="button" data-play="' + i + '" aria-label="listen">' + T.icon.play + '</button><button class="btn sm" type="button" data-try="' + i + '">repeat</button><span class="small muted" data-sc="' + i + '"></span></div><div data-host="' + i + '"></div></div>').join('') + '</div>';
    $('#rate', body).addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; rate = +b.dataset.r; T.$$('#rate button', body).forEach(x => x.setAttribute('aria-pressed', x === b)); });
    const stg = $('#stg', body);
    const stage = () => { stg.textContent = hide ? '1 listen with the text hidden, 2 mumble along quietly, then 3 show the text and shadow, 4 hide it and shadow again.' : 'Now shadow with the text. Then hide it and shadow once more.'; };
    stage();
    $('#vis', body).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; hide = b.dataset.v === 'hide'; T.$$('#vis button', body).forEach(x => x.setAttribute('aria-pressed', x === b)); T.$$('[data-en]', body).forEach(x => { x.hidden = hide; }); stage(); });
    $('#all', body).addEventListener('click', () => T.speak(t.s.join(' '), { rate }));
    $('#stop', body).addEventListener('click', () => T.stopSpeak());
    const dsh = { id: 'shadow:' + t.id, view: 'shadow', ref: { text: t.id, mode: 'sh' }, title: 'Shadowing: ' + t.title, then: () => { shadowHome(T.root(main)); window.scrollTo(0, 0); } };
    T.deferBind(body, 'listen', dsh); T.deferBind(body, 'speak', dsh);
    let open = -1, box = null;
    body.addEventListener('click', async e => {
      const p = e.target.closest('[data-play]'); if (p) { T.speak(t.s[+p.dataset.play], { rate }); return; }
      const tr = e.target.closest('[data-try]'); if (tr) { openTry(+tr.dataset.try); return; }
      const ck = e.target.closest('[data-check]'); if (ck) check();
    });
    function openTry(i) {
      if (box) box.stop();
      T.$$('.sent', body).forEach(s => s.classList.toggle('cur', +s.dataset.i === i));
      T.$$('[data-host]', body).forEach(h => { h.innerHTML = ''; });
      open = i; const host = $('[data-host="' + i + '"]', body);
      box = T.answerBox(host, { placeholder: 'say it aloud', onEnter: check, autofocus: false });
      const r = document.createElement('div'); r.className = 'row'; r.style.marginTop = '8px'; r.innerHTML = '<button class="btn sm" type="button" data-check>compare</button><div data-out style="flex-basis:100%"></div>'; host.appendChild(r);
      T.speak(t.s[i], { rate });
    }
    async function check() {
      if (open < 0 || !box) return; await box.stop();
      const text = box.text; if (!text) { box.focus(); return; }
      const sc = Math.round(T.similarity(text, t.s[open]) * 100), out = $('[data-host="' + open + '"] [data-out]', body);
      out.innerHTML = '<div class="verdict ' + (sc >= 90 ? 'good">✓ ' : sc >= 70 ? 'mid">≈ ' : 'bad">') + sc + '% match</div><p class="answer">' + T.diffHTML(text, t.s[open]) + '</p>';
      $('[data-sc="' + open + '"]', body).textContent = sc + '%';
      tried.add(open); scs[open] = sc;
      if (tried.size >= Math.min(4, t.s.length)) { markText(t.id); T.undefer('shadow:' + t.id); if (!saved) { saved = true; const v = Object.keys(scs).map(k => scs[k]); T.setResult(t.id, v.reduce((a, c) => a + c, 0) / v.length); } }
      const next = open + 1;
      if (next < t.s.length) { const b = document.createElement('button'); b.className = 'btn sm'; b.type = 'button'; b.textContent = 'next'; b.addEventListener('click', () => openTry(next)); out.appendChild(b); }
      else { const b = document.createElement('button'); b.className = 'btn sm'; b.type = 'button'; b.textContent = 'go to retell'; b.addEventListener('click', () => shadowText(main, t, 'rt')); out.appendChild(b); }
    }
  } else if (mode === 'rt') {
    body.innerHTML = '<p class="kicker">key words</p><div class="chips" style="margin-bottom:14px">' + t.keys.map(k => '<span class="tag o" style="font-size:var(--fs-1)">' + esc(k) + '</span>').join('') + '</div>' +
      '<div class="stage"><div id="sb"></div><div class="row" style="margin-top:14px"><button class="btn" id="done" type="button">done, feedback</button><button class="btn ghost" id="peek" type="button">peek at text</button></div><p class="answer" id="orig" hidden style="margin-top:12px"></p></div><div id="res"></div>';
    const sb = T.speakBox($('#sb', body), { limit: 120, big: true, defer: { id: 'retell:' + t.id, view: 'shadow', ref: { text: t.id, mode: 'rt' }, title: 'Retell: ' + t.title, then: () => { shadowHome(T.root(main)); window.scrollTo(0, 0); } } });
    $('#peek', body).addEventListener('click', () => { const o = $('#orig', body); o.hidden = !o.hidden; o.textContent = t.s.join(' '); });
    let fin = false;
    $('#done', body).addEventListener('click', async () => {
      if (fin) return; await sb.stop();
      const text = sb.text, sec = Math.max(1, sb.seconds), words = T.words(text), wpm = sec >= 10 ? Math.round(words / (sec / 60)) : null;
      if (words < 3) { T.toast('Say at least a couple of sentences.'); return; }
      fin = true;
      const a = T.addAttempt({ kind: 'speak', sub: 'retell', task: t.id, title: 'Retell: ' + t.title, text: text.slice(0, 4000), sec, words, wpm });
      T.log('speak'); T.log('words', words); markText(t.id); T.undefer('retell:' + t.id);
      T.feedbackFlow($('#res', body), { mode: 'speak', task: 'Retell the text "' + t.title + '" in your own words, using the key words: ' + t.keys.join(', ') + '. Check the content too. The original text: ' + t.s.join(' '), text, sec, words, wpm }, { onResult: fb => { a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); const sv = Object.keys(fb.scores || {}).map(k => fb.scores[k]).filter(v => typeof v === 'number'); if (sv.length) { const v = sv.reduce((x, y) => x + y, 0) / sv.length * 10; T.setResult(t.id, v); $('#res', body).insertAdjacentHTML('beforebegin', '<div class="row" style="margin:14px 0 0"><span class="muted">retell</span>' + T.pctHTML(v) + '</div>'); } }, onShadow: shadowModal });
    });
  } else {
    body.innerHTML = '<div class="list">' + t.qs.map((q, i) => '<button type="button" class="li tile" data-q="' + i + '" style="background:none;border-bottom:1px solid var(--line)"><span class="tx en">' + esc(q) + '</span><span class="tag r">60 sec</span></button>').join('') + '</div>';
    body.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) T.speakTask(main, { kind: 'q', id: t.id + '-q' + b.dataset.q, label: 'Discuss · ' + t.title, prompt: t.qs[+b.dataset.q], limit: 60, ctx: 'Context: the learner has just studied a short text about ' + t.title + '.' }, back); });
  }
}
/* ================= Echo: listen and repeat, one sentence at a time ================= */
const ECHO_FUNC = /^(the|a|an|and|or|but|of|in|on|at|to|for|from|by|with|is|are|was|were|be|been|it|its|that|this|these|those|as|not|have|has|had|will|would|can|could|they|their|there|which|who|than|then|also)$/i;
/* the hint for the recogniser: the harder words of the sentence, not the whole sentence (a full sentence would make Whisper "hear" it even when it was said wrong) */
const echoHint = s => { const w = (String(s).match(/[A-Za-z][A-Za-z'’-]{3,}/g) || []).filter(x => !ECHO_FUNC.test(x)); return w.length ? 'Vocabulary: ' + w.join(', ') + '.' : ''; };
async function echoSource(intent) {
  /* today's article first; if there is none (offline), the modern short texts */
  try {
    if (T.loadReading && !(intent && intent.fixed)) {
      const L = await T.loadReading(); const p = L.items.length ? await T.pickReading(L) : null;
      if (p && p.a) { const it = await T.getArticle(p.a.id); const s = it && T.articleSentences(it, 10); if (s && s.length >= 3) return { id: 'art-' + p.a.id, title: p.a.title, s }; }
    }
  } catch (e) { /* fall back */ }
  const t = (intent && T.textById[intent.text]) || T.textById[T.pickText()] || T.modernTexts()[0];
  return t ? { id: t.id, title: t.title, s: t.s.slice(0, 10) } : null;
}
function echoView(main, intent) {
  main.innerHTML = '<div id="hd"></div><div id="echo"><p class="muted">Loading…</p></div>';
  $('#hd', main).innerHTML = T.hero({ title: 'echo' });
  const box = $('#echo', main);
  echoSource(intent).then(src => {
    if (!main.isConnected) return;
    if (!src) { box.innerHTML = '<div class="note r">No text to repeat yet.</div>'; return; }
    let i = 0; const scs = []; let logged = false;
    const can = T.canDictate && T.canDictate();
    function show() {
      const s = src.s[i];
      if (T.speech && T.speech.setHint) T.speech.setHint(echoHint(s));
      box.innerHTML = '<p class="small muted echo-help">Послушай фразу и повтори её вслух. Потом смотри на процент.</p>' +
        '<p class="kicker echo-n">' + (i + 1) + ' / ' + src.s.length + ' · ' + esc(src.title.toLowerCase()) + '</p>' +
        '<p class="disp echo-s" lang="en">' + esc(s) + '</p>' +
        '<div class="row echo-act"><button type="button" class="btn red big" id="ls">' + T.icon.play + ' listen</button>' +
        (can ? '<button type="button" class="btn big" id="rp">' + T.icon.mic + ' repeat</button>' : '') + '</div>' +
        '<p class="hint st" id="st" role="status"></p><div id="res"></div>';
      const ls = $('#ls', box), rp = $('#rp', box), st = $('#st', box), res = $('#res', box);
      ls.addEventListener('click', () => T.speak(s, { rate: 0.95 }));
      if (!rp) { res.innerHTML = '<p class="muted small">Микрофон недоступен: можно просто повторять за диктором.</p>' + nextBtn(); bindNext(); return; }
      const target = {
        partial() {},
        final(t) { text += String(t); },
        state(sv, reason) {
          const on = sv === 'listening' || sv === 'starting';
          rp.innerHTML = (on ? T.icon.stop + ' stop' : T.icon.mic + ' repeat'); rp.classList.toggle('on', on);
          st.textContent = sv === 'starting' ? 'Starting the microphone…' : sv === 'listening' ? 'Speak. Tap stop when done.' : sv === 'finishing' ? 'Processing…' : '';
          if (sv === 'idle') { if (reason && T.sttError && !/switched/.test(reason)) st.textContent = T.sttError(reason); if (text.trim()) done(text.trim()); }
        },
        error(c) { st.textContent = T.sttError ? T.sttError(c) : 'Could not start the microphone.'; }
      };
      let text = '', finished = false;
      function done(t) {
        if (finished) return; finished = true;
        const sc = Math.round(T.similarity(t, s) * 100); scs[i] = sc;
        res.innerHTML = '<div class="row echo-score"><span class="disp">' + sc + '%</span><span class="muted small">' + (sc >= 90 ? 'great' : sc >= 70 ? 'close' : 'try again') + '</span></div><p class="answer" lang="en">' + T.diffHTML(t, s) + '</p>' +
          '<div class="row"><button type="button" class="btn ghost" id="again">again</button>' + nextBtn() + '</div>';
        $('#again', res).addEventListener('click', show); bindNext();
        const n = scs.filter(x => x != null).length;
        if (n >= 3 && !logged) { logged = true; T.log('shadow'); markText(src.id); }
        if (n >= 3) T.setResult(src.id, scs.filter(x => x != null).reduce((a, c) => a + c, 0) / n);
      }
      rp.addEventListener('click', () => { text = ''; finished = false; T.dictToggle(target); });
    }
    const nextBtn = () => '<button type="button" class="btn" id="nx">' + (i + 1 < src.s.length ? 'next' : 'finish') + '</button>';
    function bindNext() {
      const nx = $('#nx', box); if (!nx) return;
      nx.addEventListener('click', () => {
        T.stopSpeak(); T.dictStop();
        if (i + 1 < src.s.length) { i++; show(); window.scrollTo(0, 0); return; }
        const v = scs.filter(x => x != null), avg = v.length ? Math.round(v.reduce((a, c) => a + c, 0) / v.length) : 0;
        box.innerHTML = '<p class="disp echo-avg">' + avg + '%</p><p class="muted">average match</p><div class="row"><button type="button" class="btn" id="re">once more</button><a class="btn ghost" href="#today">today</a></div>';
        $('#re', box).addEventListener('click', () => { i = 0; scs.length = 0; show(); });
      });
    }
    show();
  });
}
T.views.shadow = {
  render(main) {
    const it = T.takeIntent();
    /* old deferred items open the retell / discuss tabs of a text */
    if (it.text && (it.mode === 'rt' || it.mode === 'qs')) { const t = T.textById[it.text]; if (t) return shadowText(main, t, it.mode); }
    echoView(main, it);
  },
  leave() { T.stopSpeak(); T.dictStop(); if (T.speech && T.speech.setHint) T.speech.setHint(''); }
};
/* the text for today's plan: a fresh one, political or everyday by the focus setting, stable for the whole day */
T.pickText = function () { const done = {}; Object.values(T.S.days).forEach(d => (d.texts || []).forEach(id => { done[id] = 1; })); return T.pickFresh(T.modernTexts(), t => done[t.id], 1).id; };
})();
