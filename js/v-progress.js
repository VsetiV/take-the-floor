/* Progress: totals, practice calendar, speaking speed and level over time, mistake types, grammar mastery. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const TYPE_RU = { articles: 'Articles', tenses: 'Tenses', prepositions: 'Prepositions', 'word order': 'Word order', vocabulary: 'Vocabulary', collocation: 'Collocations', agreement: 'Agreement', conditionals: 'Conditionals', passive: 'Passive', modals: 'Modals', 'reported speech': 'Reported speech', 'relative clauses': 'Relative clauses', questions: 'Questions', countability: 'Countability', 'gerund/infinitive': '-ing or to', linking: 'Linking words', comparison: 'Comparison', style: 'Style', conversation: 'From conversations', other: 'Other' };
T.TYPE_RU = TYPE_RU;
const dayMin = d => { const x = T.S.days[d]; if (!x) return 0; return Math.round((x.sec || 0) / 60); };
const dayActive = d => { const x = T.S.days[d]; return !!x && (Object.keys(x.c || {}).some(k => k !== 'ai' && x.c[k] > 0) || (x.sec || 0) >= 60); };
const sum = k => Object.values(T.S.days).reduce((s, d) => s + ((d.c || {})[k] || 0), 0);
const fmtD = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }); };

/* single-series line chart with crosshair, tooltip, keyboard focus and a direct label on the last point */
function lineChart(host, pts, o) {
  const W = 640, H = 240, P = { l: 56, r: 120, t: 14, b: 34 }, n = pts.length;
  const lo = o.min || 0, hi = o.max || Math.max(10, Math.ceil(Math.max(...pts.map(p => p.y)) / 20) * 20);
  const X = i => P.l + (n === 1 ? (W - P.l - P.r) / 2 : i * (W - P.l - P.r) / (n - 1));
  const Y = v => P.t + (H - P.t - P.b) * (1 - (v - lo) / (hi - lo));
  const ticks = o.ticks || [[lo, String(lo)], [(lo + hi) / 2, String((lo + hi) / 2)], [hi, String(hi)]];
  let g = ticks.map(t => '<line class="ax" x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + Y(t[0]) + '" y2="' + Y(t[0]) + '"/><text x="' + (P.l - 8) + '" y="' + Y(t[0]) + '" text-anchor="end" dominant-baseline="central">' + esc(t[1]) + '</text>').join('');
  g += '<text x="' + X(0) + '" y="' + (H - 8) + '" text-anchor="' + (n === 1 ? 'middle' : 'start') + '">' + esc(pts[0].x) + '</text>' + (n > 1 ? '<text x="' + X(n - 1) + '" y="' + (H - 8) + '" text-anchor="end">' + esc(pts[n - 1].x) + '</text>' : '');
  const path = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(p.y).toFixed(1)).join('');
  const last = pts[n - 1];
  const svg = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" tabindex="0" aria-label="' + esc(o.label) + '. Latest value: ' + esc(last.v) + '. Left and right arrows move between points.">' + g +
    '<line class="xh" x1="0" x2="0" y1="' + P.t + '" y2="' + (H - P.b) + '" hidden/>' +
    (n > 1 ? '<path class="ln" d="' + path + '"/>' : '') + pts.map((p, i) => '<circle class="dt" cx="' + X(i).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="4"/>').join('') +
    '<circle class="hl" r="6" hidden/><text class="lab" x="' + (X(n - 1) + 10) + '" y="' + Y(last.y) + '" dominant-baseline="central">' + esc(o.lastLabel(last)) + '</text>' +
    '<rect x="' + P.l + '" y="0" width="' + (W - P.l - P.r + 20) + '" height="' + H + '" fill="transparent" class="hit"/></svg>';
  const wrap = document.createElement('div'); wrap.className = 'chartwrap';
  wrap.innerHTML = svg + '<div class="tip" hidden></div>';
  host.appendChild(wrap);
  const el = $('svg', wrap), tip = $('.tip', wrap), xh = $('.xh', wrap), hl = $('.hl', wrap);
  let cur = -1;
  const show = i => {
    cur = T.clamp(i, 0, n - 1); const p = pts[cur], cx = X(cur), cy = Y(p.y);
    xh.hidden = false; xh.setAttribute('x1', cx); xh.setAttribute('x2', cx); hl.hidden = false; hl.setAttribute('cx', cx); hl.setAttribute('cy', cy);
    const r = el.getBoundingClientRect(), k = r.width / W;
    tip.hidden = false; tip.innerHTML = '<b>' + esc(p.v) + '</b><br>' + esc(p.tip);
    const left = cx * k, tw = tip.offsetWidth;
    tip.style.left = T.clamp(left - tw / 2, 0, Math.max(0, r.width - tw)) + 'px'; tip.style.top = Math.max(0, cy * k - tip.offsetHeight - 14) + 'px';
  };
  const hide = () => { tip.hidden = true; xh.hidden = true; hl.hidden = true; cur = -1; };
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), vx = (e.clientX - r.left) / r.width * W; let best = 0, bd = 1e9; for (let i = 0; i < n; i++) { const d = Math.abs(X(i) - vx); if (d < bd) { bd = d; best = i; } } show(best); });
  el.addEventListener('pointerleave', hide);
  el.addEventListener('blur', hide);
  el.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show(cur < 0 ? n - 1 : cur + (e.key === 'ArrowRight' ? 1 : -1)); } else if (e.key === 'Escape') hide(); });
  el.addEventListener('focus', () => show(n - 1));
}

