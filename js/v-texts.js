/* Texts: a short article every day from open-licence sources (about five minutes of reading), a research abstract,
   the archive of recent articles and the app's own short texts.
   In the reader: tap a word for its translation, listen to the text, learn its new words and retell it aloud.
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
const fmtDay = s => { const p = String(s || '').split('-'); return p.length === 3 ? (+p[2]) + ' ' + ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][+p[1] - 1] : ''; };

/* the reading of the day: from the daily job when it ran today, otherwise picked once a day here */
T.readingOfDay = function (L) {
  L = L || lib; if (!L || !L.items.length) return {};
  const byId = id => L.items.find(x => x.id === id), d = (L.days || {})[T.today()];
  let a = d && byId(d.a), r = d && byId(d.r);
  if (!a || !r) {
    const saved = T.set().artDay || {};
    if (saved.d === T.today()) { a = a || byId(saved.a); r = r || byId(saved.r); }
    if (!a || !r) {
      const fresh = (kind, best) => L.items.filter(x => (kind === 'abstract') === (x.kind === 'abstract') && !isRead(x.id)).sort((x, y) => String(y.date).localeCompare(String(x.date)) || Math.abs(x.words - best) - Math.abs(y.words - best))[0];
      a = a || fresh('article', 950) || L.items.find(x => x.kind !== 'abstract');
      r = r || fresh('abstract', 200) || L.items.find(x => x.kind === 'abstract');
      if (!d) T.saveSettings({ artDay: { d: T.today(), a: a && a.id, r: r && r.id } });
    }
  }
  return { a, r };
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
  return s.slice(a, b).replace(/^['’-]+|['’-]+$/g, '');
}
function wordPop(word) {
  closePop();
  const w = T.lookupWord(word), el = document.createElement('div');
  el.className = 'wpop rise'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Перевод слова');
  const en = w ? w[0] : word.toLowerCase();
  const st = w ? ((T.S.wk || {})[w[0]] ? 'знаю' : T.S.cards['wd:' + w[0]] ? 'учу' : '') : '';
  el.innerHTML = '<div class="row" style="justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:nowrap"><div style="min-width:0"><b class="disp" lang="en" style="font-size:22px;word-break:break-word">' + esc(en) + '</b>' +
    (w ? ' <span class="small muted">' + esc(T.posLabel(w[2])) + (en !== word.toLowerCase() ? ' · ' + esc(word) : '') + '</span>' : '') + '</div><button type="button" class="btn ghost sm" data-x aria-label="Закрыть">✕</button></div>' +
    (w ? '<p style="margin:6px 0 10px">' + esc(w[1]) + '</p>' : '<p class="small muted" style="margin:6px 0 10px">Этого слова нет в базе. Его можно сохранить в свои слова и перевести позже.</p>') +
    '<div class="row" style="gap:8px">' + T.sayBtn(en, ' ') + (st ? '<span class="tag o">' + st + '</span>' : w ? '<button type="button" class="btn blue sm" data-l>Учить</button><button type="button" class="btn ghost sm" data-k>Знаю</button>' : '<button type="button" class="btn blue sm" data-m>В свои слова</button>') + '</div>';
  document.body.appendChild(el);
  el.addEventListener('click', e => {
    if (e.target.closest('[data-x]')) return closePop();
    if (e.target.closest('[data-l]')) { T.ensureCard('wd:' + w[0], 'word'); T.log('wnew'); T.toast('В повторении: ' + w[0]); return closePop(); }
    if (e.target.closest('[data-k]')) { T.markKnown(w[0], true); T.toast('Отмечено как знакомое'); return closePop(); }
    if (e.target.closest('[data-m]')) { T.addPhrase(word, ''); T.toast('Сохранено в «Свои слова»'); return closePop(); }
  });
}
function closePop() { T.$$('.wpop').forEach(x => x.remove()); }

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
  main.innerHTML = '<div id="hd"></div><div id="day"></div><div id="more"></div><div id="own"></div><div id="lic"></div>';
  $('#hd', main).innerHTML = T.hero({ kicker: 'Texts · чтение', title: 'Тексты', claim: 'Каждый день — статья из открытых источников, примерно на пять минут, и аннотация научной статьи. Нажмите на слово — перевод; «Слушать» — озвучка; в конце — новые слова и пересказ вслух.', pic: T.pic.texts(readSet().length) });
  $('#day', main).innerHTML = '<p class="muted">Загружаю статьи…</p>';
  own();
  loadLib().then(L => { if (!main.isConnected) return; day(L); more(L); lic(L); });

  function card(it, kind) {
    if (!it) return '';
    const done = isRead(it.id), ab = it.kind === 'abstract';
    return '<article class="card ' + (ab ? 'b' : 'r') + ' artcard rise"><p class="kicker" style="margin:0 0 8px">' + (kind === 'a' ? 'Статья дня' : 'Исследование дня') + ' · ' + esc(ab ? (it.journal || it.feed || 'research') : it.source) + '</p>' +
      '<h2 class="disp" lang="en" style="font-size:clamp(22px,3.4vw,34px);margin:0 0 10px;word-break:break-word">' + esc(it.title) + '</h2>' + (it.dek ? '<p lang="en" style="margin:0 0 10px;color:var(--body)">' + esc(it.dek) + '</p>' : '') +
      '<p class="small muted" style="margin:0 0 14px">' + esc(byline(it, true)) + ' · ' + fmtDay(it.date) + ' · ≈' + minutes(it.words) + ' мин · ' + it.words + ' ' + T.plural(it.words, 'слово', 'слова', 'слов') + '</p>' +
      '<div class="row"><a class="btn ' + (kind === 'a' ? 'red' : 'blue') + '" href="#texts/' + encodeURIComponent(it.id) + '">' + (done ? 'Открыть ещё раз' : 'Читать') + '</a>' + (done ? '<span class="tag o">прочитано ✓</span>' : '') + '</div></article>';
  }
  function day(L) {
    const D = $('#day', main);
    if (L.none) { D.innerHTML = '<div class="note r">Статьи не загрузились. Проверьте интернет и откройте раздел ещё раз.</div>'; return; }
    const p = T.readingOfDay(L);
    D.innerHTML = card(p.a, 'a') + card(p.r, 'r');
  }
  function more(L) {
    const p = T.readingOfDay(L), skip = [p.a && p.a.id, p.r && p.r.id];
    const all = L.items.filter(x => skip.indexOf(x.id) < 0).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const cnt = { all: all.length, unread: all.filter(x => !isRead(x.id)).length, article: all.filter(x => x.kind !== 'abstract').length, abstract: all.filter(x => x.kind === 'abstract').length };
    const M = $('#more', main);
    if (!all.length) { M.innerHTML = ''; return; }
    let v = all.filter(x => st.f === 'all' ? true : st.f === 'unread' ? !isRead(x.id) : st.f === 'abstract' ? x.kind === 'abstract' : x.kind !== 'abstract');
    M.innerHTML = '<h3 class="disp" style="font-size:22px;margin:30px 0 10px">Ещё статьи</h3><div class="chips" role="group" aria-label="Фильтр">' +
      [['all', 'Все'], ['unread', 'Непрочитанные'], ['article', 'Статьи'], ['abstract', 'Исследования']].map(f => '<button type="button" class="chip" data-f="' + f[0] + '" aria-pressed="' + (f[0] === st.f) + '">' + f[1] + '&nbsp;<small>' + cnt[f[0]] + '</small></button>').join('') + '</div>' +
      '<div class="list" style="margin-top:12px">' + v.slice(0, st.n).map(x => '<a class="li tile" style="text-decoration:none" href="#texts/' + encodeURIComponent(x.id) + '"><span class="tx"><b lang="en">' + esc(x.title) + '</b><br><span class="small muted">' +
        esc(x.kind === 'abstract' ? (x.journal || x.feed || 'Research') : x.source + (x.feed ? ' · ' + x.feed : '')) + ' · ' + fmtDay(x.date) + ' · ≈' + minutes(x.words) + ' мин</span></span>' +
        '<span style="flex:none">' + (isRead(x.id) ? '<span class="tag o">✓</span>' : x.kind === 'abstract' ? '<span class="tag b">research</span>' : '') + '</span></a>').join('') + '</div>' +
      (v.length > st.n ? '<div class="row" style="margin-top:12px"><button type="button" class="btn ghost" id="moreA">Показать ещё (' + (v.length - st.n) + ')</button></div>' : '');
    M.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { st.f = b.dataset.f; st.n = 12; more(L); }));
    const m = $('#moreA', M); if (m) m.addEventListener('click', () => { st.n += 24; more(L); });
  }
  function own() {
    const list = T.texts || [];
    if (!list.length) return;
    $('#own', main).innerHTML = '<h3 class="disp" style="font-size:22px;margin:30px 0 4px">Короткие тексты B1–B2</h3><p class="small muted" style="margin:0 0 10px">Тексты приложения по истории, политике и жизни: читать, слушать и пересказывать.</p><div class="list">' +
      list.map(t => '<a class="li tile" style="text-decoration:none" href="#texts/own-' + encodeURIComponent(t.id) + '"><span class="tx"><b lang="en">' + esc(t.title) + '</b><br><span class="small muted">' + esc(t.ru || '') + (t.era ? ' · ' + esc(t.era) : '') + ' · ' + (t.s || []).length + ' ' + T.plural((t.s || []).length, 'предложение', 'предложения', 'предложений') + '</span></span>' +
        (isRead('own-' + t.id) ? '<span class="tag o" style="flex:none">✓</span>' : '') + '</a>').join('') + '</div>';
  }
  function lic(L) {
    $('#lic', main).innerHTML = '<p class="small muted" style="margin:28px 0 0">Источники: The Conversation (CC BY-ND 4.0, статьи без изменений), Global Voices (CC BY 3.0), аннотации научных статей с лицензией CC BY (данные OpenAlex). Картинки из статей не показываются.' +
      (L.snap ? ' Здесь показан набор статей на ' + fmtDay(L.updated) + '; новые приходят каждый день в установленном приложении.' : L.updated ? ' Обновлено: ' + fmtDay(L.updated) + '.' : '') + '</p>';
  }
}

