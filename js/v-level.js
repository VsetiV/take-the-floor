/* Level test A1–C2: grammar, vocabulary, reading, listening and speaking, about 20 minutes; any part can be skipped.
   Multiple-choice parts: at each level the share of right answers above chance (1 in 4) adds up to a score from 0 to 6
   (A1 = 1 … C2 = 6). Speaking is rated by the AI when it is connected. The result is kept in the settings and tells
   Claude's feedback what the learner's level is. Items: data/level.js. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const L6 = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
/* id, name, minutes, where to train it */
const PARTS = [['grammar', 'grammar', 5, '#grammar', 'grammar topics'], ['vocab', 'vocabulary', 3, '#cards', 'cards every day'], ['reading', 'reading', 5, '#texts', 'article of the day'],
  ['listening', 'listening', 4, '#shadow', 'echo'], ['speaking', 'speaking', 3, '#speak', 'speaking tasks']];
const partOf = id => PARTS.find(p => p[0] === id), nameOf = id => partOf(id)[1], date = d => String(d || '').split('-').reverse().join('.');
const AI = () => T.inClaude ? 'Claude' : 'AI';
const D = () => TTF.levelTest || {};
const gapHTML = q => esc(q).replace(/_{2,}/g, '<span class="blank" role="img" aria-label="gap">&nbsp;</span>');
const SPK = { A1: 1, A2: 2, 'A2+': 2.5, B1: 3, 'B1+': 3.5, B2: 4, 'B2+': 4.5, C1: 5, 'C1+': 5.5, C2: 6 };

function score(ans) {
  const adj = l => { const a = ans.filter(x => x.lv === l); if (!a.length) return null; const r = a.filter(x => x.ok).length / a.length; return Math.max(0, (r - 0.25) / 0.75); };
  const vals = L6.map(adj), first = vals.findIndex(v => v != null);
  if (first < 0) return null;
  let s = 0;
  vals.forEach((v, i) => { s += v != null ? v : i < first ? vals[first] : 0; });
  return s;
}
T.levelLabel = s => s == null ? '—' : s < 0.5 ? 'below A1' : s < 1 ? 'A1' : (() => { const i = Math.min(6, Math.floor(s)); return L6[i - 1] + (i < 6 && s - i >= 0.5 ? '+' : ''); })();

T.views.level = {
  render(main) { const it = T.takeIntent(); if (it.parts && it.parts.length) run(main, it.parts); else intro(main); },
  leave() { T.stopSpeak(); }
};

function intro(main) {
  const last = T.set().levelTest, mute = !T.canSpeak(), pick = {};
  PARTS.forEach(p => { pick[p[0]] = p[0] !== 'listening' || !mute; });
  main.innerHTML = T.hero({ title: 'level test' }) + '<div class="stage task">' +
    (last ? '<div class="fbhead"><b class="disp">' + esc(String(last.o).replace('below ', '<')) + '</b><p><span class="small muted">last result, ' + esc(date(last.d)) + '</span><br>' + PARTS.filter(p => last.s && last.s[p[0]]).map(p => p[1] + ' ' + esc(last.s[p[0]])).join(', ') + '</p></div>' : '') +
    '<div class="picks" id="parts" role="group" aria-label="Test parts">' + PARTS.map(p => '<button type="button" data-p="' + p[0] + '"' + (p[0] === 'listening' && mute ? ' disabled' : '') + '><i></i><span>' + p[1] + '</span><small>' + p[2] + ' min</small></button>').join('') + '</div>' + (mute ? '<p class="small muted">На этом устройстве нет озвучки, поэтому аудирования не будет.</p>' : '') +
    '<div class="row pace" id="acts"><b id="mins"></b><button type="button" class="btn" id="go">start test</button></div></div>';
  const draw = () => {
    const on = PARTS.filter(p => pick[p[0]]);
    T.$$('#parts button', main).forEach(b => b.setAttribute('aria-pressed', pick[b.dataset.p]));
    $('#mins', main).textContent = on.length ? on.reduce((n, p) => n + p[2], 0) + ' min' : 'pick a part';
    $('#go', main).disabled = !on.length;
  };
  $('#parts', main).addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; pick[b.dataset.p] = !pick[b.dataset.p]; draw(); });
  $('#go', main).addEventListener('click', () => { const parts = PARTS.map(p => p[0]).filter(k => pick[k]); T.open(() => run(main, parts), { parts }); });
  draw();
}