function hbars(rows, unit) {
  const max = Math.max(1, ...rows.map(r => r.v));
  return '<div class="hbars">' + rows.map(r => '<div class="hbar"><span>' + esc(r.k) + '</span><span class="tr"><i style="width:' + Math.max(2, Math.round(r.v / max * 100)) + '%"></i></span><b>' + esc(r.v + (unit || '')) + '</b></div>').join('') + '</div>';
}
const table = (head, rows) => '<details class="more"><summary>table</summary><div class="tscroll"><table class="t"><thead><tr>' + head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div></details>';
const section = (bar, title, sub, body) => '<section class="sec"><div class="bar sm ' + bar + '"></div><h2 class="disp">' + title + '</h2>' + (sub ? '<p class="muted sub">' + sub + '</p>' : '') + body + '</section>';


/* ---------- the path: how long to the next levels ---------- */
/* Cumulative guided learning hours from zero (Cambridge English "guided learning hours": about 200 to A2, 350 to B1, 500-600 to B2,
   700-800 to C1, 1000-1200 to C2). TTF.levelHours (data/units.js) replaces these when it exists. They are rough, so every figure is shown with ≈. */
const HOURS_FALLBACK = { A1: 0, A2: 200, B1: 350, B2: 550, C1: 750, C2: 1100 };
const LVS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const hoursOf = lv => { const h = T.levelHours && typeof T.levelHours === 'object' ? T.levelHours[lv] : null; return typeof h === 'number' ? h : HOURS_FALLBACK[lv]; };
/* the level estimate: the level test result, else T.estLevel (if the app has one), else B1; "B1+" counts as half way to B2 */
function estLevel() {
  let raw = (T.set().levelTest || {}).o;
  if (!raw && typeof T.estLevel === 'function') { try { raw = T.estLevel(); } catch (e) { raw = ''; } } else if (!raw && typeof T.estLevel === 'string') raw = T.estLevel;
  const m = /([ABC][12])(\+?)/i.exec(String(raw || '')), lv = m ? m[1].toUpperCase() : /below/i.test(String(raw || '')) ? 'A1' : 'B1';
  return { lv, plus: !!(m && m[2]), label: m ? m[1].toUpperCase() + (m[2] || '') : 'B1', known: !!raw };
}
function pathHTML() {
  const e = estLevel(), min = Math.max(5, T.planMinutes(T.set().minutes)), i0 = LVS.indexOf(e.lv);
  const start = hoursOf(e.lv) + (e.plus && i0 < 5 ? (hoursOf(LVS[i0 + 1]) - hoursOf(e.lv)) / 2 : 0);
  const rows = ['B2', 'C1', 'C2'].map(t => {
    const need = hoursOf(t) - start;
    if (LVS.indexOf(t) <= i0) return '<div class="prow"><span class="disp lv">' + t.toLowerCase() + '</span><span class="muted pv">reached</span></div>';
    const sessions = Math.max(1, Math.round(need * 60 / min)), months = Math.max(1, Math.round(sessions / 26)); /* ≈26 practice days a month */
    return '<div class="prow"><span class="disp lv">' + t.toLowerCase() + '</span><span class="pv"><b class="disp">≈' + sessions + '</b><span class="muted"> sessions</span></span><span class="pv"><b class="disp">≈' + months + '</b><span class="muted"> ' + (months === 1 ? 'month' : 'months') + '</span></span></div>';
  }).join('');
  return '<section class="sec path"><p class="kicker">path · from ' + esc(e.label.toLowerCase()) + (e.known ? '' : ' (not tested yet)') + ' · ' + min + ' min a day</p>' + rows + '</section>';
}
const median = a => { a = a.filter(x => x != null && isFinite(x)).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : null; };
function numbersHTML(known) {
  const today = T.today(), dow = (new Date().getDay() + 6) % 7;
  let wk = 0; for (let i = 0; i <= dow; i++) wk += dayMin(T.addDays(today, -i));
  /* % right over the last 7 days: word cards (not "don't remember") + finished drills and grammar topics */
  let n = 0, right = 0;
  for (let i = 0; i < 7; i++) { const d = T.S.days[T.addDays(today, -i)]; if (!d) continue; const c = d.c || {}; n += c.gn || 0; right += (c.gn || 0) - (c.g1 || 0); (d.res || []).forEach(r => { if (r.n > 0 && r.pct != null) { n += r.n; right += r.n * r.pct / 100; } }); }
  const pct = n >= 5 ? Math.round(right / n * 100) : null;
  const sp = T.attemptsList('speak').filter(a => a.wpm && a.wpm < 260).slice(-10), wpm = median(sp.map(a => a.wpm));
  const pa = sp.filter(a => a.pz > 0 && a.pzs != null); const pc = pa.reduce((s, a) => s + a.pz, 0), ps = pa.reduce((s, a) => s + a.pzs, 0);
  const ppm = (() => { const q = sp.filter(a => a.pz != null && a.sec > 20); const m = q.reduce((s, a) => s + a.sec, 0); return m ? Math.round(q.reduce((s, a) => s + a.pz, 0) / (m / 60) * 10) / 10 : null; })();
  const e = estLevel();
  const items = [[wk, 'minutes this week'], [known, 'words learned'], [pct == null ? '—' : pct + '%', 'right, last 7 days'], [wpm == null ? '—' : Math.round(wpm), 'words per minute'],
    [pc ? '≈' + (ps / pc).toFixed(1) + 's' : ppm != null ? ppm : '—', pc ? 'average pause' : 'pauses per minute'], [e.known ? '≈' + e.label.toLowerCase() : '—', 'approx level'], [T.streak(), T.streak() === 1 ? 'day streak' : 'days streak']];
  return '<section class="sec nums">' + items.map(x => '<div><div class="disp big">' + esc(String(x[0])) + '</div><p class="small muted">' + esc(x[1]) + '</p></div>').join('') + '</section>';
}


