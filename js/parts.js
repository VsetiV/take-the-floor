/* Parts that the exercise screens are built from: a run of sheets, the question, the answer, phrases to use, numbers,
   the first screen of a section with many tasks, a conversation. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;

/* ---------- a run of sheets ---------- */
/* a run of questions: what it is, how far it has got, the way out, and the pile of sheets (T.swap takes the next one).
   Without a title (it is on the poster already) «finish» comes with the first answer, or at once with now.
   Returns the place for the sheets, at(text, part) for the count and the line, and begun(yes) for the first answer */
T.run = function (main, title, finish, now, label) {
  const here = (T.navItems.find(n => n[0] === location.hash.slice(1).split('/')[0]) || [])[1]; /* the name of the section is in the header (in a session, in its bar) and is not written twice */
  main.innerHTML = (title ? '<h1 class="' + (here && here.toLowerCase() === String(title).toLowerCase() ? 'vh' : 'kicker') + '">' + esc(T.label(title)) + '</h1>' : '') + '<div class="runhead"><div class="prog"><i id="pg"></i></div><span id="cnt" class="tnum"></span><button class="lnk" id="quit" type="button"' + (!title && !now ? ' hidden' : '') + '>' + (label || 'Finish') + '</button></div><div id="stage"></div>';
  const [bar, pg, cnt, quit, stage] = ['.prog', '#pg', '#cnt', '#quit', '#stage'].map(s => T.$(s, main));
  quit.addEventListener('click', finish);
  return {
    stage,
    at(text, part) { cnt.textContent = T.cap1(text); pg.style.setProperty('--p', part); },
    begun(yes) {
      if (quit.hidden === (yes === false)) return;
      const w = bar.offsetWidth; quit.hidden = yes === false; if (T.calm()) return;
      const more = w - bar.offsetWidth; /* the line gives way to the new link */
      T.motion.play(bar, p => ({ transform: 'scaleX(' + (1 + more / bar.offsetWidth * (1 - p)).toFixed(4) + ')' })); T.motion.slide(cnt, 'X', more, 0); T.motion.play(quit, p => ({ opacity: p }), 'snap', { delay: 190 });
    }
  };
};
/* the answer: right or wrong and the button that says it aloud; below it the explanation, and at the thumb one button */
T.verdict = (cls, text, say) => '<div class="verdict ' + cls + '">' + text.replace(/^([✓✗] )?([a-z])/, (m, a, b) => (a || '') + b.toUpperCase()) + (say ? T.sayIcon(say, 'Listen') : '') + '</div>';
T.nextRow = label => '<div class="row"><button class="btn" type="button" id="nx">' + (label || 'Next') + '</button></div>';
/* the question of an exercise; the longer it is, the smaller it is set */
T.prompt = (text, ru) => '<p class="prompt' + (String(text).length > 160 ? ' xlong' : String(text).length > 110 ? ' long' : String(text).length > 62 ? ' mid' : '') + '"' + (ru ? '' : ' lang="en"') + '>' + esc(text) + '</p>';
/* words to put in order. A tapped one flies from the tray into the line and leaves its place empty, so the others stay where they are;
   tapped in the line, it flies back. html goes into the sheet, on(sheet, full) makes it work: full() comes when the last word has landed.
   hint(target) sends back what follows the last right word and says how many are right; shut() ends it and puts the tray away */