/* one question on a sheet. Nothing is marked right or wrong on the way: the answers are at the end */
function run(main, parts) {
  const st = { parts, i: 0, ans: { grammar: [], vocab: [], reading: [], listening: [] }, speak: [], skipped: {} };
  const items = p => D()[p] || [], size = p => p === 'reading' ? items(p).reduce((n, r) => n + r.qs.length, 0) : items(p).length;
  const part = () => parts[st.i], all = parts.reduce((n, p) => n + size(p), 0);
  const head = T.run(main, 'level test', skip, true, 'skip part'), stage = head.stage;
  const ASK = { grammar: pickOne, vocab: pickOne, reading, listening, speaking };

  function next() {
    T.keyFn = null;
    if (st.i >= parts.length) return T.next(() => results(main, st));
    if (part() === 'listening' && !T.canSpeak()) return skip();
    ASK[part()](0);
  }
  function forward() { st.i++; next(); }
  function skip() { st.skipped[part()] = true; T.stopSpeak(); T.dictStop(); forward(); }
  const at = k => head.at((k + 1) + ' of ' + size(part()), (parts.slice(0, st.i).reduce((n, p) => n + size(p), 0) + k) / all);
  const defer = then => ({ id: 'level:' + part(), view: 'level', ref: { parts: [part()] }, title: 'Level test: ' + nameOf(part()), then });
  const sheet = html => T.swap(stage, '<div class="stage' + (/id="acts"/.test(html) ? ' task' : '') + '"><div class="khead"><p class="kicker">' + nameOf(part()) + '</p></div>' + html + '</div>');

  /* options in random order, chosen by a tap or by a number; the second tap of a double one does not answer the next question */
  const mix = list => T.shuffle(list.map((x, j) => j));
  const optsHTML = (list, order, more) => '<div class="opts" lang="en">' + order.map((j, n) => '<button type="button" class="opt" data-j="' + j + '"><span class="tag o">' + (n + 1) + '</span>' + esc(list[j]) + '</button>').join('') + '</div><div class="row links"><button type="button" class="lnk" data-j="-1">don\'t know</button>' + (more || '') + '</div>';
  function choose(box, order, then) {
    const born = performance.now(); let done = false;
    const take = j => { if (done || performance.now() - born < 250) return; done = true; $('[data-j="' + j + '"]', box).setAttribute('aria-pressed', 'true'); then(j); };
    box.addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (b) take(+b.dataset.j); });
    T.keyFn = e => { const n = +e.key; if (n >= 1 && n <= order.length) { e.preventDefault(); take(order[n - 1]); } };
  }
  /* stop a part early when a whole level is wrong after a weak level below it */
  function tooHard(list, k) {
    const lv = list[k][0]; if (list[k + 1] && list[k + 1][0] === lv) return false;
    const a = st.ans[part()], share = l => { const x = a.filter(y => y.lv === l); return x.length ? x.filter(y => y.ok).length / x.length : null; };
    const i = L6.indexOf(lv), r = share(lv), prev = i > 0 ? share(L6[i - 1]) : null;
    return r === 0 && (prev == null || prev <= 0.5);
  }

  function pickOne(k) {
    const list = items(part()), it = list[k]; if (!it) return forward();
    const order = mix(it[2]); at(k);
    choose(sheet('<p class="prompt" lang="en">' + gapHTML(it[1]) + '</p>' + optsHTML(it[2], order)), order, j => {
      st.ans[part()].push({ lv: it[0], ok: j === it[3], q: it[1], pick: j >= 0 ? it[2][j] : '', right: it[2][it[3]], why: it[4] });
      if (tooHard(list, k)) forward(); else pickOne(k + 1);
    });
  }
  /* the text stays, the questions to it change one by one */
  function reading(k) {
    const r = items('reading')[k]; if (!r) return forward();
    const before = items('reading').slice(0, k).reduce((n, x) => n + x.qs.length, 0);
    const s = sheet('<h2 class="disp">' + esc(r.title) + '</h2><div class="artbody" lang="en"><p>' + esc(r.text) + '</p></div>');
    ask(0);
    function ask(n) {
      const q = r.qs[n]; if (!q) return reading(k + 1);
      const was = $('.ask', s), go = was && T.flow(s, { out: was }), box = document.createElement('div'), order = mix(q[1]);
      box.className = 'ask'; box.innerHTML = '<p class="prompt long" lang="en">' + esc(q[0]) + '</p>' + optsHTML(q[1], order);
      if (was) was.replaceWith(box); else s.append(box);
      at(before + n); if (go) { go(); T.see(box); }
      choose(box, order, j => { st.ans.reading.push({ lv: r.level, ok: j === q[2], q: r.title + ': ' + q[0], pick: j >= 0 ? q[1][j] : '', right: q[1][q[2]], why: '' }); ask(n + 1); });
    }
  }
  function listening(k) {
    const list = items('listening'), it = list[k]; if (!it) return forward();
    const order = mix(it[3]); let plays = 0; at(k);
    const s = sheet('<p class="prompt" lang="en">' + esc(it[2]) + '</p><button type="button" class="btn full" id="pl">' + T.icon.play + '<span>listen</span></button>' + optsHTML(it[3], order, T.deferBtn('listen')));
    const pl = $('#pl', s), play = () => { if (plays >= 2) return; plays++; pl.classList.add('ghost'); pl.lastChild.textContent = 'once more'; pl.disabled = plays >= 2; T.speak(it[1], { rate: 0.95 }); };
    pl.addEventListener('click', play); T.deferBind(s, 'listen', defer(skip));
    choose(s, order, j => {
      T.stopSpeak(); st.ans.listening.push({ lv: it[0], ok: j === it[4], q: it[2] + ' — «' + it[1] + '»', pick: j >= 0 ? it[3][j] : '', right: it[3][it[4]], why: '' });
      if (tooHard(list, k)) forward(); else listening(k + 1);
    });
    const digits = T.keyFn; T.keyFn = e => { if (e.key === ' ') { e.preventDefault(); play(); } else digits(e); };
  }
  function speaking(k) {
    const t = items('speaking')[k]; if (!t) return forward();
    at(k);
    const s = sheet(T.prompt(t.prompt) + '<p class="small muted">' + esc(t.ru) + '</p><div id="sb"></div><div class="row" id="acts"><button type="button" class="btn" id="sd">done</button></div>');
    const box = T.speakBox($('#sb', s), { limit: t.sec, again: true, defer: defer(skip) }); let fin = false;
    $('#sd', s).addEventListener('click', async () => {
      if (fin || !await T.halt(box) || !s.isConnected) return;
      const x = T.measure(box); if (x.words < 3) { T.toast('Say at least a couple of sentences.'); return; }
      fin = true; st.speak.push({ prompt: t.prompt, text: x.text, sec: x.sec }); speaking(k + 1);
    });
  }
  next();
}

