/* Free AI for the installed app (iPhone home screen, Windows, any browser). Outside Claude the page has no
   platform capabilities, so T.cap.sample is supplied here through the person's own FREE key:
   - Groq (default): OpenAI-compatible chat API, open models openai/gpt-oss-120b (fallback gpt-oss-20b).
     The same key also powers cloud speech recognition (js/speech.js, Whisper large-v3).
   - Google (optional): only speech recognition, Gemini 3.5 Transcribe (js/speech.js).
   - OpenRouter (optional): free Kimi (moonshotai/kimi-k2.6:free), about 50 requests a day.
   Plain fetch, no SDK. Keys live only in localStorage on this device and go only to that provider.
   Inside Claude this file only adds helpers: the platform's `sample` capability is used untouched. */
(function () {
'use strict';
const T = window.TTF;
const GKEY = 'take-the-floor.groqkey', OKEY = 'take-the-floor.orkey', MKEY = 'take-the-floor.gemkey', PREFS = 'take-the-floor.ai';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const OR_URL = 'https://openrouter.ai/api/v1/chat/completions';

/* [id, name for people, provider] */
T.FREE_MODELS = {
  'gpt-oss-120b': ['openai/gpt-oss-120b', 'GPT-OSS 120B', 'groq'],
  'gpt-oss-20b': ['openai/gpt-oss-20b', 'GPT-OSS 20B', 'groq'],
  kimi: ['moonshotai/kimi-k2.6:free', 'Kimi K2.6', 'openrouter']
};

const ls = {
  get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } },
  set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* private mode */ } }
};
/* v3 migration: the old keys of the Anthropic-era versions are not used any more */
['take-the-floor.apikey', 'take-the-floor.tutor'].forEach(k => { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } });
/* a key that the provider rejected (401) is remembered until it is replaced */
const BADK = 'take-the-floor.badkey';
const badMap = () => { try { return JSON.parse(ls.get(BADK) || '{}') || {}; } catch (e) { return {}; } };
T.keyBad = provider => { const k = provider === 'openrouter' ? ls.get('take-the-floor.orkey') : ls.get('take-the-floor.groqkey'); return !!k && badMap()[provider] === k; };
T.markKey = (provider, bad) => { const m = badMap(), k = provider === 'openrouter' ? ls.get('take-the-floor.orkey') : ls.get('take-the-floor.groqkey'); if (bad && k) m[provider] = k; else delete m[provider]; ls.set(BADK, Object.keys(m).length ? JSON.stringify(m) : ''); };
T.groqKey = () => ls.get(GKEY);
T.orKey = () => ls.get(OKEY);
T.gemKey = () => ls.get(MKEY);
T.keyHint = k => k ? k.slice(0, 4) + '…' + k.slice(-4) : '';
T.aiPrefs = function () {
  let p = {}; try { p = JSON.parse(ls.get(PREFS) || '{}') || {}; } catch (e) { p = {}; }
  return { provider: p.provider === 'openrouter' ? 'openrouter' : 'groq', model: T.FREE_MODELS[p.model] && T.FREE_MODELS[p.model][2] === 'groq' ? p.model : 'gpt-oss-120b' };
};
T.setAiPrefs = function (p) { ls.set(PREFS, JSON.stringify(Object.assign(T.aiPrefs(), p))); refresh(); };
/* the provider that will answer: the chosen one if it has a key, otherwise the other one */
T.aiProvider = function () {
  const p = T.aiPrefs().provider;
  if (p === 'openrouter' && T.orKey()) return 'openrouter';
  if (T.groqKey()) return 'groq';
  if (T.orKey()) return 'openrouter';
  return '';
};
T.aiName = () => (T.inClaude ? 'Claude' : 'ИИ');

