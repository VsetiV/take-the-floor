/* Speaking: timed tasks with feedback, 4/3/2 fluency sprint, shadowing and retelling. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const KIND = { q: 'Question · 45 сек', long: 'Long turn · 2 мин', debate: 'Debate · 90 сек', retell: 'Retell · 2 мин', sprint: '4/3/2 Sprint' };
const PH_CATS = { q: ['op', 'ev', 'bt', 'cn'], long: ['st', 'ce', 'ev', 'cn'], debate: ['ag', 'cc', 'ev', 'cn'] };
/* everyday topics get conversational phrases: stories, reactions, conversation glue */
const PH_G = { q: ['op', 'fi', 'ex', 'fe'], long: ['ex', 'fi', 'fe', 'cn'], debate: ['ag', 'cc', 'fi', 'cn'] };
const bestWpm = () => Math.max(0, ...T.attemptsList('speak').map(a => a.wpm || 0).filter(w => w < 260));

function phrasesFor(task) {
  let ids = (task.ph || []).filter(id => T.phraseById[id]);
  if (ids.length < 4) ((task.g ? PH_G : PH_CATS)[task.kind] || PH_CATS.q).forEach(cat => { const opts = (T.phrases || []).filter(p => p[1] === cat && ids.indexOf(p[0]) < 0); if (opts.length && ids.length < 4) ids.push(T.pick(opts)[0]); });
  return ids.map(id => T.phraseById[id]);
}
function eraPic(era) {
  return '<svg viewBox="0 0 500 400" role="img" aria-label="' + esc(era) + '"><rect class="pb" x="24" y="0" width="34" height="250"/><rect class="py" x="0" y="300" width="200" height="100"/><rect class="pk" x="90" y="60" width="390" height="12"/>' +
    '<circle class="pr pop" cx="320" cy="230" r="140"/><g transform="rotate(-30 320 230)"><text x="320" y="230" class="st tp" font-size="' + (String(era).length > 6 ? 46 : String(era).length > 4 ? 58 : 76) + '" text-anchor="middle" dominant-baseline="central">' + esc(era) + '</text></g></svg>';
}