function results(main, st) {
  T.keyFn = null;
  const s = {}, lab = {}, quiz = PARTS.map(p => p[0]).filter(p => p !== 'speaking');
  quiz.forEach(p => { if (!st.skipped[p] && st.ans[p].length) { s[p] = score(st.ans[p]); lab[p] = T.levelLabel(s[p]); } });
  const spoken = st.speak;
  /* parts not taken this time keep their last result, so one part can be retaken on its own */
  const prev = T.set().levelTest || {}, prevN = prev.n || {}, prevS = prev.s || {};
  const merged = () => Object.assign({}, prevN, s), kept = () => Object.keys(prevN).filter(k => s[k] == null && prevS[k]);
  const overall = () => { const n = merged(), v = Object.keys(n).map(k => n[k]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const save = () => {
    const o = T.levelLabel(overall()); if (o === '—') return;
    const ss = {}; kept().forEach(k => { ss[k] = prevS[k]; }); Object.assign(ss, lab);
    const rec = { d: T.today(), o, s: ss, n: merged() };
    const hist = (Array.isArray(T.set().levelHist) ? T.set().levelHist : []).filter(h => h.d !== rec.d).concat([{ d: rec.d, o }]).slice(-20);
    T.saveSettings({ levelTest: rec, levelHist: hist });
  };
  const title = () => { const o = T.levelLabel(overall()); return o !== '—' ? o : spoken.length ? 'speaking' : 'no answers'; };
  const draw = () => {
    const weak = partOf(Object.keys(s).sort((a, b) => s[a] - s[b])[0]), mine = PARTS.filter(p => lab[p[0]] || (p[0] === 'speaking' && spoken.length)), old = kept();
    $('.hero .disp', main).textContent = title();
    $('#sum', main).innerHTML = (mine.length ? '<div class="hbars">' + mine.map(p => '<div class="hbar"><span>' + p[1] + '</span><span class="tr"><i style="--p:' + ((s[p[0]] || 0) / 6).toFixed(3) + '"></i></span><b>' + esc(String(lab[p[0]] || (T.aiReady() ? '…' : '—')).replace('below ', '<')) + '</b></div>').join('') + '</div>' : '') +
      (old.length ? '<p class="small muted">from ' + esc(date(prev.d)) + ': ' + old.map(k => nameOf(k) + ' ' + esc(prevS[k])).join(', ') + '</p>' : '') +
      (weak && Object.keys(s).length > 1 ? '<div class="note">Слабее всего: ' + weak[1] + '. <a href="' + weak[3] + '">' + weak[4] + '</a></div>' : '');
  };
  main.innerHTML = T.hero({ title: title() }) + '<div class="stage task"><div id="sum"></div><div class="row" id="acts"><a class="btn" href="#today">back to plan</a></div><div class="row links"><button type="button" class="lnk" id="again">take it again</button></div></div>' +
    (spoken.length ? '<div class="card"><h2 class="disp">speaking</h2><div id="spfb"></div></div>' : '') + '<section id="rev"></section>';
  draw(); save(); T.log('level');
  if (!st.skipped.listening && st.ans.listening.length) T.undefer('level:listening');
  if (spoken.length) T.undefer('level:speaking');
  $('#again', main).addEventListener('click', () => T.back(() => intro(main)));
  if (spoken.length) {
    const text = spoken.map((x, n) => 'Answer ' + (n + 1) + ': ' + x.text).join('\n\n'), sec = spoken.reduce((a, x) => a + x.sec, 0), nw = T.words(text);
    T.feedbackFlow($('#spfb', main), { mode: 'speak', task: 'Level test. Two spoken answers: (1) ' + spoken.map(x => x.prompt).join(' (2) '), text, sec, words: nw, wpm: sec >= 10 ? Math.round(nw / (sec / 60)) : 0 }, {
      label: AI() + ' is rating your speaking',
      onResult: fb => { const lv = String(fb.level || '').toUpperCase().replace(/\s/g, ''); if (SPK[lv] != null) { s.speaking = SPK[lv]; lab.speaking = lv; draw(); save(); } }
    });
  }
  const wrong = [].concat(...quiz.map(p => st.ans[p].filter(a => !a.ok).map(a => Object.assign({ p }, a))));
  if (!wrong.length) return;
  $('#rev', main).innerHTML = '<h2 class="disp">mistakes</h2>';
  T.moreList($('#rev', main), wrong, a => '<div class="li"><span class="tx"><span class="small muted">' + nameOf(a.p) + ', ' + a.lv.toLowerCase() + '</span><br><span lang="en">' + gapHTML(a.q) + '</span><br>' +
    (a.pick ? '<del lang="en">' + esc(a.pick) + '</del> ' : '') + '<ins lang="en">' + esc(a.right) + '</ins>' + (a.why ? '<br><span class="small">' + esc(a.why) + '</span>' : '') + '</span></div>');
}
})();
