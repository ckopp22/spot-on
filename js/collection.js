import { deckItems, isItemUnlocked } from './shop.js';

// Collection screen data (MDD section 9).
export function deckProgress(save, items, deckId) {
  const all = deckItems(items, deckId);
  const have = all.filter((i) => isItemUnlocked(save, i.id)).length;
  return { have, total: all.length };
}

// Bought objects not yet seen on the Collection screen. Base objects never show a NEW dot.
export function newItemIds(save, items) {
  const seen = new Set(save.seenItems);
  return items.filter((i) => i.rarity !== 'base' && isItemUnlocked(save, i.id) && !seen.has(i.id)).map((i) => i.id);
}

export function markSeen(save, items) {
  for (const id of newItemIds(save, items)) save.seenItems.push(id);
}
