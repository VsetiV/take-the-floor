/* Boot: theme, shell, capabilities, sync, app icon in the installed desktop window. */
(function () {
'use strict';
const T = window.TTF;
T.bootAt = Date.now();
T.applyTheme();
T.shell();
T.initCaps();
T.sync.start();

let firstSync = true;
T.on('sync', () => {
  if (T.sync.state !== 'on' || !firstSync) return;
  firstSync = false; T.applyTheme();
  const h = (location.hash || '').replace(/^#/, '');
  if (['', 'today', 'progress', 'prefs', 'phrasebook', 'grammar', 'review'].indexOf(h) >= 0 && !document.querySelector('.modal')) {
    const a = document.activeElement;
    if (!a || !a.matches || !a.matches('textarea,input')) T.rerender();
  }
});
T.on('cap', n => {
  if (n === 'sample') { const h = (location.hash || '').replace(/^#/, ''); if (h === '' || h === 'today') T.rerender(); }
  if (n !== 'desktop') return;
  const d = T.cap.desktop;
  try { if (d && d.app && d.app.dock && typeof d.app.dock.setIcon === 'function') d.app.dock.setIcon(iconPNG()); } catch (e) { /* not in the installed window */ }
});
function iconPNG() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#EFE7D6'; x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#1E4FA3'; x.fillRect(26, 0, 44, 154);
  x.fillStyle = '#E9B32A'; x.fillRect(0, 192, 115, 64);
  x.fillStyle = '#C8352A'; x.beginPath(); x.arc(166, 154, 77, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#151413'; x.fillRect(90, 32, 141, 19);
  return c.toDataURL('image/png');
}
})();
