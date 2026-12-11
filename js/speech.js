/* Speech input for the installed app (iPhone home screen, Windows, any browser).
   Three engines behind the same interface as Claude's dictation capability
   (onPartial / onFinal / onState / active / start / stop):
   - "groq": free cloud recognition (Whisper large-v3-turbo on Groq) with the person's free Groq key.
     Recorded with MediaRecorder, sent when the person stops. The default when a key is saved;
     without a key, offline or after an error it falls back to the engines below.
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
  'whisper-base': { key: 'whisper-base', id: 'onnx-community/whisper-base.en', kind: 'whisper', name: 'Whisper Base', size: '≈ 105 МБ', note: 'Рекомендуется. Хорошо понимает английский с акцентом, нормально работает на iPhone.' },
  'moonshine-base': { key: 'moonshine-base', id: 'onnx-community/moonshine-base-ONNX', kind: 'moonshine', name: 'Moonshine Base', size: '≈ 90 МБ', note: 'Быстрее всех на коротких фразах. Акцент понимает чуть хуже, чем Whisper.' },
  'whisper-small': { key: 'whisper-small', id: 'onnx-community/whisper-small.en', kind: 'whisper', name: 'Whisper Small', size: '≈ 280 МБ', note: 'Самая точная, но тяжёлая и медленная на телефоне. Для компьютера.' }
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
const canGroq = !!(MR && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.fetch && window.FormData);
const GROQ_STT = 'https://api.groq.com/openai/v1/audio/transcriptions';
const GROQ_MODEL = 'whisper-large-v3-turbo';

function prefs() { try { return Object.assign({ engine: 'auto', model: 'whisper-base', webBroken: false, gpuOff: false }, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) { return { engine: 'auto', model: 'whisper-base', webBroken: false, gpuOff: false }; } }
function savePrefs(p) { try { localStorage.setItem(LS, JSON.stringify(Object.assign(prefs(), p))); } catch (e) { /* private mode */ } T.emit('stt', { kind: 'prefs' }); }
const curModel = () => T.STT_MODELS[prefs().model] || T.STT_MODELS['whisper-base'];
/* Groq can be used now: a key, a network, and no recent failure with this key */
function groqOk() {
  const k = T.groqKey ? T.groqKey() : '';
  return canGroq && !!k && navigator.onLine !== false && Date.now() > G.downUntil && G.badKey !== k;
}
function mode() {
  const p = prefs();
  if ((p.engine === 'groq' || p.engine === 'auto') && groqOk()) return 'groq';
  if (p.engine === 'web' && canWeb) return 'web';
  if (p.engine === 'local' && canLocal) return 'local';
  if (isIOS) return canLocal ? 'local' : canWeb ? 'web' : 'none';
  if (canWeb && !p.webBroken) return 'web';
  return canLocal ? 'local' : canWeb ? 'web' : 'none';
}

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
  L.pending++; emit('p', { text: '… распознаю' });
  const m = curModel();
  L.queue = L.queue.then(() => load(m)).then(() => call({ type: 'run', audio: a }, [a.buffer])).then(r => {
    W.lastMs = r.ms || 0; if (typeof r.gpu === 'boolean') W.gpu = r.gpu;
    const t = clean(r.text, sp);
    if (t) emit('f', { text: ' ' + t });
  }, e => {
    console.warn('stt', e);
    T.toast && T.toast(e && e.code === 'model_error' && !W.loaded ? 'Модель распознавания не загрузилась. Проверьте интернет и VPN, затем повторите.' : 'Не удалось распознать фразу. Попробуйте ещё раз.', 4500);
  }).then(() => { L.pending--; emit('p', { text: L.pending ? '… распознаю' : '' }); });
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
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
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
let rec = null, wOn = false;
const web = {
  active: () => wOn,
  start() {
    return new Promise((resolve, reject) => {
      let settled = false, want = true, gotStart = false, startedAt = 0, quick = 0;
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
      const r = rec;
      if (!r || !wOn) { wOn = false; res(); return; }
      setState('finishing');
      const t = setTimeout(() => { wOn = false; setState('idle'); res(); }, 1500);
      r.addEventListener('end', () => { clearTimeout(t); res(); }, { once: true });
      try { r.stop(); } catch (e) { clearTimeout(t); wOn = false; setState('idle'); res(); }
    });
  }
};

