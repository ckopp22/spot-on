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

// TEST ONLY: +100 coins button, top left. Remove before release.
const testBtn = document.createElement('button');
testBtn.textContent = '+100 coins';
testBtn.style.cssText = 'position:fixed;left:6px;top:calc(74px + env(safe-area-inset-top));z-index:9999;padding:6px 10px;font:700 12px system-ui;border:2px solid #fff;border-radius:10px;background:#e8453c;color:#fff;';
testBtn.addEventListener('click', () => app.store.update((d) => { d.coins += 100; }));
document.body.append(testBtn);
