import { LEADERBOARD } from './config.js';

// Local leaderboards (MDD sections 11 and 13). Keys:
//   survivor:<deck>                      entries { name, score, date }
//   solo:<deck>:<cardsPerRound>:<limit>  entries { name, matches, timeMs, date }   (limit 0 = None)
// Extra fields: avatarItemId (for the list) and ts (to highlight the newest entry).

export const survivorKey = (deck) => `survivor:${deck}`;
export const soloKey = (deck, cards, limit) => `solo:${deck}:${cards}:${limit}`;

// Survivor ranks by cards cleared; Solo by matches, then total time.
const compare = {
  survivor: (a, b) => b.score - a.score || a.ts - b.ts,
  solo: (a, b) => b.matches - a.matches || a.timeMs - b.timeMs || a.ts - b.ts,
};

export const getBoard = (save, key) => save.leaderboards[key] ?? [];

// Adds an entry, keeps the top N. Returns the entry's rank (0-based) or -1 if it missed the list.
export function addEntry(save, mode, key, entry) {
  const board = [...getBoard(save, key), entry].sort(compare[mode]);
  const rank = board.indexOf(entry);
  save.leaderboards[key] = board.slice(0, LEADERBOARD.maxEntries);
  return rank < LEADERBOARD.maxEntries ? rank : -1;
}

export const newestTs = (board) => board.reduce((m, e) => Math.max(m, e.ts ?? 0), 0);

const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Record a finished Survivor run on the active deck's board. Runs that cleared nothing are skipped.
export function recordSurvivor(save, result, now = new Date()) {
  if (result.cleared <= 0) return -1;
  return addEntry(save, 'survivor', survivorKey(save.activeDeck), {
    name: save.profile.name, avatarItemId: save.profile.avatarItemId,
    score: result.cleared, date: isoDate(now), ts: now.getTime(),
  });
}

// Record a finished Solo round on the board for the deck + current Cards Per Round + Time Limit.
export function recordSolo(save, result, now = new Date()) {
  if (result.matches <= 0) return -1;
  const { cardsPerRound, timeLimit } = save.settings;
  return addEntry(save, 'solo', soloKey(save.activeDeck, cardsPerRound, timeLimit), {
    name: save.profile.name, avatarItemId: save.profile.avatarItemId,
    matches: result.matches, timeMs: Math.round(result.totalMs), date: isoDate(now), ts: now.getTime(),
  });
}