/* ---------- groq engine: free cloud recognition with the person's Groq key ---------- */
const G = { rec: null, stream: null, chunks: [], mime: '', ctx: null, an: null, lvlT: 0, capT: 0, t0: 0, url: '', sec: 0, token: 0, finishing: null, downUntil: 0, badKey: '', hint: '', ms: 0, on: false };
/* iPhone Safari records AAC in MP4; Chrome, Edge and Firefox record Opus in WebM */
function pickMime() {
  if (!MR) return '';
  const list = isIOS ? ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'] : ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  for (const m of list) { try { if (!MR.isTypeSupported || MR.isTypeSupported(m)) return m; } catch (e) { /* next */ } }
  return '';
}
const extOf = mime => /mp4|aac|m4a/.test(mime) ? 'm4a' : /ogg/.test(mime) ? 'ogg' : /wav/.test(mime) ? 'wav' : 'webm';
/* the request Groq expects (OpenAI-compatible): multipart form with the audio file */
function groqForm(blob, prompt) {
  const fd = new FormData();
  fd.append('file', blob, 'speech.' + extOf(blob.type || G.mime));
  fd.append('model', GROQ_MODEL);
  fd.append('language', 'en');
  fd.append('response_format', 'json');
  fd.append('temperature', '0');
  /* words the exercise expects help Whisper spell them right; Whisper reads at most 224 tokens of it */
  prompt = String(prompt || '').replace(/\s+/g, ' ').trim();
  if (prompt) fd.append('prompt', prompt.slice(0, 800));
  return fd;
}
async function groqTranscribe(blob, prompt) {
  const key = T.groqKey ? T.groqKey() : '';
  if (!key) throw { code: 'groq_key' };
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 45000), t0 = Date.now();
  let res;
  try { res = await fetch(GROQ_STT, { method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: groqForm(blob, prompt), signal: ac.signal }); }
  catch (e) { throw { code: 'groq_net' }; }
  finally { clearTimeout(t); }
  let data = null; try { data = await res.json(); } catch (e) { data = null; }
  if (res.status === 401) { G.badKey = key; throw { code: 'groq_key' }; }
  if (res.status === 403) throw { code: 'groq_net' };
  if (res.status === 429) throw { code: 'groq_limit' };
  if (!res.ok) throw { code: 'groq_error', message: data && data.error && data.error.message };
  G.ms = Date.now() - t0; W.lastMs = G.ms;
  return String((data && data.text) || '');
}
/* if Groq fails, the same recording is recognised by the model on this device, when it is downloaded */
async function localFromBlob(blob) {
  const m = curModel();
  if (!canLocal || !(await isCached(m))) throw { code: 'no_local' };
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const tmp = new AC();
  const ab = await blob.arrayBuffer();
  let buf;
  try { buf = await new Promise((res, rej) => { const p = tmp.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); }); }
  finally { try { tmp.close(); } catch (e) { /* gone */ } }
  const off = new OAC(1, Math.max(1, Math.ceil(buf.duration * 16000)), 16000);
  const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
  const out = await off.startRendering(), a = out.getChannelData(0).slice();
  await load(m);
  const r = await call({ type: 'run', audio: a }, [a.buffer]);
  return clean(r.text, buf.duration);
}
function groqRelease() {
  clearInterval(G.lvlT); clearTimeout(G.capT); G.lvlT = 0; G.capT = 0;
  try { if (G.stream) G.stream.getTracks().forEach(t => t.stop()); } catch (e) { /* gone */ }
  try { if (G.ctx && G.ctx.state !== 'closed') G.ctx.close(); } catch (e) { /* gone */ }
  G.stream = G.ctx = G.an = null;
}
const groq = {
  active: () => G.on,
  start(opts) {
    if (G.on) return Promise.resolve();
    G.on = true; setState('starting');
    const token = ++G.token;
    if (opts && opts.prompt != null) G.hint = String(opts.prompt);
    /* the level meter's audio context must be created right inside the tap on iPhone */
    let ctx = null; try { ctx = AC ? new AC() : null; if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); } catch (e) { ctx = null; }
    return (async () => {
      let stream = null;
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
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
      catch (e) { try { rec = new MR(stream); } catch (err) { groqRelease(); G.on = false; setState('idle', 'mic_missing'); throw { code: 'mic_missing' }; } }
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
      G.capT = setTimeout(() => groq.stop(), 600000); /* ten minutes is enough for one answer */
      setState('listening');
    })();
  },
  stop() {
    if (!G.on) return Promise.resolve();
    if (G.finishing) return G.finishing;
    const rec = G.rec;
    if (!rec || state === 'starting') { G.token++; groqRelease(); G.on = false; setState('idle'); return Promise.resolve(); }
    setState('finishing'); emit('p', { text: '… распознаю' });
    G.finishing = (async () => {
      await new Promise(res => { rec.addEventListener('stop', () => res(), { once: true }); try { rec.stop(); } catch (e) { res(); } setTimeout(res, 3000); });
      G.sec = (Date.now() - G.t0) / 1000; L.lastSec = G.sec;
      groqRelease(); G.rec = null;
      const blob = new Blob(G.chunks, { type: (G.mime || 'audio/webm').split(';')[0] }); G.chunks = [];
      let reason = '';
      if (blob.size > 800 && G.sec > 0.4) {
        try { G.url = URL.createObjectURL(blob); } catch (e) { G.url = ''; }
        let text = '';
        try { text = clean(await groqTranscribe(blob, G.hint), G.sec); }
        catch (e) {
          const c = (e && e.code) || 'groq_error';
          if (c === 'groq_net') G.downUntil = Date.now() + 60000;
          console.warn('groq stt', e);
          try {
            text = await localFromBlob(blob);
            T.toast && T.toast((c === 'groq_key' ? 'Ключ Groq не подошёл' : c === 'groq_limit' ? 'Лимит Groq на сейчас исчерпан' : 'Groq не ответил') + ': запись распознана моделью на устройстве.', 4500);
          } catch (e2) { reason = c; }
        }
        if (text) emit('f', { text: ' ' + text });
      }
      emit('p', { text: '' });
      G.on = false; G.finishing = null; setState('idle', reason || undefined);
    })();
    return G.finishing;
  }
};
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && state === 'listening' && cur === groq) groq.stop(); });

