import { initScale } from '../ui/scale.js';
import { initState, app, poolFor } from '../state.js';
import { createCardView } from './card-view.js';
import { createDealer } from '../engine/dealer.js';
import { createRng } from '../engine/rng.js';
import { GAME } from '../config.js';

// Milestone 1 test page: two cards, tap the shared object. Modes arrive in Milestones 2-4.
initScale();
await initState();

const $ = (id) => document.getElementById(id);
const dealer = createDealer(poolFor(app.store.get().activeDeck), createRng());
let score = 0, misses = 0, lockedUntil = 0;

const onTap = (id, node, view) => {
  const now = performance.now();
  if (now < lockedUntil) return;
  if (id === dealer.state().answer) match(id);
  else {
    misses++;
    view.shake(node);
    lockedUntil = now + GAME.missLockMs;
    $('note').textContent = `Miss! (${misses})`;
  }
};
const opts = { onTap, itemsById: app.itemsById };
const top = createCardView($('card-top'), opts);
const bottom = createCardView($('card-bottom'), opts);

function show(swap) {
  const { top: t, bottom: b } = dealer.state();
  top.render(t.ids, t.seed);
  bottom.render(b.ids, b.seed);
  if (swap) { top.swapIn(); bottom.swapIn(); }
  $('score').textContent = score;
  $('chip').textContent = `${dealer.perCard} per card`;
}

function match(id) {
  lockedUntil = Infinity;
  top.pulse(id); bottom.pulse(id);
  score++;
  $('score').textContent = score;
  $('note').textContent = `Match! ${app.itemsById.get(id).name}`;
  setTimeout(() => { dealer.advance(); show(true); lockedUntil = 0; }, GAME.swapDelayMs + 150);
}

$('back').addEventListener('pointerdown', () => { location.href = './'; });
show(false);
