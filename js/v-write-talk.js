/* Writing with feedback; conversation partner: in-app chat, prompts for Claude voice mode, transcript analysis. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const dkey = id => 'take-the-floor.draft.' + id;
const getDraft = id => { try { return localStorage.getItem(dkey(id)) || ''; } catch (e) { return ''; } };
const setDraft = (id, v) => { try { if (v) localStorage.setItem(dkey(id), v); else localStorage.removeItem(dkey(id)); } catch (e) { /* private mode */ } };
const LINK_CATS = ['st', 'cc', 'ce', 'ev', 'hd', 'cn'];

/* ================= Writing ================= */
function writeHome(main, tab) {
  tab = tab || 'para';
  const list = T.attemptsList('write'), tries = {};
  list.forEach(a => { tries[a.task] = (tries[a.task] || 0) + 1; });
  const back = { label: 'Все темы', go: () => writeHome(main, tab) };
  main.innerHTML = T.hero({ kicker: 'Writing', title: '→ Пиши<br>и переписывай', claim: 'Абзац или эссе по теме, разбор от ' + T.aiName() + ': сначала только места ошибок и правила, вы исправляете сами, затем вы переписываете текст с учётом правок. Ошибки уходят в колоду повторения и возвращаются, пока не исчезнут.', pic: T.pic.write(list.reduce((s, a) => s + (a.words || 0), 0)) }) +
    '<div class="tabs" role="tablist">' + [['para', 'Paragraph'], ['essay', 'Essay'], ['free', 'Свой текст']].map(t => '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + '</button>').join('') + '</div>' +
    (tab === 'free' ? '' : '<div id="domh" style="margin-bottom:16px">' + T.domainSeg() + '</div>') + '<div id="pane"></div>';
  main.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) writeHome(main, b.dataset.tab); });
  if (tab !== 'free') T.onDomain($('#domh', main), () => writeHome(main, tab));
  const pane = $('#pane', main);
  if (tab === 'free') {
    pane.innerHTML = '<div class="card y"><p>Вставьте любой свой текст: письмо преподавателю, абзац курсовой, ответ на семинарский вопрос. ' + T.aiName() + ' разберёт ошибки и покажет, как написать сильнее.</p><label class="lab" for="ft">Что это за текст и для кого (необязательно)</label><input type="text" id="ft" placeholder="Например: email to my professor asking for feedback"><div class="row" style="margin-top:14px"><button class="btn red" id="go" type="button">Открыть редактор</button></div></div>';
    $('#go', pane).addEventListener('click', () => editor(main, { id: 'free', kind: 'free', prompt: $('#ft', pane).value.trim() || 'Free writing: improve this text.', words: [0, 0] }, back));
    return;
  }
  const items = T.byDomain(T.writing.filter(w => w.kind === tab), T.set().domain || '');
  pane.innerHTML = '<div class="row" style="margin-bottom:14px"><button class="btn red" id="rnd" type="button">Случайная тема</button><span class="muted small">' + (tab === 'para' ? '80–130 слов · около 15 минут' : '200–300 слов · около 40 минут') + '</span></div><div class="list">' +
    items.map((w, i) => '<button type="button" class="li tile" data-i="' + i + '" style="background:none;border-bottom:1px solid var(--line)"><span class="tx en">' + esc(w.prompt) + '</span>' + (tries[w.id] ? '<span class="tag b">' + tries[w.id] + '×</span>' : '') + (getDraft(w.id) ? '<span class="tag y">черновик</span>' : '') + '</button>').join('') + '</div>';
  pane.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) editor(main, items[+b.dataset.i], back); });
  $('#rnd', pane).addEventListener('click', () => { const fresh = items.filter(w => !tries[w.id]); editor(main, T.pick(fresh.length ? fresh : items), back); });
}