/* ---------- v4.2 units: list under the path, and the unit card #unit/<id> ---------- */
const IELTS = '<span class="ielts">ielts</span>';
function unitsHTML() {
  const us = T.units || []; if (!us.length) return '';
  const cur = T.unit(), levels = ['B1', 'B2', 'C1'];
  return '<section class="units" aria-label="units"><p class="kicker">units</p>' + levels.map(L => {
    const list = us.filter(u => u.level === L); if (!list.length) return '';
    const done = list.filter(u => T.unitDone(u.id)).length;
    return '<details class="more"' + (cur && cur.level === L ? ' open' : '') + '><summary><b class="disp lvl">' + L.toLowerCase() + '</b>&nbsp;<span class="muted small tnum">' + done + '/' + list.length + '</span></summary><ul class="ulist">' +
      list.map(u => { const p = T.unitPct(u.id) || 0, isCur = cur && cur.id === u.id;
        return '<li><a class="urow' + (isCur ? ' cur' : '') + '" href="#unit/' + u.id + '"' + (isCur ? ' aria-current="true"' : '') + '><span class="un tnum">' + T.unitNum(u) + '</span><span class="ut">' + esc(u.title.replace(/:.*$/, '')) + '</span><b class="tnum">' + p + '%</b><span class="ubar" aria-hidden="true"><i style="width:' + p + '%"></i></span></a></li>'; }).join('') + '</ul></details>';
  }).join('') + '</section>';
}
function unitView(main) {
  const id = (location.hash.split('/')[1] || '').replace(/[^a-z0-9]/g, ''), u = T.unitById(id) || T.unit();
  if (!u) { main.innerHTML = '<div class="empty">no units</div>'; return; }
  const r = (T.S.units || {})[u.id] || {}, pct = T.unitPct(u.id), gs = T.unitGrammar(u).map(g => T.topicById[g]).filter(Boolean), cur = T.unit();
  /* no data yet: no stats row at all (no dashes); once there is some, show only the numbers that exist */
  const part = (k, n) => typeof r[k] === 'number' ? '<span class="tnum">' + n + ' ' + r[k] + '%</span>' : '';
  const stats = (pct == null ? '' : '<b class="tnum">' + pct + '%</b>') + part('g', 'grammar') + part('w', 'words') + part('s', 'speaking') + part('t', 'task');
  const uq = T.unitQuestion(u), tried = u.qs.filter((q, i) => T.unitTries(u.id, 'q' + (i + 1))).length, tk = u.task;
  main.innerHTML = '<div class="row headrow"><a class="lnk back" href="#progress">← progress</a><p class="kicker">unit ' + Number(T.unitNum(u)) + ' · ' + u.level.toLowerCase() + (cur && cur.id === u.id ? ' · current' : '') + '</p></div>' +
    '<h1 class="disp unit-h">' + esc(u.title) + '</h1><p class="lead2 unit-ru">' + esc(u.ru) + '</p>' +
    (stats ? '<div class="row small muted unit-stats">' + stats + '</div>' : '') +
    '<section class="usec"><p class="kicker">grammar</p><div class="row chipsrow">' + (gs.length ? gs.map(g => '<button type="button" class="btn ghost sm" data-g="' + g.id + '">' + esc(g.title) + '</button>').join('') : '<span class="muted">—</span>') + '</div></section>' +
    '<section class="usec"><p class="kicker">words · ' + u.words.length + '</p><div class="list">' + u.words.map(w => '<div class="li"><div class="tx"><div class="en"><b>' + esc(w[0]) + '</b></div><div class="ru">' + esc(w[1]) + '</div></div>' + T.sayIcon(w[0]) + '</div>').join('') + '</div></section>' +
    '<section class="usec"><p class="kicker">speaking · ' + tried + ' of ' + u.qs.length + (uq.ielts ? ' ' + IELTS : '') + '</p><p class="prompt">' + esc(uq.prompt) + '</p><button type="button" class="btn" id="usp">speak</button></section>' +
    '<section class="usec"><p class="kicker">task · ' + (tk.type === 'write' ? 'writing' : tk.type === 'interpret' ? 'interpreting' : 'speaking') + ' · ' + (tk.words ? tk.words[0] + '–' + tk.words[1] + ' words' : T.fmtTime(tk.limit)) + '</p><p class="tprompt">' + esc(tk.prompt) + '</p><button type="button" class="btn" id="utk">' + (typeof r.t === 'number' ? 'try again' : 'do the task') + '</button></section>';
  T.$$('[data-g]', main).forEach(b => b.addEventListener('click', () => T.start('grammar', { topic: b.dataset.g })));
  $('#usp', main).addEventListener('click', () => T.start('speak', { task: uq }));
  $('#utk', main).addEventListener('click', () => T.startUnitTask(u));
}

