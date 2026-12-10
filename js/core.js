/* Core: utilities, state, spaced repetition, capabilities (Claude, voice, dictation), sync. */
(function () {
'use strict';
const T = window.TTF = window.TTF || {};

/* ---------- small utilities ---------- */
T.$ = (s, r) => (r || document).querySelector(s);
T.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
T.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
T.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
T.pick = a => a[Math.floor(Math.random() * a.length)];
T.uid = p => (p || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
T.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
T.plural = (n, one, few, many) => { const m10 = n % 10, m100 = n % 100; if (m10 === 1 && m100 !== 11) return one; if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few; return many; };

function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
T.today = () => ymd(new Date());
T.dayNum = s => { const p = String(s).split('-').map(Number); return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000); };
T.todayNum = () => T.dayNum(T.today());
T.addDays = (s, n) => { const p = String(s).split('-').map(Number); return ymd(new Date(p[0], p[1] - 1, p[2] + n)); };
T.fmtTime = sec => { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };

/* ---------- text comparison ---------- */
T.words = s => (String(s || '').match(/[A-Za-zÀ-ÿ0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
const CONTR = { "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not', "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not', "won't": 'will not', "wouldn't": 'would not', "can't": 'cannot', "couldn't": 'could not', "shouldn't": 'should not', "needn't": 'need not', "mustn't": 'must not', "it's": 'it is', "that's": 'that is', "there's": 'there is', "i'm": 'i am', "i've": 'i have', "i'd": 'i would', "we've": 'we have', "we're": 'we are', "they're": 'they are', "they've": 'they have', "you're": 'you are', "he's": 'he is', "she's": 'she is', "let's": 'let us', "what's": 'what is', "'ve": 'have', "i'll": 'i will', "you'll": 'you will', "he'll": 'he will', "she'll": 'she will', "it'll": 'it will', "we'll": 'we will', "they'll": 'they will', "that'll": 'that will', "you've": 'you have', "shan't": 'shall not', "'ll": 'will', "'re": 'are', "'m": 'am', "who's": 'who is', "where's": 'where is', "here's": 'here is', "how's": 'how is', "we'd": 'we would', "you'd": 'you would', "they'd": 'they would', "he'd": 'he would', "she'd": 'she would' };
T.norm = s => String(s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[—–]/g, ' ').replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
T.canon = s => T.norm(s).split(' ').map(w => CONTR[w] || w).join(' ')
  .replace(/\bcan not\b/g, 'cannot').replace(/\bdefense\b/g, 'defence').replace(/\bcanceled\b/g, 'cancelled')
  .replace(/\bpercent\b/g, 'per cent').replace(/\b10\b/g, 'ten').replace(/iz(e|es|ed|ing|ation|ations)\b/g, 'is$1')
  .replace(/\bthe us\b/g, 'the united states').replace(/\bus\b/g, 'united states').replace(/\s+/g, ' ').trim();
T.same = (a, b) => T.canon(a) === T.canon(b);

function tok(s) { return (String(s || '').match(/[^\s]+/g) || []); }
function key(w) { return T.canon(w); }
/* word-level diff: returns [{t:'same'|'del'|'ins', w}] where del = in target, missing from attempt; ins = extra in attempt */
T.diff = function (attempt, target) {
  const a = tok(attempt), b = tok(target);
  const ka = a.map(key), kb = b.map(key);
  const n = a.length, m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = (ka[i] && ka[i] === kb[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < m) {
    if (ka[i] && ka[i] === kb[j]) { out.push({ t: 'same', w: a[i] }); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) { out.push({ t: 'ins', w: a[i] }); i++; }
    else { out.push({ t: 'del', w: b[j] }); j++; }
  }
  while (i < n) out.push({ t: 'ins', w: a[i++] });
  while (j < m) out.push({ t: 'del', w: b[j++] });
  return out;
};
T.similarity = function (a, b) {
  const d = T.diff(a, b); const same = d.filter(x => x.t === 'same').length;
  const na = tok(a).length, nb = tok(b).length; if (!na && !nb) return 1;
  return (2 * same) / (na + nb || 1);
};
T.bestMatch = function (attempt, answers) {
  let best = { ans: answers[0], score: -1 };
  for (const ans of answers) { const sc = T.same(attempt, ans) ? 1 : T.similarity(attempt, ans); if (sc > best.score) best = { ans, score: sc }; }
  return best;
};
T.diffHTML = function (attempt, target) {
  return T.diff(attempt, target).map(x => x.t === 'same' ? T.esc(x.w) : x.t === 'ins' ? '<del>' + T.esc(x.w) + '</del>' : '<ins>' + T.esc(x.w) + '</ins>').join(' ');
};

/* ---------- typos: a slip that makes no real word is a typo, not a mistake ----------
   Still mistakes: another real word (then/than, lose/loose, wrote/write), another form of the same word
   (live/lived/lives), a changed short word (a/an, in/on), a missing or extra word. */
const CLOSED = ('a an the this that these those it its i me my mine you your yours he him his she her hers we us our ours they them their theirs ' +
  'there here then than what which who whom whose where when why how if whether weather as like so such too to two of off on in at by for from form with into onto upon ' +
  'over under about above below up down out after before since until till while during through though thought tough thorough threw throw across along among between ' +
  'against around behind beyond without within toward towards near past passed is am are was were be been being do does did done doing have has had having will would ' +
  'shall should can could may might must ought need dare not no nor now know knew new but or and yet either neither both each every all some any many much few little ' +
  'less least more most other another else one ones lose loose loss lost quite quiet quit affect effect accept except advice advise rise raise raised rose risen arise ' +
  'lie lay laid lain lied lying laying principal principle personal personnel economic economical historic historical politic politics political policy police lend ' +
  'borrow say said tell told speak spoke talk man men woman women child children person people foot feet tooth teeth ill hell shell shed well lets wed id where wear sit set ' +
  'seat sat site sight cite live life lives alive leave left let lead led read red see saw seen sea won want went wont way weigh whole hole hear right write wright ' +
  'farm firm four fore fair fare dear bare bear break brake buy bye peace piece plane plain sole soul steal steel week weak wait weight which witch hour our ' +
  'meat meet made maid mail male note fill fell feel fall full pull pool hit heat hot hat had head heard hard herd bad bed bid bet but bit beat sell cell').split(' ');
let LEX = null;
T.lexicon = function () {
  if (LEX) return LEX;
  LEX = new Set(CLOSED);
  try {
    const src = Object.keys(T).filter(k => Array.isArray(T[k]) && k !== 'navItems').map(k => T[k]).concat([T.vocabTopics, T.phraseCats]);
    (JSON.stringify(src).toLowerCase().replace(/\\[nt]/g, ' ').replace(/[’‘]/g, "'").match(/[a-z]+(?:'[a-z]+)?/g) || []).forEach(w => LEX.add(w));
  } catch (e) { console.warn('lexicon', e); }
  return LEX;
};
function osa(a, b) {
  const n = a.length, m = b.length; if (Math.abs(n - m) > 2) return 3;
  let p2 = null, p1 = []; for (let j = 0; j <= m; j++) p1.push(j);
  for (let i = 1; i <= n; i++) {
    const c = [i];
    for (let j = 1; j <= m; j++) {
      let v = Math.min(p1[j] + 1, c[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
      c.push(v);
    }
    p2 = p1; p1 = c;
  }
  return p1[m];
}
const swap1 = (u, t) => { if (u.length !== t.length) return false; let i = 0; while (i < u.length && u[i] === t[i]) i++; return i < u.length - 1 && u[i] === t[i + 1] && u[i + 1] === t[i] && u.slice(i + 2) === t.slice(i + 2); };
const ENDS = ['s', 'es', 'd', 'ed', 'ing', 'er', 'est', 'ly', 'n', 'en', "'s", "s'"], STRONG = /(ings?|ied|ies|ed|es|est|er|en|ly|s)$/;
/* a doubled or dropped last letter (arisenn, proces) is a slip, never an inflection */
const dbl = (a, b) => a.length === b.length + 1 && a.slice(0, -1) === b && a.slice(-1) === b.slice(-1);
function formOf(u, t) {
  if (dbl(u, t) || dbl(t, u)) return false;
  if (ENDS.some(x => u === t + x || t === u + x)) return true;
  if (u.length < 5 || t.length < 5) return false;
  const a = u.match(STRONG), b = t.match(STRONG);
  return !!(a && b && a[0] !== b[0] && u.slice(0, -a[0].length) === t.slice(0, -b[0].length));
}
/* u: what the learner typed, t: the target word (both normalised) */
T.isTypo = function (u, t) {
  if (!u || !t || u === t || /\d/.test(u + t)) return false;
  if (u === 'form' && t === 'from') return true;
  if (T.lexicon().has(u) || formOf(u, t)) return false;
  if (t.length <= 2) return swap1(u, t);
  const d = osa(u, t);
  return d === 1 || (d === 2 && t.length >= 8);
};
function compareTok(U, A) {
  if (U.join(' ') === A.join(' ')) return [];
  if (U.length === A.length) {
    const f = [];
    for (let i = 0; i < U.length; i++) if (U[i] !== A[i]) { if (!T.isTypo(U[i], A[i])) return null; f.push([U[i], A[i]]); }
    return f;
  }
  /* a space too many or too few: alot / a lot */
  let i = 0, j = 0;
  while (i < U.length && i < A.length && U[i] === A[i]) i++;
  while (j < U.length - i && j < A.length - i && U[U.length - 1 - j] === A[A.length - 1 - j]) j++;
  const mu = U.slice(i, U.length - j), ma = A.slice(i, A.length - j);
  return mu.length && ma.length && mu.join('') === ma.join('') ? [[mu.join(' '), ma.join(' ')]] : null;
}
const CKEYS = Object.keys(CONTR).filter(k => k.charAt(0) !== "'");
/* -> {ok, exact, typo, fixes: [[typed, correct]], ans, score}; ok is true when the answer matches one accepted answer up to typos */
T.check = function (user, answers) {
  const ans = (Array.isArray(answers) ? answers : String(answers || '').split('|')).map(a => String(a == null ? '' : a)).filter(a => a.trim());
  const L = T.lexicon(), pre = [];
  const words = T.norm(user).split(' ').filter(Boolean).map(w => {
    if (CONTR[w] || L.has(w) || w.length < 2 || /\d/.test(w)) return w;
    const k = CKEYS.find(c => Math.abs(c.length - w.length) <= 1 && osa(w, c) === 1); /* dont -> don't */
    if (k) { pre.push([w, k]); return k; }
    return w;
  });
  const U = T.canon(words.join(' ')).split(' ').filter(Boolean);
  let best = null;
  if (U.length) for (const a of ans) {
    const f = compareTok(U, T.canon(a).split(' ').filter(Boolean));
    if (f && (!best || f.length < best.fixes.length)) best = { ans: a, fixes: f };
    if (best && !best.fixes.length) break;
  }
  if (best) { const fixes = pre.concat(best.fixes); return { ok: true, exact: !fixes.length, typo: fixes.length > 0, fixes, ans: best.ans, score: 1 }; }
  const bm = T.bestMatch(user, ans.length ? ans : ['']);
  return { ok: false, exact: false, typo: false, fixes: [], ans: bm.ans, score: Math.min(bm.score, 0.99) };
};
T.typoHTML = f => f && f.length ? '<p class="typo"><b>' + (f.length > 1 ? 'Опечатки' : 'Опечатка') + '</b>, это не ошибка: ' + f.slice(0, 6).map(x => '<s>' + T.esc(x[0]) + '</s> → <ins>' + T.esc(x[1]) + '</ins>').join(', ') + '</p>' : '';
T.cleanTypos = a => (Array.isArray(a) ? a : []).map(x => Array.isArray(x) ? x : x && typeof x === 'object' ? [x.wrong || x.typed, x.right || x.correct] : null)
  .filter(x => x && x[0] && x[1] && String(x[0]) !== String(x[1])).slice(0, 6).map(x => [String(x[0]).slice(0, 60), String(x[1]).slice(0, 60)]);
T.TYPO_RULE = 'Spelling slips that do not make another real word (goverment, teh, recieve, dont) are typos, not mistakes: they never lower the verdict and are not listed as mistakes; list them in "typos" as [["typed", "correct"]]. A different real word (then/than, lose/loose, their/there), a wrong form of a word (go/went, live/lived), a missing or extra word, a wrong article or preposition are mistakes, not typos.';

/* ---------- events ---------- */
const handlers = {};
T.on = (e, f) => { (handlers[e] = handlers[e] || []).push(f); };
T.emit = (e, x) => { (handlers[e] || []).slice().forEach(f => { try { f(x); } catch (err) { console.error(err); } }); };
T.off = (e, f) => { const a = handlers[e]; if (!a) return; const i = a.indexOf(f); if (i >= 0) a.splice(i, 1); };

/* ---------- state ---------- */
const KEY = 'take-the-floor.v1';
const DEFAULTS = { minutes: 25, goal: 'uni', explain: 'ru', newPerDay: 8, rate: 0.95, voice: '', accent: 'en-GB', autoCheck: true, autoSpeak: true, onboarded: false, model: 'haiku', aiLimit: 30, theme: '', focus: 'pol', domain: '', hideKeyNote: false };
T.DEFAULTS = DEFAULTS;
function fresh() { return { v: 1, profile: { created: Date.now(), upd: 0, settings: Object.assign({}, DEFAULTS) }, cards: {}, days: {}, attempts: {}, gram: {} }; }
let store = null;
try { store = window.localStorage; store.setItem('ttf-probe', '1'); store.removeItem('ttf-probe'); } catch (e) { store = null; }
T.persistent = !!store;
function load() {
  if (!store) return null;
  try { const raw = store.getItem(KEY); if (!raw) return null; const s = JSON.parse(raw); if (!s || s.v !== 1) return null; return s; } catch (e) { return null; }
}
T.S = load() || fresh();
T.S.profile.settings = Object.assign({}, DEFAULTS, T.S.profile.settings || {});
['cards', 'days', 'attempts', 'gram'].forEach(k => { if (!T.S[k] || typeof T.S[k] !== 'object') T.S[k] = {}; });
T.set = () => T.S.profile.settings;

let saveTimer = null;
T.save = function () {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (!store) return;
    try { store.setItem(KEY, JSON.stringify(T.S)); }
    catch (e) { trimAttempts(40); try { store.setItem(KEY, JSON.stringify(T.S)); } catch (e2) { console.warn('save failed', e2); } }
  }, 250);
};
function trimAttempts(keepFull) {
  const list = Object.values(T.S.attempts).sort((a, b) => b.created - a.created);
  list.forEach((a, i) => { if (i >= keepFull && a.fb) { delete a.fb; } if (i >= 300) delete T.S.attempts[a.id]; });
}

/* mark an item changed: saves locally and queues a remote write */
T.touch = function (kind, id) {
  const now = Date.now();
  if (kind === 'profile') T.S.profile.upd = now;
  else if (kind === 'gram') { /* whole gram doc */ T.S.gramUpd = now; }
  else { const coll = T.S[kind]; if (coll && coll[id]) coll[id].upd = now; }
  T.save();
  T.sync.queue(kind, id);
  T.emit('state');
};
T.saveSettings = function (patch) { Object.assign(T.S.profile.settings, patch); T.touch('profile'); };

/* ---------- day log & activity time ---------- */
T.day = function (d) {
  d = d || T.today();
  if (!T.S.days[d]) T.S.days[d] = { id: d, c: {}, sec: 0, intro: 0, upd: 0 };
  const x = T.S.days[d]; x.c = x.c || {}; return x;
};
T.log = function (kind, n) {
  const d = T.day(); d.c[kind] = (d.c[kind] || 0) + (n == null ? 1 : n);
  T.touch('days', d.id);
};
let lastAct = 0, pendingSec = 0;
T.activity = () => { lastAct = Date.now(); };
['pointerdown', 'keydown', 'input'].forEach(e => window.addEventListener(e, T.activity, { passive: true, capture: true }));
setInterval(() => {
  if (document.visibilityState === 'visible' && Date.now() - lastAct < 75000) pendingSec += 15;
  if (pendingSec >= 120) flushTime();
}, 15000);
function flushTime() { if (!pendingSec) return; const d = T.day(); d.sec = (d.sec || 0) + pendingSec; pendingSec = 0; T.touch('days', d.id); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushTime(); });
T.minutesToday = () => Math.round(((T.day().sec || 0) + pendingSec) / 60);

T.streak = function () {
  let n = 0, d = T.today();
  const active = x => { const y = T.S.days[x]; return y && (Object.values(y.c || {}).some(v => v > 0) || (y.sec || 0) >= 120); };
  if (!active(d)) d = T.addDays(d, -1);
  while (active(d)) { n++; d = T.addDays(d, -1); }
  return n;
};

/* ---------- spaced repetition ---------- */
T.card = id => T.S.cards[id];
T.ensureCard = function (id, deck, data) {
  let c = T.S.cards[id];
  if (!c) { c = T.S.cards[id] = { id, deck, due: T.todayNum(), ivl: 0, ease: 2.5, reps: 0, lapses: 0, created: Date.now(), upd: 0 }; if (data) c.data = data; T.touch('cards', id); }
  return c;
};
function nextIvl(c, g) {
  const ivl = c.ivl || 0, reps = c.reps || 0, ease = c.ease || 2.5;
  if (g === 1) return 0;
  if (g === 2) return reps === 0 ? 1 : Math.max(1, Math.round(ivl * 1.2));
  if (g === 3) return reps === 0 ? 1 : reps === 1 ? 3 : Math.max(ivl + 1, Math.round(ivl * ease));
  return reps === 0 ? 4 : Math.max(ivl + 2, Math.round(ivl * ease * 1.3));
}
T.previewIvl = (c, g) => nextIvl(c || { ivl: 0, reps: 0, ease: 2.5 }, g);
T.ivlLabel = d => d === 0 ? 'сейчас' : d === 1 ? '1 д' : d < 30 ? d + ' д' : d < 365 ? Math.round(d / 30) + ' мес' : Math.round(d / 365) + ' г';
T.grade = function (id, g) {
  const c = T.S.cards[id]; if (!c) return;
  const iv = nextIvl(c, g);
  if (g === 1) { c.lapses = (c.lapses || 0) + (c.reps ? 1 : 0); c.reps = 0; c.ease = Math.max(1.3, (c.ease || 2.5) - 0.2); }
  else { c.reps = (c.reps || 0) + 1; if (g === 2) c.ease = Math.max(1.3, c.ease - 0.15); if (g === 4) c.ease = Math.min(3.2, c.ease + 0.15); }
  c.ivl = iv; c.due = T.todayNum() + iv; c.last = Date.now();
  T.touch('cards', id);
};
T.due = (deck) => Object.values(T.S.cards).filter(c => !c.off && c.due <= T.todayNum() && (!deck || c.deck === deck));
T.known = c => c && c.reps >= 2 && c.ivl >= 7;

/* curated order of new words: several streams interleaved, so every day mixes
   discussion phrases, everyday English, media language, political terms and general words.
   The "focus" setting changes the share of political science versus everyday English. */
T.phraseGroup = p => ((T.phraseCats || {})[p[1]] || [])[2] || 'disc';
T.vocabGroup = v => ((T.vocabTopics || {})[v[1]] || [])[2] || 'pol';
T.wordOrder = function () {
  const st = {
    disc: (T.phrases || []).filter(p => T.phraseGroup(p) === 'disc').map(p => 'ph:' + p[0]),
    talk: (T.phrases || []).filter(p => T.phraseGroup(p) === 'talk').map(p => 'ph:' + p[0]),
    media: (T.phrases || []).filter(p => T.phraseGroup(p) === 'media').map(p => 'ph:' + p[0]),
    vpol: (T.vocab || []).filter(v => T.vocabGroup(v) === 'pol').map(v => 'vo:' + v[0]),
    vgen: (T.vocab || []).filter(v => T.vocabGroup(v) === 'gen').map(v => 'vo:' + v[0])
  };
  const PAT = {
    pol: ['disc', 'talk', 'vpol', 'media', 'talk', 'vpol', 'vgen'],
    mix: ['talk', 'disc', 'vgen', 'media', 'talk', 'vpol'],
    gen: ['talk', 'vgen', 'talk', 'disc', 'talk', 'vgen', 'vpol', 'media']
  };
  const pat = PAT[T.set().focus] || PAT.pol, pos = { disc: 0, talk: 0, media: 0, vpol: 0, vgen: 0 }, out = [];
  let left = Object.keys(st).reduce((n, k) => n + st[k].length, 0);
  while (left > 0) {
    for (const k of pat) { if (pos[k] < st[k].length) { out.push(st[k][pos[k]++]); left--; } }
    if (pat.every(k => pos[k] >= st[k].length)) Object.keys(st).forEach(k => { while (pos[k] < st[k].length) { out.push(st[k][pos[k]++]); left--; } });
  }
  return out;
};

/* Everyday ("g") versus political material in tasks, texts and sentences.
   Arrays mark everyday items with a last element "g", objects with g:1.
   The domain filter (Все / Политика / Жизнь) is one setting shared by all sections;
   automatic picks follow the focus setting: about 70, 50 or 30 per cent political. */
T.isG = x => Array.isArray(x) ? x[x.length - 1] === 'g' : !!(x && x.g);
T.byDomain = (list, dom) => !dom ? list : list.filter(x => (dom === 'gen') === T.isG(x));
T.domainShare = () => ({ pol: 0.7, mix: 0.5, gen: 0.3 })[T.set().focus] || 0.7;
const dayRand = salt => { const x = Math.sin((T.todayNum() * 31 + salt) * 12.9898) * 43758.5453; return x - Math.floor(x); };
/* without a salt the draw is random; with one it stays the same all day, so the daily plan does not jump */
T.pickDomain = salt => ((salt == null ? Math.random() : dayRand(salt)) < T.domainShare() ? 'pol' : 'gen');
T.pickFresh = function (list, isDone, salt) {
  const dom = T.byDomain(list, T.pickDomain(salt)), tiers = [dom.filter(x => !isDone(x)), list.filter(x => !isDone(x)), dom, list];
  const src = tiers.find(t => t.length) || list;
  return salt == null ? T.pick(src) : src[0];
};
T.domainSeg = () => { const cur = T.set().domain || ''; return '<div class="seg dom" role="group" aria-label="Тематика">' + [['', 'Все темы'], ['pol', 'Политика'], ['gen', 'Жизнь']].map(d => '<button type="button" data-dom="' + d[0] + '" aria-pressed="' + (d[0] === cur) + '">' + d[1] + '</button>').join('') + '</div>'; };
/* host: an element holding T.domainSeg(); redraw: called after the setting changes */
T.onDomain = (host, redraw) => host.addEventListener('click', e => { const b = e.target.closest('[data-dom]'); if (!b) return; e.stopPropagation(); T.saveSettings({ domain: b.dataset.dom }); redraw(); });
T.introduceNew = function () {
  const d = T.day(); const limit = +T.set().newPerDay || 8;
  let room = limit - (d.intro || 0); if (room <= 0) return 0;
  let added = 0;
  for (const id of T.wordOrder()) { if (room <= 0) break; if (!T.S.cards[id]) { T.ensureCard(id, id.slice(0, 2) === 'ph' ? 'phrase' : 'vocab'); room--; added++; } }
  if (added) { d.intro = (d.intro || 0) + added; T.touch('days', d.id); }
  return added;
};
T.newLeftToday = () => Math.max(0, (+T.set().newPerDay || 8) - (T.day().intro || 0));

/* user-made cards: mistakes and saved phrases */
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
T.addMistake = function (wrong, right, why, type, ctx) {
  if (!wrong || !right || T.check(wrong, [right]).ok) return null; /* same text, or typos only: not a mistake */
  const id = 'mi:' + hash(T.canon(wrong) + '>' + T.canon(right));
  return T.ensureCard(id, 'mistake', { wrong: String(wrong).slice(0, 400), right: String(right).slice(0, 400), why: String(why || '').slice(0, 300), type: String(type || 'other').slice(0, 30), ctx: String(ctx || '').slice(0, 300) });
};
T.addPhrase = function (en, ru) {
  if (!en) return null;
  const id = 'my:' + hash(T.canon(en));
  return T.ensureCard(id, 'mine', { en: String(en).slice(0, 200), ru: String(ru || '').slice(0, 200) });
};

/* ---------- attempts (speaking / writing / talk history) ---------- */
T.addAttempt = function (a) {
  a.id = a.id || T.uid('a'); a.created = a.created || Date.now();
  T.S.attempts[a.id] = a; trimAttempts(80); T.touch('attempts', a.id);
  return a;
};
T.attemptsList = kind => Object.values(T.S.attempts).filter(a => !kind || a.kind === kind).sort((a, b) => a.created - b.created);

/* ---------- capabilities ---------- */
/* Inside Claude the page gets platform capabilities; as an installed app (iPhone home screen,
   Windows) it works on its own and js/api.js supplies Claude through the person's API key. */
T.inClaude = !!(window.claude && typeof window.claude.use === 'function');
T.cap = { sample: null, dictation: null, tts: null, desktop: null, ui: null };
T.use = function (name) {
  try { if (window.claude && typeof window.claude.use === 'function') return Promise.resolve(window.claude.use(name)).catch(() => null); } catch (e) { /* none */ }
  return Promise.resolve(null);
};
T.initCaps = function () {
  if (!T.inClaude) { if (T.localCaps) T.localCaps(); return; }
  ['sample', 'dictation', 'tts', 'desktop'].forEach(n => T.use(n).then(v => { T.cap[n] = v || null; if (n === 'dictation' && v) setupDict(v); if (n === 'tts' && v) setupTts(v); T.emit('cap', n); }));
};

/* Claude */
T.ai = { off: false, reason: '', model: '' };
/* The person chose an economical model with low effort and a daily cap on requests. */
T.MODELS = { haiku: ['claude-haiku-5-5', 'Haiku 5.5'], sonnet: ['claude-sonnet-5-5', 'Sonnet 5.5'] };
T.modelName = () => (T.MODELS[T.set().model] || T.MODELS.haiku)[1];
T.aiUsed = () => ((T.S.days[T.today()] || {}).c || {}).ai || 0;
T.aiLimit = () => +T.set().aiLimit || 30;
T.aiLeft = () => Math.max(0, T.aiLimit() - T.aiUsed());
T.aiBlock = () => !T.cap.sample ? (T.inClaude ? 'unavailable' : 'no_key') : T.ai.off ? (T.ai.reason || 'unavailable') : T.aiLeft() <= 0 ? 'daily_limit' : '';
T.aiReady = () => !T.aiBlock();
T.aiBlockMsg = () => T.aiError({ code: T.aiBlock() || 'unavailable' });
T.ask = async function (input, opts) {
  opts = opts || {};
  const s = T.cap.sample;
  if (!s || T.ai.off) throw { code: T.ai.off ? 'unavailable' : (T.inClaude ? 'unavailable' : 'no_key') };
  if (T.aiLeft() <= 0) throw { code: 'daily_limit' };
  const m = T.MODELS[T.set().model] || T.MODELS.haiku;
  const o = { modelTier: opts.tier || 'quick', model: m[0], effort: 'low' };
  if (opts.onText) o.onText = opts.onText;
  if (opts.signal) o.signal = opts.signal;
  if (opts.cache !== undefined) o.cache = opts.cache;
  const spend = () => { T.log('ai'); };
  try {
    if (opts.text) { const r = await s(input, o); spend(); T.ai.model = (r && r.modelApplied) || ''; return r.text; }
    const v = await s.json(input, o); spend(); return v;
  } catch (e) {
    const code = e && e.code;
    if (code === 'invalid_json' || code === 'empty_completion' || (e && e.text)) spend();
    if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].indexOf(code) >= 0) { T.ai.off = true; T.ai.reason = code; T.emit('cap', 'sample'); }
    throw e || { code: 'upstream_error' };
  }
};
T.aiError = function (e) {
  const code = (e && e.code) || 'upstream_error';
  return ({
    daily_limit: 'Дневной лимит запросов к Claude исчерпан: ' + T.aiLimit() + ' в день. Он обновится завтра, а изменить его можно в Preferences.',
    not_granted: 'Вы не разрешили приложению обращаться к Claude. Разрешение можно включить в меню артефакта (Permissions).',
    sampling_disabled: 'Claude недоступен для этого аккаунта.',
    rate_limited: (e && e.reason === 'usage_limit') ? 'Достигнут лимит использования Claude. Попробуйте позже.' : 'Слишком много запросов подряд. Подождите немного и повторите.',
    session_expired: 'Нужно заново войти в Claude.',
    refused: 'Claude не стал отвечать на этот текст. Измените формулировку.',
    invalid_json: 'Ответ пришёл в неожиданном формате. Нажмите «Повторить».',
    empty_completion: 'Пустой ответ. Попробуйте сократить текст.',
    prompt_too_large: 'Слишком длинный текст. Сократите его.',
    cancelled: 'Остановлено.',
    unavailable: 'Проверка через Claude здесь недоступна: откройте приложение в Claude (claude.ai или приложение Claude).',
    no_key: 'Claude в установленном приложении работает по вашему ключу API: добавьте его в Preferences → Claude.',
    bad_key: 'Ключ API не подошёл. Проверьте его в Preferences → Claude.',
    forbidden: 'Ключ API не даёт доступа к этой модели. Проверьте настройки ключа в Claude Console.',
    model_unavailable: 'Модель недоступна для этого ключа. Выберите другую в Preferences → Claude.',
    billing: 'На счёте Claude API закончились средства. Пополните баланс в Claude Console (Billing).',
    spend_limit: 'Достигнут месячный лимит расходов Claude API. Его можно изменить в Claude Console или дождаться следующего месяца.',
    api_rate_limited: 'Слишком много запросов к API подряд. Подождите минуту и повторите.',
    overloaded: 'Claude сейчас перегружен. Повторите через минуту.',
    network: 'Нет связи с Claude. Проверьте интернет и повторите.',
    sdk_load: 'Не удалось загрузить модуль Claude. Проверьте интернет и повторите.',
    bad_request: 'Claude не принял запрос' + (e && e.message ? ': ' + String(e.message).slice(0, 160) : '.')
  })[code] || 'Сбой связи с Claude. Нажмите «Повторить».';
};

/* Voice output: Claude voice if offered, otherwise the browser's own voice. */
T.tts = { denied: false, state: 'idle' };
function setupTts(t) { try { t.onState(e => { T.tts.state = e.state; if (e.reason === 'not_granted' || e.reason === 'unavailable') { T.tts.denied = true; } T.emit('tts', e); }); } catch (e) { /* older runtime */ } }
let browserVoice = null;
function pickVoice() {
  try {
    const vs = window.speechSynthesis.getVoices(); if (!vs.length) return null;
    const want = T.set().accent || 'en-GB';
    const en = vs.filter(v => /^en[-_]/i.test(v.lang));
    const score = v => (v.lang.replace('_', '-') === want ? 4 : 0) + (/natural|neural|premium|enhanced/i.test(v.name) ? 3 : 0) + (/google|microsoft|siri|daniel|samantha|serena|arthur/i.test(v.name) ? 1 : 0);
    return en.sort((a, b) => score(b) - score(a))[0] || null;
  } catch (e) { return null; }
}
if ('speechSynthesis' in window) { try { window.speechSynthesis.onvoiceschanged = () => { browserVoice = pickVoice(); }; browserVoice = pickVoice(); } catch (e) { /* none */ } }
T.canSpeak = () => !T.tts.denied && (!!T.cap.tts || ('speechSynthesis' in window));
T.speak = async function (text, opts) {
  opts = opts || {};
  const rate = opts.rate || +T.set().rate || 1;
  text = String(text || '').slice(0, 1900); if (!text.trim() || T.tts.denied) return false;
  const t = T.cap.tts;
  if (t) {
    try { const o = { language: 'en', rate }; if (T.set().voice) o.voice = T.set().voice; await t.speak(text, o); return true; }
    catch (e) {
      const c = e && e.code;
      if (c === 'not_granted' || c === 'unavailable') { T.tts.denied = c === 'not_granted'; if (c === 'not_granted') { T.emit('cap', 'tts'); return false; } }
      else if (c === 'stopped' || c === 'busy' || c === 'no_gesture') return false;
      else if (c === 'rate_limited') { T.toast && T.toast('Озвучка временно недоступна: слишком много запросов.'); return false; }
      else return false;
    }
  }
  if (!('speechSynthesis' in window)) return false;
  return new Promise(res => {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      browserVoice = browserVoice || pickVoice();
      if (browserVoice) u.voice = browserVoice; u.lang = (browserVoice && browserVoice.lang) || T.set().accent || 'en-GB';
      u.rate = rate; u.onend = () => res(true); u.onerror = () => res(false);
      window.speechSynthesis.speak(u);
    } catch (e) { res(false); }
  });
};
T.stopSpeak = function () { try { if (T.cap.tts) T.cap.tts.stop().catch(() => {}); } catch (e) { /* none */ } try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* none */ } };

/* Dictation: one platform session, routed to whichever input asked for it. */
let dictTarget = null;
T.dict = { state: 'idle', unavailable: false, denied: false };
T.setupDict = d => setupDict(d);
function setupDict(d) {
  try {
    d.onPartial(e => { if (dictTarget && dictTarget.partial) dictTarget.partial(e.text || ''); });
    d.onFinal(e => { if (dictTarget && dictTarget.final) dictTarget.final(e.text || ''); });
    d.onState(e => {
      T.dict.state = e.state;
      if (e.reason === 'not_granted') T.dict.denied = true;
      if (e.reason === 'unavailable') T.dict.unavailable = true;
      if (dictTarget && dictTarget.state) dictTarget.state(e.state, e.reason);
      T.emit('dict', e);
    });
  } catch (e) { console.warn(e); }
}
T.canDictate = () => !!T.cap.dictation && !T.dict.denied && !T.dict.unavailable;
/* must be called straight from a click */
T.dictToggle = function (target) {
  const d = T.cap.dictation; if (!d) return;
  if (d.active() && dictTarget === target) { d.stop().catch(() => {}); return; }
  T.stopSpeak();
  const prev = dictTarget; dictTarget = target;
  if (prev && prev !== target && prev.state) prev.state('idle', 'switched');
  d.start({ language: 'en' }).catch(e => {
    const c = e && e.code;
    if (c === 'not_granted') T.dict.denied = true;
    if (c === 'unavailable') T.dict.unavailable = true;
    if (target.error) target.error(c);
    T.emit('dict', { state: 'idle', reason: c });
  });
};
T.dictStop = function () { const d = T.cap.dictation; if (d && d.active()) return d.stop().catch(() => {}); return Promise.resolve(); };
T.dictActiveFor = t => !!T.cap.dictation && T.cap.dictation.active() && dictTarget === t;

/* ---------- sync with the Claude database (progress on every device) ---------- */
T.sync = (function () {
  const S = { state: 'off', ready: false, base: '', note: '' };
  let db = null, refs = null; const q = new Map(); let busy = false;
  const docPath = (kind, id) => kind === 'profile' ? 'profile' : kind === 'gram' ? 'gram' : kind + '/' + id;
  function refFor(kind, id) {
    if (kind === 'profile') return refs.profile;
    if (kind === 'gram') return refs.gram;
    return refs.root.collection(kind).doc(String(id).replace(/[^A-Za-z0-9_.~:@+-]/g, '-'));
  }
  function bodyFor(kind, id) {
    if (kind === 'profile') return { settings: T.S.profile.settings, created: T.S.profile.created, upd: T.S.profile.upd || 0 };
    if (kind === 'gram') return { topics: T.S.gram, upd: T.S.gramUpd || 0 };
    const x = T.S[kind] && T.S[kind][id]; return x ? JSON.parse(JSON.stringify(x)) : null;
  }
  S.queue = function (kind, id) { if (!S.ready) return; q.set(docPath(kind, id), { kind, id }); pump(); };
  async function pump() {
    if (busy || !S.ready) return; busy = true;
    try {
      while (q.size) {
        const k = q.keys().next().value; const job = q.get(k); q.delete(k);
        const body = bodyFor(job.kind, job.id); const ref = refFor(job.kind, job.id);
        try { if (body) await ref.set(body); else await ref.delete(); }
        catch (e) {
          const c = e && e.code;
          if (c === 'unavailable') { await new Promise(r => setTimeout(r, 800 + Math.random() * 1200)); try { if (body) await ref.set(body); } catch (e2) { /* give up for now */ } }
          else if (c === 'quota_exceeded') { S.note = 'Хранилище заполнено: старые записи не синхронизируются.'; }
          else if (c === 'revoked' || c === 'not_granted' || c === 'invalid_argument') { S.state = 'error'; S.ready = false; S.note = 'Синхронизация недоступна в этом окне.'; T.emit('sync'); break; }
        }
      }
    } finally { busy = false; }
  }
  const newer = (a, b) => (a && a.upd || 0) > (b && b.upd || 0);
  async function pull(first) {
    const [p, g, cs, ds, as] = await Promise.all([refs.profile.get(), refs.gram.get(), refs.root.collection('cards').get(), refs.root.collection('days').get(), refs.root.collection('attempts').orderBy('created', 'desc').limit(120).get()]);
    const cached = [p, g, cs, ds, as].some(x => x.metadata && x.metadata.fromCache);
    const push = [];
    if (p.exists) { const r = p.data(); if (newer(r, T.S.profile)) { T.S.profile.settings = Object.assign({}, DEFAULTS, r.settings || {}); T.S.profile.upd = r.upd; if (r.created) T.S.profile.created = Math.min(r.created, T.S.profile.created || r.created); } else if (newer(T.S.profile, r)) push.push(['profile']); }
    else if (T.S.profile.upd) push.push(['profile']);
    if (g.exists) { const r = g.data(); if ((r.upd || 0) > (T.S.gramUpd || 0)) { T.S.gram = JSON.parse(JSON.stringify(r.topics || {})); T.S.gramUpd = r.upd; } else if ((T.S.gramUpd || 0) > (r.upd || 0)) push.push(['gram']); }
    else if (T.S.gramUpd) push.push(['gram']);
    const mergeColl = (snap, kind, combine) => {
      const seen = {};
      snap.docs.forEach(d => { const r = d.data(); if (!r || !r.id) return; seen[r.id] = 1; const l = T.S[kind][r.id];
        if (!l) T.S[kind][r.id] = JSON.parse(JSON.stringify(r));
        else if (combine) { const m = combine(l, r); T.S[kind][r.id] = m; if (newer(l, r)) push.push([kind, r.id]); }
        else if (newer(r, l)) T.S[kind][r.id] = JSON.parse(JSON.stringify(r));
        else if (newer(l, r)) push.push([kind, r.id]); });
      return seen;
    };
    const seenC = mergeColl(cs, 'cards');
    const seenD = mergeColl(ds, 'days', (l, r) => { const m = JSON.parse(JSON.stringify(newer(r, l) ? r : l)); m.c = Object.assign({}, l.c); Object.keys(r.c || {}).forEach(k => { m.c[k] = Math.max(m.c[k] || 0, r.c[k]); }); m.sec = Math.max(l.sec || 0, r.sec || 0); m.intro = Math.max(l.intro || 0, r.intro || 0); m.texts = Array.from(new Set((l.texts || []).concat(r.texts || []))); return m; });
    const seenA = mergeColl(as, 'attempts');
    if (!cached || !first) {
      Object.keys(T.S.cards).forEach(id => { if (!seenC[id] && T.S.cards[id].upd) push.push(['cards', id]); });
      Object.keys(T.S.days).forEach(id => { if (!seenD[id] && T.S.days[id].upd) push.push(['days', id]); });
      const oldest = as.docs.length >= 120 ? Math.min.apply(null, as.docs.map(d => (d.data() || {}).created || Infinity)) : 0;
      Object.keys(T.S.attempts).forEach(id => { if (!seenA[id] && T.S.attempts[id].created > oldest) push.push(['attempts', id]); });
    }
    T.save();
    return { cached, push };
  }
  S.start = async function () {
    db = await T.use('db'); const user = await T.use('user');
    if (!db || !user) { S.state = 'off'; T.emit('sync'); return; }
    let uid = null; try { uid = await user.id(); } catch (e) { uid = null; }
    if (!uid) { S.state = 'off'; S.note = 'Войдите в Claude, чтобы прогресс сохранялся на всех устройствах.'; T.emit('sync'); return; }
    S.base = 'data/users/' + uid; S.state = 'connecting'; T.emit('sync');
    try {
      const root = db.doc(S.base + '/profile');
      refs = { profile: root, root, gram: db.doc(S.base + '/gram') };
      let res = await pull(true);
      for (let i = 0; res.cached && i < 3; i++) { await new Promise(r => setTimeout(r, 2500)); res = await pull(false); }
      S.ready = true; S.state = 'on'; S.last = Date.now();
      res.push.forEach(x => q.set(docPath(x[0], x[1]), { kind: x[0], id: x[1] }));
      pump(); T.emit('sync'); T.emit('state');
    } catch (e) { console.warn('sync', e); S.state = 'error'; S.note = 'Не удалось подключиться к хранилищу Claude. Прогресс сохраняется на этом устройстве.'; T.emit('sync'); }
  };
  S.refresh = async function () {
    if (!S.ready) return;
    try { const res = await pull(false); res.push.forEach(x => q.set(docPath(x[0], x[1]), { kind: x[0], id: x[1] })); pump(); S.last = Date.now(); T.emit('state'); } catch (e) { /* keep local */ }
  };
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > 60000) S.refresh(); });
  return S;
})();

/* ---------- export / import ---------- */
T.exportData = () => JSON.stringify(T.S);
T.importData = function (txt) {
  const s = JSON.parse(txt); if (!s || s.v !== 1 || !s.cards) throw new Error('bad');
  const now = Date.now();
  T.S = s; T.S.profile.settings = Object.assign({}, DEFAULTS, s.profile.settings || {});
  T.S.profile.upd = now; T.S.gramUpd = now;
  ['cards', 'days', 'attempts'].forEach(k => Object.values(T.S[k] || {}).forEach(x => { x.upd = now; }));
  T.save();
  if (T.sync.ready) { T.sync.queue('profile'); T.sync.queue('gram'); ['cards', 'days', 'attempts'].forEach(k => Object.keys(T.S[k]).forEach(id => T.sync.queue(k, id))); }
  T.emit('state');
};
/* merge a copy from another device item by item: the newer card wins, day counters take the maximum,
   history is combined. Used to move progress between the iPhone and the computer without losing either side. */
T.mergeData = function (txt) {
  const s = JSON.parse(txt); if (!s || s.v !== 1 || !s.cards) throw new Error('bad');
  const newer = (a, b) => (a && a.upd || 0) > (b && b.upd || 0);
  let n = 0;
  ['cards', 'attempts'].forEach(k => Object.keys(s[k] || {}).forEach(id => {
    const r = s[k][id], l = T.S[k][id];
    if (r && (!l || newer(r, l))) { T.S[k][id] = r; n++; T.sync.queue(k, id); }
  }));
  Object.keys(s.days || {}).forEach(id => {
    const r = s.days[id], l = T.S.days[id]; if (!r) return;
    if (!l) T.S.days[id] = r;
    else {
      const m = Object.assign({}, newer(r, l) ? r : l);
      m.c = Object.assign({}, l.c); Object.keys(r.c || {}).forEach(c => { m.c[c] = Math.max(m.c[c] || 0, r.c[c] || 0); });
      m.sec = Math.max(l.sec || 0, r.sec || 0); m.intro = Math.max(l.intro || 0, r.intro || 0);
      m.texts = Array.from(new Set((l.texts || []).concat(r.texts || []))); m.upd = Math.max(l.upd || 0, r.upd || 0);
      T.S.days[id] = m;
    }
    n++; T.sync.queue('days', id);
  });
  if (s.profile && newer(s.profile, T.S.profile)) { T.S.profile.settings = Object.assign({}, DEFAULTS, s.profile.settings || {}); T.S.profile.upd = s.profile.upd; T.sync.queue('profile'); }
  if (s.profile && s.profile.created) T.S.profile.created = Math.min(T.S.profile.created || s.profile.created, s.profile.created);
  if ((s.gramUpd || 0) > (T.S.gramUpd || 0)) { T.S.gram = s.gram || {}; T.S.gramUpd = s.gramUpd; T.sync.queue('gram'); }
  trimAttempts(80); T.save(); T.emit('state');
  return n;
};

/* lookups */
T.phraseById = {}; (T.phrases || []).forEach(p => { T.phraseById[p[0]] = p; });
T.vocabById = {}; (T.vocab || []).forEach(v => { T.vocabById[v[0]] = v; });
T.sentenceById = {}; (T.sentences || []).forEach(s => { T.sentenceById[s[0]] = s; });
T.topicById = {}; (T.grammar || []).forEach(g => { T.topicById[g.id] = g; });
T.textById = {}; (T.texts || []).forEach(t => { T.textById[t.id] = t; });
})();
