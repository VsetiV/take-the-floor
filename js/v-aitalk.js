/* AI talk: a spoken conversation with an AI partner at B1-B2. The person picks a topic (politics and
   international relations, everyday life) or talks freely, answers by voice (T.speech / Claude's dictation)
   or keyboard, and hears the replies (T.speak). At the end: short feedback whose mistakes go to review.
   Works inside Claude (platform `sample`) and in the installed app (free Groq / Kimi, js/api.js). */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const KEY = 'take-the-floor.aitalk';
let abort = null;

function load() { try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); return x && x.v === 1 ? x : { v: 1 }; } catch (e) { return { v: 1 }; } }
function keep(x) { try { localStorage.setItem(KEY, JSON.stringify(Object.assign({ v: 1 }, x))); } catch (e) { /* private mode */ } }
let mutedHere = false; /* «Не могу слушать»: text only for this conversation, nothing is saved */
const muted = () => !!load().mute || mutedHere;

/* topics from the app's own speaking questions (data/tasks.js, data/tasks-life.js) */
const GROUPS = [['pol', 'Политика и МО'], ['life', 'Повседневное'], ['free', 'Свободная тема']];
function topics(g) {
  const q = (T.questions || []).filter(x => (g === 'life') === T.isG(x)).map(x => ({ id: x[0], en: x[1] }));
  (T.debates || []).filter(d => (g === 'life') === T.isG(d)).forEach(d => q.push({ id: d.id, en: d.motion.replace(/^This house (believes that|would) /i, m => /would/i.test(m) ? 'We should ' : '').replace(/^./, c => c.toUpperCase()) }));
  return q;
}
const FREE = { id: 'free', en: '' };
const opener = tp => tp.id === 'free'
  ? 'Hi! I\'m happy to chat. What would you like to talk about today: your studies, the news, history, or something from your life?'
  : 'Hi! Let\'s talk about this: ' + tp.en + ' What do you think?';

function rules(tp) {
  return 'You are a friendly English conversation partner for a Russian-speaking university student of political science and international relations. Their listening is about B2, their speaking about A2+/B1.\n' +
    (tp.id === 'free' ? 'Talk about whatever they choose.\n' : 'The topic of the conversation: "' + tp.en + '". Stay near it, but follow the student if they move on.\n') +
    'Speak natural B1-B2 English. Every reply is 2-4 short sentences: react to what they said, add one idea or opinion of your own, and end with ONE follow-up question that keeps them talking. Never lecture.\n' +
    'Their messages come from speech recognition or typing: ignore punctuation, capitalisation and obvious recognition errors. If they write in Russian, show them briefly how to say it in English and go on.\n' +
    'If their last message has a real grammar or vocabulary mistake, put the single most useful correction in "fix"; otherwise "fix" is null. Never mention the correction in "reply". Typos (a misspelling that is not another real word, like goverment or teh) are not mistakes: never use "fix" for them.\n' +
    'Reply only with JSON: {"reply": "...", "fix": {"original": "their exact words", "corrected": "the corrected version", "note": "very short explanation in ' + T.explainLang() + '"} or null}';
}
function fbPrompt(tp, mine) {
  const L = T.explainLang();
  return 'You are an encouraging English teacher. Below are ONLY the learner\'s turns from a spoken conversation with an AI partner' + (tp.id === 'free' ? '' : ' on the topic "' + tp.en + '"') + '. They were transcribed by speech recognition or typed: ignore punctuation, capitalisation and obvious recognition errors. The learner is a Russian-speaking student of political science, speaking at about A2+/B1.\n\n' +
    'Learner\'s turns:\n"""\n' + mine.join('\n').slice(0, 5000) + '\n"""\n\n' +
    'Return only JSON:\n{\n "level": "CEFR estimate of this performance: A2, A2+, B1, B1+, B2 or B2+",\n "summary": "1-2 sentences in ' + L + ': what went well and what to fix first",\n' +
    ' "edits": [{"wrong": "exact fragment copied from the learner\'s turns", "right": "corrected fragment", "why": "short rule in ' + L + '", "type": "one of: ' + T.ERR_TYPES + '"}],\n' +
    ' "typos": [],\n "phrases": [{"en": "useful phrase for this topic the learner could have used", "ru": "Russian translation"}]\n}\n' +
    'Rules: at most 6 edits, most important first, no punctuation-only edits; exactly 3 phrases. ' + T.TYPO_RULE + ' Never list typos in "edits".';
}
function pic(n) {
  return T.pic.talk ? T.pic.talk(n) : '';
}

