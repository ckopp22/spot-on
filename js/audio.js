import { AUDIO, SFX, COIN_SOUND } from './config.js';

// Sound effects from Web Audio oscillators: no audio files. iOS needs a user gesture,
// so unlockAudio() runs on the first tap. The Sound setting mutes everything.
let ctx = null;
let enabled = true;

export const setSoundEnabled = (v) => { enabled = !!v; };

export function unlockAudio() {
  if (!ctx) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
}

// Coin ding pitch multiplier: one semitone up per streak step, capped.
export function coinPitch(streak) {
  const semis = Math.min(Math.max(streak - 1, 0) * COIN_SOUND.semitonesPerStreak, COIN_SOUND.maxSemitones);
  return 2 ** (semis / 12);
}

function schedule(notes, pitch) {
  const t0 = ctx.currentTime;
  for (const n of notes) {
    const start = t0 + n.t, end = start + n.d;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = n.type;
    osc.frequency.setValueAtTime(n.f * pitch, start);
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to * pitch, end);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(AUDIO.master * n.vol, start + AUDIO.attackS);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(start); osc.stop(end + 0.02);
  }
}

export function play(name, { pitch = 1 } = {}) {
  if (!enabled || !ctx || !SFX[name]) return;
  schedule(SFX[name], pitch);
}

export const playCoin = (streak) => play('coin', { pitch: coinPitch(streak) });
