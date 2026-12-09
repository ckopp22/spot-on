import { PRICES } from '../config.js';
import { app } from '../state.js';
import { el } from './modals.js';
import { onTab, showTab, currentTab } from './nav.js';
import { baseItems, isDeckOwned, lockedObjects, looksOfKind, buyMystery, isSeasonal } from '../shop.js';
import { claimFree, freeStatus, formatCountdown } from '../economy.js';
import { createRng } from '../engine/rng.js';
import { openPurchase, openUnlocked, purchaseDeck, purchaseLook } from './unlock-modals.js';
import { renderTabs, priceTag, itemCell } from './widgets.js';
import { toast } from './screens.js';
import { play } from '../audio.js';

const TABS = [{ id: 'decks', label: 'Decks' }, { id: 'objects', label: 'Objects' }, { id: 'looks', label: 'Looks' }, { id: 'coins', label: 'Free coins' }];
let tab = 'decks';

const screen = () => document.querySelector('[data-screen="shop"]');
const active = () => currentTab() === 'shop';

export function goShop(which = 'decks') { tab = which; showTab('shop'); render(); }

function deckCard(deck) {
  const save = app.store.get();
  const owned = isDeckOwned(save, deck.id);
  const c = el('div', 'deck-card'); c.style.setProperty('--accent', deck.accent);
  const head = el('div', 'dc-head');
  head.append(el('b', 'outlined', deck.name));
  if (isSeasonal(deck)) head.append(el('span', 'badge-season', 'Seasonal'));
  const samples = el('div', 'dc-samples');
  baseItems(app.items, deck.id).slice(0, 6).forEach((i) => samples.append(el('span', '', i.emoji)));
  const foot = el('div', 'dc-foot');
  if (owned) foot.append(el('span', 'owned-tag', 'Owned'));
  else {
    const b = el('button', 'btn3d buy-btn'); b.append(priceTag(deck.price));
    b.disabled = save.coins < deck.price;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!b.disabled) purchaseDeck(deck); });
    foot.append(b);
    if (b.disabled) foot.append(el('span', 'need', `Need ${deck.price - save.coins} more`));
  }
  c.append(head, samples, foot);
  return c;
}

function objectsView(host) {
  const save = app.store.get();
  const locked = lockedObjects(save, app.items);
  const activeLocked = locked.filter((i) => i.deck === save.activeDeck).length;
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
  host.append(mystery,
    el('p', 'hint', activeLocked ? `Random locked object from your ${app.decks.find((d) => d.id === save.activeDeck).name} deck` : 'Nothing left to unlock in your active deck'));
  if (!locked.length) { host.append(el('p', 'hint', 'You own every object. Nice!')); return; }
  const grid = el('div', 'item-grid');
  locked.forEach((i) => grid.append(itemCell(i, { locked: true, onTap: () => openPurchase(i) })));
  host.append(grid);
}

function looksView(host) {
  const save = app.store.get();
  for (const [kind, title] of [['rim', 'Card colors'], ['bg', 'Table backgrounds']]) {
    host.append(el('h3', 'outlined sect', title));
    const grid = el('div', 'look-grid');
    looksOfKind(kind).forEach((l) => {
      const owned = save.looks.owned.includes(l.id);
      const cell = el('button', 'look-cell');
      const prev = el('div', `look-prev ${kind}`);
      if (kind === 'rim') prev.style.background = l.color; else prev.style.background = `linear-gradient(${l.top}, ${l.bottom})`;
      cell.append(prev, el('span', 'look-name', l.name));
      if (owned) cell.append(el('span', 'owned-tag sm', 'Owned'));
      else { cell.append(priceTag(l.price)); if (save.coins < l.price) cell.classList.add('cant'); }
      cell.addEventListener('pointerdown', () => { if (!owned && save.coins >= l.price) purchaseLook(l); });
      grid.append(cell);
    });
    host.append(grid);
  }
}

function coinsView(host) {
  const save = app.store.get();
  const st = freeStatus(save, Date.now());
  const p = el('div', 'sub-panel');
  p.append(el('div', 'row', 'Free reward'));
  if (st.available) {
    const b = el('button', 'btn3d reward-btn', 'CLAIM +25');
    b.style.marginTop = '10px';
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); let n = 0; app.store.update((d) => { n = claimFree(d, Date.now()); }); if (n) { play('coin'); toast(`+${n} coins!`); } });
    p.append(b);
  } else p.append(el('p', 'reward-wait outlined', formatCountdown(st.remainingMs)), el('p', 'hint', 'until your next free reward'));
  host.append(p, el('p', 'hint', 'Coins are earned by playing. Finish rounds in Solo, Survivor and 1v1 to earn more.'));
}

export function render() {
  const root = screen();
  root.querySelector('.tabs-slot').replaceChildren(renderTabs(TABS, tab, (id) => { tab = id; render(); }));
  const host = root.querySelector('.scroll');
  const keep = host.scrollTop;
  host.replaceChildren();
  if (tab === 'decks') app.decks.forEach((d) => host.append(deckCard(d)));
  else if (tab === 'objects') objectsView(host);
  else if (tab === 'looks') looksView(host);
  else coinsView(host);
  host.scrollTop = keep;
}

export function initShop() {
  onTab((t) => { if (t === 'shop') render(); });
  app.store.subscribe(() => { if (active()) render(); });
  setInterval(() => { if (active() && tab === 'coins') render(); }, 1000);
  render();
}