/* ================= one speaking task ================= */
/* task: {kind, id, label, prompt, points, pro, con, ph, limit, prep, ctx}; back: {label, go} */
T.speakTask = function (main, task, back) {
  const prev = T.attemptsList('speak').filter(a => a.task === task.id);
  const ph = phrasesFor(task);
  let side = '';
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:14px"><p class="kicker" style="margin:0">' + esc(task.label || KIND[task.kind] || '') + (prev.length ? ' · попытка ' + (prev.length + 1) : '') + '</p><button class="btn ghost sm" id="back" type="button">← ' + esc(back.label) + '</button></div>' +
    '<div class="stage r rise"><p class="prompt">' + esc(task.prompt) + '</p>' +
    (task.points ? '<p class="kicker">Расскажите о том, что</p><ul class="points">' + task.points.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
    (task.pro ? '<div class="seg" id="side" style="margin:4px 0 14px"><button type="button" data-s="for" aria-pressed="false">For · За</button><button type="button" data-s="against" aria-pressed="false">Against · Против</button></div><div id="args"></div>' : '') +
    '<div class="row" style="margin-top:14px">' + T.sayBtn(task.prompt, 'Listen') + '</div>' +
    '<details class="more" style="margin-top:12px"><summary>Фразы, которые помогут (' + ph.length + ')</summary><div class="list" style="margin-top:8px">' + ph.map(p => '<div class="li"><div class="tx"><b>' + esc(p[2]) + '</b> <span class="ru">' + esc(p[3]) + '</span></div></div>').join('') + '</div></details></div>' +
    '<div id="prep"></div><div id="sp"></div><div id="res"></div>';
  $('#back', main).addEventListener('click', () => back.go());
  if (task.pro) {
    $('#side', main).addEventListener('click', e => {
      const b = e.target.closest('[data-s]'); if (!b) return; side = b.dataset.s;
      T.$$('#side button', main).forEach(x => x.setAttribute('aria-pressed', x === b));
      const args = side === 'for' ? task.pro : task.con;
      $('#args', main).innerHTML = '<p class="kicker">Возможные аргументы</p><ul class="points">' + args.map(a => '<li>' + esc(a) + '</li>').join('') + '</ul>';
    });
  }
  const prep = $('#prep', main), sp = $('#sp', main), res = $('#res', main);
  let sb = null, finished = false;
  if (task.prep) {
    let left = task.prep;
    prep.innerHTML = '<div class="card y"><p class="kicker">Подготовка</p><div class="row" style="justify-content:space-between"><div class="timerbig" id="pt">' + T.fmtTime(left) + '</div><button class="btn red" id="skip" type="button">Начать говорить</button></div><p class="hint" style="margin-top:10px">Продумайте 3–4 пункта и одну фразу для начала. Записывать полные предложения не нужно.</p></div>';
    const iv = setInterval(() => { left--; const el = $('#pt', prep); if (!el) { clearInterval(iv); return; } el.textContent = T.fmtTime(left); if (left <= 0) { clearInterval(iv); go(true); } }, 1000);
    $('#skip', prep).addEventListener('click', () => { clearInterval(iv); go(false); });
  } else go(false);

  function go(timeUp) {
    prep.innerHTML = timeUp ? '<p class="note">Время подготовки вышло: нажмите микрофон и говорите.</p>' : '';
    sp.innerHTML = '<div class="stage"><div id="sb"></div><div class="row" style="margin-top:14px"><button class="btn red" id="done" type="button">Готово: разбор</button><button class="btn ghost" id="reset" type="button">Начать заново</button></div></div>';
    sb = T.speakBox($('#sb', sp), { limit: task.limit, big: true, onLimit: () => { T.toast('Время вышло. Нажмите «Готово», чтобы получить разбор.'); const d = $('#done', sp); if (d) d.focus(); } });
    $('#done', sp).addEventListener('click', done);
    $('#reset', sp).addEventListener('click', () => { sb.stop(); sb.reset(); });
  }
  async function done() {
    if (finished) return;
    await sb.stop();
    const text = sb.text, sec = Math.max(1, sb.seconds), words = T.words(text), wpm = sec >= 10 ? Math.round(words / (sec / 60)) : null;
    if (words < 3) { T.toast('Пока нечего разбирать: скажите хотя бы пару предложений.'); return; }
    finished = true; T.$$('#sp button', main).forEach(b => { b.disabled = true; }); sb.ta.readOnly = true;
    const a = T.addAttempt({ kind: 'speak', sub: task.kind, task: task.id, title: String(task.prompt).slice(0, 160), text: text.slice(0, 4000), sec, words, wpm, side });
    T.log('speak'); T.log('words', words);
    const last = prev[prev.length - 1];
    const delta = (k, v) => last && last[k] && v ? ' <span class="small ' + (v >= last[k] ? '' : 'muted') + '">' + (v >= last[k] ? '+' : '') + (v - last[k]) + '</span>' : '';
    res.innerHTML = '<div class="stats rise"><div class="stat"><div class="bar r"></div><div class="num">' + T.fmtTime(sec) + '</div><p>время</p></div><div class="stat"><div class="bar"></div><div class="num">' + words + delta('words', words) + '</div><p>слов</p></div><div class="stat"><div class="bar b"></div><div class="num">' + (wpm || '—') + delta('wpm', wpm) + '</div><p>слов в минуту' + (wpm ? (wpm < 80 ? ': пока медленно, цель 100+' : wpm < 110 ? ': хороший темп' : ': беглая речь') : '') + '</p></div></div><div id="fb"></div><div class="row" id="next" style="margin-top:22px"></div>';
    const fbHost = $('#fb', res);
    const o = { mode: 'speak', task: task.prompt + (side ? ' (the learner argues ' + side + ' the motion)' : '') + (task.ctx ? '\n' + task.ctx : ''), text, sec, words, wpm };
    const opts = { onResult: fb => { a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); }, onShadow: shadowModal };
    if (T.set().autoCheck || !T.aiReady()) T.feedbackFlow(fbHost, o, opts);
    else { fbHost.innerHTML = '<button class="btn red" type="button">Получить разбор от Claude</button>'; T.$('button', fbHost).addEventListener('click', () => T.feedbackFlow(fbHost, o, opts)); }
    $('#next', res).innerHTML = '<button class="btn" id="again" type="button">Ещё раз эту же тему</button><button class="btn ghost" id="other" type="button">' + esc(back.label) + '</button>';
    $('#again', res).addEventListener('click', () => T.speakTask(main, task, back));
    $('#other', res).addEventListener('click', () => back.go());
  }
};

