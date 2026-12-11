/* Grammar: topics, rules and traps, exercises, diagnostic, extra exercises from Claude. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const COL = { red: 'r', blue: 'b', yellow: 'y' };
const NONE = ['—', '-', '–'];
const gram = id => (T.S.gram || {})[id] || {};
function saveGram(id, patch) { T.S.gram[id] = Object.assign({}, T.S.gram[id] || {}, patch); T.touch('gram'); }
const gapHTML = q => esc(q).replace(/_{2,}/g, '<span class="blank" aria-label="gap">&nbsp;</span>');
function fill(q, opt) {
  let s = NONE.indexOf(String(opt).trim()) >= 0 || !String(opt).trim() ? q.replace(/_{2,}\s?/, '') : q.replace(/_{2,}/, opt);
  s = s.replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+([.,!?])/g, '$1').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function topicPic(n, color) {
  const c = { red: 'pr', blue: 'pb', yellow: 'py' }[color] || 'pr', tc = color === 'yellow' ? 'tk' : 'tp';
  return '<svg viewBox="0 0 500 400" role="img" aria-label="Topic ' + n + '"><rect class="pk" x="40" y="40" width="16" height="320"/><rect class="pk" x="40" y="344" width="420" height="16"/>' +
    '<circle class="' + c + ' pop" cx="290" cy="190" r="140"/><g transform="rotate(-30 290 190)"><text x="290" y="190" class="st ' + tc + '" font-size="120" text-anchor="middle" dominant-baseline="central">' + String(n).padStart(2, '0') + '</text></g>' +
    '<rect class="' + (color === 'blue' ? 'py' : 'pb') + '" x="410" y="0" width="56" height="110"/></svg>';
}
function weakest() {
  return (T.grammar || []).slice().sort((a, b) => {
    const ga = gram(a.id), gb = gram(b.id);
    const ka = (ga.diag === false ? 0 : 2) + (ga.lv || 0) * 2 + (ga.n ? 1 : 0), kb = (gb.diag === false ? 0 : 2) + (gb.lv || 0) * 2 + (gb.n ? 1 : 0);
    return ka - kb || (ga.last || 0) - (gb.last || 0);
  });
}
T.weakTopic = () => weakest()[0];

/* ================= home ================= */
function home(main) {
  const G = T.grammar || [], lv = G.map(g => gram(g.id).lv || 0), mastered = lv.filter(x => x >= 3).length;
  const diagDone = G.some(g => gram(g.id).diag !== undefined);
  const rec = weakest().slice(0, 3);
  main.innerHTML = T.hero({ kicker: 'Grammar', title: '→ Грамматика<br>для речи', claim: G.length + ' ' + T.plural(G.length, 'тема', 'темы', 'тем') + ', где русскоязычные ошибаются чаще всего и которые нужны в живой речи. Примеры и из политологии, и из жизни. Коротко правило, затем ловушки и упражнения: выбор, пропуск, исправление ошибки и перевод вслух.', pic: T.pic.grammar(lv, mastered) }) +
    '<div id="gwrap"><div class="card ' + (diagDone ? '' : 'r') + '"><div class="row" style="justify-content:space-between"><div><h3>Диагностика · ' + G.length + ' ' + T.plural(G.length, 'вопрос', 'вопроса', 'вопросов') + '</h3><p style="margin:0">' + (diagDone ? 'Можно пройти ещё раз, чтобы увидеть прогресс.' : 'Около десяти минут: по одному вопросу на тему. Покажет, с чего начать.') + '</p></div><button class="btn ' + (diagDone ? 'ghost' : 'red') + '" id="diag" type="button">' + (diagDone ? 'Пройти снова' : 'Начать диагностику') + '</button></div></div>' +
    '<p class="kicker" style="margin-top:26px">Рекомендуем сейчас</p><div class="chips" style="margin-bottom:24px">' + rec.map(g => '<button type="button" class="chip" data-t="' + g.id + '">' + esc(g.title) + '</button>').join('') + '</div>' +
    '<div class="grid" id="tps">' + G.map((g, i) => {
      const s = gram(g.id), best = s.best || 0;
      return '<button type="button" class="card tile ' + (COL[g.color] || '') + '" data-t="' + g.id + '"><span class="row" style="justify-content:space-between;width:100%"><span class="num" style="font-size:26px;color:var(--muted)">' + String(i + 1).padStart(2, '0') + '</span>' +
        (s.lv >= 3 ? '<span class="tag b">освоено</span>' : s.diag === false ? '<span class="tag r">слабое место</span>' : s.n ? '<span class="tag y">в работе</span>' : '') + '</span><b class="disp" style="font-size:18px">' + esc(g.title) + '</b><span class="muted">' + esc(g.ru) + '</span>' +
        '<span class="meter" style="width:100%;grid-template-columns:minmax(0,1fr) 44px"><span class="tr"><i style="width:' + best + '%;background:var(--red)"></i></span><b>' + (s.n ? best + '%' : '—') + '</b></span></button>';
    }).join('') + '</div></div>';
  $('#gwrap', main).addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (b) { topicPage(main, T.topicById[b.dataset.t]); return; }
    if (e.target.closest('#diag')) diagnostic(main);
  });
}

