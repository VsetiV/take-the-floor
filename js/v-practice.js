/* Interpret (Russian to English aloud), Review (spaced repetition), Phrasebook. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const COL = { red: 'r', blue: 'b', yellow: 'y' };
const gramLv = id => ((T.S.gram || {})[id] || {}).lv || 0;
const core = s => String(s || '').replace(/\.\.\.|…/g, ' ').replace(/\s+/g, ' ').trim();
function coverage(text, ans) {
  const a = T.canon(core(ans)).split(' ').filter(Boolean); if (!a.length) return 0;
  const t = T.canon(text).split(' ');
  return a.filter(w => t.indexOf(w) >= 0 || t.some(u => T.isTypo(u, w))).length / a.length;
}

/* ================= Interpret ================= */
/* dom: '' mixes both kinds and tilts new sentences towards the focus setting; 'pol' or 'gen' keeps only that kind */
function pickSentences(n, topics, dom) {
  const today = T.todayNum(), all = T.byDomain(T.sentences || [], dom || ''), f = T.set().focus;
  const tilt = s => (!dom && f !== 'mix' && (f === 'gen') !== T.isG(s)) ? 0.9 : 0;
  const pool = all.filter(s => !topics.length || topics.indexOf(s[1]) >= 0);
  const due = T.shuffle(pool.filter(s => { const c = T.card('se:' + s[0]); return c && !c.off && c.due <= today; }));
  const fresh = pool.filter(s => !T.card('se:' + s[0])).map(s => ({ s, k: gramLv(s[1]) + Math.random() * 2.2 + tilt(s) })).sort((a, b) => a.k - b.k).map(x => x.s);
  const out = due.slice(0, Math.ceil(n * 0.6)), per = {};
  const add = s => { if (out.length < n && out.indexOf(s) < 0) out.push(s); };
  fresh.forEach(s => { if ((per[s[1]] || 0) < (topics.length === 1 ? 99 : 2)) { const before = out.length; add(s); if (out.length > before) per[s[1]] = (per[s[1]] || 0) + 1; } });
  due.forEach(add); fresh.forEach(add);
  pool.filter(s => T.card('se:' + s[0])).sort((a, b) => T.card('se:' + a[0]).ease - T.card('se:' + b[0]).ease).forEach(add);
  return T.shuffle(out);
}

function interpretHome(main, st0) {
  const st = st0 || { topic: '', n: 8 }, dom = T.set().domain || '', S = T.byDomain(T.sentences || [], dom);
  const seen = id => S.filter(s => s[1] === id && T.card('se:' + s[0])).length;
  const total = id => S.filter(s => s[1] === id).length;
  main.innerHTML = T.hero({ kicker: 'Interpret · RU → EN', title: '→ Скажи<br>по-английски', claim: 'Читаете русскую фразу и сразу произносите её по-английски. Так пассивный запас становится активным: вы перестаёте «знать» и начинаете говорить.', pic: T.pic.interpret(T.due('sent').length) }) +
    '<section class="card r"><p class="kicker">Тематика фраз</p><div id="domh" style="margin-bottom:20px">' + T.domainSeg() + '</div><p class="kicker">Грамматическая тема</p><div class="chips" id="tp"></div><p class="kicker" style="margin-top:20px">Сколько фраз</p><div class="seg" id="sz"></div><div class="row" style="margin-top:22px"><button class="btn red" id="go" type="button">Начать</button></div></section>' +
    '<div class="note"><b>Как работать.</b> Нажмите микрофон и скажите перевод вслух (или напечатайте). Не подбирайте идеальную фразу: говорите как получается. Claude проверит смысл и грамматику; правильный вариант произнесите вслух ещё дважды.</div>';
  const tp = $('#tp', main), sz = $('#sz', main);
  const chips = [['', 'Микс · слабые темы чаще']].concat((T.grammar || []).map(g => [g.id, g.title + ' · ' + seen(g.id) + '/' + total(g.id)]));
  const drawChips = () => { tp.innerHTML = chips.map(c => '<button type="button" class="chip" data-t="' + c[0] + '" aria-pressed="' + (st.topic === c[0]) + '">' + esc(c[1]) + '</button>').join(''); };
  const drawSeg = () => { sz.innerHTML = [5, 8, 12, 20].map(n => '<button type="button" data-n="' + n + '" aria-pressed="' + (st.n === n) + '">' + n + '</button>').join(''); };
  drawChips(); drawSeg();
  tp.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { st.topic = b.dataset.t; drawChips(); } });
  sz.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { st.n = +b.dataset.n; drawSeg(); } });
  T.onDomain($('#domh', main), () => interpretHome(main, st));
  $('#go', main).addEventListener('click', () => interpretRun(main, pickSentences(st.n, st.topic ? [st.topic] : [], dom)));
}