/* ---------- the engine the app uses (same shape as the platform's dictation) ---------- */
let cur = null;
const engine = {
  onPartial(f) { cbs.p.push(f); }, onFinal(f) { cbs.f.push(f); }, onState(f) { cbs.s.push(f); },
  active() { return !!cur && cur.active(); },
  start(opts) { const m = mode(); if (m === 'none') return Promise.reject({ code: 'unavailable' }); cur = m === 'groq' ? groq : m === 'web' ? web : local; return cur.start(opts); },
  stop() { return cur ? cur.stop() : Promise.resolve(); }
};

T.speech = {
  isIOS, standalone, canLocal, canWeb, canGroq, prefs, savePrefs, mode, curModel, isCached, load, removeModel, cachedInfo,
  /* words the current exercise expects: sent to Groq as a hint (prompt); '' to clear */
  setHint(t) { G.hint = String(t || ''); },
  groqForm, pickMime, groqOk,
  /* the engine in use, for people */
  label() { const m = mode(); return m === 'groq' ? 'Groq · Whisper large-v3-turbo' : m === 'web' ? 'сервис браузера' : m === 'local' ? 'модель ' + curModel().name + ' на устройстве' : 'нет'; },
  engine: () => (mode() === 'none' ? null : engine),
  state: () => state,
  loaded: () => W.loaded && W.key === curModel().key,
  gpu: () => W.gpu,
  lastMs: () => W.lastMs,
  lastAudio: () => (cur === local ? L.url : cur === groq ? G.url : ''),
  lastSeconds: () => L.lastSec,
  /* load a model that is already on the device, so the first phrase is quick */
  warm() { if (T.inClaude || mode() !== 'local') return; const m = curModel(); isCached(m).then(ok => { if (ok) load(m).catch(() => {}); }); }
};

