import { UI } from '../config.js';
import { app } from '../state.js';
import { showTab } from './nav.js';
import { openSettings } from './modals.js';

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
  $('best-survivor').textContent = d.bests.survivor?.[d.activeDeck] ?? 0;
}

export function initHome() {
  $('free-tag').textContent = UI.freeTag;
  $('btn-settings').addEventListener('pointerdown', (e) => { e.preventDefault(); openSettings(); });
  $('btn-plus').addEventListener('pointerdown', (e) => { e.preventDefault(); showTab('shop'); });
  $('deck-chip').addEventListener('pointerdown', () => showTab('customize'));
  $('btn-solo-board').addEventListener('pointerdown', () => showTab('leaderboard'));
  // Solo and Survivor are playable; 1v1 (Milestone 4) opens the card-engine test page for now.
  document.querySelectorAll('.btn-play').forEach((b) =>
    b.addEventListener('pointerdown', () => {
      app.store.flush();
      location.href = b.dataset.mode === 'versus' ? './test.html?mode=versus' : `./game.html?mode=${b.dataset.mode}`;
    }));
  app.store.subscribe(renderHome);
  renderHome();
}
