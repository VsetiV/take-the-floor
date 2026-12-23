/* Speech input for the installed app (iPhone home screen, Windows, any browser).
   Three engines behind the same interface as Claude's dictation capability
   (onPartial / onFinal / onState / active / start / stop):
   - "cloud": free recognition with the person's own free keys, recorded with MediaRecorder and sent when
     the person stops. Two services stand in for each other: Groq (Whisper large-v3) and Google
     (Gemini 3.5 Transcribe, word for word). A recording that nobody could recognise is kept and can be tried again.
     The default when a key is saved; without a key it falls back to the engines below.
   - "local": an open speech model (Whisper or Moonshine) that runs on this device in js/stt-worker.js.
     Recorded with the Web Audio API, cut at pauses, recognised phrase by phrase while you speak.
     It is the only option in an iPhone home-screen app: Safari gives no speech service there.
   - "web": the browser's speech service (Chrome, Edge), online.
   Inside Claude the platform's own dictation is used and this file only provides helpers. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc;
const LS = 'take-the-floor.stt';
const CACHE = 'transformers-cache';

T.STT_MODELS = {
  'whisper-base': { key: 'whisper-base', id: 'onnx-community/whisper-base.en', kind: 'whisper', name: 'Whisper Base', size: '≈ 105 mb', note: 'recommended' },
  'moonshine-base': { key: 'moonshine-base', id: 'onnx-community/moonshine-base-ONNX', kind: 'moonshine', name: 'Moonshine Base', size: '≈ 90 mb', note: 'fast' },
  'whisper-small': { key: 'whisper-small', id: 'onnx-community/whisper-small.en', kind: 'whisper', name: 'Whisper Small', size: '≈ 280 mb', note: 'accurate, for computers' }
};

const ua = navigator.userAgent || '';
const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const AC = window.AudioContext || window.webkitAudioContext;
const canLocal = !!(window.Worker && window.WebAssembly && AC && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
/* Safari on iPhone has the speech API, but in a home-screen app it always fails */
const canWeb = !!SR && !(isIOS && standalone);
const MR = window.MediaRecorder;
const canCloud = !!(MR && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.fetch && window.FormData);
const GROQ_STT = 'https://api.groq.com/openai/v1/audio/transcriptions';
const GEM_STT = 'https://generativelanguage.googleapis.com/v1beta/models/';
/* Groq free plan, checked in the docs (rate-limits, Dec 2026): whisper-large-v3 and whisper-large-v3-turbo have the SAME free quota
   (10 req/min, 100 req/day, 1800 audio sec/hour, 7200 sec/day). large-v3 is the more accurate one (WER 10.3% vs 12%), so it is the default;
   turbo stays as a fallback if the first model is refused. */
const GROQ_MODEL = 'whisper-large-v3', GROQ_MODEL_FB = 'whisper-large-v3-turbo', GROQ_DAY = 100;
/* Google does not publish the free daily quota. If this key has no free quota for the transcription model, plain Flash (free) writes the words down. */
const GEM_MODEL = 'gemini-3.5-transcribe', GEM_MODEL_FB = 'gemini-3.5-flash';

function prefs() { try { return Object.assign({ engine: 'auto', model: 'whisper-base', webBroken: false, gpuOff: false }, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) { return { engine: 'auto', model: 'whisper-base', webBroken: false, gpuOff: false }; } }
function savePrefs(p) { try { localStorage.setItem(LS, JSON.stringify(Object.assign(prefs(), p))); } catch (e) { /* private mode */ } T.emit('stt', { kind: 'prefs' }); }
const curModel = () => T.STT_MODELS[prefs().model] || T.STT_MODELS['whisper-base'];
/* the two cloud services: which can be used now (a key, a network, no recent refusal), the chosen one first */
const keyOf = id => (id === 'groq' ? T.groqKey && T.groqKey() : T.gemKey && T.gemKey()) || '';
const downUntil = { groq: 0, gemini: 0 }, downWhy = {}, badKey = { groq: '', gemini: '' };
const cloudAll = () => canCloud ? (prefs().engine === 'gemini' ? ['gemini', 'groq'] : ['groq', 'gemini']).filter(id => keyOf(id) && badKey[id] !== keyOf(id)) : [];
const cloudNow = () => navigator.onLine === false ? [] : cloudAll().filter(id => Date.now() > downUntil[id]);
function mode() {
  const p = prefs(), wants = p.engine === 'groq' || p.engine === 'gemini' || p.engine === 'auto';
  if (wants && cloudNow().length) return 'cloud';
  if (p.engine === 'web' && canWeb) return 'web';
  if (p.engine === 'local' && canLocal) return 'local';
  if (!isIOS && canWeb && !p.webBroken) return 'web';
  /* both services are resting and there is no model here: record anyway, the recording waits for them */
  if (wants && cloudAll().length && !known[curModel().key]) return 'cloud';
  return canLocal ? 'local' : canWeb ? 'web' : 'none';
}
/* recordings sent today from this device */
const USED = 'take-the-floor.sttused';
function used() { let u = {}; try { u = JSON.parse(localStorage.getItem(USED) || '{}') || {}; } catch (e) { u = {}; } const d = new Date().toDateString(); return u.d === d ? u : { d, groq: 0, gemini: 0 }; }
function count(id) { const u = used(); u[id] = (u[id] || 0) + 1; try { localStorage.setItem(USED, JSON.stringify(u)); } catch (e) { /* private mode */ } }

/* ---------- shared listeners ---------- */
const cbs = { p: [], f: [], s: [] };
const emit = (k, v) => cbs[k].forEach(f => { try { f(v); } catch (e) { console.error(e); } });
let state = 'idle';
function setState(s, reason) { state = s; emit('s', reason ? { state: s, reason } : { state: s }); }

/* ---------- the worker that runs the model ---------- */
const W = { w: null, key: '', ready: null, loaded: false, gpu: false, seq: 0, pend: {}, files: {}, lastMs: 0 };
function failAll(msg) { Object.keys(W.pend).forEach(id => { W.pend[id].rej({ code: 'model_error', message: msg }); delete W.pend[id]; }); }
function worker() {
  if (W.w) return W.w;
  const w = new Worker('js/stt-worker.js', { type: 'module' });
  w.onmessage = e => {
    const d = e.data || {};
    if (d.type === 'progress') {
      const p = d.p || {};
      if (p.file && p.total) W.files[p.file] = { loaded: p.loaded, total: p.total };
      if (p.status === 'done' && p.file && W.files[p.file]) W.files[p.file].loaded = W.files[p.file].total;
      let a = 0, b = 0; Object.keys(W.files).forEach(f => { a += W.files[f].loaded; b += W.files[f].total; });
      T.emit('stt', { kind: 'progress', loaded: a, total: b, pct: b ? Math.min(100, Math.round(a / b * 100)) : 0, file: p.file });
      return;
    }
    if (d.type === 'gpu_off') { W.gpu = false; savePrefs({ gpuOff: true }); return; }
    if (d.type === 'alive') return;
    const p = W.pend[d.id]; if (!p) return; delete W.pend[d.id];
    if (d.type === 'error') p.rej({ code: 'model_error', message: d.error }); else p.res(d);
  };
  w.onerror = e => {
    /* the module could not start: usually no internet on the very first run */
    const msg = (e && e.message) || 'worker';
    try { w.terminate(); } catch (err) { /* gone */ }
    W.w = null; W.ready = null; W.loaded = false; W.key = '';
    failAll(msg);
    if (e && e.preventDefault) e.preventDefault();
  };
  W.w = w; return w;
}
function call(msg, transfer) {
  return new Promise((res, rej) => {
    const id = ++W.seq; W.pend[id] = { res, rej }; msg.id = id;
    try { worker().postMessage(msg, transfer || []); } catch (e) { delete W.pend[id]; rej({ code: 'model_error', message: String(e && e.message || e) }); }
  });
}
function load(m) {
  m = m || curModel();
  if (W.ready && W.key === m.key) return W.ready;
  W.key = m.key; W.loaded = false; W.files = {};
  T.emit('stt', { kind: 'loading', model: m.key });
  W.ready = call({ type: 'load', model: { key: m.key, id: m.id, kind: m.kind, gpu: !prefs().gpuOff } }).then(r => {
    W.loaded = true; W.gpu = !!r.gpu; known[m.key] = true;
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* none */ }
    T.emit('stt', { kind: 'ready', model: m.key, gpu: W.gpu });
    return r;
  }, e => { if (W.key === m.key) { W.ready = null; W.key = ''; } T.emit('stt', { kind: 'error', model: m.key, message: e && e.message }); throw e; });
  return W.ready;
}

