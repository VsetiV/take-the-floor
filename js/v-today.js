/* Today: the daily plan and the method; Preferences. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;

const METHOD = [
  ['r', 'Interpret', 'Перевод вслух', 'Русская фраза, и сразу по-английски вслух. Главный мост между пассивом и речью: вы достаёте слова из памяти, а не узнаёте их.'],
  ['y', 'Shadowing', 'Повтор за диктором', 'Слушаете фразу и тут же повторяете с той же интонацией. Ставит ритм, произношение и готовые конструкции.'],
  ['r', 'Take the floor', 'Говорение с разбором', 'Ответ по таймеру, разбор Claude, затем та же тема ещё раз. Вторая попытка закрепляет исправления в речи.'],
  ['b', '4/3/2', 'Спринт беглости', 'Одна тема три раза подряд, каждый раз быстрее. Содержание уже готово, поэтому мозг тренирует скорость.'],
  ['y', 'Writing', 'Письмо и переписывание', 'Абзац или эссе, разбор, новая версия с учётом правок.'],
  ['b', 'Review', 'Интервальное повторение', 'Фразы, термины и ваши собственные ошибки возвращаются как раз тогда, когда начинают забываться.'],
  ['r', 'Conversation', 'Живой разговор', 'Ролевые ситуации и свободный чат с Claude, а на iPhone ещё и голосовой режим Claude.']
];
const methodHTML = () => '<div class="method">' + METHOD.map((m, i) => '<div class="step"><span class="dot ' + m[0] + '">' + (i + 1) + '</span><div><h3>' + esc(m[1]) + ' · ' + esc(m[2]) + '</h3><p style="margin:0">' + esc(m[3]) + '</p></div></div>').join('') + '</div>';
const seg = (key, opts, val) => '<div class="seg" data-key="' + key + '">' + opts.map(o => '<button type="button" data-v="' + esc(o[0]) + '" aria-pressed="' + (String(o[0]) === String(val)) + '">' + esc(o[1]) + '</button>').join('') + '</div>';
const row = (title, desc, ctrl) => '<div class="prefrow"><div><h3>' + esc(title) + '</h3>' + (desc ? '<p class="small" style="margin:0">' + desc + '</p>' : '') + '</div><div>' + ctrl + '</div></div>';
const sw = (key, on) => '<button type="button" class="switch" role="switch" data-sw="' + key + '" aria-checked="' + !!on + '" aria-label="' + key + '"></button>';
T.applyTheme = () => { const t = T.set().theme; if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme'); };

/* ================= daily plan ================= */
function agenda() {
  const s = T.set(), m = +s.minutes || 25, c = T.day().c || {}, odd = T.todayNum() % 2 === 1;
  const newAvail = Math.min(T.newLeftToday(), T.wordOrder().filter(id => !T.S.cards[id]).length);
  const rv = T.due().length + newAvail, items = [];
  items.push({ t: 'Повторение', d: rv ? rv + ' ' + T.plural(rv, 'карточка', 'карточки', 'карточек') + ': фразы, термины, ваши ошибки' : 'Всё повторено', min: T.clamp(Math.round(rv / 3), 2, 10), ok: rv === 0, go: () => T.go('review'), col: 'b' });
  const nI = m >= 40 ? 12 : m >= 25 ? 8 : 5;
  items.push({ t: 'Перевод вслух', d: nI + ' фраз с русского на английский', min: Math.round(nI * 0.7), ok: (c.interpret || 0) >= nI, go: () => T.start('interpret', { n: nI }), col: 'r' });
  if (m >= 25) { const tid = T.pickText(), tx = T.textById[tid]; items.push({ t: 'Shadowing', d: '«' + tx.title + '»: повтор за диктором и пересказ', min: 7, ok: (c.shadow || 0) >= 1, go: () => T.start('shadow', { text: tid }), col: 'y' }); }
  const sk = m >= 40 ? 'long' : m >= 25 ? (odd ? 'debate' : 'long') : 'q';
  items.push({ t: 'Говорение с разбором', d: { q: 'Вопрос: 45 секунд, разбор, вторая попытка', long: 'Монолог: минута на подготовку, две на рассказ', debate: 'Дебаты: 90 секунд за или против' }[sk], min: m >= 25 ? 7 : 4, ok: (c.speak || 0) >= 1, go: () => T.start('speak', { kind: sk }), col: 'r' });
  const wt = T.weakTopic && T.weakTopic();
  const gItem = wt ? { t: 'Грамматика', d: wt.title + ': правило, ловушки, упражнения', min: 6, ok: (c.grammar || 0) >= 1, go: () => T.start('grammar', { topic: wt.id }), col: 'b' } : null;
  const wItem = { t: 'Письмо', d: 'Абзац на 80–130 слов с разбором', min: 12, ok: (c.write || 0) >= 1, go: () => T.start('write', { kind: 'para' }), col: 'y' };
  const dr = T.drillPick && T.drillPick(), dn = m >= 40 ? 20 : 10;
  const dItem = dr ? { t: 'Тренажёр', d: dr.title + ': ' + dn + ' заданий с мгновенной проверкой', min: m >= 40 ? 7 : 4, ok: (c.drills || 0) >= 1, go: () => T.start('drills', { set: dr.id, n: dn }), col: 'y' } : null;
  if (dItem && (m >= 25 || !odd || !gItem)) items.push(dItem);
  if (m >= 40) { if (gItem) items.push(gItem); items.push(wItem); items.push({ t: 'Разговор с Claude', d: 'Ролевая ситуация или свободный чат', min: 6, ok: (c.talk || 0) + (c.tutor || 0) >= 1, go: () => T.go('talk'), col: 'b' }); }
  else if (m >= 25) items.push(odd || !gItem ? wItem : gItem);
  else if (odd && gItem) items.push(gItem);
  return items;
}

