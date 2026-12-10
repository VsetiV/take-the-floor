/* Installed app outside Claude: offline service worker, install prompt (Edge / Chrome on Windows),
   home-screen hints for iPhone, persistent storage, progress files. Inside Claude it stays idle. */
(function () {
'use strict';
const T = window.TTF;
const ua = navigator.userAgent || '';
const P = T.pwa = {
  ios: /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  standalone: !!((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true),
  canPrompt: false, installed: false, web: !T.inClaude && !!document.querySelector('link[rel="manifest"]')
};
P.windows = /windows/i.test(ua);
P.edge = /edg\//i.test(ua);
let deferred = null;

if (!T.inClaude) {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; P.canPrompt = true; T.emit('pwa'); });
  window.addEventListener('appinstalled', () => { deferred = null; P.canPrompt = false; P.installed = true; T.emit('pwa'); T.toast && T.toast('Приложение установлено'); });
  if (window.matchMedia) { try { matchMedia('(display-mode: standalone)').addEventListener('change', e => { P.standalone = e.matches; T.emit('pwa'); }); } catch (e) { /* old Safari */ } }
  if (P.web && 'serviceWorker' in navigator && window.isSecureContext) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(reg => {
      /* look for a new version whenever the app comes back to the foreground */
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => { /* offline mode unavailable */ });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) return;
      T.toast && T.toast('Загружена новая версия приложения. Она откроется при следующем запуске.', 5000);
    });
  }
  /* ask the browser not to clear the progress stored on this device */
  if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist().catch(() => {}); } catch (e) { /* none */ } }
}

P.prompt = async function () {
  if (!deferred) return false;
  const d = deferred; deferred = null; P.canPrompt = false;
  try { d.prompt(); const r = await d.userChoice; T.emit('pwa'); return !!(r && r.outcome === 'accepted'); } catch (e) { T.emit('pwa'); return false; }
};

/* how to install on this device, in plain steps */
P.howTo = function () {
  if (P.ios) return 'Откройте этот адрес в <b>Safari</b> → <b>⋯</b> справа от адресной строки → <b>«Поделиться»</b> → прокрутите вниз → <b>«На экран „Домой“»</b> → переключатель <b>«Открыть как веб-приложение»</b> (Open as Web App) должен быть включён → <b>«Добавить»</b>. Значок Take the Floor появится на экране «Домой», и приложение будет открываться в своём окне, без браузера. Дальше заходите только через значок: у него своё хранилище, отдельное от Safari.';
  if (P.edge) return 'В Microsoft Edge: меню <b>⋯</b> → <b>«Приложения»</b> → <b>«Установить это приложение»</b> (или значок установки в адресной строке). Take the Floor появится в меню «Пуск», его можно закрепить на панели задач.';
  if (/chrome/i.test(ua)) return 'В Chrome: значок установки в правой части адресной строки или меню <b>⋮</b> → <b>«Трансляция, сохранение и отправка»</b> → <b>«Установить страницу как приложение»</b>.';
  return 'Откройте этот адрес в Microsoft Edge или Google Chrome (на iPhone — в Safari) и установите страницу как приложение.';
};

/* progress as a file: share sheet on iPhone (AirDrop, Files, Telegram), download on the computer */
T.saveProgressFile = async function () {
  const name = 'take-the-floor-' + T.today() + '.json';
  const blob = new Blob([T.exportData()], { type: 'application/json' });
  try {
    const file = new File([blob], name, { type: 'application/json' });
    if (P.ios && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Take the Floor: прогресс' }); return true; }
  } catch (e) { if (e && e.name === 'AbortError') return false; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return true;
};
T.pickProgressFile = function (onText) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json,.txt'; inp.style.display = 'none';
  inp.addEventListener('change', () => { const f = inp.files && inp.files[0]; inp.remove(); if (!f) return; f.text().then(onText, () => T.toast('Не удалось прочитать файл.')); });
  document.body.appendChild(inp); inp.click();
};
})();
