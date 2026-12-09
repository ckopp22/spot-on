// Registers the service worker (relative path, so it works under /spot-on/ on GitHub Pages).
// On localhost it is skipped so previews never serve stale cached files; add ?sw=1 to test offline locally.
export function registerServiceWorker({ banner = false } = {}) {
  if (!('serviceWorker' in navigator)) return;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if (local && !new URLSearchParams(location.search).has('sw')) return;
  navigator.serviceWorker.register('./sw.js').then((reg) => {
    if (!banner) return;
    const offer = (w) => { if (navigator.serviceWorker.controller) showUpdateBanner(w); };   // no banner on first install
    if (reg.waiting) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => { if (w.state === 'installed') offer(w); });
    });
    reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => { /* offline support is optional */ });
}

function showUpdateBanner(worker) {
  if (document.getElementById('update-banner')) return;
  const b = document.createElement('div');
  b.id = 'update-banner';
  b.innerHTML = '<span>New version available</span><button type="button">Update</button>';
  b.querySelector('button').addEventListener('click', () => {
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    worker.postMessage('SKIP_WAITING');
  });
  (document.getElementById('app') ?? document.body).append(b);
}
