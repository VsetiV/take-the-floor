/* Skipped: tasks put off with «Не могу слушать» / «Не могу говорить». Each one reopens the original task;
   finishing it removes it from the queue (the task itself calls T.undefer). */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const KIND = { listen: ["can't listen", 'headphones-off', 'b'], speak: ["can't speak", 'mic-off', 'r'] };
const VIEW = { speak: 'speaking', interpret: 'interpreting', aitalk: 'ai talk', shadow: 'shadowing', talk: 'conversation', level: 'level test', texts: 'texts' };
const ico = n => (T.icoNames || []).indexOf(n) >= 0 ? T.ico(n, 18) + ' ' : '';

function draw(main) {
  const D = T.deferred().slice().sort((a, b) => a.ts - b.ts), q = T.set().quiet || '';
  const ready = D.filter(d => !T.blocked(d.kind));
  main.innerHTML = T.hero({ title: D.length ? 'skipped' : 'all done' }) +
    (D.length ? '<div class="row" style="margin:0 0 18px"><button type="button" class="btn" id="sk-first"' + (ready.length ? '' : ' disabled') + '>do in order</button>' +
      (q && !ready.length ? '<span class="small muted">quiet mode is on</span>' : '') + '</div>' : '') +
    '<div class="list" id="sk-list">' + D.map(d => {
      const k = KIND[d.kind] || KIND.speak, blocked = T.blocked(d.kind);
      return '<div class="li sk" data-id="' + esc(d.id) + '"><div class="tx"><div class="row" style="gap:8px;margin-bottom:4px"><span class="tag ' + k[2] + '">' + ico(k[1]) + esc(k[0]) + '</span><span class="tag o">' + esc(VIEW[d.view] || d.view) + '</span></div>' +
        '<div class="en"><b>' + esc(d.title || d.id) + '</b></div><div class="ru">' + esc(new Date(d.ts).toLocaleDateString('en-US', { day: 'numeric', month: 'long' })) + '</div></div>' +
        '<div class="row sk-act"><button type="button" class="btn sm' + (blocked ? ' ghost' : '') + '" data-open="' + esc(d.id) + '">open</button>' +
        '<button type="button" class="btn ghost sm" data-drop="' + esc(d.id) + '">remove</button></div></div>';
    }).join('') + '</div>';
  const f = $('#sk-first', main); if (f) f.addEventListener('click', () => T.openDeferred(ready[0]));
  const L = $('#sk-list', main);
  if (L) L.addEventListener('click', e => {
    const o = e.target.closest('[data-open]'), x = e.target.closest('[data-drop]');
    if (o) T.openDeferred(D.find(d => d.id === o.dataset.open));
    else if (x) { T.undefer(x.dataset.drop); T.toast('Removed'); draw(main); }
  });
}
T.views.skipped = { render: draw };
})();
