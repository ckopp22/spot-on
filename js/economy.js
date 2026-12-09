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

// Adds a finished Solo round to a save object and returns the coins earned.
export function applySoloResult(save, result) {
  const coins = soloReward(result);
  save.coins += coins;
  save.stats.gamesPlayed++;
  save.stats.totalMatches += result.matches;
  save.stats.totalCoinsEarned += coins;
  return coins;
}
