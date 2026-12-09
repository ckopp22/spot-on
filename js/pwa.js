// Registers the service worker (relative path, so it works under /spot-on/ on GitHub Pages).
// On localhost it is skipped so previews never serve stale cached files; add ?sw=1 to test offline locally.
export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if (local && !new URLSearchParams(location.search).has('sw')) return;
  navigator.serviceWorker.register('./sw.js').catch(() => { /* offline support is optional */ });
}
