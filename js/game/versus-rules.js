/*
 * 1v1 rules (MDD section 6), free of the DOM so they can be tested.
 * Player 1 sits at the bottom and taps the bottom card; Player 2 at the top.
 *  - First correct tap wins the point; the winner's card is replaced, the loser keeps theirs.
 *  - A wrong tap costs that player a point (never below 0) and locks only them for lockMs.
 *  - If the per-card time runs out nobody scores and a new card is dealt.
 *  - A card is used up by a point or a timeout; at 0 the higher score wins. A tie plays
 *    sudden death: cards are dealt until someone scores.
 *  - After each card the game is held until next() so the UI can animate; that wait and
 *    any pause() are not counted in the time.
 */
export function createVersusGame({ dealer, cards, timeLimitMs, lockMs }) {
  let started = false, startAt = 0, endAt = null;
  let paused = 0, holdStart = null, pausedByUser = false;
  let pile = cards, sudden = false, pending = null;
  const scores = { p1: 0, p2: 0 };
  const misses = { p1: 0, p2: 0 };
  const lockedUntil = { p1: 0, p2: 0 };
  let cardStart = 0, cardPausedBase = 0;

  const eff = (now) => endAt ?? holdStart ?? now;
  const hold = (now) => { if (holdStart === null) holdStart = now; };
  const release = (now) => { if (holdStart !== null) { paused += now - holdStart; holdStart = null; } };
  const cardElapsed = (now) => eff(now) - cardStart - (paused - cardPausedBase);
  const sideOf = { p1: 'bottom', p2: 'top' };

  function resolve(winner, now) {                 // winner: 'p1' | 'p2' | null (timeout)
    pending = { winner };
    if (winner) scores[winner]++;
    if (sudden) { if (winner) endAt = now; }
    else {
      pile--;
      if (pile === 0 && scores.p1 !== scores.p2) endAt = now;
    }
    hold(now);
  }

  const game = {
    start(now) { started = true; startAt = now; cardStart = now; cardPausedBase = 0; },

    // player taps an object on their own card. 'match' | 'miss' | 'locked' | 'ignored'
    tap(player, id, now) {
      if (!started || endAt !== null || holdStart !== null) return 'ignored';
      if (now < lockedUntil[player]) return 'locked';
      if (id === dealer.state().answer) { resolve(player, now); return 'match'; }
      misses[player]++;
      scores[player] = Math.max(0, scores[player] - 1);
      lockedUntil[player] = now + lockMs;
      return 'miss';
    },

    tick(now) {                                    // 'timeout' when the card's time ran out
      if (!started || endAt !== null || holdStart !== null || !timeLimitMs) return null;
      if (cardElapsed(now) >= timeLimitMs) { resolve(null, now); return 'timeout'; }
      return null;
    },

    // After the animation. Deals the next cards, starts sudden death on a tie, or finishes.
    next(now) {
      const p = pending;
      pending = null;
      if (endAt !== null) return game.state();
      release(now);
      lockedUntil.p1 = lockedUntil.p2 = 0;
      if (!sudden && pile === 0) { sudden = true; pile = 1; }     // tied: one sudden-death card
      if (p?.winner) dealer.replace(sideOf[p.winner]); else dealer.advance();
      cardStart = now; cardPausedBase = paused;
      return game.state();
    },

    pause(now) { if (holdStart === null && endAt === null) { hold(now); pausedByUser = true; } },
    resume(now) { if (pausedByUser) { release(now); pausedByUser = false; } },

    timeLimitMs,
    cardRemainingMs: (now) => (timeLimitMs ? Math.max(0, timeLimitMs - cardElapsed(now)) : null),
    totalMs: (now) => eff(now) - startAt - paused,
    isLocked: (player, now) => now < lockedUntil[player],
    state: () => ({ pile, sudden, scores: { ...scores }, finished: endAt !== null, pending }),
    result(now) {
      return {
        scores: { ...scores }, misses: { ...misses }, sudden, totalMs: game.totalMs(now),
        winner: scores.p1 === scores.p2 ? null : scores.p1 > scores.p2 ? 'p1' : 'p2',
      };
    },
  };
  return game;
}
