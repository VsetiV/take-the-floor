/* AI feedback on speaking and writing (Claude inside Claude, a free model in the installed app): prompt, call, rendering. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc;

const TYPES = T.ERR_TYPES = 'articles, tenses, prepositions, word order, vocabulary, collocation, agreement, conditionals, passive, modals, reported speech, relative clauses, questions, countability, gerund/infinitive, linking, comparison, style, other';
T.explainLang = () => T.set().explain === 'en' ? 'simple English' : 'Russian';

function profile() {
  const s = T.set();
  const goal = s.goal === 'ielts' ? 'They are preparing for IELTS Academic.' : s.goal === 'general' ? 'They want confident everyday and academic English.' : 'They need English for university seminars, presentations and academic writing in political science.';
  return 'You are an experienced, encouraging English teacher and examiner working with a Russian-speaking university student of political science, international relations and history. ' +
    'Their passive English (reading, listening) is about B2, but their active English (speaking, writing) is about A2+/B1: the aim is to turn passive knowledge into active use. ' + goal + levelNote();
}
function levelNote() {
  const lt = T.set().levelTest;
  if (!lt || !lt.o) return '';
  const en = v => String(v).replace('ниже ', 'below ');
  const s = lt.s || {}, name = { grammar: 'grammar', vocab: 'vocabulary', reading: 'reading', listening: 'listening', speaking: 'speaking' };
  return ' Their level test on ' + lt.d + ' gave ' + en(lt.o) + ' overall' + Object.keys(s).map(k => ', ' + (name[k] || k) + ' ' + en(s[k])).join('') + '.';
}
const lang = () => T.set().explain === 'en' ? 'simple English' : 'Russian';

/* o: {mode:'speak'|'write'|'talk', task, text, sec, words, wpm, extra} */
T.fbPrompt = function (o) {
  const s = T.set(), L = lang();
  const mode = o.mode === 'write'
    ? 'This is a WRITTEN text. Judge grammar, vocabulary, coherence, punctuation, paragraphing and academic style.'
    : o.mode === 'talk'
      ? 'These are only the learner\'s turns from a spoken conversation (' + (o.extra || 'role-play') + '), transcribed by speech recognition or typed. Ignore punctuation, capitalisation and obvious recognition errors. Judge the learner\'s English only.'
      : 'This is a SPOKEN answer transcribed by speech recognition. Ignore punctuation, capitalisation, filler words and obvious recognition errors (a wrong word that sounds like the right one). Judge grammar, vocabulary, fluency and coherence.';
  const stats = o.sec ? '\nDuration: ' + o.sec + ' s; ' + o.words + ' words; about ' + o.wpm + ' words per minute.' : '\nLength: ' + (o.words || T.words(o.text)) + ' words.';
  const extra = (s.goal === 'ielts' ? ',\n "band": "IELTS ' + (o.mode === 'write' ? 'Writing' : 'Speaking') + ' band estimate, for example 5.5"' : '') +
    (o.mode === 'write' ? ',\n "structure": "2-3 sentences in ' + L + ' on structure: introduction, topic sentences, paragraphing, conclusion"' : '');
  return profile() + '\n\n' + mode + '\nTask: ' + o.task + stats + '\n\nLearner\'s text:\n"""\n' + String(o.text).slice(0, 6000) + '\n"""\n\n' +
    'Return only JSON in this shape:\n{\n "level": "CEFR estimate of this performance: A2, A2+, B1, B1+, B2, B2+ or C1",\n "scores": {"grammar": 1-10, "vocabulary": 1-10, "coherence": 1-10, "task": 1-10},\n' +
    ' "summary": "2-3 sentences in ' + L + ': what was good and what to fix first",\n "corrected": "the learner\'s text with minimal corrections only (keep their words and ideas)",\n' +
    ' "edits": [{"wrong": "exact fragment copied from the learner\'s text", "right": "corrected fragment", "why": "short rule in ' + L + '", "type": "one of: ' + TYPES + '"}],\n' +
    ' "typos": [["typed", "correct"]],\n' +
    ' "better": "a strong B2-C1 version of the same answer, about the same length, keeping the learner\'s ideas; use academic vocabulary where natural",\n' +
    ' "phrases": [{"en": "useful phrase or collocation from better that the learner did not use", "ru": "Russian translation"}],\n' +
    ' "next": "one concrete tip in ' + L + ' for the next attempt",\n "pronunciation_hint": "' + (o.mode === 'write' ? '' : 'one hint on words Russian speakers often mispronounce from this text, in ' + L + ', or empty') + '"' + extra + '\n}\n' +
    'Rules: at most 8 edits, most important first, no punctuation-only edits' + (o.mode === 'write' ? ' unless the punctuation changes meaning' : '') + '; 3-5 phrases; if the text is very short or off-topic, still return the JSON and say so in summary.\n' +
    (o.mode === 'write' ? T.TYPO_RULE + ' Typos do not lower the grammar score; fix them silently in "corrected", list them only in "typos" (at most 8) and never in "edits".' : 'Leave "typos" empty.');
};

