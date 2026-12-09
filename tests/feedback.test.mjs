import test from 'node:test';
import assert from 'node:assert/strict';
import { SFX, HAPTICS, COIN_SOUND } from '../js/config.js';

// Minimal Web Audio mock that counts scheduled oscillators.
let oscillators = 0;
const param = () => ({ setValueAtTime() {}, exponentialRampToValueAtTime() {} });
globalThis.AudioContext = class {
  constructor() { this.currentTime = 0; this.state = 'running'; this.destination = {}; }
  createOscillator() { oscillators++; return { frequency: param(), connect() {}, start() {}, stop() {} }; }
  createGain() { return { gain: param(), connect() {} }; }
  resume() {}
};
const audio = await import('../js/audio.js');
const haptics = await import('../js/haptics.js');

test('every event in the sound table has a sound', () => {
  for (const name of ['click', 'match', 'wrong', 'swap', 'count', 'go', 'tick', 'coin', 'win', 'over', 'unlock']) {
    assert.ok(SFX[name]?.length, name);
  }
  assert.equal(SFX.match.length, 2, 'two-note chime');
  assert.ok(SFX.match[1].f > SFX.match[0].f, 'rising');
  assert.ok(SFX.go[0].f > SFX.count[0].f, '"go" is higher than the beeps');
  const over = SFX.over.map((n) => n.f);
  assert.deepEqual(over, [...over].sort((a, b) => b - a), 'descending');
});

test('sounds play only after unlock, and Sound OFF mutes everything', () => {
  audio.play('match');
  assert.equal(oscillators, 0, 'locked before first tap');
  audio.unlockAudio();
  audio.play('match');
  assert.equal(oscillators, SFX.match.length);
  audio.setSoundEnabled(false);
  audio.play('win');
  assert.equal(oscillators, SFX.match.length, 'muted');
  audio.setSoundEnabled(true);
  audio.play('win');
  assert.equal(oscillators, SFX.match.length + SFX.win.length);
  audio.play('nope');
  assert.equal(oscillators, SFX.match.length + SFX.win.length, 'unknown names are ignored');
});

test('coin ding pitch rises with the streak, then caps', () => {
  assert.equal(audio.coinPitch(1), 1);
  assert.ok(audio.coinPitch(2) > audio.coinPitch(1));
  assert.ok(audio.coinPitch(5) > audio.coinPitch(2));
  assert.equal(audio.coinPitch(500), 2 ** (COIN_SOUND.maxSemitones / 12));
});

test('haptics: patterns from the table, Vibration OFF disables, missing support is safe', () => {
  assert.deepEqual(HAPTICS, { match: 15, wrong: 60, win: [30, 30, 60], over: 120, unlock: [30, 30, 60] });
  assert.equal(haptics.vibrate('match'), false, 'no navigator.vibrate: no crash');
  const calls = [];
  Object.defineProperty(globalThis.navigator, 'vibrate', { value: (p) => (calls.push(p), true), configurable: true });
  assert.equal(haptics.vibrate('wrong'), true);
  assert.equal(haptics.vibrate('unknown'), false);
  haptics.setVibrationEnabled(false);
  assert.equal(haptics.vibrate('win'), false);
  haptics.setVibrationEnabled(true);
  haptics.vibrate('win');
  assert.deepEqual(calls, [60, [30, 30, 60]]);
});