T.order = function (words) {
  const chip = k => '<button type="button" class="chip" lang="en" data-w="' + k + '">' + esc(words[k]) + '</button>', text = list => list.map(k => words[k]).join(' ');
  let mix = words.map((w, k) => k), line = [], sheet, row, tray, full, landed, over;
  for (let n = 0; n < 8 && mix.every((x, k) => words[x] === words[k]); n++) mix = T.shuffle(mix);
  /* where the words were and where they are now, seen from the row they lie in: the rows themselves move with the sheet */
  function put(next, tapped) {
    const rect = e => e.getBoundingClientRect(), home = k => line.includes(k) ? row : tray, chipOf = k => $('[data-w="' + k + '"]', home(k));
    const kb = document.activeElement.closest('.chip'), grow = T.flow(sheet), was = words.map((w, k) => rect(chipOf(k))), old = new Map([row, tray].map(r => [r, rect(r)])), h0 = row.offsetHeight, more = next.length > line.length;
    line = next; row.innerHTML = line.map(chip).join(''); [...tray.children].forEach(c => { c.disabled = line.includes(+c.dataset.w); });
    const ways = words.map((w, k) => { const c = chipOf(k), r = home(k), a = old.get(r), b = rect(r), to = rect(c); return [c, was[k].left - a.left - to.left + b.left, was[k].top - a.top - to.top + b.top]; });
    /* the row that takes the words lies on top; the edge of the line goes together with what is under it */
    row.style.zIndex = +more; tray.style.zIndex = +!more; const h1 = row.offsetHeight; grow();
    if (h1 !== h0 && !T.calm()) T.motion.play(row, p => ({ transform: 'scaleY(' + (h0 / h1 + (1 - h0 / h1) * p).toFixed(4) + ')' }), 'page', { pseudo: '::after' });
    if (!T.calm()) ways.forEach(([c, x, y]) => {
      if (Math.abs(x) + Math.abs(y) < 1) return;
      Object.assign(c.style, { zIndex: 1, transition: 'none' });
      T.motion.play(c, p => ({ transform: 'translate(' + (x * (1 - p)).toFixed(1) + 'px,' + (y * (1 - p)).toFixed(1) + 'px)' }), [.34, .86], { done: () => Object.assign(c.style, { zIndex: '', transition: '' }) });
    });
    if (kb && tapped != null) { const free = mix.filter(k => !line.includes(k)), at = mix.indexOf(tapped), k = line.includes(tapped) ? free.find(x => mix.indexOf(x) > at) : tapped; (chipOf(k == null ? free[0] == null ? tapped : free[0] : k)).focus({ preventScroll: true }); }
    clearTimeout(landed); if (full && line.length === words.length) landed = setTimeout(() => { if (!over && sheet.isConnected) full(); }, T.calm() ? 0 : 260);
  }
  return {
    html: '<div class="built" id="built" aria-live="polite"></div><div class="pool" id="pool">' + mix.map(chip).join('') + '</div>',
    text: () => text(line), all: () => line.length === words.length,
    on(el, done) {
      sheet = el; full = done; row = $('#built', el); tray = $('#pool', el);
      el.addEventListener('click', e => {
        const c = e.target.closest('[data-w]'), k = c && +c.dataset.w; if (over) return;
        if (c) put(line.includes(k) ? line.filter(x => x !== k) : line.concat(k), k); else if (e.target.closest('#rst') && line.length) put([]);
      });
    },
    hint(target) {
      const right = T.canon(target) + ' '; let n = 0; line.forEach((k, i) => { if (right.startsWith(T.canon(text(line.slice(0, i + 1))) + ' ')) n = i + 1; });
      put(line.slice(0, n)); return { msg: n ? 'Верно слов: ' + n + '. Дальше порядок другой.' : 'Начало другое.', mask: '' };
    },
    shut() { over = true; tray.hidden = true; row.hidden = !line.length; }
  };
};
/* ready phrases to put into an answer, [{en, ru, ex}]: those already in the text have a tick; ex: with an example to listen to */
const MARK = u => u ? '✓' : '';
T.bits = (list, text, ex) => '<ul class="bits">' + list.map(t => { const u = !!text && T.chunkUsed(text, t.en);
  return '<li class="' + (u ? 'used' : '') + '"><i>' + MARK(u) + '</i><div><b lang="en">' + esc(t.en) + '</b> <span class="ru">' + esc(t.ru) + '</span>' + (ex && t.ex ? '<p lang="en">' + esc(t.ex) + '</p>' : '') + '</div>' + (ex && t.ex ? T.sayIcon(t.ex) : '') + '</li>'; }).join('') + '</ul>';
