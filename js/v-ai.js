/* AI: how the app reaches a language model.
   Inside Claude it works through the person's Claude account (platform capability `sample`).
   The installed app (iPhone home screen, Windows) uses a FREE key: Groq (GPT-OSS models, plus
   speech recognition), and optionally OpenRouter for free Kimi (js/api.js). Nothing is paid. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;

const GROQ_CONSOLE = 'https://console.groq.com/keys';
const OR_KEYS = 'https://openrouter.ai/settings/keys';
const ext = (href, html) => '<a href="' + href + '" target="_blank" rel="noopener">' + html + '</a>';
let testOnRender = '';

const STEPS = () => [
  ['b', 'Включите VPN', 'Groq из России обычно не открывается. Включите VPN на телефоне или компьютере — и для получения ключа, и потом во время занятий.'],
  ['y', 'Зарегистрируйтесь', 'Откройте ' + ext('https://console.groq.com', 'console.groq.com') + ' и войдите через Google или почту. Это бесплатно: карта не нужна, денег не спишут.'],
  ['r', 'Создайте ключ', ext(GROQ_CONSOLE, '<b>API Keys</b>') + ' → <b>Create API Key</b>, назовите его «Take the Floor». Ключ начинается с <b>gsk_</b> и показывается один раз: сразу скопируйте его.'],
  ['b', 'Вставьте сюда', 'Вставьте ключ в поле ниже и нажмите «Сохранить». Приложение само проверит, что ключ работает.']
];
const stepsHTML = () => '<div class="method">' + STEPS().map((m, i) => '<div class="step"><span class="dot ' + m[0] + '">' + (i + 1) + '</span><div><h3>' + esc(m[1]) + '</h3><p style="margin:0">' + m[2] + '</p></div></div>').join('') + '</div>';

function keyBox(id, key, placeholder, label, note) {
  return '<div class="keyrow"><input type="password" id="' + id + 'key" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="' + (key ? esc(T.keyHint(key)) + ' (сохранён)' : placeholder) + '" aria-label="' + esc(label) + '">' +
    '<button class="btn ghost sm" type="button" data-show="' + id + '">Показать</button><button class="btn sm red" type="button" data-save="' + id + '">Сохранить</button></div>' +
    '<div class="row" style="margin-top:10px"><button class="btn ghost sm" type="button" data-test="' + id + '"' + (key ? '' : ' disabled') + '>Проверить ключ</button>' +
    '<button class="btn ghost sm" type="button" data-del="' + id + '"' + (key ? '' : ' disabled') + ' style="border-color:var(--red);color:var(--red)">Удалить ключ</button></div>' +
    '<p class="small" id="' + id + 'st" role="status" style="margin:10px 0 0">' + (key ? 'Ключ сохранён на этом устройстве: ' + esc(T.keyHint(key)) : note) + '</p>';
}

const usageHTML = () => {
  const u = T.aiUsed(), l = T.aiLimit();
  return '<p class="small" style="margin:0 0 6px">Сегодня: <b>' + u + '</b> из ' + l + ' запросов</p><div class="prog"><i style="width:' + Math.min(100, Math.round(u / l * 100)) + '%"></i></div>';
};

/* outside Claude: which free model answers */
function freeSettingsHTML() {
  const p = T.aiPrefs(), U = T.prefUI, s = T.set();
  const prov = [['groq', 'Groq'], ['openrouter', 'Kimi (OpenRouter)']];
  return U.row('Кто отвечает', 'Groq — быстрый, лимит около 1000 запросов в день на модель. Kimi K2.6 через OpenRouter — по отдельному бесплатному ключу, около 50 запросов в день. Если выбранный не ответит, приложение попробует второй, когда есть оба ключа.', '<div class="seg" data-ai="provider">' + prov.map(o => '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (p.provider === o[0]) + '">' + o[1] + '</button>').join('') + '</div>') +
    U.row('Модель Groq', 'GPT-OSS 120B точнее в разборе. GPT-OSS 20B быстрее; на неё приложение переходит само, если у большой модели кончился лимит.', '<div class="seg" data-ai="model">' + [['gpt-oss-120b', '120B'], ['gpt-oss-20b', '20B']].map(o => '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (p.model === o[0]) + '">' + o[1] + '</button>').join('') + '</div>') +
    U.row('Лимит запросов в день', 'Общий для всего приложения: разговор с ИИ, проверка перевода, разбор речи и письма. Распознавание речи в него не входит.', U.seg('aiLimit', [[20, '20'], [30, '30'], [50, '50']], s.aiLimit)) +
    U.row('Проверять ответы автоматически', 'Если выключить, разбор запускается по кнопке, и запросы расходуются медленнее.', U.sw('autoCheck', s.autoCheck));
}
/* inside Claude: the person's Claude account, as before */
function claudeSettingsHTML() {
  const s = T.set(), U = T.prefUI;
  return U.row('Модель', 'Haiku 5.5 быстрый и самый экономный. Sonnet 5.5 точнее в разборе. Все запросы идут с низкими настройками (low effort).', U.seg('model', [['haiku', 'Haiku 5.5'], ['sonnet', 'Sonnet 5.5']], s.model)) +
    U.row('Лимит запросов в день', 'Общий для всего приложения: разговор, проверка перевода, разбор речи и письма.', U.seg('aiLimit', [[20, '20'], [30, '30'], [50, '50']], s.aiLimit)) +
    U.row('Проверять ответы автоматически', 'Если выключить, разбор запускается по кнопке, и запросы расходуются медленнее.', U.sw('autoCheck', s.autoCheck));
}

const faqHTML = () => '<details class="more"><summary>Это правда бесплатно?</summary><p>Да. Groq и OpenRouter дают бесплатный доступ к открытым моделям без карты. Платить нечем и не за что: если бесплатный лимит кончится, запросы просто перестанут проходить до следующей минуты или до завтра. Чтобы так не случилось, в приложении стоит свой дневной лимит.</p></details>' +
  '<details class="more"><summary>Это безопасно?</summary><p>Ключ лежит только в памяти приложения на этом устройстве и уходит только в Groq (или OpenRouter). Никому его не пересылайте. Если ключ куда-то попал, удалите его на console.groq.com → API Keys и создайте новый: старый сразу перестанет работать.</p><p>Записи вашего голоса для распознавания отправляются в Groq. Если не хотите этого, в Настройках → Речь выберите «В приложении»: тогда речь распознаёт модель прямо на устройстве.</p></details>' +
  '<details class="more"><summary>Что делать, если не работает?</summary><ul style="margin:8px 0 0;padding-left:1.2em">' +
  '<li><b>Нет связи</b> — включите VPN: из России Groq обычно открывается только через него.</li>' +
  '<li><b>Ключ не подошёл</b> — скопируйте его заново и целиком: он начинается с gsk_.</li>' +
  '<li><b>Лимит исчерпан</b> — подождите минуту. Дневной лимит Groq обновляется сам.</li>' +
  '<li><b>Модель недоступна</b> — выберите другую модель или Kimi.</li></ul></details>' +
  '<details class="more"><summary>Kimi через OpenRouter</summary><p>Второй, запасной бесплатный ИИ. Зайдите на ' + ext('https://openrouter.ai', 'openrouter.ai') + ' (тоже через VPN), войдите через Google, откройте ' + ext(OR_KEYS, '<b>Keys</b>') + ' → <b>Create Key</b>. Ключ начинается с <b>sk-or-</b>. Пополнять счёт не нужно: модель Kimi K2.6 с пометкой free бесплатна, примерно 50 запросов в день.</p></details>';

function view(main) {
  const own = !T.inClaude, gk = own && T.groqKey(), ok = own && T.orKey();
  const prov = own ? T.aiProvider() : '', bad = own && !!prov && T.keyBad(prov), lim = (own ? !!prov : !!T.cap.sample) && T.aiLeft() <= 0;
  const on = (own ? !!prov : !!T.cap.sample && !T.ai.off) && !bad;
  const claim = bad ? 'Ключ ' + (prov === 'openrouter' ? 'OpenRouter' : 'Groq') + ' не подошёл: провайдер его отклонил (401). Вставьте ключ заново и целиком или создайте новый.'
    : own
    ? (on ? 'Разговор с ИИ, разбор речи и письма и проверка перевода работают бесплатно: ' + T.modelName() + '.' + (gk ? ' Речь распознаёт Groq.' : '') + ' Здесь можно проверить ключ, выбрать модель и дневной лимит.'
      : 'Разговор с ИИ, разбор речи и письма и проверку перевода делает бесплатный ИИ. Нужен бесплатный ключ Groq: две минуты, без карты, один раз. Всё остальное работает и без ключа.')
    : (on ? 'Вы открыли приложение в Claude: разбор речи и письма, проверка перевода и разговор идут через ваш аккаунт Claude. Ключ не нужен.' : T.aiBlockMsg());
  const pic = (T.pic.ai || T.pic.claude)(on);
  main.innerHTML = '<div id="cv">' + T.hero({ kicker: (own ? 'AI · бесплатно · ' : 'AI · Claude · ') + (bad ? 'ключ не подошёл' : on ? 'подключён' : 'не подключён'), title: bad ? '→ Ключ<br>не подошёл' : on ? '→ ИИ<br>подключён' : '→ Подключить<br>ИИ', claim, pic,
    extra: on ? '<div style="max-width:420px;margin-top:18px" id="usage">' + usageHTML() + '</div>' : '' }) +
    (lim && !bad ? '<div class="note r" style="margin-bottom:22px"><b>Дневной лимит исчерпан.</b> Сегодня использовано ' + T.aiUsed() + ' из ' + T.aiLimit() + ' запросов к ИИ. Он обновится завтра; можно поднять лимит в настройках ниже.</div>' : '') +
    (own ? (gk
      ? '<section class="card b" style="margin-bottom:30px"><p class="kicker">Ключ Groq</p>' + keyBox('g', gk, 'gsk_…', 'Ключ Groq', '') + '</section>'
      : '<section style="margin-bottom:30px"><div class="bar r" style="width:64px"></div><h2 class="disp">Бесплатный ключ за 2 минуты —</h2>' + stepsHTML() +
        '<div class="card b" style="margin-top:20px"><p class="kicker">Шаг 4 · Вставьте ключ Groq</p>' + keyBox('g', '', 'gsk_…', 'Ключ Groq', 'Ключа пока нет. Без него работают все упражнения, кроме разговора с ИИ и разбора. Распознавание речи тогда идёт на устройстве.') + '</div></section>') +
      '<section class="card y" style="margin-bottom:30px"><p class="kicker">Необязательно · Kimi через OpenRouter</p><p style="margin:0 0 12px">Второй бесплатный ИИ на случай, если Groq не отвечает или кончился его лимит. Как получить ключ — ниже, в «Kimi через OpenRouter».</p>' + keyBox('o', ok, 'sk-or-…', 'Ключ OpenRouter', 'Ключа OpenRouter нет — это нормально, хватит и Groq.') + '</section>'
      : '') +
    '<section style="margin-bottom:30px"><div class="bar b" style="width:64px"></div><h2 class="disp">Настройки —</h2>' + (own ? freeSettingsHTML() : claudeSettingsHTML()) + '</section>' +
    (own ? '<section style="margin-bottom:30px">' + (gk ? '<details class="more"><summary>Как получить новый ключ Groq</summary><div style="margin-top:8px">' + stepsHTML() + '</div></details>' : '') + faqHTML() + '</section>'
      : '<section class="card y" style="margin-bottom:30px"><p class="kicker">Сколько стоит</p><p style="margin:0">Внутри Claude разбор входит в лимиты вашей подписки claude.ai: отдельно ничего не оплачивается. Дневной лимит выше бережёт эти лимиты.</p></section>' +
        '<section><details class="more"><summary>Как подключить ИИ в приложении со значка</summary><p>На iPhone и компьютере установленное приложение работает без Claude: там нужен бесплатный ключ Groq. Откройте эту страницу в установленном приложении — там будет поле для ключа и инструкция.</p></details></section>') + '</div>';

  const root = $('#cv', main);
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-ai] [data-v]');
    if (a) { T.setAiPrefs({ [a.parentNode.dataset.ai]: a.dataset.v }); T.rerender(); return; }
    const b = e.target.closest('.seg [data-v]');
    if (b && b.parentNode.dataset.key) {
      const k = b.parentNode.dataset.key;
      T.saveSettings({ [k]: k === 'aiLimit' ? +b.dataset.v : b.dataset.v });
      T.$$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b));
      const u = $('#usage', root); if (u) u.innerHTML = usageHTML();
      return;
    }
    const w = e.target.closest('[data-sw]');
    if (w) { const k = w.dataset.sw, v = w.getAttribute('aria-checked') !== 'true'; w.setAttribute('aria-checked', v); T.saveSettings({ [k]: v }); return; }
    const sh = e.target.closest('[data-show]');
    if (sh) { const i = $('#' + sh.dataset.show + 'key', root); i.type = i.type === 'password' ? 'text' : 'password'; sh.textContent = i.type === 'password' ? 'Показать' : 'Скрыть'; return; }
    const sv = e.target.closest('[data-save]'); if (sv) { save(sv.dataset.save); return; }
    const d = e.target.closest('[data-del]');
    if (d) {
      if (!d.dataset.sure) { d.dataset.sure = '1'; d.textContent = 'Точно удалить?'; return; }
      if (d.dataset.del === 'g') T.setGroqKey(''); else T.setOrKey('');
      T.toast('Ключ удалён с этого устройства'); T.rerender(); return;
    }
    const t = e.target.closest('[data-test]'); if (t) runTest(root, t.dataset.test);
  });
  T.$$('.keyrow input', root).forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); save(inp.id.charAt(0)); } }));
  function save(id) {
    const v = ($('#' + id + 'key', root).value || '').replace(/\s+/g, '');
    if (!v) { T.toast('Вставьте ключ в поле.'); return; }
    if (id === 'g' && !/^gsk_/.test(v)) { T.toast('Ключ Groq начинается с gsk_. Проверьте, что скопировали его целиком.', 4500); return; }
    if (id === 'o' && !/^sk-or-/.test(v)) { T.toast('Ключ OpenRouter начинается с sk-or-. Проверьте, что скопировали его целиком.', 4500); return; }
    if (id === 'g') T.setGroqKey(v); else { T.setOrKey(v); }
    testOnRender = id; T.rerender();
  }
  T.viewOn('state', () => { const u = $('#usage', root); if (u) u.innerHTML = usageHTML(); });
  T.viewOn('cap', n => { if (n === 'sample' && !own) T.rerender(); });
  if (testOnRender) { const id = testOnRender; testOnRender = ''; runTest(root, id, true); }
}

