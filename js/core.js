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
/* «1 word», «5 words» */
T.count = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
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
/* American and British spellings count as the same word: color/colour, center/centre, traveled/travelled, analyze/analyse */
const SPELL = [
  [/\b(colo|favo|flavo|labo|neighbo|behavio|hono|harbo|humo|rumo|vigo|endeavo|armo|odo|parlo|valo|savo)r(s|ed|ing|ful|able|ably|ite|ites|hood|hoods|less)?\b/g, '$1ur$2'],
  [/\b(cent|theat|lit|fib|calib|spect|somb|meag)er(s)?\b/g, '$1re$2'],
  [/\b(dialo|catalo|analo|monolo|prolo|epilo)g(s)?\b/g, '$1gue$2'],
  [/\b(analy|paraly|cataly)z(e|es|ed|ing|er|ers)\b/g, '$1s$2'],
  [/\b(travel|cancel|model|label|fuel|signal|channel|level|marshal|total|counsel|dial|duel|equal|jewel|quarrel|rival|tunnel|panel)(ed|ing|er|ers)\b/g, '$1l$2'],
  [/\bprogram(s)?\b/g, 'programme$1'], [/\b(offen|licen|preten)se\b/g, '$1ce'], [/\bpractis(e|es|ed|ing)\b/g, 'practic$1'],
  [/\b(fulfil|enrol)(s|ment|ments)?\b/g, '$1l$2'], [/\bskilful(ly)?\b/g, 'skillful$1'], [/\b(judg|acknowledg)ement(s)?\b/g, '$1ment$2'],
  [/\bgray\b/g, 'grey'], [/\bmom(s)?\b/g, 'mum$1'], [/\bmath\b/g, 'maths'], [/\bjewelry\b/g, 'jewellery'], [/\bskeptic/g, 'sceptic'], [/\bageing\b/g, 'aging'],
  [/\b(learn|dream|burn|spoil|leap)t\b/g, '$1ed'], [/\b(spel|smel|spil|dwel)t\b/g, '$1led'], [/\bgotten\b/g, 'got'],
  [/\b(toward|afterward|backward|forward|upward|downward)s\b/g, '$1'], [/\b(among|while|amid)st\b/g, '$1']
];
/* numbers are compared as words, so "25", "25%" and "twenty-five per cent" are the same thing (speech engines write either) */
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
function numWords(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numWords(n % 100) : '');
  return numWords(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + numWords(n % 1000) : '');
}
const digitsToWords = s => String(s || '').replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/(\d)\s*%/g, '$1 percent').replace(/\b(\d{1,5})(st|nd|rd|th)?\b/g, (m, d) => numWords(+d));
T.canon = s => SPELL.reduce((t, r) => t.replace(r[0], r[1]), T.norm(digitsToWords(s)).replace(/\btwo thousand and\b/g, 'two thousand').split(' ').map(w => CONTR[w] || w).join(' ')
  .replace(/\bcan not\b/g, 'cannot').replace(/\bdefense\b/g, 'defence').replace(/\bcanceled\b/g, 'cancelled')
  .replace(/\bpercent\b/g, 'per cent').replace(/iz(e|es|ed|ing|ation|ations)\b/g, 'is$1')
  .replace(/\bthe us\b/g, 'the united states').replace(/\bus\b/g, 'united states')).replace(/\s+/g, ' ').trim();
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

/* ---------- synonyms (data/synonyms.js): a word or phrase with the same meaning counts, a simpler one too ----------
   Every word still has to line up with the model answer: an extra or missing word, another article or
   preposition, a wrong form (has began) is still a mistake. Synonyms keep their form: began = started,
   has begun = has started, rose = increased, bigger = larger, more powerful = stronger. */
let SYN = null;
function synIndex() {
  if (SYN) return SYN;
  const lex = new Map(), irrV = new Map(), irrN = new Map(), irrA = new Map(), fixed = new Set();
  const add = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
  String(T.irregularVerbs || '').split('|').forEach(r => { const p = r.split(' '); if (p.length < 3) return; p[1].split('/').forEach(f => add(irrV, f, [p[0], 'past'])); p[2].split('/').forEach(f => add(irrV, f, [p[0], 'pp'])); });
  String(T.irregularNouns || '').split('|').forEach(r => { const p = r.split(' '); if (p[1]) add(irrN, p[1], [p[0], 'pl']); });
  String(T.irregularAdj || '').split('|').forEach(r => { const p = r.split(' '); if (p.length < 3) return; p[1].split('/').forEach(f => add(irrA, f, [p[0], 'cmp'])); p[2].split('/').forEach(f => add(irrA, f, [p[0], 'sup'])); });
  (T.synonyms || []).forEach((g, gi) => {
    const pos = g.charAt(0);
    g.slice(2).split('|').forEach(it => {
      const fix = it.charAt(0) === '=', k = pos + ':' + T.canon(fix ? it.slice(1) : it);
      if (k.length < 3) return;
      if (!lex.has(k)) lex.set(k, []);
      if (lex.get(k).indexOf(gi) < 0) lex.get(k).push(gi);
      if (fix) fixed.add(k);
    });
  });
  SYN = { lex, irrV, irrN, irrA, fixed, mem: new Map() };
  return SYN;
}
function vForms(w, S) {
  const out = [[w, 'base']].concat(S.irrV.get(w) || []), L = w.length, d = L > 4 && w[L - 3] === w[L - 4];
  if (/ies$/.test(w)) out.push([w.slice(0, -3) + 'y', 's']);
  if (/es$/.test(w)) out.push([w.slice(0, -2), 's']);
  if (/[^s]s$/.test(w)) out.push([w.slice(0, -1), 's']);
  if (/ied$/.test(w)) out.push([w.slice(0, -3) + 'y', 'past'], [w.slice(0, -3) + 'y', 'pp']);
  else if (/ed$/.test(w)) [w.slice(0, -2), w.slice(0, -1)].concat(d ? [w.slice(0, -3)] : []).forEach(b => out.push([b, 'past'], [b, 'pp']));
  if (/ying$/.test(w)) out.push([w.slice(0, -4) + 'ie', 'ing']);
  if (/ing$/.test(w)) [w.slice(0, -3), w.slice(0, -3) + 'e'].concat(L > 5 && w[L - 4] === w[L - 5] ? [w.slice(0, -4)] : []).forEach(b => out.push([b, 'ing']));
  return out;
}
function nForms(w, S) {
  const out = [[w, 'sg']].concat(S.irrN.get(w) || []);
  if (/ies$/.test(w)) out.push([w.slice(0, -3) + 'y', 'pl']);
  if (/ves$/.test(w)) out.push([w.slice(0, -3) + 'f', 'pl'], [w.slice(0, -3) + 'fe', 'pl']);
  if (/es$/.test(w)) out.push([w.slice(0, -2), 'pl']);
  if (/[^s]s$/.test(w)) out.push([w.slice(0, -1), 'pl']);
  return out;
}
function aForms(w, S) {
  const out = [[w, 'pos']].concat(S.irrA.get(w) || []);
  [['er', 'cmp'], ['est', 'sup']].forEach(e => {
    if (!w.endsWith(e[0]) || w.length < e[0].length + 3) return;
    const b = w.slice(0, -e[0].length);
    out.push([b, e[1]], [b + 'e', e[1]]);
    if (b.endsWith('i')) out.push([b.slice(0, -1) + 'y', e[1]]);
    if (b[b.length - 1] === b[b.length - 2]) out.push([b.slice(0, -1), e[1]]);
  });
  return out;
}
const BASE_SLOT = { v: 'base', n: 'sg', a: 'pos' };
const MODAL = new Set(['would', 'will', 'can', 'could', 'should', 'must', 'may', 'might']);
/* the dictionary entries a span of words can be, with their forms: Map key -> Set of slots */
function spanForms(toks, pos, S) {
  const id = pos + '|' + toks.join(' ');
  if (S.mem.has(id)) return S.mem.get(id);
  const raw = [];
  if (pos === 'v' && MODAL.has(toks[0])) raw.push([toks.join(' '), 'base'], [toks.join(' '), 's']); /* would like = want(s) */
  else if (pos === 'v') vForms(toks[0], S).forEach(f => raw.push([[f[0]].concat(toks.slice(1)).join(' '), f[1]]));
  else if (pos === 'n') {
    nForms(toks[toks.length - 1], S).forEach(f => raw.push([toks.slice(0, -1).concat(f[0]).join(' '), f[1]]));
    if (toks.length > 1) nForms(toks[0], S).forEach(f => { if (f[1] !== 'sg') raw.push([[f[0]].concat(toks.slice(1)).join(' '), f[1]]); });
  } else if (pos === 'a') {
    if (toks.length === 1) aForms(toks[0], S).forEach(f => raw.push(f));
    else if (toks.length === 2 && (toks[0] === 'more' || toks[0] === 'most')) raw.push([toks[1], toks[0] === 'more' ? 'cmp' : 'sup']);
    else raw.push([toks.join(' '), 'pos']);
  } else raw.push([toks.join(' '), 'any']);
  const out = new Map();
  raw.forEach(f => {
    const k = pos + ':' + f[0];
    if (!S.lex.has(k) || (S.fixed.has(k) && f[1] !== BASE_SLOT[pos])) return;
    if (!out.has(f[0])) out.set(f[0], new Set());
    out.get(f[0]).add(f[1]);
  });
  S.mem.set(id, out);
  return out;
}
const HAVEBE = new Set('have has had having is are was were be been being am get gets got getting'.split(' '));
const NUMW = /^(\d[\d.,]*|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|hundreds|thousand|thousands|million|millions|billion|billions|half|dozen|dozens)$/;
const COMPW = new Set(('more less fewer better worse further farther bigger cheaper closer colder deeper easier faster greater harder higher hotter larger longer lower newer older poorer richer ' +
  'safer shorter slower smaller stronger tougher warmer weaker wider younger broader clearer quicker nicer later earlier heavier busier happier riskier wealthier healthier').split(' '));
