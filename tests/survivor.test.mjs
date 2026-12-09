import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDealer } from '../js/engine/dealer.js';
import { createRng } from '../js/engine/rng.js';
import { createSurvivorGame, ringMsFor } from '../js/game/survivor-rules.js';
import { survivorReward, applySurvivorResult } from '../js/economy.js';
import { defaultSave } from '../js/save.js';
import { SURVIVOR, GAME } from '../js/config.js';

const items = JSON.parse(readFileSync(new URL('../data/items.json', import.meta.url)));
const pool = items.filter((i) => i.rarity === 'base').map((i) => i.id);
const make = (lives = 1) => {
  const dealer = createDealer(pool, createRng(3));
  const game = createSurvivorGame({ dealer, missLockMs: GAME.missLockMs, cfg: { ...SURVIVOR, lives } });
  game.start(0);
  return { dealer, game };
};
const wrong = (d) => d.state().top.ids.find((id) => id !== d.state().answer);

test('ring ramp: 5.0 s, -0.1 s per card, floor 1.5 s', () => {
  assert.equal(ringMsFor(0), 5000);
  assert.equal(ringMsFor(10), 4000);
  assert.equal(ringMsFor(35), 1500);
  assert.equal(ringMsFor(500), 1500);
});

test('clearing cards shortens the ring', () => {
  const { dealer, game } = make();
  let t = 0;
  for (let i = 0; i < 12; i++) {
    assert.equal(game.ringMs(), ringMsFor(i));
    t += 500;
    assert.equal(game.tap(dealer.state().answer, t), 'match');
    game.next(t); 
  }
  assert.equal(game.state().cleared, 12);
  assert.equal(game.state().over, false);
});

test('a wrong tap ends the run', () => {
  const { dealer, game } = make();
  game.tap(dealer.state().answer, 500); game.next(500);
  assert.equal(game.tap(wrong(dealer), 900), 'over');
  const s = game.state();
  assert.ok(s.over); assert.equal(s.reason, 'miss'); assert.equal(s.cleared, 1);
  assert.equal(game.tap(dealer.state().answer, 1000), 'ignored');
});

test('ring running out ends the run, and not a moment before', () => {
  const { game } = make();
  assert.equal(game.tick(4999), null);
  assert.ok(game.ringFraction(2500) > 0.49 && game.ringFraction(2500) < 0.51);
  assert.equal(game.tick(5000), 'over');
  assert.equal(game.state().reason, 'time');
  assert.equal(game.ringFraction(6000), 0);
});

test('the shrunken ring applies to the next card, animation time not counted', () => {
  const { dealer, game } = make();
  game.tap(dealer.state().answer, 1000);
  game.next(1400);                                   // 400 ms animation
  assert.equal(game.tick(1400 + 4899), null);        // ring is now 4.9 s
  assert.equal(game.tick(1400 + 4900), 'over');
});

test('with extra lives a mistake locks input instead of ending', () => {
  const { dealer, game } = make(3);
  assert.equal(game.tap(wrong(dealer), 100), 'miss');
  assert.equal(game.tap(dealer.state().answer, 500), 'locked');
  assert.equal(game.tap(dealer.state().answer, 1200), 'match');
  game.next(1300);
  assert.equal(game.tick(1300 + 4899), null);
  assert.equal(game.tick(1300 + 4900), 'skip');      // ring (4.9 s) spends a life, card skipped
  assert.equal(game.state().cleared, 1);
  game.next(7000);
  assert.equal(game.tap(wrong(dealer), 7100), 'over');
});

test('pause stops the ring', () => {
  const { game } = make();
  game.pause(1000); game.resume(61000);
  assert.equal(game.tick(61000), null);
  assert.ok(Math.abs(game.ringFraction(61000) - 0.8) < 1e-9);
});

test('rewards: 1 per card, +5 every 10th, failed run still pays; best updates', () => {
  assert.equal(survivorReward(0), 0);
  assert.equal(survivorReward(1), 1);
  assert.equal(survivorReward(9), 9);
  assert.equal(survivorReward(10), 15);
  assert.equal(survivorReward(25), 35);
  const save = defaultSave([]);
  let r = applySurvivorResult(save, 'classic', { cleared: 6 });
  assert.deepEqual(r, { coins: 6, newBest: true });
  assert.equal(save.bests.survivor.classic, 6);
  r = applySurvivorResult(save, 'classic', { cleared: 4 });
  assert.equal(r.newBest, false);
  assert.equal(save.bests.survivor.classic, 6);
  assert.equal(save.coins, 100 + 6 + 4);
});