function editor(main, task, back, prevText, version, fixList) {
  version = version || 1;
  fixList = (fixList || []).filter(e => e && e.wrong);
  const min = task.words[0], max = task.words[1];
  const helpers = [];
  /* emails and everyday paragraphs get message and conversation phrases instead of academic linkers */
  (task.g ? ['tl', 'ex', 'fi', 'cc', 'ce', 'cn'] : LINK_CATS).forEach(c => { T.shuffle((T.phrases || []).filter(p => p[1] === c)).slice(0, 2).forEach(p => helpers.push(p)); });
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:14px"><p class="kicker" style="margin:0">Writing · ' + ({ para: 'Paragraph', essay: 'Essay', free: 'Свой текст' }[task.kind]) + (version > 1 ? ' · версия ' + version : '') + '</p><button class="btn ghost sm" id="back" type="button">← ' + esc(back.label) + '</button></div>' +
    '<div class="stage y rise"><p class="prompt">' + esc(task.prompt) + '</p>' + (min ? '<p class="muted" style="margin:0">Объём: ' + min + '–' + max + ' слов.' + (task.kind === 'essay' ? ' Структура: вступление с тезисом → 2–3 абзаца с аргументами и примерами → вывод.' : ' Структура: главное предложение → объяснение → пример → вывод.') + '</p>' : '') + '</div>' +
    (fixList.length ? '<section class="card r" id="fixes"><p class="kicker">Что исправить в этой версии</p><p class="small muted" style="margin:0 0 8px">Исправьте сами. Когда фрагмента с ошибкой больше нет в тексте, он отмечается ✓. Правильный вариант — по кнопке.</p><div>' +
      fixList.map((e, i) => '<div class="edit" data-fi="' + i + '"><div class="w"><span class="fxst" aria-hidden="true">○</span> <mark>' + esc(e.wrong) + '</mark><span class="fix" hidden> → <ins>' + esc(e.right) + '</ins></span></div><div class="why">' + esc(e.why || '') + ' <button class="btn ghost sm" type="button" data-show="' + i + '">Показать правку</button></div></div>').join('') + '</div></section>' : '') +
    '<div class="split" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr)"><div><textarea class="big" id="tx" style="min-height:300px" placeholder="Write here in English…" aria-label="Your text" spellcheck="false"></textarea>' +
    '<div class="row" style="justify-content:space-between;margin-top:10px"><span id="wc" class="num" style="font-size:22px">0</span><span class="small muted" id="wch"></span></div>' +
    '<div class="row" style="margin-top:14px"><button class="btn red" id="chk" type="button">Проверить</button></div></div>' +
    '<aside><p class="kicker">Связки</p><p class="small muted">Нажмите, чтобы вставить в текст.</p><div class="chips">' + helpers.map((p, i) => '<button type="button" class="chip" data-h="' + i + '" title="' + esc(p[3]) + '">' + esc(p[2]) + '</button>').join('') + '</div>' +
    '<p class="hint" style="margin-top:14px">Проверка орфографии в поле выключена специально: так вы видите свои настоящие ошибки.</p></aside></div><div id="res" style="margin-top:22px"></div>';
  $('#back', main).addEventListener('click', () => back.go());
  const ta = $('#tx', main), wc = $('#wc', main), wch = $('#wch', main);
  ta.value = prevText || getDraft(task.id);
  const count = () => {
    const n = T.words(ta.value); wc.textContent = n + ' ' + T.plural(n, 'слово', 'слова', 'слов');
    wch.textContent = !min ? '' : n < min ? 'ещё ' + (min - n) + ' до минимума' : n > max ? 'больше нормы на ' + (n - max) : 'в норме';
    wc.style.color = !min || (n >= min && n <= max) ? '' : n < min ? 'var(--muted)' : 'var(--red)';
  };
  count();
  const fx = $('#fixes', main);
  const fixMarks = () => { if (!fx) return; const t = ' ' + T.canon(ta.value) + ' '; fixList.forEach((e, i) => { const row = fx.querySelector('[data-fi="' + i + '"]'), gone = t.indexOf(' ' + T.canon(e.wrong) + ' ') < 0; row.classList.toggle('done', gone); row.querySelector('.fxst').textContent = gone ? '✓' : '○'; }); };
  if (fx) { fixMarks(); fx.addEventListener('click', e => { const b = e.target.closest('[data-show]'); if (!b) return; const row = fx.querySelector('[data-fi="' + b.dataset.show + '"]'); row.querySelector('.fix').hidden = false; b.remove(); }); }
  let st = null;
  ta.addEventListener('input', () => { count(); fixMarks(); clearTimeout(st); st = setTimeout(() => setDraft(task.id, ta.value), 600); });
  $('aside', main).addEventListener('click', e => {
    const b = e.target.closest('[data-h]'); if (!b) return;
    const ph = String(helpers[+b.dataset.h][2]).replace(/\s*(\.\.\.|…)\s*$/, ' ').replace(/\.\.\.|…/g, '___');
    const s = ta.selectionStart || ta.value.length, pre = ta.value.slice(0, s), sep = pre && !/\s$/.test(pre) ? ' ' : '';
    ta.value = pre + sep + ph + ta.value.slice(ta.selectionEnd || s); ta.focus(); const p = (pre + sep + ph).length; ta.setSelectionRange(p, p); count();
  });
  let done = false;
  $('#chk', main).addEventListener('click', () => {
    if (done) return;
    const text = ta.value.trim(), words = T.words(text);
    if (words < 15) { T.toast('Напишите хотя бы 2–3 предложения.'); return; }
    done = true; ta.readOnly = true; $('#chk', main).disabled = true;
    const a = T.addAttempt({ kind: 'write', sub: task.kind, task: task.id, title: String(task.prompt).slice(0, 160), text: text.slice(0, 8000), words, v: version });
    T.log('write'); T.log('wwords', words); setDraft(task.id, '');
    const res = $('#res', main);
    const fbHost = document.createElement('div'); res.appendChild(fbHost);
    const nx = document.createElement('div'); nx.className = 'row'; nx.style.marginTop = '22px';
    nx.innerHTML = '<button class="btn red" type="button" data-rw>Переписать с учётом правок</button><button class="btn ghost" type="button" data-nw>' + esc(back.label) + '</button>';
    let lastFb = null;
    nx.addEventListener('click', e => {
      if (e.target.closest('[data-rw]')) { editor(main, task, back, text, version + 1, lastFb ? lastFb.edits : []); window.scrollTo(0, 0); }
      if (e.target.closest('[data-nw]')) back.go();
    });
    T.feedbackFlow(fbHost, { mode: 'write', task: task.prompt + (min ? ' (target length ' + min + '-' + max + ' words)' : ''), text, words }, {
      label: T.aiName() + ' читает ваш текст…', hintFirst: true,
      onResult: fb => { lastFb = fb; a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); },
      after: () => res.appendChild(nx)
    });
    if (!T.aiReady()) res.appendChild(nx);
  });
}
T.views.write = {
  render(main) {
    const it = T.takeIntent();
    if (it.kind) {
      const items = T.writing.filter(w => w.kind === it.kind), done = {};
      T.attemptsList('write').forEach(a => { done[a.task] = 1; });
      return editor(main, T.pickFresh(items, w => done[w.id]), { label: 'Все темы', go: () => writeHome(main, it.kind) });
    }
    writeHome(main, 'para');
  }
};

