/* Speaking: timed tasks with feedback, 4/3/2 fluency sprint and echo. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const KIND = { uni: 'University · 60 sec', q: 'Question · 45 sec', long: 'Long turn · 2 min', debate: 'Debate · 90 sec', sprint: '4/3/2 Sprint' };
const PH_CATS = { uni: ['st', 'ev', 'hd', 'cn'], q: ['op', 'ev', 'bt', 'cn'], long: ['st', 'ce', 'ev', 'cn'], debate: ['ag', 'cc', 'ev', 'cn'] };
/* everyday topics get conversational phrases: stories, reactions, conversation glue */
const PH_G = { q: ['op', 'fi', 'ex', 'fe'], long: ['ex', 'fi', 'fe', 'cn'], debate: ['ag', 'cc', 'fi', 'cn'] };

function phrasesFor(task) {
  let ids = (task.ph || []).filter(id => T.phraseById[id]);
  if (ids.length < 4) ((task.g ? PH_G : PH_CATS)[task.kind] || PH_CATS.q).forEach(cat => { const opts = (T.phrases || []).filter(p => p[1] === cat && ids.indexOf(p[0]) < 0); if (opts.length && ids.length < 4) ids.push(T.pick(opts)[0]); });
  return ids.map(id => T.phraseById[id]);
}
const SHORT = 'Say at least a couple of sentences.', TIME = 'Time is up.';
const keepFb = (a, fb) => { a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); };
const points = list => list ? '<ul class="points">' + list.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '';
const sampleHTML = (text, more) => '<section><h2 class="disp">Sample</h2><div class="better" lang="en">' + esc(text) + '</div><div class="row links">' + T.sayBtn(text, 'listen') + (more ? '<button class="lnk" type="button" data-copy>Copy</button><button class="lnk" type="button" data-aloud>Read aloud</button>' : '') + '</div></section>';

/* ================= one speaking task ================= */
/* v3 task cycle (Ellis 2009, Bygate 2001, noticing the gap): prepare, speak, sample, repeat.
   The question with the phrases to use and the microphone share one sheet; the sample, the second try and the comparison are the next sheets.
   The sample offline is a set of ready-made blocks (chunks) with examples; with the AI it is also a stronger version of the answer.
   The second attempt has a goal (use two blocks, fewer pauses, faster), and the numbers of both attempts are compared.
   task: {kind, id, label, prompt, points, pro, con, ph, limit, prep, ctx}; back: {label, go, next: {label, go}}; said: {text, sec}, an answer that was left halfway */
