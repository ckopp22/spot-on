import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultSave } from '../js/save.js';
import { addEntry, getBoard, newestTs, recordSolo, recordSurvivor, soloKey, survivorKey } from '../js/leaderboard.js';

const fresh = () => defaultSave(['classic-robot']);
const at = (n) => new Date(2026, 11, 9, 12, 0, n);

test('keys match the save format', () => {
  assert.equal(survivorKey('classic'), 'survivor:classic');
  assert.equal(soloKey('classic', 15, 30), 'solo:classic:15:30');
});

test('survivor scores land on the active deck board, ranked by cards cleared, top 10 only', () => {
  const s = fresh();
  for (let i = 1; i <= 12; i++) recordSurvivor(s, { cleared: i }, at(i));
  const board = getBoard(s, 'survivor:classic');
  assert.equal(board.length, 10);
  assert.deepEqual(board.map((e) => e.score), [12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);
  assert.equal(board[0].date, '2026-12-09');
  assert.equal(board[0].name, 'Player');
  assert.equal(recordSurvivor(s, { cleared: 1 }, at(20)), -1, 'did not make the list');
  assert.equal(recordSurvivor(s, { cleared: 0 }, at(21)), -1);
  assert.deepEqual(getBoard(s, 'survivor:space'), []);
});

test('survivor boards are per deck', () => {
  const s = fresh();
  recordSurvivor(s, { cleared: 5 }, at(1));
  s.activeDeck = 'space';
  recordSurvivor(s, { cleared: 9 }, at(2));
  assert.deepEqual(getBoard(s, 'survivor:classic').map((e) => e.score), [5]);
  assert.deepEqual(getBoard(s, 'survivor:space').map((e) => e.score), [9]);
});

test('solo ranks by matches, then total time; separate board per cards/limit combination', () => {
  const s = fresh();
  recordSolo(s, { matches: 15, totalMs: 41200 }, at(1));
  recordSolo(s, { matches: 15, totalMs: 38000 }, at(2));
  recordSolo(s, { matches: 12, totalMs: 20000 }, at(3));
  const board = getBoard(s, 'solo:classic:15:30');
  assert.deepEqual(board.map((e) => [e.matches, e.timeMs]), [[15, 38000], [15, 41200], [12, 20000]]);
  s.settings.cardsPerRound = 30; s.settings.timeLimit = 0;
  recordSolo(s, { matches: 30, totalMs: 90000 }, at(4));
  assert.equal(getBoard(s, 'solo:classic:30:0').length, 1);
  assert.equal(getBoard(s, 'solo:classic:15:30').length, 3, 'old board untouched');
  assert.equal(recordSolo(s, { matches: 0, totalMs: 5 }, at(5)), -1);
});

test('newest entry is identified for highlighting', () => {
  const s = fresh();
  recordSurvivor(s, { cleared: 9 }, at(1));
  recordSurvivor(s, { cleared: 3 }, at(30));
  const board = getBoard(s, 'survivor:classic');
  assert.equal(newestTs(board), at(30).getTime());
  assert.equal(board.find((e) => e.ts === newestTs(board)).score, 3);
});

test('addEntry returns the rank', () => {
  const s = fresh();
  assert.equal(addEntry(s, 'survivor', 'survivor:classic', { score: 5, ts: 1 }), 0);
  assert.equal(addEntry(s, 'survivor', 'survivor:classic', { score: 9, ts: 2 }), 0);
  assert.equal(addEntry(s, 'survivor', 'survivor:classic', { score: 7, ts: 3 }), 1);
});
