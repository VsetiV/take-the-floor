/* Standalone app (iPhone home screen, Windows): outside Claude the page has no platform capabilities.
   Claude works through the person's own API key with the official Anthropic TypeScript SDK, loaded on
   demand; voice input uses the browser's speech recognition. Inside Claude this file does nothing. */
(function () {
'use strict';
const T = window.TTF;
const KEY = 'take-the-floor.apikey';
/* the official SDK, pinned; a second CDN in case the first one is unreachable */
const SDK_URLS = ['https://esm.sh/@anthropic-ai/sdk@1.19.0', 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.19.0/+esm'];
const FALLBACK_BETA = 'server-side-fallback-2026-07-01';

T.apiKey = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
T.apiKeyHint = () => { const k = T.apiKey(); return k ? k.slice(0, 7) + '…' + k.slice(-4) : ''; };
T.setApiKey = function (k) {
  k = String(k || '').trim();
  try { if (k) localStorage.setItem(KEY, k); else localStorage.removeItem(KEY); } catch (e) { /* private mode */ }
  client = null; clientKey = '';
  if (!T.inClaude) { T.ai.off = false; T.cap.sample = T.apiKey() ? sample : null; T.emit('cap', 'sample'); }
};

let SDK = null, client = null, clientKey = '';
async function loadSDK() {
  if (SDK) return SDK;
  for (const u of SDK_URLS) {
    try { const m = await import(u); const A = m.default || m.Anthropic; if (A) { SDK = A; return A; } } catch (e) { /* try the next CDN */ }
  }
  throw { code: 'sdk_load' };
}
async function getClient() {
  const key = T.apiKey(); if (!key) throw { code: 'no_key' };
  const A = await loadSDK();
  if (!client || clientKey !== key) {
    /* the key belongs to the person using this device and is sent only to Anthropic */
    client = new A({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 2 });
    clientKey = key;
  }
  return client;
}

const toMessages = input => typeof input === 'string' ? [{ role: 'user', content: input }]
  : (input || []).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '') }));

/* SDK errors -> the app's error codes (T.aiError turns them into Russian messages) */
function mapError(e) {
  const A = SDK;
  if (e && e.code && !(A && e instanceof A.APIError)) return e;
  if (!A || !e) return { code: 'upstream_error' };
  if (A.APIUserAbortError && e instanceof A.APIUserAbortError) return { code: 'cancelled' };
  if (A.AuthenticationError && e instanceof A.AuthenticationError) return { code: 'bad_key' };
  if (A.PermissionDeniedError && e instanceof A.PermissionDeniedError) return { code: 'forbidden' };
  if (A.NotFoundError && e instanceof A.NotFoundError) return { code: 'model_unavailable' };
  if (A.EnforcedSpendLimitReachedError && e instanceof A.EnforcedSpendLimitReachedError) return { code: 'spend_limit' };
  if (A.RateLimitError && e instanceof A.RateLimitError) return { code: e.errorCode === 'enforced_spend_limit_reached' ? 'spend_limit' : 'api_rate_limited' };
  if (A.APIConnectionError && e instanceof A.APIConnectionError) return { code: 'network' };
  if (e instanceof A.APIError) {
    /* errors inside a stream arrive as a plain APIError: branch on status and type */
    if (e.status === 402 || e.type === 'billing_error') return { code: 'billing' };
    if (e.status === 529 || e.type === 'overloaded_error') return { code: 'overloaded' };
    if (e.status === 429 || e.type === 'rate_limit_error') return { code: 'api_rate_limited' };
    if (e.status === 413 || e.type === 'request_too_large') return { code: 'prompt_too_large' };
    if (e.status === 401 || e.type === 'authentication_error') return { code: 'bad_key' };
    if (e.status === 400 || e.type === 'invalid_request_error') return { code: 'bad_request', message: e.message };
    return { code: 'upstream_error' };
  }
  return { code: 'upstream_error' };
}