const STEPS = ['prepare', 'speak', 'sample', 'repeat', 'done'];
const PREP = { q: 30, debate: 45, long: 60, uni: 45 };
const NOTES = off => '<input type="text" id="notes" placeholder="Keywords for your plan" aria-label="Notes" autocomplete="off" spellcheck="false"' + (off ? ' hidden' : '') + '>';
T.speakTask = function (main, task, back, said) {
  const prev = T.attemptsList('speak').filter(a => a.task === task.id), last = prev[prev.length - 1], nxt = back.next || back;
  const targets = task.interpret ? [] : phrasesFor(task).slice(0, 3).map(p => ({ en: p[2], ru: p[3], ex: p[4] }));
  const dinfo = { id: 'task:' + task.id, view: 'speak', ref: { task }, title: String(task.label ? task.label + ': ' : '') + String(task.prompt).slice(0, 110), then: () => back.go() };
  const head = T.runOn(main, 'speaking', back), stage = head.stage, step = i => head.at(STEPS[i], i / 4);
  const ask = '<div class="khead"><p class="kicker">' + esc(task.label || KIND[task.kind] || '') + (prev.length ? ' · attempt ' + (prev.length + 1) : '') + '</p>' + (task.interpret ? '' : T.sayIcon(task.prompt)) + '</div>' + T.prompt(task.prompt, task.interpret);
  /* two phrases to hold in mind for the first try; the third one comes with the sample */
  const use = targets.length ? '<div class="use"><p class="kicker">Try to use</p>' + T.bits(targets.slice(0, 2)) + '</div>' : '', tick = box => v => T.bitsTick($('.bits', box), targets, v);
  const save = (x, rep) => {
    const p = x.pauses;
    T.log(rep ? 'speak2' : 'speak'); T.log('words', x.words);
    return T.addAttempt(Object.assign({ kind: 'speak', sub: task.kind, task: task.id, title: String(task.prompt).slice(0, 160), text: x.text.slice(0, 4000), sec: x.sec, words: x.words, wpm: x.wpm, pz: p ? p.n : null, pzs: p ? Math.round(p.sec * 10) / 10 : null, side }, rep ? { rep } : null));
  };
  /* the answer is read when the last words are recognised; a second tap in that time does nothing */
  const taken = (box, then) => { let fin = false; return async () => {
    if (fin || !await T.halt(box)) return;
    const x = T.measure(box); if (x.words < 3) { T.toast(SHORT); return; }
    fin = true; T.unsaid = null; T.undefer(dinfo.id); then(x);
  }; };
  const unsaid = box => { T.unsaid = () => { const x = T.measure(box); return x.words < 5 ? null : { view: 'speak', intent: { task, said: { text: x.text, sec: x.sec } } }; }; };
  let side = '', sheet, x1, a1, better = '';

  /* 1. preparation: time to plan, keywords only, the blocks to use */
  /* the time is for thinking: the field for keywords comes on request; at a keyboard a long turn has it at once */
  let left = task.prep || PREP[task.kind] || 30; const byTap = left < 60 || T.finger();
  step(0);
  sheet = T.swap(stage, '<div class="stage task">' + ask + points(task.points) +
    (task.pro ? '<div class="seg" id="side"><button type="button" data-s="for" aria-pressed="false">For</button><button type="button" data-s="against" aria-pressed="false">Against</button></div>' : '') + use +
    NOTES(byTap) +
    '<div class="row pace pin" id="acts"><b class="timerbig" id="pt">' + T.fmtTime(left) + '</b><button class="btn" id="skip" type="button">Start speaking</button><div class="row links">' + (byTap ? '<button class="lnk" id="plan" type="button">Write a plan</button>' : '') + T.deferBtn('speak') + '</div></div></div>');
  const iv = setInterval(() => { const el = $('#pt', sheet); if (!el || !el.isConnected) return clearInterval(iv); el.textContent = T.fmtTime(Math.max(0, --left)); if (left <= 0) { T.toast(TIME); speak(); } }, 1000);
  $('#skip', sheet).addEventListener('click', () => speak(true));
  T.deferBind(sheet, 'speak', dinfo);
  const plan = $('#plan', sheet); if (plan) plan.addEventListener('click', () => { const go = T.flow(sheet), f = $('#notes', sheet); f.hidden = false; plan.remove(); go(); f.focus({ preventScroll: true }); T.see(sheet); });
  if (task.pro) $('#side', sheet).addEventListener('click', e => {
    const b = e.target.closest('[data-s]'), was = $('.args', sheet); if (!b || side === b.dataset.s) return;
    const go = T.flow(sheet, { out: was }); side = b.dataset.s; if (was) was.remove();
    T.$$('#side button', sheet).forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#side', sheet).insertAdjacentHTML('afterend', '<div class="args">' + points(side === 'for' ? task.pro : task.con) + '</div>'); go();
  });

  /* 2. speaking: the same sheet, the microphone in place of the plan; pressed by hand, it listens at once */
  function speak(now) {
    clearInterval(iv); step(1);
    const notes = $('#notes', sheet).value.trim(), go = said ? () => {} : T.flow(sheet);
    T.$$('#notes,#acts', sheet).forEach(e => e.remove());
    sheet.insertAdjacentHTML('beforeend', (notes ? '<p class="mine">' + esc(notes) + '</p>' : '') + '<div id="sb"></div><div class="row" id="acts"><button class="btn" id="done" type="button">Done</button></div>');
    const box = T.speakBox($('#sb', sheet), { defer: dinfo, limit: task.limit, again: true, had: said, onInput: tick(sheet), onLimit: () => { T.toast(TIME); T.aim($('#done', sheet)); } });
    unsaid(box); $('#done', sheet).addEventListener('click', taken(box, sample));
    const see = () => T.see($('#acts', sheet)); go(); if (said) setTimeout(see, 500); else see(); if (now) box.start();
  }

  /* 3. the sample: blocks with examples (offline) and the AI's stronger version */
  function sample(x) {
    x1 = x; a1 = save(x); if (/^unit-\w+-t$/.test(task.id)) T.log('utask'); if (task.kind === 'debate') T.log('debate');
    step(2);
    sheet = T.swap(stage, '<div class="stage task"><p class="kicker">' + esc(task.prompt) + '</p>' + T.fluStats(x, last && last.wpm ? last : null) + '<div id="fb"></div>' +
      (task.model ? sampleHTML(task.model) : '') + (targets.length ? '<section><h2 class="disp">Phrases</h2><div id="chl">' + T.bits(targets, x.text, true) + '</div></section>' : '') +
      '<div class="row" id="acts"><button class="btn" id="again2" type="button">Repeat</button></div><div class="row links"><button class="lnk" id="other" type="button">' + esc(nxt.label) + '</button></div></div>');
    $('#again2', sheet).addEventListener('click', retry); $('#other', sheet).addEventListener('click', () => nxt.go());
    const fb = $('#fb', sheet), o = { mode: 'speak', task: task.prompt + (side ? ' (the learner argues ' + side + ' the motion)' : '') + (task.ctx ? '\n' + task.ctx : ''), text: x.text, sec: x.sec, words: x.words, wpm: x.wpm };
    const ai = () => T.feedbackFlow(fb, o, { label: 'Reading your answer…', hintFirst: true, holdBetter: true, onShadow: aloud, onResult: r => {
      better = r.better || ''; keepFb(a1, r);
      (r.phrases || []).slice(0, 2).forEach(p => { if (!targets.some(t => T.same(t.en, p.en))) targets.push({ en: p.en, ru: p.ru, ex: '' }); });
    } });
    if (T.aiReady() && T.set().autoCheck) ai();
    else if (T.aiReady()) { fb.innerHTML = '<button class="btn ghost" type="button">Get feedback</button>'; fb.firstChild.addEventListener('click', ai); }
    else if (!T.inClaude) fb.innerHTML = '<p class="small muted"><a href="#ai">Connect AI</a></p>';
  }

  /* 4. the same task again, with a goal */
  function retry() {
    step(3); T.stopSpeak();
    sheet = T.swap(stage, '<div class="stage task">' + ask + '<p class="kicker">Goal: ' + [targets.length ? 'two of these phrases' : 'closer to the sample', x1.wpm ? 'more than ' + x1.wpm + ' words a minute' : ''].filter(Boolean).join(', ') + '</p>' + (targets.length ? T.bits(targets) : '') +
      '<div id="sb2"></div><div class="row" id="acts"><button class="btn" id="done2" type="button">Done</button></div></div>');
    const box = T.speakBox($('#sb2', sheet), { defer: dinfo, limit: task.limit, again: true, onInput: tick(sheet), onLimit: () => T.toast(TIME) });
    unsaid(box); $('#done2', sheet).addEventListener('click', taken(box, compare));
  }
  function compare(x) {
    const a2 = save(x, 2), gain = x1.wpm && x.wpm ? Math.round((x.wpm - x1.wpm) / x1.wpm * 100) : 0, n = targets.filter(t => T.chunkUsed(x.text, t.en)).length;
    step(4);
    sheet = T.swap(stage, '<div class="stage task"><p class="kicker">Second try and first</p><h2 class="disp">' + (targets.length && n >= Math.min(2, targets.length) ? 'Goal reached' : gain > 0 ? 'Pace up ' + gain + '%' : 'Done') + '</h2>' + T.fluStats(x, x1) +
      (targets.length ? T.bits(targets, x.text) : '') + (better ? sampleHTML(better, true) : '') + '<div id="fb2"></div>' +
      '<div class="row" id="acts"><button class="btn" id="other2" type="button">' + esc(nxt.label) + '</button></div><div class="row links">' + (T.aiReady() ? '<button class="lnk" id="fbb2" type="button">Feedback on this try</button>' : '') + '<button class="lnk" id="again" type="button">Same topic again</button></div></div>');
    $('#other2', sheet).addEventListener('click', () => nxt.go()); $('#again', sheet).addEventListener('click', () => T.speakTask(main, task, back));
    sheet.addEventListener('click', e => { if (e.target.closest('[data-copy]')) T.copyText(better); if (e.target.closest('[data-aloud]')) aloud(better); });
    const f = $('#fbb2', sheet);
    if (f) f.addEventListener('click', () => { f.remove(); T.feedbackFlow($('#fb2', sheet), { mode: 'speak', task: task.prompt, text: x.text, sec: x.sec, words: x.words, wpm: x.wpm }, { onShadow: aloud, onResult: r => keepFb(a2, r) }); });
  }
  if (said) speak();
};