/* is the model already on this device? */
const known = {};
async function cachedInfo(m) {
  try {
    if (!('caches' in window)) return null;
    const c = await caches.open(CACHE), urls = (await c.keys()).map(r => r.url);
    const has = f => urls.some(u => u.indexOf(m.id + '/resolve/') >= 0 && u.indexOf('/onnx/' + f) >= 0);
    return { dec: has('decoder_model_merged_quantized.onnx'), q8: has('encoder_model_quantized.onnx'), f16: has('encoder_model_fp16.onnx'), tok: urls.some(u => u.indexOf(m.id + '/resolve/') >= 0 && /tokenizer\.json$/.test(u)) };
  } catch (e) { return null; }
}
async function isCached(m) {
  m = m || curModel();
  if (known[m.key]) return true;
  const f = await cachedInfo(m);
  /* the encoder file depends on the device: half precision on a capable graphics chip, 8-bit on the processor */
  const cpu = prefs().gpuOff || !navigator.gpu || m.kind !== 'whisper';
  const ok = !!(f && f.dec && f.tok && (cpu ? f.q8 : (f.f16 || f.q8)));
  known[m.key] = ok; return ok;
}
async function removeModel(m) {
  m = m || curModel();
  if (W.key === m.key) { try { await call({ type: 'unload' }); } catch (e) { /* gone */ } W.ready = null; W.key = ''; W.loaded = false; }
  try { const c = await caches.open(CACHE); const keys = await c.keys(); await Promise.all(keys.filter(r => r.url.indexOf(m.id + '/') >= 0).map(r => c.delete(r))); } catch (e) { /* none */ }
  known[m.key] = false; T.emit('stt', { kind: 'removed', model: m.key });
}

/* ---------- microphone capture ---------- */
/* streaming resampler to 16 kHz with a short moving-average low-pass */
function Resampler(rate) { this.r = rate / 16000; this.k = Math.max(1, Math.round(this.r)); this.h = new Float32Array(this.k); this.hi = 0; this.acc = 0; this.t = 0; this.last = 0; }
Resampler.prototype.push = function (x) {
  const k = this.k, y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) { this.acc += x[i] - this.h[this.hi]; this.h[this.hi] = x[i]; this.hi = (this.hi + 1) % k; y[i] = this.acc / k; }
  const out = []; let t = this.t;
  while (t < y.length - 1) { const i = Math.floor(t), f = t - i, a = i < 0 ? this.last : y[i], b = y[i + 1]; out.push(a + (b - a) * f); t += this.r; }
  this.t = t - y.length; this.last = y[y.length - 1];
  return Float32Array.from(out);
};

/* cuts the 16 kHz stream into phrases at pauses; out(audio, speechSeconds, final) */
const FR = 480; /* 30 ms */
function Segmenter(o, out) { this.o = o; this.out = out; this.buf = new Float32Array(16000 * 32); this.n = 0; this.e = []; this.rest = 0; this.sp = 0; this.sil = 0; this.peak = 0; this.noise = null; }
Segmenter.prototype.push = function (x) {
  if (this.n + x.length > this.buf.length) { const b = new Float32Array(Math.max(this.buf.length * 2, this.n + x.length)); b.set(this.buf.subarray(0, this.n)); this.buf = b; }
  this.buf.set(x, this.n); this.n += x.length;
  let lvl = 0;
  while (this.rest + FR <= this.n) {
    let s = 0; for (let i = this.rest; i < this.rest + FR; i++) s += this.buf[i] * this.buf[i];
    const r = Math.sqrt(s / FR); this.e.push(r); this.rest += FR; lvl = Math.max(lvl, r);
    if (this.noise === null) this.noise = Math.min(r, 0.01);
    const speech = r > Math.max(this.noise * 2.5, 0.004);
    this.noise = speech ? this.noise * 0.998 + r * 0.002 : this.noise * 0.9 + r * 0.1;
    if (speech) { this.sp += 0.03; this.sil = 0; this.peak = Math.max(this.peak, r); } else this.sil += 0.03;
  }
  const dur = this.n / 16000;
  if (this.sp < 0.12 && dur > 3) this.drop(0.5); /* only silence so far: keep the last half second */
  else if (this.sp >= 0.3 && this.sil >= this.o.silMs / 1000 && dur >= this.o.minSec) this.cut(this.n, false);
  else if (dur >= this.o.maxSec) {
    const k0 = Math.max(0, this.e.length - 100); let k = this.e.length - 1;
    for (let i = k0; i < this.e.length; i++) if (this.e[i] < this.e[k]) k = i;
    this.cut(Math.max(FR, (k + 1) * FR), false);
  }
  return lvl;
};
Segmenter.prototype.drop = function (keepSec) {
  const keep = Math.min(this.n, Math.round(keepSec * 16000)), rem = this.buf.slice(this.n - keep, this.n);
  this.buf.set(rem, 0); this.n = rem.length; this.e = []; this.rest = 0; this.sp = 0; this.sil = 0; this.peak = 0;
};
Segmenter.prototype.cut = function (at, final) {
  const a = this.buf.slice(0, at), sp = this.sp, peak = this.peak, rem = this.buf.slice(at, this.n);
  this.buf.set(rem, 0); this.n = rem.length; this.e = []; this.rest = 0; this.sp = 0; this.sil = 0; this.peak = 0;
  if (sp >= 0.2 || (final && a.length > 8000 && (sp >= 0.08 || peak > 0.004))) this.out(a, sp, final);
};
Segmenter.prototype.flush = function () { this.cut(this.n, true); };

