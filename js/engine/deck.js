import { DECK_ORDERS } from '../config.js';

/*
 * Deck math: a finite projective plane of prime order n.
 * It has n^2 + n + 1 symbols and the same number of cards. Every card holds n + 1
 * symbols, every symbol sits on n + 1 cards, and any two cards share exactly one symbol.
 * Symbols are integers 0 .. n^2 + n.
 */
export function buildDeck(n) {
  const cards = [];
  // Card 0: symbols 0..n.
  const first = [];
  for (let i = 0; i <= n; i++) first.push(i);
  cards.push(first);
  // n cards that all contain symbol 0 plus one block of n "point" symbols each.
  for (let j = 0; j < n; j++) {
    const c = [0];
    for (let k = 0; k < n; k++) c.push(n + 1 + n * j + k);
    cards.push(c);
  }
  // n*n cards: symbol i (1..n) plus one point from each block, chosen by the line
  // y = (i-1)*k + j (mod n), which gives each pair of cards exactly one common symbol.
  for (let i = 1; i <= n; i++) {
    for (let j = 0; j < n; j++) {
      const c = [i];
      for (let k = 0; k < n; k++) c.push(n + 1 + n * k + ((i - 1) * k + j) % n);
      cards.push(c);
    }
  }
  return cards;
}

export const deckSize = (n) => n * n + n + 1;

// Largest order that fits the number of unlocked objects, or null if fewer than 13.
export function chooseOrder(objectCount) {
  for (const { minObjects, n } of DECK_ORDERS) if (objectCount >= minObjects) return n;
  return null;
}
