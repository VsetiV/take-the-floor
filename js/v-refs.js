/* References: the textbooks the course follows, the research behind the method,
   the dictionaries used for checking, and the open sources of the material. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc;
const GROUPS = [
  ['textbooks', 'textbooks', 'Курс идёт по программе этих учебников: темы, грамматика, типы упражнений. Тексты и примеры написаны заново.'],
  ['method', 'method', 'Исследования, на которых построены план дня, повторение, исправление ошибок и тренировка беглости.'],
  ['dictionaries', 'dictionaries', 'По ним проверены переводы, примеры и уровни слов.']
];
const item = (title, by, url, note) => '<li class="ref">' +
  '<p class="ref-t">' + (url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(title) + '</a>' : esc(title)) + '</p>' +
  (by ? '<p class="ref-by">' + esc(by) + '</p>' : '') +
  (note ? '<p class="ref-n">' + esc(note) + '</p>' : '') + '</li>';

function render(main) {
  const R = T.references || [];
  main.innerHTML = T.hero({ title: 'references' }) +
    GROUPS.map(g => {
      const L = R.filter(r => r[0] === g[0]);
      return L.length ? '<section class="refs"><h2 class="disp">' + esc(g[1]) + '</h2><p class="small muted">' + esc(g[2]) + '</p><ol>' +
        L.map(r => item(r[1], r[2], r[3], r[4])).join('') + '</ol></section>' : '';
    }).join('') +
    '<section class="refs"><h2 class="disp">material</h2><p class="small muted">Фразы, примеры и задания написаны для приложения. Слова карточек — из открытых списков и Викисловаря (CC BY-SA 4.0). Статьи — из изданий с открытой лицензией, автор и лицензия указаны.</p><ol>' +
    (T.sources || []).map(s => item(s[0], '', s[1], s[2])).join('') + '</ol></section>';
}
T.views.refs = { render };
})();