function wavBlob(chunks) {
  let n = 0; chunks.forEach(c => { n += c.length; });
  const buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  let o = 44; chunks.forEach(c => { for (let i = 0; i < c.length; i++) { const s = Math.max(-1, Math.min(1, c[i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7FFF, true); o += 2; } });
  return new Blob([buf], { type: 'audio/wav' });
}

/* what a speech model says to silence or noise */
const JUNK = /^(thank you\.?|thanks for watching!?|thank you for watching\.?|you|bye\.?|okay\.?|so\.?|\.+|i'm sorry\.?|amen\.?)$/i;
function clean(text, sp) {
  let t = String(text || '').replace(/\[[^\]]*\]|\([^)]*\)|\*[^*]*\*|♪+/g, ' ').replace(/\s+/g, ' ').trim();
  /* a loop: the same sentence three times or more */
  const parts = (t.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).map(p => p.trim()).filter(Boolean);
  if (parts.length >= 3) { const out = []; parts.forEach(p => { if (out.length < 2 || out[out.length - 1] !== p || out[out.length - 2] !== p) out.push(p); }); t = out.join(' '); }
  if (JUNK.test(t) && sp < 1.2) return '';
  return t;
}

/* ---------- local engine ---------- */
const L = { ctx: null, stream: null, src: null, proc: null, rs: null, seg: null, all: [], queue: Promise.resolve(), pending: 0, finishing: null, url: '', lastSec: 0, total: 0, token: 0, lvlAt: 0 };
function segOpts() {
  const m = curModel();
  if (m.kind === 'moonshine') return { minSec: 1.2, maxSec: 20, silMs: 500 };
  return W.gpu ? { minSec: 2.5, maxSec: 28, silMs: 600 } : { minSec: 6, maxSec: 28, silMs: 700 };
}
function stopCapture() {
  try { if (L.proc) { L.proc.onaudioprocess = null; L.proc.disconnect(); } } catch (e) { /* gone */ }
  try { if (L.src) L.src.disconnect(); } catch (e) { /* gone */ }
  try { if (L.stream) L.stream.getTracks().forEach(t => t.stop()); } catch (e) { /* gone */ }
  try { if (L.ctx && L.ctx.state !== 'closed') L.ctx.close(); } catch (e) { /* gone */ }
  L.proc = L.src = L.stream = L.ctx = null;
}
function onSegment(a, sp) {
  L.pending++; emit('p', { text: '… transcribing' });
  const m = curModel();
  L.queue = L.queue.then(() => load(m)).then(() => call({ type: 'run', audio: a }, [a.buffer])).then(r => {
    W.lastMs = r.ms || 0; if (typeof r.gpu === 'boolean') W.gpu = r.gpu;
    const t = clean(r.text, sp);
    if (t) emit('f', { text: ' ' + t });
  }, e => {
    console.warn('stt', e);
    T.toast && T.toast(e && e.code === 'model_error' && !W.loaded ? 'The model did not load. Check your internet and VPN.' : 'Could not transcribe that phrase. Try again.', 4500);
  }).then(() => { L.pending--; emit('p', { text: L.pending ? '… transcribing' : '' }); });
}
const local = {
  active: () => state !== 'idle',
  start() {
    if (state !== 'idle') return Promise.resolve();
    let ctx = null;
    /* the audio context must be created right inside the tap, or iPhone keeps it silent */
    try { ctx = new AC(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); } catch (e) { return Promise.reject({ code: 'mic_missing' }); }
    setState('starting');
    const m = curModel(), token = ++L.token;
    const cancelled = s => { if (token === L.token) return false; try { if (s) s.getTracks().forEach(t => t.stop()); } catch (e) { /* gone */ } try { ctx.close(); } catch (e) { /* gone */ } return true; };
    return (async () => {
      const have = await isCached(m);
      if (cancelled()) return;
      if (!have) { try { ctx.close(); } catch (e) { /* gone */ } setState('idle', 'need_model'); throw { code: 'need_model' }; }
      load(m).catch(() => {});
      let stream = null;
      if (G.warm && G.warm.getTracks().every(t => t.readyState === 'live')) { stream = G.warm; clearTimeout(G.warmT); G.warm = null; G.warmT = 0; }
      else try { coolMic(); stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
      catch (e) {
        if (cancelled()) return;
        try { ctx.close(); } catch (err) { /* gone */ }
        const c = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'mic_denied' : 'mic_missing';
        setState('idle', c); throw { code: c };
      }
      if (cancelled(stream)) return;
      if (ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) { /* carry on */ } }
      if (cancelled(stream)) return;
      L.ctx = ctx; L.stream = stream; L.all = []; L.total = 0;
      if (L.url) { try { URL.revokeObjectURL(L.url); } catch (e) { /* gone */ } L.url = ''; }
      L.rs = new Resampler(ctx.sampleRate);
      L.seg = new Segmenter(segOpts(), onSegment);
      L.src = ctx.createMediaStreamSource(stream);
      L.proc = ctx.createScriptProcessor(4096, 1, 1);
      L.proc.onaudioprocess = ev => {
        if (state !== 'listening') return;
        const x = L.rs.push(ev.inputBuffer.getChannelData(0));
        if (!x.length) return;
        L.all.push(x); L.total += x.length;
        const lvl = L.seg.push(x), now = Date.now();
        /* input level for the pulsing ring around the microphone (a separate event: no re-render) */
        if (now - L.lvlAt > 120) { L.lvlAt = now; T.emit('sttlevel', Math.min(1, lvl * 10)); }
        if (L.total > 16000 * 600) local.stop(); /* ten minutes is enough for one answer */
      };
      L.src.connect(L.proc); L.proc.connect(ctx.destination);
      setState('listening');
    })();
  },
  stop() {
    if (state === 'idle') return Promise.resolve();
    if (L.finishing) return L.finishing;
    if (state === 'starting') { L.token++; stopCapture(); setState('idle'); return Promise.resolve(); }
    setState('finishing');
    stopCapture();
    if (L.seg) L.seg.flush();
    L.lastSec = L.total / 16000;
    L.finishing = L.queue.then(() => {
      if (L.all.length) { try { L.url = URL.createObjectURL(wavBlob(L.all)); } catch (e) { L.url = ''; } }
      L.all = []; L.finishing = null; setState('idle');
    });
    return L.finishing;
  }
};
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && state === 'listening' && cur === local) local.stop(); });