function interpretRun(main, queue) {
  if (!queue.length) { main.innerHTML = '<div class="empty">В этой теме пока нет фраз.</div>'; return; }
  let i = 0; const res = [], again = new Set();
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:10px"><p class="kicker" style="margin:0">Interpret · <span id="cnt"></span></p><button class="btn ghost sm" id="quit" type="button">Завершить</button></div><div class="prog"><i id="pg"></i></div><div id="stage"></div>';
  $('#quit', main).addEventListener('click', finish);
  const stage = $('#stage', main);
  show();

  function show() {
    if (i >= queue.length) return finish();
    const s = queue[i], tp = T.topicById[s[1]] || {}, models = s[3].split('|'), id = 'se:' + s[0];
    $('#cnt', main).textContent = (i + 1) + ' / ' + queue.length; $('#pg', main).style.width = (i / queue.length * 100) + '%';
    stage.innerHTML = '<div class="stage ' + (COL[tp.color] || '') + ' rise"><div class="row" style="margin-bottom:12px"><span class="tag">' + esc(tp.title || s[1]) + '</span>' + (T.card(id) ? '<span class="tag o">повтор</span>' : '<span class="tag y">new</span>') + '</div>' +
      '<p class="prompt">' + esc(s[2]) + '</p><div id="ab"></div><p class="answer muted" id="hintTx" hidden></p><div class="row" id="acts" style="margin-top:12px"><button class="btn red" id="chk" type="button">Проверить</button><button class="btn ghost" id="hint" type="button">Подсказка</button><button class="btn ghost" id="skip" type="button">Не знаю</button></div><div id="out" style="margin-top:8px"></div></div>';
    let busy = false, done = false, hints = 0;
    const box = T.answerBox($('#ab', stage), { onEnter: () => check(false) });
    $('#chk', stage).addEventListener('click', () => check(false));
    $('#skip', stage).addEventListener('click', () => check(true));
    $('#hint', stage).addEventListener('click', () => {
      const w = models[0].split(' '); hints++;
      const h = $('#hintTx', stage); h.hidden = false; h.textContent = w.slice(0, Math.min(w.length - 1, hints * 2)).join(' ') + ' …';
    });
    T.keyFn = null;

    async function check(giveUp) {
      if (busy || done) return;
      await box.stop();
      const text = box.text;
      if (!text && !giveUp) { box.focus(); T.toast('Скажите или напишите перевод, или нажмите «Не знаю».'); return; }
      busy = true; box.lock(true); $('#acts', stage).hidden = true;
      const out = $('#out', stage), best = T.check(text, models, { syn: true });
      let r = { verdict: 'wrong', corrected: '', note: '', type: '', by: 'local', fixes: [] };
      if (giveUp) r.verdict = 'skip';
      else if (best.ok) { r.verdict = 'correct'; r.fixes = best.fixes; r.syn = best.syn; }
      else if (T.aiReady() && T.set().autoCheck) {
        out.innerHTML = T.thinking('Claude проверяет перевод…');
        const p = 'You check a Russian-speaking student\'s English translation of one sentence. The grammar topic being practised: ' + (tp.title || s[1]) + '.\n' +
          'Russian: ' + s[2] + '\nReference translations: ' + models.join(' | ') + '\nStudent\'s answer (' + (box.spoken ? 'spoken and transcribed by speech recognition: ignore punctuation, capitalisation and obvious recognition errors' : 'typed: ignore punctuation and capitalisation') + '): ' + text + '\n\n' +
          'Return only JSON: {"verdict": "correct" | "minor" | "wrong", "corrected": "...", "note": "...", "type": "...", "typos": []}\n' + T.TYPO_RULE + '\n' +
          '- correct: grammatical, natural and the meaning matches. It does NOT have to match the reference wording.\n- minor: the meaning is clear but there is a small slip (an article, a preposition, a word form).\n- wrong: an error in the practised structure, or the meaning differs or is incomplete.\n' +
          '- corrected: the student\'s own sentence with minimal corrections (if correct, repeat it unchanged).\n- note: 1-2 short sentences in ' + T.explainLang() + ' explaining the main problem; empty if correct.\n- type: one of ' + T.ERR_TYPES + '.';
        try {
          const j = await T.ask(p, { tier: 'quick' }) || {};
          r = { verdict: ['correct', 'minor', 'wrong'].indexOf(j.verdict) >= 0 ? j.verdict : 'wrong', corrected: String(j.corrected || '').slice(0, 400), note: String(j.note || '').slice(0, 400), type: String(j.type || '').slice(0, 30), by: 'ai', fixes: T.cleanTypos(j.typos) };
        } catch (e) { r.verdict = best.score >= 0.8 ? 'minor' : 'wrong'; r.err = T.aiError(e); }
      } else r.verdict = best.score >= 0.8 ? 'minor' : 'wrong';
      busy = false; done = true; reveal(r, text, best);
    }

    function reveal(r, text, best) {
      const V = { correct: ['good', '✓ Верно'], minor: ['mid', '≈ Почти'], wrong: ['bad', '✗ Есть ошибка'], skip: ['bad', 'Правильный ответ'] }[r.verdict];
      const target = r.by === 'ai' && r.corrected ? r.corrected : best.ans;
      let sug = { correct: 3, minor: 2, wrong: 1, skip: 1 }[r.verdict]; if (hints && sug > 2) sug = 2;
      let h = '<div class="verdict ' + V[0] + '">' + V[1] + '</div>' + T.typoHTML(r.fixes) + T.synHTML(r.syn);
      if (text && r.verdict !== 'correct') h += '<p class="small muted" style="margin:0 0 4px">' + (r.by === 'ai' ? 'Ваш ответ с исправлениями:' : 'Ваш ответ в сравнении с образцом:') + '</p><p class="answer">' + T.diffHTML(text, target) + '</p>';
      if (r.note) h += '<div class="note" style="margin-top:10px">' + esc(r.note) + '</div>';
      if (r.err) h += '<p class="small muted">' + esc(r.err) + ' Сравнил с образцом.</p>';
      if (r.by === 'local' && r.verdict !== 'correct' && text) h += '<p class="small muted">Сравнение с образцом по словам: другой правильный вариант тоже возможен. Оцените себя честно.</p>';
      h += '<p class="kicker" style="margin-top:16px">Как можно сказать</p><div class="list">' + models.map(m => '<div class="li"><div class="tx en">' + esc(m) + '</div>' + T.sayBtn(m, '') + '</div>').join('') + '</div>' +
        '<p class="hint" style="margin-top:10px">Произнесите правильный вариант вслух два раза, потом оцените себя.</p>' + T.gradeRow(T.card(id), sug);
      const out = $('#out', stage); out.innerHTML = h;
      const grade = g => {
        T.ensureCard(id, 'sent'); T.grade(id, g); T.log('interpret');
        if (r.by === 'ai' && r.verdict !== 'correct' && text && r.corrected) T.addMistake(text, r.corrected, r.note, r.type, s[2]);
        if (!again.has(s[0])) res.push({ s, verdict: r.verdict, g });
        if (g === 1 && !again.has(s[0])) { again.add(s[0]); queue.push(s); }
        i++; show();
      };
      out.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) grade(+b.dataset.g); });
      T.keyFn = e => { if (e.key >= '1' && e.key <= '4') { e.preventDefault(); grade(+e.key); } else if (e.key === 'Enter') { e.preventDefault(); grade(sug); } };
      if (T.set().autoSpeak && r.verdict !== 'correct') T.speak(target);
      const first = $('.grades .sug', out); if (first) first.focus({ preventScroll: true });
      out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  function finish() {
    T.keyFn = null;
    if (!res.length) return interpretHome(main);
    const ok = res.filter(x => x.verdict === 'correct').length;
    main.innerHTML = T.hero({ kicker: 'Interpret · итог', title: ok + ' из ' + res.length + '<br>с первого раза', claim: ok === res.length ? 'Чисто. Завтра фразы вернутся реже: интервалы растут.' : 'Ошибочные фразы вернутся в повторении раньше остальных, а исправления Claude попали в колоду ошибок.', pic: T.pic.interpret(T.due('sent').length) }) +
      '<div class="list">' + res.map(x => '<div class="li"><span class="dot ' + (x.verdict === 'correct' ? 'done' : x.verdict === 'minor' ? 'y' : 'r') + '" style="width:30px;height:30px;font-size:13px">' + (x.verdict === 'correct' ? '✓' : x.verdict === 'minor' ? '≈' : '✗') + '</span><div class="tx"><div>' + esc(x.s[2]) + '</div><div class="ru">' + esc(x.s[3].split('|')[0]) + '</div></div></div>').join('') + '</div>' +
      '<div class="row" style="margin-top:22px"><button class="btn red" id="more" type="button">Ещё 8 фраз</button><a class="btn ghost" href="#today">К плану</a></div>';
    $('#more', main).addEventListener('click', () => interpretRun(main, pickSentences(8, [])));
  }
}