/* A plain prompt to paste into any AI chat when this page cannot reach the AI itself. */
T.chatPrompt = function (o) {
  const L = lang();
  return profile() + '\n\nPlease check my ' + (o.mode === 'write' ? 'text' : 'spoken answer (transcribed by speech recognition, ignore punctuation)') + '.\nTask: ' + o.task + '\n\nMy answer:\n"""\n' + o.text + '\n"""\n\n' +
    'Answer in ' + L + ': 1) my approximate CEFR level; 2) up to 8 most important mistakes as "wrong → right — why"; 3) a better B2-C1 version of my answer; 4) 5 useful phrases with translations; 5) one tip for next time.';
};

T.getFeedback = function (o, signal) { return T.ask(T.fbPrompt(o), { tier: 'default', signal }); };

const LV = ['A1', 'A2', 'A2+', 'B1', 'B1+', 'B2', 'B2+', 'C1', 'C2'];
T.levelNum = l => { const i = LV.indexOf(String(l || '').toUpperCase().replace(/\s/g, '')); return i < 0 ? null : i; };
T.levelName = n => LV[T.clamp(Math.round(n), 0, LV.length - 1)];

function clean(fb) {
  fb = fb && typeof fb === 'object' ? fb : {};
  const str = (v, n) => String(v == null ? '' : v).slice(0, n || 4000);
  const sc = fb.scores && typeof fb.scores === 'object' ? fb.scores : {};
  const num = v => { const x = Math.round(+v); return isFinite(x) ? T.clamp(x, 0, 10) : null; };
  return {
    level: str(fb.level, 6), band: str(fb.band, 8),
    scores: { grammar: num(sc.grammar), vocabulary: num(sc.vocabulary), coherence: num(sc.coherence), task: num(sc.task) },
    summary: str(fb.summary, 800), corrected: str(fb.corrected), better: str(fb.better), next: str(fb.next, 500),
    structure: str(fb.structure, 800), pron: str(fb.pronunciation_hint, 400),
    edits: (Array.isArray(fb.edits) ? fb.edits : []).filter(e => e && e.wrong && e.right && !T.check(e.wrong, [e.right]).typo).slice(0, 8).map(e => ({ wrong: str(e.wrong, 300), right: str(e.right, 300), why: str(e.why, 300), type: str(e.type, 30).toLowerCase() })),
    typos: T.cleanTypos(fb.typos).concat((Array.isArray(fb.edits) ? fb.edits : []).filter(e => e && e.wrong && e.right && T.check(e.wrong, [e.right]).typo).map(e => [str(e.wrong, 60), str(e.right, 60)])).slice(0, 8),
    phrases: (Array.isArray(fb.phrases) ? fb.phrases : []).filter(p => p && p.en).slice(0, 6).map(p => ({ en: str(p.en, 160), ru: str(p.ru, 160) }))
  };
}
T.cleanFeedback = clean;

/* Adds the edits to the personal mistakes deck; returns how many were new. */
T.harvest = function (fb, ctx) {
  let n = 0;
  (fb.edits || []).slice(0, 6).forEach(e => { const had = Object.keys(T.S.cards).length; T.addMistake(e.wrong, e.right, e.why, e.type, ctx); if (Object.keys(T.S.cards).length > had) n++; });
  return n;
};