/* ---------- download dialog ---------- */
const fmtMB = b => (b / 1048576).toFixed(b > 104857600 ? 0 : 1).replace('.', ',') + ' МБ';
T.sttSetup = function (after) {
  if (T.inClaude || !canLocal) return;
  const m = curModel();
  T.modal('<h2 class="disp">Речь —</h2>' +
    '<p style="margin-top:10px">Чтобы приложение понимало, что вы говорите, нужна модель распознавания речи <b>' + esc(m.name) + '</b>. Она работает прямо на этом ' + (isIOS ? 'iPhone' : 'устройстве') + ': запись никуда не отправляется, а после загрузки всё работает без интернета.</p>' +
    '<p>Модель скачивается один раз: <b>' + esc(m.size) + '</b>. Лучше по Wi-Fi и с включённым VPN: файлы лежат на Hugging Face и jsDelivr.</p>' +
    '<div class="prog" id="sp" hidden><i style="width:0%"></i></div><p class="small" id="ss" role="status" style="min-height:1.5em"></p>' +
    '<div class="row end"><button class="btn ghost" type="button" data-close>Позже</button><button class="btn red" type="button" id="sgo">Скачать модель</button></div>', (box, close) => {
    const go = T.$('#sgo', box), bar = T.$('#sp', box), st = T.$('#ss', box);
    const onP = e => {
      if (!box.isConnected) { T.off('stt', onP); return; }
      if (e.kind === 'progress') { bar.hidden = false; T.$('i', bar).style.width = e.pct + '%'; st.textContent = 'Загружаю: ' + e.pct + '%' + (e.total ? ' (' + fmtMB(e.loaded) + ' из ' + fmtMB(e.total) + ')' : ''); }
    };
    T.on('stt', onP);
    go.addEventListener('click', () => {
      go.disabled = true; st.textContent = 'Подключаюсь…'; bar.hidden = false;
      load(m).then(() => {
        T.off('stt', onP); T.$('i', bar).style.width = '100%';
        st.innerHTML = '<b>Готово.</b> Модель на устройстве' + (W.gpu ? ' и работает на видеочипе' : '') + '. Нажмите микрофон и говорите по-английски.';
        go.textContent = 'Закрыть'; go.disabled = false; go.onclick = () => { close(); if (after) after(); };
      }, e => {
        st.textContent = 'Не получилось загрузить модель. Проверьте интернет и VPN и нажмите «Повторить».' + (e && e.message ? ' (' + String(e.message).slice(0, 120) + ')' : '');
        go.disabled = false; go.textContent = 'Повторить';
      });
    });
  });
};

