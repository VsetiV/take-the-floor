/* Ask Claude: a free chat window (English conversation or questions about English) within the daily request limit. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const KEY = 'take-the-floor.tutor';
let abort = null;
function load() { try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); return x && x.v === 1 ? x : null; } catch (e) { return null; } }
function keep(st) { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, mode: st.mode, talk: st.talk.slice(-40), ask: st.ask.slice(-40) })); } catch (e) { /* private mode */ } }

const OPEN = {
  talk: 'Hi! Nice to see you. What shall we talk about today: your studies, the news, history, or something else?',
  ask: 'Здравствуйте! Спросите что угодно об английском: грамматика, слова, как сказать по-английски, как звучать академичнее.'
};
const STARTERS = {
  talk: ['Let\'s talk about the latest international news.', 'Ask me questions about my studies.', 'Let\'s discuss whether economic sanctions work.', 'Interview me like a journalist about my country\'s politics.'],
  ask: ['Чем отличается Present Perfect от Past Simple?', 'Как по-разному сказать «на мой взгляд»?', 'Когда нужен артикль с названиями стран?', 'Как вежливо не согласиться на семинаре?']
};
function rules(mode) {
  if (mode === 'talk') return 'You are a friendly English conversation partner and tutor for a Russian-speaking university student of political science and international relations (speaking level about B1, listening B2).\n' +
    'Talk with them in English about whatever they choose: politics, history, studies, daily life. Keep every reply short: 2-4 sentences in natural B1-B2 English, and usually end with a question that keeps them talking.\n' +
    'Their messages may come from speech recognition: ignore punctuation and obvious recognition errors. If they write in Russian, help them say it in English.\n' +
    'If their last message has a real grammar or vocabulary mistake, put the single most useful correction in "fix"; otherwise set "fix" to null. Never mention the correction in "reply". Typos (a misspelling that is not another real word, like goverment or teh) are not mistakes: never use "fix" for them.\n' +
    'Reply only with JSON: {"reply": "...", "fix": {"original": "their exact words", "corrected": "the corrected version", "note": "very short explanation in ' + T.explainLang() + '"} or null}';
  return 'You are an expert English teacher for a Russian-speaking university student of political science and international relations (speaking B1, reading B2).\n' +
    'Answer their questions about English: grammar, vocabulary, how to say something, the difference between words, how to sound more academic.\n' +
    'Answer in ' + T.explainLang() + ', briefly (at most 150 words), with 2-3 short English example sentences from politics, history or university life where useful. Plain text only: no markdown, no tables.\n' +
    'If the question is not about English or learning it, answer in one or two sentences and suggest how to practise the topic in English.';
}
function pic(left, limit) {
  return '<svg viewBox="0 0 500 400" role="img" aria-label="' + left + ' of ' + limit + ' requests left today">' +
    '<rect class="pb" x="30" y="40" width="260" height="160"/><path class="pb" d="M72 200v58l58-58z"/><rect class="pp" x="62" y="88" width="170" height="12"/><rect class="pp" x="62" y="122" width="120" height="12"/><rect class="pp" x="62" y="156" width="150" height="12"/>' +
    '<circle class="pr pop" cx="345" cy="250" r="122"/><g transform="rotate(-24 345 250)"><text x="345" y="232" class="st tp" font-size="' + (left > 99 ? 64 : 88) + '" text-anchor="middle" dominant-baseline="central">' + left + '</text><text x="345" y="300" class="st tp" font-size="19" text-anchor="middle" dominant-baseline="central">LEFT TODAY</text></g>' +
    '<rect class="py" x="420" y="0" width="80" height="92"/></svg>';
}
function build(mode, hist) {
  let h = hist.slice(-12);
  while (h.length && h[0].role !== 'user') h = h.slice(1);
  const first = [{ role: 'user', content: rules(mode) }, { role: 'assistant', content: mode === 'talk' ? JSON.stringify({ reply: OPEN.talk, fix: null }) : OPEN.ask }];
  return first.concat(h.map(m => ({ role: m.role, content: m.role === 'assistant' && mode === 'talk' ? JSON.stringify({ reply: m.text, fix: null }) : m.text })));
}

