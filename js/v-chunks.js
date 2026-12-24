/* Chunks (v3): ready-made blocks of speech, learned whole (Boers et al. 2006; Wray 2002).
   Three drills take turns in one session (interleaving): build the phrase from its words, say the whole phrase from the Russian, and finish a phrase from its start.
   Then a short monologue where three given blocks must be used; the app finds them in what you said, offline.
   Phrases: data/phrases*.js ([id, category, english, russian, example]). */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const GROUPS = [['disc', 'seminar'], ['talk', 'everyday'], ['media', 'news']];
const MONO = { pol: ['op', 'ev', 'cc', 'cn', 'hd', 'st'], g: ['op', 'fi', 'ex', 'fe', 'ad'] };
const coreOf = p => T.chunkCore(p[2]);
const usable = p => { const n = T.words(coreOf(p)); return n >= 2 && n <= 9; };
const pool = grp => (T.phrases || []).filter(p => T.phraseGroup(p) === grp && usable(p));
const words = p => coreOf(p).split(/\s+/).filter(Boolean);

/* phrases you are learning come first: recalling them is the point; then new ones */
function pickSet(grp, n) {
  const all = pool(grp), mine = T.shuffle(all.filter(p => T.card('ph:' + p[0]) && !T.card('ph:' + p[0]).off)), rest = T.shuffle(all.filter(p => !T.card('ph:' + p[0])));
  return mine.slice(0, Math.ceil(n / 2)).concat(rest).concat(mine.slice(Math.ceil(n / 2))).slice(0, n);
}

function home(main, st) {
  main = T.root(main);
  st = st || { grp: T.set().focus === 'gen' ? 'talk' : 'disc', open: false };
  const cnt = g => pool(g).length, gname = () => GROUPS.find(g => g[0] === st.grp)[1];
  const sh = T.setupShell(main, { title: 'chunks', line: gname() + ' · 8 phrases', open: st.open, onToggle: v => { st.open = v; },
    body: '<p class="kicker">phrases</p><div class="chips" id="grp">' + GROUPS.map(g => '<button type="button" class="chip" data-g="' + g[0] + '" aria-pressed="' + (g[0] === st.grp) + '">' + esc(g[1]) + ' · ' + cnt(g[0]) + '</button>').join('') + '</div>' +
      '<p class="kicker">another drill</p><div><button class="btn ghost sm" id="mono" type="button">monologue with chunks</button></div>' });
  $('#grp', main).addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; st.grp = b.dataset.g; sh.setLine(gname() + ' · 8 phrases'); T.$$('#grp .chip', main).forEach(x => x.setAttribute('aria-pressed', String(x === b))); T.turn('soft', () => run(sh.host, pickSet(st.grp, 8), st)); });
  $('#mono', main).addEventListener('click', () => T.open(() => mono(main, null, st), { mono: true }));
  run(sh.host, pickSet(st.grp, 8), st);
}

