/* Claude: how the app reaches Claude. Inside Claude it works through the person's Claude account;
   the installed app (iPhone home screen, Windows) uses their own Claude API key (js/api.js). */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;

const CONSOLE = 'https://platform.claude.com/';
const KEYS = 'https://platform.claude.com/keys/api-keys';
const CREDITS = 'https://platform.claude.com/docs/en/about-claude/api-credits-for-subscribers';
const PRICING = 'https://platform.claude.com/docs/en/about-claude/pricing';
const ext = (href, html) => '<a href="' + href + '" target="_blank" rel="noopener">' + html + '</a>';
let testOnRender = false;

/* the four steps in Claude Console; the person does them in their own account */
const STEPS = () => [
  ['b', 'Claude Console', 'Откройте ' + ext(CONSOLE, 'platform.claude.com') + ' и войдите: можно той же почтой, что и в Claude. Это отдельный кабинет для разработчиков со своим счётом. Подписка claude.ai за запросы приложения не платит.'],
  ['y', 'Баланс', '<b>Billing</b> → пополните счёт, например, на $5. Один разбор на Haiku 5.5 стоит около десятой доли цента, так что этого хватит надолго. В подписки Max, Ultra и Team входят ежемесячные кредиты API: их подключают на claude.ai в Settings → Billing (' + ext(CREDITS, 'подробнее') + '). В Pro и Free таких кредитов нет.'],
  ['r', 'Отдельный проект', '<b>Workspaces</b> → создайте пространство «Take the Floor» и задайте ему месячный лимит расходов, например, $3. Это и есть отдельный проект: ключи и траты приложения живут там и не смешиваются с остальным, а лимит не даст потратить больше.'],
  ['b', 'Ключ', ext(KEYS, '<b>API Keys</b>') + ' → <b>Create Key</b>: выберите пространство «Take the Floor» и назовите ключ «iPhone». Ключ показывают один раз: скопируйте его и вставьте в поле ниже. Для компьютера сделайте второй ключ, тогда любой из них можно отключить отдельно.']
];
const stepsHTML = () => '<div class="method">' + STEPS().map((m, i) => '<div class="step"><span class="dot ' + m[0] + '">' + (i + 1) + '</span><div><h3>' + esc(m[1]) + '</h3><p style="margin:0">' + m[2] + '</p></div></div>').join('') + '</div>';

function keyHTML() {
  const k = T.apiKey();
  return '<div class="keyrow"><input type="password" id="akey" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="' + (k ? esc(T.apiKeyHint()) + ' (сохранён)' : 'sk-ant-…') + '" aria-label="Ключ Claude API">' +
    '<button class="btn ghost sm" type="button" id="akshow">Показать</button><button class="btn sm red" type="button" id="aksave">Сохранить</button></div>' +
    '<div class="row" style="margin-top:10px"><button class="btn ghost sm" type="button" id="aktest"' + (k ? '' : ' disabled') + '>Проверить ключ</button>' +
    '<button class="btn ghost sm" type="button" id="akdel"' + (k ? '' : ' disabled') + ' style="border-color:var(--red);color:var(--red)">Удалить ключ</button></div>' +
    '<p class="small" id="akst" role="status" style="margin:10px 0 0">' + (k ? 'Ключ сохранён на этом устройстве: ' + esc(T.apiKeyHint()) : 'Ключа пока нет. Без него работают все упражнения, кроме разбора Claude и чата.') + '</p>' +
    '<p class="small muted" style="margin:8px 0 0">Ключ хранится только на этом устройстве и отправляется только в Anthropic.</p>';
}

const usageHTML = () => {
  const u = T.aiUsed(), l = T.aiLimit();
  return '<p class="small" style="margin:0 0 6px">Сегодня: <b>' + u + '</b> из ' + l + ' запросов</p><div class="prog"><i style="width:' + Math.min(100, Math.round(u / l * 100)) + '%"></i></div>';
};

function settingsHTML(own) {
  const s = T.set(), U = T.prefUI;
  return U.row('Модель', 'Haiku 5.5 быстрый и самый экономный. Sonnet 5.5 точнее в разборе, но примерно в 20 раз дороже. Все запросы идут с низкими настройками (low effort).' + (own ? ' Для Sonnet включена подстраховка Anthropic: при отдельных видах отказа запрос сам продолжается на модели Sonnet 5.' : ''), U.seg('model', [['haiku', 'Haiku 5.5'], ['sonnet', 'Sonnet 5.5']], s.model)) +
    U.row('Лимит запросов в день', 'Общий для всего приложения: чат, проверка перевода, разбор речи и письма.', U.seg('aiLimit', [[20, '20'], [30, '30'], [50, '50']], s.aiLimit)) +
    U.row('Проверять ответы автоматически', 'Если выключить, разбор запускается по кнопке, и запросы расходуются медленнее.', U.sw('autoCheck', s.autoCheck));
}