T.views.tutor = {
  render(main) {
    const saved = load() || {};
    const st = { mode: saved.mode === 'ask' ? 'ask' : 'talk', talk: Array.isArray(saved.talk) ? saved.talk : [], ask: Array.isArray(saved.ask) ? saved.ask : [] };
    let busy = false, box = null, log = null;
    draw();

    function draw() {
      main.innerHTML = T.hero({ kicker: 'Ask Claude · ' + T.modelName() + ' · low effort', title: '→ Спросите<br>Claude', claim: 'Свободный разговор по-английски или вопрос о языке. Каждое сообщение — один запрос из дневного лимита.', pic: pic(T.aiLeft(), T.aiLimit()) }) +
        '<div class="row" style="justify-content:space-between;margin-bottom:16px"><div class="seg" id="mode"><button type="button" data-m="talk" aria-pressed="' + (st.mode === 'talk') + '">Разговор по-английски</button><button type="button" data-m="ask" aria-pressed="' + (st.mode === 'ask') + '">Вопрос о языке</button></div><span class="tag r" id="left"></span></div>' +
        '<div class="chat" id="log" aria-live="polite"></div><div class="chips" id="starters" style="margin:0 0 14px"></div><div class="stage r" id="inp"></div>' +
        '<div class="row" style="justify-content:space-between"><button class="btn ghost sm" id="clear" type="button">Новый разговор</button><span class="hint">Лимит обновляется в полночь. Модель и лимит меняются в Preferences.</span></div>';
      log = $('#log', main);
      $('#mode', main).addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b || busy) return; st.mode = b.dataset.m; keep(st); draw(); });
      $('#clear', main).addEventListener('click', () => { if (busy) return; st[st.mode] = []; keep(st); draw(); });
      them(OPEN[st.mode], st.mode === 'talk');
      st[st.mode].forEach(m => { if (m.role === 'user') { const el = me(m.text); if (m.fix) el.after(fixEl(m.fix)); } else them(m.text, st.mode === 'talk'); });
      const sEl = $('#starters', main);
      if (!st[st.mode].length) {
        sEl.innerHTML = STARTERS[st.mode].map((s, i) => '<button type="button" class="chip" data-s="' + i + '">' + esc(s) + '</button>').join('');
        sEl.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) send(STARTERS[st.mode][+b.dataset.s]); });
      }
      const inp = $('#inp', main);
      box = T.answerBox(inp, { placeholder: st.mode === 'talk' ? 'Write or say something in English' : 'Ваш вопрос (можно по-русски)', onEnter: () => send(), autofocus: false });
      const r = document.createElement('div'); r.className = 'row'; r.style.marginTop = '10px';
      r.innerHTML = '<button class="btn red" type="button" id="send">Отправить</button>'; inp.appendChild(r);
      $('#send', inp).addEventListener('click', () => send());
      updLeft();
      if (!T.aiReady() && T.aiBlock() !== 'unavailable') inp.insertAdjacentHTML('beforebegin', '<div class="note ' + (T.aiBlock() === 'no_key' ? 'b' : 'r') + '">' + esc(T.aiBlockMsg()) + (T.claudeLinks() ? '<div class="row" style="margin-top:8px">' + T.claudeLinks() + '</div>' : '') + '</div>');
    }
    function updLeft() {
      const l = $('#left', main); if (l) l.textContent = 'Осталось сегодня: ' + T.aiLeft() + ' из ' + T.aiLimit();
      const pc = $('.hero .pic', main); if (pc) pc.innerHTML = pic(T.aiLeft(), T.aiLimit());
    }
    function them(text, speakable) {
      const d = document.createElement('div'); d.className = 'msg them';
      const p = document.createElement('p'); p.style.margin = '0'; p.style.whiteSpace = 'pre-wrap'; p.textContent = text; d.appendChild(p);
      if (speakable && T.canSpeak()) d.insertAdjacentHTML('beforeend', '<div style="margin-top:6px">' + T.sayBtn(text, '') + '</div>');
      log.appendChild(d); return { el: d, p };
    }
    function me(text) {
      const d = document.createElement('div'); d.className = 'msg me';
      const p = document.createElement('p'); p.style.margin = '0'; p.style.whiteSpace = 'pre-wrap'; p.textContent = text; d.appendChild(p);
      log.appendChild(d); d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return d;
    }
    function fixEl(fix) {
      const f = document.createElement('div'); f.className = 'fix';
      f.innerHTML = '✎ <del>' + esc(fix.original) + '</del> → <ins>' + esc(fix.corrected) + '</ins>' + (fix.note ? '<br><span class="small">' + esc(fix.note) + '</span>' : '');
      return f;
    }
    async function send(preset) {
      if (busy) return;
      if (box) await box.stop();
      const text = String(preset || (box && box.text) || '').trim();
      if (!text) { if (box) box.focus(); return; }
      if (!T.aiReady()) { T.toast(T.aiBlockMsg(), 4500); return; }
      busy = true; if (box && !preset) box.text = '';
      const mode = st.mode, hist = st[mode];
      const myEl = me(text); hist.push({ role: 'user', text });
      const sEl = $('#starters', main); if (sEl) sEl.innerHTML = '';
      const msgs = build(mode, hist);
      abort = new AbortController();
      let wait = null, out = null;
      try {
        if (mode === 'talk') {
          wait = document.createElement('div'); wait.className = 'msg them'; wait.innerHTML = T.thinking('…'); log.appendChild(wait);
          const j = await T.ask(msgs, { tier: 'quick', cache: false, signal: abort.signal }) || {};
          const reply = String(j.reply || '').slice(0, 1500);
          if (!reply) throw { code: 'invalid_json' };
          const fix = j.fix && j.fix.original && j.fix.corrected && !T.check(j.fix.original, [j.fix.corrected]).ok ? { original: String(j.fix.original).slice(0, 300), corrected: String(j.fix.corrected).slice(0, 300), note: String(j.fix.note || '').slice(0, 300) } : null;
          wait.remove(); wait = null;
          if (fix) { hist[hist.length - 1].fix = fix; myEl.after(fixEl(fix)); T.addMistake(fix.original, fix.corrected, fix.note, 'conversation', 'Ask Claude'); }
          hist.push({ role: 'assistant', text: reply });
          const t = them(reply, true); t.el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          if (T.set().autoSpeak) T.speak(reply);
        } else {
          out = them('…', false);
          const reply = await T.ask(msgs, { tier: 'quick', cache: false, signal: abort.signal, text: true, onText: x => { if (x && x.text) out.p.textContent = x.text; } });
          out.p.textContent = String(reply || '').slice(0, 4000);
          if (!String(reply || '').trim()) throw { code: 'empty_completion' };
          hist.push({ role: 'assistant', text: String(reply).slice(0, 4000) });
          out.el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
        T.log('tutor'); keep(st);
      } catch (e) {
        if (wait) wait.remove(); if (out) out.el.remove();
        myEl.remove(); hist.pop(); if (box && !preset) box.text = text;
        if (!(e && (e.code === 'cancelled' || e.name === 'AbortError'))) T.toast(T.aiError(e), 4500);
      } finally { busy = false; abort = null; updLeft(); }
    }
  },
  leave() { if (abort) abort.abort(); }
};
})();
