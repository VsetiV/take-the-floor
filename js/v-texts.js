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
const minutes = w => Math.max(1, Math.round((w || 0) / 170)) + '\u00a0min';
const fmtDay = s => { const p = String(s || '').split('-'); return p.length === 3 ? (+p[2]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+p[1] - 1] : ''; };

/* the reading of the day: the article whose share of known words is >= 80% (closest to ~90%, this week's topic first);
   chosen once a day by T.pickReading (async: it needs the full texts), T.readingOfDay only reads the saved choice */
const KNOWN_MIN = 0.8, KNOWN_BEST = 0.9;
function plainText(html) { return String(html || '').replace(/<[^>]+>/g, ' ').replace(/&#?\w+;/g, ' '); }
/* share of known words in running text: words in T.S.wk, words with cards and common words; names are skipped */
const FUNC = {}; ('the a an of in on at to for from by with without about into over under between through during against among and or but nor so yet if than that which who whom whose what when where why how while because although though as is are was were be been being am do does did done have has had having will would can could shall should may might must not no yes it its he him his she her they them their we us our you your i me my this these those there here then also very too just only more most much many some any all each both other another such own same up down out off again once now new one two three first second last s t d ll re ve m don didn doesn isn wasn aren weren hasn haven hadn won wouldn couldn shouldn').split(' ').forEach(w => { FUNC[w] = 1; });
/* a common word: one of the first 2000 of the general list, a form of such a word, or from the very top of the frequency list */
const general = w => !!w && w[3] === 'ngsl' && w[4] <= 2000;
const common = w => general(w) || (!!w && w[3] === 'freq' && (w[4] <= 150 || lemmas(w[0]).slice(1).some(x => general(T.wordById[x]))));
T.knownShare = function (text) {
  const toks = String(text).match(/[A-Za-z][A-Za-z'’-]*/g) || [], lower = {}, memo = {};
  toks.forEach(t => { if (/^[a-z]/.test(t)) lower[t] = 1; });
  let n = 0, k = 0;
  toks.forEach(tok => {
    if (/^[A-Z]/.test(tok) && !lower[tok.toLowerCase()]) return;
    n++;
    const key = tok.toLowerCase(); let ok = memo[key];
    if (ok === undefined && FUNC[key]) ok = memo[key] = true;
    if (ok === undefined) { const w = T.lookupWord(tok); ok = memo[key] = !!(w && ((T.S.wk || {})[w[0]] || T.S.cards['wd:' + w[0]] || common(w))); }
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
  while ((m = re.exec(t))) { const head = t.slice(st, m.index); if (/(?:\b(?:v|vs|Mr|Mrs|Ms|Dr|St|Jr|Sr|No|Gen|Sen|Rep|Gov|Prof|Inc|Co|Ltd|etc|al|e\.g|i\.e)|\b[A-Z]|\b(?:[A-Z]\.)+[A-Z])$/.test(head)) continue; parts.push(t.slice(st, m.index + m[0].trimEnd().length)); st = m.index + m[0].length; }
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
   rarer general words; common words and names are left out. */
function newWords(text, n) {
  const seen = {}, out = [], lower = {};
  const toks = String(text).match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  toks.forEach(t => { if (/^[a-z]/.test(t)) lower[t] = 1; });
  toks.forEach(tok => {
    if (/^[A-Z]/.test(tok) && !lower[tok.toLowerCase()]) return; /* a name, or only at the start of sentences */
    const w = T.lookupWord(tok); if (!w || seen[w[0]]) return; seen[w[0]] = 1;
    if ((T.S.wk || {})[w[0]] || T.S.cards['wd:' + w[0]] || !w[1] || w[0].length < 4) return;
    if (common(w)) return;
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
  wordAt.rect = wordAt.range = null;
  try { const r = document.createRange(); r.setStart(node, a); r.setEnd(node, b); const rs = r.getClientRects(); wordAt.rect = rs.length ? rs : null; wordAt.range = r; } catch (e) { /* no word here */ }
  return w;
}
/* the translation of the tapped word: a small sheet at the bottom, and the word is marked in the text.
   The next word takes its place on the same sheet; a tap elsewhere, a scroll or a pull down puts it away */
let pop = null;
const mark = r => { if (!window.Highlight || !CSS.highlights) return; document.documentElement.classList.toggle('marked', !!r); if (r) CSS.highlights.set('word', new Highlight(r)); else CSS.highlights.delete('word'); };
function wordPop(word) {
  wordPop.at = Date.now(); mark(wordAt.range);
  const w = T.lookupWord(word), en = w ? w[0] : word.toLowerCase(), st = !w ? '' : (T.S.wk || {})[w[0]] ? 'known' : T.S.cards['wd:' + w[0]] ? 'learning' : '';
  const html = '<div class="khead"><h2 class="disp" lang="en">' + esc(en) + '</h2>' + T.sayIcon(en) + '<button type="button" class="btn ghost icon" data-x aria-label="Close">' + T.icon.close + '</button></div>' +
    (w ? '<p>' + esc(w[1]) + ' <span class="small muted">' + esc(T.posLabel(w[2])) + (st ? ', ' + st : '') + '</span></p>' : '<p class="muted">Not in the word base</p>') +
    (st ? '' : '<div class="row">' + (w ? '<button type="button" class="btn" data-l>Learn</button><button type="button" class="btn ghost" data-k>I know it</button>' : '<button type="button" class="btn" data-m>Save to my words</button>') + '</div>');
  if (pop && pop.isConnected && !pop.dataset.gone) T.motion.relay(pop, html);
  else {
    const el = pop = document.createElement('div'); el.className = 'wpop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Word translation'); el.innerHTML = html;
    document.body.append(el); T.motion.show(el, 90);
    let y = 0; T.drag(el, { axis: 'y', when: d => d > 0, move(d) { y = Math.max(0, d); el.style.transform = 'translateY(' + y + 'px)'; }, end(d, v) { if (y + T.motion.rest(v) > el.offsetHeight / 2) return closePop(); el.style.transform = ''; T.motion.slide(el, 'Y', y, 0, 'toss', { v }); y = 0; } });
  }
  /* a word low on the screen moves up, so that the sheet does not cover it */
  const r = wordAt.rect, over = r ? r[r.length - 1].bottom + 14 - pop.offsetTop : 0;
  wordPop.until = Date.now() + (over > 0 ? 1000 : 400);
  if (over > 0) { window.scrollBy({ top: over, behavior: T.calm() ? 'auto' : 'smooth' }); }
  pop.onclick = e => {
    const b = e.target.closest('button'), d = b && b.dataset; if (!b || d.say != null) return;
    if (d.l != null) { T.ensureCard('wd:' + w[0], 'word'); T.log('wnew'); T.toast('In review: ' + w[0]); }
    if (d.k != null) { T.markKnown(w[0], true); T.toast('Marked as known'); }
    if (d.m != null) { T.addPhrase(word, ''); T.toast('Saved'); }
    closePop();
  };
}
function closePop() { mark(); if (pop) { T.motion.hide(pop, 90); pop = null; } }
/* v4.2: the same popup for every screen (the tap-a-word listener lives in ui.js) */
T.wordAt = wordAt; T.wordPop = wordPop; T.closeWordPop = closePop;
T.wordPopAt = () => wordPop.at || 0;
T.wordPopMoving = () => Date.now() < (wordPop.until || 0); /* a scroll puts the sheet away, but not the one it makes itself */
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

const KINDS = { articles: x => x.kind !== 'abstract', research: x => x.kind === 'abstract' };
const from = x => x.kind === 'abstract' ? (x.journal || x.feed || 'research') : x.source;
/* the article of the day, and under it the library: articles, research, the app's own short texts; read ones go to the end */
function listView(main) {
  main.innerHTML = T.hero({ title: 'read' }) + '<div id="day"><div class="stage">' + T.skel(7) + '</div></div><section id="more" hidden><div class="tabs" role="tablist">' + ['articles', 'research', 'short texts'].map((k, i) => '<button role="tab" type="button" data-k="' + k + '" aria-selected="' + !i + '">' + T.cap1(k) + '</button>').join('') + '</div><div id="lst"></div></section>';
  const D = $('#day', main), M = $('#more', main), lst = $('#lst', main); let L = null, kind = 'articles';
  $('.tabs', M).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || b.dataset.k === kind) return; kind = b.dataset.k; T.$$('.tabs button', M).forEach(x => x.setAttribute('aria-selected', x === b)); const go = T.flow(lst); list(); go(); });
  const born = performance.now();
  loadLib().then(l => { L = l; return T.pickReading(L).catch(() => null); }).then(() => {
    if (!D.isConnected) return;
    day(); M.hidden = false; list(); if (performance.now() - born > 80) [D, M].forEach(e => T.rise(e, 0)); /* it came from the network */
  });

  function day(next) {
    if (L.none) { D.innerHTML = '<div class="note r">Статьи не загрузились. Проверь интернет.</div>'; return; }
    const { a, pct } = T.readingOfDay(L); if (!a) { D.innerHTML = ''; return; }
    const url = '#texts/' + encodeURIComponent(a.id), done = isRead(a.id), html = '<article class="stage artcard"><p class="kicker">Article of the day</p><h2 class="disp" lang="en"><a href="' + url + '">' + esc(a.title) + '</a></h2>' + (a.dek ? '<p class="dek" lang="en">' + esc(a.dek) + '</p>' : '') +
      '<p class="small muted">' + esc(a.source) + ', ' + minutes(a.words) + (pct ? ', ' + pct + '% known words' : '') + '</p><div class="row" id="acts"><a class="btn" href="' + url + '">' + (done ? 'Open again' : 'Read') + '</a></div><div class="row links"><button type="button" class="lnk" id="another">Another article</button></div></article>';
    if (next) T.swap(D, html); else D.innerHTML = html;
    const b = $('#another', D.firstChild);
    b.addEventListener('click', async () => {
      b.disabled = true; b.textContent = 'looking…';
      const n = await T.anotherArticle(L).catch(() => null); if (!b.isConnected) return;
      if (n) { day(true); list(); } else { b.disabled = false; b.textContent = 'Another article'; T.toast('No more unread articles'); }
    });
  }
  function list() {
    lst.innerHTML = '';
    const row = (id, title, sub) => { const pct = T.getResult(id); return '<a class="li tile" href="#texts/' + encodeURIComponent(id) + '"><span class="tx"><b lang="en">' + esc(title) + '</b><br><span class="small muted">' + esc(sub) + '</span></span>' + (pct != null ? T.pctHTML(pct) : isRead(id) ? '<span class="when">Read</span>' : '') + '</a>'; };
    const unread = id => isRead(id) ? 1 : 0;
    if (!KINDS[kind]) return T.moreList(lst, T.modernTexts().slice().sort((x, y) => unread('own-' + x.id) - unread('own-' + y.id)), t => row('own-' + t.id, t.title, (t.ru || '') + ', ' + (t.s || []).length + ' sentences'));
    /* new ones first; at the head of the research its abstract of the day */
    const { a, r } = T.readingOfDay(L), first = x => (r && x.id === r.id ? 0 : 1), all = L.items.filter(x => KINDS[kind](x) && !(a && x.id === a.id)).sort((x, y) => unread(x.id) - unread(y.id) || first(x) - first(y) || String(y.date).localeCompare(String(x.date)));
    if (all.length) T.moreList(lst, all, x => row(x.id, x.title, from(x) + ', ' + fmtDay(x.date) + (x.kind === 'abstract' ? '' : ', ' + minutes(x.words)))); else lst.innerHTML = '<div class="empty">Nothing here yet</div>';
    lst.insertAdjacentHTML('beforeend', '<p class="small muted lic">The Conversation (CC BY-ND 4.0, articles unchanged), Global Voices (CC BY 3.0), abstracts of research articles under CC BY (OpenAlex data).' + (L.updated ? ' Updated ' + fmtDay(L.updated) + '.' : '') + '</p>');
  }
}

/* who wrote it: the name and the institution of every author, without posts and departments */
const JOB = /professor|lecturer|fellow|director|candidate|research(er| associate)|scholar|\bchair|\bhead\b|student|reader in|editor|instructor|teacher|scientist|analyst|\bdean\b|postdoc|phd|emeritus/i, DEPT = /\b(school|department|faculty|division)\b/i, PLACE = /univer|college|institut|school|academy|council|cent(er|re)\b/i;
function byline(it) {
  const out = [];
  if (it.kind === 'abstract') return esc(it.author || '');
  String(it.author || '').split(';').map(s => s.trim()).filter(Boolean).forEach(s => {
    const [name, ...f] = s.split(', '); let i = f.length - 1; while (i > 0 && !PLACE.test(f[i])) i--;
    if (out.length && /univer|institut/i.test(name)) { out[out.length - 1] += ', ' + esc(s); return; }
    let k = i; while (k > 0 && !JOB.test(f[k - 1]) && !DEPT.test(f[k - 1])) k--;
    out.push('<b>' + esc(name) + '</b>' + (f.length ? ', ' + esc(f.slice(k > 0 && DEPT.test(f[k - 1]) && !JOB.test(f[k - 1]) ? i : k).filter((x, n) => n || !JOB.test(x) || f.length === 1).join(', ')) : ''));
  });
  return out.join('<br>');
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
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost full'; b.id = 'readon'; b.textContent = 'Read on, ' + rest + ' words';
  b.addEventListener('click', () => { kids.slice(cut).forEach(k => { k.hidden = false; T.rise(k, 0); }); b.remove(); });
  body.after(b);
}
/* the text that is on the screen now, without the folded part */
const shownText = body => Array.from(body.querySelectorAll('p,h2,h3,h4,li,blockquote')).filter(p => !p.querySelector('p,li') && !p.closest('[hidden]')).map(p => p.textContent.trim()).filter(Boolean);
const BACK = '<div class="row headrow"><a class="lnk back" href="#texts">← All texts</a>';
const head = (words, kick, title, dek, more) => BACK + '<p class="kicker">' + minutes(words) + '</p></div>' +
  '<article class="article" lang="en"><p class="kicker">' + kick + '</p><h1 class="disp arttitle">' + esc(title) + '</h1>' + (dek ? '<p class="dek">' + esc(dek) + '</p>' : '') + (more || '') + '<div id="ctl"></div><div class="artbody" id="body"></div></article>';
/* what is known about the article is there at once, its text comes a moment later */
async function reader(main, id) {
  const known = full[id] || (lib && lib.items.find(x => x.id === id)), top = it => {
    const link = '<a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">', tc = it.src === 'tc', ab = it.kind === 'abstract';
    main.innerHTML = head(it.words, link + esc(from(it)) + '</a>, ' + fmtDay(it.date), it.title, it.dek, '<p class="byline">' + byline(it) + '</p>') +
      '<section id="after"></section><p class="small muted lic">' + (tc ? 'This article is republished from The Conversation under a Creative Commons license. Read the ' + link + 'original article</a>. ' : ab ? 'Abstract of a research article (data: OpenAlex). Read the ' + link + 'full article</a>. ' : 'Republished from ' + link + esc(it.source) + '</a>, images removed. ') +
      'Licence: <a href="' + esc(it.licUrl) + '" target="_blank" rel="noopener noreferrer">' + (tc ? 'CC BY-ND 4.0' : esc(it.lic)) + '</a>.</p>' + (tc && it.counter ? '<img class="tcpx" src="' + esc(it.counter) + '" alt="" width="1" height="1" referrerpolicy="no-referrer-when-downgrade">' : '');
  };
  if (known) { top(known); $('#body', main).innerHTML = T.skel(9); } else main.innerHTML = BACK + '</div>' + T.skel(9);
  const here = main.firstElementChild, born = performance.now();
  await loadLib(); const it = await getArticle(id);
  if (!here.isConnected) return; /* another screen is open already */
  if (!it) { main.innerHTML = BACK + '</div><div class="note r">Статья не загрузилась. Проверь интернет.</div>'; return; }
  top(it);
  const body = $('#body', main), ab = it.kind === 'abstract';
  body.append(safeNode(it.html)); if (!ab) fold(body);
  if (performance.now() - born > 80) T.rise(body, 0);
  wire(main, body, it, it.id);
}

function ownReader(main, tid) {
  const t = (T.texts || []).find(x => x.id === tid);
  if (!t) { main.innerHTML = BACK + '</div><div class="note r">Text not found.</div>'; return; }
  const words = T.words((t.s || []).join(' '));
  main.innerHTML = head(words, esc(t.ru || ''), t.title) + '<section id="after"></section>';
  $('#body', main).innerHTML = '<p>' + (t.s || []).map(esc).join(' ') + '</p>';
  wire(main, $('#body', main), { id: 'own-' + t.id, words, title: t.title, checks: (T.textChecks || {})[t.id], keys: t.keys }, 'own-' + t.id);
}

/* after reading: a short check instead of a retelling. With a free AI key: 4 questions on the meaning;
   without one (or if it fails): how the paragraphs end; for a very short text, 4 gaps. The app's own texts have ready questions (data/text-checks.js). */
const QZ = 'take-the-floor.quiz3.';
/* without AI: how does this paragraph end? The right last sentence against the last sentences of other paragraphs, so the meaning decides */
function endQuiz(body) {
  const ps = shownText(body).map(sentencesOf).filter(s => s.length >= 2).map(s => ({ lead: s.slice(-3, -1).join(' '), end: s[s.length - 1] })).filter(x => { const n = T.words(x.end); return n >= 6 && n <= 40 && /[.!?]["”’)]?$/.test(x.end) && T.words(x.lead) >= 8; });
  const uniq = ps.filter((x, i) => ps.findIndex(y => y.end === x.end) === i); if (uniq.length < 3) return [];
  return T.shuffle(uniq.slice()).slice(0, 4).map(x => { const others = uniq.filter(y => y !== x).sort((a, b) => Math.abs(a.end.length - x.end.length) - Math.abs(b.end.length - x.end.length)).slice(0, 4), o = T.shuffle([x.end].concat(T.shuffle(others).slice(0, 2).map(y => y.end))); return { q: 'How does this part end?', from: x.lead + ' …', o, a: o.indexOf(x.end) }; });
}
function gapQuiz(body, words) {
  const sents = [];
  body.querySelectorAll('p').forEach(p => sentencesOf(p.textContent).forEach(x => { const n = T.words(x); if (n >= 8 && n <= 30) sents.push(x); }));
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
async function questions(body, it, id, words) {
  let qs = (it.checks || []).map(c => { const o = T.shuffle(c.slice(1)); return { q: c[0], o, a: o.indexOf(c[1]) }; });
  if (!qs.length) try { qs = JSON.parse(localStorage.getItem(QZ + id) || 'null'); } catch (e) { qs = null; }
  if (qs) return qs;
  if (T.aiReady()) try { qs = await aiQuiz(it, body); } catch (e) { qs = null; }
  if (!qs) qs = endQuiz(body);
  if (!qs.length) qs = gapQuiz(body, words);
  if (qs.length) try { localStorage.setItem(QZ + id, JSON.stringify(qs)); } catch (e) { /* full */ }
  return qs;
}
async function quiz(box, body, it, id, words, read) {
  const later = '<div class="row links"><button type="button" class="lnk" id="done">' + (isRead(id) ? 'Read ✓' : 'Mark as read') + '</button></div>';
  box.addEventListener('click', e => { if (e.target.closest('#done')) read(); });
  box.innerHTML = '<div class="stage">' + (!it.checks && T.aiReady() ? T.thinking('Preparing questions') : '') + later + '</div>';
  const qs = await questions(body, it, id, words); if (!box.isConnected) return;
  if (!qs.length) return;
  let right = 0; ask(0);
  function ask(i) {
    const x = qs[i], sheet = T.swap(box, '<div class="stage qz"><p class="kicker">Check, ' + (i + 1) + ' of ' + qs.length + '</p>' + T.prompt(x.q) + (x.from ? '<blockquote lang="en">' + esc(x.from) + '</blockquote>' : '') + '<div class="opts" lang="en">' + x.o.map((o, k) => '<button type="button" class="opt" data-k="' + k + '">' + esc(o) + '</button>').join('') + '</div><div id="out"></div>' + (i ? '' : later) + '</div>', { still: !i });
    $('.opts', sheet).addEventListener('click', e => {
      const b = e.target.closest('[data-k]'); if (!b || b.disabled) return;
      const ok = +b.dataset.k === x.a, links = $('.links', sheet), go = T.flow(sheet, { out: links }); if (ok) right++; else b.classList.add('bad');
      T.$$('.opt', sheet).forEach((o, k) => { o.disabled = true; if (k === x.a) o.classList.add('good'); }); if (links) links.remove();
      $('#out', sheet).innerHTML = T.nextRow(i + 1 < qs.length ? 'Next' : 'Result'); go(); T.see($('#out', sheet)); T.aim($('#nx', sheet));
      $('#nx', sheet).addEventListener('click', () => i + 1 < qs.length ? ask(i + 1) : end());
    });
  }
  function end() {
    const pct = Math.round(right / qs.length * 100); T.setResult(id, pct); read();
    T.swap(box, '<div class="stage last"><p class="kicker">Result</p><p class="disp big">' + right + ' of ' + qs.length + '</p><div class="row" id="acts"><a class="btn back" href="#texts">More texts</a></div></div>');
  }
}

/* listening, the check, new words; the text counts as read when its end was seen after enough time, when the check is done or by hand */
function wire(main, body, it, id) {
  const ctl = $('#ctl', main), after = $('#after', main), opened = Date.now();
  if (T.canSpeak()) {
    ctl.innerHTML = '<button type="button" class="btn ghost" id="play"></button>';
    const btn = $('#play', ctl), look = on => { btn.innerHTML = (on ? T.icon.stop : T.icon.play) + (on ? ' Stop' : ' Listen'); ctl.classList.toggle('on', on); }; let playing = false; look(false);
    btn.addEventListener('click', async () => {
      if (playing) { playing = false; T.stopSpeak(); return; }
      playing = true; look(true);
      const paras = Array.from(body.querySelectorAll('p,h2,h3,h4,li,blockquote')).filter(p => !p.querySelector('p,li') && !p.closest('[hidden]') && p.textContent.trim());
      for (const p of paras) {
        if (!playing || !btn.isConnected) break;
        p.classList.add('reading'); p.scrollIntoView({ block: 'center', behavior: T.calm() ? 'auto' : 'smooth' });
        const ok = await T.speak(p.textContent.trim());
        p.classList.remove('reading');
        if (!ok) break;
      }
      playing = false; if (btn.isConnected) look(false);
    });
  }
  body.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const sel = window.getSelection && String(window.getSelection());
    if (sel && sel.trim().indexOf(' ') > 0) return;
    const w = wordAt(e.clientX, e.clientY);
    if (w && /[A-Za-z]{2,}/.test(w)) wordPop(w); else closePop();
  });
  const words = newWords(shownText(body).join(' '), 12);
  const read = () => { if (markRead(Object.assign({ id }, it))) T.toast('Read ✓'); const d = $('#done', after); if (d) d.textContent = 'Read ✓'; };
  after.innerHTML = (it.keys && it.keys.length ? '<p class="kicker">Key words</p><p class="keys" lang="en">' + it.keys.map(esc).join(', ') + '</p>' : '') + '<div id="qz"></div>' + (words.length ? '<h2 class="disp">New words</h2><div id="nw"></div>' : '');
  if (words.length) T.moreList($('#nw', after), words, w => '<div class="li"><span class="tx"><b lang="en">' + esc(w[0]) + '</b><br><span class="small muted">' + esc(w[1]) + '</span></span>' + T.sayIcon(w[0]) + '<button type="button" class="btn ghost icon" data-learn="' + esc(w[0]) + '" aria-label="Learn: ' + esc(w[0]) + '">' + T.icon.plus + '</button></div>', 6);
  after.addEventListener('click', e => { const b = e.target.closest('[data-learn]'); if (!b) return; T.ensureCard('wd:' + b.dataset.learn, 'word'); T.log('wnew'); b.innerHTML = '✓'; b.disabled = true; T.toast('In review: ' + b.dataset.learn); });
  quiz($('#qz', after), body, it, id, words, read);
  if ('IntersectionObserver' in window && !isRead(id)) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && Date.now() - opened > Math.min(90e3, parseInt(minutes(it.words)) * 25e3)) { read(); io.disconnect(); } }));
    io.observe($('#qz', after));
  }
}
})();
