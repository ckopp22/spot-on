import { UI, SECRET } from '../config.js';
import { coinSplash } from './coin-splash.js';
import { applyLook, resolveLook } from '../looks.js';
import { app } from '../state.js';
import { showTab, onTab } from './nav.js';
import { openSettings, openFreeReward } from './modals.js';
import { freeStatus, formatCountdown } from '../economy.js';
import { initShop } from './shop-ui.js';
import { goCustomize, initCustomize } from './customize-ui.js';

let toastTimer;
export function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), UI.toastMs);
}

const $ = (id) => document.getElementById(id);

// Updates everything on screen that depends on the save.
export function renderHome() {
  const d = app.store.get();
  $('coin-count').textContent = d.coins.toLocaleString('en-US');
  applyLook($('app'), resolveLook(d, app.decks.find((x) => x.id === d.activeDeck)));   // menu follows the equipped table background
  $('deck-name').textContent = app.decks.find((x) => x.id === d.activeDeck)?.name ?? 'Classic';
  renderFreeTag();
  $('best-survivor').textContent = d.bests.survivor?.[d.activeDeck] ?? 0;
}

// Free tag: "Free" when claimable, otherwise the countdown.
function renderFreeTag() {
  const st = freeStatus(app.store.get(), Date.now());
  $('free-tag').textContent = st.available ? UI.freeTag : formatCountdown(st.remainingMs);
  $('free-tag').classList.toggle('wait', !st.available);
}

export function initHome() {
  $('free-tag').addEventListener('pointerdown', (e) => { e.preventDefault(); openFreeReward(); });
  let taps = 0, lastTap = 0;   // secret: tap the title SECRET.taps times in a row for free coins
  document.querySelector('.logo-title').addEventListener('pointerdown', () => {
    const now = Date.now();
    taps = now - lastTap > SECRET.gapMs ? 1 : taps + 1; lastTap = now;
    if (taps >= SECRET.taps) { taps = 0; app.store.update((d) => { d.coins += SECRET.coins; }); toast(`+${SECRET.coins} coins`); coinSplash(); }
  });
  onTab((tab) => { $('btn-settings').hidden = tab !== 'home'; });
  setInterval(renderFreeTag, 1000);
  $('btn-settings').addEventListener('pointerdown', (e) => { e.preventDefault(); openSettings(); });
  $('deck-chip').addEventListener('pointerdown', () => goCustomize('decks'));
  document.querySelectorAll('.mode-panel[data-mode]').forEach((b) =>
    b.addEventListener('pointerdown', () => {
      app.store.flush();
      location.href = `./game.html?mode=${b.dataset.mode}`;
    }));
  app.store.subscribe(renderHome);
  renderHome();
  initShop();
  initCustomize();
}
