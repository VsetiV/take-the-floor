/* Chunks (v3): ready-made blocks of speech, learned whole (Boers et al. 2006; Wray 2002).
   Two drills take turns in one session (interleaving): build the phrase from its words, and finish a phrase from its start.
   Then a short monologue where three given blocks must be used; the app finds them in what you said, offline.
   Phrases: data/phrases*.js ([id, category, english, russian, example]). */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const GROUPS = [['disc', 'Для семинара'], ['talk', 'На каждый день'], ['media', 'Язык новостей']];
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
  st = st || { grp: T.set().focus === 'gen' ? 'talk' : 'disc' };
  const cnt = g => pool(g).length;
  main.innerHTML = T.hero({ kicker: 'Chunks · готовые блоки', title: '→ Собери<br>и скажи', claim: 'Беглая речь строится из готовых блоков: «on the other hand», «that\'s a good question», «to strike a deal». Блок учат целиком: собрать из слов, вспомнить по началу, а потом вставить в свою речь.', pic: T.pic.cards(Object.values(T.S.cards).filter(c => c.deck === 'phrase' && !c.off).length, 'phrases in review') }) +
    '<section class="card y"><p class="kicker">Шаг 1 · собери фразу</p><p style="margin:0 0 12px">8 фраз. Форматы чередуются: собрать фразу из слов или закончить её по началу. Ошибка — сначала подсказка и вторая попытка, потом ответ.</p>' +
    '<div class="chips" id="grp">' + GROUPS.map(g => '<button type="button" class="chip" data-g="' + g[0] + '" aria-pressed="' + (g[0] === st.grp) + '">' + esc(g[1]) + ' · ' + cnt(g[0]) + '</button>').join('') + '</div>' +
    '<div class="row" style="margin-top:16px"><button class="btn red" id="go" type="button">Начать</button></div></section>' +
    '<section class="card r"><p class="kicker">Шаг 2 · монолог с блоками</p><p style="margin:0 0 12px">Вопрос и три блока. Ответьте за минуту и вставьте все три: приложение само найдёт их в вашей речи.</p><div class="row"><button class="btn red" id="mono" type="button">Монолог</button></div></section>';
  $('#grp', main).addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; st.grp = b.dataset.g; home(main, st); });
  $('#go', main).addEventListener('click', () => run(main, pickSet(st.grp, 8), st));
  $('#mono', main).addEventListener('click', () => mono(main, null, st));
}

