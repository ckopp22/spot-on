import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDeck, chooseOrder, deckSize } from '../js/engine/deck.js';

for (const n of [3, 5, 7]) {
  test(`deck order ${n}`, () => {
    const cards = buildDeck(n);
    assert.equal(cards.length, n * n + n + 1);
    for (const c of cards) {
      assert.equal(c.length, n + 1);
      assert.equal(new Set(c).size, n + 1, 'distinct symbols on a card');
      for (const s of c) assert.ok(s >= 0 && s < deckSize(n));
    }
    for (let i = 0; i < cards.length; i++)
      for (let j = i + 1; j < cards.length; j++)
        assert.equal(cards[i].filter((s) => cards[j].includes(s)).length, 1, `cards ${i},${j}`);
    const freq = new Array(deckSize(n)).fill(0);
    cards.forEach((c) => c.forEach((s) => freq[s]++));
    assert.ok(freq.every((f) => f === n + 1), 'every symbol on n+1 cards');
  });
}

test('chooseOrder picks the largest order that fits', () => {
  assert.equal(chooseOrder(81), 7);
  assert.equal(chooseOrder(57), 7);
  assert.equal(chooseOrder(56), 5);
  assert.equal(chooseOrder(31), 5);
  assert.equal(chooseOrder(30), 3);
  assert.equal(chooseOrder(13), 3);
  assert.equal(chooseOrder(12), null);
});