/* compatibility with older screens: "the" key is the key of the provider in use */
T.apiKey = () => { const p = T.aiProvider(); return p === 'openrouter' ? T.orKey() : p === 'groq' ? T.groqKey() : ''; };
T.apiKeyHint = () => T.keyHint(T.apiKey());
T.setGroqKey = k => { ls.set(GKEY, String(k || '').replace(/\s+/g, '')); refresh(); };
T.setOrKey = k => { ls.set(OKEY, String(k || '').replace(/\s+/g, '')); refresh(); };
T.setGemKey = k => { ls.set(MKEY, String(k || '').replace(/\s+/g, '')); refresh(); };
T.setApiKey = T.setGroqKey;

function refresh() {
  if (T.inClaude) return;
  T.ai.off = false;
  T.cap.sample = T.aiProvider() ? sample : null;
  T.emit('cap', 'sample');
  /* the Groq key also turns on cloud speech recognition */
  if (!T.cap.dictation && T.speech) { const d = T.speech.engine(); if (d) { T.cap.dictation = d; T.setupDict(d); } }
  T.emit('cap', 'dictation'); T.emit('stt', { kind: 'prefs' });
}

/* outside Claude the person sees the name of the free model */
const claudeModelName = T.modelName;
T.modelName = function () {
  if (T.inClaude) return claudeModelName();
  const p = T.aiProvider();
  if (p === 'openrouter') return T.FREE_MODELS.kimi[1];
  return T.FREE_MODELS[T.aiPrefs().model][1];
};

const toMessages = input => typeof input === 'string' ? [{ role: 'user', content: input }]
  : (input || []).map(m => ({ role: m.role === 'assistant' ? 'assistant' : m.role === 'system' ? 'system' : 'user', content: String(m.content || '') }));
const JSON_RULE = 'Reply with one valid JSON value only: no prose before or after it and no code fences.';

/* HTTP status and body -> the app's error codes (T.aiError turns them into Russian) */
function httpError(status, body, provider) {
  const err = (body && body.error) || {};
  const msg = String(err.message || (typeof body === 'string' ? body : '') || '').slice(0, 300);
  const code = String(err.code || err.type || '');
  const base = { provider, status, message: msg };
  if (status === 401) return Object.assign(base, { code: 'bad_key' });
  if (status === 402) return Object.assign(base, { code: 'billing' });
  if (status === 403) return Object.assign(base, { code: 'forbidden' });
  if (status === 404 || code === 'model_not_found' || code === 'model_decommissioned') return Object.assign(base, { code: 'model_unavailable' });
  if (status === 413) return Object.assign(base, { code: 'prompt_too_large' });
  if (status === 429) return Object.assign(base, { code: 'api_rate_limited' });
  if (status === 400 && code === 'json_validate_failed') return Object.assign(base, { code: 'invalid_json' });
  if (status === 400 && /context|too long|maximum/i.test(msg)) return Object.assign(base, { code: 'prompt_too_large' });
  if (status === 400 || status === 422) return Object.assign(base, { code: 'bad_request' });
  if (status === 498 || status === 500 || status === 502 || status === 503 || status === 504 || status === 529) return Object.assign(base, { code: 'overloaded' });
  return Object.assign(base, { code: 'upstream_error' });
}

