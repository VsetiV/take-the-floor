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

const STEPS = () => [
  ['b', 'turn on vpn', 'Needed for the key and while practising.'],
  ['y', 'sign up', ext('https://console.groq.com', 'console.groq.com') + ', with Google or email. Free.'],
  ['r', 'create a key', ext(GROQ_CONSOLE, '<b>API Keys</b>') + ' → <b>Create API Key</b>. It starts with <b>gsk_</b>.'],
  ['b', 'paste the key', 'In the field below, then save.']
];
const stepsHTML = () => '<div class="method">' + STEPS().map((m, i) => '<div class="step"><span class="dot ' + m[0] + '">' + (i + 1) + '</span><div><h3>' + esc(m[1]) + '</h3><p style="margin:0">' + m[2] + '</p></div></div>').join('') + '</div>';

function keyBox(id, key, placeholder, label, note) {
  return '<div class="keyrow"><input type="password" id="' + id + 'key" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="' + (key ? esc(T.keyHint(key)) + ' (saved)' : placeholder) + '" aria-label="' + esc(label) + '">' +
    '<button class="btn ghost sm" type="button" data-show="' + id + '">show</button><button class="btn sm" type="button" data-save="' + id + '">save</button></div>' +
    '<div class="row" style="margin-top:10px"><button class="btn ghost sm" type="button" data-test="' + id + '"' + (key ? '' : ' disabled') + '>test key</button>' +
    '<button class="btn ghost sm" type="button" data-del="' + id + '"' + (key ? '' : ' disabled') + '>delete key</button></div>' +
    '<p class="small" id="' + id + 'st" role="status" style="margin:10px 0 0">' + (key ? 'Key saved on this device: ' + esc(T.keyHint(key)) : note) + '</p>';
}

const usageHTML = () => {
  const u = T.aiUsed(), l = T.aiLimit();
  return '<p class="small" style="margin:0 0 6px">Today: <b>' + u + '</b> of ' + l + ' requests</p><div class="prog"><i style="--p:' + Math.min(1, u / l).toFixed(2) + '"></i></div>';
};

