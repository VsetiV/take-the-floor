/* Texts: a short article every day from open-licence sources (about five minutes of reading), a research abstract,
   the archive of recent articles and the app's own short texts.
   In the reader: tap a word for its translation, listen to the text, learn its new words and take a short check (no retelling).
   Fresh articles come from articles/index.json, which a daily job on the site updates (tools/fetch-articles.ps1);
   offline and inside Claude the bundled set in data/articles.js is used. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;

/* ---------- the library ---------- */
let lib = null, libAt = 0, snapP = null;
const full = {};
function loadSnap() {
  if (TTF.articleSnap) return Promise.resolve();
  if (!snapP) snapP = new Promise(res => { const s = document.createElement('script'); s.src = 'data/articles.js'; s.onload = s.onerror = () => res(); document.head.appendChild(s); });
  return snapP;
}
async function loadLib(force) {
  if (lib && !force && Date.now() - libAt < 20 * 60e3) return lib;
  let got = null;
  try {
    const r = await fetch('articles/index.json', { cache: 'no-cache' });
    if (r.ok) { const j = await r.json(); if (j && Array.isArray(j.items) && j.items.length) got = j; }
  } catch (e) { /* offline, or inside Claude */ }
  if (!got) {
    await loadSnap();
    const s = TTF.articleSnap;
    if (s) got = { updated: s.updated, days: s.days || {}, items: s.items.map(x => { full[x.id] = x; const m = Object.assign({}, x); delete m.html; return m; }), snap: true };
  }
  lib = got || { items: [], days: {}, none: true }; libAt = Date.now();
  return lib;
}
async function getArticle(id) {
  if (full[id]) return full[id];
  try { const r = await fetch('articles/a/' + encodeURIComponent(id) + '.json'); if (r.ok) { const j = await r.json(); if (j && j.html) return (full[id] = j); } } catch (e) { /* fall back */ }
  await loadSnap();
  const s = ((TTF.articleSnap || {}).items || []).find(x => x.id === id);
  return s ? (full[id] = s) : null;
}
T.loadReading = loadLib;
T.getArticle = getArticle;

/* ---------- reading state (synced with the settings) ---------- */
const readSet = () => { const r = T.set().readArts; return Array.isArray(r) ? r : []; };
const isRead = id => readSet().indexOf(id) >= 0;
function markRead(it) {
  if (isRead(it.id)) return false;
  T.saveSettings({ readArts: [it.id].concat(readSet()).slice(0, 300) });
  T.log('read'); if (it.words) T.log('rwords', it.words);
  return true;
}
const minutes = w => Math.max(1, Math.round((w || 0) / 170));
const fmtDay = s => { const p = String(s || '').split('-'); return p.length === 3 ? (+p[2]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+p[1] - 1] : ''; };

/* the reading of the day: the article whose share of known words is >= 80% (closest to ~90%, this week's topic first);
   chosen once a day by T.pickReading (async: it needs the full texts), T.readingOfDay only reads the saved choice */
