import { initScale } from '../ui/scale.js';
import { initState, app, poolFor } from '../state.js';
import { createCardView, preloadArt } from './card-view.js';
import { createDealer } from '../engine/dealer.js';
import { createRng } from '../engine/rng.js';
import { createSoloGame } from './solo-rules.js';
import { applySoloResult } from '../economy.js';
import { recordSolo } from '../leaderboard.js';
import { confirmModal } from '../ui/modals.js';
import * as hud from './hud.js';
import { matchEffect, flyCoin } from './effects.js';
import { play, playCoin } from '../audio.js';
import { vibrate } from '../haptics.js';
import { initFeedback } from '../feedback.js';
import { applyLook, resolveLook } from '../looks.js';
import { showResults, fmtSec } from './results.js';
import { GAME, SOLO } from '../config.js';

initScale();
await initState();
initFeedback(app.store);
{ const sv = app.store.get(); applyLook(document.getElementById('app'), resolveLook(sv, app.decks.find((d) => d.id === sv.activeDeck))); }

const $ = (id) => document.getElementById(id);
const now = () => performance.now();
let dealer, game, running = false, modalOpen = false, round = 0;

const cardOpts = { onTap, itemsById: app.itemsById };
const top = createCardView($('card-top'), cardOpts);
const bottom = createCardView($('card-bottom'), cardOpts);

function show(swap) {
  const { top: t, bottom: b } = dealer.state();
  if (swap) { top.flyToPile(t.ids); bottom.flyToPile(b.ids); }
  top.render(t.ids, t.seed);
  bottom.render(b.ids, b.seed);
  if (swap) { top.swapIn(); bottom.swapIn(); play('swap'); }
}

function onTap(id, node, view) {
  const before = game.cardRemainingMs(now());
  const res = game.tap(id, now());
  if (res === 'match') {
    top.pulse(id); bottom.pulse(id);
    matchEffect(node);
    flyCoin(node, $('score'));
    play('match'); playCoin(game.state().streak); vibrate('match');
    hud.setScore(game.state().matches);
    hud.setPile(game.state().pile);
    advanceAfter(GAME.swapDelayMs);
  } else if (res === 'miss') {
    view.shake(node);
    if (before !== null) hud.ringLoss(before / game.timeLimitMs, Math.max(0, game.cardRemainingMs(now())) / game.timeLimitMs);
    hud.penaltyFlash(game.timeLimitMs ? SOLO.missTimerMs / 1000 : 0);
    hud.setLocked(true);
    setTimeout(() => { if (!game.isLocked(now())) hud.setLocked(false); }, GAME.missLockMs + 20);
    play('wrong'); vibrate('wrong');
  }
}

// After a match or skip: wait for the animation, then deal the next cards or finish.
function advanceAfter(ms) {
  const mine = round;
  setTimeout(() => {
    if (mine !== round) return;
    hud.setLocked(false);
    game.next(now());
    if (game.state().finished) return finish();
    show(true);
  }, ms);
}

function frame() {
  if (!running) return;
  const t = now();
  if (game.tick(t) === 'skip') {
    hud.setPile(game.state().pile);
    hud.setLocked(true);
    const a = dealer.state().answer; top.reveal(a); bottom.reveal(a);
    advanceAfter(SOLO.skipPauseMs);
  }
  const rem = game.cardRemainingMs(t);
  hud.lowTimeTick(rem, SOLO.lowTimeMs);
  hud.setRing(rem === null ? 1 : rem / (game.timeLimitMs), rem);
  if (rem === null) hud.setChip(hud.formatClock(game.totalMs(t)));
  else hud.setChip(hud.formatClock(Math.ceil(rem / 1000) * 1000), rem <= SOLO.lowTimeMs);
  requestAnimationFrame(frame);
}

async function startRound() {
  const mine = ++round;
  $('results').replaceChildren();
  const { cardsPerRound, timeLimit } = app.store.get().settings;
  dealer = createDealer(poolFor(app.store.get().activeDeck), createRng());
  game = createSoloGame({
    dealer, cards: cardsPerRound, timeLimitMs: timeLimit * 1000,
    missLockMs: GAME.missLockMs, missPenaltyMs: SOLO.missPenaltyMs, missTimerMs: SOLO.missTimerMs,
  });
  top.clear(); bottom.clear();                        // blank cards during the countdown
  hud.setScore(0); hud.setPile(cardsPerRound); hud.setLocked(false);
  hud.setChip(timeLimit ? hud.formatClock(timeLimit * 1000) : '00:00');
  await preloadArt(app.items.filter((i) => i.deck === app.store.get().activeDeck));
  await hud.runCountdown();
  if (mine !== round) return;
  show(false);
  game.start(now());
  if (modalOpen) game.pause(now());
  running = true;
  frame();
}

function finish() {
  running = false;
  const result = game.result(now());
  let coins = 0;
  const before = app.store.get().coins;
  app.store.update((d) => { coins = applySoloResult(d, result); recordSolo(d, result); });
  app.store.flush();
  showSoloResults(result, coins, before);
}

function showSoloResults(r, coins, before) {
  showResults({
    score: { label: 'Matches', value: r.matches, of: r.cards },
    rows: [['Accuracy', `${Math.round(r.accuracy * 100)}%`], ['Time', fmtSec(r.totalMs)],
      ['Avg / match', r.avgMs === null ? '-' : fmtSec(r.avgMs)]],
    coins, balance: { before, after: before + coins }, onAgain: startRound,
  });
}

$('back').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if ($('results').childElementCount) { location.href = './'; return; }   // results already showing
  modalOpen = true;
  if (game) game.pause(now());
  confirmModal({
    title: 'Leave game?', text: 'Progress will be lost.', cancelLabel: 'Stay', confirmLabel: 'Leave',
    onConfirm: () => { location.href = './'; },
    onCancel: () => { modalOpen = false; if (game) game.resume(now()); },
  });
});

startRound();