function home(main) {
  const st = load(), g = GROUPS.some(x => x[0] === st.group) ? st.group : 'pol';
  const own = !T.inClaude;
  main.innerHTML = T.hero({ kicker: 'AI talk · ' + (own ? 'бесплатно · ' : '') + T.modelName(), title: '→ Разговор<br>с ИИ голосом', claim: 'Выберите тему и говорите: ИИ отвечает коротко, по-английски, вслух и задаёт вопрос. В конце — короткий разбор: ошибки уйдут в повторение, а три полезные фразы — в карточки по желанию. Каждая реплика — один запрос из дневного лимита.', pic: pic(T.attemptsList('talk').length) }) +
    (!T.aiReady() ? '<div class="note ' + (T.aiBlock() === 'no_key' ? 'b' : 'r') + '">' + esc(T.aiBlockMsg()) + (own && T.aiBlock() === 'no_key' ? '<div class="row" style="margin-top:8px"><a class="btn red sm" href="#ai">Подключить бесплатно</a></div>' : '') + '</div>' : '') +
    (st.cur && st.cur.mine && st.cur.mine.length ? '<div class="card b" style="margin-bottom:22px"><p class="kicker">Незаконченный разговор</p><p style="margin:0 0 12px">' + esc(st.cur.tp.en || 'Свободная тема') + ' · ' + st.cur.mine.length + ' ' + T.plural(st.cur.mine.length, 'реплика', 'реплики', 'реплик') + '</p><div class="row"><button class="btn red sm" type="button" id="resume">Продолжить</button><button class="btn ghost sm" type="button" id="drop">Начать заново</button></div></div>' : '') +
    '<div class="row" style="margin-bottom:16px"><div class="seg" id="grp">' + GROUPS.map(x => '<button type="button" data-g="' + x[0] + '" aria-pressed="' + (x[0] === g) + '">' + x[1] + '</button>').join('') + '</div></div>' +
    '<div id="tl"></div>';
  const tl = $('#tl', main);
  const draw = grp => {
    if (grp === 'free') { tl.innerHTML = '<div class="card y"><p style="margin:0 0 12px">ИИ спросит, о чём вы хотите поговорить: учёба, новости, история, жизнь.</p><button class="btn red" type="button" data-free>Начать разговор</button></div>'; return; }
    const all = T.shuffle(topics(grp));
    tl.innerHTML = '<div class="opts" style="display:grid;gap:10px">' + all.slice(0, 6).map(t => '<button type="button" class="opt" data-t="' + esc(t.id) + '"><span style="flex:1">' + esc(t.en) + '</span><b aria-hidden="true">→</b></button>').join('') + '</div>' +
      '<div class="row" style="margin-top:12px"><button class="btn ghost sm" type="button" data-more>Другие темы</button></div>';
  };
  draw(g);
  $('#grp', main).addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; T.$$('[data-g]', main).forEach(x => x.setAttribute('aria-pressed', x === b)); const s = load(); s.group = b.dataset.g; keep(s); draw(b.dataset.g); });
  tl.addEventListener('click', e => {
    if (e.target.closest('[data-more]')) { draw(load().group || 'pol'); return; }
    if (e.target.closest('[data-free]')) { talk(main, FREE); return; }
    const b = e.target.closest('[data-t]'); if (!b) return;
    const grp = load().group || 'pol', tp = topics(grp === 'free' ? 'pol' : grp).find(x => x.id === b.dataset.t);
    if (tp) talk(main, tp);
  });
  const r = $('#resume', main); if (r) r.addEventListener('click', () => talk(main, st.cur.tp, st.cur));
  const d = $('#drop', main); if (d) d.addEventListener('click', () => { const s = load(); delete s.cur; keep(s); home(main); });
}

