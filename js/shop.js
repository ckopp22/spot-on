import { PRICES, LOOKS, SHOP } from './config.js';
import { purchase } from './economy.js';
import { randInt } from './engine/rng.js';

// Shop rules (MDD sections 9 and 11). Run these inside store.update() so a purchase is one save.

export const deckItems = (items, deckId) => items.filter((i) => i.deck === deckId);
export const baseItems = (items, deckId) => deckItems(items, deckId).filter((i) => i.rarity === 'base');
export const isDeckOwned = (save, deckId) => save.unlockedDecks.includes(deckId);
export const isItemUnlocked = (save, id) => save.unlockedItems.includes(id);
export const canAfford = (save, price) => save.coins >= price;

export function buyDeck(save, deck, items) {
  if (isDeckOwned(save, deck.id)) return false;
  return purchase(save, deck.price, (d) => {
    d.unlockedDecks.push(deck.id);
    for (const i of baseItems(items, deck.id)) if (!d.unlockedItems.includes(i.id)) d.unlockedItems.push(i.id);
  });
}

export function buyObject(save, item) {
  if (isItemUnlocked(save, item.id) || !isDeckOwned(save, item.deck)) return false;
  return purchase(save, item.price, (d) => { d.unlockedItems.push(item.id); });
}

// Locked objects from decks the player owns (what the Shop Objects tab lists).
export const lockedObjects = (save, items) =>
  items.filter((i) => isDeckOwned(save, i.deck) && i.rarity !== 'base' && !isItemUnlocked(save, i.id));

// Mystery object: random locked object from the active deck, or null when none are left.
export function pickMystery(save, items, deckId, rng) {
  const pool = lockedObjects(save, items).filter((i) => i.deck === deckId);
  return pool.length ? pool[randInt(rng, pool.length)] : null;
}

export function buyMystery(save, items, rng) {
  const pick = pickMystery(save, items, save.activeDeck, rng);
  if (!pick) return null;
  return purchase(save, PRICES.mystery, (d) => { d.unlockedItems.push(pick.id); }) ? pick : null;
}

const allLooks = () => [...LOOKS.rims.map((l) => ({ ...l, kind: 'rim' })), ...LOOKS.backgrounds.map((l) => ({ ...l, kind: 'bg' }))];
export const lookById = (id) => allLooks().find((l) => l.id === id);
export const looksOfKind = (kind) => allLooks().filter((l) => l.kind === kind);

export function buyLook(save, look) {
  if (save.looks.owned.includes(look.id)) return false;
  return purchase(save, look.price, (d) => { d.looks.owned.push(look.id); });
}

export function equipLook(save, look) {
  if (!save.looks.owned.includes(look.id)) return false;
  save.looks.equipped[look.kind] = look.id;
  return true;
}

export function setActiveDeck(save, deckId) {
  if (!isDeckOwned(save, deckId)) return false;
  save.activeDeck = deckId;
  return true;
}

export function setAvatar(save, itemId) {
  if (!isItemUnlocked(save, itemId)) return false;
  save.profile.avatarItemId = itemId;
  return true;
}

// Christmas carries a seasonal badge in the Shop in December.
export const isSeasonal = (deck, date = new Date()) => deck.id === SHOP.seasonalDeck && date.getMonth() === SHOP.seasonalMonth;
