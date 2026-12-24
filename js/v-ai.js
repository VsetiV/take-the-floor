/* AI: how the app reaches a language model.
   Inside Claude it works through the person's Claude account (platform capability `sample`).
   The installed app (iPhone home screen, Windows) uses a FREE key: Groq (GPT-OSS models, plus
   speech recognition), and optionally OpenRouter for free Kimi (js/api.js). Nothing is paid. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;

const GROQ_CONSOLE = 'https://console.groq.com/keys';
const GEM_KEYS = 'https://aistudio.google.com/apikey';
const OR_KEYS = 'https://openrouter.ai/settings/keys';
const ext = (href, html) => '<a href="' + href + '" target="_blank" rel="noopener">' + html + '</a>';
let testOnRender = '';
const SETKEY = { g: k => T.setGroqKey(k), o: k => T.setOrKey(k), m: k => T.setGemKey(k) };

const stepsHTML = () => '<ol class="steps"><li>Включи VPN: он нужен для ключа и во время занятий.</li><li>Войди на ' + ext('https://console.groq.com', 'console.groq.com') + ' через Google или почту. Это бесплатно.</li><li>Открой ' + ext(GROQ_CONSOLE, 'API Keys') + ', нажми Create API Key и скопируй ключ.</li></ol>';
/* a key: the field, one button; with a key saved, also a test and a way to remove it */
const keyBox = (id, key, start, label) => '<div class="keyrow"><input type="password" id="' + id + 'key" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="' + (key ? esc(T.keyHint(key)) + ', saved' : 'Paste it here, ' + start) + '" aria-label="' + esc(label) + '"><button class="lnk" type="button" data-show="' + id + '">Show</button></div>' +
  '<button class="btn full" type="button" data-save="' + id + '">Save</button><p class="small" id="' + id + 'st" role="status"></p>' + (key ? '<div class="row links"><button class="lnk" type="button" data-test="' + id + '">Test the key</button><button class="lnk red" type="button" data-del="' + id + '">Delete it</button></div>' : '');

const usageHTML = () => {
  const u = T.aiUsed(), l = T.aiLimit(), rec = !T.inClaude && T.speech && T.speech.usageText();
  return '<p class="kicker">Today</p><p class="disp">' + u + ' of ' + l + ' requests</p><div class="prog"><i style="--p:' + Math.min(1, u / l).toFixed(2) + '"></i></div>' + (rec ? '<p class="small muted" id="sttleft">Recordings: ' + esc(rec) + '</p>' : '');
};

