import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, defaultSave, validateImport } from '../js/save.js';
import { SAVE, START } from '../js/config.js';

const ids = ['a', 'b'];
const memory = (init = {}) => {
  const m = { ...init };
  return { m, getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } };
};
const manual = () => { const q = []; return { set: (f) => (q.push(f), q.length), clear: () => { q.length = 0; }, run: () => q.splice(0).forEach((f) => f()) }; };

test('first launch gives the welcome gift and defaults', () => {
  const s = createStore({ storage: memory(), startItemIds: ids });
  assert.equal(s.get().coins, START.coins);
  assert.deepEqual(s.get().unlockedItems, ids);
  assert.equal(s.get().settings.cardsPerRound, 15);
});

test('changes are debounced, then persist across a reload', () => {
  const storage = memory(); const t = manual();
  const s = createStore({ storage, startItemIds: ids, setTimer: t.set, clearTimer: t.clear });
  s.update((d) => { d.settings.cardsPerRound = 30; d.settings.sound = false; });
  assert.equal(storage.getItem(SAVE.key), null, 'not written before debounce');
  t.run();
  const again = createStore({ storage, startItemIds: ids });
  assert.equal(again.get().settings.cardsPerRound, 30);
  assert.equal(again.get().settings.sound, false);
});

test('flush writes immediately (visibilitychange / pagehide)', () => {
  const storage = memory(); const t = manual();
  const s = createStore({ storage, startItemIds: ids, setTimer: t.set, clearTimer: t.clear });
  s.update((d) => { d.coins = 5; });
  s.flush();
  assert.equal(JSON.parse(storage.getItem(SAVE.key)).coins, 5);
});

test('corrupt save falls back to defaults and keeps a backup', () => {
  const storage = memory({ [SAVE.key]: '{not json' });
  const s = createStore({ storage, startItemIds: ids });
  assert.equal(s.get().coins, START.coins);
  assert.equal(storage.getItem(SAVE.backupKey), '{not json');
  assert.ok(s.notice);
});

test('missing fields are filled from defaults', () => {
  const partial = { version: 1, coins: 7, settings: { cardsPerRound: 60 } };
  const s = createStore({ storage: memory({ [SAVE.key]: JSON.stringify(partial) }), startItemIds: ids });
  assert.equal(s.get().coins, 7);
  assert.equal(s.get().settings.cardsPerRound, 60);
  assert.equal(s.get().settings.timeLimit, 30);
  assert.deepEqual(s.get().unlockedItems, ids);
});

test('validateImport and reset', () => {
  assert.ok(validateImport(defaultSave(ids)));
  assert.ok(!validateImport({ version: 99, coins: 1, settings: {} }));
  assert.ok(!validateImport({ version: 1, coins: -1, settings: {} }));
  assert.ok(!validateImport(null));
  const s = createStore({ storage: memory(), startItemIds: ids });
  s.update((d) => { d.coins = 1; });
  s.reset();
  assert.equal(s.get().coins, START.coins);
});
