/*
 * Solo rules (MDD section 6), kept free of the DOM so they can be tested.
 * The caller passes a timestamp (ms) to every call.
 *  - A round is `cards` cards. A card is resolved by a correct tap (match) or by its
 *    per-card timer running out (skip, 0 points, streak resets). Each resolved card
 *    takes one off the pile.
 *  - A wrong tap locks input for missLockMs, resets the streak and adds missPenaltyMs
 *    to the total time.
 *  - After a match or skip the game waits (held) until next() so the UI can animate;
 *    that wait, and any pause(), is not counted in the time.
 */
export function createSoloGame({ dealer, cards, timeLimitMs, missLockMs, missPenaltyMs, missTimerMs = 0 }) {
  let started = false, startAt = 0, endAt = null;
  let paused = 0, holdStart = null, pausedByUser = false;
  let pile = cards, matches = 0, misses = 0, skips = 0, streak = 0, bestStreak = 0;
  let lockedUntil = 0, pending = null;
  let cardStart = 0, cardPausedBase = 0, cardPenalty = 0;

  const eff = (now) => endAt ?? holdStart ?? now;               // clock frozen while held or done
  const hold = (now) => { if (holdStart === null) holdStart = now; };
  const release = (now) => { if (holdStart !== null) { paused += now - holdStart; holdStart = null; } };
  const cardElapsed = (now) => eff(now) - cardStart - (paused - cardPausedBase) + cardPenalty;
  const totalMs = (now) => eff(now) - startAt - paused + misses * missPenaltyMs;

  function resolve(kind, now) {
    pile--;
    if (kind === 'match') { matches++; streak++; bestStreak = Math.max(bestStreak, streak); }
    else { skips++; streak = 0; }
    pending = kind;
    if (pile === 0) endAt = now;
    hold(now);
  }

  const game = {
    start(now) { started = true; startAt = now; cardStart = now; cardPausedBase = 0; },

    // Returns 'match' | 'miss' | 'locked' | 'ignored'.
    tap(id, now) {
      if (!started || endAt !== null || holdStart !== null) return 'ignored';
      if (now < lockedUntil) return 'locked';
      if (id === dealer.state().answer) { resolve('match', now); return 'match'; }
      misses++; streak = 0; cardPenalty += missTimerMs; lockedUntil = now + missLockMs;
      return 'miss';
    },

    // Call every frame. Returns 'skip' when the card's time ran out.
    tick(now) {
      if (!started || endAt !== null || holdStart !== null || !timeLimitMs) return null;
      if (cardElapsed(now) >= timeLimitMs) { resolve('skip', now); return 'skip'; }
      return null;
    },

    // After the match/skip animation: deal the next cards (or finish).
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

    timeLimitMs,
    cardRemainingMs: (now) => (timeLimitMs ? Math.max(0, timeLimitMs - cardElapsed(now)) : null),
    totalMs,
    isLocked: (now) => now < lockedUntil,
    state: () => ({ pile, matches, misses, skips, streak, pending, finished: endAt !== null }),

    result(now) {
      const tm = totalMs(now);
      const taps = matches + misses;
      return {
        cards, matches, misses, skips, bestStreak, totalMs: tm,
        accuracy: taps ? matches / taps : 0,
        avgMs: matches ? tm / matches : null,
        perfect: misses === 0 && skips === 0,
      };
    },
  };
  return game;
}