const costHTML = () => '<p style="margin:0 0 8px"><b>Haiku 5.5</b>: $0,10 за миллион входных токенов и $0,50 за миллион выходных. Один разбор стоит около 0,1 цента, 30 разборов в день — примерно $0,5–1 в месяц.</p>' +
  '<p style="margin:0 0 8px"><b>Sonnet 5.5</b>: $2 и $10 за миллион. Один разбор — около 2 центов, 30 в день — примерно $10–20 в месяц.</p>' +
  '<p class="small muted" style="margin:0">Цены Anthropic на декабрь 2026 года. Актуальные — на странице ' + ext(PRICING, 'Pricing') + '. Проверка ключа почти ничего не стоит и не входит в дневной лимит.</p>';

const faqHTML = own => '<details class="more"><summary>Почему не чат и не проект в claude.ai?</summary><p>Чаты и проекты claude.ai работают только внутри Claude: стороннее приложение не может к ним подключиться, а ключ API выдаёт только Claude Console. Аналог отдельного проекта для API — пространство (Workspace) в Console, шаг 3.</p>' +
  '<p>Внутри Claude это же приложение работает без ключа: откройте Take the Floor в claude.ai или в приложении Claude (раздел Artifacts). Разбор там идёт через ваш аккаунт и входит в лимиты подписки. Прогресс там хранится отдельно; перенести его можно файлом в Настройках.</p></details>' +
  (own ? '<details class="more"><summary>Это безопасно?</summary><p>Ключ лежит только в памяти этого приложения на этом устройстве и уходит только на сервер Anthropic. Никому его не пересылайте и не вставляйте на другие сайты. Если ключ куда-то попал, удалите его в Console (API Keys) и создайте новый: старый сразу перестанет работать. Лимит пространства не даст потратить больше, чем вы решили.</p></details>' +
  '<details class="more"><summary>Что делать, если не работает?</summary><ul style="margin:8px 0 0;padding-left:1.2em">' +
  '<li><b>Ключ не подошёл</b> — скопируйте его из Console заново и целиком: он начинается с sk-ant-.</li>' +
  '<li><b>Закончились средства</b> — пополните счёт в Console → Billing.</li>' +
  '<li><b>Месячный лимит расходов</b> — поднимите лимит пространства в Console или дождитесь следующего месяца.</li>' +
  '<li><b>Модель недоступна</b> — выберите Haiku 5.5.</li>' +
  '<li><b>Нет связи</b> — проверьте интернет. Claude нужен только для разбора и чата; остальные упражнения работают и без сети.</li></ul></details>' : '');