/* ================= Conversation ================= */
function voicePrompt(sc) {
  return 'Let\'s practise spoken English in a role-play. You are ' + sc.role + '.\n' +
    'About me: I\'m a Russian-speaking university student of political science and international relations. My listening is about B2, but my speaking is about B1, and I want to speak more fluently.\n' +
    'Rules:\n- Stay in role and speak naturally but a little slowly, at B1-B2 level.\n- Keep each of your turns short (1-3 sentences) and usually end with a question, so that I do most of the talking.\n' +
    '- Don\'t correct me during the conversation, but remember my mistakes.\n- If I get stuck, give me a hint or a useful phrase.\n' +
    '- When I say "finish", step out of the role and give me: 1) my 5 most important mistakes with corrections; 2) 5 useful phrases I could have used; 3) one tip for next time.\n' +
    'Start now with: "' + sc.opener + '"';
}
function rules(sc) {
  return 'We are doing a spoken English role-play for practice. You are ' + sc.role + '.\n' +
    'I am a Russian-speaking university student of political science; my speaking level is about B1 and my listening is B2.\nRules for every reply:\n' +
    '- Stay in role. Use natural B1-B2 English. Keep it short: 1-3 sentences, and usually end with a question that keeps me talking.\n' +
    '- My messages may come from speech recognition: ignore punctuation and obvious recognition errors.\n' +
    '- If my last message has a real grammar or vocabulary mistake, put the single most useful correction in "fix"; otherwise set "fix" to null. Never mention corrections in "reply". Typos (a misspelling that is not another real word, like goverment or teh) are not mistakes: never use "fix" for them.\n' +
    '- Reply only with JSON: {"reply": "...", "fix": {"original": "my exact words", "corrected": "the corrected version", "note": "very short explanation in ' + T.explainLang() + '"} or null}\nStart the conversation.';
}

