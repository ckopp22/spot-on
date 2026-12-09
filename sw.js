/* Spot On service worker (MDD section 14).
 * - Precaches the app shell (HTML, CSS, JS, data, font, icons) so the game installs and plays offline.
 * - Deck art under assets/items/ is cached the first time it is used.
 * - Bump VERSION on every release: old caches are deleted on activate.
 *   `node tools/make-precache.mjs --bump` bumps it and refreshes the list below. */
const VERSION = 45;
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
  './assets/items/original/original-acorn.webp',
  './assets/items/original/original-alarm-clock.webp',
  './assets/items/original/original-anchor.webp',
  './assets/items/original/original-apple.webp',
  './assets/items/original/original-banana.webp',
  './assets/items/original/original-bee.webp',
  './assets/items/original/original-bicycle.webp',
  './assets/items/original/original-binoculars.webp',
  './assets/items/original/original-birthday-cake.webp',
  './assets/items/original/original-butterfly.webp',
  './assets/items/original/original-cactus.webp',
  './assets/items/original/original-campfire.webp',
  './assets/items/original/original-carrot.webp',
  './assets/items/original/original-cat.webp',
  './assets/items/original/original-chameleon.webp',
  './assets/items/original/original-cheese.webp',
  './assets/items/original/original-chef-hat.webp',
  './assets/items/original/original-compass.webp',
  './assets/items/original/original-crown.webp',
  './assets/items/original/original-diamond.webp',
  './assets/items/original/original-dog.webp',
  './assets/items/original/original-dolphin.webp',
  './assets/items/original/original-fire-truck.webp',
  './assets/items/original/original-football.webp',
  './assets/items/original/original-frog.webp',
  './assets/items/original/original-gift.webp',
  './assets/items/original/original-gold-medal.webp',
  './assets/items/original/original-golden-key.webp',
  './assets/items/original/original-guitar.webp',
  './assets/items/original/original-hamburger.webp',
  './assets/items/original/original-heart.webp',
  './assets/items/original/original-helicopter.webp',
  './assets/items/original/original-high-heel.webp',
  './assets/items/original/original-horseshoe.webp',
  './assets/items/original/original-hot-air-balloon.webp',
  './assets/items/original/original-hourglass.webp',
  './assets/items/original/original-ice-cream-cone.webp',
  './assets/items/original/original-kite.webp',
  './assets/items/original/original-ladybug.webp',
  './assets/items/original/original-light-bulb.webp',
  './assets/items/original/original-lighthouse.webp',
  './assets/items/original/original-lightning-bolt.webp',
  './assets/items/original/original-magic-wand.webp',
  './assets/items/original/original-magnifying-glass.webp',
  './assets/items/original/original-microphone.webp',
  './assets/items/original/original-mushroom.webp',
  './assets/items/original/original-owl.webp',
  './assets/items/original/original-paint-palette.webp',
  './assets/items/original/original-panda.webp',
  './assets/items/original/original-penguin.webp',
  './assets/items/original/original-pineapple.webp',
  './assets/items/original/original-pirate-hat.webp',
  './assets/items/original/original-pizza-slice.webp',
  './assets/items/original/original-pocket-watch.webp',
  './assets/items/original/original-pretzel.webp',
  './assets/items/original/original-rainbow.webp',
  './assets/items/original/original-red-balloon.webp',
  './assets/items/original/original-red-car.webp',
  './assets/items/original/original-rocket.webp',
  './assets/items/original/original-rubber-duck.webp',
  './assets/items/original/original-sailboat.webp',
  './assets/items/original/original-saxophone.webp',
  './assets/items/original/original-skull-and-crossbones.webp',
  './assets/items/original/original-soccer-ball.webp',
  './assets/items/original/original-spider.webp',
  './assets/items/original/original-steam-train.webp',
  './assets/items/original/original-strawberry.webp',
  './assets/items/original/original-sunglasses.webp',
  './assets/items/original/original-target.webp',
  './assets/items/original/original-teapot.webp',
  './assets/items/original/original-teddy-bear.webp',
  './assets/items/original/original-telescope.webp',
  './assets/items/original/original-treasure-chest.webp',
  './assets/items/original/original-tree.webp',
  './assets/items/original/original-turtle.webp',
  './assets/items/original/original-umbrella.webp',
  './assets/items/original/original-watering-can.webp',
  './assets/items/original/original-watermelon.webp',
  './assets/items/original/original-whale.webp',
  './assets/items/original/original-windmill.webp',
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
