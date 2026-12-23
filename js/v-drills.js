/* Drills (тренажёры): short series of grammar exercises with typed answers and instant feedback.
   Typos are accepted and corrected on screen; real mistakes go to Review and come back in later series. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const COL = { red: 'r', blue: 'b', yellow: 'y' };
const NONE = ['—', '-', '–'];
const isNone = a => NONE.indexOf(String(a).trim()) >= 0;
const list = v => (Array.isArray(v) ? v : String(v == null ? '' : v).split('|')).map(x => String(x).trim()).filter(Boolean);
/* accepted answers: "a|b"; words in brackets are optional: "He said (that) he was tired." */
function optional(a) { const m = a.match(/\(([^()]+)\)/); return m ? optional(a.replace(m[0], m[1])).concat(optional(a.replace(m[0], ''))) : [a.replace(/\s{2,}/g, ' ').replace(/\s+([.,!?])/g, '$1').trim()]; }
const alts = v => [].concat.apply([], list(v).map(optional));
const userNone = u => !u || /^(—|–|-|0|x|zero|no|none|нет|ничего|ø)$/i.test(String(u).trim());
const gapHTML = q => esc(q).replace(/_{2,}/g, '<span class="blank" role="img" aria-label="gap">&nbsp;</span>');
function fill(q, a) {
  a = isNone(a) ? '' : String(a || '').trim();
  let s = String(q).replace(/_{2,}(\s*\([^)]*\))?/, a).replace(/\s*\([^)]*\)\s*([.?!]?)\s*$/, '$1');
  s = s.replace(/\s{2,}/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const why = ex => String((ex[0] === 'mc' ? ex[4] : ex[0] === 'ord' ? ex[2] : ex[0] === 'irr' ? '' : ex[3]) || '');
const AI = () => T.inClaude ? 'Claude' : 'AI';
let N = 10, blitzTimer = null;

/* ---------- data and progress ---------- */
const sets = () => T.drills || [];
function gset(g) { return { id: 'g_' + g.id, title: g.title, ru: g.ru, color: g.color, topics: [g.id], items: g.ex }; }
const setById = id => sets().find(s => s.id === id) || (String(id).indexOf('g_') === 0 && T.topicById[id.slice(2)] ? gset(T.topicById[id.slice(2)]) : null);
const D = id => (T.S.gram || {})['d_' + id] || {};
function saveD(id, patch) { T.S.gram['d_' + id] = Object.assign({}, D(id), patch); T.touch('gram'); }
const misses = () => (T.S.gram || {}).d_miss || {};
function markMiss(key, wrong) {
  const m = Object.assign({}, misses()), had = m[key] || 0;
  if (wrong) { delete m[key]; m[key] = Math.min(9, had + 1); } else if (had > 1) m[key] = had - 1; else if (had) delete m[key]; else return;
  const ks = Object.keys(m); ks.slice(0, Math.max(0, ks.length - 400)).forEach(k => delete m[k]);
  T.S.gram.d_miss = m; T.touch('gram');
}
const itemsOf = s => s.items.map((x, i) => ({ s, key: s.id + '.' + i, ex: s.kind === 'irr' ? ['irr'].concat(x) : x }));
function everything() { let a = []; sets().forEach(s => { a = a.concat(itemsOf(s)); }); (T.grammar || []).forEach(g => { a = a.concat(itemsOf(gset(g))); }); return a; }
function order() { return sets().slice().sort((a, b) => { const x = D(a.id), y = D(b.id); return (x.n ? x.best || 0 : -1) - (y.n ? y.best || 0 : -1) || (x.last || 0) - (y.last || 0); }); }
const theory = s => (s.topics || []).map(id => T.topicById[id]).filter(Boolean)[0];
T.drillPick = () => order()[0];
T.drillsFor = id => sets().filter(s => (s.topics || []).indexOf(id) >= 0);
T.drillCount = () => sets().reduce((n, s) => n + s.items.length, 0);

/* items with earlier mistakes first (up to half of the series), the rest at random */
function pickFrom(items, n) {
  const m = misses(), sh = T.shuffle(items), missed = sh.filter(x => m[x.key]).slice(0, Math.ceil(n / 2));
  return T.shuffle(missed.concat(sh.filter(x => missed.indexOf(x) < 0).slice(0, n - missed.length)));
}
function mixQueue(n) {
  const m = misses(), missed = T.shuffle(everything().filter(x => m[x.key])).slice(0, Math.ceil(n / 3));
  let rest = []; order().slice(0, 3).forEach(s => { rest = rest.concat(itemsOf(s)); });
  const wt = T.weakTopic && T.weakTopic(); if (wt) rest = rest.concat(itemsOf(gset(wt)));
  rest = T.shuffle(rest).filter(x => !missed.some(y => y.key === x.key));
  return T.shuffle(missed.concat(rest.slice(0, n - missed.length)));
}
function missQueue(n) { const m = misses(); return T.shuffle(everything().filter(x => m[x.key])).sort((a, b) => m[b.key] - m[a.key]).slice(0, n); }
const blitzQueue = () => T.shuffle(everything().filter(x => x.ex[0] === 'mc'));

function ruleModal(tp) {
  T.modal('<p class="kicker">' + esc(tp.ru) + '</p><h2 class="disp">' + esc(tp.title) + '</h2><p>' + esc(tp.lead) + '</p>' +
    tp.sec.map(x => '<h3 style="margin:16px 0 4px">' + esc(x[0]) + '</h3><p style="margin:0">' + esc(x[1]) + '</p>' + (x[2] && x[2][0] ? '<p class="small" style="margin:6px 0 0"><b>' + esc(x[2][0][0]) + '</b> <span class="muted">' + esc(x[2][0][1]) + '</span></p>' : '')).join('') +
    '<div class="row end" style="margin-top:18px"><button class="btn ghost" type="button" data-open="' + tp.id + '">full topic</button><button class="btn" data-close type="button">got it</button></div>',
    (box, close) => { box.addEventListener('click', e => { const o = e.target.closest('[data-open]'); if (o) { close(); T.start('grammar', { topic: o.dataset.open }); } }); });
}

/* ================= home ================= */
function home(main, o) {
  main = T.root(main); o = o || {};
  clearInterval(blitzTimer); blitzTimer = null; T.keyFn = null;
  const S = sets(), G = T.grammar || [];
  const m = Object.keys(misses()).length, bl = D('blitz');
  const last = o.id || T.set().drillLast || 'mix', lastId = (last === 'miss' && !m) || (last !== 'mix' && last !== 'miss' && last !== 'blitz' && !setById(last)) ? 'mix' : last;
  const nameOf = id => id === 'mix' ? 'mixed' : id === 'miss' ? 'my mistakes' : id === 'blitz' ? 'blitz' : String((setById(id) || {}).title || id).toLowerCase();
  const row = (id, title, ru, right) => '<button type="button" class="li tile" data-s="' + id + '"><span class="tx"><b>' + esc(title) + '</b>' + (ru ? '<br><span class="small muted">' + esc(ru) + '</span>' : '') + '</span>' + (right || '') + '</button>';
  const res = id => { const d = D(id); return d.n ? T.pctHTML(d.best || 0) : ''; };
  const sh = T.setupShell(main, { title: 'drills', line: nameOf(lastId) + ' · ' + N + ' exercises', open: !!o.open, onToggle: v => { o.open = v; },
    body: '<p class="kicker">exercises per series</p><div class="seg" id="dn">' + [10, 20, 40].map(n => '<button type="button" data-n="' + n + '" aria-pressed="' + (N === n) + '">' + n + '</button>').join('') + '</div>' +
      '<p class="kicker">series</p><div class="list" id="dwrap">' + row('mix', 'mixed', 'weak spots') + row('miss', 'my mistakes · ' + m, m ? 'items you missed' : 'empty') +
      row('blitz', 'blitz · 60 seconds', bl.best ? 'best: ' + bl.best : 'correct answers in a minute') +
      S.map(x => row(x.id, x.title, x.ru, res(x.id))).join('') + '</div>' +
      '<details class="more"><summary>grammar topics</summary><div class="list">' + G.map(g => row('g_' + g.id, g.title, g.ru, res('g_' + g.id))).join('') + '</div></details>' });
  const go = id => { sh.setLine(nameOf(id) + ' · ' + N + ' exercises'); T.saveSettings({ drillLast: id }); start(sh.host, id); };
  $('#dn', main).addEventListener('click', e => { const n = e.target.closest('[data-n]'); if (!n) return; N = +n.dataset.n; T.$$('#dn button', main).forEach(b => b.setAttribute('aria-pressed', b === n)); sh.setLine(nameOf(lastId) + ' · ' + N + ' exercises'); });
  sh.body.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; sh.setOpen(false); o.id = b.dataset.s; go(b.dataset.s); window.scrollTo(0, 0); });
  start(sh.host, lastId);
}

