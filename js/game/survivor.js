import { initScale } from '../ui/scale.js';
import { initState, app, poolFor } from '../state.js';
import { createCardView, preloadArt } from './card-view.js';
import { createDealer } from '../engine/dealer.js';
import { createRng } from '../engine/rng.js';
import { createSurvivorGame, ringMsFor } from './survivor-rules.js';
import { applySurvivorResult } from '../economy.js';
import { recordSurvivor } from '../leaderboard.js';
import { confirmModal } from '../ui/modals.js';
import { showResults, fmtSec } from './results.js';
import * as hud from './hud.js';
import { matchEffect, flyCoin } from './effects.js';
import { play, playCoin } from '../audio.js';
import { vibrate } from '../haptics.js';
import { initFeedback } from '../feedback.js';
import { applyLook, resolveLook } from '../looks.js';
import { GAME, SURVIVOR, SOLO } from '../config.js';

initScale();
await initState();
initFeedback(app.store);
{ const sv = app.store.get(); applyLook(document.getElementById('app'), resolveLook(sv, app.decks.find((d) => d.id === sv.activeDeck))); }

const $ = (id) => document.getElementById(id);
const now = () => performance.now();
const deckId = () => app.store.get().activeDeck;
let dealer, game, running = false, modalOpen = false, round = 0;

const cardOpts = { onTap, itemsById: app.itemsById };
const top = createCardView($('card-top'), cardOpts);
const bottom = createCardView($('card-bottom'), cardOpts);
$('pile').style.display = 'none';                       // endless mode has no pile
$('ring').classList.add('on');
const ringArc = $('ring').querySelector('circle');

function show(swap) {
  const { top: t, bottom: b } = dealer.state();
  if (swap) { top.flyToPile(t.ids); bottom.flyToPile(b.ids); }
  top.render(t.ids, t.seed);
  bottom.render(b.ids, b.seed);
  if (swap) { top.swapIn(); bottom.swapIn(); play('swap'); }
}

const setRing = (f) => {
  ringArc.setAttribute('stroke-dasharray', `${f} 2`);
  $('ring').classList.toggle('low', f * game.ringMs() <= 1000);
};

// Run ended: show where the answer was, then Results.
function endRun() {
  running = false;
  const answer = dealer.state().answer;
  top.reveal(answer); bottom.reveal(answer);
  setRing(0);
  setTimeout(() => { play('over'); vibrate('over'); }, SURVIVOR.sadDelayMs);   // after the buzz
  const mine = round;
  setTimeout(() => { if (mine === round) finish(); }, SURVIVOR.endDelayMs);
}

function onTap(id, node, view) {
  const before = game.ringFraction(now());
  const res = game.tap(id, now());
  if (res === 'match') {
    top.pulse(id); bottom.pulse(id);
    matchEffect(node);
    flyCoin(node, $('score'));
    play('match'); playCoin(game.state().cleared); vibrate('match');
    hud.setScore(game.state().cleared);
    const c = game.state().cleared;
    if (c % SURVIVOR.stepEvery === 0 && ringMsFor(c) < ringMsFor(c - 1)) hud.flash(`TIMER: ${ringMsFor(c) / 1000}s`, 56);
    advanceAfter(GAME.swapDelayMs);
  } else if (res === 'miss') {
    view.shake(node);
    hud.ringLoss(before, game.ringFraction(now()));
    hud.penaltyFlash(SURVIVOR.missTimerMs / 1000);
    play('wrong'); vibrate('wrong');
    hud.setLocked(true);
    setTimeout(() => { if (!game.isLocked(now())) hud.setLocked(false); }, GAME.missLockMs + 20);
  }
}

function advanceAfter(ms) {
  const mine = round;
  setTimeout(() => {
    if (mine !== round) return;
    hud.setLocked(false);
    game.next(now());
    show(true);
  }, ms);
}

function frame() {
  if (!running) return;
  const t = now();
  const ev = game.tick(t);
  if (ev === 'over') return endRun();
  if (ev === 'skip') { const a = dealer.state().answer; top.reveal(a); bottom.reveal(a); hud.setLocked(true); advanceAfter(SURVIVOR.skipPauseMs); }
  setRing(game.ringFraction(t));
  hud.lowTimeTick(game.ringFraction(t) * game.ringMs(), SOLO.lowTimeMs);
  requestAnimationFrame(frame);
}

async function startRound() {
  const mine = ++round;
  $('results').replaceChildren();
  dealer = createDealer(poolFor(deckId()), createRng());
  game = createSurvivorGame({ dealer, missLockMs: GAME.missLockMs });
  top.clear(); bottom.clear();
  hud.setScore(0); hud.setLocked(false); setRing(1);
  hud.setChip(`Best: ${app.store.get().bests.survivor[deckId()] ?? 0}`);
  await preloadArt(app.items.filter((i) => i.deck === deckId()));
  await hud.runCountdown();
  if (mine !== round) return;
  show(false);
  hud.flash(`TIMER: ${ringMsFor(0) / 1000}s`, 56);
  game.start(now());
  if (modalOpen) game.pause(now());
  running = true;
  frame();
}

function finish() {
  const r = game.result(now());
  let out;
  const before = app.store.get().coins;
  app.store.update((d) => { out = applySurvivorResult(d, deckId(), r); recordSurvivor(d, r); });
  app.store.flush();
  showResults({
    score: { label: 'Cards cleared', value: r.cleared },
    rows: [['Best', app.store.get().bests.survivor[deckId()] ?? 0], ['Accuracy', `${Math.round(r.accuracy * 100)}%`], ['Time', fmtSec(r.totalMs)]],
    coins: out.coins, balance: { before, after: before + out.coins }, sound: out.newBest ? 'win' : '', badge: out.newBest ? 'NEW BEST!' : '', onAgain: startRound,
  });
}

$('back').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if ($('results').childElementCount) { location.href = './'; return; }
  modalOpen = true;
  if (game) game.pause(now());
  confirmModal({
    title: 'Leave game?', text: 'Progress will be lost.', cancelLabel: 'Stay', confirmLabel: 'Leave',
    onConfirm: () => { location.href = './'; },
    onCancel: () => { modalOpen = false; if (game) game.resume(now()); },
  });
});

startRound();