function run(main, list, st) {
  if (!list.length) { T.toast('Здесь пока нет фраз.'); return home(main, st); }
  let i = 0; const res = [];
  window.scrollTo(0, 0);
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:10px"><p class="kicker" style="margin:0">Chunks · <span id="cnt"></span></p><button class="btn ghost sm" id="quit" type="button">Завершить</button></div><div class="prog"><i id="pg"></i></div><div id="stage"></div>';
  $('#quit', main).addEventListener('click', finish);
  const stage = $('#stage', main);
  show();

  function show() {
    if (i >= list.length) return finish();
    const p = list[i], w = words(p), fmt = i % 2 === 0 ? 'build' : 'finish', target = coreOf(p);
    $('#cnt', main).textContent = (i + 1) + ' / ' + list.length; $('#pg', main).style.width = (i / list.length * 100) + '%';
    const cat = ((T.phraseCats || {})[p[1]] || [])[1] || '';
    let h = '<div class="stage ' + (fmt === 'build' ? 'y' : 'b') + ' rise"><div class="row" style="margin-bottom:10px"><span class="tag">' + esc(cat) + '</span><span class="tag o">' + (fmt === 'build' ? 'собери из слов' : 'закончи фразу') + '</span></div>' +
      '<p class="muted" style="margin:0 0 4px">По-русски:</p><p class="prompt">' + esc(p[3]) + '</p>';
    const cut = Math.max(1, Math.floor(w.length / 2)), head = w.slice(0, cut).join(' ');
    let mix = w.map((x, k) => k);
    if (fmt === 'build') {
      for (let n = 0; n < 8 && mix.every((x, k) => x === k || w[x] === w[k]); n++) mix = T.shuffle(mix);
      h += '<div class="built" id="built" aria-live="polite"></div><div class="chips pool" id="pool">' + mix.map(k => '<button type="button" class="chip" lang="en" data-k="' + k + '">' + esc(w[k]) + '</button>').join('') + '</div>';
    } else h += '<p class="answer" lang="en" style="margin:0 0 6px"><b>' + esc(head) + '</b> …</p><div id="ab"></div>';
    h += '<div id="hint"></div><div class="row" id="acts" style="margin-top:12px"><button class="btn red" id="chk" type="button">Проверить</button>' + (fmt === 'build' ? '<button class="btn ghost" id="rst" type="button">Сбросить</button>' : '') + '<button class="btn ghost" id="skip" type="button">Не знаю</button></div><div id="out" style="margin-top:8px"></div></div>';
    stage.innerHTML = h;
    let built = [], tries = 0, over = false, box = null;
    if (fmt === 'build') {
      const bw = $('#built', stage), pl = $('#pool', stage);
      const draw = () => { bw.innerHTML = built.map((k, n) => '<button type="button" class="chip" lang="en" data-b="' + n + '">' + esc(w[k]) + '</button>').join(''); T.$$('[data-k]', pl).forEach(c => { c.hidden = built.indexOf(+c.dataset.k) >= 0; }); };
      pl.addEventListener('click', e => { const c = e.target.closest('[data-k]'); if (c && !over) { built.push(+c.dataset.k); draw(); if (built.length === w.length) check(false); } });
      bw.addEventListener('click', e => { const c = e.target.closest('[data-b]'); if (c && !over) { built.splice(+c.dataset.b, 1); draw(); } });
      $('#rst', stage).addEventListener('click', () => { if (!over) { built = []; draw(); } });
      draw();
      T.keyFn = e => { if (e.key === 'Enter' && !over) { e.preventDefault(); check(false); } };
    } else {
      box = T.answerBox($('#ab', stage), { placeholder: 'Закончите по-английски', onEnter: () => check(false) });
      T.keyFn = null;
    }
    $('#chk', stage).addEventListener('click', () => check(false));
    $('#skip', stage).addEventListener('click', () => check(true));

    async function check(skip) {
      if (over) return;
      let said = '';
      if (fmt === 'build') {
        if (!skip && built.length < w.length) { T.toast('Используйте все слова.'); return; }
        said = built.map(k => w[k]).join(' ');
      } else {
        await box.stop(); const t = box.text;
        if (!t && !skip) { box.focus(); return; }
        said = t ? head + ' ' + t.replace(new RegExp('^' + head.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*', 'i'), '') : '';
      }
      const ok = !skip && T.check(said, [target]).ok;
      if (!ok && !skip && tries === 0) {
        tries++;
        let hn;
        if (fmt === 'build') {
          const a = T.canon(said).split(' '), b = T.canon(target).split(' ');
          let k = 0; while (k < b.length && a[k] === b[k]) k++;
          hn = { msg: k ? 'Первые ' + k + ' ' + T.plural(k, 'слово стоит', 'слова стоят', 'слов стоят') + ' верно, дальше порядок другой.' : 'Начало другое: с какого слова начинается фраза?', mask: '' };
          built = built.slice(0, k); T.$$('[data-k]', stage).forEach(c => { c.hidden = built.indexOf(+c.dataset.k) >= 0; });
          $('#built', stage).innerHTML = built.map((x, n) => '<button type="button" class="chip" lang="en" data-b="' + n + '">' + esc(w[x]) + '</button>').join('');
        } else { hn = T.hintFor(said, [target]); box.focus(); }
        $('#hint', stage).innerHTML = T.hintHTML(hn);
        $('#chk', stage).textContent = 'Проверить ещё раз'; $('#skip', stage).textContent = 'Показать ответ';
        return;
      }
      over = true; if (box) box.lock(true); $('#acts', stage).hidden = true; $('#hint', stage).innerHTML = '';
      res.push({ p, ok, hinted: ok && tries > 0 });
      const id = 'ph:' + p[0], has = T.card(id) && !T.card(id).off;
      $('#out', stage).innerHTML = '<div class="verdict ' + (ok && !tries ? 'good">✓ Верно' : ok ? 'mid">✓ Верно со второй попытки' : 'bad">' + (skip ? 'Ответ' : '✗ Не совсем')) + '</div>' +
        (!ok && said ? '<p class="answer" lang="en">' + T.diffHTML(said, target) + '</p>' : '') +
        '<div class="better" lang="en">' + esc(p[2]) + '</div><p style="margin-top:10px" lang="en">' + esc(p[4]) + '</p><p class="hint">Прослушайте пример и скажите его вслух: блок запоминается вместе с ситуацией.</p>' +
        '<div class="row">' + T.sayBtn(p[4], 'Пример') + '<button class="btn red" type="button" id="nx">Дальше →</button>' + (has ? '' : '<button class="btn ghost sm" type="button" id="add">+ В карточки</button>') + '</div>';
      $('#nx', stage).addEventListener('click', next);
      const ad = $('#add', stage); if (ad) ad.addEventListener('click', () => { const c = T.card(id); if (c) { c.off = false; c.due = T.todayNum(); T.touch('cards', id); } else T.ensureCard(id, 'phrase'); ad.textContent = '✓ В повторении'; ad.disabled = true; });
      $('#nx', stage).focus({ preventScroll: true });
      T.keyFn = e => { if (e.key === 'Enter') { e.preventDefault(); next(); } };
      if (T.set().autoSpeak && (!ok || tries)) T.speak(p[4]);
    }
    function next() { if (!over) return; over = false; i++; T.log('chunks'); show(); }
  }

  function finish() {
    T.keyFn = null;
    if (!res.length) return home(main, st);
    const ok = res.filter(x => x.ok && !x.hinted).length;
    main.innerHTML = T.hero({ kicker: 'Chunks · итог', title: ok + ' из ' + res.length + '<br>с первого раза', claim: 'Теперь вставьте блоки в свою речь: монолог на минуту с тремя блоками — следующий шаг.', pic: T.pic.cards(res.length, 'phrases') }) +
      '<div class="list">' + res.map(x => '<div class="li"><span class="dot ' + (x.ok && !x.hinted ? 'done' : x.ok ? 'y' : 'r') + '" style="width:30px;height:30px;font-size:13px">' + (x.ok ? '✓' : '✗') + '</span><div class="tx"><div class="en"><b>' + esc(x.p[2]) + '</b></div><div class="ru">' + esc(x.p[3]) + '</div></div>' + T.sayBtn(T.chunkCore(x.p[2]), '') + '</div>').join('') + '</div>' +
      '<div class="row" style="margin-top:22px"><button class="btn red" id="mono" type="button">Монолог с этими блоками</button><button class="btn" id="more" type="button">Ещё 8 фраз</button><a class="btn ghost" href="#today">К плану</a></div>';
    $('#more', main).addEventListener('click', () => run(main, pickSet(st.grp, 8), st));
    $('#mono', main).addEventListener('click', () => mono(main, null, st, T.shuffle(res.map(x => x.p)).slice(0, 3)));
  }
}

/* one minute of speech with three given blocks */
function mono(main, qid, st, given) {
  T.strandNow = 'out';
  const qs = T.byDomain(T.questions || [], T.set().domain || '');
  const done = {}; T.attemptsList('chunkmono').forEach(a => { done[a.task] = 1; });
  const q = (qid && (T.questions || []).find(x => x[0] === qid)) || T.pickFresh(qs.length ? qs : T.questions, x => done[x[0]]);
  if (!q) return home(main, st);
  let ch = (given || []).filter(Boolean);
  if (ch.length < 3) {
    const cats = MONO[T.isG(q) ? 'g' : 'pol'];
    T.shuffle(cats).forEach(c => { if (ch.length >= 3) return; const o = (T.phrases || []).filter(p => p[1] === c && usable(p) && ch.indexOf(p) < 0); if (o.length) ch.push(T.pick(o)); });
  }
  const back = () => home(main, st || {});
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:14px"><p class="kicker" style="margin:0">Chunks · монолог с блоками</p><button class="btn ghost sm" id="back" type="button">← К блокам</button></div>' +
    '<div class="stage r rise"><p class="prompt" lang="en">' + esc(q[1]) + '</p><div class="row">' + T.sayBtn(q[1], 'Listen') + '</div>' +
    '<p class="kicker" style="margin-top:14px">Вставьте все три блока</p><div class="list chunks" id="chl"></div></div><div id="sb"></div>' +
    '<div class="row" style="margin-top:14px"><button class="btn red" id="done" type="button">Готово: проверить блоки</button></div><div id="res"></div>';
  $('#back', main).addEventListener('click', back);
  const chl = $('#chl', main);
  const drawCh = text => { chl.innerHTML = ch.map(p => { const u = text != null && T.chunkUsed(text, p[2]); return '<div class="li"><span class="dot ' + (text == null ? 'y' : u ? 'done' : 'o') + '" style="width:28px;height:28px;font-size:13px">' + (text == null ? '•' : u ? '✓' : '–') + '</span><div class="tx"><div class="en"><b>' + esc(p[2]) + '</b> <span class="ru">' + esc(p[3]) + '</span></div></div></div>'; }).join(''); };
  drawCh(null);
  const dinfo = { id: 'chunkmono:' + q[0], view: 'chunks', ref: { mono: q[0] }, title: 'Монолог с блоками: ' + String(q[1]).slice(0, 110), then: back };
  const sb = T.speakBox($('#sb', main), { defer: dinfo, limit: 60, big: true, onInput: v => drawCh(v), onLimit: () => T.toast('Минута прошла. Нажмите «Готово».') });
  let fin = false;
  $('#done', main).addEventListener('click', async () => {
    if (fin) return;
    await sb.stop();
    const text = sb.text, sec = Math.max(1, sb.seconds), w = T.words(text);
    if (w < 3) { T.toast('Скажите хотя бы пару предложений.'); return; }
    fin = true; $('#done', main).disabled = true; sb.ta.readOnly = true; T.undefer(dinfo.id);
    const n = ch.filter(p => T.chunkUsed(text, p[2])).length, x = { sec, words: w, wpm: sec >= 10 ? Math.round(w / (sec / 60)) : null, pauses: sb.pauses, chunks: [n, ch.length] };
    const a = T.addAttempt({ kind: 'chunkmono', task: q[0], title: String(q[1]).slice(0, 160), text: text.slice(0, 4000), sec, words: w, wpm: x.wpm, used: n });
    T.log('chunkmono'); T.log('words', w);
    drawCh(text);
    const res = $('#res', main);
    res.innerHTML = '<div class="rise"><h2 class="disp" style="margin-top:22px">' + (n === ch.length ? 'Все блоки в речи —' : 'Блоков: ' + n + ' из ' + ch.length + ' —') + '</h2>' + T.fluStats(x) +
      '<p class="small muted">' + (n === ch.length ? 'Отлично: блоки прозвучали в вашей речи.' : 'Не прозвучавшие блоки отмечены «–». Попробуйте ещё раз тот же вопрос: со второй попытки блоки встают на место.') + '</p><div id="fb"></div>' +
      '<div class="row" style="margin-top:18px"><button class="btn red" id="again" type="button">Ещё раз этот вопрос</button><button class="btn" id="new" type="button">Новый вопрос</button>' + (T.aiReady() ? '<button class="btn ghost" id="ai" type="button">Разбор от ' + esc(T.aiName()) + '</button>' : '') + '</div></div>';
    $('#again', res).addEventListener('click', () => { mono(main, q[0], st, ch); window.scrollTo(0, 0); });
    $('#new', res).addEventListener('click', () => { mono(main, null, st); window.scrollTo(0, 0); });
    const ai = $('#ai', res);
    if (ai) ai.addEventListener('click', () => { ai.remove(); T.feedbackFlow($('#fb', res), { mode: 'speak', task: q[1] + '\nThe learner had to use these phrases: ' + ch.map(p => p[2]).join('; '), text, sec, words: w, wpm: x.wpm }, { onResult: fb => { a.level = fb.level; a.fb = fb; T.touch('attempts', a.id); } }); });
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