/* ---------- web engine: the browser's speech service ---------- */
let rec = null, wOn = false, want = false; /* want = carry on listening after a pause, until stop */
const web = {
  active: () => wOn,
  start() {
    return new Promise((resolve, reject) => {
      want = true; let settled = false, gotStart = false, startedAt = 0, quick = 0;
      const ok = () => { if (!settled) { settled = true; resolve(); } };
      const fail = c => { if (!settled) { settled = true; reject({ code: c }); } };
      try {
        if (rec) { try { rec.abort(); } catch (e) { /* old session */ } }
        const r = rec = new SR();
        r.lang = T.set().accent || 'en-GB'; r.continuous = !isIOS; r.interimResults = true; r.maxAlternatives = 1;
        r.onstart = () => { gotStart = true; wOn = true; startedAt = Date.now(); setState('listening'); ok(); };
        r.onresult = ev => {
          let interim = '';
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            const x = ev.results[i], t = (x[0] && x[0].transcript) || '';
            if (x.isFinal) { if (t.trim()) emit('f', { text: ' ' + t.trim() }); } else interim += t;
          }
          emit('p', { text: interim.trim() });
        };
        r.onerror = ev => {
          const c = ev.error;
          if (c === 'no-speech' || c === 'aborted') return;
          want = false;
          if (c === 'not-allowed') { fail('mic_denied'); setState('idle', 'mic_denied'); return; }
          /* the speech service is not reachable from here: switch this device to the built-in model */
          if (canLocal && (c === 'service-not-allowed' || c === 'network' || c === 'language-not-supported' || c === 'audio-capture')) {
            savePrefs({ webBroken: true }); fail('web_off'); setState('idle', 'web_off'); return;
          }
          fail('unavailable'); setState('idle', 'web_error');
        };
        r.onend = () => {
          if (r !== rec) return;
          /* browsers end a session after a pause: carry on until stop is pressed, but never loop */
          if (want && gotStart) {
            quick = Date.now() - startedAt < 1200 ? quick + 1 : 0;
            if (quick < 3) { try { startedAt = Date.now(); r.start(); return; } catch (e) { /* fall through */ } }
          }
          wOn = false; want = false; emit('p', { text: '' }); setState('idle'); fail('unavailable');
        };
        setState('starting');
        r.start();
      } catch (e) { wOn = false; setState('idle', 'web_error'); fail('unavailable'); }
    });
  },
  stop() {
    return new Promise(res => {
      const r = rec; want = false;
      if (!r || !wOn) { wOn = false; res(); return; }
      setState('finishing');
      const t = setTimeout(() => { wOn = false; setState('idle'); res(); }, 1500);
      r.addEventListener('end', () => { clearTimeout(t); res(); }, { once: true });
      try { r.stop(); } catch (e) { clearTimeout(t); wOn = false; setState('idle'); res(); }
    });
  }
};

/* ---------- cloud engine: Groq and Google with the person's free keys ---------- */
const NAME = { groq: 'Groq', gemini: 'Google' };
const G = { rec: null, stream: null, chunks: [], mime: '', ctx: null, an: null, lvlT: 0, capT: 0, t0: 0, url: '', sec: 0, token: 0, finishing: null, hint: '', by: 'groq', ms: 0, on: false,
  pending: [] /* recordings not recognised yet: [{blob, send, sec, hint}] */ };
function dropPending() { G.pending = []; }
/* iPhone Safari records AAC in MP4; Chrome, Edge and Firefox record Opus in WebM */
function pickMime() {
  if (!MR) return '';
  const list = isIOS ? ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'] : ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  for (const m of list) { try { if (!MR.isTypeSupported || MR.isTypeSupported(m)) return m; } catch (e) { /* next */ } }
  return '';
}
const extOf = mime => /mp4|aac|m4a/.test(mime) ? 'm4a' : /ogg/.test(mime) ? 'ogg' : /wav/.test(mime) ? 'wav' : 'webm';
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* "try again in 1h7m12.5s" -> milliseconds */
function waitOf(msg) {
  const m = /(?:try again|retry) in ((?:[\d.]+(?:ms|h|m|s)\s*)+)/i.exec(msg || ''); if (!m) return 0;
  let ms = 0; m[1].replace(/([\d.]+)(ms|h|m|s)/gi, (x, n, u) => { ms += n * { ms: 1, s: 1000, m: 60000, h: 3600000 }[u.toLowerCase()]; }); return ms;
}
const limitError = msg => { const day = /per ?day|\bRPD\b|\bASPD\b/i.test(msg); return { code: day ? 'cloud_day' : 'cloud_limit', wait: waitOf(msg) || (day ? 1800000 : 60000), message: msg }; };
const NOKEY = { code: 'cloud_key' }, NET = { code: 'cloud_net', wait: 60000 };
async function post(url, init, sec) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), Math.min(60000, 20000 + sec * 500));
  try { const res = await fetch(url, Object.assign({ method: 'POST', signal: ac.signal }, init)); return { ok: res.ok, status: res.status, data: await res.json().catch(() => null) }; }
  catch (e) { throw NET; }
  finally { clearTimeout(t); }
}

/* the request Groq expects (OpenAI-compatible): multipart form with the audio file */
function groqForm(job, model) {
  const fd = new FormData();
  fd.append('file', job.send, 'speech.' + extOf(job.send.type));
  fd.append('model', model);
  fd.append('language', 'en');
  fd.append('response_format', 'verbose_json');
  fd.append('temperature', '0');
  /* words of the topic help Whisper spell them right; it reads at most 224 tokens of it */
  if (job.hint) fd.append('prompt', job.hint.slice(0, 800));
  return fd;
}
/* over noise Whisper invents phrases: it marks them itself as "no speech" */
function groqText(d) {
  const seg = d && Array.isArray(d.segments) ? d.segments : null; if (!seg) return clean(d && d.text, 9);
  return clean(seg.filter(x => !(x.no_speech_prob > 0.6 && (x.avg_logprob < -1 || JUNK.test(String(x.text || '').trim())))).map(x => String(x.text || '').trim()).join(' '), 9);
}
async function askGroq(job) {
  const key = keyOf('groq'), send = model => post(GROQ_STT, { headers: { Authorization: 'Bearer ' + key }, body: groqForm(job, model) }, job.sec);
  let r = await send(GROQ_MODEL);
  /* the model is unknown or not allowed for this key: try the turbo one (same quota) */
  if (r.status === 400 || r.status === 404) r = await send(GROQ_MODEL_FB);
  if (r.ok) return groqText(r.data);
  const msg = String((r.data && r.data.error && r.data.error.message) || '');
  if (r.status === 401) { badKey.groq = key; throw NOKEY; }
  if (r.status === 403) throw NET; /* Groq refuses this network: VPN is off */
  if (r.status === 429) throw limitError(msg);
  throw { code: 'cloud_error', message: msg };
}

