/* Skipped: tasks put off with «can't listen» / «can't speak». Each one reopens the original task;
   finishing it removes it from the queue (the task itself calls T.undefer). */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const KIND = { listen: ["can't listen", 'headphones-off'], speak: ["can't speak", 'mic-off'] };
const VIEW = { speak: 'speaking', interpret: 'interpreting', aitalk: 'ai talk', shadow: 'echo', talk: 'conversation', level: 'level test', texts: 'texts', chunks: 'chunks' };
const day = ts => new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

function draw(main) {
  const D = T.deferred().slice().sort((a, b) => a.ts - b.ts), ready = D.filter(d => !T.blocked(d.kind));
  main.innerHTML = T.hero({ title: 'skipped' }) + '<div class="stage">' + (D.length
    ? '<p>' + (ready.length ? 'Отложенные задания ждут здесь без штрафа. Их можно сделать, когда получится говорить и слушать.' : 'Сейчас включён тихий режим, поэтому задания ждут.') + '</p><div class="row"><button type="button" class="btn full" id="sk-first"' + (ready.length ? '' : ' disabled') + '>Do in order</button></div>'
    : '<h2 class="disp">All done</h2><p>Сюда попадают задания, которые ты откладываешь кнопками «Can’t speak» и «Can’t listen».</p>') + '</div>' +
    (D.length ? '<div id="sk-list"></div>' : '');
  if (!D.length) return;
  T.moreList($('#sk-list', main), D, d => {
    const k = KIND[d.kind] || KIND.speak, name = esc(d.title || d.id);
    return '<div class="li"><button type="button" class="tx" data-open="' + esc(d.id) + '"' + (T.blocked(d.kind) ? ' disabled' : '') + '><b class="three">' + name + '</b><span class="small muted">' + esc(T.label(VIEW[d.view] || d.view)) + ', ' + k[0] + ', ' + day(d.ts) + '</span></button>' +
      '<button type="button" class="btn ghost icon" data-drop="' + esc(d.id) + '" aria-label="Remove: ' + name + '">' + T.icon.close + '</button></div>';
  });
  $('#sk-first', main).addEventListener('click', () => T.openDeferred(ready[0]));
  $('#sk-list', main).addEventListener('click', e => {
    const o = e.target.closest('[data-open]'), x = e.target.closest('[data-drop]');
    if (o) return T.openDeferred(D.find(d => d.id === o.dataset.open));
    if (!x) return;
    const d = D.find(y => y.id === x.dataset.drop), li = x.closest('.li'), go = T.flow(li.parentNode, { out: li });
    T.undefer(d.id); li.remove(); go(); if (!T.deferred().length) T.turn('soft', () => draw(main));
    T.toast('Removed', { label: 'undo', fn: () => { T.S.deferred.push(d); T.save(); T.emit('deferred'); T.turn('soft', () => draw(main)); } });
  });
}
T.views.skipped = { render: draw };
})();
