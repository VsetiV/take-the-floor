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
const table = (head, rows) => '<details class="more"><summary>table</summary><div style="overflow-x:auto;margin-top:8px"><table class="t"><thead><tr>' + head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div></details>';
const section = (bar, title, sub, body) => '<section style="margin:0 0 40px"><div class="bar ' + bar + '" style="width:64px"></div><h2 class="disp">' + title + '</h2>' + (sub ? '<p class="muted" style="margin:8px 0 16px">' + sub + '</p>' : '') + body + '</section>';

function render(main) {
  const today = T.today();
  const last14 = []; for (let i = 13; i >= 0; i--) last14.push(dayMin(T.addDays(today, -i)));
  const totalMin = Math.round(Object.values(T.S.days).reduce((s, d) => s + (d.sec || 0), 0) / 60);
  const known = Object.values(T.S.cards).filter(c => !c.off && T.known(c)).length;
  const tiles = [['r', T.streak(), (T.streak() === 1 ? 'day streak' : 'days streak')], ['', totalMin, 'minutes of practice'], ['b', sum('words'), 'words spoken'], ['y', sum('interpret'), 'phrases interpreted'], ['r', sum('wwords'), 'words written'], ['b', known, 'phrases and terms learned']];
  const hasData = totalMin > 0 || Object.keys(T.S.days).some(dayActive) || sum('words') + sum('interpret') + sum('wwords') + known > 0;
  main.innerHTML = T.hero({ title: 'progress' }) +
    (hasData ? '<div class="stats">' + tiles.map(t => '<div class="stat"><div class="bar ' + t[0] + '"></div><div class="num">' + t[1] + '</div><p>' + esc(t[2]) + '</p></div>').join('') + '</div>' : '<div class="empty">no sessions yet<br><a class="lnk" href="#today">start today</a></div>') + (hasData && T.strandsHTML ? T.strandsHTML() : '') + '<div id="sections"></div>';
  const S = $('#sections', main);

  /* practice calendar: 12 weeks, one hue light to dark */
  const now = new Date(), dow = (now.getDay() + 6) % 7, start = T.addDays(today, -dow - 7 * 11);
  let cells = '', activeRows = [];
  for (let i = 0; i < 84; i++) {
    const d = T.addDays(start, i), future = T.dayNum(d) > T.todayNum(), m = dayMin(d), act = dayActive(d);
    const lv = future ? 'f' : !act ? 0 : m < 10 ? 1 : m < 25 ? 2 : 3;
    cells += '<i class="l' + lv + '"' + (future ? '' : ' data-tip="' + esc(fmtD(d) + ': ' + (act ? m + ' min' : 'no practice')) + '" aria-label="' + esc(fmtD(d) + ', ' + m + ' min') + '"') + '></i>';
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
  gm.innerHTML = section('y', 'grammar', '', (gr.length ? hbars(gr, '%') : '<div class="empty">Nothing yet.</div>') + (rest.length ? '<p class="small muted" style="margin-top:12px">Not started: ' + esc(rest.join(', ')) + '.</p>' : ''));
  S.appendChild(gm);
}
T.views.progress = { render };
})();
