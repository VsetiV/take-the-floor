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
const typeName = k => (T.TYPE_RU || {})[k.toLowerCase()] || (k.charAt(0).toUpperCase() + k.slice(1));
const srcName = s => { const n = (T.navItems || []).find(x => x[0] === s); return n ? n[1] : ''; };
const times = c => Math.max(1, +c.data.n || 1);
const statusOf = c => c.off ? 'off' : T.known(c) ? 'fixed' : times(c) > 1 || (c.lapses || 0) >= 2 ? 'again' : 'learn';
const STATUS = { learn: ['learning', 'y'], again: ['repeating', 'r'], fixed: ['fixed', 'b'], off: ['off', 'o'] };
const ivl = d => d < 30 ? d + ' d' : d < 365 ? Math.round(d / 30) + ' mo' : Math.round(d / 365) + ' y';
const fmtDate = t => t ? new Date(t).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }) : '—';
const dueLabel = c => c.off ? '' : c.due <= T.todayNum() ? 'review today' : 'in ' + ivl(c.due - T.todayNum());
const drillMisses = () => Object.keys(((T.S.gram || {}).d_miss) || {}).length;

T.views.mistakes = {
  render(main) {
    const st = { f: 'all', type: '', q: '', sort: 'new', n: 40 };
    let items = [];
    main.innerHTML = '<div id="hd"></div><div id="types"></div>' +
      '<div class="row" style="gap:10px;margin:18px 0 14px"><input id="q" type="search" placeholder="Search mistakes" autocomplete="off" autocapitalize="off" spellcheck="false" style="flex:1 1 240px;min-width:0" aria-label="Search mistakes"></div>' +
      '<div class="chips" id="flt" role="group" aria-label="Status"></div>' +
      '<div class="row" style="justify-content:space-between;align-items:center;margin:12px 0"><p class="small muted" id="cnt" style="margin:0"></p><div class="seg" id="srt" role="group" aria-label="Sort order">' +
      [['new', 'newest'], ['often', 'most frequent'], ['due', 'due']].map(s => '<button type="button" data-s="' + s[0] + '" aria-pressed="' + (s[0] === st.sort) + '">' + s[1] + '</button>').join('') + '</div></div>' +
      '<div id="lst"></div>';
    const q = $('#q', main);
    let tmr = 0;
    q.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { st.q = q.value.trim().toLowerCase(); st.n = 40; list(); }, 160); });
    $('#flt', main).addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; st.f = b.dataset.f; st.n = 40; list(); });
    $('#types', main).addEventListener('click', e => {
      const b = e.target.closest('[data-t]'); if (b) { st.type = b.dataset.t === st.type ? '' : b.dataset.t; st.n = 40; types(); list(); return; }
      if (e.target.closest('#trT')) practice(items.filter(x => typeKey(x) === st.type && !x.off).map(x => x.id));
    });
    $('#srt', main).addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; st.sort = b.dataset.s; main.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); list(); });
    T.viewOn('state', () => { if (!document.querySelector('.modal')) refresh(); });
    refresh();

    function practice(ids) {
      if (!ids.length) { T.toast('Nothing to practice.'); return; }
      T.start('review', { ids: T.shuffle(ids).slice(0, 20), back: 'mistakes' });
    }
    function refresh() {
      items = all();
      const due = T.mistakesDue().length, active = items.filter(c => !c.off), fixed = items.filter(c => statusOf(c) === 'fixed').length;
      const again = items.filter(c => statusOf(c) === 'again').length, dm = drillMisses();
      $('#hd', main).innerHTML = T.hero({ title: 'mistakes',
        extra: '<div class="row" style="margin-top:16px">' + (due ? '<button type="button" class="btn" id="rv">fix mistakes (' + due + ')</button>' : active.length ? '<span class="tag o">all reviewed</span><button type="button" class="btn ghost" id="allp">practice more</button>' : '') +
          (dm ? '<button type="button" class="btn ghost" id="dm">missed exercises (' + dm + ')</button>' : '') + '</div>' }) +
        (items.length ? '<div class="stats"><div class="stat"><div class="num">' + active.length + '</div><p>in progress</p></div><div class="stat"><div class="num">' + due + '</div><p>due today</p></div>' +
          '<div class="stat"><div class="num">' + again + '</div><p>repeating</p></div><div class="stat"><div class="num">' + fixed + '</div><p>fixed</p></div></div>' : '');
      const rv = $('#rv', main); if (rv) rv.addEventListener('click', () => T.start('review', { decks: ['mistake'], back: 'mistakes' }));
      const ap = $('#allp', main); if (ap) ap.addEventListener('click', () => practice(active.slice().sort((a, b) => times(b) - times(a) || (a.ease || 2.5) - (b.ease || 2.5)).slice(0, 40).map(c => c.id)));
      const d = $('#dm', main); if (d) d.addEventListener('click', () => T.start('drills', { set: 'miss', n: 12 }));
      types(); list();
    }
    function types() {
      const cnt = {};
      items.forEach(c => { if (!c.off) { const k = typeKey(c); cnt[k] = (cnt[k] || 0) + 1; } });
      const ks = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
      if (st.type && !cnt[st.type]) st.type = '';
      $('#types', main).innerHTML = ks.length < 2 && !st.type ? '' : '<p class="kicker" style="margin:22px 0 8px">by type</p><div class="chips" role="group" aria-label="Mistake type">' +
        ks.map(k => '<button type="button" class="chip" data-t="' + esc(k) + '" aria-pressed="' + (k === st.type) + '">' + esc(typeName(k)) + '&nbsp;<small>' + cnt[k] + '</small></button>').join('') + '</div>' +
        (st.type ? '<div class="row" style="margin-top:10px"><button type="button" class="btn sm" id="trT">practice: ' + esc(typeName(st.type)) + ' (' + Math.min(20, cnt[st.type]) + ')</button></div>' : '');
    }
    function list() {
      const cnt = { all: 0, due: 0, again: 0, learn: 0, fixed: 0, off: 0 };
      items.forEach(c => { const s = statusOf(c); cnt[s]++; if (s !== 'off') { cnt.all++; if (c.due <= T.todayNum()) cnt.due++; } });
      if (st.f !== 'all' && !cnt[st.f]) st.f = 'all';
      $('#flt', main).innerHTML = [['all', 'all'], ['due', 'due'], ['again', 'repeating'], ['learn', 'learning'], ['fixed', 'fixed'], ['off', 'off']].filter(f => f[0] === 'all' || f[0] === st.f || cnt[f[0]])
        .map(f => '<button type="button" class="chip" data-f="' + f[0] + '" aria-pressed="' + (f[0] === st.f) + '">' + f[1] + '&nbsp;<small>' + cnt[f[0]] + '</small></button>').join('');
      let v = items.filter(c => { const s = statusOf(c); return st.f === 'all' ? s !== 'off' : st.f === 'due' ? s !== 'off' && c.due <= T.todayNum() : s === st.f; });
      if (st.type) v = v.filter(c => typeKey(c) === st.type);
      if (st.q) v = v.filter(c => (c.data.wrong + ' ' + c.data.right + ' ' + (c.data.why || '')).toLowerCase().indexOf(st.q) >= 0);
      if (st.sort === 'often') v.sort((a, b) => times(b) - times(a) || (b.lapses || 0) - (a.lapses || 0));
      else if (st.sort === 'due') v.sort((a, b) => a.due - b.due);
      else v.sort((a, b) => (b.data.last || b.created || 0) - (a.data.last || a.created || 0));
      $('#cnt', main).textContent = v.length + ' ' + (v.length === 1 ? 'mistake' : 'mistakes') + (st.q ? ' matching “' + st.q + '”' : '');
      const L = $('#lst', main);
      if (!items.length) L.innerHTML = '<div class="empty"><p><b>No mistakes yet.</b></p><p class="row"><a class="btn" href="#interpret">interpret</a><a class="btn ghost" href="#drills">drills</a></p></div>';
      else if (!v.length) L.innerHTML = '<p class="muted">Nothing found.</p>';
      else L.innerHTML = '<div class="list">' + v.slice(0, st.n).map(c => {
        const s = STATUS[statusOf(c)], src = srcName(c.data.src), n = times(c);
        return '<button type="button" class="li tile" data-k="' + esc(c.id) + '"><span class="tx"><span lang="en"><del>' + esc(c.data.wrong) + '</del></span><br><span lang="en"><ins>' + esc(c.data.right) + '</ins></span><br>' +
          '<span class="small muted">' + esc(typeName(typeKey(c))) + (src ? ' · ' + esc(src) : '') + ' · ' + fmtDate(c.data.last || c.created) + '</span></span>' +
          '<span style="text-align:right;flex:none">' + (n > 1 ? '<span class="tag r">×' + n + '</span> ' : '') + '<span class="tag ' + s[1] + '">' + s[0] + '</span>' + (statusOf(c) !== 'off' ? '<br><span class="small muted">' + dueLabel(c) + '</span>' : '') + '</span></button>';
      }).join('') + '</div>' + (v.length > st.n ? '<div class="row" style="margin-top:12px"><button type="button" class="btn ghost" id="moreL">show more (' + (v.length - st.n) + ')</button></div>' : '');
      L.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => detail(b.dataset.k)));
      const m = $('#moreL', main); if (m) m.addEventListener('click', () => { st.n += 80; list(); });
    }
    function detail(id) {
      const c = T.S.cards[id]; if (!c) return;
      const d = c.data, src = srcName(d.src), nd = c.off ? '—' : c.due <= T.todayNum() ? 'today' : T.addDays(T.today(), c.due - T.todayNum()).split('-').reverse().join('.');
      T.modal('<p class="kicker">' + esc(typeName(typeKey(c))) + (src ? ' · ' + esc(src) : '') + '</p><h2 class="disp">mistake</h2>' +
        '<p class="answer" lang="en" style="margin-top:12px"><del>' + esc(d.wrong) + '</del></p><p class="answer" lang="en"><ins>' + esc(d.right) + '</ins></p>' +
        (d.why ? '<div class="note" style="margin-top:10px">' + esc(d.why) + '</div>' : '') + (d.ctx ? '<p class="small muted" style="margin-top:8px">Context: ' + esc(d.ctx) + '</p>' : '') +
        '<div class="kv"><span>Seen</span><b>' + times(c) + (times(c) === 1 ? ' time' : ' times') + '</b></div><div class="kv"><span>First time</span><b>' + fmtDate(d.first || c.created) + '</b></div>' +
        '<div class="kv"><span>Last time</span><b>' + fmtDate(d.last || c.created) + '</b></div><div class="kv"><span>Fixed in a row</span><b>' + (c.reps || 0) + '</b></div>' +
        '<div class="kv"><span>Status</span><b>' + STATUS[statusOf(c)][0] + '</b></div><div class="kv"><span>Next review</span><b>' + nd + '</b></div>' +
        '<div class="row" style="margin-top:16px">' + T.sayBtn(d.right, 'Listen') + '<button type="button" class="btn" id="now">fix now</button>' +
        '<button type="button" class="btn ghost" id="rst">relearn</button><button type="button" class="btn ghost" id="off">' + (c.off ? 'back to review' : 'stop reviewing') + '</button>' +
        '<button type="button" class="btn ghost" id="del">delete</button><button type="button" class="btn" data-close>close</button></div>', (box, close) => {
        $('#now', box).addEventListener('click', () => { close(); practice([id]); });
        $('#rst', box).addEventListener('click', () => { c.reps = 0; c.ivl = 0; c.due = T.todayNum(); c.off = false; T.touch('cards', id); close(); T.toast('Back in review today'); refresh(); });
        $('#off', box).addEventListener('click', () => { c.off = !c.off; if (!c.off && c.due < T.todayNum()) c.due = T.todayNum(); T.touch('cards', id); close(); refresh(); });
        const del = $('#del', box);
        del.addEventListener('click', () => {
          if (del.dataset.sure !== '1') { del.dataset.sure = '1'; del.textContent = 'delete for good?'; return; }
          T.removeCard(id); close(); T.toast('Mistake deleted'); refresh();
        });
      });
    }
  }
};
})();