/* one call to one provider and model */
async function call(provider, model, input, o, json) {
  const key = provider === 'openrouter' ? T.orKey() : T.groqKey();
  if (!key) throw { code: 'no_key', provider };
  const msgs = toMessages(input);
  if (json) msgs.unshift({ role: 'system', content: JSON_RULE });
  const body = { model, messages: msgs, temperature: json ? 0.3 : 0.7, max_completion_tokens: 3000 };
  if (provider === 'groq') {
    /* gpt-oss thinks before answering: keep it short, the answer stays in content */
    body.reasoning_effort = 'low';
    if (json && !o.noJsonMode) body.response_format = { type: 'json_object' };
  }
  const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key };
  if (provider === 'openrouter') { headers['X-Title'] = 'Take the Floor'; }
  /* a request that hangs (a VPN that has fallen asleep) ends by itself: Groq answers in seconds, the free Kimi may take a minute */
  const slow = new AbortController(), stop = () => slow.abort(), wait = setTimeout(stop, provider === 'openrouter' ? 90000 : 40000), cancelled = () => !!o.signal && o.signal.aborted;
  if (cancelled()) stop(); else if (o.signal) o.signal.addEventListener('abort', stop, { once: true });
  let res, data = null;
  try {
    res = await fetch(provider === 'openrouter' ? OR_URL : GROQ_URL, { method: 'POST', headers, body: JSON.stringify(body), signal: slow.signal });
    try { data = await res.json(); } catch (e) { if (slow.signal.aborted) throw e; }
  } catch (e) {
    /* no internet, the provider blocked in this country (needs VPN), no answer in time, or the browser refused the request */
    throw cancelled() ? { code: 'cancelled' } : { code: 'network', provider };
  } finally { clearTimeout(wait); }
  if (!res.ok) { if (res.status === 401) T.markKey(provider, true); throw httpError(res.status, data, provider); }
  /* OpenRouter can report an upstream error inside a 200 response */
  if (data && data.error) throw httpError(+data.error.code || 502, data, provider);
  const ch = data && data.choices && data.choices[0];
  const text = String((ch && ch.message && ch.message.content) || '');
  if (ch && ch.finish_reason === 'content_filter') throw { code: 'refused' };
  if (!text.trim()) throw { code: ch && ch.finish_reason === 'length' ? 'prompt_too_large' : 'empty_completion', provider };
  if (T.keyBad(provider)) T.markKey(provider, false);
  return { text, modelApplied: (data && data.model) || model };
}