function aloud(text) {
  T.modal('<h2 class="disp">Read it aloud</h2><div class="better" lang="en">' + esc(text) + '</div>' +
    '<div class="row">' + T.sayBtn(text, 'listen') + '<button class="btn ghost sm" type="button" data-say="' + esc(text) + '" data-rate="0.8">Slow</button><button class="btn ghost sm" type="button" data-close>Close</button></div>');
}

/* ================= 4/3/2 sprint ================= */
function sprintRun(main, topic, short, back) {
  const lims = short ? [120, 90, 60] : [240, 180, 120], rounds = [], head = T.runOn(main, 'speaking', back), stage = head.stage;
  const dinfo = { id: 'sprint:' + topic.id, view: 'speak', ref: { sprint: topic, short }, title: '4/3/2: ' + String(topic.prompt).slice(0, 110), then: () => back.go() };
  let r = 0;
  T.strandNow = 'flu'; /* fluency strand: the same familiar content, faster */
  round();
  function round(now) {
    head.at((r + 1) + ' / 3', r / 3);
    const sheet = T.swap(stage, '<div class="stage task"><p class="kicker">4/3/2 sprint · ' + ['tell it all', 'the same, faster', 'even faster'][r] + '</p>' + T.prompt(topic.prompt) + points(topic.points) +
      '<div id="sb"></div><div class="row" id="acts"><button class="btn" id="fin" type="button">Finish round</button></div></div>');
    let closing = false;
    const end = async () => {
      if (closing) return; closing = true; await box.stop();
      const x = T.measure(box); rounds.push(x); r++; if (r < 3) between(x); else results();
    };
    const box = T.speakBox($('#sb', sheet), { defer: dinfo, limit: lims[r], again: true, onLimit: end });
    $('#fin', sheet).addEventListener('click', end);
    if (now) box.start();
  }
  function between(x) {
    head.at(r + ' / 3', r / 3);
    const sheet = T.swap(stage, '<div class="stage task"><p class="kicker">Round ' + r + ' done</p>' + T.fluStats(x, rounds[r - 2]) + '<div class="row" id="acts"><button class="btn" id="nx" type="button">Start round ' + (r + 1) + ' · ' + T.fmtTime(lims[r]) + '</button></div></div>');
    $('#nx', sheet).addEventListener('click', () => round(true)); T.aim($('#nx', sheet));
  }
  function results() {
    const total = rounds.reduce((s, x) => s + x.words, 0), last = rounds[2], max = Math.max(1, ...rounds.map(x => x.wpm || 0));
    const a = T.addAttempt({ kind: 'speak', sub: 'sprint', task: topic.id, title: String(topic.prompt).slice(0, 160), text: last.text.slice(0, 4000), sec: last.sec, words: last.words, wpm: last.wpm || 0, rounds: rounds.map(x => ({ sec: x.sec, words: x.words, wpm: x.wpm || 0 })) });
    T.log('speak'); T.log('sprint'); T.log('words', total); T.undefer(dinfo.id);
    const gain = rounds[0].wpm ? Math.round(((last.wpm || 0) - rounds[0].wpm) / rounds[0].wpm * 100) : 0;
    head.at('done', 1);
    const sheet = T.swap(stage, '<div class="stage task"><p class="kicker">Words a minute, round by round</p><h2 class="disp">' + (gain > 0 ? 'Pace up ' + gain + '%' : 'Sprint done') + '</h2>' +
      '<div class="hbars">' + rounds.map((x, i) => '<div class="hbar"><span>' + T.fmtTime(lims[i]) + '</span><span class="tr"><i style="--p:' + ((x.wpm || 0) / max).toFixed(3) + '"></i></span><b>' + (x.wpm || '—') + '</b></div>').join('') + '</div>' +
      '<p class="muted small">' + total + ' words' + (rounds.every(x => x.pauses) ? ' · pauses ' + rounds.map(x => x.pauses.n).join(' → ') : '') + '</p><div id="fb"></div>' +
      '<div class="row" id="acts"><button class="btn" id="bk" type="button">' + esc(back.label) + '</button></div><div class="row links"><button class="lnk" id="fbb" type="button">Feedback on the last round</button></div></div>');
    $('#bk', sheet).addEventListener('click', () => back.go());
    $('#fbb', sheet).addEventListener('click', e => {
      e.currentTarget.remove();
      T.feedbackFlow($('#fb', sheet), { mode: 'speak', task: topic.prompt, text: last.text, sec: last.sec, words: last.words, wpm: last.wpm }, { onResult: fb => keepFb(a, fb), onShadow: aloud });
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
  ['u7', 'sum', 'Sum up in one minute the arguments for and against giving the vote to 16-year-olds.', ['where 16-year-olds already vote', 'two arguments for', 'two arguments against', 'your conclusion']],
  ['u8', 'sum', 'Summarise in one minute the arguments for and against compulsory voting.', ['what compulsory voting is', 'two arguments for', 'two arguments against', 'your conclusion']],
  ['u9', 'qa', 'After your talk on EU enlargement someone asks: "Isn\'t enlargement making the EU less effective?" Answer the question.', ['thank them and restate the question', 'your answer with one reason', 'admit one limit', 'finish with your main point']],
  ['u10', 'qa', 'After your presentation someone asks: "Why should we trust opinion polls at all?" Answer as the speaker.', ['restate the question', 'when polls are reliable', 'when they fail', 'your conclusion']]
];
const uniTask = x => ({ kind: 'uni', id: x[0], label: UNI_T[x[1]][0], prompt: x[2], points: x[3], ph: UNI_T[x[1]][1], limit: x[1] === 'qa' ? 45 : 60, prep: 45 });

/* ================= Speak home ================= */
const taskFrom = {
  q: x => ({ kind: 'q', g: T.isG(x), id: x[0], prompt: x[1], limit: 45 }),
  long: x => ({ kind: 'long', g: T.isG(x), id: x.id, label: 'Long turn · ' + x.title, prompt: x.prompt, points: x.points, ph: x.ph, limit: 120, prep: 60 }),
  debate: x => ({ kind: 'debate', g: T.isG(x), id: x.id, prompt: x.motion, pro: x.pro, con: x.con, limit: 90 }),
  uni: uniTask
};
const TABS = [['q', 'Questions'], ['long', 'Long turn'], ['debate', 'Debate'], ['uni', 'University'], ['sprint', '4/3/2 sprint'], ['hist', 'History']];
/* the topics of the sprint: long turns first, then questions of both kinds */
function sprintTopics(dom) {
  const q = T.questions.filter(x => !T.isG(x)).slice(0, 18).concat(T.questions.filter(T.isG).slice(0, 12));
  return T.byDomain(T.longTurns, dom).map(l => ({ id: 'sp-' + l.id, prompt: l.prompt, points: l.points })).concat(T.byDomain(q, dom).map(x => ({ id: 'sp-' + x[0], prompt: x[1] })));
}
let short = true;
const speakHome = (main, tab) => T.taskHome(main, {
  title: 'speaking', tabs: TABS, tab: tab || 'q', plain: ['uni', 'hist'], panes: { hist: history },
  items(tab, dom) {
    const src = { q: T.questions, long: T.longTurns, debate: T.debates }[tab], tries = {}, wt = tab === 'q' && T.weekTopic && T.weekTopic();
    T.attemptsList('speak').forEach(a => { tries[a.task] = (tries[a.task] || 0) + 1; });
    const list = tab === 'sprint' ? sprintTopics(dom) : (tab === 'uni' ? UNI : T.byDomain(src, dom)).map(taskFrom[tab]), first = wt ? t => T.onTopic(wt, t) : null;
    return {
      list: first ? list.filter(first).concat(list.filter(t => !first(t))) : list, first, done: t => tries[t.id], mark: t => tries[t.id] ? tries[t.id] + '×' : '',
      look: t => tab === 'long' ? '<b>' + esc(t.label.split(' · ')[1]) + '</b><br><span class="small muted">' + esc(t.prompt) + '</span>' : (tab === 'uni' ? '<span class="small muted">' + esc(t.label) + '</span><br>' : '') + esc(t.prompt)
    };
  },
  play(host, t, back, tab) { if (tab === 'sprint') sprintRun(host, t, short, back); else T.speakTask(host, t, back); },
  top: tab => tab === 'sprint' ? '<div class="seg"><button type="button" data-l="1" aria-pressed="' + short + '">2 / 1.5 / 1 min</button><button type="button" data-l="" aria-pressed="' + !short + '">4 / 3 / 2 min</button></div>' : '',
  tap(e) { const l = e.target.closest('[data-l]'); if (l) { short = !!l.dataset.l; T.$$('button', l.parentNode).forEach(x => x.setAttribute('aria-pressed', x === l)); } }
});
/* the last answers, spoken and written, with their feedback */
function history(pane) {
  const list = T.attemptsList().filter(a => a.kind === 'speak' || a.kind === 'write' || a.kind === 'talk').reverse().slice(0, 60);
  pane.innerHTML = '';
  if (!list.length) { pane.innerHTML = '<div class="empty">Nothing here yet.</div>'; return; }
  T.moreList(pane, list, a => '<button type="button" class="li tile" data-a="' + esc(a.id) + '"><span class="tx"><span class="en">' + esc(a.title || '') + '</span><br><span class="small muted">' + new Date(a.created).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' · ' + T.count(a.words || 0, 'word') + (a.wpm ? ' · ' + a.wpm + ' a minute' : '') + '</span></span>' + (a.level ? '<span class="when">' + esc(a.level) + '</span>' : '') + '</button>');
  pane.onclick = e => {
    const b = e.target.closest('[data-a]'), a = b && T.S.attempts[b.dataset.a]; if (!a) return;
    T.modal('<p class="kicker">' + new Date(a.created).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + '</p><h2 class="disp">' + esc(a.title || '') + '</h2><p class="answer">' + esc(a.text || '') + '</p><div id="mfb"></div><div class="row"><button class="btn ghost" data-close type="button">Close</button></div>', box => {
      if (a.fb) T.renderFeedback($('#mfb', box), T.cleanFeedback(a.fb), { original: a.text });
    });
  };
}
/* the section «speak» of the bottom bar: everything you do aloud, in the order of the menu, with what has been done today */
const DONE = { speak: ['speak'], aitalk: ['tutor'], talk: ['talk'], shadow: ['shadow'], interpret: ['interpret'], chunks: ['chunks', 'chunkmono'] };
T.views.speaking = {
  render(main) {
    const c = T.day().c;
    main.innerHTML = T.hero({ title: 'speak' }) + '<div class="list hub">' + T.navItems.filter(x => x[3] === 'speak').map(x => {
      const n = (DONE[x[0]] || []).reduce((a, k) => a + (c[k] || 0), 0);
      return '<a class="li tile" href="#' + x[0] + '"><span class="tx"><b>' + esc(x[1]) + '</b><br><span class="small muted" lang="ru">' + esc(x[2]) + '</span></span>' + (n ? '<span class="small muted when tnum">' + n + ' today</span>' : '') + '</a>';
    }).join('') + '</div>';
  }
};
T.views.speak = {
  render(main) {
    const it = T.takeIntent(), said = it.said, home = tab => T.back(() => speakHome(main, tab)), other = tab => ({ label: 'Another topic', go: () => home(tab) });
    if (it.task && it.task.prompt) {
      delete it.said; /* it is put back once */
      /* a question of the unit: the next one follows without the list */
      const unit = it.task.unit && T.unitById(it.task.unit), back = other(taskFrom[it.task.kind] ? it.task.kind : 'q');
      if (unit) back.next = { label: 'Next question', go: () => T.speakTask(main, T.unitQuestion(unit), back) };
      return T.speakTask(main, it.task, back, said);
    }
    if (it.uni) return T.speakTask(main, uniTask(UNI.find(u => u[0] === it.uni) || UNI[T.todayNum() % UNI.length]), other('uni'));
    if (it.sprint && it.sprint.prompt) return sprintRun(main, it.sprint, it.short !== false, other('sprint'));
    if (it.kind) {
      const tries = {}, id = x => Array.isArray(x) ? x[0] : x.id; T.attemptsList('speak').forEach(a => { tries[a.task] = 1; });
      const src = it.kind === 'q' ? T.questions : it.kind === 'long' ? T.longTurns : T.debates, wt = it.week && T.weekTopic && T.weekTopic(), onT = wt ? src.filter(x => T.onTopic(wt, x)) : [];
      return T.speakTask(main, taskFrom[it.kind](T.pickFresh(onT.some(x => !tries[id(x)]) ? onT : src, x => tries[id(x)])), other(it.kind));
    }
    speakHome(main, 'q');
  }
};

function markText(id) { const d = T.day(); d.texts = d.texts || []; if (d.texts.indexOf(id) < 0) { d.texts.push(id); T.log('shadow'); } }
/* ================= Echo: listen and repeat, one sentence at a time ================= */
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
  main.innerHTML = '<div class="shell">' + T.hero({ title: 'echo' }) + '<div id="echo"><p class="muted wait">Loading…</p></div></div>';
  const box = $('#echo', main);
  echoSource(intent).then(src => {
    if (!box.isConnected) return;
    if (!src) { box.innerHTML = '<div class="note r">No text to repeat yet.</div>'; return; }
    const n = src.s.length, can = T.canDictate && T.canDictate(), got = [], sum = () => got.filter(x => x != null), first = !Object.values(T.S.days).some(d => d.c && d.c.shadow); /* how it works is said until it has been done once */
    const head = T.run(box, '', finish), stage = head.stage; let i = 0, logged = false;
    show(); T.rise(box, 8);

    /* one sentence: listen, repeat, see how close it was. now: the sentence follows another one and is read out at once */
    function show(now) {
      const s = src.s[i]; let text = '', over = false, asked = false; /* asked = the learner has tapped repeat at least once */
      if (T.speech && T.speech.setHint) T.speech.setHint(false); /* no hint: it could make the recogniser hear a word that was said wrong */
      head.at((i + 1) + ' / ' + n, i / n);
      const sheet = T.swap(stage, '<div class="stage task"><p class="kicker echo-n">' + esc(src.title) + '</p>' + (i || !first && can ? '' : '<p class="echo-help">' + (can ? 'Послушай фразу и повтори её вслух. Потом смотри на процент.' : 'Микрофон недоступен: можно просто повторять за диктором.') + '</p>') +
        T.prompt(s) + '<p class="hint st" id="st" role="status"></p>' +
        '<div class="row pin ' + (can ? 'talk' : 'pair') + '" id="acts"><button type="button" class="btn" id="ls">' + T.icon.play + ' Listen</button>' + (can ? '<button type="button" class="mic sm" id="rp" aria-label="Repeat">' + T.icon.mic + '</button>' : '<button type="button" class="btn ghost" id="nx">' + (i + 1 < n ? 'Next' : 'Finish') + '</button>') + '</div><div id="out"></div></div>');
      const [ls, rp, st, out] = ['#ls', '#rp', '#st', '#out'].map(q => $(q, sheet));
      /* heard once, the main thing to do is to repeat: only the microphone keeps its colour */
      const listen = () => { T.speak(s, { rate: .95 }); if (rp) ls.classList.add('ghost'); };
      ls.addEventListener('click', listen); if (now && T.canSpeak() && T.set().autoSpeak !== false) listen();
      if (!rp) { $('#nx', sheet).addEventListener('click', next); return; }
      const target = {
        partial() {},
        final(t) { text += String(t); },
        state(sv, reason) {
          const on = sv === 'listening' || sv === 'starting';
          rp.innerHTML = on ? T.icon.stop : T.icon.mic; rp.setAttribute('aria-label', on ? 'Stop' : 'Repeat'); rp.classList.toggle('on', on); if (on) ls.classList.add('ghost');
          st.textContent = sv === 'starting' ? 'Starting the microphone…' : sv === 'listening' ? 'Speak. Tap stop when done.' : sv === 'finishing' ? 'Processing…' : '';
          if (sv !== 'idle') return;
          if (reason && T.sttError && !/switched/.test(reason)) st.textContent = T.sttError(reason);
          if (text.trim()) score(text.trim()); else if (asked && !over) silence();
        },
        error(c) { st.textContent = T.sttError ? T.sttError(c) : 'Could not start the microphone.'; }
      };
      rp.addEventListener('click', () => { if (!T.dictActiveFor(target)) { text = ''; asked = true; } T.dictToggle(target); });
      function silence() {
        if (!st.textContent) st.textContent = 'Nothing was heard. Try again or go on.';
        const kept = T.dictKept(target), go = T.flow(sheet);
        out.innerHTML = '<div class="row links">' + (kept ? '<button type="button" class="lnk" data-rerun>Try again</button>' : '') + '<button type="button" class="lnk" id="nx">' + (i + 1 < n ? 'Next' : 'Finish') + '</button></div>';
        if (kept) $('[data-rerun]', out).addEventListener('click', () => T.dictRetry(target));
        $('#nx', out).addEventListener('click', next); go();
      }
      function score(t) {
        if (over) return; over = true; head.begun();
        const pc = Math.round(T.similarity(t, s) * 100), go = T.flow(sheet); got[i] = pc;
        $('#acts', sheet).hidden = true; st.textContent = '';
        out.innerHTML = '<div class="verdict echo-score ' + (pc >= 90 ? 'hi' : '') + '"><b class="disp">' + pc + '%</b><span class="small muted">' + (pc >= 90 ? 'Great' : pc >= 70 ? 'Close' : 'Not quite') + '</span>' + T.sayIcon(s) + '</div><p class="answer" lang="en">' + T.diffHTML(t, s) + '</p>' +
          '<div class="row links"><button type="button" class="lnk" id="again">Say it again</button></div>' + T.nextRow(i + 1 < n ? 'Next' : 'Finish');
        go(); T.see(out); T.aim($('#nx', out));
        $('#again', out).addEventListener('click', () => show()); $('#nx', out).addEventListener('click', next);
        const all = sum();
        if (all.length >= 3) { if (!logged) { logged = true; T.log('shadow'); markText(src.id); } T.setResult(src.id, all.reduce((a, c) => a + c, 0) / all.length); }
      }
    }
    function next() { T.stopSpeak(); T.dictStop(); if (i + 1 >= n) return finish(); i++; show(true); }
    function finish() {
      const all = sum(), avg = all.length ? Math.round(all.reduce((a, c) => a + c, 0) / all.length) : null;
      T.stopSpeak(); T.dictStop();
      T.lastSheet(head, { big: avg == null ? 'done' : avg + '%', note: avg == null ? '' : 'average match, ' + all.length + ' of ' + n + ' sentences', acts: [['back to plan', '#today'], ['once more', () => { i = 0; got.length = 0; show(); }]] });
    }
  });
}
T.views.shadow = {
  render(main) { echoView(main, T.takeIntent()); },
  leave() { T.stopSpeak(); T.dictStop(); if (T.speech && T.speech.setHint) T.speech.setHint(''); }
};
/* the text for today's plan: a fresh one, political or everyday by the focus setting, stable for the whole day */
T.pickText = function () { const done = {}; Object.values(T.S.days).forEach(d => (d.texts || []).forEach(id => { done[id] = 1; })); return T.pickFresh(T.modernTexts(), t => done[t.id], 1).id; };
})();