function byline(it, short) {
  if (it.kind === 'abstract') return it.author || '';
  const a = String(it.author || '').split(';').map(s => s.trim()).filter(Boolean);
  if (!short) return a.join('; ');
  const names = a.map(s => s.split(',')[0]);
  return names.length > 2 ? names.slice(0, 2).join(', ') + ' и др.' : names.join(', ');
}

async function reader(main, id) {
  main.innerHTML = '<p class="muted">Открываю статью…</p>';
  await loadLib();
  const it = await getArticle(id);
  if (!main.isConnected) return;
  if (!it) { main.innerHTML = '<div class="note r">Статья не найдена или не загрузилась. Проверьте интернет.</div><a class="btn ghost" href="#texts">← Все тексты</a>'; return; }
  const ab = it.kind === 'abstract', tc = it.src === 'tc';
  const credit = tc ? 'Republished from <a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">The Conversation</a> under a Creative Commons licence (CC BY-ND 4.0).'
    : it.src === 'gv' ? 'From <a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">Global Voices</a>, CC BY 3.0. Images removed.'
    : 'Abstract of a research article published under CC BY (licence data: OpenAlex). <a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">Full article</a>.';
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:12px"><a class="btn ghost sm" href="#texts">← Все тексты</a><span class="small muted">≈' + minutes(it.words) + ' мин · ' + it.words + ' ' + T.plural(it.words, 'слово', 'слова', 'слов') + '</span></div>' +
    '<article class="article" lang="en"><p class="kicker">' + esc(ab ? (it.journal || 'Research') : it.source + (it.feed ? ' · ' + it.feed : '')) + ' · ' + fmtDay(it.date) + '</p>' +
    '<h1 class="disp arttitle">' + esc(it.title) + '</h1>' + (it.dek ? '<p class="dek">' + esc(it.dek) + '</p>' : '') +
    '<p class="byline">' + esc(byline(it)) + '</p><p class="credit">' + credit + '</p>' +
    '<div class="row" id="ctl" lang="ru" style="margin:6px 0 18px"></div><div class="artbody" id="body"></div>' +
    (tc && it.counter ? '<img class="tcpx" src="' + esc(it.counter) + '" alt="" width="1" height="1" referrerpolicy="no-referrer-when-downgrade">' : '') + '</article>' +
    '<p class="small muted" id="tapnote" style="margin:4px 0 0">Нажмите на любое слово — появится перевод. Ссылки в тексте открываются в новой вкладке.</p>' +
    '<section id="after" style="margin-top:30px"></section>' +
    '<p class="small muted" style="margin-top:26px">' + (tc ? 'This article is republished from The Conversation under a Creative Commons license. Read the <a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">original article</a>. Licence: <a href="' + esc(it.licUrl) + '" target="_blank" rel="noopener noreferrer">CC BY-ND 4.0</a>.'
      : 'Источник: <a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(ab ? (it.journal || 'original') : it.source) + '</a>. Лицензия: <a href="' + esc(it.licUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(it.lic) + '</a>.' + (ab ? ' Текст аннотации восстановлен из базы OpenAlex; разбивка на абзацы может отличаться.' : '')) + '</p>';
  const body = $('#body', main);
  body.appendChild(safeNode(it.html));
  wire(main, body, it, it.id, it.title, ab ? 'research abstract' : 'article');
}

function ownReader(main, tid) {
  const t = (T.texts || []).find(x => x.id === tid);
  if (!t) { main.innerHTML = '<div class="note r">Текст не найден.</div><a class="btn ghost" href="#texts">← Все тексты</a>'; return; }
  const words = T.words((t.s || []).join(' '));
  main.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:12px"><a class="btn ghost sm" href="#texts">← Все тексты</a><span class="small muted">≈' + minutes(words) + ' мин · ' + words + ' ' + T.plural(words, 'слово', 'слова', 'слов') + '</span></div>' +
    '<article class="article" lang="en"><p class="kicker">Take the Floor · ' + esc(t.ru || '') + (t.era ? ' · ' + esc(t.era) : '') + '</p><h1 class="disp arttitle">' + esc(t.title) + '</h1>' +
    '<div class="row" id="ctl" lang="ru" style="margin:6px 0 18px"></div><div class="artbody" id="body"><p>' + (t.s || []).map(esc).join(' ') + '</p></div></article>' +
    ((t.keys || []).length ? '<p class="kicker" style="margin-top:18px">Ключевые слова</p><div class="chips">' + t.keys.map(k => '<span class="chip" lang="en" style="cursor:default">' + esc(k) + '</span>').join('') + '</div>' : '') +
    '<p class="small muted" style="margin:14px 0 0">Нажмите на любое слово — появится перевод. <a href="#shadow">Shadowing</a> — повторять этот текст за диктором по фразам.</p><section id="after" style="margin-top:30px"></section>';
  wire(main, $('#body', main), { id: 'own-' + t.id, words, title: t.title, qs: t.qs }, 'own-' + t.id, t.title, 'text');
}

/* listening, tapping words, the end of the text: mark as read, new words, retelling */
function wire(main, body, it, id, title, what) {
  const ctl = $('#ctl', main);
  let playing = false;
  if (T.canSpeak()) {
    ctl.innerHTML = '<button type="button" class="btn" id="play">' + T.icon.play + ' Слушать</button>';
    const btn = $('#play', ctl);
    btn.addEventListener('click', async () => {
      if (playing) { playing = false; T.stopSpeak(); return; }
      playing = true; btn.innerHTML = T.icon.stop + ' Стоп';
      const paras = Array.from(body.querySelectorAll('p,h2,h3,h4,li,blockquote')).filter(p => !p.querySelector('p,li') && p.textContent.trim());
      for (const p of paras) {
        if (!playing || !main.isConnected) break;
        p.classList.add('reading'); p.scrollIntoView({ block: 'center', behavior: 'smooth' });
        const ok = await T.speak(p.textContent.trim());
        p.classList.remove('reading');
        if (!ok) break;
      }
      playing = false; if (btn.isConnected) btn.innerHTML = T.icon.play + ' Слушать';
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
  const words = newWords(body.textContent, 12);
  const qs = it.qs && it.qs.length ? it.qs : null;
  after.innerHTML = '<div class="row" style="align-items:center;gap:12px;margin-bottom:22px"><button type="button" class="btn red" id="done">' + (isRead(id) ? 'Прочитано ✓' : 'Я прочитал(а)') + '</button><span class="small muted" id="dn"></span></div>' +
    (words.length ? '<div class="card y"><p class="kicker" style="margin:0 0 6px">Новые слова из текста</p><p class="small muted" style="margin:0 0 10px">Слова, которых нет в вашем словаре. «Учить» — в повторение, «Знаю» — больше не предлагать.</p><div class="list">' +
      words.map(w => '<div class="li" data-w="' + esc(w[0]) + '"><span class="tx"><b lang="en">' + esc(w[0]) + '</b> <span class="small muted">' + esc(T.posLabel(w[2])) + '</span><br><span class="small">' + esc(w[1]) + '</span></span>' +
        '<span class="row" style="gap:6px;flex:none">' + T.sayBtn(w[0], ' ') + '<button type="button" class="btn blue sm" data-learn>Учить</button><button type="button" class="btn ghost sm" data-know>Знаю</button></span></div>').join('') + '</div></div>' : '') +
    '<div class="card r" style="margin-top:22px"><p class="kicker" style="margin:0 0 6px">Перескажите вслух</p><h3 class="disp" style="font-size:20px;margin:0 0 6px">О чём этот текст?</h3>' +
    '<p class="small" style="margin:0 0 4px">' + (qs ? 'Ответьте на вопросы: ' + qs.map(esc).join(' ') : 'Главная мысль, два-три факта или аргумента и ваше мнение. Одна-две минуты, своими словами.') + '</p>' +
    '<p class="small muted" lang="en" style="margin:0 0 12px">Useful: <i>The article is about… · The author argues that… · According to… · What struck me was… · I (don’t) agree because…</i></p><div id="sb"></div>' +
    '<div class="row" style="margin-top:10px"><button type="button" class="btn red" id="rt">Готово — разбор от ' + T.aiName() + '</button></div><div id="fb" style="margin-top:12px"></div></div>';
  const done = $('#done', after), dn = $('#dn', after);
  done.addEventListener('click', () => { const ok = markRead(Object.assign({ id }, it)); done.textContent = 'Прочитано ✓'; if (ok) dn.textContent = 'Засчитано на сегодня.'; });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting && Date.now() - opened > Math.min(90e3, minutes(it.words) * 25e3)) { if (markRead(Object.assign({ id }, it))) { done.textContent = 'Прочитано ✓'; dn.textContent = 'Засчитано на сегодня.'; } io.disconnect(); } }); });
    io.observe(done);
  }
  after.querySelectorAll('[data-w]').forEach(r => {
    const w = r.dataset.w;
    r.querySelector('[data-learn]').addEventListener('click', () => { T.ensureCard('wd:' + w, 'word'); T.log('wnew'); r.querySelector('.row').innerHTML = '<span class="tag b">учу</span>'; });
    r.querySelector('[data-know]').addEventListener('click', () => { T.markKnown(w, true); r.querySelector('.row').innerHTML = '<span class="tag o">знаю</span>'; });
  });
  const dh = (location.hash || '').replace(/^#/, ''), did = 'retell-text:' + id;
  const sb = T.speakBox($('#sb', after), { placeholder: 'Your retelling appears here. You can also type it.', defer: { id: did, view: 'texts', ref: { hash: dh }, title: 'Пересказ статьи: ' + title, then: () => T.go('texts') } });
  $('#rt', after).addEventListener('click', async () => {
    await sb.stop();
    const text = sb.text, sec = Math.max(1, sb.seconds), nw = T.words(text);
    const task = 'Retell the ' + what + ' "' + title + '" in your own words: the main idea, two or three key points and your opinion.';
    if (nw >= 3) {
      const a = T.addAttempt({ kind: 'speak', sub: 'retell', task: id, title: ('Retell: ' + title).slice(0, 160), text: text.slice(0, 4000), sec, words: nw, wpm: sec >= 10 ? Math.round(nw / (sec / 60)) : 0 });
      T.log('speak'); T.log('words', nw); T.undefer(did);
      T.feedbackFlow($('#fb', after), { mode: 'speak', task, text, sec, words: nw, wpm: a.wpm }, { onResult: fb => { a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); } });
    } else T.feedbackFlow($('#fb', after), { mode: 'speak', task, text });
  });
}
})();