const toBase64 = blob => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(',')[1] || ''); f.onerror = rej; f.readAsDataURL(blob); });
function gemError(status, data) {
  const e = (data && data.error) || {}, msg = String(e.message || ''), all = msg + ' ' + JSON.stringify(e.details || '');
  if (status === 401 || /API_KEY_INVALID|API key not valid/i.test(all)) return { code: 'cloud_key', message: msg };
  if (/location is not supported/i.test(msg)) return { code: 'cloud_place', message: msg };
  if (status === 429) return Object.assign(limitError(all), { none: /limit: 0\b/.test(all) });
  return { code: 'cloud_error', message: msg, status };
}
async function askGemini(job) {
  const key = keyOf('gemini');
  /* one request may weigh 20 MB: a very long answer goes as it was recorded, compressed */
  const f = job.send.size > 13e6 ? job.blob : job.send, type = extOf(f.type) === 'm4a' ? 'audio/m4a' : f.type || 'audio/webm';
  const audio = { inlineData: { mimeType: type, data: await toBase64(f) } };
  const words = Array.from(new Set((job.hint || '').match(/[A-Za-z][A-Za-z'’-]{3,}/g) || [])).slice(0, 50);
  const ask = (model, parts, config) => post(GEM_STT + model + ':generateContent', { headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: config }) }, job.sec);
  let r = await ask(GEM_MODEL, [audio], { audioTranscriptionConfig: Object.assign({ mode: 'VERBATIM', languageCodes: ['en-US'] }, words.length ? { customVocabulary: words } : {}) });
  let err = r.ok ? null : gemError(r.status, r.data);
  if (err && (r.status === 404 || err.none)) {
    r = await ask(GEM_MODEL_FB, [audio, { text: 'Write down this English speech word for word. The speaker is a learner: keep every grammar mistake, wrong word, repetition and filler exactly as said. Output only the words. If nobody speaks, output [silence].' }], { temperature: 0 });
    err = r.ok ? null : gemError(r.status, r.data);
  }
  if (err) { if (err.code === 'cloud_key') badKey.gemini = key; throw err.code === 'cloud_place' ? NET : err; }
  const c = r.data && r.data.candidates && r.data.candidates[0];
  return clean(((c && c.content && c.content.parts) || []).filter(p => !p.thought).map(p => p.text || (p.audioTranscription && p.audioTranscription.text) || '').join(' '), 9);
}
const ASK = { groq: askGroq, gemini: askGemini };

/* One recording: the services in turn, then the model on this device. Returns the text ('' = no speech in it). */
async function recognise(job) {
  let err = null; const tried = {}, lost = {};
  for (let round = 0; round < 2; round++) {
    for (const id of cloudNow()) {
      if (tried[id]) continue;
      const t0 = Date.now();
      try { const text = await ASK[id](job); count(id); G.by = id; Object.keys(lost).forEach(x => { downUntil[x] = Date.now() + NET.wait; }); downUntil[id] = 0; G.ms = W.lastMs = Date.now() - t0; return text; }
      catch (e) {
        const x = e && e.code ? e : { code: 'cloud_error', message: String((e && e.message) || e) };
        console.warn(NAME[id] + ' speech', x.code, x.message || '');
        if (!err || err.code === 'cloud_key') err = x;
        if (x.code === 'cloud_limit' || x.code === 'cloud_day' || x.code === 'cloud_key') tried[id] = 1;
        if (x === NET) lost[id] = 1; /* if the other service answers, this one rests for a minute: no long waiting every time */
        else if (x.wait) { downUntil[id] = Date.now() + x.wait; downWhy[id] = x.code; }
      }
    }
    if (round) break;
    if (err && (err.code === 'cloud_net' || err.code === 'cloud_error')) await sleep(900); /* a short break in the network: once more by itself */
    else break;
  }
  const why = err || { code: navigator.onLine === false ? 'cloud_net' : cloudAll().length ? downWhy[cloudAll()[0]] || 'cloud_net' : 'cloud_key' };
  /* out of reach: the next recordings go straight to another engine for a minute */
  if (why === NET) cloudNow().forEach(id => { downUntil[id] = Date.now() + NET.wait; downWhy[id] = 'cloud_net'; });
  let text;
  try { text = await localFromBlob(job.blob); } catch (e) { throw why; }
  T.toast && T.toast('The speech service did not answer: the model on this device was used.', 4500);
  return text;
}
async function localFromBlob(blob) {
  const m = curModel();
  if (!canLocal || !(await isCached(m))) throw { code: 'no_local' };
  const a = await decode16(blob);
  await load(m);
  const sec = a.length / 16000, r = await call({ type: 'run', audio: a }, [a.buffer]);
  return clean(r.text, sec);
}

/* decode, mix to mono, resample to 16 kHz (what the models use inside anyway) */
async function decode16(blob) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, tmp = new AC(); let buf;
  try { const ab = await blob.arrayBuffer(); buf = await new Promise((res, rej) => { const p = tmp.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); }); }
  finally { try { tmp.close(); } catch (e) { /* gone */ } }
  const off = new OAC(1, Math.max(1, Math.ceil(buf.duration * 16000)), 16000);
  const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
  return (await off.startRendering()).getChannelData(0).slice();
}
/* Before sending: cut the silence at both ends and pack as 16-bit WAV. Returns null when there is no voice in the recording. */
const PAD_SEC = 0.45; /* short phrases lose most when a soft first or last sound is cut, so keep more room */
async function prepareAudio(blob) {
  const a = await decode16(blob);
  /* energy per 20 ms frame; "voice" = clearly above the noise floor of this recording */
  const F = 320, nf = Math.floor(a.length / F), en = new Float32Array(nf);
  for (let f = 0; f < nf; f++) { let e = 0; for (let i = f * F; i < (f + 1) * F; i++) e += a[i] * a[i]; en[f] = Math.sqrt(e / F); }
  if (nf < 10) return null;
  const sorted = Array.from(en).sort((x, y) => x - y), floor = sorted[Math.floor(nf * 0.1)], peak = sorted[nf - 1];
  /* nothing at all, or an even quiet hiss. A loud even sound may be speech without pauses: let the service decide */
  if (peak < 0.004 || (peak < 0.02 && peak < floor * 2.5)) return null;
  const thr = Math.max(floor * 2.5, peak * 0.04, 0.003);
  let first = -1, last = -1;
  for (let f = 0; f < nf; f++) if (en[f] > thr) { if (first < 0) first = f; last = f; }
  if (first < 0) return blob;
  const pad = Math.round(PAD_SEC * 16000);
  return wavBlob([a.slice(Math.max(0, first * F - pad), Math.min(a.length, (last + 1) * F + pad))]);
}
/* the mic stays open 45 s after a recording: the next start is instant, so the first word of a short phrase is not lost
   while the microphone wakes up. Leaving the app, 45 s of quiet or the app's own voice (T.speak) closes it. */
