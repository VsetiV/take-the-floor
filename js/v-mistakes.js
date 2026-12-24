/* Mistakes: every mistake from Interpret, speaking, writing, conversations, grammar and drills in one place.
   Each one is a review card (deck "mistake"): fix the wrong sentence until it sticks. A mistake made again
   comes back today and its counter grows (core.js T.addMistake). Stored with the rest of the progress:
   on this device in the installed app, in the person's Claude account inside Claude. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;

T.mistakesDue = () => T.due('mistake');
const all = () => Object.values(T.S.cards).filter(c => c.deck === 'mistake' && c.data);
const typeKey = c => String(c.data.type || 'other');
const typeName = k => ((T.TYPE_RU || {})[k.toLowerCase()] || k).toLowerCase();
const srcName = s => { const n = (T.navItems || []).find(x => x[0] === s); return n ? n[1] : ''; };
const times = c => Math.max(1, +c.data.n || 1);
const statusOf = c => c.off ? 'off' : T.known(c) ? 'fixed' : times(c) > 1 || (c.lapses || 0) >= 2 ? 'again' : 'learn';
const NAMES = { all: 'All', due: 'Today', again: 'Repeating', learn: 'Learning', fixed: 'Fixed', off: 'Off' };
const ORDER = { new: 'Newest', often: 'Most frequent', due: 'Next review' };
const isDue = c => !c.off && c.due <= T.todayNum();
/* one word at the end of a row: when it comes back */
const when = c => c.off ? 'off' : isDue(c) ? 'today' : statusOf(c) === 'fixed' ? 'fixed' : 'in ' + T.ivlLabel(c.due - T.todayNum());
const drillMisses = () => Object.keys(((T.S.gram || {}).d_miss) || {}).length;

