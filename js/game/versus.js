import { initScale } from '../ui/scale.js';
import { initState, app, poolFor } from '../state.js';
import { createCardView, preloadArt } from './card-view.js';
import { createDealer } from '../engine/dealer.js';
import { createRng } from '../engine/rng.js';
import { createVersusGame } from './versus-rules.js';
import { applyVersusResult } from '../economy.js';
import { confirmModal } from '../ui/modals.js';
import { fmtSec } from './results.js';
import * as hud from './hud.js';
import { matchEffect, flyCoin } from './effects.js';
import { play, playCoin } from '../audio.js';
import { vibrate } from '../haptics.js';
import { initFeedback } from '../feedback.js';
import { applyLook, resolveLook } from '../looks.js';
import { GAME, VERSUS, RESULTS } from '../config.js';

initScale();
await initState();
initFeedback(app.store);
{ const sv = app.store.get(); applyLook(document.getElementById('app'), resolveLook(sv, app.decks.find((d) => d.id === sv.activeDeck))); }

const $ = (id) => document.getElementById(id);
const now = () => performance.now();
let dealer, game, running = false, modalOpen = false, round = 0;

// Player 1 sits at the bottom, Player 2 at the top; each taps only their own card.
const top = createCardView($('card-top'), { onTap: (id, node, view) => onTap('p2', id, node, view), itemsById: app.itemsById });
const bottom = createCardView($('card-bottom'), { onTap: (id, node, view) => onTap('p1', id, node, view), itemsById: app.itemsById });
const cardEl = { p1: $('card-bottom'), p2: $('card-top') };

// Score tab with two scores and sideways labels (Player 2 above Player 1); sideways pile number.
const tab = $('score');
tab.classList.add('vs');
tab.innerHTML = ['p2', 'p1'].map((p) => `<div class="vs-row"><i class="crown">👑</i><b id="s-${p}">0</b></div>`)
  .join('<div class="vs-divider"></div>');
$('pile').classList.add('sideways');
const setScores = (s) => {
  for (const p of ['p1', 'p2']) {
    const b = $(`s-${p}`);
    b.textContent = s[p];
    b.parentElement.classList.toggle('lead', s[p] > s[p === 'p1' ? 'p2' : 'p1']);   // crown over the leader
  }
};

const lockCards = (on) => Object.values(cardEl).forEach((c) => c.classList.toggle('locked', on));

function show(swap) {
  const { top: t, bottom: b } = dealer.state();
  const [topNew, botNew] = swap ? [top.changed(t.ids), bottom.changed(b.ids)] : [false, false];
  if (swap) { top.flyTo($('score'), t.ids); bottom.flyTo($('score'), b.ids); }
  top.render(t.ids, t.seed);
  bottom.render(b.ids, b.seed);
  if (topNew) top.swapIn();
  if (botNew) bottom.swapIn();
  if (swap) play('swap');
}

function onTap(player, id, node, view) {
  const res = game.tap(player, id, now());
  if (res === 'match') {
    top.pulse(id); bottom.pulse(id);
    matchEffect(node);
    flyCoin(node, $('s-' + player));
    play('match'); playCoin(1); vibrate('match');
    setScores(game.state().scores);
    hud.setPile(game.state().pile);
    advanceAfter(GAME.swapDelayMs);
  } else if (res === 'miss') {
    view.shake(node);
    cardEl[player].classList.add('locked');                 // grey overlay on that player's card only
    setTimeout(() => { if (!game.isLocked(player, now())) cardEl[player].classList.remove('locked'); }, VERSUS.lockMs + 20);
    setScores(game.state().scores);
    play('wrong'); vibrate('wrong');
  }
}

function advanceAfter(ms) {
  const mine = round;
  setTimeout(() => {
    if (mine !== round) return;
    lockCards(false);
    const before = game.state().sudden;
    game.next(now());
    const s = game.state();
    if (s.finished) return finish();
    hud.setPile(s.pile);
    show(true);
    if (s.sudden && !before) hud.flash('SUDDEN DEATH', 56);
  }, ms);
}

function frame() {
  if (!running) return;
  const t = now();
  if (game.tick(t) === 'timeout') { lockCards(true); const a = dealer.state().answer; top.reveal(a); bottom.reveal(a); advanceAfter(VERSUS.timeoutPauseMs); }
  const rem = game.cardRemainingMs(t);
  hud.lowTimeTick(rem, 3000);
  hud.setRing(rem === null ? 1 : rem / game.timeLimitMs, rem, 3000);
  if (rem === null) hud.setChip(hud.formatClock(game.totalMs(t)));
  else hud.setChip(hud.formatClock(Math.ceil(rem / 1000) * 1000), rem <= 3000);
  requestAnimationFrame(frame);
}

async function startRound() {
  const mine = ++round;
  $('results').replaceChildren();
  const { cardsPerRound, timeLimit } = app.store.get().settings;
  dealer = createDealer(poolFor(app.store.get().activeDeck), createRng());
  game = createVersusGame({ dealer, cards: cardsPerRound, timeLimitMs: timeLimit * 1000, lockMs: VERSUS.lockMs });
  top.clear(); bottom.clear();
  setScores({ p1: 0, p2: 0 }); hud.setPile(cardsPerRound); lockCards(false);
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
  const r = game.result(now());
  let coins = 0;
  app.store.update((d) => { coins = applyVersusResult(d, r); });
  app.store.flush();
  play('win'); vibrate('win');
  showResults(r, coins);
}

// Results appear twice: upright for Player 1 (bottom) and rotated 180 degrees for Player 2 (top).
function showResults(r, coins) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-backdrop vs-results';
  const half = (p) => {
    const other = p === 'p1' ? 'p2' : 'p1';
    const title = r.winner === p ? 'You win!' : 'You lose';
    return `<div class="half ${p}"><div class="modal">
      <h1 class="outlined">${title}</h1>
      <div class="sub-panel">
        <div class="row res-stat"><span>You</span><b>${r.scores[p]}</b></div>
        <div class="row res-stat"><span>Opponent</span><b>${r.scores[other]}</b></div>
        <div class="row res-stat"><span>Time</span><b>${fmtSec(r.totalMs)}${r.sudden ? ' (sudden death)' : ''}</b></div>
        <div class="row res-stat res-coins"><span>Coins</span><b>+<span class="r-coins">0</span></b></div>
      </div>
      <div class="res-actions">
        <button class="btn3d btn-blue" data-act="home">Home</button>
        <button class="btn3d btn-green" data-act="again">Play Again</button>
      </div></div></div>`;
  };
  wrap.innerHTML = half('p2') + half('p1');
  $('results').replaceChildren(wrap);
  requestAnimationFrame(() => wrap.classList.add('open'));
  wrap.querySelectorAll('.r-coins').forEach((el) => hud.countUp(el, coins, RESULTS.countUpMs));
  wrap.addEventListener('pointerdown', (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (act === 'again') startRound();
    if (act === 'home') location.href = './';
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
