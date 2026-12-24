/* Writing with feedback; conversation partner: a role-play in the app, a request for Claude's voice mode, a look at a transcript. */
(function () {
'use strict';
const T = window.TTF, esc = T.esc, $ = T.$;
const dkey = id => 'take-the-floor.draft.' + id;
const getDraft = id => { try { return localStorage.getItem(dkey(id)) || ''; } catch (e) { return ''; } };
const setDraft = (id, v) => { try { if (v) localStorage.setItem(dkey(id), v); else localStorage.removeItem(dkey(id)); } catch (e) { /* private mode */ } };
const LINK_CATS = ['st', 'cc', 'ce', 'ev', 'hd', 'cn'];
const keepFb = (a, fb) => { a.level = fb.level; a.scores = fb.scores; a.fb = fb; T.touch('attempts', a.id); };

/* ================= Writing ================= */
const TABS = [['para', 'paragraph'], ['essay', 'essay'], ['free', 'own text']];
const writeHome = (main, tab) => T.taskHome(main, {
  title: 'writing', tabs: TABS, tab: tab || 'para', plain: ['free'],
  panes: { free(pane, play) {
    pane.innerHTML = '<label class="lab" for="ft">about the text</label><input type="text" id="ft" placeholder="e.g. email to my professor"><div class="row"><button class="btn" id="go" type="button">open editor</button></div>';
    $('#go', pane).addEventListener('click', () => play({ id: 'free', kind: 'free', prompt: $('#ft', pane).value.trim() || 'Free writing: improve this text.', words: [0, 0] }));
  } },
  items(tab, dom) {
    const tries = {}; T.attemptsList('write').forEach(a => { tries[a.task] = (tries[a.task] || 0) + 1; });
    return { list: T.byDomain(T.writing.filter(w => w.kind === tab), dom), look: w => esc(w.prompt), done: w => tries[w.id], mark: w => getDraft(w.id) ? 'draft' : tries[w.id] ? tries[w.id] + '×' : '', first: w => getDraft(w.id) };
  },
  play: (host, w, back) => editor(host, w, back)
});

/* the question and the field share one sheet; the check is the next one, and a rewrite comes back to the field with what to fix */
function editor(main, task, back, text, version, fixes) {
  version = version || 1; fixes = (fixes || []).filter(e => e && e.wrong);
  const [min, max] = task.words, head = T.runOn(main, 'writing', back), stage = head.stage;
  /* emails and everyday paragraphs get message and conversation phrases instead of academic linkers */
  const links = (task.g ? ['tl', 'ex', 'fi', 'cc', 'ce', 'cn'] : LINK_CATS).flatMap(c => T.shuffle((T.phrases || []).filter(p => p[1] === c)).slice(0, 2));
  head.at(version > 1 ? 'version ' + version : 'write', version > 1 ? .5 : 0);
  const sheet = T.swap(stage, '<div class="stage task wr"><p class="kicker">' + ({ para: 'paragraph', essay: 'essay', free: 'own text' }[task.kind]) + (min ? ' · ' + min + '–' + max + ' words' : '') + '</p>' + T.prompt(task.prompt) +
    (fixes.length ? '<div id="fixes">' + fixes.map((e, i) => '<div class="edit" data-fi="' + i + '"><div class="w"><span class="fxst" aria-hidden="true">○</span> <mark>' + esc(e.wrong) + '</mark><span class="fx" hidden> <ins>' + esc(e.right) + '</ins></span></div><div class="why">' + esc(e.why || '') + '</div><button class="lnk" type="button" data-show>show</button></div>').join('') + '</div>' : '') +
    '<textarea id="tx" placeholder="write here in english…" aria-label="Your text" spellcheck="false"></textarea><p class="count" id="wc" role="status"></p>' +
    '<div class="chips line" id="links" role="group" aria-label="Phrases that link ideas">' + links.map((p, i) => '<button type="button" class="chip" data-h="' + i + '" title="' + esc(p[3]) + '">' + esc(p[2]) + '</button>').join('') + '</div>' +
    '<div class="row" id="acts"><button class="btn" id="chk" type="button">check</button></div></div>');
  const ta = $('#tx', sheet), wc = $('#wc', sheet), fx = $('#fixes', sheet); let timer = null;
  ta.value = text || getDraft(task.id);
  const count = () => {
    const n = T.words(ta.value), gone = ' ' + T.canon(ta.value) + ' ';
    wc.textContent = (n || !min ? T.count(n, 'word') : '') + (min && n && n < min ? ', ' + (min - n) + ' more' : max && n > max ? ', ' + (n - max) + ' over' : ''); wc.classList.toggle('ok', !!min && n >= min && n <= max);
    /* what to fix is ticked off as soon as the wrong words are gone */
    if (fx) fixes.forEach((e, i) => { const row = fx.children[i], ok = !gone.includes(' ' + T.canon(e.wrong) + ' '); row.classList.toggle('done', ok); $('.fxst', row).textContent = ok ? '✓' : '○'; });
  };
  const changed = () => { count(); clearTimeout(timer); timer = setTimeout(() => setDraft(task.id, ta.value), 600); };
  count(); ta.addEventListener('input', changed);
  if (fx) fx.addEventListener('click', e => { const b = e.target.closest('[data-show]'); if (!b) return; $('.fx', b.parentNode).hidden = false; b.remove(); });
  $('#links', sheet).addEventListener('mousedown', e => e.preventDefault()); /* the field keeps the focus, the keyboard stays */
  $('#links', sheet).addEventListener('click', e => {
    const b = e.target.closest('[data-h]'); if (!b) return;
    const ph = String(links[+b.dataset.h][2]).replace(/\s*(\.\.\.|…)?\s*$/, ' ').replace(/\.\.\.|…/g, '___'), at = ta.selectionStart || ta.value.length, pre = ta.value.slice(0, at), put = pre + (pre && !/\s$/.test(pre) ? ' ' : '') + ph;
    ta.value = put + ta.value.slice(ta.selectionEnd || at); ta.focus(); ta.setSelectionRange(put.length, put.length); changed();
  });
  let done = false;
  $('#chk', sheet).addEventListener('click', () => {
    const own = ta.value.trim(), words = T.words(own); if (done) return;
    if (words < 15) { T.toast('Write 2–3 sentences.'); return; }
    done = true; clearTimeout(timer); setDraft(task.id, ta.value);
    const a = T.addAttempt({ kind: 'write', sub: task.kind, task: task.id, title: String(task.prompt).slice(0, 160), text: own.slice(0, 8000), words, v: version }); let last = null;
    T.log('write'); T.log('wwords', words); head.at('feedback', version > 1 ? 1 : .5);
    const res = T.swap(stage, '<div class="stage task"><p class="kicker">' + esc(task.prompt) + '</p><div id="fb"></div>' + (task.model ? '<section><h2 class="disp">sample</h2><div class="better" lang="en">' + esc(task.model) + '</div></section>' : '') +
      '<div class="row" id="acts"><button class="btn" type="button" data-rw>rewrite</button></div><div class="row links"><button class="lnk" type="button" data-nw>' + esc(back.label) + '</button></div></div>');
    /* also when the check has failed: the text stays and can be rewritten */
    $('[data-rw]', res).addEventListener('click', () => editor(main, task, back, own, version + 1, last ? last.edits : []));
    $('[data-nw]', res).addEventListener('click', () => back.go());
    T.feedbackFlow($('#fb', res), { mode: 'write', task: task.prompt + (min ? ' (target length ' + min + '-' + max + ' words)' : ''), text: own, words }, { label: 'Checking…', hintFirst: true, onResult: fb => { setDraft(task.id, ''); last = fb; keepFb(a, fb); } });
    if (!T.aiReady()) setDraft(task.id, '');
  });
}
T.views.write = {
  render(main) {
    const it = T.takeIntent(), other = tab => ({ label: 'another topic', go: () => T.back(() => writeHome(main, tab)) });
    if (it.task && it.task.words) return editor(main, it.task, other('para'));
    if (it.kind) { const done = {}; T.attemptsList('write').forEach(a => { done[a.task] = 1; }); return editor(main, T.pickFresh(T.writing.filter(w => w.kind === it.kind), w => done[w.id]), other(it.kind)); }
    writeHome(main);
  }
};

/* ================= Conversation ================= */
function voicePrompt(sc) {
  return 'Let\'s practise spoken English in a role-play. You are ' + sc.role + '.\n' +
    'About me: I\'m a Russian-speaking university student of political science and international relations. My listening is about B2, but my speaking is about B1, and I want to speak more fluently.\n' +
    'Rules:\n- Stay in role and speak naturally but a little slowly, at B1-B2 level.\n- Keep each of your turns short (1-3 sentences) and usually end with a question, so that I do most of the talking.\n' +
    '- Don\'t correct me during the conversation, but remember my mistakes.\n- If I get stuck, give me a hint or a useful phrase.\n' +
    '- When I say "finish", step out of the role and give me: 1) my 5 most important mistakes with corrections; 2) 5 useful phrases I could have used; 3) one tip for next time.\n' +
    'Start now with: "' + sc.opener + '"';
}
function rules(sc) {
  return 'We are doing a spoken English role-play for practice. You are ' + sc.role + '.\n' +
    'I am a Russian-speaking university student of political science; my speaking level is about B1 and my listening is B2.\nRules for every reply:\n' +
    '- Stay in role. Use natural B1-B2 English. Keep it short: 1-3 sentences, and usually end with a question that keeps me talking.\n' +
    '- My messages may come from speech recognition: ignore punctuation and obvious recognition errors.\n' +
    '- If my last message has a real grammar or vocabulary mistake, put the single most useful correction in "fix"; otherwise set "fix" to null. Never mention corrections in "reply". Typos (a misspelling that is not another real word, like goverment or teh) are not mistakes: never use "fix" for them.\n' +
    '- Reply only with JSON: {"reply": "...", "fix": {"original": "my exact words", "corrected": "the corrected version", "note": "very short explanation in ' + T.explainLang() + '"} or null}\nStart the conversation.';
}

const roleplay = (main, sc, again, saved) => T.chat(main, {
  title: sc.title.toLowerCase(), about: sc.ru, opener: sc.opener, rules: rules(sc), topic: sc.title, goal: 10, again,
  saved, resume: s => ({ view: 'talk', intent: { scenario: sc.id, saved: s } }), defer: { id: 'talk:' + sc.id, view: 'talk', ref: { scenario: sc.id }, title: 'Conversation: ' + sc.title },
  review: () => ({ attempt: { sub: 'chat', task: sc.id, title: 'Conversation: ' + sc.title }, ask: { task: 'Role-play: ' + sc.title + ' (' + sc.ru + ')', extra: 'role-play: ' + sc.title } })
});
const talkHome = main => T.taskHome(main, {
  title: 'conversation', name: sc => sc.title.toLowerCase(),
  items: (tab, dom) => { const list = T.byDomain(T.scenarios, dom), last = list.find(x => x.id === T.set().talkLast) || list[T.todayNum() % (list.length || 1)]; return { list, look: s => '<b>' + esc(s.title) + '</b><br><span class="small muted">' + esc(s.ru) + '</span>', first: s => s === last }; },
  play(host, sc, back) { if (T.set().talkLast !== sc.id) T.saveSettings({ talkLast: sc.id }); this.cur = sc; roleplay(host, sc, () => back.go()); },
  /* outside the app: the same role-play in the voice mode of Claude, and what came out of it */
  extra(pane) {
    pane.insertAdjacentHTML('beforeend', '<details class="more"><summary>talk in another app</summary><p class="small muted">Скопируй задание, вставь его в голосовой режим Claude, а потом вставь сюда запись разговора.</p><div class="row"><button class="btn ghost" type="button" data-voice>copy the task</button></div>' +
      '<textarea id="trs" placeholder="paste the conversation here…" aria-label="Transcript"></textarea><div class="row"><button class="btn" id="an" type="button">analyse</button></div><div id="anres"></div></details>');
    let busy = false;
    $('[data-voice]', pane).addEventListener('click', () => T.copyText(voicePrompt(this.cur || T.scenarios[0])));
    $('#an', pane).addEventListener('click', () => {
      const text = $('#trs', pane).value.trim(), words = T.words(text); if (busy) return;
      if (words < 15) { T.toast('Paste a few lines.'); return; }
      busy = true; const a = T.addAttempt({ kind: 'talk', sub: 'voice', task: 'voice', title: 'Voice conversation', text: text.slice(0, 8000), words }); T.log('talk');
      T.feedbackFlow($('#anres', pane), { mode: 'talk', task: 'A conversation practice. The transcript may include the other speaker\'s turns (for example the AI\'s): analyse ONLY the learner\'s turns, and base "better" on the learner\'s turns only.', text, words, extra: 'voice conversation' }, { label: 'Checking…', onResult: fb => { keepFb(a, fb); busy = false; } });
    });
  }
});
T.views.talk = {
  render(main) { const it = T.takeIntent(), sc = it.scenario && (T.scenarios || []).find(x => x.id === it.scenario); if (sc) { const s = it.saved; delete it.saved; roleplay(main, sc, () => T.back(() => talkHome(main)), s); } else talkHome(main); },
  leave() { T.chatStop(); }
};
})();