function render(main) {
  const today = T.today();
  const last14 = []; for (let i = 13; i >= 0; i--) last14.push(dayMin(T.addDays(today, -i)));
  const totalMin = Math.round(Object.values(T.S.days).reduce((s, d) => s + (d.sec || 0), 0) / 60);
  const known = Object.values(T.S.cards).filter(c => !c.off && T.known(c)).length;
  const hasData = totalMin > 0 || Object.keys(T.S.days).some(dayActive) || sum('words') + sum('interpret') + sum('wwords') + known > 0;
  main.innerHTML = T.hero({ title: 'progress' }) + pathHTML() + unitsHTML() + (hasData ? numbersHTML(known) : '<div class="empty">no sessions yet<br><a class="lnk" href="#today">start today</a></div>') + (hasData && T.strandsHTML ? T.strandsHTML() : '') + '<div id="sections"></div>';
  const S = $('#sections', main);

  /* practice calendar: 12 weeks, one hue light to dark */
  const now = new Date(), dow = (now.getDay() + 6) % 7, start = T.addDays(today, -dow - 7 * 11);
  let cells = '', activeRows = [];
  for (let i = 0; i < 84; i++) {
    const d = T.addDays(start, i), future = T.dayNum(d) > T.todayNum(), m = dayMin(d), act = dayActive(d);
    const lv = future ? 'f' : !act ? 0 : m < 10 ? 1 : m < 25 ? 2 : 3;
    cells += '<i class="l' + lv + '"' + (future ? '' : ' data-tip="' + esc(fmtD(d) + ': ' + (act ? m + ' min' : 'no practice')) + '"') + '></i>';
    if (act && !future) { const c = (T.S.days[d] || {}).c || {}; activeRows.push([fmtD(d), m + ' min', String(c.review || 0), String(c.interpret || 0), String(c.speak || 0), String(c.write || 0)]); }
  }
  const cal = document.createElement('div');
  cal.innerHTML = section('y', 'calendar', '',
    '<div class="calwrap"><div class="calday"><span>Mo</span><span></span><span>We</span><span></span><span>Fr</span><span></span><span>Su</span></div><div class="cal2" role="img" aria-label="Practice calendar, 12 weeks">' + cells + '</div></div>' +
    '<div class="legend"><span>less</span><span><i class="sw l0"></i><i class="sw l1"></i><i class="sw l2"></i><i class="sw l3"></i></span><span>more</span></div>' +
    (activeRows.length ? table(['Day', 'Time', 'Cards', 'Interpreting', 'Speaking', 'Writing'], activeRows.reverse()) : ''));
  S.appendChild(cal);
  const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; cal.querySelector('.calwrap').appendChild(tip);
  /* a mouse shows the chip on hover; touch has no hover, so a tap writes the day into the fixed line under the calendar */
  const calnote = document.createElement('p'); calnote.className = 'calnote small muted'; calnote.setAttribute('aria-live', 'polite'); calnote.textContent = 'tap a day';
  cal.querySelector('.calwrap').after(calnote);
  cal.querySelector('.cal2').addEventListener('click', e => { const c = e.target.closest('[data-tip]'); if (c) calnote.textContent = c.dataset.tip; });
  cal.querySelector('.cal2').addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const c = e.target.closest('[data-tip]'); if (!c) { tip.hidden = true; return; }
    const w = cal.querySelector('.calwrap').getBoundingClientRect(), r = c.getBoundingClientRect();
    tip.textContent = c.dataset.tip; tip.hidden = false;
    tip.style.left = T.clamp(r.left - w.left + r.width / 2 - tip.offsetWidth / 2, 0, Math.max(0, w.width - tip.offsetWidth)) + 'px'; tip.style.top = Math.max(0, r.top - w.top - tip.offsetHeight - 8) + 'px';
  });
  cal.querySelector('.cal2').addEventListener('pointerleave', () => { tip.hidden = true; });

  /* speaking speed */
  const sp = T.attemptsList('speak').filter(a => a.wpm && a.wpm < 260).slice(-30);
  const spd = document.createElement('div');
  spd.innerHTML = section('r', 'speaking pace', '', '<div id="c1"></div>');
  S.appendChild(spd);
  if (sp.length >= 2) {
    lineChart($('#c1', spd), sp.map(a => ({ y: a.wpm, x: new Date(a.created).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }), v: a.wpm + ' wpm', tip: new Date(a.created).toLocaleDateString('en-US') + ' · ' + (a.title || '').slice(0, 60) })), { label: 'Speaking pace by attempt', lastLabel: p => p.y + ' wpm' });
    $('#c1', spd).insertAdjacentHTML('beforeend', table(['Date', 'Task', 'Words', 'Time', 'Words/min'], sp.slice().reverse().map(a => [new Date(a.created).toLocaleDateString('en-US'), (a.title || '').slice(0, 70), String(a.words || 0), T.fmtTime(a.sec || 0), String(a.wpm)])));
  } else $('#c1', spd).innerHTML = '<div class="empty">Needs two attempts.</div>';

  /* level */
  const lv = T.attemptsList().filter(a => (a.kind === 'speak' || a.kind === 'talk') && T.levelNum(a.level) != null).slice(-30);
  const lvd = document.createElement('div');
  lvd.innerHTML = section('b', 'speaking level', '', '<div id="c2"></div>');
  S.appendChild(lvd);
  if (lv.length >= 2) {
    lineChart($('#c2', lvd), lv.map(a => ({ y: T.levelNum(a.level), x: new Date(a.created).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }), v: a.level, tip: new Date(a.created).toLocaleDateString('en-US') + ' · ' + (a.title || '').slice(0, 60) })),
      { label: 'CEFR level by attempt', min: 1, max: 7, ticks: [[1, 'A2'], [3, 'B1'], [5, 'B2'], [7, 'C1']], lastLabel: p => T.levelName(p.y) });
  } else $('#c2', lvd).innerHTML = '<div class="empty">Needs two ratings.</div>';

  /* mistakes by type */
  const types = {};
  Object.values(T.S.cards).filter(c => c.deck === 'mistake' && !c.off).forEach(c => { const t = String((c.data || {}).type || 'other').toLowerCase(); const k = TYPE_RU[t] || (t.charAt(0).toUpperCase() + t.slice(1)); types[k] = (types[k] || 0) + 1; });
  const tr = Object.keys(types).map(k => ({ k, v: types[k] })).sort((a, b) => b.v - a.v).slice(0, 8);
  const mis = document.createElement('div');
  mis.innerHTML = section('r', 'common mistakes', '', tr.length ? hbars(tr) : '<div class="empty">Nothing yet.</div>');
  S.appendChild(mis);

  /* grammar mastery */
  const gr = (T.grammar || []).filter(g => (T.S.gram[g.id] || {}).n).map(g => ({ k: g.title, v: T.S.gram[g.id].best || 0 })).sort((a, b) => b.v - a.v);
  const rest = (T.grammar || []).filter(g => !(T.S.gram[g.id] || {}).n).map(g => g.title);
  const gm = document.createElement('div');
  gm.innerHTML = section('y', 'grammar', '', (gr.length ? hbars(gr, '%') : '<div class="empty">Nothing yet.</div>') + (rest.length ? '<p class="small muted note2">Not started: ' + esc(rest.join(', ')) + '.</p>' : ''));
  S.appendChild(gm);
}
T.views.progress = { render };
T.views.unit = { render: unitView };
})();
