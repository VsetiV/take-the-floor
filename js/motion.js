/* Take the Floor: motion. Every movement of the app is played from here, on four springs.
   Screens: the one you leave stays for a moment as a still picture and moves aside; the new one is live from the first frame,
   so a tap in the middle of a transition does what it should. A movement starts from where things are now and can be turned round halfway.
   Springs are played as ready-made frames of transform and opacity: that is what Safari moves apart from the work of the page,
   while linear() and curves that overshoot wait for it (until Safari 27.3).
   Reduced motion: short cross-fades, nothing travels. */
(function () {
'use strict';
const T = window.TTF, wide = window.matchMedia('(min-width:900px)'), reduce = window.matchMedia('(prefers-reduced-motion:reduce)');
T.calm = () => reduce.matches;
/* a touch screen: nothing raises the keyboard but a tap on a field */
T.finger = () => matchMedia('(pointer:coarse)').matches;

/* ---------- springs ---------- */
/* [response in seconds, damping]: damping 1 lands softly, less than 1 goes a little past the end first */
const SPRING = { page: [.46, 1], snap: [.28, 1], live: [.52, .74], toss: [.38, .84], fly: [.3, .86] };
const FRAME = 1 / 60, ready = new Map();
/* v: the speed at the start, in distances per second; p[i] is the place after i frames, 0 = start, 1 = end */
function bake(spring, v) {
  const [r, z] = SPRING[spring] || spring; v = Math.max(-40, Math.min(40, v || 0));
  const key = [r, z, v.toFixed(1)].join(), was = ready.get(key); if (was) return was;
  const w = 2 * Math.PI / r, d = w * Math.sqrt(Math.max(0, 1 - z * z)), p = [0];
  for (let t = FRAME; t < 1.6; t += FRAME) {
    const e = Math.exp(-z * w * t), b = z < 1 ? (z * w - v) / d : w - v;
    p.push(1 - e * (z < 1 ? Math.cos(d * t) + b * Math.sin(d * t) : 1 + b * t));
    if (e * (1 + Math.abs(b) * (z < 1 ? 1 : t)) < .0015) break;
  }
  p.push(1);
  const s = { p, ms: (p.length - 1) * FRAME * 1000 }; ready.set(key, s); return s;
}
/* draw(p) gives the look at p; afterwards the element is back to its own style, so the last frame must match it. o.keep: it stays as it ended */
function play(el, draw, spring, o) {
  o = o || {};
  const s = bake(spring || 'page', o.v), a = el.animate(s.p.map(draw), { duration: s.ms, delay: o.delay || 0, fill: 'both', pseudoElement: o.pseudo || null });
  a.onfinish = () => { if (o.done) o.done(); if (!o.keep) a.cancel(); };
  return a;
}
/* how a thing looks at a place on its way; a card leans a little as it is pulled aside */
const LOOK = { X: x => 'translateX(' + x.toFixed(2) + 'px)', Y: y => 'translateY(' + y.toFixed(2) + 'px)', card: x => 'translateX(' + x.toFixed(2) + 'px) rotate(' + (x / 55).toFixed(3) + 'deg)' };
/* a move along one axis that can be taken over at the right place and speed: by a finger or by the next tap */
const moves = new WeakMap();
function slide(el, look, from, to, spring, o) {
  o = o || {}; stop(el);
  const d = to - from, v = Math.abs(d) > 1 ? (o.v || 0) / d : 0;
  const a = play(el, p => ({ transform: LOOK[look](from + d * p) }), spring, { v, done: o.done });
  moves.set(el, { a, from, d, s: bake(spring || 'page', v) }); return a;
}
/* where a moving element is now and how fast it goes, px and px a second */
function where(el) {
  const m = moves.get(el), t = m && m.a.playState !== 'idle' ? m.a.currentTime : null; if (t == null) return { at: 0, v: 0 };
  const i = Math.min(m.s.p.length - 2, Math.max(0, Math.floor(t / 1000 / FRAME))), k = t / 1000 / FRAME - i, a = m.s.p[i], b = m.s.p[i + 1];
  return { at: m.from + m.d * (a + (b - a) * Math.min(1, k)), v: m.d * (b - a) / FRAME };
}
/* a moving element freezes under the finger; returns where it was caught */
function stop(el) { const m = moves.get(el), at = where(el).at; if (m) { moves.delete(el); m.a.cancel(); } return at; }
/* the new screen is drawn first and the movement starts one frame later: drawing never eats the beginning of it */
function together(list) {
  list.forEach(a => a.pause());
  requestAnimationFrame(() => requestAnimationFrame(() => list.forEach(a => { if (a.playState === 'paused') a.play(); })));
}
T.motion = { play, slide, where, stop, together, look: LOOK };

/* ---------- a still picture of the page ---------- */
const FIELDS = 'textarea,input:not([type=file]),select', $ = (s, r) => r.querySelector(s), all = (s, r) => [...r.querySelectorAll(s)];
/* a copy with what is typed in its fields */
function twin(el) {
  const c = el.cloneNode(true), a = all(FIELDS, el), b = all(FIELDS, c);
  a.forEach((f, i) => { b[i].value = f.value; }); return c;
}
/* only what is on screen is copied: a list of a thousand rows costs as little as a short page */
function picture(page) {
  const vh = window.innerHeight, moving = new Set();
  page.getAnimations({ subtree: true }).forEach(a => { const f = a.effect; if (f && f.target && !f.pseudoElement && f.target !== page) moving.add(f.target); });
  const held = [...moving].map((el, i) => { const s = getComputedStyle(el); el.dataset.mv = i; return [el, s.transform, s.opacity]; });
  const cut = el => {
    if (el.getBoundingClientRect().bottom <= vh || !el.firstElementChild || el.namespaceURI !== page.namespaceURI) return twin(el);
    const c = el.cloneNode(false); let less = false;
    el.childNodes.forEach(n => {
      if (n.nodeType !== 1) return c.appendChild(n.cloneNode(true));
      const r = n.getBoundingClientRect();
      if (r.top < vh || !r.height) c.appendChild(cut(n)); else less = true;
    });
    if (less) { c.style.height = c.style.minHeight = el.offsetHeight + 'px'; c.style.alignContent = 'start'; }
    return c;
  };
  const copy = cut(page), el = document.createElement('div'), view = document.createElement('div');
  held.forEach(([was, transform, opacity], i) => { delete was.dataset.mv; const c = $('[data-mv="' + i + '"]', copy); if (c) Object.assign(c.style, { transform, opacity }); });
  all('img', copy).forEach(i => { i.decoding = 'sync'; });
  copy.classList.remove('over');
  el.className = 'still'; el.inert = true; el.setAttribute('aria-hidden', 'true');
  el.append(view); view.append(copy);
  return { el, view, page: copy, y: Math.max(0, window.scrollY) };
}

/* ---------- posters ----------
   From section to section a poster is rearranged: stripes and circles of the old one travel to the places of the new one and take its colours,
   the title plate is pulled out at the left edge and the next one pushed in, the object goes down behind the page and the next one comes up. */
const turnOf = ob => parseFloat(ob.style.getPropertyValue('--r')) || 0;
const lift = (ob, y, r) => ({ transform: 'translateY(' + y.toFixed(1) + 'px) rotate(' + r.toFixed(2) + 'deg)' });
/* a shape without a pair grows: a stripe from its end, a circle from its middle */
const GROW = { h: ['0 0', p => 'scaleX(' + p + ')'], v: ['0 0', p => 'scaleY(' + p + ')'], o: ['50% 50%', p => 'scale(' + (.6 + .4 * p) + ')'] };
function morph(old, now, wait) {
  const list = [], H = $('.poster', now).offsetHeight, fade = e => play(e, p => ({ opacity: p }), 'snap');
  if (!wait) list.push(...all('.wash,.poster i[data-f]', now).map(fade));
  ['h', 'v', 'o'].forEach(f => {
    const take = root => root ? all('[data-f="' + f + '"]', root) : [], was = take(old);
    take(now).forEach((el, i) => {
      const a = was[i] && was[i].getBoundingClientRect(), b = el.getBoundingClientRect();
      if (!a || !a.width || !b.width || !a.height || !b.height) { el.style.transformOrigin = GROW[f][0]; list.push(play(el, p => ({ transform: GROW[f][1](p) }), 'page')); return; }
      const x = a.left - b.left, y = a.top - b.top, w = a.width / b.width, h = a.height / b.height;
      /* k: 1 at the old place, 0 at the new one */
      const go = (n, x, y, w, h, k, keep) => { n.style.transformOrigin = '0 0'; list.push(play(n, p => ({ transform: 'translate(' + (x * k(p)).toFixed(2) + 'px,' + (y * k(p)).toFixed(2) + 'px) scale(' + (1 + (w - 1) * k(p)).toFixed(4) + ',' + (1 + (h - 1) * k(p)).toFixed(4) + ')' }), 'fly', { keep })); };
      go(el, x, y, w, h, p => 1 - p); go(was[i], -x, -y, 1 / w, 1 / h, p => p, true);
    });
  });
  if (old) {
    all('.ob', old).forEach(ob => list.push(play(ob, p => lift(ob, H * p, turnOf(ob) + 5 * p), [.3, 1], { keep: true })));
    list.push(play($('.plate', old), p => ({ transform: 'translateX(' + (-101 * p).toFixed(2) + '%)' }), [.24, 1], { keep: true }));
  }
  all('.ob', now).forEach((ob, i) => list.push(play(ob, p => lift(ob, H * (1 - p), turnOf(ob) - 7 * (1 - p)), 'fly', { delay: (old ? 20 : wait || 0) + i * 20 })));
  list.push(play($('.plate', now), p => ({ transform: 'translateX(' + (-101 * (1 - p)).toFixed(2) + '%)' }), [.3, 1], { delay: old ? 30 : 0 }));
  return list;
}

/* ---------- from screen to screen ---------- */
/* push: the new screen slides in over the old one; pop: the old one slides away; fade: neighbours (the tabs); soft: the same screen with something changed; none */
let last = null;
/* hold: the picture that was still leaving is not thrown away but freezes as it is (the next tap came before it had gone) */
function clear(hold) {
  if (!last) return null;
  const { was, dim, list, page, ghost } = last, at = where(was).at; last = null;
  if (hold) list.forEach(a => { const e = a.effect.target; if (e !== was && was.contains(e)) try { a.commitStyles(); } catch (x) { /* a part drawn by css */ } });
  list.forEach(a => a.cancel()); if (ghost) ghost.remove(); if (dim && !(hold && was.contains(dim))) dim.remove(); page.classList.remove('over', 'thin');
  if (!hold) was.remove(); else if (at) was.style.transform = LOOK.X(at);
  return hold ? { el: was, at, name: nameOf(was) } : null;
}
const nameOf = root => (($('h1', root) || root).textContent || '').trim();
/* what is on the page besides its poster, as far as it can be seen */
function rest(page) {
  const main = $('main', page), hero = $('.hero.cover', main), out = [];
  if (!hero) out.push(...main.children);
  else for (let n = hero; n !== main; n = n.parentNode) for (let s = n.nextElementSibling; s; s = s.nextElementSibling) out.push(s);
  return out.filter(e => { const r = e.getBoundingClientRect(); return r.height && r.bottom > 0 && r.top < window.innerHeight; });
}
/* the name and the menu button stand still while the pages move: each bar shows them only as far as its own page reaches (css), so the edge of the page just passes over them */
const hold = (root, x) => all('.topbar>*,.stepbar>*', root).map(e => play(e, p => ({ transform: 'translateX(' + (-x(p)).toFixed(2) + 'px)' }), 'page'));

T.turn = function (dir, redraw) {
  const draw = () => { redraw(); T.dress(); };
  const page = T.$('.page'); if (T.unsaid) T.leave();
  if (!page || dir === 'none' || document.hidden || !page.animate) { clear(); return draw(); }
  if (T.calm()) dir = 'soft'; else if (wide.matches && dir !== 'soft') dir = 'fade';
  const W = page.offsetWidth, low = -Math.round(W * .3), me = where(page), g = picture(page), prev = clear(true);
  draw(); settle();
  page.after(g.el); g.view.scrollTop = g.y;
  /* turned back halfway: the same two screens go the other way from where they are; any other screen leaves together with the one that was coming */
  const back = prev && prev.name === nameOf(page) ? prev.at : 0, ghost = prev && !back && dir !== 'soft' && (dir === 'fade' || prev.at) ? prev.el : null;
  if (ghost) { ghost.className = 'still ' + (dir === 'pop' ? 'over' : 'under'); g.el[prev.at > 0 ? 'after' : 'before'](ghost); } else if (prev) prev.el.remove();
  const list = [], end = () => { if (last && last.was === g.el) clear(); };
  let dim = null;
  if (dir === 'push' || dir === 'pop') {
    const push = dir === 'push', from = push ? (back > 0 ? back : W) : (back < 0 ? back : low), to = push ? low : W + 40; /* 40: with its shadow */
    dim = document.createElement('i'); dim.className = 'dim'; (push ? g.el : page.parentNode).append(dim);
    if (push) g.el.classList.add('under'); (push ? page : g.el).classList.add('over');
    if (ghost) list.push(slide(ghost, 'X', prev.at, prev.at + to - me.at, 'page', { v: me.v }));
    list.push(slide(g.el, 'X', me.at, to, 'page', { v: me.v, done: push ? null : end }), slide(page, 'X', from, 0, 'page', { done: push ? end : null }), play(dim, p => ({ opacity: .16 * (push ? p : 1 - p) }), 'page'));
    list.push(...hold(page, p => from * (1 - p)), ...hold(g.page, p => me.at + (to - me.at) * p));
    /* the poster has depth: its object arrives a little later than the page it is printed on */
    if (push) all('.poster .ob', page).forEach((ob, i) => { const r = turnOf(ob); list.push(play(ob, p => ({ transform: 'translateX(' + ((1 - p) * W * .22).toFixed(1) + 'px) rotate(' + r + 'deg)' }), [.6 + i * .08, 1])); });
  } else if (dir === 'fade') {
    /* the new screen is on top from the start and lets the old one show through until its own colours are there */
    const a = $('.hero.cover', g.page), b = $('.hero.cover', page);
    page.classList.add('thin'); g.el.classList.add('under'); if (me.at) g.el.style.transform = LOOK.X(me.at);
    if (ghost) list.push(play(ghost, p => ({ opacity: 1 - p }), 'snap', { keep: true }));
    list.push(play($('.topbar', page), p => ({ opacity: p }), 'snap'), play(g.el, () => ({ opacity: 1 }), 'page', { done: end }));
    /* a taller poster gives its lower edge back to the paper, or it would show from under the new one to the very end and then vanish */
    const more = a && b ? a.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom : 0;
    if (more > 0) { const hem = document.createElement('i'); hem.className = 'hem'; hem.style.height = more + 4 + 'px'; /* 2 px over at either end: no hair line */ a.append(hem); list.push(play(hem, p => ({ transform: 'scaleY(' + p.toFixed(4) + ')' }), 'page', { keep: true })); }
    if (b) list.push(...morph(a && g.y < 60 ? a : null, b)); else if (a) list.push(play(a, p => ({ opacity: 1 - p }), [.2, 1], { keep: true }));
    rest(g.page).forEach(e => list.push(play(e, p => ({ opacity: 1 - p }), [.15, 1], { keep: true })));
    rest(page).forEach(e => list.push(play(e, p => ({ opacity: p, transform: 'translateY(' + ((1 - p) * 12).toFixed(2) + 'px)' }), [.38, 1], { delay: 70 })));
  } else list.push(play(g.el, p => ({ opacity: 1 - p }), 'snap', { done: end }));
  last = { was: g.el, dim, list, page, ghost };
  together(list);
};
/* the very first screen. The app opens as one sheet of the home poster's colour (index.html; the launch picture of an iPhone is the same);
   then the page rises over it, the poster puts itself together and the bottom bar comes up from below */
T.motion.open = page => {
  if (T.calm()) return;
  const b = $('.hero.cover', page), bar = T.$('.tabbar'), flood = document.createElement('i'), foot = b && b.offsetHeight ? b.getBoundingClientRect().bottom : 0, end = () => { flood.remove(); if (b) b.classList.remove('opening'); };
  const list = foot ? morph(null, b, 90) : [], same = foot && page.dataset.cov === 'blue';
  flood.className = 'flood';
  if (same) { flood.style.height = Math.max(0, window.innerHeight - foot) + 'px'; b.classList.add('opening'); b.append(flood); } else { flood.classList.add('all'); page.append(flood); }
  list.push(play(flood, same ? p => ({ transform: 'scaleY(' + (1 - p).toFixed(4) + ')' }) : p => ({ opacity: 1 - p }), same ? [.6, 1] : [.4, 1], { done: end }));
  if (bar && bar.offsetHeight) list.push(play(bar, p => ({ transform: 'translateY(' + ((1 - p) * 150).toFixed(1) + '%)' }), 'page', { delay: 160 }));
  together(list);
};

/* ---------- the keyboard ---------- */
/* while it is open the bottom bar steps aside and a sheet is only as tall as its text; what moves because of that glides */
const FIELD = 'textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]),select,[contenteditable=true]';
const typing = () => { const a = document.activeElement; return !!a && a.matches(FIELD); }, typed = () => document.body.classList.contains('kb');
/* the text is set and, if the keyboard has gone together with something else that changes, both are one movement */
const settle = () => { T.fx.now(); if (typed() && !typing()) T.state('kb', false); };
T.keyboard = function () {
  const on = typing(); if (on === typed()) return;
  /* a field that is being opened is not moved: the phone is scrolling to it */
  const chat = T.$('#main .composer'), box = chat ? (on ? null : chat.parentNode) : T.$('#main .stage'), go = box && T.flow(box, { out: on ? null : $('#links', box) });
  T.state('kb', on); if (go) go();
  if (!on) setTimeout(() => { if (!typed()) free(); }, T.calm() ? 0 : 800);
};

/* ---------- inside a screen ---------- */
/* a page that gets shorter while it is scrolled down keeps its height until it has glided to its new end, so nothing jumps:
   const go = brace(); …change it…; go(y): y is the place to scroll to, if there is one */
let braced = 0;
const free = () => { document.body.style.minHeight = ''; };
function brace() {
  const y = window.scrollY, later = ms => { clearTimeout(braced); braced = setTimeout(free, ms); };
  if (y > 0) { document.body.style.minHeight = document.documentElement.scrollHeight + 'px'; later(900); }
  return to => {
    const page = T.$('.page'), end = Math.max(0, Math.min(to == null ? y : to, page.offsetTop + page.offsetHeight - window.innerHeight));
    if (Math.abs(window.scrollY - end) > 1) { window.scrollTo({ top: end, behavior: T.calm() ? 'auto' : 'smooth' }); later(700); } else later(0);
  };
}
/* exercises are a pile of sheets: the answered one is taken off to the left, the next one already lies under it.
   o.still: no movement; o.to: 1 to the right; o.at, o.v: where the finger let go of it and how fast it went */
T.swap = function (host, html, o) {
  o = o || {};
  const old = host.firstElementChild, a = old && old.getBoundingClientRect(), h = host.getBoundingClientRect(), anim = old && a.height && !o.still;
  const off = anim && !T.calm() ? twin(old) : null, scroll = old && brace();
  host.style.minHeight = ''; host.innerHTML = html; T.place(host); settle();
  /* the page stays where it is, so from question to question only the sheets move; it goes back only as far as to the head of the new sheet */
  if (scroll) {
    const above = host.previousElementSibling, page = T.$('.page'), y = Math.max(0, Math.min(window.scrollY, Math.round((above && above.matches('.runhead') ? topOf(above) + 6 : topOf(host) - 8) - T.headH())));
    host.style.setProperty('--up', y + 'px'); /* the poster has gone up by so much: the sheet takes this room, the key stays at the thumb (css) */
    const short = y + window.innerHeight - page.offsetTop - page.offsetHeight; if (y && short > 0) host.style.minHeight = host.offsetHeight + short + 'px';
    scroll(y);
  }
  const now = host.firstElementChild; if (!anim || !now) return now;
  if (!off) { play(now, p => ({ opacity: p }), 'snap'); return now; }
  host.classList.add('pile'); off.classList.add('off'); off.inert = true; off.setAttribute('aria-hidden', 'true');
  Object.assign(off.style, { left: a.left - h.left + 'px', top: a.top - h.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  host.append(off);
  /* far enough for its corner too: a tall sheet leans further out */
  const from = o.at || 0, far = wide.matches ? 160 : (o.to > 0 ? window.innerWidth - a.left : a.right) + a.height * .07 + 24, way = (o.to > 0 ? far : -far) - from;
  together([
    play(off, p => ({ opacity: wide.matches ? Math.max(0, 1 - p) : 1, transform: LOOK.card(from + way * p) }), [.5, 1], { v: (o.v || 0) / way, done: () => off.remove() }),
    play(now, p => ({ transform: 'translateY(' + ((1 - p) * 7).toFixed(2) + 'px) rotate(' + (-1.1 * (1 - p)).toFixed(3) + 'deg) scale(' + (.985 + .015 * p).toFixed(4) + ')' }), 'live'),
    play(now, p => ({ opacity: Math.min(1, p * 2), transform: 'rotate(' + (-1.1 * p).toFixed(3) + 'deg)' }), 'live', { pseudo: '::before', delay: 90 })
  ]);
  return now;
};
/* where the pile of sheets begins, for css: every sheet of an exercise ends at the same line above the bar, so the main key does not jump from task to task */
T.place = host => { host = host || T.$('#main #stage'); if (host && host.id === 'stage') { const y = Math.round(topOf(host)); if (y > 0) host.style.setProperty('--at', y + 'px'); } };
window.addEventListener('resize', () => T.place());
/* how much of the screen the bars at the top take */
T.headH = () => all('.page>.topbar,.page>.stepbar', document).reduce((n, e) => n + e.offsetHeight, 0);

/* something changes inside a sheet: const go = T.flow(sheet); …change it…; go();
   the sheet grows to its new size, what stays glides to its new place, what is new comes in softly. o.out: what goes away;
   o.fold: the inside of a folding row, it is uncovered or covered exactly as far as the rows below it have moved */
const blocks = box => {
  const out = [...box.children], main = box.closest('#main') || document.body;
  for (let n = box; n && n !== main && n !== document.body; n = n.parentNode) for (let s = n.nextElementSibling; s; s = s.nextElementSibling) out.push(s);
  /* the place for the answer is looked at piece by piece: the hint goes, the verdict comes, the key stays */
  return out.flatMap(e => e.id === 'out' ? [...e.children] : e).filter(e => e.offsetHeight && !e.classList.contains('off'));
};
const topOf = e => e.getBoundingClientRect().top + window.scrollY;
/* the main key of a sheet: «check», then «next» in its place */
const keyOf = sheet => all('#acts>.btn:not(.ghost),#nx', sheet).find(b => b.offsetHeight), boxOf = e => { const r = e.getBoundingClientRect(); return { y: r.top + window.scrollY, x: r.left, w: r.width }; };
const cover = y => ({ clipPath: 'inset(0 -40px ' + Math.max(0, y).toFixed(1) + 'px -40px)' });
/* something new: when what stands under it moves down, it is uncovered exactly as far as that has moved, so two texts never lie on each other;
   in a free place it comes in softly. next: where the thing under it was and where it goes */
const fresh = (e, next, delay) => {
  const top = topOf(e), h = e.offsetHeight, [a, b] = next || [0, 0];
  return b - a > 8 && a < top + h ? play(e, p => Object.assign(cover(h - Math.min(h, Math.max(0, a + (b - a) * p - top))), { opacity: Math.min(1, p * 1.5) }), 'page')
    : play(e, p => ({ opacity: p, transform: 'translateY(' + ((1 - p) * 12).toFixed(2) + 'px)' }), [.4, 1], { delay });
};
T.flow = function (box, o) {
  if (!box || !box.isConnected || T.calm()) return () => {};
  all('*', box).forEach(e => { const m = moves.get(e); if (m && m.a.playState === 'running') m.a.finish(); });
  const sheet = box.closest('.stage,.card') || box, fold = o && o.fold, was = new Map(blocks(box).map(e => [e, topOf(e)])), h0 = sheet.offsetHeight, out = o && o.out && o.out.offsetHeight ? o.out : null;
  const scroll = brace(), key = keyOf(sheet), k0 = key && boxOf(key), acts = key ? key.closest('#acts') : $('#acts', sheet), row = acts && acts.offsetHeight && [acts, twin(acts), acts.getBoundingClientRect()], told = all('#out>*', box).filter(e => was.has(e)).map(e => [e, e.getBoundingClientRect()]);
  /* a closed row shows nothing of its inside, so the picture of it lies next to the row */
  const host = fold ? box.parentNode : box, r = out && out.getBoundingClientRect(), b = host.getBoundingClientRect(); let gone = out && twin(out);
  if (gone && fold) { const w = document.createElement('div'); w.className = box.className; w.style.cssText = 'padding:0;border:0'; gone.style.margin = 0; w.append(gone); gone = w; }
  return () => {
    if (!box.isConnected) return; settle();
    const list = [], h1 = sheet.offsetHeight, nk = k0 && !key.offsetHeight && keyOf(sheet), k1 = nk && boxOf(nk); let way = 0;
    /* the main key stays one key: it glides from the old place to the new one with its new name */
    const glides = nk && Math.abs(k1.x - k0.x) < 2 && Math.abs(k1.w - k0.w) < 2 && nk.parentNode;
    const line = blocks(box), past = told.filter(t => !t[0].isConnected);
    /* keys that go without a next one in their place; what is new waits until the old has faded */
    if (row && !row[0].offsetHeight && !glides) past.push([row[1], row[2]]);
    /* the answer is written anew each time: what says the same as before is the same thing */
    line.forEach(e => { const i = was.has(e) ? -1 : past.findIndex(t => t[0].className === e.className && t[0].innerHTML === e.innerHTML); if (i >= 0) was.set(e, was.get(past.splice(i, 1)[0][0])); });
    const edge = e => e === glides ? [k0.y, k1.y] : was.has(e) ? [was.get(e), topOf(e)] : null;
    line.forEach((e, i) => {
      if (e === fold) return;
      const y = was.has(e) ? was.get(e) - topOf(e) : null; if (fold && y && !way && !box.contains(e)) way = y;
      /* what has just appeared cannot be pressed for a moment: a double tap on «check» must not skip the answer */
      if (y == null) { e.style.pointerEvents = 'none'; setTimeout(() => { e.style.pointerEvents = ''; }, 260); list.push(e === glides ? slide(e, 'Y', k0.y - k1.y, 0, 'page') : fresh(e, line.slice(i + 1).map(edge).find(Boolean), past.length ? 100 : 60)); }
      else if (Math.abs(y) > 1) list.push(slide(e, 'Y', y, 0, 'page'));
    });
    if (h0 !== h1 && sheet.matches('.stage,.card')) ['::after', '::before'].forEach(pseudo => {
      /* the paper is there a little before what is written on it */
      if (getComputedStyle(sheet, pseudo).content !== 'none') list.push(play(sheet, p => ({ transform: (pseudo === '::before' ? 'rotate(-1.1deg) ' : '') + 'scaleY(' + (h0 / h1 + (1 - h0 / h1) * p).toFixed(4) + ')' }), [.32, 1], { pseudo }));
    });
    const ghost = (e, r) => {
      e.classList.add('off'); e.inert = true; host.classList.add('pile'); host.append(e);
      Object.assign(e.style, { left: r.left - b.left + 'px', top: r.top - b.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0 });
    };
    past.forEach(([e, r]) => { ghost(e, r); list.push(play(e, p => ({ opacity: 1 - p }), [.12, 1], { done: () => e.remove() })); });
    if (gone) {
      ghost(gone, r);
      list.push(play(gone, fold ? p => cover(r.height - (way || r.height) * (1 - p)) : p => ({ opacity: 1 - p }), fold ? 'page' : [.2, 1], { done: () => gone.remove() }));
    } else if (fold) list.push(play(fold, p => cover((way ? -way : fold.offsetHeight) * (1 - p)), 'page'));
    list.forEach(a => a.play()); scroll();
  };
};
/* one new thing on the page: a chat line, a result */
T.rise = (el, y) => { if (el && el.animate) play(el, T.calm() ? p => ({ opacity: p }) : p => ({ opacity: Math.min(1, p * 1.2), transform: 'translateY(' + ((1 - p) * (y == null ? 14 : y)).toFixed(2) + 'px)' }), [.4, 1]); return el; };
/* a number rolls to its place, figure by figure, the later ones turn once more. o: {delay, done} */
T.motion.roll = function (el, o) {
  const text = el.textContent, reels = []; if (T.calm()) return;
  el.textContent = '';
  [...text].forEach(c => {
    const s = document.createElement('span'), reel = document.createElement('i'), way = reels.length * 10 + +c; s.textContent = c; el.append(s);
    if (!/\d/.test(c)) return;
    s.className = 'roll'; reel.setAttribute('aria-hidden', 'true'); s.append(reel); reels.push([reel, way]);
    for (let k = 0; k <= way; k++) reel.append(k % 10, document.createElement('br'));
  });
  let on = reels.length; const end = () => { if (--on) return; el.textContent = text; if (o.done) o.done(); };
  reels.forEach(([reel, way], i) => play(reel, p => ({ transform: 'translateY(' + (-way * p).toFixed(3) + 'em)' }), [.8 + i * .15, 1], { delay: o.delay, keep: true, done: end }));
};
/* bring a new part of the page into view, if it is not there: its end above the bottom bar, but never its beginning under the top one */
T.see = function (el) {
  if (!el || !el.isConnected) return;
  /* the keyboard of a phone lies over the page: the window stays as tall as it was, only the seen part of it gets smaller */
  const top = el.getBoundingClientRect().top - where(el).at, /* where it will be, not where it glides from */
    bar = T.$('.tabbar'), seen = window.visualViewport, foot = (typed() ? seen ? seen.offsetTop + seen.height : window.innerHeight : bar && bar.offsetHeight && !document.body.matches('.insess:not(.hascont)') ? bar.offsetTop : window.innerHeight) - 16;
  /* what comes first stays below the head of the page: the thing itself, or the field that is being typed in */
  const by = Math.min(top + el.offsetHeight - foot, (typed() ? Math.min(top, document.activeElement.getBoundingClientRect().top) : top) - T.headH() - 16);
  if (by <= 0) return;
  /* above the keyboard there may be no page left to scroll: it gets longer under the keyboard, until that closes */
  const tall = Math.ceil(window.scrollY + by + window.innerHeight);
  if (typed() && tall > document.documentElement.scrollHeight) { clearTimeout(braced); document.body.style.minHeight = tall + 'px'; }
  window.scrollBy({ top: by, behavior: T.calm() ? 'auto' : 'smooth' });
};
/* folding lists open and close the same way */
document.addEventListener('click', e => {
  const s = e.target.closest && e.target.closest('summary'), d = s && s.parentNode; if (!d || d.tagName !== 'DETAILS' || e.defaultPrevented || e.target.closest('a,button')) return;
  e.preventDefault();
  const inside = s.nextElementSibling, go = T.flow(d, { fold: inside, out: d.open ? inside : null }); d.open = !d.open; go();
});

/* ---------- things that come and go: messages, dialogs, the word card ---------- */
/* they enter and leave along the same path, and from the first moment of leaving they no longer catch taps */
T.motion.show = (el, y, o) => slideFade(el, 0, y, o);
T.motion.hide = function (el, y, done) {
  if (!el || el.dataset.gone) return; el.dataset.gone = '1'; el.style.pointerEvents = 'none'; el.inert = true;
  const s = getComputedStyle(el), o = +s.opacity, at = new DOMMatrixReadOnly(s.transform).m42, to = T.calm() ? at : y;
  play(el, p => ({ opacity: o * (1 - p), transform: 'translateY(' + (at + (to - at) * p).toFixed(2) + 'px)' }), [.24, 1], { done: () => { el.remove(); if (done) done(); } });
};
/* the same card with something else on it: one text goes as the other comes, and the card, standing on its lower edge, glides to its new height */
T.motion.relay = function (el, html) {
  const h = el.offsetHeight, at = new DOMMatrixReadOnly(getComputedStyle(el).transform).m42, old = document.createElement('div'), pad = getComputedStyle(el);
  all('.off', el).forEach(e => e.remove()); old.className = 'off'; old.inert = true; old.append(...el.children); Object.assign(old.style, { left: pad.paddingLeft, right: pad.paddingRight, top: pad.paddingTop });
  el.innerHTML = html; const now = [...el.children]; el.prepend(old); el.getAnimations().forEach(a => a.cancel());
  play(old, p => ({ opacity: 1 - p }), [.16, 1], { done: () => old.remove() }); now.forEach(e => play(e, p => ({ opacity: p }), 'snap'));
  if (!T.calm()) slide(el, 'Y', at + el.offsetHeight - h, 0, 'page');
};
function slideFade(el, o0, y, o) {
  const far = T.calm() ? 0 : y;
  return play(el, p => ({ opacity: Math.min(1, o0 + (1 - o0) * p * 1.4), transform: 'translateY(' + ((1 - p) * far).toFixed(2) + 'px)' }), 'page', o);
}

/* ---------- a finger ---------- */
/* follows one finger along an axis: start(e) may refuse, when(d) picks the direction, grab() is called when it is clearly a pull and not a tap,
   move(d) gets the distance, end(d, v) the distance and the speed (px a second) */
T.drag = function (el, o) {
  let id = null, x = 0, y = 0, on = false, path = [];
  const pt = e => [...e.changedTouches].find(t => t.identifier === id), along = t => o.axis === 'x' ? t.clientX - x : t.clientY - y, across = t => o.axis === 'x' ? t.clientY - y : t.clientX - x;
  el.addEventListener('touchstart', e => { if (id != null || e.touches.length > 1 || (o.start && o.start(e) === false)) return; const t = e.changedTouches[0]; id = t.identifier; x = t.clientX; y = t.clientY; on = false; path = [[e.timeStamp, 0]]; }, { passive: true });
  el.addEventListener('touchmove', e => {
    const t = id != null && pt(e); if (!t) return; const d = along(t);
    if (!on) {
      if (Math.abs(d) < 6 && Math.abs(across(t)) < 6) return;
      if (Math.abs(d) <= Math.abs(across(t)) || (o.when && !o.when(d))) { id = null; return; }
      on = true; if (o.axis === 'x') x += Math.sign(d) * 6; else y += Math.sign(d) * 6;
      if (o.grab) o.grab();
    }
    if (e.cancelable) e.preventDefault();
    path.push([e.timeStamp, along(t)]); while (path.length > 2 && e.timeStamp - path[0][0] > 90) path.shift();
    o.move(along(t));
  }, { passive: false });
  const end = e => {
    const t = id != null && pt(e); if (!t) return; id = null; if (!on) { if (o.tap && e.type === 'touchend') o.tap(e); return; }
    on = false; const a = path[0], b = path[path.length - 1], v = b[0] > a[0] && e.timeStamp - b[0] < 80 ? (b[1] - a[1]) / (b[0] - a[0]) * 1000 : 0;
    o.end(b[1], e.type === 'touchcancel' ? 0 : v);
  };
  el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
};
/* where a throw would come to rest, like a list that was flicked */
T.motion.rest = v => v / 1000 * .998 / (1 - .998);
/* past the end things follow the finger less and less */
T.motion.rubber = (d, size) => d * size * .55 / (size + .55 * Math.abs(d));
})();