function talk(main, tp, saved) {
  const msgs = saved ? saved.msgs.slice() : [{ role: 'user', content: rules(tp) }, { role: 'assistant', content: JSON.stringify({ reply: opener(tp), fix: null }) }];
  const mine = saved ? saved.mine.slice() : [];
  let busy = false, ended = false;
  mutedHere = false;
  if (T.speech && T.speech.setHint) T.speech.setHint(tp.en ? 'Conversation about: ' + tp.en : '');
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:14px"><p class="kicker" style="margin:0">AI talk · ' + esc(T.modelName()) + '</p><div class="row"><button class="btn ghost sm" id="mute" type="button" aria-pressed="' + muted() + '"></button><button class="btn ghost sm" id="back" type="button">← Темы</button></div></div>' +
    '<h2 class="disp" style="margin:0 0 8px">' + esc(tp.en || 'Свободная тема') + '</h2>' +
    '<p class="muted" style="margin:0 0 16px">Нажмите микрофон, скажите 2–3 предложения и нажмите ещё раз: реплика уйдёт сама. Можно и напечатать. Под репликой ИИ иногда покажет одну исправленную ошибку.</p>' +
    '<div class="chat" id="chat" aria-live="polite"></div><div class="stage b" id="inp"></div><div class="row" id="endrow"><button class="btn" id="end" type="button">Завершить и получить разбор</button><span class="tag r" id="left"></span></div><div id="res" style="margin-top:22px"></div>';
  const log = $('#chat', main), inp = $('#inp', main), muteB = $('#mute', main);
  const drawMute = () => { const m = muted(); muteB.textContent = m ? 'Голос ИИ: выкл' : 'Голос ИИ: вкл'; muteB.setAttribute('aria-pressed', m); };
  drawMute();
  muteB.addEventListener('click', () => { if (mutedHere) { mutedHere = false; } else { const s = load(); s.mute = !s.mute; keep(s); } if (muted()) T.stopSpeak(); drawMute(); syncListen(); });
  $('#back', main).addEventListener('click', () => { if (abort) abort.abort(); save(); home(main); window.scrollTo(0, 0); });
  const updLeft = () => { const l = $('#left', main); if (l) l.textContent = 'Осталось сегодня: ' + T.aiLeft() + ' из ' + T.aiLimit(); };
  const bubble = (cls, html) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; log.appendChild(d); d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return d; };
  const them = text => bubble('them', '<p style="margin:0 0 6px">' + esc(text) + '</p>' + T.sayBtn(text, ''));
  const fixEl = fix => { const f = document.createElement('div'); f.className = 'fix'; f.innerHTML = '✎ <del>' + esc(fix.original) + '</del> → <ins>' + esc(fix.corrected) + '</ins>' + (fix.note ? '<br><span class="small">' + esc(fix.note) + '</span>' : ''); return f; };
  const say = text => { if (!muted()) T.speak(text); };
  /* history on screen */
  msgs.slice(1).forEach(m => {
    if (m.role === 'assistant') { let r = m.content; try { r = JSON.parse(m.content).reply || r; } catch (e) { /* plain */ } them(r); }
    else { const b = bubble('me', '<p style="margin:0">' + esc(m.content) + '</p>'); if (m.fix) b.after(fixEl(m.fix)); }
  });
  if (!saved) say(opener(tp));
  if (!T.aiReady()) inp.insertAdjacentHTML('beforebegin', '<div class="note b">' + esc(T.aiBlockMsg()) + (!T.inClaude && T.aiBlock() === 'no_key' ? '<div class="row" style="margin-top:8px"><a class="btn red sm" href="#ai">Подключить бесплатно</a></div>' : '') + '</div>');
  const dinfo = { id: 'aitalk:' + tp.id, view: 'aitalk', ref: { topic: tp.id }, title: 'AI talk: ' + (tp.en || 'свободная тема'), then: () => { if (abort) abort.abort(); T.stopSpeak(); save(); home(main); window.scrollTo(0, 0); } };
  const box = T.answerBox(inp, { placeholder: 'Say or type your reply in English', onEnter: send, autofocus: false, defer: dinfo,
    /* by voice: the reply goes as soon as recognition has finished */
    onSpoken: () => setTimeout(() => { const d = T.cap.dictation; if (!busy && !ended && !(d && d.active())) send(); }, 60) });
  const sendRow = document.createElement('div'); sendRow.className = 'row'; sendRow.style.marginTop = '10px';
  sendRow.innerHTML = '<button class="btn red" type="button" id="send">Отправить</button><button class="btn ghost sm defer" type="button" id="nolisten" title="Ответы ИИ только текстом, без голоса: в этом разговоре и без штрафа">' + ((T.icoNames || []).indexOf('headphones-off') >= 0 ? T.ico('headphones-off', 18) + ' ' : '') + 'Не могу слушать</button>'; inp.appendChild(sendRow);
  const syncListen = () => { const b = $('#nolisten', inp); if (b) b.hidden = !T.canSpeak() || muted(); };
  $('#nolisten', inp).addEventListener('click', () => { mutedHere = true; T.stopSpeak(); drawMute(); syncListen(); T.toast('Ответы ИИ теперь только текстом, в этом разговоре. Ничего не отложено и не записано.', 3200); });
  syncListen();
  $('#send', inp).addEventListener('click', send);
  $('#end', main).addEventListener('click', end);
  updLeft();

  function save() { const s = load(); if (mine.length && !ended) s.cur = { tp, msgs: msgs.slice(-30), mine: mine.slice(-30) }; else delete s.cur; keep(s); }
  /* the model sees the rules, the opener and the last turns */
  const window_ = () => { if (msgs.length <= 22) return msgs; const t = msgs.slice(-20); while (t.length && t[0].role !== 'user') t.shift(); return msgs.slice(0, 2).concat(t); };
  async function send() {
    if (busy || ended) return;
    await box.stop();
    const text = box.text; if (!text) { box.focus(); return; }
    if (!T.aiReady()) { T.toast(T.aiBlockMsg(), 4500); return; }
    busy = true; box.text = ''; T.stopSpeak();
    const me = bubble('me', '<p style="margin:0">' + esc(text) + '</p>');
    const um = { role: 'user', content: text }; msgs.push(um); mine.push(text);
    const wait = bubble('them', T.thinking('…'));
    abort = new AbortController();
    try {
      const j = await T.ask(window_().map(m => ({ role: m.role, content: m.content })), { tier: 'quick', cache: false, signal: abort.signal }) || {};
      const reply = String(j.reply || '').slice(0, 1500);
      if (!reply) throw { code: 'invalid_json' };
      const fix = j.fix && j.fix.corrected && j.fix.original && !T.check(j.fix.original, [j.fix.corrected]).ok ? { original: String(j.fix.original).slice(0, 300), corrected: String(j.fix.corrected).slice(0, 300), note: String(j.fix.note || '').slice(0, 300) } : null;
      msgs.push({ role: 'assistant', content: JSON.stringify({ reply, fix: null }) });
      wait.remove();
      if (fix) { um.fix = fix; me.after(fixEl(fix)); T.addMistake(fix.original, fix.corrected, fix.note, 'conversation', 'AI talk: ' + (tp.en || 'free talk')); }
      them(reply); say(reply);
      T.log('tutor'); save();
      if (mine.length === 8) T.toast('Отличный разговор! Можно завершить и получить разбор.', 3500);
    } catch (e) {
      wait.remove(); me.remove(); msgs.pop(); mine.pop(); box.text = text;
      if (!(e && (e.code === 'cancelled' || e.name === 'AbortError'))) T.toast(T.aiError(e).replace('Нажмите «Повторить».', 'Нажмите «Отправить» ещё раз.'), 5000);
    } finally { busy = false; abort = null; updLeft(); }
  }
  function end() {
    if (ended) return;
    if (!mine.length) { T.toast('Сначала скажите хотя бы пару реплик.'); return; }
    ended = true; T.undefer(dinfo.id); box.lock(true); $('#send', inp).disabled = true; $('#endrow', main).hidden = true; T.stopSpeak();
    const text = mine.join('\n'), words = T.words(text);
    const a = T.addAttempt({ kind: 'talk', sub: 'ai', task: tp.id, title: 'AI talk: ' + (tp.en || 'free talk'), text: text.slice(0, 8000), words });
    T.log('talk'); T.log('words', words); save();
    runFb(a);
  }
  function runFb(a) {
    const res = $('#res', main), words = T.words(mine.join(' '));
    const again = host => { const r = document.createElement('div'); r.className = 'row'; r.style.marginTop = '20px'; r.innerHTML = '<button class="btn red" type="button">Новый разговор</button>'; r.firstChild.addEventListener('click', () => { home(main); window.scrollTo(0, 0); }); host.appendChild(r); };
    if (words < 3 || !T.aiReady()) { res.innerHTML = '<div class="note b">' + esc(words < 3 ? 'Слишком мало слов для разбора.' : T.aiBlockMsg()) + '</div>'; again(res); return; }
    res.innerHTML = T.thinking(T.aiName() + ' разбирает разговор…');
    abort = new AbortController();
    T.ask(fbPrompt(tp, mine), { tier: 'default', signal: abort.signal }).then(raw => {
      const fb = T.cleanFeedback(raw); res.innerHTML = '';
      fb.phrases = fb.phrases.slice(0, 3);
      const added = T.harvest(fb, 'AI talk: ' + (tp.en || 'free talk'));
      a.level = fb.level; a.fb = fb; T.touch('attempts', a.id);
      T.renderFeedback(res, fb, { added });
      again(res);
    }).catch(e => {
      res.innerHTML = '<div class="note r">' + esc(T.aiError(e)) + '</div><div class="row"><button class="btn" type="button" id="retry">Повторить разбор</button></div>';
      $('#retry', res).addEventListener('click', () => runFb(a));
    }).then(() => { abort = null; updLeft(); });
  }
}

T.views.aitalk = { render(main) {
  const it = T.takeIntent();
  if (it.topic) { const tp = it.topic === 'free' ? FREE : topics('pol').concat(topics('life')).find(x => x.id === it.topic); if (tp) { const s = load(), c = s.cur && s.cur.tp && s.cur.tp.id === tp.id ? s.cur : null; talk(main, tp, c); return; } }
  home(main); }, leave() { if (abort) abort.abort(); if (T.speech && T.speech.setHint) T.speech.setHint(''); } };
/* the old "Ask Claude" chat now lives here */
T.views.tutor = { render() { location.replace('#aitalk'); } };
})();
