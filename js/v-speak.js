/* Speaking: timed tasks with feedback, 4/3/2 fluency sprint, shadowing and retelling. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const KIND = { uni: 'University · 60 сек', q: 'Question · 45 сек', long: 'Long turn · 2 мин', debate: 'Debate · 90 сек', retell: 'Retell · 2 мин', sprint: '4/3/2 Sprint' };
const PH_CATS = { uni: ['st', 'ev', 'hd', 'cn'], q: ['op', 'ev', 'bt', 'cn'], long: ['st', 'ce', 'ev', 'cn'], debate: ['ag', 'cc', 'ev', 'cn'] };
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
/* v3 task cycle (Ellis 2009, Bygate 2001, noticing the gap): подготовка → говорю → образец → повтор.
   The sample offline is a set of ready-made blocks (chunks) with examples; with the AI it is also a stronger version of the answer.
   The second attempt has a goal (use two blocks, fewer pauses, faster), and the numbers of both attempts are compared.
   task: {kind, id, label, prompt, points, pro, con, ph, limit, prep, ctx}; back: {label, go} */
const STEPS = ['Подготовка', 'Говорю', 'Образец', 'Повтор'];
const PREP = { q: 20, debate: 45, long: 60, uni: 45 };
T.speakTask = function (main, task, back) {
  const prev = T.attemptsList('speak').filter(a => a.task === task.id);
  const targets = phrasesFor(task).slice(0, 3).map(p => ({ en: p[2], ru: p[3], ex: p[4] }));
  let side = '', notes = '';
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:14px"><p class="kicker" style="margin:0">' + esc(task.label || KIND[task.kind] || '') + (prev.length ? ' · попытка ' + (prev.length + 1) : '') + '</p><button class="btn ghost sm" id="back" type="button">← ' + esc(back.label) + '</button></div>' +
    '<div id="flow"></div><div class="stage r rise"><p class="prompt">' + esc(task.prompt) + '</p>' +
    (task.points ? '<p class="kicker">Расскажите о том, что</p><ul class="points">' + task.points.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
    (task.pro ? '<div class="seg" id="side" style="margin:4px 0 14px"><button type="button" data-s="for" aria-pressed="false">For · За</button><button type="button" data-s="against" aria-pressed="false">Against · Против</button></div><div id="args"></div>' : '') +
    '<div class="row" style="margin-top:14px">' + T.sayBtn(task.prompt, 'Listen') + '</div></div>' +
    '<div id="prep"></div><div id="sp"></div><div id="res"></div><div id="rep"></div>';
  $('#back', main).addEventListener('click', () => back.go());
  const flow = $('#flow', main), step = i => { flow.innerHTML = T.flowSteps(STEPS, i); };
  step(0);
  if (task.pro) {
    $('#side', main).addEventListener('click', e => {
      const b = e.target.closest('[data-s]'); if (!b) return; side = b.dataset.s;
      T.$$('#side button', main).forEach(x => x.setAttribute('aria-pressed', x === b));
      const args = side === 'for' ? task.pro : task.con;
      $('#args', main).innerHTML = '<p class="kicker">Возможные аргументы</p><ul class="points">' + args.map(a => '<li>' + esc(a) + '</li>').join('') + '</ul>';
    });
  }
  const prep = $('#prep', main), sp = $('#sp', main), res = $('#res', main), rep = $('#rep', main);
  const dinfo = { id: 'task:' + task.id, view: 'speak', ref: { task }, title: String(task.label ? task.label + ': ' : '') + String(task.prompt).slice(0, 110), then: () => back.go() };
  const chunkList = (text, big) => '<div class="list chunks">' + targets.map(t => { const u = text != null && T.chunkUsed(text, t.en); return '<div class="li"><span class="dot ' + (text == null ? 'y' : u ? 'done' : 'o') + '" style="width:28px;height:28px;font-size:13px">' + (text == null ? '•' : u ? '✓' : '–') + '</span><div class="tx"><div class="en"><b>' + esc(t.en) + '</b> <span class="ru">' + esc(t.ru) + '</span></div>' + (big && t.ex ? '<div class="small" style="margin-top:4px">' + esc(t.ex) + '</div>' : '') + '</div>' + (big && t.ex ? T.sayBtn(t.ex, '') : '') + '</div>'; }).join('') + '</div>';
  const used = text => targets.filter(t => T.chunkUsed(text, t.en)).length;

  /* 1. preparation: time to plan, keywords only, the blocks to use */
  let left = task.prep || PREP[task.kind] || 30;
  prep.innerHTML = '<div class="card y"><p class="kicker">Шаг 1 · подготовка</p><div class="row" style="justify-content:space-between"><div class="timerbig" id="pt">' + T.fmtTime(left) + '</div><button class="btn red" id="skip" type="button">Начать говорить</button></div>' +
    '<p class="hint" style="margin-top:10px">Продумайте 3–4 пункта и первую фразу. Запишите только ключевые слова, не предложения.</p><input type="text" id="notes" placeholder="Ключевые слова: cause, two examples, my view…" aria-label="Заметки" autocomplete="off" spellcheck="false">' +
    '<p class="kicker" style="margin-top:14px">Блоки, которые стоит вставить</p>' + chunkList(null, false) + '<div class="row" style="margin-top:10px">' + T.deferBtn('speak') + '</div></div>';
  const iv = setInterval(() => { left--; const el = $('#pt', prep); if (!el) { clearInterval(iv); return; } el.textContent = T.fmtTime(Math.max(0, left)); if (left <= 0) { clearInterval(iv); go(true); } }, 1000);
  $('#skip', prep).addEventListener('click', () => { clearInterval(iv); go(false); });
  T.deferBind(prep, 'speak', dinfo, () => { clearInterval(iv); back.go(); });

  /* 2. speaking */
  let sb = null, x1 = null, a1 = null;
  function go(timeUp) {
    const ni = $('#notes', prep); notes = ni ? ni.value.trim() : notes;
    step(1);
    prep.innerHTML = (timeUp ? '<p class="note">Время подготовки вышло: нажмите микрофон и говорите.</p>' : '') + (notes ? '<p class="small muted">Ваши заметки: <b>' + esc(notes) + '</b></p>' : '') +
      '<div class="chips" style="margin:0 0 10px">' + targets.map(t => '<span class="tag y" lang="en">' + esc(t.en) + '</span>').join('') + '</div>';
    sp.innerHTML = '<div class="stage"><p class="kicker">Шаг 2 · говорите</p><div id="sb"></div><div class="row" style="margin-top:14px"><button class="btn red" id="done" type="button">Готово</button><button class="btn ghost" id="reset" type="button">Начать заново</button></div></div>';
    sb = T.speakBox($('#sb', sp), { defer: dinfo, limit: task.limit, big: true, onLimit: () => { T.toast('Время вышло. Нажмите «Готово».'); const d = $('#done', sp); if (d) d.focus(); } });
    $('#done', sp).addEventListener('click', done1);
    $('#reset', sp).addEventListener('click', () => { sb.stop(); sb.reset(); });
  }
  const measure = box => { const text = box.text, sec = Math.max(1, box.seconds), words = T.words(text); return { text, sec, words, wpm: sec >= 10 ? Math.round(words / (sec / 60)) : null, pauses: box.pauses, chunks: [used(text), targets.length] }; };
  let fin1 = false;
  async function done1() {
    if (fin1) return;
    await sb.stop();
    const x = measure(sb);
    if (x.words < 3) { T.toast('Пока нечего разбирать: скажите хотя бы пару предложений.'); return; }
    fin1 = true; x1 = x; T.undefer(dinfo.id); T.$$('#sp button', main).forEach(b => { b.disabled = true; }); sb.ta.readOnly = true;
    a1 = T.addAttempt({ kind: 'speak', sub: task.kind, task: task.id, title: String(task.prompt).slice(0, 160), text: x.text.slice(0, 4000), sec: x.sec, words: x.words, wpm: x.wpm, pz: x.pauses ? x.pauses.n : null, side });
    T.log('speak'); T.log('words', x.words);
    sample();
  }

  /* 3. the sample: blocks with examples (offline) and the AI's stronger version */
  function sample() {
    step(2);
    const last = prev[prev.length - 1];
    res.innerHTML = '<p class="kicker" style="margin-top:22px">Шаг 3 · образец</p>' + T.fluStats(x1, last && last.wpm ? { words: last.words, wpm: last.wpm } : null) +
      '<section><h2 class="disp">Блоки из образца —</h2><p class="small muted" style="margin:6px 0 10px">✓ — блок уже прозвучал в вашем ответе. Прослушайте примеры и повторите их вслух: во второй попытке вставьте хотя бы два блока.</p><div id="chl">' + chunkList(x1.text, true) + '</div></section>' +
      '<div id="fb"></div><div class="row" id="next" style="margin-top:22px"><button class="btn red" id="again2" type="button">Шаг 4: повторить с блоками →</button><button class="btn ghost" id="other" type="button">' + esc(back.label) + '</button></div>';
    const fbHost = $('#fb', res);
    const o = { mode: 'speak', task: task.prompt + (side ? ' (the learner argues ' + side + ' the motion)' : '') + (task.ctx ? '\n' + task.ctx : ''), text: x1.text, sec: x1.sec, words: x1.words, wpm: x1.wpm };
    const opts = { label: T.aiName() + ' читает ваш ответ…', onShadow: shadowModal, onResult: fb => {
      a1.level = fb.level; a1.scores = fb.scores; a1.fb = fb; T.touch('attempts', a1.id);
      (fb.phrases || []).slice(0, 2).forEach(p => { if (!targets.some(t => T.same(t.en, p.en))) targets.push({ en: p.en, ru: p.ru, ex: '' }); });
      const chl = $('#chl', res); if (chl) chl.innerHTML = chunkList(x1.text, true);
    } };
    if (T.aiReady() && T.set().autoCheck) T.feedbackFlow(fbHost, o, opts);
    else if (T.aiReady()) { fbHost.innerHTML = '<button class="btn" type="button">Разбор и образец от ' + esc(T.aiName()) + '</button>'; T.$('button', fbHost).addEventListener('click', () => T.feedbackFlow(fbHost, o, opts)); }
    else fbHost.innerHTML = '<p class="small muted">' + (T.inClaude ? '' : 'С подключённым ИИ здесь будет ещё и разбор ошибок с сильной версией вашего ответа. <a href="#ai">Подключить бесплатно</a>') + '</p>';
    $('#again2', res).addEventListener('click', retry);
    $('#other', res).addEventListener('click', () => back.go());
  }

  /* 4. the same task again, with a goal */
  function retry() {
    step(3); T.stopSpeak();
    $('#next', res).remove();
    rep.innerHTML = '<div class="stage b rise" style="margin-top:22px"><p class="kicker">Шаг 4 · повтор</p><h2 class="disp">Та же тема ещё раз —</h2><p style="margin:8px 0 10px">Цель: вставить минимум два блока, говорить быстрее' + (x1.pauses ? ' и с меньшим числом пауз (было ' + x1.pauses.n + ')' : '') + '. Было ' + (x1.wpm || '—') + ' слов в минуту.</p>' +
      '<div class="chips" style="margin:0 0 10px">' + targets.map(t => '<span class="tag y" lang="en">' + esc(t.en) + '</span>').join('') + '</div><div id="sb2"></div><div class="row" style="margin-top:14px"><button class="btn red" id="done2" type="button">Готово: сравнить</button></div></div><div id="cmp"></div>';
    const sb2 = T.speakBox($('#sb2', rep), { defer: dinfo, limit: task.limit, big: true, onLimit: () => { T.toast('Время вышло. Нажмите «Готово: сравнить».'); } });
    let fin2 = false;
    rep.scrollIntoView({ block: 'start', behavior: 'smooth' });
    $('#done2', rep).addEventListener('click', async () => {
      if (fin2) return;
      await sb2.stop();
      const x2 = measure(sb2);
      if (x2.words < 3) { T.toast('Скажите хотя бы пару предложений.'); return; }
      fin2 = true; $('#done2', rep).disabled = true; sb2.ta.readOnly = true; T.undefer(dinfo.id);
      const a2 = T.addAttempt({ kind: 'speak', sub: task.kind, task: task.id, title: String(task.prompt).slice(0, 160), text: x2.text.slice(0, 4000), sec: x2.sec, words: x2.words, wpm: x2.wpm, pz: x2.pauses ? x2.pauses.n : null, side, rep: 2 });
      T.log('speak2'); T.log('words', x2.words);
      const gain = x1.wpm && x2.wpm ? Math.round((x2.wpm - x1.wpm) / x1.wpm * 100) : 0, goal = x2.chunks[0] >= Math.min(2, targets.length);
      const cmp = $('#cmp', rep);
      cmp.innerHTML = '<div class="rise"><p class="kicker" style="margin-top:22px">Вторая попытка против первой</p><h2 class="disp">' + (goal ? 'Цель достигнута —' : gain > 0 ? 'Темп вырос на ' + gain + '% —' : 'Готово —') + '</h2>' + T.fluStats(x2, x1) +
        '<div id="chl2">' + chunkList(x2.text, false) + '</div><p class="small muted">' + (goal ? 'Блоки прозвучали в речи: так они переходят из «знаю» в «говорю».' : 'Блоков пока меньше двух. Повторите задание ещё раз: с каждой попыткой они встают на место.') + '</p>' +
        '<div id="fb2"></div><div class="row" style="margin-top:18px">' + (T.aiReady() ? '<button class="btn" id="fbb2" type="button">Разбор второй попытки</button>' : '') + '<button class="btn red" id="again" type="button">Ещё раз эту же тему</button><button class="btn ghost" id="other2" type="button">' + esc(back.label) + '</button></div></div>';
      const fb2 = $('#fbb2', cmp);
      if (fb2) fb2.addEventListener('click', () => { fb2.remove(); T.feedbackFlow($('#fb2', cmp), { mode: 'speak', task: task.prompt, text: x2.text, sec: x2.sec, words: x2.words, wpm: x2.wpm }, { onShadow: shadowModal, onResult: fb => { a2.level = fb.level; a2.scores = fb.scores; a2.fb = fb; T.touch('attempts', a2.id); } }); });
      $('#again', cmp).addEventListener('click', () => { T.speakTask(main, task, back); window.scrollTo(0, 0); });
      $('#other2', cmp).addEventListener('click', () => back.go());
    });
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
  T.strandNow = 'flu'; /* fluency strand: the same familiar content, faster */
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:14px"><p class="kicker" style="margin:0">4/3/2 Sprint</p><button class="btn ghost sm" id="back" type="button">← ' + esc(back.label) + '</button></div>' +
    '<div class="stage r"><p class="prompt">' + esc(topic.prompt) + '</p>' + (topic.points ? '<ul class="points">' + topic.points.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') + '</div><div id="rd"></div>';
  $('#back', main).addEventListener('click', () => back.go());
  const rd = $('#rd', main);
  round();
  function round() {
    closing = false;
    rd.innerHTML = '<div class="stage"><p class="kicker">Раунд ' + (r + 1) + ' из 3 · ' + T.fmtTime(lims[r]) + '</p><h2 class="disp">' + ['Расскажите всё, что можете', 'То же самое, но быстрее', 'Ещё быстрее и увереннее'][r] + ' —</h2>' +
      '<p style="margin-top:10px">' + ['Не останавливайтесь, даже если ошибаетесь. Главное — говорить без пауз.', 'Тот же рассказ, меньше времени. Уберите лишнее, говорите быстрее.', 'Финальный раунд: самые удачные фразы, максимальный темп.'][r] + '</p><div id="sb"></div><div class="row" style="margin-top:14px"><button class="btn red" id="fin" type="button">Закончить раунд</button></div></div>';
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
      rd.innerHTML = '<div class="card y rise"><p class="kicker">Раунд ' + r + ' готов</p><div class="stats"><div class="stat"><div class="num">' + x.words + '</div><p>слов</p></div><div class="stat"><div class="num">' + (x.wpm || '—') + '</div><p>слов в минуту</p></div>' + (x.pz != null ? '<div class="stat"><div class="num">' + x.pz + '</div><p>пауз дольше секунды</p></div>' : '') + '</div><p>Следующий раунд: то же самое за ' + T.fmtTime(lims[r]) + '.</p><button class="btn red" id="nx" type="button">Начать раунд ' + (r + 1) + '</button></div>';
      $('#nx', rd).addEventListener('click', round);
    } else results();
  }
  function results() {
    const totalW = rounds.reduce((s, x) => s + x.words, 0), last = rounds[2], max = Math.max(1, ...rounds.map(x => x.wpm));
    const a = T.addAttempt({ kind: 'speak', sub: 'sprint', task: topic.id, title: String(topic.prompt).slice(0, 160), text: last.text.slice(0, 4000), sec: last.sec, words: last.words, wpm: last.wpm, rounds: rounds.map(x => ({ sec: x.sec, words: x.words, wpm: x.wpm })) });
    T.log('speak'); T.log('sprint'); T.log('words', totalW); T.undefer('sprint:' + topic.id);
    const gain = rounds[0].wpm ? Math.round((last.wpm - rounds[0].wpm) / rounds[0].wpm * 100) : 0;
    rd.innerHTML = '<div class="rise"><p class="kicker">Итог спринта</p><h2 class="disp">' + (gain > 0 ? 'Темп вырос на ' + gain + '% —' : 'Спринт завершён —') + '</h2>' +
      '<div class="hbars" style="margin:18px 0">' + rounds.map((x, i) => '<div class="hbar"><span>Раунд ' + (i + 1) + ' · ' + T.fmtTime(lims[i]) + '</span><span class="tr"><i style="width:' + Math.round(x.wpm / max * 100) + '%;background:' + ['var(--yellow)', 'var(--blue)', 'var(--red)'][i] + '"></i></span><b>' + x.wpm + '</b></div>').join('') + '</div>' +
      '<p class="muted small">Слов в минуту по раундам. Всего сказано ' + totalW + ' слов.' + (rounds.every(x => x.pz != null) ? ' Пауз дольше секунды: ' + rounds.map(x => x.pz).join(' → ') + '.' : '') + '</p><div id="fb"></div><div class="row" style="margin-top:20px"><button class="btn red" id="fbb" type="button">Разбор последнего раунда</button><button class="btn ghost" id="bk" type="button">' + esc(back.label) + '</button></div></div>';
    $('#bk', rd).addEventListener('click', () => back.go());
    $('#fbb', rd).addEventListener('click', e => {
      e.target.remove();
      T.feedbackFlow($('#fb', rd), { mode: 'speak', task: topic.prompt, text: last.text, sec: last.sec, words: last.words, wpm: last.wpm }, { onResult: fb => { a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); }, onShadow: shadowModal });
    });
  }
}

/* ================= University tasks (v3) =================
   Short formats from seminar and IR language courses: a 60-second briefing, explaining a term, summarising, answering in Q&A. */
const UNI_T = { brief: ['Briefing · 60 сек', ['st8', 'st2', 'st7', 'cn4']], explain: ['Explain · 60 сек', ['cl7', 'cl1', 'st6', 'cn1']], sum: ['Summary · 60 сек', ['hd5', 'st2', 'st4', 'cn3']], qa: ['Q&A · 45 сек', ['qa1', 'qa2', 'qa10', 'cn7']] };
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
function speakHome(main, tab) {
  tab = tab || 'q';
  const tries = {}; T.attemptsList('speak').forEach(a => { tries[a.task] = (tries[a.task] || 0) + 1; });
  const back = { label: 'Все темы', go: () => speakHome(main, tab) };
  const dom = T.set().domain || '', Q = T.byDomain(T.questions, dom), L = T.byDomain(T.longTurns, dom), D = T.byDomain(T.debates, dom);
  main.innerHTML = T.hero({ kicker: 'Speaking', title: '→ Take<br>the floor', claim: 'Каждое задание идёт по шагам: подготовка, ответ по таймеру, образец с готовыми блоками, повтор той же темы. Вторая попытка — главный шаг: блоки и исправления закрепляются в речи.', pic: T.pic.speak(bestWpm()) }) +
    '<div class="tabs" role="tablist">' + [['q', 'Questions'], ['long', 'Long turn'], ['debate', 'Debate'], ['uni', 'University'], ['sprint', '4/3/2 Sprint'], ['hist', 'История']].map(t => '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + '</button>').join('') + '</div>' +
    (tab === 'hist' || tab === 'uni' ? '' : '<div id="domh" style="margin-bottom:16px">' + T.domainSeg() + '</div>') + '<div id="pane"></div>';
  main.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) speakHome(main, b.dataset.tab); });
  if (tab !== 'hist' && tab !== 'uni') T.onDomain($('#domh', main), () => speakHome(main, tab));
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
  } else if (tab === 'uni') {
    pane.innerHTML = '<p class="muted">Короткие форматы из вузовских курсов английского для политологов и международников: брифинг за минуту, объяснение термина, краткое изложение, ответ на вопрос после доклада. Каждое задание идёт по шагам: подготовка → ответ → образец → повтор.</p><div class="list">' +
      UNI.map((x, i) => '<button type="button" class="li tile" data-i="' + i + '" style="background:none;border-bottom:1px solid var(--line)"><span class="tx"><span class="tag ' + ({ brief: 'r', explain: 'b', sum: 'y', qa: 'o' })[x[1]] + '">' + esc(UNI_T[x[1]][0]) + '</span><br><span class="en">' + esc(x[2]) + '</span></span>' + mark(x[0]) + '</button>').join('') + '</div>';
    pane.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) T.speakTask(main, uniTask(UNI[+b.dataset.i]), back); });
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
    if (it.task && it.task.prompt) return T.speakTask(main, it.task, { label: 'Все темы', go: () => speakHome(main, ['q', 'long', 'debate', 'uni'].indexOf(it.task.kind) >= 0 ? it.task.kind : 'q') });
    if (it.uni) { const x = UNI.find(u => u[0] === it.uni) || UNI[T.todayNum() % UNI.length]; return T.speakTask(main, uniTask(x), { label: 'Все темы', go: () => speakHome(main, 'uni') }); }
    if (it.sprint && it.sprint.prompt) return sprintRun(main, it.sprint, it.short !== false, { label: 'Все темы', go: () => speakHome(main, 'sprint') });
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
      '<div class="row" style="margin-bottom:10px">' + T.deferBtn('listen') + T.deferBtn('speak') + '</div>' +
      '<p class="hint">1) Прослушайте весь текст. 2) Нажимайте «Повторить» у каждого предложения: прослушайте и сразу скажите его вслух. 3) Перейдите на вкладку Retell и перескажите.</p>' +
      '<div>' + t.s.map((s, i) => '<div class="sent" data-i="' + i + '"><p class="en" style="margin:0 0 8px">' + esc(s) + '</p><div class="row"><button class="btn ghost sm" type="button" data-play="' + i + '">' + T.icon.play + '</button><button class="btn sm" type="button" data-try="' + i + '">Повторить</button><span class="small muted" data-sc="' + i + '"></span></div><div data-host="' + i + '"></div></div>').join('') + '</div>';
    $('#rate', body).addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; rate = +b.dataset.r; T.$$('#rate button', body).forEach(x => x.setAttribute('aria-pressed', x === b)); });
    $('#all', body).addEventListener('click', () => T.speak(t.s.join(' '), { rate }));
    $('#stop', body).addEventListener('click', () => T.stopSpeak());
    const dsh = { id: 'shadow:' + t.id, view: 'shadow', ref: { text: t.id, mode: 'sh' }, title: 'Shadowing: ' + t.title, then: () => { shadowHome(main); window.scrollTo(0, 0); } };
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
      tried.add(open); if (tried.size >= Math.min(4, t.s.length)) { markText(t.id); T.undefer('shadow:' + t.id); }
      const next = open + 1;
      if (next < t.s.length) { const b = document.createElement('button'); b.className = 'btn sm'; b.type = 'button'; b.textContent = 'Следующее →'; b.addEventListener('click', () => openTry(next)); out.appendChild(b); }
      else { const b = document.createElement('button'); b.className = 'btn red sm'; b.type = 'button'; b.textContent = 'Перейти к пересказу →'; b.addEventListener('click', () => shadowText(main, t, 'rt')); out.appendChild(b); }
    }
  } else if (mode === 'rt') {
    body.innerHTML = '<p class="kicker">Ключевые слова</p><div class="chips" style="margin-bottom:14px">' + t.keys.map(k => '<span class="tag o" style="font-size:13px">' + esc(k) + '</span>').join('') + '</div>' +
      '<p>Перескажите текст своими словами за 1–2 минуты, не подглядывая. Используйте ключевые слова и хотя бы одну связку из Phrasebook.</p><div class="stage"><div id="sb"></div><div class="row" style="margin-top:14px"><button class="btn red" id="done" type="button">Готово: разбор</button><button class="btn ghost" id="peek" type="button">Подсмотреть текст</button></div><p class="answer" id="orig" hidden style="margin-top:12px"></p></div><div id="res"></div>';
    const sb = T.speakBox($('#sb', body), { limit: 120, big: true, defer: { id: 'retell:' + t.id, view: 'shadow', ref: { text: t.id, mode: 'rt' }, title: 'Пересказ: ' + t.title, then: () => { shadowHome(main); window.scrollTo(0, 0); } } });
    $('#peek', body).addEventListener('click', () => { const o = $('#orig', body); o.hidden = !o.hidden; o.textContent = t.s.join(' '); });
    let fin = false;
    $('#done', body).addEventListener('click', async () => {
      if (fin) return; await sb.stop();
      const text = sb.text, sec = Math.max(1, sb.seconds), words = T.words(text), wpm = sec >= 10 ? Math.round(words / (sec / 60)) : null;
      if (words < 3) { T.toast('Скажите хотя бы пару предложений.'); return; }
      fin = true;
      const a = T.addAttempt({ kind: 'speak', sub: 'retell', task: t.id, title: 'Retell: ' + t.title, text: text.slice(0, 4000), sec, words, wpm });
      T.log('speak'); T.log('words', words); markText(t.id); T.undefer('retell:' + t.id);
      T.feedbackFlow($('#res', body), { mode: 'speak', task: 'Retell the text "' + t.title + '" in your own words, using the key words: ' + t.keys.join(', ') + '. Check the content too. The original text: ' + t.s.join(' '), text, sec, words, wpm }, { onResult: fb => { a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); }, onShadow: shadowModal });
    });
  } else {
    body.innerHTML = '<p>Ответьте на вопрос за минуту: мнение, аргумент, пример из текста или из истории.</p><div class="list">' + t.qs.map((q, i) => '<button type="button" class="li tile" data-q="' + i + '" style="background:none;border-bottom:1px solid var(--line)"><span class="tx en">' + esc(q) + '</span><span class="tag r">60 сек</span></button>').join('') + '</div>';
    body.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) T.speakTask(main, { kind: 'q', id: t.id + '-q' + b.dataset.q, label: 'Discuss · ' + t.title, prompt: t.qs[+b.dataset.q], limit: 60, ctx: 'Context: the learner has just studied a short text about ' + t.title + '.' }, back); });
  }
}
T.views.shadow = { render(main) { const it = T.takeIntent(); if (it.text) { const t = T.textById[it.text]; if (t) return shadowText(main, t, it.mode); } shadowHome(main); } };
/* the text for today's plan: a fresh one, political or everyday by the focus setting, stable for the whole day */
T.pickText = function () { const done = {}; Object.values(T.S.days).forEach(d => (d.texts || []).forEach(id => { done[id] = 1; })); return T.pickFresh(T.texts, t => done[t.id], 1).id; };
})();