/* ================= topic page ================= */
function topicPage(main, tp) {
  window.scrollTo(0, 0);
  const n = (T.grammar || []).indexOf(tp) + 1, s = gram(tp.id);
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:6px"><p class="kicker" style="margin:0">Grammar · ' + String(n).padStart(2, '0') + '</p><button class="btn ghost sm" id="back" type="button">← Все темы</button></div>' +
    T.hero({ kicker: tp.ru, title: '→ ' + esc(tp.title), claim: tp.lead, pic: topicPic(n, tp.color), extra: '<div class="row" style="margin-top:20px"><button class="btn red" id="prac" type="button">Упражнения · ' + tp.ex.length + '</button>' + (s.n ? '<span class="muted small">лучший результат ' + (s.best || 0) + '%</span>' : '') + '</div>' }) +
    tp.sec.map((x, i) => '<section style="margin:0 0 30px"><div class="bar ' + ['r', 'b', 'y'][i % 3] + '" style="width:64px"></div><h2 class="disp">' + esc(x[0]) + ' —</h2><p style="margin-top:12px;font-size:18px">' + esc(x[1]) + '</p>' +
      (x[2] && x[2].length ? '<div class="list" style="margin-top:12px">' + x[2].map(e => '<div class="li"><div class="tx"><div class="en"><b>' + esc(e[0]) + '</b></div><div class="ru">' + esc(e[1]) + '</div></div>' + T.sayBtn(e[0], '') + '</div>').join('') + '</div>' : '') + '</section>').join('') +
    (tp.traps && tp.traps.length ? '<section class="card r"><p class="kicker">Ловушки для русскоязычных</p><div>' + tp.traps.map(t => '<div class="edit"><div class="w"><del>' + esc(t[0]) + '</del> → <ins>' + esc(t[1]) + '</ins></div><div class="why">' + esc(t[2]) + '</div></div>').join('') + '</div></section>' : '') +
    '<div class="row" style="margin-top:8px"><button class="btn red" id="prac2" type="button">Упражнения · ' + tp.ex.length + '</button><button class="btn ghost" id="more" type="button">Ещё 8 упражнений от ' + T.aiName() + '</button><button class="btn ghost" id="intr" type="button">Перевод фраз на эту тему</button>' +
    (T.drillsFor ? T.drillsFor(tp.id) : []).map(d => '<button class="btn ghost" type="button" data-drill="' + d.id + '">Тренажёр: ' + esc(d.title) + '</button>').join('') + '</div>';
  T.$$('[data-drill]', main).forEach(b => b.addEventListener('click', () => T.start('drills', { set: b.dataset.drill })));
  const back = { label: tp.title, go: () => topicPage(main, tp) };
  $('#back', main).addEventListener('click', () => home(main));
  const go = () => runEx(main, T.shuffle(tp.ex).map(ex => ({ ex, topic: tp.id })), { title: tp.title, back, topic: tp.id });
  $('#prac', main).addEventListener('click', go); $('#prac2', main).addEventListener('click', go);
  $('#more', main).addEventListener('click', e => moreEx(main, tp, back, e.currentTarget));
  $('#intr', main).addEventListener('click', () => T.start('interpret', { n: 8, topics: [tp.id] }));
}