function shadowModal(text) {
  T.modal('<p class="kicker">Образец</p><h2 class="disp">Прочитайте вслух —</h2><p class="hint" style="margin-top:10px">Прослушайте, затем прочитайте вслух два раза в том же темпе. После этого повторите задание: вторая попытка почти всегда лучше.</p><div class="better">' + esc(text) + '</div>' +
    '<div class="row" style="margin-top:14px">' + T.sayBtn(text, 'Listen') + '<button class="btn ghost sm" type="button" data-say="' + esc(text) + '" data-rate="0.8">Медленно</button><button class="btn sm" type="button" data-close>Закрыть</button></div>');
}

/* ================= 4/3/2 sprint ================= */
function sprintRun(main, topic, short, back) {
  const lims = short ? [120, 90, 60] : [240, 180, 120], rounds = [];
  let r = 0, sb = null, closing = false;
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:14px"><p class="kicker" style="margin:0">4/3/2 Sprint</p><button class="btn ghost sm" id="back" type="button">← ' + esc(back.label) + '</button></div>' +
    '<div class="stage r"><p class="prompt">' + esc(topic.prompt) + '</p>' + (topic.points ? '<ul class="points">' + topic.points.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') + '</div><div id="rd"></div>';
  $('#back', main).addEventListener('click', () => back.go());
  const rd = $('#rd', main);
  round();
  function round() {
    closing = false;
    rd.innerHTML = '<div class="stage"><p class="kicker">Раунд ' + (r + 1) + ' из 3 · ' + T.fmtTime(lims[r]) + '</p><h2 class="disp">' + ['Расскажите всё, что можете', 'То же самое, но быстрее', 'Ещё быстрее и увереннее'][r] + ' —</h2>' +
      '<p style="margin-top:10px">' + ['Не останавливайтесь, даже если ошибаетесь. Главное — говорить без пауз.', 'Тот же рассказ, меньше времени. Уберите лишнее, говорите быстрее.', 'Финальный раунд: самые удачные фразы, максимальный темп.'][r] + '</p><div id="sb"></div><div class="row" style="margin-top:14px"><button class="btn red" id="fin" type="button">Закончить раунд</button></div></div>';
    sb = T.speakBox($('#sb', rd), { limit: lims[r], big: true, onLimit: finishRound });
    $('#fin', rd).addEventListener('click', finishRound);
  }
  async function finishRound() {
    if (closing) return; closing = true;
    await sb.stop();
    const text = sb.text, sec = Math.max(1, sb.seconds), words = T.words(text);
    rounds.push({ text, sec, words, wpm: sec >= 10 ? Math.round(words / (sec / 60)) : 0 });
    r++;
    if (r < 3) {
      const x = rounds[r - 1];
      rd.innerHTML = '<div class="card y rise"><p class="kicker">Раунд ' + r + ' готов</p><div class="stats"><div class="stat"><div class="num">' + x.words + '</div><p>слов</p></div><div class="stat"><div class="num">' + (x.wpm || '—') + '</div><p>слов в минуту</p></div></div><p>Следующий раунд: то же самое за ' + T.fmtTime(lims[r]) + '.</p><button class="btn red" id="nx" type="button">Начать раунд ' + (r + 1) + '</button></div>';
      $('#nx', rd).addEventListener('click', round);
    } else results();
  }
  function results() {
    const totalW = rounds.reduce((s, x) => s + x.words, 0), last = rounds[2], max = Math.max(1, ...rounds.map(x => x.wpm));
    const a = T.addAttempt({ kind: 'speak', sub: 'sprint', task: topic.id, title: String(topic.prompt).slice(0, 160), text: last.text.slice(0, 4000), sec: last.sec, words: last.words, wpm: last.wpm, rounds: rounds.map(x => ({ sec: x.sec, words: x.words, wpm: x.wpm })) });
    T.log('speak'); T.log('words', totalW);
    const gain = rounds[0].wpm ? Math.round((last.wpm - rounds[0].wpm) / rounds[0].wpm * 100) : 0;
    rd.innerHTML = '<div class="rise"><p class="kicker">Итог спринта</p><h2 class="disp">' + (gain > 0 ? 'Темп вырос на ' + gain + '% —' : 'Спринт завершён —') + '</h2>' +
      '<div class="hbars" style="margin:18px 0">' + rounds.map((x, i) => '<div class="hbar"><span>Раунд ' + (i + 1) + ' · ' + T.fmtTime(lims[i]) + '</span><span class="tr"><i style="width:' + Math.round(x.wpm / max * 100) + '%;background:' + ['var(--yellow)', 'var(--blue)', 'var(--red)'][i] + '"></i></span><b>' + x.wpm + '</b></div>').join('') + '</div>' +
      '<p class="muted small">Слов в минуту по раундам. Всего сказано ' + totalW + ' слов.</p><div id="fb"></div><div class="row" style="margin-top:20px"><button class="btn red" id="fbb" type="button">Разбор последнего раунда</button><button class="btn ghost" id="bk" type="button">' + esc(back.label) + '</button></div></div>';
    $('#bk', rd).addEventListener('click', () => back.go());
    $('#fbb', rd).addEventListener('click', e => {
      e.target.remove();
      T.feedbackFlow($('#fb', rd), { mode: 'speak', task: topic.prompt, text: last.text, sec: last.sec, words: last.words, wpm: last.wpm }, { onResult: fb => { a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); }, onShadow: shadowModal });
    });
  }
}

