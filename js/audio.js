import { AUDIO, SFX, COIN_SOUND } from './config.js';

// Sound effects from Web Audio oscillators: no audio files. iOS needs a user gesture,
// so unlockAudio() runs on the first tap. The Sound setting mutes everything.
let ctx = null;
let enabled = true;

export const setSoundEnabled = (v) => { enabled = !!v; };

function ensure() {
  if (!ctx) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    try { navigator.audioSession.type = 'playback'; } catch { /* Safari 16.4+: sound plays even with the silent switch on */ }
    ctx.addEventListener?.('statechange', () => { if (ctx.state !== 'running') needsResume = true; });
  }
  return ctx;
}
let needsResume = false;

// Safari suspends (or "interrupts") the context after a call, a lock or an app switch, and only lets a real tap wake it.
// So every tap, touch end and click tries again, not just the first one.
export function unlockAudio() {
  if (!ensure()) return;
  if (ctx.state !== 'running') ctx.resume?.().catch?.(() => {});
}
if (typeof document !== 'undefined') {
  for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) document.addEventListener(ev, unlockAudio, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ctx && ctx.state !== 'running') ctx.resume?.().catch?.(() => {}); });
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
  if (!enabled || !SFX[name] || !ensure()) return;
  if (ctx.state === 'running') { schedule(SFX[name], pitch); return; }
  // Not awake yet: wake it, and play only if that happens right away (never a burst of old sounds later).
  const asked = Date.now();
  ctx.resume?.().then(() => { if (Date.now() - asked < 300) schedule(SFX[name], pitch); }).catch(() => {});
}

export const playCoin = (streak) => play('coin', { pitch: coinPitch(streak) });
