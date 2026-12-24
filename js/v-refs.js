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
  const part = (title, about, L) => L.length ? T.fold(title, String(L.length), '<p class="small muted">' + esc(about) + '</p><ol class="refs">' + L.join('') + '</ol>') : '';
  main.innerHTML = T.hero({ title: 'references' }) + '<div class="uparts">' +
    GROUPS.map(g => part(g[1], g[2], (T.references || []).filter(r => r[0] === g[0]).map(r => item(r[1], r[2], r[3], r[4])))).join('') +
    part('material', 'Фразы, примеры и задания написаны для приложения. Слова карточек взяты из открытых списков и Викисловаря (CC BY-SA 4.0). Статьи взяты из изданий с открытой лицензией, автор и лицензия указаны.', (T.sources || []).map(s => item(s[0], '', s[1], s[2]))) + '</div>';
}
T.views.refs = { render };
})();