T.views.interpret = {
  render(main) {
    const it = T.takeIntent();
    if (it.n) interpretRun(main, pickSentences(it.n, it.topics || [])); else interpretHome(main);
  }
};

/* ================= Review ================= */
function describe(c) {
  const k = c.id.slice(3), d = c.data || {};
  if (c.deck === 'phrase') { const p = T.phraseById[k]; if (!p) return null; const cat = (T.phraseCats || {})[p[1]] || []; return { kick: 'Фраза · ' + (cat[1] || ''), prompt: p[3], ans: [p[2]], show: p[2], ex: p[4], say: core(p[2]) + '. ' + p[4], mode: 'cov' }; }
  if (c.deck === 'vocab') { const v = T.vocabById[k]; if (!v) return null; const tp = (T.vocabTopics || {})[v[1]] || []; return { kick: 'Термин · ' + (tp[1] || ''), prompt: v[3], ans: [v[2]], show: v[2], ex: v[4], say: v[2] + '. ' + v[4], mode: 'cov' }; }
  if (c.deck === 'sent') { const s = T.sentenceById[k]; if (!s) return null; const m = s[3].split('|'); return { kick: 'Перевод · ' + ((T.topicById[s[1]] || {}).title || ''), prompt: s[2], ans: m, show: m.join('\n'), say: m[0], mode: 'sim' }; }
  if (c.deck === 'mistake') return { kick: 'Ваша ошибка' + (d.type ? ' · ' + ((T.TYPE_RU || {})[String(d.type).toLowerCase()] || d.type) : '') + (d.n > 1 ? ' · ×' + d.n : ''), pre: 'Исправьте:', prompt: d.wrong, ans: [d.right], show: d.right, ex: d.why, ctx: d.ctx, say: d.right, mode: 'sim' };
  if (c.deck === 'mine') return d.ru ? { kick: 'Моя фраза', prompt: d.ru, ans: [d.en], show: d.en, say: d.en, mode: 'cov' } : { kick: 'Моя фраза', pre: 'Составьте предложение с фразой:', prompt: d.en, ans: [d.en], show: d.en, say: d.en, mode: 'free' };
  if (c.deck === 'word') { const w = T.wordById && T.wordById[k]; if (!w) return null; return { kick: 'Слово · ' + T.wordListName(w), prompt: w[1], ans: [w[0]], show: w[0] + (w[2] && T.posLabel ? ' (' + T.posLabel(w[2]) + ')' : ''), say: w[0], mode: 'cov' }; }
  return null;
}
T.describeCard = describe;
function addNew(n) {
  let added = 0;
  for (const id of T.wordOrder()) { if (added >= n) break; if (!T.S.cards[id]) { T.ensureCard(id, id.slice(0, 2) === 'ph' ? 'phrase' : 'vocab'); added++; } }
  if (added) { const d = T.day(); d.intro = (d.intro || 0) + added; T.touch('days', d.id); }
  return added;
}