function coolMic() { clearTimeout(G.warmT); G.warmT = 0; try { if (G.warm) G.warm.getTracks().forEach(t => t.stop()); } catch (e) { /* gone */ } G.warm = null; }
function cloudRelease(keep) {
  clearInterval(G.lvlT); clearTimeout(G.capT); G.lvlT = 0; G.capT = 0;
  if (keep && G.stream && G.stream.getTracks().some(t => t.readyState === 'live')) { coolMic(); G.warm = G.stream; G.warmT = setTimeout(coolMic, 45000); }
  else try { if (G.stream) G.stream.getTracks().forEach(t => t.stop()); } catch (e) { /* gone */ }
  try { if (G.ctx && G.ctx.state !== 'closed') G.ctx.close(); } catch (e) { /* gone */ }
  G.stream = G.ctx = G.an = null;
}
/* when the exercise gave no hint: the English heading of the current screen (the topic words help spelling) */
function autoHint() {
  try { const el = document.querySelector('[data-stt-hint]'), h = document.querySelector('main h2'), t = el ? el.getAttribute('data-stt-hint') : h ? h.textContent : ''; return /[а-яё]/i.test(t) ? '' : t.replace(/\s+/g, ' ').trim().slice(0, 200); } catch (e) { return ''; }
}
/* everything not recognised yet, in the order it was said; stops at the first failure and keeps the rest */
async function drain() {
  let some = false;
  while (G.pending.length) {
    const job = G.pending[0]; let text;
    try { text = await recognise(job); } catch (e) { return (e && e.code) || 'cloud_error'; }
    if (G.pending[0] !== job) return ''; /* dropped meanwhile: the person has moved on */
    G.pending.shift();
    if (text) { some = true; emit('f', { text: ' ' + text }); }
  }
  return some ? '' : 'no_voice';
}
const finish = reason => { emit('p', { text: '' }); G.on = false; G.finishing = null; setState('idle', reason || undefined); };
window.addEventListener('hashchange', () => { G.hint = ''; dropPending(); }); /* a hint and a kept recording belong to one screen */
const cloud = {
  active: () => G.on,
  start(opts) {
    if (G.on) return Promise.resolve();
    G.on = true; setState('starting');
    if (!(opts && opts.keep)) dropPending();
    const token = ++G.token;
    /* the level meter's audio context must be created right inside the tap on iPhone */
    let ctx = null; try { ctx = AC ? new AC() : null; if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); } catch (e) { ctx = null; }
    return (async () => {
      let stream = null;
      if (G.warm && G.warm.getTracks().every(t => t.readyState === 'live')) { stream = G.warm; clearTimeout(G.warmT); G.warm = null; G.warmT = 0; }
      else try { coolMic(); stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
      catch (e) {
        try { if (ctx) ctx.close(); } catch (err) { /* gone */ }
        const c = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'mic_denied' : 'mic_missing';
        G.on = false; setState('idle', c); throw { code: c };
      }
      if (token !== G.token) { stream.getTracks().forEach(t => t.stop()); try { if (ctx) ctx.close(); } catch (e) { /* gone */ } return; }
      G.mime = pickMime(); G.chunks = []; G.stream = stream; G.ctx = ctx;
      if (G.url) { try { URL.revokeObjectURL(G.url); } catch (e) { /* gone */ } G.url = ''; }
      let rec;
      try { rec = G.mime ? new MR(stream, { mimeType: G.mime }) : new MR(stream); }
      catch (e) { try { rec = new MR(stream); } catch (err) { cloudRelease(); G.on = false; setState('idle', 'mic_missing'); throw { code: 'mic_missing' }; } }
      if (!G.mime) G.mime = rec.mimeType || '';
      G.rec = rec;
      rec.ondataavailable = ev => { if (ev.data && ev.data.size) G.chunks.push(ev.data); };
      try {
        if (ctx) {
          const src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser(); an.fftSize = 1024; src.connect(an); G.an = an;
          const buf = new Float32Array(an.fftSize);
          G.lvlT = setInterval(() => { if (!G.an) return; G.an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; T.emit('sttlevel', Math.min(1, Math.sqrt(s / buf.length) * 10)); }, 120);
        }
      } catch (e) { /* no level meter: recording still works */ }
      rec.start(1000);
      G.t0 = Date.now();
      G.capT = setTimeout(() => cloud.stop(), 600000); /* ten minutes is enough for one answer */
      setState('listening');
    })();
  },
  stop() {
    if (!G.on) return Promise.resolve();
    if (G.finishing) return G.finishing;
    const rec = G.rec;
    if (!rec || state === 'starting') { G.token++; cloudRelease(); G.on = false; setState('idle'); return Promise.resolve(); }
    setState('finishing'); emit('p', { text: '… transcribing' });
    const hint = G.hint || '', auto = G.hint === '';
    G.finishing = (async () => {
      /* post-roll: people tap "stop" a moment before the last word is finished; keep recording for 350 ms more */
      await sleep(350);
      await new Promise(res => { rec.addEventListener('stop', () => res(), { once: true }); try { rec.stop(); } catch (e) { res(); } setTimeout(res, 3000); });
      G.sec = (Date.now() - G.t0) / 1000; L.lastSec = G.sec;
      cloudRelease(true); G.rec = null;
      const blob = new Blob(G.chunks, { type: (G.mime || 'audio/webm').split(';')[0] }); G.chunks = [];
      let send = null;
      if (blob.size) {
        try { G.url = URL.createObjectURL(blob); } catch (e) { G.url = ''; }
        try { send = await prepareAudio(blob); } catch (e) { send = blob; /* this browser cannot open its own recording: the service can */ }
      }
      if (send) G.pending.push({ blob, send, sec: G.sec, hint: (auto && G.sec >= 4 ? autoHint() : hint).replace(/\s+/g, ' ').trim() });
      finish(await drain());
    })();
    return G.finishing;
  },
  retry() {
    if (G.on || !G.pending.length) return Promise.resolve();
    G.on = true; setState('finishing'); emit('p', { text: '… transcribing' });
    /* the person asks for it: do not wait for the end of a pause */
    downUntil.groq = downUntil.gemini = 0;
    G.finishing = drain().then(finish);
    return G.finishing;
  }
};
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'hidden') return; if (state === 'listening' && cur === cloud) cloud.stop(); coolMic(); });
window.addEventListener('hashchange', () => { if (!G.on) coolMic(); });
if (canLocal) isCached().catch(() => {}); /* mode() must know whether the model is here */

