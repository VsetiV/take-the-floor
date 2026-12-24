/* AI feedback on speaking and writing (Claude inside Claude, a free model in the installed app): prompt, call, rendering. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;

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

/* the error types the learner repeats most (from the personal mistakes deck) */
function repeatTypes() {
  const n = {};
  Object.values(T.S.cards || {}).forEach(c => { if (c && c.deck === 'mistake' && c.data && c.data.type && c.data.type !== 'other') n[c.data.type] = (n[c.data.type] || 0) + (c.data.n || 1); });
  return Object.keys(n).filter(k => n[k] >= 2).sort((a, b) => n[b] - n[a]).slice(0, 3);
}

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
    ' "better": "a B1+/B2 version of the same answer, about the same length: short clear sentences, keeping the learner\'s ideas, one step above the learner\'s own level (not C1)",\n' +
    ' "phrases": [{"en": "useful phrase or collocation from better that the learner did not use", "ru": "Russian translation"}],\n' +
    ' "next": "one concrete tip in ' + L + ' for the next attempt",\n "pronunciation_hint": "' + (o.mode === 'write' ? '' : 'one hint on words Russian speakers often mispronounce from this text, in ' + L + ', or empty') + '"' + extra + '\n}\n' +
    'Rules: at most 4 edits, most important first; prefer error types the learner repeats' + (repeatTypes().length ? ' (this learner often makes: ' + repeatTypes().join(', ') + ')' : '') + '; no punctuation-only edits' + (o.mode === 'write' ? ' unless the punctuation changes meaning' : '') + '; 3-5 phrases; if the text is very short or off-topic, still return the JSON and say so in summary.\n' +
    (o.mode === 'write' ? T.TYPO_RULE + ' Typos do not lower the grammar score; fix them silently in "corrected", list them only in "typos" (at most 8) and never in "edits".' : 'Leave "typos" empty.');
};

/* A plain prompt to paste into any AI chat when this page cannot reach the AI itself. */
T.chatPrompt = function (o) {
  const L = lang();
  return profile() + '\n\nPlease check my ' + (o.mode === 'write' ? 'text' : 'spoken answer (transcribed by speech recognition, ignore punctuation)') + '.\nTask: ' + o.task + '\n\nMy answer:\n"""\n' + o.text + '\n"""\n\n' +
    'Answer in ' + L + ': 1) my approximate CEFR level; 2) up to 4 most important mistakes as "wrong → right — why"; 3) a better B1+/B2 version of my answer (short sentences, my own ideas); 4) 5 useful phrases with translations; 5) one tip for next time.';
};

T.getFeedback = function (o, signal) { return T.ask(o.prompt || T.fbPrompt(o), { tier: 'default', signal }); };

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
    edits: (Array.isArray(fb.edits) ? fb.edits : []).filter(e => e && e.wrong && e.right && !T.check(e.wrong, [e.right]).typo).slice(0, 4).map(e => ({ wrong: str(e.wrong, 300), right: str(e.right, 300), why: str(e.why, 300), type: str(e.type, 30).toLowerCase() })),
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

const MARKS = [['grammar', 'grammar'], ['vocabulary', 'vocabulary'], ['coherence', 'logic'], ['task', 'task']];
/* The review of an answer, the most useful first: the level and what it was like, the marks, what to fix, one thing for next time, phrases to take; the rest is folded.
   v3 two-step feedback (opts.hintFirst): the places and the rules first, the corrections on request: fix it yourself, then compare.
   opts.holdBetter: the caller shows the stronger version later, after the second try */