function reviewRun(main, introduced, decks, opt) {
  opt = opt || {}; /* opt.ids: practise these cards now, due or not; opt.back: the section to return to */
  const queue = (opt.ids ? opt.ids.map(id => T.S.cards[id]).filter(Boolean) : T.shuffle(T.due()).filter(c => !decks || decks.indexOf(c.deck) >= 0)).filter(c => describe(c)), times = {};
  let n = 0;
  if (!queue.length) return reviewDone(main, 0, opt.back);
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:10px"><p class="kicker" style="margin:0">Review · осталось <span id="cnt"></span></p><button class="btn ghost sm" id="quit" type="button">Завершить</button></div><div class="prog"><i id="pg"></i></div>' +
    (introduced ? '<p class="small muted" style="margin:-8px 0 14px">Сегодня добавлено ' + introduced + ' ' + T.plural(introduced, 'новая карточка', 'новые карточки', 'новых карточек') + ' из словаря.</p>' : '') + '<div id="stage"></div>';
  $('#quit', main).addEventListener('click', () => reviewDone(main, n, opt.back));
  const stage = $('#stage', main), total = queue.length;
  show();
  function show() {
    if (!queue.length) return reviewDone(main, n, opt.back);
    const c = queue[0], d = describe(c), isNew = !c.reps && !c.last && c.deck !== 'mistake'; /* a mistake was already shown corrected: fix it yourself from the first time */
    $('#cnt', main).textContent = queue.length; $('#pg', main).style.width = Math.min(100, (n / (n + queue.length)) * 100) + '%';
    stage.innerHTML = '<div class="stage ' + ({ phrase: 'y', vocab: 'b', sent: 'r', mistake: 'r', mine: 'y' }[c.deck] || '') + ' rise"><div class="row" style="margin-bottom:12px"><span class="tag">' + esc(d.kick) + '</span>' + (isNew ? '<span class="tag y">new</span>' : '') + '</div>' +
      (d.pre ? '<p class="muted" style="margin:0 0 6px">' + esc(d.pre) + '</p>' : '') + '<p class="prompt">' + esc(d.prompt) + '</p>' + (d.ctx ? '<p class="small muted">Контекст: ' + esc(d.ctx) + '</p>' : '') +
      '<div id="ab"></div><div class="row" id="acts" style="margin-top:12px"><button class="btn red" id="rev" type="button">' + (isNew ? 'Показать' : 'Показать ответ') + '</button></div><div id="out" style="margin-top:8px"></div></div>';
    let box = null;
    if (!isNew) box = T.answerBox($('#ab', stage), { placeholder: d.mode === 'free' ? 'Your sentence' : 'Say or type it in English', onEnter: reveal });
    else $('#ab', stage).innerHTML = '<p class="hint">Новая карточка: посмотрите ответ, прослушайте и повторите вслух.</p>';
    let shown = false;
    $('#rev', stage).addEventListener('click', reveal);
    T.keyFn = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } };
    if (isNew) reveal();
    async function reveal() {
      if (shown) return; shown = true;
      if (box) { await box.stop(); box.lock(true); }
      $('#acts', stage).hidden = true;
      const text = box ? box.text : '';
      let sug = isNew ? 3 : 0, verdict = '';
      if (text && d.mode !== 'free') {
        const ck = d.mode === 'cov' ? null : T.check(text, d.ans, { syn: true });
        const sc = ck ? ck.score : Math.max.apply(null, d.ans.map(a => coverage(text, a)));
        sug = sc >= 0.999 ? 3 : sc >= 0.75 ? 2 : 1;
        verdict = '<div class="verdict ' + (sug === 3 ? 'good">✓ Верно' : sug === 2 ? 'mid">≈ Почти' : 'bad">✗ Не совсем') + '</div>' + (ck && ck.ok ? T.typoHTML(ck.fixes) + T.synHTML(ck.syn) : '') + (ck && sug < 3 ? '<p class="answer">' + T.diffHTML(text, ck.ans) + '</p>' : '');
        if (c.deck === 'mistake' && ck && !ck.ok && T.check(text, [d.prompt]).ok) { sug = 1; verdict = '<div class="verdict bad">✗ Та же ошибка, что и раньше</div><p class="answer">' + T.diffHTML(text, ck.ans) + '</p>'; }
      }
      const out = $('#out', stage);
      out.innerHTML = verdict + '<div class="better" style="margin-top:8px">' + esc(d.show).replace(/\n/g, '<br>') + '</div>' + (d.ex ? '<p style="margin-top:10px">' + esc(d.ex) + '</p>' : '') +
        '<div class="row" style="margin-top:8px">' + T.sayBtn(d.say, 'Listen') + '</div>' + T.gradeRow(c, sug || null);
      out.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) grade(+b.dataset.g); });
      T.keyFn = e => { if (e.key >= '1' && e.key <= '4') { e.preventDefault(); grade(+e.key); } else if (e.key === 'Enter' && sug) { e.preventDefault(); grade(sug); } };
      if (T.set().autoSpeak && (isNew || sug < 3)) T.speak(d.say);
    }
    function grade(g) {
      if (opt.ids && c.due > T.todayNum() && g > 1) { /* extra practice before the card is due: the schedule stays */ } else T.grade(c.id, g);
      T.log('review'); n++;
      queue.shift(); times[c.id] = (times[c.id] || 0) + 1;
      if (g === 1 && times[c.id] < 3) queue.splice(Math.min(queue.length, 3 + Math.floor(Math.random() * 3)), 0, c);
      show();
    }
  }
  void total;
}