const KNOWN_MIN = 0.8, KNOWN_BEST = 0.9;
function plainText(html) { return String(html || '').replace(/<[^>]+>/g, ' ').replace(/&#?\w+;/g, ' '); }
/* share of known words in running text: words in T.S.wk, words with cards and the first 2000 NGSL words; names are skipped */
const FUNC = {}; ('the a an of in on at to for from by with without about into over under between through during against among and or but nor so yet if than that which who whom whose what when where why how while because although though as is are was were be been being am do does did done have has had having will would can could shall should may might must not no yes it its he him his she her they them their we us our you your i me my this these those there here then also very too just only more most much many some any all each both other another such own same up down out off again once now new one two three first second last s t d ll re ve m don didn doesn isn wasn aren weren hasn haven hadn won wouldn couldn shouldn').split(' ').forEach(w => { FUNC[w] = 1; });
T.knownShare = function (text) {
  const toks = String(text).match(/[A-Za-z][A-Za-z'’-]*/g) || [], lower = {}, memo = {};
  toks.forEach(t => { if (/^[a-z]/.test(t)) lower[t] = 1; });
  let n = 0, k = 0;
  toks.forEach(tok => {
    if (/^[A-Z]/.test(tok) && !lower[tok.toLowerCase()]) return;
    n++;
    const key = tok.toLowerCase(); let ok = memo[key];
    if (ok === undefined && FUNC[key]) ok = memo[key] = true;
    if (ok === undefined) { const w = T.lookupWord(tok); ok = memo[key] = !!(w && ((T.S.wk || {})[w[0]] || T.S.cards['wd:' + w[0]] || (w[3] === 'ngsl' && w[4] <= 2000))); }
    if (ok) k++;
  });
  return n ? k / n : 0;
};
T.readingOfDay = function (L) {
  L = L || lib; if (!L || !L.items.length) return {};
  const byId = id => L.items.find(x => x.id === id), d = (L.days || {})[T.today()];
  const saved = T.set().artDay || {}, sv = saved.d === T.today() ? saved : {};
  let a = sv.lv && byId(sv.a), r = (d && byId(d.r)) || byId(sv.r);
  if (!a || !r) {
    const fresh = (kind, best) => L.items.filter(x => (kind === 'abstract') === (x.kind === 'abstract') && !isRead(x.id)).sort((x, y) => String(y.date).localeCompare(String(x.date)) || Math.abs(x.words - best) - Math.abs(y.words - best))[0];
    a = a || byId(sv.a) || (d && byId(d.a)) || fresh('article', 950) || L.items.find(x => x.kind !== 'abstract');
    r = r || fresh('abstract', 200) || L.items.find(x => x.kind === 'abstract');
  }
  return { a, r, pct: sv.lv && sv.a === (a && a.id) ? sv.pct : null };
};
/* the best unread article by the 80% rule (closest to ~90% known, this week's topic first); `exclude` = ids to skip */
/* world politics and society first, then the rest; sport, celebrities and one town's news last */
const TOPIC_UP = /\b(UN|EU|NATO|BRICS|G7|G20|IMF|WTO|COP\d*|united nations|world|global|international|diploma\w+|treat(?:y|ies)|summit|sanctions?|war|peace|ceasefire|refugees?|migra\w+|democra\w+|elections?|climate|inequalit\w+|poverty|human rights|geopolitic\w*|foreign policy|trade|nuclear|protests?|society|societies|gender|education|ai|artificial intelligence|china|russia|india|africa|europe|asia|middle east|latin america)\b/gi;
const TOPIC_DOWN = /\b(cricket|football|rugby|soccer|tennis|golf|ashes|olympi\w+|sports?|celebrit\w+|pop star|tv series|royal family|recipe|gardening|hollywood|stadium)\b/i;
const TOPIC_LOCAL = /\b(council|councillors?|mayor|county|borough|roads?|by-?election|premier|queensland|victoria|ontario|alberta|quebec|holyrood|senedd)\b/i;
T.worldTopic = x => {
  const t = [x.title, x.dek, x.feed].filter(Boolean).join(' '), up = new Set((t.match(TOPIC_UP) || []).map(w => w.toLowerCase())).size;
  return Math.min(3, up) - (TOPIC_LOCAL.test(t) ? 1 : 0) - (TOPIC_DOWN.test(t) ? 3 : 0);
};
async function bestArticle(L, exclude) {
  const topic = T.weekTopic ? T.weekTopic() : null;
  const cands = L.items.filter(x => x.kind !== 'abstract' && !isRead(x.id) && exclude.indexOf(x.id) < 0).sort((x, y) => String(y.date).localeCompare(String(x.date))).slice(0, 16);
  const full = (await Promise.all(cands.map(x => getArticle(x.id).catch(() => null)))).filter(Boolean);
  const sc = full.map(x => ({ it: x, p: T.knownShare(x.title + '. ' + plainText(x.html)), on: !!(topic && T.onTopic(topic, x)) }));
  const ok = sc.filter(x => x.p >= KNOWN_MIN), dist = x => Math.abs(x.p - KNOWN_BEST);
  const top = Math.max(...ok.map(x => T.worldTopic(x.it))), near = ok.filter(x => T.worldTopic(x.it) >= Math.min(2, top));
  let pool = near.filter(x => x.on); if (!pool.length) pool = near;
  return pool.sort((x, y) => dist(x) - dist(y))[0] || sc.sort((x, y) => y.p - x.p)[0] || null; /* nothing reaches 80%: the easiest one */
}
let pickP = null;
T.pickReading = function (L) {
  if (pickP) return pickP;
  pickP = (async () => {
    L = L || await loadLib();
    const saved = T.set().artDay || {};
    if (saved.d === T.today() && saved.lv && L.items.some(x => x.id === saved.a)) return T.readingOfDay(L);
    const best = await bestArticle(L, []);
    const p = T.readingOfDay(L);
    if (best) {
      const rid = p.r && p.r.id;
      T.saveSettings({ artDay: { d: T.today(), a: best.it.id, r: rid, lv: 1, pct: Math.round(best.p * 100) } });
    } else if (p.a) T.saveSettings({ artDay: { d: T.today(), a: p.a.id, r: p.r && p.r.id } });
    return T.readingOfDay(L);
  })().finally(() => { pickP = null; });
  return pickP;
};
/* "another article": the next best one from the library, without the read ones and the ones already skipped today; saved as today's choice */
T.anotherArticle = async function (L) {
  L = L || await loadLib();
  const cur = T.readingOfDay(L), sv = T.set().artDay || {};
  const skip = (sv.d === T.today() && sv.skip || []).concat(cur.a ? [cur.a.id] : []);
  const best = await bestArticle(L, skip);
  if (!best) return null;
  T.saveSettings({ artDay: { d: T.today(), a: best.it.id, r: cur.r && cur.r.id, lv: 1, pct: Math.round(best.p * 100), skip } });
  return T.readingOfDay(L);
};
/* split at . ! ? followed by a space and a capital, but not after abbreviations like v. Mr. U.S. or initials */
function sentencesOf(text) {
  const t = String(text).replace(/\s+/g, ' ').trim(), parts = []; let st = 0; const re = /[.!?]["”’)]?\s+(?=["“A-Z])/g; let m;
  while ((m = re.exec(t))) { const head = t.slice(st, m.index); if (/(?:\b(?:v|vs|Mr|Mrs|Ms|Dr|St|Jr|Sr|No|Gen|Sen|Rep|Gov|Prof|Inc|Co|Ltd|etc|e\.g|i\.e)|\b[A-Z]|\b(?:[A-Z]\.)+[A-Z])$/.test(head)) continue; parts.push(t.slice(st, m.index + m[0].trimEnd().length)); st = m.index + m[0].length; }
  if (st < t.length) parts.push(t.slice(st));
  return parts.map(x => x.trim()).filter(Boolean);
}
/* plain sentences of an article (for echo): the first ones of a sensible length */
T.articleSentences = function (it, max) {
  const doc = new DOMParser().parseFromString('<div>' + String(it.html || '') + '</div>', 'text/html');
  const out = [];
  doc.querySelectorAll('p').forEach(p => {
    const parts = sentencesOf(p.textContent);
    parts.filter(x => /[.!?]["”’)]?$/.test(x.trim())).forEach(x => {
      x = x.trim(); const n = T.words(x);
      if (n >= 6 && n <= 24 && !/https?:|@/.test(x) && /^[A-Z“"]/.test(x)) out.push(x);
    });
  });
  return out.slice(0, max || 10);
};

/* ---------- safe HTML: the text and its structure only ---------- */
const OK = { P: 1, H2: 1, H3: 1, H4: 1, BLOCKQUOTE: 1, UL: 1, OL: 1, LI: 1, EM: 1, I: 1, STRONG: 1, B: 1, A: 1, BR: 1, SUP: 1, SUB: 1 };
function safeNode(html) {
  const doc = new DOMParser().parseFromString('<div>' + String(html || '') + '</div>', 'text/html');
  const out = document.createElement('div');
  (function walk(src, dst) {
    src.childNodes.forEach(n => {
      if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.data)); return; }
      if (n.nodeType !== 1) return;
      const tag = n.tagName;
      if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|IMG|SVG|VIDEO|AUDIO|FORM|INPUT|BUTTON|TEMPLATE|NOSCRIPT|FIGURE)$/.test(tag)) return;
      if (!OK[tag]) { walk(n, dst); return; }
      const el = document.createElement(tag.toLowerCase());
      if (tag === 'A') { const h = n.getAttribute('href') || ''; if (/^https?:\/\//i.test(h)) { el.href = h; el.target = '_blank'; el.rel = 'noopener noreferrer'; } }
      walk(n, el); dst.appendChild(el);
    });
  })(doc.body.firstChild || doc.body, out);
  return out;
}

/* ---------- words: lemma lookup in the word base ---------- */
let irr = null;
function irregular() {
  if (irr) return irr; irr = {};
  String(TTF.irregularVerbs || '').split('|').forEach(r => { const p = r.trim().split(/\s+/); if (p.length < 3) return; p.slice(1).join('/').split('/').forEach(f => { if (f && !irr[f]) irr[f] = p[0]; }); });
  return irr;
}
function lemmas(t) {
  const c = [t], C = '[b-df-hj-np-tv-z]', add = x => { if (x && x.length > 1 && c.indexOf(x) < 0) c.push(x); };
  add(irregular()[t]);
  if (/ies$/.test(t)) add(t.slice(0, -3) + 'y');
  if (/(s|x|z|ch|sh|o)es$/.test(t)) add(t.slice(0, -2));
  if (/[^s]s$/.test(t)) add(t.slice(0, -1));
  if (/ied$/.test(t)) add(t.slice(0, -3) + 'y');
  if (/ed$/.test(t)) { add(t.slice(0, -2)); add(t.slice(0, -1)); if (new RegExp('(' + C + ')\\1ed$').test(t)) add(t.slice(0, -3)); }
  if (/ing$/.test(t)) { add(t.slice(0, -3)); add(t.slice(0, -3) + 'e'); if (new RegExp('(' + C + ')\\1ing$').test(t)) add(t.slice(0, -4)); if (/ying$/.test(t)) add(t.slice(0, -4) + 'ie'); }
  if (/iest$/.test(t)) add(t.slice(0, -4) + 'y'); if (/ier$/.test(t)) add(t.slice(0, -3) + 'y');
  if (/est$/.test(t)) { add(t.slice(0, -3)); add(t.slice(0, -2)); } if (/er$/.test(t)) { add(t.slice(0, -2)); add(t.slice(0, -1)); }
  if (new RegExp('(' + C + ')\\1(er|est)$').test(t)) add(t.replace(new RegExp('(' + C + ')\\1(er|est)$'), '$1'));
  if (/ily$/.test(t)) add(t.slice(0, -3) + 'y'); if (/ally$/.test(t)) add(t.slice(0, -4)); if (/ly$/.test(t)) add(t.slice(0, -2));
  c.slice().forEach(x => { if (/is(e|ed|es|ing|ation|ations)$/.test(x)) add(x.replace(/is(e|ed|es|ing|ation|ations)$/, 'iz$1')); if (/iz(e|ed|es|ing|ation|ations)$/.test(x)) add(x.replace(/iz(e|ed|es|ing|ation|ations)$/, 'is$1')); if (/our$/.test(x)) add(x.replace(/our$/, 'or')); });
  return c;
}
T.lookupWord = function (raw) {
  const t = String(raw || '').toLowerCase().replace(/[’`]/g, "'").replace(/'s$|s'$/, s => s === "s'" ? 's' : '').replace(/^[^a-z]+|[^a-z]+$/g, '');
  if (!t || !T.wordById) return null;
  for (const x of lemmas(t)) if (T.wordById[x]) return T.wordById[x];
  return null;
};
/* new words of a text: in the base, not known and not studied yet. Academic and business words first, then the
   rarer general words; the most common words (NGSL 1-2000) and names are left out. */
function newWords(text, n) {
  const seen = {}, out = [], lower = {};
  const toks = String(text).match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  toks.forEach(t => { if (/^[a-z]/.test(t)) lower[t] = 1; });
  toks.forEach(tok => {
    if (/^[A-Z]/.test(tok) && !lower[tok.toLowerCase()]) return; /* a name, or only at the start of sentences */
    const w = T.lookupWord(tok); if (!w || seen[w[0]]) return; seen[w[0]] = 1;
    if ((T.S.wk || {})[w[0]] || T.S.cards['wd:' + w[0]] || !w[1] || w[0].length < 4) return;
    if (w[3] === 'ngsl' && w[4] <= 2000) return;
    out.push(w);
  });
  const weight = w => ({ nawl: 0, bsl: 2000, tsl: 4000, freq: 6000 }[w[3]] != null ? { nawl: 0, bsl: 2000, tsl: 4000, freq: 6000 }[w[3]] + w[4] : 40000 + w[4]);
  return out.sort((a, b) => weight(a) - weight(b)).slice(0, n || 12);
}


/* tap a word: find the word under the finger in the text */
function wordAt(x, y) {
  let node = null, off = 0;
  if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (p) { node = p.offsetNode; off = p.offset; } }
  else if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); if (r) { node = r.startContainer; off = r.startOffset; } }
  if (!node || node.nodeType !== 3) return '';
  const s = node.data, isW = ch => /[A-Za-z'’-]/.test(ch || '');
  let a = off, b = off;
  while (a > 0 && isW(s[a - 1])) a--;
  while (b < s.length && isW(s[b])) b++;
  const w = s.slice(a, b).replace(/^['’-]+|['’-]+$/g, '');
  wordAt.rect = null;
  try { const r = document.createRange(); r.setStart(node, a); r.setEnd(node, b); const rs = r.getClientRects(); wordAt.rect = rs.length ? rs : null; } catch (e) {}
  return w;
}
function wordPop(word, anchorRect) {
  wordPop.at = Date.now();
  closePop();
  const w = T.lookupWord(word), el = document.createElement('div');
  el.className = 'wpop rise'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Word translation');
  const en = w ? w[0] : word.toLowerCase();
  const st = w ? ((T.S.wk || {})[w[0]] ? 'known' : T.S.cards['wd:' + w[0]] ? 'learning' : '') : '';
  el.innerHTML = '<div class="row" style="justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:nowrap"><div style="min-width:0"><b class="disp" lang="en" style="font-size:var(--fs-5);word-break:break-word">' + esc(en) + '</b>' +
    (w ? ' <span class="small muted">' + esc(T.posLabel(w[2])) + (en !== word.toLowerCase() ? ' · ' + esc(word) : '') + '</span>' : '') + '</div><button type="button" class="btn ghost sm" data-x aria-label="Close">✕</button></div>' +
    (w ? '<p style="margin:6px 0 10px">' + esc(w[1]) + '</p>' : '<p class="small muted" style="margin:6px 0 10px">Not in the word base.</p>') +
    '<div class="row" style="gap:8px">' + T.sayBtn(en, ' ') + (st ? '<span class="tag o">' + st + '</span>' : w ? '<button type="button" class="btn sm" data-l>learn</button><button type="button" class="btn ghost sm" data-k>know</button>' : '<button type="button" class="btn sm" data-m>save to my words</button>') + '</div>';
  document.body.appendChild(el);
  el.addEventListener('click', e => {
    if (e.target.closest('[data-x]')) return closePop();
    if (e.target.closest('[data-l]')) { T.ensureCard('wd:' + w[0], 'word'); T.log('wnew'); T.toast('In review: ' + w[0]); return closePop(); }
    if (e.target.closest('[data-k]')) { T.markKnown(w[0], true); T.toast('Marked as known'); return closePop(); }
    if (e.target.closest('[data-m]')) { T.addPhrase(word, ''); T.toast('Saved'); return closePop(); }
  });
}
function closePop() { T.$$('.wpop').forEach(x => x.remove()); }
/* v4.2: the same popup for every screen (the tap-a-word listener lives in ui.js) */
T.wordAt = wordAt; T.wordPop = wordPop; T.closeWordPop = closePop;
T.wordPopAt = () => wordPop.at || 0;
T.wordRects = () => wordAt.rect;

/* ---------- views ---------- */
T.views.texts = {
  render(main) {
    const id = decodeURIComponent((location.hash.split('/')[1] || '').trim());
    if (id.indexOf('own-') === 0) return ownReader(main, id.slice(4));
    if (id) return reader(main, id);
    listView(main);
  },
  leave() { closePop(); T.stopSpeak(); }
};

function listView(main) {
  const st = { f: 'all', n: 12 };
  main.innerHTML = '<div id="hd"></div><div id="day" style="min-height:640px"></div><div id="more" style="min-height:480px"></div><div id="own"></div><div id="lic"></div>';
  $('#hd', main).innerHTML = T.hero({ title: 'read' });
  $('#day', main).innerHTML = '<p class="muted">Loading…</p>';
  own();
  const hd = $('#hd', main);
  loadLib().then(L => T.pickReading(L).catch(() => null).then(() => { if (!hd.isConnected) return; day(L); more(L); lic(L); }));

  function card(it, kind, pct) {
    if (!it) return '';
    const done = isRead(it.id), ab = it.kind === 'abstract';
    return '<article class="card ' + (ab ? 'b' : 'r') + ' artcard rise"><p class="kicker" style="margin:0 0 8px">' + (kind === 'a' ? 'Article of the day' : 'Research of the day') + ' · ' + esc(ab ? (it.journal || it.feed || 'research') : it.source) + '</p>' +
      '<h2 class="disp" lang="en" style="font-size:clamp(22px,3.4vw,34px);margin:0 0 10px;word-break:break-word">' + esc(it.title) + '</h2>' + (it.dek ? '<p lang="en" style="margin:0 0 10px;color:var(--body)">' + esc(it.dek) + '</p>' : '') +
      '<p class="small muted" style="margin:0 0 14px">' + esc(byline(it, true)) + ' · ' + fmtDay(it.date) + ' · ≈' + minutes(it.words) + ' min · ' + it.words + ' ' + (it.words === 1 ? 'word' : 'words') + (pct ? ' · ' + pct + '% known words' : '') + '</p>' +
      '<div class="row"><a class="btn ' + (kind === 'a' ? 'red' : 'blue') + '" href="#texts/' + encodeURIComponent(it.id) + '">' + (done ? 'open again' : 'read') + '</a>' + (done ? '<span class="tag o">read ✓</span>' : '') + '</div></article>';
  }
  function day(L) {
    const D = $('#day', main); D.style.minHeight = '';
    if (L.none) { D.innerHTML = '<div class="note r">Articles failed to load. Check your connection.</div>'; return; }
    const p = T.readingOfDay(L);
    D.innerHTML = card(p.a, 'a', p.pct) + (p.a ? '<div class="row" style="margin:-4px 0 14px"><button type="button" class="btn ghost sm" id="another">another article</button><span class="small muted" id="anm"></span></div>' : '') + card(p.r, 'r');
    const ab = $('#another', D);
    if (ab) ab.addEventListener('click', async () => {
      ab.disabled = true; ab.textContent = 'looking…';
      const n = await T.anotherArticle(L).catch(() => null);
      if (!ab.isConnected) return;
      if (!n) { ab.disabled = false; ab.textContent = 'another article'; const m = $('#anm', D); if (m) m.textContent = 'no more unread articles'; return; }
      day(L); more(L);
    });
  }
  function more(L) {
    const p = T.readingOfDay(L), skip = [p.a && p.a.id, p.r && p.r.id];
    const all = L.items.filter(x => skip.indexOf(x.id) < 0).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const cnt = { all: all.length, unread: all.filter(x => !isRead(x.id)).length, article: all.filter(x => x.kind !== 'abstract').length, abstract: all.filter(x => x.kind === 'abstract').length };
    const M = $('#more', main); M.style.minHeight = '';
    if (!all.length) { M.innerHTML = ''; return; }
    let v = all.filter(x => st.f === 'all' ? true : st.f === 'unread' ? !isRead(x.id) : st.f === 'abstract' ? x.kind === 'abstract' : x.kind !== 'abstract');
    M.innerHTML = '<h3 class="disp" style="font-size:var(--fs-5);margin:30px 0 10px">More articles</h3><div class="chips" role="group" aria-label="Filter">' +
      [['all', 'all'], ['unread', 'unread'], ['article', 'articles'], ['abstract', 'research']].map(f => '<button type="button" class="chip" data-f="' + f[0] + '" aria-pressed="' + (f[0] === st.f) + '">' + f[1] + '&nbsp;<small>' + cnt[f[0]] + '</small></button>').join('') + '</div>' +
      '<div class="list" style="margin-top:12px">' + v.slice(0, st.n).map(x => '<a class="li tile" style="text-decoration:none" href="#texts/' + encodeURIComponent(x.id) + '"><span class="tx"><b lang="en">' + esc(x.title) + '</b><br><span class="small muted">' +
        esc(x.kind === 'abstract' ? (x.journal || x.feed || 'Research') : x.source + (x.feed ? ' · ' + x.feed : '')) + ' · ' + fmtDay(x.date) + ' · ≈' + minutes(x.words) + ' min</span></span>' +
        '<span style="flex:none">' + (T.getResult(x.id) != null ? T.pctHTML(T.getResult(x.id)) : isRead(x.id) ? '<span class="tag o">read</span>' : x.kind === 'abstract' ? '<span class="tag b">research</span>' : '') + '</span></a>').join('') + '</div>' +
      (v.length > st.n ? '<div class="row" style="margin-top:12px"><button type="button" class="btn ghost" id="moreA">show more (' + (v.length - st.n) + ')</button></div>' : '');
    M.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { st.f = b.dataset.f; st.n = 12; more(L); }));
    const m = $('#moreA', M); if (m) m.addEventListener('click', () => { st.n += 24; more(L); });
  }
  function own() {
    const list = T.modernTexts();
    if (!list.length) return;
    $('#own', main).innerHTML = '<h3 class="disp" style="font-size:var(--fs-5);margin:30px 0 4px">Short texts B1–B2</h3><div class="list">' +
      list.map(t => '<a class="li tile" style="text-decoration:none" href="#texts/own-' + encodeURIComponent(t.id) + '"><span class="tx"><b lang="en">' + esc(t.title) + '</b><br><span class="small muted">' + esc(t.ru || '') + (t.era ? ' · ' + esc(t.era) : '') + ' · ' + (t.s || []).length + ' ' + ((t.s || []).length === 1 ? 'sentence' : 'sentences') + '</span></span>' +
        (T.getResult(t.id) != null ? T.pctHTML(T.getResult(t.id)) : isRead('own-' + t.id) ? '<span class="tag o" style="flex:none">read</span>' : '') + '</a>').join('') + '</div>';
  }
  function lic(L) {
    $('#lic', main).innerHTML = '<p class="small muted" style="margin:28px 0 0">Sources: The Conversation (CC BY-ND 4.0, articles unchanged), Global Voices (CC BY 3.0), abstracts of research articles under CC BY (OpenAlex data).' +
      (L.updated ? ' Updated: ' + fmtDay(L.updated) + '.' : '') + '</p>';
  }
}

function byline(it, short) {
  if (it.kind === 'abstract') return it.author || '';
  const a = String(it.author || '').split(';').map(s => s.trim()).filter(Boolean);
  if (!short) return a.join('; ');
  const names = a.map(s => s.split(',')[0]);
  return names.length > 2 ? names.slice(0, 2).join(', ') + ' et al.' : names.join(', ');
}

/* a long article opens with its first 500–700 words and a «read on» button; the text itself stays whole and unchanged (CC BY-ND) */
const PART = [500, 700];
function fold(body) {
  const wrap = body.children.length === 1 && body.firstElementChild.children.length > 3 ? body.firstElementChild : body;
  const kids = Array.from(wrap.children); let n = 0, cut = -1;
  for (let i = 0; i < kids.length; i++) {
    const w = T.words(kids[i].textContent);
    if (n >= PART[0] || (n >= 380 && n + w > PART[1])) { cut = i; break; }
    n += w;
  }
  while (cut > 1 && /^H[2-4]$/.test(kids[cut - 1].tagName)) cut--;
  const rest = cut < 0 ? 0 : kids.slice(cut).reduce((a, k) => a + T.words(k.textContent), 0);
  if (rest < 150) return;
  kids.slice(cut).forEach(k => { k.hidden = true; });
  const row = document.createElement('div'); row.className = 'row'; row.style.margin = '6px 0 0';
  row.innerHTML = '<button type="button" class="btn ghost" id="readon">read on · ' + rest + ' words</button>';
  row.firstChild.addEventListener('click', () => { kids.forEach(k => { k.hidden = false; }); row.remove(); });
  body.after(row);
}
/* the text that is on the screen now, without the folded part */
const shownText = body => Array.from(body.querySelectorAll('p,h2,h3,h4,li,blockquote')).filter(p => !p.querySelector('p,li') && !p.closest('[hidden]')).map(p => p.textContent.trim()).filter(Boolean);
async function reader(main, id) {
  main.innerHTML = '<p class="muted">Loading…</p>'; const here = main.firstElementChild;
  await loadLib();
  const it = await getArticle(id);
  if (!here.isConnected) return; /* another screen is open already */
  if (!it) { main.innerHTML = '<div class="note r">The article failed to load. Check your connection.</div><a class="btn ghost" href="#texts">← all texts</a>'; return; }
  const ab = it.kind === 'abstract', tc = it.src === 'tc';
  const credit = tc ? 'Republished from <a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">The Conversation</a> under a Creative Commons licence (CC BY-ND 4.0).'
    : it.src === 'gv' ? 'From <a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">Global Voices</a>, CC BY 3.0. Images removed.'
    : 'Abstract of a research article published under CC BY (licence data: OpenAlex). <a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">Full article</a>.';
  main.innerHTML = '<div class="row headrow"><a class="lnk back" href="#texts">← all texts</a><span class="small muted">≈' + minutes(it.words) + ' min · ' + it.words + ' ' + (it.words === 1 ? 'word' : 'words') + '</span></div>' +
    '<article class="article" lang="en"><p class="kicker">' + esc(ab ? (it.journal || 'Research') : it.source + (it.feed ? ' · ' + it.feed : '')) + ' · ' + fmtDay(it.date) + '</p>' +
    '<h1 class="disp arttitle">' + esc(it.title) + '</h1>' + (it.dek ? '<p class="dek">' + esc(it.dek) + '</p>' : '') +
    '<p class="byline">' + esc(byline(it)) + '</p><p class="credit">' + credit + '</p>' +
    '<div class="row" id="ctl" style="margin:6px 0 18px"></div><div class="artbody" id="body"></div>' +
    (tc && it.counter ? '<img class="tcpx" src="' + esc(it.counter) + '" alt="" width="1" height="1" referrerpolicy="no-referrer-when-downgrade">' : '') + '</article>' +
    '<section id="after" style="margin-top:30px"></section>' +
    '<p class="small muted" style="margin-top:26px">' + (tc ? 'This article is republished from The Conversation under a Creative Commons license. Read the <a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">original article</a>. Licence: <a href="' + esc(it.licUrl) + '" target="_blank" rel="noopener noreferrer">CC BY-ND 4.0</a>.'
      : 'Source: <a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(ab ? (it.journal || 'original') : it.source) + '</a>. Licence: <a href="' + esc(it.licUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(it.lic) + '</a>.' + (ab ? '' : '')) + '</p>';
  const body = $('#body', main);
  body.appendChild(safeNode(it.html));
  if (!ab) fold(body);
  wire(main, body, it, it.id, it.title, ab ? 'research abstract' : 'article');
}

function ownReader(main, tid) {
  const t = (T.texts || []).find(x => x.id === tid);
  if (!t) { main.innerHTML = '<div class="note r">Text not found.</div><a class="btn ghost" href="#texts">← all texts</a>'; return; }
  const words = T.words((t.s || []).join(' '));
  main.innerHTML = '<div class="row headrow"><a class="lnk back" href="#texts">← all texts</a><span class="small muted">≈' + minutes(words) + ' min · ' + words + ' ' + (words === 1 ? 'word' : 'words') + '</span></div>' +
    '<article class="article" lang="en"><p class="kicker">take the Floor · ' + esc(t.ru || '') + (t.era ? ' · ' + esc(t.era) : '') + '</p><h1 class="disp arttitle">' + esc(t.title) + '</h1>' +
    '<div class="row" id="ctl" style="margin:6px 0 18px"></div><div class="artbody" id="body"><p>' + (t.s || []).map(esc).join(' ') + '</p></div></article>' +
    ((t.keys || []).length ? '<p class="kicker" style="margin-top:18px">key words</p><div class="chips">' + t.keys.map(k => '<span class="tag o" lang="en">' + esc(k) + '</span>').join('') + '</div>' : '') +
    '<section id="after" style="margin-top:30px"></section>';
  wire(main, $('#body', main), { id: 'own-' + t.id, words, title: t.title, checks: (T.textChecks || {})[t.id] }, 'own-' + t.id, t.title, 'text');
}

/* after reading: a short check instead of a retelling. With a free AI key: 4 questions on the meaning;
   without one (or if it fails): how the paragraphs end; for a very short text, 4 gaps. The app's own texts have ready questions (data/text-checks.js). */
const QZ = 'take-the-floor.quiz2.';
/* without AI: how does this paragraph end? The right last sentence against the last sentences of other paragraphs, so the meaning decides */
function endQuiz(body) {
  const ps = shownText(body).map(sentencesOf).filter(s => s.length >= 2).map(s => ({ lead: s.slice(-3, -1).join(' '), end: s[s.length - 1] })).filter(x => { const n = T.words(x.end); return n >= 6 && n <= 40 && /[.!?]["”’)]?$/.test(x.end) && T.words(x.lead) >= 8; });
  const uniq = ps.filter((x, i) => ps.findIndex(y => y.end === x.end) === i); if (uniq.length < 3) return [];
  return T.shuffle(uniq.slice()).slice(0, 4).map(x => { const others = uniq.filter(y => y !== x).sort((a, b) => Math.abs(a.end.length - x.end.length) - Math.abs(b.end.length - x.end.length)).slice(0, 4), o = T.shuffle([x.end].concat(T.shuffle(others).slice(0, 2).map(y => y.end))); return { q: 'How does this part end? “' + x.lead + ' …”', o, a: o.indexOf(x.end) }; });
}
function gapQuiz(body, words) {
  const sents = [];
  body.querySelectorAll('p').forEach(p => (p.textContent.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]/g) || []).forEach(x => { x = x.trim(); const n = T.words(x); if (n >= 8 && n <= 30) sents.push(x); }));
  const pool = Array.from(new Set(words.map(w => w[0]).concat(...sents.map(x => (x.match(/\b[a-z]{6,}\b/g) || [])))));
  const out = [], used = new Set();
  for (const x of T.shuffle(sents.slice())) {
    const cands = (x.match(/\b[a-z]{6,}\b/g) || []).filter(w => !used.has(w));
    const w = cands.sort((p, q) => q.length - p.length)[0]; if (!w) continue;
    const others = T.shuffle(pool.filter(o => o !== w && Math.abs(o.length - w.length) <= 3)).slice(0, 2); if (others.length < 2) continue;
    used.add(w); const opts = T.shuffle([w].concat(others));
    out.push({ q: x.replace(new RegExp('\\b' + w + '\\b'), '_____'), o: opts, a: opts.indexOf(w) });
    if (out.length >= 4) break;
  }
  return out;
}
async function aiQuiz(it, body) {
  const text = shownText(body).join(' ').slice(0, 6000);
  const v = await T.ask('You write a short reading-comprehension check for a B1-B2 learner of English. Article:\n"""' + text + '"""\nWrite 4 multiple-choice questions in simple English about the main idea and key facts of THIS article (not vocabulary trivia). Each has 3 options, exactly one correct, the wrong ones plausible. Reply as JSON: {"qs":[{"q":"...","o":["...","...","..."],"a":0}]} where a is the index of the correct option.');
  const qs = v && Array.isArray(v.qs) ? v.qs.filter(x => x && x.q && Array.isArray(x.o) && x.o.length >= 2 && x.o[x.a] !== undefined).slice(0, 4) : [];
  return qs.length >= 3 ? qs.map(x => { const ok = x.o[x.a], o = T.shuffle(x.o.slice()); return { q: x.q, o, a: o.indexOf(ok) }; }) : null;
}
async function quiz(box, body, it, id, words) {
  let qs = (it.checks || []).map(c => { const o = T.shuffle(c.slice(1)); return { q: c[0], o, a: o.indexOf(c[1]) }; });
  if (!qs.length) try { qs = JSON.parse(localStorage.getItem(QZ + id) || 'null'); } catch (e) { qs = null; }
  if (!qs) {
    if (T.aiReady && T.aiReady()) { box.innerHTML = '<p class="small muted">preparing questions…</p>'; try { qs = await aiQuiz(it, body); } catch (e) { qs = null; } }
    if (!qs) qs = endQuiz(body);
    if (!qs.length) qs = gapQuiz(body, words);
    if (qs && qs.length) try { localStorage.setItem(QZ + id, JSON.stringify(qs)); } catch (e) { /* full */ }
  }
  if (!box.isConnected) return;
  if (!qs || !qs.length) { box.innerHTML = '<p class="small muted">no questions for this text</p>'; return; }
  let right = 0, answered = 0;
  box.innerHTML = qs.map((x, i) => '<div class="qz" data-q="' + i + '" style="margin:0 0 18px"><p style="margin:0 0 8px;font:400 var(--fs-3)/1.4 var(--read)" lang="en">' + (i + 1) + '. ' + esc(x.q) + '</p><div class="opts">' + x.o.map((o, k) => '<button type="button" class="opt" data-k="' + k + '" lang="en">' + esc(o) + '</button>').join('') + '</div></div>').join('') + '<div id="qzr"></div>';
  box.querySelectorAll('.qz').forEach(el => {
    const x = qs[+el.dataset.q];
    el.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
      const k = +b.dataset.k, ok = k === x.a;
      el.querySelectorAll('.opt').forEach(o => { o.disabled = true; if (+o.dataset.k === x.a) o.classList.add('good'); });
      if (!ok) b.classList.add('bad');
      answered++; if (ok) right++;
      if (answered === qs.length) {
        const pct = Math.round(right / qs.length * 100);
        T.setResult(id, pct); markRead(Object.assign({ id }, it));
        $('#qzr', box).innerHTML = '<div class="verdict ' + (pct >= 75 ? 'good' : pct >= 50 ? 'mid' : 'bad') + '">' + right + ' / ' + qs.length + ' · ' + pct + '%</div>';
      }
    }));
  });
}

/* listening, tapping words, the end of the text: mark as read, new words, a quick check */
function wire(main, body, it, id, title, what) {
  const ctl = $('#ctl', main);
  let playing = false;
  if (T.canSpeak()) {
    ctl.innerHTML = '<button type="button" class="btn" id="play">' + T.icon.play + ' listen</button>';
    const btn = $('#play', ctl);
    btn.addEventListener('click', async () => {
      if (playing) { playing = false; T.stopSpeak(); return; }
      playing = true; btn.innerHTML = T.icon.stop + ' stop';
      const paras = Array.from(body.querySelectorAll('p,h2,h3,h4,li,blockquote')).filter(p => !p.querySelector('p,li') && !p.closest('[hidden]') && p.textContent.trim());
      for (const p of paras) {
        if (!playing || !btn.isConnected) break;
        p.classList.add('reading'); p.scrollIntoView({ block: 'center', behavior: 'smooth' });
        const ok = await T.speak(p.textContent.trim());
        p.classList.remove('reading');
        if (!ok) break;
      }
      playing = false; if (btn.isConnected) btn.innerHTML = T.icon.play + ' listen';
    });
  }
  body.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const sel = window.getSelection && String(window.getSelection());
    if (sel && sel.trim().indexOf(' ') > 0) return;
    const w = wordAt(e.clientX, e.clientY);
    if (w && /[A-Za-z]{2,}/.test(w)) wordPop(w); else closePop();
  });
  const opened = Date.now();
  const after = $('#after', main);
  const words = newWords(shownText(body).join(' '), 12);
  const qs = it.qs && it.qs.length ? it.qs : null;
  after.innerHTML = '<div class="row" style="align-items:center;gap:12px;margin-bottom:22px"><button type="button" class="btn" id="done">' + (isRead(id) ? 'read' : 'mark as read') + '</button><span class="small muted" id="dn"></span></div>' +
    (words.length ? '<div class="card y"><p class="kicker" style="margin:0 0 6px">new words</p><div class="list">' +
      words.map(w => '<div class="li" data-w="' + esc(w[0]) + '"><span class="tx"><b lang="en">' + esc(w[0]) + '</b> <span class="small muted">' + esc(T.posLabel(w[2])) + '</span><br><span class="small">' + esc(w[1]) + '</span></span>' +
        '<span class="row" style="gap:6px;flex:none">' + T.sayBtn(w[0], ' ') + '<button type="button" class="btn sm" data-learn>learn</button><button type="button" class="btn ghost sm" data-know>know</button></span></div>').join('') + '</div></div>' : '') +
    '<div class="card r" style="margin-top:22px"><p class="kicker" style="margin:0 0 6px">check</p><h3 class="disp" style="font-size:var(--fs-4);margin:0 0 6px">quick check</h3><p class="small muted" style="margin:0 0 12px">Несколько вопросов по статье, без пересказа.</p><div id="qz"></div></div>';
  const done = $('#done', after), dn = $('#dn', after);
  done.addEventListener('click', () => { const ok = markRead(Object.assign({ id }, it)); done.textContent = 'read'; if (ok) dn.textContent = 'Counted'; });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting && Date.now() - opened > Math.min(90e3, minutes(it.words) * 25e3)) { if (markRead(Object.assign({ id }, it))) { done.textContent = 'read'; dn.textContent = 'Counted'; } io.disconnect(); } }); });
    io.observe(done);
  }
  after.querySelectorAll('[data-w]').forEach(r => {
    const w = r.dataset.w;
    r.querySelector('[data-learn]').addEventListener('click', () => { T.ensureCard('wd:' + w, 'word'); T.log('wnew'); r.querySelector('.row').innerHTML = '<span class="tag b">learning</span>'; });
    r.querySelector('[data-know]').addEventListener('click', () => { T.markKnown(w, true); r.querySelector('.row').innerHTML = '<span class="tag o">known</span>'; });
  });
  quiz($('#qz', after), body, it, id, words);

}
})();
