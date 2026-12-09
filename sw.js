/* Spot On service worker (MDD section 14).
 * - Precaches the app shell (HTML, CSS, JS, data, font, icons) so the game installs and plays offline.
 * - Deck art under assets/items/ is cached the first time it is used.
 * - Bump VERSION on every release: old caches are deleted on activate.
 *   `node tools/make-precache.mjs --bump` bumps it and refreshes the list below. */
const VERSION = 41;
const CACHE = `spot-on-v${VERSION}`;

// PRECACHE-START
const PRECACHE = [
  './',
  './assets/fonts/LilitaOne-Regular.ttf',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/favicon-32.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/ui/title.png',
  './css/base.css',
  './css/game.css',
  './css/screens.css',
  './css/ui.css',
  './data/decks.json',
  './data/items.json',
  './game.html',
  './index.html',
  './js/art/svg-art.js',
  './js/audio.js',
  './js/collection.js',
  './js/config.js',
  './js/economy.js',
  './js/engine/dealer.js',
  './js/engine/deck.js',
  './js/engine/layout.js',
  './js/engine/rng.js',
  './js/feedback.js',
  './js/game/card-view.js',
  './js/game/effects.js',
  './js/game/hud.js',
  './js/game/play.js',
  './js/game/results.js',
  './js/game/solo-rules.js',
  './js/game/solo.js',
  './js/game/survivor-rules.js',
  './js/game/survivor.js',
  './js/game/testpage.js',
  './js/game/versus-rules.js',
  './js/game/versus.js',
  './js/haptics.js',
  './js/leaderboard.js',
  './js/looks.js',
  './js/main.js',
  './js/pwa.js',
  './js/save.js',
  './js/shop.js',
  './js/state.js',
  './js/ui/customize-ui.js',
  './js/ui/modals.js',
  './js/ui/nav.js',
  './js/ui/scale.js',
  './js/ui/screens.js',
  './js/ui/shop-ui.js',
  './js/ui/unlock-modals.js',
  './js/ui/widgets.js',
  './manifest.webmanifest',
  './test.html',
];
// PRECACHE-END

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));   // new versions wait until the page asks (update banner)
});

self.addEventListener('message', (event) => { if (event.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('spot-on-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });      // game.html?mode=solo -> game.html
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok && url.pathname.includes('/assets/items/')) cache.put(req, res.clone());   // art on first use
      return res;
    } catch (err) {
      if (req.mode === 'navigate') {
        const home = await cache.match('./index.html');
        if (home) return home;
      }
      throw err;
    }
  })());
});
