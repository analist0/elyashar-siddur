/* Runs in <head> before anything paints: sets the reading form, placement and
   mode classes so the first frame already looks right, and registers the
   service worker for offline use. */
(() => {
  const d = document.documentElement;
  d.classList.add('nx');
  try {
    const prof = localStorage.getItem('activeHeichal') || 'main';
    const p = JSON.parse(localStorage.getItem((prof === 'main' ? '' : prof + '.') + 'nextPrefs') || '{}') || {};
    d.classList.add('form-' + (p.form || 'classic'));
    d.dataset.place = p.place || 'line';
    d.dataset.mode = p.mode || 'prayer';
  } catch { d.classList.add('form-classic'); }
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