/* ================= exercises ================= */
function runEx(main, items, opts) {
  let i = 0; const res = [];
  window.scrollTo(0, 0);
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:10px"><p class="kicker" style="margin:0">' + esc(opts.title) + ' · <span id="cnt"></span></p><button class="btn ghost sm" id="quit" type="button">Завершить</button></div><div class="prog"><i id="pg"></i></div><div id="stage"></div>';
  $('#quit', main).addEventListener('click', finish);
  const stage = $('#stage', main);
  show();
  function show() {
    if (i >= items.length) return finish();
    const it = items[i], ex = it.ex, tp = T.topicById[it.topic] || {}, kind = ex[0];
    const why = String((kind === 'mc' ? ex[4] : ex[3]) || '');
    $('#cnt', main).textContent = (i + 1) + ' / ' + items.length; $('#pg', main).style.width = (i / items.length * 100) + '%';
    let h = '<div class="stage ' + (COL[tp.color] || '') + ' rise">' + (opts.mixed ? '<span class="tag" style="margin-bottom:12px;display:inline-block">' + esc(tp.title || '') + '</span>' : '');
    if (kind === 'mc') h += '<p class="kicker">Выберите вариант</p><p class="prompt">' + gapHTML(ex[1]) + '</p><div class="opts">' + ex[2].map((o, k) => '<button type="button" class="opt" data-o="' + k + '"><span class="tag o">' + (k + 1) + '</span> ' + esc(o === '—' ? '— (ничего)' : o) + '</button>').join('') + '</div>';
    else if (kind === 'gap') h += '<p class="kicker">Вставьте пропущенное</p><p class="prompt">' + gapHTML(ex[1]) + '</p><input type="text" id="gi" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Missing word">';
    else h += '<p class="kicker">' + (kind === 'fix' ? 'Найдите и исправьте ошибку' : 'Переведите на английский') + '</p><p class="prompt">' + esc(ex[1]) + '</p><div id="ab"></div>';
    if (kind !== 'mc') h += '<div class="row" id="acts" style="margin-top:12px"><button class="btn red" id="chk" type="button">Проверить</button><button class="btn ghost" id="skip" type="button">Не знаю</button></div>';
    h += '<div id="out" style="margin-top:8px"></div></div>';
    stage.innerHTML = h;
    let box = null, done = false;
    if (kind === 'fix' || kind === 'tr') { box = T.answerBox($('#ab', stage), { onEnter: () => check(false), placeholder: kind === 'fix' ? 'Corrected sentence' : 'Your translation' }); if (kind === 'fix') box.text = ex[1]; }
    if (kind === 'gap') { const gi = $('#gi', stage); gi.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(false); } }); if (!window.matchMedia('(pointer:coarse)').matches) gi.focus(); }
    if (kind === 'mc') {
      $('.opts', stage).addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b && !done) check(false, +b.dataset.o); });
      T.keyFn = e => { const k = +e.key; if (k >= 1 && k <= ex[2].length && !done) { e.preventDefault(); check(false, k - 1); } };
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
        T.$$('.opt', stage).forEach((b, k) => { b.disabled = true; if (k === ex[3]) b.classList.add('good'); else if (k === pick) b.classList.add('bad'); });
        rightS = fill(ex[1], ex[2][ex[3]]); wrongS = fill(ex[1], user);
      } else if (kind === 'gap') {
        const gi = $('#gi', stage); user = gi.value.trim();
        const allowNone = ex[2].some(a => NONE.indexOf(a) >= 0);
        if (!user && !skip && !allowNone) { gi.focus(); return; }
        const noneOk = allowNone && (!user || NONE.indexOf(user) >= 0);
        const ck = skip || noneOk ? null : T.check(user, ex[2].filter(a => NONE.indexOf(a) < 0));
        verdict = !skip && (noneOk || (ck && ck.ok)) ? 'correct' : 'wrong';
        if (ck && ck.ok) fixes = ck.fixes;
        gi.readOnly = true; right = ex[2].filter(a => NONE.indexOf(a) < 0)[0] || '— (ничего)';
        rightS = fill(ex[1], ck && ck.ok ? ck.ans : ex[2][0]); wrongS = fill(ex[1], user || '—');
      } else {
        await box.stop(); user = box.text;
        if (!user && !skip) { box.focus(); return; }
        if (!skip && kind === 'fix' && T.check(user, [ex[1]]).ok) { T.toast('Предложение не изменилось: найдите ошибку или нажмите «Не знаю».'); return; }
        done = true; box.lock(true); $('#acts', stage).hidden = true;
        const best = T.check(user, ex[2], { syn: kind === 'tr' }); right = best.ans;
        if (skip) verdict = 'skip';
        else if (best.ok) { verdict = 'correct'; fixes = best.fixes; syn = best.syn || []; }
        else if (T.aiReady() && T.set().autoCheck) {
          $('#out', stage).innerHTML = T.thinking(T.aiName() + ' проверяет…');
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
      done = true;
      const acts = $('#acts', stage); if (acts) acts.hidden = true;
      res.push({ it, verdict });
      if (verdict !== 'correct' && wrongS && rightS) {
        if (kind !== 'tr' || note) T.addMistake(kind === 'tr' ? user : wrongS, rightS, (note ? note + ' ' : '') + why, tp.title || 'grammar', kind === 'tr' ? ex[1] : '');
      }
      const V = { correct: ['good', '✓ Верно'], minor: ['mid', '≈ Почти верно'], wrong: ['bad', '✗ Неверно'], skip: ['bad', 'Ответ'] }[verdict];
      let o = '<div class="verdict ' + V[0] + '">' + V[1] + '</div>' + T.typoHTML(fixes) + T.synHTML(syn);
      if (kind === 'gap' && verdict !== 'correct') o += '<p class="answer">Правильно: <b>' + esc(right) + '</b></p>';
      if ((kind === 'fix' || kind === 'tr') && verdict !== 'correct') o += (user && verdict !== 'skip' ? '<p class="answer">' + T.diffHTML(user, right) + '</p>' : '') + '<p class="answer"><b>' + esc(right) + '</b></p>';
      if (note) o += '<div class="note">' + esc(note) + '</div>';
      if (why) o += '<p style="margin-top:8px">' + esc(why) + '</p>';
      o += '<div class="row" style="margin-top:12px">' + T.sayBtn(rightS || right, 'Listen') + '<button class="btn red" type="button" id="nx">Дальше →</button></div>';
      const out = $('#out', stage); out.innerHTML = o;
      const next = () => { i++; show(); };
      $('#nx', out).addEventListener('click', next); $('#nx', out).focus({ preventScroll: true });
      T.keyFn = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } };
      out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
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
    T.log('grammar');
    const wrong = res.filter(r => r.verdict !== 'correct');
    window.scrollTo(0, 0);
    main.innerHTML = T.hero({ kicker: esc(opts.title) + ' · итог', title: pct + '%<br>' + (pct >= 85 ? 'отлично —' : pct >= 60 ? 'неплохо —' : 'есть над чем работать —'), claim: opts.diag ? 'Темы с ошибками отмечены как слабые места: начните с них.' : wrong.length ? 'Ошибки добавлены в колоду повторения: через день-два они вернутся в Review.' : 'Без ошибок. Закрепите тему переводом фраз вслух.', pic: T.pic.grammar((T.grammar || []).map(g => gram(g.id).lv || 0), (T.grammar || []).filter(g => (gram(g.id).lv || 0) >= 3).length) }) +
      (wrong.length ? '<p class="kicker">Ошибки</p><div class="list">' + wrong.map(r => { const ex = r.it.ex; return '<div class="li"><div class="tx"><div class="en">' + esc(ex[0] === 'tr' ? ex[1] : ex[0] === 'mc' ? fill(ex[1], ex[2][ex[3]]) : ex[0] === 'gap' ? fill(ex[1], ex[2][0]) : ex[2][0]) + '</div>' + (opts.diag || opts.mixed ? '<div class="ru">' + esc((T.topicById[r.it.topic] || {}).title || '') + '</div>' : '') + '</div></div>'; }).join('') + '</div>' : '') +
      '<div class="row" style="margin-top:22px">' + (opts.topic ? '<button class="btn red" id="again" type="button">Ещё раз</button>' : '') + '<button class="btn" id="bk" type="button">' + esc(opts.back.label) + '</button>' + (opts.back.label === 'Все темы' ? '' : '<button class="btn ghost" id="all" type="button">Все темы</button>') + '</div>';
    const a = $('#again', main); if (a) a.addEventListener('click', () => runEx(main, T.shuffle(items), opts));
    $('#bk', main).addEventListener('click', () => opts.back.go());
    const al = $('#all', main); if (al) al.addEventListener('click', () => home(main));
  }
}

