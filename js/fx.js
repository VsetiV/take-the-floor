/* Take the Floor: feel. Haptics + answer feedback (tick / shake). Loaded before ui.js.
   T.haptic(kind): 'tap' | 'ok' | 'err'. Setting: T.set().haptics (default on; false = off).
   iOS Safari has no navigator.vibrate. The switch trick: a hidden <input type="checkbox" switch> in a <label>;
   a programmatic label.click() inside a user gesture toggles it and iOS plays its system haptic (Safari 17.4+).
   Sources: ios-haptics (npm, README: works iOS 17.4..26.4, patched by Apple in 26.5), WebKit blog "An HTML switch control". */
(function () {
'use strict';
const T = window.TTF = window.TTF || {};
const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const on = () => { try { return !(T.set && T.set().haptics === false); } catch (e) { return true; } };

let lab = null, last = 0;
function ensure() {
  if (lab && lab.isConnected) return lab;
  lab = document.createElement('label'); lab.className = 'fx-hap'; lab.setAttribute('aria-hidden', 'true');
  lab.innerHTML = '<input type="checkbox" switch tabindex="-1">';
  (document.body || document.documentElement).appendChild(lab);
  return lab;
}
const PAT = { tap: [8], ok: [14], err: [28, 50, 28] };
function pulse() { try { ensure().click(); } catch (e) { /* no haptics */ } }
T.haptic = function (kind) {
  if (!on()) return false;
  kind = PAT[kind] ? kind : 'tap';
  const now = Date.now(); if (now - last < 40) return false; last = now;
  if (typeof navigator.vibrate === 'function') { try { return navigator.vibrate(PAT[kind]); } catch (e) { return false; } }
  pulse();
  if (kind === 'err') setTimeout(pulse, 90);
  return true;
};

/* every press on a control gives a light tap (click is a user gesture; text fields are skipped) */
document.addEventListener('click', e => {
  if (!e.isTrusted) return;
  const t = e.target; if (!t || !t.closest) return;
  if (t.closest('.fx-hap,input,textarea,select,[disabled],[aria-disabled=true]')) return;
  if (t.closest('button,a[href],summary,[role=button],[role=tab],.opt,.chip,.tile,.go,.g1,.g2,.g3,.g4')) T.haptic('tap');
}, true);

/* ---------- answer feedback ---------- */
const TICK = '<svg class="fx-tick" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path class="k0" d="M4 12.5l5.2 5.3L20 6.5"/><path class="k1" d="M4 12.5l5.2 5.3L20 6.5"/></svg>';
T.fx = {
  /* right: the tick draws in at the start of el (a .verdict) */
  ok(el) {
    T.haptic('ok');
    if (!el || el.querySelector('.fx-tick')) return;
    const n = el.firstChild; if (n && n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/^\s*[✓✔]\s*/, '');
    el.insertAdjacentHTML('afterbegin', TICK);
    el.classList.add('fx-okv');
  },
  /* wrong: el (the answer box) shakes like a wrong iOS password: 3 damped swings, 400 ms, translateX only */
  err(el) {
    T.haptic('err');
    if (!el || !el.animate) return;
    if (reduce()) { el.animate([{ opacity: 1 }, { opacity: .45 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }); return; }
    const k = [0, -10, 8, -6, 4, -2, 0];
    el.animate(k.map((x, i) => ({ transform: 'translateX(' + x + 'px)', offset: i / (k.length - 1) })), { duration: 400, easing: 'cubic-bezier(.36,.07,.19,.97)' });
  }
};

/* views need no hooks: a verdict that appears on screen is the signal */
const seen = new WeakSet();
function verdict(v) {
  if (seen.has(v)) return; seen.add(v);
  const txt = (v.textContent || '').trim();
  if (v.classList.contains('good')) T.fx.ok(v);
  else if (v.classList.contains('bad') && /^✗/.test(txt)) {
    const scope = v.closest('main') || document;
    T.fx.err(scope.querySelector('.ansbox, .opt.bad, .irr, .built, #gi, main input[type=text], textarea') || v);
  }
}
function scan(n) {
  if (n.nodeType !== 1) return;
  if (n.matches && n.matches('.verdict')) verdict(n);
  else if (n.querySelectorAll) n.querySelectorAll('.verdict').forEach(verdict);
}
function watch() {
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(scan))).observe(document.body, { childList: true, subtree: true });
}
if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch);
})();