/* the chosen provider and model, then fallbacks: the smaller Groq model, then the other provider */
async function run(input, o, json) {
  o = o || {};
  if (T.inClaude) throw { code: 'unavailable' };
  const first = T.aiProvider();
  if (!first) throw { code: 'no_key' };
  const plan = [];
  const groqPlan = () => { const m = T.aiPrefs().model; plan.push(['groq', T.FREE_MODELS[m][0]]); if (m !== 'gpt-oss-20b') plan.push(['groq', T.FREE_MODELS['gpt-oss-20b'][0]]); };
  if (first === 'openrouter') { plan.push(['openrouter', T.FREE_MODELS.kimi[0]]); if (T.groqKey()) groqPlan(); }
  else { groqPlan(); if (T.orKey()) plan.push(['openrouter', T.FREE_MODELS.kimi[0]]); }
  let last = null;
  for (let i = 0; i < plan.length;) {
    const [prov, model] = plan[i];
    try {
      let r;
      try { r = await call(prov, model, input, o, json); }
      catch (e) {
        /* Groq's JSON mode rejected the model's output: once more without it, the JSON is read from the text */
        if (e && e.code === 'invalid_json' && prov === 'groq') r = await call(prov, model, input, Object.assign({}, o, { noJsonMode: true }), json);
        else throw e;
      }
      if (o.onText) { try { o.onText({ text: r.text, delta: r.text }); } catch (err) { /* UI */ } }
      return r;
    } catch (e) {
      last = e;
      /* worth another model or provider: limits, overload, missing model; not a cancel or a bad request */
      const other = e && ['api_rate_limited', 'overloaded', 'model_unavailable', 'upstream_error', 'empty_completion'].indexOf(e.code) >= 0;
      /* no way to this provider at all: its second model will not answer either, go to the next provider */
      const away = e && ['network', 'bad_key', 'forbidden', 'billing'].indexOf(e.code) >= 0;
      if (!other && !away) throw e;
      do i++; while (away && plan[i] && plan[i][0] === prov);
      if (!plan[i]) throw e;
    }
  }
  throw last || { code: 'upstream_error' };
}
function parseJSON(t) {
  const s = String(t || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');
  try { return JSON.parse(s); } catch (e) { /* look inside */ }
  for (const [a, b] of [['{', '}'], ['[', ']']]) {
    const i = s.indexOf(a), j = s.lastIndexOf(b);
    if (i >= 0 && j > i) { try { return JSON.parse(s.slice(i, j + 1)); } catch (e) { /* next */ } }
  }
  return undefined;
}
/* same shape as the platform's sample capability: sample(input, o) -> {text}; sample.json(input, o) -> value */
const sample = (input, o) => run(input, o, false);
sample.json = async (input, o) => { const r = await run(input, o, true); const v = parseJSON(r.text); if (v === undefined) throw { code: 'invalid_json', text: r.text }; return v; };
T.parseJSON = parseJSON;

/* a tiny request to check one key; not counted in the daily limit */
T.testApiKey = async function (provider) {
  provider = provider || T.aiProvider() || 'groq';
  const model = provider === 'openrouter' ? T.FREE_MODELS.kimi[0] : T.FREE_MODELS[T.aiPrefs().model][0];
  const r = await call(provider, model, 'Reply with the single word: ready', {}, false);
  return { text: r.text.trim(), model: r.modelApplied };
};

/* Russian error texts outside Claude: the same codes, words about the free providers */
const claudeError = T.aiError;
const LIM = 'Бесплатные лимиты Groq: около 30 запросов в минуту и 1000 в день на модель; распознавание речи — 10 записей в минуту и 100 в день.';
T.aiError = function (e) {
  if (T.inClaude) return claudeError(e);
  const code = (e && e.code) || 'upstream_error', or = e && e.provider === 'openrouter';
  const who = or ? 'OpenRouter' : 'Groq';
  const t = ({
    daily_limit: 'Дневной лимит запросов к ИИ исчерпан: ' + T.aiLimit() + ' в день. Он обновится завтра, а изменить его можно на странице AI (меню ☰ → AI).',
    unavailable: 'ИИ здесь недоступен.',
    no_key: 'Для разбора и разговора с ИИ нужен бесплатный ключ Groq. Подключить его можно за пару минут.',
    bad_key: or ? 'Ключ OpenRouter не подошёл. Скопируй его на openrouter.ai → Keys заново и целиком: он начинается с sk-or-.' : 'Ключ Groq не подошёл. Скопируй его на console.groq.com → API Keys заново и целиком: он начинается с gsk_.',
    forbidden: who + ' не пускает запрос из этой сети. Включи VPN и повтори: из России ' + who + ' обычно открывается только через VPN.',
    model_unavailable: 'Модель сейчас недоступна у ' + who + '. Выбери другую модель на странице AI.',
    billing: or ? 'OpenRouter просит пополнить счёт. Бесплатная модель Kimi так не должна делать: выбери Groq на странице AI.' : 'Groq отклонил запрос из-за оплаты. Проверь, что используешь бесплатный ключ.',
    api_rate_limited: (or ? 'Бесплатный лимит OpenRouter исчерпан: у Kimi около 50 запросов в день и 20 в минуту.' : 'Бесплатный лимит Groq на сейчас исчерпан. ' + LIM) + ' Подожди минуту или попробуй завтра.',
    overloaded: who + ' сейчас перегружен. Повтори через минуту.',
    network: 'Нет связи с ' + who + '. Проверь интернет и включи VPN: из России ' + who + ' часто открывается только через VPN.',
    refused: 'ИИ не стал отвечать на этот текст. Измени формулировку.',
    bad_request: who + ' не принял запрос' + (e && e.message ? ': ' + String(e.message).slice(0, 160) : '.'),
    upstream_error: 'Сбой связи с ' + who + '. Нажми «Повторить».'
  })[code];
  return t || claudeError(e).replace(/Claude/g, 'ИИ');
};

/* called by T.initCaps when the page runs on its own */
T.localCaps = function () {
  T.cap.sample = T.aiProvider() ? sample : null;
  /* speech input: Groq in the cloud, the model on this device or the browser's speech service (js/speech.js) */
  if (!T.cap.dictation && T.speech) { const d = T.speech.engine(); if (d) { T.cap.dictation = d; T.setupDict(d); } }
  T.emit('cap', 'sample'); T.emit('cap', 'dictation');
};
})();
