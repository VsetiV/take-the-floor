/* AI talk: a spoken conversation with an AI partner at B1-B2. The person picks a topic (politics and
   international relations, everyday life) or talks freely, answers by voice (T.speech / Claude's dictation)
   or keyboard, and hears the replies (T.speak). At the end: short feedback whose mistakes go to review.
   Works inside Claude (platform `sample`) and in the installed app (free Groq / Kimi, js/api.js). */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const KEY = 'take-the-floor.aitalk';

function load() { try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); return x && x.v === 1 ? x : { v: 1 }; } catch (e) { return { v: 1 }; } }
function keep(x) { try { localStorage.setItem(KEY, JSON.stringify(Object.assign({ v: 1 }, x))); } catch (e) { /* private mode */ } }
/* topics from the app's own speaking questions (data/tasks.js, data/tasks-life.js) */
const GROUPS = [['pol', 'Politics'], ['life', 'Daily life'], ['free', 'Free talk']];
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

function home(main) {
  const st = load(), cur = st.cur && st.cur.mine && st.cur.mine.length ? st.cur : null; let g = GROUPS.some(x => x[0] === st.group) ? st.group : 'pol';
  const start = (tp, saved) => T.open(() => talk(main, tp, saved), { topic: tp.id });
  main.innerHTML = T.hero({ title: 'ai talk' }) +
    (T.aiReady() ? '' : '<div class="note b"><p>' + esc(T.aiBlockMsg()) + '</p>' + (!T.inClaude && T.aiBlock() === 'no_key' ? '<div class="row"><a class="btn" href="#ai">Connect for free</a></div>' : '') + '</div>') +
    (cur ? '<div class="card" id="cur"><p class="kicker">Unfinished, ' + T.count(cur.mine.length, 'turn') + '</p><p>' + esc(cur.tp.en || 'Free talk') + '</p><div class="row"><button class="btn" type="button" id="resume">Go on</button><button class="btn ghost" type="button" id="drop">Delete</button></div></div>' : '') +
    '<div class="seg" id="grp" role="group" aria-label="Topics">' + GROUPS.map(x => '<button type="button" data-g="' + x[0] + '" aria-pressed="' + (x[0] === g) + '">' + x[1] + '</button>').join('') + '</div><div id="tl"></div>';
  const tl = $('#tl', main);
  /* six topics at a time; others come in the place of these */
  const draw = still => T.swap(tl, g === 'free' ? '<div class="stage"><p class="prompt" lang="en">Talk about anything: your studies, the news, your life.</p><div class="row"><button class="btn" type="button" data-free>Start</button></div></div>'
    : '<div><div class="opts">' + T.shuffle(topics(g)).slice(0, 6).map(t => '<button type="button" class="opt" data-t="' + esc(t.id) + '"><span lang="en">' + esc(t.en) + '</span><b aria-hidden="true">→</b></button>').join('') + '</div><button class="lnk" type="button" data-more>Other topics</button></div>', { still });
  draw(true);
  $('#grp', main).addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b || b.dataset.g === g) return; g = b.dataset.g; T.$$('[data-g]', main).forEach(x => x.setAttribute('aria-pressed', x === b)); const s = load(); s.group = g; keep(s); draw(); });
  tl.addEventListener('click', e => {
    if (e.target.closest('[data-more]')) return draw();
    if (e.target.closest('[data-free]')) return start(FREE);
    const b = e.target.closest('[data-t]'), tp = b && topics(g).find(x => x.id === b.dataset.t); if (tp) start(tp);
  });
  if (!cur) return;
  $('#resume', main).addEventListener('click', () => start(cur.tp, cur));
  $('#drop', main).addEventListener('click', () => { const s = load(); delete s.cur; keep(s); const c = $('#cur', main), go = T.flow(main, { out: c }); c.remove(); go(); });
}

function talk(main, tp, saved) {
  const name = tp.en || 'Free talk';
  if (T.speech && T.speech.setHint) T.speech.setHint(tp.en ? 'Conversation about: ' + tp.en : '');
  T.chat(main, {
    title: name, opener: opener(tp), rules: rules(tp), topic: 'AI talk: ' + name, goal: 8, saved, again: () => T.back(() => home(main)),
    defer: { id: 'aitalk:' + tp.id, view: 'aitalk', ref: { topic: tp.id }, title: 'AI talk: ' + name },
    turn() { T.log('tutor'); },
    keep(msgs, mine, ended) { const s = load(); if (mine.length && !ended) s.cur = { tp, msgs: msgs.slice(-30), mine: mine.slice(-30) }; else delete s.cur; keep(s); },
    review: mine => ({ attempt: { sub: 'ai', task: tp.id, title: 'AI talk: ' + name }, ask: { task: 'A conversation with an AI partner: ' + name, prompt: fbPrompt(tp, mine) } })
  });
}

T.views.aitalk = {
  render(main) {
    const it = T.takeIntent(), tp = it.topic && (it.topic === 'free' ? FREE : topics('pol').concat(topics('life')).find(x => x.id === it.topic));
    if (!tp) return home(main);
    const c = load().cur; talk(main, tp, c && c.tp && c.tp.id === tp.id ? c : null);
  },
  leave() { T.chatStop(); if (T.speech && T.speech.setHint) T.speech.setHint(''); }
};
/* the old "Ask Claude" chat now lives here */
T.views.tutor = { render() { location.replace('#aitalk'); } };
})();