T.renderFeedback = function (host, fb, opts) {
  opts = opts || {};
  const el = document.createElement('div'), hf = !!opts.hintFirst && fb.edits.length > 0; el.className = 'fb';
  const part = (title, html) => '<section>' + (title ? '<h2 class="disp">' + title + '</h2>' : '') + html + '</section>', cells = MARKS.filter(m => fb.scores[m[0]] != null);
  const edit = (e, i) => '<div class="edit"><div class="w">' + (hf ? '<mark>' + esc(e.wrong) + '</mark><span data-fix="' + i + '" hidden> <ins>' + esc(e.right) + '</ins></span>' : '<del>' + esc(e.wrong) + '</del> <ins>' + esc(e.right) + '</ins>') + '</div>' +
    (e.why ? '<div class="why">' + esc(e.why) + '</div>' : '') + (hf ? '<button class="lnk" type="button" data-reveal="' + i + '">Show</button>' : '') + '</div>';
  const more = [fb.structure && ['Structure', fb.structure], fb.pron && ['Pronunciation', fb.pron], fb.band && ['IELTS band', fb.band]].filter(Boolean).map(x => '<p><span class="kicker">' + x[0] + '</span><br>' + esc(x[1]) + '</p>').join('') +
    (fb.corrected && opts.original ? '<p class="kicker">Your text with corrections</p><p class="answer" lang="en">' + T.diffHTML(opts.original, fb.corrected) + '</p>' : '');
  el.innerHTML = (fb.level || fb.summary ? '<div class="fbhead">' + (fb.level ? '<b class="disp">' + esc(fb.level) + '</b>' : '') + '<p>' + esc(fb.summary) + '</p></div>' : '') +
    (cells.length ? '<div class="stats line marks">' + cells.map(m => '<div class="stat"><div class="num">' + fb.scores[m[0]] + '<small>/10</small></div><p>' + T.cap1(m[1]) + '</p></div>').join('') + '</div>' : '') +
    (fb.edits.length ? part(hf ? 'Fix these' : 'Corrections', fb.edits.map(edit).join('') + (opts.added ? '<p class="small muted">' + T.count(opts.added, 'mistake') + ' went to review</p>' : '')) : '') +
    (fb.typos && fb.typos.length ? T.typoHTML(fb.typos) : '') + (fb.next ? part('Next time', '<p>' + esc(fb.next) + '</p>') : '') +
    (fb.phrases.length ? part('Phrases to take', '<ul class="bits take">' + fb.phrases.map((p, i) => '<li><div><b lang="en">' + esc(p.en) + '</b> <span class="ru">' + esc(p.ru) + '</span></div>' + T.sayIcon(p.en) + '<button class="btn ghost icon" type="button" data-save="' + i + '" aria-label="Add to cards: ' + esc(p.en) + '">' + T.icon.plus + '</button></li>').join('') + '</ul>') : '') +
    (fb.better && !opts.holdBetter ? part('Sample', '<div class="better" lang="en">' + esc(fb.better) + '</div><div class="row links">' + T.sayBtn(fb.better, 'listen') + '<button class="lnk" type="button" data-copy-better>Copy</button>' + (opts.onShadow ? '<button class="lnk" type="button" data-shadow>Read aloud</button>' : '') + '</div>') : '') +
    (more ? '<details class="more"><summary>Details</summary>' + more + '</details>' : '');
  el.addEventListener('click', e => {
    const b = e.target.closest('button'), d = b && b.dataset; if (!b) return;
    if (d.save != null) { const p = fb.phrases[+d.save]; T.addPhrase(p.en, p.ru); b.innerHTML = '✓'; b.disabled = true; T.toast('Added to cards'); }
    if (d.reveal != null) { const f = $('[data-fix="' + d.reveal + '"]', el), go = T.flow(b.parentNode, { out: b }); f.hidden = false; b.remove(); T.rise(f, 0); go(); }
    if (d.copyBetter != null) T.copyText(fb.better);
    if (d.shadow != null && opts.onShadow) opts.onShadow(fb.better);
  });
  host.appendChild(el);
  return el;
};

/* outside Claude: a link to connect the free AI (the copied request can go to any AI chat) */
T.claudeLinks = () => T.inClaude ? '' : (T.aiBlock() === 'no_key' ? '<a class="btn ghost" href="#ai">Connect for free</a>' : '');
const copyLabel = () => 'Copy request';

/* Shows the request in progress, then the feedback or a clear way forward. What follows on the page glides to make room */
T.feedbackFlow = function (host, o, opts) {
  opts = opts || {};
  const show = html => { const go = host.firstChild ? T.flow(host) : () => {}; host.innerHTML = html || ''; go(); };
  const copy = () => { const b = $('[data-copy]', host); if (b) b.addEventListener('click', () => T.copyText(T.chatPrompt(o))); };
  if (!o.text || T.words(o.text) < 3) return show('<div class="note r">Answer too short.</div>');
  if (!T.aiReady()) { show('<div class="note b">' + esc(T.aiBlockMsg()) + '</div><div class="row">' + T.claudeLinks() + '<button class="btn ghost" type="button" data-copy>' + copyLabel() + '</button></div>'); return copy(); }
  const ac = new AbortController();
  show('<div class="row wait-ai">' + T.thinking(opts.label) + '<button class="lnk" type="button">Cancel</button></div>');
  $('.lnk', host).addEventListener('click', () => ac.abort());
  T.getFeedback(o, ac.signal).then(raw => {
    const fb = clean(raw), added = opts.harvest === false ? 0 : T.harvest(fb, o.task);
    if (opts.onResult) opts.onResult(fb);
    const go = T.flow(host); host.innerHTML = '';
    T.renderFeedback(host, fb, { original: o.text, added, onShadow: opts.onShadow, hintFirst: opts.hintFirst, holdBetter: opts.holdBetter });
    go(); if (opts.after) opts.after(host, fb);
  }).catch(e => {
    show('<div class="note r">' + esc(T.aiError(e)) + '</div><div class="row">' + (e && e.code === 'not_granted' ? '' : '<button class="btn" type="button" data-retry>Retry</button>') + '<button class="btn ghost" type="button" data-copy>' + copyLabel() + '</button></div>');
    const r = $('[data-retry]', host); if (r) r.addEventListener('click', () => T.feedbackFlow(host, o, opts)); copy();
    if (opts.failed) opts.failed(e);
  });
};
})();
