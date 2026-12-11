/* Level test A1–C2: grammar, vocabulary, reading, listening and speaking, about 20 minutes; any part can be skipped.
   Multiple-choice parts: at each level the share of right answers above chance (1 in 4) adds up to a score from 0 to 6
   (A1 = 1 … C2 = 6). Speaking is rated by Claude when it is connected. The result is kept in the settings and tells
   Claude's feedback what the learner's level is. Items: data/level.js. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const L6 = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const PARTS = [['grammar', 'Грамматика'], ['vocab', 'Лексика'], ['reading', 'Чтение'], ['listening', 'Аудирование'], ['speaking', 'Говорение']];
const PART_RU = {}; PARTS.forEach(p => { PART_RU[p[0]] = p[1]; });
const D = () => TTF.levelTest || {};
const gapHTML = q => esc(q).replace(/_{2,}/g, '<span class="blank" aria-label="пропуск">&nbsp;</span>');
const SPK = { A1: 1, A2: 2, 'A2+': 2.5, B1: 3, 'B1+': 3.5, B2: 4, 'B2+': 4.5, C1: 5, 'C1+': 5.5, C2: 6 };

function score(ans) {
  const adj = l => { const a = ans.filter(x => x.lv === l); if (!a.length) return null; const r = a.filter(x => x.ok).length / a.length; return Math.max(0, (r - 0.25) / 0.75); };
  const vals = L6.map(adj), first = vals.findIndex(v => v != null);
  if (first < 0) return null;
  let s = 0;
  vals.forEach((v, i) => { s += v != null ? v : i < first ? vals[first] : 0; });
  return s;
}
T.levelLabel = s => s == null ? '—' : s < 0.5 ? 'ниже A1' : s < 1 ? 'A1' : (() => { const i = Math.min(6, Math.floor(s)); return L6[i - 1] + (i < 6 && s - i >= 0.5 ? '+' : ''); })();

T.views.level = {
  render(main) { const it = T.takeIntent(); if (it.parts && it.parts.length) run(main, it.parts); else intro(main); },
  leave() { T.stopSpeak(); }
};

function intro(main) {
  const last = T.set().levelTest, pick = {};
  PARTS.forEach(p => { pick[p[0]] = p[0] !== 'listening' || T.canSpeak(); });
  main.innerHTML = T.hero({ kicker: 'Level test · A1–C2', title: 'Тест<br>уровня', claim: 'Пять частей: грамматика, лексика, чтение, аудирование и говорение. Около 20 минут. Если не знаете ответа — нажмите «Не знаю»: угадывание только портит результат.', pic: T.pic.level(last ? last.o : '') }) +
    (last ? '<div class="card b"><p class="kicker" style="margin:0 0 6px">Прошлый результат · ' + esc(String(last.d || '').split('-').reverse().join('.')) + '</p><p style="margin:0"><b class="disp" style="font-size:28px">' + esc(last.o) + '</b> &nbsp;' +
      PARTS.filter(p => last.s && last.s[p[0]]).map(p => esc(p[1]) + ' ' + esc(last.s[p[0]])).join(' · ') + '</p></div>' : '') +
    '<p class="kicker" style="margin:24px 0 8px">Какие части пройти</p><div class="chips" id="parts" role="group" aria-label="Части теста"></div>' +
    '<p class="small muted" id="pnote" style="margin:10px 0 0"></p><div class="row" style="margin-top:18px"><button type="button" class="btn red" id="go">Начать тест</button></div>';
  const draw = () => {
    $('#parts', main).innerHTML = PARTS.map(p => '<button type="button" class="chip" data-p="' + p[0] + '" aria-pressed="' + !!pick[p[0]] + '">' + p[1] + '</button>').join('');
    const n = PARTS.filter(p => pick[p[0]]).length;
    $('#pnote', main).textContent = (!T.canSpeak() ? 'Аудирование здесь недоступно: браузер не умеет озвучивать текст. ' : '') + (pick.speaking ? 'Для говорения нужен микрофон; оценку даёт ' + T.aiName() + '.' : '') + (n ? '' : ' Выберите хотя бы одну часть.');
    $('#go', main).disabled = !n;
  };
  $('#parts', main).addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; if (b.dataset.p === 'listening' && !T.canSpeak()) return; pick[b.dataset.p] = !pick[b.dataset.p]; draw(); });
  $('#go', main).addEventListener('click', () => run(main, PARTS.map(p => p[0]).filter(k => pick[k])));
  draw();
}

function run(main, parts) {
  const st = { parts, i: 0, ans: { grammar: [], vocab: [], reading: [], listening: [] }, speak: [], skipped: {} };
  const total = () => parts.reduce((n, p) => n + (p === 'reading' ? (D().reading || []).length : p === 'speaking' ? (D().speaking || []).length : (D()[p] || []).length), 0);
  let doneN = 0;
  next();

  function frame(part, kick, inner) {
    main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:10px"><p class="kicker" style="margin:0">' + esc(PART_RU[part]) + ' · ' + esc(kick) + '</p><button type="button" class="btn ghost sm" id="skipP">Пропустить часть</button></div>' +
      '<div class="prog"><i id="pg" style="width:' + Math.round(doneN / Math.max(1, total()) * 100) + '%"></i></div><div class="stage rise" id="stg">' + inner + '</div>';
    $('#skipP', main).addEventListener('click', () => { st.skipped[part] = true; T.stopSpeak(); st.i++; next(); });
    /* the test is adaptive, so one item cannot be reopened: the rest of the part is skipped without scoring and the whole part is queued */
    if (part === 'listening' || part === 'speaking') {
      const kind = part === 'listening' ? 'listen' : 'speak';
      $('#skipP', main).insertAdjacentHTML('afterend', T.deferBtn(kind));
      T.deferBind(main, kind, { id: 'level:' + part, view: 'level', ref: { parts: [part] }, title: 'Тест уровня: ' + PART_RU[part] }, () => { st.skipped[part] = true; T.stopSpeak(); T.dictStop(); st.i++; next(); });
    }
    return $('#stg', main);
  }
  function next() {
    T.keyFn = null;
    if (st.i >= parts.length) return results(main, st);
    const p = parts[st.i];
    if (p === 'grammar' || p === 'vocab') return mc(p, 0);
    if (p === 'reading') return reading(0);
    if (p === 'listening') return T.canSpeak() ? listening(0) : (st.skipped[p] = true, st.i++, next());
    if (p === 'speaking') return speaking(0);
  }
  /* stop a part early when a whole level is wrong after a weak level below it */
  function tooHard(list, k) {
    const lv = list[k][0]; if (list[k + 1] && list[k + 1][0] === lv) return false;
    const a = st.ans[parts[st.i]], at = l => { const x = a.filter(y => y.lv === l); return x.length ? x.filter(y => y.ok).length / x.length : null; };
    const i = L6.indexOf(lv), r = at(lv), prev = i > 0 ? at(L6[i - 1]) : null;
    return r === 0 && (prev == null || prev <= 0.5);
  }
  function mc(part, k) {
    const list = D()[part] || [];
    if (k >= list.length) { st.i++; return next(); }
    const it = list[k], order = T.shuffle(it[2].map((x, j) => j));
    const stg = frame(part, (k + 1) + ' из ' + list.length, '<p class="prompt" lang="en">' + gapHTML(it[1]) + '</p><div class="opts" lang="en">' +
      order.map((j, n) => '<button type="button" class="opt" data-j="' + j + '"><span class="tag o">' + (n + 1) + '</span>' + esc(it[2][j]) + '</button>').join('') + '</div>' +
      '<div class="row" style="margin-top:12px"><button type="button" class="btn ghost" data-j="-1">Не знаю</button></div>');
    const pickIt = j => {
      st.ans[part].push({ lv: it[0], ok: j === it[3], q: it[1], pick: j >= 0 ? it[2][j] : '', right: it[2][it[3]], why: it[4] });
      doneN++;
      if (tooHard(list, k)) { doneN += list.length - k - 1; st.i++; return next(); }
      mc(part, k + 1);
    };
    stg.addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (b) pickIt(+b.dataset.j); });
    T.keyFn = e => { const n = +e.key; if (n >= 1 && n <= order.length) { e.preventDefault(); pickIt(order[n - 1]); } };
  }
  function reading(k) {
    const list = D().reading || [];
    if (k >= list.length) { st.i++; return next(); }
    const r = list[k], picks = r.qs.map(() => null), orders = r.qs.map(q => T.shuffle(q[1].map((x, j) => j)));
    const stg = frame('reading', 'текст ' + (k + 1) + ' из ' + list.length, '<h2 class="disp" style="font-size:22px;margin:0 0 10px;text-transform:none" lang="en">' + esc(r.title) + '</h2><div class="artbody" lang="en" style="font-size:18px"><p>' + esc(r.text) + '</p></div>' +
      r.qs.map((q, n) => '<div style="margin-top:18px" data-q="' + n + '"><p style="font-weight:700;margin:0 0 8px" lang="en">' + (n + 1) + '. ' + esc(q[0]) + '</p><div class="opts" lang="en">' +
        orders[n].map(j => '<button type="button" class="opt" data-j="' + j + '" aria-pressed="false">' + esc(q[1][j]) + '</button>').join('') + '</div></div>').join('') +
      '<div class="row" style="margin-top:18px"><button type="button" class="btn red" id="rn" disabled>Дальше</button></div>');
    stg.addEventListener('click', e => {
      const b = e.target.closest('[data-j]'), q = e.target.closest('[data-q]'); if (!b || !q) return;
      const n = +q.dataset.q; picks[n] = +b.dataset.j;
      q.querySelectorAll('[data-j]').forEach(x => { const on = x === b; x.setAttribute('aria-pressed', String(on)); x.style.background = on ? 'var(--ink)' : ''; x.style.color = on ? 'var(--paper)' : ''; });
      $('#rn', stg).disabled = picks.some(p => p == null);
    });
    $('#rn', stg).addEventListener('click', () => {
      r.qs.forEach((q, n) => st.ans.reading.push({ lv: r.level, ok: picks[n] === q[2], q: r.title + ': ' + q[0], pick: q[1][picks[n]], right: q[1][q[2]], why: '' }));
      doneN++; reading(k + 1);
    });
  }
  function listening(k) {
    const list = D().listening || [];
    if (k >= list.length) { st.i++; return next(); }
    const it = list[k], order = T.shuffle(it[3].map((x, j) => j));
    let plays = 0;
    const stg = frame('listening', (k + 1) + ' из ' + list.length, '<p class="small muted" style="margin:0 0 10px">Прослушайте фразу (можно два раза) и ответьте на вопрос. Текст не показывается.</p>' +
      '<div class="row"><button type="button" class="btn blue" id="pl">' + T.icon.play + ' Прослушать</button><span class="small muted" id="pc"></span></div>' +
      '<p class="prompt" lang="en" style="margin-top:16px">' + esc(it[2]) + '</p><div class="opts" lang="en">' + order.map((j, n) => '<button type="button" class="opt" data-j="' + j + '"><span class="tag o">' + (n + 1) + '</span>' + esc(it[3][j]) + '</button>').join('') + '</div>' +
      '<div class="row" style="margin-top:12px"><button type="button" class="btn ghost" data-j="-1">Не знаю</button></div>');
    const play = async () => { if (plays >= 2) return; plays++; $('#pc', stg).textContent = plays >= 2 ? 'больше нельзя' : 'осталось: 1'; if (plays >= 2) $('#pl', stg).disabled = true; await T.speak(it[1], { rate: 0.95 }); };
    $('#pl', stg).addEventListener('click', play);
    const pickIt = j => { T.stopSpeak(); st.ans.listening.push({ lv: it[0], ok: j === it[4], q: it[2] + ' — «' + it[1] + '»', pick: j >= 0 ? it[3][j] : '', right: it[3][it[4]], why: '' }); doneN++; if (tooHard(list, k)) { doneN += list.length - k - 1; st.i++; return next(); } listening(k + 1); };
    stg.addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (b) pickIt(+b.dataset.j); });
    T.keyFn = e => { const n = +e.key; if (n >= 1 && n <= order.length) { e.preventDefault(); pickIt(order[n - 1]); } else if (e.key === ' ') { e.preventDefault(); play(); } };
  }
  function speaking(k) {
    const list = D().speaking || [];
    if (k >= list.length) { st.i++; return next(); }
    const t = list[k];
    const stg = frame('speaking', (k + 1) + ' из ' + list.length, '<p class="prompt" lang="en">' + esc(t.prompt) + '</p><p class="small muted" style="margin:-4px 0 12px">' + esc(t.ru) + ' Говорите ' + (t.sec >= 90 ? 'полторы минуты' : 'минуту') + '; можно и печатать.</p>' +
      '<div id="sb"></div><div class="row" style="margin-top:12px"><button type="button" class="btn red" id="sd">Готово</button></div>');
    const sb = T.speakBox($('#sb', stg), { limit: t.sec, big: true });
    $('#sd', stg).addEventListener('click', async () => {
      await sb.stop();
      st.speak.push({ prompt: t.prompt, text: sb.text, sec: Math.max(1, sb.seconds) });
      doneN++; speaking(k + 1);
    });
  }
}

