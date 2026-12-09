import { app } from '../state.js';
import { el } from './modals.js';
import { onTab, showTab, currentTab } from './nav.js';
import { deckItems, isItemUnlocked, lockedObjects, buyMystery, looksOfKind, setActiveDeck, equipLook } from '../shop.js';
import { deckProgress, newItemIds, markSeen } from '../collection.js';
import { resolveLook, applyLook } from '../looks.js';
import { openPurchase, openUnlocked } from './unlock-modals.js';
import { createRng } from '../engine/rng.js';
import { PRICES } from '../config.js';
import { renderTabs, priceTag, itemCell } from './widgets.js';

const TABS = [{ id: 'decks', label: 'Decks' }, { id: 'collection', label: 'Collection' }, { id: 'looks', label: 'Looks' }];
let tab = 'decks';
let collectionDeck = null;
let newSnapshot = new Set();          // NEW dots for this visit

const screen = () => document.querySelector('[data-screen="customize"]');
const active = () => currentTab() === 'customize';
const owned = () => app.decks.filter((d) => app.store.get().unlockedDecks.includes(d.id));

export function goCustomize(which = 'decks') { tab = which; showTab('customize'); render(); }

function decksView(host) {
  const save = app.store.get();
  owned().forEach((d) => {
    const p = deckProgress(save, app.items, d.id);
    const c = el('button', `deck-card pick${d.id === save.activeDeck ? ' on' : ''}`);
    c.style.setProperty('--accent', d.accent);
    const head = el('div', 'dc-head'); head.append(el('b', 'outlined', d.name), el('span', 'owned-tag', d.id === save.activeDeck ? 'Active' : 'Tap to equip'));
    const samples = el('div', 'dc-samples');
    deckItems(app.items, d.id).filter((i) => isItemUnlocked(save, i.id)).slice(0, 6).forEach((i) => samples.append(el('span', '', i.emoji)));
    c.append(head, samples, el('p', 'hint', `${p.have} / ${p.total} objects`));
    c.addEventListener('pointerdown', () => app.store.update((s) => { setActiveDeck(s, d.id); }));
    host.append(c);
  });
  host.append(el('p', 'hint bubble', 'Buy more decks in the Shop. The active deck is used by every mode.'));
}

function collectionView(host) {
  const save = app.store.get();
  if (!owned().some((d) => d.id === collectionDeck)) collectionDeck = save.activeDeck;
  const chips = el('div', 'deck-chips');
  owned().forEach((d) => {
    const p = deckProgress(save, app.items, d.id);
    const chip = el('button', `chip-tab${d.id === collectionDeck ? ' sel' : ''}`);
    chip.append(el('b', '', d.name), el('span', '', `${p.have} / ${p.total}`));
    const bar = el('i', 'bar'); const fill = el('i', 'fill'); fill.style.width = `${(p.have / p.total) * 100}%`; bar.append(fill);
    chip.append(bar);
    chip.addEventListener('pointerdown', () => { collectionDeck = d.id; render(); });
    chips.append(chip);
  });
  const grid = el('div', 'item-grid');
  deckItems(app.items, collectionDeck).forEach((i) => {
    const unlocked = isItemUnlocked(save, i.id);
    grid.append(itemCell(i, { locked: !unlocked, isNew: newSnapshot.has(i.id), onTap: unlocked ? undefined : () => openPurchase(i) }));
  });
  const activeLocked = lockedObjects(save, app.items).filter((i) => i.deck === save.activeDeck).length;
  const mystery = el('button', 'btn3d mystery-btn');
  mystery.append(el('span', '', '🎁 Mystery Object  '), priceTag(PRICES.mystery));
  mystery.disabled = !activeLocked || save.coins < PRICES.mystery;
  mystery.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (mystery.disabled) return;
    let got = null;
    app.store.update((d) => { got = buyMystery(d, app.items, createRng()); });
    if (got) openUnlocked({ kind: 'object', item: got });
  });
  host.append(mystery, chips, grid);
}

function looksView(host) {
  const save = app.store.get();
  const deck = app.decks.find((d) => d.id === save.activeDeck);
  const prev = el('div', 'look-live');
  applyLook(prev, resolveLook(save, deck));
  prev.append(el('div', 'look-card'));
  host.append(prev);
  for (const [kind, title] of [['rim', 'Card color'], ['bg', 'Table background']]) {
    host.append(el('h3', 'outlined sect', title));
    const grid = el('div', 'look-grid');
    looksOfKind(kind).filter((l) => save.looks.owned.includes(l.id)).forEach((l) => {
      const cell = el('button', `look-cell${save.looks.equipped[kind] === l.id ? ' on' : ''}`);
      const p = el('div', `look-prev ${kind}`);
      if (kind === 'rim') p.style.background = l.color; else p.style.background = `linear-gradient(${l.top}, ${l.bottom})`;
      cell.append(p, el('span', 'look-name', l.name));
      cell.addEventListener('pointerdown', () => app.store.update((s) => { equipLook(s, l); }));
      grid.append(cell);
    });
    host.append(grid);
  }
  host.append(el('p', 'hint bubble', 'Buy more looks in the Shop.'));
}

export function render() {
  const root = screen();
  root.querySelector('.tabs-slot').replaceChildren(renderTabs(TABS, tab, (id) => { tab = id; render(); }));
  const host = root.querySelector('.scroll');
  const keep = host.scrollTop;
  host.replaceChildren();
  if (tab === 'decks') decksView(host);
  else if (tab === 'collection') collectionView(host);
  else looksView(host);
  host.scrollTop = keep;
}

export function initCustomize() {
  onTab((t) => {
    if (t !== 'customize') return;
    // NEW dots show for what was unlocked since the last visit, then count as seen.
    newSnapshot = new Set(newItemIds(app.store.get(), app.items));
    if (newSnapshot.size) app.store.update((s) => { markSeen(s, app.items); });
    render();
  });
  app.store.subscribe(() => { if (active()) render(); });
  render();
}