/* ================= Speak home ================= */
function taskFrom(kind, x) {
  const g = T.isG(x);
  if (kind === 'q') return { kind, g, id: x[0], prompt: x[1], limit: 45 };
  if (kind === 'long') return { kind, g, id: x.id, label: 'Long turn · ' + x.title, prompt: x.prompt, points: x.points, ph: x.ph, limit: 120, prep: 60 };
  return { kind, g, id: x.id, prompt: x.motion, pro: x.pro, con: x.con, limit: 90 };
}
function speakHome(main, tab) {
  tab = tab || 'q';
  const tries = {}; T.attemptsList('speak').forEach(a => { tries[a.task] = (tries[a.task] || 0) + 1; });
  const back = { label: 'Все темы', go: () => speakHome(main, tab) };
  const dom = T.set().domain || '', Q = T.byDomain(T.questions, dom), L = T.byDomain(T.longTurns, dom), D = T.byDomain(T.debates, dom);
  main.innerHTML = T.hero({ kicker: 'Speaking', title: '→ Take<br>the floor', claim: 'Говорите вслух по таймеру, Claude разбирает каждую попытку, а потом вы повторяете ту же тему. Вторая попытка — главный шаг: исправления закрепляются в речи.', pic: T.pic.speak(bestWpm()) }) +
    '<div class="tabs" role="tablist">' + [['q', 'Questions'], ['long', 'Long turn'], ['debate', 'Debate'], ['sprint', '4/3/2 Sprint'], ['hist', 'История']].map(t => '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + '</button>').join('') + '</div>' +
    (tab === 'hist' ? '' : '<div id="domh" style="margin-bottom:16px">' + T.domainSeg() + '</div>') + '<div id="pane"></div>';
  main.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) speakHome(main, b.dataset.tab); });
  if (tab !== 'hist') T.onDomain($('#domh', main), () => speakHome(main, tab));
  const pane = $('#pane', main);
  const mark = id => tries[id] ? '<span class="tag b">' + tries[id] + '×</span>' : '';
  if (tab === 'q') {
    pane.innerHTML = '<div class="row" style="margin-bottom:14px"><button class="btn red" id="rnd" type="button">Случайный вопрос</button><span class="muted small">45 секунд на ответ: мнение, причина, пример.</span></div><div class="list">' +
      Q.map((q, i) => '<button type="button" class="li tile" data-i="' + i + '" style="background:none;border-bottom:1px solid var(--line)"><span class="tx en">' + esc(q[1]) + '</span>' + mark(q[0]) + '</button>').join('') + '</div>';
    pane.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) T.speakTask(main, taskFrom('q', Q[+b.dataset.i]), back); });
    $('#rnd', pane).addEventListener('click', () => { const fresh = Q.filter(q => !tries[q[0]]); T.speakTask(main, taskFrom('q', T.pick(fresh.length ? fresh : Q)), back); });
  } else if (tab === 'long') {
    pane.innerHTML = '<p class="muted">Минута на подготовку, две минуты на рассказ по плану. Это формат IELTS Part 2 и короткого доклада на семинаре.</p><div class="grid">' +
      L.map((l, i) => '<button type="button" class="card tile' + ['r', 'b', 'y'][i % 3] + '" data-i="' + i + '"><span class="row" style="justify-content:space-between;width:100%"><b class="disp" style="font-size:17px">' + esc(l.title) + '</b>' + mark(l.id) + '</span><span class="muted">' + esc(l.prompt) + '</span></button>').join('') + '</div>';
    pane.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) T.speakTask(main, taskFrom('long', L[+b.dataset.i]), back); });
  } else if (tab === 'debate') {
    pane.innerHTML = '<p class="muted">Выберите сторону и защищайте её 90 секунд: тезис, два аргумента, пример, вывод.</p><div class="list">' +
      D.map((d, i) => '<button type="button" class="li tile" data-i="' + i + '" style="background:none;border-bottom:1px solid var(--line)"><span class="tx en">' + esc(d.motion) + '</span>' + mark(d.id) + '</button>').join('') + '</div>';
    pane.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) T.speakTask(main, taskFrom('debate', D[+b.dataset.i]), back); });
  } else if (tab === 'sprint') {
    let short = true;
    const sq = T.questions.filter(q => !T.isG(q)).slice(0, 18).concat(T.questions.filter(T.isG).slice(0, 12));
    const topics = L.map(l => ({ id: 'sp-' + l.id, prompt: l.prompt, points: l.points })).concat(T.byDomain(sq, dom).map(q => ({ id: 'sp-' + q[0], prompt: q[1] })));
    pane.innerHTML = '<div class="card r"><h3>Как это работает</h3><p>Одну и ту же тему вы рассказываете три раза подряд, каждый раз за меньшее время. Содержание уже готово, поэтому мозг тратит силы на скорость и связность. Это одна из самых проверенных техник развития беглости.</p>' +
      '<div class="seg" id="len" style="margin-top:8px"><button type="button" data-l="1" aria-pressed="true">2 / 1,5 / 1 мин</button><button type="button" data-l="0" aria-pressed="false">4 / 3 / 2 мин</button></div><div class="row" style="margin-top:16px"><button class="btn red" id="rnd" type="button">Случайная тема</button></div></div>' +
      '<div class="list">' + topics.map((t, i) => '<button type="button" class="li tile" data-i="' + i + '" style="background:none;border-bottom:1px solid var(--line)"><span class="tx en">' + esc(t.prompt) + '</span>' + mark(t.id) + '</button>').join('') + '</div>';
    $('#len', pane).addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; short = b.dataset.l === '1'; T.$$('#len button', pane).forEach(x => x.setAttribute('aria-pressed', x === b)); });
    pane.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) sprintRun(main, topics[+b.dataset.i], short, back); });
    $('#rnd', pane).addEventListener('click', () => sprintRun(main, T.pick(topics), short, back));
  } else {
    const list = T.attemptsList().filter(a => a.kind === 'speak' || a.kind === 'write' || a.kind === 'talk').reverse().slice(0, 60);
    pane.innerHTML = list.length ? '<div class="list">' + list.map(a => '<button type="button" class="li tile" data-a="' + esc(a.id) + '" style="background:none;border-bottom:1px solid var(--line)"><span class="dot ' + (a.kind === 'write' ? 'y' : a.kind === 'talk' ? 'b' : 'r') + '" style="width:40px;height:40px;font-size:12px">' + esc(a.level || '·') + '</span><span class="tx"><span class="en">' + esc(a.title || '') + '</span><br><span class="small muted">' + new Date(a.created).toLocaleDateString('ru-RU') + ' · ' + (a.words || 0) + ' слов' + (a.wpm ? ' · ' + a.wpm + ' слов/мин' : '') + '</span></span></button>').join('') + '</div>' : '<div class="empty">Здесь будут ваши попытки с разбором.</div>';
    pane.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = T.S.attempts[b.dataset.a]; if (!a) return;
      T.modal('<p class="kicker">' + new Date(a.created).toLocaleString('ru-RU') + '</p><h2 class="disp" style="font-size:22px">' + esc(a.title || '') + '</h2><p class="answer" style="margin-top:12px">' + esc(a.text || '') + '</p><div id="mfb"></div><div class="row end" style="margin-top:14px"><button class="btn" data-close type="button">Закрыть</button></div>', box => {
        if (a.fb) T.renderFeedback($('#mfb', box), T.cleanFeedback(a.fb), { original: a.text });
      });
    });
  }
}
T.views.speak = {
  render(main) {
    const it = T.takeIntent();
    if (it.kind) {
      const back = { label: 'Все темы', go: () => speakHome(main, it.kind) };
      const tries = {}; T.attemptsList('speak').forEach(a => { tries[a.task] = 1; });
      const src = it.kind === 'q' ? T.questions : it.kind === 'long' ? T.longTurns : T.debates;
      return T.speakTask(main, taskFrom(it.kind, T.pickFresh(src, x => tries[Array.isArray(x) ? x[0] : x.id])), back);
    }
    speakHome(main, 'q');
  }
};