/* outside Claude: which free model answers */
function freeSettingsHTML() {
  const p = T.aiPrefs(), U = T.prefUI, s = T.set();
  const prov = [['groq', 'Groq'], ['openrouter', 'Kimi (OpenRouter)']];
  return U.row('Provider', '', '<div class="seg" data-ai="provider">' + prov.map(o => '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (p.provider === o[0]) + '">' + o[1] + '</button>').join('') + '</div>') +
    U.row('Groq model', '', '<div class="seg" data-ai="model">' + [['gpt-oss-120b', '120B'], ['gpt-oss-20b', '20B']].map(o => '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (p.model === o[0]) + '">' + o[1] + '</button>').join('') + '</div>') +
    U.row('Daily request limit', '', U.seg('aiLimit', [[20, '20'], [30, '30'], [50, '50']], s.aiLimit)) +
    U.row('Check answers automatically', '', U.sw('autoCheck', s.autoCheck));
}
/* inside Claude: the person's Claude account, as before */
function claudeSettingsHTML() {
  const s = T.set(), U = T.prefUI;
  return U.row('Model', '', U.seg('model', [['haiku', 'Haiku 5.5'], ['sonnet', 'Sonnet 5.5']], s.model)) +
    U.row('Daily request limit', '', U.seg('aiLimit', [[20, '20'], [30, '30'], [50, '50']], s.aiLimit)) +
    U.row('Check answers automatically', '', U.sw('autoCheck', s.autoCheck));
}

const faqHTML = () => '<details class="more"><summary>not working?</summary><ul style="margin:8px 0 0;padding-left:1.2em">' +
  '<li><b>No connection:</b> turn on VPN.</li>' +
  '<li><b>Key rejected:</b> paste it again, in full.</li>' +
  '<li><b>Rate limit:</b> wait a minute.</li>' +
  '<li><b>Model unavailable:</b> pick another or Kimi.</li></ul></details>' +
  '<details class="more"><summary>Kimi via OpenRouter</summary><p>' + ext('https://openrouter.ai', 'openrouter.ai') + ' → ' + ext(OR_KEYS, '<b>Keys</b>') + ' → <b>Create Key</b>. It starts with <b>sk-or-</b>. Free, about 50 requests a day.</p></details>';

function view(main) {
  const own = !T.inClaude, gk = own && T.groqKey(), ok = own && T.orKey();
  const prov = own ? T.aiProvider() : '', bad = own && !!prov && T.keyBad(prov), lim = (own ? !!prov : !!T.cap.sample) && T.aiLeft() <= 0;
  const on = (own ? !!prov : !!T.cap.sample && !T.ai.off) && !bad;
  main.innerHTML = '<div id="cv">' + T.hero({ title: bad ? 'key rejected' : on ? 'ai connected' : 'connect ai',
    extra: on ? '<div style="max-width:420px;margin-top:18px" id="usage">' + usageHTML() + '</div>' : '' }) +
    (bad ? '<div class="note r" style="margin-bottom:22px"><b>Key rejected.</b> Paste a new one.</div>' : '') +
    (lim && !bad ? '<div class="note r" style="margin-bottom:22px"><b>Daily limit reached.</b> It resets tomorrow, or raise it below.</div>' : '') +
    (own ? (gk
      ? '<section class="card b" style="margin-bottom:30px"><p class="kicker">groq key</p>' + keyBox('g', gk, 'gsk_…', 'Groq key', '') + '</section>'
      : '<section style="margin-bottom:30px"><div class="bar r" style="width:64px"></div><h2 class="disp">free key</h2>' + stepsHTML() +
        '<div class="card b" style="margin-top:20px"><p class="kicker">step 4 · paste your groq key</p>' + keyBox('g', '', 'gsk_…', 'Groq key', 'No key yet.') + '</div></section>') +
      '<section class="card r" style="margin-bottom:30px"><p class="kicker">speech · second key, google</p>' +
        '<p>Takes over when Groq is unavailable. ' + ext(GEM_KEYS, 'aistudio.google.com/apikey') + ' → <b>Create API key</b>. Free, VPN needed. Google may use recordings to improve its products.</p>' +
        keyBox('m', own && T.gemKey(), 'AIza…', 'Google key', 'No key yet.') + (T.speech && T.speech.usageText() ? '<p class="small" id="sttleft" style="margin:10px 0 0">Recordings today · ' + esc(T.speech.usageText()) + '</p>' : '') + '</section>' +
      '<section class="card y" style="margin-bottom:30px"><p class="kicker">optional · kimi via openrouter</p>' + keyBox('o', ok, 'sk-or-…', 'OpenRouter key', 'No key yet.') + '</section>'
      : '') +
    '<section style="margin-bottom:30px"><div class="bar b" style="width:64px"></div><h2 class="disp">settings</h2>' + (own ? freeSettingsHTML() : claudeSettingsHTML()) + '</section>' +
    (own ? '<section style="margin-bottom:30px">' + (gk ? '<details class="more"><summary>get a new Groq key</summary><div style="margin-top:8px">' + stepsHTML() + '</div></details>' : '') + faqHTML() + '</section>'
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
    if (sh) { const i = $('#' + sh.dataset.show + 'key', root); i.type = i.type === 'password' ? 'text' : 'password'; sh.textContent = i.type === 'password' ? 'show' : 'hide'; return; }
    const sv = e.target.closest('[data-save]'); if (sv) { save(sv.dataset.save); return; }
    const d = e.target.closest('[data-del]');
    if (d) {
      if (!d.dataset.sure) { d.dataset.sure = '1'; d.textContent = 'sure?'; return; }
      SETKEY[d.dataset.del]('');
      T.toast('Key removed from this device'); T.rerender(); return;
    }
    const t = e.target.closest('[data-test]'); if (t) runTest(root, t.dataset.test);
  });
  T.$$('.keyrow input', root).forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); save(inp.id.charAt(0)); } }));
  function save(id) {
    const v = ($('#' + id + 'key', root).value || '').replace(/\s+/g, '');
    if (!v) { T.toast('Paste the key in the field.'); return; }
    if (id === 'g' && !/^gsk_/.test(v)) { T.toast('A Groq key starts with gsk_.', 4500); return; }
    if (id === 'o' && !/^sk-or-/.test(v)) { T.toast('An OpenRouter key starts with sk-or-.', 4500); return; }
    if (id === 'm' && !/^[\w.-]{20,}$/.test(v)) { T.toast('This does not look like a Google key.', 4500); return; }
    SETKEY[id](v);
    testOnRender = id; T.rerender();
  }
  T.viewOn('state', () => { const u = $('#usage', root); if (u) u.innerHTML = usageHTML(); });
  T.viewOn('cap', n => { if (n === 'sample' && !own) T.rerender(); });
  if (testOnRender) { const id = testOnRender; testOnRender = ''; runTest(root, id, true); }
}

/* a tiny request with the saved key: not counted in the daily limit */
function runTest(root, id, fresh) {
  const st = $('#' + id + 'st', root), b = $('[data-test="' + id + '"]', root); if (!st || !b) return;
  const prov = { o: 'openrouter', m: 'gemini' }[id] || 'groq', who = { o: 'Kimi', m: 'Google' }[id] || 'Groq';
  b.disabled = true; st.textContent = (fresh ? 'Key saved. ' : '') + 'Testing ' + who + '…';
  const t0 = Date.now();
  (id === 'm' ? T.speech.testGemini() : T.testApiKey(prov)).then(() => {
    if (id !== 'm') T.markKey(prov, false);
    const sec = ((Date.now() - t0) / 1000).toFixed(1);
    st.innerHTML = '<b>✓ Key works.</b> ' + esc(who) + ' replied in ' + sec + ' s.';
  }, err => {
    if (id === 'm') { st.innerHTML = '<b>✗ Failed.</b> ' + esc({ cloud_key: 'Google rejected the key: paste it again, in full.', network: 'No connection. Turn on VPN.', cloud_place: 'Google does not work from this country: turn on VPN.' }[err && err.code] || 'Google did not answer. Try again in a minute.'); return; }
    if (err && err.code === 'bad_key') { T.markKey(prov, true); const k = $('.hero .kicker', root), h = $('.hero h1', root); if (k) k.textContent = k.textContent.replace(/not connected|connected/, 'key rejected'); if (h) h.innerHTML = 'key rejected'; }
    st.innerHTML = '<b>✗ Failed.</b> ' + esc(T.aiError(Object.assign({ provider: prov }, err)));
  }).then(() => { if (b.isConnected) b.disabled = false; });
}

T.views.ai = { render: view };
/* the old address of this page */
T.views.claude = { render() { location.replace('#ai'); } };
})();
