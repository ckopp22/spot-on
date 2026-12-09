import { createStore } from './save.js';

// Loads static data and the save once; the rest of the app imports `app`.
export const app = { store: null, items: [], itemsById: new Map(), decks: [] };

export async function initState() {
  const [items, decks] = await Promise.all([
    fetch('./data/items.json').then((r) => r.json()),
    fetch('./data/decks.json').then((r) => r.json()),
  ]);
  app.items = items;
  app.decks = decks;
  app.itemsById = new Map(items.map((i) => [i.id, i]));
  app.store = createStore({
    storage: localStorage,
    startItemIds: items.filter((i) => i.deck === 'classic' && i.rarity === 'base').map((i) => i.id),
  });
  // Never lose a purchase when the app closes (MDD section 13).
  addEventListener('visibilitychange', () => { if (document.hidden) app.store.flush(); });
  addEventListener('pagehide', () => app.store.flush());
  return app;
}

export const poolFor = (deckId) =>
  app.items.filter((i) => i.deck === deckId && app.store.get().unlockedItems.includes(i.id)).map((i) => i.id);