let chatAbort = null;
function talkHome(main) {
  const n = T.attemptsList('talk').length, SC = T.byDomain(T.scenarios, T.set().domain || '');
  main.innerHTML = T.hero({ kicker: 'Conversation', title: '→ Разговор<br>с ' + T.aiName() + '', claim: 'Учёба и наука: семинар, собеседование, дебаты. И обычная жизнь: кафе, отель, аэропорт, врач, новый сосед. Говорите здесь, голосом в разделе AI talk или в ' + (T.inClaude ? 'приложении Claude' : 'любом чате с ИИ') + '.', pic: T.pic.talk(n) }) +
    '<div id="domh" style="margin-bottom:16px">' + T.domainSeg() + '</div>' +
    '<div class="grid" id="sc">' + SC.map((s, i) => '<div class="card ' + ['b', 'r', 'y'][i % 3] + '"><b class="disp" style="font-size:18px">' + esc(s.title) + '</b><p class="muted" style="margin:6px 0 14px">' + esc(s.ru) + '</p><div class="row"><button class="btn sm" type="button" data-chat="' + i + '">Говорить здесь</button><button class="btn ghost sm" type="button" data-voice="' + i + '">Голосом в ' + (T.inClaude ? 'Claude' : 'чат с ИИ') + '</button></div></div>').join('') + '</div>' +
    '<section class="card b" style="margin-top:28px"><p class="kicker">Голосовой режим · iPhone и компьютер</p><h2 class="disp">Живой разговор —</h2><ol style="margin:14px 0 0;padding-left:22px;display:grid;gap:6px">' +
    '<li>Нажмите «Голосом в ' + (T.inClaude ? 'Claude' : 'чат с ИИ') + '» у нужной ситуации: инструкция для ' + T.aiName() + ' скопируется.</li><li>Откройте ' + (T.inClaude ? 'приложение Claude' : 'приложение чата с ИИ') + ', начните новый чат, вставьте текст и отправьте.</li><li>Включите голосовой режим и разговаривайте 5–10 минут. Не бойтесь ошибок: ' + T.aiName() + ' их запоминает.</li><li>Скажите <b>finish</b>: ' + T.aiName() + ' перечислит ваши ошибки и полезные фразы.</li><li>Скопируйте свои реплики из чата и вставьте ниже: ошибки попадут в карточки повторения.</li></ol></section>' +
    '<section class="card r"><p class="kicker">Разбор разговора</p><h2 class="disp">Вставьте свои реплики —</h2><p style="margin-top:10px">Подойдёт расшифровка голосового разговора с ИИ или любого другого: ' + T.aiName() + ' разберёт только ваши фразы.</p><textarea id="trs" class="big" placeholder="Paste the conversation here…" aria-label="Transcript"></textarea><div class="row" style="margin-top:12px"><button class="btn red" id="an" type="button">Разобрать</button></div><div id="anres" style="margin-top:18px"></div></section>';
  T.onDomain($('#domh', main), () => talkHome(main));
  $('#sc', main).addEventListener('click', e => {
    const c = e.target.closest('[data-chat]'); if (c) { chat(main, SC[+c.dataset.chat]); return; }
    const v = e.target.closest('[data-voice]');
    if (v) T.copyText(voicePrompt(SC[+v.dataset.voice])).then(ok => { if (ok) T.toast('Скопировано. Вставьте в новый ' + (T.inClaude ? 'чат Claude' : 'чат с ИИ') + ' и включите голосовой режим.', 4500); });
  });
  let fin = false;
  $('#an', main).addEventListener('click', () => {
    const text = $('#trs', main).value.trim(), words = T.words(text);
    if (words < 15) { T.toast('Вставьте разговор: хотя бы несколько реплик.'); return; }
    if (fin) return; fin = true;
    const a = T.addAttempt({ kind: 'talk', sub: 'voice', task: 'voice', title: 'Voice conversation', text: text.slice(0, 8000), words });
    T.log('talk');
    T.feedbackFlow($('#anres', main), { mode: 'talk', task: 'A conversation practice. The transcript may include the other speaker\'s turns (for example the AI\'s): analyse ONLY the learner\'s turns, and base "better" on the learner\'s turns only.', text, words, extra: 'voice conversation' }, {
      label: T.aiName() + ' разбирает разговор…', onResult: fb => { a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); fin = false; }
    });
  });
}