/* ---------- the engine the app uses (same shape as the platform's dictation) ---------- */
let cur = null;
const engine = {
  onPartial(f) { cbs.p.push(f); }, onFinal(f) { cbs.f.push(f); }, onState(f) { cbs.s.push(f); },
  active() { return !!cur && cur.active(); },
  start(opts) { const m = mode(); if (m === 'none') return Promise.reject({ code: 'unavailable' }); cur = m === 'cloud' ? cloud : m === 'web' ? web : local; if (cur !== cloud && !(opts && opts.keep)) dropPending(); return cur.start(opts); },
  stop() { return cur ? cur.stop() : Promise.resolve(); },
  /* recognise the kept recordings once more */
  retry() { if (engine.active() || !G.pending.length) return Promise.resolve(); cur = cloud; return cloud.retry(); }
};

T.speech = {
  isIOS, standalone, canLocal, canWeb, canCloud, prefs, savePrefs, mode, curModel, isCached, load, removeModel, cachedInfo,
  /* words of the topic: a hint for spelling. '' = take the heading of the screen, false = no hint at all */
  setHint(t) { G.hint = t === false ? false : String(t || ''); },
  pickMime, coolMic, dropPending,
  pending: () => G.pending.length > 0,
  /* recordings left today on the free Groq plan (null without a Groq key: Google does not say) */
  left: () => (keyOf('groq') ? Math.max(0, GROQ_DAY - (used().groq || 0)) : null),
  usageText() { const l = T.speech.left(), g = keyOf('gemini') ? 'Google: ' + (used().gemini || 0) + ' sent' : ''; return [l == null ? '' : 'Groq: ' + l + ' of ' + GROQ_DAY + ' left', g].filter(Boolean).join(' · '); },
  /* a tiny request to check the Google key */
  async testGemini() { const res = await fetch(GEM_STT + GEM_MODEL, { headers: { 'x-goog-api-key': keyOf('gemini') } }).catch(() => { throw { code: 'network' }; }); if (res.ok) { badKey.gemini = ''; return; } throw gemError(res.status, await res.json().catch(() => null)); },
  /* the engine in use, for people */
  label() { const m = mode(); return m === 'cloud' ? ((cloudNow()[0] || cloudAll()[0]) === 'gemini' ? 'Google · Gemini Transcribe' : 'Groq · Whisper large-v3') : m === 'web' ? 'browser service' : m === 'local' ? 'on-device model ' + curModel().name : 'none'; },
  engine: () => (mode() === 'none' ? null : engine),
  state: () => state,
  loaded: () => W.loaded && W.key === curModel().key,
  gpu: () => W.gpu,
  lastMs: () => W.lastMs,
  lastAudio: () => (cur === local ? L.url : cur === cloud ? G.url : ''),
  lastSeconds: () => L.lastSec,
  /* load a model that is already on the device, so the first phrase is quick */
  warm() { if (T.inClaude || mode() !== 'local') return; const m = curModel(); isCached(m).then(ok => { if (ok) load(m).catch(() => {}); }); }
};

/* ---------- download dialog ---------- */
const fmtMB = b => (b / 1048576).toFixed(b > 104857600 ? 0 : 1).replace('.', ',') + ' mb';
T.sttSetup = function (after) {
  if (T.inClaude || !canLocal) return;
  const m = curModel();
  T.modal('<h2 class="disp">Speech</h2>' +
    '<p style="margin-top:10px">Speech recognition model: <b>' + esc(m.name) + '</b> · ' + esc(m.size) + '</p>' +
    '<div class="prog" id="sp" hidden><i style="--p:0"></i></div><p class="small" id="ss" role="status" style="min-height:1.5em"></p>' +
    '<div class="row end"><button class="btn ghost" type="button" data-close>later</button><button class="btn red" type="button" id="sgo">download model</button></div>', (box, close) => {
    const go = T.$('#sgo', box), bar = T.$('#sp', box), st = T.$('#ss', box);
    const onP = e => {
      if (!box.isConnected) { T.off('stt', onP); return; }
      if (e.kind === 'progress') { bar.hidden = false; T.$('i', bar).style.setProperty('--p', e.pct / 100); st.textContent = 'Downloading: ' + e.pct + '%' + (e.total ? ' (' + fmtMB(e.loaded) + ' of ' + fmtMB(e.total) + ')' : ''); }
    };
    T.on('stt', onP);
    go.addEventListener('click', () => {
      go.disabled = true; st.textContent = 'Connecting…'; bar.hidden = false;
      load(m).then(() => {
        T.off('stt', onP); T.$('i', bar).style.setProperty('--p', 1);
        st.innerHTML = '<b>Done.</b>';
        go.textContent = 'close'; go.disabled = false; go.onclick = () => { close(); if (after) after(); };
      }, e => {
        st.textContent = 'Download failed. Check your internet and VPN.' + (e && e.message ? ' (' + String(e.message).slice(0, 120) + ')' : '');
        go.disabled = false; go.textContent = 'retry';
      });
    });
  });
};