function onboarding(main) {
  const st = { minutes: 25, goal: 'uni', explain: 'ru' };
  main.innerHTML = '<div id="onb">' + T.hero({ kicker: 'Take the Floor · английский для политолога', title: '→ Заговорить<br>свободно', claim: 'Вы понимаете на B2, а говорите на A2: пассивные знания сами в речь не переходят. Здесь вы каждый день переводите вслух, повторяете за диктором, говорите по таймеру и пишете, а Claude разбирает ошибки.', pic: T.pic.speak(0) }) +
    '<h2 class="disp" style="margin-bottom:16px">Метод —</h2>' + methodHTML() +
    '<section class="card r" style="margin-top:30px"><p class="kicker">Настройка за 10 секунд</p>' +
    row('Сколько времени в день', 'План на день подстроится под это время.', seg('minutes', [[15, '15 мин'], [25, '25 мин'], [40, '40 мин']], st.minutes)) +
    row('Цель', '', seg('goal', [['uni', 'Учёба'], ['ielts', 'IELTS'], ['general', 'Общий']], st.goal)) +
    row('Объяснения ошибок', '', seg('explain', [['ru', 'По-русски'], ['en', 'In English']], st.explain)) +
    '<div class="row" style="margin-top:20px"><button class="btn red" id="start" type="button">Начать</button><button class="btn ghost" id="odiag" type="button">Сначала диагностика грамматики</button></div></section></div>';
  $('#onb', main).addEventListener('click', e => {
    const b = e.target.closest('.seg [data-v]');
    if (b) { const k = b.parentNode.dataset.key; st[k] = k === 'minutes' ? +b.dataset.v : b.dataset.v; T.$$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
    const go = e.target.closest('#start, #odiag'); if (!go) return;
    T.saveSettings(Object.assign({ onboarded: true }, st));
    if (go.id === 'odiag') T.start('grammar', { diag: true }); else T.rerender();
  });
}

function todayView(main) {
  if (!T.set().onboarded) return onboarding(main);
  const items = agenda(), done = items.filter(x => x.ok).length, streak = T.streak(), m = T.set().minutes;
  const first = items.findIndex(x => !x.ok), left = items.filter(x => !x.ok).reduce((a, x) => a + x.min, 0);
  const dateStr = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  const known = Object.values(T.S.cards).filter(c => !c.off && T.known(c)).length;
  const wpm = Math.max(0, ...T.attemptsList('speak').map(a => a.wpm || 0).filter(w => w < 260));
  main.innerHTML = T.hero({ kicker: 'Сегодня · ' + dateStr, title: done === items.length ? '→ План<br>выполнен' : '→ План<br>на ' + m + ' минут', claim: done === items.length ? 'Отличная работа. Можно остановиться или поговорить с Claude: живая практика лишней не бывает.' : done ? 'Сделано ' + done + ' из ' + items.length + '. Осталось примерно ' + left + ' мин.' : 'Короткие шаги от повторения к живой речи. Начните с первого.', pic: T.pic.today(streak, done, items.length) }) +
    '<div class="agenda" id="ag">' + items.map((x, i) => '<div class="it' + (x.ok ? ' ok' : '') + '"><span class="dot ' + (x.ok ? 'done' : x.col) + '">' + (x.ok ? '✓' : i + 1) + '</span><div class="tx"><h3>' + esc(x.t) + '</h3><p>' + esc(x.d) + ' · ~' + x.min + ' мин</p></div><button class="btn sm ' + (x.ok ? 'ghost' : i === first ? 'red' : '') + '" type="button" data-i="' + i + '">' + (x.ok ? 'Ещё раз' : 'Начать') + '</button></div>').join('') + '</div>' +
    '<div class="stats" style="margin-top:34px"><div class="stat"><div class="bar r"></div><div class="num">' + T.due().length + '</div><p>карточек ждут повторения</p></div><div class="stat"><div class="bar"></div><div class="num">' + known + '</div><p>фраз и терминов выучено</p></div>' +
    '<div class="stat"><div class="bar y"></div><div class="num">' + T.minutesToday() + '</div><p>минут практики сегодня</p></div><div class="stat"><div class="bar b"></div><div class="num">' + (wpm || '—') + '</div><p>лучший темп, слов в минуту</p></div></div>' +
    '<div id="notes"></div><details class="more"><summary>Как здесь учиться говорить</summary><div style="margin-top:12px">' + methodHTML() + '</div></details>';
  $('#ag', main).addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) items[+b.dataset.i].go(); });
  const notes = $('#notes', main);
  const upd = () => {
    const b = T.aiBlock(); let h = '';
    if (b === 'no_key') { if (!T.set().hideKeyNote) h += '<div class="note b"><b>Разбор речи и письма делает Claude.</b> В установленном приложении он работает по вашему ключу Claude API: <a href="#prefs">добавить ключ в настройках</a>. Без ключа все упражнения работают, а задание для разбора можно скопировать в обычный чат Claude. <button class="btn ghost sm" type="button" id="hidekey" style="margin-top:8px">Понятно, скрыть</button></div>'; }
    else if (b && b !== 'unavailable') h += '<div class="note r">' + esc(T.aiBlockMsg()) + '</div>';
    if (b === 'unavailable' && Date.now() - T.bootAt > 8000) h += '<div class="note b"><b>Разбор речи и письма делает Claude.</b> Он работает, когда приложение открыто в Claude: на claude.ai, в приложении Claude для Windows или iPhone. Остальные упражнения работают везде.</div>';
    if (T.sync.note) h += '<div class="note">' + esc(T.sync.note) + '</div>';
    notes.innerHTML = h;
    const hk = $('#hidekey', notes); if (hk) hk.addEventListener('click', () => { T.saveSettings({ hideKeyNote: true }); upd(); });
  };
  upd(); T.viewOn('cap', upd); T.viewOn('sync', upd);
  const tm = setTimeout(() => { if (notes.isConnected) upd(); }, 9000); void tm;
}
T.views.today = { render: todayView };

