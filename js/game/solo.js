import { initScale } from '../ui/scale.js';
import { initState, app, poolFor } from '../state.js';
import { createCardView } from './card-view.js';
import { createDealer } from '../engine/dealer.js';
import { createRng } from '../engine/rng.js';
import { createSoloGame } from './solo-rules.js';
import { applySoloResult } from '../economy.js';
import { confirmModal } from '../ui/modals.js';
import * as hud from './hud.js';
import { GAME, SOLO, RESULTS } from '../config.js';

initScale();
await initState();

const $ = (id) => document.getElementById(id);
const now = () => performance.now();
let dealer, game, running = false, modalOpen = false, round = 0;

const cardOpts = { onTap, itemsById: app.itemsById };
const top = createCardView($('card-top'), cardOpts);
const bottom = createCardView($('card-bottom'), cardOpts);

function show(swap) {
  const { top: t, bottom: b } = dealer.state();
  top.render(t.ids, t.seed);
  bottom.render(b.ids, b.seed);
  if (swap) { top.swapIn(); bottom.swapIn(); }
}

function onTap(id, node, view) {
  const res = game.tap(id, now());
  if (res === 'match') {
    top.pulse(id); bottom.pulse(id);
    hud.setScore(game.state().matches);
    hud.setPile(game.state().pile);
    advanceAfter(GAME.swapDelayMs);
  } else if (res === 'miss') {
    view.shake(node);
    hud.setLocked(true);
    setTimeout(() => { if (!game.isLocked(now())) hud.setLocked(false); }, GAME.missLockMs + 20);
    if (navigator.vibrate && app.store.get().settings.vibration) navigator.vibrate(60);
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
    advanceAfter(SOLO.skipPauseMs);
  }
  const rem = game.cardRemainingMs(t);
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
    missLockMs: GAME.missLockMs, missPenaltyMs: SOLO.missPenaltyMs,
  });
  top.clear(); bottom.clear();                        // blank cards during the countdown
  hud.setScore(0); hud.setPile(cardsPerRound); hud.setLocked(false);
  hud.setChip(timeLimit ? hud.formatClock(timeLimit * 1000) : '00:00');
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
  app.store.update((d) => { coins = applySoloResult(d, result); });
  app.store.flush();
  showResults(result, coins);
}

const fmtSec = (ms) => `${(ms / 1000).toFixed(1)}s`;

function showResults(r, coins) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-backdrop';
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `
    <h1 class="outlined">Results</h1>
    <div class="sub-panel">
      <div class="row res-stat"><span>Matches</span><b id="r-matches">0</b></div>
      <div class="row res-stat"><span>Accuracy</span><b>${Math.round(r.accuracy * 100)}%</b></div>
      <div class="row res-stat"><span>Time</span><b>${fmtSec(r.totalMs)}</b></div>
      <div class="row res-stat"><span>Avg / match</span><b>${r.avgMs === null ? '-' : fmtSec(r.avgMs)}</b></div>
      <div class="row res-stat res-coins"><span>Coins</span><b>+<span id="r-coins">0</span></b></div>
    </div>
    <div class="res-actions">
      <button class="btn3d btn-blue" id="r-home">Home</button>
      <button class="btn3d btn-green" id="r-again">Play Again</button>
    </div>`;
  wrap.append(m);
  $('results').append(wrap);
  requestAnimationFrame(() => wrap.classList.add('open'));
  hud.countUp(m.querySelector('#r-matches'), r.matches, RESULTS.countUpMs, (v) => `${v} / ${r.cards}`);
  hud.countUp(m.querySelector('#r-coins'), coins, RESULTS.countUpMs);
  m.querySelector('#r-again').addEventListener('pointerdown', startRound);
  m.querySelector('#r-home').addEventListener('pointerdown', () => { location.href = './'; });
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
