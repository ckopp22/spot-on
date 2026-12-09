import { buildDeck, chooseOrder, deckSize } from './deck.js';
import { shuffle, randInt } from './rng.js';

export const sharedObject = (a, b) => a.find((id) => b.includes(id));

/*
 * Builds one round's deck from the unlocked pool: picks the largest order that fits,
 * draws a random subset of that size, and shuffles which object stands for which symbol.
 * Cards are arrays of object ids.
 */
export function createRound(poolIds, rng) {
  const n = chooseOrder(poolIds.length);
  if (n === null) throw new Error('Need at least 13 unlocked objects');
  const chosen = shuffle(rng, poolIds).slice(0, deckSize(n));
  const cards = shuffle(rng, buildDeck(n)).map((card) => card.map((s) => chosen[s]));
  return { n, perCard: n + 1, cards };
}

/*
 * Deals two cards (top, bottom) and always keeps exactly one shared object.
 * Rules (MDD section 5): a new card never contains the object that was just the answer,
 * never repeats a card still on the table, and a reshuffle never re-deals the retained card.
 */
export function createDealer(poolIds, rng) {
  const round = createRound(poolIds, rng);
  const all = round.cards;
  let queue = shuffle(rng, all);
  let top = null, bottom = null, answer = null;
  let lastAnswer = null;

  const deal = (src) => ({ src, ids: src, seed: randInt(rng, 2 ** 31) });

  function pull(retained, leaving) {
    const ok = (c) => c !== retained && c !== leaving && !(lastAnswer && c.includes(lastAnswer));
    let i = queue.findIndex(ok);
    if (i < 0) { queue = shuffle(rng, all); i = queue.findIndex(ok); }   // reshuffle
    return deal(queue.splice(i, 1)[0]);
  }

  function refresh() { answer = sharedObject(top.ids, bottom.ids); }

  top = pull(null, null);
  bottom = pull(top.src, null);
  refresh();

  return {
    n: round.n,
    perCard: round.perCard,
    state: () => ({ top, bottom, answer }),
    // Solo / Survivor: bottom slides up to become top, new card dealt to the bottom.
    advance() {
      lastAnswer = answer;
      const leaving = top.src;
      top = bottom;
      bottom = pull(top.src, leaving);
      refresh();
      return this.state();
    },
    // 1v1: the winner's card is replaced, the loser keeps theirs.
    replace(side) {
      lastAnswer = answer;
      if (side === 'top') top = pull(bottom.src, top.src);
      else bottom = pull(top.src, bottom.src);
      refresh();
      return this.state();
    },
  };
}