/* ---------- settings block (Preferences → Речь) ---------- */
T.sttPrefs = function (host) {
  if (T.inClaude) { host.innerHTML = '<p class="small muted" style="margin:0">В Claude микрофоном управляет сам Claude. В установленном приложении здесь можно выбрать модель распознавания речи.</p>'; return; }
  const draw = async () => {
    if (!host.isConnected) return;
    const p = prefs(), m = curModel(), md = mode(), have = canLocal ? await isCached(m) : false;
    const engSeg = '<div class="seg" data-stt="engine" style="flex-wrap:wrap">' + [['auto', 'Авто'], ['groq', 'Groq'], ['local', 'В приложении'], ['web', 'Браузер']].filter(o => o[0] !== 'web' || canWeb).filter(o => o[0] !== 'local' || canLocal).filter(o => o[0] !== 'groq' || canGroq)
      .map(o => '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (p.engine === o[0]) + '">' + o[1] + '</button>').join('') + '</div>';
    const modelList = Object.keys(T.STT_MODELS).map(k => { const x = T.STT_MODELS[k]; return '<button type="button" class="opt" data-sttm="' + k + '" aria-pressed="' + (m.key === k) + '" style="' + (m.key === k ? 'border-color:var(--red);box-shadow:inset 0 0 0 2px var(--red)' : '') + '"><span style="flex:1"><b>' + esc(x.name) + '</b> · ' + esc(x.size) + '<br><span class="small muted">' + esc(x.note) + '</span></span>' + (m.key === k ? '<span class="tag r">выбрана</span>' : '') + '</button>'; }).join('');
    const gk = T.groqKey ? T.groqKey() : '';
    const gnote = p.engine === 'groq' && md !== 'groq' ? (!gk ? ' Для Groq нужен бесплатный ключ: <a href="#ai">страница AI</a>.' : ' Groq сейчас недоступен (нет сети или ключ не подошёл), поэтому работает запасной способ.') : '';
    const now = md === 'groq' ? 'Сейчас: <b>Groq, модель Whisper large-v3-turbo в облаке</b>. Бесплатно по вашему ключу: до 20 записей в минуту и 2000 в день. Нужен интернет, из России — с VPN. Если Groq не ответит, запись распознает модель на устройстве (если она скачана).'
      : md === 'local' ? 'Сейчас: <b>модель ' + esc(m.name) + ' на этом устройстве</b>' + (have ? (W.loaded && W.key === m.key ? ' · загружена' + (W.gpu ? ', работает на видеочипе' : ', работает на процессоре') : ' · скачана') : ' · <b>ещё не скачана</b>') + '.'
      : md === 'web' ? 'Сейчас: <b>сервис распознавания браузера</b> (нужен интернет).' : 'На этом устройстве распознавание речи недоступно: можно печатать.';
    const nowAll = now + gnote;
    host.innerHTML = '<div class="prefrow"><div><h3>Как распознавать речь</h3><p class="small" style="margin:0">«Авто»: если сохранён ключ Groq — Groq (точнее всего и бесплатно). Без ключа на iPhone — модель в приложении, на компьютере — сервис браузера, а если он недоступен, то модель.</p></div><div>' + engSeg + '</div></div>' +
      (canLocal ? '<div class="prefrow" style="grid-template-columns:1fr"><div><h3>Модель на устройстве</h3><p class="small" style="margin:0 0 10px">Открытые модели, которые работают прямо на устройстве, без интернета. Скачиваются один раз. С ключом Groq это запасной вариант.</p><div class="opts">' + modelList + '</div></div></div>' : '') +
      '<p class="small" id="sttnow" style="margin:12px 0 10px">' + nowAll + '</p>' +
      '<div class="row">' + (canLocal && !have ? '<button class="btn red sm" type="button" id="sttdl">Скачать модель</button>' : '') +
      '<button class="btn sm" type="button" id="stttest">' + T.icon.mic + ' Проверить распознавание</button>' +
      (canLocal && have ? '<button class="btn ghost sm" type="button" id="sttdel" style="border-color:var(--red);color:var(--red)">Удалить модель</button>' : '') + '</div>';
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('[data-stt] [data-v]');
    if (b) { e.stopPropagation(); savePrefs({ engine: b.dataset.v, webBroken: b.dataset.v === 'web' ? false : prefs().webBroken }); draw(); return; }
    const mb = e.target.closest('[data-sttm]');
    if (mb) { savePrefs({ model: mb.dataset.sttm }); draw(); return; }
    if (e.target.closest('#sttdl')) { T.sttSetup(draw); return; }
    if (e.target.closest('#sttdel')) { removeModel(curModel()).then(() => { T.toast('Модель удалена с устройства'); draw(); }); return; }
    if (e.target.closest('#stttest')) { T.sttTest(); }
  });
  T.viewOn('stt', e => { if (e && (e.kind === 'ready' || e.kind === 'removed' || e.kind === 'prefs')) draw(); });
  draw();
};