/* us, ts: the learner's words and the model's words at the same place; prev and next: the model's neighbours */
function synPair(us, ts, prev, next, S) {
  for (const pos of ['v', 'n', 'a', 'r', 'N', 'C']) {
    if (pos === 'N' && !NUMW.test(next)) continue;
    if (pos === 'C' && !COMPW.has(next)) continue;
    const fu = spanForms(us, pos, S); if (!fu.size) continue;
    const ft = spanForms(ts, pos, S); if (!ft.size) continue;
    for (const [ku, su] of fu) for (const [kt, st0] of ft) {
      if (ku === kt) continue; /* the same word in another form is a mistake, not a synonym */
      const gu = S.lex.get(pos + ':' + ku), gt = S.lex.get(pos + ':' + kt);
      if (!gu.some(g => gt.indexOf(g) >= 0)) continue;
      const st = pos === 'v' && st0.has('past') && st0.has('pp') && HAVEBE.has(prev) ? new Set(['pp']) : st0;
      for (const x of su) if (st.has(x)) return true;
    }
  }
  return false;
}
const ART = new Set(['a', 'an']);
const anWord = w => /^(hour|honest|honour|heir)/.test(w) || (/^[aeiou]/.test(w) && !/^(uni|use|usu|uti|ura|uro|eu|ewe|one|once)/.test(w));
/* aligns the learner's words with the model's: same words, typos, synonyms; null if any word is left over */
function synAlign(U, A) {
  const n = U.length, m = A.length, S = synIndex();
  if (!n || !m || n > 60 || m > 60) return null;
  const memo = new Map();
  function go(i, j) {
    if (i === n && j === m) return { c: 0, f: [], s: [] };
    if (i === n || j === m) return null;
    const key = i * 64 + j;
    if (memo.has(key)) return memo.get(key);
    memo.set(key, null);
    let best = null;
    const take = (r, c, f, s) => { if (r && (!best || r.c + c < best.c)) best = { c: r.c + c, f: f ? [f].concat(r.f) : r.f, s: s ? [s].concat(r.s) : r.s }; };
    const u = U[i], a = A[j];
    if (ART.has(u) && ART.has(a)) {
      /* a key role / an important role: the article follows the learner's next word */
      if (i + 1 < n && j + 1 < m && U[i + 1] !== A[j + 1]) { if ((u === 'an') === anWord(U[i + 1])) take(go(i + 1, j + 1), 0); }
      else if (u === a) take(go(i + 1, j + 1), 0);
    } else if (u === a) take(go(i + 1, j + 1), 0);
    else if (T.isTypo(u, a)) take(go(i + 1, j + 1), 1, [u, a]);
    for (let k = 1; k <= 4 && i + k <= n; k++) for (let l = 1; l <= 4 && j + l <= m; l++) {
      if (k === 1 && l === 1 && u === a) continue;
      const us = U.slice(i, i + k), ts = A.slice(j, j + l);
      if (us.join(' ') === ts.join(' ')) continue;
      if (synPair(us, ts, A[j - 1] || '', A[j + l] || '', S)) take(go(i + k, j + l), 1, null, [us.join(' '), ts.join(' ')]);
    }
    memo.set(key, best);
    return best;
  }
  const r = go(0, 0);
  return r && r.s.length ? r : null;
}
T.synAlign = (user, model) => synAlign(T.canon(user).split(' ').filter(Boolean), T.canon(model).split(' ').filter(Boolean));
T.synHTML = s => s && s.length ? '<p class="typo"><b>Засчитано: ' + (s.length > 1 ? 'синонимы' : 'синоним') + '</b> — ' + s.slice(0, 5).map(x => '<ins>' + T.esc(x[0]) + '</ins> вместо <i>' + T.esc(x[1]) + '</i>').join(', ') + '</p>' : '';

/* -> {ok, exact, typo, fixes: [[typed, correct]], syn: [[said, model]], ans, score}; ok is true when the answer matches one accepted answer
   up to typos, and with opts.syn also up to synonyms */
T.check = function (user, answers, opts) {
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
  if (best) { const fixes = pre.concat(best.fixes); return { ok: true, exact: !fixes.length, typo: fixes.length > 0, fixes, syn: [], ans: best.ans, score: 1 }; }
  if (opts && opts.syn && U.length) {
    let sb = null;
    for (const a of ans) {
      const r = synAlign(U, T.canon(a).split(' ').filter(Boolean));
      if (r && (!sb || r.c < sb.r.c)) sb = { a, r };
    }
    if (sb) { const fixes = pre.concat(sb.r.f); return { ok: true, exact: false, typo: fixes.length > 0, fixes, syn: sb.r.s, ans: sb.a, score: 1 }; }
  }
  const bm = T.bestMatch(user, ans.length ? ans : ['']);
  return { ok: false, exact: false, typo: false, fixes: [], ans: bm.ans, score: Math.min(bm.score, 0.99) };
};
T.typoHTML = f => f && f.length ? '<p class="typo"><b>' + (f.length > 1 ? 'Опечатки' : 'Опечатка') + '</b>, это не ошибка: ' + f.slice(0, 6).map(x => '<s>' + T.esc(x[0]) + '</s> → <ins>' + T.esc(x[1]) + '</ins>').join(', ') + '</p>' : '';
T.cleanTypos = a => (Array.isArray(a) ? a : []).map(x => Array.isArray(x) ? x : x && typeof x === 'object' ? [x.wrong || x.typed, x.right || x.correct] : null)
  .filter(x => x && x[0] && x[1] && String(x[0]) !== String(x[1])).slice(0, 6).map(x => [String(x[0]).slice(0, 60), String(x[1]).slice(0, 60)]);
/* ---------- v3 methods: hint first, answer second (two-step feedback) ----------
   T.mask('government') -> 'g_________'; T.hintFor(attempt, answers) -> {msg, mask}: a nudge in Russian that points
   to the first problem without giving the answer away. Offline, from the word diff. */
