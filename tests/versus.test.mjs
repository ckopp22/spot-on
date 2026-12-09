import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDealer } from '../js/engine/dealer.js';
import { createRng } from '../js/engine/rng.js';
import { createVersusGame } from '../js/game/versus-rules.js';
import { versusReward, applyVersusResult } from '../js/economy.js';
import { defaultSave } from '../js/save.js';
import { SETTINGS_OPTIONS, VERSUS } from '../js/config.js';

const items = JSON.parse(readFileSync(new URL('../data/items.json', import.meta.url)));
const pool = items.filter((i) => i.rarity === 'base').map((i) => i.id);
const make = (cards, limitS = 0, seed = 4) => {
  const dealer = createDealer(pool, createRng(seed));
  const game = createVersusGame({ dealer, cards, timeLimitMs: limitS * 1000, lockMs: VERSUS.lockMs });
  game.start(0);
  return { dealer, game };
};
const ans = (d) => d.state().answer;
const wrong = (d) => d.state().top.ids.find((id) => id !== ans(d));

for (const cards of SETTINGS_OPTIONS.cardsPerRound) {
  for (const limit of SETTINGS_OPTIONS.timeLimit) {
    test(`full game: ${cards} cards, limit ${limit}s (P1 wins every card)`, () => {
      const { dealer, game } = make(cards, limit);
      let t = 0;
      for (let i = 0; i < cards; i++) {
        t += 500;
        assert.equal(game.state().pile, cards - i);
        assert.equal(game.tap('p1', ans(dealer), t), 'match');
        game.next(t + 300); t += 300;
      }
      assert.ok(game.state().finished);
      const r = game.result(t);
      assert.equal(r.scores.p1, cards);
      assert.equal(r.winner, 'p1');
      assert.equal(r.sudden, false);
    });
  }
}

test('first correct tap wins; second tap is ignored; winner card replaced, loser keeps theirs', () => {
  const { dealer, game } = make(10);
  const before = dealer.state();
  assert.equal(game.tap('p2', ans(dealer), 500), 'match');
  assert.equal(game.tap('p1', ans(dealer), 501), 'ignored');
  game.next(900);
  const after = dealer.state();
  assert.equal(after.bottom, before.bottom, 'P1 (loser) keeps the bottom card');
  assert.notEqual(after.top, before.top, 'P2 (winner) gets a new top card');
  assert.deepEqual(game.state().scores, { p1: 0, p2: 1 });
});

test('a wrong tap locks only that player for 1 s', () => {
  const { dealer, game } = make(10);
  assert.equal(game.tap('p1', wrong(dealer), 100), 'miss');
  assert.equal(game.tap('p1', ans(dealer), 600), 'locked');
  assert.ok(game.isLocked('p1', 600));
  assert.ok(!game.isLocked('p2', 600));
  assert.equal(game.tap('p2', ans(dealer), 700), 'match', 'other player unaffected');
  game.next(1000);
  assert.ok(!game.isLocked('p1', 1000), 'locks clear on the next card');
});

test('a wrong tap subtracts a point but never goes below 0', () => {
  const { dealer, game } = make(10);
  game.tap('p1', wrong(dealer), 100);
  assert.deepEqual(game.state().scores, { p1: 0, p2: 0 });
  game.tap('p2', ans(dealer), 700);
  game.next(1000);
  game.tap('p2', wrong(dealer), 1100);
  assert.deepEqual(game.state().scores, { p1: 0, p2: 0 });
});

test('time running out: nobody scores, new card, pile goes down', () => {
  const { dealer, game } = make(3, 10);
  const before = dealer.state();
  assert.equal(game.tick(9999), null);
  assert.equal(game.tick(10000), 'timeout');
  assert.equal(game.state().pile, 2);
  assert.deepEqual(game.state().scores, { p1: 0, p2: 0 });
  game.next(10400);
  assert.notEqual(dealer.state().top, before.top);
  assert.equal(game.tick(10400 + 9999), null, 'fresh timer');
});

test('tie goes to sudden death; timeouts there repeat; first point wins', () => {
  const { dealer, game } = make(2, 10);
  game.tap('p1', ans(dealer), 100); game.next(200);
  game.tap('p2', ans(dealer), 300); game.next(400);
  let s = game.state();
  assert.ok(!s.finished); assert.ok(s.sudden); assert.equal(s.pile, 1);
  assert.equal(game.tick(400 + 10000), 'timeout');
  game.next(10500);
  s = game.state();
  assert.ok(!s.finished && s.sudden && s.pile === 1, 'still sudden death after a timeout');
  assert.equal(game.tap('p2', ans(dealer), 10600), 'match');
  assert.ok(game.state().finished);
  const r = game.result(10600);
  assert.equal(r.winner, 'p2'); assert.ok(r.sudden);
  assert.deepEqual(r.scores, { p1: 1, p2: 2 });
});

test('pause stops the card timer', () => {
  const { game } = make(3, 10);
  game.pause(1000); game.resume(61000);
  assert.equal(game.cardRemainingMs(61000), 9000);
});

test('reward: 1 per point + 5, capped at 25', () => {
  assert.equal(versusReward(10), 15);
  assert.equal(versusReward(20), 25);
  assert.equal(versusReward(60), 25);
  const save = defaultSave([]);
  assert.equal(applyVersusResult(save, { scores: { p1: 8, p2: 7 } }), 20);
  assert.equal(save.coins, 120);
});