/* outside Claude: which free model answers */
function freeSettingsHTML() {
  const p = T.aiPrefs(), U = T.prefUI, s = T.set();
  const prov = [['groq', 'Groq'], ['openrouter', 'Kimi']];
  return U.row('Provider', '', '<div class="seg" data-ai="provider">' + prov.map(o => '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (p.provider === o[0]) + '">' + o[1] + '</button>').join('') + '</div>') +
    U.row('Groq model', '', '<div class="seg" data-ai="model">' + [['gpt-oss-120b', '120B'], ['gpt-oss-20b', '20B']].map(o => '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (p.model === o[0]) + '">' + o[1] + '</button>').join('') + '</div>') +
    U.row('Requests a day', '', U.seg('aiLimit', [[20, '20'], [30, '30'], [50, '50']], s.aiLimit)) +
    U.row('Check answers by itself', '', U.sw('autoCheck', s.autoCheck));
}
/* inside Claude: the person's Claude account, as before */
function claudeSettingsHTML() {
  const s = T.set(), U = T.prefUI;
  return U.row('Model', '', U.seg('model', [['haiku', 'Haiku 5.5'], ['sonnet', 'Sonnet 5.5']], s.model)) +
    U.row('Requests a day', '', U.seg('aiLimit', [[20, '20'], [30, '30'], [50, '50']], s.aiLimit)) +
    U.row('Check answers by itself', '', U.sw('autoCheck', s.autoCheck));
}

const FAQ = '<ul class="faq"><li>Нет связи: включи VPN.</li><li>Ключ не подошёл: вставь его ещё раз, целиком.</li><li>Слишком много запросов: подожди минуту.</li><li>Модель недоступна: выбери в настройках другую или Kimi.</li></ul>';

/* one thing on the sheet: the free key, or, once it is there, today's use. Everything else unfolds */
function view(main) {
  const own = !T.inClaude, gk = own && T.groqKey(), ok = own && T.orKey(), mk = own && T.gemKey();
  const prov = own ? T.aiProvider() : '', bad = own && !!prov && T.keyBad(prov), lim = (own ? !!prov : !!T.cap.sample) && T.aiLeft() <= 0;
  const on = (own ? !!prov : !!T.cap.sample && !T.ai.off) && !bad, state = k => k ? 'Saved' : 'Optional';
  main.innerHTML = '<div id="cv">' + T.hero({ title: bad ? 'key rejected' : on ? 'ai connected' : 'connect ai' }) +
    (own && (bad || !gk) ? '<div class="stage"><p class="kicker">' + (bad ? 'Paste a new key' : 'Free key, two minutes') + '</p>' + (bad ? '' : stepsHTML()) + keyBox('g', gk, 'gsk_…', 'Groq key') + '</div>' : '<div class="stage" id="usage">' + usageHTML() + '</div>') +
    (lim && !bad ? '<div class="note r">Лимит на сегодня исчерпан. Он обновится завтра, или подними его в настройках ниже.</div>' : '') +
    '<div class="uparts">' + (own ? (gk && !bad ? T.fold('groq key', 'saved', keyBox('g', gk, 'gsk_…', 'Groq key')) : '') +
      T.fold('google key', state(mk), '<p>Распознаёт речь, когда Groq недоступен. Ключ создаётся на ' + ext(GEM_KEYS, 'aistudio.google.com/apikey') + ', кнопка Create API key. Бесплатно, нужен VPN. Google может использовать записи, чтобы улучшать свои продукты.</p>' + keyBox('m', mk, 'AIza…', 'Google key')) +
      T.fold('kimi key', state(ok), '<p>Запасная модель. Ключ создаётся на ' + ext(OR_KEYS, 'openrouter.ai') + ', кнопка Create Key. Бесплатно, около 50 запросов в день.</p>' + keyBox('o', ok, 'sk-or-…', 'OpenRouter key')) : '') +
    T.fold('settings', '', own ? freeSettingsHTML() : claudeSettingsHTML()) +
    (own ? (gk ? T.fold('how to get a new key', '', stepsHTML()) : '') + T.fold('not working?', '', FAQ) : '') + '</div></div>';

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
    if (sh) { const i = $('#' + sh.dataset.show + 'key', root); i.type = i.type === 'password' ? 'text' : 'password'; sh.textContent = i.type === 'password' ? 'Show' : 'Hide'; return; }
    const sv = e.target.closest('[data-save]'); if (sv) { save(sv.dataset.save); return; }
    const d = e.target.closest('[data-del]');
    if (d) {
      if (!d.dataset.sure) { d.dataset.sure = '1'; d.textContent = 'sure?'; return; }
      SETKEY[d.dataset.del]('');
      T.toast('The key is removed from this device'); T.rerender(); return;
    }
    const t = e.target.closest('[data-test]'); if (t) runTest(root, t.dataset.test);
  });
  T.$$('.keyrow input', root).forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); save(inp.id.charAt(0)); } }));
  function save(id) {
    const v = ($('#' + id + 'key', root).value || '').replace(/\s+/g, '');
    if (!v) { T.toast('Paste the key in the field.'); return; }
    if (id === 'g' && !/^gsk_/.test(v)) { T.toast('A Groq key starts with gsk_.'); return; }
    if (id === 'o' && !/^sk-or-/.test(v)) { T.toast('An OpenRouter key starts with sk-or-.'); return; }
    if (id === 'm' && !/^[\w.-]{20,}$/.test(v)) { T.toast('This does not look like a Google key.'); return; }
    SETKEY[id](v);
    testOnRender = id; T.rerender();
  }
  T.viewOn('state', () => { const u = $('#usage', root); if (u) u.innerHTML = usageHTML(); });
  T.viewOn('cap', n => { if (n === 'sample' && !own) T.rerender(); });
  if (testOnRender) { const id = testOnRender; testOnRender = ''; runTest(root, id, true); }
}

/* a tiny request with the saved key: not counted in the daily limit */
function runTest(root, id, fresh) {
  const st = $('#' + id + 'st', root), b = $('[data-test="' + id + '"]', root), part = st && st.closest('details'); if (!st || !b) return; if (part) part.open = true;
  const prov = { o: 'openrouter', m: 'gemini' }[id] || 'groq', who = { o: 'Kimi', m: 'Google' }[id] || 'Groq';
  b.disabled = true; st.textContent = (fresh ? 'Saved. ' : '') + 'Asking ' + who + '…';
  const t0 = Date.now();
  (id === 'm' ? T.speech.testGemini() : T.testApiKey(prov)).then(() => {
    if (id !== 'm') T.markKey(prov, false);
    const sec = ((Date.now() - t0) / 1000).toFixed(1);
    st.innerHTML = '<b>✓ Key works.</b> ' + esc(who) + ' replied in ' + sec + ' s.';
  }, err => {
    if (id === 'm') { st.innerHTML = '<b>✗ Failed.</b> ' + esc({ cloud_key: 'Google rejected the key: paste it again, in full.', network: 'No connection. Turn on VPN.', cloud_place: 'Google does not work from this country: turn on VPN.' }[err && err.code] || 'Google did not answer. Try again in a minute.'); return; }
    if (err && err.code === 'bad_key') { T.markKey(prov, true); const h = $('.hero h1', root); if (h) h.textContent = 'key rejected'; }
    st.innerHTML = '<b>✗ Failed.</b> ' + esc(T.aiError(Object.assign({ provider: prov }, err)));
  }).then(() => { if (b.isConnected) b.disabled = false; });
}

T.views.ai = { render: view };
/* the old address of this page */
T.views.claude = { render() { location.replace('#ai'); } };
})();
