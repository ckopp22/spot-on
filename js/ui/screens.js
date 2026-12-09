import { UI } from '../config.js';
import { app } from '../state.js';
import { showTab, onTab } from './nav.js';
import { openSettings, openFreeReward } from './modals.js';
import { freeStatus, formatCountdown } from '../economy.js';
import { goShop, initShop } from './shop-ui.js';
import { goCustomize, initCustomize } from './customize-ui.js';
import { goLeaderboard, initLeaderboard } from './leaderboard-ui.js';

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
  $('coin-count').textContent = d.coins;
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
  onTab((tab) => { $('btn-settings').hidden = tab !== 'home'; });
  setInterval(renderFreeTag, 1000);
  $('btn-settings').addEventListener('pointerdown', (e) => { e.preventDefault(); openSettings(); });
  $('btn-plus').addEventListener('pointerdown', (e) => { e.preventDefault(); goShop('coins'); });
  $('deck-chip').addEventListener('pointerdown', () => goCustomize('decks'));
  $('btn-solo-board').addEventListener('pointerdown', () => goLeaderboard('solo'));
  document.querySelectorAll('.btn-play').forEach((b) =>
    b.addEventListener('pointerdown', () => {
      app.store.flush();
      location.href = `./game.html?mode=${b.dataset.mode}`;
    }));
  app.store.subscribe(renderHome);
  renderHome();
  initShop();
  initCustomize();
  initLeaderboard();
}