function start(main, id, n) {
  n = n || N;
  if (id === 'mix') return run(main, mixQueue(n), { title: 'mixed drill', mixed: true, again: () => mixQueue(n) });
  if (id === 'miss') { if (!missQueue(1).length) { T.toast('No mistakes yet.'); return home(T.root(main), { id: 'mix' }); } return run(main, missQueue(n), { title: 'my mistakes', mixed: true, again: () => missQueue(n) }); }
  if (id === 'blitz') return run(main, blitzQueue(), { title: 'blitz', blitz: 60, mixed: true, again: blitzQueue });
  const s = setById(id); if (!s) return home(T.root(main));
  const q = () => pickFrom(itemsOf(s), n);
  run(main, q(), { title: s.title, set: s.id, again: q });
}

/* ================= a series ================= */
function run(main, queue, opts) {
  if (!queue.length) { if (main.id === 'run') { main.innerHTML = '<div class="empty">no exercises here yet</div>'; return; } T.toast('No exercises.'); return home(T.root(main)); }
  let i = 0, left = opts.blitz || 0; const res = [];
  clearInterval(blitzTimer); blitzTimer = null;
  window.scrollTo(0, 0);
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:10px"><p class="kicker" style="margin:0">' + esc(opts.title) + ' · <span id="cnt" class="tnum"></span></p><button class="btn ghost sm" id="quit" type="button">finish</button></div><div class="prog"><i id="pg"></i></div><div id="stage"></div>';
  $('#quit', main).addEventListener('click', finish);
  const stage = $('#stage', main), cnt = $('#cnt', main), pg = $('#pg', main);
  if (opts.blitz) {
    const tick = () => { cnt.textContent = T.fmtTime(left) + ' · correct ' + res.filter(r => r.ok).length; pg.style.setProperty('--p', left / opts.blitz); };
    tick(); blitzTimer = setInterval(() => { left--; tick(); if (left <= 0) finish(); }, 1000);
  }
  show();

  function show() {
    if (i >= queue.length) return finish();
    const it = queue[i], ex = it.ex, kind = ex[0], s = it.s;
    if (!opts.blitz) { cnt.textContent = (i + 1) + ' / ' + queue.length; pg.style.setProperty('--p', i / queue.length); }
    const kick = t => '<p class="kicker">' + esc(t) + '</p>';
    let h = '<div class="stage ' + (COL[s.color] || '') + (opts.blitz ? '' : ' rise') + '">' + (opts.mixed ? '<div class="row" style="margin-bottom:10px"><span class="tag">' + esc(s.title) + '</span>' + (misses()[it.key] ? '<span class="tag o">missed before</span>' : '') + '</div>' : '');
    let toks = [], end = '', built = [], perm = [];
    if (kind === 'mc') { const o = list(ex[2]); perm = T.shuffle(o.map((x, k) => k)); h += kick('choose') + '<p class="prompt">' + gapHTML(ex[1]) + '</p><div class="opts">' + perm.map((k, j) => '<button type="button" class="opt" data-o="' + j + '"><span class="tag o">' + (j + 1) + '</span> ' + esc(isNone(o[k]) ? '— (nothing)' : o[k]) + '</button>').join('') + '</div>'; }
    else if (kind === 'gap') h += kick(s.ins || 'fill the gap') + '<p class="prompt">' + gapHTML(ex[1]) + '</p><input type="text" id="gi" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Missing word">';
    else if (kind === 'irr') h += kick('verb forms') + '<p class="prompt">' + esc(ex[1]) + ' <span class="muted" style="font-weight:400">· ' + esc(ex[4] || '') + '</span></p><div class="irr"><label>V2 · Past Simple<input type="text" id="v2" autocomplete="off" autocapitalize="off" spellcheck="false"></label><label>V3 · Participle<input type="text" id="v3" autocomplete="off" autocapitalize="off" spellcheck="false"></label></div>';
    else if (kind === 'ord') {
      const m = String(ex[1]).trim().match(/^(.*?)([.?!]*)$/); toks = m[1].split(/\s+/); end = m[2];
      let mix = toks.map((t, k) => k); for (let n = 0; n < 8 && mix.every((x, k) => x === k); n++) mix = T.shuffle(mix);
      h += kick(s.ins || 'build the sentence') + '<div class="built" id="built" aria-live="polite"></div><div class="chips pool" id="pool">' + mix.map(k => '<button type="button" class="chip" data-k="' + k + '">' + esc(toks[k]) + '</button>').join('') + '</div>';
    } else h += kick(kind === 'fix' ? 'fix the mistake' : kind === 'tr' ? 'translate' : ex[4] || s.ins || 'rewrite the sentence') + '<p class="prompt">' + esc(ex[1]) + '</p><div id="ab"></div>';
    if (kind !== 'mc') h += '<div class="row" id="acts" style="margin-top:12px"><button class="btn" id="chk" type="button">check</button>' + (kind === 'ord' ? '<button class="btn ghost" id="rst" type="button">reset</button>' : '') + '<button class="btn ghost" id="skip" type="button">skip</button></div>';
    h += '<div id="out" style="margin-top:8px"></div></div>';
    stage.innerHTML = h;
    let box = null, done = false, tried = false;
    const fine = !window.matchMedia('(pointer:coarse)').matches;
    if (kind === 'fix' || kind === 'tr' || kind === 'tx') { box = T.answerBox($('#ab', stage), { onEnter: () => check(false), placeholder: kind === 'tr' ? 'Your translation' : kind === 'fix' ? 'Corrected sentence' : 'New sentence' }); if (kind === 'fix') box.text = ex[1]; }
    if (kind === 'gap') { const gi = $('#gi', stage); gi.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(false); } }); if (fine) gi.focus({ preventScroll: true }); }
    if (kind === 'irr') {
      const a = $('#v2', stage), b = $('#v3', stage);
      a.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (a.value.trim()) b.focus(); } });
      b.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(false); } });
      if (fine) a.focus({ preventScroll: true });
    }
    if (kind === 'ord') {
      const bw = $('#built', stage), pool = $('#pool', stage);
      const draw = () => { bw.innerHTML = built.map((k, n) => '<button type="button" class="chip" data-b="' + n + '">' + esc(toks[k]) + '</button>').join(''); T.$$('[data-k]', pool).forEach(c => { c.hidden = built.indexOf(+c.dataset.k) >= 0; }); };
      pool.addEventListener('click', e => { const c = e.target.closest('[data-k]'); if (c && !done) { built.push(+c.dataset.k); draw(); } });
      bw.addEventListener('click', e => { const c = e.target.closest('[data-b]'); if (c && !done) { built.splice(+c.dataset.b, 1); draw(); } });
      $('#rst', stage).addEventListener('click', () => { if (!done) { built = []; draw(); } });
      draw();
    }
    if (kind === 'mc') {
      $('.opts', stage).addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b && !done) check(false, +b.dataset.o); });
      T.keyFn = e => { const k = +e.key; if (k >= 1 && k <= list(ex[2]).length && !done) { e.preventDefault(); check(false, k - 1); } };
    } else {
      $('#chk', stage).addEventListener('click', () => check(false));
      $('#skip', stage).addEventListener('click', () => check(true));
      T.keyFn = kind === 'ord' ? e => { if (e.key === 'Enter' && !done) { e.preventDefault(); check(false); } } : null;
    }

    async function check(skip, pick) {
      if (done) return;
      const r = { it, kind, ok: false, skip: !!skip, user: '', right: '', rightS: '', wrongS: '', fixes: [] };
      if (kind === 'mc') {
        const o = list(ex[2]), k = perm[pick]; r.user = o[k]; r.ok = k === ex[3]; r.right = o[ex[3]];
        T.$$('.opt', stage).forEach((b, j) => { b.disabled = true; if (perm[j] === ex[3]) b.classList.add('good'); else if (j === pick) b.classList.add('bad'); });
        r.rightS = fill(ex[1], r.right); r.wrongS = fill(ex[1], r.user);
      } else if (kind === 'gap') {
        const gi = $('#gi', stage), ans = alts(ex[2]), allowNone = ans.some(isNone), real = ans.filter(a => !isNone(a)); r.user = gi.value.trim();
        if (!r.user && !skip && !allowNone) { gi.focus(); return; }
        const noneOk = allowNone && userNone(r.user);
        const ck = skip || noneOk || !real.length ? null : T.check(r.user, real);
        r.ok = !skip && (noneOk || !!(ck && ck.ok)); if (ck && ck.ok) r.fixes = ck.fixes;
        gi.readOnly = true; r.right = isNone(ans[0]) ? '— (nothing)' : ans[0];
        r.rightS = fill(ex[1], ck && ck.ok ? ck.ans : ans[0]); r.wrongS = fill(ex[1], r.user || '—');
      } else if (kind === 'irr') {
        const a = $('#v2', stage), b = $('#v3', stage), u2 = a.value.trim(), u3 = b.value.trim();
        if (!skip && (!u2 || !u3)) { (u2 ? b : a).focus(); return; }
        const c2 = T.check(u2, alts(ex[2])), c3 = T.check(u3, alts(ex[3]));
        r.ok = !skip && c2.ok && c3.ok; r.fixes = (c2.ok ? c2.fixes : []).concat(c3.ok ? c3.fixes : []);
        a.readOnly = b.readOnly = true; if (!skip) { a.classList.add(c2.ok ? 'ok' : 'no'); b.classList.add(c3.ok ? 'ok' : 'no'); }
        r.user = u2 + ' – ' + u3; r.right = list(ex[2]).join(' / ') + ' – ' + list(ex[3]).join(' / ');
        r.rightS = ex[1] + ' – ' + r.right; r.wrongS = ex[1] + ' – ' + (u2 || '?') + ' – ' + (u3 || '?');
      } else if (kind === 'ord') {
        if (!skip && built.length < toks.length) { T.toast('Use all the words.'); return; }
        r.user = built.map(k => toks[k]).join(' ') + end;
        r.ok = !skip && T.check(r.user, [ex[1]].concat(alts(ex[3]))).ok; r.right = r.rightS = ex[1]; r.wrongS = r.user;
      } else {
        if (!await T.halt(box)) return; r.user = box.text;
        if (!r.user && !skip) { box.focus(); return; }
        if (!skip && kind === 'fix' && T.check(r.user, [ex[1]]).ok) { T.toast('The sentence is unchanged.'); return; }
        box.lock(true);
        const ck = T.check(r.user, alts(ex[2]), { syn: kind === 'tr' }); r.ok = !skip && ck.ok; if (ck.ok) { r.fixes = ck.fixes; r.syn = ck.syn; }
        r.right = r.rightS = ck.ans; r.wrongS = kind === 'fix' ? ex[1] : r.user;
      }
      /* v3 two-step feedback: the first miss gets a hint and a second try; the answer opens after that */
      if (!r.ok && !skip && !opts.blitz && !tried && kind !== 'mc') {
        tried = true;
        let h;
        if (kind === 'irr') {
          const a = $('#v2', stage), b = $('#v3', stage), w2 = !a.classList.contains('ok'), w3 = !b.classList.contains('ok');
          h = { msg: (w2 && w3 ? 'Both forms are wrong.' : w2 ? 'V2 is wrong.' : 'V3 is wrong.'), mask: [w2 ? T.mask(list(ex[2])[0]) : '', w3 ? T.mask(list(ex[3])[0]) : ''].filter(Boolean).join(' – ') };
          a.readOnly = b.readOnly = false; (w2 ? a : b).focus();
        } else if (kind === 'ord') {
          const want = T.canon(ex[1]).split(' '), got = T.canon(r.user).split(' ');
          let k = 0; while (k < want.length && got[k] === want[k]) k++;
          h = { msg: k ? k + (k === 1 ? ' word is' : ' words are') + ' right. The order differs after that.' : 'The beginning is different.', mask: '' };
        } else {
          h = T.hintFor(r.user, kind === 'gap' ? alts(ex[2]).filter(a => !isNone(a)) : alts(ex[2]));
          if (kind === 'gap') { const gi = $('#gi', stage); gi.readOnly = false; gi.focus(); } else { box.lock(false); box.focus(); }
        }
        $('#out', stage).innerHTML = T.hintHTML(h);
        const cb = $('#chk', stage); if (cb) cb.textContent = 'check again';
        const sb = $('#skip', stage); if (sb) sb.textContent = 'show answer';
        return;
      }
      if (tried && r.ok) r.hinted = true;
      done = true; res.push(r);
      const acts = $('#acts', stage); if (acts) acts.hidden = true;
      if (opts.blitz) {
        markMiss(it.key, !r.ok); if (!r.ok) T.addMistake(r.wrongS, r.rightS, why(ex), s.title, '');
        let adv = false, tm = 0;
        const nextQ = () => { if (adv) return; adv = true; clearTimeout(tm); document.removeEventListener('keydown', nextQ, true); stage.removeEventListener('pointerdown', nextQ, true); if (left > 0 && stage.isConnected) { i++; show(); } };
        tm = setTimeout(nextQ, r.ok ? 300 : 1100);
        if (!r.ok) setTimeout(() => { if (!adv) { document.addEventListener('keydown', nextQ, true); stage.addEventListener('pointerdown', nextQ, true); } }, 120);
        return;
      }
      outcome(r);
    }

    function outcome(r) {
      const w = why(ex), tp = theory(s), typed = kind !== 'mc' && kind !== 'ord';
      const draw = () => {
        let o = '<div class="verdict ' + (r.ok ? 'good">✓ correct' + (r.self ? ' · counted by you' : '') : r.skip ? 'bad">answer' : 'bad">✗ wrong') + (r.ok && r.hinted ? ' on the second try' : '') + '</div>' + (r.ok ? T.typoHTML(r.fixes) + T.synHTML(r.syn) : '');
        if (!r.ok) {
          if (kind === 'gap' || kind === 'irr') o += '<p class="answer">Правильно: <b>' + esc(r.right) + '</b></p>';
          else if (kind !== 'mc') o += (r.user && !r.skip ? '<p class="answer">' + T.diffHTML(r.user, r.right) + '</p>' : '') + '<p class="answer"><b>' + esc(r.right) + '</b></p>';
        }
        if (r.note) o += '<div class="note" style="margin-top:10px">' + esc(r.note) + '</div>';
        if (w) o += '<p style="margin-top:8px">' + esc(w) + '</p>';
        o += '<div class="row" style="margin-top:12px">' + T.sayBtn(r.rightS || r.right, 'listen') + '<button class="btn" type="button" id="nx">next</button>' +
          (!r.ok && !r.skip && typed ? '<button class="btn ghost sm" type="button" id="mine">my answer is also right</button>' : '') +
          (!r.ok && !r.skip && typed && kind !== 'irr' && !r.asked && T.aiReady() ? '<button class="btn ghost sm" type="button" id="ask">ask ' + AI() + '</button>' : '') +
          (tp ? '<button class="btn ghost sm" type="button" id="rule">rule</button>' : '') + '</div>';
        const out = $('#out', stage); out.innerHTML = o;
        out.onclick = async e => {
          const b = e.target.closest('button[id]'); if (!b) return;
          if (b.id === 'nx') next();
          else if (b.id === 'mine') { r.ok = true; r.self = true; draw(); }
          else if (b.id === 'rule') ruleModal(tp);
          else if (b.id === 'ask') { r.asked = true; b.disabled = true; b.textContent = 'Checking…'; await askClaude(r); if (stage.isConnected && !r.moved) draw(); }
        };
        $('#nx', out).focus({ preventScroll: true });
        out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
      draw();
      T.keyFn = e => { if (e.key === 'Enter') { e.preventDefault(); next(); } };
      function next() {
        if (r.moved) return; r.moved = true;
        markMiss(it.key, !r.ok || !!r.hinted);
        if (!r.ok && (!r.skip || kind === 'fix')) T.addMistake(r.wrongS, r.rightS, w, s.title, kind === 'tr' || kind === 'tx' ? ex[1] : '');
        i++; show();
      }
    }

    async function askClaude(r) {
      const task = kind === 'fix' ? 'correct the mistake in this sentence: ' : kind === 'tr' ? 'translate into English: ' : kind === 'gap' ? 'fill the gap: ' : (ex[4] || s.ins || 'rewrite the sentence') + ': ';
      const p = 'You check a Russian-speaking student\'s answer in an English grammar drill on "' + s.title + '".\nTask: ' + task + ex[1] + '\nReference answers: ' + alts(ex[2]).join(' | ') + '\nStudent\'s answer: ' + r.user +
        '\n\nReturn only JSON: {"verdict": "correct" | "wrong", "note": "1-2 short sentences in ' + T.explainLang() + ' explaining why", "typos": []}\nAny natural, grammatical answer that does the task counts as correct, even if it differs from the reference.\n' + T.TYPO_RULE;
      try {
        const j = await T.ask(p, { tier: 'quick' }) || {};
        r.note = String(j.note || '').slice(0, 400);
        if (j.verdict === 'correct') { r.ok = true; r.fixes = T.cleanTypos(j.typos); }
      } catch (e) { r.note = T.aiError(e); }
    }
  }

  function finish() {
    clearInterval(blitzTimer); blitzTimer = null; T.keyFn = null;
    if (!res.length) return home(T.root(main));
    const good = res.filter(r => r.ok).length, pct = Math.round(good / res.length * 100);
    let rec = 0;
    if (opts.blitz) { const b = D('blitz'); rec = b.best || 0; saveD('blitz', { best: Math.max(rec, good), last: Date.now(), n: (b.n || 0) + 1 }); }
    else if (opts.set && res.length >= Math.min(5, queue.length)) { const d = D(opts.set); saveD(opts.set, { best: Math.max(d.best || 0, pct), pct, last: Date.now(), n: (d.n || 0) + 1 }); }
    T.log('drills'); if (opts.set && !opts.blitz) T.logResult('drills', opts.set, opts.title, pct, res.length);
    const wrong = res.filter(r => !r.ok);
    window.scrollTo(0, 0);
    main.innerHTML = T.hero({ title: opts.blitz ? good + ' ' + (good === 1 ? 'answer' : 'answers') + ' in a minute' : T.pctHTML(pct, 'big'),
      extra: '<p class="muted" style="margin:10px 0 0">' + esc(opts.title) + (pct >= 85 ? ' · great' : pct >= 60 ? ' · good' : ' · keep practicing') + (opts.blitz && (good > rec || rec) ? ' · ' + (good > rec ? 'new best' : 'best: ' + rec) : '') + '</p>' }) +
      (wrong.length ? '<p class="kicker">mistakes</p><div class="list">' + wrong.map(r => '<div class="li"><div class="tx"><div class="en"><b>' + esc(r.rightS || r.right) + '</b></div>' + (r.user && !r.skip ? '<div class="ru">Твой ответ: ' + esc(r.kind === 'mc' ? r.wrongS : r.user) + '</div>' : '') + '</div>' + T.sayBtn(r.rightS || r.right, '') + '</div>').join('') + '</div>' : '') +
      '<div class="row" style="margin-top:22px">' + (opts.again ? '<button class="btn" id="again" type="button">another series</button>' : '') + (wrong.length ? '<button class="btn" id="redo" type="button">redo mistakes · ' + wrong.length + '</button>' : '') + '<button class="btn ghost" id="home" type="button">other drills</button></div>';
    const a = $('#again', main); if (a) a.addEventListener('click', () => run(main, opts.again(), opts));
    const rd = $('#redo', main); if (rd) rd.addEventListener('click', () => run(main, T.shuffle(wrong.map(r => r.it)), { title: 'mistakes review', mixed: true }));
    $('#home', main).addEventListener('click', () => home(T.root(main), { open: true }));
  }
}

T.views.drills = {
  render(main) {
    const it = T.takeIntent();
    if (it.set) return start(main, it.set, it.n);
    home(main);
  },
  leave() { clearInterval(blitzTimer); blitzTimer = null; }
};
})();