function chat(main, sc) {
  const msgs = [{ role: 'user', content: rules(sc) }, { role: 'assistant', content: JSON.stringify({ reply: sc.opener, fix: null }) }];
  const mine = []; let busy = false, ended = false;
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:14px"><p class="kicker" style="margin:0">Conversation · ' + esc(sc.title) + '</p><button class="btn ghost sm" id="back" type="button">← Все ситуации</button></div>' +
    '<p class="muted" style="margin:0 0 16px">' + esc(sc.ru) + '. Отвечайте развёрнуто: 2–3 предложения. Под вашими репликами ' + T.aiName() + ' иногда покажет одну исправленную ошибку.</p><div class="chat" id="chat" aria-live="polite"></div><div class="stage b" id="inp"></div><div class="row" id="endrow"><button class="btn" id="end" type="button">Завершить и получить разбор</button></div><div id="res" style="margin-top:22px"></div>';
  $('#back', main).addEventListener('click', () => { if (chatAbort) chatAbort.abort(); talkHome(main); window.scrollTo(0, 0); });
  const log = $('#chat', main), inp = $('#inp', main);
  const bubble = (cls, html) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; log.appendChild(d); d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return d; };
  const them = text => { bubble('them', '<p style="margin:0 0 6px">' + esc(text) + '</p>' + T.sayBtn(text, '')); };
  them(sc.opener);
  if (T.set().autoSpeak) T.speak(sc.opener);
  if (!T.aiReady()) inp.insertAdjacentHTML('beforebegin', '<div class="note b">' + esc(T.aiBlockMsg()) + ' Можно поговорить голосом: кнопка «Голосом в ' + (T.inClaude ? 'Claude' : 'чат с ИИ') + '» на предыдущем экране.' + (T.claudeLinks() ? '<div class="row" style="margin-top:8px">' + T.claudeLinks() + '</div>' : '') + '</div>');
  const box = T.answerBox(inp, { placeholder: 'Your reply in English', onEnter: send, defer: { id: 'talk:' + sc.id, view: 'talk', ref: { scenario: sc.id }, title: 'Разговор: ' + sc.title, then: () => { if (chatAbort) chatAbort.abort(); talkHome(main); window.scrollTo(0, 0); } } });
  const sendRow = document.createElement('div'); sendRow.className = 'row'; sendRow.style.marginTop = '10px';
  sendRow.innerHTML = '<button class="btn red" type="button" id="send">Отправить</button>'; inp.appendChild(sendRow);
  $('#send', inp).addEventListener('click', send);
  $('#end', main).addEventListener('click', end);

  async function send() {
    if (busy || ended) return;
    await box.stop();
    const text = box.text; if (!text) { box.focus(); return; }
    if (!T.aiReady()) { T.toast(T.aiBlockMsg(), 4500); return; }
    busy = true; box.text = '';
    const me = bubble('me', '<p style="margin:0">' + esc(text) + '</p>');
    msgs.push({ role: 'user', content: text }); mine.push(text);
    const wait = bubble('them', T.thinking('…'));
    chatAbort = new AbortController();
    try {
      const j = await T.ask(msgs, { tier: 'quick', cache: false, signal: chatAbort.signal }) || {};
      const reply = String(j.reply || '').slice(0, 1500);
      if (!reply) throw { code: 'invalid_json' };
      const fix = j.fix && j.fix.corrected && j.fix.original && !T.check(j.fix.original, [j.fix.corrected]).ok ? { original: String(j.fix.original).slice(0, 300), corrected: String(j.fix.corrected).slice(0, 300), note: String(j.fix.note || '').slice(0, 300) } : null;
      msgs.push({ role: 'assistant', content: JSON.stringify({ reply, fix }) });
      wait.remove();
      if (fix) {
        const f = document.createElement('div'); f.className = 'fix';
        f.innerHTML = '✎ <del>' + esc(fix.original) + '</del> → <ins>' + esc(fix.corrected) + '</ins>' + (fix.note ? '<br><span class="small">' + esc(fix.note) + '</span>' : '');
        me.after(f); T.addMistake(fix.original, fix.corrected, fix.note, 'conversation', sc.title);
      }
      them(reply);
      if (T.set().autoSpeak) T.speak(reply);
      if (mine.length === 10) T.toast('Отличный разговор! Можно завершить и получить разбор.', 3500);
    } catch (e) {
      wait.remove(); me.remove(); msgs.pop(); mine.pop(); box.text = text;
      if (!(e && e.code === 'cancelled') && !(e && e.name === 'AbortError')) T.toast(T.aiError(e), 4500);
    } finally { busy = false; chatAbort = null; }
  }
  function end() {
    if (ended) return;
    if (!mine.length) { T.toast('Сначала скажите хотя бы пару реплик.'); return; }
    ended = true; box.lock(true); $('#send', inp).disabled = true; $('#endrow', main).hidden = true;
    const text = mine.join('\n'), words = T.words(text);
    const a = T.addAttempt({ kind: 'talk', sub: 'chat', task: sc.id, title: 'Conversation: ' + sc.title, text: text.slice(0, 8000), words });
    T.log('talk'); T.log('words', words); T.undefer('talk:' + sc.id);
    T.feedbackFlow($('#res', main), { mode: 'talk', task: 'Role-play: ' + sc.title + ' (' + sc.ru + ')', text, words, extra: 'role-play: ' + sc.title }, {
      label: T.aiName() + ' разбирает разговор…', onResult: fb => { a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); },
      after: host => { const r = document.createElement('div'); r.className = 'row'; r.style.marginTop = '20px'; r.innerHTML = '<button class="btn red" type="button">Новый разговор</button>'; r.firstChild.addEventListener('click', () => { talkHome(main); window.scrollTo(0, 0); }); host.appendChild(r); }
    });
  }
}
T.views.talk = { render(main) { const it = T.takeIntent(), sc = it.scenario && (T.scenarios || []).find(x => x.id === it.scenario); if (sc) chat(main, sc); else talkHome(main); }, leave() { if (chatAbort) chatAbort.abort(); } };
})();