/* ================= Shadowing ================= */
function shadowHome(main) {
  const done = {}; Object.values(T.S.days).forEach(d => { (d.texts || []).forEach(id => { done[id] = 1; }); });
  const list = T.byDomain(T.texts, T.set().domain || '');
  main.innerHTML = T.hero({ kicker: 'Shadowing', title: '→ Повторяй<br>за диктором', claim: 'Слушаете фразу и сразу повторяете её вслух с той же интонацией. Так ставится ритм, произношение и готовые конструкции. Затем пересказываете текст своими словами.', pic: T.pic.shadow(T.texts.length) }) +
    '<div id="domh" style="margin-bottom:16px">' + T.domainSeg() + '</div>' +
    '<div class="grid" id="texts">' + list.map((t, i) => '<button type="button" class="card tile ' + ['r', 'b', 'y'][i % 3] + '" data-i="' + i + '"><span class="num" style="font-size:30px">' + esc(t.era) + '</span><b style="font-size:18px">' + esc(t.title) + '</b><span class="muted">' + esc(t.ru) + '</span>' + (done[t.id] ? '<span class="tag b" style="align-self:flex-start">пройден</span>' : '') + '</button>').join('') + '</div>';
  T.onDomain($('#domh', main), () => shadowHome(main));
  $('#texts', main).addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) shadowText(main, list[+b.dataset.i]); });
}
function markText(id) { const d = T.day(); d.texts = d.texts || []; if (d.texts.indexOf(id) < 0) { d.texts.push(id); T.log('shadow'); } }