/* the same list while the answer grows: the tick jumps up when the phrase is said */
T.bitsTick = (ul, list, text) => { if (ul) [...ul.children].forEach((li, i) => {
  const u = T.chunkUsed(text, list[i].en), m = li.firstChild; if (li.classList.contains('used') === u) return;
  li.classList.toggle('used', u); m.textContent = MARK(u);
  if (u && !T.calm()) T.motion.play(m, p => ({ transform: 'scale(' + (.5 + .5 * p).toFixed(3) + ')' }), 'live');
}); };
/* a long list is shown in parts: eight rows, then «more» */
T.moreList = function (host, items, row, step) {
  const ul = document.createElement('div'), b = document.createElement('button'); let n = 0; step = step || 8;
  ul.className = 'list'; b.type = 'button'; b.className = 'lnk'; host.append(ul, b);
  const add = () => { const go = n ? T.flow(ul) : null, part = items.slice(n, n + step); n += part.length; ul.insertAdjacentHTML('beforeend', part.map((x, i) => row(x, n - part.length + i)).join('')); b.hidden = n >= items.length; b.textContent = Math.min(step, items.length - n) + ' more'; if (go) go(); };
  b.addEventListener('click', add); add(); return ul;
};
/* a row of a list: English, what it means under it, and at its end the button that says it or what is given */
T.pair = (en, ru, end) => '<div class="li"><span class="tx"><b lang="en">' + esc(en) + '</b>' + (ru ? '<br><span class="small muted">' + esc(ru) + '</span>' : '') + '</span>' + (end == null ? T.sayIcon(en) : end) + '</div>';
/* the last sheet of a run: what came out of it and what to do next; under it, what was missed.
   o: {big, note, acts: [[label, address or what to do], …]: the first is the black key, the others are links, list: {title, items, row}} */
T.lastSheet = function (head, o) {
  const acts = o.acts.filter(Boolean), L = o.list, act = (a, i) => { const c = i ? 'lnk' : 'btn'; return typeof a[1] === 'string' ? '<a class="' + c + '" href="' + a[1] + '">' + esc(T.cap1(a[0])) + '</a>' : '<button type="button" class="' + c + '" data-do="' + i + '">' + esc(T.cap1(a[0])) + '</button>'; };
  head.at('', 1); head.begun(false);
  const sheet = T.swap(head.stage, '<div class="stage last"><p class="kicker">Result</p><p class="disp big">' + o.big + '</p>' + (o.note ? '<p class="muted">' + esc(o.note) + '</p>' : '') +
    '<div class="row" id="acts">' + act(acts[0], 0) + '</div>' + (acts[1] ? '<div class="row links">' + acts.slice(1).map((a, i) => act(a, i + 1)).join('') + '</div>' : '') + '</div>');
  sheet.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) acts[+b.dataset.do][1](); });
  T.aim($('.btn', sheet));
  if (L && L.items.length) { const s = document.createElement('section'); s.className = 'missed'; s.innerHTML = '<h2 class="disp">' + esc(T.cap1(L.title)) + '</h2>'; head.stage.after(s); T.moreList(s, L.items, L.row); T.rise(s); }
  return sheet;
};
/* a part of a page that unfolds: its name, a word about it, what is inside */
T.fold = (title, note, body, open) => '<details class="part"' + (open ? ' open' : '') + '><summary><span class="uh"><b class="disp" role="heading" aria-level="2">' + esc(T.label(title)) + '</b>' + (note ? '<small>' + esc(T.cap1(note)) + '</small>' : '') + '</span></summary><div>' + body + '</div></details>';
/* something is on its way: lines of text that are not there yet */
T.skel = n => '<div class="skel" role="status" aria-label="Loading">' + '<i></i>'.repeat(n) + '</div>';
/* what was said into T.speakBox, in numbers; words a minute need at least ten seconds */
T.measure = box => { const text = box.text, sec = Math.max(1, box.seconds), words = T.words(text); return { text, sec, words, wpm: sec >= 10 ? Math.round(words / (sec / 60)) : null, pauses: box.pauses }; };
/* the numbers of one spoken answer in a row: {sec, words, wpm, pauses:{n,sec}|null}; prev = the earlier answer to compare with */
T.fluStats = function (x, prev) {
  prev = prev || {};
  const cells = [['time', T.fmtTime(x.sec)], ['words', x.words, prev.words], ['a minute', x.wpm, prev.wpm], ['pauses', x.pauses && x.pauses.n, prev.pauses && prev.pauses.n, true]].filter(c => c[1] != null);
  return '<div class="stats line">' + cells.map(([name, v, was, less]) => { const d = was == null ? 0 : v - was;
    return '<div class="stat"><div class="num">' + v + '</div><p>' + T.cap1(name) + (d ? ' <span class="' + ((d < 0) === !!less ? 'up' : 'muted') + '">' + (d > 0 ? '+' : '−') + Math.abs(d) + '</span>' : '') + '</p></div>'; }).join('') + '</div>' +
    (x.wpm ? '<p class="small muted tempo">' + (x.wpm < 80 ? 'Темп пока медленный, цель: от 100 слов в минуту.' : x.wpm < 110 ? 'Хороший темп.' : 'Бегло.') + '</p>' : '');
};
/* a run that goes on in the same place gets the last sheet of the one before: the first swap takes it off the pile. back: {label, go} */
T.runOn = function (main, title, back) {
  const was = $('#stage>.stage', main), head = T.run(main, main.id === 'run' ? '' : title, () => back.go(), true, esc(back.label));
  if (was) head.stage.append(was);
  return head;
};