/* a tiny request with the saved key: not counted in the daily limit */
function runTest(root, id, fresh) {
  const st = $('#' + id + 'st', root), b = $('[data-test="' + id + '"]', root); if (!st || !b) return;
  const prov = id === 'o' ? 'openrouter' : 'groq', who = id === 'o' ? 'Kimi' : 'Groq';
  b.disabled = true; st.textContent = (fresh ? 'Ключ сохранён. ' : '') + 'Проверяю, отвечает ли ' + who + '…';
  const t0 = Date.now();
  T.testApiKey(prov).then(() => {
    T.markKey(prov, false);
    const sec = ((Date.now() - t0) / 1000).toFixed(1).replace('.', ',');
    st.innerHTML = '<b style="color:var(--ok)">✓ Ключ работает.</b> ' + esc(who) + ' ответил за ' + sec + ' с. Можно заниматься' + (id === 'g' ? ': разговор с ИИ, разбор и распознавание речи через Groq включены.' : '.');
  }, err => {
    if (err && err.code === 'bad_key') { T.markKey(prov, true); const k = $('.hero .kicker', root), h = $('.hero h1', root); if (k) k.textContent = k.textContent.replace(/не подключён|подключён/, 'ключ не подошёл'); if (h) h.innerHTML = '→ Ключ<br>не подошёл'; }
    st.innerHTML = '<b style="color:var(--red)">✗ Не получилось.</b> ' + esc(T.aiError(Object.assign({ provider: prov }, err)));
  }).then(() => { if (b.isConnected) b.disabled = false; });
}

T.views.ai = { render: view };
/* the old address of this page */
T.views.claude = { render() { location.replace('#ai'); } };
})();