function view(main) {
  const own = !T.inClaude, key = own && T.apiKey();
  const on = own ? !!key : !!T.cap.sample && !T.ai.off;
  const claim = own
    ? (on ? 'Разбор речи и письма, проверка перевода и чат работают по вашему ключу Claude API. Здесь можно проверить ключ, выбрать модель и дневной лимит.'
      : 'Разбор речи и письма, проверка перевода и чат делает Claude. В приложении со значка он работает по вашему ключу Claude API: настройка займёт минут пять, и нужна она один раз. Всё остальное работает и без ключа.')
    : (on ? 'Вы открыли приложение в Claude: разбор речи и письма, проверка перевода и чат идут через ваш аккаунт Claude. Ключ не нужен.' : T.aiBlockMsg());
  main.innerHTML = '<div id="cv">' + T.hero({ kicker: 'Claude · ' + (on ? 'подключён' : 'не подключён'), title: on ? '→ Claude<br>подключён' : '→ Подключить<br>Claude', claim, pic: T.pic.claude(on),
    extra: on ? '<div style="max-width:420px;margin-top:18px" id="usage">' + usageHTML() + '</div>' : '' }) +
    (own ? (on
      ? '<section class="card b" style="margin-bottom:30px"><p class="kicker">Ваш ключ</p>' + keyHTML() + '</section>'
      : '<section style="margin-bottom:30px"><div class="bar r" style="width:64px"></div><h2 class="disp">Подключить за 5 минут —</h2>' + stepsHTML() +
        '<div class="card b" style="margin-top:20px"><p class="kicker">Шаг 5 · Вставьте ключ сюда</p>' + keyHTML() + '</div></section>')
      : '') +
    '<section style="margin-bottom:30px"><div class="bar b" style="width:64px"></div><h2 class="disp">Настройки —</h2>' + settingsHTML(own) + '</section>' +
    '<section class="card y" style="margin-bottom:30px"><p class="kicker">Сколько стоит</p>' + (own ? costHTML() : '<p style="margin:0">Внутри Claude разбор входит в лимиты вашей подписки claude.ai: отдельно ничего не оплачивается. Дневной лимит выше бережёт эти лимиты.</p>') + '</section>' +
    (own && on ? '<section style="margin-bottom:30px"><details class="more"><summary>Как получить новый ключ</summary><div style="margin-top:8px">' + stepsHTML() + '</div></details></section>' : '') +
    (!own ? '<section style="margin-bottom:30px"><details class="more"><summary>Как подключить Claude в приложении со значка</summary><p>На iPhone и компьютере установленное приложение работает без Claude, поэтому для разбора ему нужен ваш ключ Claude API. Откройте эту страницу в установленном приложении: там будет поле для ключа.</p><div style="margin-top:8px">' + stepsHTML() + '</div></details></section>' : '') +
    '<section>' + faqHTML(own) + '</section></div>';

  const root = $('#cv', main);
  root.addEventListener('click', e => {
    const b = e.target.closest('.seg [data-v]');
    if (b) {
      const k = b.parentNode.dataset.key;
      T.saveSettings({ [k]: k === 'aiLimit' ? +b.dataset.v : b.dataset.v });
      T.$$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b));
      const u = $('#usage', root); if (u) u.innerHTML = usageHTML();
      return;
    }
    const w = e.target.closest('[data-sw]');
    if (w) { const k = w.dataset.sw, v = w.getAttribute('aria-checked') !== 'true'; w.setAttribute('aria-checked', v); T.saveSettings({ [k]: v }); return; }
    if (e.target.closest('#akshow')) { const i = $('#akey', root), s = $('#akshow', root); i.type = i.type === 'password' ? 'text' : 'password'; s.textContent = i.type === 'password' ? 'Показать' : 'Скрыть'; return; }
    if (e.target.closest('#aksave')) { save(); return; }
    if (e.target.closest('#akdel')) {
      const d = $('#akdel', root);
      if (!d.dataset.sure) { d.dataset.sure = '1'; d.textContent = 'Точно удалить?'; return; }
      T.setApiKey(''); T.toast('Ключ удалён с этого устройства'); T.rerender(); return;
    }
    if (e.target.closest('#aktest')) runTest(root);
  });
  const inp = $('#akey', root);
  if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); save(); } });
  function save() {
    const v = ($('#akey', root).value || '').replace(/\s+/g, '');
    if (!v) { T.toast('Вставьте ключ в поле.'); return; }
    if (!/^sk-ant-/.test(v)) { T.toast('Ключ Claude API начинается с sk-ant-. Проверьте, что скопировали его целиком.', 4500); return; }
    T.setApiKey(v); testOnRender = true; T.rerender();
  }
  T.viewOn('state', () => { const u = $('#usage', root); if (u) u.innerHTML = usageHTML(); });
  T.viewOn('cap', n => { if (n === 'sample' && !own) T.rerender(); });
  if (testOnRender) { testOnRender = false; runTest(root, true); }
}

/* a tiny request with the saved key: not counted in the daily limit */
function runTest(root, fresh) {
  const st = $('#akst', root), b = $('#aktest', root); if (!st || !b) return;
  b.disabled = true; st.textContent = (fresh ? 'Ключ сохранён. ' : '') + 'Проверяю, отвечает ли Claude…';
  const t0 = Date.now();
  T.testApiKey().then(() => {
    const sec = ((Date.now() - t0) / 1000).toFixed(1).replace('.', ',');
    st.innerHTML = '<b style="color:var(--ok)">✓ Ключ работает.</b> ' + esc(T.modelName()) + ' ответил за ' + sec + ' с. Можно заниматься: разбор речи и письма включён.';
  }, err => {
    st.innerHTML = '<b style="color:var(--red)">✗ Не получилось.</b> ' + esc(T.aiError(err));
  }).then(() => { if (b.isConnected) b.disabled = false; });
}

T.views.claude = { render: view };
})();