const LBL = { grammar: 'Grammar', vocabulary: 'Vocabulary', coherence: 'Coherence', task: 'Task' };
T.renderFeedback = function (host, fb, opts) {
  opts = opts || {};
  const el = document.createElement('div'); el.className = 'fb rise';
  const meters = Object.keys(LBL).filter(k => fb.scores[k] != null).map(k => '<div class="meter"><span>' + LBL[k] + '</span><span class="tr"><i style="width:' + (fb.scores[k] * 10) + '%"></i></span><b>' + fb.scores[k] + '</b></div>').join('');
  let h = '<div class="lvl"><div class="lvlcircle pop" aria-label="Level ' + esc(fb.level) + '">' + esc(fb.level || '—') + '</div><div class="meters">' + meters + (fb.band ? '<div class="meter"><span>IELTS band</span><span></span><b>' + esc(fb.band) + '</b></div>' : '') + '</div></div>';
  if (fb.summary) h += '<p class="claim" style="margin:0">' + esc(fb.summary) + '</p>';
  if (opts.added) h += '<p class="muted small" style="margin:0">' + opts.added + ' ' + T.plural(opts.added, 'ошибка добавлена', 'ошибки добавлены', 'ошибок добавлено') + ' в повторение: они вернутся к вам в разделе Review.</p>';
  /* v3 two-step feedback (opts.hintFirst): the places and the rules first, the corrections on request — fix it yourself, then compare */
  const hf = !!opts.hintFirst && fb.edits.length > 0;
  if (fb.edits.length && hf) h += '<section><p class="kicker">Правки · сначала сами</p><h2 class="disp">→ Найдите и исправьте</h2><p class="small muted" style="margin:8px 0 0">Здесь отмечено, где ошибка и какое правило нарушено. Попробуйте исправить сами (кнопка «Переписать» ниже), правильный вариант откроется по кнопке.</p><div>' +
    fb.edits.map((e, i) => '<div class="edit"><div class="w"><mark>' + esc(e.wrong) + '</mark><span class="fix" data-fix="' + i + '" hidden> → <ins>' + esc(e.right) + '</ins></span></div><div class="why">' + esc(e.why) + (e.type ? ' <span class="tag o">' + esc((T.TYPE_RU || {})[e.type] || e.type) + '</span>' : '') + ' <button class="btn ghost sm" type="button" data-reveal="' + i + '">Показать правку</button></div></div>').join('') +
    '</div><div class="row" style="margin-top:10px"><button class="btn ghost sm" type="button" data-reveal-all>Показать все исправления</button></div></section>';
  else if (fb.edits.length) h += '<section><p class="kicker">Правки</p><h2 class="disp">→ Что исправить</h2><div>' + fb.edits.map(e => '<div class="edit"><div class="w"><del>' + esc(e.wrong) + '</del> → <ins>' + esc(e.right) + '</ins></div><div class="why">' + esc(e.why) + (e.type ? ' <span class="tag o">' + esc(e.type) + '</span>' : '') + '</div></div>').join('') + '</div></section>';
  if (fb.typos && fb.typos.length) h += T.typoHTML(fb.typos);
  if (fb.better && hf) h += '<details class="more" data-better><summary>Образец: как написать сильнее (лучше открыть после своей попытки)</summary><div class="better" style="margin-top:14px">' + esc(fb.better) + '</div><div class="row" style="margin-top:10px">' + T.sayBtn(fb.better, 'Listen') + '<button class="btn ghost sm" type="button" data-copy-better>Copy</button></div></details>';
  else if (fb.better) h += '<section><p class="kicker">Образец</p><h2 class="disp">Как сказать сильнее —</h2><div class="better" style="margin-top:14px">' + esc(fb.better) + '</div><div class="row" style="margin-top:10px">' + T.sayBtn(fb.better, 'Listen') + '<button class="btn ghost sm" type="button" data-copy-better>Copy</button>' + (opts.onShadow ? '<button class="btn ghost sm" type="button" data-shadow>Повторить вслух</button>' : '') + '</div></section>';
  if (fb.structure) h += '<div class="note b"><b>Структура.</b> ' + esc(fb.structure) + '</div>';
  if (fb.phrases.length) h += '<section><p class="kicker">Фразы</p><div class="list">' + fb.phrases.map((p, i) => '<div class="li"><div class="tx"><div class="en"><b>' + esc(p.en) + '</b></div><div class="ru">' + esc(p.ru) + '</div></div>' + T.sayBtn(p.en, '') + '<button class="btn ghost sm" type="button" data-save="' + i + '">+ В карточки</button></div>').join('') + '</div></section>';
  if (fb.next) h += '<div class="note"><b>В следующий раз.</b> ' + esc(fb.next) + '</div>';
  if (fb.pron) h += '<div class="note r"><b>Произношение.</b> ' + esc(fb.pron) + '</div>';
  if (fb.corrected && opts.original) h += '<details class="more"><summary>Ваш текст с минимальными исправлениями</summary><p class="answer" style="margin-top:10px">' + T.diffHTML(opts.original, fb.corrected) + '</p></details>';
  el.innerHTML = h;
  el.addEventListener('click', e => {
    const s = e.target.closest('[data-save]');
    if (s) { const p = fb.phrases[+s.dataset.save]; if (p) { T.addPhrase(p.en, p.ru); s.textContent = '✓ Сохранено'; s.disabled = true; } return; }
    if (e.target.closest('[data-copy-better]')) T.copyText(fb.better);
    const rv = e.target.closest('[data-reveal]'); if (rv) { const f = el.querySelector('[data-fix="' + rv.dataset.reveal + '"]'); if (f) f.hidden = false; rv.remove(); }
    if (e.target.closest('[data-reveal-all]')) { T.$$('[data-fix]', el).forEach(f => { f.hidden = false; }); T.$$('[data-reveal]', el).forEach(b => b.remove()); e.target.closest('[data-reveal-all]').remove(); }
    if (e.target.closest('[data-shadow]') && opts.onShadow) opts.onShadow(fb.better);
  });
  host.appendChild(el);
  return el;
};