function diagnostic(main) {
  const items = (T.grammar || []).map(g => { const quick = g.ex.filter(x => x[0] === 'mc' || x[0] === 'gap'); return { ex: T.pick(quick.length ? quick : g.ex), topic: g.id }; });
  runEx(main, items, { title: 'Диагностика', diag: true, mixed: true, back: { label: 'Все темы', go: () => home(main) } });
}

function validEx(x) {
  if (!Array.isArray(x) || typeof x[1] !== 'string' || !Array.isArray(x[2]) || !x[2].length || !x[2].every(a => typeof a === 'string' && a.length < 300)) return false;
  if (x[0] === 'mc') return x[2].length >= 2 && Number.isInteger(x[3]) && x[3] >= 0 && x[3] < x[2].length && /_{2,}/.test(x[1]);
  if (x[0] === 'gap') return /_{2,}/.test(x[1]);
  return x[0] === 'fix' || x[0] === 'tr';
}
async function moreEx(main, tp, back, btn) {
  if (!T.aiReady()) { T.toast(T.aiBlockMsg(), 4500); return; }
  const label = btn.innerHTML; btn.disabled = true; btn.innerHTML = T.aiName() + ' составляет упражнения…';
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
    const items = (Array.isArray(arr) ? arr : []).filter(validEx).slice(0, 10).map(ex => ({ ex: ex.map(v => typeof v === 'string' ? v.slice(0, 400) : v), topic: tp.id }));
    if (!items.length) throw { code: 'invalid_json' };
    runEx(main, items, { title: tp.title + ' · от ' + T.aiName(), back, topic: tp.id });
  } catch (e) { btn.disabled = false; btn.innerHTML = label; T.toast(T.aiError(e), 4500); }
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
