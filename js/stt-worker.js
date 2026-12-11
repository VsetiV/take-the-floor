/* Speech recognition worker for the installed app. It runs an open speech model (Whisper or Moonshine)
   on this device with transformers.js: the recording never leaves the phone or the computer.
   The model files come from Hugging Face once and stay in the browser cache ("transformers-cache"),
   the ONNX runtime comes from jsDelivr. Messages: load {model}, run {audio: Float32Array 16 kHz mono}. */
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';

env.allowLocalModels = false;
env.useBrowserCache = true;
try { env.backends.onnx.wasm.numThreads = 1; } catch (e) { /* older runtime */ }

let asr = null, cfg = null, chain = Promise.resolve();

/* the encoder is the heavy part: on a GPU with half precision it runs many times faster */
async function gpu16() {
  try {
    if (!self.navigator || !navigator.gpu) return false;
    const a = await navigator.gpu.requestAdapter();
    return !!(a && a.features && a.features.has('shader-f16'));
  } catch (e) { return false; }
}

const progress = p => {
  if (!p) return;
  postMessage({ type: 'progress', p: { status: p.status, file: p.file || '', loaded: p.loaded || 0, total: p.total || 0, progress: p.progress || 0 } });
};

async function create(m, useGpu) {
  return pipeline('automatic-speech-recognition', m.id, {
    progress_callback: progress,
    device: useGpu ? { encoder_model: 'webgpu', decoder_model_merged: 'wasm' } : 'wasm',
    dtype: useGpu ? { encoder_model: 'fp16', decoder_model_merged: 'q8' } : 'q8'
  });
}

async function load(m) {
  if (asr) { try { await asr.dispose(); } catch (e) { /* gone */ } asr = null; cfg = null; }
  let useGpu = !!m.gpu && m.kind === 'whisper' && await gpu16();
  try { asr = await create(m, useGpu); }
  catch (e) {
    if (!useGpu) throw e;
    useGpu = false; postMessage({ type: 'gpu_off', reason: String(e && e.message || e).slice(0, 200) });
    asr = await create(m, false);
  }
  cfg = { key: m.key, id: m.id, kind: m.kind, gpu: useGpu };
  /* one second of silence: the first real phrase is then recognised without the start-up delay */
  try { await asr(new Float32Array(16000)); } catch (e) {
    if (!useGpu) throw e;
    try { await asr.dispose(); } catch (e2) { /* gone */ }
    postMessage({ type: 'gpu_off', reason: String(e && e.message || e).slice(0, 200) });
    asr = await create(m, false); cfg.gpu = false;
  }
  return cfg.gpu;
}

async function run(audio) {
  const t0 = performance.now();
  const opts = {};
  /* our segments are shorter than 30 s; longer audio (a test file) is cut into overlapping windows */
  if (cfg.kind === 'whisper' && audio.length > 16000 * 29) { opts.chunk_length_s = 30; opts.stride_length_s = 5; }
  if (cfg.kind === 'moonshine' && audio.length < 16000 * 2) { const a = new Float32Array(16000 * 2); a.set(audio); audio = a; }
  const out = await asr(audio, opts);
  const text = Array.isArray(out) ? out.map(o => o.text || '').join(' ') : (out && out.text) || '';
  return { text, ms: Math.round(performance.now() - t0) };
}

async function handle(m) {
  if (m.type === 'load') {
    if (asr && cfg && cfg.key === m.model.key) { postMessage({ type: 'ready', id: m.id, gpu: cfg.gpu, ms: 0 }); return; }
    const t0 = performance.now();
    const gpu = await load(m.model);
    postMessage({ type: 'ready', id: m.id, gpu, ms: Math.round(performance.now() - t0) });
  } else if (m.type === 'run') {
    if (!asr) throw new Error('not_loaded');
    let r;
    try { r = await run(m.audio); }
    catch (e) {
      if (!cfg || !cfg.gpu) throw e;
      /* a graphics driver problem: continue on the processor */
      postMessage({ type: 'gpu_off', reason: String(e && e.message || e).slice(0, 200) });
      try { await asr.dispose(); } catch (e2) { /* gone */ }
      asr = await create({ id: cfg.id }, false); cfg.gpu = false;
      r = await run(m.audio);
    }
    postMessage({ type: 'result', id: m.id, text: r.text, ms: r.ms, gpu: cfg.gpu });
  } else if (m.type === 'unload') {
    if (asr) { try { await asr.dispose(); } catch (e) { /* gone */ } }
    asr = null; cfg = null;
    postMessage({ type: 'unloaded', id: m.id });
  }
}

self.onmessage = e => {
  const m = e.data || {};
  chain = chain.then(() => handle(m)).catch(err => {
    postMessage({ type: 'error', id: m.id, error: String(err && err.message || err).slice(0, 300) });
  });
};
postMessage({ type: 'alive' });