function results(main, st) {
  T.keyFn = null;
  const s = {}, lab = {};
  ['grammar', 'vocab', 'reading', 'listening'].forEach(p => { if (!st.skipped[p] && st.ans[p].length) { s[p] = score(st.ans[p]); lab[p] = T.levelLabel(s[p]); } });
  const spoken = st.speak.filter(x => T.words(x.text) >= 3), aiOk = T.aiReady();
  /* parts not taken this time keep their last result, so one part can be retaken on its own */
  const prev = T.set().levelTest || {}, prevN = prev.n || {}, prevS = prev.s || {};
  const merged = () => Object.assign({}, prevN, s);
  const kept = () => Object.keys(prevN).filter(k => s[k] == null && prevS[k]);
  const overall = () => { const n = merged(), v = Object.keys(n).map(k => n[k]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const save = () => {
    const o = T.levelLabel(overall()); if (o === '—') return;
    const ss = {}; kept().forEach(k => { ss[k] = prevS[k]; }); Object.assign(ss, lab);
    const rec = { d: T.today(), o, s: ss, n: merged() };
    const hist = (Array.isArray(T.set().levelHist) ? T.set().levelHist : []).filter(h => h.d !== rec.d).concat([{ d: rec.d, o }]).slice(-20);
    T.saveSettings({ levelTest: rec, levelHist: hist });
  };
  const draw = () => {
    const o = overall(), ol = T.levelLabel(o);
    const rows = PARTS.filter(p => lab[p[0]] || (p[0] === 'speaking' && spoken.length)).map(p => '<div class="hbar"><span>' + esc(p[1]) + '</span><span class="tr"><i style="width:' + Math.round(((s[p[0]] || 0) / 6) * 100) + '%;background:var(--' + (p[0] === 'speaking' ? 'red' : 'blue') + ')"></i></span><b>' + esc(String(lab[p[0]] || (aiOk ? '…' : '—')).replace('ниже ', '<')) + '</b></div>').join('');
    const weak = Object.keys(s).sort((a, b) => s[a] - s[b])[0];
    const TIP = { grammar: ['#grammar', 'Грамматика: начните с тем своего уровня и тренажёров.'], vocab: ['#cards', 'Лексика: каждый день по 10–20 новых слов в «Карточках».'], reading: ['#texts', 'Чтение: статья дня в «Текстах», с переводом слов по нажатию.'], listening: ['#shadow', 'Аудирование: Shadowing — слушать и повторять за диктором.'], speaking: ['#speak', 'Говорение: «Take the floor» — короткие выступления с разбором.'] };
    $('#rhead', main).innerHTML = T.hero({ kicker: 'Level test · результат', title: ol === '—' ? (spoken.length ? 'Говорение' : 'Нет<br>ответов') : esc(ol), claim: ol === '—' ? (!spoken.length ? 'Вы пропустили все части. Попробуйте ещё раз.' : aiOk ? 'Ваши устные ответы оценивает ' + T.aiName() + ': уровень появится ниже.' : 'Устную часть оценивает ' + T.aiName() + ', а сейчас он недоступен. Подключите ' + T.aiName() + ' (меню ☰ → AI) и пройдите говорение ещё раз или скопируйте запрос ниже в чат с ' + T.aiName() + '.') : 'Общий уровень по пройденным частям. Это ориентир, а не экзамен: тест короткий, а погрешность — примерно полуровня.', pic: T.pic.level(ol === '—' ? '' : ol) }) +
      (rows ? '<div class="hbars" style="margin:0 0 20px">' + rows + '</div>' : '') +
      (kept().length ? '<p class="small muted" style="margin:-8px 0 18px">В общем уровне учтены прошлые результаты: ' + kept().map(k => esc(PART_RU[k]) + ' ' + esc(prevS[k])).join(', ') + ' (' + esc(String(prev.d || '').split('-').reverse().join('.')) + ').</p>' : '') +
      (weak && TIP[weak] ? '<div class="note b">Что подтянуть первым — <b>' + esc(PART_RU[weak]) + '</b>. ' + esc(TIP[weak][1]) + ' <a href="' + TIP[weak][0] + '">Открыть</a></div>' : '');
  };
  main.innerHTML = '<div id="rhead"></div><div id="spk"></div><div id="rev"></div><div class="row" style="margin-top:22px"><button type="button" class="btn red" id="again">Пройти ещё раз</button><a class="btn ghost" href="#today">К плану</a></div>';
  draw(); save(); T.log('level');
  if (!st.skipped.listening && st.ans.listening.length) T.undefer('level:listening');
  if (spoken.length) T.undefer('level:speaking');
  $('#again', main).addEventListener('click', () => intro(main));
  if (spoken.length) {
    const host = $('#spk', main);
    host.innerHTML = '<h3 class="disp" style="font-size:22px;margin:24px 0 10px">Говорение</h3><div id="spfb"></div>';
    const text = spoken.map((x, n) => 'Answer ' + (n + 1) + ': ' + x.text).join('\n\n');
    const sec = spoken.reduce((a, x) => a + x.sec, 0), nw = T.words(text);
    T.feedbackFlow($('#spfb', host), { mode: 'speak', task: 'Level test. Two spoken answers: (1) ' + spoken.map(x => x.prompt).join(' (2) '), text, sec, words: nw, wpm: sec >= 10 ? Math.round(nw / (sec / 60)) : 0 }, {
      label: T.aiName() + ' оценивает говорение',
      onResult: fb => { const lv = String(fb.level || '').toUpperCase().replace(/\s/g, ''); if (SPK[lv] != null) { s.speaking = SPK[lv]; lab.speaking = lv; draw(); save(); } }
    });
  }
  const wrong = [];
  ['grammar', 'vocab', 'reading', 'listening'].forEach(p => (st.ans[p] || []).forEach(a => { if (!a.ok) wrong.push(Object.assign({ p }, a)); }));
  if (wrong.length) $('#rev', main).innerHTML = '<h3 class="disp" style="font-size:22px;margin:26px 0 10px">Ошибки теста (' + wrong.length + ')</h3><div class="list">' +
    wrong.map(a => '<div class="li"><span class="tx"><span class="small muted">' + esc(PART_RU[a.p]) + ' · ' + esc(a.lv) + '</span><br><span lang="en">' + gapHTML(a.q) + '</span><br>' +
      (a.pick ? '<del lang="en">' + esc(a.pick) + '</del> ' : '<span class="small muted">не знаю</span> ') + '→ <ins lang="en">' + esc(a.right) + '</ins>' + (a.why ? '<br><span class="small">' + esc(a.why) + '</span>' : '') + '</span></div>').join('') + '</div>';
}
})();