function reviewDone(main, n, back) {
  T.keyFn = null;
  if (back === 'mistakes') {
    const ms = Object.values(T.S.cards).filter(c => c.deck === 'mistake' && !c.off), left = T.mistakesDue().length;
    main.innerHTML = T.hero({ kicker: 'Mistakes · работа над ошибками', title: '→ Готово', claim: (n ? 'Ответов: ' + n + '. ' : '') + (left ? 'К повтору сегодня ещё ' + left + '. ' : 'На сегодня ошибки повторены. ') + 'Ошибка считается исправленной, когда вы несколько раз подряд, с перерывами в несколько дней, пишете её правильно.', pic: T.pic.mistakes(ms.length, ms.filter(T.known).length) }) +
      '<div class="row"><a class="btn red" href="#mistakes">К ошибкам</a><a class="btn ghost" href="#today">К плану</a></div>';
    return;
  }
  const tomorrow = Object.values(T.S.cards).filter(c => !c.off && c.due === T.todayNum() + 1).length;
  const left = T.wordOrder().filter(id => !T.S.cards[id]).length;
  main.innerHTML = T.hero({ kicker: 'Review', title: n ? '→ Готово<br>на сегодня' : '→ Всё<br>повторено', claim: (n ? 'Повторено карточек: ' + n + '. ' : '') + 'Завтра ждут ' + tomorrow + ' ' + T.plural(tomorrow, 'карточка', 'карточки', 'карточек') + '. Повторение работает, когда вы возвращаетесь каждый день: даже пять минут лучше, чем час раз в неделю.', pic: T.pic.review(0) }) +
    '<div class="row">' + (left ? '<button class="btn red" id="add" type="button">+5 новых фраз и терминов</button>' : '') + '<button class="btn" id="intr" type="button">Перевод фраз (Interpret)</button><a class="btn ghost" href="#today">К плану</a></div>';
  const a = $('#add', main); if (a) a.addEventListener('click', () => { addNew(5); reviewRun(main, 0); });
  $('#intr', main).addEventListener('click', () => T.start('interpret', { n: 8 }));
}