/* ================= preferences ================= */
function prefsView(main) {
  const s = T.set(), tts = !!T.cap.tts;
  const own = !T.inClaude;
  main.innerHTML = '<div id="pv">' + T.hero({ kicker: 'Preferences', title: '→ Настройки', claim: own ? 'Время, цель, голос и работа Claude. Всё сохраняется на этом устройстве, а перенести прогресс можно файлом.' : 'Время, цель, голос и работа Claude. Всё сохраняется и синхронизируется между устройствами.', pic: T.pic.prefs() }) +
    '<section style="margin-bottom:30px"><div class="bar r" style="width:64px"></div><h2 class="disp">Занятия —</h2>' +
    row('Время в день', 'От этого зависит план на странице Today.', seg('minutes', [[15, '15'], [25, '25'], [40, '40 мин']], s.minutes)) +
    row('Цель', 'Влияет на разбор: для IELTS Claude добавляет оценку по шкале band.', seg('goal', [['uni', 'Учёба'], ['ielts', 'IELTS'], ['general', 'Общий']], s.goal)) +
    row('Упор в материалах', 'Какие новые фразы и слова приходят в повторение. «Политология»: больше терминов и языка СМИ, но каждый день есть и бытовой английский. «Поровну»: половина на половину. «Жизнь»: больше разговорных фраз.', seg('focus', [['pol', 'Политология'], ['mix', 'Поровну'], ['gen', 'Жизнь']], s.focus)) +
    row('Объяснения ошибок', '', seg('explain', [['ru', 'По-русски'], ['en', 'In English']], s.explain)) +
    row('Новых карточек в день', 'Фразы и термины из словаря, которые добавляются в повторение.', seg('newPerDay', [[4, '4'], [8, '8'], [12, '12'], [16, '16']], s.newPerDay)) + '</section>' +
    '<section style="margin-bottom:30px" id="claudeSec"><div class="bar b" style="width:64px"></div><h2 class="disp">Claude —</h2>' +
    (own ? '<div class="prefrow" style="grid-template-columns:1fr"><div><h3>Ключ Claude API</h3>' +
      '<p class="small muted">Вне Claude приложение обращается к Claude по вашему ключу API. Ключ хранится только на этом устройстве и уходит только в Anthropic. Как получить: войдите в <a href="https://platform.claude.com/" target="_blank" rel="noopener">Claude Console</a> (это отдельный аккаунт, не подписка claude.ai) → пополните баланс на несколько долларов → раздел <b>API Keys</b> → <b>Create Key</b> → скопируйте ключ сюда. Для спокойствия задайте в Console месячный лимит расходов.</p>' +
      '<div class="keyrow"><input type="password" id="akey" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + (T.apiKey() ? esc(T.apiKeyHint()) + ' (сохранён)' : 'sk-ant-…') + '" aria-label="Ключ Claude API"><button class="btn ghost sm" type="button" id="akshow">Показать</button><button class="btn sm" type="button" id="aksave">Сохранить</button></div>' +
      '<div class="row" style="margin-top:10px"><button class="btn ghost sm" type="button" id="aktest"' + (T.apiKey() ? '' : ' disabled') + '>Проверить ключ</button><button class="btn ghost sm" type="button" id="akdel"' + (T.apiKey() ? '' : ' disabled') + ' style="border-color:var(--red);color:var(--red)">Удалить ключ</button></div>' +
      '<p class="small" id="akst" role="status" style="margin:8px 0 0">' + (T.apiKey() ? 'Ключ сохранён: ' + esc(T.apiKeyHint()) : 'Ключ не добавлен: проверка ответов и чат с Claude выключены. Остальные упражнения работают.') + '</p>' +
      '<p class="small muted" style="margin:8px 0 0">Сколько стоит: Haiku 5.5 — $0,10 за миллион входных токенов и $0,50 за миллион выходных. 30 запросов в день — примерно полдоллара в месяц. Sonnet 5.5 примерно в 20 раз дороже: около $10 в месяц при той же нагрузке.</p></div></div>' : '') +
    row('Модель', 'Все запросы идут с низкими настройками (low effort). Haiku расходует меньше всего, Sonnet точнее в разборе.' + (own ? ' Для Sonnet включена подстраховка Anthropic: при отдельных видах отказа запрос сам продолжается на модели Sonnet 5.' : ''), seg('model', [['haiku', 'Haiku 5.5'], ['sonnet', 'Sonnet 5.5']], s.model)) +
    row('Лимит запросов в день', 'Общий для всего приложения: чат, проверка перевода, разбор речи и письма. Сегодня использовано: <b id="used">' + T.aiUsed() + '</b>.', seg('aiLimit', [[20, '20'], [30, '30'], [50, '50']], s.aiLimit)) +
    row('Проверять ответы автоматически', 'Если выключить, разбор запускается по кнопке: запросы расходуются медленнее.', sw('autoCheck', s.autoCheck)) + '</section>' +
    '<section style="margin-bottom:30px"><div class="bar y" style="width:64px"></div><h2 class="disp">Голос —</h2>' +
    row('Озвучивать ответы автоматически', 'Правильные варианты и реплики собеседника звучат сами.', sw('autoSpeak', s.autoSpeak)) +
    (tts ? row('Голос Claude', '', seg('voice', [['', 'Авто'], ['buttery', 'Buttery'], ['airy', 'Airy'], ['glassy', 'Glassy'], ['rounded', 'Rounded']], s.voice)) : row('Акцент', 'Голос браузера или системы.', seg('accent', [['en-GB', 'British'], ['en-US', 'American']], s.accent))) +
    row('Скорость речи', '', seg('rate', [[0.8, '0.8×'], [0.9, '0.9×'], [0.95, '0.95×'], [1, '1×'], [1.1, '1.1×']], s.rate)) +
    '<div class="row" style="margin-top:12px"><button class="btn ghost sm" type="button" id="test">' + T.icon.play + ' Проверить голос</button></div>' +
    row('Оформление', '', seg('theme', [['', 'Авто'], ['light', 'Светлое'], ['dark', 'Тёмное']], s.theme)) + '</section>' +
    '<section class="card r"><p class="kicker">' + (own ? 'Приложение на iPhone и компьютер' : 'Приложение на компьютер') + '</p><div id="inst"></div></section>' +
    '<section class="card b"><p class="kicker">' + (own ? 'Перенос прогресса' : 'Синхронизация') + '</p><div id="sync"></div></section>' +
    '<section class="card y"><p class="kicker">Откуда материалы</p><div id="srcs"></div></section>' +
    '<section class="card"><p class="kicker">Данные</p><p>Резервная копия: весь прогресс одним текстом. Его можно вставить обратно на любом устройстве.</p><div class="row"><button class="btn sm" type="button" id="exp">Скопировать копию</button><button class="btn ghost sm" type="button" id="imp">Восстановить из копии</button><button class="btn ghost sm" type="button" id="rst" style="border-color:var(--red);color:var(--red)">Сбросить прогресс</button></div></section></div>';

  $('#pv', main).addEventListener('click', e => {
    const b = e.target.closest('.seg [data-v]');
    if (b) {
      const k = b.parentNode.dataset.key, num = ['minutes', 'newPerDay', 'aiLimit', 'rate'].indexOf(k) >= 0;
      T.saveSettings({ [k]: num ? +b.dataset.v : b.dataset.v });
      T.$$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b));
      if (k === 'theme') T.applyTheme();
      return;
    }
    const w = e.target.closest('[data-sw]');
    if (w) { const k = w.dataset.sw, v = w.getAttribute('aria-checked') !== 'true'; w.setAttribute('aria-checked', v); T.saveSettings({ [k]: v }); return; }
    if (e.target.closest('#test')) { T.speak('Good afternoon. Today we will discuss the balance of power in Europe after 1815.'); return; }
    if (e.target.closest('#akshow')) { const i = $('#akey', main), b = $('#akshow', main); i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? 'Показать' : 'Скрыть'; return; }
    if (e.target.closest('#aksave')) {
      const v = $('#akey', main).value.trim();
      if (!v) { T.toast('Вставьте ключ в поле.'); return; }
      if (!/^sk-ant-/.test(v)) { T.toast('Ключ Claude API обычно начинается с sk-ant-. Проверьте, что скопировали его целиком.', 4500); return; }
      T.setApiKey(v); T.toast('Ключ сохранён на этом устройстве'); T.rerender(); return;
    }
    if (e.target.closest('#akdel')) { T.setApiKey(''); T.toast('Ключ удалён с этого устройства'); T.rerender(); return; }
    if (e.target.closest('#aktest')) {
      const st = $('#akst', main), b = $('#aktest', main); b.disabled = true; st.textContent = 'Проверяю ключ…';
      T.testApiKey().then(() => { st.textContent = 'Ключ работает: ' + T.modelName() + ' отвечает.'; }, err => { st.textContent = T.aiError(err); }).then(() => { b.disabled = false; });
      return;
    }
    if (e.target.closest('#exp')) { T.copyText(T.exportData()); return; }
    if (e.target.closest('#imp')) {
      T.modal('<h2 class="disp">Восстановить —</h2><p style="margin-top:10px">Вставьте текст резервной копии. Текущий прогресс на этом устройстве будет заменён.</p><textarea class="big" id="ij" aria-label="Backup"></textarea><div class="row end" style="margin-top:12px"><button class="btn ghost" data-close type="button">Отмена</button><button class="btn red" id="ido" type="button">Восстановить</button></div>', (box, close) => {
        $('#ido', box).addEventListener('click', () => { try { T.importData($('#ij', box).value.trim()); close(); T.applyTheme(); T.toast('Прогресс восстановлен'); T.rerender(); } catch (err) { T.toast('Это не похоже на копию из Take the Floor.'); } });
      });
      return;
    }
    if (e.target.closest('#rst')) {
      T.modal('<h2 class="disp">Сбросить всё —</h2><p style="margin-top:10px">Удалятся карточки, история, статистика и настройки на всех устройствах. Отменить это нельзя. Если сомневаетесь, сначала скопируйте резервную копию.</p><div class="row end" style="margin-top:14px"><button class="btn ghost" data-close type="button">Отмена</button><button class="btn red" id="rdo" type="button">Удалить прогресс</button></div>', (box, close) => {
        $('#rdo', box).addEventListener('click', () => {
          ['cards', 'days', 'attempts'].forEach(k => { const ids = Object.keys(T.S[k]); T.S[k] = {}; ids.forEach(id => T.sync.queue(k, id)); });
          T.S.gram = {}; T.touch('gram');
          T.S.profile.settings = Object.assign({}, T.DEFAULTS); T.touch('profile');
          try { localStorage.removeItem('take-the-floor.tutor'); } catch (err) { /* none */ }
          close(); T.applyTheme(); T.toast('Прогресс удалён'); T.go('today');
        });
      });
    }
  });

  /* sources of the material */
  const srcs = $('#srcs', main);
  srcs.innerHTML = '<p>Фразы, слова и примеры написаны для этого приложения: примеры оригинальные, тексты статей не копировались. Подборка опирается на учебники английского для политологов и международников, словари дипломатической лексики, разборы языка СМИ и списки самых частых разговорных конструкций.</p><ul class="src">' +
    (T.sources || []).map(s => '<li>' + (s[1] ? '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a>' : '<b>' + esc(s[0]) + '</b>') + (s[2] ? ' — ' + esc(s[2]) : '') + '</li>').join('') + '</ul>';

  /* install */
  const inst = $('#inst', main);
  if (own) {
    const P = T.pwa || {};
    /* the same address installs on the other device too */
    const other = () => '<p class="small muted" style="margin:12px 0 0">' + (P.ios
      ? 'На компьютере: откройте этот же адрес в Microsoft Edge или Google Chrome и установите его как приложение.'
      : 'На iPhone: откройте этот же адрес в Safari → «⋯» → «Поделиться» → «На экран „Домой“» → «Добавить».') +
      ' Адрес: <b>' + T.esc(location.origin + location.pathname) + '</b>. Прогресс между устройствами переносится файлом в блоке ниже.</p>';
    const drawPwa = () => {
      if (!inst.isConnected) return;
      if (P.standalone) inst.innerHTML = '<p style="margin:0">Take the Floor установлен и открыт как приложение. Он работает и без интернета; новые версии загружаются сами при запуске.</p>' + other();
      else if (!P.web) inst.innerHTML = '<p style="margin:0">Это локальная копия. Чтобы поставить приложение на iPhone и компьютер, откройте опубликованный адрес Take the Floor: инструкция лежит рядом с файлами приложения.</p>';
      else if (P.canPrompt) {
        inst.innerHTML = '<p>Установите Take the Floor как отдельное приложение: своё окно, значок в меню «Пуск» и на панели задач, работа без интернета.</p><button class="btn red" type="button" id="pins">Установить приложение</button>' + other();
        $('#pins', inst).addEventListener('click', () => { P.prompt().then(drawPwa); });
      } else inst.innerHTML = '<p style="margin:0">' + P.howTo() + '</p>' + other();
    };
    drawPwa(); T.viewOn('pwa', drawPwa);
  }
  const drawInst = async () => {
    if (own) return;
    const d = T.cap.desktop; let state = null;
    try { state = d && d.install && d.install.state ? await d.install.state() : null; } catch (err) { state = null; }
    if (!inst.isConnected) return;
    if (state === 'available') {
      inst.innerHTML = '<p>Установите Take the Floor как отдельное приложение: своё окно, значок на панели задач, запуск без браузера.</p><button class="btn red" type="button" id="ins">Установить на компьютер</button>';
      $('#ins', inst).addEventListener('click', () => { try { Promise.resolve(d.install.request()).then(drawInst, () => drawInst()); } catch (err) { drawInst(); } });
    } else if (state === 'installed') {
      inst.innerHTML = '<p>Приложение установлено на этом компьютере.</p>' + (d.install.open ? '<button class="btn" type="button" id="opn">Открыть приложение</button>' : '');
      const o = $('#opn', inst); if (o) o.addEventListener('click', () => { try { d.install.open(); } catch (err) { /* none */ } });
    } else inst.innerHTML = '<p style="margin:0">Чтобы установить приложение на Windows, откройте эту страницу в приложении Claude для компьютера: здесь появится кнопка «Установить». На iPhone откройте её в приложении Claude: прогресс общий.</p>';
  };
  drawInst(); T.viewOn('cap', n => { if (n === 'desktop') drawInst(); });

  /* sync status */
  const sy = $('#sync', main);
  const drawSync = () => {
    if (own) {
      sy.innerHTML = '<p>Прогресс хранится в памяти этого приложения. Чтобы продолжить на другом устройстве: здесь нажмите «Сохранить файл», отправьте его себе (AirDrop, Telegram, почта, iCloud Drive), а там нажмите «Объединить с файлом». Карточки и история сложатся, новое не потеряется.</p>' +
        '<div class="row"><button class="btn sm" type="button" id="fsave">Сохранить файл</button><button class="btn ghost sm" type="button" id="fmerge">Объединить с файлом</button></div>';
      $('#fsave', sy).addEventListener('click', () => { T.saveProgressFile().then(ok => { if (ok) T.toast('Файл прогресса готов'); }); });
      $('#fmerge', sy).addEventListener('click', () => T.pickProgressFile(txt => {
        try { const n = T.mergeData(txt); T.applyTheme(); T.toast('Готово: объединено записей — ' + n); T.rerender(); } catch (err) { T.toast('Это не файл прогресса Take the Floor.'); }
      }));
      return;
    }
    const st = T.sync.state;
    sy.innerHTML = '<p style="margin:0 0 10px">' + (st === 'on' ? 'Прогресс сохраняется в вашем аккаунте Claude и одинаков на компьютере и iPhone.' : st === 'connecting' ? 'Подключаю хранилище Claude…' : esc(T.sync.note || 'Сейчас прогресс хранится только на этом устройстве. Синхронизация работает, когда приложение открыто в Claude.')) + '</p>' +
      (st === 'on' ? '<button class="btn ghost sm" type="button" id="syn">Синхронизировать сейчас</button>' : '');
    const b = $('#syn', sy); if (b) b.addEventListener('click', () => { T.sync.refresh().then(() => T.toast('Готово')); });
  };
  drawSync(); T.viewOn('sync', drawSync);
  T.viewOn('state', () => { const u = $('#used', main); if (u) u.textContent = T.aiUsed(); });
}
T.views.prefs = { render: prefsView };
})();
