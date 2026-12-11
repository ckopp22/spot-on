import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defaultSave } from '../js/save.js';
import { createDealer } from '../js/engine/dealer.js';
import { createRng } from '../js/engine/rng.js';
import * as shop from '../js/shop.js';
import { deckProgress, newItemIds, markSeen } from '../js/collection.js';
import { mixHex, resolveLook } from '../js/looks.js';
import { LOOKS, PRICES } from '../js/config.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url)));
const items = read('items.json');
const decks = read('decks.json');
const deck = (id) => decks.find((d) => d.id === id);
const classicBase = items.filter((i) => i.deck === 'classic' && i.rarity === 'base').map((i) => i.id);
const fresh = (coins = 100) => { const s = defaultSave(classicBase); s.coins = coins; return s; };

test('data: counts, rarity split, unique emoji per deck, prices', () => {
  assert.equal(items.length, 80 + 12 * 80);
  for (const d of decks) {
    const mine = items.filter((i) => i.deck === d.id);
    assert.equal(mine.length, d.id === 'classic' ? 80 : 80);
    assert.equal(mine.filter((i) => i.rarity === 'base').length, d.baseCount);
    assert.equal(new Set(mine.map((i) => i.emoji)).size, mine.length);
    assert.equal(new Set(mine.map((i) => i.name)).size, mine.length, 'unique names');
    assert.ok(mine.every((i) => !/bonus/i.test(i.name)), 'no placeholder names');
    const extra = mine.filter((i) => i.rarity !== 'base');
    const n = (r) => extra.filter((i) => i.rarity === r).length;
    assert.deepEqual(d.id === 'classic' ? [12, 8, 3] : [12, 7, 4], [n('common'), n('rare'), n('epic')]);
    extra.forEach((i) => assert.equal(i.price, PRICES[i.rarity]));
  }
  assert.deepEqual(['camping', 'sports', 'christmas', 'space', 'animals', 'glossy', 'original', 'silly', 'hospital', 'travel', 'food', 'disney'].map((id) => deck(id).price), [300, 300, 300, 400, 400, 400, 400, 400, 400, 400, 400, 400]);
});

test('buying a deck: needs coins, adds 57 base objects, atomic', () => {
  const s = fresh(250);
  assert.equal(shop.buyDeck(s, deck('camping'), items), false);
  assert.equal(s.coins, 250); assert.deepEqual(s.unlockedDecks, ['classic']);
  s.coins = 350;
  assert.equal(shop.buyDeck(s, deck('camping'), items), true);
  assert.equal(s.coins, 50);
  assert.ok(shop.isDeckOwned(s, 'camping'));
  assert.equal(deckProgress(s, items, 'camping').have, 57);
  assert.equal(shop.buyDeck(s, deck('camping'), items), false, 'cannot buy twice');
  assert.equal(s.coins, 50);
});

test('a bought deck can be equipped and plays with 8 objects per card', () => {
  const s = fresh(400);
  shop.buyDeck(s, deck('space'), items);
  assert.equal(shop.setActiveDeck(s, 'space'), true);
  assert.equal(shop.setActiveDeck(s, 'animals'), false, 'not owned');
  const pool = items.filter((i) => i.deck === s.activeDeck && s.unlockedItems.includes(i.id)).map((i) => i.id);
  assert.equal(createDealer(pool, createRng(1)).perCard, 8);
});

test('unlocking every bonus object makes a themed deck denser (8 per card)', () => {
  const s = fresh(100000);
  shop.buyDeck(s, deck('animals'), items);
  for (const i of shop.lockedObjects(s, items).filter((x) => x.deck === 'animals')) assert.ok(shop.buyObject(s, i));
  const pool = items.filter((i) => i.deck === 'animals' && s.unlockedItems.includes(i.id)).map((i) => i.id);
  assert.equal(pool.length, 80);
  assert.equal(createDealer(pool, createRng(1)).perCard, 8);
});

test('objects: price check, owned deck only, no double buy', () => {
  const s = fresh(60);
  const rare = items.find((i) => i.deck === 'classic' && i.rarity === 'rare');
  const epic = items.find((i) => i.rarity === 'epic' && i.deck === 'classic');
  assert.equal(shop.buyObject(s, epic), false);
  assert.equal(shop.buyObject(s, rare), true);
  assert.equal(s.coins, 10);
  assert.equal(shop.buyObject(s, rare), false);
  assert.equal(shop.buyObject(s, items.find((i) => i.deck === 'sports' && i.rarity === 'common')), false, 'deck not owned');
});

test('mystery object: random locked object from the active deck, 40 coins, ends when none left', () => {
  const s = fresh(10000);
  const seen = new Set();
  for (let n = 0; n < 23; n++) {
    const got = shop.buyMystery(s, items, createRng(n + 1));
    assert.ok(got && got.deck === 'classic' && got.rarity !== 'base' && !seen.has(got.id));
    seen.add(got.id);
  }
  assert.equal(s.coins, 10000 - 23 * PRICES.mystery);
  assert.equal(shop.buyMystery(s, items, createRng(1)), null, 'none left');
  assert.equal(deckProgress(s, items, 'classic').have, 80);
  const poor = fresh(39);
  assert.equal(shop.buyMystery(poor, items, createRng(1)), null);
  assert.equal(poor.coins, 39);
});

test('looks: buy then equip, only owned can be equipped', () => {
  const s = fresh(100);
  const gold = shop.lookById('rim-gold'), lava = shop.lookById('bg-lava');
  assert.equal(shop.equipLook(s, gold), false);
  assert.equal(shop.buyLook(s, gold), true);
  assert.equal(s.coins, 40);
  assert.equal(shop.buyLook(s, lava), false);
  assert.equal(shop.equipLook(s, gold), true);
  assert.equal(s.looks.equipped.rim, 'rim-gold');
  assert.equal(shop.looksOfKind('rim').length, 5);
  assert.equal(shop.looksOfKind('bg').length, 6);
});

test('collection: progress and NEW dots', () => {
  const s = fresh(1000);
  assert.deepEqual(deckProgress(s, items, 'classic'), { have: 57, total: 80 });
  assert.deepEqual(newItemIds(s, items), []);
  const obj = items.find((i) => i.deck === 'classic' && i.rarity === 'common');
  shop.buyObject(s, obj);
  assert.deepEqual(newItemIds(s, items), [obj.id]);
  markSeen(s, items);
  assert.deepEqual(newItemIds(s, items), []);
});

test('seasonal badge only for Christmas in December', () => {
  assert.ok(shop.isSeasonal(deck('christmas'), new Date(2026, 11, 9)));
  assert.ok(!shop.isSeasonal(deck('christmas'), new Date(2026, 5, 9)));
  assert.ok(!shop.isSeasonal(deck('camping'), new Date(2026, 11, 9)));
});

test('looks: classic is untinted, themed decks tint, equipped rim wins over the tint', () => {
  const s = fresh();
  const c = resolveLook(s, deck('classic'));
  assert.equal(c.rim, '#F2F2F2'); assert.equal(c.bgTop, LOOKS.backgrounds[0].top); assert.equal(c.pile, '#ffffff');
  const t = resolveLook(s, deck('camping'));
  assert.notEqual(t.rim, '#F2F2F2'); assert.notEqual(t.bgTop, LOOKS.backgrounds[0].top);
  s.looks.equipped.rim = 'rim-gold';
  assert.equal(resolveLook(s, deck('camping')).rim, '#FFD84D');
  assert.equal(mixHex('#000000', '#ffffff', 0.5), '#808080');
});