/* ---------- the first screen of a section with many tasks ----------
   The poster, one line of settings (kinds of tasks, topics, the list of all of them) and right under it a task to begin with.
   o: {title, tabs: [[id, name]], tab, plain: [tabs without topics], open, panes: {tab: draw(pane, play)} for tabs that draw themselves,
       items(tab, dom): {list, look(t), mark(t), done(t), first(t)}: the tasks {id, …}, how a row looks, a word at its end, was it done, which come first;
       play(host, t, back, tab), name(t): for the line of settings when there are no tabs,
       extra(pane, tab): more under the list; top(tab): html above the list, tap(e): a tap in it} */
T.taskHome = function (main, o) {
  main = T.root(main);
  let tab = o.tab || '', cur = null, next = null;
  const dom = () => T.set().domain || '', plain = () => (o.plain || []).includes(tab), pane = () => $('#pane', main);
  const line = () => [plain() ? '' : T.domName(dom()), o.tabs ? o.tabs.find(t => t[0] === tab)[1] : cur ? o.name(cur) : ''].filter(Boolean).join(' · ');
  const own = () => o.panes && o.panes[tab];
  const sh = T.setupShell(main, { title: o.title, open: o.open || !!own(),
    body: (o.tabs ? '<div class="tabs" role="tablist">' + o.tabs.map(t => '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + '</button>').join('') + '</div>' : '') + '<div id="domh">' + T.domainSeg() + '</div><div id="pane"></div>' });
  const host = sh.host, domh = $('#domh', main);
  const play = t => { cur = t; sh.setLine(line()); o.play(host, t, back, tab); };
  const back = { label: 'Another topic', go: () => play(next()) };
  /* chosen from the list: a new screen, back at its beginning */
  const choose = t => T.next(() => { host.innerHTML = ''; sh.setOpen(false); play(t); });
  function fill() {
    const p = pane(), draw = own(); cur = null; sh.setLine(line()); domh.hidden = plain(); p.innerHTML = o.top ? o.top(tab) : ''; p.onclick = null;
    if (draw) { host.innerHTML = ''; draw(p, choose); return; }
    const { list, look, mark, done, first } = o.items(tab, dom());
    next = () => { const rest = list.filter(t => !(done && done(t)) && !(cur && cur.id === t.id)), best = first ? rest.filter(first) : []; return T.pick(best.length ? best : rest.length ? rest : list); };
    T.moreList(p, list, (t, i) => { const m = mark && mark(t); return '<button type="button" class="li tile" data-i="' + i + '"><span class="tx">' + look(t) + '</span>' + (m ? '<span class="when">' + esc(m) + '</span>' : '') + '</button>'; });
    if (o.extra) o.extra(p, tab);
    p.onclick = e => { const b = e.target.closest('[data-i]'); if (b) choose(list[+b.dataset.i]); else if (o.tap) o.tap(e); };
    if (list.length) play(next()); else host.innerHTML = '<div class="empty">No tasks here yet</div>';
  }
  const redraw = () => { const go = T.flow(sh.body); fill(); go(); };
  if (o.tabs) $('.tabs', main).addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b || b.dataset.tab === tab) return; tab = b.dataset.tab; T.$$('.tabs button', main).forEach(x => x.setAttribute('aria-selected', x === b)); redraw(); });
  T.onDomain(domh, () => { T.$$('[data-dom]', domh).forEach(x => x.setAttribute('aria-pressed', x.dataset.dom === dom())); redraw(); });
  fill();
};

/* ---------- a conversation with the AI ----------
   The talk, one field with a microphone that stays at the bottom, the review at the end. Said by voice, the answer goes by itself.
   o: {resume({msgs, mine}): where to go on with a talk that was left, title, about: a line in Russian, opener, rules, topic: where the mistakes come from, defer, goal: how many turns make a good talk,
       saved: {msgs, mine}, keep(msgs, mine, ended), turn(): after every answer, review(mine, words): what feedbackFlow needs and the record of the attempt, again()} */
let voice = true, asking = null;
const VOICE = 'take-the-floor.voice';
try { voice = localStorage.getItem(VOICE) !== 'off' && !(JSON.parse(localStorage.getItem('take-the-floor.aitalk') || '{}') || {}).mute; } catch (e) { /* private mode */ }
T.chatStop = () => { if (asking) asking.abort(); };
T.chat = function (main, o) {
  const msgs = o.saved ? o.saved.msgs.slice() : [{ role: 'user', content: o.rules }, { role: 'assistant', content: JSON.stringify({ reply: o.opener, fix: null }) }], mine = o.saved ? o.saved.mine.slice() : [];
  let busy = false, ended = false;
  const head = T.run(main, main.id === 'run' ? '' : o.title, end), stage = head.stage, count = () => { head.at(mine.length ? T.count(mine.length, 'turn') : '', Math.min(1, mine.length / (o.goal || 8))); if (mine.length) head.begun(); };
  stage.innerHTML = (o.about ? '<p class="chat-about">' + esc(o.about) + '</p>' : '') + '<div class="chat" id="chat" aria-live="polite"></div>';
  const log = $('#chat', stage), say = text => { if (voice) T.speak(text); };

  /* a change in the talk: everything on the page moves up by what was added, on one spring, and the page stays at the last line */
  const parts = () => { const out = []; for (let n = log; n && n !== $('#main'); n = n.parentNode) out.push(...[...n.parentNode.children].filter(e => e === log || !e.contains(log))); return out; };
  function grow(change) {
    const was = parts().map(e => [e, e.getBoundingClientRect().top, T.motion.where(e)]);
    was.forEach(([e]) => T.motion.stop(e)); const el = change(); window.scrollTo(0, document.documentElement.scrollHeight);
    if (!T.calm()) was.map(([e, y, at]) => [e, y - e.getBoundingClientRect().top, at]).forEach(([e, dy, at]) => { if (Math.abs(dy) > 1) T.motion.slide(e, 'Y', dy, 0, 'page', { v: at.v }); });
    return el;
  }
  const bubble = (cls, html) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; log.append(d); return d; };
  const theirs = text => '<p lang="en">' + esc(text) + '</p>' + T.sayIcon(text), fixHTML = f => '<del>' + esc(f.original) + '</del> <ins>' + esc(f.corrected) + '</ins>' + (f.note ? '<br>' + esc(f.note) : '');
  const note = (me, fix) => { const f = document.createElement('div'); f.className = 'fix'; f.innerHTML = fixHTML(fix); me.after(f); return f; };
  msgs.slice(1).forEach(m => {
    if (m.role === 'assistant') { let r = m.content; try { r = JSON.parse(r).reply || r; } catch (e) { /* plain */ } bubble('them', theirs(r)); }
    else { const b = bubble('me', '<p lang="en">' + esc(m.content) + '</p>'); if (m.fix) note(b, m.fix); }
  });
  count();
  if (!T.aiReady()) { /* nobody can answer yet, and that is said before the talk starts: switch the AI on, or speak without it */
    const n = document.createElement('div'), key = !T.inClaude && T.aiBlock() === 'no_key'; n.className = 'note b';
    n.innerHTML = '<p>' + esc(T.aiBlockMsg()) + '</p><div class="row">' + (key ? '<a class="btn" href="#ai">Connect for free</a>' : '') + '<a class="btn' + (key ? ' ghost' : '') + '" href="#speak">Speak without AI</a></div>'; log.before(n); return;
  }
  if (!o.saved) say(o.opener);

  const inp = document.createElement('div'); inp.className = 'composer'; inp.id = 'inp'; stage.append(inp); stage.classList.add('talking');
  stage.style.setProperty('--at', Math.round(stage.getBoundingClientRect().top + window.scrollY) + 'px');
  const box = T.answerBox(inp, { placeholder: 'Your reply in English', onEnter: send, autofocus: false, defer: Object.assign({}, o.defer, { then: () => { T.chatStop(); T.stopSpeak(); o.again(); } }),
    onSpoken: () => setTimeout(() => { const d = T.cap.dictation; if (!busy && !ended && !(d && d.active())) send(); }, 60) });
  if (o.resume) T.unsaid = () => mine.length && !ended ? o.resume({ msgs, mine }) : null;
  const mic = $('.mic', inp), go = document.createElement('button'), links = $('.defer', inp).parentNode, v = document.createElement('button');
  go.type = v.type = 'button'; go.className = 'btn icon'; go.id = 'send'; go.setAttribute('aria-label', 'Send'); go.innerHTML = T.icon.up; mic.after(go);
  v.className = 'lnk defer'; const sound = () => { v.innerHTML = 'AI voice: ' + (voice ? 'on' : 'off'); v.setAttribute('aria-pressed', voice); }; sound(); if (T.canSpeak()) links.prepend(v);
  v.addEventListener('click', () => { voice = !voice; try { localStorage.setItem(VOICE, voice ? 'on' : 'off'); } catch (e) { /* private mode */ } if (!voice) T.stopSpeak(); sound(); });
  /* the microphone gives way to the arrow once something is typed */
  const face = () => { const some = !!box.ta.value.trim() && !mic.classList.contains('on'); inp.classList.toggle('typed', some); };
  box.ta.addEventListener('input', face); new MutationObserver(face).observe(mic, { attributes: true, attributeFilter: ['class'] }); face();
  go.addEventListener('click', send);
  const few = () => { const n = T.aiLeft(), h = $('.hint', inp); if (n <= 10 && !h.textContent) h.textContent = n + ' AI answers left today.'; };

  /* the model sees the rules, the opener and the last turns */
  const seen = () => { if (msgs.length <= 22) return msgs; const t = msgs.slice(-20); while (t.length && t[0].role !== 'user') t.shift(); return msgs.slice(0, 2).concat(t); };
  async function send() {
    if (busy || ended || !await T.halt(box)) return;
    const text = box.text; if (!text) { box.focus(); return; }
    if (!T.aiReady()) { T.toast(T.aiBlockMsg()); return; }
    busy = true; box.text = ''; face(); T.stopSpeak();
    const um = { role: 'user', content: text }; msgs.push(um); mine.push(text); count();
    let me, wait;
    grow(() => { me = bubble('me', '<p lang="en">' + esc(text) + '</p>'); wait = bubble('them typing', '<i></i><i></i><i></i><span class="vh">AI is answering</span>'); return me; });
    T.rise(me, 26); T.rise(wait, 26); asking = new AbortController();
    try {
      const j = await T.ask(seen().map(m => ({ role: m.role, content: m.content })), { tier: 'quick', cache: false, signal: asking.signal }) || {};
      const reply = String(j.reply || '').slice(0, 1500), x = j.fix; if (!reply) throw { code: 'invalid_json' };
      const fix = x && x.corrected && x.original && !T.check(x.original, [x.corrected]).ok ? { original: String(x.original).slice(0, 300), corrected: String(x.corrected).slice(0, 300), note: String(x.note || '').slice(0, 300) } : null;
      msgs.push({ role: 'assistant', content: JSON.stringify({ reply, fix: null }) });
      if (fix) { um.fix = fix; T.addMistake(fix.original, fix.corrected, fix.note, 'conversation', o.topic); }
      /* the dots become the answer: the paper grows, the words come in */
      const w = wait.offsetWidth, h = wait.offsetHeight;
      grow(() => { wait.classList.remove('typing'); wait.innerHTML = theirs(reply); if (fix) T.rise(note(me, fix), 8); });
      if (!T.calm()) { const W = wait.offsetWidth, H = wait.offsetHeight; T.motion.play(wait, p => ({ transform: 'scale(' + (w / W + (1 - w / W) * p).toFixed(4) + ',' + (h / H + (1 - h / H) * p).toFixed(4) + ')' }), [.32, 1], { pseudo: '::after' }); [...wait.children].forEach(c => T.motion.play(c, p => ({ opacity: p }), 'snap', { delay: 90 })); }
      say(reply); if (o.turn) o.turn(); if (o.keep) o.keep(msgs, mine, false);
      if (mine.length === (o.goal || 8)) T.toast('You can finish and get feedback.');
    } catch (e) {
      grow(() => { wait.remove(); me.remove(); }); msgs.pop(); mine.pop(); count(); box.text = text; face();
      if (!(e && (e.code === 'cancelled' || e.name === 'AbortError'))) T.toast(T.aiError(e).replace('Нажми «Повторить».', 'Отправь ещё раз.'));
    } finally { busy = false; asking = null; few(); }
  }
  function end() {
    if (ended) return;
    if (!mine.length) { T.toast('Say a couple of lines first.'); return; }
    ended = true; T.undefer(o.defer.id); T.chatStop(); T.stopSpeak(); box.lock(true); head.begun(false); head.at('review', 1);
    const text = mine.join('\n'), words = T.words(text), r = o.review(mine, words), a = T.addAttempt(Object.assign({ kind: 'talk', text: text.slice(0, 8000), words }, r.attempt));
    T.log('talk'); T.log('words', words); if (o.keep) o.keep(msgs, mine, true);
    const res = document.createElement('div'), go = T.flow(stage, { out: inp }); res.className = 'stage task'; res.id = 'res'; inp.remove(); stage.classList.remove('talking'); stage.append(res);
    res.innerHTML = '<div id="fb"></div><div class="row" id="acts"><button class="btn" type="button" id="again">New conversation</button></div>'; go();
    $('#again', res).addEventListener('click', () => { T.chatStop(); o.again(); });
    T.feedbackFlow($('#fb', res), Object.assign({ mode: 'talk', text, words }, r.ask), { label: 'Reviewing the conversation…', onResult: fb => { a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); } });
    T.see(res);
  }
};
})();
