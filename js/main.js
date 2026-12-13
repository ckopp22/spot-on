import { INTRO } from './config.js';
import { initScale } from './ui/scale.js';
import { initState, app } from './state.js';
import { initNav } from './ui/nav.js';
import { initHome, toast } from './ui/screens.js';
import { initFeedback } from './feedback.js';
import { registerServiceWorker } from './pwa.js';

initScale();
registerServiceWorker({ banner: true });
await initState();
initFeedback(app.store);
initHome();
initNav();
if (app.store.notice) toast(app.store.notice);

const splash = document.getElementById('splash');
if (splash) {
  sessionStorage.setItem('spot-splash', '1');
  setTimeout(() => {
    splash.classList.add('out');
    setTimeout(() => splash.remove(), INTRO.fadeMs);
  }, INTRO.ms);
}