/* outside Claude: a link to connect the free AI (the copied request can go to any AI chat) */
T.claudeLinks = () => T.inClaude ? '' : (T.aiBlock() === 'no_key' ? '<a class="btn ghost" href="#ai">Подключить ИИ бесплатно</a>' : '');
const copyLabel = () => T.inClaude ? 'Скопировать запрос для Claude' : 'Скопировать запрос для чата с ИИ';

/* Shows the request in progress, then the feedback or a clear way forward. */
T.feedbackFlow = function (host, o, opts) {
  opts = opts || {};
  host.innerHTML = '';
  if (!o.text || T.words(o.text) < 3) { host.innerHTML = '<div class="note r">Слишком короткий ответ для разбора. Скажите или напишите хотя бы пару предложений.</div>'; return; }
  if (!T.aiReady()) {
    const box = document.createElement('div');
    box.innerHTML = '<div class="note b"><b>Разбор от ' + T.aiName() + ' сейчас недоступен.</b> ' + esc(T.aiBlockMsg()) + ' Можно скопировать запрос и вставить его в любой чат с ИИ.</div><div class="row"><button class="btn" type="button" data-copy>' + copyLabel() + '</button>' + T.claudeLinks() + '</div>';
    T.$('[data-copy]', box).addEventListener('click', () => T.copyText(T.chatPrompt(o)));
    host.appendChild(box); return;
  }
  const ac = new AbortController();
  const wait = document.createElement('div'); wait.className = 'row';
  wait.innerHTML = T.thinking(opts.label) + '<button class="btn ghost sm" type="button">Отменить</button>';
  T.$('button', wait).addEventListener('click', () => ac.abort());
  host.appendChild(wait);
  T.getFeedback(o, ac.signal).then(raw => {
    const fb = clean(raw); host.innerHTML = '';
    const added = opts.harvest === false ? 0 : T.harvest(fb, o.task);
    if (opts.onResult) opts.onResult(fb);
    T.renderFeedback(host, fb, { original: o.text, added, onShadow: opts.onShadow, hintFirst: opts.hintFirst });
    if (opts.after) opts.after(host, fb);
  }).catch(e => {
    host.innerHTML = '';
    const box = document.createElement('div');
    box.innerHTML = '<div class="note r">' + esc(T.aiError(e)) + '</div><div class="row">' + (e && e.code === 'not_granted' ? '' : '<button class="btn" type="button" data-retry>Повторить</button>') + '<button class="btn ghost" type="button" data-copy>' + copyLabel() + '</button>' + T.claudeLinks() + '</div>';
    const r = T.$('[data-retry]', box); if (r) r.addEventListener('click', () => T.feedbackFlow(host, o, opts));
    T.$('[data-copy]', box).addEventListener('click', () => T.copyText(T.chatPrompt(o)));
    host.appendChild(box);
  });
};
})();
