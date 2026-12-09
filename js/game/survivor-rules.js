/*
 * Survivor rules (MDD section 6), free of the DOM so they can be tested.
 * Endless: clear cards until the ring runs out ends the run (after `lives` empty rings;
 * default 1). A wrong tap takes missTimerMs off the ring. The ring starts at startMs and shortens each cleared
 * card down to floorMs. After a match/skip the game is held until next() so the UI can
 * animate; that wait and any pause() are not counted in the time.
 */
import { SURVIVOR } from '../config.js';

export const ringMsFor = (cleared, cfg = SURVIVOR) =>
  Math.max(cfg.floorMs, cfg.startMs - cfg.stepMs * Math.floor(cleared / cfg.stepEvery));

export function createSurvivorGame({ dealer, missLockMs, cfg = SURVIVOR }) {
  let started = false, startAt = 0, endAt = null;
  let paused = 0, holdStart = null, pausedByUser = false;
  let cleared = 0, misses = 0, lives = cfg.lives, reason = null, pending = null;
  let lockedUntil = 0, cardStart = 0, cardPausedBase = 0, cardPenalty = 0;

  const eff = (now) => endAt ?? holdStart ?? now;
  const hold = (now) => { if (holdStart === null) holdStart = now; };
  const release = (now) => { if (holdStart !== null) { paused += now - holdStart; holdStart = null; } };
  const cardElapsed = (now) => eff(now) - cardStart - (paused - cardPausedBase) + cardPenalty;
  const ringMs = () => ringMsFor(cleared, cfg);

  function loseLife(why, now) {                 // why: 'miss' | 'time'
    lives--;
    if (lives <= 0) { reason = why; endAt = now; hold(now); return true; }
    return false;
  }

  const game = {
    start(now) { started = true; startAt = now; cardStart = now; cardPausedBase = 0; },

    // 'match' | 'miss' | 'locked' | 'ignored'
    tap(id, now) {
      if (!started || endAt !== null || holdStart !== null) return 'ignored';
      if (now < lockedUntil) return 'locked';
      if (id === dealer.state().answer) { cleared++; pending = 'match'; hold(now); return 'match'; }
      misses++; cardPenalty += cfg.missTimerMs;     // a mistake costs ring time; the run ends only when the ring empties
      lockedUntil = now + missLockMs;
      return 'miss';
    },

    // Every frame. 'over' when the ring ran out for the last life, 'skip' when a life was spent.
    tick(now) {
      if (!started || endAt !== null || holdStart !== null) return null;
      if (cardElapsed(now) < ringMs()) return null;
      if (loseLife('time', now)) return 'over';
      pending = 'skip'; hold(now);
      return 'skip';
    },

    next(now) {
      pending = null;
      if (endAt !== null) return game.state();
      release(now);
      lockedUntil = 0;
      dealer.advance();
      cardStart = now; cardPausedBase = paused; cardPenalty = 0;
      return game.state();
    },

    pause(now) { if (holdStart === null && endAt === null) { hold(now); pausedByUser = true; } },
    resume(now) { if (pausedByUser) { release(now); pausedByUser = false; } },

    ringMs,
    ringFraction: (now) => (endAt !== null ? 0 : Math.max(0, 1 - cardElapsed(now) / ringMs())),
    isLocked: (now) => now < lockedUntil,
    state: () => ({ cleared, misses, lives, pending, over: endAt !== null, reason }),
    result(now) {
      const taps = cleared + misses;
      return {
        cleared, misses, reason, totalMs: eff(now) - startAt - paused,
        accuracy: taps ? cleared / taps : 0,
      };
    },
  };
  return game;
}