/* ---------- quick test: say a phrase, see what the model heard and how fast ---------- */
T.sttTest = function () {
  if (!T.cap.dictation) { T.toast('Здесь распознавание речи недоступно.'); return; }
  const phrase = T.pick(['The government has announced new sanctions against the regime.', 'I believe that diplomacy is more effective than military pressure.', 'Could you tell me where the nearest metro station is?', 'In my opinion, the election results reflect deep social divisions.']);
  T.modal('<h2 class="disp">Проверка —</h2><p style="margin-top:10px">Нажмите микрофон и прочитайте вслух по-английски:</p><p class="en"><b>' + esc(phrase) + '</b></p>' +
    '<div class="microw"><button class="mic" type="button" id="tmic" aria-label="Start speaking">' + T.icon.mic + '</button><div class="small" id="tst" role="status">' + esc(T.speech.label().replace(/^./, c => c.toUpperCase())) + '</div></div>' +
    '<div class="partial" id="tpart"></div><div class="answer" id="tout" style="min-height:2em;margin:8px 0"></div><p class="small muted" id="tinfo"></p><div class="row end"><button class="btn ghost" type="button" data-close>Закрыть</button></div>', (box, close) => {
    const mic = T.$('#tmic', box), st = T.$('#tst', box), out = T.$('#tout', box), part = T.$('#tpart', box), info = T.$('#tinfo', box);
    let text = '', t0 = 0;
    const target = {
      partial(t) { part.textContent = t; },
      final(t) { text = (text + ' ' + String(t)).trim(); out.textContent = text; part.textContent = ''; },
      state(s, reason) {
        const on = s === 'listening' || s === 'starting';
        mic.classList.toggle('on', on); mic.innerHTML = on ? T.icon.stop : T.icon.mic;
        st.textContent = s === 'starting' ? 'Включаю микрофон…' : s === 'listening' ? 'Говорите… Нажмите ещё раз, чтобы закончить.' : s === 'finishing' ? 'Распознаю…' : st.textContent;
        if (s === 'finishing') t0 = Date.now();
        if (s === 'idle' && !reason) {
          st.textContent = text ? 'Готово.' : 'Ничего не распознано. Говорите громче и ближе к микрофону.';
          if (text) {
            const ck = T.check(text, [phrase]), sim = Math.round(T.similarity(text, phrase) * 100);
            out.innerHTML = T.diffHTML(text, phrase);
            info.textContent = (ck.ok ? 'Совпало с фразой. ' : 'Совпадение слов: ' + sim + '%. ') + (mode() === 'local' ? 'Модель ' + curModel().name + (W.gpu ? ' (видеочип)' : ' (процессор)') + '; последняя фраза распознана за ' + (Math.max(W.lastMs, t0 ? Date.now() - t0 : 0) / 1000).toFixed(1).replace('.', ',') + ' с.' : mode() === 'groq' ? 'Groq распознал запись за ' + (Math.max(G.ms, 0) / 1000).toFixed(1).replace('.', ',') + ' с.' : '');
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
  need_model: 'Сначала скачайте модель распознавания речи.',
  mic_denied: isIOS ? 'Нет доступа к микрофону. Нажмите микрофон ещё раз и выберите «Разрешить». Если окно не появляется: Настройки → Приложения → Safari → Микрофон → «Спросить».' : 'Нет доступа к микрофону. Разрешите его в настройках сайта (значок замка в адресной строке) и нажмите ещё раз.',
  mic_missing: 'Микрофон не найден или занят другим приложением.',
  web_off: 'Распознавание браузера здесь не работает, включаю распознавание прямо в приложении. Нажмите микрофон ещё раз.',
  model_error: 'Модель не загрузилась. Проверьте интернет и VPN и повторите.',
  web_error: 'Сервис распознавания браузера не ответил. Нажмите ещё раз.',
  not_granted: 'Микрофон не разрешён.',
  unavailable: 'Распознавание речи здесь недоступно: можно печатать.',
  dismissed: 'Нажмите ещё раз, чтобы разрешить микрофон.',
  groq_key: 'Ключ Groq не подошёл: проверьте его на странице AI.',
  groq_limit: 'Бесплатный лимит Groq на распознавание исчерпан (20 записей в минуту, 2000 в день). Подождите минуту.',
  groq_net: 'Нет связи с Groq. Проверьте интернет и включите VPN.',
  groq_error: 'Groq не смог распознать запись. Нажмите ещё раз.'
})[code] || 'Не удалось включить микрофон. Нажмите ещё раз.';
})();
