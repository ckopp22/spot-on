import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDealer, createRound, sharedObject } from '../js/engine/dealer.js';
import { createRng } from '../js/engine/rng.js';
import { layoutCard, hitTest } from '../js/engine/layout.js';
import { LAYOUT } from '../js/config.js';

const items = JSON.parse(readFileSync(new URL('../data/items.json', import.meta.url)));
const classic = items.filter((i) => i.rarity === 'base').map((i) => i.id);

const sharedCount = (a, b) => a.filter((x) => b.includes(x)).length;

test('round uses order 7 for 57+ objects and 5 for 31', () => {
  assert.equal(createRound(classic, createRng(1)).perCard, 8);
  assert.equal(createRound(classic.slice(0, 31), createRng(1)).perCard, 6);
});

test('every dealt pair shares exactly one object, across reshuffles; previous answer never repeats', () => {
  for (const seed of [1, 2, 3, 99]) {
    for (const pool of [classic, classic.slice(0, 31), classic.slice(0, 13)]) {
      const d = createDealer(pool, createRng(seed));
      let prev = null;
      for (let i = 0; i < 400; i++) {       // more than one full deck for every size
        const { top, bottom, answer } = d.state();
        assert.equal(sharedCount(top.ids, bottom.ids), 1);
        assert.equal(answer, sharedObject(top.ids, bottom.ids));
        assert.notEqual(top.src, bottom.src);
        if (prev) assert.notEqual(answer, prev, 'previous answer must not be the next answer');
        prev = answer;
        if (i % 3 === 2) d.replace(i % 2 ? 'top' : 'bottom'); else d.advance();
      }
    }
  }
});

test('advance keeps the old bottom card as the new top', () => {
  const d = createDealer(classic, createRng(5));
  const before = d.state().bottom;
  assert.equal(d.advance().top, before);
});

test('layout: no overlaps, inside the card, deterministic by seed', () => {
  for (const k of [4, 6, 8]) {
    for (let seed = 1; seed <= 300; seed++) {
      const a = layoutCard(k, createRng(seed));
      assert.deepEqual(a, layoutCard(k, createRng(seed)));
      a.forEach((p, i) => {
        assert.ok(Math.hypot(p.x, p.y) + p.size * LAYOUT.collideFactor <= LAYOUT.edgeLimit + 1e-9);
        for (let j = i + 1; j < k; j++) {
          const d = Math.hypot(p.x - a[j].x, p.y - a[j].y);
          assert.ok(d >= (p.size + a[j].size) * LAYOUT.collideFactor - 1e-6, `overlap k=${k} seed=${seed}`);
        }
      });
    }
  }
});

test('hitTest: object centers hit, empty space and rim miss', () => {
  const placed = layoutCard(8, createRng(7));
  placed.forEach((p, i) => assert.equal(hitTest(placed, p.x, p.y), i));
  assert.equal(hitTest(placed, 0.99, 0.99), -1);
  // just outside the hit radius of object 0
  const p = placed[0];
  assert.equal(hitTest([p], p.x + p.size * 0.5, p.y), -1);
});