function run(main, list, st) {
  if (!list.length) { if (main.id === 'run') { main.innerHTML = '<div class="empty">no phrases here yet</div>'; return; } T.toast('No phrases here yet.'); return home(T.root(main), st); }
  let i = 0; const res = [], head = T.run(main, main.id === 'run' ? '' : 'chunks', finish), stage = head.stage;
  show();

  function show() {
    if (i >= list.length) return finish();
    const p = list[i], w = words(p), fmt = i % 4 === 0 ? 'build' : i % 4 === 2 ? 'recall' : 'finish', target = coreOf(p);
    head.at((i + 1) + ' / ' + list.length, i / list.length);
    let h = '<div class="stage task"><p class="kicker">' + (fmt === 'build' ? 'put the words in order' : fmt === 'recall' ? 'say the whole phrase' : 'finish the phrase') + '</p><p class="prompt' + (fmt === 'build' && p[3].length > 40 ? ' tight' : '') + '">' + esc(p[3]) + '</p>';
    const cut = Math.max(1, Math.floor(w.length / 2)), start = w.slice(0, cut).join(' ');
    const order = fmt === 'build' && T.order(w);
    if (order) h += order.html;
    else if (fmt === 'recall') h += '<div id="ab"></div>';
    else h += '<p class="answer" lang="en" style="margin:0 0 6px"><b>' + esc(start) + '</b> …</p><div id="ab"></div>';
    h += '<div id="hint"></div><div class="row" id="acts">' + (order ? '<button class="btn ghost" id="rst" type="button">reset</button>' : '<button class="btn" id="chk" type="button">check</button>') + '<button class="btn ghost" id="skip" type="button">skip</button></div><div id="out"></div></div>';
    const sheet = T.swap(stage, h);
    let tries = 0, over = false, box = null; T.keyFn = null;
    /* the last word is the answer: there is nothing to press after it */
    if (order) order.on(sheet, () => check(false));
    else {
      box = T.answerBox($('#ab', stage), { placeholder: fmt === 'recall' ? 'type or say the whole phrase in english' : 'finish in english', onEnter: () => check(false) });
      $('#chk', stage).addEventListener('click', () => check(false));
    }
    $('#skip', stage).addEventListener('click', () => check(true));

    async function check(skip) {
      if (over) return;
      let said = '';
      if (order) said = order.text();
      else if (fmt === 'recall') {
        if (!await T.halt(box)) return; said = box.text || '';
        if (!said && !skip) { box.focus(); return; }
      } else {
        if (!await T.halt(box)) return; const t = box.text;
        if (!t && !skip) { box.focus(); return; }
        said = t ? start + ' ' + t.replace(new RegExp('^' + start.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*', 'i'), '') : '';
      }
      const ok = !skip && T.check(said, [target]).ok, grow = T.flow(sheet);
      if (!ok && !skip && tries === 0) {
        tries++;
        let hn;
        if (order) hn = order.hint(target);
        else { hn = T.hintFor(said, [target]); box.focus(); $('#chk', stage).textContent = 'check again'; }
        $('#hint', stage).innerHTML = T.hintHTML(hn);
        $('#skip', stage).textContent = 'show answer';
        grow(); T.see($('#acts', stage)); return;
      }
      over = true; head.begun(); if (box) box.lock(true); else order.shut(); $('#acts', stage).hidden = true; $('#hint', stage).innerHTML = '';
      res.push({ p, ok, hinted: ok && tries > 0 });
      const id = 'ph:' + p[0], has = T.card(id) && !T.card(id).off;
      /* the answer counts for spaced repetition: right with no hint on a due card = good, wrong = again */
      if (has) { if (ok && !tries && T.card(id).due <= T.todayNum()) T.grade(id, 3); else if (!ok) T.grade(id, 1); }
      $('#out', stage).innerHTML = T.verdict(ok && !tries ? 'good' : ok ? 'mid' : 'bad', ok && !tries ? '✓ correct' : ok ? '✓ correct on 2nd try' : skip ? 'answer' : '✗ not quite', p[4]) +
        (!ok && said ? '<p class="answer" lang="en">' + T.diffHTML(said, target) + '</p>' : '') +
        '<div class="better" lang="en">' + esc(p[2]) + '</div><p lang="en">' + esc(p[4]) + '</p>' +
        (has ? '' : '<div class="row links"><button class="lnk" type="button" id="add">+ add to cards</button></div>') + T.nextRow();
      grow(); T.see($('#out', stage));
      $('#nx', stage).addEventListener('click', next);
      const ad = $('#add', stage); if (ad) ad.addEventListener('click', () => { const c = T.card(id); if (c) { c.off = false; c.due = T.todayNum(); T.touch('cards', id); } else T.ensureCard(id, 'phrase'); ad.textContent = '✓ in review'; ad.disabled = true; });
      T.aim($('#nx', stage));
      T.keyFn = e => { if (e.key === 'Enter') { e.preventDefault(); next(); } };
      if (T.set().autoSpeak && (!ok || tries)) T.speak(p[4]);
    }
    function next() { if (!over) return; over = false; i++; T.log('chunks'); show(); }
  }

  function finish() {
    T.keyFn = null;
    if (!res.length) return T.back(() => home(T.root(main), st));
    const ok = res.filter(x => x.ok && !x.hinted), miss = res.filter(x => !ok.includes(x));
    T.lastSheet(head, { big: Math.round(ok.length / res.length * 100) + '%', note: ok.length + ' of ' + res.length + ' right the first time',
      acts: [['use them in a monologue', () => T.open(() => mono(T.root(main), null, st, T.shuffle(res.map(x => x.p)).slice(0, 3)), { mono: true })], ['8 more', () => T.next(() => run(main, pickSet(st.grp, 8), st))], ['back to plan', '#today']],
      list: { title: 'worth another look', items: miss, row: x => T.pair(x.p[2], x.p[3], T.sayIcon(T.chunkCore(x.p[2]))) } });
  }
}

/* one minute of speech with three given blocks */
function mono(main, qid, st, given) {
  T.strandNow = 'out';
  const qs = T.byDomain(T.questions || [], T.set().domain || '');
  const done = {}; T.attemptsList('chunkmono').forEach(a => { done[a.task] = 1; });
  const q = (qid && (T.questions || []).find(x => x[0] === qid)) || T.pickFresh(qs.length ? qs : T.questions, x => done[x[0]]);
  if (!q) return home(T.root(main), st);
  let ch = (given || []).filter(Boolean);
  if (ch.length < 3) {
    const cats = MONO[T.isG(q) ? 'g' : 'pol'];
    T.shuffle(cats).forEach(c => { if (ch.length >= 3) return; const o = (T.phrases || []).filter(p => p[1] === c && usable(p) && ch.indexOf(p) < 0); if (o.length) ch.push(T.pick(o)); });
  }
  const list = ch.map(p => ({ en: p[2], ru: p[3] })), back = { label: 'chunks', go: () => T.back(() => home(T.root(main), st)) };
  const dinfo = { id: 'chunkmono:' + q[0], view: 'chunks', ref: { mono: q[0] }, title: 'Chunk monologue: ' + String(q[1]).slice(0, 110), then: back.go };
  const head = T.runOn(main, 'chunks', back), stage = head.stage, short = 'Say at least a couple of sentences.';
  head.at('speak', 0);
  const sheet = T.swap(stage, '<div class="stage task"><div class="khead"><p class="kicker">one minute, all three chunks</p>' + T.sayIcon(q[1]) + '</div>' + T.prompt(q[1]) + T.bits(list) + '<div id="sb"></div><div class="row" id="acts"><button class="btn" id="done" type="button">done</button></div></div>');
  const box = T.speakBox($('#sb', sheet), { defer: dinfo, limit: 60, again: true, onInput: v => T.bitsTick($('.bits', sheet), list, v), onLimit: () => T.toast('Minute is up.') });
  let fin = false;
  $('#done', sheet).addEventListener('click', async () => {
    if (fin || !await T.halt(box)) return;
    const x = T.measure(box); if (x.words < 3) { T.toast(short); return; }
    fin = true; T.undefer(dinfo.id); head.at('done', 1);
    const n = list.filter(t => T.chunkUsed(x.text, t.en)).length;
    const a = T.addAttempt({ kind: 'chunkmono', task: q[0], title: String(q[1]).slice(0, 160), text: x.text.slice(0, 4000), sec: x.sec, words: x.words, wpm: x.wpm, used: n });
    T.log('chunkmono'); T.log('words', x.words);
    const res = T.swap(stage, '<div class="stage task"><p class="kicker">' + esc(q[1]) + '</p><h2 class="disp">' + (n === ch.length ? 'all chunks used' : n + ' of ' + ch.length + ' chunks used') + '</h2>' + T.fluStats(x) + T.bits(list, x.text) + '<div id="fb"></div>' +
      '<div class="row" id="acts"><button class="btn" id="new" type="button">new question</button></div><div class="row links">' + (T.aiReady() ? '<button class="lnk" id="ai" type="button">feedback</button>' : '') + '<button class="lnk" id="again" type="button">same question again</button></div></div>');
    $('#again', res).addEventListener('click', () => mono(main, q[0], st, ch)); $('#new', res).addEventListener('click', () => mono(main, null, st));
    const ai = $('#ai', res);
    if (ai) ai.addEventListener('click', () => { ai.remove(); T.feedbackFlow($('#fb', res), { mode: 'speak', task: q[1] + '\nThe learner had to use these phrases: ' + ch.map(p => p[2]).join('; '), text: x.text, sec: x.sec, words: x.words, wpm: x.wpm }, { onResult: fb => { a.level = fb.level; a.fb = fb; T.touch('attempts', a.id); } }); });
  });
}

T.views.chunks = {
  render(main) {
    const it = T.takeIntent();
    if (it.mono) return mono(main, it.mono === true ? null : it.mono, null);
    if (it.grp) return run(main, pickSet(it.grp, it.n || 8), { grp: it.grp });
    home(main);
  }
};
})();
