import { ECONOMY } from './config.js';

// Solo reward (MDD section 8): 1 per match, +5 perfect round (no misses, no skips),
// +3 if the average time per match is 3 s or less.
export function soloReward({ matches, perfect, avgMs }) {
  const c = ECONOMY.solo;
  let coins = matches * c.perMatch;
  if (perfect && matches > 0) coins += c.perfectBonus;
  if (avgMs !== null && avgMs <= c.fastAvgMs) coins += c.fastBonus;
  return coins;
}

// Survivor reward: 1 per card cleared, +5 at every 10th card. A failed run still pays.
export function survivorReward(cleared) {
  const c = ECONOMY.survivor;
  return cleared * c.perCard + Math.floor(cleared / c.bonusEvery) * c.bonus;
}

// Adds a finished Survivor run to a save; updates the deck's best. Returns { coins, newBest }.
export function applySurvivorResult(save, deckId, result) {
  const coins = survivorReward(result.cleared);
  const prev = save.bests.survivor[deckId] ?? 0;
  const newBest = result.cleared > prev;
  if (newBest) save.bests.survivor[deckId] = result.cleared;
  save.coins += coins;
  save.stats.gamesPlayed++;
  save.stats.totalMatches += result.cleared;
  save.stats.totalCoinsEarned += coins;
  return { coins, newBest };
}

// 1v1 reward: 1 per point scored by either player, +5 for finishing, capped per game.
export function versusReward(points) {
  const c = ECONOMY.versus;
  return Math.min(c.cap, points * c.perPoint + c.finishBonus);
}

export function applyVersusResult(save, result) {
  const points = result.scores.p1 + result.scores.p2;
  const coins = versusReward(points);
  save.coins += coins;
  save.stats.gamesPlayed++;
  save.stats.totalMatches += points;
  save.stats.totalCoinsEarned += coins;
  return coins;
}

// Adds a finished Solo round to a save object and returns the coins earned.
export function applySoloResult(save, result) {
  const coins = soloReward(result);
  save.coins += coins;
  save.stats.gamesPlayed++;
  save.stats.totalMatches += result.matches;
  save.stats.totalCoinsEarned += coins;
  return coins;
}