function shadowText(main, t, mode) {
  mode = mode || 'sh';
  const back = { label: t.title, go: () => shadowText(main, t, 'qs') };
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:6px"><p class="kicker" style="margin:0">Shadowing · ' + esc(t.era) + '</p><button class="btn ghost sm" id="back" type="button">← Все тексты</button></div>' +
    T.hero({ kicker: t.ru, title: esc(t.title), pic: eraPic(t.era) }) +
    '<div class="tabs" role="tablist">' + [['sh', 'Shadowing'], ['rt', 'Retell'], ['qs', 'Discuss']].map(x => '<button role="tab" data-m="' + x[0] + '" aria-selected="' + (x[0] === mode) + '">' + x[1] + '</button>').join('') + '</div><div id="body"></div>';
  $('#back', main).addEventListener('click', () => { T.stopSpeak(); T.dictStop(); shadowHome(main); window.scrollTo(0, 0); });
  main.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) shadowText(main, t, b.dataset.m); });
  const body = $('#body', main);
  if (mode === 'sh') {
    let rate = 0.9; const tried = new Set();
    body.innerHTML = '<div class="row" style="margin-bottom:12px"><button class="btn red" id="all" type="button">' + T.icon.play + ' Весь текст</button><div class="seg" id="rate">' + [0.8, 0.9, 1].map(r => '<button type="button" data-r="' + r + '" aria-pressed="' + (r === rate) + '">' + r + '×</button>').join('') + '</div><button class="btn ghost sm" id="stop" type="button">' + T.icon.stop.replace('viewBox', 'width="16" height="16" viewBox') + ' Стоп</button></div>' +
      '<p class="hint">1) Прослушайте весь текст. 2) Нажимайте «Повторить» у каждого предложения: прослушайте и сразу скажите его вслух. 3) Перейдите на вкладку Retell и перескажите.</p>' +
      '<div>' + t.s.map((s, i) => '<div class="sent" data-i="' + i + '"><p class="en" style="margin:0 0 8px">' + esc(s) + '</p><div class="row"><button class="btn ghost sm" type="button" data-play="' + i + '">' + T.icon.play + '</button><button class="btn sm" type="button" data-try="' + i + '">Повторить</button><span class="small muted" data-sc="' + i + '"></span></div><div data-host="' + i + '"></div></div>').join('') + '</div>';
    $('#rate', body).addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; rate = +b.dataset.r; T.$$('#rate button', body).forEach(x => x.setAttribute('aria-pressed', x === b)); });
    $('#all', body).addEventListener('click', () => T.speak(t.s.join(' '), { rate }));
    $('#stop', body).addEventListener('click', () => T.stopSpeak());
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
      box = T.answerBox(host, { placeholder: 'Скажите предложение вслух', onEnter: check, autofocus: false });
      const r = document.createElement('div'); r.className = 'row'; r.style.marginTop = '8px'; r.innerHTML = '<button class="btn red sm" type="button" data-check>Сравнить</button><div data-out style="flex-basis:100%"></div>'; host.appendChild(r);
      T.speak(t.s[i], { rate });
    }
    async function check() {
      if (open < 0 || !box) return; await box.stop();
      const text = box.text; if (!text) { box.focus(); return; }
      const sc = Math.round(T.similarity(text, t.s[open]) * 100), out = $('[data-host="' + open + '"] [data-out]', body);
      out.innerHTML = '<div class="verdict ' + (sc >= 90 ? 'good">✓ ' : sc >= 70 ? 'mid">≈ ' : 'bad">') + sc + '% совпадения</div><p class="answer">' + T.diffHTML(text, t.s[open]) + '</p>';
      $('[data-sc="' + open + '"]', body).textContent = sc + '%';
      tried.add(open); if (tried.size >= Math.min(4, t.s.length)) markText(t.id);
      const next = open + 1;
      if (next < t.s.length) { const b = document.createElement('button'); b.className = 'btn sm'; b.type = 'button'; b.textContent = 'Следующее →'; b.addEventListener('click', () => openTry(next)); out.appendChild(b); }
      else { const b = document.createElement('button'); b.className = 'btn red sm'; b.type = 'button'; b.textContent = 'Перейти к пересказу →'; b.addEventListener('click', () => shadowText(main, t, 'rt')); out.appendChild(b); }
    }
  } else if (mode === 'rt') {
    body.innerHTML = '<p class="kicker">Ключевые слова</p><div class="chips" style="margin-bottom:14px">' + t.keys.map(k => '<span class="tag o" style="font-size:13px">' + esc(k) + '</span>').join('') + '</div>' +
      '<p>Перескажите текст своими словами за 1–2 минуты, не подглядывая. Используйте ключевые слова и хотя бы одну связку из Phrasebook.</p><div class="stage"><div id="sb"></div><div class="row" style="margin-top:14px"><button class="btn red" id="done" type="button">Готово: разбор</button><button class="btn ghost" id="peek" type="button">Подсмотреть текст</button></div><p class="answer" id="orig" hidden style="margin-top:12px"></p></div><div id="res"></div>';
    const sb = T.speakBox($('#sb', body), { limit: 120, big: true });
    $('#peek', body).addEventListener('click', () => { const o = $('#orig', body); o.hidden = !o.hidden; o.textContent = t.s.join(' '); });
    let fin = false;
    $('#done', body).addEventListener('click', async () => {
      if (fin) return; await sb.stop();
      const text = sb.text, sec = Math.max(1, sb.seconds), words = T.words(text), wpm = sec >= 10 ? Math.round(words / (sec / 60)) : null;
      if (words < 3) { T.toast('Скажите хотя бы пару предложений.'); return; }
      fin = true;
      const a = T.addAttempt({ kind: 'speak', sub: 'retell', task: t.id, title: 'Retell: ' + t.title, text: text.slice(0, 4000), sec, words, wpm });
      T.log('speak'); T.log('words', words); markText(t.id);
      T.feedbackFlow($('#res', body), { mode: 'speak', task: 'Retell the text "' + t.title + '" in your own words, using the key words: ' + t.keys.join(', ') + '. Check the content too. The original text: ' + t.s.join(' '), text, sec, words, wpm }, { onResult: fb => { a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); }, onShadow: shadowModal });
    });
  } else {
    body.innerHTML = '<p>Ответьте на вопрос за минуту: мнение, аргумент, пример из текста или из истории.</p><div class="list">' + t.qs.map((q, i) => '<button type="button" class="li tile" data-q="' + i + '" style="background:none;border-bottom:1px solid var(--line)"><span class="tx en">' + esc(q) + '</span><span class="tag r">60 сек</span></button>').join('') + '</div>';
    body.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) T.speakTask(main, { kind: 'q', id: t.id + '-q' + b.dataset.q, label: 'Discuss · ' + t.title, prompt: t.qs[+b.dataset.q], limit: 60, ctx: 'Context: the learner has just studied a short text about ' + t.title + '.' }, back); });
  }
}
T.views.shadow = { render(main) { const it = T.takeIntent(); if (it.text) { const t = T.textById[it.text]; if (t) return shadowText(main, t); } shadowHome(main); } };
/* the text for today's plan: a fresh one, political or everyday by the focus setting, stable for the whole day */
T.pickText = function () { const done = {}; Object.values(T.S.days).forEach(d => (d.texts || []).forEach(id => { done[id] = 1; })); return T.pickFresh(T.texts, t => done[t.id], 1).id; };
})();
