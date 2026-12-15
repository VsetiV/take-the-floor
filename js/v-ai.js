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
  ['b', 'Включите VPN', 'Нужен и для ключа, и во время занятий.'],
  ['y', 'Зарегистрируйтесь', ext('https://console.groq.com', 'console.groq.com') + ' — через Google или почту. Бесплатно.'],
  ['r', 'Создайте ключ', ext(GROQ_CONSOLE, '<b>API Keys</b>') + ' → <b>Create API Key</b>. Ключ начинается с <b>gsk_</b>.'],
  ['b', 'Вставьте ключ', 'В поле ниже, затем «Сохранить».']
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
  return U.row('Кто отвечает', '', '<div class="seg" data-ai="provider">' + prov.map(o => '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (p.provider === o[0]) + '">' + o[1] + '</button>').join('') + '</div>') +
    U.row('Модель Groq', '', '<div class="seg" data-ai="model">' + [['gpt-oss-120b', '120B'], ['gpt-oss-20b', '20B']].map(o => '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (p.model === o[0]) + '">' + o[1] + '</button>').join('') + '</div>') +
    U.row('Лимит запросов в день', '', U.seg('aiLimit', [[20, '20'], [30, '30'], [50, '50']], s.aiLimit)) +
    U.row('Проверять ответы автоматически', '', U.sw('autoCheck', s.autoCheck));
}
/* inside Claude: the person's Claude account, as before */
function claudeSettingsHTML() {
  const s = T.set(), U = T.prefUI;
  return U.row('Модель', '', U.seg('model', [['haiku', 'Haiku 5.5'], ['sonnet', 'Sonnet 5.5']], s.model)) +
    U.row('Лимит запросов в день', '', U.seg('aiLimit', [[20, '20'], [30, '30'], [50, '50']], s.aiLimit)) +
    U.row('Проверять ответы автоматически', '', U.sw('autoCheck', s.autoCheck));
}

const faqHTML = () => '<details class="more"><summary>Не работает</summary><ul style="margin:8px 0 0;padding-left:1.2em">' +
  '<li><b>Нет связи</b> — включите VPN.</li>' +
  '<li><b>Ключ не подошёл</b> — вставьте его заново и целиком.</li>' +
  '<li><b>Лимит исчерпан</b> — подождите минуту.</li>' +
  '<li><b>Модель недоступна</b> — выберите другую или Kimi.</li></ul></details>' +
  '<details class="more"><summary>Kimi через OpenRouter</summary><p>' + ext('https://openrouter.ai', 'openrouter.ai') + ' → ' + ext(OR_KEYS, '<b>Keys</b>') + ' → <b>Create Key</b>. Ключ начинается с <b>sk-or-</b>. Бесплатно, около 50 запросов в день.</p></details>';

function view(main) {
  const own = !T.inClaude, gk = own && T.groqKey(), ok = own && T.orKey();
  const prov = own ? T.aiProvider() : '', bad = own && !!prov && T.keyBad(prov), lim = (own ? !!prov : !!T.cap.sample) && T.aiLeft() <= 0;
  const on = (own ? !!prov : !!T.cap.sample && !T.ai.off) && !bad;
  const pic = (T.pic.ai || T.pic.claude)(on);
  main.innerHTML = '<div id="cv">' + T.hero({ kicker: (own ? 'AI · бесплатно · ' : 'AI · ' + T.aiName() + ' · ') + (bad ? 'ключ не подошёл' : on ? 'подключён' : 'не подключён'), title: bad ? '→ Ключ<br>не подошёл' : on ? '→ ИИ<br>подключён' : '→ Подключить<br>ИИ', pic,
    extra: on ? '<div style="max-width:420px;margin-top:18px" id="usage">' + usageHTML() + '</div>' : '' }) +
    (bad ? '<div class="note r" style="margin-bottom:22px"><b>Ключ не подошёл.</b> Вставьте новый.</div>' : '') +
    (lim && !bad ? '<div class="note r" style="margin-bottom:22px"><b>Дневной лимит исчерпан.</b> Завтра обновится или поднимите лимит ниже.</div>' : '') +
    (own ? (gk
      ? '<section class="card b" style="margin-bottom:30px"><p class="kicker">Ключ Groq</p>' + keyBox('g', gk, 'gsk_…', 'Ключ Groq', '') + '</section>'
      : '<section style="margin-bottom:30px"><div class="bar r" style="width:64px"></div><h2 class="disp">Бесплатный ключ</h2>' + stepsHTML() +
        '<div class="card b" style="margin-top:20px"><p class="kicker">Шаг 4 · Вставьте ключ Groq</p>' + keyBox('g', '', 'gsk_…', 'Ключ Groq', 'Ключа нет.') + '</div></section>') +
      '<section class="card y" style="margin-bottom:30px"><p class="kicker">Необязательно · Kimi через OpenRouter</p>' + keyBox('o', ok, 'sk-or-…', 'Ключ OpenRouter', 'Ключа нет.') + '</section>'
      : '') +
    '<section style="margin-bottom:30px"><div class="bar b" style="width:64px"></div><h2 class="disp">Настройки</h2>' + (own ? freeSettingsHTML() : claudeSettingsHTML()) + '</section>' +
    (own ? '<section style="margin-bottom:30px">' + (gk ? '<details class="more"><summary>Как получить новый ключ Groq</summary><div style="margin-top:8px">' + stepsHTML() + '</div></details>' : '') + faqHTML() + '</section>'
      : '') + '</div>';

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
    if (id === 'g' && !/^gsk_/.test(v)) { T.toast('Ключ Groq начинается с gsk_.', 4500); return; }
    if (id === 'o' && !/^sk-or-/.test(v)) { T.toast('Ключ OpenRouter начинается с sk-or-.', 4500); return; }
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
  b.disabled = true; st.textContent = (fresh ? 'Ключ сохранён. ' : '') + 'Проверяю ' + who + '…';
  const t0 = Date.now();
  T.testApiKey(prov).then(() => {
    T.markKey(prov, false);
    const sec = ((Date.now() - t0) / 1000).toFixed(1).replace('.', ',');
    st.innerHTML = '<b style="color:var(--ok)">✓ Ключ работает.</b> ' + esc(who) + ' ответил за ' + sec + ' с.';
  }, err => {
    if (err && err.code === 'bad_key') { T.markKey(prov, true); const k = $('.hero .kicker', root), h = $('.hero h1', root); if (k) k.textContent = k.textContent.replace(/не подключён|подключён/, 'ключ не подошёл'); if (h) h.innerHTML = '→ Ключ<br>не подошёл'; }
    st.innerHTML = '<b style="color:var(--red)">✗ Не получилось.</b> ' + esc(T.aiError(Object.assign({ provider: prov }, err)));
  }).then(() => { if (b.isConnected) b.disabled = false; });
}

T.views.ai = { render: view };
/* the old address of this page */
T.views.claude = { render() { location.replace('#ai'); } };
})();