const H_ART = new Set(['a', 'an', 'the']);
const H_PREP = new Set('in on at to for of with by from about into onto over under between among through during against without within across along towards toward after before since until upon behind beyond around off out up down'.split(' '));
const hStem = w => String(w).replace(/(ings?|ied|ies|ed|es|er|est|ly|s|d)$/, '');
const hBase = w => { const f = synIndex().irrV.get(w); return f && f.length ? f[0][0] : w; };
const sameWord = (u, t) => hStem(u) === hStem(t) || hBase(u) === hBase(t) || hBase(u) === t || hBase(t) === u || (u.length > 3 && t.length > 3 && u.slice(0, 4) === t.slice(0, 4));
T.mask = s => String(s || '').replace(/\.\.\.|…/g, ' … ').split(/\s+/).filter(Boolean).map(w => w === '…' ? w : w.replace(/^([^A-Za-z]*[A-Za-z])(.*)$/, (m, a, b) => a + b.replace(/[A-Za-z]/g, '_'))).join(' ');
T.hintFor = function (attempt, answers) {
  const ans = (Array.isArray(answers) ? answers : String(answers || '').split('|')).map(a => String(a || '').replace(/\.\.\.|…/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
  /* the right answer is to leave the gap empty */
  if (!ans.length) return { msg: 'Не подходит. Подумай, нужно ли здесь слово вообще.', mask: '' };
  const target = T.bestMatch(attempt || '', ans).ans, mask = T.mask(target);
  const A = T.canon(attempt).split(' ').filter(Boolean), B = T.canon(target).split(' ').filter(Boolean);
  if (!A.length) return { msg: 'Подсказка: первые буквы каждого слова.', mask };
  if (A.length === B.length && A.length > 1 && A.slice().sort().join(' ') === B.slice().sort().join(' ')) return { msg: 'Все слова на месте, но порядок слов другой.', mask: '' };
  if (B.length > 1 && T.similarity(A.join(' '), B.join(' ')) < 0.34) return { msg: 'Ответ пока далёк от нужного. Подсказка: первые буквы каждого слова.', mask };
  const d = T.diff(A.join(' '), B.join(' '));
  const segs = d.reduce((n, x, i) => n + (x.t !== 'same' && (i === 0 || d[i - 1].t === 'same') ? 1 : 0), 0);
  const k = d.findIndex(x => x.t !== 'same');
  if (k < 0) return { msg: 'Сверь ответ ещё раз.', mask };
  const prev = k > 0 ? d[k - 1].w : '', ins = [], del = [];
  let j = k; for (; j < d.length && d[j].t !== 'same'; j++) (d[j].t === 'ins' ? ins : del).push(d[j].w);
  const next = j < d.length ? d[j].w : '', u = ins[0], t = del[0];
  const q = w => '«' + w + '»';
  /* the first letter of an article would be the whole answer */
  if (B.length === 1 && u && H_ART.has(t)) return { msg: H_ART.has(u) ? 'Нужен другой артикль.' : 'Здесь нужен артикль: a, an или the.', mask: '' };
  let msg;
  if (B.length === 1 && u && t) msg = sameWord(u, t) ? 'Почти: нужна другая форма этого слова.' : 'Это другое слово. Нужное начинается на ' + q(t.charAt(0)) + ', в нём ' + t.length + ' ' + T.plural(t.length, 'буква', 'буквы', 'букв') + '.';
  else if (u && t && H_ART.has(u) && H_ART.has(t)) msg = 'Проверь артикль' + (next ? ' перед ' + q(next) : '') + '.';
  else if (!u && t && H_ART.has(t)) msg = 'Не хватает артикля' + (next ? ' перед ' + q(next) : '') + '.';
  else if (u && !t && H_ART.has(u)) msg = 'Артикль ' + q(u) + ' здесь не нужен.';
  else if (u && t && H_PREP.has(u) && H_PREP.has(t)) msg = 'Нужен другой предлог вместо ' + q(u) + '.';
  else if (!u && t && H_PREP.has(t)) msg = 'Не хватает предлога' + (prev ? ' после ' + q(prev) : '') + '.';
  else if (u && !t && H_PREP.has(u)) msg = 'Лишний предлог: ' + q(u) + '.';
  else if (u && t && sameWord(u, t)) msg = 'Нужна другая форма слова ' + q(u) + ' (время, число или часть речи).';
  else if (u && t) msg = 'Слово ' + q(u) + ' здесь не подходит: нужное начинается на ' + q(t.charAt(0)) + '.';
  else if (t) msg = 'Не хватает слова' + (prev ? ' после ' + q(prev) : ' в начале') + ' (оно начинается на ' + q(t.charAt(0)) + ').';
  else msg = 'Лишнее слово: ' + q(u) + '.';
  if (segs > 1) msg += ' Мест с ошибками: ' + segs + '.';
  return { msg, mask: B.length === 1 || segs > 2 ? mask : '' };
};
T.hintHTML = h => h && (h.msg || h.mask) ? '<div class="hintbox" role="status"><b>Hint.</b> ' + T.esc(h.msg || '') + (h.mask ? ' <span class="mask" lang="en">' + T.esc(h.mask) + '</span>' : '') + '<br><span class="small muted">Попробуй ещё раз — ответ откроется после второй попытки.</span></div>' : '';
/* chunks: is a ready-made phrase ("In my view, ...", "to strike a deal") used in what was said? Its parts must appear in order;
   the first word may change its ending (strike / strikes / striking). */
T.chunkUsed = function (text, phrase) {
  const t = ' ' + T.canon(text) + ' ';
  const parts = String(phrase || '').split(/\.\.\.|…|\//).map(p => T.canon(p).replace(/^(to|a|an|the|sb|sth) /, '').replace(/ (sb|sth|smb|someone|something)( |$)/g, ' ').trim()).filter(Boolean);
  if (!parts.length) return false;
  let pos = 0;
  for (const p of parts) {
    let i = t.indexOf(' ' + p + ' ', pos);
    if (i < 0) {
      const w = p.split(' '), rest = w.slice(1).join(' '), st = w[0].slice(0, Math.max(3, w[0].length - 3));
      const re = new RegExp(' ' + st.replace(/[^a-z0-9']/g, '') + "[a-z']*" + (rest ? ' ' + rest.replace(/[^a-z0-9' ]/g, '') : '') + ' ');
      const m = re.exec(t.slice(pos)); if (!m) return false; i = pos + m.index;
    }
    pos = i + p.length;
  }
  return true;
};
/* the core of a phrase without "..." */
T.chunkCore = s => String(s || '').replace(/\.\.\.|…/g, ' ').replace(/\s+/g, ' ').trim().replace(/[,;:]$/, '');

T.TYPO_RULE = 'Spelling slips that do not make another real word (goverment, teh, recieve, dont) are typos, not mistakes: they never lower the verdict and are not listed as mistakes; list them in "typos" as [["typed", "correct"]]. A different real word (then/than, lose/loose, their/there), a wrong form of a word (go/went, live/lived), a missing or extra word, a wrong article or preposition are mistakes, not typos. Synonyms and simpler words that keep the meaning are correct, not mistakes (start for commence, use for utilise, big for considerable, began for started): never lower the verdict for them; at most mention the stronger word as a tip.';

/* ---------- events ---------- */
const handlers = {};
T.on = (e, f) => { (handlers[e] = handlers[e] || []).push(f); };
T.emit = (e, x) => { (handlers[e] || []).slice().forEach(f => { try { f(x); } catch (err) { console.error(err); } }); };
T.off = (e, f) => { const a = handlers[e]; if (!a) return; const i = a.indexOf(f); if (i >= 0) a.splice(i, 1); };

/* ---------- state ---------- */
const KEY = 'take-the-floor.v1';
const DEFAULTS = { minutes: 30, goal: 'uni', explain: 'ru', expl: 'ru', newPerDay: 8, rate: 0.95, voice: '', accent: 'en-GB', autoCheck: true, autoSpeak: true, onboarded: false, model: 'haiku', aiLimit: 30, theme: '', focus: 'pol', domain: '', hideKeyNote: false };
T.DEFAULTS = DEFAULTS;
function fresh() { return { v: 1, profile: { created: Date.now(), upd: 0, settings: Object.assign({}, DEFAULTS) }, cards: {}, days: {}, attempts: {}, gram: {}, wk: {} }; }
let store = null;
try { store = window.localStorage; store.setItem('ttf-probe', '1'); store.removeItem('ttf-probe'); } catch (e) { store = null; }
T.persistent = !!store;
function load() {
  if (!store) return null;
  try { const raw = store.getItem(KEY); if (!raw) return null; const s = JSON.parse(raw); if (!s || s.v !== 1) return null; return s; } catch (e) { return null; }
}
T.S = load() || fresh();
T.S.profile.settings = Object.assign({}, DEFAULTS, T.S.profile.settings || {});
['cards', 'days', 'attempts', 'gram', 'wk'].forEach(k => { if (!T.S[k] || typeof T.S[k] !== 'object') T.S[k] = {}; });
T.set = () => T.S.profile.settings;
/* v4: plan lengths are 15 / 30 / 45 minutes; old 25 and 40 move up */
T.planMinutes = m => { m = +m || 30; return m === 25 ? 30 : m === 40 ? 45 : m; };
{ const st = T.S.profile.settings; st.minutes = T.planMinutes(st.minutes); }
/* v4: results of today's grammar topics and drills, for «Где пробелы» */
T.logResult = function (kind, id, title, pct, n) {
  const d = T.day(); d.res = (d.res || []).filter(r => !(r.kind === kind && r.id === id));
  d.res.push({ kind, id, title: String(title || '').slice(0, 80), pct, n }); T.touch('days', d.id);
  if (kind === 'grammar' && T.unitGrammarSync) T.unitGrammarSync(id);
};

/* v3 skip: tasks put off with «Не могу слушать» / «Не могу говорить». Item: {id, view, kind:'listen'|'speak', ref, title, ts}.
   ref is the intent for T.start(view, ref); a ref with .hash opens that address instead. No duplicates by id. */
if (!Array.isArray(T.S.deferred)) T.S.deferred = [];
T.S.deferred = T.S.deferred.filter(d => d && typeof d.id === 'string' && d.view);
T.deferred = kind => T.S.deferred.filter(d => !kind || d.kind === kind);
T.isDeferred = id => T.S.deferred.some(d => d.id === id);
T.defer = function (it) {
  if (!it || !it.id || !it.view) return false;
  const id = (it.kind === 'listen' ? 'listen:' : 'speak:') + String(it.id).replace(/^(listen|speak):/, '');
  if (T.isDeferred(id)) return false;
  T.S.deferred.push({ id, view: it.view, kind: it.kind === 'listen' ? 'listen' : 'speak', ref: it.ref || {}, title: String(it.title || '').slice(0, 160), ts: Date.now() });
  T.save(); T.emit('deferred'); return true;
};
T.undefer = function (id) {
  const n = T.S.deferred.length, ids = [id, 'listen:' + id, 'speak:' + id];
  T.S.deferred = T.S.deferred.filter(d => ids.indexOf(d.id) < 0);
  if (T.S.deferred.length !== n) { T.save(); T.emit('deferred'); return true; } return false;
};
T.openDeferred = function (d) {
  if (!d) return;
  if (d.ref && d.ref.hash) { location.hash = '#' + d.ref.hash; return; }
  T.start(d.view, Object.assign({}, d.ref));
};

/* lastRaw = the saved text this window knows. Another tab or window may have written since then: its changes are taken in first */
let saveTimer = null, lastRaw = null;
const readRaw = () => { try { return store ? store.getItem(KEY) : null; } catch (e) { return null; } };
lastRaw = readRaw();
T.save = function () { clearTimeout(saveTimer); saveTimer = setTimeout(T.flush, 250); };
/* write a waiting save now (the app is being closed or hidden) */
T.flush = function () {
  if (saveTimer === null) return;
  clearTimeout(saveTimer); saveTimer = null;
  if (!store) return;
  absorb();
  const put = () => { const raw = JSON.stringify(T.S); store.setItem(KEY, raw); lastRaw = raw; };
  try { put(); } catch (e) { trimAttempts(40); try { put(); } catch (e2) { console.warn('save failed', e2); } }
};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const MERGED = ['cards', 'days', 'attempts', 'gram', 'gramUpd', 'units', 'unitsStarted', 'unitsDone', 'deferred', 'wk', 'wkUpd', 'profile', 'resetAt'];
function absorb() {
  const raw = readRaw(); if (!raw || raw === lastRaw) return false;
  let s, was = {}; try { s = JSON.parse(raw); if (!s || s.v !== 1 || !s.cards) return false; was = JSON.parse(lastRaw || '{}'); } catch (e) { return false; }
  lastRaw = raw;
  if ((s.resetAt || 0) > (T.S.resetAt || 0)) { T.S = s; T.S.deferred = s.deferred || []; return true; }
  if ((s.resetAt || 0) < (T.S.resetAt || 0)) return false;
  mergeState(s);
  /* what the other tab has deleted; what it has changed in the simple fields (the session of the day) */
  ['cards', 'attempts', 'wk', 'units', 'unitsStarted'].forEach(k => Object.keys(was[k] || {}).forEach(id => { if (!own(s[k] || {}, id) && T.S[k]) delete T.S[k][id]; }));
  (was.deferred || []).forEach(d => { if (!(s.deferred || []).some(x => x.id === d.id)) T.S.deferred = T.S.deferred.filter(x => x.id !== d.id); });
  Object.keys(Object.assign({}, was, s)).forEach(k => { if (MERGED.indexOf(k) < 0 && JSON.stringify(s[k]) !== JSON.stringify(was[k])) { if (own(s, k)) T.S[k] = s[k]; else delete T.S[k]; } });
  return true;
}
const absorbNow = () => { if (absorb()) T.emit('state'); };
window.addEventListener('storage', e => { if (e.key === KEY) absorbNow(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') absorbNow(); });
function trimAttempts(keepFull) {
  const list = Object.values(T.S.attempts).sort((a, b) => b.created - a.created);
  list.forEach((a, i) => { if (i >= keepFull && a.fb) { delete a.fb; } if (i >= 300) delete T.S.attempts[a.id]; });
}

/* mark an item changed: saves locally and queues a remote write */
T.touch = function (kind, id) {
  const now = Date.now();
  if (kind === 'profile') T.S.profile.upd = now;
  else if (kind === 'gram') { /* whole gram doc */ T.S.gramUpd = now; }
  else if (kind === 'wk') { /* words you already know: one document */ T.S.wkUpd = now; }
  else { const coll = T.S[kind]; if (coll && coll[id]) coll[id].upd = now; }
  T.save();
  T.sync.queue(kind, id);
  if (kind === 'attempts' && T.unitAttempt) T.unitAttempt(T.S.attempts[id]);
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
let lastAct = 0, pendingSec = 0, pendingStr = {};
T.activity = () => { lastAct = Date.now(); };
['pointerdown', 'keydown', 'input'].forEach(e => window.addEventListener(e, T.activity, { passive: true, capture: true }));
/* v3: Nation's four strands. Practice time is counted per strand (day.c.t_in, t_out, t_lang, t_flu, seconds) from the open section;
   a screen can name its strand itself with T.strandNow (the 4/3/2 sprint lives in Speaking but is fluency). The router clears it. */
T.STRANDS = { in: ['input', 'reading and listening', 'b'], out: ['output', 'speaking and writing', 'r'], lang: ['language', 'words, grammar, mistakes', 'y'], flu: ['fluency', 'the familiar, faster', 'k'] };
T.STRAND_KEYS = ['in', 'out', 'lang', 'flu'];
const VIEW_STRAND = { texts: 'in', shadow: 'flu', speak: 'out', talk: 'out', aitalk: 'out', tutor: 'out', write: 'out', chunks: 'lang', review: 'lang', cards: 'lang', words: 'lang', interpret: 'lang', grammar: 'lang', drills: 'lang', mistakes: 'lang', phrasebook: 'lang' };
T.strandNow = null;
T.strandOf = v => VIEW_STRAND[v] || '';
const curStrand = () => T.strandNow || T.strandOf((location.hash || '').replace(/^#/, '').split(/[^a-z0-9-]/)[0]);
setInterval(() => {
  if (document.visibilityState === 'visible' && Date.now() - lastAct < 75000) { pendingSec += 15; const s = curStrand(); if (s) pendingStr[s] = (pendingStr[s] || 0) + 15; }
  if (pendingSec >= 120) flushTime();
}, 15000);
function flushTime() {
  if (!pendingSec) return; const d = T.day(); d.sec = (d.sec || 0) + pendingSec; pendingSec = 0;
  Object.keys(pendingStr).forEach(s => { d.c['t_' + s] = (d.c['t_' + s] || 0) + pendingStr[s]; }); pendingStr = {};
  T.touch('days', d.id);
}
/* minutes per strand over the last n days (today included) */
T.strandMinutes = function (n) {
  const out = { in: 0, out: 0, lang: 0, flu: 0 };
  for (let i = 0; i < (n || 7); i++) { const x = T.S.days[T.addDays(T.today(), -i)]; if (!x || !x.c) continue; T.STRAND_KEYS.forEach(s => { out[s] += (x.c['t_' + s] || 0); }); }
  T.STRAND_KEYS.forEach(s => { out[s] = Math.round((out[s] + (pendingStr[s] || 0)) / 60); });
  return out;
};
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { flushTime(); T.flush(); } });
window.addEventListener('pagehide', () => { flushTime(); T.flush(); });
T.minutesToday = () => Math.round(((T.day().sec || 0) + pendingSec) / 60);

T.streak = function () {
  let n = 0, d = T.today();
  const active = x => { const y = T.S.days[x]; return y && (Object.values(y.c || {}).some(v => v > 0) || (y.sec || 0) >= 120); };
  if (!active(d)) d = T.addDays(d, -1);
  while (active(d)) { n++; d = T.addDays(d, -1); }
  return n;
};

/* ---------- week topic: one topic per ISO week, from the content that exists ---------- */
const WEEK_TOPICS = [
  { id: 'sanctions', name: 'sanctions', tag: 'eco', re: /sanction|embargo/i },
  { id: 'elections', name: 'elections', tag: 'sys', re: /election|\bvot(e|er|ers|ing)\b|ballot|turnout|referendum|campaign/i },
  { id: 'un', name: 'the UN', tag: 'law', re: /\bUN\b|united nations|security council|\bveto\b|peacekeep/i },
  { id: 'migration', name: 'migration', tag: 'soc', re: /migra|refugee|asylum|immigra/i },
  { id: 'climate', name: 'climate', re: /climate|emission|carbon|global warming|renewable/i },
  { id: 'nuclear', name: 'nuclear weapons', tag: 'thr', re: /nuclear|non-proliferation|arms control|disarm/i },
  { id: 'democracy', name: 'democracy', tag: 'sys', re: /democra|authoritarian|populis|dictator/i },
  { id: 'diplomacy', name: 'diplomacy', tag: 'dip', re: /diplomat|summit|negotiat|treaty|ambassador|soft power/i },
  { id: 'security', name: 'war and security', tag: 'sec', re: /\bwar\b|wars\b|military|\bNATO\b|conflict|terroris|cold war/i },
  { id: 'media', name: 'media and disinformation', re: /disinformation|propaganda|media|fake news|journalis/i },
  { id: 'economy', name: 'trade and economy', tag: 'eco', re: /trade|tariff|inflation|globali[sz]ation|econom/i },
  { id: 'europe', name: 'Europe and the EU', re: /\bEU\b|european union|brexit|\bEurope/i }
];
function topicText(x) {
  if (Array.isArray(x)) return String(x[1] || '');
  return [x.title, x.dek, x.feed, x.prompt, x.motion, x.era, Array.isArray(x.s) ? x.s.join(' ') : ''].filter(Boolean).join(' ');
}
/* does a question, text, long turn, debate or article belong to this topic */
T.onTopic = (topic, x) => !!(topic && x && (topic.re.test(topicText(x)) || (!Array.isArray(x) && x.tag && x.tag === topic.tag && x.s)));
let wtCache = null;
T.weekTopic = function () {
  const wk = (T.dayNum(T.today()) - ((new Date().getDay() + 6) % 7)) / 7; /* Monday of this week; stable within the week */
  if (!wtCache) {
    const pool = [].concat(T.questions || [], T.longTurns || [], T.debates || [], T.modernTexts());
    wtCache = WEEK_TOPICS.filter(t => pool.filter(x => T.onTopic(t, x)).length >= 2);
    if (!wtCache.length) wtCache = WEEK_TOPICS.slice(0, 1);
  }
  return wtCache[((Math.round(wk) % wtCache.length) + wtCache.length) % wtCache.length];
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
T.ivlLabel = (d, full) => d === 0 ? 'now' : d < 30 ? (full ? T.count(d, 'day') : d + ' d') : d < 365 ? Math.round(d / 30) + ' mo' : Math.round(d / 365) + ' y';
T.grade = function (id, g) {
  const c = T.S.cards[id]; if (!c) return;
  const iv = nextIvl(c, g);
  if (g === 1) { c.lapses = (c.lapses || 0) + (c.reps ? 1 : 0); c.reps = 0; c.ease = Math.max(1.3, (c.ease || 2.5) - 0.2); }
  else { c.reps = (c.reps || 0) + 1; if (g === 2) c.ease = Math.max(1.3, c.ease - 0.15); if (g === 4) c.ease = Math.min(3.2, c.ease + 0.15); }
  c.ivl = iv; c.due = T.todayNum() + iv; c.last = Date.now();
  T.touch('cards', id);
  { const d = T.day(); d.c.gn = (d.c.gn || 0) + 1; if (g === 1) d.c.g1 = (d.c.g1 || 0) + 1; T.touch('days', d.id); }
  if (/^my:/.test(id) && T.unitWordsSync) Object.keys(T.S.unitsStarted || {}).forEach(T.unitWordsSync);
};
/* mistake type (from the AI feedback) → grammar topics that train it */
T.GRAM_FOR = { articles: ['art', 'g9ar2'], tenses: ['pp', 'g10pp', 'pres', 'nar'], prepositions: ['prep', 'g10vp', 'g9adp'], 'word order': ['q', 'g10adv'], agreement: ['g9agr'], conditionals: ['cond'], passive: ['pass'], modals: ['mod', 'obl'], 'reported speech': ['rep'], 'relative clauses': ['rel'], questions: ['q', 'g10iq'], countability: ['cnt'], 'gerund/infinitive': ['ger'], linking: ['link', 'g10cau'], comparison: ['cmp', 'g9cmp'], collocation: ['g11col'], 'word formation': ['g11wf'] };
/* how many mistakes of each type in the last `days` days */
T.mistakeTypes = (days) => { const t0 = Date.now() - (days || 14) * 864e5, n = {}; Object.values(T.S.cards).forEach(c => { if (c.deck === 'mistake' && c.data && c.data.type && (c.data.last || 0) >= t0) n[c.data.type] = (n[c.data.type] || 0) + 1; }); return n; };
T.due = (deck) => Object.values(T.S.cards).filter(c => !c.off && c.due <= T.todayNum() && (!deck || c.deck === deck));
T.known = c => c && c.reps >= 2 && c.ivl >= 7;
T.removeCard = id => { if (!T.S.cards[id]) return; delete T.S.cards[id]; T.touch('cards', id); };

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
    /* vv3: the political terms of data/vocab-v3.js, mixed in early (about one per day) */
    vv3: (T.vocab || []).filter(v => /^v3-/.test(v[0])).map(v => 'vo:' + v[0]),
    vpol: (T.vocab || []).filter(v => !/^v3-/.test(v[0]) && T.vocabGroup(v) === 'pol').map(v => 'vo:' + v[0]),
    vgen: (T.vocab || []).filter(v => !/^v3-/.test(v[0]) && T.vocabGroup(v) === 'gen').map(v => 'vo:' + v[0])
  };
  const PAT = {
    pol: ['disc', 'talk', 'vpol', 'vv3', 'media', 'talk', 'vpol', 'vgen'],
    mix: ['talk', 'disc', 'vgen', 'vv3', 'media', 'talk', 'vpol'],
    gen: ['talk', 'vgen', 'talk', 'disc', 'talk', 'vgen', 'vpol', 'media', 'vv3']
  };
  const pat = PAT[T.set().focus] || PAT.pol, pos = { disc: 0, talk: 0, media: 0, vv3: 0, vpol: 0, vgen: 0 }, out = [];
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
T.domainSeg = () => { const cur = T.set().domain || ''; return '<div class="seg dom" role="group" aria-label="Topic">' + [['', 'All topics'], ['pol', 'Politics'], ['gen', 'Daily life']].map(d => '<button type="button" data-dom="' + d[0] + '" aria-pressed="' + (d[0] === cur) + '">' + d[1] + '</button>').join('') + '</div>'; };
/* host: an element holding T.domainSeg(); redraw: called after the setting changes */
T.onDomain = (host, redraw) => host.addEventListener('click', e => { const b = e.target.closest('[data-dom]'); if (!b) return; e.stopPropagation(); T.saveSettings({ domain: b.dataset.dom }); redraw(); });
/* plain percent results: muted below 80, ink from 80 */
T.pctHTML = (pct, cls) => pct == null ? '' : '<span class="pct ' + (pct >= 80 ? 'hi' : 'lo') + (cls ? ' ' + cls : '') + '">' + Math.round(pct) + '%</span>';
/* a text's own result (echo match, quiz): stored with the other results in T.S.gram under r_<id> */
T.setResult = function (key, pct) { const k = 'r_' + String(key).replace(/^own-/, ''), g = T.S.gram[k] || {}; T.S.gram[k] = { best: Math.max(g.best || 0, Math.round(pct)), pct: Math.round(pct), last: Date.now(), n: (g.n || 0) + 1 }; T.touch('gram'); };
T.getResult = key => { const g = (T.S.gram || {})['r_' + String(key).replace(/^own-/, '')]; return g && g.n ? g.best : null; };
/* exercise first, settings second: the task fills #run at once; the settings sit behind one muted line ("politics · b1 · change").
   o: {title, top (html under the poster), line, body (html), open, onToggle(open)}. Returns {host, body, setLine(text), setOpen(bool)} */
T.root = m => (m && m.id === 'run' && m.closest('main')) || m;
T.domName = d => d === 'pol' ? 'Politics' : d === 'gen' ? 'Daily life' : 'All topics';
T.setupShell = function (main, o) {
  const hero = T.hero({ title: o.title });
  main.innerHTML = '<div class="shell' + (/ full /.test(hero) ? ' tab' : '') + '">' + hero + (o.top || '') +
    '<div class="setbar"><button type="button" class="setline" aria-controls="setbody"><span class="sl-t"></span><u></u></button></div>' +
    '<div class="setbody" id="setbody">' + (o.body || '') + '</div><div id="run"></div></div>';
  const btn = main.querySelector('.setline'), body = main.querySelector('#setbody'), u = btn.querySelector('u');
  const api = {
    host: main.querySelector('#run'), body,
    setLine(t) { btn.querySelector('.sl-t').textContent = T.label(t); },
    setOpen(v, quiet) { body.hidden = !v; btn.setAttribute('aria-expanded', String(!!v)); u.textContent = v ? 'Done' : 'Change'; if (!quiet && o.onToggle) o.onToggle(!!v); }
  };
  btn.addEventListener('click', () => { const go = T.flow(main.firstChild, { out: body.hidden ? null : body }); api.setOpen(body.hidden); go(); });
  api.setLine(o.line || ''); api.setOpen(!!o.open, true);
  return api;
};
T.introduceNew = function () {
  const d = T.day(); const limit = +T.set().newPerDay || 8;
  let room = limit - (d.intro || 0); if (room <= 0) return 0;
  let added = 0;
  for (const id of T.wordOrder()) { if (room <= 0) break; if (!T.S.cards[id]) { T.ensureCard(id, id.slice(0, 2) === 'ph' ? 'phrase' : 'vocab'); room--; added++; } }
  if (added) { d.intro = (d.intro || 0) + added; T.touch('days', d.id); }
  return added;
};
T.newLeftToday = () => Math.max(0, (+T.set().newPerDay || 8) - (T.day().intro || 0));
/* how many cards today's review holds: the plan, the menu, the dictionary and the review itself all show this one number.
   A big backlog is cut to 40 a day (60 on long days), the rest waits for tomorrow; what has been reviewed today counts */
T.reviewCap = () => T.planMinutes(T.set().minutes) >= 45 ? 60 : 40;
T.reviewToday = () => {
  const t0 = new Date().setHours(0, 0, 0, 0), seen = Object.values(T.S.cards).filter(x => (x.last || 0) >= t0 && (x.created || 0) < t0).length, room = T.newLeftToday();
  return Math.min(T.due().length + (room ? Math.min(room, T.wordOrder().filter(id => !T.S.cards[id]).length) : 0), Math.max(0, T.reviewCap() - seen));
};

/* user-made cards: mistakes and saved phrases */
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
/* Mistakes: one card per mistake (wrong -> right). Where it was made, how many times, first and last time.
   The same mistake again comes back to review today, so it does not settle in. */
T.addMistake = function (wrong, right, why, type, ctx, src) {
  if (!wrong || !right || T.check(wrong, [right]).ok) return null; /* same text, or typos only: not a mistake */
  const id = 'mi:' + hash(T.canon(wrong) + '>' + T.canon(right)), now = Date.now(), had = !!T.S.cards[id];
  src = String(src || (location.hash || '').replace(/^#/, '').split(/[?/]/)[0] || '').slice(0, 20);
  const c = T.ensureCard(id, 'mistake', { wrong: String(wrong).slice(0, 400), right: String(right).slice(0, 400), why: String(why || '').slice(0, 300), type: String(type || 'other').slice(0, 30), ctx: String(ctx || '').slice(0, 300), src, n: 1, first: now, last: now, dd: T.today(), dn: 1 });
  if (had) {
    const d = c.data = Object.assign({}, c.data);
    d.n = (d.n || 1) + 1; d.last = now; { const td = T.today(); d.dn = d.dd === td ? (d.dn || 1) + 1 : 1; d.dd = td; } if (why) d.why = String(why).slice(0, 300); if (src && !d.src) d.src = src;
    if (c.reps || c.due > T.todayNum()) c.lapses = (c.lapses || 0) + 1;
    c.due = T.todayNum(); c.ivl = 0; c.reps = 0; c.off = false;
    T.touch('cards', id);
  }
  return c;
};
T.addPhrase = function (en, ru) {
  if (!en) return null;
  const id = 'my:' + hash(T.canon(en));
  return T.ensureCard(id, 'mine', { en: String(en).slice(0, 200), ru: String(ru || '').slice(0, 200) });
};

/* ---------- v4.2 units (data/units.js): 36 units, B1 → C1 ----------
   T.S.units[id] = {g, w, s, t} in percent: grammar, words, speaking, final task (best result per part; synced together with the grammar).
   A unit is done when all four parts are there, each at least UNIT_MIN, and their average reaches TTF.masteryPct.
   T.S.unitsDone keeps the units that were closed under the first rule (the average of the parts that had a result). */
T.phraseCardId = en => 'my:' + hash(T.canon(en));
const LVL = ['B1', 'B2', 'C1'];
T.startLevel = () => { const o = String((T.set().levelTest || {}).o || '').toUpperCase(), m = o.match(/[ABC][12]/); return m && LVL.indexOf(m[0]) >= 0 ? m[0] : m && m[0] === 'C2' ? 'C1' : 'B1'; };
T.unitById = id => (T.units || []).find(u => u.id === id);
T.unitGrammar = u => u.grammar.concat((u.todo || []).filter(g => T.topicById && T.topicById[g]));
const UNIT_PARTS = ['g', 'w', 's', 't'], UNIT_MIN = 60;
function oldDone() {
  if (T.S.unitsDone) return T.S.unitsDone;
  const done = T.S.unitsDone = {};
  Object.keys(T.S.units || {}).forEach(id => { const r = T.S.units[id], v = UNIT_PARTS.map(k => r[k]).filter(x => typeof x === 'number'); if (v.length && v.reduce((a, b) => a + b, 0) / v.length >= (T.masteryPct || 80)) done[id] = 1; });
  return done;
}
const saveUnits = () => { T.save(); T.sync.queue('gram'); };
T.unitPct = id => {
  const r = (T.S.units || {})[id]; if (!r || !UNIT_PARTS.some(k => typeof r[k] === 'number')) return null;
  return Math.round(UNIT_PARTS.reduce((a, k) => a + (r[k] || 0), 0) / UNIT_PARTS.length);
};
T.unitDone = id => {
  if (oldDone()[id]) return true;
  const r = (T.S.units || {})[id];
  return !!r && UNIT_PARTS.every(k => (r[k] || 0) >= UNIT_MIN) && T.unitPct(id) >= (T.masteryPct || 80);
};
/* the first unit: from the level test; "B1+" starts half way through the level */
T.startUnitIndex = () => {
  const us = T.units || [], lv = T.startLevel(), list = us.filter(u => u.level === lv), plus = String((T.set().levelTest || {}).o || '').toUpperCase() === lv + '+';
  return list.length ? us.indexOf(list[plus ? Math.floor(list.length / 2) : 0]) : 0;
};
T.unit = () => {
  const us = T.units || [], i0 = T.startUnitIndex();
  return us.find((u, i) => i >= i0 && !T.unitDone(u.id)) || us[us.length - 1] || null;
};
T.unitNum = u => String((T.units || []).indexOf(u) + 1).padStart(2, '0');
T.setUnitPart = (id, part, pct) => {
  if (!T.unitById(id) || typeof pct !== 'number' || isNaN(pct)) return;
  const all = T.S.units || (T.S.units = {}), r = all[id] || (all[id] = {});
  oldDone(); const v = Math.max(r[part] || 0, Math.round(pct)); if (r[part] === v) return; r[part] = v; saveUnits();
};
/* ---- speaking questions and the final task of a unit (u.qs and u.task, data/units-more.js) ----
   Attempt ids: unit-u01 (the first question), unit-u01-q2 … q5, unit-u01-t (the task). */
const uKey = task => { const m = /^unit-(u\d+)(?:-(q\d|t))?$/.exec(task || ''); return m ? [m[1], m[2] || 'q1'] : null; };
/* half of the score is the length of the answer (about 60 words a minute), half is the AI mean; without AI the length alone gives up to 80 */
function unitScore(u, key, a) {
  const q = key === 't' ? u.task : (u.qs || [])[key.slice(1) - 1] || {}, need = q.type === 'interpret' ? T.words(q.a) * 0.8 : q.words ? q.words[0] : q.limit || 60;
  const len = Math.min(1, (a.words || 0) / Math.max(1, need)), sv = Object.keys(a.scores || {}).map(k => a.scores[k]).filter(v => typeof v === 'number');
  return Math.round(sv.length ? len * 50 + sv.reduce((x, y) => x + y, 0) / sv.length * 5 : len * 80);
}
/* one record per question: n tries, best = the best earlier attempt, id and v = the latest one (its score is replaced when the AI answers) */
T.unitAttempt = a => {
  const k = a && uKey(a.task), u = k && T.unitById(k[0]); if (!u) return;
  oldDone();
  const all = T.S.units || (T.S.units = {}), r = all[u.id] || (all[u.id] = {}), qs = r.q || (r.q = {}), x = qs[k[1]] || (qs[k[1]] = { n: 0, best: 0 });
  if (r.s0 == null) r.s0 = r.s || 0;
  if (x.id !== a.id) { x.best = Math.max(x.best, x.v || 0); x.id = a.id; if (!a.rep) x.n++; }
  x.v = unitScore(u, k[1], a);
  const val = y => Math.max(y.best || 0, y.v || 0);
  if (k[1] === 't') r.t = val(x);
  else { const v = Object.keys(qs).filter(y => y !== 't').map(y => val(qs[y])).sort((p, q) => q - p); r.s = Math.max(r.s0, Math.round(((v[0] || 0) + (v[1] || 0)) / 2)); }
  saveUnits();
};
T.unitTries = (id, key) => ((((T.S.units || {})[id] || {}).q || {})[key] || {}).n || 0;
/* the next question: the one answered least, in order, so the first comes back after all five for a comparison */
T.unitQuestion = u => {
  const n = u.qs.map((q, i) => T.unitTries(u.id, 'q' + (i + 1))), i = n.indexOf(Math.min(...n)), q = u.qs[i];
  return { kind: q.limit >= 90 ? 'long' : 'q', id: 'unit-' + u.id + (i ? '-q' + (i + 1) : ''), unit: u.id, label: 'Unit ' + Number(T.unitNum(u)) + ' · question ' + (i + 1) + ' of ' + u.qs.length, prompt: q.q, limit: q.limit, prep: 30, ielts: !!q.ielts };
};
T.unitTask = u => {
  const t = u.task, o = { id: 'unit-' + u.id + '-t', label: 'Unit ' + Number(T.unitNum(u)) + ' · task', prompt: t.prompt, points: t.points, model: t.a };
  return t.type === 'write' ? Object.assign(o, { kind: 'para', words: t.words }) : Object.assign(o, { kind: t.limit >= 90 ? 'long' : 'q', limit: t.limit, prep: 45, interpret: t.type === 'interpret' });
};
T.startUnitTask = u => T.start(u.task.type === 'write' ? 'write' : 'speak', { task: T.unitTask(u) });
/* grammar part: mean of the best result of every topic of the unit (a topic not tried yet counts as 0) */
T.unitGrammarSync = topicId => (T.units || []).forEach(u => {
  const ids = T.unitGrammar(u); if (ids.indexOf(topicId) < 0) return;
  const g = ids.reduce((a, id) => a + (((T.S.gram || {})[id] || {}).best || 0), 0) / ids.length; T.setUnitPart(u.id, 'g', g);
});
/* words part: share of the unit's words whose card has settled (interval of 3 days or more) */
T.unitWordsSync = id => {
  const u = T.unitById(id); if (!u) return;
  const k = u.words.filter(w => { const c = T.S.cards[T.phraseCardId(w[0])]; return c && (c.ivl || 0) >= 3; }).length; T.setUnitPart(id, 'w', k / u.words.length * 100);
};
/* the unit starts: its words go into the cards deck once (the same card id as «my phrases», so no duplicates) */
T.startUnit = id => {
  /* a unit's words enter the deck 8 a day, so day one is not 16 new cards */
  const u = T.unitById(id); if (!u) return 0; let n = 0;
  const st = T.S.unitsStarted || (T.S.unitsStarted = {});
  const day = T.today ? T.today() : new Date().toISOString().slice(0, 10);
  let rec = st[id]; if (typeof rec === 'number') rec = { t: rec, i: u.words.length, d: day };
  rec = rec || { t: Date.now(), i: 0, d: '' };
  if (rec.i >= u.words.length || rec.d === day) { st[id] = rec; return 0; }
  u.words.slice(rec.i, rec.i + 8).forEach(w => { if (!T.S.cards[T.phraseCardId(w[0])]) { T.addPhrase(w[0], w[1]); n++; } });
  rec.i = Math.min(u.words.length, rec.i + 8); rec.d = day; st[id] = rec;
  saveUnits(); return n;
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
   Windows) it works on its own and js/api.js supplies a free model (Groq / OpenRouter) through the person's free key;
   js/api.js also replaces T.modelName and T.aiError outside Claude. */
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
    daily_limit: 'Дневной лимит запросов к Claude исчерпан: ' + T.aiLimit() + ' в день. Он обновится завтра, а изменить его можно на странице Claude (меню ☰ → Claude).',
    not_granted: 'Нет разрешения: приложение не может обращаться к Claude. Разрешение можно включить в меню артефакта (Permissions).',
    sampling_disabled: 'Claude недоступен для этого аккаунта.',
    rate_limited: (e && e.reason === 'usage_limit') ? 'Достигнут лимит использования Claude. Попробуй позже.' : 'Слишком много запросов подряд. Подожди немного и повтори.',
    session_expired: 'Нужно заново войти в Claude.',
    refused: 'Claude не стал отвечать на этот текст. Измени формулировку.',
    invalid_json: 'Ответ пришёл в неожиданном формате. Нажми «Повторить».',
    empty_completion: 'Пустой ответ. Попробуй сократить текст.',
    prompt_too_large: 'Слишком длинный текст. Сократи его.',
    cancelled: 'Остановлено.',
    unavailable: 'Проверка через Claude здесь недоступна: открой приложение в Claude (claude.ai или приложение Claude).',
    no_key: 'Claude в установленном приложении работает по твоему ключу API: подключи его на странице Claude (меню ☰ → Claude), это займёт минут пять.',
    bad_key: 'Ключ API не подошёл. Скопируй его из Claude Console заново и целиком: он начинается с sk-ant-.',
    forbidden: 'Ключ API не даёт доступа к этой модели. Проверь настройки ключа в Claude Console.',
    model_unavailable: 'Модель недоступна для этого ключа. Выбери Haiku 5.5 на странице Claude.',
    billing: 'На счёте Claude API закончились средства. Пополни баланс в Claude Console (Billing).',
    spend_limit: 'Достигнут месячный лимит расходов Claude API. Его можно изменить в Claude Console или дождаться следующего месяца.',
    api_rate_limited: 'Слишком много запросов к API подряд. Подожди минуту и повтори.',
    overloaded: 'Claude сейчас перегружен. Повтори через минуту.',
    network: 'Нет связи с Claude. Проверь интернет и повтори.',
    sdk_load: 'Не удалось загрузить модуль Claude. Проверь интернет и повтори.',
    bad_request: 'Claude не принял запрос' + (e && e.message ? ': ' + String(e.message).slice(0, 160) : '.')
  })[code] || 'Сбой связи с Claude. Нажми «Повторить».';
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
  /* iPhone plays everything else quietly while the microphone is open */
  if (T.speech && !T.inClaude) T.speech.coolMic();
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
      /* inside Claude a refusal is final for the session; the app's own engine can always try again */
      if (T.inClaude && e.reason === 'not_granted') T.dict.denied = true;
      if (T.inClaude && e.reason === 'unavailable') T.dict.unavailable = true;
      if (dictTarget && dictTarget.state) dictTarget.state(e.state, e.reason);
      T.emit('dict', e);
    });
  } catch (e) { console.warn(e); }
}
T.canDictate = () => !!T.cap.dictation && !T.dict.denied && !T.dict.unavailable;
/* must be called straight from a click */
T.dictToggle = function (target) {
  const d = T.cap.dictation; if (!d) return;
  if (d.active()) {
    if (dictTarget === target) { d.stop().catch(() => {}); return; }
    /* the app's own engine: another field is still listening, so finish it first; the next tap starts here */
    if (!T.inClaude) { d.stop().catch(() => {}); return; }
  }
  T.stopSpeak();
  const prev = dictTarget; dictTarget = target;
  /* recordings that could not be recognised yet belong to the field they were made for */
  const keep = prev === target && !!target.keeps;
  if (prev && prev !== target && prev.state) prev.state('idle', 'switched');
  d.start({ language: 'en', keep }).catch(e => {
    const c = e && e.code;
    if (T.inClaude && c === 'not_granted') T.dict.denied = true;
    if (T.inClaude && c === 'unavailable') T.dict.unavailable = true;
    if (target.error) target.error(c);
    T.emit('dict', { state: 'idle', reason: c });
    if (c === 'need_model' && T.sttSetup) T.sttSetup();
  });
};
/* recognise the kept recording again, for the same field */
T.dictRetry = target => { const d = T.cap.dictation; if (d && d.retry && !d.active() && dictTarget === target) d.retry().catch(() => {}); };
T.dictKept = target => dictTarget === target && !T.inClaude && !!T.speech && T.speech.pending();
T.dictStop = function () { const d = T.cap.dictation; if (d && d.active()) return d.stop().catch(() => {}); return Promise.resolve(); };
T.dictActiveFor = t => !!T.cap.dictation && T.cap.dictation.active() && dictTarget === t;

/* ---------- sync with the Claude database (progress on every device) ---------- */
T.sync = (function () {
  const S = { state: 'off', ready: false, base: '', note: '' };
  let db = null, refs = null; const q = new Map(); let busy = false;
  const docPath = (kind, id) => kind === 'profile' ? 'profile' : kind === 'gram' ? 'gram' : kind === 'wk' ? 'known' : kind + '/' + id;
  function refFor(kind, id) {
    if (kind === 'profile') return refs.profile;
    if (kind === 'gram') return refs.gram;
    if (kind === 'wk') return refs.known;
    return refs.root.collection(kind).doc(String(id).replace(/[^A-Za-z0-9_.~:@+-]/g, '-'));
  }
  function bodyFor(kind, id) {
    if (kind === 'profile') return { settings: T.S.profile.settings, created: T.S.profile.created, upd: T.S.profile.upd || 0 };
    if (kind === 'gram') return { topics: T.S.gram, units: T.S.units || {}, started: T.S.unitsStarted || {}, done: T.S.unitsDone || {}, reset: T.S.resetAt || 0, upd: T.S.gramUpd || 0 };
    if (kind === 'wk') return { words: Object.keys(T.S.wk || {}), upd: T.S.wkUpd || 0 };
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
    const [p, g, cs, ds, as, kw] = await Promise.all([refs.profile.get(), refs.gram.get(), refs.root.collection('cards').get(), refs.root.collection('days').get(), refs.root.collection('attempts').orderBy('created', 'desc').limit(120).get(), refs.known.get()]);
    const cached = [p, g, cs, ds, as].some(x => x.metadata && x.metadata.fromCache);
    const push = [];
    if (p.exists) { const r = p.data(); if (newer(r, T.S.profile)) { T.S.profile.settings = Object.assign({}, DEFAULTS, r.settings || {}); T.S.profile.upd = r.upd; if (r.created) T.S.profile.created = Math.min(r.created, T.S.profile.created || r.created); } else if (newer(T.S.profile, r)) push.push(['profile']); }
    else if (T.S.profile.upd) push.push(['profile']);
    /* grammar and units: both devices are joined topic by topic; after a reset on another device the older progress here goes too */
    if (g.exists) {
      const r = g.data() || {};
      if ((r.reset || 0) > (T.S.resetAt || 0)) dropBefore(r.reset);
      if ((r.reset || 0) >= (T.S.resetAt || 0)) mergeGram({ gram: r.topics, gramUpd: r.upd, units: r.units, unitsStarted: r.started, unitsDone: r.done });
      const mine = bodyFor('gram'); if (['topics', 'units', 'started', 'done', 'reset'].some(k => canon(mine[k]) !== canon(r[k] || (k === 'reset' ? 0 : {})))) push.push(['gram']);
    } else if (T.S.gramUpd || Object.keys(T.S.units || {}).length) push.push(['gram']);
    /* known words only grow on each device, so both sides are joined */
    if (kw.exists) { const r = kw.data() || {}; const loc = T.S.wk || (T.S.wk = {}); let extra = false; (r.words || []).forEach(w => { loc[w] = 1; }); const rs = new Set(r.words || []); Object.keys(loc).forEach(w => { if (!rs.has(w)) extra = true; }); T.S.wkUpd = Math.max(T.S.wkUpd || 0, r.upd || 0); if (extra) push.push(['wk']); }
    else if (Object.keys(T.S.wk || {}).length) push.push(['wk']);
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
    if (!uid) { S.state = 'off'; S.note = 'Войди в Claude, чтобы прогресс сохранялся на всех устройствах.'; T.emit('sync'); return; }
    S.base = 'data/users/' + uid; S.state = 'connecting'; T.emit('sync');
    try {
      const root = db.doc(S.base + '/profile');
      refs = { profile: root, root, gram: db.doc(S.base + '/gram'), known: db.doc(S.base + '/known') };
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
  T.S.deferred = Array.isArray(s.deferred) ? s.deferred.filter(d => d && typeof d.id === 'string' && d.view) : [];
  T.S.profile.upd = now; T.S.gramUpd = now; T.S.wk = T.S.wk || {}; T.S.wkUpd = now;
  ['cards', 'days', 'attempts'].forEach(k => Object.values(T.S[k] || {}).forEach(x => { x.upd = now; }));
  T.save();
  if (T.sync.ready) { T.sync.queue('profile'); T.sync.queue('gram'); T.sync.queue('wk'); ['cards', 'days', 'attempts'].forEach(k => Object.keys(T.S[k]).forEach(id => T.sync.queue(k, id))); }
  T.emit('state');
};
/* the same object with the keys in one order, for comparing */
const canon = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, i) => { o[i] = v[i]; return o; }, {}) : v);
/* "reset progress": everything here that is older than the reset goes; a mark tells the other tabs and devices */
function dropBefore(ts) {
  ['cards', 'days', 'attempts'].forEach(k => Object.keys(T.S[k]).forEach(id => { if ((T.S[k][id].upd || 0) <= ts) delete T.S[k][id]; }));
  Object.assign(T.S, { gram: {}, gramUpd: 0, units: {}, unitsStarted: {}, unitsDone: {}, wk: {}, wkUpd: 0, deferred: [], resetAt: ts });
  delete T.S.session; delete T.S.lastSession;
}
T.resetAll = function () {
  const ids = {}; ['cards', 'days', 'attempts'].forEach(k => { ids[k] = Object.keys(T.S[k]); });
  dropBefore(Infinity); T.S.resetAt = Date.now();
  Object.keys(ids).forEach(k => ids[k].forEach(id => T.sync.queue(k, id)));
  T.touch('gram'); T.touch('wk');
  T.S.profile.settings = Object.assign({}, DEFAULTS); T.touch('profile'); T.emit('deferred');
};
/* grammar topics and units of two devices: the best result of each, the later date, nothing is lost */
const maxOf = (a, b, keys) => keys.reduce((o, k) => { if (typeof a[k] === 'number' || typeof b[k] === 'number') o[k] = Math.max(a[k] || 0, b[k] || 0); return o; }, {});
function mergeGram(s) {
  const each = (from, to, f) => Object.keys(from || {}).forEach(id => { to[id] = own(to, id) ? f(to[id], from[id]) : JSON.parse(JSON.stringify(from[id])); });
  each(s.gram, T.S.gram, (l, r) => Object.assign({}, (r.last || 0) > (l.last || 0) ? Object.assign({}, l, r) : Object.assign({}, r, l), maxOf(l, r, ['best', 'lv', 'n', 'last'])));
  T.S.gramUpd = Math.max(T.S.gramUpd || 0, s.gramUpd || 0);
  if (s.unitsDone || s.units) oldDone();
  each(s.units, T.S.units || (T.S.units = {}), (l, r) => {
    const m = Object.assign({}, r, l, maxOf(l, r, ['g', 'w', 's', 't', 's0']));
    if (l.q || r.q) { m.q = Object.assign({}, l.q); each(r.q, m.q, (x, y) => { const z = (y.n || 0) > (x.n || 0) ? y : x, o = z === y ? x : y; return Object.assign({}, z, { best: Math.max(x.best || 0, y.best || 0, z.id === o.id ? 0 : o.v || 0) }); }); }
    return m;
  });
  each(s.unitsStarted, T.S.unitsStarted || (T.S.unitsStarted = {}), (l, r) => typeof l === 'number' ? l : typeof r === 'number' ? r : { t: Math.min(l.t || r.t, r.t || l.t), i: Math.max(l.i || 0, r.i || 0), d: String(l.d || '') > String(r.d || '') ? l.d : r.d });
  each(s.unitsDone, T.S.unitsDone || (T.S.unitsDone = {}), () => 1);
}
/* merge a copy from another device item by item: the newer card wins, day counters take the maximum,
   history is combined. Used to move progress between the iPhone and the computer without losing either side. */
T.mergeData = function (txt) {
  const s = JSON.parse(txt); if (!s || s.v !== 1 || !s.cards) throw new Error('bad');
  const n = mergeState(s, (k, id) => T.sync.queue(k, id));
  trimAttempts(80); T.save(); T.emit('state'); T.emit('deferred');
  return n;
};
function mergeState(s, changed) {
  const newer = (a, b) => (a && a.upd || 0) > (b && b.upd || 0), queue = changed || (() => {});
  let n = 0;
  ['cards', 'attempts'].forEach(k => Object.keys(s[k] || {}).forEach(id => {
    const r = s[k][id], l = T.S[k][id];
    if (r && (!l || newer(r, l))) { T.S[k][id] = r; n++; queue(k, id); }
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
    n++; queue('days', id);
  });
  if (s.profile && newer(s.profile, T.S.profile)) { T.S.profile.settings = Object.assign({}, DEFAULTS, s.profile.settings || {}); T.S.profile.upd = s.profile.upd; queue('profile'); }
  if (s.profile && s.profile.created) T.S.profile.created = Math.min(T.S.profile.created || s.profile.created, s.profile.created);
  mergeGram(s); queue('gram');
  (Array.isArray(s.deferred) ? s.deferred : []).forEach(d => { if (d && typeof d.id === 'string' && d.view && !T.isDeferred(d.id)) T.S.deferred.push(d); });
  if (s.wk) { const loc = T.S.wk || (T.S.wk = {}); let add = 0; Object.keys(s.wk).forEach(w => { if (!loc[w]) { loc[w] = 1; add++; } }); if (add) { n += add; T.S.wkUpd = Date.now(); queue('wk'); } }
  return n;
}

/* lookups */
T.phraseById = {}; (T.phrases || []).forEach(p => { T.phraseById[p[0]] = p; });
T.vocabById = {}; (T.vocab || []).forEach(v => { T.vocabById[v[0]] = v; });
T.sentenceById = {}; (T.sentences || []).forEach(s => { T.sentenceById[s[0]] = s; });
T.topicById = {}; (T.grammar || []).forEach(g => { T.topicById[g.id] = g; });
T.textById = {}; (T.texts || []).forEach(t => { T.textById[t.id] = t; });
/* texts about past events carry hist:1: kept for lookups and grammar examples, hidden from lists and picks */
T.modernTexts = () => (T.texts || []).filter(t => !t.hist);
})();
