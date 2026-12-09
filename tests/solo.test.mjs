import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDealer } from '../js/engine/dealer.js';
import { createRng } from '../js/engine/rng.js';
import { createSoloGame } from '../js/game/solo-rules.js';
import { soloReward, applySoloResult } from '../js/economy.js';
import { SETTINGS_OPTIONS, SOLO, GAME } from '../js/config.js';
import { defaultSave } from '../js/save.js';

const items = JSON.parse(readFileSync(new URL('../data/items.json', import.meta.url)));
const pool = items.filter((i) => i.rarity === 'base').map((i) => i.id);

const make = (cards, limitS, seed = 1) => {
  const dealer = createDealer(pool, createRng(seed));
  const game = createSoloGame({ dealer, cards, timeLimitMs: limitS * 1000, missLockMs: GAME.missLockMs, missPenaltyMs: SOLO.missPenaltyMs, missTimerMs: SOLO.missTimerMs });
  game.start(0);
  return { dealer, game };
};
const wrongId = (dealer) => dealer.state().top.ids.find((id) => id !== dealer.state().answer);

for (const cards of SETTINGS_OPTIONS.cardsPerRound) {
  for (const limit of SETTINGS_OPTIONS.timeLimit) {
    test(`full round: ${cards} cards, limit ${limit}s`, () => {
      const { dealer, game } = make(cards, limit);
      let t = 0;
      for (let i = 0; i < cards; i++) {
        t += 1000;
        assert.equal(game.state().pile, cards - i);
        assert.equal(game.tap(dealer.state().answer, t), 'match');
        assert.equal(game.tap(dealer.state().answer, t + 1), 'ignored', 'held during animation');
        game.next(t + 400); t += 400;                // 400 ms animation is not counted
      }
      const s = game.state();
      assert.ok(s.finished);
      assert.equal(s.pile, 0);
      const r = game.result(t);
      assert.equal(r.matches, cards);
      assert.equal(r.totalMs, cards * 1000);
      assert.equal(r.accuracy, 1);
      assert.ok(r.perfect);
    });
  }
}

test('wrong tap: locks 1 s, resets streak, adds 2 s, keeps the card', () => {
  const { dealer, game } = make(10, 30);
  game.tap(dealer.state().answer, 1000); game.next(1000);
  assert.equal(game.state().streak, 1);
  const card = dealer.state().top;
  assert.equal(game.tap(wrongId(dealer), 2000), 'miss');
  assert.equal(game.state().streak, 0);
  assert.equal(game.tap(dealer.state().answer, 2500), 'locked');
  assert.equal(game.tap(dealer.state().answer, 3001), 'match');
  assert.equal(dealer.state().top, card, 'same cards until next()');
  game.next(3001);
  const r = game.result(3001);
  assert.equal(r.misses, 1);
  assert.equal(r.totalMs, 3001 + SOLO.missPenaltyMs);
});

test('per-card timer: expiry skips for 0 points and uses a pile card', () => {
  const { dealer, game } = make(3, 10);
  assert.equal(game.tick(9999), null);
  assert.equal(game.cardRemainingMs(4000), 6000);
  assert.equal(game.tick(10000), 'skip');
  assert.equal(game.state().pile, 2);
  assert.equal(game.state().matches, 0);
  assert.equal(game.tick(20000), null, 'held until next()');
  game.next(10400);
  assert.equal(game.tick(20399), null, 'new card has a fresh timer');
  assert.equal(game.tick(20400), 'skip');
  game.next(20800);
  assert.equal(game.tap(dealer.state().answer, 21000), 'match');
  assert.ok(game.state().finished);
  assert.equal(game.result(21000).skips, 2);
});

test('no time limit never skips', () => {
  const { game } = make(3, 0);
  assert.equal(game.tick(10 ** 9), null);
  assert.equal(game.cardRemainingMs(5), null);
});

test('pause stops the clock and the card timer', () => {
  const { dealer, game } = make(3, 10);
  game.pause(5000);
  assert.equal(game.tap(dealer.state().answer, 6000), 'ignored');
  game.resume(65000);                                  // paused for a minute
  assert.equal(game.tick(65000), null);
  assert.equal(game.cardRemainingMs(65000), 5000);
  assert.equal(game.totalMs(65000), 5000);
});

test('rewards follow the table', () => {
  assert.equal(soloReward({ matches: 15, perfect: true, avgMs: 2000 }), 15 + 5 + 3);
  assert.equal(soloReward({ matches: 15, perfect: false, avgMs: 4000 }), 15);
  assert.equal(soloReward({ matches: 0, perfect: false, avgMs: null }), 0);
  const save = defaultSave([]);
  const coins = applySoloResult(save, { matches: 10, perfect: true, avgMs: 5000 });
  assert.equal(coins, 15);
  assert.equal(save.coins, 100 + 15);
  assert.equal(save.stats.gamesPlayed, 1);
});

test('a wrong tap takes 5 s off the card timer', () => {
  const { dealer, game } = make(5, 10);
  const wrongId = dealer.state().top.ids.find((id) => id !== dealer.state().answer);
  game.tap(wrongId, 100);
  assert.equal(game.cardRemainingMs(100), 10000 - 100 - SOLO.missTimerMs);
});