T.views.mistakes = {
  render(main) {
    const st = { f: 'all', type: '', q: '', sort: 'new' };
    let items = [], seen = [];
    main.innerHTML = T.hero({ title: 'mistakes' }) + '<div id="top"></div><section id="all"><div class="row headrow"><h2 class="disp" id="nall" aria-live="polite"></h2><button type="button" class="lnk" id="flt" aria-expanded="false" aria-controls="panel">Filter</button></div>' +
      '<div class="setbody" id="panel" hidden><input id="q" type="search" placeholder="Search mistakes" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Search mistakes"><div class="chips" id="sts" role="group" aria-label="Status"></div><div id="types"></div>' +
      '<p class="kicker">Order</p><div class="seg" id="srt" role="group" aria-label="Sort order">' + Object.keys(ORDER).map(k => '<button type="button" data-s="' + k + '" aria-pressed="' + (k === st.sort) + '">' + ORDER[k] + '</button>').join('') + '</div></div><div id="lst"></div></section>';
    const q = $('#q', main), panel = $('#panel', main), flt = $('#flt', main);
    let tmr = 0;
    flt.addEventListener('click', () => { const open = panel.hidden, go = T.flow($('#all', main), { out: open ? null : panel }); panel.hidden = !open; flt.setAttribute('aria-expanded', String(open)); flt.textContent = open ? 'Done' : 'Filter'; go(); });
    q.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { st.q = q.value.trim().toLowerCase(); list(); }, 160); });
    panel.addEventListener('click', e => {
      const b = e.target.closest('button'), d = b && b.dataset; if (!b) return;
      if (d.f) st.f = d.f; if (d.t) st.type = d.t === st.type ? '' : d.t; if (d.s) st.sort = d.s;
      list();
    });
    $('#lst', main).addEventListener('click', e => {
      const b = e.target.closest('[data-k]'); if (b) detail(b.dataset.k);
      if (e.target.closest('#these')) practice(seen.map(c => c.id));
    });
    T.viewOn('state', () => { if (!document.querySelector('.modal')) refresh(); });
    refresh();

    function practice(ids) { if (ids.length) T.start('review', { ids: T.shuffle(ids).slice(0, 20), back: 'mistakes' }); }
    /* what to do now: the mistakes that are due, then the numbers */
    function refresh() {
      items = all();
      const top = $('#top', main), active = items.filter(c => !c.off), due = active.filter(isDue).length, n = s => items.filter(c => statusOf(c) === s).length, dm = drillMisses();
      $('#all', main).hidden = !items.length;
      top.innerHTML = '<div class="stage">' + (items.length ? '<div class="stats line">' + [[due, 'today'], [active.length, 'in all'], [n('again'), 'repeating'], [n('fixed'), 'fixed']].map(x => '<div class="stat"><div class="num">' + x[0] + '</div><p>' + T.cap1(x[1]) + '</p></div>').join('') + '</div>'
        : '<h2 class="disp">No mistakes</h2><p lang="ru">Ошибок нет. Попрактикуйся: переводи с русского вслух, и то, что не получится, придёт сюда.</p>') +
        '<div class="row">' + (due ? '<button type="button" class="btn full" id="rv">Fix ' + T.count(due, 'mistake') + '</button>' : active.length ? '<button type="button" class="btn full" id="allp">All reviewed, practise more</button>' : items.length ? '' : '<a class="btn full" href="#interpret">Practise interpreting</a>') + '</div>' +
        (dm ? '<div class="row links"><button type="button" class="lnk" id="dm">' + T.count(dm, 'missed exercise') + '</button></div>' : '') + '</div>';
      const on = (id, fn) => { const b = $(id, top); if (b) b.addEventListener('click', fn); };
      on('#rv', () => T.start('review', { decks: ['mistake'], back: 'mistakes' }));
      on('#allp', () => practice(active.slice().sort((a, b) => times(b) - times(a) || (a.ease || 2.5) - (b.ease || 2.5)).slice(0, 40).map(c => c.id)));
      on('#dm', () => T.start('drills', { set: 'miss', n: 12 }));
      if (items.length) list();
    }
    function list() {
      const cnt = { all: 0, due: 0, again: 0, learn: 0, fixed: 0, off: 0 }, kinds = {};
      items.forEach(c => { const s = statusOf(c); cnt[s]++; if (s === 'off') return; cnt.all++; if (isDue(c)) cnt.due++; const k = typeKey(c); kinds[k] = (kinds[k] || 0) + 1; });
      if (st.f !== 'all' && !cnt[st.f]) st.f = 'all';
      if (st.type && !kinds[st.type]) st.type = '';
      const chip = (attr, k, name, n, on) => '<button type="button" class="chip" data-' + attr + '="' + esc(k) + '" aria-pressed="' + on + '">' + esc(name) + '&nbsp;<small>' + n + '</small></button>', ks = Object.keys(kinds).sort((a, b) => kinds[b] - kinds[a]);
      $('#sts', main).innerHTML = Object.keys(NAMES).filter(k => k === 'all' || cnt[k]).map(k => chip('f', k, NAMES[k], cnt[k], k === st.f)).join('');
      $('#types', main).innerHTML = ks.length > 1 ? '<p class="kicker">Type</p><div class="chips" role="group" aria-label="Mistake type">' + ks.map(k => chip('t', k, typeName(k), kinds[k], k === st.type)).join('') + '</div>' : '';
      T.$$('#srt button', main).forEach(b => b.setAttribute('aria-pressed', b.dataset.s === st.sort));
      seen = items.filter(c => (st.f === 'all' ? !c.off : st.f === 'due' ? isDue(c) : statusOf(c) === st.f) && (!st.type || typeKey(c) === st.type) && (!st.q || (c.data.wrong + ' ' + c.data.right + ' ' + (c.data.why || '')).toLowerCase().includes(st.q)));
      const last = c => c.data.last || c.created || 0;
      seen.sort(st.sort === 'often' ? (a, b) => times(b) - times(a) || (b.lapses || 0) - (a.lapses || 0) : st.sort === 'due' ? (a, b) => a.due - b.due : (a, b) => last(b) - last(a));
      const some = st.f !== 'all' || st.type || st.q, L = $('#lst', main);
      $('#nall', main).textContent = some ? T.count(seen.length, 'mistake') : 'All';
      L.innerHTML = !seen.length ? '<div class="empty">Nothing found</div>' : some && st.f !== 'off' ? '<div class="row"><button type="button" class="btn ghost" id="these">Practise these</button></div>' : '';
      if (seen.length) T.moreList(L, seen, c => { const src = srcName(c.data.src);
        return '<button type="button" class="li tile" data-k="' + esc(c.id) + '"><span class="tx"><del lang="en">' + esc(c.data.wrong) + '</del><br><ins lang="en">' + esc(c.data.right) + '</ins><br><span class="small muted">' + esc(typeName(typeKey(c))) + (src ? ', ' + esc(src) : '') + (times(c) > 1 ? ', ' + times(c) + ' times' : '') + '</span></span><span class="when">' + T.cap1(when(c)) + '</span></button>'; });
    }
    function detail(id) {
      const c = T.S.cards[id]; if (!c) return;
      const d = c.data, later = !c.off && !isDue(c);
      T.modal('<h2 class="disp">' + esc(typeName(typeKey(c))) + '</h2><p class="answer" lang="en"><del>' + esc(d.wrong) + '</del></p><div class="khead"><p class="answer" lang="en"><ins>' + esc(d.right) + '</ins></p>' + T.sayIcon(d.right) + '</div>' +
        (d.why ? '<div class="note">' + esc(d.why) + '</div>' : '') + (d.ctx ? '<p class="small muted">' + esc(d.ctx) + '</p>' : '') +
        '<p class="small muted">' + T.count(times(c), 'time') + ', ' + (c.off ? 'not in review' : 'next review ' + when(c).replace('fixed', 'in ' + T.ivlLabel(c.due - T.todayNum()))) + '</p>' +
        '<div class="row"><button type="button" class="btn" id="now">Fix now</button><button type="button" class="btn ghost" data-close>Close</button></div><div class="row links">' + (later ? '<button type="button" class="lnk" id="rst">Review today</button>' : '') +
        '<button type="button" class="lnk" id="off">' + (c.off ? 'Back to review' : 'Stop reviewing') + '</button><button type="button" class="lnk red" id="del">Delete</button></div>', (box, close) => {
        const on = (sel, fn) => { const b = $(sel, box); if (b) b.addEventListener('click', () => { close(); fn(); }); }, put = () => { T.touch('cards', id); refresh(); };
        on('#now', () => practice([id]));
        on('#rst', () => { c.reps = 0; c.ivl = 0; c.due = T.todayNum(); put(); T.toast('Back in review today'); });
        on('#off', () => { c.off = !c.off; if (!c.off && c.due < T.todayNum()) c.due = T.todayNum(); put(); });
        on('#del', () => { T.removeCard(id); refresh(); T.toast('Mistake deleted', { label: 'undo', fn: () => { T.S.cards[id] = c; put(); } }); });
      });
    }
  }
};
})();