/* One request. The person chose an economical model with low effort; the daily cap is counted in T.ask. */
async function run(input, o, json) {
  o = o || {};
  try {
    const c = await getClient();
    const model = o.model || 'claude-haiku-5-5';
    const params = { model, max_tokens: 16000, output_config: { effort: 'low' }, messages: toMessages(input) };
    if (json) params.system = 'Reply with one valid JSON value only: no prose before or after it and no code fences.';
    const opts = o.signal ? { signal: o.signal } : undefined;
    /* Sonnet 5.5 gets the server-side refusal fallback; Haiku 5.5 has none */
    const stream = /sonnet/.test(model)
      ? c.beta.messages.stream(Object.assign({ betas: [FALLBACK_BETA], fallbacks: 'default' }, params), opts)
      : c.messages.stream(params, opts);
    let acc = '';
    if (o.onText) stream.on('text', d => { acc += d; try { o.onText({ text: acc, delta: d }); } catch (err) { /* UI */ } });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === 'refusal') throw { code: 'refused' };
    const text = (msg.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    if (!text.trim()) throw { code: 'empty_completion' };
    return { text, modelApplied: msg.model || model };
  } catch (e) { throw mapError(e); }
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
/* a tiny request to check the key; not counted in the daily limit */
T.testApiKey = async function () {
  const m = T.MODELS[T.set().model] || T.MODELS.haiku;
  const r = await run('Reply with the single word: ready', { model: m[0] }, false);
  return r.text.trim();
};

/* Voice input through the browser (Chrome and Edge on Windows, Safari on iPhone where allowed). */
function webDictation() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  let rec = null, on = false, want = false, restarts = 0, startedAt = 0;
  const cbs = { p: [], f: [], s: [] };
  const emit = (k, v) => cbs[k].forEach(f => { try { f(v); } catch (e) { /* listener */ } });
  return {
    onPartial(f) { cbs.p.push(f); }, onFinal(f) { cbs.f.push(f); }, onState(f) { cbs.s.push(f); },
    active() { return on; },
    start() {
      return new Promise((resolve, reject) => {
        let settled = false;
        const ok = () => { if (!settled) { settled = true; resolve(); } };
        const fail = c => { if (!settled) { settled = true; reject({ code: c }); } };
        try {
          if (rec) { try { rec.abort(); } catch (e) { /* old session */ } }
          rec = new SR();
          rec.lang = T.set().accent || 'en-GB'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
          want = true; restarts = 0;
          rec.onstart = () => { on = true; startedAt = Date.now(); emit('s', { state: 'listening' }); ok(); };
          rec.onresult = ev => {
            let interim = '';
            for (let i = ev.resultIndex; i < ev.results.length; i++) {
              const r = ev.results[i], t = (r[0] && r[0].transcript) || '';
              if (r.isFinal) { if (t.trim()) emit('f', { text: t.trim() }); } else interim += t;
            }
            emit('p', { text: interim.trim() });
          };
          rec.onerror = ev => {
            const c = ev.error;
            if (c === 'not-allowed' || c === 'service-not-allowed') { want = false; emit('s', { state: 'idle', reason: 'not_granted' }); fail('not_granted'); }
            else if (c === 'audio-capture' || c === 'network' || c === 'language-not-supported') { want = false; emit('s', { state: 'idle', reason: 'unavailable' }); fail('unavailable'); }
          };
          rec.onend = () => {
            /* browsers end a session after a pause: carry on while the person has not pressed stop */
            if (want && restarts < 40 && Date.now() - startedAt > 800) { restarts++; try { rec.start(); return; } catch (e) { /* fall through */ } }
            on = false; want = false; emit('s', { state: 'idle' }); fail('unavailable');
          };
          emit('s', { state: 'starting' });
          rec.start();
        } catch (e) { on = false; want = false; emit('s', { state: 'idle', reason: 'unavailable' }); fail('unavailable'); }
      });
    },
    stop() {
      want = false;
      return new Promise(res => {
        if (!rec || !on) { on = false; res(); return; }
        emit('s', { state: 'finishing' });
        const t = setTimeout(res, 1500);
        rec.addEventListener('end', () => { clearTimeout(t); res(); }, { once: true });
        try { rec.stop(); } catch (e) { clearTimeout(t); res(); }
      });
    }
  };
}

/* called by T.initCaps when the page runs on its own */
T.localCaps = function () {
  T.cap.sample = T.apiKey() ? sample : null;
  if (!T.cap.dictation) { const d = webDictation(); if (d) { T.cap.dictation = d; T.setupDict(d); } }
  T.emit('cap', 'sample'); T.emit('cap', 'dictation');
};
})();