/* ---------- settings block (Preferences → Speech) ---------- */
T.sttPrefs = function (host) {
  if (T.inClaude) { host.innerHTML = ''; return; }
  const draw = async () => {
    if (!host.isConnected) return;
    const p = prefs(), m = curModel(), md = mode(), have = canLocal ? await isCached(m) : false;
    const engSeg = '<div class="seg" data-stt="engine" style="flex-wrap:wrap">' + [['auto', 'auto'], ['groq', 'Groq'], ['gemini', 'Google'], ['local', 'in app'], ['web', 'browser']].filter(o => o[0] !== 'web' || canWeb).filter(o => o[0] !== 'local' || canLocal).filter(o => (o[0] !== 'groq' && o[0] !== 'gemini') || canCloud)
      .map(o => '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (p.engine === o[0]) + '">' + o[1] + '</button>').join('') + '</div>';
    const modelList = Object.keys(T.STT_MODELS).map(k => { const x = T.STT_MODELS[k]; return '<button type="button" class="opt" data-sttm="' + k + '" aria-pressed="' + (m.key === k) + '"><span style="flex:1"><b>' + esc(x.name) + '</b> · ' + esc(x.size) + '<br><span class="small muted">' + esc(x.note) + '</span></span>' + (m.key === k ? '<span class="tag o">selected</span>' : '') + '</button>'; }).join('');
    const chosen = p.engine === 'groq' || p.engine === 'gemini' ? p.engine : '', ready = cloudNow();
    const gnote = !chosen || ready[0] === chosen ? '' : !keyOf(chosen) ? ' A key is needed: <a href="#ai">AI</a>.' : ' ' + NAME[chosen] + ' is unavailable.';
    const now = md === 'cloud' ? 'Now: <b>' + NAME[ready[0] || cloudAll()[0]] + '</b>' + (T.speech.usageText() ? '<br>Today: ' + esc(T.speech.usageText()) : '')
      : md === 'local' ? 'Now: <b>' + esc(m.name) + '</b>' + (have ? (W.loaded && W.key === m.key ? ' · loaded' : ' · downloaded') : ' · <b>not downloaded</b>')
      : md === 'web' ? 'Now: <b>browser</b>' : 'Speech recognition is unavailable.';
    const nowAll = now + gnote;
    host.innerHTML = '<div class="prefrow"><div><h3>how to recognize speech</h3></div><div>' + engSeg + '</div></div>' +
      (canLocal ? '<div class="prefrow" style="grid-template-columns:1fr"><div><h3>on-device model</h3><div class="opts">' + modelList + '</div></div></div>' : '') +
      '<p class="small" id="sttnow" style="margin:12px 0 10px">' + nowAll + '</p>' +
      '<div class="row">' + (canLocal && !have ? '<button class="btn red sm" type="button" id="sttdl">download model</button>' : '') +
      '<button class="btn sm" type="button" id="stttest">' + T.icon.mic + ' test recognition</button>' +
      (canLocal && have ? '<button class="btn ghost sm" type="button" id="sttdel">delete model</button>' : '') + '</div>';
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('[data-stt] [data-v]');
    if (b) { e.stopPropagation(); savePrefs({ engine: b.dataset.v, webBroken: b.dataset.v === 'web' ? false : prefs().webBroken }); draw(); return; }
    const mb = e.target.closest('[data-sttm]');
    if (mb) { savePrefs({ model: mb.dataset.sttm }); draw(); return; }
    if (e.target.closest('#sttdl')) { T.sttSetup(draw); return; }
    if (e.target.closest('#sttdel')) {
      T.modal('<h2 class="disp">Delete model</h2><p style="margin-top:10px">Delete ' + esc(curModel().name) + ' from this device? You can download it again later.</p><div class="row end" style="margin-top:14px"><button class="btn ghost" data-close type="button">cancel</button><button class="btn" id="sdo" type="button">delete model</button></div>', (box, close) => {
        T.$('#sdo', box).addEventListener('click', () => { close(); removeModel(curModel()).then(() => { T.toast('Model deleted'); draw(); }); });
      });
      return;
    }
    if (e.target.closest('#stttest')) { T.sttTest(); }
  });
  T.viewOn('stt', e => { if (e && (e.kind === 'ready' || e.kind === 'removed' || e.kind === 'prefs')) draw(); });
  draw();
};

/* ---------- quick test: say a phrase, see what the model heard and how fast ---------- */
T.sttTest = function () {
  if (!T.cap.dictation) { T.toast('Speech recognition is unavailable.'); return; }
  const phrase = T.pick(['The government has announced new sanctions against the regime.', 'I believe that diplomacy is more effective than military pressure.', 'Could you tell me where the nearest metro station is?', 'In my opinion, the election results reflect deep social divisions.']);
  T.modal('<h2 class="disp">Test</h2><p class="en"><b>' + esc(phrase) + '</b></p>' +
    '<div class="microw"><button class="mic" type="button" id="tmic" aria-label="Start speaking">' + T.icon.mic + '</button><div class="small" id="tst" role="status">' + esc(T.speech.label().replace(/^./, c => c.toUpperCase())) + '</div></div>' +
    '<div class="partial" id="tpart"></div><div class="answer" id="tout" style="min-height:2em;margin:8px 0"></div><p class="small muted" id="tinfo"></p><div class="row end"><button class="btn ghost" type="button" data-close>close</button></div>', (box, close) => {
    const mic = T.$('#tmic', box), st = T.$('#tst', box), out = T.$('#tout', box), part = T.$('#tpart', box), info = T.$('#tinfo', box);
    let text = '', t0 = 0;
    const target = {
      partial(t) { part.textContent = t; },
      final(t) { text = (text + ' ' + String(t)).trim(); out.textContent = text; part.textContent = ''; },
      state(s, reason) {
        const on = s === 'listening' || s === 'starting';
        mic.classList.toggle('on', on); mic.innerHTML = on ? T.icon.stop : T.icon.mic;
        st.textContent = s === 'starting' ? 'Starting the microphone…' : s === 'listening' ? 'Speak now…' : s === 'finishing' ? 'Transcribing…' : st.textContent;
        if (s === 'finishing') t0 = Date.now();
        if (s === 'idle' && !reason) {
          st.textContent = text ? 'Done.' : 'Nothing recognized.';
          if (text) {
            const ck = T.check(text, [phrase]), sim = Math.round(T.similarity(text, phrase) * 100);
            out.innerHTML = T.diffHTML(text, phrase);
            info.textContent = (ck.ok ? 'Matches the phrase. ' : 'Word match: ' + sim + '%. ') + (mode() === 'local' ? 'Model ' + curModel().name + (W.gpu ? ' (GPU)' : ' (CPU)') + '; last phrase transcribed in ' + (Math.max(W.lastMs, t0 ? Date.now() - t0 : 0) / 1000).toFixed(1).replace('.', ',') + ' s.' : mode() === 'cloud' ? NAME[G.by] + ' transcribed the recording in ' + (Math.max(G.ms, 0) / 1000).toFixed(1).replace('.', ',') + ' s.' : '');
          }
        }
      },
      error(code) { st.textContent = T.sttError(code); }
    };
    mic.addEventListener('click', () => { if (!T.dictActiveFor(target)) { text = ''; out.textContent = ''; info.textContent = ''; } T.dictToggle(target); });
    const stop = () => { if (T.dictActiveFor(target)) T.dictStop(); };
    box.parentNode.addEventListener('click', e => { if (e.target === box.parentNode || e.target.closest('[data-close]')) stop(); });
    void close;
  });
};

T.sttError = code => ({
  need_model: 'Download the speech model first.',
  mic_denied: isIOS ? 'No microphone access. Choose "Allow". If no prompt appears: Settings → Apps → Safari → Microphone → "Ask".' : 'No microphone access. Allow it in the site settings (lock icon in the address bar) and tap again.',
  mic_missing: 'Microphone not found or in use by another app.',
  web_off: 'Browser speech recognition is not working. Tap the microphone again.',
  model_error: 'The model did not load. Check your internet and VPN.',
  web_error: 'The browser speech service did not respond. Tap again.',
  not_granted: 'Microphone not allowed.',
  unavailable: 'Speech recognition is unavailable here: you can type.',
  dismissed: 'Tap again to allow the microphone.',
  cloud_key: 'The speech key was rejected: check it on the AI page.',
  cloud_limit: 'Too many recordings in a row. The recording is kept: try again in a minute.',
  cloud_day: 'No free recordings left for now. The recording is kept: try again later or add the second key on the AI page.',
  cloud_net: 'No connection. The recording is kept: check your internet and VPN, then try again.',
  cloud_error: 'The speech service did not answer. The recording is kept: try again.',
  no_voice: 'I did not hear anything. Tap and speak again.'
})[code] || 'Could not start the microphone. Tap again.';
})();