T.views.review = { render(main) { const it = T.takeIntent(); if (it.ids || it.decks) reviewRun(main, 0, it.decks, it); else reviewRun(main, T.introduceNew()); } };

/* ================= Phrasebook ================= */
const status = id => { const c = T.card(id); if (!c || c.off) return ''; return T.known(c) ? '<span class="tag b">знаю</span>' : '<span class="tag y">учу</span>'; };
T.views.phrasebook = {
  render(main) {
    const want = T.takeIntent().tab, TABS = [['disc', 'Discussion'], ['talk', 'Everyday'], ['media', 'Media'], ['terms', 'Terms'], ['words', 'Words'], ['my', 'Mine']];
    const st = { tab: ({ ph: 'disc', vo: 'terms' })[want] || (TABS.some(t => t[0] === want) ? want : 'disc'), cat: '', q: '' };
    const learned = Object.values(T.S.cards).filter(T.known).length;
    main.innerHTML = T.hero({ kicker: 'Phrasebook', title: '→ Фразы, которые<br>держат речь', claim: 'Связки для семинара и спора, разговорный английский на каждый день, язык новостей и дипломатии, термины политологии, МО и истории и общие слова. Нажмите «Учить», и карточка появится в повторении.', pic: T.pic.book(learned) }) +
      '<div class="tabs" role="tablist">' + TABS.map(t => '<button role="tab" data-tab="' + t[0] + '">' + t[1] + '</button>').join('') + '</div><div id="pb"></div>';
    const pb = $('#pb', main);
    main.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { st.tab = b.dataset.tab; st.cat = ''; st.q = ''; draw(); } });
    draw();
    function draw() {
      T.$$('.tabs [data-tab]', main).forEach(b => b.setAttribute('aria-selected', b.dataset.tab === st.tab));
      if (st.tab === 'my') return drawMine();
      const isPh = ['disc', 'talk', 'media'].indexOf(st.tab) >= 0, cats = isPh ? T.phraseCats : T.vocabTopics, pre = isPh ? 'ph:' : 'vo:';
      const grp = isPh ? st.tab : st.tab === 'terms' ? 'pol' : 'gen';
      const items = isPh ? (T.phrases || []).filter(p => T.phraseGroup(p) === grp) : (T.vocab || []).filter(v => T.vocabGroup(v) === grp);
      const keys = Object.keys(cats).filter(k => (cats[k][2] || (isPh ? 'disc' : 'pol')) === grp);
      pb.innerHTML = '<input type="search" id="q" placeholder="Поиск по-английски или по-русски" aria-label="Search" value="' + esc(st.q) + '"><div class="chips" id="cats" style="margin:14px 0 20px"></div><div id="lst"></div>';
      const chips = [['', 'Все · ' + items.length]].concat(keys.map(k => [k, cats[k][0]]));
      const drawChips = () => { $('#cats', pb).innerHTML = chips.map(c => '<button type="button" class="chip" data-c="' + c[0] + '" aria-pressed="' + (st.cat === c[0]) + '">' + esc(c[1]) + '</button>').join(''); };
      const drawList = () => {
        const q = st.q.trim().toLowerCase();
        const rows = items.filter(x => (!st.cat || x[1] === st.cat) && (!q || (x[2] + ' ' + x[3]).toLowerCase().indexOf(q) >= 0));
        let h = '', last = '';
        rows.forEach(x => {
          if (x[1] !== last) { last = x[1]; h += '<h2 class="disp" style="margin:26px 0 10px">' + esc(cats[x[1]][0]) + ' —</h2><p class="muted" style="margin:-4px 0 8px">' + esc(cats[x[1]][1]) + '</p>'; }
          const id = pre + x[0], c = T.card(id);
          h += '<div class="li"><div class="tx"><div class="en"><b>' + esc(x[2]) + '</b> ' + status(id) + '</div><div class="ru">' + esc(x[3]) + '</div><div class="small" style="margin-top:4px">' + esc(x[4]) + '</div></div><div class="row" style="flex-wrap:nowrap">' + T.sayBtn(core(x[2]) + '. ' + x[4], '') +
            (c && !c.off ? '' : '<button type="button" class="btn ghost sm" data-learn="' + esc(id) + '">Учить</button>') + '</div></div>';
        });
        $('#lst', pb).innerHTML = rows.length ? '<div class="list">' + h + '</div>' : '<div class="empty">Ничего не нашлось.</div>';
      };
      drawChips(); drawList();
      $('#cats', pb).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { st.cat = b.dataset.c; drawChips(); drawList(); } });
      $('#q', pb).addEventListener('input', e => { st.q = e.target.value; drawList(); });
      $('#lst', pb).addEventListener('click', e => {
        const b = e.target.closest('[data-learn]'); if (!b) return;
        const id = b.dataset.learn, c = T.card(id);
        if (c) { c.off = false; c.due = T.todayNum(); T.touch('cards', id); } else T.ensureCard(id, isPh ? 'phrase' : 'vocab');
        b.outerHTML = '<span class="tag y">учу</span>'; T.toast('Добавлено: карточка уже ждёт в Review');
      });
    }
    function drawMine() {
      const mine = Object.values(T.S.cards).filter(c => !c.off && (c.deck === 'mine' || c.deck === 'mistake')).sort((a, b) => b.created - a.created);
      pb.innerHTML = '<section class="card y"><p class="kicker">Своя фраза</p><div class="split"><div><label class="lab" for="en">English</label><input type="text" id="en" placeholder="e.g. to strike a balance between"></div><div><label class="lab" for="ru">Перевод (необязательно)</label><input type="text" id="ru" placeholder="найти баланс между"></div></div><div class="row" style="margin-top:14px"><button class="btn" id="add" type="button">Добавить в карточки</button></div></section>' +
        (mine.length ? '<div class="list" id="mineList">' + mine.map(c => { const d = c.data || {}; return '<div class="li"><div class="tx">' + (c.deck === 'mistake' ? '<div class="en"><del>' + esc(d.wrong) + '</del> → <ins>' + esc(d.right) + '</ins></div><div class="small">' + esc(d.why) + '</div>' : '<div class="en"><b>' + esc(d.en) + '</b></div><div class="ru">' + esc(d.ru) + '</div>') + '</div>' + status(c.id) + '<button type="button" class="btn ghost sm" data-del="' + esc(c.id) + '" aria-label="Удалить">✕</button></div>'; }).join('') + '</div>'
          : '<div class="empty">Здесь появятся ваши фразы и ошибки, которые Claude нашёл в речи и письме.</div>');
      $('#add', pb).addEventListener('click', () => { const en = $('#en', pb).value.trim(); if (!en) return; T.addPhrase(en, $('#ru', pb).value.trim()); T.toast('Фраза добавлена в повторение'); drawMine(); });
      const ml = $('#mineList', pb);
      if (ml) ml.addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; const c = T.card(b.dataset.del); if (c) { c.off = true; T.touch('cards', c.id); } b.closest('.li').remove(); });
    }
  }
};
})();
