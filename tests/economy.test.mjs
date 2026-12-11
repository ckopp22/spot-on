import test from 'node:test';
import assert from 'node:assert/strict';
import { claimFree, freeStatus, spend, purchase, formatCountdown } from '../js/economy.js';
import { defaultSave, migrate } from '../js/save.js';
import { ECONOMY } from '../js/config.js';

const HOUR = 3600 * 1000;
const fresh = () => defaultSave([]);

test('free reward: available at first launch, then every 4 hours', () => {
  const s = fresh();
  assert.ok(freeStatus(s, 1000).available);
  assert.equal(claimFree(s, 1000), ECONOMY.free.coins);
  assert.equal(s.coins, 100 + 100);
  assert.equal(s.lastFreeClaim, 1000);
  assert.equal(claimFree(s, 1000 + 4 * HOUR - 1), 0, 'too early');
  assert.equal(s.coins, 200);
  assert.equal(freeStatus(s, 1000 + HOUR).remainingMs, 3 * HOUR);
  assert.equal(claimFree(s, 1000 + 4 * HOUR), 100);
  assert.equal(s.coins, 300);
});

test('free reward stays unavailable if the clock moves backwards', () => {
  const s = fresh();
  claimFree(s, 10 * HOUR);
  assert.ok(!freeStatus(s, 5 * HOUR).available);
  assert.equal(claimFree(s, 5 * HOUR), 0);
  assert.equal(freeStatus(s, 5 * HOUR).remainingMs, 9 * HOUR);
  assert.ok(freeStatus(s, 14 * HOUR).available);
});

test('coins never go below zero', () => {
  const s = fresh();
  assert.equal(spend(s, 101), false);
  assert.equal(s.coins, 100);
  assert.equal(spend(s, -5), false);
  assert.equal(spend(s, 1.5), false);
  assert.equal(spend(s, 100), true);
  assert.equal(s.coins, 0);
  assert.equal(spend(s, 1), false);
  assert.equal(s.coins, 0);
});

test('purchase is atomic: unlock and deduction together, or neither', () => {
  const s = fresh();
  assert.equal(purchase(s, 150, (d) => d.unlockedItems.push('x')), false);
  assert.deepEqual(s.unlockedItems, []);
  assert.equal(s.coins, 100);
  assert.equal(purchase(s, 40, (d) => d.unlockedItems.push('x')), true);
  assert.deepEqual(s.unlockedItems, ['x']);
  assert.equal(s.coins, 60);
});

test('migrate upgrades old saves step by step and keeps progress', () => {
  const migrations = {
    1: (s) => ({ ...s, renamed: s.coins }),
    2: (s) => ({ ...s, extra: true }),
  };
  const out = migrate({ version: 1, coins: 42 }, migrations, 3);
  assert.equal(out.version, 3);
  assert.equal(out.coins, 42);
  assert.equal(out.renamed, 42);
  assert.ok(out.extra);
  assert.throws(() => migrate({ version: 1 }, {}, 2));
  assert.equal(migrate({ version: 3, coins: 1 }, migrations, 3).coins, 1);
});

test('countdown format', () => {
  assert.equal(formatCountdown(4 * HOUR), '4:00:00');
  assert.equal(formatCountdown(3725 * 1000), '1:02:05');
  assert.equal(formatCountdown(500), '0:00:01');
});
